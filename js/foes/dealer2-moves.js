'use strict';
// THE DEALER's ultimate, FULL HOUSE (docs/plan/56-three-more-secret-bosses.md, section 2, step 3). The rest of his rules: dealer-moves.js
// (loaded first). What is drawn and heard: dealer2-fx.js.
//
// Once, on his first turn at half health or less (mem.dlFull). He throws the whole deck straight up. The cards come down standing and build a
// hall of cards round the stage (F.dlHs), with one lamp over his table. Then he flicks single cards at the walls: the part that is hit leans,
// lets go, and slides down onto one of them. Each of them once, in any order, then each of them again from the other side, and the roof last, on
// whoever has the most chips. Everything it does goes into the pot in full (dealer-moves.js, fightHurt). He lays two cards as it ends.
// What is left of the hall, and the lamp, stay until the fight is over.

const DL_HOUSE = { toss: 0.82, build: 1.2, row: 0.28, lamp: 2.95, first: 4.55, lean: 0.72, slide: 0.36, flick: 0.3, round: 1.45, roof: 1.9 };          // (from the start: the deck goes up, the cards come down, the lamp, the first hit. Before each hit: how long that part leans, how long it slides, the flicked card in the air. Between the two rounds; before the roof)
DL_BEATS.dlHouse = [[0.8, 1.15], [1.15, 0.8], [0.95, 0.95]];          // (between two of them in a round)
if (typeof dlPoseAdd === 'function') {
  const A = (n, o) => dlPoseAdd(n, o), W = (n, o) => Object.assign({}, DL_POSES[n], o), both = { dk: 0, face: 0 };
  A('fSq', Object.assign({ ff: 6, fb: -5, drop: 1, lean: 2, tip: 10, rEx: 4, rEy: -19, rHx: 10, rHy: -22, wa: -80, lEx: 5, lEy: -19, lHx: 11, lHy: -21, dk: 1, dka: -90, face: 4 }));
  A('fDip', W('fSq', { ff: 10, fb: -8, drop: 8, lean: 5, tip: 14, rEx: 2, rEy: -14, rHx: 7, rHy: -9, lEx: 3, lEy: -14, lHx: 8, lHy: -9 }));
  A('fUp', Object.assign({}, both, { ff: 7, fb: -6, drop: -3, lean: -2, tip: -24, rEx: 5, rEy: -37, rHx: 8, rHy: -46, wa: -90, lEx: 1, lEy: -37, lHx: 3, lHy: -46 }));
  A('fSee', Object.assign({}, both, { ff: 6, fb: -5, drop: 0, lean: -2, tip: -22, rEx: 6, rEy: -24, rHx: 13, rHy: -27, wa: -30, lEx: -5, lEy: -24, lHx: -11, lHy: -27 }));
  A('fSee2', W('fSee', { tip: -14, rHy: -24, lHy: -24, drop: 1 }));
  A('fSure', Object.assign({}, both, { ff: 6, fb: -5, drop: 0, lean: 0, tip: 4, rEx: 4, rEy: -21, rHx: 8, rHy: -19, wa: -60, lEx: 3, lEy: -20, lHx: 6, lHy: -20, cd: 1, face: 2 }));
  A('fBig0', Object.assign({}, both, { ff: 9, fb: -8, drop: 9, lean: 3, tip: 6, rEx: -4, rEy: -16, rHx: -5, rHy: -8, wa: 110, lEx: 4, lEy: -19, lHx: 8, lHy: -18, cd: 1 }));
  A('fBig1', Object.assign({}, both, { ff: 8, fb: -7, drop: -3, lean: -3, tip: -26, rEx: 5, rEy: -37, rHx: 7, rHy: -47, wa: -90, lEx: -2, lEy: -19, lHx: -5, lHy: -14, cd: 0 }));
  A('fDuck', Object.assign({}, both, { ff: 8, fb: -7, drop: 4, lean: 3, tip: 14, rEx: 5, rEy: -22, rHx: 5, rHy: -32, wa: -120, lEx: 3, lEy: -20, lHx: 6, lHy: -20, face: 4 }));          // (a hand on his hood while it all comes down)
}
function dlHousePlan(F, a) {
  const D = DL_HOUSE, u = a.actor, G = dlBeat(F, a), on = [...new Set(a.blows.map(b => b.tgt))].filter(Boolean), n = on.length, B = a.blows.slice(0, 2 * n).concat(a.blows[a.blows.length - 1]), mix = L => L.map(x => [F.rng(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const order = mix(on).concat(mix(on)), last = dlTop(F) || on.slice().sort((p, q) => q.hp - p.hp)[0]; let L = a.t0 + D.first;
  // (the arm is all in the lead: one hit can still be on its way down when he flicks at the next)
  const K = [[0.3, 'fSq', 0.28], [0.6, 'fDip', 0.28], [D.toss, 'fUp', 0.14, 'in'], [1.1, 'fUp', 0], [1.5, 'fSee', 0.36], [2.3, 'fSee2', 0.6], [2.75, 'fSee', 0.4], [3.25, 'fSure', 0.36]], hands = ['High', 'Mid', 'Low'];
  B.forEach((b, i) => {
    const end = i === B.length - 1; b.i = i; b.L = b.L0 = L; b.tgt = end ? last : order[i]; b.def = Object.assign({}, end ? a.move.blows[a.move.blows.length - 1] : b.def, { keys: [], dlSide: end ? 0 : i < n ? -1 : 1 });
    const f = L - a.t0 - (end ? D.lean + 0.24 : D.lean) - D.flick, h = hands[i % 3];
    if (end) K.push([f - 0.5, 'fSure', 0.3], [f - 0.14, 'fBig0', 0.32], [f, 'fBig1', 0.12, 'in'], [f + 0.5, 'fBig1', 0], [f + 0.85, 'fDuck', 0.3]);
    else K.push([f - 0.13, 'd' + h + '0', 0.22], [f, 'd' + h + '1', 0.11, 'in'], [f + 0.14, 'd' + h + '1', 0]);
    b.dlFl = a.t0 + f; L += i === B.length - 2 ? D.roof : i === n - 1 ? D.round : G[i % 2];
  });
  a.blows = B; a.target = B[0].tgt; a.move = Object.assign({}, a.move, { lead: K }); dlOpen(F, a);
  F.dlHs = { t0: a.t0, blows: B, roof: B[B.length - 1] };
}
MOVES.dlHouse = {
  name: 'Full House', who: 'dealer', ranged: true, delay: 1.3, spread: 'row', mix: true, plan: dlHousePlan, noCounter: true, lead: [[0.5, 'fSq', 0.4]],
  blows: [0, 1, 2, 3, 4, 5, 6].map(i => ({ at: 4.55 + i, input: 'guard', wt: i > 5 ? 14 : 8, str: i > 5 ? 1.35 : 0.72, big: true, dl: i > 5 ? 'roof' : 'sheet', keys: [] })),
  tail: [[0.7, 'fDuck', 0], [1.05, 'fSee2', 0.32], [1.45, 'sTurn', 0.26], [1.68, 'sLay', 0.2], [1.8, 'sLaid', 0.1], [1.95, 'sLaid', 0], [2.25, 'idle', 0.28]], end: 2.25,
};
KITS.dealer.moves.push('dlHouse');
{
  const ai0 = KITS.dealer.ai;
  KITS.dealer.ai = function (F, u) { if (!u.mem.dlFull && !F.dlTry && u.hp <= u.hpMax / 2) { u.mem.dlFull = true; return (u.mem.last = 'dlHouse'); } return ai0(F, u); };
  const up0 = fightUpdate;
  fightUpdate = function (F) {          // (two new cards on the table as it ends)
    const a = F.act; if (a && a.id === 'dlHouse' && F.dlSeat && a.done && !a.dlNew && F.t >= a.lastL + 1.76) { a.dlNew = true; dlNewCard(F); fightEmit(F, 'dlLaid', { unit: a.actor, suit: dlCards(F).join(',') }); }
    return up0(F);
  };
}

// ---------------------------------------------------------------- (step 6) the auto-battle, round the pot
// How well each fighter has guarded his blows this fight (CLEAN, in time, missed; one of each to start, so a fresh fighter is an even bet).
// The pot is worth to the party what its next Showdown is likely to do: a CLEAN block sends it all into him, a miss sends it into whoever
// has the most chips (and felling them is worse than the HP). So the chips should go to the best guarder, a big hit waits while a poor
// guarder would end up holding a big pot, and a poor guarder holding it folds (Brace).
{
  const on0 = KITS.dealer.onLand; KITS.dealer.onLand = function (F, a, b, r) {
    const t = b.tgt || a.target; if (t && t.side === 'hero' && b.input && b.input !== 'auto' && r && r.g) { const G = t.dlG = t.dlG || { c: 1, g: 1, m: 1 }; G[r.g === 'clean' ? 'c' : r.inTime ? 'g' : 'm']++; }
    return on0.apply(this, arguments);
  };
}
const dlRate = u => { const G = u.dlG || { c: 1, g: 1, m: 1 }, n = G.c + G.g + G.m; return { c: G.c / n, m: G.m / n }; };
// what a Showdown at T with P in the pot is worth to the party (in HP, his and theirs)
function dlPotWorth(F, T, P) {
  if (!T || P <= 0) return 0;
  const R = dlRate(T), hit = Math.min(P, Math.round(T.hpMax * DL_CAP));
  return R.c * P - R.m * (hit * 1.5 + (hit >= T.hp ? T.hpMax * 0.6 : 0));
}
// the seats as they would be with n more of u's chips in (or u folded)
function dlTopWith(F, u, n, fold) {
  const L = dlIn(F).filter(h => !(fold && h === u)).concat(!fold && n > 0 && F.dlFold.has(u.id) ? [u] : []), seat = h => dlSeatOf(F, h) + (h === u && !fold ? n : 0);
  return L.length ? L.slice().sort((a, b) => seat(b) - seat(a) || b.hp - a.hp || a.id - b.id)[0] : null;
}
function dlAuto(F, u, id, m, t) {
  if (!F.dlSeat || !dlOf(F) || !m || m.ally || !t || t.side !== 'enemy' || u.side !== 'hero') return 0;
  const add = Math.round(autoDamage(F, u, m, t).dmg * DL_SHARE); if (add <= 0) return 0;
  const now = dlPotWorth(F, dlTop(F), F.dlPot), then = dlPotWorth(F, dlTopWith(F, u, add, false), F.dlPot + add);
  return (then - now) * 0.6;
}
// Brace as folding: worth what moving the Showdown off this fighter (and taking their chips out) is worth, when it's theirs to take
function dlBraceV(F, u) {
  if (!F.dlSeat || !dlOf(F) || u.side !== 'hero' || F.dlFold.has(u.id) || dlTop(F) !== u || F.dlPot <= 0) return -1;
  const gain = dlPotWorth(F, dlTopWith(F, u, 0, true), F.dlPot - dlSeatOf(F, u)) - dlPotWorth(F, u, F.dlPot);
  return gain > 0 ? gain * 0.8 : -1;
}
