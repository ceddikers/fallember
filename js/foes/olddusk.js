'use strict';
// THE OLD DUSKWING (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with odw.
//
// The wyvern from the first act (js/wyvern.js), grown old: white along its back, one horn snapped, a finger that healed crooked, and wings so thin and so full of holes that the sun comes straight through
// them. The same neck, tail and beat of the wings. The drawing the user said yes to (tools/area6looks/duskwing.js) is what it's cut out of:
//   ODW_PT       the parts of that drawing, painted once in two sizes (odwParts): trunk (body and neck), head, jaw, tail, two legs, two arms
//   odwSkin      the skin of the wings, as cloth: eight pieces, each its own sheet of (how far down the finger, how far across), with its veins, its torn end and its holes
//   odwRig(p)    where everything is in a pose, in the drawing's own units (0, 0 is the middle of it, and it faces left)
//   odwInto(R, G, o)   lays all of that into a picture R: the skin with the sun behind it wherever the sun is, then the bones and the body, then the edge of light on them
//   odwDraw(q, G, o)   the same, straight onto the stage, any size, anywhere, and odwShade(q, G, o), its shadow (js/foes/olddusk-fx.js)
const ODW_S = 0.6, ODW_CX = 26, ODW_SUN = { x: 566, y: 172 };          // how big it is where it stands, how far behind its feet the middle of it hangs, and where the sun is
const ODW_R = { hide: a5R(['#040208', '#0b0714', '#161024', '#241a38', '#382a52', '#54427a', '#8472a4']), belly: a5R(['#0a0812', '#1a1626', '#302a3e', '#4a4258', '#6c6478', '#9a92a4']), horn: a5R(['#08060e', '#1a1620', '#342e3c', '#5a5262', '#8c8494', '#ccc4cc']), white: a5R(['#3c3850', '#7c7894', '#b8b6cc', '#eceaf6', '#ffffff']), bone: a5R(['#040208', '#0d0816', '#1a1228', '#2c203e', '#48365e', '#745c88']), maw: a5R(['#5a1408', '#a8381a', '#e8682a', '#ffa850']) };
const ODW_SKN = ['#16081a', '#2e0f20', '#561c28', '#86302c', '#b84c34', '#e07a40', '#f8ac5c', '#ffd88c', '#fff6d4'].map(PK), odwMix = (c, d, k) => { const j = 1 - k; return (((c & 255) * j + (d & 255) * k) | 0) | (((c >> 8 & 255) * j + (d >> 8 & 255) * k) | 0) << 8 | (((c >> 16 & 255) * j + (d >> 16 & 255) * k) | 0) << 16 | -16777216; };
// ---------------------------------------------------------------- the drawing's own numbers
const ODW_G = (() => {
  const O = L => L.map(([x, y]) => ({ x: x - 236, y: y - 100 }));
  const wing = (s, arm, f, side, sc, sd, holes) => {
    const A = O(arm), W = A[2], el = (a, b) => Math.atan2(a.y - b.y, s * (b.x - a.x)), F = f.map(q => a5Sp(O(q), 12, true).map(v => ({ o: s * (v.x - W.x), u: W.y - v.y })));
    return { s, S: A[0], e1: el(A[0], A[1]), l1: Math.hypot(A[1].x - A[0].x, A[1].y - A[0].y), e2: el(A[1], W), l2: Math.hypot(W.x - A[1].x, W.y - A[1].y), F, side: a5Sp(O(side), 12, true), arm: A, f: f.map(O), sc, sd, holes };
  };
  const WL = wing(-1, [[216, 80], [178, 46], [122, 21]], [[[122, 21], [86, 5], [44, 3], [5, 25]], [[122, 21], [94, 32], [76, 50], [60, 56], [20, 108]], [[122, 21], [112, 56], [92, 100], [67, 143]], [[122, 21], [138, 58], [138, 104], [128, 147]]], [[216, 80], [214, 102], [226, 126]], [0.2, 0.25, 0.23, 0.2], 1, [[0, 0.6, 0.55, 5], [0, 0.78, 0.3, 3], [1, 0.5, 0.42, 9.4], [1, 0.76, 0.7, 3.4], [1, 0.33, 0.6, 2.4], [2, 0.6, 0.5, 6], [2, 0.8, 0.28, 3], [3, 0.36, 0.3, 6.4], [3, 0.62, 0.36, 3.6]]);
  const WR = wing(1, [[252, 72], [286, 38], [331, 9]], [[[331, 9], [360, -7], [392, -4], [424, 18]], [[331, 9], [366, 28], [394, 62], [408, 104]], [[331, 9], [350, 46], [361, 90], [353, 134]], [[331, 9], [326, 46], [320, 88], [300, 130]]], [[252, 72], [260, 94], [258, 120]], [0.2, 0.24, 0.24, 0.18], 2, [[3, 0.72, 0.26, 4.4], [3, 0.3, 0.24, 3], [2, 0.5, 0.52, 6.6], [2, 0.75, 0.3, 3.4], [1, 0.46, 0.5, 6], [1, 0.72, 0.62, 3], [0, 0.6, 0.5, 4]]);
  return { WL, WR, neck: O([[230, 88], [215, 69], [194, 62], [176, 70], [163, 87], [153, 107]]), tail: O([[256, 122], [280, 142], [308, 149], [338, 140], [362, 139], [382, 150]]), l1: O([[236, 116], [212, 127], [204, 146], [196, 155]]), l2: O([[258, 122], [248, 146], [230, 158], [222, 164]]) };
})();
const odwAt = (S, t) => { const k = clamp(t, 0, 1) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(k)), f = k - i, a = S[i], b = S[i + 1]; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; };
// a piece of skin: t down the fingers, u from the first finger to the next. The last one's between a finger and its side, and hangs from the arm
function odwPane(A, B, arm, t, u) { const a = odwAt(A, t), b = odwAt(B, t); let x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u; if (arm) { const q = odwAt(arm, 1 - u), k = (1 - t) * (1 - t); x += k * (q.x - A[0].x - (B[0].x - A[0].x) * u); y += k * (q.y - A[0].y - (B[0].y - A[0].y) * u); } return { x, y }; }

// ================================================================ the skin. b: 0 nothing, 1 a hole, or its own light and dark (128 is none); v: how much of a vein
const ODW_TX = { lo: null, hi: null, q: [] };
function odwSheet(w, p, TT, UU) {
  const F = w.F.map(L => L.map(q => ({ x: w.arm[2].x + w.s * q.o, y: w.arm[2].y - q.u }))), arm = p === 3 ? a5Sp(w.arm, 12, true) : null, A = F[p], B = p < 3 ? F[p + 1] : w.side, sc = w.sc[p], sd = w.sd, b = new Uint8Array(TT * UU), V = new Uint8Array(TT * UU);
  const nick = [0.2, 0.34, 0.14, 0.26].map((d, i) => [d, 0.12 + 0.76 * hash2(i, p, sd + 60), 0.02 + 0.03 * hash2(i, p, sd + 61)]), end = u => { let m = 0; for (const [d, c, k] of nick) m = Math.max(m, d * Math.max(0, 1 - Math.abs(u - c) / k)); return 1 - sc * 4 * u * (1 - u) - 0.05 * flbNoise(u * 9, p * 3.1, sd + 50) - m; };
  const H = w.holes.map((h, i) => [h, i]).filter(([h]) => h[0] === p || Math.abs(h[0] - p) < 2).map(([h, i]) => { const k = h[0], a = F[k], c = k < 3 ? F[k + 1] : w.side; return Object.assign(odwPane(a, c, k === 3 ? a5Sp(w.arm, 12, true) : null, h[1], h[2]), { r: h[3], i }); });
  const hole = (x, y) => { let m = 9; for (const h of H) { const dx = x - h.x, dy = (y - h.y) * 0.8, d = Math.hypot(dx, dy); if (d > h.r * 1.7 + 3) continue; const a = Math.atan2(dy, dx); m = Math.min(m, d - h.r * (0.62 + 0.75 * flbNoise(3 + 1.6 * Math.cos(a), 3 + 1.6 * Math.sin(a), h.i + sd * 40))); } return m; };
  const E = []; for (let j = 0; j < UU; j++) E.push(end((j + 0.5) / UU));
  const vein = (side, t0, r, wd, s, len) => { let t = t0, u = side ? 1 : 0, X = -1, Y = -1; const du = (side ? -1 : 1) * 0.011; for (let i = 0; i < len; i++) { u += du; t += r * 0.011 * (1.2 - 0.5 * i / len) + 0.007 * (flbNoise(i * 0.16, t0 * 40, s) - 0.5); if (u < 0.01 || u > 0.99 || t > E[Math.min(UU - 1, u * UU | 0)] - 0.012) break; const x = t * TT, y = u * UU, c = Math.round(255 * wd * (1 - 0.6 * i / len)); if (X >= 0) { const n = Math.ceil(Math.max(Math.abs(x - X), Math.abs(y - Y))); for (let k = 0; k <= n; k++) { const q = Math.round(lerp(Y, y, k / n)) * TT + Math.round(lerp(X, x, k / n)); if (q >= 0 && q < V.length) V[q] = Math.max(V[q], c); if (wd > 0.8 && i < len * 0.4 && TT > 120 && q + TT < V.length) V[q + TT] = Math.max(V[q + TT], 128); } } X = x; Y = y; if (i > 5 && hash2(i, s, 77) > 0.9 && wd > 0.5) vein(side, t, r * 1.9, wd * 0.62, s + i * 7, len * 0.4); } };
  for (const side of [0, 1]) for (let i = 0; i < 8; i++) vein(side, 0.1 + 0.1 * i + 0.03 * hash2(i, p, sd + 70), 0.55 + 0.5 * hash2(i, p, sd + 71), i % 2 ? 0.7 : 1, sd * 1000 + p * 100 + i * 10 + side, 46);
  for (let j = 0; j < UU; j++) { const u = (j + 0.5) / UU, e = Math.min(u, 1 - u), fu = Math.floor(u * 40), hu = 3 * hash2(fu, p, 5), b0 = 0.7 * Math.sin(Math.PI * u) - 1.5 * Math.exp(-e / 0.035); for (let i = 0; i < TT; i++) {
    const t = (i + 0.5) / TT, z = E[j] - t; if (z < 0) continue; const q = odwPane(A, B, arm, t, u), hd = hole(q.x, q.y), k = j * TT + i; if (hd <= 0) { b[k] = 1; continue; }
    let v = b0 - 0.7 * Math.exp(-t / 0.12) + (flbNoise(u * 15 + p * 7, t * 2.6, sd + 80) - 0.5) * 1.9 + (hash2(fu, Math.floor(t * 9 + hu), sd + 81) - 0.5) * 0.7; if (hd < 1.3 || z < 0.012) v += 2.4; else if (hd < 2.6) v -= 0.8; b[k] = clamp(Math.round(128 + v * 22), 2, 255);
  } }
  return { w: TT, h: UU, b, v: V };
}

// ================================================================ the parts, painted at a size k. Each comes out as { w, h, ox, oy, k, px }
const ODW_PT = {
  tail(P, k) {
    const { hide, horn, white } = ODW_R, S = a5Sp(ODW_G.tail.map(q => P(q.x, q.y)), 8, true), n = S.length - 1, L = []; for (let j = 0; j < n; j++) L.push(['c', S[j], S[j + 1], k * lerp(9, 1.5, Math.pow(j / n, 0.7)), k * lerp(9, 1.5, Math.pow((j + 1) / n, 0.7))]); a5Mass(L, hide, { dir: 0.2, len: 6, grain: 0.3, amb: 0.12 }); odwFleck(S, 6 * k, 0.6 * k, Math.round(44 * k * k + 12), 21, white);
    for (let i = 3; i < n - 2; i += 3) { const a = S[i], h = k * (8 - 5 * i / n) * (0.5 + 0.7 * hash2(i, 1, 22)); if (hash2(i, 2, 22) < 0.14) continue; const g = k * (1 - i / n); a5Mass([['p', [{ x: a.x - 2.4 * k, y: a.y - 3.4 * g }, { x: a.x + 4 * k + h * 0.5, y: a.y - h - 5 * g }, { x: a.x + 3 * k, y: a.y - 2.4 * g }], 2 * k, 0.5]], horn, { grain: 0.1, amb: 0.3 }); }
    a5Mass([['p', a5Sp([P(144, 48), P(152, 46), P(159, 37, 1), P(158, 50), P(162, 63, 1), P(153, 57), P(144, 60, 1), P(147, 53)], 5), 2.4 * k, 0.7]], horn, { grain: 0.16, amb: 0.2, dir: 0.8 });
  },
  l1(P, k) { odwLeg(ODW_G.l1.map(q => P(q.x, q.y)), 11.4, k, 0, [[176, 11, 1], [150, 13, 1], [122, 12, 1], [90, 9, 1], [350, 6, -1]]); },
  l2(P, k) { odwLeg(ODW_G.l2.map(q => P(q.x, q.y)), 10, k, 1, [[172, 9, 1], [146, 10, 1], [112, 9, 1], [20, 5, -1]]); },
  // the deep chest, seen from in front and under it, and the long neck
  trunk(P, k) {
    const { hide, belly, horn, white } = ODW_R, N = a5Sp(ODW_G.neck.map(q => P(q.x, q.y)), 9, true), n = N.length - 1, L = [], R = z => k * lerp(15, 6.8, Math.pow(z, 0.72)); for (let j = 0; j < n; j++) L.push(['c', N[j], N[j + 1], R(j / n), R((j + 1) / n)]);
    const dors = (i, s) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, q = N[clamp(i, 0, n)]; return { x: q.x + (b.y - a.y) / l * s, y: q.y - (b.x - a.x) / l * s }; };
    for (let i = 3; i < n - 3; i += 4) { const z = i / n, h = k * (13 + 5 * Math.sin(z * 3)) * (0.5 + 0.7 * hash2(i, 1, 31)), a = dors(i - 2, -R(z) * 0.8), b = dors(i - 3, -R(z) - h), c = dors(i + 3, -R(z) * 0.8); if (hash2(i, 2, 31) < 0.1) continue; a5Mass([['p', a5Sp([{ x: a.x, y: a.y, c: 0 }, { x: b.x, y: b.y, c: 1 }, { x: c.x, y: c.y, c: 0 }], 5), 2.4 * k, 0.6]], hash2(i, 3, 31) > 0.3 ? white : horn, { grain: 0.2, dir: 1.2, len: 4, amb: 0.1 }); }
    a5Mass([...L, ['c', P(0, -10), P(8, 6), 21 * k, 16 * k], ['c', P(8, 6), P(20, 22), 15 * k, 10 * k], ['c', P(-10, -18), P(0, -8), 15 * k, 18 * k]], hide, { dir: 1, len: 7, grain: 0.26, amb: 0.08, folds: [{ p: [P(20, -16), P(16, -2), P(24, 12)], w: 5 * k, d: 0.3 }, { p: [P(-14, 0), P(-4, 12), P(10, 22)], w: 4 * k, d: 0.26 }] });
    a5Mass([['p', a5Sp([P(-22, -18), P(-22, -4), P(-14, 10), P(0, 21), P(12, 26), P(11, 17), P(0, 5), P(-8, -8), P(-13, -20)], 6), 6 * k, 0.6]], belly, { dir: 2.4, len: 9, grain: 0.18, amb: 0.1, tone: (x, y) => { const z = (((x * 0.55 + y * 0.84) / k % 6) + 6) % 6; return z < 1.1 ? -0.3 : z < 2.2 ? 0.12 : 0; } });
    const F = [], Lb = []; for (let i = 4; i <= n; i++) F.push(dors(i, R(i / n) * 0.5)); for (let i = 1; i < F.length; i++) Lb.push(['c', F[i - 1], F[i], R(i / n) * 0.44, R((i + 1) / n) * 0.44]); a5Mass(Lb, belly, { grain: 0.1, amb: 0.08, tone: (x, y) => { let b = 1e9, z = 0; for (let i = 0; i < F.length; i++) { const d = (F[i].x - x) ** 2 + (F[i].y - y) ** 2; if (d < b) { b = d; z = i; } } return z % 3 === 0 ? -0.3 : 0.04; } });
    prPart(); for (let i = 0, m = Math.round(330 * Math.min(1, k * k * 0.7 + 0.12)); i < m; i++) { const j = 2 + Math.floor(hash2(i, 1, 33) * (n - 2)), z = Math.pow(hash2(i, 2, 33), 0.5), q = dors(j, -R(j / n) * (0.12 + 0.86 * z)), c = z * 3 + hash2(i, 3, 33) * 1.6; prDot(q, white.t[clamp(Math.floor(c), 0, 4)]); if (k > 1) { prDot({ x: q.x + 1, y: q.y }, white.t[clamp(Math.floor(c - 1), 0, 4)]); if (z > 0.7) prDot({ x: q.x, y: q.y + 1 }, white.t[0]); } }
  },
  // the skull. Everything on it is so far along the snout, and so far off it
  head(P, k) {
    const { hide, horn, white } = ODW_R, u0 = castAt(P(-84, 6), 132), q = (a, s, c) => { const z = u0(a * k, s * k); return c ? { x: z.x, y: z.y, c } : z; };
    a5Mass([['c', P(-89, 3), P(-99, -5), 3.4 * k, 3 * k], ['c', P(-99, -5), P(-106, -14), 3 * k, 2.6 * k]], horn, { grain: 0.1, amb: 0.12 }); a5Mass([['p', [P(-109, -13), P(-109, -18), P(-106.6, -16), P(-105, -19.4), P(-103, -15)], 1.4 * k, 0.8]], white, { grain: 0, amb: 0.4 });          // (the snapped one)
    for (const [a, s, l] of [[-3, -5, 13], [-6, -1, 11], [-7, 4, 9]]) a5Mass([['c', q(a, s), q(a - l, s - 5), 2.2 * k, 0.6 * k]], horn, { grain: 0, amb: 0.16 });
    a5Mass([['p', a5Sp([q(-8, 1), q(-5, 8), q(5, 10.6), q(12, 9.4), q(18, 6), q(30, 5.6), q(37, 5.4), q(42, 2, 1), q(41, -2.6, 1), q(28, -2.6), q(14, -3), q(2, -5)], 6), 5 * k, 0.95]], hide, { dir: 2.3, len: 6, grain: 0.24, amb: 0.14, folds: [{ p: [q(6, 6.6), q(16, 3.6), q(34, 3)], w: 2.6 * k, d: 0.34 }] });
    a5Mass([['p', a5Sp([q(3, 11, 1), q(9, 9.6), q(17, 5.4, 1), q(11, 6), q(4, 7.6)], 5), 2 * k, 0.9]], horn, { grain: 0.1, amb: 0.2 });          // (the brow)
    for (const [a, l] of [[38, 4.6], [33, 3.2], [27, 3.8], [18, 3]]) a5Mass([['c', q(a, -2), q(a - 0.6, -2 - l), k, 0.3]], white, { grain: 0, amb: 0.5 }); prDot(q(39, 3.4), PK('#020106')); prPart(); for (let i = 0; i < 16; i++) prDot(q(-6 + 12 * hash2(i, 1, 35), 5 + 5 * hash2(i, 2, 35)), white.t[1 + Math.floor(3 * hash2(i, 3, 35))]);
    // the eye: it's the brightest thing on it, so it's put down a dot at a time
    prPart(); if (k > 1) for (const [a, s, c] of [[6.6, 2.6, '#1c0408'], [7.6, 3.8, '#1c0408'], [7.8, 1.8, '#3c0a0a'], [8.8, 4.4, '#1c0408'], [8.6, 3.2, '#e8501c'], [8.8, 2.2, '#c83c18'], [9.6, 3.6, '#ffb050'], [9.8, 2.6, '#fff4c8'], [10, 1.6, '#e8501c'], [10.8, 3.4, '#ffb050'], [10.8, 2.4, '#fff4c8'], [11, 1.4, '#c83c18'], [11.8, 3, '#ff8a3a'], [12, 2, '#ffd080'], [12.8, 2.4, '#e8501c'], [13, 1.4, '#c83c18'], [13.8, 1.8, '#c83c18'], [14.8, 1.2, '#3c0a0a']]) { const z = q(a, s); prDot(z, PK(c)); prDot({ x: z.x + 1, y: z.y }, PK(c)); } else { const z = q(10.4, 2.8); for (const [x, y, c] of [[-2, 0, '#3c0a0a'], [-1, 0, '#e8501c'], [0, 0, '#fff4c8'], [1, 0, '#ffb050'], [2, 1, '#c83c18'], [0, 1, '#ffb050'], [1, 1, '#e8501c'], [-1, -1, '#1c0408'], [0, -1, '#3c0a0a'], [1, -1, '#1c0408']]) prDot({ x: z.x + x, y: z.y + y }, PK(c)); }
    const S = a5Sp([P(-85, 1), P(-91, -13), P(-92, -30), P(-85, -47), P(-72, -59)], 8, true), m = S.length - 1, C = []; for (let j = 0; j < m; j++) C.push(['c', S[j], S[j + 1], k * lerp(4.4, 0.6, j / m), k * lerp(4.4, 0.6, (j + 1) / m)]); a5Mass(C, horn, { grain: 0.1, amb: 0.14, tone: (x, y) => { let b = 1e9, z = 0; for (let i = 0; i < S.length; i++) { const d = (S[i].x - x) ** 2 + (S[i].y - y) ** 2; if (d < b) { b = d; z = i; } } return z % 3 === 0 ? -0.24 : 0.06; } });
  },
  jaw(P, k) {
    const { belly, white, maw } = ODW_R, u0 = castAt(P(-84, 6), 132), q = (a, s, c) => { const z = u0(a * k, s * k); return c ? { x: z.x, y: z.y, c } : z; };
    a5Mass([['p', a5Sp([q(-1, -3), q(12, -9), q(26, -13.6), q(35, -14.4, 1), q(36, -11.6, 1), q(24, -8), q(12, -4)], 5), 3 * k, 0.8]], belly, { grain: 0.16, amb: 0.1, dir: 2.3 }); a5Mass([['c', q(3, -4.4), q(17, -5.8), 1.8 * k, 1.5 * k]], maw, { grain: 0.1, amb: 0.34 }); for (const [a, l] of [[33, 3], [23, 2.6]]) a5Mass([['c', q(a, -11.6 + (33 - a) * 0.36), q(a, -11.6 + (33 - a) * 0.36 + l), 0.9 * k, 0.3]], white, { grain: 0, amb: 0.5 });
  },
  aL(P, k) { odwArm(ODW_G.WL.arm.map(q => P(q.x, q.y)), k); }, aR(P, k) { odwArm(ODW_G.WR.arm.map(q => P(q.x, q.y)), k); },
};
function odwFleck(S, w0, w1, n, sd, R) { prPart(); for (let i = 0; i < n; i++) { const k = hash2(i, 1, sd), j = Math.min(S.length - 2, Math.floor(k * (S.length - 1))), a = S[j], b = S[j + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, s = lerp(w0, w1, k) * (0.25 + 0.75 * hash2(i, 2, sd)), x = a.x + (b.y - a.y) / L * s, y = a.y - (b.x - a.x) / L * s, c = R.t[1 + Math.floor(hash2(i, 3, sd) * 3.4)]; prDot({ x, y }, c); if (w0 > 6) prDot({ x: x + 1, y }, c); } }
function odwLeg([h, n, a, f], r, k, far, toes) { const R = ODW_R.hide, H = ODW_R.horn; r *= k; a5Mass([['c', h, n, r, r * 0.62], ['c', n, a, r * 0.62, r * 0.38]], R, { dir: 1.2, len: 7, grain: 0.26, amb: far ? 0.06 : 0.13 }); a5Mass([['c', a, f, r * 0.4, r * 0.46]], R, { grain: 0.2, amb: far ? 0.08 : 0.16 }); for (const [g, l, c] of toes) { const u = castAt(f, g), m = u(l * k), v = castAt(m, g - 26 * c), e = v(l * k * 0.45); a5Mass([['c', u(0), m, r * 0.3, r * 0.24]], R, { grain: 0.1, amb: 0.2 }); a5Mass([['c', m, e, 1.7 * k, 1.2 * k], ['c', e, castAt(e, g - 60 * c)(l * k * 0.42), 1.2 * k, 0.4 * k]], H, { grain: 0, amb: 0.34 }); } }
function odwArm([s, e, r], k) { const R = ODW_R.hide; a5Mass([['c', s, e, 9 * k, 5.4 * k], ['c', e, r, 5.6 * k, 3.4 * k], ['c', e, e, 6 * k, 6 * k]], R, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 7, grain: 0.24, amb: 0.12 }); a5Mass([['c', r, r, 4 * k, 4 * k]], R, { grain: 0.1 }); const a = { x: r.x - 9 * k, y: r.y - 5 * k }; a5Mass([['c', r, a, 2.4 * k, 1.8 * k], ['c', a, { x: r.x - 17 * k, y: r.y - k }, 1.8 * k, 0.5 * k]], ODW_R.horn, { grain: 0, amb: 0.3 }); }
const ODW_BX = { tail: [16, 10, 170, 72], l1: [-68, 0, 18, 88], l2: [-46, 6, 40, 92], trunk: [-104, -74, 44, 46], head: [-126, -64, -62, 50], jaw: [-120, -4, -76, 48], aL: [-140, -86, -6, -4], aR: [2, -100, 104, -10] };
function odwPart(n, k) { const [x0, y0, x1, y1] = ODW_BX[n].map(v => v * k); prBegin(x0, y0, x1, y1); ODW_PT[n]((x, y, c) => ({ x: x * k, y: y * k, c }), k); const { w, h, SW, col, ox, oy } = PR, px = new Uint32Array(w * h); for (let y = 0; y < h; y++) px.set(col.subarray(y * SW, y * SW + w), y * w); return { w, h, ox, oy, k, px }; }
// everything, small now (it's needed at once) and big a piece at a time while the fight goes on
function odwNeed(big) {
  const T = ODW_TX; if (!T.lo) { T.lo = { sk: [], k: ODW_S }; for (const w of [ODW_G.WL, ODW_G.WR]) for (let p = 0; p < 4; p++) T.lo.sk.push(odwSheet(w, p, 96, 60)); for (const n in ODW_PT) T.lo[n] = odwPart(n, ODW_S); }
  if (!T.hi) { T.hi = { sk: [], k: 1.6 }; T.q = []; for (const w of [ODW_G.WL, ODW_G.WR]) for (let p = 0; p < 4; p++) T.q.push(() => T.hi.sk.push(odwSheet(w, p, 208, 132))); for (const n in ODW_PT) T.q.push(() => { T.hi[n] = odwPart(n, 1.6); }); }
  if (big) while (T.q.length) T.q.shift()(); return T;
}

// ================================================================ where everything is. Units of the drawing; angles in degrees, clockwise from the right, as the drawing has them
const ODW_NK = { rest: [231.7, 198.4, 156, 127.4, 116.6], out: [200, 184, 170, 160, 152], up: [262, 246, 212, 172, 140], low: [196, 166, 158, 172, 182] }, ODW_NL = [24.2, 22.1, 19.7, 21.4, 22.4], ODW_TA = [39.8, 14, -16.7, -2.4, 28.8], ODW_TL = [31.2, 28.9, 31.3, 24, 22.8];
const ODW_LG = { l1: { l: [26.4, 20.6, 12], a: [[142, 24, 10], [112, 68, 104], [155.4, 112.8, 131.6], [174, 160, 166]] }, l2: { l: [26, 21.6, 10], a: [[128, 22, 12], [96, 66, 104], [112.6, 146.3, 143.1], [160, 158, 162]] } };          // (tucked back, hanging, as in the drawing, kicked out in front)
const odwGo = (o, a, l) => ({ x: o.x + Math.cos(a * D2R) * l, y: o.y + Math.sin(a * D2R) * l });
// one beat of its wings, as the young one's (js/wyvern.js wyvBeat): down fast and hard, the body heaved up on it, and slowly up again with the hands half shut
function odwBeat(p) { const a = p.fa || 0; if (a <= 0) return { a: 0, flex: p.flx || 0, lag: p.lag || 0, bob: 0, dang: 0 }; const b = wyvBeat(p.ph || 0); return { a: b.a * a, flex: clamp(b.flex * a + (p.flx || 0), 0, 1.2), lag: b.lag * a + (p.lag || 0), bob: b.bob * a, dang: b.dang * a }; }
function odwRig(p) {
  const bt = odwBeat(p), la = (p.ln || 0) + bt.bob * -3, c = Math.cos(la * D2R), s = Math.sin(la * D2R), B = q => ({ x: q.x * c - q.y * s, y: q.x * s + q.y * c }), sw = p.sw || 0;
  // the neck: what it's like in the drawing, or stretched out in front, or drawn up and back, or laid along the ground
  const w = [p.no || 0, p.nu || 0, p.nl || 0], N = [B(ODW_G.neck[0])]; let hd = 132 + la * 0.4 + (p.hd || 0); for (let i = 0; i < 5; i++) { let a = ODW_NK.rest[i]; const r = a; a += (ODW_NK.out[i] - r) * w[0] + (ODW_NK.up[i] - r) * w[1] + (ODW_NK.low[i] - r) * w[2]; a += la * (1 - 0.12 * i) + (p.nw || 0) * Math.sin(i * 0.9 + 0.6) - bt.bob * 2.2 * (i / 4); N.push(odwGo(N[i], a, ODW_NL[i] * (1 + 0.12 * w[0]))); }
  const T = [B(ODW_G.tail[0])]; for (let i = 0; i < 5; i++) T.push(odwGo(T[i], ODW_TA[i] + la * (1 - 0.1 * i) - (p.tl || 0) * (0.4 + 0.22 * i) - (p.tc || 0) * i * 0.35 + (2 + 3.4 * i) * Math.sin((p.tm || 0) / 12 * 1.5 - i * 0.7) * (p.tq == null ? 1 : p.tq) - bt.dang * 5 * (i / 4) + sw * i * 0.5, ODW_TL[i]));
  const leg = (n, v) => { const D = ODW_LG[n], h = B(ODW_G[n][0]), k = clamp(v, -1, 2) + 1, i = Math.min(2, Math.floor(k)), f = k - i, L = [h]; for (let j = 0; j < 3; j++) L.push(odwGo(L[j], lerp(D.a[i][j], D.a[i + 1][j], f) + la * 0.8 + bt.dang * (4 + 5 * j) - sw * 0.8, D.l[j])); return L; };
  const wing = (W, sg) => {
    const far = W.s < 0 ? odwBeat(Object.assign({}, p, { ph: (p.ph || 0) - 0.05 })) : bt, wa = (p.wa || 0) + sg * (p.wb || 0) + (far.a > 0 ? 30 : 74) * far.a, S = B(W.S), e1 = W.e1 + (wa + la * W.s * -1) * D2R, e2 = W.e2 + (wa * (wa > 0 ? 0.9 : 1.06) + (p.wl || 0) - 46 * far.flex + la * -W.s) * D2R, go = (o, e, l) => ({ x: o.x + W.s * Math.cos(e) * l, y: o.y - Math.sin(e) * l }), E = go(S, e1, W.l1), H = go(E, e2, W.l2 * (1 - 0.14 * clamp(far.flex, 0, 1)));
    const ws = (p.ws == null ? 1 : p.ws) * (1 - 0.42 * clamp(far.flex, 0, 1)) * (1 + 0.12 * Math.max(0, far.lag)), F = W.F.map((L, i) => { const d = (wa * 0.62 + (p.wf || 0) + sg * (p.wg || 0) + 20 * far.lag - 14 * far.flex + (i - 1.2) * 30 * (1 - ws) + la * -W.s) * D2R, co = Math.cos(d), si = Math.sin(d), g = 1 - 0.1 * clamp(far.flex, 0, 1); return L.map(q => ({ x: H.x + W.s * (q.o * co - q.u * si) * g, y: H.y - (q.o * si + q.u * co) * g })); });
    return { W, S, E, H, F, arm: a5Sp([S, E, H], 12, true), side: W.side.map(B), bil: (p.wo || 0) + 7 * far.lag - 3 * far.flex };
  };
  return { la, N, hd, jw: p.jw || 0, T, l1: leg('l1', p.l1 || 0), l2: leg('l2', p.l2 || 0), WL: wing(ODW_G.WL, 1), WR: wing(ODW_G.WR, -1), B, bob: bt.bob, sx: p.sx == null ? 1 : p.sx };
}

// ================================================================ laying it into a picture. R: { w, h, sw (how long a row is), col, id }
// a triangle: three corners { x, y, u, v }. fn(i, u, v, x, y) puts down one dot
function odwTri(R, a, b, c, fn) {
  const D = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y); if (Math.abs(D) < 1e-6) return; const ux = ((b.u - a.u) * (c.y - a.y) - (c.u - a.u) * (b.y - a.y)) / D, uy = ((c.u - a.u) * (b.x - a.x) - (b.u - a.u) * (c.x - a.x)) / D, vx = ((b.v - a.v) * (c.y - a.y) - (c.v - a.v) * (b.y - a.y)) / D, vy = ((c.v - a.v) * (b.x - a.x) - (b.v - a.v) * (c.x - a.x)) / D;
  const y0 = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y) - 0.5)), y1 = Math.min(R.h - 1, Math.ceil(Math.max(a.y, b.y, c.y) - 0.5) - 1);
  for (let y = y0; y <= y1; y++) {
    const Y = y + 0.5; let l = 1e9, r = -1e9; if ((a.y > Y) !== (b.y > Y)) { const X = a.x + (Y - a.y) / (b.y - a.y) * (b.x - a.x); if (X < l) l = X; if (X > r) r = X; } if ((b.y > Y) !== (c.y > Y)) { const X = b.x + (Y - b.y) / (c.y - b.y) * (c.x - b.x); if (X < l) l = X; if (X > r) r = X; } if ((c.y > Y) !== (a.y > Y)) { const X = c.x + (Y - c.y) / (a.y - c.y) * (a.x - c.x); if (X < l) l = X; if (X > r) r = X; }
    const x0 = Math.max(0, Math.ceil(l - 0.5)), x1 = Math.min(R.w - 1, Math.ceil(r - 0.5) - 1); if (x1 < x0) continue; let u = a.u + (x0 + 0.5 - a.x) * ux + (Y - a.y) * uy, v = a.v + (x0 + 0.5 - a.x) * vx + (Y - a.y) * vy; for (let x = x0, i = y * R.sw + x0; x <= x1; x++, i++, u += ux, v += vx) fn(i, u, v, x, y);
  }
}
// a strip of a painted part, bent. rest: where its middle runs in the drawing; now: where it runs. a, b: how far it reaches to either side
const odwNorm = L => L.map((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (b.y - a.y) / l, y: -(b.x - a.x) / l }; });
function odwBend(R, X, rest, now, a, b, fn) { const n = odwNorm(rest), m = odwNorm(now), k = X.k, P = (i, s, w) => { const r = rest[i], q = X.at(now[i].x + m[i].x * s * w, now[i].y + m[i].y * s * w); q.u = (r.x + n[i].x * s * w) * k - X.ox; q.v = (r.y + n[i].y * s * w) * k - X.oy; return q; }; for (let i = 1; i < rest.length; i++) { const A = P(i - 1, 1, a[i - 1]), B = P(i - 1, -1, b[i - 1]), C = P(i, 1, a[i]), D = P(i, -1, b[i]); odwTri(R, A, B, C, fn); odwTri(R, B, D, C, fn); } }
// how bright the sun makes the skin, so many dots from it
const ODW_LT = new Float32Array(900); for (let i = 0; i < 900; i++) { const d = i / 1.6; ODW_LT[i] = 1.5 + 4.7 * Math.exp(-d / 125) + (d < 14 ? 2.6 : 1.5 * Math.exp(-(d - 14) / 13)); }
// G: a rig. o: x y where the middle of it is in the picture, S how big, mx 1 as drawn or -1 turned round, rot; sun { x, y } in the picture; big: the fine sheets; li: how much light there is (1); ids: the first part number to use; dim
function odwInto(R, G, o) {
  const T = o.big ? odwNeed(true).hi : odwNeed().lo, S = o.S, mx = (o.mx || 1) * G.sx, ro = (o.rot || 0) * D2R, co = Math.cos(ro) * S, si = Math.sin(ro) * S, at = o.at || ((x, y) => { x *= mx; return { x: o.x + x * co - y * si, y: o.y + x * si + y * co }; }), { col, id } = R, sun = o.sun || ODW_SUN, li = o.li == null ? 1 : o.li, i0 = o.ids || 2, SK = i0, BD = i0 + 1, lit = ODW_LT, nR = ODW_SKN.length - 1, gl = o.gl || 0;
  // the skin
  const pane = (W, wi) => { const nt = o.big ? 12 : 8, nu = o.big ? 6 : 4; for (let p = 0; p < 4; p++) {
    const t = T.sk[wi * 4 + p], A = W.F[p], B = p < 3 ? W.F[p + 1] : W.side, arm = p === 3 ? W.arm : null, P = [], bx = W.bil * W.W.s * 0.35, by = W.bil; for (let j = 0; j <= nu; j++) for (let i = 0; i <= nt; i++) { const z = i / nt, u = j / nu, q = odwPane(A, B, arm, z, u), k = Math.sin(Math.PI * u) * z, w = at(q.x - bx * k, q.y - by * k); w.u = z * t.w; w.v = u * t.h; P.push(w); }
    const tb = t.b, tv = t.v, tw = t.w, th = t.h, fn = o.flat ? (i, u, v) => { const b = tb[(v < 0 ? 0 : v >= th ? th - 1 : v | 0) * tw + (u < 0 ? 0 : u >= tw ? tw - 1 : u | 0)]; if (b >= 2) id[i] = SK; else if (b && !id[i]) id[i] = 9; } : (i, u, v, x, y) => { const U = u < 0 ? 0 : u >= tw ? tw - 1 : u | 0, V = v < 0 ? 0 : v >= th ? th - 1 : v | 0, k = V * tw + U, b = tb[k]; if (b < 2) return; const dx = x - sun.x, dy = y - sun.y, d = Math.sqrt(dx * dx + dy * dy), n = lit[d > 899 ? 899 : d | 0] * li + gl + (b - 128) / 22 - tv[k] / 255 * (1.9 + (d < 160 ? 1.3 * (1 - d / 160) : 0)); let c = Math.floor(n + bayer(x, y) * 0.98); c = c < 0 ? 0 : c > nR ? nR : c; col[i] = ODW_SKN[c]; id[i] = SK; };
    for (let j = 0; j < nu; j++) for (let i = 0; i < nt; i++) { const a = j * (nt + 1) + i, b = a + 1, c = a + nt + 1, d = c + 1; odwTri(R, P[a], P[b], P[c], fn); odwTri(R, P[b], P[d], P[c], fn); }
  } };
  const put = t => (i, u, v) => { if (u < 0 || v < 0 || u >= t.w || v >= t.h) return; const c = t.px[(v | 0) * t.w + (u | 0)]; if (c) { col[i] = c; id[i] = BD; } }, X = t => ({ at, k: t.k, ox: t.ox, oy: t.oy });
  // a finger: bone, thickest at its knuckles, light down the side of it that's nearer the sun
  const bone = (L, w0, w1, sd) => { const Q = L.map(q => at(q.x, q.y)), C = ODW_R.bone.t; let run = 0; for (let j = 1; j < Q.length; j++) { const a = Q[j - 1], b = Q[j], l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(l * 1.5)), ex = (b.x - a.x) / (l || 1), ey = (b.y - a.y) / (l || 1), z0 = (j - 1) / (Q.length - 1); for (let i = 0; i < n; i++) { const f = i / n, z = z0 + f / (Q.length - 1), kn = Math.max(0, 1 - Math.abs(((z * 3) % 1) - 0.98) * 9) * (z < 0.9 ? 1 : 0), w = Math.max(0.55, S * lerp(w0, w1, z) * (1 + 0.5 * kn)), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, r = Math.ceil(w); run += l / n; for (let v = -r; v <= r; v++) { if (Math.abs(v) > w) continue; const X0 = Math.floor(x - ey * v), Y0 = Math.floor(y + ex * v); if (X0 < 0 || Y0 < 0 || X0 >= R.w || Y0 >= R.h) continue; const e = v / (w + 0.01) * ((sun.x - x) * -ey + (sun.y - y) * ex > 0 ? 1 : -1), c = clamp(Math.floor(1.5 + 1.7 * e + 1.2 * kn + (hash2(run / 3 | 0, v, sd) - 0.5) * 1.6 + bayer(X0, Y0)), 0, 5), k = Y0 * R.sw + X0; col[k] = C[c]; id[k] = BD; } } } };
  pane(G.WR, 1); pane(G.WL, 0);
  for (const [W, n, sd] of [[G.WL, 'aL', 3], [G.WR, 'aR', 5]]) { W.F.forEach((L, i) => bone(L.filter((q, j) => j % 3 === 0 || j === L.length - 1), 2.5, 0.7, sd + i)); const t = T[n], A = W.W.arm, ext = (a, b, l) => { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: b.x + (b.x - a.x) / d * l, y: b.y + (b.y - a.y) / d * l }; }, rs = [ext(A[1], A[0], 9), A[0], A[1], A[2], ext(A[1], A[2], 19)], nw = [ext(W.E, W.S, 9), W.S, W.E, W.H, ext(W.E, W.H, 19)]; odwBend(R, X(t), rs, nw, [10, 10, 9, 11, 11], [10, 10, 9, 11, 11], put(t)); }
  // the tail, and the blade on the end of it
  { const t = T.tail, sm = L => { const Q = a5Sp(L, 3, true), a = Q[Q.length - 2], b = Q[Q.length - 1], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; Q.push({ x: b.x + (b.x - a.x) / d * 24, y: b.y + (b.y - a.y) / d * 24 }); return Q; }, r = sm(ODW_G.tail), n = r.length - 1; odwBend(R, X(t), r, sm(G.T), r.map((q, i) => (i > n - 2 ? 16 : lerp(17, 9, i / n))), r.map((q, i) => (i > n - 2 ? 16 : lerp(11, 4, i / n))), put(t)); }
  const leg = (n, L) => { const t = T[n], Q = K => { const d0 = Math.hypot(K[1].x - K[0].x, K[1].y - K[0].y) || 1, d2 = Math.hypot(K[3].x - K[2].x, K[3].y - K[2].y) || 1, e = l => ({ x: K[2].x + (K[3].x - K[2].x) / d2 * l, y: K[2].y + (K[3].y - K[2].y) / d2 * l }); return [{ x: K[0].x - (K[1].x - K[0].x) / d0 * 13, y: K[0].y - (K[1].y - K[0].y) / d0 * 13 }, K[1], K[2], e(9), e(40)]; }; odwBend(R, X(t), Q(ODW_G[n]), Q(L), [14, 10, 8, 26, 26], [14, 10, 8, 26, 26], put(t)); };
  leg('l2', G.l2);
  // the neck bends; the rest of the trunk only tips
  { const t = T.trunk, r = a5Sp(ODW_G.neck, 3, true), m = a5Sp(G.N, 3, true), n = r.length - 1, da = r.map((q, i) => lerp(15, 6.8, Math.pow(i / n, 0.72)) + 2), db = r.map((q, i) => lerp(15, 6.8, Math.pow(i / n, 0.72)) + 21), f = put(t), i0 = 1, nr = odwNorm(r), nm = odwNorm(m), C = (x, y) => { const q = G.B({ x, y }), z = at(q.x, q.y); z.u = x * t.k - t.ox; z.v = y * t.k - t.oy; return z; }, E = (s, w) => { const q = at(m[i0].x + nm[i0].x * s * w, m[i0].y + nm[i0].y * s * w); q.u = (r[i0].x + nr[i0].x * s * w) * t.k - t.ox; q.v = (r[i0].y + nr[i0].y * s * w) * t.k - t.oy; return q; };
    const V = [E(-1, db[i0]), C(44, -44), C(44, 46), C(-6, 46), C(-34, 24), C(-34, -4), E(1, da[i0] + 6)]; for (let i = 1; i < V.length - 1; i++) odwTri(R, V[0], V[i], V[i + 1], f); odwBend(R, X(t), r.slice(i0), m.slice(i0), da.slice(i0), db.slice(i0), f); }
  leg('l1', G.l1);
  // the head, on the end of the neck, and the jaw on the head
  const box = (t, hx, hy, tx, ty, d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R), x0 = t.ox / t.k, y0 = t.oy / t.k, x1 = x0 + t.w / t.k, y1 = y0 + t.h / t.k, C = (x, y) => { const dx = x - hx, dy = y - hy, z = at(tx + dx * c - dy * s, ty + dx * s + dy * c); z.u = (x - x0) * t.k; z.v = (y - y0) * t.k; return z; }, a = C(x0, y0), b = C(x1, y0), e = C(x0, y1), f = C(x1, y1), g = put(t); odwTri(R, a, b, e, g); odwTri(R, b, f, e, g); }, e = G.N[5], hr = G.hd - 132, n5 = { x: -83, y: 7 };
  { const c = Math.cos(hr * D2R), s = Math.sin(hr * D2R), j = { x: -84, y: 6 }, dx = j.x - n5.x, dy = j.y - n5.y; box(T.jaw, j.x, j.y, e.x + dx * c - dy * s, e.y + dx * s + dy * c, hr - 17 * G.jw); } box(T.head, n5.x, n5.y, e.x, e.y, hr);
  if (o.flat) return;
  // light: gold along whatever faces the sun, a little blue on the side that faces the open sky
  const hot = PK('#fff0c0'), wm = PK('#ffb868'), sky = PK('#8ca0e8'), x0 = Math.max(1, o.b ? o.b[0] : 0), y0 = Math.max(1, o.b ? o.b[1] : 0), x1 = Math.min(R.w - 2, o.b ? o.b[2] : R.w), y1 = Math.min(R.h - 2, o.b ? o.b[3] : R.h), W = R.sw, on = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < R.w && y < R.h && id[y * W + x] === BD; }, rk = o.rim == null ? 1 : o.rim, K = o.big ? 1.4 : 1;
  const pend = []; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
    if (id[i] !== BD) continue; const dx = sun.x - x, dy = sun.y - y, D = Math.sqrt(dx * dx + dy * dy) || 1, ex = dx / D * K, ey = dy / D * K; let e = !on(x + ex, y + ey) ? 1 : !on(x + ex * 2, y + ey * 2) ? 2 : !on(x + ex * 3.2, y + ey * 3.2) ? 3 : 0;
    if (e) { if (hash2((x + y) / 4 | 0, (y - x) / 6 | 0, 12) > 0.12) pend.push(i, D < 122 ? hot : wm, (e === 1 ? 0.86 : e === 2 ? 0.5 : 0.2) * rk); } else { e = !on(x - ex, y - ey) ? 1 : !on(x - ex * 2, y - ey * 2) ? 2 : 0; if (e && hash2((x + y) / 4 | 0, (y - x) / 6 | 0, 12) > 0.3) pend.push(i, sky, (e === 1 ? 0.5 : 0.2) * rk); }
  }
  for (let j = 0; j < pend.length; j += 3) col[pend[j]] = odwMix(col[pend[j]], pend[j + 1], pend[j + 2]);
}

// ================================================================ how it stands. h: how high the middle of it hangs. fa: how much it's beating its wings, wa wb: how far up they are, and one more than the other; wl wf ws wo: the hands, the fingers, how wide they're spread, the wind in them
// no nu nl: the neck out, up, along the ground; hd the head, jw the jaw; l1 l2: its legs, -1 tucked away, 0 hanging, 1 ready, 2 kicked out; tl tc: the tail, up and curled; sx: turned round
const ODW_B = Object.assign({}, EDG_STAND, { bx: 0, h: 84, ln: 0, fa: 1, wa: -4, wb: 0, wl: 0, wf: 0, wg: 0, ws: 1, wo: 0, no: 0, nu: 0, nl: 0, nw: 0, hd: 0, jw: 0, l1: 0.5, l2: 0.3, tl: 0, tc: 0, tq: 1, sx: 1, gl: 0, ph: 0, flx: 0, lag: 0, lean: 0, tip: 0, drop: 0 }), ODW_POSES = {};
{
  const W = (n, o, m) => { ODW_POSES[n] = Object.assign({}, ODW_B, m && ODW_POSES[m], o); };
  W('idle', {}); W('guard', { no: 0.35, nl: 0.2, jw: 0.5, h: 80, hd: 6, l1: 0.9, l2: 0.6, tl: 8 }); W('hurt', { fa: 0.2, wa: 26, wf: 10, ln: 12, nu: 0.8, hd: 26, jw: 1, l1: 1.2, l2: 1, tl: 26, tc: 20 });
  // down on the ground, on its knuckles, with everything it has left
  W('daze', { h: 41, fa: 0, wa: -30, wl: -34, wf: 16, ws: 0.62, ln: -4, nl: 0.75, no: 0.1, hd: 26, jw: 0.4, l1: 0.1, l2: 0, tl: -14, tc: -16, tq: 0.5 });
  // about to go, and gone: everything down in one stroke
  W('gather', { h: 72, fa: 0, wa: 34, wf: 6, ln: 6, nu: 0.35, hd: 10, l1: 0.2, l2: 0.1, tl: -8 }); W('heave', { h: 100, fa: 0, wa: -66, wl: -8, wf: -4, ln: -8, no: 0.3, l1: -0.4, l2: -0.5, tl: -10 }); W('gone', { hid: 1 });
  W('up', { h: 86, fa: 0, wa: 36, wf: 12, ws: 1.08, ln: 4, nu: 0.4, hd: 14, jw: 0.6, l1: 0.5, l2: 0.4, tl: -6 }); W('dn', { h: 100, fa: 0, wa: -72, wl: -10, wf: -2, ln: -7, no: 0.35, jw: 0.2, l1: 0, l2: -0.2, tl: 10 });
  // open as wide as it goes, in front of the light
  W('wide', { h: 96, fa: 0, wa: 16, wf: 14, ws: 1.16, ln: 2, nu: 0.55, hd: 12, jw: 1, l1: 0.8, l2: 0.6, tl: 4 }); W('swing', { h: 104, fa: 0, wa: -58, wl: -16, wf: 6, ln: -9, no: 0.6, hd: 6, jw: 0.7, l1: 0.2, l2: 0, tl: 16 });
  W('rise', { h: 112, fa: 0.4, wa: 8, nu: 0.7, hd: 18, l1: 0.2, l2: 0 });
  // on the wing: going, coming, with its claws out in front, and over the top of you
  W('away', { fa: 1, wa: -4, ws: 1.06, no: 1, hd: 40, ln: -16, l1: -1, l2: -1, tl: -6 }); W('glide', { fa: 0, wa: 4, wf: 6, ws: 1.14, no: 0.9, hd: 38, ln: -12, l1: -0.8, l2: -1, tl: -4 });
  W('claw', { h: 40, fa: 0, wa: 34, wf: 16, ws: 1.1, ln: 15, nu: 0.5, no: 0.3, hd: 8, jw: 1, l1: 2, l2: 1.9, tl: 20 }); W('over', { fa: 0, wa: -20, wf: 8, ws: 1.16, ln: -10, no: 0.8, hd: 24, jw: 0.5, l1: 1.5, l2: 1.1, tl: 10 });
  W('thrown', { h: 58, fa: 0, wa: 42, wf: 26, ws: 1.05, ln: 24, nu: 0.9, hd: 32, jw: 1, l1: 1.3, l2: 1.7, tl: 24, tc: 14 }); W('fall', { h: 84, fa: 0, wa: 28, wl: 6, ws: 0.84, ln: 8, nl: 0.3, no: 0.3, l1: 0.2, l2: 0, tl: -16 }); W('brake', { h: 88, fa: 0, wa: -60, wl: -8, ws: 1.1, ln: 10, nu: 0.3, l1: 0.9, l2: 0.7, tl: 8 }); W('edge', { h: 90, fa: 0.6, wa: 12, no: 0.4, sx: 0.2, l1: 0, l2: -0.2 });
  // its tail, drawn back and let go
  W('tailA', { fa: 0, wa: 10, ws: 1.1, no: 0.9, hd: 34, ln: -6, l1: -0.7, l2: -0.9, tl: 46, tc: 30, tq: 0.3 }); W('tailB', { fa: 0, wa: -26, ws: 1.1, no: 0.9, hd: 34, ln: -16, l1: -0.6, l2: -0.8, tl: -52, tc: -20, tq: 0.2 });
  // folded up, on its way down. Down. Standing there. Looking at him
  W('fold', { fa: 0, wa: 50, wb: 90, wl: 25, wf: 60, wg: 70, ws: 0.2, no: 1, hd: 42, ln: -10, l1: -1, l2: -1, tl: 0, tq: 0.2 }); W('land', { h: 38, fa: 0, wa: 40, wf: 18, ws: 1.12, ln: 4, nl: 0.5, no: 0.2, hd: 10, jw: 1, l1: 0.7, l2: 0.6, tl: 30, tc: 10 });
  W('stand', { h: 48, fa: 0, wa: -22, wl: -40, wf: 20, ws: 0.62, ln: 4, nu: 0.7, hd: 6, l1: 0.3, l2: 0.1, tl: -8, tc: -10, tq: 0.6 }); W('look', { h: 45, fa: 0, wa: -26, wl: -38, wf: 18, ws: 0.6, ln: 0, no: 0.55, nl: 0.35, hd: 14, l1: 0.3, l2: 0.1, tl: -12, tc: -14, tq: 0.5 });
  W('lie', { h: 32, fa: 0, wa: -40, wl: -30, wf: 24, ws: 0.7, ln: -8, nl: 1, hd: 34, l1: -0.4, l2: -0.6, tl: -20, tc: -20, tq: 0.3 });
}
function odwPaint(p, st) {
  odwNeed();          // (before anything's begun: getting its parts ready paints in the same place)
  const v = st.a5V, S = ODW_S, H = p.h + 9 * odwBeat(p).bob, cx = p.bx - ODW_CX, G = odwRig(p); prBegin(cx - 170, -H - 150, cx + 170, -H + 104); const R = { w: PR.w, h: PR.h, sw: PR.SW, col: PR.col, id: PR.id };
  // (the sprite's drawn facing the other way and the stage turns it round, so the sun's put where it'll be when it has)
  const fl = !v || p.fl > 0.5, X = v ? v.x : 494, Y = v ? v.y + (v.lift || 0) : 288, sx = fl ? X - ODW_SUN.x : ODW_SUN.x - X; if (v) { v.odwG = G; v.odwH = H; v.odwX = X + (fl ? -cx : cx); v.odwF = fl; }
  odwInto(R, G, { x: cx - PR.ox, y: -H - PR.oy, S, mx: -1, sun: { x: sx - PR.ox, y: ODW_SUN.y - Y - PR.oy }, gl: p.gl }); PR.cur = 4; PR.nr[2] = 1; PR.nr[3] = 1; PR.noOut = 1;
}
{ const o0 = prOutline; prOutline = function () { if (PR.noOut) { PR.noOut = 0; return; } return o0.apply(this, arguments); }; }          // (no dark line round it: there'd be one round every hole)
a6Art('olddusk', 3, ODW_POSES, odwPaint, { piv: 84, hitY: 74, hitX: 14, hz: 30, stride: 200, lit: null, smooth: { hold: { wa: 5, h: 2, ln: 1 } },
  live(p, q, k) {
    // it hangs there, and looks at you. Now and then it shows its teeth
    p.nw += 7 * Math.sin(q * 0.55) * k; p.hd += (5 * Math.sin(q * 0.5 + 1) + 2 * Math.sin(q * 1.3)) * k; p.nu += (0.1 + 0.1 * Math.sin(q * 0.37)) * k; p.tl += 5 * Math.sin(q * 0.8) * k; p.tc += 8 * Math.sin(q * 0.6 + 2) * k; p.h += 3 * Math.sin(q * 0.7) * k;
    const c = ((q % 9.4) + 9.4) % 9.4, r = smooth(clamp((c - 5) / 0.7, 0, 1)) * (1 - smooth(clamp((c - 6.6) / 0.9, 0, 1))); p.jw += (0.1 + 0.1 * Math.sin(q * 1.1) + 0.9 * r) * k; p.no += 0.3 * r * k; p.hd -= 8 * r * k;
  },
  state(v, p, t, a) {
    if (typeof odwStand === 'function') odwStand(v, p, t);
    const F = View.F, S = v.odwC && v.odwC.F === F ? v.odwC : (v.odwC = { F, t, ph: 0.3, wa: p.wa, fx: 0, lg: 0 }), dt = clamp(t - S.t, 0, 0.06);
    // each beat a little bigger or smaller than the last. A stroke that's posed bends the wing the same way: the hand shuts on the way up, and the skin's left behind on the way down
    if (dt > 0) { S.ph += dt * 0.78; const w = (p.wa - S.wa) / dt * (1 - Math.min(1, p.fa)); S.fx += (clamp(w / 420, 0, 0.8) - S.fx) * Math.min(1, dt * 16); S.lg += (clamp(-w / 420, 0, 1.2) - S.lg) * Math.min(1, dt * 22); S.wa = p.wa; } S.t = t; p.ph = S.ph; p.flx = S.fx; p.lag = S.lg;
    // somebody's come up to it with a sword: it drops to meet them
    const A = F.act, near = A && A.actor.side === 'hero' && A.target === v.u && !(A.move || {}).ranged && !v.u.down; v.odwLo = lerp(v.odwLo || 0, near ? 1 : 0, 1 - Math.exp(-dt * 7)); p.h = lerp(p.h, Math.min(p.h, 62), v.odwLo); if (v.odwLo > 0.01 && p.fa > 0) { p.fa = lerp(p.fa, p.fa * 0.4, v.odwLo); p.wa = lerp(p.wa, Math.max(p.wa, 24), v.odwLo); }          // its wings are up out of the way when somebody's in under them
  },
  art: { mass: 2.6, tall: 176, wide: 120, camTall: 176, face: { x: 18, y: -80, size: 54 }, shoulder: () => ({ x: 6, y: -86 }), hurt: (h, p) => ({ fa: 0.3, wa: p.wa + 22, ln: p.ln + (h && h.down ? -14 : 14), nu: Math.min(1, p.nu + 0.7), hd: p.hd + 22, jw: 1, l1: 1.3, l2: 1, tl: p.tl + 22, h: p.h + 4 }) } });
