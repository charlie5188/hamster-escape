/* 饲主的头。日系插画里的少女：小尖下巴、几乎看不见的鼻子、又大又透的眼睛，一头搭在肩上的中长发。
   放在 models.js 后面、body.js 前面；头的原点在脑袋中间，+z 是脸朝的方向，单位厘米。
   几条不要改回去的规矩：
   - 眼睛是凹进脸里半厘米的一片，不是圆球；眼皮和脸是平的。眼球一鼓出来，眼睛周围就有一圈肿眼泡，像玩偶，不像插画。
   - 头发是一片片两头尖的发束，底下垫一层暗的。粗绺子拼起来会像一条条泥。
   - 肩膀以上的头发跟着头走，往下的会自己垂（strands）：低头时从脸两边滑下来，碰到肩膀和手会让开。
   - 表情幅度要小。让人觉得她活着的是变化的那一下和停顿，不是表情有多细。 */
const Girl = ({ mesh, group, std }) => {
  const { E, C, field } = Sculpt, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), two = f => [-1, 1].flatMap(f), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const SK = '#fbdccb', BL = '#f7a79c', HR = '#543734', HM = '#7e534a', HL = '#d2a78f';

  // ---------- 皮肤：明暗交界处透一点红，像光钻进去又出来。没有它，脸就是塑料 ----------
  const skinMat = (key, o, glsl) => { const skin = solid({ vertexColors: true, roughness: .74, envMapIntensity: .5, emissive: col('#f0a792'), emissiveIntensity: .15, ...o }, glsl + 'float n=vn(vO*2.5);K*=.98+.035*n;K+=vec3(.10,.03,.02)*pow(max(0.,1.-abs(normalize(vNormal).z)),3.);');
  { const old = skin.onBeforeCompile; skin.onBeforeCompile = s => { old(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Skin(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
  float nl=dot(geometry.normal,directLight.direction);vec3 w=vec3(.42,.2,.14),d=clamp((nl+w)/(1.+w),0.,1.);d*=d*(3.-2.*d)*.35+.65;
  RE_Direct_Physical(directLight,geometry,material,reflectedLight);
  reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*(d-clamp(nl,0.,1.));}
#undef RE_Direct
#define RE_Direct RE_Skin`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{float y=dot(irradiance,vec3(.3,.55,.15));reflectedLight.indirectDiffuse+=mix(irradiance,vec3(y),.6)*RECIPROCAL_PI*diffuseColor.rgb*vec3(.62,.42,.42);}`); }; /* 周围反过来的光再补一点粉白：房间是绿墙木地板，照实算脸会发褐发暗 */ skin.customProgramCacheKey = () => key; } return skin; }, skin = skinMat('girlskin', {}, '');

  // ---------- 头型 ----------
  const EX = 3.98, EY = -2.6, SC = V(0, 1, -.8);
  // 头发是照着这个圆脑袋梳的：只用来量头发该离头皮多远，不画出来
  const scalp = [E([0, 2.2, -1.1], [10, 9.8, 10.2], SK), E([0, -1.9, .7], [7.8, 7.2, 8.6], SK, { k: 4 }), ...two(s => [E([s * 3, -4.7, 4.2], [3.2, 3, 3.8], SK, { k: 4.5 }), C([s * 3.2, -5, 2.4], [s * .5, -9, 5.5], 2.8, 1.45, SK, { k: 5 })])];
  const cast = (o, d, far) => { let r = far; for (let i = 0; i < 40; i++) { const e = field(scalp, 1.5, o.x + d.x * r, o.y + d.y * r, o.z + d.z * r); if (e < .004) break; r -= Math.max(e * .9, .004); if (r < 0) break; } return r; };

  /* 脸不是泥团融出来的，是照着两张图放样的：正面图给每个高度的半宽 W，侧面图给最前 F、最宽处 B、最后 K 三条线。
     泥团只会越融越圆，鼻子成了一个包，下巴成了一个球；日系的脸靠的恰恰是轮廓：额头饱满、眼睛那里收进去、鼻尖一点翘起、嘴唇小小两道起伏、下巴短而尖。
     要改脸型就改这几列数（高度, 数值），不要往上再贴东西。 */
  const Y0 = -11, Y1 = 3.2, DY = .04, YN = Math.round((Y1 - Y0) / DY);
  const line = (pts, blur) => { // 折线过一遍高斯，就是一条顺的曲线
    pts = [...pts].reverse(); const raw = [], out = new Float32Array(YN + 1), R = Math.ceil(blur * 3 / DY); for (let i = 0; i <= YN; i++) { const y = Y0 + i * DY; let k = 0; while (k < pts.length - 2 && y > pts[k + 1][0]) k++; const [a, u] = pts[k], [b, v] = pts[k + 1]; raw.push(lerp(u, v, clamp((y - a) / (b - a), 0, 1))); }
    for (let i = 0; i <= YN; i++) { let t = 0, w = 0; for (let q = -R; q <= R; q++) { const g = Math.exp(-((q * DY / blur) ** 2) / 2); t += g * raw[clamp(i + q, 0, YN)]; w += g; } out[i] = t / w; }
    return y => { const f = clamp((y - Y0) / DY, 0, YN - .001), i = f | 0; return lerp(out[i], out[i + 1], f - i); };
  };
  const CB = -9.5, CH_ = .62, TOP = 2.2; // 下巴尖从 CB 开始往里收圆，再往下 CH_ 收成一点；TOP 以上是圆的头顶
  const lW = line([[2.2, 9.75], [.6, 9.5], [-1, 8.95], [-2.6, 8.4], [-4, 7.85], [-5, 7.32], [-6, 6.5], [-7, 5.4], [-8, 4], [-9, 2.45], [-10, 1.3]], .5);
  const lF = line([[2.2, 8.95], [.6, 8.9], [-.8, 8.6], [-2.4, 8.12], [-3.6, 8.12], [-5, 8.35], [-6.2, 8.5], [-7.2, 8.5], [-8.2, 8.08], [-9, 7.95], [-10, 7.7]], .32);
  const lB = line([[2.2, -1.1], [0, -1.1], [-2.6, -.7], [-4, .1], [-5, 1], [-6, 2.2], [-7, 3.6], [-8, 4.9], [-9, 5.9], [-10, 6.3]], .5);
  const lK = line([[2.2, -11.1], [0, -10.8], [-2.6, -9.6], [-5, -7.4], [-6.5, -5], [-7.5, -1.6], [-8.3, 1.6], [-9, 4.4], [-10, 6]], .4), lQ = line([[2.2, 2], [-3, 2], [-5, 1.6], [-6.5, 1.2], [-10, 1.3]], .5);
  const lP = line([[2.2, 2], [-.5, 2.5], [-2.6, 3], [-5, 2.5], [-7, 2.15], [-9, 2]], .5); // 横着切一刀有多方：2 是椭圆，大一点脸的正面就平一点，眼睛才摆得正
  const sec = y => { if (y >= TOP) { const k = Math.sqrt(Math.max(0, 1 - ((y - TOP) / 9.65) ** 2)); return [9.75 * k, 10.05 * k, 10 * k, -1.1, 2, 2]; } const rd = y < CB ? Math.sqrt(Math.max(0, 1 - ((CB - y) / CH_) ** 2)) : 1, b = lB(y); return [lW(y) * rd, (lF(y) - b) * rd, (b - lK(y)) * rd, b, lP(y), lQ(y)]; }; // lQ：下颌底下那一面有多平。2 是鼓的，像气球；越小越平，下颌才有一条边
  // 鼻子：鼻梁很浅，鼻尖一点翘。上唇、唇缝、下唇、下唇底下的凹
  const YM = -7.3, lN = line([[-1.6, 0], [-3, .1], [-4.1, .3], [-4.8, .62], [-5.25, .92], [-5.5, 1], [-5.75, .78], [-6.05, .2], [-6.4, 0]], .11), G1 = (v, s) => Math.exp(-((v / s) ** 2));
  const lips = (x, y) => { const v = y - YM, a = Math.abs(x); return .17 * G1(v - .27, .2) * G1(x, 1) - .05 * G1(v - .5, .3) * G1(x, .22) - .1 * G1(v, .12) * G1(x, 1.25) + .17 * G1(v + .32, .25) * G1(x, .8) - .16 * G1(v + .86, .32) * G1(x, 1.1) - .07 * G1(a - 1.35, .3) * G1(v, .32); };
  const nose = (x, y) => lN(y) * G1(x, y > -5.2 ? .62 : .62 + .2 * ss(-5.2, -5.9, y)); 
  const soft = (x, y) => { const a = Math.abs(x); return .34 * G1(a - 4.3, 2.1) * G1(y + 5.35, 1.5) - .3 * G1(a - 4.1, 2.2) * G1(y + 2.4, 1.7) + .1 * G1(x, 1.6) * G1(y + 8.8, .7); }; // 颧骨下面的肉、眼窝、下巴尖
  // 脸的正面在 (x, y) 有多靠前。m：鼻子和嘴唇算几成。受光用的那一份只算一半，正面看才不会一道深一道浅
  const Zb = (x, y) => { const [w, f, , b, p] = sec(y), q = Math.min(1, Math.abs(x) / Math.max(w, .01)); return b + f * Math.pow(Math.max(0, 1 - Math.pow(q, p)), 1 / p); };
  const Zf = (x, y, m = 1, l = m) => { const w = sec(y)[0], k = 1 - ss(.78, 1, Math.abs(x) / Math.max(w, .01)); return Zb(x, y) + (soft(x, y) + m * nose(x, y) + l * lips(x, y)) * k; };
  const SHN = .42, SHL = .16, grad = (x, y, m = SHN, l = SHL) => V((Zf(x - .12, y, m, l) - Zf(x + .12, y, m, l)) / .24, (Zf(x, y - .12, m, l) - Zf(x, y + .12, m, l)) / .24, 1).normalize();
  const face = (x, y) => ({ p: V(x, y, Zf(x, y)), n: grad(x, y) });

  // ---------- 眼睛的尺寸 ----------
  const RX = 3.42, RY = 3.32, DZ = .2, OW = 2.62; // 眼睛那一片的半宽、半高，往里嵌多深；眼睛露出来的半宽
  const LX = 3.5, LY = 3.4; // 眼皮外沿：眼皮从这一圈往里长，这一圈以外才是脸
  let headG, eyeAt, flatZ, ready = false;
  const GE = 48, GS = 7.6 / (GE - 1); // 眼窝附近的表：脸在这里有多高、朝哪边

  /* 脸上的颜色全画在着色器里，脸和眼皮用同一段，按头的坐标算，接缝处自然是同一个颜色：
     后脑勺的发根、腮红、鼻尖一点粉和鼻底一小片影子（正面看，鼻子就靠这一小片）、下唇的粉 */
  const FACE = `float ax=abs(vO.x),fr=smoothstep(1.,4.,vO.z);
    K=mix(K,${v3(HR)}*.6,smoothstep(1.6,-1.6,vO.z+max(0.,-vO.y-1.)*.3)*smoothstep(-.75,-.25,vON.y));
    vec3 bl=${v3(BL)};K*=mix(vec3(1.),vec3(.8,.66,.66),smoothstep(-.25,-.95,vON.y)*smoothstep(8.4,4.6,vO.z));K=mix(K,bl,fr*(.58*exp(-(pow((ax-5.1)*.66,2.)+pow((vO.y+5.25)*.95,2.))/2.9)+.1*exp(-(vO.x*vO.x+pow(vO.y+9.7,2.))/1.6)+.26*exp(-(vO.x*vO.x+pow(vO.y+5.45,2.))/.22)));
    float nb=smoothstep(1.,.35,length(vec2(vO.x/.44,(vO.y+6.+vO.x*vO.x*.5)/.17)));K=mix(K,${v3('#d98d78')},fr*nb*.62);
    float lp=exp(-(pow(vO.x/.72,2.)+pow((vO.y+7.62)/.24,2.)));K=mix(K,${v3('#ee9088')},fr*lp*.42);
    K=mix(K,${v3('#e2a08c')},fr*.3*exp(-(pow(vO.x/.7,2.)+pow((vO.y+8.17)/.16,2.))));`;
  const noAO = m => { const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = s => { f.call(m, s); s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=.8;'); }; m.customProgramCacheKey = () => k + '|na'; return m; }; // 见 post.js：角落阴影只收两成
  const faceM = noAO(skinMat('girlface', { color: col('#fde0d3'), emissiveIntensity: .19 }, FACE));

  /* 网格：横着一圈圈、竖着一条条，正面和嘴边密，后脑勺稀（反正在头发底下）。
     嘴缝那一行点有上下两份，张嘴时一份往上一份往下，是真的开了个口子，不是贴一块黑的。 */
  const NA = LITE ? 88 : 128, ROW = [], ang = i => { const s = i / NA * 2 - 1; return Math.PI * (.34 * s + .66 * s * s * s); };
  { const add = (a, b, n, f = t => t) => { for (let i = ROW.length ? 1 : 0; i <= n; i++) ROW.push(lerp(a, b, f(i / n))); }; add(TOP + 9.65, TOP, 12, t => 1 - Math.cos(t * Math.PI / 2)); add(TOP, -1, 8); add(-1, -4.6, LITE ? 10 : 14); add(-4.6, YM, LITE ? 14 : 22); ROW.push(YM); add(YM, CB, LITE ? 9 : 14); add(CB, CB - CH_, 9, t => Math.sin(t * Math.PI / 2)); }
  const NR = ROW.length, JM = ROW.indexOf(YM), at = (i, j) => j * (NA + 1) + i, PI0 = [];
  const lay = (P, N, S, i, j, open) => { // 这个点的法线：看左右、上下两个邻居
    const g = (a, b, o) => o.set(P[at(a, b) * 3], P[at(a, b) * 3 + 1], S[at(a, b)]), L = i ? i - 1 : NA - 1, Rr = i < NA ? i + 1 : 1; let u = j - 1, d = j + 1; if (j === JM) d = open ? j : j + 2; if (j === JM + 1) u = open ? j : j - 2; if (u === JM + 1 && j > JM + 1) u = JM + 1; u = Math.max(0, u); d = Math.min(NR - 1, d);
    g(Rr, j, lay.a).sub(g(L, j, lay.b)); g(i, u, lay.c).sub(g(i, d, lay.d)); lay.a.cross(lay.c); if (lay.a.lengthSq() < 1e-9) lay.a.set(0, j < NR / 2 ? 1 : -1, 0); lay.a.normalize().toArray(N, at(i, j) * 3);
  }; lay.a = V(); lay.b = V(); lay.c = V(); lay.d = V();

  function build() {
    const n = (NA + 1) * NR, P = new Float32Array(n * 3), N = new Float32Array(n * 3), S = new Float32Array(n), sl = new Float32Array(n), lp = new Float32Array(n), I = [];
    eyeAt = [-1, 1].map(s => { const f = { p: V(s * EX, EY, Zf(s * EX, EY)), n: grad(s * EX, EY, 0, 0) }, nn = f.n.clone().lerp(V(0, 0, 1), .3).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), nn); return { p: f.p, n: nn, q, qi: q.clone().conjugate() }; });
    for (let j = 0; j < NR; j++) for (let i = 0; i <= NA; i++) {
      const y = ROW[j], [w, f, k, b, p, p2] = sec(y), a = ang(i), sn = Math.sin(a), cs = Math.cos(a), fw = cs >= 0, D = Math.max(fw ? f : k, 1e-4), pp = fw ? p : p2, r = Math.pow(Math.pow(Math.abs(sn) / Math.max(w, 1e-4), pp) + Math.pow(Math.abs(cs) / D, pp), -1 / pp), x = r * sn, e = at(i, j), z = b + r * cs, k1 = fw ? 1 - ss(.78, 1, Math.abs(x) / Math.max(w, .01)) : 0, so = k1 ? soft(x, y) * k1 : 0, li = k1 ? lips(x, y) * k1 : 0, no = k1 ? nose(x, y) * k1 : 0; lp[e] = li;
      P[e * 3] = x; P[e * 3 + 1] = y; P[e * 3 + 2] = z + so + no + li; S[e] = z + so + no * SHN + li * SHL; if (fw && Math.abs(x) < 3.4 && y < -5.7 && y > -9.2) { PI0.push([i, j]); sl[e] = (Zb(x, y + .1) - Zb(x, y - .1)) / .2; }
    }
    for (let j = 0; j < NR; j++) for (let i = 0; i <= NA; i++) { lay(P, N, S, i, j, false); const e = at(i, j) * 3, y = ROW[j], q = P[e + 2] > sec(y)[3] ? Math.abs(P[e]) / Math.max(.01, sec(y)[0]) : 1; if (y < TOP - .3 && y > CB + .3 && q < .9) grad(P[e], y).lerp(V(N[e], N[e + 1], N[e + 2]), ss(.7, .9, q)).normalize().toArray(N, e); } // 正面的朝向直接照公式算，和眼皮用的是同一份，眼睛周围才没有一圈印子
    const o = V(), hole = (i, j) => { const e = at(i, j) * 3; if (P[e + 2] < 0) return false; return eyeAt.some(({ p, qi }) => { o.set(P[e], P[e + 1], P[e + 2]).sub(p).applyQuaternion(qi); return Math.hypot(o.x / LX, o.y / LY) < .9; }); }; // 眼睛那里留两个洞，由眼皮补上
    for (let j = 0; j < NR - 1; j++) if (j !== JM) for (let i = 0; i < NA; i++) { if (hole(i, j) && hole(i + 1, j) && hole(i, j + 1) && hole(i + 1, j + 1)) continue; const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); I.push(a, c, b, b, c, d); }
    headG = { P, N, S, sl, lp, I, C: new Float32Array(n * 3).fill(1), F: new Float32Array(n) };
    // 眼皮要铺在脸上：顺着眼睛的朝向，量出脸在每一点有多高、受光朝哪边
    flatZ = eyeAt.map(({ p, q }) => { const M = new Float32Array(GE * GE * 4), d = V(0, 0, 1).applyQuaternion(q), v = V(); for (let j = 0; j < GE; j++) for (let i = 0; i < GE; i++) { const x = -3.8 + i * GS, y = -3.8 + j * GS; let t = 0; v.set(x, y, 0).applyQuaternion(q).add(p); const ox = v.x, oy = v.y, oz = v.z, g = t => oz + d.z * t - Zf(ox + d.x * t, oy + d.y * t); for (let k = 0; k < 7; k++) t -= g(t) / ((g(t + .02) - g(t - .02)) / .04 || 1); const m = grad(ox + d.x * t, oy + d.y * t); M.set([t, m.x, m.y, m.z], (j * GE + i) * 4); } return M; });
    hairG = mkHair();
  }

  // ---------- 头发 ----------
  const hairFlow = { value: V() }; // 头一动，刘海和呆毛往反方向飘
  const hairM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, envMapIntensity: .3, side: T.DoubleSide, skinning: true });
  hairM.onBeforeCompile = s => {
    s.uniforms.uFlow = hairFlow;
    s.vertexShader = 'attribute vec3 comb,hq;uniform vec3 uFlow;varying vec3 vT,vH,vR;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position+uFlow*hq.z*hq.z*3.4;vH=hq;vR=position;
#ifdef USE_SKINNING
vT=(modelViewMatrix*vec4((skinMatrix*vec4(comb,0.)).xyz,0.)).xyz;
#else
vT=(modelViewMatrix*vec4(comb,0.)).xyz;
#endif`);
    s.fragmentShader = 'varying vec3 vT,vH,vR;float hs=0.;\n' + NOISE + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        {float f1=1.-smoothstep(.35,1.1,fwidth(vH.x)*9.),f2=1.-smoothstep(.35,1.1,fwidth(vH.x)*24.);
        float a=vn(vec3(vH.x*3.2,vH.y*.07,1.)),b=vn(vec3(vH.x*9.,vH.y*.12,5.)),c=vn(vec3(vH.x*24.,vH.y*.2,9.));hs=a*.5+mix(.5,b,f1)*.32+mix(.5,c,f2)*.18;
        diffuseColor.rgb*=.74+.52*hs;diffuseColor.rgb*=gl_FrontFacing?1.:.5;}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bmp(-vViewPosition,normal,hs*.05);')
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
vec3 kk(vec3 T,vec3 N,vec3 V,vec3 L,vec3 alb){vec3 h=normalize(L+V);float j=(hs-.5)*.5,a=dot(normalize(T+N*(j-.12)),h),b=dot(normalize(T+N*(j+.18)),h);return vec3(.15,.125,.115)*pow(max(0.,1.-a*a),60.)+alb*.7*pow(max(0.,1.-b*b),12.);}
void RE_HairS(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){vec3 L=directLight.direction;float nl=dot(geometry.normal,L),d=clamp((nl+.35)/1.35,0.,1.);
  reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*d*(gl_FrontFacing?1.:.3);if(gl_FrontFacing)reflectedLight.directSpecular+=directLight.color*kk(normalize(vT),geometry.normal,geometry.viewDir,L,material.diffuseColor)*smoothstep(-.05,.45,nl);}
#undef RE_Direct
#define RE_Direct RE_HairS`)
      /* 头顶那一圈光（插画里的“天使环”）：画在头发固定的高度上，边是一根根发丝的锯齿。亮度跟着环境光走，夜里不会自己发光 */
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
if(gl_FrontFacing){vec3 up=normalize((viewMatrix*vec4(.3,1.,.25,0.)).xyz);float nv=abs(dot(geometry.normal,geometry.viewDir));reflectedLight.indirectSpecular+=irradiance*RECIPROCAL_PI*1.5*kk(normalize(vT),geometry.normal,geometry.viewDir,up,material.diffuseColor);
float zg=vn(vec3(vH.x*5.,2.,3.))*1.5+vn(vec3(vH.x*17.,5.,1.))*.9,ry=vR.y-5.3-zg,rg=smoothstep(-1.5,-.3,ry)*smoothstep(1.3,.2,ry)*(.35+.65*vn(vec3(vH.x*8.,7.,2.)));reflectedLight.indirectSpecular+=irradiance*RECIPROCAL_PI*vec3(.62,.4,.32)*rg*nv*nv;
reflectedLight.indirectDiffuse*=1.+pow(1.-nv,3.)*.9;}`);
  }; hairM.customProgramCacheKey = () => 'girlhair';

  /* 会垂的头发：脸两边各 3 条、背后 10 条看不见的链子，每条 7 个点，一帧一帧算（只有一百来个点）。
     发束挂在离它最近的两条链子上。站直时就是梳好的样子（rest）；低头、转身时，差出来的那部分重力把它往下带。 */
  const YE = 1.2, YF = -25, YB = -27.5, NJ = 6, CH = [];
  const TS = [[0, 4.8, 4.8], [3, 7.5, 5.6], [6.1, 9.9, 6.9], [11.9, 10.6, 8.3], [21, 10.4, 8.3], [46, 14, 10.5]], bodyR = l => { if (l <= 0) return [5.2, 5]; let i = 0; while (i < TS.length - 2 && l > TS[i + 1][0]) i++; const [a, b] = [TS[i], TS[i + 1]], t = clamp((l - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
  let hairG, fallP, R;
  /* bed：给了就是躺着的那一头，{ W 头的位置, top(x, z) 枕头面多高 }。头皮上那一段和站着时一样，垂下来的换成铺在枕头上。
     不能拿站着的头发弯过去用：厚薄、分层都是朝外的，一放平就互相穿插，凑近看是一堆碎片 */
  function mkHair(bed) {
    const U0 = V(.1, 1, -.12).normalize(), GA = 72, GP = 40;
    if (!R) { R = new Float32Array(GA * GP); for (let e = 0; e < GP; e++) for (let a = 0; a < GA; a++) { const th = (e + .5) / GP * Math.PI, az = a / GA * TAU; R[e * GA + a] = cast(SC, V(Math.sin(az) * Math.sin(th), Math.cos(th), Math.cos(az) * Math.sin(th)), 17); } }
    const rad = d => { const a = ((Math.atan2(d.x, d.z) / TAU + 1) % 1) * GA, e = clamp(Math.acos(clamp(d.y, -1, 1)) / Math.PI * GP - .5, 0, GP - 1.001), i = Math.floor(a), j = Math.floor(e), g = (x, y) => R[y * GA + x % GA]; return lerp(lerp(g(i, j), g(i + 1, j), a - i), lerp(g(i, j + 1), g(i + 1, j + 1), a - i), e - j); };
    const slerp = (a, b, t) => { const th = a.angleTo(b), s = Math.sin(th) || 1; return a.clone().multiplyScalar(Math.sin((1 - t) * th) / s).addScaledVector(b, Math.sin(t * th) / s); };
    const curve = (pts, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, u] = pts[i], [b, v] = pts[i + 1], t = clamp((x - a) / (b - a), 0, 1), k = t * t * (3 - 2 * t); return u + (v - u) * k; };
    let seed = 11; const rn = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, c0 = col(HR), c1 = col(HM), c2 = col(HL), kc = new T.Color();
    const SW = .6, elv = y => Math.asin(clamp((y - SC.y) / 11.4, -.97, .97)), dir = (a, el) => V(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)); // SW：发旋附近往一个方向拧一点，不然头顶像一把伞
    /* 耳朵以下，方位 a 的头发落到高度 y 时在哪；k 离底层多厚。
       脸两边的往前落在胸前，其余的往后落在背上，肩膀正上方不留头发——硬搭在肩头会折一下 */
    fallP = (a, y, k, gp) => {
      let A = ((a % TAU) + TAU) % TAU, s = 1; if (A > Math.PI) { A = TAU - A; s = -1; } const d = dir(s * A, elv(YE)), P = d.multiplyScalar(rad(d) + .3).add(SC); P.x *= s; const fr = gp < 2, g = fr ? ss(0, -13, y) : ss(-2, -17, y); let x, z;
      if (fr) { x = 5.5 + (A - .85) * 6.6; /* 脸边那几绺往里收，盖住腮的外沿，脸才显得小 */ z = lerp(5, 7.2, ss(-12, -24, y)) - (A - .85) * 2.6; } else { const Ae = A < 2.35 ? A + (2.35 - A) * .72 * g : A, [rx, rz] = bodyR(-13.2 - y); x = Math.sin(Ae) * (rx + 1.5); z = -2.8 + Math.cos(Ae) * (rz + 1.7); }
      P.x = lerp(P.x, x, g) * (1 + .035 * Math.sin(Math.PI * ss(YE, -11, y))); P.z = lerp(P.z, z, g); P.y = y; const o = V(P.x, 0, P.z + 1.2).normalize(); if (fr) o.lerp(V(.35, 0, .94), g).normalize(); /* 落到胸前的几缕转过来朝着前面，不然正面看只剩一条条窄边 */ P.addScaledVector(o, k); P.x *= s; return P;
    };
    if (!CH.length) { const add = (a, yb, g) => { const r = Array.from({ length: NJ + 1 }, (_, i) => fallP(a, lerp(YE, yb, i / NJ), .5, g)); CH.push({ a, yb, g, r, l: r.slice(1).map((p, i) => p.distanceTo(r[i])) }); }; [-1.36, -1.12, -.88].forEach(a => add(a, YF, 0)); [.88, 1.12, 1.36].forEach(a => add(a, YF, 1)); for (let i = 0; i < 10; i++) add(lerp(1.5, TAU - 1.5, i / 9), YB, 2); }
    const lie = bed && mkLie(bed, (a, y) => { const d = dir(a, elv(y)); return d.multiplyScalar(rad(d)).add(SC); });
    // 这个方位、这个高度挂在哪几节上：左右两条链子 × 上下两节
    const hangOn = (a, y, g, I, W) => {
      if (g < 0 || y >= YE) { I.push(0, 0, 0, 0); W.push(1, 0, 0, 0); return; } const [b, n] = [[0, 3], [3, 3], [6, 10]][g]; let A = a; if (g === 2) A = ((a % TAU) + TAU) % TAU; let i = 0; while (i < n - 2 && A > CH[b + i + 1].a) i++; const f = clamp((A - CH[b + i].a) / (CH[b + i + 1].a - CH[b + i].a), 0, 1), v = clamp((YE - y) / (YE - CH[b].yb) * NJ, 0, NJ), j = Math.floor(v - .5), w = v - .5 - j;
      const id = (c, q) => q < 0 ? 0 : 1 + (b + c) * NJ + Math.min(NJ - 1, q); I.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j + 1)); W.push((1 - f) * (1 - w), (1 - f) * w, f * (1 - w), f * w);
    };
    /* 一片头发：u 从一边走到另一边，t 从发旋走到发梢。
       az(u,t) 这一根走到哪个方位；end(u) 发梢多低；o(u,t) 离头皮多厚；cuts 分成几绺（0–1 的边界）；notch 发梢缺口多深；ridge 每绺中间鼓多高；
       g：挂在哪一组链子上（0 右脸边、1 左脸边、2 背后），不给就跟着头不动；flick 发梢往外翘多少（负的是往里扣）；wave 垂下来时左右弯多少 */
    function sheet({ n, m, az, end, o, cuts = [0, 1], notch = 0, ridge, g = -1, tone = 1, flick = 0, wave = 0, tip = 1, thin, sd, pin }) {
      const P = [], K = [], Q = [], I = [], SI = [], SWt = [], hang = g >= 0, ph = 1.2 + rn() * 1.6; sd ||= cuts.map(() => rn());
      for (let i = 0; i <= n; i++) {
        const u = i / n; let c = 0; while (c < cuts.length - 2 && u > cuts[c + 1]) c++; const q = clamp((u - cuts[c]) / (cuts[c + 1] - cuts[c]) * 2 - 1, -1, 1), dome = Math.sqrt(Math.max(0, 1 - q * q)), pk = clamp(q - (sd[c] - .5) * .7, -1, 1), y1 = end(u) + notch * Math.abs(pk) * (.5 + sd[c]) - notch * .4 * (sd[c] - .5), L = [], Y = [];
        for (let j = 0; j <= m; j++) {
          const t = j / m, a = az(u, t) + SW * Math.pow(1 - Math.min(1, t * (hang ? 2 : 1.1)), 2), k = o(u, t) + ridge * (dome - .6) * ss(.02, .5, t) * (thin ? thin(t) : 1);
          if (!hang) { const d = slerp(U0, dir(a, elv(y1)), t).normalize(); L.push(d.clone().multiplyScalar(rad(d) + k).add(SC)); Y.push(9); continue; }
          if (pin) { L.push(lie(a, lerp(-9, YE - y1, t), k, true)); Y.push(-99); continue; }
          const L1 = 13, L2 = Math.max(.5, YE - y1), T1 = L1 / (L1 + L2); if (t <= T1) { const d = slerp(U0, dir(a, elv(YE)), t / T1).normalize(); L.push(d.clone().multiplyScalar(rad(d) + k).add(SC)); Y.push(9); continue; }
          const v = (t - T1) / (1 - T1), y = lerp(YE, y1, v); L.push(lie ? lie(a + wave * Math.sin(v * 5.2 + ph) * v, YE - y, k) : fallP(a + wave * Math.sin(v * 5.2 + ph) * v, y, k + flick * ss(.6, 1, v) ** 1.5 - .3, g)); Y.push(y);
        }
        for (let r = 0; r < (hang ? 10 : 3); r++) for (let j = 5; j < m; j++) L[j].multiplyScalar(.5).addScaledVector(L[j - 1], .25).addScaledVector(L[j + 1], .25);
        L.forEach((p, j) => {
          const t = j / m; P.push(p.x, p.y, p.z); Q.push(az(u, t) * 11 + sd[c] * 40, t * 24 + sd[c] * 9, hang ? 0 : t * t * .3); if (lie) { const A = Math.abs(az(u, t)) % TAU, b = ss(1.8, 2.5, Math.min(A, TAU - A)), w = pin ? 1 : Y[j] < YE ? ss(1 - b, 11 - 8 * b, YE - Y[j]) : 0; SI.push(0, 1, 0, 0); SWt.push(1 - w, w, 0, 0); } else hangOn(az(u, t), Y[j], g, SI, SWt);
          const e = ss(.35, 1, t) * tip; kc.copy(c0).lerp(c1, .12 + .3 * sd[c] + .55 * ss(.1, .6, t)).lerp(c2, .72 * e * e).multiplyScalar(tone * lerp(1, .66 + .34 * dome, ss(.08, .4, t)) * lerp(.85, 1, ss(0, .12, t))); K.push(kc.r, kc.g, kc.b);
          if (i < n && j < m) { const a0 = i * (m + 1) + j, b0 = a0 + m + 1; I.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0); }
        });
      }
      return { P, K, Q, I, SI, SW: SWt, n, m, pin, jc: lie && hang ? 8 : 0 };
    }
    function bake(list) { // 几十片并成一个网格，只画一次
      const P = [], N = [], K = [], Q = [], M = [], I = [], SI = [], W = [], A = V(), D = V(); let base = 0;
      for (const { P: p, K: k, Q: q, I: ix, SI: si, SW: sw, n, m, jc, pin } of list) {
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); let nn = g.attributes.normal, out = 0; for (let i = 0; i < nn.count; i += 7) if (pin) out += D.set(nn.getX(i), nn.getY(i), nn.getZ(i)).transformDirection(bed.W).y; else if (!jc || i % (m + 1) < jc) out += nn.getX(i) * p[i * 3] + nn.getY(i) * Math.max(0, p[i * 3 + 1] - 1) + nn.getZ(i) * (p[i * 3 + 2] + 1); const flip = out < 0;
        for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const e = i * (m + 1) + j, b = i * (m + 1) + Math.min(j, m - 1); A.fromBufferAttribute(nn, e).multiplyScalar(flip ? -1 : 1); if (j < 4 && !pin) { D.set(p[e * 3], p[e * 3 + 1], p[e * 3 + 2]).sub(SC).normalize(); A.lerp(D, 1 - j / 4).normalize(); } N.push(A.x, A.y, A.z); D.set(p[b * 3 + 3] - p[b * 3], p[b * 3 + 4] - p[b * 3 + 1], p[b * 3 + 5] - p[b * 3 + 2]).normalize(); M.push(D.x, D.y, D.z); } // 发旋上所有方向汇到一点，法线直接朝外，不然是一颗星星
        for (let i = 0; i < ix.length; i += 3) flip ? I.push(base + ix[i], base + ix[i + 2], base + ix[i + 1]) : I.push(base + ix[i], base + ix[i + 1], base + ix[i + 2]); for (const [a, b] of [[P, p], [K, k], [Q, q], [SI, si], [W, sw]]) for (const v of b) a.push(v); base += p.length / 3;
      }
      const g = new T.BufferGeometry(); [['position', P], ['normal', N], ['color', K], ['hq', Q], ['comb', M]].forEach(([k, a]) => g.setAttribute(k, new T.Float32BufferAttribute(a, 3))); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(W, 4)); g.setIndex(I); return g;
    }
    const q = LITE ? .6 : 1, N = v => Math.max(6, Math.round(v * q)), even = (n, j) => Array.from({ length: n + 1 }, (_, i) => i === 0 ? 0 : i === n ? 1 : (i + (rn() - .5) * j) / n), J = (a, b) => lerp(a, b, rn());
    // 一缕：两头尖的叶子。c 落在哪个方位，w 多宽（弧度），dr 发梢往旁边飘多少，pw 越大收尖收得越晚
    const leaf = ({ c, w, end, o, g = -1, dr = 0, from = 0, m = 30, ridge = .42, tone = 1, flick = 0, wave = 0, pw = 2.4, ot, nx }) => { const e = rn(), thin = t => Math.pow(Math.max(0, 1 - Math.pow(t, pw)), .85); /* 宽和厚一起收，发梢才是尖的 */ return sheet({ thin, n: nx || N(8), m: N(m), az: (u, t) => c * (g >= 0 ? 1 : lerp(from, 1, ss(0, .7, t))) + dr * t * t * t + (u - .5) * w * thin(t), end: () => end, o: (u, t) => (ot ? ot(t) : o) + .22 * Math.sin(t * Math.PI) - .1 * t, ridge, g, tone, flick, wave, sd: [e, e] }); };
    const span = (a, b) => u => lerp(a, b, u), L = [
      // 底下垫的几片，压暗：缝里看见的是它们，不是头皮
      sheet({ n: N(150), m: N(18), az: (u, t) => lerp(lerp(.7, .98, t), TAU - lerp(.7, .98, t), u), end: u => { const d = Math.min(u, 1 - u) * (TAU - 1.96); return lerp(1, bed ? 0 : -4.6, ss(.15, 1.2, d)); }, o: () => .22, cuts: even(24, .5), notch: .7, ridge: .1, tone: .62, tip: 0 }),
      sheet({ n: N(150), m: N(24), az: (u, t) => (u * 2 - 1) * lerp(.8, .92, t), end: u => curve([[0, 3.6], [.6, 3], [.8, 2], [1, .6]], Math.abs(u * 2 - 1)), o: (u, t) => lerp(.7, .3, t), cuts: even(13, .7), notch: 1.1, ridge: .14, tone: .74, tip: .2 }),
      ...bed ? [] : [sheet({ n: N(170), m: N(34), az: u => lerp(1.47, TAU - 1.47, u), end: u => -20.5, o: () => .1, cuts: even(18, .6), notch: 4, ridge: .16, g: 2, tone: .6, tip: .3 }),
      ...[0, 1].map(g => sheet({ n: N(26), m: N(34), az: u => (g ? 1 : -1) * lerp(1.12, 1.46, u), end: () => -17, o: () => .1, cuts: even(4, .5), notch: 4, ridge: .16, g, tone: .6, tip: .3 }))]
    ];
    // 背后：两层，长短错开，发梢有的往里扣有的往外翘
    if (bed) onBed(); else for (let k = 0; k < 2; k++) { const n = k ? 12 : 14; for (let i = 0; i < n; i++) { const c = lerp(1.52, TAU - 1.52, (i + .5 + J(-.3, .3)) / n), mid = Math.abs(c - Math.PI); L.push(leaf({ c, w: J(.5, .74), end: (k ? -21 : -25.8) + mid * 1.6 + J(-1.8, 1.8), o: .62 + k * .5 + J(0, .25), g: 2, dr: J(-.14, .14), m: 46, ridge: .62, flick: J(-1.6, 1.2), wave: J(.07, .13), pw: 3.4 })); } }
    // 脸两边：贴着脸的一缕到下巴，后面几缕落到胸前
    if (!bed) [-1, 1].forEach((s, g) => {
      [[1.0, .52, -23.5, .85], [1.18, .52, -25, .75], [1.34, .46, -22.5, .7], [1.1, .4, -20, 1.25], [1.29, .36, -21, 1.2], [.94, .3, -17, 1.35]].forEach(([c, w, end, o]) => L.push(leaf({ c: s * (c + J(-.02, .02)), w, end: end + J(-1, 1), o: o + J(0, .15), g, dr: s * J(-.12, .04), m: 46, ridge: .56, flick: J(-1, .8), wave: J(.05, .1), pw: 3.4 })));
      L.push(leaf({ c: s * .84, w: .3, end: -10.6 + s * .5, o: 1.35, g, dr: s * .1, m: 36, ridge: .42, flick: -.5, wave: .03 }), leaf({ c: s * .78, w: .17, end: -7.4 - s * .4, o: 1.55, g, dr: s * .06, m: 30, ridge: .3, flick: .3, wave: .03 }));
    });
    // 刘海：从头顶偏一侧往下落，一缕一缕错开，几缕细的压在眉毛上，正中一缕落到两眼之间
    const FR = [[-.82, .3, -1.6], [-.66, .32, .2], [-.5, .32, 1.1], [-.35, .28, .1], [-.2, .28, .9], [-.06, .26, -1.9], [.09, .26, .8], [.24, .3, .2], [.4, .3, 1.2], [.55, .3, .1], [.7, .3, .4], [.85, .3, -1.9], [-.42, .15, -.7], [-.13, .13, -.5], [.17, .15, -.9], [.33, .13, -.4], [.62, .15, -1], [-.6, .13, -.9]];
    FR.forEach(([c, w, end], i) => L.push(leaf({ c, w: w * 1.12, end, o: (w < .2 ? 1.35 : 1.02) + (i % 2) * .2 + J(0, .1), dr: (c > .02 ? 1 : -1) * .05 + J(-.05, .05), from: .74, m: 30, ridge: .36, pw: 3 })));
    if (!clipAt) { const c = .98, el = .26, d = V(Math.sin(c) * Math.cos(el), Math.sin(el), Math.cos(c) * Math.cos(el)); clipAt = { p: d.clone().multiplyScalar(rad(d) + 1.75).add(SC), n: d.clone().add(V(0, .1, .25)).normalize() }; }
    return bake([...L, ...ahoge()]);
    /* 枕头上：一层垫底，上面三层细的错开长短，再加几十根散的 */
    function onBed() {
      const a0 = .9, a1 = Math.PI - .32, len = A => 25 * lerp(.7, 1, ss(.9, 1.5, A)) * lerp(1, 1.44, ss(1.5, 2.8, A)), lift = (a, b) => t => lerp(a, b, ss(.3, .55, t)); // 头皮上都贴着，到枕头上才分层
      for (const s of [1, -1]) {
        const at = A => s > 0 ? A : TAU - A;
        // 压在头底下的一片，从头的正下方一直铺出来，整片钉在枕头上：她翻身时头挪开，露出来的是头发，不是枕头
        L.push(sheet({ pin: true, n: N(90), m: N(32), az: u => at(lerp(1.2, Math.PI - .01, s > 0 ? u : 1 - u)), end: u => YE - .8 * len(lerp(1.2, Math.PI, s > 0 ? u : 1 - u)), o: () => 0, cuts: even(24, .8), notch: 6, ridge: .1, g: 2, tone: .84, tip: .7 }));
        L.push(sheet({ n: N(70), m: N(30), az: u => at(lerp(a0 + .06, Math.PI - .01, s > 0 ? u : 1 - u)), end: u => YE - .8 * len(lerp(a0, Math.PI, s > 0 ? u : 1 - u)), o: () => .1, cuts: even(26, .8), notch: 6, ridge: .1, g: 2, tone: .84, tip: .7 }));
        [[11, .4, .94, .3, .3, 8], [18, .24, 1, .5, .55, 6], [22, .14, .97, .62, .85, 4]].forEach(([n, w, l, oa, ob, nx], k) => { for (let i = 0; i < n; i++) { const A = lerp(a0, a1, clamp((i + .5 + J(-.35, .35)) / n, 0, 1)), e = J(0, .16); L.push(leaf({ c: at(A), w: w * J(.8, 1.3), end: YE - len(A) * l * J(.62, 1.1), ot: lift(oa + e, ob + e), g: 2, dr: s * J(-.2, .1), nx, m: 38, ridge: .24 - k * .05, wave: J(-.16, .16), pw: J(1.7, 2.8), tone: J(.94, 1.07) })); } });
        for (let i = 0; i < 16; i++) { const A = lerp(a0, a1, (i + rn()) / 16); L.push(leaf({ c: at(A), w: J(.03, .055), end: YE - len(A) * J(.8, 1.2), ot: lift(.4, 1.1), g: 2, dr: s * J(-.4, .15), nx: 2, m: 36, ridge: .05, wave: J(-.16, .16), pw: 2.4 })); }
      }
    }
    function ahoge() { // 呆毛：发旋上翘起来的一小缕
      const d0 = U0.clone(), p0 = d0.clone().multiplyScalar(rad(d0) + .55).add(SC); return [[0, .8, 5, 1], [.5, .5, 3, -.7]].map(([tw, w, len, k]) => { const n = 4, m = 16, P = [], K = [], Q = [], I = [], SI = [], S = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const t = j / m, q = (i / n * 2 - 1), W = w * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .84)), .8) * (1 - t * .3); P.push(p0.x + k * len * (.2 * t + .42 * t * t) + q * W * .8, p0.y - .5 + len * (.95 * t - .55 * t * t * t), p0.z + tw + len * .28 * t * t + q * W * .6 - (1 - q * q) * .1); kc.copy(c0).lerp(c1, .5 + .4 * t).lerp(c2, .4 * t * t); K.push(kc.r, kc.g, kc.b); Q.push(q * 2 + k * 7, t * 9, t * .5); SI.push(0, 0, 0, 0); S.push(1, 0, 0, 0); if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } return { P, K, Q, I, SI, SW: S, n, m }; });
    }
  }

  /* 躺着时每个方位的头发落在哪：从头皮上往下走，碰到头就让开，落到枕头上就顺着枕头面往外铺。
     先算出一张光滑的网（方位 × 离头皮多长），每一缕都贴着这张网走，所以不会互相穿过去。
     后脑勺正中分开，各往一边，越靠后脑的绕得越靠外，发梢都弯向肩膀——朝四面直着伸会像刺猬 */
  function mkLie({ W, top }, at) {
    const NS = 36, H = 1.12, NA = 40, A0 = .7, Wi = W.clone().invert(), G = [-1, 1].map(s => Array.from({ length: NA }, (_, i) => {
      const q = i / (NA - 1), A = lerp(A0, Math.PI, q), p = at(A, 1.2); p.x *= s; p.applyMatrix4(W); const up = ss(.3, 1, q); p.z -= 3.4 * up; p.x += s * .6 * up; p.y = lerp(p.y, top(p.x, p.z) + .3, up); /* 后脑的先压在头底下往外走一段，到头边上才往肩膀拐：发根藏得深，她侧过脸也不会露出来 */ const o = [p.clone()], d = V(0, -.4, .9).lerp(V(s * .5, -.6, 0), .6).normalize(), t = V();
      const under = ss(.4, .7, q); d.lerp(V(0, .3, -1), under).normalize(); const c0 = V(), off = v => { c0.copy(v).applyMatrix4(Wi); const X = c0.x / 10.9, Y = (c0.y - 1.2) / 10.6, Z = (c0.z + .8) / 10.9, l = Math.hypot(X, Y, Z); if (l < 1 && l > .01) { c0.set(X / l * 10.9, Y / l * 10.6 + 1.2, Z / l * 10.9 - .8); v.lerp(c0.applyMatrix4(W), 1 - under); } };
      for (let j = 1; j < NS; j++) { const u = j / NS, f = lerp(lerp(1.4, -.42, q ** .7), lerp(1.45, 1.26, q), ss(.02, lerp(.4, .5, q), u)) + .3 * Math.sin(u * 6.5 + q * 2.6) * ss(.25, .7, u) + .5 * ss(.7, 1, u) /* 梢上轻轻一个弯，不然像梳子梳过的 */, g = top(p.x + s * Math.cos(f) * H, p.z + Math.sin(f) * H) + .3, dn = clamp((g - p.y) / H, -.94, .6), h = Math.sqrt(1 - dn * dn); t.set(s * Math.cos(f) * h, dn, Math.sin(f) * h); d.lerp(t, .45).normalize(); p.addScaledVector(d, H); off(p); const x = 124 + clamp(p.x - 124, -24, 24); p.x = lerp(p.x, x, .8); p.z = Math.max(p.z, -146.5); d.subVectors(p, o[j - 1]).normalize(); o.push(p.clone()); }
      return o;
    }));
    for (let n = 0; n < 14; n++) for (const S of G) for (let i = 0; i < NA; i++) for (let j = 1; j < NS; j++) { const p = S[i][j], q = V(); let w = 0; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (S[a] && S[a][b]) { q.add(S[a][b]); w++; } p.lerp(q.divideScalar(w), .45); p.y = Math.max(p.y, top(p.x, p.z) + .28 + .9 * ss(4, 12, j) * (1 - ss(12, 26, j))); }
    const NN = G.map((S, k) => S.map((L, i) => L.map((p, j) => { const a = S[Math.min(NA - 1, i + 1)][j].clone().sub(S[Math.max(0, i - 1)][j]), b = L[Math.min(NS - 1, j + 1)].clone().sub(L[Math.max(0, j - 1)]); return b.cross(a).multiplyScalar(k ? 1 : -1).normalize(); }))), a = V(), b = V();
    const get = (S, x, y, o) => { const i = Math.min(NA - 2, Math.floor(x)), j = Math.min(NS - 2, Math.floor(y)), u = x - i, v = y - j; a.copy(S[i][j]).lerp(S[i + 1][j], u); b.copy(S[i][j + 1]).lerp(S[i + 1][j + 1], u); return o.copy(a).lerp(b, v); };
    return (az, l, k, pin) => { let A = ((az % TAU) + TAU) % TAU, s = 1; if (A > Math.PI) { A = TAU - A; s = 0; } const x = clamp((A - A0) / (Math.PI - A0), 0, 1) * (NA - 1), y = clamp(l / H, 0, NS - 1), p = get(G[s], x, y, V()), n = get(NN[s], x, y, V()).normalize(); if (pin) { if (l < 0) p.lerp(G[s][NA - 1][0], Math.min(1, -l / 9)); const e = 1 - ss(0, 8, l); p.y = lerp(p.y, top(p.x, p.z) + .3, e); n.lerp(V(0, 1, 0), e).normalize(); } return p.addScaledVector(n, k).applyMatrix4(Wi); };
  }

  // 一颗头上的头发：网格＋它自己的链子
  function strands(h) {
    const bones = [new T.Bone()], inv = [new T.Matrix4()], loc = CH.map(c => c.r.map(p => p.clone())); CH.forEach(c => { for (let j = 0; j < NJ; j++) { bones.push(new T.Bone()); inv.push(new T.Matrix4().makeTranslation(-c.r[j].x, -c.r[j].y, -c.r[j].z)); } }); bones.forEach(b => { b.matrixAutoUpdate = false; });
    const m = new T.SkinnedMesh(hairG, hairM); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.bindMode = 'detached'; h.add(m); m.bind(new T.Skeleton(bones, inv), new T.Matrix4()); // 骨头直接用头的坐标，不进场景
    const pos = CH.map(() => Array.from({ length: NJ + 1 }, () => V())), old = CH.map(() => Array.from({ length: NJ + 1 }, () => V())), q = new T.Quaternion(), a = V(), b = V(), S1 = V(1, 1, 1), M = new T.Matrix4(), W = new T.Matrix4(), Wi = new T.Matrix4(), g = V(), up = V(), hq = new T.Quaternion(), hi = new T.Quaternion(), t0 = V(), KEEP = [1, .34, .15, .07, .035, .02, .014] /* 越往梢越随它垂；梢上再紧一点，低头时背后的头发就会翘着不落 */;
    const write = () => { CH.forEach((c, k) => { for (let j = 0; j < NJ; j++) { a.subVectors(c.r[j + 1], c.r[j]).normalize(); b.subVectors(loc[k][j + 1], loc[k][j]).normalize(); q.setFromUnitVectors(a, b); bones[1 + k * NJ + j].matrixWorld.compose(loc[k][j], q, S1); } }); };
    const offHead = p => { t0.copy(p).applyMatrix4(Wi); for (const [cx, cy, cz, rx, ry, rz] of [[0, 1.6, -1, 10.5, 10.2, 10.7], [0, -4.2, 1.2, 8.6, 6.4, 8.9]]) { const x = (t0.x - cx) / rx, y = (t0.y - cy) / ry, z = (t0.z - cz) / rz, l = Math.hypot(x, y, z); if (l < 1 && l > .01) { t0.set(cx + x / l * rx, cy + y / l * ry, cz + z / l * rz); p.copy(t0).applyMatrix4(W); } } };
    write(); let ready = false, pd = 1 / 60, dt0 = 1, laid = '', rest; const lp = V(), hv = V();
    return {
      m, loc, write,
      /* 躺着：换成铺在枕头上的那一头（只有睡着的她用）。她翻身时头会转，枕头上的头发留在原地：
         发根跟着头，越往梢越跟着躺下时的位置（bed 那根骨头）。每帧叫，没动就直接返回 */
      spread(top) {
        if (!rest) { rest = new T.Matrix4().compose(h.position, h.quaternion, S1); m.geometry = mkHair({ W: rest, top }); m.bind(new T.Skeleton([bones[0], bones[1]], [new T.Matrix4(), new T.Matrix4()]), new T.Matrix4()); }
        const tag = h.rotation.y.toFixed(4) + h.rotation.z.toFixed(4) + h.scale.x.toFixed(4); if (tag === laid) return; laid = tag; bones[1].matrixWorld.compose(h.position, h.quaternion, h.scale).invert().multiply(rest);
      },
      /* B：身体在哪 { N, cq, sh, el, palm }。cut：换镜头了，直接落到位 */
      tick(dt, cut, B) {
        W.compose(h.position, h.quaternion, S1); Wi.copy(W).invert(); hq.copy(h.quaternion); hi.copy(hq).conjugate(); const ci = B.cq.clone().conjugate(); up.set(0, -1, 0).applyQuaternion(hq); g.set(0, -1, 0).sub(up).multiplyScalar(980); // 站直时重力已经算在梳好的样子里，只补差的那一点
        const push = (p, back) => {
          offHead(p);
          t0.copy(p).sub(B.N).applyQuaternion(ci); const zl = 12 * ss(-1, 9, t0.y) - 4.5; if (back && t0.y < 9 && t0.z > zl) { t0.z = lerp(t0.z, zl, .85); p.copy(t0).applyQuaternion(B.cq).add(B.N); } /* 背后的头发留在背上：深深弯腰时要是让它翻过肩膀掉到前面，会在脖子边搅成一团黑的 */ if (t0.y < 1.6 && t0.y > -46) { const [rx, rz] = bodyR(-t0.y), X = rx + 1.3, Z = rz + 1.4, e = Math.hypot(t0.x / X, (t0.z + 2.6) / Z); if (e < 1 && e > .01) { t0.x /= e; t0.z = (t0.z + 2.6) / e - 2.6; p.copy(t0).applyQuaternion(B.cq).add(B.N); } }
          for (let i = 0; i < 2; i++) { a.subVectors(B.el[i], B.sh[i]); b.subVectors(p, B.sh[i]); const t = clamp(b.dot(a) / a.lengthSq(), 0, 1); b.addScaledVector(a, -t); const l = b.length(); if (l < 6.4 && l > .01) p.addScaledVector(b, (6.4 - l) / l); b.subVectors(p, B.palm[i]); const n = b.length(); if (n < 5.6 && n > .01) p.addScaledVector(b, (5.6 - n) / n); }
        };
        const step = (d, damp, keep) => CH.forEach((c, k) => { const P = pos[k], O = old[k]; P[0].copy(c.r[0]).applyMatrix4(W); for (let j = 1; j <= NJ; j++) { const p = P[j]; t0.subVectors(p, O[j]).multiplyScalar(d / pd).addScaledVector(hv, -d / dt0).clampLength(0, 1.5 * d * 60).multiplyScalar(damp).addScaledVector(hv, damp * d / dt0); /* 比头快多少有个上限：她一起身，发梢会抽成鞭子 */ O[j].copy(p); p.add(t0).addScaledVector(g, d * d); a.copy(c.r[j]).applyMatrix4(W); p.lerp(a, 1 - Math.pow(1 - KEEP[j], keep)); } for (let n = 0; n < 2; n++) for (let j = 1; j <= NJ; j++) { a.subVectors(P[j], P[j - 1]); P[j].copy(P[j - 1]).addScaledVector(a, c.l[j - 1] / (a.length() || 1)); push(P[j], c.g === 2); } });
        /* 一帧里头挪了 9 厘米以上，是换了地方，不是走过去的 */ let cap = 1e9; const far = ready && lp.distanceTo(h.position) > 9; hv.subVectors(h.position, lp); lp.copy(h.position); if (cut || far || !ready || dt <= 0) { ready = true; pd = 1 / 60; hv.set(0, 0, 0); dt0 = 1; CH.forEach((c, k) => c.r.forEach((p, j) => { pos[k][j].copy(p).applyMatrix4(W); old[k][j].copy(pos[k][j]); })); for (let n = 0; n < 40; n++) step(1 / 60, .7, 1); CH.forEach((c, k) => pos[k].forEach((p, j) => old[k][j].copy(p))); }
        else { cap = 125 * dt; const n = Math.ceil(dt * 55), d = dt / n; dt0 = dt; for (let i = 0; i < n; i++) { step(d, Math.pow(.93, d * 60), d * 60); pd = d; } }
        /* 被肩膀、胳膊推开的那一下可能一帧跳出去好几厘米，画出来的头发每帧只让动这么多，两三帧补上 */ CH.forEach((c, k) => pos[k].forEach((p, j) => { t0.copy(p).applyMatrix4(Wi).sub(loc[k][j]); loc[k][j].add(t0.clampLength(0, cap)); })); for (const c of loc) c[0].copy(CH[loc.indexOf(c)].r[0]); write();
      }
    };
  }
  // 发夹：一朵向日葵，和跑轮是一对
  let clipAt, petals; function clip(h) {
    const g = group(h, clipAt.p.x, clipAt.p.y, clipAt.p.z); g.quaternion.setFromUnitVectors(V(0, 0, 1), clipAt.n); g.rotateZ(.2); g.scale.setScalar(.8); if (!petals) { // 花瓣并成一个模型：一片一片画的话，光一个发夹每帧就要多画四十多次
      const P = [], N = [], K = [], I = [], o = new T.Object3D(), pg = new T.SphereGeometry(1, 14, 8); o.rotation.order = 'ZYX';
      for (let i = 0; i < 22; i++) { const u = i % 2, t = i / 22 * TAU, k = col(u ? '#f4bd3c' : '#e39a27'), b = P.length / 3; o.position.set(Math.cos(t) * 1.32, Math.sin(t) * 1.32, u ? .1 : -.06); o.scale.set(.72, .3, .12); o.rotation.set(0, -.22, t); o.updateMatrix(); const q = pg.clone().applyMatrix4(o.matrix), n = q.attributes.position.count; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let j = 0; j < n; j++) K.push(k.r, k.g, k.b); for (const j of q.index.array) I.push(j + b); }
      petals = new T.BufferGeometry(); [['position', P], ['normal', N], ['color', K]].forEach(([n, v]) => petals.setAttribute(n, new T.Float32BufferAttribute(v, 3))); petals.setIndex(I);
    } mesh(petals, std('#ffffff', { roughness: .5, vertexColors: true }), g);
    const m = mesh(new T.SphereGeometry(1, 28, 14), solid({ color: col('#5d3a20'), roughness: .75 }, 'vec2 q=vO.xy*7.;float k=length(fract(q)-.5);K*=.7+.7*smoothstep(.5,.15,k);hgt=smoothstep(.45,.1,k)*.05;'), g, 0, 0, .06); m.scale.set(.86, .86, .34);
  }

  const MOOD = {
    calm: { b0: 0, b1: 0, b2: 0, lid: 0, low: 0, dr: 0, joy: 0, sz: 1.07, w: 1.5, c: .3, u: 0, d: 0, k: 0 }, // 平静
    surprise: { b0: .5, b1: .85, b2: .6, lid: -.12, sz: .9, w: .8, c: 0, u: .5, d: .8, k0: 420 }, // 惊讶：只有它是一下子跳出来的
    worry: { b0: 1.2, b1: .7, b2: -.35, lid: -.1, dr: .42, sz: .96, w: .9, c: -.16, u: .3, d: .5, k0: 300 }, // 慌了：在外面找到你的那一下。眉心高高抬起、外眼角往下掉；只睁大眼睛的话，从下往上看是在瞪人
    relief: { b0: .9, b1: .5, b2: -.3, lid: .05, low: .14, dr: .2, w: 1.35, c: .36 }, // 松一口气
    smirk: { b0: .15, b1: .35, b2: .25, lid: .12, low: .22, w: 1.45, c: .5, k: .3 }, // 忍着笑
    tender: { b0: .6, b1: .3, b2: -.2, lid: .16, low: .16, dr: .12, w: 1.35, c: .42 }, // 舍不得：眉心抬起来，嘴角还是往上的，不能像要哭
    sleepy: { b0: .3, b1: .1, b2: -.4, lid: .46, dr: .16, w: 1, c: .2 }, // 困
    shut: { b0: .5, b1: .2, b2: -.25, lid: 1, dr: .05, w: 1.1, c: .3 }, // 闭着眼：呼一口气，或者睡着了
    yawn: { b0: .8, b1: .3, b2: -.3, lid: .92, dr: .3, w: .8, c: 0, d: 1.2 } // 打哈欠
  };
  const lashM = std('#38191c', { roughness: .55 }), creaseM = std('#d98a7a', { roughness: .7 }), browM = std('#7d5a4e', { roughness: .9 }), lipM = std('#b4504e', { roughness: .5 });

  /* 眼睛画在一片微微弧起来的面上：上面深、下面亮，像光从上往下透过去的玻璃珠。
     颜色从上到下：酒红 → 赤茶 → 蜂蜜色；瞳孔是竖的；眼白上半截压着睫毛的影子。 */
  function eyeMat() {
    const U = { uG: { value: new T.Vector4(0, 0, 1, 2) } }, m = solid({ roughness: .16, envMapIntensity: .25 }, 'IRIS'), old = `
      vec2 p=(vO.xy-uG.xy-vec2(0.,-.05))/(vec2(2.02,2.38)*uG.z);float q=length(p),a=atan(p.y,p.x);
      float fi=vn(vec3(cos(a)*6.,sin(a)*6.,q*1.2))*.6+vn(vec3(cos(a)*15.,sin(a)*15.,q*2.+4.))*.4,top=smoothstep(-1.5,.1,vO.y-uG.w);
      vec3 W=mix(${v3('#fffaf7')},${v3('#e6ccd2')},top*.7);W=mix(W,W*vec3(1.,.74,.68),smoothstep(1.75,2.6,abs(vO.x))*.8);
      vec3 I=mix(${v3('#a55a38')},${v3('#48202c')},smoothstep(-.12,.62,p.y));I=mix(I,${v3('#eaa650')},smoothstep(.12,-.62,p.y));
      I=mix(I,${v3('#ffe09a')},smoothstep(-.28,-.86,p.y)*smoothstep(1.,.72,q)*.9);I*=.84+.32*fi;
      I=mix(I,${v3('#260a12')},smoothstep(.47,.36,length(p*vec2(1.06,.92)+vec2(0.,-.03))));I=mix(I,${v3('#34101a')},smoothstep(.8,.97,q)*.9);
      K=mix(W,I,smoothstep(1.02,.96,q));K*=1.-.45*top;`;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = 'varying vec3 vO;uniform vec4 uG;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nvec3 K=vec3(1.),irE=vec3(0.);{${old}irE=mix(W*.8,I*(1.+.5*smoothstep(-.1,-.8,p.y)),smoothstep(1.02,.92,q))*smoothstep(.06,-.3,vO.y-uG.w);}diffuseColor.rgb=K;`)
        // 高光：一大一小，两只眼睛都在同一边。暗处也留着，眼睛才是活的
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{vec2 p=vO.xy-uG.xy*.72;vec2 h1=mat2(.94,-.34,.34,.94)*(p-vec2(-.62,.86));float h=smoothstep(1.,.86,length(h1/vec2(.5,.62)))+.8*smoothstep(1.,.7,length((p-vec2(.74,-.86))/vec2(.26,.3)))+.35*smoothstep(1.,.6,length((p-vec2(.32,-1.3))/vec2(.13,.13)));totalEmissiveRadiance+=irE*.42+vec3(1.,.985,.97)*h*.92*smoothstep(.06,-.1,vO.y-uG.w);}`);
    }; m.customProgramCacheKey = () => 'girleye'; noAO(m); return [m, U.uG.value];
  }

  const rimX = i => -Math.cos(i / 20 * Math.PI) * LX, rimY = x => LY * Math.sqrt(Math.max(0, 1 - (x / LX) ** 2)); // 眼皮外沿：绕着眼窝的一圈
  function mkHead(awake) {
    if (!ready) { build(); ready = true; }
    const h = new T.Group(), hp = headG.P.slice(), hn = headG.N.slice(), hs = headG.S.slice(), hg = new T.BufferGeometry(); // 位置和法线每颗头自己一份：嘴要动
    [['position', hp, 3], ['normal', hn, 3], ['color', headG.C, 3], ['fur', headG.F, 1]].forEach(([k, a, n]) => hg.setAttribute(k, new T.BufferAttribute(a, n))); hg.setIndex(headG.I); mesh(hg, faceM, h); h.strands = strands(h); clip(h);
    const dyn = (n, S, mat, p, side) => { const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * (S + 1) * 3), N = new Float32Array(P.length), ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; side ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(ix); const m = mesh(g, mat, p); m.castShadow = false; m.frustumCulled = false; return { m, g, P, N, done() { g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } }; };
    // 软条：给一串点和法线、每处多粗，重新铺一遍；fl 压扁多少
    const rod = (n, mat, p, fl = 1) => { const S = 7, d = dyn(n, S, mat, p), t = V(), b = V(); return { m: d.m, lay(at, wd) { const Cc = Array.from({ length: n + 1 }, (_, i) => at(i / n)); Cc.forEach((q, i) => { t.subVectors(Cc[Math.min(n, i + 1)].p, Cc[Math.max(0, i - 1)].p).normalize(); b.crossVectors(q.n, t).normalize(); const w = wd(i / n); for (let j = 0; j <= S; j++) { const a = j / S * TAU, c = Math.cos(a), s = Math.sin(a), k = (i * (S + 1) + j) * 3; for (const [o, e] of [[0, 'x'], [1, 'y'], [2, 'z']]) { d.N[k + o] = q.n[e] * c + b[e] * s; d.P[k + o] = q.p[e] + (q.n[e] * c * fl + b[e] * s) * w; } } }); d.done(); } }; };
    const spline = pts => { const L = pts.length - 1; return u => { const f = u * L, i = Math.min(L - 1, f | 0), k = f - i, q = j => pts[clamp(j, 0, L)]; return [0, 1].map(c => { const [a, b, d, e] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return .5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k); }); }; };
    const onFace = (pts, off) => { const f = spline(pts); return u => { const q = face(...f(u)); q.p.addScaledVector(q.n, off); return q; }; };
    const taper = (r, a = .5, pw = 2) => u => r * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u < a ? (a - u) / a : (u - a) / (1 - a)), pw)), .6) + .012;

    const [eyeM, G] = eyeMat(), PN = 14, PM = 40;
    let shutK = 0; const vp = V(), vn = V(), eyes = [-1, 1].map((s, i) => {
      const { p, q } = eyeAt[i], e = group(h, p.x, p.y, p.z); e.quaternion.copy(q);
      const M = flatZ[i], tz = (x, y, c = 0) => { const a = clamp((x + 3.8) / GS, 0, GE - 1.001), b = clamp((y + 3.8) / GS, 0, GE - 1.001), m = a | 0, n = b | 0, z = (u, v) => M[(v * GE + u) * 4 + c]; return lerp(lerp(z(m, n), z(m + 1, n), a - m), lerp(z(m, n + 1), z(m + 1, n + 1), a - m), b - n); };
      const dome = (x, y) => { const r = (x / LX) ** 2 + (y / LY) ** 2; return .15 * Math.max(0, 1 - r) ** 2 * (1 + shutK); }, lz = (x, y) => tz(x, y) + dome(x, y); // 眼皮：和脸同一个面，中间稍微鼓一点；到外沿鼓起来的部分收成 0，连斜度也是 0，所以看不出接缝
      const on = (x, y, o) => { const n = V(lz(x - .15, y) - lz(x + .15, y), lz(x, y - .15) - lz(x, y + .15), .3).normalize(); return { p: V(x, y, lz(x, y)).addScaledVector(n, o), n }; };
      { const P = [], N = [], I = []; for (let a = 0; a <= PN; a++) for (let b = 0; b <= PM; b++) { const r = a / PN, t = b / PM * TAU, x = Math.cos(t) * r * RX, y = Math.sin(t) * r * RY, n = V(x * .07, y * .07, 1).normalize(); P.push(x, y, tz(x, y) - lerp(DZ, .1, r ** 3)); /* 边上贴回皮肤底下，斜着看才不会从眼角望进脑袋里 */ N.push(n.x, n.y, n.z); if (a < PN && b < PM) { const k = a * (PM + 1) + b; I.push(k, k + PM + 1, k + 1, k + 1, k + PM + 1, k + PM + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); const m = mesh(g, eyeM, e); m.castShadow = false; }
      return { s, e, q, p, tz, dome, lz, on, up: dyn(20, 7, faceM, h, 1), dn: dyn(20, 5, faceM, h), lash: rod(26, lashM, e, .7), hair: [0, 1, 2].map(() => rod(6, lashM, e, .8)), crease: rod(18, creaseM, e, .5), low: rod(12, creaseM, e, .5), brow: rod(16, browM, h, .55) };
    });
    { // 眼皮越靠睫毛越粉一点
      const k = col('#f4b9a4'), k0 = col(SK), c = [k.r / k0.r, k.g / k0.g, k.b / k0.b]; eyes.forEach(q => [[q.up, 8], [q.dn, 6]].forEach(([d, S]) => { const n = d.P.length / 3, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) a[i * 3 + e] = lerp(1, c[e], .55 * ss(.6, 2.4, rimY(rimX(i / S | 0))) * ((i % S) / (S - 1)) ** 1.8); d.g.setAttribute('color', new T.BufferAttribute(a, 3)); d.g.setAttribute('fur', new T.BufferAttribute(new Float32Array(n), 1)); }));
    }
    /* ---------- 嘴 ----------
       嘴是脸上的一道口子。动的是嘴边那一片点：离嘴缝越远跟着动得越少，到鼻子、下巴边上就不动了。
       闭着时唇缝上压一条细线，两头尖；张开后里面有一排牙、舌头，再往里是暗的。 */
    const lip = rod(24, lipM, h, .5), lip2 = rod(24, lipM, h, .5), MW = 18, IN = [[0, .03, '#b4504e'], [.03, .2, '#a5484a'], [.05, .24, '#fffaf5'], [-1, .25, '#fffaf5'], [-1, .45, '#8a343a'], [.48, 1.1, '#7c2b33'], [.62, .7, '#ee8f8a'], [.93, .25, '#f4a49c'], [1, .03, '#b4504e']], MH = IN.length - 1;
    const maw = mesh(new T.PlaneGeometry(1, 1, MW, MH), std('#ffffff', { roughness: .5, vertexColors: true }), h); { const a = []; for (const r of IN) { const c = col(r[2]); for (let i = 0; i <= MW; i++) a.push(c.r, c.g, c.b); } maw.geometry.setAttribute('color', new T.Float32BufferAttribute(a, 3)); } maw.material.side = T.DoubleSide; maw.castShadow = maw.receiveShadow = false; noAO(Object.assign(maw.material, { onBeforeCompile: s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*.3;'); }, customProgramCacheKey: () => 'maw' })); maw.frustumCulled = false;
    const M0 = { w: 1, c: 0, k: 0, u: 0, d: 0 }; let mKey = '';
    const lift = x => M0.c * Math.min(Math.abs(x), M0.w) ** 2 * .62 * (1 + M0.k * Math.sign(x)) * (1 - ss(M0.w, M0.w + 1.5, Math.abs(x))), gape = x => Math.pow(Math.max(0, 1 - (x / M0.w) ** 2), .6);
    const edge = (x, up) => { const dy = lift(x) + (up ? M0.u : -M0.d) * gape(x), z = Zf(x, YM + (up ? .02 : -.02)) + (Zb(x, YM + dy) - Zb(x, YM)) - lips(x, YM) * .8 * ss(.05, .5, M0.u + M0.d); return { p: V(x, YM + dy, z), n: grad(x, YM + (up ? .3 : -.3)) }; };
    function mouth(w, c, k, u, d) {
      const key = [w, c, k, u, d].map(v => v.toFixed(3)).join(); if (key === mKey) return; mKey = key; Object.assign(M0, { w, c, k, u, d }); const { P, S, sl, lp } = headG, open = u + d > .04, flat = .8 * ss(.05, .5, u + d);
      for (const [i, j] of PI0) { const e = at(i, j), x = P[e * 3], y = P[e * 3 + 1], b = y - YM, a = Math.abs(b), up = j <= JM, dy = lift(x) * (1 - ss(.1, 1.5, a)) + (up ? u * (1 - ss(0, 1.15, a)) : -d * (1 - ss(.1, 2, a))) * gape(x), z = sl[e] * dy; hp[e * 3 + 1] = y + dy; hp[e * 3 + 2] = P[e * 3 + 2] + z - lp[e] * flat; hs[e] = S[e] + z - lp[e] * flat * SHL; }
      for (const [i, j] of PI0) lay(hp, hn, hs, i, j, open && Math.abs(P[at(i, j) * 3]) < w * .97); hg.attributes.position.needsUpdate = hg.attributes.normal.needsUpdate = true;
      const X = t => (t * 2 - 1) * w, thin = 1 - .35 * ss(.1, .5, u + d); lip.lay(t => { const q = edge(X(t), true); q.p.addScaledVector(q.n, .055); return q; }, t => (.066 * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(t, 0, 1))), .45) + .006) * thin);
      lip2.m.visible = maw.visible = open; if (!open) return; lip2.lay(t => { const q = edge(X(t), false); q.p.addScaledVector(q.n, .02); return q; }, t => .04 * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(t, 0, 1))), .5) + .004);
      const A = maw.geometry.attributes.position, N = maw.geometry.attributes.normal; for (let i = 0; i <= MW; i++) { const x = (i / MW * 2 - 1) * w, a = edge(x, true).p, b = edge(x, false).p, H = a.y - b.y, t = H > .01 ? Math.min(.3, H * .3) * ss(.42, .75, w) / H : 0; /* 嘴缩成小圆的时候不露牙 */ IN.forEach(([f, dz], j) => { if (f < 0) f = t; A.setXYZ(j * (MW + 1) + i, x * (1 - .06 * Math.min(1, dz)), lerp(a.y, b.y, f), lerp(a.z, b.z, f) - dz * Math.min(1, H * 3)); N.setXYZ(j * (MW + 1) + i, 0, 0, 1); }); } A.needsUpdate = N.needsUpdate = true;
    }

    /* ---------- 表情 ----------
       b 眉毛里端、中间、外端各抬多高；lid 上眼皮盖住多少（1 闭上，负的是瞪大），low 下眼皮抬多少，dr 外眼角耷拉多少；joy 眼睛笑弯；sz 瞳仁大小；
       嘴：w 半宽，c 嘴角往上弯多少，u、d 张开时往上、往下多大，k 哪边嘴角更高 */
    const now = { ...MOOD.calm }, vel = {}, KEY = Object.keys(now); let to = MOOD.calm, name = 'calm', mt = 0, clock = Math.random() * 9, wink = 2, gx = 0, gy = 0, sx = 0, sy = 0, sT = 0, talk = 0, drawn = '';
    function draw(shut = 0) {
      const n = now, joy = clamp(n.joy, 0, 1), gd = ss(.12, .55, -gy) /* 眼睛往下看时，上眼皮跟着垂一点、眉心抬起来，是低头看小东西的样子；不跟着动就成了从眉毛底下瞪人 */, tilt = ss(.12, .6, 2 * (h.quaternion.y * h.quaternion.z - h.quaternion.w * h.quaternion.x) * -1) /* 整个头低下来多少。额头往前倾，平视时上眼皮看着是往鼻子那边斜下去的，像在瞪人，所以头越低越要把外眼角放下来 */, lid = Math.max(n.lid, shut, joy, gd * .2 + n.lid * .4), qf = v => v.toFixed(3), key = [...KEY.map(k => qf(n[k])), qf(shut), tilt.toFixed(2), qf(gx), qf(gy), qf(talk)].join(); if (key === drawn) return; drawn = key;
      const cl = clamp(lid, 0, 1); shutK = ss(.35, 1, cl); const k = x => Math.max(0, 1 - (x / OW) ** 2);
      G.set(gx, gy, n.sz, lerp(2.15, -1.3, cl));
      eyes.forEach(q => {
        const { s, on, lz } = q, shutY = x => lerp(-1.15 - .5 * k(x), -.95 + 1.15 * k(x), joy) - .12 * s * x * (1 - joy), topY = x => (1.8 - Math.min(0, lid) * 1.6) * Math.pow(k(x * (s * x > 0 ? .97 : 1.02)), .52) + .07 * s * x - .05, sag = x => (n.dr + gd * .8 * ss(0, .06, cl) + tilt * .36) * s * x * (1 - joy) * .7, hi = x => lerp(topY(x), shutY(x), cl) - sag(x), lo = x => lerp(-2.12 * Math.pow(k(x), .55) + .06 * s * x + n.low * 1.5 * k(x), shutY(x) - sag(x), Math.max(joy, ss(.55, 1, cl)));
        [[q.up, 7, 3.3, hi], [q.dn, 5, -3.3, lo]].forEach(([d, S, y0, f]) => { for (let i = 0; i <= 20; i++) { const x = rimX(i), yr = Math.sign(y0) * rimY(x), cx = clamp(x, -OW, OW), y1 = Math.abs(yr) < .05 ? yr : clamp(lerp(f(cx), (hi(cx) + lo(cx)) / 2 - Math.sign(y0) * .06, ss(0, .2, Math.abs(x) - OW)), -rimY(x), rimY(x)); /* 眼角以外上下眼皮要合拢，不然漏出一小条眼白 */ for (let j = 0; j <= S; j++) { const y = lerp(yr, y1, j / S), a = (i * (S + 1) + j) * 3; vp.set(x, y, lz(x, y) + (j ? .02 : -.03)).applyQuaternion(q.q).add(q.p).toArray(d.P, a); vn.set((q.dome(x - .2, y) - q.dome(x + .2, y)) / .4, (q.dome(x, y - .2) - q.dome(x, y + .2)) / .4, 0).applyQuaternion(q.q); vn.x += q.tz(x, y, 1); vn.y += q.tz(x, y, 2); vn.z += q.tz(x, y, 3); vn.normalize().toArray(d.N, a); } } d.done(); });
        const lx = u => s * lerp(-2.42, 3.4, u), ly = x => { const o = s * x, w = Math.max(0, o - 2.35); return hi(clamp(x, -OW, OW)) + w * lerp(.62, -.3, cl); };
        q.lash.lay(u => { const x = lx(u); return on(x, ly(x), .05); }, u => lerp(.1, .36, ss(0, .6, u)) * ss(-.04, .16, u) * (1 - ss(.7, 1, u) * .95) * lerp(1, .8, cl));
        q.hair.forEach((r, i) => { const x0 = s * [1.7, 2.3, 2.85][i], y0 = ly(x0), L = [.5, .66, .62][i], dx = s * [.36, .55, .75][i], dy = lerp([.9, .72, .42][i], [-.8, -.62, -.4][i], cl); r.lay(u => on(x0 + dx * L * u, y0 + dy * L * u + .16 * u * u * (1 - 2 * cl), .06 + .2 * u), u => .115 * (1 - u) + .01); });
        q.crease.lay(u => { const x = s * lerp(-1.9, 2.5, u), y = topY(clamp(x, -OW, OW)) + lerp(.5, .1, cl); return on(x, y, .005); }, u => (.045 * Math.sin(Math.PI * clamp(u, 0, 1)) + .004) * (1 - shutK)); // 双眼皮那道：整条贴在皮上。以前半埋着，瞪眼时只露出中间一小截，像脸上沾了根毛
        q.low.lay(u => { const x = s * lerp(-1.2, 2.35, u); return on(x, lo(clamp(x, -OW, OW)) - .06, .02); }, u => .075 * Math.sin(Math.PI * u * .92) + .004);
        const bx = s * n.k * .4; q.brow.lay(onFace([[2.5, 1.4 + n.b0 + gd * .7], [4.4, 1.8 + n.b1 + bx + gd * .3], [6.1, 1.3 + n.b2 + bx], [7, .66 + n.b2 + bx]].map(([x, y]) => [s * x, y]), .05), u => .2 * Math.pow(Math.max(0, 1 - u), .5) * ss(-.03, .4, u) + .01);
      });
      const open = talk * .6; mouth(n.w * .7 * (1 - open * .25), n.c, n.k, n.u * .8 + open * .12, n.d * .9 + open * .8);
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
