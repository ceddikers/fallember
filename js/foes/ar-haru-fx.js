'use strict';
// LORD HARU, "One of You, Please" (docs/plan/87, 3.3): the tree over him, the clouds letting go, and what's round Seven Steps, Branch and Blade and In a Row. His old attacks bring their own (haru-fx.js to
// haru5-fx.js). Loads after ar-haru.js. The big one, how he comes and how he goes: ar-haru-up.js.
//
//   chyPet(q, x, y, turn, size)   one petal, tumbling: it has a light side and a dark one. size 0..3
//   FX_KINDS.chyFall              petals let go of all at once, that come down the way real ones do   · chyBlossom  a whole flower
//   chyOn(F, u, t, i)             how much of the tree's bunch i there is: 1 all of it .. 0 nothing, null as it's painted (before "BLOOM.")
//   chyFloor(q, u, a, s)          the clouds in flower, and letting go
// ---------------------------------------------------------------- petals
const CHY_PS = 15; let CHY_SHEET = null;
function chySheet() {
  if (CHY_SHEET) return CHY_SHEET; const n = 16, Z = [1.6, 2.5, 3.7, 5.6], c = hrCv(n * CHY_PS, Z.length * CHY_PS), g = c.getContext('2d'), I = g.createImageData(c.width, c.height), D = new Uint32Array(I.data.buffer), A = ['#fff6f4', '#ffe0e8', '#ffbccf', '#ef90b2'].map(PK), B = ['#d0628e', '#aa467c', '#7e3269'].map(PK);
  Z.forEach((R, j) => { for (let f = 0; f < n; f++) { const th = f / n * TAU + 0.4, fl = Math.cos(f / n * TAU * 2 + 0.6), w = Math.max(0.2, Math.abs(fl)) * 0.74, co = Math.cos(th), si = Math.sin(th); for (let y = 0; y < CHY_PS; y++) for (let x = 0; x < CHY_PS; x++) { const X = x - 7, Y = y - 7, u = (X * co + Y * si) / R, k = (-X * si + Y * co) / R / w, e = 1 - 0.34 * clamp(-u, 0, 1); if (u * u + k * k / (e * e) > 1 || (R > 3 && u > 0.6 && Math.abs(k) < 0.24)) continue; const m = (X * 0.35 + Y * 0.94) / R, L = fl > 0 ? A : B; D[(j * CHY_PS + y) * c.width + f * CHY_PS + x] = L[clamp(Math.round((fl > 0 ? 1.1 : 0.8) + m * 1.5 + (Math.abs(k) < 0.16 && R > 3 ? 1 : 0)), 0, L.length - 1)]; } } });
  g.putImageData(I, 0, 0); return CHY_SHEET = c;
}
const chyPet = (q, x, y, f, z = 1) => { q.drawImage(chySheet(), (((Math.floor(f) % 16) + 16) % 16) * CHY_PS, z * CHY_PS, CHY_PS, CHY_PS, Math.round(x) - 7, Math.round(y) - 7, CHY_PS, CHY_PS); };
// where petal i is z seconds after it's let go of: slower down while it's sliding sideways, and it turns over at the end of every swing
const chyDown = (i, sd, z) => { const h = k => hash2(i, k, sd), w = 1.7 + 1.5 * h(1), A = 6 + 12 * h(2), f = TAU * h(3); return { x: A * (Math.sin(w * z + f) - Math.sin(f)) - 9 * z, y: (30 + 34 * h(4)) * z * (0.75 + 0.25 * Math.min(1, z)) - 0.32 * A * (Math.cos(2 * (w * z + f)) - Math.cos(2 * f)), f: z * (6 + 7 * h(5)) + 16 * h(6) }; };
// n of them out of a cloud w wide and h high round x, y; out: how hard they're thrown first, up: how much of that's upward. fy the ground
FX_KINDS.chyFall = function (q, e, u, dt) { const n = e.n, o = (1 - Math.exp(-dt * 3.4)) / 3.4; for (let i = 0; i < n; i++) { const h = k => hash2(i, 20 + k, e.seed || 1), late = (e.spread || 0) * h(7), z = dt - late; if (z < 0) continue; const a = TAU * h(1), r = Math.sqrt(h(2)), P = chyDown(i, e.seed || 1, z * (e.slow || 1)), k = e.life * (0.55 + 0.45 * h(3)); if (dt > k) continue; const T = (e.out || 0) * (0.4 + h(4)), x = e.x + Math.cos(a) * r * e.w + Math.cos(a) * T * o + P.x, y = e.y + Math.sin(a) * r * e.h + (Math.sin(a) * T - (e.up || 0) * h(5)) * o + P.y; if (e.fy != null && y > e.fy) continue; q.globalAlpha = Math.min(1, (k - dt) * 3); chyPet(q, x, y, P.f, e.big != null ? e.big : h(6) > 0.72 ? 2 : h(6) > 0.3 ? 1 : 0); } q.globalAlpha = 1; };
// a whole flower, 11 px over. k: which way round
const CHY_BP = []; function chyBlossom(q, x, y, k = 0, s = 0) {
  const id = (((Math.floor(k) % 4) + 4) % 4) + s * 4; let c = CHY_BP[id]; if (!c) { c = CHY_BP[id] = hrCv(15, 15); const g = c.getContext('2d'), R = [3.1, 4.4][s], put = (X, Y, C) => { g.fillStyle = C; g.fillRect(Math.round(7 + X), Math.round(7 + Y), 1, 1); }; for (let y2 = -7; y2 <= 7; y2++) for (let x2 = -7; x2 <= 7; x2++) { const r = Math.hypot(x2, y2), a = Math.atan2(y2, x2) + (id % 4) * 0.31, w = Math.cos(a * 5), e = R * (0.92 + 0.3 * w); if (r > e + 0.9) continue; if (r > e) { put(x2, y2, '#9a3c6c'); continue; } const l = (y2 * 0.8 + x2 * 0.3) / R; put(x2, y2, r < 1 ? '#b8406c' : w < -0.72 && r > 1.4 ? '#e88cae' : l < -0.25 ? '#fff6f4' : l < 0.35 ? '#ffd8e2' : '#ffb4ca'); } put(0, -1, '#ffe08c'); put(1, 1, '#ffe08c'); }
  q.drawImage(c, Math.round(x) - 7, Math.round(y) - 7);
}
// ---------------------------------------------------------------- the tree
// the order the ten clean blocks take them off in: from over the two of you, out to both sides. CHY_KN[i]: which block takes bunch i
const CHY_OFF = [[8, 7], [9, 10], [6, 11], [12, 13], [5, 14], [15, 4], [16, 3], [17, 2], [18, 1], [19, 0]], CHY_KN = []; CHY_OFF.forEach((L, n) => { for (const i of L) CHY_KN[i] = n; });
const chyUnit = F => (F && F.units && F.units.find(chyIs)) || null, CHY_LV = k => (k == null || k <= 0 ? -1 : k < 0.34 ? 2 : k < 0.67 ? 1 : 0);
function chyOn(F, u, t, i) {
  const a = F.act && F.act.actor === u && F.act.hr ? F.act : null, s = a ? t - a.t0 : 0, N = CHF.n, K = F.chyKn; let k = u.chyUp || u.hrBloom ? 1 : null;
  if (a && a.id === 'chyHalf') { const [g0, g1] = a.hr.tree.grow, z = (s - g0 - i / N * (g1 - g0) * 0.94) / 0.3; k = z <= 0 ? null : Math.min(1, z); }
  else if (a && a.hr.thank) k = 1 - clamp((s - HR_PULL[1] - 0.05 - i / N * 0.6) / 0.2, 0, 1); else if (F.hrGrowT != null && t < F.hrGrowT + 2.6) k = clamp((t - F.hrGrowT - 0.1 - i / N * 1.7) / 0.5, 0, 1);
  const n = CHY_KN[i]; if (K && K[n] != null) k = 1 - clamp((t - K[n]) / 0.34, 0, 1); if (F.chyRest != null) { if (k != null) k = Math.min(k, 1 - clamp((t - F.chyRest - 0.02 * (N - i)) / 0.4, 0, 1)); } else if (u.hrBare) k = 0; return k;
}
const chyParts = () => FIELDS.archerry.parts;
function chyCrown(q, F, u, t, w) {
  const P = chyParts(); if (!P) return; let far = 0; for (let i = 0; i < CHF.n; i++) { const B = P.fl[i], k = u ? chyOn(F, u, t, i) : null, l = CHY_LV(k); if (l < 0) continue; if (k > 0.5) far++; q.drawImage(B.c[l], B.x + Math.round(1.3 * Math.sin(w * 1.05 + i * 1.3)), B.y + Math.round(0.8 * Math.sin(w * 1.4 + i * 0.9))); }
  // the twigs that hang down. Each is one picture, moved row by row
  P.hang.forEach((H, i) => { const k = u ? chyOn(F, u, t, Math.min(CHF.n - 1, Math.round((640 - H.x) / 640 * CHF.n))) : null, c = k != null && k > 0.5 ? H.full : H.bare, g = 0.7 + 0.5 * Math.sin(w * 0.31 + H.x * 0.01); for (let j = 0; j < 9; j++) { const y = j * 8 + 2, a = Math.pow(y / 74, 1.5), dx = Math.round(a * 5 * g * Math.sin(w * 1.25 + i * 1.7 - j * 0.24)); q.drawImage(c, 0, y, 64, 8, H.x - 32 + dx, H.y - 4 + y, 64, 8); } });
}
// ---------------------------------------------------------------- the clouds in flower. From the root outward; then the lot lets go, from the far edge in
const CHY_TW = 16, CHY_TH = 10;
const CHY_TILES = (() => { const L = []; for (let y = 0; y < 180; y += CHY_TH) for (let x = 0; x < 656; x += CHY_TW) { const X = x - 8 + 8, Y = CHF.hz + y + 5, d = Math.hypot(X - 540, (Y - 268) * 2.3), n = hash2(x, y, 61); L.push({ x, y, X, Y, d: d + 26 * (n - 0.5), n, go: 0 }); } for (const T of L) T.go = clamp(0.6 * (1 - T.d / 640) + 0.05 * T.n + 0.14 * (0.5 + 0.5 * Math.sin(T.X * 0.021 + 2.2 * Math.sin(T.Y * 0.043))) + 0.12 * (T.Y - 198) / 160, 0, 1); return L; })();
function chyTiles(q, lv, off) { const P = chyParts(); if (!P) return; const h = AH + 8 - CHF.hz; let run = null; const out = () => { if (run) q.drawImage(P.floor[run.l], run.x, run.y, run.w, run.h, run.x - 8, CHF.hz + run.y + run.o, run.w, run.h); run = null; }; for (const T of CHY_TILES) { const l = lv(T), o = off ? off(T) : 0; if (l < 0) { out(); continue; } const H = Math.min(CHY_TH, h - T.y); if (H <= 0) { out(); continue; } if (run && run.l === l && run.o === o && run.y === T.y && run.x + run.w === T.x) { run.w += CHY_TW; continue; } out(); run = { l, o, x: T.x, y: T.y, w: CHY_TW, h: H }; } out(); }
const CHY_GOES = z => (z < 0 ? 0 : z < 0.08 ? 1 : z < 0.17 ? 2 : z < 0.3 ? 3 : z < 0.6 ? 4 : -1);
// F.chyPl: 0 the clouds, 1 the branch. T: seconds since they let go
function chyFloor(q, F, u, a, t) {
  if (!a || a.id !== 'chyHalf') return; const s = t - a.t0, P = chyParts(); if (!P) return; const g0 = a.hr.tree.grow[0] + 0.25, g1 = a.blows[0].L - a.t0 + 0.1; if (s < g0) return; const go = chyLetT(a), z = go == null ? -1 : t - go;
  if (z < 0) { if (s > g1) { q.drawImage(P.floor[0], -8, CHF.hz); return; } const R = -30 + 760 * Math.pow((s - g0) / (g1 - g0), 1.25); chyTiles(q, T => { const k = (R - T.d) / 74; return k <= 0 ? -1 : k < 0.2 ? 4 : k < 0.4 ? 3 : k < 0.6 ? 2 : k < 0.8 ? 1 : 0; }); return; }
  if (z > 1.75) return; chyTiles(q, T => CHY_GOES(z - T.go * 1.05), T => { const y = z - T.go * 1.05 - 0.2; return y <= 0 ? 0 : 2 * Math.round(6 * y + 80 * y * y); });
}
const chyLetT = a => (a.done && a.bi >= a.blows.length ? a.lastL + (a.tailLate || 0) + CHY_LET[0] : null);
// ---------------------------------------------------------------- the place, moving
function chyFront(F) { return F && F.units ? chyUnit(F) : null; }
{
  const drift = (q, w, n, sd, y0, y1, v) => { for (let i = 0; i < n; i++) { const h = k => hash2(i, k, sd), T = (y1 - y0) / (v * (0.7 + 0.7 * h(1))), z = ((w / T + h(2)) % 1) * T, P = chyDown(i, sd, z), k = z / T, y = lerp(y0, y1, k) - 0.3 * P.y + 0.3 * (y1 - y0) * k, x = ((h(3) * 700 + P.x + 9 * z + 40 * k - 30) % 700 + 700) % 700 - 30; q.globalAlpha = Math.min(1, k * 8, (1 - k) * 8); chyPet(q, x, y, P.f, h(4) > 0.86 ? 2 : h(4) > 0.45 ? 1 : 0); } q.globalAlpha = 1; };
  const wisp = (q, w) => { q.fillStyle = '#ffd0d0'; for (let i = 0; i < 9; i++) { const h = k => hash2(i, k, 77), y = 216 + 126 * h(1), x = ((h(2) * 760 + w * (5 + 9 * h(3))) % 760) - 60, l = 26 + 46 * h(4); q.globalAlpha = 0.16 + 0.1 * Math.sin(w * 0.6 + i); q.fillRect(Math.round(x), Math.round(y), Math.round(l), 1); q.fillRect(Math.round(x + l * 0.24), Math.round(y - 1), Math.round(l * 0.46), 1); } q.globalAlpha = 1; };
  if (typeof FIELD_ANIM !== 'undefined') {
    FIELD_ANIM.archerry = { back(q, w) { const F = View.F, u = chyFront(F), t = F ? F.t : 0, a = u && F.act && F.act.actor === u ? F.act : null; q.imageSmoothingEnabled = false; if (u) chyFloor(q, F, u, a, t); else wisp(q, w); if (u && !(a && a.id === 'chyHalf')) wisp(q, w); if (u) chyVein(q, F, u, a, t); chyCrown(q, F, u, t, w); drift(q, w, u && u.chyUp ? 40 : 22, 31, 90, 330, 34); } };
    FIELD_ANIM.archerryup = {
      back(q, w) { const F = View.F, u = chyFront(F), t = F ? F.t : 0, a = u && F.act && F.act.actor === u ? F.act : null, P = chyParts(); q.imageSmoothingEnabled = false; const bare = u && u.hrBare, sh = u && a && a.id === 'chyHalf' ? 1 : 0; drift(q, w, bare ? 16 : 54, 32, 70, 380, bare ? 40 : 64); if (P) q.drawImage(P.bough, -8, CHF.fy + (sh ? chySink(a, t) : 0)); if (u) { chyVein(q, F, u, a, t); if (a && a.id === 'chyHalf') chyFloor(q, F, u, a, t); } chyCrown(q, F, u, t, w); if (!bare) drift(q, w, 20, 33, 90, 340, 38); },
      front(q, w) { const F = View.F, u = chyFront(F); if (u && u.hrBare) return; q.imageSmoothingEnabled = false; for (let i = 0; i < 7; i++) { const h = k => hash2(i, k, 34), T = 2.3 + 1.6 * h(1), z = ((w / T + h(2)) % 1) * T, P = chyDown(i, 34, z), x = (i % 2 ? 40 + 90 * h(3) : 560 + 70 * h(3)) + P.x * 1.6, y = 200 + 190 * z / T + 0.4 * P.y - 60; q.globalAlpha = Math.min(0.9, z * 4, (T - z) * 4); chyPet(q, x, y, P.f * 0.8, 3); } q.globalAlpha = 1; },
    };
  }
}
// the branch takes the weight as what's on it comes off: down a little and back
const chySink = (a, t) => { const g = chyLetT(a); if (g == null || t < g) return 0; const z = t - g; return Math.round(3 * Math.exp(-z * 2.4) * Math.sin(z * 11)); };
// what goes up the trunk from the sword, and the sword that's in it
const chyLimbT = F => { const K = F.chyKn, a = K && K[4] != null ? K[4] : null, b = F.chyRest != null ? F.chyRest : null; return a == null ? b : b == null ? a : Math.min(a, b); };          // (when it loses its flowers: with the fifth clean block of the big one, or with everything else)
function chyVein(q, F, u, a, t) {
  if (a && a.id === 'chyHalf') { const T = a.hr.tree, s = t - a.t0, k = clamp((s - T.tap) / 0.62, 0, 1), o = 1 - clamp((s - T.grow[0] - 0.5) / 0.9, 0, 1); if (k > 0 && o > 0) for (let j = 0; j < 7; j++) { const n = Math.round(150 * k * (0.7 + 0.3 * hash2(j, 1, 8))), x0 = 545 + j * 13; for (let i = 0; i < n; i++) { const y = 254 + (j % 3) * 6 - i, x = x0 - (1 - i / 150) * (x0 - 541) * Math.exp(-i / 22) + 3.4 * Math.sin(i * 0.07 + j * 2.1) + i * 0.05 * (j - 2), g = Math.sin(i * 0.22 - s * 15 + j) ** 2; if (hash2(i >> 1, j, 9) < 0.16) continue; jgPx(q, x, y, i > n - 8 ? HR_C[0] : g > 0.6 ? HR_C[1] : HR_C[2], o * (0.35 + 0.65 * g), j % 3 === 1 ? 2 : 1); } } }
  const K = F.hrStuck; if (K && !(a && a.hr.thank && t - a.t0 >= HR_PULL[0]) && !(a && a.id === 'chyOne' && a.hr.one.stuck && t - a.t0 >= CHY_TEN.pull[0]) && (u.hrBloom || a && a.id === 'chyHalf' && t - a.t0 >= a.hr.tree.go)) { const x = Math.round(K.x), y = Math.round(K.y); q.globalAlpha = 1; q.fillStyle = '#0e0c18'; q.fillRect(x - 12, y - 2, 15, 5); q.fillStyle = '#4a4460'; q.fillRect(x - 11, y - 1, 11, 3); q.fillStyle = '#8a84a4'; for (let i = 0; i < 4; i++) q.fillRect(x - 10 + i * 3, y - 1, 1, 2); q.fillStyle = '#e4bc60'; q.fillRect(x, y - 4, 2, 9); q.fillStyle = '#d4def2'; q.fillRect(x + 2, y - 1, 5, 2); } q.globalAlpha = 1;
  // the limb he cuts off to come down on: "Watch the Branch" (haru3-fx.js has him and it on the way)
  const W = a && a.hr && a.hr.wood, gone = F.hrLimb, back = gone == null ? 1 : clamp((t - gone - 1.6) / 0.9, 0, 1), off = chyLimbT(F), th = a && a.hr && a.hr.thank ? 1 - clamp((t - a.t0 - HR_PULL[1] - 0.15) / 0.55, 0, 1) : F.hrGrowT != null ? clamp((t - F.hrGrowT - 1) / 0.9, 0, 1) : 1, k = u.chyUp && !u.hrBare ? Math.min(back, th, off == null ? 1 : 1 - clamp((t - off) / 0.55, 0, 1)) : 0; if (k > 0 && !(W && t - a.t0 > W - 0.56)) hrLimbAt(q, HR_JX, HR_JY, 0.03 * Math.sin(t * 1.1), 1, Math.round(200 * (1 - k)), 220);
}
{
  const on = View.on; View.on = function (e) {
    if (e.type === 'chyKnock') { const F = this.F, K = F.chyKn || (F.chyKn = []), P = chyParts(), n = e.n - 1; if (n < 0 || n > 9) return; K[n] = F.t; Sfx.play('chyShed', 0.02, { i: n }); if (P) for (const i of CHY_OFF[n]) { const B = P.fl[i]; Fx.kind('chyFall', { x: B.cx, y: B.cy, w: B.c[0].width * 0.4, h: B.c[0].height * 0.36, out: 60, up: 20, n: 44, seed: i + 5, spread: 0.24, t0: F.t, life: 4.2 }); } return; }
    return on.apply(this, arguments);
  };
}
// ---------------------------------------------------------------- Seven Steps: a flower opens in the air under each foot
const CHY_PAD = []; function chyPad(q, x, y, k) {
  const n = clamp(Math.round(k * 5), 1, 5); if (!CHY_PAD[n]) { const c = CHY_PAD[n] = hrCv(46, 20), g = c.getContext('2d'), R = 20 * (0.25 + 0.15 * n), put = (X, Y, C) => { g.fillStyle = C; g.fillRect(X, Y, 1, 1); }; for (let y2 = 0; y2 < 20; y2++) for (let x2 = 0; x2 < 46; x2++) { const X = x2 - 23, Y = (y2 - 9) * 2.5, r = Math.hypot(X, Y), a = Math.atan2(Y, X) + 0.3, w = Math.cos(a * 5), e = R * (0.8 + 0.24 * w) * (w > 0.93 ? 0.93 : 1); if (r > e + 2.4) continue; if (r > e) { put(x2, y2, '#6a2050'); continue; } const L = (Y + X * 0.3) / R, m = hash2(x2 >> 1, y2, 17); put(x2, y2, r < 3.4 ? (m > 0.5 ? '#ffe08c' : '#c84878') : w < -0.78 ? '#c65a8a' : r > e - 2.6 && L < 0.1 ? '#fff6f4' : L + (m - 0.5) * 0.3 < -0.2 ? '#ffd4e0' : L < 0.3 ? '#f6a4c0' : '#dc7aa4'); } }
  q.drawImage(CHY_PAD[n], Math.round(x) - 23, Math.round(y) - 9);
}
function chySevenFx(q, v, a, s, al) {
  const R = a.hr, u = v.u, S = R.seven; for (const [i, W] of S.entries()) { const z = s - W.T, k = clamp((z + 0.34) / 0.22, 0, 1), o = z < 0.17 ? 1 : 0; if (k <= 0 || !o) continue; q.globalAlpha = 0.22 * k; q.fillStyle = '#2a1030'; if (W.z > 3) q.fillRect(Math.round(W.x) - 12, Math.round(u.y + W.gy), 24, 2); q.globalAlpha = al; chyPad(q, W.x, u.y + W.gy - W.z + (z > -0.05 ? 1 : -2 * (1 - k)), k); for (let j = 0; j < 7 && k < 1; j++) { const h = hash2(j, i, 19), an = TAU * h + s * 3, r = 34 * (1 - k) + 8; chyPet(q, W.x + Math.cos(an) * r, u.y + W.gy - W.z + Math.sin(an) * r * 0.5, s * 14 + j, 1); } }
  // his way round you: petals that come along behind him
  const z0 = S[0].T - 0.5, z1 = R.tick; if (s > z0 && s < z1 + 0.4) hrBand(q, hrEven(k => { const z = Math.min(z1, s) - k * 0.5, p = hrPt(R.P, Math.max(z0, z)), m = hrShift(a, z); return { x: p.x + m.x, y: u.y + p.gy + m.y - (p.z || 0) - 15 + 8 * Math.sin(z * 9), w: 6.5 * Math.pow(1 - k, 0.6) * Math.min(1, k * 6) }; }, 60), s * 190, al * (1 - clamp((s - z1) / 0.4, 0, 1)), 41); q.globalAlpha = 1;
}
// ---------------------------------------------------------------- Branch and Blade
const CHY_TWP = {}; function chyTwigPic(ang, f) { const A = Math.round(ang / 12) * 12, n = Math.round(f * 10), id = A + ':' + n; let S = CHY_TWP[id]; if (!S) { S = CHY_TWP[id] = {}; castRamps(CHB); prBegin(-70, -70, 70, 70); chyTwig({ x: 0, y: 0 }, A, n / 10, CHB.R); sprKeep(S, true); const c = hrCv(S.c.width, S.c.height); c.getContext('2d').drawImage(S.c, 0, 0); S.c = c; } return S; }
function chyTwigAt(q, x, y, ang, f, al = 1) { const S = chyTwigPic(ang, f); q.globalAlpha = al; const k = S.sc || 1; q.save(); q.translate(Math.round(x), Math.round(y)); q.scale(-1, 1); q.drawImage(S.c, 0, 0, S.w, S.h, S.ox, S.oy, S.w * k, S.h * k); q.restore(); q.globalAlpha = 1; }
// flowers off the branch, in one wide sweep through you. an: which way the sweep goes, 0 toward the party and level
function chySweep(q, a, b, t, al) {
  const d = t - b.L; if (d < -0.13 || d > 0.5 || (a.done && !b.grade)) return; const g = b.tgt, up = b.def.hr === 'bv', ok = b.grade === 'clean' && t >= b.L, dir = up ? 1 : -1, z = clamp((d + 0.13) / 0.63, 0, 1), y0 = g.y - 26, x0 = g.x + 4;
  // a fan: the arc the end of the branch goes through, drawn by whole flowers. Clean, and they go round you instead
  const a0 = up ? 2.3 : -2.3, a1 = up ? -0.9 : 0.9, e = 1 - Math.pow(1 - z, 2.4), N = 26; hrBand(q, hrEven(k => { const w = lerp(a0, a1, clamp(e * 1.25 - 0.42 * k, 0, 1)), r = 47 + 10 * e; return { x: x0 + 34 - Math.cos(w) * r, y: y0 + 2 + Math.sin(w) * r * 0.86, w: 10 * (1 - z) * Math.sin(Math.PI * clamp(k, 0.05, 0.95)) }; }, 60), t * 200, al * (1 - z * z), b.i + 31);
  if (d > -0.02) for (let i = 0; i < N; i++) { const h = k => hash2(i, k, b.i + 71), w = lerp(-1, 1, i / (N - 1)), f = d + 0.02, v = 190 + 260 * h(1), o = (1 - Math.exp(-f * 5)) / 5, an = (ok ? w * 1.15 + Math.sign(w || 1) * 0.35 : w * 0.7) + dir * -0.35, x = g.x + 12 - Math.cos(an) * v * o * 1.5, y = y0 + 14 * w + Math.sin(an) * v * o + 46 * f * f; if (f > 0.3 + 0.2 * h(2)) continue; q.globalAlpha = al * Math.min(1, (0.5 - f) * 6); if (i % 3) chyPet(q, x, y, t * 20 + i * 3, h(3) > 0.4 ? 2 : 1); else chyBlossom(q, x, y, t * 9 + i, h(3) > 0.5 ? 1 : 0); } q.globalAlpha = 1;
}
function chyBranchFx(q, v, a, t, s, al) {
  const R = a.hr, W = R.twig, u = v.u, T = a.t0; if (s > W.t0 - 0.16 && s < W.t0 + 0.14 && !a.done) { const k = clamp((s - W.t0 + 0.16) / 0.3, 0, 1), H = { x: v.x - 9, y: v.y - 60 }; chyTwigAt(q, H.x + 10 * (1 - k), lerp(116, H.y, k * k), -78 - 60 * (1 - k), 1); }
  for (const b of a.blows) if (b.def.hr === 'br' || b.def.hr === 'bv') chySweep(q, a, b, t, al);
  // all the flowers are off it: he lets go of what's left
  const C = jgClock(v, a, t); if (C.w > 0.34 && C.w < 1.15) { const z = C.w - 0.34, E = hrPt(R.P, a.lastL - a.t0), M = hrShift(a, a.lastL - a.t0); chyTwigAt(q, E.x + M.x + 16 + 26 * z, u.y + E.gy + M.y - 38 - 40 * z + 170 * z * z, -160 - 300 * z, 0.1, clamp((1.15 - C.w) * 5, 0, 1)); }
}
// ---------------------------------------------------------------- In a Row: a sword made of petals, 52 px, its point toward the party
const CHY_SWP = []; function chySwPic(n) {
  if (CHY_SWP[n]) return CHY_SWP[n]; const c = CHY_SWP[n] = hrCv(64, 20), g = c.getContext('2d'), put = (x, y, C) => { g.fillStyle = C; g.fillRect(x, y, 1, 1); }, bow = x => 10 - 2.6 * Math.sin((x - 4) / 44 * Math.PI);
  for (let x = 3; x < 48; x++) { const w = 3.4 * Math.min(1, Math.pow((x - 2) / 12, 0.7)), m = bow(x); for (let y = 0; y < 20; y++) { const o = (y - m) / (w + 0.01); if (Math.abs(o) > 1 + 1 / w) continue; if (Math.abs(o) > 1) { put(x, y, '#581a44'); continue; } const f = (x + n * 2 + Math.abs(o) * 3.4) % 7; put(x, y, o > 0.55 ? '#fffaf6' : f < 1 ? '#a8386c' : o < -0.3 ? (f < 3 ? '#c44c80' : '#e0709c') : f < 3 ? '#f490b2' : '#ffc8d8'); } }
  for (let y = 4; y < 17; y++) { put(48, y, y < 6 || y > 14 ? '#581a44' : '#ffe08c'); put(49, y, y < 6 || y > 14 ? '#581a44' : '#c88c3c'); } for (let x = 50; x < 62; x++) { const m = 10.6 + (x - 50) * 0.12; for (const [d, C] of [[-2, '#24121e'], [-1, x % 3 ? '#7a5260' : '#c89080'], [0, x % 3 ? '#5a3a48' : '#8a5a5c'], [1, '#3a2230'], [2, '#24121e']]) put(x, Math.round(m + d), C); } return c;
}
function chySwAt(q, x, y, an, n, from = 0, al = 1, sx = 1) { q.save(); q.globalAlpha = al; q.translate(Math.round(x), Math.round(y)); if (an) q.rotate(an); q.imageSmoothingEnabled = false; const w = Math.round(64 * (1 - from)); q.drawImage(chySwPic(n), 64 - w, 0, w, 20, (32 - w) * sx, -10, w * sx, 20); q.restore(); q.globalAlpha = 1; }
function chyRowFx(q, v, a, t, s, al) {
  const R = a.hr, W = R.row, u = v.u, g = R.g; W.X.forEach((X, i) => {
    const b = a.blows[i], in0 = 0.14 + 0.07 * i, k = clamp((s - in0) / 0.34, 0, 1), y0 = u.y + W.Y[i] - W.y, z = s - W.k[i], n = Math.floor(s * 9 + i) % 4; if (k <= 0) return;
    if (a.done && !b.grade) { const o = t - a.lastL; if (o < 0.6) for (let j = 0; j < 18; j++) { const P = chyDown(j, i + 5, o); q.globalAlpha = 1 - o / 0.6; chyPet(q, X + P.x, y0 - 28 + 3.2 * j + P.y, P.f, 1); } q.globalAlpha = 1; return; }
    // hanging, point down, till he comes to it. It's the tree that lets it down: the handle first
    if (z < 0) { const bob = 1.5 * Math.sin(s * 3.4 + i * 1.6), sw = 0.05 * Math.sin(s * 2.6 + i * 2.1); if (k > 0.4) { q.globalAlpha = 0.2 * al; q.fillStyle = '#2a1030'; q.fillRect(Math.round(X) - 5, Math.round(u.y + W.Y[i]), 10, 2); } chySwAt(q, X, y0 + bob, -Math.PI / 2 + sw, n, 1 - k, al); if (k < 1) for (let j = 0; j < 12; j++) { const h = m => hash2(j, m, i + 81), p = clamp(k * 1.5 - 0.5 * h(1), 0, 1), an = -0.9 + 1.8 * h(3), r = 84 * (1 - p); q.globalAlpha = al * Math.min(1, p * 4); chyPet(q, X + Math.sin(an) * r, y0 - 28 + 56 * k * h(2) - Math.cos(an) * r, s * 13 + j, 1); } q.globalAlpha = 1; return; }
    // the flat of his sword on it: it comes round with its point at you, and goes
    const E = { x: g.x + 24, y: g.y - 27 }, m = clamp(z / CHY_FLY, 0, 1), f = m * (0.5 + 0.5 * m), an = Math.atan2(y0 - E.y, X - 24 - E.x), hit = b.grade && t >= b.L, ok = hit && b.grade === 'clean', d = z - CHY_FLY;
    if (d < 0) {
      const x = lerp(X, E.x, f), y = lerp(y0, E.y, f), r = 1 - Math.pow(1 - clamp(z / 0.09, 0, 1), 2), w = lerp(-Math.PI / 2, an, r) + 0.16 * Math.sin(z * 60) * Math.exp(-z * 16); if (z > 0.05) hrBand(q, hrEven(h => ({ x: x + 20 + h * Math.min(90, X - x), y: y + h * Math.min(90, X - x) * Math.tan(an), w: 5.5 * (1 - h) }), 30), s * 260, al * 0.95, i + 21); chySwAt(q, x, y, w, n, 0, al, 1 + 0.14 * Math.sin(Math.PI * m));
      if (z < 0.1) { const o = 1 - z / 0.1; q.fillStyle = '#fff6f0'; q.globalAlpha = al; for (const c of [-0.9, -0.3, 0.35, 0.95]) for (let j = 5; j < 5 + 13 * o; j++) q.fillRect(Math.round(X + 5 + Math.cos(c) * j), Math.round(y0 + 4 + Math.sin(c) * j), 1, 1); } q.globalAlpha = 1; return;
    }
    if (d < 0.4) for (let j = 0; j < 20; j++) { const h = c => hash2(j, c, i + 91), w = ok ? (j % 2 ? 1 : -1) * (0.5 + 0.9 * h(1)) : 0.5 * (h(1) - 0.5), sp = (ok ? 210 : 330) * (0.4 + 0.8 * h(2)), o = (1 - Math.exp(-d * 5)) / 5; if (d > 0.18 + 0.22 * h(3)) continue; chyPet(q, g.x + 18 - 40 * h(4) * (ok ? 0.2 : 1) - Math.cos(w) * sp * o, g.y - 27 + Math.sin(w) * sp * o + 60 * d * d, s * 22 + j * 2, h(5) > 0.5 ? 2 : 1); }
    if (d < 0.05 && !ok) chySwAt(q, E.x - 300 * d, E.y, an, n, 0, al * (1 - d * 20));
  }); q.globalAlpha = 1;
}
// ---------------------------------------------------------------- the camera. (Closer for what he does up close; the tree stays in the picture)
function chyCam(V, v, a, t, c) {
  const R = a.hr; if (!R) return undefined; if (typeof chyCam3 === 'function') { const o = chyCam3(V, v, a, t, c); if (o !== undefined) return o; } const s = t - a.t0, u = a.actor, B = (x0, x1, i, o, x, y, z, r) => { const k = hrK(s, x0, i) * (1 - hrK(s, x1, o)); if (k <= 0) return r; const q = r || c; return { x: lerp(q.x, x, k), y: lerp(q.y, y, k), z: lerp(q.z, z, k) }; }, g = R.g;
  if (a.id === 'chyHalf') { const q = Object.create(a); q.id = 'hrBloom'; return ART.haru.cineCam(V, q, t, c); }
  if (a.id === 'chySeven') { const r = B(0.45, R.tick - 0.05, 0.4, 0.3, g.x + 26, g.y - 46, 1.42); return ART.haru.cineCam(V, a, t, r || c) || r || null; }
  if (a.id === 'chyBranch') return B(0.12, 0.62, 0.2, 0.3, u.x - 20, u.y - 66, 1.34, B(0.75, a.blows[3].L - a.t0 + 0.3, 0.3, 0.4, g.x + 40, g.y - 46, 1.36)) || null;
  if (a.id === 'chyRow') { const e = v.x; return B(0.3, a.blows[4].L - a.t0 + 0.25, 0.5, 0.4, lerp(g.x, e, 0.52), lerp(g.y, u.y, 0.5) - 58, 1.2) || null; } return undefined;
}
// ---------------------------------------------------------------- where all of it goes
function chyProps2(v, add) {
  const cut = (a, t) => (v.hrSl && v.hrSl.a === a ? 1 - clamp((t - v.hrSl.t1) / 0.25, 0, 1) : a.done && a.bi < a.blows.length ? 1 - clamp((t - a.lastL) / 0.35, 0, 1) : 1), run = f => (q, t) => chyEach(v, t, () => { const a = View.F.act; if (a && a.hr && a.actor === v.u) f(q, a, t, jgClock(v, a, t).s, cut(a, t)); });
  add(-8.7e4, run((q, a, t, s, al) => { q.imageSmoothingEnabled = false; if (a.hr.seven) chySevenFx(q, v, a, s, al); if (a.hr.twig) chyBranchFx(q, v, a, t, s, al); }));
  add(9e4, run((q, a, t, s, al) => { q.imageSmoothingEnabled = false; if (a.hr.row) chyRowFx(q, v, a, t, s, al); })); if (typeof chyProps3 === 'function') chyProps3(v, add);
}
// ---------------------------------------------------------------- as each thing happens
chyActFx = function (V, a, t, due) {
  const v = V.of(a.actor), R = a.hr; if (!v || !R) return; const T0 = a.t0, u = a.actor, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), live = i => a.blows[i] && !(a.done && i >= a.bi);
  if (R.seven) R.seven.forEach((W, i) => { if (!live(i)) return; if (due('sp' + i, T0 + W.T - 0.3)) play('chyStep', T0 + W.T - 0.3, { i }); if (due('sb' + i, T0 + W.T + 0.17)) Fx.kind('chyFall', { x: W.x, y: u.y + W.gy - W.z, w: 15, h: 5, out: 34, up: 10, n: 9, seed: i + 41, fy: u.y + W.gy + 6, t0: T0 + W.T + 0.17, life: 1.3 }); });
  if (R.twig) { const W = R.twig; if (due('tw', T0 + W.t0 - 0.14)) { play('chySnap', T0 + W.t0 - 0.14); Fx.kind('chyFall', { x: u.x - 6, y: 128, w: 26, h: 10, out: 26, n: 22, seed: 51, fy: u.y + 4, t0: T0 + W.t0 - 0.14, life: 2.6 }); } a.blows.forEach((b, i) => { if (/^b[rv]$/.test(b.def.hr) && live(i) && due('bz' + i, b.L - 0.12)) play('chySweepS', b.L - 0.12, { i }); }); if (a.done && due('dr', a.lastL + (a.tailLate || 0) + 0.36)) play('chyStep', a.lastL + (a.tailLate || 0) + 0.36, { i: 2 }); }
  if (R.row) { const W = R.row; if (due('fm', T0 + 0.14)) play('chyForm', T0 + 0.14, { d: 0.62 }); W.k.forEach((k, i) => { if (!live(i)) return; if (due('kn' + i, T0 + k)) { play('chyClack', T0 + k, { i }); play('hrDart', T0 + k + 0.02, { i }); } }); }
  if (a.id === 'chyHalf') { const g = chyLetT(a); if (due('fs', T0 + R.tree.grow[0] + 0.2)) play('chyOpen', T0 + R.tree.grow[0] + 0.2); if (g != null && due('lt', g)) { play('chyLet', g); V.shake = { t0: g, amp: 4, len: 1.3 }; if (Stage.field === 'archerry') { Stage.use('archerryup'); if (v.arS) v.arS.now = null; } for (let i = 0; i < 6; i++) Fx.kind('chyFall', { x: 60 + i * 104, y: 250 + 30 * (i % 2), w: 64, h: 40, out: 150, up: 210, n: 34, spread: 0.7, seed: 61 + i, t0: g + 0.05, life: 3.6 }); } }
};
// practice and saves that start in the second half: it's all happened already
{ const up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments), F = this.F, u = F && F.units ? chyUnit(F) : null; if (u && u.chyUp && Stage.field === 'archerry' && !(F.act && F.act.id === 'chyHalf')) Stage.use('archerryup'); return r; }; }
Object.assign(SOUNDS, {
  chyShed(S, t, o = {}) { const k = 1 + 0.05 * (o.i || 0); S.noise(t, 0.9, { filter: 'bandpass', f0: 2600 * k, f1: 900, q: 0.7, gain: 0.1, attack: 0.04 }); [0, 0.06].forEach((d, i) => S.ring(t + d, { f: 1319 * k * [1, 1.5][i], dur: 0.9, gain: 0.012, parts: [1, 2.01] })); },
  chyStep(S, t, o = {}) { const f = [784, 880, 988, 1175, 1319, 1175, 988][(o.i || 0) % 7]; S.noise(t, 0.16, { filter: 'bandpass', f0: 1500, f1: 3400, q: 1.2, gain: 0.07, attack: 0.05 }); S.pluck(t + 0.1, { f, dur: 0.5, gain: 0.05 }); },
  chySnap(S, t) { S.burst(t, { dur: 0.04, f: 1700, q: 1.6, gain: 0.5 }); S.burst(t + 0.035, { dur: 0.07, f: 760, q: 2.2, gain: 0.44 }); S.noise(t + 0.02, 0.4, { filter: 'bandpass', f0: 3800, f1: 1700, q: 0.8, gain: 0.09, attack: 0.02 }); },
  chySweepS(S, t, o = {}) { S.swish(t, { dur: 0.24, f0: 700, fp: o.i ? 2400 : 1900, f1: 900, q: 0.7, gain: 0.24, peak: 0.55 }); S.noise(t + 0.06, 0.3, { filter: 'highpass', f0: 3600, f1: 2600, q: 0.6, gain: 0.05, attack: 0.03 }); },
  chyForm(S, t, o = {}) { const d = o.d || 0.6; S.noise(t, d, { filter: 'bandpass', f0: 1300, f1: 4200, q: 1, gain: 0.08, attack: d * 0.6 }); [659, 784, 988, 1175, 1319].forEach((f, i) => S.ring(t + 0.24 + i * 0.07, { f, dur: 0.6, gain: 0.016, parts: [1, 2, 3.01] })); },
  chyClack(S, t, o = {}) { const k = [1, 1.12, 1, 1.12, 0.84][(o.i || 0) % 5]; S.burst(t, { dur: 0.03, f: 2300 * k, q: 2.4, gain: 0.5 }); S.thump(t, { f0: 330 * k, f1: 120, dur: 0.11, gain: 0.36 }); S.ring(t, { f: 1175 * k, dur: 0.45, gain: 0.05, parts: [1, 2.4, 3.9] }); },
  chyOpen(S, t) { S.noise(t, 1.7, { filter: 'bandpass', f0: 500, f1: 3200, q: 0.6, gain: 0.13, attack: 1.1 }); [523, 659, 784, 988, 1175, 1568].forEach((f, i) => S.ring(t + 0.2 + i * 0.2, { f, dur: 1.4, gain: 0.014, parts: [1, 2.01] })); },
  chyLet(S, t) { S.thump(t, { f0: 90, f1: 30, dur: 0.9, gain: 0.5 }); S.noise(t, 2.6, { filter: 'bandpass', f0: 380, f1: 1900, q: 0.5, gain: 0.3, attack: 0.35 }); S.tone(t, 2.2, { type: 'sine', f0: 98, f1: 49, gain: 0.16, attack: 0.2 }); [1568, 1319, 1175, 988, 784, 659].forEach((f, i) => S.ring(t + 0.25 + i * 0.16, { f, dur: 1.6, gain: 0.014, parts: [1, 2.01] })); },
});
