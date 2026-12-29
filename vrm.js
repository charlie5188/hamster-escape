/* 饲主的模型，接到游戏现有的动作上。
   模型：VRoid Hub 上的 DreamGirl（作者 lain）；水手服贴图：凹田商店「白百合のセーラー」。
   这里读的是 tex/girl.dat：只留游戏会画的网格、骨头、表情和贴图，换了排法又整体打乱，由 bake/pack-girl.py 生成。
   衣服贴图的条款允许装进游戏，但要“不容易取出来”，所以不能直接放通用格式的 .vrm，也不把贴图做成能在开发者工具里另存的图片网址。
   坐标打包时已经换成厘米、脸朝 +z，和 body.js 一致。 */
const VRM = (() => {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  async function load(url) {
    const res = await fetch(url); if (!res.ok) throw new Error('没取到 ' + url); const buf = await res.arrayBuffer(), u = new Uint32Array(buf);
    let k = (0x6b1d93a7 ^ u.length) | 0; for (let i = 0; i < u.length; i++) { k ^= k << 13; k ^= k >>> 17; k ^= k << 5; u[i] ^= k; } if (u[0] !== 0x4d414831) throw new Error('文件不完整 ' + url);
    const at = 8 + u[1], j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, u[1]))), TY = { f: Float32Array, s: Uint16Array, i: Uint32Array }, arr = ([o, n, t]) => new TY[t](buf, at + o, n).slice();
    const par = j.par, hb = j.hb, rest = j.rest.map(p => V(...p)); // 骨头：静止时都没有旋转，只有位置
    // 老的 Safari 和 Firefox 直接解码时透明边会发黑，退回用图片元素，用完马上把网址作废
    const ua = navigator.userAgent, bad = /^((?!chrome|android).)*safari/i.test(ua) && +(/Version\/(\d+)/.exec(ua)?.[1] || 0) < 17 || +(/Firefox\/(\d+)/.exec(ua)?.[1] || 99) < 98;
    const img = await Promise.all(j.imgs.map(async ([o, n, type]) => { const f = new Blob([new Uint8Array(buf, at + o, n)], { type }); if (window.createImageBitmap && !bad) return createImageBitmap(f, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const im = new Image(), w = im.src = URL.createObjectURL(f); await im.decode(); URL.revokeObjectURL(w); return im; }));
    const tex = img.map(m => { const q = new T.Texture(m); q.flipY = false; q.wrapS = q.wrapT = T.RepeatWrapping; q.encoding = T.sRGBEncoding; q.anisotropy = 8; q.needsUpdate = true; return q; });
    const parts = j.parts.map(p => { const g = new T.BufferGeometry(), key = {}, L = []; for (const [n, a, c] of [['position', 'pos', 3], ['normal', 'nor', 3], ['uv', 'uv', 2], ['skinIndex', 'ji', 4], ['skinWeight', 'jw', 4]]) g.setAttribute(n, new T.BufferAttribute(arr(p[a]), c)); g.setIndex(new T.BufferAttribute(arr(p.ix), 1));
      for (const n in p.keys) { key[n] = L.length; L.push(new T.BufferAttribute(arr(p.keys[n]), 3)); } if (L.length) g.morphAttributes.position = L; g.morphTargetsRelative = true; return { g, key, mesh: p.mesh, name: p.name, map: tex[p.map], glow: p.glow == null ? null : tex[p.glow], alpha: p.alpha, two: p.two }; });
    // 改她的眼型：原来上眼皮往鼻子那头压得低，低头看仓鼠时像在瞪它。内眼角那头抬高一点、整只眼睁圆一点，眼神就软了
    parts.forEach(p => { if (!/Eyeline|Face_00_SKIN/.test(p.name)) return; const P = p.g.attributes.position, joy = p.g.morphAttributes.position[p.key.Fcl_EYE_Joy], D = x => .56 * Math.exp(-Math.pow((x - 1.8) / 1.4, 2)) + .24 * Math.exp(-Math.pow((x - 4.4) / 1.8, 2)) - .1 * Math.exp(-Math.pow((x - 7) / 1.1, 2)); for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i); if (z < 2.5) continue; const w = ss(136.8, 138, y) * (1 - ss(140.4, 143, y)); P.setY(i, y + w * D(x)); if (joy) { const t = y + joy.getY(i); joy.setY(i, joy.getY(i) - w * D(x) + Math.exp(-Math.pow((t - 138.7) / 1.7, 2)) * Math.max(-1, 1 - 1.9 * Math.pow((x - 4.6) / 2.6, 2))); } } }); // 眯眼笑：它自带的那档是一条平线，看着像闭目养神。中间往上拱、两头往下收，才是笑眼
    // 低头时额外的一档：内眼角在脸上更靠前，低头时会显得往下压，像皱眉；低得越多就把它抬得越多（见 draw 里的 SOFT）
    parts.forEach(p => { if (!/Eyeline|Face_00_SKIN/.test(p.name)) return; const P = p.g.attributes.position, m = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i); if (z < 2.5) continue; m[i * 3 + 1] = ss(136.9, 138.2, y) * (1 - ss(140.8, 143.4, y)) * (.85 * Math.exp(-Math.pow((x - 1.8) / 1.5, 2)) + .3 * Math.exp(-Math.pow((x - 4.2) / 1.6, 2)) - .45 * Math.exp(-Math.pow((x - 7) / 1.2, 2))); } p.key.Fcl_SOFT = p.g.morphAttributes.position.push(new T.BufferAttribute(m, 3)) - 1; });
    // 脸的明暗按一个圆润的脸来算：原模型是给不受光的画法做的，照实打光，眉心和鼻梁边上会出一道道折痕
    parts.forEach(p => { if (!/Face_00_SKIN/.test(p.name)) return; const P = p.g.attributes.position, N = p.g.attributes.normal, n = V(), c = V(); for (let i = 0; i < P.count; i++) { n.fromBufferAttribute(N, i); c.set(P.getX(i) * .8, P.getY(i) - 136.2, P.getZ(i) + 3.5).normalize(); const k = .72 * ss(1, 3.5, P.getZ(i)) * (P.getY(i) > 131 ? 1 : .4); n.lerp(c, k).normalize(); N.setXYZ(i, n.x, n.y, n.z); } });
    parts.forEach(p => { if (/HAIR|Face_00_SKIN|Body_00_SKIN|Tops/.test(p.name)) { p.raw = p.g; p.g = smooth(p.g); } }); parts.forEach(p => { if (/HAIR/.test(p.name)) p.g = smooth(p.g, .5); });
    return { parts, rest, par, hb, nodes: j.names.map(name => ({ name })) };
  }

  const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, Qt = () => new T.Quaternion(), S1 = V(1, 1, 1), AX = V(1, 0, 0), AY = V(0, 1, 0);
  const mode = new URLSearchParams(location.search).get('girl') || 'day'; // day：白天穿原模型的上衣、夜里穿睡衣；pj：一直穿睡衣；old：原来的饲主

  /* 这个模型为了轻，面很少；仓鼠贴得又近，头顶和脸的轮廓看得出一折一折的。
     每个三角形切成四个，新加的点照法线往外鼓一点（Phong tessellation），轮廓就圆了；表情的位移也跟着取中间值。 */
  function smooth(g, al = .7) {
    const A = g.attributes, ix = g.index.array, n0 = A.position.count, P = A.position.array, N = A.normal.array, U = A.uv.array, J = A.skinIndex.array, Wt = A.skinWeight.array, mid = new Map(), src = [], out = [];
    const m = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; let i = mid.get(k); if (i == null) { mid.set(k, i = n0 + src.length); src.push([a, b]); } return i; };
    for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]], x = m(a, b), y = m(b, c), z = m(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); }
    const n = n0 + src.length, grow = (S, w, C) => { const o = new C(n * w); o.set(S); return o; }, p = grow(P, 3, Float32Array), q = grow(N, 3, Float32Array), u = grow(U, 2, Float32Array), j = grow(J, 4, Uint16Array), w = grow(Wt, 4, Float32Array), M = (g.morphAttributes.position || []).map(t => grow(t.array, 3, Float32Array));
    src.forEach(([a, b], k) => {
      const i = n0 + k; let l = 0; const c = [0, 1, 2].map(e => (P[a * 3 + e] + P[b * 3 + e]) / 2), nn = [0, 1, 2].map(e => { const v = N[a * 3 + e] + N[b * 3 + e]; l += v * v; return v; }); l = Math.sqrt(l) || 1;
      const h = v => { let d = 0; for (let e = 0; e < 3; e++) d += (c[e] - P[v * 3 + e]) * N[v * 3 + e]; return d; }, ha = h(a), hb = h(b); for (let e = 0; e < 3; e++) { p[i * 3 + e] = c[e] - al * (ha * N[a * 3 + e] + hb * N[b * 3 + e]) / 2; q[i * 3 + e] = nn[e] / l; } u[i * 2] = (U[a * 2] + U[b * 2]) / 2; u[i * 2 + 1] = (U[a * 2 + 1] + U[b * 2 + 1]) / 2;
      const s = {}; for (const v of [a, b]) for (let e = 0; e < 4; e++) s[J[v * 4 + e]] = (s[J[v * 4 + e]] || 0) + Wt[v * 4 + e] / 2; const top = Object.entries(s).sort((x, y) => y[1] - x[1]).slice(0, 4), t = top.reduce((x, y) => x + y[1], 0); top.forEach(([b1, v], e) => { j[i * 4 + e] = b1; w[i * 4 + e] = v / t; });
      M.forEach((o, f) => { const S = g.morphAttributes.position[f].array; for (let e = 0; e < 3; e++) o[i * 3 + e] = (S[a * 3 + e] + S[b * 3 + e]) / 2; });
    });
    const o = new T.BufferGeometry(); [['position', p, 3], ['normal', q, 3], ['uv', u, 2], ['skinIndex', j, 4], ['skinWeight', w, 4]].forEach(([k, a, c]) => o.setAttribute(k, new T.BufferAttribute(a, c))); o.setIndex(out); if (M.length) o.morphAttributes.position = M.map(a => new T.BufferAttribute(a, 3)); o.morphTargetsRelative = true; return o;
  }

  // ---------- 材质：贴图用它自己的，光照用我们房间的 ----------
  // 和 girl.js 的皮肤同一套打光（明暗交界透一点红），不然她会像从别的游戏里剪下来贴上去的
  const SKINL = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Skin(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
  float nl=dot(geometry.normal,directLight.direction);vec3 w=vec3(.42,.2,.14),d=clamp((nl+w)/(1.+w),0.,1.);d*=d*(3.-2.*d)*.35+.65;
  RE_Direct_Physical(directLight,geometry,material,reflectedLight);
  reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*(d-clamp(nl,0.,1.));}
#undef RE_Direct
#define RE_Direct RE_Skin`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{float y=dot(irradiance,vec3(.3,.55,.15));reflectedLight.indirectDiffuse+=mix(irradiance,vec3(y),.6)*RECIPROCAL_PI*diffuseColor.rgb*vec3(.62,.42,.42);}`); };
  const AO = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=.8;'); }; // 见 post.js：角落阴影只收两成
  const BLUSH = { value: 0 }; // 脸颊比平时红多少，0 是平时
  function mat(p) {
    const n = p.name, skirt = /Bottoms/.test(n), top = skirt || /Tops/.test(n), skin = /SKIN|FaceMouth/.test(n), eye = /EYE/.test(n), hair = /HAIR/.test(n), m = new T.MeshStandardMaterial({ map: p.map, roughness: skin ? .74 : hair ? .6 : eye ? .5 : .85, envMapIntensity: hair ? .35 : .5, side: p.two || hair ? T.DoubleSide : T.FrontSide, skinning: true, morphTargets: !!p.g.morphAttributes.position });
    if (top) { m.roughness = .9; m.envMapIntensity = .8; }
    if (skin) { m.color.set('#ffe6da'); m.emissive.set('#f0a792'); m.emissiveIntensity = .12; }
    if (eye) { m.emissive.set('#ffffff'); m.emissiveMap = p.map; m.emissiveIntensity = /High/.test(n) ? .9 : /Iris/.test(n) ? .75 : .25; if (/Iris/.test(n)) m.color.setRGB(1.7, 1.45, 1.45); } // 眼睛自己亮一点点：背光时也有神
    if (hair) { m.color.setRGB(1.75, 1.5, 1.5); m.emissive.set('#ffffff'); m.emissiveMap = p.glow || p.map; m.emissiveIntensity = p.glow ? .5 : .1; } // 原来的贴图是给不受光的画法用的，照实打光会黑成一片
    if (p.alpha === 'BLEND') { m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; } else m.alphaTest = hair ? .35 : .5;
    const cheek = /Face_00_SKIN/.test(n); m.onBeforeCompile = s => { if (cheek) { s.uniforms.uBl = BLUSH; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCk=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCk;uniform float uBl;').replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 q=vec2((abs(vCk.x)-5.3)/1.9,(vCk.y-134.3)/1.05);diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.6,.56),.62*(1.+uBl)*exp(-dot(q,q)/(1.+.6*uBl))*step(1.,vCk.z));}'); }
      if (top) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb*=mix(vec3(1.35,1.35,1.55),vec3(3.1,3.3,4.6),1.-smoothstep(.04,.2,l));}'); // 只提亮深色的布，白领巾和白边不动。纯黑在暖色的房间里会变成一个洞，看不见衣褶
      if (hair) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular*=vec3(.5,.36,.34);reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.3));reflectedLight.indirectSpecular*=.45;'); // 斜着看时反光会白成一片，像塑料
      if (skin) SKINL(s); if (p.alpha !== 'BLEND') AO(s); if (skirt) s.fragmentShader = s.fragmentShader.replace('gl_FragColor.a=.8;', 'gl_FragColor.a=.8;if(!gl_FrontFacing)gl_FragColor.rgb*=.6;'); /* 褶子翻进去的那面压暗；再往里有 skirt.js 的黑底封着 */ }; m.customProgramCacheKey = () => 'vrm' + skin + hair + cheek + top + skirt + (p.alpha === 'BLEND'); if (skirt) { m.skinning = m.morphTargets = false; m.side = T.DoubleSide; } return m;
  }

  // ---------- 表情：把 girl.js 里那几种心情，用模型自带的眉眼嘴拼出来 ----------
  // 它静止时眼皮是半垂的，看着没精神，所以平静时也要用 EYE_Spread 把眼睛撑开一点
  const MOOD = {
    calm: { EYE_Spread: .75, BRW_Joy: .6, MTH_Fun: 1.1 },
    surprise: { EYE_Surprised: .7, EYE_Spread: .5, BRW_Surprised: 1, MTH_O: .45, k: 420 },
    worry: { EYE_Surprised: .35, EYE_Spread: .6, BRW_Sorrow: 1, MTH_Sorrow: .7, k: 300 },
    relief: { EYE_Spread: .6, BRW_Sorrow: .8, MTH_Fun: 1, MTH_Joy: .15 },
    smirk: { EYE_Spread: .35, EYE_Fun: .5, BRW_Fun: 1, MTH_Fun: 1.1, MTH_Joy: .2 },
    tender: { EYE_Spread: .8, EYE_Fun: .2, BRW_Sorrow: .8, MTH_Fun: 1.2, MTH_Joy: .06 },
    sleepy: { EYE_Close: .38, EYE_Spread: .3, BRW_Sorrow: .5, MTH_Fun: .2 },
    shut: { EYE_Close: 1, BRW_Joy: .8, MTH_Fun: .95 },
    yawn: { EYE_Close: 1, BRW_Sorrow: .9, MTH_O: .95, k: 60 }, // 打哈欠：慢慢张开
    sniff: { EYE_Close: 1, BRW_Sorrow: .55, BRW_Joy: .4, MTH_Fun: .5 }, // 埋在毛里，吸
    bliss: { EYE_Joy: 1, BRW_Joy: .7, BRW_Sorrow: .5, MTH_Fun: 1, MTH_Joy: .5, k: 90 } // 吸完：整张脸都化了
  };
  const TS = [[0, 4.8, 4.8], [3, 7.5, 5.6], [6.1, 9.9, 6.9], [11.9, 10.6, 8.3], [21, 10.4, 8.3], [46, 14, 10.5]], bodyR = l => { if (l <= 0) return [5.2, 5]; let i = 0; while (i < TS.length - 2 && l > TS[i + 1][0]) i++; const [a, b] = [TS[i], TS[i + 1]], t = clamp((l - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };

  const OFF = V(0, -8.6, -1.2); // 它的头关节放在我们头坐标的哪里：下巴和原来的一样高

  function mkHead(awake) {
    const d = o.data, { rest, par, hb } = d, NB = rest.length, h = new T.Group();
    // 骨头：D[i] 是“这块骨头从静止到现在怎么动”，用头的坐标。骨头不进场景
    const bones = rest.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; return b; }), D = bones.map(b => b.matrixWorld), sk = new T.Skeleton(bones, bones.map(() => new T.Matrix4())), I = new T.Matrix4(), HR = rest[hb.head], NR = rest[hb.neck];
    const D0 = new T.Matrix4().makeTranslation(OFF.x - HR.x, OFF.y - HR.y, OFF.z - HR.z), toH = p => p.clone().applyMatrix4(D0);
    const ms = []; d.parts.forEach((p, i) => {
      let g = p.g; if (p.mesh === 1 && !/HairBack/.test(p.name)) { if (!/SKIN/.test(p.name)) return; g = cutSkin(p); } // 睡衣身体上只留脖子和后脑勺
      const m = new T.SkinnedMesh(g, p.mat ||= mat(p)); m.castShadow = p.alpha !== 'BLEND'; m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = p.alpha === 'BLEND' ? 2 + i : 0; m.bindMode = 'detached'; m.userData.p = p; h.add(m); m.bind(sk, I); ms.push(m);
    });
    // 水手服的领口开得大，要多留一圈脖子根；睡衣领口小，多出来的会从前襟穿出来
    const dp = d.parts.find(p => /Body.*SKIN/.test(p.name)); let neckD = null, neckN = ms.find(m => m.userData.p === dp); if (awake) { neckD = new T.SkinnedMesh(cutSkin(dp, true), dp.mat); neckD.castShadow = neckD.receiveShadow = true; neckD.frustumCulled = false; neckD.bindMode = 'detached'; neckD.userData.p = dp; neckN.visible = false; h.add(neckD); neckD.bind(sk, I); neckN.geometry = cutPj(dp); h.dress = day => { neckD.visible = day; neckN.visible = !day; }; }
    // 醒着穿睡衣时的脖子：领口里要看得到完整的锁骨，但睡衣贴身，肩膀和胸口得往里收一点，不然会从领子边上顶出来
    function cutPj(p) { if (p.cutP) return p.cutP; const g = cutSkin(p, true).clone(), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = ss(2.2, 5.4, Math.abs(x)) * ss(130, 124.5, y); P.setXYZ(i, x * (1 - .24 * k), y - 2.2 * k, z - (1.6 * ss(125, 120, y) + .8 * k) * ss(-2, 2, z) + (1.2 * k + 1.8 * ss(131, 126, y)) * ss(-1, -4, z)); } return p.cutP = g; }
    function cutSkin(p, wide) { const key = wide ? 'cutD' : 'cut'; if (p[key]) return p[key]; if (wide) { const g = p.g.clone(), P = g.attributes.position, ix = p.g.index.array, out = []; for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].every(k => { const x = Math.abs(P.getX(ix[i + k])), y = P.getY(ix[i + k]); return y > 119 && x < 7.5 || y > 132; })) out.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(out); return p.cutD = g; }
      const g = p.g.clone(), P = g.attributes.position, ix = p.g.index.array, out = []; for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].every(k => P.getY(ix[i + k]) > (Math.abs(P.getX(ix[i + k])) < 3.4 ? 120.6 : 123.4) && (Math.abs(P.getX(ix[i + k])) < 5.6 || P.getY(ix[i + k]) > 132))) out.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(out); for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setZ(i, P.getZ(i) - 5 * ss(125.5, 121.5, y) * ss(-2, 2, P.getZ(i))); } /* 胸口那片往里收，不然会从睡衣前襟穿出来 */ return p.cut = g; }

    // 眼神光：模型自带的两个白点太小，隔着手心的距离就看不见了，眼睛会显得空
    const gleam = []; { const ir = d.parts.find(p => /Iris/.test(p.name)).g, P = ir.attributes.position, ix = ir.index.array, A = V(), B = V(), C = V(), ray = new T.Ray(), hit = V(); if (!o.glm) o.glm = new T.MeshBasicMaterial({ color: '#fff8f0', fog: false, transparent: true, opacity: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
      for (const [e, sx] of [[hb.leftEye, 1], [hb.rightEye, -1]]) for (const [dx, dy, rx, ry] of [[-.62, .72, .42, .54], [.72, -.95, .18, .22]]) { ray.origin.set(sx * 4.05 + dx, 137.55 + dy, 30); ray.direction.set(0, 0, -1); let z = null; for (let i = 0; i < ix.length; i += 3) if (ray.intersectTriangle(A.fromBufferAttribute(P, ix[i]), B.fromBufferAttribute(P, ix[i + 1]), C.fromBufferAttribute(P, ix[i + 2]), false, hit)) z = Math.max(z ?? -99, hit.z); if (z == null) continue;
        const m = new T.Mesh(new T.CircleGeometry(1, 20), o.glm); m.matrixAutoUpdate = false; m.renderOrder = 9; m.userData = { e, at: new T.Matrix4().compose(V(ray.origin.x, ray.origin.y, z + .06), new T.Quaternion().setFromEuler(new T.Euler(-.05, sx * .32, .12)), V(rx, ry, 1)) }; h.add(m); gleam.push(m); } }

    // ---------- 头发：模型自带的骨头链子，用 girl.js 那套规则垂下来 ----------
    const CH = []; { const seen = new Set(Object.values(hb)), kids = {}; rest.forEach((_, i) => { if (par[i] != null) (kids[par[i]] ||= []).push(i); });
      (kids[hb.head] || []).filter(i => !seen.has(i) && /Hair/.test(d.nodes[i].name)).forEach(i => { const n = []; for (let k = i; k != null; k = (kids[k] || [])[0]) n.push(k); if (n.length < 5) return; const r = n.map(k => toH(rest[k])); r.push(r[r.length - 1].clone().multiplyScalar(2).sub(r[r.length - 2])); CH.push({ n, r, l: r.slice(1).map((p, j) => p.distanceTo(r[j])), back: r[0].z < 0 }); }); }
    const loc = CH.map(c => c.r.map(p => p.clone())), pos = loc.map(L => L.map(p => p.clone())), old = loc.map(L => L.map(p => p.clone()));
    const a = V(), b = V(), t0 = V(), q = Qt(), W = new T.Matrix4(), Wi = new T.Matrix4(), M = new T.Matrix4(), g = V(), hv = V(), lp = V(), KEEP = [1, .3, .1, .045, .025, .016, .012, .01];
    const inHair = new Set(CH.flatMap(c => c.n)), follow = []; rest.forEach((_, i) => { if (!inHair.has(i) && i !== hb.head) { let k = i; while (k != null && k !== hb.head) k = par[k]; if (k != null) follow.push(i); } }); // 跟着头走、自己不动的骨头（刘海、舌头）
    const writeHair = () => { const L = coil(); CH.forEach((c, k) => c.n.forEach((n, j) => { a.subVectors(c.r[j + 1], c.r[j]).normalize(); b.subVectors(L[k][j + 1], L[k][j]); const s = L === loc ? 1 : clamp(b.length() / c.l[j], .03, 1.12); b.normalize(); q.setFromUnitVectors(a, b); D[n].makeRotationFromQuaternion(q).setPosition(t0.copy(rest[n]).applyQuaternion(q).multiplyScalar(-s).add(L[k][j])); if (s !== 1) { const e = D[n].elements; for (let i = 0; i < 11; i++) if (i % 4 < 3) e[i] *= s; } })); };
    /* 盘头发：发圈被你偷了的那天，她拿铅笔盘（见 game.js 的 bun）。歪在她左边耳朵后面：每一绺贴着后脑勺绕过去（不能走脸前面），到了就缩进发髻里；发髻是另外一团，盘好了才长出来。
       只改画出来的位置，底下的物理照算：一松手，头发自己就落回去了。 */
    const BC = V(0, 3.2, -.6), BR = V(9.9, 10.3, 10.6), BP = V(12.9, -4.8, -4), BW = V(.1, -.08, -1).normalize(), bu = V(), bv = V(), cur = loc.map(l => l.map(p => p.clone())); let knot = null;
    const coil = () => { const w = h.bun || 0; if (knot) knot.scale.setScalar(Math.max(.001, 1.14 * ss(.55, 1, w))); if (w < .004) { if (knot) knot.visible = false; return loc; } if (!knot) h.add(knot = mkKnot()); knot.visible = w > .56; bv.subVectors(BP, BC).divide(BR).normalize();
      CH.forEach((c, k) => { bu.subVectors(c.r[0], BC).divide(BR); const l0 = bu.length(); bu.divideScalar(l0); const via = bu.x < .35, a1 = via ? Math.acos(clamp(bu.dot(BW), -1, 1)) : 0, a2 = Math.acos(clamp((via ? BW : bu).dot(bv), -1, 1)), an = a1 + a2, m = clamp(Math.round(an * 10 / (c.l[1] || 5)), 1, c.n.length - 1), ar = (o, p, q, A, s) => { const sn = Math.sin(A) || 1; return o.copy(p).multiplyScalar(Math.sin((1 - s) * A) / sn).addScaledVector(q, Math.sin(s * A) / sn); };
        cur[k].forEach((p, j) => { if (!j) return p.copy(c.r[0]); if (j < m) { const s = j / m, x = s * an; if (via && x < a1) ar(p, bu, BW, a1, x / a1); else ar(p, via ? BW : bu, bv, a2, (x - a1) / a2); p.multiplyScalar(lerp(l0, 1.03 + (k % 3) * .02, Math.min(1, s * 2))).multiply(BR).add(BC); } else p.copy(BP).addScaledVector(bv, -.6 + (j - m) * .05); const run = clamp(w * 1.5 - j * .06 - (k % 4) * .04, 0, 1); p.lerpVectors(loc[k][j], bu0.copy(p), run * run * (3 - 2 * run)); }); }); return cur; };
    const bu0 = V(), mkKnot = () => { const g = new T.Group(), pts = [], N = 90; g.position.copy(BP); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(.86, .1, -.5).normalize()); for (let i = 0; i <= N; i++) { const u = i / N, A = u * Math.PI * 2 * 2.35, R = lerp(3.5, .5, u ** 1.15); pts.push(V(Math.cos(A) * R, lerp(-.9, 2.5, u ** .8), Math.sin(A) * R)); } const G = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 150, 1.75, 16), P = G.attributes.position, C = new Float32Array(P.count * 3), c = new T.Color('#4b2024'), d = new T.Color('#271013'), e = new T.Color(); for (let i = 0; i < P.count; i++) { const v = i % 17, u = (i / 17 | 0) / 150, k = .5 + .5 * Math.sin(v * 2.4 + u * 9) * (.6 + .4 * Math.sin(v * 5.1)); e.copy(d).lerp(c, k); C.set([e.r, e.g, e.b], i * 3); } G.setAttribute('color', new T.BufferAttribute(C, 3)); const m = new T.Mesh(G, new T.MeshStandardMaterial({ vertexColors: true, roughness: .52, envMapIntensity: .5 })); m.castShadow = m.receiveShadow = true; g.add(m); const core = new T.Mesh(new T.SphereGeometry(3.2, 20, 14), new T.MeshStandardMaterial({ color: '#2a0f14', roughness: .7 })); core.scale.y = .8; g.add(core); { const p = new T.Group(), cy = (r0, r1, l, c, y, o) => { const q = new T.Mesh(new T.CylinderGeometry(r0, r1, l, 12), new T.MeshStandardMaterial({ color: c, roughness: .5, ...o })); q.position.y = y; q.castShadow = true; p.add(q); }; cy(.46, .46, 15, '#e6a53a', 0); cy(.1, .46, 1.8, '#f1dcb4', 8.4); cy(.02, .13, .5, '#2b2430', 9.3); cy(.48, .48, 1.4, '#e08d8d', -8.2); p.position.set(0, .8, 0); p.quaternion.copy(g.quaternion).conjugate().multiply(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-.3, -.86, -.4).normalize())); g.add(p); } return g; };
    const offHead = p => { t0.copy(p).applyMatrix4(Wi); for (const [cx, cy, cz, rx, ry, rz] of [[0, 3.2, -.6, 9.6, 10, 10.2], [0, -4, 1, 7.4, 6, 7.6]]) { const x = (t0.x - cx) / rx, y = (t0.y - cy) / ry, z = (t0.z - cz) / rz, l = Math.hypot(x, y, z); if (l < 1 && l > .01) { t0.set(cx + x / l * rx, cy + y / l * ry, cz + z / l * rz); p.copy(t0).applyMatrix4(W); } } };
    const step = (d, damp, keep, push, pd, dt0) => CH.forEach((c, k) => { const P = pos[k], O = old[k], N = P.length; P[0].copy(c.r[0]).applyMatrix4(W); for (let j = 1; j < N; j++) { const p = P[j]; t0.subVectors(p, O[j]).multiplyScalar(d / pd).addScaledVector(hv, -d / dt0).clampLength(0, 1.5 * d * 60).multiplyScalar(damp).addScaledVector(hv, (.2 * damp + .8) * d / dt0); /* 空气阻力只留两成：全算的话，慢慢走路头发也横着飘，像顶着大风 */ O[j].copy(p); p.add(t0).addScaledVector(g, d * d); a.copy(c.r[j]).applyMatrix4(W); p.lerp(a, 1 - Math.pow(1 - KEEP[j], keep)); } for (let n = 0; n < 2; n++) for (let j = 1; j < N; j++) { if (j > 1) { a.subVectors(P[j], P[j - 2]); const l = a.length(), m = .93 * (c.l[j - 1] + c.l[j - 2]); if (l < m && l > .01) P[j].addScaledVector(a, (m - l) / l); } /* 头发有点硬：两节之间不许对折，不然她弯腰时会堆成一团 */ a.subVectors(P[j], P[j - 1]); P[j].copy(P[j - 1]).addScaledVector(a, c.l[j - 1] / (a.length() || 1)); push(P[j], c.back, c, j); } });
    const frame = s => { W.compose(h.position, h.quaternion, s || S1); Wi.copy(W).invert(); };
    let ready = false, pd = 1 / 60, laid = '', body = null;
    h.strands = {
      loc, CH,
      tick(dt, cut, B) {
        frame(); const ci = B.cq.clone().conjugate(); g.set(0, -1, 0).sub(a.set(0, -1, 0).applyQuaternion(h.quaternion)).multiplyScalar(2100); // 站直时重力已经算在模型的样子里，只补差的那一点。加重一倍：低头时头发才会垂下来贴着背，不会像头盔一样悬在后面
        const push = (p, back) => {
          offHead(p); t0.copy(p).sub(B.N).applyQuaternion(ci); const zl = 12 * ss(-1, 9, t0.y) - 4.5; if (back && t0.y < 9 && t0.z > zl) { t0.z = lerp(t0.z, zl, .85); p.copy(t0).applyQuaternion(B.cq).add(B.N); }
          if (t0.y < 1.6 && t0.y > -46) { const [rx, rz] = bodyR(-t0.y), X = rx + 1.5, Z = rz + 1.7, e = Math.hypot(t0.x / X, (t0.z + 2.6) / Z); if (e < 1 && e > .01) { t0.x /= e; t0.z = (t0.z + 2.6) / e - 2.6; p.copy(t0).applyQuaternion(B.cq).add(B.N); } }
          for (let i = 0; i < 2; i++) { a.subVectors(B.el[i], B.sh[i]); b.subVectors(p, B.sh[i]); const t = clamp(b.dot(a) / a.lengthSq(), 0, 1); b.addScaledVector(a, -t); const l = b.length(); if (l < 6.6 && l > .01) p.addScaledVector(b, (6.6 - l) / l); b.subVectors(p, B.palm[i]); const n = b.length(); if (n < 5.6 && n > .01) p.addScaledVector(b, (5.6 - n) / n); }
          const L = B.lid; if (L && p.y < L.y && p.x > L.x0 && p.x < L.x1 && p.z > L.z0 && p.z < L.z1 && h.position.y > L.y + 6) { const e = L.z1 - p.z; if (e < 6 && e < L.y - p.y) p.z = L.z1; else p.y = L.y; } /* 快到笼边的往外推，垂在玻璃前面；其余的搭在盖子上 */
        };
        let cap = 1e9; const far = ready && lp.distanceTo(h.position) > 9; hv.subVectors(h.position, lp); lp.copy(h.position);
        if (cut || far || !ready || dt <= 0) { ready = true; pd = 1 / 60; hv.set(0, 0, 0); CH.forEach((c, k) => c.r.forEach((p, j) => { pos[k][j].copy(p).applyMatrix4(W); old[k][j].copy(pos[k][j]); })); for (let n = 0; n < 40; n++) step(1 / 60, .7, 1, push, 1 / 60, 1); CH.forEach((c, k) => pos[k].forEach((p, j) => old[k][j].copy(p))); }
        else { cap = 125 * dt; const n = Math.ceil(dt * 55), e = dt / n; for (let i = 0; i < n; i++) { step(e, Math.pow(.93, e * 60), e * 60, push, pd, dt); pd = e; } }
        CH.forEach((c, k) => pos[k].forEach((p, j) => { if (!j) return loc[k][0].copy(c.r[0]); t0.copy(p).applyMatrix4(Wi).sub(loc[k][j]); loc[k][j].add(t0.clampLength(0, cap)); })); writeHair(); body = B; pose();
      },
      // 躺着：头发落在枕头上。先让它自己垂好，之后她翻身时发根跟着头、发梢留在原地
      spread(top) {
        const tag = h.rotation.y.toFixed(3) + h.rotation.z.toFixed(3) + h.scale.x.toFixed(4); if (tag === laid) return; const first = !laid; laid = tag; frame(h.scale); hv.set(0, 0, 0);
        const push = p => { const y = top(p.x, p.z) + .9; if (p.y < y) p.y = y; };
        if (first) { g.set(0, -500, 0); CH.forEach((c, k) => { const s = Math.sign(c.r[0].x) || 1, R = c.r[0].clone().applyMatrix4(W); c.r.forEach((_, j) => { const l = c.l.slice(0, j).reduce((x, y) => x + y, 0), u = l / 36; pos[k][j].set(R.x + s * (Math.min(9, l) * 1.1 + 5 * u + Math.sin(u * 5 + k) * 1.6) * (.6 + .1 * (k % 4)), 0, R.z + 3 + l * .8); pos[k][j].y = top(pos[k][j].x, pos[k][j].z) + 1 + (k % 3) * .35; old[k][j].copy(pos[k][j]); }); }); }
        for (let i = 0; i < (first ? 60 : 1); i++) { const K = KEEP.slice(); KEEP.fill(0); step(1 / 60, .5, 1, push, 1 / 60, 1); K.forEach((v, j) => KEEP[j] = v); }
        CH.forEach((c, k) => pos[k].forEach((p, j) => loc[k][j].copy(p).applyMatrix4(Wi))); writeHair(); pose();
      }
    };

    // ---------- 头和脖子 ----------
    const nq = Qt(), ci = Qt(), hi = Qt(), J0 = V(); let ex = 0, ey = 0;
    const rot = (n, qq, at) => D[n].makeRotationFromQuaternion(qq).setPosition(t0.copy(rest[n]).applyQuaternion(qq).negate().add(at));
    function pose() {
      D[hb.head].copy(D0); follow.forEach(i => D[i].copy(D0)); [hb.leftEye, hb.rightEye].forEach(n => rot(n, q.setFromAxisAngle(AY, ex).multiply(nq.setFromAxisAngle(AX, ey)), a.copy(rest[n]).applyMatrix4(D0))); gleam.forEach(m => m.matrix.multiplyMatrices(D[m.userData.e], m.userData.at));
      const nk = a.copy(rest[hb.neck]).applyMatrix4(D0); hi.copy(h.quaternion).conjugate();
      if (body && awake) { ci.copy(hi).multiply(body.cq); /* 胸口相对头的朝向 */ J0.set(0, -3.9, -.6).applyQuaternion(body.cq).add(body.N).sub(h.position).applyQuaternion(hi); const w = h.low || 0; nq.copy(ci).slerp(Qt(), lerp(.5, .6, w)); rot(hb.neck, nq, b.copy(J0).lerp(nk, .35 * (1 - w))); /* 低头时脖子根留在胸口上，不跟着头往后跑 */ rot(hb.upperChest, ci, b.copy(rest[hb.upperChest]).sub(rest[hb.neck]).applyQuaternion(ci).add(J0)); }
      else { D[hb.neck].copy(D0); D[hb.upperChest].copy(D0); }
      [hb.chest, hb.spine, hb.hips, hb.leftShoulder, hb.rightShoulder, hb.leftUpperArm, hb.rightUpperArm].forEach(n => D[n].copy(D[hb.upperChest]));
      rest.forEach((_, i) => { if (/Bust/.test(d.nodes[i].name)) D[i].copy(D[hb.upperChest]); });
    }

    // ---------- 表情 ----------
    const KEY = [...new Set(Object.values(MOOD).flatMap(m => Object.keys(m)).filter(k => k !== 'k').concat('EYE_Joy', 'MTH_A', 'MTH_I', 'MTH_U', 'MTH_E', 'MTH_O'))], now = {}, vel = {}; KEY.forEach(k => { now[k] = 0; vel[k] = 0; });
    const face = ms.filter(m => m.morphTargetInfluences), glint = ms.find(m => /Highlight/.test(m.userData.p.name)); // 眼睛闭上时，高光那两个白点要收掉，不然会漏在眼皮外面
    h.blush = v => { BLUSH.value = v; }; let to = MOOD.calm, name = 'calm', mt = 0, clock = Math.random() * 9, wink = 2, gx = 0, gy = 0, sx = 0, sy = 0, sT = 0, talk = 0, syl = 0, sylT = 0; const VW = [0, 0, 0, 0, 0], VK = ['MTH_A', 'MTH_I', 'MTH_U', 'MTH_E', 'MTH_O'], VS = [.7, 1, 1, .85, .9];
    const draw = (shut = 0) => { const v = { ...now }, joy = clamp(v.EYE_Joy, 0, 1); v.EYE_Close = clamp(Math.max(v.EYE_Close, shut) * (1 - joy), 0, 1); const op = 1 - Math.max(v.EYE_Close, joy); v.EYE_Joy = joy; v.EYE_Spread *= op; v.EYE_Surprised *= op; v.EYE_Fun *= op; v.EYE_Sorrow *= op; VK.forEach((k, i) => v[k] = VW[i] * VS[i] + (k === 'MTH_O' ? v[k] * (1 - talk) : 0)); v.SOFT = Math.sqrt(op) * (.2 + 1.15 * ss(.06, .5, -t0.set(0, 0, 1).applyQuaternion(h.quaternion).y)); v.MTH_Fun *= 1 - talk * .4; v.MTH_Joy *= 1 - talk; face.forEach(m => { const I = m.morphTargetInfluences, K = m.userData.p.key; for (const k in v) { const i = K['Fcl_' + k]; if (i != null) I[i] = v[k]; } }); ex = gx * .2; ey = -gy * .2; if (glint) glint.visible = op > .7; gleam.forEach(m => m.visible = op > .78); };
    const jump = m => KEY.forEach(k => { now[k] = m[k] || 0; vel[k] = 0; });
    h.mood = (m, at) => { if (m === name) return; name = m; to = MOOD[m]; mt = 0; if (at) { jump(to); draw(); } };
    h.say = s => { h.sayT = s; }; h.sayT = 0;
    h.tick = (dt, x = 0, y = 0) => {
      clock += dt; mt += dt; const G = { ...to }, K = to.k || 150, Dm = 2 * Math.sqrt(K) * .8;
      if (name === 'relief') { G.EYE_Close = mt < .8 ? 1 : 0; G.EYE_Joy = mt > 1.45 && mt < 3.4 ? 1 : 0; }
      if (name === 'smirk') { const u = (clock * .37) % 1; G.EYE_Joy = mt > .5 && u < .34 ? 1 : 0; }
      if (name === 'bliss') { G.MTH_Joy *= mt < 1.3 ? 1 : .3; } // 先张着嘴呼气，再抿嘴笑
      if (name === 'sleepy') G.EYE_Close += Math.sin(clock * .9) * .1;
      const n = Math.max(1, Math.ceil(dt / .012)), e = dt / n; for (const k of KEY) for (let i = 0; i < n; i++) { vel[k] += (((G[k] || 0) - now[k]) * K - vel[k] * Dm) * e; now[k] += vel[k] * e; }
      if ((sT -= dt) < 0) { sT = .6 + Math.random() * 2.2; sx = (Math.random() - .5) * .2; sy = (Math.random() - .5) * .12; } const w = 1 - Math.exp(-dt * 22); gx = lerp(gx, clamp(x * 1.15 + sx, -.9, .9), w); gy = lerp(gy, clamp(-y * .9 + sy, -.8, .7), w);
      h.sayT = Math.max(0, h.sayT - dt); talk = lerp(talk, h.sayT > 0 ? Math.max(.3, .55 + .4 * Math.sin(clock * 19) + .3 * Math.sin(clock * 7.3)) : 0, 1 - Math.exp(-dt * 26)); /* 说话时在模型自带的 a i u e o 五个口型之间换，一个音节大约 0.13 秒 */ if ((sylT -= dt) < 0) { sylT = .1 + Math.random() * .08; let n = Math.random() * 5 | 0; syl = n === syl ? (n + 1) % 5 : n; } VW.forEach((q, i) => VW[i] = lerp(q, i === syl ? talk * 1.15 : 0, 1 - Math.exp(-dt * 24)));
      if ((wink -= dt) < -.16) wink = Math.random() < .2 ? .12 : 1.8 + Math.random() * 3.6; draw(wink < 0 ? Math.sin(clamp(-wink / .16, 0, 1) * Math.PI) * 1.2 : 0);
    };
    h.setLids = (v, joy) => { name = ''; to = v > .24 ? { ...MOOD.calm, EYE_Close: clamp((.95 - v) * .8, 0, .7) } : joy ? { EYE_Joy: 1, MTH_Fun: .8 } : MOOD.shut; jump(to); draw(); };
    { const q = d.parts.find(p => /Face_00_SKIN/.test(p.name)).g.attributes.position; let z = -99; h.nose = V(); for (let i = 0; i < q.count; i++) if (Math.abs(q.getX(i)) < .6 && q.getY(i) > 132 && q.getY(i) < 138 && q.getZ(i) > z) { z = q.getZ(i); h.nose.set(0, q.getY(i), z); } h.nose.applyMatrix4(D0); } // 鼻尖在哪：吸仓鼠时要真的贴上去
    h.setLids(awake ? .95 : 0); writeHair(); pose(); h.vrm = { D, rest, hb, ms, rot, pose }; return h;
  }
  // ---------- 原模型的上衣：跟着我们的骨架动 ----------
  // 只取上衣。胳膊的长短和我们的几乎一样（上臂 21.1 比 20，前臂 20.3 比 21），直接把肩、肘、腕对过去就行
  function mkTop(person, day) {
    const { rest, par, hb, parts, nodes } = o.data, bones = rest.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; return b; }), D = bones.map(b => b.matrixWorld), sk = new T.Skeleton(bones, bones.map(() => new T.Matrix4())), I = new T.Matrix4(), NR = rest[hb.neck].clone().add(V(0, 3.9, .6)), ms = [];
    // 领巾和领子贴着衣身只有两三毫米，肩膀一放下来衣身就会从领巾里戳出一个黑角，所以往外垫半厘米
    day && parts.filter(p => /Tops/.test(p.name)).forEach(p => { const g = p.g; if (/_02$/.test(p.name) && !g.lift) { g.lift = true; const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * .5, P.getY(i) + N.getY(i) * .3, P.getZ(i) + N.getZ(i) * .5); } const m = new T.SkinnedMesh(g, p.mat ||= mat(p)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.bindMode = 'detached'; person.add(m); m.bind(sk, I); ms.push(m); });
    const pj = cloth(o.pj.top, k => hb[k], 'top'); pj.bindMode = 'detached'; person.add(pj); const LG = [hb.rightUpperLeg, hb.leftUpperLeg], hem = Hem.make(pj.geometry, bones.length, LG, LG.map(i => rest[i])), ps = [...bones, ...hem.bones]; pj.bind(new T.Skeleton(ps, ps.map(() => new T.Matrix4())), I);
    let lastJ = null; const LQ = [Qt(), Qt()], P = V(), Q = Qt(), a = V(), b = V(), t0 = V(), q1 = Qt(), q2 = Qt(), key = new Set(Object.values(hb)), set = (n, q, at) => D[n].makeRotationFromQuaternion(q).setPosition(t0.copy(rest[n]).applyQuaternion(q).negate().add(at));
    const spine = ['hips', 'spine', 'chest', 'upperChest'].map(k => hb[k]), subs = rest.map((_, i) => i).filter(i => !key.has(i) && par[i] != null).sort((x, y) => x - y), arm = [['rightShoulder', 'rightUpperArm', 'rightLowerArm', 'rightHand', -1], ['leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand', 1]].map(k => k.map(x => typeof x === 'string' ? hb[x] : x)), leg = [hb.rightUpperLeg, hb.leftUpperLeg], fing = Object.entries(hb).filter(([k]) => /Thumb|Index|Middle|Ring|Little/.test(k)).map(([k, n]) => [n, /^left/.test(k) ? 1 : 0]);
    return { ms, pj, show: v => { ms.forEach(m => m.visible = v); pj.visible = !v; if (!v && lastJ) hem.tick(0, true, D, lastJ, LQ); /* 白天不算衣摆，所以一换上就得先摆好，不然头一帧衣摆还在老地方 */ }, hem, pose({ J, TL, TP, TQ, hdQ, head, dt, cut }) { lastJ = J;
      const at = l => { let j = 0; while (j < TL.length - 2 && l > TL[j + 1]) j++; const t = clamp((l - TL[j]) / (TL[j + 1] - TL[j]), 0, 1.3); P.lerpVectors(TP[j], TP[j + 1], t); Q.copy(TQ[j]).slerp(TQ[j + 1], Math.min(1, t)); };
      spine.forEach(n => { const r = rest[n]; at(NR.y - r.y); set(n, Q, a.set(r.x - NR.x, 0, r.z - NR.z).applyQuaternion(Q).add(P)); });
      q1.copy(J.cq).slerp(hdQ, lerp(.5, .6, head.low || 0)); set(hb.neck, q1, a.set(0, -3.9, -.6).applyQuaternion(J.cq).add(J.N)); set(hb.head, hdQ, a.copy(OFF).applyQuaternion(hdQ).add(head.position));
      arm.forEach(([S, U, L, H, s], i) => {
        b.set(s, 0, 0).applyQuaternion(J.cq); a.subVectors(J.el[i], J.sh[i]).normalize(); q1.setFromUnitVectors(b, a); q2.identity().slerp(q1, .3).multiply(J.cq); set(S, q2, t0.set(rest[S].x - NR.x, rest[S].y - NR.y, rest[S].z - NR.z).applyQuaternion(J.cq).add(J.N).clone()); q1.multiply(J.cq); set(U, q1, J.sh[i]);
        b.set(s, 0, 0).applyQuaternion(q1); a.subVectors(J.wr[i], J.el[i]).normalize(); q2.setFromUnitVectors(b, a).multiply(q1); set(L, q2, J.el[i]); set(H, q2, J.wr[i]); fing.forEach(([n, l]) => l === i && D[n].copy(D[H]));
      });
      leg.forEach((n, i) => { b.set(0, -1, 0).applyQuaternion(J.pq); a.subVectors(J.kn[i], J.hj[i]).normalize(); q1.setFromUnitVectors(b, a); LQ[i].copy(q1); set(n, q1.multiply(J.pq), J.hj[i]); }); // 睡衣前摆搭在大腿上，坐下时跟着抬起来；趴着时夹在肚子和大腿之间
      subs.forEach(i => D[i].copy(D[par[i]])); if (pj.visible) hem.tick(dt, cut, D, J, LQ);
    } };
  }
  /* 睡衣：版型以她的水手服上衣为底、下摆放长，在 Blender 里让布料自己垂下来（做法和脚本在 bake/pj/）。
     别把衣身捏宽：布一离开身体就会鼓成太空衣，宽松感要靠布往下垂，不是靠往外撑。
     文件里每件的前 n0 个点是布，载入后细分一次；后面的是领子、门襟、扣子、口袋、翻边，原样用。
     夜里她是半梦半醒爬起来找你的：宽松、软、浅色，橘色的你在她怀里才显眼。花纹是一颗颗瓜子。 */
  async function loadPj(url) {
    const res = await fetch(url); if (!res.ok) throw new Error('没取到 ' + url); const buf = await res.arrayBuffer(), n = new Uint32Array(buf, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n, A = (C, [o, k]) => new C(buf, at + o, k);
    for (const k in h) { const d = h[k]; h[k] = { n0: d.n0, nt: d.nt, keys: d.keys, pos: Float32Array.from(A(Int16Array, d.pos), v => v / 240), ji: A(Uint8Array, d.ji), jw: A(Uint8Array, d.jw), ao: A(Uint8Array, d.ao), fx: A(Int8Array, d.fx), mat: A(Uint8Array, d.mat), ix: A(Uint16Array, d.ix) }; } return h;
  }
  // 花纹在布上的位置（厘米）：前片、后片、袖子各铺各的，接缝在腋下和身侧，和真衣服一样
  const LAY = {
    top: c => { const X = Math.abs(c[0]), s = Math.sign(c[0]); if (X > 12.4 && c[1] > 112.4) { const f = (x, y, z) => Math.atan2(z + 2.4, y - 121.8), m = f(...c); return (x, y, z) => { let a = f(x, y, z); a += Math.round((m - a) / TAU) * TAU; return [a * 6.3 + 200 * s, Math.abs(x)]; }; } const b = c[2] > 1 ? 1 : -1; return (x, y, z) => [Math.atan2(x * b, (z - 1) * b) * 12.6 + (b < 0 ? 400 : 0), y]; },
    pants: c => { const x0 = c[0] < 0 ? -8 : 8, b = c[2] > -1.5 ? 1 : -1; return (x, y, z) => { const k = ss(68, 84, y), zc = -.4 - 3 * ss(54, 30, y); return [lerp(Math.atan2((x - x0) * b, (z - zc) * b) * 7.6 + x0 * b, Math.atan2(x * b, (z + .5) * b) * 13, k) + (b < 0 ? 400 : 0), y]; }; }
  };
  const PJ = { cloth: '#bfd3ee', trim: '#f7f4f3', button: '#fffaf0', pipe: '#6f8cbd' };
  const pjM = {}; const clothMat = kind => { if (pjM[kind]) return pjM[kind]; const m = pjM[kind] = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .92, envMapIntensity: .7, side: T.DoubleSide, skinning: true }), c = k => { const q = new T.Color(PJ[k]).convertSRGBToLinear(); return `vec3(${[q.r, q.g, q.b].map(v => v.toFixed(4))})`; };
    m.onBeforeCompile = s => { AO(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cu;varying vec4 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=cu;');
      /* 膝盖一弯，裤子会被撑开，印在上面的瓜子也跟着拉长。这里算出布上每一点现在被拉了多少（vS：竖着拉几倍、斜了多少、横着拉几倍），画瓜子时按实际尺寸画，就只是彼此离远一点。
         拉伸 = 骨头带着布转 + 相邻两点跟的骨头不一样，所以每个点要先记住：花纹横竖各走 1 厘米，位置变多少（tU、tV）、骨头权重变多少（wU、wV），见 cloth() */
      if (kind === 'pants') s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 tU,tV;attribute vec4 wU,wV;varying vec3 vS;').replace('#include <skinning_vertex>', `#include <skinning_vertex>
        {vec4 sP=bindMatrix*vec4(position,1.);vec3 bx=(boneMatX*sP).xyz,by=(boneMatY*sP).xyz,bz=(boneMatZ*sP).xyz,bw=(boneMatW*sP).xyz;mat4 sM=boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w;
        vec3 sU=mat3(sM)*tU+bx*wU.x+by*wU.y+bz*wU.z+bw*wU.w,sV=mat3(sM)*tV+bx*wV.x+by*wV.y+bz*wV.z+bw*wV.w,sE=normalize(sV+1e-5);float sK=dot(sU,sE);vS=vec3(length(sV),sK,length(sU-sE*sK));}`);
      // 上衣永远盖在裤腰外面：她趴下、蜷起来时大腿会从衣摆里顶出来，所以裤子胯部的深度往后让几厘米（只影响谁挡住谁，形状不变）
      if (kind === 'pants') s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{float b=2.6*smoothstep(62.,74.,cu.y)+3.*smoothstep(74.,84.,cu.y);vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.+b/max(1.,length(mvPosition.xyz))),1.);gl_Position.z=q.z/q.w*gl_Position.w;}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec4 vC;varying vec3 vS;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}`)
      .replace('#include <map_fragment>', `
        float cH=0.,cPx=fwidth(vC.y)+fwidth(vC.x);
        float cS=1.,cT=1.,cK=0.,cW=1.;${kind === 'pants' ? 'cS=clamp(vS.x,.6,3.);cK=clamp(vS.y,-1.2,1.2);cT=clamp(vS.z,.6,3.);cW=1.-.7*smoothstep(1.25,2.,max(cS,cT));' : ''}
        {float mt=floor(vC.z+.5);vec3 K=${c('cloth')};
        if(mt<.5||mt>3.5){vec2 q=vC.xy/4.;q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),p=(fract(q)-.5)*4.;p=vec2(p.x*cT,p.y*cS+p.x*cK);float a=(h2(id)-.5)*2.4;p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
          float t=clamp(p.y/1.26+.5,0.,1.),w=.37*sin(3.14159*pow(t,.62)),aa=clamp(cPx*.6,.02,.6),sd=smoothstep(aa,-aa,abs(p.x)-w)*step(.001,t)*step(t,.999)*step(mt,.5)*smoothstep(.35,.7,vC.w)*smoothstep(.2,.06,abs(vC.z-mt));
          float ln=smoothstep(.05,.02,abs(p.x))*smoothstep(.15,.3,t)*smoothstep(.85,.6,t)*smoothstep(.12,.04,cPx);K=mix(K,mix(${c('trim')},${c('pipe')},ln*.55),sd*.92);
          cH=.012*n2(vec2(vC.x*2.6,vC.y*.8))+.008*n2(vec2(vC.x*7.,vC.y*6.));cH*=cW*smoothstep(.5,.1,cPx)*smoothstep(.12,.0,abs(vC.z-mt));K*=.98+(.1*n2(vC.xy*vec2(1.6,.5))-.05)*cW;} // 双层纱：细细的竖皱
        else if(mt<1.5)K=${c('trim')};else if(mt<2.5)K=${c('button')};else K=${c('pipe')};
        diffuseColor.rgb*=1.3*K*mix(vec3(.4,.44,.58),vec3(1.),smoothstep(0.,.95,vC.w));if(!gl_FrontFacing)diffuseColor.rgb*=mix(.8,.45,smoothstep(92.,112.,vC.y)); /* 布的里面。衣摆掀开一点时里面要看得出是布，太黑会像破了个洞 */}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {vec3 dX=dFdx(-vViewPosition),dY=dFdy(-vViewPosition),gA=cross(dY,normal),gB=cross(normal,dX);float dt=dot(dX,gA);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(cH)*gA+dFdy(cH)*gB));}`); };
    m.customProgramCacheKey = () => 'pj' + kind; return m; };
  // node(名字) → 骨头编号；裤子不用骨头名，由 bones(每点的权重, 位置) 自己定
  function cloth(d, node, kind, bones) {
    if (!d.made) {
      const K = d.keys.length, at = i => { const o = [d.pos[i * 3], d.pos[i * 3 + 1], d.pos[i * 3 + 2], d.ao[i] / 255, ...new Array(K).fill(0), ...(i < d.n0 ? Array.from(d.fx.subarray(i * 5, i * 5 + 5), v => v / 127) : [])]; for (let q = 0; q < 4; q++) o[4 + d.ji[i * 4 + q]] += d.jw[i * 4 + q] / 255; return o; }, P = Array.from({ length: d.n0 }, (_, i) => at(i)), tri = [], ct = [0, 0, 0];
      for (let k = 0; k < d.nt * 3; k += 3) { const v = [d.ix[k], d.ix[k + 1], d.ix[k + 2]]; for (let e = 0; e < 3; e++) ct[e] = (P[v[0]][e] + P[v[1]][e] + P[v[2]][e]) / 3; const f = LAY[kind](ct); tri.push(v.map(i => [i, ...f(P[i][0], P[i][1], P[i][2])])); }
      const { g, ex } = loop(P, tri, LITE ? 0 : 1), n1 = g.attributes.position.count, n2 = d.mat.length - d.n0, n = n1 + n2, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cu = new Float32Array(n * 4), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), uv = g.attributes.uv;
      pos.set(g.attributes.position.array); nor.set(g.attributes.normal.array);
      // 腋下的布在“双臂平举”时是对折着的，按形状算出来的朝向是反的，看着像一块污渍。文件里存了真正的朝向（fx 前四列），第五列是布被拉长、不该印花的地方
      for (let i = 0; i < n1; i++) { const e = ex[i], k = clamp(e[4 + K], 0, 1); if (k < .01) continue; const v = [0, 1, 2].map(q => lerp(nor[i * 3 + q], e[1 + K + q], k)), l = Math.hypot(...v) || 1; v.forEach((q, c) => nor[i * 3 + c] = q / l); }
      const t = new T.BufferGeometry(), tp = d.pos.slice(d.n0 * 3), ti = Uint32Array.from(d.ix.subarray(d.nt * 3), v => v - d.n0); t.setAttribute('position', new T.BufferAttribute(tp, 3)); t.setIndex(new T.BufferAttribute(ti, 1)); t.computeVertexNormals(); pos.set(tp, n1 * 3); nor.set(t.attributes.normal.array, n1 * 3);
      for (let i = 0; i < n; i++) { const o = i - n1 + d.n0, e = i < n1 ? ex[i] : at(o).slice(3); cu.set(i < n1 ? [uv.getX(i), uv.getY(i), .3 * e[5 + K], e[0]] : [pos[i * 3], pos[i * 3 + 1], d.mat[o] || 4, e[0]], i * 4); /* 4：门襟和口袋，同一块布但不印花 */ const w = e.slice(1, 1 + K); (bones ? bones(w, pos[i * 3 + 1]) : (w => { const s = w.reduce((a, q) => a + q[1], 0); return w.map(([j, q]) => [node(d.keys[j]), q / s]); })(w.map((q, j) => [j, q]).sort((a, b) => b[1] - a[1]).slice(0, 4))).forEach(([j, q], k) => { si[i * 4 + k] = j; sw[i * 4 + k] = q; }); }
      const ix = new Uint32Array(g.index.count + ti.length); ix.set(g.index.array); ti.forEach((v, k) => ix[g.index.count + k] = v + n1); const G = d.made = new T.BufferGeometry(); [['position', pos, 3], ['normal', nor, 3], ['cu', cu, 4], ['skinIndex', si, 4], ['skinWeight', sw, 4]].forEach(([k, a, c]) => G.setAttribute(k, new T.BufferAttribute(a, c))); G.setIndex(new T.BufferAttribute(ix, 1));
      if (kind === 'pants') { // 给 clothMat 里的 vS 用
        const A = new Float32Array(n * 14), S = new Float32Array(n), W = (i, b) => { for (let q = 0; q < 4; q++) if (sw[i * 4 + q] && si[i * 4 + q] === b) return sw[i * 4 + q]; return 0; };
        for (let k = 0; k < g.index.count; k += 3) { const v = [ix[k], ix[k + 1], ix[k + 2]], [a, b, c] = v, u1 = cu[b * 4] - cu[a * 4], u2 = cu[c * 4] - cu[a * 4], v1 = cu[b * 4 + 1] - cu[a * 4 + 1], v2 = cu[c * 4 + 1] - cu[a * 4 + 1], D = u1 * v2 - u2 * v1; if (Math.abs(D) < 1e-6) continue; const h = Math.abs(D), sg = Math.sign(D), add = (i, o, f0, f1, f2) => { const x = f1 - f0, y = f2 - f0; A[i * 14 + o] += (x * v2 - y * v1) * sg; A[i * 14 + o + (o < 6 ? 3 : 4)] += (y * u1 - x * u2) * sg; };
          for (const i of v) { S[i] += h; for (let e = 0; e < 3; e++) add(i, e, pos[a * 3 + e], pos[b * 3 + e], pos[c * 3 + e]); for (let q = 0; q < 4; q++) if (sw[i * 4 + q]) { const B = si[i * 4 + q]; add(i, 6 + q, W(a, B), W(b, B), W(c, B)); } } }
        for (let i = 0; i < n; i++) if (S[i]) for (let e = 0; e < 14; e++) A[i * 14 + e] /= S[i];
        // 和旁边的点匀几遍：三角面有大有小，不匀的话一颗瓜子跨过两块面，边上会起棱角
        for (let t = 0; t < 4; t++) { const B = new Float32Array(n * 14), Cn = new Float32Array(n); for (let k = 0; k < g.index.count; k++) { const i = ix[k], j = ix[k % 3 === 2 ? k - 2 : k + 1]; for (const [a, b] of [[i, j], [j, i]]) { Cn[a]++; for (let e = 0; e < 6; e++) B[a * 14 + e] += A[b * 14 + e]; for (let q = 0; q < 4; q++) if (sw[a * 4 + q]) for (let m = 0; m < 4; m++) if (sw[b * 4 + m] && si[b * 4 + m] === si[a * 4 + q]) { B[a * 14 + 6 + q] += A[b * 14 + 6 + m]; B[a * 14 + 10 + q] += A[b * 14 + 10 + m]; } } } for (let i = 0; i < n; i++) if (Cn[i]) for (let e = 0; e < 14; e++) A[i * 14 + e] = A[i * 14 + e] * .4 + B[i * 14 + e] / Cn[i] * .6; }
        [['tU', 0, 3], ['tV', 3, 3], ['wU', 6, 4], ['wV', 10, 4]].forEach(([k, o, c]) => { const f = new Float32Array(n * c); for (let i = 0; i < n; i++) for (let e = 0; e < c; e++) f[i * c + e] = A[i * 14 + o + e]; G.setAttribute(k, new T.BufferAttribute(f, c)); });
      }
    }
    const m = new T.SkinnedMesh(d.made, clothMat(kind)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
  }
  /* 她自己的手，套进我们那双手的骨架里。手心多厚、手指多长都按我们的来：仓鼠坐在手里的位置、爪子踩在哪，都是照那双手算的，只换外形就不会悬空。
     右手坐标：手指朝 -y、手心朝 +z、拇指在 -x。F 是 body.js 里四根手指的根部和长度。 */
  function handGeo(F) {
    const { rest, hb, parts, nodes } = o.data, p = parts.find(q => /Body.*SKIN/.test(q.name)), G = p.raw.attributes, ix = p.raw.index.array, FN = ['Index', 'Middle', 'Ring', 'Little'], W = rest[hb.rightHand], map = new Map(), pos = [], uv = [], out = [], who = {}; rest.forEach((_, i) => { const n = nodes[i].name || '', m = /^J_Bip_R_(Index|Middle|Ring|Little|Thumb)([123])$/.exec(n); who[i] = m ? m[1] === 'Thumb' ? (m[2] > 1 ? 4 : -1) : FN.indexOf(m[1]) : -1; });
    const tip = FN.map(n => { let x = 0; for (let i = 0; i < G.position.count; i++) { let k = 0; for (let q = 1; q < 4; q++) if (G.skinWeight.array[i * 4 + q] > G.skinWeight.array[i * 4 + k]) k = q; if (who[G.skinIndex.array[i * 4 + k]] === FN.indexOf(n)) x = Math.min(x, G.position.getX(i)); } return x; });
    const put = i => { if (map.has(i)) return map.get(i); const x = G.position.getX(i), y = G.position.getY(i), z = G.position.getZ(i), a = W.x - x, c = lerp(1.14, 1.24, ss(-1, 3, a)), H = V(-(z + 2.9 * ss(-3, 4, a) + 2.4 * (1 - ss(-3, 4, a))) * c, a > 0 ? 5.5 - a * 1.42 : 5.5 - a * 1.14, -(y - lerp(121.75, 122.1, ss(-1, 3, a))) * c), v = V(); let left = 1;
      for (let q = 0; q < 4; q++) { const w = G.skinWeight.array[i * 4 + q], f = who[G.skinIndex.array[i * 4 + q]]; if (!w || f < 0) continue; left -= w; if (f === 4) { v.addScaledVector(t1.copy(H).add(V(1.3, .1, 0)), w); continue; } const r = rest[hb['right' + FN[f] + 'Proximal']], [fx, fy, l1, l2, , sx] = F[f], s = (r.x - x) / (r.x - tip[f]); v.addScaledVector(t1.set(fx + sx * 1.7 * s - (z - r.z) * 1.34, fy - (l1 + l2 + .9) * s, -(y - 122.1) * 1.3), w); }
      v.addScaledVector(H, Math.max(0, left)); const k = pos.length / 3; pos.push(v.x, v.y, v.z); uv.push(G.uv.getX(i), G.uv.getY(i)); at0.push([x, y, z].map(q => q.toFixed(2)).join()); map.set(i, k); return k; }, t1 = V(), at0 = [];
    for (let k = 0; k < ix.length; k += 3) if ([0, 1, 2].every(q => G.position.getX(ix[k + q]) < -38) /* 多留一截小臂：手腕弯得厉害时，断口不会从袖口里露出来 */) out.push(put(ix[k]), put(ix[k + 1]), put(ix[k + 2]));
    // 原来一根手指只有六个面，凑近看是棱的。先把贴图接缝两边的点并成一个（不然细分时会裂开），再做两次 Loop 细分
    const VP = [], wk = new Map(), wd = []; for (let i = 0; i < pos.length; i += 3) { const k = at0[i / 3]; if (!wk.has(k)) { wk.set(k, VP.length); VP.push(V(pos[i], pos[i + 1], pos[i + 2])); } wd.push(wk.get(k)); }
    const tri = []; for (let k = 0; k < out.length; k += 3) { const c = [0, 1, 2].map(q => [wd[out[k + q]], uv[out[k + q] * 2], uv[out[k + q] * 2 + 1]]); if (c[0][0] !== c[1][0] && c[1][0] !== c[2][0] && c[0][0] !== c[2][0]) tri.push(c); }
    return { g: loop(VP.map(v => [v.x, v.y, v.z]), tri, 2).g, mat: p.mat ||= mat(p) };
  }
  /* Loop 细分：模型面少，凑近看是棱的。pts 每个点是 [x, y, z, 其他跟着一起插值的数…]，tri 每个角是 [点, u, v]。返回几何体和每个点剩下的那些数 */
  function loop(P, tri, times) {
    const D = P[0].length, sum = L => { const o = new Array(D).fill(0); L.forEach(([p, w]) => { for (let e = 0; e < D; e++) o[e] += p[e] * w; }); return o; };
    for (let n = 0; n < times; n++) {
      const E = new Map(), nb = P.map(() => new Set()), bd = P.map(() => []), ek = (a, b) => a < b ? a * 1e5 + b : b * 1e5 + a; tri.forEach(c => { for (let q = 0; q < 3; q++) { const a = c[q][0], b = c[(q + 1) % 3][0], k = ek(a, b); nb[a].add(b); nb[b].add(a); E.has(k) ? E.get(k).o.push(c[(q + 2) % 3][0]) : E.set(k, { a, b, o: [c[(q + 2) % 3][0]] }); } }); E.forEach(e => { if (e.o.length === 1) { bd[e.a].push(e.b); bd[e.b].push(e.a); } });
      const N = P.map((p, i) => { if (bd[i].length) return bd[i].length === 2 ? sum([[p, .75], [P[bd[i][0]], .125], [P[bd[i][1]], .125]]) : p.slice(); const m = nb[i].size, w = m === 3 ? 3 / 16 : 3 / (8 * m); return sum([[p, 1 - m * w], ...[...nb[i]].map(q => [P[q], w])]); });
      E.forEach(e => { e.i = N.length; N.push(e.o.length === 2 ? sum([[P[e.a], 3 / 8], [P[e.b], 3 / 8], [P[e.o[0]], 1 / 8], [P[e.o[1]], 1 / 8]]) : sum([[P[e.a], .5], [P[e.b], .5]])); });
      const T2 = []; tri.forEach(([a, b, c]) => { const m = (p, q) => [E.get(ek(p[0], q[0])).i, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], x = m(a, b), y = m(b, c), z = m(c, a); T2.push([a, x, z], [x, b, y], [z, y, c], [x, y, z]); }); P = N; tri = T2;
    }
    const nn = P.map(() => V()), e1 = V(), e2 = V(), at = i => V(P[i][0], P[i][1], P[i][2]); tri.forEach(([a, b, c]) => { const o = at(a[0]); e1.subVectors(at(b[0]), o).cross(e2.subVectors(at(c[0]), o)); [a, b, c].forEach(q => { const v = nn[q[0]]; if (v.lengthSq() < 1e-8 || v.clone().add(e1).lengthSq() > 1e-8) v.add(e1); }); }); nn.forEach(v => v.normalize()); // 两片贴在一起、朝向正好相反的面会互相抵消成 0，画出来是一个黑点（指尖上有过）
    const key = new Map(), A = [], Bn = [], C = [], I = [], ex = []; tri.forEach(t => t.forEach(([i, u, v]) => { const k = i + ',' + u.toFixed(5) + ',' + v.toFixed(5); if (!key.has(k)) { key.set(k, A.length / 3); A.push(P[i][0], P[i][1], P[i][2]); Bn.push(nn[i].x, nn[i].y, nn[i].z); C.push(u, v); ex.push(P[i].slice(3)); } I.push(key.get(k)); }));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(A), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(Bn), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(C), 2)); g.setIndex(new T.BufferAttribute(new Uint32Array(I), 1)); return { g, ex };
  }
  /* 她自己的腿：长短、粗细、蒙皮的权重都是模型原来的，一点不改，只是把骨头接到我们的骨架上。
     膝盖那里不用原来的一根骨头直接折，而是顺着 body.js 的弯排一串小骨头（GL），跪坐折到底也不会塌。白天是整条黑丝袜；夜里只画睡裤下面露出来的脚，看着是她原来那双短黑袜（模型没做脚趾，光脚会像假人）。
     ropes：两条腿的小骨头 [右, 左]；pelvis、foot[2]：骨盆和两只脚的骨头。 */
  const LEG = { thigh: 33.7, shin: 39.2, x: 7.4, drop: 4.8, ankle: 8 }; // 单位厘米。drop：大腿根比胯的中心低多少；ankle：光脚踩平时脚腕离地多高
  function mkLegs(person, ropes, pelvis, foot) {
    const { rest, hb, parts, nodes } = o.data, p = parts.find(q => /Body.*SKIN/.test(q.name)), G = p.raw.attributes, ix = p.raw.index.array, HY = rest[hb.rightUpperLeg].y, name = rest.map((_, i) => nodes[i].name || ''), pts = [], id = new Map(), tri = [];
    const put = i => { const x = G.position.getX(i), y = G.position.getY(i), z = G.position.getZ(i), k = [x, y, z].map(q => q.toFixed(2)).join(); if (!id.has(k)) { id.set(k, pts.length); let r = 0, l = 0, f = 0; for (let q = 0; q < 4; q++) { const w = G.skinWeight.array[i * 4 + q], n = name[G.skinIndex.array[i * 4 + q]]; if (!/Leg|Foot|Toe/.test(n)) continue; /_R_/.test(n) ? r += w : l += w; if (/Foot|Toe/.test(n)) f += w; } pts.push([x, y, z, r, l, f]); } return [id.get(k), G.uv.getX(i), G.uv.getY(i)]; };
    for (let k = 0; k < ix.length; k += 3) if ([0, 1, 2].every(q => G.position.getY(ix[k + q]) < 93)) { const c = [put(ix[k]), put(ix[k + 1]), put(ix[k + 2])]; if (c[0][0] !== c[1][0] && c[1][0] !== c[2][0] && c[0][0] !== c[2][0]) tri.push(c); }
    tri.sort((a, b) => Math.min(...a.map(q => pts[q[0]][1])) - Math.min(...b.map(q => pts[q[0]][1]))); const low = tri.filter(t => t.every(q => pts[q[0]][1] < 34)).length; tri.sort((a, b) => (Math.max(...a.map(q => pts[q[0]][1])) < 34 ? 0 : 1) - (Math.max(...b.map(q => pts[q[0]][1])) < 34 ? 0 : 1)); // 小腿以下排在最前面：夜里只画这一截，上面都在睡裤里
    const { g, ex } = loop(pts, tri, 2), P = g.attributes.position, n = P.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), GL = ropes[0].ls, nl = GL.length, lz = l => l < LEG.thigh ? .7 * l / LEG.thigh * -1 : -.7 - 2.3 * Math.min(1.1, (l - LEG.thigh) / LEG.shin);
    for (let i = 0; i < n; i++) { let [r, l, f] = ex[i]; const s = r > l ? 0 : 1, both = Math.min(r, l); let w = Math.max(r, l) - both; f = Math.min(f, w); const len = clamp(HY - P.getY(i), 0, GL[nl - 1]); let j = 0; while (j < nl - 2 && len > GL[j + 1]) j++; const t = clamp((len - GL[j]) / (GL[j + 1] - GL[j]), 0, 1), b = 1 + s * nl; si.set([0, b + j, b + j + 1, 1 + nl * 2 + s], i * 4); sw.set([1 - w, (w - f) * (1 - t), (w - f) * t, f], i * 4); }
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
    const t0 = V(), t1 = V(), inv = (x, y, z) => new T.Matrix4().makeTranslation(-x, -y, -z), side = [-1, 1], sk = new T.Skeleton([pelvis, ...ropes[0].bones, ...ropes[1].bones, ...foot], [inv(0, HY + LEG.drop, 0), ...side.flatMap(s => GL.map(l => inv(s * LEG.x, HY - l, lz(l)))), ...side.map(s => inv(s * LEG.x, 9.4, -3))]);
    const tights = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .62, envMapIntensity: .7, skinning: true }); const sock = { value: 0 }; tights.onBeforeCompile = s => { AO(s); s.uniforms.sock = sock; s.fragmentShader = 'uniform float sock;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{float f=abs(dot(normal,normalize(vViewPosition)));diffuseColor.rgb=mix(vec3(.011,.010,.014),vec3(.082,.060,.058),f*f*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.83,.69)*(.76+.24*f),sock);}'); }; tights.customProgramCacheKey = () => 'tights'; // 厚丝袜：正对着的地方透出一点点肤色，往边上越来越黑
    const m = new T.SkinnedMesh(g, tights); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; person.add(m); m.bind(sk, new T.Matrix4());
    const pj = cloth(o.pj.pants, null, 'pants', ([, r, l], y) => { const len = clamp(HY - y, 0, GL[nl - 1]); let j = 0; while (j < nl - 2 && len > GL[j + 1]) j++; const t = clamp((len - GL[j]) / (GL[j + 1] - GL[j]), 0, 1), a = 1 + j, b = a + nl, w = [[0, 1 - r - l], [a, r * (1 - t)], [a + 1, r * t], [b, l * (1 - t)], [b + 1, l * t]].sort((p, q) => q[1] - p[1]).slice(0, 4), s = w.reduce((n, q) => n + q[1], 0); return w.map(([i, q]) => [i, q / s]); }); /* 裆底两条腿各拉一半：只跟着胯的话，跪下弯腰时它会留在原地，从后面戳出一排尖角 */ person.add(pj);
    // 睡裤用自己的一套骨头：膝盖弯起来时，裤腿在膝盖那里收细，布绷在膝盖上。不收的话跪坐时膝盖是两个大圆球
    const slim = ropes.map(q => q.bones.map(b => { const c = new T.Bone(); b.add(c); return c; })); pj.bind(new T.Skeleton([pelvis, ...slim[0], ...slim[1], ...foot], sk.boneInverses), new T.Matrix4());
    return { mesh: m, pj, fit(i, hip, kn, an) { const k = ss(.35, 1.5, t0.subVectors(kn, hip).angleTo(t1.subVectors(an, kn))); slim[i].forEach((c, j) => { const e = (GL[j] - LEG.thigh) / 10, v = 1 - k * (.05 + .25 * Math.exp(-e * e)); c.scale.set(v, 1, v); }); }, day(v) { g.setDrawRange(0, v ? Infinity : low * 48); pj.visible = !v; sock.value = v ? 0 : 1; } };
  }
  const mkSkirt = person => { const p = o.data.parts.find(q => /Bottoms/.test(q.name)); return Skirt.make(p, mat(p), person); };
  const o = { load, data: null, mode, mkHead, mkTop, mkSkirt, mkLegs, LEG, handGeo, on: mode !== 'old', MOOD }; o.ready = Promise.all([load('tex/girl.dat'), loadPj('tex/pj.dat')]).then(([d, p]) => { o.data = d; o.pj = p; }); return o;
})();
