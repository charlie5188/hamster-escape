/* 布做的东西：牛仔裤、袜子、衣服堆、连帽衫、拖鞋、靠垫、书包，还有主人身上的睡衣。
   以前全是一整团软泥，所以裤子像蛞蝓、衣服堆像化掉的糖。衣服认得出来，靠的是三样东西：
     1. 有口子：裤腰、袖口、袜口是敞开的，看得见里面（tube 的 open）；
     2. 有缝线：缝线、罗纹、贴袋顺着布走，而不是横穿过去（cu：离袖口多少厘米、绕了多少圈）；
     3. 一件是一件：每件单独成形，颜色在边界上断开，不互相融。 */
const Wear = (() => {
  const { E, C, X } = Sculpt, V = (...a) => new T.Vector3(...a), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  // 剖面表 [[u, 半宽, 半厚], …]，中间平滑过渡
  const prof = S => u => { let i = 0; while (i < S.length - 2 && u > S[i + 1][0]) i++; const a = S[i], b = S[i + 1], t = ss(a[0], b[0], u); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };

  /* 沿一条线扫出来的布筒。
     pts 路径；S 剖面表；up 哪边算“厚度”方向；e 截面多方（2 是椭圆）；wr(l,a,u) 褶皱（往外多少厘米）；
     open [头,尾] 敞口往里翻多深，0 就收成圆头；floor 贴着地面压平。 */
  function tube(pts, S, { up = [0, 1, 0], nu = 60, nv = 40, e = 2, wr, open = [0, 0], floor = -1e9, tight = false, slit } = {}) { // slit(l)：正面从领口往下开的衩，离领口 l 厘米处左右各张开多少弧度。接缝挪到正面，开衩以下自然合上
    const cv = new T.CatmullRomCurve3(pts.map(p => V(...p)), false, tight ? 'chordal' : 'centripetal'), L = cv.getLength(), sec = prof(S), U = V(...up), R = [];
    const at = (u, k, dl, ln) => { const t = clamp(u, 0, 1), P = cv.getPointAt(t), D = cv.getTangentAt(t).normalize(), A = V().crossVectors(U, D).normalize(), N = V().crossVectors(D, A), [w, h] = sec(t); R.push({ P: P.addScaledVector(D, dl), A, N, w: w * k, h: h * k, l: t * L + dl, u: t, ln }); };
    const end = (u, sg, d) => { const o = [], q = sec(u); if (d) { const m = Math.max(5, Math.ceil(d / .55)); /* 里子要和面子一样密：隔得太稀，会从褶子凹下去的地方戳出来，看着像破了个洞 */ for (let i = 0; i <= m; i++) o.push([clamp(u - sg * d / L * i / m, 0, 1), i ? .88 : .95, 0, 1]); } else { const r = Math.min(...q); for (let i = 1; i <= 7; i++) { const a = i / 7 * Math.PI / 2; o.push([u, Math.max(.001, Math.cos(a)), sg * Math.sin(a) * r * .9, 0]); } } return o; };
    end(0, -1, open[0]).reverse().forEach(q => at(...q)); for (let j = 0; j <= nu; j++) at(j / nu, 1, 0, 0); end(1, 1, open[1]).forEach(q => at(...q));
    const n = nv + 1, P = [], Q = [], I = [], pw = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / e), p = V(); R.forEach((r, j) => { for (let i = 0; i <= nv; i++) { const sl = slit ? slit(r.l) : 0, a = slit ? Math.PI / 2 + sl + i / nv * (TAU - 2 * sl) : i / nv * TAU, c = pw(Math.cos(a)), s = pw(Math.sin(a)), k = wr ? wr(r.l, a, r.u) : 0; p.copy(r.P).addScaledVector(r.A, c * r.w + Math.cos(a) * k).addScaledVector(r.N, s * r.h + Math.sin(a) * k); P.push(p.x, Math.max(floor + r.ln * .1, p.y), p.z); Q.push(r.l, slit ? a / TAU : i / nv, r.ln); if (j < R.length - 1 && i < nv) { const o = j * n + i; I.push(o, o + 1, o + n, o + n, o + 1, o + n + 1); } } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('cu', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j < R.length; j++) { if (slit && slit(R[j].l) > .001) continue; const a = j * n, b = a + nv; p.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, p.x, p.y, p.z); N.setXYZ(b, p.x, p.y, p.z); } g.L = L; return g;
  }
  // 布料：在 solid 的基础上多一个 vC = (离起点多少厘米, 绕了几分之几圈, 是不是里子)。ln()：细线远看会闪，离远了自动抹平
  function fabric(o, glsl) {
    const m = solid({ roughness: 1, ...o }, glsl + 'K*=mix(1.,.3,clamp(vC.z,0.,1.));'), old = m.onBeforeCompile; m.onBeforeCompile = s => { old(s); s.vertexShader = 'attribute vec3 cu;varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=cu;'); s.fragmentShader = FAB + 'varying vec3 vC;\n' + s.fragmentShader; }; return m;
  }
  /* 能钻进去的布：仓鼠在哪，哪里就被顶起来一个包（uLp：位置和多鼓；uLd：身体朝哪边；uLg：手电从外面照上来，布透多少光）。
     布是双面的，所以鼠眼视角钻进去，看见的就是这条裤腿的里面，不用另做一条隧道。 */
  const LUMP = `uniform vec4 uLp;uniform vec2 uLd;uniform float uLs;float lpE(vec2 p){vec2 d=p-uLp.xy;float a=dot(d,uLd),b=dot(d,vec2(-uLd.y,uLd.x)),q=a*a/46.+b*b/26.;return uLp.z*exp(-q*q);}
  float lpH(vec2 p){float b=dot(p-uLp.xy,vec2(-uLd.y,uLd.x));return uLp.w*lpE(p)*(1.-.028*min(b*b,14.));} // 背是圆的，不是方的
  float smx(float a,float b,float k){float s=clamp(.5+.5*(b-a)/k,0.,1.);return mix(a,b,s)+k*s*(1.-s);}\n`;
  function lumpy(m) {
    const U = { uLp: { value: new T.Vector4(0, 0, 0, 6.5) }, uLd: { value: new T.Vector2(1, 0) }, uLg: { value: 0 }, uLs: { value: 3.7 } }, old = m.onBeforeCompile, key = m.customProgramCacheKey(); m.userData.lump = U; m.side = T.DoubleSide; m.shadowSide = T.BackSide; m.customProgramCacheKey = () => key + 'lump';
    m.onBeforeCompile = s => { old(s); Object.assign(s.uniforms, U);
      s.vertexShader = LUMP + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float lE=lpE(position.xz),lA=cu.y*6.2832,lT=smoothstep(-.1,.5,sin(lA)),lH=lpH(position.xz)*(1.-.07*cu.z),lS=clamp(.5+.5*(lH-position.y)/1.4,0.,1.)*lT*step(.001,uLp.z);
        objectNormal=normalize(objectNormal-vec3(lpH(position.xz+vec2(.2,0.))-lpH(position.xz),0.,lpH(position.xz+vec2(0.,.2))-lpH(position.xz))*5.*lS);`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        if(uLp.z>.001){transformed.y=mix(transformed.y,smx(transformed.y,lH,1.4)-.35*(1.-lE),lT*step(.02,lE))-.3*cu.z*lE*lT;
          vec2 lN=vec2(-uLd.y,uLd.x);float lB=dot(position.xz-uLp.xy,lN),lW=smoothstep(.3,.9,abs(cos(lA)));transformed.xz+=lN*sign(lB)*max(0.,(uLs-.25*cu.z)*lE-abs(lB))*lW*smoothstep(.15,.6,lE);}`);
      s.fragmentShader = 'uniform float uLg;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if(!gl_FrontFacing)totalEmissiveRadiance+=K*(vec3(.05,.045,.05)+vec3(1.5,1.05,.62)*uLg);`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(!gl_FrontFacing||vC.z>.5){reflectedLight.directDiffuse*=0.;reflectedLight.directSpecular*=0.;}'); }; /* 布里面照不进直射光，只有透进来的 */ return m;
  }
  const FAB = `float ln(float x){return sin(x)*smoothstep(2.4,.6,fwidth(x));}
  float sew(float d,float s){return smoothstep(.1,.045,abs(d))*smoothstep(-.35,.0,sin(s*8.));}\n`;
  // 没有 cu 的软泥团也想用同一套布纹时，补一份空的
  const plain = g => { g.setAttribute('cu', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g; };
  // 布的褶子：棱是圆的、沟是尖的，才像布；反过来就像皱纸
  const pleat = v => Math.abs(Math.sin(v)), bump = (l, c, w) => Math.exp(-(((l - c) / w) ** 2));
  const crumple = (A, f, s = 0) => (x, y, z) => { const a = x + Math.sin(z * .17 + s) * 3 + Math.sin(y * .3 + s * 2) * 1.6, b = z + Math.sin(x * .15 + s * 1.7) * 3.2; return -A * (pleat(a * f + b * f * .45 + s) * (.6 + .4 * Math.sin(b * .13 + s)) + .7 * pleat(b * f * .8 - a * f * .5 + y * f + s * 3) - .75); };
  const mk = (g, m, p) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; p.add(q); return q; };

  // ---------- 牛仔裤：背面朝上摊在地上 ----------
  function jeans() {
    const g = new T.Group(), H = 65, OR = v3('#d98a3c'), IN = v3('#53709a');
    const denim = ex => `float r=vC.y*34.;K*=.95+.06*ln((vC.x+r)*46.)+.04*ln((vC.x-r*.6)*53.);K*=.86+.2*fbm(vO*.35);float st=0.;${ex}K=mix(K,${OR},st*.9);hgt+=st*.03+.0016*ln((vC.x+r)*46.);`;
    const legM = lumpy(fabric({ color: col('#53709a'), roughness: .95 }, denim(`
      float top=smoothstep(.1,.8,vON.y),L=${H.toFixed(1)};K=mix(K,K*1.5+.03,top*.55*smoothstep(8.,22.,vC.x)*smoothstep(62.,46.,vC.x)*(.55+.6*vn(vec3(vC.x*.5,vC.y*9.,1.)))); // 大腿和膝盖磨白
      float sd=min(abs(vC.y-.5),min(vC.y,1.-vC.y))*34.;hgt-=smoothstep(.22,.0,sd)*.09;K*=1.-.3*smoothstep(.16,.0,sd);K*=1.+.22*smoothstep(1.,.2,sd)*(.5+.5*sin(vC.x*3.));
      float hm=L-vC.x;hgt+=smoothstep(2.1,1.95,hm)*.09;st=max(st,sew(hm-1.75,r));K*=1.+.3*smoothstep(.7,.0,hm);
      if(vON.y>.15&&vO.x>4.){float z=abs(vO.z);st=max(st,sew(z-.42,vO.x));hgt-=smoothstep(.14,.0,z)*.1;float yk=vO.x-24.6-z*.24;st=max(st,max(sew(yk,z),sew(yk+.5,z)));hgt+=smoothstep(-.08,.08,yk)*.05;
        vec2 p=vec2(vO.x-18.6,z-6.1);float b=max(abs(p.y)-3.9,max(p.x-4.3,-p.x-3.-(3.9-abs(p.y))*.5));hgt+=smoothstep(.07,-.07,b)*.16;K*=1.-.35*smoothstep(.3,.0,abs(b-.12));K*=1.+.1*step(b,0.);st=max(st,max(sew(b+.32,p.x+p.y),sew(b+.72,p.x+p.y)));float ar=p.x-1.+cos(p.y*.8)*1.1;if(b<-.72)st=max(st,max(sew(ar,p.y),sew(ar+.55,p.y)));if(b<0.&&p.x>3.1)hgt+=.05;}`)));
    const legS = [[0, 5.8, 2.35], [.14, 6.7, 3], [.32, 6.5, 2.8], [.62, 5.2, 2.3], [.85, 5.3, 2], [1, 5.7, 1.7]], wr = s => (l, a) => { const t = Math.max(0, Math.sin(a)) * .8 + .2, w = Math.sin(a * 2 + s) * .5; return t * (1.15 * bump(l, 39, 8) * (pleat(l * .62 + Math.cos(a) * 1.3 + s) - .5) + .7 * bump(l, 59, 8) * (pleat(l * .95 + Math.sin(a + s) * 1.1) - .4) + .7 * bump(l, 24, 7) * (pleat(l * .5 - Math.cos(a) * 1.8 + s * 2) - .5) + .12 * Math.sin(l * .3 + w)); };
    mk(tube([[30, 2.6, 4.9], [20, 3, 5], [8, 2.9, 5.6], [-8, 2.7, 7.6], [-22, 2.3, 8], [-34.5, 1.9, 10.4]], legS, { nu: 120, nv: 56, e: 2.7, wr: wr(0), open: [5, 7], floor: .12 }), legM, g);
    mk(tube([[30, 2.6, -4.9], [20, 3, -5], [8, 2.9, -5.6], [-7, 3, -8.6], [-19, 2.6, -8.6], [-29, 2, -12.4]], legS, { nu: 120, nv: 56, e: 2.7, wr: wr(2.1), open: [5, 7], floor: .12 }), legM, g);
    // 裤腰是另缝的一圈，往上撑开一点，看得见里面
    const bandM = lumpy(fabric({ color: col('#53709a'), roughness: .95 }, denim(`st=max(st,max(sew(vC.x-.35,vC.y*64.),sew(vC.x-3.1,vC.y*64.)));K*=1.04;hgt+=.04;`)));
    mk(tube([[28.6, 2.95, 0], [30.4, 3.05, 0], [32.2, 3.2, 0]], [[0, 11.25, 2.95], [1, 11.1, 3.1]], { nu: 10, nv: 90, e: 3.3, open: [0, 3.2], floor: .1 }), bandM, g);
    const loop = fabric({ color: col('#61758f') }, 'K*=.9+.1*ln(vO.x*30.);K=mix(K,' + OR + ',max(sew(abs(vO.z)-.36,vO.x),0.)*.9);'); [-8.6, -.2, 7.4].forEach(z => { const q = mk(plain(rbox(4.6, .42, 1.15, .18)), loop, g); q.position.set(30.4, 6.25 - Math.abs(z) * .035, z); });
    const pt = mk(rbox(2.7, .3, 5, .12), solid({ color: col('#b9763f'), roughness: .55 }, 'float d=max(abs(vO.x)-1.05,abs(vO.z)-2.2);K*=.86+.24*fbm(vO*2.);K*=1.-.45*smoothstep(.09,.0,abs(d));float e=length(vO.xz*vec2(1.,.62));K*=1.-.4*smoothstep(.1,.0,abs(e-.62));hgt=-smoothstep(.09,.0,abs(d))*.04;'), g); pt.position.set(30.4, 6.12, 3.7); return g;
  }

  // ---------- 袜子：罗纹袜口敞着，脚跟脚尖换一个颜色 ----------
  function sock(c, c2) {
    const g = tube([[-10, 1.35, .4], [-5, 1.3, 0], [.4, 1.35, .3], [3.6, 1.35, 2.4], [4.8, 1.3, 6.4], [5.6, 1.1, 11]], [[0, 2.65, 1.25], [.13, 2.5, 1.2], [.2, 2.7, 1.2], [.45, 2.75, 1.3], [.58, 3.1, 1.4], [.75, 2.6, 1.2], [.93, 2.45, 1.15], [1, 1.7, .95]], { nu: 80, nv: 44, e: 2.3, open: [4, 0], floor: .1, wr: (l, a) => Math.max(0, Math.sin(a)) * (.32 * bump(l, 10.5, 3.4) * (pleat(l * 1.5 + Math.cos(a)) - .5) + .16 * bump(l, 17, 3) * (pleat(l * 1.3 - Math.cos(a) * 1.4) - .5)) + (l < 3 ? .1 : 0) }), L = g.L.toFixed(1);
    return new T.Mesh(g, lumpy(fabric({ color: col(c) }, `vec3 A=${v3(c2)};float a=vC.y*6.2832;float cf=smoothstep(3.15,3.,vC.x);hgt+=cf*(.045*ln(a*20.)+.05);K*=mix(1.,.86+.16*ln(a*20.),cf);K=mix(K,A,smoothstep(.04,-.04,abs(vC.x-5.)-.55)+smoothstep(.04,-.04,abs(vC.x-6.9)-.55));
      float to=smoothstep(-.05,.05,vC.x-(${L}-3.6));float he=smoothstep(.06,-.06,length(vec2((vC.x-12.8)*.42,min(vC.y,1.-vC.y)*17.-.0))-1.75);K=mix(K,A,max(to,he));hgt+=max(to,he)*.03;float kn=ln(a*30.);hgt+=(1.-cf)*(.005*kn*smoothstep(0.,4.5,${L}-vC.x)*(1.-.8*he)+.004*ln(vC.x*22.));/* 针脚只要一点点起伏：越往脚尖挤得越密，手电斜着一照会变成一道道黑条 */K*=.93+.05*kn+.06*vn(vO*5.);`)));
  }

  // ---------- 衣服堆：每件单独成形，压在一起 ----------
  const KN = { // 几种布纹，都写成 solid 里的一段
    knit: 'float kx=vO.x*5.2+vO.z*1.2,ky=(vO.z-vO.x*.2)*4.+vO.y*4.6;float kv=abs(sin(kx*.5))*1.;float kn=ln(ky*1.6+kv*2.6)*.5+.5;K*=.8+.14*kn+.12*kv;hgt+=kn*.035+kv*.06;',
    jersey: 'K*=.92+.1*vn(vO*4.)+.03*ln((vO.x+vO.z)*24.);hgt+=.006*ln((vO.x+vO.z)*24.);',
    terry: 'float t=vn(vO*7.);K*=.84+.2*t;hgt+=t*.05;'
  };
  const rib = (L, n = 26, b = 3.2) => `float a=vC.y*6.2832,q=${L < 0 ? `vC.x` : `${L.toFixed(1)}-vC.x`},cf=smoothstep(${(b + .1).toFixed(1)},${b.toFixed(1)},q);hgt+=cf*(.05*ln(a*${n}.)+.06);K*=mix(1.,.84+.18*ln(a*${n}.),cf);`;
  /* 摊开的一件衣服：先有平面剪裁（out：到衣服边的距离，单位厘米），再把它盖到一座小山上，盖的时候起褶。
     一层压一层，所以每件都有自己的衣边、领口、袖子，从仓鼠的高度看过去是一层层的布。 */
  const hill = (x, z) => 8.2 * Math.exp(-((x + 4) ** 2 + (z - 2) ** 2) / 120) + 5.6 * Math.exp(-((x - 9) ** 2 + (z + 3) ** 2) / 90) + 3 * Math.exp(-((x + 13) ** 2 + (z - 8) ** 2) / 60);
  const bx = (u, v, a, b, r = 1) => { const p = Math.abs(u) - a + r, q = Math.abs(v) - b + r; return Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - r; }, cap = (u, v, a, b, r) => { const x = b[0] - a[0], y = b[1] - a[1], t = clamp(((u - a[0]) * x + (v - a[1]) * y) / (x * x + y * y), 0, 1); return Math.hypot(u - a[0] - x * t, v - a[1] - y * t) - r; };
  function lay(out, { x: ox, z: oz, r, n, sd, R: rad, c, tx, amp = 1.1, f = .42, t = .5 }) {
    const co = Math.cos(r), si = Math.sin(r), uv = (x, z) => [(x - ox) * co + (z - oz) * si, (z - oz) * co - (x - ox) * si], F = (x, z) => { const h = hill(x, z), k = ss(.3, 3.5, h), a = x + Math.sin(z * .19 + sd) * 3.2, b = z + Math.sin(x * .16 + sd * 1.7) * 3.2; return .2 + t + h + n * 1.15 * k + amp * (pleat(a * f + b * f * .45 + sd) * (.65 + .35 * Math.sin(b * .16 + sd)) + .75 * pleat(b * f * .9 - a * f * .5 + sd * 3)) * (.35 + .65 * k); };
    // 直接按剪裁铺格子：边上的点吸到衣服边上，边缘往下卷一点当作布的厚度
    const s = LITE ? .6 : .42, nc = Math.ceil(rad * 2 / s), id = new Int32Array((nc + 1) * (nc + 1)).fill(-1), P = [], Q = [], I = [], O = (x, z) => out(...uv(x, z));
    for (let j = 0; j <= nc; j++) for (let i = 0; i <= nc; i++) { let x = ox - rad + i * s, z = oz - rad + j * s, d = O(x, z); if (d > s * .75) continue; if (d > -s * .3) for (let k = 0; k < 3; k++) { const e = .05, a = O(x + e, z) - O(x - e, z), b = O(x, z + e) - O(x, z - e), l = Math.hypot(a, b) || 1; d = O(x, z); x -= a / l * d; z -= b / l * d; } d = O(x, z); const r = clamp(1 + d / .55, 0, 1); id[j * (nc + 1) + i] = P.length / 3; P.push(x, F(x, z) - t * .8 * (1 - Math.sqrt(1 - r * r)), z); Q.push(0, 0, 0); }
    const at = (i, j) => id[j * (nc + 1) + i], E2 = new Map(), tri = (a, b, c) => { I.push(a, b, c); for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = Math.min(p, q) * 1e6 + Math.max(p, q); E2.has(k) ? E2.set(k, 0) : E2.set(k, [p, q]); } };
    for (let j = 0; j < nc; j++) for (let i = 0; i < nc; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); if (a >= 0 && b >= 0 && c >= 0 && d >= 0) { tri(a, c, b); tri(b, c, d); } else { const v = [a, c, d, b].filter(q => q >= 0); if (v.length === 3) tri(...v); } }
    const low = new Map(), dn = i => { if (!low.has(i)) { low.set(i, P.length / 3); P.push(P[i * 3], P[i * 3 + 1] - t * 1.1, P[i * 3 + 2]); Q.push(0, 0, .4); } return low.get(i); }; E2.forEach(q => { if (q) { const [a, b] = q; I.push(b, a, dn(a), b, dn(a), dn(b)); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('cu', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals();
    return new T.Mesh(g, fabric({ color: col(c) }, `vec2 q=vO.xz-vec2(${ox.toFixed(2)},${oz.toFixed(2)});q=vec2(q.x*${co.toFixed(4)}+q.y*${si.toFixed(4)},q.y*${co.toFixed(4)}-q.x*${si.toFixed(4)});` + tx));
  }
  const seam = d => `{float e=${d};hgt+=smoothstep(1.35,1.25,e)*.04;K*=1.-.22*smoothstep(.09,.0,abs(e-1.3));}`;
  function pile() {
    const L = [], sh = (u, v) => Math.min(bx(u, v, 9.6, 12.5, 1.6), Math.min(cap(u, v, [7, 8.6], [14.5, 4.2], 3.9), cap(u, v, [-7, 8.6], [-14.5, 4.2], 3.9))), tee = (u, v) => Math.max(sh(u, v), Math.max(Math.abs(u) - 16 + (v - 4) * .55, -(Math.hypot(u, (v - 13.6) * 1.25) - 4))); // 袖口是斜着剪断的，不是圆头
    const sw = (u, v) => Math.max(Math.min(bx(u, v, 10.4, 12, 2), cap(u, v, [8, 8], [17, 1.5], 3.7), cap(u, v, [17, 1.5], [15.5, -11], 3.2), cap(u, v, [-8, 8], [-16.5, 3.4], 3.7), cap(u, v, [-16.5, 3.4], [-21, -7], 3.2)), -(Math.hypot(u, (v - 13.4) * 1.2) - 4.2));
    // 浴巾 → 芥末黄毛衣 → 墨绿抓绒衣 → 条纹 T 恤
    L.push(lay((u, v) => bx(u, v, 21.5, 15.5, 1), { x: 0, z: 0, r: .25, n: 0, sd: 1, R: 27, c: '#eadfca', amp: .8, tx: KN.terry + `float e=abs(q.x)-17.4;K=mix(K,${v3('#8fa9b8')},smoothstep(.05,-.05,abs(e)-1.));K=mix(K,${v3('#8fa9b8')},smoothstep(.05,-.05,abs(e-2.)-.22));` }));
    L.push(lay(sw, { x: -7, z: 5, r: 2.5, n: 1, sd: 3, R: 25, c: '#d6963c', amp: 1.15, tx: 'vec2 k=q;' + KN.knit.replace('vO.x*5.2+vO.z*1.2', 'q.x*5.').replace('(vO.z-vO.x*.2)*4.+vO.y*4.6', 'q.y*4.') + `float hb=q.y+9.;if(abs(q.x)<11.&&hb<0.){hgt+=.07*ln(q.x*7.);K*=.88+.12*ln(q.x*7.);}float nk=length(q*vec2(1.,1.2)-vec2(0.,16.08))-4.2;if(nk<1.7){float a=atan(q.y-13.4,q.x)*34.;hgt+=.06*ln(a)+.05;K*=.88+.12*ln(a);}` }));
    L.push(lay((u, v) => Math.max(Math.min(bx(u, v, 8.6, 10.5, 1.8), cap(u, v, [6, 7], [16, 3], 3.4), cap(u, v, [16, 3], [19.5, -6], 3)), -(Math.hypot(u, v - 11.6) - 3.2)), { x: 5, z: 6, r: -.55, n: 2, sd: 5.4, R: 24, c: '#4a8379', amp: 1, tx: KN.terry + `float zp=abs(q.x);if(abs(q.x)<4.){K=mix(K,vec3(.09,.2,.18),smoothstep(.55,.5,zp));float tt=step(.35,fract(q.y*1.6));K=mix(K,vec3(.8,.72,.5),tt*smoothstep(.2,.14,zp));hgt-=smoothstep(.55,.45,zp)*.05;}` }));
    L.push(lay(tee, { x: 7, z: -4, r: 1.15, n: 3, sd: 8.2, R: 19, c: '#cf6b5a', amp: 1.05, tx: `K=mix(K,${v3('#f1e6d3')},smoothstep(.05,-.05,abs(fract(q.y/3.7+.2)-.5)*3.7-.72));` + KN.jersey + `float nk=length(q*vec2(1.,1.25)-vec2(0.,17.))-4.;if(nk<1.15){float a=atan(q.y-13.6,q.x)*30.;K=${v3('#b95746')}*(.9+.1*ln(a));hgt+=.05+.03*ln(a);}` + seam('q.y+12.5') + seam('16.-abs(q.x)-(q.y-4.)*.55') })); return L;
  }

  // ---------- 搭在椅子上的连帽衫：身子就是那条能爬的布，形状跟着路径走 ----------
  function hoodie(pts, side) {
    const c = '#9d92bd', tx = 'float t=vn(vO*3.);K*=.88+.12*t+.04*ln((vO.x+vO.z)*20.);hgt+=t*.03;', g = new T.Group(), S = V(...side).normalize(), F = V(-S.z, 0, S.x); if (F.z > 0) F.negate(); // F：衣服垂下来的那一面朝哪
    const G = sweepFlat(pts, S, u => [12.4 * (1 - .05 * u), .9 + .2 * Math.sin(u * 3)], (l, x, sd, u) => (.9 * (pleat(x * .3 + Math.sin(l * .1) * .8 + 1) - .5)) * ss(.25, .8, u), 5), L = G.L, bd = fabric({ color: col(c) }, tx + `float q=${L.toFixed(1)}-vC.x,cf=smoothstep(3.7,3.6,q),x=vC.y*24.8;hgt+=cf*(.05*ln(x*7.)+.05);K*=mix(1.,.84+.18*ln(x*7.),cf);vec2 p=vec2(q-12.2,x);float b=max(abs(p.y)-7.6+max(0.,p.x)*.62,abs(p.x)-6.);if(vC.z<.5){hgt+=smoothstep(.08,-.08,b)*.22;K*=1.-.34*smoothstep(.28,.0,abs(b-.1));K*=1.-.22*smoothstep(.07,.03,abs(b+.5))*step(0.,sin((p.x+p.y)*9.));}`); mk(G, bd, g);
    const at = (s, f, y) => { const o = V(...pts[2]); return [o.x + S.x * s + F.x * f, y, o.z + S.z * s + F.z * f]; }, y0 = pts[2][1];
    // 帽子塌在椅面上：外圈厚、里面是空的
    const hd = mk(plain(Sculpt.mesh([E([0, 2.6, 0], [9.4, 3.4, 8], '#fff'), E([0, 4.4, 1.6], [6.6, 3.4, 5.4], '#fff', { sub: 1, k: 1.4 }), C([-7.4, 2.6, 3.4], [0, 3, 6.6], 1.5, 1.5, '#fff', { k: 1 }), C([7.4, 2.6, 3.4], [0, 3, 6.6], 1.5, 1.5, '#fff', { k: 1 })], { s: .5, k: 2, extra: .8, disp: crumple(.55, .5, 2) })), fabric({ color: col(c) }, tx + 'K*=mix(.5,1.,smoothstep(5.2,7.4,length(vO.xz*vec2(.95,1.2)-vec2(0.,1.6)))+smoothstep(2.6,1.6,vO.y));'), g); hd.position.set(...at(0, -11, y0 + .3)); hd.rotation.y = Math.atan2(F.x, F.z);
    // 两只袖子从椅边垂下来，袖口收紧
    [[-1, 14.5, 0], [1, 16, 1.4]].forEach(([s, low, p]) => { const P = [at(s * 9.5, -8, y0 + 1.6), at(s * 12.6, -2, y0 + 1.5), at(s * 13.6, 3.6, y0 - .6), at(s * 14, 4.8, y0 - 9), at(s * 14.4, 4.6, low + 8), at(s * 14, 4.7, low)], L1 = new T.CatmullRomCurve3(P.map(q => V(...q)), false, 'centripetal').getLength(); mk(tube(P, [[0, 4, 1.6], [.3, 4, 1.7], [.82, 3.2, 1.5], [.88, 2.5, 1.35], [1, 2.6, 1.35]], { up: [F.x, .55, F.z], nu: 70, nv: 40, e: 2.3, open: [0, 4], wr: (l, a) => .5 * (pleat(l * .62 + Math.cos(a) * 1.2 + p) - .45) * ss(1, 5, L1 - l) }), fabric({ color: col(c) }, tx + rib(L1)), g); });
    // 帽绳
    const cr = fabric({ color: col('#f1e6d3') }, 'K*=.86+.16*ln((vO.y*2.+vO.x+vO.z)*9.);'); [-1, 1].forEach(s => { const P = [at(s * 2.6, -4.6, y0 + 3.4), at(s * 3, 0, y0 + 1.7), at(s * 3.3, 4.7, y0 - 1), at(s * 3.2, 6.1, y0 - 9), at(s * 3.6, 6, y0 - 14 - s * 1.6)]; mk(plain(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q => V(...q)), false, 'centripetal'), 60, .34, 10)), cr, g); const k = mk(plain(new T.SphereGeometry(.62, 16, 12)), cr, g); k.position.set(...P[4]); }); return g;
  }
  // 两面都有厚度的一片布（身子、围巾）：x 是横向厘米数，sd 是正反面
  function sweepFlat(pts, S, sec, wr, depth) {
    const cv = new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), L = cv.getLength(), nu = 80, nv = 64, P = [], Q = [], I = [], n = nv + 1, D = V(), N = V(), O = V(), p = V(), rows = [], up = V().crossVectors(cv.getTangentAt(0), S).y < 0 ? -1 : 1; for (let j = 0; j <= nu; j++) rows.push([j / nu, 1, 0]); for (let i = 0; i <= 4; i++) rows.push([1 - depth / L * i / 4, .84, 1]);
    rows.forEach(([u, k, ln], j) => { cv.getPointAt(u, O); cv.getTangentAt(u, D); N.crossVectors(D, S).normalize().multiplyScalar(up); const [w, h] = sec(u); for (let i = 0; i <= nv; i++) { const a = i / nv * TAU, x = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .62) * w, y = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .62) * h * k, d = wr(u * L, x, 1, u); p.copy(O).addScaledVector(S, x * (ln ? .97 : 1)).addScaledVector(N, y + d); P.push(p.x, p.y, p.z); Q.push(u * L, x / (2 * w), ln); if (j < rows.length - 1 && i < nv) { const o = j * n + i; I.push(o, o + 1, o + n, o + n, o + 1, o + n + 1); } } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('cu', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeVertexNormals(); { const q = g.attributes.normal, c = V(), a = g.attributes.position; // 法线朝外：第一圈顶上那个点应该朝 N
      const i = nv / 4 | 0; cv.getPointAt(0, O); c.set(a.getX(i), a.getY(i), a.getZ(i)).sub(O); if (c.x * q.getX(i) + c.y * q.getY(i) + c.z * q.getZ(i) < 0) { for (let t = 0; t < I.length; t += 3) { const k = I[t]; I[t] = I[t + 1]; I[t + 1] = k; } g.setIndex(I); g.computeVertexNormals(); } } g.L = L; return g;
  }

  // ---------- 仓鼠拖鞋：鞋头是一张仓鼠脸。奶白的脸、两块焦糖色的斑，跟主角的橘色分得开，在木地板上也跳得出来 ----------
  let kit; // 左右脚是镜像，形体和毛只算一次
  function slipper(left) {
    const g = new T.Group(); kit = kit || slipKit();
    if (left) g.add(...kit.fur, kit.hard); else { kit.fur.forEach(f => { const q = new T.Group(), [a, b] = f.children, m = new T.Mesh(a.geometry, a.material); m.castShadow = m.receiveShadow = true; q.add(m, b.userData.twin()); g.add(q); }); g.add(kit.hard.clone(true)); }
    const o = new T.Group(); o.add(g); g.scale.x = left ? 1 : -1; return o;
  }
  function slipKit() {
    const X0 = -.4, W = '#fff', c = { cream: col('#f7ecda'), cara: col('#d9a56c'), deep: col('#b67b4c'), pink: col('#f4bdb2'), line: col('#efe2cb') }, k0 = new T.Color(), hard = new T.Group();
    const paint = (geo, f) => { const p = geo.attributes.position, n = geo.attributes.normal, F = geo.attributes.fur, K = geo.attributes.color, M = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const r = f(p.getX(i) - X0, p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), F.getX(i)); K.setXYZ(i, k0.r, k0.g, k0.b); F.setX(i, r[0]); M.set(r.slice(1), i * 3); } geo.setAttribute('comb', new T.BufferAttribute(M, 3)); return geo; };
    mk(plain(Sculpt.mesh([E([0, .75, 6.4], [4.7, 1.1, 6.4], W), E([X0, .75, -5], [5.7, 1.1, 7.6], W, { k: 3 })], { s: .4, k: 3 })), fabric({ color: col('#c9a27c') }, 'K*=.86+.2*vn(vO*4.);float r=ln(vO.y*14.);K*=.94+.06*r;hgt+=r*.02;'), hard);
    // 鞋面＝脑袋：额头圆、两腮鼓、嘴巴短短地凸出来
    const EY = [2.75, 5.35], body = Sculpt.mesh([E([X0, 3.7, -5.1], [5.9, 4.75, 7.3], W), E([0, 2, 5], [5, 1.35, 7.6], W, { k: 2 }), ...[-1, 1].map(k => E([X0 + k * 3.35, 2.75, -8.7], [2.95, 2.3, 3.2], W, { k: 1.3 })), E([X0, 3.35, -12.1], [1.95, 1.3, 1.35], W, { k: .9 }), E([0, 6, 4.2], [4.5, 3.5, 9], W, { sub: 1, paint: 1, k: 1.1, ck: .5, fur: 0 })], { s: .34, k: 2 });
    const wob = (x, y, z) => Math.sin(x * 1.3 + z * .9) * .25 + Math.sin(z * 1.9 - y) * .18;
    paint(body, (x, y, z, nx, ny, nz, f) => {
      const ax = Math.abs(x), w = wob(x, y, z), eye = Math.hypot(ax - EY[0], (y - EY[1]) * .95), face = ss(-6, -9, z);
      k0.copy(c.cara).lerp(c.deep, ss(1.4, .3, ax + w) * ss(-5, -2.5, z) * .6); // 后脑勺一道深色
      const blaze = lerp(.75, 2.3, ss(6.2, 3.8, y)) + w * .5; k0.lerp(c.cream, ss(blaze + .35, blaze - .35, ax) * ss(-4.4, -6.4, z)); // 额头正中一道白，往下越来越宽，连到嘴边
      k0.lerp(c.cream, ss(4.15, 3.5, y + w * .6 + (z > -6 ? (z + 6) * .28 : 0))); // 腮和肚皮是白的
      const inn = Math.min(1, (1 - f) * 2); /* 挖出来的面正好在边界上，f 只到一半 */ k0.lerp(c.line, ss(.2, .7, inn));
      let len = lerp(.82, .5, face); len = lerp(len, .24, ss(-10.6, -12, z) * ss(3, 1.6, ax)); len = lerp(len, .6, ss(4, 2.8, y) * face * ss(1.8, 3, ax)); len *= z < -8 ? lerp(.3, 1, ss(.95, 1.9, eye)) : 1; len = lerp(len, .42, ss(.2, .7, inn));
      if (inn > .5) return [len, .1, -.2, 1]; if (z < -6) return [len, x * .8, (y - 4.1) * .55, 3 - Math.max(0, -z - 9) * .5]; return [len, x * .15, -.9, 2.4];
    });
    // 小圆耳：外面焦糖色，里面粉的
    const ears = Sculpt.mesh([-1, 1].flatMap(k => [E([X0 + k * 3.55, 8.35, -4.9], [1.95, 1.95, .8], W, { k: .3, rot: [.12, -k * .42, -k * .34] }), E([X0 + k * 3.72, 8.5, -5.62], [1.42, 1.45, .66], W, { sub: 1, paint: 1, k: .3, ck: .3, fur: 0, rot: [.12, -k * .42, -k * .34] })]), { s: .22, k: .3 });
    paint(ears, (x, y, z, nx, ny, nz, f) => { const t = ss(.2, .48, 1 - f); k0.copy(c.cara).lerp(c.deep, .3).lerp(c.pink, t); return [lerp(.34, .13, t), x * .3, 1, .5]; });
    mk(Sculpt.mesh([-1, 1].map(k => E([X0 + k * 1.95, 1, -12.5], [1.15, .82, 1.35], W)), { s: .2, k: .1 }), solid({ color: col('#efb3a6'), roughness: 1 }, 'float f=fbm(vO*5.);K*=.84+.28*f;hgt=f*.05;'), hard); // 小脚是毛毡的，跟毛分开
    // 鞋口一圈卷毛
    const rim = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI * .02 + i / 14 * Math.PI * 1.04; rim.push([Math.cos(a) * 4.7, 2.3 + Math.sin(a) * 4.2, -1.4 + Math.sin(a) * -1.2 + (1 - Math.sin(a)) * 1.6]); }
    const ring = Sculpt.mesh(rim.slice(1).map((p, i) => C(rim[i], p, .85, .85, W, { k: .3 })), { s: .28, k: .3 }); paint(ring, (x, y, z, nx, ny, nz) => { k0.copy(c.cream); return [.5, Math.sin(x * 5 + y * 3), Math.sin(y * 6 + z * 2), Math.cos(z * 5 + x * 4)]; });
    const pl = { gloss: .5, rad: 13, lod: 3.4, seg: LITE ? 3 : 4, up: .72, lie: .85 }, fur = [furred(body, { ...pl, n: LITE ? 9000 : 44000, w: LITE ? .13 : .068, clump: .42, gather: .5 }), furred(ring, { ...pl, n: LITE ? 2500 : 10000, w: LITE ? .12 : .068, clump: .34, gather: .75, up: .8 }), furred(ears, { ...pl, n: LITE ? 2500 : 11000, w: LITE ? .09 : .052, clump: .3, gather: .4 })];
    // 五官贴着鞋面摆：从正前方找到这一点的表面在哪
    const bp = body.attributes.position, on = (x, y) => { let z = 0, b = 1e9; for (let i = 0; i < bp.count; i++) { const d = (bp.getX(i) - X0 - x) ** 2 + (bp.getY(i) - y) ** 2, q = bp.getZ(i); if (q < -6 && d < .3 && d * 6 + q < b) { b = d * 6 + q; z = q; } } return z; }, put = (geo, m, x, y, out, sc) => { const q = mk(geo, m, hard); q.position.set(X0 + x, y, on(x, y) - out); q.scale.set(...sc); return q; };
    const sph = new T.SphereGeometry(1, 28, 20), blk = new T.MeshStandardMaterial({ color: col('#1a1214'), roughness: .08 }), wht = new T.MeshStandardMaterial({ color: col('#ffffff'), roughness: .3, emissive: col('#ffffff'), emissiveIntensity: .25 }), thr = new T.MeshStandardMaterial({ color: col('#6d4535'), roughness: .9 });
    [-1, 1].forEach(k => { const z = on(k * EY[0], EY[1]); put(sph, blk, k * EY[0], EY[1], -.1, [.95, 1.02, .8]).rotation.y = k * .45; const h = mk(sph, wht, hard); h.position.set(X0 + k * EY[0] + .22, EY[1] + .42, z - .66); h.scale.set(.2, .2, .1); });
    put(sph, new T.MeshStandardMaterial({ color: col('#e58f88'), roughness: .45 }), 0, 4.15, .16, [.82, .55, .5]);
    const line = (pts, r = .085) => mk(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, y]) => V(X0 + x, y, on(x, y) - .2))), 24, r, 8), thr, hard); line([[0, 3.8], [0, 3.35], [0, 3]]); [-1, 1].forEach(k => line([[0, 3], [k * .45, 2.68], [k * 1, 2.72], [k * 1.4, 3.05]]));
    [-1, 1].forEach(k => { const q = mk(rbox(.5, .72, .24, .1), new T.MeshStandardMaterial({ color: col('#fffaf0'), roughness: .6 }), hard); q.position.set(X0 + k * .27, 2.42, on(k * .3, 2.5) - .14); }); // 两颗板牙：毛毡的
    const wm = new T.MeshStandardMaterial({ color: col('#fff6e6'), roughness: .5 }); [-1, 1].forEach(k => [[.55, .5], [0, .12], [-.5, -.32]].forEach(([a, b]) => { const x = k * 2.3, y = 3.5 + a * .75, z = on(x, y); mk(new T.TubeGeometry(new T.CatmullRomCurve3([V(X0 + x, y, z + .1), V(X0 + k * 4.5, y + b * .8 + .15, z - .35), V(X0 + k * 6.9, y + b * 1.7 - .05, z + .9)]), 16, .05, 6), wm, hard); }));
    return { fur, hard };
  }

  // ---------- 靠垫和枕头：四个角尖、中间鼓，边上一圈滚边 ----------
  const pilY = (a, b, t) => t * Math.pow(Math.max(0, (1 - a ** 4) * (1 - b ** 4)), .55) * (.86 + .14 * Math.cos(a * 1.5) * Math.cos(b * 1.5));
  function pillow(w, d, t, m, { pipe, dent, button, wr = .35 } = {}) { // 平放：w 左右，d 前后，t 半厚
    const g = new T.Group(); g.userData.top = (x, z) => pilY(clamp(x / w, -1, 1), clamp(z / d, -1, 1), t) - (dent ? dent(x, z) : 0); /* 上表面有多高 */
    const n = 56, P = [], Q = [], I = [], o1 = n + 1, edge = (a, b) => [a * w * (1 - .055 * (1 - b * b)), b * d * (1 - .055 * (1 - a * a))];
    for (const s of [1, -1]) for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = Math.sin((i / n - .5) * Math.PI), b = Math.sin((j / n - .5) * Math.PI), [x, z] = edge(a, b), r = Math.max(Math.abs(a), Math.abs(b)), y = pilY(a, b, t) + wr * (pleat(Math.atan2(b, a) * 9 + Math.sin(r * 5)) - .5) * ss(.55, .85, r) * ss(1, .9, r); P.push(x, s * y - (s > 0 && dent ? dent(x, z) : 0), z); Q.push((a + 1) * w, (b + 1) * d, 0); if (i < n && j < n) { const o = (s > 0 ? 0 : o1 * o1) + j * o1 + i; s > 0 ? I.push(o, o + o1, o + 1, o + 1, o + o1, o + o1 + 1) : I.push(o, o + 1, o + o1, o + o1, o + 1, o + o1 + 1); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('cu', new T.Float32BufferAttribute(Q, 3)); G.setIndex(I); G.computeVertexNormals(); mk(G, m, g);
    if (pipe) { const L = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) { const q = i / 6 - 1, [a, b] = [[q, -1], [1, q], [-q, 1], [-1, -q]][k], [x, z] = edge(a, b); L.push(V(x, 0, z)); } mk(new T.TubeGeometry(new T.CatmullRomCurve3(L, true, 'centripetal'), 160, .42, 8, true), pipe, g); }
    if (button) [1, -1].forEach(s => { const q = mk(new T.SphereGeometry(1.25, 24, 14).scale(1, .45, 1), pipe, g); q.position.y = s * (t - (dent ? dent(0, 0) : 0) + .1); }); return g;
  }

  // ---------- 书包：圆角的包身、翻盖、前袋、背带 ----------
  function pack() {
    const g = new T.Group(), cv = (c, ex = '') => fabric({ color: col(c), roughness: .85 }, `float x=ln(vO.x*16.+vO.z*4.),y=ln(vO.y*16.);K*=.9+.05*x+.05*y+.08*vn(vO*.6);hgt+=(x+y)*.008;${ex}`), DK = '#38655d', MU = '#dba04a';
    mk(plain(Sculpt.mesh([X([0, 16.5, 0], [13.6, 16.5, 8], 6.4, '#fff'), E([0, 26, .4], [12, 13.4, 7.4], '#fff', { k: 6 })], { s: .8, k: 5, extra: .6, disp: (x, y, z) => -.3 * (pleat(y * .22 + Math.sin(x * .2) * 1.4) - .5) * ss(4, 12, y) })), cv('#4f8a80'), g);
    // 翻盖压在前面，边上一道深色包边
    mk(plain(Sculpt.mesh([X([0, 33, -2.4], [12.4, 6.4, 7.2], 5.6, '#fff', { rot: [.16, 0, 0] }), X([0, 27.4, -7.8], [11.6, 7.4, 1.4], 1.3, '#fff', { k: 4, rot: [.06, 0, 0] })], { s: .7, k: 4 })), cv('#5b998e', `K=mix(K,${v3(DK)},smoothstep(21.7,21.5,vO.y));`), g);
    // 前袋：另一种颜色，拉链和拉头
    mk(plain(Sculpt.mesh([X([0, 10.6, -9.4], [10, 7.6, 3], 2.6, '#fff')], { s: .5, k: 1 })), cv(MU, 'float z=vO.y-14.6;if(vON.z<-.2||abs(vON.x)>.4){K=mix(K,vec3(.12,.1,.09),smoothstep(.36,.3,abs(z)));float t=step(.3,fract(vO.x*1.7+vO.z*1.7));K=mix(K,vec3(.75,.68,.5),t*smoothstep(.16,.1,abs(z)));hgt+=-smoothstep(.36,.3,abs(z))*.05;}'), g);
    const me = new T.MeshStandardMaterial({ color: col('#d8c69a'), roughness: .25, metalness: .9 }), st = cv(DK), stp = (p, w = 1.5, h = .35) => mk(tube(p, [[0, w, h], [1, w, h]], { nu: 40, nv: 16, e: 3 }), st, g); const zp = mk(rbox(.7, 2, .3, .14), me, g); zp.position.set(-6.4, 13.4, -12.6);
    [-5.4, 5.4].forEach(x => { mk(tube([[x, 30, -10.2], [x, 24, -10.1], [x, 18.6, -9.6], [x, 17.4, -9]], [[0, .95, .22], [1, .95, .22]], { up: [0, 0, 1], nu: 24, nv: 14, e: 3 }), st, g); const b = mk(new T.TorusGeometry(1.15, .24, 8, 4).rotateZ(Math.PI / 4), me, g); b.position.set(x, 22.6, -10.6); }); // 两条扣带
    stp([[-3.6, 38.6, 0], [-3, 42.4, 0], [3, 42.4, 0], [3.6, 38.6, 0]], .9, .45); [-1, 1].forEach(s => mk(tube([[s * 5, 36, 6.6], [s * 7.4, 34, 11.2], [s * 8.8, 20, 12], [s * 9.6, 7, 9.4], [s * 10, 3, 7]], [[0, 1.7, .7], [.6, 1.9, .75], [.8, .9, .3], [1, .9, .3]], { up: [0, 0, 1], nu: 50, nv: 18, e: 3 }), st, g));
    const pa = mk(new T.CylinderGeometry(2.3, 2.3, .3, 40).rotateX(Math.PI / 2), solid({ color: col('#f3e7d2'), roughness: .8 }, `vec2 q=vO.xy;float h=min(length(q*vec2(1.,1.08)-vec2(0.,-.1))-1.25,min(length(q-vec2(-.95,1.))-.46,length(q-vec2(.95,1.))-.46));K=mix(K,${v3('#c88a4c')},smoothstep(.05,-.05,h));K=mix(K,vec3(.05,.03,.03),smoothstep(.04,-.04,min(length(q-vec2(-.45,.1)),length(q-vec2(.45,.1)))-.15));K=mix(K,${v3(DK)},smoothstep(.05,-.05,abs(length(q)-2.1)-.09));`), g); pa.position.set(5.2, 9.2, -12.35); return g; // 仓鼠布贴
  }
  // ---------- 垫料袋：两头封口压平的塑料袋，鼓鼓的 ----------
  function bag() {
    const g = tube([[0, 3.4, -21.5], [0, 4, -19], [0, 8, -10], [0, 8.9, 0], [0, 8, 10], [0, 4, 19], [0, 3.4, 21.5]], [[0, 13.4, .16], [.075, 13.4, .16], [.24, 14.8, 7], [.5, 15.2, 8.9], [.76, 14.8, 7], [.925, 13.4, .16], [1, 13.4, .16]], { nu: 130, nv: 110, e: 2.5, floor: .1, wr: (l, a, u) => { const k = Math.min(u, 1 - u); return 1.25 * bump(k, .15, .075) * (pleat(a * 8 + Math.sin(a * 3) * .8) - .55) + .5 * bump(k, .3, .1) * (pleat(a * 4.5 + u * 9) - .5) + .28 * ss(.12, .3, k) * Math.sin(a * 3 + u * 11) * Math.sin(u * 17 + a); } });
    return new T.Mesh(g, fabric({ color: col('#efe6d6'), roughness: .34 }, `float e=min(vC.x,${g.L.toFixed(1)}-vC.x);K=mix(K,vec3(.36,.55,.38),smoothstep(-.06,.06,e-3.1)*smoothstep(.06,-.06,e-9.4));K=mix(K,vec3(.93,.78,.42),smoothstep(.06,-.06,abs(e-10.2)-.35));if(e<3.)hgt+=.06*ln(e*7.);K*=.95+.08*vn(vO*.6);
      if(vON.y>.0){vec2 q=vO.xz;float d=length(q/vec2(9.4,8.2));K=mix(K,vec3(.98,.9,.74),smoothstep(1.01,.99,d));K=mix(K,vec3(.36,.55,.38),smoothstep(.03,.015,abs(d-.93)));q.y-=.6;q*=.72;float h=min(length(q*vec2(1.,1.06))-2.7,min(length(q-vec2(-2.05,-2.05))-1.,length(q-vec2(2.05,-2.05))-1.));K=mix(K,vec3(.75,.44,.2),smoothstep(.05,-.05,h));K=mix(K,vec3(.97,.86,.68),smoothstep(.05,-.05,length((q-vec2(0.,1.2))*vec2(.8,1.))-1.25));K=mix(K,vec3(.05,.03,.03),smoothstep(.05,-.05,min(length(q-vec2(-1.1,-.2)),length(q-vec2(1.1,-.2)))-.36));K=mix(K,vec3(.85,.42,.38),smoothstep(.04,-.04,length((q-vec2(0.,.62))*vec2(.8,1.))-.26));}`)); // 印着一只仓鼠头
  }

  // ---------- 主人的睡衣：条纹顺着袖子和裤腿走，有领子、扣子、胸袋、滚边 ----------
  const PB = v3('#9fb7cf'), pj = (n, ex = '') => fabric({ color: col('#f1f1ea'), roughness: .95 }, `float sp=smoothstep(.2,.27,abs(fract(vC.y*${n.toFixed(1)}+.5)-.5)*2.);K=mix(${PB},K,sp);K*=.9+.07*vn(vO*5.)+.03*ln(vC.x*24.)+.02*ln(vC.y*${(n * 90).toFixed(0)}.);hgt+=.012*vn(vO*7.);${ex}`);
  const hem = (q, b = 2.6) => `{float q=${q};K=mix(K,${PB}*(.93+.07*vn(vO*5.)),smoothstep(${b},${(b - .06).toFixed(2)},q));K=mix(K,vec3(.93,.92,.86),smoothstep(.06,-.02,abs(q-${b})-.2));hgt+=smoothstep(.12,-.02,abs(q-${b})-.2)*.07;}`;
  const sleeve = (P, up, o = {}) => { const L = new T.CatmullRomCurve3(P.map(q => V(...q)), false, 'centripetal').getLength(); return new T.Mesh(tube(P, o.S || [[0, 5.9, 5.9], [.22, 5.5, 5.5], [.55, 4.9, 4.9], [.9, 4.7, 4.6], [1, 4.6, 4.4]], { up, nu: 70, nv: 44, open: [0, 4.5], wr: (l, a, u) => ((o.f ?? .55) * bump(u, o.b ?? .5, .16) * (pleat(l * .75 + Math.cos(a - .6) * 1.3) - .5) + (o.c ?? .3) * bump(u, .87, .11) * (pleat(l * .9 + Math.sin(a) * 1.1) - .5)) }), pj(o.n || 7, hem(`${L.toFixed(1)}-vC.x`))); };
  function torso() {
    const g = new T.Group(), S = [[0, 4.7, 4.5], [.07, 8.7, 5.9], [.14, 11.6, 7.4], [.27, 12.4, 9], [.48, 12, 9], [.7, 13.4, 10.2], [.88, 15.8, 11.8], [1, 16.2, 11.6]], P = [[0, .9, -2.1], [0, -10, -2.8], [0, -24, -2.4], [0, -43, -1.9]], L = 43.9;
    /* 领口：正面真的开一道浅衩，里面是脖子和胸口的皮肤（body.js 的脖子一直长到胸口），不是画在衣服上的一块肉色。
       衩口上宽下窄，和领圈接的地方是圆的，领子才能顺着翻过去，不折出一个角 */
    const SD = 5.4, sec = prof(S), hw = l => l >= SD ? 0 : 2.9 * Math.pow(1 - l / SD, .7) + 1.2 * Math.exp(-l / .8), slit = l => { const h = hw(Math.max(0, l)); return h ? Math.asin(Math.pow(h / sec(Math.max(0, l) / L)[0], 1.125)) : 0; };
    mk(tube(P, S, { up: [0, 0, 1], nu: 110, nv: 90, e: 2.25, open: [3, 6], slit, wr: (l, a) => .55 * bump(l, 29, 8) * (pleat(l * .42 + Math.cos(a) * 1.5) - .5) + .3 * bump(l, 10, 5) * ss(5, 10, l) * (1 - bump(a, Math.PI / 2, .8)) * (pleat(l * .5 + Math.cos(a) * 2.6) - .5) }), pj(16, `float fr=(fract(vC.y+.25)-.5)*74.;if(abs(fr)<20.&&vON.z>0.){K=mix(K,vec3(.93,.92,.86),smoothstep(.05,-.03,abs(fr+1.9)-.2)*smoothstep(4.6,5.6,vC.x));hgt+=smoothstep(-2.,-1.8,fr)*smoothstep(2.4,-2.,fr)*.12;vec2 p=vec2(vO.x-6.9,vO.y+16.4);float b=max(abs(p.x)-3.3,max(abs(p.y)-3.6,-p.y-3.1-(3.3-abs(p.x))*.3));hgt+=smoothstep(.06,-.06,b)*.16;K*=1.-.22*smoothstep(.25,.0,abs(b-.1));if(b<0.&&p.y>2.2)K=${PB};if(b<0.)K=mix(K,vec3(.93,.92,.86),smoothstep(.05,-.03,abs(p.y-2.2)-.17));}` + hem(`${L.toFixed(1)}-vC.x`, 2.2)), g);
    /* 翻领：一整条，从后颈绕到衩口底，两头是圆角领尖。领面的每个点都贴着衣服表面量出来再垫高一点，
       所以绕过肩膀时不会埋进衣服里（以前是单独摆的一圈，肩上那段沉下去了，看着像断成三截） */
    const cen = u => [lerp(.9, P[3][1], u), -2.1 + (u < .25 ? lerp(0, -.7, u / .25) : -.7)], pw = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / 2.25), skin0 = (ph, l) => { const u = Math.max(0, l) / L, [y, z] = cen(u), q = [-1, -.5, 0, .5, 1].map(d => sec(Math.abs(u + d * Math.min(.05, u * .8 + .01)))), w = q.reduce((s, v) => s + v[0], 0) / 5 + .06, h = q.reduce((s, v) => s + v[1], 0) / 5 + .06; /* 抹平一点，领子上才没有横折 */ return V(pw(Math.sin(ph)) * w, y, z + pw(Math.cos(ph)) * h); };
    const sf = (ph, l) => { const p = skin0(ph, l), a = skin0(ph + .03, l).sub(p), b = skin0(ph, l + .3).sub(skin0(ph, l)), n = V().crossVectors(b, a).normalize(); if (n.x * p.x + n.z * (p.z + 2.3) < 0) n.negate(); return [p, n]; };
    const N = 120, FS = .72, LB = SD + .8, Q = [], U = [], I = [], ST = 5, m = 20, YU = V(0, 1, 0);
    for (let i = 0; i <= N; i++) {
      const f = i / N * 2 - 1, k = Math.abs(f), sg = f < 0 ? -1 : 1, li = k < FS ? 0 : LB * (k - FS) / (1 - FS), pi = k < FS ? lerp(Math.PI, slit(0), k / FS) : slit(li), po = lerp(Math.PI, .44, Math.pow(k, .95)), lo = lerp(3.2, 7.7, ss(.5, 1, k)), cr = Math.max(0, (k - .9) / .1), om = 1 - .26 * (1 - Math.sqrt(Math.max(0, 1 - cr * cr))), hs = lerp(1.7, .2, ss(.45, 1, k)), W = lerp(4.1, 5.2, k);
      const [p0, n0] = sf(pi, li), up = V().copy(YU).lerp(n0, ss(0, 3.4, li)).normalize(), rd = V(n0.x, 0, n0.z).normalize();
      for (let j = 0; j <= m; j++) {
        const q = V(); let e = 9;
        if (j < ST) { const t = j / ST; q.copy(p0).addScaledVector(rd, lerp(-.75, -.18, t) * (1 - ss(0, 3, li)) - .1).addScaledVector(up, lerp(-1.1, hs, Math.sin(t * Math.PI / 2)) + .1 * t); } // 立起来的那一圈，贴着脖子
        else if (j < m) { const o = (j - ST) / (m - 1 - ST), oo = o * om, [p1, n1] = sf(lerp(pi, po, oo), lerp(li, lo, oo)); q.copy(p1).addScaledVector(n1, .46 + .3 * Math.sin(Math.min(1, o * 1.05 + .1) * Math.PI)).addScaledVector(up, hs * Math.pow(1 - o, 1.9)); e = (1 - o) * W; } // 翻下来，盖在衣服上
        else { const [p1, n1] = sf(lerp(pi, po, om * .985), lerp(li, lo, om * .985)); q.copy(p1).addScaledVector(n1, -.4); e = 0; } // 领边往下收，看得出布的厚度
        Q.push(q.x * sg, q.y, q.z); U.push(e, f, 0); if (i < N && j < m) { const a = i * (m + 1) + j; I.push(a, a + m + 1, a + 1, a + m + 1, a + m + 2, a + 1); }
      }
    }
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); cg.setAttribute('cu', new T.Float32BufferAttribute(U, 3)); cg.setIndex(I); cg.computeVertexNormals(); { const i = (N / 2 * (m + 1) + 12), nn = cg.attributes.normal; if (nn.getZ(i) > 0) { for (let t = 0; t < I.length; t += 3) { const k = I[t]; I[t] = I[t + 1]; I[t + 1] = k; } cg.setIndex(I); cg.computeVertexNormals(); } }
    mk(cg, fabric({ color: col('#7899bd'), side: T.DoubleSide }, 'float d=min(vC.x,(1.-abs(vC.y))*19.);K=mix(K,vec3(.93,.92,.86),smoothstep(.5,.42,d));K*=.92+.08*vn(vO*5.);hgt+=smoothstep(.5,.42,d)*.05;'), g); // 滚边一直包到领边下面，弯腰时领边翘起来也不会露出一道黑
    const bt = new T.MeshStandardMaterial({ color: col('#fbf6ea'), roughness: .3 }); [-11.5, -18.5, -25.5, -32.5].forEach(y => { const u = (.9 - y) / L, b = mk(new T.CylinderGeometry(.95, .95, .5, 24).rotateX(Math.PI / 2), bt, g); b.position.set(.2, y, lerp(-2.6, -2.9, u) + sec(u)[1] + .15 + Math.max(0, u - .55) * 2.6); b.rotation.x = -.02; }); return g;
  }
  return { bag, pj, hem, sleeve, torso, tube, sweepFlat, fabric, plain, prof, pleat, bump, crumple, rib, mk, jeans, sock, pile, hoodie, slipper, pillow, pack, KN };
})();
