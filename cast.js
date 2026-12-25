/* 影子分两层算，手机才跟得上。
   原来每次刷新影子，都要把整间屋子五百多样东西重画一遍（夜里小夜灯朝六个方向各画一遍，一共四百多万个三角形），
   而且是隔几帧才来一次：平时那几帧很轻，轮到的那一帧突然重好几倍，转身时看着就是一顿一顿的。
   其实屋里绝大多数东西从来不动。所以：
   - 不动的只画一次，存成底图；之后每次先铺底图，再画会动的（仓鼠、主人、跑轮、拖过的家具、刚掉下来的吃的）。
   - 谁动、谁不动不用手工登记：每次刷新前比一下位置，变过一次就归到“会动的”，底图重画一次把它去掉。
   画出来和原来逐点相同，只是省掉重复劳动。换白天黑夜时灯的方向变了，底图自动重画。 */
const Cast = (() => {
  const T = THREE, lights = [], force = new Set(), ORG = new T.Vector2(); let ren, scene, moves = new WeakSet(), ents = new Map(), still = [], live = [], stamp = 0, rev = 0, idle = 0, ready = false;
  const vert = 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', head = '#include <packing>\nuniform sampler2D t;uniform vec2 nf;varying vec2 v;void main(){vec4 c=texelFetch(t,ivec2(gl_FragCoord.xy),0);float d=unpackRGBAToDepth(c);gl_FragColor=c;';
  const mat = tail => new T.ShaderMaterial({ uniforms: { t: { value: null }, nf: { value: new T.Vector2() } }, vertexShader: vert, fragmentShader: head + tail + '}' });
  // 底图除了颜色，还要把远近一起铺回去，会动的才知道自己被谁挡着。小夜灯存的是到灯的直线距离，要换算一下
  const flatM = mat('gl_FragDepth=clamp(d,0.,1.);'), ballM = mat('float n=nf.x,f=nf.y,z=mix(n,f,d)/sqrt(1.+dot(v,v));gl_FragDepth=d>.9999?1.:clamp(((f+n)/(f-n)-2.*f*n/((f-n)*z))*.5+.5,0.,1.);');
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const base = new T.Mesh(tri, new T.MeshBasicMaterial({ side: T.DoubleSide })); base.frustumCulled = false; base.visible = false; base.castShadow = true; base.customDepthMaterial = flatM; base.customDistanceMaterial = ballM; base.userData.cast = true;
  const ver = o => { const g = o.geometry, p = g.attributes.position; return (p.version || 0) + (g.index?.version || 0) + Math.min(g.drawRange.count, 1e6) + (o.isInstancedMesh ? o.instanceMatrix.version * 7 + (o.userData.flakes ? 0 : o.count * 13) : 0); };
  let odd = false;
  function look(o, f) {
    const fl = o.userData.flakes; if (!o.visible && !(fl && ents.has(o))) return; f = f || force.has(o) || o.userData.loose;
    if (o.castShadow && o.isMesh && o !== base) {
      if (f || moves.has(o) || o.isInstancedMesh && !fl && o.instanceMatrix.usage === T.DynamicDrawUsage) live.push(o);
      else {
        const m = o.matrixWorld.elements; let e = ents.get(o); const v = ver(o), g = o.geometry;
        if (!e) { ents.set(o, e = { m: Float32Array.from(m), v, g, on: false, s: stamp }); live.push(o); idle = 0; }
        else { let same = e.v === v && e.g === g; for (let i = 0; same && i < 16; i++) if (Math.abs(e.m[i] - m[i]) > 1e-4) same = false; e.s = stamp; if (!same) { moves.add(o); ents.delete(o); live.push(o); if (e.on) odd = true; } else if (e.on) still.push(o); else live.push(o); }
      }
    }
    const c = o.children; for (let i = 0; i < c.length; i++) look(c[i], f);
  }
  function scan() { // 刷新影子之前叫一次
    if (!ready) return; stamp++; still.length = live.length = 0; odd = false; look(scene, false);
    for (const [o, e] of ents) if (e.s !== stamp) { if (e.on) { odd = true; moves.add(o); } ents.delete(o); } // 收走了、藏起来了
    // 新来的先按“会动的”画，过几次都没动过，再并进底图
    let fresh = 0; for (const e of ents.values()) if (!e.on) fresh++; idle++;
    if (odd || fresh > 40 && idle > 1 || fresh > 8 && idle > 40) { rev++; still = []; for (const [o, e] of ents) { e.on = true; still.push(o); } live = live.filter(o => !ents.has(o)); }
  }
  // 刨花平时离镜头越远画得越少，影子的底图里要画全，不能跟着镜头变
  const whole1 = v => { for (const o of still) { const n = o.userData.flakes; if (!n) continue; if (v) { o.userData.keep = [o.visible, o.count]; o.visible = true; o.count = n; } else if (o.userData.keep) { [o.visible, o.count] = o.userData.keep; o.userData.keep = null; } } };
  const mode = m => { const a = m !== 'live', b = m !== 'still'; for (const o of still) o.castShadow = a; for (const o of live) o.castShadow = b; };
  function track(light) {
    const sh = light.shadow, up = sh.updateMatrices, V = sh.getViewportCount(), vps = [...Array(V)].map((_, i) => sh.getViewport(i)), L = { light, sh, rev: -1, key: '', tex: null, bake: false }; lights.push(L);
    sh.getViewportCount = () => { if (!ready) return V; const p = light.matrixWorld.elements, q = light.target?.matrixWorld.elements, key = [p[12], p[13], p[14], q?.[12], q?.[14], sh.camera.far, still.length].map(x => (x || 0).toFixed(2)).join(); L.bake = L.rev !== rev || L.key !== key || !L.tex; L.rev = rev; L.key = key; return L.bake ? V * 2 : V; };
    sh.getViewport = i => vps[i % V];
    sh.updateMatrices = (l, i = 0) => {
      up.call(sh, l, i % V); if (!ready) return; const M = light.isPointLight ? ballM : flatM;
      if (L.bake && i === 0) { base.visible = false; mode('still'); whole1(true); }
      if (L.bake && i === V) { // 不动的画完了：存一份，接着在上面画会动的
        const w = sh.map.width, h = sh.map.height; if (!L.tex) { L.tex = new T.DataTexture(null, w, h, T.RGBAFormat); L.tex.needsUpdate = true; } ren.copyFramebufferToTexture(ORG, L.tex); whole1(false); mode('live');
      }
      if (!L.bake && i === 0) { M.uniforms.t.value = L.tex; M.uniforms.nf.value.set(sh.camera.near, sh.camera.far); base.visible = true; mode('live'); }
    };
  }
  // 手电偶尔才用，照旧每次全画
  function whole(light) { const sh = light.shadow, up = sh.updateMatrices; sh.updateMatrices = (l, i) => { up.call(sh, l, i); if (ready) { base.visible = false; mode('all'); } }; }
  function done() { if (!ready) return; base.visible = false; mode('all'); }
  function reset() { moves = new WeakSet(); ents.clear(); rev++; idle = 0; }
  function start(r, s, roots) { if (!r.capabilities.isWebGL2) return; ren = r; scene = s; roots.forEach(o => force.add(o)); s.add(base); ready = true; }
  return { start, track, whole, scan, done, reset, get info() { return { still: still.length, live: live.length, rev, ready }; }, get live() { return live; }, set on(v) { ready = v; rev++; if (!v) { base.visible = false; } } };
})();
