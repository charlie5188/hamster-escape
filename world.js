/* 场景：亚克力笼、卧室、主人、仓鼠。1 单位 = 1 厘米。
   笼子参考现在常见的"木框 + 透明亚克力 + 14 厘米厚垫料 + 顶部喂食天窗"。
   四面光滑、咬不动，唯一的出口是头顶那扇主人从来不扣的天窗，所以逃脱 = 想办法变高。 */
const CAGE = { x: -110, z: -110, hw: 50, hd: 26, bed: 14, roof: 30, top: 40 };
const ROOM = { x: 190, z: 160, h: 240 };
const DOOR = { x0: 82, x1: 163 };
// 笼内固定物的占地（笼内坐标 x0,x1,z0,z1），家具拖不进去、垫料也刨不动
const FIX = { house: [14, 38, -20.5, -1.5], wheel: [-42, -18, -19.5, -7.5], bowl: [31, 41, 12, 22], bath: [-43, -21, 8, 22], bottle: [-49.5, -43, -2, 4] };
/* 木屋屋顶。屋檐还是 30（花盆上来的那一级不变），中间拱起一条屋脊：屋顶是平的时候，离天窗差 11 厘米，
   仓鼠站直了也够不着，天窗像是自己开的。靠近屋檐那一圈留平，刚爬上来站得稳。w：离笼子中线多远 */
const RISE = 3.8, roofUp = w => { const k = Math.max(0, Math.min(1, (8.6 - Math.abs(w + 11)) / 7.8)); return RISE * k * (.5 + k * (1.5 - k)); };
const HATCH = { x0: 14, x1: 36, z0: -13, z1: 15 };
const BAG = { x: -42, z: -108, a: 16.5, b: 21, h: 18 };

const World = (() => {
  const scene = new T.Scene(); scene.fog = new T.Fog(0xffffff, 160, 760);
  const { E, C, X } = Sculpt;
  const mesh = (geo, mat, p, x = 0, y = 0, z = 0, cast = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p && p.add(m); return m; };
  const group = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p && p.add(g); return g; };
  const box = (w, h, d, mat, p, x, y, z, r = .4) => mesh(rbox(w, h, d, r), mat, p, x, y, z);
  const cyl = (rt, rb, h, mat, p, x, y, z, seg = 28) => mesh(new T.CylinderGeometry(rt, rb, h, seg), mat, p, x, y, z);
  const ball = (r, mat, p, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(new T.SphereGeometry(r, 32, 24), mat, p, x, y, z); m.scale.set(sx, sy, sz); return m; };
  // 旋转体的轮廓按“外面朝外”统一方向，不管写的时候是从上往下还是从下往上
  const lathe = (pts, mat, p, x, y, z, seg = 56) => { const q = [...pts, [0, pts[pts.length - 1][1]], [0, pts[0][1]]]; if (q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0) pts = [...pts].reverse(); return latheM(pts, mat, p, x, y, z, seg); }, latheM = (pts, mat, p, x, y, z, seg) => mesh(new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), seg), mat, p, x, y, z);
  const extr = (sh, depth, mat, bevel = .15) => new T.Mesh(new T.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 28 }), mat);
  const put = (m, p, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };

  // ---------- 画布贴图 ----------
  function tex(w, h, draw, rx = 1, ry = 1, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 12; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; }
  const planks = b => tex(2048, 2048, (g, w, h) => {
    const n = 10, ph = h / n, tones = ['#b98350', '#c48e5a', '#ad7747', '#be8854', '#b47d4c', '#c9955f']; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
      const x = ((i * .37 + k * .5) % 1) * w, L = w / 2; g.save(); g.beginPath(); g.rect(x - (x + L > w ? 0 : 0), i * ph, L, ph); g.rect(x - w, i * ph, L, ph); g.clip(); const t = tones[(r() * 6) | 0];
      g.fillStyle = b ? '#999' : t; g.fillRect(0, i * ph, w, ph); for (let j = 0; j < 90; j++) { g.strokeStyle = b ? '#555' : '#6a3e1c'; g.globalAlpha = .04 + r() * .16; g.lineWidth = .6 + r() * 2.6; const y = i * ph + r() * ph, q = (r() - .5) * 20; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + q, w * .6, y - q, w, y + q * .3); g.stroke(); }
      g.globalAlpha = 1; g.restore(); g.fillStyle = b ? '#000' : '#4c2c14'; g.fillRect(x % w, i * ph, 3, ph);
    } g.fillStyle = b ? '#000' : '#4c2c14'; for (let i = 0; i < n; i++) g.fillRect(0, i * ph, w, 4);
  }, 2.4, 2.1, !b);
  const wallTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#a9bfae'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < .5 ? '#fff' : '#5e7a68'; g.globalAlpha = .035; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); } g.globalAlpha = 1; }, 4, 3);
  const curls = b => tex(1024, 1024, (g, w) => { // 刨花底纹：颜色和凹凸用同一组随机数
    let s = 99; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fillStyle = b ? '#222' : '#c79f66'; g.fillRect(0, 0, w, w); g.lineCap = 'round';
    for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * w, a = r() * 6.28, L = 16 + r() * 46, k = (r() - .5) * 40, wd = 5 + r() * 9, q = i / 5200, t = r(); for (const ox of [0, x > w - 70 ? -w : x < 70 ? w : 0]) for (const oy of [0, y > w - 70 ? -w : y < 70 ? w : 0]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a); const st = (c, l, dy) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(-L / 2, dy); g.quadraticCurveTo(0, k + dy, L / 2, dy); g.stroke(); }; if (b) { const v = 60 + q * 190 | 0; st('#111', wd + 3, 1); st(`rgb(${v},${v},${v})`, wd, 0); } else { st('rgba(140,96,48,.26)', wd + 1.5, 2.5); st(['#edd3a3', '#e2c08a', '#f6e4c0', '#d6ae74', '#f1dcb2'][t * 5 | 0], wd, 0); st('rgba(255,248,226,.35)', wd * .25, -wd * .22); } g.restore(); } }
  }, 1, 1, !b);
  const curlC = curls(false), curlB = curls(true);
  const meshTex = tex(64, 64, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = '#fff'; g.lineWidth = 9; g.strokeRect(0, 0, w, w); });
  /* 窗外（n：0 白天，1 夜里，2 雷雨夜）。以前是一片空白的蓝天加几个椭圆，屋里再细，抬头一看就穿帮。
     三种天气画的是同一片街：同一颗种子，房子、树、电线杆都在原位，夜里只是换了光、亮了几扇窗。
     天际线画在中间偏下：从地板上抬头看是天和屋顶尖，爬到桌上、笼顶才看得到人家的窗——越高看得越多。 */
  const vista = n => tex(LITE ? 1024 : 1536, LITE ? 1024 : 1536, (g, W) => {
    g.scale(W / 1024, W / 1024); let s = 41; const r = (a = 0, b = 1) => a + (b - a) * ((s = (s * 16807) % 2147483647) / 2147483647), day = !n, wet = n === 2, H = 1024, w = 1024;
    const mixc = (a, b, k) => { const p = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number), A = p(a), Q = p(b); return `rgb(${A.map((v, i) => Math.round(v + (Q[i] - v) * k)).join()})`; };
    const air = day ? '#cfe3e6' : wet ? '#39455a' : '#46557a', tone = (c, far = 0) => day ? mixc(c, air, far) : mixc(mixc(c, wet ? '#121824' : '#141c33', .8), air, far * .8); // 越远越接近天边的颜色；夜里统统压成发蓝的剪影
    const puff = (x, y, q, c, a, hard = .55) => { const k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, c); k.addColorStop(hard, c); k.addColorStop(1, c.replace('rgb(', 'rgba(').replace(')', ',0)')); g.globalAlpha = a; g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); g.globalAlpha = 1; };
    const sk = g.createLinearGradient(0, 0, 0, 640); (day ? [[0, '#63b2dc'], [.45, '#a3d5e6'], [.8, '#dcebe2'], [1, '#fbeccd']] : wet ? [[0, '#131824'], [.6, '#2a3345'], [1, '#444f66']] : [[0, '#0f1730'], [.45, '#23315a'], [.8, '#45588a'], [1, '#6f7fa8']]).forEach(([p, c]) => sk.addColorStop(p, c)); g.fillStyle = sk; g.fillRect(0, 0, w, H);
    if (n === 1) { // 星星有大有小、有冷有暖；月亮有一圈晕，面上有淡淡的斑
      for (let i = 0; i < 260; i++) { const x = r(0, w), y = r(0, 470) * r(.3, 1), q = r() ** 5; puff(x, y, 1.1 + q * 3.2, ['rgb(255,255,255)', 'rgb(206,222,255)', 'rgb(255,236,206)'][r(0, 3) | 0], (.35 + .65 * q) * (1 - y / 620), .3); }
      const mx = 604, my = 262; puff(mx, my, 230, 'rgb(150,172,224)', .2, .02); puff(mx, my, 96, 'rgb(236,232,214)', .3, .1); g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(mx, my, 31, 0, TAU); g.fill(); g.save(); g.clip(); [[-9, -8, 11], [10, 3, 9], [-3, 13, 8], [13, -14, 5], [-18, 8, 5]].forEach(([a, b, q]) => puff(mx + a, my + b, q, 'rgb(205,190,160)', .42, .4)); puff(mx + 20, my + 16, 34, 'rgb(196,186,170)', .3, .1); g.restore();
    }
    const cloud = (x, y, k, a = 1) => { const L = []; for (let i = 0; i < 34; i++) { const u = i / 33 * 2 - 1 + r(-.06, .06), v = r() * Math.max(0, 1 - u * u) * (.75 + .25 * Math.sin(u * 7 + x)); L.push([x + u * 120 * k, y - v * 58 * k, (17 + 25 * Math.max(0, 1 - u * u) * r(.6, 1.1)) * k]); } const C = day ? ['rgb(176,200,214)', 'rgb(240,244,240)', 'rgb(255,255,252)'] : wet ? ['rgb(20,25,37)', 'rgb(40,49,66)', 'rgb(72,84,106)'] : ['rgb(40,52,88)', 'rgb(74,90,134)', 'rgb(134,150,192)'];
      C.forEach((c, j) => L.forEach(([a0, b0, q]) => puff(a0 - j * 3 * k, b0 + (10 - j * 11) * k, q * (1 - j * .15), c, a * [.55, .6, .42][j], [.3, .45, .4][j]))); };
    if (wet) for (let i = 0; i < 16; i++) cloud(r(0, w), r(20, 480), r(1.2, 2.4), .8); else [[190, 150, 1.05], [520, 96, .7], [830, 210, 1.2], [360, 330, .8], [700, 372, .62], [80, 380, .6], [960, 60, .8]].forEach(([x, y, k]) => cloud(x, y, k, day ? .95 : .4));
    s = 97; // 从这里往下重新数种子：三种天气的街景必须一模一样
    [[486, 26, '#8fb3a6', .62], [522, 18, '#78a07f', .38]].forEach(([y, a, c, f], j) => { g.fillStyle = tone(c, f); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * .006 + j * 2) * a + Math.sin(x * .017 + j) * a * .4 + Math.sin(x * .09) * 1.6); g.lineTo(w, H); g.fill(); });
    const tree = (x, y, k, c0, c1, c2, f) => { g.fillStyle = tone('#5d4a3a', f); g.fillRect(x - 3 * k, y - 20 * k, 6 * k, 60 * k); for (const [c, dx, dy, m, z] of [[c0, 4, 6, 26, 1], [c1, -2, -4, 24, .8], [c2, -8, -14, 16, .52]]) for (let i = 0; i < m; i++) { const a = r(0, TAU), q = Math.sqrt(r()) * 34 * k; puff(x + Math.cos(a) * q * 1.05 * z + dx * k, y - 46 * k + Math.sin(a) * q * z + dy * k, r(9, 16) * k, tone(c, f), .95, .7); }
      for (let i = 0; i < 150 * k; i++) { const a = r(0, TAU), q = Math.sqrt(r()) * 44 * k; g.fillStyle = tone(r() < .5 ? c2 : c1, f); g.globalAlpha = .8; g.beginPath(); g.ellipse(x + Math.cos(a) * q * 1.08, y - 46 * k + Math.sin(a) * q, 2.6 * k, 1.5 * k, r(0, 3), 0, TAU); g.fill(); } g.globalAlpha = 1; };
    const GR = ['#3f6b45', '#5b8d50', '#93b862'], GR2 = ['#4a7350', '#719c5a', '#b2c46c'];
    const house = (x, y, k, wall, roof, f) => { // x：左边，y：屋檐
      const a = 118 * k, b = 96 * k, e = 9 * k, t = 46 * k; g.fillStyle = tone(wall, f); g.fillRect(x, y, a, b + 60 * k); const sh = g.createLinearGradient(x, y, x, y + b); sh.addColorStop(0, `rgba(30,34,60,${day ? .3 : .4})`); sh.addColorStop(.28, 'rgba(30,34,60,0)'); g.fillStyle = sh; g.fillRect(x, y, a, b);
      g.fillStyle = tone(mixc(roof, '#30343c', .25), f); g.fillRect(x - e, y - 3 * k, a + e * 2, 6 * k);
      g.save(); g.beginPath(); g.moveTo(x - e, y); g.lineTo(x + a * .2, y - t); g.lineTo(x + a * .8, y - t); g.lineTo(x + a + e, y); g.closePath(); g.fillStyle = tone(roof, f); g.fill(); g.clip(); for (let j = 0; j < 9; j++) { g.fillStyle = `rgba(20,20,40,${.1 + j * .012})`; g.fillRect(x - e, y - t + j * t / 9, a + e * 2, 1.6 * k); } for (let j = 0; j < 26; j++) { g.fillStyle = r() < .5 ? 'rgba(255,240,220,.07)' : 'rgba(20,20,40,.07)'; g.fillRect(x - e + r(0, a), y - t + (r(0, 9) | 0) * t / 9, 9 * k, t / 9); } if (day) { const l = g.createLinearGradient(x, 0, x + a, 0); l.addColorStop(0, 'rgba(255,240,205,.3)'); l.addColorStop(.6, 'rgba(255,240,205,0)'); g.fillStyle = l; g.fillRect(x - e, y - t, a + e * 2, t); } else { g.fillStyle = 'rgba(150,172,224,.12)'; g.fillRect(x - e, y - t, a + e * 2, 3 * k); } g.restore();
      for (const [u, v] of [[.14, .2], [.58, .2], [.14, .66], [.58, .66]]) { const on = r() < .42 && !day, X = x + a * u, Y = y + b * v, q = 30 * k, z = 24 * k; g.fillStyle = tone('#f4efe4', f); g.fillRect(X - 2 * k, Y - 2 * k, q + 4 * k, z + 4 * k); g.fillStyle = on ? '#ffc873' : day ? mixc('#7d9cab', air, f) : '#1a2440'; g.fillRect(X, Y, q, z); if (on) { puff(X + q / 2, Y + z / 2, 46 * k, 'rgb(255,190,110)', .3, .05); g.fillStyle = 'rgba(255,240,200,.6)'; g.fillRect(X + q * .1, Y + z * .1, q * .34, z * .8); } else if (day) { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(X, Y + z); g.lineTo(X + q * .5, Y); g.lineTo(X + q * .75, Y); g.lineTo(X + q * .25, Y + z); g.fill(); } g.fillStyle = tone('#f4efe4', f); g.fillRect(X + q / 2 - k, Y, 2 * k, z); }
    };
    for (let i = 0; i < 9; i++) house(i * 124 - 40 + r(-12, 12), 556 + r(-12, 14), .62, ['#e8dcc6', '#dcd6cc', '#e9cfb4'][i % 3], ['#8f6a5a', '#6f7f8c', '#a4705a', '#7b8472'][(i * 3) % 4], .42);
    for (let i = 0; i < 11; i++) tree(i * 100 + r(-30, 40), 640 + r(-14, 14), r(.7, 1), ...GR, .3);
    house(96, 604, 1.15, '#efe3cd', '#5f7a8c', .12); house(420, 640, 1.3, '#e6d3b8', '#b26a4c', .06); house(760, 612, 1.2, '#dfe3dc', '#6b6f78', .12);
    g.strokeStyle = tone('#4a4a4e', .15); g.fillStyle = tone('#75706a', .1); g.fillRect(332, 400, 9, 420); g.fillRect(306, 420, 62, 5); g.fillRect(314, 440, 46, 5); g.fillRect(345, 452, 14, 26); // 电线杆
    const wire = (y0, y1, d, y) => y0 + (y1 - y0) * y + d * 4 * y * (1 - y); g.lineWidth = 1.7; for (const [a, b, d] of [[420, 392, 34], [424, 400, 42], [442, 424, 38]]) for (const [x0, x1, y0, y1] of [[-20, 336, b, a], [336, 1050, a, b - 20]]) { g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(x0 + (x1 - x0) * i / 30, wire(y0, y1, d, i / 30)); g.stroke(); }
    if (day) for (const u of [.36, .385, .44]) { const x = 336 + 714 * u, y = wire(420, 372, 34, u); g.fillStyle = '#5a5148'; g.beginPath(); g.ellipse(x, y - 5, 5, 4.6, -.3, 0, TAU); g.ellipse(x + 4, y - 9.5, 3, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#e6d8c2'; g.beginPath(); g.ellipse(x + 1, y - 3.6, 3, 2.7, 0, 0, TAU); g.fill(); g.strokeStyle = '#5a5148'; g.beginPath(); g.moveTo(x - 4, y - 5); g.lineTo(x - 11, y - 1); g.stroke(); } // 三只麻雀
    for (const [x, y, k, c] of [[20, 830, 2.3, 0], [262, 846, 1.9, 1], [150, 880, 2.1, 1], [610, 862, 2, 0], [690, 830, 2.5, 1], [930, 836, 2.2, 0], [1030, 800, 2, 1], [420, 900, 1.8, 0], [520, 916, 2.2, 1], [820, 900, 2.2, 1]]) tree(x, y, k, ...(c ? GR2 : GR), 0); g.fillStyle = tone('#4a7350'); g.fillRect(0, 900, w, 124); // 近处一丛一丛高低不齐，不能像路边一排棒棒糖
    if (wet) { g.fillStyle = 'rgba(70,84,110,.22)'; g.fillRect(0, 0, w, H); }
  });
  const skyDay = vista(0), skyNight = vista(1), skyRain = vista(2); [skyDay, skyNight, skyRain].forEach(t => t.wrapS = t.wrapT = T.ClampToEdgeWrapping);

  // ---------- 材质 ----------
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: col(c), roughness: .8, ...o });
  const woodGLSL = (ax, k = 1) => `vec3 q=vO.${ax};float g=fbm(q*vec3(.05,1.1,1.1)*${k.toFixed(2)}+3.);float rg=sin((q.y+q.z*.6+g*5.)*2.1*${k.toFixed(2)})*.5+.5;float fi=vn(q*vec3(.5,14.,14.));K*=mix(vec3(.74,.66,.56),vec3(1.06),clamp(rg*.45+g*.55+.12,0.,1.));K*=.93+.1*fi;hgt=(rg*.4+fi*.5)*.012;rgh=-rg*.1;`;
  const M = {
    wood: solid({ color: col('#dcc19c'), roughness: .62 }, woodGLSL('xyz')), woodZ: solid({ color: col('#dcc19c'), roughness: .62 }, woodGLSL('zyx')), woodY: solid({ color: col('#dcc19c'), roughness: .62 }, woodGLSL('yxz')),
    ply: solid({ color: col('#e2cba6'), roughness: .6 }, woodGLSL('xyz') + 'if(abs(vON.y)<.6){float l=sin(vO.y*13.);K*=mix(vec3(.66,.55,.43),vec3(1.05),smoothstep(-.4,.4,l));}'),
    dark: solid({ color: col('#8f6d52'), roughness: .55 }, woodGLSL('xyz', .5)), darkY: solid({ color: col('#8f6d52'), roughness: .55 }, woodGLSL('yxz', .5)),
    terra: solid({ color: col('#c9977c'), roughness: .95 }, 'float n=fbm(vO*1.1);float f=vn(vO*9.);K*=.82+.34*n;K=mix(K,vec3(.75,.62,.52),smoothstep(.55,.8,n)*.22);K*=.96+.08*f;hgt=f*.012+n*.05;'),
    glaze: std('#f3ead9', { roughness: .16 }), glazeB: std('#5f86a5', { roughness: .16 }), chrome: std('#dfe4e6', { roughness: .16, metalness: 1 }), white: std('#f6f1e8', { roughness: .5 }), black: std('#150f16', { roughness: .08 }),
    coral: std('#e9775f', { roughness: .5 }), fluff: std('#fffaf0', { roughness: 1 }),
    quilt: solid({ color: col('#a5a3b0'), roughness: 1 }, 'vec2 q=(abs(vON.y)>.6?vO.xz:abs(vON.x)>abs(vON.z)?vO.zy:vO.xy)/9.;vec2 c=floor(q);vec2 f=fract(q)-.5-(vec2(h13(vec3(c,1.)),h13(vec3(c,2.)))-.5)*.4;float r=length(f),a=atan(f.y,f.x)+h13(vec3(c,3.))*6.;float st=.13+.055*cos(a*5.);K=mix(K,vec3(.93,.74,.38),smoothstep(.012,-.012,r-st)*step(.45,h13(vec3(c,4.))));float w=vn(vO*vec3(5.,5.,5.));K*=.93+.12*w;hgt=w*.014+vn(vO*vec3(.12,.2,.2))*1.3+vn(vO*vec3(.3,.3,.42)+7.)*.45;'),
    cloth: solid({ color: col('#f3ebdf'), roughness: 1 }, 'float w=vn(vO*6.);K*=.95+.06*w;hgt=w*.012+vn(vO*vec3(.16,.2,.3))*.3;'),
    sand: solid({ color: col('#efdcb8'), roughness: 1 }, 'float f=h13(floor(vO*7.));K*=.84+.26*f;hgt=vn(vO*7.)*.05+fbm(vO*.7)*.35;'),
    plush: solid({ vertexColors: true, roughness: 1 }, 'float w=vn(vO*5.);K*=.86+.24*w;hgt=w*.09;')
  };

  // ---------- 灯光 ----------
  const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1), sun = new T.DirectionalLight(0xffffff, 1); scene.add(hemi, sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(LITE ? 2048 : 4096); sun.shadow.bias = -.0005; sun.shadow.normalBias = .22; sun.shadow.radius = 2.4;
  Object.assign(sun.shadow.camera, { left: -95, right: 347, top: 275, bottom: -174, near: 10, far: 950 });
  const lamp = new T.PointLight(0xffc27a, 0, 460, 1.4); lamp.position.set(53, 78, -132); scene.add(lamp);
  const doorLight = new T.PointLight(0xffa552, 0, 130, 1.6); scene.add(doorLight);
  const torch = new T.SpotLight(0xfff2cf, 0, 520, .2, .45, .6); torch.position.set(104, 82, -104); scene.add(torch, torch.target);
  // 手电有真影子：东西后面是黑的，玩家看一眼就知道哪里照不到。只在扫的时候画；近处裁到离光斑 45 厘米以内，不然床自己会把半个房间都遮掉（game.js 的 shaded 用同一个 45）
  torch.castShadow = true; torch.shadow.mapSize.setScalar(LITE ? 512 : 1024); torch.shadow.autoUpdate = false; torch.shadow.bias = -.002; torch.shadow.normalBias = .3; torch.shadow.radius = 2; Post.torch = torch;
  const addM = o => new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, ...o });
  const beam = mesh(new T.ConeGeometry(1, 1, 40, 1, true).translate(0, -.5, 0).rotateX(-Math.PI / 2), addM({ color: 0xffeebb, opacity: .07 }), scene, 0, 0, 0, false); beam.visible = false;

  // ---------- 卧室 ----------
  const room = group(scene), { x: RX, z: RZ, h: RH } = ROOM;
  mesh(new T.PlaneGeometry(RX * 2, RZ * 2).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: planks(false), bumpMap: planks(true), bumpScale: .5, roughness: .5, envMapIntensity: .7, color: col('#e4dcd4') }), room, 0, 0, 0, false);
  const wallM = new T.MeshStandardMaterial({ map: wallTex, roughness: .95, side: T.DoubleSide }), bx = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, room, x, y, z);
  const win = { z0: -150, z1: -46, y0: 62, y1: 196 }, wz = (win.z0 + win.z1) / 2, wy = (win.y0 + win.y1) / 2;
  const lw = (z0, z1, y0, y1) => bx(6, y1 - y0, z1 - z0, wallM, -RX - 3, (y0 + y1) / 2, (z0 + z1) / 2); lw(-RZ, win.z0, 0, RH); lw(win.z1, RZ, 0, RH); lw(win.z0, win.z1, 0, win.y0); lw(win.z0, win.z1, win.y1, RH);
  box(5, win.y1 - win.y0, 3, M.white, room, -RX, wy, wz); box(5, 3, win.z1 - win.z0, M.white, room, -RX, 140, wz); box(18, 3, win.z1 - win.z0 + 16, M.white, room, -RX + 5, win.y0 - 1.5, wz, .8); [win.z0 - 3, win.z1 + 3].forEach(z => box(4, win.y1 - win.y0 + 10, 7, M.white, room, -RX + 1, wy, z));
  const skyM = new T.MeshBasicMaterial({ map: skyDay, fog: false }), skyP = mesh(new T.PlaneGeometry(420, 420), skyM, room, -RX - 90, 140, -98, false); skyP.rotation.y = Math.PI / 2; skyP.receiveShadow = false;
  // 探到窗边的一枝叶子：离玻璃近，走动时和后面的街景错开，窗外才有远近；有一点风
  const twigT = tex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); let s = 17; const r = (a = 0, b = 1) => a + (b - a) * ((s = (s * 16807) % 2147483647) / 2147483647), leaf = (x, y, a, k, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(10 * k, -11 * k, 28 * k, -10 * k, 40 * k, 0); g.bezierCurveTo(28 * k, 10 * k, 10 * k, 11 * k, 0, 0); g.fill(); g.strokeStyle = 'rgba(240,250,200,.4)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(3 * k, 0); g.lineTo(36 * k, 0); g.stroke(); g.restore(); };
    const br = (x, y, a, L, d) => { const X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L; g.strokeStyle = '#6a5442'; g.lineWidth = 2 + d * 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a - .2) * L * .5, y + Math.sin(a - .2) * L * .5, X, Y); g.stroke(); if (d) { br(X, Y, a + r(-.25, .15), L * .8, d - 1); br(X, Y, a + r(.35, .75) * (r() < .5 ? -1 : 1), L * .66, d - 1); } for (let i = 0; i < 7 - d; i++) { const u = r(.25, 1.05); leaf(x + (X - x) * u, y + (Y - y) * u, a + r(-1.2, 1.2), r(.7, 1.05), ['#4c7d43', '#67994f', '#86b25d', '#a5c56c'][r(0, 4) | 0]); } }; br(-6, 96, .3, 128, 3); });
  const twigM = new T.MeshBasicMaterial({ map: twigT, alphaTest: .4, side: T.DoubleSide, fog: false }), twig = mesh(new T.PlaneGeometry(92, 92).translate(46, -30, 0), twigM, room, -RX - 30, 196, win.z1 + 14, false); twig.receiveShadow = false; twig.rotation.y = Math.PI / 2; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) twig.onBeforeRender = () => { const t = performance.now() / 1000; twig.rotation.z = Math.sin(t * .8) * .018 + Math.sin(t * 1.9 + 1) * .008; };
  /* 雷雨夜：月亮没了，屋里暗一截；玻璃外头挂着雨丝。闪电从窗口打进来，用的就是原来那盏月光，影子不变，只是突然亮一下。
     不另加灯：场景里亮着的灯数一变，所有材质都要重编，会卡。闪得很柔、每次只亮两下，开了“减少动态”就完全不闪，只听雷声。 */
  const rainT = tex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 110; i++) { const x = rnd(0, w), y = rnd(0, h), l = rnd(14, 46); g.strokeStyle = `rgba(200,218,245,${rnd(.12, .5)})`; g.lineWidth = rnd(.6, 1.7); for (const oy of [0, -h]) { g.beginPath(); g.moveTo(x, y + oy); g.lineTo(x - l * .08, y + l + oy); g.stroke(); } } }, 2, 2), rain = mesh(new T.PlaneGeometry(win.z1 - win.z0 + 30, win.y1 - win.y0 + 20).rotateY(Math.PI / 2), addM({ map: rainT, opacity: .34 }), room, -RX - 9, wy, wz, false); rain.receiveShadow = false; rain.visible = false;
  // 窗帘
  const cur = new T.PlaneGeometry(34, 150, 60, 12), cq = cur.attributes.position; for (let i = 0; i < cq.count; i++) { const x = cq.getX(i), y = cq.getY(i); cq.setZ(i, Math.sin(x * .95 + Math.sin(y * .03)) * 2.6 * (1 + (75 - y) / 220) + Math.sin(x * .4) * 1.4); } cur.computeVertexNormals();
  const curM = solid({ color: col('#e8b7a0'), roughness: 1, side: T.DoubleSide }, 'float w=vn(vec3(vO.x*7.,vO.y*7.,0.));K*=.92+.14*w;hgt=w*.03;'); [win.z0 - 8, win.z1 + 8].forEach(z => { const c = mesh(cur, curM, room, -RX + 9, 127, z); c.rotation.y = Math.PI / 2; });
  const rod = cyl(1.1, 1.1, 156, M.darkY, room, -RX + 9, 204, wz); rod.rotation.x = Math.PI / 2;
  bx(RX * 2, RH, 6, wallM, 0, RH / 2, -RZ - 3); bx(6, RH, RZ * 2, wallM, RX + 3, RH / 2, 0); bx(RX * 2 + 12, 6, RZ * 2 + 12, M.white, 0, RH + 3, 0);
  bx(DOOR.x0 + RX, RH, 6, wallM, (DOOR.x0 - RX) / 2, RH / 2, RZ + 3); bx(RX - DOOR.x1, RH, 6, wallM, (RX + DOOR.x1) / 2, RH / 2, RZ + 3); bx(DOOR.x1 - DOOR.x0, RH - 204, 6, wallM, (DOOR.x0 + DOOR.x1) / 2, (RH + 204) / 2, RZ + 3);
  const dw = DOOR.x1 - DOOR.x0, dx = (DOOR.x0 + DOOR.x1) / 2, doorM = std('#e9dfcd', { roughness: .45 });
  // 门是一整扇能转的（起夜那晚她要走出去），往走廊那边开，不扫到屋里的东西。走廊只有几块暖色的平面：只从门口看得到一眼，而且远处本来就是糊的
  const doorG = group(room, DOOR.x1, 0, RZ + 3); box(dw, 200, 5, doorM, doorG, -dw / 2, 104, 0, .5); [[150, 78], [54, 68]].forEach(([y, h]) => { box(dw - 24, h, 2, doorM, doorG, -dw / 2, y, -2.6, .9); box(dw - 34, h - 10, 2, doorM, doorG, -dw / 2, y, -3.1, .9); });
  ball(3.2, M.chrome, doorG, 9 - dw, 100, -8); cyl(1.4, 1.4, 6, M.chrome, doorG, 9 - dw, 100, -4).rotation.x = Math.PI / 2;
  const hall = group(room, dx, 0, RZ + 6), hallM = (a, b) => new T.MeshBasicMaterial({ fog: false, map: tex(8, 128, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, a); k.addColorStop(1, b); g.fillStyle = k; g.fillRect(0, 0, w, h); }), color: new T.Color(1.5, 1.3, 1.1) }), hwM = hallM('#c98a4c', '#8d5a30'), hfM = hallM('#5f3a20', '#b77a45');
  mesh(new T.PlaneGeometry(260, 220).rotateY(Math.PI), hwM, hall, 0, 110, 92, false); mesh(new T.PlaneGeometry(260, 92).rotateX(-Math.PI / 2), hfM, hall, 0, .1, 46, false); [[266, 6, 92, 0, 213, 46], [6, 216, 92, -130, 106, 46]].forEach(([w, h, d, x, y, z]) => mesh(new T.BoxGeometry(w, h, d), hwM, hall, x, y, z)); /* 天花板和左墙：挡住月光，不然推开的门板会被照得发白；从地上往上看也不会看到外面是空的 */ { const m = mesh(new T.PlaneGeometry(dw + 8, 210), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), hall, 0, 105, -3); m.castShadow = true; m.renderOrder = -1; } /* 看不见的挡光板：窗口的月光会穿过门洞，在推开的门板上打出一条刺眼的白条 */ hall.visible = false; hall.traverse(o => o.receiveShadow = false);
  [DOOR.x0 - 4, DOOR.x1 + 4].forEach(x => box(8, 208, 3, M.white, room, x, 104, RZ - 1, .8)); box(dw + 16, 8, 3, M.white, room, dx, 208, RZ - 1, .8);
  const gap = mesh(new T.PlaneGeometry(dw, 4.4).rotateY(Math.PI), new T.MeshBasicMaterial({ color: new T.Color(4.2, 2.3, .95), fog: false }), room, dx, 2, RZ - .1, false);
  // v：门开多大 0–1。门开着，暖光从整个门洞涌进来，不再只有底下一条缝
  function door(v) { doorG.rotation.y = v * 1.42; hall.visible = v > 0; gap.visible = env.night && v < .02; if (!env.night) return; doorLight.intensity = MN.doorI * (1 + v * 2.6); doorLight.position.y = 7 + v * 46; spillM.opacity = MN.spill * (1 + v * .35); }
  const glow = tex(256, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); [[0, 1], [.12, .55], [.4, .16], [1, 0]].forEach(([p, a]) => k.addColorStop(p, `rgba(255,170,90,${a})`)); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = k; g.fillRect(0, 0, w, h); const e = g.createLinearGradient(0, 0, w, 0); [[0, 1], [.22, 0], [.78, 0], [1, 1]].forEach(([p, a]) => e.addColorStop(p, `rgba(0,0,0,${a})`)); g.fillStyle = e; g.fillRect(0, 0, w, h); });
  const spillM = addM({ map: glow, opacity: 0 }); mesh(new T.PlaneGeometry(dw + 16, 96).rotateX(-Math.PI / 2).rotateY(Math.PI), spillM, room, dx, .25, RZ - 48, false);
  const bs = (w, d, x, z) => box(w, 9, d, M.white, room, x, 4.5, z, .7); bs(RX * 2, 1.8, 0, -RZ + .9); bs(1.8, RZ * 2, -RX + .9, 0); bs(1.8, RZ * 2, RX - .9, 0); bs(DOOR.x0 + RX - 8, 1.8, (DOOR.x0 - 8 - RX) / 2, RZ - .9);
  /* 地毯：贴地的仓鼠会看到一片绒毛。整张铺满要几十万根，所以切成一块块：每块用同一份毛的数据（twin），
     看不见的不画，离得远的少画几根、画粗一点。颜色、长短、倒向都按它在地毯上的位置现算，所以看不出是重复的。
     tread：仓鼠踩着的地方，毛往外倒、压低，不会从它肚子里穿出来。 */
  const RG = [-8, -14, 58], tread = { value: new T.Vector3(0, 0, 0) }, rcols = ['#d9b27a', '#efe3cc', '#c98f7c', '#efe3cc', '#9fb0a2', '#efe3cc'], rug = group(room, RG[0], .15, RG[1]);
  { const G = new T.RingGeometry(.01, RG[2], 96, 40).rotateX(-Math.PI / 2), p = G.attributes.position, c = [], cs = rcols.map(col); for (let i = 0; i < p.count; i++) { const q = cs[Math.min(5, (Math.hypot(p.getX(i), p.getZ(i)) / RG[2] * 6) | 0)]; c.push(q.r * .5, q.g * .47, q.b * .43); } G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); mesh(G, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .2 }), rug, 0, 0, 0, false); // 底布，颜色压暗，看着像毛根
    const N = 8, TS = RG[2] * 2 / N, t = new T.PlaneGeometry(TS + .2, TS + .2, 2, 2).rotateX(-Math.PI / 2), n = t.attributes.position.count; t.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); t.setAttribute('fur', new T.Float32BufferAttribute(new Float32Array(n).fill(1.45), 1));
    const tile = strands(t, { n: LITE ? 4200 : 5800, w: LITE ? .135 : .112, seg: 3, clump: .55, gather: .55, up: .82, lie: .6, gloss: .22, rad: TS * .75, lod: 9, least: LITE ? .07 : .1, uniforms: { uTread: tread }, pre: 'uniform vec3 uTread;float seg(vec2 p,vec2 a,vec2 b){vec2 q=b-a;return length(p-a-q*clamp(dot(p-a,q)/dot(q,q),0.,1.));}float wv(vec2 p){return .5+.25*(sin(p.x+1.7*sin(p.y*.63+1.))+sin(p.y*1.13+1.4*sin(p.x*.71)));}vec3 fd(vec3 p){return p;}',
      root: `vec2 rw=ro.xz+modelMatrix[3].xz-vec2(${RG[0].toFixed(1)},${RG[1].toFixed(1)});float rr=length(rw),ox=step(${(RG[2] - .3).toFixed(1)},rr),bd=rr/${(RG[2] / 6).toFixed(4)}+(iR.y-.5)*.05;hc=${rcols.slice(0, 5).map((c, i) => `bd<${i + 1}.?${v3(c)}:`).join('')}${v3(rcols[5])};
        float n1=wv(rw*.16),n2=wv(rw*.7+3.) /* 用几条正弦代替噪声：每根毛的每个顶点都要算，噪声太费 */,an=n1*9.+(iR.y-.5)*1.3+(iR.z-.5)*1.5;mI=normalize(vec3(cos(an),0.,sin(an)));hc*=.88+.2*n2;fu*=.82+.3*n2;
        vec2 td=ro.xz+modelMatrix[3].xz-uTread.xy;float tl=length(td),tf=(1.-smoothstep(1.6,3.8,tl))*uTread.z;mI=normalize(mix(mI,vec3(td.x,0.,td.y)/max(tl,.2),tf));fu*=1.-.62*tf;{vec2 w=ro.xz+modelMatrix[3].xz;fu*=smoothstep(4.6,6.2,seg(w,vec2(-7.4,-65.2),vec2(3.,-69.)))*smoothstep(2.4,3.6,min(seg(w,vec2(7.6,-36.1),vec2(14.5,-39.9)),seg(w,vec2(-29.3,15.9),vec2(-34.,9.5))));} /* 裤腿和袜子压着的地方，毛不会从布里冒出来（坐标对应 room.js 里它们摆的位置） */
        fu*=1.-.98*ox;kI*=1.-ox;ro.y-=6.*ox;` });
    let one = tile; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + .5) * TS - RG[2], z = (j + .5) * TS - RG[2], q = Math.hypot(Math.max(0, Math.abs(x) - TS / 2), Math.max(0, Math.abs(z) - TS / 2)); if (q > RG[2]) continue; const m = one || tile.userData.twin(); one = null; m.position.set(x, 0, z); rug.add(m); } }

  // 床
  const bed = group(room, 129, 0, -55);
  box(120, 10, 194, M.dark, bed, 0, 28, 0, 1.6); box(114, 18, 188, M.cloth, bed, 0, 41, 0, 5); box(124, 84, 6, M.dark, bed, 0, 47, -98, 2.4); [[-55, -92], [55, -92], [-55, 92], [55, 92]].forEach(([x, z]) => box(7, 25, 7, M.darkY, bed, x, 12, z, 1));
  mesh(Sculpt.mesh([X([0, 49, 26], [61.5, 5.5, 68], 5, '#fff'), X([-60.5, 40, 26], [2.6, 13, 67], 2.4, '#fff', { k: 6 }), X([0, 40, 93], [61, 12, 2.6], 2.4, '#fff', { k: 6 }), E([-4, 53, 10], [27, 12, 60], '#fff', { k: 22 }), E([-6, 55, -34], [30, 9, 14], '#fff', { k: 14 })], { s: 2.4, k: 6, extra: 3, disp: (x, y, z) => Math.sin(x * .16 + z * .05) * Math.sin(z * .13 + x * .04) * 1.3 + Math.sin(z * .42 + Math.sin(y * .2)) * .5 * clamp((50 - y) / 10, 0, 1) }), M.quilt, bed);
  { // 枕头中间被头压下去一块；另一只是空的
    const pm = M.cloth, pipe = std('#dfe6ea', { roughness: 1 }), p1 = Wear.pillow(29, 18.5, 7.4, Wear.fabric({ color: col('#f3ebdf') }, 'K*=.95+.06*vn(vO*5.);hgt=vn(vO*vec3(.2,.2,.34))*.5+.006*ln(vO.x*18.);'), { pipe, dent: (x, z) => 3.6 * Math.exp(-((x + 1) * (x + 1) / 190 + (z - 1) * (z - 1) / 130)) }); p1.position.set(-4, 55.4, -74); p1.rotation.x = .1; bed.add(p1);
  }
  // 床头柜、台灯、时钟
  const ns = group(room, 50, 0, -141); box(30, 38, 30, M.dark, ns, 0, 27, 0, 1.2); box(33, 2.4, 32, M.dark, ns, 0, 46.4, 0, .9); [[-12, -12], [12, -12], [-12, 12], [12, 12]].forEach(([x, z]) => cyl(1.6, 1, 9, M.darkY, ns, x, 4.4, z, 14)); [36, 20].forEach(y => { box(26, 13, 1.4, M.dark, ns, 0, y, 15.2, .6); ball(1.2, M.chrome, ns, 0, y, 16.9); });
  lathe([[0, 0], [5.6, .2], [5.9, 1], [4.6, 2.2], [3, 6], [3.8, 10], [2.6, 14], [.9, 16], [.8, 20], [0, 20]], M.glazeB, ns, 7, 47.4, -2); const shadeM = std('#ffe9c4', { emissive: col('#ffb45e'), emissiveIntensity: 0, side: T.DoubleSide }); mesh(new T.CylinderGeometry(7, 12, 14, 48, 1, true), shadeM, ns, 7, 71, -2, false);
  const ck = document.createElement('canvas'); ck.width = 256; ck.height = 112; const ckT = new T.CanvasTexture(ck); ckT.encoding = T.sRGBEncoding; const clock = box(15, 7.5, 6, M.black, ns, -7, 51.4, 7, 1.2); clock.rotation.y = -.55; mesh(new T.PlaneGeometry(13, 5.8), new T.MeshBasicMaterial({ map: ckT, fog: false, color: new T.Color(1.8, 1.8, 1.8) }), clock, 0, 0, 3.05, false);
  let lastClock = ''; function setClock(s) { if (s === lastClock) return; lastClock = s; const g = ck.getContext('2d'); g.fillStyle = '#100a12'; g.fillRect(0, 0, 256, 112); g.fillStyle = '#ff8b6b'; g.font = '700 88px ui-monospace,Menlo,monospace'; g.textAlign = 'center'; g.fillText(s, 128, 88); ckT.needsUpdate = true; }
  // 书桌、椅子、书包
  const desk = group(room, -152, 0, 86); box(72, 4, 120, M.woodZ, desk, 0, 72, 0, 1.2); [[-31, -55], [31, -55], [-31, 55], [31, 55]].forEach(([x, z]) => cyl(2.6, 1.8, 70, M.woodY, desk, x, 35, z, 20)); box(60, 12, 112, M.woodZ, desk, -2, 64, 0, 1);
  const ch = group(room, -104, 0, 84); ch.rotation.y = -.5; box(38, 3, 38, M.wood, ch, 0, 43, 0, 1.3); [[-15, -15], [15, -15], [-15, 15], [15, 15]].forEach(([x, z]) => cyl(1.8, 1.3, 42, M.woodY, ch, x, 21, z, 16)); [-15, 15].forEach(z => cyl(1.5, 1.5, 40, M.woodY, ch, 17, 64, z, 16)); [60, 74].forEach(y => box(2, 7, 32, M.woodZ, ch, 17, y, 0, .9));
  const pack = Wear.pack(); pack.position.set(-166, 0, 128); pack.rotation.y = -.5; room.add(pack);
  // 倒扣的书
  const book = group(room, 50, 0, 92); [-1, 1].forEach(s => { const b = box(30, 14.8, .7, M.coral, book, 0, 5.7, s * 5.1, .3); b.rotation.x = -s * .72; const pg = mesh(rbox(28.6, 13.6, 1.7, .2), solid({ color: col('#f4ead6') }, 'float l=sin(vO.z*34.);K*=mix(.84,1.03,smoothstep(-.3,.3,l));'), book, 0, 5.2, s * 4); pg.rotation.x = -s * .72; });
  const sign = (w, h, draw) => Lang.sign(tex(w, h, draw), draw); // 印了字的贴图，换语言会重画
  // 毛绒仓鼠拖鞋
  const slips = [[52, 6, .5], [48, 34, -.25]].map(([x, z, r], i) => { const g = Wear.slipper(!i); g.position.set(x, .1, z); g.rotation.y = r; room.add(g); return g; });
  // 面包虫干的袋子：铝箔的，踩上去哗啦响。撒出来的那些只是摆着看，能捡的在 game.js 的 SPOTS
  const chips = group(room, 112, 0, 92), cg = new T.PlaneGeometry(32, 23, 26, 18).rotateX(-Math.PI / 2), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i), e = 1 - Math.pow(Math.abs(x) / 16, 6), n = Math.abs(Math.sin(x * .5 + z * .3) + Math.sin(x * .23 - z * .7) + Math.sin(z * .9 + x * .1)) * .75; cp.setY(i, .25 + (n + rnd(0, .35)) * e); } cg.computeVertexNormals();
  mesh(cg, new T.MeshStandardMaterial({ map: sign(1024, 736, (g, w, h) => {
    g.fillStyle = '#d9c19a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7f9a76'; g.fillRect(0, h * .66, w, h * .34); g.fillStyle = '#c9cdd0'; g.fillRect(0, 0, 46, h); g.fillRect(w - 46, 0, 46, h);
    g.textAlign = 'center'; g.fillStyle = '#5b4632'; Lang.put(g, 'worms', w / 2, h * .36, 700, 148, 840); g.fillStyle = '#fff6e4'; Lang.put(g, 'treat', w / 2, h * .87, 600, 58, 860);
    g.lineCap = 'round'; for (const [x, y, a] of [[.3, .53, -.2], [.5, .55, .3], [.7, .52, -.1]]) { g.save(); g.translate(w * x, h * y); g.rotate(a); for (const [c, l, d] of [['#a5692a', 38, []], ['#e0a653', 27, [17, 13]]]) { g.strokeStyle = c; g.lineWidth = l; g.setLineDash(d); g.lineCap = d.length ? 'butt' : 'round'; g.beginPath(); g.moveTo(-72, 14); g.quadraticCurveTo(0, -46, 72, 14); g.stroke(); } g.restore(); }
  }), metalness: .5, roughness: .3, side: T.DoubleSide }), chips).rotation.y = .4;
  { const L = []; for (let i = 0; i < 34; i++) { const a = rnd(0, TAU), d = rnd(0, 1); L.push([i < 22 ? 19 + d * 7 : rnd(-23, 23), .28, i < 22 ? rnd(-9, 9) : (i % 2 ? 1 : -1) * rnd(13, 18), a]); } mesh(Fluff.worms(L), solid({ vertexColors: true, roughness: .42 }, 'float n=fbm(vO*5.);K*=.84+.3*n;hgt=n*.02;'), chips); }
  // 墙上的层板、书、画、绿植
  const sh = group(room, -20, 118, -RZ + 9); box(92, 2.6, 18, M.wood, sh, 0, 0, 0, .8); let bxp = -42; ['#d4735c', '#6d9a8d', '#f0e0bf', '#e0a64a', '#41648f', '#e8b7a0', '#6d9a8d', '#8d5f3c', '#f0e0bf'].forEach((c, i) => { const w = 2.6 + (i * 7 % 4) * .7, h = 17 + (i * 5 % 7); box(w, h, 13, std(c), sh, bxp + w / 2, h / 2 + 1.3, 0, .3); bxp += w + .3; });
  const leaf = (p, x, y, z, s, a, b) => { const m = mesh(Fluff.leafG, leafM, p, x, y, z); m.scale.setScalar(s); m.rotation.set(b, a, 0, 'YXZ'); return m; };
  const leafM = Fluff.leafM(); lathe([[0, 0], [5, 0], [6.4, 9], [5.6, 9], [5, 8], [0, 8]], M.glaze, sh, 28, 1.3, 0); for (let i = 0; i < 13; i++) leaf(sh, 28, 9, 0, rnd(.8, 1.25), i * 2.4, rnd(.2, 1.3));
  const pot = group(room, -168, 0, -14), potM = lathe([[0, 0], [11, 0], [14, 22], [15, 22], [15, 25], [12.6, 25], [12, 21], [0, 21]], M.terra, pot, 0, 0, 0); for (let i = 0; i < 17; i++) leaf(pot, 0, 20, 0, rnd(2, 3.7), i * 2.4, rnd(.1, 1.15));
  const pic = (x, y, w, h, d) => { box(w + 5, h + 5, 2, M.wood, room, x, y, -RZ + 1.4, .5); mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(256, 320, d), roughness: .7 }), room, x, y, -RZ + 2.5, false); };
  pic(118, 150, 44, 55, (g, w, h) => { g.fillStyle = '#f0e0bf'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0a64a'; g.beginPath(); g.arc(128, 120, 56, 0, TAU); g.fill(); g.fillStyle = '#6d9a8d'; g.beginPath(); g.ellipse(70, 330, 170, 120, 0, 0, TAU); g.fill(); g.fillStyle = '#d4735c'; g.beginPath(); g.ellipse(230, 350, 150, 110, 0, 0, TAU); g.fill(); });
  pic(164, 144, 28, 36, (g, w, h) => { g.fillStyle = '#dbe6dd'; g.fillRect(0, 0, w, h); g.fillStyle = '#c88a4c'; [[128, 200, 78, 84], [128, 130, 58, 52], [84, 84, 19, 21], [172, 84, 19, 21]].forEach(q => { g.beginPath(); g.ellipse(...q, 0, 0, TAU); g.fill(); }); g.fillStyle = '#f7e6c8'; g.beginPath(); g.ellipse(128, 222, 50, 58, 0, 0, TAU); g.fill(); g.fillStyle = '#221a26'; [106, 150].forEach(x => { g.beginPath(); g.arc(x, 124, 8, 0, TAU); g.fill(); }); });
  // 笼边那袋备用垫料：从笼顶跳下来的软着陆点
  const bag = put(Wear.bag(), room, BAG.x, 0, BAG.z); keepCol(bag.material); // 它是跳笼顶时要瞄准的地方：夜里也得看得出绿边和米色，所以跟吃的一样留住本色
  // 床底灰尘团
  const mkDust = Fluff.dust(); for (let i = 0; i < (LITE ? 5 : 12); i++) { const g = mkDust(); g.position.set(rnd(82, 176), 0, rnd(-140, 30)); g.rotation.y = rnd(0, 6); g.scale.setScalar(rnd(.7, 1.6)); room.add(g); }

  // 蘑菇夜灯：夜里屋里只留这一盏暖灯，就放在笼子前面。画面有一个暖的中心，出门以后抬头也总能看见家在哪
  const mush = group(room, -66, 0, -68); mush.cap = std('#f3d9b4', { roughness: .6, emissive: col('#ff9d4a'), emissiveIntensity: 0 });
  lathe([[0, 0], [4.6, 0], [5, .5], [4.8, 1.2], [3.2, 1.8], [2.3, 4], [2.1, 7], [2.5, 9.4], [0, 9.6]], std('#f4ead8', { roughness: .7 }), mush, 0, 0, 0);
  lathe([[0, 15.6], [2.6, 15.2], [5, 13.9], [6.9, 11.6], [7.6, 9.3], [7.3, 8.5], [6.4, 8.5], [4.4, 9.1], [2.3, 9.3], [0, 9.3]], mush.cap, mush, 0, 0, 0).castShadow = false;
  [[.3, 2.2, 1.1], [1.7, 4.6, .8], [2.9, 3.4, 1], [4.2, 5.2, .9], [5.4, 3, .75], [.95, 5.9, .6]].forEach(([a, q, k]) => { const y = 15.6 - q * q * .115 - Math.max(0, q - 5) * 1; const d = ball(k, std('#fff8ea', { emissive: col('#ffe2ba'), emissiveIntensity: .5 }), mush, Math.cos(a) * q, y - .1, Math.sin(a) * q, 1, .35, 1); d.castShadow = false; d.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a) * q * .24, 1, Math.sin(a) * q * .24).normalize()); });
  mush.light = new T.PointLight(0xff9f52, 0, 230, 4); mush.light.position.set(-66, 27, -60); scene.add(mush.light);

  // ---------- 笼子 ----------
  const cage = group(scene, CAGE.x, 0, CAGE.z), { hw: HW, hd: HD, bed: B, top: TOP } = CAGE;
  box(HW * 2 + 4, 2.6, HD * 2 + 4, M.wood, cage, 0, 1.3, 0, .6);
  [-1, 1].forEach(s => { box(HW * 2 + 4, 2.2, 1.8, M.wood, cage, 0, TOP + .4, s * (HD + 1), .5); box(1.8, 2.2, HD * 2 + 1, M.woodZ, cage, s * (HW + 1), TOP + .4, 0, .5); [-1, 1].forEach(t => box(1.7, TOP, 1.7, M.woodY, cage, s * (HW + 1), TOP / 2, t * (HD + 1), .45)); });
  // 亚克力：不画"玻璃片"，只画反光和切边的亮线，视线完全通透
  const cubeDay = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), cubeNight = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const acry = new T.ShaderMaterial({ uniforms: { env: { value: null }, tint: { value: 1 } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 w,n;varying vec2 u;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: NOISE + 'uniform samplerCube env;uniform float tint;varying vec3 w,n;varying vec2 u;void main(){vec3 V=normalize(w-cameraPosition),N=normalize(n);if(dot(V,N)>0.)N=-N;N=normalize(N+(vec3(vn(w*.09),vn(w*.09+9.),vn(w*.09+20.))-.5)*.035);float f=.045+.955*pow(1.-max(0.,-dot(V,N)),5.);vec3 r=textureCube(env,reflect(V,N),1.2).rgb;float sm=smoothstep(.5,.85,fbm(w*.35))*.012+smoothstep(.985,1.,vn(w*vec3(1.,9.,1.)))*.02;vec2 e=min(u,1.-u);gl_FragColor=vec4(r*f*.95+vec3(.75,.95,1.)*(sm+smoothstep(.006,0.,min(e.x,e.y))*.25)*tint,1.);}' });
  [[0, HD + .2, 0], [0, -HD - .2, Math.PI]].forEach(([x, z, r]) => { const m = mesh(new T.PlaneGeometry(HW * 2, TOP - 2), acry, cage, x, TOP / 2 + 1, z, false); m.rotation.y = r; m.renderOrder = 5; }); [-1, 1].forEach(s => { const m = mesh(new T.PlaneGeometry(HD * 2, TOP - 2), acry, cage, s * (HW + .2), TOP / 2 + 1, 0, false); m.rotation.y = s * Math.PI / 2; m.renderOrder = 5; });
  // 顶盖：细网 + 喂食天窗
  const netM = (w, d) => { const t = meshTex.clone(); t.needsUpdate = true; t.repeat.set(w / .9, d / .9); return new T.MeshStandardMaterial({ map: t, color: col('#f2ece0'), transparent: true, depthWrite: false, side: T.DoubleSide, roughness: .4 }); }, net = (x0, x1, z0, z1, p = cage, ox = 0, oz = 0, y = TOP + .5) => { const m = mesh(new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), netM(x1 - x0, z1 - z0), p, (x0 + x1) / 2 - ox, y, (z0 + z1) / 2 - oz, false); m.renderOrder = 6; return m; };
  const H = HATCH; net(-HW, H.x0, -HD, HD); net(H.x1, HW, -HD, HD); net(H.x0, H.x1, -HD, H.z0); net(H.x0, H.x1, H.z1, HD);
  [[H.x0 - .5, 0], [H.x1 + .5, 0], [-18, 0]].forEach(([x]) => box(1.2, 1.2, HD * 2, M.woodZ, cage, x, TOP + .5, 0, .3)); [H.z0 - .5, H.z1 + .5].forEach(z => box(H.x1 - H.x0, 1.2, 1.2, M.wood, cage, (H.x0 + H.x1) / 2, TOP + .5, z, .3));
  // 合页在左边：从屋顶一侧往上顶，右边先开缝，正好朝着外面那袋软垫料
  const lid = group(cage, H.x0, TOP + 1.3, (H.z0 + H.z1) / 2), lw2 = H.x1 - H.x0, ld = H.z1 - H.z0; net(0, lw2, -ld / 2, ld / 2, lid, 0, 0, .2); [-1, 1].forEach(q => box(lw2, 1, 1.3, M.wood, lid, lw2 / 2, .2, q * (ld / 2 - .6), .3)); [.6, lw2 - .6].forEach(x => box(1.3, 1, ld - 1, M.woodZ, lid, x, .2, 0, .3)); box(2.2, .5, 3.4, M.coral, lid, lw2 + .5, .9, 0, .2); [-9, 9].forEach(z => cyl(.5, .5, 2.4, M.chrome, lid, 0, .1, z, 12).rotation.x = Math.PI / 2);

  // ---------- 厚垫料：1 厘米一格的高度场，能刨坑、能堆高 ----------
  const NX = HW * 2 + 1, NZ = HD * 2 + 1, HT = new Float32Array(NX * NZ), LOCK = new Uint8Array(NX * NZ), gi = (i, j) => i + j * NX, base = (x, z) => B + Math.sin(x * .21) * Math.cos(z * .27) * .35;
  const fixed = Object.entries(FIX);
  function flatten() { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = i - HW, z = j - HD; HT[gi(i, j)] = base(x, z); LOCK[gi(i, j)] = 0; for (const [k, b] of fixed) if (x > b[0] - 1 && x < b[1] + 1 && z > b[2] - 1 && z < b[3] + 1) { LOCK[gi(i, j)] = 1; HT[gi(i, j)] = k === 'bath' ? B - 2.4 : B; } } bedding.refresh(); }
  const height = (x, z) => { const a = clamp(x + HW, 0, NX - 1.001), b = clamp(z + HD, 0, NZ - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j; return lerp(lerp(HT[gi(i, j)], HT[gi(i + 1, j)], u), lerp(HT[gi(i, j + 1)], HT[gi(i + 1, j + 1)], u), v); };
  const bg = new T.PlaneGeometry(HW * 2, HD * 2, NX - 1, NZ - 1).rotateX(-Math.PI / 2), bp = bg.attributes.position, buv = bg.attributes.uv; for (let i = 0; i < bp.count; i++) buv.setXY(i, bp.getX(i) / 26, bp.getZ(i) / 26);
  // 三个方向投影再混合：刨出来的坑壁再陡，刨花纹理也不会被拉长
  const bedM = new T.MeshStandardMaterial({ map: curlC, roughness: 1, color: col('#ecdcc2') }); bedM.onBeforeCompile = s => { s.uniforms.tB = { value: curlB }; s.vertexShader = 'varying vec3 vO,vON;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;'); s.fragmentShader = 'varying vec3 vO,vON;uniform sampler2D tB;\n' + NOISE + s.fragmentShader.replace('#include <map_fragment>', 'vec3 tw=pow(abs(normalize(vON)),vec3(3.));tw/=tw.x+tw.y+tw.z;vec3 tp=vO/19.;vec4 tc=mapTexelToLinear(texture2D(map,tp.xz))*tw.y+mapTexelToLinear(texture2D(map,tp.xy+.3))*tw.z+mapTexelToLinear(texture2D(map,tp.zy+.6))*tw.x;float hgt=(texture2D(tB,tp.xz).r*tw.y+texture2D(tB,tp.xy+.3).r*tw.z+texture2D(tB,tp.zy+.6).r*tw.x)*.16;diffuseColor*=tc;diffuseColor.rgb*=.72+.5*vn(vO*.8);').replace('#include <normal_fragment_maps>', 'normal=bmp(-vViewPosition,normal,hgt);'); };
  const bedMesh = mesh(bg, bedM, cage, 0, 0, 0, true);
  const side = (n, f) => { const g = new T.PlaneGeometry(1, 1, n - 1, 1), p = g.attributes.position, u = g.attributes.uv; const up = () => { for (let i = 0; i < n; i++) { const [x, z, j] = f(i), h = HT[j]; p.setXYZ(i, x, h, z); p.setXYZ(i + n, x, 2.6, z); u.setXY(i, (x + z) / 26, h / 26); u.setXY(i + n, (x + z) / 26, .1); } p.needsUpdate = u.needsUpdate = true; g.computeVertexNormals(); }; const m = mesh(g, new T.MeshStandardMaterial({ map: curlC, bumpMap: curlB, bumpScale: .22, roughness: 1, color: col('#ecdcc2'), side: T.DoubleSide }), cage, 0, 0, 0, false); m.frustumCulled = false; return up; };
  const sides = [side(NX, i => [i - HW, HD, gi(i, NZ - 1)]), side(NX, i => [i - HW, -HD, gi(i, 0)]), side(NZ, j => [-HW, j - HD, gi(0, j)]), side(NZ, j => [HW, j - HD, gi(NX - 1, j)])];
  const sg = new T.PlaneGeometry(2.7, .5, 9, 1), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), w = sp.getY(i), a = x * 1.35, tw = x * .35; sp.setXYZ(i, Math.sin(a) * .85, (1 - Math.cos(a)) * .55 + w * Math.sin(tw), w * Math.cos(tw)); } sg.computeVertexNormals();
  const N = LITE ? 2600 : 6400, shav = new T.InstancedMesh(sg, solid({ side: T.DoubleSide, roughness: .95 }, 'float n=vn(vO*vec3(3.,3.,26.));K*=.9+.16*n;'), N), o3 = new T.Object3D(), sd = [], tones = ['#e8d2a6', '#dcc090', '#f1e3c4', '#cfac78', '#ecdab6'].map(col);
  for (let i = 0; i < N; i++) { sd.push({ x: rnd(-HW, HW), z: rnd(-HD, HD), y: rnd(-.35, .3), r: [rnd(-.8, .8), rnd(0, TAU), rnd(-.8, .8)], s: rnd(.5, 1.05) }); shav.setColorAt(i, tones[i % 5]); } shav.castShadow = shav.receiveShadow = true; shav.frustumCulled = false; cage.add(shav);
  M.curl = std('#e8d6b0', { side: T.DoubleSide, roughness: 1 });
  const place = i => { const s = sd[i], b = FIX.bath; o3.position.set(s.x, s.x > b[0] && s.x < b[1] && s.z > b[2] && s.z < b[3] ? -9 : height(s.x, s.z) + s.y, s.z); o3.rotation.set(...s.r); o3.scale.setScalar(s.s); o3.updateMatrix(); shav.setMatrixAt(i, o3.matrix); };
  const bedding = {
    height, HT, LOCK, gi, NX, NZ,
    refresh(x, z, r) { for (let i = 0; i < bp.count; i++) bp.setY(i, HT[i]); bp.needsUpdate = true; bg.computeVertexNormals(); sides.forEach(f => f()); for (let i = 0; i < N; i++) if (r === undefined || Math.hypot(sd[i].x - x, sd[i].z - z) < r) place(i); shav.instanceMatrix.needsUpdate = true; },
    // 前爪刨、后腿蹬：身前挖下去多少，身后就堆高多少
    dig(x, z, fx, fz, dt, items) {
      const lock = (i, j, X1, Z1) => LOCK[gi(i, j)] || items.some(t => Math.abs(X1 - t.x) < t.hx + .8 && Math.abs(Z1 - t.z) < t.hz + .8); let got = 0;
      const each = (px, pz, r, f) => { for (let j = Math.max(0, Math.ceil(pz - r + HD)); j <= Math.min(NZ - 1, pz + r + HD); j++) for (let i = Math.max(0, Math.ceil(px - r + HW)); i <= Math.min(NX - 1, px + r + HW); i++) { const X1 = i - HW, Z1 = j - HD, d = Math.hypot(X1 - px, Z1 - pz) / r; if (d < 1 && !lock(i, j, X1, Z1)) f(gi(i, j), (1 - d * d) ** 2, i, j); } };
      each(x + fx * 4, z + fz * 4, 4.2, (k, w) => { const d = Math.min(5.5 * dt * w, HT[k] - 4.6); if (d > 0) { HT[k] -= d; got += d; } });
      let sum = 0; const bx1 = x - fx * 7, bz1 = z - fz * 7; each(bx1, bz1, 5, (k, w) => { if (HT[k] < 23) sum += w; }); if (sum > 1) each(bx1, bz1, 5, (k, w) => { if (HT[k] < 23) HT[k] += got * w / sum; });
      for (const [px, pz] of [[x + fx * 4, z + fz * 4], [bx1, bz1]]) each(px, pz, 8, (k, w, i, j) => { if (i < 1 || j < 1 || i > NX - 2 || j > NZ - 2) return; for (const n of [k - 1, k + 1, k - NX, k + NX]) { const d = HT[k] - HT[n]; if (d > 1.5 && !LOCK[n]) { HT[k] -= (d - 1.5) * .25; HT[n] += (d - 1.5) * .25; } } });
      this.refresh(x, z, 16); return got;
    }
  };

  // ---------- 固定家具 ----------
  const Mod = Models({ M, mesh, group, box, cyl, ball, lathe, extr, put, std }), house = Mod.house(cage);
  const press = { value: new T.Vector3() }, face = { value: new T.Vector2(0, 1) }, cot = Fluff.shreds(press, face); cot.position.set(5.4, .1, .7); house.add(cot); const raise = y => { house.position.y = B - .4 + y; cot.position.y = .1 - y; }; // 换垫料时端走的是木屋，窝留在原地

  const WR = 11.4, [wheel, spinG] = Mod.wheel(cage, WR), clear = o => new T.MeshStandardMaterial({ color: col('#dff3ee'), transparent: true, opacity: .16, roughness: .08, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.6, ...o });

  // 食盆、水壶、沙浴
  lathe([[0, .5], [3.4, .6], [4.3, 1.4], [4.7, 2.9], [5, 3], [5.2, 2.7], [4.9, .8], [4.2, -.4], [0, -.4]], M.glaze, cage, 36, B, 17); lathe([[4.98, 1.5], [5.09, 1.9], [5.14, 2.2]], M.glazeB, cage, 36, B, 17);
  const wat = group(cage, -46.4, B, 1); box(5.4, 1, 6, M.wood, wat, 0, -.2, 0, .3); box(1.1, 22, 5, M.woodY, wat, -2, 10.5, 0, .3); const glassy = clear({ opacity: .16 }), aqua = solid({ color: col('#ffffff'), transparent: true, opacity: .86, roughness: .04, envMapIntensity: 1.3 }, `
    /* 一瓶水：圆瓶子像放大镜，后面的木条会被挤成中间一道、左右反过来；边上厚、颜色深，正中透亮。真折射要多画一遍场景，这里直接画出它该有的样子 */
    vec3 nn=normalize(vNormal);float nx=nn.x,ed=smoothstep(.15,.95,abs(nx)),h=clamp((vO.y-8.6)/6.4,0.,1.);
    vec3 far=mix(vec3(.62,.86,.90),vec3(.50,.80,.86),h);far=mix(far,vec3(.82,.84,.70),smoothstep(.72,1.,h)*.6); /* 倒过来的：垫料的颜色在上面 */
    float post=smoothstep(.42,.16,abs(nx+.1+.03*sin(vO.y*1.1)));far=mix(far,vec3(.74,.72,.58),post*.5);
    K=mix(far,vec3(.16,.50,.62),ed*.8);
    K+=vec3(.5,.62,.6)*smoothstep(.30,.0,h)*(1.-ed)*(.6+.4*sin(nx*9.+vO.y*2.)); /* 光从瓶口那头聚下来，底下亮一团 */
    K+=vec3(.9,1.,1.)*smoothstep(.07,.0,abs(nx-.6))*.5*smoothstep(.02,.12,h)*smoothstep(1.,.86,h);K=mix(K,vec3(.92,1.,1.),smoothstep(.12,.0,15.-vO.y)*.8);`); /* 水面贴着瓶壁那一圈发亮 */ lathe([[0, 19.5], [1.6, 19.4], [2.6, 18.2], [2.7, 9.5], [2.2, 8.4], [1.2, 8]], glassy, wat, 1, 0, 0).castShadow = false; lathe([[0, 14.86], [2.2, 14.88], [2.5, 15.04], [2.52, 14.8], [2.5, 9.6], [2, 8.5], [0, 8.5]], aqua, wat, 1, 0, 0).castShadow = false; for (let i = 0; i < 6; i++) { const m = mesh(new T.CylinderGeometry(2.735, 2.735, .07, 12, 1, true, .35, i % 2 ? .26 : .44), std('#f7f3ea', { roughness: .5, side: T.DoubleSide }), wat, 1, 10.6 + i * 1.25, 0); m.castShadow = false; } /* 瓶身上的刻度：有刻度才看得出水到哪儿 */ cyl(1.7, 1.5, 1.7, M.coral, wat, 1, 7.3, 0); cyl(.42, .42, 4.4, M.chrome, wat, 2.2, 5, 0).rotation.z = .62; ball(.34, M.chrome, wat, 3.5, 3.2, 0);
  const bubM = new T.MeshStandardMaterial({ color: col('#ffffff'), transparent: true, opacity: .6, roughness: .1 }), bubs = [.26, .17, .21].map((r, i) => { const q = ball(r, bubM, wat, 1, 9, 0); q.castShadow = q.visible = false; q.userData.t = 9; return q; }), glug = () => bubs.forEach((q, i) => q.userData.t = -i * .13); // 喝一口，瓶里冒一串泡
  // 水嘴一直在漏一点水，底下这圈垫料是潮的。只有这里的瓜子会发芽（game.js 的 growing），所以颜色要画得出来（litter.js 的 WET）
  const damp = { x: -40.5, z: 1, r: 6.6 }, dropM = ball(.26, new T.MeshStandardMaterial({ color: col('#cfeaf6'), transparent: true, opacity: .8, roughness: .05 }), wat, 3.5, 2.8, 0); dropM.visible = dropM.castShadow = false; let dropT = -1; const drip = () => dropT = 0;
  const bath = group(cage, -32, B, 15), bo = new T.Shape(), rr = (s, x, z, r) => { s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z); }; rr(bo, 11, 7, 3); const bi = new T.Path(); rr(bi, 10.2, 6.2, 2.4); bo.holes.push(bi); const rim = extr(bo, 2, M.glaze, .25); rim.rotation.x = Math.PI / 2; put(rim, bath, 0, 1, 0);
  const sandG = new T.PlaneGeometry(20.6, 12.6, 40, 26).rotateX(-Math.PI / 2), sq0 = sandG.attributes.position; for (let i = 0; i < sq0.count; i++) sq0.setY(i, Math.sin(sq0.getX(i) * .8 + Math.sin(sq0.getZ(i))) * .16); sandG.computeVertexNormals(); mesh(sandG, M.sand, bath, 0, -.75, 0, false);
  // 打滚把沙子压出一个身子大小的窝，边上堆高一点
  const sandPress = (x, z, k) => { x -= -32; z -= 15; for (let i = 0; i < sq0.count; i++) { const d = Math.hypot((sq0.getX(i) - x) / 1.35, sq0.getZ(i) - z), a = d < 3.4 ? -.26 + d * d * .022 : d < 5 ? .34 * Math.sin((d - 3.4) / 1.6 * Math.PI) : 0; if (a) sq0.setY(i, lerp(sq0.getY(i), a, k * (d < 3.4 ? 1 : .6))); } sq0.needsUpdate = true; sandG.computeVertexNormals(); };

  // 干花：在仓鼠眼里是一小片树林
  const stemM = std('#8f9a5e'), grow = Fluff.flora(stemM), fl = (x, z, k, h, c, c2) => { const g = group(cage, x, B - 1, z); g.rotation.set(rnd(-.14, .14), rnd(0, 6), rnd(-.14, .14)); grow(g, new T.QuadraticBezierCurve3(new T.Vector3(), new T.Vector3(rnd(-1, 1), h * .6, 0), new T.Vector3(rnd(-1.6, 1.6), h, rnd(-1, 1))), k, h, c, c2); };
  [[4, -23, 0, 20, '#9c83c4'], [7.5, -24, 0, 17, '#8a74b5'], [1, -24.4, 0, 15, '#a792cd'], [-12, -24, 1, 15, '#f6efe0', '#dca544'], [-9, -23, 1, 19, '#f6efe0', '#dca544'], [44, -23, 2, 20], [47, -21, 2, 17], [42.6, -24.2, 2, 15], [-47, 23, 1, 17, '#f0b7a6', '#c8714c'], [-45, 24.4, 0, 14, '#9c83c4'], [47, 24, 1, 14, '#f6efe0', '#dca544'], [-47, -23, 3, 20], [-44.6, -24, 3, 16.5]].forEach(a => fl(...a));

  // ---------- 能拖动的家具：高 4 / 8 / 12，刚好是三级台阶 ----------
  const mkItem = (name, hx, hz, h, x, z, tx = hx, tz = hz) => ({ name, hx, hz, h, x0: x, z0: z, x, z, y: B, tx, tz, g: group(cage, x, B, z) });
  const stump = mkItem('木桩', 5.5, 5.5, 4, -6, 19), arch = mkItem('拱门', 7, 4.5, 8, -4, -16), potI = mkItem('花盆', 6.2, 6.2, 12, -13, 5, 5.3, 5.3); Mod.stump(stump.g); Mod.arch(arch.g); Mod.pot(potI.g);
  const items = [stump, arch, potI];

  // ---------- 瓜子 ----------
  const seedG = new T.SphereGeometry(1, 28, 20), sq = seedG.attributes.position; for (let i = 0; i < sq.count; i++) { const y = sq.getY(i), k = 1 - .5 * Math.pow((y + 1) / 2, 1.6); sq.setXYZ(i, sq.getX(i) * .55 * k, y * .98, sq.getZ(i) * .34 * k); } seedG.computeVertexNormals();
  const seedM = keepCol(solid({ color: col('#2a2229'), roughness: .42 }, 'float a=vO.x*(2.+vO.y*.7)*6.;float s=smoothstep(.55,.8,sin(a+vn(vO*6.)*.7));K=mix(K,vec3(.84,.76,.62),s*smoothstep(1.,.75,abs(vO.y)));hgt=s*.02;')), mkSeed = (x, y, z) => { const s = mesh(seedG, seedM, scene, x, y, z); s.rotation.set(rnd(1.2, 1.9), 0, rnd(0, TAU)); return s; };
  Hamster.hold(new T.Mesh(seedG, seedM)); // 待机时捧着啃的那颗

  // ---------- 主人 ----------
  const { mkHead, SK, BL } = Mod, { person, head, hand, hand2, flash, aim } = Body({ scene, Mod, group, mesh, ball, lathe, std, torch });
  // 胳膊能从哪儿过：笼顶只有活门是开的，前玻璃穿不过去。解算时拿它挑手肘的位置
  person.block = (a, b) => {
    let c = 0; const [cx, cz] = [CAGE.x, CAGE.z], cr = (p, q, k) => (k - p) / (q - p); if ((a.y - 41) * (b.y - 41) < 0) { const t = cr(a.y, b.y, 41), x = lerp(a.x, b.x, t) - cx, z = lerp(a.z, b.z, t) - cz; if (Math.abs(x) < 53 && Math.abs(z) < 29) c += Math.min(6, Math.max(0, HATCH.x0 + 4 - x, x - HATCH.x1 + 4, HATCH.z0 + 4 - z, z - HATCH.z1 + 4) * .6); }
    const f = cz + 28; if ((a.z - f) * (b.z - f) < 0) { const t = cr(a.z, b.z, f), x = lerp(a.x, b.x, t) - cx, y = lerp(a.y, b.y, t); if (Math.abs(x) < 53 && y < 46) c += Math.min(6, (46 - y) * .5); } return c;
  };
  // 睡着的她：被子一直拉到下巴，两只手抓着被沿。下巴到被子之间不能空着，不然就露出一截长脖子
  const sleeper = mkHead(false); sleeper.position.set(124, 67.4, -127); sleeper.rotation.set(-1.15, 0, 0); scene.add(sleeper);
  const tuck = group(scene, 124, 50, -100); {
    mesh(Sculpt.mesh([E([0, 5.4, 4], [27, 10.4, 19], '#fff'), E([0, 8.2, -4.6], [17, 6.8, 9.4], '#fff', { k: 6 }), X([0, 3.2, 2], [58, 3, 13], 2.8, '#fff', { k: 7 }), X([-60.4, -5, 2], [2.4, 9, 13], 2.2, '#fff', { k: 7 })], { s: 1.5, k: 6, extra: 1.6, disp: (x, y, z) => -1.1 * (Wear.pleat(x * .16 + Math.sin(z * .2) * 1.1 + z * .07) - .5) }), M.quilt, tuck);
    const hy = x => 6.2 + 9.4 * Math.exp(-x * x / 330), P = [[-62.4, -13, -12], [-62.2, -4, -12.2], ...[-56, -40, -26, -15, -7, 0, 7, 15, 26, 40, 57].map(x => [x, hy(x) - .4, -12.4 + 1.2 * Math.exp(-x * x / 200)])]; // 翻出来的一道白被头
    mesh(Wear.tube(P, [[0, 4.6, 1.5], [.5, 4.9, 1.9], [1, 4.6, 1.5]], { up: [0, 1, -.35], nu: 120, nv: 30, e: 2.6, wr: (l, a) => .35 * (Wear.pleat(l * .28 + Math.cos(a)) - .5) }), Wear.fabric({ color: col('#f6f0e4') }, `float a=vC.y*6.2832;K*=.94+.06*vn(vO*5.);K=mix(K,${v3('#7899bd')},smoothstep(.06,-.02,abs(abs(sin(a))-.62)-.05));hgt+=vn(vO*.6)*.12;`), tuck);
    const fist = Sculpt.mesh([E([0, -.5, -.5], [3.85, 1.7, 1.6], SK), E([0, -2.6, -1.1], [3.7, 3, 1.5], SK, { k: 1.4 }), ...[-2.9, -.98, .98, 2.85].flatMap((x, i) => { const l = [3.5, 4.3, 4.2, 3.2][i], q = x * 1.08; return [C([x, .7, .4], [q, .9, l], 1.1, .98, SK, { k: .28 }), C([q, .9, l], [q, -1.5, l + 1], .98, .78, SK, { k: .2 }), E([q, -1.8, l + 1.05], [.76, .92, .76], BL, { k: .2, ck: 1.3 })]; })], { s: .26, k: .5 }); tuck.fists = [-1, 1].map(q => { const h = mesh(fist, Mod.skin, tuck, q * 12.6, hy(12.6) + 1.7, -11.6); h.rotation.set(.12, q * -.16, q * -.3);  return h; });
  }

  // ---------- 仓鼠 ----------
  const FU = '#dcab7a', FD = '#5f3f2b', FC = '#fff3df', PK = '#f0aca0', ham = Hamster.g, wm = Hamster.wm; scene.add(ham); // 鼠眼视角里自己的爪子和鼻子也用同一套毛色

  // ---------- 光束和浮尘 ----------
  const shaft = new T.ShaderMaterial({ uniforms: { c: { value: new T.Color() }, t: { value: 0 } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOISE + 'uniform vec3 c;uniform float t;varying vec2 u;varying vec3 w;void main(){float e=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x)*smoothstep(0.,.35,u.y)*smoothstep(1.02,.9,u.y);float n=.55+.6*vn(vec3(u.x*7.,u.y*1.5,t*.12));gl_FragColor=vec4(c*e*n,1.);}' }), shaftG = new T.BufferGeometry(), shafts = mesh(shaftG, shaft, scene, 0, 0, 0, false); shafts.frustumCulled = false; shafts.renderOrder = 8;
  function setShaft(d) { const P = [], U = [], I = []; for (let i = 0; i < 5; i++) { const y1 = win.y0 + 8 + i * 28, x0 = -RX, dy = y1, k = dy / d.y; [[win.z0 + 4, y1, 0, 1], [win.z1 - 4, y1, 1, 1]].forEach(([z, y, a, b]) => { P.push(x0, y, z); U.push(a, b); }); [[win.z0 + 4, 0], [win.z1 - 4, 1]].forEach(([z, a]) => { P.push(x0 - d.x * k, 0, z - d.z * k); U.push(a, 0); }); const o = i * 4; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } shaftG.setAttribute('position', new T.Float32BufferAttribute(P, 3)); shaftG.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); shaftG.setIndex(I); }
  const ND = 240, mp = new Float32Array(ND * 3), ms = [...Array(ND)].map(() => ({ x: rnd(-170, 20), y: rnd(2, 90), z: rnd(-150, 20), a: rnd(0, 6), v: rnd(.3, 1) })), mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(mp, 3)); const mote = tex(32, 32, (g, w) => { const k = g.createRadialGradient(16, 16, 0, 16, 16, 16); k.addColorStop(0, '#fff'); k.addColorStop(1, '#fff0'); g.fillStyle = k; g.fillRect(0, 0, w, w); }), moteM = new T.PointsMaterial({ map: mote, size: .5, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), motes = new T.Points(mg, moteM); motes.frustumCulled = false; scene.add(motes);
  let tk0 = 0; function tick(t) { const dt = Math.min(.05, t - tk0); tk0 = t; if (rain.visible) rainT.offset.y = (rainT.offset.y + dt * 1.9) % 1; if (dropT >= 0) { dropT += dt; const f = Math.max(0, dropT - .9), y = 2.75 - 45 * f * f; dropM.visible = y > height(-42.9, 1) - B + .2; dropM.scale.setScalar(Math.min(1, dropT / .8)); dropM.position.y = y; if (!dropM.visible) dropT = -1; } bubs.forEach((q, i) => { const u = q.userData; if ((u.t += dt) > .9) { q.visible = false; return; } q.visible = u.t > 0; const e = u.t / .9; q.position.set(1 + Math.sin(e * 9 + i * 2) * .3 + (i - 1) * .35, 9 + e * 5.7, Math.cos(e * 7 + i) * .3); }); tuck.visible = sleeper.visible; tuck.scale.y = 1 + Math.sin(t * 1.45) * .012; shaft.uniforms.t.value = t; for (let i = 0; i < ND; i++) { const m = ms[i]; mp[i * 3] = m.x + Math.sin(t * .11 * m.v + m.a) * 6; mp[i * 3 + 1] = m.y + Math.sin(t * .17 * m.v + m.a * 2) * 4; mp[i * 3 + 2] = m.z + Math.cos(t * .13 * m.v + m.a) * 6; } mg.attributes.position.needsUpdate = true; }

  // ---------- 昼夜 ----------
  const env = { night: false, lamp: 0, rain: false }, pm = {}; let ren0;
  /* 夜里的光只有两种：月光是冷蓝的、唯一的大光源；暖光只有三处小的——蘑菇灯、门缝、闹钟数字。
     冷暖一对比，暖的地方才显得暖，手电照过来也才吓人。以前夜灯和门缝把整间屋子都染成橙色，看着像傍晚。
     MN 集中放夜里的数，方便一起调；反弹光在 bake/mkvol.py 里另有一份配方，改这里的颜色时那边也要跟着改。 */
  const MN = { fog: '#141c33', moon: '#86a6f2', moonI: 1.95, shaft: .05, sky: '#6f8fd8', gnd: '#1d2440', skyI: .32, mush: '#ff8a36', mushI: 2.1, mushD: 10, cap: .5, door: '#ff9a45', doorI: .9, spill: .75, lift: .11, liftC: '#93aef0', ex: 1, rod: 1, gloss: 2, torch: '#ffe0a6', food: .09 };
  function setNight(n) {
    env.night = n; env.rain = rain.visible = false; door(0); const f = n ? MN.fog : '#e6e6dc'; scene.background = col(f); scene.fog.color = col(f);
    torch.color = col(n ? MN.torch : '#fff2cf'); sun.color = col(n ? MN.moon : '#ffe4bf'); sun.intensity = n ? MN.moonI : 2.7; SELFK.value = n ? .72 : .4; SUNK.value = n ? .6 : 1.4; /* 白天的太阳很亮，仓鼠只收四成，毛色和背上那道才看得清；夜里的月光本来就弱，照收 */
    const tx = n ? -62 : -100, tz = n ? -92 : -102, d = n ? [-190, 190, -14] : [-150, 205, 8]; sun.target.position.set(tx, 0, tz); sun.position.set(tx + d[0] * 1.6, d[1] * 1.6, tz + d[2] * 1.6); { const z = new T.Vector3(...d).normalize(), x = new T.Vector3(0, 1, 0).cross(z).normalize(), a = .42; sun.shadow.camera.up.copy(z).cross(x).multiplyScalar(Math.cos(a)).addScaledVector(x, -Math.sin(a)); } /* 影子图转 24 度：笼顶的横梁正好和影子图的格子平行时，影子边是一级一级的长台阶；斜着放，台阶碎成一格一格，自带的模糊就能抹平 */ setShaft(new T.Vector3(...d)); shaft.uniforms.c.value.copy(sun.color).multiplyScalar(n ? MN.shaft : .055);
    hemi.color = col(n ? MN.sky : '#fff4e2'); hemi.groundColor = col(n ? MN.gnd : '#c4a888'); hemi.intensity = n ? MN.skyI : .44; moteM.color = col(n ? '#aab6da' : '#ffe0b4'); moteM.opacity = n ? .5 : .75;
    skyM.map = n ? skyNight : skyDay; skyM.color.setScalar(n ? 1 : 1.3); Post.fin.uniforms.ex.value = n ? MN.ex : .92; Post.mix.uniforms.rod.value = n ? MN.rod : 0; Post.gloss.value = n ? MN.gloss : 0; FOODL.value = n ? MN.food : 0; bag.material.roughness = n ? .64 : .34; /* 塑料袋白天亮亮的好看，夜里月光一照就成了铁皮 */ skyM.needsUpdate = true; twigM.color.set(n ? '#26324f' : '#ffffff'); gap.visible = n; spillM.opacity = n ? MN.spill : 0; doorLight.color = col(MN.door); doorLight.intensity = n ? MN.doorI : 0; mush.light.color = col(MN.mush); mush.light.decay = MN.mushD; mush.light.intensity = n ? MN.mushI : 0; mush.cap.emissiveIntensity = n ? MN.cap : 0; Hamster.lift.value = n ? MN.lift : .14; n ? LIFTC.value.set(MN.liftC) : LIFTC.value.setRGB(1.05, .95, .82); Post.fin.uniforms.cool.value = n ? 1 : .85; sleeper.visible = n; if (pm.day) { scene.environment = n ? pm.night : pm.day; acry.uniforms.env.value = (n ? cubeNight : cubeDay).texture; }
  }
  function storm(on) { env.rain = rain.visible = on; if (!on) return; skyM.map = skyRain; skyM.needsUpdate = true; bolt(0); shaft.uniforms.c.value.multiplyScalar(.25); }
  function bolt(v) { sun.intensity = MN.moonI * (.62 + v * 3.4); hemi.intensity = MN.skyI * (1 + v * 2.2); skyM.color.setScalar(.8 + v * 3.6); Post.fin.uniforms.ex.value = MN.ex * (1 + v * .85); /* 墙和地板上的反弹光是预先算好的，灯变亮它不跟着变，所以整张画面也提亮一下 */ }
  function setLamp(v) { env.lamp = v; lamp.intensity = v * 2.1; shadeM.emissiveIntensity = v * 2.4; }
  // 用真实的房间拍两张环境反射（白天、夜里），亚克力、陶瓷、眼睛里映的就是这间卧室
  /* 给环境图拍六个面。不直接往立方体上画：显卡为每种画布规格都要另备一份管线，等于把整间屋子的准备工作再做一遍（第一次打开要多等好几秒）。
     所以先画到和主画面同规格的画布上，再原样贴过去 */
  const copyM = new T.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;void main(){gl_FragColor=texelFetch(t,ivec2(gl_FragCoord.xy),0);}', depthTest: false, depthWrite: false }), copyS = new T.Scene(); { const q = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), copyM); q.frustumCulled = false; copyS.add(q); }
  function shoot(ren, c, rt) { const flat = Post.like(rt.width), mip = rt.texture.generateMipmaps; c.updateMatrixWorld(); c.children.forEach((k, i) => { ren.setRenderTarget(flat); ren.clear(); ren.render(scene, k); copyM.uniforms.t.value = flat.texture; rt.texture.generateMipmaps = mip && i === 5; ren.setRenderTarget(rt, i); ren.render(copyS, k); }); ren.setRenderTarget(null); flat.depthTexture.dispose(); flat.dispose(); }
  let envRT = []; function bakeEnv(ren) { envRT.forEach(r => r.dispose()); envRT = []; /* 开场会叫两次：空跑一次、真画一次 */ const pg = new T.PMREMGenerator(ren), keep = r => (envRT.push(r), r.texture), blank = keep(pg.fromScene(new T.Scene())), vis = [cage, person, ham, shafts, motes, beam].map(o => [o, o.visible]); vis.forEach(([o]) => o.visible = false); ren.shadowMap.needsUpdate = true; for (const [n, rt] of [[false, cubeDay], [true, cubeNight]]) { setNight(n); scene.environment = blank; /* 全黑的，不影响画面。有它占着位置，这时编好的着色程序正式开始以后还能接着用，不用再编一遍 */ ren.shadowMap.needsUpdate = true; const c = new T.CubeCamera(1, 900, rt); c.position.set(CAGE.x + 20, 44, CAGE.z + 20); scene.add(c); shoot(ren, c, rt); scene.remove(c); pm[n ? 'night' : 'day'] = keep(pg.fromCubemap(rt.texture)); } vis.forEach(([o, v]) => o.visible = v); }
  flatten();
  function resetItems(list = items) { list.forEach(t => { t.x = t.x0; t.z = t.z0; }); items.forEach(settle); }
  function settle(t) { let s = 0, n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { s += height(t.x + a * t.hx * .8, t.z + b * t.hz * .8); n++; } t.y = s / n; t.g.position.set(t.x, t.y, t.z); }
  resetItems();
  /* 第三人称时，挡在镜头和仓鼠之间的东西变成网点，不用把镜头拉来拉去。
     只处理“比脚高”的部分：地板、桌面、床面永远是实的，不然会像站在洞上面。 */
  const seeThru = { uHC: { value: new T.Vector4() }, uHU: { value: new T.Vector4() }, uHT: { value: .94 } /* 从镜头到仓鼠，挡在前面多少比例以内的才打洞。捧在手里时只管前六成，托着它的手不会缺一块 */, uHM: { value: new T.Vector4() } /* 捧在嘴边的那样东西（位置＋多大一圈）：它不算挡视线，不能被打成网点 */ }, done = new Set(), HOLE = `if(uHC.w>.0){vec3 hv=-vViewPosition;float ht=dot(hv,uHC.xyz)/dot(uHC.xyz,uHC.xyz);if(ht>0.&&ht<uHT&&dot(hv,uHU.xyz)>uHU.w&&distance(hv,uHM.xyz)>uHM.w){float hn=1.+max(0.,uHC.w-1.)*1.5,hf=max(smoothstep(3.6*hn,6.2*hn,length(hv-uHC.xyz*ht)/max(ht,.02)),smoothstep(uHT-.14,uHT-.01,ht));vec2 a=floor(gl_FragCoord.xy),b=floor(a*.5);float hb=fract(b.x*.5+b.y*b.y*.75)*.25+fract(a.x*.5+a.y*a.y*.75);float hk=mix(1.1,hf*1.1,min(1.,uHC.w));if(hb+.04>hk)discard;if(hk<1.04)hzF=1.;}/* 镜头跟着跑会擦过、穿过家具：贴得太近的先化开，不然有一帧整个画面都是它 */float nd=length(hv);if(nd<8.&&dot(hv,uHU.xyz)>uHU.w&&distance(hv,uHM.xyz)>uHM.w){vec2 a=floor(gl_FragCoord.xy),b=floor(a*.5);float hb=fract(b.x*.5+b.y*b.y*.75)*.25+fract(a.x*.5+a.y*a.y*.75);float hk=mix(1.1,smoothstep(2.8,8.,nd)*1.1,min(1.,uHC.w));if(hb+.04>hk)discard;if(hk<1.04)hzF=1.;}}`;
  function patchHole() { [ham, cot].forEach(g => g.traverse(q => q.material && done.add(q.material))); /* 窝里的纸巾条不打洞，不然身边会缺两块 */ scene.traverse(q => { for (const m of [].concat(q.material || [])) { if (!m.isMeshStandardMaterial || done.has(m)) continue; done.add(m); const old = m.onBeforeCompile, key = m.customProgramCacheKey.call(m); m.onBeforeCompile = (s, r) => { old && old.call(m, s, r); Object.assign(s.uniforms, seeThru); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec4 uHC,uHU,uHM;uniform float uHT;float hzF=0.;\nvoid main() {\n' + HOLE); if (!m.transparent) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif(hzF>.5)gl_FragColor.a=2.; /* 打了网点的地方做个记号，后期把 4×4 的点阵抹匀，看着就是半透明，不是一片点 */'); }; m.customProgramCacheKey = () => key + '|hole'; } }); }
  const W = (x, z) => [CAGE.x + x, CAGE.z + z];
  return { MN, damp, drip, raise, face, nest: cot.userData.thick, glug, sandPress, tread, press, mush, seeThru, patchHole, pack, room, bed, ch, bag, pot, potM, desk, ns, clock, chips, slips, box, cyl, lathe, extr, put, tex, std, curlG: sg, doorLight, scene, M, ball, mesh, group, hemi, sun, lamp, torch, beam, cage, lid, spinG, WR, mkSeed, person, head, sleeper, tuck, flash, aim, hand, hand2, ham, setNight, setLamp, door, storm, bolt, setClock, bakeEnv, tick, env, W, bedding, flatten, items, resetItems, settle, wm, FC, FU, FD, PK };
})();
