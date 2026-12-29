/* 笼子外面：能翻找的地形。
   设计上只有一条爬高规则，全屋通用：布和绳子抓得住（多高都能爬），硬的光的抓不住（一次只能翻 4.9 厘米）。
   所以每个高处都有一条“看得出来”的路：
     笼顶 ← 毛巾 ← 垫料袋；书桌 ← 充电线 ← 椅子 ← 连帽衫 ← 衣服堆；床 ← 拖到地上的毯子；床头柜 ← 书 ← 床；花盆 ← 漫画堆。
   碰撞用的高度直接从模型算出来（raster），看到什么形状就踩到什么形状。 */
const Room = (() => {
  const sign = (w, h, draw) => Lang.sign(World.tex(w, h, draw), draw); // 印了字的贴图，换语言会重画
  const { E, C, X } = Sculpt, LAP = { x: -8, z: 30, ry: Math.PI }, { scene, room, bed, ch, bag, potM, ns, clock, slips, pack, box, cyl, ball, lathe, extr, put, tex, std, group, mesh, M, mkSeed, cage, lid } = World;
  const solids = [], NONE = -1e3;

  // ---------- 可以站、可以撞的东西：top 顶面，lo 底面（底下能钻过去），soft 爪子抓得住 ----------
  const add = o => { o.lo = o.lo || 0; o.on = true; solids.push(o); return o; };
  const slab = (x0, x1, z0, z1, top, o = {}) => add({ x0, x1, z0, z1, top, ...o });
  const disc = (x, z, r, top, o = {}) => add({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, cx: x, cz: z, r, top, ...o });
  const turn = (x, z, hx, hz, rot, top, o = {}) => { const c = Math.cos(rot), s = Math.sin(rot), a = Math.abs(hx * c) + Math.abs(hz * s), b = Math.abs(hx * s) + Math.abs(hz * c); return add({ x0: x - a, x1: x + a, z0: z - b, z1: z + b, cx: x, cz: z, hx, hz, c, s, top, ...o }); };
  const A = new T.Vector3(), B3 = new T.Vector3(), D = new T.Vector3();
  function chart(objs, o = {}) { // 从上往下看，每 1 厘米记一个最高点
    objs = [].concat(objs); const bb = new T.Box3(); objs.forEach(q => { q.updateWorldMatrix(true, true); bb.expandByObject(q); });
    const x0 = Math.floor(bb.min.x) - 1, z0 = Math.floor(bb.min.z) - 1, nx = Math.ceil(bb.max.x) + 2 - x0, nz = Math.ceil(bb.max.z) + 2 - z0, lo = o.lo || 0, H = new Float32Array(nx * nz).fill(lo);
    objs.forEach(q => q.traverse(m => {
      if (!m.isMesh || !m.castShadow) return; const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, g = i => ix ? ix.getX(i) : i;
      for (let i = 0; i < n; i += 3) {
        A.fromBufferAttribute(p, g(i)).applyMatrix4(m.matrixWorld); B3.fromBufferAttribute(p, g(i + 1)).applyMatrix4(m.matrixWorld); D.fromBufferAttribute(p, g(i + 2)).applyMatrix4(m.matrixWorld);
        const d = (B3.z - D.z) * (A.x - D.x) + (D.x - B3.x) * (A.z - D.z); if (Math.abs(d) < 1e-7) continue;
        const a0 = Math.ceil(Math.min(A.x, B3.x, D.x)), a1 = Math.max(A.x, B3.x, D.x), b0 = Math.ceil(Math.min(A.z, B3.z, D.z)), b1 = Math.max(A.z, B3.z, D.z);
        for (let z = b0; z <= b1; z++) for (let x = a0; x <= a1; x++) { const u = ((B3.z - D.z) * (x - D.x) + (D.x - B3.x) * (z - D.z)) / d, v = ((D.z - A.z) * (x - D.x) + (A.x - D.x) * (z - D.z)) / d; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue; const y = u * A.y + v * B3.y + (1 - u - v) * D.y, k = x - x0 + (z - z0) * nx; if (y > H[k]) H[k] = y; }
      }
    }));
    return { x0, z0, x1: x0 + nx - 1.001, z1: z0 + nz - 1.001, nx, H, ...o, lo };
  }
  const raster = (objs, o) => add(chart(objs, o));
  function topAt(s, x, z) {
    if (!s.on || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) return NONE;
    if (s.H) { const a = x - s.x0, b = z - s.z0, i = a | 0, j = b | 0, u = a - i, v = b - j, k = i + j * s.nx, h = lerp(lerp(s.H[k], s.H[k + 1], u), lerp(s.H[k + s.nx], s.H[k + s.nx + 1], u), v); return h > s.lo + .3 ? s.sheer || h : NONE; } // sheer：不管多矮都当一堵这么高的墙
    if (s.r) { const d = Math.hypot(x - s.cx, z - s.cz); return d < s.r && d >= (s.r0 || 0) ? s.top : NONE; } // r0：空心的，只有一圈边（水桶）
    if (s.hx) { const a = x - s.cx, b = z - s.cz; return Math.abs(a * s.c - b * s.s) < s.hx && Math.abs(a * s.s + b * s.c) < s.hz ? s.top : NONE; }
    return s.top;
  }
  const top = (x, z, f, step) => { let g = 0; for (const s of solids) { const t = topAt(s, x, z); if (t > g && t <= f + step) g = t; } return g; };           // 脚下最高、又迈得上去的面
  const wall = (x, z, f) => { for (const s of solids) { if (s.lo >= f + 3.5) continue; if (topAt(s, x, z) > f + (s.soft ? 3.8 : 2.4)) return s; } return null; }; // 软的可以走很陡的坡
  const soft = (x, z, f, m = 3.8) => { for (const s of solids) if (s.soft && s.lo < f + 4.5 && topAt(s, x, z) > f + m) return s; return null; };
  const peak = (x, z, f) => { let g = NONE; for (const s of solids) if (s.lo < f + 6) g = Math.max(g, topAt(s, x, z)); return g; };
  const patches = []; // 踩上去会响的地面
  const surface = (x, z, f) => { for (const p of patches) if (x > p[0] && x < p[1] && z > p[2] && z < p[3] && Math.abs(f - p[4]) < 2.5) return p[5]; let b = null, bt = NONE; for (const s of solids) { const t = topAt(s, x, z); if (t > bt && Math.abs(t - f) < 1.2) { bt = t; b = s; } } return b ? b.snd || (b.soft ? 'cloth' : 'wood') : null; };

  // ---------- 材质 ----------
  const knit = (c, k = 5, o = {}) => solid({ color: col(c), roughness: 1, ...o }, `float w=vn(vO*${k.toFixed(1)});float r=sin((vO.x+vO.z*.4)*${(k * 1.3).toFixed(1)})*.5+.5;K*=.78+.2*w+.12*r;hgt=w*.05+r*.05+fbm(vO*.3)*.9;`);
  const cardM = solid({ color: col('#c59a66'), roughness: .95 }, 'float n=fbm(vO*vec3(.5,.5,3.));K*=.84+.24*n;float l=abs(vON.y)<.5?0.:1.;hgt=n*.03;'), cardIn = solid({ color: col('#a97f50'), roughness: 1 }, 'float r=sin(vO.x*4.)*.5+.5;K*=.82+.18*r;');
  const pageM = solid({ color: col('#f1e7d2') }, 'float l=sin(vO.y*46.);K*=mix(.8,1.04,smoothstep(-.3,.3,l));');
  // 一条布：沿着路径铺下来，越往下褶越大
  function drape(pts, w, side, mat, { amp = .7, fr = 9, th = 0 } = {}) {
    const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal'), nu = 70, nw = 40, g = new T.PlaneGeometry(1, 1, nw, nu), p = g.attributes.position, S = new T.Vector3(...side).normalize(), P = new T.Vector3(), Q = new T.Vector3(), N = new T.Vector3();
    for (let j = 0; j <= nu; j++) for (let i = 0; i <= nw; i++) { const u = j / nu, v = i / nw - .5; cv.getPointAt(u, P); cv.getTangentAt(u, Q); N.crossVectors(Q, S).normalize(); const k = Math.sin(v * fr + Math.sin(u * 5) * .8) * amp * (.25 + u) + Math.sin(v * fr * 2.3 + u * 7) * amp * .25; p.setXYZ(i + j * (nw + 1), P.x + S.x * v * w * (1 - .06 * u) + N.x * k, P.y + S.y * v * w + N.y * k + th, P.z + S.z * v * w * (1 - .06 * u) + N.z * k); }
    g.computeVertexNormals(); return mesh(g, mat, scene);
  }
  function book(p, x, y, z, w, h, d, rot, c, o = {}) { // 精装书
    const g = group(p, x, y, z); g.rotation.y = rot; Props.book(g, Props.lie(w, h, d, o.back), c);
    g.updateWorldMatrix(true, false); const q = g.getWorldPosition(new T.Vector3()); turn(q.x, q.z, w / 2, d / 2, rot, q.y + h, { lo: q.y, snd: 'paper', ...o }); return g;
  }

  // ---------- 原有家具 ----------
  const TOPY = CAGE.top + 1.6, [cx, cz] = [CAGE.x, CAGE.z];
  slab(cx - 52, cx + 52, cz - 28, cz + 28, TOPY); raster(bag, { soft: true });
  slab(35, 65, -157, -125, 47.6, { lo: 0 }); [[74, -147], [184, -147], [74, 37], [184, 37]].forEach(([x, z]) => slab(x - 3.5, x + 3.5, z - 3.5, z + 3.5, 24)); [[-183, 31], [-121, 31], [-183, 141], [-121, 141]].forEach(([x, z]) => slab(x - 2.5, x + 2.5, z - 2.5, z + 2.5, 66));
  disc(-66, -68, 5.2, 15); slab(-188, -116, 26, 146, 74, { lo: 66 }); slab(-184, -124, 30, 142, 71, { lo: 58 }); [[-83.6, 78], [-110, 63.6], [-98, 104.4], [-124.4, 90]].forEach(([x, z]) => disc(x, z, 2.4, 42));
  slab(35, 65, 81.5, 85, 11.5); slab(35, 65, 99, 102.5, 11.5); slips.forEach(g => raster(g, { soft: true })); raster(pack, { soft: true }); raster(potM, {}); disc(-168, -14, 13, 21.6); // 盆是空心的：土面得能站，不然翻进去就掉到盆底出不来
  patches.push([-6 + 112 - 13, 112 + 19, 92 - 16, 92 + 16, 0, 'foil']);

  // ---------- 笼子 ↔ 地面：主人搭在笼边的毛巾，出门回家都走这里 ----------
  const towelM = solid({ color: col('#e9a08c'), roughness: 1, side: T.DoubleSide }, 'float w=vn(vO*8.);float s=smoothstep(.0,.25,sin(vO.y*1.25+1.))*step(vO.y,24.)*step(15.,vO.y);K=mix(K,vec3(.9,.82,.7),s);float ff=1.-smoothstep(.25,1.1,length(fwidth(vO*8.)));K*=.93+(w-.5)*.26*(.35+.65*ff);hgt=w*.05*ff;'); /* 远了绒圈比像素还小，花纹和凹凸要收掉，不然满屏噪点 */
  drape([[-72, 42.5, cz], [-62, 42.7, cz], [-57.6, 42.2, cz], [-56.6, 38, cz], [-56.4, 26, cz], [-56.2, 11, cz]], 21, [0, 0, 1], towelM, { amp: .45, fr: 11 }); slab(-58, -56, cz - 10, cz + 10, 42.3, { lo: 9, soft: true });

  // ---------- 纸箱：开口背对床，能躲手电 ----------
  { const g = group(room, -2, 0, -104), w = 28, h = 17, d = 22; Props.part('carton', 'carton', g); // 外面是模型，薄薄一层皮；里面再衬一圈纸板，切口才有厚度，钻进去看也是干净的
    [[0, h - 1.9, 0, w - 1.2, .5, d - 2.8], [0, .45, 0, w - 1.2, .5, d - 2.8], [0, h / 2, d / 2 - 1.6, w - 1.2, h - 1.4, .5], [0, h / 2, -d / 2 + 1.6, w - 1.2, h - 1.4, .5], [w / 2 - 1.6, h / 2, 0, .5, h - 1.4, d - 2.8]].forEach(([x, y, z, a, b, c]) => Props.card(g, a, b, c, x, y, z));
    [-1, 1].forEach(s => { const f = Props.card(g, 10, h - 1, .4, -w / 2 - 4.3, h / 2, s * (d / 2 + 1.5)); f.rotation.y = s * .42; }); const t = Props.card(g, 9, .4, d - 1, -w / 2 - 3.1, h + 2.4, 0); t.rotation.z = -.75;
    const lab = sign(256, 160, (q, W, H) => { q.fillStyle = '#f7efe0'; q.fillRect(0, 0, W, H); q.strokeStyle = '#d4553f'; q.lineWidth = 8; q.strokeRect(6, 6, W - 12, H - 12); q.fillStyle = '#d4553f'; q.textAlign = 'center'; Lang.put(q, 'fragile', W / 2, 106, 700, 74, 216); }); const lm = mesh(new T.PlaneGeometry(10, 6.2), new T.MeshStandardMaterial({ map: lab, roughness: .8 }), g, 3, 9.6, d / 2 + .16, false); lm.receiveShadow = true;
    slab(-16, 12, -115, -93, h, { lo: h - 1, snd: 'paper' }); slab(-16, 12, -94.2, -92.6, h); slab(-16, 12, -115.4, -113.8, h); slab(11, 12.6, -115, -93, h); }
  /* 宠物监控：放在纸箱顶上，每晚结束那段录像就是它拍的（见 petcam.js）。整间屋量下来，纸箱这个角上能越过笼边的毛巾看见笼子和天窗，也看得见半间屋的地板，又不对着床。
     夜里亮着红点，你走到哪，镜头就慢慢转到哪：不用解释，也知道一直有人在看。白天不拍，头转回去对着笼子。 */
  /* 笼子后面墙上还有一只小的，不会动，一直低头看着笼子。纸箱上那台被毛巾挡着，看不进笼子里；结局的两段（第 1 晚、最后的空笼子）是它拍的。 */
  const cagecam = { x: -78, y: 82, z: -153.4 }; const eyeled = new T.MeshBasicMaterial({ color: 0x401512, fog: false }); {
    const g = cagecam.g = group(room, cagecam.x, cagecam.y, -160), w = std('#f2eee6', { roughness: .32 }), hd = group(g, 0, 0, 6.6); lathe([[0, 0], [2.6, 0], [2.6, .7], [2.2, 1.1], [0, 1.1]], w, g, 0, 0, 0).rotation.x = Math.PI / 2; mesh(new T.CylinderGeometry(.55, .55, 5, 16).rotateX(Math.PI / 2), w, g, 0, 0, 3);
    hd.rotation.set(.84, -.3, 0, 'YXZ'); mesh(new T.SphereGeometry(1.9, 32, 22).scale(1, 1, 1.6), w, hd, 0, 0, 0); mesh(new T.SphereGeometry(1.94, 28, 16, 0, Math.PI * 2, 0, 1.05).rotateX(Math.PI / 2), std('#15141c', { roughness: .16 }), hd, 0, 0, 1.25, false); mesh(new T.SphereGeometry(.26, 12, 8), eyeled, hd, 0, 1.15, 2.95, false);
  }
  const petcam = { x: 8.3, y: 23.8, z: -98.6 }; {
    const g = petcam.g = group(room, petcam.x, 17, petcam.z), w = std('#f2eee6', { roughness: .32 }), k = std('#15141c', { roughness: .16 }), hd = group(g, 0, 6.8, 0), HOME = -Math.PI / 2, led = new T.MeshBasicMaterial({ color: 0x401512, fog: false }); let ya = HOME, pi = .12, go = false;
    lathe([[0, 0], [3.3, 0], [3.5, .4], [3.3, 1.5], [2.1, 2.3], [1.9, 3.6], [0, 3.6]], w, g, 0, 0, 0); mesh(new T.SphereGeometry(3.6, 40, 28), w, hd, 0, 0, 0); mesh(new T.SphereGeometry(3.66, 40, 20, 0, Math.PI * 2, 0, .98).rotateX(Math.PI / 2), k, hd, 0, 0, 0); // 白球上一张黑脸
    mesh(new T.CylinderGeometry(1.5, 1.7, .7, 32).rotateX(Math.PI / 2), std('#2b2a36', { roughness: .3, metalness: .5 }), hd, 0, .1, 3.5); mesh(new T.SphereGeometry(1.25, 28, 16, 0, Math.PI * 2, 0, 1.1).rotateX(Math.PI / 2), std('#0a0f24', { roughness: .04 }), hd, 0, .1, 3.05, false); mesh(new T.SphereGeometry(.34, 14, 10), led, hd, 0, 2.15, 2.95, false);
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-1, .8, -3], [-1.5, .4, -7], [-1.8, .1, -14.6], [-1.9, -1.6, -17.6], [-2, -9, -18], [-3, -16.6, -19.4], [-7, -16.7, -26], [-12, -16.7, -44]].map(q => new T.Vector3(...q))), 60, .28, 8), w, g, 0, 0, 0); disc(petcam.x, petcam.z, 3.5, 27.4, { lo: 17 });
    petcam.tick = (p, on, dt) => { // p：看见的那只在哪（没看见就停在原处）。返回 true：马达刚转起来
      const dx = p ? p.x - petcam.x : 0, dz = p ? p.z - petcam.z : 0, a = !on ? HOME : p ? Math.atan2(dx, dz) : ya, b = !on ? .12 : p ? Math.atan2(petcam.y - p.y, Math.hypot(dx, dz)) : pi, d = Math.atan2(Math.sin(a - ya), Math.cos(a - ya)), was = go; go = Math.abs(d) > (go ? .02 : .16); if (go) ya += clamp(d, -1, 1) * Math.min(1, dt * 3.4) || 0; pi = lerp(pi, b, Math.min(1, dt * 2.4)); hd.rotation.set(0, ya, 0); hd.rotateX(pi); led.color.setRGB(on ? p ? 5 : 1.6 : .05, on ? .22 : .02, on ? .16 : .02); eyeled.color.setRGB(on ? 1.6 : .05, on ? .22 : .02, on ? .16 : .02); return go && !was && on; };
    petcam.tick(null, false, 0);
  }

  // ---------- 地上的衣服：能翻的山，走在上面没声音 ----------
  const lay = (m, x, z, ry = 0) => { m.position.set(x, 0, z); m.rotation.y = ry; m.traverse(q => { if (q.isMesh && !(q.castShadow === false && q.geometry.type === 'CircleGeometry')) q.castShadow = q.receiveShadow = true; }); room.add(m); raster(m, { soft: true }); return m; };
  const pileC = group(null); Wear.pile().forEach(m => pileC.add(m)); lay(pileC, -92, 40);
  const jean = lay(Wear.jeans(), 22, -80, .16), sockA = lay(Wear.sock('#d4685a', '#efe3cf'), 14, -40, .5), sockB = lay(Wear.sock('#4f8a80', '#efe3cf'), -34, 10, 2.2);
  /* 能钻进去躲的东西。pts 从口子往里；ends 每个口子叫什么（没有就是死胡同）；inn 身子全进去要多深；y 里面的地面。
     裤子两头通：从裤腰钻进去，能从裤腿出来，等于一条看不见你的近路。 */
  const dens = [], den = (o, pts, d) => { o.updateWorldMatrix(true, false); const cv = new T.CatmullRomCurve3(pts.map(([x, z]) => { const p = o.localToWorld(new T.Vector3(x, 0, z)); p.y = 0; return p; }), false, 'centripetal'), lumps = new Set(); o.traverse(q => q.material?.userData.lump && lumps.add(q.material.userData.lump)); dens.push({ y: .2, inn: 5, ...d, o, cv, L: cv.getLength(), lumps: [...lumps] }); };
  den(jean, [[-34.5, 10.4], [-22, 8], [-8, 7.6], [8, 5.6], [20, 5], [32.6, 4.9]], { name: '裤腿', ends: ['裤腿', '裤腰'] }); den(jean, [[-29, -12.4], [-19, -8.6], [-7, -8.6], [8, -5.6], [20, -5], [32.6, -4.9]], { name: '裤腿', ends: ['裤腿', '裤腰'] });
  [sockA, sockB].forEach(q => den(q, [[-10, .4], [-5, 0], [.4, .3]], { name: '袜子', ends: ['袜子'], inn: 3.2, y: .5, fat: 5.7, side: 3.3 }));
  slips.forEach(q => den(q, [[0, 11], [0, 4], [0, -3]], { name: '拖鞋', ends: ['拖鞋'], inn: 12.4, y: 2.7 }));
  const block = (x, y, z) => solids.some(s => y >= s.lo && topAt(s, x, z) > y); // 这一点是不是在东西里面：判断手电的光有没有被挡住

  // ---------- 去书桌的路：衣服堆 → 连帽衫 → 椅子 → 充电线 ----------
  const hood = Wear.hoodie([[-107, 45.9, 90], [-101, 45.9, 79], [-96.8, 45.8, 71], [-94.7, 44.4, 66.8], [-93.6, 38, 65], [-93.2, 22, 64.4], [-92.8, 4.5, 63.6]], [.878, 0, .479]); scene.add(hood);
  raster([ch, hood], { lo: 41 }); turn(-94.1, 65.4, 12, 1, -.5, 45.6, { lo: 3, soft: true });
  const wireM = std('#f4efe6', { roughness: .4 }), wire = (pts, r = .3, m = wireM) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal'), 120, r, 10), m, room);
  wire([[-140, 74.6, 92], [-134, 74.35, 82], [-126, 74.35, 77.5], [-118, 74.4, 76], [-115.3, 73.8, 76], [-114.8, 70, 76], [-114.7, 58, 76], [-114.9, 48, 76.3], [-113.2, 45.1, 78], [-109, 44.9, 80.5], [-111, 44.9, 84], [-115, 44.9, 83]]); const plug = box(3.6, 1.4, 2, wireM, room, -116.6, 45.3, 82.6, .4); plug.rotation.y = .3;
  slab(-115.7, -114.1, 75, 77, 74.2, { lo: 43, soft: true });

  // ---------- 书桌 ----------
  const DY = 74; book(room, -146, DY, 46, 34, 3.6, 26, .04, '#41648f', { back: true }); book(room, -149, DY + 3.6, 43, 28, 3.6, 21, -.07, '#d4735c', { back: true }); book(room, -152, DY + 7.2, 40, 21, 3.6, 16, .1, '#6d9a8d', { back: true });
  const plate = (x, y, z, r = 6) => { lathe([[0, .3], [r * .55, .3], [r * .7, .5], [r, 1.2], [r * 1.02, 1.05], [r * .72, .1], [0, 0]], M.glaze, room, x, y, z); disc(x, z, r, y + .6, { lo: y, snd: 'plate' }); }; plate(-152, DY + 10.8, 40);
  const lap = group(room, -150, DY, 86), alu = std('#b9bec4', { roughness: .32, metalness: .7 }); box(23, 1.4, 33, alu, lap, 0, .7, 0, .5);
  const keyI = new T.InstancedMesh(rbox(1.75, .5, 1.95, .2), std('#2c2a33', { roughness: .6 }), 70), o3 = new T.Object3D(); let ki = 0; for (let a = 0; a < 5; a++) for (let b = 0; b < 14; b++) { o3.position.set(-7.6 + a * 2.2, 1.62, -15 + b * 2.31); o3.updateMatrix(); keyI.setMatrixAt(ki++, o3.matrix); } keyI.castShadow = keyI.receiveShadow = true; lap.add(keyI); box(6.6, .12, 11, std('#a4a9b0', { roughness: .3, metalness: .5 }), lap, 7.4, 1.42, 0, .05);
  const scr = group(lap, -11.6, 1.2, 0); scr.rotation.z = .3; box(.8, 22, 33, alu, scr, 0, 11, 0, .35); const scrM = new T.MeshBasicMaterial({ color: 0x0a0a10, fog: false }), scrT = sign(512, 320, (g, w, h) => { const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#6d7fc4'); k.addColorStop(1, '#e8a08c'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 92px system-ui'; g.textAlign = 'center'; g.fillText('02:14', w / 2, 150); Lang.put(g, 'password', w / 2, 232, 500, 30, 440); g.fillStyle = '#ffffff44'; g.fillRect(156, 250, 200, 34); });
  mesh(new T.PlaneGeometry(31.4, 20.2).rotateY(Math.PI / 2), scrM, scr, .46, 11, 0, false); const scrL = new T.PointLight(0xb9c4ff, 0, 90, 1.5); scrL.position.set(-140, DY + 12, 86); scene.add(scrL);
  const screen = on => { scrM.map = on ? scrT : null; scrM.color.setScalar(on ? 1.3 : .02); scrM.needsUpdate = true; scrL.intensity = on ? 1.1 : 0; };
  slab(-161.5, -138.5, 69.5, 102.5, DY + 1.8, { lo: DY, snd: 'keys' }); slab(-168.6, -160.8, 69.5, 102.5, DY + 21, { lo: DY }); 
  { const g = group(room, -127, DY, 113); lathe([[0, .4], [3.6, .4], [4.1, 1], [4.3, 9.6], [4.05, 9.7], [3.8, 9], [3.6, 6.4], [0, 6.4]], M.glazeB, g, 0, 0, 0); mesh(new T.TorusGeometry(2.5, .55, 12, 32, Math.PI).rotateZ(-Math.PI / 2), M.glazeB, g, 4.1, 5, 0); mesh(new T.CircleGeometry(3.6, 40).rotateX(-Math.PI / 2), std('#9a6a45', { roughness: .1 }), g, 0, 7.6, 0, false); disc(-127, 113, 4.5, DY + 9.7, { lo: DY }); } // 喝剩的奶茶
  { const g = group(room, -181, DY, 58); Props.item('pencilcup', g).position.y = 3.7; // 笔都是躺着的模型：立起来，往杯口外歪一点
    ['pencil_new_a', 'pen_red', 'pencil_used', 'pen_blue', 'pencil_new_b'].forEach((k, i) => { const a = i * 1.256, q = Props.item(k, g), { lo, sz } = q.geometry.userData, t = .2, up = new T.Vector3(Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)); q.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), up); q.position.set(-Math.cos(a) * .6, .6, -Math.sin(a) * .6).addScaledVector(up, -lo[0]); }); disc(-181, 58, 4.2, DY + 16, { lo: DY }); }
  { const g = group(room, -170, DY, 27); g.rotation.y = Math.PI; Props.lamp(g); disc(-170, 26, 3.4, DY + 6, { lo: DY }); } // 夹在桌子短边上的折臂灯：肘在桌外，灯头伸回桌面上方。只有夹子挡路，灯臂不能爬
  [['#f2a7a0', 0, .12], ['#f6d96b', 1.4, -.2] /* 黄的在上面：踩上去粘走的就是这张 */].forEach(([c, y, r]) => { const b = box(7.6, 1.4, 7.6, std(c), room, -131, DY + .7 + y, 61, .08); b.rotation.y = r; }); turn(-131, 61, 3.8, 3.8, 0, DY + 2.8, { lo: DY, snd: 'paper' });
  { const p = mesh(new T.PlaneGeometry(21, 29.7).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: sign(420, 594, (g, w, h) => { g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c0d0'; g.lineWidth = 3; for (let y = 90; y < h - 40; y += 34) { g.beginPath(); g.moveTo(40, y); g.lineTo(w - 40 - (y * 7 % 90), y); g.stroke(); } g.fillStyle = '#5a4a60'; Lang.put(g, 'todo', 40, 60, 600, 34, 340); }), roughness: .9 }), room, -139, DY + .06, 126, false); p.rotation.y = .3; }
  plate(-128, DY, 134, 5);

  // ---------- 地上的书山、坚果袋、纸巾盒 ----------
  book(room, -12, 0, 98, 42, 3.6, 32, .05, '#8d5f3c'); book(room, -13, 3.6, 101, 35, 3.6, 25, -.08, '#e0a64a'); book(room, -11, 7.2, 103.5, 27, 3.6, 19, .1, '#41648f'); book(room, -12, 10.8, 105.6, 19, 3.6, 13.6, -.05, '#d4735c');
  /* 坚果袋：整间屋唯一咬得开的包装（规则见 game.js 的 chew）。三个样子：
     封着口 → 从封边那里一口口咬出洞，洞会留到第二晚 → 洞咬到身子能过那么大，就能钻进去，但塞满的脸过不去（见 game.js 的 plugged）；第二天折起来夹上，就再也打不开了。
     封着和敞着是两套碰撞：破开以后里面是能躲光的，只是踩着哗啦响。 */
  const nuts = { x: 5.4, z: 129 }, HOLE = 4.8; {
    const g = group(room, 24, 0, 129), nx = 84, na = 44, pg = new T.PlaneGeometry(1, 1, nx, na), p = pg.attributes.position, uB = { value: 0 }; g.rotation.y = 0;
    for (let j = 0; j <= na; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, a = j / na * TAU, x = -18 + u * 36, t = clamp((u - .58) / .4, 0, 1), e = clamp((.2 - u) / .17, 0, 1), sh = (1 - t * t * .96) * (1 - e * e * .985), cr = (Math.abs(Math.sin(a * 7 + x * .5) + Math.sin(a * 11 - x * .9)) - .8) * .42 * (.25 + sh) * (1 - e * .85), y = Math.sin(a) > 0 ? Math.sin(a) * 11 * sh + cr : Math.sin(a) * .5 * (1 - e * .8); p.setXYZ(i + j * (nx + 1), x, y + .55, Math.cos(a) * (10.5 + cr) * (1 + (t + e) * .06)); } pg.computeVertexNormals();
    const bm = new T.MeshStandardMaterial({ map: sign(1024, 1024, (q, w, h) => { q.fillStyle = '#6d9a8d'; q.fillRect(0, 0, w, h); q.fillStyle = '#c9cdd0'; { let r = 7; const R = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const y = (i + R() * .6) / 46 * h, x = 78 + (i % 3) * 58 + R() * 20; q.save(); q.translate(x, y); q.rotate(R() * 6.3); q.fillStyle = '#5f3b22'; q.beginPath(); q.ellipse(0, 0, 33, 13, 0, 0, TAU); q.fill(); q.fillStyle = i % 4 ? '#c07c42' : '#e0b070'; q.beginPath(); q.ellipse(-1, -1, 30, 11, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(80,45,20,.45)'; q.lineWidth = 1.6; for (const k of [-4, 0, 4]) { q.beginPath(); q.moveTo(-24, k * .7); q.quadraticCurveTo(0, k * 1.7, 24, k * .7); q.stroke(); } q.restore(); } } /* 封口这头印一圈坚果：仓鼠正对着的就是这一面，得一眼认出是零食 */
    for (const x of [0, w - 50]) { q.fillStyle = '#c9cdd0'; q.fillRect(x, 0, 50, h); q.fillStyle = '#a9afb3'; for (let i = 0; i < 6; i++) q.fillRect(x + 4 + i * 8, 0, 3, h); } /* 两头热压的封边 */ q.save(); q.translate(w * .4, h * .25); q.rotate(Math.PI); q.scale(1, -1); q.rotate(Math.PI / 2); /* 竖着拿、封口朝上时字是正的 */ q.fillStyle = '#f0e0bf'; q.beginPath(); q.ellipse(0, 0, 158, 185, 0, 0, TAU); q.fill(); q.fillStyle = '#8d5f3c'; q.textAlign = 'center'; Lang.put(q, 'nuts', 0, 40, 700, 122, 236); q.restore(); }), metalness: .12, roughness: .34, side: T.DoubleSide, emissive: col('#ffffff'), emissiveIntensity: .05 }); bm.emissiveMap = bm.map;
    bm.onBeforeCompile = s => { s.uniforms.uB = uB; s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;'); s.fragmentShader = 'varying vec3 vB;uniform float uB;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
if(gl_FrontFacing)diffuseColor.rgb=vec3(.42,.44,.46);float bd=length((vB-vec3(-18.,.8,0.))*vec3(1.,1.15,.92))+(vn(vB*vec3(.6,.6,.9))-.5)*3.4+(vn(vB*3.1)-.5)*1.3-uB;if(uB>0.&&bd<0.)discard;if(uB>0.)diffuseColor.rgb=mix(vec3(.86,.88,.88),diffuseColor.rgb,smoothstep(.12,.5,bd));`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(gl_FrontFacing)roughnessFactor=.85;'); /* 里面那层不反光：门缝的灯没有影子，会在袋子里亮出一条 */ }; bm.customProgramCacheKey = () => 'nutbag'; keepCol(bm);
    const bag = mesh(pg, bm, g);
    // 夹子：一条珊瑚色的封口夹，夹在咬破的那头；破边从夹子外面露出来一截
    const clip = group(g, -15.6, 0, 0); box(2.2, 1.5, 25, std('#e2705c', { roughness: .5 }), clip, 0, 3.4, 0, .5); box(2.2, 1.1, 25, std('#e2705c', { roughness: .5 }), clip, 0, .7, 0, .4); ball(1.5, std('#c9574a', { roughness: .5 }), clip, 0, 2.2, 12.6); clip.visible = false;
    const shut = [slab(7.5, 43, 118, 140, 10.8, { snd: 'foil' })], open = [slab(9, 15, 117.8, 124.4, 6, { snd: 'foil' }), slab(9, 15, 133.6, 140.2, 6, { snd: 'foil' }), slab(15, 34, 117.8, 120.2, 9), slab(15, 34, 137.8, 140.2, 9), slab(32, 43, 118, 140, 6), slab(17, 32, 118, 140, 11.6, { lo: 8.5 })], foil = [9, 34, 119, 139, -99, 'foil']; patches.push(foil);
    const up = new T.Matrix4().makeBasis(new T.Vector3(0, -1, 0), new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0)), tq = new T.Quaternion(), ax = new T.Vector3(0, 0, 1);
    let see = null, to = 0; // see：还没咬开时，从洞里看得见的那几颗
    Object.assign(nuts, {
      g, bag, clip,
      set(p, op, cl) { g.visible = true; to = uB.value = cl ? 0 : op ? HOLE : p ? 1.2 + p * (HOLE - 1.2) : 0; clip.visible = cl; shut.forEach(q => q.on = !op || cl); open.forEach(q => q.on = op && !cl); foil[4] = op && !cl ? 0 : -99; see = see || [['almond', 13, 128], ['peanut', 16, 131.5], ['almond', 17.5, 126.5], ['almond', 20, 129]].map(([k, x, z], i) => { const m = food(k, x, 1.6, z, false); m.rotation.y = i * 1.3; return m; }); see.forEach(m => m.visible = !op && !cl); },
      away() { g.visible = false; shut.concat(open).forEach(q => q.on = false); foil[4] = -99; see.forEach(m => m.visible = false); }, // 第一天还没有这袋东西
      bite(p) { to = 1.2 + p * (HOLE - 1.2); }, cut(on) { if (open[0].on) to = on ? 10.6 : HOLE; } /* 镜头在袋子外面、你在里面：把前半截剖开，不然全挡住了。平时洞就那么大 */, tick(dt) { uB.value = lerp(uB.value, to, Math.min(1, dt * 11)); },
      // 第二天早上她把袋子举到笼子前：借同一个袋子摆个位置，看完放回去。夹子朝上，印着字的一面朝笼子
      show(x, y, z, k) { g.position.set(x, y, z); g.quaternion.setFromRotationMatrix(up).premultiply(tq.setFromAxisAngle(ax, k)); }, back() { g.position.set(24, 0, 129); g.rotation.set(0, 0, 0); }
    });
  }
  /* 她在收拾行李（故事的倒计时）。箱子一天一个样：空的、装了衣服、合上；最后一晚搬到门口，旁边多一只铺好木屑的小提笼。
     仓鼠只看见箱子，以为她要丢下自己走了，这才急着囤粮、越狱；提笼一直到最后一晚才出现，误会才解开，所以前面几天绝不能让人先看见它。
     提笼的四面是透明的：从走廊往回看的那个结局里，要看得出它是空的。它放在门的右手边，那个镜头里不会被字挡住。 */
  const trip = (() => {
    const X0 = 37, Z0 = -105, /* 床头柜前面、牛仔裤后面，刚好塞得下的一块空地：从笼里越过纸箱就看得见。靠墙放会被垫料袋挡住 */ X1 = 169, Z1 = 127, shell = std('#c96f58', { roughness: .42 }), rim = std('#8e4437', { roughness: .5 }), dark = std('#3a3540', { roughness: .6 }), lin = Wear.fabric({ color: col('#e9d7bb') }, Wear.KN.knit), cloth = ['#6f93b4', '#f0e3cb', '#7f9f8a', '#d98f78', '#8a78b0', '#e6b35f'].map(c => Wear.fabric({ color: col(c) }, Wear.KN.knit));
    const open = group(room, X0, 0, Z0), full = group(open), shut = group(room), crate = group(room, 143, 0, 120), S = { open: [], shut: [], door: [] }; let fill;
    // 摊开：底下一半平放，另一半立着靠在墙上
    { const W = 42, D = 19, LH = 4.4, half = (g, H) => { box(W, .9, D, shell, g, 0, .5, 0, .4); [-1, 1].forEach(s => { box(W, H, 1, shell, g, 0, H / 2, s * (D / 2 - .5), .4); box(1, H, D, shell, g, s * (W / 2 - .5), H / 2, 0, .4); box(W + .5, .7, 1.3, rim, g, 0, H, s * (D / 2 - .5), .3); box(1.3, .7, D + .5, rim, g, s * (W / 2 - .5), H, 0, .3); }); box(W - 2.4, .5, D - 2.4, lin, g, 0, 1.2, 0, .2); };
      half(open, 6); const lidG = group(open, 0, 6.4, -D / 2 - LH - .3); lidG.rotation.x = 1.5; const l2 = group(lidG, 0, 0, -D / 2); half(l2, LH); [-1, 1].forEach(s => { const b = box(2, .4, D - 3, dark, l2, s * 9, 2, 0, .15); b.castShadow = false; });
      [[-13, -2, 13, 15, 0], [-13, -2, 12, 14, 1], [1, -3, 13, 13, 2], [1, -3, 12.4, 12.4, 3], [1, -3, 11.8, 12, 0], [14, -1, 11, 16, 4], [14, -1, 10.4, 15, 3]].reduce((h, [x, z, w, d, c]) => { const y = h[x] = (h[x] || 1.5) + 2.3; box(w, 2.3, d, cloth[c], full, x, y - 1.15, z, 1).rotation.y = Math.sin(y * 9 + x) * .05; return h; }, {}); [-2, 3.4].forEach(x => { const m = mesh(new T.SphereGeometry(2.3, 18, 12), cloth[0], full, x, 3.4, 5.8); m.scale.set(1, .8, 1.15); });
      S.open.push(slab(X0 - W / 2, X0 + W / 2, Z0 - D / 2, Z0 + D / 2, 6.4), slab(X0 - W / 2, X0 + W / 2, Z0 - D / 2 - LH - .8, Z0 - D / 2, 26)); }
    /* 毛衣的一只袖子搭在箱子外面，垂到牛仔裤上。箱子比仓鼠一次能爬的高一点，中间还隔着一条缝，没有它就进不去；
       有了它，顺着牛仔裤走就上来了（「安检没过」的入口，见 game.js 的 customs） */
    const slv = drape([[33, 5.6, -103], [33, 6.9, -98.5], [33, 7.1, -95.9], [33.1, 6.5, -92.6], [33.4, 6.7, -88.5], [34.2, 6.3, -84]], 8.6, [1, 0, .06], cloth[3], { amp: .34, fr: 7, th: .15 }), slvS = slab(28.8, 37.6, -96, -85, 6.6, { soft: true, on: false }); cloth[3].side = T.DoubleSide;
    // 合上，立着
    { const W = 20, D = 36, H = 50; box(W, H, D, shell, shut, 0, H / 2 + 3, 0, 3.4); box(1.2, H + .3, D + .3, rim, shut, 0, H / 2 + 3, 0, .6); for (let i = -2; i <= 2; i++) [-1, 1].forEach(s => box(.7, H - 11, 2.2, shell, shut, s * (W / 2 + .1), H / 2 + 3, i * 6, .35)); [-1, 1].forEach(a => [-1, 1].forEach(b => { const w = cyl(2, 2, 1.6, dark, shut, a * 7, 2, b * 13.5, 18); w.rotation.x = Math.PI / 2; })); box(2.4, 1.6, 13, dark, shut, 0, H + 5.6, 0, .7); [-1, 1].forEach(s => box(2, 2.6, 1.6, dark, shut, 0, H + 4, s * 5.6, .5));
      const tag = group(shut, W / 2 + .8, H - 6, 6); box(.3, 8, 5, std('#f3e6c8', { roughness: .8 }), tag, .3, -5, 0, .1); box(.3, 3, .5, dark, tag, .2, -.6, 0, .1);
      S.shut.push(slab(X0 - D / 2, X0 + D / 2, Z0 - W / 2, Z0 + W / 2, H + 3)); S.door.push(slab(X1 - W / 2, X1 + W / 2, Z1 - D / 2, Z1 + D / 2, H + 3)); }
    // 小提笼：开口朝着她走过来的那条路。底下铺的木屑和笼子里的是同一种
    { const W = 26, D = 19, H = 18, cr = std('#f1e4cb', { roughness: .5 }), gl = new T.MeshStandardMaterial({ color: col('#dff0ee'), transparent: true, opacity: .34, roughness: .08, depthWrite: false }); box(W, 1.2, D, cr, crate, 0, .6, 0, .5); box(W, 1.4, D, cr, crate, 0, H, 0, .6); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => box(1.3, H, 1.3, cr, crate, a * (W / 2 - .7), H / 2, b * (D / 2 - .7), .4));
      [-1, 1].forEach(s => { mesh(new T.PlaneGeometry(W - 2, H - 2), gl, crate, 0, H / 2, s * (D / 2 - .5), false).rotation.y = s < 0 ? Math.PI : 0; box(W, 2.6, .8, cr, crate, 0, 2, s * (D / 2 - .5), .3); }); mesh(new T.PlaneGeometry(D - 2, H - 2), gl, crate, W / 2 - .5, H / 2, 0, false).rotation.y = Math.PI / 2; const hd = mesh(new T.TorusGeometry(5, .7, 10, 26, Math.PI), std('#6d9a8d', { roughness: .5 }), crate, 0, H + .4, 0); hd.scale.y = .8;
      fill = () => { fill = null; const bd = new T.InstancedMesh(Litter.chip, World.M.curl, 620), o = new T.Object3D(); for (let i = 0; i < 620; i++) { o.position.set(rnd(-W / 2 + 2, W / 2 - 2), 1.2 + rnd(0, 1.7), rnd(-D / 2 + 1.8, D / 2 - 1.8)); o.rotation.set(rnd(-.5, .5), rnd(0, 6.3), rnd(-.5, .5)); o.scale.setScalar(rnd(.8, 1.25)); o.updateMatrix(); bd.setMatrixAt(i, o.matrix); } bd.castShadow = bd.receiveShadow = true; bd.frustumCulled = false; crate.add(bd); }; // 木屑的模型在 litter.js，比这里晚载入，所以等到用的那一晚再铺
      const { x, z } = crate.position; S.door.push(slab(x - W / 2, x + W / 2, z - D / 2, z + D / 2, 2, { soft: true }), slab(x - W / 2, x + W / 2, z - D / 2, z + D / 2, H + .7, { lo: H - .7 }), slab(x - W / 2, x + W / 2, z - D / 2, z - D / 2 + 1.2, H), slab(x - W / 2, x + W / 2, z + D / 2 - 1.2, z + D / 2, H), slab(x + W / 2 - 1.2, x + W / 2, z - D / 2, z + D / 2, H)); }
    const at = { on: 0, x: X0, z: Z0, crate: { x: 143, z: 120 } };
    /* 第 3 天傍晚，她把箱子拖到笼子前面，当着你的面收拾（见 game.js 的 evening）。衣服已经放得差不多了，最后两叠等她放进去才出现 */
    const tops = full.children.filter((_, i) => i === 4 || i === 6); at.near = (x, z, ry) => { at.set(2); open.position.set(x, 0, z); open.rotation.y = at.ry = ry; at.x = x; at.z = z; slv.visible = slvS.on = false; S.open.forEach(q => q.on = false); tops.forEach(m => m.visible = false); full.scale.y = 1.9; /* 隔着垫料只看得见箱沿以上：衣服叠厚一点，才看得出是满的 */ }; at.put = i => tops[i].visible = true; at.tops = tops; at.held = tops.map(m => { const q = new T.Mesh(m.geometry, m.material); q.scale.y = 1.9; q.castShadow = q.receiveShadow = true; q.visible = false; scene.add(q); return q; });
    at.set = n => { open.position.set(X0, 0, Z0); open.rotation.y = 0; full.scale.y = 1; tops.forEach(m => m.visible = true); if (at.food) at.food.visible = n === 4; at.on = n; open.visible = n === 1 || n === 2; full.visible = slv.visible = slvS.on = n === 2; shut.visible = n > 2; crate.visible = n === 4; if (n === 4) { fill?.(); shut.position.set(X1, 0, Z1); shut.rotation.y = 0; } else { shut.position.set(X0, 0, Z0); shut.rotation.y = Math.PI / 2; } at.x = n === 4 ? X1 : X0; at.z = n === 4 ? Z1 : Z0; S.open.forEach(q => q.on = open.visible); S.shut.forEach(q => q.on = n === 3); S.door.forEach(q => q.on = n === 4); }; at.set(0); return at;
  })();
  const TB = { x: 20, z: -140 }; { const g = group(room, TB.x, 0, TB.z); box(24, 9, 13, std('#e8b7a0', { roughness: .7 }), g, 0, 4.5, 0, .4); box(12, .1, 4, M.black, g, 0, 9, 0, .04); slab(TB.x - 12, TB.x + 12, TB.z - 6.5, TB.z + 6.5, 9, { snd: 'paper' }); }
  const tisM = std('#fffdf8', { roughness: 1, side: T.DoubleSide }), tisS = [0, 1, 2].map(i => { const m = drape([[TB.x + (i - 1) * 2, 9, TB.z], [TB.x + (i - 1) * 3, 13.6 - i, TB.z + 1.5], [TB.x + (i - 1) * 4, 11.2, TB.z + 7.1], [TB.x + (i - 1) * 4.5, 4.4 - i * .5, TB.z + 8.8]], 7, [1, 0, .1 * (i - 1)], tisM, { amp: .6, fr: 8 }); return m; });
  const tissue = n => tisS.forEach((m, i) => m.visible = i < n);

  // ---------- 漫画堆：一级一级通到大花盆 ----------
  const CM = new T.InstancedMesh(rbox(1, 1, 1, .04, 1), solid({ roughness: .55 }, 'if(abs(vON.y)<.6&&vON.x>-.6){float l=sin(vO.y*60.);K=vec3(.86,.78,.64)*mix(.8,1.04,smoothstep(-.3,.3,l));}'), 44), cc = ['#d4735c', '#6d9a8d', '#e0a64a', '#41648f', '#e8b7a0', '#7a6a9c', '#f0e0bf'].map(col); let ci = 0;
  [[-117, -45, 3], [-131, -46, 6], [-144.5, -44, 9], [-146, -29.5, 12], [-146.7, -15.5, 14]].forEach(([x, z, n], q) => { const r0 = rnd(-.06, .06); for (let i = 0; i < n; i++) { const j = i === n - 1 ? 0 : 1; o3.position.set(x + rnd(-.4, .4) * j, 1.5 * i + .75, z + rnd(-.4, .4) * j); o3.rotation.set(0, r0 + rnd(-.09, .09) * j + (i * 7 + q * 3) % 4 * Math.PI / 2 * (i % 3 ? 1 : 0), 0); o3.scale.set(13.2, 1.46, 13.2); o3.updateMatrix(); CM.setMatrixAt(ci, o3.matrix); CM.setColorAt(ci++, cc[(i * 3 + q * 2) % 7]); } turn(x, z, 6.5, 6.7, r0, n * 1.5, { snd: 'paper' }); }); CM.castShadow = CM.receiveShadow = true; CM.frustumCulled = false; room.add(CM); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1);

  // ---------- 床：毯子拖到地上，床面就是丘陵 ----------
  const quiltTop = raster(bed, { lo: 24, soft: true }), blM = solid({ color: col('#d98f78'), roughness: 1, side: T.DoubleSide }, `float s=147.4-vO.x-vO.y,z=vO.z+10.;vec2 g=vec2(z*1.05,s*1.25);float cx=abs(fract(g.x)-.5)*2.,v=abs(fract(g.y+cx*.55)-.5)*2.;float st=smoothstep(1.,.25,v)*smoothstep(1.,.55,cx);K=mix(K,vec3(.93,.86,.74),max(smoothstep(.1,-.1,abs(s-6.)-1.2),max(smoothstep(.1,-.1,abs(s-78.)-1.2),smoothstep(.1,-.1,abs(s-73.5)-.6))));K*=.62+.44*st;hgt=st*.16;`); // 粗针织，一针一针看得见
  { const fr = (x, y, d) => mesh(Sculpt.mesh(Array.from({ length: 22 }, (_, i) => { const z = -23.4 + i * 1.275, a = Math.sin(i * 5.1) * .7; return Sculpt.C([x, y, z], [x + d * (3 + Math.sin(i * 3.7) * .5), y - (y > 5 ? .5 : .25), z + a], .34, .24, '#fff', { k: .1 }); }), { s: .2, k: .1 }), solid({ color: col('#efe0c6'), roughness: 1 }, 'K*=.8+.24*vn(vO*vec3(1.,6.,6.));'), room); fr(54.8, .7, -1); fr(89.6, 58.2, 1); } // 两头的流苏
  drape([[90, 58, -10], [80, 57.4, -10], [70, 56.6, -10], [62.9, 53.6, -10], [60.6, 42, -10], [59.9, 14, -10], [59.4, 2.4, -10], [54.2, .7, -10]], 28, [0, 0, 1], blM, { amp: .7, fr: 11, th: .3 }); slab(61.6, 67.5, -23, 3, 54.4, { soft: true });
  const cush = Wear.pillow(15.5, 15.5, 5.4, Wear.fabric({ color: col('#dca04a') }, Wear.KN.knit.replace(/vO/g, 'vO.xzy')), { pipe: std('#f1e4cb', { roughness: 1 }), button: true, dent: (x, z) => 2.2 * Math.exp(-(x * x + z * z) / 26) }); room.add(cush); cush.position.set(97, 61.5, 20); cush.rotation.order = 'YXZ'; cush.rotation.y = -1.1; cush.rotation.x = .5; raster(cush, { lo: 52, soft: true }); // 踩着能弹，见 game.js 的 boing
  /* 《仓鼠饲养入门》。床头摊开的这本也是从床跳到床头柜的一级台阶；她手里举着的是同一本（magP）。
     翻开的两页只靠画就看得懂：从头顶上抓是错的，从旁边慢慢伸过来才对。便利贴按天数变多，最多七张。 */
  const TABS = [], el = (g, c, ...q) => { g.fillStyle = c; g.beginPath(); g.ellipse(...q, 0, 0, TAU); g.fill(); }, coverM = std('#e07a55', { roughness: .45 }); let magP, magL, magR; const ham = (g, x, y, k, sad) => { g.save(); g.translate(x, y); g.scale(k, k); [-1, 1].forEach(s => { el(g, '#a9683a', s * 81, -92, 32, 34); el(g, '#e9a79a', s * 81, -88, 18, 20); }); el(g, '#d2914f', 0, 0, 128, 108); el(g, '#6b4128', 0, -84, 13, 30); el(g, '#fff0da', 0, 50, 92, 56); [-1, 1].forEach(s => { el(g, '#ee9f8c', s * 87, 38, 19, 13); el(g, '#221a26', s * 51, -8, sad ? 21 : 17, sad ? 23 : 19); el(g, '#fff', s * 51 + 5, -15, 6, 6); }); el(g, '#d9776d', 0, 24, 11, 8); g.strokeStyle = '#8a5236'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); if (sad) g.arc(0, 54, 12, Math.PI * 1.1, Math.PI * 1.9); else { g.arc(-13, 36, 13, .1, Math.PI * .9); g.moveTo(26, 37); g.arc(13, 36, 13, .1, Math.PI * .9); } g.stroke(); g.restore(); };
  { const paw = (g, x, y, a, c = '#f0bd97') => { /* 一只手：朝下伸着，a 转多少 */ g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#8fb0cf'; g.fillRect(-27, -150, 54, 74); g.fillStyle = c; g.beginPath(); g.roundRect(-30, -80, 60, 62, 24); g.fill(); [-22, -7.5, 7.5, 22].forEach((q, i) => { g.beginPath(); g.roundRect(q - 7.5, -40, 14, 42 + (i % 3 ? 9 : 0), 7); g.fill(); }); g.beginPath(); g.roundRect(28, -62, 15, 38, 7); g.fill(); g.restore(); };
    const lines = (g, y, n) => { g.fillStyle = '#d8cbb0'; for (let i = 0; i < n; i++) g.fillRect(36, y + i * 17, i === n - 1 ? 120 : 208, 6); };
    const L = sign(280, 400, (g, w, h) => { g.fillStyle = '#fdf6e6'; g.fillRect(0, 0, w, h); ham(g, 140, 226, .62, true); paw(g, 140, 142, 0); g.strokeStyle = '#d9483b'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(206, 34); g.lineTo(250, 78); g.moveTo(250, 34); g.lineTo(206, 78); g.stroke(); lines(g, 326, 4); });
    const R = sign(280, 400, (g, w, h) => { g.fillStyle = '#fdf6e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbe3a4'; g.fillRect(20, 22, 176, 46); g.fillStyle = '#5b4632'; g.textAlign = 'center'; Lang.put(g, 'slow', 108, 54, 700, 27, 160); ham(g, 178, 232, .62); paw(g, 92, 236, -1.35); g.strokeStyle = '#5c9f63'; g.lineWidth = 14; g.beginPath(); g.arc(232, 52, 24, 0, TAU); g.stroke(); lines(g, 326, 4); });
    const front = sign(280, 400, (g, w, h) => { g.fillStyle = '#f6d9a0'; g.fillRect(0, 0, w, h); el(g, '#fbeccb', 140, 262, 128, 128); ham(g, 140, 262, .86); /* 封面这张大脸：她会举起来跟你对一对，得一眼看得出是同类 */ g.fillStyle = '#d4553f'; g.fillRect(0, 26, w, 74); g.fillStyle = '#fff6e4'; g.textAlign = 'center'; Lang.put(g, 'book', 140, 77, 700, 42, 256); }), back = World.tex(280, 400, (g, w, h) => { // 封底：雪地里的仓鼠，打了个叉。最后一晚“真的走了”会怎样，只在这儿交代，所以要一眼看得懂，不配字
      g.fillStyle = '#e07a55'; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.roundRect(16, 26, 248, 300, 20); g.clip(); g.fillStyle = '#7fa3cf'; g.fillRect(0, 0, w, h); [[16, 62, 96], [70, 44, 140], [106, 58, 82], [176, 40, 122], [212, 56, 100]].forEach(([x, q, y]) => { g.fillStyle = '#6488b8'; g.fillRect(x, y, q, 200); g.fillStyle = '#ffe7a3'; for (let i = 0; i < 6; i++) if ((i * 7 + x) % 3) g.fillRect(x + 9 + i % 2 * 20, y + 16 + (i / 2 | 0) * 24, 9, 11); }); el(g, '#f3f8ff', 60, 318, 190, 92); el(g, '#ffffff', 220, 330, 190, 96);
      ham(g, 140, 232, .74, true); el(g, '#ffffff', 140, 155, 52, 15); el(g, '#ffffff', 118, 149, 24, 13); el(g, '#ffffff', 40, 322, 90, 32); el(g, '#ffffff', 200, 326, 130, 34); /* 头顶积着雪，脚埋在雪里 */ for (let i = 0; i < 26; i++) el(g, '#ffffff', 24 + (i * 89) % 236, 36 + (i * 53) % 250, 3.4 + i % 3, 3.4 + i % 3);
      g.lineCap = 'round'; for (const [c, k] of [['#ffffff', 34], ['#d9382c', 21]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(188, 52); g.lineTo(240, 104); g.moveTo(240, 52); g.lineTo(188, 104); g.stroke(); } g.restore(); g.fillStyle = '#f3b197'; for (let i = 0; i < 3; i++) g.fillRect(26, 342 + i * 17, i === 2 ? 110 : 228, 7); });
    const pm = t => new T.MeshStandardMaterial({ map: t, roughness: .55 }), top = (w, d) => new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
    const m = group(room, 70, 49.2, -130); m.scale.setScalar(.94); m.rotation.set(0, 0, .13); m.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 1.42)); /* 朝着床放：她躺着看，你从床上走过来，字和画也是正的 */ box(28.4, .4, 20, coverM, m, 0, 0, 0, .15); [[-1, L], [1, R]].forEach(([q, t]) => { const h = group(m, 0, .2, 0); h.rotation.z = q * -.035; box(13.6, .8, 19, pageM, h, q * 6.9, .4, 0, .12); const c = mesh(top(13.4, 18.8), pm(t), h, q * 6.9, .82, 0, false); c.receiveShadow = true; }); raster(m, { lo: 45, snd: 'paper' });
    ['#f28f7a', '#7cc3b0', '#f7cf5f', '#9fb4e6', '#f28f7a', '#f7cf5f', '#7cc3b0'].forEach((c, i) => { const side = i < 4, t = box(side ? 3.4 : 1.7, .07, side ? 1.7 : 3.4, std(c, { roughness: .8 }), m, side ? 14 : 3.4 + (i - 4) * 3.3, .72 + i % 2 * .12, side ? -7 + i * 4.3 : -10, .02); t.visible = false; TABS.push(t); });
    magP = group(scene); [magL, magR] = [[-1, back], [1, front]].map(([q, t]) => { const h = group(magP); box(14.2, .4, 20, coverM, h, q * 7.1, -.2, 0, .12); box(13.5, .8, 19, pageM, h, q * 6.8, -.8, 0, .12); mesh(top(14, 19.8), pm(t), h, q * 7.1, .02, 0, false).receiveShadow = true; return h; }); magP.visible = false; }
  const tabs = n => TABS.forEach((t, i) => t.visible = i < n), fold = (a, k) => { if (a == null) a = lerp(magL.rotation.z, 1.5, k); magL.rotation.z = a; magR.rotation.z = -a; }; // 两半绕着书脊合拢
  /* 你偷了她的东西，第二天早上她拿给你看的两张纸（见 game.js 的 LOST）：
     rub：她照着你画像，画错了没有橡皮擦，只好越描越胖；lost：寻笔启事，笔没了，拿眉笔画的，所以又粗又棕。都不写字，四种语言都看得懂。
     给你看过以后就贴在笼子背后的玻璃上，画朝着里面，一直留到结局。 */
  const sheetP = group(scene), sheets = {}, stuck = {}; { let r = 7; const R = () => (r = r * 16807 % 2147483647) / 2147483647, J = k => (R() - .5) * k;
    const loop = (g, x, y, a, b, n, j) => { for (let i = 0; i < n; i++) { const o = R() * TAU, q = J(j), p = J(j); g.beginPath(); for (let s = 0; s <= 40; s++) { const w = o + s / 40 * (TAU + .5), k = 1 + Math.sin(w * 3 + i) * .012; g.lineTo(x + q + Math.cos(w) * (a + p) * k, y + p + Math.sin(w) * (b + q) * k); } g.stroke(); } };
    const art = { rub(g, w, h) { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; const x = w / 2, y = h * .57, K = (c, l) => { g.strokeStyle = c; g.lineWidth = l; };
        K('#8d8a90', 3); loop(g, x, y + 22, 92, 74, 2, 6); K('#77747c', 3.4); loop(g, x, y + 14, 132, 98, 3, 9); K('#4a4750', 5); loop(g, x, y + 8, 186, 122, 4, 13); /* 三圈：最里面那圈才是你 */
        K('#4a4750', 6); [-1, 1].forEach(s => { loop(g, x + s * 98, y - 112, 26, 26, 2, 4); loop(g, x + s * 100, y + 34, 46, 34, 2, 5); g.fillStyle = '#39363e'; g.beginPath(); g.ellipse(x + s * 44, y - 18, 10, 13, 0, 0, TAU); g.fill(); [-10, 4, 18].forEach((q, i) => { g.beginPath(); g.moveTo(x + s * 78, y + 14 + q * .7); g.lineTo(x + s * (150 + J(12)), y + 4 + q * 1.5); g.stroke(); }); }); /* 腮帮子又加了两个圈 */
        g.fillStyle = '#e79a92'; g.beginPath(); g.ellipse(x, y + 10, 9, 6, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(x - 11, y + 20, 11, .1, 3); g.moveTo(x + 22, y + 21); g.arc(x + 11, y + 20, 11, .1, 3); g.stroke(); [-1, 1].forEach(s => { g.beginPath(); g.arc(x + s * 34, y + 128, 13, 3.3, 6.1); g.stroke(); });
        K('#8d8a90', 4); for (let i = 0; i < 26; i++) { const q = x - 150 + i * 12 + J(6), z = y + 100 + J(26); g.beginPath(); g.moveTo(q, z); g.lineTo(q + 15, z - 20); g.stroke(); } },
      lost(g, w, h) { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; const S = (l, c, ...q) => { for (let i = 0; i < 3; i++) { g.strokeStyle = c; g.lineWidth = l * (1 - i * .16); g.globalAlpha = .62; g.beginPath(); q.forEach(([x, y], k) => k ? g.lineTo(x + J(4), y + J(4)) : g.moveTo(x + J(4), y + J(4))); g.stroke(); } g.globalAlpha = 1; }, c = '#6a4231';
        const P = (u, v) => [w * .39 + u * .83 - v * .56, h * .56 + -u * .56 - v * .83]; S(15, c, P(-150, 26), P(92, 26), P(150, 0), P(92, -26), P(-150, -26), P(-150, 26)); S(13, c, P(92, 26), P(92, -26)); S(13, c, P(-112, 26), P(-112, -26)); S(9, c, P(-100, 0), P(80, 0)); S(20, c, P(140, 0), P(150, 0)); /* 一支铅笔 */
        g.save(); g.translate(w * .81, h * .44); const Q = []; for (let i = 0; i <= 16; i++) { const a = -3.05 + i / 16 * 4.3; Q.push([Math.cos(a) * 46, -46 + Math.sin(a) * 50]); } S(21, c, ...Q, [4, 34], [2, 62]); S(27, c, [2, 104], [3, 106]); g.restore(); S(12, c, [26, 26], [w - 28, 22], [w - 24, h - 26], [24, h - 22], [26, 26]); } };
    const card = std('#c9a673', { roughness: .9 }), pin = std('#f7cf5f', { roughness: .8 }); box(27.4, .35, 20.6, card, sheetP, 0, -.25, 0, .3);
    for (const k in art) { const t = World.tex(560, 420, art[k]), pg = new T.PlaneGeometry(26, 19.5).rotateX(-Math.PI / 2), m = sheets[k] = mesh(pg, new T.MeshStandardMaterial({ map: t, roughness: .8 }), sheetP, 0, .02, 0, false); m.receiveShadow = true;
      const q = stuck[k] = group(room), v = mesh(new T.PlaneGeometry(26, 19.5), new T.MeshStandardMaterial({ map: t, roughness: .8 }), q, 0, 0, 0, false); v.receiveShadow = true; mesh(new T.PlaneGeometry(26, 19.5).rotateY(Math.PI), std('#f4efe2', { roughness: .9 }), q, 0, 0, -.05, false); [-1, 1].forEach(s => { const b = box(5, 1.7, .06, pin, q, s * 11.6, 9.2, .08, .02); b.rotation.z = s * -.7; }); q.visible = false; } sheetP.visible = false; }
  const sheet = k => { for (const n in sheets) sheets[n].visible = n === k; }, stick = l => { for (const k in stuck) stuck[k].visible = l.includes(k); };
  { const { x, z } = CAGE; [['rub', -8.6, 24.6, .05], ['lost', 5.4, 24, -.07]].forEach(([k, q, y, a]) => { stuck[k].position.set(x + q, y, z - 27.6); stuck[k].rotation.z = a; stuck[k].scale.setScalar(.5); }); }
  // 她手上的笔：尖朝 +z。brow 是眉笔，短一截、深棕色
  const nibP = group(scene), browP = group(scene); { const c = (r0, r1, l, m, p, z) => mesh(new T.CylinderGeometry(r0, r1, l, 14).rotateX(Math.PI / 2), m, p, 0, 0, z), w = std('#f1dcb4', { roughness: .8 }), y = std('#e6a53a', { roughness: .45 }), k = std('#2b2430', { roughness: .5 }); c(.44, .44, 14, y, nibP, -1.4); c(.1, .44, 1.7, w, nibP, 6.4); c(.02, .13, .5, k, nibP, 7.2); c(.46, .46, 1.3, std('#e08d8d', { roughness: .7 }), nibP, -9); c(.46, .46, 7, std('#4b2f2a', { roughness: .3 }), browP, 1); c(.47, .47, 1, std('#d9b46a', { roughness: .25, metalness: .6 }), browP, -2.6); c(.14, .42, 1.7, std('#6a4231', { roughness: .7 }), browP, 5.3); c(.5, .5, 3.4, std('#4b2f2a', { roughness: .3 }), browP, -4.8); nibP.visible = browP.visible = false; }
  // 她手里拿的：手机；泡面和筷子。平时藏着（见 game.js 的 daily）
  const camP = group(scene), ledM = new T.MeshBasicMaterial({ color: 0x8a8577, fog: false }), led = on => ledM.color.setScalar(on ? 9 : .5); { // 手机：背面朝 +z，对着你
    box(7.2, 14.6, .8, M.black, camP, 0, 0, 0, .35); box(3.3, 3.6, .3, std('#2c2c34', { roughness: .35 }), camP, 1.5, 5, .5, .14); const ln = std('#0c0e18', { roughness: .08 }), rg = std('#8d8f9c', { roughness: .3 }); [[.8, 5.7], [.8, 4.2]].forEach(([x, y]) => { const c = mesh(new T.CylinderGeometry(.66, .66, .3, 22).rotateX(Math.PI / 2), rg, camP, x, y, .74); mesh(new T.CylinderGeometry(.5, .5, .06, 22).rotateX(Math.PI / 2), ln, c, 0, 0, .16); }); mesh(new T.CylinderGeometry(.3, .3, .1, 14).rotateX(Math.PI / 2), ledM, camP, 2.3, 5, .68); camP.visible = false; led(0); }
  /* 你的粮袋：正面是你的脸，下面开一条透明的窗，看得见还剩多少。
     第 3 天傍晚她拿起来晃一晃，只剩一个底，看看你，又放到一边，没有装进箱子；最后一晚小提笼旁边那袋是新买的，满的。前后是同一个袋子，误会才解得开。 */
  const pouch = (to, lv) => { const g = group(to), W = 15, H = 21, D = 6.4, t = World.tex(360, 504, (c, w, h) => { let r = 11; const R = () => (r = r * 16807 % 2147483647) / 2147483647; c.fillStyle = '#e9b25a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d4654a'; c.fillRect(0, 0, w, 62); c.fillStyle = '#f7e2b4'; for (let i = 0; i < 5; i++) c.fillRect(0, 12 + i * 10, w, 2.5); el(c, '#f9e8c4', w / 2, 196, 132, 118); ham(c, w / 2, 200, .8);
      c.save(); c.beginPath(); c.roundRect(48, 330, w - 96, 146, 26); c.fillStyle = '#6f5a48'; c.fill(); c.clip(); const n = Math.round(lerp(26, 210, lv)), top = lerp(452, 336, lv); for (let i = 0; i < n; i++) { const x = 40 + R() * (w - 80), y = lerp(480, top, i / n) + R() * 10 - 5; c.save(); c.translate(x, y); c.rotate(R() * 6.3); if (i % 3) { c.fillStyle = '#2d2622'; c.beginPath(); c.ellipse(0, 0, 17, 8.5, 0, 0, TAU); c.fill(); c.strokeStyle = '#efe6d6'; c.lineWidth = 2.2; for (const k of [-3.4, 0, 3.4]) { c.beginPath(); c.moveTo(-13, k * .6); c.lineTo(13, k * .6); c.stroke(); } } else { c.fillStyle = i % 2 ? '#b98a4e' : '#7f9a5a'; c.beginPath(); c.roundRect(-13, -6.5, 26, 13, 6); c.fill(); } c.restore(); }
      c.restore(); c.strokeStyle = '#fff3d8'; c.lineWidth = 7; c.beginPath(); c.roundRect(48, 330, w - 96, 146, 26); c.stroke(); }), m = std('#ffffff', { roughness: .5, side: T.DoubleSide }), bk = std('#dda24c', { roughness: .5, side: T.DoubleSide }); m.map = t;
    [1, -1].forEach(s => { const G = new T.PlaneGeometry(1, 1, 18, 24), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2, v = p.getY(i) + .5, e = Math.sqrt(Math.max(0, 1 - a ** 4)), f = lerp(v < .22 ? 1 : lerp(1, .34, clamp((v - .22) / .2, 0, 1)), 1, lv), b = D / 2 * e * f * (1 - Math.pow(v, 2.4) * .98) * lerp(.72, 1, clamp(v * 9, 0, 1)) + Math.sin(a * 5 + v * 13) * .24 * (1 - lv) * e * clamp(v * 4, 0, 1); p.setXYZ(i, s * a * W / 2 * (1 - .05 * v), v * H, s * b); } G.computeVertexNormals(); mesh(G, s > 0 ? m : bk, g); }); return g; };
  const feedP = pouch(scene, .06); feedP.visible = false; const newFeed = trip.food = pouch(room, 1); newFeed.visible = false; newFeed.position.set(160.5, 0, 101.5); newFeed.rotation.set(-.12, Math.PI + .55, 0, 'YXZ'); /* 靠在大箱子跟前、小提笼右手边，不挡提笼的门 */
  const cupP = group(scene), stickP = group(scene); { const w = std('#f3efe4', { roughness: .5 }), r = std('#d4553f', { roughness: .5 }), s = std('#b98a5a', { roughness: .6 }), n = std('#f2dca4', { roughness: .6 }); mesh(new T.CylinderGeometry(4.9, 3.7, 9.6, 30), w, cupP, 0, 0, 0); mesh(new T.CylinderGeometry(4.62, 4.12, 3.6, 30, 1, true), r, cupP, 0, .6, 0); mesh(new T.TorusGeometry(4.9, .32, 8, 30).rotateX(Math.PI / 2), w, cupP, 0, 4.8, 0); mesh(new T.CylinderGeometry(4.5, 4.5, .1, 26), n, cupP, 0, 4.85, 0);
    [-1, 1].forEach(q => { const m = mesh(new T.CylinderGeometry(.32, .2, 16.5, 8).rotateX(-Math.PI / 2), s, stickP, q * .55, 0, 7.25); m.rotation.y = q * -.03; }); [-.7, 0, .7].forEach((q, i) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0, 1, 2, 3, 4].map(j => new T.Vector3(q + Math.sin(j * 2 + i) * .3, .4 - j * 1.5, 14 + Math.cos(j * 1.7 + i) * .35))), 12, .26, 6), n, stickP, 0, 0, 0)); cupP.visible = stickP.visible = false; }
  const tuckS = [raster(World.tuck, { lo: 50, soft: true }), disc(124, -126, 11.5, 90, { lo: 50 })], abed = on => tuckS.forEach(s => s.on = on); abed(false); // 她睡着时，胸口鼓起一座小山，头是绕不过去的
  // 床头柜（手机的桌面：她给你拍过照以后，就是你那张拍糊了的大脸）
  const NY = 47.6; disc(57, -143, 6, NY + 20, { lo: NY }); raster(clock, { lo: NY }); plate(53, NY, -131, 4.8);
  const ph = box(7.2, .8, 14.6, M.black, room, 41, NY + .45, -147, .35), shotC = World.tex(220, 460, (g, w, h) => { g.fillStyle = '#dfe6f2'; g.fillRect(0, 0, w, h); }), phM = new T.MeshBasicMaterial({ color: 0x050508, fog: false, map: shotC });
  let shotK; const shot = k => { if (k === shotK) return; shotK = k; if (!k) { const g = shotC.image.getContext('2d'); g.fillStyle = '#dfe6f2'; g.fillRect(0, 0, 220, 460); shotC.needsUpdate = true; return; } const c = Hamster.COATS[k] || Hamster.COATS.golden || Object.values(Hamster.COATS)[0], g = shotC.image.getContext('2d'), w = 220, h = 460, el = (q, ...a) => { g.fillStyle = q; g.beginPath(); g.ellipse(...a, 0, 0, TAU); g.fill(); }, hx = q => '#' + q.clone().convertLinearToSRGB().getHexString(); g.save(); g.fillStyle = '#e6d2a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#f3e4c1' : '#cfb685'; g.save(); g.translate(i * 71 % w, i * 137 % h); g.rotate(i); g.fillRect(-14, -4, 28, 8); g.restore(); }
    g.translate(150, 270); g.rotate(-.35); g.filter = 'blur(1.5px)'; [-1, 1].forEach(s => { el(hx(c.ear), s * 82, -108, 34, 36); el('#eab0a2', s * 82, -104, 19, 21); }); el(hx(c.back), 0, 0, 140, 124); el(hx(c.belly), 0, 62, 104, 70); el(hx(c.stripe), 0, -92, 13, 34); [-1, 1].forEach(s => { el('#1d1722', s * 52, -10, 19, 22); el('#fff', s * 52 + 6, -18, 7, 7); el('#f0a493', s * 96, 44, 21, 14); }); el('#d9776d', 0, 26, 13, 9); g.restore(); shotC.needsUpdate = true; }; ph.rotation.y = .25; mesh(new T.PlaneGeometry(6.6, 13.8).rotateX(-Math.PI / 2), phM, ph, 0, .42, 0, false); const phL = new T.PointLight(0xa9c4ff, 0, 110, 1.4); phL.position.set(41, NY + 9, -145); scene.add(phL); const phone = on => { phM.color.setRGB(on ? 1.4 : .003, on ? 1.6 : .003, on ? 1.9 : .005); phL.intensity = on ? 1.6 : 0; }, phoneDown = on => { ph.rotation.z = on ? Math.PI : 0; }; // 出过一次丑以后，她都把手机扣着放
  // 地上的小东西
{ const PEN = { roll: true, h: .4, m: .6, fr: [150, 20] }, pen = (kind, k, x, y, z, a, hl) => Loose.add(room, Props.item(k, room), /pencil/.test(k) ? '铅笔' : '圆珠笔', x, y, z, a, { ...PEN, kind, hl }), tie = (kind, c, x, y, z) => Loose.add(room, Fluff.scrunchie(c), '发圈', x, y, z, 0, { kind, roll: false, cloth: true, m: .5, h: .8, hl: 2.6, fr: [70, 70] });
    pen('pa', 'pencil_new_a', -44, 1, -58, .9, 9.5); pen('pb', 'pencil_new_b', 70, 0, 66, -.4, 8.4); pen('pc', 'pencil_used', -118, 0, 8, 1.2, 5.9); pen('pd', 'pen_blue', -134.3, DY, 123.3, .8, 7.8) /* 笔尖别碰到马克杯，一开始就插在里面的话谁也推不动 */; pen('pe', 'pen_red', -128, DY, 90, 1.9, 6.9); // 能推着滚、叼着拖，夜里横着塞进嘴里，见 loose.js
    Loose.add(room, Props.item('eraser', room), '橡皮', -127, DY, 74, .5, { kind: 'eraser', h: .52, hl: 2.1, fr: [110, 110] }); const ball = (k, name, x, y, z, r, o) => Loose.add(room, Props.part(k, k, room), name, x, y, z, 0, { ball: true, roll: true, h: r, hl: r, ...o });
    /* 核桃在笼子前面那块光地板上，一出门就碰得到，也有地方滚（地毯上滚不动）；玻璃珠在书桌边上，往外一碰就掉到地上，旁边没有椅子接着 */ ball('walnut', '核桃', -90, 0, -36, 2.7, { fr: [34, 34], m: 3, bounce: .15, balk: 0 /* 塞失败了几次，见 game.js 的 cram */ }).obj.material = keepCol(Props.M.walnut) /* 夜里和吃的一样留住颜色：看着像能塞，弹走了也找得到 */; ball('marble', '玻璃珠', -121, DY, 123, 1.3, { fr: [7, 7], bounce: .42, slick: true }); tie('tie', '#8a78b0', -20, 1, -58); tie('tie2', '#dd7a68', 76, 0, 112); } // 主人掉的头绳

  /* 玩具。玩法在 game.js 的“玩具”那一段
     - 发条小车：停在地毯和衣服堆之间，去书桌的路上一定会经过；前后都有一米多光地板能冲。屁股上的钥匙就是提示：能拧；后面的斗也是提示：能装。
     - 纸飞机：摆在离笼子最近的那个桌角，机头正对着笼子，不用解释也猜得到能飞去哪。
     - 便利贴：粘在背上的那一张，用完掉在地上也是它 */
  { const g = new T.Group(), red = keepCol(std('#d9563a', { roughness: .35 })), cream = std('#f3e3c2', { roughness: .45 }), dark = std('#26303a', { roughness: .15 }), tyre = std('#2b2830', { roughness: .8 }), brass = std('#e0b45c', { roughness: .3, metalness: .45 }), lamp = std('#fff1c9', { roughness: .3 });
    box(12, .5, 4.1, cream, g, 0, -.75, 0, .22); box(4.9, 1.75, 4.5, red, g, 3.5, -.1, 0, .6); box(2.9, 1.6, 3.8, dark, g, 2.55, 1.3, 0, .45); box(2.6, .45, 4, red, g, 2.45, 2.15, 0, .2); [-1, 1].forEach(s => { mesh(new T.SphereGeometry(.45, 12, 10), lamp, g, 5.9, .02, s * 1.45); box(6.7, 1.7, .34, red, g, -2.45, .1, s * 2.08, .12); });
    box(6.7, .3, 4.2, red, g, -2.45, -.45, 0, .1); box(.34, 1.7, 4.4, red, g, -5.75, .1, 0, .12); // 车斗：里面长 6.2、宽 3.8，正好横得下一块威化饼干
    const wheels = [], hub = std('#f3e3c2', { roughness: .4 }); for (const x of [-3.7, 3.7]) for (const s of [-1, 1]) { const w = group(g, x, -.95, s * 2.2); mesh(new T.CylinderGeometry(1.05, 1.05, .8, 20).rotateX(Math.PI / 2), tyre, w); mesh(new T.CylinderGeometry(.55, .55, .86, 14).rotateX(Math.PI / 2), hub, w); box(1.3, .18, .9, tyre, w, 0, 0, 0, .05); wheels.push(w); }
    const key = group(g, -5.9, .1, 0); mesh(new T.CylinderGeometry(.2, .2, 1.5, 10).rotateZ(Math.PI / 2), brass, key, -.6, 0, 0); [-1, 1].forEach(s => mesh(new T.TorusGeometry(.72, .22, 8, 18).rotateY(Math.PI / 2), brass, key, -1.4, s * .8, 0));
    Loose.add(room, g, '发条小车', -64, 0, 24, -1.35, { toy: 'car', car: true, slick: true, h: 2, hl: 6, wide: 4.6, m: 2.5, fr: [62, 700], wheels, key, bed: group(g) }); }
  const planeOn = (() => { const X0 = -122.5, Z0 = 40, t = World.tex(256, 256, (g, w, h) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9cfe0'; g.lineWidth = 2; for (let i = 12; i < h; i += 20) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } g.strokeStyle = '#e8a79c'; g.beginPath(); g.moveTo(34, 0); g.lineTo(34, h); g.stroke(); }), m = std('#ffffff', { roughness: .9, side: T.DoubleSide }); m.map = t;
    const N = [10.5, 1.9, 0], K = [-10.5, 0, 0], R = s => [-10.5, 2.3, s * 1.1], W = s => [-10.5, 3.1, s * 7.2], p = [], uv = [], tri = (...q) => q.forEach(v => { p.push(...v); uv.push(.5 + v[2] / 15, .5 + v[0] / 21); }); for (const s of [-1, 1]) { tri(N, K, R(s)); tri(N, R(s), W(s)); } // 中间一道折起来的脊，两边两片翅膀
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); const g = new T.Group(); mesh(geo, m, g);
    Loose.add(room, g, '纸飞机', X0, DY, Z0, Math.PI / 2, { toy: 'plane', still: true, slick: true, h: .05, hl: 10 }); const s = turn(X0, Z0, 1.6, 8, 0, DY + 2.2, { lo: DY, snd: 'paper' }); return on => { s.on = on; }; })(); // 停在桌上时踩得上去，飞走以后那里就空了
  const memo = (() => { const G = new T.PlaneGeometry(4.8, 4.8, 6, 6).rotateX(-Math.PI / 2), p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -.09 * p.getX(i) ** 2 - .07 * Math.max(0, p.getZ(i) + .6) ** 2); /* 顺着背弯下去：两边垂一点，屁股那头也垂一点 */ G.computeVertexNormals(); const m = keepCol(std('#ffffff', { roughness: .9, side: T.DoubleSide })); m.map = sign(256, 256, (g, w, h) => { g.fillStyle = '#f6d96b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(160,120,30,.16)'; g.fillRect(0, 0, w, 40); g.fillStyle = '#4a3a2c'; g.textAlign = 'center'; Lang.put(g, 'memo', w / 2, h * .62, 700, 70, w * .86); }); const q = mesh(G, m, scene); q.visible = false; q.userData.loose = true; return q; })();

  /* 车斗里的货：放了什么就看得见什么，一样一样码上去，哪儿低放哪儿。S.cargo 才是账本，这里只管画（录像回放时画的是那一刻的）。长的（笔）搭在最上面，从后面伸出去 */
  const truck = (() => {
    const q = Loose.toy('car'), X0 = -5.55, Z0 = -1.9, NX = 13, NZ = 8, C = .48, SZ = {}, bx = new T.Box3(), v = new T.Vector3(), at = []; let t = 9;
    const size = (k, m) => { if (!SZ[k]) { const r = m.rotation.y; m.rotation.y = 0; m.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(m.parent.matrixWorld).invert(); bx.setFromObject(m); /* 车可能正斜着，量东西自己的大小就好 */ const g = m.geometry; if (g) { g.computeBoundingBox(); g.boundingBox.getSize(v); if (k === 'berry') v.set(v.x, v.z, v.y); } else v.set(18, .8, .8); SZ[k] = [v.x, v.z, v.y]; m.rotation.y = r; } return SZ[k]; };
    function show(list) {
      while (q.bed.children.length) q.bed.remove(q.bed.children[0]); at.length = 0; const H = new Float32Array(NX * NZ);
      list.forEach((k, n) => { const m = food(k, 0, 0, 0, false, q.bed), [w, l, h] = size(k, m), long = Math.max(w, l) > 7; let b = null;
        for (const turn of l > 5 ? [1] : [n % 2, 1 - n % 2]) { const a = Math.min(NX, Math.ceil((turn ? l : w) * .86 / C)), c = Math.min(NZ, Math.ceil((turn ? w : l) * .86 / C)); for (let i = NX - a; i >= 0; i--) for (let j = 0; j <= NZ - c; j++) { let y = 0; for (let e = 0; e < a; e++) for (let f = 0; f < c; f++) y = Math.max(y, H[(i + e) * NZ + j + f]); if (!b || y < b.y - .05) b = { y, i, j, a, c, turn }; } }
        for (let e = 0; e < b.a; e++) for (let f = 0; f < b.c; f++) H[(b.i + e) * NZ + b.j + f] = b.y + h * .8; // 压实一点：真堆起来会互相嵌进去
        m.position.set(long ? .6 - l / 2 : X0 + (b.i + b.a / 2) * C, -.3 + b.y + rest(k), Z0 + (b.j + b.c / 2) * C); if (!Loose.of(k)) m.rotation.y = b.turn * Math.PI / 2 + Math.sin(n * 7.3) * .16; at.push([m, m.position.y]); });
      api.key = list.join(); api.top = H.reduce((a, y) => Math.max(a, y), 0); /* 货堆多高：仓鼠坐在上面 */ }
    const api = { key: '', top: 0, show, drop() { t = 0; }, tick(dt, v) { t += dt; at.forEach(([m, y], i) => { m.position.y = y + (i === at.length - 1 && t < .2 ? 3 * (1 - (t / .2) ** 2) : 0) + Math.abs(Math.sin(t * 31 + i * 2.1)) * Math.min(.28, v / 500); }); } }; return api;
  })();

  /* 泡面杯：她晚上吃完，倒扣在地上（白天没有，早上她收走了）。就是个完整的杯子，不开洞：开了洞一看就是玩具房子，她也不会信。
     比她手里端的那杯大一圈，不然仓鼠塞不下。原点在杯口中心，+x 朝前 */
  const noodle = (() => {
    const H = 10, R0 = 6.2, R1 = 4.8, wall = inn => new T.CylinderGeometry(R1 - inn, R0 - inn, H, 56, 1, true).translate(0, H / 2, 0);
    const g = new T.Group(), out = keepCol(std('#ffffff', { roughness: .55 })), edge = std('#f3efe4', { roughness: .5 }), dark = std('#b9a98c', { roughness: .9 });
    out.map = sign(1024, 256, (g, w, h) => { g.fillStyle = '#f3efe4'; g.fillRect(0, 0, w, h); g.fillStyle = '#d4553f'; g.fillRect(0, 58, w, 118); g.fillStyle = '#f0c65a'; g.fillRect(0, 48, w, 5); g.fillRect(0, 181, w, 5); g.fillStyle = '#fff6df'; g.textAlign = 'center'; for (const u of [.1, .43, .76]) { g.save(); g.translate(w * u, 117); g.rotate(Math.PI); /* 杯子是倒扣的，字也跟着倒过来 */ Lang.put(g, 'noodle', 0, 27, 800, 78, 300); g.restore(); } });
    mesh(wall(0), out, g); dark.side = T.DoubleSide; mesh(wall(.24), dark, g); mesh(new T.CircleGeometry(R1, 40).rotateX(-Math.PI / 2), edge, g, 0, H - .25, 0); mesh(new T.CircleGeometry(R1 - .1, 40).rotateX(Math.PI / 2), dark, g, 0, H - .5, 0); mesh(new T.TorusGeometry(R1, .2, 8, 44).rotateX(Math.PI / 2), edge, g, 0, H, 0);
    mesh(new T.TorusGeometry(R0 - .03, .24, 8, 56).rotateX(Math.PI / 2), edge, g, 0, .22, 0); // 杯沿卷起来的那一圈
    const q = Loose.add(room, g, '泡面杯', 6, 0, 60, 2.2, { toy: 'cup', still: true, slick: true, h: 0, hl: 5.8 }), s = disc(6, 60, R0 - .4, H, { snd: 'paper' }); // 正好在坚果袋和笼子中间，她的光每次都扫得到这片空地
    return { q, R: R0, solid(on) { s.on = on; s.cx = q.x; s.cz = q.z; s.x0 = q.x - s.r; s.x1 = q.x + s.r; s.z0 = q.z - s.r; s.z1 = q.z + s.r; }, show(on) { q.off = !on; g.visible = on; this.solid(on); } };
  })();

  // 饼干碟（信任高了以后才会出现）、压在天窗上的书（把她吓到以后才会出现）
  const dish = group(room, -34, 0, -72); lathe([[0, .3], [2.6, .3], [3.4, .5], [4.8, 1.2], [4.9, 1.05], [3.5, .1], [0, 0]], M.glazeB, dish, 0, 0, 0); dish.visible = false;
  const guard = group(lid, 11, .8, 0); { const m = std('#41648f', { roughness: .6 }); box(19, .4, 14, m, guard, 0, .2, 0, .15); box(19, .4, 14, m, guard, 0, 4, 0, .15); box(.5, 4.2, 14, m, guard, -9.3, 2.1, 0, .2); box(17.8, 3.4, 13, pageM, guard, .1, 2.1, 0, .1); } guard.visible = false;

  /* ---------- 水桶 + 书搭的台阶 ----------
     仓鼠跑丢了以后，主人都会用的那招：桶底放好吃的，外面搭一段台阶，掉进去就爬不出来。
     养过的人一眼就认得；没养过的只会觉得“这台阶搭得真方便”。所以不写任何提示。
     - 台阶每级 4.4，正好一步一级，走得比房间里哪儿都顺，这本身就是破绽。
     - 桶壁是硬的（抓不住），桶底垫了毛巾：摔不懵，也没声音。 */
  const pail = { x: -88, z: -13, on: false, g: group(room, -88, 0, -13), s: [] }; {
    const g = pail.g, put1 = (geo, mat, l) => { const im = new T.InstancedMesh(geo, mat, l.length); l.forEach(([p, r, k, c], i) => { o3.position.set(...p); o3.rotation.set(0, r, 0); o3.scale.set(...k); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); if (c) im.setColorAt(i, col(c)); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); return im; };
    const cov = [], tone = ['#a9705c', '#6f8f86', '#c79a5a', '#556f8f', '#b98d80', '#7d7393', '#8c9a72'], T1 = 4.4; let n = 0;
    for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) { // 第几级就摞几本
      const z = -45.6 + i * 10.2, r = Math.sin(n * 7.3) * (j === i ? .025 : .07), y = j * T1, w = 15.5 + Math.sin(n * 3.1) * .8, d = 10.9, c = tone[n++ % 7];
      cov.push([new T.Matrix4().makeRotationY(r).setPosition(0, y, z).multiply(Props.lie(w, T1, d)), c]);
      if (j === i) pail.s.push(turn(pail.x, pail.z + z, w / 2, d / 2, r, (i + 1) * T1, { snd: 'paper' }));
    }
    Props.books(g, cov); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1);
    lathe([[0, 0], [9, 0], [9.3, .35], [10.1, 20.4], [10.7, 20.9], [10.75, 21.9], [10.3, 22.1], [9.75, 21.7], [9.6, 20.6], [8.8, .9], [0, .9]], std('#9fbab8', { roughness: .42, emissive: col('#9fbab8'), emissiveIntensity: .07 /* 桶底也看得出是一圈光滑的壁 */ }), g, 0, 0, 0, 72);
    const wire = new T.CatmullRomCurve3([[10.9, 19.6, 0], [10, 14.6, 7.6], [5.2, 10.6, 12.6], [0, 9.6, 13.7], [-5.2, 10.6, 12.6], [-10, 14.6, 7.6], [-10.9, 19.6, 0]].map(q => new T.Vector3(...q))); mesh(new T.TubeGeometry(wire, 60, .2, 8), M.chrome, g); [-1, 1].forEach(q => ball(.62, std('#86a3a1', { roughness: .45 }), g, q * 10.5, 19.6, 0)); cyl(.62, .62, 6, std('#f1e6d3', { roughness: .6 }), g, 0, 9.7, 13.6, 20).rotation.z = Math.PI / 2;
    mesh(Sculpt.mesh([E([0, .2, 0], [9.1, 1.25, 9.1], '#fff')], { s: .42, extra: 1, disp: (x, y, z) => -.42 * Math.sin(x * .62 + Math.sin(z * .5) * 1.5) * Math.cos(z * .42 + x * .13) }), knit('#e3b09c', 7), g, 0, .8, 0);
    pail.s.push(disc(pail.x, pail.z, 10.5, 22, { r0: 9.1, snd: 'plate' }), disc(pail.x, pail.z, 9.1, 1.9, { snd: 'cloth' }));
    pail.show = on => { pail.on = g.visible = on; pail.s.forEach(q => q.on = on); }; pail.show(false);
  }

  // ---------- 主人盘腿坐着：散步时她就是一座山 ----------
  /* 腿上的地形要等她真的坐下来再量（settle）：裙子是一边垂一边晃的，开场时定格的那一份，两腿中间是空的，仓鼠会从裙子里穿过去；手也不在里面。
     肚子那一圈（BELLY）从布里挖掉，只留一根硬柱子：不挖的话肚子也算“抓得住的布”，可上面又没有路，仓鼠就会挂上去、滑下来，没完没了。 */
  const BELLY = 14, lap2 = [raster(World.person.freeze(World.person.POSE.cross(LAP)), { soft: true }), disc(-8, 28.5, BELLY, 40) /* 身子。要比裙子的腰口大一圈，不然会从腰口漏进裙子里 */], ARM = [.42, .68, .95], sitter = on => { lap2.forEach(s => s.on = on); if (typeof built !== 'undefined') { back.on = crown.on = on && built; } };
  for (let i = 0; i < 6; i++) lap2.push(disc(0, 0, 6, 38)); const rear = add({ x0: 0, x1: 0, z0: 0, z1: 0, top: 0, snd: 'cloth' }); lap2.push(rear); const back = add({ x0: 0, x1: 0, z0: 0, z1: 0, top: 0 }), crown = add({ x0: 0, x1: 0, z0: 0, z1: 0, top: 0 }); let built = false; sitter(false); // 两只胳膊：袖子垂得很低，从底下钻会整只埋进袖子里。沿着小臂各立三根柱子，绕到手前面再上来
  function settle() {
    const { wr, el } = World.person.J; [0, 1].forEach(i => ARM.forEach((u, k) => { const s = lap2[2 + i * 3 + k], x = lerp(wr[i].x, el[i].x, u), z = lerp(wr[i].z, el[i].z, u), r = 4 + 2.5 * u; Object.assign(s, { cx: x, cz: z, r, x0: x - r, x1: x + r, z0: z - r, z1: z + r }); }));
    const s = chart(World.person.shape()), { H, nx, x0, z0 } = s, nz = H.length / nx, h = H.slice();
    for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = i + j * nx; if (!h[k]) continue; let a = 0, n = 0; for (const d of [-nx - 1, -nx, -nx + 1, -1, 0, 1, nx - 1, nx, nx + 1]) if (h[k + d]) { a += h[k + d]; n++; } H[k] = Math.max(h[k] - .4, a / n); } // 褶子抹平一点，走上去才不会一颠一颠
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (Math.hypot(x0 + i + 8, z0 + j - 28.5) < BELLY + 1) H[i + j * nx] = Math.min(H[i + j * nx], 14);
    // 只有正面和两侧上得去。胯边和背后（z 过了 19）当一堵墙：那里裙子只露出窄窄一条，上面就是胳膊和背，爬上去也站不住，会一遍遍滑下来
    const B2 = H.slice(), cut = Math.round(19 - z0) * nx; H.fill(0, cut); B2.fill(0, 0, cut - nx); Object.assign(lap2[0], s, { soft: true, on: lap2[0].on }); Object.assign(rear, s, { H: built ? B2.map((y, k) => Math.abs(x0 + k % nx + 8) < 14 ? 0 : y) : B2, sheer: 40, soft: false, snd: 'cloth', on: lap2[0].on });
  }

  /* 从背后爬到她头顶。back 是背和披在背上的头发，从地面起都抓得住；crown 是肩膀以上（lo 是肩膀的高度：腿上那只要从她脸底下走过去）。
     正脸那边不给抓，不然会踩着她的脸上去。只量一次：你绕到背后以后她就坐着不动（见 game.js 的 onBack），形状不会再变，量一次要几十毫秒，不能每秒来 */
  function climbUp() {
    if (built) return; built = true; const s = chart(World.person.upper()), { H, nx, x0, z0 } = s, nz = H.length / nx, zc = Math.round(29 - z0);
    for (let n = 0; n < 2; n++) { const h = H.slice(); for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = i + j * nx; let a = 0, m = 0; for (const d of [-nx - 1, -nx, -nx + 1, -1, 0, 1, nx - 1, nx, nx + 1]) if (h[k + d] > 20) { a += h[k + d]; m++; } if (m > 4) H[k] = Math.max(h[k] - .5, a / m); } } // 发丝之间的缝补上、抹平
    const F = H.map(y => y > 44 ? y : 42), B = H.slice(); B.fill(0, 0, zc * nx); Object.assign(back, s, { H: B, soft: true, snd: 'cloth', on: lap2[0].on }); Object.assign(crown, s, { H: F, lo: 42, soft: true, snd: 'cloth', on: lap2[0].on });
    lap2[1].z1 = 29; // 身子那根柱子只挡前面，后面换成真的背
  }

  // ---------- 吃的 ----------
  const foodM = solid({ vertexColors: true, roughness: .62 }, 'float n=fbm(vO*2.4);K*=.8+.36*n;hgt=n*.07;'), berryM = solid({ vertexColors: true, roughness: .3 }, 'vec3 q=vec3(atan(vO.z,vO.x)*2.4,vO.y*2.6,0.);q.x+=step(1.,mod(q.y,2.))*.5;float d=length(fract(q.xy)-.5),r=step(K.g*2.,K.r),t=smoothstep(.42,.62,length(vO.xz));K=mix(K,vec3(.93,.72,.3),smoothstep(.16,.1,d)*r*t);hgt=-smoothstep(.3,.1,d)*.05*r*t;rgh=.55*(1.-r);');
  // 上下两面压着格子，四边只看得见一层层的夹心
  const waferM = solid({ vertexColors: true, roughness: .72 }, 'float n=fbm(vO*3.);vec2 q=abs(fract(vO.xz/vec2(.7,.66)+.5)-.5);float g=(1.-smoothstep(.05,.15,min(q.x,q.y)))*smoothstep(.9,.98,abs(vO.y));K*=.9+.2*n;K*=mix(vec3(1.),vec3(.8,.66,.48),g);hgt=n*.03-g*.09;');
  /* 瓜子苗：两片子叶，一片尖上还顶着没甩掉的瓜子壳——一眼就知道它是从哪来的。
     长着的时候原点在根上（才能被身子蹭弯），拔下来以后横躺着，原点在中间 */
  const sproutG = Sculpt.mesh([C([0, -.8, 0], [.12, 1.7, .05], .2, .17, '#e9ebc6', { k: .1 }), C([.12, 1.7, .05], [0, 3.5, 0], .17, .15, '#d3dfa0', { k: .1 }), E([.98, 3.98, 0], [1.2, .15, .6], '#86ad58', { rot: [0, 0, .42], k: .18 }), E([-.98, 3.9, 0], [1.2, .15, .6], '#93b863', { rot: [0, 0, -.36], k: .18 }), E([-.98, 3.98, 0], [.8, .1, .1], '#b4cf86', { rot: [0, 0, -.36], k: .1, ck: .12 }),
    E([1.86, 4.42, 0], [.82, .3, .5], '#2d252c', { rot: [0, 0, .42], k: .04, ck: .03 }), ...[-.24, .02, .27].map(z => C([1.3, 4.45 - Math.abs(z) * .1, z], [2.35, 4.9 - Math.abs(z) * .1, z * .7], .06, .05, '#e8dcc0', { k: .03, ck: .03 }))], { s: .1, k: .1 }), sproutM = solid({ vertexColors: true, roughness: .55 }, 'K*=.9+.18*vn(vO*vec3(3.,3.,9.));'), sproutL = sproutG.clone().translate(0, -2, 0).rotateZ(Math.PI / 2);
  const G = {
    sprout: [sproutL, sproutM, .55],
    peanut: [Sculpt.mesh([E([0, 0, -1], [.92, .86, 1.12], '#d8a662'), E([0, 0, 1], [.8, .76, 1], '#dcae6e', { k: .5 })], { s: .14, k: .7, disp: (x, y, z) => Math.sin(Math.atan2(y, x) * 9) * .035 + Math.sin(z * 7) * .03 }), foodM, .8],
    almond: [Sculpt.mesh([E([0, 0, .1], [.95, .55, 1.4], '#a4622f'), C([0, 0, -.9], [0, 0, -1.75], .5, .12, '#8a4d22', { k: .7 })], { s: .13, k: .5, disp: (x, y, z) => Math.sin(x * 11 + z) * .025 }), foodM, .5],
    // 威化饼干：三片烤得金黄的格子薄片，夹两层奶白的馅，一角被啃过。
    // 馅不能用深色：巧克力对仓鼠有毒，看成巧克力的话，"她给我留了块饼干"就成了投毒
    cookie: [Sculpt.mesh([...[-.8, 0, .8].map(y => X([0, y, 0], [1.75, .19, 3.3], .07, '#f2cd8e', { k: .05, ck: .03 })), ...[-.4, .4].map(y => X([0, y, 0], [1.63, .24, 3.18], .08, '#fffaea', { k: .05, ck: .03 })),
      ...[[1.9, .3, 3.3, .95], [.75, -.2, 3.75, .75], [2.1, -.1, 2.1, .62]].map(q => E(q.slice(0, 3), [q[3], 2, q[3]], '#fff', { sub: 1, k: .06 }))], { s: .12, k: .05 }), waferM, 1.05],
    // 外形来自 props.dat（见 bake/pack-simready.py），材质还是自己的。草莓的籽（berryM）只画在红的地方，尖上也不画：那里会挤成一圈条纹
    cheese: [Props.shape('cheese'), foodM, 1.06],
    berry: [Props.shape('berry'), berryM, .98],
// 面包虫干：一节一节的，晒得金黄，卷着身子。一份是两条
    worm: [Fluff.worms([[0, 0, 0, .3], [.35, .28, .5, 2.1]]), solid({ vertexColors: true, roughness: .42 }, 'float n=fbm(vO*5.);K*=.84+.3*n;hgt=n*.02;'), .34],
    // 饲料粮：压出来的草粉圆柱，断口毛糙，里面夹着碎草梗
    pellet: [(() => { const g = new T.CylinderGeometry(.62, .62, 1.9, 22, 8).rotateZ(Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = Math.abs(x) > .94 ? 1 : 0, r = Math.hypot(y, z), k = 1 - e * .07 * (r > .5 ? 1 : 0) + .025 * Math.sin(x * 9 + Math.atan2(z, y) * 3); p.setXYZ(i, x + e * Math.sign(x) * .09 * Math.sin(y * 9 + z * 7), y * k, z * k); } g.computeVertexNormals(); return g; })(), solid({ color: col('#a3895a'), roughness: .95 }, 'float n=fbm(vO*4.),f=vn(vO*vec3(5.,26.,26.)+n*3.);K*=.72+.5*n;K=mix(K,vec3(.36,.4,.17),smoothstep(.66,.8,f)*.7);K=mix(K,vec3(.72,.6,.36),smoothstep(.7,.84,vn(vO*vec3(9.,17.,17.)+7.))*.6);hgt=n*.07+f*.02;'), .6],
    tissue: [Sculpt.mesh([E([0, 0, 0], [1.6, 1.2, 1.5], '#ffffff'), E([.9, .5, .4], [1, .9, 1], '#ffffff', { k: .3 }), E([-.8, .4, -.6], [1, 1, .9], '#ffffff', { k: .3 })], { s: .16, k: .3, disp: (x, y, z) => Math.sin(x * 4 + Math.sin(z * 3) * 2) * Math.sin(y * 5 + z * 2) * .16 }), M.fluff, 1.1]
  };
  new Set(Object.values(G).map(g => g[1]).filter(m => m !== M.fluff)).forEach(keepCol);
  // 夜里看不清，但闻得到：吃的周围有一圈很淡的暖光
  const smellT = tex(64, 64, (g, w) => { const k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, 'rgba(255,205,130,1)'); k.addColorStop(.4, 'rgba(255,180,90,.3)'); k.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = k; g.fillRect(0, 0, w, w); });
  function food(kind, x, y, z, glow = true, p = scene) {
    if (Loose.of(kind)) { const q = Loose.out(kind), g = group(p, x, y, z); g.add(q.obj); q.obj.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.loose = true; return g; }
    let m; if (kind === 'seed') { m = mkSeed(x, y, z); p !== scene && p.add(m); } else { const [g, mat] = G[kind]; m = mesh(g, mat, p, x, y, z); m.rotation.y = rnd(0, TAU); if (kind === 'berry') m.rotation.set(1.3, 0, rnd(0, TAU)); }
    if (glow) { const s = new T.Sprite(new T.SpriteMaterial({ map: smellT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); s.scale.setScalar(kind === 'seed' ? 6 : 9); m.add(s); m.glow = s; } m.userData.loose = true; /* 随时会被捡走，影子不并进底图 */ return m;
  }
  const plant = m => { m.geometry = sproutG; m.rotation.set(0, rnd(0, TAU), 0); return m; }; // 横躺的苗 → 长在垫料里的苗
  const rest = k => k === 'seed' ? .5 : Loose.of(k)?.h ?? G[k][2];
  // 偷来的东西：在窝里，或者最后在小提笼里
  const hoardG = group(scene); function hoard(list, at) { while (hoardG.children.length) hoardG.remove(hoardG.children[0]); list.forEach((k, i) => { const [x, y, z, a] = Array.isArray(at) ? at[i % at.length] : at(k); food(k, x, y + rest(k), z, false, hoardG).rotation.y = a ?? i * 1.3 + .4; }); }
  // 窝里的粮堆：带回来什么，就看得见什么
  const pileG = group(cage); function pile(list) { while (pileG.children.length) pileG.remove(pileG.children[0]); const w = list.filter(k => k === 'cookie').slice(-10), zz = w.length ? -14.8 : -18.2; w.forEach((k, i) => { food(k, 18.7 + i % 2 * 7, CAGE.bed + .3 + rest(k) + (i >> 1) * 2.1, -18.3, false, pileG).rotation.y = 1.57 + Math.sin(i * 5) * .07; }); list.filter(k => k !== 'cookie').slice(-48).forEach((k, i) => { const c = i % 6, r = (i / 6 | 0) % 2, l = i / 12 | 0; const m = food(k, 17.6 + c * 2.35 + (l % 2) * 1.1 + rnd(-.2, .2), CAGE.bed + .3 + rest(k) + l * 1.75, zz + r * 2.4 + rnd(-.2, .2), false, pileG); m.rotation.y = rnd(0, TAU); }); }
  // 你分给她的吃的：她舍不得吃，在闹钟前面一颗挨一颗摆成一排：她每天醒来第一眼看见的地方。拿不回来，只是看得见
  const giftG = group(scene); function gifts(list) { while (giftG.children.length) giftG.remove(giftG.children[0]); list.slice(0, 10).forEach((k, i) => { const m = food(k, 36.4 + i % 5 * 2.5, 47.6 + rest(k), -126.3 - (i / 5 | 0) * 3, false, giftG); m.rotation.set(k === 'seed' ? 1.5 : 0, k === 'seed' ? 0 : 1.57, Math.sin(i * 7) * .12); }); }
  const heapG = group(scene); function heap(list, x, y, z) { while (heapG.children.length) heapG.remove(heapG.children[0]); heapG.position.set(x, y, z); const big = { cheese: 0, cookie: 1, berry: 2, almond: 3, peanut: 4 }, cap = [9, 6, 4, 2], R = [3.5, 2.5, 1.5, .6]; let l = 0, n = 0; list.filter(k => k === 'cookie').slice(0, 5).forEach((k, i) => { food(k, -.4, .5 + rest(k) + i * 2.1, -5.8, false, heapG).rotation.y = (i % 2 ? 1.57 : 0) + Math.sin(i * 5) * .16; }); [...list].filter(k => k !== 'tissue' && k !== 'cookie').sort((a, b) => (big[a] ?? 5) - (big[b] ?? 5)).slice(0, 21).forEach(k => { const a = n / cap[l] * TAU + l * .7 + .5; food(k, Math.cos(a) * R[l] * 1.15, .5 + rest(k) + l * 1.8, Math.sin(a) * R[l] * .6, false, heapG).rotation.y = a * 1.7; if (++n >= cap[l]) { l++; n = 0; } }); } // 大块垫底，堆成一座小山

  const bedAt = (x, z) => top(x, z, 80, 0);
  return { cush, memo, noodle, truck, planeOn, sheet, stick, stuck, petcam, cagecam, trip, nuts, pail, plant, hoard, dens, block, solids, top, wall, soft, peak, surface, food, rest, pile, gifts, led, shot, tabs, fold, props: { sh0: trip.held[0], sh1: trip.held[1], mag: magP, sheet: sheetP, nib: nibP, brow: browP, feed: feedP, cup: cupP, stick: stickP, cam: camP }, heap, phone, phoneDown, screen, tissue, TB, dish, guard, sitter, settle, climbUp, LAP, abed, bedAt };
})();
