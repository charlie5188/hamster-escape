/* 宠物监控录像：每晚结束，自动剪一段十来秒的夜视片子。
   - 想让人截图、转发：每段都是这一晚真的发生过的事（真的走位、真的毛色、真的腮帮子），所以每个人的都不一样。
   - 屋里真有这台摄像头，放在纸箱顶上（见 room.js 的 petcam）：夜里红点亮着，跟着你转。录像只从它那儿拍，它看不见的地方就没有。
     笼子上方的墙上另有一只不会动的（cagecam），只在结局的两段里用到。
   - 只剪她睡着时、仓鼠在笼子和地板上的样子。它背对着床：不拍她睡觉。
   - 前面是实录，最后几秒是补拍的：仓鼠发现了镜头，把脸凑上来。它让平淡的一晚也有一个包袱，脸有多大取决于这晚塞过多少。
   - 定格以后出现「已收藏 · 第 N 段」：不用一句台词，人就明白她每天都在看，而且舍不得删。
   - 随时能按一下跳过。没出过笼、没什么可看的那晚不放。
   - 每段留一张截图（见 keep），存在这台设备上。两个结局都用得上：
     跟她一起走：放她手机里的收藏（tape），一张张翻过去，最后一段是第 1 晚的：你还没学会开天窗的时候，她就在旁边看着天窗，没有扣。
     真的走了：这台照旧转过去找你，地板上没有；切到笼子那只，天窗开着，里面也没有。这一幕放在最后，后面什么也不解释。
   这里管录、挑、画；S、P、cam 这些是 game.js 里的，开场时用 use 交过来。 */
const Reel = (() => {
  let S, P, cam, ren, person, body, beam, face, tr, $, A;
  const cv = document.getElementById('reel'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, HZ = 10, SEG = 7, FACE = 4.6, KEEP = 2.4;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ez = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const EYE = () => [Room.petcam.x, Room.petcam.y, Room.petcam.z], BED = [112, -52], TIMES = ['03:12', '02:47', '03:36', '04:04'];
  let log = [], acc = 0, top = 0, on = false, q = null, clips = []; const BOX = 'hamster-clips'; try { const l = JSON.parse(localStorage.getItem(BOX)); if (Array.isArray(l)) clips = l.filter(c => c && c.no > 0 && /^data:image\//.test(c.src)); } catch { }
  // 留一张：缩小、压成 JPEG，一张三四十 KB。同一晚重玩就盖掉。浏览器不让存也没关系，这一次玩的照样在
  function thumb() { const k = 640 / Math.max(cv.width, cv.height), c = document.createElement('canvas'); c.width = Math.round(cv.width * k); c.height = Math.round(cv.height * k); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .72); }
  function keep(no, clock, src) { clips = clips.filter(c => c.no !== no).concat({ no, clock, src }).sort((a, b) => a.no - b.no).slice(-6); try { localStorage.setItem(BOX, JSON.stringify(clips)); } catch { } }
  const inCage = p => Math.abs(p[0] + 110) < 54.5 && Math.abs(p[2] + 110) < 30.5 && !(p[0] > -59 && Math.abs(p[2] + 110) < 10.5) /* 玻璃挡不住，搭在右边的毛巾挡得住 */, byBed = p => p[0] > 38 && p[2] < 46;
  const clear = () => { log = []; acc = top = 0; };
  // 每 0.1 秒记一笔。a：那一帧仓鼠的全部姿势；v：这一刻有多好看
  function rec(dt, a, live) {
    top = Math.max(top, S.cheeks); if (!live) { acc = 0; return; } if ((acc += dt) < 1 / HZ) return; acc %= 1 / HZ;
    const w = S.fly?.q || S.ride?.q || S.cup?.q || S.tow?.q || S.wind?.q || Loose.list.find(q => q.car && q.live) /* 自己跑着的小车也要拍到 */, room = S.zone === 'room', mv = P.speed > 2 || S.climb || S.hang;
    log.push({ t: S.night, a: { ...a, warp: false, eye: 0 }, m: !!S.memo /* 背上贴着便利贴 */, r: !!S.ride /* 坐在小车上 */, w, wp: w && [w.x, w.y, w.z, w.a, w.up, w.bank || 0], c: w && w.car ? S.cargo.filter(k => !Loose.of(k)).join() : '' /* 车斗里装着什么 */, p: [a.x, a.y, a.z], v: (w ? 4 : 0) + (S.jam || S.squeeze ? 4 : 0) + (S.climb || S.hang ? 1.6 : 0) + (S.stuff ? 1.5 : 0) + (S.wheel ? .5 : 0) + (room ? mv ? 1.2 : .5 : 0) + (room ? Math.min(2, S.cheeks / 5) : 0) });
  }
  // 摄像头看得见 p 吗：别朝着床，别太近太远，中间没东西挡着
  function sees(p, bed) { // bed：连床那边也算。镜头可以转过去看，但那边拍到的不进录像
    const c = EYE(), dx = p[0] - c[0], dy = p[1] + 3 - c[1], dz = p[2] - c[2], d = Math.hypot(dx, dy, dz), bx = BED[0] - c[0], bz = BED[1] - c[2]; if (d < 14 || d > 220 || !bed && byBed(p)) return 0;
    if (!bed && (dx * bx + dz * bz) / (Math.hypot(dx, dz) * Math.hypot(bx, bz)) > .5) return 0; // 离床的方向不到 60°
    for (let k = Math.max(.12, 5 / d); k < .95; k += 5 / d) { const x = c[0] + dx * k, z = c[2] + dz * k, y = c[1] + dy * k; if (!inCage([x, 0, z]) && Room.peak(x, z, 999) > y + .5 && d * (1 - k) > 4) return 0; }
    return 1 + 22 / (d + 12);
  }
  function pick() {
    const n = SEG * HZ; if (log.length < n * .6) return null; let best = null;
    const vis = log.map((s, i) => i % 3 ? 0 : sees(s.p) * (1 + s.v));
    for (let i = 0; i + n * .6 < log.length; i += 5) { const j = Math.min(log.length, i + n); let ok = j; for (let k = i + 1; k < j; k++) if (log[k].t - log[k - 1].t > .5 || Math.hypot(...log[k].p.map((v, m) => v - log[k - 1].p[m])) > 9) { ok = k; break; } if (ok - i < n * .6) continue;
      if (log.slice(i, ok).reduce((a, s) => a + s.v, 0) / (ok - i) < .9) continue; let s = 0; for (let k = i; k < ok; k++) s += vis[k]; s /= ok - i; if (!best || s > best.s) best = { s, i, j: ok }; }
    return best && best.s > .2 ? best : null;
  }
  const NUM = ['x', 'y', 'z', 'speed', 'step', 'cheeks', 'flat', 'rear', 'tilt', 'pitch', 'look', 'reach', 'strain', 'fear', 'spin', 'held', 'dig'];
  function pose(u) { // u：第几笔（带小数）
    const i = Math.min(u | 0, q.seg.length - 1), A = q.seg[i], B = q.seg[Math.min(i + 1, q.seg.length - 1)], k = cl(u - i), o = { ...A.a }; for (const n of NUM) if (typeof A.a[n] === 'number' && typeof B.a[n] === 'number') o[n] = mix(A.a[n], B.a[n], k); const d = B.a.yaw - A.a.yaw; o.yaw = A.a.yaw + Math.atan2(Math.sin(d), Math.cos(d)) * k;
    if (A.w && A.w === B.w) Loose.put(A.w, A.wp.map((v, n) => n === 3 ? v + Math.atan2(Math.sin(B.wp[3] - v), Math.cos(B.wp[3] - v)) * k : mix(v, B.wp[n], k))); if (A.w?.car && Room.truck.key !== A.c) Room.truck.show(A.c ? A.c.split(',') : []); return [o, A];
  }
  const was = () => [person.visible, World.sleeper.visible, World.torch.position.toArray(), World.torch.angle];
  function open() { on = true; person.visible = body.g.visible = false; Shell.hide(); beam.visible = Room.petcam.g.visible = false; World.setNight(true); World.setLamp(0); document.body.classList.remove('shut'); $('hud').hidden = true; cv.hidden = false; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); }
  // 播。返回 false：今晚没什么可看的
  function play(done) {
    const b = pick(); if (!b) { clear(); return false; }
    const seg = log.slice(b.i, b.j), c = EYE(), tows = [...new Set(seg.map(s => s.w).filter(Boolean))], pos = new T.Vector3(...c), aim = new T.Vector3(...seg[0].p); q = { t: 0, seg, pos, aim, len: (seg.length - 1) / HZ, fov: 40, did: {}, done, tows: tows.map(w => [w, [w.x, w.y, w.z, w.a, w.up, w.bank || 0]]), was: was(), big: top, no: S.day, clock: TIMES[(S.day - 1) % 4], tick: 0, name: null }; clear();
open(); A.click(); return true;
  }
  const at = (n, t) => q.t >= t && !q.did[n] && (q.did[n] = true);
  function view(dt) { // 代替游戏平时那套镜头
    if (q.tape) return tapeView(dt); q.t += dt; const t = q.t, L = q.len, f = t - L - .5, tor = World.torch; let a, s; const wide = innerWidth > innerHeight;
    if (f < 0) {
      [a, s] = pose(Math.max(0, t - .5) * HZ); a.warp = at('w', 0); q.name = s.w && Math.hypot(s.wp[0] - a.x, s.wp[2] - a.z) < 22 /* 小车冲出画面了就别再念它的名字 */ ? s.w.name : null; q.load = !!s.c; q.drive = s.r; q.m = s.m; const h = new T.Vector3(a.x, a.y + 2.5, a.z), d = h.distanceTo(q.pos); q.aim.lerp(h, q.t < .1 ? 1 : 1 - Math.exp(-dt * 2.2)); // 跟得慢半拍，像真的自动跟踪
      const fv = cl(2 * Math.atan(11.5 / d) * 180 / Math.PI, 12, 62); q.fov = q.t < .1 ? fv : mix(q.fov, fv, 1 - Math.exp(-dt * .9)); cam.position.copy(q.pos); cam.fov = q.fov * (wide ? 1 : 1.35); cam.lookAt(q.aim); q.last = a;
    } else { // 补拍：镜头放平，脸从纸箱边上冒上来，左右嗅嗅，贴上来
      const dir = q.dir ||= new T.Vector3(q.aim.x - q.pos.x, 0, q.aim.z - q.pos.z).normalize(), up = ez(f / .55), near = ez((f - 1.5) / .3), D = mix(12.4, 9.2, near), big = Math.max(.5, face(q.big)) + (q.big > 6 ? .12 : 0), sn = calm ? 0 : Math.sin(f * 2.6) * .55 * (1 - near); if (at('f', L + .5)) A.squeak(.5, .4); if (at('b', L + 2.2)) { A.knock(); Hamster.bump(4); } if (at('n1', L + 1) || at('n2', L + 1.6)) A.sniff?.();
      cam.position.copy(q.pos); cam.fov = wide ? 52 : 66; const x = q.pos.x + dir.x * D - dir.z * sn, z = q.pos.z + dir.z * D + dir.x * sn; cam.lookAt(cam.position.x + dir.x * 40, cam.position.y, cam.position.z + dir.z * 40);
      a = { x, z, y: cam.position.y - 4.9 - (1 - up) * 9 + near * 1, yaw: Math.atan2(dir.x, dir.z), rear: .8, reach: near * .8, cheeks: big, busy: 1, speed: 0, step: 0, look: sn * .25, warp: at('fw', L + .5) }; q.name = null;
    }
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); Hamster.mode('full'); Hamster.tick(q.froze ? 0 : dt, a); q.a = a;
    ir(dt, a, f >= 0);
  }
  // 红外灯长在镜头旁边：越远越黑，影子贴着身子
  function ir(dt, a, close, far = 150) {
    const tor = World.torch; tor.angle = close ? .7 : .55; tor.position.copy(cam.position); tor.position.y += 2; tor.target.position.set(a.x, a.y + 3, a.z); tor.intensity = close ? .9 : mix(.8, 2.2, cl(tor.position.distanceTo(tor.target.position) / far)); { const c = tor.shadow.camera; c.near = 3; c.updateProjectionMatrix(); tor.shadow.needsUpdate = true; } tor.target.updateMatrixWorld();
    World.seeThru.uHC.value.w = 0; const M = Post.mix.uniforms; M.rng.value.set(300, 900); M.foc.value = 0; Post.fin.uniforms.far.value = M.ctr.value.w = 0; Post.fin.uniforms.dich.value = 0; Sense.clear(); Sense.tick(dt, cam, 0, 0, 0); Nose.tick(dt, cam, 0, [], 0, 0, P, 0);
  }
  const W = () => cv.width, H = () => cv.height;
  function text(s, x, y, px, al = 'left', c = '#eaffee', w = 600) { g.font = `${w} ${px}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = al; g.textBaseline = 'middle'; g.lineWidth = px * .22; g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,22,12,.7)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); return g.measureText(s).width; }
  let still = null; const fit = () => { const k = innerWidth / innerHeight, h = k > 1 ? 540 : 900, w = Math.round(h * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; still = null; } return [w, h, Math.min(k > 1 ? w : w * 1.6, h * 1.4) / 720]; };
  function grain(w, h, dirt) { for (let i = 0; i < (dirt ? 900 : 170); i++) { const v = Math.random() < .5 ? 0 : 200; g.fillStyle = `rgba(${v * .7 | 0},${v},${v * .75 | 0},${Math.random() * (dirt ? .55 : .16)})`; g.fillRect(Math.random() * w, Math.random() * h, dirt ? 4 + Math.random() * 60 : 1.5, 1.5); } }
  function film(w, h, j, dirt) { // 把刚画好的那一帧变成夜视画面
    const src = ren.domElement; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.drawImage(src, j - 6, j * .6 - 6, w + 12, h + 12);
    g.globalCompositeOperation = 'screen'; g.globalAlpha = .35; g.drawImage(src, -6, -6, w + 12, h + 12); g.globalAlpha = 1; g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#93f0a4'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'screen'; g.fillStyle = '#06200f'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; grain(w, h, dirt);
    g.fillStyle = 'rgba(0,14,6,.17)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); const e = g.createRadialGradient(w / 2, h / 2, h * .42, w / 2, h / 2, Math.hypot(w, h) * .56); e.addColorStop(0, 'rgba(0,10,4,0)'); e.addColorStop(1, 'rgba(0,10,4,.74)'); g.fillStyle = e; g.fillRect(0, 0, w, h);
  }
  function stamp(u, clock, no, t, end, plus = 0) { // 左上角：几点、第几晚。红点放左边：右上角有静音和语言按钮
    const m = 26 * u, s = clock.split(':'), sec = Math.floor(t + 9), mn = +s[1] + plus + Math.floor(sec / 60); text(`${s[0]}:${String(mn).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`, m, m + 8 * u, 25 * u); text(tr('第 {0} 晚', no), m + 18 * u, m + 38 * u, 16 * u, 'left', '#b9eac4', 500);
    if (end || Math.sin(t * 5) > -.3) { g.fillStyle = '#ff5a48'; g.beginPath(); g.arc(m + 6 * u, m + 37 * u, 5.5 * u, 0, 7); g.fill(); }
  }
  function heart(w, h, u, z, no) { // z：定格了几秒
    const p = calm ? 1 : 1 + .5 * Math.exp(-z * 9) * Math.cos(z * 18), cy = h * (w > h ? .87 : .8), lab = tr('已收藏 · 第 {0} 段', no), px = 26 * u; g.font = `600 ${px}px sans-serif`; const tw = text(lab, w / 2 + 18 * u, cy, px, 'center', '#fff'), hx = w / 2 - tw / 2 - 8 * u; g.save(); g.translate(hx, cy); g.scale(p * u * 1.15, p * u * 1.15); g.fillStyle = '#ff6a5e'; g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-16, -3, -9, -14, 0, -6); g.bezierCurveTo(9, -14, 16, -3, 0, 9); g.fill(); g.restore(); if (at('pop', 0)) A.pop();
  }
  function skip(w, h, u) { const m = 26 * u; text(tr('跳过'), w - m - 22 * u, h - m, 15 * u, 'right', '#a9d9b4', 500); g.fillStyle = '#a9d9b4'; g.beginPath(); for (const x of [0, 8]) { g.moveTo(w - m - (16 - x) * u, h - m - 5.5 * u); g.lineTo(w - m - (8 - x) * u, h - m - .5 * u); g.lineTo(w - m - (16 - x) * u, h - m + 4.5 * u); } g.fill(); }
  function draw() { // 一秒十五格：监控就该有点卡
    if (q.tape) return tapeDraw(); const t = q.t, L = q.len, f = t - L - .5, end = f > FACE - KEEP + .4; if (t > L + .5 + FACE + (q.no ? .9 : 0)) return stop();
    if (!end && t < q.tick) return; q.tick = t + 1 / 15 - .004;
    const [w, h, u] = fit();
    if (!end || !still) {
      film(w, h, calm ? 0 : f > 1.5 && f < 1.75 ? (Math.random() - .5) * 16 : 0, t < .45 || f > -.12 && f < .06);
      box(w, h, u, f); if (q.no && at('s0', .7) || q.no && at('s1', .5 + L * .55)) q.shot = thumb(); if (end) { still = document.createElement('canvas'); still.width = w; still.height = h; still.getContext('2d').drawImage(cv, 0, 0); q.froze = true; A.shutter(); }
    } else g.drawImage(still, 0, 0);
    stamp(u, q.clock, q.no, t, end, f > 0 ? 2 : 0);
    if (end) heart(w, h, u, f - FACE + KEEP - .4, q.no);
    else if (t > 1.4) skip(w, h, u);
  }
  // 识别框：跟着仓鼠走。识别的字是一本正经地认错
  function box(w, h, u, f) {
    if (q.t < .9 || f > 0 && f < .75) return; const v = new T.Vector3(q.a.x, q.a.y + (f > 0 ? 4.9 : 2.6), q.a.z), d = v.distanceTo(cam.position); v.project(cam); const r = (f > 0 ? 4 : 5.4) / d / Math.tan(cam.fov * Math.PI / 360) * h / 2, x = cl((v.x + 1) / 2 * w, r * .4, w - r * .4), y = (1 - v.y) / 2 * h, a = r * .34, X = r * (f > 0 ? 1.1 + .3 * face(q.big) : 1.15);
    frame(w, h, u, x, y, X, r, f > 0 ? q.big > 6 ? tr('脸太大，无法识别') : tr('识别到人脸 97%') : q.name && q.drive ? tr('检测到无证驾驶') : q.name ? tr(q.load ? '{0}在运粮？' : '{0}自己在动？', tr(q.name)) : tr('检测到移动'));
  }
  function frame(w, h, u, x, y, X, r, l) {
    const a = r * .34; g.strokeStyle = '#d6ff6a'; g.lineWidth = 2.6 * u; g.beginPath(); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + i * X, y + j * (r - a)); g.lineTo(x + i * X, y + j * r); g.lineTo(x + i * (X - a), y + j * r); } g.stroke(); lab(w, u, x, Math.max(y - r - 16 * u, (q.tape ? 22 : 92) * u), l);
  }
  function lab(w, u, x, y, l, px = 19 * u) { g.font = `600 ${px}px sans-serif`; const tw = g.measureText(l).width / 2; text(l, cl(x, tw + 14 * u, w - tw - 14 * u), y, px, 'center', '#d6ff6a'); }

  /* ---------- 结局里的两种片子 ----------
     list 里一项是一段：{ src } 翻一张收藏的截图；{ live } 现场演一段，live(t, dt) 摆人和仓鼠，返回镜头对着哪、框框住谁、写什么字；hold 一直停在那儿（按钮就浮在上面，所以不拦点击）。
     按一下跳到下一段，不是整个跳过：每段都短，最后一段是最要紧的 */
  function tape(list, done) {
    q = { tape: list, i: -1, t: 0, done, was: was(), tows: [], did: {}, tick: 0, pos: new T.Vector3(...EYE()), aim: new T.Vector3() }; list.forEach(c => { if (c.src) { c.img = new Image(); c.img.src = c.src; } }); open(); World.sleeper.visible = false; next(); return true;
  }
  function next() { q.tape[q.i]?.off?.(); if (++q.i >= q.tape.length) return stop(); q.t = q.tick = 0; q.did = {}; still = null; q.froze = false; q.tape[q.i].on?.(); A.click(); }
  function tapeView(dt) {
    q.t += dt; const c = q.tape[q.i]; if (!c.live) return; const wide = innerWidth > innerHeight, o = q.o = c.live(q.froze ? c.len : q.t, q.froze ? 0 : dt, at); cam.position.set(...(c.pos || EYE())); q.aim.set(...o.aim); cam.fov = o.fov * (wide ? 1 : o.tall || 1.35); cam.lookAt(q.aim); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); ir(dt, { x: o.aim[0], y: o.aim[1] - 6, z: o.aim[2] }, false, o.dim || 110); World.torch.intensity *= o.lum || 1;
  }
  function tapeDraw() {
    const c = q.tape[q.i], t = q.t, end = c.fav && t > c.len; if (!c.hold && t > c.len + (c.fav || 0)) return next(); if (!end && t < q.tick) return; q.tick = t + 1 / 15 - .004; const [w, h, u] = fit();
    if (c.src) { // 翻相册：每张慢慢推近一点点
      const m = c.img; if (!m.complete) { q.t = 0; return; } const k = Math.max(w / (m.width || 1), h / (m.height || 1)) * (1 + (calm ? 0 : .025 * t)), x = m.width * k, y = m.height * k; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#04120a'; g.fillRect(0, 0, w, h); if (m.width) g.drawImage(m, (w - x) / 2, (h - y) / 2, x, y); grain(w, h, t < .1); stamp(u, c.clock, c.no, t + 12, true); heart(w, h, u, t, c.no); return;
    }
    if (!end || !still) {
      film(w, h, 0, t < .3); const o = q.o; if (o.box && t > .5) { const v = new T.Vector3(...o.box), d = v.distanceTo(cam.position); v.project(cam); const r = o.box[3] ?? o.r, R = r / d / Math.tan(cam.fov * Math.PI / 360) * h / 2; frame(w, h, u, (v.x + 1) / 2 * w, (1 - v.y) / 2 * h, R * .9, R, tr(o.lab)); }
      if (end) { still = document.createElement('canvas'); still.width = w; still.height = h; still.getContext('2d').drawImage(cv, 0, 0); q.froze = true; A.shutter(); }
    } else g.drawImage(still, 0, 0);
    stamp(u, c.clock, c.no, t, end || c.hold); if (end) heart(w, h, u, t - c.len, c.seg); else if (!c.hold && t > 1) skip(w, h, u);
    if (c.hold && q.o.none) { const z = t - q.o.none; if (z > 0) { lab(w, u, w / 2, h * (w > h ? .8 : .7), tr('没有检测到移动'), 30 * u); if (at('none', 0)) A.item(); } }
  }
  function stop() { // 先黑掉，再交还给黑屏上的字
    if (!on) return; on = false; still = null; const [pv, sv, tp, ta] = q.was, d = q.done, fin = !!q.tape; if (q.shot) keep(q.no, q.clock, q.shot); q.tows.forEach(([w, v]) => Loose.put(w, v)); person.visible = false; Room.petcam.g.visible = true; World.sleeper.visible = sv; const tor = World.torch; tor.intensity = 0; tor.angle = ta; tor.position.fromArray(tp); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#120e1b'; g.fillRect(0, 0, cv.width, cv.height); q = null; d(); setTimeout(() => { if (!on) { cv.hidden = true; $('hud').hidden = fin; } }, 900);
  }
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, v => { if (!on || q.tape?.[q.i]?.hold || q.t < (q.tape ? .35 : .8) || v.repeat || v.metaKey || v.ctrlKey) return; v.stopPropagation(); if (v.code !== 'Tab') v.preventDefault(); q.tape ? next() : stop(); }, true);
  return { use(o) { ({ S, P, cam, ren, person, body, beam, face, tr, $, A } = o); }, rec, play, tape, view, draw, clear, stop, keep, get clips() { return clips; }, trim(n) { clips = clips.filter(c => c.no < n); } /* 重新开一局，旧的那几段就不算了；真存盘要等新的第一段 */, get on() { return on; }, get memo() { return !!q?.m; }, get log() { return log; }, get q() { return q; }, pick, sees, hide() { on = false; still = null; Room.petcam.g.visible = true; if (q?.tape) { q.tape[q.i]?.off?.(); World.torch.intensity = 0; World.torch.angle = q.was[3]; World.torch.position.fromArray(q.was[2]); } q = null; cv.hidden = true; clear(); } };
})();
