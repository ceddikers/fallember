'use strict';
// THE SAWYERS' EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: sawyers-moves.js; bodies: sawyers.js).
//
// Pale wood and bright steel. Two pines stand at the back of the stage for as long as nobody has cut them down: the one they cut
// is the one that falls, its boughs burst off where it lands, and what is left rolls through the party between the fighters
// (View.props, js/view.js: things drawn in the fighters' order). The stumps stay. So does the log they carried in and sit on.

const SYF_CHIP = ['#4a3014', '#c89c54', '#ecca88', '#fff0c4'], SYF_STEEL = ['#1c242c', '#4d5d6a', '#a8bcc6', '#ffffff'], SYF_PINE = ['#0a1418', '#16302e', '#28524a', '#4c8470', '#9cc8a8'], SYF_BARK = ['#170e0a', '#3a2418', '#644430', '#8e6a48', '#b89068'];
const SY_CRACK = 1.9, SY_STUMP = 13, SY_PLEN = 172;          // when the pine gives; how high the cut is; how long what falls is

// ---------------------------------------------------------------- small parts
// chips thrown out in a fan: each a flat splinter that turns over as it flies, lies on the floor a while, and goes.
// e: n, sp, up, dir (0 both ways), fy, seed, T its colours
FX_KINDS.syChips = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const H = j => hash2(i, j, e.seed || 1), d0 = dt - 0.06 * H(0); if (d0 < 0) continue;
    const side = e.dir ? (H(1) < 0.85 ? e.dir : -e.dir) : H(1) < 0.5 ? -1 : 1, f = A1FX.fly(e.x + (H(2) - 0.5) * (e.w || 6), e.y + (H(3) - 0.5) * 5, side * e.sp * (0.25 + H(4)), e.up * (0.4 + 0.8 * H(5)), 420, d0, e.fy + (H(6) - 0.4) * 8), a = f.landed ? 1 - clamp((f.landed - 0.3) / 0.3, 0, 1) : 1, T = e.T || SYF_CHIP;
    const an = f.landed ? 180 * (H(7) < 0.5 ? 0 : 1) : H(7) * 360 + d0 * 900 * side, L = 3 + 5 * H(8) * (e.big || 1);
    A1FX.shard(q, f.x - Math.cos(an * D2R) * L / 2, f.y - Math.sin(an * D2R) * L / 2, an, L, f.landed ? 1.4 : 1.2 + 1.6 * Math.abs(Math.sin(d0 * 16 + i)), T, a);
  }
};
// sawdust: a pale cloud of specks that hangs, drifts and thins
FX_KINDS.syDust = (q, e, u, dt) => {
  const k = easeOut(clamp(dt / (e.life * 0.8), 0, 1));
  for (let i = 0; i < e.n; i++) {
    const H = j => hash2(i, j, e.seed || 2); if (H(0) < u * 1.2 - 0.15) continue;
    const an = H(1) * TAU, r = (e.r || 14) * k * (0.2 + 0.8 * H(2)), x = e.x + Math.cos(an) * r * 1.3 + (e.dir || 0) * 22 * k * H(3), y = Math.min(e.fy + 2, e.y + Math.sin(an) * r * 0.6 - 7 * k * H(4) + 26 * u * u * H(5));
    A1FX.px(q, x, y, SYF_CHIP[H(6) < 0.35 ? 3 : H(6) < 0.75 ? 2 : 1]); if (H(7) < 0.4 && u < 0.5) A1FX.px(q, x + 1, y, SYF_CHIP[1]);
  }
};
// the bite of a pull: the teeth's own track through whoever it is, a row of them running the way the saw went, opening and
// breaking off from the back. e: dir, len, n
FX_KINDS.syBite = (q, e, u, dt) => {
  const k = easeOut(clamp(dt / 0.09, 0, 1)), n = e.n || 11, w = e.len || 54;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), on = k * 1.15 - f; if (on < 0) continue; const gone = clamp(u * 1.7 - 0.45 + (f - 1) * 0.35, 0, 1); if (gone >= 1) continue;
    const x = e.x + e.dir * (f - 0.5) * w + e.dir * 12 * u * f, mid = Math.sin(Math.PI * clamp(f * 0.9 + 0.08, 0, 1)), h = (5 + 10 * mid) * (1 - gone) * (e.big ? 1.35 : 1), y = e.y + (e.sl || 0) * (f - 0.5) * w;
    A1FX.shard(q, x - e.dir * 2, y - h * 0.25, 90 - e.dir * 24, h, 4.6 * (1 - gone * 0.6), SYF_STEEL, 1);
    if (i) A1FX.ln(q, x - e.dir * w / n, y - h * 0.3, x, y - h * 0.3, f > 0.6 ? '#ffffff' : '#a8bcc6', 1 - gone, u < 0.25 ? 2 : 1);
  }
};
// the blade singing: the line of it thrown off above and below, wider and fainter. e.S: the points of the saw, on the stage
FX_KINDS.syHum = (q, e, u, dt) => {
  const S = e.S, n = S.length;
  for (let j = 0; j < 3; j++) {
    const s = u - j * 0.16; if (s < 0 || s > 0.6) continue; const a = 1 - s / 0.6, off = 5 + 17 * easeOut(s / 0.6);
    for (const d of [-1, 1]) for (let i = 1; i < n; i++) { if (hash2(i, j, 5) < s * 0.9) continue; const P = k => { const m = Math.sin(Math.PI * k / (n - 1)); return [S[k][0], S[k][1] + d * off * m * 0.8 + Math.sin(k * 1.1 + dt * 40) * 2.2 * m * (1 - u)]; }, A = P(i - 1), B = P(i); A1FX.ln(q, A[0], A[1], B[0], B[1], s < 0.2 ? '#ffffff' : s < 0.42 ? '#c8dce4' : '#6f8794', a); }
  }
};
// where something has been, in three thinning lines. e.P [[x, y], ...] oldest first; T: deep, mid, light
FX_KINDS.syTrail = (q, e, u, dt) => {
  const g = clamp(dt / e.run, 0, 1), P = e.P.slice(0, 1 + Math.round((e.P.length - 1) * g)), n = P.length, from = Math.floor(n * clamp((dt - e.run * 0.5) / (e.life - e.run * 0.5), 0, 1)), T = e.T;          // (drawn behind it as it goes: run, how long it takes)
  for (const [o, w, c0] of [[0, 4, 0], [e.w || 5, 2, 1], [-(e.w || 5), 2, 1], [0, 2, 2]]) for (let i = from + 1; i < n; i++) {
    const k = (i - from) / (n - from), A = P[i - 1], B = P[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l * o * k, ny = (B[0] - A[0]) / l * o * k; if (k < 0.12 || (o && hash2(i, o + 9, 3) < 0.25)) continue;
    A1FX.ln(q, A[0] + nx, A[1] + ny, B[0] + nx, B[1] + ny, T[c0], 0.25 + 0.75 * k, Math.max(1, Math.round(w * k)));
  }
};
// the free end of the saw whipping up: the sheet of light it leaves. e.P: pairs [[x0, y0, x1, y1], ...] oldest first
FX_KINDS.sySheet = (q, e, u) => {
  const P = e.P, n = P.length, from = Math.floor((n - 1) * clamp(u * 1.4 - 0.2, 0, 1));
  for (let i = from + 1; i < n; i++) { const k = (i - from) / (n - from), A = P[i - 1], B = P[i]; const C = (P, k) => [lerp(P[0], P[2], k * k), lerp(P[1], P[3], k * k)]; A1FX.poly(q, [[A[0], A[1]], [B[0], B[1]], C(B, k), C(A, k - 1 / (n - from))], k > 0.8 ? '#c8dce4' : k > 0.5 ? '#8fa3ae' : '#4d5d6a', 0.25 + 0.5 * k); A1FX.ln(q, A[0], A[1], B[0], B[1], '#ffffff', k, 2); }
};
// two boot soles coming down, and the light thrown up round them
FX_KINDS.syBoots = (q, e, u, dt) => {
  const k = easeOut(clamp(dt / 0.08, 0, 1)), a = u < 0.5 ? 1 : 2 - u * 2;
  for (let i = 0; i < 9; i++) { const an = -90 + (i - 4) * 37 + (hash2(i, 1, 7) - 0.5) * 12, r = 6 + 16 * easeOut(u), L = (i % 2 ? 13 : 24) * k * (1 - u * 0.5); A1FX.shard(q, e.x + Math.cos(an * D2R) * r, e.y + Math.sin(an * D2R) * r * 0.8, an, L, (i % 2 ? 3 : 5) * (1 - u * 0.5), e.T || ['#2a1208', '#b4560f', '#ffc676', '#fffaf0'], a); }
  if (e.soles && dt < 0.12) for (const d of [-1, 1]) { A1FX.poly(q, [[e.x + d * 5 - 4, e.y - 5], [e.x + d * 5 + 4, e.y - 5], [e.x + d * 5 + 3, e.y + 6], [e.x + d * 5 - 3, e.y + 6]], '#ffffff', 1); }
  A1FX.band(q, e.x, e.y, 10 + 30 * easeOut(u), 7 * (1 - u), 0, 360, 0.5, 1, ['#fffaf0', '#ffc676', '#8a3a10'], clamp(u * 1.3 - 0.2, 0, 1), 5, a);
};
// needles shaken or burst off a pine
FX_KINDS.syNeedles = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const H = j => hash2(i, j, e.seed || 4), an = H(1) * TAU, sp = e.sp * (0.3 + H(2)), slow = 1 - Math.exp(-dt * 4), x = e.x + (H(3) - 0.5) * e.w + Math.cos(an) * sp * slow * 0.3 + Math.sin(dt * 5 + i) * 2, y = Math.min(e.fy + (H(4) - 0.4) * 12, e.y + (H(5) - 0.5) * (e.h || 12) - Math.abs(Math.sin(an)) * sp * slow * 0.3 + 46 * dt * dt + 8 * dt); if (H(6) < u * 1.3 - 0.3) continue;
    const d = H(7) * 3 + dt * 4; A1FX.ln(q, x, y, x + Math.cos(d) * 3, y + Math.sin(d) * 2, SYF_PINE[1 + Math.floor(H(8) * 3.6)]);
  }
};
// whole boughs broken off, thrown clear, lying a moment
FX_KINDS.syBoughs = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const H = j => hash2(i, j, e.seed || 6), x0 = lerp(e.x0, e.x1, (i + H(1)) / e.n), f = A1FX.fly(x0, e.y - 8, (H(2) - 0.5) * 150, 70 + 120 * H(3), 480, dt, e.y + (H(4) - 0.6) * 18), a = f.landed ? 1 - clamp((f.landed - 0.45 - 0.3 * H(9)) / 0.25, 0, 1) : 1, r = (f.landed ? Math.round(H(5)) * Math.PI + (H(6) - 0.5) * 0.5 : H(5) * TAU + dt * 9 * (H(6) < 0.5 ? -1 : 1)), L = 9 + 10 * H(7), c = Math.cos(r), s = Math.sin(r) * (f.landed ? 0.4 : 1);
    for (const [g, w] of [[0, 3], [1, 1]]) for (let j = 1; j < 7; j++) { const k = j / 7, X = f.x + c * L * (k - 0.4), Y = f.y - 2 + s * L * (k - 0.4), m = (1 - k) * 6 + 2; for (const d of [-1, 1]) A1FX.ln(q, X, Y, X + (c * 0.5 - s * d) * m, Y + (s * 0.5 + c * d * 0.6) * m + 1, g ? SYF_PINE[d < 0 ? 3 : 2] : SYF_PINE[0], a, w); }
    A1FX.ln(q, f.x - c * L * 0.5, f.y - 2 - s * L * 0.5, f.x + c * L * 0.5, f.y - 2 + s * L * 0.5, SYF_BARK[2], a);
  }
};
// where the trunk came down: the floor pressed flat, dust running out both ways along it
FX_KINDS.syScuff = (q, e, u, dt) => {
  const a = 1 - clamp((u - 0.5) * 2, 0, 1), k = easeOut(clamp(dt / 0.3, 0, 1));
  for (let x = e.x0; x <= e.x1; x += 2) { const h = hash2(x, 1, 6); A1FX.ln(q, x, e.y + (h - 0.5) * 3, x + 2, e.y + (h - 0.5) * 3, h < 0.5 ? '#2a2430' : '#4a4250', a * 0.8); if (dt < 0.7 && h < 0.6) for (const d of [-1, 1]) { const r = (5 + 15 * hash2(x, 2, 6)) * k, Y = e.y + d * r * 0.55; if (hash2(x, 3, 6) > dt * 1.5) A1FX.ln(q, x + d * r * 0.4, Y - 5 * Math.sin(Math.PI * k) * h, x + d * r * 0.4 + 3, Y - 5 * Math.sin(Math.PI * k) * h, h < 0.3 ? '#e0cca8' : '#a8927a', 1 - dt / 0.8); } }
};
FX_FLOOR.add('syScuff');
// the file, knocked out of her hand
FX_KINDS.syFileGone = (q, e, u, dt) => { const f = A1FX.fly(e.x, e.y, e.dir * 46, 150, 480, dt, e.fy + 3), r = f.landed ? 0.1 : dt * 17, a = 1 - clamp((u - 0.8) * 5, 0, 1), c = Math.cos(r), s = Math.sin(r); A1FX.ln(q, f.x - c * 5, f.y - s * 5 - 1, f.x + c * 6, f.y + s * 6 - 1, '#10161c', a, 3); A1FX.ln(q, f.x, f.y - 1, f.x + c * 6, f.y + s * 6 - 1, '#c8dce4', a); A1FX.ln(q, f.x - c * 5, f.y - s * 5 - 1, f.x, f.y - 1, '#8c6440', a); };

// ---------------------------------------------------------------- the pines
const SYF_ART = {};
function syCanvas(key, w, h, paint) { if (SYF_ART[key]) return SYF_ART[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return (SYF_ART[key] = c); }
// the part that falls: its foot at (46, 186) of a 92 x 190 picture
const syPineArt = i => syCanvas('pine' + i, 92, 190, g => {
  const X = 46, Y = 186, px = (x, y, c, w = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, 1); }, S = [];
  // boughs, the lowest first, each side in turn: drooping, its needles hanging off it in strokes
  for (let j = 0; j < 15; j++) { const k = j / 14, y = Y - lerp(44, SY_PLEN - 9, Math.pow(k, 0.94)), L = lerp(33, 4, Math.pow(k, 0.85)); for (const d of [-1, 1]) S.push([y + 3 * hash2(j, d + 2, i + 3), d, L * (0.78 + 0.4 * hash2(j, d + 5, i + 3)), j]); }
  const bough = (o, grow) => { const [y, d, L, j] = o; for (let s = 0; s <= L; s += 1) { const k = s / L, by = y + k * k * L * 0.34 - k * 3, hang = (1 - k) * 9 + 3 + 3 * hash2(s, j, d + 9); for (let m = 0; m < hang; m++) { const n = hash2(s, m, j * 2 + d + 20), c = grow ? SYF_PINE[0] : SYF_PINE[m < 1.5 ? (d < 0 ? 4 : 3) : m < hang * 0.45 ? (n < 0.4 && d < 0 ? 3 : 2) : n < 0.7 ? 1 : 0]; if (!grow && m > hang * 0.6 && n < 0.3) continue; if (!grow && m < 1.5 && n < 0.45) continue; const x = X + d * (s + m * 0.35), yy = by + m; if (grow) px(x - 1, yy, c, 3); px(x, yy, c); } } };
  for (const o of S) bough(o, true);
  for (let y = 0; y < SY_PLEN - 6; y++) { const r = lerp(7, 1, Math.pow(y / SY_PLEN, 0.8)); px(X - r - 1, Y - y, SYF_BARK[0], r * 2 + 3); for (let x = -Math.round(r); x <= r; x++) { const n = hash2(x + 20, (y + 3 * hash2(x, 1, i)) >> 2, i + 8), e = x / r; px(X + x, Y - y, SYF_BARK[n < 0.22 ? 0 : e < -0.5 ? 3 : e < 0.2 ? 2 : 1]); } }
  for (const o of S) bough(o, false);
  for (let y = 0; y < 12; y++) px(X, Y - SY_PLEN - 2 + y, SYF_PINE[y < 4 ? 4 : 3]);
  for (let x = -7; x <= 7; x++) { px(X + x, Y, SYF_CHIP[Math.abs(x) % 3 ? 2 : 1]); px(X + x, Y - 1, SYF_CHIP[3]); }
});
const syStumpArt = () => syCanvas('stump', 30, 26, g => {
  const X = 15, Y = 22, px = (x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
  for (let y = 0; y <= SY_STUMP; y++) { const r = 7 + (y < 4 ? (4 - y) * 1.1 : 0); for (let x = -Math.round(r) - 1; x <= r + 1; x++) { const e = x / r, n = hash2(x + 20, y >> 2, 8); px(X + x, Y - y, Math.abs(x) > r ? SYF_BARK[0] : SYF_BARK[n < 0.22 ? 0 : e < -0.5 ? 3 : e < 0.2 ? 2 : 1]); } }
  for (let y = -2; y <= 2; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x / 7.4, y / 2.5); if (d < 1.05) px(X + x, Y - SY_STUMP + y, d > 0.9 ? SYF_CHIP[1] : d > 0.62 && d < 0.75 ? SYF_CHIP[1] : d < 0.25 ? SYF_CHIP[1] : y < 0 ? SYF_CHIP[3] : SYF_CHIP[2]); }
});
const syPut = (q, c, x, y) => { q.imageSmoothingEnabled = false; q.globalAlpha = 1; q.drawImage(c, Math.round(x), Math.round(y)); };
// a pine turned k degrees over (dir: which way) about its foot
let syTurnC = null;
function syPineAt(q, i, x, y, deg, dir) {
  if (Math.abs(deg) < 0.8) { syPut(q, syPineArt(i), x - 46, y - 186); return; }
  if (!syTurnC) { syTurnC = document.createElement('canvas'); syTurnC.width = syTurnC.height = 400; } const g = syTurnC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 400, 400); g.imageSmoothingEnabled = false; g.translate(200, 200); g.rotate(dir * Math.round(deg) * D2R); g.drawImage(syPineArt(i), -46, -186); syPut(q, syTurnC, x - 200, y - 200);
}
// what is left of it, lying along the stage from x0 to x1 and turning: ph its turn (radians)
function syTrunk(q, x0, x1, y, ph, R = 8) {
  const a = Math.round(Math.min(x0, x1)), b = Math.round(Math.max(x0, x1)), thick = x0 > x1 ? x => (x - a) / (b - a) : x => (b - x) / (b - a), r = x => lerp(R - 2.5, R, thick(x)), stubs = []; for (let i = 0; i < 9; i++) stubs.push([lerp(a + 10, b - 12, (i + hash2(i, 1, 3) * 0.7) / 9), hash2(i, 2, 3) * TAU, 4 + 5 * hash2(i, 3, 3)]);
  const stub = front => { for (const [x, an, L] of stubs) { const z = Math.cos(an + ph); if ((z > 0) !== front) continue; const sy = Math.sin(an + ph), y0 = y + sy * r(x) * 0.8, y1 = y + sy * (r(x) + L); A1FX.ln(q, x, y0, x + 2, y1, SYF_BARK[0], 1, 4); A1FX.ln(q, x, y0, x + 2, y1, SYF_BARK[front ? 3 : 1], 1, 2); A1FX.px(q, x + 2, y1, SYF_CHIP[2]); if (L > 7) for (let j = 0; j < 5; j++) A1FX.ln(q, x + 2, y1, x + 2 + (j - 2) * 2.4, y1 + sy * 4 + 2, SYF_PINE[j % 2 ? 3 : 2]); } };
  stub(false); q.globalAlpha = 1;
  for (let x = a; x <= b; x++) {
    const rr = r(x), n = Math.round(rr); q.fillStyle = SYF_BARK[0]; q.fillRect(x, Math.round(y) - n - 1, 1, n * 2 + 3);
    for (let j = -n; j <= n; j++) { const s = clamp(j / rr, -1, 1), v = Math.floor((Math.asin(s) + ph) * 3.4), g = hash2((x + 7 * hash2(v, 1, 2)) >> 3, v, 5), m = hash2(v, x >> 5, 9); q.fillStyle = g < 0.24 ? SYF_BARK[0] : m < 0.12 ? SYF_PINE[2] : SYF_BARK[s < -0.55 ? 4 : s < -0.05 ? 3 : s < 0.5 ? 2 : 1]; q.fillRect(x, Math.round(y) + j, 1, 1); }
  }
  const e = x0 > x1 ? b : a; for (let j = -R; j <= R; j++) for (let i = -3; i <= 3; i++) { const d = Math.hypot(i / 3.2, j / R); if (d <= 1) A1FX.px(q, e + i, y + j, d > 0.86 ? SYF_BARK[1] : (d > 0.55 && d < 0.68) || d < 0.2 ? SYF_CHIP[1] : SYF_CHIP[i < 0 ? 3 : 2]); } for (let j = -5; j <= 5; j++) A1FX.px(q, e + Math.cos(ph) * j * 0.35, y + Math.sin(ph) * j, SYF_CHIP[1]);
  stub(true);
}
const syShade = (q, x0, x1, y, a, h = 3) => { for (let j = -h; j <= h; j++) { const w = Math.sqrt(1 - (j * j) / ((h + 0.5) * (h + 0.5))), m = (x0 + x1) / 2, r = Math.abs(x1 - x0) / 2 * (0.9 + 0.1 * w); A1FX.ln(q, m - r * w, y + j, m + r * w, y + j, '#0c0a14', a); } };

// where the two of them stand: in front of the party, the second one nearer to it
function syPineX(v, i) { if (!v.syPX) { const H = View.F.units.filter(o => o.side === 'hero' && !o.bench), m = H.length ? H.reduce((s, o) => s + o.x, 0) / H.length : 250; v.syPX = m - View.dirOf(v.u) * (74 + SY_NEXT); } return v.syPX + View.dirOf(v.u) * SY_NEXT * i; }
ART.sawyers.liftOf = function (p, v, t, a) { return a.id === 'syTimber' ? { x: (syPineX(v, a.syPine || 0) - (v.u.x + View.dirOf(v.u) * SY_TREE)) * smooth(clamp(p.dz / SY_UP, 0, 1)), y: 0 } : null; };
// the trunk at fight time t of a Timber: where along the floor, how high it has hopped, how far it has turned
function syRollAt(a, t) {
  const B = a.blows, n = B.length, y = i => (i < n ? (B[i].tgt || a.target).y + 1 : (B[n - 1].tgt || a.target).y + 118), L = i => (i < n ? B[i].L : B[n - 1].L + 0.95); let i = 0; while (i < n - 1 && t >= B[i + 1].L) i++;
  const s = t - L(i), D = L(i + 1) - L(i), k = clamp(s / D, 0, 1), hop = B[i].grade === 'clean' ? 34 : 19, c = clamp(s / 0.38, 0, 1), up = lerp(9, 0, c) + hop * 4 * c * (1 - c) + (i < n - 1 ? 9 * smooth(clamp((s - D + 0.12) / 0.12, 0, 1)) : 0);
  const Y = lerp(y(i), y(i + 1), i < n - 1 ? k : k * k * 0.6 + k * 0.4); return { y: Y, up, ph: (Y - y(0)) / 8 };
}
// one Timber: the fall (until the first blow), then the roll
function syTimberProp(V, v, a, X, dir) {
  const i = a.syPine || 0, T0 = a.t0 + SY_CRACK, y0 = v.u.y - SY_UP, B = a.blows, hx = B.reduce((s, b) => s + (b.tgt || a.target).x, 0) / B.length, land = hx - dir * 82;          // (land: where its foot comes to lie)
  const K = t => clamp((t - T0) / (B[0].L - T0), 0, 1);
  return { F: V.F, t0: T0, t1: B[B.length - 1].L + 1.2,
    y: t => (t < B[0].L ? lerp(y0 - 1, (B[0].tgt || a.target).y + 1, Math.pow(K(t), 3)) : syRollAt(a, t).y),
    draw(q, t) {
      const k = K(t), Y0 = (B[0].tgt || a.target).y + 1;
      if (k < 1) {
        const f = 0.05 * smooth(clamp(k / 0.3, 0, 1)) + 0.95 * Math.pow(clamp((k - 0.16) / 0.84, 0, 1), 2.7), x = lerp(X, land, Math.pow(k, 4)), y = lerp(y0 - SY_STUMP, Y0 - 8, Math.pow(k, 3));
        syShade(q, lerp(X, land, 0.6) + dir * 40, lerp(X, land, 0.6) + dir * SY_PLEN * (0.35 + 0.65 * k), Y0, 0.25 + 0.3 * k, 2 + Math.round(3 * k)); syPineAt(q, i, x, y, 90 * f, dir);
      } else { const o = syRollAt(a, t), x1 = land + dir * 158; syShade(q, land, x1, o.y + 1, o.up > 14 ? 0.25 : 0.5, 3); syTrunk(q, land, x1, o.y - 8 - o.up, o.ph); }
    } };
}

// ---------------------------------------------------------------- their moves
// what both of them and the saw are at fight time T of a move, on the stage: pick(A) -> { x, y }
function syAt(a, T, pick) {
  const p = Object.assign({}, poseAt(actionKeys(a), SY_POSES, 'idle', View.dispTime ? View.dispTime(a, T) : T)), P = pick(syAll(p)), S = View.strikeAt(a), d = View.dirOf(a.actor), fy = lerp(a.actor.y, S.y, p.adv || 0) - (p.dz || 0), v = View.of(a.actor), L = v && ART.sawyers.liftOf(p, v, T, a);
  return { x: lerp(a.actor.x, S.x, p.adv || 0) + d * P.x + (L ? L.x : 0), y: fy + P.y, fy };
}
const sySawNow = v => { const s = v.flip ? -1 : 1; return syAll(v.p || SY_POSES.idle).S.map(o => [v.x + s * o.x, v.y + (v.lift || 0) + o.y]); };
FX_KINDS.syEdge = (q, e, u) => {
  const S = sySawNow(e.av);
  if (!S.length) return;
  const rev = (S[0][0] < S[S.length - 1][0]) !== (e.way > 0);
  const k = Settings.motion === 'reduced' ? 0.5 : rev ? 1 - u : u;
  const [x, y] = S[Math.round(k * (S.length - 1))];
  const r = Math.round(2 + u * 4);
  q.fillStyle = '#fff7df'; q.fillRect(Math.round(x) - r, Math.round(y), r * 2 + 1, 1);
  q.fillRect(Math.round(x), Math.round(y) - r, 1, r * 2 + 1);
};
ART.sawyers.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 63, play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; };
  const hit = (b, up = 20) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; }, chips = (x, y, fy, T, o) => Fx.kind('syChips', Object.assign({ x, y, fy, n: 9, sp: 110, up: 120, t0: T, life: 1.5, seed: sd(T * 10) }, o)), hum = T => Fx.kind('syHum', { S: sySawNow(av), t0: T, life: 0.6 });

  if (id === 'syCross') {
    if (due('in', T0 + 0.5)) play('syLift', T0 + 0.5);
    a.blows.forEach((b, i) => {
      const c = hit(b), way = i === 1 ? -dir : dir, big = i === 2; if (!c) return;          // (way: the one pulling is that way)
      if (live(i) && due('r' + i, b.L - 0.32)) {
        play('syRasp', b.L - 0.32, { i });
        // Run a reflection down the actual teeth in the direction of the pull.
        Fx.kind('syEdge', { av, way, t0: b.L - 0.32, life: 0.32 });
      }
      if (!live(i) || !due('h' + i, b.L)) return; const clean = b.grade === 'clean';
      play(clean ? 'syNote' : 'syBite', b.L, { i }); if (big || a.sySharp) play('syNote', b.L + 0.05, { i: 2, soft: !clean });
      Fx.kind('syBite', { x: c.x, y: c.y + 2, dir: way, len: big ? 78 : 58, n: big ? 15 : 11, big: big || a.sySharp, t0: b.L, life: big ? 0.5 : 0.38 });
      Fx.sparks({ x: c.x + way * 8, y: c.y, dx: way, dy: -0.5, n: big ? 18 : 11, speed: big ? 230 : 170, t0: b.L, tones: ['#ffffff', '#ffe2a8', '#e08a3c'] }); chips(c.x, c.y + 2, c.fy, b.L, { T: SYF_STEEL, n: big ? 10 : 5, dir: way, sp: 120 });
      if (clean) hum(b.L + 0.03); shake(b.L, big ? 3 : 1.8, big ? 0.22 : 0.13);
    });
    const Le = a.blows[2] && a.blows[2].L; if (Le && due('ft', Le + 0.22)) { const f = syAt(a, Le + 0.22, A => A.T.back.F); Fx.dust({ x: f.x, y: f.fy, dir: -dir, n: 5, t0: Le + 0.22 }); }
  }
  if (id === 'syTimber') {
    const X = syPineX(av, a.syPine || 0), y0 = a.actor.y - SY_UP, yc = y0 - SY_STUMP;
    for (const [k, T, way] of [['c0', 1.2, 1], ['c1', 1.56, -1]]) if (due(k, T0 + T)) { play('syWood', T0 + T - 0.06, { i: way < 0 ? 1 : 0 }); av.syShk = T0 + T; chips(X - dir * way * -6, yc + 2, y0, T0 + T, { n: 16, dir: dir * way, sp: 130, up: 130, big: 1.2 }); Fx.kind('syDust', { x: X + dir * way * 8, y: yc + 3, fy: y0, n: 46, r: 18, dir: dir * way, t0: T0 + T, life: 0.9, seed: sd(T) }); Fx.kind('syNeedles', { x: X, y: y0 - 90, fy: y0, w: 46, h: 80, sp: 30, n: 14, t0: T0 + T, life: 1.3, seed: sd(T + 1) }); shake(T0 + T, 0.9); }
    if (due('cr', T0 + SY_CRACK)) { play('syCrack', T0 + SY_CRACK); chips(X, yc, y0, T0 + SY_CRACK, { n: 12, sp: 90, up: 170, big: 1.6 }); (V.props || (V.props = [])).push(syTimberProp(V, av, a, X, dir)); play('syCreak', T0 + SY_CRACK + 0.1); }
    if (due('sh', T0 + 2.1)) play('syCall', T0 + 2.1);
    a.blows.forEach((b, i) => {
      const c = hit(b); if (!c || !due('h' + i, b.L)) return; const hx = a.blows.reduce((s, o) => s + (o.tgt || a.target).x, 0) / a.blows.length, x0 = hx - dir * 82, x1 = x0 + dir * 158, lo = Math.min(x0, x1), hi = Math.max(x0, x1), y = c.fy + 1;
      if (i === 0) {
        play('syCrash', b.L); Fx.kind('syBoughs', { x0: lo, x1: hi, y, n: 15, t0: b.L, life: 1.6, seed: sd(3) }); Fx.kind('syNeedles', { x: (lo + hi) / 2, y: y - 14, fy: y, w: hi - lo, h: 30, sp: 190, n: 130, t0: b.L, life: 1.5, seed: sd(5) }); Fx.kind('syScuff', { x0: lo, x1: hi, y: y + 1, t0: b.L, life: 2.2 }); chips(hx, y - 8, y, b.L, { n: 18, w: hi - lo, sp: 120, up: 190, big: 1.4 }); shake(b.L, 4.4, 0.34);
      } else { play('syThud', b.L, { i }); Fx.kind('syNeedles', { x: hx, y: y - 12, fy: y, w: hi - lo, h: 14, sp: 90, n: 26, t0: b.L, life: 1, seed: sd(6 + i) }); shake(b.L, 2.4, 0.16); }
      if (live(i)) { chips(c.x, c.y, c.fy, b.L, { n: 10, sp: 140, up: 150 }); Fx.kind('syBoots', { x: c.x + dir * 4, y: c.y + 4, T: SYF_CHIP, t0: b.L, life: 0.32 }); }
      const L = b.L + 0.38; if (due('b' + i, L)) { play('syThud', L, { soft: 1, i }); Fx.dust({ x: lo + 20, y: syRollAt(a, L).y, dir: -1, n: 4, t0: L }); Fx.dust({ x: hi - 20, y: syRollAt(a, L).y, dir: 1, n: 4, t0: L }); shake(L, 1.1, 0.1); }
    });
    const Z = a.blows[a.blows.length - 1]; if (Z && due('ro', Z.L + 0.4)) play('syRoll', Z.L + 0.4);
  }
  if (id === 'sySpring') {
    const b = a.blows[0], L = b && b.L, trail = (key, t1, t2, pick, T, w) => { if (due(key, t1)) { const P = []; for (let i = 0; i <= 12; i++) { const p = syAt(a, lerp(t1, t2, i / 12), pick); P.push([p.x, p.y]); } Fx.kind('syTrail', { P, T, w, run: t2 - t1, t0: t1, life: t2 - t1 + 0.26 }); } }, body = A => ({ x: A.T.X, y: -22 - A.T.up });
    if (due('hp', T0 + 1.02)) play('syHop', T0 + 1.02);
    if (due('on', T0 + 1.36)) play('syBend', T0 + 1.36);
    if (due('wh', T0 + 1.8)) {
      play('syWhip', T0 + 1.78); const P = []; for (let i = 0; i <= 9; i++) { const T = lerp(T0 + 1.7, T0 + 1.82, i / 9), o = syAt(a, T, A => A.S[0]), m = syAt(a, T, A => A.S[4]); P.push([o.x, o.y, m.x, m.y]); } Fx.kind('sySheet', { P, t0: T0 + 1.79, life: 0.3 });
      const o = syAt(a, T0 + 1.8, A => A.S[0]); Fx.sparks({ x: o.x, y: o.y, dx: -dir * 0.2, dy: -1, n: 8, speed: 150, t0: T0 + 1.8, tones: ['#ffffff', '#c8dce4', '#6f8794'] }); shake(T0 + 1.8, 1.4);
    }
    const RED = ['#4c0a0c', '#d8382a', '#ffb898'];
    trail('t0', T0 + 1.78, T0 + 1.96, body, RED, 6); if (L) trail('t1', L - 0.19, L - 0.005, body, RED, 7); if (L && due('dv', L - 0.2)) play('syFall', L - 0.2);
    const c = b && hit(b, 24); if (c && live(0) && due('bo', L)) { play('syStomp', L, { clean: b.grade === 'clean' }); Fx.kind('syBoots', { x: c.x + -dir * 4, y: c.y, soles: true, t0: L, life: 0.5 }); Fx.kind('syScuff', { x0: Math.round(c.x - 24), x1: Math.round(c.x + 24), y: c.fy + 2, t0: L, life: 1.2 }); chips(c.x, c.fy - 2, c.fy, L, { n: 10, sp: 130, up: 110, T: ['#1a161e', '#4a4250', '#8a7c84', '#d8c8b8'] }); shake(L, 3.6, 0.26); }
    if (L && due('ld', L + (a.tailLate || 0) + 0.68)) { const T = L + (a.tailLate || 0) + 0.68, f = syAt(a, T, A => A.T.front.F); play('syStep', T, { big: 1 }); for (const d of [-1, 1]) Fx.dust({ x: f.x, y: f.fy, dir: d, n: 4, t0: T }); }
  }
  if (id === 'syWhet') { if (due('sit', T0 + 0.7)) { play('sySit', T0 + 0.7); Fx.dust({ x: av.x, y: av.y, dir: 1, n: 3, t0: T0 + 0.7 }); } }
};

// ---------------------------------------------------------------- what happens between their moves
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, v = u && u.kind === 'sawyers' ? this.of(u) : null;
    if (e.type === 'sySpill' && v) {
      v.syFallT = e.t; const s = this.dirOf(u), T = e.side === 't', x1 = v.u.x + s * (T ? 30 : -27), x2 = v.u.x + s * (T ? -28 : 24);
      Sfx.play('sySlip', 0); Sfx.play('syNote', 0.2, { i: 2, soft: 1 }); Sfx.play('sySit', 0.42); Sfx.play('syClatter', 0.46);
      for (const [x, d] of [[x1, 0.42], [x2, 0.46]]) for (const k of [-1, 1]) Fx.dust({ x: x + k * 5, y: v.u.y, dir: k, n: 5, t0: e.t + d }); Fx.sparks({ x: v.u.x + s * 10, y: v.u.y - 6, dx: -s, dy: -0.7, n: 8, speed: 120, t0: e.t + 0.46, tones: ['#ffffff', '#ffe2a8', '#e08a3c'] }); this.shake = { t0: e.t + 0.42, amp: 2.2, dir: s, len: 0.18 };
      this.num(u, null, 0, 'LOST THEIR GRIP', 'weak', e.t + 0.3);
    }
    if (e.type === 'syDrop' && v && v.p) { const p = v.p, s = v.flip ? -1 : 1, A = syAll(p), h = (e.side === 't' ? A.T : A.B).hand; Sfx.play('syTink', 0.5); Fx.kind('syFileGone', { x: v.x + s * h.x, y: v.y + h.y, dir: -s, fy: v.y, t0: e.t, life: 1.6 }); }
    if (e.type === 'syStartle' && v == null && u) this.num(u, null, 0, 'SOONER', 'weak', e.t + 0.1);
    if (e.type === 'actEnd' && e.act && e.act.actor.kind === 'sawyers' && !e.act.actor.down && e.act.blows.some(b => b.dmg > 0)) { const n = this.of(e.act.actor); if (n) { n.sySlap = this.F.t + 0.1; Sfx.play('sySlap', 0.42); } }
    return r;
  };
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t), F = this.F;
    for (const v of this.vis) {
      if (!v || v.u.kind !== 'sawyers') continue;
      if (F.act && F.act.actor.side === 'hero' && F.act.target === v.u) sySide1 = sySide(F.act) === 't' ? 't' : 'b';
      if (v.syProps !== F) {          // (the two pines and the stumps; the log they sit on)
        v.syProps = F; const P = this.props || (this.props = []), S = () => syOf(v.u), st = {};
        for (const i of [0, 1]) P.push({ F, t0: -1e9, t1: 1e9, y: () => v.u.y - SY_UP - 1, draw(q, T) {
          const a = F.act, x = syPineX(v, i), y = v.u.y - SY_UP, mine = a && a.id === 'syTimber' && a.actor === v.u && (a.syPine || 0) === i, up = i >= 2 - S().pines || (mine && T < a.t0 + SY_CRACK), s = T - (v.syShk || -9), j = mine && s >= 0 && s < 0.3 ? Math.round(Math.sin(s * 70) * 1.6 * (1 - s / 0.3)) : 0;
          if (!up || (mine && T > a.t0 + 1.2)) syPut(q, syStumpArt(), x - 15, y - 22);
          if (up) { if (mine && T > a.t0 + 1.2) syPineAt(q, i, x + j, y - SY_STUMP, 0, 1); else { syPut(q, syStumpArt(), x - 15, y - 22); syPineAt(q, i, x, y - SY_STUMP + 2, 0, 1); A1FX.ln(q, x - 6, y - SY_STUMP + 1, x + 5, y - SY_STUMP + 1, SYF_BARK[2]); A1FX.ln(q, x - 6, y - SY_STUMP + 2, x + 5, y - SY_STUMP + 2, SYF_BARK[1]); A1FX.ln(q, x - 6, y - SY_STUMP, x + 5, y - SY_STUMP, SYF_BARK[2]); } }
        } });
        P.push({ F, t0: -1e9, t1: 1e9, y: () => v.u.y - 1, draw(q) { if (!v.p || v.p.lg > 0.5 || v.alpha <= 0.02) return; if (!st.w) { prBegin(-40, -30, 40, 10); castRamps(SY_ALL); syLog(0, -6, SY_ALL.R); sprKeep(st, true, null, '#e6ecf4'); } sprDraw(q, st, v.u.x, v.u.y, { flip: this.dir < 0, alpha: v.alpha }); }, dir: this.dirOf(v.u) });
      }
      // filing: a stroke and a half a second, a few sparks off each
      const a = F.act, on = v.p && v.p.file > 0.5, n = Math.floor(t * 1.25); if (on && n !== v.syFn) { v.syFn = n; if (!a || a.actor === v.u) Sfx.play('syFile', 0, { soft: a ? 0 : 1 }); const A = syAll(v.p), h = (v.p.file > 1.5 ? A.T : A.B).hand, s = v.flip ? -1 : 1, d = v.p.file > 1.5 ? -s : s; for (const k of [0.12, 0.28]) Fx.sparks({ x: v.x + s * h.x + d * (8 + 16 * k), y: v.y + h.y + 1, dx: d, dy: -0.6, n: 4, speed: 80, t0: t + k, tones: ['#ffffff', '#ffe2a8', '#e08a3c'] }); }
    }
    return r;
  };
}

// ---------------------------------------------------------------- their entrance and their fall
// They carry a log in on the saw. Here, says one. No, there, says the other. It goes down where they happen to be.
ARRIVE.sawyers = {
  len: 3.3, keys: [[0, 'arCarry', 0], [1.4, 'arCarry', 0], [1.66, 'arHere', 0.24, 'out'], [1.92, 'arHere', 0], [2.14, 'arNo', 0.22, 'out'], [2.42, 'arNo', 0], [2.6, 'arTip', 0.18], [2.74, 'arDrop', 0.12, 'in'], [2.86, 'arDown', 0.1, 'out'], [3.2, 'arDone', 0.3], [3.3, 'arDone', 0]],
  at(v, s) { return { dx: s < 1.45 ? lerp(LIFE.edge(v, 60), 0, 1 - Math.pow(1 - clamp(s / 1.45, 0, 1), 1.25)) : 0, dy: 0, alpha: smooth(clamp((s - 0.05) / 0.5, 0, 1)) }; },
  cues: [[1.66, () => Sfx.play('syHup', 0, { i: 0 })], [2.14, () => Sfx.play('syHup', 0, { i: 1 })],
    [2.74, (V, v, t) => { Sfx.play('syLogDown'); for (const d of [-1, 1]) Fx.dust({ x: v.u.x + d * 24, y: v.u.y, dir: d, n: 6, t0: t }); Fx.kind('syChips', { x: v.u.x, y: v.u.y - 6, fy: v.u.y, w: 50, n: 9, sp: 70, up: 90, t0: t, life: 1.3, seed: 3 }); V.shake = { t0: t, amp: 2, len: 0.16 }; }]],
};
// One sits down where she is. The other looks, puts out a hand and gets her up; and then they both see how it is, and sit.
FALL.sawyers = {
  len: 3.5, lie: 0.4, keys: [[0, 'flHit', 0.1, 'out'], [0.3, 'flHit', 0], [0.66, 'flSit', 0.32, 'in'], [1.0, 'flSit', 0], [1.3, 'flReach', 0.28], [1.46, 'flReach', 0], [1.78, 'flUp', 0.3], [2.1, 'flLook', 0.28], [2.5, 'flLook', 0], [2.86, 'flDown', 0.34, 'in'], [3.3, 'flStill', 0.4, 'out'], [3.5, 'flStill', 0]],
  cues: [[0.05, () => Sfx.play('syNote', 0, { i: 2 })], [0.5, () => Sfx.play('syClatter')], [0.64, (V, v, t) => { Sfx.play('sySit'); for (const d of [-1, 1]) Fx.dust({ x: v.u.x - V.dirOf(v.u) * 16 + d * 6, y: v.u.y, dir: d, n: 4, t0: t }); }], [1.48, () => Sfx.play('sySlap', 0, { soft: 1 })], [2.84, () => Sfx.play('sySit', 0, { soft: 1 })]],
};

// ---------------------------------------------------------------- sounds: steel that sings, green wood, boots
const syTone = (S, t, f, dur, gain) => { for (let i = 0; i < 5; i++) S.tone(t + i * dur / 5, dur / 5 + 0.05, { type: 'sine', f0: f * (i % 2 ? 1.035 : 1), f1: f * (i % 2 ? 1 : 1.035), gain: gain * (1 - i * 0.17), attack: i ? 0.02 : 0.006 }); };          // (a bent saw: one note with a slow shake in it)
Object.assign(SOUNDS, {
  syStep(S, t, o = {}) { S.thump(t, { f0: o.big ? 120 : 160, f1: o.big ? 48 : 70, dur: 0.09, gain: o.big ? 0.13 : 0.07 }); S.noise(t, 0.06, { filter: 'bandpass', f0: 900, f1: 500, q: 1, gain: 0.04, attack: 0.002 }); },
  syLift(S, t) { S.swish(t, { dur: 0.3, f0: 500, fp: 2200, f1: 700, q: 1.4, gain: 0.1, peak: 0.5 }); syTone(S, t + 0.06, 520, 0.4, 0.03); },
  syRasp(S, t, o = {}) { const k = [1, 1.18, 0.9][o.i || 0]; S.scrape(t, { dur: 0.34, f0: 1500 * k, f1: 2500 * k, q: 3, gain: 0.16, flutter: 46 }); S.noise(t, 0.34, { filter: 'bandpass', f0: 2600 * k, f1: 4200 * k, q: 1.2, gain: 0.08, attack: 0.05 }); },
  syBite(S, t, o = {}) { const g = o.i === 2 ? 1.35 : 1; S.thump(t, { f0: 180, f1: 50, dur: 0.15, gain: 0.3 * g }); S.burst(t, { dur: 0.05, f: 2700, q: 1, gain: 0.24 * g }); S.ring(t, { f: 760, dur: 0.3, gain: 0.06 * g, parts: [1, 2.41, 3.9] }); S.debris(t + 0.02, 7, 0.16, 2400, 4600, 0.05); },
  syNote(S, t, o = {}) { const g = o.soft ? 0.5 : 1, f = [587, 659, 494][o.i || 0]; S.burst(t, { dur: 0.03, f: 3400, q: 1.4, gain: 0.16 * g }); syTone(S, t, f, 0.85, 0.11 * g); syTone(S, t + 0.01, f * 2.01, 0.5, 0.03 * g); },
  syWood(S, t, o = {}) { const k = o.i ? 0.86 : 1; S.scrape(t, { dur: 0.22, f0: 620 * k, f1: 1150 * k, q: 2.4, gain: 0.24, flutter: 52 }); S.noise(t, 0.22, { filter: 'bandpass', f0: 1200 * k, f1: 2100 * k, q: 0.9, gain: 0.16, attack: 0.02 }); S.thump(t + 0.06, { f0: 150, f1: 60, dur: 0.1, gain: 0.16 }); },
  syCrack(S, t) { for (const [d, g] of [[0, 0.4], [0.07, 0.2], [0.17, 0.28]]) { S.burst(t + d, { dur: 0.04, f: 1500 - d * 2500, q: 0.9, gain: g }); S.thump(t + d, { f0: 260, f1: 80, dur: 0.08, gain: g * 0.6 }); } },
  syCreak(S, t) { S.scrape(t, { dur: 0.62, f0: 190, f1: 420, q: 7, gain: 0.15, flutter: 17 }); S.noise(t + 0.3, 0.5, { filter: 'bandpass', f0: 500, f1: 2400, q: 0.7, gain: 0.16, attack: 0.36 }); },
  syHup(S, t, o = {}) { const f = o.i ? 392 : 262; S.tone(t, 0.1, { type: 'triangle', f0: f * 0.94, f1: f, gain: 0.06, attack: 0.012 }); S.tone(t + 0.13, 0.14, { type: 'triangle', f0: f * (o.i ? 1.19 : 0.89), f1: f * (o.i ? 1.12 : 0.8), gain: 0.06, attack: 0.012 }); },
  // both of them at once, a third apart, through their hands
  syCall(S, t) { for (const [f, g] of [[262, 0.07], [330, 0.07]]) { S.tone(t, 0.14, { type: 'sawtooth', f0: f * 0.96, f1: f, gain: g * 0.5, attack: 0.02, air: 0.7 }); S.tone(t + 0.17, 0.42, { type: 'sawtooth', f0: f * 1.34, f1: f * 1.2, gain: g * 0.6, attack: 0.03, air: 0.9 }); } },
  syCrash(S, t) { S.thump(t, { f0: 150, f1: 26, dur: 0.5, gain: 0.62 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 3400, f1: 260, gain: 0.34, attack: 0.002 }); S.debris(t, 26, 0.5, 700, 3200, 0.1); S.noise(t + 0.05, 0.9, { filter: 'bandpass', f0: 4200, f1: 1600, q: 0.6, gain: 0.1, attack: 0.03 }); S.burst(t + 0.03, { dur: 0.07, f: 900, q: 0.8, gain: 0.3 }); },
  syThud(S, t, o = {}) { const k = o.soft ? 0.4 : 1; S.thump(t, { f0: 170 - 12 * (o.i || 0), f1: 44, dur: 0.18, gain: 0.4 * k }); S.burst(t, { dur: 0.05, f: 620, q: 1.6, gain: 0.26 * k }); S.ring(t, { f: 210, dur: 0.16, gain: 0.08 * k, parts: [1, 2.2] }); },
  syRoll(S, t) { for (let i = 0; i < 7; i++) S.thump(t + i * 0.085 * (1 - i * 0.05), { f0: 110, f1: 50, dur: 0.07, gain: 0.12 * (1 - i * 0.1) }); },
  syHop(S, t) { S.thump(t, { f0: 150, f1: 70, dur: 0.07, gain: 0.1 }); S.swish(t, { dur: 0.22, f0: 400, fp: 1300, f1: 500, q: 1, gain: 0.1, peak: 0.4 }); },
  syBend(S, t) { S.thump(t, { f0: 130, f1: 60, dur: 0.1, gain: 0.18 }); S.burst(t, { dur: 0.04, f: 1800, q: 1.5, gain: 0.1 }); S.tone(t, 0.4, { type: 'sine', f0: 620, f1: 250, gain: 0.1, attack: 0.01 }); S.scrape(t + 0.08, { dur: 0.3, f0: 500, f1: 280, q: 8, gain: 0.06, flutter: 22 }); },
  syWhip(S, t) { S.swish(t, { dur: 0.2, f0: 700, fp: 3600, f1: 900, q: 1, gain: 0.28, peak: 0.25 }); S.tone(t, 0.14, { type: 'sine', f0: 260, f1: 900, gain: 0.1, attack: 0.004 }); syTone(S, t + 0.1, 784, 0.7, 0.08); },
  syFall(S, t) { S.swish(t, { dur: 0.24, f0: 1800, fp: 1500, f1: 420, q: 1.2, gain: 0.14, peak: 0.7 }); },
  syStomp(S, t, o = {}) { S.thump(t, { f0: 200, f1: 34, dur: 0.3, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 1200, q: 0.8, gain: 0.32 }); S.burst(t + 0.028, { dur: 0.04, f: 900, q: 0.8, gain: 0.2 }); if (o.clean) S.ring(t, { f: 880, dur: 0.35, gain: 0.09, parts: [1, 2.63, 4.2] }); },
  sySit(S, t, o = {}) { const k = o.soft ? 0.6 : 1; S.thump(t, { f0: 130, f1: 46, dur: 0.16, gain: 0.26 * k }); S.noise(t, 0.14, { filter: 'lowpass', f0: 1200, f1: 400, gain: 0.12 * k, attack: 0.004 }); },
  syFile(S, t, o = {}) { const k = o.soft ? 0.45 : 1; S.scrape(t + 0.02, { dur: 0.38, f0: 2100, f1: 3300, q: 5, gain: 0.07 * k, flutter: 90 }); S.noise(t + 0.02, 0.38, { filter: 'bandpass', f0: 4200, f1: 5600, q: 2.4, gain: 0.04 * k, attack: 0.08 }); },
  syTink(S, t) { for (const [d, g] of [[0, 0.12], [0.11, 0.07], [0.18, 0.04]]) S.ring(t + d, { f: 2100 + d * 900, dur: 0.2, gain: g, parts: [1, 2.7] }); },
  sySlip(S, t) { S.scrape(t, { dur: 0.14, f0: 1600, f1: 3000, q: 4, gain: 0.14, flutter: 60 }); S.swish(t + 0.06, { dur: 0.3, f0: 600, fp: 2600, f1: 500, q: 1.1, gain: 0.2, peak: 0.4 }); },
  syClatter(S, t) { for (let i = 0; i < 4; i++) { S.ring(t + i * 0.075 * (1 - i * 0.12), { f: 640 + 90 * (i % 2), dur: 0.22, gain: 0.1 * (1 - i * 0.2), parts: [1, 2.41, 3.9] }); S.burst(t + i * 0.075, { dur: 0.02, f: 2600, q: 2, gain: 0.07 }); } },
  sySlap(S, t, o = {}) { const k = o.soft ? 0.5 : 1; S.burst(t, { dur: 0.035, f: 1500, q: 0.8, gain: 0.26 * k }); S.noise(t, 0.05, { filter: 'bandpass', f0: 2400, f1: 1300, gain: 0.12 * k, attack: 0.001 }); },
  syLogDown(S, t) { S.thump(t, { f0: 140, f1: 34, dur: 0.28, gain: 0.46 }); S.burst(t, { dur: 0.06, f: 480, q: 1.6, gain: 0.24 }); S.thump(t + 0.11, { f0: 120, f1: 50, dur: 0.1, gain: 0.16 }); },
});
