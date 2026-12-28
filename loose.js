/* 散在地上、桌上的小东西：笔、橡皮、发圈。仓鼠走过去一碰就动，按住 E 叼着一头拖着走。
   - 只给“轻的、不当台阶”的东西。书堆、台灯、便签这些是上桌的路，推没了就上不去，所以不在这里。
   - 它们永远挡不住仓鼠：推不动（顶着墙）的时候，仓鼠直接踩过去。
   - 笔是圆的：横着推会滚很远，顺着推只滑一小段。这就是好玩的地方，别改成一样。
   - 从桌上推下去会响。夜里响一声，她会听见（game.js 的 dropped）。
   - 原型：位置只在这一局里记着，刷新页面就回到原处；东西之间不会互相撞。 */
const Loose = (() => {
  const T = THREE, L = [], v = new T.Vector3(), hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x));
  // hl：半长（沿自己的 x），h：中心离地多高，roll：会不会滚，fr：[顺着推的摩擦, 横着推的摩擦]
  function add(p, obj, name, x, y, z, a, o) {
    const g = new T.Group(), spin = new T.Group(); g.add(spin); spin.add(obj); if (obj.geometry?.userData.sz) { const { lo, sz } = obj.geometry.userData; obj.position.set(-lo[0] - sz[0] / 2, -lo[1] - sz[1] / 2, -lo[2] - sz[2] / 2); }
    p.add(g); const q = { g, spin, name, x, y, z, a, obj, home: [x, y, z, a], off: false, vx: 0, vy: 0, vz: 0, w: 0, r: 0, up: 0, air: false, live: false, top: y, snd: 0, ...o }; L.push(q); pose(q); return q;
  }
  function pose(q) { q.g.position.set(q.x, q.y + q.h + Math.abs(Math.sin(q.up)) * q.hl, q.z); q.g.rotation.set(0, q.a, q.up, 'YXZ'); q.spin.rotation.x = q.r; }
  const ends = q => q.hl > 3 ? [0, .95, -.95] : [0], rug = (x, z) => hyp(x + 8, z + 14) < 58 ? 1 : 0, under = (x, z, y) => Math.max(rug(x, z), Room.top(x, z, y, 1.1));
  const hits = (q, x, z, a) => ends(q).reduce((n, k) => { const u = x + Math.cos(a) * q.hl * k, w = z - Math.sin(a) * q.hl * k; return n + (Math.abs(u) > 184 || Math.abs(w) > 154 || Room.wall(u, w, q.y - 1.3) ? 1 : 0); }, 0);
  // 能挪就挪；挪完会插进别的东西里就不挪。已经卡着的（比如被衣服盖住）只要不更糟就放行，不然永远拿不出来
  function go(q, dx, dz, da) { const n = hits(q, q.x, q.z, q.a), ok = (x, z, a) => { const m = hits(q, x, z, a); return m === 0 || m < n; }; let hit = false;
    if (ok(q.x + dx, q.z + dz, q.a + da)) { q.x += dx; q.z += dz; q.a += da; return false; }
    if (ok(q.x + dx, q.z, q.a)) q.x += dx; else { q.vx *= -.25; hit = true; } if (ok(q.x, q.z + dz, q.a)) q.z += dz; else { q.vz *= -.25; hit = true; } if (ok(q.x, q.z, q.a + da)) q.a += da; else q.w *= -.3; return hit; }
  // 身上离仓鼠最近的那一点：[沿自己方向的位置, 距离, dx, dz]
  const nearest = (q, x, z) => { const c = Math.cos(q.a), s = -Math.sin(q.a), k = cl((x - q.x) * c + (z - q.z) * s, -q.hl, q.hl), dx = q.x + c * k - x, dz = q.z + s * k - z; return [k, hyp(dx, dz), dx, dz]; };
  /* 被拖着走：仓鼠叼着一头，另一头拖在后面。笔最多横在嘴上，不会往回穿过身体 */
  function tow(q, s, P, fx, fz, dt) {
    const gx = P.x + fx * 3.5, gz = P.z + fz * 3.5; let ux = q.x - gx, uz = q.z - gz; const d = hyp(ux, uz) || 1; ux /= d; uz /= d; const f = ux * fx + uz * fz; if (f < .12) { const r = ux * -fz + uz * fx < 0 ? -1 : 1; ux = -fz * r * .993 + fx * .12; uz = fx * r * .993 + fz * .12; }
    const a = Math.atan2(uz * s, -ux * s), da = Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)), m = Math.min(1, dt * 18); q.vx = q.vz = q.w = q.vy = 0; q.air = false; q.live = true; q.y += (P.f - q.y) * m; q.top = q.y;
    const px = q.x, pz = q.z; go(q, (gx + ux * q.hl - q.x) * m, (gz + uz * q.hl - q.z) * m, da * m); q.up += (-s * Math.asin(Math.min(.5, .9 / (2 * q.hl))) - q.up) * m; pose(q);
    return { off: hyp(gx + ux * q.hl - q.x, gz + uz * q.hl - q.z), moved: hyp(q.x - px, q.z - pz) };
  }
  /* 有 kind 的能被仓鼠塞进腮帮子偷走。每件只有一个，模型在哪就是在哪：
     out：交出模型，地上就没有了；home：她捡回来，放回原处 */
  const of = k => L.find(q => q.kind === k);
  const out = k => { const q = of(k); q.off = true; q.live = false; return q; }, home = k => { const q = of(k); if (!q.off) return; q.off = false; q.spin.add(q.obj); q.obj.traverse(m => { if (m.isMesh) m.castShadow = true; }); [q.x, q.y, q.z, q.a] = q.home; q.vx = q.vy = q.vz = q.w = q.up = 0; q.air = false; q.top = q.y; pose(q); };
  const api = { put: (q, v) => { [q.x, q.y, q.z, q.a, q.up] = v; pose(q); } /* 监控回放时按记下的位置摆 */, of, out, home, list: L, add, nearest, tow, live: false,
    find(P, fx, fz) { let b = null, bd = 5.6; for (const q of L) { if (q.off || q.air || Math.abs(q.y - P.f) > 1.6) continue; const [k, d, dx, dz] = nearest(q, P.x, P.z); if (d < bd && (d < 2.6 || (dx * fx + dz * fz) / d > .25)) { bd = d; b = { q, s: k < 0 ? -1 : 1 }; } } return b; },
    /* P：仓鼠；mx, mz：它这一帧的速度；held：正叼着的那件不算。on.bump(q, 快慢)、on.land(q, 掉了多高) */
    tick(dt, P, mx, mz, held, on) {
      api.live = !!held; const ms = hyp(mx, mz);
      for (const q of L) { if (q === held || q.off) continue; q.snd -= dt;
        if (P && !q.air && Math.abs(q.y - P.f) < 2.2) { const [k, d, dx, dz] = nearest(q, P.x, P.z), R = 2.7; if (d < R && ms > 1) { // 碰到了：顺着接触的方向推，碰在一头就会打转
          const nx = d > .2 ? dx / d : mx / ms, nz = d > .2 ? dz / d : mz / ms, vn = mx * nx + mz * nz, cur = q.vx * nx + q.vz * nz; if (vn > 1) { const kick = Math.max(0, vn * 1.15 - cur), e = k / q.hl; q.vx += nx * kick; q.vz += nz * kick; q.w += (nx * Math.sin(q.a) + nz * Math.cos(q.a)) * -kick * e * .9 / q.hl; q.live = true; go(q, nx * (R - d) * .6, nz * (R - d) * .6, 0); if (kick > 5 && q.snd <= 0) { q.snd = .22; on.bump(q, Math.min(1, kick / 40)); } } } }
        if (!q.live) continue; api.live = true;
        const c = Math.cos(q.a), s = -Math.sin(q.a); let al = q.vx * c + q.vz * s, ac = -q.vx * s + q.vz * c;
        if (!q.air) { const soft = rug(q.x, q.z) && q.y < 2 || Room.soft(q.x, q.z, q.y - 5, 4) ? 2.6 : 1, dec = (u, f) => Math.sign(u) * Math.max(0, Math.abs(u) - f * soft * dt); al = dec(al, q.fr[0]); ac = dec(ac, q.fr[1]); q.w *= Math.exp(-dt * 5 * soft); if (q.roll) q.r += ac / q.h * dt; }
        q.vx = al * c - ac * s; q.vz = al * s + ac * c; q.up *= Math.exp(-dt * 9); go(q, q.vx * dt, q.vz * dt, q.w * dt);
        const g = under(q.x, q.z, q.y); if (q.y > g + .5 || q.air) { if (!q.air) { q.air = true; q.top = q.y; q.vy = 0; } q.vy -= 260 * dt; q.y += q.vy * dt; if (q.roll) q.r += dt * 9; q.up = Math.sin(q.r) * .35; if (q.y <= g) { q.y = g; const h = q.top - g, b = -q.vy * (q.cloth ? 0 : .22); q.top = g; if (h > 3) on.land(q, h); if (b > 9) q.vy = b; else { q.vy = 0; q.air = false; } } } else q.y = g;
        if (!q.air && hyp(q.vx, q.vz) < .4 && Math.abs(q.w) < .05 && Math.abs(q.up) < .01) { q.vx = q.vz = q.w = q.up = 0; q.live = false; } pose(q); }
    } };
  return api;
})();
