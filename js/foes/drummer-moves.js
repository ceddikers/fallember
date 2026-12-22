'use strict';
// THE STORM DRUMMER (docs/plan/66-the-storm-drummer.md): an optional road boss of the Ash Flats (act 4). Stand-in name.
// A festival drummer with a ring of five small drums on his back. He plays them with two sticks and lightning answers.
// His body: js/foes/drummer.js. Effects, sounds, entrance, fall: drummer-fx.js. The road stop: js/drumman.js. All his own: thd.
//
// HIS RULE, FIVE DRUMS. Every attack of his that gets through lights one drum (Storm Front lights two). Each lit drum
// makes him hit 10% harder. With all five lit his next turn is Five Thunders, on everyone; then the drums go dark.
// A CLEAN block puts one lit drum out. Breaking him puts them all out.
//
//   thdTap     Two-Beat          two quick beats, two small bolts on one fighter (1.2, 1.62)
//   thdClap    Thunderclap       both sticks down on the top drums, one great bolt on one fighter (1.75)
//   thdRoll    Rolling Thunder   a roll round the ring, a bolt on each of three fighters (1.5, 1.95, 2.4)
//   thdDive    Skyfall           he jumps high and comes down on one fighter, sticks first (1.7)
//   thdFront   Storm Front       a spin, both sticks out: wind and sparks on everyone, light, and two drums lit (1.5, 1.95, 2.4)
//   thdUlt     Five Thunders     the ring opens wide over him, the sky goes dark, five drums, five bolts, the last the biggest

const THD_UP = 0.1;
const thdIs = u => !!u && u.kind === 'drummer', thdOf = F => F.units.find(thdIs) || null;
const thdRow = (n, t0, gap, def) => Array.from({ length: n }, (_, i) => Object.assign({ at: t0 + i * gap, input: 'guard' }, def));
// a blow for each of them and no more than n
function thdTrim(F, a, n) { const k = Math.min(n, F.living('hero').length); a.blows = a.blows.slice(0, Math.max(1, k)); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt; }
// five bolts whoever is left: the targets go round the party in a random order, never the same one twice running
function thdFive(F, a) {
  const H = F.living('hero'); if (!H.length) return; let last = null;
  a.blows.forEach((b, i) => { let L = H.filter(h => h !== last); if (!L.length) L = H; b.tgt = L[Math.floor(F.rng() * L.length)]; last = b.tgt; b.i = i; }); a.target = a.blows[0].tgt;
}

Object.assign(MOVES, {
  thdTap: {
    name: 'Two-Beat', who: 'drummer', ranged: true, delay: 0.95, thd: 'tap',
    lead: [[0.45, 'tUpR', 0.45], [0.8, 'tUpR', 0]],
    blows: [{ at: 1.2, input: 'guard', wt: 5, str: 0.5, lit: true, keys: [[-0.3, 'tHitR', 0.1, 'in'], [-0.12, 'tUpL', 0.16]] },
      { at: 1.62, input: 'guard', wt: 5, str: 0.55, keys: [[-0.3, 'tHitL', 0.1, 'in'], [0, 'tHitL', 0]] }],
    tail: [[0.3, 'tHitL', 0], [0.8, 'idle', 0.5]], end: 0.85,
  },
  thdClap: {
    name: 'Thunderclap', who: 'drummer', ranged: true, delay: 1.1, thd: 'clap',
    lead: [[0.5, 'cSet', 0.5], [1.1, 'cUp', 0.6, 'lin'], [1.3, 'cUp', 0]],
    blows: [{ at: 1.75, input: 'guard', wt: 10, str: 1.25, big: true, lit: true, keys: [[-0.38, 'cHit', 0.12, 'in'], [0, 'cHit', 0]] }],
    tail: [[0.45, 'cHit', 0], [1.0, 'idle', 0.55]], end: 1.05,
  },
  thdRoll: {
    name: 'Rolling Thunder', who: 'drummer', ranged: true, delay: 1.15, thd: 'roll', spread: 'row', mix: true, wild: true, plan: (F, a) => thdTrim(F, a, 3),
    lead: [[0.5, 'tUpR', 0.5], [0.9, 'tUpR', 0]],
    blows: thdRow(3, 1.5, 0.45, { wt: 6, str: 0.7 }).map((b, i) => Object.assign(b, { lit: !i, keys: [[-0.34, i & 1 ? 'tHitL' : 'tHitR', 0.1, 'in'], [-0.12, i & 1 ? 'tUpR' : 'tUpL', 0.18]] })),
    tail: [[0.3, 'tUpR', 0], [0.9, 'idle', 0.6]], end: 0.95,
  },
  thdDive: {
    name: 'Skyfall', who: 'drummer', reach: 26, delay: 1.1, thd: 'dive',
    lead: [[0.4, 'dCrouch', 0.4], [0.62, 'dCrouch', 0], [1.0, 'dAir', 0.38, 'out'], [1.25, 'dAirHi', 0.25, 'lin']],
    blows: [{ at: 1.7, input: 'guard', wt: 9, str: 1.1, big: true, lit: true, keys: [[-0.3, 'dFall', 0.16, 'in'], [-0.1, 'dLand', 0.1, 'in'], [0, 'dLand', 0]] }],
    tail: [[0.35, 'dLand', 0], [0.6, 'dBack', 0.25, 'out'], [1.0, 'idle', 0.4]], end: 1.05,
  },
  thdFront: {
    name: 'Storm Front', who: 'drummer', ranged: true, delay: 1.2, thd: 'front', spread: 'row', mix: true, wild: true, plan: (F, a) => thdTrim(F, a, 3),
    lead: [[0.5, 'fWind', 0.5], [0.85, 'fWind', 0], [1.05, 'fSpin', 0.2, 'in'], [1.2, 'fOut', 0.15, 'out']],
    blows: thdRow(3, 1.5, 0.45, { wt: 5, str: 0.5, keys: [[0, 'fOut', 0]] }).map((b, i) => Object.assign(b, { lit: i < 2 })),
    tail: [[0.4, 'fOut', 0], [1.0, 'idle', 0.6]], end: 1.05,
  },
  thdUlt: {
    name: 'Five Thunders', who: 'drummer', ranged: true, delay: 1.4, thd: 'ult', ult: true, plan: thdFive,
    lead: [[0.6, 'cSet', 0.6], [1.5, 'uRise', 0.9, 'out'], [2.2, 'uRise', 0]],
    blows: thdRow(5, 2.8, 0.5, { wt: 7, str: 0.8 }).map((b, i) => Object.assign(b, i < 4 ? { keys: [[-0.36, i & 1 ? 'uHitL' : 'uHitR', 0.1, 'in'], [-0.14, i & 1 ? 'uUpR' : 'uUpL', 0.2]] } : { at: 5.1, str: 1.3, big: true, wt: 12, keys: [[-0.6, 'uBig', 0.3, 'lin'], [-0.3, 'cHit', 0.12, 'in'], [0, 'cHit', 0]] })),
    tail: [[0.6, 'cHit', 0], [1.4, 'idle', 0.8]], end: 1.5,
  },
});

// ---------------------------------------------------------------- his rule
function thdSet(F, u, n, how, by) {
  const was = u.thdLit || 0; n = clamp(n, 0, 5); if (n === was) return; u.thdLit = n;
  fightEmit(F, n > was ? 'thdLit' : 'thdOut', { unit: u, n, was, how, by });
  if (n >= 5 && !u.down) fightEmit(F, 'thdFull', { unit: u });
}

KITS.drummer = { name: 'The Storm Drummer', art: 'drummer', bossy: true, hp: 22000, stats: { str: 106, mag: 50, def: 16, res: 18, spd: 53, eva: 6 }, stagger: 50, weak: [], resist: [],
  immune: ['sleep', 'frozen', 'confused', 'doom'],
  moves: ['thdTap', 'thdClap', 'thdRoll', 'thdDive', 'thdFront', 'thdUlt'],
  ai: (F, u) => {
    const m = u.mem, many = F.living('hero').length > 1;
    if ((u.thdLit || 0) >= 5) { m.last = 'thdUlt'; return 'thdUlt'; }
    const L = ['thdTap', 'thdClap', 'thdDive'].concat(many ? ['thdRoll', 'thdFront'] : []), P = L.filter(id => id !== m.last && id !== m.prev);
    m.prev = m.last; m.last = (P.length ? P : L)[Math.floor(F.rng() * (P.length || L.length))]; return m.last;
  } };
FIGHTS.drummer = { name: 'The Storm Drummer', field: 'steppe', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'drummer', x: 470, y: FIGHT_Y }] };
// test fights: thd3 = three drums lit already, thd5 = all five (Five Thunders first)
for (const n of [3, 5]) FIGHTS['thd' + n] = Object.assign({}, FIGHTS.drummer, { thdLit: n });
if (typeof withParty === 'function') for (const id of ['drummer', 'thd3', 'thd5']) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o), u = thdOf(F); if (u) u.thdLit = def.thdLit || 0; return F; };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, thdIs(from) && to && to.side !== from.side ? (mul == null ? 1 : mul) * (1 + THD_UP * (from.thdLit || 0)) : mul, K); };
  // a blow of his lands: clean, a drum goes out; any other way, the blows marked for it light one. Him broken: all out
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    const r = em0(F, type, data);
    if (type === 'land' && data && data.act) {
      const a = data.act, u = a.actor, b = data.blow;
      if (thdIs(u) && !u.down && a.id !== 'thdUlt' && b) { if (data.grade === 'clean') thdSet(F, u, (u.thdLit || 0) - 1, 'clean', b.tgt || a.target); else if (b.def.lit && !data.evaded) thdSet(F, u, (u.thdLit || 0) + 1, 'hit'); }
      if (data.broke && thdIs(data.broke)) thdSet(F, data.broke, 0, 'broke');
    }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) { const a = F.act; if (a && a.id === 'thdUlt' && thdIs(a.actor)) { a.actor.thdUlts = (a.actor.thdUlts || 0) + 1; thdSet(F, a.actor, 0, 'spent'); } return fe0(F); };
}

// ---------------------------------------------------------------- status icon (main.js unitStatuses asks thdStatuses)
function thdStatuses(F, u, add) { if (!u.down && thdIs(u) && u.thdLit) add('thdLit', u.thdLit); }
if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'thdLit', name: 'Lit Drums', icon: 'thdLit', short: 'He hits 10% harder for each lit drum. At five he uses Five Thunders. A CLEAN block puts one out.',
    full: "How many of his five drums are lit. Each attack of his that gets through lights one, and Storm Front lights two. He hits 10% harder for each. With all five lit, his next turn is Five Thunders on everyone. A CLEAN block puts one drum out, and breaking him puts them all out." };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
function thdIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.thdLit) return;
  STATUS_ART.thdLit = { pal: { k: '#1a1208', g: '#a0701c', G: '#ffd860', w: '#fff8d8', r: '#a02c34' }, rows: ['..kkk..', '.kGwGk.', 'kGwwwGk', 'kGwGwGk', 'kGGwGGk', '.kGGGk.', '..rrr..'] };
}
thdIcons(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', thdIcons);          // (2026-12-23: the icon table is made after this file; with the drums lit, the health row had nothing to draw and stopped the picture)
