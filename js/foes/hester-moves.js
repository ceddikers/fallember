'use strict';
// HESTER, SIX O'CLOCK (area 6 act 1's boss, docs/plan/83, section 5; 2026-12-25): her moves, her rules, her mind (data and engine only). Drawn in hester.js, effects in hester-fx.js (first
// half) and hester2-fx.js. Everything of hers starts with hes.
//
// She got to the top, once, and looked over, and came back down. She's stood between the sea and the beach ever since, turning people round. No weapon: an open hand. What it touches, it puts down.
//
// RULE 1, SHE'S SEEN IT (F.hesL: the last HES_KEEP things anybody has done to her, 'who:move'). The same fighter doing the same thing to her again while it's still on that list: she's out of the
//   way before it starts (a quarter of the damage), and her next turn is now, and it's I Know, for whoever that was. At half she forgets all of it.
// RULE 2, THE LIGHT IT LEAVES. From half the white hand is out. It leaves a strip of morning where it's been, and when that shuts, it hits you again (def.hesLt).
//
// FIRST HALF
//   hesThere   There Now       a palm, flat on your chest                                          1 heavy (in the second half, and then the light)
//   hesSit     Sit Down        wrist, elbow, shoulder                                              3, one fighter (and then the light)
//   hesBack    Behind You      your own shadow gets up                                             2, wild, from behind
//   hesTurn    Turn Round      down the row with her back to you, and then somebody from behind    3
//   hesWay     This Way        she takes your wrist, and you go past her. Then a hand in the back   2, one fighter
//   hesKnow    I Know          only when you've done something twice                                1
//   hesOther   HER OTHER HAND  (half)
// SECOND HALF
//   hesSix     Six             the hand, and the light, three times                                6, wild
//   hesEyes    Don't Look      she puts a hand over your eyes                                      1 heavy, and the light
//   hesDay     Daylight        one line, right across                                              1, and then it shuts on everyone
//   hesSaw     WHAT SHE SAW    (once, at 15%) all the color goes, and it's only lines. Five, her whole hand, and then she turns the page (7)
const HES_HALF = 0.5, HES_LAST = 0.15, HES_KEEP = 5, HES_SEEN = 0.25, HES_AGAIN = 2, HES_COL = 0.4, hesIs = u => !!u && u.kind === 'hester', hesHer = F => F && F.units.find(hesIs);          // (HES_AGAIN: she hits back for a repeat only after two other turns of hers, or she'd never do anything else)
const HES_BT = {
  hesThere: [0, 0.42, 0.9], hesSit: [[0, 0.42, 0.86], [0, 0.8, 0.44], [0.26, 0.52, 0.5]], hesBack: [[0, 0.74], [0, 1.22], [0.34, 0.5]], hesTurn: [[0, 0.47, 1.16], [0, 0.84, 0.92], [0.24, 0.5, 1.4]], hesWay: [[0, 0.78], [0, 1.2], [0.3, 0.92]], hesKnow: [0, 0.36, 0.18],
  hesLt: [0.62, 0.94, 0.5], hesSix: [[0, 0.46, 0.8, 0.46, 1.1, 0.46], [0, 0.62, 0.52, 0.62, 0.52, 0.94], [0.3, 0.46, 0.5, 0.86, 0.5, 0.46]], hesEyes: [[0, 0.8], [0.7, 0.52], [0.36, 1.1]], hesDay: [[0, 1.0], [0, 1.44], [0.4, 0.7]], hesSaw: [[0.74, 1.2, 0.5, 1.34, 2.5], [1.22, 0.5, 1.1, 0.72, 2.85], [0.5, 1.3, 0.62, 1.16, 2.35]],
};
const HES_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], HES_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
const hesMv = (name, prep, more) => Object.assign({ name, who: 'hester', ranged: true, delay: 1, prep, lead: [], blows: HES_B1, tail: [], end: 1, camTall: 176 }, more || {}), hesRow = (name, prep, more) => Object.assign(hesMv(name, prep, more), HES_ROW), hesHome = o => Object.assign({ at: 0.5, dur: 0.8, hop: 4, back: true }, o || {});
const hesDef = (o, lt) => Object.assign({ wt: 9, str: 0.8, big: true }, o, lt ? { hesLt: true } : {}), hesTwo = F => !!F.hesHalf;
// how somebody goes who's been put down. They fold, and they slide, and they stop. dx: how far, up, L: how long
const hesGo = (h, b, q, dx, up, L) => { if (!b || !b.grade || rfeOut(b) || q <= 0 || q > L) return null; const c = b.grade === 'clean' ? 0.14 : 1, k = q / L; return { dx: -Math.min(dx, h.x - 24) * c * (k < 0.36 ? easeOut(k / 0.36) : 1 - smooth((k - 0.36) / 0.64)), up: up * c * Math.max(0, Math.sin(Math.PI * Math.min(1, k / 0.4))), roll: 0, piv: 20 }; };
const hesLate = (B, h, s, A, L) => { for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; if (b && b.tgt === h) { const q = s - (b.L - A.t0), o = L(b, i); const r = o && hesGo(h, b, q, o[0], o[1], o[2]); if (r) return r; } } return null; };

// THERE NOW. She walks up. She isn't in a hurry
function hesTherePlan(F, a) {
  const u = a.actor, g = sfkOne(a), two = hesTwo(F), w = jgBeat(F, a, HES_BT.hesThere), T = 1.76 + w, X = g.x + 31, gy = sfkGy(a, g, 1), p = two ? 'o' : 't', L = [sfkB(a, T, g, hesDef({ wt: two ? 11 : 14, str: two ? 1.2 : 1.65, hesK: 0 }))]; let lt = 0; if (two) { lt = T + HES_BT.hesLt[F.jgBeat != null ? F.jgBeat % 3 : Math.floor(F.rng() * 3)]; L.push(sfkB(a, lt, g, hesDef({ wt: 9, str: 0.72, hesK: 1 }, 1))); }
  sfkSet(F, a, [[0.16, 'wk', 0.2], [1.16, 'wk', 0], [1.38, p + 'hA', 0.22], [T - 0.3, p + 'hA', 0], [T - 0.1, p + 'hB', 0.18], [T - 0.05, p + 'hB', 0], [T, p + 'hC', 0.05, 'in'], [T + 0.3, p + 'hC', 0], ...(two ? [[T + 0.46, 'oT', 0.16], [lt - 0.1, 'oT', 0], [lt, 'oS', 0.08, 'in'], [lt + 0.16, 'oS', 0]] : [])], L,
    { P: [[0.16, u.x, 0], [1.26, X + 13, gy, 'walk'], [T - 0.28, X + 13, gy], [T - 0.08, X + 17, gy, 'out'], [T, X, gy, 'in'], [T + 0.3, X - 1, gy, 'out'], ...(two ? [[lt - 0.16, X + 22, gy, 'walk']] : [])], fl: [[0, 1]], kd: { m: 'there', T, lt, g, X, two }, home: hesHome({ at: two ? 0.5 : 0.8 }), carry: (h, s, z, A) => (h === g ? hesLate(A.blows, h, s, A, (b, i) => (two && !i ? [20, 4, 0.42] : [two ? 90 : 132, 12, 1.3])) : null) }); if (two) stvStay(a);
}
// SIT DOWN. T: wrist, elbow, shoulder. Each one takes somebody a bit further down
function hesSitPlan(F, a) {
  const u = a.actor, g = sfkOne(a), two = hesTwo(F), G = jgBeat(F, a, HES_BT.hesSit), T = [1.5 + G[0]]; T.push(T[0] + G[1], T[0] + G[1] + G[2]); const X = g.x + 28, gy = sfkGy(a, g, 1), L = T.map((t, i) => sfkB(a, t, g, hesDef({ wt: i === 2 ? 11 : 7, str: i === 2 ? 0.86 : 0.44, big: i === 2, hesK: i }))), lt = two ? T[2] + 0.72 : 0; if (two) L.push(sfkB(a, lt, g, hesDef({ wt: 9, str: 0.62, hesK: 3 }, 1)));
  sfkSet(F, a, [[0.16, 'wk', 0.2], [T[0] - 0.44, 'wk', 0], [T[0] - 0.24, 's1A', 0.18], [T[0] - 0.05, 's1A', 0], [T[0], 's1C', 0.05, 'in'], [T[0] + 0.12, 's1C', 0], [T[1] - 0.2, 's2A', 0.14], [T[1] - 0.05, 's2A', 0], [T[1], 's2C', 0.05, 'in'], [T[1] + 0.12, 's2C', 0], [T[2] - 0.24, 's3A', 0.14, 'out'], [T[2] - 0.05, 's3A', 0], [T[2], 's3C', 0.05, 'in'], [T[2] + 0.34, 's3C', 0], ...(two ? [[lt - 0.12, 'oT', 0.2], [lt, 'oS', 0.08, 'in'], [lt + 0.16, 'oS', 0]] : [])], L,
    { P: [[0.16, u.x, 0], [T[0] - 0.3, X + 7, gy, 'walk'], [T[0], X, gy, 'in'], [T[1] - 0.16, X + 5, gy, 'out'], [T[1], X + 1, gy, 'in'], [T[2] - 0.2, X + 4, gy, 'out'], [T[2], X, gy, 'in'], [T[2] + 0.34, X, gy], ...(two ? [[lt - 0.1, X + 20, gy, 'walk']] : [])], fl: [[0, 1]], kd: { m: 'sit', T, lt, g, X, two }, home: hesHome({ at: 0.56 }),
      carry: (h, s, z, A) => { if (h !== g) return null; const B = A.blows, out = i => !B[i] || !B[i].grade || rfeOut(B[i]) || B[i].grade === 'clean'; let dn = 0; if (s > T[0] && !out(0)) dn = 3 * Math.min(1, (s - T[0]) / 0.08); if (s > T[1] && !out(1)) dn = lerp(dn, 6, Math.min(1, (s - T[1]) / 0.08)); if (s > T[2] && !out(2)) dn = lerp(dn, 13, Math.min(1, (s - T[2]) / 0.07)); const e = T[2] + 0.62; if (s > e) dn *= 1 - smooth(clamp((s - e) / 0.3, 0, 1)); return dn > 0.2 && s < e + 0.3 ? { dx: 0, up: -dn, roll: 0, piv: 20 } : null; } }); stvStay(a);
}
// BEHIND YOU. dn: her hand's on the sand. It isn't her that hits you
function hesBackPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = jgWho(F, a, 2), G = jgBeat(F, a, HES_BT.hesBack), dn = 0.86, T = [1.86 + G[0]]; T.push(T[0] + G[1]); const X = Math.min(u.x - 10, R.x1 + 150);
  sfkSet(F, a, [[0.16, 'wk', 0.2], [0.5, 'wk', 0], [0.66, 'shU', 0.16], [dn - 0.06, 'shU', 0], [dn, 'shA', 0.08, 'in'], [T[0] - 0.22, 'shA', 0], [T[0] - 0.08, 'shB', 0.12], [T[0], 'shC', 0.07, 'in'], [T[0] + 0.16, 'shC', 0], [Math.max(T[0] + 0.2, T[1] - 0.26), 'shA', 0.12], [T[1] - 0.08, 'shB', 0.12], [T[1], 'shC', 0.07, 'in'], [T[1] + 0.24, 'shC', 0]], T.map((t, i) => sfkB(a, t, W[i], hesDef({ wt: 10, str: i ? 0.92 : 0.8, hesK: i, back: true }))),
    { P: [[0.16, u.x, 0], [0.62, X, 0, 'walk'], [T[1] + 0.3, X, 0]], fl: [[0, 1]], kd: { m: 'back', T, W, dn, X }, home: hesHome({ at: 0.5 }), carry: (h, s, z, A) => { for (let i = 1; i >= 0; i--) if (W[i] === h) { const b = A.blows[i], q = s - T[i], L = 0.7; if (!b || !b.grade || rfeOut(b) || q <= 0 || q > L) continue; const c = b.grade === 'clean' ? 0.14 : 1, k = q / L; return { dx: 44 * c * (k < 0.34 ? easeOut(k / 0.34) : 1 - smooth((k - 0.34) / 0.66)), up: 9 * c * Math.sin(Math.PI * Math.min(1, k / 0.4)), roll: 0, piv: 20 }; } return null; } }); stvStay(a);
}
// TURN ROUND. She goes by. e: the far end of the row
function hesTurnPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, HES_BT.hesTurn), H = R.H.slice().sort((p, q) => q.x - p.x), T = [1.42 + G[0]]; T.push(T[0] + G[1], T[0] + G[1] + G[2]); let W; if (H.length >= 3) { const o = Math.floor(F.rng() * 3), two = H.filter((_, i) => i !== o); W = [two[0], two[1]]; } else W = [H[0], H[H.length - 1]]; const last = H[Math.floor(F.rng() * H.length)]; W.push(last);
  const e = Math.max(26, R.x0 - 44), y = h => sfkGy(a, h, 1), X = last.x - 30, K = [[0.16, 'wk', 0.2], [T[0] - 0.5, 'wk', 0], [T[0] - 0.24, 'tuA', 0.22], [T[0] - 0.05, 'tuA', 0], [T[0], 'tuC', 0.05, 'in'], [T[0] + 0.12, 'tuC', 0], [Math.min(T[0] + 0.3, T[1] - 0.22), 'tuA', 0.12], [T[1] - 0.05, 'tuA', 0], [T[1], 'tuC', 0.05, 'in'], [T[1] + 0.14, 'tuC', 0], [T[1] + 0.34, 'wk', 0.16], [T[2] - 0.36, 'wk', 0], [T[2] - 0.12, 'thB', 0.2], [T[2] - 0.05, 'thB', 0], [T[2], 'thC', 0.05, 'in'], [T[2] + 0.24, 'thC', 0]];
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], hesDef({ wt: i === 2 ? 11 : 8, str: i === 2 ? 0.94 : 0.62, hesK: i, back: i === 2 }))),
    { P: [[0.16, u.x, 0], [T[0] - 0.12, W[0].x + 14, y(W[0]), 'walk'], [T[0], W[0].x - 14, y(W[0]), 'lin'], [T[1] - 0.12, W[1].x + 14, y(W[1]), 'lin'], [T[1], W[1].x - 14, y(W[1]), 'lin'], [T[1] + 0.4, e, y(last), 'out'], [T[2] - 0.24, X - 14, y(last), 'walk'], [T[2] - 0.08, X - 16, y(last), 'out'], [T[2], X, y(last), 'in'], [T[2] + 0.24, X + 1, y(last)]], fl: [[0, 1], [T[1] + 0.32, 0]], kd: { m: 'turn', T, W, e, X }, home: hesHome({ at: 0.46, dur: 0.9, hop: 34 }),
      carry: (h, s, z, A) => { for (let i = 2; i >= 0; i--) if (W[i] === h) { const b = A.blows[i], q = s - T[i], L = i === 2 ? 0.9 : 0.5; if (!b || !b.grade || rfeOut(b) || q <= 0 || q > L) continue; const c = b.grade === 'clean' ? 0.14 : 1, k = q / L, d = i === 2 ? 58 : -16; return { dx: d * c * (k < 0.34 ? easeOut(k / 0.34) : 1 - smooth((k - 0.34) / 0.66)), up: (i === 2 ? 10 : 5) * c * Math.sin(Math.PI * Math.min(1, k / 0.4)), roll: 0, piv: 20 }; } return null; } }); stvStay(a);
}
// THIS WAY. The first one's only your wrist. She goes round you, and lets you go on, and then there's her hand in your back
function hesWayPlan(F, a) {
  const u = a.actor, g = sfkOne(a), G = jgBeat(F, a, HES_BT.hesWay), T0 = 1.5 + G[0], T1 = T0 + G[1], X = g.x + 28, gy = sfkGy(a, g, 1), cl = A => A && A.blows[0] && (A.blows[0].grade === 'clean' || rfeOut(A.blows[0]));
  sfkSet(F, a, [[0.16, 'wk', 0.2], [T0 - 0.42, 'wk', 0], [T0 - 0.22, 's1A', 0.2], [T0 - 0.05, 's1A', 0], [T0, 'wyA', 0.05, 'in'], [T0 + 0.1, 'wyA', 0], [T0 + 0.4, 'wyB', 0.26, 'lin'], [T1 - 0.34, 'wyB', 0], [T1 - 0.12, 'thB', 0.2], [T1 - 0.05, 'thB', 0], [T1, 'thC', 0.05, 'in'], [T1 + 0.26, 'thC', 0]],
    [sfkB(a, T0, g, hesDef({ wt: 7, str: 0.5, big: false, hesK: 0 })), sfkB(a, T1, g, hesDef({ wt: 13, str: 1.24, hesK: 1, back: true }))],
    { P: [[0.16, u.x, 0], [T0 - 0.26, X + 7, gy, 'walk'], [T0, X, gy, 'in'], [T0 + 0.1, X, gy], [T0 + 0.3, g.x + 2, gy - 9, 'lin'], [T0 + 0.5, g.x - 30, gy - 2, 'out'], [T1 - 0.1, g.x - 36, gy, 'out'], [T1, g.x - 27, gy, 'in'], [T1 + 0.26, g.x - 25, gy]], fl: [[0, 1], [T0 + 0.32, 0]], kd: { m: 'way', T0, T1, g, X, D: 0 }, home: hesHome({ at: 0.6 }),
      carry: (h, s, z, A) => { if (h !== g || s <= T0) return null; const f = cl(A) ? 0.62 : 1; if (s < T1 + 0.005) { const e = s - T0, k = smooth(clamp((e - 0.02) / 0.24, 0, 1)) * (1 - smooth(clamp((s - T0 - 0.36) / Math.max(0.2, T1 - T0 - 0.5), 0, 1))); return { dx: 24 * f * k + (e > 0.3 ? 1.6 * Math.sin(e * 10) : 0), up: 7 * f * Math.sin(Math.PI * clamp(e / 0.3, 0, 1)), roll: 0, piv: 20 }; } const b = A.blows[1], q = s - T1, L = 1.1, c = b && b.grade === 'clean' ? 0.12 : 1; if (q > L) return null; const k = q / L; return { dx: 96 * c * (k < 0.3 ? easeOut(k / 0.3) : 1 - smooth((k - 0.3) / 0.7)), up: 12 * c * Math.sin(Math.PI * Math.min(1, k / 0.36)), roll: 0, piv: 20 }; } }); stvStay(a);
}
// I KNOW. at: she's where she's going already
function hesKnowPlan(F, a) {
  const u = a.actor, m = u.mem, k = m.hesAt && !m.hesAt.down && !m.hesAt.off ? m.hesAt : sfkOne(a), two = hesTwo(F), w = jgBeat(F, a, HES_BT.hesKnow), at = 0.42, T = 0.92 + w, X = k.x + 26, gy = sfkGy(a, k, 1), L = [sfkB(a, T, k, hesDef({ wt: 10, str: 0.95 }))]; m.hesAt = null;
  sfkSet(F, a, [[0.14, 'knS', 0.12], [0.26, 'knG', 0.1], [at, 'knA', 0.1], [T - 0.05, 'knA', 0], [T, 'knC', 0.05, 'in'], [T + 0.3, 'knC', 0]], L, { P: [[0.16, u.x, 0], [at, X + 2, gy, 'out'], [T - 0.02, X, gy, 'lin'], [T + 0.3, X, gy]], fl: [[0, 1]], kd: { m: 'know', T, at, g: k, X, two }, home: hesHome({ at: 0.5 }), carry: (h, s, z, A) => (h === k ? hesGo(h, A.blows[0], s - T, 46, 16, 0.9) : null) });
}
// HER OTHER HAND. out: it's out. day: and there's a line of morning where it went
const HES_TD = { say: 0.5, out: 1.9, day: 2.7, shut: 4.5, end: 5.3 };
function hesOtherPlan(F, a) { const u = a.actor; a.sf = { K: [], P: [[0.14, u.x, 0], [HES_TD.end, u.x, 0]], fl: [[0, 1]], kd: { m: 'other' }, home: null }; }
// ---------------------------------------------------------------- the second half
// SIX. Every other one is the light. A: which way the hand goes: 0 across, 1 up, 2 down
function hesSixPlan(F, a) {
  const u = a.actor, w = jgWho(F, a, 3), G = jgBeat(F, a, HES_BT.hesSix), T = [1.36 + G[0]]; for (let i = 1; i < 6; i++) T.push(T[i - 1] + G[i]); const W = [w[0], w[0], w[1], w[1], w[2], w[2]], K = [[0.14, 'wkO', 0.18], [T[0] - 0.4, 'wkO', 0]], P = [[0.14, u.x, 0]], y = h => sfkGy(a, h, 1);
  for (let j = 0; j < 3; j++) { const t = T[j * 2], e = T[j * 2 + 1], h = W[j * 2], X = h.x + 30, nx = T[j * 2 + 2]; K.push([t - 0.16, 'x' + j + 'A', 0.14], [t - 0.05, 'x' + j + 'A', 0], [t, 'x' + j + 'C', 0.05, 'in'], [t + 0.12, 'x' + j + 'C', 0], [Math.min(e, t + 0.34), 'oT', 0.16], [Math.max(e, t + 0.35), 'oT', 0]); if (nx) K.push([Math.max(e + 0.04, nx - 0.3), 'oT', 0]); P.push([t - 0.1, X + 10, y(h), j ? 'out' : 'walk'], [t, X, y(h), 'in'], [Math.min(e, t + 0.4), X + 7, y(h), 'out'], [e, X + 8, y(h)]); }
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], hesDef({ wt: i === 5 ? 10 : 7, str: i === 5 ? 0.62 : 0.42, big: i > 3, hesK: i }, i & 1))), { P, fl: [[0, 1]], kd: { m: 'six', T, W }, home: hesHome({ at: 0.5 }), carry: (h, s, z, A) => hesLate(A.blows, h, s, A, (b, i) => (i & 1 ? [30, 8, 0.6] : [10, 3, 0.34])) }); stvStay(a);
}
// DON'T LOOK. cov: her hand's over your eyes. It's kind of her
function hesEyesPlan(F, a) {
  const u = a.actor, g = sfkOne(a), G = jgBeat(F, a, HES_BT.hesEyes), cov = 1.34, T = 2.02 + G[0], lt = T + G[1], X = g.x - 17, gy = sfkGy(a, g, 1), y1 = g.y - 1.2 - u.y;
  sfkSet(F, a, [[0.14, 'wkO', 0.18], [cov - 0.36, 'wkO', 0], [cov, 'eyA', 0.3], [T - 0.14, 'eyA', 0], [T - 0.04, 'eyB', 0.1], [T, 'eyC', 0.05, 'in'], [T + 0.3, 'eyC', 0], [Math.max(T + 0.42, lt - 0.12), 'oT', 0.14], [lt, 'oS', 0.08, 'in'], [lt + 0.18, 'oS', 0]], [sfkB(a, T, g, hesDef({ wt: 14, str: 1.4, hesK: 0, back: true })), sfkB(a, lt, g, hesDef({ wt: 9, str: 0.8, hesK: 1 }, 1))],
    { P: [[0.14, u.x, 0], [cov - 0.5, g.x + 26, y1 - 8, 'walk'], [cov - 0.1, X, y1, 'walk'], [T, X, y1], [T + 0.3, X - 5, y1, 'out'], [lt, X - 12, y1, 'walk']], fl: [[0, 1], [cov - 0.34, 0]], kd: { m: 'eyes', T, lt, cov, g, X, gy }, home: hesHome({ at: 0.5, dur: 0.9, hop: 30 }), carry: (h, s, z, A) => (h === g ? hesLate(A.blows, h, s, A, (b, i) => (i ? [40, 12, 0.8] : [-14, 3, 0.4])) : null) }); stvStay(a);
}
// DAYLIGHT. T: it's somebody's turn to have it go through them. lt: and it shuts
function hesDayPlan(F, a) {
  const u = a.actor, R = sfkRow(F), g = sfkOne(a), G = jgBeat(F, a, HES_BT.hesDay), T = 1.7 + G[0], lt = T + G[1], X = Math.min(u.x - 20, R.x1 + 84), cy = R.cy - u.y;
  sfkSet(F, a, [[0.14, 'wkO', 0.18], [0.92, 'wkO', 0], [1.14, 'dyA', 0.2], [T - 0.26, 'dyA', 0], [T - 0.1, 'dyB', 0.14], [T - 0.04, 'dyB', 0], [T, 'dyC', 0.05, 'in'], [T + 0.3, 'dyC', 0], [lt - 0.16, 'oT', 0.24], [lt - 0.06, 'oT', 0], [lt, 'oS', 0.07, 'in'], [lt + 0.24, 'oS', 0]], [sfkB(a, T, g, hesDef({ wt: 10, str: 0.86, hesK: 0 }))].concat(rfeAll(F, a, lt, hesDef({ wt: 12, str: 1.06, hesK: 1, hesAll: true }, 1))),
    { P: [[0.14, u.x, 0], [1.1, X, cy, 'walk'], [T - 0.1, X + 7, cy, 'out'], [T, X - 9, cy, 'in'], [lt, X - 9, cy]], fl: [[0, 1]], kd: { m: 'day', T, lt, g, X, cy: R.cy, x0: R.x0, x1: R.x1 }, home: hesHome({ at: 0.6 }), carry: (h, s, z, A) => { const b = A.blows.filter(q => q.tgt === h); return hesGo(h, b.find(q => q.def.hesAll), s - lt, 54, 18, 0.9) || hesGo(h, b.find(q => !q.def.hesAll), s - T, 16, 5, 0.4); } }); stvStay(a);
}
// WHAT SHE SAW. up: her hand. turn: over. wh: it's all going. pp: it's paper. She goes down into it, and she's a line of ink, and the line runs round behind somebody and she comes up out of it with her
// hand already on its way (kd.ink: from, to, and between when and when). T: the five of those, first from one side and then from the other. all: the hand. pgT: she's got the corner of it, and she brings
// the whole page over with her. Under it it's the next morning. shut: and it isn't. Whoever blocks one of the five clean has their color back (a.hesCol): the hand goes round them, and the page hurts less
const HES_SW = { say: 0.5, up: 1.3, turn: 2.5, wh: 2.7, pp: 4.7, go: 5.0, k: 6.1, gap: 2.2, edge: 562, day: 1.7 };
function hesSawPlan(F, a) {
  const u = a.actor, q = HES_SW, R = sfkRow(F), G = jgBeat(F, a, HES_BT.hesSaw), w = foeWild([sfkOne(a)].concat(R.H.filter(h => h !== sfkOne(a))), 5, F.rng), T = [q.k]; for (let i = 0; i < 4; i++) T.push(T[i] + G[i]); const all = T[4] + q.gap, pgT = all + G[4], X1 = Math.min(u.x, R.x1 + 150), X2 = R.x1 + 88, DN = -98, y = h => sfkGy(a, h, 1), ink = [], fl = [[0, 1]];
  const K = [[0.3, 'idle', 0], [0.7, 'svA', 0.4], [q.up, 'svB', 0.4], [q.turn - 0.3, 'svB', 0], [q.turn, 'svC', 0.3], [q.go - 0.3, 'svC', 0], [q.go - 0.06, 'wkO', 0.2]], P = [[q.go, u.x, 0]]; a.hesCol = {}; let at = [u.x, 0], from = q.go;
  // down, along, and up again by the time e. m: how far round it goes
  const run = (to, e, up, m) => { const s1 = from + 0.11, e0 = Math.max(s1 + 0.05, e - 0.14); P.push([from, at[0], at[1], 'lin', 0], [s1, at[0], at[1], 'in', DN], [e0 - 0.001, at[0], at[1], 'lin', DN], [e0, to[0], to[1], 'lin', DN], [e, to[0], to[1], 'out', 0]); ink.push({ a: s1 - 0.03, b: e0, A: [at[0], u.y + at[1]], B: [to[0], u.y + to[1]], m, sd: ink.length }); K.push([from, up[0], 0], [e0 - 0.001, up[0], 0], [e0, up[1], 0]); at = to; };
  T.forEach((t, i) => { const h = w[i], j = i % 3, sd = i % 2 ? -1 : 1, X = h.x + 30 * sd, L = t - from; run([X + 5 * sd, y(h)], t - 0.06, [i ? 'x' + (i - 1) % 3 + 'C' : 'wkO', 'x' + j + 'A'], (i % 2 ? 1 : -1) * (L > 0.8 ? 66 : 30)); fl.push([t - 0.21, sd > 0 ? 1 : 0]); K.push([t - 0.05, 'x' + j + 'A', 0], [t, 'x' + j + 'C', 0.05, 'in']); P.push([t, X, y(h), 'in'], [t + 0.14, X + 2 * sd, y(h)]); at = [X + 2 * sd, y(h)]; from = t + 0.14; });
  from = T[4] + 0.34; run([X1, 0], all - 1.25, ['x1C', 'wkO'], 52); fl.push([all - 1.4, 1]); K.push([all - 1.2, 'wkO', 0], [all - 0.9, 'svB', 0.3], [all - 0.34, 'svB', 0], [all - 0.12, 'thB', 0.2], [all, 'ohC', 0.1, 'in']); P.push([all - 1.1, X1, 0], [all - 0.1, X1 + 5, 0, 'out'], [all, X1 - 12, 0, 'in']);
  at = [X1 - 12, 0]; from = all + 0.62; run([q.edge, 0], pgT - 1.2, ['ohC', 'wkO'], 58); K.push([pgT - 1.14, 'wkO', 0], [pgT - 0.96, 'svB', 0.18], [pgT - 0.86, 'x0A', 0.14], [pgT - 0.06, 'x0A', 0], [pgT, 'ohC', 0.06, 'in'], [pgT + 0.6, 'ohC', 0]); P.push([pgT - 0.8, q.edge + 6, 0, 'out'], [pgT - 0.2, X2, 0, 'in', 0, 46], [pgT - 0.05, X2 - 4, 0], [pgT, X2 - 24, 0, 'in'], [pgT + 0.6, X2 - 24, 0]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, w[i], hesDef({ wt: 8, str: 0.5, big: true, hesK: i, hesU: true, hesSd: i % 2 ? -1 : 1 }))).concat(rfeAll(F, a, all, hesDef({ wt: 16, str: 1.05, hesK: 5, hesHand: true })), rfeAll(F, a, pgT, hesDef({ wt: 18, str: 1.16, hesK: 6, hesHand: true, hesPage: true }))), { P, fl, kd: { m: 'saw', T, W: w, all, pgT, pg0: pgT - 1.12, shut: pgT + q.day, ink, X1, X2, x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, home: hesHome({ at: q.day + 0.75, dur: 0.8 }),
    carry: (h, s, z, A) => { const b = A.blows.find(e => e.tgt === h && e.def.hesHand && !e.def.hesPage), g = A.blows.find(e => e.tgt === h && e.def.hesPage), cl = A.hesCol && A.hesCol[h.id]; return hesGo(h, g, s - pgT, 104, 34, 1.5) || (s < pgT ? hesGo(h, b, s - all, cl ? 26 : 120, 16, 1.3) : null) || hesLate(A.blows, h, s, A, (e, i) => (e.def.hesHand ? null : [16 * (e.def.hesSd || 1), 5, 0.4])); } }); stvStay(a);
}
Object.assign(MOVES, {
  hesThere: hesMv('There Now', hesTherePlan, { delay: 1, tail: [[0.4, 'thC', 0], [0.7, 'thT', 0.26], [0.96, 'wk', 0.2], [1.5, 'wk', 0], [1.7, 'idle', 0.2]], end: 1.72 }),
  hesSit: hesMv('Sit Down', hesSitPlan, { delay: 1.05, tail: [[0.4, 's3C', 0], [0.66, 'thT', 0.24], [0.86, 'wk', 0.18], [1.3, 'wk', 0], [1.5, 'idle', 0.2]], end: 1.52 }),
  hesBack: hesRow('Behind You', hesBackPlan, { delay: 1.05, tail: [[0.3, 'shC', 0], [0.54, 'wk', 0.22], [1.2, 'wk', 0], [1.4, 'idle', 0.2]], end: 1.42 }),
  hesTurn: hesRow('Turn Round', hesTurnPlan, { delay: 1, tail: [[0.3, 'thC', 0], [0.46, 'hoA', 0.14], [0.6, 'hoB', 0.12, 'out'], [1.24, 'hoB', 0], [1.36, 'hoA', 0.1], [1.56, 'idle', 0.2]], end: 1.58 }),
  hesWay: hesMv('This Way', hesWayPlan, { delay: 1.05, tail: [[0.36, 'thC', 0], [0.6, 'wk', 0.22], [1.3, 'wk', 0], [1.5, 'idle', 0.2]], end: 1.52 }),
  hesKnow: hesMv('I Know', hesKnowPlan, { delay: 0.7, tail: [[0.4, 'knC', 0], [0.6, 'wk', 0.2], [1.2, 'wk', 0], [1.4, 'idle', 0.2]], end: 1.42 }),
  hesOther: { name: 'HER OTHER HAND', who: 'hester', ranged: true, bare: true, delay: 0.7, prep: hesOtherPlan, lead: [[0.4, 'idle', 0], [0.8, 'otA', 0.4], [HES_TD.out - 0.2, 'otA', 0], [HES_TD.out, 'otB', 0.2, 'in'], [HES_TD.day - 0.34, 'otB', 0], [HES_TD.day - 0.1, 'dyA', 0.22], [HES_TD.day, 'dyC', 0.07, 'in'], [HES_TD.day + 0.7, 'dyC', 0], [HES_TD.day + 1.1, 'oT', 0.34], [HES_TD.shut - 0.08, 'oT', 0], [HES_TD.shut, 'oS', 0.08, 'in'], [HES_TD.shut + 0.3, 'oS', 0], [HES_TD.end - 0.1, 'idO', 0.3]], blows: [], tail: [], end: HES_TD.end, camTall: 190 },
  hesSix: hesRow('Six', hesSixPlan, { delay: 0.95, tail: [[0.3, 'oT', 0], [0.5, 'wkO', 0.2], [1.2, 'wkO', 0], [1.4, 'idO', 0.2]], end: 1.42, camTall: 190 }),
  hesEyes: hesMv("Don't Look", hesEyesPlan, { delay: 1.1, tail: [[0.34, 'oS', 0], [0.48, 'hoA', 0.14], [0.62, 'hoB', 0.12, 'out'], [1.26, 'hoB', 0], [1.4, 'hoA', 0.1], [1.6, 'idO', 0.2]], end: 1.62 }),
  hesDay: hesRow('Daylight', hesDayPlan, { delay: 1.05, tail: [[0.4, 'oS', 0], [0.6, 'wkO', 0.2], [1.3, 'wkO', 0], [1.5, 'idO', 0.2]], end: 1.52, camTall: 190 }),
  hesSaw: hesRow('WHAT SHE SAW', hesSawPlan, { ult: true, noCounter: true, delay: 1.6, tail: [[0.6, 'ohC', 0], [1.0, 'oT', 0.36], [HES_SW.day + 0.3, 'oT', 0], [HES_SW.day + 0.42, 'oS', 0.09, 'in'], [HES_SW.day + 0.7, 'oS', 0], [HES_SW.day + 0.9, 'wkO', 0.2], [3.2, 'wkO', 0], [3.44, 'idO', 0.24]], end: 3.5, camTall: 200 }),
});
KITS.hester = { name: 'Hester', art: 'hester', boss: true, hp: 44000, stats: { str: 108, mag: 80, def: 34, res: 34, spd: 36, eva: 0 }, stagger: 110, weak: ['dark', 'earth'], resist: ['light'], immune: ['sleep', 'frozen', 'confused', 'stun', 'doom'], pickY: 78, hvNo: true, sfkNo: true, pulNo: true, trFav: 'turn',
  moves: ['hesThere', 'hesSit', 'hesBack', 'hesTurn', 'hesWay', 'hesKnow', 'hesOther', 'hesSix', 'hesEyes', 'hesDay', 'hesSaw'],
  phaseMove: (F, u) => !F.hesHalf && !u.mem.oth && u.hp / u.hpMax <= HES_HALF ? 'hesOther' : null,
  ai: (F, u) => {
    const k = u.hp / u.hpMax, m = u.mem, phase = KITS.hester.phaseMove(F, u);
    if (phase) { m.oth = true; m.hesAt = null; return sfkSay(u, phase); }
    if (F.hesHalf && k <= HES_LAST && !m.saw) { m.saw = true; m.hesAt = null; return sfkSay(u, 'hesSaw'); }
    if (m.hesAt) { if (!m.hesAt.down && !m.hesAt.off) return sfkSay(u, 'hesKnow'); m.hesAt = null; }
    if (F.hesHalf) { if (!m.b2) { m.b2 = 1; return sfkSay(u, 'hesSix'); } return sfkPick(F, u, [['hesSix', 1.2], ['hesEyes', 1], ['hesDay', sfkAgo(u, 'hesDay') > 2 ? 1.1 : 0], ['hesThere', 0.8], ['hesSit', 0.8], ['hesBack', 0.6]]); }
    if (!m.n) return sfkSay(u, 'hesThere'); return sfkPick(F, u, [['hesThere', 0.9], ['hesSit', 1.1], ['hesBack', 1], ['hesTurn', 1.1], ['hesWay', 1.1]]);
  } };
{
  const key = a => (a && a.actor && a.actor.side === 'hero' && a.id && !a.free && !a.counter ? a.actor.id + ':' + a.id : null);
  // she's seen this: found out the first time any of it would touch her
  const look = (F, a, u) => { if (a.hesLk) return a.hesLk; const k = key(a); if (!k) return (a.hesLk = { s: false }); const s = (F.hesL || []).includes(k); a.hesLk = { s, k }; if (s) fightEmit(F, 'hesSeen', { unit: u, who: a.actor, id: a.id }); return a.hesLk; };
  let CUR = null; const fu0 = fightUpdate; fightUpdate = function (F) { CUR = F; const a = F.act; if (a && a.id === 'hesOther' && !F.hesHalf && F.t >= a.t0 + HES_TD.out) { F.hesHalf = true; F.hesL = []; fightEmit(F, 'hesHalf', { unit: a.actor }); } return fu0.apply(this, arguments); };
  const fd0 = fightDamage; fightDamage = function (from, to) { let n = fd0.apply(this, arguments); const F = CUR, a = F && F.act; if (!a || !to || !from || from.side === to.side || !F.units.includes(to)) return n; if (hesIs(to) && a.actor === from && look(F, a, to).s) n = Math.max(1, Math.round(n * HES_SEEN)); if (hesIs(from) && a.hesCol && a.hesCol[to.id] && a.blows.some(b => b.def.hesHand && b.tgt === to && Math.abs(b.L - F.t) < 0.3)) n = Math.max(1, Math.round(n * HES_COL)); return n; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { CUR = F; const r = fr0.apply(this, arguments), h = b.tgt || a.target; if (a.id === 'hesSaw' && a.hesCol && b.def.hesU && b.grade === 'clean' && h && !h.down && !a.hesCol[h.id]) { a.hesCol[h.id] = b.L; fightEmit(F, 'hesColor', { unit: h }); } return r; };
  const en0 = fightEndAction; fightEndAction = function (F) {
    CUR = F; const a = F.act, u = hesHer(F), k = a && a.hesLk, r = en0.apply(this, arguments); if (!u || !k || !k.k || F.over || u.down) return r;
    if (k.s) { if (!u.stun && !u.broken && a.actor && !a.actor.down && sfkAgo(u, 'hesKnow') >= HES_AGAIN) { u.mem.hesAt = a.actor; const lo = Math.min(...F.units.filter(q => !q.down && !q.off && q !== u).map(q => q.next)); u.next = Math.min(u.next, Math.max(F.now, lo - 0.01)); } }
    F.hesL = (F.hesL || []).filter(q => q !== k.k); F.hesL.push(k.k); if (F.hesL.length > HES_KEEP) F.hesL.shift(); return r;
  };
  // auto-battle: what she's seen is worth a quarter, and it gets you hit
  if (typeof autoValue === 'function') { const av0 = autoValue; autoValue = function (F, u, id, cmd, t, ctx) { const v = av0.apply(this, arguments); return t && hesIs(t) && v > 0 && (F.hesL || []).includes(u.id + ':' + id) ? v * HES_SEEN * 0.8 : v; }; }
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = hesHer(F); if (!u) return F; F.hesHalf = false; F.hesL = []; if (def.hesHalf) { u.mem.oth = true; F.hesHalf = true; } return F; };
  rfeReady(() => {
    sfkFights('hester', 'Hester', { low: 0.16, x: 468 }); for (const k of ['hester', 'hesterAct', 'hesterLow', 'hesterOne']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { field: 'sixsea', act: 1, area: 6 }, /Low|One/.test(k) ? { hesHalf: true } : {});
    FIGHTS.hesterUp = Object.assign({}, FIGHTS.hesterAct || FIGHTS.hester, { hesHalf: true }); FIGHTS.hesterHalf = Object.assign({}, FIGHTS.hesterAct || FIGHTS.hester, { sfkLow: 0.505 });          // (for looking at: the second half; and just before it)
    SFK_STAT.push((F, u, add) => { if (u.side === 'hero' && F.hesL && F.hesL.some(k => k.startsWith(u.id + ':'))) add('hesSeen'); });
    sfkGloss([{ id: 'hesSeen', name: 'Seen', icon: 'hesSeen', short: "Hester has seen this fighter's last moves. Use a different one.", full: "Hester remembers the last five moves used on her. If a fighter uses one of those again, she steps out of the way, takes a quarter of the damage, and often hits back right away. At half health she forgets them all." }]);
  });
}
