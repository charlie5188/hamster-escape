/* 她原来的百褶裙。网格和贴图是模型自带的，但它的裙骨只有一节，坐下、盘腿时会穿进腿里，所以改成布料解算：
     1. 裙子外面套一张网（NU 列 × NV 行），原来的每个点记住自己在网上的哪里、凸出多少，网怎么动褶子就怎么动；
     2. 网的上沿固定在腰上，下面全靠物理：重力、搭在大腿/小腿/脚/地板上、布不能拉长。褶子像一排很软的弹簧：没人拉就合着，膝盖一撑才打开，
        所以坐下时两膝之间绷紧、两边自己垂下去，不是均匀摊成一把扇子；
     3. 离下沿几厘米的地方封着一层黑底：仓鼠贴着地走，不能有一个能往上看的洞。 */
const Skirt = (() => {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const NU = LITE ? 32 : 48, RL = [30.6, 33.4, 36.4, 39.2, 42, 45.2, 48.6, 52, 55.4, 58.8, 62.2, 65.6, 69, 72.4, 75.4, 77.9], NV = RL.length, CAP = NV - 3, N = NU * NV, HIP = 42;
  const lOf = y => 129.1 - y; // 离脖子根多远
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
    const w = i => i < NU * PIN ? 0 : 1, Q = new T.Quaternion(), qi = new T.Quaternion(), A = V(), Bv = V(), H = [V(), V()], R = [new T.Quaternion(), new T.Quaternion()], DOWN = V(0, -1, 0); let flex = [0, 0], caps = [], balls = [];
    function aim(c) { // 每个点“大概该在哪”：腰上的跟腰，前片跟着大腿抬起来，后片留在胯后面
      const { J, TL, TP, TQ } = c; qi.copy(J.pq).conjugate(); for (let s = 0; s < 2; s++) { H[s].set(s ? VRM.LEG.x : -VRM.LEG.x, -VRM.LEG.drop, 0); A.subVectors(J.kn[s], J.hj[s]).normalize().applyQuaternion(qi); R[s].setFromUnitVectors(DOWN, A); flex[s] = ss((A.angleTo(DOWN) - .45) / .9); }
      for (let j = 0; j < NV; j++) { const l = RL[j]; if (l < HIP) { let k = 0; while (k < TL.length - 2 && l > TL[k + 1]) k++; const t = (l - TL[k]) / (TL[k + 1] - TL[k]); Bv.lerpVectors(TP[k], TP[k + 1], t); Q.copy(TQ[k]).slerp(TQ[k + 1], t); } else { Q.copy(J.pq); Bv.copy(J.hip); }
        for (let i = 0; i < NU; i++) { const k = id(i, j) * 3, x = rest[k], y = l < HIP ? 0 : HIP - l, z = rest[k + 2]; A.set(x, y, z); if (l > HIP) { const f = (1 + Math.cos(i / NU * TAU)) / 2, m = ss((l - HIP) / 9) * lerp(.1, 1, f), r = ss(.5 + x / 14); let ax = 0, ay = 0, az = 0; for (let s = 0; s < 2; s++) { const q = s ? r : 1 - r; t0.set(x, y, z).sub(H[s]).applyQuaternion(R[s]).add(H[s]); ax += t0.x * q; ay += t0.y * q; az += t0.z * q; } A.x += (ax - x) * m; A.y += (ay - y) * m; A.z += (az - z) * m; } A.applyQuaternion(Q).add(Bv); goal[k] = A.x; goal[k + 1] = A.y; goal[k + 2] = A.z; } }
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
    const hipL = V(), hipR = V(), core = [hipL, hipR, 9, 9], wrong = new Uint8Array(N); let lost = 0;
    function check() {
      hipL.set(-5, -3, 0).applyQuaternion(balls[0][1]).add(balls[0][0]); hipR.set(5, -3, 0).applyQuaternion(balls[0][1]).add(balls[0][0]); lost = 0; for (let k = NU * PIN; k < N; k++) { const i = k * 3; wrong[k] = 0; const px = goal[i], py = goal[i + 1], pz = goal[i + 2], ux = p[i] - px, uy = p[i + 1] - py, uz = p[i + 2] - pz, a = ux * ux + uy * uy + uz * uz; if (a < 30) continue;
        for (let q = 0; q < 3; q++) { const [A0, B0, ra, rb] = q < 2 ? caps[q * 3] : core, vx = B0.x - A0.x, vy = B0.y - A0.y, vz = B0.z - A0.z, wx = px - A0.x, wy = py - A0.y, wz = pz - A0.z, b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz, D = a * c - b * b; let S = D > 1e-6 ? clamp((b * e - c * d) / D, 0, 1) : 0, t = clamp((b * S + e) / c, 0, 1); S = clamp((b * t - d) / a, 0, 1); if (S < .02 || S > .98) continue; const x = wx + ux * S - vx * t, y = wy + uy * S - vy * t, z = wz + uz * S - vz * t; if (Math.sqrt(x * x + y * y + z * z) < (ra + (rb - ra) * t) * .55) { wrong[k] = 1; lost++; break; } } }
    }
    function step(h, damp, pull, iter) {
      // pull：往“大概该在哪”轻轻带一点。只有站着时有，腿一弯就放手，全交给重力
      const fl = ss((flex[0] + flex[1]) / 1.2), gy = -980 * h * h, kp = 1 - Math.pow(1 - pull * (1 - fl) - .0015, h * 60);
      for (let k = NU * PIN * 3; k < N * 3; k += 3) for (let e = 0; e < 3; e++) { const v = clamp((p[k + e] - o[k + e]) * damp, -4, 4); o[k + e] = p[k + e]; p[k + e] += v + (e === 1 ? gy : 0); p[k + e] += (goal[k + e] - p[k + e]) * kp; }
      const pin = NU * PIN * 3; for (let k = 0; k < pin; k++) { o[k] = p[k]; p[k] = goal[k]; }
      check(); if (lost) for (let k = NU * PIN; k < N; k++) if (wrong[k]) for (let e = 0; e < 3; e++) { const i = k * 3 + e; p[i] += (goal[i] - p[i]) * .3; o[i] = p[i]; }
      for (let n = 0; n < iter; n++) {
        for (let c = 0, q = 0; c < NC; c++, q += 5) { const x = ca[c], y = cb[c], dx = p[x] - p[y], dy = p[x + 1] - p[y + 1], dz = p[x + 2] - p[y + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4; let d; if (l > cv[q + 2]) d = l - cv[q + 2] + (cv[q + 2] - cv[q + 1]) * Math.min(1, cv[q + 4]) * .5; else if (l > cv[q + 1]) d = (l - cv[q + 1]) * cv[q + 4]; else if (l < cv[q]) d = (l - cv[q]) * cv[q + 3]; else continue; const wa = x < pin ? 0 : 1, wb = y < pin ? 0 : 1; if (!(wa + wb)) continue; d /= l * (wa + wb); if (wa) { p[x] -= dx * d; p[x + 1] -= dy * d; p[x + 2] -= dz * d; } if (wb) { p[y] += dx * d; p[y + 1] += dy * d; p[y + 2] += dz * d; } }
        if (n % 2 && n < iter - 1) continue;
        for (let k = pin; k < N * 3; k += 3) { let hit = 0; if (!wrong[k / 3])
          for (const [a, b, ra, rb] of caps) { const ex = b.x - a.x, ey = b.y - a.y, ez = b.z - a.z, qx = p[k] - a.x, qy = p[k + 1] - a.y, qz = p[k + 2] - a.z, t = clamp((qx * ex + qy * ey + qz * ez) / (ex * ex + ey * ey + ez * ez), 0, 1), r = ra + (rb - ra) * t, dx = qx - ex * t, dy = qy - ey * t, dz = qz - ez * t, l2 = dx * dx + dy * dy + dz * dz; if (l2 < r * r && l2 > 1e-4) { const l = Math.sqrt(l2), m = (r - l) / l; p[k] += dx * m; p[k + 1] += dy * m; p[k + 2] += dz * m; hit = 1; } }
          for (const [c, q, q0, r] of balls) { A.set(p[k], p[k + 1], p[k + 2]).sub(c).applyQuaternion(q0); const l = Math.hypot(A.x / r.x, A.y / r.y, A.z / r.z); if (l < 1 && l > .01) { A.multiplyScalar(1 / l).applyQuaternion(q).add(c); p[k] = A.x; p[k + 1] = A.y; p[k + 2] = A.z; hit = 1; } }
          if (p[k + 1] < .6) { p[k + 1] = .6; hit = 1; } if (hit && n === iter - 1) for (let e = 0; e < 3; e++) o[k + e] += (p[k + e] - o[k + e]) * .6; } // 搭着东西的地方有摩擦，不会一直往下滑
      }
    }
    const draw = () => {
      frames(p); const a = pos.array, b = nrm.array; for (let k = 0; k < M; k++) { at(p, bu[k], bv[k]); const q = k * 3, s = clamp(bw[k] / F.w, .35, 1.15), x = off[q], y = off[q + 1], z = off[q + 2] * s, u = nl[q] * s, v = nl[q + 1], n = nl[q + 2] + (1 - Math.min(1, s)) * .4; a[q] = F.p.x + F.t.x * x + F.b.x * y + F.n.x * z; a[q + 1] = Math.max(.12, F.p.y + F.t.y * x + F.b.y * y + F.n.y * z); a[q + 2] = F.p.z + F.t.z * x + F.b.z * y + F.n.z * z; b[q] = F.t.x * u + F.b.x * v + F.n.x * n; b[q + 1] = F.t.y * u + F.b.y * v + F.n.y * n; b[q + 2] = F.t.z * u + F.b.z * v + F.n.z * n; } // 褶子被撑开时就变浅
      pos.needsUpdate = nrm.needsUpdate = true; const c = cp.array; let x = 0, y = 0, z = 0; for (let i = 0; i < NU; i++) { const k = id(i, CAP) * 3; x += p[k] / NU; y += p[k + 1] / NU; z += p[k + 2] / NU; } for (let i = 0; i < NU; i++) { const k = id(i, CAP) * 3; c[i * 3] = lerp(p[k], x, .05); c[i * 3 + 1] = lerp(p[k + 1], y, .05); c[i * 3 + 2] = lerp(p[k + 2], z, .05); } c[NU * 3] = x; c[NU * 3 + 1] = y; c[NU * 3 + 2] = z; cp.needsUpdate = true;
    };
    let ready = false; const lp = V(), G1 = new Float32Array(N * 3), SB = [0, 1, 2, 3, 4, 5].map(() => [V(), V()]);
    /* 切镜头：布不能凭空出现在最后的样子上。先让她在高处站直、裙子垂好，再用大半秒“坐下去”，裙子怎么搭在腿上就和真的坐下时一样 */
    function settle(c) {
      const { J } = c, low = ss((flex[0] + flex[1]) / 1.2), up = low * Math.max(0, VRM.LEG.thigh + 8 - J.hip.y + 16), F = SB, real = caps; ready = true; G1.set(goal);
      real.forEach((q, i) => { const s = i / 3 | 0, k = i % 3; [0, 1].forEach(e => { const l = [0, VRM.LEG.thigh, VRM.LEG.thigh + VRM.LEG.shin][k + e]; if (l == null) F[i][e].copy(F[i][0]).add(V(0, 0, 9).applyQuaternion(J.pq)); else F[i][e].set(0, -l, 0).applyQuaternion(J.pq).add(J.hj[s]); F[i][e].y += up; }); });
      const pre = low > .02 ? 34 : 0, run = pre ? 46 : 0, mv = real.map(q => [V(), V(), q[2], q[3]]), b0 = balls.map(b => [b[0].clone(), ...b.slice(1)]), hip = b0[0][0], lift = (u, e) => { // u：0 站着 1 坐好
        for (let k = 0; k < NU * PIN * 3; k += 3) { goal[k] = G1[k]; goal[k + 1] = G1[k + 1] + up * (1 - u); goal[k + 2] = G1[k + 2]; } real.forEach((q, i) => { mv[i][0].lerpVectors(F[i][0], q[0], u); mv[i][1].lerpVectors(F[i][1], q[1], u); }); hip.copy(balls[0][0]).y += up * (1 - u); caps = mv; };
      if (pre) { const Qp = J.pq; for (let k = 0; k < N * 3; k += 3) { A.set(rest[k], rest[k + 1], rest[k + 2]).applyQuaternion(Qp).add(J.hip); p[k] = A.x; p[k + 1] = A.y + up; p[k + 2] = A.z; } lift(0); o.set(p); const all = balls; balls = [b0[0]]; for (let n = 0; n < pre; n++) step(1 / 60, .9, 0, 6); for (let n = 1; n <= run; n++) { lift(ss(n / run)); tidy(.4 * ss((n / run - .3) * 2)); step(1 / 60, .95, 0, 8); } balls = all; caps = real; goal.set(G1); for (let n = 0; n < 44; n++) { tidy(n < 14 ? .4 : 0); step(1 / 60, n < 28 ? .94 : .8, 0, 8); } }
      else { p.set(goal); o.set(goal); for (let n = 0; n < 60; n++) step(1 / 60, n < 40 ? .93 : .8, .05, 8); }
      o.set(p);
    }
    return { mesh, cap, p, get lost() { return lost; }, caps: () => caps, show: v => { mesh.visible = cap.visible = v; if (!v) ready = false; },
      tick(dt, cut, c) { aim(c); const far = lp.distanceTo(c.J.hip) > 14; A.copy(c.J.hip).sub(lp).multiplyScalar(.55); lp.copy(c.J.hip); cap.visible = mesh.visible && flex[0] + flex[1] < .9; /* 坐下、跪下时裙摆落在地上，封底反而会从小腿上露出来 */ if (cut || far || !ready || dt <= 0) settle(c); else { for (let k = 0; k < N * 3; k += 3) { p[k] += A.x; p[k + 1] += A.y; p[k + 2] += A.z; o[k] += A.x; o[k + 1] += A.y; o[k + 2] += A.z; } /* 人挪得快时，裙子先跟上一半，剩下一半才是飘 */ const n = clamp(Math.ceil(dt * 70), 1, 3); for (let i = 0; i < n; i++) { tidy(.2 * (dt / n * 60) ** 2); step(dt / n, Math.pow(.965, dt / n * 60), .05, LITE ? 7 : 9); } } draw(); } };
  }
  return { make, get E() { return dbg; } };
})();
