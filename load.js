/* 开场加载。
   第一次打开最慢的不是下载，是显卡要把一百七十多段着色程序现编一遍。以前是画到哪样东西才编哪样，一段编完才轮到下一段，
   画面从头冻到尾：M4 Pro 上约 40 秒，按钮上一直是同一句话，分不清是在加载还是死机了。现在：
   1. 每装好一批就让页面喘口气。进度画在「住进笼子」那颗按钮里，不另加界面。
      进度条是交给浏览器自己走的动画（只改 transform），所以搭模型那一两秒里脚本再忙，条也在往前。
   2. 先「空跑」一遍（prep）：照常把整间屋子画一次，但不真的落笔，只为了知道要用到哪些程序，一口气全交给显卡，让它同时编。
      编的时候页面不冻，花色可以先挑起来，进度也是真的——编好几段就走几段。
   3. 编齐了再真画（见 game.js 的 boot）。
   木纹、光照图也不等脚本跑完才开始下，一进页面就一起下（index.html 里的 preload）。 */
const Load = (() => {
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch'); // 早点判断，不然手机上会先闪几秒键盘说明
  document.getElementById('lang').onchange = e => Lang.set(e.target.value); // 加载时就能换语言
  const $ = id => document.getElementById(id), bar = () => document.querySelector('#play .fill'); let at = 0;
  // 走到 to（0 到 1），大约要 sec 秒。提前到了，下一段会从当时的位置接着走，不会往回跳
  function go(to, sec = .3) { const b = bar(); if (!b || to < at) return; b.style.transform = getComputedStyle(b).transform; b.offsetWidth; at = to; b.style.transition = `transform ${sec}s cubic-bezier(.2,.6,.4,1)`; b.style.transform = `scaleX(${to})`; }
  function say(t) { const s = document.querySelector('#play span'); if (s) { s.dataset.t = t; s.textContent = tr(t); } }
  // 让页面画一帧。标签页在后台、窗口被挡住时没有「下一帧」，定时器也会被拖慢到一秒一次，所以自己发消息数着：最多等 60 毫秒
  const next = () => new Promise(r => { const c = new MessageChannel(), t = performance.now(); let ok = document.hidden; requestAnimationFrame(() => ok = true); c.port1.onmessage = () => { if (ok || performance.now() - t > 60) { c.port1.close(); r(); } else c.port2.postMessage(0); }; c.port2.postMessage(0); });
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('没取到 ' + src)); document.body.append(s); });
  const COST = { 'hamster.js': 5, 'vrm.js': 2 /* 等她的模型下完，1.6 MB */, 'props.js': 1, 'world.js': 19, 'room.js': 4, 'game.js': 3 }; // 哪些脚本一装上就要搭模型，各占多少
  let last = 0; // 上一段实际用了多久，用来估这台机器有多快
  async function run(list) {
    const sum = list.reduce((a, f) => a + (COST[f] || .5), 0); let n = 0, slow = 1;
    try { for (const f of list) { const c = COST[f] || .5; n += c; go(n / sum * .36, c * .11 * slow); await next(); const t = performance.now(); await script(f); if (f === 'vrm.js') await VRM.ready; if (f === 'props.js') await Props.ready; if (f === 'motion.js') await Motion.ready; last = performance.now() - t; if (f === 'hamster.js') slow = Math.min(8, Math.max(1, last / 470)); } }
    catch (e) { fail(e); }
  }
  function fail(e) { console.error(e); say('没加载出来，点这里重试'); go(1); const b = $('play'); b.disabled = false; b.onclick = () => location.reload(); }

  /* 空跑。draw 是「画一遍」的函数，会跑到真画时要走的每一条路，但这时：
     - 画、换程序这两类命令不发给显卡；
     - 也不去问程序里有哪些变量——一问，浏览器就得停下来等这一段编完。
     跑完把 three 记下的「这样东西用哪段程序」清掉，程序本身留着，真画时直接拿来用。 */
  async function prep(ren, draw, tick) {
    const gl = ren.getContext(), par = gl.getExtension('KHR_parallel_shader_compile'), ps = ren.info.programs, get = ren.properties.get, mats = new Set(), own = new Map(), off = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'useProgram', 'copyTexSubImage2D'], none = { seq: [], map: {}, setValue() { }, setOptional() { } }, chk = ren.debug.checkShaderErrors;
    if (!ren.resetState || !ps || !get) return;
    ren.debug.checkShaderErrors = false; for (const k of off) gl[k] = () => { }; ps.push = function (p) { own.set(p, [p.getUniforms, p.getAttributes]); p.getUniforms = () => none; p.getAttributes = () => ({}); return Array.prototype.push.call(this, p); }; ren.properties.get = function (o) { if (o.isMaterial) mats.add(o); return get.call(this, o); };
    try { for (const f of draw) { f(); await next(); } }
    finally {
      for (const k of off) delete gl[k]; delete ps.push; ren.properties.get = get;
      for (const p of ps) { p.usedTimes++; if (own.has(p)) [p.getUniforms, p.getAttributes] = own.get(p); p.id += 1e6; /* three 按编号记着每样东西的顶点怎么接到程序上，空跑时接的是空的，换个编号就会重接 */ } mats.forEach(m => m.dispose()); ren.resetState();
    }
    const all = [...ps], t0 = performance.now(); let left = all.slice();
    while (left.length && performance.now() - t0 < 9e4) {
      if (par) { left = left.filter(p => !gl.getProgramParameter(p.program, par.COMPLETION_STATUS_KHR)); if (left.length) await next(); }
      else { const t = performance.now(); while (left.length && performance.now() - t < 40) gl.getProgramParameter(left.shift().program, gl.LINK_STATUS); await next(); }
      tick(1 - left.length / all.length);
    }
    if (chk && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) for (const p of all) if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) console.error('着色程序没编过', p.name, gl.getProgramInfoLog(p.program));
    ren.debug.checkShaderErrors = chk; return () => { for (const p of all) p.usedTimes--; };
  }
  // 等显卡把手上的活干完。画的命令只是排进队里，脚本先走了；不等的话，后面哪一句要显卡回话，页面就冻在哪一句
  async function drain(ren) { const gl = ren.getContext(), t = performance.now(); if (!gl.fenceSync) return 0; const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t < 2e4) await next(); gl.deleteSync(s); return performance.now() - t; }
  return { go, say, next, run, prep, fail, drain, get slow() { return last; } };
})();
