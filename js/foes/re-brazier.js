'use strict';
// AREAS 1 TO 3, AGAIN: the Brazier Bearer (area 2, act 6; docs/plan/90-areas-1-to-3-again.md). Loaded last.
// A stoker who walks to work with the furnace in their arms. Not fast, not angry: they feed things. The young ones first, you after.
// What they leave is embers as a MASS: poured, thrown and heaped like grain, black on top and orange in every gap; never single glowing dots. And the light of the pot, whose slots lie over the ground as bars.
const REBZ_C = ['#120b0b', '#22140f', '#4a1a0c', '#8f2c0a', '#d85c10', '#ff9a30', '#ffd27a'];
for (const k of ['bzPour', 'bzShovel', 'bzCough', 'bzWalk', 'bzOffer', 'bzFeed']) FOE_SHAPES[k] = () => {};
// a heap of coals seen from outside: every coal dark, the gaps between them alight; heat 1 fresh .. 0 dead      (x, y: where in the heap)
function reBzCoals(x, y, heat, sd) {
  const G = 4.6, X = Math.floor(x / G), Y = Math.floor(y / G); let a = 9, b = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = (X + i + 0.15 + 0.7 * hash2(X + i, Y + j, sd)) * G, cy = (Y + j + 0.15 + 0.7 * hash2(X + i, Y + j, sd + 1)) * G, d = Math.hypot(x - cx, y - cy); if (d < a) { b = a; a = d; id = hash2(X + i, Y + j, sd + 2); } else if (d < b) b = d; }
  const seam = b - a; if (seam < 1.15) return heat > 0.75 ? (seam < 0.55 ? 6 : 5) : heat > 0.5 ? 5 : heat > 0.3 ? 4 : heat > 0.12 ? 3 : 1; if (heat > 0.6 && id > 0.72) return a < 1.3 ? 5 : 4; if (heat > 0.35 && id > 0.55) return 3; return id < 0.4 ? 1 : 2 - (heat < 0.15 ? 1 : 0);
}

// ---------------------------------------------------------------- how they move
{
  const P = BZ_POSES, set = (n, o) => { for (const k in P) if (k === n || (k.startsWith(n) && /^F?(6[23]|_)/.test(k.slice(n.length)))) Object.assign(P[k], o); };
  // Pour: bent right back under the ball on their belly, then the whole back goes over with it
  set('poHigh', { lean: -16, tip: -16, drop: 5, ff: 15, fb: -10 }); set('poTip', { lean: 16, drop: 9, ff: 19, fb: -14 }); set('poTipF', { lean: 21, tip: 24, drop: 12, ff: 19, fb: -14 }); set('poShake', { lean: 15, drop: 7, ff: 19, fb: -14 });
  // Coal Shovel: three different throws. Low and underhand; over the shoulder; and with a step, both hands down the shaft
  rePoses(['brazier'], P.svWind, {
    reSvLowA: { lean: -8, tip: 4, drop: 9, rHx: -7, rHy: -30, ra: 128, load: 1, ff: 15, fb: -12 }, reSvGoA: { lean: 9, tip: 4, drop: 3, rHx: 16, rHy: -36, ra: -34, ff: 16, fb: -13, fby: 2 }, reSvEndA: { lean: 3, tip: -6, drop: 0, rHx: 15, rHy: -45, ra: -78, ff: 15, fb: -12, fby: 4 },
    reSvHiB: { lean: -13, tip: -8, drop: 6, rHx: -8, rHy: -52, ra: 200, load: 1, ff: 11, fb: -13 }, reSvGoB: { lean: 13, tip: 10, drop: 6, rHx: 17, rHy: -50, ra: -24, ff: 19, fb: -13, fby: 3 }, reSvEndB: { lean: 19, tip: 22, drop: 10, rHx: 17, rHy: -33, ra: 26, ff: 19, fb: -13 },
    reSvLowC: { lean: -13, tip: 8, drop: 15, rHx: -12, rHy: -24, ra: 150, load: 1, ff: 9, fb: -15 }, reSvGoC: { lean: 14, tip: 0, drop: 7, rHx: 20, rHy: -34, ra: -46, ff: 25, fb: -15, fby: 5 }, reSvEndC: { lean: 5, tip: -14, drop: 2, rHx: 16, rHy: -48, ra: -96, ff: 24, fb: -13, fby: 6 },
  });
  const M = MOVES.bzShovel, L0 = M.lead.findIndex(k => k[1] === 'svDig'); if (L0 > 0) M.lead = M.lead.slice(0, L0).concat([[0.95, 'svDig', 0.15, 'in'], [1.1, 'reSvLowA', 0.14, 'out'], [1.2, 'reSvGoA', 0.1, 'in'], [1.31, 'reSvEndA', 0.11, 'out'], [1.46, 'svWind', 0.15]]);
  M.blows[0].keys = [[-0.12, 'svDig', 0.16, 'in'], [0.04, 'reSvHiB', 0.16, 'out'], [0.15, 'reSvGoB', 0.1, 'in'], [0.27, 'reSvEndB', 0.12, 'out'], [0.4, 'svWind', 0.13]];
  M.blows[1].keys = [[-0.12, 'svDig', 0.16, 'in'], [0.04, 'reSvLowC', 0.16, 'out'], [0.15, 'reSvGoC', 0.1, 'in'], [0.27, 'reSvEndC', 0.12, 'out'], [0.45, 'svWind', 0.16]];
  // Feed: down on their knees to it; the coal held out, then tossed soft and low
  set('fdHold', { lean: 9, tip: 4, drop: 10, ff: 16, fb: -12, lHx: 25, lHy: -38 }); set('fdCock', { lean: 10, tip: 6, drop: 13, ff: 17, fb: -13, lHx: 6, lHy: -20 }); set('fdToss', { lean: 12, tip: 2, drop: 10, ff: 17, fb: -13, lHx: 27, lHy: -40 }); set('fdTossF', { lean: 9, tip: -4, drop: 8, ff: 17, fb: -12, lHx: 26, lHy: -52 }); set('fdWatch', { lean: 6, tip: 4, drop: 7, ff: 14, fb: -11 });
  // Hot Coal: folded double over what they've swallowed; the cough throws the whole back up
  set('ctSwell', { lean: 15, tip: 26, drop: 9, ff: 14, fb: -12, chest: 1.3 }); set('ctFull', { lean: 24, tip: 40, drop: 15, ff: 15, fb: -13, chest: 1.75, rHx: 13, rHy: -15, lHx: 16, lHy: -19 }); set('ctCough', { lean: 1, tip: -4, drop: 3, ff: 17, fb: -13, chest: 0.6 }); set('ctCoughF', { lean: 7, tip: 4, drop: 4 });
  // Fire Walk: three heavy steps; and the bell comes down with all of them behind it
  set('wkRaise', { lean: -12, drop: 5 }); set('wkRaise2', { lean: -17, drop: 3 }); set('wkSlam', { lean: 23, tip: 20, drop: 14, ff: 21, fb: -16 }); set('wkSlamF', { lean: 17, drop: 11, ff: 20, fb: -15 });
  ART.brazier.camTall = 132; Object.assign(MOVES.bzWalk, { camTall: 156 }); Object.assign(MOVES.bzOffer, { camTall: 168 });
}

// ---------------------------------------------------------------- embers, poured
// out of the lip of the pot, down, and along the ground to them: one stream, dark on top, breaking open orange as it goes      { x0, y0: the lip, gx, gy: where it meets the ground, x1, y1, t0, T1: there, T2: the last of it, life }
FX_FLOOR.add('reBzRiver');
FX_KINDS.reBzRiver = (q, e, u, dt) => {
  const T = e.t0 + dt, D = Math.hypot(e.x1 - e.gx, e.y1 - e.gy) || 1, k = clamp((dt - 0.1) / (e.T1 - e.t0 - 0.1), 0, 1), f = 1 - Math.pow(1 - k, 1.6), n = Math.round(D * f), sd = (e.seed || 1) + 301, cool = clamp((T - e.T2) / 1.6, 0, 1), gone = bxFade(u, 0.82), dir = Math.sign(e.x1 - e.gx) || -1, sl = (e.y1 - e.gy) / D, flow = Math.min(dt, e.T2 - e.t0) * 74;
  for (let i = 0; i <= n; i++) { const s = i / D, x = Math.round(e.gx + (e.x1 - e.gx) * s), head = n - i, w = (5 + 3 * A2FX.vn(i * 0.08, 1, sd)) * Math.min(1, (i + 4) / 9) * (k < 1 ? Math.min(1, (head + 2) / 6) * (1 + 0.5 * Math.exp(-head / 7)) : 1), hump = (k < 1 ? 5 * Math.exp(-head / 8) : 0) + 1.5, cy = e.gy + (e.y1 - e.gy) * s + 1.4 * Math.sin(i * 0.09 + sd); for (let j = Math.floor(-w * 0.62 - hump); j <= w * 0.62; j++) { const y = Math.round(cy + j), edge = j - (-w * 0.62 - hump) < 1.2 ? 1 : w * 0.62 - j < 1 ? -1 : 0; if (hash2(x, y, sd) < gone) continue; const heat = clamp(1 - cool * 1.25 - head / 330 + (A2FX.vn((i - flow) * 0.07, j * 0.2, sd + 4) - 0.5) * 0.9, 0, 1), c = edge < 0 ? 0 : reBzCoals(i - flow, j * 1.7, edge ? heat * 0.5 : heat, sd); q.fillStyle = REBZ_C[c]; q.fillRect(x, y, 1, 1); } }
};
FX_KINDS.reBzFall = (q, e, u, dt) => { const sd = (e.seed || 1) + 311, on = clamp(dt / 0.1, 0, 1), P = e.to(), end = clamp((u - 0.86) / 0.14, 0, 1), H = e.gy - P.y, dir = Math.sign(e.gx - P.x) || -1; for (let i = Math.round(H * end); i < H * on; i++) { const f = i / H, x = lerp(P.x, e.gx, 1 - (1 - f) * (1 - f)), w = 5.5 - 1.5 * Math.sin(f * 3) + 3 * f * f; for (let j = -w; j <= w; j++) { const c = reBzCoals(j * 1.3 + 40, i * 0.62 - dt * 150 * (0.6 + 0.4 * f), 1 - 0.5 * Math.abs(j / w) + (j * dir > w - 2 ? -0.6 : 0), sd); q.fillStyle = REBZ_C[c]; q.fillRect(Math.round(x + j), Math.round(P.y + i), 1, 1); } } };
// piled up against them on the side it came from; it slumps and goes black      { x, y, dir, W, H, life }
FX_KINDS.reBzHeap = EnPaint.wrap((q, e, u, dt, t) => {
  const sd = (e.seed || 1) + 321, up = easeOut(clamp((dt + 0.02) / 0.1, 0, 1)), dn = smooth(clamp((u - 0.5) / 0.5, 0, 1)), H = e.H * up * (1 - 0.72 * dn), W = e.W * (0.75 + 0.25 * up + 0.12 * dn), heat0 = 1 - 1.05 * smooth(clamp((dt - 0.15) / (e.life * 0.8), 0, 1)), gone = bxFade(u, 0.88);
  for (let k = -11; k < W; k++) { const f = k < 0 ? 1 + k / 11 : 1 - k / W, top = H * (k < 0 ? Math.sqrt(Math.max(0, f)) : Math.pow(f, 1.25)) * (0.86 + 0.2 * A2FX.vn(k * 0.16, 1, sd)), foot = 3 * Math.sqrt(Math.max(0, f)); for (let j = -foot; j < top; j++) { const X = Math.round(e.x - e.dir * k), Y = Math.round(e.y - j); if (hash2(X, Y, sd) < gone) continue; const heat = clamp(heat0 + 0.18 * (j / Math.max(1, H)) - (top - j < 2 ? 0.35 : 0), 0, 1); fxPx(q, X, Y, REBZ_C[j < -foot + 1.2 ? 0 : reBzCoals(k + dt * 14 * (1 - u), j * 1.25 + 50, heat, sd)]); } }
  const S = []; if (dt < 0.42) for (let i = 0; i < 6; i++) S.push([e.x - e.dir * (i * W / 7 - 5), e.y - H * (1 - i / 7) * 0.8, 4.4 * (1 - dt / 0.5), 1.05 - dt]); if (S.length) bzBlaze(q, S, { t, seed: sd, lick: 11, wind: e.dir * 0.5, cut: dt * 1.4 });
});

// ---------------------------------------------------------------- embers, thrown: one flat sheet off the blade of the shovel, that opens like thrown grain, comes down slanting, goes through them as a band and lies behind them in a smear
// { x0, y0, x1, y1, h, D: when it's there, w: how much, life }
FX_KINDS.reBzSheet = EnPaint.wrap((q, e, u, dt) => {
  const s = dt / e.D, sd = (e.seed || 1) + 331, at = f => ({ x: lerp(e.x0, e.x1, f), y: lerp(e.y0, e.y1, f) - e.h * 4 * f * (1 - f) }), g = Math.min(s, 1.5), A = at(g), B = at(g + 0.03), vx = B.x - A.x, vy = B.y - A.y, V = Math.hypot(vx, vy) || 1, ux = vx / V, uy = vy / V, op = clamp(s, 0, 1), L = lerp(9, 30, op) * e.w, W = lerp(5, 17, op) * (0.7 + 0.3 * e.w), dn = clamp((s - 1) / 0.5, 0, 1); e.x = A.x; e.y = A.y;
  for (let a = -L; a <= L; a++) { const f = a / L, w = W * Math.pow(Math.max(0, 1 - f * f), 0.6) * (0.65 + 0.6 * A2FX.vn(a * 0.16, 1, sd)); for (let b = -w; b <= w; b += 0.8) { const X = Math.round(A.x + ux * a - uy * b * 0.9 - e.dir * b * 0.35), Y = Math.round(A.y + uy * a + ux * b * 0.9), z = Math.abs(b) / w; if (Y > e.y1 + 26 || hash2(X, Y, sd) < Math.max(0, op - 0.45) * 0.42 * (0.4 + z) + dn + (a < -L * 0.4 ? 0.25 : 0)) continue; fxPx(q, X, Y, REBZ_C[reBzCoals(a * 1.1 + 60, b * 1.2 + 60, clamp(1.05 - 0.45 * z - 0.2 * (f < 0 ? -f : 0), 0, 1), sd)]); } }
});
FX_FLOOR.add('reBzLie');
FX_KINDS.reBzLie = (q, e, u, dt) => { const sd = (e.seed || 1) + 341, go = easeOut(clamp(dt / 0.16, 0, 1)), cool = clamp(dt / (e.life * 0.7), 0, 1), gone = bxFade(u, 0.72); for (let k = -6; k < e.W * go; k++) { const f = Math.max(0, k) / e.W, h = (e.H || 7) * Math.sqrt(Math.max(0, k < 0 ? 1 + k / 6 : 1 - f * f)); for (let j = -h; j <= h; j++) { const X = Math.round(e.x + e.dir * k), Y = Math.round(e.y + j * 0.75), n = A2FX.vn(k * 0.11, j * 0.4, sd); if (n < 0.26 + 0.34 * f || hash2(X, Y, sd) < gone + f * 0.35) continue; q.fillStyle = REBZ_C[reBzCoals(k, j * 1.7 + 70, clamp(1 - cool * 1.2 - f * 0.25, 0, 1), sd)]; q.fillRect(X, Y, 1, 1); } } };
// the black channel and the black specks they leave
FX_FLOOR.add('reBzSpeck');
FX_KINDS.reBzSpeck = (q, e, u) => { const gone = bxFade(u, 0.8); for (let i = 0; i < e.n; i++) { const r = e.R * Math.pow(hash2(i, 1, e.seed), 0.7), a = (hash2(i, 2, e.seed) - 0.62) * 1.15, w = hash2(i, 3, e.seed) < 0.25 ? 3 : 2; if (hash2(i, 5, e.seed) < gone) continue; q.fillStyle = hash2(i, 4, e.seed) < 0.16 ? '#8f2c0a' : '#120b0b'; q.fillRect(Math.round(e.x + e.dir * r * Math.cos(a)), Math.round(e.y + r * Math.sin(a) * 0.36), w, 1); } };

// ---------------------------------------------------------------- the cough: a short thick gout, black inside, its lower edge alight, wide at the end      { x, y, dir, R, fall, life }
FX_KINDS.reBzGout = EnPaint.wrap((q, e, u, dt) => { const sd = (e.seed || 1) + 351, go = easeOut(clamp((dt + 0.02) / 0.09, 0, 1)), off = smooth(clamp((dt - 0.1) / (e.life - 0.1), 0, 1)), R = e.R; for (let k = 0; k < R * (go + 0.25 * off); k++) { const f = k / R; if (f < off * 0.95) continue; const w = (3 + 19 * Math.pow(f, 0.85)) * (1 - 0.45 * off) * (0.72 + 0.5 * A2FX.vn(k * 0.13 - dt * 13, 1, sd)), cy = e.y + e.fall * f * f - 16 * off * f; for (let j = -w; j <= w; j++) { const X = Math.round(e.x + e.dir * k), Y = Math.round(cy + j), z = j / w, n = A2FX.vn(k * 0.15 - dt * 15, j * 0.2, sd + 3); if (hash2(X, Y, sd) < off * 1.05 || (Math.abs(z) > 0.8 && n < 0.45) || (f > 0.86 && n < (f - 0.86) * 4)) continue; const hot = z > 0.42 ? (z - 0.42) * 6 + (n - 0.5) * 2.4 - off * 3 : 0; fxPx(q, X, Y, hot > 0.4 ? REBZ_C[clamp(Math.round(2.6 + hot), 3, 6)] : n > 0.71 && off < 0.4 ? REBZ_C[4] : z < -0.7 ? '#4a4048' : n > 0.55 ? '#2e262c' : '#17121a'); } } });
// the bars of light the pot's slots lay over the ground      { at: () => where, dir, a0, a1: from what turn to what, life }
FX_FLOOR.add('reBzBars');
FX_KINDS.reBzBars = (q, e, u, dt) => { const P = e.at(), o = Math.min(1, dt / 0.2, (e.life - dt) / 0.4), al = q.globalAlpha, tn = lerp(e.a0, e.a1, smooth(u)); if (o <= 0) return; q.fillStyle = '#ff8a2c'; for (let i = 0; i < 7; i++) { const an = tn + i / 7 * TAU, c = Math.cos(an), s = Math.sin(an) * 0.34; for (let r = 14; r < 150; r += 2) { const w = 2 + r * 0.075; q.globalAlpha = al * o * 0.13 * (1 - r / 150); q.fillRect(Math.round(P.x + c * r - w * Math.abs(s) * 2), Math.round(P.y + s * r - w * 0.4 * Math.abs(c)), Math.max(2, Math.round(w * Math.abs(s) * 4)), Math.max(1, Math.round(w * 0.8 * Math.abs(c)))); } } q.globalAlpha = al; };
FX_FLOOR.add('reBzStep');
FX_KINDS.reBzStep = (q, e, u, dt) => { const o = bxFade(u, 0.85); for (let y = -3; y <= 3; y++) { const w = Math.round(8 * Math.sqrt(1 - y * y / 12)); for (let x = -w; x <= w; x++) { const X = Math.round(e.x + x), Y = Math.round(e.y + y); if (hash2(X, Y, 3) < o) continue; q.fillStyle = w - Math.abs(x) < 1.5 || Math.abs(y) === 3 ? REBZ_C[dt < 0.6 ? 4 : 3] : '#0e0808'; q.fillRect(X, Y, 1, 1); } } };
// the bed of fire goes on past whoever's in it: one low front running the way they walked      { x0, x1, y, h, life }
FX_KINDS.reBzRush = (q, e, u, dt, t) => { const S = [], D = e.x1 - e.x0, f = 1 - Math.pow(1 - clamp(dt / (e.life * 0.75), 0, 1), 2), d = smooth(clamp((u - 0.45) / 0.55, 0, 1)); for (let i = 0; i < 15; i++) { const g = f - i * 0.045; if (g < 0) break; const z = i / 15; S.push([e.x0 + D * g, e.y - (e.h * (1 - z) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, z * 1.6 + 0.25)))) * 0.5, (e.h * 0.4 * (1 - 0.6 * z)) * (1 - 0.6 * d), 0.9 - 0.3 * z - 0.4 * d]); } bzBlaze(q, S, { t, seed: e.seed, lick: 15, wind: -Math.sign(D) * 0.7, cut: d * 0.8 }); };

// ---------------------------------------------------------------- what they lift out of the pot: dark inside, alight along its back; a brow, two horns, a jaw. It goes by behind each of them      { P: its way (bzWay), L: the times it's through somebody, t0, life }
// its head, seen from the side, snout to the right: coals packed into a skull, dark with fire in the seams, alight along the brow and the two horns. Gives a tone of REBZ_C, or -1
const REBZ_HD = { };
function reBzHead(x, y) {
  const X = Math.round(x * 2), Y = Math.round(y * 2), k = (X + 90) * 100 + Y + 50, H = REBZ_HD; if (H[k] !== undefined) return H[k]; x = X / 2; y = Y / 2;
  const ln = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; }, coal = h => reBzCoals(x * 1.5 + 60, y * 1.5 + 40, h, 5), horn = (A, B, C, w) => { let m = 9, S = 0; for (let i = 0; i <= 26; i++) { const g = i / 26, a = 1 - g, px = a * a * A[0] + 2 * a * g * B[0] + g * g * C[0], py = a * a * A[1] + 2 * a * g * B[1] + g * g * C[1], r = w * (1 - g * 0.88), d = Math.hypot(x - px, y - py) / r; if (d < m) { m = d; S = (y - py) / r; } } return m > 1 ? -1 : S < -0.35 ? 5 : S < 0.15 ? 3 : 1; };
  let v = -1; const top = ln([[-13, -4.6], [-9, -7.4], [-3, -8.4], [0.5, -10.2], [3.6, -8.6], [6.6, -5.4], [11, -4.4], [14.6, -5.4], [17.6, -3.4], [19.6, -0.4]], x), bot = ln([[-13, 6], [-8, 6], [-4, 3.2], [2, 2], [10, 2.5], [16.6, 3.2], [19.6, 0.6]], x), jt = ln([[-9, 4.8], [-2, 5], [6, 6.6], [14, 8.4]], x), jb = ln([[-9, 8], [-2, 10.4], [6, 11], [12, 10.4], [14, 8.6]], x);
  if (x >= -9 && x <= 14 && y >= jt && y <= jb) v = y - jt < 1.2 ? 4 : jb - y < 0.9 ? 0 : Math.min(2, coal(0.2));
  const far = horn([-7, -5], [-17, -8], [-28, -5], 1.9); if (far >= 0) v = Math.max(0, far - 2);
  if (x >= -13 && x <= 19.6 && y >= top && y <= bot) { const d = y - top; v = d < 0.9 ? 6 : d < 1.8 ? 5 : d < 2.8 ? 4 : bot - y < 0.9 ? 2 : coal(0.5 - 0.3 * clamp(d / 10, 0, 1)); const ey = -4.9 + (x - 1) * 0.42; if (x > 0 && x < 8.4 && Math.abs(y - ey) < 1.9) v = x > 1.8 && x < 7.4 && Math.abs(y - ey) < 0.8 ? 6 : 0; if (Math.hypot(x - 16, y + 1.6) < 1.1) v = 0; }
  const nr = horn([-4, -7.6], [-17, -17.5], [-35, -11], 2.8); if (nr >= 0) v = nr; return (H[k] = v);
}
FX_FLOOR.add('reBzWyrm');
FX_KINDS.reBzWyrm = (q, e, u, dt, t) => {
  const T = e.t0 + dt, end = e.P[e.P.length - 1][0], die = clamp((T - end + 0.12) / 0.34, 0, 1), LEN = 150, B = []; let p = bzWay(e.P, T), run = 0, s = T; B.push([p.x, p.y, 0]); while (run < LEN && s > e.t0) { s -= 0.005; const n = bzWay(e.P, s); run += Math.hypot(n.x - p.x, n.y - p.y); p = n; B.push([p.x, p.y, run]); } if (B.length < 4) return;
  const low = [], bk = []; let last = -9; for (let i = 0; i < B.length; i++) { const [x, y, d] = B[i]; if (d - last < 3.2) continue; last = d; const f = d / LEN; if (f < die * 1.15) continue; const o = B[Math.min(B.length - 1, i + 3)], dx = x - o[0], dy = y - o[1], l = Math.hypot(dx, dy) || 1, up = dx < 0 ? 1 : -1, nx = dy / l * -up, ny = dx / l * up, wv = Math.sin(d * 0.09 - T * 12) * 3.6 * f, w = (f < 0.1 ? 7 + f * 40 : 11 * Math.pow(Math.max(0, 1 - f), 0.75) + 1.4); low.push([x + wv * 0.4, y + wv, w, 0.56 - 0.12 * f]); bk.push([x + wv * 0.4 - nx * w * 0.62, y + wv - Math.abs(ny) * w * 0.62, w * 0.36, 1.14 - 0.42 * f]); }
  bzBlaze(q, low, { t, seed: e.seed, lick: 8, cut: die * 0.6 }); bzBlaze(q, bk, { t: t + 3, seed: e.seed + 3, lick: 12, cut: die * 0.6 }); if (die > 0.1) return;
  const b = B.find(c => c[2] > 9) || B[B.length - 1], an = Math.atan2(B[0][1] - b[1], B[0][0] - b[0]), c = Math.cos(an), n = Math.sin(an), up = c < 0 ? -1 : 1, hx = Math.round(B[0][0]), hy = Math.round(B[0][1]), Z = 1.55, R = 52, fl = Math.floor(t * 12);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const x = (c * i + n * j) / Z, y = (-n * i + c * j) * up / Z; if (x < -37 || x > 21 || y < -20 || y > 13) continue; let v = reBzHead(x, y); if (v < 0) continue; if (v > 2 && v < 6 && hash2(i, j, fl) > 0.86) v--; q.fillStyle = REBZ_C[v]; q.fillRect(hx + i, hy + j, 1, 1); }
};

// ---------------------------------------------------------------- the coal that's thrown to the young one, and where it goes      { x0, y0, to: () => its mouth, h, D }
FX_KINDS.reBzGive = (q, e, u, dt, t) => { const s = clamp(dt / e.D, 0, 1), to = e.to(), f = j => ({ x: lerp(e.x0, to.x, j), y: lerp(e.y0, to.y, j) - e.h * 4 * j * (1 - j) }), P = f(s), S = []; for (let j = 0; j < 12; j++) { const g = s - j * 0.026; if (g < 0) break; const Q = f(g); S.push([Q.x, Q.y, 5.4 * (1 - j / 13), 1.12 - j * 0.07]); } bzBlaze(q, S, { t, seed: 5, lick: 6 }); bzCoal(q, P.x, P.y, 4.6, -0.1, dt * 9, 4); };
FX_KINDS.reBzDown = EnPaint.wrap((q, e, u, dt) => { const m = e.to(), v = e.v, bx = v.x, by = v.u.y - 15, k = smooth(clamp(dt / 0.42, 0, 1)), x = lerp(m.x, bx, k), y = lerp(m.y, by, k), R = 4 + 5 * k, o = 1 - smooth(clamp((u - 0.55) / 0.45, 0, 1)); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j * 1.15) / R, X = Math.round(x + i), Y = Math.round(y + j); if (d > 1 || hash2(X, Y, 7) > (1.15 - d) * o) continue; fxPx(q, X, Y, d < 0.35 ? '#ffd27a' : d < 0.7 ? '#ff9a30' : '#d85c10'); } });

// ---------------------------------------------------------------- what each move leaves
{
  const A = ART.brazier, act0 = A.actFx, hu0 = A.hurt, id0 = A.idle, st0 = A.state, DROP = new Set(['bzRiver', 'bzPillar', 'bzCrown', 'bzToll', 'a2Blast', 'bzLoad', 'bzRend', 'bzSkirt']);
  A.actFx = function (V, a, t, due, dir) {
    const av = V.of(a.actor), B = a.blows || [], id = a.id; if (!av) return;
    reOld(act0, this, arguments, V, (k, o) => {
      if (k === 'bzRiver') { const c = V.of((B[0] && B[0].tgt) || a.target), lip = () => bzAt(a, V.F ? V.F.t : t, G => ({ x: G.mouth.x, y: G.mouth.y })), p = bzAt(a, o.t0, G => ({ x: G.mouth.x + 15, y: G.mouth.y })), gy = av.u.y + 3; if (!c) return null; const R = { gx: p.x, gy, x1: c.u.x - dir * 5, y1: c.u.y + 2, t0: o.t0, T1: B[0].L - 0.02, T2: B[0].L + 0.12, seed: o.seed }; Fx.kind('reBzFall', { x: p.x, y: gy, gx: p.x, gy: gy + 1, to: lip, t0: o.t0, life: B[0].L - o.t0 + 0.14, seed: o.seed }); return Fx.kind('reBzRiver', Object.assign(R, { life: 6.5, x: p.x, y: gy })); }
      if (k === 'bzLoad') { const i = Math.max(0, B.findIndex(b => Math.abs(b.L - o.hit) < 0.02)); return Fx.kind('reBzSheet', { x: o.x0, y: o.y0, x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1 + 2, h: [30, 44, 24][i] || 34, D: o.D, w: [0.85, 1, 1.45][i] || 1, dir, t0: o.t0, life: o.D * 1.34, seed: i * 7 + 2 }); }
      if (k === 'bzLobbed') { const w = a.feedTo && V.of(a.feedTo); if (!w) return null; const to = () => bzBite(w); Fx.kind('reBzDown', { x: w.x, y: w.u.y - 16, v: w, to, t0: o.t0 + o.D + 0.04, life: 1.1 }); const m = to(); V.lights.push({ x: m.x, y: m.y, r: 46, col: [255, 160, 80], a: 0.26, t0: o.t0 + o.D - 0.1, life: 0.7 }); return Fx.kind('reBzGive', { x0: o.x0, y0: o.y0, to, h: 20, D: o.D, t0: o.t0, life: o.D }); }
      if (k === 'bzBelch') { if (o.reach < 30) return undefined; const v = V.of(B[0] && B[0].tgt || a.target); return Fx.kind('reBzGout', { x: o.x, y: o.y, dir, R: o.reach + 12, fall: o.fall, t0: o.t0 + 0.05, life: 0.52, seed: 4, ...(v ? { hitBehind: v.u } : {}) }); }
      if (k === 'bzDragon') { const N = o.P.length; if (N > 3) { o.P.splice(N - 1, 1); } const E = o.P[o.P.length - 1][0]; return Fx.kind('reBzWyrm', Object.assign({}, o, { life: E - o.t0 + 0.26 })); }
      if (k === 'bzScatter' && o.n > 4) o.n = 4;
      if (DROP.has(k)) return null; return undefined;
    }, { lamp: 0.3 });
    const K = reDo(V, a, t, due, dir), pot = T => { const p = bzAt(a, T, G => G.pot); return { x: p.x, y: p.fy }; };
    if (!B.length) return;
    if (id === 'bzPour') { K.once('bars', a.t0 + 0.5, T => Fx.kind('reBzBars', { x: av.x, y: av.y, at: () => pot(V.F ? V.F.t : T), a0: 0.2, a1: 1.5, t0: T, life: 0.95 })); K.hit(0, (b, x, y, out, v) => { Fx.kind('reBzHeap', { x: v.u.x + dir * 2, y: v.u.y + 3, dir, W: 40, H: 27, t0: b.L - 0.03, life: 1.5, seed: 3, hitBehind: v.u }); Fx.kind('reBzHeap', { x: v.u.x + dir * 6, y: v.u.y + 6, dir, W: 36, H: 11, t0: b.L - 0.03, life: 1.5, seed: 8 }); K.light(x, y, 90, b.L, 0.3, 0.45); K.jolt('pj', b.L, 2.6, { dir, len: 0.2 }); }); }
    if (id === 'bzShovel') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { Fx.kind('reBzLie', { x: v.u.x + dir * 8, y: v.u.y + 3, dir, W: [30, 34, 52][i] || 34, H: [6, 7, 9][i] || 7, t0: b.L + 0.05, life: 2.6, seed: i + 2 }); K.light(x, y, 60 + 12 * i, b.L, 0.26, 0.3); K.jolt('sj' + i, b.L, 1.2 + 0.7 * i, { dir, len: 0.14 }); }));
    if (id === 'bzCough') K.hit(0, (b, x, y, out, v) => { Fx.kind('reBzSpeck', { x: av.x + dir * 22, y: av.y + 3, dir, R: Math.abs(v.u.x - av.x) + 26, n: 60, t0: b.L + 0.05, life: 5, seed: 6 }); K.light(x, y, 70, b.L, 0.28, 0.35); K.jolt('cj', b.L, 2.2, { dir, len: 0.18 }); });
    if (id === 'bzWalk') {
      K.once('b0', a.t0 + 0.8, T => Fx.kind('reBzBars', { x: av.x, y: av.y, at: () => pot(V.F ? V.F.t : T), a0: 0, a1: 2.4, t0: T, life: B[0].L - T + 0.1 }));
      [1.45, 1.85, 2.25].forEach((s, i) => K.once('f' + i, a.t0 + s, T => { const y = (V.of(B[0].tgt || a.target) || av).u.y; Fx.kind('reBzStep', { x: av.x + dir * 8, y: y + 2 + (i % 2 ? 2 : -1), t0: T, life: 3.2 }); K.jolt('wj' + i, T, 1.1 + 0.3 * i, { down: true, len: 0.1 }); }));
      K.hit(0, (b, x, y, out, v) => { Fx.kind('reBzRush', { x0: v.u.x - dir * 34, x1: v.u.x + dir * 78, y: v.u.y + 1, h: 40, t0: b.L - 0.02, life: 0.62, seed: 3, hitBehind: v.u }); Fx.kind('reBzRush', { x0: v.u.x - dir * 30, x1: v.u.x + dir * 58, y: v.u.y + 5, h: 15, t0: b.L, life: 0.5, seed: 6 }); K.brk('wb', b.L, v.u.x, v.u.y + 2, 38, { life: 5 }); Fx.kind('reBzLie', { x: v.u.x + dir * 12, y: v.u.y + 4, dir, W: 60, H: 9, t0: b.L + 0.12, life: 3, seed: 5 }); K.jolt('wj', b.L, 5, { down: true, len: 0.36 }); });
    }
    if (id === 'bzOffer') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { Fx.kind('reBzLie', { x: v.u.x - dir * 6, y: v.u.y + 3, dir, W: 34, H: 6, t0: b.L + 0.03, life: 1.7, seed: i + 7 }); K.jolt('oj' + i, b.L, 1.6 + 0.6 * i, { dir, len: 0.18 }); }));
  };
  // Fire Walk: the field goes dark round the bed of fire
  A.cineDark = (V, a, t) => { if (a.id !== 'bzWalk' || !a.blows || !a.blows[0]) return 0; const s = t - a.t0, L = a.blows[0].L - a.t0; return 0.42 * smooth(clamp((s - 0.95) / 0.4, 0, 1)) * (1 - smooth(clamp((s - L - 0.2) / 0.5, 0, 1))); };
  // struck: they turn the pot away from it and take it on the shoulder
  A.hurt = (h, p) => Object.assign(hu0.call(A, h, p), { lean: p.lean + 5, tip: p.tip + 14, drop: p.drop + 6, rHx: p.rHx - 6, lHx: p.lHx - 7, rHy: p.rHy + 2, lHy: p.lHy + 2 });
  A.hitFx = (h0 => function (v, t, dir, k, c) { h0.call(this, v, t, dir, k, c); v.reBz = { t, dir, k: 0.6 + 0.5 * k }; })(A.hitFx);
  A.state = function (v, p, t, a) { if (st0) st0.call(this, v, p, t, a); const h = v.reBz, s = h ? t - h.t : 9; if (s > 0 && s < 0.75 && !v.u.down && !(a && a.actor === v.u)) { const d = castBump(s, 0.02, 0.45, 0.07, 0.36) * h.k; p.drop += 4 * d; p.lean += 3 * d; p.fb -= 5 * d; v.x += h.dir * 5 * d; } };
  // and between times they shift it on their belly: the knees give, up it goes, and the heels settle
  A.idle = function (p, t, id, ctx) { id0.call(this, p, t, id, ctx); const T = (t + id * 1.7) % 5.6, dn = castBump(T, 1.6, 2, 0.2, 0.14), up = castBump(T, 1.95, 2.6, 0.13, 0.45); p.drop += 4 * dn - 1.5 * up; p.lean += 2 * dn - 4 * up; p.rHy += 2 * dn - 5 * up; p.lHy += 2 * dn - 5 * up; p.fire += 0.25 * up; p.tip += 6 * dn - 3 * up; };
}
