'use strict';
// THE OLD MAMMOTH: the body (docs/plan/87-arena-stone-fire-sky.md 1.5). Moves: ar-mammoth-moves.js. What its hits and steps do to the road: ar-mammoth-fx.js.
//
// It's as big as the picture. The head, an ear, the back and a leg are painted ahead of time with the road (js/fields-arena-road.js, FIELDS.arroad.parts). The tusks and the trunk are drawn live, pixel by pixel (arTube, ar-draw.js).
// The head, back, legs and tusks belong to the place (FIELD_ANIM, behind everybody's shadows). The trunk is where an enemy stands, and that's what gets hit. While a tusk's swinging, the tusks come out in front.
//
// Its pose is a set of numbers (mmRest), and each attack moves them with keys (MM_KEYS). In stage px:
//   hx hy   how far its head is from where it hangs · tn which way it's turned (+ to our right) · ln its lean · br how full its chest is · eye 0 shut, 1 open
//   x1 y1 … x5 y5   the trunk, five points from its root down · tf 1 the trunk goes in front of everybody · fk 1 the tusks do
//   ax ay aw   its left front foot (the sole), aw how much of the leg is there · bx by bw the right one
//   uy 0 on the cliff, 50 with the road on its tusks (it's behind the road then, and lower) · sa sb its two shoulders, as far up as they go · ta tb the tusk tips in front · sl tl the piece of road: down by, tipped by · go how far it's walked off
//   rr how far up on its back legs (0 to 1) · sy the middle of its two soles, over everybody · cl nothing of its tusks is drawn below this (they've gone into the road) · tc the same for the trunk (it's behind the road)
const MM_C = [404, 110], MM_F = 400, MM_PZ = 135;          // (MM_PZ: how far in the middle of its head is, that it turns round)
let MM_KIT = null;
const mmKit = () => MM_KIT || (MM_KIT = (() => {
  const un = (X, Y, z, r) => { const k = (MM_F - z) / MM_F; return { x: 404 + (X - 404) * k, y: 149 + (Y - 149) * k, z, r }; };
  return {
    furR: arRamp(['#0b0910', '#131019', '#1c1721', '#292029', '#3a2c31', '#533e3b', '#785a4a', '#a8825f']), furC: arRamp(['#05060b', '#0a0e18', '#111a2a', '#1a283c', '#263c54', '#36566e', '#527890', '#84aec0']), horn: arRamp(['#1a161c', '#302a30', '#4c4446', '#6e645e', '#94887a', '#bcae98', '#e4d8bc', '#fff6dc']), skin: arRamp(['#08070a', '#15121a', '#241f28', '#363038', '#4a4148', '#5f5459', '#786a6a', '#96867e', '#b8a694']), hornC: arRamp(['#10121a', '#1c2230', '#2c3a4c', '#465a70', '#6c869a', '#a0b8c4']), skinC: arRamp(['#06070b', '#0e131c', '#18222e', '#283646', '#3e5264', '#5c7688']),
    // the left one goes all the way round the road. The right one was broken off a long time ago
    tl: [un(356, 170, 6, 17), un(288, 194, 46, 18), un(172, 204, 100, 16.5), un(70, 196, 150, 15), un(18, 230, 200, 13), un(12, 300, 235, 9), un(50, 350, 250, 3)], tr: [un(454, 171, 6, 17), un(556, 199, 58, 17), un(612, 240, 130, 15.5), un(620, 292, 180, 14.5)],
    hornS: arSkin('mmHorn', 460, 48, (u, a, v) => 1.0 * (arN(u / 26, a / 3, 5) - 0.5) + (arN(u / 6, a / 9, 6) > 0.76 ? -0.9 : 0) + (Math.abs(((v * 9 + arN(u / 40, 2, 7)) % 1) - 0.5) < 0.05 ? -0.8 : 0) - (u < 34 ? 5 * Math.pow(1 - u / 34, 1.4) : 0)),
    trunkS: arSkin('mmTrunk', 300, 48, (u, a, v) => { const x = (v - 0.5) * 66, r = u + 26 * (v - 0.5) * (v - 0.5) + 2.4 * arN(x / 13, u / 9, 71), q = r / (9.4 - 4 * u / 300) + 0.5 * arN(3, u / 15, 72), k = q - Math.floor(q); return (k < 0.17 ? 1.3 : k < 0.3 ? 0.5 : k > 0.86 ? -2.3 : k > 0.74 ? -0.9 : 0) + 1.2 * (arN(x / 3.2, u / 1.6, 73) - 0.5) - (u < 50 ? 7.5 * Math.pow(1 - u / 50, 1.3) : 0) - (u < 120 && arN(x / 1.7, u / 13, 75) > 0.62 + u / 400 ? 2 : 0); }),
    B1: arBuf(720, 440), B2: arBuf(720, 440), key: '', slabs: null,
  };
})());
const mmParts = () => FIELDS.arroad.parts, MM_LAMP = [-0.62, -0.5, 0.6];
// a point on its head (3 numbers and a thickness, as it hangs) as it's seen now
function mmPt(p, P) { const x = p.x - 404, z = p.z + MM_PZ, c = Math.cos(P.tn), s = Math.sin(P.tn), X = x * c + z * s, q = arProj({ x: 404 + X, y: p.y + X * P.ln, z: z * c - x * s - MM_PZ, r: p.r }, 404, 149, MM_F); q.x += P.hx; q.y += P.hy; return q; }
const mmTusk = (P, side) => arSpine((side === 'L' ? mmKit().tl : mmKit().tr).map(p => mmPt(p, P)), side === 'L' ? 40 : 24);
// how far across a tusk gets at the height of the row, with the head turned tn (and not moved): what it takes to put it on somebody
const mmTuskX = (side, tn, ln = 0) => { const L = mmTusk({ tn, ln, hx: 0, hy: 0 }, side).filter(p => p.y > 236 && p.y < 292), e = L.length ? L : mmTusk({ tn, ln, hx: 0, hy: 0 }, side).slice(-3); return side === 'L' ? Math.max(...e.map(p => p.x + p.r)) : Math.min(...e.map(p => p.x - p.r)); };
const mmRoot = P => mmPt({ x: 405, y: 104, z: 15, r: 35 }, P);          // (it hangs from between its eyes)
const mmTr = L => { const o = {}; L.forEach((p, i) => { o['x' + (i + 1)] = p[0]; o['y' + (i + 1)] = p[1]; }); return o; }, MM_TR0 = { x1: null, y1: null, x2: null, y2: null, x3: null, y3: null, x4: null, y4: null, x5: null, y5: null };
const MM_ASIDE = [[414, 160], [450, 208], [504, 218], [548, 184], [556, 146]], MM_FLAT = [[420, 226], [452, 274], [500, 292], [546, 290], [574, 278]], MM_FLATG = [[408, 226], [424, 268], [464, 290], [506, 294], [534, 318]];          // (MM_FLATG: once there's a gap in the road, it hangs down into that)
// ---------------------------------------------------------------- when nothing's going on
function mmRest(t, v) {
  const u = v.u, P0 = v.arS && v.arS.now, up = !!u.mmUp, uy = up ? 50 : 0, q = t * 0.9, br = Math.sin(q), sw = Math.sin(t * 0.55), op = arOpenK(v, t), o = smooth(op), fl = v.fallT != null ? clamp((t - v.fallT) / 0.9, 0, 1) : 0, dn = Math.max(o, smooth(fl));
  let hx = 3 * Math.sin(t * 0.32), hy = 2.6 * br, tn = 0, ln = 0.008 * sw, eye = 1; { const b = t % 5.3; if (b < 0.16) eye = 0.1; } const side = u.mmSide === 'R' ? 1 : -1;
  if (dn > 0) { const drop = up ? -20 : 72; hx = lerp(hx, -6 - 8 * side, dn); hy = lerp(hy, drop + 1.6 * Math.sin(t * 2.4), dn); ln = lerp(ln, 0.035 * side, dn); eye = lerp(eye, fl ? 0 : 0.55 + 0.1 * Math.sin(t * 3), dn); }
  // the trunk hangs, and it's never quite still: it feels about on the stones and breathes out
  const rx = 405 + (P0 ? P0.hx : hx), ry = 104 + (P0 ? P0.hy + P0.uy : hy + uy), s1 = Math.sin(t * 0.8), s2 = Math.sin(t * 0.8 - 0.7), s3 = Math.sin(t * 0.8 - 1.4), T = up ? [[rx + 2 + 1.2 * s1, ry + 44], [rx + 14 + 2.6 * s1, ry + 84], [rx + 40 + 4 * s2, ry + 112], [rx + 72 + 7 * s3, ry + 124 + 1.5 * s2], [rx + 96 + 7 * s3, ry + 113 + 3 * s3]] : [[rx + 1 + 1.2 * s1, ry + 56], [rx + 10 + 2.6 * s1, ry + 108], [rx + 32 + 5 * s2, ry + 152], [rx + 64 + 8 * s3, ry + 176 + 1.5 * s2], [rx + 86 + 8 * s3, ry + 166 + 3 * s3]];
  const flat = u.mmGap ? MM_FLATG : MM_FLAT; if (dn > 0) T.forEach((p, i) => { p[0] = lerp(p[0], flat[i][0], dn); p[1] = lerp(p[1], flat[i][1] + 1.2 * Math.sin(t * 2.4 + i), dn); });
  const slip = dn > 0 && !up && op > 0, L = slip && side < 0, R = slip && side > 0;
  return Object.assign({ hx, hy, tn, ln, br: 0.5 + 0.5 * br, eye, tf: 0, fk: 0, ax: L ? MM_FOOT.L - 34 * o : 150, ay: L ? 294 : 258, aw: L ? 1 : 0, bx: R ? MM_FOOT.R + 34 * o : 548, by: R ? 294 : 258, bw: R ? 1 : 0, sa: 0, sb: 0, uy, ta: 0, tb: 0, sl: 0, tl: 0, go: 0, rr: 0, sy: -240, cl: 999, tc: 999, dk: 0 }, mmTr(T));
}
// ---------------------------------------------------------------- the attacks
const MM_KEYS = {
  // a foot goes up at one end, low or high. mm.land: when it comes down
  step(a, M, v) {
    if (v.u.mmUp) return MM_KEYS.stepUp(a, M);
    const L = M.side === 'L', f = L ? 'a' : 'b', S = L ? -1 : 1, X = L ? MM_FOOT.L : MM_FOOT.R, hi = M.hi === 'high', D = M.land, e = M.T[M.T.length - 1], K = [[0.01, { [f + 'w']: 0 }, 0], [0.3, { [f + 'w']: 1 }, 0.28, 'out']], z = hi ? 158 : 228, x1 = X + (L ? 26 : 34), up = hi ? 0.72 : 0.44;
    K.push([up, { [f + 'x']: x1, [f + 'y']: z }, up - 0.08], [D - 0.13, { [f + 'x']: X + (L ? 10 : 12), [f + 'y']: z - (hi ? 8 : 5) }, D - 0.13 - up, 'lin'], [D, { [f + 'x']: X, [f + 'y']: 294 }, 0.13, 'in2'], [e + 0.44, { [f + 'x']: X, [f + 'y']: 294 }, 0], [e + 0.86, { [f + 'x']: x1 + 10, [f + 'y']: 236 }, 0.36], [e + 1.2, { [f + 'x']: null, [f + 'y']: null }, 0.34], [e + 1.42, { [f + 'w']: 0 }, 0.22, 'in2']);
    K.push([up, { hx: -S * (hi ? 20 : 12), ln: S * (hi ? 0.045 : 0.028), hy: hi ? -14 : -7 }, up], [D, { hx: S * 5, ln: -S * 0.012, hy: hi ? 13 : 8 }, 0.13, 'in2'], [D + 0.2, { hy: hi ? 3 : 2 }, 0.2, 'out'], [e + 1, { hx: null, ln: null, hy: null }, 0.7]);
    if (!L) K.push([up - 0.06, mmTr(MM_ASIDE), up - 0.1], [e + 0.5, mmTr(MM_ASIDE), 0], [e + 1.1, MM_TR0, 0.6]); return K;
  },
  // round the outside of the broken tusk, coiled up behind it, and then flat across somebody
  trunk(a, M, v) {
    const T = M.T[0], g = M.who[0], hx = clamp((g.x - 300) * 0.22, -22, 4), rx = 405 + hx, ry = v.u.mmUp ? 156 : 106, r = (x, y, L = 272, b = 1) => mmTr(arReach(rx, ry, x, y, Math.max(ry > 120 ? L - 30 : L, Math.hypot(x - rx, y - ry) + 10), 5, b));
    return [[0.4, Object.assign(mmTr([[414, 160], [446, 206], [500, 222], [552, 204], [588, 168]]), { hx: 8, tn: 0.08, hy: -3 }), 0.36, 'out'], [0.86, Object.assign(mmTr([[418, 152], [456, 190], [510, 188], [552, 150], [550, 104]]), { hx: 14, tn: 0.13, hy: -9 }), 0.44], [T - 0.15, Object.assign(mmTr([[420, 148], [462, 180], [518, 170], [558, 126], [544, 82]]), { hx: 19, tn: 0.17, hy: -13 }), Math.max(0.2, T - 1.02), 'lin'],
      [T - 0.075, mmTr([[410, 154], [408, 200], [400, 232], [384, 246], [Math.max(360, g.x + 56), 244]]), 0.075, 'lin'], [T, Object.assign(r(g.x + 12, 264), { hx, tn: -0.1, hy: 5 }), 0.075, 'lin'], [T + 0.012, arLands(a.blows[0], r(g.x + 12, 264), r(g.x - 26, 280), r(g.x + 62, 238, 262)), 0.01], [T + 0.46, r(g.x + 40, 292, 290), 0.3], [T + 1.1, Object.assign({ hx: null, tn: null, hy: null }, MM_TR0), 0.62], [T - 0.2, { tf: 1 }, 0], [T + 0.7, { tf: 0 }, 0]];
  },
  // straight down on somebody, and then up again from underneath
  twice(a, M, v) {
    const [T1, T2] = M.T, g = M.who[0], hx = clamp((g.x - 300) * 0.25, -24, 4), rx = 405 + hx, ry = v.u.mmUp ? 156 : 106, r = (x, y, L, b = 1, c = 0) => mmTr(arReach(rx, ry, x, y, Math.max(ry > 120 ? L - 34 : L, Math.hypot(x - rx, y - ry) + 8), 5, b, c));
    return [[0.44, Object.assign(mmTr([[424, 74], [410, 38], [374, 30], [336, 42], [306, 66]]), { hx: hx * 0.4, hy: 4, ln: 0.02 }), 0.42, 'out'], [T1 - 0.17, Object.assign(mmTr([[418, 66], [396, 28], [356, 16], [314, 22], [282, 42]]), { hx, hy: 0, ln: 0.03 }), Math.max(0.2, T1 - 0.61), 'lin'], [T1 - 0.075, r(g.x + 34, 150, 276), 0.095, 'lin'], [T1, Object.assign(r(g.x + 3, 258, 280), { hy: 8, ln: -0.01 }), 0.075, 'lin'], [T1 + 0.012, arLands(a.blows[0], r(g.x + 3, 258, 280), r(g.x + 4, 282, 286), r(g.x + 24, 222, 280)), 0.01],
      [T2 - 0.2, Object.assign(r(g.x + 34, 306, 280, 1, 0.4), { hy: 12 }), Math.max(0.16, T2 - T1 - 0.32)], [T2, Object.assign(r(g.x + 5, 268, 262, -0.6), { hy: -4 }), 0.12, 'in2'], [T2 + 0.012, arLands(a.blows[1], r(g.x + 5, 268, 262, -0.6), r(g.x - 6, 190, 268, -1), r(g.x + 44, 284, 270, 0.6)), 0.01], [T2 + 0.2, { hy: -13, ln: 0.03 }, 0.18, 'out'], [T2 + 0.4, r(g.x + 30, 110, 274, -1), 0.27], [T2 + 1.1, Object.assign({ hx: null, hy: null, ln: null }, MM_TR0), 0.7], [T1 - 0.2, { tf: 1 }, 0], [T2 + 0.6, { tf: 0 }, 0]];
  },
  // its whole head turns, and the far tusk comes in at one end of the row. Then it turns back
  tusks(a, M) {
    const [T1, T2] = M.T, s1 = M.first, W = { L: { tn: 0.3, hx: M.who[s1 === 'L' ? 0 : 1].x - 9 - mmTuskX('L', 0.3) }, R: { tn: -0.4, hx: M.who[s1 === 'L' ? 1 : 0].x + 9 - mmTuskX('R', -0.4) } }, A = W[s1], B = W[s1 === 'L' ? 'R' : 'L'], k = s1 === 'L' ? 1 : -1;
    return [[T1 - 0.6, { tn: -k * 0.14, hx: -k * 30, hy: -8, ln: k * 0.02 }, Math.min(0.7, T1 - 0.62)], [T1 - 0.19, { tn: -k * 0.19, hx: -k * 42, hy: -11 }, 0.4, 'lin'], [T1 - 0.1, { fk: 1 }, 0], [T1, { tn: A.tn, hx: A.hx, hy: 7, ln: -k * 0.02 }, 0.19, 'in2'], [T1 + 0.08, { hx: A.hx + k * 7 }, 0.08, 'out'], [T1 + 0.34, { tn: A.tn - k * 0.04, hx: A.hx - k * 16, hy: -4 }, 0.26, 'out'], [T2 - 0.24, { tn: A.tn - k * 0.03, hx: A.hx - k * 20, hy: -13 }, Math.max(0.1, T2 - T1 - 0.58)], [T2, { tn: B.tn, hx: B.hx, hy: 9, ln: k * 0.02 }, 0.24, 'in2'], [T2 + 0.08, { hx: B.hx - k * 7 }, 0.08, 'out'], [T2 + 0.36, { tn: B.tn + k * 0.05, hx: B.hx + k * 18, hy: 0 }, 0.28, 'out'], [T2 + 1.15, { tn: null, hx: null, hy: null, ln: null }, 0.74], [T2 + 0.62, { fk: 0 }, 0]];
  },
  // its chest fills and all its hair lifts, and the trunk comes up level like a pipe
  gravel(a, M, v) {
    const T = M.T[0], g = M.who[0], hx = clamp((g.x - 300) * 0.2, -20, 4), F = T - 0.3, rx = 405 + hx, ry = v.u.mmUp ? 156 : 106, pipe = (x, y, L) => mmTr(arReach(rx, ry, x, y, Math.max(ry > 120 ? L - 40 : L, Math.hypot(x - rx, y - ry) + 6), 5, 1)); M.fire = F; M.tip = [g.x + 92, 226];
    return [[0.5, Object.assign(pipe(g.x + 122, 240, 270), { br: 1.5, hx: hx * 0.4, hy: -6 }), 0.46], [F - 0.12, Object.assign(pipe(g.x + 108, 222, 262), { br: 2.6, hx: 10, hy: -20, ln: 0.03, eye: 0.7 }), F - 0.64], [F, Object.assign(pipe(g.x + 92, 226, 250), { br: -0.6, hx, hy: 5, ln: -0.01 }), 0.1, 'in2'], [F + 0.1, pipe(g.x + 112, 204, 262), 0.1, 'out'], [F + 0.4, pipe(g.x + 102, 222, 260), 0.3], [T + 0.95, Object.assign({ hx: null, hy: null, ln: null, br: null, eye: null }, MM_TR0), 0.6], [F - 0.5, { tf: 1 }, 0], [T + 0.5, { tf: 0 }, 0]];
  },
  // a tree off the cliff behind it, once round, and away. M.grab, M.rip, M.let: when it gets hold of it, when it comes out, when it lets go
  pine(a, M) {
    const T = M.T[0], G = 0.5, R = 0.86, E = T - 0.42, c = (x, y) => [x, y]; M.grab = G; M.rip = R; M.let = E; M.at = [190, 97];
    return [[G, Object.assign(mmTr([c(380, 78), c(336, 62), c(286, 58), c(236, 66), c(197, 82)]), { hx: -12, tn: -0.1, hy: 6 }), 0.44, 'out'], [R, Object.assign(mmTr([c(386, 66), c(348, 40), c(302, 30), c(256, 32), c(214, 44)]), { hx: -4, tn: -0.04, hy: -4 }), 0.2, 'in2'], [R + 0.26, mmTr([c(400, 58), c(394, 22), c(410, -6), c(446, -8), c(478, 14)]), 0.26, 'lin'], [E - 0.32, Object.assign(mmTr([c(416, 160), c(452, 206), c(508, 212), c(556, 182), c(584, 144)]), { hx: 12, tn: 0.14, hy: -4 }), Math.max(0.16, E - 0.32 - R - 0.26)], [E - 0.14, mmTr([c(424, 146), c(468, 172), c(524, 162), c(566, 126), c(584, 84)]), 0.18, 'lin'], [E, Object.assign(mmTr([c(402, 116), c(384, 108), c(350, 98), c(314, 96), c(282, 104)]), { hx: -14, tn: -0.1, hy: 4 }), 0.13, 'in2'], [E + 0.14, mmTr([c(396, 150), c(378, 172), c(346, 184), c(314, 194), c(286, 206)]), 0.14, 'out'], [E + 0.9, Object.assign({ hx: null, tn: null, hy: null }, MM_TR0), 0.7], [E - 0.3, { tf: 1 }, 0], [E + 0.5, { tf: 0 }, 0]];
  },
  // the very first step: a long way off, by the edge, and nobody has to do anything about it
  far() { return [[0.01, { aw: 0, ax: 150, ay: 258 }, 0], [0.2, { aw: 1 }, 0.16, 'lin'], [0.86, { ax: 74, ay: 132, hx: 18, ln: -0.04, hy: -12 }, 0.7], [1.06, { ax: 66, ay: 124 }, 0.2, 'lin'], [1.2, { ax: 58, ay: 236, hx: -6, ln: 0.014, hy: 12 }, 0.14, 'in2'], [1.4, { hy: 3 }, 0.2, 'out'], [2.3, { ax: 58, ay: 236 }, 0], [2.9, { ax: null, ay: null, hx: null, ln: null, hy: null }, 0.5], [2.95, { aw: 0 }, 0.05]]; },
};
// ---------------------------------------------------------------- where it is right now
function mmPose(v, t) {
  if (v.mmP && v.mmP.t === t && v.mmP.u === v.u) return v.mmP; const F = View.F, a = F && F.act && F.act.actor === v.u && F.act.sf && F.act.sf.mm ? F.act : null; if (a && !a.sf.ar) { const M = a.sf.mm; a.sf.ar = MM_KEYS[M.id] ? MM_KEYS[M.id](a, M, v) : []; if (M.side) v.u.mmSide = M.side; }
  const R = arPose(v, t, mmRest, a ? a.sf.ar : null, { in: 0.16, out: v.u.arOpen ? 0.02 : 0.45 }), P = Object.assign({}, R, { hy: R.hy + R.uy, t, u: v.u }); for (const f of MM_MORE) f(v, P, t, a); return (v.mmP = P);
}
const MM_MORE = [];          // (entrances, falls and the big move change the pose here: ar-mammoth-fx.js)
const mmV = () => { const F = View.F, u = F && mmOf(F); return u ? View.of(u) : null; };
// ---------------------------------------------------------------- drawing it
function mmBuf(B, P, side, o) { const K = mmKit(); arTube(B, mmTusk(P, side), K.horn, Object.assign({ skin: K.hornS, cold: K.hornC, sky: 4.4, dusk: 0.12, key: MM_LAMP, end0: true, end: side === 'R', endV: 1.6 }, o)); }
const mmTrunkS = P => { const r = mmRoot(P), Z = [34, 46, 58, 68, 74]; return arSpine([r].concat([1, 2, 3, 4, 5].map(i => ({ x: P['x' + i], y: P['y' + i], r: [31, 26, 20, 14.4, 9][i - 1], z: Z[i - 1] }))), 34); };
// the hair round the root of its trunk, over the end of it, once that's gone up or out (hanging down, it's its brow that's over it)
function mmRuff(B, S) {
  const K = mmKit(), a = S[0], b = S[6], w = Math.atan2(b.y - a.y, b.x - a.x), up = clamp((a.y + 34 - b.y) / 50, 0, 1); if (up <= 0) return; const C = Math.cos(w), N = Math.sin(w), n = Math.round(92 * up);
  for (let i = 0; i < n; i++) { const H = j => hash2(i, j, 93), e = (H(9) - 0.5) * 2.16, x0 = a.x - N * e * a.r - C * (16 - 11 * e * e), y0 = a.y + C * e * a.r - N * (16 - 11 * e * e), L = (20 + 26 * H(1)) * (1.12 - 0.34 * e * e), g = w + (H(2) - 0.5) * 0.62 + 0.2 * e, R = x0 > a.x + 8 ? K.furC : K.furR, v0 = 0.6 + 2.6 * H(3) + (H(4) > 0.9 ? 2.2 : 0); for (let j = 0; j < L; j++) { const u = j / L, W = 2.3 * (1 - u); for (let m = -Math.ceil(W); m <= W; m++) B.put(x0 + Math.cos(g) * j - N * m, y0 + Math.sin(g) * j + C * m + 13 * u * u, R[clamp(Math.round(v0 - 1.5 * u + (m < 0 ? 0.8 : -0.5)), 0, 7)]); } }
}
function mmTrunk(q, v, P, t) {
  const K = mmKit(), F = View.F, h = v.hit && !(F.act && F.act.actor === v.u) ? clamp(1 - (t - v.hit.t0) / 0.13, 0, 1) : 0, S = mmTrunkS(P); v.mmTip = S[S.length - 1]; v.mmTip0 = S[S.length - 4]; K.B2.begin(-40, -40); arTube(K.B2, S, K.skin, { skin: K.trunkS, cold: K.skinC, sky: 4, dusk: 0.1, key: MM_LAMP, end0: true, shade: h > 0 ? s => (Math.abs(s - 0.76) < 0.2 ? 4.4 * h * (1 - Math.abs(s - 0.76) / 0.2) : 0) : null }); mmRuff(K.B2, S); K.B2.end(q);
}
// the hair round where a tusk comes out of its head, over the top of it
function mmCollar(B, P, side) { const K = mmKit(), S = mmTusk(P, side), a = S[0], b = S[2], w = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(w), ny = Math.cos(w), lt = side === 'L' ? 0 : 1; for (let i = 0; i < 38; i++) { const H = j => hash2(i, j, side === 'L' ? 91 : 92), e = (i / 37 - 0.5) * 2.1, x0 = a.x + nx * e * a.r - Math.cos(w) * 7, y0 = a.y + ny * e * a.r - Math.sin(w) * 7, L = (15 + 19 * H(1)) * (1.1 - 0.3 * Math.abs(e)), g = w + (H(2) - 0.5) * 0.5 + 0.12 * e, v0 = 1.2 + 2.6 * H(3) + (H(4) > 0.88 ? 3 : 0) + (ny * e < 0 ? 1 : 0); for (let j = 0; j < L; j++) { const u = j / L, W = 1.9 * (1 - u); for (let m = -Math.ceil(W); m <= W; m++) B.put(x0 + Math.cos(g) * j + nx * m, y0 + Math.sin(g) * j + ny * m + 3 * u * u, (lt ? K.furC : K.furR)[clamp(Math.round((lt ? v0 * 0.62 - 0.4 : v0) - 1.6 * u + (m < 0 ? 0.8 : -0.4)), 0, lt ? 3 : 7)]); } } }
function mmTusks(q, P, fl = 0) { const K = mmKit(), sn = P.snow || 0, cut = P.cl < 400, key = [P.hx, P.hy, P.tn * 160, P.ln * 220, fl * 4, sn * 12].map(Math.round).join(), O = { flash: fl, shade: sn > 0 ? (s, nx, ny) => (ny < -0.45 ? 7 * sn * clamp((-ny - 0.45) * 5, 0, 1) : 0) : null }; if (cut) { q.save(); q.beginPath(); q.rect(-40, -60, AW + 80, 60 + P.cl); q.clip(); } if (K.key !== key) { K.key = key; K.B1.begin(-40, -40); mmBuf(K.B1, P, 'R', O); mmCollar(K.B1, P, 'R'); mmBuf(K.B1, P, 'L', O); mmCollar(K.B1, P, 'L'); K.B1.end(q); } else K.B1.show(q); if (cut) q.restore(); }
// one of its legs, from the shoulder (sx, sy) down to the sole (fx, fy). The knee is as high as it has to be
function mmLeg(q, img, S, fx, fy, sx, sy) {
  const W = img.width, G = Math.round(224 * S), H = Math.round(clamp(fy - sy, 104 * S, 222 * S)), low = Math.round(74 * S), n0 = H - low, z = (G + 10 - low) / Math.max(1, n0); for (let j = 0; j < H;) { const top = j < n0, n = top ? Math.min(2, n0 - j) : Math.min(4, H - j), src = top ? Math.round(j * z) : G + 10 - (H - j), k = j / H, x = lerp(sx, fx, 1 - Math.pow(1 - k, 1.7)); q.drawImage(img, 0, src, W, n, Math.round(x - W / 2), Math.round(fy - H + j) + 4, W, n); j += n; }
}
function mmShade(q, x, y, rx, ry, a, c = '#060810') { q.fillStyle = c; q.globalAlpha = a; for (let j = -Math.round(ry); j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry + 0.01))); q.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 1); } q.globalAlpha = 1; }
function mmEye(q, P, t, v) {
  const d = MM_C[0] - ARM.eye[0], ph = Math.asin(-d / 150) + P.tn; if (Math.abs(ph) > 1.3) return; const X = Math.round(404 + P.hx + 150 * Math.sin(ph)), Y = Math.round(ARM.eye[1] + 1 + P.hy - d * P.ln), w = Math.max(3, Math.round(8 * Math.cos(ph) / 0.87)), e = P.eye, F = View.F, a = F && F.act, g = a && a.actor === v.u && a.sf && a.sf.mm && a.sf.mm.who ? a.sf.mm.who[Math.min(a.bi || 0, a.sf.mm.who.length - 1)] : a && a.actor.side === 'hero' ? a.actor : null, lx = P.look != null ? P.look : Math.round(clamp(((g ? View.of(g) || g : { x: 262 }).x - X) / 60, -2, 3)), ly = 1, top = -5 + Math.round(9 * (1 - e));
  for (let y = -5; y <= 5; y++) for (let x = -w; x <= w; x++) { const r = Math.hypot(x / w, y / 5.4); if (r > 1) continue; let c; if (y < top) c = y === top - 1 ? '#0c090c' : y < -3 ? '#1c181e' : '#383038'; else { const i = Math.hypot((x - lx) / 4.6, (y - ly * 0.4) / 4.9), p = Math.hypot((x - lx) / 1.7, (y - ly * 0.4) / 3.4); c = r > 0.86 ? '#120a08' : p < 1 ? '#0a0406' : i < 0.62 ? '#ffce54' : i < 0.84 ? '#e08a24' : i < 1.05 ? '#8c4210' : '#2c1c18'; if (y === top && e < 0.98) c = '#1a0e0a'; } q.fillStyle = c; q.fillRect(X + x, Y + y, 1, 1); } if (e > 0.4) { q.fillStyle = '#fffbe6'; q.fillRect(X + lx - 2, Y - 2, 1, 1); }
}
// the snow on its head: all of it, and then it slides off and comes apart on the way (P.snow 1 to 0)
function mmSnowOn(q, img, P) { const k = 1 - P.snow, W = img.width, H = img.height, x0 = Math.round(404 + P.hx - 190), y0 = Math.round(110 + P.hy - 150); if (k < 0.01) { q.drawImage(img, x0, y0); return; } for (let x = 0; x < W; x += 8) { const h = hash2(x >> 3, 3, 684), z = clamp(k * 1.5 - 0.5 * h, 0, 1); if (z >= 1) continue; q.drawImage(img, x, 0, 8, H, x0 + x, y0 + Math.round(150 * z * z), 8, Math.round(H * (1 - 0.3 * z))); } }
// the whole of it, behind everybody
const mmEdgeClip = q => { q.beginPath(); q.moveTo(-60, -80); q.lineTo(AW + 60, -80); for (let x = AW + 60; x >= -60; x -= 4) q.lineTo(x, Math.round(ARM.edge(x))); q.closePath(); q.clip(); };
function mmBehind(q, v, P, t) {
  const K = mmParts(); if (!K) return; const br = P.br, F = View.F; if (P.go) { q.save(); q.translate(Math.round(P.go), 0); }
  // (with its head up or behind the edge there'd be daylight under its hair. It's dark in under there)
  const dk = P.dk > 0.5; if (dk || P.hy < -6) { q.fillStyle = '#090c14'; for (let x = -8; x < 496; x += 4) { const e = Math.round(ARM.edge(x)); q.fillRect(x, 164 + Math.max(0, x - 456) * 0.7, 4, Math.max(0, e - 164 - Math.max(0, x - 456) * 0.7)); } } if (dk) { q.save(); mmEdgeClip(q); }
  q.drawImage(K.body, Math.round(-88 + P.hx * 0.25), Math.round(-60 + P.hy * 0.2 - 2.4 * br));
  if (!dk) mmShade(q, 404 + P.hx, 216, 96 + P.hy * 0.3, 11 + P.hy * 0.06, 0.34);
  { const f = -0.06 + 0.05 * Math.sin(t * 1.3) + 0.2 * Math.pow(Math.max(0, Math.sin(t * 0.41)), 24) + P.tn * 0.3, x = 404 + P.hx + 150 * Math.sin(Math.asin(-86 / 150) + P.tn * 0.7), y = 92 + P.hy - 86 * P.ln; q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(f); q.drawImage(K.ear, -56, -14); q.restore(); }
  if (v.mmBack) v.mmBack(P); const lift = Math.max(0, br - 1); arTurn(q, K.head, 404 + P.hx, 110 + P.hy - lift * 2, { ox: 190, oy: 150, a: Math.abs(P.tn) < 0.012 ? 0 : P.tn, lean: Math.abs(P.ln) < 0.004 ? 0 : P.ln, R: 150 }); if (P.snow > 0) mmSnowOn(q, K.snow, P); mmEye(q, P, t, v); if (dk) q.restore(); void F;
  if (v.mmRoad && !P.go) v.mmRoad(); for (const [f, sx, sy, s] of [['a', 196, 62, 'L'], ['b', 556, 58, 'R']]) { const w = P[f + 'w']; if (w <= 0.01) continue; const sk = Math.round(190 * (1 - w)), x = P[f + 'x'], y = P[f + 'y'] + sk, far = y < 262 && y > 230 && v.mmFar; if (y < 292) mmShade(q, x, far ? 236 : 290, 58 - (290 - y) * 0.12, 9 - (290 - y) * 0.02, 0.36 * w * clamp(1 - (290 - y) / 260, 0.2, 1)); const over = w > 0.98 && (f === 'a' ? x < 146 || y < 206 : x < 540 || y < 206); if (!over) { q.save(); q.beginPath(); q.rect(-20, -40, AW + 40, 246); q.clip(); } mmLeg(q, K.leg, 1, x, y, sx + P.hx * 0.3, sy + P.hy * 0.3 + sk); if (!over) q.restore(); void s; }
  if (P.fk < 0.5) { if (dk) { q.save(); mmEdgeClip(q); } mmTusks(q, P, 0); if (dk) q.restore(); } if (P.go) { q.restore(); if (v.mmRoad) v.mmRoad(); }
}
{
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND), P = edgPoser(st), POSES = { idle: P({}), guard: P({}), hurt: P({ lean: -4 }), daze: P({}) };
  a5Art('arMammoth', POSES, p => { void p; prBegin(-1, -1, 1, 1); }, { dark: true, hitY: 16, hitX: 0, smooth: { hold: {} }, state: (v, p, t) => { v.shK = 0; void p; void t; }, art: { tall: 70, wide: 60, front: 26, mass: 5, camTall: 270, planted: true, blurK: () => 0, face: { x: 54, y: 84, size: 70 }, hurt: () => ({}) } });
  // the trunk's drawn behind whoever stands in front of it, or in front of everybody while it's going for somebody
  const own = (q, v, t, front) => { const P = mmPose(v, t); if ((P.tf > 0.5) !== front) return; if (P.gone > 0.5 || P.noTr) return; const cut = P.tc < 400, dk = P.dk > 0.5; if (P.go || cut || dk) q.save(); if (dk) mmEdgeClip(q); if (P.go) q.translate(Math.round(P.go), 0); if (cut) { q.beginPath(); q.rect(-40, -60, AW + 80, 60 + P.tc); q.clip(); } mmTrunk(q, v, P, t); if (P.go || cut || dk) q.restore(); }; ART.arMammoth.drawBack = (q, v, t) => own(q, v, t, false);
  const rs0 = View.reset; View.reset = function (F) { const r = rs0.apply(this, arguments); const u = this.F && mmOf(this.F); if (u) { const v = this.of(u); sfkProp(v, '!mmTr', () => 5e4, (q, t) => own(q, v, t, true)); sfkProp(v, '!mmTu', () => 4e4, (q, t) => { const P = mmPose(v, t); if (P.fk > 0.5 && !(P.gone > 0.5)) mmTusks(q, P, 0); }); mmFace(); } return r; };
}
// its face in the turn order: the eye, and the hair round it
function mmFace() { const K = mmParts(); if (!K || Portraits.cache.arMammoth) return; const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.drawImage(K.head, -(ARM.eye[0] - 214 - 36), -(ARM.eye[1] + 40 - 34)); q.setTransform(1, 0, 0, 1, -(ARM.eye[0] - 36), -(ARM.eye[1] - 34)); mmEye(q, { tn: 0, hx: 0, hy: 0, ln: 0, eye: 1 }, 0, { u: {} }); Portraits.cache.arMammoth = { c, w: 64, h: 64, ox: -32, oy: -32 }; }
FIELD_ANIM.arroad = { back(q) { const v = mmV(); if (!v || v.alpha === 0) return; const F = View.F; mmBehind(q, v, mmPose(v, F.t), F.t); } };
