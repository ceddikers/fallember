'use strict';
// THE POSTMAN (elite, area 5 act 3, plan 77 item 22): his moves, his rule, his mind (data and engine only). Drawn in postman.js, effects in postman-fx.js. Names start with pst.
//
// He has rowed out here every day for nine years because there's post. There has always been post. He just couldn't find anybody.
//
// HIS RULE: SIGN HERE. Whatever else he does with his turn, he finishes with a letter, and you can see what sort it is while he's reading the address:
//  - a bill, a birthday card, a parcel, a sad one, or a chain letter;
//  - let it through and it's yours. It opens at the start of that fighter's next turn;
//  - block it clean and it goes straight back, and he has to open it. Dodge it clean and nobody gets it. So the one thing worth not blocking is a birthday card;
//  - in the light he can read two addresses at once.
//
//   pstParcel  Special Delivery     under-arm, two bounces, and it stops in front of you. There's something in it
//   pstBox     Letterbox            up and down the row like doors in a street (6, wild)
//   pstAny     Any Weather          head down, into a wind nobody else has got, and out again backwards (his one sweep)
//   pstDog     Beware of the Dog    there's no dog. Something bites you
//   pstStamp   Signature            he inks it first. Listen how many times
//   pstFin     NINE YEARS OF POST   (once, under 30%) all of it
const PST_LOW = 0.3, PST_K = ['Bill', 'Card', 'Parcel', 'Sad', 'Chain'], pstIs = u => !!u && u.kind === 'postman', pstLit = (F, u) => typeof bmLit === 'function' && bmLit(F, u);
const PST_BT = { pstParcel: [0.12, 0.52, 0.9], pstBox: [0, 1, 2, 3], pstAny: [[0.62, 0.86, 0.5], [0.9, 0.58, 0.9], [0.7, 0.7, 0.66]], pstDog: [0, 1, 2], pstStamp: [1, 2, 3], pstFin: [[0.1, 0, 0.16, 0.04], [0, 0.18, 0.06, 0.1], [0.16, 0.06, 0, 0.2]] }, PST_WAIT = [0.12, 0.46, 0.86];
// who the last letter's for: somebody without one. What it is: never the same sort twice running
function pstFor(F, n) { const H = F.living('hero').slice(), out = []; for (let i = H.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [H[i], H[j]] = [H[j], H[i]]; } H.sort((p, q) => !!p.pstL - !!q.pstL); for (let i = 0; i < Math.min(n, H.length); i++) out.push(H[i]); return out; }
function pstSort(F, u) { const m = u.mem, on = F.units.some(h => h.pstC), W = [1, 0.9, 1.1, 1, on ? 0 : 0.9].map((w, i) => (i === m.pstS ? 0 : w)); let r = F.rng() * W.reduce((s, w) => s + w, 0), k = 0; for (let i = 0; i < 5; i++) { r -= W[i]; if (r <= 0 && W[i]) { k = i; break; } } return (m.pstS = k); }
// the last thing he does: home (if he isn't), a hand in his pocket, "ah", and it's on its way. bow: how far round he goes to get home
function pstMail(F, a, K, P, fl, L, t, o = {}) {
  const u = a.actor, m = u.mem, n = pstLit(F, u) ? 2 : 1; let i = Math.floor(F.rng() * (m.pstW == null ? 3 : 2)); if (m.pstW != null && i >= m.pstW) i++; m.pstW = i; const w = PST_WAIT[i], at = P[P.length - 1], d = Math.abs(u.x - at[1]); let s = t + (o.rest ?? 0.34);
  if (d > 8) { const go = clamp(d / 260, 0.4, 1.15); P.push([s, at[1], at[2] || 0], [s + go, u.x, 0, 'walk', 0, 0, o.bow || 0]); fl.push([s, u.x > at[1] ? 0 : 1], [s + go, 1]); K.push([s + 0.12, 'wlk', 0.14], [s + go, 'wlk', 0]); s += go; }
  const out = []; pstFor(F, n).forEach((h, j) => { const k = pstSort(F, u), s1 = s + (j ? 0 : 0.5 + w), T = s1 + (j ? 0.62 : 0.46); if (!j) K.push([s + 0.16, 'mlP', 0.16], [s + 0.36, 'mlR', 0.16, 'out'], [s1, 'mlR2', 0.14 + w]); else K.push([s1 + 0.2, 'mlR', 0.14]); K.push([T - 0.36 + (j ? 0.06 : 0), 'mlB', 0.12, 'out'], [T - 0.25, 'mlB2', 0.1], [T - 0.2, 'mlC', 0.05, 'in'], [T - 0.02, 'mlC2', 0.14, 'out']); L.push(sfkB(a, T, h, { wt: 4, str: 0.16, ranged: true, pstD: PST_K[k] })); out.push({ h, k: PST_K[k], s: j ? s1 + 0.1 : s + 0.24, r: T - 0.2, T }); s = T; }); return out;
}
function pstParcelPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, PST_BT.pstParcel), th = 0.86, la = th + 0.72, T = la + 0.42 + w, P = [[0, u.x, 0], [th - 0.06, u.x, 0], [th + 0.1, u.x - 14, 0, 'out'], [T + 0.5, u.x - 14, 0], [T + 0.7, u.x, 0]], fl = [[0, 1]], K = [[0.22, 'pcA', 0.2], [0.44, 'pcB', 0.14, 'out'], [0.58, 'pcB2', 0.12], [th - 0.1, 'pcC', 0.16], [th, 'pcD', 0.07, 'in'], [th + 0.2, 'pcE', 0.16, 'out']];
  for (let t = la, i = 0; t < T - 0.1; t += 0.2) K.push([t + 0.2, i++ % 2 ? 'peA' : 'peB', 0.18]); K.push([T, 'peC', 0.08, 'in'], [T + 0.4, 'peC', 0]);
  const L = [sfkB(a, T, g, { wt: 11, str: 1.4, big: true, ranged: true, pstP: true })], mail = pstMail(F, a, K, P, fl, L, T + 0.44); sfkSet(F, a, K, L, { P, fl, box: { th, la, T, g }, mail, home: null }); stvStay(a);
}
// up to somebody's face and one through the flap; and next door; and back, because there was another one for the first
function pstBoxPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 6), j = jgBeat(F, a, PST_BT.pstBox), S = [[0, 1, 0, 0, 1], [1, 0, 0, 1, 0], [0, 0, 1, 1, 0], [1, 0, 1, 0, 0]][j], T = [1.02], P = [[0, u.x, 0], [0.4, u.x, 0], [0.92, W[0].x + 56, sfkGy(a, W[0], 1), 'lin', 0, 20]], fl = [[0, 1]], K = [[0.2, 'lbP', 0.18], [0.4, 'lbS', 0.12], [0.52, 'lbR', 0.1], [0.92, 'lbR', 0]];
  for (let i = 1; i < 6; i++) T.push(T[i - 1] + (W[i] === W[i - 1] ? (S[i - 1] ? 0.52 : 0.32) : S[i - 1] ? 0.72 : 0.48));
  T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g, 1), x = g.x + 42, m = i % 2 ? '2' : '1'; if (i && g !== W[i - 1]) P.push([T[i - 1] + 0.1, W[i - 1].x + 44, sfkGy(a, W[i - 1], 1)], [t - 0.12, g.x + 56, gy, null, 0, 11]); else if (i) P.push([t - 0.12, x + 11, gy, 'out']); K.push([t - 0.09, 'lb' + m + 'A', Math.min(0.12, i ? t - T[i - 1] - 0.12 : 0.12)], [t, 'lb' + m + 'B', 0.05, 'in'], [t + 0.09, 'lb' + m + 'C', 0.07, 'out']); P.push([t, x, gy, 'in']); });
  const L = T.map((t, i) => sfkB(a, t, W[i], { wt: i > 4 ? 6 : 4, str: i > 4 ? 0.52 : 0.3, big: i > 4, pstB: i })); K.push([T[5] + 0.3, 'lb2C', 0]); const mail = pstMail(F, a, K, P, fl, L, T[5]); sfkSet(F, a, K, L, { P, fl, slot: T, W, mail, home: null }); stvStay(a);
}
// down the row one at a time, leaning on it. Then it isn't there; then it's behind him
function pstAnyPlan(F, a) {
  const u = a.actor, H = sfkRow(F).H.slice().sort((p, q) => q.x - p.x), G = jgBeat(F, a, PST_BT.pstAny), T = [1.55], P = [[0, u.x, 0], [0.62, u.x, 0]], fl = [[0, 1]], K = [[0.2, 'awH', 0.18], [0.44, 'awH2', 0.14], [0.62, 'awA', 0.18]]; H.forEach((h, i) => { if (i) T.push(T[i - 1] + G[i - 1]); });
  H.forEach((h, i) => { const t = T[i], gy = sfkGy(a, h, 1), f = i ? T[i - 1] : 0.62; P.push([lerp(f, t, 0.55), lerp(i ? H[i - 1].x : u.x, h.x + 40, i ? 0.42 : 0.6), lerp(i ? sfkGy(a, H[i - 1], 1) : 0, gy, 0.6), 'lin'], [t, h.x + 20, gy, 'lin']); K.push([t - 0.12, 'awB', 0.14], [t, 'awC', 0.07, 'in'], [t + 0.16, 'awA', 0.14]); });
  const l = H[H.length - 1], e = T[T.length - 1], x1 = Math.max(46, l.x - 74), tS = e + 0.5, g = jgWho(F, a, 2)[1], tB = tS + 0.55 + (G[2] - 0.5), TB = tB + 0.34 + Math.abs(g.x - x1) / 900, gl = sfkGy(a, l, 1); P.push([tS, x1 + 14, gl, 'lin'], [tS + 0.3, x1 - 6, gl, 'out'], [tB, x1 - 6, gl], [TB, g.x - 12, sfkGy(a, g, 1), 'in', 16], [TB + 0.55, u.x, 0, 'out', 0, 34]); K.push([tS, 'awA', 0], [tS + 0.14, 'awF', 0.12, 'in'], [tS + 0.36, 'awG', 0.18, 'out'], [tB - 0.1, 'awG', 0], [tB + 0.08, 'awX', 0.12, 'in'], [TB, 'awX2', 0.1], [TB + 0.5, 'awX', 0.2], [TB + 0.6, 'awS', 0.08, 'in'], [TB + 0.86, 'awS', 0], [TB + 1.06, 'idle', 0.18]);
  const L = T.map((t, i) => sfkB(a, t, H[i], { wt: 7, str: 0.62, big: true, pstW: i })).concat([sfkB(a, TB, g, { wt: 11, str: 1.0, big: true, pstX: true })]), mail = pstMail(F, a, K, P, fl, L, TB + 0.76); sfkSet(F, a, K, L, { P, fl, gale: [0.44, tS, tB, TB + 0.5], T, H, x1, tB, TB, g, mail, home: null }); stvStay(a);
}
// w: 0 it comes straight, 1 it stops once, 2 it goes all the way round first
function pstDogPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, PST_BT.pstDog), gy = sfkGy(a, g, 1), t0 = 1.0, T = t0 + [0.95, 1.5, 2.0][w], tj = T - 0.32, P = [[0, u.x, 0], [0.16, u.x, 0], [0.86, g.x + 74, gy, 'walk'], [tj, g.x + 70, gy], [T + 0.14, g.x - 66, gy + 3, null, 0, 70]], fl = [[0, 1], [t0 + 0.12, 0], [tj - 0.06, 1]], K = [[0.16, 'wlk', 0.14], [0.86, 'wlk', 0], [0.98, 'dgH', 0.12]];
  K.push([t0 + 0.2, 'dgA', 0.12]); for (let t = t0 + 0.2, i = 0; t < tj - 0.12; t += 0.14) K.push([t + 0.14, i++ % 2 ? 'dgA' : 'dgB', 0.12]); K.push([tj, 'dgC', 0.1], [tj + 0.08, 'dgJ', 0.08, 'in'], [T, 'dgJ2', 0.16], [T + 0.16, 'dgL', 0.08, 'in'], [T + 0.62, 'dgL2', 0.2], [T + 0.96, 'dgT', 0.2]); fl.push([T + 0.2, 0]);
  const L = [sfkB(a, T, g, { wt: 11, str: 1.4, big: true, ranged: true, pstG: true })], mail = pstMail(F, a, K, P, fl, L, T + 0.7, { bow: 24 }); sfkSet(F, a, K, L, { P, fl, dog: { t0: t0 - 0.12, T, w, g }, mail, home: null }); stvStay(a);
}
function pstStampPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, PST_BT.pstStamp), gy = sfkGy(a, g, 1), K = [[0.24, 'sgA', 0.2], [0.46, 'sgB', 0.16, 'out']], ink = []; let t = 0.62; for (let i = 0; i < n; i++) { K.push([t, 'sgU', 0.12], [t + 0.12, 'sgD', 0.07, 'in'], [t + 0.22, 'sgD', 0]); ink.push(t + 0.12); t += 0.4 + (i === n - 2 ? 0.1 : 0); } const r = t - 0.1, T = r + 1.0;
  K.push([r + 0.1, 'sgR', 0.12], [r + 0.34, 'sgR', 0], [r + 0.46, 'sgJ', 0.1, 'in'], [T - 0.2, 'sgH', 0.24, 'out'], [T - 0.06, 'sgS', 0.12, 'in'], [T, 'sgS2', 0.05, 'in'], [T + 0.24, 'sgS2', 0], [T + 0.5, 'sgE', 0.2]);
  const P = [[0, u.x, 0], [r + 0.06, u.x, 0], [r + 0.36, Math.max(g.x + 104, u.x - 130), gy * 0.7, 'lin'], [T - 0.2, g.x + 44, gy, 'out', 112], [T, g.x + 34, gy, 'in', 0]], fl = [[0, 1]], L = [sfkB(a, T, g, { wt: 13, str: 1.55, big: true, pstS: true })], mail = pstMail(F, a, K, P, fl, L, T + 0.3); sfkSet(F, a, K, L, { P, fl, ink, seal: { T, g }, mail, home: null }); stvStay(a);
}
// NINE YEARS OF POST. S1 S2: he shakes the bag; R: something's coming; I: it's here; T: as he goes by; TP: the last thing in the pile
function pstFinPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = jgWho(F, a, 5), G = jgBeat(F, a, PST_BT.pstFin), I = 4.7 /* (2026-12-24, was 2.7: it comes up from one letter to all of them, and you can see it coming) */, T = [I + 0.78], P = [[0, u.x, 0], [I - 0.4, u.x, 0], [I, u.x - 6, 0, 'out', 40]], fl = [[0, 1]], D = [-1], roll = []; for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((q, j) => W.indexOf(q) !== j); if (i >= 0) W[i] = h; }
  const K = [[0.24, 'fnA', 0.22], [0.5, 'fnB', 0.16, 'out'], [0.66, 'fnC', 0.08, 'in'], [0.8, 'fnB', 0.1], [0.92, 'fnC', 0.08, 'in'], [1.1, 'fnL', 0.16], [1.5, 'fnL', 0], [1.62, 'fnB', 0.12], [1.72, 'fnC', 0.07, 'in'], [1.84, 'fnB', 0.1], [2.0, 'fnQ', 0.14], [2.44, 'fnQ', 0], [2.62, 'fnG', 0.16], [2.92, 'fnG', 0], [3.1, 'fnW', 0.14, 'out'], [3.36, 'fnW2', 0.14], [3.58, 'fnW', 0.13], [3.77, 'fnW2', 0.11], [3.94, 'fnW', 0.1], [4.08, 'fnQ2', 0.12, 'out'], [I - 0.34, 'fnQ2', 0], [I - 0.2, 'fnJ', 0.12, 'in'], [I, 'sfS', 0.16]];
  P.push([T[0] - 0.14, W[0].x + 74, sfkGy(a, W[0], 1), 'in', 34], [T[0], W[0].x + 16, sfkGy(a, W[0], 1), 'lin', 24]);
  for (let i = 1; i < 5; i++) { const p = W[i - 1], g = W[i], d = D[i - 1], on = (g.x - p.x) * d > 34, gy = sfkGy(a, g, 1); T.push(T[i - 1] + (on ? 0.5 : 0.98) + G[i - 1]); const t = T[i], s = T[i - 1]; if (on) { D.push(d); P.push([t - 0.16, g.x - d * 64, gy, 'lin', 34]); } else { D.push(-d); const X = d < 0 ? 26 : 604; P.push([lerp(s, t, 0.42), X, -26, 'out', 84], [lerp(s, t, 0.52), X, -26, null, 96], [t - 0.14, g.x + d * 74, gy, 'in', 34]); fl.push([lerp(s, t, 0.48), -d < 0 ? 1 : 0]); roll.push([lerp(s, t, 0.26), lerp(s, t, 0.72), d]); } P.push([t, g.x - D[i] * 16, gy, 'lin', 24]); }
  T.forEach((t, i) => { K.push([t - 0.12, 'sfA', 0.12], [t, 'sfB', 0.06, 'in'], [t + 0.1, 'sfC', 0.08, 'out']); if (i < 4 && T[i + 1] - t > 0.7) K.push([t + 0.34, 'sfS', 0.16]); });
  let z = T[4] + 0.1; const d = D[4]; if (d < 0) { P.push([z + 0.34, 26, -26, 'out', 84]); fl.push([z + 0.38, 0]); roll.push([z + 0.14, z + 0.62, -1]); z += 0.4; } P.push([z + 0.66, u.x - 4, 0, 'lin', 34], [z + 0.92, u.x, 0, 'out', 12]); fl.push([z + 0.8, 1]); K.push([z + 0.3, 'sfS', 0.16], [z + 0.8, 'sfS', 0], [z + 1.0, 'lsA', 0.18]); const L0 = z + 1.0, TP = L0 + 2.05 + 0.3 * F.rng(); K.push([L0 + 0.3, 'lsB', 0.2], [L0 + 0.62, 'lsA', 0.2], [L0 + 0.95, 'lsB', 0.2], [L0 + 1.1, 'lsB', 0], [L0 + 1.3, 'lsU', 0.16, 'out'], [TP - 0.56, 'lsU', 0], [TP - 0.44, 'lsD', 0.08, 'in'], [TP, 'lsD', 0]);
  const L = T.map((t, i) => sfkB(a, t, W[i], { wt: 7, str: 0.55, big: true, pstF: i, ranged: true })); for (const h of F.living('hero')) L.push(sfkB(a, TP, h, { wt: 15, str: 1.35, big: true, crash: true, ranged: true, pstQ: true }));
  P.push([TP, u.x, 0, null, 12]); const lift = (h, s, w) => { const k = smooth(clamp((s - I - (u.x - h.x) / 900) / 0.34, 0, 1)) * (1 - smooth(clamp((w - 1.5) / 0.9, 0, 1))); return { dx: 1.6 * k * Math.sin(s * 2.3 + h.x), up: 20 * k + 2.2 * k * Math.sin(s * 3.1 + h.x * 0.7), dy: 0, roll: 3 * k * Math.sin(s * 2.7 + h.x) }; };
  sfkSet(F, a, K, L, { P, fl, low: true, S1: 0.62, S2: 1.7, R: 1.92, I, T, D, W, roll, L0, TP, carry: lift, home: { at: 0.3, dur: 0.01 } }); stvStay(a);
}
const PST_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], PST_ROW = { spread: 'row', mix: true, wild: true }, pstBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, PST_B1[0], { at: 1 + i * 0.4 })), pstMv = (name, prep, n, more) => Object.assign({ name, who: 'postman', ranged: true, delay: 1, prep, lead: [], blows: pstBare(n), tail: [[0.14, 'mlC2', 0], [0.4, 'idle', 0.24]], end: 0.72, camTall: 128 }, more || {});
Object.assign(MOVES, {
  pstParcel: pstMv('Special Delivery', pstParcelPlan, 2, { mix: true, spread: 'row' }),
  pstBox: pstMv('Letterbox', pstBoxPlan, 7, Object.assign({ delay: 1.15 }, PST_ROW)),
  pstAny: pstMv('Any Weather', pstAnyPlan, 5, { delay: 1.2, spread: 'row', mix: true }),
  pstDog: pstMv('Beware of the Dog', pstDogPlan, 2, { mix: true, spread: 'row', camTall: 150 }),
  pstStamp: pstMv('Signature', pstStampPlan, 2, { delay: 1.1, mix: true, spread: 'row', camTall: 170 }),
  pstFin: Object.assign({ name: 'NINE YEARS OF POST', who: 'postman', ranged: true, noCounter: true, delay: 1.5, prep: pstFinPlan, lead: [], blows: pstBare(8), tail: [[0.4, 'lsD', 0], [0.7, 'lsU', 0.2], [1.1, 'sgn', 0.24], [2.3, 'sgn', 0], [2.6, 'idle', 0.26]], end: 2.7, camTall: 200, noHop: () => true }, PST_ROW),
});
KITS.postman = { name: 'The Night Postman', art: 'postman', elite: true, hp: 3300, stats: { str: 80, mag: 44, def: 24, res: 26, spd: 26, eva: 0 }, stagger: 64, weak: ['fire'], resist: ['wind'], pickY: 56, hvNo: true,
  moves: ['pstParcel', 'pstBox', 'pstAny', 'pstDog', 'pstStamp', 'pstFin'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * PST_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'pstFin'); } if (!u.mem.n) return sfkSay(u, ['pstParcel', 'pstBox', 'pstStamp'][Math.floor(F.rng() * 3)]);
    return sfkPick(F, u, [['pstParcel', 1], ['pstBox', 1.1], ['pstAny', F.living('hero').length > 1 && sfkAgo(u, 'pstAny') > 2 ? 1 : 0], ['pstDog', 1.1], ['pstStamp', 1]]);
  } };
// ---------------------------------------------------------------- the letters
const PST_FOCUS = 2, PST_GIFT = 5, PST_HIT = 0.09, PST_OWN = 0.045, PST_HEAL = 0.04;
// one of you opens it, at the start of your turn
function pstRead(F, u) {
  const k = u.pstL.k; u.pstL = null; let n = 0; const by = F.units.find(pstIs);
  if (k === 'Bill') { n = Math.min(u.focus, PST_FOCUS); u.focus -= n; } else if (k === 'Card') { n = Math.min(FOCUS_MAX - u.focus, PST_GIFT); fightGain(u, PST_GIFT); } else if (k === 'Parcel') { n = Math.min(u.hp - 1, Math.round(u.hpMax * PST_HIT)); if (n > 0) fightHurt(F, u, n); }
  else if (k === 'Sad') fightAfflict(F, u, 'weak', { n: 1, by }); else { fightAfflict(F, u, 'vuln', { n: 9, by }); u.pstC = !!(u.fx && u.fx.vuln); }
  fightEmit(F, 'pstOpen', { unit: u, k, n: Math.max(0, n) });
}
// he does
function pstHis(F, u, k, a) {
  if (u.down) return; let n = 0; if (k === 'Bill') a.pstLate = 0.4; else if (k === 'Card') { n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * PST_HEAL)); if (n > 0) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } } else if (k === 'Parcel') { n = Math.min(u.hp - 1, Math.round(u.hpMax * PST_OWN)); if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } } else fightAfflict(F, u, k === 'Sad' ? 'weak' : 'vuln', { n: 2 });
  fightEmit(F, 'pstOpen', { unit: u, k, n: Math.max(0, n) });
}
{
  const tf0 = turnFxTime; turnFxTime = function (type, d) { return type === 'pstOpen' && d.unit.side === 'hero' ? 1.5 : tf0.apply(this, arguments); };
  TURN_STEPS.push((F, u, S) => { if (!S.fr && !u.skip && u.side === 'hero' && u.pstL) pstRead(F, u); });
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const r = fr0.apply(this, arguments), u = a.actor; if (!pstIs(u) || !b.def || !b.grade || b.pstSeen) return r; b.pstSeen = true; const h = b.tgt || a.target, k = b.def.pstD;
    if (k) {
      if (b.grade === 'clean' && b.key !== 'dodge') { if (!u.down) { fightEmit(F, 'pstBack', { unit: u, by: h, k, at: b.L }); a.endT = Math.max(a.endT || 0, b.L + 2.0); se5Due(F, b.L + 0.9, () => pstHis(F, u, k, a)); } }
      else if (b.grade === 'clean') fightEmit(F, 'pstMiss', { unit: h, k, at: b.L }); else if (h && !h.down) { h.pstL = { k, t: F.t }; fightEmit(F, 'pstGot', { unit: h, k }); }
    } else if (h && h.pstC && b.dmg > 0 && !u.down) { h.pstC = false; if (h.fx && h.fx.vuln) delete h.fx.vuln; fightAfflict(F, u, 'vuln', { n: 2, by: h }); fightEmit(F, 'pstPass', { unit: u, by: h }); }
    return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = en0.apply(this, arguments); if (a && a.pstLate && !a.actor.down && a.actor.next > F.now) a.actor.next += (100 / a.actor.spd) * a.pstLate; return r; };
  sfkFights('postman', 'The Night Postman', { low: 0.29, x: 470 }); for (const k of ['postman', 'postmanAct', 'postmanLow', 'postmanOne']) if (FIGHTS[k]) FIGHTS[k].field = 'towerstair'; if (FIGHTS.postmanAct) FIGHTS.postmanLit = Object.assign({}, FIGHTS.postmanAct, { bmAt: 1 });
  SFK_STAT.push((F, u, add) => { if (u.pstL) add('pst' + u.pstL.k); if (u.pstC && !(u.fx && u.fx.vuln)) u.pstC = false; if (u.pstC) add('pstChain'); });
  sfkGloss([
    { id: 'pstBill', name: 'A Bill', icon: 'pstBill', short: 'Opens at the start of their next turn: 2 Focus lost.', full: 'The Night Postman ends each turn with a letter. If you don\'t block it clean, it opens at the start of that fighter\'s next turn. A bill costs 2 Focus. Block it clean and he has to pay it, and his next turn comes later.' },
    { id: 'pstCard', name: 'A Birthday Card', icon: 'pstCard', short: 'Opens at the start of their next turn: 5 Focus gained.', full: 'The Night Postman ends each turn with a letter. If you don\'t block it clean, it opens at the start of that fighter\'s next turn. A birthday card gives 5 Focus. Block it clean and he keeps it, and it heals him a little.' },
    { id: 'pstParcel', name: 'A Parcel', icon: 'pstParcel', short: 'Opens at the start of their next turn, and there is a boxing glove in it.', full: 'The Night Postman ends each turn with a letter. If you don\'t block it clean, it opens at the start of that fighter\'s next turn. A parcel takes 9% of their health. It can\'t knock them down. Block it clean and he is the one who opens it.' },
    { id: 'pstSad', name: 'A Sad Letter', icon: 'pstSad', short: 'Opens at the start of their next turn: Weak for that turn.', full: 'The Night Postman ends each turn with a letter. If you don\'t block it clean, it opens at the start of that fighter\'s next turn. This one was meant for somebody else, and it makes whoever reads it Weak for a turn. Block it clean and he reads it, and he is Weak for 2 turns.' },
    { id: 'pstChain', name: 'A Chain Letter', icon: 'pstChain', short: 'Whoever has it is Vulnerable. The next time he hits them, it goes to him.', full: 'The Night Postman ends each turn with a letter. If you don\'t block it clean, it opens at the start of that fighter\'s next turn. A chain letter makes them Vulnerable until the next time he hits them. Then it goes to him.' },
  ]);
}
