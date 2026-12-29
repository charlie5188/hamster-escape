/* 从 Poly Haven（CC0）挑来的几样东西：精装书、折臂台灯、笔筒和笔、纸箱、盆栽。核桃、玻璃珠、奶酪、草莓来自 NVIDIA SimReady Assets（CC BY 4.0，要署名，见 README），由 bake/pack-simready.py 加进去。
   奶酪和草莓只有外形和顶点颜色，材质在 room.js：用原来的贴图，草莓夜里会发黑，籽也看不见。华夫饼试过不换：颜色太深像巧克力，仓鼠不能吃巧克力。
   只换“原来是几个纯色方块拼的”那几样。仓鼠、饲主、笼子那边是一套自己的画风，网上没有配得上的，不换。
   文件是 tex/props.dat，由 bake/pack-props.py 打包。大小、位置都照原来的来，所以能踩、能爬的地方一处没变。 */
const Props = (() => {
  const T = THREE, G = {}, X = {}; let M = null;
  async function load() {
    const res = await fetch('tex/props.dat'); if (!res.ok) throw new Error('没取到 props.dat'); const buf = await res.arrayBuffer(), n = new Uint32Array(buf, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n;
    for (const k in h.parts) {
      const p = h.parts[k], un = (q, l, s, m) => { const a = new Uint16Array(buf, at + q[0], q[1] / 2), o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = l[i % m] + a[i] / 65535 * s[i % m]; return new T.BufferAttribute(o, m); }, N = new Int8Array(buf, at + p.nn[0], p.nn[1]), nf = new Float32Array(N.length); for (let i = 0; i < N.length; i++) nf[i] = N[i] / 127;
      const g = G[k] = new T.BufferGeometry(); g.setAttribute('position', un(p.p, p.lo, p.sz, 3)); if (p.u) g.setAttribute('uv', un(p.u, p.ul, p.us, 2)); if (p.c) { const b = new Uint8Array(buf, at + p.c[0], p.c[1]), o = new Float32Array(b.length), c = new T.Color(); for (let i = 0; i < b.length; i += 3) c.setRGB(b[i] / 255, b[i + 1] / 255, b[i + 2] / 255).convertSRGBToLinear().toArray(o, i); g.setAttribute('color', new T.BufferAttribute(o, 3)); } g.setAttribute('normal', new T.BufferAttribute(nf, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(buf, at + p.i[0], p.i[1] / 2), 1)); g.userData = { lo: p.lo, sz: p.sz };
    }
    await Promise.all(Object.keys(h.imgs).map(async k => { const [o, l] = h.imgs[k], im = new Image(), u = im.src = URL.createObjectURL(new Blob([new Uint8Array(buf, at + o, l)], { type: 'image/jpeg' })); await im.decode(); URL.revokeObjectURL(u); const t = X[k] = new T.Texture(im); t.flipY = false; t.format = T.RGBFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (/_[cd]$/.test(k)) t.encoding = T.sRGBEncoding; t.needsUpdate = true; }));
    const pbr = (k, o) => new T.MeshStandardMaterial({ map: X[k + '_d'], normalMap: X[k + '_n'], roughnessMap: X[k + '_a'], metalnessMap: X[k + '_a'], roughness: 1, metalness: 1, ...o });
    M = { paper: new T.MeshStandardMaterial({ map: X.paper_c, normalMap: X.paper_n, roughness: .95 }), lamp: pbr('lamp'), walnut: pbr('walnut', { metalness: 0 }), marble: new T.MeshStandardMaterial({ map: X.marble_d, roughness: .12 }), bulb: new T.MeshStandardMaterial({ color: '#fff3dc', roughness: .35 }), desk: pbr('desk'), carton: pbr('carton', { side: T.DoubleSide }), card: new T.MeshStandardMaterial({ map: X.card_c, roughness: .95 }), white: pbr('white', { side: T.DoubleSide }),
      pot: new T.MeshStandardMaterial({ map: X.pot_d, normalMap: X.pot_n, roughness: .9, side: T.DoubleSide }), leaves: new T.MeshStandardMaterial({ map: X.leaves_d, normalMap: X.leaves_n, alphaMap: X.leaves_a, alphaTest: .5, roughness: .55, side: T.DoubleSide }) };
  }
  const covers = {}, cover = c => covers[c] || (covers[c] = new T.MeshStandardMaterial({ color: new T.Color(c || '#ffffff').convertSRGBToLinear().multiplyScalar(1.35), map: X.cover_c, normalMap: X.cover_n, roughness: .62 }));
  /* 平放的书：w 是书的高（沿 x），h 厚，d 宽（沿 z）；书脊朝 -z，back 时朝 +z。返回一个矩阵，单本和成批的都用它 */
  function lie(w, h, d, back) { const { lo, sz } = G.cover.userData, s = back ? -1 : 1, a = w / sz[1], b = h / sz[0], c = d / sz[2]; return new T.Matrix4().set(0, s * a, 0, -s * (w / 2 + lo[1] * a), b, 0, 0, -lo[0] * b, 0, 0, -s * c, s * (-d / 2 + (lo[2] + sz[2]) * c), 0, 0, 0, 1); }
  // 站着的书：w 厚，h 高，d 宽；书脊朝 +z
  function stand(w, h, d) { const { lo, sz } = G.cover.userData; return new T.Matrix4().makeScale(w / sz[0], h / sz[1], d / sz[2]).setPosition(-(lo[0] + sz[0] / 2) * w / sz[0], -lo[1] * h / sz[1], -(lo[2] + sz[2] / 2) * d / sz[2]); }
  const put = (g, m, p, mx) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; if (mx) { q.matrixAutoUpdate = false; q.matrix.copy(mx); } p.add(q); return q; };
  const book = (p, mx, c) => { put(G.cover, cover(c), p, mx); put(G.paper, M.paper, p, mx); };
  function books(p, list) { // 一摞同样的书一次画完：list 是 [矩阵, 颜色]
    for (const [g, m, tint] of [[G.cover, cover(''), 1], [G.paper, M.paper, 0]]) { const im = new T.InstancedMesh(g, m, list.length); list.forEach(([mx, c], i) => { im.setMatrixAt(i, mx); if (tint) im.setColorAt(i, new T.Color(c).convertSRGBToLinear()); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; p.add(im); }
  }
  const lamp = p => { put(G.lamp, M.lamp, p); put(G.bulb, M.bulb, p); }, item = (k, p) => put(G[k], M.desk, p), part = (k, m, p) => put(G[k], M[m], p);
  // 一块纸板：贴图按厘米铺，大小不同的几块纹路粗细一样
  const card = (p, w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const a = Math.abs(N.getX(i)) > .5, b = Math.abs(N.getY(i)) > .5; U.setXY(i, (a ? P.getZ(i) : P.getX(i)) / 18 + x * .13, (b ? P.getZ(i) : P.getY(i)) / 18 + y * .17); } const m = put(g, M.card, p); m.position.set(x, y, z); return m; };
  // 叶子的形状是贴图抠出来的，影子也得照着抠，不然地上是一片片方块
  const leaves = p => { const m = part('leaves', 'leaves', p), o = { alphaMap: X.leaves_a, alphaTest: .5 }; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, ...o }); m.customDistanceMaterial = new T.MeshDistanceMaterial(o); return m; };
  return { ready: load(), get M() { return M; }, lie, stand, book, books, lamp, item, part, card, leaves, shape: k => G[k] };
})();
