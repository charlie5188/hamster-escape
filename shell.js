/* 扭蛋壳：夜里在外面被照到，她啪地把你扣进一只扭蛋壳里（game.js 的 own.st === 'shell'）。这里只管壳子长什么样、怎么晃、怎么弹开。
   - 笑点是“咔哒”之前那三下晃，谁都看得懂。但只借节奏，不借长相：上半透明、下半奶黄、一圈薄荷边、顶上三个气孔，没有按钮，也不红白。
   - 仓鼠和壳一起晃：晃的角度从 roll 拿，仓鼠那边也用同一个（game.js 的 rocked），不然会从壳里穿出来。
   - 不是跑球：真的跑球对仓鼠不好，所以它只在被抓时出现几秒，不能滚着玩。 */
const Shell = (() => {
  const T = THREE, R = 7.4, root = new T.Group(), top = new T.Group(), bot = new T.Group(), v = [new T.Vector3(), new T.Vector3()], w = [new T.Vector3(), new T.Vector3()]; root.add(top, bot); root.visible = false; let fly = 0, a = 0, va = 0, floor = 0;
  const std = (c, o) => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .28, ...o }), half = (r, up) => new T.SphereGeometry(r, 48, 20, 0, Math.PI * 2, up ? 0 : Math.PI / 2, Math.PI / 2);
  const clear = std('#dff3ff', { transparent: true, opacity: .17, roughness: .06, depthWrite: false }), inner = std('#dff3ff', { transparent: true, opacity: .1, side: T.BackSide, depthWrite: false }), milk = std('#f3cf72', { roughness: .34 }), milkIn = std('#e3b957', { roughness: .5, side: T.BackSide }), mint = std('#9fd6bf', { roughness: .36 }), hole = std('#46525c', { transparent: true, opacity: .55 }), shine = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false });
  clear.onBeforeCompile = inner.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=mix(.05,.62,pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2));'); }; // 越到边上越白，圆的轮廓才看得出来
  const put = (p, g, m, y = 0, o = 0) => { const q = new T.Mesh(g, m); q.position.y = y; q.renderOrder = o; q.castShadow = m === milk || m === mint; p.add(q); return q; };
  put(top, half(R, true), inner, 0, 3); put(top, half(R, true), clear, 0, 5); put(top, new T.TorusGeometry(R + .06, .34, 12, 64).rotateX(Math.PI / 2), mint, .3);
  put(bot, half(R, false), milk); put(bot, half(R - .25, false), milkIn); put(bot, new T.TorusGeometry(R + .02, .26, 12, 64).rotateX(Math.PI / 2), milk, -.26);
  for (let i = 0; i < 3; i++) { const h = put(top, new T.CircleGeometry(.34, 18), hole, 0, 6), u = .24, b = i * Math.PI * 2 / 3; h.position.set(Math.sin(b) * Math.sin(u), Math.cos(u), Math.cos(b) * Math.sin(u)).multiplyScalar(R + .03); h.lookAt(h.position.clone().multiplyScalar(2)); }
  for (const [p0, p1, t0, t1] of [[.62, .15, .62, 1.16], [.64, .12, 1.24, 1.34]]) put(top, new T.SphereGeometry(R + .05, 8, 16, p0, p1, t0, t1 - t0), shine, 0, 7); // 高光：没有它，透明壳在黑屋子里就看不见
  const api = { R, get on() { return root.visible && !fly; }, get roll() { return a; }, root,
    // 扣上：k 0–1，两半从上下合拢。ry：正面朝哪（晃的时候左右晃，绕着这个方向转）
    set(x, y, z, ry, k) { if (!root.visible) a = va = 0; root.visible = true; fly = 0; floor = y; root.position.set(x - Math.cos(ry) * a * R, y + R, z + Math.sin(ry) * a * R); root.rotation.set(0, ry, 0); root.rotateZ(a); top.position.set(0, (1 - k) * 34, 0); bot.position.set(0, -(1 - k) * 1.5, (1 - k) * -17); for (const h of [top, bot]) { h.rotation.set(0, 0, 0); h.scale.setScalar(1); } top.rotation.x = (1 - k) * -.5; bot.visible = k > .12; },
    kick(p) { va += p; },
    pop(ry) { fly = .001; v[0].set(-Math.sin(ry) * 16, 62, -Math.cos(ry) * 16); v[1].set(Math.sin(ry + 1.4) * 34, 20, Math.cos(ry + 1.4) * 34); w[0].set(7, 2, 5); w[1].set(-3, 4, 6); root.position.y += .01; },
    hide() { root.visible = false; fly = 0; a = va = 0; },
    tick(dt) { if (!root.visible) return; if (!fly) { va += (-a * 95 - va * 5.2) * dt; a = Math.max(-.62, Math.min(.62, a + va * dt)); return; }
      fly += dt; [top, bot].forEach((h, i) => { v[i].y -= 150 * dt; h.position.addScaledVector(v[i], dt); h.rotation.x += w[i].x * dt; h.rotation.z += w[i].z * dt; const y0 = -R + 2.2; if (h.position.y < y0) { h.position.y = y0; if (v[i].y < -14) v[i].y *= -.42; else v[i].y = 0; v[i].x *= .6; v[i].z *= .6; w[i].multiplyScalar(.5); } h.scale.setScalar(Math.max(.001, Math.min(1, (3.6 - fly) * 2.5))); }); if (fly > 3.6) api.hide(); } };
  return api;
})();
