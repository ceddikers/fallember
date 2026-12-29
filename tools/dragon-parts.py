# THE LAST DRAGON, sculpted (2026-12-29). Every plate, horn and fang is a shape with a height, lit by one cold light from behind and above and one softer one from in front, then put down
# to eleven tones in the game's own pixels. Each part comes out twice: as it looks in the dark ('up'), and how much light its seams and the edges by its mouth give off when it's breathing ('upG').
#   python tools/dragon-parts.py            writes js/foes/ar-dragon-art.js      (python tools/dragon-parts.py OUTDIR  also puts the parts and a test picture there)
# It looks to the left, and the point everything's put down by is where its jaws are hinged. Closed: js/foes/ar-dragon.js opens it.
import numpy as np, sys, os, io, base64
from PIL import Image, ImageDraw
SS, X0, Y0, W, H = 3, 150, 118, 330, 190          # (the hinge is at X0, Y0)
RAMP = ['#02030a', '#060a18', '#0b1228', '#121d3e', '#1a2c5c', '#26427e', '#3a62a8', '#5c8ed0', '#90bfec', '#ccebff', '#ffffff']
BONE = ['#0a1022', '#1c2a48', '#3a5078', '#6a88b0', '#a4c2de', '#dcf0fc', '#ffffff']
HORN = ['#04050c', '#0a0e1c', '#141c32', '#22304e', '#384e74', '#5a78a4', '#8cb0d4', '#c4e2f6', '#ffffff']
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
rng = np.random.RandomState(7)
YY, XX = np.mgrid[0:H * SS, 0:W * SS]; PX, PY = (XX + 0.5) / SS - X0, (YY + 0.5) / SS - Y0
def spline(P, n=14, closed=False):
    P = [np.array(p[:2], float) for p in P]; O = []; N = len(P)
    for i in range(N if closed else N - 1):
        g = (lambda j: P[j % N]) if closed else (lambda j: P[min(N - 1, max(0, j))]); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.arange(n) / n: O.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: O.append(P[-1])
    return np.array(O)
def box(Q, m): x0, y0 = Q.min(0) - m; x1, y1 = Q.max(0) + m; return (slice(max(0, int((y0 + Y0) * SS)), min(H * SS, int((y1 + Y0) * SS) + 2)), slice(max(0, int((x0 + X0) * SS)), min(W * SS, int((x1 + X0) * SS) + 2)))
def noise(x, y, s): 
    r = np.random.RandomState(s).rand(64, 64); xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - xi, y - yi; fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy); g = lambda a, b: r[b % 64, a % 64]
    return (g(xi, yi) * (1 - fx) + g(xi + 1, yi) * fx) * (1 - fy) + (g(xi, yi + 1) * (1 - fx) + g(xi + 1, yi + 1) * fx) * fy
class Part:
    def __init__(s): s._gap = None; sh = (H * SS, W * SS); s.a = np.zeros(sh, bool); s.v = np.zeros(sh); s.mat = np.zeros(sh, int); s.g = np.zeros(sh); s.raw = np.full(sh, -1, int)
    # one shape, over what's there: h its height (world px), mask, and how it takes the light
    def put(s, B, m, h, mat=0, tone=0.0, ao=5.0, key=1.0, rim=1.0, glow=None, tex=None, edge=0.0):
        if not m.any(): return
        gy, gx = np.gradient(np.where(m, h, 0), 1.0 / SS); 
        ed = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); gx[ed] = np.clip(gx[ed], -2, 2); gy[ed] = np.clip(gy[ed], -2, 2)
        n = np.sqrt(gx * gx + gy * gy + 1); nx, ny, nz = -gx / n, -gy / n, 1 / n
        back = np.clip(nx * 0.52 + ny * -0.80 + nz * 0.10, 0, 1); front = np.clip(nx * -0.50 + ny * -0.42 + nz * 0.62, 0, 1); under = np.clip(ny, 0, 1)
        v = 0.13 + tone + key * 0.34 * front ** 1.5 + rim * 0.95 * back ** 2.6 - 0.10 * under
        if tex is not None: v = v + tex
        # what's under it: dark close by, and darker on the side away from the light
        if ao > 0:
            y0, y1, x0, x1 = B[0].start, B[0].stop, B[1].start, B[1].stop; p = int(ao * SS); Y = slice(max(0, y0 - p), min(H * SS, y1 + p)); X = slice(max(0, x0 - p), min(W * SS, x1 + p)); M = np.zeros((Y.stop - Y.start, X.stop - X.start)); M[y0 - Y.start:y1 - Y.start, x0 - X.start:x1 - X.start] = m
            K = M.copy(); r = max(1, p // 3)
            for _ in range(3): K = sum(np.roll(K, i, 0) for i in range(-r, r + 1)) / (2 * r + 1); K = sum(np.roll(K, i, 1) for i in range(-r, r + 1)) / (2 * r + 1)
            K = np.roll(np.roll(K, r, 0), -r // 2, 1); s.v[Y, X] *= 1 - 0.85 * np.clip(K * 1.6, 0, 1); s.g[Y, X] *= 1 - np.clip(K * 0.7, 0, 1)
        S = s.a[B], s.v[B], s.mat[B], s.g[B], s.raw[B]; S[0][m] = True; S[1][m] = v[m]; S[2][m] = mat; S[3][m] = 0 if glow is None else glow[m]; S[4][m] = -1
    # a flat plate: outline, how far in from the edge it goes on rising, how high
    def plate(s, P, R, ht, dome=1.0, smooth=True, n=10, line=None, scale=None, **k):
        Q = spline(P, n, True) if smooth else np.array([p[:2] for p in P], float); B = box(Q, 1); x, y = PX[B], PY[B]; im = Image.new('1', (x.shape[1], x.shape[0])); ImageDraw.Draw(im).polygon([((a + X0) * SS - B[1].start, (b + Y0) * SS - B[0].start) for a, b in Q], fill=1); m = np.array(im)
        d = np.full(x.shape, 1e9); A, C = Q, np.roll(Q, -1, 0)
        for a, c in zip(A, C): e = c - a; L = e @ e; t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (L or 1), 0, 1); d = np.minimum(d, (x - a[0] - t * e[0]) ** 2 + (y - a[1] - t * e[1]) ** 2)
        d = np.sqrt(d); u = np.clip(d / R, 0, 1); h = ht * ((1 - dome) * u + dome * np.sqrt(1 - (1 - u) ** 2)); tex = 0
        if scale: h, tex = s.scales(x, y, h, u, **scale)
        if line is not None: tex = tex + line(x, y, u)
        s.put(B, m, h, tex=tex if np.ndim(tex) else None, glow=s._gap if scale else None, **k); return s
    # scales in rows along `ang`: each a pointed leaf with a ridge, its back end over the front of the next
    def scales(s, x, y, h, u, ang=0, L=7.0, w=5.0, ht=1.5, bend=0.0, cx=0, cy=0, tone=0.10, grow=0.0, seed=3):
        a = np.radians(ang + bend * (x - cx) / 40.0); c, n = np.cos(a), np.sin(a); X, Y = (x - cx) * c + (y - cy) * n, -(x - cx) * n + (y - cy) * c; g = np.clip(1 + grow * (x - cx) / 60.0, 0.55, 1.8); X, Y = X / (L * g), Y / (w * g); r = np.floor(Y); best = np.zeros(x.shape) - 9; tx = np.zeros(x.shape)
        for dr in (0, 1, -1):
            R = r + dr; o = (R % 2) * 0.5; ci = np.floor(X - o)
            for dc in (0, -1):
                C = ci + dc; p, q = X - o - C, Y - R - 0.5; hw = 0.86 * np.sqrt(np.clip(p, 0, None)) * np.clip(1.5 - p, 0, 1) ** 0.75 * 1.1; z = np.where((p > 0) & (p < 1.5) & (np.abs(q) < hw), 1.5 - p * 0.75 - np.abs(q) * 0.9 + 0.02 * (R % 7), -9); j = noise(C * 3.7 + 11, R * 5.3 + 7, seed) - 0.5; t = np.where(p > 1.05, 0.16, 0) + j * 0.12; tx = np.where(z > best, t, tx); best = np.maximum(best, z)
        b = np.where(best > -5, best, 0.2); f = np.clip(u * 3, 0, 1); s._gap = np.where(best < 0.66, 1.0, 0.0) * f * (0.45 + 0.75 * noise(x / 9.0, y / 9.0, seed + 40)); return h + ht * b * f, np.where(best < 0.62, -0.10, tone * 0.3) * f + tx * f
    # a blade, a horn or a fang: along a line, so wide at each point, with a ridge down the middle (sharp 1) or round (0). rings: grooves round it
    def blade(s, P, wd, ht=None, sharp=1.0, n=16, rings=None, off=0.0, stroke=0.10, seed=5, tip=None, **k):
        Q = spline(P, n); M = len(Q); wd = np.interp(np.linspace(0, 1, M), np.linspace(0, 1, len(wd)), wd); B = box(Q, wd.max() + 2); x, y = PX[B], PY[B]; bd = np.full(x.shape, 1e9); U = np.zeros(x.shape); V = np.zeros(x.shape); S = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Q, axis=0).T))])
        for i in range(M - 1):
            a, e = Q[i], Q[i + 1] - Q[i]; L = e @ e; 
            if L < 1e-9: continue
            t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / L, 0, 1); dx, dy = x - a[0] - t * e[0], y - a[1] - t * e[1]; d = dx * dx + dy * dy; q = d < bd; bd = np.where(q, d, bd); U = np.where(q, (i + t) / (M - 1), U); V = np.where(q, (e[0] * dy - e[1] * dx) / np.sqrt(L), V)
        w = np.interp(U, np.linspace(0, 1, M), wd); v = V / np.maximum(w, 1e-6); m = np.abs(v) <= 1; vv = np.abs(v - off) / (1 + np.where(v > off, -off, off)); ht = wd.max() * 0.95 if ht is None else ht; f = w / wd.max(); h = ht * f * (sharp * (1 - vv) + (1 - sharp) * np.sqrt(np.clip(1 - vv * vv, 0, 1))); D = U * S[-1]; tex = (noise(D / 9.0, v * 4.5 + 20, seed) - 0.5) * 2 * stroke
        if rings: 
            r = D / rings; fr = (r + 0.16 * np.abs(v)) % 1; h = h + 0.8 * f * (1 - fr); tex = tex + np.where(fr < 0.16, -0.13, 0)
        if tip is not None: tex = tex + tip * np.clip(U * 1.25 - 0.25, 0, 1) ** 1.5
        s.put(B, m, h, tex=tex, **k); return s
    # a seam that gives off light (only in the second picture), with a dark cut under it
    def seam(s, P, w=0.7, g=1.0, n=10, cut=0.2):
        Q = spline(P, n); B = box(Q, 7); x, y = PX[B], PY[B]; bd = np.full(x.shape, 1e9)
        for a, c in zip(Q[:-1], Q[1:]): e = c - a; L = e @ e or 1; t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / L, 0, 1); bd = np.minimum(bd, np.hypot(x - a[0] - t * e[0], y - a[1] - t * e[1]))
        m = s.a[B]; s.g[B] = np.where(m, np.maximum(s.g[B], g * (0.35 + 0.9 * noise(x / 5.0, y / 5.0, 77)) * np.clip(1.3 - bd / w * 0.6, 0, 1) + 0.16 * g * np.exp(-(bd / 2.6) ** 2)), s.g[B]); s.v[B] = np.where(m & (bd < w), s.v[B] - cut, s.v[B]); return s
    # light from (x, y) on whatever's there (only in the second picture)
    def leak(s, x, y, r, lo=0.0): s.g = s.g * np.clip(lo + (1 - lo) * (1.25 - np.hypot(PX - x, PY - y) / r), 0, 1) * 0.95; return s
    def near(s, x, y, r, g): s.g = np.where(s.a, np.maximum(s.g, g * np.clip(1 - np.hypot(PX - x, PY - y) / r, 0, 1) ** 1.6 * (0.35 + 2.2 * np.clip(s.v, 0, 0.5))), s.g); return s
    def flat(s, P, col, smooth=False):          # one plain colour (its eye)
        Q = spline(P, 8, True) if smooth else np.array(P, float); im = Image.new('1', (W * SS, H * SS)); ImageDraw.Draw(im).polygon([((a + X0) * SS, (b + Y0) * SS) for a, b in Q], fill=1); m = np.array(im); s.a |= m; s.raw[m] = col; s.g[m] = 0; return s
    def out(s, flats=()):
        f = lambda A: A.reshape(H, SS, W, SS).mean((1, 3)); al = f(s.a.astype(float)); on = al >= 0.5; w = np.maximum(f(s.a.astype(float)), 1e-6); v = f(np.where(s.a, s.v, 0)) / w; g = f(np.where(s.a, s.g, 0)) / w; cen = (slice(SS // 2, None, SS), slice(SS // 2, None, SS)); mat, raw, ac = s.mat[cen], s.raw[cen], s.a[cen]
        bay = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.47; by = np.tile(bay, (H // 4 + 1, W // 4 + 1))[:H, :W]; o = np.zeros((H, W, 4), np.uint8)
        # (the pixels round the outside: ink underneath, and where the light catches it a hard bright edge)
        up_, dn, lf, rt = np.roll(on, 1, 0), np.roll(on, -1, 0), np.roll(on, 1, 1), np.roll(on, -1, 1); top = on & (~up_ | ~rt); bot = on & (~dn | ~lf) & ~top; v = np.where(top, v + 0.12 + 0.35 * np.clip(v, 0, 0.6), np.where(bot, v * 0.6, v))
        for k, R in enumerate((RAMP, BONE, HORN)):
            C = np.array([rgb(c) for c in R]); q = np.clip(np.floor(v * len(R) + by * 0.55), 0, len(R) - 1).astype(int); m = on & (mat == k); o[m, :3] = C[q][m]; o[m, 3] = 255
        for i, c in enumerate(flats): m = on & (raw == i); o[m, :3] = rgb(c); o[m, 3] = 255
        G = np.zeros((H, W, 4), np.uint8); GC = np.array([rgb(c) for c in ['#0c54d0', '#1c8cf4', '#54c4ff', '#b4ecff', '#ffffff']]); t = np.clip(g, 0, 1); q = np.clip(np.floor(t * 5 + by * 0.8), 0, 4).astype(int); m = on & (t + by * 0.14 > 0.13); G[m, :3] = GC[q][m]; G[m, 3] = np.clip(90 + 60 * q, 0, 255)[m]; return o, G
# ================================================================ the parts
def fang(p, x, y, L, w, lean=0.16, tone=0.0, seed=1, up=1, **k): p.blade([(x, y - 2 * up), (x + lean * L * 0.35, y + up * L * 0.5), (x + lean * L * 1.25, y + up * L)], [w * 0.9, w, w * 0.62, 0.15], sharp=0.45, n=10, mat=1, tone=0.10 + tone, key=1.5, rim=0.7, ao=1.5, stroke=0.05, seed=seed, off=-0.25, **k)
def upper():
    p = Part()
    # the horns on the far side
    p.blade([(-4, -52), (30, -74), (70, -82), (108, -74), (138, -84), (152, -98)], [6, 6.4, 5.4, 4, 2.4, 0.3], mat=2, tone=-0.06, key=0.7, rim=0.75, rings=7, seed=21, tip=0.12)
    p.blade([(20, -44), (48, -58), (76, -60), (98, -70)], [4.6, 4.2, 2.8, 0.3], mat=2, tone=-0.06, key=0.7, rim=0.7, rings=6, seed=22, tip=0.1)
    # the skull
    p.plate([(-127, -10), (-122, -19), (-104, -25), (-84, -27), (-62, -34), (-42, -46), (-16, -57), (12, -57), (34, -46), (46, -28), (48, -8), (38, 10), (16, 14), (-4, 8), (-30, 2), (-60, -1), (-92, 1), (-112, 3), (-124, 3)], 22, 15, n=8, scale=dict(ang=6, L=6.4, w=4.6, ht=1.3, cx=0, cy=-20, grow=0.35, bend=8))
    # its cheek: the muscle that shuts the jaw
    p.plate([(-22, -20), (-8, -34), (14, -38), (32, -28), (38, -10), (30, 8), (12, 15), (-8, 8), (-22, -4)], 17, 9, n=8, scale=dict(ang=28, L=8.6, w=6.2, ht=1.9, cx=6, cy=-12, seed=9), tone=0.02)
    # blades back from the cheek
    for P, w, s in [([(14, -30), (36, -36), (62, -34), (86, -40)], 6.2, 31), ([(20, -16), (44, -17), (72, -9), (98, -10)], 7.4, 32), ([(16, -2), (38, 4), (60, 14), (80, 17)], 6.4, 33), ([(8, 8), (24, 17), (40, 28), (54, 33)], 4.8, 34)]: p.blade(P, [w * 0.7, w, w * 0.72, w * 0.36, 0.2], seed=s, tone=0.02, stroke=0.13, tip=0.10, off=-0.2, ao=5)
    # the long plate down the side of its nose, and the one over its lip
    p.plate([(-124, -9), (-116, -18), (-98, -22), (-78, -22), (-62, -26), (-54, -20), (-64, -11), (-86, -8), (-108, -5)], 6, 4.4, dome=0.6, n=8, tone=0.02, ao=3.5, scale=dict(ang=4, L=5.4, w=3.8, ht=0.6, cx=-90, cy=-15, seed=11))
    p.plate([(-60, -21), (-44, -24), (-28, -24), (-16, -16), (-12, -4), (-24, 0), (-44, -3), (-58, -8)], 7, 4.6, dome=0.7, n=8, ao=3.5, scale=dict(ang=14, L=6.2, w=4.4, ht=1.0, cx=-34, cy=-12, seed=12))
    for i, (x, w, d) in enumerate([(-124, 9, 7), (-115, 10, 8), (-104, 12, 10), (-91, 11, 7), (-79, 11, 8), (-67, 11, 6.5), (-55, 11, 7.5), (-43, 11, 6.5), (-31, 11, 7.5), (-19, 12, 8)]):
        y = -4 + (2.2 if i > 7 else 0) + 0.6 * np.sin(i * 1.9); p.plate([(x - 1, y - 3.5), (x + w * 0.6, y - 4.4), (x + w + 1.5, y - 2.5), (x + w * 0.86, y + d * 0.42), (x + w * 0.5, y + d * 0.80), (x + w * 0.14, y + d * 0.42)], 3.4, 3.2, dome=0.4, n=6, ao=2.4, tone=0.03 + 0.02 * (i % 2))
    # the plates up its nose: each comes to a point behind, over the next
    for P, w, s in [([(-46, -43), (-30, -56), (-8, -66), (14, -70)], 6.4, 41), ([(-64, -33), (-52, -43), (-36, -52), (-20, -56)], 6.0, 42), ([(-82, -27), (-71, -36), (-58, -42), (-46, -45)], 5.4, 43), ([(-99, -24), (-90, -32), (-78, -36), (-68, -37)], 4.8, 44), ([(-118, -19), (-112, -29), (-102, -36), (-90, -40)], 5.0, 45)]: p.blade(P, [w * 0.95, w, w * 0.66, 0.2], seed=s, tone=0.03, stroke=0.10, tip=0.12, off=-0.15, ao=4)
    # its nostril: a slit, with a hard lip over it
    p.plate([(-119, -11), (-113, -15.5), (-105, -15), (-108, -11.5), (-114, -9)], 2, 0.2, n=6, tone=-0.3, key=0, rim=0, ao=1); p.blade([(-121, -13), (-113, -18), (-103, -17.5), (-96, -13)], [1.6, 2.2, 1.8, 0.4], tone=0.06, ao=1.5, seed=51)
    # the eye: deep in, under a brow like the edge of an axe
    p.plate([(-66, -23), (-56, -30), (-40, -36), (-26, -35), (-24, -29), (-34, -24), (-50, -21)], 5, 1.0, n=8, tone=-0.35, key=0.15, rim=0, ao=3)
    p.flat([(-59, -24.4), (-49, -29.6), (-37, -32.4), (-31.5, -30.4), (-38, -26.6), (-50, -23.6)], 0); p.flat([(-55, -25.2), (-48, -28.6), (-38.5, -31), (-35, -30), (-40, -27.4), (-49, -24.8)], 1); p.flat([(-50, -26.2), (-46, -28.2), (-40, -29.8), (-42, -27.6), (-47, -25.8)], 2); p.flat([(-46.4, -30.4), (-44.6, -30.8), (-43.6, -25.2), (-45.0, -24.8)], 3)
    p.blade([(-34, -22.4), (-46, -19.6), (-60, -20.4), (-70, -18.4)], [2.6, 2.8, 2.2, 0.4], tone=0.03, ao=2, seed=52)
    p.blade([(-74, -25), (-60, -33), (-42, -40.5), (-20, -43), (4, -46), (26, -56)], [1.2, 4.2, 6.6, 7.6, 6.6, 1.2], ht=7, tone=0.05, stroke=0.12, seed=53, off=0.25, ao=6, tip=0.05)
    # the horns on this side
    p.blade([(4, -40), (28, -52), (56, -52), (84, -44), (106, -50), (120, -62)], [6.6, 7, 5.6, 4, 2.4, 0.3], mat=2, rings=6.5, seed=61, tip=0.34, tone=-0.07, key=0.62, ao=6)
    p.blade([(-22, -52), (6, -70), (44, -77), (84, -68), (118, -66), (144, -80), (156, -100)], [8.4, 10, 9, 7.2, 5.2, 3, 0.3], mat=2, rings=8, seed=62, tip=0.36, tone=-0.07, key=0.66, ao=7)
    p.plate([(-34, -50), (-22, -60), (-6, -64), (4, -58), (-2, -46), (-18, -42)], 5, 4.4, dome=0.7, n=8, ao=4, scale=dict(ang=-24, L=5.4, w=4, ht=1.0, cx=-14, cy=-52, seed=13))
    # its fangs. The big ones are the third, and the one under its eye
    for x, y, L, w in [(-122, 2, 10, 2.2), (-114.5, 3, 7, 1.8), (-104, 4, 28, 4.0), (-92, 1, 7, 2.0), (-82, 2, 15, 2.8), (-71, 1, 6, 1.9), (-61, 1, 20, 3.2), (-49, 1.5, 7, 2.0), (-40, 2, 11, 2.3), (-30, 4, 6, 1.8)]: fang(p, x, y, L, w, seed=int(-x))
    # where the light shows through when it breathes
    for P, w, g in [([(-14, -16), (-20, -2), (-10, 10)], 0.6, 1.0), ([(-60, -9), (-40, -2), (-22, 1)], 0.5, 0.8), ([(-114, -12), (-108, -13)], 1.0, 1.0)]: p.seam(P, w, g)
    p.leak(4, 0, 74, 0.10); p.near(-70, 26, 46, 0.5); p.near(-14, 14, 34, 0.7); return p
def lower():
    p = Part()
    p.plate([(8, -8), (20, 0), (24, 12), (12, 23), (-14, 28), (-48, 26), (-84, 21), (-108, 17), (-119, 10), (-122, 2), (-116, 0), (-100, 5), (-70, 6), (-36, 7), (-8, 4)], 12, 9, n=8, scale=dict(ang=-6, L=7, w=5, ht=1.4, cx=-40, cy=14, seed=14))
    # spikes under it, and the one on its chin
    for P, w, s in [([(-4, 20), (14, 27), (32, 40), (50, 46)], 6.4, 71), ([(-32, 23), (-16, 32), (0, 44), (14, 49)], 5.8, 72), ([(-62, 21), (-50, 30), (-36, 40), (-24, 43)], 4.8, 73), ([(-112, 12), (-106, 24), (-94, 34), (-80, 37)], 5.2, 74)]: p.blade(P, [w * 0.9, w, w * 0.62, 0.2], seed=s, tone=0.02, stroke=0.12, tip=0.10, off=-0.2, ao=5)
    # its lip, in plates, and the long one along the bone
    p.plate([(-114, 9), (-96, 12), (-64, 14), (-30, 14), (-6, 12), (4, 16), (-8, 22), (-40, 22), (-78, 18), (-104, 15)], 4.6, 3.6, dome=0.6, n=8, tone=0.02, ao=3, scale=dict(ang=2, L=6.4, w=4, ht=0.7, cx=-60, cy=16, seed=15))
    for i, x in enumerate(range(-112, -8, 12)): y = 5.4 + 0.02 * (x + 60); p.plate([(x - 1, y + 4.6), (x + 6, y + 5.4), (x + 13, y + 4.4), (x + 11.6, y), (x + 7, y - 2.6), (x + 2, y - 0.4)], 3, 2.8, dome=0.4, n=6, ao=2, tone=0.03 + 0.02 * (i % 2))
    p.plate([(-121, 3), (-116, -1), (-108, 3), (-107, 11), (-114, 14), (-120, 10)], 4.4, 4, dome=0.7, n=8, ao=3, tone=0.03)
    # the joint
    p.plate([(0, -4), (10, -10), (20, -4), (24, 8), (14, 18), (2, 14), (-4, 5)], 7, 5.6, n=8, ao=4, scale=dict(ang=40, L=6.4, w=4.8, ht=1.4, cx=8, cy=4, seed=16))
    for x, y, L, w in [(-116, 2, 8, 2.0), (-110, 4, 19, 3.2), (-96, 5, 6, 1.8), (-88, 6, 12, 2.5), (-76, 6, 6, 1.8), (-67, 6.5, 12, 2.5), (-55, 7, 6, 1.8), (-46, 7, 9, 2.1), (-36, 7, 5, 1.6)]: fang(p, x, y, L, w, seed=int(-x) + 200, up=-1)
    for P, w, g in [([(-6, 12), (-34, 14), (-66, 14), (-100, 11)], 0.5, 0.8), ([(-4, 4), (6, 16), (16, 18)], 0.6, 1.0)]: p.seam(P, w, g)
    p.leak(4, 6, 90, 0.12); p.near(-70, -8, 34, 0.75); p.near(-10, -2, 34, 0.8); return p
# what's inside, on the far side: the roof of its mouth and the fangs over there, and its tongue
def roof():
    p = Part(); p.plate([(-119, -2), (-80, -4), (-30, -2), (2, 4), (4, 12), (-14, 13), (-40, 9), (-76, 6), (-108, 6)], 6, 3, n=8, tone=-0.07, key=0.5, rim=0.1, ao=0, line=lambda x, y, u: np.where((x * 0.16 + y * 0.05) % 1 < 0.3, -0.06, 0.03))
    for x, L, w in [(-116, 9, 2), (-107, 7, 1.7), (-97, 17, 2.7), (-86, 7, 1.7), (-77, 10, 2), (-67, 7, 1.6), (-58, 12, 2.1), (-48, 7, 1.6), (-39, 8, 1.6)]: fang(p, x, 5, L, w, tone=-0.20, seed=int(-x) + 400)
    p.near(-14, 8, 90, 1.0); return p
def tongue():
    p = Part(); p.plate([(-112, 6), (-80, 3), (-40, 3), (0, -2), (6, 8), (-10, 14), (-60, 14), (-104, 12)], 5, 3, n=8, tone=-0.08, key=0.5, rim=0.1, ao=0)
    for x, L, w in [(-104, 11, 2.1), (-93, 6, 1.5), (-83, 8, 1.7), (-73, 6, 1.4), (-63, 7, 1.5), (-53, 5.5, 1.4), (-44, 6, 1.4)]: fang(p, x, 6, L, w, tone=-0.22, seed=int(-x) + 500, up=-1)
    p.blade([(4, 6), (-24, 1), (-50, 2), (-74, 0), (-92, -7), (-102, -8)], [6, 6.4, 5.4, 4, 2.6, 0.6], sharp=0.2, tone=-0.01, key=0.9, rim=0.35, off=-0.1, ao=3, seed=81, stroke=0.05); p.near(-14, 2, 90, 1.0); return p
# one blade of its crest, standing up from (0, 0), leaning back
def spine(L, w, s):
    p = Part(); p.blade([(-2, 3), (4, -L * 0.34), (L * 0.16, -L * 0.7), (L * 0.40, -L)], [w * 0.7, w, w * 0.62, 0.2], seed=s, tone=0.02, stroke=0.15, tip=0.16, off=0.2, ao=0); p.seam([(0, -2), (L * 0.09, -L * 0.36), (L * 0.17, -L * 0.62)], 0.6, 0.9, cut=0.12); return p
def neck():
    global W, H, X0, Y0, PX, PY
    keep = W, H, X0, Y0, PX, PY; W, H, X0, Y0 = 512, 72, 0, 36; yy, xx = np.mgrid[0:H * SS, 0:W * SS]; PX, PY = (xx + 0.5) / SS, (yy + 0.5) / SS - Y0; p = Part(); B = (slice(0, H * SS), slice(0, W * SS)); v = PY / 33.0; m = np.abs(v) <= 1; c = np.clip(v, -0.999, 0.999); arc = np.arcsin(c) * 33; base = 33 * np.sqrt(1 - c * c) * 0.8; f = np.ones(PX.shape)
    h, tex = p.scales(PX, arc, base, f, ang=180, L=12.8, w=8.4, ht=2.6, seed=17); g = p._gap * np.clip(0.75 + 0.5 * v, 0.2, 1)          # (they overlap toward the tail)
    # its belly: broad plates, one over the next
    bl = 0.42 + 0.03 * np.sin(PX / 9.0); fr = (PX / 16.0 + 0.22 * (v - bl) * 2) % 1; hb = base + 3.4 * fr; tb = np.where(fr < 0.12, -0.14, 0.05 * (1 - fr)) + 0.05 + (noise(PX / 14.0, PY / 1.7, 19) - 0.5) * 0.10; q = v > bl; h = np.where(q, hb, h); tex = np.where(q, tb, tex); g = np.where(q, np.where(fr < 0.10, 1.0, 0.0), g); g = np.where(np.abs(v - bl) < 0.03, 0.8, g)
    p.put(B, m, h, tex=tex, glow=g, ao=0, key=0.8, rim=0.9); o = p.out(); W, H, X0, Y0, PX, PY = keep; return o
# its wing on the far side, all the way open: (0, 0) is its shoulder. (This one looks to the right)
def wing():
    global W, H, X0, Y0, PX, PY, SS
    keep = W, H, X0, Y0, PX, PY, SS; SS = 2; W, H, X0, Y0 = 470, 292, 40, 268; yy, xx = np.mgrid[0:H * SS, 0:W * SS]; PX, PY = (xx + 0.5) / SS - X0, (yy + 0.5) / SS - Y0; p = Part(); C = (118, -206)
    F = [[C, (210, -248), (320, -250), (416, -214)], [C, (214, -204), (318, -176), (398, -118)], [C, (196, -164), (276, -112), (336, -44)], [C, (170, -140), (212, -80), (240, -8)], [C, (140, -130), (144, -66), (130, 14)], [(44, -96), (46, -50), (34, -10), (14, 22)]]; Q = [spline(f, 12) for f in F]
    for i in range(5):          # the skin between two fingers: it hangs in, it's worn through in places at the edge, and it has long creases that all go back to the wrist
        A, B = Q[i], Q[i + 1]; a, c = A[-1], B[-1]; mid = (a + c) / 2; o = np.array(C if i < 4 else (52, -128), float); m2 = mid + (o - mid) * 0.30; n = 22; E = []
        for k in range(1, n): t = k / n; e = (1 - t) ** 2 * a + 2 * t * (1 - t) * m2 + t * t * c; z = o - e; z = z / np.hypot(*z); E.append(e + z * (0 if k % 2 else 2 + 9 * rng.rand() ** 2.2))
        P = np.vstack([A, np.array(E), B[::-1]]); al = np.arctan2(PY - o[1], PX - o[0]); ra = np.hypot(PX - o[0], PY - o[1])
        def line(x, y, u, i=i): bx = al[box(P, 1)], ra[box(P, 1)]; f = noise(bx[0] * 26 + 9 * i, bx[1] / 60.0, 61 + i); g = noise(bx[0] * 70 + 5, bx[1] / 26.0, 71 + i); return (f - 0.5) * 0.24 + (g - 0.5) * 0.12 + 0.10 * np.clip((bx[1] - 90) / 200, 0, 1) - 0.05 * u
        p.plate(P, 34, 9, smooth=False, line=line, tone=-0.055 + 0.012 * i, key=0.34, rim=0.42, ao=0)
        # veins: from the finger across, thinner and thinner
        for k in range(3):
            s = 0.22 + 0.24 * k + 0.05 * rng.rand(); v0 = A[int(s * (len(A) - 1))]; e = np.array(E[min(len(E) - 1, 5 + 5 * k)]); v1 = v0 + (e - v0) * (0.72 + 0.16 * rng.rand()); d = v1 - v0; q = np.array([-d[1], d[0]]) / (np.hypot(*d) or 1); w1 = v0 + d * 0.35 + q * (5 + 3 * rng.rand()); w2 = v0 + d * 0.7 + q * 3 * rng.randn(); p.seam([v0, w1, w2, v1], 0.5, 0.5, cut=0.04)
    for i in (4, 3, 2, 1, 0): p.blade(F[i], [5.4, 5, 3.8, 2.6, 0.3], seed=80 + i, tone=0.0, stroke=0.10, tip=0.12, off=-0.2, ao=5, rim=1.0, key=0.7); p.seam([tuple(x) for x in Q[i][6:30:6]], 0.5, 0.8, cut=0.05)
    p.blade([(-34, 40), (-8, 2), (20, -48), (44, -96), (72, -152), (118, -208)], [19, 18, 13, 11, 8.6, 7], seed=88, tone=0.0, stroke=0.12, sharp=0.45, off=-0.15, ao=8, n=22); p.blade([(30, -84), (40, -106), (36, -126), (22, -140)], [6, 5.4, 3.4, 0.2], seed=89, tone=0.02, tip=0.2, ao=4)
    p.plate([(106, -216), (122, -220), (132, -208), (124, -194), (108, -196)], 6, 5, n=8, ao=4, tone=0.02); p.blade([(116, -212), (106, -236), (112, -256), (130, -266)], [5.4, 5, 3.2, 0.2], seed=90, tone=0.03, tip=0.24, ao=4); p.blade([(110, -208), (92, -222), (84, -240)], [4, 3.4, 0.2], seed=91, tone=0.02, tip=0.2, ao=3)
    p.leak(70, -150, 420, 0.25); o = p.out(); W, H, X0, Y0, PX, PY, SS = keep; return o
def crop(o, G):
    a = o[..., 3] > 0; ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]; y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1; return X0 - int(x0), Y0 - int(y0), o[y0:y1, x0:x1], G[y0:y1, x0:x1]
def png(a, colors=64): im = Image.fromarray(a, 'RGBA'); q = im.quantize(colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE); b = io.BytesIO(); (q if np.array_equal(np.array(q.convert('RGBA'))[..., 3] > 0, a[..., 3] > 0) else im).save(b, 'PNG', optimize=True); return b.getvalue()
if __name__ == '__main__':
    EYE = ['#a8480c', '#ffb02c', '#fff4c0', '#0a0408']; import pickle; D = sys.argv[1] if len(sys.argv) > 1 else None; C = os.path.join(D, 'parts.pkl') if D else None; R = pickle.load(open(C, 'rb')) if C and len(sys.argv) > 2 and os.path.exists(C) else {}          # (python tools/dragon-parts.py OUTDIR up low: only those again)
    MK = {'up': lambda: crop(*upper().out(EYE)), 'low': lambda: crop(*lower().out()), 'roof': lambda: crop(*roof().out()), 'tongue': lambda: crop(*tongue().out()), 'sp1': lambda: crop(*spine(58, 6.4, 91).out()), 'sp2': lambda: crop(*spine(40, 5.4, 92).out()), 'sp3': lambda: crop(*spine(26, 4.6, 93).out()), 'nk': lambda: (0, 36, *neck()), 'wing': lambda: (40, 268, *wing())}
    todo = [k for k in MK if k not in R or k in sys.argv[2:]]
    if os.environ.get('PART'): k = os.environ['PART']; pickle.dump(MK[k](), sys.stdout.buffer); sys.exit()          # (each part in a process of its own, three at a time)
    import subprocess; from concurrent.futures import ThreadPoolExecutor
    def job(k): return k, pickle.loads(subprocess.run([sys.executable, os.path.abspath(__file__)], env={**os.environ, 'PART': k}, stdout=subprocess.PIPE, check=True).stdout)
    with ThreadPoolExecutor(3) as ex: R.update(dict(ex.map(job, sorted(todo, key=lambda k: -['sp3', 'sp2', 'sp1', 'tongue', 'roof', 'low', 'nk', 'up', 'wing'].index(k)))))
    R = {k: R[k] for k in MK}
    if C: os.makedirs(D, exist_ok=True); pickle.dump(R, open(C, 'wb'))
    if len(sys.argv) > 1:
        nk = R['nk'][2:]
        for k, (ox, oy, o, G) in R.items(): Image.fromarray(o, 'RGBA').save(f'{D}/{k}.png'); Image.fromarray(G, 'RGBA').save(f'{D}/{k}G.png')
        def put(c, k, x, y, ang, gl=0):
            ox, oy, o, G = R[k]
            for A in ([o] if gl <= 0 else [o, G]):
                im = Image.new('RGBA', c.size); im.paste(Image.fromarray(A, 'RGBA'), (x - ox, y - oy)); im = im.rotate(-ang, Image.NEAREST, center=(x, y)); 
                if A is G: im.putalpha(im.getchannel('A').point(lambda t: int(t * gl)))
                c.alpha_composite(im)
        S = Image.new('RGBA', (690, 460), (38, 16, 20, 255))
        for (x, y, op, gl) in [(170, 130, 0, 0), (500, 130, 1, 0), (170, 350, 0.45, 0.5), (500, 350, 1.15, 1)]:
            c = Image.new('RGBA', S.size)
            for i, (k, dx, dy, a) in enumerate([('sp1', 44, -36, 58), ('sp1', 47, -26, 72), ('sp1', 48, -14, 86), ('sp2', 46, -2, 98), ('sp2', 42, 8, 110)]): put(c, k, x + dx, y + dy, a - 34 * op, gl)
            put(c, 'roof', x, y, 9 * op, gl); put(c, 'tongue', x, y, 5 - 30 * op, gl); put(c, 'low', x, y, 5 - 31 * op, gl); put(c, 'up', x, y, 9 * op, gl); S.alpha_composite(c)
        S.alpha_composite(Image.fromarray(nk[0], 'RGBA'), (20, 385)); g = Image.fromarray(nk[1], 'RGBA'); S.alpha_composite(Image.fromarray(nk[0], 'RGBA').crop((0, 0, 250, 72)), (440, 200)); S.alpha_composite(g.crop((0, 0, 250, 72)), (440, 200))
        S.convert('RGB').resize((1380, 920), 0).save(f'{D}/sheet.png')
    js = "'use strict';\n// The Last Dragon's parts, made by tools/dragon-parts.py: change that, not this. { name: [the point it's put down by, x and y, the picture] }. G: the light its seams give off\narxArt('arDragon', {\n" + ''.join(f"  {k}{s}: [{ox}, {oy}, '{base64.b64encode(png(A)).decode()}'],\n" for k, (ox, oy, o, G) in R.items() for s, A in (('', o), ('G', G))) + "});\n"
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'foes', 'ar-dragon-art.js'), 'w', newline='\n').write(js); print(len(js), {k: v[2].shape for k, v in R.items()})
