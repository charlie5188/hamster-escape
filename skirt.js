/* 她原来的百褶裙。网格和贴图是模型自带的，但它的裙骨只有一节，坐下、盘腿时会穿进腿里，所以改成布料解算：
     1. 裙子外面套一张网（NU 列 × NV 行），原来的每个点记住自己在网上的哪里、凸出多少，网怎么动褶子就怎么动；
     2. 网的上沿固定在腰上，下面全靠物理：重力、搭在大腿/小腿/脚/地板上、布不能拉长。褶子像一排很软的弹簧：没人拉就合着，膝盖一撑才打开，
        所以坐下时两膝之间绷紧、两边自己垂下去，不是均匀摊成一把扇子；
     3. 离下沿几厘米的地方封着一层黑底：仓鼠贴着地走，不能有一个能往上看的洞。 */
const Skirt = (() => {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const NU = LITE ? 32 : 48, RL = [30.6, 33.4, 36.4, 39.2, 42, 45.2, 48.6, 52, 55.4, 58.8, 62.2, 65.6, 69, 72.4, 75.4, 77.9], NV = RL.length, CAP = NV - 3, N = NU * NV, HIP = 42;
  const lOf = y => 129.1 - y; // 离脖子根多远
  /* 地毯的毛有 1 厘米多高（位置和大小对应 world.js 的 RG）。裙边要搭在毛尖上：贴着地板会陷进毛里，一动就一闪一闪 */
  const pile = (x, z) => { const t = clamp(((x + 29.3) * -4.7 + (z - 15.9) * -6.4) / 63, -.25, 1.1); return 1.35 * ss((59.5 - Math.hypot(x + 8, z + 14)) / 3) + 2.6 * ss((5 - Math.hypot(x + 29.3 + 4.7 * t, z - 15.9 + 6.4 * t)) / 2.6); /* 后一项：她坐下的地方有只袜子（room.js 的 sockB），裙边盖在上面 */ }, lay = (y, f) => y < f + .5 ? f + .5 * Math.exp((y - f - .5) * 2) : y; // lay：压到地上的几层布挤在一起，但上下顺序不变，不会互相抢着露出来
  let dbg; const id = (i, j) => (i + NU) % NU + j * NU;
  function make(part, mat, person) {
    // ---------- 从原网格量出每一圈的椭圆 ----------
    const P0 = part.g.attributes.position, N0 = part.g.attributes.normal, UV = part.g.attributes.uv, use = []; { const ix = part.g.index.array; for (let k = 0; k < ix.length; k += 3) if ([0, 1, 2].every(q => UV.getY(ix[k + q]) > .3)) use.push(ix[k], ix[k + 1], ix[k + 2]); }
    const ring = RL.map(L => { const l = clamp(L, 32.2, 74.5); /* 裙边和腰口前后不一样高，切到最边上会只切到半圈 */ let x = 0, f = -99, b = 99; for (let k = 0; k < use.length; k += 3) for (let q = 0; q < 3; q++) { const a = use[k + q], c = use[k + (q + 1) % 3], la = lOf(P0.getY(a)), lc = lOf(P0.getY(c)); if ((la - l) * (lc - l) > 0 || la === lc) continue; const t = (l - la) / (lc - la), z = lerp(P0.getZ(a), P0.getZ(c), t); x = Math.max(x, Math.abs(lerp(P0.getX(a), P0.getX(c), t))); f = Math.max(f, z); b = Math.min(b, z); } return [x, f, b]; }); // 每个高度横着切一刀
    const E = RL.map((l, j) => { const q = ring[j], z = (q[1] + q[2]) / 2 + 2.6 * (1 - ss((l - 36) / 14)); return { rx: q[0] - .8, rz: (q[1] - q[2]) / 2 - .8, z, z0: (q[1] + q[2]) / 2 }; });
    dbg = E; const rowAt = l => { let j = 0; while (j < NV - 2 && l > RL[j + 1]) j++; return [j, (l - RL[j]) / (RL[j + 1] - RL[j])]; }, el = (j, t, k) => lerp(E[j][k], E[j + 1][k], clamp(t, 0, 1));
    const grid = hug => { const G = new Float32Array(N * 3); for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = i / NU * TAU, k = id(i, j) * 3, h = hug * ss((RL[j] - 42) / 26); G[k] = Math.sin(a) * lerp(E[j].rx, 18, h); G[k + 1] = HIP - RL[j]; G[k + 2] = E[j].z + Math.cos(a) * lerp(E[j].rz, 13.6, h); } return G; }, rest0 = grid(0), rest = grid(1); // rest0：它本来张开的样子，只用来量褶子；rest：贴着腿的样子

    // ---------- 笼子上某一点的位置和朝向 ----------
    const nor = new Float32Array(N * 3), tan = new Float32Array(N * 3), wid = new Float32Array(N);
    const frames = P => { for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const k = id(i, j), a = id(i + 1, j) * 3, b = id(i - 1, j) * 3, c = id(i, Math.min(NV - 1, j + 1)) * 3, d = id(i, Math.max(0, j - 1)) * 3, ux = P[a] - P[b], uy = P[a + 1] - P[b + 1], uz = P[a + 2] - P[b + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1, u = Math.hypot(ux, uy, uz) || 1; nor[k * 3] = nx / l; nor[k * 3 + 1] = ny / l; nor[k * 3 + 2] = nz / l; tan[k * 3] = ux / u; tan[k * 3 + 1] = uy / u; tan[k * 3 + 2] = uz / u; wid[k] = u; } };
    const F = { p: V(), n: V(), t: V(), b: V(), w: 0 }, W4 = [0, 0, 0, 0], I4 = [0, 0, 0, 0];
    const at = (P, u, v) => { const i = Math.floor(u), j = clamp(Math.floor(v), 0, NV - 2), a = u - i, b = v - j, c = clamp(b, 0, 1); I4[0] = id(i, j); I4[1] = id(i + 1, j); I4[2] = id(i, j + 1); I4[3] = id(i + 1, j + 1); F.p.set(0, 0, 0); F.n.set(0, 0, 0); F.t.set(0, 0, 0); F.w = 0; for (let q = 0; q < 4; q++) { const w = (q & 1 ? a : 1 - a) * (q & 2 ? b : 1 - b), s = (q & 1 ? a : 1 - a) * (q & 2 ? c : 1 - c), k = I4[q] * 3; F.p.x += P[k] * w; F.p.y += P[k + 1] * w; F.p.z += P[k + 2] * w; F.n.x += nor[k] * s; F.n.y += nor[k + 1] * s; F.n.z += nor[k + 2] * s; F.t.x += tan[k] * s; F.t.y += tan[k + 1] * s; F.t.z += tan[k + 2] * s; F.w += wid[I4[q]] * s; } F.n.normalize(); F.t.addScaledVector(F.n, -F.t.dot(F.n)).normalize(); F.b.crossVectors(F.n, F.t); };

    // ---------- 切细，再把每个点绑到笼子上 ----------
    let vs = [], tr = []; { const map = new Map(); for (const i of use) { if (!map.has(i)) { map.set(i, vs.length); vs.push([P0.getX(i), lOf(P0.getY(i)), P0.getZ(i), N0.getX(i), N0.getY(i), N0.getZ(i), UV.getX(i), UV.getY(i)]); } tr.push(map.get(i)); } }
    for (let n = 0; n < 2; n++) { const mid = new Map(), out = [], m = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; if (!mid.has(k)) { mid.set(k, vs.length); vs.push(vs[a].map((v, q) => (v + vs[b][q]) / 2)); } return mid.get(k); }; for (let k = 0; k < tr.length; k += 3) { const [a, b, c] = [tr[k], tr[k + 1], tr[k + 2]], x = m(a, b), y = m(b, c), z = m(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); } tr = out; }
    const M = vs.length, bu = new Float32Array(M), bv = new Float32Array(M), off = new Float32Array(M * 3), nl = new Float32Array(M * 3), bw = new Float32Array(M), t0 = V(); frames(rest0);
    vs.forEach((q, k) => { const [j, t] = rowAt(q[1]), z = q[2] - el(j, t, 'z0'), a = Math.atan2(q[0] / el(j, t, 'rx'), z / el(j, t, 'rz')); bu[k] = ((a / TAU * NU) % NU + NU) % NU; bv[k] = j + t; at(rest0, bu[k], bv[k]); t0.set(q[0], HIP - q[1], q[2] + el(j, t, 'z') - el(j, t, 'z0')).sub(F.p); off.set([t0.dot(F.t), t0.dot(F.b), t0.dot(F.n)], k * 3); t0.set(q[3], q[4], q[5]).normalize(); nl.set([t0.dot(F.t), t0.dot(F.b), t0.dot(F.n)], k * 3); bw[k] = F.w; });
    const g = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(M * 3), 3), nrm = new T.BufferAttribute(new Float32Array(M * 3), 3); g.setAttribute('position', pos); g.setAttribute('normal', nrm); g.setAttribute('uv', new T.BufferAttribute(Float32Array.from(vs.flatMap(q => [q[6], q[7]])), 2)); g.setIndex(tr);
    const mesh = new T.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; person.add(mesh);
    // 封在里面的黑底：只朝下的那面看得见，从上面看不到它
    const cg = new T.BufferGeometry(), cp = new T.BufferAttribute(new Float32Array((NU + 1) * 3), 3); cg.setAttribute('position', cp); { const ix = []; for (let i = 0; i < NU; i++) ix.push(NU, (i + 1) % NU, i); cg.setIndex(ix); } const cap = new T.Mesh(cg, new T.MeshBasicMaterial({ color: 0x010102, fog: false })); cap.frustumCulled = false; person.add(cap);

    // ---------- 布料 ----------
    const p = new Float32Array(N * 3), o = new Float32Array(N * 3), goal = new Float32Array(N * 3), D = (a, b) => Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]), PIN = 3, OPEN = 2.4;
    /* 每条线：a, b, 最短, 多长以内不使劲, 最长, 太短时推多少, 撑开时往回收多少。竖线几乎不能变长；横线（褶子）从合着到全打开能长到 OPEN 倍，一路有一点往回收的劲 */
    const C = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = id(i, j); if (j >= PIN) { const b = id(i + 1, j), l = D(a, b), c = id(i + 2, j), m = D(a, c); C.push([a, b, l * .6, l, l * OPEN, .3, .035]); C.push([a, c, m * .82, m, m * OPEN, .12, 0]); } if (j) { const b = id(i, j - 1), l = D(a, b); C.push([a, b, l * .92, l, l * 1.008, .4, 1]); if (j >= PIN) for (const s of [-1, 1]) { const c = id(i + s, j - 1), m = D(a, c); C.push([a, c, m * .55, m * 1.1, Math.hypot(l, D(a, id(i + 1, j)) * OPEN), .08, .01]); } } if (j > 1) { const b = id(i, j - 2), l = D(a, b); C.push([a, b, l * .8, l, l * 1.01, .22, 0]); } }
    const NC = C.length, ca = Uint16Array.from(C, c => c[0] * 3), cb = Uint16Array.from(C, c => c[1] * 3), cv = Float32Array.from(C.flatMap(c => c.slice(2)));
    const was = new Float32Array(N * 3), Q = new T.Quaternion(), qi = new T.Quaternion(), A = V(), Bv = V(), H = [V(), V()], R = [new T.Quaternion(), new T.Quaternion()], DOWN = V(0, -1, 0); let flex = [0, 0], caps = [], balls = [];
    function aim(c) { // 每个点“大概该在哪”：腰上的跟腰，前片跟着大腿抬起来，后片留在胯后面
      const { J, TL, TP, TQ } = c; qi.copy(J.pq).conjugate(); for (let s = 0; s < 2; s++) { H[s].set(s ? VRM.LEG.x : -VRM.LEG.x, -VRM.LEG.drop, 0); A.subVectors(J.kn[s], J.hj[s]).normalize().applyQuaternion(qi); R[s].setFromUnitVectors(DOWN, A); flex[s] = ss((A.angleTo(DOWN) - .45) / .9); }
      const low = ss((flex[0] + flex[1]) / 1.2); for (let j = 0; j < NV; j++) { const l = RL[j]; if (l < HIP) { let k = 0; while (k < TL.length - 2 && l > TL[k + 1]) k++; const t = (l - TL[k]) / (TL[k + 1] - TL[k]); Bv.lerpVectors(TP[k], TP[k + 1], t); Q.copy(TQ[k]).slerp(TQ[k + 1], t); } else { Q.copy(J.pq); Bv.copy(J.hip); }
        for (let i = 0; i < NU; i++) { const k = id(i, j) * 3, x = rest[k], y = l < HIP ? 0 : HIP - l, z = rest[k + 2]; A.set(x, y, z); if (l > HIP) { const f = (1 + Math.cos(i / NU * TAU)) / 2, m = ss((l - HIP) / 9) * lerp(.1, 1, f), r = ss(.5 + x / 14); let ax = 0, ay = 0, az = 0; for (let s = 0; s < 2; s++) { const q = s ? r : 1 - r; t0.set(x, y, z).sub(H[s]).applyQuaternion(R[s]).add(H[s]); ax += t0.x * q; ay += t0.y * q; az += t0.z * q; } A.x += (ax - x) * m; A.y += (ay - y) * m; A.z += (az - z) * m; } A.applyQuaternion(Q).add(Bv); if (low > 0 && l > HIP) { /* 垂到地上（后面是垂到小腿上）还有剩的，就往外铺开 */ const a = i / NU * TAU, b = lerp(.6 + pile(A.x, A.z), CALF, ss((-Math.cos(a) - .1) / .5)), e = (b - A.y) * low; if (e > 0) { t0.set(Math.sin(a), 0, Math.cos(a)).applyQuaternion(J.pq); t0.y = 0; t0.normalize(); A.y += e; A.x += t0.x * e * FAN; A.z += t0.z * e * FAN; } } goal[k] = A.x; goal[k + 1] = A.y; goal[k + 2] = A.z; } }
      caps = []; for (let s = 0; s < 2; s++) caps.push([J.hj[s], J.kn[s], 7.8, 6.2], [J.kn[s], J.an[s], 6.6, 4.9], [J.an[s], c.toe[s], 4.8, 3.6]); balls = c.balls;
    }
    /* 布有没有滑到大腿的另一侧去：从“大概该在哪”到现在的位置连一条线，线要是穿过了大腿芯子，就是走错边了。
       走错边的点先不碰撞，直接拉回来。动作再快，裙子也不会从腿上滑脱 */
    /* 坐下、跪下的人会顺手把裙子捋平：前片往膝盖那头、后片往屁股底下，过了膝盖和屁股就松手，剩下的自己垂。
       不捋的话布会一点点往腰上缩，腿露出来一大截 */
    const PD = V(), TH = [V(), V()], tl = [0, 0];
    function tidy(w) {
      const low = ss((flex[0] + flex[1]) / 1.2); w *= low; if (w < .002) return; const hp = balls[0][0]; for (let s = 0; s < 2; s++) { TH[s].subVectors(caps[s * 3][1], caps[s * 3][0]); tl[s] = TH[s].length(); TH[s].multiplyScalar(1 / tl[s]); } PD.set(0, -1, 0).applyQuaternion(balls[0][1]);
      for (let i = 0; i < NU; i++) { const a = i / NU * TAU, s = Math.sin(a) > 0 ? 1 : 0, wf = ss(Math.cos(a) * 1.2 + .35), wb = ss(.15 - Math.cos(a) * 1.6), t = TH[s], h = caps[s * 3][0]; for (let j = PIN; j < NV; j++) { const k = id(i, j) * 3, x = p[k], y = p[k + 1], z = p[k + 2], u = (x - h.x) * t.x + (y - h.y) * t.y + (z - h.z) * t.z, v = (x - hp.x) * PD.x + (y - hp.y) * PD.y + (z - hp.z) * PD.z, g = w * (.25 + .75 * j / NV), f = g * wf * (1 - ss((u - tl[s] + 3) / 6)), b = g * wb * (1 - ss((v - 7) / 8)); p[k] += t.x * f + PD.x * b; p[k + 1] += t.y * f + PD.y * b; p[k + 2] += t.z * f + PD.z * b; } }
    }
    const hipL = V(), hipR = V(), core = [hipL, hipR, 9, 9], bad = new Uint8Array(N), wrong = new Float32Array(N); let lost = 0;
    function check() {
      hipL.set(-5, -3, 0).applyQuaternion(balls[0][1]).add(balls[0][0]); hipR.set(5, -3, 0).applyQuaternion(balls[0][1]).add(balls[0][0]); lost = 0; for (let k = NU * 6; k < N; k++) { /* 腰下面那几排离腰太近，跑不到别处去，不用查 */ const i = k * 3; let on = 0; const px = goal[i], py = goal[i + 1], pz = goal[i + 2], ux = p[i] - px, uy = p[i + 1] - py, uz = p[i + 2] - pz, a = ux * ux + uy * uy + uz * uz;
        if (a > 30) for (let q = 0; q < 3; q++) { const [A0, B0, ra, rb] = q < 2 ? caps[q * 3] : core, vx = B0.x - A0.x, vy = B0.y - A0.y, vz = B0.z - A0.z, wx = px - A0.x, wy = py - A0.y, wz = pz - A0.z, b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz, D = a * c - b * b; let S = D > 1e-6 ? clamp((b * e - c * d) / D, 0, 1) : 0, t = clamp((b * S + e) / c, 0, 1); S = clamp((b * t - d) / a, 0, 1); if (S < .02 || S > .98 || q < 2 && t > .84) continue; /* 从膝盖前头绕下来的不算 */ const x = wx + ux * S - vx * t, y = wy + uy * S - vy * t, z = wz + uz * S - vz * t; if (Math.sqrt(x * x + y * y + z * z) < (ra + (rb - ra) * t) * .4) { on = 1; break; } }
        bad[k] = on ? Math.min(20, bad[k] + 1) : Math.max(0, bad[k] - 1); wrong[k] = ss((bad[k] - 6) / 10); if (wrong[k]) lost++; }
    }
    /* 跪坐时，后片和两侧往“铺开的样子”轻轻带：不带的话，后摆会被屁股和小腿夹住、卷上来，小腿露出一大截。前片不带，搭在膝盖上自己垂 */
    const SP = .016, FAN = .5, CALF = 7.5, /* 力度、铺开多少、小腿有多高。力度再大就又摊成一把扇子 */ back = Float32Array.from({ length: NU }, (_, i) => ss((.45 - Math.cos(i / NU * TAU)) / .7)); let spread = 1;
    function step(h, damp, pull, iter, far = 0) {
      // pull：往“大概该在哪”轻轻带一点。只有站着时有，腿一弯就放手，全交给重力
      const fl = ss((flex[0] + flex[1]) / 1.2), gy = -980 * h * h, kp = 1 - Math.pow(1 - pull * (1 - fl) - .0015, h * 60);
      for (let k = NU * PIN * 3; k < N * 3; k += 3) { const kq = kp + (1 - kp) * fl * spread * back[k / 3 % NU] * SP * h * 60; for (let e = 0; e < 3; e++) { const v = clamp((p[k + e] - o[k + e]) * damp, -4, 4); o[k + e] = p[k + e]; p[k + e] += v + (e === 1 ? gy : 0); p[k + e] += (goal[k + e] - p[k + e]) * kq; } }
      const pin = NU * PIN * 3; for (let k = pin; k < N * 3; k++) was[k] = o[k]; for (let k = 0; k < pin; k++) { o[k] = p[k]; p[k] = goal[k]; }
      check(); if (lost) for (let k = NU * PIN; k < N; k++) if (wrong[k]) { const i = k * 3, x = goal[i] - p[i], y = goal[i + 1] - p[i + 1], z = goal[i + 2] - p[i + 2], f = Math.min(.12, .9 / (Math.hypot(x, y, z) || 1)) * wrong[k]; p[i] += x * f; p[i + 1] += y * f; p[i + 2] += z * f; o[i] += x * f; o[i + 1] += y * f; o[i + 2] += z * f; }
      for (let n = 0; n < iter; n++) {
        for (let c = 0, q = 0; c < NC; c++, q += 5) { const x = ca[c], y = cb[c], dx = p[x] - p[y], dy = p[x + 1] - p[y + 1], dz = p[x + 2] - p[y + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4; let d; if (l > cv[q + 2]) d = l - cv[q + 2] + (cv[q + 2] - cv[q + 1]) * Math.min(1, cv[q + 4]) * .5; else if (l > cv[q + 1]) d = (l - cv[q + 1]) * cv[q + 4]; else if (l < cv[q]) d = (l - cv[q]) * cv[q + 3]; else continue; const wa = x < pin ? 0 : 1, wb = y < pin ? 0 : 1; if (!(wa + wb)) continue; d /= l * (wa + wb); if (wa) { p[x] -= dx * d; p[x + 1] -= dy * d; p[x + 2] -= dz * d; } if (wb) { p[y] += dx * d; p[y + 1] += dy * d; p[y + 2] += dz * d; } }
        if (n % 2 && n < iter - 1) continue;
        for (let k = pin; k < N * 3; k += 3) { let hit = 0; const wk = 1 - wrong[k / 3]; if (wk > 0)
          for (const [a, b, ra, rb] of caps) { const ex = b.x - a.x, ey = b.y - a.y, ez = b.z - a.z, qx = p[k] - a.x, qy = p[k + 1] - a.y, qz = p[k + 2] - a.z, t = clamp((qx * ex + qy * ey + qz * ez) / (ex * ex + ey * ey + ez * ez), 0, 1), r = ra + (rb - ra) * t, dx = qx - ex * t, dy = qy - ey * t, dz = qz - ez * t, l2 = dx * dx + dy * dy + dz * dz; if (l2 < r * r && l2 > 1e-4) { const l = Math.sqrt(l2), m = (r - l) / l * wk; p[k] += dx * m; p[k + 1] += dy * m; p[k + 2] += dz * m; hit = 1; } }
          for (const [c, q, q0, r] of balls) { A.set(p[k], p[k + 1], p[k + 2]).sub(c).applyQuaternion(q0); const l = Math.hypot(A.x / r.x, A.y / r.y, A.z / r.z); if (l < 1 && l > .01) { A.multiplyScalar(1 / l).applyQuaternion(q).add(c); p[k] = A.x; p[k + 1] = A.y; p[k + 2] = A.z; hit = 1; } }
          if (p[k + 1] < 4.6) { const fy = .6 + pile(p[k], p[k + 2]); if (p[k + 1] < fy) { p[k + 1] = fy; hit = 1; } } if (hit && n === iter - 1) for (let e = 0; e < 3; e++) o[k + e] += (p[k + e] - o[k + e]) * .6; } // 搭着东西的地方有摩擦，不会一直往下滑
      }
      if (far) for (let k = pin; k < N * 3; k += 3) { const x = p[k] - was[k], y = p[k + 1] - was[k + 1], z = p[k + 2] - was[k + 2], l = Math.hypot(x, y, z); if (l > far) { const m = far / l; p[k] = was[k] + x * m; p[k + 1] = was[k + 1] + y * m; p[k + 2] = was[k + 2] + z * m; } }
    }
    const draw = () => {
      frames(p); const a = pos.array, b = nrm.array; for (let k = 0; k < M; k++) { at(p, bu[k], bv[k]); const q = k * 3, s = clamp(bw[k] / F.w, .35, 1.15), x = off[q], y = off[q + 1], z = off[q + 2] * s, u = nl[q] * s, v = nl[q + 1], n = nl[q + 2] + (1 - Math.min(1, s)) * .4; a[q] = F.p.x + F.t.x * x + F.b.x * y + F.n.x * z; a[q + 2] = F.p.z + F.t.z * x + F.b.z * y + F.n.z * z; const Y = F.p.y + F.t.y * x + F.b.y * y + F.n.y * z; a[q + 1] = Y > 4.7 ? Y : lay(Y, .12 + pile(a[q], a[q + 2])); b[q] = F.t.x * u + F.b.x * v + F.n.x * n; b[q + 1] = F.t.y * u + F.b.y * v + F.n.y * n; b[q + 2] = F.t.z * u + F.b.z * v + F.n.z * n; } // 褶子被撑开时就变浅
      pos.needsUpdate = nrm.needsUpdate = true; const c = cp.array; let x = 0, y = 0, z = 0; for (let i = 0; i < NU; i++) { const k = id(i, CAP) * 3; x += p[k] / NU; y += p[k + 1] / NU; z += p[k + 2] / NU; } for (let i = 0; i < NU; i++) { const k = id(i, CAP) * 3; c[i * 3] = lerp(p[k], x, .05); c[i * 3 + 1] = lerp(p[k + 1], y, .05); c[i * 3 + 2] = lerp(p[k + 2], z, .05); } c[NU * 3] = x; c[NU * 3 + 1] = y; c[NU * 3 + 2] = z; cp.needsUpdate = true;
    };
    let ready = false; const lp = V(), G1 = new Float32Array(N * 3), SB = [0, 1, 2, 3, 4, 5].map(() => [V(), V()]);
    /* 切镜头：布不能凭空出现在最后的样子上。先让她在高处站直、裙子垂好，再用大半秒“坐下去”，裙子怎么搭在腿上就和真的坐下时一样 */
    function settle(c) {
      const { J } = c, low = ss((flex[0] + flex[1]) / 1.2), up = low * Math.max(0, VRM.LEG.thigh + 8 - J.hip.y + 16), F = SB, real = caps; ready = true; G1.set(goal);
      real.forEach((q, i) => { const s = i / 3 | 0, k = i % 3; [0, 1].forEach(e => { const l = [0, VRM.LEG.thigh, VRM.LEG.thigh + VRM.LEG.shin][k + e]; if (l == null) F[i][e].copy(F[i][0]).add(V(0, 0, 9).applyQuaternion(J.pq)); else F[i][e].set(0, -l, 0).applyQuaternion(J.pq).add(J.hj[s]); F[i][e].y += up; }); });
      const pre = low > .02 ? 34 : 0, run = pre ? 46 : 0, mv = real.map(q => [V(), V(), q[2], q[3]]), b0 = balls.map(b => [b[0].clone(), ...b.slice(1)]), hip = b0[0][0], lift = (u, e) => { // u：0 站着 1 坐好
        for (let k = 0; k < NU * PIN * 3; k += 3) { goal[k] = G1[k]; goal[k + 1] = G1[k + 1] + up * (1 - u); goal[k + 2] = G1[k + 2]; } real.forEach((q, i) => { mv[i][0].lerpVectors(F[i][0], q[0], u); mv[i][1].lerpVectors(F[i][1], q[1], u); }); hip.copy(balls[0][0]).y += up * (1 - u); caps = mv; };
      if (pre) { const Qp = J.pq; for (let k = 0; k < N * 3; k += 3) { A.set(rest[k], rest[k + 1], rest[k + 2]).applyQuaternion(Qp).add(J.hip); p[k] = A.x; p[k + 1] = A.y + up; p[k + 2] = A.z; } lift(0); o.set(p); const all = balls; balls = [b0[0]]; spread = 0; for (let n = 0; n < pre; n++) step(1 / 60, .9, 0, 6); for (let n = 1; n <= run; n++) { lift(ss(n / run)); tidy(.4 * ss((n / run - .3) * 2)); step(1 / 60, .95, 0, 8); } balls = all; caps = real; spread = 1; goal.set(G1); for (let n = 0; n < 44; n++) { tidy(n < 14 ? .4 : 0); step(1 / 60, n < 28 ? .94 : .8, 0, 8); } }
      else { p.set(goal); o.set(goal); for (let n = 0; n < 60; n++) step(1 / 60, n < 40 ? .93 : .8, .05, 8); }
      o.set(p);
    }
    return { mesh, cap, p, get lost() { return lost; }, wrong, caps: () => caps, show: v => { mesh.visible = cap.visible = v; if (!v) ready = false; },
      tick(dt, cut, c) { aim(c); const far = lp.distanceTo(c.J.hip) > 14; A.copy(c.J.hip).sub(lp).multiplyScalar(.55); lp.copy(c.J.hip); cap.visible = mesh.visible && flex[0] + flex[1] < .9; /* 坐下、跪下时裙摆落在地上，封底反而会从小腿上露出来 */ if (cut || far || !ready || dt <= 0) settle(c); else { for (let k = 0; k < N * 3; k += 3) { p[k] += A.x; p[k + 1] += A.y; p[k + 2] += A.z; o[k] += A.x; o[k + 1] += A.y; o[k + 2] += A.z; } /* 人挪得快时，裙子先跟上一半，剩下一半才是飘 */ const n = clamp(Math.ceil(dt * 70), 1, 3); for (let i = 0; i < n; i++) { tidy(.2 * (dt / n * 60) ** 2); step(dt / n, Math.pow(.965, dt / n * 60), .05, LITE ? 7 : 9, 2.2 * dt / n * 60); } } draw(); } };
  }
  return { make, get E() { return dbg; } };
})();
/* 睡衣的下半截：形状在 Blender 里已经垂好了，这里只管“动”。衣摆上铺一张小网（NU 列 × 7 行），每个网点就是一根骨头，衣服的点改成跟着最近的四根走：
     1. 站着不动时，网点就在原来的位置，衣服和 Blender 里垂好的一模一样；
     2. 她一动，网点慢半拍跟上来，衣摆就会晃；身子一斜，重力把衣摆往下带；
     3. 碰到大腿就让开。往哪边让，看这块布本来在腿的哪一面：前襟永远在腿的上面，侧片永远在腿的外侧。趴着时大腿折上来贴着肚子，只按“离得最近的那边”推的话，布会从腿的两边分开，把腿漏出来。 */
const Hem = (() => {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const NU = LITE ? 14 : 20, RY = [114, 107, 100, 93, 87, 81.5, 76.5], NR = RY.length, N = NU * NR, id = (i, j) => (i + NU) % NU + j * NU, KEEP = [1, .5, .3, .17, .11, .085, .07]; // KEEP：越靠下摆越松
  /* g：睡衣上衣；first：新骨头从第几号开始；legs：[右, 左] 大腿骨头的编号；hips：站直时大腿根在哪 */
  function make(g, first, legs, hips) {
    const P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, M = P.count, low = []; for (let k = 0; k < M; k++) if (P.getY(k) < RY[0] + 4 && Math.abs(P.getX(k)) < 20) low.push(k);
    const zc = RY.map(y => { let a = -99, b = 99; for (const k of low) if (Math.abs(P.getY(k) - y) < 1.5) { a = Math.max(a, P.getZ(k)); b = Math.min(b, P.getZ(k)); } return (a + b) / 2; }), zAt = y => { let j = 0; while (j < NR - 2 && y < RY[j + 1]) j++; return lerp(zc[j], zc[j + 1], clamp((RY[j] - y) / (RY[j] - RY[j + 1]), 0, 1)); }, ang = (x, y, z) => Math.atan2(x / 14, (z - zAt(y)) / 11);
    // 每个网点：原来在哪、原来跟着哪些骨头（取附近布的平均）
    const rest = new Float32Array(N * 3), W = [], WL = [];
    for (let j = 0; j < NR; j++) for (let i = 0; i < NU; i++) { const a = i / NU * TAU, w = new Map(); let s = 0, x = 0, y = 0, z = 0; for (const k of low) { const dy = (P.getY(k) - RY[j]) / 2; if (Math.abs(dy) > 2) continue; const d0 = ang(P.getX(k), P.getY(k), P.getZ(k)) - a, da = d0 - Math.round(d0 / TAU) * TAU, q = Math.exp(-dy * dy - (da / .14) ** 2); if (q < .02) continue; s += q; x += P.getX(k) * q; y += P.getY(k) * q; z += P.getZ(k) * q; for (let e = 0; e < 4; e++) { const b = SI.array[k * 4 + e], v = SW.array[k * 4 + e] * q; if (v) w.set(b, (w.get(b) || 0) + v); } }
      rest.set([x / s, y / s, z / s], id(i, j) * 3); { const lw = legs.map(n => (w.get(n) || 0) / s), tw = 1 - lw[0] - lw[1]; WL.push(lw); W.push([...w].filter(([n]) => !legs.includes(n)).map(([n, q]) => [n, q / s / tw])); } }
    for (const k of low) { const y = P.getY(k); if (y >= RY[0]) continue; let j = 0; while (j < NR - 2 && y < RY[j + 1]) j++; const t = clamp((RY[j] - y) / (RY[j] - RY[j + 1]), 0, 1.15), u = ((ang(P.getX(k), y, P.getZ(k)) / TAU + 1) % 1) * NU, i = Math.floor(u), f = u - i; SI.array.set([first + id(i, j), first + id(i + 1, j), first + id(i, j + 1), first + id(i + 1, j + 1)], k * 4); SW.array.set([(1 - f) * (1 - t), f * (1 - t), (1 - f) * t, f * t], k * 4); }
    SI.needsUpdate = SW.needsUpdate = true;
    const bones = Array.from({ length: N }, () => { const b = new T.Bone(); b.matrixAutoUpdate = false; return b; });
    // 网点的朝向：横向看左右两个邻居，竖向看上下两个
    const X = V(), Y = V(), Z = V(), m = new T.Matrix4(), v = V(), c = V(), basis = (p, i, j, out, up) => { const a = id(i + 1, j) * 3, b = id(i - 1, j) * 3, d = id(i, Math.max(0, j - 1)) * 3, e = id(i, Math.min(NR - 1, j + 1)) * 3; X.set(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]).normalize(); Y.set(p[d] - p[e], p[d + 1] - p[e + 1], p[d + 2] - p[e + 2]); if (up) { const q = id(i, j) * 3, l = Math.hypot(rest[d] - rest[e], rest[d + 1] - rest[e + 1], rest[d + 2] - rest[e + 2]), f = l * clamp(1.6 - 2 * Y.length() / l, 0, 1.2); /* 布挤在一起时上下两点几乎重合，算出来的朝向会乱翻，边缘就碎成一片片。这时改用这块布“本来该朝哪” */ Y.x += up[q] * f; Y.y += up[q + 1] * f; Y.z += up[q + 2] * f; } Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); return out.makeBasis(X, Y, Z); };
    const inv = Array.from({ length: N }, (_, k) => basis(rest, k % NU, k / NU | 0, new T.Matrix4()).setPosition(rest[k * 3], rest[k * 3 + 1], rest[k * 3 + 2]).clone().invert());
    const p = new Float32Array(N * 3), o = new Float32Array(N * 3), goal = new Float32Array(N * 3), D = (a, b) => Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]);
    const C = []; for (let j = 1; j < NR; j++) for (let i = 0; i < NU; i++) { const a = id(i, j), h = D(a, id(i + 1, j)), u = D(a, id(i, j - 1)); C.push([a * 3, id(i + 1, j) * 3, h * .7, h * 1.05], [a * 3, id(i, j - 1) * 3, u * Hem.D, u * 1.02]); }
    let caps = [], ready = false; const G = V(), dn = V(), lp = V(), sh = V(), PC = V(), PQ = new T.Quaternion(), PI = new T.Quaternion(), PR = [12.6, 10, 9];
    const near = (x, y, z, q) => { const [a, b, ra, rb] = q, ex = b.x - a.x, ey = b.y - a.y, ez = b.z - a.z, qx = x - a.x, qy = y - a.y, qz = z - a.z, t = clamp((qx * ex + qy * ey + qz * ez) / (ex * ex + ey * ey + ez * ez), 0, 1); near.x = qx - ex * t; near.y = qy - ey * t; near.z = qz - ez * t; near.r = ra + (rb - ra) * t; return near.l = Math.hypot(near.x, near.y, near.z); };
    // 每个网点在腿的哪一面（站直时量好）。站直时裤子本来就有一点点凸出衣摆（画的时候往后藏了），那一点不算碰到
    const U = [0, 1].map(s => Array.from({ length: N }, (_, k) => { const x = rest[k * 3] - hips[s].x, z = rest[k * 3 + 2] - hips[s].z, l = Math.hypot(x, z) || 1, own = rest[k * 3] * (s ? 1 : -1); return own < -3 ? null : { u: V(x / l, 0, z / l), f: ss((z / l + .75) / .4), a: ss((z / l + .35) / .7), w: V(), off: 0 }; })), pel = new Float32Array(N).fill(1), E = [V(), V()], LN = [1, 1], UP = new Float32Array(N * 3), uq = V();
    const tuck = new Float32Array(N), front = Float32Array.from({ length: N }, (_, k) => ss((ang(rest[k * 3], rest[k * 3 + 1], rest[k * 3 + 2]) ** 2 < 9 ? Math.cos(ang(rest[k * 3], rest[k * 3 + 1], rest[k * 3 + 2])) - .15 : 0) / .4)), side = front.map((_, k) => { const c = Math.cos(ang(rest[k * 3], rest[k * 3 + 1], rest[k * 3 + 2])); return ss((c + .75) / .5) * ss((.93 - c) / .3); }), flex = [0, 0]; let deep = 0; // tuck：大腿折得很深时，前襟夹在肚子和大腿中间，看不见，不用再管它碰没碰到腿
    function hug(a, k, s, measure) {
      const h = U[s][k]; if (!h) return 0; const i = k * 3, A = caps[s][0], e = E[s], u = h.w, dx = a[i] - A.x, dy = a[i + 1] - A.y, dz = a[i + 2] - A.z, t = dx * e.x + dy * e.y + dz * e.z, ov = t < 0 ? -t : t > LN[s] ? t - LN[s] : 0, R = lerp(caps[s][2], caps[s][3], clamp(t / LN[s], 0, 1)); if (ov >= R) return 0;
      const rr = Math.sqrt(R * R - ov * ov), qx = dx - t * e.x, qy = dy - t * e.y, qz = dz - t * e.z, al = qx * u.x + qy * u.y + qz * u.z, sd = Math.sqrt(Math.max(0, qx * qx + qy * qy + qz * qz - al * al)), need = (sd < rr ? Math.sqrt(rr * rr - sd * sd) : (rr - sd) * 3) - al; if (measure) { h.off = clamp(need, 0, 6); return 0; }
      const d = need - h.off * (1 - .85 * ss((flex[s] - .7) / .9)); if (d <= 0) return 0; const m = d * h.f * (1 - tuck[k]); a[i] += u.x * m; a[i + 1] += u.y * m; a[i + 2] += u.z * m; return 1;
    }
    function hit(k, a) {
      const i = k * 3; let on = hug(a, k, 0) | hug(a, k, 1); const fr = 1 - tuck[k]; if (fr > .02) for (let s = 2; s < 4; s++) if (near(a[i], a[i + 1], a[i + 2], caps[s]) < near.r && near.l > .01) { const f = (near.r - near.l) / near.l * fr; a[i] += near.x * f; a[i + 1] += near.y * f; a[i + 2] += near.z * f; on = 1; }
      v.set(a[i], a[i + 1], a[i + 2]).sub(PC).applyQuaternion(PI); const l = Math.hypot(v.x / PR[0], v.y / PR[1], v.z / PR[2]); if (l < pel[k] && l > .05 && fr > .02) { v.multiplyScalar(lerp(1, pel[k] / l, fr)).applyQuaternion(PQ).add(PC); a[i] = v.x; a[i + 1] = v.y; a[i + 2] = v.z; on = 1; } if (a[i + 1] < 1.4) { a[i + 1] = 1.4; on = 1; } return on;
    }
    { caps = hips.map(h => [h, V(h.x, h.y - 33.7, h.z), 8.6, 7.6]); E.forEach((e, s) => { e.set(0, -1, 0); LN[s] = 33.7; U[s].forEach((h, k) => { if (h) { h.w.copy(h.u); hug(rest, k, s, 1); } }); }); const c0 = V((hips[0].x + hips[1].x) / 2, hips[0].y + 1.4, hips[0].z - .6); for (let k = 0; k < N; k++) pel[k] = Math.min(1, Math.hypot((rest[k * 3] - c0.x) / PR[0], (rest[k * 3 + 1] - c0.y) / PR[1], (rest[k * 3 + 2] - c0.z) / PR[2])); }
    /* 每个网点本来该在哪：先跟着腰和胯，再绕着大腿根转过去一部分（前襟几乎全跟，侧片跟一半，背片几乎不跟）。
       是“转”过去，不是在两个位置之间取中点：她趴着时大腿折了一百多度，取中点的话，布会缩进大腿根里去 */
    const PV = V(), ro = [new T.Quaternion(), new T.Quaternion()], I0 = new T.Quaternion(), lim = [1, 1], dp = [0, 0];
    function aim(D, J, LQ, ez) { // ez：dp（大腿折得有多深）这一帧往目标走多少。跪下去只要三分之一秒，不缓一缓的话前襟会“啪”地一下缩进去
      for (let s = 0; s < 2; s++) { flex[s] = 2 * Math.acos(Math.min(1, Math.abs(LQ[s].w))); dp[s] += (ss((flex[s] - Hem.A) / Hem.B) - dp[s]) * ez; lim[s] = lerp(1, 1.5 / Math.max(flex[s], .01), dp[s]); } deep = Math.max(dp[0], dp[1]); for (let k = 0; k < N; k++) tuck[k] = deep * front[k];
      for (let k = 0; k < N; k++) { const i = k * 3; PV.set(0, 0, 0); for (const [n, w] of W[k]) PV.addScaledVector(v.set(rest[i], rest[i + 1], rest[i + 2]).applyMatrix4(D[n]), w); const [wr, wl] = WL[k], t = wr + wl; let x = PV.x, y = PV.y, z = PV.z; uq.set(0, 1, 0).applyQuaternion(J.pq); UP[i] = uq.x; UP[i + 1] = uq.y; UP[i + 2] = uq.z;
        if (t > .01) { x = y = z = UP[i] = UP[i + 1] = UP[i + 2] = 0; for (let s = 0; s < 2; s++) { const f = (s ? wl : wr) / t; if (f < .01) continue; v.copy(PV).sub(J.hj[s]).applyQuaternion(ro[s].copy(I0).slerp(LQ[s], t * lim[s])).add(J.hj[s]); x += v.x * f; y += v.y * f; z += v.z * f; v.copy(uq).applyQuaternion(ro[s]); UP[i] += v.x * f; UP[i + 1] += v.y * f; UP[i + 2] += v.z * f; } }
        goal[i] = x; goal[i + 1] = y; goal[i + 2] = z; for (let s = 0; s < 2; s++) { const h = U[s][k]; if (h) h.w.copy(h.u).applyQuaternion(J.pq).applyQuaternion(ro[s].copy(I0).slerp(LQ[s], lerp(t * lim[s], 1, h.a * (1 - deep)))); } }
      caps = [[J.hj[0], J.kn[0], 8.6, 7.6], [J.hj[1], J.kn[1], 8.6, 7.6], [J.kn[0], J.an[0], 7.4, 6.4], [J.kn[1], J.an[1], 7.4, 6.4]]; PQ.copy(J.pq); PI.copy(PQ).conjugate(); PC.set(0, -3.4, -.6).applyQuaternion(PQ).add(J.hip);
      for (let s = 0; s < 2; s++) { E[s].subVectors(caps[s][1], caps[s][0]); LN[s] = E[s].length(); E[s].multiplyScalar(1 / LN[s]); for (const h of U[s]) if (h) h.w.addScaledVector(E[s], -h.w.dot(E[s])).normalize(); }
      { // 大腿根折起来的地方，上半跟着身子、下半跟着腿，两边会叠过头，翻出一个洞来。把那一带的网点往邻居的中间匀几遍，折痕就变成一道圆弧
        const w = Math.max(ss((flex[0] - .8) / .6), ss((flex[1] - .8) / .6)) * .5; if (w > .01) for (let n = 0; n < Hem.S; n++) { if (n % 2 === 0) for (let k = NU; k < N; k++) hit(k, goal); /* 一边匀一边推出腿外，匀完才不会又陷进去 */ for (let j = 1; j < NR; j++) for (let i = 0; i < NU; i++) { const k = id(i, j), q = side[k] * w, m = j < NR - 1 ? .35 : 0; if (q < .01) continue; const a = id(i, j - 1) * 3, b = id(i, Math.min(j + 1, NR - 1)) * 3, c = id(i + 1, j) * 3, d = id(i - 1, j) * 3; for (let e = 0; e < 3; e++) goal[k * 3 + e] += ((goal[a + e] + goal[b + e]) * m + (goal[c + e] + goal[d + e]) * (.5 - m) - goal[k * 3 + e]) * q; } } }
      dn.set(0, -1, 0).applyQuaternion(PQ); G.set(-dn.x, -1 - dn.y, -dn.z); for (let k = NU; k < N; k++) { hit(k, goal); if (tuck[k] > .01) { const i = k * 3, q = caps[rest[i] < 0 ? 0 : 1], f = tuck[k] * .7; near(goal[i], goal[i + 1], goal[i + 2], q); goal[i] -= near.x * f; goal[i + 1] -= near.y * f; goal[i + 2] -= near.z * f; } } // 夹住的前襟整片收进大腿里，侧片和它交界的地方才是一条顺的线
      // 站直时的重力已经算在形状里了，只补身子斜了以后差的那一点
    }
    function step(h, damp, iter) {
      const f = h * 60, g = 980 * h * h; for (let k = 0; k < N; k++) { const j = k / NU | 0, i = k * 3; if (!j) { for (let e = 0; e < 3; e++) o[i + e] = p[i + e] = goal[i + e]; continue; } const kp = 1 - Math.pow(1 - lerp(KEEP[j], .5, tuck[k]), f), gj = g * (.2 + .13 * j) * (1 - tuck[k]); for (let e = 0; e < 3; e++) { const d = clamp((p[i + e] - o[i + e]) * damp, -3, 3); o[i + e] = p[i + e]; p[i + e] += d + gj * (e ? e === 1 ? G.y : G.z : G.x); p[i + e] += (goal[i + e] - p[i + e]) * kp; } }
      const pin = NU * 3; for (let n = 0; n < iter; n++) { for (const [a, b, mn, mx] of C) { const x = p[a] - p[b], y = p[a + 1] - p[b + 1], z = p[a + 2] - p[b + 2], l = Math.hypot(x, y, z) || 1e-4, d = l > mx ? l - mx : l < mn ? (l - mn) * .4 : 0; if (!d) continue; const q = d / l / (b < pin ? 1 : 2); p[a] -= x * q; p[a + 1] -= y * q; p[a + 2] -= z * q; if (b >= pin) { p[b] += x * q; p[b + 1] += y * q; p[b + 2] += z * q; } } }
      for (let k = NU; k < N; k++) if (hit(k, p)) for (let e = 0; e < 3; e++) o[k * 3 + e] += (p[k * 3 + e] - o[k * 3 + e]) * .5; // 贴着腿的地方有摩擦
    }
    return { bones, p, goal, rest, NU, flex, WL, tick(dt, cut, D, J, LQ) {
      const far = lp.distanceTo(J.hip) > 14, jump = cut || far || !ready || dt <= 0; aim(D, J, LQ, jump ? 1 : 1 - Math.exp(-dt * Hem.C)); sh.copy(J.hip).sub(lp).multiplyScalar(.5); lp.copy(J.hip);
      if (jump) { ready = true; p.set(goal); o.set(goal); for (let n = 0; n < 40; n++) step(1 / 60, .8, 3); o.set(p); } else { for (let k = NU; k < N; k++) for (let e = 0; e < 3; e++) { const d = e ? e === 1 ? sh.y : sh.z : sh.x; p[k * 3 + e] += d; o[k * 3 + e] += d; } const n = clamp(Math.ceil(dt * 70), 1, 3); for (let i = 0; i < n; i++) step(dt / n, Math.pow(.94, dt / n * 60), 4); }
      for (let k = 0; k < N; k++) bones[k].matrixWorld.multiplyMatrices(basis(p, k % NU, k / NU | 0, m, UP).setPosition(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]), inv[k]);
    } };
  }
  return { make, A: 1.9, B: .5, C: 10, D: .4, S: 6 };
})();
