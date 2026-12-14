'use strict';
// THE SECRET BOSS, FORM 3: BOTH HANDS (plan 51, section 6): the rules and the blows, data only (tools/check.js loads this in Node). Loads after
// nobody2-moves.js. How it looks: js/foes/nobody3.js (the black metal) and nobody3-big.js.
//
// THE BLACK METAL. Under the cloth there is a bar with no shape of its own. It turns into the weapon of whoever hit him last, only much too big, and that
// is what he uses next. u.mem.metal: { k: whose ('hero' ..), was, t }. A heal, a Brace, burn and bleed don't change it, and neither does a hit he leaned away from.
//   nobBare      the cloth comes off it (his first turn in this form; no blow)
//   nobBig       Too Big (the hero's): he can't lift it. So he kicks it over on the lot of you, slides down it, a boot for each | jumps on the handle, and the
//                other end comes up under you | and catches it, and swings it after all: through the road, because he still can't lift it
//   nobMay       May I? (Simon's): he asks you to dance | faster | and up on the end of it
//   nobUp        Going Up (Tess's): he lies down and draws it with his feet. Fence posts | he gets on the last one, and you are on the front of it | down again
//   nobHang      Hang In There (Celestia's): round the pole, boots out | you by the collar on the end of it | and he has a go on the lantern
//   nobCut       The Last Cut, and this time he draws it
//   nobBook      Read It to Me (Sophie's): he boots at you whatever falls out of it | more of that | and shuts it, with you in it
const NB3_KINDS = ['hero', 'mage', 'duelist', 'archer', 'healer'], NB3_MOVE = { hero: 'nobBig', mage: 'nobBook', duelist: 'nobMay', archer: 'nobUp', healer: 'nobHang' };
function nobMetal(F, u, k) {
  const M = u.mem.metal; if (!NB3_KINDS.includes(k) || M && M.k === k) return; u.mem.metal = { k, was: M ? M.k : null, t: F.t }; if (F.nobBare) fightEmit(F, 'nobMetal', { unit: u, k });
}
{
  const f3 = nobForm3; nobForm3 = function (F) { const G = F.nobFake, by = G && G.by && G.by.kind; f3(F); nobMetal(F, nobOf(F), NB3_KINDS.includes(by) ? by : 'hero'); };
  const em0 = fightEmit; fightEmit = function (F, type, o) {
    const a = o && o.act, u = a && a.target; if (type === 'land' && a && a.actor.side === 'hero' && u && u.side === 'enemy' && KITS[u.kind].form === 3 && KITS[u.kind].art === 'nobody' && !o.evaded && o.dmg > 0) nobMetal(F, u, a.actor.kind); return em0(F, type, o);
  };
}
// TOO BIG. Seconds from the start: he tries to lift it, he boots it, it lands; then the first of you, and one every BIG.gap; e: the last of those; S: both
// feet on the handle; W: the swing
const BIG = { kick: 2.0, fall: 3.1, on: 3.72, boot: 4.3, gap: 0.5, jump: 0.3, air: 1.35, grab: 1.02, go: 1.42, swing: 1.74 };
function nobBigPlan(F, a) {
  const D = a.move.blows, R = nobFront(F, a), n = R.length, G = BIG, e = G.boot + G.gap * (n - 1), S = e + G.jump + G.air, W = S + G.swing, B = [], K = []; a.nb = { id: 'big', own: true, R, e, S, W };
  const all = (d, t) => R.forEach((h, i) => B.push(nobMk(a, D[d], t + 0.001 * i, h)));
  all(0, G.fall); R.forEach((h, i) => B.push(nobMk(a, D[1], G.boot + G.gap * i, h))); all(2, S); all(3, W);
  K.push([0.18, 'tbTurn', 0.16], [0.2, 'tbTurnB', 0.02], [0.45, 'tbHug', 0.22], [0.6, 'tbHug', 0], [0.82, 'tbHeave', 0.2], [1.1, 'tbHeave', 0], [1.2, 'tbHug', 0.08, 'in'], [1.36, 'tbLook', 0.16], [1.42, 'tbRound', 0.06], [1.68, 'tbRound', 0], [1.7, 'tbRoundB', 0.02], [1.8, 'tbKickW', 0.12], [1.92, 'tbKickW', 0], [G.kick, 'tbKick', 0.08, 'in'], [G.kick + 0.2, 'tbKick', 0], [G.kick + 0.5, 'tbWatch', 0.28], [G.fall, 'tbWatch', 0], [G.fall + 0.14, 'tbCr', 0.12], [G.fall + 0.3, 'tbHop', 0.14, 'out'], [G.on, 'tbSl', 0.2]);
  R.forEach((h, i) => { const t = G.boot + G.gap * i, p = i % 2 ? 'tbK2' : 'tbK1'; K.push([t - 0.26, 'tbSl', 0.1], [t - 0.1, p + 'w', 0.14], [t, p, 0.08, 'in'], [t + 0.12, p, 0]); });
  K.push([e + G.jump - 0.04, 'tbCr', 0.14], [e + G.jump + 0.1, 'tbUp', 0.12, 'out'], [e + G.jump + 0.3, 'tbTuck', 0.16], [S - 0.52, 'tbTuck', 0], [S - 0.36, 'tbSee', 0.14], [S - 0.1, 'tbSee', 0], [S, 'tbStamp', 0.1, 'in'], [S + 0.24, 'tbStamp', 0], [S + 0.5, 'tbWait', 0.22], [S + G.grab - 0.16, 'tbWait', 0], [S + G.grab, 'tbCt', 0.12], [S + G.grab + 0.16, 'tbWd', 0.14, 'out'], [S + G.go, 'tbWd', 0], [S + G.go + 0.17, 'tbSwA', 0.17, 'in'], [W, 'tbSw', 0.15, 'lin']);
  nobSet(a, B, K);
}
Object.assign(MOVES, {
  nobBare: { name: 'No More Cloth', who: 'nobody', reach: 26, delay: 1.1, ranged: true, bare: true, prep: F => { F.nobBare = F.t; },
    lead: [[0.28, 'bcUp', 0.26, 'out'], [0.5, 'bcUp', 0], [0.66, 'bcSw', 0.14, 'in'], [0.68, 'bcSwB', 0.02], [0.86, 'bcPl', 0.16, 'in'], [1.05, 'bcPl', 0], [1.28, 'bcTk', 0.2], [1.42, 'bcTk', 0], [1.5, 'bcYkB', 0.08, 'in'], [1.52, 'bcYk', 0.02], [1.66, 'bcFl', 0.14, 'out'], [2.2, 'bcFl', 0], [2.46, 'bcKw', 0.2], [2.54, 'bcKw', 0], [2.6, 'bcK', 0.06, 'in'], [2.74, 'bcK', 0], [3.05, 'bcLk', 0.3], [3.6, 'bcLk', 0], [3.95, 'idle', 0.35]], blows: [], tail: [], end: 4.1 },
  nobBig: { name: 'Too Big', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', plan: (F, a) => nobBigPlan(F, a), lead: [],
    blows: [{ at: 3.1, input: 'guard', crash: 1, k: 'fell', keys: [[0, 'tbWatch', 0.1]], wt: 12, str: 0.26, big: true }, { at: 4.3, input: 'guard', k: 'boot', keys: [[0, 'tbK1', 0.1]], wt: 7, str: 0.22, body: true },
      { at: 6.4, input: 'guard', end: true, crash: 1, k: 'plank', keys: [[0, 'tbStamp', 0.1]], wt: 12, str: 0.34, big: true }, { at: 8.1, input: 'guard', end: true, crash: 1, k: 'swung', keys: [[0, 'tbSw', 0.1]], wt: 18, str: 0.56, big: true }],
    // (and it doesn't stop when he does: over the top, and down behind him, with him on the end of it. He lets go. He dusts off his hands)
    tail: [[0.16, 'tbFol', 0.14, 'lin'], [0.46, 'tbPull', 0.26], [0.62, 'tbHang', 0.14], [1.3, 'tbHang', 0], [1.46, 'slLand', 0.12, 'in'], [1.74, 'tbDu', 0.24], [1.88, 'tbDuB', 0.1], [2.0, 'tbDu', 0.1], [2.12, 'tbDuB', 0.1], [2.3, 'slWalk', 0.16], [2.95, 'slWalk', 0], [3.3, 'idle', 0.3]], end: 3.35,
    stopTail: [[0.06, 'tbRing', 0.05], [0.7, 'tbRing', 0], [1.0, 'slOffD', 0.26], [1.3, 'slWalk', 0.2], [1.8, 'slWalk', 0], [2.1, 'idle', 0.28]], stopEnd: 2.15 },
});
// READ IT TO ME (Sophie's). An elbow opens it like a door. Whatever is on the page falls out over his head and he boots it at you: BOOK.k: [when it gets to
// you, what, big]. Then he throws the whole thing: it lands open on the road, under you, and he picks up the other half of it
const BOOK = { open: 0.86, fly: 0.2, k: [[2.1, 'fire'], [2.75, 'ice'], [3.9, 'wind', 1], [5.0, 'ice'], [5.55, 'wind'], [6.7, 'fire', 1]], toss: 7.62, land: 8.3, lift: 8.95, shut: 9.95 };
function nobBookPlan(F, a) {
  const D = a.move.blows, M = nobRow(F, a, true), R = nobFront(F, a), G = BOOK, B = [], K = [[0.3, 'bkSee', 0.2], [0.5, 'bkElW', 0.16], [0.56, 'bkElW', 0], [0.64, 'bkEl', 0.07, 'in'], [0.76, 'bkDuck', 0.1], [1.0, 'bkDuck', 0], [1.2, 'bkStep', 0.16], [1.42, 'bkStep', 0], [1.6, 'bkWait', 0.16]];
  G.k.forEach(([t, el, big], j) => {
    B.push(nobMk(a, D[big ? 1 : 0], t, M[(j + (j > 2 ? 1 : 0)) % M.length])); const c = t - G.fly, p = ['bkA', 'bkB', 'bkC', 'bkB', 'bkA', 'bkD'][j]; K.push([c - (big ? 0.5 : 0.24), 'bkWait', 0.12], [c - 0.1, p + 'w', big ? 0.36 : 0.13], [c - 0.06, p + 'w', 0], [c, p, 0.06, 'in'], [c + 0.14, p, 0], [c + (big ? 0.42 : 0.3), 'bkWait', big ? 0.26 : 0.16]);
  });
  R.forEach((h, i) => B.push(nobMk(a, D[2], G.shut + 0.001 * i, h))); a.nb = { id: 'book', own: true, R, M };
  const T = G.toss, L = G.lift; K.push([T - 0.72, 'n3Back', 0.1], [T - 0.56, 'n3Back', 0], [T - 0.4, 'bkHug', 0.14], [T - 0.18, 'bkOver', 0.2], [T - 0.1, 'bkOver', 0], [T, 'bkThr', 0.1, 'in'], [T + 0.18, 'bkThr', 0], [T + 0.3, 'n3Walk', 0.12], [L - 0.26, 'n3Walk', 0], [L - 0.08, 'bkLow', 0.18], [L, 'bkLow', 0], [L + 0.24, 'bkLift', 0.22], [L + 0.6, 'bkPush', 0.3], [L + 0.72, 'bkPush', 0], [L + 0.82, 'bkShove', 0.1, 'in'], [G.shut, 'bkShove', 0]);
  nobSet(a, B, K);
}
Object.assign(MOVES, {
  nobBook: { name: 'Read It to Me', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobBookPlan(F, a), lead: [],
    blows: [{ at: 2.1, input: 'guard', k: 'page', keys: [[0, 'bkA', 0.1]], wt: 6, str: 0.12, mag: 0.18 }, { at: 3.9, input: 'guard', end: true, k: 'big', keys: [[0, 'bkC', 0.1]], wt: 12, str: 0.18, mag: 0.32, big: true }, { at: 9.95, input: 'guard', end: true, crash: 1, last: 1, k: 'shut', keys: [[0, 'bkShove', 0.1]], wt: 18, str: 0.6, big: true }],
    // (and he sits down on it, with you in it. Then it has had enough)
    tail: [[0.1, 'bkShove', 0], [0.3, 'bkCr', 0.16], [0.42, 'tbHop', 0.1, 'out'], [0.66, 'bkSit', 0.2], [1.5, 'bkSit', 0], [1.62, 'tbCr', 0.1], [1.74, 'tbHop', 0.1, 'out'], [1.98, 'n3Land', 0.12, 'in'], [2.2, 'n3Stand', 0.2], [2.3, 'n3Walk', 0.1], [3.0, 'n3Walk', 0], [3.3, 'idle', 0.3]], end: 3.35, stopTail: [[0.12, 'n3Off', 0.1, 'out'], [0.5, 'n3Off', 0], [0.9, 'n3OffD', 0.3], [1.3, 'n3Walk', 0.24], [1.8, 'n3Walk', 0], [2.1, 'idle', 0.3]], stopEnd: 2.15 },
});
// MAY I? (Simon's). He bows. He can only hold the last bit of it, so the rest of it drags round after him: a thrust on every step, and the long end of it
// takes you round | quicker, and he dips you, and his toe is under you | twice on the point of it, and then he stands the whole thing up with you on top
const DANCE = { at: [2.3, 3.05, 3.8], twirl: 4.9, qk: [6.05, 6.5, 6.95], dip: 8.0, up: [8.62, 9.24], raise: 9.92 };
function nobMayPlan(F, a) {
  const D = a.move.blows, G = DANCE, z = a.target, L = [...G.at.map(t => [0, t]), [1, G.twirl], ...G.qk.map(t => [2, t]), [3, G.dip], ...G.up.map(t => [4, t]), [5, G.raise]], B = L.map(([i, t]) => nobMk(a, D[i], t, z)); a.nb = { id: 'may', own: true, R: [z], you: z, all: nobFront(F, a) };
  const K = [[0.3, 'mdBow', 0.28], [0.72, 'mdBow', 0], [0.92, 'mdTake', 0.18], [1.12, 'mdTake', 0], [1.26, 'mdHold', 0.12], [1.4, 'mdGo', 0.14], [1.9, 'mdGo', 0], [2.04, 'mdHold', 0.14]], th = (t, q) => K.push([t - 0.12, 'mdThW', q ? 0.1 : 0.16], [t - 0.07, 'mdThW', 0], [t, 'mdTh', 0.07, 'in'], [t + 0.11, 'mdTh', 0]), st = (t, e) => K.push([t, 'mdStA', 0.1], [(t + e) / 2, 'mdStB', 0.1], [e, 'mdStA', 0.1]);
  for (const t of G.at) th(t); st(2.54, 2.86); st(3.29, 3.6); K.push([4.04, 'mdHold', 0.14], [4.4, 'mdSpW', 0.26], [4.52, 'mdSpW', 0], [G.twirl, 'mdSp', 0.2, 'in'], [5.14, 'mdSp', 0], [5.32, 'mdHold', 0.16], [5.72, 'mdHold', 0]);
  for (const t of G.qk) th(t, 1); st(6.24, 6.34); st(6.7, 6.8); K.push([7.2, 'mdHold', 0.12], [7.42, 'mdDip', 0.2], [7.72, 'mdDipL', 0.18], [G.dip - 0.1, 'mdDipL', 0], [G.dip, 'mdToe', 0.09, 'in'], [G.dip + 0.16, 'mdToe', 0]);
  for (const t of G.up) K.push([t - 0.2, 'mdUpW', 0.16], [t - 0.1, 'mdUpW', 0], [t, 'mdUp', 0.09, 'in'], [t + 0.16, 'mdUp', 0]); K.push([G.raise - 0.24, 'mdUpW', 0.2], [G.raise - 0.1, 'mdUpW', 0], [G.raise, 'mdUp', 0.09, 'in']); nobSet(a, B, K); nobOnly(a);
}
Object.assign(MOVES, {
  nobMay: { name: 'May I?', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, aimAt: nobAimYou, plan: (F, a) => nobMayPlan(F, a), lead: [],
    blows: [{ at: 2.3, input: 'guard', k: 'thrust', keys: [[0, 'mdTh', 0.1]], wt: 5, str: 0.14 }, { at: 4.9, input: 'guard', end: true, k: 'twirl', keys: [[0, 'mdSp', 0.1]], wt: 10, str: 0.28, big: true }, { at: 6.05, input: 'guard', k: 'thrust', keys: [[0, 'mdTh', 0.1]], wt: 4, str: 0.1 },
      { at: 8, input: 'guard', end: true, k: 'dip', keys: [[0, 'mdToe', 0.1]], wt: 10, str: 0.28, body: true }, { at: 8.62, input: 'guard', k: 'jab', keys: [[0, 'mdUp', 0.1]], wt: 5, str: 0.14 }, { at: 9.92, input: 'guard', end: true, crash: 1, last: 1, k: 'held', keys: [[0, 'mdUp', 0.1]], wt: 18, str: 0.6, big: true }],
    // (the flagpole; he looks up; down you come; he bows)
    tail: [[0.06, 'mdUp', 0], [0.16, 'mdPu', 0.1], [0.86, 'mdPu', 0], [1.0, 'mdPole', 0.12], [1.5, 'mdPole', 0], [1.9, 'mdBow', 0.26], [2.5, 'mdBow', 0], [2.75, 'n3Stand', 0.2], [2.85, 'n3Walk', 0.1], [3.2, 'n3Walk', 0], [3.45, 'idle', 0.25]], end: 3.5, stopTail: [[0.12, 'n3Off', 0.1, 'out'], [0.5, 'n3Off', 0], [0.9, 'n3OffD', 0.3], [1.3, 'n3Walk', 0.24], [1.8, 'n3Walk', 0], [2.1, 'idle', 0.3]], stopEnd: 2.15 },
});
// GOING UP (Tess's). He has to lie down to draw it, with his boots. What it shoots is fence posts: two, and a bigger one | and the fourth he gets on.
// It picks you up one at a time, and then he leans back, and that is the lot of you gone off the top | what goes up
const POST = { k: [2.15, 2.95, 4.15], fly: 0.16, go: 5.5, on: 5.86, gap: 0.36, lean: 0.62, down: 1.95 };
function nobUpPlan(F, a) {
  const D = a.move.blows, G = POST, M = nobRow(F, a, true), R = nobFront(F, a), n = R.length, B = [], L = G.on + G.gap * (n - 1) + G.lean, Z = L + G.down, K = [[0.24, 'pgLook', 0.2], [0.5, 'pgTip', 0.2], [0.66, 'pgTip', 0], [0.86, 'pgSit', 0.2], [1.06, 'pgLie', 0.18]]; a.nb = { id: 'up', own: true, R, M, L, Z };
  const shot = (c, w) => K.push([c - w, 'pgLie', 0.14], [c - 0.1, 'pgDr', w - 0.12], [c - 0.03, 'pgDr', 0], [c, 'pgLs', 0.03, 'out']);
  G.k.forEach((t, j) => { B.push(nobMk(a, D[j === 2 ? 1 : 0], t, M[j % M.length])); shot(t - G.fly, j === 2 ? 0.8 : 0.5); K.push([t + 0.12, 'pgLs', 0]); }); shot(G.go, 0.72);
  R.forEach((h, i) => { const t = G.on + G.gap * i; B.push(nobMk(a, D[2], t, h)); K.push([t - 0.03, 'pgRd', i ? 0.16 : 0.2], [t + 0.04, 'pgRh', 0.05, 'in']); }); R.forEach((h, i) => B.push(nobMk(a, D[3], L + 0.001 * i, h))); R.forEach((h, i) => B.push(nobMk(a, D[4], Z + 0.001 * i, h)));
  K.push([G.go + 0.12, 'pgHop', 0.1], [L - 0.34, 'pgRd', 0.14], [L - 0.06, 'pgLn', 0.24], [L, 'pgLn', 0], [L + 0.2, 'pgCl', 0.14], [L + 0.9, 'pgCl', 0], [Z - 0.6, 'pgDn', 0.2], [Z, 'pgDn', 0]); nobSet(a, B, K);
}
Object.assign(MOVES, {
  nobUp: { name: 'Going Up', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobUpPlan(F, a), lead: [],
    blows: [{ at: 2.15, input: 'guard', k: 'post', keys: [[0, 'pgLs', 0.1]], wt: 7, str: 0.22 }, { at: 4.15, input: 'guard', end: true, k: 'far', keys: [[0, 'pgLs', 0.1]], wt: 12, str: 0.4, big: true }, { at: 5.86, input: 'guard', k: 'ride', keys: [[0, 'pgRd', 0.1]], wt: 7, str: 0.18 },
      { at: 7.2, input: 'guard', end: true, crash: 1, k: 'lift', keys: [[0, 'pgLn', 0.1]], wt: 10, str: 0.22, big: true }, { at: 9.1, input: 'guard', end: true, crash: 1, last: 1, k: 'drop', keys: [[0, 'pgDn', 0.1]], wt: 18, str: 0.6, big: true }],
    tail: [[0.06, 'pgDl', 0.05, 'in'], [0.5, 'pgDl', 0], [0.78, 'pgTop', 0.24], [1.3, 'pgTop', 0], [1.44, 'tbHop', 0.12, 'out'], [1.72, 'n3Land', 0.12, 'in'], [1.94, 'n3Stand', 0.2], [2.04, 'n3Walk', 0.1], [2.9, 'n3Walk', 0], [3.15, 'idle', 0.25]], end: 3.2, stopTail: [[0.12, 'n3Off', 0.1, 'out'], [0.5, 'n3Off', 0], [0.9, 'n3OffD', 0.3], [1.3, 'n3Walk', 0.24], [1.8, 'n3Walk', 0], [2.1, 'idle', 0.3]], stopEnd: 2.15 },
});
// HANG IN THERE (Celestia's). Twice round the pole with his boots out, and then he hooks you up by the collar | he kicks the pole, and kicks it, and goes
// round it up to where you are | and the lantern is a swing. It doesn't quite get to you. It doesn't quite get to you again
const HANG = { k: [2.55, 3.2], hook: 4.4, r: [5.5, 6.02], spin: 7.2, miss: [8.95, 9.95], lamp: 10.95 };
function nobHangPlan(F, a) {
  const D = a.move.blows, G = HANG, z = a.target, B = [[0, G.k[0]], [0, G.k[1]], [1, G.hook], [2, G.r[0]], [2, G.r[1]], [3, G.spin], [4, G.lamp]].map(([i, t]) => nobMk(a, D[i], t, z)); a.nb = { id: 'hang', own: true, R: [z], you: z };
  const K = [[0.28, 'lnLook', 0.24], [0.62, 'lnTake', 0.2], [0.9, 'lnWalk', 0.16], [1.72, 'lnWalk', 0], [1.9, 'lnPl', 0.12, 'in'], [2.02, 'lnPl', 0], [2.2, 'lnT', 0.14, 'out']];
  for (const t of G.k) K.push([t - 0.1, 'lnT', 0], [t - 0.02, 'lnK', 0.07, 'in'], [t + 0.12, 'lnK', 0], [t + 0.28, 'lnT', 0.12]); K.push([3.62, 'n3Land', 0.12, 'in'], [3.84, 'lnUp', 0.18], [4.14, 'lnOv', 0.2, 'in'], [4.3, 'lnOv', 0], [G.hook, 'lnYk', 0.08, 'in'], [4.82, 'lnHl', 0.3], [4.95, 'lnPl', 0.1, 'in'], [5.1, 'lnPl', 0], [5.3, 'lnKw', 0.16]);
  K.push([G.r[0] - 0.07, 'lnKw', 0], [G.r[0], 'lnKk', 0.06, 'in'], [G.r[0] + 0.12, 'lnKk', 0], [G.r[1] - 0.2, 'lnKw', 0.16], [G.r[1] - 0.07, 'lnKw', 0], [G.r[1], 'lnKk', 0.06, 'in'], [G.r[1] + 0.12, 'lnKk', 0], [6.36, 'lnT', 0.18, 'out'], [G.spin - 0.1, 'lnT', 0], [G.spin - 0.02, 'lnK', 0.08, 'in'], [G.spin + 0.14, 'lnK', 0], [G.spin + 0.34, 'lnT', 0.16], [8.0, 'lnRb', 0.3]);
  K.push([8.45, 'lnRb', 0], [8.8, 'lnRf', 0.3], [9.1, 'lnRf', 0], [9.4, 'lnRb', 0.26], [9.6, 'lnRb', 0], [9.86, 'lnRf', 0.24], [10.1, 'lnRf', 0], [10.4, 'lnRb', 0.28], [10.66, 'lnRb', 0], [G.lamp, 'lnRx', 0.22, 'in']); nobSet(a, B, K); nobOnly(a);
}
Object.assign(MOVES, {
  nobHang: { name: 'Hang In There', banner: true, who: 'nobody', reach: 25, delay: 1.15, ranged: true, links: true, aimAt: nobAimYou, plan: (F, a) => nobHangPlan(F, a), lead: [],
    blows: [{ at: 2.55, input: 'guard', k: 'pole', keys: [[0, 'lnK', 0.1]], wt: 6, str: 0.18, body: true }, { at: 4.4, input: 'guard', end: true, k: 'hang', keys: [[0, 'lnYk', 0.1]], wt: 10, str: 0.26, big: true }, { at: 5.5, input: 'guard', k: 'rattle', keys: [[0, 'lnKk', 0.1]], wt: 5, str: 0.15 },
      { at: 7.2, input: 'guard', end: true, k: 'spin', keys: [[0, 'lnK', 0.1]], wt: 12, str: 0.32, body: true, big: true }, { at: 10.95, input: 'guard', end: true, crash: 1, last: 1, k: 'lamp', keys: [[0, 'lnRx', 0.1]], wt: 18, str: 0.64, big: true }],
    tail: [[0.2, 'lnRx', 0], [0.5, 'lnRf', 0.24], [1.0, 'lnRb', 0.3], [1.28, 'lnRb', 0], [1.4, 'tbHop', 0.12, 'out'], [1.66, 'n3Land', 0.12, 'in'], [1.86, 'n3Stand', 0.2], [1.96, 'n3Walk', 0.1], [2.8, 'n3Walk', 0], [3.05, 'idle', 0.25]], end: 3.1, stopTail: [[0.12, 'n3Off', 0.1, 'out'], [0.5, 'n3Off', 0], [0.9, 'n3OffD', 0.3], [1.3, 'n3Walk', 0.24], [1.8, 'n3Walk', 0], [2.1, 'idle', 0.3]], stopEnd: 2.15 },
});
// THE LAST CUT, again. The same show as before, word for word: the hand on it, the wind, he runs at you, he pulls, "NAH.", and he turns his back and goes
// home. Two steps. His eyes open, and that is when he draws it: all the way round, through all of you, and through whatever was behind you
const CUT = { nah: 3.42, turn: 4.2, see: 5.04, pull: 5.42, hit: 5.7, shut: 1.72 };
function nobCutPlan(F, a) {
  const D = a.move.blows, G = CUT, R = nobFront(F, a), B = R.map((h, i) => nobMk(a, D[0], G.hit + 0.001 * i, h)); a.nb = { id: 'cut', own: true, R }; a.actor.mem.cut = (a.actor.mem.cut || 0) + 1;
  nobSet(a, B, [[0.3, 'lcUp', 0.24, 'out'], [0.55, 'lcHold', 0.2], [2.25, 'lcLow', 1.5], [2.45, 'lcLow', 0], [2.6, 'lcRun', 0.16, 'in'], [2.74, 'lcRun', 0], [2.82, 'lcYank', 0.08, 'out'], [3.38, 'lcYank', 0], [3.66, 'lcNah', 0.28], [4.02, 'lcNah', 0], [G.turn, 'lcTurn', 0.16], [G.turn + 0.02, 'lcTurnB', 0.02], [G.turn + 0.14, 'n3Back', 0.12], [4.84, 'n3Back', 0], [4.98, 'lcStop', 0.12], [G.see + 0.04, 'lcSee', 0.05], [5.28, 'lcSee', 0], [G.pull, 'lcDr', 0.13], [5.52, 'lcA', 0.1, 'lin'], [5.61, 'lcB', 0.09, 'lin'], [G.hit - 0.04, 'lcC', 0.05, 'lin'], [G.hit, 'lcCut', 0.04, 'lin']]);
}
Object.assign(MOVES, {
  nobCut: { name: 'The Last Cut', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', plan: (F, a) => nobCutPlan(F, a), lead: [],
    blows: [{ at: 5.7, input: 'guard', end: true, crash: 1, last: 1, k: 'cut', keys: [[0, 'lcCut', 0.1]], wt: 20, str: 0.74, big: true }],
    // (he doesn't move. He puts it away, and on the click everything that was cut finds out)
    tail: [[0.1, 'lcFol', 0.1, 'out'], [0.86, 'lcFol', 0], [1.14, 'lcUp2', 0.24], [1.3, 'lcUp2', 0], [1.5, 'lcIn', 0.18], [1.62, 'lcIn', 0], [1.72, 'lcClick', 0.06, 'in'], [2.3, 'lcClick', 0], [2.52, 'n3Stand', 0.2], [2.64, 'lcTurnB', 0.1], [2.76, 'n3Back', 0.1], [3.3, 'n3Back', 0], [3.46, 'lcTurnB', 0.14], [3.48, 'lcTurn', 0.02], [3.7, 'idle', 0.2]], end: 3.75,
    stopTail: [[0.05, 'lcStk', 0.05], [0.55, 'lcStk', 0], [0.7, 'n3Off', 0.1, 'out'], [1.1, 'n3Off', 0], [1.4, 'n3OffD', 0.26], [1.7, 'n3Walk', 0.2], [2.1, 'n3Walk', 0], [2.35, 'idle', 0.25]], stopEnd: 2.4 },
});
KITS.nobody3 = Object.assign({}, KITS.nobody3, { moves: ['nobBare', 'nobBig', 'nobBook', 'nobMay', 'nobUp', 'nobHang', 'nobCut', ...KITS.nobody2.moves.filter(k => k !== 'nobBluff')], ai: (F, u) => {
  const m = u.mem, H = F.living('hero').filter(h => !h.off); if (H.length) m.you = H[Math.floor(nobRoll(F, 51) * H.length)]; if (!m.metal) nobMetal(F, u, 'hero');
  if (!F.nobBare) return m.prev = 'nobBare'; if (m.mine) return nobCanTake(m.mine) ? 'nobTake' : 'nobMine';
  // what it is now is what he uses. The same one twice running, and he does something else in between
  const k = NB3_MOVE[m.metal.k], n = m.turns3 = (m.turns3 || 0) + 1; if (n === 4 || n > 6 && m.prev !== 'nobCut' && nobRoll(F, 61) < 0.16) return m.prev = 'nobCut'; if (k && m.prev !== k) return m.prev = k; const z = KITS.nobody2.ai(F, u); return z === 'nobBluff' ? m.prev = 'nobCut' : z;
} });
// ---------------------------------------------------------------- THE THIRD HEAL: YOURS (plan 51, section 6)
// His health runs out and he goes down on one knee, and he laughs. This isn't how he wants it: you are worn out. So he goes down the row and fills up YOUR
// health first, everybody's, the ones on the bench too: on your feet, rings full, nothing bad left on you. Then his own.
// F.nobKneel: { t, by } from the hit that did it until that move is over; then F.nobFake: { t0, three, by, show } (js/foes/nobody3-yours.js shows it), and
// nobForm4. All five eyes open, or he has had enough and walks off, as before.
const NOB_NEED3 = 5;
function nobMend(F, h) {
  const was = h.down, n = h.hpMax - Math.max(0, h.hp); h.down = false; h.hp = h.hpMax; h.fx = {}; h.stag = 0; h.haste = h.slow = 0; h.static = 0; if (KITS[h.kind].ult) h.od = OD_MAX; if (was) h.next = F.now + 100 / h.spd; return { was, n };
}
const nobAll = F => F.units.concat(F.bench || []).filter(h => h.side === 'hero');
function nobForm4(F) { F.nobKneel = null; for (const h of nobAll(F)) nobMend(F, h); nobForm2(F, 4); }
{
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    const K = KITS[u.kind]; if (u.side !== 'enemy' || !(dmg > 0) || u.down || K.art !== 'nobody' || K.form !== 3 || K.four || u.hp - dmg > 0) return fh0(F, u, dmg);
    const a = F.act; if (F.nobKneel) { u.hp = 1; return; } if (nobMind(F).v + (a && a.actor.side === 'hero' && nobLong(a.move) ? 1 : 0) < NOB_NEED3) return fh0(F, u, dmg);
    if (!F.nobTick) F.nobKneel = { t: F.t, by: a ? (a.actor.side === 'hero' ? a.actor : a.target) : F.living('hero')[0] }; u.hp = 1;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0(F), G = F.nobKneel; if (!G || F.nobFake || F.over || F.act) return r; F.nobFake = { t0: F.t, go: F.t, three: true, by: G.by, show: typeof NobYours !== 'undefined' ? NobYours.step : null }; return r;
  };
}
// (form 4: js/foes/nobody4-moves.js)
KITS.nobody4 = Object.assign({}, KITS.nobody3, { four: true });
// How much harder he hits in each form (2026-12-15: raised, because real runs bring boons and 80% timing won 60% of the time).
// No single hit takes more than NOB_MOST of anyone's health, so one missed press never kills a fighter who was full
const NOB_HARD = { 1: 1.3, 2: 1.6, 3: 2.5, 4: 3 }, NOB_MOST = 0.75, nobHard = u => { const K = u && u.side === 'enemy' && KITS[u.kind]; return K && K.art === 'nobody' ? NOB_HARD[K.four ? 4 : K.form] || 1 : 1; };
{ const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) { const h = nobHard(from), n = fd0(from, to, d, m, mul * h, K); return h !== 1 && to.side === 'hero' ? Math.min(n, Math.round(to.hpMax * NOB_MOST)) : n; }; }
FIGHTS.nobody4 = { name: '???', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'nobody4', x: 440, y: FIGHT_Y }] };
