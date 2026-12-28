/* 「安检没过」的 X 光机画面（见 game.js 的 customs）。纯画上去的，不走 three。
   - 好笑全靠这一张图，所以图里不写字：四种语言、截图发出去，都看得懂。
   - 腮帮子里塞了什么，就照出什么（bag 就是 S.bag）。每个人塞的不一样，截图也就不一样，这是它值得转发的原因。
   - 节奏：箱子滑进来 → 骨架还在嚼 → 红框亮起，它停住不敢嚼 → 一样一样被框出来 → 安静一会儿，又偷偷嚼了一口。
   - 颜色照着真的安检机：吃的和布是橙，塑料是绿，金属是蓝；叠在一起越厚越深（multiply）。
   坐标：一只 1000×700 的箱子，仓鼠俯视、头朝上，趴在正中间。竖屏时箱子两头裁掉，仓鼠始终够大。 */
const Xray = (() => {
  const cv = document.getElementById('xray'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
  const ORG = '226,138,44', GRN = '86,158,84', BLU = '52,92,178', BONE = '58,84,120';
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ez = x => { x = cl(x); return x * x * (3 - 2 * x); };
  // 一样东西：里面淡，边上深一圈（X 光斜着穿过边缘，走的路更长）
  function lay(c, a, path, edge = a * 1.1, w = 3) { g.beginPath(); path(); g.fillStyle = `rgba(${c},${a})`; g.fill(); if (edge) { g.strokeStyle = `rgba(${c},${edge})`; g.lineWidth = w; g.stroke(); } }
  function line(c, a, w, path) { g.beginPath(); path(); g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; g.stroke(); }
  const rr = (x, y, w, h, r) => g.roundRect(x, y, w, h, r), oval = (x, y, a, b, r = 0) => g.ellipse(x, y, a, b, r, 0, TAU), at = (x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
  const poly = (...p) => { p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };

  // 腮帮子里的东西。原点在中间，大小按占几格来
  const seed = () => { lay(ORG, .5, () => { g.moveTo(0, -19); g.bezierCurveTo(12, -8, 12, 14, 0, 18); g.bezierCurveTo(-12, 14, -12, -8, 0, -19); }, .7, 2.5); lay(ORG, .45, () => oval(0, 3, 4.5, 9), 0); };
  const THINGS = {
    seed, almond: () => { lay(ORG, .6, () => { g.moveTo(0, -25); g.bezierCurveTo(20, -8, 19, 22, 0, 24); g.bezierCurveTo(-19, 22, -20, -8, 0, -25); }, .75); line(ORG, .5, 2, () => { g.moveTo(-6, -8); g.lineTo(-7, 14); g.moveTo(5, -10); g.lineTo(7, 14); }); },
    peanut: () => { lay(ORG, .3, () => { g.moveTo(-10, -30); g.bezierCurveTo(26, -42, 20, -6, 12, 0); g.bezierCurveTo(30, 10, 22, 40, 0, 38); g.bezierCurveTo(-24, 40, -26, 12, -13, 0); g.bezierCurveTo(-20, -6, -26, -24, -10, -30); }, .7); lay(ORG, .6, () => oval(0, -17, 9, 12), .5, 2); lay(ORG, .6, () => oval(-1, 19, 11, 14), .5, 2); },
    worm: () => { for (const [y, k] of [[-9, 1], [10, -1]]) for (let i = -4; i <= 4; i++) lay(ORG, .42, () => oval(i * 6.4, y + k * Math.cos(i * .5) * 7, 5, 6.5), .5, 1.6); },
    pellet: () => { lay(ORG, .5, () => rr(-13, -19, 26, 38, 5), .7); line(ORG, .4, 2, () => { g.moveTo(-9, -6); g.lineTo(9, -9); g.moveTo(-9, 8); g.lineTo(9, 5); }); },
    berry: () => { lay(ORG, .4, () => { g.moveTo(0, 25); g.bezierCurveTo(-28, 8, -24, -18, 0, -16); g.bezierCurveTo(24, -18, 28, 8, 0, 25); }, .6); for (const [x, y] of [[-9, -5], [8, -6], [0, 3], [-7, 10], [8, 9]]) lay(ORG, .6, () => oval(x, y, 2, 3), 0); line(GRN, .7, 4, () => { g.moveTo(-14, -20); g.lineTo(0, -14); g.lineTo(14, -20); g.moveTo(0, -14); g.lineTo(0, -26); }); },
    sprout: () => { line(ORG, .55, 4, () => { g.moveTo(0, 24); g.quadraticCurveTo(-5, 4, 0, -10); }); lay(ORG, .35, () => oval(-10, -15, 11, 6, .4), .5, 2); lay(ORG, .35, () => oval(10, -17, 11, 6, -.4), .5, 2); },
    tissue: () => { for (const [x, y, r] of [[-8, -6, 17], [9, -3, 16], [0, 9, 18]]) lay(ORG, .1, () => oval(x, y, r, r * .8), .28, 1.6); },
    cookie: () => { lay(ORG, .42, () => rr(-26, -47, 52, 94, 4), .75); line(ORG, .5, 2.4, () => { for (let i = 1; i < 4; i++) { g.moveTo(-26 + i * 13, -45); g.lineTo(-26 + i * 13, 45); } for (let i = 1; i < 7; i++) { g.moveTo(-24, -47 + i * 13.4); g.lineTo(24, -47 + i * 13.4); } }); },
    cheese: () => { lay(ORG, .62, () => { poly([-34, 30], [-34, -4], [22, -36], [36, -14], [36, 30]); g.closePath(); for (const [x, y, r] of [[-15, 14, 8], [10, -6, 9], [18, 17, 6]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU, true); } }, .75); },
    tie: () => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, r = 36 + 2.6 * Math.abs(Math.sin(a * 7)); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } for (let i = 120; i >= 0; i--) { const a = i / 120 * TAU, r = 17 - 2 * Math.abs(Math.sin(a * 7)); g[i < 120 ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.fillStyle = `rgba(${GRN},.42)`; g.fill(); g.strokeStyle = `rgba(${GRN},.7)`; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; line(GRN, .4, 2, () => { g.moveTo(Math.cos(a) * 19, Math.sin(a) * 19); g.lineTo(Math.cos(a + .12) * 34, Math.sin(a + .12) * 34); }); } line(BLU, .75, 4, () => g.arc(0, 0, 27, 0, TAU)); lay(BLU, .9, () => rr(-6, 22, 12, 9, 2), 0); }, // 里面那圈皮筋和铁扣
    eraser: () => { lay(GRN, .62, () => rr(-40, -21, 80, 42, 6), .8); lay(GRN, .3, () => g.rect(16, -21, 7, 42), 0); }
  }; THINGS.tie2 = THINGS.tie;
  // 横着塞的笔：木杆一根芯，圆珠笔一根管子一根弹簧。从左边脸穿到右边脸
  const PEN = { pa: 250, pb: 226, pc: 176, pd: 214, pe: 196 }, pen = (k, l) => k < 'pd' ? (lay(ORG, .4, () => rr(-l, -8, l * 2 - 26, 16, 2), .7), lay(ORG, .3, () => { poly([l - 26, -8], [l, 0], [l - 26, 8]); g.closePath(); }, .6), line(BLU, .8, 4, () => { g.moveTo(-l + 30, 0); g.lineTo(l - 3, 0); }), lay(BLU, .6, () => g.rect(-l + 6, -9, 20, 18), .8)) : (lay(GRN, .4, () => rr(-l, -9, l * 2 - 20, 18, 8), .7), line(GRN, .7, 5, () => { g.moveTo(-l + 24, 0); g.lineTo(l - 40, 0); }), line(BLU, .8, 2.4, () => { for (let i = 0; i < 12; i++) { g.moveTo(l - 90 + i * 5, -6); g.lineTo(l - 87 + i * 5, 6); } }), lay(BLU, .7, () => { poly([l - 20, -8], [l, 0], [l - 20, 8]); g.closePath(); }), lay(BLU, .5, () => rr(-l + 10, -17, 80, 5, 2), 0));
  let BIG = 1.42; const TALL = { cookie: 96, cheese: 68, tie: 74, tie2: 74, eraser: 46, peanut: 74, almond: 50, tissue: 46, berry: 50, worm: 40, sprout: 48, pellet: 40, seed: 38 }, WIDE = { eraser: 84, tie: 80, tie2: 80, cheese: 74, cookie: 56 };
  // 左右腮帮子各装哪些：先放大的，哪边矮放哪边
  function pack(bag) { bag = bag.filter(k => !PEN[k]); BIG = 1.42 * Math.min(1, Math.sqrt(520 / Math.max(1, bag.reduce((a, k) => a + (TALL[k] || 40), 0)))); /* 塞得太多就画小一点，不然脸会拖到箱子外面去 */ const s = [{ h: 0, w: 46, l: [] }, { h: 0, w: 46, l: [] }]; [...bag].sort((a, b) => (TALL[b] || 40) - (TALL[a] || 40)).forEach(k => { const p = s[0].h <= s[1].h ? s[0] : s[1]; const h = (TALL[k] || 40) * BIG; p.l.push([k, p.h + h / 2]); p.h += h + 2; p.w = Math.max(p.w, (WIDE[k] || 46) * BIG); }); return s; }

  // 箱子和衣服：别抢仓鼠的戏，画得淡一点
  function luggage() {
    lay(GRN, .04, () => rr(40, 40, 920, 620, 70), .42, 9); line(GRN, .3, 4, () => rr(62, 62, 876, 576, 54)); for (let i = 0; i < 7; i++) line(GRN, .07, 12, () => { g.moveTo(66, 118 + i * 77); g.lineTo(934, 118 + i * 77); });
    for (const y of [300, 400]) line(BLU, .24, 11, () => { g.moveTo(40, y); g.lineTo(960, y); }); lay(BLU, .5, () => rr(958, 286, 26, 128, 10)); for (const y of [104, 596]) { lay(BLU, .5, () => oval(24, y, 24, 30), .7); lay(BLU, .7, () => oval(24, y, 7, 7), 0); }
    line(BLU, .5, 5, () => { g.setLineDash([5, 7]); rr(50, 50, 900, 600, 62); }); g.setLineDash([]);
    // 叠好的衬衫，扣子一排
    at(210, 215, -.05, () => { for (const d of [0, 9]) lay(ORG, .1, () => rr(-112 + d, -120 + d, 224, 240, 22), .24); lay(ORG, .12, () => poly([-40, -120], [0, -70], [40, -120], [22, -128], [-22, -128]), .3); for (let i = 0; i < 6; i++) lay(GRN, .65, () => oval(0, -52 + i * 31, 5, 5), 0); });
    // 牛仔裤：拉链、铆钉、一颗铜扣
    at(205, 505, .06, () => { lay(ORG, .15, () => rr(-125, -92, 250, 176, 20), .3); line(BLU, .75, 6, () => { g.setLineDash([3, 4]); g.moveTo(-8, -80); g.lineTo(-8, -18); }); g.setLineDash([]); lay(BLU, .8, () => oval(-8, -86, 9, 9), 0); for (const [x, y] of [[-96, -70], [-66, -36], [60, -36], [96, -70]]) lay(BLU, .75, () => oval(x, y, 5, 5), 0); });
    // 毛衣，仓鼠就窝在上面
    at(520, 360, 0, () => { lay(ORG, .1, () => rr(-205, -270, 410, 545, 60), .2); for (let i = 0; i < 17; i++) line(ORG, .1, 4, () => { g.moveTo(-190 + i * 24, -258); g.lineTo(-190 + i * 24, 262); }); });
    // 墨镜
    at(800, 158, .16, () => { for (const s of [-1, 1]) lay(GRN, .4, () => oval(s * 41, 0, 34, 27), .7, 5); line(BLU, .85, 5, () => { g.moveTo(-8, -6); g.quadraticCurveTo(0, -14, 8, -6); g.moveTo(-74, -6); g.lineTo(-88, 44); g.lineTo(60, 50); g.moveTo(74, -6); g.lineTo(88, 36); g.lineTo(-40, 58); }); });
    // 卷起来的皮带
    at(812, 318, 0, () => { line(ORG, .5, 8, () => { for (let i = 0; i <= 150; i++) { const a = i / 150 * TAU * 3.2, r = 14 + i * .3; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }); line(BLU, .9, 7, () => rr(44, 2, 34, 42, 6)); line(BLU, .9, 5, () => { g.moveTo(60, 6); g.lineTo(60, 40); }); });
    // 牙膏、牙刷、一瓶沐浴露
    at(772, 512, -.12, () => { lay(GRN, .34, () => rr(-34, -78, 68, 142, 14), .6); lay(GRN, .5, () => rr(-13, -106, 26, 28, 4), .7); lay(ORG, .3, () => rr(-28, -20, 56, 78, 8), 0); }); at(880, 508, .1, () => { line(GRN, .7, 9, () => { g.moveTo(0, 90); g.lineTo(0, -58); }); for (let i = 0; i < 6; i++) line(GRN, .7, 4, () => { g.moveTo(4, -58 + i * 7); g.lineTo(20, -58 + i * 7); }); });
  }

  // 骨头：中间细两头粗
  const bone = (x1, y1, x2, y2, w = 8) => { line(BONE, .62, w, () => { g.moveTo(x1, y1); g.lineTo(x2, y2); }); for (const [x, y] of [[x1, y1], [x2, y2]]) lay(BONE, .4, () => oval(x, y, w * .8, w * .8), 0); };
  const toes = (x, y, a, l, w = 4) => at(x, y, a, () => { for (let i = -2; i <= 2; i++) line(BONE, .6, w, () => { g.moveTo(i * 3, 0); g.lineTo(i * 6.5, -l + Math.abs(i) * 3); }); });
  function hamster(bag, jaw, jig) {
    const s = pack(bag), side = [-1, 1];
    // 肉：矮胖的一团，屁股最宽。耳朵圆圆两片，长在头的两边——没有耳朵就看成老鼠或者青蛙
    for (const q of side) { lay(ORG, .22, () => oval(q * 62, -196, 33, 30, q * .5), .5, 4); lay(ORG, .16, () => oval(q * 63, -194, 19, 17, q * .5), 0); }
    lay(ORG, .3, () => { g.moveTo(0, -226); g.bezierCurveTo(52, -226, 92, -176, 98, -110); g.bezierCurveTo(150, -30, 176, 160, 84, 196); g.bezierCurveTo(44, 212, -44, 212, -84, 196); g.bezierCurveTo(-176, 160, -150, -30, -98, -110); g.bezierCurveTo(-92, -176, -52, -226, 0, -226); }, .42, 4);
    // 腮帮子：从嘴角一直鼓到肩膀后面。空的时候只有一点点
    s.forEach((p, i) => { const q = side[i], h = Math.max(60, p.h + 30), w = p.l.length ? p.w * .5 + 24 : 20, x = q * (48 + w), y = -178 + h / 2; lay(ORG, .2, () => { g.moveTo(q * 22, -204); g.bezierCurveTo(x + q * w * 1.3, -250, x + q * w * 1.45, y + h * .62, x, y + h * .57); g.bezierCurveTo(x - q * w * 1.25, y + h * .56, q * 46, -110, q * 22, -204); }, .55, 4); p.box = [x, y, w, h]; });
    // 脊柱、尾巴、肋骨
    for (let i = 0; i < 21; i++) { const y = -84 + i * 12.6, w = i < 5 ? 11 : i < 13 ? 12 : 15; lay(BONE, .6, () => rr(-w / 2, y, w, 10, 3), .3, 1.5); if (i > 12 && i < 19) line(BONE, .5, 3, () => { g.moveTo(-15, y + 9); g.lineTo(0, y + 3); g.lineTo(15, y + 9); }); } for (let i = 0; i < 5; i++) lay(BONE, .5, () => oval(0, 186 + i * 8, 4 - i * .5, 3.4), 0);
    for (let i = 0; i < 11; i++) for (const q of side) { const y = -44 + i * 11.5, w = 38 + Math.sin((i + 1) / 12 * Math.PI * .8) * 40; line(BONE, .46, 3.6, () => { g.moveTo(q * 5, y); g.bezierCurveTo(q * w * .8, y - 8, q * w * 1.12, y + 16, q * w * .74, y + 40); }); }
    for (const q of side) {
      lay(BONE, .3, () => { poly([q * 24, -58], [q * 60, -46], [q * 30, 6]); g.closePath(); }, .45, 2); // 肩胛
      bone(q * 58, -44, q * 92, 24); bone(q * 92, 24, q * 58, 66, 6); toes(q * 54, 68, q * -2.4, 17); // 两只前爪搭在肚子上
      lay(BONE, .42, () => { g.moveTo(q * 8, 118); g.bezierCurveTo(q * 34, 96, q * 40, 128, q * 26, 150); g.bezierCurveTo(q * 32, 178, q * 14, 186, q * 10, 170); g.closePath(); }, .5, 2); lay(BONE, .3, () => oval(q * 22, 164, 5, 7), 0); // 骨盆
      bone(q * 32, 146, q * 98, 118, 10); bone(q * 98, 118, q * 96, 182, 8); toes(q * 98, 186, q * 2.5, 34, 4.4);
    }
    // 头骨：两颗大门牙是整张图的笑点，画大一点。jaw：下巴往下掉多少
    lay(BONE, .36, () => { g.moveTo(0, -204); g.bezierCurveTo(22, -204, 22, -186, 32, -174); g.bezierCurveTo(60, -150, 54, -94, 0, -88); g.bezierCurveTo(-54, -94, -60, -150, -32, -174); g.bezierCurveTo(-22, -186, -22, -204, 0, -204); }, .6, 3);
    for (const q of side) { line(BONE, .6, 4.4, () => { g.moveTo(q * 22, -188); g.bezierCurveTo(q * 68, -178, q * 64, -126, q * 42, -118); }); lay(BONE, .34, () => oval(q * 31, -152, 15, 17), .7, 3.6); lay(BONE, .5, () => oval(q * 24, -106, 9, 11, q * -.3), .3, 2); line(BONE, .5, 5, () => { g.moveTo(q * 34, -126); g.quadraticCurveTo(q * 30, -170 - jaw * .4, q * 7, -196 - jaw); }); lay(BONE, .82, () => rr(q > 0 ? 1.4 : -11.4, -236, 10, 40, 4), 0); lay(BONE, .5, () => rr(q > 0 ? 1 : -6, -214 - jaw * 1.6, 5, 22, 2), 0); }
    // 塞在里面的东西
    const got = []; s.forEach((p, i) => { const q = side[i], [x, y, w, h] = p.box, top = y - p.h / 2 + 4; p.l.forEach(([k, d], j) => { const px = x + q * (w * .06), py = top + d, a = q * (.1 + (j * .37 + i * .2) % .4) + Math.sin(jig * 9 + j * 2) * .05 * Math.min(1, jaw / 5); at(px, py, a, () => { g.scale(BIG, BIG); (THINGS[k] || seed)(); }); got.push([px, py, (WIDE[k] || 44) * BIG + 12, (TALL[k] || 40) * BIG + 6]); }); });
    bag.filter(k => PEN[k]).forEach((k, i) => { const y = -196 + i * 24, l = PEN[k]; at(0, y, (i % 2 ? -.06 : .05) + Math.sin(jig * 9) * .02 * Math.min(1, jaw / 5), () => pen(k, l)); got.push([0, y, l * 2 + 16, 44]); }); return got;
  }

  let on = false, t0 = 0, bag = [], fx = [], say = null, raf = 0;
  const Z = 1.2, IN = 1.7, HIT = 2.7, STEP = .34; // 滑进来；红框亮；之后每隔多久框一样
  function draw(t) {
    const W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1), wide = W > H; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#17131f'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
    // 屏幕摆在正中间：这一段没有字，字等黑屏以后再出
    const m0 = wide ? H < 500 ? 22 : Math.max(40, H * .09) : 0, h = wide ? H - m0 * 2 : Math.min(H - 160, (W - 28) * 1.06) /* 再高就放得太大，横着塞的笔会被裁掉 */, w = wide ? Math.min(W - 140 /* 右上角留给静音按钮 */, h * 1.55) : W - 28, x = (W - w) / 2, y = (H - h) / 2;
    g.fillStyle = '#2b2536'; g.beginPath(); g.roundRect(x - 8, y - 8, w + 16, h + 16, 18); g.fill(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 11); g.clip(); g.fillStyle = '#f3f5f1'; g.fillRect(x, y, w, h);
    const k = Math.min(h / 690, Math.max(w / 1000, h / 760)), slide = calm ? 0 : (1 - ez(t / IN)) * (w / k + 1100), cx = x + w / 2, cy = y + h / 2; g.translate(cx, cy); g.scale(k, k); g.translate(-520 + slide, -350);
    g.globalCompositeOperation = 'multiply'; for (let i = -9; i < 20; i++) line(BLU, .05, 3, () => { g.moveTo(i * 95 - slide % 95, -400); g.lineTo(i * 95 - slide % 95, 1100); }); // 传送带
    luggage(); const n = bag.length, end = HIT + .3 + n * STEP, chew = calm ? 0 : t < HIT ? 1 : t > end + 1.5 && (t - end - 1.5) % 4.2 < .5 ? 1 : 0, jaw = chew * (4.5 + 4.5 * Math.sin(t * 19)); let got; g.save(); g.translate(520, 362); g.scale(Z, Z); got = hamster(bag, jaw, t); g.restore();
    g.globalCompositeOperation = 'source-over'; const m = calm ? 99 : t;
    if (m > HIT) { const a = m < HIT + .8 ? (m * 6 | 0) % 2 ? .25 : 1 : 1; g.strokeStyle = `rgba(226,34,40,${a})`; g.lineWidth = 7; const far = Math.max(190, ...got.map(q => Math.abs(q[0]) + q[2] / 2 + 26)) * Z, [l, tp, r, b] = [520 - far, 52, 520 + far, 636], c = 54; g.beginPath(); for (const [px, py, sx, sy] of [[l, tp, 1, 1], [r, tp, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) { g.moveTo(px + sx * c, py); g.lineTo(px, py); g.lineTo(px, py + sy * c); } g.stroke(); }
    g.lineWidth = 3.4; got.forEach(([px, py, bw, bh], i) => { if (m < HIT + .3 + i * STEP) return; g.strokeStyle = 'rgba(226,34,40,.92)'; g.strokeRect(520 + (px - bw / 2) * Z, 362 + (py - bh / 2) * Z, bw * Z, bh * Z); });
    g.restore();
  }
  function tick() { if (!on) return; const t = (performance.now() - t0) / 1000; while (fx.length && t > fx[0][0]) say?.(fx.shift()[1]); draw(t); raf = requestAnimationFrame(tick); }
  return {
    get on() { return on; }, draw, end: n => calm ? 4 : HIT + .3 + n * STEP + 2.6, // 几秒放完：最后偷偷嚼的那一口要看得到
    /* sound('belt' | 'alarm' | 'item')：声音在 game.js 里，跟着这里的节奏放 */
    show(list, sound) { bag = [...list]; say = sound; fx = calm ? [[0, 'alarm']] : [[0, 'belt'], [HIT, 'alarm'], ...bag.map((_, i) => [HIT + .3 + i * STEP, 'item'])]; t0 = performance.now(); on = true; cv.hidden = false; cancelAnimationFrame(raf); draw(0); raf = requestAnimationFrame(tick); },
    hide() { on = false; cv.hidden = true; }
  };
})();
