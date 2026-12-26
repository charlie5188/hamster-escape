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
  function raster(objs, o = {}) { // 从上往下看，每 1 厘米记一个最高点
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
    return add({ x0, z0, x1: x0 + nx - 1.001, z1: z0 + nz - 1.001, nx, H, ...o, lo });
  }
  function topAt(s, x, z) {
    if (!s.on || x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) return NONE;
    if (s.H) { const a = x - s.x0, b = z - s.z0, i = a | 0, j = b | 0, u = a - i, v = b - j, k = i + j * s.nx, h = lerp(lerp(s.H[k], s.H[k + 1], u), lerp(s.H[k + s.nx], s.H[k + s.nx + 1], u), v); return h > s.lo + .3 ? h : NONE; }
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
    const g = group(p, x, y, z), m = std(c, { roughness: .65 }); g.rotation.y = rot; box(w, .4, d, m, g, 0, .2, 0, .15); box(w, .4, d, m, g, 0, h - .2, 0, .15); box(.5, h, d, m, g, -w / 2 + .25, h / 2, 0, .2); box(w - 1.2, h - .7, d - 1.1, pageM, g, .1, h / 2, 0, .1);
    g.updateWorldMatrix(true, false); const q = g.getWorldPosition(new T.Vector3()); turn(q.x, q.z, w / 2, d / 2, rot, q.y + h, { lo: q.y, snd: 'paper', ...o }); return g;
  }

  // ---------- 原有家具 ----------
  const TOPY = CAGE.top + 1.6, [cx, cz] = [CAGE.x, CAGE.z];
  slab(cx - 52, cx + 52, cz - 28, cz + 28, TOPY); raster(bag, { soft: true });
  slab(35, 65, -157, -125, 47.6, { lo: 0 }); [[74, -147], [184, -147], [74, 37], [184, 37]].forEach(([x, z]) => slab(x - 3.5, x + 3.5, z - 3.5, z + 3.5, 24)); [[-183, 31], [-121, 31], [-183, 141], [-121, 141]].forEach(([x, z]) => slab(x - 2.5, x + 2.5, z - 2.5, z + 2.5, 66));
  disc(-66, -68, 5.2, 15); slab(-188, -116, 26, 146, 74, { lo: 66 }); slab(-184, -124, 30, 142, 71, { lo: 58 }); [[-83.6, 78], [-110, 63.6], [-98, 104.4], [-124.4, 90]].forEach(([x, z]) => disc(x, z, 2.4, 42));
  slab(35, 65, 81.5, 85, 11.5); slab(35, 65, 99, 102.5, 11.5); slips.forEach(g => raster(g, { soft: true })); raster(pack, { soft: true }); raster(potM, {});
  const dirt = mesh(new T.CircleGeometry(12.2, 40).rotateX(-Math.PI / 2), solid({ color: col('#5a3d2a'), roughness: 1 }, 'float n=fbm(vO*1.6);K*=.6+.8*n;hgt=n*.5;'), World.pot, 0, 21.3, 0, false); dirt.receiveShadow = true;
  patches.push([-6 + 112 - 13, 112 + 19, 92 - 16, 92 + 16, 0, 'foil']);

  // ---------- 笼子 ↔ 地面：主人搭在笼边的毛巾，出门回家都走这里 ----------
  const towelM = solid({ color: col('#e9a08c'), roughness: 1, side: T.DoubleSide }, 'float w=vn(vO*8.);float s=smoothstep(.0,.25,sin(vO.y*1.25+1.))*step(vO.y,24.)*step(15.,vO.y);K=mix(K,vec3(.9,.82,.7),s);float ff=1.-smoothstep(.25,1.1,length(fwidth(vO*8.)));K*=.93+(w-.5)*.26*(.35+.65*ff);hgt=w*.05*ff;'); /* 远了绒圈比像素还小，花纹和凹凸要收掉，不然满屏噪点 */
  drape([[-72, 42.5, cz], [-62, 42.7, cz], [-57.6, 42.2, cz], [-56.6, 38, cz], [-56.4, 26, cz], [-56.2, 11, cz]], 21, [0, 0, 1], towelM, { amp: .45, fr: 11 }); slab(-58, -56, cz - 10, cz + 10, 42.3, { lo: 9, soft: true });

  // ---------- 纸箱：开口背对床，能躲手电 ----------
  { const g = group(room, -2, 0, -104), w = 28, h = 17, d = 22; [[0, h - .35, 0, w, .7, d], [0, .35, 0, w, .7, d], [0, h / 2, d / 2 - .35, w, h, .7], [0, h / 2, -d / 2 + .35, w, h, .7], [w / 2 - .35, h / 2, 0, .7, h, d]].forEach(([x, y, z, a, b, c]) => box(a, b, c, cardM, g, x, y, z, .15));
    [[-1, 1], [1, 1]].forEach(([s]) => { const f = box(10, h - 1, .5, cardM, g, -w / 2 - 4.2, h / 2, s * (d / 2 + 1.8), .12); f.rotation.y = s * .42; }); const t = box(9, .5, d - 1, cardM, g, -w / 2 - 3.4, h + 2.6, 0, .12); t.rotation.z = -.75;
    const lab = sign(256, 160, (q, W, H) => { q.fillStyle = '#f7efe0'; q.fillRect(0, 0, W, H); q.strokeStyle = '#d4553f'; q.lineWidth = 8; q.strokeRect(6, 6, W - 12, H - 12); q.fillStyle = '#d4553f'; q.textAlign = 'center'; Lang.put(q, 'fragile', W / 2, 106, 700, 74, 216); }); const lm = mesh(new T.PlaneGeometry(10, 6.2), new T.MeshStandardMaterial({ map: lab, roughness: .8 }), g, 3, 9, d / 2 + .06, false); lm.receiveShadow = true;
    slab(-16, 12, -115, -93, h, { lo: h - 1, snd: 'paper' }); slab(-16, 12, -94.2, -92.6, h); slab(-16, 12, -115.4, -113.8, h); slab(11, 12.6, -115, -93, h); }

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
  const DY = 74; book(room, -146, DY, 46, 34, 3.6, 26, .04, '#41648f'); book(room, -149, DY + 3.6, 43, 28, 3.6, 21, -.07, '#d4735c'); book(room, -152, DY + 7.2, 40, 21, 3.6, 16, .1, '#6d9a8d');
  const plate = (x, y, z, r = 6) => { lathe([[0, .3], [r * .55, .3], [r * .7, .5], [r, 1.2], [r * 1.02, 1.05], [r * .72, .1], [0, 0]], M.glaze, room, x, y, z); disc(x, z, r, y + .6, { lo: y, snd: 'plate' }); }; plate(-152, DY + 10.8, 40);
  const lap = group(room, -150, DY, 86), alu = std('#b9bec4', { roughness: .32, metalness: .7 }); box(23, 1.4, 33, alu, lap, 0, .7, 0, .5);
  const keyI = new T.InstancedMesh(rbox(1.75, .5, 1.95, .2), std('#2c2a33', { roughness: .6 }), 70), o3 = new T.Object3D(); let ki = 0; for (let a = 0; a < 5; a++) for (let b = 0; b < 14; b++) { o3.position.set(-7.6 + a * 2.2, 1.62, -15 + b * 2.31); o3.updateMatrix(); keyI.setMatrixAt(ki++, o3.matrix); } keyI.castShadow = keyI.receiveShadow = true; lap.add(keyI); box(6.6, .12, 11, std('#a4a9b0', { roughness: .3, metalness: .5 }), lap, 7.4, 1.42, 0, .05);
  const scr = group(lap, -11.6, 1.2, 0); scr.rotation.z = .3; box(.8, 22, 33, alu, scr, 0, 11, 0, .35); const scrM = new T.MeshBasicMaterial({ color: 0x0a0a10, fog: false }), scrT = sign(512, 320, (g, w, h) => { const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#6d7fc4'); k.addColorStop(1, '#e8a08c'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 92px system-ui'; g.textAlign = 'center'; g.fillText('02:14', w / 2, 150); Lang.put(g, 'password', w / 2, 232, 500, 30, 440); g.fillStyle = '#ffffff44'; g.fillRect(156, 250, 200, 34); });
  mesh(new T.PlaneGeometry(31.4, 20.2).rotateY(Math.PI / 2), scrM, scr, .46, 11, 0, false); const scrL = new T.PointLight(0xb9c4ff, 0, 90, 1.5); scrL.position.set(-140, DY + 12, 86); scene.add(scrL);
  const screen = on => { scrM.map = on ? scrT : null; scrM.color.setScalar(on ? 1.3 : .02); scrM.needsUpdate = true; scrL.intensity = on ? 1.1 : 0; };
  slab(-161.5, -138.5, 69.5, 102.5, DY + 1.8, { lo: DY, snd: 'keys' }); slab(-168.6, -160.8, 69.5, 102.5, DY + 21, { lo: DY }); 
  { const g = group(room, -127, DY, 113); lathe([[0, .4], [3.6, .4], [4.1, 1], [4.3, 9.6], [4.05, 9.7], [3.8, 9], [3.6, 6.4], [0, 6.4]], M.glazeB, g, 0, 0, 0); mesh(new T.TorusGeometry(2.5, .55, 12, 32, Math.PI).rotateZ(-Math.PI / 2), M.glazeB, g, 4.1, 5, 0); mesh(new T.CircleGeometry(3.6, 40).rotateX(-Math.PI / 2), std('#9a6a45', { roughness: .1 }), g, 0, 7.6, 0, false); disc(-127, 113, 4.5, DY + 9.7, { lo: DY }); } // 喝剩的奶茶
  { const g = group(room, -181, DY, 58); lathe([[0, .4], [3.8, .4], [4, 10], [3.6, 10], [3.5, 1], [0, 1]], M.terra, g, 0, 0, 0); ['#e0a64a', '#d4685a', '#41648f', '#6d9a8d', '#2c2a33'].forEach((c, i) => { const p = cyl(.38, .38, 16, std(c, { roughness: .5 }), g, Math.cos(i * 1.3) * 1.6, 9.4, Math.sin(i * 1.3) * 1.6, 8); p.rotation.set(Math.sin(i * 1.3) * .16, 0, -Math.cos(i * 1.3) * .16); }); disc(-181, 58, 4.2, DY + 16, { lo: DY }); }
  { const g = group(room, -177, DY, 134), m = std('#e0a64a', { roughness: .4 }); lathe([[0, 1.6], [5.4, 1.5], [6, .8], [6, 0], [0, 0]], m, g, 0, 0, 0); const a = cyl(.5, .5, 28, m, g, 3, 14.6, -3, 12); a.rotation.set(-.2, 0, -.2); const b = cyl(.5, .5, 24, m, g, 12.4, 32.4, -11, 12); b.rotation.set(-.5, 0, -.95); const hd = mesh(new T.CylinderGeometry(2.6, 6.4, 8, 36, 1, true), std('#e0a64a', { roughness: .4, side: T.DoubleSide }), g, 22, 35, -18); hd.rotation.set(-.25, 0, .5); disc(-177, 134, 6, DY + 1.6, { lo: DY }); disc(-175.6, 132.6, 1.1, DY + 28, { lo: DY }); }
  [['#f6d96b', 0, .12], ['#f2a7a0', 1.4, -.2]].forEach(([c, y, r]) => { const b = box(7.6, 1.4, 7.6, std(c), room, -131, DY + .7 + y, 61, .08); b.rotation.y = r; }); turn(-131, 61, 3.8, 3.8, 0, DY + 2.8, { lo: DY, snd: 'paper' });
  { const p = mesh(new T.PlaneGeometry(21, 29.7).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: sign(420, 594, (g, w, h) => { g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c0d0'; g.lineWidth = 3; for (let y = 90; y < h - 40; y += 34) { g.beginPath(); g.moveTo(40, y); g.lineTo(w - 40 - (y * 7 % 90), y); g.stroke(); } g.fillStyle = '#5a4a60'; Lang.put(g, 'todo', 40, 60, 600, 34, 340); }), roughness: .9 }), room, -139, DY + .06, 126, false); p.rotation.y = .3; const pen = cyl(.42, .3, 14, std('#41648f', { roughness: .3 }), room, -133, DY + .5, 122, 10); pen.rotation.set(Math.PI / 2, 0, .8); }
  plate(-128, DY, 134, 5);

  // ---------- 地上的书山、坚果袋、纸巾盒 ----------
  book(room, -12, 0, 98, 42, 3.6, 32, .05, '#8d5f3c'); book(room, -13, 3.6, 101, 35, 3.6, 25, -.08, '#e0a64a'); book(room, -11, 7.2, 103.5, 27, 3.6, 19, .1, '#41648f'); book(room, -12, 10.8, 105.6, 19, 3.6, 13.6, -.05, '#d4735c');
  /* 坚果袋：整间屋唯一咬得开的包装（规则见 game.js 的 chew）。三个样子：
     封着口 → 从封边那里一口口咬出洞，洞会留到第二晚 → 整个破开，能钻进去；第二天折起来夹上，就再也打不开了。
     封着和敞着是两套碰撞：破开以后里面是能躲光的，只是踩着哗啦响。 */
  const nuts = { x: 5.4, z: 129 }; {
    const g = group(room, 24, 0, 129), nx = 84, na = 44, pg = new T.PlaneGeometry(1, 1, nx, na), p = pg.attributes.position, uB = { value: 0 }; g.rotation.y = 0;
    for (let j = 0; j <= na; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, a = j / na * TAU, x = -18 + u * 36, t = clamp((u - .58) / .4, 0, 1), e = clamp((.2 - u) / .17, 0, 1), sh = (1 - t * t * .96) * (1 - e * e * .985), cr = (Math.abs(Math.sin(a * 7 + x * .5) + Math.sin(a * 11 - x * .9)) - .8) * .42 * (.25 + sh) * (1 - e * .85), y = Math.sin(a) > 0 ? Math.sin(a) * 11 * sh + cr : Math.sin(a) * .5 * (1 - e * .8); p.setXYZ(i + j * (nx + 1), x, y + .55, Math.cos(a) * (10.5 + cr) * (1 + (t + e) * .06)); } pg.computeVertexNormals();
    const bm = new T.MeshStandardMaterial({ map: sign(1024, 1024, (q, w, h) => { q.fillStyle = '#6d9a8d'; q.fillRect(0, 0, w, h); q.fillStyle = '#c9cdd0'; { let r = 7; const R = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const y = (i + R() * .6) / 46 * h, x = 78 + (i % 3) * 58 + R() * 20; q.save(); q.translate(x, y); q.rotate(R() * 6.3); q.fillStyle = '#5f3b22'; q.beginPath(); q.ellipse(0, 0, 33, 13, 0, 0, TAU); q.fill(); q.fillStyle = i % 4 ? '#c07c42' : '#e0b070'; q.beginPath(); q.ellipse(-1, -1, 30, 11, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(80,45,20,.45)'; q.lineWidth = 1.6; for (const k of [-4, 0, 4]) { q.beginPath(); q.moveTo(-24, k * .7); q.quadraticCurveTo(0, k * 1.7, 24, k * .7); q.stroke(); } q.restore(); } } /* 封口这头印一圈坚果：仓鼠正对着的就是这一面，得一眼认出是零食 */
    for (const x of [0, w - 50]) { q.fillStyle = '#c9cdd0'; q.fillRect(x, 0, 50, h); q.fillStyle = '#a9afb3'; for (let i = 0; i < 6; i++) q.fillRect(x + 4 + i * 8, 0, 3, h); } /* 两头热压的封边 */ q.save(); q.translate(w * .4, h * .25); q.rotate(Math.PI); q.scale(1, -1); q.rotate(Math.PI / 2); /* 竖着拿、封口朝上时字是正的 */ q.fillStyle = '#f0e0bf'; q.beginPath(); q.ellipse(0, 0, 158, 185, 0, 0, TAU); q.fill(); q.fillStyle = '#8d5f3c'; q.textAlign = 'center'; Lang.put(q, 'nuts', 0, 40, 700, 122, 236); q.restore(); }), metalness: .12, roughness: .34, side: T.DoubleSide, emissive: col('#ffffff'), emissiveIntensity: .05 }); bm.emissiveMap = bm.map;
    bm.onBeforeCompile = s => { s.uniforms.uB = uB; s.vertexShader = 'varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;'); s.fragmentShader = 'varying vec3 vB;uniform float uB;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
if(gl_FrontFacing)diffuseColor.rgb=vec3(.42,.44,.46);float bd=length((vB-vec3(-18.,.8,0.))*vec3(1.,1.15,.92))+(vn(vB*vec3(.6,.6,.9))-.5)*3.4+(vn(vB*3.1)-.5)*1.3-uB;if(uB>0.&&bd<0.)discard;if(uB>0.)diffuseColor.rgb=mix(vec3(.86,.88,.88),diffuseColor.rgb,smoothstep(.12,.5,bd));`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(gl_FrontFacing)roughnessFactor=.85;'); /* 里面那层不反光：门缝的灯没有影子，会在袋子里亮出一条 */ }; bm.customProgramCacheKey = () => 'nutbag'; keepCol(bm);
    const bag = mesh(pg, bm, g);
    // 夹子：一条珊瑚色的封口夹，夹在咬破的那头；破边从夹子外面露出来一截
    const clip = group(g, -15.6, 0, 0); box(2.2, 1.5, 25, std('#e2705c', { roughness: .5 }), clip, 0, 3.4, 0, .5); box(2.2, 1.1, 25, std('#e2705c', { roughness: .5 }), clip, 0, .7, 0, .4); ball(1.5, std('#c9574a', { roughness: .5 }), clip, 0, 2.2, 12.6); clip.visible = false;
    const shut = [slab(7.5, 43, 118, 140, 10.8, { snd: 'foil' })], open = [slab(15, 34, 117.8, 120.2, 9), slab(15, 34, 137.8, 140.2, 9), slab(32, 43, 118, 140, 6), slab(17, 32, 118, 140, 11.6, { lo: 8.5 })], foil = [13, 34, 119, 139, -99, 'foil']; patches.push(foil);
    const up = new T.Matrix4().makeBasis(new T.Vector3(0, -1, 0), new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0)), tq = new T.Quaternion(), ax = new T.Vector3(0, 0, 1);
    let see = null, to = 0; // see：还没咬开时，从洞里看得见的那几颗
    Object.assign(nuts, {
      g, bag, clip,
      set(p, op, cl) { to = uB.value = cl ? 0 : op ? 10.6 : p ? 1.2 + p * 5 : 0; clip.visible = cl; shut.forEach(q => q.on = !op || cl); open.forEach(q => q.on = op && !cl); foil[4] = op && !cl ? 0 : -99; see = see || [['almond', 13, 128], ['peanut', 16, 131.5], ['almond', 17.5, 126.5], ['almond', 20, 129]].map(([k, x, z], i) => { const m = food(k, x, 1.6, z, false); m.rotation.y = i * 1.3; return m; }); see.forEach(m => m.visible = !op && !cl); },
      bite(p) { to = 1.2 + p * 5; }, tick(dt) { uB.value = lerp(uB.value, to, Math.min(1, dt * 11)); },
      // 第二天早上她把袋子举到笼子前：借同一个袋子摆个位置，看完放回去。夹子朝上，印着字的一面朝笼子
      show(x, y, z, k) { g.position.set(x, y, z); g.quaternion.setFromRotationMatrix(up).premultiply(tq.setFromAxisAngle(ax, k)); }, back() { g.position.set(24, 0, 129); g.rotation.set(0, 0, 0); }
    });
  }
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
  const cush = Wear.pillow(15.5, 15.5, 5.4, Wear.fabric({ color: col('#dca04a') }, Wear.KN.knit.replace(/vO/g, 'vO.xzy')), { pipe: std('#f1e4cb', { roughness: 1 }), button: true, dent: (x, z) => 2.2 * Math.exp(-(x * x + z * z) / 26) }); room.add(cush); cush.position.set(97, 61.5, 20); cush.rotation.order = 'YXZ'; cush.rotation.y = -1.1; cush.rotation.x = .5; raster(cush, { lo: 52, soft: true });
  /* 《仓鼠饲养入门》。床头摊开的这本也是从床跳到床头柜的一级台阶；她手里举着的是同一本（magP）。
     翻开的两页只靠画就看得懂：从头顶上抓是错的，从旁边慢慢伸过来才对。便利贴按天数变多，最多七张。 */
  const TABS = [], el = (g, c, ...q) => { g.fillStyle = c; g.beginPath(); g.ellipse(...q, 0, 0, TAU); g.fill(); }, coverM = std('#e07a55', { roughness: .45 }); let magP, magL, magR; const ham = (g, x, y, k, sad) => { g.save(); g.translate(x, y); g.scale(k, k); [-1, 1].forEach(s => { el(g, '#a9683a', s * 81, -92, 32, 34); el(g, '#e9a79a', s * 81, -88, 18, 20); }); el(g, '#d2914f', 0, 0, 128, 108); el(g, '#6b4128', 0, -84, 13, 30); el(g, '#fff0da', 0, 50, 92, 56); [-1, 1].forEach(s => { el(g, '#ee9f8c', s * 87, 38, 19, 13); el(g, '#221a26', s * 51, -8, sad ? 21 : 17, sad ? 23 : 19); el(g, '#fff', s * 51 + 5, -15, 6, 6); }); el(g, '#d9776d', 0, 24, 11, 8); g.strokeStyle = '#8a5236'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); if (sad) g.arc(0, 54, 12, Math.PI * 1.1, Math.PI * 1.9); else { g.arc(-13, 36, 13, .1, Math.PI * .9); g.moveTo(26, 37); g.arc(13, 36, 13, .1, Math.PI * .9); } g.stroke(); g.restore(); };
  { const paw = (g, x, y, a, c = '#f0bd97') => { /* 一只手：朝下伸着，a 转多少 */ g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#8fb0cf'; g.fillRect(-27, -150, 54, 74); g.fillStyle = c; g.beginPath(); g.roundRect(-30, -80, 60, 62, 24); g.fill(); [-22, -7.5, 7.5, 22].forEach((q, i) => { g.beginPath(); g.roundRect(q - 7.5, -40, 14, 42 + (i % 3 ? 9 : 0), 7); g.fill(); }); g.beginPath(); g.roundRect(28, -62, 15, 38, 7); g.fill(); g.restore(); };
    const lines = (g, y, n) => { g.fillStyle = '#d8cbb0'; for (let i = 0; i < n; i++) g.fillRect(36, y + i * 17, i === n - 1 ? 120 : 208, 6); };
    const L = sign(280, 400, (g, w, h) => { g.fillStyle = '#fdf6e6'; g.fillRect(0, 0, w, h); ham(g, 140, 226, .62, true); paw(g, 140, 142, 0); g.strokeStyle = '#d9483b'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(206, 34); g.lineTo(250, 78); g.moveTo(250, 34); g.lineTo(206, 78); g.stroke(); lines(g, 326, 4); });
    const R = sign(280, 400, (g, w, h) => { g.fillStyle = '#fdf6e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbe3a4'; g.fillRect(20, 22, 176, 46); g.fillStyle = '#5b4632'; g.textAlign = 'center'; Lang.put(g, 'slow', 108, 54, 700, 27, 160); ham(g, 178, 232, .62); paw(g, 92, 236, -1.35); g.strokeStyle = '#5c9f63'; g.lineWidth = 14; g.beginPath(); g.arc(232, 52, 24, 0, TAU); g.stroke(); lines(g, 326, 4); });
    const front = sign(280, 400, (g, w, h) => { g.fillStyle = '#f6d9a0'; g.fillRect(0, 0, w, h); el(g, '#fbeccb', 140, 262, 128, 128); ham(g, 140, 262, .86); /* 封面这张大脸：她会举起来跟你对一对，得一眼看得出是同类 */ g.fillStyle = '#d4553f'; g.fillRect(0, 26, w, 74); g.fillStyle = '#fff6e4'; g.textAlign = 'center'; Lang.put(g, 'book', 140, 77, 700, 42, 256); }), back = World.tex(280, 400, (g, w, h) => { g.fillStyle = '#e07a55'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) el(g, '#eda07f', 46 + i % 3 * 94, 56 + (i / 3 | 0) * 96, 11, 17); });
    const pm = t => new T.MeshStandardMaterial({ map: t, roughness: .55 }), top = (w, d) => new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
    const m = group(room, 70, 49.2, -130); m.scale.setScalar(.94); m.rotation.set(0, 0, .13); m.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 1.42)); /* 朝着床放：她躺着看，你从床上走过来，字和画也是正的 */ box(28.4, .4, 20, coverM, m, 0, 0, 0, .15); [[-1, L], [1, R]].forEach(([q, t]) => { const h = group(m, 0, .2, 0); h.rotation.z = q * -.035; box(13.6, .8, 19, pageM, h, q * 6.9, .4, 0, .12); const c = mesh(top(13.4, 18.8), pm(t), h, q * 6.9, .82, 0, false); c.receiveShadow = true; }); raster(m, { lo: 45, snd: 'paper' });
    ['#f28f7a', '#7cc3b0', '#f7cf5f', '#9fb4e6', '#f28f7a', '#f7cf5f', '#7cc3b0'].forEach((c, i) => { const side = i < 4, t = box(side ? 3.4 : 1.7, .07, side ? 1.7 : 3.4, std(c, { roughness: .8 }), m, side ? 14 : 3.4 + (i - 4) * 3.3, .72 + i % 2 * .12, side ? -7 + i * 4.3 : -10, .02); t.visible = false; TABS.push(t); });
    magP = group(scene); [magL, magR] = [[-1, back], [1, front]].map(([q, t]) => { const h = group(magP); box(14.2, .4, 20, coverM, h, q * 7.1, -.2, 0, .12); box(13.5, .8, 19, pageM, h, q * 6.8, -.8, 0, .12); mesh(top(14, 19.8), pm(t), h, q * 7.1, .02, 0, false).receiveShadow = true; return h; }); magP.visible = false; }
  const tabs = n => TABS.forEach((t, i) => t.visible = i < n), fold = (a, k) => { if (a == null) a = lerp(magL.rotation.z, 1.5, k); magL.rotation.z = a; magR.rotation.z = -a; }; // 两半绕着书脊合拢
  // 她手里拿的：手机；泡面和筷子。平时藏着（见 game.js 的 daily）
  const camP = group(scene), ledM = new T.MeshBasicMaterial({ color: 0x8a8577, fog: false }), led = on => ledM.color.setScalar(on ? 9 : .5); { // 手机：背面朝 +z，对着你
    box(7.2, 14.6, .8, M.black, camP, 0, 0, 0, .35); box(3.3, 3.6, .3, std('#2c2c34', { roughness: .35 }), camP, 1.5, 5, .5, .14); const ln = std('#0c0e18', { roughness: .08 }), rg = std('#8d8f9c', { roughness: .3 }); [[.8, 5.7], [.8, 4.2]].forEach(([x, y]) => { const c = mesh(new T.CylinderGeometry(.66, .66, .3, 22).rotateX(Math.PI / 2), rg, camP, x, y, .74); mesh(new T.CylinderGeometry(.5, .5, .06, 22).rotateX(Math.PI / 2), ln, c, 0, 0, .16); }); mesh(new T.CylinderGeometry(.3, .3, .1, 14).rotateX(Math.PI / 2), ledM, camP, 2.3, 5, .68); camP.visible = false; led(0); }
  const cupP = group(scene), stickP = group(scene); { const w = std('#f3efe4', { roughness: .5 }), r = std('#d4553f', { roughness: .5 }), s = std('#b98a5a', { roughness: .6 }), n = std('#f2dca4', { roughness: .6 }); mesh(new T.CylinderGeometry(4.9, 3.7, 9.6, 30), w, cupP, 0, 0, 0); mesh(new T.CylinderGeometry(4.62, 4.12, 3.6, 30, 1, true), r, cupP, 0, .6, 0); mesh(new T.TorusGeometry(4.9, .32, 8, 30).rotateX(Math.PI / 2), w, cupP, 0, 4.8, 0); mesh(new T.CylinderGeometry(4.5, 4.5, .1, 26), n, cupP, 0, 4.85, 0);
    [-1, 1].forEach(q => { const m = mesh(new T.CylinderGeometry(.32, .2, 16.5, 8).rotateX(-Math.PI / 2), s, stickP, q * .55, 0, 7.25); m.rotation.y = q * -.03; }); [-.7, 0, .7].forEach((q, i) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0, 1, 2, 3, 4].map(j => new T.Vector3(q + Math.sin(j * 2 + i) * .3, .4 - j * 1.5, 14 + Math.cos(j * 1.7 + i) * .35))), 12, .26, 6), n, stickP, 0, 0, 0)); cupP.visible = stickP.visible = false; }
  const tuckS = [raster(World.tuck, { lo: 50, soft: true }), disc(124, -126, 11.5, 90, { lo: 50 })], abed = on => tuckS.forEach(s => s.on = on); abed(false); // 她睡着时，胸口鼓起一座小山，头是绕不过去的
  // 床头柜（手机的桌面：她给你拍过照以后，就是你那张拍糊了的大脸）
  const NY = 47.6; disc(57, -143, 6, NY + 20, { lo: NY }); raster(clock, { lo: NY }); plate(53, NY, -131, 4.8);
  const ph = box(7.2, .8, 14.6, M.black, room, 41, NY + .45, -147, .35), shotC = World.tex(220, 460, (g, w, h) => { g.fillStyle = '#dfe6f2'; g.fillRect(0, 0, w, h); }), phM = new T.MeshBasicMaterial({ color: 0x050508, fog: false, map: shotC });
  let shotK; const shot = k => { if (k === shotK) return; shotK = k; if (!k) { const g = shotC.image.getContext('2d'); g.fillStyle = '#dfe6f2'; g.fillRect(0, 0, 220, 460); shotC.needsUpdate = true; return; } const c = Hamster.COATS[k] || Hamster.COATS.golden || Object.values(Hamster.COATS)[0], g = shotC.image.getContext('2d'), w = 220, h = 460, el = (q, ...a) => { g.fillStyle = q; g.beginPath(); g.ellipse(...a, 0, 0, TAU); g.fill(); }, hx = q => '#' + q.clone().convertLinearToSRGB().getHexString(); g.save(); g.fillStyle = '#e6d2a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#f3e4c1' : '#cfb685'; g.save(); g.translate(i * 71 % w, i * 137 % h); g.rotate(i); g.fillRect(-14, -4, 28, 8); g.restore(); }
    g.translate(150, 270); g.rotate(-.35); g.filter = 'blur(1.5px)'; [-1, 1].forEach(s => { el(hx(c.ear), s * 82, -108, 34, 36); el('#eab0a2', s * 82, -104, 19, 21); }); el(hx(c.back), 0, 0, 140, 124); el(hx(c.belly), 0, 62, 104, 70); el(hx(c.stripe), 0, -92, 13, 34); [-1, 1].forEach(s => { el('#1d1722', s * 52, -10, 19, 22); el('#fff', s * 52 + 6, -18, 7, 7); el('#f0a493', s * 96, 44, 21, 14); }); el('#d9776d', 0, 26, 13, 9); g.restore(); shotC.needsUpdate = true; }; ph.rotation.y = .25; mesh(new T.PlaneGeometry(6.6, 13.8).rotateX(-Math.PI / 2), phM, ph, 0, .42, 0, false); const phL = new T.PointLight(0xa9c4ff, 0, 110, 1.4); phL.position.set(41, NY + 9, -145); scene.add(phL); const phone = on => { phM.color.setRGB(on ? 1.4 : .003, on ? 1.6 : .003, on ? 1.9 : .005); phL.intensity = on ? 1.6 : 0; };
  // 地上的小东西
  [['#e0a64a', -44, -58, .7], ['#6d9a8d', 70, 66, -.4], ['#d4685a', -118, 8, 1.2]].forEach(([c, x, z, r]) => { const p = cyl(.45, .45, 16, std(c, { roughness: .5 }), room, x, .5, z, 6); p.rotation.set(Math.PI / 2, 0, r); }); [['#8a78b0', -20, 1.7, -58], ['#dd7a68', 76, .8, 112]].forEach(([c, x, y, z]) => put(Fluff.scrunchie(c), room, x, y, z)); // 主人掉的头绳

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
    const cov = [], pag = [], tone = ['#a9705c', '#6f8f86', '#c79a5a', '#556f8f', '#b98d80', '#7d7393', '#8c9a72'], T1 = 4.4; let n = 0;
    for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) { // 第几级就摞几本
      const z = -45.6 + i * 10.2, r = Math.sin(n * 7.3) * (j === i ? .025 : .07), y = j * T1, w = 15.5 + Math.sin(n * 3.1) * .8, d = 10.9, c = tone[n++ % 7], s = Math.sin(r), k = Math.cos(r);
      cov.push([[0, y + .2, z], r, [w, .4, d], c], [[0, y + T1 - .2, z], r, [w, .4, d], c], [[-(w / 2 - .25) * k, y + T1 / 2, z + (w / 2 - .25) * s], r, [.5, T1 - .1, d], c]); pag.push([[.1 * k, y + T1 / 2, z], r, [w - 1.1, T1 - .7, d - .9]]);
      if (j === i) pail.s.push(turn(pail.x, pail.z + z, w / 2, d / 2, r, (i + 1) * T1, { snd: 'paper' }));
    }
    put1(rbox(1, 1, 1, .03, 1), solid({ roughness: .65 }, 'K*=.92+.12*vn(vO*vec3(9.,30.,9.));'), cov); put1(new T.BoxGeometry(1, 1, 1), solid({ color: col('#f1e7d2') }, 'float l=sin(vO.y*150.);K*=mix(.8,1.04,smoothstep(-.3,.3,l));'), pag); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1);
    lathe([[0, 0], [9, 0], [9.3, .35], [10.1, 20.4], [10.7, 20.9], [10.75, 21.9], [10.3, 22.1], [9.75, 21.7], [9.6, 20.6], [8.8, .9], [0, .9]], std('#9fbab8', { roughness: .42, emissive: col('#9fbab8'), emissiveIntensity: .07 /* 桶底也看得出是一圈光滑的壁 */ }), g, 0, 0, 0, 72);
    const wire = new T.CatmullRomCurve3([[10.9, 19.6, 0], [10, 14.6, 7.6], [5.2, 10.6, 12.6], [0, 9.6, 13.7], [-5.2, 10.6, 12.6], [-10, 14.6, 7.6], [-10.9, 19.6, 0]].map(q => new T.Vector3(...q))); mesh(new T.TubeGeometry(wire, 60, .2, 8), M.chrome, g); [-1, 1].forEach(q => ball(.62, std('#86a3a1', { roughness: .45 }), g, q * 10.5, 19.6, 0)); cyl(.62, .62, 6, std('#f1e6d3', { roughness: .6 }), g, 0, 9.7, 13.6, 20).rotation.z = Math.PI / 2;
    mesh(Sculpt.mesh([E([0, .2, 0], [9.1, 1.25, 9.1], '#fff')], { s: .42, extra: 1, disp: (x, y, z) => -.42 * Math.sin(x * .62 + Math.sin(z * .5) * 1.5) * Math.cos(z * .42 + x * .13) }), knit('#e3b09c', 7), g, 0, .8, 0);
    pail.s.push(disc(pail.x, pail.z, 10.5, 22, { r0: 9.1, snd: 'plate' }), disc(pail.x, pail.z, 9.1, 1.9, { snd: 'cloth' }));
    pail.show = on => { pail.on = g.visible = on; pail.s.forEach(q => q.on = on); }; pail.show(false);
  }

  // ---------- 主人盘腿坐着：散步时她就是一座山 ----------
  const lap2 = [raster(World.person.freeze(World.person.POSE.cross(LAP)), { soft: true }), disc(-8, 28.5, 13, 90) /* 身子。要比裙子的腰口大一圈，不然会从腰口漏进裙子里 */], sitter = on => lap2.forEach(s => s.on = on); sitter(false);

  // ---------- 吃的 ----------
  const foodM = solid({ vertexColors: true, roughness: .62 }, 'float n=fbm(vO*2.4);K*=.8+.36*n;hgt=n*.07;'), berryM = solid({ vertexColors: true, roughness: .3 }, 'vec3 q=vec3(atan(vO.z,vO.x)*2.4,vO.y*2.6,0.);q.x+=step(1.,mod(q.y,2.))*.5;float d=length(fract(q.xy)-.5);K=mix(K,vec3(.93,.72,.3),smoothstep(.16,.1,d)*step(vO.y,1.));hgt=-smoothstep(.3,.1,d)*.05;');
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
    cheese: [Sculpt.mesh([X([0, 0, 0], [2, 1.35, 1.7], .3, '#f2bd45'), ...[[-1, 1.3, .3, .55], [.9, 1.35, -.7, .42], [2, .2, .5, .5], [-.3, .1, 1.75, .6], [1.1, -.5, 1.7, .36], [-2, -.2, -.4, .5]].map(q => E(q.slice(0, 3), [q[3], q[3], q[3]], '#d99a2c', { sub: 1, paint: 1, k: .1, ck: .3 }))], { s: .14, k: .2 }), foodM, 1.3],
    berry: [Sculpt.mesh([E([0, .1, 0], [.95, 1, .95], '#c4323c'), C([0, 0, 0], [0, -1.1, 0], .75, .22, '#b3262f', { k: .6 }), ...[0, 1, 2, 3, 4].map(i => C([0, 1, 0], [Math.cos(i * 1.257) * .9, 1.02, Math.sin(i * 1.257) * .9], .16, .06, '#5f8f4c', { k: .1, ck: .1 }))], { s: .12, k: .3 }), berryM, .85],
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
    let m; if (kind === 'seed') { m = mkSeed(x, y, z); p !== scene && p.add(m); } else { const [g, mat] = G[kind]; m = mesh(g, mat, p, x, y, z); m.rotation.y = rnd(0, TAU); if (kind === 'berry') m.rotation.set(1.3, 0, rnd(0, TAU)); }
    if (glow) { const s = new T.Sprite(new T.SpriteMaterial({ map: smellT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); s.scale.setScalar(kind === 'seed' ? 6 : 9); m.add(s); m.glow = s; } m.userData.loose = true; /* 随时会被捡走，影子不并进底图 */ return m;
  }
  const plant = m => { m.geometry = sproutG; m.rotation.set(0, rnd(0, TAU), 0); return m; }; // 横躺的苗 → 长在垫料里的苗
  const rest = k => k === 'seed' ? .5 : G[k][2];
  // 窝里的粮堆：带回来什么，就看得见什么
  const pileG = group(cage); function pile(list) { while (pileG.children.length) pileG.remove(pileG.children[0]); const w = list.filter(k => k === 'cookie').slice(-10), zz = w.length ? -14.8 : -18.2; w.forEach((k, i) => { food(k, 18.7 + i % 2 * 7, CAGE.bed + .3 + rest(k) + (i >> 1) * 2.1, -18.3, false, pileG).rotation.y = 1.57 + Math.sin(i * 5) * .07; }); list.filter(k => k !== 'cookie').slice(-48).forEach((k, i) => { const c = i % 6, r = (i / 6 | 0) % 2, l = i / 12 | 0; const m = food(k, 17.6 + c * 2.35 + (l % 2) * 1.1 + rnd(-.2, .2), CAGE.bed + .3 + rest(k) + l * 1.75, zz + r * 2.4 + rnd(-.2, .2), false, pileG); m.rotation.y = rnd(0, TAU); }); }
  // 你分给她的吃的：她舍不得吃，在闹钟前面一颗挨一颗摆成一排：她每天醒来第一眼看见的地方。拿不回来，只是看得见
  const giftG = group(scene); function gifts(list) { while (giftG.children.length) giftG.remove(giftG.children[0]); list.slice(0, 10).forEach((k, i) => { const m = food(k, 36.4 + i % 5 * 2.5, 47.6 + rest(k), -126.3 - (i / 5 | 0) * 3, false, giftG); m.rotation.set(k === 'seed' ? 1.5 : 0, k === 'seed' ? 0 : 1.57, Math.sin(i * 7) * .12); }); }
  const heapG = group(scene); function heap(list, x, y, z) { while (heapG.children.length) heapG.remove(heapG.children[0]); heapG.position.set(x, y, z); const big = { cheese: 0, cookie: 1, berry: 2, almond: 3, peanut: 4 }, cap = [9, 6, 4, 2], R = [3.5, 2.5, 1.5, .6]; let l = 0, n = 0; list.filter(k => k === 'cookie').slice(0, 5).forEach((k, i) => { food(k, -.4, .5 + rest(k) + i * 2.1, -5.8, false, heapG).rotation.y = (i % 2 ? 1.57 : 0) + Math.sin(i * 5) * .16; }); [...list].filter(k => k !== 'tissue' && k !== 'cookie').sort((a, b) => (big[a] ?? 5) - (big[b] ?? 5)).slice(0, 21).forEach(k => { const a = n / cap[l] * TAU + l * .7 + .5; food(k, Math.cos(a) * R[l] * 1.15, .5 + rest(k) + l * 1.8, Math.sin(a) * R[l] * .6, false, heapG).rotation.y = a * 1.7; if (++n >= cap[l]) { l++; n = 0; } }); } // 大块垫底，堆成一座小山

  const bedAt = (x, z) => top(x, z, 80, 0);
  return { nuts, pail, plant, dens, block, solids, top, wall, soft, peak, surface, food, rest, pile, gifts, led, shot, tabs, fold, props: { mag: magP, cup: cupP, stick: stickP, cam: camP }, heap, phone, screen, tissue, TB, dish, guard, sitter, LAP, abed, bedAt };
})();
