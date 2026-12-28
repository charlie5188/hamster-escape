/* 仓鼠本体：一副标准骨架，外面裹一层会晃的肉。
   骨架（见 REST）：胯—腰—胸—头一条脊柱，四条腿各两节，耳朵、口鼻、下巴、眉、胡须、尾巴都有自己的骨头。所有动作只转骨头，四条腿用反向解算去够脚该在的地方，够不着就停在最远处，不会脱开。
   肉（见 df）：腮帮子鼓起来、呼吸、摊平、停下时往前拥，这几样是软的，算在骨头外面。
   “q 弹”来自几根弹簧（见 tick）：身体总比脚慢半拍，停下会往前拥一下，落地会摊开再弹回来。
   脸要显得可爱，靠比例，更靠它一直在动：鼻子嗅、胡须扫、耳朵转向声音、眼皮会眯会垂。 */
const Hamster = (() => {
  const { E, C, mesh } = Sculpt, SC = .9;
  const V3 = (x, y, z) => new T.Vector3(x, y, z), two = f => [f(-1), f(1)];
  const ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  /* 嘴。以前是在脸上贴一片红色，嘴线、红色、下巴各算各的，张大了就对不齐。
     现在皮上真的有一道口子：上沿是“ω”（lobe），下沿离上沿 gap(x)，这条窄缝跟着下巴的骨头被拉开；缝里的皮不画（见 hide 里的 discard），露出后面凹进去的口腔。
     嘴线、口腔的边、牙根都从同一个曲面 mS 上取点、挂同样的骨头，所以张多大都是同一条边。 */
  const MT = 2.1, MW = .46, MG = .26, lobe = x => MT - .15 * Math.sin(Math.min(1, Math.abs(x) / MW) * Math.PI * .78), gap = x => MG * Math.max(0, 1 - (x / MW) ** 2) ** .9, NB0 = 2.38;
  /* 离嘴缝多远：鼻子底下那道竖线（人中）加上左右两撇。闭着嘴时没有另外的“嘴线”模型，就是皮上的一道沟，沟里颜色深一点、毛往两边分开。
     以前是贴在脸上的两根细管子，近看像拿软管弯出来的 */
  const seam = (x, y) => { const a = Math.abs(x), v = Math.hypot(a, Math.max(0, y - NB0, MT - y)); let d = 9; for (let i = 0; i <= 12; i++) { const u = i / 12 * MW; d = Math.min(d, Math.hypot(a - u, y - lobe(u))); } return Math.min(v, d); };
  /* 骨头的原位（建模时的站姿）。四条腿建模时往外往下伸直，和肚子分得开，皮才不会粘在一起；平时是收着的。
     成对的都是先 -x 后 +x */
  /* 轮廓要像一块软年糕，不能像熊。区别在头顶：额头又高又圆、圆耳朵立在头顶，就是熊；
     仓鼠的头是扁的，从鼻尖到后背是一条缓坡，最高的地方在背上，耳朵小、长在两侧，重量全摊在下半截（腮和屁股最宽）。
     耳朵就是“头到这里为止”的记号：人看侧面，是拿耳朵判断头有多长的。真仓鼠的眼睛大致在鼻尖和耳朵的正中间，
     耳朵离鼻尖三分之一多一点。以前耳朵长在全身的正中间，眼睛到耳朵空出一大片，看着就像半个身子都是头。
     所以耳朵要往前（AZ），后颈再收一点（见 parts），头和背才分得开。
     AX、AY、AZ 是耳朵中心，AS 是耳朵大小；上色、蒙皮、挠耳朵都按它们算。TZ 是屁股后面，尾巴从这里长出来 */
  const AX = 1.86, AY = 4.06, AZ = 1.7, AS = .74, TZ = -3.15, TY = 2.2;
  /* 比例：头和身子连成一团，脸是平的，眼睛是竖着的椭圆、放得低又分得开，鼻子嘴挤在一小块里，手脚短短的。
     EX、EY、EZ 是眼珠中心，YS 是眼睛竖着拉长多少；上色、眼皮、五官都按它们算，要挪眼睛只改这里。
     ES 是眼睛整个多大：眼珠、眼窝、眼皮、闭眼那道缝一起缩放，只改它就行。1 是原来的大小，占了大半张脸，像玩偶不像仓鼠 */
  const EX = 1.24, EY = 2.8, EZ = 3.43, YS = 1.12, ES = .7, eG = `vec3(${EX},${EY},${EZ})`;
  const REST = { hip: V3(0, 2, -1.5), spine: V3(0, 2.2, -.4), chest: V3(0, 2.2, .5), head: V3(0, 2.2, 1), muz: V3(0, 2.3, 3.35), jaw: V3(0, 1.95, 2.5), tail: V3(0, TY - .04, TZ + .1) }, PAR = { spine: 'hip', chest: 'spine', head: 'chest', muz: 'head', jaw: 'head', tail: 'hip' };
  const pair = (n, p, f) => [-1, 1].forEach((s, i) => { REST[n + i] = f(s); if (p) PAR[n + i] = p; });
  pair('ear', 'head', s => V3(s * (AX - .3), AY - .5, AZ)); pair('brow', 'head', s => V3(s * EX, 3.6, 3.05)); pair('whk', 'muz', s => V3(s * .55, 2.2, 4.1));
  pair('arm', '', s => V3(s * 1.2, 1.5, 1.7)); pair('fore', '', s => V3(s * 1.8, .28, 1.5)); pair('leg', '', s => V3(s * 1.5, 1.6, -1.5)); pair('shin', '', s => V3(s * 2.7, .25, -1.1));
  const WRIST = two(s => V3(s * 1.95, -.85, 1.75)), ANKLE = two(s => V3(s * 2.9, -1.3, -1.65)), BN = Object.keys(REST), ID = Object.fromEntries(BN.map((n, i) => [n, i])), NB = BN.length;
  const U = { uB: { value: BN.flatMap(() => [new T.Vector4(1, 0, 0, 0), new T.Vector4(0, 1, 0, 0), new T.Vector4(0, 0, 1, 0)]) }, uSq: { value: 1 }, uSt: { value: 1 }, uMe: { value: 0 }, uBe: { value: 0 }, uRe: { value: 0 }, uCk: { value: new T.Vector2() }, uBr: { value: 0 }, uBk: { value: 0 }, uTw: { value: new T.Vector2() }, uHd: { value: new T.Vector3() }, uLg: { value: new T.Vector3() }, uFl: { value: new T.Vector3() }, uNo: { value: 0 }, uGd: { value: .03 }, uGz: { value: new T.Vector2() }, uLd: { value: new T.Vector4(0, -1, 0, -1) }, uLo: { value: new T.Vector2() }, uTo: { value: 0 }, uYa: { value: 0 }, uGr: { value: 0 }, uBl: { value: .4 }, uPt: { value: new T.Vector4() }, uPl: { value: new T.Vector4() }, uPn: { value: new T.Vector3(0, 1, 0) } };
  const DF = `uniform vec4 uB[${NB * 3}];uniform float uGd,uGr,uYa;uniform float uRe,uMe,uBr;uniform vec2 uCk;uniform vec3 uLg,uPn;uniform vec4 uPt,uPl;mat4 gM;
  mat4 bo(float i){int k=int(i+.5)*3;vec4 a=uB[k],b=uB[k+1],c=uB[k+2];return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
  void bind(vec4 i,vec4 w){gM=bo(i.x)*w.x;if(w.y>0.)gM+=bo(i.y)*w.y;if(w.z>0.)gM+=bo(i.z)*w.z;if(w.w>0.)gM+=bo(i.w)*w.w;}
  vec3 df0(vec3 p){
    if(uPt.w>0.){vec3 q=p-uPt.xyz;p-=uPn*uPt.w*.36*exp(-dot(q,q)*.6);} // 手指按下去的那一小块（uPt：按在哪、多重；用建模时的坐标，骨头怎么动都跟着）
    float sx=p.x<0.?-1.:1.,ck=p.x<0.?uCk.x:uCk.y;
    vec3 dc=p-vec3(sx*1.25,2.1,1.6);float cr=length(dc*vec3(1.,1.,.72)),cw=exp(-cr*cr*.22)*smoothstep(3.,1.7,p.y)*smoothstep(-.4,.6,p.y)*smoothstep(.45,1.25,length((vec3(abs(p.x),p.yz)-${eG})/vec3(1.,${YS},1.))),cx=smoothstep(.1,1.1,abs(p.x));p+=dc/max(cr,.4)*vec3(1.15*cx,.75*mix(.7,1.,cx),.8*cx)*cw*ck*1.5; // 腮帮子像两只小气球，从腮里往四周鼓，一直鼓到肩膀
    float bw=exp(-(p.z+.8)*(p.z+.8)*.16);p.xy*=1.+uBr*bw*vec2(.03,.022);
    float hw=smoothstep(.4,2.4,p.z);p=(gM*vec4(p,1.)).xyz; // 骨头
    float y=p.y,ms=uMe*(.2+.62*smoothstep(3.6,.3,y));p.y*=mix(1.,.4,uMe);p.x*=1.+ms;p.z*=1.+ms*.45; // 摊平
    {float d=clamp(1.5-p.y,0.,2.2),r=clamp(uRe,0.,1.);p.x*=1.-r*.06*d*d;p.z-=r*.028*d*d*smoothstep(.4,-1.6,p.z)*(p.z+.6);} // 坐起来时屁股转到底下，贴地那一圈往里收，才是圆的；不收就被地面切成一条直边，两头撑出尖角，像穿了裙子
    p+=uLg*smoothstep(.1,4.2,y)*(1.-.35*hw);return p;}
  /* df0：硬的东西（牙、舌头、鼻子、胡须）用，只跟骨头；df：皮和毛用，多一步嘴角的收缩 */
  vec3 df(vec3 p){
    if(p.z>3.&&uGr>.01){float ax=abs(p.x),j=smoothstep(0.,${MG},${MT.toFixed(2)}-.15*sin(min(1.,ax/${MW})*2.4504)-p.y);float jj=4.*j*(1.-j);p.x*=1.+uGr*(.12+.3*uYa)*jj*(1.-smoothstep(.45,1.1,ax));p.z-=uGr*(.12+.42*uYa)*jj*(1.-smoothstep(.5,1.2,ax))*smoothstep(3.,3.6,p.z);} // 张嘴时嘴角往后收，侧面看才是张开的“<”，不是一面平墙
    return df0(p);}
  vec3 dn0(vec3 p,vec3 n){vec3 a=df0(p),t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);return normalize(cross(df0(p+t*.03)-a,df0(p+b*.03)-a));}
  vec3 dn(vec3 p,vec3 n){vec3 a=df(p),t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);return normalize(cross(df(p+t*.03)-a,df(p+b*.03)-a));}\n`;
  const soften = (m, key, pos = 'df(position)', pre = '') => /* 带骨头的几何体要有 bI、bW */ { const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old && old.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = DF + pre + 'attribute vec4 bI,bW;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `bind(bI,bW);vec3 objectNormal=${pos.startsWith('df0') ? 'dn0' : 'dn'}(position,normal);`).replace('#include <begin_vertex>', `bind(bI,bW);vec3 transformed=${pos};`); }; m.customProgramCacheKey = () => 'soft' + key; return m; };

  // ---------- 形体 ----------
  const X = '#ffffff', parts = [
    /* 背要拱起来，是一只团子：最高点在屁股上方，比头顶高，从那里一路往下滑到鼻尖。
       以前背和头顶一样高，侧面看是一条平的长面包，怎么站都像被压扁了。
       也不能再高：从正面、身后看，背会从两只耳朵中间冒出来，像额头又高又尖。
       第一个是身子，第三个是头，中间那个比两头都矮一点，后颈就有一道浅浅的弯。再矮就成了驼峰 */
    E([0, 2.48, -1.12], [2.56, 2.18, 2.02], X), E([0, 2.16, .3], [2.34, 2.02, 1.7], X, { k: 1.3 }), E([0, 2.53, 1.85], [2.42, 1.67, 2.08], X, { k: .85 }),
    /* 口鼻：从额头斜着下来，越往前越细，到鼻尖收住。三段连成一个锥，不能是一个鼓包（像熊），也不能又长又方（像狗） */
    E([0, 2.8, 3.5], [.55, .5, .62], X, { k: .9 }), E([0, 2.26, 3.7], [.88, .64, .9], X, { k: .9 }), E([0, 2.4, 4.36], [.42, .36, .42], X, { k: .55 }), E([0, 1.74, 3.35], [.7, .42, .68], X, { k: .5 }), E([0, 1.76, 3.78], [.3, .2, .3], X, { k: .22 }) /* 小下巴 */,
     /* 屁股：侏儒仓鼠最招人喜欢的就是这两瓣。玩家大半时间看的是背影，以前这里是一整面光溜溜的坡，像只布袋。
        两团肉挨在一起，中间自然夹出一道缝；底要收圆、离地一点，底下才露得出小脚。要直接并上去（k 小），揉得太匀缝就没了 */
     ...[-1, 1].map(s => E([s * 1.2, 1.74, -2.2], [1.44, 1.38, 1.5], X, { k: s < 0 ? .75 : .34 })),
     C([0, TY, TZ + .25], [0, TY + .1, TZ - .34], .27, .17, X, { k: .3 })]; // 尾巴：缝顶上一小截往上翘的尖
  [-1, 1].forEach(s => parts.push(E([s * 1.66, 1.46, -1.3], [1.16, 1.12, 1.4], X, { k: .9 }), E([s * 1.68, 1.95, 1.95], [1.3, 1, 1.35], X, { k: .9 }), E([s * .37, 2.17, 3.86], [.43, .37, .42], X, { k: .2 }) /* 嘴边两瓣肉，胡须长在这上面 */, E([s * (AX - .42), AY - .62, AZ - .16], [.36, .34, .26], X, { k: .45, rot: [-.3, s * .55, -s * .72] }), E([s * EX, EY, EZ], [.5 * ES, .5 * YS * ES, .5 * ES], X, { sub: 1, k: .25 * ES }), E([s * (EX - .13 * ES), EY - .02, EZ + .3 * ES], [.4 * ES, .5 * ES, .5 * ES], X, { sub: 1, k: .2 * ES })));
  const eyeD = (ax, y, z) => Math.hypot(ax - EX, (y - EY) / YS, z - EZ) / ES;
  // 四条腿和身子是同一张皮。末端的爪子另做（要细），套在手腕、脚腕上
  [0, 1].forEach(i => { const A = n => REST[n + i].toArray(); parts.push(C(A('arm'), A('fore'), .5, .34, X, { k: .3 }), C(A('fore'), WRIST[i].toArray(), .34, .27, X, { k: .2 }), C(A('leg'), A('shin'), .8, .48, X, { k: .3 }), C(A('shin'), ANKLE[i].toArray(), .46, .3, X, { k: .2 })); });
  const segT = (p, a, b) => { const d = b.clone().sub(a), t = clamp(V3(...p).sub(a).dot(d) / d.lengthSq(), 0, 1); return [t, a.clone().addScaledVector(d, t).distanceTo(V3(...p))]; };
  // 这个点在哪条腿的哪一段上：t 0–1 上半截，1–2 下半截；m 有多属于这条腿
  function limbAt(x, y, z) { if (y > 2.4 || Math.abs(x) < .6) return null; const i = x > 0 ? 1 : 0, f = z > .3, p = [x, y, z], a = segT(p, REST[(f ? 'arm' : 'leg') + i], REST[(f ? 'fore' : 'shin') + i]), b = segT(p, REST[(f ? 'fore' : 'shin') + i], (f ? WRIST : ANKLE)[i]), up = a[1] < b[1] || a[0] < .98, t = f ? up ? a[0] : 1 + b[0] : lerp(a[0], 1 + b[0], ss(-.3, .3, a[1] - b[1])) /* 膝盖窝里离两节一样近，硬切的话弯起来会裂出小口子 */, d = up ? a[1] : b[1], r = f ? .5 : .75; return { i, f, t, m: ss(f ? .3 : .35, f ? .85 : .9, t) * (1 - ss(1.35, 2.1, d / r)) }; }
  // 头从哪开始：头又大又靠前，上半边几乎盖到背上，下巴底下还是胸口
  const headW = (y, z) => ss(-1.1, 1.7, z + clamp(y - 2.6, 0, 1.4) * .5 /* 封顶：背拱得比头高，那一截不能跟着头转 */ + Math.min(0, y - 1.7) * .8);
  // 蒙皮权重
  function weigh(x, y, z) {
    const o = [], ax = Math.abs(x), i = x > 0 ? 1 : 0, hw = headW(y, z), a0 = ss(-2.5, -.8, z), a1 = ss(-1, .5, z), L = limbAt(x, y, z), lm = L ? L.m : 0; let h = hw;
    const er = earD(ax, y, z), e = (1 - ss(.95, 1.35, er)) * ss(AY - .62, AY - .2, y); if (e > 0) { o.push([ID['ear' + i], h * e]); h *= 1 - e; }
    const jf = ss(0, MG, lobe(ax) - y), mz = ss(3.25, 3.85, z) * (1 - jf) * (1 - ss(.6, 1.1, ax)) * ss(3.1, 2.7, y), jw = ss(2.3, 3.1, z) * jf * (1 - ss(.6, 1.35, ax)), bw = 1 - ss(.35, .95, Math.hypot(ax - EX, (y - 3.62) * 1.3, z - 3.05)); o.push([ID.muz, h * mz], [ID.jaw, h * jw]); h *= Math.max(0, 1 - mz - jw); if (bw > 0) { o.push([ID['brow' + i], h * bw]); h *= 1 - bw; }
    const tl = z < TZ && Math.hypot(x, y - TY) < .4 ? ss(TZ, TZ - .2, z) : 0, b = (1 - hw) * (1 - lm); o.push([ID.head, h * (1 - lm)], [ID.chest, a1 * b], [ID.spine, a0 * (1 - a1) * b], [ID.tail, (1 - a0) * b * tl], [ID.hip, (1 - a0) * b * (1 - tl)]);
    if (L && lm > 0) { const k = L.f ? ss(.72, 1.28, L.t) : ss(.5, 1.4, L.t); /* 后腿弯得狠，过渡要长，不然膝盖折出一个尖角；再长脚踝就会变细，露出脚的接头 */ o.push([ID[(L.f ? 'arm' : 'leg') + L.i], lm * (1 - k)], [ID[(L.f ? 'fore' : 'shin') + L.i], lm * k]); } return o;
  }
  // 局部加密：嘴边的皮要被拉开好几倍，格子粗了边会歪。只加密 inside 说的那块，和旁边的大格子接好，不留缝
  function refine(G, inside, times) {
    for (; times--;) {
      const A = ['position', 'normal', 'color', 'fur'].map(k => [k, Array.from(G.attributes[k].array), G.attributes[k].itemSize]), P = A[0][1], I = G.index.array, out = [], E2 = new Map(), key = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a, on = [];
      for (let i = 0; i < I.length; i += 3) { on[i] = [0, 1, 2].some(q => { const v = I[i + q] * 3; return inside(Math.abs(P[v]), P[v + 1], P[v + 2]); }); if (on[i]) for (let q = 0; q < 3; q++) E2.set(key(I[i + q], I[i + (q + 1) % 3]), -1); }
      const mid = (a, b) => { const k = key(a, b); let m = E2.get(k); if (m === undefined) return -1; if (m < 0) { m = P.length / 3; for (const [, d, z] of A) for (let q = 0; q < z; q++) d.push((d[a * z + q] + d[b * z + q]) / 2); E2.set(k, m); } return m; };
      for (let i = 0; i < I.length; i += 3) { let v = [I[i], I[i + 1], I[i + 2]], m = v.map((a, q) => mid(a, v[(q + 1) % 3])); const n = m.filter(q => q >= 0).length; if (!n) { out.push(...v); continue; }
        if (n === 3) { out.push(v[0], m[0], m[2], m[0], v[1], m[1], m[2], m[1], v[2], m[0], m[1], m[2]); continue; }
        while (m[0] < 0 || (n === 2 && m[1] < 0)) { v = [v[1], v[2], v[0]]; m = [m[1], m[2], m[0]]; }
        n === 1 ? out.push(v[0], m[0], v[2], m[0], v[1], v[2]) : out.push(m[0], v[1], m[1], v[0], m[0], m[1], v[0], m[1], v[2]); }
      const R = new T.BufferGeometry(); for (const [k, d, z] of A) R.setAttribute(k, new T.Float32BufferAttribute(d, z)); R.setIndex(out); G = R;
    } return G;
  }
  let geo = mesh(parts, { s: LITE ? .2 : .145, k: .6 });
  /* 把一小块曲面拟合成多项式，着色器里就能随时算出“脸在这里有多高”。
     eyeF：没有眼窝的话，眼睛这里的脸有多高，闭眼时皮毛就落在这个高度，和周围是一张平的脸；mS：嘴这一片有多高 */
  const fit = (pick, basis) => { const n = basis(0, 0).length, M = Array.from({ length: n }, () => new Array(n + 1).fill(0)), P = geo.attributes.position, N = geo.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (!pick(x, y, z, N.getZ(i))) continue; const b = basis(x, y); for (let a = 0; a < n; a++) { for (let c = 0; c < n; c++) M[a][c] += b[a] * b[c]; M[a][n] += b[a] * z; } }
    for (let a = 0; a < n; a++) { M[a][a] += 1e-6; let q = a; for (let c = a + 1; c < n; c++) if (Math.abs(M[c][a]) > Math.abs(M[q][a])) q = c; [M[a], M[q]] = [M[q], M[a]]; for (let c = 0; c < n; c++) if (c !== a) { const k = M[c][a] / M[a][a]; for (let d = a; d <= n; d++) M[c][d] -= k * M[a][d]; } } const C = M.map((m, a) => m[n] / m[a]), f = (x, y) => basis(x, y).reduce((o, b, i) => o + b * C[i], 0); f.C = C.map(v => (v < 0 ? '' : '+') + v.toFixed(5)); return f; };
  const eyeF = fit((x, y, z, nz) => { const e = eyeD(Math.abs(x), y, z); return e > .88 && e < 1.16 && nz > .1 && z > 2.4; }, (x, y) => { const u = Math.abs(x) - EX, v = y - EY; return [1, u, v, u * u, u * v, v * v, u * u * u, u * u * v, u * v * v, v * v * v]; });
  // 额头是往后斜的，眼珠要顺着这个坡斜过去（EK），不然上半截会从额头里戳出来，眼皮也盖不住
  const EK = clamp((eyeF(EX, EY - .3) - eyeF(EX, EY + .3)) / .6, 0, .6) * .9, slant = G => { const P = G.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - (P.getY(i) - EY) * EK); return G; };
  geo = refine(geo, (x, y, z) => z > 2.4 && eyeD(x, y, z) < .95, LITE ? 2 : 3); // 眼皮翻出来时要贴着眼珠弯，格子粗了皮会盖住毛，眼皮就秃一块
  { const P = geo.attributes.position, F = (x, y, z) => Sculpt.field(parts, .6, x, y, z), e = .012; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (z < 2.4 || eyeD(Math.abs(x), y, z) > 1.05) continue; for (let n = 0; n < 4; n++) { const d = F(x, y, z), a = (F(x + e, y, z) - F(x - e, y, z)) / (2 * e), b = (F(x, y + e, z) - F(x, y - e, z)) / (2 * e), c = (F(x, y, z + e) - F(x, y, z - e)) / (2 * e), k = clamp(d, -.05, .05) / Math.max(.2, a * a + b * b + c * c); x -= a * k; y -= b * k; z -= c * k; } P.setXYZ(i, x, y, z); } } // 加密只是把大格子切小，眼眶还是带棱角；再贴回捏出来的曲面，才是圆的
  geo = refine(refine(geo, (x, y, z) => x < 1.2 && y > 1.45 && y < 2.3 && z > 2.9, 1), (x, y, z) => x < .62 && y > 1.6 && y < 2.24 && z > 3.5, 2); // 要放在 eyeF 后面：加密过的地方点多，会把眼睛那块的拟合拉偏
  const mS = fit((x, y, z, nz) => Math.abs(x) < .66 && y > 1.5 && y < 2.34 && z > 3.3 && nz > .1, (x, y) => { const u = x * x, v = y - 1.95; return [1, u, v, u * u, u * v, v * v, u * u * v, u * v * v, v * v * v, u * u * u]; });
  { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = (1 - ss(.5, .64, Math.abs(x))) * ss(1.55, 1.68, y) * ss(2.3, 2.18, y) * (z > 3.5 ? 1 : 0); if (k > 0) P.setZ(i, lerp(z, mS(x, y), k)); if (z > 3.4) { const d = seam(x, y); if (d < .3) P.setZ(i, P.getZ(i) - .055 * Math.exp(-((d / .055) ** 2)) - .03 * Math.exp(-((d / .13) ** 2))); } } geo.computeVertexNormals(); } // 皮也落到同一个曲面上，再沿着嘴缝压一道沟
  /* 耳朵：一片薄薄的、朝前凹的圆瓣。泥团的格子有 .15 厘米，捏不出这么薄的东西，以前只好做成两颗实心的圆疙瘩，从背后看像熊耳朵。
     先在平面上画圆（u 绕一圈，v 从心到边），再弯：中间往后凹，边往前卷一点，下半截收窄、插进头里 */
  { const nu = LITE ? 26 : 40, nv = LITE ? 6 : 9, P = [], F = [], I = [], e = new T.Euler(), v = V3(), A = geo.attributes; let o = pos0();
    function pos0() { return A.position.count; }
    for (const s of [-1, 1]) for (const f of [1, -1]) { // f：1 正面，-1 背面
      e.set(-.3, s * .55, -s * .6); for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const a = i / nu * TAU, r = (j / nv) ** .8, x = Math.cos(a) * r, y = Math.sin(a) * r, lo = ss(.1, -1, y), th = .05 * (1 - r ** 6) + .004;
        v.set(x * .68 * (1 - .3 * lo) * AS / .74, y * .7 * AS / .74 + .04, -.2 * (1 - r * r) + .05 * ss(.75, 1, r) + .16 * lo * r * Math.abs(x) + f * th).applyEuler(e); P.push(s * AX + v.x, AY + v.y, AZ + v.z); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = o + j * nu + i, q = o + j * nu + (i + 1) % nu, t = p + nu, w = q + nu; f > 0 ? I.push(p, t, q, q, t, w) : I.push(p, q, t, q, w, t); } o += (nv + 1) * nu; }
    const n = P.length / 3, E3 = new T.BufferGeometry(); E3.setAttribute('position', new T.Float32BufferAttribute(P, 3)); E3.setIndex(I.map(i => i - A.position.count)); E3.computeVertexNormals();
    const G = new T.BufferGeometry(), cat = (k, add, z) => { const a = new Float32Array(A[k].array.length + add.length); a.set(A[k].array); a.set(add, A[k].array.length); G.setAttribute(k, new T.BufferAttribute(a, z)); };
    cat('position', P, 3); cat('normal', E3.attributes.normal.array, 3); cat('color', new Float32Array(n * 3), 3); cat('fur', new Float32Array(n).fill(1), 1); G.setIndex([...geo.index.array, ...I]); geo = G; }
  const pos = geo.attributes.position, nor = geo.attributes.normal, cc = geo.attributes.color, ff = geo.attributes.fur, comb = new Float32Array(pos.count * 3);
  // 毛色、毛长、毛的走向都按位置算：背上一道深色，肚子和腮是白的，脸上短、屁股上长，从鼻尖往后倒
  /* 花色：都是真有的仓鼠毛色，换的是同一套上色规则里的颜色，不换模型。
     sa 背线有多深；arc 身侧那道波浪边有多深（侏儒仓鼠的“三线”就是背上一道加两边各一道）；paw 脚，arm 鼠眼视角里自己的胳膊；patch 大块的花斑 */
  const cow = (x, y, z) => { const n = n1(x * .8 + 1, y * .7, z * .8) * .5, d = (a, b, c, r) => Math.hypot(x - a, y - b, (z - c) * .85) - r + n * .8; return ss(.16, -.16, Math.min(d(1.5, 3.3, 2.5, 1.35), d(-AX, AY, AZ, 1.1), d(-.7, 4, -1.4, 1.75), d(1.8, 2.2, -2.7, 1.5))); };
  const COATS = {
    caramel: { name: '焦糖', back: '#dfa871', side: '#f4d6ad', belly: '#fff8ec', stripe: '#6d4a35', sa: .95, arc: .3, ear: '#c4957c', paw: '#fbe9cf', arm: '#c58f5c' },
    pudding: { name: '布丁', back: '#f2c069', side: '#fadb9c', belly: '#fff8e8', stripe: '#dc9a48', sa: .45, arc: .12, ear: '#e6b48f', paw: '#fae0ae', arm: '#ecbd6c' },
    winter: { name: '三线', back: '#94836f', side: '#b7a691', belly: '#fbf6ee', stripe: '#2b2321', sa: 1.05, arc: .95, ear: '#94827a', paw: '#e6dccf', arm: '#94837a' },
    pearl: { name: '银狐', back: '#f3eee6', side: '#faf6f0', belly: '#ffffff', stripe: '#a59f9b', sa: .75, arc: .2, ear: '#dccac4', paw: '#fbf7f2', arm: '#efe9e1' },
    lilac: { name: '紫仓', back: '#a49db2', side: '#c5bdcb', belly: '#f8f4f6', stripe: '#564f66', sa: .9, arc: .55, ear: '#ab9fb3', paw: '#ddd6e0', arm: '#aaa2b8' },
    cow: { name: '奶牛', back: '#fbf6ee', side: '#fdf9f3', belly: '#ffffff', stripe: '#fbf6ee', sa: 0, arc: 0, ear: '#6d5f5d', paw: '#fdf9f3', arm: '#f3ece2', spot: '#463c3b', patch: cow },
  };
  for (const k in COATS) for (const p of ['back', 'side', 'belly', 'stripe', 'ear', 'paw', 'arm', 'spot']) if (COATS[k][p]) COATS[k][p] = col(COATS[k][p]);
  const K = { pink: col('#f0aca0'), nose: col('#e78e8b'), liner: col('#4a2e22') }, c0 = new T.Color(), c1 = new T.Color(), n1 = (x, y, z) => Math.sin(x * 2.1 + Math.sin(z * 1.3) * 1.4) * Math.sin(z * 1.7 + y) * .5;
  const earD = (ax, y, z) => Math.hypot((ax - AX) / (.98 * AS), (y - AY) / (.98 * AS), (z - AZ) / .56), tailD = (x, y, z) => z < TZ + .02 ? Math.hypot(x, y - TY - .02 - (TZ - z) * .35) : 9;
  // 某个位置该是什么颜色。皮和每根毛都问它，所以换花色时重新问一遍就行
  function tint(o, x, y, z, nz, C) {
    const ax = Math.abs(x), er = earD(ax, y, z), ear = 1 - ss(.85, 1.12, er); if (z > 2.4 && eyeD(ax, y, z) < .8) z = Math.max(z, eyeF(x, y)); /* 眼窝是凹的，按补平以后的位置取色，闭眼才和周围一个颜色 */ const w = n1(x, y, z);
    /* 背线：从两只耳朵中间开始，后颈最细，背中间宽一点，到屁股顶上收成一个尖，只有一指宽。以前是一道又宽又齐的黑杠，像贴上去的胶布 */
    o.copy(C.back).lerp(C.side, ss(3.5, 1.9, y + w * .4)); const hw = .15 + .13 * Math.exp(-(((z + 1.1) / 1.3) ** 2)) + .16 * Math.exp(-(((z - 2) / .5) ** 2)) - .16 * ss(-2, -3.3, z);
    o.lerp(C.stripe, Math.min(1, ss(hw + .17, hw - .1, ax + w * .1) * ss(2.5, 3.3, y) * ss(2.75, 1.9, z) * .9 * C.sa)); o.lerp(C.stripe, .22 * C.sa * ss(1.1, .2, Math.hypot(x * .8, (y - 4) * .7, z - 1.5))); // 头顶一小片也深一点
    /* 身侧：背上的颜色和白肚子的分界是三道扇贝边，边上压一圈深色 */
    { const wv = 1.42 + .5 * Math.abs(Math.sin((z + .35) * 1.05)), h = y + w * .16 - wv - ss(1.2, 2.4, z) * .6, L = limbAt(x, y, z); o.lerp(C.stripe, C.arc * .75 * (L ? 1 - ss(0, .3, L.m) : 1) /* 深色边不画到腿上：腿一弯，那一截就成了屁股上的一块黑补丁 */ * Math.exp(-(((h - .3) / .24) ** 2)) * ss(1.2, 1.9, ax) * ss(2, 1, z) * ss(-3.1, -2.2, z)); o.lerp(C.belly, ss(.16, -.34, h)); }
    if (z < -2.2) { o.lerp(C.side, .7 * ss(-2.5, -3.3, z) * ss(3.5, 2.3, y)); o.lerp(C.belly, .85 * ss(1.15, .45, Math.hypot(x * .9, (y - TY + .5) * .8)) * ss(-2.4, -2.9, z)); o.multiplyScalar(1 - .3 * Math.exp(-((ax / .13) ** 2)) * ss(-2.7, -3, z) * ss(TY + .1, TY - .25, y) * ss(.5, 1, y)); } // 屁股颜色浅、蓬蓬的，缝里暗一点
    o.lerp(C.belly, ss(1, .62, Math.hypot((ax - 1.55) / 1.25, (y - 1.75) / .95, (z - 2.5) / 1.5))); o.lerp(C.belly, ss(1.1, .78, Math.hypot(x / 1.05, (y - 1.98) / .95, (z - 4) / 1.5))); o.lerp(C.belly, ss(.36, .14, Math.hypot(ax - 1, (y - 3.64) * 1.3, (z - 3.05) * .4)) * .5); /* 眼睛上面两点浅色的小眉毛：真仓鼠也有，表情全靠它 */
    { const L = limbAt(x, y, z); if (L && L.m > 0) { c1.copy(C.side).lerp(C.belly, .34 * ss(1.3, .5, L.t)).lerp(C.paw, ss(.9, 1.8, L.t)).lerp(C.belly, .5 * (L.f ? ss(.6, 1, L.t) : ss(1.15, 1.6, L.t))); /* 后腿的膝盖跟它旁边的身子一个颜色（底下这一圈是奶白的）：弯起来时它顶在最外面，颜色差了就像一块补丁 */ o.lerp(c1, L.m * ss(.1, .75, L.m) * (L.f ? 1 : ss(.7, 1.25, L.t)) /* 大腿跟着身子的颜色：跑起来腿往后一蹬，这一片会摊开，颜色不一样就像秃了一块 */); } }
    if (C.patch) o.lerp(C.spot, C.patch(x, y, z) * ss(1.2, 1.7, y));
    if (ear > 0) { const q = Math.hypot(ax - AX, y - AY) / AS, up = clamp((y - AY) / AS + .5, 0, 1); /* 耳背：根上跟着身子的颜色，中间最深，边上薄得透粉 */ o.lerp(C.ear, ear * ear * (.35 + .65 * up)); o.lerp(K.pink, (nz > .3 ? .92 * ss(.3, .55, nz) : .75 * ss(.6, .88, q) * (.3 + .7 * up)) * ear); if (nz > .3 && er < 1) o.multiplyScalar(1 - .34 * ss(.62, .1, Math.hypot(ax - AX + .08, y - AY + .2) / AS) * ear); /* 耳窝里头深一点 */ }
    { const q = tailD(x, y, z); if (q < .5) o.lerp(c1.copy(C.belly).lerp(C.side, .2), ss(.44, .28, q)); } return o;
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ax = Math.abs(x), nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i), er = earD(ax, y, z), ear = 1 - ss(.85, 1.12, er), eye = eyeD(ax, y, z);
    let len = lerp(.46, .25, headW(y, z)) /* 短而密，像毛绒玩具；长毛一条条的，反而显老 */; len = lerp(len, .12, ss(3.1, 3.75, z) * (1 - ss(.9, 1.5, ax))); len *= lerp(1, .82, ss(1.4, .5, y));
    len = lerp(len, Math.min(len, .3), 1 - ss(1.1, 1.75, er)); // 耳朵周围一圈也收短，不然耳根会炸毛
    if (ear > 0) len = lerp(len, nz > .3 ? .02 : .12, Math.min(1, ear * 5)); // 耳根的毛收短，不然站起来时耳朵后面会挂一撮深色长毛
    if (eye < .95) len *= ss(.62, .92, eye); // 眼睛一圈的毛收短：眼睛小了，毛还那么长就会搭到眼珠上，边缘像被啃过
    if (z > 3.4) { const d = seam(x, y), nb = Math.hypot(ax * .8, y - 2.52); len = lerp(len, .135, ss(.85, .5, Math.hypot(ax * .85, y - 2.15))); len *= ss(.022, .11, d); if (nb < .4) len = Math.min(len, lerp(.06, .135, ss(.2, .4, nb))); } // 嘴边是一层贴着肉的短绒，越靠近嘴缝和鼻子越短
    { const L = limbAt(x, y, z); if (L) len = lerp(len, lerp(L.f ? .34 : .44, .19, ss(L.f ? .4 : .8, 1.5, L.t)), L.m); }
    { const q = tailD(x, y, z); if (q < .9) len = q < .34 ? .2 : len * ss(.05, .8, q); } tint(c0, x, y, z, nz, COATS.caramel);
    cc.setXYZ(i, c0.r, c0.g, c0.b); ff.setX(i, len);
    let fx = x * .25, fy = -.42, fz = -1; if (z < -2.4) { const q = ss(-2.4, -3, z); fx = lerp(fx, x * .75, q); fy = lerp(fy, -.8, q); } { const L = limbAt(x, y, z); if (L && L.m > .2) { const a = REST[(L.f ? 'fore' : 'shin') + L.i], b = L.t > 1 ? (L.f ? WRIST : ANKLE)[L.i] : a, c = L.t > 1 ? a : REST[(L.f ? 'arm' : 'leg') + L.i]; const kn = ss(.75, .1, Math.abs(L.t - 1)), q = L.m; fx = lerp(fx, lerp(b.x - c.x, x * .12, kn), q); fy = lerp(fy, lerp(b.y - c.y, -.9, kn), q); fz = lerp(fz, lerp(b.z - c.z, -.75, kn), q); } } /* 腿上的毛顺着腿往爪子倒 */ if (z > 2.4) { fx = x * .7; fy = (y - 2.4) * .5; fz = -.9; const q = z > 3.4 ? ss(.8, .5, Math.hypot(ax * .85, y - 2.1)) : 0; if (q > 0) { fx = lerp(fx, Math.sign(x) * (.25 + ax), q); fy = lerp(fy, y > lobe(Math.min(ax, MW)) ? (y - 2.2) * .5 : -.8, q); } } const d = fx * nx + fy * ny + fz * nz; fx -= nx * d; fy -= ny * d; fz -= nz * d; const l = Math.hypot(fx, fy, fz) || 1; comb[i * 3] = fx / l; comb[i * 3 + 1] = fy / l; comb[i * 3 + 2] = fz / l;
  }
  geo.setAttribute('comb', new T.BufferAttribute(comb, 3)); const bindGeo = (G, fn) => { const a = skinAttr(G.attributes.position.array, G.attributes.position.count, fn); G.setAttribute('bI', new T.BufferAttribute(a[0], 4)); G.setAttribute('bW', new T.BufferAttribute(a[1], 4)); return G; }; bindGeo(geo, weigh);

  const lift = { value: .05, self: 1 }; // 夜里给它自己提一点亮：再黑的角落也要先看见它
  const g = new T.Group(), inner = new T.Group(); g.add(inner); inner.scale.setScalar(SC); const skin = [], extra = [];
  /* 眼皮。眼窝里的皮平时是凹的；眼皮盖到哪，哪里的皮就翻出来罩在眼珠外面，毛也跟着长过来。uLd 是上下眼皮的边各转到了哪；全闭时眼珠收走，皮再落平一点 */
  const eC = eyeF.C, mC = mS.C, lin = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
  /* 着色器里的同一套：lb 上唇，mg 缝有多宽，mk 缝开了没有，mq 脸上“上唇往下 t”那个点现在在哪 */
  const MGL = `float lb(float x){return ${MT.toFixed(3)}-.15*sin(min(1.,abs(x)/${MW})*${(Math.PI * .78).toFixed(4)});}float mg(float x){return ${MG}*pow(max(0.,1.-x*x/${(MW * MW).toFixed(5)}),.9);}float mk(float g){return smoothstep(.04,.3,g);}
  float sm(vec2 p){float a=abs(p.x),c=min(a,${MW}),k=.15*cos(c/${MW}*${(Math.PI * .78).toFixed(4)})*${(Math.PI * .78 / MW).toFixed(4)};return min(length(vec2(a-c,(p.y-lb(c))/sqrt(1.+k*k))),length(vec2(a,max(0.,max(p.y-${NB0},${MT.toFixed(3)}-p.y)))));}
  bool hole(vec3 p,float g){if(p.z<3.4||abs(p.x)>${MW})return false;float t=lb(p.x)-p.y;return t>0.&&t<mg(p.x)*mk(g);}\n`;
  const EYG = MGL + `uniform float uBk,uBl;uniform vec4 uLd;uniform vec2 uLo;
  vec3 ec0(vec3 p){vec3 c=${eG};c.x*=p.x<0.?-1.:1.;return c;}
  float el(vec3 p){vec3 d=p-ec0(p);d.y/=${YS};return length(d)/${ES.toFixed(3)};}
  float ef(vec2 p){float u=abs(p.x)-${EX},v=p.y-${EY};return ${eC[0]}${eC[1]}*u${eC[2]}*v${eC[3]}*u*u${eC[4]}*u*v${eC[5]}*v*v${eC[6]}*u*u*u${eC[7]}*u*u*v${eC[8]}*u*v*v${eC[9]}*v*v*v;}
  float lm(vec3 p){float s=p.x<0.?-1.:1.;vec3 d=p-ec0(p);d.y/=${YS};vec3 q=normalize(vec3(d.xy,abs(d.z)+.08));q.xz=vec2(q.x*.878-s*q.z*.479,q.z*.878+s*q.x*.479);return max(smoothstep(-.02,.14,q.y*uLd.x+q.z*uLd.y-uLo.x),smoothstep(-.02,.14,q.y*uLd.z+q.z*uLd.w-uLo.y));}
  float ew(vec3 p){float w=smoothstep(.66,.54,el(p));return w>0.?w*max(uBk,lm(p)):0.;}
  float cw(vec3 p){return uBk*smoothstep(1.16,.7,el(p));} // 闭上以后，眼窝和它外面一圈一起落到脸的高度，不留坑也不鼓包
  vec3 ey(vec3 p){vec3 c=ec0(p),d=(p-c)/${ES.toFixed(3)};d.y/=${YS};vec3 q=mix(p,c+${ES.toFixed(3)}*vec3(d.x*1.06,d.y*1.06*${YS},sqrt(max(.006,.35-dot(d.xy,d.xy)*1.15))-d.y*${(YS * EK).toFixed(4)}),ew(p));float k=cw(p);if(k>0.){vec2 f=c.xy+(p.xy-c.xy)*(1.+.06*smoothstep(.66,.54,length(d)));q=mix(q,vec3(f,ef(f)),k);}return q;}
  vec3 rimc(vec3 c,vec3 p,float ec){return mix(c,${lin(K.liner)},smoothstep(.72,.55,el(p))*(1.-ec));} // 眼眶的深色：睁眼时才有
  vec3 blush(vec3 c,vec3 p){return mix(c,vec3(.93,.33,.28),uBl*smoothstep(.78,.12,length((vec3(abs(p.x),p.yz)-vec3(2.02,2.2,2.95))*vec3(1.,1.45,.7))));} // 腮红：平时淡淡一点，高兴时更红
  vec3 de(vec3 p,vec3 n){vec3 a=df(ey(p)),t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);return normalize(cross(df(ey(p+t*.03))-a,df(ey(p+b*.03))-a));}\n`;
  // 底下一层皮，颜色压暗：万一毛丝之间漏出缝，看到的是毛根的深色
  const hide = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .2 });
  hide.onBeforeCompile = s => {
    s.uniforms.uLift = lift; s.uniforms.uSelf = SELFK; s.uniforms.uLiC = LIFTC; Object.assign(s.uniforms, U);
    s.vertexShader = DF + EYG + 'attribute vec4 bI,bW;attribute float fur;varying float vF;varying vec3 vR;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'bind(bI,bW);vec3 objectNormal=de(position,normal);').replace('#include <begin_vertex>', `float ec=ew(position);vColor=blush(rimc(vColor,position,ec),position);vF=max(fur,.22*max(ec,cw(position)));vR=position;vec3 transformed=df(ey(position));transformed.y=max(transformed.y,uGd);`);
    softShade(s);
    s.fragmentShader = MGL + 'uniform float uLift,uGr,uSelf;uniform vec3 uLiC;varying float vF;varying vec3 vR;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nif(hole(vR,uGr))discard;diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.65,.57)+.2*dot(vColor,vec3(.33)),smoothstep(.1,.65,vF));if(vR.z>3.4){float d=sm(vR.xy),tt=lb(vR.x)-vR.y;diffuseColor.rgb*=1.-vec3(.18,.26,.28)*exp(-d*d*90.);diffuseColor.rgb=mix(diffuseColor.rgb,${lin(col('#dba294'))},min(1.,uGr*1.6)*.7*smoothstep(-.04,.03,tt)*smoothstep(.09,.0,tt-mg(vR.x)*mk(uGr))*smoothstep(.8,.5,abs(vR.x)));diffuseColor.rgb*=1.-.16*min(1.,uGr*1.6)*smoothstep(-.02,.05,tt)*smoothstep(.45,.2,tt)*smoothstep(1.,.6,abs(vR.x))*(.6+.4*sin(vR.x*170.+vR.y*60.));float w=max(.02*(1.-.6*smoothstep(.55,1.,abs(vR.x)/${MW})),fwidth(d)*.55);float a=1.-smoothstep(w*.6,w*1.6,d);diffuseColor.rgb=mix(diffuseColor.rgb,${lin(col('#e8a79a'))},.6*exp(-d*d*330.));diffuseColor.rgb=mix(diffuseColor.rgb,${lin(col('#6f3630'))},a*.92);}`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    {float e=1.-smoothstep(.85,1.1,length((vec3(abs(vR.x),vR.yz)-vec3(${AX},${AY},${AZ}))/vec3(${(.98 * AS).toFixed(3)},${(.98 * AS).toFixed(3)},.56)));if(e>0.){float b=max(0.,-dot(geometry.normal,directionalLights[0].direction)),h=1.;
    #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
    h=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias-.004,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
    #endif
    reflectedLight.directDiffuse*=uSelf;reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.05,.42,.28)*b*h*e*.75;}}
    #endif`) /* 耳朵薄，太阳在后面时透出一片红：影子往前让一点，不然它会被自己那半毫米厚的背面挡住 */.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb+=diffuseColor.rgb*uLift*uLiC*(.55+.45*normalize(normal).y);gl_FragColor.a=.5;');
  }; hide.customProgramCacheKey = () => 'hamhide'; hide.shadowSide = T.FrontSide; // 默认用背光面投影子，肚子离地太近会漏一圈光，在硬地板上看着像浮着；改用受光面，影子就贴着脚
  { const q = new T.Mesh(geo, hide); q.frustumCulled = false; q.receiveShadow = q.castShadow = true; inner.add(q); skin.push(q); }
  // 毛丝。闭眼时眼窝里也要有毛盖过来，所以那里照样种，只是平时长度是 0
  let coatHair; { const q = coatHair = strands(geo, { n: LITE ? 56000 : 92000, w: LITE ? .038 : .031, /* 手机上也别省这里：玩家一直盯着它看。少于五万根会露出皮，白毛一根根浮着，像秃了 */ mine: true, clump: .2, gather: .34, up: .74, lie: .8, bone: weigh, pre: DF + EYG + 'attribute vec4 iBI,iBW;vec3 fd(vec3 p){return df(p);}\n', uniforms: U, lift, flow: U.uFl, root: `bind(iBI,iBW);float kill=0.;{float a=uPt.w*smoothstep(1.9,.35,distance(iP,uPt.xyz)),b=uPl.w*smoothstep(2.2,.4,distance(iP,uPl.xyz));a=max(a,b*.85);fu*=1.-.55*a;uf=mix(uf,.3,a);} /* 手指压过的毛先倒下去，uPl 是慢半拍跟在后面的那一点，过了它才弹起来 */float ec=ew(iP),ck=max(ec,cw(iP));fu=mix(fu,mix(.16,.2,uBk)*(.62+.5*iR.y),ck);kI*=1.-ec;hc=blush(rimc(hc,iP,ec),iP);ro=ey(ro);if(iP.z>3.4)hc*=mix(vec3(.93,.74,.68),vec3(1.),smoothstep(.03,.15,sm(iP.xy)));if(uGr>.02&&iP.z>3.){float t=lb(iP.x)-iP.y,g=mg(iP.x)*mk(uGr),ax=abs(iP.x);if(t>-.02&&(ax<${MW}&&t<g+.03||t<${(MG+.03).toFixed(2)}&&ax<.95&&iR.y<uGr*3.))kill=1.;} /* 张嘴时，缝里和嘴角的毛整根不画：那里的皮被拉开好几倍，留着会拉成白线、散成碎点 */
        /* 眼窝是凹的，毛原本朝里长。眯着时贴着眼皮往下倒；全闭时和周围脸上的毛一个方向、一样长 */ if(ck>.01){vec3 en=normalize(ro-ec0(iP)+vec3(0.,0.,.2)),et=vec3(iP.x<0.?-.5:.5,-1.,0.);vec2 f=ro.xy;float f0=ef(f);en=normalize(mix(en,normalize(vec3(f0-ef(f+vec2(.02,0.)),f0-ef(f+vec2(0.,.02)),.02)),uBk));et=mix(et,vec3(iP.x*.7,(iP.y-2.4)*.5,-.9),uBk);nI=normalize(mix(iN,en,ck));uf=mix(uf,.8,ck*(1.-uBk));mI=normalize(mix(iM,normalize(et-en*dot(et,en)),ck));}`, floor: 'transformed.y=max(transformed.y,uGd+ht*.02);if(kill>.5)transformed=vec3(0.,1e5,0.);', dens: (x, y, z, f) => eyeD(Math.abs(x), y, z) < .66 ? 1.3 : f < .02 ? 0 : z > 3.45 && Math.abs(x) < .85 ? 3.4 : z > .8 || y < .4 ? 1.6 : 1.1 }); inner.add(q); skin.push(q); }
  // 影子用同样的变形，外加一圈毛的厚度
  const dep = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dep.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = DF + 'attribute vec4 bI,bW;attribute float fur;\n' + s.vertexShader.replace('#include <begin_vertex>', 'bind(bI,bW);vec3 transformed=df(position+normal*fur*.4);'); }; dep.customProgramCacheKey = () => 'hamdep'; skin[0].customDepthMaterial = dep;

  // ---------- 眼睛、嘴、胡须：直接摆在脸上，跟着一起变形 ----------
  const by = (...l) => () => l.map(([n, w]) => [ID[n], w]), face = (geo, m, key, blink, w = by(['head', 1])) => { bindGeo(geo, w); const q = new T.Mesh(geo, soften(m, key, blink || 'df0(position)', key === 'eye' ? EYG : blink ? 'uniform float uNo,uTo;uniform vec2 uGz;\n' : '')); q.frustumCulled = false; inner.add(q); extra.push(q); return q; };
  const merge = l => { const P = [], N = [], I = []; let o = 0; for (const q of l) { P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.index.count; i++) I.push(q.index.getX(i) + o); o += q.attributes.position.count; } const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); r.setIndex(I); return r; };
  const sph = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 28, 20).scale(sx, sy, sz).translate(x, y, z), tube = (pts, r, n = 14, tip = 1, both) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), G = new T.TubeGeometry(c, n, r, 5), P = G.attributes.position, v = new T.Vector3(); if (tip < 1) for (let i = 0; i < P.count; i++) { const t = (i / 6 | 0) / n; c.getPointAt(t, v); const k = both ? lerp(tip, 1, Math.min(1, Math.sin(Math.PI * t) * 1.6) ** .7) : lerp(1, tip, t); P.setXYZ(i, lerp(v.x, P.getX(i), k), lerp(v.y, P.getY(i), k), lerp(v.z, P.getZ(i), k)); } return G; }; // tip：梢比根细多少
  const EYR = { value: 1 }; /* 眼珠照出来的屋子去掉大半颜色、压住亮度：旁边的红毛巾照进去，整只眼睛会发红 */
  const ball = face((G => { const P = G.attributes.position, z0 = Array.from({ length: P.count }, (_, i) => P.getZ(i)); slant(G); for (let i = 0; i < P.count; i++) { const inn = ss(-.05, .42, (EX - Math.abs(P.getX(i))) / ES); P.setZ(i, lerp(P.getZ(i), Math.max(P.getZ(i), z0[i]), inn) + (.035 + inn * .1) * ES); } G.computeVertexNormals(); return G; })(merge([-1, 1].map(s => sph(.53 * ES, s * EX, EY, EZ, .96, 1.02 * YS, .96)))) /* 靠鼻子那半边不跟着额头往后斜：那里的皮比较高，斜过去会空出一个洞，洞里的毛看着像眼角长了一撮杂毛 */, new T.MeshStandardMaterial({ color: col('#130b0e'), roughness: .05, envMapIntensity: 1.5 }), 'eye', 'df0(position-vec3(0.,0.,.3*lm(position)))' /* 眼皮盖到哪，哪里的眼珠就往里收，不会从眼皮上面冒出来 */); ball.castShadow = false;
  { const m = ball.material, old = m.onBeforeCompile; m.onBeforeCompile = (q, r) => { old(q, r); q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 n=normalize(vNormal);totalEmissiveRadiance+=vec3(.075,.03,.014)*smoothstep(0.,-.8,n.y)*smoothstep(.1,.55,n.z);}').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{vec3 e=reflectedLight.indirectSpecular;float l=dot(e,vec3(.3,.5,.2));reflectedLight.indirectSpecular=mix(vec3(l)*vec3(.92,1.,1.1),e,.3)*(.32/(.32+l))*uEyR;reflectedLight.directDiffuse*=.35;}').replace('void main() {', 'uniform float uEyR;\nvoid main() {'); q.uniforms.uEyR = EYR; }; } // 眼珠下半圈透一点暖棕，黑豆子才有深度
  const glint = face(slant(merge([-1, 1].flatMap(s => [[.16, .15, .3, 1.12], [.07, -.15, -.22, 1]].map(([r, x, y, k]) => sph(r * ES * .85, s * EX + (s * .05 + x) * ES, EY + y * ES, EZ + (.5 * Math.sqrt(1 - (x / .5) ** 2 - (y / .64) ** 2) - .02) * ES, 1, k, .5))))), new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.65, 1.55) }), 'glint', 'df0(position+vec3(uGz,0.))');
  // 闭眼：眼窝的凹面翻成凸面，皮毛自己盖过来（见 ey），再留一道缝。睡觉、眨眼是往下弯的；高兴是往上拱的“∩”
  const lash = (f, r) => face(merge([-1, 1].map(s => tube([-1, -.7, -.35, 0, .35, .7, 1].map(a => { const x = Math.sin(a) * .54 * ES, y = f(a) * ES; const X0 = s * EX + x, Y0 = EY + y, z = eyeF(X0, Y0), n = V3(z - eyeF(X0 + .02, Y0), z - eyeF(X0, Y0 + .02), .02).normalize().multiplyScalar(.075); return [X0 + n.x, Y0 + n.y, z + n.z]; }), r, 26, .3, 1))), new T.MeshStandardMaterial({ color: col('#3d2119'), roughness: .9 }), 'slit');
  const slit = lash(a => .02 - Math.cos(a * 1.45) * .24, .044), arch = lash(a => -.16 + Math.cos(a * 1.4) * .36, .052);
  const sz = (x, y) => { let b = 0, bd = 9; for (let i = 0; i < pos.count; i++) if (pos.getZ(i) > 2.4) { const d = Math.hypot(pos.getX(i) - x, pos.getY(i) - y); if (d < bd) { bd = d; b = pos.getZ(i); } } return b; }, on = (x, y, o = .02) => [x, y, sz(x, y) + o]; // 贴在脸的表面上
  /* 鼻子：上宽下窄的小心形，两个逗号形的鼻孔朝外下方开。以前是一颗光滑的粉色软糖，没有鼻孔，一近看就像塑料 */
  const NY = 2.5, nz0 = sz(0, NY), nq = [-1, 1], NK = '#e99a93', nose = mesh([E([0, NY + .045, nz0 - .03], [.225, .125, .17], NK), ...nq.map(s => E([s * .095, NY + .005, nz0 + .015], [.13, .12, .125], NK, { k: .09 })), E([0, NY - .09, nz0 + .03], [.095, .12, .115], NK, { k: .11 }),
    ...nq.flatMap(s => [E([s * .092, NY - .05, nz0 + .14], [.036, .026, .09], NK, { sub: 1, k: .03, rot: [0, 0, s * .7] }), C([s * .11, NY - .04, nz0 + .14], [s * .2, NY + .012, nz0 + .085], .014, .004, NK, { sub: 1, k: .03 }), E([s * .094, NY - .049, nz0 + .11], [.056, .044, .1], '#3a1012', { sub: 1, paint: 1, k: .05, rot: [0, 0, s * .7] }), C([s * .11, NY - .04, nz0 + .12], [s * .19, NY + .008, nz0 + .08], .026, .012, '#93423f', { sub: 1, paint: 1, k: .06 })])], { s: LITE ? .034 : .024, k: .08 });
  face(nose, solid({ vertexColors: true, roughness: .42, envMapIntensity: .9 }, 'hgt=vn(vO*70.)*.0007;rgh=vn(vO*40.)*.1;K*=mix(vec3(.86,.68,.68),vec3(1.),smoothstep(' + (nz0 - .03).toFixed(3) + ',' + (nz0 + .09).toFixed(3) + ',vO.z));'), 'nose', 'df0(vec3(position.x*(1.+uNo*2.2),position.y+uNo,position.z))', by(['muz', 1]));
  const EYW = { value: [V3(), V3()] }; const wm = new T.MeshBasicMaterial({ color: 0xfff6e4, transparent: true, opacity: .6, fog: false });
  /* 胡须：细、多、长短不一，从嘴边那块肉上散开长。[根部 x, 根部 y, 梢往外, 梢的高度, 梢往后] */
  face(merge([-1, 1].flatMap(s => [[.62, 2.05, 1.7, .95, .6], [.56, 2.08, 2.5, 1.02, .55], [.66, 2.12, 2.2, 1.24, .75], [.52, 2.14, 3, 1.28, .4], [.62, 2.18, 2.7, 1.5, .7], [.5, 2.21, 2.95, 1.66, .3], [.6, 2.24, 2.4, 1.8, .7], [.5, 2.26, 2.6, 1.95, .3]].map(([x, y, X1, Y1, b]) => { const z = sz(x, y); return tube([[s * x, y, z - .02], [s * lerp(x, X1, .42), lerp(y, Y1, .42) + .03, z + .1 - b * .3], [s * X1, Y1, z - b]], .0085, 18, .22); }))), wm, 'whisk', 0, x => [[ID['whk' + (x > 0 ? 1 : 0)], 1]]).onBeforeRender = () => [-1, 1].forEach((s, i) => at(EYW.value[i], 'head', s * EX, EY, EZ));
  { const ob = wm.onBeforeCompile; wm.onBeforeCompile = (q, r) => { ob.call(wm, q, r); const a = 'vec3 transformed=df0(position);'; if (!q.vertexShader.includes(a)) console.warn('whisk'); q.vertexShader = q.vertexShader.replace(a, `${a}{float wz=-(modelViewMatrix*vec4(transformed,1.)).z;transformed+=normalize(dn0(position,normal))*max(0.,wz*1.5/(projectionMatrix[1][1]*900.)/.9-.0085);}`).replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 h=projectionMatrix*vec4(mvPosition.xy,mvPosition.z+.45,1.);gl_Position.z=h.z/h.w*gl_Position.w;} /* 深浅按近一点算：不然会和眼珠、腮毛穿插，断成一截一截的虚线 */').replace('void main() {', 'uniform vec3 uEw[2];varying vec3 vWp,vE0,vE1;\nvoid main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvWp=mvPosition.xyz;vE0=(viewMatrix*vec4(uEw[0],1.)).xyz;vE1=(viewMatrix*vec4(uEw[1],1.)).xyz;'); q.uniforms.uEw = EYW; q.fragmentShader = q.fragmentShader.replace('void main() {', `varying vec3 vWp,vE0,vE1;\nbool onEye(vec3 e){vec3 d=normalize(vWp);return dot(e,d)>length(vWp)-1.2&&length(e-d*dot(e,d))<${(.62 * SC).toFixed(3)};}\nvoid main() {\nif(onEye(vE0)||onEye(vE1))discard; /* 胡须横在黑眼珠前面，眼睛就成了百叶窗：挡到眼睛的那一截不画 */`); }; } // 胡须很细，离远了不到一个像素，会断成虚线：按离镜头的远近，保证至少有一个像素粗
  // 嘴里的东西。uGr 张多大，uYa 打哈欠。aM = (x, 从上唇到下唇走了多少, 往里多深, 管子的角度)
  const MP = MGL + `attribute vec4 aM;float ms(float x,float y){float u=x*x,v=y-1.95;return ${mC[0]}${mC[1]}*u${mC[2]}*v${mC[3]}*u*u${mC[4]}*u*v${mC[5]}*v*v${mC[6]}*u*u*v${mC[7]}*u*v*v${mC[8]}*v*v*v${mC[9]}*u*u*u;}
  vec3 mq(float x,float t,float o){float j=smoothstep(0.,${MG},t),y=lb(x)-t;gM=bo(${ID.muz}.)*(1.-j)+bo(${ID.jaw}.)*j;return df(vec3(x,y,ms(x,y)+o));}\n`;
  const inMouth = (P, N, I, m, key, at) => { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(P.length / 4 * 3), 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('aM', new T.Float32BufferAttribute(P, 4)); G.setIndex(I); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = DF + MP + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=${at};`); }; m.customProgramCacheKey = () => 'mouth' + key; const q = new T.Mesh(G, m); q.frustumCulled = false; inner.add(q); extra.push(q); return q; };
  const quads = (nu, nv) => { const I = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; I.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } return I; };
  // 口腔：一个往里凹的兜，兜口就是那条缝。越往里越暗
  const maw = (() => { const P = [], N = [], K0 = [], nu = 26, nv = 16, a = col('#3a0f19'), b = col('#a8434c'), c = new T.Color(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const x = Math.sin((i / nu - .5) * Math.PI) * MW, v = j / nv, d = Math.sin(Math.PI * v) ** .6 * Math.sqrt(1 - (x / MW) ** 2 * .999); P.push(x, lerp(-.05, 1.05, v), d, 0); N.push(-x * 1.4, (v - .4) * 1.3, 1); c.copy(b).lerp(a, ss(.1, .95, d)); K0.push(c.r, c.g, c.b); }
    const q = inMouth(P, N, quads(nu, nv), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, envMapIntensity: .35, side: T.DoubleSide }), 'maw', 'mq(aM.x,aM.y*mg(aM.x)*mk(uGr),-.015-.8*aM.z)'); q.geometry.setAttribute('color', new T.Float32BufferAttribute(K0, 3)); return q; })();
  // 嘴唇：张开时才翻出来的一圈粉边，上唇跟着“ω”走，下唇跟着下巴走，两头接上。闭着的时候只剩皮上那道沟
  const lowLip = (() => { const P = [], N = [], I = [], nu = 36, nv = 8; for (const u of [0, 1]) { const o = P.length / 4; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i / nu - .5) * Math.PI, w = j / nv * TAU, d = u ? 1 : -1; P.push(Math.sin(a) * MW, u, 0, 0); N.push(Math.sin(a) * Math.cos(w), -d * Math.cos(a) * Math.cos(w), Math.sin(w)); } I.push(...quads(nu, nv).map(q => q + o)); } return inMouth(P, N, I, new T.MeshStandardMaterial({ color: col('#e09a8e'), roughness: .5, envMapIntensity: .5, side: T.DoubleSide }), 'lip', 'mq(aM.x,aM.y*mg(aM.x)*mk(uGr),-.006)+normal*vec3(.03,.03,.022)*mk(uGr)*(.35+.65*sqrt(max(0.,1.-aM.x*aM.x*4.7259)))'); })();
  /* 门牙：上下各一对，凿子形。真仓鼠的下门牙比上门牙长得多，平时缩在嘴唇里，打哈欠伸懒腰嘴张到最大才整根露出来。
     牙根都埋在嘴唇后面，看着才像从牙床里长出来 */
  const fang = (x, y, z, dir, len, w, bend) => { const P = [], N = [], I = [], nu = 14, S = [[0, 1], [.25, 1.02], [.5, 1], [.72, .97], [.86, .92], [.95, .8], [1, .52], [1.01, 0]]; S.forEach(([h, k], j) => { for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, c = Math.cos(a), q = Math.sin(a), e = v => Math.sign(v) * Math.abs(v) ** .6; P.push(x + e(c) * w * k, y + dir * len * h, z + e(q) * w * .62 * k - bend * h * h); N.push(c, j > 5 ? dir * 1.5 : 0, q); } }); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setIndex(quads(nu, S.length - 1)); return G; };
  const ivory = () => new T.MeshStandardMaterial({ color: col('#fff1d6'), emissive: col('#c9a878'), emissiveIntensity: .42, roughness: .55, envMapIntensity: .2, side: T.DoubleSide }), LL = MT - MG;
  const teeth = [face(merge([-1, 1].map(s => fang(s * .071, MT + .06, mS(0, MT) - .12, -1, .33, .066, .06))), ivory(), 'teethU', 'df0(position-vec3(0.,.05*uYa,0.))', by(['muz', 1])),
    face(merge([-1, 1].map(s => fang(s * .059, LL - .05, mS(0, LL) - .15, 1, .46, .058, .06))), ivory(), 'teethL', `df0(vec3(position.x,mix(${(MT - MG - .05).toFixed(3)},position.y,.24+.76*uYa),position.z))`, by(['jaw', 1]))];
  const bed = face(sph(1, 0, LL - .01, mS(0, LL) - .5, .27, .1, .36), new T.MeshStandardMaterial({ color: col('#ec8388'), roughness: .5, envMapIntensity: .4 }), 'bed', 'df0(position+vec3(0.,.1,.06)*uYa)', by(['jaw', 1])); // 舌头平躺在下巴里
  const MZ = mS(0, 1.92), tongue = face((G => { const P = G.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > 1.92) P.setY(i, P.getY(i) - .035 * Math.exp(-((P.getX(i) / .045) ** 2))); G.computeVertexNormals(); return G; })(sph(1, 0, 1.92, MZ - .3, .17, .06, .3)), new T.MeshStandardMaterial({ color: col('#ee8f94'), roughness: .42, envMapIntensity: .6 }), 'tongue', `df0(position+vec3(0.,.21-1.9*pow(max(0.,position.z-${(MZ - .3).toFixed(3)}),2.),.33)*uTo)`, by(['muz', .35], ['jaw', .65])); // 中间有一道沟，伸出来时舌尖往下弯；只在喝水、理毛时伸

  // ---------- 爪子：平时只从毛底下露出一点粉色 ----------
  const FU = '#edc899', PK = '#f0aca0', small = { n: LITE ? 2200 : 3200, w: LITE ? .038 : .032, clump: .22, fall: [0, -1, -.35], len: .3, lift, mine: true };
  const front = mesh([E([0, .17, .02], [.4, .2, .42], PK, { fur: 0 }), ...[-.25, 0, .25].map((x, i) => C([x, .16, .28], [x * 1.25, .13, .54 - Math.abs(i - 1) * .05], .15, .125, PK, { k: .06, fur: 0 })), C([0, .26, -.08], [0, .55, -.26], .36, .36, FU, { k: .2, ck: .3 })], { s: .085, k: .15 });
  const hind = mesh([E([0, .17, -.15], [.46, .2, .85], PK, { fur: 0 }), ...[-.28, 0, .28].map((x, i) => C([x, .16, .4], [x * 1.2, .13, .78 - Math.abs(i - 1) * .07], .17, .14, PK, { k: .06, fur: 0 })), E([0, .42, -.62], [.44, .42, .5], FU, { k: .25, ck: .3 })], { s: .1, k: .15 });
  const feet = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, f]) => { const q = furred(f ? front : hind, small); q.userData = { s, f }; inner.add(q); return q; });

  // ---------- 摔懵时头顶转的小星星 ----------
  const stars = new T.Group(); { const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .2 : .42; sh[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const sg = new T.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 2 }).center(), sm = new T.MeshBasicMaterial({ color: new T.Color(1.1, .62, .08), fog: false }); for (let i = 0; i < 3; i++) stars.add(new T.Mesh(sg, sm)); stars.visible = false; g.add(stars); }
  // ---------- 换花色 ----------
  // 脚和胳膊是另外的模型：粉色的肉垫不变，只把毛的部分从原来的颜色 a 换成 key 指的颜色
  const limbs = [], limb = (o, a, key) => limbs.push({ o, a: col(a), key }), dv = new T.Color(); feet.forEach(q => limb(q, FU, 'paw')); let coat = 'caramel';
  function dye(k) {
    const C = COATS[k] || COATS.caramel; coat = COATS[k] ? k : 'caramel'; for (let i = 0; i < pos.count; i++) { tint(c0, pos.getX(i), pos.getY(i), pos.getZ(i), nor.getZ(i), C); cc.setXYZ(i, c0.r, c0.g, c0.b); } cc.needsUpdate = true;
    const A = coatHair.geometry.attributes, p = A.iP.array, n = A.iN.array, c = A.iC.array; for (let i = 0; i < c.length; i += 3) { tint(c0, p[i], p[i + 1], p[i + 2], n[i + 2], C); c[i] = c0.r; c[i + 1] = c0.g; c[i + 2] = c0.b; } A.iC.needsUpdate = true;
    const pk = col(PK), seen = new Set();
    for (const { o, a, key } of limbs) o.traverse(m => { const g = m.geometry, q = g && (g.attributes.iC || g.attributes.color); if (!q || seen.has(q)) return; seen.add(q); const c = q.array, c1 = q.src || (q.src = c.slice()), f = !g.attributes.iC && g.attributes.fur, D = [a.r - pk.r, a.g - pk.g, a.b - pk.b], dd = D[0] ** 2 + D[1] ** 2 + D[2] ** 2; for (let i = 0; i < c.length; i += 3) { if (f && f.array[i / 3] < .004) continue; const t = clamp(((c1[i] - pk.r) * D[0] + (c1[i + 1] - pk.g) * D[1] + (c1[i + 2] - pk.b) * D[2]) / dd, 0, 1); dv.setRGB(c1[i], c1[i + 1], c1[i + 2]); c[i] = dv.r + t * (C[key].r - a.r); c[i + 1] = dv.g + t * (C[key].g - a.g); c[i + 2] = dv.b + t * (C[key].b - a.b); } q.needsUpdate = true; });
  }
  dye('caramel');

  // ---------- 弹簧 ----------
  const spr = (x, k, c) => ({ x, v: 0, to(t, dt) { const n = Math.max(1, Math.ceil(dt / .012)), d = dt / n; for (let i = 0; i < n; i++) { this.v += ((t - this.x) * k - this.v * c) * d; this.x += this.v * d; } return this.x; } });
  const s = { sq: spr(1, 260, 13), st: spr(1, 150, 11), me: spr(0, 120, 13), be: spr(0, 90, 11), re: spr(0, 80, 13), ck: spr(0, 200, 12), hp: spr(0, 90, 15), hy: spr(0, 90, 15), lx: spr(0, 170, 10), ly: spr(0, 210, 11), lz: spr(0, 170, 10), ti: spr(0, 90, 15), hr: spr(0, 80, 12), gx: spr(0, 160, 20), gy: spr(0, 160, 20) }, ears = two(() => ({ y: spr(0, 210, 13), b: spr(0, 190, 13) })), lidV = [0, 0, 0, 0];
  let earT = 1, sacT = 1, sac = [0, 0, 0];
  const prev = new T.Vector3(), vel = new T.Vector3(), v0 = new T.Vector3(), tmp = new T.Vector3(); const mood = { joy: 0, sleepy: 0, keen: 0, chew: 0 }; let shutV = 0, last = '', t = 0, yaw0 = 0, blink = 2, shake = 0, idle = 0, act = null, actT = 0, first = true, sat = false;
  const GROOM = 6.6, SEED = 7.2, WASH = 5; let snack = null, nutK = 0; // snack：啃的那颗，和地上捡的是同一种瓜子，由 world.js 交过来（见 hold）
  const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tr = (a, b, r) => [a * Math.cos(r) + b * Math.sin(r), b * Math.cos(r) - a * Math.sin(r)];
  /* 沙浴。真仓鼠不是匀速转一圈：先低头刨两下，肩膀一歪侧倒下去，翻过来背蹭着沙子扭、脚在空中乱蹬，再倒向另一边，弹起来抖沙。
     每一下倒地都有停顿和回弹，中间在背上赖得最久，那是最舒服的时候。[第几秒, 转到多少] */
  const BATH = 3.4, KF = [[0, 0], [.5, 0], [.82, 1.8], [1.08, 1.5], [1.42, 3.05], [2.3, 3.3], [2.64, 4.85], [2.86, 4.6], [3.22, TAU], [9, TAU]], HIT = [.8, 1.4, 2.62, 3.2], ez = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const bathe = b => { let i = 0; while (KF[i + 1][0] <= b) i++; const [a, x] = KF[i], [c, y] = KF[i + 1]; return { r: lerp(x, y, ez((b - a) / (c - a))), dig: ez(b / .12) * (1 - ez((b - .42) / .14)), wr: ez((b - 1.15) / .3) * (1 - ez((b - 2.2) / .3)), hop: b > 2.86 && b < 3.22 ? Math.sin((b - 2.86) / .36 * Math.PI) : 0, hit: HIT.some(h => bt0 < h && b >= h) }; };
  // 真仓鼠静着的时候一分钟也要喘一百来下，跑完、害怕时更快；心跳更是人的五六倍。相位要一直累加：速度一变就重算会跳一下
  let bp = 0, puffed = 0, bt0 = 0, rNow = 0;
  /* 步子。以前脚只按一个固定的拍子前后摆，和身子走多快对不上：身子一步滑出去五厘米，脚只挪了一厘米，看着像贴在冰面上搓。
     现在倒过来算：踩在地上的那只脚，相对地面必须一动不动，身子从它上面过去；走多快、转多快决定脚往哪个方向蹬、一秒迈几步。
     gp 走到一圈的哪里；gv、gw 平滑过的速度和转身速度；gal 是不是在奔跑。
     走是两两对角的小碎步；跑是真仓鼠那种一蹿一蹿的：后腿一起蹬、身子拉长，前腿一起接、身子缩起来。
     OFF：[走, 跑] 时这只脚比左后脚晚多少（按一圈算） */
  let gp = 0, gv = 0, gw = 0, gal = 0, galOn = false; const OFF = [[.28, .5], [.78, .6], [0, 0], [.5, .09]], ZERO = { x: 0, z: 0, y: 0, rx: 0 };
  function gait(dt, sp, yr, st, warp) {
    const k = 1 - Math.exp(-dt * 16); gv = warp ? sp : lerp(gv, sp, k); gw = warp ? 0 : lerp(gw, yr, k); if (gv < .05) gv = 0; galOn = gv > (galOn ? 32 : 38); gal = lerp(gal, galOn ? 1 : 0, 1 - Math.exp(-dt * 9));
    const se = Math.hypot(gv, gw * 2.3), am = .42 + .75 * ss(2, 16, se) + .85 * ss(14, 40, se) + .3 * ss(42, 66, se), D = lerp(.62, .43, gal), w = ss(.4, 5, se); gp = (gp + dt * TAU * D * se / (2 * am * SC)) % (TAU * 64);
    // 第 i 只脚：x、z 离它站着的地方多远，y 抬多高，rx 脚掌怎么翻（正是脚尖朝下）
    return { se, w, step(i, f, x0, z0) {
      if (w < .002) return ZERO; const u0 = gp / TAU + lerp(OFF[i][0], OFF[i][1], gal), u = u0 - Math.floor(u0), vx = gw * z0 * SC, vz = gv - gw * x0 * SC, a = am * w / Math.max(se, .5), t = u < D ? 1 - 2 * u / D : 0;
      if (u < D) { const h = ss(.62, 1, u / D) * (f ? .45 : .4 + .22 * gal) * w; return { x: vx * a * t, z: vz * a * t, y: Math.sin(h) * (f ? .3 : .5), rx: h }; } // 踩着：匀速往后；快离地时脚跟先起来
      const v = (u - D) / (1 - D), q = -1 + 2 * (v * v * (3 - 2 * v)) + .16 * Math.sin(Math.PI * v) * v, up = Math.sin(Math.PI * v ** .8); // 抬起来：收着爪子往前甩，落地前脚尖翘一下
      return { x: vx * a * q, z: vz * a * q, y: (up * ((f ? .42 : .3) + .34 * gal * (f ? 1 : .7)) + (1 - v) ** 2 * (f ? .13 : .2)) * w, rx: (lerp(f ? 1.05 : .52 + .1 * gal, f ? -.5 : -.32, ss(0, .85, v)) * (1 - ss(.85, 1, v))) * w };
    } };
  }
  // ---------- 骨头 ----------
  const bones = BN.map(n => ({ r: REST[n], p: PAR[n] ? ID[PAR[n]] : -1, q: new T.Quaternion(), o: V3(), s: V3(1, 1, 1), W: new T.Matrix4(), M: new T.Matrix4(), k: /^lid/.test(n) ? V3(1, YS, 1) : null })), Bo = n => bones[ID[n]], eu = new T.Euler(0, 0, 0, 'YXZ'), rot = (n, x, y, z) => Bo(n).q.setFromEuler(eu.set(x, y, z)), G = new T.Matrix4(), m0 = new T.Matrix4(), one = V3(1, 1, 1), q0 = new T.Quaternion();
  const TRUNK = ['hip', 'spine', 'chest', 'head', 'muz', 'jaw', 'tail', 'ear0', 'ear1', 'brow0', 'brow1', 'whk0', 'whk1'].map(n => ID[n]);
  function pose({ dt, o, ph, go, run, k, sniff, yw, chew, cram, sip, lick, joy, slp, keen, fear, hr, me, bt, str, strain, shut, tw, gr, pit0, wear }) {
    const re = U.uRe.value, a = re * 1.2, be = U.uBe.value, st = U.uSt.value, sq = U.uSq.value, hd = U.uHd.value, tz = z => -U.uTw.value.x * Math.sin(U.uTw.value.y - z * .55), c = 1 / Math.sqrt(st), ar = a * .8, hu = Math.max(0, hd.x) /* 抬头不能只折脖子：背是拱的，光转头会在后颈折出一个驼峰，分一半给腰和胸 */, ny = Math.abs(hd.y) * (1 - .5 * clamp(re, 0, 1)) /* 扭头：先把脖子伸出来，肩膀、腰也跟着转一点。只转头的话，半边耳朵会埋进背上的肉褶里 */, lo = 1 - .12 * Math.max(str, (o.long || 0) * .9) /* 伸懒腰、往上爬时拱着的背放平 */;
    // 脊柱：站起来时大半由胯转，剩下的分给腰和胸，背是弯的；转弯、抖毛也是一节带一节
    Bo('hip').o.set(0, 1 - Math.cos(ar) - .5 * re, Math.sin(ar)); rot('hip', -ar, -be * .3, tz(-1.7)); rot('spine', -.2 * a - hu * .26, be * .3 + hd.y * .12, tz(-.5) - tz(-1.7)); rot('chest', -.06 * a - hu * .32, be * .25 + hd.y * .2, tz(.7) - tz(-.5)); rot('head', -hd.x + hu * .58 + pit0 * .75, hd.y * .68 + be * .15, -hd.z + tz(1.8) - tz(.7)); Bo('head').o.set(0, .3 * hu + .1 * ny, .32 * hu + .4 * ny);
    Bo('hip').s.set(c * (1 + .06 * re + .1 * gr), c * lo, st); Bo('spine').s.set(c * (1 + .12 * re), c * lo, st); Bo('chest').s.set(c * (1 + .06 * re), c, st); { const h = Math.sqrt(st), n = 1 / Math.sqrt(h); Bo('head').s.set(n, n, h); }
    // 口鼻：嗅的时候整个嘴筒子跟着一耸一耸，还会左右探。下巴：嚼是斜着磨的
    rot('muz', -sniff * .07 - yw * .22 - keen * .06, Math.sin(t * 6.3) * .09 * (.4 + keen) * (1 - slp), 0); Bo('muz').o.set(0, sniff * .035, keen * .05); Bo('muz').s.set(1 + sniff * .035, 1 - sniff * .03, 1);
    const bite = Math.max(chew, cram); rot('jaw', yw * .28 + bite * (.13 + .13 * Math.sin(t * 19)) + sip * .06 + lick * .05 + U.uGr.value * .2, Math.sin(t * 9.5) * .12 * chew, 0); Bo('jaw').o.set(Math.sin(t * 9.5) * .05 * chew, 0, 0);
    // 耳朵：各转各的。谁那边有声音谁先转过去；害怕、跑起来往后贴；没事也会抽一下
    earT -= dt; if (earT < 0) { earT = rnd(.7, 3.6); const e = ears[Math.random() * 2 | 0]; e.y.v += rnd(5, 10) * (Math.random() < .5 ? -1 : 1) * k; e.b.v += rnd(3, 7) * k; }
    ears.forEach((e, i) => { const s = i ? 1 : -1, near = clamp(.55 + s * hr.a * .8, .15, 1) * hr.v, y = e.y.to(clamp(hr.a, -1.1, 1.1) * near * .9 + s * keen * -.25, dt), b = e.b.to(clamp(fear * .6 + me * .3 + run * .5 + (bt ? .6 : 0) + (shut > .8 ? .3 : 0) + slp * .28 + yw * .22 + wear(s) * .75 - hr.v * .32 * near - keen * .22, -.35, 1.05), dt); rot('ear' + i, -b + Math.sin(ph * 2 + i) * .1 * run, y, -s * (joy * .28 + slp * .22 + b * .22) + tw * Math.sin(t * 46 - .9) * .5 * k); });
    // 胡须：跟着鼻子一扫一扫，好奇往前拢，害怕往后贴
    [0, 1].forEach(i => { const s = i ? 1 : -1; rot('whk' + i, 0, -s * (sniff * .13 + keen * .3 - fear * .5 - run * .3 - yw * .3), s * (sniff * .05 - slp * .22 + joy * .1)); const up = fear * .1 + keen * .04 - slp * .05 - strain * .09 - shut * .07 - joy * .02; Bo('brow' + i).o.set(0, up, up * .3); });
    const lu = lerp(-1.62, .7, lidV[0]), ld = 1.62 - 1.98 * lidV[2]; U.uLo.value.set(.6 * ss(.16, .02, lidV[0]), .6 * ss(.16, .02, lidV[2])); /* 全睁开时眼皮整个收掉，不然内眼角那里会一直翻着一小片，看着像长了撮杂毛 */ U.uLd.value.set(Math.cos(lu), Math.sin(lu), -Math.cos(ld), -Math.sin(ld));
    U.uGz.value.set(s.gx.to(clamp(hd.y * -.1 + sac[1] * .25, -.09, .09), dt), s.gy.to(clamp(sac[0] * .3 - (lidV[0] > .2 ? lidV[0] * .16 : 0), -.1, .06), dt));
    rot('tail', 0, Math.sin(ph) * .4 * go + Math.sin(t * 9) * joy * .5, 0);
    G.makeScale(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    for (const i of TRUNK) { const b = bones[i], P = b.p < 0 ? null : bones[b.p]; tmp.copy(b.r); if (P) tmp.sub(P.r).multiply(P.s); tmp.add(b.o); if (b.k) b.W.compose(tmp, q0, b.k).multiply(m0.makeRotationFromQuaternion(b.q)); else b.W.compose(tmp, b.q, one); if (P) b.W.premultiply(P.W); b.M.copy(G).multiply(b.W).multiply(m0.makeScale(b.s.x, b.s.y, b.s.z)).multiply(m0.makeTranslation(-b.r.x, -b.r.y, -b.r.z)); }
  }
  // 肉那一层在骨头之后还会动（摊平、往前拥），爪子是硬的，要自己算一遍，才不会和手腕错开
  const softY = y => U.uMe.value * (.2 + .62 * ss(3.6, .3, y)), soft = v => { const m = softY(v.y), g = ss(.1, 4.2, v.y); v.set(v.x * (1 + m), v.y * (1 - .6 * U.uMe.value), v.z * (1 + m * .45)); return v.addScaledVector(U.uLg.value, g); }, hard = v => { const y = v.y / (1 - .6 * U.uMe.value), m = softY(y); v.addScaledVector(U.uLg.value, -ss(.1, 4.2, y)); return v.set(v.x / (1 + m), y, v.z / (1 + m * .45)); };
  // 四条腿：爪子该在哪由步子决定，两节骨头自己去够；够不着就停在伸直的地方，爪子跟着手腕走
  const legs = two(s => s).flatMap((s, i) => [1, 0].map(f => { const A = REST[(f ? 'arm' : 'leg') + i], K = REST[(f ? 'fore' : 'shin') + i], Z = (f ? WRIST : ANKLE)[i], P = f ? 'chest' : 'hip'; return { A, K, Z, P, l1: A.distanceTo(K), l2: K.distanceTo(Z), pole: f ? V3(s * .65, .7, -.6).normalize() : V3(s * .45, .75, .7).normalize(), w: f ? V3(0, .42, -.18) : V3(0, .46, -.7), up: ID[(f ? 'arm' : 'leg') + i], lo: ID[(f ? 'fore' : 'shin') + i], miss: 0 }; }));
  const bas = (d, p, m) => { const y = p.clone().addScaledVector(d, -p.dot(d)).normalize(); return m.makeBasis(d, y, V3().crossVectors(d, y)); }, bm = new T.Matrix4(), bn = new T.Matrix4();
  for (const L of legs) { L.F1 = bas(L.K.clone().sub(L.A).normalize(), L.pole, new T.Matrix4()).clone().transpose(); L.F2 = bas(L.Z.clone().sub(L.K).normalize(), L.pole, new T.Matrix4()).clone().transpose(); }
  const on3 = (n, x, y, z) => { const b = Bo(n); return V3(x, y, z).sub(b.r).multiply(b.s).applyMatrix4(b.W); }; // 建模坐标里的一点，跟着骨头 n 走到了哪
  /* 换动作（停下、趴下、扒边）时，爪子的目标会一下换地方。把那一下的差记下来，很快地补回去：
     走路的步子一点不拖，只有换动作的那一刻是伸过去的 */
  let airT = 0; const pd = V3(); function paw(q, dt, warp, sp) {
    const u = q.userData; if (!u.p || warp) { u.p = q.position.clone(); u.v = V3(); u.o = V3(); u.w = V3(); u.q = q.quaternion.clone(); return; }
    pd.subVectors(q.position, u.p); u.p.copy(q.position); if (pd.distanceTo(u.v) > .34 + sp * .07) { u.o.sub(pd); u.w.copy(u.v).multiplyScalar(1 / dt).clampLength(0, 40); u.v.set(0, 0, 0); } else u.v.copy(pd);
    const n = 3, d = dt / n; for (let k = 0; k < n; k++) { u.w.addScaledVector(u.o, -26 * 26 * d).addScaledVector(u.w, -52 * d); u.o.addScaledVector(u.w, d); } q.position.add(u.o); u.q.slerp(q.quaternion, 1 - Math.exp(-dt * (30 + sp * 2.5))); q.quaternion.copy(u.q);
  }
  /* far：胳膊腿最多能拉长几倍。往上够的时候，毛底下那截胳膊是真的会伸出来的；拉长了就细一点 */
  function limbIK(i, f, q, far = 1, front = 0) { // front：手肘改成朝前朝下，胳膊从下巴底下伸到脸前面去，不然会从腮帮子里穿出来
    const L = legs[i * 2 + (f ? 0 : 1)], P = Bo(L.P), wl = L.w.clone().multiply(q.scale).applyEuler(q.rotation), S = L.A.clone().sub(P.r).multiply(P.s).applyMatrix4(P.W).add(V3(0, -.8, .3).multiplyScalar(front)) /* 洗脸时肩膀往前往下送一点：胳膊从腮帮子底下上来，不从中间横着出来 */, e = G.elements, W = hard(q.position.clone().add(wl)); W.set(W.x / e[0], W.y / e[5], W.z / e[10]);
    const d = W.sub(S); let l = d.length() || .01; const l0 = l; const fo = f ? 0 : ss(.78, .42, l / (L.l1 + L.l2)) /* 后腿蜷得紧时整条缩小一点：不然膝盖会从屁股侧面顶出来一个小鼓包，灯一照像多了一块补丁 */, sk = clamp(l / ((L.l1 + L.l2) * .985), 1, far) * (1 - .36 * fo), n1 = L.l1 * sk, n2 = L.l2 * sk, th = fo ? 1 - .3 * fo : 1 / Math.sqrt(sk); d.multiplyScalar(1 / l); l = clamp(l, .55, (n1 + n2) * .985); L.miss = l0 - l; const pole = L.pole.clone().transformDirection(P.W); if (front) pole.lerp(V3(Math.sign(L.A.x) * .45, -1, .55), front).normalize(); const a = (n1 ** 2 - n2 ** 2 + l * l) / (2 * l), hh = Math.sqrt(Math.max(0, n1 ** 2 - a * a)), pv = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), E = S.clone().addScaledVector(d, a).addScaledVector(pv, hh), Z = S.clone().addScaledVector(d, l);
    if (Math.abs(L.miss) > .001) q.position.copy(soft(Z.clone().applyMatrix4(G))).sub(wl);
    const put = (b, at, dir, F, r) => bones[b].M.copy(G).multiply(bm.makeTranslation(at.x, at.y, at.z)).multiply(bas(dir, pole, bn)).multiply(bn.makeScale(sk, th, th)).multiply(F).multiply(bm.makeTranslation(-r.x, -r.y, -r.z)); put(L.up, S, E.clone().sub(S).normalize(), L.F1, L.A); put(L.lo, E, Z.clone().sub(E).normalize(), L.F2, L.K); L.S = S; L.E = E; L.T = Z;
  }
  const iq = new T.Quaternion();
  const upload = () => bones.forEach((b, i) => { const e = b.M.elements, u = U.uB.value; u[i * 3].set(e[0], e[4], e[8], e[12]); u[i * 3 + 1].set(e[1], e[5], e[9], e[13]); u[i * 3 + 2].set(e[2], e[6], e[10], e[14]); });
  /* 每帧喂一次状态：
     x,y,z,yaw 位置朝向；tilt 身体仰起多少（爬墙时接近竖直）；speed,step 步子；cheeks 0–1；
     flat 摊平 0–1；rear 站起 0–1；long 身子拉长 0–1，sway 身子往哪边弯，nod 头比身子多抬多少，pin 爪子钉在哪（见 game.js 的 crawl）；edge 前爪扒着的边 { y, z 离身体中心多高多远, w 抓多牢, nod 低头看台面 }；pitch,look 头往哪看；dig 刨土 0–1；reach 前爪扒边 0–1；roll 沙浴进行到第几秒（见 bathe）；drink 喝水 0–1；stuff 往腮帮子里塞 0–1；air 腾空（正在往上，负往下，±1）；fear 发抖；shut 闭眼；spin 粘在跑轮上翻了多少（弧度，往前翻为正）；dizzy 摔懵 0–1，shutD 懵着闭眼，eye 是不是鼠眼视角；
     nz 被摸时往手上凑：{ y 转头, r 歪头, p 抬头, kick 哪边后腿在蹬 }，正数是自己的左边；
     脸：joy 高兴，sleepy 犯困，keen 好奇，chew 嚼 0–1，strain 使劲，hear { a 声音在哪个方向（和 look 同一套角度）, v 多响 } */
  function tick(dt, o) {
    dt = Math.min(dt, .05) || .001; t += dt; g.position.set(o.x, o.y, o.z); g.rotation.set(0, o.yaw + Math.PI, 0); if (o.warp || first) { prev.copy(g.position); v0.set(0, 0, 0); yaw0 = o.yaw; first = false; }
    vel.subVectors(g.position, prev).divideScalar(dt); prev.copy(g.position); if (vel.length() > 260) vel.set(0, 0, 0); tmp.subVectors(vel, v0).clampLength(0, 60); v0.lerp(vel, Math.min(1, dt * 20)); tmp.applyAxisAngle(T.Object3D.DefaultUp, -(o.yaw + Math.PI));
    let yr = o.yaw - yaw0; while (yr > Math.PI) yr -= TAU; while (yr < -Math.PI) yr += TAU; yaw0 = o.yaw; yr = clamp(yr / dt, -9, 9);
    const k0 = calmMotion ? .5 : 1, sp = o.speed || 0, fly = airT = Math.abs(o.air || 0) > .05 ? .07 : Math.max(0, airT - dt) /* 腾空时腿不接着迈步，落地再接上；最高点那一瞬 air 会经过 0，所以留一点余量 */, G0 = gait(dt, o.climb || fly > 0 ? 0 : sp, o.climb || o.roll ? 0 : yr, 1, o.warp), run = clamp((sp - 22) / 30, 0, 1), go = o.climb ? clamp(sp / 12, 0, 1) : Math.max(clamp(gv / 12, 0, 1), G0.w * .5), ph = o.climb ? o.step || 0 : gp, me = o.flat || 0, cy = (at, n = 1) => Math.cos(n * (gp - at * TAU)) /* 一圈里在 at 这一刻最大 */, gg = gal * (1 - me) * clamp(gv / 20, 0, 1), bob = o.climb ? 0 : ((1 - gg) * (.045 + .045 * cy(.32, 2)) * go + gg * (.32 + .19 * cy(.47, 2) + .34 * cy(.3)) /* 一圈两下起伏，后腿蹬出去那一下更高：两下一样高就只是抖，不是蹿 */) * (1 - me) * k0, pit = gg * .25 * cy(.27) * k0, rol = o.climb ? 0 : (Math.sin(ph) * .075 * go * (1 - gg) + Math.sin(t * 25) * .05 * (o.dig || 0)) * k0, re0 = o.rear || 0, k = calmMotion ? .35 : 1, no = v => Math.abs(v || 0) < .03, still = sp < 1 && no(me) && no(re0) && no(o.dig) && Math.abs(o.tilt || 0) < .35 && !o.roll && no(o.reach) && !o.busy && no(o.drink) && no(o.stuff);
    // ↑ 要留余量，不能要求正好是 0：垫料从来不是平的，趴过、喝过水以后那几个数也只会慢慢接近 0。以前卡得太死，在笼子里几乎看不到待机动作
    // 没人管它的时候：东张西望、洗脸、抖毛
    if (still && !sat) { s.me.v += 1.7; s.sq.v -= .5; } sat = still; // 刚停下：屁股往下一坐，再弹回圆的
    idle = still && !o.carried ? idle + dt : 0; if (!still || o.carried) act = null; /* carried：被人捧着。这时候只是趴稳了四处看，不理毛、不伸懒腰 */ else if (!act && idle > 2.6) { { const l = ['look', 'wash', 'scratch', 'sniff', 'yawn', 'shake', 'groom', 'groom', 'seed', 'seed', (o.cheeks || 0) > .1 ? 'chew' : 'look'].filter(q => q !== last); /* 理毛、啃瓜子最好看，各放两份，多碰见几次 */ act = l[Math.random() * l.length | 0]; } last = act; actT = 0; if (act === 'shake') shake = 1; } if (act) { actT += dt; if (actT > { look: 2.6, wash: WASH, shake: 1, scratch: 2.3, yawn: 2.6, sniff: 2.6, chew: 3, groom: GROOM, seed: SEED }[act]) { if (act === 'groom') shake = 1; /* 理完抖一抖，毛就蓬回来了 */ act = null; idle = 0; } }
    const hump = (n, d, k = 4) => act === n ? clamp(Math.min(actT, d - actT) * k, 0, 1) : 0, sip = o.drink || 0, lick = sip * (.5 + .5 * Math.sin(t * 40)), itch = ez(hump('scratch', 2.3)), yw = act === 'yawn' ? ez((actT - .25) / .45) * (1 - ez((actT - 1.25) / .35)) : 0, str = act === 'yawn' ? ez(actT / .5) * (1 - ez((actT - 1.7) / .7)) : 0; // 挠耳朵；打哈欠，顺便伸个懒腰
    /* 理毛：坐下来缩成一个三角饭团（底宽、顶窄，头埋进肚子），先舔一边，抬头看一眼，换一边，最后舔中间。
       那两下抬头很要紧：一直埋着头像坏掉了，抬一下才像在提防四周。
       啃瓜子：坐起来，从腮帮子里掏出一颗，捧着一阵一阵地啃，啃完嚼两下，眯眼笑。只是演的，不动攒下的粮，不然站着发呆反而要亏 */
    const gT = act === 'groom' ? actT : 0, peek = gT ? Math.max(0, 1 - Math.abs(gT - 2.3) * 2.6) + Math.max(0, 1 - Math.abs(gT - 4.5) * 2.6) : 0, pk = ez(peek * 1.6), gr = ez(hump('groom', GROOM, 1.9)), sd = gT ? ez((2.5 - gT) / .4) - ez((gT - 2.1) / .4) + ez((gT - 4.3) / .4) : 0, gl = gr * (1 - pk) * (.5 + .5 * Math.sin(gT * 12));
    const eT = act === 'seed' ? actT : 0, seat = ez(hump('seed', SEED, 2.4)), hold = eT ? ez(eT / .4) * (1 - ez((eT - 4.6) / .35)) : 0, gnaw = hold * ss(.5, .7, eT) * ss(.62, .5, (eT * .92) % 1) * (eT > 4.5 ? 0 : 1), yum = eT ? ez((eT - 5.9) / .2) * (1 - ez((eT - 6.8) / .3)) : 0;
    const nosy = ez(hump('sniff', 2.6)), mk = Math.min(1, dt * 5); ['joy', 'sleepy', 'keen', 'chew'].forEach(q => mood[q] = lerp(mood[q], o[q] || 0, mk)); const chew = Math.max(mood.chew < .02 ? 0 : mood.chew, ez(hump('chew', 3)), eT ? ez((eT - 4.7) / .15) * (1 - ez((eT - 5.65) / .2)) : 0), joy = Math.max(mood.joy, yum), slp = mood.sleepy, keen = Math.max(mood.keen, nosy), hr = o.hear || { a: 0, v: 0 };
    const cram = Math.max(o.stuff || 0, gnaw * .7), wOn = act === 'wash' && !(o.stuff > 0), wash = Math.max(act === 'wash' ? ez(Math.min(actT, WASH - actT) / .42) : 0, o.stuff || 0, hold), re = Math.max(re0, seat * .74, gr * .6, wash * (wOn ? .74 : .62), sip * (.22 + (o.sipUp || 0)), itch * .16) - str * .16;
    /* 洗脸：坐下来低头，两只爪子捂着嘴筒子一阵快搓；歪过头把一边脸亮出来，那边的爪子从脸颊往鼻尖捋两下；换一边；再搓一阵，抬头看一眼。
       要紧的是低头去凑爪子，不是把爪子举到头上：它胳膊只有一小截，举上去就得从腮帮子里穿出来，像两截断手贴在眼睛上（以前就是这样）。
       wS：正在捋哪边（1 自己的左边，-1 右边，0 两只一起搓）；wK：抬头看的那一下；wV：这一捋到哪了（0 脸颊外侧，1 鼻尖），wB 正往回抬 */
    const wT = wOn ? actT : 0, wS = wT ? ez((wT - 1.25) / .3) - 2 * ez((wT - 2.2) / .34) + ez((wT - 3.2) / .3) : 0, wK = wT ? ez((wT - 4.02) / .24) * (1 - ez((wT - 4.62) / .3)) : 0, wR = wT ? (1 - Math.abs(wS)) * (1 - wK) : 0, wA = wT * TAU * 3.4, wq = wT ? (((wT - 1.38) / .46) % 1 + 1) % 1 : 0, wB = wq < .34, wV = wB ? 1 - ez(wq / .34) : ez((wq - .34) / .66), wD = wB ? 0 : Math.sin(wV * Math.PI) * Math.abs(wS), wear = wT ? d => Math.max(0, wS * d) * (1 - wV) : () => 0;
    const bt = o.roll || 0, ba = bt ? bathe(bt) : { r: 0, dig: 0, wr: 0, hop: 0 }, dg = Math.max(o.dig || 0, ba.dig); if (ba.hit) { s.sq.v -= 5; s.st.v += 1.6; } bt0 = bt;
    if (o.shake) shake = 1; shake = Math.max(0, shake - dt * 1.25);
    U.uSq.value = clamp(s.sq.to(1 - .05 * re + (go ? (o.climb ? Math.sin(ph * 2) * .055 : (1 - gg) * cy(.32, 2) * .03 + gg * cy(.47, 2) * .05) * go * (1 - me) : 0) + (still ? .015 : 0) + gr * .05, dt), .55, 1.5); U.uSt.value = clamp(s.st.to(.94 /* 侏儒仓鼠：短短一团，平时就不是伸直的 */ + (o.long || 0) * .4 + run * .1 + go * .03 + gg * cy(.45) * .15 - (still ? .07 : 0) - gr * .06 - re * .07 + str * .2, dt), .72, 1.45);
    U.uMe.value = s.me.to(me, dt); /* 平时不摊：停下来是缩成一团（uSt 变短），软的感觉交给刚停下时那一坐（见 sat）。只有趴平、被摸、摔懵才真的扁 */ U.uBe.value = s.be.to(clamp(yr * .16, -1, 1) * (1 - me), dt) * k + Math.sin(ph) * .17 * go * (1 - gg * .8) + (ba.wr * Math.sin(t * 11) * 1.15 + itch * .5) * k + sd * gr * .28 - wS * wash * .2 + (o.sway || 0) * k; U.uRe.value = s.re.to(re * 1.12, dt); { const c = Math.max(0, s.ck.to((o.cheeks || 0) + cram * (.16 + .12 * Math.sin(t * 24)) + lick * .06 + joy * .05 + (eT > 4.6 ? chew * .22 : 0), dt)), m = Math.sin(t * 9.5) * chew * .2; U.uCk.value.set(c + Math.max(0, m), c + Math.max(0, -m)); } // 嚼东西时左右腮轮流鼓
    U.uLg.value.set(clamp(s.lx.to(-tmp.x * .03, dt), -.8, .8) * k, clamp(s.ly.to(-tmp.y * .018, dt), -.7, .7) * k, clamp(s.lz.to(-tmp.z * .03, dt), -.8, .8) * k); U.uFl.value.set(clamp(-s.lx.v * .05, -.5, .5), 0, clamp(-s.lz.v * .05, -.5, .5) - run * .15);
    const dzz = o.dizzy || 0, fear = o.fear || 0, tw = shake > 0 ? Math.sin(Math.min(1, (1 - shake) * 3) * Math.PI / 2) * Math.min(1, shake * 2.4) : 0; U.uTw.value.set((tw * .42 + fear * .012) * k, t * (tw ? 46 : 70)); if (ba.wr) U.uTw.value.set(ba.wr * .3 * k, t * 11); if (tw) U.uFl.value.x += Math.cos(t * 46) * .55 * tw * k;
    puffed = lerp(puffed, Math.max(run, bt ? .7 : 0), Math.min(1, dt * (run > puffed ? 1.2 : .3))); bp += dt * ((me > .5 ? 8.5 : 11.5) + fear * 7 + puffed * 9); // 每秒弧度：趴着约 80 次一分钟，静着 110，刚跑完 200
    U.uBr.value = (Math.sin(bp) + .28 * Math.sin(bp * 2)) * (me ? 1.3 : .9 + puffed * .6 + fear * .15);
    const sniff = Math.sin(t * 52) * (Math.sin(t * .9) > -.2 || sip > .2 || keen > .2 ? 1 : .2) * (1 - yw) * (1 + keen * .7) * (1 - slp * .5) * (o.shut || me > .9 ? .45 : 1); U.uNo.value = sniff * .03 + yw * .06; U.uTo.value = Math.max(lick, gl); U.uYa.value = yw; /* 嘴平时是闭着的，只有真的要用嘴才张：打哈欠、喝水、往嘴里塞和啃；理毛只在舌头伸出来的那一下张条缝。
       高兴靠眯眼和鼓腮，不靠张嘴。以前被摸、在手心里、跑完喘气都一直张着，偏偏这些时候才看得见它的脸，就成了嘴总是张着 */ U.uGr.value = lerp(U.uGr.value, Math.max(yw * .76, sip * .15, gl * .18, cram * (.24 + .2 * Math.sin(t * 24))) * (1 - fear), Math.min(1, dt * 14)); U.uBl.value = lerp(U.uBl.value, clamp(.42 + joy * .4 + puffed * .2 - fear * .3, .1, .85), Math.min(1, dt * 3)); // 鼻子一秒抽八九下，抽一阵歇一阵
    // 静着的时候头也不会死死不动：隔一阵换个小角度，听见声音会歪头
    sacT -= dt; if (sacT < 0) { sacT = rnd(.5, 2.4); sac = [rnd(-.1, .12), rnd(-.24, .24), rnd(-.13, .13)]; } const calm1 = still && !act ? 1 - slp * .6 : 0;
    const sn = Math.sin(t * .9) > .1 ? Math.sin(t * 17) * .022 : 0, lk = act === 'look' ? Math.sin(actT * 2.4) * .55 : act === 'sniff' ? Math.sin(actT * 3.4) * .3 * nosy : 0;
    U.uHd.value.set(s.hp.to(clamp((o.pitch || 0) * .55, -.4, .6) - re * 1.2 + dg * -.35 + ba.dig * -.15 + ba.wr * .4 + yw * .36 - str * (1 - yw) * .1 + sip * .22 + lick * .05 + wash * (wOn ? -.52 * (1 - wK) - .1 * Math.abs(wS) + wK * .12 : -.25) - gr * (.62 + gl * .2 - pk * .85) - me * .05 + (o.reach || 0) * .35 - (o.edge ? o.edge.nod * .6 : 0) /* 刚扒住时仰着头，蹬上来了才低头看台面；不然鼻子会插进边里 */ + nosy * .42 + sac[0] * calm1 - slp * .12 + (o.nod || 0), dt) + (o.nz ? o.nz.p : 0) + sn + (hold ? gnaw : wOn ? 0 : wash) * Math.sin(t * 15) * .05 + wash * wR * Math.sin(wA + 2.2) * .045 - wD * .16, s.hy.to((gr > .1 || seat > .1 || wOn ? 0 : clamp(o.look || 0, -.75, .75)) /* 忙着理毛、吃东西时不跟着镜头扭头，绕到前面才看得到脸 */ + lk + itch * .25 + sd * gr * (.5 - pk * .1) - wS * wash * .44 + sac[1] * calm1 + clamp(hr.a, -.6, .6) * hr.v * (still ? .6 : .2), dt) + dzz * Math.sin(t * 3.6) * .22 * k + (o.nz ? o.nz.y : 0), s.hr.to(sac[2] * calm1 + clamp(hr.a * 2, -1, 1) * hr.v * (still ? .26 : 0) + joy * .08 * Math.sin(t * 2.3) + sd * gr * .2 * (1 - pk) - wS * wash * (.2 + wD * .1), dt) * k + Math.sin(ph) * .05 * go + tw * Math.sin(t * 46) * .3 * k + itch * (.42 + Math.sin(t * 50) * .03) + dzz * Math.cos(t * 3.6) * .2 * k + ba.wr * Math.sin(t * 11 + .9) * .3 * k + (o.nz ? o.nz.r : 0));
    const beam = joy > .5 && !chew && (o.beam ?? (yum > .5 || t % 3.1 < 2)); /* 特别高兴：眼睛笑成“∩∩”，隔一会儿睁开看你一眼 */ const strain = Math.max(o.climb ? .3 : 0, o.strain || 0, str * .6); blink -= dt; if (blink < -.13) blink = rnd(1.6, 5.2); const shut = Math.max(o.shut || 0, o.shutD || 0, dzz && !o.shutD && Math.sin(t * 9) > .2 ? 1 : 0, blink < 0 ? 1 : 0, wash > .5 && !cram && !hold && wK < .3 ? .9 : 0, gr > .4 && pk < .3 ? 1 : 0, bt > .6 && bt < 2.95 || yw > .55 || itch > .7 ? 1 : 0, tw > .25 ? 1 : 0, beam ? 1 : 0); shutV = lerp(shutV, shut, Math.min(1, dt * 30)); U.uBk.value = ss(.7, .98, shutV); lidV[0] = lidV[1] = clamp(lerp(clamp(ss(.6, 1, slp) * .5 /* 白天醒着玩时困意在 .55 上下，眼皮不能跟着耷拉：圆眼睛会被切成方的 */ + strain * .36 + joy * .08 + chew * .06 + (o.shut ? .2 : 0) + run * .08 - fear * .1 - keen * .05, -.08, .62), 1, ss(0, .7, shutV)), -.08, 1); lidV[2] = lidV[3] = lerp(clamp(joy * .1 + strain * .1 + chew * .05, 0, 1), .16, ss(0, .7, shutV)) /* 眯眼、眨眼靠上眼皮；下眼皮一抬高就朝下背光，脸上会多出一片棕色 */; { const b = U.uBk.value; const l = Math.max(lidV[0], lidV[1]); glint.visible = b < .3 && l < .8 && show; ball.visible = b < .55 && show; slit.visible = b > .62 && !beam && show; arch.visible = b > .62 && beam && show; maw.visible = lowLip.visible = bed.visible = teeth[0].visible = teeth[1].visible = U.uGr.value > .05 && show; tongue.visible = U.uTo.value > .08 && show; }
    const ti = s.ti.to(o.tilt || 0, dt); rNow = ba.r; U.uGd.value = o.pin || rNow > .05 && rNow < 6.2 ? -9 : .03 - bob / SC - gg * .35; /* 爬的时候腿会伸到肚皮下面去，压平了腿就没了 */ /* 平时肚皮的毛贴着地压平；翻过来就不能再压，不然肚子上会有一块圆饼 */ const up = (1 - Math.cos(rNow)) / 2; // up：肚皮朝天的程度
    inner.rotation.set(-ti - pit + (o.spin || 0), (o.sway || 0) * -.45 * k, rNow + rol + (ba.wr * Math.sin(t * 11 + .5) * .12) * k); // 走路时屁股一扭一扭
    inner.position.set(Math.sin(rNow) * 2.1 - Math.sin(rNow / 2) * 1.5, (1 - Math.cos(rNow)) * 2.15 /* 仰躺时是拱起来的背着地 */ + ba.hop * .9 + (o.climb ? Math.abs(Math.sin(ph)) * .1 * go * (1 - me) : bob), ba.wr * Math.sin(t * 11) * .35);
    pose({ dt, o, ph, go, run, k, sniff, yw, chew, cram, sip, lick, joy, slp, keen, fear, hr, me, bt, str, strain, shut, tw, gr, pit0: pit, wear });
    // 星星绕着头转。鼠眼里看不到自己的头，就让它们从眼前飘过去
    const dz = o.dizzy || 0; stars.visible = dz > .05; if (dz) stars.children.forEach((q, i) => { const a = (calmMotion ? 0 : t * 3.6) + i * TAU / 3, e = o.eye > .5; q.position.set(Math.sin(a) * (e ? 4 : 2.5), (e ? 2.9 : 3.9) + Math.sin(a * 2 + i) * .22, (e ? 1.5 : 1.7) + Math.cos(a) * (e ? 4 : 1.7)); q.scale.setScalar((e ? .62 : .95) * dz); });
    // 洗脸时这只爪子在脸上的哪里（跟着头走）：两只一起搓、单独捋、另一只在捋时缩在下巴底下等着
    const washing = d => { const a = Math.max(0, wS * d), c = ez(-wS * d * 2.4) /* 头一歪就先收好，快抬正了才伸出来 */, v = wV, u = 1 - v, B = (p, q, r) => u * u * p + 2 * u * v * q + v * v * r, th = wA + (d > 0 ? .6 : 0), C = V3(.62 + .13 * Math.cos(th), 1.86 + .4 * Math.sin(th), 4.72 - .12 * Math.cos(th) - .1 * Math.sin(th));
      C.lerp(V3(B(1.98, 1.6, .5), B(2.5, 2.1, 1.7), B(3.72, 4.25, 4.75)), a); const k = 4 * c * (1 - c); return on3('head', d * (C.x + .2 * k), C.y, C.z + .3 * k).lerp(on3('chest', d * .5, -.7, -.1), c); }; // 停着的那只收在下巴底下：头歪过来会盖住这边的肩膀，爪子放得靠外就像从脸里长出来；收放时从脸外面绕（k）
    // 脚：对角线迈步；摊平时四肢往外滑开；站起来时前爪收在胸口；洗脸时搓脸
    feet.forEach((q, i) => {
      const { s: d, f } = q.userData, st = U.uSt.value, cl = !!o.climb, a = ph + (f ? 0 : .5) + ((d > 0) === !!f ? 0 : Math.PI), x0 = d * (f ? lerp(1.12, .98, gg) : lerp(2.42, 2.05, gg)), z0 = (f ? lerp(2.5, 2.1, G0.w) - .15 * gg : -2.35 + .5 * gg) /* 平时的镜头在正后方：后脚要从屁股底下露出半截，不然整局都看不见脚 */ * lerp(st, 1 + (st - 1) * .4, gg), g0 = cl ? ZERO : G0.step(i, f, x0, z0);
      let x = x0 + g0.x, z = z0 + g0.z, y = g0.y, rx = g0.rx, ry = d * (f ? .12 : lerp(.32, .12, gg)), rz = 0; if (cl) { const am = 1.5 * go; y = Math.max(0, Math.sin(a)) * (.35 + run * .4) * go; z += Math.cos(a) * am; rx = Math.max(0, Math.sin(a)) * .5 * go; }
      const m = U.uMe.value; x += d * m * (f ? 2.75 : .6); z += m * (f ? .4 : -3.2); q.scale.set(1, 1 - .72 * clamp(m, 0, 1), 1); if (!f) { ry = lerp(ry, Math.PI - d * .35, clamp(m, 0, 1)); } else ry += d * m * .75;
      if (o.air) { const e = Math.min(1, Math.abs(o.air) * 1.6); z += (f ? .75 : -1.15) * e; y += (f ? .5 : -.25) * e; rx += (f ? -.5 : .55) * e; } // 腾空：前爪往前够，后腿往后蹬直
      if (dg > .3 && !f) { const e = (t % 1.25) / 1.25, w = e > .8 ? Math.sin((e - .8) / .2 * Math.PI) * dg : 0; z -= w * 1.1; y += w * .45; rx += w * .8; }
      if (dg && f) { const e = t * 25 + (d > 0 ? Math.PI : 0); z += (.75 + Math.cos(e) * .75) * dg; y += (.25 + Math.sin(e) * .55) * dg; }
      if (up > .02) { const e = t * (f ? 14 : 17) + i * 1.9, w = .35 + .65 * Math.max(ba.wr, 0); x = lerp(x, d * (f ? .95 : 1.45), up); y = lerp(y, -.3 + Math.sin(e) * .42 * w, up); z = lerp(z, (f ? 2.3 : -1.1) + Math.cos(e) * .6 * w, up); rx += up * (f ? .5 : -.4) + up * Math.sin(e) * .5 * w; } // 四脚朝天乱蹬
      if (str && f) { z += str * 1.1; x += d * str * .15; } // 伸懒腰：前爪往前够
      if (o.reach && f) { const e = o.scr ? Math.sin(t * 21 + (d > 0 ? Math.PI : 0)) * .5 : 0; y += (1.9 + e) * o.reach; z += .9 * o.reach; rx -= 1.1 * o.reach; }
      if (f) { const c = clamp((U.uCk.value.x + U.uCk.value.y) / 2, 0, 1); x += d * .35 * c; z += 1.15 * c; } // 腮帮子鼓起来会盖住前脚，看着像悬空，所以前脚往外、往前站一点
      const R = U.uRe.value; if (R > .02 && f) { // 前爪缩在胸口：胳膊埋进胸毛里，只露出垂下来的小爪子；胳膊整条露出来会像挂着两条腿
        const w = clamp(R / (wash || gr || seat ? .6 : 1.1), 0, 1) * (1 - sip) * (1 - itch), e = wash ? Math.sin(t * 13 + d * .6) : 0, C = on3('chest', d * .6, -.35 - .55 * ss(.7, 1.05, R), 1.15 - .3 * ss(.7, 1.05, R)), H = hold ? on3('head', d * .56, 1 + .5 * ss(1, 4.5, eT) + gnaw * e * .06, 4.8) /* 两边捧着，中间露出瓜子；瓜子短了手也跟着往上 */ : cram > .15 ? on3('head', d * (.42 + .95 * (o.held || 0)), 1.3 + e * .12 - .3 * (o.held || 0), 4.45 + .55 * (o.held || 0)) /* 塞吃的：两只爪子捧在嘴边，东西越大张得越开（held：捧着的东西半边有多宽） */ : wOn ? washing(d) : on3('head', d * .8, 1.55 + e * .5, 4.45); C.lerp(H, wash * (1 - wK * .85)); if (gr) C.lerp(on3('head', d * .62, .95 + gl * .35, 3.95), gr * (1 - pk * .6)); /* 两只小爪子扒着毛，跟着舌头一起往上捋 */ x = lerp(x, C.x, w); y = lerp(y, C.y, w); z = lerp(z, C.z, w); rx = lerp(rx, .5 - wash * 1.3, w); ry = lerp(ry, -d * .25, w); q.scale.setScalar(1 - .16 * w); if (wOn) { const h = w * wash * (1 - wK), a = Math.max(0, wS * d); rx = lerp(rx, -1.3, h); { const L = legs[(d > 0 ? 1 : 0) * 2], n = L.E ? Math.atan2((L.E.x - L.T.x) * d, L.T.y - L.E.y) : .8; const c = h * (1 - Math.max(0, -wS * d)); ry = lerp(ry, -d * clamp(n, .15, 1.15), c); rz = lerp(0, Math.PI + d * (.32 + .3 * a * (1 - wV)), c); } } /* 手心贴着脸；手指顺着小臂的方向伸，手腕不打折 */ }
      if (R > .02 && !f) { z += R * 1.62; ry = lerp(ry, d * .42, R); q.scale.y = 1 - .34 * Math.min(1, R); } // 坐在屁股上，后脚从肚子底下伸出来
      if (sip > .01 && f) { const C = on3('head', d * .5, 1.05 + lick * .08, 4.2); x = lerp(x, C.x, sip); y = lerp(y, C.y, sip); z = lerp(z, C.z, sip); rx = lerp(rx, -.85, sip); ry = lerp(ry, -d * .5, sip); q.scale.setScalar(1 - .16 * sip); } // 两只前爪捧着水嘴
      if (o.nz && o.nz.kick * d > .05 && !f) { const e = Math.max(0, Math.sin(t * 40)) * Math.abs(o.nz.kick); y += e * .55; z += e * .35; } // 挠到耳朵后面那个地方，后腿会自己跟着蹬
      if (itch > .01 && !f && d > 0) { { const C = on3('head', AX + .77, AY - .7 + Math.sin(t * 52) * .3, AZ + .2 + Math.cos(t * 52) * .16); x = lerp(x, C.x, itch); y = lerp(y, C.y, itch); z = lerp(z, C.z, itch); } rx = lerp(rx, -1, itch); ry = lerp(ry, -.15, itch); rz = lerp(rz, .35, itch); } // 后腿够到耳朵后面，一秒八下
      { const ta = U.uTw.value.x > .05 ? U.uTw.value.x * Math.sin(U.uTw.value.y - z * .55) * .5 : 0; if (ta) { const [a, b] = tr(x, y - 1.6, ta); x = a; y = up > .02 ? b + 1.6 : Math.max(0, b + 1.6); } } // 抖毛、蹭背时脚跟着身子一起扭，不然像掉下来的
      if (o.edge && f && o.edge.w > .01) { const w = o.edge.w, C = V3(d * 1.45, o.edge.y + .1, o.edge.z).sub(inner.position).applyAxisAngle(V3(1, 0, 0), ti).divideScalar(SC); x = lerp(x, C.x, w); y = lerp(y, C.y, w); z = lerp(z, C.z, w); rx = lerp(rx, ti, w); ry = lerp(ry, 0, w); } // 吊在边上：前爪一直钉在边沿，身子怎么晃它都不动
      const pn = o.pin && o.pin(d, f); // 爬：爪子钉在布上、边上、天窗上，身子从它旁边过去。{ x, y, z } 以脚下为原点，a 爪子下面那个面有多陡（0 平地，π/2 墙，再大就是天花板），w 钉得多牢
      if (pn && pn.soft) pn.w *= 1 - Math.max(f ? clamp(R * 3, 0, 1) : 0, d > 0 ? itch : 0, sip); /* 只是踩着（坐在手心里）：要洗脸、挠痒时，那只爪子照样抬得起来 */
      if (pn && pn.w > .01) { const w = pn.w, C = V3(pn.x, pn.y, pn.z + (pn.soft && !f ? 1.5 * Math.min(1, R) * SC : 0) /* 在手心里坐起来：后脚跟着往前收到肚子底下，钉在原地的话会从屁股后面戳出一截 */).sub(inner.position).applyQuaternion(iq.copy(inner.quaternion).invert()).divideScalar(SC); x = lerp(x, C.x, w); y = lerp(y, C.y, w); z = lerp(z, C.z, w); rx = lerp(rx, ti - pn.a, w); ry = lerp(ry, pn.ry || 0, w); q.scale.lerp(one, w); }
      { const w = pn ? 1 - pn.w : 1; y -= (bob / SC + z * pit + x * rol) * w; rx += pit * w; } /* 身子一颠一歪，踩着地的脚不跟着动 */ q.position.set(x + (cl ? U.uBe.value * z * z * .05 * (1 - (pn ? pn.w : 0)) : U.uBe.value * z * z * .05 * (1 - G0.w) * (1 - (pn ? pn.w : 0))), y, z); q.rotation.set(rx, ry, rz); paw(q, dt, o.warp, Math.abs(o.speed || 0)); { const wf = f && wOn && !pn ? ez(wash) * (1 - wK) : 0; limbIK(d > 0 ? 1 : 0, f, q, Math.max(1 + .4 * wf, pn ? 1 + (f ? .75 : .45) * pn.w : 1), wf * (1 - Math.max(0, -wS * d))); }
    }); upload(); gripM.copy(on3('head', 0, 1.75, 4.3)); gripD.copy(on3('head', 0, 1.55, 5.3)).sub(gripM).normalize();
    if (snack) { const e = hold * ss(.15, .45, eT); nutK = lerp(nutK, e > .3 ? 1 : 0, Math.min(1, dt * 20)); snack.visible = show && nutK > .05; if (snack.visible) { const q = on3('head', 0, 2, 4.55).applyMatrix4(G), l = 1 - .7 * clamp((eT - .6) / 3.9, 0, 1); snack.position.copy(q); snack.rotation.set(-U.uHd.value.x - .62 + gnaw * Math.sin(t * 15) * .06, Math.sin(eT * 1.3) * .5, 0); snack.scale.set(.92 * nutK, .86 * nutK * l, .92 * nutK); } } // 瓜子尖一直抵在嘴边，越啃越短
  }
  // 三种显示方式：全身；只留影子（鼠眼视角里能看见自己的影子）；完全不见
  let show = true; const gripM = new T.Vector3(), gripD = new T.Vector3(0, 0, 1); function mode(m) { g.visible = m !== 'none'; show = m === 'full'; skin.forEach((q, i) => { q.visible = show || !i; }); const b = skin[0].material; b.colorWrite = b.depthWrite = show; extra.forEach(q => q.visible = show); feet.forEach(q => q.visible = show); }
  const bump = v => { if (!Number.isFinite(v)) return; /* 坏掉的弹簧不会自己好，整只就画不出来了 */ s.sq.v -= v; s.st.v += v * .3; };
  // 星星始终正面朝镜头，侧过来就成了一根棍子
  const sq = new T.Quaternion(), faceTo = cam => { if (!stars.visible) return; g.getWorldQuaternion(sq).invert().multiply(cam.quaternion); stars.children.forEach((q, i) => { q.quaternion.copy(sq); q.rotateZ(calmMotion ? 0 : Math.sin(t * 5 + i * 2) * .35); }); };
  /* 嘴边那一点在世界里的位置：捧着的东西跟着它走。ahead 往前多远，up 往上多少 */ const mouth = (v, ahead = 0, up = 0) => { v.copy(gripM).addScaledVector(gripD, ahead); v.y += up; inner.updateWorldMatrix(true, false); return v.applyMatrix4(inner.matrixWorld); };
  // 身上某一点在世界里的位置（建模坐标 + 跟哪根骨头走）。手指摸在哪、毛压在哪，都问它
  const at = (v, n, x, y, z) => { inner.updateWorldMatrix(true, false); return v.copy(soft(on3(n, x, y, z).applyMatrix4(G))).applyMatrix4(inner.matrixWorld); };
  return { mouth, at, faceTo, BATH, COATS, dye, limb, get coat() { return coat; }, lift, g, tick, mode, bump, get gait() { return { gp, gv, gw, gal }; }, rig: { bones, ID, legs, ears }, hold: m => { m.position.y = -.9; /* 挪位置，不挪模型本身：条纹是按模型坐标画的 */ snack = new T.Group(); snack.add(m); snack.visible = false; inner.add(snack); }, get act() { return act; }, force: a => { act = a; actT = 0; idle = 3; if (a === 'shake') shake = 1; }, U, wm, feet, doShake: () => shake = 1 };
})();
