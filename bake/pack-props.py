"""把 Poly Haven 的模型（CC0）打包成 tex/props.dat，给 props.js 用。

用法：python3 bake/pack-props.py <下载目录>
下载目录里每个模型一个文件夹，放它的 1k glTF（xxx.gltf、xxx.bin、textures/）。需要 Pillow 和 numpy。

文件：4 字节头长 + JSON + 数据。坐标换成厘米、压成 16 位整数，法线 8 位，贴图缩小后存成 JPEG。
"""
import io, json, os, struct, sys, site
sys.path.append(site.getusersitepackages())
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex', 'props.dat')
blob, head = bytearray(), {'parts': {}, 'imgs': {}}


def put(b):
    while len(blob) % 4:
        blob.append(0)
    blob.extend(b)
    return [len(blob) - len(b), len(b)]


class Model:
    def __init__(self, name):
        self.dir = os.path.join(SRC, name)
        self.j = json.load(open(os.path.join(self.dir, name + '.gltf')))
        self.bin = open(os.path.join(self.dir, os.path.basename(self.j['buffers'][0]['uri'])), 'rb').read()

    def acc(self, i):
        a = self.j['accessors'][i]; v = self.j['bufferViews'][a['bufferView']]
        t = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: 'u1'}[a['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        assert v.get('byteStride', np.dtype(t).itemsize * n) == np.dtype(t).itemsize * n
        return np.frombuffer(self.bin, t, a['count'] * n, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)

    def part(self, key, node, prim):
        """只取网格本身，不带它在原场景里的位置"""
        n = next(n for n in self.j['nodes'] if n.get('name') == node); p = self.j['meshes'][n['mesh']]['primitives'][prim]; A = p['attributes']
        P, N, U, I = self.acc(A['POSITION']) * 100, self.acc(A['NORMAL']), self.acc(A['TEXCOORD_0']), self.acc(p['indices']).ravel()
        lo, sz = P.min(0), np.maximum(np.ptp(P, 0), 1e-6); ul, us = U.min(0), np.maximum(np.ptp(U, 0), 1e-6)
        q = lambda v, l, s: np.round((v - l) / s * 65535).astype('<u2')
        assert len(P) < 65536
        head['parts'][key] = dict(n=len(P), lo=lo.tolist(), sz=sz.tolist(), ul=ul.tolist(), us=us.tolist(), p=put(q(P, lo, sz).tobytes()), u=put(q(U, ul, us).tobytes()), nn=put(np.round(np.clip(N, -1, 1) * 127).astype('i1').tobytes()), i=put(I.astype('<u2').tobytes()))

    def img(self, key, file, size, q=82, fn=None):
        im = Image.open(os.path.join(self.dir, 'textures', file)).convert('RGB').resize((size, size), Image.LANCZOS)
        if fn:
            im = fn(im)
        b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True); head['imgs'][key] = put(b.getvalue())


def grey(im):
    """封面只留明暗：皮面的底色拉到 .8 左右，颜色由 props.js 按每本书来染，一个模型就能当一屋子不同的书"""
    a = np.asarray(im).astype(float) @ [.3, .59, .11]; a = np.clip(a / np.percentile(a, 60) * 205, 0, 255)
    return Image.fromarray(a.astype('u1')).convert('RGB')


b = Model('book_encyclopedia_set_01'); B = 'book_encyclopedia_set_01_'
b.part('cover', B + 'book01', 0); b.part('paper', B + 'book01', 1)
b.img('cover_c', B + 'cover_diff_1k.jpg', 1024, 80, grey); b.img('cover_n', B + 'cover_nor_gl_1k.jpg', 1024, 80)
b.img('paper_c', B + 'paper_diff_1k.jpg', 512); b.img('paper_n', B + 'paper_nor_gl_1k.jpg', 512)
l = Model('desk_lamp_arm_01'); L = 'desk_lamp_arm_01'
l.part('lamp', L, 0); l.part('bulb', L, 1)
for k in ('diff', 'nor_gl', 'arm'):
    l.img('lamp_' + k[0], f'{L}_{k}_1k.jpg', 1024 if k == 'diff' else 512)
s = Model('stationery_supplies'); S = 'stationery_supplies'
for k in ('pencilcup', 'pencil_new_a', 'pencil_new_b', 'pencil_used', 'pen_red', 'pen_blue', 'eraser'):
    s.part(k, f'{S}_{k}', 0)
for k in ('diff', 'nor_gl', 'arm'):
    s.img('desk_' + k[0], f'{S}_{k}_1k.jpg', 1024 if k == 'diff' else 512)


def raw(m, key, P, N, U, I):
    """和 part 一样，只是网格先改过"""
    use, I = np.unique(I, return_inverse=True); P, N, U = P[use], N[use], U[use]; lo, sz = P.min(0), np.maximum(np.ptp(P, 0), 1e-6); ul, us = U.min(0), np.maximum(np.ptp(U, 0), 1e-6)
    q = lambda v, l, s: np.round((v - l) / s * 65535).astype('<u2'); assert len(P) < 65536
    head['parts'][key] = dict(n=len(P), lo=lo.tolist(), sz=sz.tolist(), ul=ul.tolist(), us=us.tolist(), p=put(q(P, lo, sz).tobytes()), u=put(q(U, ul, us).tobytes()), nn=put(np.round(np.clip(N, -1, 1) * 127).astype('i1').tobytes()), i=put(I.astype('<u2').tobytes()))


def clip(P, N, U, I, x0):
    """沿 x = x0 一刀切齐，留下 x > x0 的那边"""
    V = np.hstack([P, N, U]); V = [*V]; out = []; mid = {}
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if k not in mid:
            t = (x0 - V[a][0]) / (V[b][0] - V[a][0]); mid[k] = len(V); V.append(V[a] + (V[b] - V[a]) * t)
        return mid[k]
    for t in I.reshape(-1, 3):
        r = []
        for a, b in zip(t, np.roll(t, -1)):
            if V[a][0] >= x0: r.append(a)
            if (V[a][0] >= x0) != (V[b][0] >= x0): r.append(cut(a, b))
        out += [v for i in range(1, len(r) - 1) for v in (r[0], r[i], r[i + 1])]
    V = np.array(V); return V[:, :3], V[:, 3:6], V[:, 6:], np.array(out)


# 纸箱：原来是封着口的。放倒、切掉一头，仓鼠才钻得进去；再缩到房间里那只的大小（长 28、高 17、宽 22，底在 0）
c = Model('cardboard_box_01'); C = 'cardboard_box_01'; p = c.j['meshes'][0]['primitives'][0]; A = p['attributes']
turn = lambda v: np.stack([v[:, 2], v[:, 1], -v[:, 0]], 1)
P, N, U, I = turn(c.acc(A['POSITION']) * 100), turn(c.acc(A['NORMAL'])), c.acc(A['TEXCOORD_0']), c.acc(p['indices']).ravel()
P, N, U, I = clip(P.astype(float), N.astype(float), U.astype(float), I, P[:, 0].min() + 3.2)
used = P[np.unique(I)]; lo, hi = np.percentile(used, 3, 0), np.percentile(used, 97, 0); lo[0] = used[:, 0].min(); lo[1] = used[:, 1].min(); k = np.array([28, 17, 22]) / (hi - lo)
P = (P - lo) * k; S = np.array([28, 17, 22])
for far in (0, 1):  # 箱子是踩瘪过的，凹得太深会露出里衬、吞掉贴纸：离哪一面近，就往那一面拉平
    d = S - P if far else P; e = np.clip((d - 1.8) / 2.4, 0, 1); d = np.where(d > 0, d * (.3 + .7 * e * e * (3 - 2 * e)), d * .4); d[:, 0] = (S - P if far else P)[:, 0] if not far else d[:, 0]; P = S - d if far else d
P = P - [14, 0, 11]; N = N / k; N /= np.linalg.norm(N, axis=1, keepdims=True); raw(c, 'carton', P, N, U, I)
for x in ('diff', 'nor_gl', 'arm'):
    c.img('carton_' + x[0], f'{C}_{x}_1k.jpg', 1024 if x == 'diff' else 512)


def patch(im):
    """从箱子侧面抠一块没有胶带的纸板，左右上下对折成能铺开的贴图：箱盖和里面用它"""
    a = im.resize((1024, 1024)).rotate(-37.5, center=(860, 770), resample=Image.BICUBIC).crop((810, 766, 918, 820)).resize((256, 256), Image.LANCZOS); o = Image.new('RGB', (512, 512)); f = Image.FLIP_LEFT_RIGHT; g = Image.FLIP_TOP_BOTTOM
    o.paste(a, (0, 0)); o.paste(a.transpose(f), (256, 0)); o.paste(a.transpose(g), (0, 256)); o.paste(a.transpose(f).transpose(g), (256, 256)); return o


c.img('card_c', f'{C}_diff_1k.jpg', 1024, 82, patch)

# 窗边那盆：盆和叶子。盆里的土有五万个三角形，不要，用房间自己的土
q = Model('potted_plant_02'); Q = 'potted_plant_02_'
q.part('pot', Q + 'pot', 0); q.part('leaves', Q + 'leaves', 0)
for x in ('diff', 'nor_gl'):
    q.img('pot_' + x[0], f'{Q}pot_{x}_1k.jpg', 512); q.img('leaves_' + x[0], f'{Q}leaves_{x}_1k.jpg', 1024 if x == 'diff' else 512)
q.img('leaves_a', os.path.basename(next(f for f in os.listdir(os.path.join(q.dir, 'textures')) if 'alpha' in f)), 1024, 70)
# 层板上那盆：只要白盆和盆里的石子，绿萝还是原来的
w = Model('potted_plant_04'); W = 'potted_plant_04_'
w.part('whitepot', W + 'pot', 0); w.part('pebbles', W + 'ground', 0)
for x in ('diff', 'nor_gl', 'arm'):
    w.img('white_' + x[0], f'{W[:-1]}_{x}_1k.jpg', 512)
h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
open(OUT, 'wb').write(struct.pack('<I', len(h)) + h + blob)
print(len(h) + len(blob), {k: v[1] for k, v in head['imgs'].items()})
