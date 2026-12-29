"""把 NVIDIA SimReady Assets（CC BY 4.0）的核桃、玻璃珠、奶酪、草莓加进 tex/props.dat，给 props.js 用。

用法：blender -b --factory-startup --python bake/pack-simready.py -- <下载目录>
下载目录里每个模型一个文件夹，照 https://huggingface.co/datasets/nvidia/simready-assets 原样放（simready_usd/ 那一层要在）。
在 pack-props.py 之后跑：那个会整份重写 props.dat，这个只往里加，重跑也不会重复。

改过的地方（许可要求写明）：缩放、减面、贴图缩小并存成 JPEG、法线图的绿色通道翻过来（原来是 DirectX 的方向）。
奶酪和草莓只要外形，不要贴图：颜色按游戏自己的配色涂在顶点上，材质用 room.js 的 foodM / berryM，这样夜里和别的吃的一样看得清。
"""
import bmesh, bpy, glob, json, os, struct, sys, tempfile
import numpy as np

SRC = os.path.abspath(sys.argv[sys.argv.index('--') + 1]); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex', 'props.dat')
old = open(OUT, 'rb').read(); n = struct.unpack('<I', old[:4])[0]; was = json.loads(old[4:4 + n]); at = 4 + n
blob, head = bytearray(), {'parts': {}, 'imgs': {}}


def put(b):
    while len(blob) % 4:
        blob.append(0)
    blob.extend(b)
    return [len(blob) - len(b), len(b)]


keep = lambda q: put(old[at + q[0]:at + q[0] + q[1]]); MINE = ('walnut', 'marble', 'cheese', 'berry')
for k, p in was['parts'].items():
    if k not in MINE:
        head['parts'][k] = {**p, **{f: keep(p[f]) for f in ('p', 'u', 'nn', 'i', 'c') if f in p}}
for k, q in was['imgs'].items():
    if k.split('_')[0] not in MINE:
        head['imgs'][k] = keep(q)


up = lambda a: a[:, [0, 2, 1]] * [1, 1, -1]  # Blender 是 z 朝上，游戏是 y 朝上


def load(name):
    """导入一个模型，按材质拆成 [(材质名, 物体)]：混着材质减面会把接缝撕烂"""
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.usd_import(filepath=glob.glob(os.path.join(SRC, name, 'simready_usd', 'sm_*.usd*'))[0])
    out = []
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH' and len(o.data.polygons)]:
        for k in sorted({p.material_index for p in o.data.polygons}):
            q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); b = bmesh.new(); b.from_mesh(q.data)
            bmesh.ops.delete(b, geom=[f for f in b.faces if f.material_index != k], context='FACES'); b.to_mesh(q.data); b.free(); out.append((o.data.materials[k].name, q))
    bpy.context.view_layer.update(); return out


def grab(o, tris=0):
    """每个角的 位置、法线、uv，加上三角形。tris：最多留多少个三角形"""
    o.data.calc_loop_triangles(); n = len(o.data.loop_triangles)
    if tris and n > tris:
        o.modifiers.new('d', 'DECIMATE').ratio = tris / n
    m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m.calc_loop_triangles(); L = len(m.loops)
    get = lambda c, f, k, t='f4', w=1: (lambda a: (c.foreach_get(f, a), a.reshape(-1, w) if w > 1 else a)[1])(np.empty(k * w, t))
    v = get(m.loops, 'vertex_index', L, 'i4'); W = np.array(o.matrix_world)[:3, :3]; P = (get(m.vertices, 'co', len(m.vertices), w=3) @ W.T + np.array(o.matrix_world)[:3, 3])[v]; N = get(m.corner_normals, 'vector', L, w=3) @ np.linalg.inv(W); N /= np.linalg.norm(N, axis=1, keepdims=True)
    U = get(m.uv_layers[0].data, 'uv', L, w=2); return up(P), up(N), np.c_[U[:, 0], 1 - U[:, 1]], get(m.loop_triangles, 'loops', len(m.loop_triangles), 'i4', 3).ravel()


def put_part(key, P, N, I, U=None, C=None):
    """U：uv；C：顶点颜色（sRGB，0–1）"""
    V, inv = np.unique(np.round(np.c_[P, N, U if U is not None else C], 4), axis=0, return_inverse=True); I = inv.reshape(-1)[I]; P, N, X = V[:, :3], V[:, 3:6], V[:, 6:]
    lo, sz = P.min(0), np.ptp(P, 0); q = lambda v, l, s: np.round((v - l) / s * 65535).astype('<u2').tobytes(); assert len(P) < 65536
    h = dict(n=len(P), lo=lo.tolist(), sz=sz.tolist(), p=put(q(P, lo, sz)), nn=put(np.round(np.clip(N, -1, 1) * 127).astype('i1').tobytes()), i=put(I.astype('<u2').tobytes()))
    if U is not None:
        ul, us = X.min(0), np.ptp(X, 0); h.update(ul=ul.tolist(), us=us.tolist(), u=put(q(X, ul, us)))
    else:
        h['c'] = put(np.round(np.clip(X, 0, 1) * 255).astype('u1').tobytes())
    head['parts'][key] = h


def part(key, name, size):
    """size：最长的一边多少厘米"""
    P, N, U, I = grab(load(name)[0][1]); put_part(key, P * size / np.ptp(P, 0).max(), N, I, U=U)


rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); blend = lambda a, b, t: rgb(a) + (rgb(b) - rgb(a)) * np.clip(t, 0, 1)[:, None]


def center(P, size):
    lo, hi = P.min(0), P.max(0); return (P - (lo + hi) / 2) * size / (hi - lo).max()


def img(key, name, file, size, flip=False):
    im = bpy.data.images.load(os.path.join(SRC, name, 'simready_usd', 'Textures', file + '.png')); im.scale(size, size)
    if flip:
        a = np.empty(size * size * 4, 'f4'); im.pixels.foreach_get(a); a[1::4] = 1 - a[1::4]; im.pixels.foreach_set(a)
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, 'a.jpg'); im.file_format = 'JPEG'; im.save(filepath=f, quality=84); head['imgs'][key] = put(open(f, 'rb').read())


# 屋里吃的都比真的大一圈（花生 4 厘米），核桃也照这个比例放大，不然看着比花生还小
A = 'grocery_walnut_dried_a01'; part('walnut', A, 5.4)
for k, f, flip in (('d', 'alb', False), ('n', 'nor', True), ('a', 'orm', False)):
    img('walnut_' + k, A, 't_wallnut_dried_a01_' + f, 512, flip)
A = 'toy_marble_a03'; part('marble', A, 2.6); img('marble_d', A, 't_toy_marble_a03_alb', 512)

# 奶酪：洞里（贴图上的阴影，orm 的红色通道）用深一点的黄，和原来那块同一套颜色
A = 'food_produce_cheese_a01'; P, N, U, I = grab(load(A)[0][1], 3000)
im = bpy.data.images.load(os.path.join(SRC, A, 'simready_usd', 'Textures', 't_cheese_yellow_a01_orm.png')); im.scale(256, 256); a = np.empty(256 * 256 * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(256, 256, 4)
ao = a[((1 - U[:, 1]) % 1 * 255).astype(int), (U[:, 0] % 1 * 255).astype(int), 0]; put_part('cheese', center(P, 4.4), N, I, C=blend('#d99a2c', '#f2bd45', (ao - .55) * 2.6))
# 草莓：原来是横躺着的，转成蒂朝上。籽由 berryM 画
Ps, Ns, Is, Cs, n = [], [], [], [], 0
for mat, o in load('food_produce_strawberry_a01'):
    leaf = 'leaf' in mat; P, N, U, I = grab(o, 900 if leaf else 1400); Ps.append(P); Ns.append(N); Is.append(I + n); Cs.append(leaf); n += len(P)
turn = lambda a: a[:, [1, 0, 2]] * [-1, 1, 1]; k = [len(p) for p in Ps]; P = center(turn(np.concatenate(Ps)), 2.6)
C = np.where(np.repeat(Cs, k)[:, None], rgb('#5f8f4c'), blend('#b3262f', '#c4323c', P[:, 1] + .6)); put_part('berry', P, turn(np.concatenate(Ns)), np.concatenate(Is), C=C)

h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
open(OUT, 'wb').write(struct.pack('<I', len(h)) + h + blob)
print('props.dat', len(old), '->', 4 + len(h) + len(blob), {k: (head['parts'][k]['n'], head['parts'][k]['i'][1] // 6) for k in MINE})
