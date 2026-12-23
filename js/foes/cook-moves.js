'use strict';
// THE COOK (area 4 act 2, plan 75). A very large man in a very tall hat, with a ladle as long as a spear and a pot on wheels that he won't leave alone.
// Data and rules only.
//
// HIS RULE: IT'S NEARLY READY.
//  - Every turn he puts something else in the pot (F.ckk.n): three things, and next turn it's dinner. Everybody on his side eats: 16% of their health back,
//    and 30% more damage for three turns (u.ckkFed). What's left goes over you.
//  - Hit him with a skill and he bumps the pot (F.ckk.rock). Twice before he's next had his turn (once, if there's one of you), and over it goes, all down his own
//    side: it burns, and the more there was in it the more it hurts.
//
//   ckkTaste   Taste This    a ladleful, hot, from over there; and then the ladle (2)
//   ckkMallet  Tenderise     two mallets. Pat pat, pat pat, WHAM (5)
//   ckkFlip    Flip          up off a pan the size of a door; he waits for you with it (2)
//   ckkOrder   Order Up      plates (3)
//   ckkServe   Dinner!       (only when it's ready) they eat, and you wear the rest (1)
const CKK_FULL = 3, CKK_BUMPS = 2, CKK_HEAL = 0.16, CKK_FED = 1.3, CKK_FEDN = 3, ckkIs = u => !!u && u.kind === 'cook', CKK_THINGS = ['fish', 'turnip', 'boot', 'lobster', 'cheese'];
const CKK_BT = { ckkTaste: [[1.25, 2.15], [1.45, 2.1], [1.15, 2.4]], ckkMallet: [[1.15, 1.37, 1.95, 2.17, 3.05], [1.25, 1.45, 1.8, 2.0, 2.75], [1.15, 1.4, 2.1, 2.3, 2.95]], ckkFlip: [[1.35, 2.35], [1.5, 2.72], [1.25, 2.12]], ckkOrder: [[1.3, 1.95, 2.5], [1.3, 1.85, 2.75], [1.45, 2.0, 2.55]], ckkServe: [3.5, 3.75, 4.0] };
const CKK_LT = { wt: 4, str: 0.28 }, CKK_MD = { wt: 8, str: 0.72 }, CKK_HV = { wt: 14, str: 1.25, big: true }, CKK_FLY = 0.34;
const ckkAfter = (F, a, at) => { a.ckAfter = at; a.ckThing = CKK_THINGS[Math.floor(F.rng() * CKK_THINGS.length)]; };
function ckkTip(F, by) {
  const P = F.ckk, share = 0.05 + 0.03 * P.n; P.down = true; const n = P.n; P.n = 0; P.rock = 0; fightEmit(F, 'ckkTip', { unit: F.units.find(ckkIs), n }); for (const e of F.units) if (e.side === 'enemy' && !e.down) { const d = Math.max(1, Math.round(e.hpMax * share)); fightHurt(F, e, d); fightEmit(F, 'ckkScald', { unit: e, dmg: d }); if (!e.down) fightAfflict(F, e, 'burn', { n: 2, by }); } const c = F.units.find(u => ckkIs(u) && !u.down); if (c) fightPush(F, c, 0.5);
}
function ckkEat(F, by) { for (const e of F.units) if (e.side === 'enemy' && !e.down) { const n = Math.min(e.hpMax - e.hp, Math.ceil(e.hpMax * CKK_HEAL)); e.hp += n; e.ckkFed = CKK_FEDN; if (n) fightEmit(F, 'heal', { unit: e, heal: n }); fightEmit(F, 'ckkFed', { unit: e, by }); } F.ckk.n = 0; F.ckk.rock = 0; }

function ckkTastePlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, CKK_BT.ckkTaste), y = twnGy(a, g, 3), X = g.x + 104, X2 = g.x + 52; a.ckP = { T, g }; ckkAfter(F, a, 1.62);
  twnSet(F, a, { P: [[0.42, u.x, 0], [0.98, X, y, 'walk'], [T[0] - 0.34, X + 6, y], [T[0] - CKK_FLY + 0.02, X - 6, y, 'in'], [T[0] + 0.1, X - 4, y], [T[1] - 0.24, X2 + 12, y, 'walk'], [T[1] - 0.1, X2 + 14, y], [T[1], X2, y, 'in'], [T[1] + 0.3, X2 + 2, y]], home: { at: 0.66, dur: 0.72, face: 0 } },
    [[0.16, 'ldDip', 0.16], [0.36, 'ldDipB', 0.16], [0.46, 'wkLd', 0.12], [0.9, 'wkLd', 0], [T[0] - 0.46, 'ldFlA', Math.max(0.1, T[0] - 1.38)], [T[0] - CKK_FLY + 0.02, 'ldFl', 0.1, 'in'], [T[0] - 0.14, 'ldFlF', 0.14, 'out'], [T[1] - 0.24, 'ldBkA', Math.min(0.3, T[1] - T[0] - 0.12)], [T[1] - 0.1, 'ldBkB', 0.13], [T[1], 'ldBk', 0.09, 'in'], [T[1] + 0.13, 'ldBkF', 0.12, 'out'], [T[1] + 0.44, 'ldOk', 0.2]],
    [twnB(a, T[0], g, Object.assign({ ck: 'soup', far: true }, CKK_LT, { str: 0.1, mag: 0.6, el: 'fire' })), twnB(a, T[1], g, Object.assign({ ck: 'bonk' }, CKK_HV, { str: 0.95 }))]);
}
function ckkMalletPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, CKK_BT.ckkMallet), y = twnGy(a, g, 3), X = g.x + 42, K = [[0.12, 'wkMl', 0.12], [0.84, 'wkMl', 0], [T[0] - 0.09, 'mlA1', 0.2]], P = [[0.12, u.x, 0], [0.84, X + 6, y, 'walk'], [T[0] - 0.09, X + 7, y]]; a.ckP = { T, g }; ckkAfter(F, a, 1.72);
  T.slice(0, 4).forEach((t, i) => { const n = i % 2 ? 2 : 1; K.push([t, 'ml' + n, 0.07, 'in']); P.push([t, X - 2, y, 'in']); const nx = T[i + 1]; if (i < 3) { K.push([Math.min(nx - 0.08, t + 0.2), i % 2 ? 'mlA1' : 'mlA2', Math.min(0.12, nx - t - 0.09)]); P.push([nx - 0.08, X + 5, y]); } }); const Z = T[4]; K.push([T[3] + 0.14, 'mlF', 0.12, 'out'], [Z - 0.36, 'mlLook', Math.max(0.1, Z - T[3] - 0.56)], [Z - 0.12, 'mlUp', 0.2], [Z, 'mlBig', 0.09, 'in'], [Z + 0.14, 'mlBigF', 0.13, 'out'], [Z + 0.54, 'mlOk', 0.22]); P.push([Z - 0.36, X + 13, y, 'out'], [Z - 0.12, X + 13, y], [Z, X - 5, y, 'in'], [Z + 0.3, X, y]);
  twnSet(F, a, { P, home: { at: 0.76, dur: 0.72, face: 0 } }, K, T.map((t, i) => twnB(a, t, g, Object.assign({ ck: i === 4 ? 'wham' : 'pat' }, i === 4 ? CKK_HV : CKK_LT, { str: i === 4 ? 1.0 : 0.22 }))));
}
function ckkFlipPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, CKK_BT.ckkFlip), y = twnGy(a, g, 4), X = g.x + 46, K = [[0.12, 'wkPn', 0.12], [0.9, 'wkPn', 0], [T[0] - 0.13, 'pnA', 0.26], [T[0], 'pnUp', 0.1, 'in'], [T[0] + 0.14, 'pnUpF', 0.13, 'out']]; let t = T[0] + 0.14, i = 0; while (t < T[1] - 0.34) { t += 0.2; K.push([t, i++ % 2 ? 'pnWtB' : 'pnWt', 0.17]); } a.ckP = { T, g }; ckkAfter(F, a, 1.72);
  K.push([T[1] - 0.1, 'pnGet', 0.14], [T[1], 'pnCatch', 0.08, 'in'], [T[1] + 0.13, 'pnCatchF', 0.12, 'out'], [T[1] + 0.34, 'pnOff', 0.12, 'in'], [T[1] + 0.62, 'pnOk', 0.2]); const P = [[0.12, u.x, 0], [0.9, X + 8, y, 'walk'], [T[0] - 0.13, X + 14, y], [T[0], X - 3, y, 'in']]; for (let j = 1, q = T[0] + 0.3; q < T[1] - 0.14; q += 0.2, j++) P.push([q, X + (j % 2 ? 5 : -4), y]); P.push([T[1] - 0.06, X - 2, y], [T[1] + 0.3, X, y]);
  twnSet(F, a, { P, home: { at: 0.76, dur: 0.72, face: 0 } }, K, [twnB(a, T[0], g, Object.assign({ ck: 'scoop' }, CKK_MD)), twnB(a, T[1], g, Object.assign({ ck: 'catch' }, CKK_HV, { str: 0.95 }))]);
}
function ckkOrderPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, CKK_BT.ckkOrder), W = jgWho(F, a, 3), X = u.x - 76, K = [[0.12, 'wkPl', 0.12], [0.7, 'wkPl', 0]], P = [[0.12, u.x, 0], [0.72, X, 0, 'walk']]; a.ckP = { T, W, X }; ckkAfter(F, a, 1.36);
  T.forEach((t, i) => { const r = t - CKK_FLY, pr = i ? T[i - 1] - CKK_FLY : 0.78; K.push([r - 0.1, 'plA' + (1 + i % 2), Math.min(0.26, r - 0.1 - pr - 0.12)], [r, 'pl' + (1 + i % 2), 0.09, 'in'], [r + 0.11, 'pl' + (1 + i % 2) + 'F', 0.1, 'out']); P.push([r - 0.1, X + 6, i % 2 ? -3 : 3], [r, X - 5, i % 2 ? -3 : 3, 'in']); }); K.push([T[2] + 0.2, 'plBell', 0.2]); P.push([T[2] + 0.3, X, 0]);
  twnSet(F, a, { P, home: { at: 0.5, dur: 0.6, face: 0 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ ck: 'plate', far: true }, CKK_MD, { str: 0.62 }))));
}
function ckkServePlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, CKK_BT.ckkServe), y = twnGy(a, g, 4), X = g.x + 40; a.ckP = { T, g, bang: [0.42, 0.66, 0.9], eat: 1.3, lift: 2.05 }; a.ckServe = 1;
  twnSet(F, a, { P: [[0.2, u.x, 0], [1.6, u.x, 0], [1.95, u.x - 10, 2, 'walk'], [2.18, u.x - 10, 2], [T - 0.42, X + 16, y, 'walk'], [T - 0.12, X + 19, y], [T, X - 1, y, 'in'], [T + 0.5, X, y]], fl: [[0, 1]], home: { at: 0.86, dur: 0.76, face: 0 } },
    [[0.32, 'bgA', 0.18], [0.42, 'bg', 0.07, 'in'], [0.56, 'bgA', 0.12], [0.66, 'bg', 0.07, 'in'], [0.8, 'bgA', 0.12], [0.9, 'bg', 0.07, 'in'], [1.12, 'svLad', 0.18], [1.3, 'svToss', 0.12, 'in'], [1.6, 'svSip', 0.18], [1.84, 'svSip', 0], [2.0, 'ptGrab', 0.16], [2.2, 'ptUp', 0.18, 'in'], [2.3, 'ptWk', 0.1], [T - 0.42, 'ptWk', 0], [T - 0.12, 'ptBack', 0.28], [T, 'ptPour', 0.11, 'in'], [T + 0.14, 'ptPourF', 0.13, 'out'], [T + 0.34, 'ptTapA', 0.14], [T + 0.42, 'ptTap', 0.07, 'in'], [T + 0.66, 'ptWk', 0.18]],
    [twnB(a, T, g, Object.assign({ ck: 'dinner' }, CKK_HV, { str: 0.4, mag: 1.15, el: 'fire' }))]);
}
const ckkBare = (n, D) => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.4, input: 'guard', keys: [] }, i === n - 1 ? CKK_HV : CKK_LT, D)), ckkHome = (p, t, d = 0.72) => [[t, p, 0], [t + 0.18, 'homeW', 0.18], [t + d + 0.06, 'homeW', 0], [t + d + 0.28, 'igShow', 0.2], [t + d + 0.44, 'igShow', 0], [t + d + 0.56, 'igToss', 0.1, 'in'], [t + d + 0.84, 'idle', 0.24]];
Object.assign(MOVES, {
  ckkTaste: { name: 'Taste This', who: 'cook', ranged: true, delay: 1.0, prep: ckkTastePlan, lead: [], blows: ckkBare(2), tail: ckkHome('ldOk', 0.6), end: 2.18 },
  ckkMallet: { name: 'Tenderise', who: 'cook', ranged: true, delay: 1.1, prep: ckkMalletPlan, lead: [], blows: ckkBare(5), tail: ckkHome('mlOk', 0.7), end: 2.28 },
  ckkFlip: { name: 'Flip', who: 'cook', ranged: true, delay: 1.05, prep: ckkFlipPlan, lead: [], blows: ckkBare(2), tail: ckkHome('pnOk', 0.7), end: 2.28, camTall: 128 },
  ckkOrder: { name: 'Order Up', who: 'cook', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.05, prep: ckkOrderPlan, lead: [], blows: ckkBare(3), tail: ckkHome('plBell', 0.44, 0.6), end: 1.92 },
  ckkServe: { name: 'Dinner!', who: 'cook', ranged: true, delay: 1.15, prep: ckkServePlan, lead: [], blows: ckkBare(1, { mag: 1.15, str: 0.4, el: 'fire' }), tail: [[0.86, 'ptWk', 0], [1.62, 'ptWk', 0], [1.8, 'ptGrab', 0.16], [2.1, 'idle', 0.24]], end: 2.14, camTall: 124 },
});
KITS.cook = { name: 'The Cook', art: 'cook', hp: 1460, stats: { str: 62, mag: 46, def: 19, res: 15, spd: 26 }, stagger: 54, weak: ['frost'], resist: ['fire'], ofrFav: 'soup', moves: ['ckkTaste', 'ckkMallet', 'ckkFlip', 'ckkOrder', 'ckkServe'],
  ai: (F, u) => { if (F.ckk && F.ckk.n >= CKK_FULL && !F.ckk.down) return twnDid(u, 'ckkServe'); const n = F.living('hero').length; return twnPick(F, u, [['ckkTaste', 1.1], ['ckkMallet', 1.1], ['ckkFlip', 1.1], ['ckkOrder', n > 1 ? 1.3 : 0.6]]); } };
{
  FIGHTS.cook = { name: 'The Cook', field: 'harbourtown', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'cook', x: 466, y: FIGHT_Y }] }; if (typeof withParty === 'function') FIGHTS.cookAct = withParty(FIGHTS.cook, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  FIGHTS.cookReady = Object.assign({}, FIGHTS.cookAct || FIGHTS.cook, { ckkN: 3, enemies: [{ kind: 'cook', x: 456, y: 270 }, { kind: 'porter', x: 490, y: 322 }] });          // (the pot already full: for filming)
  FIGHTS.cookTip = Object.assign({}, FIGHTS.cookReady, { ckkTipAt: 1 });          // (it goes over a second in: for filming)
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); F.ckk = F.units.some(ckkIs) ? { n: def.ckkN || 0, rock: 0, down: false, T: [] } : null; for (const u of F.units) u.ckkFed = 0; return F; };
  const fs0 = fightStart; fightStart = function (F, actor) { if (F.ckk && actor) { if (ckkIs(actor)) F.ckk.rock = 0; if (ckkIs(actor) && F.ckk.down) { F.ckk.down = false; fightEmit(F, 'ckkRight', { unit: actor }); } if (actor.ckkFed > 0 && actor.side === 'enemy') { actor.ckkFed--; actor.ckkHot = 1; } else actor.ckkHot = 0; } return fs0.apply(this, arguments); };
  const fd0 = fightDamage; fightDamage = function (from, to) { const r = fd0.apply(this, arguments); return from && from.ckkHot && typeof r === 'number' ? Math.round(r * CKK_FED) : r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { if (!F.ckk) return fr0(F, a, b); const seen = b.ckkSeen, r = fr0(F, a, b); b.ckkSeen = !!b.grade; if (seen || !b.grade || a.actor.side !== 'hero' || a.ckRock || b.grade === 'miss') return r; const h = b.struckU || b.tgt || a.target; if (ckkIs(h) && !h.down && !F.ckk.down && F.ckk.n > 0 && a.move && (a.move.cost > 0 || a.move.ult)) { a.ckRock = 1; F.ckk.rock++; if (F.ckk.rock >= Math.min(CKK_BUMPS, F.living('hero').length)) ckkTip(F, a.actor); else fightEmit(F, 'ckkBump', { unit: h }); } return r; };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments); if (!F.ckk) return r; if (F.def && F.def.ckkTipAt && !F.ckk.tried && F.t > F.def.ckkTipAt) { F.ckk.tried = 1; ckkTip(F, F.living('hero')[0]); } const a = F.act; if (a && ckkIs(a.actor) && !a.actor.down) { const real = a.blows.filter(b => b.input === 'guard'), L = real.length ? real[real.length - 1].L : null; if (a.ckServe && !a.ckEaten && F.t >= a.t0 + (a.ckP ? a.ckP.eat + 0.3 : 1.6)) { a.ckEaten = 1; ckkEat(F, a.actor); } if (a.ckAfter && !a.ckDone && L != null && isFinite(L) && F.t >= L + a.ckAfter) { a.ckDone = 1; if (!F.ckk.down && F.ckk.n < CKK_FULL) { F.ckk.n++; fightEmit(F, 'ckkAdd', { unit: a.actor, n: F.ckk.n, thing: a.ckThing }); } } }
    if (!F.ckk.gone && !F.units.some(u => ckkIs(u) && !u.down)) { F.ckk.gone = true; F.ckk.n = 0; fightEmit(F, 'ckkGone', { unit: F.units.find(ckkIs) }); } return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'ckkPot', name: 'In the Pot', icon: 'ckkPot', short: "At 3, dinner's ready: his side heals and hits harder. Hit him with 2 skills before his next turn to tip the pot over them.", full: "The Cook adds something to his pot every turn. At 3 it's ready, and next turn he feeds his whole side: 16% of their health back, and 30% more damage for 3 turns. Skills and ultimates that hit him bump the pot. A second bump before his next turn (or the first, if only one of you is standing) tips it over his own side and burns them. The fuller it is, the more it hurts." },
  { id: 'ckkBump', name: 'Bumped', icon: 'ckkBump', short: "One more skill on the Cook before his turn and the pot goes over.", full: "A skill or an ultimate has bumped the Cook's pot. One more before his next turn and it goes over, onto his own side. On his turn he steadies it." },
  { id: 'ckkFed', name: 'Well Fed', icon: 'ckkFed', short: "Deals 30% more damage. The number is how many turns are left.", full: "This enemy has had some of the Cook's dinner and deals 30% more damage. The number is how many of its turns are left." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function ckkStatuses(F, u, add) { if (!F.ckk || u.down || u.side !== 'enemy') return; if (ckkIs(u)) { if (F.ckk.n) add('ckkPot', F.ckk.n); if (F.ckk.rock) add('ckkBump', 1); } if (u.ckkFed > 0) add('ckkFed', u.ckkFed); }
