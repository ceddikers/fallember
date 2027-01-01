'use strict';
// FAIR AND FOUL (area 5 act 1's optional boss, plan 77 section 6.1): their moves, their rule, their minds (data and engine only). Drawn in fairfoul.js, everything round them in fairfoul-fx.js.
// Names start with ffr (both), frr (Fair), fll (Foul). The second half's moves, the last one and the end are in fairfoul2-moves.js. No drawing words in either (the tools load them without a page).
//
// The two people out of a weather house. Fair (he) comes out when it's fine, Foul (she) when it's wet, and they're on the same beam, so in all their married life they've never seen each other.
//
// THE RULE: ONE AT A TIME. F.ffDial is the needle over the doors, 3 (as fine as it gets) to -3 (as wet as it gets).
//  - magic moves it: fire and light toward fair, water, frost, storm and wind toward foul. Sophie's spells two steps, anybody else's one;
//  - with no mage on the stage, a clean block moves it a step, away from whoever hit you;
//  - past the middle and they change places. The one indoors can't be hit, and gets 3% of their health back a turn;
//  - whoever's out can't be finished: at FFR_FLOOR they go straight in and the other one comes out, until the beam is broken, and that takes both of them at FFR_LAST or under.
// At half (F.ffHalf) it turns by itself, every turn, and each finishes what the other one started. At the last of it the beam breaks (F.ffFree) and they're both out for good.
//
//   Fair   ffrDeck   Deckchair     opens it, and somebody gets it. Opens it the other way. He has never managed to sit on it (3)
//          ffrGlory  Glorious      a magnifying glass, and a white dot that goes along the deck (1, Burn)
//          ffrHat    Boater        it goes out over the sea. He forgets about it (1, late)
//          ffrCone   Ice Cream     two scoops, underarm, with great charm (2, wild, Slow)
//          ffrBall   Beach Ball    an enormous one, back and forth, sooner every time (3, wild)
//   Foul   ffrUp     Up            the umbrella opens in your face, takes her up, and comes down shut, point first (2)
//          ffrCats   Cats and Dogs it does. They land on their feet and run off, very wet (5, wild)
//          ffrPud    Puddle        a run at it, and in with both boots (1, all of you)
//          ffrHail   Hail          bats them (4, wild)
//          ffrGarde  En Garde      three straight ones and one with all of her behind it (4)
const FFR_HOME = 452, FFR_FLOOR = 0.05, FFR_LAST = 0.15, FFR_REST = 0.03, FFR_MAX = 3, FFR_TURN = { fire: 1, light: 1, water: -1, frost: -1, storm: -1, wind: -1 };
const ffrIs = u => !!u && (u.kind === 'fair' || u.kind === 'foul'), ffrOther = (F, u) => F.units.find(q => q !== u && ffrIs(q)), ffrOut = F => F.units.find(q => ffrIs(q) && !q.ffIn && !q.down), ffrIn = F => F.units.find(q => ffrIs(q) && q.ffIn && !q.down), ffrMage = F => F.living('hero').some(h => h.kind === 'mage');
const ffrFrac = u => (u ? Math.max(0, u.hp) / u.hpMax : 0), ffrAble = u => !!u && !u.down && !u.broken && !u.skip && !['sleep', 'stun', 'frozen', 'confused'].some(id => typeof fxHas === 'function' && fxHas(u, id));
const FFR_LT = { wt: 6 }, FFR_MD = { wt: 8, big: true }, FFR_HV = { wt: 12, big: true };
// a walk, a step at a time
const ffrGo = (P, t0, t1, x0, g0, x1, g1, st = 34) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, (g1 - g0) * 1.4) / st)); for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
// (from one of them to somebody else there's always room to change keys; two running on the same one can be close together. Never the same wait twice)
function ffrGaps(F, W, near, far, last) { let was = 0; return W.slice(1).map((h, i) => { const L = (h === W[i] ? near : far).filter(g => g !== was), g = last && i === W.length - 2 ? last : L[Math.floor(F.rng() * L.length)]; was = g; return g; }); }
const ffrTimes = (T1, G) => G.reduce((L, g) => (L.push(L[L.length - 1] + g), L), [T1]);

// ---------------------------------------------------------------- rhythms
const FFR_BT = {
  ffrDeck: [[0, 0.56, 1.3], [0.3, 0.8, 1.02], [0.12, 0.46, 1.66]], ffrGlory: [0, 0.5, 0.26], ffrHat: [[0, 1.5], [0.2, 2.2], [0.1, 1.84]], ffrCone: [[0, 0.62], [0.3, 0.98], [0.14, 0.5]], ffrBall: [[0, 0.98, 0.62], [0.3, 0.82, 0.54], [0.12, 1.2, 0.58]],
  ffrUp: [[0, 1.16], [0.3, 1.5], [0.14, 0.96]], ffrCats: [0, 0.34, 0.16], ffrPud: [[0, 0.98], [0.2, 1.3], [0.1, 0.78]], ffrHail: [[0, 1], [0.3, 0], [0.14, 2]], ffrGarde: [[0, 0.36, 0.52, 0.34], [0.28, 0.5, 0.3, 0.74], [0.1, 0.3, 0.34, 0.96]],
};

// ================================================================ Fair's
// it opens with a bang, in somebody's face. Round it goes, and it opens with a bang the other way. And then he sits down on it
const FFR_DECK_R = 74;
function ffrDeckPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, r1, r2] = jgBeat(F, a, FFR_BT.ffrDeck), T1 = 1.42 + w, T2 = T1 + r1, T3 = T2 + r2, gy = sfkGy(a, g), X = g.x + FFR_DECK_R, st = T3 - 0.42, P = [[0.34, u.x, 0]], K = [[0.24, 'dcA', 0.2, 'out'], [0.42, 'dcA', 0], [0.62, 'dcP', 0.16], [T1 - 0.2, 'dcP', 0], [T1 - 0.07, 'dcP2', 0.12, 'lin'], [T1 - 0.018, 'dcO', 0.05, 'in'], [T1 + 0.05, 'dcO', 0], [T1 + 0.15, 'dcR', 0.1, 'out'], [T2 - Math.min(0.26, r1 - 0.2), 'dcT', 0.12, 'out'], [T2 - 0.066, 'dcT2', 0.12, 'lin'], [T2 - 0.016, 'dcS', 0.05, 'in'], [T2 + 0.03, 'dcS', 0], [T2 + 0.12, 'dcS2', 0.1, 'out'], [T2 + 0.34, 'dcS2', 0], [T2 + 0.54, 'dcD', 0.16], [st - 0.12, 'dcD2', 0.18], [st + 0.16, 'dcB', 0.2, 'in'], [T3 - 0.08, 'dcB', 0], [T3, 'dcF', 0.05, 'in'], [T3 + 0.18, 'dcF2', 0.12]];
  ffrGo(P, 0.34, T1 - 0.22, u.x, 0, X + 14, gy, 36); P.push([T1 - 0.07, X + 18, gy], [T1 - 0.018, X - 7, gy, 'in'], [T1 + 0.13, X + 5, gy], [T2 - 0.06, X + 8, gy], [T2, X - 6, gy, 'in'], [T2 + 0.14, X + 3, gy], [T2 + 0.54, X + 6, gy], [T3 - 0.03, X + 4, gy], [T3 + 0.14, X + 13, gy, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, g, Object.assign({ ffD: 0 }, FFR_LT, { str: 0.62 })), sfkB(a, T2, g, Object.assign({ ffD: 1 }, FFR_MD, { str: 0.74 })), sfkB(a, T3, g, Object.assign({ ffD: 2 }, FFR_HV, { str: 1.0 }))], { P, fl: [[0, 1]], T: [T1, T2, T3], st, past: true, home: { at: 0.78, dur: 0.8, steps: 5 } });
}
// S.dot: where the spot is, [seconds, x, how far down from his own line]
function ffrGloryPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, FFR_BT.ffrGlory), T = 2.0 + w, gy = sfkGy(a, g, 3), lit = 0.96, D = Math.abs(u.x - 40 - g.x), wob = F.rng() < 0.5 ? 1 : -1;
  const dot = [[lit, u.x - 54, 5], [lit + 0.24, u.x - 62, 6], [lerp(lit, T, 0.5), g.x + D * 0.5, lerp(5, gy, 0.6) + wob * 9], [lerp(lit, T, 0.72), g.x + D * 0.44, lerp(5, gy, 0.7) - wob * 8], [T - 0.18, g.x + D * 0.2, gy], [T, g.x + 4, gy], [T + 0.34, g.x - 4, gy]];
  const K = [[0.26, 'glA', 0.2], [0.46, 'glA', 0], [0.7, 'glB', 0.18, 'out'], [lit, 'glB', 0], [lit + 0.12, 'glorious', 0.1], [T - 0.34, 'glorious', 0], [T - 0.2, 'glB', 0.14], [T, 'glC', 0.14, 'in'], [T + 0.4, 'glC', 0]];
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ ffG: true, ranged: true, el: 'light', inflict: { id: 'burn', n: 2 } }, FFR_HV, { str: 1.75 }))], { P: [[0.4, u.x, 0], [0.7, u.x + 6, 0, 'step'], [T - 0.2, u.x + 4, 0], [T, u.x - 6, 0, 'in']], fl: [[0, 1]], T, lit, dot, off: T + 0.4, home: { at: 0.8, dur: 0.4 } });
}
// it's a good throw. Then there's his shoe, and the weather, and what was he doing?
function ffrHatPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, back] = jgBeat(F, a, FFR_BT.ffrHat), R = 0.98 + w, T = R + back, C = T + 0.62, K = [[0.26, 'boA', 0.2, 'out'], [0.4, 'boA', 0], [0.66, 'boB', 0.22, 'out'], [R - 0.08, 'boB2', Math.max(0.08, R - 0.78), 'lin'], [R, 'boC', 0.07, 'in'], [R + 0.16, 'boC2', 0.12, 'out'], [R + 0.4, 'boC2', 0], [R + 0.62, 'boS', 0.18]], e = R + 0.62;
  if (T - e > 1.0) K.push([e + 0.14, 'boS', 0], [e + 0.36, 'boT', 0.2], [e + 0.52, 'boT2', 0.1], [e + 0.68, 'boT', 0.1], [e + 0.84, 'boT2', 0.1], [T - 0.06, 'boW', 0.2]); else K.push([e + 0.06, 'boS', 0], [e + 0.3, 'boW', 0.22]);
  K.push([T, 'boW', 0], [T + 0.16, 'boS', 0.14], [C - 0.06, 'boS', 0], [C, 'boH', 0.08, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ ffH: true, ranged: true, sfS: 1 }, FFR_HV, { str: 1.7 }))], { P: [[0.4, u.x, 0], [0.66, u.x + 10, 0, 'step'], [R - 0.08, u.x + 13, 0], [R, u.x - 14, 0, 'in'], [C, u.x - 10, 0]], fl: [[0, 1]], R, T, C, home: { at: 0.98, dur: 0.4 } });
}
// two scoops. S.lob: when each leaves his hand and who it's for
function ffrConePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [w, r] = jgBeat(F, a, FFR_BT.ffrCone), T1 = 1.52 + w, T2 = T1 + (W[0] === W[1] ? r : Math.max(0.56, r)), R1 = T1 - 0.5, fl2 = Math.min(0.72, T2 - R1 - 0.34), R2 = T2 - fl2, K = [[0.24, 'icA', 0.2], [0.5, 'icA', 0], [0.7, 'icP', 0.18, 'out'], [R1 - 0.06, 'icP', 0], [R1, 'icT', 0.07, 'in'], [R1 + 0.1, 'icT', 0]];
  if (R2 - R1 > 0.4) K.push([R2 - 0.18, 'icQ', 0.16], [R2 - 0.07, 'icQ', 0]); else K.push([R2 - 0.07, 'icQ', 0.12]); K.push([R2, 'icS', 0.07, 'in'], [R2 + 0.24, 'icS', 0], [R2 + 0.5, 'icB', 0.2]);
  sfkSet(F, a, K, [T1, T2].map((t, i) => sfkB(a, t, W[i], Object.assign({ ffI: i, ranged: true, slow: 2, el: 'frost' }, FFR_MD, { str: 0.95 }))), { P: [[0.5, u.x, 0], [0.7, u.x + 7, 0, 'step'], [R1, u.x - 10, 0, 'in'], [R2 - 0.08, u.x - 6, 0], [R2, u.x - 16, 0, 'in']], fl: [[0, 1]], lob: [[R1, T1, W[0].id, 0], [R2, T2, W[1].id, 1]], home: { at: 0.7, dur: 0.5, steps: 2 } });
}
// up it goes, and he hits it. It comes back, higher, and he hits it. S.hit: when he meets it, S.T when they do
function ffrBallPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), [w, r1, r2] = jgBeat(F, a, FFR_BT.ffrBall), T = [1.86 + w, 1.86 + w + r1, 1.86 + w + r1 + r2], fly = [0.3, 0.27, 0.22], H = T.map((t, i) => t - fly[i]), K = [[0.24, 'blA', 0.18], [0.4, 'blA2', 0.14], [0.56, 'blA', 0.14], [0.72, 'blA2', 0.14], [0.88, 'blA', 0.14], [1.02, 'blQ', 0.12], [1.12, 'bnB', 0.09, 'in'], [H[0] - 0.24, 'blP', 0.16, 'out'], [H[0] - 0.06, 'blP2', 0.16, 'lin'], [H[0], 'blS', 0.06, 'in'], [H[0] + 0.1, 'blS2', 0.1, 'out']];
  for (const i of [1, 2]) K.push([H[i] - Math.min(0.24, (H[i] - H[i - 1]) * 0.46), 'blP', 0.12, 'out'], [H[i] - 0.05, 'blP2', 0.1, 'lin'], [H[i], 'blS', 0.05, 'in'], [H[i] + 0.1, 'blS2', 0.1, 'out']);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ffB: i, ranged: true }, i === 2 ? FFR_HV : FFR_MD, { str: [0.72, 0.72, 1.0][i] }))), { P: [[0.9, u.x, 0], [1.02, u.x + 4, 0], [H[0] - 0.2, u.x + 6, 0, null, 0, 0], [H[0] - 0.04, u.x + 2, 0, 'out', 20], [H[0] + 0.12, u.x - 12, 0, 'in', 0], [H[1] - 0.2, u.x - 6, 0], [H[1] - 0.04, u.x - 8, 0, 'out', 22], [H[1] + 0.12, u.x - 18, 0, 'in', 0], [H[2] - 0.14, u.x - 14, 0], [H[2] - 0.03, u.x - 16, 0, 'out', 30], [H[2] + 0.13, u.x - 28, 0, 'in', 0]], fl: [[0, 1]], W: W.map(h => h.id), T, H, up: 1.12, home: { at: 0.7, dur: 0.55, steps: 2 } });
}

// ================================================================ Foul's
const FLL_IN = { up: 80, ln: 95, dv: 17 };
function ffrUpPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, r] = jgBeat(F, a, FFR_BT.ffrUp), T1 = 1.36 + w, T2 = T1 + r, gy = sfkGy(a, g), X = g.x + FLL_IN.up, top = 206, go = T1 + 0.3, hi = T1 + 0.3 + (T2 - T1 - 0.3) * 0.62, D = T2 - 0.26, P = [[0.3, u.x, 0]], K = [[0.24, 'upP', 0.2], [0.9, 'upP', 0], [T1 - 0.07, 'upP2', 0.2, 'lin'], [T1, 'upO', 0.06, 'in'], [T1 + 0.12, 'upO2', 0.1, 'out'], [go - 0.02, 'upR', 0.12], [go + 0.12, 'upF', 0.12, 'out'], [D - 0.14, 'upF', 0], [D - 0.02, 'upT', 0.12], [D + 0.08, 'up', 0.09, 'in'], [T2 + 0.09, 'up', 0], [T2 + 0.24, 'upL', 0.1], [T2 + 0.4, 'upL', 0]];
  ffrGo(P, 0.3, T1 - 0.2, u.x, 0, X + 16, gy, 32); P.push([T1 - 0.07, X + 21, gy], [T1, X - 4, gy, 'in'], [T1 + 0.12, X + 4, gy], [go, X + 6, gy, 'lin'], [hi, g.x + 40, gy, 'out', top - 6], [D, g.x + FLL_IN.dv + 3, gy, 'out', top], [T2, g.x + FLL_IN.dv, gy, 'in', 17], [T2 + 0.09, g.x + FLL_IN.dv, gy, 'lin', 14], [T2 + 0.3, g.x + 52, gy, null, 0, 24]);
  sfkSet(F, a, K, [sfkB(a, T1, g, Object.assign({ ffU: 0 }, FFR_MD, { str: 0.7 })), sfkB(a, T2, g, Object.assign({ ffU: 1 }, FFR_HV, { wt: 14, str: 1.35, el: 'wind' }))], { P, fl: [[0, 1]], T: [T1, T2], go, D, past: true, home: { at: 0.72, dur: 0.75, steps: 5 } });
}
const FFR_PETS = ['cat', 'dog', 'cat2', 'dog2', 'cat'];
function ffrCatsPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 5), w = jgBeat(F, a, FFR_BT.ffrCats), T1 = 1.66 + w, T = ffrTimes(T1, ffrGaps(F, W, [0.3, 0.42, 0.56], [0.48, 0.58, 0.72])), K = [[0.24, 'ctA', 0.18], [0.36, 'ctA2', 0.07, 'in'], [0.5, 'ctA', 0.1, 'out'], [0.62, 'ctA2', 0.07, 'in'], [0.78, 'ctA', 0.1, 'out'], [0.94, 'ctB', 0.12, 'in'], [1.2, 'ctC', 0.2], [T[4], 'ctC', 0]], o = Math.floor(F.rng() * 4);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ffC: i, ranged: true, el: 'water' }, FFR_LT, { wt: 5, str: 0.46 }))), { P: [[0.94, u.x, 0], [1.2, u.x + 6, 0, 'step']], fl: [[0, 1]], T, open: 0.94, W: W.map(h => h.id), pet: W.map((_, i) => FFR_PETS[(i + o) % 4]), home: { at: 0.5, dur: 0.4 } });
}
// J: both boots go in; T: it comes down on everybody. S.px: where the puddle is
const FFR_PUD = 366;
function ffrPudPlan(F, a) {
  const u = a.actor, R = sfkRow(F), [w, r] = jgBeat(F, a, FFR_BT.ffrPud), J = 1.5 + w, T = J + r, X = Math.max(FFR_PUD, R.x1 + 96), gy = R.cy - u.y + 4, go = 0.86 + w, K = [[0.22, 'pdD', 0.18], [0.44, 'pdD', 0], [0.6, 'upP', 0.12], [go - 0.02, 'run', 0.14], [go + 0.06, 'pdA', 0.1, 'out'], [J - 0.2, 'pdA', 0], [J - 0.03, 'pdB', 0.12], [J + 0.06, 'pdC', 0.08, 'in'], [J + 0.4, 'pdC', 0], [T, 'pdD', 0.24]], P = [[0.44, u.x, 0], [0.6, u.x + 34, 0, 'step']];
  P.push([0.6 + (go - 0.6) * 0.5, u.x + 6, gy * 0.4, 'step'], [go, X + 64, gy * 0.8, 'step'], [lerp(go, J, 0.62), X + 18, gy, 'out', 112], [J, X, gy, 'in', 0]);
  sfkSet(F, a, K, F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)).map(h => sfkB(a, T, h, Object.assign({ crash: true, ranged: true, ffP: true, el: 'water' }, FFR_HV, { str: 1.15 }))), { P, fl: [[0, 1]], J, T, px: X, home: { at: 0.6, dur: 0.75, steps: 5 } });
}
// S.bat: when she meets each one. The third she doesn't look at
function ffrHailPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), [w, o] = jgBeat(F, a, FFR_BT.ffrHail), T = ffrTimes(1.5 + w, ffrGaps(F, W, [0.38, 0.5, 0.7], [0.5, 0.6, 0.76], [0.58, 0.72, 0.5][o])), B = T.map((t, i) => t - (i === 2 ? 0.34 : 0.26)), K = [[0.24, 'ctA', 0.18], [0.36, 'ctA2', 0.06, 'in'], [0.62, 'hlA', 0.2], [B[0] - 0.05, 'hlA', 0], [B[0], 'hlB', 0.06, 'in'], [B[0] + 0.08, 'hlC', 0.08, 'out']];
  const pre = (i, p) => K.push([B[i] - Math.min(0.2, (B[i] - B[i - 1]) * 0.42), p, 0.12, 'out'], [B[i] - 0.045, p, 0]); pre(1, 'hlD'); K.push([B[1], 'hlE', 0.05, 'in'], [B[1] + 0.08, 'hlF', 0.08, 'out']); pre(2, 'hlG'); K.push([B[2], 'hlH', 0.05, 'in'], [B[2] + 0.08, 'hlH', 0]); pre(3, 'hlA'); K.push([B[3], 'hlB', 0.05, 'in'], [B[3] + 0.1, 'hlC', 0.1, 'out'], [B[3] + 0.4, 'hlC', 0]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ffL: i, ranged: true, el: 'frost' }, i === 3 ? FFR_HV : FFR_LT, { str: i === 3 ? 0.9 : 0.6 }))), { P: [[0.36, u.x, 0], [0.62, u.x + 8, 0, 'step'], [B[0] - 0.05, u.x + 9, 0], [B[0], u.x - 6, 0, 'in'], [B[1], u.x - 12, 0, 'in'], [B[2], u.x - 4, 0, 'out'], [B[3] - 0.05, u.x + 2, 0], [B[3], u.x - 16, 0, 'in']], fl: [[0, 1]], T, bat: B, W: W.map(h => h.id), home: { at: 0.6, dur: 0.4, steps: 1 } });
}
// a salute, and then she fences. The last has the rest of her behind it, and she goes by
function ffrGardePlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, ...G] = jgBeat(F, a, FFR_BT.ffrGarde), T = ffrTimes(1.62 + w, G), gy = sfkGy(a, g), X = g.x + FLL_IN.ln, P = [[0.52, u.x, 0]], K = [[0.22, 'gdS', 0.18, 'out'], [0.38, 'gdS', 0], [0.5, 'gdS2', 0.08, 'in'], [0.6, 'gdS2', 0], [0.76, 'gdG', 0.14], [T[0] - 0.24, 'gdG', 0], [T[0] - 0.1, 'gdP', 0.13, 'out'], [T[0] - 0.05, 'gdP2', 0.05, 'lin'], [T[0], 'gdL', 0.05, 'in'], [T[0] + 0.09, 'gdL2', 0.08, 'out']];
  ffrGo(P, 0.6, T[0] - 0.22, u.x, 0, X + 26, gy, 26); P.push([T[0] - 0.05, X + 24, gy], [T[0], X, gy, 'in'], [T[0] + 0.12, X + 9, gy, 'out']);
  [1, 2].forEach(i => { const k = Math.min(0.12, G[i - 1] * 0.32); K.push([T[i] - k, i === 1 ? 'gdK' : 'gdP', k * 0.9, 'out'], [T[i] - 0.045, i === 1 ? 'gdK' : 'gdP2', 0.05, 'lin'], [T[i], i === 1 ? 'gdH' : 'gdL', 0.045, 'in'], [T[i] + 0.09, i === 1 ? 'gdK' : 'gdL2', 0.09, 'out']); P.push([T[i] - 0.05, X + 14, gy], [T[i], X - (i === 1 ? 12 : 3), gy, 'in'], [T[i] + 0.12, X + 9, gy, 'out']); });
  const L = T[3], k = Math.min(0.36, G[2] - 0.16); K.push([L - k + 0.1, 'gdP', 0.12, 'out'], [L - 0.07, 'gdP2', Math.max(0.05, k - 0.2), 'lin'], [L, 'gdF', 0.06, 'in'], [L + 0.12, 'gdF', 0], [L + 0.3, 'gdE', 0.14, 'out']); P.push([L - 0.07, X + 28, gy], [L, X - 6, gy, 'in']);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, g, Object.assign({ ffN: i }, i === 3 ? FFR_HV : FFR_LT, { str: [0.42, 0.42, 0.42, 1.0][i] }))), { P, fl: [[0, 1]], T, home: { at: 0.7, dur: 0.8, steps: 6 } });
}

// ================================================================ changing places
// the outgoing one's pulled in off their feet; the other comes out of the other door and onto the deck. a.ff2: the one whose act it isn't (fairfoul-fx.js draws them as if it were)
const FFR_DOOR = { fair: 483, foul: 529 }, FFR_END = { fair: 432, foul: 580 }, FFR_BY = 178;          // (their doors, their ends of the beam, and how far it is above the deck: js/weatherhouse.js has the house in the same place)
function ffrSides(F, a, me, it, o = {}) { a.sf = Object.assign({}, o, { P: me.P, fl: me.fl || [[0, 1]], home: me.home || { at: 0, dur: 0.01 }, K: me.K, vis: me.vis }); jgLead(a, me.K); a.move = Object.assign({}, a.move, { tail: me.tail || [], end: o.end }); a.ff2 = it ? { u: it.u, sf: Object.assign({}, o, { P: it.P, fl: it.fl || [[0, 1]], home: it.home || { at: 0, dur: 0.01 }, K: it.K, vis: it.vis }), lead: it.K.slice().sort((p, q) => p[0] - q[0]), tail: it.tail || [] } : null; }
// t0: when it goes. vis: [when they start to fade in, when they're all there] or, going in, [.., ..] the other way (js/foes/fairfoul.js reads it)
const ffrInPath = (u, t0, x = u.x, gy = 0, z = 0) => { const k = u.kind, e = FFR_END[k], d = FFR_DOOR[k], y = FFR_BY - u.y; return { P: [[t0, x, gy, null, z], [t0 + 0.08, x + 10, gy, 'out', z + 5], [t0 + 0.44, e, y, 'inOut', 0, z ? 10 : 46], [t0 + 0.52, e, y], [t0 + 0.72, d, y, 'in']], K: [[t0 + 0.08, 'yk', 0.08, 'in'], [t0 + 0.44, 'yk', 0], [t0 + 0.54, 'hurt', 0.08], [t0 + 0.74, 'yk', 0.1]], vis: [t0 + 0.62, t0 + 0.72, 0] }; };
const ffrOutPath = (u, t0, x = u.x, gy = 0) => { const k = u.kind, e = FFR_END[k], d = FFR_DOOR[k], y = FFR_BY - u.y, f = k === 'fair', t2 = t0 + 0.34, t3 = t2 + (f ? 0.42 : 0.62); return { P: [[t0, d, y], [t0 + 0.2, e, y, 'out'], [t2, e, y, 'lin'], [t3, x, gy, f ? 'in' : 'inOut', 0, f ? 54 : 74]], K: [[t0, 'hurt', 0], [t0 + 0.12, 'idle', 0], [t2 - 0.02, 'hpA', 0.12], [t2 + 0.1, f ? 'hpB' : 'fly', 0.1, 'out'], [t3 - 0.03, f ? 'hpB' : 'fly', 0], [t3 + 0.05, 'hpC', 0.07, 'in'], [t3 + 0.16, 'hpC', 0], [t3 + 0.4, 'idle', 0.22]], vis: [t0, t0 + 0.08, 1], land: t3 }; };
function ffrTurnOver(F, inn, out) { const o = out || ffrOther(F, inn); inn.off = inn.ffIn = inn.passive = false; inn.next = o && o.next < 1e4 ? Math.max(F.now, o.next) : F.now + 100 / inn.spd; if (o) { o.off = o.ffIn = o.passive = true; o.next = 1e5; o.ffInT = F.t; } F.ffOutK = inn.kind; }
function ffrSwapPlan(F, a) {
  const u = a.actor, o = ffrOther(F, u), up = u.kind === 'foul', A = ffrOutPath(u, 0.42), B = o && !o.down ? ffrInPath(o, 0.14) : null; ffrSides(F, a, A, B ? Object.assign({ u: o }, B) : null, { swap: true, go: 0.14, land: A.land, end: A.land + 0.34 }); a.sf.swapUp = up;
}
// the needle: n steps, and why
function ffrDial(F, n, by) { const was = F.ffDial, v = clamp(was + n, -FFR_MAX, FFR_MAX); if (v === was || F.ffFree) return; F.ffDial = v; fightEmit(F, 'ffrDial', { unit: ffrOut(F), was, to: v, by }); }

// ---------------------------------------------------------------- the moves
const FFR_ONE = [{ at: 1.6, input: 'guard', wt: 10, str: 1, big: true, keys: [] }], ffrBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, FFR_ONE[0], { at: 1.2 + i * 0.4 })), FFR_ROW = { spread: 'row', mix: true, wild: true };
const ffrMv = (who, name, prep, n, o) => Object.assign({ name, who, ranged: true, delay: 1.1, camTall: 150, prep, lead: [], blows: n > 1 ? ffrBare(n) : FFR_ONE }, o);
Object.assign(MOVES, {
  ffrDeck: ffrMv('fair', 'Deckchair', ffrDeckPlan, 3, { tail: [[0.4, 'dcF2', 0], [0.66, 'dcU', 0.2], [0.94, 'stroll', 0.2], [1.5, 'stroll', 0], [1.72, 'idle', 0.2]], end: 1.74 }),
  ffrGlory: ffrMv('fair', 'Glorious', ffrGloryPlan, 1, { tail: [[0.4, 'glC', 0], [0.66, 'glD', 0.2], [0.9, 'glD', 0], [1.14, 'idle', 0.22]], end: 1.2 }),
  ffrHat: ffrMv('fair', 'Boater', ffrHatPlan, 1, { tail: [[0.16, 'boS', 0.14], [0.56, 'boS', 0], [0.63, 'boH', 0.06, 'in'], [0.92, 'boH', 0], [1.2, 'idle', 0.24]], end: 1.4 }),
  ffrCone: ffrMv('fair', 'Ice Cream', ffrConePlan, 2, Object.assign({ tail: [[0.6, 'icB', 0], [0.86, 'stroll', 0.2], [1.2, 'idle', 0.26]], end: 1.24 }, FFR_ROW)),
  ffrBall: ffrMv('fair', 'Beach Ball', ffrBallPlan, 3, Object.assign({ delay: 1.2, camTall: 190, tail: [[0.14, 'blS2', 0], [0.4, 'blQ', 0.2], [0.7, 'stroll', 0.2], [1.24, 'idle', 0.24]], end: 1.28 }, FFR_ROW)),
  ffrUp: ffrMv('foul', 'Up', ffrUpPlan, 2, { delay: 1.2, camTall: 230, tail: [[0.09, 'up', 0], [0.24, 'upL', 0.1], [0.44, 'upL', 0], [0.64, 'upL2', 0.18], [0.78, 'walk', 0.14], [1.4, 'walk', 0], [1.64, 'idle', 0.22]], end: 1.66 }),
  ffrCats: ffrMv('foul', 'Cats and Dogs', ffrCatsPlan, 5, Object.assign({ delay: 1.2, camTall: 220, tail: [[0.4, 'ctC', 0], [0.9, 'idle', 0.4]], end: 1.0 }, FFR_ROW)),
  ffrPud: ffrMv('foul', 'Puddle', ffrPudPlan, 1, { delay: 1.2, camTall: 240, spread: 'row', carryAll: true, tail: [[0.56, 'pdD', 0], [0.7, 'walk', 0.14], [1.32, 'walk', 0], [1.56, 'idle', 0.22]], end: 1.6 }),
  ffrHail: ffrMv('foul', 'Hail', ffrHailPlan, 4, Object.assign({ tail: [[0.2, 'hlC', 0], [0.5, 'gdE', 0.22], [0.8, 'gdE', 0], [1.06, 'idle', 0.24]], end: 1.1 }, FFR_ROW)),
  ffrGarde: ffrMv('foul', 'En Garde', ffrGardePlan, 4, { tail: [[0.12, 'gdF', 0], [0.3, 'gdE', 0.14, 'out'], [0.7, 'gdE', 0], [0.84, 'walk', 0.12], [1.46, 'walk', 0], [1.7, 'idle', 0.22]], end: 1.72 }),
  ffrSwap: { name: 'Changing Places', who: 'fair', ranged: true, bare: true, hint: 'One goes in, and the other comes out', delay: 0.4, noCounter: true, prep: ffrSwapPlan, lead: [], blows: [], tail: [], end: 1.5 },
});

// ---------------------------------------------------------------- their minds
const FFR_OWN = { fair: [['ffrDeck', 1.1], ['ffrGlory', 1], ['ffrHat', 1], ['ffrCone', 1], ['ffrBall', 1.1]], foul: [['ffrUp', 1.1], ['ffrCats', 1], ['ffrPud', 0.9], ['ffrHail', 1], ['ffrGarde', 1.1]] };
function ffrAi(F, u) { if (typeof ffr2Ai === 'function' && F.ffHalf) { const id = ffr2Ai(F, u); if (id) return id; } if (!u.mem.n) return sfkSay(u, u.kind === 'fair' ? 'ffrDeck' : 'ffrUp'); return sfkPick(F, u, FFR_OWN[u.kind]); }
const FFR_KIT = { boss: true, hp: 12200, stagger: 100, immune: ['sleep', 'frozen', 'confused', 'doom'], pulNo: true, sfkNo: true, trNo: true, ai: ffrAi };
KITS.fair = Object.assign({}, FFR_KIT, { name: 'Fair', title: 'Fair and Foul', art: 'fair', halfBar: 1, stats: { str: 50, mag: 70, def: 30, res: 30, spd: 40, eva: 0 }, weak: ['frost'], resist: ['fire'], pickY: 58, moves: ['ffrDeck', 'ffrGlory', 'ffrHat', 'ffrCone', 'ffrBall', 'ffrSwap'] });
KITS.foul = Object.assign({}, FFR_KIT, { name: 'Foul', art: 'foul', halfBar: 2, stats: { str: 50, mag: 70, def: 30, res: 30, spd: 40, eva: 0 }, weak: ['fire'], resist: ['water'], pickY: 58, moves: ['ffrUp', 'ffrCats', 'ffrPud', 'ffrHail', 'ffrGarde'] });

// ---------------------------------------------------------------- the rule
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), A = F.units.find(u => u.kind === 'fair'), B = F.units.find(u => u.kind === 'foul'); F.ffOn = !!(A && B); if (!F.ffOn) return F; F.ffHalf = F.ffFree = F.ffRain = false; F.ffDial = def.ffDial != null ? def.ffDial : 2; F.ffTurns = 0; const out = def.ffOut === 'foul' ? B : A, inn = out === A ? B : A; if (def.ffOut === 'foul' && def.ffDial == null) F.ffDial = -2;
    for (const u of [A, B]) { u.x = FFR_HOME; u.y = FIGHT_Y; u.minHp = Math.ceil(u.hpMax * FFR_FLOOR); if (def.ffHp) u.hp = Math.max(u.minHp, Math.round(u.hpMax * def.ffHp)); if (def.ffHps) u.hp = Math.max(u.minHp, Math.round(u.hpMax * def.ffHps[u === A ? 0 : 1])); if (def.ffHalf) u.ffHalf = true; } F.ffHalf = !!def.ffHalf; ffrTurnOver(F, out, inn); out.next = Math.min(out.next, F.now + 100 / out.spd); if (def.ffFree && typeof ffrFree === 'function') ffrFree(F); return F;
  };
  // magic turns it, once for each thing somebody does
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    const a = F.act, r = fh0.apply(this, arguments); if (F.ffOn && !F.ffFree && ffrIs(u) && dmg > 0 && a && a.actor && a.actor.side === 'hero' && !a.ffTurned) { const b = a.blows && a.blows[Math.min(a.bi || 0, a.blows.length - 1)], el = (b && b.def.el) || a.move.el, d = FFR_TURN[el]; if (d) { a.ffTurned = true; ffrDial(F, d * (a.actor.kind === 'mage' ? 2 : 1), el); } }
    if (F.ffOn && !F.ffFree && ffrIs(u) && !u.ffIn && u.hp <= u.minHp && ffrIn(F) && ffrAble(u) && dmg > 0) { const s = u.kind === 'fair' ? -1 : 1; if (F.ffDial * s <= 0) ffrDial(F, s - F.ffDial, 'tired'); }          // (they've had enough: straight in, and the other one can come out)
    return r;
  };
  // and with nobody to do it, a clean block does
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const his = F.ffOn && !F.ffFree && ffrIs(a.actor) && !b.ffSeen; if (his) b.ffSeen = true; const r = fr0.apply(this, arguments); if (his && b.grade === 'clean' && b.key !== 'dodge' && !a.ffTurned && !ffrMage(F)) { a.ffTurned = true; ffrDial(F, a.actor.kind === 'fair' ? -1 : 1, 'block'); } return r; };
  // whoever's in has their feet up
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, mine = F.ffOn && a && ffrIs(a.actor) && !a.free; if (mine && !F.ffFree) { const q = ffrIn(F); if (q) { const n = Math.min(q.hpMax - q.hp, Math.round(q.hpMax * FFR_REST)); if (n > 0) { q.hp += n; fightEmit(F, 'heal', { unit: q, heal: n, ffRest: true }); } } F.ffTurns++; } if (mine && typeof ffrAfter === 'function') ffrAfter(F, a); return fe0.apply(this, arguments);
  };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    if (F.ffOn) for (const u of F.units) if (u.ffIn && !u.off) u.off = true;          // (tools/film.html brings everybody out who is off)
    if (F.ffOn && !F.over && !F.script && !F.ffFree) {
      const o = ffrOut(F), q = ffrIn(F), H = F.living('hero'), go = (u, id) => { fightStart(F, u, id, H[0]); if (F.act) { F.act.free = true; F.act.hasted = true; } };
      if (o && H.length) { const id = typeof ffrScene === 'function' && ffrAble(o) && ffrScene(F, o, q); if (id) return go(o, id); if (q && ffrAble(o) && (F.ffDial > 0 ? 'fair' : F.ffDial < 0 ? 'foul' : o.kind) !== o.kind) { ffrTurnOver(F, q, o); return go(q, 'ffrSwap'); } }
    } return nt0.apply(this, arguments);
  };
}

// (to try them: tools/film.html?fight=fair or foul, fairAct and foulAct with three of you, fairHalf just over half, fairPair after it, fairLow just before the last of it, fairFree after that. A 1 on the end: the same alone)
{
  const load = () => {
    const E = [{ kind: 'fair', x: FFR_HOME, y: FIGHT_Y }, { kind: 'foul', x: FFR_HOME, y: FIGHT_Y }], base = { name: 'Fair and Foul', field: 'opensea', act: 1, area: 5, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: E }, f = (n, o) => { FIGHTS[n + '1'] = Object.assign({}, base, o); FIGHTS[n] = typeof withParty === 'function' ? withParty(FIGHTS[n + '1'], [{ kind: 'mage' }, { kind: 'duelist' }], []) : FIGHTS[n + '1']; };
    f('fairAct', {}); f('foulAct', { ffOut: 'foul' }); f('fairHalf', { ffHp: 0.505 }); f('fairPair', { ffHp: 0.48, ffHalf: true }); f('foulPair', { ffHp: 0.48, ffHalf: true, ffOut: 'foul' }); f('fairLow', { ffHp: 0.155, ffHalf: true }); f('fairFree', { ffHp: 0.13, ffHalf: true, ffFree: true }); f('fairFloor', { ffHps: [0.05, 0.8] });
    FIGHTS.fair = FIGHTS.fairfoul = FIGHTS.fairAct1; FIGHTS.foul = FIGHTS.foulAct1; FIGHTS.fairfoulAct = FIGHTS.fairAct; FIGHTS.fairfoulHalf = FIGHTS.fairHalf; FIGHTS.fairfoulLow = FIGHTS.fairLow;
    SFK_STAT.push((F, u, add) => { if (!F.ffOn || !ffrIs(u) || F.ffFree) return; if (!u.ffIn) { if (u.kind === 'fair' && F.ffDial > 0) add('ffrSun', F.ffDial); if (u.kind === 'foul' && F.ffDial < 0) add('ffrRain', -F.ffDial); if (F.ffDial === 0) add('ffrMid'); if (u.hp <= u.minHp) add('ffrBeam'); } });
    // (it's worth bringing out whoever has more left, and it's no use at all hitting somebody who can't go any lower)
    SFK_AUTO.push((F, u, id, m, t) => { if (!F.ffOn || F.ffFree || !ffrIs(t)) return 0; const q = ffrIn(F); if (!q) return 0; const d = FFR_TURN[m.el] || 0, to = d * (t.kind === 'fair' ? -1 : 1), k = clamp((ffrFrac(q) - ffrFrac(t)) * 80, -18, 18) + (t.hp <= t.hpMax * 0.09 ? 12 : 0); return d ? to * k * (u.kind === 'mage' ? 1 : 0.6) : 0; });
    sfkGloss([
      { id: 'ffrSun', name: 'Fine', icon: 'ffrSun', short: 'Fair is out until the dial turns this many steps and one more.', full: 'The dial on the house shows who is outside. Fire and light turn it toward Fair. Water, frost, storm and wind turn it toward Foul. Sophie\'s spells turn it two steps, and any other fighter\'s turn it one. If Sophie is not on the field, a clean block turns it one step away from the attacker. When it passes the middle, Fair and Foul change places. The one indoors cannot be hit and heals 3% of their HP after each turn of the one outside.' },
      { id: 'ffrRain', name: 'Wet', icon: 'ffrRain', short: 'Foul is out until the dial turns this many steps and one more.', full: 'The dial on the house shows who is outside. Fire and light turn it toward Fair. Water, frost, storm and wind turn it toward Foul. Sophie\'s spells turn it two steps, and any other fighter\'s turn it one. If Sophie is not on the field, a clean block turns it one step away from the attacker. When it passes the middle, Fair and Foul change places. The one indoors cannot be hit and heals 3% of their HP after each turn of the one outside.' },
      { id: 'ffrMid', name: 'Changeable', icon: 'ffrMid', short: 'The dial is in the middle. One more step and they change places.', full: 'The dial on the house is in the middle, so whoever is out stays out for now. One step toward the other side and they change places.' },
      { id: 'ffrBeam', name: 'Same Beam', icon: 'ffrBeam', short: 'HP cannot drop further while their partner has over 15% HP.', full: 'Fair and Foul are on the same beam, and neither can be defeated while the other is still standing on the other end. At 5% HP the one outside goes in, and the other comes out. Both have to be at 15% HP or less to fall.' },
    ]);
  }; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
