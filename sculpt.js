/* 建模工具。
   sculpt()：用"软泥团"融合出有机形体（仓鼠、手、脸、被子），没有拼接缝。
   solid() ：纹理直接长在物体内部（木纹、年轮、陶土），切到哪面都对得上。
   furry() ：一层层往外长的绒毛壳，近看是真的一根根毛。 */
const T = THREE;
/* 光几乎贴着面擦过去时，影子的边会拉成一级一级的台阶（夜里积木侧面那道影子就是）。擦得越平，直射光收得越干净，台阶就看不见了 */
{ const k = 'float dotNL = saturate( dot( geometry.normal, directLight.direction ) );', c = T.ShaderChunk.lights_physical_pars_fragment; if (!c.includes(k)) console.warn('dotNL'); T.ShaderChunk.lights_physical_pars_fragment = c.replace(k, k + '\n\tdotNL *= smoothstep( 0., .2, dotNL );'); }
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const col = h => new T.Color(h).convertSRGBToLinear();
const v3 = h => { const c = col(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const LITE = Math.min(innerWidth, innerHeight) < 600 || matchMedia('(pointer: coarse)').matches; // 手机减少毛层和阴影精度

const NOISE = `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*8.7)*.08;}
vec3 bmp(vec3 pos,vec3 N,float h){vec3 dx=dFdx(pos),dy=dFdy(pos);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);return normalize((abs(det)+1e-9)*N-sign(det)*(hx*r1+hy*r2));}
`;

const Sculpt = (() => {
  // 三种泥团：椭球 E、两端粗细不同的胶囊 C、圆角方块 X
  const inv = r => { if (!r) return null; const e = new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)).elements; return [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]]; };
  const E = (c, r, k, o = {}) => ({ t: 0, c, r, col: col(k), fur: 1, ...o, m: inv(o.rot), b: Math.max(...r) });
  const C = (a, b, r1, r2, k, o = {}) => ({ t: 1, a, d: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], r1, r2, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], col: col(k), fur: 1, ...o, b: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 + Math.max(r1, r2) });
  const X = (c, h, r, k, o = {}) => ({ t: 2, c, h, r, col: col(k), fur: 1, ...o, m: inv(o.rot), b: Math.hypot(...h) });
  function prim(p, x, y, z) {
    if (p.t === 1) { const X = x - p.a[0], Y = y - p.a[1], Z = z - p.a[2], d = p.d, q = clamp((X * d[0] + Y * d[1] + Z * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), 0, 1); return Math.sqrt((X - d[0] * q) ** 2 + (Y - d[1] * q) ** 2 + (Z - d[2] * q) ** 2) - (p.r1 + (p.r2 - p.r1) * q); }
    let X = x - p.c[0], Y = y - p.c[1], Z = z - p.c[2]; const m = p.m;
    if (m) { const a = m[0] * X + m[3] * Y + m[6] * Z, b = m[1] * X + m[4] * Y + m[7] * Z, c = m[2] * X + m[5] * Y + m[8] * Z; X = a; Y = b; Z = c; }
    if (p.t === 0) { const r = p.r, a = X / r[0], b = Y / r[1], c = Z / r[2], k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-4) return -Math.min(...r); return k0 * (k0 - 1) / Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (c / r[2]) ** 2); }
    const a = Math.abs(X) - p.h[0] + p.r, b = Math.abs(Y) - p.h[1] + p.r, c = Math.abs(Z) - p.h[2] + p.r; return Math.sqrt(Math.max(a, 0) ** 2 + Math.max(b, 0) ** 2 + Math.max(c, 0) ** 2) + Math.min(Math.max(a, b, c), 0) - p.r;
  }
  function field(P, k, x, y, z, disp) {
    let d = 1e9; const cull = P.length > 24; for (const p of P) { const q = p.k ?? k; if (cull && !p.sub) { const f = d + q + p.b, a = x - p.c[0], b = y - p.c[1], c = z - p.c[2]; if (a * a + b * b + c * c > f * f && f > 0) continue; } /* 头发有几十绺：够不着的直接跳过 */ const e = prim(p, x, y, z); if (p.sub) { const h = Math.max(q - Math.abs(-e - d), 0) / q; d = Math.max(d, -e) + h * h * q / 4; } else if (d > 1e8) d = e; else { const h = Math.max(q - Math.abs(d - e), 0) / q; d = Math.min(d, e) - h * h * q / 4; } }
    return disp ? d + disp(x, y, z) : d;
  }
  function shade(P, k, x, y, z, out) { // 颜色和毛长跟着泥团一起融合
    let d = 1e9, r = 0, g = 0, b = 0, f = 0; for (const p of P) { const e = prim(p, x, y, z), q = Math.max((p.ck ?? p.k ?? k) * .8, .05); if (p.sub) { if (p.paint) { const t = clamp(.5 - e / q, 0, 1); r = lerp(r, p.col.r, t); g = lerp(g, p.col.g, t); b = lerp(b, p.col.b, t); f = lerp(f, p.fur, t); } continue; } const t = d > 1e8 ? 1 : clamp(.5 + .5 * (d - e) / q, 0, 1); r = lerp(r, p.col.r, t); g = lerp(g, p.col.g, t); b = lerp(b, p.col.b, t); f = lerp(f, p.fur, t); d = Math.min(d, e); }
    out[0] = r; out[1] = g; out[2] = b; out[3] = f;
  }
  function mesh(P, { s = .3, k = .5, disp, extra = 0, box } = {}) { // box：[下角, 上角]，只算这一小块
    const lo = box ? [...box[0]] : [1e9, 1e9, 1e9], hi = box ? [...box[1]] : [-1e9, -1e9, -1e9]; if (!box) for (const p of P) if (!p.sub) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.c[i] - p.b - s * 2 - extra); hi[i] = Math.max(hi[i], p.c[i] + p.b + s * 2 + extra); }
    const n = lo.map((v, i) => Math.ceil((hi[i] - v) / s) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), at = (i, j, l) => i + nx * (j + ny * l), F = (x, y, z) => field(P, k, x, y, z, disp);
    const Q = 5; for (let l = 0; l < nz; l += Q) for (let j = 0; j < ny; j += Q) for (let i = 0; i < nx; i += Q) { // 离表面远的整块跳过
      const c = F(lo[0] + (i + 2) * s, lo[1] + (j + 2) * s, lo[2] + (l + 2) * s), far = Math.abs(c) > s * Q * 1.9 + extra; for (let c3 = l; c3 < Math.min(l + Q, nz); c3++) for (let b = j; b < Math.min(j + Q, ny); b++) for (let a = i; a < Math.min(i + Q, nx); a++) D[at(a, b, c3)] = far ? c : F(lo[0] + a * s, lo[1] + b * s, lo[2] + c3 * s);
    }
    const id = new Int32Array(nx * ny * nz).fill(-1), V = [], I = [], cr = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], g = new Float32Array(8);
    for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; for (let q = 0; q < 8; q++) { g[q] = D[at(i + cr[q][0], j + cr[q][1], l + cr[q][2])]; if (g[q] < 0) m |= 1 << q; } if (m === 0 || m === 255) continue;
      let x = 0, y = 0, z = 0, c = 0; for (const [a, b] of ed) { if ((g[a] < 0) === (g[b] < 0)) continue; const t = g[a] / (g[a] - g[b]); x += lerp(cr[a][0], cr[b][0], t); y += lerp(cr[a][1], cr[b][1], t); z += lerp(cr[a][2], cr[b][2], t); c++; }
      id[at(i, j, l)] = V.length / 3; V.push(lo[0] + (i + x / c) * s, lo[1] + (j + y / c) * s, lo[2] + (l + z / c) * s);
    }
    const st = [1, nx, nx * ny]; for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = at(i, j, l); if (id[o] < 0) continue; for (let a = 0; a < 3; a++) { const d0 = D[o], d1 = D[o + st[a]]; if ((d0 < 0) === (d1 < 0)) continue; const u = st[(a + 1) % 3], v = st[(a + 2) % 3], q = [id[o], id[o - u], id[o - u - v], id[o - v]]; if (q.some(t => t < 0)) continue; d0 < 0 ? I.push(q[0], q[1], q[2], q[0], q[2], q[3]) : I.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
    const N = new Float32Array(V.length), K = new Float32Array(V.length), U = new Float32Array(V.length / 3), e = s * .4, o = [0, 0, 0, 0];
    for (let i = 0; i < V.length; i += 3) { let x = V[i], y = V[i + 1], z = V[i + 2], a, b, c; for (let q = 0; q < 2; q++) { a = F(x + e, y, z) - F(x - e, y, z); b = F(x, y + e, z) - F(x, y - e, z); c = F(x, y, z + e) - F(x, y, z - e); const w = Math.hypot(a, b, c) || 1; a /= w; b /= w; c /= w; const d = clamp(F(x, y, z), -s * .5, s * .5) * .9; x -= a * d; y -= b * d; z -= c * d; } V[i] = x; V[i + 1] = y; V[i + 2] = z; N[i] = a; N[i + 1] = b; N[i + 2] = c; shade(P, k, x, y, z, o); K[i] = o[0]; K[i + 1] = o[1]; K[i + 2] = o[2]; U[i / 3] = o[3]; }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('color', new T.BufferAttribute(K, 3)); G.setAttribute('fur', new T.BufferAttribute(U, 1)); G.setIndex(I); return G;
  }
  return { E, C, X, mesh, field, prim };
})();

// 纹理长在物体里：glsl 里改 K（颜色）、hgt（凹凸，厘米）、rgh（粗糙度增减）
function solid(o, glsl) {
  const m = new T.MeshStandardMaterial({ roughness: .8, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vO;varying vec3 vON;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vON=normal;');
    s.fragmentShader = 'varying vec3 vO;varying vec3 vON;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat hgt=0.,rgh=0.;vec3 K=diffuseColor.rgb;{${glsl}}diffuseColor.rgb=K;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rgh,.04,1.);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bmp(-vViewPosition,normal,hgt);');
  };
  m.customProgramCacheKey = () => glsl; return m;
}

// 绒毛：返回 [底层, ...毛层]，共用一份几何体
function furry(geo, { len = .3, den = 9, n = LITE ? 9 : 16, droop = .35, tint = 1, rough = .95, flat = false } = {}) {
  const g = new T.Group(), U = { uLen: { value: len }, uDen: { value: den } };
  for (let i = 0; i <= n; i++) {
    const h = i / n, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, envMapIntensity: .25 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { uH: { value: h } });
      s.vertexShader = `attribute float fur;uniform float uH,uLen;varying vec3 vB;varying float vF;\n` + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;vB=position;vF=fur;transformed+=(normal+vec3(0.,-${droop.toFixed(2)},0.)*uH)*uLen*uH*fur;`);
      s.fragmentShader = `uniform float uH,uDen;varying vec3 vB;varying float vF;\n` + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q=vB*uDen${flat ? '*vec3(1.,0.,1.)' : ''};vec3 c=floor(q);float ra=h13(c+.5),cl=vn(vB*uDen*.16);
        if(uH>0.){if(vF<.06)discard;vec3 o=vec3(h13(c+1.7),h13(c+4.1),h13(c+9.3))-.5;float L=mix(.4,1.,ra)*mix(.65,1.,cl);if(uH>L||length(fract(q)-.5-o*.45${flat ? '-vec3(0.,-.5,0.)' : ''})>.56*(1.-uH/L)+.1)discard;}
        diffuseColor.rgb*=mix(1.,mix(.62,1.12,uH)*(.86+.28*ra)*(.88+.24*cl),smoothstep(.02,.4,vF))*${tint.toFixed(2)};`)
        // 毛的边缘透一点光，逆着月光时会有一圈绒边
        .replace('#include <output_fragment>', '#include <output_fragment>').replace('#include <dithering_fragment>', `#include <dithering_fragment>\nfloat rim=pow(max(0.,1.-abs(dot(normalize(normal),normalize(vViewPosition)))),3.);gl_FragColor.rgb*=1.+rim*.7*vF;`);
    };
    m.customProgramCacheKey = () => 'fur' + droop + tint + flat; const q = new T.Mesh(geo, m); q.receiveShadow = true; q.castShadow = i === 0; g.add(q);
  }
  g.setGeo = G => { g.children[0].geometry.dispose(); g.children.forEach(c => c.geometry = G); }; return g;
}

/* 毛丝：每根毛是一条两头不一样粗、会弯的细带子，永远侧着朝向镜头。给仓鼠用。
   以前仓鼠也用上面的 furry：二十几层薄壳，每层画一片小圆点，叠起来冒充毛。远看可以，凑近就看见一颗颗圆点，像珠子串、像泡泡。
   毛看着像毛，靠的不是根数，是三件事：
   1. 成束。相邻的毛往同一个尖上并（iK），束和束之间有缝、有明暗；每束当成一个小鼓包来受光。
   2. 根暗梢亮。光照不进毛根，所以根部压暗、偏暖。
   3. 顺毛的光泽。高光是沿着毛的方向拉出来的一道带子，不是一个圆点（hairS，Kajiya-Kay 的做法）；逆光时毛梢透亮。
   geo 要带 normal、color、fur（毛长）；comb（倒向）没有就按 fall 算。fd 是 glsl 里的变形函数，毛和身体走同一个，所以怎么压扁拉长都不脱开。
   rad：东西的半径，给了就按「离表面多远」来减毛，看不见时整件不画，还能用 userData.twin() 再出一份（共用毛的数据，拖鞋左右脚、地毯一块块都靠它）。gloss：光泽，羊毛和毛绒布比真毛哑。root 里可以改 wk：这根毛画多粗（1 是原样）。nrm：毛根那里的皮朝哪，不给就往外挪一点点量出来。paint：毛的颜色算完以后再加的一段着色器，仓鼠的“胡椒盐”毛色靠它（见 hamster.js 的 AGOUTI）。 */
/* 画质档位给毛打的折扣（game.js 的 grade 来改）：fur 是地毯、拖鞋、苔藓这些，mine 是仓鼠自己。
   玩家一直盯着仓鼠看，所以它最后才减，而且只减一点点；少画的部分把每根画粗补回来 */
const THIN = { fur: 1, mine: 1 };
const LIFTC = { value: new T.Color(1.05, .95, .82) }; // 给毛提亮用的颜色：白天偏暖，夜里换成月光的冷色，不然它在暗处像自己会发橙光
/* 夜里调色会把暗处的颜色抽走，可吃的是玩家要找的东西，灰成一团就认不出是奶酪还是石头。
   所以吃的也用 alpha .5 跟调色打招呼（少抽一点），再提一点自己的本色。不发光，只是"认得出" */
const FOODL = { value: 0 }, keepCol = m => { const old = m.onBeforeCompile, key = m.customProgramCacheKey.call(m); m.onBeforeCompile = (s, r) => { old && old.call(m, s, r); s.uniforms.uFood = FOODL; s.fragmentShader = 'uniform float uFood;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb+=diffuseColor.rgb*uFood*(.6+.4*normal.y);gl_FragColor.a=.5;'); }; m.customProgramCacheKey = () => key + '|food'; return m; };
const softShade = s => { const k = 'directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ]', c = T.ShaderChunk.lights_fragment_begin, i = c.indexOf(k), j = c.indexOf(': 1.0;', i); if (i < 0 || j < 0) { console.warn('softShade'); return; } const e = c.slice(i + 21, j + 5); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', () => c.slice(0, i) + 'directLight.color *= .5 + .5 * (' + e + ');' + c.slice(j + 6)); }; // 仓鼠身上的影子只收一半：笼顶横梁的影子落在背上，太重就像多长了一条背纹
const SUNK = { value: 1 }, SELFK = { value: .6 }; // 仓鼠自己受的直射光打个折：屋子可以晒得发亮，它的毛色要留住
function strands(geo, { n = 40000, w = .036, seg = LITE ? 3 : 5, clump = .34, gather = .62, up = .55, lie = 1.05, fall = [0, -.45, 1], pre = 'vec3 fd(vec3 p){return p;}', root = '', floor = '', uniforms = {}, lift = { value: 0 }, dens, flow = { value: new T.Vector3() }, gloss = 1, rad = 0, lod = 2.2, least = .14, bone, mine, paint = '', nrm = '' }) {
  const P = geo.attributes.position.array, N = geo.attributes.normal.array, K = geo.attributes.color.array, F = geo.attributes.fur.array, M = geo.attributes.comb?.array, I = geo.index.array, tn = I.length / 3, cum = new Float64Array(tn + 1);
  let seed = 9; const R = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // 自己的随机数：每次打开长得都一样
  for (let i = 0; i < tn; i++) { // 毛短的地方种得密，毛长的地方互相盖住，可以疏
    const a = I[i * 3] * 3, b = I[i * 3 + 1] * 3, c = I[i * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], f = (F[a / 3] + F[b / 3] + F[c / 3]) / 3, k = dens ? dens(P[a], P[a + 1], P[a + 2], f) : f < .02 ? 0 : 1;
    cum[i + 1] = cum[i] + Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * k / (.28 + f);
  }
  const iP = new Float32Array(n * 3), iN = new Float32Array(n * 3), iM = new Float32Array(n * 3), iC = new Float32Array(n * 3), iK = new Float32Array(n * 3), iR = new Float32Array(n * 4), ord = new Uint32Array(n);
  for (let i = 0; i < n; i++) ord[i] = i; for (let i = n - 1; i > 0; i--) { const j = R() * (i + 1) | 0, t = ord[i]; ord[i] = ord[j]; ord[j] = t; } // 打乱：离远了只画前面一部分，也还是均匀的
  const mix3 = (A, a, b, c, u, v, o, k) => { for (let d = 0; d < 3; d++) o[k + d] = A[a * 3 + d] * (1 - u - v) + A[b * 3 + d] * u + A[c * 3 + d] * v; };
  for (let i = 0, tr = 0; i < n; i++) {
    const g = (i + R()) / n * cum[tn]; while (tr < tn - 1 && cum[tr + 1] < g) tr++; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const a = I[tr * 3], b = I[tr * 3 + 1], c = I[tr * 3 + 2], q = ord[i], k = q * 3; mix3(P, a, b, c, u, v, iP, k); mix3(N, a, b, c, u, v, iN, k); mix3(K, a, b, c, u, v, iC, k); if (M) mix3(M, a, b, c, u, v, iM, k); else iM.set(fall, k);
    let l = Math.hypot(iN[k], iN[k + 1], iN[k + 2]) || 1; for (let d = 0; d < 3; d++) iN[k + d] /= l; const dt = iM[k] * iN[k] + iM[k + 1] * iN[k + 1] + iM[k + 2] * iN[k + 2]; for (let d = 0; d < 3; d++) iM[k + d] -= iN[k + d] * dt; l = Math.hypot(iM[k], iM[k + 1], iM[k + 2]) || 1; for (let d = 0; d < 3; d++) iM[k + d] /= l;
    iR[q * 4] = F[a] * (1 - u - v) + F[b] * u + F[c] * v; iR[q * 4 + 1] = R();
  }
  // 分束：撒一批束心，每根毛认最近的一个。毛短的地方束也小
  const H = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, cn = Math.min(n, Math.round(n / 9)), cs = clump, gi = v => Math.floor(v / cs);
  for (let i = 0; i < cn; i++) { const k = i * 3, q = key(gi(iP[k]), gi(iP[k + 1]), gi(iP[k + 2])); H.has(q) ? H.get(q).push(i) : H.set(q, [i]); }
  for (let i = 0; i < n; i++) {
    const k = i * 3, len = iR[i * 4], x = iP[k], y = iP[k + 1], z = iP[k + 2], r1 = iR[i * 4 + 1], sz = clamp(len / .6, .3, 1); let b = -1, bd = 1e9;
    for (let ax = -1; ax < 2; ax++) for (let ay = -1; ay < 2; ay++) for (let az = -1; az < 2; az++) { const L = H.get(key(gi(x) + ax, gi(y) + ay, gi(z) + az)); if (L) for (const j of L) { if (j % 97 / 97 > .1 + .9 * (1.15 - sz)) continue; const d = (iP[j * 3] - x) ** 2 + (iP[j * 3 + 1] - y) ** 2 + (iP[j * 3 + 2] - z) ** 2; if (d < bd && iN[j * 3] * iN[k] + iN[j * 3 + 1] * iN[k + 1] + iN[j * 3 + 2] * iN[k + 2] > .5) { bd = d; b = j; } } }
    const under = r1 < .38, stray = r1 > .94, /* 底绒：短、不成束，垫在长毛底下。没有它，束和束之间会漏出一道道深色的缝 */ h = b < 0 ? .5 : (Math.imul(b, 2654435761) >>> 0) / 4294967296, tight = b < 0 ? 0 : gather * (.6 + .6 * h) * (stray ? .15 : under ? .3 : 1) * Math.min(1, len / .25);
    if (b >= 0) for (let d = 0; d < 3; d++) iK[k + d] = (iP[b * 3 + d] - iP[k + d]) * tight;
    const j1 = (R() - .5) * .5, j2 = (R() - .5) * .5, tx = iN[k + 1] * iM[k + 2] - iN[k + 2] * iM[k + 1], ty = iN[k + 2] * iM[k] - iN[k] * iM[k + 2], tz = iN[k] * iM[k + 1] - iN[k + 1] * iM[k], sw = j1 * (stray ? 1.6 : .7) + (h - .5) * .5; // 每束偏一点，每根再偏一点，不然像梳子梳出来的
    iM[k] += tx * sw; iM[k + 1] += ty * sw; iM[k + 2] += tz * sw;
    iR[i * 4] = len < .05 ? 0 : len * (.74 + .32 * h + .4 * j2) * (stray ? 1.16 : under ? .66 : 1); /* 太短的茬子看着像一颗颗点，不要 */ iR[i * 4 + 1] = under ? .3 + R() * .4 : R(); iR[i * 4 + 2] = h; iR[i * 4 + 3] = clamp(.5 + len * .7, .5, 1) * (.75 + .5 * R()) * (stray ? .7 : 1);
  }
  const vp = [], ix = []; for (let i = 0; i < seg; i++) vp.push(-1, i / seg, 0, 1, i / seg, 0); vp.push(0, 1, 0); for (let i = 0; i < seg; i++) { const q = i * 2; ix.push(q, q + 1, q + 2); if (i < seg - 1) ix.push(q + 1, q + 3, q + 2); }
  const att = [['iP', iP, 3], ['iN', iN, 3], ['iM', iM, 3], ['iC', iC, 3], ['iK', iK, 3], ['iR', iR, 4]].concat(bone ? skinAttr(iP, n, bone).map((a, i) => [['iBI', 'iBW'][i], a, 4]) : []).map(([k, a, z]) => [k, new T.InstancedBufferAttribute(a, z)]), vb = new T.Float32BufferAttribute(vp, 3), ib = new T.Uint16BufferAttribute(ix, 1);
  const m = new T.MeshStandardMaterial({ roughness: .8, envMapIntensity: .22 }), px = { value: new T.Vector2(.001, 1) }, mid = new T.Vector3(); if (rad) { geo.computeBoundingSphere(); mid.copy(geo.boundingSphere.center); }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms, { uPx: px, uFlow: flow, uLift: lift, uLiC: LIFTC, uSun: SUNK, uSelf: SELFK });
    s.vertexShader = `attribute vec3 iP,iN,iM,iC,iK;attribute vec4 iR;uniform vec2 uPx;uniform vec3 uFlow;varying float vPx;varying vec3 vC,vT;varying vec4 vS;\n` + pre + '\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', `float ht=position.y,fu=iR.x,uf=mix(.42,1.,smoothstep(.12,.45,iR.x));vec3 ro=iP,hc=iC,nI=iN,mI=iM,kI=iK;float wk=1.;${root}
        #define CUR(t) (ro+fu*(nI*uf*(t*(1.-.45*t)*${(up / .55).toFixed(3)}-.03)+mI*(t*t*.76+t*.24)*${lie.toFixed(3)})+kI*(t*sqrt(t)))
        vec3 pA=fd(CUR(ht)),pB=fd(CUR((ht+.12))),r0=fd(ro),nn=${nrm || 'normalize(fd(ro+nI*.15)-r0)'},fl=(uFlow-vec3(0.,.16,0.))*fu;${nrm ? '{vec3 cA=CUR(ht)-ro,cB=CUR((ht+.12))-ro;pA+=nn*(dot(cA,nI)+gL*fu*ht-dot(pA-r0,nn));pB+=nn*(dot(cB,nI)+gL*fu*(ht+.12)-dot(pB-r0,nn));} /* 皮被顶开、拧着的地方，毛要贴着现在这块皮长：还照原来的朝向，一面会长到皮里去（秃一片），另一面炸成刺。gL：骨头拧得厉害的地方再多抬起来一点 */' : ''}pA+=fl*ht*ht;pB+=fl*(ht+.12)*(ht+.12);
        vec3 objectNormal=normalize(nn-kI*(.9*ht/${clump.toFixed(3)})+mI*.25*ht);`)
      .replace('#include <begin_vertex>', `vec3 transformed=pA;${floor}vC=hc;vS=vec4(ht,iR.y,iR.z,fu/wk); /* 除以 wk：皮撑开、毛变宽的地方，毛根的深色也被放大，会露成一片片黑斑，所以按短毛来上明暗 */vT=(modelViewMatrix*vec4(pB-pA,0.)).xyz;`)
      .replace('#include <project_vertex>', `vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);${rad ? `float lw=pow(clamp(${(w / lod).toFixed(5)}/(max(.5,distance(cameraPosition,(modelMatrix*vec4(${mid.x.toFixed(2)},${mid.y.toFixed(2)},${mid.z.toFixed(2)},1.)).xyz)-${rad.toFixed(2)})*uPx.x),${least.toFixed(2)},1.),-.85);` : ''}{vec3 sd=cross(normalize(vT),normalize(mvPosition.xyz));float l=length(sd),pw=-mvPosition.z*uPx.x;vPx=1.-smoothstep(1.2,3.5,${w.toFixed(4)}/pw);float hw=${(w / 2).toFixed(4)}*iR.w*wk*${rad ? 'lw*' : ''}uPx.y*(ht<.35?.8+.57*ht:1.);hw=max(hw*(1.-.75*max(0.,ht-.35)/.65),pw*(.8-.35*ht));mvPosition.xyz+=sd/max(l,.15)*position.x*hw;}gl_Position=projectionMatrix*mvPosition;`);
    if (lift.self) softShade(s);
    s.fragmentShader = `${paint ? 'uniform float uAg;' : ''}varying vec3 vC,vT;varying vec4 vS;varying float vPx;uniform float uLift,uSun,uSelf;uniform vec3 uLiC;\n` + s.fragmentShader
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')
      .replace('#include <color_fragment>', `float t=vS.x,sh=smoothstep(.12,.75,vS.w),rt=mix(1.,mix(.46+.34*dot(vC,vec3(.3,.5,.2)),1.08,smoothstep(0.,.7,t)),sh);rt=mix(rt,1.02,vPx*sh*.45);diffuseColor.rgb=vC*(.96+.2*(vS.y-.5)*(1.-vPx*.7))*(1.+.2*(vS.z-.5))*rt; /* vPx：毛细到接近一个像素时，深浅差收一收，不然走动时会沙沙地闪 */diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,.94,.82),(1.-t)*sh);${paint}`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
vec3 hairS(vec3 T,vec3 N,vec3 V,vec3 L,vec3 alb){vec3 h=normalize(L+V);float j=(vS.y-.5)*.22,a=dot(normalize(T+N*(j-.1)),h),b=dot(normalize(T+N*(j+.16)),h);float p=pow(max(0.,1.-a*a),42.),q=pow(max(0.,1.-b*b),9.);return (vec3(.16)*p+alb*.42*q)*smoothstep(.1,.7,vS.x)${gloss === 1 ? '' : '*' + gloss.toFixed(2)};}
void RE_Hair(const in IncidentLight directLight,const in GeometricContext geometry,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){vec3 L=directLight.direction,C=directLight.color${lift.self ? '*uSelf' : ''},T=normalize(vT);float nl=dot(geometry.normal,L),d=clamp((nl+.3)/1.3,0.,1.);d*=d;{float k=smoothstep(.12,.75,vS.w)*(1.-.45*vPx)*uSun;d*=mix(1.,mix(.34+.3*max(0.,nl),1.,smoothstep(.05,.9,vS.x+.22*(vS.y-.5)+.3*(vS.z-.5))),k);} /* 直射光照不进毛根：同一束里高的毛挡住低的。没有这一层，太阳一晒整片毛就平得像黄油 */
  reflectedLight.directDiffuse+=C*material.diffuseColor*d;reflectedLight.directSpecular+=C*hairS(T,geometry.normal,geometry.viewDir,L,material.diffuseColor)*smoothstep(-.1,.5,nl);
  reflectedLight.directDiffuse+=C*material.diffuseColor*vS.x*vS.x*pow(max(0.,-dot(geometry.viewDir,L)),4.)*.9;}
#undef RE_Direct
#define RE_Direct RE_Hair`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{vec3 up=normalize((viewMatrix*vec4(.25,1.,.1,0.)).xyz+geometry.normal*.35);reflectedLight.indirectSpecular+=irradiance*RECIPROCAL_PI*1.5*hairS(normalize(vT),geometry.normal,geometry.viewDir,up,material.diffuseColor);
float rm=pow(1.-abs(dot(geometry.normal,geometry.viewDir)),2.6);reflectedLight.indirectDiffuse*=1.+rm*.55*vS.x*sh;}`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb+=diffuseColor.rgb*uLift*uLiC*(.55+.45*normal.y);' + (lift.self ? '{float e=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);gl_FragColor.rgb+=(diffuseColor.rgb*.7+.18)*uLiC*uLift*e*vS.x*(1.+.7*normal.y)*2.6*smoothstep(0.,.3,uLiC.b-uLiC.r);} /* 夜里：毛边一圈月光，背对着镜头也看得出是一团毛 */' : '') + (lift.self ? 'gl_FragColor.a=.5;' : ''));
  };
  const id = (lift.self ? 'S' : '') + pre + root + floor + paint + nrm + [w, clump, up, lie, gloss, rad, lod, least, ...(rad ? mid.toArray() : [])].join(); m.customProgramCacheKey = () => 'strand' + id;
  m.side = T.DoubleSide; const v0 = new T.Vector3();
  const twin = () => {
    const G = new T.InstancedBufferGeometry(); G.setIndex(ib); G.setAttribute('position', vb); for (const [k, a] of att) G.setAttribute(k, a); G.instanceCount = n;
    const q = new T.Mesh(G, m); q.receiveShadow = true; q.frustumCulled = !!rad; if (rad) G.boundingSphere = new T.Sphere(mid.clone(), geo.boundingSphere.radius + 1.5);
    // 毛比一个像素还细就会闪。所以离得远时少画几根、每根画粗一点，盖住的面积不变，也省力气
    q.onBeforeRender = (ren, sc, cam) => { const h = ren.getRenderTarget()?.height || ren.domElement.height, e = cam.projectionMatrix.elements; px.value.x = 2 / (e[5] * h); const d = Math.max(.5, v0.copy(mid).applyMatrix4(q.matrixWorld).distanceTo(tmpV.setFromMatrixPosition(cam.matrixWorld)) - (rad || 2)), k = clamp(w / (d * px.value.x * lod), least, 1), th = mine ? THIN.mine : THIN.fur; G.instanceCount = Math.round(n * k * th); px.value.y = 1 / Math.pow(rad ? th : k * th, .85); }; // rad 的那些，远近的粗细在着色器里算
    q.userData.fur = true; q.userData.twin = twin; return q;
  };
  return twin();
}
const tmpV = new T.Vector3();
// 蒙皮：每个点跟着哪几根骨头走、各占多少（最多四根）。bone(x,y,z) 返回 [骨头编号, 权重] 的列表
function skinAttr(P, n, bone) {
  const I = new Float32Array(n * 4), W = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const l = bone(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).filter(q => q[1] > .002).sort((a, b) => b[1] - a[1]).slice(0, 4), t = l.reduce((a, q) => a + q[1], 0) || 1; l.forEach(([b, w], j) => { I[i * 4 + j] = b; W[i * 4 + j] = w / t; }); }
  return [I, W];
}
// 小件（爪子、腮帮子）：一层压暗的皮 + 毛丝
function furred(geo, o) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .25 });
  m.onBeforeCompile = s => { if (o.lift) { s.uniforms.uLift = o.lift; s.uniforms.uLiC = LIFTC; } s.vertexShader = 'attribute float fur;varying float vF;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fur;'); s.fragmentShader = 'varying float vF;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vec3(.6,.54,.47)+.34*dot(vColor,vec3(.33)),smoothstep(.02,.2,vF));'); if (o.lift) s.fragmentShader = 'uniform float uLift;uniform vec3 uLiC;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb+=diffuseColor.rgb*uLift*uLiC*(.55+.45*normalize(normal).y);gl_FragColor.a=.5;'); /* 光着的脚趾和毛一起提亮，不然夜里粉脚趾是黑的 */ }; m.customProgramCacheKey = () => 'furred' + !!o.lift;
  const q = new T.Mesh(geo, m); q.castShadow = q.receiveShadow = true; g.add(q); const F = geo.attributes.fur; if (o.len && !geo.userData.cut) { geo.userData.cut = true; for (let i = 0; i < F.count; i++) F.setX(i, F.getX(i) * o.len); } /* 左右两只共用一份模型，只剪一次：剪两次，第二只就秃了 */ g.add(strands(geo, o)); return g;
}

// 圆角方块：真实家具没有刀锋一样的边
function rbox(w, h, d, r = .3, n = 3) {
  r = Math.min(r, w / 2, h / 2, d / 2); const s = 2 * n + 1, g = new T.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, N = g.attributes.normal, H = [w / 2 - r, h / 2 - r, d / 2 - r], v = new T.Vector3();
  const f = t => { const i = Math.round((t + .5) * s); return i <= n ? [-1, -Math.cos(i / n * Math.PI / 2)] : [1, Math.sin((i - n - 1) / n * Math.PI / 2)]; };
  for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)].map(f); v.set(a[0][1], a[1][1], a[2][1]); const nx = [N.getX(i), N.getY(i), N.getZ(i)], ax = nx.findIndex(t => Math.abs(t) > .5); const o = [0, 1, 2].filter(t => t !== ax), u = a[o[0]][1], w2 = a[o[1]][1]; const q = [0, 0, 0]; q[o[0]] = u; q[o[1]] = w2; const l = u * u + w2 * w2; q[ax] = nx[ax] * Math.sqrt(Math.max(0, 1 - Math.min(1, l))); v.set(...q).normalize(); p.setXYZ(i, a[0][0] * H[0] + v.x * r, a[1][0] * H[1] + v.y * r, a[2][0] * H[2] + v.z * r); N.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
