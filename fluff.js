/* 屋里那些毛绒绒、软乎乎的小东西：窝里的纸巾条、面包虫干、木桩上的苔藓、床底的灰尘团、干花干草、头绳、绿植的叶子。
   以前苔藓、灰尘团用的是 furry（一层层圆点叠出来的假毛），凑近看像仙人掌、像珠子；干花是一串球。仓鼠的脸离它们只有几厘米，最怕这个。
   现在和仓鼠、地毯一样用 strands：一根根真的细丝。各自像什么，靠的是丝怎么长：
   苔藓 = 短短的、一撮撮朝上；灰尘 = 稀、长、缠在一起；兔尾草 = 长而顺，往上收。 */
const Fluff = (() => {
  const { E, C } = Sculpt;
  const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647; // 自己的随机数：每次打开长得一样
  // 丝的倒向。灰尘没有顺毛逆毛，一团团打着旋
  const swirl = (geo, k = 1) => { const p = geo.attributes.position, o = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i) * k, y = p.getY(i) * k, z = p.getZ(i) * k; o[i * 3] = Math.sin(y * 1.7 + z * 1.1) + .6 * Math.sin(z * 2.9 + 1); o[i * 3 + 1] = .5 * Math.sin(x * 1.9 + z * 1.6 + 2); o[i * 3 + 2] = Math.cos(x * 1.4 - y * 1.2) + .6 * Math.sin(x * 2.7); } geo.setAttribute('comb', new T.BufferAttribute(o, 3)); return geo; };
  const curl = (a, b) => `vec3 fd(vec3 p){return p+${a.toFixed(3)}*sin(p.yzx*${b.toFixed(1)}+p.zxy*2.)+${(a * .5).toFixed(3)}*sin(p.zxy*${(b * 2.1).toFixed(1)});}`;
  const merge = L => { const P = [], N = [], K = [], I = []; for (const [g, m, c] of L) { const q = g.clone().applyMatrix4(m), o = P.length / 3, k = col(c); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) K.push(k.r, k.g, k.b); const ix = q.index ? [...q.index.array] : [...Array(q.attributes.position.count).keys()]; I.push(...ix.map(i => i + o)); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(K, 3)); G.setIndex(I); return G; };
  const mat4 = (p, r = [0, 0, 0], s = 1) => new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
  const put = (geo, mat, p) => { const q = new T.Mesh(geo, mat); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
  // 底下的软团 + 一层丝。返回一个"再来一份"的函数，几份共用同一批丝
  const kit = (geo, mat, o) => { let one = null; return () => { const g = new T.Group(); put(geo, mat, g); const s = one ? one.userData.twin() : one = strands(geo, o); g.add(s); return g; }; };

  /* ---------- 窝：撕成条的纸巾，围成一圈，朝门那边低 ----------
     不用棉花：棉絮会缠住仓鼠的脚、咽下去会堵，养仓鼠的人都会换成纸巾。
     纸条一条条顺着窝壁绕，两头翘起来。底下有一团揉皱的纸垫着，缝里才不会看穿。
     thick(n)：带回来几张纸巾，窝就厚几分——多出来的纸条一直在，只是没画 */
  function shreds(press, face) {
    const r = dice(77), hh = a => .62 + .38 * Math.cos(a + .55), L = []; for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, h = hh(a), q = 3.7 + (r() - .5) * .6; L.push(E([Math.cos(a) * q, .3 + h * .8, Math.sin(a) * q * 1.12], [1.2 + r() * .4, .75 + h * .85, 1.2 + r() * .4], '#ffffff')); }
    L.push(E([0, .1, 0], [3.6, .5, 3.9], '#ffffff')); const geo = Sculpt.mesh(L, { s: .26, k: .6, disp: (x, y, z) => .16 * Math.abs(Math.sin(x * 2.1 + Math.sin(z * 2.4) * 1.4)) - .12 * Math.abs(Math.sin(z * 2.7 + y * 2.3 + x)) });
    // 身子是长的：顺着身子多让一点，横着少让，窝壁才贴着两边立得住
    const push = `{vec2 td=(PP.xz+modelMatrix[3].xz-uTread.xy-uFace*.9);float tl=length(vec2(td.x*uFace.y-td.y*uFace.x,dot(td,uFace)*.6)),tf=(1.-smoothstep(1.7,3.5,tl))*uTread.z;PP.y-=tf*max(0.,PP.y-.6)*.88;PP.xz+=td/max(tl,.4)*tf*.8;}`;
    const GLOW = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb+=diffuseColor.rgb*.06*(.6+.4*normal.y);'); }; // 纸巾薄，透光，暗处也比木头亮
    const base = solid({ color: 0xffffff, roughness: 1, envMapIntensity: .3 }, 'float n=fbm(vO*1.7),f=abs(sin(vO.x*3.+n*7.))*abs(sin(vO.z*3.4+n*6.));K*=vec3(1.02,1.18,1.42)*(.5+.3*n+.12*f);hgt=f*.14+n*.2;'), ob = base.onBeforeCompile;
    base.onBeforeCompile = s => { ob(s); s.uniforms.uTread = press; s.uniforms.uFace = face; s.vertexShader = 'uniform vec2 uFace;uniform vec3 uTread;\n' + s.vertexShader.replace('vO=position;', `vO=position;${push.replace(/PP/g, 'transformed')}`); GLOW(s); }; base.customProgramCacheKey = () => 'shredbase';
    const N0 = LITE ? 90 : 125, N1 = LITE ? 160 : 235, SG = LITE ? 9 : 14, AC = 2, P = [], F = [], D = [], I = [], up = new T.Vector3(0, 1, 0), p = new T.Vector3(), n = new T.Vector3(), t = new T.Vector3(), b = new T.Vector3(), pts = [], nor = [];
    // 窝壁上的一点：a 绕着窝走，f 从里（0）翻过顶（π/2）到外（π）
    const wall = (a, f, k, o, m) => { const h = hh(a), w = 1.35, v = .75 + h * .95, c = Math.cos(a), s = Math.sin(a), R = 3.7 - Math.cos(f) * w; m.set(-Math.cos(f) / w * c, Math.sin(f) / v, -Math.cos(f) / w * s).normalize(); o.set(c * R, Math.max(.12, .3 + h * .8 + Math.sin(f) * v), s * R * 1.12).addScaledVector(m, k); };
    for (let i = 0; i < N1; i++) {
      const more = i < N0 ? 0 : (i - N0) / (N1 - N0), floor = i % (i < N0 ? 4 : 9) === 0, len = 2.6 + r() * 3.6, W = .42 + r() * .5, lift = .04 + r() * .3 + more * .75, c0 = .25 + r() * 1.1, c1 = .25 + r() * 1.1, wv = 1.5 + r() * 2.5, ph = r() * TAU, tw = (r() - .5) * 1.5, id = r();
      let a = r() * TAU, f = more ? .95 + r() * 2 : .15 + Math.pow(r(), .8) * 2.7, /* 多出来的往上、往外长，不往仓鼠身上盖 */ dr = (r() < .5 ? 0 : Math.PI) + (r() - .5) * 1.5, x = 0, z = 0; if (floor) { const q = Math.sqrt(r()) * 2.8; x = Math.cos(a) * q; z = Math.sin(a) * q; dr = r() * TAU; } const bend = (r() - .5) * .5;
      for (let k = 0; k <= SG; k++) { const u = k / SG, e = Math.pow(clamp(1 - u / .32, 0, 1), 2) * c0 + Math.pow(clamp((u - .68) / .32, 0, 1), 2) * c1, up2 = lift + e + .09 * Math.sin(u * len * wv + ph); pts[k] = pts[k] || new T.Vector3(); nor[k] = nor[k] || new T.Vector3();
        if (floor) { pts[k].set(x, .5 + up2 * .5 + Math.pow(Math.hypot(x, z) / 3.6, 4) * .9, z); nor[k].copy(up); x += Math.cos(dr) * len / SG; z += Math.sin(dr) * len / SG; dr += bend * .3; const q = Math.hypot(x, z); if (q > 3.3) { x *= 3.3 / q; z *= 3.3 / q; dr += .5; } }
        else { wall(a, f, up2, pts[k], nor[k]); a += Math.cos(dr) * len / SG / 3.9; f = clamp(f + Math.sin(dr) * len / SG / 1.5, -.1, 3.3); dr += bend * .2; } }
      const o0 = P.length / 3; for (let k = 0; k <= SG; k++) { const u = k / SG; t.subVectors(pts[Math.min(SG, k + 1)], pts[Math.max(0, k - 1)]).normalize(); n.copy(nor[k]); b.crossVectors(t, n).normalize(); n.crossVectors(b, t); const g = tw * (u - .5) + .35 * Math.sin(u * len * 1.3 + ph * 2), w = W * (1 - .1 * Math.pow(Math.abs(u * 2 - 1), 3)) * (1 + .16 * Math.sin(u * len * 2.3 + ph * 3));
        for (let j = 0; j <= AC; j++) { const e = j / AC * 2 - 1; p.copy(pts[k]).addScaledVector(b, e * w * Math.cos(g)).addScaledVector(n, e * w * Math.sin(g) + .12 * W * (e * e)); P.push(p.x, Math.max(.06, p.y), p.z); F.push(u * len, e, Math.min(u, 1 - u) * len, id); D.push(floor ? .72 + .28 * more : clamp(.45 + lift * 1.1 + Math.max(0, nor[k].y) * .3, 0, 1)); if (k < SG && j < AC) { const q = o0 + k * (AC + 1) + j; I.push(q, q + 1, q + AC + 1, q + AC + 1, q + 1, q + AC + 2); } } }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('fl', new T.Float32BufferAttribute(F, 4)); G.setAttribute('dp', new T.Float32BufferAttribute(D, 1)); G.setIndex(I); G.computeVertexNormals();
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .96, envMapIntensity: .35, side: T.DoubleSide }); m.userData.thin = 1;
    m.onBeforeCompile = s => { s.uniforms.uTread = press; s.uniforms.uFace = face; s.vertexShader = 'uniform vec2 uFace;attribute vec4 fl;attribute float dp;varying vec4 F;varying float vD;varying vec3 vO;uniform vec3 uTread;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nF=fl;vD=dp;vO=position;${push.replace(/PP/g, 'transformed')}`);
      // 撕出来的边是毛的，不是剪的；纸面有压花的小点，还有揉过的折痕
      s.fragmentShader = 'varying vec4 F;varying float vD;varying vec3 vO;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float ed=1.-abs(F.y),sd=F.w*91.+sign(F.y)*3.,fz=vn(vec3(F.x*26.,F.y*14.,sd));if(ed<.1*vn(vec3(F.x*1.4,sd,1.))+.04*fz-.02||F.z<.13*vn(vec3(F.y*1.6,sd,9.))+.05*fz-.02)discard;
vec2 dq=vec2(F.x,F.y*.6)*6.4;dq.x+=step(1.,mod(dq.y,2.))*.5;float dt=smoothstep(.36,.14,length(fract(dq)-.5)),cr=abs(vn(vec3(F.x*1.3,F.y*1.1,F.w*50.))-.5)*2.,fo=smoothstep(.16,.0,cr),fb=fbm(vec3(F.x*7.,F.y*6.,F.w*70.));
diffuseColor.rgb*=vec3(1.05,1.22,1.5)*(.98+.12*fb-.09*fo-.055*dt)*mix(vec3(.6,.6,.64),vec3(1.),vD)*(gl_FrontFacing?1.:.96);float hgt=-dt*.03+(1.-fo)*.05+fb*.01;`).replace('#include <normal_fragment_maps>', 'normal=bmp(-vViewPosition,normal,hgt);'); GLOW(s); };
    m.customProgramCacheKey = () => 'shreds';
    const g = new T.Group(); put(geo, base, g); put(G, m, g); g.userData.thick = q => { const k = clamp(q / 5, 0, 1); G.setDrawRange(0, Math.round(N0 + (N1 - N0) * k) * SG * AC * 6); g.scale.y = .9 + .28 * k; }; g.userData.thick(0); return g;
  }

  // ---------- 面包虫干：L 是 [x, y, z, 朝向]。身子一节一节的，头那端颜色深 ----------
  function worms(L) {
    const r = dice(53), P = [], K = [], I = [], NL = LITE ? 22 : 34, NR = 8, c0 = col('#dea04c'), c1 = col('#94571f'), c2 = col('#6e3d1b'), k3 = new T.Color();
    for (const [x, y, z, yaw] of L) { const o = P.length / 3, bend = (r() < .5 ? -1 : 1) * (.9 + r() * 1.3), len = 2.2 + r() * .5, rad = .27 + r() * .05, cy = Math.cos(yaw), sy = Math.sin(yaw); let px = 0, pz = 0, an = -bend / 2; const mid = []; for (let i = 0; i <= NL; i++) { mid.push([px, pz, an]); px += Math.cos(an) * len / NL; pz += Math.sin(an) * len / NL; an += bend / NL; } const mx = px / 2, mz = pz / 2;
      mid.forEach(([ax, az, an], i) => { const u = i / NL, seg = Math.pow(Math.abs(Math.cos(u * 11 * Math.PI)), 6), rr = rad * Math.pow(Math.max(.0001, 1 - Math.pow(Math.abs(u * 2 - 1), 6)), .5) * (1 - .3 * u * u) * (1 - .13 * seg); k3.copy(c0).lerp(c1, seg * .75 + (u < .1 ? .3 : 0)).lerp(c2, u < .07 ? .8 : u > .95 ? .6 : 0);
        for (let j = 0; j < NR; j++) { const t = j / NR * TAU, side = Math.cos(t) * rr, h = Math.sin(t) * rr * .88, lx = ax - mx - Math.sin(an) * side, lz = az - mz + Math.cos(an) * side; P.push(x + lx * cy + lz * sy, y + h + .05 * Math.sin(u * 5 + yaw), z - lx * sy + lz * cy); K.push(k3.r, k3.g, k3.b); if (i < NL) { const a = o + i * NR + j, b = o + i * NR + (j + 1) % NR; I.push(a, b, a + NR, b, b + NR, a + NR); } } }); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(K, 3)); G.setIndex(I); G.computeVertexNormals(); return G;
  }

  // ---------- 苔藓：沿着木桩的边往下淌，一撮撮小芽都朝上；冒几根细细的孢子杆 ----------
  function moss() {
    const g = new T.Group(), r = dice(31), L = [], GR = ['#8fa552', '#a5b968', '#7c9446', '#b4c479'];
    for (let i = 0; i < 17; i++) { const a = .5 + i / 16 * 1.72 + (r() - .5) * .08, w = .5 + .5 * Math.sin(i / 16 * Math.PI); L.push(E([Math.cos(a) * (4.95 - r() * .5 * w), 3.92, Math.sin(a) * (4.95 - r() * .5 * w)], [.5 + w * .5 + r() * .25, .2 + w * .2 + r() * .1, .5 + w * .4 + r() * .2], GR[r() * 4 | 0])); if (r() < .72) { const d = r() * 1.5 * w; for (let j = 0; j < 3; j++) L.push(E([Math.cos(a) * (5.36 + j * .04), 3.55 - d * j * .55, Math.sin(a) * (5.36 + j * .04)], [.42 - j * .07 + r() * .15, .5 - j * .08, .42 - j * .07 + r() * .15], GR[r() * 4 | 0])); } }
    [[2.3, .42], [2.42, .3], [.3, .34]].forEach(([a, k]) => L.push(E([Math.cos(a) * 4.9, 3.95, Math.sin(a) * 4.9], [k, .2, k], GR[3])));
    const geo = Sculpt.mesh(L, { s: .15, k: .28, disp: (x, y, z) => .05 * Math.sin(x * 7 + Math.sin(z * 5)) * Math.sin(z * 8 + y * 6) }), F = geo.attributes.fur; for (let i = 0; i < F.count; i++) F.setX(i, .34 + .1 * Math.sin(geo.attributes.position.getX(i) * 3.1 + geo.attributes.position.getZ(i) * 2.3));
    g.add(kit(geo, solid({ vertexColors: true, roughness: 1, envMapIntensity: .2 }, 'float n=vn(vO*9.);K*=.42+.3*n;hgt=n*.05;'), { n: LITE ? 7000 : 30000, w: LITE ? .075 : .046, seg: 3, clump: .2, gather: .62, up: .92, lie: .5, fall: [0, 1, 0], gloss: .3, rad: 5.6, lod: 2.2, least: .12, root: 'hc*=mix(vec3(.82,.9,.7),vec3(1.22,1.16,1.),iR.z);fu*=.7+.7*iR.z*iR.z;' })());
    const st = [], cy = new T.CylinderGeometry(.022, .03, 1, 5, 4).translate(0, .5, 0), cp = new T.SphereGeometry(1, 10, 8); { const p = cy.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + p.getY(i) ** 2 * .16); cy.computeVertexNormals(); }
    for (let i = 0; i < 15; i++) { const a = .72 + r() * 1.3, k = 4.2 + r() * .75, h = .7 + r() * .55, y = r() * TAU, x = Math.cos(a) * k, z = Math.sin(a) * k; st.push([cy, mat4([x, 4, z], [0, y, 0], [1, h, 1]), '#b98a55'], [cp, mat4([x + Math.cos(y) * .2, 4 + h, z - Math.sin(y) * .2], [0, y, -.7], [.055, .12, .055]), i % 3 ? '#b98348' : '#d0a95c']); }
    put(merge(st), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), g); return g;
  }

  // ---------- 灰尘团：中间几乎是空的，长长短短的絮缠在一起，还裹着几根头发 ----------
  function dust() {
    const geo = swirl(Sculpt.mesh([E([0, .75, 0], [.95, .62, .9], '#c0b8ba'), E([.8, .62, .4], [.62, .5, .6], '#cbc3c2'), E([-.7, .5, -.4], [.5, .4, .55], '#b3abb1')], { s: .16, k: .5, disp: (x, y, z) => .12 * Math.sin(x * 5 + z * 3) * Math.sin(y * 6 + z * 4) }), 1.6), r = dice(5), H = [];
    for (let i = 0; i < 3; i++) { const a = r() * TAU, w = 1 + r() * .5, p = [...Array(9)].map((_, j) => { const b = a + j * .75; return new T.Vector3(Math.cos(b) * w * (1.1 - j * .05), .75 + .5 * Math.sin(j * .9 + a), Math.sin(b) * w * (.8 + j * .03)); }); H.push([new T.TubeGeometry(new T.CatmullRomCurve3(p), 60, .009, 3), mat4([0, 0, 0]), i % 2 ? '#6b5650' : '#8a7464']); }
    const hair = merge(H), hm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), mk = kit(geo, solid({ vertexColors: true, roughness: 1, envMapIntensity: .2 }, 'K*=.55+.45*vn(vO*5.);hgt=vn(vO*8.)*.05;'), { n: LITE ? 2000 : 8000, w: LITE ? .04 : .017, seg: LITE ? 4 : 7, clump: .4, gather: .15, up: .62, lie: 1.3, gloss: .05, rad: 2, lod: 1.7, least: .14, pre: curl(.12, 8), root: '{float an=iR.y*40.+iR.z*17.;vec3 b=normalize(cross(iN,mI));mI=normalize(mI*cos(an)+b*sin(an));}hc*=.95+.35*iR.y;fu*=.3+.75*fract(iR.y*5.+iR.z);' });
    return () => { const g = mk(); put(hair, hm, g).castShadow = false; g.userData.dust = true; return g; };
  }

  // ---------- 干花干草 ----------
  // 薰衣草：一轮一轮的小花苞往外斜着长，苞上有细绒，零星开着几朵
  const lavender = () => {
    const r = dice(12), L = [], fl = [], T0 = [1.9, 2.9, 3.6, 4.25, 4.85, 5.4, 5.9, 6.35, 6.75, 7.1], pt = new T.SphereGeometry(1, 8, 6), PC = ['#8875b0', '#9d8cc4', '#7a689f', '#b3a5d2'];
    T0.forEach((y, j) => { const n = j ? 8 : 5, k = 1 - Math.max(0, j - 6) * .14 - (j ? 0 : .12); for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU + (r() - .5) * .25, t = .6 + (r() - .5) * .34, d = [Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)], o = .16, l = (.66 + r() * .16) * k; L.push(C([d[0] * o, y - .2, d[2] * o], [d[0] * (o + l), y - .2 + d[1] * l, d[2] * (o + l)], (.1 + r() * .02) * k, (.15 + r() * .035) * k, PC[r() * 4 | 0], { k: .05, ck: .06 })); if (r() < .3) for (let q = 0; q < 4; q++) { const b = q / 4 * TAU + .6; fl.push([pt, mat4([d[0] * (o + l + .2) + Math.cos(b) * .12 * Math.sin(a), y - .1 + d[1] * l + Math.sin(b) * .12, d[2] * (o + l + .2) - Math.cos(b) * .12 * Math.cos(a)], [0, -a, 0], [.05, .11, .11]), '#c9b8ea']); } } });
    const geo = Sculpt.mesh(L, { s: .085, k: .05 }), F = geo.attributes.fur; for (let i = 0; i < F.count; i++) F.setX(i, .15);
    const pet = merge(fl), pm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide }), mk = kit(geo, solid({ vertexColors: true, roughness: 1 }, 'K*=.62+.5*vn(vO*vec3(9.,3.,9.));'), { n: LITE ? 2600 : 9000, w: LITE ? .045 : .024, seg: 3, clump: .1, gather: .3, up: .6, lie: .8, fall: [0, 1, 0], gloss: .25, rad: 4, lod: 2.2, least: .12, root: 'hc*=.9+.35*iR.y;' });
    return () => { const g = mk(); put(pet, pm, g); return g; };
  };
  // 兔尾草：一个蓬蓬的奶油色小尾巴
  const bunny = () => { const geo = Sculpt.mesh([E([0, 1.45, 0], [.62, 1.35, .62], '#fbeac6'), E([0, 2.2, 0], [.42, .9, .42], '#fff5dc', { k: .4 })], { s: .13, k: .4 }); return kit(geo, solid({ vertexColors: true, roughness: 1 }, 'K*=.6+.3*vn(vO*6.);'), { n: LITE ? 3400 : 13000, w: LITE ? .045 : .024, seg: LITE ? 3 : 5, clump: .26, gather: .5, up: .62, lie: 1.15, fall: [0, 1, 0], gloss: .55, rad: 2.6, lod: 2.2, least: .12, lift: { value: .03 }, root: 'fu*=.92*(.7+.5*iR.z);' }); };
  // 狗尾草：低着头，籽一粒粒看得见，芒很长
  const foxtail = () => {
    const r = dice(8), L = [], at = t => [t * t * 2.3, 5.2 * t - t * t * t * 1.5, 0]; for (let i = 0; i < 70; i++) { const t = .02 + i / 70 * .96, a = i * 2.4, k = .3 * Math.sin(Math.min(1, t * 5) * 1.57) * (1 - t * .55), p = at(t); L.push(E([p[0] + Math.cos(a) * k, p[1], Math.sin(a) * k], [.17, .21, .17], r() < .5 ? '#a9b96a' : '#93a95a', { k: .05 })); }
    const geo = Sculpt.mesh(L, { s: .1, k: .05 }), F = geo.attributes.fur; for (let i = 0; i < F.count; i++) F.setX(i, .95);
    return kit(geo, solid({ vertexColors: true, roughness: .9 }, 'K*=.6+.4*vn(vO*7.);'), { n: LITE ? 1500 : 4200, w: LITE ? .045 : .024, seg: LITE ? 3 : 4, clump: .15, gather: .12, up: 1, lie: .95, fall: [.45, 1, 0], gloss: .5, rad: 4, lod: 2.2, least: .16, root: 'hc=mix(hc,vec3(.62,.6,.3),.35+.3*iR.y);' });
  };
  // 一片长草叶：中间折一道，越往尖越往下弯
  const blade = (h, w, b) => { const P = [], I = [], n = 16; for (let i = 0; i <= n; i++) { const t = i / n, k = w * Math.pow(Math.sin(Math.min(1, t * 2.2 + .35) * 1.57), .7) * Math.pow(1 - t, .6), x = b * t * t, y = h * (t - .28 * t * t * t); P.push(x, y + k * .3, -k, x, y, 0, x, y + k * .3, k); if (i < n) { const o = i * 3; I.push(o, o + 3, o + 1, o + 1, o + 3, o + 4, o + 1, o + 4, o + 2, o + 2, o + 4, o + 5); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const strawM = () => solid({ side: T.DoubleSide, roughness: .7, vertexColors: true }, 'float n=vn(vec3(vO.x*3.,vO.y*.8,vO.z*22.));K*=.82+.3*n;hgt=n*.012;');
  // 雏菊：两圈花瓣，每片有两道浅沟、尖上有个小缺口；花心是一粒粒的
  const petalG = (() => { const P = [], I = [], a = 14, b = 8; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const t = i / a, v = j / b * 2 - 1, w = .43 * Math.pow(Math.sin(Math.min(1, t * 1.25 + .12) * 1.57), .8) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, t - .72) / .3, 2))), l = 1.95 * t - .1 * Math.pow(Math.cos(v * 4.7), 2) * Math.max(0, t - .6) / .4; P.push(.45 + l, .16 * Math.sin(t * 2.4) - t * t * .2 + .07 * v * v - .035 * Math.cos(v * 9.4) * t, v * w); if (i < a && j < b) { const o = i * (b + 1) + j; I.push(o, o + 1, o + b + 1, o + 1, o + b + 2, o + b + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  function daisy(c, c2) {
    const g = new T.Group(), r = dice(col(c).getHex() % 9000 + 3), L = [], D = [], k = new T.Color(c).multiplyScalar(.93), s = new T.SphereGeometry(1, 8, 6);
    for (let q = 0; q < 2; q++) for (let i = 0, n = q ? 11 : 14; i < n; i++) L.push([petalG, mat4([0, q * .1, 0], [0, (i + q * .5) / n * TAU + (r() - .5) * .1, (r() - .5) * .22 + q * .16, ], q ? .86 : 1), q ? c : k]);
    for (let i = 0; i < 90; i++) { const d = Math.sqrt((i + .5) / 90), a = i * 2.39996; D.push([s, mat4([Math.cos(a) * d * .74, .2 + .32 * Math.sqrt(1 - d * d * .9), Math.sin(a) * d * .74], [0, 0, 0], [.085, .1, .085]), i < 28 ? new T.Color(c2).lerp(new T.Color('#a8b05a'), .35) : c2]); }
    D.push([new T.SphereGeometry(.76, 20, 10), mat4([0, .22, 0], [0, 0, 0], [1, .3, 1]), new T.Color(c2).multiplyScalar(.6)], [new T.CylinderGeometry(.92, .13, .5, 18), mat4([0, -.16, 0]), '#8f9f5c']); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; D.push([s, mat4([Math.cos(a) * .95, .06, -Math.sin(a) * .95], [0, a, -.12], [.42, .05, .15]), i % 2 ? '#9cab68' : '#87985a']); }
    put(merge(L), solid({ side: T.DoubleSide, roughness: .85, vertexColors: true }, 'float l=length(vO.xz);K*=mix(vec3(.8,.82,.62),vec3(1.),smoothstep(.6,1.5,l));K*=.93+.12*vn(vO*3.);'), g); put(merge(D), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), g); return g;
  }
  function flora(stemM) { // kind：0 薰衣草，1 雏菊，2 兔尾草，3 狗尾草
    const K = [lavender(), null, bunny(), foxtail()], sm = strawM(), up = new T.Vector3(0, 1, 0), P = new T.Vector3(), Q = new T.Vector3(), bl = [[8.5, .2, 2.6], [6.4, .17, 2.1], [10, .19, 3.4]].map(q => blade(...q)); let n = 0;
    return (g, cv, kind, h, c, c2) => {
      put(new T.TubeGeometry(cv, 16, kind === 1 ? .12 : .075, 7), kind < 2 ? stemM : stemM2(kind), g);
      if (kind === 1) { cv.getPoint(1, P); const f = daisy(c, c2); f.position.copy(P); f.rotation.set(rnd(-.45, .45), rnd(0, TAU), rnd(-.45, .45)); g.add(f); return; }
      const f = K[kind](), u = kind === 0 ? .62 : .8; cv.getPoint(u, P); cv.getPoint(1, Q).sub(P); const L = Q.length(); f.position.copy(P); f.quaternion.setFromUnitVectors(up, Q.normalize()); f.rotateY(n++ * 2.1); f.scale.setScalar(kind === 0 ? L / 6.6 : kind === 2 ? 1.25 + (n % 3) * .12 : 1.05); if (kind === 2) f.rotateZ(.16 * (n % 2 ? 1 : -1)); if (kind > 1) f.position.lerp(cv.getPoint(1, Q), .92); g.add(f);
      if (kind > 1) for (let i = 0; i < 3; i++) { const q = put(tint(bl[(i + n) % 3], kind === 2 ? '#c9b06e' : '#94a862'), sm, g); cv.getPoint(.06 + i * .13, q.position); q.rotation.set(0, i * 2.2 + n, -.12); }
    };
  }
  const tints = new Map(), tint = (g, c) => { const k = g.uuid + c; if (!tints.has(k)) tints.set(k, merge([[g, mat4([0, 0, 0]), c]])); return tints.get(k); };
  const stems = {}, stemM2 = k => stems[k] ||= new T.MeshStandardMaterial({ color: col(k === 2 ? '#bfa564' : '#8c9d58'), roughness: .8 });

  // ---------- 头绳：毛巾布的，一褶一褶 ----------
  function scrunchie(c) {
    const nu = 220, nv = 26, P = [], K = [], I = [], F = [], k = col(c), pl = u => .5 + .5 * Math.sin(u * 19 + 1.6 * Math.sin(u * 3)); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu * TAU, v = j / nv * TAU, w = pl(u), q = .74 + .16 * w + .06 * Math.sin(v * 3 + u * 5), R = 2.4 + .1 * Math.sin(u * 3 + .5) + q * Math.cos(v), s = .62 + .5 * w; P.push(Math.cos(u) * R, q * Math.sin(v) * .92, Math.sin(u) * R); K.push(k.r * s, k.g * s, k.b * s); F.push(.17); if (i < nu && j < nv) { const o = i * (nv + 1) + j; I.push(o, o + 1, o + nv + 1, o + 1, o + nv + 2, o + nv + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('fur', new T.Float32BufferAttribute(F, 1)); g.setIndex(I); g.computeVertexNormals();
    return kit(g, solid({ vertexColors: true, roughness: 1 }, 'K*=.7+.3*vn(vO*8.);'), { n: LITE ? 5000 : 17000, w: LITE ? .06 : .036, seg: 3, clump: .16, gather: .5, up: .8, lie: .7, gloss: .3, rad: 3.4, lod: 2.4, least: .12, pre: curl(.03, 12) })();
  }

  // ---------- 绿植 ----------
  /* 绿植：一盆的叶子和茎并成一个网格，只画一次（以前一片叶子画一次）。
     一片叶子 = 一根细茎 + 沿着中脉慢慢垂下去的叶面；叶面顺着中脉折成浅浅的 V，边上有一点波浪。
     list：{ p 从哪长出来, yaw 朝哪边, a0 一开始离竖直多少（弧度）, a1 到叶尖时倒了多少, st 茎长, len 叶长, w 半宽, tw 拧多少, heart 心形 }
     vines：垂下来的藤，一串点 */
  function plant(list, vines = [], seed = 5) {
    const P = [], L = [], I = [], r = dice(seed), V = (...a) => new T.Vector3(...a), A = V(), S = V(), N = V(), o = V();
    const tube = (pts, r0, r1) => { const n = pts.length - 1, b = P.length / 3; pts.forEach((p, i) => { A.subVectors(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]).normalize(); S.crossVectors(A, Math.abs(A.y) > .9 ? o.set(1, 0, 0) : o.set(0, 1, 0)).normalize(); N.crossVectors(S, A); const q = r0 + (r1 - r0) * i / n; for (let j = 0; j <= 6; j++) { const a = j / 6 * TAU; P.push(p.x + (S.x * Math.cos(a) + N.x * Math.sin(a)) * q, p.y + (S.y * Math.cos(a) + N.y * Math.sin(a)) * q, p.z + (S.z * Math.cos(a) + N.z * Math.sin(a)) * q); L.push(0, -1, 0); if (i < n && j < 6) { const k = b + i * 7 + j; I.push(k, k + 7, k + 1, k + 1, k + 7, k + 8); } } }); };
    vines.forEach(v => tube(new T.CatmullRomCurve3(v.map(q => V(...q))).getPoints(26), .2, .12));
    for (const { p, yaw, a0, a1, st, len, w, tw = 0, heart } of list) {
      const na = heart ? 14 : 22, nb = 10, c = V(...p), H = V(Math.sin(yaw), 0, Math.cos(yaw)), W0 = V(Math.cos(yaw), 0, -Math.sin(yaw)), sd = r(), stem = [c.clone()], at = t => A.copy(H).multiplyScalar(Math.sin(t)).setY(Math.cos(t));
      for (let i = 1; i <= 8; i++) { c.addScaledVector(at(a0 * (.55 + .45 * i / 8)), st / 8); stem.push(c.clone()); } tube(stem, heart ? .13 : .42, heart ? .1 : .26);
      const b = P.length / 3; for (let i = 0; i <= na; i++) { const t = i / na, th = a0 + (a1 - a0) * t * t * (heart ? 1 : .6 + .4 * t); if (i) c.addScaledVector(at(th), len / na); at(th); const e = tw * t; S.copy(W0).multiplyScalar(Math.cos(e)).addScaledVector(N.crossVectors(W0, A), Math.sin(e)); N.crossVectors(S, A).normalize();
        const wd = w * (heart ? 1.35 * Math.pow(t, .32) * Math.pow(1 - t, .8) * 1.25 : Math.pow(Math.sin(Math.PI * Math.pow(t, .78)), .78) * (1 - .12 * t)) + .02;
        for (let j = 0; j <= nb; j++) { const u = j / nb * 2 - 1, au = Math.abs(u), back = heart ? -.32 * w * au * au * (1 - t) * (1 - t) * 1.6 : 0, up = wd * (.3 * au - .16 * au * au) + (heart ? .03 : .045) * wd * au * au * Math.sin(t * (heart ? 9 : 17) + u * 2 + sd * 9); P.push(c.x + S.x * u * wd - N.x * up + A.x * back, c.y + S.y * u * wd - N.y * up + A.y * back, c.z + S.z * u * wd - N.z * up + A.z * back); L.push(u, t, sd); if (i < na && j < nb) { const k = b + i * (nb + 1) + j; I.push(k, k + 1, k + nb + 1, k + 1, k + nb + 2, k + nb + 1); } } }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('lf', new T.Float32BufferAttribute(L, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  /* 叶子的颜色画在叶子自己的坐标上（vL：左右、从叶柄到叶尖、哪一片）：中脉和侧脉发亮，两脉之间有一道道浅绿，背面灰一点；
     光从背后照过来会透成黄绿色——窗边那盆就靠这个显得是活的 */
  const plantM = (deep, lite) => {
    const m = solid({ side: T.DoubleSide, roughness: .46, envMapIntensity: .6 }, `if(vL.y<0.){K=${v3('#7d9a55')};}else{float u=abs(vL.x),q=vL.y*9.-u*1.9,f=abs(fract(q)-.5)*2.,vein=smoothstep(.86,1.,f)*smoothstep(1.,.5,u),mid=smoothstep(.07,.02,u),band=smoothstep(.25,.75,1.-f)*smoothstep(.06,.3,u)*smoothstep(.95,.6,u);
      K=mix(${v3(deep)},${v3(lite)},band*.42+.16*vn(vec3(vL.xy*7.,vL.z*9.))+.2*smoothstep(.6,1.,vL.y));K*=.82+.36*vL.z;K=mix(K,${v3('#cfdc9a')},max(mid*.75,vein*.3));K=mix(K,${v3('#b9b765')},smoothstep(.93,1.,u)*.5);hgt=(mid*-.5+vein*-.25+.35*sin(f*1.57))*.09;rgh=vn(vec3(vL.xy*5.,vL.z))*.14;if(!gl_FrontFacing){K=mix(K,${v3('#a9bf95')},.38);rgh+=.25;}}`), old = m.onBeforeCompile;
    m.onBeforeCompile = s => { old(s); s.vertexShader = 'attribute vec3 lf;varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vL=lf;\n#include <begin_vertex>'); s.fragmentShader = 'varying vec3 vL;\n' + s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Leaf(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){RE_Direct_Physical(directLight,geometry,material,reflectedLight);reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*vec3(1.5,1.7,.5)*clamp(-dot(geometry.normal,directLight.direction),0.,1.)*.7;}
#undef RE_Direct
#define RE_Direct RE_Leaf`); }; m.customProgramCacheKey = () => 'plant' + deep + lite; return m;
  };
  return { shreds, worms, moss, dust, flora, scrunchie, plant, plantM };
})();
