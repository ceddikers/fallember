'use strict';
// THE LAST SPAR, part two (2026-12-28, js/foes/lastspar-moves.js): everything that's there the whole time. The sand and what's left in it, the two rings of little flames, who's sitting watching, the score, and the stops. The spinny one and the end: js/foes/lastspar-fx.js.
// She doesn't leave a print. Every line in this sand is his: his feet, his sword, where he got pushed back, and the score. The sand keeps all of it (OSV.D is how deep it is, pixel by pixel, lit from the right the way the place is), and at the end all of it burns.
const OSP_HIS = ['#5a1420', '#c83a1c', '#f07a24', '#ffc04a', '#fff4c8'], OSP_HERS = ['#6a2450', '#e0607c', '#ffa05a', '#ffe08c', '#fffbe6'], OSP_DIM = ['#2c2a44', '#54506c', '#7c7890', '#a8a4b4', '#d4d0d8'];
const OSV = { F: null }, OS_W = 656, OS_Y = 230, OS_H = 138, ospCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
const OSP_R = { h: [232, 288, 34, 12], s: [452, 288, 47, 16] };          // where the rings are: x, y, half as wide, half as deep
function osv() {          // (one of these a fight)
  const F = View.F; if (!F || !F.osp) return null; if (OSV.F === F) return OSV; const S = F.osp, c = OSV.c || Object.assign(document.createElement('canvas'), { width: OS_W, height: OS_H }), g = c.getContext('2d'); g.clearRect(0, 0, OS_W, OS_H); if (typeof FBT !== 'undefined') FBT.blow = null;
  Object.assign(OSV, { F, c, g, D: new Float32Array(OS_W * OS_H), L: [], at: null, T: F.t, foot: 0, run: null, nc: 0, ng: 0, tal: { h: 0, s: 0 }, say: {}, cheer: -9, look: 1, lookT: -9, seen: null, st: {}, sat: null, win: null, fire: null, glass: null, shake: 0, stop: null, fade: null, wheel: null, miss: null, hold: false, dk: 0, sit: null, lit: false, thud: null });
  OSV.fl = { h: Array.from({ length: S.max.h }, (_, i) => ({ on: null, off: null })), s: Array.from({ length: S.max.s }, (_, i) => ({ on: null, off: null })) };
  for (const o of ['h', 's']) { const [x, y, rx, ry] = OSP_R[o], P = []; for (let a = 0; a <= 64; a++) { const q = a / 64 * TAU; P.push([x + (rx + 1.6 * Math.sin(q * 3 + (o === 'h' ? 0 : 2))) * Math.cos(q), y + 1 + ry * Math.sin(q)]); } ospLine(P, 1.1, -9, 0.5); } ospRut();
  for (let i = 0; i < S.sc.h; i++) ospTally('h', i, -9); for (let i = 0; i < S.sc.s; i++) ospTally('s', i, -9); return OSV;
}

// ---------------------------------------------------------------- the sand
// dig from one place to another. w: half as wide, k: how deep (0 to 1)
function ospDig(x0, y0, x1, y1, w, k = 1) {
  const D = OSV.D, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)), R = w + 1.8; let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  for (let i = 0; i <= n; i++) { const cx = lerp(x0, x1, i / n) + Stage.M, cy = lerp(y0, y1, i / n) - OS_Y; for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) { if (x < 1 || y < 1 || x >= OS_W - 1 || y >= OS_H - 1) continue; const d = Math.hypot(x - cx, (y - cy) * 1.45), j = y * OS_W + x, z = 0.75 + 0.5 * hash2(x, y, 9861); if (d <= w) { const v = -k * z * (1 - 0.45 * (d / w)); if (D[j] > v) D[j] = v; } else if (d <= R) { const v = 0.42 * k * z * (1 - (d - w) / 1.8); if (D[j] > -0.12 && D[j] < v) D[j] = v; } if (x < X0) X0 = x; if (x > X1) X1 = x; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y; } }
  if (X1 >= X0) ospShade(X0 - 1, Y0 - 1, X1 + 1, Y1 + 1);
}
const OS_INK = [[58, 50, 92, 0.62], [84, 72, 108, 0.46], [120, 98, 116, 0.32], null, [255, 240, 204, 0.3], [255, 246, 216, 0.55], [255, 252, 236, 0.85]];
function ospShade(x0, y0, x1, y1) {
  x0 = clamp(x0, 1, OS_W - 2); x1 = clamp(x1, 1, OS_W - 2); y0 = clamp(y0, 1, OS_H - 2); y1 = clamp(y1, 1, OS_H - 2); const w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < 1 || h < 1) return; const D = OSV.D, I = OSV.g.createImageData(w, h);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const j = y * OS_W + x, d = D[j]; if (!d && !D[j - 1] && !D[j + 1] && !D[j - OS_W] && !D[j + OS_W]) continue; const l = 1.5 * (D[j - 1] - D[j + 1]) + 1.1 * (D[j + OS_W] - D[j - OS_W]) + (d < 0 ? 0.7 * d : 0.8 * d), v = clamp(Math.round(3 + l * 2.2 + (bayer(x, y) - 0.5) * 0.9), 0, 6), C = OS_INK[v]; if (!C) continue; const o = ((y - y0) * w + x - x0) * 4; I.data[o] = C[0]; I.data[o + 1] = C[1]; I.data[o + 2] = C[2]; I.data[o + 3] = Math.round(255 * C[3]); }
  OSV.g.putImageData(I, x0, y0);
}
// a line that's his: remembered, because it'll burn. pts [[x, y]...]
function ospLine(pts, w, t, k = 1) { for (let i = 1; i < pts.length; i++) ospDig(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, k); const l = { pts: pts.map(p => [p[0], p[1]]), w, t }; OSV.L.push(l); if (OSV.L.length > 260) OSV.L.splice(2, 1); return l; }
const ospRut = () => { OSV.run = null; };
// where his feet have been since the last picture
function ospFeet(V, t) {
  const O = OSV, S = O.F.osp, v = V.of(S.him); if (!v) return; const dt = t - O.T; O.T = t; if (dt <= 0) return; if (v.alpha <= 0 || O.gone) { O.at = null; return; } const up = -(v.lift || 0), x = v.x, y = v.y;
  if (up > 2) { O.at = null; O.up = true; ospRut(); return; } if (!O.at) { if (O.up) { for (const d of [-1, 1]) ospLine([[x + d * 3, y + 1], [x + d * 11, y + 2 + (d > 0 ? 1 : -1)]], 1.5, t, 0.8); O.up = false; } O.at = [x, y]; ospRut(); return; }
  const dx = x - O.at[0], dy = y - O.at[1], d = Math.hypot(dx, dy); if (d < 1) { if (t - (O.still || t) > 0.1) ospRut(); O.still = O.still || t; return; } O.still = null; if (d > 90) { O.at = [x, y]; ospRut(); return; }
  const sp = d / dt; if (sp > 120 || O.run) {          // (a dash, a slide: two furrows, one from the foot behind and one from the point of the sword)
    if (!O.run || t - O.run.t > 0.12) { const h = hash2(O.L.length, 3, 9863); O.run = { a: ospLine([O.at.slice()], 1.5, t, 0.9), b: ospLine([[O.at[0] - 6, O.at[1] + 4 + 3 * h]], 0.9, t, 0.7), n: 0, h }; } const R = O.run; R.t = t; R.n += d; const q = 2.4 * Math.sin(R.n * 0.024 + R.h * 6) - 1 + 3 * R.h, pa = [x, y + q], pb = [x - 5, y + 5 + 3 * R.h - 2 * Math.sin(R.n * 0.03 + R.h * 9)];
    for (const [l, p, w, k] of [[R.a, pa, 1.5, 0.9], [R.b, pb, 0.9, 0.7]]) { const z = l.pts[l.pts.length - 1]; ospDig(z[0], z[1], p[0], p[1], w, k); if (Math.hypot(p[0] - z[0], p[1] - z[1]) > 7) l.pts.push(p); else if (l.pts.length > 1) l.pts[l.pts.length - 1] = p; else l.pts.push(p); }
  } else { O.foot += d; if (O.foot > 8) { O.foot = 0; O.side = !O.side; const sy = y + (O.side ? 2 : -1); ospDig(x - 1.6, sy, x + 1.8, sy, 1.3, 0.8); O.L.push({ pts: [[x - 2, sy], [x + 2, sy]], w: 1.2, t }); } }
  O.at = [x, y];
}
// what his sword leaves: a long curve round her where it went by, never the same one twice
function ospScar(big, t) {
  const [cx, cy] = OSP_R.s, i = OSV.nc++, a = (i * 137.5 % 360) * D2R, rx = 20 + (i * 17 % 38), ry = rx * 0.36, n = 16, sw = (big ? 1.5 : 1) * (0.9 + 0.7 * hash2(i, 1, 9865)), P = []; for (let k = 0; k <= n; k++) { const q = a + sw * (k / n - 0.5) * 2, u = 1 + 0.28 * (k / n - 0.5) * (i % 2 ? 1 : -1); P.push([cx - 4 + rx * u * Math.cos(q), clamp(cy + 1 + ry * u * Math.sin(q), 244, 346)]); } ospLine(P, big ? 1.7 : 1.1, t);
}
// and where it met hers: short ones, fanned out behind him
function ospNick(v, t, k) { const i = OSV.ng++, n = k > 1 ? 4 : 2; for (let j = 0; j < n; j++) { const h = hash2(i, j, 9867), a = Math.PI + (h - 0.5) * 1.9, r0 = 9 + 6 * h, r1 = r0 + 12 + 14 * hash2(i, j + 9, 9867) * k; ospLine([[v.x + 6 + Math.cos(a) * r0, v.y + 1 + Math.sin(a) * r0 * 0.42], [v.x + 6 + Math.cos(a) * r1, v.y + 1 + Math.sin(a) * r1 * 0.42]], 0.9, t, 0.8); } }
// THE SCORE, down in front of him: his on the near side of the line, hers on the far side. He draws both
const OSP_TL = (o, i) => { const x = 282 + i * 13, y = o === 'h' ? 318 : 296; return [[x + 2, y - 6], [x - 2, y + 6]]; };
function ospTally(o, i, t) { if (!OSV.mid) { OSV.mid = OSV.F; } if (OSV.midF !== OSV.F) { OSV.midF = OSV.F; ospLine([[266, 307], [290, 306.4], [324, 307.4]], 0.9, t, 0.7); } const [p, q] = OSP_TL(o, i); ospLine([p, [(p[0] + q[0]) / 2 + 0.6, (p[1] + q[1]) / 2], q], 1.5, t); OSV.tal[o] = Math.max(OSV.tal[o], i + 1); }

// ---------------------------------------------------------------- the flames
// one of them. h: how tall, in pixels
function ospFlame(q, x, y, h, T, t, sd, a = 1) {
  const s = t * 9 + sd * 2.1, sw = Math.sin(s) * 0.9 + Math.sin(s * 0.53 + sd) * 0.7, X = Math.round(x), Y = Math.round(y); q.globalAlpha = 0.42 * a; for (let i = -5; i <= 5; i++) { fxPx(q, X + i, Y + 1, '#2c2448'); if (Math.abs(i) < 4) { fxPx(q, X + i, Y + 2, '#2c2448'); fxPx(q, X + i, Y, '#2c2448'); } } q.globalAlpha = a;
  for (let j = -1; j < h; j++) { const u = Math.max(0, j) / h, w = 3.1 * Math.pow(1 - u, 0.72) * (u < 0.2 ? 0.66 + u * 1.7 : 1) * Math.min(1, h / 8), cx = x + sw * u * u * 2.4, c0 = Math.round(cx); for (let i = -4; i <= 4; i++) { const d = Math.abs(i - (cx - c0)); if (d > w + 1) continue; const l = d / (w + 0.3) + u * 0.42; fxPx(q, c0 + i, Y - j, d > w ? T[0] : T[l < 0.36 ? 4 : l < 0.64 ? 3 : l < 0.92 ? 2 : 1]); } } q.globalAlpha = 1;
}
const ospSpot = (o, i, n) => { const [x, y, rx, ry] = OSP_R[o], a = (o === 'h' ? 0 : Math.PI) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / n + (n % 2 ? 0 : TAU / n / 2); return [x + rx * Math.cos(a), y + 1 + ry * Math.sin(a)]; };          // (the ones that face the other one go first)
function ospRings(V) {
  const O = OSV, S = O.F.osp; if (O.st.rings === O.F) return; O.st.rings = O.F;
  for (const o of ['h', 's']) for (let i = 0; i < S.max[o]; i++) { const n = S.max[o], [x, y] = ospSpot(o, i, n), T = o === 'h' ? OSP_HIS : OSP_HERS; (V.props = V.props || []).push({ F: O.F, t0: -1e9, t1: 1e9, y: () => y, draw: (q, t) => {
    const f = O.fl[o][i], A = O.fade == null ? 1 : 1 - clamp((t - O.fade) / 0.5, 0, 1); if (!f || A <= 0) return; if (f.on != null && t >= f.on && (f.off == null || t < f.off)) { const s = t - f.on, p = s < 0.5 ? 1 + 0.9 * Math.sin(Math.PI * clamp(s / 0.4, 0, 1)) * (1 - s) : 1; ospFlame(q, x, y, (o === 'h' ? 12 : 11) * p * clamp(s / 0.1, 0.2, 1) * (0.94 + 0.14 * Math.sin(t * 7 + i * 1.7)), T, t, i + (o === 'h' ? 40 : 0), A); return; }
    if (f.off != null && t >= f.off && t < f.off + 0.9) { const s = t - f.off, u = s / 0.9; if (s < 0.09) { ospFlame(q, x, y, 16, T.map((c, k) => T[Math.min(4, k + 2)]), t, i); return; } for (let k = 0; k < 7; k++) { const h = z => hash2(i * 9 + k, z, 9869), a = 1 - u; if (h(1) > a * 1.3) continue; q.globalAlpha = 0.6 * a; fxPx(q, Math.round(x + (h(2) - 0.5) * 5 + Math.sin(s * 5 + k) * 2 * u), Math.round(y - 3 - 15 * u * (0.5 + h(3)) - k), OSP_DIM[h(4) > 0.5 ? 3 : 2]); } q.globalAlpha = 1; const e = 1 - u; fxPx(q, Math.round(x), Math.round(y), T[u < 0.3 ? 3 : u < 0.6 ? 2 : 1]); void e; }
  } }); }
}
function ospPuffs(o, n, t) { const L = OSV.fl[o]; let k = 0; for (let i = 0; i < L.length && k < n; i++) { const f = L[i]; if (f.on == null || (f.off != null && f.off >= f.on)) continue; f.off = t + k * 0.05; k++; } }
function ospRelight(o, n, t, gap = 0.05) { const L = OSV.fl[o]; let on = L.filter(f => f.on != null && !(f.off != null && f.off >= f.on)).length, k = 0; for (let i = L.length - 1; i >= 0 && on < n; i--) { const f = L[i]; if (f.on != null && !(f.off != null && f.off >= f.on)) continue; f.on = t + k * gap; f.off = null; k++; on++; } return k; }

// ---------------------------------------------------------------- who's watching. Sat down in the long grass, the ones he's brought
const OSP_SIT = {
  mage: () => Object.assign({}, MAGE_BASE, { sit: 1, rEx: -3, rEy: -13, rHx: 2, rHy: -12, lEx: 5, lEy: -15, lHx: 9, lHy: -15, bx: 6, by: -14, bo: 1, br: -30, bf: 0, drop: 0, lean: 1, tip: -2, look: 1, glow: 0, palm: 0, sb: 0 }),
  duelist: () => castPose({ drop: 11, ff: 9, fb: 4, lean: -1, rEx: -5, rEy: -18, rHx: -3, rHy: -12.5, wa: -182, lEx: 2, lEy: -20, lHx: 4, lHy: -20, wk: 0 }),
  archer: () => castPose({ drop: 11, ff: 11, fb: 7, lean: -1, lEx: 3, lEy: -25, lHx: 6, lHy: -26, wa: -6, pull: 0, wk: 0, rEx: -3, rEy: -23, rHx: 5, rHy: -21, glow: 0 }),
  healer: () => Object.assign(castPose(HEAL_POSES.idle), { drop: 8, rHy: -24, rEy: -21, rEx: 4, lHy: -18, lEy: -22, lHx: 5, ff: 4, glow: 0.2, lean: 0, tip: 0 }),
};
const ospWho = () => { const R = typeof Run !== 'undefined' && Run.s && Run.s.party && typeof App !== 'undefined' && App.runKind ? Run.s.party.map(p => p.kind) : ['mage', 'duelist', 'archer', 'healer']; return ['mage', 'duelist', 'archer', 'healer'].filter(k => R.includes(k) && ART[k]); };
function ospSeats() {
  const O = OSV, W = ospWho(); if (O.st.seats === O.F) return; O.st.seats = O.F; O.who = W; const L = FBT.seat, i0 = Math.floor((L.length - W.length) / 2);
  W.forEach((k, i) => { const [x, y] = L[i0 + i], S = { k, x, y, i, st: {}, m: {}, v: { x, y, lift: 0, art: ART[k], u: { kind: k, side: 'none' } } }; (O.sit = O.sit || {})[k] = S; (View.props = View.props || []).push({ F: O.F, t0: -1e9, t1: 1e9, y: () => y, draw: (q, t) => ospSitter(q, S, t) }); });
}
// First Light goes to a lake and then down the sky, and there's no bank there to sit on
const ospAway = t => { const F = OSV.F, a = F && (F.act || F.lastAct); if (!a || !a.move || a.move.sis !== 'light' || typeof DN !== 'function' || t < a.t0) return 0; const H = DN(a), T = dnT(a, t); return (T < H.crack ? 0 : 1) * (1 - slK(T, H.drink + 0.1, 0.3)) * SIS_NIGHT.light(a, t); };
function ospSitter(q, S, t) {
  const gone = ospAway(t); if (gone > 0.98) return; if (gone > 0.02) { q.save(); q.globalAlpha *= 1 - gone; ospSit1(q, S, t); q.restore(); } else ospSit1(q, S, t);
}
function ospSit1(q, S, t) {
  const dk = Math.max(typeof slDark === 'function' ? slDark() : 0, 0.8 * (OSV.dk || 0));
  const p = OSP_SIT[S.k](), O = OSV, c = t - O.cheer - 0.09 * S.i - 0.05, up = c > 0 && c < 0.9 && !ospCalm() ? 4.5 * Math.abs(Math.sin(c * 10.5)) * Math.exp(-c * 2.6) : 0, hot = c > 0 && c < 1.3; if (hot && p.tip != null) p.tip = -5; if (hot && S.k === 'mage') { p.rHy = -21; p.rHx = 4; p.lHy = -22; p.lHx = 7; } if ((Math.floor(t * 10) + S.i * 11) % 34 < 17) p.drop = (p.drop || 0) + 1;
  const key = Object.values(p).map(n => Math.round(n * 4)).join() + '|' + Looks.key(S.k); if (key !== S.key) { S.key = key; S.art = ART[S.k]; S.art.draw(p, S.st, {}); }
  sprDraw(q, S.st, S.x, S.y + 3 - Math.round(up), { flip: O.look < 0, shade: 0.06 + 0.56 * dk });
  // the grass they're sat in, up to their knees
  for (let i = 0; i < 26; i++) { const h = k => hash2(i + S.i * 40, k, 9871), x = S.x - 15 + 30 * h(1), w = Math.max(0, DUNE.wave(x, S.y, t)), n = 7 + 6 * h(2) - 3 * Math.exp(-Math.pow((x - S.x) / 7, 2)), ln = -(0.2 + 0.4 * h(3) + 0.8 * w), T = h(4) + 0.3 * w, C = dk > 0.5 ? (T > 0.7 ? ['#10183a', '#1a2a4c', '#2c4460'] : ['#0a1030', '#121c40', '#1c2e50']) : T > 0.86 ? ['#2c5c58', '#7ca068', '#f4e494'] : T > 0.4 ? ['#14304a', '#2c5c5e', '#6c9868'] : ['#0c1c36', '#18364e', '#2c5c5c']; for (let j = 0; j < n; j++) { const u = j / n; fxPx(q, Math.round(x + ln * j * u * 1.4), Math.round(S.y + 5 - j), C[u < 0.4 ? 0 : u < 0.8 ? 1 : 2]); } }
}
// somebody back there says something
function ospCall(V, k, text, t, L = 2) { const O = OSV, S = O.sit && O.sit[k]; if (!S) return; slzTalk(V, slzGuest(V, 'abc'[S.i % 3], S.x, S.y, L + 0.6, -4), text, t, L); }

// ---------------------------------------------------------------- the stops. What gets said, by the score it is now and whose cut it was. h: him, s: her, and anybody who's watching by name
const OSP_SAY = {
  h10: [['s', "Ow! You've been practicing."], ['h', "That's one."]],
  h11: [['s', "Oh, that was good. Do that again."], ['h', "One each."]],
  h12: [['h', "Two each."], ['s', "I had you! I nearly had you!"]],
  h20: [['s', "Two? I wasn't ready!"], ['h', "You said go."]],
  h21: [['h', "Two."], ['s', "All right. Now I'm trying."]],
  h22: [['h', "Two each."], ['s', "Oh, this is a good one."]],
  s10: [['s', "One each! Draw mine, it won't take for me."], ['h', "How long do you want it?"]],
  s01: [['s', "Got you! Draw mine, it won't take for me."], ['h', "How long do you want it?"]],
  s02: [['s', "Two! Are your arms tired?"], ['h', "No."]],
  s11: [['s', "One each! Draw mine a bit longer."], ['h', "It's the same as mine."]],
  s12: [['s', "And that's two for me."], ['h', "I can count."]],
  s21: [['s', "Got one! I'm not done yet."], ['h', "Good."]],
  s22: [['s', "Two each! Put it down, put it down!"], ['h', "I'm putting it down."]],
};
const OSP_CALL = { h1: ['archer', "That counts!"], h2: ['mage', "One more! One more!"], s1: ['duelist', "He'll get the next one."], s2: ['mage', "Watch her feet, Ash!"], hh: ['healer', "Is anybody keeping score?"] };
function ospTalk(V, w, t) { const O = OSV, S = O.F.osp, K = OSP_SAY[w + S.sc.h + S.sc.s] || OSP_SAY[w === 'h' ? 'h21' : 's12']; K.forEach(([o, s], i) => rv2Say(V, o === 'h' ? S.him : S.her, s.replace(/\bAsh\b/g, KITS.hero.name), t + 0.5 + i * 1.35, 1.7, { color: o === 'h' ? '#ffc890' : '#fff0c0' })); const c = OSP_CALL[w + S.sc[w]]; if (c && !O.say[w + S.sc[w]] && O.sit && O.sit[c[0]]) { O.say[w + S.sc[w]] = 1; ospCall(V, c[0], c[1].replace(/\bAsh\b/g, KITS.hero.name), t + 0.1, 1.5); } }

// ---------------------------------------------------------------- what happens, as it happens
function ospEvent(V, e) {
  const O = osv(), S = O.F.osp, t = e.t == null ? O.F.t : e.t;
  if (e.type === 'ospPuff') { ospPuffs(e.o, e.n, t + 0.02); Sfx.play('ospOut', 0.02, { n: e.n, u: e.o === 's' ? 1 : 0 }); if (e.left === 0) Sfx.play('ospLast', 0.16); }
  if (e.type === 'ospLit') { let k = 0; for (const o of ['h', 's']) if (e[o] != null) k = Math.max(k, ospRelight(o, e[o], t + 0.05)); Sfx.play('ospLight', 0.05, { n: k }); }
  if (e.type === 'ospCut' || e.type === 'ospMatch') { O.cheer = t; O.last = e.who; if (e.type === 'ospCut') { const w = e.who, u = w === 'h' ? S.her : S.him, v = V.of(u); if (v) V.num(u, null, 0, 'CLEAN CUT', 'word', t + 0.1); } }
  if (e.type === 'land' && e.act.actor === S.him && e.grade !== 'miss' && !e.act.move.ospMine) ospScar(e.blow.def.wt >= 8 || e.blow.fin, t);
  if (e.type === 'land' && e.act.actor === S.her && e.grade && e.grade !== 'miss' && e.blow.key !== 'dodge' && !e.blow.evaded) { const v = V.of(S.him); if (v) ospNick(v, t, e.blow.def.wt >= OSP_BIG ? 1.5 : 1); }
  if (e.type === 'act' && e.act.id === 'ospStop') { O.stop = { t0: e.act.t0, w: S.last, i: S.sc[S.last] - 1, dug: 0 }; V.of(S.him).react = { kind: 'ospScr', t0: e.act.t0 + 0.3 }; ospTalk(V, S.last, e.act.t0); if (S.last === 'h') V.of(S.her).react = { kind: 'ospLaugh', t0: e.act.t0 + 0.35 }; }
  if (typeof ospEvent2 === 'function') ospEvent2(V, e, O, S, t);
}
function ospTick(V, t) {
  const O = osv(); if (!O) return; const S = O.F.osp, a = O.F.act; if (!O.lit && (a || O.F.phase === 'menu')) { O.lit = true; for (const o of ['h', 's']) ospRelight(o, S.n[o], t - 0.6, 0); } ospRings(V); ospSeats(); ospFeet(V, t);
  { const v = V.of(S.her), h = V.of(S.him), x = a ? (a.actor === S.her ? v : h).x : 330, d = x > 350 ? 1 : x < 320 ? -1 : O.look; if (d !== O.look && t - O.lookT > 0.7) { O.look = d; O.lookT = t; } }
  // he scratches it down: once with the point of the sword, away from him
  const Q = O.stop; if (Q && Q.dug < 1) { const s = t - Q.t0 - 1.02, u = clamp(s / 0.24, 0, 1), n = Math.floor(u * 6); if (s >= 0 && !Q.snd) { Q.snd = 1; Sfx.play('ospScratch', 0, { u: Q.w === 'h' ? 1 : 0 }); if (OSV.midF !== O.F) { OSV.midF = O.F; ospLine([[266, 307], [290, 306.4], [324, 307.4]], 0.9, t, 0.7); } } while ((Q.n || 0) < n) { const k = Q.n = (Q.n || 0) + 1, [p, q] = OSP_TL(Q.w, Q.i); ospDig(lerp(p[0], q[0], (k - 1) / 6), lerp(p[1], q[1], (k - 1) / 6), lerp(p[0], q[0], k / 6), lerp(p[1], q[1], k / 6), 1.5); } if (u >= 1) { Q.dug = 1; O.L.push({ pts: OSP_TL(Q.w, Q.i), w: 1.5, t }); } }
  if (typeof HeroFx !== 'undefined' && HeroFx.ult) HeroFx.ult.hits = 0;          // (his ultimate counts up damage, and there isn't any)
  if (typeof ospTick2 === 'function') ospTick2(V, t, O, S);
}
{
  const on0 = View.on; View.on = function (e) { if (this.F && this.F.osp) try { ospEvent(this, e); } catch (err) { console.error(err); } return on0.apply(this, arguments); }; for (const k in on0) View.on[k] = on0[k];
  const up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments); if (this.F && this.F.osp) try { ospTick(this, t); } catch (err) { console.error(err); } return r; }; for (const k in up0) View.update[k] = up0[k];
  // nobody's hurt, so nobody's told how much
  const nm0 = View.num; View.num = function (u, x, y, text, kind) { if (this.F && this.F.osp && (((kind === 'clean' || kind === 'good') && this.F.act && this.F.act.move.ospMine) || typeof text === 'number' || /^(IMMUNE|PUSHED)/.test(text))) return; return nm0.apply(this, arguments); }; for (const k in nm0) View.num[k] = nm0[k];
  const sb0 = View.drawSlowBack; View.drawSlowBack = function (g, t) { const O = this.F && this.F.osp && osv(); if (O) { g.save(); g.setTransform(APX, 0, 0, APX, LPAD, LPAD); g.imageSmoothingEnabled = false; g.drawImage(O.c, -Stage.M, OS_Y); if (typeof ospFloor === 'function') try { ospFloor(g, t, O); } catch (err) { console.error(err); } g.restore(); } return sb0.apply(this, arguments); }; for (const k in sb0) View.drawSlowBack[k] = sb0[k];
}

// ---------------------------------------------------------------- him, scratching it down; and her
{
  const P = GCH.poses, add = (n, x, ...m) => { P[n] = gcFlat(ashPose(...m), Object.assign({ adv: 0, air: 0, bk: 0, dz: 0 }, x)); };
  add('ospK1', {}, [6, 9, 10], [13, -8], [27, 0, 46], [-0.05, -0.55], -0.3, [2, -10, 48]); add('ospK2', {}, [8, 7, 12], [15, -7], [33, 2, 34], [-0.05, -0.62], -0.36, [6, -9, 40]); add('ospK3', {}, [8, 6, 12], [15, -7], [29, 7, 32], [0.1, -0.66], -0.3, [6, -9, 38]);
  REACT.ospScr = { life: 2.3, keys: [[0, 'idle'], [0.3, 'ospK1', 0.3], [0.58, 'ospK2', 0.22], [0.7, 'ospK2', 0], [0.94, 'ospK3', 0.24, 'in'], [1.25, 'ospK3', 0], [1.6, 'ospK1', 0.3], [2.3, 'idle', 0.4]] };
  sisPose('ospLa', [[-3, 13, -6], [5, -5], [-7, 10, 46], [-2.7, -0.35], 0.1, [7, -3, 66]], { adv: 0, face: 0.9 }); sisPose('ospLb', [[-1, 12, 4], [5, -5], [-7, 10, 43], [-2.7, -0.3], 0.1, [7, -2, 60]], { adv: 0, face: 0.8, jy: 1 });
  REACT.ospLaugh = { life: 1.1, keys: [[0, 'idle'], [0.14, 'ospLa'], [0.28, 'ospLb'], [0.4, 'ospLa'], [0.52, 'ospLb'], [0.64, 'ospLa'], [0.86, 'ospLa'], [1.1, 'idle']] };
}
// she's there already, on the bit of sand, with the sword over her shoulder. The rings light one after the other: hers, then his
ARRIVE.lastsis = {
  len: 2.7, there: true, shot: [[0, [1.4, 342, 232]], [2.0, [1.46, 342, 234]], [2.7, null]], keys: [[0, 'n4s', 0], [0.9, 'n4s', 0], [1.2, 'up', 0.3], [1.5, 'gA', 0.26], [2.1, 'gA', 0], [2.5, 'idle', 0.34], [2.7, 'idle', 0]],
  cues: [[0.0, (V, v, t) => { const O = osv(); if (!O) return; const n = O.F.osp.n; O.lit = true; for (const o of ['h', 's']) for (const f of O.fl[o]) { f.on = null; f.off = null; } ospRelight('s', n.s, t + 0.35, 0.055); ospRelight('h', n.h, t + 1.15, 0.09); Sfx.play('ospLight', 0.35, { n: 9 }); Sfx.play('ospLight', 1.15, { n: 4 }); }], [0.5, (V, v, t) => { const O = OSV, c = O.F.osp.sc; if (!c.h && !c.s) { rv2Say(V, v.u, 'First to three!', t, 1.5, { color: '#fff0c0' }); rv2Say(V, O.F.osp.him, 'Clean ones only.', t + 1.2, 1.5, { color: '#ffc890' }); } }]],
};

// ---------------------------------------------------------------- the score, where the health would be. Three marks for the cuts, and the flames
const ospMark = (x, y, on, T, t) => { const g = UI.g; for (let j = 0; j < 8; j++) { const X = x + 3 - Math.round(j * 0.36); g.fillStyle = '#05040a'; g.fillRect(X - 1, y + j - 1, 4, 3); } for (let j = 0; j < 8; j++) { const X = x + 3 - Math.round(j * 0.36); g.fillStyle = on ? T[j < 2 || (t != null && t < 0.5) ? 4 : j < 5 ? 3 : 2] : '#3c3444'; g.fillRect(X, y + j, 2, 1); } };
function ospPips(x, y, o, step, t) { const O = osv(), S = O.F.osp, T = o === 'h' ? OSP_HIS : OSP_HERS, g = UI.g; for (let i = 0; i < S.max[o]; i++) { const on = i < S.n[o], X = x + i * step; g.fillStyle = '#05040a'; g.fillRect(X, y, 5, 7); if (on) { const k = Math.floor(t * 8 + i * 1.7) % 2; g.fillStyle = T[1]; g.fillRect(X + 1, y + 3, 3, 3); g.fillRect(X + 1 + k, y + 1, 2, 2); g.fillStyle = T[2]; g.fillRect(X + 1, y + 3, 3, 2); g.fillStyle = T[3]; g.fillRect(X + 2, y + 2, 1, 3); g.fillStyle = T[4]; g.fillRect(X + 2, y + 4, 1, 2); } else { g.fillStyle = '#3c3444'; g.fillRect(X + 1, y + 4, 3, 2); } } }
if (typeof KITS !== 'undefined' && KITS.lastsis) KITS.lastsis.bar2 = function (bx, by, BW, u, v, t) {
  const F = View.F, S = F && F.osp; if (!S || !osv()) return; uiBox(bx - 2, by - 2, BW + 4, 11, '#0e0a0b'); ospPips(bx, by, 's', 12, t); for (let i = 0; i < 3; i++) ospMark(bx + BW - 34 + i * 12, by - 1, i < S.sc.s, OSP_HERS); if (!S.sc.h && !S.sc.s && !S.match && !(View.sceneHide && View.sceneHide(F, t) > 0.02)) { const me = F.turn === S.him && F.phase === 'menu'; if (me || (F.act && F.act.actor === S.her)) uiText(me ? 'CLEAN hits put these out. All out: a clean cut' : 'Hits that get through put out his flames', bx + 12, by + 15, { color: '#ffe0b0', edge: 'line' }); } if (typeof Tips !== 'undefined') { Tips.add(bx - 2, by - 3, 11 * 12 + 4, 12, 'HER FLAMES ' + S.n.s + '/' + S.max.s, GLOSS.ospRing.short, 'ospRing'); Tips.add(bx + BW - 38, by - 3, 40, 12, 'HER CUTS ' + S.sc.s + '/3', 'First to 3 wins.', 'ospRing'); }
};
a6Late(() => {
  if (typeof drawParty !== 'function') return; const d0 = drawParty; drawParty = function (t, off) {
    const r = d0.apply(this, arguments), F = App.F, S = F && F.osp; if (!S || !osv()) return r; const hs = F.units.filter(q => q.side === 'hero'), i = hs.indexOf(S.him), P = plateAt(i), g = UI.g, inK = uiEase(UIA.since('fight', F) - 0.3, 0.18), sc = Math.max(View.sceneHide ? View.sceneHide(F, t) : 0, clamp((off || 0) / 76, 0, 1)); if (sc > 0.98) return r;
    const mine = F.turn === S.him && F.phase === 'menu', k = mine ? uiBack(UIA.since('plate.' + S.him.id, mine, UIA.now()), 0.24) : 0, x = Math.round(P.x - k * 10), y = P.y, w = P.w; g.save(); g.translate(Math.round(Math.max(1 - inK, sc) * 240), 0);
    uiBox(x + w - 76, y + 1, 64, 10, '#0e0a0b'); uiBox(x + 35, y + 10, w - 48, 7, '#0e0a0b'); ospPips(x + 36, y + 10, 'h', 12, t); for (let j = 0; j < 3; j++) ospMark(x + w - 48 + j * 12, y + 5, j < S.sc.h, OSP_HIS); g.restore(); Tips.add(x + 34, y + 9, 52, 9, KITS.hero.name.toUpperCase() + '\'S FLAMES ' + S.n.h + '/' + S.max.h, GLOSS.ospMine.short, 'ospMine'); Tips.add(x + w - 52, y + 2, 42, 12, KITS.hero.name.toUpperCase() + '\'S CUTS ' + S.sc.h + '/3', 'First to 3 wins.', 'ospMine'); return r;
  };
});

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  ospOut(S, t, o = {}) { const n = Math.min(4, o.n || 1), u = o.u ? 1 : 0.8; for (let i = 0; i < n; i++) { const w = t + i * 0.05; S.noise(w, 0.16, { filter: 'bandpass', f0: 2600 * u, f1: 700, q: 0.9, gain: 0.16, attack: 0.004 }); S.tone(w, 0.09, { type: 'sine', f0: 640 * u, f1: 260, gain: 0.05, attack: 0.003 }); } },
  ospLast(S, t) { S.noise(t, 0.7, { filter: 'bandpass', f0: 1800, f1: 240, q: 0.7, gain: 0.2, attack: 0.02 }); [880, 1320].forEach((f, i) => S.tone(t + i * 0.07, 0.9, { type: 'sine', f0: f, f1: f, gain: 0.05, attack: 0.004 })); },
  ospLight(S, t, o = {}) { const n = Math.min(12, o.n || 4); for (let i = 0; i < n; i++) { const w = t + i * 0.055; S.noise(w, 0.12, { filter: 'bandpass', f0: 500, f1: 2400, q: 0.9, gain: 0.16, attack: 0.03 }); S.tone(w, 0.16, { type: 'sine', f0: 523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i] / 12), f1: 523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i] / 12), gain: 0.045, attack: 0.004 }); } },
  ospScratch(S, t, o = {}) { S.noise(t, 0.26, { filter: 'bandpass', f0: 1500, f1: 3400, q: 1.1, gain: 0.3, attack: 0.03 }); S.noise(t + 0.02, 0.22, { filter: 'lowpass', f0: 500, f1: 260, gain: 0.3, attack: 0.02 }); S.burst(t + 0.25, { dur: 0.012, f: 2600, q: 1.2, gain: 0.2 }); if (o.u) S.tone(t + 0.26, 0.4, { type: 'sine', f0: 1175, f1: 1175, gain: 0.03, attack: 0.004 }); },
});
