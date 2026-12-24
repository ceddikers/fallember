'use strict';
// THE TWO ADMIRALS (area 5 act 2's boss, plan 77 section 4): their moves, their rule, their minds (data and engine only). Drawn in admirals.js, everything round them in admirals-fx.js.
// Names start with adm (both), adr (the Red), adb (the Blue). The second half's moves and the last one are in admirals2-moves.js. No drawing words in either (the tools load them without a page).
//
// The Red Admiral (she) is thin and very tall and has a telescope. The Blue Admiral (he) is as wide as he's tall and has the wheel off his ship. They haven't spoken in nine
// years, except through the cabin boy.
//
// THE RULE: WHOSE SIDE ARE YOU ON? h.admFlag is 'red', 'blue' or nothing.
//  - hit Red on your turn and Blue likes you: a blue flag goes up over your head. Hit Blue and it's a red one. Hit both and it comes down: now neither does;
//  - an admiral never attacks anybody flying their own color;
//  - an admiral with nobody left to attack goes for the other one, and it hurts (ADM_SPAT of their health).
// At half of either one's health (F.admHalf, and u.admHalf on both for the music) they agree about something for once. The flags come down and they fight as a pair.
// If one of them goes down first, the other puts both hats on (u.admTwo): both sets of moves, harder, sooner.
//
//   Red    admExtend   Extend               fences at three distances. Every step back, the telescope gets a section longer (3)
//          admMark     At My Mark           shuts it, points, looks the other way. Her ship does the rest, off the end of her telescope (1)
//          admInspect  Inspection           walks all the way round one of you. A glove, the other glove, and the sword from behind (3)
//          admColors   Run Up the Colors    up the rigging, and down a sail with the sword through it (1)
//   Blue   admTrip     Round Trip           bowls his wheel, and steers it with nothing in his hands: past you, round the back, and home (2)
//          admRoll     Steamroller          gets on top of it and runs. Then the wheel stops, and he doesn't (2)
//          admRepel    Repel Boarders       the wheel's a saw, and he's walking (4)
//          admHands    Hands Off            the wheel over somebody's head and shoulders, and he steers them into somebody else (1 and 1)
//   both   admCross    Crossfire            everybody's guns at once. The balls cross in the air (4)
//   at each other      admSpatR, admSpatB   an accident

const ADM_SPAT = 0.05, ADM_LOW = 0.15, ADM_TWO = { str: 1.22, spd: 1.55 };
const admIs = u => !!u && (u.kind === 'admiralred' || u.kind === 'admiralblue'), admRed = u => u.kind === 'admiralred', admCol = u => (admRed(u) ? 'red' : 'blue');
const admOther = (F, u) => F.units.find(q => q !== u && admIs(q)), admMate = (F, u) => { const o = admOther(F, u); return o && !o.down && !o.off ? o : null; };
const admAble = u => !!u && !u.down && !u.off && !u.broken && !u.skip && !['sleep', 'stun', 'frozen', 'confused'].some(id => typeof fxHas === 'function' && fxHas(u, id));
// who this one may attack
const admRow = (F, u) => F.living('hero').filter(h => h.admFlag !== admCol(u));
// who it goes for: whoever flies the other's color first
function admAim(F, u) {
  let L = admRow(F, u); if (!L.length) return null; const V = L.filter(h => !h.veiled); if (V.length) L = V; const t = typeof upTaunter === 'function' ? upTaunter(F, L) : null; if (t && L.includes(t)) return t;
  const W = L.map(h => (h.admFlag ? 2.2 : 1)); let r = (F.aimRng || F.rng)() * W.reduce((s, w) => s + w, 0); for (let i = 0; i < L.length; i++) { r -= W[i]; if (r <= 0) return L[i]; } return L[L.length - 1];
}
// who n blows are for: the one it chose first, then whoever, never the same one all the way through while there are others
function admWho(F, a, n, u = a.actor) { let R = admRow(F, u); if (!R.length) R = F.living('hero'); const w = R.includes(a.want) ? a.want : R.includes(a.target) ? a.target : R[0]; return foeWild([w].concat(R.filter(h => h !== w)), n, F.rng); }
const admGy = (u, g, d = 2) => g.y - u.y + d;
// how far the telescope's point is from the hand (ex: 0 shut .. 1 all of it), and how far out in front of them each one's hand is in a lunge
const admLen = ex => 14 + lerp(3, 20, ex) + lerp(2, 18, ex) + lerp(2, 16, ex) + lerp(9, 31, ex), ADM_ARM = { red: 54, blue: 47 }, ADM_HND = { red: 52, blue: 44 }, ADM_HITY = 24, admReach = (u, ex) => ADM_ARM[admCol(u)] + Math.sqrt(Math.pow(admLen(ex), 2) - Math.pow(ADM_HND[admCol(u)] - ADM_HITY, 2)) - 7;
// a walk, a step at a time
const admGo = (P, t0, t1, x0, g0, x1, g1, st = 40) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, (g1 - g0) * 1.4) / st)); for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
const ADM_LT = { wt: 6 }, ADM_MD = { wt: 8, big: true }, ADM_HV = { wt: 12, big: true };

// BOTH AT ONCE. R and B: what each of them does ({ P, K, fl, home, tail }). It's one of their turns; the other is moved along with it (a.adm2: admirals.js draws it as if it were its own)
function admBoth(F, a, R, B, L, o = {}) {
  const u = a.actor, A = admRed(u) ? R : B, C = A === R ? B : R, m = admMate(F, u), stay = { at: 0.5, dur: 0.8, steps: 4 };
  const sf = q => ({ P: q.P, fl: q.fl || [[0, 1]], home: q.home || stay, K: q.K, flipT: q.flipT || null }); if (L.length) sfkSet(F, a, A.K, L, Object.assign({}, o, sf(A))); else { a.sf = Object.assign({}, o, sf(A)); jgLead(a, A.K); }
  a.move = Object.assign({}, a.move, { tail: A.tail || [], end: o.end }); a.adm2 = m ? { u: m, sf: Object.assign({}, o, sf(C)), lead: C.K.slice().sort((p, q) => p[0] - q[0]), tail: C.tail || [] } : null; a.admRole = admCol(u);
}

// ---------------------------------------------------------------- rhythms
const ADM_BT = {
  admExtend: [[0.5, 0.78], [0.82, 0.46], [0.46, 1.24]], admMark: [[0, 0.42], [0.5, 0.66], [0.95, 0.34]], admInspect: [[0.42, 1.5], [0.7, 1.24], [0.42, 2.0]], admColors: [0.06, 0.5, 0.95],
  admTrip: [[0, 0.95], [0.4, 1.35], [0.15, 1.8]], admRoll: [[0.1, 0.3], [0.5, 0.75], [0.25, 1.2]], admRepel: [[0.25, 0.25, 0.66], [0.36, 0.22, 1.1], [0.22, 0.44, 0.5]], admHands: [[0, 0.95], [0.4, 1.5], [0.15, 1.2]],
  admCross: [[0.38, 0.65, 0.4], [0.7, 0.32, 0.6], [0.34, 0.34, 0.95]],
};

// ---------------------------------------------------------------- the Red's
// a salute, on guard, and in. Then a hop back, a click, and she's still near enough
function admExtendPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [r1, r2] = jgBeat(F, a, ADM_BT.admExtend), T = [1.48, 1.48 + r1, 1.48 + r1 + r2], gy = admGy(u, g), E = [0.35, 0.7, 1], X = E.map(e => g.x + admReach(u, e)), P = [[0.42, u.x, 0]], K = [[0.2, 'enS', 0.18, 'out'], [0.42, 'enS', 0], [0.56, 'enG', 0.14], [1.06, 'enG', 0]];
  admGo(P, 0.42, 1.06, u.x, 0, X[0] + 24, gy, 34);
  T.forEach((t, i) => { const n = i + 1, s = i ? T[i - 1] + 0.34 : 1.1; if (i) K.push([s, 'enG' + n, 0.16]); K.push([Math.max(s + 0.03, t - 0.2), 'ex' + n + 'P', Math.min(0.3, Math.max(0.03, t - 0.2 - s)), 'out'], [t - 0.07, 'ex' + n + 'Q', 0.12, 'lin'], [t, 'ex' + n, 0.06, 'in'], [t + 0.1, 'ex' + n + 'R', 0.1, 'out']); P.push([t - 0.08, X[i] + 26, gy, i ? null : 'lin'], [t, X[i], gy, 'in']); if (i < 2) P.push([t + 0.1, X[i] - 2, gy], [t + 0.32, X[i + 1] + 22, gy, 'out', 0, 12]); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, g, Object.assign({ admE: i }, i === 2 ? ADM_HV : ADM_LT, { str: [0.62, 0.7, 1.05][i], big: i === 2 }))), { P, fl: [[0, 1]], T, home: { at: 0.6, dur: 0.72, steps: 4 } });
}
// she shuts it, points, and looks at something else altogether. R: when the ball gets to the end of her telescope
function admMarkPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, leg] = jgBeat(F, a, ADM_BT.admMark), go = 1.05 + w, R = go + 0.62, T = R + leg, K = [[0.24, 'mkA', 0.18], [0.36, 'mkS', 0.07, 'in'], [0.74, 'mkB', 0.2, 'out'], [go, 'mkB', 0], [R - 0.05, 'mkB2', Math.min(0.5, 0.5), 'lin'], [R, 'mkC', 0.05, 'in'], [R + 0.16, 'mkD', 0.12, 'out'], [T, 'mkD', 0], [T + 0.24, 'mkE', 0.2]];
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ admB: 1, ranged: true }, ADM_HV, { str: 1.6 }))], { P: [[0.4, u.x, 0], [0.74, u.x - 12, 0, 'step'], [T, u.x - 12, 0]], fl: [[0, 1]], go, R, T, leg, home: { at: 0.9, dur: 0.4 } });
}
// all the way round one of them: the collar, a glove, the other glove, a long look at the back, and the sword
function admInspectPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [r1, r2] = jgBeat(F, a, ADM_BT.admInspect), T1 = 1.84, T2 = T1 + r1, T3 = T2 + r2, gy = admGy(u, g), X = g.x + 33, Z = g.x - 72, P = [[0.16, u.x, 0]], K = [[0.24, 'inA', 0.2], [0.98, 'inA', 0], [1.16, 'inC', 0.16], [1.3, 'inC2', 0.1], [1.42, 'inC', 0.1], [T1 - 0.18, 'in1P', 0.2, 'out'], [T1 - 0.06, 'in1P', 0], [T1, 'in1', 0.06, 'in'], [T1 + 0.12, 'in1R', 0.1, 'out'], [T2 - 0.12, 'in2P', Math.min(0.2, r1 - 0.26), 'out'], [T2 - 0.05, 'in2P', 0], [T2, 'in2', 0.05, 'in'], [T2 + 0.12, 'in2R', 0.1, 'out'], [T2 + 0.36, 'inA', 0.2], [T3 - 0.5, 'inA', 0], [T3 - 0.24, 'in3P', 0.2, 'out'], [T3 - 0.06, 'in3Q', 0.16, 'lin'], [T3, 'in3', 0.06, 'in'], [T3 + 0.12, 'in3R', 0.12, 'out']];
  admGo(P, 0.16, 0.98, u.x, 0, X, gy, 34); P.push([T1 - 0.08, X + 3, gy], [T1, X - 4, gy, 'in'], [T2 - 0.08, X + 2, gy], [T2, X - 5, gy, 'in'], [T2 + 0.3, X + 2, gy], [lerp(T2 + 0.3, T3 - 0.5, 0.5), g.x - 6, gy - 17, 'step'], [T3 - 0.42, Z, gy - 2, 'step'], [T3 - 0.08, Z - 9, gy - 1], [T3, Z + 2, gy, 'in']);
  sfkSet(F, a, K, [sfkB(a, T1, g, { admG: 0, wt: 5, str: 0.5 }), sfkB(a, T2, g, { admG: 1, wt: 5, str: 0.5 }), sfkB(a, T3, g, Object.assign({ admG: 2, sfS: 1 }, ADM_HV, { str: 1.35 }))], { P, fl: [[0, 1], [T3 - 0.42, 0]], T: [T1, T2, T3], home: { at: 0.55, dur: 1.0, steps: 6 } });
}
// up a rope and out of sight; the sail comes down; and there's a point through the top of it
const ADM_SAIL = { up: 1.02, un: 0.98, top: 140, w: 46 };
function admColorsPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, ADM_BT.admColors), gy = admGy(u, g, 1), go = 1.62 + w, T = go + 0.5, X = g.x + 21, Z = ADM_SAIL.top, K = [[0.26, 'coA', 0.2], [0.42, 'coB', 0.14, 'in'], [0.54, 'coJ', 0.1, 'out'], [0.8, 'coC', 0.14], [0.98, 'coC2', 0.14], [1.2, 'coS', 0.06], [go - 0.02, 'coS2', Math.max(0.1, go - 1.24), 'lin'], [T - 0.1, 'coD', 0.16], [T, 'coL', 0.07, 'in'], [T + 0.14, 'coL2', 0.12, 'out']];
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ admS: true }, ADM_HV, { wt: 13, str: 1.8 }))], { P: [[0.42, u.x + 4, 0], [0.54, u.x - 10, 0, 'lin', 40], [1.02, u.x - 26, 0, 'in', 340], [1.06, X, gy, 'lin', 340], [1.26, X, gy, 'out', Z + 6], [go, X, gy, 'lin', Z - 6], [T, X, gy, 'in', 0]], fl: [[0, 1]], go, T, un: ADM_SAIL.un, sail: X, home: { at: 0.6, dur: 0.8, steps: 4 } });
}

// ---------------------------------------------------------------- the Blue's
// it goes where he leans. T1: past the first one; T2: into somebody's back; C: and into his arms
function admTripPlan(F, a) {
  const u = a.actor, [w, back] = jgBeat(F, a, ADM_BT.admTrip), [A, B] = admWho(F, a, 2), r = 0.98 + w, T1 = r + 0.56, T2 = T1 + back, C = T2 + 0.56, K = [[0.3, 'tpA', 0.24], [0.64, 'tpB', 0.24, 'out'], [r - 0.1, 'tpB2', Math.max(0.06, r - 0.78), 'lin'], [r, 'tpC', 0.09, 'in'], [r + 0.14, 'tpC2', 0.12, 'out'], [r + 0.42, 'tpL', 0.2]];
  for (let t = r + 0.8, i = 0; t < T2 - 0.1; t += 0.36, i++) K.push([t, i % 2 ? 'tpL' : 'tpR', 0.3]); K.push([T2 + 0.06, 'tpO', 0.14], [C - 0.02, 'tpO', 0], [C + 0.08, 'tpE', 0.09, 'in'], [C + 0.26, 'tpE2', 0.16, 'out'], [C + 0.5, 'tpE2', 0], [C + 0.76, 'idle', 0.24]);
  sfkSet(F, a, K, [sfkB(a, T1, A, Object.assign({ admW: 1 }, ADM_MD, { str: 0.95 })), sfkB(a, T2, B, Object.assign({ admW: 2, sfS: 1 }, ADM_MD, { str: 1.1 }))], { P: [[0.3, u.x, 0], [0.64, u.x + 8, 0], [r, u.x - 14, 0, 'in'], [C, u.x - 10, 0], [C + 0.12, u.x - 2, 0, 'out']], fl: [[0, 1]], wh: { r, T1, T2, C, A, B }, home: { at: 0.9, dur: 0.4 } });
}
// up on top of it, and his feet go one way and it goes the other
const ADM_RIDE = 0;
function admRollPlan(F, a) {
  const u = a.actor, R = sfkRow(F), [A, B] = admWho(F, a, 2), [w1, w2] = jgBeat(F, a, ADM_BT.admRoll), go = 0.98 + w1, ya = admGy(u, A, 3), yb = admGy(u, B, 3), T1 = go + 0.5, out = Math.max(58, Math.min(R.x0 - 56, A.x - 60)), T1b = T1 + 0.38, lv = T1b + 0.16 + w2, T2 = lv + 0.5, K = [[0.3, 'rlA', 0.24], [0.46, 'rlB', 0.14, 'in'], [0.7, 'rlU', 0.18, 'out'], [0.86, 'rlR', 0.12], [T1b - 0.06, 'rlR', 0], [T1b + 0.08, 'rlT', 0.12]];
  for (let t = T1b + 0.3, i = 0; t < lv - 0.12; t += 0.24, i++) K.push([t, i % 2 ? 'rlT' : 'rlT2', 0.2]); K.push([lv, 'rlG', 0.12, 'in'], [lv + 0.2, 'rlF', 0.14, 'out'], [T2 - 0.05, 'rlF', 0], [T2, 'rlX', 0.06, 'in'], [T2 + 0.14, 'rlX2', 0.12, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, A, Object.assign({ admW: 1 }, ADM_MD, { str: 0.95 })), sfkB(a, T2, B, Object.assign({ admY: true, sfS: 1 }, ADM_HV, { str: 1.35 }))], { P: [[0.46, u.x, 0], [0.7, u.x - 6, 0, null, 0, 10], [go, u.x + 6, 0, null], [T1, A.x, ya, 'in'], [T1b, out, ya, 'out'], [lv, out - 4, lerp(ya, yb, 0.4)], [lv + 0.22, lerp(out, B.x, 0.44), yb, 'lin', 74], [T2, B.x + 12, yb, 'in', 0]], fl: [[0, 1], [T1b + 0.14, 0], [T2 + 0.3, 1]], on: 0.6, go, T1, T1b, lv, T2, out, home: { at: 0.8, dur: 1.0, steps: 6 } });
}
// spun up, chin down, and one foot after the other. Three bites and then he lifts it over his head
function admRepelPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [r1, r2, r3] = jgBeat(F, a, ADM_BT.admRepel), T1 = 1.56, T = [T1, T1 + r1, T1 + r1 + r2, T1 + r1 + r2 + r3], gy = admGy(u, g), X = g.x + 96, P = [[0.5, u.x, 0]], K = [[0.24, 'rpA', 0.2], [0.44, 'rpA2', 0.12, 'in'], [0.62, 'rpS', 0.16], [T1 - 0.16, 'rpS', 0], [T1 - 0.06, 'rpS2', 0.1], [T1, 'rp1', 0.06, 'in'], [T[1] - 0.08, 'rpS2', 0.1], [T[1], 'rp1', 0.06, 'in'], [T[2] - 0.08, 'rpS2', 0.1], [T[2], 'rp1', 0.06, 'in'], [T[2] + 0.12, 'rp1', 0], [T[3] - 0.2, 'rpO', Math.min(0.3, r3 - 0.34), 'out'], [T[3] - 0.07, 'rpO2', 0.1, 'lin'], [T[3] - 0.017, 'rp4', 0.06, 'in'], [T[3] + 0.14, 'rp4R', 0.12, 'out']];
  admGo(P, 0.62, T1 - 0.1, u.x, 0, X + 12, gy, 30); P.push([T1, X, gy, 'in'], [T[1] - 0.08, X + 4, gy], [T[1], X - 4, gy, 'in'], [T[2] - 0.08, X + 12, gy], [T[2] - 0.01, X - 4, gy, 'in'], [T[2] + 0.2, X + 12, gy, 'out'], [T[3] - 0.2, X + 14, gy], [T[3] - 0.07, X + 14, gy], [T[3] - 0.017, X - 20, gy, 'in']);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, g, i === 3 ? Object.assign({ admR: 3 }, ADM_HV, { str: 1.15 }) : { admR: i, wt: 4, str: 0.34 })), { P, fl: [[0, 1]], T, spin: [0.44, T[3] + 0.5], home: { at: 0.6, dur: 0.95, steps: 6 } });
}
// over their head and down to the elbows. If they were too slow they're his, and he's got a wheel. T2: into somebody
function admHandsPlan(F, a) {
  const u = a.actor, W = admWho(F, a, 2), A = W[0], B = W.find(h => h !== A) || admRow(F, u).find(h => h !== A) || A, [w, r] = jgBeat(F, a, ADM_BT.admHands), T1 = 1.5 + w, T2 = T1 + r, ya = admGy(u, A, 3), yb = admGy(u, B, 3), X = A.x + 34, m = B === A, ox = m ? clamp(A.x - 62, 40, 560) + 34 : B.x + (B.x < A.x ? 60 : 62);
  const P = [[0.2, u.x, 0]], K = [[0.3, 'hoA', 0.24], [0.62, 'hoB', 0.2], [T1 - 0.24, 'hoB', 0], [T1 - 0.1, 'hoB2', 0.12, 'out'], [T1, 'hoC', 0.08, 'in'], [T1 + 0.14, 'hoC2', 0.12, 'out']]; admGo(P, 0.3, T1 - 0.22, u.x, 0, X + 10, ya, 32); P.push([T1, X, ya, 'in'], [T1 + 0.2, X + 4, ya]);
  for (let t = T1 + 0.34, i = 0; t < T2 - 0.26; t += 0.26, i++) K.push([t, i % 2 ? 'hoL' : 'hoR', 0.22]); K.push([T2 - 0.12, 'hoP', 0.14, 'out'], [T2, 'hoX', 0.08, 'in'], [T2 + 0.16, 'hoX2', 0.14, 'out']);
  const mid = m ? ox : lerp(X, ox + 14, 0.5), my = m ? ya + 8 : lerp(ya, yb, 0.5) + 12; P.push([lerp(T1 + 0.2, T2 - 0.1, 0.55), mid, my, 'walk'], [T2 - 0.12, (m ? X - 14 : ox) + 14, yb, 'walk'], [T2, m ? X : ox - 14, yb, 'in']);
  sfkSet(F, a, K, [sfkB(a, T1, A, Object.assign({ admH: 1 }, ADM_MD, { str: 0.85 })), sfkB(a, T2, B, Object.assign({ admH: 2, sfS: m ? 0 : 1 }, ADM_HV, { str: 1.35 }))], { P, fl: [[0, 1]], T: [T1, T2], A, B, solo: m, home: { at: 0.6, dur: 1.0, steps: 6 } });
}

// ---------------------------------------------------------------- both sets of guns
// S: which side each ball comes from. Hers come from her ship and never go for anybody flying red; his never go for anybody flying blue. A ball with nobody to go for goes for the other admiral
function admCrossPlan(F, a) {
  const u = a.actor, R = F.units.find(q => q.kind === 'admiralred'), B = F.units.find(q => q.kind === 'admiralblue'), G = jgBeat(F, a, ADM_BT.admCross), T = [2.05], s0 = F.rng() < 0.5 ? 0 : 1, way = F.rng() < 0.5; for (const q of G) T.push(T[T.length - 1] + q);
  const S = T.map((_, i) => ((way ? i : i >> 1) + s0) % 2), WR = admRow(F, R).length ? foeWild(admRow(F, R), 4, F.rng) : [], WB = admRow(F, B).length ? foeWild(admRow(F, B), 4, F.rng) : [], L = [], N = [], balls = []; let i0 = 0, i1 = 0;
  T.forEach((t, i) => { const red = !S[i], W = red ? WR : WB, h = W.length ? W[(red ? i0++ : i1++) % W.length] : null, o = red ? B : R; if (h) { L.push(sfkB(a, t, h, { wt: i === 3 ? 10 : 7, str: i === 3 ? 0.9 : 0.72, big: i === 3, ranged: true, admC: S[i] })); balls.push({ t, s: S[i], h: h.id }); } else if (o && !o.down) { N.push({ t, o, by: red ? R : B }); balls.push({ t, s: S[i], h: o.id, at: true }); } });
  if (!L.length) { const h = F.living('hero')[0]; L.push(sfkB(a, T[3], h, { wt: 10, str: 0.9, big: true, ranged: true, admC: S[3] })); balls.push({ t: T[3], s: S[3], h: h.id }); }
  const role = q => ({ P: [[0, q.x, 0], [0.4, q.x, 0], [0.9, q.x + 6, 0], [1.04, q.x - 8, 0, 'in'], [T[3], q.x - 6, 0]], K: [[0.36, 'fiA', 0.28], [0.82, 'fiA2', 0.36, 'lin'], [0.96, 'fiB', 0.09, 'in'], [1.3, 'fiB', 0], [1.6, 'fiC', 0.24]], tail: [[0.4, 'fiC', 0], [0.8, 'idle', 0.3]], home: { at: 0.4, dur: 0.4 } });
  admBoth(F, a, role(R), role(B), L, { T, S, balls, fire: 1.0, cross: true, end: 1.0 }); for (const n of N) se5Due(F, a.t0 + n.t, () => admHurt(F, n.o, n.by, ADM_SPAT * 0.5, 'ball'));
}
// an admiral hurt by the other one. It never finishes them off
function admHurt(F, u, by, k, how) { if (!u || u.down) return; const d = Math.min(Math.max(0, u.hp - 1), Math.max(1, Math.round(u.hpMax * k))); if (d <= 0) return; if (F.stats) F.stats.dealt += d; fightEmit(F, 'admHurt', { unit: u, by, dmg: d, how }); F.admIn = true; fightHurt(F, u, d); F.admIn = false; }

// ---------------------------------------------------------------- at each other. They'd both tell you it was an accident
// she's looking for something on the horizon with her telescope. She doesn't see him. Click, click, click, clang
function admSpatRPlan(F, a) {
  const u = a.actor, m = admMate(F, u); if (!m) { a.admNo = true; admBoth(F, a, { P: [[0, u.x, 0]], K: [[0.3, 'idle', 0.2]] }, { P: [[0, u.x, 0]], K: [[0.3, 'idle', 0.2]] }, [], { end: 0.6 }); return; } const d = m.x > u.x ? 1 : -1, T = 1.95, X = m.x - d * (ADM_ARM.red + admLen(1) - 8), gy = m.y - u.y + 3, P = [[0.2, u.x, 0]]; admGo(P, 0.2, 0.86, u.x, 0, X + d * 8, gy, 30); P.push([T - 0.34, X + d * 4, gy], [T - 0.08, X - d * 12, gy, 'out'], [T, X + d * 2, gy, 'in'], [T + 0.7, X, gy], [T + 1.3, u.x, 0, 'step']);
  const R = { P, K: [[0.3, 'idle', 0.2], [0.86, 'idle', 0], [1.04, 'spA', 0.18], [1.2, 'spA1', 0.05, 'in'], [1.38, 'spA2', 0.05, 'in'], [1.56, 'spA3', 0.05, 'in'], [T - 0.1, 'spP', 0.18, 'out'], [T, 'spX', 0.07, 'in'], [T + 0.16, 'spX', 0], [T + 0.42, 'spB', 0.2], [T + 0.72, 'spB', 0], [T + 0.9, 'idle', 0.2], [T + 1.5, 'idle', 0]], fl: [[0, 1], [0.24, d > 0 ? 0 : 1], [T + 0.74, 1]] };
  const B = { P: [[0, m.x, 0], [T, m.x, 0], [T + 0.34, m.x + d * 44, 0, 'out', 0, 26], [T + 1.0, m.x + d * 44, 0], [T + 1.5, m.x, 0, 'step']], K: [[0.3, 'idle', 0], [1.0, 'smug', 0.24], [T - 0.02, 'smug', 0], [T + 0.05, 'hurt', 0.05, 'in'], [T + 0.24, 'hurt', 0], [T + 0.36, 'sit', 0.12, 'in'], [T + 0.86, 'sit', 0], [T + 1.08, 'idle', 0.22], [T + 1.5, 'idle', 0]], fl: [[0, 1]] };
  admBoth(F, a, R, B, [], { spat: 'R', T, d, end: T + 1.52 }); se5Due(F, a.t0 + T, () => admHurt(F, m, u, ADM_SPAT, 'scope'));
}
// he's giving his wheel a polish. It slips
function admSpatBPlan(F, a) {
  const u = a.actor, m = admMate(F, u); if (!m) { a.admNo = true; admBoth(F, a, { P: [[0, u.x, 0]], K: [[0.3, 'idle', 0.2]] }, { P: [[0, u.x, 0]], K: [[0.3, 'idle', 0.2]] }, [], { end: 0.6 }); return; } const d = m.x > u.x ? 1 : -1, go = 1.5, T = go + 0.24, gy = m.y - u.y;
  const B = { P: [[0, u.x, 0], [0.4, u.x, 0], [0.9, m.x - d * 96, gy, 'step'], [go - 0.14, m.x - d * 102, gy], [go, m.x - d * 90, gy, 'in'], [T + 0.9, m.x - d * 90, gy], [T + 1.5, u.x, 0, 'step']], K: [[0.3, 'idle', 0.1], [0.9, 'idle', 0], [1.04, 'poA', 0.14], [1.16, 'poB', 0.12], [1.28, 'poA', 0.12], [go - 0.06, 'tpB', 0.16, 'out'], [go, 'tpC', 0.07, 'in'], [go + 0.16, 'tpC2', 0.12, 'out'], [T + 0.2, 'poW', 0.2], [T + 0.86, 'poW', 0], [T + 1.1, 'idle', 0.2], [T + 1.5, 'idle', 0]], fl: [[0, 1], [0.44, d > 0 ? 0 : 1], [T + 0.96, d > 0 ? 1 : 0], [T + 1.5, 1]] };
  const R = { P: [[0, m.x, 0], [T, m.x, 0], [T + 0.3, m.x + d * 14, 0, 'out', 66], [T + 0.62, m.x + d * 26, 0, 'in', 0], [T + 1.0, m.x + d * 26, 0], [T + 1.5, m.x, 0, 'step']], K: [[0.3, 'idle', 0], [1.0, 'proud', 0.24], [T - 0.02, 'proud', 0], [T + 0.06, 'flip', 0.06, 'in'], [T + 0.3, 'flip2', 0.2, 'lin'], [T + 0.6, 'flip3', 0.28, 'lin'], [T + 0.66, 'sit', 0.05, 'in'], [T + 0.98, 'sit', 0], [T + 1.16, 'idle', 0.18], [T + 1.5, 'idle', 0]], fl: [[0, 1]], flipT: [T + 0.02, T + 0.6] };
  admBoth(F, a, R, B, [], { spat: 'B', go, T, d, end: T + 1.52 }); se5Due(F, a.t0 + T, () => admHurt(F, m, u, ADM_SPAT, 'wheel'));
}

const ADM_ONE = [{ at: 1.6, input: 'guard', wt: 10, str: 1, big: true, keys: [] }], admBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, ADM_ONE[0], { at: 1.2 + i * 0.4 })), ADM_ROW = { spread: 'row', mix: true, wild: true };
// (whoever it's all for stays where they are, and so does anybody in the wheel: js/giveway.js)
const admStay = (F, a, u) => !!a.sf && (a.sf.got === u || (!a.move.spread && u === sfkOne(a)));
const admMv = (who, name, prep, n, o) => Object.assign({ name, who: who === 'R' ? 'admiralred' : 'admiralblue', ranged: true, delay: 1.1, camTall: 150, prep, lead: [], blows: n > 1 ? admBare(n) : ADM_ONE, aimAt: (F, u) => admAim(F, u), noHop: admStay }, o);
Object.assign(MOVES, {
  admExtend: admMv('R', 'Extend', admExtendPlan, 3, { tail: [[0.3, 'ex3R', 0], [0.46, 'mkS', 0.12, 'in'], [0.62, 'idle', 0.16], [1.3, 'idle', 0]], end: 1.34 }),
  admMark: admMv('R', 'At My Mark', admMarkPlan, 1, { tail: [[0.3, 'mkE', 0], [0.66, 'mkE', 0], [0.94, 'idle', 0.26]], end: 1.3 }),
  admInspect: admMv('R', 'Inspection', admInspectPlan, 3, { tail: [[0.34, 'in3R', 0], [0.52, 'mkS', 0.14, 'in'], [0.7, 'inA', 0.18], [1.5, 'inA', 0], [1.68, 'idle', 0.18]], end: 1.7 }),
  admColors: admMv('R', 'Run Up the Colors', admColorsPlan, 1, { delay: 1.2, camTall: 220, tail: [[0.36, 'coL2', 0], [0.58, 'enS', 0.18], [0.74, 'idle', 0.16], [1.4, 'idle', 0]], end: 1.44 }),
  admTrip: admMv('B', 'Round Trip', admTripPlan, 2, Object.assign({ tail: [], end: 1.5 }, ADM_ROW)),
  admRoll: admMv('B', 'Steamroller', admRollPlan, 2, Object.assign({ delay: 1.2, camTall: 190, tail: [[0.3, 'rlX2', 0], [0.62, 'rlN', 0.24], [0.84, 'idle', 0.2], [1.8, 'idle', 0]], end: 1.84 }, ADM_ROW)),
  admRepel: admMv('B', 'Repel Boarders', admRepelPlan, 4, { tail: [[0.36, 'rp4R', 0], [0.6, 'idle', 0.22], [1.54, 'idle', 0]], end: 1.58 }),
  admHands: admMv('B', 'Hands Off', admHandsPlan, 2, Object.assign({ delay: 1.2, carryAll: true, tail: [[0.34, 'hoX2', 0], [0.6, 'idle', 0.24], [1.6, 'idle', 0]], end: 1.62 }, ADM_ROW)),
  admCross: admMv('R', 'Crossfire', admCrossPlan, 4, Object.assign({ delay: 1.2, noCounter: true, tail: [], end: 1 }, ADM_ROW)),
  admSpatR: { name: 'An Accident', who: 'admiralred', ranged: true, bare: true, hint: "She's looking for something, and he's in the way", delay: 0.9, prep: admSpatRPlan, lead: [], blows: [], tail: [], end: 3.5 },
  admSpatB: { name: 'Another Accident', who: 'admiralblue', ranged: true, bare: true, hint: "He's polishing his wheel. It slips", delay: 0.9, prep: admSpatBPlan, lead: [], blows: [], tail: [], end: 3.3 },
});

// ---------------------------------------------------------------- their minds
const admSum = F => { const L = F.units.filter(admIs), m = L.reduce((s, u) => s + u.hpMax, 0); return m ? L.reduce((s, u) => s + Math.max(0, u.hp), 0) / m : 1; };
const ADM_OWN = { red: [['admExtend', 1.1], ['admMark', 1], ['admInspect', 1], ['admColors', 1]], blue: [['admTrip', 1], ['admRoll', 1.1], ['admRepel', 1], ['admHands', 1]] }, ADM_LENT = { red: [['admTrip', 0.9], ['admRoll', 1]], blue: [['admExtend', 1], ['admMark', 0.9]] };
function admAi(F, u) {
  const m = admMate(F, u), M = u.mem, c = admCol(u);
  if (!F.admLast && MOVES.admGrand && admSum(F) <= ADM_LOW) { F.admLast = true; return sfkSay(u, 'admGrand'); }
  if (u.admTwo || !m) return sfkPick(F, u, ADM_OWN[c].concat(ADM_LENT[c]));
  if (!F.admHalf) {
    if (!admRow(F, u).length) return sfkSay(u, admRed(u) ? 'admSpatR' : 'admSpatB'); if (!M.n) return sfkSay(u, admRed(u) ? 'admExtend' : 'admRoll');
    return sfkPick(F, u, ADM_OWN[c].concat([['admCross', M.n > 1 && admAble(m) && !['admCross', 'admSpatR', 'admSpatB'].includes(m.mem.last) ? 0.9 : 0]]));
  }
  const ok = admAble(m), id = sfkPick(F, u, ADM_OWN[c].map(([q, w]) => [q, w * 0.55]).concat(ADM_PAIRS.map(([q, w]) => [q, ok && MOVES[q] && F.admPairWas !== q ? w : 0]), [['admCross', ok ? 0.5 : 0]])); if (ADM_PAIRS.some(q => q[0] === id)) F.admPairWas = id; return id;
}
const ADM_PAIRS = [['admFore', 1.5], ['admUp', 1.4], ['admTurn', 1.5], ['admAfter', 1.4]];
const ADM_KIT = { boss: true, hp: 16500, stagger: 100, immune: ['sleep', 'frozen', 'confused', 'doom'], pulNo: true, sfkNo: true, trNo: true, ai: admAi };
KITS.admiralred = Object.assign({}, ADM_KIT, { name: 'The Red Admiral', title: 'The Two Admirals', art: 'admiralred', halfBar: 1, stats: { str: 67, mag: 60, def: 30, res: 30, spd: 27, eva: 0 }, weak: ['fire'], resist: ['wind'], pickY: 62,
  moves: ['admExtend', 'admMark', 'admInspect', 'admColors', 'admCross', 'admSpatR', 'admAgree', 'admHats', 'admFore', 'admUp', 'admTurn', 'admAfter', 'admGrand'] });
KITS.admiralblue = Object.assign({}, ADM_KIT, { name: 'The Blue Admiral', art: 'admiralblue', halfBar: 2, stats: { str: 67, mag: 60, def: 34, res: 30, spd: 25, eva: 0 }, weak: ['storm'], resist: ['water'], pickY: 40, moves: ['admTrip', 'admRoll', 'admRepel', 'admHands', 'admSpatB'] });

// ---------------------------------------------------------------- the rule
function admFlag(F, h, c) { if (!h || (h.admFlag || null) === (c || null)) return; const was = h.admFlag || null; h.admFlag = c || null; fightEmit(F, 'admFlag', { unit: h, c: c || null, was }); }
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) h.admFlag = null; F.admOn = F.units.some(admIs); if (!F.admOn) return F; const L = F.units.filter(admIs); F.admHalf = false; F.admLast = false; F.admPaper = 0;
    if (def.admHp) for (const u of L) u.hp = Math.round(u.hpMax * def.admHp); if (def.admHalf) { F.admHalf = true; for (const u of L) u.admHalf = true; } if (def.admGone) { const d = L.find(u => u.kind === def.admGone), o = L.find(u => u !== d); if (d) { d.hp = 0; d.down = true; d.admDownT = 0; F.admHalf = true; for (const u of L) u.admHalf = true; if (def.admTwo) admGrow(o); } } if (def.admFlags) F.units.filter(u => u.side === 'hero').forEach((h, i) => { h.admFlag = def.admFlags[i % def.admFlags.length] || null; }); return F;
  };
  // who hit whom: kept until the move is over
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) { const r = fh0.apply(this, arguments), a = F.act; if (F.admOn && admIs(u) && u.down && u.admDownT == null) u.admDownT = F.t; if (F.admOn && !F.admIn && admIs(u) && dmg > 0 && a && a.actor && a.actor.side === 'hero') (a.admHit || (a.admHit = {}))[admCol(u)] = 1; return r; };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act; if (F.admOn && a && a.actor) {
      const L = F.units.filter(q => admIs(q) && !q.down); if (a.admHit && !F.admHalf && L.length > 1) { const c = a.admHit.red && a.admHit.blue ? null : a.admHit.red ? 'blue' : 'red'; for (const h of [a.actor, a.partner]) if (h && h.side === 'hero' && !h.down) admFlag(F, h, c); }
      if (admIs(a.actor) && L.length > 1 && !F.admHalf && !a.free) { F.admPaper++; fightEmit(F, 'admPaper', { unit: a.actor, n: F.admPaper }); }
    } return fe0.apply(this, arguments);
  };
  // half; and one left standing. Each has its own scene, and it's nobody's turn
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    if (F.admOn && !F.over && !F.script) {
      const L = F.units.filter(q => admIs(q) && !q.down && !q.off), H = F.living('hero'), go = (u, id) => { fightStart(F, u, id, H[0]); if (F.act) { F.act.free = true; F.act.hasted = true; } };
      if (L.length < 2) for (const h of F.units.concat(F.bench || [])) if (h.admFlag) admFlag(F, h, null);
      if (H.length && L.length === 2 && !F.admHalf && L.some(u => u.hp <= u.hpMax / 2) && L.every(admAble) && MOVES.admAgree) { F.admHalf = true; return go(L.find(admRed), 'admAgree'); }
      if (H.length && L.length === 1 && !L[0].admTwo && admAble(L[0]) && MOVES.admHats) return go(L[0], 'admHats');
    } return nt0.apply(this, arguments);
  };
  // the wheel over their head and shoulders: only if it wasn't blocked clean
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const his = admIs(a.actor) && b.grade && !b.admSeen; if (his) b.admSeen = true; const r = fr0.apply(this, arguments); if (his && b.def.admH === 1 && a.sf) { const g = b.tgt || a.target; a.sf.got = b.grade !== 'clean' && b.key !== 'dodge' && g && !g.down && g === a.sf.A ? g : null; a.sf.gotT = F.t; if (a.sf.got) fightEmit(F, 'admGot', { unit: g, by: a.actor }); }
    return r;
  };
}
// both hats: harder, and sooner
function admGrow(u) { if (!u || u.admTwo) return; u.admTwo = true; u.st.str = Math.round(u.st.str * ADM_TWO.str); u.spd = Math.round(u.spd * ADM_TWO.spd * 10) / 10; if (u.st.spd) u.st.spd = u.spd; }

// (to try them: tools/film.html?fight=admirals, admiralsAct with three of you, admiralsFlag with the flags already up, admiralsHalf just over half, admiralsPair after it, admiralsRed and admiralsBlue with one hat too many, admiralsLow just over the last of
// it. A 1 on the end of any of them: the same alone)
{
  const load = () => {
    const E = [{ kind: 'admiralred', x: 440, y: FIGHT_Y + 14 }, { kind: 'admiralblue', x: 522, y: FIGHT_Y - 14 }], base = { name: 'The Two Admirals', field: 'raftcanal', act: 2, area: 5, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: E }, f = (n, o) => { FIGHTS[n + '1'] = Object.assign({}, base, o); FIGHTS[n] = typeof withParty === 'function' ? withParty(FIGHTS[n + '1'], [{ kind: 'mage' }, { kind: 'duelist' }], []) : FIGHTS[n + '1']; };
    f('admiralsAct', {}); f('admiralsFlag', { admFlags: ['blue', 'red', 'blue'] }); f('admiralsBlueF', { admFlags: ['blue'] }); f('admiralsRedF', { admFlags: ['red'] }); f('admiralsHalf', { admHp: 0.505 }); f('admiralsPair', { admHp: 0.48, admHalf: true }); f('admiralsRed', { admHp: 0.48, admGone: 'admiralblue' }); f('admiralsBlue', { admHp: 0.48, admGone: 'admiralred' }); f('admiralsRed2', { admHp: 0.48, admGone: 'admiralblue', admTwo: true }); f('admiralsBlue2', { admHp: 0.48, admGone: 'admiralred', admTwo: true }); f('admiralsLow', { admHp: 0.155, admHalf: true });
    FIGHTS.admirals = FIGHTS.admiralred = FIGHTS.admiralblue = FIGHTS.admiralsAct1; FIGHTS.admiralredAct = FIGHTS.admiralblueAct = FIGHTS.admiralsAct;
    SFK_STAT.push((F, u, add) => { if (!F.admOn) return; if (u.side === 'hero' && u.admFlag) add(u.admFlag === 'red' ? 'admRedF' : 'admBlueF'); if (admIs(u)) { if (u.admTwo) add('admTwo'); else if (!F.admHalf && admMate(F, u) && F.living('hero').length && !admRow(F, u).length) add('admNone'); } });
    // (hitting whoever has more left keeps them level, and level is best: neither of them ends up with both hats)
    SFK_AUTO.push((F, u, id, m, t) => { if (!admIs(t)) return 0; const o = admMate(F, t); return o ? clamp((t.hp / t.hpMax - o.hp / o.hpMax) * 60, -9, 9) : 0; });
    sfkGloss([
      { id: 'admRedF', name: 'Red Flag', icon: 'admRedF', short: 'The Red Admiral likes this fighter and will not attack them.', full: 'Hit the Blue Admiral on your turn and the Red Admiral likes you. She never attacks anybody flying a red flag. Hit both of them in one turn and your flag comes down. An admiral with nobody left to attack attacks the other admiral.' },
      { id: 'admBlueF', name: 'Blue Flag', icon: 'admBlueF', short: 'The Blue Admiral likes this fighter and will not attack them.', full: 'Hit the Red Admiral on your turn and the Blue Admiral likes you. He never attacks anybody flying a blue flag. Hit both of them in one turn and your flag comes down. An admiral with nobody left to attack attacks the other admiral.' },
      { id: 'admNone', name: 'Nobody to Fight', icon: 'admNone', short: 'Everybody is flying this admiral\'s flag, so the next attack is on the other admiral.', full: 'Everybody in your party is flying this admiral\'s color. With nobody left to attack, this admiral attacks the other one on the next turn, and it does real damage.' },
      { id: 'admTwo', name: 'Both Hats', icon: 'admTwo', short: 'Has moves from both of them, hits harder and moves sooner.', full: 'One admiral is down and the other one is wearing both hats. This admiral uses moves from both of them, hits 22% harder, and takes turns sooner. Bring both of them down at about the same time and you never see this.' },
    ]);
  }; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
