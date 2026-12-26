/* 饲主的头。一个大眼睛、波波头的女孩，走“设计师玩偶”的路子：形体简单干净，精细全压在眼睛和头发上。
   放在 models.js 后面、body.js 前面；头的原点在脑袋中间，+z 是脸朝的方向，单位厘米。
   几条不要改回去的规矩：
   - 眼睛是真的眼球，嵌在脸上挖出来的眼窝里，外面有上下眼皮。以前是贴在脸上的黑豆，侧面看是鼓出来的，也没有眼神。
   - 头发是一整片一整片顺着头型往下梳的壳，分绺只靠浅沟和尖尖的发梢；粗绺子拼起来会像一条条泥。
   - 表情幅度要小。让人觉得她活着的是变化的那一下和停顿，不是表情有多细。 */
const Girl = ({ mesh, group, std }) => {
  const { E, C, field } = Sculpt, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), two = f => [-1, 1].flatMap(f), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const SK = '#f8d2bb', BL = '#f2a597', HR = '#3d2a2a', HL = '#7a5146';

  // ---------- 皮肤：明暗交界处透一点红，像光钻进去又出来。没有它，脸就是塑料 ----------
  const skin = solid({ vertexColors: true, roughness: .56, envMapIntensity: .55, emissive: col('#e8a184'), emissiveIntensity: .15 }, 'float n=vn(vO*2.5);K*=.98+.035*n;K+=vec3(.10,.03,.02)*pow(max(0.,1.-abs(normalize(vNormal).z)),3.);');
  { const old = skin.onBeforeCompile; skin.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Skin(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
  float nl=dot(geometry.normal,directLight.direction);vec3 w=vec3(.42,.2,.14),d=clamp((nl+w)/(1.+w),0.,1.);d*=d*(3.-2.*d)*.35+.65;
  RE_Direct_Physical(directLight,geometry,material,reflectedLight);
  reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*(d-clamp(nl,0.,1.));}
#undef RE_Direct
#define RE_Direct RE_Skin`); }; skin.customProgramCacheKey = () => 'girlskin'; }

  // ---------- 头型 ----------
  const EX = 4.45, EY = -2.35, base = [
    E([0, 2, -.9], [10.5, 10.1, 10.7], SK), E([0, -2.8, 1.4], [8.75, 7.5, 8.6], SK, { k: 4 }),
    ...two(s => [E([s * 3.9, -4.9, 4.7], [3.8, 3.3, 3.9], SK, { k: 4 }), E([s * 5.5, -5.1, 7.1], [1.9, 1.3, 1], BL, { k: 2.4, ck: 4.6 })]),
    E([0, -8.2, 4.6], [3.3, 2.3, 3], SK, { k: 5 }), // 下巴：小、圆，脸才是上宽下窄
    C([0, -2.6, 9.4], [0, -4.4, 10.6], .4, .55, SK, { k: 1.5 }), E([0, -4.55, 10.85], [.68, .54, .62], '#f6bba6', { k: .7, ck: 1.5 }), // 鼻子：鼻梁几乎没有，只有一个往上翘的鼻头
    E([0, -6.7, 7.9], [2.8, 2, 1.7], SK, { k: 3.6 }) // 嘴这一块微微鼓一点
  ], K0 = 1.5, F0 = (x, y, z) => field(base, K0, x, y, z), SC = V(0, 1, -.8);
  const cast = (o, d, far) => { let r = far; for (let i = 0; i < 40; i++) { const e = F0(o.x + d.x * r, o.y + d.y * r, o.z + d.z * r); if (e < .004) break; r -= Math.max(e * .9, .004); if (r < 0) break; } return r; };
  // 脸的正面量成一张高度表，五官贴着它放
  const ZN = 45, ZS = .5, ZX = -11, ZY = -12, zMap = new Float32Array(ZN * ZN); let ready = false;
  const zAt = (x, y) => { const a = clamp((x - ZX) / ZS, 0, ZN - 1.001), b = clamp((y - ZY) / ZS, 0, ZN - 1.001), i = a | 0, j = b | 0, q = (m, n) => zMap[n * ZN + m]; return lerp(lerp(q(i, j), q(i + 1, j), a - i), lerp(q(i, j + 1), q(i + 1, j + 1), a - i), b - j); };
  const face = (x, y) => { const z = zAt(x, y), n = V(zAt(x - .4, y) - zAt(x + .4, y), zAt(x, y - .4) - zAt(x, y + .4), .8).normalize(); return { p: V(x, y, z), n }; };

  // ---------- 眼睛的尺寸 ----------
  const RX = 3.25, RY = 3.35, RZ = 2, DZ = -2.1, OW = 2.55; // 眼球半径、往里嵌多深、眼睛半宽
  let headG, hairs, eyeAt, sockZ, flatZ;
  const GE = 48, GS = 7.6 / (GE - 1); // 眼窝附近的高度表

  function build() {
    for (let j = 0; j < ZN; j++) for (let i = 0; i < ZN; i++) { const x = ZX + i * ZS, y = ZY + j * ZS; zMap[j * ZN + i] = cast(V(x, y, 0), V(0, 0, 1), 16); }
    eyeAt = [-1, 1].map(s => { const f = face(s * EX, EY), n = f.n.clone().lerp(V(0, 0, 1), .3).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n); return { p: f.p, n, q }; });
    // 眼窝：从脸上挖掉两个碗，边是软的
    const cut = [-1, 1].map((s, i) => { const { p, n, q } = eyeAt[i], e = new T.Euler().setFromQuaternion(q), c = p.clone().addScaledVector(n, .5); return E(c.toArray(), [2.95, 2.8, 1.7], '#f3bfa9', { sub: 1, paint: 1, k: .55, ck: .9, rot: [e.x, e.y, e.z] }); });
    const full = [...base, ...cut]; headG = Sculpt.mesh(full, { s: LITE ? .42 : .32, k: K0 });
    { // 后脑勺和后颈的发根：头发是一层壳，低头时从背后能看进去，里面要是皮肤色就像秃了一大块。只染脸后面这半边，脖子还是皮肤
      const p = headG.attributes.position, c = headG.attributes.color, d = col(HR).multiplyScalar(.6); for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i), t = ss(1.4, -.4, z + Math.max(0, -y - 2) * .22) * ss(-9.6, -8.3, y - x * .12); if (t > 0) c.setXYZ(i, lerp(c.getX(i), d.r, t), lerp(c.getY(i), d.g, t), lerp(c.getZ(i), d.b, t)); } }
    const tab = parts => eyeAt.map(({ p, n, q }) => { const M = new Float32Array(GE * GE), o = V(), d = n.clone().negate(); for (let j = 0; j < GE; j++) for (let i = 0; i < GE; i++) { o.set(-3.8 + i * GS, -3.8 + j * GS, 2.5).applyQuaternion(q).add(p); let r = 0; for (let k = 0; k < 40; k++) { const e = field(parts, K0, o.x + d.x * r, o.y + d.y * r, o.z + d.z * r); if (e < .006 || r > 6) break; r += Math.max(e * .85, .006); } M[j * GE + i] = 2.5 - r; } return M; }); sockZ = tab(full); flatZ = tab(base); /* 没挖眼窝之前，脸在这里有多高：闭眼时眼皮落在这个高度，不然会看到一圈眼窝的边，像面具上补了两个洞 */
    hairs = mkHair();
  }

  // ---------- 头发 ----------
  const hairFlow = { value: V() }; // 头一动，发梢往反方向飘
  const hairM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, envMapIntensity: .3, side: T.DoubleSide });
  hairM.onBeforeCompile = s => {
    s.uniforms.uFlow = hairFlow;
    s.vertexShader = 'attribute vec3 comb,hq;uniform vec3 uFlow;varying vec3 vT,vH;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+uFlow*hq.z*hq.z*3.4;vT=(modelViewMatrix*vec4(comb,0.)).xyz;vH=hq;');
    s.fragmentShader = 'varying vec3 vT,vH;float hs=0.;\n' + NOISE + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        {float f1=1.-smoothstep(.35,1.1,fwidth(vH.x)*9.),f2=1.-smoothstep(.35,1.1,fwidth(vH.x)*24.);
        float a=vn(vec3(vH.x*3.2,vH.y*.07,1.)),b=vn(vec3(vH.x*9.,vH.y*.12,5.)),c=vn(vec3(vH.x*24.,vH.y*.2,9.));hs=a*.42+mix(.5,b,f1)*.36+mix(.5,c,f2)*.22;
        diffuseColor.rgb*=.52+.96*hs;diffuseColor.rgb*=gl_FrontFacing?1.:.42;}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bmp(-vViewPosition,normal,hs*.11);')
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
vec3 kk(vec3 T,vec3 N,vec3 V,vec3 L,vec3 alb){vec3 h=normalize(L+V);float j=(hs-.5)*.5,a=dot(normalize(T+N*(j-.12)),h),b=dot(normalize(T+N*(j+.18)),h);return vec3(.17,.15,.14)*pow(max(0.,1.-a*a),70.)+alb*.75*pow(max(0.,1.-b*b),14.);}
void RE_HairS(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){vec3 L=directLight.direction;float nl=dot(geometry.normal,L),d=clamp((nl+.25)/1.25,0.,1.);
  reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*d*(gl_FrontFacing?1.:.3);if(gl_FrontFacing)reflectedLight.directSpecular+=directLight.color*kk(normalize(vT),geometry.normal,geometry.viewDir,L,material.diffuseColor)*smoothstep(-.05,.45,nl);}
#undef RE_Direct
#define RE_Direct RE_HairS`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
if(gl_FrontFacing){vec3 up=normalize((viewMatrix*vec4(.3,1.,.25,0.)).xyz);reflectedLight.indirectSpecular+=irradiance*RECIPROCAL_PI*2.2*kk(normalize(vT),geometry.normal,geometry.viewDir,up,material.diffuseColor);
float rm=pow(1.-abs(dot(geometry.normal,geometry.viewDir)),3.);reflectedLight.indirectDiffuse*=1.+rm*.8;}`);
  }; hairM.customProgramCacheKey = () => 'girlhair';

  function mkHair() {
    const U0 = V(.1, 1, -.12).normalize(), GA = 72, GP = 40, R = new Float32Array(GA * GP);
    for (let e = 0; e < GP; e++) for (let a = 0; a < GA; a++) { const th = (e + .5) / GP * Math.PI, az = a / GA * TAU; R[e * GA + a] = cast(SC, V(Math.sin(az) * Math.sin(th), Math.cos(th), Math.cos(az) * Math.sin(th)), 17); }
    const rad = d => { const a = ((Math.atan2(d.x, d.z) / TAU + 1) % 1) * GA, e = clamp(Math.acos(clamp(d.y, -1, 1)) / Math.PI * GP - .5, 0, GP - 1.001), i = Math.floor(a), j = Math.floor(e), g = (x, y) => R[y * GA + x % GA]; return lerp(lerp(g(i, j), g(i + 1, j), a - i), lerp(g(i, j + 1), g(i + 1, j + 1), a - i), e - j); };
    const slerp = (a, b, t) => { const th = a.angleTo(b), s = Math.sin(th) || 1; return a.clone().multiplyScalar(Math.sin((1 - t) * th) / s).addScaledVector(b, Math.sin(t * th) / s); };
    const curve = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, u] = pts[i], [b, v] = pts[i + 1], t = clamp((x - a) / (b - a), 0, 1), k = t * t * (3 - 2 * t); return u + (v - u) * k; };
    let seed = 7; const rn = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, c0 = col(HR), c1 = col(HL), kc = new T.Color();
    const SW = .75; // 发旋附近往一个方向拧一点，不然头顶像一把伞
    /* 一片头发：u 从一边走到另一边，t 从发旋走到发梢。
       az(u,t) 这一根走到哪个方位；end(u) 发梢多低；o(u,t) 离头皮多厚；cuts 分成几绺（0–1 的边界）；notch 发梢缺口多深；ridge 每绺中间鼓多高；
       hang：到耳朵那么高以后垂下来，发梢往里扣。算完顺着头发抹几遍，头顶和垂下来的那段才接得顺 */
    function sheet({ n, m, az, end, o, cuts = [0, 1], notch = 0, ridge, hang, tone = 1, curl = 1, sd }) {
      const P = [], K = [], Q = [], I = []; sd ||= cuts.map(() => rn());
      for (let i = 0; i <= n; i++) {
        const u = i / n; let c = 0; while (c < cuts.length - 2 && u > cuts[c + 1]) c++; const q = clamp((u - cuts[c]) / (cuts[c + 1] - cuts[c]) * 2 - 1, -1, 1), dome = Math.sqrt(Math.max(0, 1 - q * q)), pk = clamp(q - (sd[c] - .5) * .7, -1, 1), y1 = end(u) + notch * Math.abs(pk) * (.5 + sd[c]) - notch * .4 * (sd[c] - .5), L = [];
        const elv = y => Math.asin(clamp((y - SC.y) / 11.4, -.97, .97));
        for (let j = 0; j <= m; j++) {
          const t = j / m, a = az(u, t) + SW * Math.pow(1 - Math.min(1, t * (hang ? 1.6 : 1.1)), 2), k = o(u, t) + ridge * (dome - .6) * ss(.02, .6, t), dir = el => V(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el));
          if (!hang) { const d = slerp(U0, dir(elv(y1)), t).normalize(); L.push(d.clone().multiplyScalar(rad(d) + k).add(SC)); continue; }
          const yE = 1.2, L1 = 13, L2 = Math.max(.5, yE - y1), T1 = L1 / (L1 + L2), d = slerp(U0, dir(elv(yE)), Math.min(1, t / T1)).normalize(), b = d.clone().multiplyScalar(rad(d) + k).add(SC); if (t <= T1) { L.push(b); continue; }
          const v = (t - T1) / (1 - T1), h = 1 + .085 * Math.sin(Math.min(1, v * 1.25) * Math.PI * .6) - .2 * curl * ss(.45, 1.05, v) ** 1.4; L.push(V(b.x * h, lerp(yE, y1, v) - .35 * Math.sin(v * Math.PI), (b.z + 1.2) * h - 1.2));
        }
        for (let r = 0; r < (hang ? 14 : 3); r++) for (let j = 5; j < m; j++) L[j].multiplyScalar(.5).addScaledVector(L[j - 1], .25).addScaledVector(L[j + 1], .25);
        L.forEach((p, j) => {
          const t = j / m; P.push(p.x, p.y, p.z); Q.push(az(u, t) * 11 + sd[c] * 40, t * 24 + sd[c] * 9, hang ? ss(.45, 1, t) : t * t * .3);
          kc.copy(c0).lerp(c1, .1 + .34 * sd[c] + .3 * ss(.55, 1, t)).multiplyScalar(tone * lerp(1, .5 + .5 * dome, ss(.08, .5, t)) * lerp(.8, 1, ss(0, .12, t))); K.push(kc.r, kc.g, kc.b);
          if (i < n && j < m) { const a0 = i * (m + 1) + j, b0 = a0 + m + 1; I.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0); }
        });
      }
      return { P, K, Q, I, n, m };
    }
    function bake(list) { // 几十片并成一个网格，只画一次
      const P = [], N = [], K = [], Q = [], M = [], I = [], A = V(), D = V(); let base = 0;
      for (const { P: p, K: k, Q: q, I: ix, n, m } of list) {
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); let nn = g.attributes.normal, out = 0; for (let i = 0; i < nn.count; i += 7) out += nn.getX(i) * p[i * 3] + nn.getY(i) * (p[i * 3 + 1] - 1) + nn.getZ(i) * (p[i * 3 + 2] + 1); const flip = out < 0;
        for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const e = i * (m + 1) + j, b = i * (m + 1) + Math.min(j, m - 1); A.fromBufferAttribute(nn, e).multiplyScalar(flip ? -1 : 1); if (j < 4) { D.set(p[e * 3], p[e * 3 + 1], p[e * 3 + 2]).sub(SC).normalize(); A.lerp(D, 1 - j / 4).normalize(); } N.push(A.x, A.y, A.z); D.set(p[b * 3 + 3] - p[b * 3], p[b * 3 + 4] - p[b * 3 + 1], p[b * 3 + 5] - p[b * 3 + 2]).normalize(); M.push(D.x, D.y, D.z); } // 发旋上所有方向汇到一点，法线直接朝外，不然是一颗星星
        for (let i = 0; i < ix.length; i += 3) flip ? I.push(base + ix[i], base + ix[i + 2], base + ix[i + 1]) : I.push(base + ix[i], base + ix[i + 1], base + ix[i + 2]); for (const [a, b] of [[P, p], [K, k], [Q, q]]) for (const v of b) a.push(v); base += p.length / 3;
      }
      const g = new T.BufferGeometry(); [['position', P], ['normal', N], ['color', K], ['hq', Q], ['comb', M]].forEach(([k, a]) => g.setAttribute(k, new T.Float32BufferAttribute(a, 3))); g.setIndex(I); return g;
    }
    const q = LITE ? .6 : 1, N = v => Math.round(v * q), even = (n, j) => Array.from({ length: n + 1 }, (_, i) => i === 0 ? 0 : i === n ? 1 : (i + (rn() - .5) * j) / n), back = u => 1 - Math.abs(u * 2 - 1), hem = a => curve([[0, -9.2], [.7, -9.6], [1.3, -9.5], [Math.PI, -8.6]], Math.abs(Math.abs(a) - Math.PI) > 0 ? Math.min(Math.abs(a), TAU - Math.abs(a)) : Math.PI);
    const edge = t => curve([[0, .5], [.45, .74], [.75, .84], [1, .9]], t), full = w => (u, t) => lerp(edge(t) + w, TAU - edge(t) - w, u);
    // 一绺：两头尖的叶子，薄薄一片搭在底层上。c 落在哪个方位，w 多宽，dr 发梢往旁边飘多少
    const leaf = ({ c, w, end, o, hang, dr = 0, from = 0, m = 30, ridge = .42, tone = 1, curl = 1 }) => { const e = [rn()]; return sheet({ n: N(12), m: N(m), az: (u, t) => c * (hang ? 1 : lerp(from, 1, ss(0, .7, t))) + dr * t * t * t + (u - .5) * w * Math.pow(Math.max(.0, 1 - Math.pow(t, 3.2)), .8), end: () => end, o: (u, t) => o + .22 * Math.sin(t * Math.PI) - .1 * t, ridge, hang, tone, curl, sd: [e[0], e[0]] }); };
    const L = [
      sheet({ n: N(200), m: N(30), az: full(.12), end: u => hem(lerp(.9, TAU - .9, u)) + .9, o: () => .3, cuts: even(22, .5), notch: .5, ridge: .12, hang: 1, tone: .5 }), // 里层，压暗，缝里看见的是它
      sheet({ n: N(420), m: N(42), az: full(.02), end: u => hem(lerp(.9, TAU - .9, u)) + .2, o: (u, t) => .72, cuts: even(19, .8), notch: 1.5, ridge: .3, hang: 1 }),
      sheet({ n: N(150), m: N(24), az: (u, t) => (u * 2 - 1) * lerp(.72, .86, t), end: u => curve([[0, 3.1], [.55, 2.6], [1, .8]], Math.abs(u * 2 - 1)), o: (u, t) => lerp(.75, .4, t), cuts: even(11, .7), notch: 1.1, ridge: .14, tone: .6 })
    ];
    const NB = 17; for (let i = 0; i < NB; i++) { const c = lerp(1.05, TAU - 1.05, (i + .5 + (rn() - .5) * .6) / NB); L.push(leaf({ c, w: .4 + .26 * rn(), end: hem(c) - .5 + 1.3 * rn(), o: .98 + .24 * rn(), hang: 1, dr: (rn() - .5) * .16, m: 38, ridge: .36, curl: .8 + .4 * rn() })); }
    // 刘海：从头顶偏一侧分开往两边落，中间短、两边长，最外面两绺一直垂到脸颊
    const FR = [[-.8, .34, .2], [-.62, .36, 1.9], [-.42, .36, 1.5], [-.24, .32, 2.5], [-.05, .36, 1.9], [.13, .3, 2.7], [.3, .36, 1.8], [.5, .36, 1.6], [.68, .34, 1.7], [.83, .32, .1], [-.33, .2, 1.1], [.41, .2, 1]];
    FR.forEach(([c, w, end], i) => L.push(leaf({ c, w, end, o: 1.02 + (i % 2) * .2 + .1 * rn(), dr: (c > .1 ? 1 : -1) * .05 + (rn() - .5) * .08, from: .72, m: 30, ridge: .34 })));
    [-1, 1].forEach(s => { L.push(leaf({ c: s * .97, w: .36, end: -8.3, o: 1.2, hang: 1, dr: s * -.06, m: 38, ridge: .4, curl: .5 }), leaf({ c: s * .9, w: .2, end: -5.6, o: 1.36, hang: 1, dr: s * -.05, m: 34, ridge: .3, curl: .4 })); });
    { const c = .92, el = .3, d = V(Math.sin(c) * Math.cos(el), Math.sin(el), Math.cos(c) * Math.cos(el)); clipAt = { p: d.clone().multiplyScalar(rad(d) + 1.55).add(SC), n: d.clone().add(V(0, .1, .25)).normalize() }; }
    return [bake(L)];
  }
  // 发夹：一朵向日葵，和跑轮是一对
  let clipAt, petals; function clip(h) {
    const g = group(h, clipAt.p.x, clipAt.p.y, clipAt.p.z); g.quaternion.setFromUnitVectors(V(0, 0, 1), clipAt.n); g.rotateZ(.2); if (!petals) { // 花瓣并成一个模型：一片一片画的话，光一个发夹每帧就要多画四十多次
      const P = [], N = [], K = [], I = [], o = new T.Object3D(), pg = new T.SphereGeometry(1, 14, 8); o.rotation.order = 'ZYX';
      for (let i = 0; i < 22; i++) { const u = i % 2, t = i / 22 * TAU, k = col(u ? '#f4bd3c' : '#e39a27'), b = P.length / 3; o.position.set(Math.cos(t) * 1.32, Math.sin(t) * 1.32, u ? .1 : -.06); o.scale.set(.72, .3, .12); o.rotation.set(0, -.22, t); o.updateMatrix(); const q = pg.clone().applyMatrix4(o.matrix), n = q.attributes.position.count; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let j = 0; j < n; j++) K.push(k.r, k.g, k.b); for (const j of q.index.array) I.push(j + b); }
      petals = new T.BufferGeometry(); [['position', P], ['normal', N], ['color', K]].forEach(([n, v]) => petals.setAttribute(n, new T.Float32BufferAttribute(v, 3))); petals.setIndex(I);
    } mesh(petals, std('#ffffff', { roughness: .5, vertexColors: true }), g);
    const m = mesh(new T.SphereGeometry(1, 28, 14), solid({ color: col('#5d3a20'), roughness: .75 }, 'vec2 q=vO.xy*7.;float k=length(fract(q)-.5);K*=.7+.7*smoothstep(.5,.15,k);hgt=smoothstep(.45,.1,k)*.05;'), g, 0, 0, .06); m.scale.set(.86, .86, .34);
  }

  const MOOD = {
    calm: { b0: 0, b1: 0, b2: 0, lid: 0, low: 0, dr: 0, joy: 0, sz: 1, w: 1.5, c: .3, u: 0, d: 0, k: 0 }, // 平静
    surprise: { b0: .5, b1: .85, b2: .6, lid: -.12, sz: .9, w: .8, c: 0, u: .5, d: .8, k0: 420 }, // 惊讶：只有它是一下子跳出来的
    worry: { b0: 1.2, b1: .7, b2: -.35, lid: -.1, dr: .42, sz: .96, w: .6, c: -.12, u: .28, d: .5, k0: 300 }, // 慌了：在外面找到你的那一下。眉心高高抬起、外眼角往下掉；只睁大眼睛的话，从下往上看是在瞪人
    relief: { b0: .9, b1: .5, b2: -.3, lid: .05, low: .14, dr: .2, w: 1.35, c: .36 }, // 松一口气
    smirk: { b0: .15, b1: .35, b2: .25, lid: .12, low: .22, w: 1.45, c: .5, k: .3 }, // 忍着笑
    tender: { b0: .6, b1: .3, b2: -.2, lid: .16, low: .16, dr: .12, w: 1.35, c: .42 }, // 舍不得：眉心抬起来，嘴角还是往上的，不能像要哭
    sleepy: { b0: .3, b1: .1, b2: -.4, lid: .46, dr: .16, w: 1, c: .2 }, // 困
    shut: { b0: .5, b1: .2, b2: -.25, lid: 1, dr: .05, w: 1.1, c: .3 } // 闭着眼：呼一口气，或者睡着了
  };
  const lashM = std('#33201d', { roughness: .55 }), creaseM = std('#dd9d88', { roughness: .7 }), browM = std('#644a41', { roughness: .9 }), lipM = std('#b0564f', { roughness: .5 }), lowM = std('#eda394', { roughness: .4 });

  function eyeMat() {
    const U = { uG: { value: new T.Vector4(0, 0, 1, 2) } }, m = solid({ roughness: .1, envMapIntensity: .35 }, 'IRIS'), old = `
      vec2 p=vO.xy-uG.xy;float R=2.08*uG.z,r=length(p*vec2(1.03,1.)),q=r/R,a=atan(p.y,p.x);
      float fi=vn(vec3(cos(a)*7.,sin(a)*7.,r*.9))*.6+vn(vec3(cos(a)*17.,sin(a)*17.,r*1.6+4.))*.4;
      vec3 W=${v3('#fbf3ec')}*mix(.62,1.,smoothstep(2.9,1.3,length(vO.xy)));W=mix(W,W*vec3(1.,.86,.8),smoothstep(1.5,2.6,length(vO.xy)));
      vec3 I=mix(${v3('#6b3a22')},${v3('#26110b')},smoothstep(-.8,.55,p.y/R));
      I=mix(I,${v3('#cf8448')},smoothstep(.1,-.95,p.y/R)*smoothstep(.36,.6,q)*smoothstep(1.02,.7,q)*(.35+.9*fi));
      I*=.62+.75*fi;I*=mix(1.,.2,smoothstep(.76,1.,q));I=mix(I,vec3(.008,.005,.006),smoothstep(.47,.39,q));
      K=mix(W,I,smoothstep(1.03,.96,q));K*=1.-.62*smoothstep(-1.15,.05,vO.y-uG.w);`;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = 'varying vec3 vO;uniform vec4 uG;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nvec3 K=vec3(1.),irE=vec3(0.);{${old}irE=mix(W*.22,I,smoothstep(1.03,.9,q))*smoothstep(.06,-.3,vO.y-uG.w);}diffuseColor.rgb=K;`)
        // 高光：一大一小，两只眼睛都在同一边。暗处也留着，眼睛才是活的
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{vec2 p=vO.xy-uG.xy*.72;float h=smoothstep(.54,.46,length((p-vec2(.66,.82))*vec2(1.,.86)))+.75*smoothstep(.25,.19,length(p-vec2(-.72,-.78)))+.10*smoothstep(1.5,.2,length((p-vec2(0.,-1.05))*vec2(.8,1.3)));totalEmissiveRadiance+=irE*.38+vec3(1.,.985,.96)*h*.92*smoothstep(.06,-.1,vO.y-uG.w);}`);
    }; m.customProgramCacheKey = () => 'girleye'; return [m, U.uG.value];
  }

  const rimX = i => -Math.cos(i / 20 * Math.PI) * 3.6, rimY = x => 3.55 * Math.sqrt(Math.max(0, 1 - (x / 3.6) ** 2)); // 眼皮外沿：绕着眼窝的一圈
  function mkHead(awake) {
    if (!ready) { build(); ready = true; }
    const h = new T.Group(); mesh(headG, skin, h); hairs.forEach(g => { const m = mesh(g, hairM, h); m.frustumCulled = false; }); clip(h);
    const dyn = (n, S, mat, p, side) => { const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * (S + 1) * 3), N = new Float32Array(P.length), ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; side ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(ix); const m = mesh(g, mat, p); m.castShadow = false; m.frustumCulled = false; return { m, g, P, N, done() { g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } }; };
    // 软条：给一串点和法线、每处多粗，重新铺一遍；fl 压扁多少
    const rod = (n, mat, p, fl = 1) => { const S = 7, d = dyn(n, S, mat, p), t = V(), b = V(); return { m: d.m, lay(at, wd) { const Cc = Array.from({ length: n + 1 }, (_, i) => at(i / n)); Cc.forEach((q, i) => { t.subVectors(Cc[Math.min(n, i + 1)].p, Cc[Math.max(0, i - 1)].p).normalize(); b.crossVectors(q.n, t).normalize(); const w = wd(i / n); for (let j = 0; j <= S; j++) { const a = j / S * TAU, c = Math.cos(a), s = Math.sin(a), k = (i * (S + 1) + j) * 3; for (const [o, e] of [[0, 'x'], [1, 'y'], [2, 'z']]) { d.N[k + o] = q.n[e] * c + b[e] * s; d.P[k + o] = q.p[e] + (q.n[e] * c * fl + b[e] * s) * w; } } }); d.done(); } }; };
    const spline = pts => { const L = pts.length - 1; return u => { const f = u * L, i = Math.min(L - 1, f | 0), k = f - i, q = j => pts[clamp(j, 0, L)]; return [0, 1].map(c => { const [a, b, d, e] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return .5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k); }); }; };
    const onFace = (pts, off) => { const f = spline(pts); return u => { const q = face(...f(u)); q.p.addScaledVector(q.n, off); return q; }; };
    const taper = (r, a = .5, pw = 2) => u => r * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u < a ? (a - u) / a : (u - a) / (1 - a)), pw)), .6) + .012;

    const [eyeM, G] = eyeMat(), ballG = new T.SphereGeometry(1, 40, 28).scale(RX, RY, RZ);
    let shutK = 0; const eyes = [-1, 1].map((s, i) => {
      const { p, q } = eyeAt[i], e = group(h, p.x, p.y, p.z); e.quaternion.copy(q); mesh(ballG, eyeM, e, 0, 0, DZ, false);
      const bz = (x, y, o) => DZ + (RZ + o) * Math.sqrt(Math.max(0, 1 - (x / (RX + o)) ** 2 - (y / (RY + o)) ** 2)), tz = (T0, x, y) => { const a = clamp((x + 3.8) / GS, 0, GE - 1.001), b = clamp((y + 3.8) / GS, 0, GE - 1.001), m = a | 0, n = b | 0, z = (u, v) => T0[i][v * GE + u]; return lerp(lerp(z(m, n), z(m + 1, n), a - m), lerp(z(m, n + 1), z(m + 1, n + 1), a - m), b - n); };
      const on = (x, y, o) => { const f = lz, z = f(x, y), n = V(f(x - .15, y) - f(x + .15, y), f(x, y - .15) - f(x, y + .15), .3).normalize(); return { p: V(x, y, z).addScaledVector(n, o), n }; };
      const lz = (x, y) => { const a = bz(x, y, .12), b = tz(sockZ, x, y), q = Math.max(.9 - Math.abs(a - b), 0) / .9, L = Math.max(a, b) + q * q * .225; if (!shutK) return L; const r = Math.hypot(x / 3.6, y / 3.55); return lerp(L, tz(flatZ, x, y) + .16 * Math.max(0, 1 - r * r), shutK * (1 - ss(.9, 1, r))); }; // 眼皮：盖在眼球上，到边上顺着眼窝长进脸里，闭眼时才看不到一个圆盘
      return { s, e, lz, on, up: dyn(20, 7, skin, e, 1), dn: dyn(20, 5, skin, e), lash: rod(26, lashM, e, .7), hair: [0, 1, 2].map(() => rod(6, lashM, e, .8)), crease: rod(18, creaseM, e, .5), low: rod(12, creaseM, e, .5), brow: rod(16, browM, h, .55) };
    });
    { // 眼皮的颜色：外沿直接取脸上那一点的颜色（腮红也在里面），越往睫毛越粉一点，接缝才看不出来
      const P = headG.attributes.position, Cc = headG.attributes.color, o = V(), k = col('#f1bba6'); eyes.forEach((q, e) => [q.up, q.dn].forEach((d, w) => { const n = d.P.length / 3, a = new Float32Array(n * 3), S = w ? 6 : 8; for (let i = 0; i <= 20; i++) { const x = rimX(i), y = (w ? -1 : 1) * rimY(x); o.set(x, y, q.lz(x, y)).applyQuaternion(eyeAt[e].q).add(eyeAt[e].p); let best = 1e9, bi = 0; for (let v = 0; v < P.count; v++) { const D = (P.getX(v) - o.x) ** 2 + (P.getY(v) - o.y) ** 2 + (P.getZ(v) - o.z) ** 2; if (D < best) { best = D; bi = v; } } const c = new T.Color(Cc.getX(bi), Cc.getY(bi), Cc.getZ(bi)); for (let j = 0; j < S; j++) { const z = c.clone().lerp(k, .5 * (j / (S - 1)) ** 1.5); a.set([z.r, z.g, z.b], (i * S + j) * 3); } } d.g.setAttribute('color', new T.BufferAttribute(a, 3)); d.g.setAttribute('fur', new T.BufferAttribute(new Float32Array(n), 1)); }));
    }
    const lip = rod(22, lipM, h, .5), low = rod(16, lowM, h, .4), MW = 16, MH = 7;
    const maw = mesh(new T.PlaneGeometry(1, 1, MW, MH), std('#ffffff', { roughness: .5, vertexColors: true }), h); { const P = maw.geometry.attributes.position.count, a = new Float32Array(P * 3); for (let i = 0; i < P; i++) { const v = (i / (MW + 1) | 0) / MH, k = v < .2 ? col('#fff6ee') : col('#7a2f33').lerp(col('#e0817f'), clamp((v - .5) * 2.2, 0, 1)); a.set([k.r, k.g, k.b], i * 3); } maw.geometry.setAttribute('color', new T.BufferAttribute(a, 3)); } maw.castShadow = false; maw.frustumCulled = false;

    /* ---------- 表情 ----------
       b 眉毛里端、中间、外端各抬多高；lid 上眼皮盖住多少（1 闭上，负的是瞪大），low 下眼皮抬多少，dr 外眼角耷拉多少；joy 眼睛笑弯；sz 瞳仁大小；
       嘴：w 半宽，c 嘴角往上弯多少，u、d 张开时往上、往下多大，k 哪边嘴角更高 */
    const now = { ...MOOD.calm }, vel = {}, KEY = Object.keys(now); let to = MOOD.calm, name = 'calm', mt = 0, clock = Math.random() * 9, wink = 2, gx = 0, gy = 0, sx = 0, sy = 0, sT = 0, talk = 0, drawn = '';
    function draw(shut = 0) {
      const n = now, joy = clamp(n.joy, 0, 1), gd = ss(.12, .55, -gy) /* 眼睛往下看时，上眼皮跟着垂一点、眉心抬起来，是低头看小东西的样子；不跟着动就成了从眉毛底下瞪人 */, lid = Math.max(n.lid, shut, joy, gd * .2 + n.lid * .4), qf = v => v.toFixed(3), key = [...KEY.map(k => qf(n[k])), qf(shut), qf(gx), qf(gy), qf(talk)].join(); if (key === drawn) return; drawn = key;
      const cl = clamp(lid, 0, 1); shutK = ss(.35, 1, cl); const k = x => Math.max(0, 1 - (x / OW) ** 2);
      G.set(gx, gy, n.sz, lerp(2.15, -1.3, cl));
      eyes.forEach(q => {
        const { s, on, lz } = q, shutY = x => lerp(-1.15 - .5 * k(x), -.95 + 1.15 * k(x), joy) - .12 * s * x * (1 - joy), topY = x => (1.92 - Math.min(0, lid) * 1.6) * Math.pow(k(x * (s * x > 0 ? .97 : 1.02)), .52) + .16 * s * x - .05, hi = x => lerp(topY(x), shutY(x), cl) - (n.dr + gd * .34 * ss(0, .06, cl)) * s * x * (1 - joy) * .7, lo = x => lerp(-2.12 * Math.pow(k(x), .55) + .06 * s * x + n.low * 1.5 * k(x), shutY(x), Math.max(joy, ss(.55, 1, cl)));
        [[q.up, 7, 3.3, hi], [q.dn, 5, -3.3, lo]].forEach(([d, S, y0, f]) => { for (let i = 0; i <= 20; i++) { const x = rimX(i), yr = Math.sign(y0) * rimY(x), y1 = Math.abs(yr) < .05 ? yr : clamp(f(clamp(x, -OW, OW)), -rimY(x), rimY(x)); for (let j = 0; j <= S; j++) { const y = lerp(yr, y1, j / S), a = (i * (S + 1) + j) * 3, z = lz(x, y), nx = lz(x - .22, y) - lz(x + .22, y), ny = lz(x, y - .22) - lz(x, y + .22), l = Math.hypot(nx, ny, .44); d.P.set([x, y, z + (j ? .015 : -.05)], a); d.N.set([nx / l, ny / l, .44 / l], a); } } d.done(); });
        const lx = u => s * lerp(-2.42, 3.05, u), ly = x => { const o = s * x, w = Math.max(0, o - 2.35); return hi(clamp(x, -OW, OW)) + w * lerp(.55, -.35, cl); };
        q.lash.lay(u => { const x = lx(u); return on(x, ly(x), .05); }, u => lerp(.09, .27, ss(0, .62, u)) * (1 - ss(.72, 1, u) * .93) * lerp(1, .8, cl));
        q.hair.forEach((r, i) => { const x0 = s * [1.55, 2.12, 2.6][i], y0 = ly(x0), L = [.62, .78, .8][i], dx = s * [.36, .55, .75][i], dy = lerp([.9, .72, .42][i], [-.8, -.62, -.4][i], cl); r.lay(u => on(x0 + dx * L * u, y0 + dy * L * u + .16 * u * u * (1 - 2 * cl), .06 + .2 * u), u => .115 * (1 - u) + .01); });
        q.crease.lay(u => { const x = s * lerp(-1.9, 2.5, u), y = topY(clamp(x, -OW, OW)) + lerp(.5, .1, cl); return on(x, y, .005); }, u => (.045 * Math.sin(Math.PI * clamp(u, 0, 1)) + .004) * (1 - shutK)); // 双眼皮那道：整条贴在皮上。以前半埋着，瞪眼时只露出中间一小截，像脸上沾了根毛
        q.low.lay(u => { const x = s * lerp(-1.2, 2.35, u); return on(x, lo(clamp(x, -OW, OW)) - .06, .02); }, u => .075 * Math.sin(Math.PI * u * .92) + .004);
        const bx = s * n.k * .4; q.brow.lay(onFace([[2.5, 1.4 + n.b0 + gd * .7], [4.4, 1.8 + n.b1 + bx + gd * .3], [6.1, 1.3 + n.b2 + bx], [7, .66 + n.b2 + bx]].map(([x, y]) => [s * x, y]), .05), u => .34 * Math.pow(Math.max(0, 1 - u), .45) * ss(-.03, .3, u) + .01);
      });
      const open = talk * .6, w = n.w * (1 - open * .25), Y = (x, k) => -7 + n.c * x * x * .62 * (1 + n.k * Math.sign(x)) + k * Math.pow(Math.max(0, 1 - (x / w) ** 2), .6), u = n.u + open * .15, d = n.d + open, X7 = [-1, -.6, -.2, .2, .6, 1];
      lip.lay(onFace(X7.map(t => [t * w, Y(t * w, u)]), .03), taper(.115, .5, 5));
      low.lay(onFace(X7.map(t => [t * w * .52, Y(t * w * .52, -d) - .3]), -.05), u => taper(.2)(u) * ss(.62, 1.1, w)); // 下唇的影子：嘴缩成“o”时不画，不然像下巴上沾了东西
      maw.visible = u + d > .06; if (maw.visible) { const P = maw.geometry.attributes.position, N = maw.geometry.attributes.normal; for (let i = 0; i <= MW; i++) { const x = (i / MW * 2 - 1) * w; for (let j = 0; j <= MH; j++) { const y = lerp(Y(x, u), Y(x, -d), j / MH), f = face(x, y), k = j * (MW + 1) + i; P.setXYZ(k, f.p.x + f.n.x * .04, f.p.y + f.n.y * .04, f.p.z + f.n.z * .04); N.setXYZ(k, f.n.x, f.n.y, f.n.z); } } P.needsUpdate = N.needsUpdate = true; }
    }
    h.mood = (m, now2) => { if (m === name) return; name = m; to = MOOD[m]; mt = 0; if (now2) { Object.assign(now, MOOD.calm, to); draw(); } };
    h.say = d => { h.sayT = d; }; h.sayT = 0; // 说话：嘴一张一合这么多秒
    // ex、ey：眼睛比头先转过去多少。人看东西是眼睛先到、头再跟上；头转到底了，眼睛还能再看过去一点
    h.tick = (dt, ex = 0, ey = 0) => {
      clock += dt; mt += dt; const g = { ...MOOD.calm, ...to }, K = to.k0 || 150, D = 2 * Math.sqrt(K) * .8;
      if (name === 'relief') { g.lid = mt < .8 ? 1 : .05; g.joy = mt > 1.45 && mt < 3.4 ? 1 : 0; g.d = mt < 1 ? .5 : 0; } // 先闭上眼呼出一口气，睁开看你一眼，再笑出来。半睁着眼笑像在得意，不像松了口气
      if (name === 'smirk') { const q = (clock * .37) % 1; g.joy = mt > .5 && q < .34 ? 1 : 0; g.c += Math.sin(clock * 17) * .04 * (q < .34 ? 1 : .3); } // 憋着笑：嘴角一直在抖，隔一会儿眼睛就弯了
      if (name === 'sleepy') g.lid += Math.sin(clock * .9) * .1;
      for (const k of KEY) { let v = vel[k] || 0; const n = Math.max(1, Math.ceil(dt / .012)), d = dt / n; for (let i = 0; i < n; i++) { v += ((g[k] - now[k]) * K - v * D) * d; now[k] += v * d; } vel[k] = v; } now.w = Math.max(.3, now.w); now.u = Math.max(0, now.u); now.d = Math.max(0, now.d);
      if ((sT -= dt) < 0) { sT = .6 + Math.random() * 2.2; sx = (Math.random() - .5) * .2; sy = (Math.random() - .5) * .12; } const e = 1 - Math.exp(-dt * 22); gx = lerp(gx, clamp(ex * 1.15 + sx, -.72, .72), e); gy = lerp(gy, clamp(-ey * .9 + sy, -.6, .45), e);
      h.sayT = Math.max(0, h.sayT - dt); talk = lerp(talk, h.sayT > 0 ? Math.max(0, .35 + .5 * Math.sin(clock * 19) + .3 * Math.sin(clock * 7.3)) : 0, 1 - Math.exp(-dt * 26));
      if ((wink -= dt) < -.16) wink = Math.random() < .2 ? .12 : 1.8 + Math.random() * 3.6; draw(wink < 0 ? Math.sin(clamp(-wink / .16, 0, 1) * Math.PI) * 1.2 : 0);
    };
    // 直接摆一个睁眼程度，不走表情（睡着的头、拍照用）。o：0 闭 … 1 睁；joy：笑成两道弯
    h.setLids = (o, joy) => { name = ''; to = { lid: o > .24 ? clamp((.95 - o) * .8, 0, .7) : 1, joy: joy ? 1 : 0 }; Object.assign(now, MOOD.calm, to); draw(); }; h.setLids(awake ? .95 : 0); return h;
  }
  return { mkHead, hairFlow, skin, SK, BL, HR };
};
