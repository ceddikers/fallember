# THREE POTS: the mana stones, cut here once and kept as one small picture (2026-12-24, the user: "make the visuals for mana look better overall").
#   python tools/gem-art.py          writes tools/threepots-stones.js (the picture inside it) and, to look at, docs/look/mana-stones.png
#
# Every stone is a drop, cut from flat planes. Light goes in at the front, is thrown about by the back and comes out again, red, green and blue each bent a
# little differently: that is where the sparkle comes from, nobody painted it. The stone for loose mana is made TURNS times, the light a step further round
# each time, so a gleam can pass over it. A price is the same stone in a brass setting with a calm dark middle, so the number on it can be read.
import base64, io, json, os
from multiprocessing import Pool
import numpy as np
from PIL import Image

DOTS, SS, TURNS, HOTS = 10, 3, 12, 6          # dots to a unit of the screen, finer still while drawing, steps of the light
VIOLET = [(24, 6, 34), (62, 16, 96), (118, 38, 176), (176, 78, 240), (222, 146, 255), (255, 206, 248), (255, 250, 255)]
SMOKE = [(16, 11, 18), (38, 28, 44), (66, 52, 74), (98, 82, 106), (134, 116, 142), (184, 168, 190), (230, 220, 234)]
BRASS = [(40, 18, 8), (104, 60, 22), (182, 124, 50), (240, 192, 104), (255, 246, 208)]
IRON = [(22, 14, 18), (54, 42, 46), (92, 76, 78), (140, 122, 120), (206, 190, 184)]
RED = [(48, 8, 10), (120, 24, 20), (206, 62, 42), (255, 128, 96), (255, 220, 200)]
LINE = (20, 7, 22)

def ramp(R, v):
    R = np.array(R, float); f = np.clip(v, 0, 0.99999) * (len(R) - 1); i = f.astype(int); u = (f - i)[..., None]; return R[i] + (R[i + 1] - R[i]) * u
def sm(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def unit(v): v = np.array(v, float); return v / np.linalg.norm(v)
def dot(a, b): return (a * b).sum(-1)

# a drop: a point above, round below. n: how many flats go round it
def drop(w, h, n):
    r, cy = w / 2, h - w / 2; A = np.arccos(r / cy); P = [(r - 0.015 * w, 0), (r + 0.015 * w, 0)]
    for i in range(n + 1): q = -np.pi / 2 + A + (2 * np.pi - 2 * A) * i / n; P.append((r + np.cos(q) * r, cy + np.sin(q) * r))
    return P
# its edges, each as (a, b, c): a x + b y + c is how far inside it a dot lies
def edges(P):
    L = []
    for i, a in enumerate(P):
        b = P[(i + 1) % len(P)]; dx, dy = b[0] - a[0], b[1] - a[1]; l = np.hypot(dx, dy)
        if l > 1e-6: L.append((-dy / l, dx / l, (a[0] * dy - a[1] * dx) / l))
    return np.array(L)

def light(d, ph):          # a window up on the left, a lamp low on the right, a thin line above; ph: how far round they have gone
    a, b, c = unit([-0.55 + 0.5 * np.sin(ph), -0.62 + 0.3 * np.cos(ph), 0.62]), unit([0.75 + 0.2 * np.cos(ph * 2), 0.35 + 0.3 * np.sin(ph), 0.5]), unit([0.1, -0.95, 0.25])
    return 0.04 + 1.05 * sm(0.62, 0.92, d @ a) + 0.65 * sm(0.78, 0.96, d @ b) + 0.35 * sm(0.7, 0.98, d @ c) + 0.14 * np.maximum(0, d[..., 2])
def bend(d, n, e):
    c1 = -dot(d, n); s = 1 - e * e * (1 - c1 * c1); ok = s >= 0; q = e * c1 - np.sqrt(np.maximum(s, 0)); return e * d + q[..., None] * n, ok
# (docs/ui-kit.md: never blue. Where the bent light would come out blue or green, it is turned towards rose and gold)
def warm(c): r, g, b = c[:, 0], c[:, 1], c[:, 2]; g = np.minimum(g, 0.35 * r + 0.65 * np.minimum(r, g) + 14); r = np.maximum(r, np.maximum(0.70 * b, g)); return np.stack([r, g, b], -1)
def bounce(d, n): return d - 2 * dot(d, n)[..., None] * n

def trace(x, y, E, rim, m, inset, ph):          # what each dot of the front sees, for red, green and blue, and the shine on its face
    sC, sB = 0.9, 0.95; T = inset * sC; N, D, up = [], [], []
    for a, b, c in E: q = c - rim; N += [np.array([-sC * a, -sC * b, 1]) / np.hypot(sC, 1), np.array([-sB * a, -sB * b, -1]) / np.hypot(sB, 1)]; D += [sC * q / np.hypot(sC, 1), sB * q / np.hypot(sB, 1)]; up += [1, 0]
    N.append(np.array([0, 0, 1.0])); D.append(T); up.append(1); N, D, up = np.array(N), np.array(D), np.array(up)
    F = up == 1; zs = np.stack([(D[i] - N[i][0] * x - N[i][1] * y) / N[i][2] for i in np.where(F)[0]], -1); k = zs.argmin(-1); n0 = N[np.where(F)[0][k]]; z = zs.min(-1); see = np.broadcast_to(unit([0.10, 0.06, -1]), n0.shape)
    shine = light(bounce(see, n0), ph); flat = n0[:, 2] > 0.999; out = []
    for ior in (1.62, 1.72, 1.84):
        p = np.stack([x, y, z], -1); d, _ = bend(see, n0, 1 / ior); th = np.ones(len(x)); v = np.zeros(len(x)); far = np.zeros(len(x))
        for _ in range(7):
            e = d @ N.T; s = np.where(e > 1e-6, (D - p @ N.T) / np.where(e > 1e-6, e, 1), 1e9); s = np.where(s > 1e-5, s, 1e9); j = s.argmin(-1); t = np.minimum(s.min(-1), 50); far += t; p = p + d * t[:, None]; n = N[j]
            o, ok = bend(d, -n, ior); c0 = np.abs(dot(d, n)); f = np.where(ok, 0.07 + 0.93 * (1 - c0) ** 4, 1.0); back = o * np.array([1, 1, -1]); g = np.where(up[j] == 1, light(o, ph), 0.05 + 0.28 * light(back, ph)); v += np.where(ok, th * (1 - f) * g, 0); th = th * f; d = bounce(d, n)
        out.append((v + th * 0.08) * np.exp(-far / m * 0.1))
    return np.stack(out, -1), shine, flat

# kind: lit, cup, bad (a cup you'd need and haven't got), tag (a price), dead (a price you can't pay)
def stone(kind, w, h, ph=0.0, ring=0.0, flats=7, claws=False):
    R = DOTS * SS; pad = 1; W, H = int(np.ceil((w + 2 * pad) * DOTS)), int(np.ceil((h + 2 * pad) * DOTS)); Y, X = np.mgrid[0:H * SS, 0:W * SS]; X, Y = (X + 0.5) / R - pad, (Y + 0.5) / R - pad; m = min(w, h)
    smooth, cut = edges(drop(w, h, 44)), edges(drop(w, h, flats)); ds = (smooth[:, 0] * X[..., None] + smooth[:, 1] * Y[..., None] + smooth[:, 2]); near = ds.argmin(-1); di = ds.min(-1); ink = 0.5; rim = ink + ring + 0.35 if ring else 0.0
    dc = (cut[:, 0] * X[..., None] + cut[:, 1] * Y[..., None] + cut[:, 2]).min(-1); col = np.zeros(X.shape + (3,)); a = np.zeros(X.shape); metal = {'dead': IRON, 'bad': RED}.get(kind, BRASS)
    if ring: a[di > 0] = 1; col[di > 0] = LINE
    else: a[dc > -0.45] = 1; col[dc > -0.45] = LINE
    if ring:          # (the setting: a round bar of metal, lit from above)
        M = (di > ink) & (di < ink + ring); u = (di[M] - ink) / ring; e = smooth[near[M]]; tilt = np.cos(np.clip(u, 0, 1) * np.pi); up = np.sqrt(np.maximum(0, 1 - tilt ** 2)); l = (e[:, 0] * 0.42 + e[:, 1] * 0.72) * tilt + up * 0.55; col[M] = ramp(metal, 0.18 + 0.72 * np.clip(l, 0, 1.1) + 0.06 * tilt)
    body = (di > rim) if ring else (dc > 0)
    if kind in ('cup', 'bad'):
        u = Y[body] / h; deep = 0.42 + 0.58 * sm(0, m * 0.2, di[body] - rim); low = sm(0.5, 1, u); base = np.array([(30, 14, 34), (56, 24, 72)]) if kind == 'cup' else np.array([(48, 10, 12), (96, 22, 20)]); col[body] = (base[0] + (base[1] - base[0]) * low[:, None]) * deep[:, None]
    else:
        q = body & (dc > (rim if ring else 0) + 1e-4); x, y = X[q], Y[q]; inset = m * (0.15 if kind != 'lit' else 0.19); v, shine, flat = trace(x, y, cut, rim, m, inset, ph); dd = dc[q] - rim; u = y / h; side = (x / w - 0.5)
        pool = sm(0.3, 1.0, u + side * 0.35)          # (light gathers low in it, away from the window)
        if kind == 'lit':
            val = 0.26 + 0.52 * v + 0.30 * pool[:, None] - 0.10 * sm(0.5, 0.0, u)[:, None]; c = np.stack([ramp(VIOLET, val[:, i])[:, i] for i in range(3)], -1); s = sm(0.75, 1.05, shine) * np.where(flat, 0.35, 0.85); c = c + (255 - c) * s[:, None]
        else:
            P = VIOLET if kind == 'tag' else SMOKE; mid = sm(inset * 0.5, inset * 1.15, dd)[:, None]; k = 1.0 if kind == 'tag' else 0.62; edge = 0.20 + 0.66 * v + 0.12 * pool[:, None]; calm = 0.13 + 0.17 * pool[:, None] + 0.10 * v; val = (edge * (1 - mid) + calm * mid) * k; c = np.stack([ramp(P, val[:, i])[:, i] for i in range(3)], -1); s = sm(0.75, 1.05, shine) * np.where(flat, 0.05, 0.8) * (1 if kind == 'tag' else 0.25); c = c + (255 - c) * s[:, None]
        col[q] = warm(c); gap = body & ~q; col[gap] = LINE if not ring else (40, 14, 54)
        if ring: sh = body & (di < rim + 0.55); col[sh] *= (0.45 + 0.55 * ((di[sh] - rim) / 0.55))[:, None]          # (the setting's shadow on it)
    if claws:
        r = w / 2; cy = h - r
        for cx, yy in [(r, 1.25)] + [(r + np.sin(t) * (r - ink - ring * 0.55), cy + np.cos(t) * (r - ink - ring * 0.55)) for t in (-1.08, 1.08)]:
            z = 1.18; dx, dy = X - cx, Y - yy; rr = np.hypot(dx, dy); M = rr < z + 0.35; col[M] = LINE; M = rr < z; nz = np.sqrt(np.maximum(0, 1 - (rr[M] / z) ** 2)); l = -dx[M] / z * 0.45 - dy[M] / z * 0.6 + nz * 0.6; col[M] = ramp(metal, 0.12 + 0.85 * np.clip(l, 0, 1.1)); a[rr < z + 0.35] = 1
    al = a.reshape(H, SS, W, SS).mean((1, 3)); lin = ((col ** 2) * a[..., None]).reshape(H, SS, W, SS, 3).mean((1, 3)); rgb = np.sqrt(lin / np.maximum(al, 1e-6)[..., None]); return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).round().astype(np.uint8), 'RGBA')

def main():
    here = os.path.dirname(os.path.abspath(__file__)); LW, LH, TW, TH = 13, 17.5, 18, 22
    J = [(f'lit{i}', ('lit', LW, LH, 2 * np.pi * i / TURNS)) for i in range(TURNS)] + [(k, (k, LW + 1.6, LH + 2, 0, 1.0)) for k in ('cup', 'bad')]
    J += [(f'tag{i}', ('tag', TW, TH, 2 * np.pi * i / HOTS, 1.35, 9, True)) for i in range(HOTS)] + [('dead', ('dead', TW, TH, 0, 1.35, 9, True))]
    with Pool(6) as P: S = [(n, im, a[1], a[2]) for (n, a), im in zip(J, P.starmap(stone, [a for _, a in J]))]
    x = y = row = 0; at = {}; wide = 1600
    for n, im, w, h in S:
        if x + im.width > wide: x, y, row = 0, y + row, 0
        at[n] = [x, y, im.width, im.height, w, h]; x += im.width; row = max(row, im.height)
    A = Image.new('RGBA', (wide, y + row)); [A.paste(im, tuple(at[n][:2])) for n, im, *_ in S]; b = io.BytesIO(); A.save(b, 'WEBP', quality=88, method=6, alpha_quality=95)
    js = "'use strict';\n// Made by tools/gem-art.py: don't change it by hand. The mana stones of Three Pots, all in one picture.\n// at: where each one is in it (x, y, w, h), and how large it is on the screen. PAD: the clear edge round each\nconst TPStones = { PAD: 1, DOTS: %d, turns: %d, hots: %d, at: %s,\n  src: 'data:image/webp;base64,%s' };\n" % (DOTS, TURNS, HOTS, json.dumps(at, separators=(',', ':')), base64.b64encode(b.getvalue()).decode())
    open(os.path.join(here, 'threepots-stones.js'), 'w', encoding='utf-8', newline='\n').write(js)
    bg = Image.new('RGBA', A.size, (27, 16, 21, 255)); bg.alpha_composite(A); out = os.path.join(here, '..', 'docs', 'look', 'mana-stones.png'); bg.convert('RGB').save(out); print(A.size, len(js) // 1024, 'KB')
if __name__ == '__main__': main()
