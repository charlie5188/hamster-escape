#!/usr/bin/env -S uv run
# /// script
# dependencies = ["numpy", "scipy", "soundfile"]
# ///
"""把真实乐器的录音剪成一个音色包：music/bank.mp3（声音）和 music/bank.json（每颗音在第几秒、什么音高）。

    uv run tools/music/bank.py <放 VSCO-2-CE 原始录音的文件夹>

文件夹是空的也行，会先把要用的 106 个文件下载进去（约 130 MB）。音色来自 VSCO 2 Community Edition，CC0。
音色包怎么用、曲子写在哪，见同一个文件夹的 README.md。
"""
import json, os, re, subprocess, sys, tempfile, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt, sosfiltfilt

SRC = 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/'
RATE, GAP, OUT = 32000, .05, os.path.join(os.path.dirname(__file__), '../../music')
N = 'C C# D D# E F F# G G# A A# B'.split()
# 名字: (路径, 用哪几颗, 留几秒, 收尾几秒, 低切, 高切, 标的音名要不要升八度)。这套录音里弦乐、木管、钟琴、马林巴的音名都标低了一个八度
KIT = {
    'piano': ('Keys/Upright Nr1/UR1_{}_mf_RR1', 'C2 G2 C3 G3 C4 G4 C5 G5 C6', 3.4, 1.4, 45, 3200, 0),
    'harp': ('Strings/Harp/KSHarp_{}_mf', 'F2 A2 E3 B3 F4 C5 G5 D6', 2.8, 1.2, 70, 9000, 0),
    'glock': ('Percussion/Glock/glock_medium_{}', 'G4 C5 G5 C6 G6', 2.4, 1.4, 400, 9000, 1),
    'mar': ('Percussion/Marimba/Marimba_hit_Outrigger_{}_loud_01', 'C2 G2 F3 C4 G4 F5', 1.2, .6, 90, 7000, 1),
    'vpizz': ('Strings/Violin Section/Pizz/VlnEns_Pizz_{}_v2_rr[12]', 'B2 D3 F#3 A3 C4 E4 G4 B4', .85, .4, 150, 9000, 1),
    'cpizz': ('Strings/Cello Section/pizzT/pizzT_{}_v1_RR[12]', 'D2 F2 A2 C3 E3 G3', 1.3, .6, 80, 6000, 1),
    'bass': ('Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_{}_v1_rr1', 'A#0 C1 D1 F#1 A1 C#2 E2', 1.5, .5, 38, 3500, 1),
    'cello': ('Strings/Cello Section/susvib/susvib_{}_v1_1', 'C1 E1 G1 B1 D2 F2 A2', 4.4, .5, 60, 6000, 1),
    'viola': ('Strings/Viola Section/susvib/ViolaEns_susvib_{}_v1_1', 'B2 D3 F3 A3 C4 E4', 4.4, .5, 150, 7000, 1),
    'trem': ('Strings/Viola Section/trem/Violas_trem_{}_v1_rr1', 'D3 F3 A3', 4.0, .5, 180, 8000, 1),
    'vtrem': ('Strings/Violin Section/Trem/VlnEns_Trem_{}_v1', 'C4 E4 G4 B4', 4.0, .5, 250, 9000, 1),
    'clar': ('Woodwinds/Clarinet/susLong/DCClar_susLong_{}_v1_rr1_sum', 'F2 A#2 D3 F3 A#3 D4 F4 A#4', 3.0, .4, 110, 7000, 1),
    'timp': ('Percussion/Timpani/Rolls/Timpani{}_Roll_v3_rr1_Sum', '2', 4.0, .3, 40, 3000, None),
    'shake': ("VSCO 1 Percussion/varWood/Camo's Shaker/shake{}", '1 2 4 5 7', .22, .06, 1500, 12000, None),
    'wood': ('VSCO 1 Percussion/varWood/wood_click_{}', 'mp pp_1 pp_2 pp_3', .3, .15, 300, 7000, None),
    'log': ('VSCO 1 Percussion/varWood/log_drum/slitdrum{}_mp_1', '0 1 2 3', .3, .1, 90, 5000, None),
    'tri': ('VSCO 1 Percussion/varMetal/triangle/2/triangle2_hit_{}', 'mp', 2.6, 1.6, 1500, 12000, None),
}
SUS = {'cello', 'viola', 'trem', 'vtrem', 'clar', 'timp'}


def files():
    for k, (pat, notes, *_) in KIT.items():
        for n in notes.split():
            m = re.search(r'\[(.+)\]', pat)
            for r in (m[1] if m else ' '):
                yield k, n, re.sub(r'\[.+\]', r, pat).format(n) + '.wav'


def fetch(folder, path):
    to = os.path.join(folder, path.replace('/', '__').replace(' ', '_').replace("'", ''))
    if not os.path.exists(to):
        urllib.request.urlretrieve(SRC + urllib.parse.quote(path), to + '.part'); os.rename(to + '.part', to)
    return to


def tune(x, midi):
    """量出实际音高。真乐器录音会偏几音分，不修的话几件乐器一起响就发浑"""
    i = int(.12 * RATE); s = x[i:i + RATE]; s = s * np.hanning(len(s)); S = abs(np.fft.rfft(s, 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / RATE); best = (0, 0)
    for h in (1, 2, 4):
        w = 440 * 2 ** ((midi - 69) / 12) * h; a, b = np.searchsorted(f, [w * .975, w * 1.025]); j = a + S[a:b].argmax(); best = max(best, (S[j] / h, 12 * np.log2(f[j] / w)))
    return midi + float(np.clip(best[1], -.4, .4))


def cut(folder, k, n, path):
    _, _, sec, fade, lo, hi, up = KIT[k]; x, r = sf.read(fetch(folder, path), always_2d=True)
    x = x[:, (x ** 2).sum(0).argmax()]  # 只取更响的一边：两边相位常常相反，加在一起会互相抵消
    x = resample_poly(x, RATE // 100, r // 100); x = sosfiltfilt(butter(2, lo, 'high', fs=RATE, output='sos'), np.pad(x, (800, 0)))[800:]; x = sosfilt(butter(1 if k == 'piano' else 2, min(hi, RATE * .47), 'low', fs=RATE, output='sos'), x)
    p = abs(x).max(); on = int(np.argmax(abs(x) > p * (.12 if k in SUS else .06))); on = max(0, on - int(.004 * RATE)); x = x[on:on + int(sec * RATE)].copy()
    a = int((.02 if k in SUS else .002) * RATE); x[:a] *= np.linspace(0, 1, a); b = min(len(x), int(fade * RATE)); x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    # 每颗音调到一样响。只看峰值不准，看最响的一小段
    w = int((.8 if k in SUS else .12) * RATE); e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same').max() if len(x) > w else (x ** 2).mean()); x *= .16 / e; x *= min(1, .97 / abs(x).max())
    m = None
    if up is not None: q = re.match(r'([A-G]#?)(\d)', n); m = tune(x, N.index(q[1]) + 12 * (int(q[2]) + 1 + up))
    return k, m, x


def main():
    folder = sys.argv[1]; os.makedirs(folder, exist_ok=True); os.makedirs(OUT, exist_ok=True); L = list(files())
    with ThreadPoolExecutor(6) as ex: got = list(ex.map(lambda a: cut(folder, *a), L))
    # 开头放一声「哒」：各家浏览器解 mp3 会在前面多补或少补一点，听到它在哪，后面就都对得上
    t = .2; head = np.zeros(int(t * RATE)); head[int(.1 * RATE)] = .95; out = [head]; bank = {}
    for k, m, x in got:
        bank.setdefault(k, []).append([round(t, 4), round(len(x) / RATE, 3)] + ([round(m, 2)] if m else [])); pad = np.zeros(round(GAP * RATE)); out += [x, pad]; t += (len(x) + len(pad)) / RATE
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/b.wav', np.concatenate(out), RATE, subtype='PCM_16'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/b.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '88k', '-map_metadata', '-1', OUT + '/bank.mp3'], check=True)
    json.dump(bank, open(OUT + '/bank.json', 'w'), separators=(',', ':')); print(len(got), '颗音', round(t, 1), '秒', round(os.path.getsize(OUT + '/bank.mp3') / 1e6, 2), 'MB')
    for k, v in bank.items(): print(k, ' '.join(f'{z[2]:.2f}' for z in v if len(z) > 2))


main()
