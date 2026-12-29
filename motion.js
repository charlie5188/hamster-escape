/* 真人动作：走路、站着等、蹲下起身、弯腰拿东西，都来自真人动作捕捉（CMU mocap，mocap.cs.cmu.edu，可免费用于商业产品，不能单独转卖数据）。
   录像里的人和她身材不一样，所以不直接拧骨头：只取“比自然站着时变了多少”，交给 body.js 去够。骨头长度、关节限度还是那边管。
   两种用法：
     1. 一直循环的（walk、idle）：交给 AnimationMixer 播，换动作时用 crossFade 淡过去。
     2. 有头有尾的（sit、rise、pick、lift）：游戏已经定好了进度，这里只说“进度走到一半时，哪儿先动、哪儿后动”。
   跪下、站起来（kneel、unkneel）录像里没有，是 NVIDIA Kimodo 按文字生成的，打包方法见 bake/pack-kneel.py。
   加新动作：在 bake/pack-moves.py 里加一段，这里用 play('名字') 或 part('名字', 进度) 就行。 */
const Motion = (() => {
  const FADE = .25, NODES = ['hip', 'che', 'nod', 'f0', 'f1', 'u0', 'u1', 'g0', 'g1']; let data = null;
  const load = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); data = await r.json(); };
  // 循环动作 → three.js 的 AnimationClip。几个节点是假的骨架，只拿来存数：hip 胯，che 胸口，nod 头，f 脚腕，u 上臂朝哪，g 小臂朝哪；0 右 1 左
  const clip = c => new T.AnimationClip(c.name, c.dur, Object.entries(c.tracks).map(([n, v]) => { const q = /quaternion/.test(n), w = q ? 4 : 3, k = v.length / w; return new (q ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack)(n, Array.from({ length: k }, (_, i) => i / (k - 1) * c.dur), v); }));
  function make() {
    const rig = new T.Object3D(), o = {}; NODES.forEach(n => { const b = o[n] = new T.Object3D(); b.name = n; rig.add(b); });
    const mixer = new T.AnimationMixer(rig), act = {}, info = {}; data.filter(c => c.loop).forEach(c => { info[c.name] = c; const a = act[c.name] = mixer.clipAction(clip(c)); a.play(); a.setEffectiveWeight(c.name === 'idle' ? 1 : 0); }); let cur = 'idle';
    const m = {
      o, info, get cur() { return cur; }, weight: n => act[n].getEffectiveWeight(),
      phase: n => act[n].time / info[n].dur,
      // 换动作。at：从第几成开始播；cut：换镜头时直接换，不淡
      play(n, at, cut) { if (at != null) act[n].time = at * info[n].dur; if (n === cur && !cut) return; const a = act[cur], b = act[n]; Object.values(act).forEach(q => { if (q !== a && q !== b || cut) { q.stopFading(); q.setEffectiveWeight(0); } }); cur = n; b.enabled = true; if (cut) { b.setEffectiveWeight(1); return; } a.stopFading(); b.stopFading(); b.setEffectiveWeight(1); a.crossFadeTo(b, FADE, false); },
      speed: (n, k) => { act[n].timeScale = k; },
      tick: dt => mixer.update(dt)
    };
    return m;
  }
  // 有头有尾的动作：u 是时间走了几成，给出高低、前后、骨盆、胸口各走了几成（起点 0，终点 1），lean 是中途比终点多弯的那一截（弧度）
  const memo = {}, at = (v, u) => { const x = clamp(u, 0, 1) * (v.length - 1), i = Math.min(v.length - 2, x | 0); return lerp(v[i], v[i + 1], x - i); };
  function part(name, u) { const p = memo[name] ||= data.find(c => c.name === name).v, [y, z, a, b] = p, e = v => at(v, u) / v[v.length - 1]; return { y: e(y), z: e(z), p0: at(a, u) - a[a.length - 1] * e(y), p1: at(b, u) - b[b.length - 1] * e(y), k0: e(a), k1: e(b) }; }
  // 直接读第 i 条线（kneel、unkneel 有 8 条，各是什么见 bake/pack-kneel.py）。两个取样之间走曲线：身子整个跟着它动，走折线会一顿一顿的
  const curve = (name, i, u) => { const v = (memo[name] ||= data.find(c => c.name === name).v)[i], n = v.length - 1, x = clamp(u, 0, 1) * n, j = Math.min(n - 1, x | 0), f = x - j, a = v[j], b = v[j + 1], p = v[Math.max(0, j - 1)], q = v[Math.min(n, j + 2)]; return a + f * .5 * (b - p + f * (2 * p - 5 * a + 4 * b - q + f * (3 * (a - b) + q - p))); };
  const land = name => data.find(c => c.name === name).land; // 膝盖着地（起身是离地）在第几成
  const api = { make, part, curve, land }; api.ready = load('tex/moves.json'); return api;
})();
