'use strict';
// THE SHROUDED MAN (plan 48): his body, on foot and with the wing, his poses and how he stands. Moves: shroud-moves.js; effects and
// sounds: shroud-fx.js and shroud2-fx.js.
//
// The look the user picked (tools/onewing-concept2.js, owE): tall and still, a torn cloak with its collar buckled over his mouth, long
// black hair, one eye, a steel hand. His sword is five pieces of dark steel with light in the gaps, held backhand under the cloak. At 60%
// four of them go into his back and are the bones of one wing, the night sky between them; the fifth is what is left of the sword.
// The cloak and the hair keep the shape they were drawn in, and are pushed out of it by chains that lag behind him (shrSway).
//
// Pose channels over cast.js's: pa the sword's angle (0 at the enemy, 90 down; the short way round), sh the hand it is in (0 steel, 1 the
// near one), sf drawn in front of him, sp how far the pieces stand apart, bd the line of them bent, ln how many are there, cl the cloak
// blown back, jy the whole body off the floor (the view's), eye how bright, out the near arm clear of the cloak, fg fingers folded (0 .. 5),
// fa the way the steel hand turns, wg the wing open, wf its beat (+ up), dk gone to night, hk a
// shoulder raised. Set by the fight: wn he has the wing, T a slow clock for the light.

const SHK = { hip: 37, sh: 20, sw: 7, thigh: 18, shin: 18.2, arm: 12.4, headUp: 36.4 }, SHR_STEP = 19.4, SHR_PL = 17, SHR_PW = 2.9;
SHK.ramps = {
  steel: ['#0b0d18', '#1d2338', '#3a4464', '#8f9cc0'], grip: ['#08070c', '#1a1620', '#322a38', '#5a4c5e'],
  coat: ['#05050b', '#0e0f19', '#1b1d2e', '#4b5374'], cloak: ['#0a0710', '#181122', '#2b1d38', '#56406a'], cloakF: ['#060409', '#100b17', '#1d1426', '#36263f'],
  wine: ['#23091c', '#4c1734', '#8a3355', '#d8788c'], leg: ['#08080f', '#151622', '#252738', '#3e415a'], legF: ['#05050a', '#0e0f18', '#1a1b28', '#2c2e42'],
  boot: ['#06060b', '#101119', '#1e202c', '#4a4e66'], hair: ['#06060f', '#131629', '#2b3154', '#7f8dc0'],
};
SHK.pal = { 1: '#05050b', 2: '#0e0f1c', 3: '#1f2238', 4: '#434d7a', 5: '#7f8dc0', a: '#5d4a5c', s: '#a78e9c', S: '#dcc8c8', T: '#faefe6', e: '#08060e', i: '#f58aa0', G: '#fff3de' };
// starlight at dawn: cream in the middle, rose round it
const SHG = { w: PK('#fff6e2'), c: PK('#ffd6bc'), r: PK('#f58aa0'), d: PK('#a43e66'), k: PK('#551d44') };
const SHR_SKY = ['#080718', '#100d2c', '#1c1748', '#302464', '#553178', '#873f7c'].map(PK), SHR_MOTE = PK('#8a7ec0');
SHK.head = [
  '....1..11.......',
  '..11212231......',
  '.122334332211...',
  '1223445443321...',
  '12344544344321..',
  '123444443443431.',
  '1234443S34434321',
  '123443SS34443432',
  '12344eeSS3443431',
  '.1233SiSS344432.',
  '.1234sSSS34432..',
  '..123sSSSS3431..',
  '..1233sSSSS32...',
  '...123asSSs.....',
  '....12.asa......',
  '................'].map(r => r.replace(/ /g, '.'));
const shrMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), shrOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
const shrTip = tip => Math.round(tip / 8) * 8;
function shrOnHead(G, tip, x, y) { const a = shrTip(tip) * D2R, dx = x - 8, dy = y - 16; return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) }; }

// ---------------------------------------------------------------- where everything is for a pose
function shrRig(p) {
  const G = castRig(SHK, p), x = G.lean, y = G.hipY, L = SHK.arm; G.x = x; G.y = y;
  G.sR = { x: x - SHK.sw, y: y - SHK.sh - (p.hk || 0) }; G.sL = { x: x + SHK.sw * 0.9, y: y - SHK.sh + 0.6 + (p.hk || 0) * 0.6 };
  const rch = (S, H) => { const d = Math.hypot(H.x - S.x, H.y - S.y), m = 2 * L - 0.4; if (d > m) { H.x = S.x + (H.x - S.x) * m / d; H.y = S.y + (H.y - S.y) * m / d; } }; rch(G.sR, G.hand); rch(G.sL, G.handL);
  G.elR = bwElbow(G.sR, G.hand, L, L); G.elL = bwElbow(G.sL, G.handL, L, L, 0.4);
  G.grip = shrMix(G.handL, G.hand, clamp(p.sh, 0, 1)); G.step = SHR_STEP * (1 + p.sp); G.len = 8 + 4 * G.step + SHR_PL * 1.25 + 5.4 * (p.op || 0);
  // (el: a cut that goes round him, not over him: the circle of it seen nearly from the side, so the blade is short as it comes past us)
  if (p.el > 0.01) { const a0 = p.pa * D2R, ex = Math.cos(a0), ey = Math.sin(a0) * (1 - 0.84 * p.el), m = Math.hypot(ex, ey); G.step *= m; G.len *= m; G.fs = m; p = Object.assign({}, p, { pa: Math.atan2(ey, ex) / D2R }); }
  // (the point kept out of the floor)
  let a = p.pa * D2R, ux = Math.cos(a), uy = Math.sin(a); const fl = (p.jy || 0) + 1 - G.grip.y; if (!p.in && uy * G.len > fl && Math.abs(ux) > 0.12) { uy = Math.max(-1, fl / G.len); ux = Math.sign(ux) * Math.sqrt(1 - uy * uy); }
  G.an = Math.atan2(uy, ux) / D2R; G.at = castAt(G.grip, G.an);
  // the five pieces: [{ x, y, a }], root and angle of each, and the far end of the last
  G.pc = []; let P = G.at(8.4); const op = i => 5.4 * clamp((p.op || 0) - 4 + i, 0, 1); P = G.at(8.4 + op(0)); for (let i = 0; i < 5; i++) { const b = G.an + p.bd * Math.pow(i / 4, 1.3) + 0.8 * [0, 1, -0.8, 1.1, -1][i]; G.pc.push({ x: P.x, y: P.y, a: b }); P = castAt(P, b)(i < 4 ? G.step + op(i + 1) : SHR_PL * 1.25 * (G.fs || 1)); } G.tip = P;
  G.eye = shrOnHead(G, p.tip, 6.4, 9.4); G.nape = shrOnHead(G, p.tip, 2.6, 8); G.root = { x: G.sR.x - 1, y: G.sR.y + 2 }; return G;
}

// ---------------------------------------------------------------- the sword
// one piece: a chevron of steel, the next one nesting in it. at(k, w): k along it, w to its side; last: it comes to a point
function shrPiece(at, R, last, lit = 1) {
  const L = last ? SHR_PL * 1.25 : SHR_PL, W = SHR_PW, t = last ? L * 0.5 : L - W * 1.1; prPart();
  prPoly([at(W * 0.9), at(-1, -W), at(t, -W), at(L, 0), at(t, W * 0.86), at(-1, W * 0.86)], R.steel, 0.12);
  prLine(at(0, -W * 0.86), at(t, -W * 0.86), R.steel.h, true); prLine(at(0, -W * 0.5), at(t, -W * 0.5), R.steel.l, true); prLine(at(t, -W * 0.86), at(L, 0), last ? SHG.w : R.steel.h, true);
  prLine(at(W * 1.1, 0.2), at(L - 2, 0.2), R.steel.d, true); if (lit > 0.3) { prLine(at(-0.6, -W * 0.8), at(W * 0.9, 0), SHG.c, true); prLine(at(W * 0.9, 0), at(-0.6, W * 0.7), SHG.r, true); }
}
function shrSpeck(x, y, c, over) { x = Math.floor(x - PR.ox); y = Math.floor(y - PR.oy); if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) return; const i = y * PR.SW + x; if (PR.col[i] && !over) return; PR.col[i] = c; PR.id[i] = SMEAR; }
// light in a gap, between a and b
function shrGap(a, b, r = 1.6) {
  const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y))), th = n > 9 ? 0.8 : r; for (let i = 0; i <= n; i++) { const q = shrMix(a, b, i / n); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const d = Math.hypot(x, y); if (d <= th) shrSpeck(q.x + x, q.y + y, d < 0.5 ? SHG.r : SHG.d); } }
  for (let i = 0; i <= n; i++) { const q = shrMix(a, b, i / n); shrSpeck(q.x, q.y, SHG.w, true); }
}
function shrSword(G, p, R) {
  shrSword0(G, p, R); if (!(p.pre > 0) || Math.floor(p.T * 3.2) % 2) return; const o = Math.round(p.op || 0);          // (what the move being picked would shut: those gaps blink)
  for (let i = 5 - o; i < 5 - o + p.pre; i++) { const c = G.pc[i]; if (!c) continue; const A = i ? castAt(G.pc[i - 1], G.pc[i - 1].a)(SHR_PL) : G.at(8), m = shrMix(A, c, 0.5); prPart(); prNoRim(); for (let k = -5; k <= 5; k++) prDot({ x: m.x, y: m.y + k }, Math.abs(k) < 3 ? SHG.w : SHG.r); for (let k = -2; k <= 2; k++) prDot({ x: m.x + k, y: m.y }, SHG.w); }
}
function shrSword0(G, p, R) {
  const g = G.at, n = Math.round(p.ln), C = G.pc.map(c => castAt(c, c.a)); prPart(); prCap(g(-8), g(5), 1.1, 1.2, R.grip); for (let k = -6.5; k < 4; k += 2.4) prDot(g(k, 0.4), R.grip.h);
  prPart(); prEll(g(-8.6), 1.5, 1.5, R.steel); prDot(g(-8.8), SHG.r); prPart(); prPoly([g(4.4, -4.6), g(6.4, -3), g(6.8, 0), g(6.4, 2.6), g(4.4, 3.6), g(4.6, 0)], R.steel, 0.4); prLine(g(4.8, -4), g(6.4, -2), R.steel.h, true);
  if (p.wn > 0.5 && n > 0) {          // four of them are in the wing: their places kept by light, the last one still out at the end
    prPart(); prNoRim(); const W = SHR_PW, gl = Math.floor(p.T * 9);
    for (let i = 0; i < 4; i++) { const at = C[i]; prLine(at(0, -W), at(SHR_PL - 3, -W), SHG.d); prLine(at(SHR_PL - 3, -W), at(SHR_PL, 0), SHG.r); prLine(at(0, W), at(SHR_PL - 3, W), SHG.k); prLine(at(SHR_PL - 3, W), at(SHR_PL, 0), SHG.d); const z = i < 3 ? G.pc[i + 1] : G.pc[4]; prLine(i ? G.pc[i] : g(7), z, SHG.r); for (let k = 0; k < 20; k++) if (hash2(k + i * 20, gl, 3) < 0.62) prDot(shrMix(G.pc[i], z, k / 20), SHG.w); }
    shrPiece(C[4], R, true); return;
  }
  if (n > 0) shrGap(g(7), G.pc[0], 1.3); for (let i = 1; i < n; i++) shrGap(C[i - 1](SHR_PL), G.pc[i], 1.6); for (let i = 0; i < n; i++) shrPiece(C[i], R, i === 4);
}

// ---------------------------------------------------------------- the wing: night sky in the shape of feathers, fanned from the shoulder S. The sky
// stays still behind it (stars by where they are on the stage: ox, oy), so the wing is a window that moves over it
const SHR_LOSE = 1.9, shrLoseAt = n => ((n * 7 + 4) % 15) / 15;          // (the fall: when each feather comes away)
const shrWingO = p => { const k = clamp(p.wg, 0, 1), f = p.wf; return { a0: lerp(-186, -116, k) - f * 24, a1: lerp(-262, -248, k) - f * 10, bend: lerp(-12, -40, k) + f * 22, R: lerp(40, 106, smooth(k)), N: 15, p: 1.5, lo: p.wlo || 0, sky: 41, point: 0.44, bones: [0.03, 0.2, 0.39, 0.59] }; };
const shrWLen = v => lerp(0.95, 1, smooth(clamp(v / 0.2, 0, 1))) * (1 - 0.42 * Math.pow(v, 1.5));
function shrRay(S, o) { return (r, v) => { const a = (lerp(o.a0, o.a1, v) + o.bend * Math.pow(r / o.R, o.p)) * D2R; return { x: S.x + Math.cos(a) * r, y: S.y + Math.sin(a) * r }; }; }
function shrWing(S, R, o, t, ox = 0, oy = 0) {
  const Rm = o.R * 1.06, [x0, y0, x1, y1] = prBox(S.x - Rm, S.y - Rm, S.x + Rm, S.y + Rm), SW = PR.SW, span = o.a1 - o.a0, s = Math.sign(span), nl = [], n2 = []; for (let n = 0; n < o.N; n++) nl.push(shrWLen((n + 0.5) / o.N) * o.R * (0.97 + 0.06 * hash2(n, 3, o.sky)) * (o.lo ? 1 - smooth(clamp((o.lo - shrLoseAt(n)) * 9, 0, 1)) : 1)); for (let n = 0; n < 15; n++) n2.push(o.R * (0.33 + 0.05 * hash2(n, 1, 4)));
  prPart(); prNoRim(); const id = PR.cur;
  // (the night in it is the dear part to draw: kept until something about it changes, for him and for whoever is drawn from his poses)
  const q8 = v => Math.round(v * 40), key = [q8(o.a0 / 20), q8(o.a1 / 20), q8(o.bend / 20), q8(o.R / 20), q8(o.lo * 2), Math.round(S.x + PR.ox), Math.round(S.y + PR.oy), Math.round(ox), Math.round(oy), Math.floor(t * 8)].join(), KP = shrWing.K || (shrWing.K = []); let kp = KP.find(k => k.key === key);
  if (kp) { const C = kp.c, N = C.length; for (let i = 0; i < N; i += 3) { const x = C[i] - PR.ox, y = C[i + 1] - PR.oy; if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) continue; const j = y * SW + x; PR.col[j] = C[i + 2]; PR.id[j] = id; } }
  // (2026-12-30: each row only as far as the wing reaches, its grain asked for once a cell, and the plain sums before the dear ones)
  const col = PR.col, pid = PR.id, OX = PR.ox, OY = PR.oy; let g8 = NaN, g4 = NaN, h8 = 0, h4 = 0;
  if (!kp) for (let y = y0; y <= y1; y++) { const dy = y + 0.5 + OY - S.y, half = Math.sqrt(Math.max(0, Rm * Rm - dy * dy)) + 1, xa = Math.max(x0, Math.floor(S.x - half - OX - 0.5)), xb = Math.min(x1, Math.ceil(S.x + half - OX)), Y = y + OY + oy, Y3 = Y >> 3, Y2 = Y >> 2; g8 = NaN; g4 = NaN; for (let x = xa; x <= xb; x++) {
    const dx = x + 0.5 + OX - S.x, r2 = dx * dx + dy * dy; if (r2 > Rm * Rm || r2 < 4) continue; const r = Math.sqrt(r2), b = r / o.R;
    let th = Math.atan2(dy, dx) / D2R - o.bend * b * Math.sqrt(b); while ((th - o.a0) * s < -180) th += 360 * s; while ((th - o.a0) * s > 270) th -= 360 * s;
    const v = (th - o.a0) / span; if (v < 0 || v > 1) continue; const f = v * o.N, n = Math.min(o.N - 1, Math.floor(f)), u = f - n, e = u < 0.3 ? (0.3 - u) / 0.3 * 0.55 : (u - 0.3) / 0.7, L = nl[n]; if (r > L) continue; const rest = L * (1 - o.point * Math.pow(clamp(e, 0, 1), 1.5)) - r; if (rest < 0) continue;
    const k = r / L; if (k > 0.55 && u > 1.03 - (k - 0.55) * 0.72 && n < o.N - 1) continue;          // (the feathers part toward their tips)
    const X = x + OX - ox, X3 = X >> 3, X2 = X >> 2; if (X3 !== g8) { g8 = X3; h8 = hash2(X3, Y3, 5) * 0.38; } if (X2 !== g4) { g4 = X2; h4 = hash2(X2, Y2, 9) * 0.24; } const bd = Math.sin((X * 0.62 + Y * 0.9) * 0.052 + o.sky + t * 0.25) * 0.5 + 0.5, q = 0.5 + 2.5 * Math.pow(bd, 1.6) + h8 + h4 + 1.5 * Math.pow(k, 5) + ((x + y) % 2 ? 0.26 : -0.26);
    let c = SHR_SKY[clamp(Math.floor(q), 0, 5)]; if (k > 0.2 && u > 0.9 - 0.04 * k) c = SHR_SKY[0]; else if (k > 0.34 && u < 0.09 && r > 12) c = SHR_SKY[clamp(Math.floor(q) + 2, 0, 5)];
    // the short feathers near the shoulder: a second row, its ends edged in violet
    const f2 = (n + u) * 0.8 + 0.3, u2 = f2 - Math.floor(f2), rr = n2[Math.floor(f2)] * (1 - 0.18 * Math.pow(Math.abs(u2 - 0.5) * 2, 2)); if (o.lo && r > L - 2) continue; if (r < rr) { c = SHR_SKY[clamp(Math.floor(q * 0.55) + 1, 0, 4)]; if (r > rr - 1.3) c = SHR_SKY[5]; else if (u2 > 0.9) c = SHR_SKY[0]; } else if (r < rr + 1.6) c = SHR_SKY[0];
    // dawn along the tips
    if (rest < 1.1) c = u > 0.08 && u < 0.6 ? SHG.w : SHG.r; else if (rest < 2.2) c = u < 0.66 ? SHG.r : SHG.d; else if (rest < 5 && (x + y) % 2 && u < 0.7) c = SHG.d;
    const j = y * SW + x; col[j] = c; pid[j] = id;
  } }
  // the stars, held in place by the stage
  const X0 = PR.ox + x0 - ox, Y0 = PR.oy + y0 + oy, tw = Math.floor(t * 5);
  if (!kp) for (let Y = Math.floor(Y0 / 6); Y <= (Y0 + y1 - y0) / 6; Y++) for (let X = Math.floor(X0 / 6); X <= (X0 + x1 - x0) / 6; X++) {
    const h = hash2(X, Y, o.sky + 20); if (h > 0.46) continue; const px = X * 6 + 1 + Math.floor(hash2(X, Y, 21) * 5) + ox - PR.ox, py = Y * 6 + 1 + Math.floor(hash2(X, Y, 22) * 5) - oy - PR.oy, at = (dx, dy, c) => { const a = px + dx, b = py + dy; if (a < 0 || b < 0 || a >= PR.w || b >= PR.h) return; const i = b * SW + a; if (PR.id[i] === id) PR.col[i] = c; };
    if (h < 0.035) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) at(a, b, SHG.r); if (hash2(X, tw, Y) < 0.6) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) at(a, b, SHG.d); } at(0, 0, h < 0.18 ? SHG.w : h < 0.32 ? SHG.c : SHR_MOTE);
  }
  // the steel: each piece laid along its feather, a thread of light from his shoulder to it and on to the feather's end
  if (!kp) { const C = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const j = y * SW + x; if (PR.id[j] === id) C.push(x + PR.ox, y + PR.oy, PR.col[j]); } KP.push({ key, c: C }); if (KP.length > 4) KP.shift(); }
  const ray = shrRay(S, o);
  o.bones.forEach(v => {
    const l = shrWLen(v) * o.R, r0 = 10, B = Math.min(50, l * 0.6), W = 4, at = (k, w = 0) => { const a = ray(r0 + k, v), b = ray(r0 + k + 1, v), q = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: a.x + (b.y - a.y) / q * w * s, y: a.y - (b.x - a.x) / q * w * s }; };
    prPart(); prNoRim(); let a = ray(3, v); for (let r = 5; r < l - 3; r += 2) { const b = ray(r, v); prLine(a, b, r < r0 + 3 ? SHG.w : r < r0 + B + 8 ? SHG.c : SHG.r); a = b; }
    prPart(); prPoly([at(B * 0.16), at(0, -W * 0.95), at(B * 0.3, -W * 1.1), at(B * 0.68, -W * 0.86), at(B, 0), at(B * 0.72, W * 0.6), at(B * 0.3, W * 0.8), at(0, W * 0.75)], R.steel, 0.2); prLine(at(B * 0.06, -W * 0.9), at(B * 0.66, -W * 0.8), R.steel.h, true); prLine(at(B * 0.66, -W * 0.8), at(B * 0.96), SHG.w, true); prLine(at(B * 0.22), at(B * 0.84), R.steel.d, true); prDot(at(B * 0.12), SHG.w);
  });
}
function shrRootL(S, r, t) {          // where it grows from: light breaking out of the shoulder
  r *= 1 + 0.12 * Math.sin(t * 5); prPart(); prNoRim(); prEll(S, r * 0.7, r * 0.9, { d: SHG.r, m: SHG.c, l: SHG.w, h: SHG.w, sep: SHG.d }); for (const [a, l] of [[-90, 3.4], [90, 3.4], [0, 2.2], [180, 2.2]]) { const q = castAt(S, a); for (let k = 1; k < r * l; k++) prDot(q(k), k < r * l * 0.4 ? SHG.w : k < r * l * 0.75 ? SHG.c : SHG.r); }
}

// ---------------------------------------------------------------- cloth and hair: the drawn shape, pushed about by the chains
const SHR_REST = {};
function shrCloth(p, G) {
  const c = p.cl * 5, f = clamp((p.jy || 0) / 40, 0, 1), w = 4 + Math.min(10, Math.abs(p.cl)) * 0.6;
  return {
    k0: { at: { x: G.x * 0.4 + 2, y: G.y - 18 }, dir: 92 + c * 0.8, n: 8, seg: 7.4, droop: 0.2, K: 14, Z: 0.34, wave: w * 0.7, wf: 1.9, front: 20 },
    k1: { at: { x: G.x * 0.4 - 6, y: G.y - 18 }, dir: 108 + c + f * 10, n: 8, seg: 7.4, droop: 0.16, K: 11, Z: 0.3, wave: w, wf: 1.6, front: 12 },
    k2: { at: { x: G.x * 0.4 - 12, y: G.y - 15 }, dir: 122 + c * 1.1 + f * 18, n: 8, seg: 7.4, droop: 0.1, K: 8.5, Z: 0.26, wave: w * 1.3, wf: 1.4, front: 4 },
    hr: { at: { x: G.nape.x, y: G.nape.y }, dir: 112 + c + f * 22, n: 8, seg: 5.6, droop: 0.3, K: 13, Z: 0.26, wave: w * 1.2, wf: 1.7, front: 10 },
  };
}
// how far a chain has been pushed from where it would hang, k of the way down it
function shrSway(C, name, k, sg) { const R = SHR_REST[name], P = C && C[name]; if (!P) return { x: 0, y: 0 }; const z = clamp(k, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(z)), u = z - i, a = P[i], b = P[i + 1], c = R[i], d = R[i + 1]; const L = (name === 'hr' ? 13 : 24) * k + 1; let y = lerp(a.y, b.y, u) - P[0].y - (lerp(c.y, d.y, u) - R[0].y); if (y < 0) y = -L * (1 - Math.exp(y / L)); return { x: sg * (lerp(a.x, b.x, u) - P[0].x - (lerp(c.x, d.x, u) - R[0].x)), y }; }          // (it lifts as he comes down, but never stands on end)
function shrLock(P, w, R, seed = 1) {
  const n = P.length; prPart(); prChain(P, P.map((q, i) => Math.max(0.5, w * Math.pow(1 - i / (n - 0.5), 0.7) * (i < 2 ? 0.85 + i * 0.1 : 1))), R, 0.8);
  for (let i = 0; i < n - 1; i++) { const k = i / (n - 1), d = Math.atan2(P[i + 1].y - P[i].y, P[i + 1].x - P[i].x), nx = -Math.sin(d), ny = Math.cos(d), h = w * (1 - k) * 0.45; if ((i + seed) % 5 < 3) prLine({ x: P[i].x - nx * h, y: P[i].y - ny * h }, { x: P[i + 1].x - nx * h, y: P[i + 1].y - ny * h }, (i + seed) % 5 === 1 ? R.h : R.l, true); prLine({ x: P[i].x + nx * h * 0.6, y: P[i].y + ny * h * 0.6 }, { x: P[i + 1].x + nx * h * 0.6, y: P[i + 1].y + ny * h * 0.6 }, R.d, true); }
}
function shrLeg(L, W, B, R, fly) {
  prPart(); prCap(L.H, L.K, 3.1, 2.2, W); prPart(); prCap(L.K, L.F, 2.3, 1.4, B); prLine(shrOff(L.K, 1.3, 0), shrOff(L.F, 0.8, -2), B.h, true); prPart(); prPoly([shrOff(L.K, -2.2, 1.6), shrOff(L.K, 0.6, -3.6), shrOff(L.K, 3, 1)], R.steel, 0.5);
  const t = fly ? [1.6, 6.4] : [5.4, 1.2]; prPart(); prCap(shrOff(L.F, fly ? 0 : -1, 0.4), shrOff(L.F, t[0], t[1]), 1.5, 0.6, B); prDot(shrOff(L.F, t[0] - 1, t[1] - 0.8), R.steel.h);
}
function shrArm(s, e, h, r, W, F, H) { prPart(); prCap(s, e, r, r - 0.3, W); prPart(); prChain([e, shrMix(e, h, 0.35), h], [r - 0.2, r - 0.1, r - 0.8], F); prPart(); prEll(h, r * 0.8, r * 0.75, H); }
// the steel hand: plated from the elbow, long fingers ending in points, folding one at a time
function shrClaw(G, p, R) {
  const h = G.handL; shrArm(G.sL, G.elL, h, 2.3, R.coat, R.coat, R.steel);
  for (const [a, b, r] of [[0.1, 0.4, 2.9], [0.38, 0.66, 2.6], [0.62, 0.94, 2.3]]) { const A = shrMix(G.elL, h, a), B = shrMix(G.elL, h, b); prPart(); prCap(A, B, r, r * 0.85, R.steel); prLine(shrOff(A, 0, -r * 0.6), shrOff(B, 0, -r * 0.5), R.steel.h, true); }
  prPart(); prPoly([shrOff(G.elL, -2, -1.6), shrOff(G.elL, -6.4, -3.6), shrOff(G.elL, -1, 2)], R.steel, 0.5);
  const A = [[128, 6], [80, 9], [58, 10], [36, 10], [14, 8]]; A.forEach(([a, l], i) => { const k = clamp(p.fg - i, 0, 1), d = a + p.fa - 28, q = castAt(h, d), z = castAt(q(l * 0.5), d + 26 + 118 * k); prPart(); prNoRim(); prChain([q(0.6), q(l * 0.5), z(l * (0.6 - 0.14 * k))], [1.2, 1, 0.5], R.steel); prDot(q(l * 0.5), R.steel.h); if (k < 0.6) prDot(z(l * 0.6), SHG.c); });
}
function shrDraw(p, st, o = {}) {
  castRamps(SHK); const R = SHK.R, ch = SHK.ch, G = shrRig(p), x = G.x, y = G.y, f = clamp((p.jy || 0) / 24, 0, 1), fly = f > 0.4, C = o.cloth || null, sg = p.fl > 0.5 ? 1 : -1, hd = (a, b) => shrOnHead(G, p.tip, a, b); prBegin(-180, -205, 165, 34);
  if (C && !SHR_REST.k0) Object.assign(SHR_REST, clothRest(shrCloth(SHR_POSES.idle, shrRig(SHR_POSES.idle))));
  const sway = (a, c, w = 1) => { const k = clamp((c + 18) / 54, 0, 1), m = clamp(-a / 26, 0, 1), p0 = shrSway(C, 'k0', k, sg), p1 = shrSway(C, 'k1', k, sg), p2 = shrSway(C, 'k2', k, sg), u = m < 0.45 ? m / 0.45 : (m - 0.45) / 0.55, A = m < 0.45 ? p0 : p1, B = m < 0.45 ? p1 : p2; return { x: lerp(A.x, B.x, u) * w, y: lerp(A.y, B.y, u) * w }; };
  if (p.wg > 0.02) shrWing(G.root, R, shrWingO(p), p.T, p.sx || 0, p.sy || 0);
  const front = p.sf > 0.5; if (!front && p.ln > 0.5) shrSword(G, p, R);
  // the hair, six locks of it
  { const dir = lerp(112, 168, f), L0 = lerp(36, 40, f); for (let j = 5; j >= 0; j--) { const L = L0 * (1 - 0.13 * (j % 3) - 0.04 * j), m = 12, P = [{ x: G.nape.x - 0.8 * j, y: G.nape.y + 0.7 * j }]; for (let i = 1; i < m; i++) { const k = i / (m - 1), d0 = dir + (7 + f) * j, d = (d0 + (90 - d0) * 0.3 * k + 12 * Math.sin(1 + j * 0.7 + i * 0.9)) * D2R; P.push({ x: P[i - 1].x + Math.cos(d) * L / (m - 1), y: P[i - 1].y + Math.sin(d) * L / (m - 1) }); } shrLock(P.map((q, i) => { const s = shrSway(C, 'hr', i / (m - 1), sg); return shrOff(q, s.x * (1 - 0.06 * j), s.y); }), 2.9, R.hair, j); } }
  // the cloak's back half, long and in rags
  const lim = q => { const m = (p.jy || 0) - 1; if (q.y > m) q.y = m; return q; };
  { const P = [[-6, -20], [4, -20], [2, 8], [-2, 33], [-6, 27 + f * 4], [-9 - f * 3, 36], [-14 - f * 4, 28], [-20 - f * 6, 36 - f * 2], [-22 - f * 8, 25], [-30 - f * 12, 33 - f * 6], [-29 - f * 10, 22], [-38 - f * 16, 24 - f * 10], [-27 - f * 8, 9], [-15 - f * 4, -8]].map(([a, c]) => { const s = c < -10 ? { x: 0, y: 0 } : sway(a, c); return lim({ x: x * 0.4 + a + s.x, y: y + c + s.y }); });
    prPart(); prPoly(P.map((q, i) => shrOff(q, i > 2 ? -1.6 : 0, i > 2 ? 1.4 : 0)), R.wine, 0.4); prPart(); prPoly(P, R.cloakF, 0.75); prStrokes(R.cloakF, 2.15, { len: 17, wid: 1, seed: 4, clump: 0.16 }); }
  shrLeg(G.back, R.legF, R.boot, R, fly); shrLeg(G.front, R.leg, R.boot, R, fly);
  // the body under it: dark, belts crossed
  prPart(); prPoly([[-7, -19], [7.4, -19], [5.6, -8], [6, 1], [-6, 1], [-6, -9]].map(([a, b]) => ({ x: x * (b < -8 ? 0.9 : 0.5) + a, y: y + b })), R.coat, 0.9); for (const [a, b] of [[-9, -3], [-4, 0]]) { prPart(); prCap({ x: x * 0.5 - 5, y: y + a }, { x: x * 0.5 + 5.6, y: y + b }, 1, 1, R.grip); prDot({ x: x * 0.5 + 2, y: y + lerp(a, b, 0.66) }, R.steel.h); prDot({ x: x * 0.5 + 3, y: y + lerp(a, b, 0.7) }, SHG.c); }
  if (!front) shrClaw(G, p, R);
  // the front half, wrapped round him from the near shoulder across the chest; thrown back when he uses that arm
  { const u = clamp(p.out, 0, 1), P = [[-9, -18], [-5, -23], [6, -22.6], [9, -17], [7.6, -10], [3, -6], [5 - f * 3, 4], [2 - f * 6, 14], [4 - f * 8, 21], [-1 - f * 6, 18], [-4 - f * 8, 28], [-8 - f * 6, 20], [-13 - f * 9, 29 - f * 4], [-14 - f * 6, 17], [-19 - f * 10, 20 - f * 8], [-14 - f * 4, 2]].map(([a, c], i) => { const s = c < -8 ? { x: 0, y: 0 } : sway(a, c, 0.8), t = u * clamp((c + 14) / 18, 0, 1); return lim({ x: x * (c < 0 ? 0.9 : 0.4) + a - t * (i > 2 && i < 11 ? 8 : 3) + s.x, y: y + c - t * 2 + s.y }); });
    prPart(); prPoly(P, R.cloak, 0.9); prStrokes(R.cloak, (px, py) => (py < y - 12 ? 2.6 : 1.85), { len: 17, wid: 1, seed: 11, clump: 0.16 }); for (let i = 4; i < 8; i++) prLine(P[i], P[i + 1], R.wine.h, true); const m = (i, j, k) => shrMix(P[i], P[j], k); for (const [a, b] of [[m(0, 1, 0.8), m(12, 13, 0.6)], [m(1, 2, 0.4), m(10, 11, 0.5)], [m(1, 2, 0.8), m(6, 9, 0.5)]]) prLine(a, b, R.cloak.d, true); prLine(shrOff(P[0], 1, 1), shrOff(P[15], 1, 0), R.cloak.h, true); }
  if (front && p.sh > 0.5 && p.ln > 0.5) shrSword(G, p, R);
  if (p.out > 0.4) { shrArm(G.sR, G.elR, G.hand, 2.2, R.cloak, R.coat, R.coat); prPart(); prCap(shrMix(G.elR, G.hand, 0.5), shrMix(G.elR, G.hand, 0.75), 2, 1.8, R.grip); }
  prPart(); prArtRot(SHK.head, ch, G.headX, G.headY, shrTip(p.tip), G.headX + 8, G.headY + 16);
  // the collar: high, stiff, buckled shut across the nose, so only one eye is left
  prPart(); prPoly([hd(1.4, 10), hd(5, 11.6), hd(10, 11.4), hd(13, 9.6), hd(14, 16), hd(12, 21), hd(3, 21), hd(0.4, 16)], R.cloak, 0.8); for (const [a, b, c, d, t] of [[1.4, 10.4, 5, 11.8, 'h'], [5, 11.8, 10, 11.6, 'h'], [10, 11.6, 13, 10, 'h'], [10.6, 12, 9.6, 20.6, 'l'], [4, 13.4, 3.4, 20, 'd']]) prLine(hd(a, b), hd(c, d), R.cloak[t], true); prDot(hd(9.8, 20), SHG.c);
  const sh = k => { const s = shrSway(C, 'hr', k, sg); return { x: s.x * 0.5, y: s.y * 0.4 }; }, lk = (q, k) => { const s = sh(k); return shrOff(q, s.x, s.y); };
  shrLock([hd(8, 3), hd(11, 6), hd(10.6, 11), lk(hd(12, 17), 0.3)], 1.7, R.hair, 2); shrLock([hd(5, 5), hd(2.6, 9), lk(hd(3, 15), 0.2), lk(hd(1.4, 21), 0.45), lk(hd(2.2, 26), 0.7)], 1.8, R.hair, 4);
  if (front) { if (p.sh <= 0.5 && p.ln > 0.5) shrSword(G, p, R); shrClaw(G, p, R); }
  if (p.wg > 0.02) shrRootL(G.root, 1.4 + 1.8 * clamp(p.wg, 0, 1), p.T);
  if (p.dk > 0) prTint([5, 4, 12], clamp(p.dk, 0, 1));
  if (p.eye > 0.15) { prPart(); prNoRim(); prDot(G.eye, p.eye > 0.7 ? SHG.w : SHG.r); prDot(shrOff(G.eye, 1, 0), p.eye > 0.7 ? SHG.r : SHG.d); if (p.eye > 1.2) { prDot(shrOff(G.eye, -1, 0), SHG.c); prDot(shrOff(G.eye, 0, -1), SHG.r); prDot(shrOff(G.eye, 0, 1), SHG.d); } if (p.eye > 1.7) { prDot(shrOff(G.eye, 2, 0), SHG.r); prDot(shrOff(G.eye, -2, 0), SHG.r); } }
  sprKeep(st, true, o.tint, p.dk > 0.4 ? '#000000' : '#ffd6bc');
}

// ---------------------------------------------------------------- poses
const SHR_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 6, fb: -5, lean: 1, tip: 6, rHx: -5, rHy: -32, lHx: 15, lHy: -38, pa: 170, sh: 0, sf: 0, sp: 0, bd: 0, ln: 5, cl: 0, jy: 0, eye: 1, out: 0, fg: 0, fa: 28, wg: 0, wc: 0, wf: 0, dk: 0, hk: 0, in: 0, wn: 0, wlo: 0, el: 0, op: 0, pre: 0, T: 0, sx: 0, sy: 0 });
const SHR_POSES = (function () {
  const A = o => Object.assign({}, SHR_BASE, o), S = o => A(Object.assign({ adv: 1 }, o)), P = { idle: A({}) }; P.home = P.idle; P.guard = P.idle;
  // He does not walk. He comes over a pool of night, his feet still and his cloak a long way behind him: gathered; thrown forward, low, the
  // sword dragged after him; and then upright, all of it gone quiet, still coming
  const M = (a, b) => Object.assign({}, a, b), gl = { jy: 13, ff: 2, fb: -3, ffy: 0, fby: 3, drop: 0, lHx: 10, lHy: -31, fa: 52 };
  P.shGlC = A({ drop: 10, lean: 6, tip: 18, ff: 11, fb: -10, cl: -5, pa: 168, eye: 0 }); P.shGlS = S({ adv: 0.72, jy: 2, drop: 12, lean: 18, tip: -3, ff: 15, fb: -20, fby: 8, cl: 17, pa: 173, eye: 2, sp: 0.15 }); P.shGl = S(M(gl, { adv: 0.84, lean: 1, tip: 12, cl: -3, pa: 156, eye: 1.8, sp: 0.2 })); P.shGlN = S(M(gl, { adv: 0.97, jy: 15, lean: -1, tip: 15, cl: -5, pa: 152, eye: 1.8, sp: 0.3 }));
  // back home: one low push off the front foot, skimming the ground with his face to them, the cloak left behind; and a skid
  P.shHop0 = S({ drop: 13, lean: 13, tip: 2, ff: 15, fb: -14, cl: 2 }); P.shHopU = A({ adv: 0.3, jy: 13, drop: 5, lean: 13, tip: -2, ff: 18, fb: -3, ffy: 2, fby: 7, cl: -11, pa: 164 }); P.shHopL = A({ drop: 12, lean: 11, tip: 4, ff: 18, fb: -12, cl: -10, pa: 166 });
  // A CUT, three ways, each the same five drawings: gathered (the pieces shut into one blade), the top of it, the moment it is in them (what
  // is on the screen while the game holds its breath), all the way through, and spent (the pieces falling open again). shut: how far they nest
  const shut = -0.36, cut = { sf: 1, sp: shut, eye: 2 }, CUTS = {
    // down over the shoulder
    D: { G: { adv: 0.7, drop: 9, lean: -10, tip: -8, ff: 14, fb: -12, pa: -162, lHx: -10, lHy: -56, cl: -7 }, T: { adv: 0.92, drop: 4, lean: 3, tip: -4, ff: 17, fb: -15, pa: -94, lHx: 8, lHy: -77, cl: -3 }, K: { adv: 1, drop: 10, lean: 16, tip: 3, ff: 20, fb: -20, pa: 27, lHx: 28, lHy: -46, cl: 8 }, F: { adv: 1, drop: 15, lean: 21, tip: 12, ff: 22, fb: -21, pa: 70, lHx: 15, lHy: -25, cl: 15 }, E: { adv: 1, drop: 12, lean: 15, tip: 10, ff: 20, fb: -19, pa: 62, lHx: 17, lHy: -28, cl: 4, sp: 0.1, eye: 1.3 } },
    // round from behind his hip, and up
    U: { G: { adv: 0.7, drop: 14, lean: 13, tip: -2, ff: 15, fb: -15, pa: 172, lHx: -13, lHy: -33, cl: -6, el: 1 }, T: { adv: 0.93, drop: 13, lean: 12, tip: 0, ff: 17, fb: -17, pa: 98, lHx: 9, lHy: -33, cl: -2, el: 1 }, K: { adv: 1, drop: 11, lean: 13, tip: 0, ff: 20, fb: -20, pa: 12, lHx: 30, lHy: -35, cl: 8, el: 1 }, F: { adv: 1, drop: 5, lean: 2, tip: -12, ff: 19, fb: -16, pa: -62, lHx: 20, lHy: -68, cl: 14, el: 0 }, E: { adv: 1, drop: 6, lean: 2, tip: -6, ff: 18, fb: -15, pa: -54, lHx: 20, lHy: -62, cl: 4, sp: 0.1, eye: 1.3 } },
  };
  // (pre: the name before the letter; o: what is added to all of them)
  const cuts = (pre, way, o = {}, b = o) => { for (const k in CUTS[way]) { P[pre + k] = A(M(M(cut, CUTS[way][k]), o)); if (b !== o) P[pre + k + 'b'] = A(M(M(cut, CUTS[way][k]), b)); } };
  // Walks Past: walking, not looking. Then low, the blade behind him; and he is on the other side of them with it held out in front
  cuts('shPs', 'U'); Object.assign(P.shPsG, { adv: 1, bk: -0.06, drop: 15 }); Object.assign(P.shPsT, { adv: 1, bk: 0.14, lean: 17 }); Object.assign(P.shPsK, { adv: 1, bk: 0.34, lean: 18 });
  Object.assign(P.shPsF, { bk: 1, drop: 10, lean: 12, tip: 2, pa: -24, lHx: 29, lHy: -52, cl: 17, el: 0.4, ff: 20, fb: -19 }); Object.assign(P.shPsE, { bk: 1, drop: 9, lean: 10, tip: 3, pa: -20, lHx: 28, lHy: -50, cl: 3, sp: -0.2, el: 0, ff: 20, fb: -19, eye: 1 });
  // upright, the blade flicked round to hang behind him, open; and shut, a piece at a time, not turning round
  for (let i = 0; i <= 5; i++) P['shPs' + (i + 1) + 'k'] = S({ bk: 1, sp: [0.85, 0.62, 0.4, 0.2, 0.06, shut][i], pa: [170, 168, 167, 166, 165, 158][i], lHx: i === 5 ? 6 : 13, lHy: i === 5 ? -33 : -37, tip: i === 5 ? 19 : 6, eye: i === 5 ? 1.8 : 0.3, cl: i === 5 ? 10 : 1, drop: i === 5 ? 4 : 0, lean: i === 5 ? 4 : 1, ff: 8, fb: -7 });
  P.shPsJ = S({ bk: 1, drop: 10, lean: 6, tip: 10, eye: 0.8, cl: -1 }); P.shPsU = S({ bk: 0.5, jy: 64, drop: 2, lean: -4, tip: 14, ff: 9, fb: -5, ffy: 14, fby: 4, cl: -9, pa: 156, eye: 1 }); P.shPsV = A({ adv: 0.45, jy: 40, drop: 2, lean: -2, tip: 12, ff: 9, fb: -6, ffy: 12, fby: 3, cl: -9, pa: 158 });
  P.shWcJ = A(M(P.shPsJ, { adv: 0, bk: 0 })); P.shWcU = A(M(P.shPsU, { adv: 0, bk: 0 })); P.shWcV = A(M(P.shPsV, { adv: 0 }));          // (Which One goes home the same way, over them)
  // Long Reach: drawn back across him, flicked open; the hand stays out, empty; then shut, and down to his hip
  P.shRcW = A({ sf: 1, pa: -166, lHx: -12, lHy: -52, lean: -11, tip: -6, ff: 12, fb: -11, drop: 8, cl: -7, eye: 1.3, sp: shut }); P.shRcT = A({ sf: 1, pa: -100, lHx: 8, lHy: -76, lean: 2, tip: -3, ff: 17, fb: -13, drop: 5, cl: -3, eye: 1.8, sp: shut });
  P.shRc = A({ sf: 1, pa: -3, lHx: 33, lHy: -50, lean: 17, tip: 2, ff: 21, fb: -19, drop: 11, cl: 12, eye: 2, sp: 0.2 }); P.shRcO = A(M(P.shRc, { ln: 0, fa: 6, sp: 0, cl: 5 }));
  // (it has caught: he leans out after it, and then his whole body goes the other way)
  P.shRcS = A(M(P.shRcO, { fg: 5, lean: 20, drop: 14, tip: -4, lHx: 35, lHy: -47, cl: 2, ff: 23 })); P.shRcP = A({ sf: 1, ln: 0, fg: 5, fa: 10, lHx: -9, lHy: -40, lean: -13, tip: 8, ff: 15, fb: -15, drop: 12, cl: -13, eye: 2 }); P.shRcE = A({ sf: 1, ln: 5, pa: 172, lHx: -8, lHy: -38, lean: -12, tip: 8, ff: 14, fb: -14, drop: 11, cl: -9, sp: shut });
  // Close the Hand: the sword stood upright before him, let go of; the palm turned up; the fingers
  P.shHdW = A({ sf: 1, pa: -90, lHx: 17, lHy: -50, tip: 4, cl: 1, eye: 1.2 }); P.shHdO = A({ sf: 1, ln: 0, lHx: 22, lHy: -55, fa: -50, tip: 0, cl: 5, eye: 1.5, ff: 8, fb: -6 });
  for (let i = 1; i <= 5; i++) P['shHd' + i] = A({ sf: 1, ln: 0, lHx: i === 5 ? 19 : 22, lHy: i === 5 ? -49 : -55 - i * 0.5, fa: -50 + i * 2, fg: i, tip: i === 5 ? 9 : 0, lean: i === 5 ? 4 : 1, cl: i === 5 ? 7 : 2 + (i % 2) * 2, eye: i === 5 ? 2 : 1.5, ff: 8, fb: -6, drop: i === 5 ? 3 : 0 });
  P.shHdB = A({ sf: 1, ln: 0, lHx: 20, lHy: -44, fa: 10, fg: 0, tip: 4, cl: -3 }); P.shHdG = A({ sf: 1, ln: 5, pa: -60, lHx: 18, lHy: -44, fg: 1, tip: 5, cl: -2 });
  // Which One: the cloak shut round him, and then three of them walking
  P.shWcS = A({ tip: 18, lean: 2, drop: 3, eye: 0, cl: -2 }); P.shWcO = A({ tip: 8, lean: 1, cl: 5, eye: 1.8 }); P.shWcR = A({ jy: 2, drop: 12, lean: 18, tip: -3, ff: 15, fb: -20, fby: 8, cl: 17, pa: 173, eye: 0, sp: 0.15 }); P.shWcI = A(M(gl, { lean: 0, tip: 14, cl: -3, pa: 156, eye: 0 }));
  // (two ways of it: from over the shoulder, and from behind the hip. I, the gathering, is held with the eye dark; G, it is lit)
  cuts('shWc', 'D'); cuts('shWu', 'U'); Object.assign(P.shWuF, { drop: 10, lean: 12, tip: 2, pa: -24, lHx: 29, lHy: -52, cl: 17, el: 0.4, ff: 20, fb: -19 }); Object.assign(P.shWuE, { drop: 9, lean: 10, tip: 3, pa: -20, lHx: 28, lHy: -50, cl: 3, ff: 20, fb: -19 }); for (const w of ['c', 'u']) P['shW' + w + 'W'] = A(M(P['shW' + w + 'G'], { eye: 0 }));
  // Star in the Hand: the sword goes to the near hand, under the cloak; the steel one goes up, and then it is full
  const sr = { sh: 1, sf: 0, pa: 172, rHx: -4, rHy: -34 };
  P.shStU = A(M(sr, { lHx: 13, lHy: -80, fa: -118, tip: -14, lean: -2, cl: -1, eye: 1.4 })); P.shStC = A(M(sr, { lHx: 12, lHy: -78, fa: -116, fg: 1, tip: -10, lean: -2, drop: 4, cl: 7, eye: 1.8 })); P.shStL = A(M(sr, { lHx: -12, lHy: -28, fa: 70, lean: 12, tip: -4, drop: 13, ff: 15, fb: -16, cl: -3, eye: 2 }));
  P.shStR = S(M(sr, { adv: 0.86, lHx: -14, lHy: -27, fa: 96, lean: 17, tip: -8, drop: 13, ff: 18, fb: -24, fby: 9, cl: 14, eye: 2 })); P.shSt = S(M(sr, { lHx: 32, lHy: -40, fa: -10, lean: 15, tip: -2, drop: 13, ff: 20, fb: -20, cl: 8, eye: 2 })); P.shStP = S(M(sr, { bk: 0.16, lHx: 37, lHy: -44, fa: -14, lean: 22, tip: -4, drop: 14, ff: 24, fb: -24, cl: 18, eye: 2 })); P.shStH = S(M(sr, { bk: 0.16, lHx: 34, lHy: -46, fa: -8, fg: 1, lean: 18, tip: 2, drop: 13, ff: 23, fb: -22, cl: 5, eye: 1.6 })); P.shStD = S(M(sr, { bk: 0.12, lHx: 20, lHy: -32, fa: 40, fg: 4, lean: 8, tip: 12, drop: 8, ff: 18, fb: -16, cl: 1, eye: 1 }));
  // Between the Stars: gone into his own cloak
  P.shDkC = A({ tip: 18, lean: 3, drop: 5, cl: -5, eye: 0, dk: 0 }); P.shDkO = A({ tip: -2, lean: -2, cl: 9, eye: 0, dk: 1, hk: 2 }); const dk = { dk: 1, eye: 0 }; P.shDkA = A(M(dk, { adv: 0.5, jy: 2, drop: 9, lean: 15, tip: 0, ff: 14, fb: -16, fby: 7, cl: 13 })); cuts('shDkD', 'D', dk); cuts('shDkU', 'U', dk); for (const w of ['D', 'U']) { P['shDk' + w + 'T'].eye = P['shDk' + w + 'K'].eye = 2; P['shDk' + w + 'F'].eye = 1; P['shDk' + w + 'X'] = A(M(P['shDk' + w + 'G'], { adv: 0.8, eye: 2 })); } P.shDkH = A(M(dk, M(gl, { adv: 0.25, cl: -6, tip: 8 }))); P.shDkR = A({ dk: 0, eye: 1, cl: 6, tip: 10 });
  // The Answer: the head comes round, and one finger
  P.shAnL = A({ tip: -6, lean: 2, eye: 2.2, cl: 3 }); P.shAnW = A({ sf: 1, pa: -140, lHx: 2, lHy: -50, tip: -3, lean: -2, eye: 2.2, cl: 2 }); P.shAn = A({ sf: 1, pa: 2, lHx: 29, lHy: -52, tip: 0, lean: 5, ff: 11, fb: -9, drop: 2, eye: 2, cl: 6 }); P.shAnO = A(M(P.shAn, { ln: 4, fa: 0, cl: 1 }));
  // the change: the sword held up before him; nothing in his hand; each of the four as it goes in; low, and then open
  P.chUp = A({ sf: 1, pa: -90, lHx: 18, lHy: -52, tip: 2, eye: 1, cl: 1 }); P.chOff = A({ sf: 1, ln: 0, lHx: 18, lHy: -52, fg: 1, tip: 4, eye: 0.6 }); P.chStd = A({ ln: 0, tip: 12, eye: 1.6, cl: 2, lHx: 15, lHy: -36 }); P.chStd2 = A({ ln: 0, tip: 14, eye: 1.6, lean: 3, drop: 3, cl: -1 });
  P.chIn1 = A({ ln: 0, tip: 2, lean: 9, drop: 6, hk: 3, cl: 8, eye: 2, ff: 9, fb: -8 }); P.chIn2 = A({ ln: 0, tip: 22, lean: 7, drop: 8, hk: 1, cl: 6, eye: 2, ff: 9, fb: -8 }); P.chLow = A({ ln: 0, tip: 24, lean: 11, drop: 15, hk: 2, cl: -4, eye: 0, ff: 11, fb: -11, lHx: 18, lHy: -22 });
  P.chOp = A({ ln: 5, wg: 1, wf: 1, jy: 16, tip: -14, lean: -4, cl: 12, eye: 2.2, lHx: 20, lHy: -34, ff: 5, fb: -8, ffy: 6, fby: 2 }); P.chOpF = A(M(P.chOp, { wf: -0.5, jy: 24, cl: 6, tip: -8 })); P.chHold = A({ wg: 1, wf: 0.1, jy: 10, tip: 4, eye: 1.8, ff: 4, fb: -8, ffy: 5 });
  P.chIdle = A({ wg: 1, jy: 6, ffy: 5, ff: 5, fb: -8, tip: 9, pa: 170 });
  // Night Falls
  const up = { ff: 3, fb: -7, ffy: 6, fby: 2, eye: 1.5 }; P.ngC = A({ drop: 10, lean: 6, tip: 14, wf: 0.9, cl: -3, ff: 9, fb: -8 }); P.ngU = A(M(up, { jy: 104, wf: -1.1, tip: 12, lean: -2, cl: -9 })); P.ngB = A(M(up, { jy: 116, wf: 1.15, tip: 0, lean: -5, cl: -3, lHx: 8, lHy: -62, fa: -60 })); P.ngB2 = A(M(up, { jy: 124, wf: -1.1, tip: 8, lean: 4, cl: 7, lHx: 24, lHy: -60, fa: -50 }));
  P.ngP = A(M(up, { jy: 120, wf: 0.35, tip: 10, lHx: 20, lHy: -78, fa: -70, eye: 2 })); P.ngF = A(M(up, { jy: 117, wf: -0.3, tip: 14, lHx: 29, lHy: -40, fa: 44, lean: 4, cl: 4, eye: 2 })); P.ngR = A(M(up, { jy: 96, wf: 0.7, tip: 10 })); P.ngD = A({ drop: 9, lean: 4, tip: 12, wf: -0.7, ff: 9, fb: -8, cl: 2 });
  // Twice: the two cuts are plain, down and then up; it is what follows them that is not
  P.twS = A({ tip: 20, lean: 3, drop: 4, eye: 0, cl: -3, wf: -0.5 }); P.twO = A({ tip: -6, lean: -2, eye: 2.2, cl: 9, wf: 0.8, sf: 1, pa: -60, lHx: 20, lHy: -48 }); P.twG = A({ adv: 0.6, jy: 9, lean: 10, tip: 0, wf: 0.6, cl: 10, sf: 1, pa: -150, lHx: 0, lHy: -50, ff: 2, fb: -12, ffy: 5, fby: 6, eye: 2 });
  cuts('twD', 'D'); cuts('twU', 'U'); for (const w of ['D', 'U']) for (const [k, f] of [['G', 0.9], ['T', 0.5], ['K', -0.4], ['F', -0.9], ['E', -0.1]]) P['tw' + w + k].wf = f;
  // Low Pass: lying on the air, the sword behind him, then through them (b: going the other way)
  const lo = { lean: 19, tip: -18, ff: -12, fb: -22, ffy: 9, fby: 15, drop: 12, eye: 2.2, sf: 1, jy: 8 }, two = (n, o) => { P[n] = A(o); P[n + 'b'] = A(M(o, { fl: 0 })); };
  P.loC = A({ drop: 15, lean: 13, tip: 0, sf: 1, pa: 156, lHx: -6, lHy: -28, wf: 0.95, cl: -3, ff: 13, fb: -14, eye: 2 }); two('loA', M(lo, { pa: 174, lHx: -10, lHy: -38, wf: 0.4, cl: 14, el: 1, sp: shut })); two('loB', M(lo, { pa: 20, lHx: 30, lHy: -36, wf: -0.5, cl: 12, el: 1, sp: shut })); two('loE', M(lo, { jy: 30, lean: 10, tip: -8, pa: -58, lHx: 22, lHy: -62, wf: 0.6, cl: 9, sp: 0 }));
  P.loT = A({ fl: 0, jy: 60, lean: 6, tip: 6, wf: 0.9, cl: 4, ff: 2, fb: -8, ffy: 8, fby: 3, eye: 1.4 }); P.loH = A({ jy: 40, lean: -4, tip: 8, wf: -0.4, cl: -6, ff: 5, fb: -6, ffy: 8, fby: 3 });
  // The Last Star: up; lost in the dark; a hand out for what is left; back, both hands on it; and through
  P.lsC = A({ drop: 11, lean: 6, tip: 18, wf: 0.8, cl: -3, eye: 0 }); P.lsU = A(M(up, { jy: 70, wf: -0.9, tip: -18, lean: -4, cl: -8, lHx: 20, lHy: -78, fa: -90, eye: 2.2 })); P.lsN = A(M(up, { jy: 70, ln: 0, wc: 1, dk: 1, eye: 0, tip: -6, lHx: 18, lHy: -70, fa: -80 }));
  P.lsG = A(M(up, { jy: 40, ln: 0, wc: 1, dk: 0.4, sf: 1, lHx: 24, lHy: -54, fa: -20, tip: 6, eye: 1.4 })); P.lsR = A({ wc: 1, dk: 0.2, sf: 1, sh: 0, pa: 158, lHx: -7, lHy: -33, rHx: -11, rHy: -32, lean: 13, tip: 10, drop: 12, ff: 16, fb: -16, cl: -3, eye: 2 }); P.lsD = A({ wc: 1, dk: 0.2, sf: 1, pa: -28, lHx: 30, lHy: -58, lean: 10, tip: -2, drop: 9, ff: 20, fb: -17, cl: 14, eye: 2.2, sp: 0.4 }); P.lsS = A({ wc: 1, tip: 10, eye: 1, cl: 3 });
  // on his knees, the pieces going out one by one
  P.flJ = A({ lean: -7, tip: -12, drop: 4, ff: 10, fb: -9, cl: -8, eye: 2, sf: 1, pa: 20, lHx: 20, lHy: -42 }); P.flS = A({ lean: 6, tip: 16, drop: 12, ff: 12, fb: -12, cl: 5, eye: 1, sf: 1, pa: 70, lHx: 22, lHy: -30 }); P.flK = A({ lean: 8, tip: 20, drop: 19, ff: 13, fb: -15, cl: 1, eye: 0.8, sf: 1, pa: 84, lHx: 21, lHy: -24 }); P.flO = A(M(P.flK, { ln: 0, fa: 60, eye: 0.6 })); P.flU = A(M(P.flO, { tip: -14, lean: 4, eye: 1 })); P.flE = A(M(P.flO, { tip: 26, lean: 10, drop: 20, eye: 0, cl: -1 }));
  return P;
})();
// with the wing he does not stand on the ground unless he means to (a lunge, a crouch, the wing folded): how far off it he hangs
function shrHover(p, t) { const g = clamp(Math.max(p.adv * 1.4, (p.drop - 3) / 5, p.wc * 1.2), 0, 1), h = Math.max(0, (20 + 3 * Math.sin(t * 1.5)) * (1 - g) - (p.jy || 0)); if (h > 0) { const k = h / 20; p.ffy += 6 * k; p.fby += 2 * k; p.ff -= 2 * k; p.fb -= 3 * k; p.tip += 2 * k; } return h; }
// the far end of the blade comes after the hand: how far it is bent by the swing (degrees, at the last piece)
function shrLag(a, t, p) { if (!(p.sf > 0.5) || p.ln < 1 || a.id === 'shrWing') return 0; const q = poseAt(actionKeys(a), SHR_POSES, 'idle', View.dispTime(a, t) - 0.03); if (q.sf < 0.5) return 0; let d = p.pa - q.pa; d -= Math.round(d / 360) * 360; return clamp(-d * 0.45, -36, 36) * (1 - 0.6 * (p.el || 0)); }
ART.shroud = {
  rest: 'idle', mirror: true, poses: SHR_POSES, mass: 1.6, stepSfx: 'shrStep', noSwing: true, hz: 60, hitY: 34, hitX: 7, front: 8, tall: 78, wide: 60, face: { x: 2, y: -60 },
  shoulder: p => ({ x: p.lHx, y: p.lHy }), cloth: p => shrCloth(p, shrRig(p)),
  blurK(v, t) { const a = View.F && View.F.act; return a && a.actor === v.u && ['shrNight', 'shrTwice', 'shrLast', 'shrDark', 'shrWing'].includes(a.id) ? 1 - 0.85 * smooth(clamp((t - a.t0 - 0.4) / 0.5, 0, 1)) : 1; },          // (the sky is the point of these: no blur up there)
  hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 9, cl: p.cl - 5, pa: p.pa + 5 }),          // (a blow moves the cloak more than it moves him)
  draw: shrDraw,
  // Standing: the breath lifts his shoulders, the wind that nobody else feels has the cloak. Now and then one finger of the steel hand
  // folds and opens, and the sword under the cloak shifts a little, and its pieces part and shut
  idle(p, t, id, ctx) {
    const q = Math.floor(t * 12) / 12; p.hk += 0.7 * Math.sin(q * 1.15); p.drop += 0.5 + 0.5 * Math.sin(q * 1.15 + 0.6); p.tip += 1.6 * Math.sin(q * 0.5);
    const T = t % 9; p.cl += 1.6 * Math.sin(t * 0.7) + 2.6 * castBump(T, 5.4, 8.2, 1.2, 1.4); const b = castBump(T, 2, 3.6, 0.3, 0.4); p.fg += b * clamp((T - 2) / 0.3, 0, 1) * (1 + smooth(clamp((T - 2.4) / 0.5, 0, 1)) * 2); p.sp += 0.12 * castBump(T, 6, 7.4, 0.5, 0.18); p.pa += 2 * Math.sin(t * 0.8);
    if (ctx && ctx.aimed) { p.tip -= 5; p.eye = 1.4; p.cl += 2; p.lean += 1; }          // (he looks up at whoever is choosing)
  },
  state(v, p, t, a) {
    const u = v.u, me = a && a.actor === u; p.T = Math.floor(t * 12) / 12; if (me && a.id === 'shrLast') { const Q = shrLastAt(a, View.dispTime(a, t)); if (Q) { p.fl = Q.flip ? 1 : 0; if (Q.roll) { p.roll = Q.roll; p.piv = SHR_PIV; } } } if (me && a.id === 'shrWhich') p.fl = v.flip ? 1 : 0; v.shSx = (v.shSx || 0) + (v.shPx == null ? 0 : clamp((v.x - v.shPx) * (p.fl > 0.5 ? -1 : 1), -60, 60)); v.shPx = v.x; p.sx = v.shSx; p.sy = v.y - (p.jy || 0);          // (how far he has gone the way he faces: turning round does not throw the cloak)
    if (me) p.bd += shrLag(a, t, p);
    const turn = me && a.id === 'shrWing', dn = v.fallT != null && t >= v.fallT; p.wn = u.shrWing || (turn && t > a.t0 + 2.6) ? 1 : 0; if (me && a.id === 'shrLast' && t > a.t0 + 1.4 && !(a.shrE && t > a.shrE + 1.3)) p.wn = 0;
    if (u.shrWing && !dn) { const h = shrHover(p, t); if (h > 0) { p.jy += h; v.lift = (v.lift || 0) - Math.round(h); p.sy = v.y - p.jy; } if (!me) p.wf += 0.34 * Math.sin(t * 1.5 - 0.9); }
    if (u.shrWing) p.wg = dn && v.shrFl != null ? 1 - smooth(clamp((t - v.shrFl - SHR_LOSE * 0.75) / 0.6, 0, 1)) : clamp(1 - p.wc, 0, 1); if (dn && v.shrFl != null) p.wlo = clamp((t - v.shrFl) / SHR_LOSE, 0, 1);          // (wc: folded away; on his knees it comes apart, v.shrFl)
    if (me || dn || v.shrO == null || (View.F && View.F.arrive && t < (View.F.arrive[u.id] || 0) + ARRIVE.shroud.len)) { p.op = 0; p.pre = 0; } else {          // (the open pieces of it, shutting one at a time)
      const O = v.shrO, n = Math.abs(O.from - O.to); let q = O.from; for (let i = 0; i < n; i++) q += Math.sign(O.to - O.from) * smooth(clamp((t - O.t0 - i * O.gap) / O.dur, 0, 1)); p.op = q;
      const m = typeof Menu !== 'undefined' && Menu.mode && View.F && View.F.turn && View.F.turn.side === 'hero' ? Menu.previewMove() : null; p.pre = m ? Math.min(Math.round(q), shrPieces(m)) : 0; }
  },
  glowOf(v, t, out) { const p = v.p; if (!p || p.lHx == null) return; const G = shrRig(p), s = v.flip ? -1 : 1, al = v.alpha == null ? 1 : v.alpha, put = (q, r, a, c) => out.push({ x: v.x + s * q.x, y: v.y + (v.lift || 0) + q.y, r, col: c || [255, 190, 170], a: a * al }); if (p.eye > 0.3) put(G.eye, 9 + 5 * p.eye, 0.22 * Math.min(1.6, p.eye)); if (p.ln > 0.5 && p.sf > 0.5) put(G.pc[2], 34, 0.16); if (p.wg > 0.1) { put(G.root, 46, 0.3 * p.wg); put(shrOff(G.root, -50, -24), 70, 0.12 * p.wg, [150, 110, 220]); } },
};
smoothArt(ART.shroud, { lag: { cl: 0.14 }, hold: { tip: 0.6, lean: 0.3 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.shroud = { slant: 0.16, line: '#0b0714', drop: '#2a1030', fill: ['#fffaf0', '#ffe6cc', '#ffb9b0', '#e8708c', '#9c3a62'] };
