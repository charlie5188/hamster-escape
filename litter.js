/* 垫料：白杨刨花。
   以前是"一张地面贴图 + 上面插些硬纸条"：阴影里发棕，侧面像切开的土块，刨开就是一面贴了图的土坡。
   现在是真的一片片堆起来的：
   1. 形状：宽薄片、卷筒、长卷条、碎片、细丝，再混一点干草。两头是撕开的，不是剪齐的。
   2. 颜色：浅奶油色。刨花又薄又白，光会在缝里来回弹，所以缝隙是暖米色，不是棕色（look.js 里 bed 那段）。
   3. 层次：底下平躺、上面翘着、最上面几片蓬起来；隔着亚克力能看到一片片贴着玻璃。
   4. 仓鼠踩到哪，哪儿就往下陷（World.press），不会从刨花上"飘"过去。压出来的坑顺着身子是长的，坑里的刨花不会高过脚底（press.w）：
      以前只压一个小圆，翘着的刨花比脚背还高，四只脚一直埋在里面，看着像没有脚。
   离镜头远的地方只画一部分：那里本来就在鼠眼的虚化里，看不出少了。 */
const Litter = (() => {
  const R = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(90210), hs = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wave = (t, s) => Math.sin(t * 5.1 + s * 9) * .5 + Math.sin(t * 11.7 + s * 17) * .3 + Math.sin(t * 23 + s * 5) * .2;
  /* 一片刨花：len 长、w 宽、r0→r1 沿长度的卷曲半径、cone 每卷一圈往旁边错开多少（卷成螺旋，不是一盘胶带）、
     cup 横向的弧、tw 扭转、tear 两头撕得多不齐 */
  function flake({ len, w, r0, r1, seg, ac = 2, cone = 0, cup = 0, tw = 0, tear = .065, s = 1 }) {
    const P = [], F = [], U = [], I = [], pts = []; let a = 0, x = 0, y = 0; const ds = len / seg;
    for (let i = 0; i <= seg; i++) { pts.push([x, y, a]); a += ds / lerp(r0, r1, i / seg); x += Math.cos(a) * ds; y += Math.sin(a) * ds; }
    const mx = pts.reduce((q, p) => q + p[0], 0) / pts.length, ys = pts.map(p => p[1]), my = (Math.min(...ys) + Math.max(...ys)) / 2, za = a / 2 * cone;
    pts.forEach(([px, py, an], i) => { const t = i / seg, end = i === 0 ? -1 : i === seg ? 1 : 0, k = tw * (t - .5), nar = 1 - .16 * Math.pow(Math.abs(t * 2 - 1), 4); for (let j = 0; j <= ac; j++) {
      const e = j / ac * 2 - 1, hw = w / 2 * nar * (1 + .13 * wave(t * len * .5, s + (e > 0 ? 3 : 0))), z = e * hw, c = cup * e * e, jag = end * (hs(j + s * 7, end) - .4) * tear * 2.2, n = z * Math.sin(k) + c;
      P.push(px - mx + Math.cos(an) * jag - Math.sin(an) * n, py - my + Math.sin(an) * jag + Math.cos(an) * n, z * Math.cos(k) + an * cone - za); F.push(t * len, z, Math.min(t, 1 - t) * len, e); U.push(t * len, z);
      if (i < seg && j < ac) { const o = i * (ac + 1) + j; I.push(o, o + 1, o + ac + 1, o + ac + 1, o + 1, o + ac + 2); }
    } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('fl', new T.Float32BufferAttribute(F, 4)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.userData = { hy: (Math.max(...ys) - Math.min(...ys)) / 2, len }; return g;
  }
  const S = (a, b) => LITE ? b : a;
  // [形状, 占比, 翘起来的倾向, 是不是干草]
  const KIND = [
    [flake({ len: 2.05, w: .88, r0: .56, r1: 1.25, seg: S(8, 5), ac: S(3, 2), cup: .06, cone: .03, s: 1 }), .18, .7],
    [flake({ len: 1.4, w: 1.05, r0: 2.0, r1: .8, seg: S(6, 4), ac: S(3, 2), cup: -.08, tw: .3, s: 2 }), .16, .5],
    [flake({ len: 2.1, w: .72, r0: 1.3, r1: .62, seg: S(9, 6), ac: 2, cone: .1, tw: .4, s: 3 }), .15, .8],
    [flake({ len: 3.3, w: .55, r0: .52, r1: .27, seg: S(18, 11), ac: S(2, 1), cone: .075, s: 4 }), .15, 1],
    [flake({ len: 2.7, w: .34, r0: 1.0, r1: .5, seg: S(11, 7), ac: 1, cone: .2, tw: .9, s: 5 }), .11, 1],
    [flake({ len: .85, w: .55, r0: 1.6, r1: .9, seg: 3, ac: 2, tear: .08, s: 6 }), .13, .5],
    [flake({ len: 2.8, w: .11, r0: 1.7, r1: .8, seg: S(9, 6), ac: 1, cone: .25, tear: .02, s: 7 }), .09, 1],
    [flake({ len: 4.2, w: .13, r0: 9, r1: 16, seg: 4, ac: 2, cup: .05, tear: .04, s: 8 }), .028, .6, 1]
  ];
  const tone = (l, k) => l.map(c => col(c).multiplyScalar(k)), TONE = tone(['#f6ead2', '#f1e0bf', '#fbf3e4', '#ead3a8', '#f3e5cb', '#f8eedb', '#e6c999', '#f0dcc0'], .69), HAY = tone(['#d6c78c', '#c9bd82', '#e0d09a', '#b9b478'], .66);
  // 晒干的木头：极细的纤维顺着长度走，颜色只差一点点；边上薄，透一点光
  const SKIN = `vec3 K=diffuseColor.rgb;float fb=vn(vec3(F.x*1.1,F.y*34.,vR.x*50.)),bd=vn(vec3(F.x*.35,F.y*5.5,vR.y*50.));
if(F.z<.09*vn(vec3(F.y*13.,vR*60.))+.06*vn(vec3(F.y*61.,vR*30.))-.02||1.-abs(F.w)<.15*vn(vec3(F.x*4.5,F.w>0.?3.:9.,vR.x*40.))-.05)discard;
K*=.88+.2*fb;K*=mix(vec3(1.),vec3(.9,.76,.56),smoothstep(.42,.95,bd)*.7);K*=1.+.1*smoothstep(.7,1.,abs(F.w));if(!gl_FrontFacing)K*=vec3(.96,.92,.86);float hgt=fb*.006;`;
  const THIN = `#include <lights_physical_pars_fragment>
void RE_Thin(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){RE_Direct_Physical(directLight,geometry,material,reflectedLight);reflectedLight.directDiffuse+=saturate(-dot(geometry.normal,directLight.direction))*.55*PI*directLight.color*BRDF_Diffuse_Lambert(material.diffuseColor*vec3(1.04,.93,.76));}
#undef RE_Direct
#define RE_Direct RE_Thin`;
  // 缝隙的颜色：越往下越深，但只深到暖米色
  const DEEP = 'mix(vec3(.6,.47,.33),vec3(1.),vA)';
  // 水壶底下那圈是湿的：颜色深、发黄、有点反光。边缘一片干一片湿地散开，不是一个画出来的圆
  const DP = World.damp, WETF = `1.-smoothstep(${(DP.r * .7).toFixed(2)},${(DP.r * 1.1).toFixed(2)},`, AT = `vec2(${DP.x.toFixed(2)},${DP.z.toFixed(2)})`, WET = 'mix(vec3(1.),vec3(.6,.47,.31),vW)', SHINE = '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.36,vW);';
  function flakeM(inst) {
    const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .74, color: inst ? '#ffffff' : TONE[1] }); m.userData.thin = m.userData.bed = 1;
    m.onBeforeCompile = s => {
      s.uniforms.uPr = World.press; s.uniforms.uFace = World.face;
      s.vertexShader = 'attribute vec4 fl;varying vec4 F;varying vec2 vR;varying float vA,vW;uniform vec4 uPr;uniform vec2 uFace;\n' + (inst ? 'attribute vec2 ia;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nF=fl;vR=vec2(.3,.7);vA=1.;vW=0.;\n')
        .replace('#include <project_vertex>', inst ? `vR=fract(instanceMatrix[3].xz*vec2(1.37,2.11)+instanceMatrix[3].y*.7);vec4 lp=instanceMatrix*vec4(transformed,1.);vW=(${WETF}distance(instanceMatrix[3].xz,${AT})+(vR.x-.5)*2.6))*(.75+.25*vR.y);
vA=ia.x>-50.?smoothstep(-.45,.5,lp.y-instanceMatrix[3].y+ia.x)*ia.y:ia.y;
vec3 wp=(modelMatrix*lp).xyz;vec2 q=wp.xz-uPr.xy;float d=length(vec2(q.x*uFace.y-q.y*uFace.x,dot(q,uFace)*.72)),pk=uPr.z*(1.-smoothstep(2.7,4.5,d))*step(-50.,ia.x);lp.y-=pk*max(0.,wp.y-uPr.w);lp.xz+=q/max(d,.3)*pk*.3;
vec4 mvPosition=modelViewMatrix*lp;gl_Position=projectionMatrix*mvPosition;` : '#include <project_vertex>');
      s.fragmentShader = 'varying vec4 F;varying vec2 vR;varying float vA,vW;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${SKIN}diffuseColor.rgb=K*${DEEP}*${WET};`).replace('#include <roughnessmap_fragment>', SHINE).replace('#include <normal_fragment_maps>', 'normal=bmp(-vViewPosition,normal,hgt);').replace('#include <lights_physical_pars_fragment>', THIN);
    };
    m.customProgramCacheKey = () => 'flake' + !!inst; return m;
  }
  // 底面：同一批刨花俯拍成的贴图。被真的刨花盖住了大半，只从缝里露出来
  function baseM(tex, PN) {
    const m = new T.MeshStandardMaterial({ roughness: .9, color: '#ffffff', side: T.DoubleSide }); m.userData.bed = 1;
    m.onBeforeCompile = s => {
      s.uniforms.tC = { value: tex('shav_c') }; s.uniforms.tN = { value: tex('shav_n') };
      s.vertexShader = 'varying vec3 vO,vON;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;');
      s.fragmentShader = 'varying vec3 vO,vON;uniform sampler2D tC,tN;\n' + NOISE + PN + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
vec3 tw=pow(abs(normalize(vON)),vec3(6.));tw/=tw.x+tw.y+tw.z;vec3 tp=vO/15.;vec2 U=tw.y>.5?tp.xz:tw.z>.5?tp.xy+.3:tp.zy+.6;
vec3 tc=texture2D(tC,tp.xz).rgb*tw.y+texture2D(tC,tp.xy+.3).rgb*tw.z+texture2D(tC,tp.zy+.6).rgb*tw.x;vec4 sn=texture2D(tN,tp.xz)*tw.y+texture2D(tN,tp.xy+.3)*tw.z+texture2D(tN,tp.zy+.6)*tw.x;
diffuseColor.rgb*=pow(tc,vec3(2.2))*(.8+.2*vn(vO*.35));float cav=smoothstep(.0,.7,sn.z);diffuseColor.rgb*=mix(vec3(.7,.56,.4),vec3(1.),cav);float vW=${WETF}distance(vO.xz,${AT})+(vn(vO*1.3)-.5)*2.6);diffuseColor.rgb*=${WET};`)
        .replace('#include <roughnessmap_fragment>', SHINE)
        .replace('#include <normal_fragment_maps>', 'normal=pn(-vViewPosition,normal,(sn.xy*2.-1.)*.8,U);');
    };
    m.customProgramCacheKey = () => 'litterbase'; return m;
  }

  /* 铺进笼子。分成 15 块：看不见的块不画，刨坑时也只更新碰到的那几块 */
  function lay(add) {
    const { cage, bedding } = World, { hw: HW, hd: HD } = CAGE, bx = FIX.bath, mat = flakeM(true), CX = 5, CZ = 3, sets = [], TOP = LITE ? 9500 : 25000, SIDE = LITE ? 3200 : 9500;
    const o = new T.Object3D(), qa = new T.Quaternion(), qb = new T.Quaternion(), up = new T.Vector3(0, 1, 0), nor = new T.Vector3(), sph = (x0, x1, y0, y1, z0, z1) => new T.Sphere(new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 2);
    const make = (k, sd, box, wall, res) => { if (!sd.length) return; const [g0, , , hay] = KIND[k], g = new T.BufferGeometry(); for (const n in g0.attributes) g.setAttribute(n, g0.attributes[n]); g.setIndex(g0.index); g.setAttribute('ia', new T.InstancedBufferAttribute(new Float32Array(sd.flatMap(s => [wall ? -99 : s.y, s.ao])), 2)); g.boundingSphere = sph(...box);
      const im = new T.InstancedMesh(g, mat, sd.length), pal = hay ? HAY : TONE; sd.forEach((s, i) => im.setColorAt(i, pal[R() * pal.length | 0])); im.instanceMatrix.setUsage(T.DynamicDrawUsage); add(cage, im); im.castShadow = !wall && k < 5; im.userData.flakes = sd.length; sets.push({ im, sd, box, wall, res, n: sd.length, live: !res }); };
    for (let c = 0; c < CX * CZ; c++) { const w = (HW * 2 - .8) / CX, d = (HD * 2 - .8) / CZ, x0 = -HW + .4 + c % CX * w, z0 = -HD + .4 + (c / CX | 0) * d; KIND.forEach(([g, p, perk], k) => { const sd = [];
      for (let i = 0, n = Math.round(TOP * p / (CX * CZ)); i < n; i++) { // 六成平躺打底，三成随意搭着，剩下一成蓬起来
        const l = R(), lv = l < .6 ? 0 : l < .9 ? 1 : 2, t = [.2, .42, .75][lv] * (.5 + perk * .5), sc = .72 + R() * .5, y = [-.28 + R() * .24, -.05 + R() * .2, .1 + R() * .28][lv] + g.userData.hy * sc * .55;
        sd.push({ x: x0 + R() * w, z: z0 + R() * d, y, r: [(R() * 2 - 1) * t + (R() < .4 ? Math.PI : 0), R() * TAU, (R() * 2 - 1) * t], s: sc, ao: [.82, .94, 1][lv] }); }
      make(k, sd, [x0, x0 + w, 3, 24, z0, z0 + d]);
      // 备用的一批：刨出坡以后表面积变大了，原来那些不够盖，斜的地方才补上来
      if (k < 6 && k !== 4) make(k, sd.slice(0, sd.length * .8 | 0).map(s => ({ ...s, x: x0 + R() * w, z: z0 + R() * d, y: s.y - .08 })), [x0, x0 + w, 3, 24, z0, z0 + d], null, true); }); }
    // 贴着亚克力的那一层：平贴着玻璃，越往下压得越实
    const walls = [[0, 1, HW, 5], [1, 0, HD, 2], [-1, 0, HD, 2]]; for (const [nx, nz, half, seg] of walls) for (let c = 0; c < seg; c++) KIND.forEach(([g, p], k) => { const sd = [], w = half * 2 / seg, a0 = -half + c * w;
      for (let i = 0, n = Math.round(SIDE * p * w / 204); i < n; i++) { const t = R(), sc = .7 + R() * .45, tl = .16, off = g.userData.hy * sc * .8 + R() * .22; sd.push({ a: clamp(a0 + R() * w, -half + .7, half - .7), t, off, r: [(R() * 2 - 1) * tl, R() * TAU, (R() * 2 - 1) * tl], s: sc, ao: (1 - Math.min(1, off * 1.1) * .3) * (.88 + .12 * t) }); }
      make(k, sd, nz ? [a0, a0 + w, 2.6, 23, half === HW ? HD - 1 : 0, HD] : [nx * HW - 1, nx * HW + 1, 2.6, 23, a0, a0 + w], [nx, nz]); });
    function place(x, z, r) { const h = bedding.height; for (const q of sets) { const b = q.box; if (r !== undefined && Math.hypot(Math.max(b[0] - x, 0, x - b[1]), Math.max(b[4] - z, 0, z - b[5])) > r + 1) continue; const { im, sd, wall, res } = q; if (res && r === undefined) q.live = false;
      for (let i = 0; i < sd.length; i++) { const s = sd[i]; if (wall) { const X = wall[0] ? wall[0] * (HW - .06 - s.off) : s.a, Z = wall[1] ? HD - .06 - s.off : s.a, H = h(clamp(X, -HW, HW), clamp(Z, -HD, HD)) + .1; o.position.set(X, 2.9 + s.t * (H - 2.9), Z); o.rotation.set(...s.r); o.quaternion.premultiply(qa.setFromUnitVectors(up, nor.set(wall[0], 0, wall[1]))); }
        else { if (r !== undefined && Math.hypot(s.x - x, s.z - z) > r) continue; const out = s.x > bx[0] && s.x < bx[1] && s.z > bx[2] && s.z < bx[3] || Math.hypot(s.x - 36, s.z - 17) < 4.7 || Math.hypot(s.x - 31.4, s.z + 10.3) < 3.7; /* 沙浴盆、饭碗、纸巾窝窝里不冒刨花 */ o.position.set(s.x, out ? -9 : h(s.x, s.z) + s.y, s.z); o.rotation.set(...s.r); nor.set(h(s.x - .8, s.z) - h(s.x + .8, s.z), 1.6, h(s.x, s.z - .8) - h(s.x, s.z + .8)); const st = Math.hypot(nor.x, nor.z) / 1.6; nor.normalize(); if (res) { if (st < .35) o.position.y = -9; else q.live = true; } o.quaternion.premultiply(qb.setFromUnitVectors(up, nor)); }
        o.scale.setScalar(s.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; } }
    // 每块画多少片看离镜头多远；玻璃那一层从笼子里面看不见，直接不画
    const p = new T.Vector3(); function lod(cam, on) { p.setFromMatrixPosition(cam.matrixWorld); p.x -= CAGE.x; p.z -= CAGE.z; for (const q of sets) { const b = q.box, d = Math.hypot(Math.max(b[0] - p.x, 0, p.x - b[1]), Math.max(b[4] - p.z, 0, p.z - b[5]), Math.max(0, p.y - 16)), w = q.wall; q.im.visible = on && q.live && (!w || (w[1] ? p.z > HD - .5 : p.x * w[0] > HW - .5)) && d < 190; q.im.count = Math.ceil(q.n * lerp(1, w ? .75 : .45, clamp((d - 16) / 45, 0, 1))); } }
    return { place, lod, sets };
  }
  return { flake, KIND, TONE, HAY, SKIN, flakeM, baseM, lay, R, chip: KIND[5][0] };
})();
