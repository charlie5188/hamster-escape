"""把 Kimodo 生成的走法打包进 tex/moves.json：困倦地拖着脚走（drowsy）、蹑手蹑脚地走（tiptoe）。只换这两段，别的动作原样不动。

用法：python3 -I bake/pack-walk.py <站着的.npz> 名字=<走路的.npz> ...（要有 numpy；没有的话用 Blender 自带的 python）
pack-moves.py 会把 moves.json 整个重写，所以跑完它要再跑一次这个。格式和 pack-moves.py 的 walk 完全一样，body.js 用同一套走路代码播。

动作来自 NVIDIA Kimodo（https://github.com/nv-tlabs/kimodo，模型 Kimodo-SOMA-RP-v1），官方在线版 https://nvidia-kimodo.hf.space ，都是种子 2、6 秒：
  drowsy  An exhausted person trudges forward in a straight line, barely lifting their feet, arms hanging limp.
  tiptoe  A person sneaks forward on tiptoe in a straight line, taking slow, careful, quiet steps.
为什么是这两版：drowsy 写“sleepy”生成的和平常走路几乎看不出区别，写“exhausted”才会弯着膝盖、拖着后脚。tiptoe 有几版猫着腰、举着手，像做贼，这一版只是小心。

存的是“比自然站着时变了多少”，所以要一段同一个人站着的动作当零点（跪下那段的开头几帧就行）。
每一步都和它的左右镜像平均：生成的人两条腿不完全一样，不平均的话走起来会一瘸一拐，也会慢慢拐弯。
"""
import json, os, sys
import numpy as np
HIP, CHEST, HEAD = 0, 3, 6; LEG = {'r': (72, 73, 74, 75), 'l': (67, 68, 69, 70)}; ARM = {'l': (12, 13, 14), 'r': (40, 41, 42)}; N = 32 # SOMA 骨架 77 个关节里的编号：大腿 小腿 脚腕 前脚掌；上臂 小臂 手

def m2q(M):
    o = []
    for m in np.asarray(M, float):
        K = np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m[0,0]+m[1,1]+m[2,2]]]) / 3
        q = np.linalg.eigh(K)[1][:, 3]; o.append(q if q[3] >= 0 else -q)
    return np.array(o)
def cont(Q):
    Q = Q.copy()
    for i in range(1, len(Q)):
        if Q[i] @ Q[i-1] < 0: Q[i] *= -1
    return Q
U = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
def smooth(v, s): r = int(s * 4); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); p = np.concatenate([2*v[0]-v[r:0:-1], v, 2*v[-1]-v[-2:-r-2:-1]]); return np.stack([np.convolve(p[:, i], k, 'valid') for i in range(v.shape[1])], 1)
def ry(a): c, s = np.cos(a), np.sin(a); z = np.zeros_like(c); return np.stack([np.stack([c, z, s], -1), np.stack([z, z + 1, z], -1), np.stack([-s, z, c], -1)], -2)
def pose(d, still=False): # 减掉走到哪、朝哪，只剩姿势
    P, M = d['posed_joints'].astype(float) * 100, d['global_rot_mats'].astype(float); assert P.shape[1:] == (77, 3), P.shape
    h, k, a, _ = LEG['l']; P *= 72.9 / (np.linalg.norm(P[0, h] - P[0, k]) + np.linalg.norm(P[0, k] - P[0, a])) # 换成她的腿长，厘米
    if still: P, M = P[:4], M[:4]
    yaw = np.unwrap(np.arctan2(M[:, HIP, 0, 2], M[:, HIP, 2, 2])); path = P[:, HIP][:, [0, 2]]
    if still: yaw, path = np.full(4, yaw.mean()), np.tile(path.mean(0), (4, 1))
    else: v = np.gradient(smooth(path, 14), axis=0); yaw = np.unwrap(np.arctan2(v[:, 0], v[:, 1])); path = smooth(path, 11) # 朝向按走的方向算，胯左右拧的那一点留在姿势里
    R = ry(-yaw); o = np.stack([path[:, 0], 0 * yaw, path[:, 1]], 1)[:, None]; return np.einsum('tij,tkj->tki', R, P - o), np.einsum('tij,tkjl->tkil', R, M), path
def chan(P, M, P0, M0):
    q = lambda j: cont(m2q(np.einsum('tij,kj->tik', M[:, j], M0[j]))); u = lambda a, b: U(P[:, b] - P[:, a]); c = {'hip': P[:, HIP] - P0[HIP], 'qh': q(HIP), 'qc': q(CHEST), 'qn': q(HEAD)}
    for s in 'lr': c['f' + s] = P[:, LEG[s][2]] - P0[LEG[s][2]]; c['q' + s] = q(LEG[s][2]); c['b' + s] = P[:, LEG[s][3]]; a, b, h = ARM[s]; c['u' + s], c['g' + s] = u(a, b), u(b, h)
    return c
def mirror(c): return {(k if k[1] not in 'lr' or k in ('hip',) else k[0] + 'rl'['lr'.index(k[1])]): v * ([1, -1, -1, 1] if k[0] == 'q' else [-1, 1, 1]) for k, v in c.items()}
def circ(v, s): k = np.exp(-.5 * (np.arange(-N//2, N//2) / s) ** 2); k = np.fft.fft(np.roll(k / k.sum(), -N//2)); return np.stack([np.real(np.fft.ifft(np.fft.fft(v[:, i]) * k)) for i in range(v.shape[1])], 1)
def mul(a, b): ax, ay, az, aw = np.moveaxis(np.asarray(a), -1, 0); bx, by, bz, bw = np.moveaxis(np.asarray(b), -1, 0); return np.stack([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz], -1)

def gait(name, f, st):
    P0, M0, _ = pose(st, True); P0, M0 = P0.mean(0), M0[0]; P, M, path = pose(np.load(f, allow_pickle=False)); c = chan(P, M, P0, M0); T = len(P)
    z = smooth(c['fl'] - c['fr'], 2)[:, 2]; pk = [i for i in range(12, T - 12) if z[i] == z[max(0, i-10):i+11].max() and z[i] > 4]; acc, seg = [], []; assert len(pk) > 2, (f, pk)
    for a, b in zip(pk, pk[1:]):
        t = np.linspace(a, b, N + 1)[:-1]; i = np.floor(t).astype(int); w = (t - i)[:, None]; s = {k: v[i] * (1 - w) + v[np.minimum(i + 1, T - 1)] * w for k, v in c.items()}
        acc += [s, {k: np.roll(v, N // 2, 0) for k, v in mirror(s).items()}]; seg.append(np.linalg.norm(path[b] - path[a]))
    W = {k: circ(np.mean([x[k] * (np.sign((x[k] * acc[0][k]).sum(1, keepdims=True)) if k[0] == 'q' else 1) for x in acc], 0), .7) for k in acc[0]}; W = {k: U(v) if k[0] in 'qug' else v for k, v in W.items()}
    m = U(W['qn'].mean(0)); W['qn'] = mul(W['qn'], m * [-1, -1, -1, 1]) # 头只留走路时的点动，朝哪看由游戏定
    # 前脚掌踩住地面的那一段，和踩住时地面往后走多快
    v = (np.roll(W['bl'], -1, 0) - np.roll(W['bl'], 1, 0)) / 2 * N; L = np.mean(seg); on = np.hypot(v[:, 2] + L, v[:, 1]) < .3 * L; i = np.flatnonzero(on & ~np.roll(on, 1)); runs = [(a, next(k for k in range(1, N + 1) if not on[(a + k) % N])) for a in i]; a, n = max(runs, key=lambda r: r[1]); mid = [(a + k) % N for k in range(2, n - 2)]
    stride = -v[mid, 2].mean(); dn = lambda p: round(p / N % 1, 3); out = lambda k: [round(float(x), 4 if k[0] in 'qug' else 2) + 0. for x in np.concatenate([cont(W[k]) if k[0] == 'q' else W[k], W[k][:1] * (np.sign(cont(W[k])[-1] @ W[k][0]) if k[0] == 'q' else 1)]).ravel()]
    MAP = {'hip': 'hip.position', 'qh': 'hip.quaternion', 'qc': 'che.quaternion', 'qn': 'nod.quaternion', 'fr': 'f0.position', 'qr': 'f0.quaternion', 'fl': 'f1.position', 'ql': 'f1.quaternion', 'ur': 'u0.position', 'gr': 'g0.position', 'ul': 'u1.position', 'gl': 'g1.position'}
    info = dict(步=len(seg), 每步秒=round(np.mean(np.diff(pk)) / 30, 2), 步幅=round(L, 1), 踩地步幅=round(stride, 1), 速度=round(L / (np.mean(np.diff(pk)) / 30)), 踩地=round(n / N, 2), 胯=[round(x, 1) for x in (W['hip'][:, 1].min(), W['hip'][:, 1].max())], 胸前倾=round(float(np.degrees(np.arctan2(2 * (W['qc'][:, 3] * W['qc'][:, 0]).mean(), 1))), 1), 脚腕最高=round(W['fl'][:, 1].max(), 1), 脚腕最低=round(W['fl'][:, 1].min(), 1), 每步差=round(float(np.std(seg)), 1))
    return dict(name=name, dur=round(float(np.mean(np.diff(pk)) / 30), 4), loop=1, stride=round(float(stride), 1), down=[[dn(a + N / 2), dn(a + n - 1 + N / 2)], [dn(a), dn(a + n - 1)]], tracks={MAP[k]: out(k) for k in MAP}), info

if __name__ == '__main__':
    st = np.load(sys.argv[1], allow_pickle=False); dry = '--dry' in sys.argv; new = []
    for a in sys.argv[2:]:
        if '=' not in a: continue
        n, f = a.split('=', 1); g, info = gait(n, f, st); print(n, os.path.basename(f), info, g['down']); new.append(g)
    if not dry:
        OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tex', 'moves.json'); old = [c for c in json.load(open(OUT)) if c['name'] not in [g['name'] for g in new]]; json.dump(old + new, open(OUT, 'w'), separators=(',', ':')); print('OK', os.path.getsize(OUT))
