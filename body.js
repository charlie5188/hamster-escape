/* 主人的身体：一副标准的人体骨架，外面穿着睡衣。
   以前胳膊有三套、腿有三套，换姿势其实是换零件；手够不着就把胳膊拉长，躯干是一截不会弯的硬筒。所以一改姿势就鬼怪。
   现在只有一个身体，规矩只有四条，任何姿势都绕不过去：
     1. 骨头多长就是多长（BONE）。手够不着，先弯腰（lean），再不行手就停在够得到的地方，绝不拉长。
     2. 关节有限度（LIM）。手腕、脖子拧过头了，就把手掌、脸转回来一点。
     3. 手肘自己找位置：在能到达的一圈里，挑手腕最顺、不撞身体也不撞笼子的那个。
     4. 布不是跟着骨头折的，是顺着一条平滑的线走的（rope）：每条袖子、裤腿里有十几节小骨头排在这条线上，弯成多大都不会折断、露缝。
   要加新姿势，只写“胯在哪、弯多少、脚踩哪、手碰哪”，别的都由 solve() 算。
   坐标：身体朝 +z，左手边是 +x（s=1），右手边是 -x（s=-1）；数组里 0 是右、1 是左。 */
const Body = ({ scene, Mod, group, mesh, ball, lathe, std, torch }) => {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Qt = () => new T.Quaternion(), { E, C, X } = Sculpt, { mkHead, skin, SK, BL } = Mod;
  const LEG = VRM.on ? VRM.LEG : { thigh: 26, shin: 26, x: 6.6, drop: 1.2, ankle: 5 }, BONE = { spine: 42, neck: 8, upper: 20, fore: 21, thigh: LEG.thigh, shin: LEG.shin }, LIM = { wrist: 1.1, up: 1.3, down: .85, side: 1.15 }, REACH = BONE.upper + BONE.fore - .4, HS = .88, WR = 5.5 * HS; // WR：手心到手腕
  const AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1), DOWN = V(0, -1, 0), sg = i => i ? 1 : -1, qa = (a, t) => Qt().setFromAxisAngle(a, t), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const person = group(scene); person.visible = false; person.steps = 0; // steps：脚踩了几下地，脚步声用
  // 手指朝 f、手心朝 n
  const mB = new T.Matrix4(), hq = (f, n) => { const y = V().copy(f).normalize().negate(), z = V().copy(n).addScaledVector(y, -y.dot(n)).normalize(); return Qt().setFromRotationMatrix(mB.makeBasis(V().crossVectors(y, z), y, z)); };

  // ---------- 布：一排小骨头排在一条线上 ----------
  const put = (o, p = person) => { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o); return o; };
  function rope(ls, parts) { // ls：每节小骨头离起点多少厘米；parts：竖直摆着的网格（起点在原点，往 -y 长）
    const bones = ls.map(l => { const b = new T.Bone(); b.position.y = -l; person.add(b); return b; }); person.updateMatrixWorld(true); const sk = new T.Skeleton(bones), I = new T.Matrix4();
    const ms = parts.map(m => { m.updateMatrix(); const g = m.geometry.clone().applyMatrix4(m.matrix), p = g.attributes.position, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
      for (let i = 0; i < p.count; i++) { const l = -p.getY(i); let j = 0; while (j < ls.length - 2 && l > ls[j + 1]) j++; const t = clamp((l - ls[j]) / (ls[j + 1] - ls[j]), 0, 1); si[i * 4] = j; si[i * 4 + 1] = j + 1; sw[i * 4] = 1 - t; sw[i * 4 + 1] = t; }
      g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); m.material.skinning = true; const k = put(new T.SkinnedMesh(g, m.material)); k.bind(sk, I); return k; });
    return { bones, ls, ms };
  }
  // 沿着线排小骨头。朝向一节一节传下去，所以条纹不会拧成麻花；手怎么转，袖子都不跟着拧
  const D0 = V(), Dn = V(), Pn = V(), xA = V(), yA = V(), zA = V(), qT = Qt();
  function lay(r, at, x0) { r.ls.forEach((l, i) => { at(l, Pn, Dn); if (i) xA.applyQuaternion(qT.setFromUnitVectors(D0, Dn)); else xA.copy(x0).addScaledVector(Dn, -x0.dot(Dn)).normalize(); D0.copy(Dn); yA.copy(Dn).negate(); zA.crossVectors(xA, yA).normalize(); const b = r.bones[i]; b.position.copy(Pn); b.quaternion.setFromRotationMatrix(mB.makeBasis(xA, yA, zA)); }); }
  // 两段骨头 + 一个圆的弯：a → e → b
  const bend = (a, e, b, la, r) => { const d1 = V().subVectors(e, a).normalize(), d2 = V().subVectors(b, e).normalize(); return (l, P, D) => { if (l <= la - r) { D.copy(d1); P.copy(a).addScaledVector(d1, l); } else if (l >= la + r) { D.copy(d2); P.copy(e).addScaledVector(d2, l - la); } else { const t = (l - la + r) / (2 * r); P.copy(e).addScaledVector(d1, -r * (1 - t) * (1 - t)).addScaledVector(d2, r * t * t); D.copy(d1).multiplyScalar(1 - t).addScaledVector(d2, t).normalize(); } }; };

  // ---------- 零件 ----------
  const TL = [0, 3, 6, 9.5, 13, 17, 21, 25, 29, 33, 37, 40, 43.4], AL = [0, 5, 10, 13.5, 16, 18, 20, 22, 24, 26.5, 30, 35, 40], GL = [0, 6, 12, 17, 20.5, 23.5, 26, 28.5, 31.5, 35, 40, 45, 50].map(l => l < 26 ? l * LEG.thigh / 26 : LEG.thigh + (l - 26) * LEG.shin / 26);
  const seat = VRM.on ? null : new T.Mesh(Wear.plain(Sculpt.mesh([E([0, -41.5, -2.6], [14.6, 8.4, 10.6], '#fff'), E([-6.4, -44.5, -2], [8.4, 6.8, 9], '#fff', { k: 3 }), E([6.4, -44.5, -2], [8.4, 6.8, 9], '#fff', { k: 3 })], { s: .8, k: 3 })), Wear.fabric({ color: col('#f1f1ea'), roughness: .95 }, `float sp=smoothstep(.2,.27,abs(fract(vO.x/4.6+.5)-.5)*2.);K=mix(${v3('#9fb7cf')},K,sp);K*=.9+.07*vn(vO*5.);`)); // 裤子的臀部：坐下、弯腰时衣摆后面露出来的就是它
  const torso = rope(TL, VRM.on ? [] : [...Wear.torso().children, seat]);
  /* 白天的衣服：原模型的水手服（VRM.mkTop）和百褶裙（skirt.js），腿也是她自己的（VRM.mkLegs），穿黑丝袜。夜里换睡衣，光脚。 */
  const DAY = VRM.on && VRM.mode !== 'pj';
  // 袖山的条纹：本来全挤到肩头正上方一个点上，像沙滩球。把那个点往脖子那边挪，藏进衣身里，条纹就顺着肩膀翻上来
  const cap = (m, nd) => { const p = m.geometry.attributes.position, c = m.geometry.attributes.cu; for (let i = 0; i < p.count; i++) { const l = -p.getY(i), k = 4.2 * (1 - ss((l + 4) / 13)); if (k <= 0) continue; const a0 = clamp(c.getY(i) * TAU, .001, TAU - .001), a = Math.atan2(p.getZ(i), p.getX(i) - nd * k); c.setY(i, (a + Math.round((a0 - a) / TAU) * TAU) / TAU); } return m; };
  const SS = [[0, 3.5, 4], [.1, 4, 4.4], [.24, 4.1, 4.4], [.5, 3.9, 4], [.78, 4.6, 4.5], [.91, 4.5, 4.3], [1, 3.9, 3.7]], PS = [[0, 8.9, 9.8], [.2, 9.1, 9.7], [.5, 7.9, 8.3], [.78, 8, 8.3], [.92, 7.4, 7.6], [1, 6.7, 6.8]], long = m => { if (VRM.on) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const l = -p.getY(i); p.setY(i, -(l < 26 ? l * LEG.thigh / 26 : LEG.thigh + (l - 26) * LEG.shin / 26)); } } return m; }; // 裤腿跟着她的腿长
  const sleeves = [0, 1].map(i => rope(AL, VRM.on ? [] : [cap(Wear.sleeve([[0, 0, 0], [0, -20, 0], [0, -40, 0]], [0, 0, 1], { S: SS, b: .5, f: .9, c: 1 }), i ? -1 : 1)])), pants = [0, 1].map(() => rope(GL, VRM.on ? [] : [long(Wear.sleeve([[0, 0, 0], [0, -25, 0], [0, -50, 0]], [0, 0, 1], { S: PS, n: 11, b: .52, f: 1.1, c: 1.5 }))]));
  const legR = VRM.on && [0, 1].map(() => rope(GL, [])), legB = VRM.on && [0, 1, 2].map(() => { const b = new T.Bone(); person.add(b); return b; }), legs = VRM.on && VRM.mkLegs(person, legR, legB[0], [legB[1], legB[2]]);

  // 一小块皮肤（脖子、脚腕、手腕）：一头跟着这块骨头，一头跟着那块，中间平滑过渡
  const skinned = (g, mat, bones, root, w, p) => { const v = g.attributes.position, si = new Uint16Array(v.count * 4), sw = new Float32Array(v.count * 4); for (let i = 0; i < v.count; i++) w(v.getX(i), v.getY(i), v.getZ(i)).slice(0, 4).forEach(([j, q], k) => { si[i * 4 + k] = j; sw[i * 4 + k] = q; }); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); const m = put(new T.SkinnedMesh(g, mat), p); (root ? [root] : bones).forEach(b => m.add(b)); m.bind(new T.Skeleton(bones)); return m; };
  const skinS = skin.clone(); skinS.skinning = true; skinS.emissiveIntensity = .16; skinS.onBeforeCompile = skin.onBeforeCompile; skinS.customProgramCacheKey = () => 'handskin';
  const nb = [V(), V(), V(0, BONE.neck, -1)].map(p => { const b = new T.Bone(); b.position.copy(p); return b; }); const neckM = skinned(Sculpt.mesh([C([0, -7.4, -2.8], [0, .4, -2.1], 6.4, 3.3, '#ffe9dc'), C([0, .4, -2.1], [0, 4.2, -1.55], 3.15, 3, '#ffe9dc', { k: 3 }), C([0, 5.2, -1.4], [0, 8.2, -1], 2.95, 2.85, '#eab6a4', { k: 3, ck: 5 }) /* 靠下巴那截压暗：下巴的影子落在上面 */, E([0, 9.4, .2], [3.2, 2.6, 3.2], '#e2a28f', { k: 3, ck: 6 })] /* 往下一直长到胸口，领口里露出来的就是它 */, { s: .45, k: 2 }), skinS, nb, null, (x, y) => { const a = ss((y + 1) / 5), b = ss((y - 2.5) / 4.5); return [[0, 1 - a], [1, a * (1 - b)], [2, a * b]]; });
  const head = mkHead(true); person.add(head); if (VRM.on) neckM.visible = false; const top = VRM.on && VRM.mkTop(person, DAY), skirt = DAY && VRM.mkSkirt(person);

  // 手：一整块捏出来的网格 + 骨骼，弯手指时不会露出关节缝。左手是右手照镜子
  const TP1 = '#f6bfab', F = [[-3.34, -3.1, 3.1, 2.75, .9, -.5], [-1.15, -3.7, 3.55, 3.1, .93, -.16], [1.08, -3.55, 3.4, 2.95, .9, .2], [3.16, -2.8, 2.7, 2.4, .77, .58]], hp = [X([0, .2, -.1], [4.05, 4.4, 1.5], 1.45, SK), E([0, .8, .2], [4.1, 4.6, 2], SK, { k: 1.6 }), C([0, 4, 0], [0, 13, 0], 2.45, 2.7, SK, { k: 2.8 }), E([-3.1, 1, .8], [2, 3, 1.7], SK, { k: 1.6 }), E([3, .4, .8], [1.6, 2.8, 1.4], TP1, { k: 1.6, ck: 3 }), C([-4.1, .4, .9], [-6.2, -2.4, 1.7], 1.4, 1.02, SK, { k: 1.3 }), C([-6.2, -2.4, 1.7], [-7, -4.9, 2.1], 1.02, .78, SK, { k: .4 }), E([-7.05, -5.2, 2.2], [.6, 1.1, .6], TP1, { k: .4, ck: 2.4 })];
  F.forEach(([x, y, a, b, r, sx]) => hp.push(C([x * .92, y + 1.6, 0], [x + sx, y - a, 0], r * 1.24, r * .97, SK, { k: .42 }), C([x + sx, y - a, 0], [x + sx * 1.7, y - a - b, 0], r, r * .66, SK, { k: .2 }), E([x + sx * 1.7, y - a - b, .06], [r * .54, r * .92, r * .56], TP1, /* 指尖这一团比手指细一圈，只负责收尖和上色；一样粗的话会鼓出一个圆盘 */ /* 根粗梢细：一样粗的手指像香肠 */ { k: .25, ck: 2.6 })));
  const own = VRM.on ? VRM.handGeo(F) : null, handG = own ? own.g : Sculpt.mesh(hp, { s: .28, k: .5 }), segs = [[[0, 4, 0], [0, -2, 0]], ...F.flatMap(([x, y, a, b, , sx]) => [[[x, y, 0], [x + sx, y - a, 0]], [[x + sx, y - a, 0], [x + sx * 1.7, y - a - b, 0]]]), [[-4.8, -.5, 1.1], [-7, -5, 2.1]]];
  const handW = (...p) => { const f = ss((p[1] - 3.2) / 4.6), w = segs.map(([a, b], j) => { const d = [0, 1, 2].map(q => b[q] - a[q]), t = clamp((d[0] * (p[0] - a[0]) + d[1] * (p[1] - a[1]) + d[2] * (p[2] - a[2])) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 0, 1), e = Math.hypot(...[0, 1, 2].map(q => p[q] - a[q] - d[q] * t)); return [j, 1 / Math.pow(Math.max(.05, j ? e : Math.max(0, e - 2.7) + .5), 5)]; }).sort((a, b) => b[1] - a[1]).slice(0, 3), s = w.reduce((a, b) => a + b[1], 0); return [...w.map(([j, q]) => [j, q / s * (1 - f)]), [10, f]]; };
  // 食指和中指的指尖（两根的正中间）离手心多远。中指长，要多弯一点两根才一起碰到：指尖要落在哪，就从那里倒推手心该在哪
  const FOLD = 1.12, tip = (c, v = V(), one = 0) => { v.set(0, 0, 0); [-.14, .2].forEach((d, j) => { const [x, y, a, b, , sx] = F[j], p = (c + d) * .62 - .06, q = p + (c + d) * 1.05, w = j ? .5 - one / 2 : .5 + one / 2; v.x += (x + sx * 1.7) * w; v.y += (y - a * Math.cos(p) - b * Math.cos(q)) * w; v.z += (a * Math.sin(p) + b * Math.sin(q)) * w; }); return v.multiplyScalar(HS); };
  const nailM = std('#f9cbb9', { roughness: .4, emissive: col('#d98f72'), emissiveIntensity: .22 });
  /* 手面有多高：仓鼠坐在手里时，身子落在哪、爪子踩在哪都问它。
     不能用射线打网格（一只手几千个点，每帧太慢），直接拿捏手的那几团泥来算：每团跟着它那块骨头走。 */
  const hb = hp.map((_, j) => j < 5 ? 0 : j < 8 ? (j < 6 ? 9 : 9) : 1 + ((j - 8) / 3 | 0) * 2 + ((j - 8) % 3 ? 1 : 0)), hm = new T.Matrix4(), hv0 = V(); hb[3] = hb[4] = 0;
  const handD = (h, x, y, z) => { let d = 1e9; for (let b = 0; b < 10; b++) { const M = h.inv[b]; hv0.set(x, y, z).applyMatrix4(M); const X = hv0.x * h.k; for (let j = 0; j < hp.length; j++) if (hb[j] === b) { const e = Sculpt.prim(hp[j], X, hv0.y, hv0.z), q = Math.max(.9 - Math.abs(d - e), 0); d = Math.min(d, e) - q * q / 3.6; } } return d * HS; };
  const palmPrep = () => hands.forEach(h => { h.inv ||= h.b.map(() => new T.Matrix4()); const sk = h.sk.skeleton; for (let b = 0; b < 10; b++) h.inv[b].copy(hm.multiplyMatrices(h.b[b].matrixWorld, sk.boneInverses[b])).invert(); });
  // 从 top 往下找，低过 top - deep 就算没有手
  const palmY = (x, z, top, deep = 9) => { let best = null; for (const h of hands) { if (hv0.copy(h.g.position).sub(ax.set(x, top, z)).length() > 16) continue; let y = top, d = 0, n = 0; for (; n < 22; n++) { d = handD(h, x, y, z); if (d < .03) break; y -= Math.max(d * .92, .03); if (y < top - deep) break; } if (y > top - deep && d < .2 && (best == null || y > best)) best = y; } return best; };
  const hands = [0, 1].map(i => {
    const k = i ? -1 : 1, g = group(person), G = handG.clone(); if (i) { ['position', 'normal'].forEach(n => { const a = G.attributes[n]; for (let q = 0; q < a.count; q++) a.setX(q, -a.getX(q)); }); const d = G.index.array; for (let q = 0; q < d.length; q += 3) { const t = d[q]; d[q] = d[q + 1]; d[q + 1] = t; } }
    const b = [...Array(11)].map(() => new T.Bone()), nails = []; F.forEach(([x, y, a, l, r, sx], j) => { const f = b[1 + j * 2], t = b[2 + j * 2]; f.position.set(k * x, y, 0); t.position.set(k * sx, -a, 0); f.add(t); b[0].add(f); nails.push(ball(r * .46, nailM, t, k * sx * .66, -l * .94, -r * .55, .9, 1.25, .42)); }); b[9].position.set(-4.3 * k, .4, .9); b[10].position.set(0, 5.5, 0); b[0].add(b[9], b[10]);
    const sk = skinned(G, own ? own.mat : skinS, b, b[0], (x, y, z) => handW(k * x, y, z), g); g.scale.setScalar(HS);
    // c：弯多少；r：放松时手指并拢、拇指摊到旁边
    // one：再把中指也收起来，只剩食指。two：只伸食指和中指，另外两根松松地收着。摸这么小的东西，整只手压下去是盖住它，不是摸它
    return { g, b, k, sk, nails, curl(c0, r, two = 0, one = 0) { let c = c0; for (let j = 0; j < 4; j++) { c = j < 2 ? lerp(c0 + (j ? .2 : -.14) * two, FOLD - .2, j ? one : 0) : lerp(c0, FOLD + (j - 2) * .1, two); b[1 + j * 2].rotation.set(-c * .62 + .06, 0, k * lerp((j - 1.5) * .1 * (1 - c), (j - 1.5) * -.12, r) + (j < 2 ? k * (j ? -.05 : .1) * two : 0)); b[2 + j * 2].rotation.x = -c * 1.05; } c = lerp(c0, 1.2, two); b[9].rotation.set(-c * .5 * (1 - r), k * -.55 * r, k * (lerp(c * .35, -.3, r) + (own ? lerp(.18, .42, r) : 0))); nails.forEach(n => n.visible = !own && r < .5); /* 放松的手离得远，指甲只会变成几个白点 */ } };
  });
  // 袜子脚
  const sockM = Wear.fabric({ color: col('#efe3cf') }, 'K*=.9+.12*vn(vO*4.);hgt+=vn(vO*6.)*.03;'); sockM.skinning = true;
  const feet = VRM.on ? [] : [-1, 1].map(s => { const g = group(person), b = [new T.Bone(), new T.Bone()]; b[1].position.set(0, 5, -2.5); b[0].add(b[1]); skinned(Wear.plain(Sculpt.mesh([C([0, 13, -2.6], [0, 4.6, -2.4], 3.9, 3.7, '#fff'), E([s * .1, 3, -3], [4, 3, 4.4], '#fff', { k: 2 }), E([s * .7, 2.7, 4.4], [4.5, 2.7, 6.4], '#fff', { k: 3 })], { s: .5, k: 2 })), sockM, b, b[0], (x, y) => { const f = ss((y - 3.8) / 5); return [[0, 1 - f], [1, f]]; }, g); return { g, b }; });
  // 盘腿时两腿之间兜着的那块布：没有它，仓鼠会掉进腿缝里
  const lap = VRM.on ? null : put(new T.Mesh(Wear.plain(Sculpt.mesh([E([0, 3.6, 3], [17, 4.6, 15], '#fff'), E([0, 3, 12], [13, 3.4, 9], '#fff', { k: 4 })], { s: .7, k: 4, disp: (x, y, z) => -.7 * (Wear.pleat(x * .32 + Math.sin(z * .4)) - .5) })), Wear.fabric({ color: col('#f1f1ea'), roughness: .95 }, `float sp=smoothstep(.2,.27,abs(fract(vO.x/5.2+.5)-.5)*2.);K=mix(${v3('#9fb7cf')},K,sp);K*=.9+.07*vn(vO*5.);`))); if (lap) lap.visible = false;
  let day = DAY; const dress = n => { day = DAY && !n; if (top) top.show(day); if (skirt) skirt.show(day); if (legs) legs.day(day); if (head.dress) head.dress(day); };

  // ---------- 姿势 ----------
  /* 一个姿势 = 胯的位置和朝向 + 腰背弯多少 + 两只脚踩哪 + 膝盖朝哪 + 手闲着时放哪。
     an 脚腕、kn 膝盖大概在哪：都相对胯正下方的地面，身体朝 +z。p0 骨盆前倾，p1 胸口前倾（弧度）。
     m0、m1：手够不着时，骨盆和胸口最多再弯多少。 */
  const two = f => [f(-1), f(1)], base = o => ({ x: 0, z: 0, oz: 0, ry: 0, hy: 56, p0: 0, p1: .04, tw: 0, rl: 0, m0: .6, m1: 1.05, hang: 0, lap: 0, floor: 0, at: .82, fl: two(s => V(s * 13, 2.6, 30)), cross: 0, legs: 1, ...o });
  const KNEEL = VRM.on ? 43.6 : 33, KH = VRM.on ? 5.4 : 6.8, onKnees = hy => { const k = Math.sqrt(Math.max(0, LEG.thigh ** 2 - (hy - LEG.drop - KH) ** 2)); return { an: two(s => V(s * 8.4, 5, k - LEG.shin + .1)), kn: two(s => V(s * 9.4, KH, k)) }; }; // 跪着时膝盖和脚都贴地，只看胯有多高
  const POSE = {
    stand: o => base({ hy: LEG.ankle + LEG.thigh + LEG.shin + LEG.drop - .9, hang: 1, an: two(s => V(s * 7.2, LEG.ankle, 0)), kn: two(s => V(s * 9, LEG.shin + 4, 14)), fq: two(s => qa(AY, s * .14)), ...o }),
    // 跪着：hy 给 KNEEL 是跪直，20 左右是坐在脚跟上，中间都行
    kneel: o => { const hy = clamp(o.hy ?? KNEEL, 19, KNEEL); return base({ p1: .06, lap: 1, kneel: 1, ...onKnees(hy), fq: two(s => qa(AY, s * -.1).multiply(qa(AX, Math.PI - (VRM.on ? .72 : .3)))), ...o, hy }); },
    // 坐在地上。穿裙子不盘腿：屁股着地，膝盖朝前，小腿折在两边（鸭子坐），裙子才能自己搭在腿上、不会被两个膝盖扯开。下面那行是原来的饲主：盘腿，左腿压右腿，脚从对侧膝盖底下露出来
    cross: o => VRM.on ? base({ hy: 12.6, p0: -.04, p1: .1, lap: 1, at: .7, cross: 1, an: two(s => V(s * 23.5, 5, -3)), kn: two(s => V(s * 8.4, 6.4, 33)), fq: two(s => qa(AY, s * -.5).multiply(qa(AX, Math.PI - .72))), ...o }) : base({ hy: 10.4, p0: -.06, p1: .1, lap: 1, at: .84, cross: 1, an: [V(1, 5, 21), V(-2, 6.4, 26.6)], kn: [V(-27.5, 7.2, 15), V(27.5, 7.6, 15)], fq: [[.9, -.1, -.42], [-.96, -.14, .1]].map((d, i) => { const z = V(...d).normalize(), y = V(0, -.62, .78), x = V().crossVectors(y, z).normalize(); y.crossVectors(z, x); return Qt().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }), ...o }),
    // 坐在床上，腿在被子里：看不见，就不画
    bed: o => base({ hy: 58, floor: 1, fl: two(s => V(s * 13.5, 65, 13)), legs: 0, an: two(s => V(s * 8, 53, 50)), kn: two(s => V(s * 9, 62, 26)), fq: two(() => Qt()), ...o })
  };
  const NUM = ['x', 'z', 'oz', 'hy', 'p0', 'p1', 'tw', 'rl', 'm0', 'm1', 'hang', 'lap', 'floor', 'at', 'cross'], turn = (a, b, k) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; };
  const mix = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const o = { ry: turn(a.ry, b.ry, k), legs: a.legs || b.legs }; NUM.forEach(n => o[n] = lerp(a[n], b[n], k)); ['an', 'kn', 'fl'].forEach(n => o[n] = [0, 1].map(i => a[n][i].clone().lerp(b[n][i], k))); o.fq = [0, 1].map(i => a.fq[i].clone().slerp(b.fq[i], k)); if (VRM.on && a.kneel && b.kneel) Object.assign(o, onKnees(o.hy), { kneel: 1 }); /* 从一种跪姿到另一种：膝盖一直贴着地，不会陷下去 */ else if (a.hang > .9 && b.kneel) kneelDown(o, a, b, k, 0); else if (a.kneel && b.hang > .9) kneelDown(o, b, a, k, 1); else if (a.hang > .9 && b.hang > .9 && !a.bend !== !b.bend) stoop(o, a, b, k); return o; };
  /* 跪下、站起来。身子怎么动来自 NVIDIA Kimodo 生成的动作（motion.js 的 kneel、unkneel，做法见 bake/pack-kneel.py）：
       跪下：胯一直待在脚的上方往下蹲、脚跟抬起来 → 膝盖往前落到地上，这时重心才离开脚 → 胯往前送，跪直；要坐到脚跟上的就往后坐
       站起来：收脚尖、胸口前倾，重心先挪回脚上，膝盖才离地 → 蹬直
     以前胯是匀着往前移的，蹲到一半时重心已经在脚前面四十厘米，像被放倒的。
     落在哪不照搬生成的动作，按她的腿长从终点倒着算：膝盖一着地就钉在最后的位置，胯绕着膝盖转，脚尖踩住就不滑。
     两只脚收到身子底下（起身时迈回来）是一只一只抬的，先右后左；这两小步和最后脚背放平是手排的，生成的动作里没有。
     不用更常见的“一条腿在前”的单膝跪：她跪在笼子跟前，前面那个膝盖会伸进玻璃里。 */
  const back = k => .5 - Math.sin(Math.asin(1 - 2 * clamp(k, 0, 1)) / 3), BALL = V(0, -LEG.ankle, 11), TOE = V(0, -LEG.ankle, 15.5), HEEL = V(0, -LEG.ankle, -4), tv = V(), tq = Qt(); // back：把 ez 缓动过的进度还原成时间
  const low = q => Math.min(tv.copy(TOE).applyQuaternion(q).y, tv.copy(HEEL).applyQuaternion(q).y); // 这样摆，脚的最低点比脚腕低多少
  const toWorld = (P, v) => { const c = Math.cos(P.ry), s = Math.sin(P.ry); return V(P.x + v.x * c + v.z * s, v.y, P.z - v.x * s + v.z * c); }, toLocal = (P, v) => { const c = Math.cos(P.ry), s = Math.sin(P.ry), x = v.x - P.x, z = v.z - P.z; return V(x * c - z * s, v.y, x * s + z * c); };
  const TIP = 1.05, LAY = Math.PI - (VRM.on ? .72 : .3), tipQ = qa(AX, TIP).clone(), tipY = -low(tipQ), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), yawOf = q => { tv.set(1, 0, 0).applyQuaternion(q); return Math.atan2(-tv.z, tv.x); }; // TIP：膝盖着地时脚跟抬多高；LAY：脚背放平
  function kneelDown(o, A, B, k, up) { // A 站着，B 跪着，o 已经是两头直接混合的结果
    const t = back(k), nm = up ? 'unkneel' : 'kneel', low1 = ss((KNEEL - B.hy) / 12), l0 = Motion.land(nm), l1 = lerp(l0, up ? .32 : .64, low1), tc = t < l1 ? t / l1 * l0 : l0 + (t - l1) / (1 - l1) * (1 - l0); // l1：膝盖什么时候着地（起身时是离地）。low1：要坐到脚跟上的，给“坐下去”多留点时间
    const C = i => Motion.curve(nm, i, tc), S = up ? B : A, F = up ? A : B, r0 = 1 - ss(t / (up ? .3 : .4)), r1 = ss((t - .5) / .5), ends = (i, s, f, g = 1) => C(i) * g + (s - Motion.curve(nm, i, 0) * g) * r0 + (f - Motion.curve(nm, i, 1) * g) * r1; // ends：每个场景的起点、终点弯得不一样，两头改成它自己的
    const Bw = v => toWorld(B, v), win = (a, d) => up ? 1 - ss((t - a) / d) : ss((t - a) / d); // 下面几个：0 是站着的样子，1 是跪着的样子
    const step = up ? [win(.7, .24), win(.5, .25)] : [win(.05, .27), win(.24, .27)], flat = up ? [win(lerp(0, .1, low1), .19), win(lerp(.03, .13, low1), .19)] : [win(l1 + .02, .19), win(l1 + .07, .19)], sat = lerp(C(7), up ? 1 - ss(t / .27) : ss((t - l1 - .08) / (.92 - l1)), low1); // 脚背要在膝盖着地以后才放平，放平了再往后坐（起身反过来）。不然腿折得太紧，膝盖会被顶起来
    o.p0 = ends(2, S.p0, F.p0, .6) /* 骨盆往后收得少一点：她腰细裙子短，照搬会像在往后仰 */; o.p1 = ends(3, S.p1, F.p1); o.ry += ends(6, 0, 0, .6);
    const toe = [], from = V(), to = V(), foot = [0, 1].map(i => {
      const a0 = yawOf(A.fq[i]), b0 = yawOf(B.fq[i]), K = B.kn[i], shin = y => K.z - Math.sqrt(Math.max(0, LEG.shin ** 2 - (y - KH) ** 2)), y0 = A.ry + a0, w = y0 + wrap(B.ry + b0 - y0) * step[i]; // shin：膝盖钉在地上时，脚腕这么高就该在多后面
      const tA = toWorld(A, V(0, -LEG.ankle, TOE.z).applyQuaternion(qa(AY, a0)).add(A.an[i])), tB = Bw(V().copy(TOE).applyQuaternion(tipQ).applyQuaternion(qa(AY, b0)).add(V(B.an[i].x, tipY, shin(tipY)))); tA.y = tB.y = 0; from.addScaledVector(tA, .5); to.addScaledVector(tB, .5);
      const T1 = V().lerpVectors(tA, tB, step[i]), q = qa(AX, lerp(TIP * C(4 + i), LAY, flat[i])).clone(), n = V(); toe[i] = T1.clone(); T1.y = Math.sin(Math.PI * step[i]) * Math.min(5, .8 + tA.distanceTo(tB) * .12);
      if (flat[i] > 0) { const y = Math.max(lerp(tipY, B.an[i].y, flat[i]), -low(q)) + Math.sin(Math.PI * flat[i]) * lerp(2.5, 1.2, low1); /* 翻脚背时提起来一点，脚尖不刮地 */ n.copy(Bw(V(B.an[i].x, y, shin(y)))); } else n.copy(T1).sub(V().copy(TOE).applyQuaternion(q).applyQuaternion(qa(AY, w)));
      return { n, q, w };
    });
    // 胯：膝盖着地以前跟着脚尖走，着地以后绕着膝盖转
    const kz = (B.kn[0].z + B.kn[1].z) / 2, a1 = Math.asin(.65), ang = lerp(a1, Math.asin(clamp(kz / LEG.thigh, -1, 1)), sat), hip = V(0, KH + LEG.thigh * Math.cos(ang) + LEG.drop * (1 + Math.cos(o.p0) - Math.cos(B.p0)), kz - LEG.thigh * Math.sin(ang) + LEG.drop * (Math.sin(o.p0) - Math.sin(B.p0)));
    hip.x = 2.2 * (Math.sin(Math.PI * step[0]) - Math.sin(Math.PI * step[1])); /* 抬哪只脚，重心就先挪到另一只上 */ const at = V().addVectors(toe[0], toe[1]).multiplyScalar(.5).add(V(A.x, 0, A.z).sub(from).lerp(Bw(hip).sub(to), C(1)));
    o.x = at.x; o.z = at.z; o.hy = lerp(hip.y, A.hy, C(0));
    o.round = 5 * Math.sin(Math.PI * t); const u = up ? 1 - t : t, REL = up ? .7 : .6 /* 趴得很低的姿势，膝盖最后不是贴着地的：从这时起慢慢过渡。拖到最后一刻才过渡，膝盖会弹起来，把裙子前片顶穿 */, r = 1 - ss(u / .3); o.an = []; o.fq = []; o.kn = [];
    foot.forEach(({ n, q, w }, i) => { const f = qa(AY, w - o.ry).clone().multiply(q), a = toLocal(o, n), g1 = ss(flat[i] * 3) * (1 - ss((u - REL) / (1 - REL))); if (g1 > 0) { // 腿折起来的时候，胯差一厘米膝盖就能翘十厘米：按大腿的长度把膝盖对准，脚腕跟着挪
        const h = V(sg(i) * LEG.x, -LEG.drop, 0).applyQuaternion(qa(AX, o.p0)); h.y += o.hy; const k0 = toLocal(o, Bw(B.kn[i])), k1 = V().subVectors(k0, h).setLength(LEG.thigh).add(h), y = -low(q); a.lerp(V().subVectors(a, k0).setLength(LEG.shin).add(k1), g1); a.y = Math.max(a.y, y); }
      if (r > 0) { const g = qa(AY, yawOf(A.fq[i])).clone(); a.y += (A.an[i].y - LEG.ankle) * r; f.multiply(Qt().slerp(g.conjugate().multiply(A.fq[i]), r)); } /* 走到一半就开始跪：脚从当时抬着的样子接下去 */ o.an[i] = a; o.fq[i] = f; o.kn[i] = toLocal(o, toWorld(A, A.kn[i])).lerp(toLocal(o, Bw(B.kn[i])), ss(u / .5)); }); return o;
  }
  // 站着弯腰去拿：胸口先下去，骨盆跟上，最后膝盖才弯；屁股往后坐，人才不会往前栽
  function stoop(o, a, b, k) { const dn = !!b.bend, u = back(k), m = Motion.part(dn ? 'pick' : 'lift', u), B = dn ? b : a; o.hy = lerp(a.hy, b.hy, m.y); o.p0 = lerp(a.p0, b.p0, m.k0); o.p1 = lerp(a.p1, b.p1, m.k1); o.bend = 1; return o; }

  /* 下床：挪到床沿、腿放下来踩实 → 两手撑着床站起来（身子怎么起来的跟着真人从椅子上起身的录像）。k 是时间走了几成；上床倒着用。
     以前是从坐在床上直接变成站着，脚悬在半空，快站直了才落地。 */
  const outBed = (bed, st, k) => {
    const e = POSE.stand({ x: st.x + 27, z: st.z - 5, ry: st.ry, hy: 57, p0: .02, p1: .16, hang: 0, floor: 1, fl: two(s => V(s * 19, 54, 3)), kn: two(s => V(s * 9, 48, 32)) }); e.x = st.x - Math.sin(st.ry) * 29; e.z = st.z - Math.cos(st.ry) * 29; e.an = [0, 1].map(i => toLocal(e, toWorld(st, st.an[i])).add(tv.set(0, 0, 2))); e.fq = st.fq.map(q => q.clone());
    if (k < .52) { const u = clamp(k / .52, 0, 1), o = mix(bed, e, ss(u)); if (u > 0 && u < 1) o.an.forEach((v, i) => v.y += Math.sin(Math.PI * u) * (i ? 9 : 5)); return o; } // 腿要先抬过床沿
    const u = (k - .52) / .48; if (u >= 1) return st; const m = Motion.part('rise', u), o = mix(e, st, clamp(m.y, .001, .999)), w = 1 - Math.abs(2 * u - 1) ** 3; o.x = lerp(e.x, st.x, m.z); o.z = lerp(e.z, st.z, m.z); o.p0 += m.p0 * .8 * w; o.p1 += m.p1 * .8 * w; o.floor = 1 - ss(u / .55); o.hang = ss(u / .6);
    o.an = [0, 1].map(i => { const v = toLocal(o, toWorld(e, e.an[i]).lerp(toWorld(st, st.an[i]), ss((u - .5) / .5))); v.y = st.an[i].y; return v; }); return o;
  };

  /* ---------- 走路 ----------
     步子是真人走路的录像（motion.js 的 walk）。录像按“这一步该走多远”播：身体走得快就播得快、步子大，走得慢就播得慢、步子小，脚不会在地上滑。
       踩地：录像里前脚掌着地的那一段，把前脚掌钉在当时踩的地方；转弯、减速时录像和实际会差一点，差的那点留到抬脚以后再还回去。
       停步：看减速有多快，提前半步开始收脚——抬着的那只先落到该站的位置，另一只再跟上来。 */
  /* 不同的走法：姿势里写 gait 就换一段，不写就是平常的 walk。drowsy 困得拖着脚走，tiptoe 怕吵醒谁、踮着脚走，都是 Kimodo 生成的（bake/pack-walk.py）。
       cad：速度变了以后步子换得多快；lo：走得再慢，抬脚、踮脚也至少留几成。踮着脚的人走得慢也一样踮着。
       up、lift：脚跟一直抬着多少（弧度）、迈步时多抬高几厘米。生成的“踮脚走”其实脚跟会落地，她是从地板上被看着的，脚最显眼，所以这两样手工补上。 */
  const MO = Motion.make(), LS = (LEG.thigh + LEG.shin) / 72.9, GAIT = { walk: { cad: 1.2, lo: .35 }, drowsy: { cad: 1.25, lo: .6 }, tiptoe: { cad: 1, lo: 1, up: .36, lift: 2.5 } }; let WK = MO.info.walk, VW = WK.stride * LS / WK.dur;
  const G = [0, 1].map(() => ({ on: true, t: 1, lock: V(), ly: 0, off: V(), oy: 0, o0: V(), y0: 0, a: V(), aq: Qt(), w: V() })); let gx = 0, gz = 0, gvx = 0, gvz = 0, gv = 0, ga = 0, gn = 0, gs = 0, going = false, hipY = 0, hipO = 0, big = 1, wkW = 0, tipW = 0, slipT = 1; const slip = [V(), V()], sl = [Qt(), Qt()], gq = Qt(), gA = V(), gB = V(), ID = Qt();
  const walking = () => MO.cur !== 'idle', strideW = () => { let w = 0; for (const n in GAIT) if (MO.info[n]) w += MO.weight(n); return w; };
  function walk(p, dt, stop) {
    const gait = !stop && MO.info[p.gait] ? p.gait : walking() && stop ? MO.cur : 'walk', GA = GAIT[gait]; WK = MO.info[gait]; VW = WK.stride * LS / WK.dur;
    if (!going || snap) { tipW = 0; gx = p.x; gz = p.z; gvx = gvz = gv = ga = gn = 0; G.forEach((g, i) => { g.on = true; g.t = 1; g.off.set(0, 0, 0); g.oy = 0; if (!snap) { /* 从别的姿势迈出第一步：脚从原来踩的地方开始走 */ gA.copy(J.an[i]).sub(world(p, p.an[i])); g.off.set(gA.x, 0, gA.z); } g.fresh = true; }); }
    if (snap) gs = 3; else if (gs) gs--; // 镜头刚切过来：直接是走着的
    if (dt > 0) { const e = gn++ ? 1 - Math.exp(-dt * 14) : 1; gvx = lerp(gvx, (p.x - gx) / dt, e); gvz = lerp(gvz, (p.z - gz) / dt, e); } gx = p.x; gz = p.z; const v = Math.hypot(gvx, gvz); if (dt > 0) { ga = gn < 3 ? 0 : lerp(ga, (v - gv) / dt, 1 - Math.exp(-dt * 12)); gv = v; }
    const c = Math.cos(p.ry), s = Math.sin(p.ry), ux = gvx / (v || 1), uz = gvz / (v || 1), left = ga < -12 ? v / -ga : 9 /* 还有几秒停住 */, was = walking(), go = !stop && (v > (was ? 9 : 14) || gs) && !(left < (was ? .4 : .7) && v < 55), dir = v > 5 ? clamp(turn(p.ry, Math.atan2(ux, uz), 1) - p.ry, -1.2, 1.2) : 0; // dir：走的方向和身体朝向差多少（边转身边走）
    // 开始走：先迈落在后面的那只脚。从两脚并着的那一刻接进录像
    if (go && !was) { const b = G.map(g => g.off.x * ux + g.off.z * uz), mv = G.findIndex(g => g.t < 1), f = mv >= 0 ? mv : b[1] < b[0] ? 1 : 0;
      G.forEach((g, i) => { g.h = g.e0 = 0; if (mv >= 0 && g.t < 1) { /* 原地挪步挪到一半就开始走：这只脚从半空接着迈。两边都管它的话，腿会一下跳出去，还多出一串脚步声 */ const w = world(p, p.an[i]).clone(); g.off.set(J.an[i].x - w.x, 0, J.an[i].z - w.z); g.h = J.an[i].y - w.y; g.oy = clamp(turn(p.ry + yawOf(p.fq[i]), now.ry + yawOf(now.fq[i]), 1) - p.ry - yawOf(p.fq[i]), -.7, .7); g.on = false; g.t = 1; g.o0.copy(g.off); g.y0 = g.oy; } });
      MO.play(gait, f ? .8 : .3, !!gs); G[f].on = false; G[f].t = 1; G[f].o0.copy(G[f].off); G[f].y0 = G[f].oy; }
    if (go && was && MO.cur !== gait) MO.play(gait, MO.phase(MO.cur), snap); // 走着走着换走法：从同一步接过去
    if (!go && was) { MO.play('idle'); G.forEach((g, i) => { if (!g.on) { g.t = 0; g.a.copy(J.an[i]); g.aq.copy(yawQ).multiply(now.fq[i]); g.T = .3; } else if (g.t >= 1) g.t = 1; }); }
    const k = v / VW, cad = clamp(GA.cad * Math.sqrt(k), .72, 1.35) /* 屋里走路：步子比录像里小一点、碎一点 */, str = clamp(k / cad, .1, 1.3), hi = clamp(GA.lo + (1 - GA.lo) * str, 0, 1.05); if (go) MO.speed(gait, cad); big = lerp(big, go ? clamp(str, .35, 1.1) : .6, snap ? 1 : 1 - Math.exp(-dt * 8)); wkW = strideW();
    tipW = lerp(tipW, go && GA.up ? 1 : 0, gs ? 1 : 1 - Math.exp(-dt * 7)); const tip = GAIT.tiptoe.up * tipW, ph = MO.phase(gait), pr = go || !stop && v > 1 ? Math.min(v * left / 2, 22) : 0; p.an = p.an.slice(); p.fq = p.fq.slice();
    G.forEach((g, i) => {
      const n = MO.o['f' + i], [da, db] = WK.down[i], P = p.an[i], Q = gq.copy(p.fq[i]), wy = p.ry; let q = tq.copy(ID).slerp(n.quaternion, hi).multiply(Q).clone(), A = V(n.position.x * .8, n.position.y * hi, n.position.z * str).multiplyScalar(LS).applyAxisAngle(AY, dir).add(P);
      if (tip) { const q1 = q.clone().multiply(qa(AX, tip)); A.add(gB.copy(BALL).applyQuaternion(q)).sub(gB.copy(BALL).applyQuaternion(q1)); q = q1; } // 踮脚：前脚掌不动，脚跟抬起来
      const yaw = oy => qa(AY, oy), pos = (q, A) => { gA.copy(A).applyAxisAngle(AY, wy); gA.x += p.x; gA.z += p.z; return gA; }, ball = (q, A) => pos(q, A).add(gB.copy(BALL).applyQuaternion(q).applyAxisAngle(AY, wy));
      if (go) { const x = (ph - da + 1) % 1, w = (db - da + 1) % 1, dn = x < w; if (!dn && g.on && g.t >= 1) { g.on = false; g.e0 = 1; g.o0.copy(g.off); g.y0 = g.oy; } if (!g.on) { if (dn) { g.on = true; g.fresh = true; if (!snap) person.steps++; } else { let e = 1 - ss((x - w) / (1 - w) / .8); g.e0 ||= Math.max(e, .05); e = Math.min(1, e / g.e0); /* 第一步是从半路接进录像的，差的那点也从这一刻才开始还，不然一帧就少掉一大半 */ g.off.copy(g.o0).multiplyScalar(e); g.oy = g.y0 * e; A.y += (g.h || 0) * e; if (GA.lift) A.y += GA.lift * Math.sin(Math.PI * (x - w) / (1 - w)); } } }
      if (g.t < 1) { // 收脚：自己抬起来放到该站的地方
        g.t = Math.min(1, g.t + dt / g.T); const e = ss(g.t), to = pos(Q, P).clone(); to.x += ux * pr; to.z += uz * pr; const far = Math.hypot(to.x - g.a.x, to.z - g.a.z), wq = qa(AY, wy).multiply(p.fq[i]); g.w.lerpVectors(g.a, to, e); g.w.y += Math.sin(g.t * Math.PI) * Math.min(4.5, 1.2 + far * .16); q = qa(AY, -wy).multiply(g.aq.clone().slerp(wq, e)).multiply(qa(AX, Math.sin(g.t * TAU) * .16)); A = V(g.w.x - p.x, g.w.y, g.w.z - p.z).applyAxisAngle(AY, -wy); g.on = g.t >= 1; g.off.set(g.w.x, 0, g.w.z).sub(to).add(gB.set(ux * pr, 0, uz * pr)); g.oy = 0; if (g.on) { g.fresh = true; person.steps++; } p.an[i] = A; p.fq[i] = q; A.y = Math.max(A.y, -low(q)); return; }
      if (g.on) { if (g.fresh) { g.fresh = false; q.premultiply(yaw(g.oy)); g.lock.copy(ball(q, A)).add(g.off); g.ly = wy + g.oy; } else { g.oy = clamp(turn(wy, g.ly, 1) - wy, -.7, .7); q.premultiply(yaw(g.oy)); g.off.copy(g.lock).sub(ball(q, A)); g.off.y = 0; } } else q.premultiply(yaw(g.oy));
      A.add(gB.copy(g.off).applyAxisAngle(AY, -wy)); A.y = Math.max(A.y, -low(q)); p.an[i] = A; p.fq[i] = q;
    });
    if (!go) { const d = G.map(g => g.on ? Math.hypot(g.off.x - ux * pr, g.off.z - uz * pr) + Math.abs(g.oy) * 9 : 0), i = d[1] > d[0] ? 1 : 0; if (G.every(g => g.t >= 1) && d[i] > 3.2 && !snap) { const g = G[i]; g.t = 0; g.T = clamp(.26 + d[i] * .006, .3, .46); g.a.copy(world(p, p.an[i])); g.aq.copy(yawQ).multiply(p.fq[i]); g.on = false; } }
    { // 胯多高由踩地的腿决定：腿伸直了还够不着，胯就得降下来。固定一个高度的话，两条腿会一直屈着，像蹲着走
      const h = MO.o.hip.position; let top = p.hy + (h.y - 1.2 * wkW) * LS + 8 * tip; const L = LEG.thigh + LEG.shin - .8; G.forEach((g, i) => { const w = world(p, p.an[i]), x = Math.hypot(w.x - p.x, w.z - p.z), y = w.y + LEG.drop + Math.sqrt(Math.max(L * L * .3, L * L - x * x)), near = g.t < 1 ? ss((g.t - .5) / .5) : 1; top = Math.min(top, lerp(top, y, near)); });
      hipY = snap ? top : lerp(going ? hipY : J.hip.y, top, 1 - Math.exp(-dt * (top < hipY ? 40 : 22))); hipO = hipY - p.hy; p.hy = hipY; }
    return p;
  }
  const settling = () => !walking() && (G.some(g => g.t < 1) || G.some(g => Math.hypot(g.off.x, g.off.z) > 3.2));

  /* ---------- 活气 ----------
     骨架只管“摆得对”，这一层管“像活人”。每个姿势都自动有，不用单独写：
       呼吸：胸口起伏、肩膀跟着抬；
       真人的晃动：站着时重心换来换去、走路时肩和胯反着扭，都从录像里来；坐着、跪着只借胸口和头的那一点；
       惯性：起步、停下、转身时上身慢半拍，衣摆和头发再慢一拍，停住了还会晃一下 */
  let breath = 0, lt = 0; const lag = { f: 0, fv: 0, y: 0, yv: 0, x: 0, z: 0, sp: 0 }, hem = { p: V(), v: V(), o: V() }, hr = { p: V(), v: V() }, spring = (o, to, w, z, dt) => { o.v.addScaledVector(V().subVectors(to, o.p), w * w * dt).multiplyScalar(Math.max(0, 1 - 2 * z * w * dt)); o.p.addScaledVector(o.v, dt); };
  function life(p, dt) {
    lt += dt; breath = (Math.sin(lt * 1.6) * .6 + Math.sin(lt * 3.2 + .6) * .15) * (1 - Math.min(1, Math.abs(p.br || 0))) + (p.br || 0) * 3; /* br：深吸一口（1）、长长呼出来（-1） */ if (snap || dt <= 0) { lag.f = lag.fv = lag.yv = lag.sp = 0; lag.y = p.ry; lag.x = p.x; lag.z = p.z; if (dt <= 0) { breath = 0; return; } }
    const c = Math.cos(p.ry), s = Math.sin(p.ry), v = ((p.x - lag.x) * s + (p.z - lag.z) * c) / dt; lag.x = p.x; lag.z = p.z; lag.sp = lerp(lag.sp, clamp(v, -90, 90), 1 - Math.exp(-dt * 10)); lag.fv += ((lag.sp - lag.f) * 34 - lag.fv * 6) * dt; lag.f += lag.fv * dt; const ry = turn(lag.y, p.ry, 1); lag.yv += ((ry - lag.y) * 60 - lag.yv * 10) * dt; lag.y += lag.yv * dt; // 起步往前倾，停下往后收再晃回来
    MO.tick(dt); const st = clamp(p.hang, 0, 1), o = MO.o, H = o.hip.position, a = lerp(1, big, wkW), m = lerp(.55, 1, st) * a, B = eu(o.hip.quaternion), b0 = B.x, b1 = B.y, b2 = B.z, C = eu(o.che.quaternion);
    p.p1 += clamp((lag.sp - lag.f) * .0032, -.07, .1) * st - breath * .012 + C.x * m; p.ox = H.x * LS * st * a; p.oz = (p.oz || 0) + H.z * LS * st * a; p.p0 += b0 * .5 * st * a; p.pr = b2 * st * a; p.py = b1 * st * a; p.rl += C.z * m; p.tw += C.y * m * 1.3 - clamp(turn(p.ry, lag.y, 1) - p.ry, -.5, .5) * -.4 * st; const D = eu(o.nod.quaternion); p.nx = D.x * m * .6; p.ny = D.y * m * .6;
  }
  const eE = new T.Euler(), eu = q => eE.setFromQuaternion(q, 'YZX');

  // ---------- 解算 ----------
  // 手的目标：位置是手心，朝向用 hq() 或欧拉角。w 是“这只手有多忙”，0 就是闲着
  const hand = new T.Object3D(), hand2 = new T.Object3D(), tgt = [hand, hand2]; tgt.forEach(h => { h.rotation.order = 'YXZ'; h.w = 0; h.c = .3; h.two = h.one = h.snug = 0; h.curl = (c, two = 0, one = 0, snug = 0) => { h.c = c; h.two = two; h.one = one; h.snug = snug; }; /* snug：四指并拢（握东西），0 是张开 */ });
  const J = { N: V(), hip: V(), cq: Qt(), pq: Qt(), sh: [V(), V()], el: [V(), V()], wr: [V(), V()], hj: [V(), V()], kn: [V(), V()], an: [V(), V()], kx: [V(), V()], palm: [V(), V()], hq: [Qt(), Qt()], bend: [0, 0], miss: [0, 0], leg: [0, 0], lean: 0, neck: 0 };
  const TP = TL.map(() => V()), TQ = TL.map(() => Qt()), eDir = [null, null], kDir = [null, null], hdQ = Qt(); let pose = null, now = null, leanV = 0, snap = true, seen = false, target = null; const lookY = { y: 0, p: 0 };
  const yawQ = Qt(), world = (p, v) => V(v.x, 0, v.z).applyQuaternion(yawQ).add(V(p.x, v.y, p.z)), dirW = v => v.applyQuaternion(yawQ);
  // 弯腰：从胯往上一截一截接，每截 1 厘米，总长永远是 42
  const fr = (p, t, k) => qT.copy(yawQ).multiply(qa(AY, lerp(p.py || 0, p.tw, k))).multiply(qa(AZ, lerp(p.pr || 0, p.rl, k))).multiply(qa(AX, lerp(p.p0 + t * p.m0, p.p1 + t * p.m1, k)));
  function spine(p, t, all) {
    const P = V(p.x, p.hy, p.z), u = V(); if (p.ox || p.oz) P.add(u.set(p.ox || 0, 0, p.oz || 0).applyQuaternion(yawQ)); J.hip.copy(P); J.pq.copy(fr(p, t, 0)); let j = TL.length - 1; while (j >= 0 && TL[j] >= BONE.spine) { if (all) { TQ[j].copy(J.pq); TP[j].copy(P).addScaledVector(u.set(0, -1, 0).applyQuaternion(J.pq), TL[j] - BONE.spine); } j--; }
    for (let l = BONE.spine; l > 0; l--) { const k = 1 - (l - .5) / BONE.spine; fr(p, t, ss(k * 1.08)); u.set(0, 1, 0).applyQuaternion(qT); while (j >= 0 && TL[j] > l - 1) { if (all) { TP[j].copy(P).addScaledVector(u, l - TL[j]); TQ[j].copy(qT); } j--; } P.add(u); }
    J.N.copy(P); J.cq.copy(qT); if (all) { TP[0].copy(P); TQ[0].copy(qT); }
  }
  const shoulder = (i, to) => { const S = J.sh[i].set(sg(i) * 8.9, -7.5 + breath * .45, -2.4).applyQuaternion(J.cq).add(J.N); if (to) { const d = V().subVectors(to, S).normalize().applyQuaternion(qT.copy(J.cq).conjugate()), up = Math.max(0, d.y + .2), f = Math.max(0, d.z); S.add(V(-sg(i) * up * 2, up * 3, f * 2.2).applyQuaternion(J.cq)); } return S; }; // 抬手时肩膀跟着耸一点、往前送一点
  const eHint = [V(), V()], ARM0 = {}; ['u0', 'u1', 'g0', 'g1'].forEach(n => ARM0[n] = V().fromArray(MO.info.idle.tracks[n + '.position']));
  const armW = (n, fore, s) => { const v = V().copy(MO.o[n].position).sub(ARM0[n]).multiplyScalar(lerp(1, big, wkW)).add(ARM0[n]); v.x += s * (day ? .07 : .15) * (fore ? .6 : 1); /* 裙子、睡衣下摆比录像里的人宽，手垂在外面一点 */ return dirW(v.normalize()); };
  // 闲着的手：垂着 / 搭在腿上 / 撑着地
  function idle(i, p) {
    const s = sg(i), P = V(), Q = [], add = (w, v, q) => { if (w < .001) return; P.addScaledVector(v, w); Q.push([w, q]); }; const S = J.sh[i].set(s * 8.9, -7.5 + breath * .45, -2.4).applyQuaternion(J.cq).add(J.N), sw = 0;
    const W = p.hang + p.lap + p.floor || 1; if (p.hang) { // 垂着的手跟着录像里的上臂、小臂走；手肘在哪也记下来（eHint），别让解算另找一个位置
      const u = armW('u' + i, 0, s), g = armW('g' + i, 1, s), q = hq(f0.copy(g).add(fd.set(0, -.45, 0)).normalize(), dirW(V(-s, 0, .3))); eHint[i].copy(u).addScaledVector(g, -.6); add(p.hang / W, V().copy(S).addScaledVector(u, BONE.upper).addScaledVector(g, BONE.fore - .5).sub(V(0, WR, 0).applyQuaternion(q)), q); }
    if (p.lap) { const a = J.hj[i], b = J.kn[i], d = V().subVectors(b, a).normalize(), n = V(0, 1, 0).addScaledVector(d, -d.y); if (n.length() < .3) n.copy(dirW(V(0, .3, 1))); n.normalize(); const f = d.clone().addScaledVector(dirW(V(-s * .25, -.12, .5)), .7); add(p.lap / W, V().lerpVectors(a, b, p.at).addScaledVector(n, day ? 9.8 + 7.5 * Math.abs(d.y) : 10.2).add(dirW(V(VRM.on ? s * (3.6 * p.cross + (day ? 0 : 5 * Math.abs(d.y))) : 0, 0, day ? 0 : 4 * Math.abs(d.y)))), hq(f, n.clone().negate())); }
    if (p.floor) add(p.floor / W, world(p, p.fl[i]), hq(dirW(V(-s * .3, -.02, 1)), V(0, -1, 0))); if (p.round) P.add(dirW(V(s * p.round, 0, 0))); // 跪下、起身的半路上手往外绕一点，不从撑开的裙摆里穿过去
    const q = Q[0][1]; let a = Q[0][0]; for (let k = 1; k < Q.length; k++) { a += Q[k][0]; q.slerp(Q[k][1], Q[k][0] / a); } P.y = Math.max(P.y, 2.6); return [P, q];
  }
  const f0 = V(), fd = V(), ax = V(), inv = Qt(), mid = V(), wristOf = (P, q) => V(0, WR, 0).applyQuaternion(q).add(P);
  const inBody = v => { const q = mid.copy(v).sub(J.N).applyQuaternion(inv); if (q.y > 2 || q.y < -46) return 0; return Math.max(0, 1 - Math.hypot(q.x / 15.2, (q.z + 2.6) / 12)); };
  const idleW = [0, 0]; // 手垂着时手肘朝后，不往两边撑开（撑开像摔跤手）
  function arm(i, P, q, p, dt) {
    const s = sg(i), W = wristOf(P, q), S = shoulder(i, W), E = J.el[i]; inv.copy(J.cq).conjugate(); J.miss[i] = 0;
    for (let it = 0; it < 4; it++) {
      const d = V().subVectors(W, S); let l = d.length(); if (l > REACH) { J.miss[i] = l - REACH; W.copy(S).addScaledVector(d, REACH / l); P.copy(W).sub(V(0, WR, 0).applyQuaternion(q)); l = REACH; } else if (l < 7) { d.lengthSq() < 1 && d.set(0, 0, 1); d.setLength(7); W.copy(S).add(d); P.copy(W).sub(V(0, WR, 0).applyQuaternion(q)); l = 7; } d.subVectors(W, S).multiplyScalar(1 / l);
      const a = (BONE.upper ** 2 - BONE.fore ** 2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, BONE.upper ** 2 - a * a)), c = V().copy(S).addScaledVector(d, a), u = V().crossVectors(d, Math.abs(d.y) < .9 ? AY : AX).normalize(), v = V().crossVectors(d, u), pole = p.pole?.[i] ? dirW(p.pole[i].clone()).normalize() : dirW(V(s * .8, -.75, -.4)).normalize().lerp(eHint[i], idleW[i]).normalize(); f0.set(0, -1, 0).applyQuaternion(q);
      if (it === 0) { let best = 1e9, bd = null; for (let n = 0; n < 48; n++) { const t = n / 48 * TAU, r = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t)), e = c.clone().addScaledVector(r, h), b = fd.subVectors(W, e).normalize().angleTo(f0); let k = Math.max(0, b - .5) ** 2 * 2.2 + (1 - r.dot(pole)) * (p.pole?.[i]?.w || .55) + inBody(e) * 7 + inBody(ax.lerpVectors(e, W, .35)) * 5 + inBody(ax.lerpVectors(e, S, .35)) * 2 + Math.max(0, 5.5 - e.y) * .5 + Math.max(0, 13 - e.distanceTo(head.position)) * .4 + api.block(S, e) + api.block(e, W); if (eDir[i] && !snap) k += (1 - r.dot(ax.copy(eDir[i]).applyQuaternion(J.cq))) * .3; if (k < best) { best = k; bd = r; } }
        const o = bd.applyQuaternion(inv); if (!eDir[i] || snap) eDir[i] = o; else { const n0 = d.clone().applyQuaternion(inv), a0 = eDir[i].addScaledVector(n0, -eDir[i].dot(n0)).normalize(), an = Math.atan2(V().crossVectors(a0, o).dot(n0), a0.dot(o)); a0.applyAxisAngle(n0, clamp(an * (1 - Math.exp(-dt * 11)), -6 * dt, 6 * dt)); } } // 手肘换地方时是滑过去的，不会一帧跳过去
      const r = V().copy(eDir[i]).applyQuaternion(J.cq); r.addScaledVector(d, -r.dot(d)); if (r.lengthSq() < 1e-4) r.copy(pole).addScaledVector(d, -pole.dot(d)); r.normalize(); E.copy(c).addScaledVector(r, h);
      const b = fd.subVectors(W, E).normalize().angleTo(f0); J.bend[i] = b; if (b <= LIM.wrist + .01) break; ax.crossVectors(f0, fd); if (ax.lengthSq() < 1e-6) ax.copy(r); ax.normalize(); q.premultiply(qa(ax, b - LIM.wrist)); W.copy(wristOf(P, q)); // 手腕拧过头：手心不动，手掌转回来
    }
    J.wr[i].copy(W); J.palm[i].copy(P); J.hq[i].copy(q); lay(sleeves[i], bend(S, E, W, BONE.upper, 6), V(1, 0, 0).applyQuaternion(J.cq).applyQuaternion(qT.setFromUnitVectors(ax.set(s * .4, -.8, .3).normalize().applyQuaternion(J.cq), fd.subVectors(E, S).normalize())));
    const H = hands[i]; H.g.position.copy(P); H.g.quaternion.copy(q); fd.subVectors(W, E).normalize(); H.b[10].quaternion.copy(q).conjugate().multiply(qT.setFromUnitVectors(f0.set(0, -1, 0).applyQuaternion(q), fd)).multiply(q);
  }
  function leg(i, p, dt) {
    const s = sg(i), A = J.an[i].copy(world(p, p.an[i])), Hj = J.hj[i].set(s * LEG.x, -LEG.drop, 0).applyQuaternion(J.pq).add(J.hip), d = V().subVectors(A, Hj), max = BONE.thigh + BONE.shin - .05; let l = d.length(); J.leg[i] = Math.max(0, l - max); if (l > max) { A.copy(Hj).addScaledVector(d, max / l); l = max; } d.subVectors(A, Hj).multiplyScalar(1 / l);
    const k = world(p, p.kn[i]), r = k.sub(Hj); r.addScaledVector(d, -r.dot(d)); if (r.lengthSq() < .01) { r.copy(dirW(V(0, 0, 1))); r.addScaledVector(d, -r.dot(d)); } r.normalize(); { const n = d.clone().applyQuaternion(qT.copy(yawQ).conjugate()), o = r.applyQuaternion(qT); if (!kDir[i] || snap) kDir[i] = o.clone(); else { const a = kDir[i].addScaledVector(n, -kDir[i].dot(n)); if (a.lengthSq() < 1e-3) a.copy(o); a.normalize(); a.applyAxisAngle(n, clamp(Math.atan2(V().crossVectors(a, o).dot(n), a.dot(o)) * (1 - Math.exp(-dt * 14)), -7 * dt, 7 * dt)); } r.copy(kDir[i]).applyQuaternion(yawQ); } const a = (BONE.thigh ** 2 - BONE.shin ** 2 + l * l) / (2 * l); J.kn[i].copy(Hj).addScaledVector(d, a).addScaledVector(r, Math.sqrt(Math.max(0, BONE.thigh ** 2 - a * a))); J.kx[i].crossVectors(r, d).normalize(); // kx：膝盖的转轴，腿的正面朝哪由它定
  }
  function legLay(i, p) {
    const s = sg(i), f = feet[i], q = Qt().copy(yawQ).multiply(p.fq[i]), K = J.kn[i], A = J.an[i]; if (legs) { legs.mesh.visible = !!p.legs; legs.pj.visible = !!p.legs && !day; lay(legR[i], bend(J.hj[i], K, A, BONE.thigh, 5.5), J.kx[i]); if (!day) legs.fit(i, J.hj[i], K, A); const b = legB[i + 1]; b.position.copy(A); b.quaternion.copy(q); legB[0].position.copy(J.hip); legB[0].quaternion.copy(J.pq); return; } pants[i].ms[0].visible = f.g.visible = !!p.legs; if (!p.legs) return;
    lay(pants[i], bend(J.hj[i], K, A, BONE.thigh, 8.5), V(1, 0, 0).applyQuaternion(J.pq).applyQuaternion(qT.setFromUnitVectors(ax.set(s * .1, -.75, .65).normalize().applyQuaternion(J.pq), fd.subVectors(K, J.hj[i]).normalize())));
    f.g.quaternion.copy(q); f.g.position.copy(A).sub(V(0, 5, -2.5).applyQuaternion(q)); fd.subVectors(K, A).normalize(); f.b[1].quaternion.copy(q).conjugate().multiply(qT.setFromUnitVectors(f0.set(0, 1, 0).applyQuaternion(q), fd)).multiply(q);
  }
  function face(p, dt) { if (wkW > .01) p.gz = lerp(1, p.gz ?? .55, wkW); /* 走路时盯着低处的东西：头低一半，剩下的用眼睛看。整个头埋下去走像在难过 */ // 看东西：胸口、脖子、头分着转，都有限度
    const cp = p.p1 + J.lean * p.m1, base = p.ry + p.tw, nx = V(); let y = 0, x = cp * .15 + (p.nod || 0), ey = null, ex = 0;
    if (target) { const J0 = nx.set(0, BONE.neck + 5, 0).applyQuaternion(J.cq).add(J.N), d = V().subVectors(target, J0); const l = Math.hypot(d.x, d.z), a = turn(base, Math.atan2(d.x, d.z), 1) - base, f = l * Math.cos(a); y = a * ss((f + 4) / 18); x = Math.atan2(-d.y, d.y < -8 ? lerp(f, l, ss((f - 10) / 20)) : l); ey = a; ex = x; if (p.gz != null) { y *= p.gz; x = Math.min(lerp(cp * .5 + .1, x, p.gz), p.dip ?? 9); } } /* gz：头只转过去一部分，剩下的交给眼睛；dip：最多低到哪。人看自己手里的东西就是这样，头整个跟着手转会像甩头 */ // 东西跑到下巴底下时，低头去看，不左右乱甩
    y = clamp(y, -LIM.side, LIM.side); x = clamp(x, cp - LIM.up, cp + LIM.down); y = clamp(y + Math.sin(lt * .43) * .03 + (p.ny || 0), -LIM.side, LIM.side); x += p.nx || 0; if (snap || dt <= 0) { lookY.y = y; lookY.p = x; lookY.yv = lookY.pv = 0; } else { const hk = p.hk || 120, hd = p.hk ? 1.9 * Math.sqrt(hk) : 18; lookY.yv += ((y - lookY.y) * hk - lookY.yv * hd) * dt; lookY.y += lookY.yv * dt; lookY.pv += ((x - lookY.p) * hk - lookY.pv * hd) * dt; lookY.p += lookY.pv * dt; } lookY.p = clamp(lookY.p, cp - LIM.up, cp + LIM.down); J.neck = lookY.p - cp; head.tick(Math.max(dt, 0), ey == null ? 0 : clamp(ey - lookY.y, -.9, .9), ey == null ? 0 : clamp(ex - lookY.p, -.9, .9));
    hdQ.setFromAxisAngle(AY, base + lookY.y).multiply(qa(AX, lookY.p)).multiply(qa(AZ, clamp(-lookY.y * .1 + (lookY.yv || 0) * -.02 - (p.rl || 0) * .3, -.16, .16) + (p.hr || 0))); const nq = J.cq.clone().slerp(hdQ, .5), B = V(0, BONE.neck, -1).applyQuaternion(nq).add(J.N);
    nb[0].position.copy(J.N); nb[0].quaternion.copy(J.cq); nb[1].position.copy(J.N); nb[1].quaternion.copy(nq); nb[2].position.copy(B); nb[2].quaternion.copy(hdQ); head.quaternion.copy(hdQ); head.position.set(0, 5, 1.2).applyQuaternion(hdQ).add(B); head.low = VRM.on ? ss(J.neck / .5) : 0; if (head.low) { /* 低头：脖子从根上往前弯，头跟着往前送。不这样的话脖子直直立着，只有脑袋折下来 */ const q = J.cq.clone().slerp(hdQ, .6), at = V(0, 8.3, -.4).applyQuaternion(q).add(V(0, -3.9, -.6).applyQuaternion(J.cq)).add(J.N).sub(V(0, -8.6, -1.2).applyQuaternion(hdQ)); head.position.lerp(at, head.low); } { const w = clamp(J.neck / .8, 0, 1); if (w) { nb[2].position.lerp(head.position, .62 * w); nb[1].position.add(V(0, -.6 * w, 2.4 * w).applyQuaternion(J.cq)); } } /* 低头时脖子跟着往前倾，上端缩进头里；不然后颈会鼓出一个球 */ { const c = V(0, 6, 9).applyQuaternion(hdQ).add(head.position); if (snap || dt <= 0) { hr.p.copy(c); hr.v.set(0, 0, 0); } else spring(hr, c, 14, .28, dt); Mod.hairFlow.value.subVectors(hr.p, c).multiplyScalar(.16).clampLength(0, .55).applyQuaternion(inv.copy(hdQ).conjugate()); } // 头发比头慢半拍
  }
  // 裙子要搭在上面的东西：胯和两只脚（腿在 skirt.js 里）
  const skB = [[V(), Qt(), Qt(), V(13, 10, 8.8)], [J.an[0], Qt(), Qt(), V(5.6, 5.6, 5.6)], [J.an[1], Qt(), Qt(), V(5.6, 5.6, 5.6)]];
  const skToe = [V(), V()], skBalls = p => { [0, 1].forEach(i => skToe[i].set(0, -5.2, 10.5).applyQuaternion(qT.copy(yawQ).multiply(p.fq[i])).add(J.an[i])); const h = skB[0]; h[0].set(0, -4, -.3).applyQuaternion(J.pq).add(J.hip); h[1].copy(J.pq); h[2].copy(J.pq).conjugate(); return skB; };
  function solve(dt = 1 / 60) {
    if (!pose) return; if (!seen) snap = true; seen = true; yawQ.setFromAxisAngle(AY, pose.ry); const wk = pose.walk || going && !snap && pose.hang > .5 && settling(), p = wk ? walk({ ...pose }, dt, !pose.walk) : { ...pose }; /* 停步时，抬着的那只脚先落地 */ if (!wk) { if (walking()) MO.play('idle', null, snap); wkW = strideW(); }
    if (wk) { slip.forEach((v, i) => { v.subVectors(p.an[i], pose.an[i]); sl[i].copy(p.fq[i]).multiply(gq.copy(pose.fq[i]).conjugate()); }); slipT = 0; } else if (snap) slipT = 1; else if (slipT < 1) { slipT = Math.min(1, slipT + dt / .42); const k = 1 - ss(slipT); p.an = p.an.map((a, i) => a.clone().addScaledVector(slip[i], k)); p.fq = p.fq.map((q, i) => ID.clone().slerp(sl[i], k).multiply(q)); } if (!wk && slipT < 1) p.hy += hipO * (1 - ss(slipT)); /* 胯高也是从走路时的高度滑过去 */ going = !!wk; life(p, dt); // 停下来摆姿势时，脚是挪过去的
    // 够不着就弯腰：找刚好够得着的那个弯度，不多弯
    const need = t => { spine(p, t); let m = -9; tgt.forEach((h, i) => { if (h.w > .02) m = Math.max(m, wristOf(h.position, h.quaternion).distanceTo(shoulder(i, h.position)) - REACH * .955 - (1 - h.w) * 70); }); return m; };
    let t = 0; if (need(0) > 0) { let a = 0, m = need(0), lo = 0; t = 0; for (let n = 1; n <= 10; n++) { const q = need(n / 10); if (q < m) { m = q; t = n / 10; } if (q <= 0) break; lo = n / 10; } if (m <= 0) { a = lo; for (let n = 0; n < 7; n++) { const c = (a + t) / 2; need(c) > 0 ? a = c : t = c; } } } leanV = snap ? 0 : lerp(leanV, clamp((t - J.lean) * 22, -2.6, 4.6), 1 - Math.exp(-dt * 40)); J.lean = snap ? t : clamp(J.lean + leanV * dt, 0, 1); /* 弯腰有起有收，不会一下折下去 */ spine(p, J.lean, true);
    if (snap || dt <= 0) { hem.p.copy(J.hip); hem.v.set(0, 0, 0); } else spring(hem, J.hip, 11, .3, dt); hem.o.subVectors(hem.p, J.hip).multiplyScalar(.45); hem.o.y *= .5; if (hem.o.length() > 2) hem.o.setLength(2);
    torso.bones.forEach((b, i) => { b.position.copy(TP[i]).addScaledVector(hem.o, ss((TL[i] - 30) / 13)); b.quaternion.copy(TQ[i]); const q = breath * Math.exp(-(((TL[i] - 15) / 9) ** 2)); const w = lerp(.84, 1, ss((TL[i] - 22) / 18)); const w1 = VRM.on ? w * .9 : w; b.scale.set((1 + q * .012) * w1, 1, (1 + q * .035) * lerp(1, w1, .6)); }); /* 肩和上身比原来的裁片窄：套着大人尺寸的睡衣，肩膀太宽就不像女孩 */ face(p, dt); [0, 1].forEach(i => { leg(i, p, dt); legLay(i, p); });
    [0, 1].forEach(i => { const h = tgt[i], [P, q] = idle(i, p); idleW[i] = p.hang * (1 - ss(h.w * 2)); if (h.w > 0) { P.lerp(h.position, h.w); P.y += 7 * h.w * (1 - h.w) * (p.cross || 0); /* 手离开或放回腿上时走一点弧线，手指不擦进裙子里 */ q.slerp(h.quaternion, h.w); } arm(i, P, q, p, dt); hands[i].curl(lerp(lerp(.22, .08, ss((p.floor - .2) / .6)), h.c, h.w), Math.max(1 - ss(h.w * 1.6), h.snug * h.w), h.two * h.w, h.one * h.w); });
    const lapOn = !!p.legs && p.cross > .75; if (lap) lap.visible = lapOn; if (lapOn && lap) { lap.position.set(p.x, (p.cross - 1) * 14, p.z); lap.quaternion.copy(yawQ); lap.position.add(dirW(V(0, 0, 4))); } if (top) top.pose({ J, TL, TP, TQ, hdQ, head, dt, cut: snap }); if (day) { skirt.tick(dt, snap, { J, TL, TP, TQ, balls: skBalls(p), toe: skToe}); } now = p; head.strands.tick(dt, snap, { N: J.N, cq: J.cq, sh: J.sh, el: J.el, palm: J.palm, lid: api.lidBox }); snap = false; person.updateMatrixWorld(true);
  }
  // 手电筒握在右手里，从拇指那头照出去
  const flash = group(hands[0].g, 0, -3.6, 3.1); { const mt = std('#d8574a', { roughness: .4 }), g = lathe([[0, 9], [2, 9], [2.15, 8.6], [2.15, -5], [2.4, -5.6], [3.5, -8.4], [3.7, -8.8], [3.7, -10.6], [3.3, -10.8], [3.2, -10.2], [0, -9.6]], mt, flash); g.rotation.z = -Math.PI / 2; const l = mesh(new T.CircleGeometry(3.15, 32), new T.MeshBasicMaterial({ color: 0xfff6dc }), flash); l.position.x = -10.35; l.rotation.y = -Math.PI / 2; l.castShadow = false; flash.visible = false; }
  // 灯头对准 torch.position、照向 p：手腕朝着手肘自然垂下来的方向
  const fx = V(), fy = V(), fz = V(), aim = (p, bx = -.1, bz = -.55, by = -1, tilt = 0) => { fx.copy(torch.position).sub(p).normalize(); fy.set(bx, by, bz); /* bx、by、bz：胳膊肘在灯的哪一边。坐在床上和走路时朝向不同 */ fy.addScaledVector(fx, -fy.dot(fx)).normalize(); fz.crossVectors(fx, fy); flash.rotation.z = tilt; const tc = Math.cos(tilt), ts = Math.sin(tilt); gA.copy(fx).multiplyScalar(tc).addScaledVector(fy, -ts); fy.multiplyScalar(tc).addScaledVector(fx, ts); fx.copy(gA); /* tilt：手电在手里斜着握多少。0 是攥着棍子那样横握，走路时斜着握，像拿遥控器，胳膊才能自然垂着 */ hand.quaternion.setFromRotationMatrix(mB.makeBasis(fx, fy, fz)); hand.position.set(10.35 * tc, 3.6 + 10.35 * ts, -3.1).multiplyScalar(HS).applyQuaternion(hand.quaternion).add(torch.position); hand.curl(1.05); };

  // 把某个姿势的腿定格成普通网格，给地形用：看到什么形状，仓鼠就踩到什么形状
  function bake(ms) { const g = new T.Group(), v = V(), M = m => { const b = new T.BufferGeometry(), a = m.geometry.attributes.position, P = new Float32Array(a.count * 3); m.updateMatrixWorld(true); m.skeleton && m.bindMode !== 'detached' /* 头、头发、上衣的骨头是直接写好位置的，一刷新反而错位 */ && m.skeleton.bones.forEach(q => q.updateMatrixWorld(true)); for (let i = 0; i < a.count; i++) { if (m.isSkinnedMesh) { m.boneTransform(i, v); v.applyMatrix4(m.matrixWorld); } else v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; } b.setAttribute('position', new T.BufferAttribute(P, 3)); b.setIndex(m.geometry.index); const q = new T.Mesh(b); q.castShadow = true; g.add(q); }; ms.forEach(M); return g; }
  const lower = () => { if (legs) return [legs.mesh, day ? skirt.mesh : legs.pj]; const l = pants.map(r => r.ms[0]); feet.forEach(f => f.g.traverse(m => m.isSkinnedMesh && l.push(m))); return [...l, lap]; };
  const shape = () => bake([...lower(), ...hands.map(h => h.sk)]); // 她此刻的样子：裙子垂到哪、手放在哪，都照实算
  const upper = () => { const no = new Set([...lower(), ...hands.map(h => h.sk)]), l = []; person.traverseVisible(m => { if (m.isMesh && m.castShadow && !no.has(m) && m.geometry.attributes.position.count > 60) l.push(m); }); return bake(l); }; // 上半身连头发，爬背和站头顶用
  function freeze(p) {
    const o = [pose, target, hand.w, hand2.w, now]; pose = p; target = null; hand.w = hand2.w = 0; seen = false; solve(0); const g = bake(lower()); [pose, target, hand.w, hand2.w, now] = o; seen = false; return g;
  }
  const api = Object.assign(person, { skirt, hem: top && top.hem, tip, palmPrep, palmY,
    BONE, LIM, REACH, J, POSE, mix, outBed, hq, head, hands, solve, freeze, shape, upper, block: () => 0,
    dress, set: p => { pose = p; }, look: (x, y, z) => { target = x == null ? null : (target || V()).set(x, y, z); }, reach: (r = 0, l = 0) => { hand.w = r; hand2.w = l; },
    cut: () => { snap = true; }, // 换镜头：下一帧直接到位，不从上个姿势滑过来
    hide: () => { person.visible = seen = false; hand.w = hand2.w = 0; flash.visible = false; }
  }); dress(false); Object.defineProperties(person, { now: { get: () => now }, pose: { get: () => pose } });
  return { person, head, hand, hand2, flash, aim };
};
