'use strict';
// THE KEG RUNNER (area 1 act 3, plan 46 section 4.2; stand-in name): his moves, kit, his kegs, the powder on the floor, his
// mind and test fights (data and engine only: tools/check.js loads this file in Node). Drawn in js/foes/kegrunner.js,
// effects in kegrunner-fx.js.
//
// A miner who lost the mine to the crawlers and would sooner blow it up than leave it to them. Six kegs on his back, a coal
// shovel, and a mine cart behind him with more.
//
// HIS RULE: SEND IT BACK. A keg goes where it's hit. Block a served one perfectly and it flies back at him; he hits it again,
// faster and harder; block that one perfectly too and it goes off on him, with every keg still on his back, and he's dazed.
//  - he carries six (u.kg.n). Each move uses some; with none left he spends a turn knocking six more out of the cart;
//  - the more he still has when one comes home, the bigger the bang (KR_BANG + KR_BANG_EACH for each).
//
//   krServe  Serve               Lights one off his candle, drops it, lets it bounce once, and bats it across (2.1). Sent back, it
//                                comes again 0.96 s later. 1 keg.
//   krRoll   Three on the Floor  Bowls three slowly across the stage, one at each of them. They go off shortest fuse first (2.95,
//                                3.5, 4.05), which is never the order he bowled them in. 3 kegs.
//   krRide   Fire in the Hole    Stands one on the floor, sits on it, pats it, pulls his cap down, and rides the blast onto one
//                                fighter, shovel first (2.4). 1 keg.
//   krDust   Dust Up             Kicks one over with no fuse in it: black powder all over the floor, both sides. The next fire from
//                                anyone lights it under everybody (KR_FLASH of their health). Water washes it away. 1 keg.
//   krFeed   Wrong End           With a Mine Crawler: he throws it a keg and it eats it. Its next move is a Rush Bite that hits half
//                                as hard again and goes off; knocked out first, it goes off among them instead. 1 keg.
//   krLoad   More Kegs           Three raps on the cart, and they hop up onto the frame. No attack.

const KR_FULL = 6, KR_BANG = 0.05, KR_BANG_EACH = 0.012, KR_FLASH = 0.08, KR_FED = 1.5, KR_BELLY = 0.16, KR_BESIDE = 0.1;
// Serve: how long the keg takes each time across: over, back to him, over again, home
const KR_FLY = [0.6, 0.5, 0.46, 0.42], KR_SERVED = 1.5;
const KR_BOWL = [0.66, 1.06, 1.46];          // when each of the three leaves his hand
const KR_BLAST = 1.86;          // when the one he's sitting on goes off
Object.assign(MOVES, {
  krServe: {
    name: 'Serve', who: 'kegrunner', ranged: true, delay: 1, kegs: 1, hint: 'Space: block  ·  a clean block sends the keg back  ·  Shift: dodge', aimAt: () => null,
    lead: [[0.3, 'svReach', 0.3], [0.5, 'svTake', 0.18], [0.78, 'svLight', 0.26, 'out'], [0.96, 'svLight', 0], [1.1, 'svDrop', 0.14], [1.36, 'svCoil', 0.26], [1.5, 'svHit', 0.12, 'in'], [1.64, 'svFollow', 0.14, 'out'], [1.98, 'svWatch', 0.3]],
    blows: [{ at: KR_SERVED + KR_FLY[0], input: 'guard', wt: 8, str: 1.2, keg: 0, keys: [[0, 'svWatch', 0.05]] }],
    tail: [[0.3, 'svGood', 0.24], [0.75, 'svGood', 0], [1.1, 'idle', 0.34]], end: 1.12,
    // (it came home)
    cutTail: [[0.1, 'svSwingF', 0.02], [0.34, 'svOh', 0.2], [0.42, 'svOh', 0], [0.5, 'svBlown', 0.08, 'out'], [0.95, 'svSat', 0.34], [1.5, 'svSat', 0]], cutEnd: 1.5,
  },
  krRoll: {
    name: 'Three on the Floor', who: 'kegrunner', ranged: true, spread: 'row', delay: 1.3, kegs: 3, plan: (F, a) => krRollPlan(F, a),
    lead: [[0.34, 'roTake', 0.3], [0.56, 'roBack', 0.2], [0.68, 'roLet', 0.12, 'in'], [0.82, 'roTake2', 0.14], [0.96, 'roBack', 0.14], [1.08, 'roLet', 0.12, 'in'], [1.22, 'roTake2', 0.14], [1.36, 'roBack', 0.14], [1.48, 'roLet', 0.12, 'in'], [1.7, 'roLetF', 0.2, 'out'], [2.2, 'roWatch', 0.4], [2.78, 'roEars', 0.22]],
    blows: [
      { at: 2.95, input: 'guard', wt: 6, str: 0.62, keg: 0, big: true, keys: [[0, 'roEarsB', 0.06, 'out'], [0.22, 'roEars', 0.18]] },
      { at: 3.5, input: 'guard', wt: 6, str: 0.62, keg: 1, keys: [[0, 'roEarsB', 0.06, 'out'], [0.22, 'roEars', 0.18]] },
      { at: 4.05, input: 'guard', wt: 6, str: 0.62, keg: 2, keys: [[0, 'roEarsB', 0.06, 'out'], [0.22, 'roEars', 0.18]] }],
    tail: [[0.5, 'roPeek', 0.26], [0.95, 'idle', 0.34]], end: 0.97,
  },
  krRide: {
    name: 'Fire in the Hole', who: 'kegrunner', reach: 24, delay: 1.2, kegs: 1,
    lead: [[0.28, 'svReach', 0.28], [0.5, 'rdSet', 0.22, 'in'], [0.66, 'rdSet', 0], [0.94, 'rdSit', 0.26], [1.12, 'rdPat', 0.12], [1.22, 'rdPatB', 0.1], [1.32, 'rdPat', 0.1], [1.56, 'rdCap', 0.2], [KR_BLAST - 0.04, 'rdTuck', 0.22], [KR_BLAST + 0.06, 'rdGo', 0.1, 'out'], [KR_BLAST + 0.28, 'rdTop', 0.22, 'lin']],
    blows: [{ at: 2.4, input: 'guard', wt: 13, str: 1.6, big: true, shovel: true, keys: [[-0.12, 'rdOver', 0.14], [0, 'rdHit', 0.12, 'in'], [0.1, 'rdHitF', 0.1, 'out']] }],
    tail: [[0.42, 'rdLean', 0.28], [0.66, 'rdTurn', 0.22], [1.4, 'rdHome', 0.7, 'lin'], [1.72, 'idle', 0.3, 'out']], end: 1.74,
  },
  krDust: {
    name: 'Dust Up', who: 'kegrunner', ranged: true, delay: 0.7, kegs: 1, blows: [], bare: true,
    lead: [[0.28, 'svReach', 0.28], [0.5, 'rdSet', 0.22, 'in'], [0.82, 'duBack', 0.3], [0.96, 'duKick', 0.12, 'in'], [1.14, 'duKickF', 0.18, 'out'], [1.4, 'duLook', 0.24], [1.8, 'duLook', 0]],
    tail: [], end: 1.9,
  },
  krFeed: {
    name: 'Wrong End', who: 'kegrunner', ranged: true, delay: 0.7, kegs: 1, blows: [], bare: true,
    lead: [[0.28, 'svReach', 0.28], [0.5, 'svTake', 0.2], [0.78, 'svLight', 0.26, 'out'], [0.98, 'feLow', 0.2], [1.14, 'feUp', 0.14, 'in'], [1.34, 'feUpF', 0.2, 'out'], [1.7, 'svGood', 0.3], [2.2, 'svGood', 0]],
    tail: [], end: 2.3,
  },
  krLoad: {
    name: 'More Kegs', who: 'kegrunner', ranged: true, delay: 0.7, blows: [], bare: true,
    lead: [[0.34, 'loSet', 0.32], [0.5, 'loTapB', 0.14, 'in'], [0.66, 'loSet', 0.14], [0.84, 'loTapB', 0.12, 'in'], [1.0, 'loSet', 0.14], [1.18, 'loTapB', 0.12, 'in'], [1.4, 'loBrace', 0.2], [2.1, 'loBrace', 0], [2.34, 'loUp', 0.22, 'out']],
    tail: [], end: 2.5,
  },
});

// ---------------------------------------------------------------- his kegs, and the powder on the floor
const krIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].kegs;
const krOf = u => u.kg || (u.kg = { n: KR_FULL });
// who each of the three is for: the one he chose and the others in any order, and the third on somebody again when there are
// only two of them. perm: which of the three he bowled goes off first, second and last (never the order he bowled them)
function krRollPlan(F, a) {
  const H = F.living('hero'), R = [a.target, ...H.filter(h => h !== a.target)]; for (let i = R.length - 1; i > 1; i--) { const j = 1 + Math.floor(F.rng() * i); [R[i], R[j]] = [R[j], R[i]]; }
  a.blows.forEach((b, i) => { b.tgt = R[i] || R[Math.floor(F.rng() * R.length)]; }); a.target = a.blows[0].tgt;
  a.krPerm = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]][Math.floor(F.rng() * 5)];
}
const krBurns = (a, b) => ((b && b.def.el) || a.move.el) === 'fire';
// the powder goes up: everybody standing in it, both sides, loses a share of their health. It doesn't fell one of the party, nor
// him while he's in the middle of a move (own)
function krLight(F, own) {
  if (!F.krPowder) return; F.krPowder = null; const hits = [];
  for (const u of F.units) {
    if (u.down || u.off || (u.side === 'enemy' && KITS[u.kind].aloft && !(u.grounded > 0))) continue;
    let n = Math.max(1, Math.round(u.hpMax * KR_FLASH * (u.brace ? 0.5 : 1))); if (u.side === 'hero' || own) n = Math.min(n, u.hp - 1);
    if (n <= 0) continue; fightHurt(F, u, n); if (u.side === 'enemy') F.stats.dealt += n; hits.push({ unit: u, dmg: n });
  }
  fightEmit(F, 'krFlash', { hits });
}
// one comes home, or the pack goes: n of his health and his feet from under him
function krDaze(F, u) { if (u.down || u.broken) return; u.broken = true; u.skip = true; u.stance = null; u.stag = u.stagMax; }
KITS.kegrunner = { name: 'The Keg Runner', art: 'kegrunner', hp: 2300, stats: { str: 40, def: 14, res: 10, spd: 32 }, stagger: 46, weak: ['water'], resist: ['earth'], kegs: true,
  moves: ['krServe', 'krRoll', 'krRide', 'krDust', 'krFeed', 'krLoad'],
  // never the same attack twice running; powder down only when there's a keg left to light it with
  ai: (F, u) => {
    const K = krOf(u), m = u.mem; m.n = (m.n || 0) + 1; if (!K.n) return (m.prev = 'krLoad');
    const bug = F.living('enemy').find(o => o.kind === 'crawler' && !o.krFed);
    let ids = ['krServe', 'krRide']; if (K.n >= 3 && m.n > 1) ids.push('krRoll');
    if (!F.krPowder && K.n >= 2 && m.n > 1 && m.n - (m.dust || -9) > 3) ids.push('krDust');
    if (bug && m.n - (m.fed || -9) > 2) ids.push('krFeed', 'krFeed');
    ids = ids.filter(id => id !== m.prev); m.prev = ids[Math.floor(F.rng() * ids.length)];
    if (m.prev === 'krDust') m.dust = m.n; if (m.prev === 'krFeed') m.fed = m.n;
    return m.prev;
  },
  actEnd: (F, u, a) => { if (a.id === 'krLoad') krOf(u).n = KR_FULL; },
};
FIGHTS.kegrunner = { name: 'The Keg Runner', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'kegrunner', x: 456, y: FIGHT_Y }] };
FIGHTS.kegCrawlers = { name: 'The Keg Runner and a Mine Crawler', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'crawler', x: 430, y: FIGHT_Y + 14 }, { kind: 'kegrunner', x: 512, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') FIGHTS.kegrunnerAct = withParty(FIGHTS.kegrunner, [{ kind: 'mage' }, { kind: 'duelist' }], []);

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (actor.krFed && actor.kind === 'crawler') moveId = 'mcRush';          // (it runs at them with its middle glowing)
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor) return r;
    if (krIs(actor)) {
      const K = krOf(actor), k = a.move.kegs || 0; a.krHad = K.n; K.n = Math.max(0, K.n - k);
      if (moveId === 'krRide') a.krFire = [a.t0 + KR_BLAST]; if (moveId === 'krDust') a.krSpill = a.t0 + 0.96;
      if (moveId === 'krFeed') { a.krBug = F.living('enemy').find(o => o.kind === 'crawler' && !o.krFed) || null; a.krEat = a.t0 + 1.72; }
    }
    if (actor.krFed && actor.kind === 'crawler') { a.krBelly = true; for (const b of a.blows) b.def = Object.assign({}, b.def, { str: b.def.str * KR_FED }); }
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const u = a.actor;
    if (a.id === 'krServe') {
      const back = b.grade === 'clean' && b.key === 'act' && !F.mods.ironWill && !u.down, mk = (i, L, def) => ({ def, i, L, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: Math.max(L - Math.max(OPEN_MIN, F.win.good + 0.08), b.L + 0.02), holdT: null, tgt: b.tgt || a.target });
      if (back && b.i === 0) {
        // sent back: he hits it again, faster
        const L = b.L + KR_FLY[1] + KR_FLY[2]; a.krBack = 1;
        a.blows.push(mk(1, L, { at: 0, input: 'guard', wt: 11, str: 1.55, keg: 1, big: true, keys: [[-KR_FLY[2] - 0.1, 'svCoil2', 0.3], [-KR_FLY[2], 'svHit2', 0.09, 'in'], [-KR_FLY[2] + 0.14, 'svFollow', 0.14, 'out'], [0, 'svWatch', 0.16]] }));
        const r = fr0(F, a, b); fightEmit(F, 'krBack', { unit: a.target, act: a, i: 0 }); return r;
      }
      if (back) {
        // and again: this one goes home. (The keg is the counter: a blow that never comes stands behind this one while it's judged, so none starts)
        a.blows.push(mk(b.i + 1, b.L + 9, b.def)); const T = a.target, r = fr0(F, a, b); a.blows.pop();
        a.krBack = 2; a.done = true; a.cut = true; a.tailLate = 0; a.lastL = b.L; a.krHome = b.L + KR_FLY[3]; a.endT = b.L + a.move.cutEnd; a.krBy = T;
        fightEmit(F, 'krBack', { unit: T, act: a, i: 1 }); return r;
      }
      const r = fr0(F, a, b); krLight(F, true); return r;
    }
    const r = fr0(F, a, b);
    if (a.id === 'krRoll') krLight(F, true);
    if (a.krBelly && a.bi >= a.blows.length) { a.krBelly = false; u.krFed = false; const n = Math.min(u.hp - 1, Math.round(u.hpMax * KR_BELLY)); if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } fightEmit(F, 'krBelly', { unit: u, dmg: Math.max(0, n), hits: [] }); krLight(F, true); }
    if (u.side === 'hero' && F.krPowder && b.dmg > 0 && !a.move.ally) { if (krBurns(a, b)) a.krLit = true; else if ((b.def.el || a.move.el) === 'water') a.krWet = true; }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null;
    if (a && a.krHome && F.t >= a.krHome) {
      const u = a.actor, K = krOf(u), n = Math.round(u.hpMax * (KR_BANG + KR_BANG_EACH * K.n)), had = K.n; a.krHome = null; K.n = 0;
      fightHurt(F, u, n); F.stats.dealt += n; F.stats.counters++; if (n > F.stats.best) { F.stats.best = n; F.stats.bestBy = a.target ? [a.target.kind, 'counter'] : null; } krDaze(F, u); fightEmit(F, 'krHome', { unit: u, dmg: n, kegs: had, by: a.krBy, act: a }); krLight(F, false);
    }
    if (a && a.krFire && F.t >= a.krFire[0]) { a.krFire = null; krLight(F, true); }
    if (a && a.krSpill && F.t >= a.krSpill) { a.krSpill = null; F.krPowder = { by: a.actor.id, t: F.t }; fightEmit(F, 'krPowder', { unit: a.actor }); }
    if (a && a.krEat && F.t >= a.krEat) { a.krEat = null; const o = a.krBug; if (o && !o.down) { o.krFed = true; o.next = Math.min(o.next, F.now + (100 / o.spd) * 0.5); fightEmit(F, 'krEaten', { unit: o }); } }
    return fu0(F);
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    if (a && F.krPowder && a.krLit) krLight(F, false); else if (a && F.krPowder && a.krWet) { F.krPowder = null; fightEmit(F, 'krWash', {}); }
    // a crawler with a keg in it, knocked out: it goes off among its own
    for (const u of F.units) if (u.krFed && u.down) {
      u.krFed = false; const hits = []; for (const o of F.living('enemy')) { const n = Math.round(o.hpMax * KR_BESIDE); fightHurt(F, o, n); F.stats.dealt += n; hits.push({ unit: o, dmg: n }); }
      fightEmit(F, 'krBelly', { unit: u, dmg: 0, hits }); if (F.krPowder) krLight(F, false);
    }
    return fe0(F);
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks krAuto)
// Fire while there's powder down burns all of them for the price of a little of everyone's health; water gets rid of it when the
// party can't afford that. A crawler with a keg in it is best knocked out beside the others.
function krAuto(F, u, id, m, t) {
  if (m.ally || !(m.blows || []).length) return 0; let v = 0;
  if (F.krPowder) { const low = F.living('hero').some(h => h.hp < h.hpMax * 0.35), el = m.el || (m.blows.find(b => b.el) || {}).el; if (el === 'fire') v += low ? -40 : 22 + 14 * F.living('enemy').length; if (el === 'water') v += low ? 45 : 6; }
  if (t && t.krFed) v += 40;
  return v;
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks krStatuses)
function krStatuses(F, u, add) {
  if (u.down) return;
  if (krIs(u)) add('krKegs', krOf(u).n);
  if (u.krFed) add('krFed');
  if (F.krPowder && krIs(u)) add('krPowder');
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'krKegs', name: 'Kegs Left', icon: 'krKegs', short: 'How many kegs he has on his back. Block his Serve CLEAN twice and they all go off on him.',
    full: 'How many kegs he still has on his back. When he bats one at you, a clean block sends it back. He hits it again, faster. Block that one CLEAN too and it goes off on him, with every keg on his back, and leaves him Broken. The more he has left, the more it hurts. With none left he spends a turn getting more.' },
  { id: 'krPowder', name: 'Powder on the Floor', icon: 'krPowder', short: 'The next fire from anyone burns everyone, both sides. A water attack washes it away.',
    full: 'There is black powder all over the floor. The next fire lights it, whether it is yours or his, and everyone standing in it loses 8% of their health. Enemies in the air are safe. A water attack washes it away.' },
  { id: 'krFed', name: 'Ate a Keg', icon: 'krFed', short: 'Its next attack hits 50% harder and blows up. Knock it out first and it blows up beside its friends.',
    full: 'This crawler has swallowed a lit keg. Its next attack hits 50% harder, and then the keg goes off. If you knock it out first, the keg goes off beside the other enemies instead.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
function krIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.krKegs) return;
  const pal = { k: '#1e1817', K: '#4c403c', r: '#e8442e', R: '#981614', w: '#ffffff', y: '#ffd27a', o: '#ff8c28', g: '#7c62a0' };
  STATUS_ART.krKegs = { pal, rows: ['...ww..', '..w....', '.kkKkk.', 'rrrrrrR', 'kkKkkkk', 'rrrrrrR', '.kkKkk.'] };
  STATUS_ART.krPowder = { pal, rows: ['...y...', '..yoy..', '...y...', '.......', '..kKk..', '.kkKkkk', 'kkkkKkk'] };
  STATUS_ART.krFed = { pal, rows: ['.g...g.', '..ggg..', '.gkkkg.', 'ggrrrgg', '.gkkkg.', '..yoy..', '...y...'] };
}
krIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', krIcons);
