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
  const NY = 2.14, MT = 1.48, MW = .29, MG = .17, LP = 1.24, LA = .075 /* 上唇的“ω”弯多深。嘴在往里拐的坡上，竖着的尺寸看着会放大一倍多，所以 MG、LA 都给得小 */, lobe = x => MT - LA * Math.sin(Math.min(1, Math.abs(x) / MW) * Math.PI * LP), gap = x => MG * Math.max(0, 1 - (x / MW) ** 2) ** .9, NB0 = MT + .13 /* 人中只露出靠嘴的那一截，上面让毛盖住：一直开到鼻头，毛茬从两边搭过来，像一条拉链 */; /* NY 鼻头多高，MT 上唇多高：中间就是人中。真仓鼠的人中有大半只眼睛那么长，短了嘴就顶到脸正面来 */
  /* 离嘴缝多远：鼻子底下那道竖线（人中）加上左右两撇。闭着嘴时没有另外的“嘴线”模型，就是皮上的一道沟，沟里颜色深一点、毛往两边分开。
     以前是贴在脸上的两根细管子，近看像拿软管弯出来的 */
  const seam = (x, y) => { const a = Math.abs(x), v = Math.hypot(a, Math.max(0, y - NB0, MT - y)); let d = 9; for (let i = 0; i <= 12; i++) { const u = i / 12 * MW; d = Math.min(d, Math.hypot(a - u, y - lobe(u))); } return Math.min(v, d); };
  /* 轮廓照着真的三线仓鼠（侏儒仓鼠）量的，它和老鼠、和熊的区别都在比例上：
     - 侧面是一颗放低、拉长的蛋：长大约是高的两倍，从鼻尖到后背一条线顺着上去，最高点在后半身，再圆圆地收到屁股。身子一高一圆，就成了一颗球上插着一张脸；
     - 毛短而顺（FL），轮廓才看得清。毛一长一炸，脸和身子的形状全糊掉；
     - 头短，前端圆而钝：从肩膀顺着下来，到嘴边收成一个圆头，中间没有坎。收成尖锥就是老鼠，在平脸上另插一截嘴筒就是熊；
     - 侧面看，嘴筒的前脸几乎是竖直的一面，鼻头嵌在它的上沿，只比毛高出一点点。鼻头往前挑，就成了尖嘴的老鼠；嘴边两瓣肉鼓到鼻子前面，就成了猫；
     - 人中长，嘴小，嘴在这面墙的根上往里拐的地方：平着看过去只剩一小道，从下面看才看得全；
     - 五官要紧凑：两眼的间距约是两耳间距的 .6（对着真仓鼠正脸照量的；改了头宽或耳朵，EX 要跟着调，看的是比例），鼻头就在眼睛下沿那么高。眼睛分得再开、鼻子再低，就散了，成了一张呆脸；
     - 可爱不可爱，差别在神态：眼睛从正面看要圆（眼眶修平，见 EROT），歪成斜的椭圆就是八字眼；嘴角要微微往上（LP 大于 1），往下就是委屈；鼻头要小，棕色顺着鼻梁收到鼻头（见 BR）；
     - 腮平时是空的，塞了吃的才鼓（uCk）；
     - 眼睛是两颗小黑珠子，一多半埋在脸里，斜斜朝外（见 EF）。照片里眼睛的宽度大约是眼睛到鼻尖距离的三分之一。大了、凸了，斜着看时远的那只就挂在脸外面，像金鱼。完全朝前，侧面看就只剩一道斜缝；
     - 耳朵是竖着的椭圆，薄，离得开，根部收窄；圆片立在头顶是米老鼠，也是熊；
     - 四条腿只看得见小臂和小腿：上臂、大腿裹在松皮里，和身子连成一片（见 flp）。肚子贴着地，站着时连小腿也藏在毛里，只露出脚。脚是毛足：脚背、脚趾、脚底全是白毛，只比身上的短而稀，没有光着的粉色肉垫。
     AX、AY、AZ 是耳朵中心，AS 是耳朵大小；上色、蒙皮、挠耳朵都按它们算。TZ 是屁股后面，尾巴从这里长出来 */
  const AX = 1.4, AY = 3.62, AZ = .95, AS = .69, TZ = -3.48, TY = 1.85;
  // EX、EY、EZ：眼睛大概在脸上哪里（真正的位置由脸的曲面算出来，见 EF）；YS 眼睛竖着拉长多少；ES 眼睛整个多大（眼珠半径是 .53 * ES）
  const EX = .71, EY = 2.68, EZ = 2.95, YS = .97, ES = .55, EIN = -.02; // EIN：眼珠往脸外（正）或往里（负）挪多少。凸太多，斜着看时远的那只像挂在脸外面
  // 骨头的原位。成对的都是先 -x 后 +x
  const REST = { hip: V3(0, 2, -1.5), spine: V3(0, 2.2, -.4), chest: V3(0, 2.2, .5), head: V3(0, 2.3, 1), muz: V3(0, NY - .2, 3.25), jaw: V3(0, MT - .15, 2.4), tail: V3(0, TY - .04, TZ + .1) }, PAR = { spine: 'hip', chest: 'spine', head: 'chest', muz: 'head', jaw: 'head', tail: 'hip' };
  const pair = (n, p, f) => [-1, 1].forEach((s, i) => { REST[n + i] = f(s); if (p) PAR[n + i] = p; });
  pair('ear', 'head', s => V3(s * (AX - .22), AY - .6, AZ)); pair('brow', 'head', s => V3(s * EX, EY + .62, EZ - .1)); pair('whk', 'muz', s => V3(s * .5, NY - .34, 3.8));
  /* 腿不和身子捏在一起。以前是同一张皮，腿一迈开，腋下和大腿根的皮就被扯薄，露出一个个破洞。
     现在四条腿是单独的四截，建模时摆在很远的后面（LZ），笔直朝下，靠骨头搬到身上；接缝在毛里，看不见。
     SOCK 是它们接在身上的地方，REST 里的 arm、fore、leg、shin 是建模时的地方 */
  const LZ = -14, LL1 = { arm: 1.25, fore: 1.12, leg: 1.62, shin: 1.5 }, LX = 3;
  pair('arm', '', s => V3(s * LX, 0, LZ)); pair('fore', '', s => V3(s * LX, -LL1.arm, LZ)); pair('leg', '', s => V3(s * LX, 0, LZ - 8)); pair('shin', '', s => V3(s * LX, -LL1.leg, LZ - 8));
  const WRIST = two(s => V3(s * LX, -LL1.arm - LL1.fore, LZ)), ANKLE = two(s => V3(s * LX, -LL1.leg - LL1.shin, LZ - 8)), SOCK = { arm: two(s => V3(s * .84, 1.5, 1.25)), leg: two(s => V3(s * 1.12, 1.6, -1.75)) }, BN = Object.keys(REST), ID = Object.fromEntries(BN.map((n, i) => [n, i])), NB = BN.length;
  const U = { uB: { value: BN.flatMap(() => [new T.Vector4(1, 0, 0, 0), new T.Vector4(0, 1, 0, 0), new T.Vector4(0, 0, 1, 0)]) }, uSq: { value: 1 }, uSt: { value: 1 }, uMe: { value: 0 }, uBe: { value: 0 }, uRe: { value: 0 }, uCk: { value: new T.Vector2() }, uBr: { value: 0 }, uBk: { value: 0 }, uSk: { value: 0 }, uTw: { value: new T.Vector2() }, uHd: { value: new T.Vector3() }, uLg: { value: new T.Vector3() }, uFl: { value: new T.Vector3() }, uNo: { value: 0 }, uGd: { value: .03 }, uGz: { value: new T.Vector2() }, uGt: { value: [V3(0, 0, 1), V3(0, 0, 1)] }, uLd: { value: new T.Vector4(0, -1, 0, -1) }, uLo: { value: new T.Vector2() }, uTo: { value: 0 }, uYa: { value: 0 }, uGr: { value: 0 }, uBl: { value: .4 }, uPt: { value: new T.Vector4() }, uPl: { value: new T.Vector4() }, uPn: { value: new T.Vector3(0, 1, 0) }, uAg: { value: 0 }, uFa: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, 99, 0, 1)) }, uFd: { value: [0, 1, 2, 3].map(() => V3()) } };
  const DF = `uniform vec4 uB[${NB * 3}];uniform float uGd,uGr,uYa;uniform float uRe,uMe,uBr;uniform vec2 uCk;uniform vec3 uLg,uPn;uniform vec4 uPt,uPl;uniform vec4 uFa[4];uniform vec3 uFd[4];mat4 gM;vec3 gR;float gH=0.;
  mat4 bo(float i){int k=int(i+.5)*3;vec4 a=uB[k],b=uB[k+1],c=uB[k+2];return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
  void bind(vec4 i,vec4 w){gM=bo(i.x)*w.x;if(w.y>0.)gM+=bo(i.y)*w.y;if(w.z>0.)gM+=bo(i.z)*w.z;if(w.w>0.)gM+=bo(i.w)*w.w;}
  float ckw(vec3 p){return min(2.4,p.x<0.?uCk.x:uCk.y)*smoothstep(2.3,.9,distance(vec3(abs(p.x),p.yz),vec3(1.4,2.1,1.35)));} // 腮帮子这里的皮被撑开多少
  vec3 bn(vec3 n,vec3 p){return normalize(mix(n,normalize(mat3(gM)*(p-vec3(p.x<0.?-.8:.8,1.95,1.45))),min(1.,.7*ckw(p))));} // 腮帮子撑开的地方，皮和毛都按气球的朝向受光；两边各算各的，亮暗对不上，毛缝里会露出一块块花斑
  /* 松皮：真仓鼠的皮又松又厚，上臂和大腿整条裹在里面，看得见的只有小臂和脚。胳膊往外伸到哪，它旁边的皮就跟着被顶出去多远（uFa 顶在哪、多宽，uFd 往哪顶），
     像从睡袋里伸出手来。没有这一层，胳膊就是插在身子上的一根管子。头和下巴底下那一片不跟着动（flw）：那里的皮一拉开，毛就稀了，会秃一条 */
  float flw(vec3 q){return 1.-smoothstep(.22,.62,smoothstep(-.75,1.65,q.z+clamp(q.y-2.6,0.,1.4)*.42+min(0.,q.y-1.7)*.8));}
  vec3 flp(vec3 q){vec3 o=vec3(0.);for(int i=0;i<4;i++){vec3 d=q-uFa[i].xyz;o+=uFd[i]*exp(-dot(d,d)*uFa[i].w);}return o*flw(q);}
  vec3 df0(vec3 p){
    if(uPt.w>0.){vec3 q=p-uPt.xyz;p-=uPn*uPt.w*.36*exp(-dot(q,q)*.6);} // 手指按下去的那一小块（uPt：按在哪、多重；用建模时的坐标，骨头怎么动都跟着）
    vec3 q0=gH>.5?gR:p; /* 毛的每一截都按毛根来撑。各算各的话，离皮越远撑得越少，腮帮子一大，毛尖反而翻到皮底下，露出一片片黑斑 */float sx=q0.x<0.?-1.:1.,ck=q0.x<0.?uCk.x:uCk.y;
    vec3 dc=q0-vec3(sx*.8,1.95,1.45);float cr=length(dc*vec3(1.,1.,.72)),cw=exp(-cr*cr*.22)*smoothstep(3.,1.7,q0.y)*smoothstep(-.4,.6,q0.y)*smoothstep(.45,1.25,length((vec3(abs(q0.x),q0.yz)-vec3(${EX},${EY},${EZ}))/vec3(1.,${YS},1.))),cx=smoothstep(.1,1.1,abs(q0.x));p+=dc/max(cr,.4)*vec3(1.15*cx,.75*mix(.7,1.,cx),.8*cx)*cw*ck*1.36; // 腮帮子像两只小气球，从腮里往四周鼓，一直鼓到肩膀
    float bw=exp(-(p.z+.8)*(p.z+.8)*.16);p.xy*=1.+uBr*bw*vec2(.03,.022);
    float hw=smoothstep(.4,2.4,p.z);p=(gM*vec4(p,1.)).xyz+flp(q0); // 骨头
    float y=p.y,ms=uMe*(.2+.5*smoothstep(3.6,.3,y));p.y*=1.-uMe*mix(.56,.3,hw); /* 趴平的是身子，头骨压不扁：一起压，眼睛会变成两条横缝 */p.x*=1.+ms;p.z*=1.+ms*.45; // 摊平
    {float d=clamp(1.5-p.y,0.,2.2),r=clamp(uRe,0.,1.);p.x*=1.-r*.06*d*d;p.z-=r*.028*d*d*smoothstep(.4,-1.6,p.z)*(p.z+.6);} // 坐起来时屁股转到底下，贴地那一圈往里收，才是圆的；不收就被地面切成一条直边，两头撑出尖角，像穿了裙子
    p+=uLg*smoothstep(.1,4.2,y)*(1.-.35*hw);return p;}
  /* df0：硬的东西（牙、舌头、鼻子、胡须）用，只跟骨头；df：皮和毛用，多一步嘴角的收缩 */
  vec3 df(vec3 p){
    if(p.z>3.&&uGr>.01){float ax=abs(p.x),j=smoothstep(0.,${MG},${MT.toFixed(3)}-${LA}*sin(min(1.,ax/${MW})*${(Math.PI * LP).toFixed(4)})-p.y);float jj=4.*j*(1.-j);p.x*=1.+uGr*(.12+.3*uYa)*jj*(1.-smoothstep(.45,1.1,ax));p.z-=uGr*(.12+.42*uYa)*jj*(1.-smoothstep(.5,1.2,ax))*smoothstep(3.,3.6,p.z);} // 张嘴时嘴角往后收，侧面看才是张开的“<”，不是一面平墙
    return df0(p);}
  vec3 dn0(vec3 p,vec3 n){vec3 a=df0(p),t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);return normalize(cross(df0(p+t*.03)-a,df0(p+b*.03)-a));}
  vec3 dn(vec3 p,vec3 n){vec3 a=df(p),t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);return normalize(cross(df(p+t*.03)-a,df(p+b*.03)-a));}\n`;
  const soften = (m, key, pos = 'df(position)', pre = '') => /* 带骨头的几何体要有 bI、bW */ { const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old && old.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = DF + pre + 'attribute vec4 bI,bW;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `bind(bI,bW);vec3 objectNormal=${pos.startsWith('df0') ? 'dn0' : 'dn'}(position,normal);`).replace('#include <begin_vertex>', `bind(bI,bW);vec3 transformed=${pos};`); }; m.customProgramCacheKey = () => 'soft' + key; return m; };

  // ---------- 形体 ----------
  const X = '#ffffff', parts = [
    /* 身子、肩、头三大块。第一块最高也最圆，屁股就是它的后半球；肩比两头都矮一点，后颈才有一道浅浅的弯，再矮就成了驼峰。
       背也不能再高：从正面、身后看，背会从两只耳朵中间冒出来，像额头又高又尖 */
    E([0, 2.16, -1.2], [2.12, 2.04, 2.36], X), E([0, 2.04, .2], [1.68, 1.76, 1.9], X, { k: 1.2 }), E([0, 2.5, 1.62], [1.4, 1.27, 1.62], X, { k: .8 }),
    /* 脸：前两块是圆钝的头前端，互相融得很开，不能鼓出来自成一坨 */
    E([0, 1.96, 2.8], [1.02, .725, 1.08], X, { k: .5 }) /* 顶面别再高：会从下面斜着切掉眼睛的内角，平视时一脸委屈 */, E([0, 1.6, 2.35], [.86, .6, 1.0], X, { k: .5 }),
    E([0, 2.04, 3.42], [.52, .36, .62], X, { k: .32 }), E([0, 1.78, 3.4], [.58, .36, .6], X, { k: .3 }) /* 嘴筒的前脸：上下两块叠成一面几乎竖直的墙，鼻头在墙的上沿，嘴在墙根往里拐的地方，从正面只看得见一道边。只放一块就是一个尖 */,
    E([0, 2.66, 2.64], [.32, .5, .95], X, { k: .34 }) /* 两眼之间的鼻梁：垫高一点，斜着看时远的那只眼才藏得住，不会像挂在脸外面 */, E([0, 1.3, 2.86], [.36, .2, .46], X, { k: .3 }) /* 小下巴：缩在嘴后面，正面看不见 */,
    C([0, TY, TZ + .3], [0, TY + .06, TZ - .26], .25, .15, X, { k: .3 })]; // 尾巴：短短一小截白毛尖
  [-1, 1].forEach(s => parts.push(
    E([s * .8, 1.94, 1.7], [.9, .86, 1.15], X, { k: .6 }) /* 腮：空着时就是收进去的，塞了吃的才鼓（uCk） */, E([s * .25, 1.74, 3.42], [.34, .28, .5], X, { k: .28 }) /* 嘴边两瓣肉，胡须长在这上面。要比鼻尖靠后、扁扁的：一鼓到鼻子前面就成了猫嘴 */,
    E([s * 1.16, 1.5, -1.65], [1.08, 1.3, 1.65], X, { k: .9 }) /* 大腿根那一大团：真仓鼠站着时，整条后腿都裹在这里面 */, E([s * .74, 1.6, -2.3], [1.16, 1.34, 1.36], X, { k: s < 0 ? .8 : .42 }) /* 屁股两瓣：缝浅浅的就好，深了像人 */,
    E([s * .98, 1.3, 1.0], [.8, 1.0, .95], X, { k: .8 }) /* 肩：前腿从这底下伸出来 */, E([s * .45, 1.34, 1.3], [.95, .98, 1.1], X, { k: .7 }) /* 胸口的毛垂下来，站着时前腿只露出脚 */, E([s * (AX - .3), AY - .72, AZ + .02], [.42, .38, .34], X, { k: .5 }) /* 耳根 */));
  /* 眼睛自己的一套坐标（EF）：C 眼珠中心，W 朝外看的方向（贴着脸的法线），V 朝上，U 朝耳朵那边。都按 +x 那只算，另一只镜像。
     眼睛长在脸往两边斜下去的地方，拿“正面看过去有多深”来描述它，眼睛就被压成一条斜缝 */
  const F0 = (x, y, z) => Sculpt.field(parts, .6, x, y, z), grad = (F, x, y, z, e = .02) => V3(F(x + e, y, z) - F(x - e, y, z), F(x, y + e, z) - F(x, y - e, z), F(x, y, z + e) - F(x, y, z - e)).normalize();
  const EF = (() => { const C = V3(EX, EY, EZ); for (let i = 0; i < 12; i++) C.addScaledVector(grad(F0, C.x, C.y, C.z, .12), -F0(C.x, C.y, C.z)); const W = grad(F0, C.x, C.y, C.z, .3); W.y *= -.2; /* 不能朝上：眼睛朝上偏一点，正面看两只椭圆就往外歪，成了八字眼，一脸委屈。朝下偏一点点，眼尾是微微往上挑的 */ W.z += .16; /* 再往外偏一点：从侧面看也是圆的，不是一条缝 */ W.normalize(); const V = V3(0, 1, 0).addScaledVector(W, -W.y).normalize(), U = V3().crossVectors(V, W); C.addScaledVector(W, -.27 * ES); C.z += .1; /* 往前挪一点：从正面看，靠鼻梁那边不会被脸挡掉一截，眼睛还是圆的 */ return { C, U, V, W }; })();
  const eL = (ax, y, z) => { const d = V3(ax, y, z).sub(EF.C); return V3(d.dot(EF.U), d.dot(EF.V), d.dot(EF.W)); }, eM = (q, s = 1) => { const p = EF.C.clone().addScaledVector(EF.U, q.x).addScaledVector(EF.V, q.y).addScaledVector(EF.W, q.z); p.x *= s; return p; };
  const eyeD = (ax, y, z) => { const q = eL(ax, y, z); return Math.hypot(q.x, q.y / YS, q.z) / ES; };
  // 没有眼窝的话，眼睛这里的脸有多高（沿着 W 量）。拟合成多项式，着色器里随时能算：闭眼时皮毛就落在这个高度，和周围是一张平的脸
  const lsq = (S, basis) => { const n = basis(0, 0).length, M = Array.from({ length: n }, () => new Array(n + 1).fill(0)); for (const [x, y, z] of S) { const b = basis(x, y); for (let a = 0; a < n; a++) { for (let c = 0; c < n; c++) M[a][c] += b[a] * b[c]; M[a][n] += b[a] * z; } }
    for (let a = 0; a < n; a++) { M[a][a] += 1e-6; let q = a; for (let c = a + 1; c < n; c++) if (Math.abs(M[c][a]) > Math.abs(M[q][a])) q = c; [M[a], M[q]] = [M[q], M[a]]; for (let c = 0; c < n; c++) if (c !== a) { const k = M[c][a] / M[a][a]; for (let d = a; d <= n; d++) M[c][d] -= k * M[a][d]; } } const C = M.map((m, a) => m[n] / m[a]), f = (x, y) => basis(x, y).reduce((o, b, i) => o + b * C[i], 0); f.C = C.map(v => (v < 0 ? '' : '+') + v.toFixed(5)); return f; };
  /* 眼眶修平：脸是鼓的，鼻梁那侧和腮那侧的皮会从下面斜着盖住眼珠一角，两只眼就成了八字，一脸委屈。朝着眼睛看的方向削掉一层，眼眶落在一个平面上，眼睛才是圆的。要放在 eyeF 前面：闭眼的眼皮照着修平后的眼眶长，不然会鼓出一个圆片 */
  const EROT = s => { const m = v => V3(v.x * s, v.y, v.z), e = new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(m(EF.U).multiplyScalar(s), m(EF.V), m(EF.W))); return [e.x, e.y, e.z]; };
  [-1, 1].forEach(s => parts.push(E(eM(V3(0, 0, (.17 + .5) * ES), s).toArray(), [1.0 * ES, 1.0 * YS * ES, .5 * ES], X, { sub: 1, k: .4 * ES, rot: EROT(s) })));
  const eyeF = (() => { const S = [], F = (u, v, w) => { const p = eM(V3(u, v, w)); return F0(p.x, p.y, p.z); }; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const u = i / 9 * .9 * ES, v = j / 9 * .9 * ES; if (Math.hypot(u, v) > .92 * ES) continue; let a = -.6, b = 1; for (let n = 0; n < 24; n++) { const m = (a + b) / 2; F(u, v, m) < 0 ? a = m : b = m; } S.push([u, v, a]); } return lsq(S, (u, v) => [1, u, v, u * u, u * v, v * v, u * u * u, u * u * v, u * v * v, v * v * v]); })();
  // 眼窝：一个浅浅的坑，眼珠坐在里面，只露出小半颗
  const bodyN = parts.length; [-1, 1].forEach(s => parts.push(E(eM(V3(0, 0, 0), s).toArray(), [.5 * ES, .5 * YS * ES, .5 * ES], X, { sub: 1, k: .16 * ES })));
  const segT = (p, a, b) => { const d = b.clone().sub(a), t = clamp(V3(...p).sub(a).dot(d) / d.lengthSq(), 0, 1); return [t, a.clone().addScaledVector(d, t).distanceTo(V3(...p))]; };
  // 这个点在哪条腿的哪一段上：t 0–1 上半截，1–2 下半截。腿建模时都在 LZ 那边，不在那边就不是腿
  function limbAt(x, y, z) { if (z > LZ + 4) return null; const i = x > 0 ? 1 : 0, f = z > LZ - 4, l1 = f ? LL1.arm : LL1.leg, l2 = f ? LL1.fore : LL1.shin; return { i, f, t: -y < l1 ? Math.max(0, -y / l1) : 1 + Math.min(1, (-y - l1) / l2), m: 1 }; }
  // 头从哪开始：头又大又靠前，上半边几乎盖到背上，下巴底下还是胸口
  const headW = (y, z) => ss(-.75, 1.65, z + clamp(y - 2.6, 0, 1.4) * .42 /* 封顶：背拱得比头高，那一截不能跟着头转 */ + Math.min(0, y - 1.7) * .8);
  // 蒙皮权重
  function weigh(x, y, z) {
    const L = limbAt(x, y, z); if (L) { const k = L.f ? ss(.72, 1.28, L.t) : ss(.66, 1.34, L.t); return [[ID[(L.f ? 'arm' : 'leg') + L.i], 1 - k], [ID[(L.f ? 'fore' : 'shin') + L.i], k]]; }
    const o = [], ax = Math.abs(x), i = x > 0 ? 1 : 0, hw = headW(y, z), a0 = ss(-2.5, -.8, z), a1 = ss(-1, .5, z); let h = hw;
    const e = onEar(ax, y, z) ? ss(.01, .2, F0(ax, y, z)) /* 贴着头皮的一圈慢慢过渡，耳朵往后贴时根上才不会扯出一个尖角 */ : 0 /* 耳朵自己转，头皮不跟。脖子这里已经跟着四块骨头动，再加一块就会挤掉别的，低头时耳朵后面断出一个圆斑 */; if (e > 0) { o.push([ID['ear' + i], h * e]); h *= 1 - e; }
    const jf = ss(0, MG, lobe(ax) - y), mz = ss(2.95, 3.6, z) * (1 - jf) * (1 - ss(.6, 1.1, ax)) * ss(NY + .6, NY + .2, y), jw = ss(2.0, 2.8, z) * jf * (1 - ss(.3, 1.05, ax)) /* 下巴只牵动嘴附近：牵得太宽，打哈欠时嘴两边的皮拉开一大片，毛跟不上，露出两块光皮 */, br = REST.brow1, bw = 1 - ss(.32, .85, Math.hypot(ax - br.x, (y - br.y) * 1.3, z - br.z)); o.push([ID.muz, h * mz], [ID.jaw, h * jw]); h *= Math.max(0, 1 - mz - jw); if (bw > 0) { o.push([ID['brow' + i], h * bw]); h *= 1 - bw; }
    const tl = z < TZ && Math.hypot(x, y - TY) < .4 ? ss(TZ, TZ - .2, z) : 0, b = 1 - hw; o.push([ID.head, h], [ID.chest, a1 * b], [ID.spine, a0 * (1 - a1) * b], [ID.tail, (1 - a0) * b * tl], [ID.hip, (1 - a0) * b * (1 - tl)]);
    return o;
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
  geo = refine(geo, (x, y, z) => z > 1.6 && eyeD(x, y, z) < .98, LITE ? 2 : 3); // 眼皮翻出来时要贴着眼珠弯，格子粗了皮会盖住毛，眼皮就秃一块
  { const P = geo.attributes.position, F = (x, y, z) => Sculpt.field(parts, .6, x, y, z), e = .012; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (z < 1.6 || eyeD(Math.abs(x), y, z) > 1.05) continue; for (let n = 0; n < 4; n++) { const d = F(x, y, z), a = (F(x + e, y, z) - F(x - e, y, z)) / (2 * e), b = (F(x, y + e, z) - F(x, y - e, z)) / (2 * e), c = (F(x, y, z + e) - F(x, y, z - e)) / (2 * e), k = clamp(d, -.05, .05) / Math.max(.2, a * a + b * b + c * c); x -= a * k; y -= b * k; z -= c * k; } P.setXYZ(i, x, y, z); } } // 加密只是把大格子切小，眼眶还是带棱角；再贴回捏出来的曲面，才是圆的
  geo = refine(refine(geo, (x, y, z) => x < 1.1 && y > MT - .65 && y < MT + .2 && z > 2.7, 1), (x, y, z) => x < .62 && y > MT - .5 && y < MT + .14 && z > 3.2, 2);
  // 嘴这一片有多高。皮也落到同一个曲面上，再沿着嘴缝压一道沟
  const mS = (() => { const S = [], P = geo.attributes.position, N = geo.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (Math.abs(x) < .6 && y > MT - .5 && y < MT + .24 && z > 3 && N.getZ(i) > .1) S.push([x, y, z]); } return lsq(S, (x, y) => { const u = x * x, v = y - MT + .15; return [1, u, v, u * u, u * v, v * v, u * u * v, u * v * v, v * v * v, u * u * u]; }); })();
  { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = (1 - ss(.44, .58, Math.abs(x))) * ss(MT - .52, MT - .4, y) * ss(MT + .2, MT + .08, y) * (z > 3.2 ? 1 : 0); if (k > 0) P.setZ(i, lerp(z, mS(x, y), k)); if (z > 3.2) { const d = seam(x, y); if (d < .3) P.setZ(i, P.getZ(i) - (.05 * Math.exp(-((d / .05) ** 2)) + .03 * Math.exp(-((d / .13) ** 2))) * (Math.abs(x) < .12 ? 1 - .7 * ss(MT - .03, MT + .06, y) : 1) /* 人中只是浅浅一道：压深了，侧光一照就是一亮一暗两条硬边 */); } } geo.computeVertexNormals(); }
  const join = l => { const G = new T.BufferGeometry(), I = []; let o = 0; for (const q of l) { const x = q.index.array; for (let i = 0; i < x.length; i++) I.push(x[i] + o); o += q.attributes.position.count; } for (const [k, z] of [['position', 3], ['normal', 3], ['color', 3], ['fur', 1]]) { const a = new Float32Array(o * z); let p = 0; for (const q of l) { const b = q.attributes[k]; b ? a.set(b.array, p) : k === 'fur' && a.fill(1, p, p + q.attributes.position.count); p += q.attributes.position.count * z; } G.setAttribute(k, new T.BufferAttribute(a, z)); } G.setIndex(I); return G; };
  /* 四条腿：上半截都埋在身子的松皮里（见 flp），露出来的是小臂、小腿，往脚那头越来越细。都笔直朝下，朝哪弯交给骨头 */
  const legGeo = [0, 1].flatMap(i => { const s = i ? 1 : -1, x = s * LX, A = LL1.arm, F = LL1.fore, H = LL1.leg, K = LL1.shin, a = LZ, b = LZ - 8; return [
    mesh([C([x, -.1, a], [x, -A, a], .2, .3, X), /* 上臂只是藏在皮里的一根轴，粗了会从下巴底下的褶子里冒出一撮毛 */ C([x, -A, a], [x, -A - F, a], .31, .17, X, { k: .12 })], { s: LITE ? .13 : .1, k: .3 }),
    mesh([E([x, -.25, b + .05], [.72, .98, .86], X), C([x, 0, b], [x, -H, b], .74, .43, X, { k: .3 }), C([x, -H, b], [x, -H - K, b], .4, .2, X, { k: .14 })], { s: LITE ? .14 : .11, k: .3 })]; });
  /* 耳朵：一片薄薄的、竖着的椭圆，根部收窄卷成漏斗，边上微微往外翻，里面有一道浅浅的软骨。泥团的格子有 .15 厘米，捏不出这么薄的东西。
     先在平面上画出轮廓（u 绕一圈，v 从心到边），再弯；ED 是耳朵口朝哪（+x 那只） */
  const eT = new T.Matrix4(), eTi = new T.Matrix4(), ED = V3(), earW = (y, lo) => .53 * (1 - .42 * lo) * (1 - .06 * ss(.4, 1, y)), earZ = (x, y, r, lo) => -.23 * (1 - r * r) * (1 - .3 * ss(.2, 1, y)) + .05 * ss(.78, 1, r) * ss(-.7, .1, y) + .16 * lo * r * Math.abs(x) - .3 * lo * lo /* 根部往头里埋，不然下缘会从毛里翘出来一个尖钩 */ + .045 * Math.exp(-(((x + .28 - y * .1) / .16) ** 2)) * ss(.55, .1, Math.abs(y + .1)) - .1 * y * y * ss(0, 1, y);
  { const e = new T.Euler(-.2, .62, -.42, 'YXZ'); eT.makeRotationFromEuler(e); eTi.copy(eT).invert(); ED.set(0, 0, 1).applyMatrix4(eT); }
  const earGeo = (() => { const nu = LITE ? 28 : 44, nv = LITE ? 7 : 11, P = [], I = [], v = V3(); let o = 0, k = AS / .74;
    for (const s of [-1, 1]) for (const f of [1, -1]) { // f：1 正面，-1 背面
      for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const a = i / nu * TAU, r = (j / nv) ** .8, x = Math.cos(a) * r, y = Math.sin(a) * r, lo = ss(.05, -1, y), th = .036 * (1 - r ** 8) + .004;
        v.set(x * earW(y, lo), y * .74 + .02 * x, earZ(x, y, r, lo) + f * th).multiplyScalar(k).applyMatrix4(eT); P.push(s * (AX + v.x), AY + v.y, AZ + v.z); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = o + j * nu + i, q = o + j * nu + (i + 1) % nu, t = p + nu, w = q + nu; f * s > 0 ? I.push(p, t, q, q, t, w) : I.push(p, q, t, q, w, t); } o += (nv + 1) * nu; }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); return G; })();
  // 这一点在耳朵上吗：r 离耳朵中心多远（1 是边），y 根（-1）到尖（1）；不在耳朵上就是 null
  const onEar = (ax, y, z) => { if (Math.abs(ax - AX) > 1.2 || Math.abs(y - AY) > 1.2 || F0(ax, y, z) < .018 /* 贴着头皮的不算耳朵，不然那块皮会染成粉的，还跟着耳朵一起转 */) return null; const q = V3(ax - AX, y - AY, z - AZ).applyMatrix4(eTi).multiplyScalar(.74 / AS), v = (q.y - .02 * q.x) / .74, lo = ss(.05, -1, v), u = q.x / earW(v, lo), r = Math.hypot(u, v); return r < 1.06 && Math.abs(q.z - earZ(u, v, r, lo)) < .075 ? { r, y: v } : null; };
  geo = join([geo, ...legGeo, earGeo]);
  const pos = geo.attributes.position, nor = geo.attributes.normal, cc = geo.attributes.color, ff = geo.attributes.fur, comb = new Float32Array(pos.count * 3);
  // 毛色、毛长、毛的走向都按位置算：背上一道深色，肚子和腮是白的，脸上短、屁股上长，从鼻尖往后倒
  /* 花色：都是真有的仓鼠毛色，换的是同一套上色规则里的颜色，不换模型。
     sa 背线有多深；arc 身侧那三道拱（侏儒仓鼠俗称“三线”，说的就是它们）边上那圈深色有多深；buff 拱边上那一点暖黄；ag 野生色那种一根毛分几段颜色的“胡椒盐”有多明显；
     paw 脚，arm 鼠眼视角里自己的胳膊；patch 大块的花斑 */
  const cow = (x, y, z) => { const n = n1(x * .8 + 1, y * .7, z * .8) * .5, d = (a, b, c, r) => Math.hypot(x - a, y - b, (z - c) * .85) - r + n * .8; return ss(.16, -.16, Math.min(d(1.5, 3.3, 2.5, 1.35), d(-AX, AY, AZ, 1.1), d(-.7, 4, -1.4, 1.75), d(1.8, 2.2, -2.7, 1.5))); };
  const COATS = {
    caramel: { name: '焦糖', back: '#cf9b69', side: '#e7c69e', belly: '#fff8ec', stripe: '#6d4630', buff: '#efd0a2', sa: .95, arc: .5, ag: .45, ear: '#b98a70', paw: '#fdf3e4', arm: '#f8ead6' },
    pudding: { name: '布丁', back: '#e6bf86', side: '#f0d8ae', belly: '#fff8ec', stripe: '#cc9860', buff: '#f6e0b4', sa: .5, arc: .2, ag: .2, ear: '#e0ab86', paw: '#fff3dc', arm: '#faeed8' },
    winter: { name: '三线', back: '#6b6461', side: '#918780', belly: '#ffffff', stripe: '#211c1b', buff: '#cbbfb2', sa: 1.05, arc: 1, ag: .3, ear: '#6b6461', paw: '#f7f1e9', arm: '#efe9e2' },
    pearl: { name: '银狐', back: '#f1ece5', side: '#f8f5f0', belly: '#ffffff', stripe: '#9d9794', buff: '#f6f1e8', sa: .7, arc: .22, ag: .3, ear: '#c9b9b4', paw: '#ffffff', arm: '#f6f2ec' },
    lilac: { name: '紫仓', back: '#9d97ab', side: '#bab3c2', belly: '#f8f5f7', stripe: '#4e485e', buff: '#cbc0c6', sa: .9, arc: .75, ag: .6, ear: '#90869a', paw: '#f5f0f4', arm: '#ece7ed' },
    cow: { name: '奶牛', back: '#fbf6ee', side: '#fdf9f3', belly: '#ffffff', stripe: '#fbf6ee', buff: '#fdf9f3', sa: 0, arc: 0, ag: 0, ear: '#6d5f5d', paw: '#fffaf4', arm: '#f7f1e9', spot: '#463c3b', patch: cow },
  }; // arm 是第一人称里看见的那两条胳膊：和第三人称的前腿一样是白的，只比爪子深一点点
  for (const k in COATS) for (const p of ['back', 'side', 'belly', 'stripe', 'buff', 'ear', 'paw', 'arm', 'spot']) if (COATS[k][p]) COATS[k][p] = col(COATS[k][p]);
  const K = { pink: col('#e9a99c'), nose: col('#e78e8b'), liner: col('#1d1311') }, c0 = new T.Color(), c1 = new T.Color(), n1 = (x, y, z) => Math.sin(x * 2.1 + Math.sin(z * 1.3) * 1.4) * Math.sin(z * 1.7 + y) * .5, n2 = (x, y, z) => Math.sin(x * 9.1 + z * 6.7 + Math.sin(y * 5)) * Math.sin(y * 8.3 - z * 5.1 + x * 2) * .5;
  const earD = (ax, y, z) => Math.hypot((ax - AX) / (.95 * AS), (y - AY) / (1.02 * AS), (z - AZ) / .72), tailD = (x, y, z) => z < TZ + .02 ? Math.hypot(x, y - TY - .02 - (TZ - z) * .2) : 9;
  const inEar = (x, nx, ny, nz) => ss(.0, .3, nx * Math.sign(x) * ED.x + ny * ED.y + nz * ED.z); // 是不是耳朵朝里的那一面
  // 白肚子到哪里为止：身侧三个尖往下扎、中间两道白拱往上顶，腮帮子底下再连成一片
  const CUSP = z => { const a = z > -.98 ? (z - 1.02) / 2 : -1 - (z + .98) / -1.86 * -1; return Math.abs(Math.sin(Math.PI * a)) ** .8; }, whiteTop = z => z > 1.02 ? lerp(lerp(1.5, 1.86, ss(1.1, 2, z)), NY - .1, ss(2.1, 3.1, z)) : lerp(z > -.4 ? 1.5 : 1.74, z > -.98 ? 2.72 : 2.5, CUSP(z)) - .5 * ss(-2.9, -3.3, z);
  // 某个位置该是什么颜色。皮和每根毛都问它，所以换花色时重新问一遍就行
  function tint(o, x, y, z, nx, ny, nz, C) {
    let ax = Math.abs(x); const L = limbAt(x, y, z);
    if (L) { o.copy(C.side).lerp(C.belly, L.f ? 1 : ss(.1, .6, L.t)); /* 前腿整条是白的，和胸口连成一片 */ return o.lerp(C.paw, ss(1, 1.7, L.t)); }
    if (z > 1.6) { const q = eL(ax, y, z); if (Math.hypot(q.x, q.y / YS, q.z) / ES < .9) { q.z = Math.max(q.z, eyeF(q.x, q.y)); const p = eM(q); ax = p.x; x = Math.sign(x) * ax; y = p.y; z = p.z; } } /* 眼窝是凹的，按补平以后的位置取色，闭眼才和周围一个颜色 */
    const E1 = onEar(ax, y, z), w = n1(x, y, z), w2 = n2(x, y, z);
    o.copy(C.back).lerp(C.side, ss(3.7, 2.3, y + w * .4));
    // 脸：额头到鼻梁一道深色的楔子，两边是浅的
    { const f = ss(2.2, 3.1, z); o.lerp(C.side, .55 * f * ss(.35, .95, ax)); o.lerp(C.stripe, .42 * C.sa * f * ss(.52, .1, ax + w2 * .1) * ss(NY + .02, NY + .4, y)); }
    /* 背线：头顶宽而散，后颈最细，背中间宽一点，到尾巴根收成一个尖。边上毛茸茸的，不能像贴上去的胶布 */
    o.lerp(C.stripe, .62 * C.sa * ss(1, .25, Math.hypot(x / .85, (z - 1.95) / 1.15) + w2 * .25) * ss(3.2, 3.7, y));
    { const hw = .15 + .1 * Math.exp(-(((z + 1) / 1.4) ** 2)) - .12 * ss(-2.4, -3.3, z), on = z < -1.6 ? ss(TY + .1, TY + .6, y) : ss(2.7, 3.3, y); o.lerp(C.stripe, Math.min(1, ss(hw + .15, hw - .07, ax + w * .05 + w2 * .07) * on * ss(2.7, 1.6, z) * .95 * C.sa)); }
    const BR = .8 * ss(2.4, 3, z) * ss(lerp(.2, .62, ss(NY, NY + .6, y)), lerp(.06, .2, ss(NY, NY + .6, y)), ax + w2 * .05) * ss(NY - .02, NY + .14, y); /* 鼻梁：真三线的棕色顺着鼻梁一路收窄到鼻头，两边才是白的。鼻梁也是白的话，眼睛、鼻子各飘各的，脸就平了 */
    // 身侧三道拱
    { const zz = z + w * .3 + (y - 2) * .16 /* 拱往后斜一点，毛是往后倒的 */, c = CUSP(zz), yb = whiteTop(zz), h = y + w * .2 + w2 * .16 - yb, side = ss(1, 1.75, ax), body = ss(1.95, 1.2, z);
      o.lerp(C.buff, .5 * C.arc * Math.exp(-(((h - .1) / .3) ** 2)) * side); o.lerp(C.stripe, C.arc * (.22 + .74 * (1 - c) ** 1.1) * Math.exp(-(((h - .5) / .44) ** 2)) * side * body * ss(-3.3, -2.6, z)); { const f = ss(1.3, 2.3, z); o.lerp(C.buff, .5 * f * Math.exp(-(((h - .35) / .42) ** 2))); o.lerp(C.belly, ss(lerp(.2, .5, f), lerp(-.26, -.34, f), h) * (1 - BR)); } } /* 脸上的白是慢慢化开的，从嘴边扫到眼睛底下；身侧的才是清楚的边 */
    { const d = Math.hypot((ax - .34) / .62, (y - NY + .3) / .66, (z - 3.75) / 1) + w2 * .12; o.lerp(C.belly, .92 * ss(1.2, .5, d) * (1 - BR)); } // 鼻子两边那两瓣白；正中间的深色一直连到鼻头，脸才显得窄、有轮廓
    { const q = eL(ax, y, z); o.lerp(C.buff, .3 * ss(.75, .1, Math.hypot(q.x * .7 + .1, q.y - .5, q.z)));  } /* 眼睛上面一点点浅色，淡到看不出形状：再白就成了一对八字眉。眼眶那圈深色在着色器里（rimc）：睁眼时才有，闭上眼那里就是脸 */
    o.lerp(C.buff, .4 * C.arc * ss(1, .3, Math.hypot((ax - 1.75) / .5, (y - 3.55) / .55, (z - .7) / .6))); // 耳朵后面那撮浅毛
    if (z < -2.2) { o.lerp(C.belly, .92 * ss(.95, .4, Math.hypot(x * .95, y - TY + .28)) * ss(-2.4, -2.9, z)); o.multiplyScalar(1 - .2 * Math.exp(-((ax / .12) ** 2)) * ss(-2.7, -3, z) * ss(TY + .1, TY - .25, y) * ss(.5, 1, y)); } // 尾巴底下一小片白，缝里暗一点
    o.multiplyScalar(1 - .2 * ss(1.0, .3, Math.hypot(x / 1.2, (y - MT + .72) / .42, (z - 2.75) / .8))); // 下巴底下暗一点，头和胸口才分得开
    if (C.patch) o.lerp(C.spot, C.patch(x, y, z) * ss(1.2, 1.7, y));
    if (E1) { const q = E1.r, n = inEar(x, nx, ny, nz), on = ss(-1, -.72, E1.y); /* 耳背：短短的深色绒毛，边上一圈浅；里面是带点灰的肉色，越往里越深，边上有一层细白毛 */ o.lerp(C.ear, on * (.55 + .45 * ss(-.6, .4, E1.y))); o.lerp(C.side, .5 * on * ss(.72, .98, q) * (1 - n)); c1.copy(K.pink).lerp(C.ear, .28).lerp(C.belly, .22).multiplyScalar(1 - .42 * ss(.8, .05, Math.hypot(q, 0) - .25 * ss(0, -.8, E1.y))); o.lerp(c1, n * ss(-1.02, -.9, E1.y)); o.lerp(C.belly, .34 * n * on * ss(.6, .95, q)); }
    { const q = tailD(x, y, z); if (q < .5) o.lerp(C.belly, ss(.44, .26, q)); } return o;
  }
  const FL = .52; // 毛整体多长。短而顺，看得见身子的轮廓；毛一长，轮廓全糊掉，就是一颗炸毛的球
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ax = Math.abs(x), nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i), er = earD(ax, y, z), E1 = onEar(ax, y, z), eye = z > 1.6 ? eyeD(ax, y, z) : 9, L = limbAt(x, y, z);
    let len = lerp(.54, .33, headW(y, z)); /* 短而密，像毛绒玩具；长毛一条条的，反而显老 */ len = lerp(len, .4, ss(1.5, .8, Math.hypot((ax - 1.6) / 1.1, (y - 1.7) / .9, (z - 1.7) / 1.2))) /* 腮后面那一圈蓬一点，头和身子之间才不是硬硬的一道 */; len = lerp(len, .13, ss(2.7, 3.45, z) * (1 - ss(.8, 1.4, ax))); len *= lerp(1, .86, ss(1.4, .5, y));
    len = lerp(len, Math.min(len, .26), 1 - ss(1.1, 1.7, er)); // 耳朵周围一圈也收短，不然耳根会炸毛
    if (E1) len = lerp(.11, E1.r > .62 ? .09 : .02, inEar(x, nx, ny, nz));
    if (eye < 1.25) len = lerp(len, Math.min(len, .09), ss(1.25, .85, eye)) * ss(.5, .65, eye); // 眼睛一圈的毛收短：毛太长会搭到眼珠上，边缘像被啃过
    if (z > 3.1) { const d = seam(x, y), nb = Math.hypot(ax * .8, y - NY - .02); len = lerp(len, .12, ss(.85, .5, Math.hypot(ax * .85, Math.max(MT - y, 0, y - NY + .3)))); { const c = ss(.08, .24, ax); len *= lerp(ss(lerp(.014, -.008, c), lerp(.09, .06, c), d) /* 嘴角让毛盖住一点：露多了，斜着看是两个小黑点，像沾了脏东西；全盖住，正面只剩中间一个“^”，又成了撇嘴 */, ss(.0, .045, d), ss(MT - .02, MT + .06, y)); } if (nb < .36) len = Math.min(len, lerp(.06, .12, ss(.17, .36, nb))); } // 嘴边是一层贴着肉的短绒，越靠近嘴缝和鼻子越短
    if (L) len = L.f ? lerp(.44, .25, ss(.4, 1.6, L.t)) : lerp(.5, .28, ss(.6, 1.7, L.t)), len *= lerp(1, .3, ss(1.72, 1.98, L.t)); // 胳膊腿也是毛茸茸的：毛太短就成了一根白塑料管。到手腕收短：那一头塞在爪子里，长毛会从爪子上面翻出来打结
    else { const q = tailD(x, y, z); if (q < .9) len = q < .34 ? .16 : len * ss(.05, .8, q); }
    tint(c0, x, y, z, nx, ny, nz, COATS.caramel); cc.setXYZ(i, c0.r, c0.g, c0.b); ff.setX(i, L ? len * .85 : Math.min(len, .12 + Math.max(0, len - .12) * FL)); /* 本来就短的（嘴边、眼眶、耳朵）不再剪：再短就没有毛了，鼻子周围会秃一圈 */ /* 腿上的毛留长一点：剪短了，捧东西时是两根光溜溜的白管子 */
    // 往哪边倒：从鼻尖往后，屁股上往下；腿上顺着腿往爪子；耳朵上从根往尖
    let fx = x * .25, fy = -.42, fz = -1; if (L) { fx = 0; fy = -1; fz = L.f ? -.15 : -.3; } else if (E1) { fx = Math.sign(x) * .35; fy = 1; fz = -.2; } else if (z < -2.2) { const q = ss(-2.2, -3, z); fx = lerp(fx, x * .75, q); fy = lerp(fy, -.8, q); } else if (z > 2.2) { const k = ss(2.2, 2.8, z); fx = lerp(fx, x * .7, k); fy = lerp(fy, (y - 2.4) * .5, k); const q = z > 3.1 ? ss(.8, .5, Math.hypot(ax * .85, y - MT)) : 0; if (q > 0) { fx = lerp(fx, Math.sign(x) * (.25 + ax), q); fy = lerp(fy, y > lobe(Math.min(ax, MW)) ? (y - MT - .1) * .5 : -.8, q); } }
    const d = fx * nx + fy * ny + fz * nz; fx -= nx * d; fy -= ny * d; fz -= nz * d; const l = Math.hypot(fx, fy, fz) || 1; comb[i * 3] = fx / l; comb[i * 3 + 1] = fy / l; comb[i * 3 + 2] = fz / l;
  }
  geo.setAttribute('comb', new T.BufferAttribute(comb, 3)); const bindGeo = (G, fn) => { const a = skinAttr(G.attributes.position.array, G.attributes.position.count, fn); G.setAttribute('bI', new T.BufferAttribute(a[0], 4)); G.setAttribute('bW', new T.BufferAttribute(a[1], 4)); return G; }; bindGeo(geo, weigh);

  const lift = { value: .05, self: 1 }; // 夜里给它自己提一点亮：再黑的角落也要先看见它
  const g = new T.Group(), inner = new T.Group(); g.add(inner); inner.scale.setScalar(SC); const skin = [], extra = [];
  /* 眼皮。眼窝里的皮平时是凹的；眼皮盖到哪，哪里的皮就翻出来罩在眼珠外面，毛也跟着长过来。uLd 是上下眼皮的边各转到了哪；全闭时眼珠收走，皮再落平一点 */
  const eC = eyeF.C, mC = mS.C, lin = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`, g3 = v => `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`, BLUSH = eM(V3(.1, -.95, -.25));
  /* 着色器里的同一套：lb 上唇，mg 缝有多宽，mk 缝开了没有，mq 脸上“上唇往下 t”那个点现在在哪 */
  const MGL = `float lb(float x){return ${MT.toFixed(3)}-${LA}*sin(min(1.,abs(x)/${MW})*${(Math.PI * LP).toFixed(4)});}float mg(float x){return ${MG}*pow(max(0.,1.-x*x/${(MW * MW).toFixed(5)}),.9);}float mk(float g){return smoothstep(.04,.3,g);}
  float sm(vec2 p){float a=abs(p.x),c=min(a,${MW}),k=${LA}*cos(c/${MW}*${(Math.PI * LP).toFixed(4)})*${(Math.PI * LP / MW).toFixed(4)};return min(length(vec2(a-c,(p.y-lb(c))/sqrt(1.+k*k))),length(vec2(a,max(0.,max(p.y-${NB0},${MT.toFixed(3)}-p.y)))));}
  float pf(vec2 p){return mix(1.,.3,smoothstep(${(MT+.08).toFixed(3)},${(MT+.3).toFixed(3)},p.y));} // 人中上半截淡下去：真的只是两边毛分开的一条缝，画实了就是一根黑线吊着嘴
  bool hole(vec3 p,float g){if(p.z<3.2||abs(p.x)>${MW})return false;float t=lb(p.x)-p.y;return t>0.&&t<mg(p.x)*mk(g);}\n`;
  const EYG = MGL + `uniform float uBk,uSk,uBl;uniform vec4 uLd;uniform vec2 uLo;
  const vec3 eC=${g3(EF.C)},eU=${g3(EF.U)},eV=${g3(EF.V)},eW=${g3(EF.W)};
  vec3 eD(vec3 v,float s){vec3 p=eU*v.x+eV*v.y+eW*v.z;p.x*=s;return p;} // 眼睛的坐标 → 建模坐标（方向）；s 是哪一侧
  vec3 eL(vec3 p){vec3 d=vec3(abs(p.x),p.yz)-eC;return vec3(dot(d,eU),dot(d,eV),dot(d,eW));}
  vec3 eO(vec3 q,float s){vec3 c=eC;c.x*=s;return c+eD(q,s);}
  float el(vec3 p){if(p.z<1.5)return 9.;vec3 q=eL(p);q.y/=${YS};return length(q)/${ES.toFixed(3)};}
  float ef(vec2 p){float u=p.x,v=p.y;return ${eC[0]}${eC[1]}*u${eC[2]}*v${eC[3]}*u*u${eC[4]}*u*v${eC[5]}*v*v${eC[6]}*u*u*u${eC[7]}*u*u*v${eC[8]}*u*v*v${eC[9]}*v*v*v;}
  float lm(vec3 p){vec3 q=eL(p);q=normalize(vec3(q.x,q.y/${YS},abs(q.z)+.08));return max(smoothstep(-.02,.14,(q.y+.34*q.x)*uLd.x+q.z*uLd.y-uLo.x) /* 上眼皮靠耳朵那头先垂下来：平着落，从正面看就是眉头往下压，犯困成了生气 */,smoothstep(-.02,.14,q.y*uLd.z+q.z*uLd.w-uLo.y));}
  float ew(vec3 p){float w=smoothstep(.66,.54,el(p));return w>0.?w*max(uBk,lm(p)):0.;}
  float cw(vec3 p){return uBk*smoothstep(1.16,.7,el(p));} // 闭上以后，眼窝和它外面一圈一起落到脸的高度，不留坑也不鼓包
  vec3 ey(vec3 p){if(el(p)>1.2)return p;vec3 q=eL(p),d=q/${ES.toFixed(3)};d.y/=${YS};vec2 g=q.xy*1.06;float a=${ES.toFixed(3)}*sqrt(max(.006,.262-dot(d.xy,d.xy)*.98))+(${EIN.toFixed(3)})-uSk,b=ef(g),h=clamp(.5+(a-b)*8.,0.,1.);vec3 r=mix(q,vec3(g,mix(b,a,h)+h*(1.-h)*.0625),ew(p)); /* 眼皮：贴着眼珠，但四周不低于脸。只贴眼珠的话，边上凹进去一圈，眨到一半就是脸上凸着一颗毛球 */float k=cw(p);if(k>0.){vec2 f=q.xy*(1.+.06*smoothstep(.66,.54,length(d)));r=mix(r,vec3(f,ef(f)),k);}return eO(r,p.x<0.?-1.:1.);}
  vec3 rimc(vec3 c,vec3 p,float ec){float lo=p.z>1.5?smoothstep(.06,-.2,eL(p).y):0.; /* 眼圈上深下浅：下眼角外侧也描黑，眼睛就往下耷拉，像在委屈 */c*=1.-(1.-.75*lo)*vec3(.74,.8,.82)*(1.-.32*smoothstep(.35,.8,dot(c,vec3(.33))))*(1.-uBk)*smoothstep(.7,.58,el(p))*(1.-ec)*(1.-.85*(p.z>1.5?lm(p):0.));return mix(c,${lin(K.liner)},smoothstep(.66,.55,el(p))*(1.-ec)*(1.-.55*lo));} // 眼眶的深色：睁眼时才有
  vec3 blush(vec3 c,vec3 p){return mix(c,vec3(.93,.4,.34),uBl*smoothstep(.22,.6,dot(c,vec3(.33)))*smoothstep(.8,.1,length((vec3(abs(p.x),p.yz)-${g3(BLUSH)})*vec3(1.,1.4,.8))));} // 腮红：平时淡淡一点，高兴时更红。只染浅色的毛：灰毛上抹粉色，看着像脏了一块
  vec3 de(vec3 p,vec3 n){vec3 a=df(ey(p)),t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);return normalize(cross(df(ey(p+t*.03))-a,df(ey(p+b*.03))-a));}\n`;
  // 底下一层皮，颜色压暗：万一毛丝之间漏出缝，看到的是毛根的深色
  const hide = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .2 });
  hide.onBeforeCompile = s => {
    s.uniforms.uLift = lift; s.uniforms.uSelf = SELFK; s.uniforms.uLiC = LIFTC; Object.assign(s.uniforms, U);
    s.vertexShader = DF + EYG + 'attribute vec4 bI,bW;attribute float fur;varying float vF;varying vec3 vR;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'bind(bI,bW);vec3 objectNormal=bn(de(position,normal),position);').replace('#include <begin_vertex>', `float ec=ew(position);vColor=blush(rimc(vColor,position,ec),position)*(1.-.2*min(1.,.7*ckw(position)));vF=max(fur,.22*max(ec,cw(position)));vR=position;vec3 transformed=df(ey(position));transformed.y=max(transformed.y,uGd);`);
    softShade(s);
    s.fragmentShader = MGL + 'uniform float uLift,uGr,uSelf;uniform vec3 uLiC;varying float vF;varying vec3 vR;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nif(hole(vR,uGr))discard;diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.65,.57)+.2*dot(vColor,vec3(.33)),smoothstep(.1,.34,vF)); /* 皮比毛暗一点，毛才像盖在上面；皮要是更亮，短毛就成了一粒粒深色的碎点 */if(vR.z>3.2){float d=sm(vR.xy),tt=lb(vR.x)-vR.y;diffuseColor.rgb*=1.-vec3(.16,.25,.27)*pf(vR.xy)*exp(-d*d*55.);diffuseColor.rgb=mix(diffuseColor.rgb,${lin(col('#dba294'))},min(1.,uGr*1.6)*.7*smoothstep(-.04,.03,tt)*smoothstep(.09,.0,tt-mg(vR.x)*mk(uGr))*smoothstep(.8,.5,abs(vR.x)));diffuseColor.rgb*=1.-.16*min(1.,uGr*1.6)*smoothstep(-.02,.05,tt)*smoothstep(.45,.2,tt)*smoothstep(1.,.6,abs(vR.x))*(.6+.4*sin(vR.x*170.+vR.y*60.));float w=max(.02*(1.-.6*smoothstep(.55,1.,abs(vR.x)/${MW})),fwidth(d)*.55);float a=1.-smoothstep(w*.6,w*1.6,d);diffuseColor.rgb=mix(diffuseColor.rgb,${lin(col('#e8a79a'))},.6*exp(-d*d*330.));diffuseColor.rgb=mix(diffuseColor.rgb,${lin(col('#75443c'))},a*pf(vR.xy)*mix(.7*(1.-.45*smoothstep(.05,.2,abs(vR.x))),.92,min(1.,uGr*4.)));}`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    reflectedLight.directDiffuse*=uSelf; /* 皮和毛要一起压暗。以前只压了耳朵周围，别处的皮比毛亮，毛一短就看到一粒粒碎点，耳根还有一块圆斑 */
    {float e=1.-smoothstep(.85,1.1,length((vec3(abs(vR.x),vR.yz)-vec3(${AX},${AY},${AZ}))/vec3(${(.95 * AS).toFixed(3)},${(1.02 * AS).toFixed(3)},.72)));if(e>0.){float b=max(0.,-dot(geometry.normal,directionalLights[0].direction)),h=1.;
    #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
    h=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias-.004,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
    #endif
    reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(1.,.56,.47)*b*h*e*.26;}}
    #endif`) /* 耳朵薄，太阳在后面时透出一片红：影子往前让一点，不然它会被自己那半毫米厚的背面挡住 */.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb+=diffuseColor.rgb*uLift*uLiC*(.55+.45*normalize(normal).y);gl_FragColor.a=.5;');
  }; hide.customProgramCacheKey = () => 'hamhide'; hide.shadowSide = T.FrontSide; // 默认用背光面投影子，肚子离地太近会漏一圈光，在硬地板上看着像浮着；改用受光面，影子就贴着脚
  { const q = new T.Mesh(geo, hide); q.frustumCulled = false; q.receiveShadow = q.castShadow = true; inner.add(q); skin.push(q); }
  /* 野生色的毛一根上有好几段颜色：根部石板灰，中间一段浅黄，尖上发黑；有的整根都是黑的。远看是一层雾蒙蒙的灰褐，近看是“胡椒盐”。
     只染深色的地方，白肚子不染；uAg 是这只的花色有多“野” */
  const AGOUTI = `{float dk=uAg*smoothstep(.5,.13,dot(vC,vec3(.3,.55,.15))),a=fract(vS.y*13.7),b=smoothstep(.42,.6,t)*smoothstep(.96,.8,t);diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.84,.92),dk*smoothstep(.55,.1,t));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.72,1.63,1.46)+vec3(.017,.014,.01),dk*b*step(.3,a)*.8);diffuseColor.rgb*=1.-dk*(.62*smoothstep(.8,.97,t)*step(a,.72)+.5*step(a,.13));}`;
  // 毛丝。闭眼时眼窝里也要有毛盖过来，所以那里照样种，只是平时长度是 0
  let coatHair; { const q = coatHair = strands(geo, { n: LITE ? 54000 : 96000, /* 毛粗了，根数就能少些，省下来的给流畅度 */ w: LITE ? .046 : .036, /* 毛要细、要密：粗的一根根看得清，就成了刷子。但毛剪短以后盖住的地方少了，太细会露出一片片皮 */ /* 手机上也别省这里：玩家一直盯着它看。少于五万根会露出皮，白毛一根根浮着，像秃了 */ mine: true, clump: .16, gather: .2, up: .5, lie: .86, bone: weigh, paint: AGOUTI, pre: DF + EYG + 'attribute vec4 iBI,iBW;float gL=0.;vec3 fd(vec3 p){return df(p);}vec3 nd(vec3 p,vec3 n){vec3 r,fq=flp(gR);gL=1.6*smoothstep(.2,.5,length(uB['+ID.head*3+'].yz)/* 头往旁边扭、歪了多少；只是低头不算，不然洗脸时肩膀会炸毛 */)*smoothstep(.97,.76,abs(determinant(mat3(gM))))*smoothstep(-1.,-.2,gR.z)*smoothstep(3.,2.,gR.z)*smoothstep(3.4,2.4,gR.y); /* 头扭到一边去舔身子、挠痒，脖子那片皮是斜着拉开的，毛不抬起来就全埋在皮里，秃一大片 */if(uCk.x+uCk.y>.3||dot(fq,fq)>.003){gH=0.;r=dn(p,n);gH=1.;}else r=normalize(df(p+n*.15)-df(p));return bn(r,gR);}\n\n', nrm: 'nd(ro,nI)', uniforms: U, lift, flow: U.uFl, root: `bind(iBI,iBW);gR=iP;gH=1.;float kill=0.;wk=1.+1.1*ckw(iP)+.8*min(1.,length(flp(iP))*1.6); /* 松皮被胳膊顶开的地方也一样。腮帮子撑大时皮被拉开好几倍，毛跟着变粗才盖得住，不然是一道道秃的 */{float a=uPt.w*smoothstep(1.9,.35,distance(iP,uPt.xyz)),b=uPl.w*smoothstep(2.2,.4,distance(iP,uPl.xyz));a=max(a,b*.85);fu*=1.-.55*a;uf=mix(uf,.3,a);} /* 手指压过的毛先倒下去，uPl 是慢半拍跟在后面的那一点，过了它才弹起来 */float ec=ew(iP),ck=max(ec,cw(iP));fu=mix(fu,mix(.09,.2,uBk)*(.62+.5*iR.y),ck);kI*=1.-ec;hc=blush(rimc(hc,iP,ec),iP);ro=ey(ro);if(iP.z>3.2)hc*=mix(vec3(.95,.86,.82),vec3(1.),1.-pf(iP.xy)*(1.-smoothstep(.03,.15,sm(iP.xy))));if(iP.z>3.2&&length(vec2(iP.x/.135,(iP.y-${(NY - .01).toFixed(3)})/.1))<1.)kill=1.; /* 鼻头底下不长毛：会从鼻孔里钻出来，变成两个白洞 */if(uGr>.02&&iP.z>3.){float t=lb(iP.x)-iP.y,g=mg(iP.x)*mk(uGr),ax=abs(iP.x);if(t>-.02&&(ax<${MW}&&t<g+.03||t<${(MG+.03).toFixed(2)}&&ax<.36&&iR.y<uGr*2.))kill=1.;} /* 张嘴时，缝里和嘴角的毛整根不画：那里的皮被拉开好几倍，留着会拉成白线、散成碎点 */
        /* 眼皮边是光的：贴着眼睛的一圈毛又短又朝外长。照原来的方向长，鼻子那侧的毛会往后戳到眼珠上，眼圈成了一排锯齿 */{float er=el(iP),k=smoothstep(1.,.66,er)*(1.-ck);if(k>0.){vec3 q=eL(iP),o=eD(vec3(q.xy,0.),iP.x<0.?-1.:1.);o-=iN*dot(o,iN);fu*=1.-.7*smoothstep(.72,.58,er)*k;wk*=1.+.35*k;mI=normalize(mix(mI,normalize(o),.9*k));}}/* 眼窝是凹的，毛原本朝里长。眯着时贴着眼皮往下倒；全闭时和周围脸上的毛一个方向、一样长 */ if(ck>.01){float es=iP.x<0.?-1.:1.;vec3 q=eL(ro),en=eD(normalize(q+vec3(0.,0.,.2)),es),et=eD(vec3(.25,-1.,0.),es);vec2 f=q.xy;float f0=ef(f);en=normalize(mix(en,eD(normalize(vec3(f0-ef(f+vec2(.02,0.)),f0-ef(f+vec2(0.,.02)),.02)),es),uBk));et=mix(et,vec3(iP.x*.7,(iP.y-2.4)*.5,-.9),uBk);nI=normalize(mix(iN,en,ck));uf=mix(uf,.8,ck*(1.-uBk));mI=normalize(mix(iM,normalize(et-en*dot(et,en)),ck));}`, floor: 'transformed+=nn*fu*min(1.,.7*ckw(gR))*(.5*ht+.1);transformed.y=max(transformed.y,uGd+ht*.02);if(kill>.5)transformed=vec3(0.,1e5,0.);', dens: (x, y, z, f) => z > 1.6 && eyeD(Math.abs(x), y, z) < .66 ? 1.3 : f < .02 ? 0 : z < LZ + 4 ? 1.7 : z > .6 && z < 3 && y > .9 && y < 3 && Math.abs(x) > .8 ? 2 : z > 3.2 && Math.abs(x) < .85 ? 3.2 : z > .8 || y < .4 ? 1.6 : 1.1 }); inner.add(q); skin.push(q); }
  // 影子用同样的变形，外加一圈毛的厚度
  const dep = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dep.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = DF + 'attribute vec4 bI,bW;attribute float fur;\n' + s.vertexShader.replace('#include <begin_vertex>', 'bind(bI,bW);vec3 transformed=df(position+normal*fur*.4);'); }; dep.customProgramCacheKey = () => 'hamdep'; skin[0].customDepthMaterial = dep;

  // ---------- 眼睛、嘴、胡须：直接摆在脸上，跟着一起变形 ----------
  const by = (...l) => () => l.map(([n, w]) => [ID[n], w]), face = (geo, m, key, blink, w = by(['head', 1])) => { bindGeo(geo, w); const q = new T.Mesh(geo, soften(m, key, blink || 'df0(position)', key === 'eye' || key === 'glint' ? EYG + 'uniform vec2 uGz;uniform vec3 uGt[2];vec3 gz(vec3 p){float s=p.x<0.?-1.:1.;vec3 c=eC+eW*('+EIN+'),k=vec3(1.,'+YS+',1.);c.x*=s;vec3 q=p-c;q.x*=s;q=vec3(dot(q,eU),dot(q,eV),dot(q,eW));vec3 t=normalize((s<0.?uGt[0]:uGt[1])+vec3(uGz.x*s,uGz.y,0.)*2.5),X=normalize(cross(vec3(0.,1.,0.),t));q=q.x*X+q.y*cross(t,X)+q.z*t;return c+normalize(eD(q,s)/k)*'+(.5365*ES).toFixed(4)+'*k-(.3*lm(p)+uSk)*eD(vec3(0.,0.,1.),s);} /* 高光贴着眼珠的表面滑，不是浮在外面的小珠子：侧面看会凸出一块白 */\n' : blink ? 'uniform float uNo,uTo;uniform vec2 uGz;\n' : '')); q.frustumCulled = false; inner.add(q); extra.push(q); return q; };
  const merge = l => { const P = [], N = [], I = []; let o = 0; for (const q of l) { P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.index.count; i++) I.push(q.index.getX(i) + o); o += q.attributes.position.count; } const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); r.setIndex(I); return r; };
  const sph = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 28, 20).scale(sx, sy, sz).translate(x, y, z), tube = (pts, r, n = 14, tip = 1, both) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), G = new T.TubeGeometry(c, n, r, 5), P = G.attributes.position, v = new T.Vector3(); if (tip < 1) for (let i = 0; i < P.count; i++) { const t = (i / 6 | 0) / n; c.getPointAt(t, v); const k = both ? lerp(tip, 1, Math.min(1, Math.sin(Math.PI * t) * 1.6) ** .7) : lerp(1, tip, t); P.setXYZ(i, lerp(v.x, P.getX(i), k), lerp(v.y, P.getY(i), k), lerp(v.z, P.getZ(i), k)); } return G; }; // tip：梢比根细多少
  const EYR = { value: 1 }; /* 眼珠照出来的屋子去掉大半颜色、压住亮度：旁边的红毛巾照进去，整只眼睛会发红 */
  const ball = face(merge([-1, 1].map(s => sph(.53 * ES, s * (EF.C.x + EF.W.x * EIN), EF.C.y + EF.W.y * EIN, EF.C.z + EF.W.z * EIN, 1, YS, 1))), new T.MeshStandardMaterial({ color: col('#0e080a'), roughness: .05, envMapIntensity: 1.5 }), 'eye', 'df0(position-(.3*lm(position)+uSk)*eD(vec3(0.,0.,1.),position.x<0.?-1.:1.))' /* 眼皮盖到哪，哪里的眼珠就往里收，不会从眼皮上面冒出来 */); ball.castShadow = false;
  { const m = ball.material, old = m.onBeforeCompile; m.onBeforeCompile = (q, r) => { old(q, r); q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 n=normalize(vNormal);totalEmissiveRadiance+=vec3(.075,.03,.014)*smoothstep(0.,-.8,n.y)*smoothstep(.1,.55,n.z);}').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{vec3 e=reflectedLight.indirectSpecular;float l=dot(e,vec3(.3,.5,.2));reflectedLight.indirectSpecular=mix(vec3(l)*vec3(.92,1.,1.1),e,.3)*(.32/(.32+l))*uEyR;reflectedLight.directDiffuse*=.35;}').replace('void main() {', 'uniform float uEyR;\nvoid main() {'); q.uniforms.uEyR = EYR; }; } // 眼珠下半圈透一点暖棕，黑豆子才有深度
  const glint = face(merge([-1, 1].flatMap(s => [[.145, 0, 0], [.062, s * .15, -.38]].map(([r, u, v]) => { const p = eM(V3(u, v, Math.sqrt(.53 ** 2 - u * u - v * v)).multiplyScalar(ES).setZ(Math.sqrt(.53 ** 2 - u * u - v * v) * ES + EIN), s); return sph(r * ES * .85, p.x, p.y, p.z); }))), new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.65, 1.55) }), 'glint', 'df0(gz(position))');
  /* 高光跟着镜头走，两只眼睛都亮在同一侧（左上）。以前是钉死在眼珠上、左右对称的：正面看，两点光一左一右往外分，就成了两眼各看一边的呆相 */
  const gA = V3(), gB = V3(), gC = V3(), gX = V3(), gY = V3(), EB = [-1, 1].map(s => [V3(0, 0, 0), EF.U, EF.V, EF.W].map((a, i) => { const p = EF.C.clone(); if (i) p.addScaledVector(a, .4); p.x *= s; return p; }));
  glint.onBeforeRender = (r, sc, cam) => { const e = cam.matrixWorld.elements; gX.set(e[0], e[1], e[2]); gY.set(e[4], e[5], e[6]); EB.forEach((B, i) => { const v = U.uGt.value[i]; at(gA, 'head', B[0].x, B[0].y, B[0].z); gB.set(e[12], e[13], e[14]).sub(gA).normalize().addScaledVector(gX, -.36).addScaledVector(gY, .46).normalize(); const d = [1, 2, 3].map(j => at(gC, 'head', B[j].x, B[j].y, B[j].z).sub(gA).normalize().dot(gB)), m = Math.min(1, .74 / (Math.hypot(d[0], d[1]) || 1)); v.set(d[0] * m, clamp(d[1] * m, -.3, .62), 0); v.z = Math.sqrt(Math.max(.2, 1 - v.x * v.x - v.y * v.y)); }); };
  // 闭眼：眼窝的凹面翻成凸面，皮毛自己盖过来（见 ey），再留一道缝。睡觉、眨眼是往下弯的；高兴是往上拱的“∩”
  const lash = (f, r) => face(merge([-1, 1].map(s => tube([-1, -.7, -.35, 0, .35, .7, 1].map(a => { const u = Math.sin(a) * .54 * ES, v = f(a) * ES, w = eyeF(u, v), n = V3(w - eyeF(u + .02, v), w - eyeF(u, v + .02), .02).normalize().multiplyScalar(.075); return eM(V3(u, v, w).add(n), s).toArray(); }), r, 26, .3, 1))), new T.MeshStandardMaterial({ color: col('#3d2119'), roughness: .9 }), 'slit');
  const slit = lash(a => .02 - Math.cos(a * 1.45) * .24, .044), arch = lash(a => -.16 + Math.cos(a * 1.4) * .36, .052);
  const sz = (x, y) => { let b = 0, bd = 9; for (let i = 0; i < pos.count; i++) if (pos.getZ(i) > 2.4) { const d = Math.hypot(pos.getX(i) - x, pos.getY(i) - y); if (d < bd) { bd = d; b = pos.getZ(i); } } return b; }, on = (x, y, o = .02) => [x, y, sz(x, y) + o]; // 贴在脸的表面上
  /* 鼻子：上宽下窄的小心形，两个逗号形的鼻孔朝外下方开。以前是一颗光滑的粉色软糖，没有鼻孔，一近看就像塑料 */
  const nz0 = sz(0, NY), nq = [-1, 1], NK = '#dfaeac', nose = mesh([E([0, NY + .045, nz0 - .03], [.225, .125, .17], NK), ...nq.map(s => E([s * .095, NY + .005, nz0 + .015], [.13, .12, .125], NK, { k: .09 })), E([0, NY - .09, nz0 + .03], [.095, .12, .115], NK, { k: .11 }),
    ...nq.flatMap(s => [E([s * .092, NY - .05, nz0 + .155], [.036, .026, .06], NK, { sub: 1, k: .03, rot: [0, 0, s * .7] }), C([s * .11, NY - .04, nz0 + .14], [s * .2, NY + .012, nz0 + .085], .014, .004, NK, { sub: 1, k: .03 }), E([s * .094, NY - .049, nz0 + .15], [.05, .04, .06] /* 坑别挖太深：会挖穿鼻头，露出后面的白毛 */, '#3a1012', { sub: 1, paint: 1, k: .05, rot: [0, 0, s * .7] }), C([s * .11, NY - .04, nz0 + .12], [s * .19, NY + .008, nz0 + .08], .026, .012, '#93423f', { sub: 1, paint: 1, k: .06 })])], { s: .024 /* 鼻头小，手机上也不省：格子一粗，鼻孔里会冒出几粒亮点 */, k: .08 });
  nose.translate(0, -NY, -nz0 + .02).scale(.64, .7, .56).translate(0, NY, nz0 - .006);
  face(nose, solid({ vertexColors: true, roughness: .42, envMapIntensity: .9 }, 'hgt=vn(vO*70.)*.0007;rgh=vn(vO*40.)*.1;K*=mix(vec3(.86,.68,.68),vec3(1.),smoothstep(' + (nz0 - .03).toFixed(3) + ',' + (nz0 + .09).toFixed(3) + ',vO.z))*mix(vec3(.5,.36,.36),vec3(1.),smoothstep(.6,1.2,length(vec2((abs(vO.x)-.059)/.028,(vO.y-' + (NY - .034).toFixed(3) + ')/.022))));' /* 鼻孔直接涂深：鼻头缩小以后，坑浅得照得进光，不涂就是两个白洞 */), 'nose', 'df0(vec3(position.x*(1.+uNo*2.2),position.y+uNo,position.z))', by(['muz', 1]));
  const EYW = { value: [V3(), V3()] }; const wm = new T.MeshBasicMaterial({ color: 0xfff6e4, transparent: true, opacity: .36, fog: false });
  /* 胡须：细、多、长短不一，从嘴边那块肉上散开长。[根部 x, 根部 y, 梢往外, 梢的高度, 梢往后] */
  face(merge([-1, 1].flatMap(s => [[.5, -.08, 1.5, -1.05, .5], [.43, -.06, 2.2, -.98, .3], [.53, -.02, 2.0, -.8, .9], [.4, .0, 2.9, -.74, .2], [.48, .03, 2.7, -.44, .9], [.38, .06, 3.05, -.24, .1], [.5, .09, 2.5, -.05, 1.0], [.4, .12, 2.85, .2, .4], [.46, .16, 2.1, .45, .8], [.36, .17, 2.2, .65, .2], [.43, .2, 1.5, .7, .5]].map(([x, y, X1, Y1, b], i) => { y += NY - .36; Y1 += NY - .36; const z = sz(x, y), up = .12 + .05 * (i % 3), P = k => [s * lerp(x, X1, k), lerp(y, Y1, k) + up * Math.sin(k * Math.PI * .85), z + .34 * Math.sin(k * 2.2) - b * k * k]; return tube([[s * x, y, z - .03], P(.2), P(.45), P(.72), P(1)], .0075, 22, .12); }))), wm, 'whisk', 0, x => [[ID['whk' + (x > 0 ? 1 : 0)], 1]]).onBeforeRender = () => [-1, 1].forEach((s, i) => at(EYW.value[i], 'head', s * EF.C.x, EF.C.y, EF.C.z));
  { const ob = wm.onBeforeCompile; wm.onBeforeCompile = (q, r) => { ob.call(wm, q, r); const a = 'vec3 transformed=df0(position);'; if (!q.vertexShader.includes(a)) console.warn('whisk'); q.vertexShader = q.vertexShader.replace(a, `${a}{float wz=-(modelViewMatrix*vec4(transformed,1.)).z;transformed+=normalize(dn0(position,normal))*max(0.,wz*1.5/(projectionMatrix[1][1]*900.)/.9-.0085);}`).replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 h=projectionMatrix*vec4(mvPosition.xy,mvPosition.z+.45,1.);gl_Position.z=h.z/h.w*gl_Position.w;} /* 深浅按近一点算：不然会和眼珠、腮毛穿插，断成一截一截的虚线 */').replace('void main() {', 'uniform vec3 uEw[2];varying vec3 vWp,vE0,vE1;\nvoid main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvWp=mvPosition.xyz;vE0=(viewMatrix*vec4(uEw[0],1.)).xyz;vE1=(viewMatrix*vec4(uEw[1],1.)).xyz;'); q.uniforms.uEw = EYW; q.fragmentShader = q.fragmentShader.replace('void main() {', `varying vec3 vWp,vE0,vE1;\nbool onEye(vec3 e){vec3 d=normalize(vWp);return dot(e,d)>length(vWp)-1.2&&length(e-d*dot(e,d))<${(.62 * SC).toFixed(3)};}\nvoid main() {\nif(onEye(vE0)||onEye(vE1))discard; /* 胡须横在黑眼珠前面，眼睛就成了百叶窗：挡到眼睛的那一截不画 */`); }; } // 胡须很细，离远了不到一个像素，会断成虚线：按离镜头的远近，保证至少有一个像素粗
  // 嘴里的东西。uGr 张多大，uYa 打哈欠。aM = (x, 从上唇到下唇走了多少, 往里多深, 管子的角度)
  const MP = MGL + `attribute vec4 aM;float ms(float x,float y){float u=x*x,v=y-${(MT - .15).toFixed(3)};return ${mC[0]}${mC[1]}*u${mC[2]}*v${mC[3]}*u*u${mC[4]}*u*v${mC[5]}*v*v${mC[6]}*u*u*v${mC[7]}*u*v*v${mC[8]}*v*v*v${mC[9]}*u*u*u;}
  vec3 mq(float x,float t,float o){float j=smoothstep(0.,${MG},t),y=lb(x)-t;gM=bo(${ID.muz}.)*(1.-j)+bo(${ID.jaw}.)*j;return df(vec3(x,y,ms(x,y)+o));}\n`;
  const inMouth = (P, N, I, m, key, at) => { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(P.length / 4 * 3), 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('aM', new T.Float32BufferAttribute(P, 4)); G.setIndex(I); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = DF + MP + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=${at};`); }; m.customProgramCacheKey = () => 'mouth' + key; const q = new T.Mesh(G, m); q.frustumCulled = false; inner.add(q); extra.push(q); return q; };
  const quads = (nu, nv) => { const I = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; I.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } return I; };
  // 口腔：一个往里凹的兜，兜口就是那条缝。越往里越暗
  const maw = (() => { const P = [], N = [], K0 = [], nu = 26, nv = 16, a = col('#3a0f19'), b = col('#a8434c'), c = new T.Color(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const x = Math.sin((i / nu - .5) * Math.PI) * MW, v = j / nv, d = Math.sin(Math.PI * v) ** .6 * Math.sqrt(1 - (x / MW) ** 2 * .999); P.push(x, lerp(-.05, 1.05, v), d, 0); N.push(-x * 1.4, (v - .4) * 1.3, 1); c.copy(b).lerp(a, ss(.1, .95, d)); K0.push(c.r, c.g, c.b); }
    const q = inMouth(P, N, quads(nu, nv), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, envMapIntensity: .35, side: T.DoubleSide }), 'maw', 'mq(aM.x,aM.y*mg(aM.x)*mk(uGr),-.015-.8*aM.z)'); q.geometry.setAttribute('color', new T.Float32BufferAttribute(K0, 3)); return q; })();
  // 嘴唇：张开时才翻出来的一圈粉边，上唇跟着“ω”走，下唇跟着下巴走，两头接上。闭着的时候只剩皮上那道沟
  const lowLip = (() => { const P = [], N = [], I = [], nu = 36, nv = 8; for (const u of [0, 1]) { const o = P.length / 4; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i / nu - .5) * Math.PI, w = j / nv * TAU, d = u ? 1 : -1; P.push(Math.sin(a) * MW, u, 0, 0); N.push(Math.sin(a) * Math.cos(w), -d * Math.cos(a) * Math.cos(w), Math.sin(w)); } I.push(...quads(nu, nv).map(q => q + o)); } return inMouth(P, N, I, new T.MeshStandardMaterial({ color: col('#e09a8e'), roughness: .5, envMapIntensity: .5, side: T.DoubleSide }), 'lip', `mq(aM.x,aM.y*mg(aM.x)*mk(uGr),-.006)+normal*vec3(.03,.03,.022)*mk(uGr)*(.35+.65*sqrt(max(0.,1.-aM.x*aM.x*${(1 / MW ** 2).toFixed(4)})))`); })();
  /* 门牙：上下各一对，凿子形。真仓鼠的下门牙比上门牙长得多，平时缩在嘴唇里，打哈欠伸懒腰嘴张到最大才整根露出来。
     牙根都埋在嘴唇后面，看着才像从牙床里长出来 */
  const fang = (x, y, z, dir, len, w, bend) => { const P = [], N = [], I = [], nu = 14, S = [[0, 1], [.25, 1.02], [.5, 1], [.72, .97], [.86, .92], [.95, .8], [1, .52], [1.01, 0]]; S.forEach(([h, k], j) => { for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, c = Math.cos(a), q = Math.sin(a), e = v => Math.sign(v) * Math.abs(v) ** .6; P.push(x + e(c) * w * k, y + dir * len * h, z + e(q) * w * .62 * k - bend * h * h); N.push(c, j > 5 ? dir * 1.5 : 0, q); } }); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setIndex(quads(nu, S.length - 1)); return G; };
  const ivory = () => new T.MeshStandardMaterial({ color: col('#fff1d6'), emissive: col('#c9a878'), emissiveIntensity: .42, roughness: .55, envMapIntensity: .2, side: T.DoubleSide }), LL = MT - MG;
  const teeth = [face(merge([-1, 1].map(s => fang(s * .071, MT + .08, mS(0, MT) - .2, -1, .33, .066, .06))), ivory(), 'teethU', `df0(vec3(position.x,${(MT + .08).toFixed(3)}+(position.y-${(MT + .08).toFixed(3)})*(.55+.4*uYa)-.03*uYa,position.z+.07*uYa))` /* 嘴在脸底下，张一小口时门牙要缩着，不然整根戳在嘴唇外面 */, by(['muz', 1])),
    face(merge([-1, 1].map(s => fang(s * .059, LL + .02, mS(0, LL) - .2, 1, .4, .058, .06))), ivory(), 'teethL', `df0(vec3(position.x,mix(${(MT - MG + .02).toFixed(3)},position.y,.24+.76*uYa),position.z))`, by(['jaw', 1]))];
  const bed = face(sph(1, 0, LL - .01, mS(0, LL) - .5, .27, .1, .36), new T.MeshStandardMaterial({ color: col('#ec8388'), roughness: .5, envMapIntensity: .4 }), 'bed', 'df0(position+vec3(0.,.1,.06)*uYa)', by(['jaw', 1])); // 舌头平躺在下巴里
  const MZ = mS(0, MT - .18), tongue = face((G => { const P = G.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > MT - .18) P.setY(i, P.getY(i) - .035 * Math.exp(-((P.getX(i) / .045) ** 2))); G.computeVertexNormals(); return G; })(sph(1, 0, MT - .18, MZ - .3, .17, .06, .3)), new T.MeshStandardMaterial({ color: col('#ee8f94'), roughness: .42, envMapIntensity: .6 }), 'tongue', `df0(position+vec3(0.,.21-1.9*pow(max(0.,position.z-${(MZ - .3).toFixed(3)}),2.),.33)*uTo)`, by(['muz', .35], ['jaw', .65])); // 中间有一道沟，伸出来时舌尖往下弯；只在喝水、理毛时伸

  // ---------- 爪子 ----------
  /* 真的仓鼠爪子：前脚四根细指头，后脚五根、脚掌细长，指尖有一点点小爪尖。侏儒仓鼠又叫“毛足鼠”：脚背、指头、脚底全长着白毛，只比身上短、比身上薄。
     肉色留在毛底下的皮上（TO、SO 里掺的那点 PK），毛缝里透出来一点就够，不能整块露着，不然就成了一双光脚 */
  const FU = '#edc899', PK = '#eeb2a5', CL = '#e9d3c6', mixC = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString(), TO = mixC(FU, PK, .14), TI = mixC(FU, PK, .32), SO = mixC(FU, PK, .22), small = { n: LITE ? 2600 : 5200, w: LITE ? .03 : .021, clump: .14, gather: .3, fall: [0, -.8, 1] /* 往下多倒一点：毛的旋儿落在脚跟上面、小腿底下，不会在脚跟后面炸成一个绒球 */, len: .23, lift, mine: true };
  const toe = (x, y, z, X1, Z1, r) => [C([x, y, z], [lerp(x, X1, .6), y + .015, lerp(z, Z1, .6)], r, r * .9, TO, { k: .05, fur: .42 }), C([lerp(x, X1, .6), y + .015, lerp(z, Z1, .6)], [X1, y - .035, Z1], r * .9, r * .94, TI, { k: .03, fur: .32 }), C([X1, y - .02, Z1 + r * .5], [X1 * 1.03, y - .065, Z1 + r * 2.1], .026, .008, CL, { k: .015, ck: .03, fur: 0 })];
  const front = mesh([E([0, .13, .0], [.25, .13, .27], SO, { fur: .42 }), ...toe(-.17, .1, .12, -.24, .34, .08), ...toe(-.06, .1, .18, -.08, .43, .084), ...toe(.06, .1, .18, .08, .43, .084), ...toe(.17, .1, .12, .24, .34, .08), E([0, .21, .0], [.2, .1, .24], FU, { k: .08, ck: .1 }), C([0, .24, -.08], [0, .52, -.24], .19, .19, FU, { k: .14, ck: .2 })], { s: LITE ? .06 : .042, k: .1 });
  const hind = mesh([E([0, .12, -.18], [.25, .12, .66], SO, { fur: .5 }), E([0, .12, .22], [.29, .11, .24], SO, { k: .12, fur: .42 }), ...toe(-.24, .1, .12, -.32, .36, .074), ...toe(-.14, .1, .3, -.17, .6, .08), ...toe(0, .1, .34, 0, .66, .082), ...toe(.14, .1, .3, .17, .6, .08), ...toe(.24, .1, .12, .32, .36, .074), E([0, .21, -.18], [.22, .1, .54], FU, { k: .08, ck: .1 }), E([0, .26, -.68], [.2, .22, .2], FU, { k: .12, ck: .16, fur: .7 })], { s: LITE ? .065 : .046, k: .1 });
  const feet = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([s, f]) => { const q = furred(f ? front : hind, small); q.userData = { s, f }; inner.add(q); return q; });

  // ---------- 摔懵时头顶转的小星星 ----------
  const stars = new T.Group(); { const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .2 : .42; sh[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const sg = new T.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 2 }).center(), sm = new T.MeshBasicMaterial({ color: new T.Color(1.1, .62, .08), fog: false }); for (let i = 0; i < 3; i++) stars.add(new T.Mesh(sg, sm)); stars.visible = false; g.add(stars); }
  // ---------- 换花色 ----------
  // 脚和胳膊是另外的模型：皮里那点肉色不变，只把毛的部分从原来的颜色 a 换成 key 指的颜色
  const limbs = [], limb = (o, a, key) => limbs.push({ o, a: col(a), key }), dv = new T.Color(); feet.forEach(q => limb(q, FU, 'paw')); let coat = 'caramel';
  function dye(k) {
    const C = COATS[k] || COATS.caramel; coat = COATS[k] ? k : 'caramel'; U.uAg.value = C.ag; for (let i = 0; i < pos.count; i++) { tint(c0, pos.getX(i), pos.getY(i), pos.getZ(i), nor.getX(i), nor.getY(i), nor.getZ(i), C); cc.setXYZ(i, c0.r, c0.g, c0.b); } cc.needsUpdate = true;
    const A = coatHair.geometry.attributes, p = A.iP.array, n = A.iN.array, c = A.iC.array; for (let i = 0; i < c.length; i += 3) { tint(c0, p[i], p[i + 1], p[i + 2], n[i], n[i + 1], n[i + 2], C); c[i] = c0.r; c[i + 1] = c0.g; c[i + 2] = c0.b; } A.iC.needsUpdate = true;
    const pk = col(PK), seen = new Set();
    for (const { o, a, key } of limbs) o.traverse(m => { const g = m.geometry, q = g && (g.attributes.iC || g.attributes.color); if (!q || seen.has(q)) return; seen.add(q); const c = q.array, c1 = q.src || (q.src = c.slice()), f = !g.attributes.iC && g.attributes.fur, D = [a.r - pk.r, a.g - pk.g, a.b - pk.b], dd = D[0] ** 2 + D[1] ** 2 + D[2] ** 2; for (let i = 0; i < c.length; i += 3) { if (f && f.array[i / 3] < .004) continue; const t = clamp(((c1[i] - pk.r) * D[0] + (c1[i + 1] - pk.g) * D[1] + (c1[i + 2] - pk.b) * D[2]) / dd, 0, 1); dv.setRGB(c1[i], c1[i + 1], c1[i + 2]); c[i] = dv.r + t * (C[key].r - a.r); c[i + 1] = dv.g + t * (C[key].g - a.g); c[i + 2] = dv.b + t * (C[key].b - a.b); } q.needsUpdate = true; });
  }
  dye('caramel');

  // ---------- 弹簧 ----------
  const spr = (x, k, c) => ({ x, v: 0, to(t, dt) { const n = Math.max(1, Math.ceil(dt / .012)), d = dt / n; for (let i = 0; i < n; i++) { this.v += ((t - this.x) * k - this.v * c) * d; this.x += this.v * d; } return this.x; } });
  const s = { sq: spr(1, 260, 13), st: spr(1, 150, 11), me: spr(0, 120, 13), be: spr(0, 90, 11), re: spr(0, 80, 13), ck: spr(0, 200, 12), hp: spr(0, 90, 15), hy: spr(0, 90, 15), lx: spr(0, 170, 10), ly: spr(0, 210, 11), lz: spr(0, 170, 10), ti: spr(0, 90, 15), hr: spr(0, 80, 12), gx: spr(0, 160, 20), gy: spr(0, 160, 20), /* 头换个角度：一下子到位，再停住。小动物转头是一顿一顿的，慢慢摇过去就像摄像头 */ ax: spr(0, 480, 34), ay: spr(0, 480, 34), az: spr(0, 480, 34), pl: spr(0, 210, 21) }, ears = two(() => ({ y: spr(0, 210, 13), b: spr(0, 190, 13) })), lidV = [0, 0, 0, 0];
  let earT = 1, sacT = 1, sac = [0, 0, 0];
  const prev = new T.Vector3(), vel = new T.Vector3(), v0 = new T.Vector3(), tmp = new T.Vector3(); const mood = { joy: 0, sleepy: 0, keen: 0, chew: 0 }; let shutV = 0, last = '', t = 0, yaw0 = 0, blink = 2, shake = 0, idle = 0, act = null, actT = 0, first = true, sat = false;
  const GROOM = 6.6, SEED = 7.2, WASH = 6.3, STAND = 3.6; let frz = 0, side = 1, stepT = 2, bowV = 0; /* frz 刚停下时愣住的那一会儿；side 抬着哪只前爪；fj 站着时偶尔挪一下脚 */ const fj = [0, 1, 2, 3].map(() => ({ x: 0, z: 0, a: 0, b: 0, t: 1 })); let snack = null, nutK = 0; // snack：啃的那颗，和地上捡的是同一种瓜子，由 world.js 交过来（见 hold）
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
     gp 走到一圈的哪里；gv、gw 平滑过的速度和转身速度；gs 更慢半拍的速度，两个一减就知道是在起跑还是在刹住。
     跑和走是同一种步子：左右交替、两两对角（前脚比对角的后脚早落地一点点），只是倒得更快、每只脚踩得更短。仓鼠身子圆、腿短，不会像猫那样前腿一起、后腿一起地蹿，背也不会一弓一伸。
     OFF：这只脚比左后脚晚多少（按一圈算） */
  let gp = 0, gv = 0, gw = 0, gs = 0; const OFF = [.56, .06, 0, .5], ZERO = { x: 0, z: 0, y: 0, rx: 0 };
  function gait(dt, sp, yr, st, warp) {
    const k = 1 - Math.exp(-dt * 16); gv = warp ? sp : lerp(gv, sp, k); gw = warp ? 0 : lerp(gw, yr, k); if (gv < .05) gv = 0; gs = warp ? sp : lerp(gs, gv, 1 - Math.exp(-dt * 7));
    const se = Math.hypot(gv, gw * 2.3), am = .42 + .75 * ss(2, 16, se) + .58 * ss(14, 34, se) + .3 * ss(64, 84, se) /* 跑起来步子只比走路大一点，主要靠倒得快：一秒十来步。再快就只能迈大了，不然一秒 60 帧画不清，脚会像在倒着转 */, fast = ss(30, 60, se), D = lerp(.62, .5, fast) /* 再短就会四脚离地，变成蹿 */, w = ss(.4, 5, se); gp = (gp + dt * TAU * D * se / (2 * am * SC)) % (TAU * 64);
    // 第 i 只脚：x、z 离它站着的地方多远，y 抬多高，rx 脚掌怎么翻（正是脚尖朝下）
    return { se, w, step(i, f, x0, z0) {
      if (w < .002) return ZERO; const u0 = gp / TAU + OFF[i], u = u0 - Math.floor(u0), vx = gw * z0 * SC, vz = gv - gw * x0 * SC, a = am * w / Math.max(se, .5), t = u < D ? 1 - 2 * u / D : 0;
      if (u < D) { const h = ss(.62, 1, u / D) * (f ? .45 : .4) * w; return { x: vx * a * t, z: vz * a * t, y: Math.sin(h) * (f ? .3 : .5), rx: h }; } // 踩着：匀速往后；快离地时脚跟先起来
      const v = (u - D) / (1 - D), q = -1 + 2 * (v * v * (3 - 2 * v)) + .16 * Math.sin(Math.PI * v) * v, up = Math.sin(Math.PI * v ** .8); // 抬起来：收着爪子往前甩，落地前脚尖翘一下
      return { x: vx * a * q, z: vz * a * q, y: (up * ((f ? .42 : .3) + .1 * fast) + (1 - v) ** 2 * (f ? .13 : .2)) * w, rx: (lerp(f ? 1.05 : .75 /* 后脚蹬完往上一翻，从后面看得见脚底一闪一闪 */, f ? -.5 : -.32, ss(0, .85, v)) * (1 - ss(.85, 1, v))) * w };
    } };
  }
  // ---------- 骨头 ----------
  const bones = BN.map(n => ({ r: REST[n], p: PAR[n] ? ID[PAR[n]] : -1, q: new T.Quaternion(), o: V3(), s: V3(1, 1, 1), W: new T.Matrix4(), M: new T.Matrix4(), k: /^lid/.test(n) ? V3(1, YS, 1) : null })), Bo = n => bones[ID[n]], eu = new T.Euler(0, 0, 0, 'YXZ'), rot = (n, x, y, z) => Bo(n).q.setFromEuler(eu.set(x, y, z)), G = new T.Matrix4(), m0 = new T.Matrix4(), one = V3(1, 1, 1), q0 = new T.Quaternion();
  const TRUNK = ['hip', 'spine', 'chest', 'head', 'muz', 'jaw', 'tail', 'ear0', 'ear1', 'brow0', 'brow1', 'whk0', 'whk1'].map(n => ID[n]);
  function pose({ dt, o, ph, go, run, k, sniff, yw, chew, cram, sip, lick, joy, slp, keen, fear, hr, me, bt, str, strain, shut, tw, gr, pit0, wear, wv, dip }) {
    const re = U.uRe.value, a = re * 1.2, be = U.uBe.value, st = U.uSt.value, sq = U.uSq.value, hd = U.uHd.value, tz = z => -U.uTw.value.x * Math.sin(U.uTw.value.y - z * .55), c = 1 / Math.sqrt(st), ar = a * .8, hu = Math.max(0, hd.x) /* 抬头不能只折脖子：背是拱的，光转头会在后颈折出一个驼峰，分一半给腰和胸 */, ny = Math.abs(hd.y) * (1 - .5 * clamp(re, 0, 1)) /* 扭头：先把脖子伸出来，肩膀、腰也跟着转一点。只转头的话，半边耳朵会埋进背上的肉褶里 */, lo = 1 - .12 * Math.max(str, (o.long || 0) * .9) /* 伸懒腰、往上爬时拱着的背放平 */;
    // 脊柱：站起来时大半由胯转，剩下的分给腰和胸，背是弯的；转弯、抖毛也是一节带一节
    Bo('hip').o.set(wv * 1.1 /* 胯往反方向让：扭的是屁股，头和胸走直线 */, 1 - Math.cos(ar) - .5 * re, Math.sin(ar)); rot('hip', -ar, -be * .3 - wv, tz(-1.7)); rot('spine', -.2 * a - hu * .26 + dip * .1, be * .3 + hd.y * .12 + wv, tz(-.5) - tz(-1.7)); rot('chest', -.06 * a - hu * .32 + dip * .12, be * .25 + hd.y * .2 + wv * .8, tz(.7) - tz(-.5)); rot('head', -hd.x + hu * .58 + pit0 * .75, hd.y * .68 + be * .32 - wv * .8, -hd.z + tz(1.8) - tz(.7)); /* wv 走路时左右扭，头用反方向抵掉，鼻尖一直指着前面 */ Bo('head').o.set(0, .3 * hu + .1 * ny + .22 * dip - pit0 * 2.2 /* 起跑、刹住时身子前后一沉，头尽量留在原来的高度：真仓鼠的眼睛要看路 */, .32 * hu + .4 * ny + .42 * dip /* 闻地是把脖子往前伸长、鼻尖斜着点地，不是低头看自己的脚 */);
    Bo('chest').o.set(0, -.36 * dip, .3 * dip); /* 闻地、刨土：前半身先伏下去，不是只折脖子 */ Bo('hip').s.set(c * (1 + .06 * re + .1 * gr), c * lo, st); Bo('spine').s.set(c * (1 + .12 * re), c * lo, st); Bo('chest').s.set(c * (1 + .06 * re), c, st); { const h = Math.sqrt(st), n = 1 / Math.sqrt(h); Bo('head').s.set(n, n, h); }
    // 口鼻：嗅的时候整个嘴筒子跟着一耸一耸，还会左右探。下巴：嚼是斜着磨的
    rot('muz', -sniff * .07 - yw * .22 - keen * .06, Math.sin(t * 6.3) * .09 * (.4 + keen) * (1 - slp), 0); Bo('muz').o.set(0, sniff * .035, keen * .05); Bo('muz').s.set(1 + sniff * .035, 1 - sniff * .03, 1);
    const bite = Math.max(chew, cram); rot('jaw', yw * .28 + bite * (.12 + .12 * Math.sin(t * (chew > cram ? 34 : 42)) /* 啮齿动物嚼东西快得看不清，一秒五六下 */) + sip * .06 + lick * .05 + U.uGr.value * .2, Math.sin(t * 9.5) * .12 * chew, 0); Bo('jaw').o.set(Math.sin(t * 9.5) * .05 * chew, 0, 0);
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
  const softY = y => U.uMe.value * (.2 + .5 * ss(3.6, .3, y)), soft = (v, hw = 0) => { const m = softY(v.y), g = ss(.1, 4.2, v.y); v.set(v.x * (1 + m), v.y * (1 - lerp(.56, .3, hw) * U.uMe.value), v.z * (1 + m * .45)); return v.addScaledVector(U.uLg.value, g * (1 - .35 * hw)); }, hard = v => { const y = v.y / (1 - .56 * U.uMe.value), m = softY(y); v.addScaledVector(U.uLg.value, -ss(.1, 4.2, y)); return v.set(v.x / (1 + m), y, v.z / (1 + m * .45)); };
  // 四条腿：爪子该在哪由步子决定，两节骨头自己去够；够不着就停在伸直的地方，爪子跟着手腕走
  const legs = two(s => s).flatMap((s, i) => [1, 0].map(f => { const A = REST[(f ? 'arm' : 'leg') + i], K = REST[(f ? 'fore' : 'shin') + i], Z = (f ? WRIST : ANKLE)[i], P = f ? 'chest' : 'hip'; return { A, K, Z, P, S0: SOCK[f ? 'arm' : 'leg'][i], bend: V3(0, 0, f ? -1 : 1) /* 建模时关节朝哪弯 */, l1: A.distanceTo(K), l2: K.distanceTo(Z), pole: f ? V3(s * .12, .35, -1).normalize() /* 胳膊肘朝后、贴着肋骨。朝外的话，身子一瘦就成了两条罗圈腿 */ : V3(s * .08, .8, .7).normalize(), w: f ? V3(0, .42, -.18) : V3(0, .46, -.7), up: ID[(f ? 'arm' : 'leg') + i], lo: ID[(f ? 'fore' : 'shin') + i], miss: 0 }; }));
  const bas = (d, p, m) => { const y = p.clone().addScaledVector(d, -p.dot(d)).normalize(); return m.makeBasis(d, y, V3().crossVectors(d, y)); }, bm = new T.Matrix4(), bn = new T.Matrix4();
  for (const L of legs) { L.F1 = bas(L.K.clone().sub(L.A).normalize(), L.bend, new T.Matrix4()).clone().transpose(); L.F2 = bas(L.Z.clone().sub(L.K).normalize(), L.bend, new T.Matrix4()).clone().transpose(); }
  const on3 = (n, x, y, z) => { const b = Bo(n); return V3(x, y, z).sub(b.r).multiply(b.s).applyMatrix4(b.W); }; // 建模坐标里的一点，跟着骨头 n 走到了哪
  /* 洗脸时爪子走的那条线：从耳朵前面，过眉毛、眼角、腮，到鼻尖。先摆几个大概的点，再贴到脸的表面上，这样以后改脸型，爪子也还贴着。
     swipe(哪边, 走到哪 0–1, 离开脸多远)：返回爪子的位置，朝向放进 pawQ */
  const pawQ = new T.Quaternion(), oq = new T.Quaternion(), wq0 = new T.Quaternion(), LINE = (() => { const c = new T.CatmullRomCurve3([[1.5, 3.85, 1.95], [1.4, 3.6, 2.6], [1.4, 3.0, 3.2], [.9, 2.3, 3.7], [.3, NY - .2, 4.3]].map(a => V3(...a))), l = c.getSpacedPoints(16); for (const p of l) for (let i = 0; i < 14; i++) p.addScaledVector(grad(F0, p.x, p.y, p.z, .1).normalize(), -F0(p.x, p.y, p.z) * .7); return l.map((p, i) => ({ p, n: grad(F0, p.x, p.y, p.z, .16).normalize(), t: l[Math.max(0, i - 1)].clone().sub(l[Math.min(16, i + 1)]).normalize() })); })();
  function swipe(d, v, off) { const a = clamp(v, 0, 1) * 16, i = Math.min(15, a | 0), f = a - i, A = LINE[i], B = LINE[i + 1], p = A.p.clone().lerp(B.p, f), n = A.n.clone().lerp(B.n, f).normalize(), u = A.t.clone().lerp(B.t, f); for (const q of [p, n, u]) q.x *= d; u.addScaledVector(n, -u.dot(n)).normalize(); pawQ.setFromRotationMatrix(bm.makeBasis(V3().crossVectors(n, u), n, u)).premultiply(wq0.setFromRotationMatrix(Bo('head').W)); p.addScaledVector(n, off).addScaledVector(u, -.24); return on3('head', p.x, p.y, p.z); }
  function washAt(T) {
    const g = (a, b, r = .16) => ez((T - a) / r) * (1 - ez((T - b) / r)), st = (f, o) => { const q = (T * f + o) % 1; return q < .6 ? [ez(q / .6), 0] : [1 - ez((q - .6) / .4), Math.sin((q - .6) / .4 * Math.PI)]; }; // 往下捋得慢、贴着脸；抬回去快、离开一点
    const lick = 1 - ez((T - 1.15) / .2), N = g(1.1, 2.5), A = g(2.5, 3.4), B = g(3.4, 4.3), Z = g(4.3, 5.4), look = ez((T - 5.42) / .16) * (1 - ez((T - 6) / .3)), v = {}, up = {}; let bow = 0;
    for (const d of [-1, 1]) { const n = st(6.2, d > 0 ? 0 : .1), one = st(3.6, 0), two2 = st(3.1, d > 0 ? 0 : .05), mine = d > 0 ? A : B, idle2 = d > 0 ? B : A, w = N + A + B + Z + 1e-3, small = lerp(.7, 1, n[0]); v[d] = (N * small + mine * lerp(.2, 1, one[0]) + idle2 * lerp(.86, 1, n[0]) + Z * lerp(0, .96, two2[0]) + 1e-3) / w; up[d] = (N * .06 * n[1] + mine * .16 * one[1] + Z * .22 * two2[1]) / w; bow += .5 * ((A + B) * .1 * (1 - one[0]) + Z * .24 * (1 - two2[0]) + N * .05 * n[0]); }
    return { lick, v, up, bow, look, s: A - B, ear: A + B + Z };
  }
  /* 换动作（停下、趴下、扒边）时，爪子的目标会一下换地方。把那一下的差记下来，很快地补回去：
     走路的步子一点不拖，只有换动作的那一刻是伸过去的 */
  let airT = 0; const pd = V3(); function paw(q, dt, warp, sp) {
    const u = q.userData; if (!u.p || warp) { u.p = q.position.clone(); u.v = V3(); u.o = V3(); u.w = V3(); u.q = q.quaternion.clone(); return; }
    pd.subVectors(q.position, u.p); u.p.copy(q.position); if (pd.distanceTo(u.v) > .34 + sp * .07) { u.o.sub(pd); u.w.copy(u.v).multiplyScalar(1 / dt).clampLength(0, 40); u.v.set(0, 0, 0); } else u.v.copy(pd);
    const n = 3, d = dt / n; for (let k = 0; k < n; k++) { u.w.addScaledVector(u.o, -26 * 26 * d).addScaledVector(u.w, -52 * d); u.o.addScaledVector(u.w, d); } q.position.add(u.o); u.q.slerp(q.quaternion, 1 - Math.exp(-dt * (30 + sp * 2.5))); q.quaternion.copy(u.q);
  }
  /* far：胳膊腿最多能拉长几倍。往上够的时候，毛底下那截胳膊是真的会伸出来的；拉长了就细一点 */
  function limbIK(i, f, q, far = 1, front = 0, up = 0) { // front：两只手捧到脸跟前，手肘朝下收进肚子的毛里。up：手要按到脸上去（洗脸），肩膀再往前送，不然小臂会从腮帮子里穿过去
    const L = legs[i * 2 + (f ? 0 : 1)], P = Bo(L.P), wl = L.w.clone().multiply(q.scale).applyEuler(q.rotation), S0 = L.S0.clone().lerp(V3(Math.sign(L.S0.x) * .78, 1.72, .5), f ? clamp(U.uRe.value / .8, 0, 1) : 0) /* 坐起来时，肩膀那个点会被头和胸口挤到下巴底下的褶子里去，胳膊就从褶子里冒出来；往胸口里退，才是从胸毛里伸出来的 */, S = S0.clone().sub(P.r).multiply(P.s).applyMatrix4(P.W); const e = G.elements, W = hard(q.position.clone().add(wl)); W.set(W.x / e[0], W.y / e[5], W.z / e[10]); if (front) S.add(V3(L.S0.x * -.25, -.85, -.35 + .8 * up).multiplyScalar(front));
    const d = W.sub(S); let l = d.length() || .01; const l0 = l; const fo = f ? 0 : ss(.78, .42, l / (L.l1 + L.l2)) /* 后腿蜷得紧时整条缩小一点：不然膝盖会从屁股侧面顶出来一个小鼓包，灯一照像多了一块补丁 */, sk = clamp(l / ((L.l1 + L.l2) * .985), 1, far) * (1 - .36 * fo), n1 = L.l1 * sk, n2 = L.l2 * sk, th = fo ? 1 - .3 * fo : 1 / Math.sqrt(sk); d.multiplyScalar(1 / l); l = clamp(l, .55, (n1 + n2) * .985); L.miss = l0 - l; const pole = L.pole.clone().transformDirection(P.W); if (front) pole.lerp(V3(Math.sign(L.S0.x) * .3, -1, -.45) /* 手肘朝下、往肚子里收：朝前朝外支着，就看得见一整条胳膊 */, front).normalize(); else if (f) { const c = ss(.95, .75, l / (n1 + n2)) * ss(-.7, -.3, d.clone().transformDirection(bn.copy(P.W).invert()).y); /* 胸口压低去闻地面时，胳膊是朝前折起来的，手肘要往里收、贴着胸。往外撇就会从皮里顶出来，肩膀下面秃一条 */ pole.x -= Math.sign(L.S0.x) * .8 * c; pole.normalize(); } const a = (n1 ** 2 - n2 ** 2 + l * l) / (2 * l), hh = Math.sqrt(Math.max(0, n1 ** 2 - a * a)), pv = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), E = S.clone().addScaledVector(d, a).addScaledVector(pv, hh), Z = S.clone().addScaledVector(d, l);
    /* 后腿往后蹬：膝盖留在肚子边上，往后去的只有小腿和脚，小腿自己拉长去够、细一点。整条腿一起往后甩的话，大腿会把屁股上的皮顶到裂开，跑一步秃一块。
       tk：脚落在胯后面多远。爬高伸腿、沙浴翻身时不用 */
    const tk = f ? 0 : ss(.1, 1.3, S.z - Z.z) * (1 - clamp((far - 1) * 4, 0, 1)) * Math.max(0, Math.cos(rNow)) * (1 - .5 * ss(.02, .4, U.uRe.value));
    if (tk) E.lerp(L.S0.clone().add(V3(0, -L.l1 * .7, .35)).sub(P.r).multiply(P.s).applyMatrix4(P.W).lerp(Z, .22), tk);
    { // 松皮跟到哪：盖过手肘、膝盖，再往下盖住小臂、小腿的上面一小半。先算这个方向上身子的皮离肩膀多远（a），超出去多少就顶出去多少
      const k = i * 2 + (f ? 0 : 1), D = E.clone().lerp(Z, f ? .36 : .42).sub(S), n = D.length() || .01, r = D.clone().transformDirection(bn.copy(P.W).invert()), R0 = S.clone().applyMatrix4(bn).divide(P.s).add(P.r) /* 肩膀可能刚往下送过，要从送过以后的地方算，不然顶出来的是下巴底下的皮，像围了一圈领子 */; let a = 0, b = 2.4; for (let c = 0; c < 9; c++) { const h = (a + b) / 2; F0(Math.abs(R0.x + r.x * h), R0.y + r.y * h, R0.z + r.z * h) < 0 ? a = h : b = h; }
      const m = Math.max(0, n - a + (f ? .34 + .3 * clamp(U.uRe.value, 0, 1) : .36) /* 胳膊有粗细，要多盖出一圈 */), v = Math.min(1.5 - .75 * up, m * m / (m + .12)); U.uFa.value[k].set(R0.x + r.x * a, R0.y + r.y * a, R0.z + r.z * a, f ? 2.8 : 2); U.uFd.value[k].copy(D).multiplyScalar(v / n).set(U.uFd.value[k].x * e[0], U.uFd.value[k].y * e[5], U.uFd.value[k].z * e[10]); }
    if (Math.abs(L.miss) > .001) q.position.copy(soft(Z.clone().applyMatrix4(G))).sub(wl);
    const put = (b, at, dir, F, r, sk, th) => bones[b].M.copy(G).multiply(bm.makeTranslation(at.x, at.y, at.z)).multiply(bas(dir, pole, bn)).multiply(bn.makeScale(sk, th, th)).multiply(F).multiply(bm.makeTranslation(-r.x, -r.y, -r.z)); const e1 = E.clone().sub(S), e2 = Z.clone().sub(E); put(L.up, S, e1.clone().normalize(), L.F1, L.A, lerp(sk, e1.length() / L.l1, tk), th); put(L.lo, E, e2.clone().normalize(), L.F2, L.K, lerp(sk, e2.length() / L.l2, tk), th * (1 - .15 * tk)); L.S = S; L.E = E; L.T = Z;
  }
  const iq = new T.Quaternion();
  const upload = () => bones.forEach((b, i) => { const e = b.M.elements, u = U.uB.value; u[i * 3].set(e[0], e[4], e[8], e[12]); u[i * 3 + 1].set(e[1], e[5], e[9], e[13]); u[i * 3 + 2].set(e[2], e[6], e[10], e[14]); });
  /* 每帧喂一次状态：
     x,y,z,yaw 位置朝向；tilt 身体仰起多少（爬墙时接近竖直）；speed,step 步子；cheeks 0–1；
     flat 摊平 0–1；rear 站起 0–1；long 身子拉长 0–1，sway 身子往哪边弯，nod 头比身子多抬多少，pin 爪子钉在哪（见 game.js 的 crawl）；edge 前爪扒着的边 { y, z 离身体中心多高多远, w 抓多牢, nod 低头看台面 }；pitch,look 头往哪看；dig 刨土 0–1；reach 前爪扒边 0–1；roll 沙浴进行到第几秒（见 bathe）；drink 喝水 0–1；stuff 往腮帮子里塞 0–1；air 腾空（正在往上，负往下，±1）；fear 发抖；shut 闭眼；spin 粘在跑轮上翻了多少（弧度，往前翻为正）；dizzy 摔懵 0–1，shutD 懵着闭眼，eye 是不是鼠眼视角；
     bowl 脚下的地是弯的（跑轮里）：离身体中心越远，地面越高；
     nz 被摸时往手上凑：{ y 转头, r 歪头, p 抬头, kick 哪边后腿在蹬 }，正数是自己的左边；
     脸：joy 高兴，sleepy 犯困，keen 好奇，chew 嚼 0–1，strain 使劲，hear { a 声音在哪个方向（和 look 同一套角度）, v 多响 } */
  function tick(dt, o) {
    dt = Math.min(dt, .05) || .001; t += dt; g.position.set(o.x, o.y, o.z); g.rotation.set(0, o.yaw + Math.PI, 0); if (o.warp || first) { prev.copy(g.position); v0.set(0, 0, 0); yaw0 = o.yaw; first = false; }
    vel.subVectors(g.position, prev).divideScalar(dt); prev.copy(g.position); if (vel.length() > 260) vel.set(0, 0, 0); tmp.subVectors(vel, v0).clampLength(0, 60); v0.lerp(vel, Math.min(1, dt * 20)); tmp.applyAxisAngle(T.Object3D.DefaultUp, -(o.yaw + Math.PI));
    let yr = o.yaw - yaw0; while (yr > Math.PI) yr -= TAU; while (yr < -Math.PI) yr += TAU; yaw0 = o.yaw; yr = clamp(yr / dt, -9, 9);
    const k0 = calmMotion ? .5 : 1, sp = o.speed || 0, fly = airT = Math.abs(o.air || 0) > .05 ? .07 : Math.max(0, airT - dt) /* 腾空时腿不接着迈步，落地再接上；最高点那一瞬 air 会经过 0，所以留一点余量 */, G0 = gait(dt, o.climb || fly > 0 ? 0 : sp, o.climb || o.roll ? 0 : yr, 1, o.warp), run = clamp((sp - 22) / 30, 0, 1), ac = o.climb || o.warp ? 0 : clamp((gv - gs) / 22, -1, 1) /* 正在加速 1，正在刹住 -1 */, go = o.climb ? clamp(sp / 12, 0, 1) : Math.max(clamp(gv / 12, 0, 1), G0.w * .5), ph = o.climb ? o.step || 0 : gp, me = o.flat || 0, cy = (at, n = 1) => Math.cos(n * (gp - at * TAU)) /* 一圈里在 at 这一刻最大 */, bob = o.climb ? 0 : (.4 /* 走起来肚子要离地：一直贴着地，就成了一块拖着走的面团，腿也看不见 */ + .05 * cy(.12, 2)) * go * (1 - me) * k0 /* 跑起来也只有这么一点起伏：身子像在平移，忙的是脚 */, pit = -ac * .1 * k0 /* 起跑时屁股一沉，刹住时鼻子一低 */, wv = o.climb ? 0 : Math.sin(ph - .5) * .24 * go * (1 - .4 * run) /* 步子快了，左右晃得小一点，不然像在发抖 */ * k0 /* 走路时脊柱左右摆，屁股跟着扭；头不跟着晃 */, rol = o.climb ? 0 : (Math.sin(ph) * .06 * go * (1 - .4 * run) + Math.sin(t * 38) * .04 * (o.dig || 0) - side * s.pl.x * .035 /* 抬着一只爪子：重心让到另一边 */) * k0, re0 = o.rear || 0, k = calmMotion ? .35 : 1, no = v => Math.abs(v || 0) < .03, still = sp < 1 && no(me) && no(re0) && no(o.dig) && Math.abs(o.tilt || 0) < .35 && !o.roll && no(o.reach) && !o.busy && no(o.drink) && no(o.stuff);
    // ↑ 要留余量，不能要求正好是 0：垫料从来不是平的，趴过、喝过水以后那几个数也只会慢慢接近 0。以前卡得太死，在笼子里几乎看不到待机动作
    // 没人管它的时候：东张西望、洗脸、抖毛
    if (still && !sat) { s.me.v += 1.7; s.sq.v -= .5; if (gs > 4) { frz = rnd(.5, 1.3); side = Math.random() < .5 ? -1 : 1; sacT = 0; } } sat = still; frz = still ? frz - dt : 0; // 刚停下：屁股往下一坐，再弹回圆的；然后常常愣一下，一只前爪还悬着，先听听、闻闻再说
    // 站久了会挪挪脚：抬起一只，换个地方放
    if (still && !act && (stepT -= dt) < 0) { stepT = rnd(.8, 3.2); const q = fj[Math.random() * 4 | 0]; q.a = q.x; q.b = q.z; q.x = rnd(-.16, .2); q.z = rnd(-.28, .28); q.t = 0; } for (const q of fj) { if (!still) { q.x = lerp(q.x, 0, dt * 8); q.z = lerp(q.z, 0, dt * 8); } q.t = Math.min(1, q.t + dt * 5.5); }
    const cp = o.chirp ? Math.sin(Math.min(1, (1 - o.chirp) * 1.25) * Math.PI) : 0; /* 叫一声：头一抬，嘴一张 */ idle = still && !o.carried && !cp ? idle + dt : 0; if (!still || o.carried || cp) act = null; /* carried：被人捧着。这时候只是趴稳了四处看，不理毛、不伸懒腰 */ else if (!act && idle > 2.2) { const l = ['look', 'nose', 'nose', 'sniff', 'sniff', 'wash', 'wash', 'groom', 'groom', 'seed', 'seed', 'scratch', 'yawn', 'shake', (o.cheeks || 0) > .1 ? 'chew' : 'look'].filter(q => q !== last); /* 越常见、越好看的放两份：仓鼠醒着的时候，不是在闻就是在洗 */ act = l[Math.random() * l.length | 0]; last = act; actT = 0; if (act === 'shake') shake = 1; } if (act) { actT += dt; if (actT > { look: 2.6, wash: WASH, shake: 1, scratch: 2.5, yawn: 2.6, sniff: STAND, nose: 3, chew: 3, groom: GROOM, seed: SEED }[act]) { if (act === 'groom') shake = 1; /* 理完抖一抖，毛就蓬回来了 */ act = null; idle = 0; } }
    const hump = (n, d, k = 4) => act === n ? clamp(Math.min(actT, d - actT) * k, 0, 1) : 0, sip = o.drink || 0, lick = sip * (.5 + .5 * Math.sin(t * 40)), itch = ez(hump('scratch', 2.5)), itv = itch * (1 - ez((actT - 1.05) / .1) * (1 - ez((actT - 1.42) / .1))) /* 挠一阵，停半拍，再挠一阵 */, yw = act === 'yawn' ? ez((actT - .25) / .45) * (1 - ez((actT - 1.25) / .35)) : 0, str = act === 'yawn' ? ez(actT / .5) * (1 - ez((actT - 1.7) / .7)) : 0; // 挠耳朵；打哈欠，顺便伸个懒腰
    /* 理毛：坐下来缩成一个三角饭团（底宽、顶窄，头埋进肚子），先舔一边，抬头看一眼，换一边，最后舔中间。
       那两下抬头很要紧：一直埋着头像坏掉了，抬一下才像在提防四周。
       啃瓜子：坐起来，从腮帮子里掏出一颗，捧着一阵一阵地啃，啃完嚼两下，眯眼笑。只是演的，不动攒下的粮，不然站着发呆反而要亏 */
    const gT = act === 'groom' ? actT : 0, peek = gT ? Math.max(0, 1 - Math.abs(gT - 2.3) * 2.6) + Math.max(0, 1 - Math.abs(gT - 4.5) * 2.6) : 0, pk = ez(peek * 1.6), gr = ez(hump('groom', GROOM, 1.9)), sd = gT ? ez((2.5 - gT) / .4) - ez((gT - 2.1) / .4) + ez((gT - 4.3) / .4) : 0, gl = gr * (1 - pk) * (.5 + .5 * Math.sin(gT * 19));
    const eT = act === 'seed' ? actT : 0, seat = ez(hump('seed', SEED, 2.4)), hold = eT ? ez(eT / .4) * (1 - ez((eT - 4.6) / .35)) : 0, gnaw = hold * ss(.5, .7, eT) * ss(.62, .5, (eT * .92) % 1) * (eT > 4.5 ? 0 : 1), yum = eT ? ez((eT - 5.9) / .2) * (1 - ez((eT - 6.8) / .3)) : 0;
    const nosy = ez(hump('sniff', STAND)), up2 = act === 'sniff' ? ez(actT / .32) * (1 - ez((actT - STAND + .4) / .34)) : 0 /* 站起来：蹬一下就起来，落得也快 */, low = ez(hump('nose', 3, 3)) /* 鼻子贴着地闻 */, mk = Math.min(1, dt * 5); ['joy', 'sleepy', 'keen', 'chew'].forEach(q => mood[q] = lerp(mood[q], o[q] || 0, mk)); const chew = Math.max(mood.chew < .02 ? 0 : mood.chew, ez(hump('chew', 3)), eT ? ez((eT - 4.7) / .15) * (1 - ez((eT - 5.65) / .2)) : 0), joy = Math.max(mood.joy, yum), slp = mood.sleepy, keen = Math.max(mood.keen, nosy, low * .8, frz > 0 ? .7 : 0), hr = o.hear || { a: 0, v: 0 };
    const cram = Math.max(o.stuff || 0, gnaw * .7), wOn = act === 'wash' && !(o.stuff > 0), wash = Math.max(act === 'wash' ? ez(Math.min(actT, WASH - actT) / .42) : 0, o.stuff || 0, hold), re = Math.max(re0, seat * .74, up2 * (.93 + .03 * Math.sin(t * 2.1)), gr * .6, wash * (wOn ? .74 : .62), sip * (.22 + (o.sipUp || 0)), itch * .16) - str * .16;
    /* 洗脸，按真仓鼠的顺序来：先舔两下爪子；两只一起在鼻子边上飞快地搓（一秒六下）；歪过头，一只爪子从眼睛上面捋到鼻尖，换一边；
       最后两只一起从耳朵后面往前大把大把地抹，头跟着一下下往下埋；忽然停住，抬头看一眼，再放下。越往后幅度越大、越慢。
       爪子贴着脸上的一条线走（见 swipe），手心一直朝着脸 */
    const wT = wOn ? actT : 0, W = wT ? washAt(wT) : null, wS = W ? W.s : 0, wK = W ? W.look : 0, wear = W ? d => W.ear * (1 - W.v[d]) * (d > 0 ? 1 - Math.max(0, -wS) : 1 - Math.max(0, wS)) : () => 0;
    const bt = o.roll || 0, ba = bt ? bathe(bt) : { r: 0, dig: 0, wr: 0, hop: 0 }, dg = Math.max(o.dig || 0, ba.dig); if (ba.hit) { s.sq.v -= 5; s.st.v += 1.6; } bt0 = bt;
    if (o.shake) shake = 1; shake = Math.max(0, shake - dt * 1.25);
    U.uSq.value = clamp(s.sq.to(1 - .05 * re + (go ? (o.climb ? Math.sin(ph * 2) * .055 : cy(.32, 2) * .03 * (1 - .4 * run)) * go * (1 - me) : 0) + (still ? .015 : 0) + gr * .05, dt), .55, 1.5); U.uSt.value = clamp(s.st.to(.94 /* 侏儒仓鼠：短短一团，平时就不是伸直的 */ + (o.long || 0) * .4 + run * .12 + go * .05 + ac * .1 - (still ? .07 : 0) - gr * .06 - re * .07 + up2 * .15 /* 站起来时整条拉长 */ + str * .2, dt), .72, 1.45);
    U.uMe.value = s.me.to(me, dt); /* 平时不摊：停下来是缩成一团（uSt 变短），软的感觉交给刚停下时那一坐（见 sat）。只有趴平、被摸、摔懵才真的扁 */ U.uBe.value = s.be.to(clamp(yr * .16, -1, 1) * (1 - me) + itch * .5 + sd * gr * .28 - wS * wash * .2 /* 都经过弹簧：洗到一半玩家忽然跑起来，身子是甩直的，不是跳直的 */, dt) * k + (o.climb ? Math.sin(ph) * .17 * go : 0) + ba.wr * Math.sin(t * 11) * 1.15 * k + (o.sway || 0) * k; U.uRe.value = s.re.to(re * 1.12, dt); { const c = Math.max(0, s.ck.to((o.cheeks || 0) + cram * (.16 + .12 * Math.sin(t * 24)) + lick * .06 + joy * .05 + (eT > 4.6 ? chew * .22 : 0), dt)), m = Math.sin(t * 9.5) * chew * .2; U.uCk.value.set(c + Math.max(0, m), c + Math.max(0, -m)); } // 嚼东西时左右腮轮流鼓
    U.uLg.value.set(clamp(s.lx.to(-tmp.x * .03, dt), -.8, .8) * k, clamp(s.ly.to(-tmp.y * .018, dt), -.7, .7) * k, clamp(s.lz.to(-tmp.z * .03, dt), -.8, .8) * k); U.uFl.value.set(clamp(-s.lx.v * .05, -.5, .5), 0, clamp(-s.lz.v * .05, -.5, .5) - run * .15);
    const dzz = o.dizzy || 0, fear = o.fear || 0, tw = shake > 0 ? Math.sin(Math.min(1, (1 - shake) * 3) * Math.PI / 2) * Math.min(1, shake * 2.4) : 0; U.uTw.value.set((tw * .42 + fear * .012) * k, t * (tw ? 46 : 70)); if (ba.wr) U.uTw.value.set(ba.wr * .3 * k, t * 11); if (tw) U.uFl.value.x += Math.cos(t * 46) * .55 * tw * k;
    puffed = lerp(puffed, Math.max(run, bt ? .7 : 0), Math.min(1, dt * (run > puffed ? 1.2 : .3))); bp += dt * ((me > .5 ? 8.5 : 11.5) + fear * 7 + puffed * 9); // 每秒弧度：趴着约 80 次一分钟，静着 110，刚跑完 200
    U.uBr.value = (Math.sin(bp) + .28 * Math.sin(bp * 2)) * (me ? 1.3 : .9 + puffed * .6 + fear * .15);
    const sniff = Math.sin(t * 52) * (Math.sin(t * .9) > -.2 || sip > .2 || keen > .2 ? 1 : .2) * (1 - yw) * (1 + keen * .7) * (1 - slp * .5) * (o.shut || me > .9 ? .45 : 1); U.uNo.value = sniff * .03 + yw * .06; U.uTo.value = Math.max(lick, gl); U.uYa.value = yw; /* 嘴平时是闭着的，只有真的要用嘴才张：打哈欠、喝水、往嘴里塞和啃；理毛只在舌头伸出来的那一下张条缝。
       高兴靠眯眼和鼓腮，不靠张嘴。以前被摸、在手心里、跑完喘气都一直张着，偏偏这些时候才看得见它的脸，就成了嘴总是张着 */ U.uGr.value = lerp(U.uGr.value, Math.max(yw * .76, cp * .5, sip * .15, gl * .18, cram * (.24 + .2 * Math.sin(t * 24))) * (1 - fear), Math.min(1, dt * 14)); U.uBl.value = lerp(U.uBl.value, clamp(.12 + joy * .45 + puffed * .25 - fear * .1, 0, .7), Math.min(1, dt * 3)); // 鼻子一秒抽八九下，抽一阵歇一阵
    // 静着的时候头也不会死死不动：隔一阵换个角度，停住，再换；听见声音会歪头
    sacT -= dt; if (sacT < 0) { const a = act === 'sniff' || act === 'look'; sacT = a ? rnd(.25, .8) : rnd(.35, 2.1); sac = [rnd(-.1, .16), rnd(-.4, .4), rnd(-.15, .15)]; } const calm1 = still && (!act || act === 'sniff' || act === 'look') ? (1 - slp * .7) * (act === 'look' ? 1.35 : 1) : 0;
    const sn = Math.sin(t * .9) > .1 ? Math.sin(t * 17) * .022 : 0, lk = low * Math.sin(actT * 3.1) * .34;
    U.uHd.value.set(s.hp.to(clamp((o.pitch || 0) * .55, -.4, .6) - re * 1.2 + dg * -.2 + ba.dig * -.15 + ba.wr * .4 + yw * .36 + cp * .3 - str * (1 - yw) * .1 + sip * .22 + lick * .05 + wash * (wOn ? -.5 * (1 - wK) - .08 * Math.abs(wS) + wK * .16 : -.25) - gr * (.62 + gl * .2 - pk * .85) - me * .05 + (o.reach || 0) * .35 - (o.edge ? o.edge.nod * .6 : 0) /* 刚扒住时仰着头，蹬上来了才低头看台面；不然鼻子会插进边里 */ + nosy * .2 - low * .2 - go * .07 /* 走起来头放低，鼻子探在前面 */ - slp * .12 + (o.nod || 0), dt) + s.ax.to(sac[0] * calm1, dt) + (o.nz ? o.nz.p : 0) + sn + low * Math.sin(t * 26) * .035 + (hold ? gnaw : wOn ? 0 : wash) * Math.sin(t * 15) * .05 - (bowV = lerp(bowV, W ? W.bow * wash : 0, 1 - Math.exp(-dt * 38))), s.hy.to((gr > .1 || seat > .1 || wOn ? 0 : clamp(o.look || 0, -.75, .75)) /* 忙着理毛、吃东西时不跟着镜头扭头，绕到前面才看得到脸 */ + lk + itch * .25 + sd * gr * (.5 - pk * .1) - wS * wash * .4 + clamp(hr.a, -.6, .6) * hr.v * (still ? .6 : .2), dt) + s.ay.to(sac[1] * calm1, dt) + dzz * Math.sin(t * 3.6) * .22 * k + (o.nz ? o.nz.y : 0), s.az.to(sac[2] * calm1, dt) + s.hr.to( clamp(hr.a * 2, -1, 1) * hr.v * (still ? .26 : 0) + joy * .08 * Math.sin(t * 2.3) + sd * gr * .2 * (1 - pk) - wS * wash * .26 + itch * .42, dt) * k + Math.sin(ph) * .05 * go * (o.climb ? 1 : .4) + tw * Math.sin(t * 46) * .3 * k + itv * Math.sin(t * 58) * .035 + dzz * Math.cos(t * 3.6) * .2 * k + ba.wr * Math.sin(t * 11 + .9) * .3 * k + (o.nz ? o.nz.r : 0));
    const beam = joy > .5 && !chew && (o.beam ?? (yum > .5 || t % 3.1 < 2)); /* 特别高兴：眼睛笑成“∩∩”，隔一会儿睁开看你一眼 */ const strain = Math.max(o.climb ? .3 : 0, o.strain || 0, str * .6); blink -= dt; if (blink < -.13) blink = rnd(1.6, 5.2); const shut = Math.max(o.shut || 0, o.shutD || 0, dzz && !o.shutD && Math.sin(t * 9) > .2 ? 1 : 0, blink < 0 ? 1 : 0, wash > .5 && !cram && !hold && wK < .3 && (!W || W.lick < .5) ? .9 : 0, gr > .4 && pk < .3 ? 1 : 0, bt > .6 && bt < 2.95 || yw > .55 || itch > .7 ? 1 : 0, tw > .25 ? 1 : 0, beam ? 1 : 0); shutV = lerp(shutV, shut, Math.min(1, dt * 30)); U.uBk.value = ss(.3, .75, shutV); U.uSk.value = .25 * ss(.14, .46, shutV); /* 眯眼时眼珠往里收一点，真仓鼠也会 */ lidV[0] = lidV[1] = clamp(lerp(clamp(ss(.6, 1, slp) * .5 /* 白天醒着玩时困意在 .55 上下，眼皮不能跟着耷拉：圆眼睛会被切成方的 */ + strain * .36 + joy * .08 + chew * .06 + (o.shut ? .2 : 0) + run * .08 - fear * .1 - keen * .05, -.08, .62), 1, ss(0, .6, shutV)), -.08, 1); lidV[2] = lidV[3] = lerp(clamp(joy * .1 + strain * .1 + chew * .05, 0, 1), .16, ss(0, .7, shutV)) /* 眯眼、眨眼靠上眼皮；下眼皮一抬高就朝下背光，脸上会多出一片棕色 */; { const b = U.uBk.value; const l = Math.max(lidV[0], lidV[1]); glint.visible = b < .3 && l < .8 && show; ball.visible = b < .55 && show; slit.visible = b > .62 && !beam && show; arch.visible = b > .62 && beam && show; maw.visible = lowLip.visible = bed.visible = teeth[0].visible = teeth[1].visible = U.uGr.value > .05 && show; tongue.visible = U.uTo.value > .08 && show; }
    const ti = s.ti.to(o.tilt || 0, dt); rNow = ba.r; U.uGd.value = o.pin || rNow > .05 && rNow < 6.2 ? -9 : .03 - bob / SC; /* 爬的时候腿会伸到肚皮下面去，压平了腿就没了 */ /* 平时肚皮的毛贴着地压平；翻过来就不能再压，不然肚子上会有一块圆饼 */ const up = (1 - Math.cos(rNow)) / 2; // up：肚皮朝天的程度
    inner.rotation.set(-ti - pit + (o.spin || 0), (o.sway || 0) * -.45 * k, rNow + rol + (ba.wr * Math.sin(t * 11 + .5) * .12) * k); // 走路时屁股一扭一扭
    inner.position.set(Math.sin(rNow) * 2.1 - Math.sin(rNow / 2) * 1.5, (1 - Math.cos(rNow)) * 1.84 /* 仰躺时是拱起来的背着地 */ + ba.hop * .9 + (o.climb ? Math.abs(Math.sin(ph)) * .1 * go * (1 - me) : bob), ba.wr * Math.sin(t * 11) * .35);
    const pawUp = s.pl.to(frz > 0 || act === 'look' && actT < 2 ? 1 : 0, dt) * k;
    pose({ dt, o, ph, go, run, k, sniff, yw, chew, cram, sip, lick, joy, slp, keen, fear, hr, me, bt, str, strain, shut, tw, gr, pit0: pit, wear, wv, dip: Math.max(low, dg * .45, Math.max(0, -ac) * .3) });
    // 星星绕着头转。鼠眼里看不到自己的头，就让它们从眼前飘过去
    const dz = o.dizzy || 0; stars.visible = dz > .05; if (dz) stars.children.forEach((q, i) => { const a = (calmMotion ? 0 : t * 3.6) + i * TAU / 3, e = o.eye > .5; q.position.set(Math.sin(a) * (e ? 4 : 2.5), (e ? 2.9 : 3.9) + Math.sin(a * 2 + i) * .22, (e ? 1.5 : 1.7) + Math.cos(a) * (e ? 4 : 1.7)); q.scale.setScalar((e ? .62 : .95) * dz); });
    // 洗脸时这只爪子在哪：舔爪子时捧在嘴边，别的时候贴着脸；轮到另一边时它也在鼻子边上小幅地搓。朝向写在 pawQ 里
    const washing = d => { const C = swipe(d, W.v[d], .1 + W.up[d]); if (W.lick > .01) { C.lerp(on3('head', d * .3, MT + .24 + .1 * Math.sin(t * 40 + d), 4.6), W.lick); } return C; };
    // 脚：对角线迈步；摊平时四肢往外滑开；站起来时前爪收在胸口；洗脸时搓脸
    feet.forEach((q, i) => {
      const { s: d, f } = q.userData, st = U.uSt.value, cl = !!o.climb, a = ph + (f ? 0 : .5) + ((d > 0) === !!f ? 0 : Math.PI), x0 = d * (f ? .84 : lerp(1.84, 1.38, G0.w)), z0 = (f ? lerp(1.72, 1.8, G0.w) - ac * .5 : lerp(-1.75, -1.95, G0.w)) /* 平时的镜头在正后方：后脚要从屁股底下露出半截，不然整局都看不见脚 */ * st, g0 = cl ? ZERO : G0.step(i, f, x0, z0);
      let ow = 0; const J = fj[i], ju = J.t * J.t * (3 - 2 * J.t), pl = f && d === side ? pawUp : 0; let x = x0 + g0.x + d * lerp(J.a, J.x, ju) + d * .06 * pl, z = z0 + g0.z + lerp(J.b, J.z, ju) + .5 * pl, y = g0.y + Math.sin(J.t * Math.PI) * .26 + .85 * pl, rx = g0.rx + .8 * pl, ry = d * (f ? .12 : lerp(.42, .12, G0.w * .7)), rz = 0; if (cl) { const am = 1.5 * go; y = Math.max(0, Math.sin(a)) * (.35 + run * .4) * go; z += Math.cos(a) * am; rx = Math.max(0, Math.sin(a)) * .5 * go; }
      const m = U.uMe.value; x += d * m * (f ? 2.75 : .6); z += m * (f ? .4 : -3.2); q.scale.set(1, 1 - .72 * clamp(m, 0, 1), 1); if (!f) { ry = lerp(ry, Math.PI - d * .35, clamp(m, 0, 1)); } else ry += d * m * .75;
      if (o.air) { const e = Math.min(1, Math.abs(o.air) * 1.6); z += (f ? .75 : -1.15) * e; y += (f ? .5 : -.25) * e; rx += (f ? -.5 : .55) * e; } // 腾空：前爪往前够，后腿往后蹬直
      if (dg > .3 && !f) { const e = (t % 1.25) / 1.25, w = e > .8 ? Math.sin((e - .8) / .2 * Math.PI) * dg : 0; z -= w * 1.1; y += w * .45; rx += w * .8; }
      if (dg && f) { const e = t * 38 + (d > 0 ? Math.PI : 0); z += (.95 + Math.cos(e) * .85) * dg; y += Math.max(0, Math.sin(e)) * .5 * dg; x -= d * .25 * dg; rx += (.25 - Math.cos(e) * .5) * dg; }
      if (up > .02) { const e = t * (f ? 14 : 17) + i * 1.9, w = .35 + .65 * Math.max(ba.wr, 0); x = lerp(x, d * (f ? .95 : 1.45), up); y = lerp(y, -.3 + Math.sin(e) * .42 * w, up); z = lerp(z, (f ? 2.3 : -1.1) + Math.cos(e) * .6 * w, up); rx += up * (f ? .5 : -.4) + up * Math.sin(e) * .5 * w; } // 四脚朝天乱蹬
      if (low && f) { z += low * 1.15; x += d * low * .3; } /* 头伸出去了，前爪也跟着撑到前面，不然整只趴在下巴上 */ if (str && f) { z += str * 1.1; x += d * str * .15; } // 伸懒腰：前爪往前够
      if (o.reach && f) { const e = o.scr ? Math.sin(t * 21 + (d > 0 ? Math.PI : 0)) * .5 : 0; y += (1.9 + e) * o.reach; z += .9 * o.reach; rx -= 1.1 * o.reach; }
      if (f) { const c = clamp((U.uCk.value.x + U.uCk.value.y) / 2, 0, 1); x += d * .35 * c; z += 1.15 * c; } // 腮帮子鼓起来会盖住前脚，看着像悬空，所以前脚往外、往前站一点
      const R = U.uRe.value; if (R > .02 && f) { // 前爪缩在胸口：胳膊埋进胸毛里，只露出垂下来的小爪子；胳膊整条露出来会像挂着两条腿
        const w = clamp(R / (wash || gr || seat ? .6 : 1.1), 0, 1) * (1 - sip) * (1 - itch), e = wash ? Math.sin(t * 13 + d * .6) : 0, C = on3('chest', d * .6, -.35 - .55 * ss(.7, 1.05, R), 1.15 - .3 * ss(.7, 1.05, R)), H = hold ? on3('head', d * .56, MT - 1.1 + .5 * ss(1, 4.5, eT) + gnaw * e * .06, 4.8) /* 两边捧着，中间露出瓜子；瓜子短了手也跟着往上 */ : cram > .15 ? on3('head', d * (.42 + .95 * (o.held || 0)), MT - .8 + e * .12 - .3 * (o.held || 0), 4.45 + .55 * (o.held || 0)) /* 塞吃的：两只爪子捧在嘴边，东西越大张得越开（held：捧着的东西半边有多宽） */ : wOn ? washing(d) : on3('head', d * .8, MT - .55 + e * .5, 4.45); C.lerp(H, wash * (1 - wK * .85)); if (gr) C.lerp(on3('head', d * .62, .95 + gl * .35, 3.95), gr * (1 - pk * .6)); /* 两只小爪子扒着毛，跟着舌头一起往上捋 */ x = lerp(x, C.x, w); y = lerp(y, C.y, w); z = lerp(z, C.z, w); rx = lerp(rx, .5 - wash * 1.3 * (1 - wK), w); ry = lerp(ry, -d * .25, w); q.scale.setScalar(1 - .16 * w); if (wOn) { oq.copy(pawQ); ow = w * wash * (1 - wK); } /* 手心贴着脸 */ }
      if (R > .02 && !f) { z += R * 1.62; ry = lerp(ry, d * .42, R); q.scale.y = 1 - .34 * Math.min(1, R); } // 坐在屁股上，后脚从肚子底下伸出来
      if (sip > .01 && f) { const C = on3('head', d * .5, MT - 1.05 + lick * .08, 4.2); x = lerp(x, C.x, sip); y = lerp(y, C.y, sip); z = lerp(z, C.z, sip); rx = lerp(rx, -.85, sip); ry = lerp(ry, -d * .5, sip); q.scale.setScalar(1 - .16 * sip); } // 两只前爪捧着水嘴
      if (o.nz && o.nz.kick * d > .05 && !f) { const e = Math.max(0, Math.sin(t * 40)) * Math.abs(o.nz.kick); y += e * .55; z += e * .35; } // 挠到耳朵后面那个地方，后腿会自己跟着蹬
      if (itch > .01 && !f && d > 0) { { const e = t * 58, C = on3('head', AX + .72, AY - .95 + Math.sin(e) * .3 * itv, AZ - .1 + Math.cos(e) * .2 * itv), Z = V3(-.18, .78 + .2 * Math.sin(e + .9) * itv, .5).normalize(), Y = V3(.95, .1, -.15); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); oq.setFromRotationMatrix(bm.makeBasis(V3().crossVectors(Y, Z), Y, Z)).premultiply(wq0.setFromRotationMatrix(Bo('head').W)); ow = itch; /* 脚底贴着头，趾尖勾在耳朵后面 */ x = lerp(x, C.x, itch); y = lerp(y, C.y, itch); z = lerp(z, C.z, itch); } } // 后腿够到耳朵后面，一秒九下
      { const ta = U.uTw.value.x > .05 ? U.uTw.value.x * Math.sin(U.uTw.value.y - z * .55) * .5 : 0; if (ta) { const [a, b] = tr(x, y - 1.6, ta); x = a; y = up > .02 ? b + 1.6 : Math.max(0, b + 1.6); } } // 抖毛、蹭背时脚跟着身子一起扭，不然像掉下来的
      if (o.edge && f && o.edge.w > .01) { const w = o.edge.w, C = V3(d * 1.45, o.edge.y + .1, o.edge.z).sub(inner.position).applyAxisAngle(V3(1, 0, 0), ti).divideScalar(SC); x = lerp(x, C.x, w); y = lerp(y, C.y, w); z = lerp(z, C.z, w); rx = lerp(rx, ti, w); ry = lerp(ry, 0, w); } // 吊在边上：前爪一直钉在边沿，身子怎么晃它都不动
      const pn = o.pin && o.pin(d, f); // 爬：爪子钉在布上、边上、天窗上，身子从它旁边过去。{ x, y, z } 以脚下为原点，a 爪子下面那个面有多陡（0 平地，π/2 墙，再大就是天花板），w 钉得多牢
      if (pn && pn.soft) pn.w *= 1 - Math.max(f ? clamp(R * 3, 0, 1) : 0, d > 0 ? itch : 0, sip); /* 只是踩着（坐在手心里）：要洗脸、挠痒时，那只爪子照样抬得起来 */
      if (pn && pn.w > .01) { const w = pn.w, C = V3(pn.x, pn.y, pn.z + (pn.soft && !f ? 1.5 * Math.min(1, R) * SC : 0) /* 在手心里坐起来：后脚跟着往前收到肚子底下，钉在原地的话会从屁股后面戳出一截 */).sub(inner.position).applyQuaternion(iq.copy(inner.quaternion).invert()).divideScalar(SC); x = lerp(x, C.x, w); y = lerp(y, C.y, w); z = lerp(z, C.z, w); rx = lerp(rx, ti - pn.a, w); ry = lerp(ry, pn.ry || 0, w); q.scale.lerp(one, w); }
      { const w = pn ? 1 - pn.w : 1; y -= (bob / SC + z * pit + x * rol) * w; rx += pit * w; } /* 身子一颠一歪，踩着地的脚不跟着动 */ y += z * z * SC * (o.bowl || 0); q.position.set(x + (cl ? U.uBe.value * z * z * .05 * (1 - (pn ? pn.w : 0)) : U.uBe.value * z * z * .05 * (1 - G0.w) * (1 - (pn ? pn.w : 0))), y, z); q.rotation.set(rx, ry, rz); if (ow > .001) q.quaternion.slerp(oq, ow); paw(q, dt, o.warp, Math.abs(o.speed || 0)); { const wf = f ? ez(wash) * (1 - wK) : 0; limbIK(d > 0 ? 1 : 0, f, q, Math.max(1 + .5 * wf, pn ? 1 + (f ? .75 : .45) * pn.w : 1), wf, wOn ? 1 - W.lick : 0); }
    }); upload(); gripM.copy(on3('head', 0, MT - .35, 4.3)); gripD.copy(on3('head', 0, MT - .55, 5.3)).sub(gripM).normalize();
    if (snack) { const e = hold * ss(.15, .45, eT); nutK = lerp(nutK, e > .3 ? 1 : 0, Math.min(1, dt * 20)); snack.visible = show && nutK > .05; if (snack.visible) { const q = on3('head', 0, MT - .1, 4.5).applyMatrix4(G), l = 1 - .7 * clamp((eT - .6) / 3.9, 0, 1); snack.position.copy(q); snack.rotation.set(-U.uHd.value.x - .62 + gnaw * Math.sin(t * 15) * .06, Math.sin(eT * 1.3) * .5, 0); snack.scale.set(.92 * nutK, .86 * nutK * l, .92 * nutK); } } // 瓜子尖一直抵在嘴边，越啃越短
  }
  // 三种显示方式：全身；只留影子（鼠眼视角里能看见自己的影子）；完全不见
  let show = true; const gripM = new T.Vector3(), gripD = new T.Vector3(0, 0, 1); function mode(m) { g.visible = m !== 'none'; show = m === 'full'; skin.forEach((q, i) => { q.visible = show || !i; }); const b = skin[0].material; b.colorWrite = b.depthWrite = show; extra.forEach(q => q.visible = show); feet.forEach(q => q.visible = show); }
  const bump = v => { if (!Number.isFinite(v)) return; /* 坏掉的弹簧不会自己好，整只就画不出来了 */ s.sq.v -= v; s.st.v += v * .3; };
  // 星星始终正面朝镜头，侧过来就成了一根棍子
  const sq = new T.Quaternion(), faceTo = cam => { if (!stars.visible) return; g.getWorldQuaternion(sq).invert().multiply(cam.quaternion); stars.children.forEach((q, i) => { q.quaternion.copy(sq); q.rotateZ(calmMotion ? 0 : Math.sin(t * 5 + i * 2) * .35); }); };
  /* 嘴边那一点在世界里的位置：捧着的东西跟着它走。ahead 往前多远，up 往上多少 */ const mouth = (v, ahead = 0, up = 0) => { v.copy(gripM).addScaledVector(gripD, ahead); v.y += up; inner.updateWorldMatrix(true, false); return v.applyMatrix4(inner.matrixWorld); };
  // 身上某一点在世界里的位置（建模坐标 + 跟哪根骨头走）。手指摸在哪、毛压在哪，都问它
  const at = (v, n, x, y, z) => { inner.updateWorldMatrix(true, false); return v.copy(soft(on3(n, x, y, z).applyMatrix4(G), ss(.4, 2.4, z))).applyMatrix4(inner.matrixWorld); };
  return { mouth, at, faceTo, BATH, COATS, dye, limb, get coat() { return coat; }, lift, g, tick, mode, bump, get gait() { return { gp, gv, gw }; }, rig: { bones, ID, legs, ears }, hold: m => { m.position.y = -.9; /* 挪位置，不挪模型本身：条纹是按模型坐标画的 */ snack = new T.Group(); snack.add(m); snack.visible = false; inner.add(snack); }, get act() { return act; }, force: a => { act = a; actT = 0; idle = 3; if (a === 'shake') shake = 1; }, U, wm, feet, doShake: () => shake = 1 };
})();
