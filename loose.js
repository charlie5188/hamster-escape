/* 散在地上、桌上的小东西：笔、橡皮、发圈、核桃、玻璃珠。仓鼠走过去一碰就动，按住 E 叼着一头拖着走。
   - 只给“轻的、不当台阶”的东西。书堆、台灯、便签这些是上桌的路，推没了就上不去，所以不在这里。
   - 它们永远挡不住仓鼠：推不动（顶着墙）的时候，仓鼠直接踩过去。
   - 笔是圆的：横着推会滚很远，顺着推只滑一小段。这就是好玩的地方，别改成一样。
   - 核桃和玻璃珠是球（ball）：往哪边碰就往哪边滚，不分横竖。核桃沉、表面坑坑洼洼，滚一小段就停，能叼着拖；玻璃珠一碰就跑很远，太滑叼不住（slick），只能推。
     两样都不给粮。核桃看着塞得进腮帮子，其实每次都会弹出来（game.js 的 cram），试过四次才改成拖。
   - 从桌上推下去会响。夜里响一声，她会听见（game.js 的 dropped）。
   - 发条小车（car，后面带斗，装货见 game.js 的“玩具”）：只肯顺着车头跑，横着推不动；撞上硬东西会弹回来，交给 on.crash 去响。怎么上发条见 game.js 的“玩具”。
   - 纸飞机（still）：停着的时候谁也推不动它，不然走过去一碰就掉下桌，今晚就没得飞了。只有从它背上跳下来，它才自己飘下去。
   - 东西之间会互相撞开（bang）：只在平面上推开、弹开、打转，不叠、不翻、不立起来。
   - 原型：位置只在这一局里记着，刷新页面就回到原处。 */
const Loose = (() => {
  const T = THREE, L = [], v = new T.Vector3(), hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x));
  /* 球只有一个点着地，光靠灯的影子看着像飘着，底下垫一小块软影。掉在半空时收起来 */
  let dot = null; const under0 = r => { if (!dot) { const c = document.createElement('canvas'), n = c.width = c.height = 64, x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); [[0, .85], [.3, .6], [.65, .18], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(18,8,4,${a})`)); x.fillStyle = g; x.fillRect(0, 0, n, n); dot = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }
    const m = new T.Mesh(new T.PlaneGeometry(r * 2.3, r * 2.3), dot); m.rotation.x = -Math.PI / 2; m.position.y = .05 - r; return m; };
  // hl：半长（沿自己的 x），h：中心离地多高，roll：会不会滚，fr：[顺着推的摩擦, 横着推的摩擦]。球：hl = h = 半径
  function add(p, obj, name, x, y, z, a, o) {
    const g = new T.Group(), spin = new T.Group(); g.add(spin); spin.add(obj); if (obj.geometry?.userData.sz) { const { lo, sz } = obj.geometry.userData; obj.position.set(-lo[0] - sz[0] / 2, -lo[1] - sz[1] / 2, -lo[2] - sz[2] / 2); }
    p.add(g); const q = { g, spin, name, x, y, z, a, obj, home: [x, y, z, a], off: false, vx: 0, vy: 0, vz: 0, w: 0, r: 0, up: 0, air: false, live: false, top: y, snd: 0, ...o }; if (q.ball) g.add(q.dot = under0(q.h));
    // 碰撞的形状：一根线段（半长 seg）外面包一圈，圈的粗细是 h + pad。球和发圈的线段长度是 0
    q.pad = q.ball || q.roll ? 0 : q.cloth ? q.hl - q.h : Math.max(0, (q.wide || obj.geometry?.userData.sz?.[2] || 0) / 2 - q.h); q.seg = q.ball || q.cloth ? 0 : Math.max(0, q.hl - q.h - q.pad); q.m ??= 1; q.ox = x; q.oz = z; L.push(q); pose(q); return q;
  }
  const ax = new T.Vector3(), dq = new T.Quaternion(), turn = (q, dx, dz) => { const d = hyp(dx, dz); if (d > 1e-5) q.spin.quaternion.premultiply(dq.setFromAxisAngle(ax.set(dz / d, 0, -dx / d), d / q.h)); }; // 球滚了多远就转多少，方向跟着走的方向
  function pose(q) { if (q.ball) { q.g.position.set(q.x, q.y + q.h, q.z); q.dot.visible = !q.air; return; } if (q.still) { q.g.position.set(q.x, q.y + q.h, q.z); q.g.rotation.set(q.bank || 0, q.a, q.up, 'YXZ'); return; } q.g.position.set(q.x, q.y + q.h + Math.abs(Math.sin(q.up)) * q.hl, q.z); q.g.rotation.set(q.bank || 0 /* 小车拐弯时往外歪一点 */, q.a, q.up, 'YXZ'); q.spin.rotation.x = q.r; }
  const ends = q => q.hl > 3 ? [0, .95, -.95] : [0], rug = (x, z) => hyp(x + 8, z + 14) < 58 ? 1 : 0, under = (x, z, y) => Math.max(rug(x, z), Room.top(x, z, y, 1.1));
  const RIM = [[.8, 0], [-.8, 0], [0, .8], [0, -.8]], bad = (q, u, w) => Math.abs(u) > 184 || Math.abs(w) > 154 || Room.wall(u, w, q.y - 1.3) ? 1 : 0;
  const hits = (q, x, z, a) => q.ball ? RIM.reduce((n, [i, j]) => n + bad(q, x + i * q.h, z + j * q.h), 0) : ends(q).reduce((n, k) => { const u = x + Math.cos(a) * q.hl * k, w = z - Math.sin(a) * q.hl * k; return n + bad(q, u, w); }, 0);
  // 能挪就挪；挪完会插进别的东西里就不挪。已经卡着的（比如被衣服盖住）只要不更糟就放行，不然永远拿不出来
  function go(q, dx, dz, da) { const n = hits(q, q.x, q.z, q.a), ok = (x, z, a) => { const m = hits(q, x, z, a); return m === 0 || m < n; }; let hit = false;
    if (ok(q.x + dx, q.z + dz, q.a + da)) { q.x += dx; q.z += dz; q.a += da; return false; }
    if (ok(q.x + dx, q.z, q.a)) q.x += dx; else { q.vx *= -.25; hit = true; } if (ok(q.x, q.z + dz, q.a)) q.z += dz; else { q.vz *= -.25; hit = true; } if (ok(q.x, q.z, q.a + da)) q.a += da; else q.w *= -.3; return hit; }
  // 身上离仓鼠最近的那一点：[沿自己方向的位置, 距离, dx, dz]
  const nearest = (q, x, z) => { if (q.ball) { const dx = q.x - x, dz = q.z - z; return [0, Math.max(0, hyp(dx, dz) - q.h * .7), dx, dz]; } const c = Math.cos(q.a), s = -Math.sin(q.a), k = cl((x - q.x) * c + (z - q.z) * s, -q.hl, q.hl), dx = q.x + c * k - x, dz = q.z + s * k - z; return [k, hyp(dx, dz), dx, dz]; };
  // 两件东西挨得最近的地方：[在 p 身上的位置, 在 q 身上的位置, 从 p 指向 q 的 dx, dz]。都是线段，只要从四个头各试一次；交叉着的当作中心对中心推开
  const pt = (q, k) => [q.x + Math.cos(q.a) * k, q.z - Math.sin(q.a) * k], along = (q, [x, z]) => cl((x - q.x) * Math.cos(q.a) - (z - q.z) * Math.sin(q.a), -q.seg, q.seg);
  function gap(p, q) {
    let b = null; const see = (i, j) => { const A = pt(p, i), B = pt(q, j), dx = B[0] - A[0], dz = B[1] - A[1], d = hyp(dx, dz); if (!b || d < b[4]) b = [i, j, dx, dz, d]; };
    for (const i of p.seg ? [-p.seg, p.seg] : [0]) see(i, along(q, pt(p, i))); for (const j of q.seg ? [-q.seg, q.seg] : [0]) see(along(p, pt(q, j)), j);
    if (p.seg && q.seg) { const ux = Math.cos(p.a), uz = -Math.sin(p.a), wx = Math.cos(q.a), wz = -Math.sin(q.a), n = ux * wz - uz * wx, dx = q.x - p.x, dz = q.z - p.z; if (Math.abs(n) > .02) { const i = (dx * wz - dz * wx) / n, j = (dx * uz - dz * ux) / n; if (Math.abs(i) < p.seg && Math.abs(j) < q.seg) { const d = hyp(dx, dz) || 1; return [i, j, dx / d, dz / d, 0]; } } }
    return b;
  }
  /* 撞开。held（正叼着的，hx, hz 是它这一帧的速度）推得动别人，自己不会被推动。
     高度也算：一个在桌上、一个在地上碰不着；大球碰到地上的细笔，碰到的是球的下半边，所以靠得比两个半径加起来还近 */
  function bang(p, q, held, hx, hz, on) {
    const R = p.h + q.h, dy = p.y + p.h - q.y - q.h; if (Math.abs(dy) >= R || Math.abs(p.x - q.x) + Math.abs(p.z - q.z) > 1.5 * (p.seg + q.seg + p.pad + q.pad + R)) return;
    const [i, j, dx, dz, d] = gap(p, q), over = Math.sqrt(R * R - dy * dy) + p.pad + q.pad - d; if (over <= 0) return; const l = hyp(dx, dz), nx = l > .01 ? dx / l : 1, nz = l > .01 ? dz / l : 0; // 正好叠在一起：随便挑个方向推开
    const side = (o, k) => { const still = o === held, im = still ? 0 : 1 / o.m, g = -k * (Math.sin(o.a) * nx + Math.cos(o.a) * nz), ii = still || !o.seg ? 0 : 2.4 * im / (o.hl * o.hl); return { im, g, ii, v: still ? hx * nx + hz * nz : o.vx * nx + o.vz * nz + o.w * g }; }, A = side(p, i), B = side(q, j), sum = A.im + B.im; if (!sum) return;
    const v = B.v - A.v; if (v < -.5) { const s = p.cloth || q.cloth ? 1 : v < -8 ? 1.4 : 1, J = -s * v / (sum + A.g * A.g * A.ii + B.g * B.g * B.ii); p.vx -= J * A.im * nx; p.vz -= J * A.im * nz; p.w -= J * A.ii * A.g; q.vx += J * B.im * nx; q.vz += J * B.im * nz; q.w += J * B.ii * B.g; if (p !== held) p.live = true; if (q !== held) q.live = true;
      if (v < -10 && p.snd <= 0 && q.snd <= 0) { p.snd = q.snd = .15; on.knock(p, q, Math.min(1, -v / 60)); } }
    if (over > .06) { const s = Math.min(over * .7, .8) / sum; for (const [o, k] of [[p, -A.im * s], [q, B.im * s]]) if (k) { const x = o.x, z = o.z; go(o, nx * k, nz * k, 0); if (o.x !== x || o.z !== z) { if (o.ball) turn(o, o.x - x, o.z - z); o.live = o.apart = true; pose(o); } } }
  }
  /* 被拖着走：仓鼠叼着一头，另一头拖在后面。笔最多横在嘴上，不会往回穿过身体 */
  function tow(q, s, P, fx, fz, dt) {
    const gx = P.x + fx * 3.5, gz = P.z + fz * 3.5; let ux = q.x - gx, uz = q.z - gz; const d = hyp(ux, uz) || 1; ux /= d; uz /= d; const f = ux * fx + uz * fz; if (f < .12) { const r = ux * -fz + uz * fx < 0 ? -1 : 1; ux = -fz * r * .993 + fx * .12; uz = fx * r * .993 + fz * .12; }
    const a = Math.atan2(uz * s, -ux * s), da = Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)), m = Math.min(1, dt * 18); q.vx = q.vz = q.w = q.vy = 0; q.air = false; q.live = true; q.y += (P.f - q.y) * m; q.top = q.y;
    const px = q.x, pz = q.z; go(q, (gx + ux * q.hl - q.x) * m, (gz + uz * q.hl - q.z) * m, da * m); if (q.ball) turn(q, q.x - px, q.z - pz); else q.up += (-s * Math.asin(Math.min(.5, .9 / (2 * q.hl))) - q.up) * m; pose(q);
    return { off: hyp(gx + ux * q.hl - q.x, gz + uz * q.hl - q.z), moved: hyp(q.x - px, q.z - pz) };
  }
  /* 有 kind 的能被仓鼠塞进腮帮子偷走。每件只有一个，模型在哪就是在哪：
     out：交出模型，地上就没有了；home：她捡回来，放回原处 */
  const of = k => L.find(q => q.kind === k);
  const out = k => { const q = of(k); q.off = true; q.live = false; return q; }, home = k => { const q = of(k); if (!q.off) return; q.off = false; q.spin.add(q.obj); q.obj.traverse(m => { if (m.isMesh) m.castShadow = true; }); [q.x, q.y, q.z, q.a] = q.home; q.vx = q.vy = q.vz = q.w = q.up = 0; q.air = false; q.top = q.y; pose(q); };
  const back = q => { [q.x, q.y, q.z, q.a] = q.home; q.vx = q.vy = q.vz = q.w = q.up = q.bank = 0; q.air = q.live = false; q.top = q.y; pose(q); };
  // 上发条的时候小车跟着仓鼠的鼻子转。返回离该在的地方还差多远：被墙卡住了就会差很多
  const aim = (q, x, z, a, k) => { q.vx = q.vz = q.w = q.vy = 0; q.air = false; q.live = true; q.y = under(q.x, q.z, q.y); q.top = q.y; go(q, (x - q.x) * k, (z - q.z) * k, Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)) * k); pose(q); return hyp(x - q.x, z - q.z); };
  const api = { toy: k => L.find(q => q.toy === k), back, aim, put: (q, v) => { [q.x, q.y, q.z, q.a, q.up] = v; q.bank = v[5] || 0; pose(q); } /* 监控回放时按记下的位置摆 */, of, out, home, list: L, add, nearest, tow, live: false,
    find(P, fx, fz) { let b = null, bd = 5.6; for (const q of L) { if (q.off || q.air || q.slick || Math.abs(q.y - P.f) > 1.6) continue; const [k, d, dx, dz] = nearest(q, P.x, P.z); if (d < bd && (d < 2.6 && !q.ball || (dx * fx + dz * fz) / hyp(dx, dz) > .25)) { bd = d; b = { q, s: k < 0 ? -1 : 1 }; } } return b; },
    /* P：仓鼠；mx, mz：它这一帧的速度；held：正叼着的那件不算。on.bump(q, 快慢)、on.land(q, 掉了多高) */
    tick(dt, P, mx, mz, held, on) {
      api.live = !!held; const hx = held ? cl((held.x - held.ox) / dt, -90, 90) : 0, hz = held ? cl((held.z - held.oz) / dt, -90, 90) : 0; let top = 0; for (const q of L) { if (q.live && !q.off) top = Math.max(top, hyp(q.vx, q.vz)); q.snd -= dt; }
      const n = cl(Math.ceil(top * dt / .9), 1, 7); for (let i = 0; i < n; i++) step(dt / n, P, mx, mz, held, hx, hz, on); // 滚得快就分几小步算，不然一帧就从一支笔的这边跳到那边了
      for (const q of L) { q.ox = q.x; q.oz = q.z; } // 没叼着的也记：刚叼起来那一帧才不会算出一个假的高速，把旁边的东西弹飞
    } };
  function step(dt, P, mx, mz, held, hx, hz, on) {
      const ms = hyp(mx, mz);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const p = L[i], q = L[j]; if (!p.off && !q.off && !p.still && !q.still && (p.live || q.live || p === held || q === held)) bang(p, q, held, hx, hz, on); } // 都没在动的不用算
      for (const q of L) { if (q === held || q.off || q.still && !q.air) continue;
        if (P && !q.air && Math.abs(q.y - P.f) < 2.2) { const [k, d, dx, dz] = nearest(q, P.x, P.z), R = 2.7; if (d < R && ms > 1) { // 碰到了：顺着接触的方向推，碰在一头就会打转
          const l = hyp(dx, dz), nx = d > .2 ? dx / l : mx / ms, nz = d > .2 ? dz / l : mz / ms, vn = mx * nx + mz * nz, cur = q.vx * nx + q.vz * nz; if (vn > 1) { const kick = Math.max(0, vn * 1.15 - cur), e = k / q.hl; q.vx += nx * kick; q.vz += nz * kick; if (!q.ball) q.w += (nx * Math.sin(q.a) + nz * Math.cos(q.a)) * -kick * e * .9 / q.hl; q.live = true; go(q, nx * (R - d) * .6, nz * (R - d) * .6, 0); if (kick > 5 && q.snd <= 0) { q.snd = .22; on.bump(q, Math.min(1, kick / 40)); } } } }
        if (!q.live) continue; api.live = true;
        const c = Math.cos(q.a), s = -Math.sin(q.a); let al = q.vx * c + q.vz * s, ac = -q.vx * s + q.vz * c;
        if (!q.air) { const soft = rug(q.x, q.z) && q.y < 2 || Room.soft(q.x, q.z, q.y - 5, 4) ? 2.6 : 1, dec = (u, f) => Math.sign(u) * Math.max(0, Math.abs(u) - f * soft * dt); if (q.ball) { const sp = hyp(al, ac) || 1, k = dec(sp, q.fr[0]) / sp; al *= k; ac *= k; } else { al = dec(al, q.fr[0]); ac = dec(ac, q.fr[1]); } q.w *= Math.exp(-dt * 5 * soft); if (q.roll && !q.ball) q.r += ac / q.h * dt; }
        q.vx = al * c - ac * s; q.vz = al * s + ac * c; q.up *= Math.exp(-dt * 9); const x0 = q.x, z0 = q.z, sp0 = hyp(q.vx, q.vz), hit = go(q, q.vx * dt, q.vz * dt, q.w * dt); if (q.ball) { turn(q, q.x - x0, q.z - z0); if (hit && sp0 > 12 && q.snd <= 0) { q.snd = .22; on.bump(q, Math.min(1, sp0 / 60)); } } else if (q.car) { q.wheels.forEach(m => m.rotation.z -= al * dt / 1.05); q.key.rotation.x += Math.abs(al) * dt * .09; if (hit && sp0 > 16 && q.snd <= 0) { q.snd = .3; on.crash(q, sp0); } } // 球会自己滚去撞东西，撞上也要响
        const g = under(q.x, q.z, q.y); if (q.y > g + .5 || q.air) { if (!q.air) { q.air = true; q.top = q.y; q.vy = 0; } q.vy -= (q.still ? 50 /* 纸，飘着下来 */ : 260) * dt; q.y += q.vy * dt; if (q.still) { q.r += dt * 3; q.a += dt; q.bank = Math.sin(q.r) * .5; } else if (!q.ball) { if (q.roll) q.r += dt * 9; q.up = Math.sin(q.r) * .35; } if (q.y <= g) { q.y = g; const h = q.top - g, b = -q.vy * (q.cloth ? 0 : q.bounce || .22); q.top = g; if (h > 3) on.land(q, h); if (b > 9) q.vy = b; else { q.vy = 0; q.air = false; if (q.still) { q.vx = q.vz = q.w = q.up = q.bank = 0; q.live = false; } } } } else q.y = g;
        if (q.apart) q.apart = false; /* 还在和别的东西分开，先别停 */ else if (!q.air && hyp(q.vx, q.vz) < .4 && Math.abs(q.w) < .05 && Math.abs(q.up) < .01) { q.vx = q.vz = q.w = q.up = 0; q.live = false; } pose(q); }
  }
  return api;
})();
