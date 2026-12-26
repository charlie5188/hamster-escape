/* 仓鼠的感官：眼睛管脚下，耳朵管她在哪，鼻子管吃的在哪。三样不重叠，才值得同时存在。
   感官是仓鼠的，不是镜头的：换成第三人称也一样看不清、一样听和闻，只是圆心从镜头挪到它身上。
   否则按一下 V 就等于开了透视，近视、声音、气味都白做了。
   - 眼睛：鼻子跟前十厘米清楚，三十厘米外只剩色块（虚化在 post.js，距离在 game.js 的 sight()）。
     真仓鼠的视力约是人的百分之一（能分辨 0.5 周/度），没人量过“几厘米”；大的形状和动静远处也看得到，所以留着色块。
   - 耳朵：每个声音从它的位置放出一圈声波。扫过的地方会清楚一两秒，再糊回去。
     所以“看清远处”不是走过去看，而是停下来等声音：她的呼噜每响一次，房间就亮出来一次。
   - 弧线：屏幕中央一圈，指向声音来的方向，越响越宽越亮。声波往你这边收，不是往外炸，
     也不用红色：这是“听见了”，不是“挨打了”。
   - 只画和决定有关的声音：她（呼噜、翻身、脚步）、手机、家（水壶滴水、跑轮）。
     鸟叫虫鸣只分左右，不画弧线，否则满屏都是，玩家就不看了。
   原型捷径：声波不会被墙和家具挡住；仓鼠自己发出的声音也不画。 */
const Sense = (() => {
  const N = 4, SPEED = 200, TAU = Math.PI * 2, NS = 'http://www.w3.org/2000/svg', waves = [], v = new T.Vector3(), C = (x, a, b) => Math.min(b, Math.max(a, x));
  const u = Post.mix.uniforms, svg = document.getElementById('ears'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arcs = Array.from({ length: N }, () => { const g = document.createElementNS(NS, 'g'), p = [0, 1, 2].map(() => g.appendChild(document.createElementNS(NS, 'path'))); g.style.opacity = 0; svg.appendChild(g); return { g, p, w: -1 }; });
  // 两头尖、中间厚的月牙：外弧半径 r，内弧更平一点
  const crescent = (r, a, th) => { const x = Math.sin(a) * r, y = -Math.cos(a) * r, h = r - r * Math.cos(a) - th, R = (x * x + h * h) / (2 * Math.max(h, .01)); return `M${-x} ${y}A${r} ${r} 0 0 1 ${x} ${y}A${R} ${R} 0 0 0 ${-x} ${y}Z`; };
  let lz = 0;
  function hear(p, loud) { if (waves.length === N) waves.shift(); waves.push({ p: p.isVector3 ? p.clone() : new T.Vector3(...p), loud, t: 0, R: 130 + loud * 270 }); }
  // ear：耳朵有多灵（0–1），k：整体显隐，me：仓鼠在哪，tz：第三人称的程度（弧线的圆心跟到仓鼠身上）
  function tick(dt, cam, yaw, ear, k, me = cam.position, tz = 0) {
    if (tz !== lz || tz > 0) { lz = tz; v.set(me.x, me.y, me.z).project(cam); svg.style.left = 50 + v.x * 50 * tz + '%'; svg.style.top = 50 - v.y * 50 * tz + '%'; svg.style.scale = 1 - .3 * tz; }
    for (const w of waves) w.t += dt; while (waves.length && waves[0].t > waves[0].R / SPEED + 3.4) waves.shift();
    for (let i = 0; i < N; i++) {
      const w = waves[i], a = arcs[i]; if (!w || k < .02) { u.wk.value[i].x = 0; if (a.on) { a.g.style.opacity = 0; a.on = false; } continue; }
      v.copy(w.p).applyMatrix4(cam.matrixWorldInverse); u.wv.value[i].set(v.x, v.y, v.z, w.t * SPEED); u.wk.value[i].set((.3 + .7 * ear) * Math.min(1, .45 + w.loud * .6) * k, w.R);
      const dx = w.p.x - me.x, dz = w.p.z - me.z, d = Math.hypot(dx, dz), amp = w.loud * (1 - .65 * C(d / 340, 0, 1)), t = w.t / 1.9;
      const o = t >= 1 ? 0 : Math.min(1, t * 9) * Math.pow(1 - t, 1.3) * C(amp * 1.5, .12, 1) * (.4 + .6 * ear) * C((d - 6) / 14, 0, 1) * k; a.g.style.opacity = o.toFixed(3); a.on = true; if (!o) continue;
      a.g.setAttribute('transform', `rotate(${((yaw - Math.atan2(-dx, -dz)) / TAU * 360).toFixed(1)})`);
      const half = .22 + amp * .62; a.p.forEach((p, j) => { const q = calm ? .5 : (w.t * .85 + j / 3) % 1, r = 100 - q * 34; p.setAttribute('d', crescent(r, half * (1 - j * .12), 2.6 + amp * 6.5)); p.style.opacity = calm ? j ? 0 : 1 : (Math.sin(q * Math.PI) * .9).toFixed(2); });
    }
    u.ring.value = calm ? 0 : 1;
  }
  return { hear, tick, waves, clear() { waves.length = 0; } };
})();

/* 鼻子：一缕香气从吃的那边飘到你鼻尖，顺着走就能找到。
   - 不做成和声音一样的弧线：声音是一下子的，能指方向；气味是一直在的、慢的，得跟着走。
     两样长得一样，玩家就分不清“那边有危险”和“那边有吃的”。
   - 只画靠近你的这一截，不画到底：近视眼本来就看不远，也免得变成导航线，一出门就知道全屋的粮在哪。
   - 吃的在背后，香气会从那一侧绕过来；在高处就往上飘；埋在木屑里就从木屑里钻出来。
   - 越香的东西传得越远（奶酪最远，瓜子要凑近），颜色跟着吃的走。最多两缕，同一堆只出一缕：再多就成了雾，不知道该跟哪条。
   - 和耳朵用同一条规则：停下来最灵，跑起来几乎没有。不多加按键。
   - 香气只负责把你带到附近，不能盖住吃的本身：以前它在尽头最浓，刚好把食物包在里面，走到跟前反而找不着。
     现在走近了就散开，而且不管多浓，食物那一块永远留一个看得穿的洞（ho）。剩下几步交给 Glint。
     埋着的例外：它本来就看不见，香气要一直指到土面上。
   原型捷径：气味不受风和门缝影响，会穿过家具（被挡住的部分画得很淡）。 */
const Nose = (() => {
  const HO = 4, K = 2, M = 24, SS = 3, SN = 44, N = 16, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, C = (x, a, b) => Math.min(b, Math.max(a, x)), sm = x => { x = C(x, 0, 1); return x * x * (3 - 2 * x); };
  const KIND = { cheese: [190, '#ffd257'], cookie: [150, '#f4b273'], berry: [125, '#ff97a6'], peanut: [105, '#f2c787'], worm: [125, '#ffcf7a'], almond: [95, '#e9b28c'], sprout: [75, '#e6dc8e'], seed: [60, '#ff8a3d'], wind: [420, '#9fd4e6'] }; // 瓜子用暖橙：米色在米色的垫料上看不见，绿色又像毒气
  const sc = new T.Scene(), a = new T.Vector3(), b = new T.Vector3(), n0 = new T.Vector3(), slots = [], pt = Array.from({ length: M }, () => new T.Vector3());
  const U = { tD: { value: null }, nf: { value: new T.Vector2() }, res: { value: new T.Vector2() }, t: { value: 0 }, pj: { value: new T.Vector2() }, ho: { value: Array.from({ length: HO }, () => new T.Vector4()) }, hr: { value: new Array(HO).fill(3) } };
  for (let i = 0; i < K; i++) {
    /* 三根细细的烟丝，绕着同一条路松松地编在一起，往鼻尖流；里面夹着几粒慢慢飘的小亮点。
       以前是五十几团大大的雾，颜色又暖，叠起来像地毯上着了火，经过仓鼠时还会糊在它脸上。细了以后一眼看得出是“闻到的一缕”，也不挡东西。
       前面 SS*SN*2 个点是烟丝（sr 是 -1、-2、-3），后面每四个点是一粒亮点（sr 是 0–1 的随机数） */
    const g = new T.BufferGeometry(), uv = [], sr = [], ix = [], S0 = SS * SN * 2; for (let a = 0; a < SS; a++) for (let j = 0; j < SN; j++) { uv.push(-1, 0, 1, 0); sr.push(-1 - a, -1 - a); if (j) { const q = (a * SN + j) * 2; ix.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); } }
    for (let j = 0; j < N; j++) { const r = Math.random(), q = S0 + j * 4; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(q => { uv.push(...q); sr.push(r); }); ix.push(q, q + 1, q + 2, q, q + 2, q + 3); }
    for (const k of ['position', 'tan']) g.setAttribute(k, new T.BufferAttribute(new Float32Array((S0 + N * 4) * 3), 3)); g.setAttribute('v', new T.BufferAttribute(new Float32Array(S0 + N * 4), 1)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('sr', new T.Float32BufferAttribute(sr, 1)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.ShaderMaterial({
      uniforms: { ...U, col: { value: new T.Color() }, al: { value: 0 }, open: { value: 1 }, sd: { value: i * 2.7 } }, transparent: true, depthTest: false, depthWrite: false,
      blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, // 亮度存在 alpha 里给抗锯齿用，不能动
      vertexShader: `attribute vec3 tan;attribute float v,sr;uniform vec2 res,pj;varying vec2 u;varying float z,w,r,th;void main(){u=uv;w=v;r=sr;vec4 p=modelViewMatrix*vec4(position,1.);vec2 k=(viewMatrix*vec4(tan,0.)).xy;float l=length(k);k=l>.001?k/l:vec2(1.,0.);z=-p.z;float px=2.*pj.y*max(z,.1)/res.y;th=1.;
        if(sr<0.){float s=(.10+.34*v)*smoothstep(0.,.3,l),m=max(s,px*1.3);th=min(1.,s/m+.15)*smoothstep(.02,.3,l);p.xy+=vec2(-k.y,k.x)*uv.x*m;} /* 正对着镜头的那一截收细、淡掉，不然会拧成一个尖 */
        else p.xy+=uv*max((.16+.2*sr)*(.7+.6*v),px*1.6);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 u;varying float z,w,r,th;uniform sampler2D tD;uniform vec2 nf,res;uniform float t,al,open,sd;uniform vec3 col;uniform vec2 pj;uniform vec4 ho[${HO}];uniform float hr[${HO}];
        void main(){float d=texture2D(tD,gl_FragCoord.xy/res).x*2.-1.;d=2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));float s,c;
          if(r<0.){float x=u.x*u.x;c=exp(-x*5.);s=(c*.75+exp(-x*1.6)*.25-.05)*(.38+.62*pow(.5+.5*sin(w*13.+t*2.6+r*2.1+sd),2.))*(r<-1.5?.62:1.)*th;c*=.35;} // 亮的一段一段往鼻尖流
          else{float q=dot(u,u);c=exp(-q*7.);s=max(0.,exp(-q*3.2)-.04)*(.55+.45*sin(t*(1.6+r*1.8)+r*50.));c*=.7;}
          float e=smoothstep(.03,.2,w)*(1.-smoothstep(mix(.86,.5,open),1.,w));vec2 sc=(gl_FragCoord.xy/res*2.-1.)*pj;for(int i=0;i<${HO};i++)e*=1.-ho[i].w*(1.-smoothstep(hr[i],hr[i]*2.4,length(sc*-ho[i].z-ho[i].xy)));
          gl_FragColor=vec4(mix(col,vec3(1.,.98,.92),c+.12),s*e*al*mix(.07,1.,smoothstep(-.5,.6,d-z)));}`
    })); m.frustumCulled = false; m.visible = false; sc.add(m); slots.push({ m, q: null, on: 0, r: Array.from({ length: N }, () => [Math.random(), Math.random() - .5, Math.random() - .5, .75 + Math.random() * .5]) });
  }
  // foods：[{kind, m, off}]，lv：鼻子有多灵（0–1），k：鼠眼的程度。返回最香的那缕有多浓
  function tick(dt, cam, yaw, foods, lv, k, me, tz) { // me：仓鼠的眼睛和身体朝向。第三人称时香气飘到它的鼻尖，不是镜头前
    U.t.value += dt * (calm ? .2 : 1); const px = me.x, py = me.y, pz = me.z, r0 = 7 - 2.2 * tz, pick = []; yaw += Math.atan2(Math.sin(me.by - yaw), Math.cos(me.by - yaw)) * tz;
    if (k > .02) { const l = []; for (const f of foods) { const r = KIND[f.kind]; if (!r) continue; const p = f.m.position, d = Math.hypot(p.x - px, p.z - pz, (p.y - py) * .8), R = f.far || r[0]; /* far：水桶里那颗特别香 */ if (d < R) { const w = Math.pow(1 - d / R, .8) * (.6 + .4 * R / 190); l.push({ f, d, w: w * (slots.some(s => s.q === f) ? 1.2 : 1), an: Math.atan2(px - p.x, pz - p.z) }); } }
      l.sort((x, y) => y.w - x.w); for (const o of l) { if (pick.length === K) break; if (pick.every(q => Math.abs(Math.atan2(Math.sin(q.an - o.an), Math.cos(q.an - o.an))) > .5 || Math.abs(q.d - o.d) > 60)) pick.push(o); } }
    { const l = k > .02 ? foods.filter(f => !f.bury).map(f => ({ p: f.m.position, d: f.m.position.distanceTo(me) })).filter(o => o.d < 34).sort((x, y) => x.d - y.d) : []; U.pj.value.set(1 / cam.projectionMatrix.elements[0], 1 / cam.projectionMatrix.elements[5]);
      for (let i = 0; i < HO; i++) { const o = l[i], h = U.ho.value[i]; if (!o) { h.w = 0; continue; } a.copy(o.p).applyMatrix4(cam.matrixWorldInverse); h.set(a.x, a.y, a.z, a.z < -1 ? 1 - sm((o.d - 20) / 14) : 0) /* 和 Glint 开始闪的距离接上：烟还没散、星星已经在闪，中间不能有一段什么都没有 */; U.hr.value[i] = 2.6 + o.d * .05; } }
    let top = 0; const have = new Set(slots.map(s => s.q)); n0.set(0, -.78 * Math.tan(cam.fov * Math.PI / 360) * 7, -7).applyMatrix4(cam.matrixWorld).lerp(a.set(px - Math.sin(me.by) * 4.9, py - 1.5, pz - Math.cos(me.by) * 4.9), tz);
    for (const s of slots) {
      let o = pick.find(o => o.f === s.q); if (!o && s.on < .02) { o = pick.find(o => !have.has(o.f)); s.q = o ? o.f : null; if (o) { have.add(o.f); s.m.material.uniforms.col.value.set(KIND[o.f.kind][1]); } }
      const near = o ? o.f.bury ? sm((o.d - 7) / 8) : sm((o.d - 9) / 13) : 0; s.on += ((o ? o.w * near : 0) - s.on) * Math.min(1, dt * (o ? 1.4 : 3)); const al = s.on * lv * k; top = Math.max(top, al); s.m.visible = !!s.q && al > .01; if (!s.m.visible) continue;
      const p = s.q.m.position, dx = p.x - px, dz = p.z - pz, d = Math.max(1, Math.hypot(dx, dz)), L = Math.min(d, 30 + 26 * lv), an = Math.atan2(-dx, -dz), rel = Math.atan2(Math.sin(an - yaw), Math.cos(an - yaw)), ey = py + C((p.y + 1 - py) * L / d, -L, L * .8), t = U.t.value, sd = s.m.material.uniforms.sd.value, u = s.m.material.uniforms; u.al.value = Math.min(.75, Math.sqrt(al) * .8) * (.5 + .5 * sm(L / 34)); u.open.value = d > L + 1 ? 1 : 0;
      for (let j = 0; j < M; j++) { const v = j / (M - 1), r = r0 + (L - r0) * v, w = yaw + rel * sm(v * 1.45), wb = Math.sin(v * 6 + t * 1.1 + sd) * 1.5 * v * (1 - v) * 2.4, g = sm(v * 3); pt[j].set(px - Math.sin(w) * r + Math.cos(w) * wb, py - 2.2 + (ey - py + 2.2) * v + Math.cos(v * 5 + t * .9 + sd) * 1.1 * v * (1 - v) * 3, pz - Math.cos(w) * r - Math.sin(w) * wb).lerp(n0, 1 - g); }
      const { position: P, tan: Q, v: W } = s.m.geometry.attributes, flow = (calm ? 1 : 11) / Math.max(18, L), at = v => { const f = C(v, 0, .9999) * (M - 1), j = f | 0; a.subVectors(pt[j + 1], pt[j]); b.copy(pt[j]).addScaledVector(a, f - j); a.normalize(); };
      for (let h = 0, k = 0; h < SS; h++) for (let j = 0; j < SN; j++, k += 2) { const v = j / (SN - 1), ph = h * 2.094 + v * L * .16 - t * .8, A = (.12 + 1.25 * Math.sin(Math.min(1, v * 1.15) * Math.PI) ** .8 * .8 + .5 * v) * (1 + .25 * Math.sin(v * 9 + h * 3 + t * .5)); at(v); const hx = -a.z, hz = a.x, hl = Math.hypot(hx, hz) || 1, c = Math.cos(ph) * A; b.x += hx / hl * c; b.z += hz / hl * c; b.y += Math.sin(ph) * A * .6;
        for (let q = k; q < k + 2; q++) { P.setXYZ(q, b.x, b.y, b.z); W.setX(q, v); } }
      for (let h = 0; h < SS; h++) for (let j = 0; j < SN; j++) { const o = h * SN, p = (o + Math.max(0, j - 1)) * 2, n = (o + Math.min(SN - 1, j + 1)) * 2, k = (o + j) * 2; a.set(P.getX(n) - P.getX(p), P.getY(n) - P.getY(p), P.getZ(n) - P.getZ(p)).normalize(); Q.setXYZ(k, a.x, a.y, a.z); Q.setXYZ(k + 1, a.x, a.y, a.z); }
      for (let i = 0; i < N; i++) { const q = s.r[i], v = (((i + q[0]) / N - t * flow * q[3]) % 1 + 1) % 1, sp = 1 + 2.6 * v; at(v); b.x += q[1] * sp + Math.sin(t * 1.3 + q[0] * 40) * .4 * v; b.y += q[2] * sp + Math.cos(t * 1.1 + q[0] * 30) * .4 * v; b.z += q[1] * q[2] * 2 * sp;
        for (let k = SS * SN * 2 + i * 4, e = k + 4; k < e; k++) { P.setXYZ(k, b.x, b.y, b.z); Q.setXYZ(k, a.x, a.y, a.z); W.setX(k, v); } } P.needsUpdate = Q.needsUpdate = W.needsUpdate = true;
    }
    return top;
  }
  Post.over.push((ren, to, cam, depth) => { if (!slots.some(s => s.m.visible)) return; U.tD.value = depth; U.nf.value.set(cam.near, cam.far); U.res.value.set(to.width, to.height); ren.setRenderTarget(to); ren.render(sc, cam); });
  return { tick, slots };
})();

/* 食物上偶尔闪一下的小星星。分工：远处靠闻（Nose），最后几步靠看。
   - 只在三十厘米内才有。再远就不闪：不然夜里站在门口扫一眼就知道哪里有粮，闻味道找就没意义了。
   - 不做成一直发光：一直亮着的东西像道具，不像掉在地上的瓜子。闪一下就够把眼睛引过去。
   - 被东西挡住就不闪，埋着的也不闪，腮帮子装不下的也不闪（现在该回家，不该再找）。
   - 近视不会把它糊掉：它画在虚化之后，就像远处的一点反光，看不清是什么，但知道那里有东西。
   开了“减少动态效果”时不闪，改成一颗淡淡的、不动的星。 */
const Glint = (() => {
  const N = 6, R = 32, DUR = .62, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, sc = new T.Scene(), U = { tD: { value: null }, nf: { value: new T.Vector2() }, res: { value: new T.Vector2() }, dy: { value: 0 } }, W = new WeakMap(), g = new T.PlaneGeometry(2, 2);
  const star = Array.from({ length: N }, () => { const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, al: { value: 0 }, sz: { value: 1 }, ro: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false,
    blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: 'uniform float sz,ro;varying vec2 u;varying float z;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);z=-p.z;p.xy+=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*u*sz*max(1.,z*.05);gl_Position=projectionMatrix*p;}',
    // 四个尖的星（开方以后边是往里凹的），外面一小团橙光。白天的木屑本来就快到白色了，白星星叠上去看不见，全靠这圈橙色衬出来，所以白天（dy）要浓一些
    fragmentShader: `varying vec2 u;varying float z;uniform sampler2D tD;uniform vec2 nf,res;uniform float al,dy;
      void main(){float d=texture2D(tD,gl_FragCoord.xy/res).x*2.-1.;d=2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));vec2 q=abs(u);float s=smoothstep(0.,.3,1.-sqrt(q.x)-sqrt(q.y)),o=exp(-dot(u,u)*mix(5.,3.4,dy))*mix(.3,.85,dy)*(1.-smoothstep(.7,1.,length(u)));
        gl_FragColor=vec4(mix(mix(vec3(1.,.82,.5),vec3(1.,.55,.16),dy),vec3(1.,.98,.9),s),min(1.,s+o)*al*smoothstep(-2.2,-.6,d-z));}` })); m.frustumCulled = false; m.visible = false; sc.add(m); return m; });
  let t = 0;
  function tick(dt, foods, k, me, day) {
    t += dt; U.dy.value = day; const l = k > .02 ? foods.filter(f => !f.bury).map(f => ({ f, d: f.m.position.distanceTo(me) })).filter(o => o.d < R).sort((a, b) => a.d - b.d).slice(0, N) : []; let lit = l.filter(o => { const w = W.get(o.f); return w && t - dt > w.at && t < w.at + DUR; }).length;
    star.forEach((m, i) => { const o = l[i]; if (!o) { m.visible = false; return; } let w = W.get(o.f); if (!w) W.set(o.f, w = { at: t + .15 + Math.random() * .8, x: 0, z: 0, r: 0 }); // 刚走近时很快就闪第一下
      if (t >= w.at && t - dt <= w.at && ++lit > 2) w.at = t + .3 + Math.random() * .6; // 同时最多两颗
      const u = (t - w.at) / DUR; if (u > 1) { w.at = t + (1.5 + Math.random() * 1.5) * Math.max(1, l.length * .5) /* 一堆瓜子轮着闪，不能闪成圣诞树 */; w.x = (Math.random() - .5) * 1.1; w.z = (Math.random() - .5) * 1.1; w.r = (Math.random() - .5) * .5; }
      const e = calm ? .45 : u > 0 && u < 1 ? Math.sin(u * Math.PI) ** 1.5 : 0, q = m.material.uniforms, far = Math.min(1, (R - o.d) / 8); m.visible = e * far > .01; if (!m.visible) return;
      const p = o.f.m.position; m.position.set(p.x + w.x, p.y + 1.1, p.z + w.z); q.al.value = e * far * k; q.sz.value = (1.05 + .3 * day) * (.45 + .55 * e); q.ro.value = w.r + (calm ? 0 : u * .5); });
  }
  Post.over.push((ren, to, cam, depth) => { if (!star.some(m => m.visible)) return; U.tD.value = depth; U.nf.value.set(cam.near, cam.far); U.res.value.set(to.width, to.height); ren.setRenderTarget(to); ren.render(sc, cam); });
  return { tick, star };
})();

/* 自己的味道：走过的地方留下脚印，顺着就能回家。它顶掉了原来左下角指家的小房子。
   怎么不让画面太满：
   - 只在地上，只看得见鼻子跟前一小圈。往前探路时前面什么都没有，回头或者撞上老路才看得到。
   - 同一条路不重复印，只会越走越浓：常走的路自己变成“大路”，这也是真仓鼠的习惯。
   - 嘴里空着时很淡（这时该找吃的），塞了粮才明显（这时该回家）。不用玩家切换。
   - 脚印朝着你当时走的方向；一阵微光总往家的那头流，所以不用再画箭头。
   每过一夜淡一截，散步时踩出来的路晚上也还在。
   原型捷径：真仓鼠用体侧（侏儒仓鼠是肚子）的腺体蹭，不是脚印；画成脚印是因为一眼就知道“这是我走过的”。 */
const Track = (() => {
  const MAX = 1400, GAP = 4.4, C = (x, a, b) => Math.min(b, Math.max(a, x)), marks = [], cell = new Map(), key = (x, y, z) => `${Math.round(x / 4)},${Math.round(y / 5)},${Math.round(z / 4)}`;
  const g = new T.BufferGeometry(), uv = [], ix = [], sc = new T.Scene(), last = new T.Vector3(1e9, 0, 0), f = new T.Vector3(), r = new T.Vector3(), up = new T.Vector3(); let head = 0, side = 1, d = 0, now = 0;
  for (let i = 0; i < MAX; i++) { uv.push(-1, -1, 1, -1, 1, 1, -1, 1); ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(MAX * 12), 3)); g.setAttribute('k', new T.BufferAttribute(new Float32Array(MAX * 12), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new T.ShaderMaterial({
    uniforms: { tD: { value: null }, nf: { value: new T.Vector2() }, res: { value: new T.Vector2() }, t: { value: 0 }, al: { value: 0 }, R: { value: 30 }, tz: { value: 0 }, me: { value: new T.Vector3() } }, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide,
    blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: 'attribute vec3 k;varying vec2 u;varying vec3 q,w;varying float z;void main(){u=uv;q=k;w=position;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec2 u;varying vec3 q,w;varying float z;uniform sampler2D tD;uniform vec2 nf,res;uniform float t,al,R,tz;uniform vec3 me;
      float b(vec2 c,vec2 s){vec2 p=(u-c)/s;return exp(-dot(p,p)*1.6);}
      void main(){float d=texture2D(tD,gl_FragCoord.xy/res).x*2.-1.;d=2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));
        float s=b(vec2(0.,-.26),vec2(.34,.27))+b(vec2(-.52,.12),vec2(.15,.2))+b(vec2(-.19,.42),vec2(.14,.23))+b(vec2(.19,.42),vec2(.14,.23))+b(vec2(.52,.12),vec2(.15,.2));
        s=min(1.,s*1.15)+.22*max(0.,1.-dot(u,u));float r=distance(w,me),e=1.-smoothstep(R*.45,R,r),flow=.62+.55*pow(.5+.5*sin(q.x*.16+t*2.6),4.);
        gl_FragColor=vec4(mix(vec3(.84,.79,1.),vec3(1.),.4*flow),min(1.,s)*e*al*q.y*flow*smoothstep(0.,1.,(t-q.z)*.6-1.2)*smoothstep(-1.4-z*mix(.4,.09,tz),-.4-z*mix(.2,.05,tz),d-z));}`
  }), mesh = new T.Mesh(g, m); mesh.frustumCulled = false; sc.add(mesh);
  const near = (x, y, z, bd = 3.6) => { let b = null; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let h = -1; h < 2; h++) { const o = cell.get(key(x + i * 4, y + h * 5, z + j * 4)); if (o) { const q = Math.hypot(o.x - x, o.y - y, o.z - z); if (q < bd) { bd = q; b = o; } } } return b; };
  const write = o => { const K = g.attributes.k; for (let c = 0; c < 4; c++) K.setXYZ(o.i * 4 + c, o.d, o.s, o.t); K.needsUpdate = true; };
  // from：离家多远。从天窗出来是 0；被放在别处（散步）时用直线距离估
  function begin(from) { d = from; last.set(1e9, 0, 0); }
  // yaw：身体朝向；hang：挂在布上时，布在哪边
  function step(x, y, z, yaw, hang, home) {
    const q = Math.hypot(x - last.x, y - last.y, z - last.z); if (q < GAP) return; if (q > 14) { d = q < 70 ? d + q : last.x < 1e8 ? home : d; last.set(x, y, z); return; } // 一小段是滑下来、跳下来的；更远是被人放到了别处
    d += q; last.set(x, y, z); const old = near(x, y, z); if (old) { if (old.d < d) d = old.d; else old.d = d; if (now - old.t > 6 && now - (old.w || 0) > 6) { old.s = Math.min(1, old.s + .16); old.w = now; } write(old); return; }
    if (hang) { up.set(-hang.dx, 0, -hang.dz); f.set(0, 1, 0); } else { up.set(0, 1, 0); f.set(-Math.sin(yaw), 0, -Math.cos(yaw)); } r.crossVectors(f, up).normalize(); side = -side;
    const i = head; head = (head + 1) % MAX; if (marks[i]) cell.delete(marks[i].k); const o = marks[i] = { i, x, y, z, d, s: .72, t: now, k: key(x, y, z) }; cell.set(o.k, o);
    const px = x + r.x * side * .95 + (hang ? hang.dx * 1.7 : 0), py = y + (hang ? 0 : .2), pz = z + r.z * side * .95 + (hang ? hang.dz * 1.7 : 0), P = g.attributes.position, H = 1.25;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], c) => P.setXYZ(i * 4 + c, px + (r.x * a + f.x * b) * H, py + (r.y * a + f.y * b) * H, pz + (r.z * a + f.z * b) * H)); P.needsUpdate = true; write(o);
  }
  // 返回脚边有没有老路（用来给第一次的提示）
  function tick(dt, x, y, z, lv, k, tz) { now += dt; const u = m.uniforms; u.tz.value = tz; u.t.value = now; u.al.value = lv * k; u.R.value = 13 + 25 * Math.min(1, lv); u.me.value.set(x, y, z); const o = k > .5 ? near(x, y, z, 7) : null; return !!o && now - o.t > 8 && o.d > 60; }
  function fade(n) { for (const o of marks) { if (!o) continue; o.s *= n; if (o.s < .16) { o.s = 0; cell.delete(o.k); } write(o); } }
  Post.over.push((ren, to, cam, depth) => { const u = m.uniforms; if ((u.al.value < .02 || !cell.size) && !Post.warming) return; u.tD.value = depth; u.nf.value.set(cam.near, cam.far); u.res.value.set(to.width, to.height); ren.setRenderTarget(to); ren.render(sc, cam); });
  return { begin, step, tick, fade, clear() { fade(0); last.set(1e9, 0, 0); }, marks };
})();
