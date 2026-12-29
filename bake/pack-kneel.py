"""把 Kimodo 生成的“跪下、站起来”打包进 tex/moves.json，给 body.js 的 kneelDown 用。只换 kneel、unkneel 两段，别的动作原样不动。

用法：python3 -I bake/pack-kneel.py <生成的.npz>（要有 numpy；没有的话用 Blender 自带的 python）
pack-moves.py 会把 moves.json 整个重写，所以跑完它要再跑一次这个。

动作来自 NVIDIA Kimodo（https://github.com/nv-tlabs/kimodo，模型 Kimodo-SOMA-RP-v1），官方在线版 https://nvidia-kimodo.hf.space ，
种子 3，两句提示词各 3 秒：
  A person standing in place squats down with their feet staying in place, then lowers both knees to the ground one after the other and kneels upright.
  A person kneeling on both knees tucks their toes under, rocks back onto their feet into a squat, and stands up straight in place.
为什么是这一版：她跪下时膝盖离笼子玻璃只有几厘米。一条腿在前的单膝跪更常见，但前面那个膝盖会伸进笼子里。

生成的人和她身材不一样，所以只存“走到几成”，落在哪由 body.js 按她的腿长算。每段 8 条线，都是从头到尾等距取样：
  0 胯的高低：1 站着，0 膝盖刚着地      1 胯在脚尖前后哪里：0 站着时，1 膝盖刚着地时
  2 骨盆前倾   3 胸口前倾（弧度，站着时算 0）   4 右脚、5 左脚的脚跟抬起几成
  6 身子朝左转多少（弧度）              7 膝盖着地以后，到最后的跪姿走了几成
"""
import json, os, sys
import numpy as np
HIP, CHEST, LLEG, LSHIN, LFOOT, LBALL, RFOOT, RBALL, N = 0, 3, 67, 68, 69, 70, 74, 75, 26 # SOMA 骨架 77 个关节里的编号

d = np.load(sys.argv[1], allow_pickle=False); P, M = d['posed_joints'].astype(float), d['global_rot_mats'].astype(float); assert P.shape[1:] == (77, 3), P.shape
P *= 72.9 / (np.linalg.norm(P[0, LLEG] - P[0, LSHIN]) + np.linalg.norm(P[0, LSHIN] - P[0, LFOOT])) # 换成她的腿长，厘米
def smooth(v, s): r = int(s * 4); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); return np.convolve(np.pad(v, r, 'edge'), k / k.sum(), 'valid')
turn = np.unwrap(np.arctan2(M[:, HIP, 0, 2], M[:, HIP, 2, 2])); yaw = smooth(turn, 8); fw = np.stack([np.sin(yaw), 0 * yaw, np.cos(yaw)], 1)
pitch = lambda j: np.arctan2(-M[:, j, 1, 2], np.hypot(M[:, j, 0, 2], M[:, j, 2, 2]))
def heel(a, b): v = P[:, b] - P[:, a]; r = np.arctan2(-v[:, 1], (v * fw).sum(1)); return r - r[:4].mean()
fz = lambda q: (q - q[0]) @ fw[0] # 往前走了多少

y = P[:, HIP, 1]; rel = fz(P[:, HIP]) - (fz(P[:, LBALL]) + fz(P[:, RBALL])) / 2; p0, p1 = pitch(HIP) - pitch(HIP)[:4].mean(), pitch(CHEST) - pitch(CHEST)[:4].mean(); fr, fl = heel(RFOOT, RBALL), heel(LFOOT, LBALL)
clip = lambda v: np.clip(v, 0, 1); soft = lambda v: clip(v) ** 2 * (3 - 2 * clip(v)); T = np.arange(len(y))
def pack(name, a, b, land): # a..b 帧；land：膝盖着地的那一帧
    down = name == 'kneel'; stand = a if down else b; before = T <= land if down else T >= land; up = max(fr[land], fl[land])
    c = [np.where(before, clip((y - y[land]) / (y[stand] - y[land])), 0), np.where(before, clip((rel - rel[stand]) / (rel[land] - rel[stand])), 1), p0, p1, np.where(before, clip(fr / up), 1), np.where(before, clip(fl / up), 1), turn - turn[stand],
         np.where(before, 0, clip((y - y[land]) / (y[b] - y[land]))) if down else 1 - soft((T - a) / (b - a) / .24)]
    if not down: c[1] = c[1] ** 1.5 # 生成的动作里膝盖离地后，重心还在脚尖前面待了半秒；她起身只有一秒，早一点挪回脚上才站得住
    t = np.linspace(a, b, N); v = [np.interp(t, T, smooth(x, 1.2)) for x in c]
    for i, e in ((0, 1), (1, 0), (4, 0), (5, 0), (7, 0)): q = v[i]; s, k = (q[0], q[-1]) if down else (q[-1], q[0]); v[i] = e + (q - s) * ((0 if i == 0 else 1) - e) / (k - s) # 平滑以后两头差一点点，拉回到正好 0 和 1，接上时才不会跳
    return dict(name=name, prog=1, land=round((land - a) / (b - a), 3), v=[[round(float(x), 3) + 0. for x in q] for q in v])
# 起身：生成的那段一开始就踮着脚尖，她是脚背放平的；所以往前多取 9 帧，用来收脚尖。这一小段身子怎么从最后的跪姿退回来（第 7 条线）是手排的
new = [pack('kneel', 6, 57, 42), pack('unkneel', 125, 171, 134)]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tex', 'moves.json'); old = open(OUT).read(); keep = [c for c in json.loads(old) if c['name'] not in ('kneel', 'unkneel')]
s = json.dumps(keep + new, separators=(',', ':')); open(OUT, 'w').write(s); print('OK', OUT, len(old), '->', len(s)); print(*[f"{c['name']} land {c['land']}\n" + '\n'.join(str(v) for v in c['v']) for c in new], sep='\n')
