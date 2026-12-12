"""mkdragon.py: the dragon (area 2's last boss), redrawn from the user's own picture, look C of
docs/look/art-round2/dragon-concepts/dragon-look-ideas.png (picked 2026-12-12), into js/foes/dragon-tex.js.

He is redrawn, not shrunk: shrinking the picture smears its plates, cracks and teeth into each other. Two things are made:
 - the paint: each part (neck-torso-tail, head, jaw, near wing, four legs, two swords) as flat clean shapes of a few
   colours, with every line taken out. What a part hid (the flank under a leg) is painted in from the skin round it;
 - the lines: every plate edge, wing bone, vein, crack of fire and lit edge, traced from the picture as a path. The game
   draws them itself, one clean pixel wide, after he is bent, so they stay sharp in any pose. The eye, the teeth and the
   nostril are placed by hand (HAND below).
Places are in the picture's own pixels, from (1486, 20). Run: python tools/mkdragon.py
"""
import sys, base64, random
import numpy as np
from PIL import Image, ImageDraw
SRC = 'docs/look/art-round2/dragon-concepts/dragon-look-ideas.png'
W, H, KK = 676, 660, (0.28, 0.56)          # KK: the sizes he is painted at: the party's own pixel, and one half as big
im = Image.open(SRC).convert('RGB').crop((1486, 20, 1486 + W, 20 + H)); A = np.asarray(im).astype(float)
bg = np.median(A[:30, :200].reshape(-1, 3), 0); far = np.abs(A - bg).sum(2) > 20
g = Image.fromarray((far * 255).astype('uint8')).copy()
for y in range(0, H, 3):
    for x in range(0, W, 3):
        if g.getpixel((x, y)) == 0 and not far[max(0, y - 2):y + 3, max(0, x - 2):x + 3].any(): ImageDraw.floodfill(g, (x, y), 128)
fg = np.asarray(g) != 128
_m = Image.new('L', (W, H)); ImageDraw.Draw(_m).polygon([(298, 70), (360, 52), (440, 60), (400, 110), (330, 150), (300, 92)], fill=255); fg = fg | (np.asarray(_m) > 0)          # (shadow at the wing's wrist as dark as the sky: him, not a hole)
def poly(*p):
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(p, fill=255); return np.asarray(m) > 0

P = {}
P['wing'] = poly((146, 364), (152, 352), (172, 346), (186, 339), (215, 321), (245, 302), (272, 284), (276, 270), (280, 235), (286, 205), (287, 160), (283, 98), (262, 98), (245, 100),
    (245, 60), (262, 40), (290, 22), (330, 10), (676, 0), (676, 545), (630, 545), (446, 492), (424, 496), (418, 352), (352, 350), (306, 372), (302, 400), (284, 388), (274, 420),
    (271, 461), (258, 441), (234, 416), (205, 403), (172, 393), (160, 392), (150, 378))
P['farwing'] = poly((172, 352), (172, 330), (225, 200), (282, 145), (290, 160), (287, 205), (281, 235), (277, 270), (272, 285), (245, 303), (215, 322), (186, 340))
P['sword1'] = poly((118, 378), (126, 388), (143, 386), (150, 372), (158, 345), (176, 345), (176, 326), (160, 322), (178, 300), (170, 286), (158, 288), (148, 316), (130, 314), (132, 334), (143, 336))
P['sword2'] = poly((292, 452), (296, 464), (312, 462), (330, 425), (338, 446), (348, 446), (348, 418), (334, 414), (354, 394), (352, 380), (336, 382), (324, 406), (308, 400), (306, 420), (318, 424))
P['jaw'] = poly((0, 99), (14, 97), (22, 97), (27, 103), (44, 106), (62, 108), (76, 104), (90, 110), (92, 119), (84, 127), (74, 128), (58, 121), (45, 117), (26, 114), (25, 124), (18, 124), (0, 118))
P['head'] = poly((0, 60), (90, 50), (225, 50), (225, 84), (198, 148), (184, 145), (158, 129), (134, 124), (121, 127), (119, 143), (112, 142), (97, 138), (86, 136), (78, 124), (60, 118), (40, 112), (0, 100))
P['foreN'] = poly((104, 392), (112, 378), (124, 372), (142, 374), (154, 384), (158, 402), (157, 420), (150, 432), (152, 462), (156, 482), (174, 474), (174, 486), (160, 500), (168, 502), (150, 520),
    (136, 548), (124, 572), (124, 596), (110, 594), (116, 640), (74, 646), (36, 644), (36, 622), (50, 616.5), (70, 616), (84, 600), (94, 580), (96, 560), (108, 545), (116, 520), (122, 498), (126, 488), (118, 455), (112, 442), (102, 425), (100, 405))
P['foreF'] = poly((54, 410), (72, 440), (100, 458), (108, 466), (114, 482), (112, 500), (108, 515), (90, 545), (82, 570), (84, 594), (74, 594), (72, 615), (50, 617), (36, 622), (36, 642), (0, 642), (0, 620), (40, 606), (52, 580), (60, 540), (68, 500), (66, 460))
P['hindN'] = poly((268, 462), (270, 438), (284, 428), (304, 432), (318, 444), (324, 474), (323, 512), (340, 516), (354, 532), (360, 548), (374, 540), (378, 572), (378, 644), (310, 644), (312, 616), (344, 606), (350, 580), (344, 560), (318, 550), (298, 548), (286, 532), (284, 512), (276, 492))
P['hindF'] = poly((206, 640), (206, 520), (220, 500), (230, 482), (237, 483), (238, 506), (246, 506), (247, 487), (262, 494), (278, 502), (286, 514), (262, 526), (280, 536), (304, 552), (304, 580), (290, 600), (290, 640))
ORDER = ['sword1', 'sword2', 'jaw', 'head', 'wing', 'farwing', 'foreN', 'hindN', 'foreF', 'hindF']
own = np.zeros((H, W), bool); M = {}
for n in ORDER: M[n] = fg & P[n] & ~own; own |= M[n]
M['body'] = fg & ~own
# what lies hidden: where the body goes on under them, and each leg's top inside it
HID = {
    'body': [poly((96, 368), (128, 360), (158, 366), (200, 392), (240, 408), (270, 418), (322, 442), (345, 472), (338, 503), (300, 503), (268, 498), (230, 478), (190, 466), (150, 466), (115, 462), (95, 440)),
             poly((88, 104), (126, 100), (136, 128), (134, 146), (84, 144))],
    'foreF': [poly((60, 415), (100, 415), (108, 466), (70, 450))],
    'hindF': [poly((236, 440), (282, 440), (290, 512), (240, 520), (230, 486))],
    'foreN': [poly((124, 372), (142, 374), (150, 386), (122, 388))],
    'hindN': [poly((290, 448), (318, 440), (322, 470), (296, 470))],
}

# ---------------------------------------------------------------- finding the lines
def gk(s,o):
    r=int(3*s+1.5); x=np.arange(-r,r+1); g=np.exp(-x*x/(2*s*s)); g/=g.sum()
    return g if o==0 else -x/s**2*g if o==1 else (x*x/s**4-1/s**2)*g
def conv(a,k,ax):
    r=len(k)//2; p=np.pad(a,[(r,r) if i==ax else (0,0) for i in range(2)],mode='edge'); out=np.zeros_like(a)
    for i,v in enumerate(k): out+=v*(p[i:i+a.shape[0],:] if ax==0 else p[:,i:i+a.shape[1]])
    return out
def G(a,s,oy=0,ox=0): return conv(conv(a,gk(s,oy),0),gk(s,ox),1)
def ridge(a,s):
    yy,xx,xy=G(a,s,2,0),G(a,s,0,2),G(a,s,1,1); t=np.sqrt(((xx-yy)/2)**2+xy**2); m=(xx+yy)/2; return (m+t)*s*s,(m-t)*s*s
def thin(m):
    m=m.copy(); m[0]=m[-1]=0; m[:,0]=m[:,-1]=0
    while True:
        ch=False
        for st in (0,1):
            P=[np.roll(m,sh,(0,1)).astype(int) for sh in ((1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1),(0,1),(1,1))]
            B=sum(P); A=sum(((P[i]==0)&(P[(i+1)%8]==1)).astype(int) for i in range(8)); a,b=(P[0]*P[2]*P[4],P[2]*P[4]*P[6]) if st==0 else (P[0]*P[2]*P[6],P[0]*P[4]*P[6])
            d=m&(B>=2)&(B<=6)&(A==1)&(a==0)&(b==0)
            if d.any(): m&=~d; ch=True
        if not ch: return m
def hyst(v,hi,lo,ok):
    L=(v>lo)&ok; H=(v>hi)&ok
    while True:
        g=H.copy()
        for dy in(-1,0,1):
            for dx in(-1,0,1): g|=np.roll(H,(dy,dx),(0,1))
        g&=L
        if (g==H).all(): return H
        H=g
def trace(m,minlen):
    pts={tuple(p) for p in np.argwhere(m)}; N8=[(0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)]
    def nb(p):
        out=[]
        for d in N8:
            q=(p[0]+d[0],p[1]+d[1])
            if q in pts:
                if d[0] and d[1] and ((p[0]+d[0],p[1]) in pts or (p[0],p[1]+d[1]) in pts): continue
                out.append(q)
        return out
    deg={p:len(nb(p)) for p in pts}; nodes=[p for p in pts if deg[p]!=2]; used=set(); out=[]
    for n in nodes:
        for q in nb(n):
            if (n,q) in used: continue
            path=[n,q]; used.add((n,q)); used.add((q,n))
            while deg[path[-1]]==2:
                w=[r for r in nb(path[-1]) if r!=path[-2]]
                if not w or (path[-1],w[0]) in used: break
                used.add((path[-1],w[0])); used.add((w[0],path[-1])); path.append(w[0])
            end=deg[path[0]]==1 or deg[path[-1]]==1
            if len(path)>=(minlen if end else 3): out.append([(x,y) for y,x in path])
    seen={(y,x) for p in out for x,y in p}
    for p in list(pts):
        if p in seen or deg[p]!=2: continue
        path=[p]; seen.add(p)
        while True:
            w=[r for r in nb(path[-1]) if r not in seen]
            if not w: break
            path.append(w[0]); seen.add(w[0])
        if len(path)>=minlen: out.append([(x,y) for y,x in path+[path[0]]])
    return out
def rdp(p,e):
    if len(p)<3: return p
    a,b=np.array(p[0],float),np.array(p[-1],float); d=b-a; L=np.hypot(*d); q=np.array(p,float)-a
    dist=np.abs(q[:,0]*d[1]-q[:,1]*d[0])/L if L>0 else np.hypot(q[:,0],q[:,1]); i=int(dist.argmax())
    return [p[0],p[-1]] if dist[i]<e else rdp(p[:i+1],e)[:-1]+rdp(p[i:],e)
A2=A.copy(); bgd=~fg; lum=A@[.3,.59,.11]
# off the body: filled from the nearest body tone, so the outline itself isn't taken for a line
f=fg.astype(float); w=G(f,4)+1e-6; fill=G(lum*f,4)/w; L0=np.where(fg,lum,fill)
R_,G_,B_=A[...,0],A[...,1],A[...,2]; warm=np.where(fg,np.clip(R_-1.15*B_-18,0,200),0)
inner=G(f,1.5)>0.9
hi,_=ridge(L0,1.5); dark=hyst(hi/(8+G(L0,5)*0.55),0.36,0.2,inner)
_,lo=ridge(warm,1.5); base=G(warm,7); hot=hyst(-lo*(base<62),17,8,fg)

# ---------------------------------------------------------------- the paint under the lines
def dil(m, n=1):
    for _ in range(n): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m
mx, mn = A.max(2), A.min(2); crack = hot & ((mx - mn) > 0.6 * mx) & (base < 62)
lines = dil(thin(dark), 2) | dil(crack, 1); keep = (fg & ~lines).astype(float); U = A.copy()
for s in (9, 4, 1.8):          # (filled from close by where there is paint close by, from further off where there isn't)
    w_ = G(keep, s); f_ = np.dstack([G(A[..., k] * keep, s) for k in range(3)]) / np.maximum(w_, 1e-6)[..., None]; good = w_ > (0 if s == 9 else 0.06)
    U = np.where((fg & lines & good)[..., None], f_, U)
def shrink(rgb, m, K):
    w, h = round(W * K), round(H * K); pm = np.dstack([rgb * m[..., None], m * 255.0])
    f = [np.asarray(Image.fromarray(pm[..., k].astype('float32'), 'F').resize((w, h), Image.BOX)) for k in range(4)]
    al = f[3] / 255; return np.dstack(f[:3]) / np.maximum(al, .01)[..., None], al > 0.45
def small(m, K): return np.asarray(Image.fromarray((m * 255).astype('uint8')).resize((round(W * K), round(H * K)), Image.BOX)) > 127
random.seed(5)
def grow(rgb, m, hole):
    """paints the hole from the skin round it, a pixel at a time, each the best match among near skin for what is already there"""
    rgb, known = rgb.copy(), m.copy(); hole = hole & ~known; src = {}; skin = [tuple(p) for p in np.argwhere(m)]; R = 2; h, w = known.shape
    inner = np.zeros_like(m); inner[R:-R, R:-R] = True
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1): inner &= np.roll(m, (dy, dx), (0, 1))
    S = np.argwhere(inner)
    while hole.any():
        pad = np.zeros_like(known)
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): pad |= np.roll(known, (dy, dx), (0, 1))
        edge = [tuple(p) for p in np.argwhere(hole & pad)]
        if not edge: break
        random.shuffle(edge)
        for y, x in edge:
            d = np.hypot(S[:, 0] - y, S[:, 1] - x); near = S[d < 46]; near = near if len(near) > 30 else S[np.argsort(d)[:400]]
            c = near[np.random.RandomState(y * 999 + x).randint(0, len(near), 140)]
            ex = [(src[q][0] + y - q[0], src[q][1] + x - q[1]) for q in ((y, x - 1), (y, x + 1), (y - 1, x), (y + 1, x)) if q in src]
            ex = [e for e in ex if R <= e[0] < h - R and R <= e[1] < w - R and inner[e]]
            c = np.array([tuple(q) for q in c] + ex * 1); kn = known[y - R:y + R + 1, x - R:x + R + 1]; tg = rgb[y - R:y + R + 1, x - R:x + R + 1]
            best, bv = None, 1e18
            for j, (cy, cx) in enumerate(c):
                v = (np.abs(rgb[cy - R:cy + R + 1, cx - R:cx + R + 1] - tg).sum(2) * kn).sum() * (0.82 if j >= 140 else 1)
                if v < bv: best, bv = (cy, cx), v
            rgb[y, x] = rgb[best]; src[(y, x)] = best
        for p in edge: known[p] = True; hole[p] = False
    return rgb, known


PARTS = ['body', 'head', 'jaw', 'wing', 'foreN', 'foreF', 'hindN', 'hindF', 'sword1', 'sword2']
def biggest(m):
    q = Image.fromarray((m * 255).astype('uint8')).copy(); best = (0, m)
    for y, x in np.argwhere(m):
        if q.getpixel((int(x), int(y))) == 255:
            ImageDraw.floodfill(q, (int(x), int(y)), 100); c1 = np.asarray(q) == 100; sz = int(c1.sum())
            if sz > best[0]: best = (sz, c1.copy())
            q.paste(0, mask=Image.fromarray((c1 * 255).astype('uint8')))
    return best[1]
def fire(c):
    r, g_, b = c[..., 0], c[..., 1], c[..., 2]; mx, mn = c.max(-1), c.min(-1); return (mx > 120) & (r == mx) & ((mx - mn) > 0.58 * mx) & (g_ >= b * 0.98) & (g_ > 0.26 * r)
def pal(px, n):
    u = np.unique((px // 5).astype(int), axis=0) * 5 + 2
    q = Image.fromarray(np.clip(np.concatenate([u, px[::3]]), 0, 255).astype('uint8').reshape(1, -1, 3)).quantize(n, method=Image.MEDIANCUT, kmeans=3, dither=0); return np.array(q.getpalette()[:n * 3]).reshape(-1, 3).astype(float)
def settle(ix, m):          # a pixel alone in its colour takes the one most of its neighbours have: clean shapes, no dust
    sh = ((0, 1), (0, -1), (1, 0), (-1, 0)); nb = np.stack([np.roll(ix, s, (0, 1)) for s in sh]); nm = np.stack([np.roll(m, s, (0, 1)) for s in sh]); same = ((nb == ix) & nm).sum(0)
    cnt = np.stack([((nb == nb[i]) & nm).sum(0) * nm[i] for i in range(4)]); bv = np.take_along_axis(nb, cnt.argmax(0)[None], 0)[0]; return np.where((same == 0) & (cnt.max(0) >= 2) & m, bv, ix)
def paint(K, ncold, nhot, sharp):
    L = {}
    for n in PARTS:
        rgb, m = shrink(U, M[n], K)
        for hp in HID.get(n, []): rgb, m = grow(rgb, m, small(hp, K))
        m = biggest(m); w_ = G(m * 1.0, 2.2) + 1e-5; bl = np.dstack([G(np.where(m, rgb[..., k], 0), 2.2) / w_ for k in range(3)])
        L[n] = (np.clip(rgb + sharp * (rgb - bl), 0, 255), m)
    allp = np.concatenate([c[m] for c, m in L.values()]); f = fire(allp); cold, ho = pal(allp[~f], ncold), pal(allp[f], nhot); ho = ho[np.argsort(ho @ [.3, .59, .11])]
    F0 = 1 + ncold; out = []
    for n, (c, m) in L.items():
        ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; c, mm = c[y0:y1, x0:x1], m[y0:y1, x0:x1]
        ix = np.where(fire(c), ((c[..., None, :] - ho) ** 2).sum(-1).argmin(-1) + F0, ((c[..., None, :] - cold) ** 2).sum(-1).argmin(-1) + 1)
        ix = np.where(mm, settle(ix, mm), 0).astype('uint8').ravel(); rle = bytearray(); i = 0
        while i < len(ix):
            j = i
            while j < len(ix) and ix[j] == ix[i] and j - i < 127: j += 1
            rle += bytes([ix[i]]) if j - i == 1 else bytes([128 + j - i, ix[i]])          # (a single pixel: its colour; a run: 128 + length, then the colour)
            i = j
        out.append(f"    {n}: {{ x: {x0}, y: {y0}, w: {x1 - x0}, h: {y1 - y0}, d: '{base64.b64encode(bytes(rle)).decode()}' }},")
    P_ = np.concatenate([[[0, 0, 0]], cold, ho]); return f"  {{ K: {K}, F0: {F0}, pal: '{''.join('%02x%02x%02x' % tuple(int(v) for v in c) for c in P_)}',\n" + '\n'.join(out) + "\n  }"

# ---------------------------------------------------------------- the lines
# HAND: what the eye goes to first, placed by hand (part, kind, colour, points). kind 2: a colour of its own
HAND = [
    ('head', 2, '1a0814', (58, 82.5, 62, 81, 68, 80.8, 74, 82.4, 80, 84.5, 88, 85.5)), ('head', 2, 'b8686e', (57, 81, 60, 78.3, 68, 77.2, 75, 78.2, 82, 81)),          # the dark of the socket, the brow's lit edge over it
    ('head', 2, 'e8501c', (61.8, 84.2, 72, 84.2)), ('head', 2, 'ff8a28', (61.8, 86, 72.4, 86)), ('head', 2, 'd43a14', (63, 87.9, 71, 87.9)), ('head', 2, '7e2420', (62.5, 89.8, 68, 89.8)),          # the eye
    ('head', 2, 'ffc850', (65, 84.2, 68.4, 84.2)), ('head', 2, 'fff4c0', (65, 86, 68.4, 86)), ('head', 2, 'ffb040', (65.2, 87.9, 68, 87.9)), ('head', 2, 'c8502a', (59.5, 87.6, 59.7, 87.7)),
    ('head', 2, '120610', (13.5, 78.6, 20, 77.4)), ('head', 2, '8a6478', (6, 85, 7.5, 80, 11, 76.5, 16, 74, 21, 74.2)),          # the nostril, the snout's lit rim
    ('head', 2, 'e89a78', (26, 78, 37, 78.2, 48, 79.6)),          # the light along the top of the snout
    ('head', 2, '1a0814', (9, 88.6, 20, 89, 30, 90.4, 38, 92.4)), ('head', 2, 'b84420', (12, 88, 18, 88.6)),          # the upper lip
    *[('head', 2, 'ffd898', (x, y, x + 0.2, y + l)) for x, y, l in ((7.6, 89, 3), (15.8, 90, 1), (20.6, 91, 3), (26, 92, 2), (33.2, 92.5, 3.6), (44.8, 96, 2))],
    *[('jaw', 2, 'ffd898', (x, y, x + 0.2, y - l)) for x, y, l in ((10.8, 104, 1.8), (13.4, 104, 5), (20.6, 104, 4.6), (23, 104.4, 1.6))],
    ('jaw', 2, '9c5a5e', (8, 105.4, 18, 105.8, 28, 106)), ('jaw', 2, 'b87268', (22.6, 114, 22.6, 121)),          # the lower lip's lit edge, the spike under his chin
]
def length(p): return sum(np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(p, p[1:]))
near = {n: dil(M[n], 2) for n in PARTS}; LN = []
def part_of(x, y):
    for n in ['head', 'jaw', 'sword1', 'sword2', 'foreN', 'hindN', 'wing', 'foreF', 'hindF', 'body']:
        if M[n][min(H - 1, int(y)), min(W - 1, int(x))]: return n
    for n in PARTS:
        if near[n][min(H - 1, int(y)), min(W - 1, int(x))]: return n
eye = lambda x, y: 55 < x < 84 and 76 < y < 92; lip = lambda x, y: x < 50 and 72 < y < 122
for kind, set_, e in ((0, trace(thin(dark), 8), .7), (1, trace(thin(hot), 7), .6)):
    for p in set_:
        runs = []; own_ = [part_of(x, y) for x, y in p]
        for q, n in zip(p, own_):
            if n is None: continue
            if n in ('head', 'jaw') and (eye(*q) or lip(*q)): continue
            if runs and runs[-1][0] == n and max(abs(q[0] - runs[-1][1][-1][0]), abs(q[1] - runs[-1][1][-1][1])) < 4: runs[-1][1].append(q)
            else: runs.append([n, [q]])
        tot = length(p)
        if kind == 1 and tot < 12 and p[0][1] > 560: continue          # (the rungs between the rows of sparks on his shins)
        if kind == 0 and p[0][0] > 190 and p[0][1] < 100 and own_[0] == 'head': continue          # (the horn's thin end is too thin for a line)
        for n, r in runs:
            if len(r) < 4: continue
            r = rdp(r, e); pts = []
            for x, y in r:
                c = A[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1, 3); c = c[(c @ [.3, .59, .11]).argmax()]; pts.append((x + .5, y + .5, np.clip((c - c.mean()) * 1.12 + c.mean() * 1.04, 0, 255)))
            LN.append([n, kind, tot, pts])
hc = np.array([c for n, k, t, p in LN if k == 1 for _, _, c in p]); HP = pal(hc, 24); isf = fire(HP)
LN.sort(key=lambda l: (l[1], l[2])); js = []
for n, k, t, p in LN:
    js.append("['%s',%d,%d,[%s]]" % (n, k, round(t), ','.join('%g,%g%s' % (x, y, '' if k == 0 else ',%d' % ((HP - c) ** 2).sum(1).argmin()) for x, y, c in p)))
for n, k, c, p in HAND: js.append("['%s',2,99,[%s],'#%s']" % (n, ','.join('%g' % v for v in p), c))
open('js/foes/dragon-tex.js', 'w', encoding='utf-8', newline='').write("'use strict';\n// Made by tools/mkdragon.py from the user's own picture (look C, 2026-12-12). Don't edit by hand.\n"
    "const DRAGON_TEX = [\n" + ',\n'.join([paint(KK[0], 34, 18, .55), paint(KK[1], 42, 22, .35)]) + "\n];\n// the lines: [part, 0 dark / 1 lit or burning / 2 by hand, how long the whole line is, its points (x, y, and for 1 the colour)]\n"
    f"const DRAGON_HOT = '{''.join('%02x%02x%02x' % tuple(int(v) for v in c) for c in HP)}', DRAGON_HOTF = [{','.join(str(int(v)) for v in isf)}];\n"
    "const DRAGON_LINES = [\n" + ',\n'.join(js) + "\n];\n")
import os; print('js', os.path.getsize('js/foes/dragon-tex.js') // 1024, 'KB', len(js), 'lines')
