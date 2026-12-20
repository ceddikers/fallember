'use strict';
// FULL HOUSE, drawn and heard (plan 56, step 3). Rules and timing: dealer2-moves.js. Every card is paper under one lamp: cream and green, no glow.
// The hall is F.dlHs { t0, blows, roof }, and everything here is worked out from the clock: where each card stands, when it lands, when it goes.
//   the wall   23 pairs of leaning cards across, five floors, behind everyone, with a dark room behind it
//   a sheet    three pairs wide and five floors high: one part of the wall. A card hits it, it leans, lets go, and pours down onto a fighter
//   the roof   rows of cards along the top of the screen; it sags, then all of it comes down with what is left of the walls
//   after      a low broken row, cards lying about, and the lamp

const DLH = { cols: 23, rows: 5, mw: 28, rh: 27, x0: -2, y: FLOOR_TOP + 8, roofN: 24 };
const dlhS = k => smooth(clamp(k, 0, 1));
// a leaning card, made once each: dir 1 leans right, -1 left; kind 0 its back, 1 its face, with a suit on it; lit by the lamp from the middle
const DLH_C = {};
// three lights: under the lamp, further off, in the dark (paper in a dark room: never near white, or the bloom burns it out). [edge, light, shade] of the face and of the back
const DLH_TONE = [[['#8c7c5c', '#b8a680', '#947f5c'], ['#8c7c5c', '#245c3c', '#174630']], [['#5c523e', '#7e7258', '#645a44'], ['#665c48', '#194430', '#103224']], [['#3a3428', '#4e4738', '#3e382c'], ['#423c2e', '#112e20', '#0b2218']]];
const dlhDim = c => { const d = Math.abs(c - 17); return d < 3.5 ? 0 : d < 8 ? 1 : 2; };          // (the lamp hangs about column 17)
function dlhLean(dir, kind, suit, dim) {
  const key = 'L' + dir + kind + suit + dim; if (DLH_C[key]) return DLH_C[key]; const c = document.createElement('canvas'); c.width = 22; c.height = 26; const q = c.getContext('2d'), S = DL_SIGN[suit], T = DLH_TONE[dim];
  for (let j = 0; j < 26; j++) { const x = Math.round(dir > 0 ? 10 - 10 * j / 25 : 10 * j / 25); for (let i = 0; i < 12; i++) { const e = i === 0 || i === 11 || j === 0 || j === 25, t = T[kind ? 0 : 1]; let k = e ? t[0] : kind ? (dir > 0 ? t[1] : t[2]) : (i + j) & 1 ? t[1] : t[2]; if (kind && !e) { const g = S.rows[j - 9], z = g && g[i - 2]; if (z && z !== '.') k = dim ? S.pal.a : S.pal[z === 'b' ? 'a' : 'b']; } q.fillStyle = k; q.fillRect(x + i, j, 1, 1); } }
  return (DLH_C[key] = c);
}
// a loose card, turned every 15 degrees, at five stages of its spin
function dlhCard(suit, back, ang, sq) {
  const a = ((Math.round(ang / 15) * 15) % 360 + 360) % 360, s = Math.max(1, Math.round(Math.abs(sq) * 4)), b = back !== sq < 0, key = suit + a + s + b; if (DLH_C[key]) return DLH_C[key];
  const c = document.createElement('canvas'); c.width = c.height = 20; const q = c.getContext('2d'); dlCardQ(q, 10, 10, { w: 9, h: 13, suit, back: b, sq: s / 4, ang: a }); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.3; q.fillStyle = '#2a2010'; q.fillRect(0, 0, 20, 20); return (DLH_C[key] = c);
}
const dlhPut = (q, x, y, suit, back, ang, sq, al = 1) => { if (al <= 0.04) return; q.globalAlpha = al; q.drawImage(dlhCard(suit, back, ang, sq), Math.round(x) - 10, Math.round(y) - 10); q.globalAlpha = 1; };
// the cards of the wall, once: which column, floor, side, and what is on them
const DLH_W = []; for (let r = 0; r < DLH.rows; r++) for (let c = 0; c < DLH.cols; c++) for (const d of [1, -1]) { const h = dlHash(c * 2 + (d > 0 ? 1 : 0), r, 71); DLH_W.push({ c, r, d, kind: h > 0.45 ? 1 : 0, suit: DL_SUIT_IDS[Math.floor(h * 97) % 4], dim: dlhDim(c), low: r === 0 && dlHash(c, 5, 19) > 0.5, x: DLH.x0 + c * DLH.mw + (d > 0 ? 1 : 11) + 2, y: DLH.y - (r + 1) * DLH.rh + 1, at: DL_HOUSE.build + r * DL_HOUSE.row + Math.abs(c - 11) * 0.02 + h * 0.16, h }); }
const DLH_BUILT = DL_HOUSE.build + 4 * DL_HOUSE.row + 11 * 0.02 + 0.2;
let DLH_COLS = null;
function dlhCols() {          // (each column of it standing, made once)
  if (DLH_COLS) return DLH_COLS; const H = DLH.rows * DLH.rh + 4; DLH_COLS = [];
  for (let c = 0; c < DLH.cols; c++) { const k = document.createElement('canvas'); k.width = DLH.mw + 6; k.height = H; const q = k.getContext('2d'), x0 = DLH.x0 + c * DLH.mw; for (const w of DLH_W) if (w.c === c) { q.drawImage(dlhLean(w.d, w.kind, w.suit, w.dim), w.x - x0, w.y - (DLH.y - H) - 1); } for (let r = 1; r <= DLH.rows; r++) dlhFloor(q, 0, H - r * DLH.rh - 1, c, r); DLH_COLS.push(k); }
  return DLH_COLS;
}
function dlhFloor(q, x, y, c, r) { const T = DLH_TONE[dlhDim(c)], w = DLH.mw; q.fillStyle = T[0][1]; q.fillRect(x, y, w, 1); q.fillStyle = T[1][1]; q.fillRect(x, y + 1, w, 1); q.fillStyle = '#0a1a12'; q.fillRect(x, y + 2, w, 1); q.fillRect(x + (c * 11 + r * 7) % w, y, 1, 2); }
// which three columns come down with each hit: the first round from their left, the second from their right
function dlhParts(H) {
  if (H.parts) return H.parts; const used = new Set(), P = H.blows.slice(0, -1).map(b => {
    const X = b.tgt.x + b.def.dlSide * 96; let best = null; for (let c = 1; c < DLH.cols - 1; c++) { if (used.has(c - 1) || used.has(c) || used.has(c + 1)) continue; const d = Math.abs(DLH.x0 + (c + 0.5) * DLH.mw - X) + (c < 2 ? 60 : 0); if (!best || d < best.d) best = { c, d }; }
    const c = best ? best.c : 11; for (const i of [-1, 0, 1]) used.add(c + i); return { b, c, x: DLH.x0 + (c + 0.5) * DLH.mw, y: DLH.y - DLH.rows * DLH.rh / 2 };
  });
  return (H.parts = P);
}
const dlhStop = b => b.grade === 'clean' || (b.grade === 'good' && b.key !== 'dodge');
const dlhGone = (H, t) => t - (H.roof.L - 0.34);          // (seconds since the roof let go: above 0 the whole hall is falling)

// ---------------------------------------------------------------- the hall, behind everyone
function dlhBack(q, t) {
  const H = View.F.dlHs; if (!H) return; const s = t - H.t0, gone = dlhGone(H, t), dark = dlhS((s - 1.1) / 1.2) * (gone > 0 ? 1 - 0.3 * dlhS(gone / 1.6) : 1);
  if (dark > 0.02) { q.globalAlpha = 0.86 * dark; q.fillStyle = '#060f0b'; q.fillRect(-60, -60, 760, DLH.y + 56); q.globalAlpha = 0.34 * dark; q.fillRect(-60, DLH.y - 4, 760, 8); q.fillRect(-60, DLH.y + 4, 760, 240); q.globalAlpha = 1; }
  if (s < DL_HOUSE.build - 0.5) return; const P = dlhParts(H), part = new Map(); for (const p of P) for (const i of [-1, 0, 1]) part.set(p.c + i, p);
  if (s < DLH_BUILT) {          // (each one down out of the dark, spinning, and onto its edge)
    for (const w of DLH_W) { const k = (s - w.at + 0.34) / 0.34; if (k <= 0) continue; if (k < 1) { const f = 1 - k * k; dlhPut(q, w.x + 10 + f * 30 * (w.h - 0.5), w.y + 13 - f * 190, w.suit, w.kind === 0, w.h * 360 + k * 500 * w.d, Math.cos(k * 9 + w.h * 6), 1); } else q.drawImage(dlhLean(w.d, w.kind, w.suit, w.dim), w.x, w.y + (s - w.at < 0.06 ? 1 : 0)); }
    for (let r = 1; r <= DLH.rows; r++) for (let c = 0; c < DLH.cols; c++) if (s > DL_HOUSE.build + r * DL_HOUSE.row + Math.abs(c - 11) * 0.02) dlhFloor(q, DLH.x0 + c * DLH.mw, DLH.y - r * DLH.rh - 1, c, r); return;
  }
  const C = dlhCols(), hh = C[0].height;
  if (gone <= 0) {
    for (let c = 0; c < DLH.cols; c++) {
      const p = part.get(c), x = DLH.x0 + c * DLH.mw, lean = p ? t - (p.b.L - DL_HOUSE.lean) : -1; if (p && t >= p.b.L - DL_HOUSE.slide) { dlhStump(q, c, x, t - p.b.L); continue; }
      // (a hit on the wall shivers all the way along it; the part that was hit leans out, more at the top)
      let j = 0; for (const o of P) { const d = t - (o.b.L - DL_HOUSE.lean) - Math.abs(o.c - c) * 0.018; if (d > 0 && d < 0.4) j += Math.sin(d * 60) * (1 - d / 0.4) * 1.4; } const sag = t > H.roof.L - DL_HOUSE.lean - 0.24 ? Math.sin(t * 70 + c) * 0.9 : 0;
      if (lean > 0) { const k = Math.pow(clamp(lean / (DL_HOUSE.lean - DL_HOUSE.slide), 0, 1), 1.6), n = 9, h = hh / n, d = -Math.sign(p.x - p.b.tgt.x) || 1; for (let i = 0; i < n; i++) { const up = 1 - i / n; q.drawImage(C[c], 0, i * h, DLH.mw + 6, h, Math.round(x + d * 15 * k * up * up + j), Math.round(DLH.y - hh + i * h + 7 * k * up), DLH.mw + 6, h + 0.5); } } else q.drawImage(C[c], Math.round(x + j + sag), DLH.y - hh);
    }
    return;
  }
  // all of it at once, the top floors last
  for (const w of DLH_W) {
    const p = part.get(w.c), low = w.low; if (low) { q.drawImage(dlhLean(w.d, w.kind, w.suit, w.dim), w.x, w.y); continue; } if (p) continue;
    const d = gone - w.r * 0.03 - w.h * 0.12, g = 210 * d * d, Y = w.y + 13 + g, fl = DLH.y + 3 + 26 * dlHash(w.c, w.r, 8); if (d <= 0) q.drawImage(dlhLean(w.d, w.kind, w.suit, w.dim), w.x, w.y); else if (Y < fl) dlhPut(q, w.x + 10 + w.d * 46 * d * w.h, Y, w.suit, w.kind === 0, w.h * 300 + d * 420 * w.d, Math.cos(d * 12 + w.h * 5)); else if (w.h > 0.3) dlhFlat(q, w.x + 10, fl, w);
  }
}
function dlhFlat(q, x, y, w) {          // (lying on the floor: a slanted card, this way or that, face or back up)
  const f = w.h > 0.6, d = Math.round(x) % 2 ? 1 : -1, n = Math.round(y) % 3 ? 11 : 8; x = Math.round(x); y = Math.round(y); q.fillStyle = '#05060c'; q.fillRect(x - 5, y + 3, n + 1, 1);
  for (let j = 0; j < 4; j++) { const X = x - 5 + (j < 2 ? d : 0); q.fillStyle = f ? '#8c7c5c' : '#665c48'; q.fillRect(X, y - 1 + j, n, 1); if (j > 0 && j < 3) { q.fillStyle = f ? '#a8977a' : '#1c4e32'; q.fillRect(X + 1, y - 1 + j, n - 2, 1); if (f) { q.fillStyle = DL_SIGN[w.suit].pal.a; q.fillRect(X + 4, y - 1 + j, 2, 1); } } }
}
function dlhStump(q, c, x, s) { for (const w of DLH_W) if (w.c === c && w.low) q.drawImage(dlhLean(w.d, w.kind, w.suit, w.dim), w.x, w.y); }          // (what is left standing where a part came down)

// ---------------------------------------------------------------- a part of the wall on its way down to somebody, and the roof
// front: the third of them that goes by on this side of the fighter; the rest go by behind
function dlhSheet(q, p, t, front) {
  const b = p.b, g = b.struckU || b.tgt, L = b.L, s = t - (L - DL_HOUSE.slide); if (s < 0 || s > 2.6) return; const d = Math.sign(g.x - p.x) || 1, stop = t >= L && dlhStop(b);
  let i = 0; for (const w of DLH_W) {
    if (Math.abs(w.c - p.c) > 1) continue; i++; if ((i % 3 === 0) !== front) continue;
    const lag = w.r * 0.026 + dlHash(i, p.c, 3) * 0.05, at = L - 0.02 + lag, k = clamp((t - (at - DL_HOUSE.slide)) / DL_HOUSE.slide, 0, 1), k2 = k * k * (0.45 + 0.55 * k), h = dlHash(i, p.c, 5), tx = g.x + (dlHash(i, p.c, 6) - 0.5) * 26, ty = g.y - 8 - 34 * h, x0 = w.x + 10 + d * 15 * Math.pow((w.r + 0.5) / 5, 2), y0 = w.y + 18;
    if (t < at) { const X = lerp(x0, tx, k2), Y = lerp(y0, ty, k2) - 22 * Math.sin(Math.PI * k) * (w.r / 4); for (let m = 1; m < 3 && k > 0.3; m++) { const z = Math.max(0, k - m * 0.07), z2 = z * z * (0.45 + 0.55 * z); dlPx(q, lerp(x0, tx, z2), lerp(y0, ty, z2) - 22 * Math.sin(Math.PI * z) * (w.r / 4), '#ffffff', 0.6 - m * 0.2, 2); } q.globalAlpha = 1; dlhPut(q, X, Y, w.suit, w.kind === 0, (w.d > 0 ? 22 : -22) + d * k * 200 + h * 40, Math.cos(k * 7 + h * 4)); continue; }
    // on past them, or thrown up and off whoever stopped it; then to the floor, where it lies a while
    const r = t - at, side = stop ? (i % 2 ? 1 : -1) : d, vx = stop ? side * (50 + 90 * h) : d * (50 + 110 * h), vy = stop ? -70 - 110 * dlHash(i, p.c, 7) : -20 - 50 * dlHash(i, p.c, 7), h2 = dlHash(i, p.c, 9), fl = g.y + (front ? 3 + 13 * h2 : -14 + 13 * h2), G = 330, land = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, fl - ty))) / G, z = Math.min(r, land), al = 1 - clamp((r - 1.5) / 0.5, 0, 1);
    if (r < land) dlhPut(q, tx + vx * z, ty + vy * z + G / 2 * z * z, w.suit, w.kind === 0, h * 360 + r * 500 * side, Math.cos(r * 13 + h * 6)); else if (al > 0.05) { q.globalAlpha = al; if (al > 0.6) dlhFlat(q, tx + vx * land, fl, w); q.globalAlpha = 1; }
  }
}
function dlhRoof(q, t, front) {
  const H = View.F.dlHs, b = H.roof, g = b.struckU || b.tgt, s = t - H.t0, at0 = 2.35, gone = dlhGone(H, t); if (s < at0 || gone > 3) return; const sag = dlhS((t - (b.L - DL_HOUSE.lean - 0.24)) / 0.6), N = DLH.roofN, stop = t >= b.L && dlhStop(b);
  for (let r = 0; r < 4; r++) for (let c = 0; c < N; c++) {
    const i = r * N + c, h = dlHash(i, 9, 3), hit = h < 0.42; if ((i % 3 === 0) !== front) continue; const suit = DL_SUIT_IDS[Math.floor(h * 89) % 4], back = h > 0.55, x = -8 + c * 28 + (r % 2) * 14, near = Math.max(0, 1 - Math.abs(x - g.x) / 150), y = -2 + r * 11 + sag * 17 * near * near + (sag > 0 ? Math.sin(t * 60 + i) * 0.8 : 0), land = at0 + Math.abs(c - N / 2) * 0.018 + r * 0.08;
    if (s < land) continue;
    if (gone <= 0) { const k = clamp((s - land) / 0.12, 0, 1); dlhSlab(q, x, y - 14 * (1 - k), back, suit); continue; }
    const lag = h * 0.05 + (3 - r) * 0.02, k = clamp((gone - lag) / 0.34, 0, 1);
    if (hit) {          // (onto whoever has the most chips)
      const tx = g.x + (dlHash(i, 2, 4) - 0.5) * 52, ty = g.y - 4 - 44 * dlHash(i, 2, 5), G = 320; if (k < 1) { dlhPut(q, lerp(x + 14, tx, k * k), lerp(y + 5, ty, k * k), suit, back, 90 + k * 260 * (h > 0.2 ? 1 : -1), Math.cos(k * 8 + h * 9)); continue; }
      const z0 = gone - lag - 0.34, sd = i % 2 ? 1 : -1, vx = sd * (stop ? 70 + 130 * h : 24 + 120 * h), vy = stop ? -90 - 150 * h : -30 - 150 * h, fl = g.y + (front ? 5 + 12 * dlHash(i, 2, 6) : -18 + 14 * dlHash(i, 2, 6)), T = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, fl - ty))) / G;
      if (z0 < T) dlhPut(q, tx + vx * z0, ty + vy * z0 + G / 2 * z0 * z0, suit, back, h * 360 + z0 * 480 * sd, Math.cos(z0 * 12 + h * 6)); else if (gone < 1.9 + h * 2.6) dlhFlat(q, tx + vx * T, fl, { h: back ? 0.4 : 0.7, suit });
    } else { const d = Math.max(0, gone - h * 0.25), Y = y + 5 + 190 * d * d, fl = front ? 318 + 30 * dlHash(i, 2, 6) : DLH.y + 8 + 40 * dlHash(i, 2, 6); if (Y < fl) dlhPut(q, x + 14 + 24 * Math.sin(d * 5 + h * 9), Y, suit, back, h * 360 + d * 300, Math.cos(d * 9 + h * 5)); else if (gone < 1.9 + h * 1.1) dlhFlat(q, x + 14, fl, { h: back ? 0.4 : 0.7, suit }); }
  }
}
function dlhSlab(q, x, y, back, suit) { x = Math.round(x); y = Math.round(y); q.fillStyle = '#0a1a12'; q.fillRect(x, y + 10, 27, 1); q.fillStyle = '#3e382c'; q.fillRect(x, y, 27, 10); q.fillStyle = back ? '#103224' : '#5c523e'; q.fillRect(x + 1, y + 1, 25, 8); if (back) { q.fillStyle = '#0b2218'; for (let j = 2; j < 8; j += 2) for (let i = 2 + (j & 2); i < 25; i += 4) q.fillRect(x + i, y + j, 2, 1); } else { q.fillStyle = DL_SIGN[suit].pal.a; q.fillRect(x + 11, y + 4, 5, 2); q.fillRect(x + 12, y + 3, 3, 4); } }

// ---------------------------------------------------------------- the deck going up, the cards left on the floor, the lamp
function dlhToss(q, t) {
  const H = View.F.dlHs, u = dlOf(View.F), s = t - H.t0 - DL_HOUSE.toss + 0.03; if (!u || s < 0 || s > 1.1) return; const d = View.dirOf(u), x = u.x + d * 6, y = u.y - 48;
  for (let i = 0; i < 52; i++) { const r = s - i * 0.007; if (r < 0) continue; const h = dlHash(i, 4, 4), v = 620 + 160 * h, X = x + (h - 0.5) * 190 * r, Y = y - v * r + 150 * r * r; if (Y < -16) continue; if (r > 0.03) for (let m = 1; m < 4; m++) dlPx(q, X, Y + m * 6, '#ffffff', 0.5 - m * 0.12); q.globalAlpha = 1; dlhPut(q, X, Y, DL_SUIT_IDS[i % 4], i % 2 > 0, h * 360 + r * 700, Math.cos(r * 20 + i)); }
}
function dlhLeft(q, t) {          // (until the fight is over)
  const H = View.F.dlHs, gone = dlhGone(H, t); if (gone < 1.1) return; const k = dlhS((gone - 1.1) / 0.5); for (let i = 0; i < 46; i++) { const h = dlHash(i, 12, 1), g = dlHash(i, 12, 2), up = i < 30; if (h > k + 0.02) continue; dlhFlat(q, -10 + 660 * g, up ? DLH.y + 4 + 20 * h : 330 + 22 * h, { h: i % 2 ? 0.4 : 0.7, suit: DL_SUIT_IDS[i % 4] }); }
}
const dlhLampX = v => dlTabAt(v).x - 2;
function dlhLamp(q, v, t) {
  const H = View.F.dlHs, s = t - H.t0 - DL_HOUSE.lamp; if (s < 0) return; const gone = dlhGone(H, t), k = clamp(s / 0.4, 0, 1), y = lerp(-30, 168, k * k * (3 - 2 * k)) + (s > 0.4 ? Math.sin((s - 0.4) * 14) * 5 * Math.exp(-(s - 0.4) * 5) : 0);
  let sw = Math.sin(s * 2.2) * (1.5 + 6 * Math.exp(-s * 0.8)); if (gone > 0.2) sw += Math.sin((gone - 0.2) * 3.4) * 15 * Math.exp(-(gone - 0.2) * 0.7); const x = dlhLampX(v) + sw, X = Math.round(x), Y = Math.round(y), on = s > 0.5 ? (s < 0.8 && Math.floor(s * 22) % 2 ? 0.4 : 1) : 0;
  q.globalAlpha = 1; q.fillStyle = '#14110e'; for (let j = -40; j < Y - 6; j++) q.fillRect(Math.round(lerp(dlhLampX(v), x, clamp((j + 40) / (Y + 34), 0, 1))), j, 1, 1);
  if (on) { q.globalCompositeOperation = 'lighter'; const T = v.u.y + 10; for (let j = Y + 2; j < T; j++) { const u = (j - Y) / (T - Y), w = 8 + 62 * u; q.globalAlpha = 0.045 * on * (1 - u * 0.7); q.fillStyle = '#c89a50'; for (let m = 1; m <= 6; m++) { const z = w * (0.35 + 0.13 * m); q.fillRect(Math.round(x - z), j, Math.round(2 * z), 1); } } q.globalCompositeOperation = 'source-over'; }
  q.globalAlpha = 1; [[-2, 4, '#3a2c1c'], [-4, 8, '#1c5a38'], [-6, 12, '#2a7048'], [-8, 16, '#2a7048'], [-9, 18, '#174a30']].forEach(([dx, w, c], j) => { q.fillStyle = c; q.fillRect(X + dx, Y - 5 + j, w, 1); }); q.fillStyle = on ? '#fff2cc' : '#5a4a34'; q.fillRect(X - 3, Y, 6, 2); q.fillRect(X - 2, Y + 2, 4, 1);
}
function dlhProps(V, v) {
  const F = V.F, H = F.dlHs; if (!H || H.prop) return; H.prop = true; const P = dlhParts(H), add = (y, draw, t0 = 0, t1 = 1e9) => V.props.push({ F, t0, t1, y, draw }); V.props = V.props || [];
  add(() => -1000, (q, t) => { dlhBack(q, t); dlhLeft(q, t); }); add(() => -999, (q, t) => dlhRoof(q, t, false)); add(() => v.u.y + DL_TY - 1, (q, t) => dlhLamp(q, v, t)); add(() => 2000, dlhToss, H.t0, H.t0 + 2.2); add(() => 2001, (q, t) => dlhRoof(q, t, true));
  for (const p of P) { const g = p.b.tgt; add(() => g.y - 0.5, (q, t) => dlhSheet(q, p, t, false), p.b.L - 0.5, p.b.L + 2.4); add(() => g.y + 0.5, (q, t) => dlhSheet(q, p, t, true), p.b.L - 0.5, p.b.L + 2.4); }
}
{
  const bk0 = ART.dealer.drawBack; ART.dealer.drawBack = function (q, v, t) { if (bk0) bk0.call(this, q, v, t); if (View.F.dlHs) dlhProps(View, v); };
  const fx0 = ART.dealer.actFx, cam0 = ART.dealer.cineCam;
  ART.dealer.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'dlHouse') return fx0.call(this, V, a, t, due, dir); const v = V.of(a.actor), H = V.F.dlHs, T0 = a.t0, D = DL_HOUSE, u = a.actor, play = (n, at) => Sfx.play(n, Math.max(0, at - t)); if (!v || !H) return;
    dlhProps(V, v); for (const k of [0.3, 0.42]) if (due('sq' + k, T0 + k)) play('dlSquare', T0 + k);
    if (due('up', T0 + D.toss)) { play('dlhUp', T0 + D.toss); V.shake = { t0: T0 + D.toss, amp: 2, dir, len: 0.2 }; for (const d of [1, -1]) Fx.dust({ x: u.x + d * 6, y: u.y, dir: d, n: 3, t0: T0 + D.toss }); }
    for (let r = 0; r < DLH.rows; r++) if (due('r' + r, T0 + D.build + r * D.row)) play('dlhStand', T0 + D.build + r * D.row); if (due('rf', T0 + 2.4)) play('dlhStand', T0 + 2.4); if (due('lp', T0 + D.lamp)) { play('dlhLampS', T0 + D.lamp); }
    const P = dlhParts(H);
    a.blows.forEach((b, i) => {
      if (a.done && b.i >= a.bi) return; const end = i === a.blows.length - 1, p = P[i], at = b.dlFl;
      if (due('fl' + i, at)) { const y = { High: -31, Mid: -24, Low: -11 }[['High', 'Mid', 'Low'][i % 3]]; play('dlFlick', at); Fx.kind('dlCardFly', { x0: u.x + dir * (end ? 7 : 16), y0: u.y + (end ? -46 : y), x1: end ? lerp(u.x, b.tgt.x, 0.3) : p.x, y1: end ? 30 : p.y, way: 'mid', t0: at, life: D.flick, seed: i + 1 }); }
      if (due('kn' + i, at + D.flick)) { const K = at + D.flick; play('dlCardHit', K); play(end ? 'dlhCreak' : 'dlhLean', K + 0.03); if (!end) { Fx.kind('dlSnick', { x: p.x, y: p.y, d: -1, r: 9, ang: 20, t0: K, life: 0.22, seed: i }); Fx.kind('dlCardDrop', { x: p.x, y: p.y, vx: 18, vy: -50, d: 1, fy: DLH.y + 6, t0: K, life: 1.2, seed: i }); } else V.shake = { t0: K, amp: 1.5, dir, len: 0.7 }; }
      if (due('sl' + i, b.L - (end ? 0.34 : D.slide))) play(end ? 'dlhRoar' : 'dlhSlide', b.L - (end ? 0.34 : D.slide));
      if (end && due('ro', b.L)) { play('dlhCrash', b.L); V.shake = { t0: b.L, amp: 8, dir, len: 0.7 }; V.punch = { t0: b.L, amp: 0.12, x: b.tgt.x, y: b.tgt.y - 26 }; for (let j = 0; j < 12; j++) Fx.dust({ x: 20 + j * 54, y: 232 + 90 * dlHash(j, 3, 3), dir: j % 2 ? 1 : -1, n: 4, t0: b.L + 0.04 * (j % 4) }); }
    });
    if (a.done && due('ly', a.lastL + 1.74)) play('dlLay', a.lastL + 1.74);
  };
  ART.dealer.cineCam = function (V, a, t, c) {
    if (a.id !== 'dlHouse') return cam0 ? cam0.call(this, V, a, t, c) : null; if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null;
    const L = a.blows[a.blows.length - 1].L, k = dlhS((t - a.t0 - 0.35) / 0.8) * (1 - dlhS((t - L - 1.1) / 0.9)); return k > 0 ? { z: lerp(c.z, 1, k), x: lerp(c.x, AW / 2, k), y: lerp(c.y, AH / 2, k) } : null;
  };
  const on1 = View.on; View.on = function (e) {
    const r = on1.call(this, e), b = e.blow, k = b && b.def.dl; if (e.type !== 'land' || !e.act || e.act.id !== 'dlHouse' || (k !== 'sheet' && k !== 'roof')) return r; const g = b.struckU || e.act.target, dodged = b.key === 'dodge' && b.grade !== 'miss', dir = b.def.dlSide < 0 ? 1 : -1;
    if (!dodged) { Sfx.play(k === 'roof' ? 'dlPotHit' : 'dlhHit'); Fx.kind('dlSnick', { x: g.x, y: g.y - 22, d: dir, r: k === 'roof' ? 34 : 22, big: true, ang: k === 'roof' ? 84 : 52, t0: e.t, life: 0.3, seed: 3 + b.i }); if (k === 'sheet') this.shake = { t0: e.t, amp: 3.5, dir, len: 0.22 }; } return r;
  };
}
// the field's own lamps and sun are behind the wall while it stands; his lamp lights the table instead
const dlhShut = () => { const H = View.F && View.F.dlHs, t = H ? View.F.t : 0; return !!H && t - H.t0 > 1.7 && dlhGone(H, t) < 0.5; };
{
  const g0 = Light.glow; Light.glow = function () { if (!dlhShut()) return g0.apply(this, arguments); const L = Stage.lanterns, N = Stage.sun; Stage.lanterns = []; Stage.sun = { x: -900, y: -900 }; try { return g0.apply(this, arguments); } finally { Stage.lanterns = L; Stage.sun = N; } };
  const gl0 = ART.dealer.glowOf; ART.dealer.glowOf = function (v, t, out) { if (gl0) gl0.call(this, v, t, out); const H = View.F && View.F.dlHs; if (H && t - H.t0 > DL_HOUSE.lamp + 0.5) out.push({ x: dlhLampX(v), y: 236, r: 88, col: [255, 206, 130], a: 0.1 * v.alpha }); };
}
Object.assign(SOUNDS, {
  dlhUp(S, t) { S.swish(t, { dur: 0.5, f0: 500, fp: 3200, f1: 5200, q: 0.8, gain: 0.2, peak: 0.3, pan: 0.2 }); for (let i = 0; i < 40; i++) S.burst(t + i * 0.011, { dur: 0.012, f: 1500 + 70 * i, q: 2, gain: 0.07 }); },
  dlhStand(S, t) { for (let i = 0; i < 18; i++) S.burst(t + i * 0.017 + 0.006 * ((i * 7) % 3), { dur: 0.016, f: 1100 + 130 * ((i * 5) % 9), q: 2.6, gain: 0.07 }); },
  dlhLampS(S, t) { S.swish(t, { dur: 0.4, f0: 300, fp: 700, f1: 300, q: 1, gain: 0.08, peak: 0.6, pan: 0.2 }); S.tone(t + 0.38, 0.5, { type: 'triangle', f0: 410, f1: 395, gain: 0.06, attack: 0.002 }); S.burst(t + 0.5, { dur: 0.02, f: 2400, q: 4, gain: 0.12 }); },
  dlhLean(S, t) { S.swish(t, { dur: 0.34, f0: 240, fp: 520, f1: 900, q: 1.6, gain: 0.1, peak: 0.8, pan: 0 }); for (let i = 0; i < 9; i++) S.burst(t + 0.02 + i * 0.036, { dur: 0.014, f: 900 + 60 * i, q: 3, gain: 0.07 }); },
  dlhSlide(S, t) { S.swish(t, { dur: 0.42, f0: 500, fp: 2400, f1: 900, q: 0.7, gain: 0.22, peak: 0.75, pan: -0.1 }); for (let i = 0; i < 20; i++) S.burst(t + i * 0.018, { dur: 0.012, f: 1400 + 90 * (i % 7), q: 2, gain: 0.06 }); },
  dlhHit(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.014, { dur: 0.022, f: 2200 - 140 * i, q: 1.6, gain: 0.16 }); S.thump(t, { f0: 180, f1: 64, dur: 0.16, gain: 0.4 }); },
  dlhCreak(S, t) { S.tone(t, 0.8, { type: 'sawtooth', f0: 74, f1: 52, gain: 0.05, attack: 0.1 }); for (let i = 0; i < 16; i++) S.burst(t + i * 0.05 + 0.01 * (i % 3), { dur: 0.016, f: 700 + 80 * ((i * 5) % 8), q: 3, gain: 0.06 + 0.005 * i }); },
  dlhRoar(S, t) { S.swish(t, { dur: 0.6, f0: 400, fp: 1800, f1: 500, q: 0.5, gain: 0.3, peak: 0.6, pan: 0 }); },
  dlhCrash(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.5, gain: 0.6 }); S.burst(t, { dur: 0.09, f: 1100, q: 0.8, gain: 0.34 }); for (let i = 0; i < 46; i++) S.burst(t + 0.02 + i * 0.024 + 0.01 * ((i * 3) % 4), { dur: 0.016, f: 900 + 150 * ((i * 7) % 12), q: 2, gain: 0.12 * (1 - i / 50) }); },
});
