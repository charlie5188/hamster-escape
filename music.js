/* 配乐。用真乐器一颗一颗的录音（music/bank.mp3，怎么剪出来的见 tools/music/README.md）当场演奏，不是整首的录音：
   这样夜里的快慢、厚薄才能跟着主人快醒的程度走，也不用下载几十兆的音乐。

   只有一个主题：小小地往上一跳，再慢慢落回来（A5 前面那个六度）。
   - 白天是 F 大调的摇篮曲，三拍子。钢琴、竖琴、单簧管、拨弦、钟琴轮流领着唱，每一轮换一套，唱完空几小节，不会一直响。
   - 夜里是同一家的 d 小调，踮着脚走路的四拍子，拨弦和低音提琴为主。
   - 最后一晚回到白天那一首，换成最轻的一套；被带走的结局才把所有乐器放在一起。

   仓鼠靠听声辨位，所以整体压得低，夜里她一有动静还要再让一让（dip）。 */
const Music = (c, to) => {
  const RATE = 32000, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
  let bank, wave, at0 = 0; const turn = {};
  // 解成 32 kHz：听不出差别，手机上省三成内存（约 30 MB）。老一点的 Safari 不让指定，就用默认的
  async function load(base = 'music/') {
    const get = (f, k) => fetch(base + f).then(r => r.ok ? r[k]() : Promise.reject(r.status)), [j, b] = await Promise.all([get('bank.json', 'json'), get('bank.mp3', 'arrayBuffer')]); let w;
    try { w = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(b.slice(0)); } catch { w = await c.decodeAudioData(b); }
    const d = w.getChannelData(0), n = w.sampleRate * .19 | 0; let m = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[m])) m = i; at0 = m / w.sampleRate - .1; bank = j; wave = w; // 对准开头那声「哒」
  }
  const gn = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, flt = (type, f, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }, pan = (v, to) => { if (!c.createStereoPanner) return to; const p = c.createStereoPanner(); p.pan.value = v; p.connect(to); return p; };
  // 一间小木屋的回声：先几下近处墙上弹回来的，再一片越来越闷的尾巴。所有乐器都在同一间屋里，才像一起演奏
  let ir; const room = () => {
    if (ir) return ir; const r = c.sampleRate, n = r * 1.7 | 0; ir = c.createBuffer(2, n, r); let s = 7; const rand = () => (s = s * 16807 % 2147483647) / 1073741824 - 1;
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const t = i / r; y += (rand() - y) * Math.exp(-t * 2.2) * .62; d[i] = y * Math.exp(-t * 4.2) * Math.min(1, t / .018) * .5; } for (const [t, v] of [[.009, .5], [.014, -.36], [.021, .3], [.031, -.22], [.043, .16]]) d[(t + ch * .0023) * r | 0] += v; }
    return ir;
  };
  /* 座位：左右、回声多少、音量、压掉多少低音。
     弦乐分两份从左右两边一起拉，音高差一点点、用的录音也错开，一把琴的录音听起来就是一群人。 */
  const SEAT = { piano: [-.12, .3, .95], harp: [.34, .42, .62], glock: [.22, .55, .28], mar: [-.36, .32, .5], vpizz: [-.3, .34, .5], cpizz: [.28, .3, .6], bass: [.04, .16, 1.2], cello: [.3, .45, .2, 1], viola: [-.3, .5, .15, 1], trem: [-.45, .5, .22, 1], vtrem: [.45, .5, .16, 1], clar: [.14, .42, .4], timp: [0, .4, .6], shake: [.42, .2, .4], wood: [-.4, .35, .22], log: [.2, .3, .3], tri: [-.5, .5, .1] };
  function stage() { // 一套座位，有自己的总音量和回声：夜里一收，尾巴也一起收得干干净净，不会拖到白天
    const out = gn(0, to), cv = c.createConvolver(); cv.normalize = false; cv.buffer = room(); cv.connect(gn(.5, out)); const wet = flt('highpass', 220, .5, cv), seats = {};
    const seat = k => seats[k] ||= (() => { const [p, w, v, two] = SEAT[k], mk = p => { const g = gn(v, pan(p, out)); g.connect(gn(w, wet)); return g; }; return { l: mk(p), r: two && mk(-p * .8) }; })();
    return { out, seat };
  }
  // 弹一颗。m 是 MIDI 音高，v 是力度，d 是按住几秒（不写就让它自己响完）。力度小的也闷一点，像真的轻轻弹
  function note(st, k, m, at, v = 1, d, o = {}) {
    const Z = bank[k], tun = m != null && Z[0].length > 2; let z; if (tun) { let b = 99; for (const q of Z) b = Math.min(b, Math.abs(q[2] - m)); z = Z.filter(q => Math.abs(q[2] - m) < b + .5); } else z = Z; const n = turn[k] = (turn[k] || 0) + 1, s = st.seat(k), t = Math.max(c.currentTime, at + (o.tight ? 0 : rnd(-.006, .008)));
    const one = (q, to, cent, skip) => {
      const b = c.createBufferSource(), g = c.createGain(), rate = (tun ? 2 ** ((m - q[2]) / 12) : 1) * 2 ** (cent / 1200), len = (q[1] - skip) / rate, D = Math.min(d ?? len, len), up = o.up ?? (s.r ? .22 : .002), off = o.off ?? (s.r ? .55 : .16); b.buffer = wave; b.playbackRate.value = rate; if (o.bend) { b.playbackRate.setValueAtTime(rate, t); b.playbackRate.linearRampToValueAtTime(rate * 2 ** (o.bend / 12), t + D); }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + up); if (o.swell) g.gain.linearRampToValueAtTime(v * o.swell, t + D); else if (s.r || d) g.gain.setValueAtTime(v, t + Math.max(up, D - off * .4)); if (d) g.gain.linearRampToValueAtTime(0, t + D + off * .6);
      const soft = v < .62 && !s.r && flt('lowpass', 1400 + 7000 * v, .3, to); b.connect(g); g.connect(soft || to); b.start(t, at0 + q[0] + skip, q[1] - skip); b.stop(t + (d ? D + off * .6 + .02 : len)); b.onended = () => { g.disconnect(); soft && soft.disconnect(); };
    };
    if (!s.r) return one(z[n % z.length], s.l, 0, 0); const w = o.wide || 5; one(z[0], s.l, -w, 0); one(z[z.length - 1], s.r, w, .13);
  }
  const fade = (p, v, sec) => { const t = c.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, sec); };

  // ---------- 白天 ----------
  // 每小节：低音，和弦（中间几个音），旋律 [几拍, 音高]
  const A = [[41, [57, 60, 64], [[1, 72], [1.5, 81], [.5, 79]]], [50, [57, 60, 65], [[1, 77], [2, 72]]], [43, [58, 62, 65], [[1, 74], [1.5, 82], [.5, 81]]], [48, [58, 60, 64], [[3, 79]]], [45, [55, 60, 64], [[1, 81], [1.5, 84], [.5, 82]]], [46, [57, 62, 65], [[1, 81], [1, 77], [1, 74]]], [48, [58, 62, 64], [[1.5, 79], [.5, 77], [1, 76]]], [41, [57, 60, 65], [[3, 77]]]];
  const A2 = [...A.slice(0, 6), [48, [58, 62, 64], [[1, 76], [1, 79], [1, 74]]], [41, [57, 60, 65], [[3, 77]]]];
  const B = [[50, [57, 62, 65], [[1.5, 74], [.5, 76], [1, 77]]], [48, [57, 60, 64], [[1, 76], [2, 72]]], [46, [58, 62, 65], [[1.5, 74], [.5, 72], [1, 74]]], [45, [57, 60, 65], [[1, 72], [2, 69]]], [43, [58, 62, 65], [[1, 70], [1, 74], [1, 79]]], [45, [55, 61, 64], [[1, 79], [1, 76], [1, 73]]], [46, [57, 62, 65], [[1, 74], [1, 77], [1, 82]]], [48, [58, 60, 64], [[1, 81], [2, 79]]]];
  const IN = [[41, [57, 60, 64], []], [46, [57, 62, 65], []], [41, [57, 60, 64], []], [48, [58, 60, 65], []]], OUT = [[46, [57, 62, 65], [[1, 81], [2, 77]]], [45, [57, 60, 64], [[1, 79], [2, 72]]], [43, [58, 62, 65], []], [41, [57, 60, 65], [[3, 69]]]], GAP = Array(5).fill(null);
  /* 每一段：曲子，谁唱（可以两样叠着），谁伴奏，要不要弦乐垫底。
     轮着来，所以同一天里不会老是同一个样子 */
  const SETS = {
    day: [
      [[IN, '', 'arp'], [A, 'piano', 'arp'], [A2, 'clar', 'arp', 1], [B, 'piano', 'roll', 1], [A2, 'glock harp', 'pizz', 1], [OUT, 'piano', 'roll', 1], [GAP]],
      [[IN, '', 'pizz'], [A, 'harp', 'pizz'], [A2, 'clar', 'pizz'], [B, 'clar', 'arp', 1], [A2, 'glock piano', 'waltz', 1], [OUT, 'clar', 'arp', 1], [GAP]],
      [[A, 'glock', 'roll'], [A2, 'piano', 'waltz', 1], [B, 'harp', 'roll', 1], [A2, 'clar', 'pizz', 1], [OUT, 'glock', 'arp', 1], [GAP]]],
    last: [[[IN, '', 'arp', 1], [A, 'glock', 'arp', 1], [B, 'piano', 'roll', 1], [A2, 'clar', 'arp', 1], [OUT, 'glock', 'roll', 1], [GAP]]],
    full: [[[IN, '', 'arp', 1], [A, 'piano clar', 'arp', 1], [A2, 'glock harp piano', 'pizz', 1], [B, 'clar', 'arp', 1], [A2, 'glock clar piano', 'all', 1], [OUT, 'piano clar', 'arp', 1], [GAP]]],
  };
  const SING = { piano: [0, .9], harp: [0, 1], glock: [12, .85], clar: [-12, .8] };
  function bar(st, [bass, ch, mel], who, acc, pad, t, q, i, n) {
    const L = 3 * q, arc = .86 + .14 * Math.sin(Math.PI * (i % 8 + .5) / 8), last = i === n - 1; // 一句话中间稍稍饱满，头尾轻
    let x = 0; for (const [d, m] of mel) { for (const k of who.split(' ')) if (k) { const [up, v] = SING[k]; note(st, k, m + up, t + x * q + (k === 'harp' ? .012 : 0), v * arc * (x ? .9 : 1), k === 'clar' ? d * q * .96 : k === 'piano' ? d * q + .5 : undefined, k === 'clar' ? { up: .06, off: .22 } : {}); } x += d; }
    const [a, b, e] = ch, v = arc * (who ? .5 : .62);
    if (acc === 'arp') [bass, a, b, e, b, a].forEach((m, j) => (j < 5 || !last) && note(st, j ? 'harp' : 'piano', m, t + j * q / 2, v * (j ? .6 : 1), j ? undefined : L));
    else if (acc === 'roll') { note(st, 'piano', bass, t, v, L + .3); ch.forEach((m, j) => note(st, 'piano', m, t + .03 + j * .035, v * .72, L + .2)); }
    else if (acc === 'waltz') { note(st, 'piano', bass, t, v, L); for (const j of last ? [1] : [1, 2]) for (const m of ch) note(st, 'piano', m, t + j * q, v * (j > 1 ? .5 : .6), q * .8); }
    if (acc === 'pizz' || acc === 'all') { note(st, 'bass', bass, t, .72 * arc); for (const j of last ? [1] : [1, 2]) ch.forEach((m, h) => note(st, h ? 'vpizz' : 'cpizz', m, t + j * q, arc * (j > 1 ? .36 : .46))); if (i % 4 === 3) note(st, 'tri', null, t + 2 * q, .5); }
    if (acc === 'all') [a, b, e, a + 12, e, b].forEach((m, j) => note(st, 'harp', m, t + j * q / 2, v * .7));
    if (pad) { note(st, 'cello', bass < 43 ? bass + 12 : bass, t - .06, .62 * arc, L + .1); note(st, 'viola', b, t - .04, .5 * arc, L + .1); note(st, 'viola', e, t - .04, .46 * arc, L + .1); }
  }
  let dy; // on：放不放；quiet：她在旁边，让一让；kind：哪一套（day / last / full）
  function day(on, quiet, kind = 'day') {
    if (!bank || !dy && !on) return; dy ||= { ...stage(), k: 0, kind: '', set: 0, sec: 0, i: 0, next: 0 }; const t = c.currentTime, k = on ? quiet ? .32 : 1 : 0;
    if (on && kind !== dy.kind) { dy.kind = kind; dy.set = dy.sec = dy.i = 0; }
    if (k !== dy.k) { if (!dy.k) { dy.next = t + (kind === 'full' ? 3.4 /* 等 win 的和弦落下去 */ : 1.2); dy.i = 0; /* 断过，就从这一句的开头再来 */ if (SETS[kind][dy.set][dy.sec][0] === GAP) step(); } dy.k = k; fade(dy.out.gain, k * (kind === 'full' ? .19 : .115), k ? .6 : .25); }
    if (!on) return; if (dy.next < t - .1) dy.next = t + .15;
    while (dy.next < t + .8 /* 早点排好，画面卡一下也不断 */) { const [tune, who, acc, pad] = SETS[kind][dy.set][dy.sec], q = 60 / (kind === 'full' ? 96 : kind === 'last' ? 80 : 88) * (dy.i === tune.length - 1 ? 1.07 : 1); if (tune[dy.i]) bar(dy, tune[dy.i], who, acc, pad, dy.next, q, dy.i, tune.length); dy.next += 3 * q; if (++dy.i >= tune.length) step(); }
  }
  function step() { dy.i = 0; const S = SETS[dy.kind]; if (++dy.sec >= S[dy.set].length) { dy.sec = 0; dy.set = (dy.set + 1) % S.length; } }

  // ---------- 夜里 ----------
  /* 跟着主人快醒的程度（wake）一层层加：
     睡得沉，只有踮着脚的低音和零星几颗旋律；越吵，拨弦越密、越快，木头敲击、碎弓的弦乐一样样进来；快睁眼时一路往上推。
     睁眼那一下全部收掉，连回声一起——最吓人的是突然安静，这时只剩心跳和她的脚步。等她睡回去，过一会儿才慢慢回来。 */
  const NB = [[38, 45, [62, 65, 69]], [38, 45, [62, 65, 69]], [46, 41, [62, 65, 70]], [45, 40, [61, 64, 67]], [38, 45, [62, 65, 69]], [43, 38, [62, 67, 70]], [39, 46, [63, 67, 70]], [45, 40, [61, 64, 67]], [43, 38, [62, 67, 70]], [41, 45, [62, 65, 69]], [39, 46, [63, 67, 70]], [46, 41, [62, 65, 70]], [43, 50, [62, 67, 70]], [40, 46, [62, 67, 70]], [45, 40, [62, 64, 69]], [45, 40, [61, 64, 67]]];
  // 旋律：[第几个八分音符, 音高, 多长（只有单簧管那几句要）]。同样是往上一跳六度，再溜下来
  const NM = [[[0, 69], [2, 77], [3, 76], [4, 74], [6, 69]], [], [[0, 70], [2, 77], [3, 74], [4, 70]], [[0, 69], [1, 70], [2, 73], [4, 76]], [[0, 69], [2, 77], [3, 76], [4, 74], [6, 69]], [[0, 74], [2, 82], [3, 81], [4, 79], [6, 74]], [[0, 75], [2, 79], [3, 77], [4, 75], [6, 70]], [[0, 73], [2, 76], [4, 69]],
    [[0, 70, 5], [6, 69, 2]], [[0, 69, 6]], [[0, 67, 5], [6, 70, 2]], [[0, 65, 6]], [[0, 67, 4], [4, 70, 4]], [[0, 74, 4], [4, 70, 4]], [[0, 69, 7]], [[0, 73], [2, 76], [4, 79]]];
  let nt;
  function night(wake, ph, dur = 3) { // wake 0–1；ph：off 不放 | play 她在睡 | warn 要醒了（dur 秒后睁眼）| hush 醒着
    if (!bank) return; if (!nt) { if (ph === 'off') return; nt = { ...stage(), k: 0, t: c.currentTime, next: 0, i: 0, ph: 'off', rest: 0 }; }
    const t = c.currentTime, gap = Math.max(0, t - nt.t), dt = Math.min(.1, gap), was = nt.ph, G = nt.out.gain; nt.t = t; nt.ph = ph;
    if (was === 'warn' && ph !== 'warn') { const R = nt.up.out.gain; R.cancelScheduledValues(t); R.setValueAtTime(R.value, t); R.linearRampToValueAtTime(0, t + .05); }
    if (ph === 'off' || ph === 'hush') {
      if (was !== ph) { const v = G.value; G.cancelScheduledValues(t); G.setValueAtTime(v, t); G.linearRampToValueAtTime(0, t + (ph === 'hush' ? .05 : .25)); }
      if (ph === 'hush') nt.rest = t + 1.8; nt.k = nt.next = 0; nt.i = nt.i >> 6 << 6; return; // 从这一大句的开头再来
    }
    if (t < nt.rest) return; if (was === 'off' || was === 'hush' || !nt.next) { nt.next = t + .1; G.cancelScheduledValues(t); G.setValueAtTime(0, t); G.setTargetAtTime(.056, t, ph === 'warn' ? .1 : 1.1); }
    const w = ph === 'warn', to = w ? 1 : wake; nt.k += (to - nt.k) * Math.min(1, dt * (to > nt.k ? 3.5 : .55)); const k = nt.k;
    if (w) { if (was !== 'warn') rise(t, dur); nt.next = 0; return; } if (was === 'warn') nt.next = t + .1;
    if (nt.next < t - .4) nt.next = t + .05;
    nt.far = Math.max(gap * 1.6, (nt.far || 0) * .97); const far = clamp(nt.far, .2, 1); // 画面慢的机器多排一点，不然会断；平时排得短，她一翻身音乐马上跟上
    while (nt.next < t + far) { const e = 30 / lerp(80, 132, k), s = nt.i % 8; tread(nt.next, nt.i >> 3 & 15, s, k, e); nt.i = (nt.i + 1) % 256; nt.next += e * (s % 2 ? .84 : 1.16); } // 前长后短，走路才有点蹑手蹑脚的样子
  }
  // 一样乐器从 a 开始进来，到 b 完全进来：轻轻冒出来，不是忽然多一样
  const inn = (k, a, b = a + .18) => clamp((k - a) / (b - a), 0, 1);
  function tread(t, b, s, k, e) {
    const [r, f, ch] = NB[b], N = (i, m, v, d, o) => v > .03 && note(nt, i, m, t, v, d, o), nx = NB[(b + 1) & 15][0], hi = inn(k, .5);
    if (s === 0) N('bass', r, .62 + .3 * k); if (s === 4) N('bass', f, .45 + .35 * k); if (s === 7) N('bass', nx + (nx > r ? -1 : 1), .6 * inn(k, .2)); if (s === 2 || s === 6) N('bass', s > 2 ? f : r, .6 * inn(k, .62));
    const P = [0, 1, 2, 1, 0, 2, 1, 2][s], on = s % 4 === 2 ? inn(k, .1) : s % 2 ? inn(k, .38) : s ? inn(k, .24) : inn(k, .55); N(ch[P] < 66 ? 'cpizz' : 'vpizz', ch[P], on * (.34 + .3 * k));
    if (hi && s % 2 === 0) N('vpizz', ch[(s / 2 + b) % 3] + 12, hi * .42);
    // 旋律。睡得沉时隔一句才唱一句，留出空来听她的呼吸
    const long = b > 7 && b < 15; if (k > .16 || b % 8 < 2 || b % 8 > 5 || b > 7 && b % 4 < 2) for (const [q, m, d] of NM[b]) if (q === s) { if (long) { N('clar', m - 12, .5 + .3 * k, d * e, { up: .07, off: .2 }); N('mar', m, inn(k, .4) * .5); } else { N('mar', m, .5 + .3 * k); N('harp', m - 12, .34 * (1 - inn(k, .3))); N('vpizz', m, inn(k, .3) * .7); N('glock', m + 12, inn(k, .72) * .35); } }
    if (s % 2) N('shake', null, inn(k, .36) * (s % 4 === 3 ? .9 : .6)); if (s === 2 || s === 6) N('wood', null, inn(k, .28) * .7); if (s === 0 || s === 3 || s === 6) N('log', null, inn(k, .55) * (s ? .7 : 1));
    if (s === 0) { const L = e * 8, soft = .5 * (1 - inn(k, .5, .8)); N('cello', r < 43 ? r + 12 : r, soft, L + .1); N('viola', ch[1], soft * .8, L + .1); const T = inn(k, .46, .85); N('trem', ch[0], T * .8, L + .1); N('trem', ch[2], T * .7, L + .1); N('vtrem', ch[1] + 12, T * .6, L + .1); }
  }
  function rise(t, dur) { // 要醒了：碎弓挤成一团往上滑，定音鼓滚起来，拨弦越爬越快。时间算好，正好在她睁眼那一下到顶
    const R = nt.up ||= stage(); R.out.gain.cancelScheduledValues(t); R.out.gain.setValueAtTime(.066, t); // 自己一套座位：她一睁眼就能单独掐掉
    note(R, 'timp', null, t, .12, dur + .2, { up: .1, swell: 9 }); for (const [i, m] of [['trem', 62], ['trem', 63], ['trem', 69], ['vtrem', 74], ['vtrem', 75], ['vtrem', 81]]) note(R, i, m, t, .16, dur + .2, { up: .15, swell: 7, bend: 2, wide: 9 });
    const n = Math.round(dur * 7); for (let j = 0; j < n; j++) { const x = j / n, u = t + .05 + dur * (1 - (1 - x) * (1 - .35 * x)); note(R, x < .3 ? 'cpizz' : 'vpizz', 57 + j + (j % 2 ? -1 : 0), u, .35 + .5 * x); if (j % 2 === 0) { note(R, 'bass', 45, u, .5 + .4 * x); note(R, 'log', null, u, .4 + .6 * x); } }
  }

  // 结局：竖琴一把抹上去，大家一起落在主和弦上
  let wn; function win() { if (!bank) return false; wn ||= stage(); const t = c.currentTime + .03; wn.out.gain.value = .18; [53, 57, 60, 65, 69, 72, 77, 81].forEach((m, j) => note(wn, 'harp', m, t + j * .062, .6 + j * .05)); const u = t + .54; for (const [k, m, v] of [['piano', 41, .8], ['piano', 60, .6], ['piano', 65, .6], ['piano', 69, .7], ['bass', 41, .8], ['glock', 89, .8], ['glock', 96, .5], ['tri', null, .8]]) note(wn, k, m, u, v); for (const [k, m] of [['cello', 53], ['viola', 60], ['viola', 69]]) note(wn, k, m, u - .1, .8, 2.6, { off: 1.6 }); note(wn, 'clar', 72, u, .6, 1.9, { up: .08, off: .8 }); return true; }
  return { load, day, night, win, get ready() { return !!bank; } };
};
