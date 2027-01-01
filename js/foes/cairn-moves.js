'use strict';
// THE CAIRN (area 2 act 2, plan 46 section 6.1): its moves, kit, its rule, its mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/cairn.js, effects in cairn-fx.js. Its own names start with cnr.
//
// Travellers pile a stone on it for luck. It has had a hundred years of luck.
//
// ITS RULE: ONE TOO MANY. It stands CNR_START stones high (u.cnN), and at the end of each of its turns it calls up another, to
// CNR_MAX. Each stone makes it hit CNR_STR harder. An attack of the party's that costs CNR_SOLID Focus or more is a solid one
// (and so is an ultimate, a pair move, or anything of earth):
//  - under CNR_TALL stones it knocks one off (never under CNR_LOW);
//  - at CNR_TALL or more it brings the lot down: CNR_CRASH of its health, and two turns gone (cnrHeap, cnrStack), then CNR_START again.
// (CNR_MAX is CNR_TALL: an eighth stone put its head behind the party's health.) At CNR_TALL, blocking a whole attack of its perfectly brings it down too. A storm attack adds a stone instead of taking one.
// So: take stones off as they come, or save up, let it grow, and spend it all at seven.
//
//   cnrSkim     Skim      The bottom stone shoots out from under it, skips twice over the ground and hits one of them (1.85).
//   cnrBow      Bow       Hops close, and leans. And leans. The top stone comes down on somebody at the end of the arc (2.75).
//   cnrScatter  Scatter   The light goes white from the bottom up and every stone flies out on a thread: one for each of them, a
//                         second for somebody at six stones or more (2.1, 2.65, 3.2, 3.75). They stack up again out of order.
//   cnrOffer    Offering  The small things lift off first. Then a stone comes up out of the ground. The coin, the ribbon and the
//                         boot go round it, and it takes CNR_WARD of the damage until its next turn.
//   cnrHeap, cnrStack     In pieces, and then back up.
//
// WITH A ROD BEARER: it calls a bolt down on the Cairn (cnrFeed): two stones at once.

const CNR_START = 4, CNR_LOW = 3, CNR_TALL = 7, CNR_MAX = 7, CNR_SOLID = 2, CNR_STR = 0.12, CNR_CRASH = 0.25, CNR_WARD = 0.6;
Object.assign(MOVES, {
  cnrSkim: {
    name: 'Skim', who: 'cairn', ranged: true, delay: 1.1, skim: true,
    lead: [[0.45, 'cnSink', 0.45], [0.95, 'cnSinkB', 0.5, 'lin'], [1.22, 'cnSinkC', 0.27, 'out'], [1.34, 'cnKickOut', 0.12, 'in']],
    blows: [{ at: 1.85, input: 'guard', wt: 9, str: 1.15, big: true, keys: [[-0.3, 'cnDrop', 0.2, 'in'], [0, 'cnDropB', 0.3]] }],
    tail: [[0.6, 'idle', 0.6], [1.2, 'idle', 0]], end: 1.3,
  },
  cnrBow: {
    name: 'Bow', who: 'cairn', reach: 112, delay: 1.35, bow: true, holdPc: true,
    lead: [[0.2, 'cnCrouch', 0.2], [0.46, 'cnHop1', 0.26, 'lin'], [0.6, 'cnHop1', 0], [0.86, 'cnHop2', 0.26, 'lin'], [1.0, 'cnHop2', 0], [1.2, 'cnRear', 0.2], [2.0, 'cnLean', 0.8], [2.4, 'cnLeanB', 0.4, 'lin']],
    blows: [{ at: 2.75, input: 'guard', wt: 14, str: 1.6, big: true, body: true, keys: [[0, 'cnFall', 0.24, 'in'], [0.05, 'cnBowed', 0.05, 'lin'], [0.15, 'cnBowedB', 0.1, 'out'], [0.3, 'cnBowedB', 0]] }],
    tail: [[0.72, 'cnSwing', 0.42, 'out'], [1.02, 'cnSwingB', 0.3], [1.22, 'cnHop2', 0.2], [1.48, 'cnHome1', 0.26, 'lin'], [1.58, 'cnHome1', 0], [1.84, 'cnHome0', 0.26, 'lin'], [2.1, 'idle', 0.26]], end: 2.15,
  },
  cnrScatter: {
    name: 'Scatter', who: 'cairn', ranged: true, spread: 'row', mix: true, delay: 1.3, scatter: true, plan: (F, a) => cnrRowPlan(F, a),
    lead: [[0.3, 'cnWhite0', 0.3], [1.0, 'cnWhite', 0.7, 'lin'], [1.14, 'cnTight', 0.14, 'in'], [1.3, 'cnOut', 0.16, 'out']],
    blows: [2.1, 2.65, 3.2, 3.75].map(at => ({ at, input: 'guard', wt: 7, str: 0.66, keys: [[0, 'cnOut', 0.1]] })),
    tail: [[0.5, 'cnOut', 0.1], [1.3, 'idle', 0.5]], end: 1.4,
  },
  cnrOffer: {
    name: 'Offering', who: 'cairn', hint: 'It takes less damage until its next turn', ranged: true, delay: 1, blows: [], bare: true, offer: true,
    lead: [[0.5, 'cnCall', 0.5], [1.2, 'cnCallB', 0.7, 'lin'], [1.5, 'cnCall', 0.3], [1.9, 'idle', 0.4]], tail: [], end: 1.95,
  },
  cnrHeap: {
    name: 'In Pieces', who: 'cairn', hint: 'It is in pieces. No attack this turn', ranged: true, delay: 0.8, blows: [], bare: true,
    lead: [[0.4, 'cnStir', 0.4], [0.9, 'cnStir', 0], [1.3, 'idle', 0.4]], tail: [], end: 1.35,
  },
  cnrStack: {
    name: 'Back Up', who: 'cairn', hint: 'It stacks itself up again. No attack this turn', ranged: true, delay: 0.8, blows: [], bare: true,
    lead: [[0.4, 'cnStir', 0.4], [1.5, 'cnStir', 0], [1.9, 'idle', 0.4]], tail: [], end: 1.95,
  },
});
// one stone for each of them, and at six stones or more another for somebody who hasn't just had one
function cnrRowPlan(F, a) {
  const n = F.living('hero').length, more = n > 1 && (a.actor.cnN || 0) >= 6, T = a.blows.slice(0, n).map(b => b.tgt); a.blows = a.blows.slice(0, Math.min(4, n + (more ? 1 : 0)));
  a.blows.forEach((b, i) => { b.i = i; if (i >= n) b.tgt = T[Math.floor(F.rng() * (n - 1))]; }); a.target = a.blows[0].tgt;
}

// ---------------------------------------------------------------- its rule
const cnrIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].stones;
const cnrEl = (m, bl, el) => m.el === el || (bl || m.blows || []).some(b => (b.def || b).el === el);
const cnrSolid = (m, bl) => (m.cost || 0) >= CNR_SOLID || !!m.ult || !!m.pair || cnrEl(m, bl, 'earth');
function cnrAdd(F, u, n, why) { let k = 0; while (k < n && u.cnN < CNR_MAX && !u.cnDown) { u.cnN++; k++; } if (k) fightEmit(F, 'cnrAdd', { unit: u, n: u.cnN, k, why }); return k; }
function cnrKnock(F, u, by) { if (u.cnDown || u.cnN <= CNR_LOW) return; u.cnN--; fightEmit(F, 'cnrKnock', { unit: u, n: u.cnN, by }); }
function cnrCrash(F, u, by) {
  if (u.cnDown || u.down) return; const dmg = Math.min(u.hp, Math.round(u.hpMax * CNR_CRASH)); u.cnDown = 2; u.cnWard = false; fightEmit(F, 'cnrCrash', { unit: u, by, dmg, n: u.cnN }); u.cnN = 0; fightHurt(F, u, dmg); F.stats.dealt += dmg;
}

KITS.cairn = { name: 'The Cairn', art: 'cairn', hp: 2000, stats: { str: 46, def: 15, res: 9, spd: 24 }, stagger: 50, weak: ['earth'], resist: ['storm'], stones: true, immune: ['bleed', 'poison', 'sleep'],
  moves: ['cnrSkim', 'cnrBow', 'cnrScatter', 'cnrOffer', 'cnrHeap', 'cnrStack'],
  ai: (F, u) => {
    const m = u.mem; if (u.cnDown) return u.cnDown > 1 ? 'cnrHeap' : 'cnrStack';
    m.n = (m.n || 0) + 1; if (m.n > 1 && u.cnN <= 5 && (m.off || 0) < m.n - 2 && F.rng() < 0.4) { m.off = m.n; m.last = 'cnrOffer'; return 'cnrOffer'; }
    const L = ['cnrSkim', 'cnrBow', 'cnrScatter'].filter(id => id !== m.last && (id !== 'cnrScatter' || F.living('hero').length > 1)); m.last = L[Math.floor(F.rng() * L.length)]; return m.last;
  } };
FIGHTS.cairn = { name: 'The Cairn', field: 'ridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'cairn', x: 462, y: FIGHT_Y }] };
FIGHTS.cnrKite = { name: 'The Cairn and a Storm Kite', field: 'ridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'kite', x: 404, y: FIGHT_Y + 14 }, { kind: 'cairn', x: 508, y: FIGHT_Y - 10 }] };
FIGHTS.cnrRod = { name: 'The Cairn and a Rod Bearer', field: 'ridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'cairn', x: 430, y: FIGHT_Y + 12 }, { kind: 'rodbearer', x: 534, y: FIGHT_Y - 12 }] };
FIGHTS.cnrRam = { name: 'The Cairn and a Thunder Ram', field: 'ridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ram', x: 408, y: FIGHT_Y + 16 }, { kind: 'cairn', x: 516, y: FIGHT_Y - 12 }] };
if (typeof withParty === 'function') for (const [id, need] of [['cairn', 'cairn'], ['cnrKite', 'kite'], ['cnrRod', 'rodbearer'], ['cnrRam', 'ram']]) if (KITS[need]) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], []);

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o); for (const u of F.units) if (cnrIs(u)) { u.cnN = def.cnN || CNR_START; u.cnDown = 0; } return F; };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { let k = mul; if (cnrIs(from) && from.side !== to.side) k *= 1 + CNR_STR * ((from.cnN || CNR_START) - CNR_START); if (cnrIs(to) && to.cnWard) k *= CNR_WARD; return fd0(from, to, d, m, k, K); };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (cnrIs(actor)) actor.cnWard = false; const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor) return r;
    if (moveId === 'cnrOffer') a.cnAt = [[a.t0 + 0.75, () => cnrAdd(F, actor, 1, 'offer')]]; if (moveId === 'cnrStack') a.cnAt = [[a.t0 + 0.3, () => { actor.cnDown = 0; actor.cnN = CNR_START; fightEmit(F, 'cnrUp', { unit: actor }); }]];
    if (moveId === 'cnrFeed') { const C = cnrFood(F); a.cnC = C; a.cnAt = [[a.t0 + 1.5, () => { if (C && !C.down) { fightEmit(F, 'cnrFed', { unit: C, by: actor }); cnrAdd(F, C, 2, 'bolt'); } }]]; }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) { const a = F.phase === 'act' ? F.act : null; if (a && a.cnAt) while (a.cnAt.length && F.t >= a.cnAt[0][0]) { const f = a.cnAt.shift()[1]; if (!a.actor.down) f(); } return fu0(F); };
  const fr0 = fightResolve;
  // what an attack does to the stones, once, on the last blow of it that counts
  const settle = (F, a) => { if (!a.cnOn || a.cnDid) return; a.cnDid = true; const solid = cnrSolid(a.move, a.blows), storm = cnrEl(a.move, a.blows, 'storm'); for (const u of a.cnOn) { if (u.down || u.cnDown) continue; if (solid && u.cnN >= CNR_TALL) cnrCrash(F, u, a.actor); else if (storm) cnrAdd(F, u, 1, 'storm'); else if (solid) cnrKnock(F, u, a.actor); } };
  fightResolve = function (F, a, b) {
    if (a.actor.side !== 'hero') return fr0(F, a, b); const T = F.living('enemy').filter(cnrIs); if (!T.length) return fr0(F, a, b); const pre = T.map(u => u.hp), r = fr0(F, a, b);
    T.forEach((u, i) => { if (u.hp < pre[i]) (a.cnOn || (a.cnOn = new Set())).add(u); }); if (b.i === a.blows.length - 1) settle(F, a); return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor; let wait = 0;
    if (a && a.cnOn) settle(F, a);
    if (a && cnrIs(u) && !u.down) {
      if (a.id === 'cnrHeap') u.cnDown = 1;
      else if (a.id === 'cnrOffer') { u.cnWard = true; fightEmit(F, 'cnrWard', { unit: u }); if (cnrAdd(F, u, 1, 'turn')) wait = 0.45; }
      else if (a.id !== 'cnrStack' && !u.cnDown) {
        if (u.cnN >= CNR_TALL && a.blows.length && a.blows.every(b => b.grade === 'clean')) { cnrCrash(F, u, a.target); wait = 0.9; } else if (!u.broken && cnrAdd(F, u, 1, 'turn')) wait = 0.45;
      }
    }
    const r = fe0(F); if (wait && F.phase === 'gap') F.gapT += wait; return r;
  };
}

// ---------------------------------------------------------------- with a Rod Bearer
MOVES.cnrFeed = {
  name: 'Strike the Stones', who: 'rodbearer', hint: 'The Cairn grows by two stones', ranged: true, delay: 1.1, blows: [], bare: true, feed: true,
  lead: [[0.3, 'cdLift', 0.3], [0.75, 'cdHigh', 0.4, 'out'], [1.3, 'cdHigh', 0], [1.5, 'cdZap', 0.06, 'in'], [1.64, 'cdZapF', 0.12, 'out'], [2.0, 'cdDown', 0.35], [2.5, 'idle', 0.45, 'out']], tail: [], end: 2.6,
};
// the one worth feeding: standing, and not so tall that two more would be wasted
const cnrFood = F => F.living('enemy').find(q => cnrIs(q) && !q.off && !q.cnDown && !q.broken && q.cnN <= CNR_MAX - 2) || null;
if (KITS.rodbearer) {
  KITS.rodbearer.moves = KITS.rodbearer.moves.concat('cnrFeed'); const ai0 = KITS.rodbearer.ai;
  KITS.rodbearer.ai = function (F, u) { const m = u.mem; m.cnK = (m.cnK || 0) + 1; if (m.cnK >= 3 && u.stance !== 'rbHot' && cnrFood(F)) { m.cnK = 0; m.prev = 'cnrFeed'; return 'cnrFeed'; } return ai0(F, u); };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks cnrAuto)
// At seven, anything solid, at once. At five or six, keep it for the next turn or two, unless it's nearly dead or someone is
function cnrAuto(F, u, id, m, t) {
  if (m.ally || !t || !cnrIs(t) || !(m.blows || []).length || t.cnDown) return 0; const solid = cnrSolid(m), n = t.cnN; if (n >= CNR_TALL) return solid ? t.hpMax * CNR_CRASH : 0;
  if (cnrEl(m, null, 'storm')) return n === CNR_TALL - 1 ? 60 : -20; const weak = F.living('hero').some(h => h.hp < h.hpMax * 0.35); return solid ? (weak ? 40 : n >= 5 ? -50 : 0) : 0;
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks cnrStatuses)
function cnrStatuses(F, u, add) { if (u.down || !cnrIs(u)) return; if (u.cnDown) { add('cnrPieces'); return; } add(u.cnN >= CNR_TALL ? 'cnrTall' : 'cnrStones', u.cnN); if (u.cnWard) add('cnrOffered'); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  ['cnrStones', 'Stones', 'Adds a stone every turn and hits harder for each one. At 7 or more, a skill that costs 2 or more brings it all down.', 'How many stones high it is. It adds one at the end of every turn, and each one makes it hit 12% harder. A skill that costs 2 or more knocks one off, down to 3. But if you let it get to 7, that same skill brings the whole thing down: it loses a quarter of its health and two turns. Lightning adds a stone.'],
  ['cnrTall', 'Too Tall', 'A skill that costs 2 or more brings it all down. So does blocking its whole attack CLEAN.', 'It\'s 7 stones high or more, and it can hardly stand. Any skill that costs 2 or more brings it all down, and so does blocking one of its attacks CLEAN. It loses a quarter of its health and two turns.'],
  ['cnrPieces', 'In Pieces', 'It fell apart. It can\'t attack until it has stacked itself up again.', 'It fell apart. It loses two turns putting itself back together, and then it\'s four stones high again.'],
  ['cnrOffered', 'Offering', 'Takes 40% less damage until its next turn.', 'The coin, the ribbon and the boot are going round it. It takes 40% less damage until its next turn.'],
]) { const g = { id: e[0], name: e[1], icon: e[0], short: e[2], full: e[3] }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function cnrIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.cnrStones) return;
  const pal = { k: '#141821', g: '#414c5c', G: '#667487', w: '#c8d6e4', b: '#4a9cf0', B: '#c8ecff', m: '#5c8a50', r: '#cc3c40', y: '#ffc94a', o: '#6e482a' };
  STATUS_ART.cnrStones = { pal, rows: ['..mmm..', '..gGg..', '..bBb..', '.gGGwg.', '..bBb..', 'gGGGGwg', 'kgggggk'] };
  STATUS_ART.cnrTall = { pal, rows: ['mmm..r.', '.gGg.r.', '..bB.r.', '.gGwg..', '.Bb..r.', 'gGGwg..', '.ggggk.'] };
  STATUS_ART.cnrPieces = { pal, rows: ['.......', '.......', '...gw..', '.k.gGg.', 'gw..kk.', 'gGgkgGw', 'kkk.kgg'] };
  STATUS_ART.cnrOffered = { pal, rows: ['..yy...', '.yBy..r', '..y..rr', '.gGg..r', 'gGGwg..', 'o.ggg..', 'ooo....'] };
}
cnrIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', cnrIcons);
