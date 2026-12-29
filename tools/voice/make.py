# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mlx-audio==0.6.13", "mlx-whisper==0.4.3", "soundfile", "scipy"]
# ///
"""仓鼠独白的录音。做法和注意事项见同目录的 README.md。

  python3 tools/voice/make.py check            查台词和录音对不对得上（不用装东西）
  uv run tools/voice/make.py takes ja-wake …   每句录几版，放进 takes/，并用语音识别听写出来
  uv run tools/voice/make.py use ja-wake=2 …   选定第几版，处理好音量，写进 voice/
"""
import json, os, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
TAKES = HERE / 'takes'  # 不进仓库
LINES = json.loads((HERE / 'lines.json').read_text())
N, FROM = int(os.environ.get('N', 5)), int(os.environ.get('FROM', 0))  # 每句录几版、从第几版开始编号：前面几版都不行时，FROM=5 接着录新的

# 参考录音念的就是这些字。换参考录音时要一起换
QWEN = ('mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16', HERE / 'ref/qwen.flac',
        '唔……这里好安静呀。她睡着了吧？我就出去看一眼，只看一眼。瓜子，我来啦！')
IRODORI = ('mlx-community/Irodori-TTS-v5-Small-fp16', HERE / 'ref/irodori.flac',
           'のんびりして、少し眠そうな話し方。力が抜けていて、素朴。')


def split(name):
    lang, key = name.split('-')
    if key not in LINES or lang not in LINES[key]:
        sys.exit(f'lines.json 里没有 {name}')
    return lang, LINES[key][lang][1]


def check():
    """lang.js 的字幕、game.js 的 THINK、lines.json、voice/ 四处要一致"""
    rows = {}
    for m in re.finditer(r"\[((?:'(?:[^'\\]|\\.)*'(?:, )?){4})\]", (ROOT / 'lang.js').read_text()):
        r = [s.replace("\\'", "'") for s in re.findall(r"'((?:[^'\\]|\\.)*)'", m[1])]
        rows[r[0]] = dict(zip(('zh', 'tw', 'ja', 'en'), r))
    think = re.search(r'const THINK = \{(.*?)\};', (ROOT / 'game.js').read_text(), re.S)[1]
    think = {k: v for v, k in re.findall(r"'([^']*)': '(\w+)'", think)}
    bad = [f'{k}：game.js 的 THINK 和 lines.json 不一致' for k in think.keys() | LINES.keys()
           if think.get(k) != LINES.get(k, {}).get('key')]
    for k, l in LINES.items():
        row = rows.get(l['key'])
        if not row:
            bad.append(f'{k}：lang.js 里找不到“{l["key"]}”')
            continue
        for lang in ('zh', 'tw', 'ja', 'en'):
            if lang not in l:  # 只有繁体可以省：和简体念法一样，共用
                continue
            if l[lang][0] != row[lang]:
                bad.append(f'{lang}-{k}：字幕改成了“{row[lang]}”，录音还是“{l[lang][0]}”')
            if not (ROOT / f'voice/{lang}-{k}.mp3').exists():
                bad.append(f'{lang}-{k}：没有录音')
    print('\n'.join(bad) or '台词和录音都对得上')
    return bool(bad)


def takes(names):
    import mlx.core as mx, mlx_whisper, numpy as np, soundfile as sf
    from mlx_audio.tts.utils import load_model
    from scipy.signal import resample_poly
    TAKES.mkdir(exist_ok=True)
    jobs = [(n, *split(n)) for n in names]
    for ja in (False, True):
        todo = [j for j in jobs if (j[1] == 'ja') == ja]
        if not todo:
            continue
        repo, ref, extra = IRODORI if ja else QWEN
        model = load_model(repo)
        for name, lang, text in todo:
            for i in range(FROM, FROM + N):
                if ja:
                    out = model.generate(text=text, ref_audio=str(ref), style_caption=extra, seed=700 + i)
                else:
                    mx.random.seed(50 + i)
                    out = model.generate(text=text, ref_audio=str(ref), ref_text=extra, verbose=False,
                                         lang_code='english' if lang == 'en' else 'chinese')
                a = np.concatenate([np.array(r.audio).reshape(-1) for r in out])
                sf.write(TAKES / f'{name}-{i}.wav', a, model.sample_rate)
        del model
    for name, lang, text in jobs:
        print(f'\n{name}  要念：{text}')
        for i in range(FROM, FROM + N):
            a, sr = sf.read(TAKES / f'{name}-{i}.wav', dtype='float32')
            heard = mlx_whisper.transcribe(resample_poly(a, 16000, sr).astype('float32'), language={'tw': 'zh'}.get(lang, lang),
                                           path_or_hf_repo='mlx-community/whisper-large-v3-turbo')['text']
            print(f'  {i}  {len(a) / sr:.1f} 秒  {heard.strip()}')
            (TAKES / f'{name}-{i}.txt').write_text(f'{len(a) / sr:.1f}\t{heard.strip()}\n')  # 一次录很多句时，回头挑版本用


def use(picks):
    """去掉头尾的空白；句子中间的停顿最多留 0.65 秒（日语的 [pause] 会停一秒多，拖到下一句）；平均音量统一到 -19 dB：和 voice/ 里其他录音一样响"""
    cut = ('silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse,'
            'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.12,areverse,'
            'silenceremove=stop_periods=-1:stop_duration=0.65:stop_threshold=-42dB')
    for p in picks:
        name, i = p.split('=')
        split(name)
        lang, key = name.split('-')
        fast = (LINES[key][lang] + [1])[2]  # 第三项可以省：念快一点，1.15 就是快 15%，音高不变
        src, dst = TAKES / f'{name}-{i}.wav', ROOT / f'voice/{name}.mp3'
        if not src.exists():
            sys.exit(f'没有 {src}，先跑 takes {name}')
        trim = cut + f',atempo={fast}'
        log = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-i', src, '-af', trim + ',volumedetect', '-f', 'null', '-'],
                             capture_output=True, text=True, check=True).stderr
        gain = -19 - float(re.search(r'mean_volume: (\S+) dB', log)[1])
        subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', src, '-af', f'{trim},volume={gain}dB,alimiter=limit=0.9:level=0',
                        '-ar', '44100', '-ac', '1', '-b:a', '64k', dst], check=True)
        print(f'写好了 {dst.relative_to(ROOT)}')


if __name__ == '__main__':
    cmd, args = (sys.argv[1:2] or [''])[0], sys.argv[2:]
    if cmd == 'check':
        sys.exit(check())
    elif cmd in ('takes', 'use') and args:
        {'takes': takes, 'use': use}[cmd](args)
    else:
        sys.exit(__doc__)
