/* 玩法说明（给以后改这个原型的人）
   目标：攒够一窝过冬的粮（GOAL）。夜里出笼找吃的，天亮前带回窝才算数；笼子是家，不是监狱。
   - 一晚的节奏：搭台阶、顶天窗出去 → 在地上、桌上、床头翻找 → 塞着腮帮子爬回来 → 吐进窝里 → 睡到天亮。
   - 核心取舍在腮帮子：越满越慢、越响，天窗也得开得越大。越远越高的地方，吃的越值钱。
   - 白天为夜晚服务，不是另一套养成：
     信任（trust）→ 主人带你出去散步，能提前看清吃的在哪；再高一点，他会在笼边留饼干。
     在外面被抓 → 没收嘴里的粮，天窗压上一本书；重新让他摸，他才拿走。
     压力（stress）→ 被敲玻璃、被手电照、被抓都会涨；太高会看不清、会咬人。跑轮、沙浴、刨坑、躲在窝里能降。
     信任和压力都不给数字：用书、饼干、心跳、视野来表示。
   - 不出笼也能过：每天的瓜子、埋在垫料里的、散步时带的一样，都能进粮仓，只是慢。
   - 门缝是隐藏结局：真的走，不回来。要按住才走，不会误触。
   - 亚克力咬不动、爬不上，唯一的出口是头顶的喂食天窗。所以出笼 = 变高：
     木桩(4) → 拱门(8) → 花盆(12) → 木屋屋顶(16)，每级 4 厘米，仓鼠一次最多爬 4.9。
     没有"正确摆法"：刨垫料会在身后堆出土坡，可以代替矮的那几级。
   - 全局只有一条规则：吵 → 主人醒。屋里屋外是同一套动静。
   - 他睡得多沉，不给条、不给字，只能听。条太准：盯着它跑到 95 再停，就没有险可冒了。
     分三档，每档换一种动静（见 doze）：呼噜又长又匀 → 哼一声、呼噜变碎 → 呼噜停了、翻身。
     声音关着也要能玩：声波的样子跟着变，最后一档没有声波，视野边缘会暗下来。
   - 爬是一个看得见的过程：扒住边 → 蹬腿 → 翻上去，要一直往前用力，松手就滑回来。
     不能做成“瞬间上去”，那样读起来是跳，玩家不会知道自己能爬。太高的东西会扒着挠两下，表示够不着。
     外面多一条：布和绳子抓得住，多高都能爬，也能顺着滑下来（见 room.js）。
   - 躲手电只有一条规则：光照不到就安全。有三种办法：
     钻进去：裤腿、袜子、拖鞋（room.js 的 dens），钻进去就一定安全，能一直待着；
     躲在后面：任何东西挡在你和手电中间都算，床底、纸箱、书、拖鞋背后都一样。手电有真影子，黑的地方就是安全的地方；
     趴平：只在软的地方（地毯、衣服、床）管用，而且不能动，是没处可躲时的办法。
     他醒着时，顶上会睁开一只眼睛，直接写“照不到你”，因为鼠眼视角里自己判断不了露没露。
     他不会来翻：躲进去的代价是时间（一次十几秒，天会亮），再加一个“他掀不掀”的随机，玩家学不到东西。
   - 画面里只有三样东西可以最显眼：仓鼠、吃的、那盏蘑菇灯（家）。家具的颜色故意都退一步，别再往上加。
   - 默认是鼠眼：看不远，但听得见、闻得到（见 sense.js）。眼睛管脚下，耳朵管他在哪，鼻子管吃的在哪和回家的路。
     站着不动最灵，跑起来几乎没有，所以“停一下”和“赶时间”是一对取舍。
     这些感官是仓鼠的，不是镜头的：第三人称里一样有，只是以它的身体为圆心。V 只换“从哪儿看”，不换难度。
     色盲（红橙发灰）默认关：画面靠暖色突出吃的和蘑菇灯。开了以后，香气是唯一还有颜色的东西，得靠鼻子找。
   - 跑轮是主人听惯的声音，跑过之后会靠惯性再响一阵，是拖家具的掩护。
     攒满以后还接着跑，轮子会越转越急，最后带着你翻一圈、把你甩出去。养过仓鼠的人都见过这一幕。
     这不是惩罚，是一次“见好就收”的选择：转得越急，惯性越久（13 秒 → 18 秒），甩飞的代价只是晕一秒多，不受伤、不掉吃的。
     声音、转速、身子往后滑，三样一起提醒，松手就没事，所以不用再写提示。
   - 挠角落的玻璃会吵，所以能叫主人：白天他会过来（喂食、摸、带出去），不用干等；夜里就是把他吵醒。
     亚克力笼没有栏杆可咬，挠角落是同一个意思。一天最多应两次，不然会变成刷好感的按钮。它会出声，所以要按住 E。
   - 饭碗：每次喂三颗瓜子，掺三粒饲料。饲料占腮帮子又不算过冬的粮，但碗里有剩，他就不加新的。
     想多要瓜子，得连难吃的一起搬空，正好塞满一嘴。一天最多加一次，不然天天蹲在碗边就够过冬了。
   - 纸巾带回窝会撕成条铺上去，窝看得见地变厚，也更安心（压力更低）。不用棉花：真的棉絮会缠住仓鼠的脚，懂的人看到会难受。
   - 白天不能搬家具（否则夜里没有压力），但可以刨垫料：仓鼠刨坑很正常，等于光明正大地做准备。
   - 被抓的代价是主人把最高的一件家具放回原位；垫料保持你刨过的样子，窝里的粮不会丢。
   - 忘掉的瓜子、换垫料、水桶（养过仓鼠的人会认出来，没养过的也玩得懂，所以都不加解说）：
     水壶滴水，那一圈垫料是潮的，瓜子放在那里两天会发芽，苗值两颗瓜子：现在吃，还是叼过去种？
     每四天换一次垫料，把“等”和“囤”都截断：地里的全没了，窝里的奶酪、草莓干也扔掉，只留干粮。前一晚会预告。
     在外面被抓两次以后，他夜里会摆一个水桶：书搭的台阶、桶底一颗很香的花生。掉进去就等天亮被捞，
     这一晚没了，但不掉好感，花生归你。它是玩笑，不是惩罚。
     地上那袋坚果封着口，得跟着他的呼噜声一口口咬开：全屋最大的收获，风险也最大。第二天他会夹上，只此一次。
     不做低温假死、吃便便、饥饿和清洁的数值，也不弹小知识：解释了就不好笑了。
   原型捷径：首页按 3 / 4 / 5 / 6 直接跳到发芽、换垫料、水桶、坚果袋（见 jump）；主人是脚本状态机，不会真的"看见"你；散步的路线固定；进度只存在内存里，刷新就重来。 */
{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NIGHT = 330, MAXC = 6, R = 2, GOAL = 30;
const EYE = 3.6, EYE_UP = 8.6;
const B = CAGE.bed, ROOF = CAGE.roof, TOPY = CAGE.top + 1.6, CL = 4.9; // CL：一次能爬多高
const ITEMS = World.items, soil = World.bedding, SPEED = { 木桩: 7.5, 拱门: 6, 花盆: 4.6 };
const cv = $('cv');

// 吃的：s 占多少腮帮子，v 值多少粮
const FOOD = { seed: { n: '瓜子', s: 1, v: 1 }, worm: { n: '面包虫干', s: 1, v: 2 }, pellet: { n: '饲料粮', s: 1, v: 0 }, tissue: { n: '纸巾', s: 1, v: 1 }, sprout: { n: '瓜子苗', s: 1, v: 2 }, berry: { n: '草莓干', s: 1, v: 2 }, peanut: { n: '花生', s: 2, v: 3 }, almond: { n: '杏仁', s: 2, v: 3 }, cookie: { n: '威化饼干', s: 3, v: 6 }, cheese: { n: '奶酪', s: 3, v: 7 } };
const ROT = ['cheese', 'berry'], bedDay = n => n > 1 && n % 4 === 0; // 放不住的；每四天换一次垫料
const worth = l => l.reduce((a, k) => a + FOOD[k].v, 0), names = l => Object.entries(l.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {})).sort((a, b) => FOOD[b[0]].v - FOOD[a[0]].v).map(([k, n]) => tr(FOOD[k].n) + (n > 1 ? `${Lang.gap}×${n}` : '')).join(Lang.sep);
const S = { mode: 'title', phase: 'day', day: 1, t: 0, night: 0, wake: 0, cover: 0, gap: 0, bite: 0, drag: null, dug: 0, cheeks: 0, pats: 0, zone: 'cage', wheel: false, wheelT: 0, wheelOut: 0, squeeze: null, den: null, sip: null, daze: null, fling: null, rev: 0, calls: 0, fed: 0, coat: 'caramel', hid: false, tp: false, stage: null, own: { st: 'sleep', t: 0 }, seen: new Set(), buzz: 99, visited: false, bag: [], stash: [], haul: [], trust: 0, stress: .3, guard: false, outN: 0, baited: false, pailT: 0, nut: { p: 0, open: false, clip: false }, showAt: 0, walk: null, hang: null, roll: 0, landed: false, tissue: 3, trips: 0, caughtN: 0, snack: false };
const P = { x: 0, z: 0, y: 0, yaw: Math.PI / 2, pitch: 0, h: EYE, f: 14, vy: 0, step: 0, speed: 0, grip: 0, lift: 0, bump: 0, dig: 0, cl: CL, cg: 0, scr: 0, cp: 0, cr: 0, hp: 0, buf: 0, f0: 0, spT: 1, air: false, fear: 0, by: Math.PI / 2, tk: 0, wa: 0, shake: 0, flat: 0, dist: 15, py: 0, back: 0 };
const CHEW = 14; // 坚果袋总共要咬多少秒
const BUSY = ['grab', 'ride', 'fetch', 'swap', 'peer']; // 他正抱着你、或者正动你的家：这时没有什么可按的
const key = {}, stick = { x: 0, y: 0, on: false };
let seeds = [], hold = 0, holdId = '', eLock = false, cur = null;

// ---------- 渲染 ----------
const ren = new T.WebGLRenderer({ canvas: cv, powerPreference: 'high-performance' });
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.autoClear = false; // 调色和输出都在 post.js
const cam = new T.PerspectiveCamera(80, 1, .4, 1100); cam.rotation.order = 'YXZ';
let quality = LITE ? 1.5 : 1.75, slow = 0, fr = 0; // 掉帧时自动降低清晰度，保证手感
ren.shadowMap.autoUpdate = false;
const FOV = () => innerWidth > innerHeight ? 80 : 96;
/* 两种视角，同一套玩法。
   鼠眼是默认：世界巨大、只知道眼前这一点，是这个游戏最特别的地方。
   第三人称按 V 换：看得见自己，也看得见手电离自己多远。
   只有一种时刻替玩家做主——趴平和打滚：这时最想知道的是“我露出来没有”，鼠眼答不了，所以镜头自动拉出来，松手就回去。
   除此之外不动玩家选的视角，钻天窗、被捧在手心也一样：选了第三人称，就是想看见自己在他手里。 */
const third = () => S.tp || S.lay || S.roll > 0;
const F = () => third() ? P.by : P.yaw; // 身体朝哪边。第三人称里镜头和身体是分开的
function size() { const q = Math.min(devicePixelRatio, quality, Math.max(1, Math.sqrt(2.6e6 / (innerWidth * innerHeight)))); ren.setPixelRatio(q); ren.setSize(innerWidth, innerHeight, false); Post.size(innerWidth * q, innerHeight * q); cam.aspect = bcam.aspect = innerWidth / innerHeight; bcam.fov = FOV(); bcam.updateProjectionMatrix(); body.g.position.y = innerWidth > innerHeight ? 0 : -.42; cam.updateProjectionMatrix(); }

// 自己的身体单独画一层，贴着墙走时爪子才不会插进墙里
const bs = new T.Scene(), bcam = new T.PerspectiveCamera(80, 1, .05, 50);
const bh = new T.HemisphereLight(0xffffff, 0xffffff, 1), bd = new T.DirectionalLight(0xffffff, 1); bd.position.set(-2, 4, 1); bs.add(bh, bd);
// 胡子贴着眼睛，对不上焦，所以是一条边缘虚掉的软带子，不是一根清楚的线。根在画面外，梢变细变淡
const wm = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d'), d = x.createImageData(128, 32);
  for (let j = 0; j < 32; j++) for (let i = 0; i < 128; i++) { const v = (j - 15.5) / 16, u = i / 127, k = (j * 128 + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = 255 * Math.exp(-v * v * 7) * (1 - v * v) * Math.min(1, (1 - u) * 1.9); }
  x.putImageData(d, 0, 0); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: 0xfff6e4, transparent: true, opacity: .6, fog: false, depthWrite: false, side: T.DoubleSide });
})();
const body = (() => {
  const { E, C, mesh } = Sculpt, { group, FC, FD, PK } = World, FU = '#c58f5c', g = group(bs), o = { len: .2, n: LITE ? 1500 : 5000, w: .018, clump: .12, fall: [0, -.35, 1] };
  const paws = [-1, 1].map(s => {
    const P1 = [C([s * .5, -.42, 1.5], [s * .06, -.08, .2], .52, .3, FU, { k: .3 }), E([0, -.02, -.12], [.3, .17, .32], PK, { k: .16, ck: .3, fur: 0 })];
    [-.21, -.07, .08, .21].forEach((x, i) => P1.push(C([x, .02, -.32], [x * 1.55, .03, -.62 + Math.abs(i - 1.5) * .05], .085, .07, PK, { k: .06, fur: 0 }), E([x * 1.6, .05, -.7 + Math.abs(i - 1.5) * .05], [.03, .03, .09], '#fbe9dc', { k: .03, fur: 0 })));
    const p = group(g, s * 1.15, -1.75, -2.6); p.add(furred(mesh(P1, { s: .05, k: .12 }), o)); Hamster.limb(p, FU, 'arm'); return p;
  });
  // 鼠眼里不画鼻子和嘴：眼睛长在头两侧，正中间杵着一个鼻子像戴了面具。胡子的根也就不能露出来，不然是断的；几根也别聚到一点，不然像从胳膊肘里长出来。
  // 所以胡子从画面下边外面长进来，往两侧撇，只占左右两个下角，中间留给路
  const whisk = [];
  [-1, 1].forEach(s => { for (let k = 0; k < 7; k++) {
    const [ex, ey, bx, by] = [[.7, 1.56, .22, 1], [.92, 1.42, .34, .92], [1.06, 1.16, .42, .8], [.9, 1.02, .36, .7], [1.08, .8, .44, .6], [.92, .64, .4, .5], [1.04, .44, .44, .38]][k]; // 梢和弯的位置。长短、角度都不一样：排得太整齐会像一圈圈声波，和 sense.js 里的弧线混在一起
    const c = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(s * bx, by, -.1), new T.Vector3(s * ex, ey, .1)), n = 20, p = [], uv = [], ix = [], a = new T.Vector3(), b = new T.Vector3();
    for (let i = 0; i <= n; i++) { const t = i / n, w = .019 * (1 - t * .85); c.getPoint(t, a); c.getTangent(t, b); const l = Math.hypot(b.x, b.y) || 1, nx = -b.y / l * w, ny = b.x / l * w; p.push(a.x + nx, a.y + ny, a.z, a.x - nx, a.y - ny, a.z); uv.push(t, 0, t, 1); if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix);
    const m = new T.Mesh(G, wm); m.position.set(s * (1.44 + k * .1), -1.9, -1.75); m.renderOrder = 5; m.userData = { s, k }; g.add(m); whisk.push(m);
  } });
  const cg = mesh([E([0, 0, 0], [1, 1, 1], FC), E([0, .55, .3], [.8, .6, .8], FU, { k: .3, ck: .5 })], { s: .11, k: .2 }), cheeks = [-1, 1].map((_, i) => { const c = furred(cg, { ...o, len: i ? 0 : .24, n: LITE ? 9000 : 26000, w: LITE ? .036 : .026, clump: .16, up: .5 }); g.add(c); return c; });
  return { g, paws, whisk, cheeks, k: 0, up: 0 };
})();

const tmpP = new T.Vector3();

// ---------- 声音（全部合成） ----------
const A = (() => {
  let c, out, noise, on = true, dst = null; const bus = {};
  // 每个声源一条线路：左右声道、远近、在背后时闷一点。跟着头实时转，所以转头真的能找到声音
  const line = k => { if (!c) return null; if (bus[k]) return bus[k]; const g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner?.(); f.type = 'lowpass'; f.frequency.value = 12000; g.connect(f); if (p) f.connect(p).connect(out); else f.connect(out); return bus[k] = { g, f, p }; };
  const later = (f, ms) => { const d = dst; setTimeout(() => { const k = dst; dst = d; f(); dst = k; }, ms); };
  const env = (g, v, d, a = .004) => { const t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
  const n = (f, q, d, v, type = 'bandpass', a) => { if (!c) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; s.loopStart = Math.random(); b.type = type; b.frequency.value = f; b.Q.value = q; env(g, v, d, a); s.connect(b).connect(g).connect(dst || out); s.start(0, Math.random()); s.stop(c.currentTime + d + .05); return b; };
  const o = (f1, f2, d, v, type = 'sine', a) => { if (!c) return; const s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f1, c.currentTime); s.frequency.exponentialRampToValueAtTime(f2, c.currentTime + d); env(g, v, d, a); s.connect(g).connect(dst || out); s.start(); s.stop(c.currentTime + d + .05); };
  // 一口气：起来、撑住、落下。呼噜盖得住你多久，听起来就得响多久（doze 里的 snL），不然玩家跟不准
  const huh = (at, d, f1, f2, v, type = 'lowpass', q = 1.6) => later(() => { if (!c) return; const t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), w = c.createOscillator(), wg = c.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f1, t); b.frequency.linearRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.setValueAtTime(v, t + d * .75); g.gain.linearRampToValueAtTime(0, t + d); w.frequency.value = 23; wg.gain.value = type === 'lowpass' ? v * .45 : 0; w.connect(wg).connect(g.gain); wg.gain.setValueAtTime(wg.gain.value, t + d * .75); wg.gain.linearRampToValueAtTime(0, t + d); s.connect(b).connect(g).connect(dst || out); s.start(0, Math.random()); w.start(); s.stop(t + d + .02); w.stop(t + d + .02); }, at);
  /* 夜里的配乐：跟着主人快醒的程度走。
     睡得沉，只有零星几下拨弦；越吵，音越密、越快，底下的嗡声和高处的弦越不和谐；快睁眼时一路往上推。
     睁眼那一下全部收掉——最吓人的是突然安静，这时只剩心跳和他的脚步。等他睡回去，过一会儿才慢慢回来。
     仓鼠靠听声辨位，所以配乐一直压得低，他一有动静还要再让一让（duck）。 */
  let mu;
  const PAT = [0, 3, 6, 3, 1, 3, 7, 6, 0, 3, 6, 8, 1, 6, 4, 3], WT = [0, .8, .42, .9, .2, .7, .5, .95, .1, .8, .45, .6, .25, .7, .38, .55]; // 半音；多紧才弹这一下
  const hz = s => 220 * 2 ** (s / 12), osc = (type, f, to) => { const s = c.createOscillator(); s.type = type; s.frequency.value = f; s.connect(to); s.start(); return s; }, gn = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, flt = (type, f, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  function band() {
    const duck = gn(1, out), g = gn(0, duck), lo = flt('lowpass', 420, .5, g), dg = gn(0, lo), hg = gn(0, flt('bandpass', 1300, .6, g)), rg = gn(0, g), rf = flt('bandpass', 500, 1.4, rg), nz = c.createBufferSource();
    osc('triangle', 110, dg); osc('triangle', 116.5, gn(.8, dg)); const lfoG = gn(0, dg.gain), lfo = osc('sine', 2, lfoG), h1 = osc('sawtooth', 659.3, hg), h2 = osc('sawtooth', 698.5, hg); nz.buffer = noise; nz.loop = true; nz.connect(rf); nz.start();
    return { g, duck, dg, hg, rg, rf, lfo, lfoG, h1, h2, k: 0, t: c.currentTime, next: 0, i: 0, ph: 'off', rest: 0 };
  }
  const blip = (at, f, v, d) => { const g = c.createGain(), s = c.createOscillator(), s2 = c.createOscillator(), g2 = gn(.28, g); s.type = 'triangle'; s.frequency.value = f; s2.frequency.value = f * 2.01; s.connect(g); s2.connect(g2); g.connect(mu.g); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .006); g.gain.exponentialRampToValueAtTime(.0001, at + d); for (const q of [s, s2]) { q.start(at); q.stop(at + d + .02); } };
  const tick = (at, v) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = noise; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + .035); s.connect(flt('bandpass', 5200, 2.5, g)); g.connect(mu.g); s.start(at, .3); s.stop(at + .05); };
  // wake 0–1；ph：off 不放 | play 他在睡 | warn 要醒了（dur 秒后睁眼）| hush 醒着
  function score(wake, ph, dur = 3) {
    if (!c) return; if (!mu) { if (ph === 'off') return; mu = band(); } const t = c.currentTime, dt = Math.min(.1, Math.max(0, t - mu.t)), was = mu.ph; mu.t = t; mu.ph = ph;
    if (ph === 'off' || ph === 'hush') {
      if (was !== ph) { const G = mu.g.gain, v = G.value; G.cancelScheduledValues(t); G.setValueAtTime(v, t); G.linearRampToValueAtTime(0, t + (ph === 'hush' ? .05 : .25)); for (const q of [mu.dg, mu.hg, mu.rg, mu.lfoG]) { q.gain.cancelScheduledValues(t + .3); q.gain.setValueAtTime(0, t + .3); } for (const [q, f] of [[mu.h1, 659.3], [mu.h2, 698.5]]) { q.frequency.cancelScheduledValues(t + .3); q.frequency.setValueAtTime(f, t + .3); } }
      if (ph === 'hush') mu.rest = t + 1.8; mu.k = 0; mu.next = 0; mu.i = 0; return;
    }
    if (t < mu.rest) return; if (was === 'off' || was === 'hush' || !mu.next) { mu.next = t + .1; mu.g.gain.cancelScheduledValues(t); mu.g.gain.setValueAtTime(0, t); mu.g.gain.setTargetAtTime(.72, t, was === 'warn' || ph === 'warn' ? .1 : 1.1); }
    const to = ph === 'warn' ? 1 : wake; mu.k += (to - mu.k) * Math.min(1, dt * (to > mu.k ? 3.5 : .55)); const k = mu.k, w = ph === 'warn';
    if (w && was !== 'warn') { mu.rg.gain.setValueAtTime(.001, t); mu.rg.gain.exponentialRampToValueAtTime(.05, t + dur); mu.rf.frequency.setValueAtTime(400, t); mu.rf.frequency.exponentialRampToValueAtTime(3600, t + dur); mu.h1.frequency.setValueAtTime(659.3, t); mu.h1.frequency.linearRampToValueAtTime(831, t + dur); mu.h2.frequency.setValueAtTime(698.5, t); mu.h2.frequency.linearRampToValueAtTime(880, t + dur); }
    const bpm = lerp(78, 138, k) * (w ? 1.18 : 1), beat = 30 / bpm; mu.lfo.frequency.setTargetAtTime(bpm / 60, t, .2); mu.dg.gain.setTargetAtTime(.002 + .022 * k, t, .3); mu.lfoG.gain.setTargetAtTime(.014 * k, t, .3); mu.hg.gain.setTargetAtTime(w ? .022 : .013 * clamp((k - .5) / .5, 0, 1) ** 1.5, t, w ? .8 : .4);
    if (mu.next < t - .5) mu.next = t + .05;
    while (mu.next < t + .16) { const i = mu.i++ % 16; if (k >= WT[i] * .92) blip(mu.next, hz(PAT[i]) * (k > .72 && i % 4 === 2 ? 2 : 1), .045 + .04 * k, .34 - .16 * k); if (k > .42 && i % 2) tick(mu.next, .05 * (k - .3)); mu.next += beat; }
  }
  return {
    score, start() { if (c) return c.resume(); try { c = new (window.AudioContext || webkitAudioContext)(); } catch { return; } out = c.createGain(); out.gain.value = on ? .9 : 0; out.connect(c.destination); noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; },
    from(k, fn, soft) { const l = line(k), d = dst; dst = l && l.g; fn(); dst = d; if (mu && !soft && (k === 'him' || k === 'phone')) { const G = mu.duck.gain, t = c.currentTime; G.cancelScheduledValues(t); G.setTargetAtTime(.45, t, .04); G.setTargetAtTime(1, t + .7, .35); } }, hold() { if (!mu) return; const G = mu.duck.gain, t = c.currentTime; G.cancelScheduledValues(t); G.setTargetAtTime(.07, t, .04); G.setTargetAtTime(1, t + 1.6, .5); }, place(k, pan, gain, cut) { const l = bus[k]; if (!l) return; const t = c.currentTime; l.g.gain.setTargetAtTime(gain, t, .06); l.f.frequency.setTargetAtTime(cut, t, .06); l.p?.pan.setTargetAtTime(pan, t, .04); },
    foot() { o(74, 40, .16, .5); n(240, .8, .1, .22, 'lowpass'); }, drip() { o(1300, 620, .07, .09); later(() => o(1700, 900, .05, .035), 70); },
    toggle() { on = !on; if (out) out.gain.value = on ? .9 : 0; return on; },
    step(s) { s === 'wood' ? (n(1900, 3, .05, .1), o(320, 180, .04, .03)) : s === 'rug' ? n(300, 1, .06, .035) : s === 'foil' ? (n(5200, .7, .22, .5), n(2600, 2, .12, .4)) : s === 'keys' ? (n(3200, 3, .035, .3), o(900, 500, .03, .05)) : s === 'paper' ? n(2100, 1, .07, .08) : s === 'plate' ? o(1900, 1850, .12, .05, 'triangle') : s === 'cloth' ? n(420, .8, .08, .06) : n(900, .8, .09, .075); },
    drag(m) { const v = m ? .14 : .32; n(rnd(260, 420), 1.4, .16, v, 'bandpass', .03); n(rnd(1100, 1700), 2, .1, v * .35, 'bandpass', .02); }, dig() { n(rnd(1300, 2300), .9, .1, .17, 'bandpass', .02); }, creak(m) { o(rnd(380, 520), rnd(560, 700), .16, m ? .05 : .13, 'sawtooth', .04); n(2400, 3, .06, m ? .08 : .2); },
    snap() { n(3000, 3, .06, .4); o(700, 420, .12, .12, 'triangle'); }, ring(d) { o(3500, 3380, d + .7, .03, 'sine', .06); o(5250, 5100, d + .3, .012, 'sine', .1); }, thud(v) { o(150, 48, .2, .75 * v); n(500, .8, .12, .4 * v); }, soft() { n(420, .6, .32, .42, 'bandpass', .02); n(2600, .7, .28, .14, 'bandpass', .03); }, bonk() { o(240, 170, .07, .1); }, squeak(v, k = 0) { o(1250 * (1 + k * .45), 1700 * (1 + k * .6), .09, .035 * v * (1 + k * .8), 'triangle', .02); }, claw() { n(rnd(2900, 4300), 1.6, .07, .2, 'bandpass', .01); n(rnd(700, 1000), 3, .05, .12); }, rung(v) { n(520, 2, .05, .12 * v); },
    snore(v) { huh(0, 1.45, 210, 430, .3 * v); huh(1420, 1.2, 900, 620, .075 * v, 'bandpass', .7); },
    // 他睡觉的几档：哼一声 / 断断续续的浅呼噜 / 翻身带一声嘟囔 / 咂咂嘴又睡沉 / 快醒时又轻又快的鼻息
    snort() { n(180, 1.4, .3, .55, 'lowpass', .02); o(96, 58, .27, .15, 'sawtooth', .02); later(() => n(1500, .8, .35, .05, 'bandpass', .08), 300); }, snooze() { huh(0, .55, 260, 340, .19); huh(720, .6, 300, 420, .22); huh(1330, .68, 1200, 800, .045, 'bandpass', .7); },
    turn() { n(620, .5, .8, .36, 'bandpass', .1); o(230, 150, .3, .04, 'sawtooth', .05); later(() => n(430, .5, .7, .28, 'bandpass', .12), 380); later(() => { o(152, 112, .36, .16, 'triangle', .06); o(304, 226, .32, .05, 'triangle', .06); }, 760); }, smack() { n(1800, 2, .04, .14); later(() => n(1500, 2, .05, .12), 170); later(() => n(500, .7, .9, .1, 'bandpass', .3), 430); }, huff() { n(1400, .8, .38, .035, 'bandpass', .12); },
    rustle() { n(700, .5, .7, .28, 'bandpass', .12); later(() => n(500, .5, .6, .2, 'bandpass', .1), 330); }, buzz() { [0, 420].forEach(d => later(() => o(165, 160, .3, .22, 'square', .02), d)); },
    heart(v = 1) { o(74, 44, .075, .34 * v, 'sine', .004); }, click() { n(3000, 4, .04, .4); }, crunch() { n(2600, 1.2, .07, .35); later(() => n(1900, 1.2, .07, .28), 90); }, pop() { o(300, 760, .1, .2); },
    gulp() { o(420, 700, .09, .16); later(() => o(360, 620, .09, .13), 130); }, clank() { n(1700, 9, .3, .4); o(880, 860, .3, .06, 'triangle'); }, purr() { for (let i = 0; i < 9; i++) later(() => n(190, 2, .08, .22, 'lowpass'), i * 85); },
    whoosh() { n(420, .7, .9, .4, 'bandpass', .3); }, squeeze() { n(640, 1, .6, .2, 'bandpass', .15); o(900, 1500, .16, .06, 'triangle'); }, bird() { const f = rnd(2600, 3600); [0, 130, 260].forEach(d => later(() => o(f, f * 1.25, .08, .018), d)); }, cricket() { [0, 60, 120].forEach(d => later(() => o(4300, 4350, .035, .01), d)); },
    nib(h) { n(rnd(3600, 5400), 1.3, .07, h ? .13 : .42); n(rnd(1700, 2500), 2, .05, h ? .07 : .22); }, tear() { n(4300, .6, .5, .5); n(2300, .8, .7, .35); later(() => n(5200, .7, .45, .3), 160); [240, 330, 400, 520, 610].forEach(d => later(() => { n(1500, 5, .05, .3); o(rnd(300, 420), 180, .05, .12); }, d)); },
    knock() { o(190, 120, .1, .5); n(1500, 5, .05, .35); }, flash() { n(6000, 2, .05, .3); o(2400, 5200, .5, .03); }, breath(v) { n(1900, .9, .12, .06 * v, 'bandpass', .04); later(() => n(1300, .9, .14, .045 * v, 'bandpass', .05), 165); }, lick() { n(2600, 3, .025, .05); o(rnd(1900, 2200), 1700, .03, .012, 'triangle'); }, cloth() { n(rnd(600, 1000), 1, .12, .13, 'bandpass', .03); }, hop() { o(330, 620, .09, .05, 'triangle', .01); n(700, .8, .09, .05, 'bandpass', .02); },
    win() { [392, 494, 587, 784, 988].forEach((f, i) => later(() => o(f, f, .7, .15, 'triangle', .01), i * 130)); }
  };
})();

// ---------- 文字 ----------
let sayT = 0;
function say(t, d = 3.8) { $('thought').textContent = t = tr(t); $('thought').classList.add('on'); sayT = Math.max(d, Lang.read(t)); }
function once(k, t, d) { if (S.seen.has(k)) return false; S.seen.add(k); say(t, d); return true; }
const IC = { // 腮帮子里的东西，占几格就画几格宽
  seed: '<path d="M10 2C14 8 16 12 16 16a6 6.500 0 0 1-12 0C4 12 6 8 10 2z" fill="#2b2430" stroke="#fff3dc" stroke-width="1.400"/><path d="M10 6v14M7 11v8M13 11v8" stroke="#efe4cc" stroke-width="1.300"/>', worm: '<path d="M3 17C5 8 13 5 17 9" fill="none" stroke="#b9782f" stroke-width="6.200" stroke-linecap="round"/><path d="M3 17C5 8 13 5 17 9" fill="none" stroke="#e2a955" stroke-width="4.200" stroke-linecap="round" stroke-dasharray="1.500 1.300"/>', pellet: '<rect x="4" y="5" width="12" height="15" rx="2.600" fill="#a98f62"/><path d="M4 9.500h12M4 15.500h12" stroke="#8b7349" stroke-width="1.200"/>', tissue: '<path d="M3 16l3-9 4 3 4-6 4 9-3 6H6z" fill="#fff"/>', berry: '<path d="M10 22C4 17 3 12 5 9h10c2 3 1 8-5 13z" fill="#d8434d"/><path d="M5 9l3-4 2 3 2-3 3 4z" fill="#7cae66"/>',
  sprout: '<path d="M10 22c-.5-5 .5-8 0-12" fill="none" stroke="#dfe6b4" stroke-width="2.200" stroke-linecap="round"/><path d="M10 11C7 12 2 10 1 5c5-.5 9 1.500 9 6z" fill="#93b863"/><path d="M10 11c0-4 3-6.500 8-7 0 4.500-3.500 7.500-8 7z" fill="#7fa653"/><path d="M13.500 6.500C15 3 17 2 19.500 2.500 19.500 5 18 7 15 8z" fill="#2b2430" stroke="#fff3dc" stroke-width=".9"/>',
  peanut: '<path d="M7 3c4-1 5 2 4 5-.5 2 3 4 2.500 8-.6 5-7.500 5-8.500 1-.8-3 1-5 .5-7.500S4 4 7 3z" fill="#dca866"/>', almond: '<path d="M10 2c5 5 6 10 5 14-1.500 5-8.500 5-10 0C4 12 5 7 10 2z" fill="#b06c36"/>', cookie: '<g transform="rotate(-14 10 12)"><path d="M1 7h18v11H1z" fill="#ebbf7a"/><path d="M1 10h18M1 15h18" stroke="#fffaea" stroke-width="2.100"/><path d="M4.500 7v2M8.200 7v2M11.900 7v2M15.600 7v2M4.500 16v2M8.200 16v2M11.900 16v2M15.600 16v2M4.500 11.200v2.600M8.200 11.200v2.600M11.900 11.200v2.600M15.600 11.200v2.600" stroke="#c8924c" stroke-width="1"/></g>', cheese: '<path d="M1 14L15 5l4 4v10H1z" fill="#f2bd45"/><circle cx="7" cy="15" r="1.800" fill="#c98a24"/><circle cx="13" cy="12" r="1.500" fill="#c98a24"/>' };
const total = () => S.bag.reduce((a, k) => a + FOOD[k].s, 0);
function drawSeeds() { S.cheeks = total(); const on = S.cheeks || S.zone === 'room'; $('seeds').innerHTML = on ? S.bag.map(k => `<i class="f" style="--n:${FOOD[k].s}"><svg viewBox="0 0 20 24">${IC[k]}</svg></i>`).join('') + '<i></i>'.repeat(MAXC - S.cheeks) : ''; $('seeds').setAttribute('aria-label', S.bag.length ? tr('腮帮子里：{0}', names(S.bag)) : tr('腮帮子空着')); }
function blink(h, p, cb, ms = 2600) { S.mode = 'cut'; $('cardH').textContent = tr(h); $('cardP').textContent = p = tr(p); if (p) ms = Math.max(ms, 1400 + Lang.read(p) * 1000); document.body.classList.add('shut'); $('thought').classList.remove('on'); setTimeout(cb, 950); setTimeout(() => { document.body.classList.remove('shut'); S.mode = 'play'; }, ms); }

// 过一会儿再说。卡片还没收起来就先等着：以前长卡片后面的开场白都被吞掉了
const later = (ms, f) => setTimeout(function w() { if (S.mode === 'cut' || S.mode === 'pause') setTimeout(w, 500); else if (S.mode === 'play') f(); }, ms);

// ---------- 碰撞与地形：每个实体都有高度，够高就能踩上去，不够高就是墙 ----------
const [cx, cz] = World.W(0, 0), H = HATCH;
const L = (x0, x1, z0, z1, top) => [cx + x0, cx + x1, cz + z0, cz + z1, top];
const cageBox = [L(14, 38, -2.6, -1.5, ROOF), L(14, 38, -20.5, -19.4, ROOF), L(36.9, 38, -20, -2, ROOF), L(14, 15.4, -20.5, -15, ROOF), L(14, 15.4, -7, -1.5, ROOF), L(-42, -18, -18.6, -7.8, 60), L(-49.5, -43.6, -1.5, 3.5, 60)];
const cageRound = [[cx + 36, cz + 17, 4.8, B + 7.5]];
const inBox = (b, x, z) => x > b[0] && x < b[1] && z > b[2] && z < b[3];
const onSoft = () => S.zone === 'cage' || onRug() && P.f < 3 || Room.surface(P.x, P.z, P.f) === 'cloth';
// 光照不照得到：从背顶往手电方向看 45 厘米，中间有东西就是在影子里。趴平时背低，矮的东西也挡得住
const shaded = () => { const q = World.torch.position, y0 = P.f + lerp(4, 1.9, clamp(P.flat, 0, 1)), dx = q.x - P.x, dy = q.y - y0, dz = q.z - P.z, l = Math.hypot(dx, dy, dz); for (let s = 2; s < 45; s += 1.1) if (Room.block(P.x + dx / l * s, y0 + dy / l * s, P.z + dz / l * s)) return true; return false; };
const hidden = () => S.zone === 'room' && (!!S.den || S.hid); // S.hid 每帧算一次，见 update
const blob = () => P.flat >= .7 && P.speed < 1.2 && onSoft(); // 趴在软的上面不动：照到了也像一团毛
const onRug = (x = P.x, z = P.z) => Math.hypot(x + 8, z + 14) < 58;
const inNest = () => S.zone === 'cage' && P.f < ROOF - 6 && inBox(L(15, 37, -19.5, -2.5), P.x, P.z);
const high = () => S.zone === 'cage' && P.f > B + 6;                                  // 主人检查时，站在这个高度就露馅
const atLid = () => S.zone === 'cage' && P.f > ROOF - 1 && inBox(L(20, 38, -14, 0), P.x, P.z);
const mouth = () => S.zone === 'room' && P.f > TOPY - 2 && P.x < cx + 46 && P.x > cx + 34 && Math.abs(P.z - cz + 5) < 12;           // 从外面站在天窗口
const cap = () => S.gap * 2;                                                           // 天窗顶开 1/2/3 档，最多带 2/4/6 颗出去
const soilAt = (u, w) => u > -42 && u < -22 && w > 9 && w < 21 ? B - .7 : soil.height(u, w); // 沙浴盆里是沙面
function ground(x, z, f) {
  if (S.zone === 'cage') {
    const u = x - cx, w = z - cz; let g = soilAt(u, w);
    for (const t of ITEMS) { const top = t.y + t.h; if (top > g && top <= f + P.cl && Math.abs(u - t.x) < t.tx + .9 && Math.abs(w - t.z) < t.tz + .9) g = top; }
    if (ROOF <= f + P.cl && u > 12.6 && u < 39.4 && w > -21.8 && w < -.1) g = ROOF; return g;
  }
  return Math.max(onRug(x, z) ? 1 : 0, Room.top(x, z, f, P.cl));
}
// 土坡挨着家具的那一侧总会塌下去一点；后脚还踩在坡顶，就按坡顶的高度去够，否则“刨垫料代替台阶”这条路永远差一口气
const reach = dt => { P.cl = Math.max(CL, P.cl - dt * 2); if (S.zone !== 'cage' || P.f > soilAt(P.x - cx, P.z - cz) + 2.6) return; let top = P.f; for (const d of [1.5, 2.5, 3.5]) { const u = P.x - cx + Math.sin(F()) * d, w = P.z - cz + Math.cos(F()) * d; if (Math.abs(u) < 48 && Math.abs(w) < 24) top = Math.max(top, soilAt(u, w)); } P.cl = Math.max(P.cl, CL + Math.min(2.5, top - P.f)); };
// 房间里：绕身体一圈探 16 个方向，碰到墙就沿着法线推开。形状再歪也能顺着滑过去
const lidOpen = (x, z, f) => S.gap > 0 && f > TOPY - 3 && f < TOPY + 6 && x > cx + 13 && x < cx + 36.5 && z > cz - 13.5 && z < cz + 15.5;
const solidAt = (x, z, f) => Room.wall(x, z, f) || (lidOpen(x, z, f) ? { hatch: true } : null);
let lastX = 0, lastZ = 0;
function roomCollide() {
  let hit = null; P.x = clamp(P.x, -186, 186); P.z = clamp(P.z, -156, 155);
  for (let it = 0; it < 3; it++) {
    let ax = 0, az = 0; const H = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, c = Math.cos(a), s = Math.sin(a); for (const r of [.6, 1.3, R]) { const w = solidAt(P.x + c * r, P.z + s * r, P.f); if (!w) continue; hit = hit || w; let lo = r - .7, hi = r; for (let q = 0; q < 4; q++) { const m = (lo + hi) / 2; if (m > 0 && !solidAt(P.x + c * m, P.z + s * m, P.f)) lo = m; else hi = m; } H.push([c, s, R - Math.max(0, lo)]); ax -= c * (R - lo); az -= s * (R - lo); break; } }
    if (!H.length) break; const l = Math.hypot(ax, az); if (l < .05) break; ax /= l; az /= l; let d = 0; for (const [c, s, k] of H) d = Math.max(d, -(c * ax + s * az) * k); P.x += ax * (d + .01); P.z += az * (d + .01);
  }
  if (solidAt(P.x, P.z, P.f)) { P.x = lastX; P.z = lastZ; } else { lastX = P.x; lastZ = P.z; }
  P.x = clamp(P.x, -186, 186); P.z = clamp(P.z, -156, 155); return hit;
}
function collide(skip) {
  if (S.zone !== 'cage') return roomCollide();
  const cage = true; let hit = null;
  const push = (a, b, c, d, top, id) => {
    if (top !== undefined && top <= P.f + (skip ? 1 : id || top === ROOF ? 2.4 : P.cl)) return; // 家具先挡住，停在边上，才来得及选“拖”还是“爬”
    const nx = clamp(P.x, a, b), nz = clamp(P.z, c, d), dx = P.x - nx, dz = P.z - nz, q = dx * dx + dz * dz; if (q >= R * R) return; hit = top || 99;
    if (q > 1e-6) { const k = R / Math.sqrt(q); P.x = nx + dx * k; P.z = nz + dz * k; } else { const o = [P.x - a, b - P.x, P.z - c, d - P.z], i = o.indexOf(Math.min(...o)); i === 0 ? P.x = a - R : i === 1 ? P.x = b + R : i === 2 ? P.z = c - R : P.z = d + R; }
  };
  for (const b of cageBox) push(...b);
  if (cage) for (const t of ITEMS) if (t !== skip) push(cx + t.x - t.hx, cx + t.x + t.hx, cz + t.z - t.hz, cz + t.z + t.hz, t.y + t.h, 1);
  for (const [x, z, r, top] of cageRound) { if (top <= P.f + P.cl) continue; const dx = P.x - x, dz = P.z - z, q = Math.hypot(dx, dz) || .01; if (q < r + R) { P.x = x + dx / q * (r + R); P.z = z + dz / q * (r + R); hit = 99; } }
  if (cage) { P.x = clamp(P.x, cx - 47.6, cx + (P.f > ROOF - 1 ? 37.4 : 47.6)); // 往天窗外挤的时候不会从屋顶另一边掉下去
    P.z = clamp(P.z, cz - 23.6, cz + 23.6); }
  return hit;
}

// ---------- 拖家具：抓住以后相对位置不变，往哪走就往哪推或拉 ----------
const clear = (t, x, z) => { if (Math.abs(x) > CAGE.hw - t.hx || Math.abs(z) > CAGE.hd - t.hz) return false; for (const b of Object.values(FIX)) if (x + t.hx > b[0] && x - t.hx < b[1] && z + t.hz > b[2] && z - t.hz < b[3]) return false; return ITEMS.every(o => o === t || Math.abs(o.x - x) >= o.hx + t.hx || Math.abs(o.z - z) >= o.hz + t.hz); };
let dragT = 0;
function dragging(vx, vz, dt) {
  const t = S.drag, v = SPEED[t.name] * (1 - S.cheeks * .03), ox = P.x, oz = P.z;
  for (const [dx, dz] of [[vx * v * dt, 0], [0, vz * v * dt]]) { // 两个方向分开试，贴着墙也能滑
    if (!dx && !dz) continue; const px = P.x, pz = P.z; P.x += dx; P.z += dz; const qx = P.x, qz = P.z; collide(t); if (Math.abs(P.x - qx) + Math.abs(P.z - qz) > .02 || !clear(t, t.x + dx, t.z + dz)) { P.x = px; P.z = pz; } else { t.x += dx; t.z += dz; }
  }
  const real = Math.hypot(P.x - ox, P.z - oz) / dt; World.settle(t);
  if (real > .8) { const m = S.cover > 0; noise(m ? 2.5 : 27, dt); S.moved = 2; if ((dragT -= dt) < 0) { dragT = .17; A.drag(m); puff(cx + t.x, t.y + .6, cz + t.z, 1, World.M.curl, 6); if (!calm) P.shake = .07; } if (!m && S.wake > 24) once('loud', '太响了，他的呼噜都乱了！跑轮转着的时候，他就听不见。', 5); }
  return real;
}

// ---------- 瓜子 ----------
const addFood = (kind, x, y, z, vy = 0, vx = 0, vz = 0) => { const zone = Math.abs(x - cx) < 51 && Math.abs(z - cz) < 27 && y < TOPY ? 'cage' : 'room', s = { kind, m: Room.food(kind, x, y, z, zone === 'room'), vy, vx, vz, air: true, zone, up: Room.rest(kind), born: S.day }; seeds.push(s); return s; };
const addSeed = (...a) => addFood('seed', ...a);
const seedIn = (x, z) => addSeed(cx + x, soil.height(x, z) + .5, cz + z);
const bury = (x, z, d) => { const s = addSeed(cx + x, B - d, cz + z); s.bury = true; s.air = false; }; // 埋着的瓜子，刨到了才露出来
const floorAt = s => { const p = s.m.position; if (s.grow) return soilAt(p.x - cx, p.z - cz) - .1; if (s.zone === 'room') return Math.max(onRug(p.x, p.z) ? 1 : 0, Room.top(p.x, p.z, p.y, 1.2)) + s.up; const x = p.x - cx, z = p.z - cz; if (Math.hypot(x - 36, z - 17) < 4) return B + 1.3; let g = soilAt(x, z) + (inBox(FIX.bath, x, z) ? 0 : .55); /* 吃的搁在蓬起来的刨花上面，不陷进去看不见 */ if (p.y > ROOF - 1 && x > 13 && x < 39 && z > -21.5 && z < -.5) g = ROOF; for (const t of ITEMS) if (Math.abs(x - t.x) < t.hx && Math.abs(z - t.z) < t.hz && p.y > t.y + t.h - 1.5) g = t.y + t.h; return g + s.up; };
/* 水壶底下的瓜子，过两天会发芽。
   瓜子发芽不要土，但一定要水，所以只有水嘴滴水的那一圈会长，干垫料上放多久都还是瓜子。
   苗值两颗瓜子：想要，就得自己叼一颗过去吐下，这才是“种”。换垫料日会把等的全收走，不能无限等下去。
   不写说明。第一天和每次换新垫料，那圈里都先埋好一颗，第三天去喝水时正好撞见；垫料颜色深一圈，看得出是湿的。
   挨着长的只活一棵（SPACE），地方又小，种不出一片田，也就没法靠它刷粮。
   （两天是为了好玩，真的大概要一周。） */
const wet = (x, z) => Math.hypot(x - World.damp.x, z - World.damp.z) < World.damp.r, SPACE = 4.5;
const sow = () => bury(-37.6 + rnd(-.8, .8), 4.9 + rnd(-.8, .8), rnd(1.8, 2.4)); // 埋在喝水站的位置旁边，不在脚底下
function growing() {
  for (const s of seeds) {
    if (s.zone !== 'cage') continue; const p = s.m.position, x = p.x - cx, z = p.z - cz, n = S.day - s.born; if (s.grow) { s.m.scale.setScalar(Math.min(1.12, .84 + .14 * (n - 2))); continue; }
    if (s.kind !== 'seed' || n < 2 || !wet(x, z) || seeds.some(o => o.grow && Math.hypot(o.m.position.x - p.x, o.m.position.z - p.z) < SPACE) || !s.bury && p.y - soil.height(x, z) > 1.7 || ITEMS.some(t => Math.abs(x - t.x) < t.hx + 1 && Math.abs(z - t.z) < t.hz + 1)) continue;
    World.scene.remove(s.m); Object.assign(s, { kind: 'sprout', grow: true, bury: false, air: false, quiet: true, m: Room.plant(Room.food('sprout', p.x, 0, p.z, false)) }); s.m.position.y = floorAt(s); s.m.scale.setScalar(.84); s.ry = s.m.rotation.y;
  }
}
function spit() {
  if (!S.cheeks || S.den || S.daze || S.fling || S.mode !== 'play' || S.wheel || S.squeeze || S.climb || S.hang || own.st === 'ride') return;
  const kind = S.bag.pop(); drawSeeds(); A.pop(); Hamster.bump(1.6); let x = P.x - Math.sin(F()) * 5, z = P.z - Math.cos(F()) * 5;
  if (S.zone === 'cage') { x = clamp(x, cx - 48, cx + 48); z = clamp(z, cz - 24, cz + 24); } const s = addFood(kind, x, P.y - 1, z, 6); s.wait = 1.2; if (S.walk && S.walk.got) S.walk.got = 0;
}
// 外面的吃的在哪。越高越远越值钱；书桌和床头每天都有新的，地上的随机换位置
const SPOTS = [['cookie', -152, 88, 40, 1], ['almond', -128.6, 77, 132.6, 1], ['almond', -127, 77, 135.4, 1], ['cheese', 53, 51, -131, 1], ['berry', -146, 80, 98, 1], ['almond', -12, 17, 106, 1], 
  ['almond', 150, 2, -104], ['berry', 96, 2, 14], ['peanut', 49.5, 2, 15], ['seed', 22, 2, -38], ['berry', -90, 22, 42], ['peanut', -150, 2, 108], ['seed', -166, 24, -20], ['berry', -170, 24, -9], ['seed', -163, 24, -9], ['worm', 104, 3, 82], ['worm', 118, 3, 101], ['worm', 86, 60, -52], ['peanut', 6, 3, -105], ['seed', -30, 3, -36], ['peanut', 56, 2, 92]];
function restock() {
  for (const s of [...seeds]) if (s.zone === 'room') { World.scene.remove(s.m); seeds.splice(seeds.indexOf(s), 1); }
  for (const [k, x, y, z, always] of SPOTS) if (always || Math.random() < .62) addFood(k, x, y, z).quiet = true; S.tissue = 3; Room.tissue(3);
}

// ---------- 碎屑 ----------
const chip = Litter.chip.clone().scale(.8, .8, .8), dust = [...Array(36)].map(() => { const m = new T.Mesh(chip, World.M.curl); m.visible = false; World.scene.add(m); return { m, v: new T.Vector3(), l: 0 }; });
function puff(x, y, z, n, mat, f = 9) { for (const d of dust) { if (d.l > 0) continue; if (n-- <= 0) break; d.l = rnd(.3, .7); d.m.material = mat; d.m.visible = true; d.m.position.set(x, y, z); d.v.set(rnd(-f, f), rnd(2, f * 1.6), rnd(-f, f)); } }

// ---------- 主人 ----------
const own = S.own, { person, head, hand, hand2, torch, beam, sleeper, lid } = World;
/* 他睡得多沉，分三档。玩家看不到 S.wake，只能从动静里听出来：
   0 熟睡：呼噜又长又匀，能盖住你 2.6 秒。
   1 浅了：先哼一声，呼噜断掉；之后又短又碎，间隔也不准，只盖得住 2 秒。
   2 快醒：呼噜没了，他翻个身。配乐跟着憋一口气，视野边缘暗下来，听得见自己的心跳。
   安静下来会按原路退回去，听见呼噜再响就是没事了。
   进一档的线比退一档的高，不然会在边上来回抖。第 2 档离睁眼留了两三秒，够停下来，不够再跑一段 */
const UP = [26, 58], DOWN = [16, 46]; let zz = 0, snT = 1, snA = 9, snL = 2.6, tense = 0, turnTo = -.5, turnK = -.5, turnA = 9;
const under = () => own.st === 'sleep' && zz < 2 && snA < snL; // 呼噜正响着，小动静盖得住
const setOwn = st => { own.st = st; own.t = 0; own.f = {}; if (st === 'sleep') { zz = S.wake > DOWN[0] ? 1 : 0; snT = 1.2; snA = 9; } };
function doze(dt) {
  S.wake = Math.max(0, S.wake - dt * 4.5); snA += dt; let z = zz; while (z < 2 && S.wake > UP[z]) z++; while (z > 0 && S.wake < DOWN[z - 1]) z--;
  if (z > zz) { snA = 9; if (z === 2) { hear('him', .9, A.turn); A.hold(); turnTo = -turnTo; turnA = 0; snT = 1.5; once('z2', '呼噜停了……先别动。', 4); } else { hear('him', .7, A.snort); snT = 1.9; if (sayT <= 0) once('z1', '他哼了一声。呼噜乱了。', 4); } }
  else if (z < zz && z === 1) { hear('him', .45, A.smack); snT = 1.4; if (sayT <= 0) once('z3', '呼噜又响了。', 3.5); }
  zz = z; if ((snT -= dt) > 0) return;
  if (z === 2) { snT = 1.3; hear('him', 0, A.huff); return; }
  snA = 0; snL = z ? 2 : 2.6; snT = z ? rnd(3, 5) : 4.3; if (z) { hear('him', .45, A.snooze); later(640, () => own.st === 'sleep' && zz === 1 && Sense.hear(SRC.him, .3)); } else hear('him', .9, () => A.snore(1));
  if (S.zone === 'room' && sayT <= 0) once('ear', '停下来，竖起耳朵听。', 5);
}
const at = (k, t) => own.t >= t && !own.f[k] && (own.f[k] = true); // 每个状态里的一次性事件
const ez = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// 离床越近、塞得越满、越紧张，同样的动静越响
const nearK = () => S.zone === 'room' ? clamp(1.65 - Math.hypot(P.x - 118, P.z + 118) / 230, .8, 1.6) * (1 + S.cheeks * .05) * (S.stress > .65 ? 1.25 : 1) : 1;
function noise(rate, dt) { rate *= nearK(); if (S.phase === 'night' && own.st === 'sleep') { S.wake = Math.min(100, S.wake + rate * dt); if (S.wake >= 100) rouse(); } }
function rouse(phone) { if (own.st !== 'sleep') return; setOwn('warn'); own.phone = phone; S.stress = Math.min(1, S.stress + .12); if (phone) { hear('phone', 1, A.buzz); Room.phone(true); setTimeout(() => Room.phone(false), 5000); } hear('him', .85, A.rustle); S.wake = 100; say(S.zone === 'cage' ? high() || S.drag ? '他要醒了！快下去装乖！' : '他要醒了！别动！' : phone ? '手机响了……他醒了！快躲起来！' : '吵醒他了！快躲起来！', 3); }
// 听觉：声源的位置。loud 决定声波走多远、弧线多亮；0 = 只分左右，不画
const SRC = { him: [118, 62, -112], home: [cx - 43, B + 9, cz + 1], wheel: [cx - 30, B + 14, cz - 13], phone: [41, 50, -147], win: [-150, 130, -98] };
let stepT = 0, dripT = 4, wheelT = 0;
function hear(k, loud, fn, at) { if (at) SRC[k] = at; A.from(k, fn, !loud); if (loud) { Sense.hear(SRC[k], loud); if (SRC[k] && k !== 'me') P.heard = { x: SRC[k][0], z: SRC[k][2], v: Math.min(1, .4 + loud), t: 1.6 }; } } // P.heard：耳朵和头会转向最近一次响动
function listen(dt) { // 停下来才听得清；跑起来只剩自己的脚步声
  const busy = P.speed > 24 ? 0 : P.speed > 1.5 ? .35 : S.hang || S.climb || S.drag || P.dig > .1 ? .2 : P.h > 6 ? 1 : .85; P.ear = lerp(P.ear ?? .5, busy, Math.min(1, dt * (busy > (P.ear ?? .5) ? 1.6 : 5)));
  const yaw = third() ? P.yaw : cam.rotation.y; for (const k in SRC) { const q = SRC[k], dx = q[0] - P.x, dz = q[2] - P.z, d = Math.hypot(dx, dz), a = yaw - Math.atan2(-dx, -dz); A.place(k, Math.sin(a) * .85 * Math.min(1, d / 25), (.5 + .7 * P.ear) / (1 + d / 260), Math.cos(a) < 0 ? 5200 + 5000 * (1 + Math.cos(a)) : 12000); }
  if (S.mode !== 'play') return;
  if (S.zone === 'room' && S.phase === 'night' && (dripT -= dt) < 0) { dripT = rnd(5, 7.5); hear('home', .42, A.drip); }
  if (S.zone === 'cage' && (dripT -= dt) < 0) { dripT = rnd(5, 8); World.drip(); if (Math.hypot(P.x - SRC.home[0], P.z - SRC.home[2]) < 20) later(1150, () => S.zone === 'cage' && hear('home', 0, A.drip)); } // 看见水嘴在滴，才知道那圈为什么是湿的。走近了才听得到，不然一直滴答很烦
  const come = own.st === 'warn' && S.zone === 'cage' && own.t > .7 ? own.t / 2.6 : coming()?.k ?? -1; // 脚步声和人是一起来的
  if (come >= 0 && (stepT -= dt) < 0) { stepT = .5; const k = clamp(come, 0, 1), far = S.phase === 'night' ? [118, -112] : [120, 60]; hear('he', .5 + k * .4, A.foot, [lerp(far[0], cx + 4, k), 6, lerp(far[1], cz + 52, k)]); } else if (come < 0) stepT = 0;
}
// 手电照哪里，看你在哪一层弄出的动静：地板、书桌、床
const flat = (y, pts) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, y, z)));
const sweeps = { floor: flat(0, [[-140, -50], [-50, -70], [-30, -120], [10, -90], [40, -30], [-60, 10], [0, 50], [20, 110], [80, 70], [130, 80], [140, 130], [80, 135], [10, 140], [-60, 90]]), desk: flat(76, [[-122, 34], [-150, 50], [-130, 80], [-152, 104], [-124, 132], [-156, 138], [-130, 100], [-126, 40]]), bed: flat(52, [[52, -146], [54, -130], [80, -118], [90, -66], [80, -24], [98, 8], [84, 16], [88, -40]]) };
const level = () => P.f > 60 && P.x < -110 ? 'desk' : P.f > 42 && P.x > 34 ? 'bed' : 'floor';
// 散步：手心托着你，从书桌飞到床头柜，再放到地毯上。LOOK 只是轻轻带一下视线，玩家一动鼠标就让开
const RIDE = new T.CatmullRomCurve3([[cx + 25, 25, cz + 3], [cx + 25, 62, cz + 3], [-66, 92, -52], [-94, 97, 10], [-98, 98, 74], [-40, 92, 78], [8, 80, -30], [16, 76, -92], [0, 40, -56], [-8, 5, -20]].map(q => new T.Vector3(...q)));
const LOOK = [[0, -40, 80, -60], [.2, -152, 82, 40], [.38, -150, 78, 84], [.56, 54, 46, -131], [.82, 54, 46, -131], [.92, -8, 56, 26]], stand = { x: 0, y: 0, z: 0 };
const canWalk = () => S.trust >= 1 && !S.walkedDay;
/* 他的姿势都在这一段里定：胯在哪、弯多少、手碰哪。骨头和关节的规矩在 body.js，这里不用管会不会拧。
   KP：喂食时跪在活门正前面；活门整个翻平在笼顶上，他才俯得下身子。 */
const PO = person.POSE, KP = { x: cx + 13, z: cz + 39, ry: Math.PI }, LID = 2.95, DOOR_P = { x: 118, z: 66 }, hq = person.hq, dirV = (x, y, z) => new T.Vector3(x, y, z);
const kneelIn = k => person.mix(PO.stand({ ...KP, z: cz + 64 }), PO.kneel(KP), ez(k)); // 0 站在笼子前，1 跪好
const bowAt = x => PO.kneel({ x, z: cz + 97, ry: Math.PI, hy: 20, p0: 1.08, p1: 1.36, lap: 0, floor: 1, fl: [dirV(-16, 2.6, 41), dirV(16, 2.6, 41)] }); // 跪趴着，脸凑到玻璃跟前
const putHand = (h, x, y, z, f, n, c) => { h.position.set(x, y, z); h.quaternion.copy(hq(f, n)); if (c != null) h.curl(c); };
// 双手捧成一个窝：两只手的小指贴着，拇指在外侧高一点。o：离手心多远；ph：人朝哪边
function cup(x, y, z, ph, w = 4.8, tw = .5) { // tw：指尖往中间收。两手平行伸着，从背后看像一双脚丫
  const s = Math.sin(ph), c = Math.cos(ph); [hand, hand2].forEach((h, i) => { const o = i ? -w : w; h.position.set(x + c * o + s * 1.5, y, z - s * o + c * 1.5); h.rotation.set(-1.5, Math.PI + ph + (i ? -tw : tw), 0); h.rotateY(i ? -.34 : .34); }); }
/* 他要凑到你身边时站哪儿：地上得是空的，尽量在 pref 那个方向。以前是直接站过去，会站进床和墙里。 */
function spotBy(x, z, pref, D) {
  let b = null, bc = 1e9; for (const d of [D, D + 9, D + 20]) for (let i = 0; i < 16; i++) { const a = pref + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 16, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, hit = (q, w) => Room.peak(x + Math.sin(a) * d * q + Math.cos(a) * w, z + Math.cos(a) * d * q - Math.sin(a) * w, 40) > 9; let c = Math.ceil(i / 2) * .22 + (d - D) * .03; if (px < -172 || px > 172 || pz < -142 || pz > 150) c += 9; [0, -11, 11].forEach(w => { if (hit(1, w)) c += 2.2; }); if (hit(1.35, 0)) c += .8; if (P.f < 12 && hit(.6, 0)) c += .8; if (c < bc) { bc = c; b = { x: px, z: pz, ry: a + Math.PI }; } } return b;
}
const pickUp = (x, z, f, pref) => f < 18 ? PO.kneel({ ...spotBy(x, z, pref, 43), hy: 21, p0: .35, p1: .55 }) : PO.stand({ ...spotBy(x, z, pref, 38), hy: clamp(33 + f * .38, 40, 55.8), p0: .15, p1: .3, m0: .8 }); // 地上的东西跪着够，桌上、床上的站着够
// 白天他要过来：脚步声响的那两秒里，人真的从门那边走过来。k 0–1；to 走到哪
function coming() {
  if (S.zone !== 'cage' || S.phase !== 'day' || own.st !== 'away') return null; let b = null; for (const [t, to] of [[S.visitedDay ? 0 : S.visitAt, { x: KP.x, z: cz + 64 }], [S.peekAt, { x: peekX(), z: cz + 106 }], [S.showAt, { x: cx + 12, z: cz + 72 }]]) if (t && t > S.t && t - S.t < 2.5 && (!b || t < b.t)) b = { t, k: 1 - (t - S.t) / 2.5, to, bag: t === S.showAt }; return b;
}
const peekX = () => clamp(P.x, cx - 34, cx + 34), stride = (k, a, b) => { const x = lerp(a.x, b.x, k), z = lerp(a.z, b.z, k), h = Math.atan2(b.x - a.x, b.z - a.z); return { x, z, h }; };
const bagUp = () => { const q = person.J.palm[0], w = hand.w; Room.nuts.show(q.x, q.y - 17, q.z - 4 * w, calm ? 0 : Math.sin(own.t * 7) * .05 * clamp(2.4 - own.t, 0, 1) * w); }; // 袋子一直拎在他手里
// 做完事：先站起来，再走开
function leave() { own.bye = { p: person.now, t: 0, bag: own.st === 'show' }; person.reach(0, 0); setOwn('away'); }
function away(dt) {
  const c = coming(); if (c) { own.bye = null; const q = stride(c.k, DOOR_P, c.to), e = ez((c.k - .72) / .28); person.visible = true; person.set({ ...PO.stand({ x: q.x, z: q.z, ry: q.h + angle(Math.PI - q.h) * e }), walk: true }); person.reach(0, 0); person.look(cx, 24, cz); head.setLids(.85); if (c.bag) { hand.curl(1.05); person.solve(dt); bagUp(); return; } }
  else if (own.bye) { const b = own.bye; b.t += dt; const up = ez(b.t / .6), a = { x: b.p.x, z: Math.max(b.p.z, cz + 62) }, q = stride(lerp(ez((b.t - .45) / 2.6), clamp((b.t - .45) / 2.6, 0, 1), .5), a, DOOR_P); person.visible = true; person.set({ ...person.mix(b.p, PO.stand({ x: q.x, z: q.z, ry: Math.PI + angle(q.h - Math.PI) * ez((b.t - .35) / .5) }), up), walk: b.t > .6 }); person.look(null); if (b.bag) { person.solve(dt); bagUp(); } if (b.t > 2.9) { own.bye = null; person.hide(); if (b.bag) Room.nuts.back(); } else if (b.bag) return; }
  else if (person.visible) person.hide();
  if (person.visible) person.solve(dt);
}
// 喂食：他只看碗空没空，不看是谁搬走的
const inBowl = () => seeds.filter(s => s.zone === 'cage' && !s.bury && Math.hypot(s.m.position.x - cx - 36, s.m.position.z - cz - 17) < 4.6);
function feed() {
  if (inBowl().length) return say(S.fed ? '碗里还有，他就没再加。' : '碗里还剩着饲料，他就没加新的。', 4.5); if (S.fed >= 2) return say('碗空了。可他今天不加了。', 4);
  ['pellet', 'seed', 'pellet', 'seed', 'pellet', 'seed'].forEach((k, i) => { const a = i * 1.05, e = k === 'seed' ? 1.3 : 2.5, h = 7.7 + i * 1.5, t = (Math.sqrt(16 + 180 * h) - 4) / 90; addFood(k, cx + 36 + Math.cos(a) * e - 11 * t, B + 1.3 + h, cz + 17 + Math.sin(a) * e - 7 * t, -4, 11, 7); }); // 瓜子落在中间，饲料散在边上
  S.fed++; if (S.fed > 1) say('碗空了，他以为我全吃了，又添了一份。', 5); else once('seeds', '瓜子！塞进腮帮子带走。');
}
function owner(dt) {
  own.t += dt; const t = own.t; World.flash.visible = own.st === 'sweep'; person.reach(0, 0);
  if (own.st === 'visit') { // 白天喂食：手从活门伸进来，等你蹭
    const down = own.leave ? ez((t - own.leave) / 1) : 0; person.visible = true; person.set(kneelIn(t / .85)); person.look(P.x, P.y, P.z); head.setLids(.78, own.pat || own.palm);
    lid.rotation.z = LID * Math.min(ez((t - .75) / .55), 1 - ez((t - (own.leave || 1e9) - .7) / .5));
    const low = ez((t - 3.6) / .9), px = lerp(28, 25, low), pz = lerp(7, 5, low), ov = ez((t - .55) / .75), dn = ez((t - 1.35) / 1.05); let hy = lerp(58, 31, dn) - low * 5.5, hx = cx + px, hz = cz + pz; // 先抬过笼顶，再从活门往下
    if (own.pat) { const k = Math.sin(Math.min(1, (t - own.pat) / 2.2) * Math.PI); hx = lerp(hx, P.x - Math.sin(F()) * 6, k); hz = lerp(hz, P.z - Math.cos(F()) * 6, k); hy = lerp(hy, P.f + 12.4 + Math.sin(t * 9) * .7, k); P.bump = -k * (.7 + Math.sin(t * 9) * .25); }
    let rx = own.pat ? 0 : lerp(1.15, .25, dn), ry = own.pat ? F() : lerp(.7, .2, low), cu = t < 2.7 ? .85 : own.pat ? .25 : .35;
    if (own.palm) { // 手心朝上，指尖伸向你。手腕永远在远离你的一侧，也不会穿过木屋
      if (own.pry == null) { const dx = P.x - cx - 25, dz = P.z - cz - 8; own.pry = Math.atan2(dz > Math.abs(dx) ? Math.sign(dx || -1) : dx, Math.min(0, dz)); }
      const k = ez((t - own.palm) / .7); hx = lerp(hx, cx + 25 - Math.sin(own.pry) * 8, k); hz = lerp(hz, cz + 8 - Math.cos(own.pry) * 8, k); hy = lerp(hy, B + 4.5, k); rx = lerp(rx, -1.2, k); ry += angle(own.pry - ry) * k; cu = lerp(cu, .3, k);
    }
    if (own.leave) hy = lerp(hy, 60, ez((t - own.leave) / .55));
    hand.position.set(hx, hy, hz); hand.rotation.set(rx, ry, 0); hand.curl(cu); person.reach(ov * (1 - (own.leave ? ez((t - own.leave - .45) / .6) : 0)));
    if (at('see', .7)) { S.stress = Math.min(1, S.stress + .08); once('hand', '那只大手又来了。'); } if (at('tense', 4.4) && S.stress > .65) say('太紧张了，这样会咬到他。先去跑两圈，或者打个滚。', 5);
    if (at('drop', 2.75)) feed();
    if (own.pat && !own.gave && t - own.pat > 2.2) { own.gave = true; P.bump = 0; const again = S.patDay; S.patDay = true; if (!again) { addSeed(cx + 25, B + 4, cz + 10, 0); S.trust = Math.min(5, S.trust + 1); } /* 一天只涨一次，叫他来多少趟都一样 */ S.stress = Math.max(0, S.stress - .2); if (canWalk()) own.palm = t + 1.2; if (S.guard) { S.guard = false; Room.guard.visible = false; say('他把天窗上那本书拿走了。', 4.5); } else say(S.pats === 1 ? '……还挺舒服的。' : again ? '又让他摸了一次。' : '今天也勉强让他摸了。'); }
    if (own.palm && at('palm', own.palm + .9)) say('他把手心摊开了。要带我出去？', 5);
    if (!own.leave && !(own.pat && !own.gave) && (own.palm ? t > own.palm + 14 : own.gave || t > 24)) own.leave = t + .5;
    if (own.leave && t > own.leave + 1.3) { lid.rotation.z = 0; A.snap(); leave(); own.pat = own.gave = own.leave = own.palm = 0; own.pry = null; if (S.day === 1) { S.nestHint = 12; setTimeout(() => S.phase === 'day' && S.mode === 'play' && say('天窗……他每次都不扣。', 5), 900); } }
  } else if (own.st === 'swap') { // 换垫料：木屋被整个端起来，窝一下子露在外面。只抬到笼顶下面，剩下的留给黑屏
    person.visible = true; person.set(kneelIn(t / .85)); person.look(cx + 26, 30, cz - 6); head.setLids(.8); lid.rotation.z = LID * ez((t - .75) / .55);
    const ov = ez((t - .55) / .75), dn = ez((t - 1.35) / 1.1), lf = ez((t - 2.9) / 1.9) * 9.4 + (t > 2.9 && !calm ? Math.sin(t * 13) * .12 * ez((t - 2.9) / .4) : 0);
    hand.position.set(cx + 26, lerp(62, 39.4, dn) + lf, cz - 1.5); hand.rotation.set(lerp(1.15, -.12, dn), 0, 0); hand.curl(lerp(.15, .62, ez((t - 2.3) / .5))); person.reach(ov);
    World.raise(lf); P.lift = S.zone === 'cage' && P.f > ROOF - 1 ? lf : 0; if (t > 2.6 && !third() && inNest()) P.pitch = lerp(P.pitch, .5, Math.min(1, dt * 1.8));
    if (at('bagN', .2)) A.rustle(); if (at('bagN2', .8)) A.rustle(); if (at('gripN', 2.5)) { A.bonk(); if (!calm) P.shake = .12; } if (at('liftN', 3)) { A.creak(true); S.stress = Math.min(1, S.stress + .1); say(P.lift || P.f > ROOF - 1 ? '等等，我还在上面——' : inNest() ? '屋顶……飞走了。' : '他把我的房子端走了。', 3); }
    if (at('goneN', 4.9)) { const bad = S.stash.filter(k => ROT.includes(k)), rest = S.stash.length - bad.length; blink('换垫料日', [bad.length ? tr('窝里的{0}放不住，被扔掉了。', names(bad)) : '', tr(rest ? bad.length ? '别的他一颗没动。' : '窝里的干粮他一颗没动。' : '旧木屑整箱倒掉，铺上了新的。')].filter(Boolean).join('\n'), () => { person.hide(); lid.rotation.z = 0; A.snap(); freshBed(); }, 4200); }
  } else if (own.st === 'peer') { // 天亮了，桶口探进来一张脸：跪在桶边，一只手扶着桶沿
    const q = Room.pail, k = ez((t - .7) / 1.1), nod = calm ? 0 : Math.sin(t * 2.2) * .02; person.visible = true; person.set(PO.kneel({ x: q.x, z: q.z + lerp(66, 54, k), ry: Math.PI, hy: lerp(24, 29, k), p0: .72 * k, p1: .06 + .92 * k + nod })); person.look(P.x, P.y, P.z); head.setLids(.62 + Math.sin(t * 3) * .05);
    P.speed = 0; P.h = lerp(P.h, EYE, Math.min(1, dt * 6)); P.y = P.f + P.h; if (!third() && t < 1.2) P.pitch = lerp(P.pitch, 1.1, Math.min(1, dt * 3)); if (at('p1', 1.9)) say('……他在笑。', 2.6);
    const d = ez((t - 3.1) / .8), u = Math.max(0, t - 4.1), ov = ez((t - 2.7) / .6); putHand(hand2, q.x - 11.5, 25, q.z + 5, dirV(.62, -.3, -.7), dirV(.3, -1, .1), .5); person.reach(ov, ez((t - .8) / .9)); hand.rotation.set(0, Math.PI, 0); hand.position.set(P.x + 1, P.y + lerp(38, 13, d) + u * u * 26, P.z + 4.5); hand.curl(clamp((t - 3.7) * 3, 0, .8)); P.lift = u * u * 26; if (at('p2', 3)) A.whoosh();
    if (at('p3', 4.85)) fished();
  } else if (own.st === 'peek') { // 养宠物的人都会干的事：敲玻璃、开闪光灯。躲在窝里他就没劲了
    own.px = own.px ?? peekX(); const x = own.px, b = bowAt(x), kn = [1.3, 1.55, 1.8].reduce((s, q) => s + Math.max(0, 1 - Math.abs(t - q) / .1), 0); person.visible = true; person.set(person.mix(PO.stand({ x, z: cz + 106, ry: Math.PI }), b, ez(t / .85))); person.look(P.x, P.y + 2, P.z); head.setLids(.95); const safe = inNest();
    putHand(hand, x + 15, 25, cz + 37 - kn * 2.6, dirV(-.12, .1, -1), dirV(-.2, -1, 0), 1.05); person.reach(ez((t - .75) / .4) * (1 - ez((t - 2.2) / .5)));
    if (at('n1', 1.3) || at('n2', 1.55) || at('n3', 1.8)) { hear('he', .7, A.knock, [x, 20, cz + 32]); if (!calm) P.shake = .12; if (!safe) S.stress = Math.min(1, S.stress + .08); }
    if (at('n4', 1.7)) say(safe ? '他在敲玻璃。躲着就好。' : '咚咚咚！又在敲玻璃。');
    if (at('fl', 3.3) && !safe) { A.flash(); S.stress = Math.min(1, S.stress + .18); if (!calm) $('flash').animate([{ opacity: 0 }, { opacity: .85 }, { opacity: 0 }], 700); say('闪光灯！'); }
    if (t > 4.8) { own.px = null; leave(); }
  } else if (own.st === 'show') { // 咬破坚果袋的第二天：不骂，也不掉好感。举着破袋子看看你，夹上，拿走
    const d = ez(clamp((t - .7) / .8, 0, 1)) * ez(clamp((5.6 - t) / .7, 0, 1)); person.visible = true; person.set(person.mix(PO.stand({ x: cx + 12, z: cz + 72, ry: Math.PI }), PO.kneel({ x: cx + 12, z: cz + 72, ry: Math.PI, hy: 22, p0: .12, p1: .22 }), ez(t / .8))); person.look(P.x, P.y, P.z); head.setLids(t > 2.6 && t < 3.6 ? .6 : .8);
    putHand(hand, cx + 27, 43 + (calm ? 0 : Math.sin(t * 2.2) * .4), cz + 50, dirV(-.15, -.45, -1), dirV(-.25, -1, .3), 1.05); person.reach(d);
    if (at('b1', 1.1) || at('b2', 1.7)) hear('he', .5, A.rustle, [cx + 12, 22, cz + 34]); if (at('b3', 1.9)) say('他举着咬破的坚果袋，又看看我。', 4.5); if (at('b4', 3.4)) hear('he', .4, A.click, [cx + 12, 22, cz + 34]);
    person.solve(dt); bagUp(); if (t > 5.7) leave(); return;
  } else if (own.st === 'ride') {
    const k = clamp(t / 17, 0, 1), p = RIDE.getPoint(k), h = ez(t / 2.4), end = ez((t - 14) / 3); const o = own.on, u = ez(t / 1); P.x = lerp(o.x, p.x, u); P.z = lerp(o.z, p.z, u); P.f = lerp(o.f, p.y, u); P.vy = 0; P.speed = 0; P.h = lerp(P.h, EYE, dt * 4); P.y = P.f + P.h + (calm ? 0 : Math.sin(t * 4.2) * .35); P.bump = 0; S.stress = Math.max(0, S.stress - dt * .01);
    lid.rotation.z = LID * (1 - ez((t - 2.4) / 1)); person.visible = true;
    // 他面朝要带你去看的东西，把你捧在胸前；快落地时转回来，坐下
    const lk = LOOK.filter(q => q[0] <= k).pop(), bw = calm ? 0 : Math.sin(t * 4.2) * .35, near = 41; own.pv = lerp(t < .1 ? 0 : own.pv || 0, clamp(angle((t < 2.2 || k > .8 ? 0 : Math.atan2(P.x - lk[1], P.z - lk[3])) - own.ph) * (k > .8 ? 2 : 1.2), -1.5, 1.5), Math.min(1, dt * 3)); own.ph += own.pv * dt; /* 转身有起有收 */ const sp = Math.sin(own.ph), cp = Math.cos(own.ph);
    const st = PO.stand({ x: p.x + sp * near, z: p.z + cp * near, ry: Math.PI + own.ph }); person.set({ ...person.mix(person.mix(o.pose, st, h), PO.cross(Room.LAP), end), walk: t > 1.1 && end < .02 }); hand.curl(.2); hand2.curl(.2);
    cup(p.x, p.y - 1.9 + bw, p.z, own.ph); { const q = hand.quaternion.clone(), r = hand.position.clone(); hand.quaternion.copy(o.hq).slerp(q, h); hand.position.copy(o.hp).lerp(r, u); } person.reach(1, ez((t - .9) / 1.1)); // 左手等右手出了活门再托上来
    person.look(P.x, P.y, P.z); head.setLids(.72); if (at('sit', 16.4)) Room.sitter(true);
    const g = LOOK.filter(q => q[0] <= k).pop(), n = performance.now(); P.by += angle(Math.atan2(P.x - g[1], P.z - g[3]) - P.by) * Math.min(1, dt * 1.3); // 身体总是朝着他带你去看的东西；镜头想转就转，转过来能看见他的脸
     if (third()) { // 从背后看，托着的两只手像一双脚丫；从侧前方看，才看得见自己和他。鼠标一动就归玩家，不再抢回来
      if (!own.look) { P.yaw += angle(own.ph + 2.45 - P.yaw) * Math.min(1, dt * 2); P.pitch = lerp(P.pitch, .34, Math.min(1, dt * 2)); }
    } else if (n - (own.look || 0) > 900) { const dx = g[1] - P.x, dz = g[3] - P.z, e = Math.min(1, dt * 1.3); P.yaw += angle(Math.atan2(-dx, -dz) - P.yaw) * e; P.pitch = lerp(P.pitch, clamp(Math.atan2(g[2] - P.y, Math.hypot(dx, dz)) + .38, -.9, .6), e); } // 比目标略抬高一点：正中间那对小指挤在画面底下不好看，让它们出画面
    if (at('r1', 1.2)) say('起飞了——'); if (at('r2', 5)) say('书桌。书堆上那块，是威化饼干。', 4); if (at('r3', 11)) say('他睡觉的地方。旁边有奶酪。', 4);
    if (t > 17.2) { S.zone = 'room'; Track.begin(Math.hypot(P.x + 60, P.z + 117, 42)); P.f = 1; lastX = P.x; lastZ = P.z; drawSeeds(); setOwn('sit'); }
  } else if (own.st === 'sit') { // 他盘腿坐着看你。随便逛，只能带一样回去；爬到他腿上会更亲
    const k = ez(t / 1.4); person.visible = true; person.set(PO.cross({ ...Room.LAP, p1: .1 + .16 * clamp(1.3 - Math.hypot(P.x - Room.LAP.x, P.z - Room.LAP.z) / 60, 0, 1) })); person.look(P.x, P.y, P.z); head.setLids(.7 + Math.sin(t * .7) * .06); if (t < 1.5) { cup(-8, 3.1, -20, 0, lerp(4.8, 9, k)); person.reach(1 - k, 1 - k); } else person.reach(0, 0); // 把你放下，手收回腿上
    S.walk.t -= dt; if (at('s1', .8)) say('他让我自己走走。看好路，晚上再来。', 5); if (S.walk.t < 12 && at('s2', 0)) say('他打了个哈欠。快该回去了。');
    if (!S.walk.lap && P.f > 4.5 && Math.hypot(P.x + 8, P.z - 26) < 36) { S.walk.lap = true; S.trust = Math.min(5, S.trust + 1); S.stress = Math.max(0, S.stress - .25); A.purr(); own.gaze = t; say('腿上很暖和。他一动也不敢动。', 4.5); }
    if (own.gaze && t < own.gaze + 2.4 && performance.now() - own.look > 500) { const e = Math.min(1, dt * 2.2); P.yaw += angle(Math.atan2(P.x + 8, P.z - 26) - P.yaw) * e; P.pitch = lerp(P.pitch, .85, e); } // 爬上腿的那一刻，抬头看他一眼
    if (S.walk.t <= 0 || own.back) { own.back = false; leaveDen(true); S.daze = null; setOwn('fetch'); }
  } else if (own.st === 'fetch') {
    // 他挪到你跟前，两只手从两边兜过来。他总在靠房间中间的那一侧
    if (!own.f.to) { const d = Math.hypot(P.x, P.z), q = own.f.to = pickUp(P.x, P.z, P.f, d < 12 ? 0 : Math.atan2(-P.x, -P.z)); own.f.from = person.visible && person.now ? person.now : { ...q, x: q.x - Math.sin(q.ry) * 40, z: q.z - Math.cos(q.ry) * 40 }; own.f.d = Math.hypot(q.x - own.f.from.x, q.z - own.f.from.z); own.f.w = own.f.d > 45 ? clamp(own.f.d / 95, .7, 1.7) : 0; own.f.T = own.f.w ? own.f.w + 1.05 : 1; }
    const { from, to, w: wt, T } = own.f, g = ez((t - T + .25) / .6), w = ez((t - T + .5) / .55), ph = to.ry - Math.PI, s = Math.sin(ph), c = Math.cos(ph); person.visible = true; Room.sitter(false); let m = person.mix(from, to, ez(t / T));
    if (wt) { // 远：站起来 .6 秒，走过去，再蹲下 .5 秒。转身只在迈步的时候转
      const a = t - .5, k = clamp((ez(a / (wt + .1)) + a / (wt + .1)) / 2, 0, 1), hd = Math.atan2(to.x - from.x, to.z - from.z), ty = (p, q, e) => p + angle(q - p) * ez(e), at3 = { x: lerp(from.x, to.x, k), z: lerp(from.z, to.z, k), ry: ty(ty(from.ry, hd, a / .5), to.ry, (a - wt + .4) / .5) }, st = PO.stand(at3);
      m = { ...person.mix(person.mix({ ...from, ...at3 }, st, ez(t / .6)), { ...to, ...at3 }, ez((t - T + .55) / .55)), walk: a > 0 && a < wt + .1 }; }
    person.set(m); person.look(P.x, P.y, P.z); hand.curl(.28); hand2.curl(.28); // 远的话站起来走过去，近的话跪着挪
    cup(P.x + s * lerp(9, 0, g), P.f + lerp(9, 1.6, g), P.z + c * lerp(9, 0, g), ph, lerp(12, 5.4, g)); person.reach(w, w); if (!third()) P.yaw += angle(Math.atan2(-s, -c) - P.yaw) * Math.min(1, dt * 5); P.pitch = lerp(P.pitch, third() ? .25 : .5, dt * 4);
    if (at('end', own.f.T + .5)) blink('散步回来了', S.walk.got && S.cheeks ? tr('主人没发现你嘴里鼓着{0}。', names(S.bag)) : '路都记住了。', () => { reset(); S.walk = null; setOwn('away'); S.nestHint = 10; setTimeout(() => S.mode === 'play' && S.phase === 'day' && S.cheeks && say('回家了。把吃的吐进窝里。', 4.5), 1900); }, 3000);
  } else if (own.st === 'warn') {
    sleeper.rotation.z = Math.sin(t * 7) * .12;
    if (S.zone === 'cage' && t > .9) { const q = stride(clamp((t - .9) / 1.7, 0, 1), { x: 50, z: -58 }, { x: peekX(), z: cz + 106 }); sleeper.visible = false; person.visible = true; person.set({ ...PO.stand({ x: q.x, z: q.z, ry: q.h + angle(Math.PI - q.h) * ez((t - 2.1) / .5) }), walk: true }); person.look(cx, 24, cz); } // 摸黑走过来
    if (t > (S.zone === 'cage' ? 2.6 : 3.3) && !S.squeeze) { own.lit = 0; own.fool = false; own.miss = null; own.px = peekX(); setOwn(S.zone === 'cage' ? 'look' : 'sweep'); own.path = sweeps[level()]; hear('him', .5, A.click); sleeper.visible = false; }
  } else if (own.st === 'look') { // 凑到笼子前检查：只有站在高处或正拖着家具才算露馅，在笼里闲逛是正常仓鼠
    const x = own.px = own.px ?? peekX(); World.setLamp(Math.min(1, t * 6) * (t > 4.3 ? 1 - ez((t - 4.3) / .4) : 1)); person.visible = true; person.set(person.mix(PO.stand({ x, z: cz + 106, ry: Math.PI }), bowAt(x), ez(t / .8) * (1 - ez((t - 4) / .8)))); person.look(P.x, P.y + 2, P.z); head.setLids(t < 3.2 ? .5 + Math.sin(t * 1.7) * .08 : .2);
    if (t > .9 && t < 3.9 && (high() || S.squeeze || S.drag)) return caught('cage');
    if (at('ok', 3.4) && S.gap + S.bite > 0) { S.gap = S.bite = 0; own.f.ok2 = true; A.snap(); say('他把天窗按了回去。没扣。'); } else if (at('ok2', 3.41)) say(inNest() ? '呼……装睡成功。' : S.wheel ? '没事，我只是在跑轮。' : '他信了。');
    if (t > 4.8) { own.px = null; person.hide(); sleeper.visible = true; World.setLamp(0); S.wake = inNest() || S.wheel ? 0 : 35; setOwn('sleep'); }
  } else if (own.st === 'sweep') { // 坐起来用手电扫地板，路线固定，可以背、可以绕
    const k = clamp((t - .7) / 7.4, 0, 1), up = ez(t / .65) * (1 - ez((t - 8.4) / .5)); const p = own.path.getPoint(k); torch.target.position.copy(p); // 从躺着撑起来，靠着床头；身子跟着光转
    person.visible = true; person.set(PO.bed({ x: 122, z: lerp(-84, -124, up), ry: clamp(Math.atan2(p.x - 122, p.z + 124), -.95, .95) * .75 * up, hy: lerp(57.3, 58, up), p0: lerp(-1.35, -.1, up), p1: lerp(-1.5, .06, up) })); head.setLids(.55); World.aim(p); person.reach(ez((t - .25) / .4) * (1 - ez((t - 8.35) / .3)));
    person.look(p.x, p.y, p.z); const on = t > .6 && t < 8.3; torch.intensity = on ? 3.4 : 0; beam.visible = on; { const c = torch.shadow.camera; c.near = Math.max(4, torch.position.distanceTo(p) - 45); c.updateProjectionMatrix(); torch.shadow.needsUpdate = on; }
    beam.position.copy(torch.position); beam.lookAt(p); const d = torch.position.distanceTo(p); beam.scale.set(d * .2, d * .2, d);
    if (at('c1', .6) || at('c2', 8.3)) hear('him', .6, A.click);
    if (on && Math.abs(p.y - P.f) < 26 && Math.hypot(p.x - P.x, p.z - P.z) < d * .19 + 1.5) {
      // 趴平：软的地方不动，他当你是一团毛；硬地板上只骗得过光的边缘；一动就露馅
      if (!hidden()) { own.lit = (own.lit || 0) + dt; if (own.lit > (P.flat < .7 ? 0 : P.speed > 1.2 ? .12 : onSoft() ? 99 : .32)) return caught('room'); own.fool = true; }
      else own.miss = S.den ? S.den.d.name : 'shade';
      if (at('phew', 0)) S.stress = Math.min(1, S.stress + (S.den ? .03 : .08));
    } else if (own.miss) { const k = own.miss; own.miss = null; if (own.t < 8.3) once('miss' + (k === 'shade' ? k : ''), k === 'shade' ? '光被挡住了。躲在影子里，他就看不见。' : '光从外面扫过去了。他没发现。', 5); } else if (own.fool) { own.fool = false; once('fool', onSoft() ? '光从背上扫过去了。他以为是团毛。' : '差一点。地板上太显眼了，得趴在软的上面。', 5); }
    if (t > 8.9) { person.hide(); sleeper.visible = true; S.wake = 25; setOwn('sleep'); S.buzz = rnd(50, 75); say('……又睡着了。'); }
  } else if (own.st === 'grab') { // 灯亮了，他整个人就在你面前，手从上面伸下来
    if (!own.f.to) { const cage = own.kind === 'cage' || S.zone === 'cage'; own.f.to = cage ? PO.kneel({ ...KP, x: clamp(P.x - 11, cx - 44, cx + 44) }) : pickUp(P.x, P.z, P.f, F() + Math.PI); const g = own.f.to; own.f.from = person.visible && person.now && Math.hypot(person.now.x - g.x, person.now.z - g.z) < 90 && own.kind === 'cage' ? person.now : { ...g, x: g.x - Math.sin(g.ry) * 34, z: g.z - Math.cos(g.ry) * 34 }; }
    const g = own.f.to, d = ez((t - .1) / .75), u = Math.max(0, t - 1.05); person.visible = true; person.set(person.mix(own.f.from, g, ez(t / .6))); person.look(P.x, P.y, P.z); head.setLids(.9);
    hand.rotation.set(0, g.ry, 0); hand.position.set(P.x - Math.sin(g.ry) * 5, P.y + lerp(34, 13, d) + u * u * 26, P.z - Math.cos(g.ry) * 5); person.reach(ez(t / .55));
    hand.curl(clamp((t - .7) * 3, 0, .8)); P.pitch = lerp(P.pitch, third() ? .12 : .75, Math.min(1, dt * 5)); P.lift = u * u * 26; if (at('w', .05)) A.whoosh();
    if (at('end', 1.75)) taken();
  } else { sleeper.rotation.z = 0; if (own.st === 'away') { away(dt); return; } if (person.visible) person.hide(); }
  if (person.visible) person.solve(dt);
}
function caught(kind) { if (own.st === 'grab') return; S.den = S.sip = S.daze = S.fling = null; P.wa = 0; S.wheel = false; S.roll = 0; S.squeeze = S.drag = S.climb = S.hang = S.ahead = null; $('squeeze').style.opacity = 0; setOwn('grab'); own.kind = kind; S.stress = Math.max(S.stress, .85); torch.intensity = 0; beam.visible = false; World.setLamp(1); say(kind === 'dawn' ? '天亮了——' : '啊。', 1.6); }
function taken() { // 放回最高的一件家具；在外面被抓，还会没收嘴里的粮、在天窗上压一本书。窝里的粮不动
  let back = ITEMS.filter(t => Math.hypot(t.x - t.x0, t.z - t.z0) > 3).sort((a, b) => b.h - a.h).slice(0, 1); const out = own.kind !== 'cage', lost = out ? names(S.bag) : '';
  for (let i = 0; i < 3; i++) for (const t of ITEMS) if (!back.includes(t) && back.some(o => Math.abs(o.x0 - t.x) < o.hx + t.hx && Math.abs(o.z0 - t.z) < o.hz + t.hz)) back.push(t); // 原位被别的家具占着，就一起归位
  if (out) { S.bag = []; S.trust = Math.max(0, S.trust - 1); S.guard = true; S.outN++; } S.caughtN++;
  const txt = [lost && tr('嘴里的{0}被没收了。', lost), back.length ? tr(out ? '他把{0}摆回了原位，又在天窗上压了一本书。' : '他把{0}摆回了原位。', Lang.list(back.map(t => tr(t.name)))) : tr(out ? '他在天窗上压了一本书。' : '他打着哈欠，把你放回窝里。')].filter(Boolean).join('\n');
  blink('被拎回来了', txt, () => { World.resetItems(back); startDay(S.day + 1, true); }, 3800);
}

// ---------- 水桶 ----------
/* 掉进去这一晚就没了，但它不是惩罚，是一个玩笑：
   不掉好感（他是在桶边笑，不是在生气），不怎么紧张，桶底那颗花生归你。所以每晚都可以去跳，只是比老老实实找粮亏得多。 */
const inPail = () => S.zone === 'room' && Room.pail.on && P.f < 8 && Math.hypot(P.x - Room.pail.x, P.z - Room.pail.z) < 9.4;
function pailed() {
  blink('天亮了', '', () => { const q = Room.pail; S.sip = S.daze = S.climb = S.hang = S.ahead = S.cloth = null; S.lay = false; P.x = lastX = q.x; P.z = lastZ = q.z - 4; P.f = 1.9; P.vy = 0; P.air = false; P.yaw = P.by = Math.PI; P.pitch = 1.12; P.pk = P.pe = 1; P.warp = true; /* 退到一边、脸朝着他那边，抬头正好是一张正着的脸 */ for (const s of [...seeds]) if (s.bait) { World.scene.remove(s.m); seeds.splice(seeds.indexOf(s), 1); } World.setNight(false); World.setLamp(0); World.setClock('07:20'); $('top').hidden = true; setOwn('peer'); }, 2300);
}
function fished() { // 捞出来
  const keep = S.baited && S.bag.includes('peanut'); if (keep) { S.bag.splice(S.bag.indexOf('peanut'), 1); S.stash.push('peanut'); } const lost = names(S.bag); S.bag = []; S.guard = true; S.caughtN++;
  blink('被捞出来了', [keep && tr('桶里那颗花生，他让你留着。'), lost && tr('嘴里的{0}被没收了。', lost), tr('天窗上压了一本书。')].filter(Boolean).join('\n'), () => { startDay(S.day + 1, 'pail'); }, 4000);
}

// ---------- 换垫料 ----------
/* 每四天一次，前一晚预告。这是笼子里的“大扫除”，管三件事：
   - 自己刨的坡、种的苗、走出来的味道全清零。安稳太久了，家也会变回陌生的地方。
   - 会坏的粮（奶酪、草莓干）扔掉，干的留下。所以奶酪虽然最值钱，但只适合最后冲刺，不适合早早囤着。
   - 换完撒一把新瓜子，又有东西可刨；没有自己的味道会紧张，刨一刨、把旧纸巾留着，就慢慢变回自己的窝。
   只在白天、只在他动手的那几秒定住你。扔了什么写在卡片上，不让玩家自己去数。 */
function freshBed() {
  S.stash = S.stash.filter(k => !ROT.includes(k)); for (const s of [...seeds]) if (s.zone === 'cage') { World.scene.remove(s.m); seeds.splice(seeds.indexOf(s), 1); }
  World.raise(0); World.flatten(); World.resetItems(); Track.clear(); reset(); setOwn('away'); S.visited = true; S.fed = 1;
  sow(); [[8, 18], [-4, 1], [-46, -11], [21, 21], [-12, -21], [44, -8], [-15, 21], [4, -10]].sort(() => Math.random() - .5).slice(0, 4).forEach(([x, z]) => bury(x + rnd(-1.5, 1.5), z + rnd(-1.5, 1.5), rnd(1.8, 2.8)));
  ['pellet', 'seed', 'pellet', 'seed', 'pellet', 'seed'].forEach((k, i) => addFood(k, cx + 36 + Math.cos(i * 1.05) * (k === 'seed' ? 1.3 : 2.5), B + 1.8, cz + 17 + Math.sin(i * 1.05) * (k === 'seed' ? 1.3 : 2.5)).quiet = true);
  const own1 = S.stash.includes('tissue'); S.stress = clamp(S.stress + (own1 ? .12 : .28), 0, 1); pile(); drawSeeds();
  later(1900, () => say(own1 ? '全是新木屑味。只有旧纸巾，还是自己的味道。' : '全是新木屑味。这是……谁家？', 5));
  later(11000, () => S.phase === 'day' && once('fresh', '新木屑里埋着瓜子。刨一刨，心也定下来了。', 5));
}

// ---------- 昼夜流程 ----------
function reset() { Room.nuts.back(); S.den = S.sip = S.daze = S.fling = null; S.rev = P.wa = 0; Sense.clear(); own.pat = own.gave = own.leave = 0; S.zone = 'cage'; S.wheel = false; S.squeeze = S.drag = S.climb = S.hang = S.ahead = null; S.roll = 0; P.air = false; P.vy = P.buf = 0; S.landed = false; S.cover = S.wake = S.gap = S.bite = 0; S.buzz = 99; own.palm = own.gaze = 0; own.pry = null; own.back = false; Room.sitter(false); own.bye = own.px = null; person.hide(); Room.screen(false); $('squeeze').style.opacity = 0; P.lift = P.bump = P.vy = P.cg = P.scr = P.cp = P.cr = 0; hold = 0; P.x = cx + 26; P.z = cz - 11; P.f = B; P.y = B + EYE; P.yaw = P.by = Math.PI / 2; P.pitch = 0; P.warp = true; P.py = P.f; S.lay = false; P.flat = 0; beam.visible = false; torch.intensity = 0; lid.rotation.z = 0; World.setLamp(0); World.doorLight.position.set(122, 7, 150); cam.fov = FOV(); cam.updateProjectionMatrix(); body.g.visible = true; }
const built = () => ITEMS.some(t => Math.hypot(t.x - t.x0, t.z - t.z0) > 3);
function startDay(n, caught) {
  S.day = n; S.phase = 'day'; S.t = 0; S.visitAt = n === 1 ? 7 : bedDay(n) ? 6 : 20; S.peekAt = n > 1 && n % 2 === 0 && !bedDay(n) ? 6 : 0; Room.pail.show(false); S.pailT = 0; S.nestHint = 0; S.visitedDay = S.walkedDay = S.patDay = false; S.calls = S.fed = 0; S.walk = null; S.haul = []; reset(); World.setNight(false); setOwn('away'); $('top').hidden = true; World.setClock('16:20'); Room.dish.visible = false;
  if (n === 1) { Track.clear(); World.flatten(); World.resetItems(); seeds.forEach(s => World.scene.remove(s.m)); seeds = []; Object.assign(S, { bag: [], stash: [], trust: 0, stress: .3, guard: false, trips: 0, caughtN: 0, outN: 0, pats: 0 }); seedIn(2, 3); seedIn(-14, -18); bury(8, 17, 2.4); sow(); bury(20, 20, 3); }
  else { growing(); S.stress = clamp((caught === 'pail' ? .5 : caught ? .82 : S.stress * .5 + .14) - Math.min(4, S.stash.filter(k => k === 'tissue').length) * .04, 0, 1); if (seeds.filter(s => s.bury || s.grow).length < 4) { bury(rnd(-14, 10), rnd(12, 22), rnd(2.2, 3.2)); if (!seeds.some(s => s.zone === 'cage' && (s.bury || s.grow) && wet(s.m.position.x - cx, s.m.position.z - cz))) sow(); else bury(rnd(-14, 10), rnd(-6, 2), rnd(2, 3)); } } // 纸巾铺窝，睡得更安稳
  if (n === 1) { S.nut = { p: 0, open: false, clip: false }; scent.far = 90; } S.showAt = 0; if (S.nut.open && !S.nut.clip) { S.nut.clip = true; S.showAt = 4.5; S.peekAt = 0; S.visitAt = Math.max(S.visitAt, 14); } Room.nuts.set(S.nut.p, S.nut.open, S.nut.clip); // 他发现了：举着袋子来看看你，然后夹上
  restock(); Room.guard.visible = S.guard; pile(); drawSeeds();
  later(1900, () => S.day === n && S.phase === 'day' && say(n === 1 ? '醒了。木屑味，很安全。' : bedDay(n) ? '塑料袋哗啦哗啦的……他拎着什么过来了。' : caught === 'pail' ? '明知道是圈套。可是真的很香。' : caught ? S.stress > .65 ? '心还在跳。先去跑两圈，或者打个滚。' : '他没全收走。' : S.peekAt ? '他好像在往这边看。' : '新的一天。继续装乖。', 4.5));
  if (worth(S.stash) >= GOAL) later(3600, full); // 桶里那颗花生也可能正好凑满
  if (n > 1) keepSave();
}
function startNight() {
  Track.fade(.62);
  S.phase = 'night'; S.night = 0; S.snore = 1; reset(); World.setNight(true); setOwn('sleep'); $('top').hidden = false; S.snack = S.trust >= 3; Room.dish.visible = S.snack; if (S.snack) addFood('cookie', -34, 4, -72).quiet = true;
  const trap = S.outN >= 2; S.baited = false; Room.pail.show(trap); if (trap) Object.assign(addFood('peanut', Room.pail.x, 4, Room.pail.z), { quiet: true, bait: true, far: 190 }); // 在外面被抓两次，他就开始想办法了
  setTimeout(() => S.mode === 'play' && say(bedDay(S.day + 1) ? S.stash.some(k => ROT.includes(k)) ? '明天换垫料。窝里的奶酪、草莓干，他都会扔掉。' : '明天换垫料。地里的东西，今晚都收回来。' : trap && !S.seen.has('trap') && S.seen.add('trap') ? '笼子前面多了一段台阶。有花生味，好浓。' : S.snack && once('snack', '他睡前在笼子外面放了块饼干。给我的？', 5.5) ? '他睡前在笼子外面放了块饼干。给我的？' : built() ? '他睡了。今晚去哪儿找吃的？' : '他睡了。出去找吃的，天亮前回窝。得先垫高，够到天窗。', 6), 2300);
}
// 纸巾不堆在粮里，撕成条铺进窝
const pile = () => { Room.pile(S.stash.filter(k => k !== 'tissue')); World.nest(S.stash.filter(k => k === 'tissue').length); };
function store() { // 吐进窝里才算数
  const l = S.bag; S.bag = []; S.haul.push(...l); S.stash.push(...l); drawSeeds(); pile(); l.forEach((_, i) => setTimeout(A.pop, i * 110)); const v = worth(S.stash); say(v >= GOAL ? '满了。这个冬天不怕了。' : (l.includes('tissue') ? tr('纸巾撕成条，铺上了。') + Lang.gap : '') + tr('窝里的粮：{0} / {1}', v, GOAL), 4.5); if (v >= GOAL) setTimeout(() => S.mode === 'play' && full(), 1800);
  else if (l.some(k => ROT.includes(k)) && !S.seen.has('rot')) setTimeout(() => S.mode === 'play' && once('rot', '奶酪和草莓干放不住。他换垫料的时候会扔掉。', 5), 4700); // 先说清楚，扔的时候才不冤
}
function endNight() { // 平安过完一天。不出笼也算
  if (S.bag.length) store(); if (worth(S.stash) >= GOAL) return; const v = worth(S.stash);
  blink(tr('第 {0} 天过完了', S.day), (S.haul.length ? tr('今天攒下{0}。', names(S.haul)) : tr('今天什么也没攒下。')) + '\n' + tr('窝里的粮：{0} / {1}', v, GOAL), () => startDay(S.day + 1), 4200);
}
// text 是函数：结局停在屏幕上时换语言，要能当场重写
function ending() { const [h, l] = S.ending(); $('endH').textContent = h; $('endP').textContent = l.filter(Boolean).map(t => tr(t)).join('\n'); }
function finale(text, scene) {
  S.mode = 'end'; S.ending = text; forget(); A.win(); document.body.classList.add('shut'); $('cardH').textContent = $('cardP').textContent = '';
  setTimeout(() => { document.exitPointerLock?.(); $('hud').hidden = true; body.g.visible = false; person.hide(); torch.intensity = 0; beam.visible = false; World.setLamp(0); $('fear').style.opacity = 0; scene(World.ham); ending(); $('end').hidden = false; document.body.classList.remove('shut'); $('again').focus(); }, 1300);
}
function full() { // 主结局
  finale(() => [tr('第 {0} 天\n过冬的粮攒够了', S.day), [S.trips ? tr('出门 {0} 趟，被抓 {1} 次。', S.trips, S.caughtN) : '一次也没出过笼子。日子也能这么过。', S.trust >= 3 ? '他又在笼边放了块饼干。\n粮已经够了。可那是饼干。' : S.trust ? '那只大手又伸进来了。\n今天让他多摸一会儿吧。' : '他还是不太敢把手伸进来。']], h => {
    World.setNight(false); World.flatten(); World.resetItems(); sleeper.visible = false; lid.rotation.z = 0; S.endK = 'full'; Room.dish.visible = false; const wide = innerWidth > innerHeight; S.stage = { x: cx + (wide ? 3 : 5), y: B + .9, z: cz + 20.6, yaw: Math.PI - .1, cheeks: .35 }; Room.heap(S.stash, cx + (wide ? 12.4 : 11.5), B - .3, cz + 20.4); cam.fov = wide ? 34 : 46; cam.updateProjectionMatrix(); });
}
function win() { // 隐藏结局：真的走了
  finale(() => [tr('第 {0} 夜\n真的走了', S.day), [S.bag.length ? tr('腮帮子里带着{0}。', names(S.bag)) : '什么也没带。', S.stash.length ? '窝里那堆粮，就留给他了。' : '', S.trust >= 2 ? '早上他会先看见空笼子，再看见地上的木屑。' : '']], h => {
    const wide = innerWidth > innerHeight; S.endK = 'door'; sleeper.visible = true; S.stage = { x: wide ? 109 : 122, y: 0, z: 138, yaw: wide ? .35 : 0, cheeks: S.cheeks / MAXC, rear: 1, busy: 1 }; World.doorLight.position.set(S.stage.x + 6, 13, 119); cam.fov = wide ? 42 : 62; cam.updateProjectionMatrix(); });
}

// ---------- 可互动的东西：同一时刻只提示一个 ----------
const near = (x, z, r) => { const dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz); return d < r && (d < 3 || (-Math.sin(F()) * -dx - Math.cos(F()) * -dz) / d > .1); };
const onSoil = () => S.zone === 'cage' && P.f - soil.height(P.x - cx, P.z - cz) < 1.2 && !inBox(L(...FIX.bath), P.x, P.z);
function nearItem() { let b = null, bd = 3.4; if (onSoil() && !inNest()) for (const t of ITEMS) { const dx = clamp(P.x - cx, t.x - t.hx, t.x + t.hx) - (P.x - cx), dz = clamp(P.z - cz, t.z - t.hz, t.z + t.hz) - (P.z - cz), d = Math.hypot(dx, dz); if (d < bd && (-Math.sin(F()) * dx - Math.cos(F()) * dz) > d * .35) { bd = d; b = t; } } return b; }
/* 什么时候要按键：走过去只会发生一件事的（钻、爬、上下跑轮、喝水、蹭手、回窝吐粮），走过去就行；
   要取舍的（吃的占腮帮子）、会出声的（顶天窗、拖家具）、回不了头的（睡觉、出门缝），才按 E */
const walkTo = (id, label) => ({ id, key: 'W', label: document.body.classList.contains('touch') ? tr('往前走，{0}', tr(label)) : label, off: true });
function find() { // 面前有爬得上去的东西，就在原有提示旁边加一条
  if (S.climb || S.daze || S.fling) return null; if (S.den) return BUSY.includes(own.st) || S.seen.has('denOut') ? null : { id: 'out', label: '往外走就出来', off: true }; // 自己出来过一次，就不再提示
  const den = S.zone === 'room' && !S.hang && !S.squeeze && !BUSY.includes(own.st) && denAt(); if (den && ['warn', 'sweep'].includes(own.st)) return den; // 他醒了的时候，能躲的地方排在吃的前面
  if ((own.st === 'warn' || own.st === 'sweep') && S.zone === 'room' && !hidden() && onSoft() && P.flat < .5 && !S.hang) return { id: 'lay', key: 'C', label: '趴平，装成一团毛', off: true };
  const a = find0(); if (den && (den.l < 8 || !(S.ahead || S.cloth))) return a && !a.extra ? { ...a, quiet: false, extra: den } : a || den; if (!(S.ahead || S.cloth) && !a) return cliff(); if (!(S.ahead || S.cloth) || S.drag || S.wheel || S.squeeze || S.hang || S.sip || S.roll > 0 || BUSY.includes(own.st) || a?.extra) return a;
  const c = walkTo('climb', S.ahead ? '爬上去' : '抓着往上爬'); return a ? { ...a, quiet: false, extra: c } : c;
}
const denAt = () => { let best = null, bd = 16; for (const d of Room.dens) d.ends.forEach((n, i) => { const p = d.cv.getPointAt(i), t = d.cv.getTangentAt(i).multiplyScalar(i ? -1 : 1), dx = p.x + t.x * 2 - P.x, dz = p.z + t.z * 2 - P.z, l = Math.hypot(dx, dz); if (l < bd && Math.abs(P.f - d.y) < 4.5 && (l < 2.5 || (-Math.sin(F()) * dx - Math.cos(F()) * dz) / l > .5)) { bd = l; best = { ...walkTo('den' + n + i, tr('钻进{0}', tr(n))), l }; bd = l; } }); return best; };
// 正对着口子往里走，就钻进去了；斜着路过、贴着边走不算
const denIn = (nx, nz) => { for (const d of Room.dens) for (let i = 0; i < d.ends.length; i++) { const p = d.cv.getPointAt(i), t = d.cv.getTangentAt(i).multiplyScalar(i ? -1 : 1), dx = p.x + t.x * 2 - P.x, dz = p.z + t.z * 2 - P.z, a = dx * t.x + dz * t.z; if (a > -3 && a < 6.5 && Math.abs(dx * t.z - dz * t.x) < 4.5 && Math.abs(P.f - d.y) < 4.5 && nx * t.x + nz * t.z > .72) return { d, i }; } return null; };
/* 躲进去：身子转过来，脸朝口子外面，像躲在箱子里往外看。
   往外走就出来。裤子是通的，往里走能从另一头钻出去。 */
function enterDen(d, i) { const L = d.L; S.den = { d, s: i ? L - d.inn : d.inn, i, t: 0, push: 0, x: P.x, z: P.z, f: P.f }; P.air = false; P.vy = P.buf = 0; S.ahead = S.cloth = null; A.cloth(); if (!calm) P.shake = .06;
  once('den' + d.name, d.name === '拖鞋' ? '躲在仓鼠拖鞋里。他分不清哪只是真的。' : d.name === '袜子' ? '刚好装得下一个我。' : '又黑又暖。光照不进来，还能往里走。', 5); }
function leaveDen(now) { const q = S.den; if (!q) return; const { d } = q, i = d.ends.length > 1 && q.s > d.L / 2 ? 1 : 0, p = d.cv.getPointAt(i), t = d.cv.getTangentAt(i).multiplyScalar(i ? 1 : -1); S.den = null; q.o = null; if (now) q.t = 1; else S.seen.add('denOut');
  P.x = p.x + t.x * 5; P.z = p.z + t.z * 5; P.f = Math.max(onRug() ? 1 : 0, Room.top(P.x, P.z, d.y + 1, 2)); P.vy = 0; lastX = P.x; lastZ = P.z; P.warp = false; A.cloth(); }
/* 喝水：凑到水嘴前，前爪捧住，一下一下地舔。朝着水嘴走就喝，一直往前就一直喝；松手喝完这两口，抹把脸；往别处走就停。
   水嘴高度是固定的，垫料可能被玩家刨低或堆高，所以身子抬多高要看脚下 */
function sipping(dt, m, vx) {
  const q = S.sip, k = Math.min(1, dt * 7), tp = third(); q.t += dt; P.speed = 0; P.x = lerp(P.x, cx - 38.05, k); P.z = lerp(P.z, cz + 1, k); P.f = lerp(P.f, ground(P.x, P.z, P.f + 2), k); P.h = lerp(P.h, EYE, k); P.y = P.f + P.h + (calm || q.t < .45 ? 0 : Math.sin(q.t * 40) * .035);
  if (tp) P.by += angle(Math.PI / 2 - P.by) * k; else { P.by = Math.PI / 2; if (q.t < .6) { P.yaw += angle(Math.PI / 2 - P.yaw) * k; P.pitch = lerp(P.pitch, .06, k); } }
  S.stress = Math.max(0, S.stress - dt * .035); if (q.t > .45 && (q.l -= dt) < 0) { q.l = .157; A.lick(); } if (q.t > .9 && (q.g -= dt) < 0) { q.g = 1.05; A.gulp(); World.glug(); once('drink', '咕噜。铁味的水。'); }
  const on = m > .3 && vx < -.3; if (m > .3 && !on && q.t > .4 || q.t > 1.9 && !on || own.st === 'visit' && own.palm) { S.sip = null; if (m < .3) Hamster.force('wash'); }
}
function denning(dt, vx, vz) {
  const q = S.den, d = q.d, k = ez(q.t / .5), two = d.ends.length > 1; q.t += dt; P.flat = lerp(P.flat, 0, Math.min(1, dt * 9)); S.lay = false; P.vy = 0;
  let t = d.cv.getTangentAt(q.s / d.L); const go = vx * t.x + vz * t.z, v = q.t > .5 && Math.abs(go) > .25 ? 13 * Math.sign(go) * (1 - S.cheeks * .045) : 0, lo = d.inn, hi = two ? d.L - d.inn : d.inn, s0 = q.s;
  q.s = clamp(q.s + v * dt, lo, hi); const out = v < 0 && q.s <= lo || v > 0 && two && q.s >= hi; q.push = out ? q.push + dt : 0; if (q.push > .12) return leaveDen();
  const real = Math.abs(q.s - s0) / dt, p = d.cv.getPointAt(q.s / d.L); t = d.cv.getTangentAt(q.s / d.L); const was = Math.floor(P.step / Math.PI); P.speed = lerp(P.speed, real, Math.min(1, dt * 12)); P.step += real * dt * .62; if (Math.floor(P.step / Math.PI) !== was && real > 3) A.step('cloth');
  P.x = lerp(q.x, p.x, k); P.z = lerp(q.z, p.z, k); P.f = lerp(q.f, d.y, k); P.h = lerp(P.h, 2.9, Math.min(1, dt * 7)); P.y = P.f + P.h;
  const s = q.i ? 1 : -1, face = Math.atan2(-t.x * s, -t.z * s); if (q.t < .75) { const e = Math.min(1, dt * 9); if (!third()) { P.yaw += angle(face - P.yaw) * e; P.pitch = lerp(P.pitch, 0, e); } }
  const by = real > 3 ? Math.atan2(-t.x * Math.sign(v), -t.z * Math.sign(v)) : face; if (real > 3) q.i = v > 0 ? 1 : 0; P.by += angle((third() ? by : P.yaw) - P.by) * Math.min(1, dt * 8);
}
// 布上的包跟着身体走；手电照上来的时候，布会透光
let lumpK = 0, glowK = 0, lumpD = null; const lv = new T.Vector3();
function lump(dt) {
  const q = S.den; if (q && q.d !== lumpD) { lumpD?.lumps.forEach(u => u.uLp.value.z = 0); lumpD = q.d; lumpK = 0; } if (!lumpD) return;
  lumpK = lerp(lumpK, q ? 1 : 0, Math.min(1, dt * (q ? 9 : 7))); let g = 0; if (q && own.st === 'sweep' && torch.intensity > 0) { const p = torch.target.position, d = torch.position.distanceTo(p); g = clamp(1.5 - Math.hypot(p.x - P.x, p.z - P.z) / (d * .19 + 4), 0, 1); } glowK = lerp(glowK, g, Math.min(1, dt * 12));
  const t = lumpD.cv.getTangentAt(clamp((q ? q.s : lumpD.s || 0) / lumpD.L, 0, 1)); if (q) lumpD.s = q.s; else if (lumpK < .01) lumpK = 0;
  if (q) { lv.set(P.x, 0, P.z); lumpD.o.worldToLocal(lv); lumpD.lx = lv.x; lumpD.lz = lv.z; } lv.copy(t).transformDirection(lumpD.o.matrixWorld.clone().invert());
  for (const u of lumpD.lumps) { u.uLp.value.set(lumpD.lx, lumpD.lz, lumpK, (lumpD.fat || 6.5) + (calm ? 0 : Math.sin(performance.now() / 260) * .08)); u.uLd.value.set(lv.x, lv.z).normalize(); u.uLg.value = glowK; u.uLs.value = lumpD.side || 3.7; }
}
function find0() {
  if (S.squeeze || S.hang || S.sip || S.roll > 0 || BUSY.includes(own.st)) return null;
  if (S.drag) return { id: 'drag', label: tr('拖着{0}', tr(S.drag.name)), drag: S.drag };
  if (S.wheel) return null;
  if (own.st === 'visit' && !own.pat && !own.leave && own.t > 4.3 && near(cx + 25, cz + 8, 13)) return S.stress > .65 ? { id: 'pat', label: '蹭蹭手指', hold: .5, fn: pat } : walkTo('pat', '蹭蹭手指'); // 太紧张会咬人，还会掉好感：不能因为走路蹭到就算，得自己按
  if (own.st === 'visit' && own.palm && !own.leave && own.t > own.palm + .7 && near(cx + 25, cz + 8, 14)) return walkTo('palm', '爬上手心');
  if (holdId === 'dig' && hold > 0) return { id: 'dig', label: '刨垫料', dig: true }; // 刨到一半不被别的提示打断
  let best = null, bd = 99; /* 碗里混着放：先挑瓜子，饲料排在后面 */ for (const s of seeds) { const p = s.m.position; if (s.zone !== S.zone || s.wait > 0 || s.bury || Math.abs(p.y - P.f) > 6) continue; const d = Math.hypot(p.x - P.x, p.z - P.z); const e = d + (s.kind === 'pellet' ? 4 : 0); if (e < bd && near(p.x, p.z, 9.5)) { bd = e; best = s; } }
  if (best && !(inPail() && S.cheeks + FOOD[best.kind].s > MAXC)) { const f = FOOD[best.kind]; if (S.walk?.got) return { id: 'one', label: '他看着呢，只能拿一样', off: true }; return S.cheeks + f.s <= MAXC ? { id: 'seed' + seeds.indexOf(best), label: best.kind === 'seed' ? '塞进腮帮子' : tr('塞进腮帮子：{0}', tr(f.n)), fn: () => take(best) } : { id: 'full' + best.kind, label: tr('腮帮子装不下{0}', tr(f.n)), off: true }; }
  const out = S.phase === 'night' && mouth(); if (atLid() || out) {
    if (S.phase === 'day') { once('loose', '一顶就动。白天不行，等他睡着。'); return { id: 'later', label: '等天黑再顶', off: true }; }
    const b = S.gap < 3 && { id: 'lid', label: S.gap ? '再顶开一点' : '顶开天窗', lift: true };
    const fit = S.gap > 0 && (S.cheeks <= cap() ? { id: 'go', key: 'W', label: out ? '钻回笼子' : '钻出去', off: true } : { id: 'spit', key: 'Q', label: '腮帮子卡住了，吐一样', off: true });
    return b ? { ...b, extra: fit } : fit;
  }
  if (inPail()) return S.pailT > 2.6 && own.st === 'sleep' ? { id: 'pail', label: '等天亮', hold: 1.2, fn: pailed } : null; // 先让它自己试着爬两下
  if (S.zone === 'room') {
    if (chewable()) return S.phase === 'day' ? { id: 'nutD', label: '他看着呢', off: true } : own.st === 'sleep' ? { id: 'nut', label: S.nut.p ? '接着咬' : '咬破袋子', nut: true } : null; // 他醒着就先躲，别咬
    if (S.tissue && P.f < 3 && near(Room.TB.x, Room.TB.z + 8, 7)) return S.walk?.got ? { id: 'one', label: '他看着呢，只能拿一样', off: true } : S.cheeks < MAXC ? { id: 'tis', label: '抽一张纸巾', hold: .9, fn: () => { Room.tissue(--S.tissue); if (S.walk) S.walk.got = 1; S.bag.push('tissue'); drawSeeds(); A.cloth(); noise(8, 1); once('tissue', '软的。铺在窝里，睡得更踏实。'); } } : { id: 'full', label: '腮帮子塞不下了', off: true };
    if (own.st === 'sit' && own.t > 3 && Math.hypot(P.x + 8, P.z - 26) < 38) return { id: 'home', label: '让他抱回去', hold: .7, fn: () => own.back = true };
    if (P.z > 148 && P.x > DOOR.x0 && P.x < DOOR.x1) return S.phase === 'day' ? { id: 'doorD', label: '他看着呢', off: true } : (once('gap', '门缝。外面还有更大的外面。', 5), { id: 'door', label: '钻出门缝，不回来了', hold: 1.8, fn: win });
    return null;
  }
  if (inBox(L(-42, -22, 9, 21), P.x, P.z)) return { id: 'bath', label: '打个滚', fn: () => { S.roll = Hamster.BATH; S.stress = Math.max(0, S.stress - .22); A.rustle(); once('bath', '沙子从毛里漏下去。舒服多了。'); } };
  const t = nearItem(); if (t) return S.phase === 'day' ? (once('item', tr('{0}，推得动。白天别碰，会露馅。', tr(t.name)), 4.5), { id: 'laterI', label: '等天黑再搬', off: true }) : { id: 'grab' + t.name, label: tr('抓住{0}，走着拖', tr(t.name)), grab: t };
  if (!S.seen.has('drink') && near(cx - 43, cz + 1, 8.5)) return walkTo('drink', '喝水');
  if (inNest() && S.phase === 'day' && own.st === 'away' && S.visited) return { id: 'sleep', label: '睡到天黑', hold: .8, fn: () => blink('夜深了', bedDay(S.day + 1) ? '主人把一大袋新垫料放在笼子边，才去睡的。' : '主人打起了呼噜。', startNight, 3000) };
  if (inNest() && S.phase === 'night' && own.st === 'sleep') return { id: 'sleepN', label: S.trips || S.day > 1 || S.haul.length ? '睡到天亮' : '哪儿也不去，睡到天亮', hold: 1, fn: endNight };
  if (corner() && !(!third() && P.pitch < -.45)) return { id: 'scr', label: S.phase === 'day' ? '挠玻璃，叫他过来' : '挠玻璃', hold: 1.7, scr: true, fn: callHim }; // 低头看着垫料时还是刨
  if (onSoil() && !inNest()) return { id: 'dig', label: '刨垫料', dig: true, quiet: S.dug > 3 && P.pitch > -.3 && !smell() }; // 学会以后，低头看垫料时才提示
  return null;
}
// 笼子四个角，脸冲着玻璃。真仓鼠也专挑角落挠
const corner = () => { const x = P.x - cx, z = P.z - cz, a = Math.sign(x), b = Math.sign(z); return S.zone === 'cage' && own.st === (S.phase === 'day' ? 'away' : 'sleep') && Math.abs(x) > 43 && Math.abs(z) > 19 && onSoil() && !inNest() && (-Math.sin(F()) * a - Math.cos(F()) * b) > .75 && !(S.phase === 'day' && !S.visitedDay && S.visitAt - S.t < 2.6); };
function callHim() {
  if (S.phase !== 'day' || own.st !== 'away') return; if (S.calls >= 2) return say('他头也没抬。今天叫太多次了。', 4.5);
  S.calls++; S.visitedDay = false; S.visitAt = S.t + 2.5; if (!once('call', '有脚步声。他听见了。', 4)) say('他又过来了。', 3); // 往前调一下“他几点来”，脚步声、伸手都走原来那一套
}
function board() { own.on = { x: P.x, z: P.z, f: P.f, hp: hand.position.clone(), hq: hand.quaternion.clone(), pose: person.now }; own.ph = 0; S.walk = { t: 80, got: 0 }; S.walkedDay = true; own.look = 0; setOwn('ride'); A.purr(); }
// 笼子里走过去就会发生的事
function walkInto(dt, nx, nz, m) {
  nestT = inNest() && S.bag.length && own.st !== 'look' ? nestT + dt : 0; if (nestT > .45) { nestT = 0; P.stuff = .7; store(); } // 回窝就吐：没有不想吐的时候
  const to = (x, z, r, k) => { const dx = cx + x - P.x, dz = cz + z - P.z, d = Math.hypot(dx, dz); return m > .3 && d < r && (d < 2 || (dx * nx + dz * nz) / d > k); };
  sipT = nx < -.75 && Math.abs(P.z - cz - 1) < 3.6 && to(-43, 1, 7, .6) ? sipT + dt : 0; if (sipT > .12) { sipT = 0; S.sip = { t: 0, l: 0, g: 0 }; return true; }
  if (own.st !== 'visit' || own.leave) { handT = 0; return false; }
  if (m < .1 && own.palm) own.let = true; // 手心摊开之后，得松一下再往前走才算：蹭手指时一直按着前进，不该被直接抱走
  const a = !own.pat && own.t > 4.3 && S.stress <= .65 && to(25, 8, 9, .6), b = own.palm && own.let && own.t > own.palm + .7 && to(25, 8, 10, .6); handT = a || b ? handT + dt : 0;
  if (handT > (a ? .2 : .3)) { handT = 0; if (a) { own.let = false; pat(); } else board(); return true; } return false;
}
function pat() {
  if (S.stress > .65) { own.leave = own.t; S.trust = Math.max(0, S.trust - 1); A.crunch(); A.whoosh(); P.shake = .3; return say('没忍住，咬了他一口。他把手缩回去了。', 5); }
  own.pat = own.t; S.pats++; A.purr(); setTimeout(A.purr, 900);
}
function take(q) {
  if (q.bait) S.baited = true;
  seeds.splice(seeds.indexOf(q), 1); World.scene.remove(q.m); S.bag.push(q.kind); drawSeeds(); A.crunch(); Hamster.bump(1.2); P.stuff = .7; if (!S.seen.has('view') && S.viewDay !== S.day) { S.viewDay = S.day; S.viewT = 8; } // 两只前爪往嘴里推
  if (S.walk) S.walk.got = 1; const left = q.kind === 'seed' && S.phase === 'day' ? inBowl() : [];
  if (q.kind === 'pellet' && once('pellet', '饲料粮。不好吃，也算不上过冬的粮。', 4.5)); else if (left.length && left.every(s => s.kind === 'pellet') && once('bowl', '好吃的挑完了。可碗里还有剩，他就不会再加。', 5.5)); else if (S.cheeks >= MAXC) say(S.zone === 'room' ? '满了。该回家了。' : '满了。再塞脸要裂了。'); else if (S.zone === 'room' && !S.walk && once('back', '含在嘴里不算。天亮前带回窝，才是我的。', 5)); else if (S.cheeks >= 4) once('fat', '越塞越沉了，走路也响。');
}
const smell = () => seeds.some(s => s.bury && Math.hypot(s.m.position.x - P.x, s.m.position.z - P.z) < 7);
// 跑轮不用按键：朝着它走进去就开跑；停下来歇一会儿，或者往别处走，就自己下来。
// 要正对着往里走一小会儿才算，斜着路过不会被吸上去；下来以后得先松开方向键，才会再上去
const WHEEL_R = 11.1; // 轮子里踩着的那一圈，离轴心多远
let wheelIn = 0, wheelHold = false, wheelIdle = 0, wheelAway = 0, wheelLock = null;
const onWheel = () => { S.wheel = true; S.wheelT = S.wheelOut = 0; wheelIn = wheelIdle = wheelAway = 0; wheelLock = { x: 0, y: 0 }; P.air = false; P.vy = P.buf = 0; climbT = 0; if (S.phase === 'day') once('wheelD', '吱嘎吱嘎。跑起来，心就不慌了。', 4.5); };
const offWheel = turn => { if (!S.wheelOut) { S.wheelOut = .001; S.wheelTurn = turn; wheelHold = true; } };
/* 甩飞：先粘在轮子上转一整圈（P.wa 从 0 到 2π，镜头和身子都跟着翻），再从敞开的那面飞出来，落在垫料上晕一会儿。
   这一圈里 P.x / P.z / P.f 不动，只有画面在转：第三人称的镜头就能停在原处看完，碰撞也不用管。
   开了“减少动态”就不转圈，直接飞出来 */
function fling() {
  let to = [-30, -4.5]; for (const [x, z] of [[-28, 1], [-32, 0], [-24, -1], [-36, -1], [-30, -2.5]]) if (ITEMS.every(t => [1, .5].every(k => { const u = lerp(-30, x, k), w = lerp(-7, z, k); return Math.abs(u - t.x) > t.hx + R || Math.abs(w - t.z) > t.hz + R; }))) { to = [x, z]; break; } // 别落到家具里
  S.wheel = false; S.wheelOut = 0; wheelHold = true; S.fling = { t: 0, spin: calm ? 1 : 0, x: cx + to[0], z: cz + to[1] }; P.speed = 0; P.h = EYE; A.whoosh(); for (let i = 0; i < 3; i++) setTimeout(() => A.squeak(1, 1.2), i * 140);
}
function flinging(dt) {
  const q = S.fling; P.tap = false; P.sp = true; P.speed = 0; P.vy = 0; P.pitch = lerp(P.pitch, 0, Math.min(1, dt * 12)); S.lay = false;
  if (!q.spin) { P.wa += 9.2 * dt; P.f = B; P.y = B + 1.6 + P.h; if (P.wa < TAU) return; P.wa = 0; q.spin = 1; A.hop(); puff(cx - 30, B + 4, cz - 7, 4, World.M.curl, 9); }
  const g = ground(q.x, q.z, B + 3), u = q.t = Math.min(1, q.t + dt / .5), k = Math.min(1, dt * 9); P.x = lerp(cx - 30, q.x, u); P.z = lerp(cz - 13, q.z, u); P.f = lerp(B + 1.5, g, u) + Math.sin(u * Math.PI) * 6.5; P.y = P.f + P.h;
  P.by += angle(Math.PI - P.by) * k; if (!third()) P.yaw += angle(Math.PI - P.yaw) * k;
  if (u < 1) return; S.fling = null; P.f = g; A.soft(); A.ring(.6); Hamster.bump(8); puff(P.x, P.f + .6, P.z, 9, World.M.curl, 13); if (!calm) P.shake = .22;
  S.daze = { t: 0, d: 1.3, soft: true }; if (!once('fling', '……谁把地转起来了。', 4)) say('又被甩出来了。', 2.6); // soft：晕，但不疼——没有红屏，不掉吃的，也不加压力
}
let shown = '';
function drawAct(a) {
  // 换视角在游戏里也提一句：等玩家自己塞进第一颗吃的（走和 E 都会了，手上正好空下来）再说，不和开场挤在一起。
  // 按过 V 就不再出现，没按就每天提一次。镜头在身后，看到的是背影，所以话里别许诺看得见脸。触屏上「视角」按钮一直在，不用教
  const v = S.viewT > 0 && !document.body.classList.contains('touch') ? { id: 'view', key: 'V', label: '换视角，看着自己' } : null;
  if (a?.quiet && !(holdId === 'dig' && hold > 0)) a = null;
  const k = (a ? a.id + a.label + (a.extra ? a.extra.id : '') + S.cheeks : '') + (v ? 'V' : ''); if (k !== shown) { shown = k; const one = q => `<div class="act${q.off && !q.key ? ' off' : ''}">${q.off && !q.key ? '' : `<kbd>${q.key || 'E'}</kbd>`}<span>${tr(q.label)}</span><i></i></div>`; $('acts').innerHTML = (a ? one(a) + (a.extra ? one(a.extra) : '') : '') + (v ? one(v) : ''); }
  const i = a && $('acts').querySelector('i'); if (i) i.style.width = (a.lift ? S.bite : a.nut ? S.nut.p : a.hold ? hold / a.hold : 0) * 100 + '%';
  $('bSpit').hidden = !(S.cheeks && (S.zone === 'room' || atLid())); $('bAct').style.opacity = a && !a.off ? 1 : .4;
}
function interact(dt) {
  const e = key.KeyE || key.act; if (!e) { eLock = false; hold = 0; if (S.drag) { S.drag = null; A.bonk(); } } cur = find();
  P.grip = lerp(P.grip, (cur?.lift || S.drag) && e ? 1 : 0, Math.min(1, dt * 12)); let dig = 0;
  if (cur && !cur.off && e && !eLock) {
    if (cur.lift) liftLid(dt);
    else if (cur.nut) chew(dt);
    else if (cur.dig) { holdId = 'dig'; hold += dt; dig = 1; digging(dt); }
    else if (cur.grab) { S.drag = cur.grab; A.bonk(); once('grab', '抓牢了。走到哪，拖到哪。'); }
    else if (!cur.drag) { if (holdId !== cur.id) { hold = 0; holdId = cur.id; } hold += dt; if (cur.scr) clawing(dt); if (hold >= (cur.hold || 0)) { eLock = true; hold = 0; cur.fn(); cur = find(); } }
  }
  P.dig = lerp(P.dig, dig, Math.min(1, dt * 10)); if (S.viewT > 0) S.viewT -= dt; drawAct(cur);
}
let gt = 0, clawT = 0;
/* 坚果袋：整间屋只有这一袋咬得开。收获最大（五颗，将近半个冬天的粮），所以风险也要一路往上走，不能是按住等进度条：
   1. 塑料袋响得要命。只有他打呼噜那两秒多盖得住，所以是跟着呼噜一口一口咬。一直按着不放，咬不完他就醒了。
      （顶天窗是靠跑轮盖声音，那是准备好了再动手；这里靠听，是当场的节奏。）
   2. 破开那一下哗啦一声，醒意猛涨一截：最大的风险就在得手的时候。
   3. 三颗滚出来，正好装满一嘴；还有两颗在袋子里，得再跑一趟，踩着袋子进去拿。
   洞会留到第二晚，咬不完不白咬。破开以后第二天他就夹上了，不能当粮仓。
   不做当场吃（没有饥饿，吃掉没有取舍），也不做咬塑料会生病（只会让人不敢试）。 */
const chewable = () => !S.nut.open && !S.nut.clip && P.f < 3 && P.x > -5 && P.x < 9 && Math.abs(P.z - Room.nuts.z) < 11 && -Math.sin(F()) > .3 /* 顶着整条封边都能咬，不用对准正中 */, scent = { kind: 'almond', m: { position: new T.Vector3(15, 1.5, 129) }, zone: 'room', far: 90 };
function chew(dt) {
  const q = S.nut, hush = under(), k = Math.min(1, dt * 6), z = clamp(P.z, Room.nuts.z - 2.5, Room.nuts.z + 2.5), a = Math.atan2(-(Room.nuts.x + 7 - P.x), -(Room.nuts.z - P.z)); q.p = Math.min(1, q.p + dt / CHEW); Room.nuts.bite(q.p); scent.far = 90 + q.p * 70; noise(hush ? 4 : 46, dt);
  P.x = lerp(P.x, 1.6 + q.p * 1.6, k); P.z = lerp(P.z, z, k); P.by += angle(a - P.by) * k; if (!third()) { P.yaw += angle(a - P.yaw) * k; P.pitch = lerp(P.pitch, -.12, k); } P.stuff = .22;
  if ((gt -= dt) <= 0) { gt = .14; A.nib(hush); if (!calm) P.shake = Math.max(P.shake, hush ? .02 : .09); }
  if (!hush && S.wake > 24) once('nutLoud', '太响了！他打呼噜那会儿，才盖得住。', 5);
  if (q.p >= 1) spill();
}
function spill() {
  S.nut.open = true; Room.nuts.set(1, true, false); eLock = true; A.tear(); Hamster.bump(6); if (!calm) P.shake = .3;
  [['almond', 6, 1, -13, -5], ['almond', 7, -2, -9, 6], ['peanut', 7, 3, -16, 2]].forEach(([k, x, z, vx, vz]) => addFood(k, x, 3, 129 + z, 16, vx, vz)); [['almond', 24, 126], ['peanut', 27, 132]].forEach(([k, x, z]) => addFood(k, x, 1.6, z).quiet = true);
  S.wake = Math.min(100, S.wake + 36); if (S.wake >= 100) rouse(); else say('哗啦——！……好多。', 4.5);
}
function clawing(dt) { clawT = .12; noise(S.cover > 0 ? 8 : 68, dt); if (S.phase === 'night' && S.wake > 24) once('clawN', '夜里挠，会把他挠醒的。', 4); if ((gt -= dt) <= 0) { gt = .13; A.claw(); if (!calm) P.shake = Math.max(P.shake, .05); } }
function digging(dt) {
  const s = Math.sin(F()), c = Math.cos(F()), got = soil.dig(P.x - cx, P.z - cz, -s, -c, dt, ITEMS); S.dug += dt; noise(6, dt); if (!third()) P.pitch = lerp(P.pitch, -.55, Math.min(1, dt * 2.5));
  if ((gt -= dt) <= 0) { gt = .1; if (got > .2) { A.dig(); puff(P.x - s * 4, P.f + 1, P.z - c * 4, 2, World.M.curl, 8); } }
  if (S.dug > 1.6) once('mound', '刨出来的垫料堆在身后，踩上去能高一点。', 5);
  for (const q of seeds) if (q.bury) { const p = q.m.position; if (soil.height(p.x - cx, p.z - cz) < p.y + .5) { q.bury = false; q.air = true; A.pop(); say('埋着的瓜子！'); } }
}
function liftLid(dt) {
  const m = S.cover > 0, out = mouth(); S.bite += dt / (S.guard ? 5.6 : 3.2); noise(m ? 3 : S.guard ? 34 : 30, dt); gt -= dt; if (S.guard) once('guard' + S.day, '他在天窗上压了本书。沉多了。', 4.5);
  P.by += angle((out ? 1 : -1) * Math.PI / 2 - P.by) * Math.min(1, dt * 5); if (!third()) { P.yaw = P.by; P.pitch = lerp(P.pitch, out ? -.1 : .5, Math.min(1, dt * 5)); } P.x = lerp(P.x, cx + (out ? 40 : 31), dt * 5); P.z = lerp(P.z, cz - 7, dt * 5); P.h = lerp(P.h, out ? 2.6 : 6.4, Math.min(1, dt * 12));
  if (gt <= 0) { gt = .24; A.creak(m); if (!calm) P.shake = .12; }
  if (!m && S.wake > 24) once('loud', '太响了，他的呼噜都乱了！跑轮转着的时候，他就听不见。', 5);
  if (S.bite >= 1) { S.bite = 0; S.gap++; A.snap(); eLock = true; say(S.cheeks > cap() ? '开了条缝，可腮帮子太鼓。再顶开点，或者吐掉一样。' : S.gap === 3 ? '全开了。' : '脑袋能过，身子就能过。', 4.5); }
}
const angle = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

// ---------- 爬 ----------
// 沿着 (dx, dz) 往前探：第一处"比脚高、又够得着"的家具顶面
function climbable(dx, dz, far) {
  if (S.zone === 'room') { for (let d = .6; d <= far; d += .3) { const x = P.x + dx * d, z = P.z + dz * d, t = Room.peak(x, z, P.f); if (t > P.f + CL) return null; if (t > P.f + 2.4 && !Room.soft(x, z, P.f, 2.4)) return { d, top: t, dx, dz }; } return null; }
  for (let d = .4; d <= far; d += .2) { const x = P.x + dx * d, z = P.z + dz * d; if (Math.abs(x - cx) > 47.6 || Math.abs(z - cz) > 23.6) return null; const top = ground(x, z, P.f); if (top > P.f + 2.4 && top > soilAt(x - cx, z - cz) + 1.5) return { d, top, dx, dz }; }
  return null;
}
function startClimb(h) {
  let e = h.d; while (e < h.d + 2.6 && Math.abs(ground(P.x + h.dx * (e + .2), P.z + h.dz * (e + .2), P.f) - h.top) < .1) e += .2;
  S.climb = { ...h, x0: P.x, z0: P.z, f0: P.f, e, u: 0, dur: .55 + (h.top - P.f) * .13, k: 0, yaw: Math.atan2(-h.dx, -h.dz) }; P.vy = 0; P.air = false; P.speed = 0; S.ahead = null; climbT = 0; A.dig();
}
/* 跳：差一点没够到，就用前爪扒住边、后腿蹬几下翻上去，不用按键。跳得准的还是直接落上去，不会多出这一段。
   只看三件事：是跳起来的（自己走下去的不算）、已经往下掉了、身子还朝着它使劲。掉过了头，速度太快就抓不住。
   高度从起跳的地方算，只比平时能爬的多 GRACE。台阶一级差 4 厘米，所以还是一级都跳不过去，搭台阶、找布才有意义。
   往后拉就松手；塞得越满，蹬得越久。 */
const GRACE = 1.4, HANG = 4.5; // HANG：吊着的时候，脚离边有多远
function catchable(dx, dz) { const h = climbable(dx, dz, 4.6); return h && h.top - P.f0 <= P.cl + GRACE ? h : null; }
function startGrab(h) {
  startClimb(h); const c = S.climb, lo = Math.min(P.f, Math.max(c.top - HANG, ground(P.x, P.z, P.f) + .2)); Object.assign(c, { grab: true, lo, near: Math.max(0, h.d - 2.2), st: 0, dur: .62 + (c.top - lo) * .13 + S.cheeks * .05 }); A.step('wood'); Hamster.bump(4); if (!calm) P.shake = .09;
}
const KICK = [0, .1, .32, .8], TOPK = [.3, .56, .8]; // 蹬一下上去一截，又滑回来一点，第三下才翻得过去：滑回来那一下才读得出“在使劲”
function grabbing(dt, back) {
  const c = S.climb; c.u += dt / c.dur; const u = Math.min(1, c.u), n = clamp((u - .14) / .5, 0, 1) * 3, k = Math.min(2, Math.floor(n)), q = n - k, push = u > .14 && q < .45 || u > .64;
  if (back && u < .64) { S.climb = null; P.vy = -.01; P.top = P.f; return; }
  if (u > .14 && k + 1 > c.k) { c.k = k + 1; A.dig(); A.bonk(); Hamster.bump(-3); if (S.zone === 'cage') puff(P.x, P.f + .4, P.z, 2, World.M.curl, 5); if (!calm) P.shake = .07; } c.st += dt * (push ? 34 : 9);
  const h = u > .64 ? lerp(KICK[3], 1, ez((u - .64) / .28)) : q < .45 ? lerp(KICK[k], TOPK[k], ez(q / .45)) : lerp(TOPK[k], KICK[k + 1], ez((q - .45) / .55)), go = c.go = lerp(c.near * ez((u - .02) / .14), c.e, ez((u - .62) / .38));
  P.x = c.x0 + c.dx * go; P.z = c.z0 + c.dz * go; P.f = u < .14 ? lerp(c.f0, c.lo, ez(u / .14)) : lerp(c.lo, c.top, h); P.h = lerp(P.h, EYE, Math.min(1, dt * 9)); P.y = P.f + P.h; P.speed = 0;
  if (c.u >= 1) { P.f = c.top; S.climb = null; A.step('wood'); Hamster.bump(3); if (S.zone === 'cage' && c.top > ROOF - .5) once('roof', '到屋顶了。往上顶。'); }
}
function climbing(dt, on) {
  const c = S.climb; c.u += on ? dt / c.dur : -dt * 1.6 / c.dur; const u = clamp(c.u, 0, 1), q = clamp((u - .2) / .58, 0, 1) * 3, k = Math.floor(q); // 蹬三下
  if (on && k > c.k && k < 3) { A.dig(); A.bonk(); puff(P.x, P.f + .4, P.z, 2, World.M.curl, 5); if (!calm) P.shake = .06; } c.k = k;
  const rise = .06 * ez(u / .2) + .8 * (Math.min(k, 2) + ez(q - Math.min(k, 2))) / 3 + .14 * ez((u - .78) / .22), go = c.e * ez((u - .55) / .45);
  P.x = c.x0 + c.dx * go; P.z = c.z0 + c.dz * go; P.f = lerp(c.f0, c.top, rise); P.h = lerp(P.h, EYE, Math.min(1, dt * 9)); P.y = P.f + P.h; P.speed = 0;
  if (c.u >= 1) { P.f = c.top; S.climb = null; A.step('wood'); if (S.zone === 'cage' && c.top > ROOF - .5) once('roof', '到屋顶了。往上顶。'); } else if (c.u <= 0) { S.climb = null; if (!on) once('slip', '一松手就滑下来了。一直往前使劲。'); }
}

// 抓着布或绳子往上爬：多高都行，松手会慢慢滑下来。塞得越满越慢
function hanging(dt, on, back) {
  const h = S.hang, v = on ? 12 * (1 - S.cheeks * .06) : back ? -20 : h.t < .25 ? 0 : -7; h.t = on ? 0 : h.t + dt; P.f += v * dt; P.hp += v * dt * .55; h.v = v; P.speed = 0; P.vy = 0; P.h = lerp(P.h, EYE, Math.min(1, dt * 9)); h.cp = (on ? .62 : back ? -.4 : .25) * hg0(); // 往上爬就抬头看顶，往下滑就低头看地：不然满眼都是布，读不出高度
  const g = ground(P.x, P.z, P.f); if ((h.s -= Math.abs(v) * dt) < 0) { h.s = 3.4; A.cloth(); if (!calm) P.shake = .04; }
  if (P.f <= g) { P.f = g; if (!on) S.hang = null; }
  if (on) for (let d = R; d <= R + 3.4; d += .4) { const x = P.x + h.dx * d, z = P.z + h.dz * d, t = Room.peak(x, z, P.f), n = Room.peak(x + h.dx * 2, z + h.dz * 2, P.f); if (t > P.f - .5 && t <= P.f + CL && n <= t + 3.8) { S.hang = null; startClimb({ d, top: t, dx: h.dx, dz: h.dz }); break; } } // 快到顶了：翻上去
  if (S.hang && !Room.soft(P.x + h.dx * 3.2, P.z + h.dz * 3.2, P.f, -3)) S.hang = null; P.y = P.f + P.h;
}
const clothNear = () => { for (let i = 0; i < 8; i++) { const x = P.x + Math.cos(i * .785) * 3.3, z = P.z + Math.sin(i * .785) * 3.3; if (Room.soft(x, z, P.f, 1)) return true; } return false; };

// ---------- 移动 ----------
let denT = 0, sipT = 0, handT = 0, nestT = 0, sandT = 0, push = 0, pushIn = 0, shortT = 0, scrT = 0, climbT = 0, hangT = 0;
function move(dt) {
  let f = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0) - stick.y, r = (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0) + stick.x;
  P.yaw += ((key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0)) * 2.4 * dt;
  const m = Math.hypot(f, r); if (m > 1) { f /= m; r /= m; }
  // 空格一键两用：走着按，立刻跳；站着按，松得快是原地蹦一下，按住是站起来张望。
  // 这样跳不用等松手才起跳，也不用多记一个键
  const sp = !!(key.Space || key.stand) || P.tap, press = sp && !P.sp, free = !sp && P.sp; P.tap = false; P.sp = sp; if (press) { P.spT = 0; P.hopped = false; } P.spT += dt; P.buf -= dt; const up = sp && !P.hopped, rear = up && P.spT > .15;
  const run = key.ShiftLeft || key.ShiftRight || (stick.on && m > .93), tp = third();
  // 第三人称：按键相对镜头，身体自己转过去；“往前顶”就是往任何方向推
  const vx = -Math.sin(P.yaw) * f + Math.cos(P.yaw) * r, vz = -Math.cos(P.yaw) * f - Math.sin(P.yaw) * r, into = q => tp ? vx * q.dx + vz * q.dz : f;
  if (S.den) return denning(dt, vx, vz);
  if (!tp) P.by = P.yaw; else if (m > .05 && !S.drag && !S.wheel && !S.climb && !S.hang) P.by += angle(Math.atan2(-vx, -vz) - P.by) * Math.min(1, dt * 13);
  S.lay = !!(key.KeyC || key.flat) && !S.wheel && !S.drag && !S.climb && !S.hang && !S.roll && !P.vy; P.flat = lerp(P.flat, S.lay ? 1 : 0, Math.min(1, dt * 9)); if (S.lay && m < .05 && own.st === 'away') { S.stress = Math.max(0, S.stress - dt * .012); once('lay', '摊成一片。软乎乎的。'); }
  const bx = cx + 36 - P.x, bz = cz + 17 - P.z, bd = Math.hypot(bx, bz), sill = !tp && S.zone === 'cage' && !S.lay && bd < 8.4 && P.f < B + 5 && (-Math.sin(F()) * bx - Math.cos(F()) * bz) / bd > .6; P.sill = lerp(P.sill || 0, sill ? 1 : 0, Math.min(1, dt * 7)); // 凑到饭碗边就扒着碗沿往里看：碗空没空，是要看得见的
  P.h = lerp(P.h, S.lay ? 1.8 : rear && !inNest() ? EYE_UP : EYE + (sill ? 2.9 : 0), Math.min(1, dt * 5.5));

  if (S.wheel) { // 跑得越久，惯性留下的掩护越长，封顶 13 秒
    // 上来时镜头会转，手里还按着原来那个键：没换方向之前都算在跑，不然一上来就被判成要走
    if (wheelLock && S.wheelT < .1) wheelLock = { x: r, y: f }; else if (wheelLock && (S.wheelT > .5 && !tp || m < .2 || r * wheelLock.x + f * wheelLock.y < .7 * Math.min(1, m))) wheelLock = null;
    const along = wheelLock || (tp ? vz < .6 * Math.min(1, m) : vx > .5 * Math.min(1, m)), go = !S.wheelOut && m > .2 && along; wheelAway = !along && m > .3 ? wheelAway + dt : 0; wheelIdle = m < .2 ? wheelIdle + dt : 0; if (go) { S.cover = Math.max(S.cover - dt, Math.min(13 + 5 * S.rev, S.cover + dt * (run ? 4.4 : 3.2))); if (S.cover >= 13) S.rev = Math.min(1, S.rev + dt / (run ? 2 : 3.6)); /* 满了还跑：越转越急 */ P.step += dt * 15 * (1 + S.rev * .6); P.speed = 40; if (S.rev > .3) { once('rev', '越转越快了……腿快跟不上了。', 3); if (!calm) P.shake = Math.max(P.shake, .03 + S.rev * .07); } } else { S.cover = Math.max(0, S.cover - dt); P.speed = 0; }
    // 上去和下来都用零点几秒转过去，不硬切：现在是走着走着就上去的，画面突然一甩会懵。转完鼠标就归玩家
    const out = S.wheelOut > 0, k = Math.min(1, dt * 10), face = out ? Math.PI : -Math.PI / 2; S.wheelT += dt; if (out) { S.wheelOut += dt; P.speed = 0; }
    P.x = lerp(P.x, cx - 30, k); P.z = lerp(P.z, cz - (out ? 4.5 : 13), k); if (out || S.wheelT < .5) { P.by += angle((out && !tp && !S.wheelTurn ? P.yaw : face) - P.by) * k; if (!tp) { if (!out || S.wheelTurn) P.yaw += angle(face - P.yaw) * k; } else if (!out) P.yaw += angle(.35 - P.yaw) * k; P.pitch = lerp(P.pitch, tp ? P.pitch : 0, k); } else if (!tp) P.by = face;
    P.wa = lerp(P.wa, calm || !go ? 0 : .34 * ez((S.rev - .3) / .7), Math.min(1, dt * 6)); if (S.rev >= 1 && go) return fling(); // 跟不上轮子，身子一点点被带到后面去
    P.f = B; P.y = B + (out ? lerp(1.6, 0, clamp(S.wheelOut / .3, 0, 1)) : lerp(0, 1.6, clamp(S.wheelT / .3, 0, 1))) + P.h + (calm ? 0 : Math.sin(P.step * 2) * .16 * (go && !out ? 1 : 0));
    if (S.wheelOut > .4) { S.wheel = false; S.wheelOut = 0; P.z = cz - 4.5; } else if (wheelAway > .1) offWheel(false); else if (wheelIdle > 1.1) offWheel(Math.abs(angle(P.yaw + Math.PI / 2)) < .9); return; // 自己歇下来的才帮忙转身朝外；按着方向下来的不动镜头
  }
  P.wa = lerp(P.wa, 0, Math.min(1, dt * 9)); S.cover = Math.max(0, S.cover - dt); if (S.climb) return S.climb.grab ? grabbing(dt, into(S.climb) < -.3) : climbing(dt, into(S.climb) > .2 || up); if (S.hang) return hanging(dt, into(S.hang) > .2 || up, into(S.hang) < -.3);
  if (S.roll > 0) { // 动作本身在 hamster.js 的 bathe；这里管挪到沙盆中间、扬沙、压出窝
    const b = Hamster.BATH - S.roll, k = Math.min(1, dt * 4); S.roll -= dt; P.speed = 0; P.h = lerp(P.h, S.roll > .3 ? 2 : EYE, Math.min(1, dt * 9)); P.y = P.f + P.h; P.x = lerp(P.x, clamp(P.x, cx - 37, cx - 27), k); P.z = lerp(P.z, clamp(P.z, cz + 14, cz + 16), k); P.by += angle((Math.sin(P.by) < 0 ? -1 : 1) * Math.PI / 2 - P.by) * k; if (b < .5) World.sandPress(P.x - cx, P.z - cz, .02); else if (b < 2.4) World.sandPress(P.x - cx, P.z - cz, .05);
    if ((sandT -= dt) < 0) { const hit = [.8, 1.4, 2.62, 3.2].some(h => Math.abs(b - h) < .07); sandT = b < .5 ? .09 : hit ? .05 : .16; puff(P.x + rnd(-2, 2), P.f + .7, P.z + rnd(-2, 2), hit ? 6 : 2, World.M.sand, hit ? 12 : 7); if (b < .5 || hit) A.dig(); else A.cloth(); } return; } if (S.sip) return sipping(dt, m, vx); reach(dt);
  const cage = S.zone === 'cage', slow = 1 - S.cheeks * .045, v = (S.lay ? 4.5 : rear ? 8 : run ? 42 : 18) * slow * Math.min(1, m), hd = tp ? m > .05 ? Math.atan2(-vx, -vz) : P.by : P.yaw, s = Math.sin(hd), c = Math.cos(hd), ox = P.x, oz = P.z;
  const digs = P.dig > .3; let blocked = null; if (tp) f = Math.min(1, m); // 从这里往下，f 都是“往身体前方使多大劲”
  S.ahead = !S.drag && P.vy > -25 ? climbable(-s, -c, 4.6) : null; if (P.air && S.ahead && S.ahead.top - P.f0 > P.cl) S.ahead = null; S.cloth = !cage && (!P.vy || P.air) && !S.ahead && !!(Room.soft(P.x - s * 3.4, P.z - c * 3.4, P.f) || Room.soft(P.x - s * 2.6, P.z - c * 2.6, P.f)); hangT = S.cloth && (f > .3 || up) ? hangT + dt : Math.max(0, hangT - dt * .6);
  const mm = Math.max(.01, Math.min(1, m)), into2 = !cage && m > .3 && !digs && !P.air && denIn(vx / mm, vz / mm); if (into2) { S.ahead = S.cloth = null; hangT = climbT = 0; if ((denT += dt) > .1) { denT = 0; return enterDen(into2.d, into2.i); } } else denT = 0;
  if (cage && !digs && walkInto(dt, vx / mm, vz / mm, m)) return;
  // 跳得多高：刚好一级矮台阶。更高的还是得爬，不然垫脚、找布就都没意义了。腮帮子越满越跳不动
  const hop = 43 * (1 - S.cheeks * .055), low = S.ahead && S.ahead.top - P.f < hop * hop / 400 - .5; if ((press && (m > .05 || low) || free && P.spT < .24 && !P.hopped) && !S.cloth && (!S.ahead || low)) P.buf = .14;
  if (P.buf > 0 && !P.vy && P.f - ground(P.x, P.z, P.f) < 1.2 && !S.drag && !S.lay && !digs && !inNest() && !(!cage && Room.wall(P.x, P.z, P.f + 2.6))) { P.buf = 0; P.f0 = P.f; P.hopped = P.air = true; P.vy = hop; P.top = P.f; P.lunge = low && m < .05 ? 1 : 0; climbT = 0; A.hop(); Hamster.bump(-5); }
  if (P.air && P.vy < 8 && P.vy > -60 && !digs && !S.drag && (m > .05 ? f > .3 : P.lunge)) { const h = catchable(-s, -c); if (h) return startGrab(h); }
  if (P.air && P.lunge && m < .05) { P.x -= s * 17 * dt; P.z -= c * 17 * dt; } // 站着对准台阶按空格，会往前蹦上去
  if (hangT > .18) { hangT = 0; P.air = false; S.hang = { dx: -s, dz: -c, t: 0, s: 0 }; once('hang', '布和绳子，爪子勾得住。多高都能爬。', 4.5); return; } climbT = S.ahead && f > .3 && S.ahead.d < 3.4 ? climbT + dt : Math.max(0, climbT - dt * .6); if (S.ahead && !digs && !P.air && (up || climbT > .3 && f > .3)) return startClimb(S.ahead); // 空格也能爬：很多人看到台阶会先按空格
  if (S.drag) dragging(vx, vz, dt); else { if (m > .05 && !digs) { P.x += vx * v * dt; P.z += vz * v * dt; } const f1 = P.f; if (P.air) P.f = Math.min(P.f, P.f0 + 2.6); blocked = collide(); P.f = f1;
    if (m < .05) wheelHold = false; const toWheel = cage && !wheelHold && !P.vy && !digs && !S.lay && m > .3 && P.f < B + 5 && Math.abs(P.x - cx + 30) < 8 && P.z - cz > -8 && P.z - cz < -7.8 + R + .8 && vz < -.8 * Math.min(1, m) && (tp || f > .3 && c > .8); wheelIn = toWheel ? wheelIn + dt : 0; if (wheelIn > .12) return onWheel(); } // 跳只够翻上一级矮台阶：不能把跳的高度和爬的高度加在一起
  const tall = cage && blocked && blocked < 60 && blocked > P.f + P.cl && f > .3 && !S.drag && !inNest() && ground(P.x - s * 3.4, P.z - c * 3.4, 99) > P.f + P.cl; clawT -= dt; P.scr = lerp(P.scr, tall || clawT > 0 ? 1 : 0, Math.min(1, dt * 8));
  if (tall) { if ((shortT -= dt) < 0) { shortT = 9; say(P.f > B + 2 ? '还差一截。再垫高一点。' : '太高了，一次只爬得上矮的。'); } if ((scrT -= dt) < 0) { scrT = .16; A.dig(); } } else shortT = Math.min(shortT, 3);
  const real = Math.hypot(P.x - ox, P.z - oz) / dt; P.speed = lerp(P.speed, real, Math.min(1, dt * 12));
  const was = Math.floor(P.step / Math.PI); P.step += real * dt * .62; const hit = Math.floor(P.step / Math.PI) !== was && real > 3;

  // 高度：矮的自动爬上去，悬空就掉下来
  const g = ground(P.x, P.z, P.f); if (!cage && blocked && !blocked.soft && !blocked.hatch && f > .3 && !S.ahead && !S.cloth && real < 4 && (scrT += dt) > .5) { scrT = -6; once('hard', '太滑了，抓不住。得找布，或者能垫脚的。'); }
  if (P.f < g && g - P.f > 2.4 && !P.air && cage && !S.drag && m > .05) { const h = climbable(vx / Math.hypot(vx, vz), vz / Math.hypot(vx, vz), 3); if (h) return startClimb(h); }
  if (P.air && P.vy > 0 && P.f < g && g - P.f < 1.6) P.f = g + .01; // 垫料有小坡，刚离地时别被坡面吃掉这一跳
  if (P.f < g) { P.air = false; const up = g - P.f; P.f = Math.min(g, P.f + (up > 1.5 ? 20 : 34) * dt); P.vy = 0; if (up > 2.4 && !P.climb) { P.climb = true; A.bonk(); if (cage && g > ROOF - .5) once('roof', '到屋顶了。往上顶。'); } }
  else if (P.f > g + .9 || P.vy) { if (P.vy === 0) P.top = P.f; P.vy -= (P.vy > 0 ? 200 : 260) * dt; P.top = Math.max(P.top, P.f); if (!P.vy) P.vy = -.01; if (!cage && P.vy < -20 && clothNear()) { P.vy = -30; P.top = P.f; if (P.f > g + 4) once('slide', '爪子勾着布，刺溜滑下来。'); } P.f += P.vy * dt; if (P.f <= g) { P.f = g; P.vy = 0; const h = P.air; P.air = false; land(P.top - g, h); } }
  else { P.f = lerp(P.f, g, Math.min(1, dt * 14)); P.climb = false; }

  const air = !!P.vy, surf = cage ? 'bed' : Room.surface(P.x, P.z, P.f) || (onRug() ? 'rug' : 'wood'); if (hit && !air) { A.step(surf); if (cage && run && onSoil()) puff(P.x, P.f + .5, P.z, 2, World.M.curl, 5); }
  if (!cage && real > 3 && !air && S.phase === 'night') {
    if (surf === 'foil') { noise(run ? 85 : 32, dt); once('chips', '哗啦——！轻点！'); }
    else if (surf === 'keys') { noise(run ? 80 : 45, dt); if (S.buzzK !== S.day) { S.buzzK = S.day; Room.screen(true); setTimeout(() => Room.screen(false), 9000); once('keys', '踩到键盘了！屏幕亮了！'); } }
    else if (surf === 'wood') { if (real > 24) { noise(21, dt); if (S.wake > 24) once('run', '木头太响，他的呼噜都乱了。慢慢走，或者走地毯和衣服。', 5); } else if (S.cheeks > 3) noise(3 + S.cheeks * .6, dt); }
    else if (surf === 'rug' || surf === 'cloth') once('rug', '软的。跑起来也没声音。');
    if (P.x > 72 && P.z < 39 && P.f < 10) once('under', '床底下。谁也看不见我。');
  }
  if (cage && !S.drag && smell()) once('smell', '这底下有瓜子味。');
  P.y = P.f + P.h;

  // 钻天窗没有单独按键：开了缝，往前走就会往外挤
  const toOut = atLid() && S.phase === 'night' && S.gap > 0 && vx > .4 && m > .5 && P.x > cx + 29; push = toOut ? push + dt : 0;
  if (push > .3) { push = -.9; if (S.cheeks > cap()) stuck(); else { S.squeeze = { t: 0, x: P.x, z: P.z }; A.squeeze(); } }
  const toIn = S.phase === 'night' && mouth() && S.gap > 0 && vx < -.4 && m > .5 && P.x < cx + 41; pushIn = toIn ? pushIn + dt : 0; // 回家也一样：往缝里走就会挤进去
  if (pushIn > .25) { pushIn = -.9; if (S.cheeks > cap()) stuck(); else { S.squeeze = { t: 0, x: P.x, z: P.z, in: true }; A.squeeze(); } }
}
function stuck() { A.squeeze(); say(S.gap < 3 ? '腮帮子卡住了。把天窗再顶开点，或者吐一样。' : '卡住了。得吐一样。', 4); P.shake = .5; $('squeeze').animate([{ opacity: 0 }, { opacity: .8 }, { opacity: 0 }], 600); }
function land(h, hop) { Hamster.bump(clamp(h * .55, 1.5, 9)); if (hop && h < 9) { const w = S.zone === 'cage' ? 'bed' : Room.surface(P.x, P.z, P.f) || (onRug() ? 'rug' : 'wood'); A.step(w); if (w === 'bed') puff(P.x, P.f + .5, P.z, 3, World.M.curl, 6); else if (S.phase === 'night' && own.st === 'sleep' && ['wood', 'foil', 'keys', 'plate'].includes(w)) { S.wake = Math.min(100, S.wake + (w === 'wood' ? 7 : 22) * nearK()); if (S.wake >= 100) rouse(); } } // 硬地上蹦，落地那一下他听得见 // 从笼顶跳到备用垫料袋上是软的，直接跳到地板上是一声闷响
  if (h < 5) return; if (S.zone === 'cage') return A.soft(); const w = Room.surface(P.x, P.z, P.f), soft = w === 'cloth' || (!w && onRug() && h < 12);
  const rug = !w && onRug(); if (soft) { A.soft(); if (!calm) P.shake = .1; if (h > 12) once('bag', '软的。没出声。'); }
  else { A.thud(clamp(h / 40, .12, 1) * (rug ? .5 : 1)); if (h > HIGH && !rug) daze(h); if (h > 9) { if (!calm) P.shake = clamp(h / 70, .1, .45); if (own.st === 'sleep' && S.phase === 'night') { S.wake = Math.min(100, S.wake + clamp(h * (rug ? .7 : 1.7), 14, 88)); // 地毯垫着，只有一半响，也不会摔懵
       if (h > 25 && !S.daze) say('咚！……还好有地毯。'); if (S.wake >= 100) rouse(); } } }
}
/* 摔懵。从 25 厘米以上掉到硬地：趴着动不了一两秒，腮帮子里掉出一样。不会死，也不扣别的：
   仓鼠三十厘米外就看不清，看不见的高度不该一下判死；但也不能白摔，不然找布、找软的地方落脚就没有意义。
   最长 1.9 秒，比他醒来到打手电的 3.3 秒短，摔醒了他也还来得及躲 */
// 四周泛红，摔得越高越红，跟着缓过来一起褪掉。只红一下、不闪；开了色盲模式就用仓鼠眼里的红：一片发暗
const HIGH = 25, hurt = (k, sec) => { $('hurt').classList.toggle('dich', !!S.dich); $('hurt').animate([{ opacity: 0 }, { opacity: k, offset: .03 }, { opacity: k * .72, offset: .4 }, { opacity: 0 }], sec * 1000); };
function daze(h) {
  S.daze = { t: 0, d: 1 + clamp((h - HIGH) / 50, 0, 1) * .9 }; P.air = false; P.vy = P.buf = P.speed = 0; S.ahead = S.cloth = null; S.stress = Math.min(1, S.stress + .06); A.ring(S.daze.d); hurt(.55 + .45 * clamp((h - HIGH) / 50, 0, 1), S.daze.d + .8);
  if (!S.bag.length) return say('脑袋嗡嗡的……', S.daze.d + 1);
  const kind = S.bag.pop(), f0 = F(); let a = f0; for (let i = 0; i < 12; i++) { const b = f0 + (i % 2 ? 1 : -1) * (.5 + i * .26), x = P.x - Math.sin(b) * 10, z = P.z - Math.cos(b) * 10; if (Math.abs(Room.top(x, z, P.f, 2) - P.f) < 1.5 && !Room.wall(x, z, P.f) && !Room.wall(P.x - Math.sin(b) * 5, P.z - Math.cos(b) * 5, P.f)) { a = b; break; } } // 往空地上滚，别滚进墙里或床沿外
  drawSeeds(); A.pop(); const s = addFood(kind, P.x - Math.sin(a) * 3, P.f + 1.5, P.z - Math.cos(a) * 3, 24, -Math.sin(a) * 13, -Math.cos(a) * 13); s.wait = 1; if (S.walk && S.walk.got) S.walk.got = 0; say(tr('脑袋嗡嗡的……{0}飞出去了。', tr(FOOD[kind].n)), S.daze.d + 1.6);
}
function dazing(dt) {
  const q = S.daze; q.t += dt; P.tap = false; P.sp = true; S.lay = false; P.flat = lerp(P.flat, 1, Math.min(1, dt * 16)); P.h = lerp(P.h, 1.5, Math.min(1, dt * 14)); P.f = lerp(P.f, ground(P.x, P.z, P.f), Math.min(1, dt * 14)); P.y = P.f + P.h;
  if (q.t >= q.d) { S.daze = null; Hamster.doShake(); if (q.soft) return; setTimeout(() => S.mode === 'play' && !S.daze && ['sleep', 'sit'].includes(own.st) && once('daze', '下次先找软的地方落脚，或者抓着布滑下去。', 5), 1500); }
}
// 站在高处的边上提醒一声。仓鼠看不出下面有多深，画面里也只是一片糊。
// 照真的掉下去算一遍：边上有布能勾住就会滑下去，底下是软的也没事，这两种都不提醒。每 .12 秒算一次就够
let cliffT = 0, cliffA = false;
function cliff() {
  if (S.zone !== 'room' || P.vy || P.f <= HIGH) return null; if (Math.abs(S.t - cliffT) > .12) { cliffT = S.t; cliffA = falls(); } return cliffA ? { id: 'cliff', label: '太高了，会摔懵', off: true } : null;
}
function falls() {
  const s = -Math.sin(F()), c = -Math.cos(F()); let x = P.x, z = P.z, y = P.f, d = 0;
  for (; d < 6; d += .75) { x = P.x + s * d; z = P.z + c * d; if (Room.wall(x + s, z + c, P.f)) return false; if (P.f - Room.top(x, z, P.f, 2) > 3) break; } if (d >= 6) return false;
  for (let i = 0, v = 0, top = y; i < 40; i++) {
    const nx = x + s * .72, nz = z + c * .72; if (!Room.wall(nx, nz, y)) { x = nx; z = nz; } v -= 10.4; const ny = y + v * .04, g = Room.top(x, z, y, 2.4);
    if (ny <= g) { const w = Room.surface(x, z, g); return top - g > HIGH && w !== 'cloth' && (!!w || !onRug(x, z)); } y = ny;
    for (let k = 0; k < 8; k++) if (Room.soft(x + Math.cos(k * .785) * 3.3, z + Math.sin(k * .785) * 3.3, y, 1)) { v = -30; top = y; break; }
  } return false;
}
function squeezing(dt) {
  const q = S.squeeze, i = q.in; q.t += dt / 1.7; const k = ez(q.t); P.x = lerp(q.x, cx + (i ? 30 : 42), ez(q.t * 1.3 - .3)) + Math.sin(q.t * 26) * .12; P.z = lerp(q.z, cz - 7, ez(q.t * 2)); P.f = i ? lerp(TOPY, ROOF, ez(q.t * 1.6 - .6)) : lerp(ROOF, TOPY, ez(q.t * 1.5)); P.y = P.f + lerp(P.h, EYE, k);
  P.by = P.yaw += angle((i ? 1 : -1) * Math.PI / 2 - P.yaw) * dt * 6; P.pitch = lerp(P.pitch, 0, dt * 5); P.grip = Math.sin(k * Math.PI); $('squeeze').style.opacity = Math.sin(k * Math.PI) * .9 * (1 - P.tk); /* 脸被挤住的黑边只属于鼠眼 */
  if (q.t >= 1) { S.squeeze = null; $('squeeze').style.opacity = 0; P.vy = 0; if (i) { S.zone = 'cage'; P.f = ROOF; say(S.bag.length ? '到家了。回窝里，把吃的吐出来。' : '到家了。', 4.5); } else { S.zone = 'room'; Track.begin(0); P.f = TOPY; lastX = P.x; lastZ = P.z; if (!S.landed) { S.landed = true; S.trips++; S.buzz = 55; } if (!once('out', '出来了！那条毛巾一直垂下去，勾得住。回来也走这儿。', 5.5)) say('又出来了。'); } drawSeeds(); }
}

// ---------- 主循环 ----------
let amb = 2, rungA = 0, lidA = 0;
function update(dt) {
  S.t += dt; if (sayT > 0 && (sayT -= dt) <= 0) $('thought').classList.remove('on');
  for (const d of dust) if (d.l > 0) { d.l -= dt; d.v.y -= 40 * dt; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += dt * 9; if (d.l <= 0) d.m.visible = false; }
  Room.nuts.tick(dt); if (S.zone === 'room' && S.mode === 'play' && S.phase === 'night' && sayT <= 0 && P.f < 3 && Math.hypot(P.x - Room.nuts.x, P.z - Room.nuts.z) < 13) { if (S.nut.clip) once('nutClip', '夹上了。……他知道是我。', 5); else if (!S.nut.open) once('nut', '坚果！就隔着一层塑料。', 4.5); }
  for (const s of seeds) { if (s.wait > 0) s.wait -= dt; if (s.m.glow) { const q = s.m.position, n = clamp(1.25 - Math.hypot(q.x - P.x, q.z - P.z, (q.y - P.y) * .8) / 45, 0, 1); s.m.glow.material.opacity = n * (S.phase === 'night' ? .3 : .1) * (1 + Math.sin(S.t * 2.4 + q.x) * .25); } if (s.bury) continue; if (s.grow) { const q = s.m.position, dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz) || 1, a = S.zone === 'cage' ? clamp(1.35 - d / 4.6, 0, 1) * .75 : 0; s.a = lerp(s.a || 0, a, Math.min(1, dt * 9)); s.m.rotation.set(dz / d * s.a, s.ry, -dx / d * s.a + (calm ? 0 : Math.sin(S.t * 1.7 + q.x) * .025)); if (d < 15 && S.mode === 'play') once('sprout', '湿木屑里冒了棵苗。……是我忘了吃的那颗瓜子。', 5); } const p = s.m.position, g = floorAt(s); if (p.y > g + .05) { s.vy -= 90 * dt; p.y += s.vy * dt; p.x += s.vx * dt; p.z += s.vz * dt; if (p.y <= g) { p.y = g; s.vy = s.vx = s.vz = 0; if (S.mode === 'play' && !s.quiet) A.step('bed'); s.quiet = false; } } else p.y = g; }
  lidA = lerp(lidA, own.st === 'grab' && S.zone === 'cage' ? 9 : S.gap + S.bite, Math.min(1, dt * 9)); if (own.st !== 'visit') lid.rotation.z = lidA * .17;
  const w = Math.min(1, S.cover / 2.5) * (S.cover > 0 ? 1 : 0); const rv = w * 4.2 * (1 + S.rev * 1.2) * dt; if (!S.fling && !(S.wheel && P.speed > 1)) S.rev = Math.max(0, S.rev - dt * .14); World.spinG.rotation.z -= rv; rungA += rv; if (rungA > .5) { rungA = 0; const v = S.zone === 'cage' ? 1 : .35; const far = S.zone === 'room', wave = far && S.t - wheelT > 1.5; if (wave) wheelT = S.t; hear('wheel', wave ? .4 : 0, () => { A.rung(v); if (Math.random() < .55 + S.rev * .45) A.squeak(v, S.rev); }); }
  if (S.mode === 'play') {
    if (own.st !== 'grab') { if (S.squeeze) squeezing(dt); else if (own.st === 'ride' || own.st === 'fetch' || own.st === 'peer' || own.st === 'swap' && own.t > 2.4) { P.speed = 0; } else { if (own.pat && !own.gave) { P.speed = 0; } else if (S.fling) flinging(dt); else if (S.daze) dazing(dt); else move(dt); } }
    if (S.mode !== 'play') return;
    S.hid = S.zone === 'room' && !S.den && shaded(); owner(dt); if (S.mode !== 'play') return; interact(dt); feel(dt);
    if (S.phase === 'day') {
      if (own.st === 'away' && !S.visitedDay && S.t > S.visitAt) { S.visitedDay = S.visited = true; own.leave = own.pat = own.gave = own.palm = 0; own.pry = null; setOwn(bedDay(S.day) && !S.calls && !S.fed ? 'swap' : 'visit'); }
      if (own.st === 'away' && S.peekAt && S.t > S.peekAt) { S.peekAt = 0; setOwn('peek'); }
      if (own.st === 'away' && S.showAt && S.t > S.showAt) { S.showAt = 0; setOwn('show'); }
      if (S.day > 1 && own.st === 'away' && !S.visitedDay && S.t > 9 && S.visitAt - S.t > 6 && sayT <= 0 && !S.calls && !S.seen.has('call')) once('callHint', '他还没来。去角落里挠玻璃，他听得见。', 5.5);
      if (S.nestHint > 0 && (S.nestHint -= dt) <= 0) say('困了。回木屋里睡一觉，等天黑。', 5);
      if ((amb -= dt) < 0) { amb = rnd(3, 7); hear('win', 0, A.bird); }
    } else if (own.st !== 'peer') {
      if (inPail()) { if (!S.pailT) say(S.seen.has('pail') ? '……又是这个桶。' : '滑进来了。……壁好滑，爬不上去。', 4.5); S.seen.add('pail'); S.pailT += dt; } else S.pailT = 0;
      S.visitedDay = false; S.night += dt; if (own.st === 'sleep') doze(dt);
      if ((amb -= dt) < 0) { amb = rnd(1.2, 2.6); hear('win', 0, A.cricket); }
      if (S.zone === 'room' && own.st === 'sleep' && !S.squeeze && (S.buzz -= dt) <= 0) { S.buzz = 60; rouse(true); }
      if (S.night >= NIGHT && own.st !== 'grab') { if (inPail()) { if (own.st === 'sleep') pailed(); } else if (S.zone === 'room') caught('dawn'); else if (own.st === 'sleep') endNight(); } else if (S.zone === 'room' && S.night > NIGHT - 60) once('late' + S.day, '天快亮了。该往回走了。', 5);
      const mins = 23 * 60 + Math.floor(Math.min(1, S.night / NIGHT) * 42) * 10, ck = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`; $('clock').textContent = ck; World.setClock(ck); drawEye(dt);
    }
  }
}
// 压力：不给数字。心跳、呼吸、视野变窄，都是你自己的感觉
// 仓鼠的心一秒跳五六下，听起来不是咚、咚，是一串很轻的突突突。
// 屏幕边缘的暗角不跟着一下一下闪：这个频率的闪烁会让人不舒服，所以只让它慢慢起伏
let beat = 0, pulse = 0, pant = 0;
function feel(dt) {
  const day = S.phase === 'day', bad = !day && own.st !== 'sleep', d = S.wheel && P.speed > 1 ? -.075 : P.dig > .3 ? -.03 : bad ? hidden() || inNest() ? .01 : .06 : inNest() ? -.02 : S.zone === 'cage' && day ? .003 : -.006;
  S.stress = clamp(S.stress + d * dt, 0, 1); const s = clamp((S.stress - .45) / .4, 0, 1); P.fear = lerp(P.fear, s, Math.min(1, dt * 2.5)); pulse = .5 + .5 * Math.sin(performance.now() / 420);
  const hb = bad ? Math.max(s, .35) : s; if (bad && own.st === 'warn') beat = .3; // 他睁眼、配乐一收，紧接着就听见自己的心跳
  const edge = !day && own.st === 'sleep' && zz === 2 && S.mode === 'play'; tense = lerp(tense, edge ? 1 : 0, Math.min(1, dt * (edge ? 5 : 1.4))); if (edge && hb <= .3 && (beat -= dt) < 0) { beat = .3; A.heart(.34); } // 他快醒了：心跳先轻轻地起来
  if (hb > .3 && (beat -= dt) < 0) { beat = lerp(.23, .155, hb); if (own.st !== 'warn') A.heart(lerp(.45, 1, hb)); }
  if (s > .55 && (pant -= dt) < 0) { pant = lerp(.52, .38, s); if (own.st !== 'warn') A.breath(s); }
  $('fear').style.opacity = Math.max(P.fear * (.72 + (calm ? 0 : pulse * .28)), own.st === 'sleep' ? tense * .6 : 0); if (day && S.stress > .68 && own.st === 'away') once('tight', '心跳好快。去跑轮，或者在沙盆里打个滚。', 5.5);
}
let eyeO = 0, breath = 0;
function drawEye(dt) { // 只在他醒着时睁开。睡着时藏起来，睡得多沉要自己听（doze）
  const up = own.st !== 'sleep', o = eyeO = lerp(eyeO, up ? 1 : 0, Math.min(1, dt * 8)), y = lerp(24, 1, o), d = `M4 14Q24 ${y} 44 14Q24 27 4 14Z`; $('watch').classList.toggle('on', up);
  $('eclip').setAttribute('d', d); $('ewhite').setAttribute('d', d); $('elid').setAttribute('d', `M4 14Q24 ${y} 44 14M4 14Q24 27 44 14`);
  if (up) { const safe = S.zone === 'room' && own.st !== 'grab' && (hidden() ? '照不到你' : blob() ? '像一团毛' : ''), l = tr(safe || '醒了'), c = safe ? '#9fe0ca' : '#ff7d61'; $('elid').setAttribute('stroke', c); if ($('mood').textContent !== l) $('mood').textContent = l; $('mood').style.color = c; }
  $('spin').style.opacity = clamp(S.cover / 3, 0, 1); $('spinG').style.stroke = S.rev > .3 && (S.wheel || S.fling) ? '#ffb37a' : ''; $('spinG').setAttribute('transform', `rotate(${World.spinG.rotation.z * -57.3 % 360} 17 17)`);
}
// 第三人称镜头：跟在身后绕着它转。挡在中间的东西变网点（world.js），只有镜头自己要钻进实心东西里时才往前收
const hv = new T.Vector3(), hu = new T.Vector3(), cq = new T.Quaternion(), ce = new T.Euler(0, 0, 0, 'YXZ');
// 进了木屋，镜头不跟进去：里面太窄，只能贴着毛拍。留在外面，把挡着的墙和屋顶整片变透，像看娃娃屋（nw：洞开多大）
function orbit(dt, k, sh) {
  P.nw = lerp(P.nw || 0, inNest() ? 1 : 0, Math.min(1, dt * 6)); P.fw = lerp(P.fw || 0, S.fling && !S.fling.spin ? 1 : S.wheel ? ez((S.rev - .25) / .6) : 0, Math.min(1, dt * (S.wheel ? 5 : 3))); // fw：轮子越转越急，镜头先拉远，翻那一圈才看得全
  const pk = P.pk = lerp(P.pk || 0, inPail() ? 1 : 0, Math.min(1, dt * 4)), pe = P.pe = lerp(P.pe || 0, own.st === 'peer' ? 1 : 0, Math.min(1, dt * 4)); // 掉进桶里，从桶口往下看才看得见自己；他探头进来时退远一点，脸和桶都在画面里
  const held = own.st === 'ride' || own.st === 'fetch' || own.st === 'sit' && own.t < 1, ride = own.st === 'ride' && own.t > 1.5, cage = S.zone === 'cage' && !ride, want = lerp(lerp((innerWidth > innerHeight ? 16.5 : 21) * (held ? 2.05 : 1) * (1 + .75 * P.fw), 27, pk), innerWidth > innerHeight ? 60 : 72, pe), // 在手上拉高拉远些，手、袖子和房间都看得见
     yaw = P.yaw, el = lerp(lerp(clamp((held ? .68 : .47) - P.pitch * .95, .03, 1.32), clamp(1.14 - P.pitch * .3, .95, 1.3), pk), .74, pe) /* 从头顶上方看过去：再低，身体会挡住正前方的脚印 */, y0 = P.py + 3.1 + 7 * P.fw, cy = Math.sin(el), ch = Math.cos(el), sx = Math.sin(yaw), sz = Math.cos(yaw), at = d => [P.x + sx * ch * d, y0 + cy * d, P.z + sz * ch * d];
  let d = want; const bad = ([x, y, z]) => Math.abs(x) > 185 || Math.abs(z) > 155 || (cage && !inNest() && P.f < ROOF - 2 && y < ROOF + .6 && inBox(L(13, 39.4, -21, -.4), x, z)) || (cage ? z < cz - 25 && Math.abs(x - cx) < 49 ? false : y < soil.height(x - cx, z - cz) + .8 && Math.abs(x - cx) < 50 && Math.abs(z - cz) < 26 || y > TOPY - 2.4 && P.f < TOPY - 4 && P.lift < 1 : y < 1 || !!Room.wall(x, z, y - 2.2)); while (d > 6.5 && bad(at(d))) d -= .5;
  P.dist = lerp(P.dist, d, Math.min(1, dt * (d < P.dist ? 14 : 3))); const c = at(P.dist); c[0] = clamp(c[0], -186, 186); c[2] = clamp(c[2], -156, 156);
  cam.position.lerp(hv.set(c[0] + rnd(-sh, sh) * .3, Math.max(.7, c[1] + rnd(-sh, sh) * .5), c[2]), k); ce.set(-el + lerp(.13 + Math.max(0, P.pitch - .34) * .9 * (1 - pk), .4, pe), yaw, 0); cam.quaternion.slerp(cq.setFromEuler(ce), k);
  cam.updateMatrixWorld(); const q = World.seeThru; hv.set(P.x, P.f + P.lift + 1.9, P.z).applyMatrix4(cam.matrixWorldInverse); q.uHC.value.set(hv.x, hv.y, hv.z, own.st === 'ride' || S.den ? 0 : clamp(k * 2 - 1, 0, 1) * (1 + P.nw)); /* 在手上不打洞，不然托着它的手会缺一块 */ hu.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); hv.set(P.x, P.f + 1.2, P.z).applyMatrix4(cam.matrixWorldInverse); q.uHU.value.set(hu.x, hu.y, hu.z, hv.dot(hu));
}
// 把玩法状态翻译成仓鼠的动作。鼠眼视角里身体不画，但影子还在：低头能看见自己的影子
const freeAhead = (dx, dz) => { for (let d = 1.6; d < 4.4; d += .4) { const x = P.x + dx * d, z = P.z + dz * d; if (S.zone === 'cage' ? Math.abs(x - cx) > 49.4 || Math.abs(z - cz) > 25.4 || ground(x, z, 99) > P.f + 2.6 : solidAt(x, z, P.f)) return d; } return 4.4; };
function puppet(dt, k) {
  World.face.value.set(Math.sin(P.by), Math.cos(P.by)); World.tread.value.set(P.x, P.z, P.f + P.lift < 3 ? 1 : 0); World.press.value.set(P.x, P.z, S.zone === 'cage' && P.f + P.lift < 19 ? 1 : 0);
  Hamster.mode(k > .3 ? 'full' : S.mode === 'play' && own.st !== 'ride' ? 'shadow' : 'none'); P.py = P.warp ? P.f : lerp(P.py, P.f + P.lift, Math.min(1, dt * 11));
  const c = S.climb, h = S.hang, u = c ? clamp(c.u, 0, 1) : 0, yaw = c ? c.yaw : h ? Math.atan2(-h.dx, -h.dz) : P.by, dx = -Math.sin(yaw), dz = -Math.cos(yaw), st = clamp((P.h - EYE) / (EYE_UP - EYE), 0, 1);
  let tilt = 0, off = 0, y = P.f + P.lift, reach = 0, edge = null; const wall = Math.max(P.scr, P.grip * (S.drag ? .35 : 0));
  if (h) { tilt = 1.38; off = 1.9; y += 1.2; } else if (c && c.grab) { tilt = (1.2 + .5 * (1 - ez(u / .22))) * (1 - ez((u - .66) / .3)); off = 1.9 * ez((u - .1) / .2) * (1 - ez((u - .6) / .3)); edge = { y: c.top - y, z: c.d - (c.go || 0) - P.back + .4, w: ez(u / .08) * (1 - ez((u - .7) / .2)), nod: ez((u - .28) / .2) * (1 - ez((u - .7) / .2)) }; } // 前爪钉在边上，后腿乱蹬
  else if (c) { tilt = 1.15 * ez(u / .16) * (1 - ez((u - .62) / .3)); off = 1.3 * ez(u / .2) * (1 - ez((u - .5) / .3)); reach = 1 - ez(u / .3); }
  else if (own.st === 'ride') { y += calm ? 0 : Math.sin(own.t * 4.2) * .35; tilt = -.12 * Math.cos(P.by - own.ph); } // 跟着手一起晃，顺着手心的坡度趴
  else if (!S.wheel && !S.den && !P.vy && S.mode === 'play') { // 顺着地面的坡度趴；鼻子快碰到墙就往后缩一点，不插进墙里
    const g1 = ground(P.x + dx * 2.6, P.z + dz * 2.6, P.f), g2 = ground(P.x - dx * 2.6, P.z - dz * 2.6, P.f), a = Math.abs(g1 - P.f) < 2.7 ? g1 : P.f, b = Math.abs(g2 - P.f) < 2.7 ? g2 : P.f; tilt = Math.atan2(a - b, 5.2); y = Math.max(y, (a + b) / 2 + P.lift) - (P.warp ? 0 : 0); off = -clamp(4.4 - freeAhead(dx, dz), 0, 2.4) * (1 - st) * .85;
  } if (S.sip) off = .2; /* 让水嘴正好碰到嘴唇，鼻子不插进去 */ P.back = lerp(P.back, off, Math.min(1, dt * 12)); if (S.fling && !S.fling.spin) y = B + 1.5; if (S.wheel) y = B + 1.5 * clamp(S.wheelOut ? 1 - S.wheelOut / .3 : S.wheelT / .3, 0, 1); if (P.vy) tilt = P.air ? clamp(P.vy / 43 * .42, -.32, .42) : -.25;
  const lk = angle(P.yaw - P.by), pat = own.st === 'visit' && own.pat && !own.gave, dark = S.phase === 'night' && own.st !== 'sleep';
  // 情绪都写在脸上：被摸、吃到东西眯眼；白天没人管就犯困；闻到吃的、有人来就好奇；使劲时皱着脸
  const ea = P.heard; if (ea) ea.t -= dt; const still = P.speed < 1, food = still && seeds.some(q => q.zone === S.zone && !q.bury && Math.hypot(q.m.position.x - P.x, q.m.position.z - P.z) < 13); P.glee = P.stuff > .1 ? 1 : Math.max(0, (P.glee || 0) - dt * .4); const vis = own.st === 'visit' || own.st === 'ride' || own.st === 'sit';
  Hamster.tick(dt, { beam: pat || undefined /* 被摸的时候一直眯着眼笑 */, joy: pat ? 1 : Math.max(own.palm ? .45 : 0, P.glee * .7, S.roll > 0 ? .6 : 0), chew: P.glee > 0 && P.glee < 1 ? 1 : 0, sleepy: S.phase === 'day' && own.st === 'away' && still && !(ea && ea.t > 0) && S.zone === 'cage' ? .55 : 0, keen: dark ? 0 : food ? .8 : vis ? .5 : 0, strain: S.squeeze || S.drag || edge ? 1 : 0, edge, hear: ea && ea.t > 0 ? { a: clamp(angle(Math.atan2(P.x - ea.x, P.z - ea.z) - P.by), -1.4, 1.4), v: ea.v * Math.min(1, ea.t) } : null, warp: P.warp, x: P.x + dx * P.back - Math.sin(P.wa) * WHEEL_R, y: y + P.scr * .4 + (1 - Math.cos(P.wa)) * WHEEL_R, spin: P.wa + (S.fling?.spin && !calm ? ez(S.fling.t) * TAU : 0), z: P.z + dz * P.back, yaw, tilt: tilt + P.scr * .55, speed: h ? Math.abs(h.v || 0) : c ? 9 : P.speed, step: h ? P.hp * 1.4 : c ? c.grab ? c.st : u * 11 : P.step, climb: !!(h || c), cheeks: S.cheeks / MAXC, flat: S.den ? .28 : Math.max(P.flat, pat ? Math.sin(Math.min(1, (own.t - own.pat) / 2.2) * Math.PI) * (.4 + .1 * Math.sin(own.t * 9)) : 0) /* 手指一按就扁下去，跟着一下一下的抚摸起伏 */, rear: Math.max(st, S.drag ? 0 : P.grip * .8), pitch: S.tp ? P.pitch * .7 : 0, look: Math.abs(lk) < 1.9 && !S.wheel ? lk : 0, dig: P.dig, reach: Math.max(reach, wall), scr: P.scr > .3, air: P.vy && P.air ? clamp(P.vy / 43, -1, 1) || .1 : 0, roll: S.roll > 0 ? Math.max(.001, Hamster.BATH - S.roll) : 0, drink: P.sip = lerp(P.sip || 0, S.sip && S.sip.t > .3 ? 1 : 0, Math.min(1, dt * 9)), sipUp: clamp((B - P.f) * .13, -.12, .4), dizzy: S.daze ? P.dz : 0, shutD: S.daze ? S.daze.t < S.daze.d * .55 ? 1 : 0 : 0, eye: 1 - k, stuff: P.stuff > 0 ? Math.min(1, P.stuff * 5) : 0, fear: Math.max(P.fear, dark ? .5 : 0), busy: pat || dark || own.st === 'visit' && own.palm });
  P.stuff = Math.max(0, (P.stuff || 0) - dt); if (S.rolled && S.roll <= 0) { Hamster.doShake(); S.shed = .75; A.rustle(); } S.rolled = S.roll > 0; P.warp = false; // 滚完抖一抖沙子
  if (S.shed > 0) { S.shed -= dt; if ((sandT -= dt) < 0) { sandT = .05; puff(P.x + rnd(-1.5, 1.5), P.f + 3, P.z + rnd(-1.5, 1.5), 3, World.M.sand, 13); } }
}
// 鼠眼：十厘米内清楚，三十厘米外只剩色块。只有主人在跟前和散步时放宽，不然看不清他的脸，也记不住路
const eye = { a: 11, b: 42, far: 1 };
function sight(dt, tz) {
  const near = ['visit', 'ride', 'sit', 'fetch', 'peek', 'show', 'look', 'grab', 'swap', 'peer'].includes(own.st), [a, b, f] = near ? [16, 92, .75] : S.phase === 'day' ? [11, 42, 1] : [10, 34, 1], e = Math.min(1, dt * 1.6), m = Post.mix.uniforms, q = Post.fin.uniforms;
  eye.a = lerp(eye.a, a, e); eye.b = lerp(eye.b, b, e); eye.far = lerp(eye.far, f, e); { const z = (1 + .4 * tz) * (1 - .74 * (P.dz || 0) * (1 - tz * .75)); m.rng.value.set(eye.a * z, eye.b * z); } m.foc.value = 1; q.far.value = eye.far; q.dich.value = lerp(q.dich.value, S.dich ? 1 : 0, Math.min(1, dt * 6)); // 第三人称多给四成：从身体中心量，身子自己就占掉五厘米
  cam.updateMatrixWorld(); hv.set(P.x, P.f + P.lift + 2.5, P.z).applyMatrix4(cam.matrixWorldInverse); m.ctr.value.set(hv.x, hv.y, hv.z, tz); const me = { x: lerp(cam.position.x, P.x, tz), y: lerp(cam.position.y, P.f + P.lift + EYE, tz), z: lerp(cam.position.z, P.z, tz), by: P.by }; if (S.mode === 'play') listen(dt); Sense.tick(S.mode === 'play' ? dt : 0, cam, cam.rotation.y, P.ear || 0, S.phase === 'day' && S.zone === 'cage' && own.st !== 'away' && own.st !== 'peek' ? 0 : 1, me, tz);
  // 腮帮子越满，吃的香气越淡，自己的脚印越清楚：同一时间只有一样在带路
  const held = BUSY.includes(own.st) || S.squeeze || inNest(), top = Nose.tick(S.mode === 'play' ? dt : 0, cam, cam.rotation.y, seeds.filter(s => s.zone === S.zone && !(s.wait > 0)).concat(S.zone === 'room' && !S.nut.open && !S.nut.clip && Math.hypot(P.x - 15, P.z - 129) > 16 /* 到跟前就散开，不挡着洞里的坚果 */ ? scent : []), (.05 + .95 * (P.ear || 0)) * (1 - .9 * S.cheeks / MAXC) ** 2, held ? 0 : 1, me, tz);
  Glint.tick(S.mode === 'play' ? dt : 0, seeds.filter(s => s.zone === S.zone && !(s.wait > 0) && S.cheeks + FOOD[s.kind].s <= MAXC), held || S.mode !== 'play' ? 0 : 1, me, S.phase === 'day' ? 1 : 0);
  const out = S.zone === 'room' && !held, lv = .05 + .95 * (P.ear || 0), old = Track.tick(S.mode === 'play' ? dt : 0, P.x, P.f, P.z, lv * (S.cheeks ? .7 + .5 * S.cheeks / MAXC : .5), out ? 1 : 0, tz);
  if (out && S.mode === 'play' && !S.climb && !S.den && !P.vy) Track.step(P.x, P.f, P.z, F(), S.hang, Math.hypot(P.x + 60, P.z + 117, P.f - 42));
  if (old && S.cheeks && sayT <= 0 && S.mode === 'play') once('track', '是自己的味道。跟着它就能回家。', 5);
  if (S.mode === 'play' && S.phase === 'day' && S.t > 2.5 && sayT <= 0) once('blur', '鼻子跟前才看得清。远的，靠听、靠闻。', 5);
  if (top > .3 && sayT <= 0 && S.mode === 'play' && S.zone === 'room') once('nose', '有香味飘过来。顺着它走。', 5);
}
function view(dt) {
  const t = performance.now() / 1000; World.tick(t); Room.abed(World.sleeper.visible); { // 胸口鼓起来的那一下，就是呼噜盖得住你的那一下；快醒时几乎不动
    const nap = own.st === 'sleep' && S.mode === 'play', L = snL + 1.3, b = nap ? snA < L ? Math.sin(Math.PI * snA / L) : 0 : .5 + .5 * Math.sin(t * 1.45); breath = lerp(breath, b * (nap && zz ? .55 : 1), Math.min(1, dt * 7)); turnK = lerp(turnK, turnTo, Math.min(1, dt * 3.2)); turnA += dt; const w = turnA < 1.5 ? Math.sin(turnA / 1.5 * Math.PI) : 0;
    World.sleeper.scale.setScalar(1 + breath * .015); World.sleeper.rotation.y = turnK; World.tuck.fists.forEach(h => h.visible = World.sleeper.visible); /* 坐起来以后，被沿上不能还留着两只手 */ World.tuck.scale.y = 1 + breath * .05; World.tuck.position.y = 50 + w * .9; World.tuck.rotation.z = w * Math.sin(turnA * 9) * .022; }
  if (S.mode === 'title' || S.mode === 'end' && !$('end').hidden) { // 标题和结局：它就蹲在那儿，自己洗脸、张望、抖毛
    const wide = innerWidth > innerHeight, full = S.endK === 'full', door = S.mode === 'end' && !full; Hamster.mode('full'); Hamster.tick(dt, S.stage); World.seeThru.uHC.value.w = 0; Post.mix.uniforms.rng.value.set(70, 260); Post.mix.uniforms.foc.value = .75; Post.fin.uniforms.far.value = Post.mix.uniforms.ctr.value.w = 0; { const q = Post.fin.uniforms.dich; q.value = lerp(q.value, S.dich && S.mode === 'title' ? 1 : 0, Math.min(1, dt * 6)); } /* 首页直接预览色盲；结局保持原色 */ Sense.clear(); Sense.tick(dt, cam, 0, 0, 0); Nose.tick(dt, cam, 0, [], 0, 0, P, 0);
    if (door) { cam.position.set(wide ? 116 : 122, 7, 108); cam.lookAt(wide ? 116 : 124, wide ? 8 : 3, 150); } else { const e = S.mode === 'end'; cam.position.set(cx + (wide ? e ? 3 : -1 : e ? 7 : 2), 19, cz + (wide ? 49 : 60)); cam.lookAt(cx + (wide ? e ? 1 : -3 : e ? 8 : 3.5), wide ? 18.5 : 12, cz + 18); } return;
  }
  if (S.mode === 'end') return;
  P.dz = lerp(P.dz || 0, S.daze ? 1 - .45 * ez((S.daze.t / S.daze.d - .5) * 2) : 0, Math.min(1, dt * (S.daze ? 18 : 3.5))); const wob = calm ? 0 : P.dz * (.13 + Math.sin(t * 3.4) * .06); // 摔懵：歪着头，画面慢慢晃
  P.shake = Math.max(0, (P.shake || 0) - dt); const sh = P.shake && !calm ? P.shake * .7 : 0, bob = calm ? 0 : Math.min(1, P.speed / 20);
  const cl = S.climb, cu = cl ? clamp(cl.u, 0, 1) : 0, hump = (a, b) => Math.sin(clamp((cu - a) / (b - a), 0, 1) * Math.PI), e8 = Math.min(1, dt * 10); // 爬：先抬头看边，翻上去时低头
  P.cp = lerp(P.cp, cl && !calm ? .2 * hump(0, .55) - .3 * hump(.5, 1) : S.hang ? S.hang.cp || 0 : 0, S.hang ? e8 * .4 : e8); P.cr = lerp(P.cr, cl && !calm ? Math.sin(cu * TAU * 2.2) * .05 : 0, e8); P.cg = lerp(P.cg, cl && cu < .9 ? Math.max(0, Math.cos(P.yaw - cl.yaw)) : hg0(), Math.min(1, dt * 14)); if (cl) P.rim = cl.top;
  const hg = S.hang ? 1 : 0; const pit = P.pitch + P.cp - (P.sill || 0) * .34, fv = lerp(FOV(), innerWidth > innerHeight ? 50 : 62, ez(P.tk)) - (calm ? 0 : P.fear * 9 + pulse * P.fear * 1.5) * (1 - P.tk * .6); if (Math.abs(cam.fov - fv) > .04) { cam.fov = fv; cam.updateProjectionMatrix(); }
  if (hg) { P.hx = S.hang.dx; P.hz = S.hang.dz; } P.hb = lerp(P.hb || 0, hg * 3.6 * P.cg, Math.min(1, dt * 5)); // 镜头离布远一点，才看得见两边和顶
  const tk = P.tk = clamp(P.tk + (third() ? dt : -dt) / .42, 0, 1), tz = ez(tk);
  cam.position.set(P.x - (P.hx || 0) * P.hb + rnd(-sh, sh) * .4, P.y + P.scr * (calm ? .4 : .5 + Math.sin(t * 13) * .22) + P.lift + P.bump + Math.abs(Math.sin(P.step)) * .28 * bob + rnd(-sh, sh), P.z - (P.hz || 0) * P.hb); cam.rotation.set(pit + rnd(-sh, sh) * .05, P.yaw, calm ? 0 : Math.sin(P.step) * .008 * bob + P.cr + wob + (hg && !calm ? Math.sin(P.hp) * .03 : 0));
  if (P.wa > .001) { const a = P.wa, h = P.h; cam.position.x += Math.sin(a) * (h - WHEEL_R); cam.position.y += (1 - Math.cos(a)) * (WHEEL_R - h); cam.rotation.x -= a; } // 粘在轮子上：脚在轮壁，头朝着轴心
  if (tz > 0) orbit(dt, tz, sh); else World.seeThru.uHC.value.w = 0; sight(dt, tz);
  puppet(dt, tz); Hamster.faceTo(cam); lump(dt);
  // 身体：走路时爪子交替、抓栏杆时抬起、胡须一直在动
  body.k = lerp(body.k, S.cheeks / MAXC, Math.min(1, dt * 6)); const gp = P.grip, ts = performance.now() / 1000;
  // 前爪长在下巴底下，比鼻子还看不见，所以走路、站着时都在画面外。
  // 只有真伸到脸前面（刨、抓、挠、爬、起跳）或者低头看的时候才露出来：这时候它是在告诉你手上正在干什么
  body.up = lerp(body.up, Math.max(Math.min(1, P.dig * 3), gp, P.scr, P.cg, P.vy && P.air ? 1 : 0, clamp((-P.pitch - .55) / .3, 0, 1)), Math.min(1, dt * 10)); const drop = (1 - body.up) * (cam.aspect > 1 ? 1.6 : 2.4);
  body.paws.forEach((p, i) => { const s = i ? 1 : -1, ph = P.step + (i ? 0 : Math.PI); p.position.set(s * lerp(1.15, .7, gp), lerp(-1.62 + Math.max(0, Math.sin(ph)) * .28 * bob - P.dig * .15 + P.dig * Math.sin(ts * 26 + (i ? 0 : Math.PI)) * .3, -.95, gp) - P.pitch * .5 * (1 - gp) - drop, lerp(-2.6 - Math.cos(ph) * .5 * bob + P.dig * Math.cos(ts * 26 + (i ? 0 : Math.PI)) * .5, -2.5, gp)); p.rotation.x = gp * .9;
    const st = clamp((P.h - EYE) / (EYE_UP - EYE), 0, 1) * (1 - gp) * (1 - P.cg); if (st > .01) { p.position.lerp(tmpP.set(s * .62, -1.3 - drop, -2.1), st); p.rotation.x += st * .75; } // 站起来：前爪收在胸前
    if (P.scr > .01) { p.position.lerp(tmpP.set(s * .75, -.55 + Math.sin(ts * 21 + (i ? 0 : Math.PI)) * .28, -2.35), P.scr); p.rotation.x = lerp(p.rotation.x, .75, P.scr); } // 够不着：在墙上挠
    if (P.cg > .01) { const h = (P.rim ?? 0) - cam.position.y + .1, y = hg ? -.75 + Math.sin(P.hp + (i ? 0 : Math.PI)) * .55 : clamp(h * Math.cos(pit) - 2.4 * Math.sin(pit), -1.85, .75) + Math.max(0, Math.sin(cu * TAU * 2.6 + (i ? 0 : Math.PI))) * .16; p.position.lerp(tmpP.set(s * .78, y, -2.45), P.cg); p.rotation.x = lerp(p.rotation.x, clamp((y + 1.6) * .38, 0, .75), P.cg); } // 爪子钉在边沿上，身体往上走
  });
  const tw = Math.sin(ts * 11) * (Math.sin(ts * .9) > 0 ? 1 : .15);
  body.whisk.forEach(m => { const { s, k } = m.userData; m.rotation.z = s * (tw * .03 + Math.sin(ts * 2 + k) * .02 + gp * .05); const w = clamp(cam.aspect / 1.65, .4, 1); m.position.x = s * (1.46 + k * .17) * w; m.scale.x = w; });
  body.cheeks.forEach((c, i) => { const k = body.k; c.visible = k > .02; const s = i ? 1 : -1, wide = Math.min(1, cam.aspect / 1.6); c.position.set(s * lerp(2.9, 2.35, k) * lerp(.5, 1, wide), lerp(-2.3, -1.55, k), -2); c.scale.set(.5 + k * .75, .5 + k * .85, .8); });
}
const hg0 = () => S.hang ? Math.max(0, Math.cos(P.yaw - Math.atan2(-S.hang.dx, -S.hang.dz))) : 0;
const WHITE = new T.Color(1, 1, 1);
function light() { const { hemi, sun, env, scene } = World; bs.environment = scene.environment; bh.color.copy(hemi.color).lerp(WHITE, .45); bh.groundColor.copy(hemi.groundColor).lerp(WHITE, .3); World.wm.color.setScalar(env.night ? .62 : 1); wm.color.copy(World.wm.color); bh.intensity = hemi.intensity * 1.1 + env.lamp * .3; bd.color.copy(sun.color).lerp(WHITE, .4); bd.intensity = (env.night ? .5 : 1.1) * (inNest() ? .35 : 1) + env.lamp * .4; }
let last = 0;
// 配乐只在夜里：他在睡就跟着「快醒」走，睁眼收掉，被抓和黑屏时不放
function music() { const st = own.st, on = S.mode === 'play' && S.phase === 'night' && st !== 'grab'; A.score(S.wake / 100, !on ? 'off' : st === 'sleep' ? 'play' : st === 'warn' ? 'warn' : 'hush', S.zone === 'cage' ? 2.6 : 3.3); }
function frame(now) { const dt = Math.min(.05, (now - last) / 1000 || .016); if (now - last < 200) { slow = lerp(slow, now - last, .03); if (slow > 24 && quality > .8 && fr > 90) { quality -= .35; fr = slow = 0; size(); } } last = now; if (S.mode !== 'pause') update(dt); music(); view(dt); light(); draw(); requestAnimationFrame(frame); }
// 影子只在有东西动的时候每帧重算，其余时间隔几帧刷新一次
function draw() { fr++; ren.shadowMap.needsUpdate = fr % (S.cover > 0 || person.visible || S.mode === 'title' || S.mode === 'end' || S.drag || P.dig > .1 || P.speed > .5 || S.climb || S.hang || P.tk > 0 || own.st === 'sweep' ? 2 : 10) === 0; Post.render(ren, World.scene, cam, S.mode !== 'title' && S.mode !== 'end' && body.g.visible && P.tk <= 0 ? bs : null, bcam); }

// ---------- 输入 ----------
let locked = false, drag = null;
const lock = () => { if (document.body.classList.contains('touch')) return; try { const p = cv.requestPointerLock?.(); p?.catch?.(() => { }); } catch { } }; // 锁不住鼠标时，按住拖动也能看四周
const look = (dx, dy, k = .0023) => { if (S.mode !== 'play' || own.st === 'grab') return; own.look = performance.now(); if (S.fling) return; if (S.daze) k *= .25; P.yaw -= dx * k; /* 懵着的时候脑袋沉 */ P.pitch = clamp(P.pitch - dy * k, -1.15, 1.35); };
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.target.id === 'lang') return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && S.mode === 'play') e.preventDefault(); if (e.repeat) return; key[e.code] = true; if (e.code === 'Space') P.tap = true; if (e.code === 'KeyQ') spit(); if (e.code === 'KeyM') mute(); if (e.code === 'KeyV') swap(); if (e.code === 'Escape' && S.mode === 'play' && !locked) pause(); });
addEventListener('keyup', e => key[e.code] = false);
addEventListener('blur', () => { for (const k in key) key[k] = false; });
document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === cv; if (!l && locked && S.mode === 'play') pause(); locked = l; key.act = false; });
document.addEventListener('mousemove', e => { if (locked) look(clamp(e.movementX, -200, 200), clamp(e.movementY, -200, 200)); });
const touches = {};
cv.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') { document.body.classList.add('touch'); cv.setPointerCapture(e.pointerId); const left = e.clientX < innerWidth * .45 && !stick.on; touches[e.pointerId] = { x: e.clientX, y: e.clientY, left }; if (left) { stick.on = true; $('stick').hidden = false; $('stick').style.left = e.clientX + 'px'; $('stick').style.top = e.clientY + 'px'; } return; }
  if (S.mode !== 'play') return; if (locked) key.act = true; else { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); lock(); }
});
cv.addEventListener('pointermove', e => {
  const q = touches[e.pointerId]; if (q) { const dx = e.clientX - q.x, dy = e.clientY - q.y; if (q.left) { const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 46); stick.x = dx / d * k; stick.y = dy / d * k; $('stick').firstElementChild.style.transform = `translate(${stick.x * 46}px,${stick.y * 46}px)`; } else { look(dx, dy, .0052); q.x = e.clientX; q.y = e.clientY; } return; }
  if (drag && !locked) { look(e.clientX - drag.x, e.clientY - drag.y, .004); drag = { x: e.clientX, y: e.clientY }; }
});
const unstick = () => { stick.x = stick.y = 0; stick.on = false; $('stick').hidden = true; $('stick').firstElementChild.style.transform = ''; };
const lift = e => { const q = touches[e.pointerId]; if (q?.left) unstick(); delete touches[e.pointerId]; drag = null; key.act = false; };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
const pad = (id, k) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); key[k] = true; if (k === 'stand') P.tap = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => key[k] = false); };
// 点一下的按钮。左手按着走路时，右手点按钮是“第二根手指”，手机浏览器不会给它发 click，要自己听抬起；万一两个都来了，只算一次
const tap = (id, f) => { const b = $(id); let t = -1e4; b.addEventListener('click', () => { if (performance.now() - t > 500) f(); }); b.addEventListener('pointerup', e => { if (e.pointerType === 'touch' && !e.isPrimary) { t = performance.now(); f(); } }); };
const eyes = document.querySelectorAll('.eyes button'); eyes.forEach(b => b.onclick = () => { if (!!+b.dataset.tp !== S.tp) swap(); });
// 触屏的说明首页和暂停用同一份，不另写，免得两边对不上
document.querySelector('#pause .keys').after(document.querySelector('#title .touchonly').cloneNode(true));
pad('bAct', 'act'); pad('bStand', 'stand'); pad('bFlat', 'flat'); tap('bView', swap); tap('bSpit', spit); tap('bPause', () => { if (S.mode === 'play') pause(); });
function swap() { if (S.mode !== 'play' && S.mode !== 'pause') return; /* 暂停时也能换：看着按键表按一下，右边画面当场就变 */ S.tp = !S.tp; S.seen.add('view'); S.viewT = 0; showOpts(); keepOpts(); if (S.wheel && !S.wheelOut) P.yaw = S.tp ? .35 : P.by; else if (!S.tp) P.yaw = P.by; }
document.querySelectorAll('.sw').forEach(b => b.onclick = () => { S.dich = !S.dich; showOpts(); keepOpts(); });
function showOpts() { eyes.forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.tp === S.tp)); $('bView').setAttribute('aria-pressed', S.tp); document.querySelectorAll('.sw').forEach(x => x.setAttribute('aria-checked', !!S.dich)); }
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
function pause() { S.mode = 'pause'; A.score(0, 'off'); $('hud').hidden = true; $('pause').hidden = false; for (const k in key) key[k] = false; for (const k in touches) delete touches[k]; unstick(); /* 手指还按着摇杆就暂停的话，回来不能自己接着走 */ }
$('resume').onclick = () => { $('pause').hidden = true; $('hud').hidden = false; S.mode = 'play'; cv.focus(); lock(); A.start(); };
function mute() { const on = A.toggle(); $('waves').style.display = on ? '' : 'none'; $('mute').setAttribute('aria-pressed', !on); }
$('mute').onclick = () => { mute(); if (S.mode === 'play') cv.focus(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && S.mode === 'play') pause(); });

// 花色：点一下，首页那只当场换。选了就记住
function dress(k) { if (!Hamster.COATS[k]) k = 'caramel'; S.coat = k; Hamster.dye(k); $('coatN').textContent = tr(Hamster.COATS[k].name); document.querySelectorAll('#coats button').forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-label', tr(Hamster.COATS[b.dataset.k].name)); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); try { localStorage.setItem('hamster-coat', k); } catch { } }
{ const hex = c => '#' + c.clone().convertLinearToSRGB().getHexString(); for (const [k, c] of Object.entries(Hamster.COATS)) { const b = document.createElement('button'); b.dataset.k = k; b.setAttribute('role', 'radio'); const h = c.spot ? hex(c.spot) : '', e = hex(c.ear); // 一张小脸，一眼能看出是哪种毛色
    b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="7" cy="8.5" r="4.6" fill="${e}"/><circle cx="25" cy="8.5" r="4.6" fill="${e}"/><circle cx="7" cy="8.8" r="2.5" fill="#f0aca0"/><circle cx="25" cy="8.8" r="2.5" fill="#f0aca0"/><ellipse cx="16" cy="18.500" rx="13.500" ry="11.500" fill="${hex(c.back)}"/>${h ? `<path d="M19 7.400C25 8.200 29.500 13 29.500 18.500 27 23 19 22 18.500 15z" fill="${h}"/>` : `<path d="M14 7.100h4l-.8 6.400h-2.400z" fill="${hex(c.stripe)}" opacity="${Math.min(1, c.sa)}"/>`}<ellipse cx="16" cy="25" rx="9" ry="5" fill="${hex(c.belly)}"/><circle cx="9.600" cy="18" r="2.300" fill="#130b0e"/><circle cx="22.400" cy="18" r="2.300" fill="#130b0e"/><circle cx="10.300" cy="17.200" r=".8" fill="#fff"/><circle cx="23.100" cy="17.200" r=".8" fill="#fff"/><ellipse cx="16" cy="21.600" rx="1.500" ry="1" fill="#e78e8b"/></svg>`;  b.onclick = () => dress(k); $('coats').append(b); }
  $('coats').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...$('coats').children], b = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; b.focus(); b.click(); }); }

function begin(n) { A.start(); $('hud').hidden = false; $('title').hidden = $('end').hidden = true; cv.focus(); lock(); drawSeeds(); S.visited = false; blink(tr('第 {0} 天', n), '', () => { if (n > 1 && S.items) { ITEMS.forEach((t, i) => { if (S.items[i]) [t.x, t.z] = S.items[i]; }); ITEMS.forEach(World.settle); } S.items = null; startDay(n); }, 2000); }
$('play').onclick = () => begin(S.day);
const anew = () => { const v = S.seen.has('view'); S.seen.clear(); if (v) S.seen.add('view'); /* 会换视角了，重玩不用再教 */ S.viewDay = 0; S.items = null; Object.assign(S, { gap: 0, bite: 0, cheeks: 0, pats: 0, dug: 0, bag: [], stash: [] }); Room.heap([], 0, 0, 0); begin(1); };
$('again').onclick = $('fresh').onclick = anew;

/* 存档：每天早上存一次，存在这台设备的浏览器里。中途关掉，回来从当天早上重新开始。
   不在夜里存：满嘴吃的、人在半路的状态很多，存了反而容易坏；一天只有几分钟，丢得起。
   「从第 1 天重新开始」不会马上抹掉旧存档，要等新的一轮活到第 2 天才盖过去：点错了，刷新就能回来。
   搭好的台阶（家具位置）一起存，不然回来还得重搭。到了结局就清掉。 */
const SAVE = 'hamster-save', OPTS = 'hamster-opts', put = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { } }, get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const snap = () => ({ coat: S.coat, day: S.day, pats: S.pats, bag: S.bag, stash: S.stash, trust: S.trust, stress: S.stress, trips: S.trips, caughtN: S.caughtN, outN: S.outN, nut: S.nut, guard: S.guard, seen: [...S.seen], items: ITEMS.map(t => [t.x, t.z]) });
function keepSave() { put(SAVE, snap()); }
function forget() { put(SAVE); }
function keepOpts() { put(OPTS, { tp: S.tp, dich: !!S.dich }); }
/* 只给本地测试用：直接跳到要评估的那一天，不用从第一天玩起。公开的页面上没有入口（见最下面的 HAM）。
   3 瓜子发芽（第 3 天） 4 换垫料（第 4 天早上） 5 水桶（夜里，人已经站在台阶前） */
function jump(k) {
  A.start(); $('hud').hidden = false; $('title').hidden = true; cv.focus(); lock();
  blink(tr('第 {0} 天', k > 4 ? 2 : k), '', () => {
    startDay(1); S.visited = true; S.stash = ['seed', 'seed', 'seed', 'almond', 'berry', 'cheese']; if (k === 5) S.outN = 2; startDay(k > 4 ? 2 : k); if (k < 5) return;
    startNight(); S.zone = 'room'; S.trips = 1; S.landed = true; P.x = lastX = Room.pail.x + 1; P.z = lastZ = Room.pail.z - 58; P.f = 0; P.y = EYE; P.yaw = P.by = Math.PI; if (k === 6) { P.x = lastX = Room.nuts.x - 24; P.z = lastZ = Room.nuts.z; P.yaw = P.by = -Math.PI / 2; } P.py = 0; P.warp = true; Track.begin(60); drawSeeds();
  }, 2000);
}

// 首页的主按钮。有存档就是「继续」，旁边再给一个从头来的小按钮
function label() { if ($('play').disabled) return; $('play').textContent = S.day > 1 ? tr('继续第 {0} 天', S.day) : tr('住进笼子'); $('fresh').hidden = S.day < 2; }
$('lang').onchange = e => Lang.set(e.target.value);
Lang.on(() => { dress(S.coat); label(); drawSeeds(); shown = ''; $('thought').classList.remove('on'); if (S.mode === 'end' && S.ending) ending(); });

addEventListener('resize', size);
async function boot(saved) {
  saved = saved?.day ? saved : get(SAVE); // 存档可能是旧版本留下的，也可能坏了：只认得的才收，读不通就当没有
  if (saved && saved.day > 1 && Array.isArray(saved.stash) && Array.isArray(saved.bag)) { const l = q => q.map(k => FOOD[k] ? k : 'worm'); for (const k of ['pats', 'trust', 'stress', 'trips', 'caughtN', 'outN']) if (Number.isFinite(saved[k])) S[k] = saved[k]; Object.assign(S, { day: saved.day | 0, bag: l(saved.bag), stash: l(saved.stash), nut: { ...S.nut, ...saved.nut }, guard: !!saved.guard, seen: new Set(Array.isArray(saved.seen) ? saved.seen : []), items: saved.items, coat: saved.coat || S.coat }); }
  { const o = get(OPTS); if (o) { S.tp = !!o.tp; S.dich = !!o.dich; if (S.tp) S.seen.add('view'); showOpts(); } }
  size(); { let k = S.coat; try { if (!saved?.coat) k = localStorage.getItem('hamster-coat') || k; } catch { } dress(k); }
  // 先等光照图和扫描材质到齐再画第一帧，不让人看到新旧画面跳一下；取不到就用原来的画面照常开始
  try { await Look.load(); } catch (e) { console.warn('用原来的画面开始：', e); }
  World.bakeEnv(ren); World.setNight(true); World.setLamp(.35); World.setClock('23:40'); body.g.visible = false; $('acts').innerHTML = '';
  S.stage = { x: cx + (innerWidth > innerHeight ? 3.7 : 4.6), y: B + 1.15, /* 嘴比以前低，站高一点，不然木屑会埋到嘴 */ z: cz + 20.6, yaw: Math.PI - .62, cheeks: .08 }; /* 侧一点站，看得见凸出来的口鼻和身子；正对镜头就只剩一张宽脸 */ World.patchHole(); cam.fov = innerWidth > innerHeight ? 34 : 46; cam.updateProjectionMatrix();
  $('play').disabled = false; label(); requestAnimationFrame(t => { last = t; frame(t); cv.classList.add('on'); });
}
const hot = window.claude?.hot; hot?.snapshot?.(snap);
hot?.ready ? hot.ready(boot) : boot(hot?.data);
// 调试入口：只在自己电脑上跑的时候才有，公开的网址上没有
if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) window.HAM = { jump, cam, shaded, hidden, A, ren, S, P, key, own, update, view, draw, startNight, startDay, endNight, rouse, win, full, World, Room, FOOD, pailed, inPail, freshBed, chew, spill, get snT() { return snT; }, set snT(v) { snT = v; }, get zz() { return zz; }, get snA() { return snA; }, set snA(v) { snA = v; }, get hush() { return under(); }, get tense() { return tense; }, get seeds() { return seeds; } };
}
