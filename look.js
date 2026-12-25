/* 光和材质。
   1. 光：提前用光线追踪算好光在屋里反弹几次之后的亮度，存成一格一格的"测光点"，运行时按位置和朝向去查。
      整间卧室一份粗的（贴地密、高处疏，仓鼠大部分时间贴着地），笼子里另有一份细的。白天、夜里各一套，台灯亮起来时再加一份。
      会动的东西（仓鼠、主人、能拖的家具）也吃得到这份光；家具和仓鼠自己挡住的光，用几个球近似着扣掉。
      明暗差是刻意压缩过的：照真实算，床底和墙角会死黑，绘本的感觉就没了。
   2. 材质：真实扫描的木头和树皮。颜色仍然是原来那套，扫描图只提供木纹、起伏和反光的不均匀。布料没换，扫描图在仓鼠眼里看不出差别。
   3. 刨花：真的一片片堆起来，见 litter.js。
   贴图没取到时一切照旧，用原来的画面也能玩。Look.set(false) 可以切回原来的样子，做对比用。 */
const Look = (() => {
  const { cage, items, bedding, env, ham } = World, { hw: HW, hd: HD, bed: B } = CAGE;
  const GO = [-52, 1, -28], GS = 2, GN = [60, 23, 35], MAX = { day: 3, night: 1, lamp: 2 };
  const RO = [-187.5, 0, -157.5], RS = 5, RN = [76, 18, 64], RY = [1.5, 4.5, 8.5, 13.5, 20, 28, 37, 49.5, 58, 66, 76, 84, 95, 112, 135, 165, 200, 236]; // 桌面、床面、椅面上方都特意留了一层
  // 先整张取下来再解码：光照图要在画布里读回数字，直接用 <img> 的地址，有的环境不让读
  const img = async src => { const r = await fetch(src); if (!r.ok) throw new Error(src + ' ' + r.status); const u = URL.createObjectURL(await r.blob()); return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); };

  // ---------- 预先算好的光 ----------
  const L = { uVol: { value: null }, uRoom: { value: null }, uLampV: { value: null }, uVK: { value: 0 }, uVS: { value: 3 }, uLmp: { value: 0 }, uDk: { value: 1.9 }, uVO: { value: new T.Vector3(CAGE.x + GO[0] - GS / 2, GO[1] - GS / 2, CAGE.z + GO[2] - GS / 2) }, uVN: { value: new T.Vector3(...GN) }, uVC: { value: new T.Vector4(CAGE.x, CAGE.z, HW, HD) }, uOc: { value: [0, 1, 2, 3].map(() => new T.Vector4(0, -99, 0, .01)) } };
  const G1 = v => v.toFixed(3), YT = (() => { let o = ''; for (let i = 0; i < 17; i += 4) { const a = [0, 1, 2, 3].map(j => RY[Math.min(i + j, 16)]), b = [0, 1, 2, 3].map(j => i + j < 17 ? 1 / (RY[i + j + 1] - RY[i + j]) : 0); o += `+dot(clamp((y-vec4(${a.map(G1)}))*vec4(${b.map(v => v.toFixed(5))}),0.,1.),vec4(1.))`; } return o.slice(1); })(); // 高度 → 第几层
  const VOL = `precision highp sampler3D;uniform sampler3D uVol,uRoom,uLampV;uniform vec3 uVO,uVN;uniform vec4 uVC,uOc[4];uniform float uVK,uVS,uLmp,uDk;
vec3 volD(vec3 t,float s){vec3 c=texture(uVol,vec3(t.xy,(s+clamp(t.z,.5/uVN.z,1.-.5/uVN.z))/6.)).rgb;return c*c;}
vec3 vCage(vec3 p,vec3 n,vec3 w){vec3 t=clamp((p+n*1.3-uVO)/(uVN*${GS.toFixed(1)}),.002,.998);return volD(t,n.x>0.?0.:1.)*w.x+volD(t,n.y>0.?2.:3.)*w.y+volD(t,n.z>0.?4.:5.)*w.z;}
vec3 volR(sampler3D m,vec3 t,float s){vec3 c=texture(m,vec3(t.xy,(s*${RN[1]}.+t.z+.5)/${RN[1] * 6}.)).rgb;return c*c;}
vec3 vRoom(sampler3D m,vec3 p,vec3 n,vec3 w){p+=n*vec3(3.,1.8,3.);float y=p.y;vec3 t=vec3((p.x-(${G1(RO[0] - RS / 2)}))/${G1(RN[0] * RS)},(p.z-(${G1(RO[2] - RS / 2)}))/${G1(RN[2] * RS)},${YT});t.xy=clamp(t.xy,.007,.993);return volR(m,t,n.x>0.?0.:1.)*w.x+volR(m,t,n.y>0.?2.:3.)*w.y+volR(m,t,n.z>0.?4.:5.)*w.z;}
float vIn(vec3 p){vec3 t=(p-uVO)/(uVN*${GS.toFixed(1)}),e=min(t,1.-t)*uVN*${GS.toFixed(1)};return smoothstep(0.,6.,min(e.x,e.z))*smoothstep(0.,2.5,e.y);}
vec3 vLight(vec3 p,vec3 n){vec3 w=n*n,E=vec3(0.);float k=vIn(p);if(k<1.)E+=vRoom(uRoom,p,n,w)*(1.-k);if(k>0.)E+=vCage(p,n,w)*k;E*=uVS;if(uLmp>0.)E+=vRoom(uLampV,p,n,w)*uLmp;return E;}
float vOcc(vec3 p,vec3 n){float o=1.;for(int i=0;i<4;i++){vec3 d=uOc[i].xyz-p;float l=length(d);o*=1.-.85*max(0.,dot(n,d)/l)*min(1.,uOc[i].w*uOc[i].w/(l*l));}
  // 刨出来的坑：越往下越暗（测光时垫料是平的，这里补上）
  vec2 q=abs(p.xz-uVC.xy);float pit=smoothstep(0.,9.,${(B - .4).toFixed(1)}-p.y)*step(q.x,uVC.z-.6)*step(q.y,uVC.w-.6);return o*(1.-.72*pit);}
`;
  const USE = `#include <lights_fragment_maps>
if(uVK>0.){vec3 wP=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,wN=inverseTransformDirection(geometry.normal,viewMatrix);float oc=vOcc(wP,wN);vec3 E=vLight(wP,wN)*oc;float eL=dot(E,vec3(.3,.55,.15));E=mix(vec3(eL),E,.84)*(1.+uDk*exp(-eL*16.))*PI;vec3 old=irradiance+iblIrradiance;
  radiance*=mix(1.,clamp(dot(E,vec3(.33))/max(.001,dot(old,vec3(.33)))*.9,0.,1.15),uVK);irradiance=mix(irradiance,E,uVK);iblIrradiance*=1.-uVK;THIN}`;
  // 刨花堆很白，光在缝里要弹好多次才被吃掉：所以阴影里也不该发棕、坑底也不该发黑（测光时把它当成了一整块平面）
  const BED = 'irradiance*=mix(1.,1./max(oc,.3),.5);{float bl=dot(irradiance,vec3(.3,.55,.15));irradiance=mix(irradiance,mix(irradiance,bl*vec3(1.24,1.,.72),.6)*1.38,uVK);}';
  const seen = new Set();
  function light(m) {
    if (!m.isMeshStandardMaterial || seen.has(m)) return; seen.add(m); const old = m.onBeforeCompile, key = m.customProgramCacheKey.call(m);
    m.onBeforeCompile = (s, r) => { old && old.call(m, s, r); Object.assign(s.uniforms, L); s.fragmentShader = s.fragmentShader.replace('void main() {', VOL + 'void main() {').replace('#include <lights_fragment_maps>', USE.replace('THIN', (m.userData.thin ? 'irradiance+=vLight(wP,-wN)*oc*PI*uVK*.45;' : '') + (m.userData.bed ? BED : ''))); };
    m.customProgramCacheKey = () => key + '|vol' + (m.userData.thin ? 't' : '') + (m.userData.bed ? 'b' : ''); m.needsUpdate = true;
  }

  // ---------- 扫描材质 ----------
  const wait = [], texs = {}, tex = (n, srgb) => texs[n] || (texs[n] = (() => { const t = new T.Texture(); texs[n] = t; wait.push(img('tex/' + n + '.jpg').then(i => { t.image = i; t.format = T.RGBFormat; t.needsUpdate = true; })); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 12; return t; })());
  const MEAN = { maple: '.769,.659,.483', ash: '.414,.298,.206', bark: '.128,.105,.063', floor: '.331,.219,.127', shav: '1.,1.,1.' };
  const PN = `vec3 pn(vec3 p,vec3 N,vec2 m,vec2 uv){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(uv),d=dFdy(uv);vec3 x=cross(b,N),y=cross(N,a),t=x*c.x+y*d.x,s=x*c.y+y*d.y;float k=inversesqrt(max(max(dot(t,t),dot(s,s)),1e-20));return normalize(N+(t*m.x+s*m.y)*k);}\n`;
  /* K 是原来的颜色；扫描图除以自己的平均色再乘上去，所以整体色调不变，只多出真实的纹理。
     U：贴图坐标（厘米 → 贴图）。扫描图一张是一米见方，仓鼠贴着看会糊，所以缩小用，再叠一层更细的同一张图。 */
  function real(name, o, { U, amt = 1, nrm = 1, fine = 0, fk = 5.3, rg = [0, 1], pre = '', post = '', thin, cut = '' }) {
    const m = new T.MeshStandardMaterial({ roughness: 1, ...o }); if (thin) m.userData.thin = 1;
    const glsl = `vec3 K=diffuseColor.rgb;float hgt=0.;vec2 U;{${pre}U=${U};}vec3 sc=pow(texture2D(tC,U).rgb,vec3(2.2))/vec3(${MEAN[name]});vec4 sn=texture2D(tN,U);${fine ? `vec2 U2=U*${fk.toFixed(2)}+.37;vec3 s2=pow(texture2D(tC,U2).rgb,vec3(2.2))/vec3(${MEAN[name]});sc*=mix(vec3(1.),s2,${fine.toFixed(2)});sn=mix(sn,texture2D(tN,U2),.35);` : ''}K*=max(vec3(0.),mix(vec3(1.),sc,${amt.toFixed(2)}));{${post}}diffuseColor.rgb=K;${cut}`;
    m.onBeforeCompile = s => {
      s.uniforms.tC = { value: tex(name + '_c') }; s.uniforms.tN = { value: tex(name + '_n') };
      s.vertexShader = 'varying vec3 vO,vON;varying vec2 vR,vS;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;vS=uv;vR=vec2(0.);\n#ifdef USE_INSTANCING\nvR=fract(instanceMatrix[3].xz*vec2(1.37,2.11));\n#endif\n');
      s.fragmentShader = 'varying vec3 vO,vON;varying vec2 vR,vS;uniform sampler2D tC,tN;\n' + NOISE + PN + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + glsl)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=clamp(${rg[0].toFixed(2)}+sn.z*${rg[1].toFixed(2)},.05,1.);`)
        .replace('#include <normal_fragment_maps>', `normal=pn(-vViewPosition,normal,(sn.xy*2.-1.)*${nrm.toFixed(2)},U);normal=bmp(-vViewPosition,normal,hgt);`);
      if (thin) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Thin(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){RE_Direct_Physical(directLight,geometry,material,reflectedLight);reflectedLight.directDiffuse+=saturate(-dot(geometry.normal,directLight.direction))*.5*PI*directLight.color*BRDF_Diffuse_Lambert(material.diffuseColor*vec3(1.04,.9,.7));}
#undef RE_Direct
#define RE_Direct RE_Thin`);
    };
    m.customProgramCacheKey = () => 'real' + name + glsl + nrm + rg + (thin ? 't' : ''); return m;
  }
  // 顺着某个轴的木纹：贴图的横向就是纹理方向
  const along = (ax, cm) => { const [a, b, c] = { x: ['x', 'y', 'z'], y: ['y', 'x', 'z'], z: ['z', 'y', 'x'] }[ax]; return `vec2(vO.${a},abs(vON.${b})>.6?vO.${c}+3.1:vO.${b})/${cm.toFixed(1)}`; };
  const swaps = [], extra = [], hide = [];
  const swap = (mesh, m) => { swaps.push([mesh, mesh.material, m]); light(m); };


  // ---------- 木桩：树皮按扫描图的沟壑真的凹进去 ----------
  function stumpG(h) {
    const N = LITE ? 200 : 380, R = LITE ? 36 : 70, c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.drawImage(h, 0, 0, 512, 512); const D = g.getImageData(0, 0, 512, 512).data, at = (u, v) => { u = (u % 1 + 1) % 1 * 512; v = (v % 1 + 1) % 1 * 512; const i = u | 0, j = v | 0, a = u - i, b = v - j, q = (x, y) => D[((y & 511) * 512 + (x & 511)) * 4]; return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b) / 255; };
    const sil = a => 1 + Math.sin(a * 3 + 1) * .022 + Math.sin(a * 5 + .4) * .016, rad = (a, y) => 5 * sil(a) + 1.25 * Math.exp(-(y + .5) * .85) * (.3 + .7 * Math.pow(.5 + .5 * Math.cos(a * 5 + .7), 1.5));
    const P = [], U = [], I = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const a = i / N * TAU, t = Math.min(1, j / (R - 4)), y = -1 + t * 4.95, u = i / N, v = .62 + y / 31, d = at(u, 1 - v), n = j - (R - 4); let k = rad(a, y) - .28 + Math.pow(d, .8) * .62, Y = y + (n > -6 ? (d - .5) * .16 : 0); if (n > 0) { k = lerp(k, rad(a, 3.7) - .34, n / 4); Y = lerp(Y, 3.9, n / 4); } P.push(Math.cos(a) * k, Y, Math.sin(a) * k); U.push(u, v + (n > 0 ? n * .004 : 0)); if (j < R && i < N) { const o = j * (N + 1) + i; I.push(o, o + N + 1, o + 1, o + 1, o + N + 1, o + N + 2); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); const q = G.attributes.normal; for (let j = 0; j <= R; j++) { const a = j * (N + 1), b = a + N, x = q.getX(a) + q.getX(b), y = q.getY(a) + q.getY(b), z = q.getZ(a) + q.getZ(b), l = Math.hypot(x, y, z); q.setXYZ(a, x / l, y / l, z / l); q.setXYZ(b, x / l, y / l, z / l); } return G;
  }

  // ---------- 装上 ----------
  const find = (f, r = World.scene) => { const o = []; r.traverse(q => q.isMesh && f(q) && o.push(q)); return o; }, byMat = m => find(q => q.material === m), add = (p, m) => { m.castShadow = m.receiveShadow = true; m.visible = false; p.add(m); extra.push(m); light(m.material); return m; };
  // 等贴图到齐才动场景：取不到或太慢就直接放弃，原来的画面原封不动，照常能玩
  let once; const load = (ms = 20000) => once || (once = apply(ms));
  async function apply(ms) {
    const slow = new Promise((_, no) => setTimeout(no, ms, new Error('画面素材加载太慢'))); slow.catch(() => {});
    ['ash', 'maple', 'bark', 'floor', 'shav'].forEach(n => { tex(n + '_c'); tex(n + '_n'); }); await Promise.race([Promise.all(wait), slow]);
    const [cd, cn, rd, rn, rl, bh] = await Promise.race([slow, Promise.all(['light-cage-day.png', 'light-cage-night.png', 'light-room-day.png', 'light-room-night.png', 'light-room-lamp.png', 'bark_h.jpg'].map(f => img('tex/' + f)))]);
    // 图片里是一行行的切片，拆回三维。粗的那份把高度放在最后一维，好按层取
    const vol = (i, [X, Y, Z], tall) => { const c = document.createElement('canvas'); c.width = X * Z; c.height = Y * 6; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const s = g.getImageData(0, 0, X * Z, Y * 6).data, o = new Uint8Array(X * Y * Z * 6 * 4); for (let q = 0; q < 6; q++) for (let y = 0; y < Y; y++) for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) { const a = ((q * Y + y) * X * Z + z * X + x) * 4, b = (tall ? x + X * (z + Z * (q * Y + y)) : x + X * (y + Y * (q * Z + z))) * 4; o[b] = s[a]; o[b + 1] = s[a + 1]; o[b + 2] = s[a + 2]; o[b + 3] = 255; } const t = tall ? new T.DataTexture3D(o, X, Z, Y * 6) : new T.DataTexture3D(o, X, Y, Z * 6); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
    const V = { day: [vol(cd, GN), vol(rd, RN, 1)], night: [vol(cn, GN), vol(rn, RN, 1)] }; L.uLampV.value = vol(rl, RN, 1);
    // 浅木：笼子木框、书桌、椅子、层板、画框；深木：床架、床头柜、窗帘杆
    const fr = { x: real('maple', { color: col('#dcc19c') }, { U: along('x', 26), amt: 3, fine: .8, nrm: 2, rg: [.1, .6] }), y: real('maple', { color: col('#dcc19c') }, { U: along('y', 26), amt: 3, fine: .8, nrm: 2, rg: [.1, .6] }), z: real('maple', { color: col('#dcc19c') }, { U: along('z', 26), amt: 3, fine: .8, nrm: 2, rg: [.1, .6] }) };
    const fm = new Map([[World.M.wood, fr.x], [World.M.woodY, fr.y], [World.M.woodZ, fr.z]]); const dk = ax => real('ash', { color: col('#8f6d52') }, { U: along(ax, 34), amt: 1.3, fine: .8, nrm: 2, rg: [.16, .6] }); fm.set(World.M.dark, dk('x')); fm.set(World.M.darkY, dk('y')); find(q => fm.has(q.material), cage).forEach(q => swap(q, fm.get(q.material)));
    // 屋里的家具比笼子大得多，木纹也放大一号、对比收一点，不然桌面看着又灰又花
    const fu = ax => real('maple', { color: col('#e3bd8b') }, { U: along(ax, 58), amt: 1.7, fine: .6, fk: 3.7, nrm: 1.5, rg: [.12, .6] }); fm.set(World.M.wood, fu('x')); fm.set(World.M.woodY, fu('y')); fm.set(World.M.woodZ, fu('z')); find(q => fm.has(q.material), World.room).forEach(q => swap(q, fm.get(q.material)));
    // 木屋
    const H = cage.children.find(c => c.isGroup && c.position.x === 26 && c.position.z === -11).children, ash = { amt: 1.25, fine: .8, nrm: 2.4, rg: [.18, .62] };
    const pre = 'float id=floor((vO.x+40.)/3.95);'; const wall = real('ash', { vertexColors: true, color: col('#f4e4cc') }, { ...ash, pre, U: 'vec2(vO.y+id*7.3,(abs(vON.x)>.7?vO.z:vO.x)+id*3.1)/21.' }); H.slice(0, 4).forEach(q => swap(q, wall));
    const post = real('ash', { color: col('#cda97c') }, { ...ash, U: 'vec2(vO.y,atan(vO.z,vO.x)*1.3)/18.' }); H.slice(4, 8).forEach(q => swap(q, post));
    const beam = ax => real('ash', { color: col(ax === 'z' ? '#e3cda6' : '#c8a47a') }, { ...ash, U: along(ax, 20) }); swap(H[13], beam('x')); swap(H[17], beam('x')); const bz = beam('z'); swap(H[18], bz); swap(H[19], bz);
    // 木桩：树皮、锯面、小蘑菇
    const st = items[0].g.children; hide.push(st[0]); add(items[0].g, new T.Mesh(stumpG(bh), real('bark', { color: col('#8f7159') }, { U: 'vS', amt: .8, nrm: .55, rg: [.2, .75], post: `float mo=smoothstep(.45,.8,vn(vO*vec3(.55,.8,.55)+4.)+vO.y*.05)*step(vO.y,3.9);K=mix(K,vec3(.17,.2,.07)*(.6+.6*dot(sc,vec3(.33))),mo*.6);K=mix(K,vec3(.5,.34,.2),smoothstep(3.86,3.93,vO.y)*.55);` })));
    swap(st[1], real('ash', { color: col('#d8b88a') }, { U: 'vO.xz/11.', amt: .5, nrm: 1.2, fine: .5, rg: [.3, .55], post: `float a=atan(vO.z,vO.x),r=length(vO.xz-vec2(.4,-.3))*(1.+.05*sin(a*2.+.6)+.035*sin(a*5.))+vn(vec3(cos(a)*2.4,sin(a)*2.4,1.))*.45;float w=r*3.1+vn(vec3(r*1.7,0.,3.))*1.6;float s=fract(w),l=smoothstep(.35,.92,s)*(1.-smoothstep(.93,1.,s));K*=mix(vec3(1.04),vec3(.70,.54,.38),l*(.35+.6*vn(vec3(floor(w)*3.7,1.,1.))));K*=mix(vec3(.72,.56,.42),vec3(1.),smoothstep(.15,1.5,r));float ray=vn(vec3(a*46.,r*.5,2.));K*=.93+.11*ray;float ck=0.;for(int i=0;i<4;i++){float b=1.9*float(i)+.7,d=abs(sin(a-b+.05*sin(r*3.+b)))*r;ck=max(ck,smoothstep(.055,.0,d)*step(0.,cos(a-b))*smoothstep(4.6,1.,r+float(i)*.6)*smoothstep(.1,.5,r));}K*=1.-ck*.72;K*=mix(1.,.62,smoothstep(4.1,5.,length(vO.xz)));hgt=l*.012-ck*.05+sin(vO.x*9.+vO.z*3.+vn(vO*2.)*1.5)*.004;` }));
    const V2 = (x, y) => new T.Vector2(x, y), cream = solid({ color: col('#f1e6d3'), roughness: .62 }, 'float f=vn(vec3(atan(vO.z,vO.x)*14.,vO.y*1.2,1.));K*=.88+.18*f;hgt=f*.02;'), capM = solid({ color: col('#c98972'), roughness: .38 }, 'float r=length(vO.xz);K*=.82+.34*vn(vO*2.4);K=mix(K,vec3(.92,.8,.68),smoothstep(.75,1.25,r)*.35);hgt=vn(vO*9.)*.012;');
    [[2.62, 6.35, 2.5, 1.15], [2.88, 6.75, 1.7, .8], [2.42, 6.6, 1.25, .62]].forEach(([, , h, c], i) => { const g = st[3 + i], sm = (p, n) => new T.SplineCurve(p.map(q => V2(...q))).getPoints(n), G1 = new T.LatheGeometry(sm([[c * .46, -.1], [c * .4, h * .12], [c * .31, h * .5], [c * .3, h * .85], [c * .36, h + .05]], 20), 64), G2 = new T.LatheGeometry([...sm([[c * .3, h + .06], [c * .62, h - .02], [c * .9, h - .08], [c * 1.0, h + .02], [c * .97, h + c * .2], [c * .8, h + c * .48], [c * .5, h + c * .69], [c * .2, h + c * .78], [0, h + c * .79]], 44)], 80); hide.push(g.children[0], g.children[1]); add(g, new T.Mesh(G1, cream)); add(g, new T.Mesh(G2, capM)); });
    // 地板
    find(q => q.material.bumpMap && q.geometry.type === 'PlaneGeometry' && q.castShadow === false && q.parent === World.room).forEach(q => swap(q, real('floor', { color: col('#cc8f5c'), envMapIntensity: .8 }, { U: 'vO.xz/150.', amt: 1.5, nrm: 1.6, rg: [.05, .95], post: 'float f=vn(vO*vec3(1.4,1.,26.));K*=.93+.12*f;hgt=f*.004;' })));
    // 垫料
    const planes = find(q => q.geometry.type === 'PlaneGeometry' && q.parent === cage && /d5b689/.test(q.material.color?.getHexString())), bm = Litter.baseM(tex, PN), bs = Litter.baseM(tex, PN), rim = planes[0].geometry.attributes.position; bs.color.setRGB(1.35, 1.3, 1.16); planes.forEach((q, i) => swap(q, i ? bs : bm));
    hide.push(...find(q => q.isInstancedMesh && q.count > 1500, cage)); bed = Litter.lay(add); sidesP = planes.slice(1); chipM = Litter.flakeM(false); light(chipM);
    const rf = bedding.refresh; bedding.refresh = function (...a) { rf.apply(this, a); if (on) bed.place(...a); };
    for (let i = 0; i < rim.count; i++) { rim.setX(i, clamp(rim.getX(i), -HW + .62, HW - .62)); rim.setZ(i, clamp(rim.getZ(i), -HD + .62, HD - .62)); } /* 底面的边也往里收，不然隔着玻璃看是一条直线 */ 
    World.scene.traverse(q => [].concat(q.material || []).forEach(light)); World.patchHole();
    // 夜灯也投影子，木屋背后才真的暗下来
    const ml = World.mush.light; ml.shadow.mapSize.setScalar(LITE ? 512 : 1024); ml.shadow.bias = -.004; ml.shadow.normalBias = .15; ml.shadow.camera.near = 1; ml.shadow.camera.far = 150; ml.shadow.radius = 4; ml.shadow.autoUpdate = false; let nf = 0;
    let was; api.step = () => { if (on && (env.night && nf++ % 3 === 0 || was !== env.night)) ml.shadow.needsUpdate = true; was = env.night; }; World.scene.onBeforeRender = (_, __, cam) => { api.step(); bed.lod(cam, on); const v = V[env.night ? 'night' : 'day']; L.uVol.value = v[0]; L.uRoom.value = v[1]; L.uVS.value = env.night ? MAX.night : MAX.day; L.uDk.value = env.night ? 1 : 1.9; /* 夜里暗处少提亮一些，不然没有黑，月光和小灯都不显 */ L.uLmp.value = env.lamp * MAX.lamp * .45; // 台灯的反弹光照实加会把整间屋子冲白，收一半
      items.forEach((t, i) => { const o = L.uOc.value[i]; t.g.getWorldPosition(nor); o.set(nor.x, nor.y + [1, 4, 5][i], nor.z, [4.6, 4.2, 5.4][i]); }); const P = window.HAM?.P; if (P) L.uOc.value[3].set(P.x, P.f + 2.6, P.z, HAM.S.tp ? 2.7 : .01); };
    [L.uVol.value, L.uRoom.value] = V.day; set(true);
  }
  const nor = new T.Vector3(); let on = false, bed, sidesP, chipM; const curl0 = World.M.curl;
  function set(v) { on = v; L.uVK.value = v ? 1 : 0; swaps.forEach(([q, a, b]) => q.material = v ? b : a); extra.forEach(q => q.visible = v); hide.forEach(q => { q.visible = !v; q.userData.off = v; }); extra.forEach(q => q.userData.off = !v); /* off：这一套不用，预热时跳过 */ World.mush.light.castShadow = v; World.M.curl = v ? chipM : curl0; /* 底面的侧壁往里收一点，让位给贴着玻璃的那层刨花 */ const k = v ? .62 : 0; sidesP[0].position.z = -k; sidesP[2].position.x = k; sidesP[3].position.x = -k; bedding.refresh(); }
  const api = { L, load, set, real, tex, get on() { return on; } }; return api;
})();
