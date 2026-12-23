'use strict';
// THE HOARD KEEPER (area 2 act 3's elite, plan 25 section 2.8): its body, poses and idle. Moves: hoard-moves.js; effects and sounds:
// hoard-fx.js. The paint helpers (ceTube, cePoly, ceSpline, ceP, ceTone, ceOn) are eel.js's.
//
// A low, heavy, dragon-blooded thing that dug itself under a hoard and stayed while the dragon's fire ran the gold together on its back.
// The shell is coins, crust and dead men's swords, all one lump. Dark hide, long claws, a narrow horned skull. The one accent is gold: the
// eye, the seams of the shell, and what is still melted in its throat. Nothing funny about it: it is a dragon that happens to be buried.
//
// Pose channels: bx/by the body moved and lifted, tl the shell tipped (degrees, nose down is more), hx hy the skull, ha its angle (down is
// more), jaw 0..1, nx ny the near claw and fx fy the far one (their wrists), na fa the angle the claws point, curl 0..1 drawn in and shut
// into a ball, hold what the near claw has (1 the gold idol, 2 a crown), ia the idol's angle, br the blades raised, melt how hot the gold
// in it is, coil the chest low. Set by the fight: half (the shell split open), gone (the blades have left its back).

const HK = {
  hide: ceP(['#060404', '#0e0a09', '#1a1311', '#2a1f1a', '#423128', '#6b5142', '#a98a70']), far: ceP(['#050303', '#0a0706', '#120d0b', '#1c1411', '#2b1f1a', '#46352b']), pale: ceP(['#120b08', '#241710', '#3e291b', '#5f422b', '#8a6644', '#b8966c']),
  gold: ceP(['#0c0703', '#1f1207', '#3b240b', '#664211', '#9d6c1d', '#d8a43a', '#ffe596']), crust: ceP(['#050303', '#0d0908', '#191210', '#281d18', '#3d2c22', '#5f4632']), melt: ceP(['#5a1c06', '#a83c0a', '#e8741a', '#ffb13c', '#ffe08a', '#fffbe0']),
  steel: ceP(['#08090d', '#15181f', '#2a3039', '#48515b', '#75808a', '#b4bec2', '#eef4f2']), horn: ceP(['#0a0706', '#1c1410', '#362820', '#5b4636', '#8d7258', '#cbb08a']), claw: ceP(['#120c08', '#33261a', '#6b5540', '#b39c7c', '#f0e2c4']),
};
// a tile of coins, one lying over another: what each pixel of the hoard is (tone, and which coin, so that one can catch the light)
const HK_TILE = (() => {
  const N = 72, T = new Float32Array(N * N).fill(-1), I = new Uint8Array(N * N);
  for (let k = 0; k < 210; k++) { const z = j => hash2(k, j, 41), cx = z(1) * N, cy = z(2) * N, a = z(3) * Math.PI, rx = 3.6 + z(4) * 1.5, ry = rx * (0.3 + 0.6 * z(5)), c = Math.cos(a), s = Math.sin(a); for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const u = (x * c + y * s) / rx, v = (-x * s + y * c) / ry, d = Math.hypot(u, v); if (d > 1.22) continue; const i = ((Math.round(cy + y) % N + N) % N) * N + (Math.round(cx + x) % N + N) % N; T[i] = d > 1 ? 0 : (d > 0.72 ? 4.2 - (x + y * 1.6) * 0.24 : d > 0.55 ? 2 : 3 - (x + y) * 0.16); I[i] = k + 1; } }
  return { N, T, I };
})();
const hkCoin = (u, v) => { const N = HK_TILE.N, i = (((v | 0) % N + N) % N) * N + ((u | 0) % N + N) % N; return i; };
// the hoard's own surface at (u, v): coins, with burnt crust grown over half of them and melted gold in the cracks
function hkSkin(u, v, l, d, o) {
  const n = bzNoise(u / 11, v / 9, 12) * 0.68 + bzNoise(u / 3.4, v / 3, 5) * 0.32, e = Math.abs(n - 0.5), m = o.melt || 0, f = 0.45 + (o.half ? 0.1 : 0), k = Math.pow(l, 1.35);
  if (e < 0.013 + 0.014 * m + (o.half ? 0.005 : 0)) { const g = (m * 3 + (o.half ? 1.5 : 0.5)) * (0.5 + 0.9 * bzNoise(u / 6, v / 6 - (o.t || 0) * 0.7, 3)); if (g > 0.9) return ceTone(HK.melt, g); return HK.crust[0]; }
  if (n < f) { if (d < 1.2) return ceTone(HK.crust, l > 0.55 ? 4 : 0); return ceTone(HK.crust, k * 4.6 + (bzNoise(u / 2, v / 2, 8) - 0.5) * 2.2); }
  const i = hkCoin(u + 400, v + 400), c = HK_TILE.T[i], id = HK_TILE.I[i], tw = c > 2 && hash2(id, Math.floor((o.t || 0) * 1.6 + id * 0.37), 7) > 0.985; return tw ? HK.gold[6] : ceTone(HK.gold, c < 0 ? 0 : c * (0.28 + 0.86 * k) + k * 1.2 - 0.5 + m * 0.3);
}
const hkHide = (o, k) => (s, v, r, l, x, y) => { const R = k.far ? HK.far : HK.hide, q = s / 5.4, w = ((q % 1) + 1) % 1, pl = v < 0.25 && !k.smooth; const n = bzNoise((x - o.x) / 3.2, (y - o.y) / 3, 6); if (k.pale && v > 0.42) return ceTone(HK.pale, l * 4.4 - (w < 0.3 ? 1.6 : 0)); return ceTone(R, Math.pow(l, 1.5) * 6 + (pl ? (w < 0.2 ? -1.5 : w < 0.45 ? 0.8 : 0) : 0) + (n - 0.5) * 1.6 - (k.far ? 0.4 : 0)); };
const hkShape = (pts, R, g) => cePoly(pts, (x, y, l, d) => ceTone(R, (d < 1.1 ? (l > 0.5 ? 5 : 0.4) : Math.pow(l, 1.4) * 5.2 + (bzNoise(x / 3, y / 3, 9) - 0.5) * 1.6) + (g || 0)));

// the things stuck in it: [angle round the shell, how long, kind (0 a sword driven in by the point, 1 a spear, 2 a bare blade), lean]
const HK_SPINES = [[-166, 26, 2, -10], [-150, 40, 0, -12], [-137, 30, 2, 6], [-124, 52, 1, -9], [-112, 44, 0, 4], [-99, 34, 2, -12], [-90, 60, 1, 7], [-78, 46, 0, -5], [-66, 36, 2, 12], [-54, 44, 0, 2], [-40, 28, 2, 14]];
function hkSpine(b, an, L, kind) {
  const c = Math.cos(an), s = Math.sin(an), at = (k, w) => ({ x: b.x + c * k - s * w, y: b.y + s * k + c * w }), steel = (x, y, l, d) => ceTone(HK.steel, d < 0.9 ? 4.6 : 1.6 + l * 2.6 + (bzNoise(x / 2, y / 2, 4) > 0.64 ? -1.6 : 0));
  if (kind === 1) { ceTube([{ ...at(0, 0), r: 1.1, s: 0 }, { ...at(L - 7, 0), r: 1, s: L }], (q, v, r, l) => ceTone(HK.horn, l * 3.4)); cePoly([at(L - 9, -2.6), at(L - 4, -3), at(L, 0), at(L - 4, 3), at(L - 9, 2.6)], steel); return; }
  if (kind === 2) { cePoly([at(0, -2.4), at(L - 5, -2.2), at(L, 0.6), at(L - 3, 2.2), at(0, 2.4)], steel); return; }
  cePoly([at(0, -2.2), at(L - 10, -2.2), at(L - 10, 2.2), at(0, 2.2)], steel); cePoly([at(L - 11, -6), at(L - 8.6, -6), at(L - 8.6, 6), at(L - 11, 6)], (x, y, l) => ceTone(HK.gold, 1.4 + l * 3)); ceTube([{ ...at(L - 9, 0), r: 1.2, s: 0 }, { ...at(L - 1, 0), r: 1.2, s: 8 }], (q, v, r, l) => ceTone(HK.crust, l * 4.6)); prPart(); prDot(at(L, 0), HK.gold[5]);
}
// where its shell is for a pose
function hkRig(p) {
  const c = clamp(p.curl, 0, 1), k = smooth(c), O = { x: lerp(-14, 0, k) + p.bx, y: lerp(-39, -37, k) + p.by }, rx = lerp(50, 38, k), ry = lerp(34, 38, k), a = p.tl * D2R * (1 - k) + (p.ra || 0) * k, sh = ceOn(O, a * (1 - k), 34, 12), fs = ceOn(O, a * (1 - k), 42, 8), hip = ceOn(O, a * (1 - k), -30, 16), inn = q => ({ x: lerp(q.x, O.x, k), y: lerp(q.y, O.y, k) });
  const go = clamp(p.go, 0, 1), ph = p.gait * Math.PI, A = Math.sin(ph), B = Math.cos(ph), N = inn({ x: p.nx + p.bx * 0.5 + go * 9 * A, y: p.ny - go * 7 * Math.max(0, B) }), F = inn({ x: p.fx + p.bx * 0.5 - go * 9 * A, y: p.fy - go * 7 * Math.max(0, -B) }), L1 = 21, L2 = 21;
  const rch = (S, H) => { const d = Math.hypot(H.x - S.x, H.y - S.y), m = L1 + L2 - 0.5; return d > m ? { x: S.x + (H.x - S.x) * m / d, y: S.y + (H.y - S.y) * m / d } : H; }, n = rch(sh, N), f = rch(fs, F);
  return { c, k, O, rx, ry, a, sh, fs, hip, n, f, eN: bwElbow(sh, n, L1, L2, 1), eF: bwElbow(fs, f, L1, L2, 1), hf: inn({ x: -40 + p.bx * 0.4 - go * 8 * A, y: -3 - go * 5 * Math.max(0, -B) }), hb: inn({ x: -30 + p.bx * 0.4 + go * 8 * A, y: -5 - go * 5 * Math.max(0, B) }), head: inn({ x: p.hx + p.bx, y: p.hy + p.by }), ha: p.ha * D2R, nk: ceOn(O, a * (1 - k), 38, 4) };
}
const hkRim = (G, d, s = 1) => { const t = d * D2R; return ceOn(G.O, G.a, Math.cos(t) * G.rx * s, Math.sin(t) * G.ry * s); };
const hkAt = (o, an) => { const c = Math.cos(an), s = Math.sin(an); return (k, w = 0) => ({ x: o.x + c * k - s * w, y: o.y + s * k + c * w }); };
function hkMouth(p) { const G = hkRig(p), at = hkAt(G.head, G.ha); return at(24, 4 + 4 * p.jaw); }

function hkLeg(h, f, p, far) {          // a hind leg: short and wide
  const K = { x: (h.x + f.x) / 2 + 7, y: (h.y + f.y) / 2 + 1 }; ceTube(ceSpline([[h.x, h.y, 9], [K.x, K.y, 8], [f.x, f.y, 5.4]]), hkHide(h, { far, smooth: true })); prPart(); for (const x of [-1, 4, 9]) hkClaw({ x: f.x + x, y: f.y + 1 }, 0.5, 6, far);
}
function hkClaw(a, an, L, far) { const at = hkAt(a, an); cePoly([at(-1, -2), at(L * 0.55, -2.6), at(L, 1.6), at(L * 0.5, 1), at(-1, 2)], (x, y, l, d) => ceTone(HK.claw, (far ? 0.4 : 0.9) + l * 2.8)); }
function hkArm(S, E, H, an, p, far) {          // a digger's arm: the forearm thicker than the rest, four long claws
  ceTube(ceSpline([[S.x, S.y, 9], [E.x, E.y, 7.4]]), hkHide(S, { far })); const M = { x: (E.x + H.x) / 2, y: (E.y + H.y) / 2 }; ceTube(ceSpline([[E.x, E.y, 7], [M.x, M.y, 9], [H.x, H.y, 6.4]]), hkHide(E, { far }));
  // gold run down it and set
  if (!far) { prPart(); for (let i = 0; i < 9; i++) { const k = i / 9, q = { x: lerp(E.x, H.x, k), y: lerp(E.y, H.y, k) - 5 + 2 * hash2(i, 3, 4) }; if (hash2(i, 1, 6) < 0.62) prDot(q, ceTone(p.melt > 0.4 ? HK.melt : HK.gold, 3 + 2 * hash2(i, 2, 3))); } }
  const a = an * D2R, at = hkAt(H, a); for (const [w, l, da] of [[-4.6, 13, -0.34], [-1.6, 16, -0.12], [1.6, 16, 0.1], [4.6, 12, 0.32]]) hkClaw(at(2, w), a + da * (far ? 0.8 : 1), l, far);
}
function hkHead(G, p) {
  const at0 = hkAt(G.head, G.ha), s = 1 - 0.5 * G.k, at = (x, y) => at0(x * s, y * s), j = p.jaw * 26 * D2R, J = (x, y) => ceOn(at(-4, 3), G.ha + j, (x + 4) * s, (y - 3) * s), m = clamp(p.melt, 0, 1.2);
  ceTube(ceSpline([[at(-7, -7).x, at(-7, -7).y, 3.2], [at(-19, -15).x, at(-19, -15).y, 2.8], [at(-31, -16).x, at(-31, -16).y, 2], [at(-42, -11).x, at(-42, -11).y, 0.8]]), (q, v, r, l) => ceTone(HK.horn, l * 4 - (q % 4 < 1 ? 1 : 0)));          // (the far horn)
  // the inside of its mouth, then the lower jaw with its teeth
  cePoly([at(-2, 1), at(22, 1), J(21, 3), J(4, 6)], (x, y) => (m > 0.15 ? ceTone(HK.melt, m * 4.4 * (0.6 + 0.6 * bzNoise(x / 3, y / 3 - p.T * 3, 2))) : HK.hide[0]));
  cePoly([J(-9, 3), J(4, 4.4), J(16, 3.4), J(24, 1.4), J(23, 5), J(10, 9), J(-4, 9.4)], (x, y, l, d) => ceTone(HK.hide, d < 1 ? (l > 0.6 ? 5 : 0.6) : l * 4.2)); prPart(); for (const x of [8, 13, 18, 22]) { prDot(J(x, 2.6), HK.claw[4]); prDot(J(x, 1.4), HK.claw[3]); }
  // the skull: long and flat, plates along the brow with gold leaf burnt into them
  cePoly([at(-13, -4), at(-8, -10), at(0, -12.4), at(7, -9.4), at(17, -6.6), at(25, -4.4), at(29, -1), at(27, 2.6), at(17, 2.4), at(6, 4), at(-4, 6.4), at(-12, 5)], (x, y, l, d) => {
    const dx = x - G.head.x, dy = y - G.head.y, u = dx * Math.cos(G.ha) + dy * Math.sin(G.ha), w = -dx * Math.sin(G.ha) + dy * Math.cos(G.ha), n = bzNoise(u / 5, w / 3.4, 14); if (d < 1) return ceTone(HK.hide, l > 0.5 ? 6 : 0.6); if (w < -3 && n > 0.56) return ceTone(HK.gold, l * 5.4 - 0.4); return ceTone(HK.hide, Math.pow(l, 1.4) * 5.8 + ((u + 40) % 6 < 1.2 ? -1.2 : 0) + (n - 0.5) * 1.6);
  });
  prPart(); for (const [x, y] of [[26, 3.6], [22, 3.8], [17, 3.4], [12, 3.8]]) { prDot(at(x, y), HK.claw[4]); prDot(at(x, y + 1.2), HK.claw[3]); } prDot(at(26, -2.4), HK.hide[0]); prDot(at(25, -2.4), HK.hide[0]);
  // the eye: one long slit
  prPart(); prNoRim(); const e = clamp(p.eye, 0, 2); if (e > 0.1) { for (let i = -1; i < 8; i++) prDot(at(3 + i, -7 + i * 0.5), HK.hide[0]); for (let i = 0; i < 7; i++) prDot(at(3 + i, -5.8 + i * 0.5), e > 1.3 ? HK.melt[5] : i > 1 && i < 5 ? HK.melt[5] : HK.melt[4]); for (let i = 1; i < 5; i++) prDot(at(3 + i, -4.8 + i * 0.5), HK.melt[e > 0.6 ? 3 : 2]); } else prLine(at(4, -5), at(9, -3), HK.hide[0], false);
  ceTube(ceSpline([[at(-4, -9).x, at(-4, -9).y, 3.8], [at(-16, -19).x, at(-16, -19).y, 3.4], [at(-30, -23).x, at(-30, -23).y, 2.4], [at(-45, -19).x, at(-45, -19).y, 0.8]]), (q, v, r, l) => ceTone(q > 34 ? HK.gold : HK.horn, l * 5 - (q % 4.4 < 1.1 ? 1.3 : 0)));          // (the near horn)
  // melted gold running out between its teeth
  if (m > 0.3) { prPart(); prNoRim(); for (let i = 0; i < 5; i++) { const x = 6 + i * 4.4, ph = (p.T * (1.1 + 0.4 * hash2(i, 1, 2)) + hash2(i, 2, 2)) % 1, b = J(x, 5); for (let k = 0; k < 3 + 9 * ph * m; k++) prDot({ x: b.x, y: b.y + k }, ceTone(HK.melt, 5 - k * 0.4)); } }
}
function hkIdolDraw(q, an, o) {          // a gold statue of a knight, as long as a man, held by the feet; q where its feet are
  const at = hkAt(q, an), G = (x, y, l, d) => ceTone(HK.gold, (d < 1.1 ? (l > 0.5 ? 6 : 0.6) : 1.2 + Math.pow(l, 1.3) * 4.4) + (bzNoise(x / 3, y / 3, 3) - 0.5) * 1.2); cePoly([at(-2, -5), at(20, -4), at(21, 4), at(-2, 5)], G); prPart(); prLine(at(0, 0), at(19, 0), HK.gold[1], false);
  cePoly([at(18, -5), at(27, -8), at(37, -9.6), at(39, -4), at(39, 4), at(37, 9.6), at(27, 8), at(18, 5)], G); cePoly([at(22, -10), at(36, -12), at(38, -7), at(26, -5)], G); cePoly([at(22, 10), at(36, 12), at(38, 7), at(26, 5)], G); prPart(); prLine(at(8, -1), at(34, 0), HK.gold[6], false); prLine(at(30, -5), at(30, 5), HK.gold[6], false); if (!(o && o.headless)) { cePoly([at(39, -3), at(42, -5.4), at(48, -5), at(51, 0), at(48, 5), at(42, 5.4), at(39, 3)], G); prPart(); prLine(at(45, -3.4), at(45, 3.4), HK.gold[0], false); }
}
function hkCrownDraw(q, an, s = 1) { const at = hkAt(q, an), G = (x, y, l, d) => ceTone(HK.gold, d < 1 ? 5.6 : 1.4 + l * 4); cePoly([[-9, 3], [9, 3], [11, -8], [6, -2], [3, -10], [0, -2], [-3, -10], [-6, -2], [-11, -8]].map(([x, y]) => at(x * s, y * s)), G); prPart(); for (const x of [-6, 0, 6]) prDot(at(x * s, 1), HK.melt[1]); }

// ---------------------------------------------------------------- poses
const HK_BASE = { adv: 0, fl: 1, bx: 0, by: 0, tl: 0, hx: 64, hy: -54, ha: 20, jaw: 0.14, nx: 42, ny: -7, fx: 58, fy: -8, na: 22, fa: 18, curl: 0, ra: 0, hold: 0, ia: 170, br: 0, melt: 0, eye: 1, go: 0, gait: 0, run: 0, half: 0, gone: 0, T: 0 };
const HK_POSES = (function () {
  const A = o => Object.assign({}, HK_BASE, o), S = o => A(Object.assign({ adv: 1 }, o)), P = { idle: A({}) }; P.home = P.idle; P.guard = P.idle;
  P.hkWalk = S({ go: 1, run: 1, by: 1, tl: 3, hx: 66, hy: -32, ha: 8, jaw: 0.2 }); P.hkWalkB = A({ go: 1, run: 1, by: 1, tl: -2, hx: 58, hy: -40, ha: 18 }); P.hkReady = S({ by: 2, tl: 2, hx: 60, hy: -36, ha: 14, jaw: 0.25 });
  // Coin Toss: the near claw back into its own shell, then four hard flicks
  P.hkTsW = A({ bx: -5, by: 2, tl: -5, hx: 58, hy: -46, ha: 20, nx: 14, ny: -62, na: 200, jaw: 0.1 }); P.hkTs = A({ bx: 5, by: 1, tl: 4, hx: 66, hy: -40, ha: 10, nx: 68, ny: -42, na: -12, jaw: 0.4 }); P.hkTsB = A({ bx: 0, by: 2, tl: 0, hx: 62, hy: -44, ha: 14, nx: 46, ny: -52, na: -50, jaw: 0.2 });
  // Old Blades: flat to the ground, every sword in it standing up; then the shake that throws them
  P.hkBrW = A({ by: 11, tl: -4, hx: 58, hy: -24, ha: -4, nx: 50, ny: -5, fx: 64, fy: -6, br: 1, jaw: 0.2, melt: 0.2 }); P.hkBr = A({ by: -9, bx: -3, tl: -13, hx: 54, hy: -62, ha: -18, nx: 46, ny: -6, fx: 60, fy: -7, br: 1, jaw: 0.9, gone: 1 }); P.hkBrE = A({ by: 2, tl: -1, hx: 60, hy: -42, ha: 10, jaw: 0.3, gone: 1 });
  // Called Back: its head up and a low pull
  P.hkCaW = A({ by: 2, tl: 3, hx: 66, hy: -30, ha: 22, jaw: 0.5, melt: 0.5, gone: 1, eye: 1.6 }); P.hkCa = A({ bx: -6, by: -3, tl: -8, hx: 50, hy: -58, ha: -16, jaw: 0.9, melt: 0.6, gone: 1, eye: 2, nx: 38, fx: 52 });
  // Gold Slide: up on its claws and the whole shell tipped over forwards
  P.hkSlW = A({ by: -8, bx: -8, tl: -15, hx: 48, hy: -66, ha: -8, nx: 36, ny: -7, fx: 50, fy: -8, jaw: 0.3 }); P.hkSl = A({ by: 4, bx: 6, tl: 24, hx: 66, hy: -18, ha: 26, nx: 48, ny: -5, fx: 64, fy: -6, jaw: 0.6 });
  // the Idol: dragged out by the feet, along the ground behind, and over
  P.hkIdW = A({ bx: -4, by: 1, tl: -6, hx: 54, hy: -46, ha: 24, nx: 12, ny: -58, na: 190, hold: 0 }); P.hkIdD = S({ go: 1, run: 1, by: 2, tl: 4, hx: 66, hy: -34, ha: 8, nx: 26, ny: -13, na: 160, hold: 1, ia: 171, jaw: 0.3 }); P.hkIdG = S({ by: 6, bx: -7, tl: -5, hx: 56, hy: -40, ha: 12, nx: 14, ny: -18, na: 170, hold: 1, ia: 172, jaw: 0.2 }); P.hkIdU = S({ by: -10, bx: -2, tl: -16, hx: 52, hy: -68, ha: -10, nx: 40, ny: -76, na: 262, hold: 1, ia: 262, jaw: 0.7 }); P.hkId = S({ by: 6, bx: 8, tl: 13, hx: 62, hy: -44, ha: 22, nx: 62, ny: -34, na: 38, hold: 1, ia: 36, jaw: 0.9 }); P.hkIdE = S({ by: 4, bx: 4, tl: 7, hx: 62, hy: -38, ha: 18, nx: 56, ny: -22, na: 30, hold: 0, jaw: 0.3 });
  // Molten Gold: the throat fills, the head goes up, and it pours
  P.hkMlW = A({ by: 1, bx: -4, tl: -5, hx: 52, hy: -58, ha: 24, jaw: 0.15, melt: 0.9, eye: 1.6 }); P.hkMl = A({ by: 2, bx: 3, tl: 2, hx: 70, hy: -52, ha: 6, jaw: 1, melt: 1.2, eye: 2 }); P.hkMlE = A({ by: 2, tl: 1, hx: 64, hy: -42, ha: 18, jaw: 0.5, melt: 0.5 });
  // Crown: one claw high over their head with it, and down
  P.hkCrW = S({ bx: -4, by: -4, tl: -9, hx: 54, hy: -54, ha: 18, nx: 30, ny: -66, na: -80, hold: 2 }); P.hkCrH = S({ by: -8, tl: -13, hx: 52, hy: -60, ha: 26, nx: 56, ny: -78, na: -20, hold: 2, jaw: 0.3 }); P.hkCr = S({ by: 4, bx: 6, tl: 6, hx: 62, hy: -46, ha: 20, nx: 72, ny: -42, na: 62, hold: 0, jaw: 0.6 }); P.hkCrE = S({ by: 3, tl: 3, hx: 62, hy: -40, ha: 16, nx: 60, ny: -24, na: 40 });
  // Shell Roll: shut, and over and over
  P.hkRoH = A({ curl: 1, bx: 4, br: 0.6 }); P.hkRoW = A({ by: 4, tl: 6, hx: 50, hy: -26, ha: 46, nx: 34, ny: -10, fx: 46, fy: -10, curl: 0.45 }); P.hkRo = S({ curl: 1, bx: 4, br: 0.6, run: 1 }); P.hkRoE = S({ by: 2, tl: -2, hx: 60, hy: -38, ha: 10, jaw: 0.4 });
  // Grasp: across itself and out
  P.hkGrW = S({ bx: -6, by: 3, tl: -4, hx: 56, hy: -40, ha: 14, nx: 22, ny: -30, na: 150, jaw: 0.2 }); P.hkGr = S({ bx: 9, by: 2, tl: 6, hx: 60, hy: -42, ha: 10, nx: 76, ny: -24, na: 4, jaw: 0.7 }); P.hkGrE = S({ bx: -2, by: 1, tl: -4, hx: 54, hy: -44, ha: 26, nx: 36, ny: -36, na: 220, jaw: 0.3 });
  // Dragon's Share: claws in, the shell opened, the roar that calls it up, and the head that brings it down
  P.hkShW = A({ by: 9, bx: -6, tl: -8, hx: 52, hy: -28, ha: 14, nx: 46, ny: -4, fx: 60, fy: -5, melt: 0.8, eye: 1.8, jaw: 0.2, br: 1 }); P.hkSh = A({ by: -6, bx: 4, tl: 22, hx: 60, hy: -34, ha: 30, nx: 46, ny: -5, fx: 62, fy: -6, melt: 1, jaw: 0.8, eye: 2 }); P.hkShR = A({ by: -12, bx: -4, tl: -20, hx: 44, hy: -80, ha: -38, nx: 40, ny: -8, fx: 54, fy: -9, melt: 1.2, jaw: 1, eye: 2, br: 1 }); P.hkShB = A({ by: 8, bx: 8, tl: 13, hx: 70, hy: -18, ha: 24, nx: 50, ny: -4, fx: 66, fy: -5, melt: 1.1, jaw: 1, eye: 2 }); P.hkShE = A({ by: 7, bx: 2, tl: 5, hx: 62, hy: -20, ha: 24, melt: 0.3, jaw: 0.3, eye: 0.8 });
  // falling
  P.hkFlJ = A({ by: -7, bx: -8, tl: -12, hx: 50, hy: -62, ha: -20, jaw: 1, nx: 50, ny: -40, na: -40 }); P.hkFlS = A({ by: 4, tl: 4, hx: 62, hy: -26, ha: 24, jaw: 0.4, nx: 50, fx: 64 }); P.hkFlC = A({ by: 12, bx: -4, tl: 2, hx: 36, hy: -12, ha: 60, jaw: 0.1, nx: 30, ny: -7, na: 150, fx: 44, fy: -7, fa: 150, eye: 0.6, half: 1 }); P.hkFlE = A({ by: 14, bx: -4, tl: 3, hx: 34, hy: -9, ha: 64, jaw: 0, nx: 26, ny: -6, na: 160, fx: 40, fy: -6, fa: 160, eye: 0, half: 1 });
  P.hkHeap = A({ curl: 1, by: 12, br: 0 }); P.hkUp = A({ curl: 0.3, by: -4, tl: -6, hx: 54, hy: -50, ha: -4, jaw: 0.6 });
  return P;
})();

ART.hoard = {
  rest: 'idle', facing: 'left', poses: HK_POSES, mass: 4, stride: 26, stepSfx: 'hkStep', stepShake: 0.9, noSwing: true, hitY: 44, hitX: 46, front: 50, tall: 96, wide: 120, camTall: 170, face: { x: 71, y: -54, size: 36 },
  shoulder: p => ({ x: p.nx, y: p.ny }), edge(p) { const G = hkRig(p); return [G.sh, G.n]; },
  hurt: (h, p) => ({ bx: p.bx - 4, tl: p.tl - 4, hx: p.hx - 7, hy: p.hy - 5, ha: p.ha - 12, jaw: Math.max(p.jaw, 0.5) }),
  // It breathes low. Its head goes slowly from one end of you to the other. Every so often one claw goes back and settles the shell, and
  // the coins shift. Once the shell is split it can't keep still: the claws rake what has fallen out back in under itself.
  idle(p, t, id, ctx) {
    const b = Math.sin(t * 1.7 + id); p.by += 0.9 * b; p.hy += 1.3 * Math.sin(t * 1.7 + id - 0.7); p.tl += 0.6 * b; const T = (t + id * 1.7) % 10, l = castBump(T, 1.2, 4.6, 1, 1.2), s = castBump(T, 6, 8.2, 0.6, 0.6); p.hx += 4 * l; p.hy += 7 * l; p.ha += -7 * l + 3 * Math.sin(t * 0.8); p.jaw += 0.12 * l;
    if (p.half) { const k = t * 4.6, r = castBump(T, 4.8, 9.6, 0.3, 0.3), w = Math.max(0, Math.sin(k)) * r; p.nx += 15 * Math.cos(k) * r; p.ny -= 8 * w; p.fx -= 13 * Math.cos(k) * r; p.fy -= 7 * Math.max(0, -Math.sin(k)) * r; p.hy += 6 * r; p.ha += 8 * r; p.by += 1.4 * Math.abs(Math.sin(k)) * r; } else if (s > 0) { p.nx += -20 * s; p.ny -= 40 * s; p.na += 150 * s; p.hx -= 6 * s; p.hy -= 6 * s; p.tl -= 3 * s + 1.4 * Math.sin(t * 9) * s; } if (ctx && ctx.aimed) { p.by += 3; p.hx -= 4; p.jaw += 0.15; p.br += 0.4; }
  },
  state(v, p, t, a) {
    const u = v.u; p.T = Math.floor(t * 14) / 14; p.half = Math.max(p.half, u.hkHalf ? 1 : 0); if (u.hkBlades) p.gone = 1; if (p.half && !u.down) p.melt = Math.max(p.melt, 0.22 + 0.08 * Math.sin(t * 5));
    // a ball turns as far as it has gone
    const x = v.x; if (v.hkX == null || p.curl < 0.05) v.hkRa = 0; else v.hkRa = (v.hkRa || 0) + (v.flip ? -1 : 1) * (x - v.hkX) / 34; v.hkX = x; v.hkY = v.y; p.ra = (v.hkSpin || 0) + v.hkRa;
  },
  glowOf(v, t, out) { const p = v.p; if (!p || p.T == null) return; const G = hkRig(p), s = v.flip ? -1 : 1, al = v.alpha == null ? 1 : v.alpha, put = (q, r, a, c) => out.push({ x: v.x + s * q.x, y: v.y + q.y, r, col: c || [255, 190, 90], a: a * al }); put(G.O, 62, 0.14 + 0.2 * Math.min(1, p.melt) + 0.1 * p.half); if (G.k < 0.5 && p.eye > 0.1) put(hkAt(G.head, G.ha)(7, -4), 12, 0.26 * p.eye); if (p.melt > 0.3 && p.jaw > 0.3) put(hkMouth(p), 40, 0.4 * Math.min(1, p.melt), [255, 160, 60]); },
  draw(p, st, o = {}) {
    const G = hkRig(p), t = p.T, half = p.half > 0.5; prBegin(-118, -150, 128, 12); const vis = G.c < 0.92, sk = { melt: clamp(p.melt, 0, 1), half, t };
    if (vis) { const T = ceOn(G.O, G.a, -44, 18), w = 3 * Math.sin(t * 1.3); if (G.k < 0.4) ceTube(ceSpline([[T.x + 6, T.y, 8], [T.x - 12, T.y + 6 + w * 0.3, 6], [T.x - 27, Math.min(-3, T.y + 14 + w), 3.6], [T.x - 41, Math.min(-2, T.y + 12 + w * 1.6), 1]]), hkHide(T, { far: true })); hkLeg({ x: G.hip.x + 8, y: G.hip.y - 2 }, { x: G.hf.x + 14, y: G.hf.y - 3 }, p, true); hkArm(G.fs, G.eF, G.f, p.fa, p, true); }
    // whatever is stuck in it stands out behind the shell
    if (!p.gone) HK_SPINES.forEach(([a, L, k, le], i) => { const r = hkRim(G, a, 0.84), an = Math.atan2(r.y - G.O.y, r.x - G.O.x) + (le * D2R) * (1 - p.br), up = L * (0.72 + 0.5 * clamp(p.br, 0, 1)) + (p.br > 0 ? Math.sin(t * 40 + i * 2) * 0.8 * p.br : 0); hkSpine(r, an, up, k); });
    if (vis) { ceTube(ceSpline([[ceOn(G.O, G.a, -40, 14).x, ceOn(G.O, G.a, -40, 14).y, 12], [ceOn(G.O, G.a, 0, 18).x, ceOn(G.O, G.a, 0, 18).y, 15], [ceOn(G.O, G.a, 34, 8).x, ceOn(G.O, G.a, 34, 8).y, 12]]), hkHide(G.O, { pale: true, smooth: true }));
      const M = { x: lerp(G.nk.x, G.head.x, 0.5) + 2, y: lerp(G.nk.y, G.head.y, 0.5) - 5 }; ceTube(ceSpline([[G.nk.x - 6, G.nk.y + 2, 12], [M.x, M.y, 10], [G.head.x - 4, G.head.y, 8]]), hkHide(G.nk, { pale: true })); if (p.hold === 1 && G.n.x < 45) hkIdolDraw(hkAt(G.n, p.ia * D2R)(-6), p.ia * D2R); hkHead(G, p); }
    // the shell
    const P = [], n = 40; for (let i = 0; i < n; i++) { const d = i / n * 360 - 180, e = lerp(1, 0.98, G.k) + (hash2(i, 3, 8) - 0.5) * 0.17 + (d < -80 && d > -170 ? 0.13 * (1 - G.k) * Math.sin((-80 - d) / 90 * Math.PI) : 0) + (d > 10 && d < 170 ? -0.36 * (1 - G.k) * Math.sin(d * D2R) : 0); P.push(hkRim(G, d, e)); } const ca = Math.cos(-G.a), sa = Math.sin(-G.a);
    cePoly(P, (x, y, l, d) => { const dx = x - G.O.x, dy = y - G.O.y, u = dx * ca - dy * sa, w = dx * sa + dy * ca, r = Math.hypot(dx / G.rx, dy / G.ry), L = ceLight(clamp(dx / G.rx, -1, 1) * 0.92, clamp(dy / G.ry, -1, 1) * 0.96); if (half && G.k < 0.5) { const c = Math.abs(u + 4 + 7 * Math.sin(w * 0.22) + (bzNoise(w / 4, 2, 3) - 0.5) * 8); if (w < 14 && c < 3.4 - w * 0.05) return c < 1.6 ? ceTone(HK.melt, 1.4 + 2.4 * bzNoise(u / 4, w / 5 - t, 4) + sk.melt) : HK.crust[0]; } if (d < 1) return L > 0.45 && bzNoise(u / 6, w / 6, 21) > 0.42 ? HK.gold[L > 0.7 ? 5 : 4] : HK.crust[0]; return hkSkin(u, w, L * (r > 0.9 ? 0.8 : 1), d, sk); });
    // a shield, a cup and a half-drowned helm in the side of it
    if (G.k < 0.6 || G.c >= 0.92) { const Q = ceOn(G.O, G.a, -22, -8), e = hkAt(Q, G.a); cePoly([e(-9, -5), e(-1, -10), e(9, -5), e(6, 5), e(1, 8), e(-3, 3), e(-8, 4)], (x, y, l, d) => { const n = bzNoise(x / 3, y / 3, 4); return ceTone(d < 1.2 ? HK.gold : n > 0.6 ? HK.crust : HK.steel, d < 1.2 ? 2.6 : 0.5 + l * 2.2 + (n - 0.5)); }); const H = hkAt(ceOn(G.O, G.a, 18, -16), G.a - 0.4); cePoly([H(-6, 4), H(-7, -3), H(-3, -8), H(3, -8), H(7, -3), H(6, 4)], (x, y, l, d) => ceTone(HK.steel, d < 1 ? 2.8 : 0.4 + l * 2.6)); prPart(); prLine(H(-2, -2), H(6, -2), HK.steel[0], false); }
    if (vis) { hkLeg(G.hip, G.hb, p, false); if (p.hold === 1 && G.n.x >= 45) hkIdolDraw(hkAt(G.n, p.ia * D2R)(-6), p.ia * D2R); if (p.hold === 2) hkCrownDraw(hkAt(G.n, p.na * D2R)(13, 2), (p.na + 60) * D2R * 0.3, 1); hkArm(G.sh, G.eN, G.n, p.na, p, false); }
    sprKeep(st, true, o.tint, '#ffc46a');
  },
};
smoothArt(ART.hoard, { lag: { tl: 0.06, hx: 0.04, hy: 0.05 }, hold: { by: 0.7, hy: 0.9, tl: 0.5 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.hoard = { slant: 0, line: '#140a03', drop: '#4a2a08', fill: ['#fffbe0', '#ffe596', '#d8a43a', '#9d6c1d', '#664211'] };
