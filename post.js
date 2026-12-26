/* 后期：接触阴影、木地板倒影 → 叠上自己的身体 → 辉光 + 近视虚化 → 调色、抗锯齿。
   仓鼠是近视眼：十厘米外就开始糊，三十厘米外只剩色块。声波扫过的地方会临时变清楚（见 sense.js）。
   第三人称时从仓鼠身上量远近（ctr），不从镜头量：看不清的是它，不是相机。 */
const Post = (() => {
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const cam = new T.Camera(), sc = new T.Scene(), quad = new T.Mesh(tri); quad.frustumCulled = false; sc.add(quad);
  const pass = (f, u) => new T.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;\n' + f, depthTest: false, depthWrite: false });
  const DEP = 'uniform sampler2D tD;uniform vec2 nf,px;uniform vec2 pr;float Z(vec2 u){float d=texture2D(tD,u).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}vec3 P(vec2 u){u=(floor(u/px)+.5)*px;float z=Z(u);return vec3((u*2.-1.)*pr*z,-z);}';
  const ao = pass(DEP + `void main(){vec2 v=v-px*.5;vec3 p=P(v);float z=-p.z;if(z>700.){gl_FragColor=vec4(1.,z,0.,1.);return;}
    vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,d=p-P(v-vec2(0.,px.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float R=clamp(z*.16,1.2,16.),rs=R/(z*pr.y*2.),an=(mod(floor(gl_FragCoord.x),4.)+mod(floor(gl_FragCoord.y),4.)*4.)/16.*6.283,o=0.;
    for(int i=0;i<12;i++){float k=(float(i)+.6)/12.;an+=2.4;vec2 u=v+vec2(cos(an)*pr.y/pr.x,sin(an))*rs*k;vec3 q=P(u)-p;float l=dot(q,q);o+=max(0.,dot(q,N)-.012*z*.4-.03)/(l+.15)*R*max(0.,1.-l/(R*R));}
    gl_FragColor=vec4(clamp(1.-o*.17,0.,1.),z,0.,1.);}`, { tD: null, nf: new T.Vector2(), px: new T.Vector2(), pr: new T.Vector2() });
  // 遮蔽在半分辨率算好、模糊好（红=遮蔽，绿=深度），全分辨率只取 4 次
  const aoB = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,v).xy;float s=0.,w=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 a=texture2D(t,v+(vec2(float(i),float(j))-.5)*px).xy;float k=exp(-abs(a.y-c.y)/(c.y*.03+.01));s+=a.x*k;w+=k;}gl_FragColor=vec4(w>.01?s/w:c.x,c.y,0.,1.);}`, { t: null, px: new T.Vector2() });
  /* 夜里打过蜡的木地板：映出小夜灯、门缝、笼子和仓鼠自己。只算地板（世界高度约等于 0 的地方），毛、地毯、木屑、布都不反光，
     亮的和哑的摆在一起才看得出材质。沿着反射方向在画面里找，找不到就不画——贴地看时要映的东西几乎都在画面里。
     每个像素按木纹方向抖一点再抹匀，所以是蒙蒙的，越远的东西越糊。 */
  const ref = pass(DEP + `uniform sampler2D tC;uniform mat4 cw,vw;uniform float amt;
    float h2(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
    void main(){float z=Z(v);gl_FragColor=vec4(0.,0.,0.,z);if(z>420.)return;vec3 p=P(v);vec4 w=cw*vec4(p,1.);if(abs(w.y)>.1)return;
      vec3 e=w.xyz-cw[3].xyz,d=normalize(e);float c=-d.y,F=.045+.955*pow(1.-c,5.);if(F<.02)return;
      float id=mod(floor(gl_FragCoord.x),4.)+mod(floor(gl_FragCoord.y),4.)*4.,j=fract(id*.618+.13),k=fract(id*.382+.4),g=(n2(w.xz*vec2(.9,14.))-.5)*exp(-z*.03);
      /* 抖的是木头表面的朝向，不是反射方向：贴地看时亮点会自然拉成一条竖的 */vec3 n=normalize(vec3((k-.5)*.06,1.,(k-.5)*.06+g*.05)-vec3(d.x,0.,d.z)*(j*j-.18)*.2),r=reflect(d,n);if(r.y<.003)return;vec3 q=(vw*vec4(r,0.)).xyz,s=p,hit=vec3(0.);float l=.35+.3*j,ok=0.;
      for(int i=0;i<30;i++){vec3 a=s+q*l;s=a;l*=1.17;if(-s.z<nf.x)break;vec2 u=s.xy/(-s.z*pr)*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float f=-s.z-Z(u);
        if(f>0.&&f<l*1.6+.6){vec3 lo=s-q*l/1.17,hi=s;for(int b=0;b<4;b++){vec3 m=(lo+hi)*.5;vec2 t=m.xy/(-m.z*pr)*.5+.5;if(-m.z>Z(t))hi=m;else lo=m;}u=hi.xy/(-hi.z*pr)*.5+.5;vec2 b=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(0.),vec2(.06),1.-u);hit=min(texture2D(tC,u).rgb,vec3(1.6));ok=b.x*b.y;break;}}
      gl_FragColor=vec4(hit*ok*F*amt*(.7+.6*n2(w.xz*vec2(.12,2.2))),z);}`, { tD: null, tC: null, nf: new T.Vector2(), px: new T.Vector2(), pr: new T.Vector2(), cw: new T.Matrix4(), vw: new T.Matrix4(), amt: 0 });
  const refB = pass(`uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,v);vec3 s=vec3(0.);float w=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec4 a=texture2D(t,v+(vec2(float(i),float(j))-.5)*px);float k=exp(-abs(a.a-c.a)/(c.a*.05+.02));s+=a.rgb*k;w+=k;}gl_FragColor=vec4(w>.01?s/w:c.rgb,c.a);}`, { t: null, px: new T.Vector2() });
  const mix = pass(DEP + `uniform sampler2D tC,tA,tR;uniform float foc,ring,rf,rod;uniform vec4 tq;uniform vec3 td;uniform vec2 rng;uniform vec4 wv[4],ctr;uniform vec2 wk[4];void main(){float z=Z(v),s=0.,w=.0001,ho=0.;vec4 C=texture2D(tC,v);/* 挡住仓鼠的东西是打网点变透的（见 world.js 的 HOLE）。网点正好 4×4 一轮，取这一轮的平均就是真正的半透明 */vec4 M=.25*(texture2D(tC,v+px*vec2(-.5,-.5))+texture2D(tC,v+px*vec2(1.5,-.5))+texture2D(tC,v+px*vec2(-.5,1.5))+texture2D(tC,v+px*vec2(1.5,1.5)));if(M.a>1.02&&abs(C.a-.5)>.1){C=vec4(M.rgb,1.);ho=1.;for(int i=0;i<16;i++)z=min(z,Z(v+px*vec2(mod(float(i),4.)-1.,floor(float(i)/4.)-1.)));}for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec2 a=texture2D(tA,v+mix(o*px*.75,o*px+px*.5,ho)).xy;float k=mix(exp(-abs(a.y-z)/(z*.03)),1.,ho)/* 网点里远近相间，角落阴影也只取平均，不然又印出一片点 */;s+=a.x*k;w+=k;}
    float a=w>.01?s/w:1.;if(abs(C.a-.8)<.04)a=mix(a,1.,.78);/* 饲主的脸（透明度写成 .8 打招呼）：嘴唇、眼皮那么浅的起伏也被当成角落描黑，看着像皱纹 */vec3 c=C.rgb;c*=mix(vec3(1.),mix(vec3(.16,.1,.13),vec3(1.),a),.86);if(rf>0.){vec4 R=texture2D(tR,v);c+=R.rgb*exp(-abs(R.a-z)/(z*.05));}
    /* 夜里眼睛的样子：光很弱的地方看不太出颜色，只剩发蓝的灰；灯照亮的地方颜色照旧。
       月光照亮的地方也收一点：月光打在橙色木地板上，照实算是肉粉色，看着不像夜里。靠红蓝之比认出哪里是暖灯照的（红是蓝的好几倍），那里不动；
       手电的光锥里也不动，照到的东西要一下子有颜色，才像被发现了。仓鼠自己（透明度记成 .5）只收三分之一：花色是玩家挑的，再黑也要认得出来。 */
    if(rod>0.){float Y=dot(c,vec3(.3,.55,.15)),wm=smoothstep(1.4,7.,c.r/(c.b+.002));if(tq.w>0.){vec3 h=vec3((v*2.-1.)*pr*z,-z)-tq.xyz;wm=max(wm,smoothstep(tq.w,mix(tq.w,1.,.35),dot(normalize(h),td)));}c=mix(c,dot(c,vec3(.18,.52,.30))*vec3(.56,.84,1.42),rod*(abs(C.a-.5)<.1?.34:1.)*max(.8*(1.-smoothstep(.015,.20,Y)),.46*(1.-wm)*(1.-smoothstep(.26,.6,Y))));}
    vec3 p=vec3((v*2.-1.)*pr*z,-z);float clr=0.,rg=0.;for(int i=0;i<4;i++){if(wk[i].x>0.){float d=distance(p,wv[i].xyz),t=(wv[i].w-d)/200.,f=wk[i].x*(1.-smoothstep(.6,1.,d/wk[i].y));clr=max(clr,f*smoothstep(0.,.14,t)*exp(-max(t-.7,0.)*1.5));rg+=f*exp(-t*t*160.)+f*.4*exp(-(t-.16)*(t-.16)*300.);}}
    c=c*(1.+rg*ring*.9)+vec3(.020,.026,.032)*rg*ring;gl_FragColor=vec4(c,1.-smoothstep(rng.x,rng.y,mix(z,distance(p,ctr.xyz),ctr.w))*foc*(1.-clr));}`, { tD: null, tC: null, tA: null, tR: null, rf: 0, rod: 0, tq: new T.Vector4(), td: new T.Vector3(), nf: new T.Vector2(), px: new T.Vector2(), pr: new T.Vector2(), foc: .75, ring: 1, rng: new T.Vector2(90, 420), ctr: new T.Vector4(), wv: [0, 1, 2, 3].map(() => new T.Vector4()), wk: [0, 1, 2, 3].map(() => new T.Vector2()) });
  const blur = pass('uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,v)*.227;c+=(texture2D(t,v+d*1.385)+texture2D(t,v-d*1.385))*.316;c+=(texture2D(t,v+d*3.23)+texture2D(t,v-d*3.23))*.0703;gl_FragColor=min(c,vec4(12.));}', { t: null, d: new T.Vector2() });
  /* 近视的虚化：像真镜头那样，每个点散成一个圆盘，不是抹成一团雾。圆盘能留住大轮廓——床是床、窗是窗、灯是一个圆圆的光斑，
     细节一样看不清（圆盘多大就有多看不清），但画面是好看的，不像玻璃上起了雾。
     dn 缩小：只取本来就糊的点，近处清楚的东西不许混进来，否则胡须和栏杆周围会有一圈重影。
     bok 在圆盘里均匀取点：一个点够糊、散得到这里才算数；亮的点分量重一点，灯才会散成光斑。fill 把取点之间的缝抹平。 */
  const dn = pass('uniform sampler2D t;uniform vec2 d;void main(){vec3 s=vec3(0.);float n=0.,A=0.;for(int i=0;i<4;i++){vec4 c=texture2D(t,v+d*vec2(i<2?-1.:1.,i==0||i==2?-1.:1.));float w=1.02-clamp(c.a,0.,1.);s+=min(c.rgb,vec3(12.))*w;n+=w;A+=c.a;}gl_FragColor=vec4(s/n,A*.25);}', { t: null, d: new T.Vector2() });
  const bok = pass(`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,v);float r=1.-clamp(c.a,0.,1.);vec3 s=c.rgb*.02;float n=.02;
    for(int i=0;i<${LITE ? 28 : 44};i++){float f=float(i)+.5,k=sqrt(f/${LITE ? '28.' : '44.'}),a=f*2.399963;vec4 q=texture2D(t,v+vec2(cos(a),sin(a))*k*r*d);float w=smoothstep(k*r-.22,k*r+.04,1.-q.a)*(1.+.4*min(3.,max(q.r,q.b)))*(.8+.35*k*k);s+=q.rgb*w;n+=w;}gl_FragColor=vec4(s/n,c.a);}`, { t: null, d: new T.Vector2() });
  const fill = pass('uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,v)*.25;c+=(texture2D(t,v+vec2(d.x,0.))+texture2D(t,v-vec2(d.x,0.))+texture2D(t,v+vec2(0.,d.y))+texture2D(t,v-vec2(0.,d.y)))*.125;c+=(texture2D(t,v+d)+texture2D(t,v-d)+texture2D(t,v+vec2(d.x,-d.y))+texture2D(t,v+vec2(-d.x,d.y)))*.0625;gl_FragColor=c;}', { t: null, d: new T.Vector2() });
  // 先调色成普通图像，再做抗锯齿
  const fin = pass(`uniform sampler2D t,q,e;uniform float ex,vg,cool,far,dich;uniform vec2 uK;
    vec3 A(vec3 c){float m=max(c.r,max(c.g,c.b))*ex;if(m>uK.x)c*=(uK.x+(m-uK.x)/(1.+(m-uK.x)/uK.y))/m;/* 太阳直射的地方先压一压：不然手和背毛会亮成一片白，看不见皮肤和毛 */c*=ex/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081;c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b);return clamp(c,0.,1.);}
    void main(){vec4 c=texture2D(t,v);vec3 b=texture2D(e,v).rgb;b=mix(vec3(dot(b,vec3(.3,.55,.15))),b,.45);/* 光晕去掉一半颜色：橙色的毛晕到黑眼珠上会变成红眼 */float k=1.-clamp(c.a,0.,1.);vec3 r=mix(mix(c.rgb,texture2D(q,v).rgb,min(1.,k*(1.+far))),b,smoothstep(.6,1.,k)*far*.22)+b*.055+max(b-1.1,0.)*.35;
      r=A(r);r=mix(r*12.92,1.055*pow(r,vec3(.41666))-.055,step(.0031308,r));
      vec2 w=v-.5;r*=1.-dot(w,w)*vg;r=mix(r,r*r*(3.-2.*r),.18);float l=dot(r,vec3(.3,.59,.11));r=mix(vec3(l),r,mix(cool,1.06,smoothstep(-.06,.12,r.r-r.b)));float M=dot(r,vec3(.10,.78,.12));r=mix(r,vec3(M*.72+r.b*.16,M*.97,M*.22+r.b*.84),dich);l=mix(l,M,dich);gl_FragColor=vec4(r+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.,l);}`, { t: null, q: null, e: null, uK: new T.Vector2(.72, .7), ex: 1.05, vg: .55, cool: .85, far: 0, dich: 0 });
  const aa = pass(`uniform sampler2D t;uniform vec2 px;
    void main(){vec4 M=texture2D(t,v);vec3 m=M.rgb;float a=texture2D(t,v-px).a,b=texture2D(t,v+px*vec2(1.,-1.)).a,c=texture2D(t,v+px*vec2(-1.,1.)).a,d=texture2D(t,v+px).a,o=M.a,lo=min(o,min(min(a,b),min(c,d))),hi=max(o,max(max(a,b),max(c,d)));
      if(hi-lo>.045){vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=1./(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008));g=clamp(g*r,-8.,8.)*px;vec4 A1=.5*(texture2D(t,v-g*.1667)+texture2D(t,v+g*.1667)),B=A1*.5+.25*(texture2D(t,v-g*.5)+texture2D(t,v+g*.5));m=B.a<lo||B.a>hi?A1.rgb:B.rgb;}gl_FragColor=vec4(m,1.);}`, { t: null, px: new T.Vector2() });
  let R = []; const a = new T.Vector3(), b = new T.Vector3();
  const rt = (w, h, depth) => { const r = new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: depth === 3 ? T.UnsignedByteType : T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: depth === 1 || depth === 2, stencilBuffer: false }); if (depth === 2) { r.depthTexture = new T.DepthTexture(r.width, r.height); r.depthTexture.type = T.UnsignedIntType; } R.push(r); return r; };
  const like = n => { const r = rt(n, n, 2); R.pop(); return r; }; // 和主画面同一种规格的方形画布，开场预热用（见 game.js 的 inch）
  let A, B, O, O2, S1, S2, L, q1, q2, e1, e2; const gloss = { value: 0 };
  function size(w, h) { R.forEach(r => { r.depthTexture?.dispose(); r.dispose(); }); R = []; A = rt(w, h, 2); B = rt(w, h, 1); O = rt(w / 2, h / 2); O2 = rt(w / 2, h / 2); S1 = rt(w / 2, h / 2); S2 = rt(w / 2, h / 2); L = rt(w, h, 3); q1 = rt(w / 4, h / 4); q2 = rt(w / 4, h / 4); e1 = rt(w / 12, h / 12); e2 = rt(w / 12, h / 12); }
  function run(ren, m, to) { quad.material = m; ren.setRenderTarget(to); ren.render(sc, cam); }
  function render(ren, scene, camera, bs, bcam) {
    ren.setRenderTarget(A); ren.clear(); ren.render(scene, camera);
    const w = A.width, h = A.height, ty = Math.tan(camera.fov * Math.PI / 360);
    for (const m of [ao, ref, mix]) { m.uniforms.tD.value = A.depthTexture; m.uniforms.nf.value.set(camera.near, camera.far); m.uniforms.pr.value.set(ty * camera.aspect, ty); m.uniforms.px.value.set(1 / w, 1 / h); }
    run(ren, ao, O); aoB.uniforms.t.value = O.texture; aoB.uniforms.px.value.set(1 / O.width, 1 / O.height); run(ren, aoB, O2); mix.uniforms.rf.value = gloss.value; { const t = api.torch, u = mix.uniforms; u.tq.value.w = 0; if (t && t.intensity > 0) { u.tq.value.set(...a.copy(t.position).applyMatrix4(camera.matrixWorldInverse).toArray(), Math.cos(t.angle)); u.td.value.copy(b.copy(t.target.position).applyMatrix4(camera.matrixWorldInverse)).sub(a).normalize(); } } if (gloss.value > 0) { const u = ref.uniforms; u.tC.value = A.texture; u.cw.value.copy(camera.matrixWorld); u.vw.value.copy(camera.matrixWorldInverse); u.amt.value = gloss.value; run(ren, ref, S1); refB.uniforms.t.value = S1.texture; refB.uniforms.px.value.set(1 / S1.width, 1 / S1.height); run(ren, refB, S2); refB.uniforms.t.value = S2.texture; refB.uniforms.px.value.multiplyScalar(2.6); run(ren, refB, S1); mix.uniforms.tR.value = S1.texture; }
    mix.uniforms.tC.value = A.texture; mix.uniforms.tA.value = O2.texture; ren.setRenderTarget(B); ren.clear(); run(ren, mix, B);
    const bl = (s, d, x, y, m = blur) => { m.uniforms.t.value = s.texture; m.uniforms.d.value.set(x, y); run(ren, m, d); };
    { const r = .010 + .024 * fin.uniforms.far.value; bl(B, q2, 1 / w, 1 / h, dn); bl(q2, q1, r * h / w, r, bok); bl(q1, q2, 1.1 / q1.width, 1.1 / q1.height, fill); } bl(q2, e1, 1.3 / e1.width, 0); bl(e1, e2, 0, 1.3 / e1.height); bl(e2, e1, 2.2 / e1.width, 0); bl(e1, e2, 0, 2.2 / e1.height);
    if (bs) { // 自己的身体最后画，不参与虚化
      ren.setRenderTarget(B); ren.clearDepth(); ren.render(bs, bcam); }
    fin.uniforms.t.value = B.texture; fin.uniforms.q.value = q2.texture; fin.uniforms.e.value = e2.texture; run(ren, fin, L); for (const f of api.over) f(ren, L, camera, A.depthTexture); aa.uniforms.t.value = L.texture; aa.uniforms.px.value.set(1 / w, 1 / h); run(ren, aa, null);
  }
  // over：调完色之后再画的东西（香气、自己的脚印）。所以它不会被近视糊掉，色盲模式也不会把它变灰
  const api = { size, like, render, fin, mix, gloss, over: [] }; return api;
})();
