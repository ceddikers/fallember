'use strict';
// THE SLEEPER (area 3 act 3, an elite, plan 54 section 4): its moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/sleeper.js.
// Every name of its own starts with slp.
//
// A hare the size of a cart, asleep across the ring. Nothing in here makes a sound, so it has been asleep for a very long time.
//
// ITS RULE: NOISE.
//  - every press of yours that isn't clean makes a noise (SLP_LOUD for one you miss). At SLP_MAX it wakes up, right away;
//  - asleep it takes three times the damage, and only twitches. Those are small, and they count for noise too;
//  - awake it's the hardest hitter in here. After SLP_AWAKE moves it lies back down, and the count starts again.
//
//   asleep:
//   slpEar    Ear Flop         One long ear comes down on the floor, and then the other: a slap of air each (1.1, 1.55).
//   slpFoot   Dream Kick       It's running, in there. One back foot knocks the floor and the knock runs to you (1.25).
//   slpSigh   Breathes Out     Three snores. Each one blows on somebody (1.4, 1.95, 2.5).
//   awake:
//   slpWide   Wide Awake       Both ears go up, and both back feet come down (1.5, 1.68, 1.86).
//   slpLeap   Whole Weight     It jumps on you (1.6).
//   slpBox    Boxing           It stands up and hits you with its front feet: one, two, three, and one more (1.1, 1.36, 1.62, 2.1).
//   slpDrum   Drumming         One back foot, over and over: four fast and one late. Each knock finds one of you (1.2, 1.65, 2.1, 2.55, 3.2).
//   slpBoth   Both Feet        It leans right back and kicks with both at once (1.5).
//   slpDown   Lies Back Down   It turns round, flops, and it's gone again. The flop's for one of you (1.4).

const SLP_MAX = 8, SLP_LOUD = 2, SLP_AWAKE = 3, SLP_OPEN = 3;
Object.assign(MOVES, {
  slpEar: {
    name: 'Ear Flop', who: 'sleeper', ranged: true, delay: 1.1,
    lead: [[0.44, 'slTwitch', 0.4], [0.86, 'slEarA', 0.4]],
    blows: [{ at: 1.1, input: 'guard', wt: 4, str: 0.4, keys: [[-0.12, 'slEar', 0.14, 'in'], [0.08, 'slEarF', 0.14, 'out']] }, { at: 1.55, input: 'guard', wt: 4, str: 0.45, keys: [[-0.26, 'slEarB', 0.18], [-0.12, 'slEar2', 0.14, 'in'], [0.08, 'slEar2F', 0.14, 'out']] }],
    tail: [[0.6, 'idle', 0.5]], end: 0.7,
  },
  slpFoot: {
    name: 'Dream Kick', who: 'sleeper', ranged: true, delay: 1.1,
    lead: [[0.3, 'slRunA', 0.28], [0.54, 'slRunB', 0.2], [0.78, 'slRunA', 0.2]],
    blows: [{ at: 1.25, input: 'guard', wt: 6, str: 0.75, keys: [[-0.3, 'slRunB', 0.14, 'in'], [-0.12, 'slRunF', 0.16, 'out']] }],
    tail: [[0.3, 'slRunA', 0.2], [0.8, 'idle', 0.46]], end: 0.9,
  },
  slpSigh: {
    name: 'Breathes Out', who: 'sleeper', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.9, 'slIn', 0.86]],
    blows: [1.4, 1.95, 2.5].map((at, i) => ({ at, input: 'guard', wt: 3, str: 0.4, keys: (i ? [[-0.3, 'slIn', 0.2]] : []).concat([[-0.06, 'slOut', 0.2, 'in']]) })),
    tail: [[0.8, 'idle', 0.6]], end: 0.9,
  },
  slpWide: {
    name: 'Wide Awake', who: 'sleeper', ranged: true, spread: 'sweep', delay: 0.9,
    lead: [[0.34, 'slEye', 0.3, 'out'], [0.74, 'slUp', 0.4, 'out'], [1.14, 'slUpB', 0.36]],
    blows: [1.5, 1.68, 1.86].map((at, i) => ({ at, input: 'guard', wt: 7, str: 0.8, slot: i, pass: 0, big: !i, keys: i ? [] : [[-0.16, 'slHop', 0.16, 'out'], [0, 'slThump', 0.14, 'in'], [0.2, 'slThumpF', 0.18, 'out']] })),
    tail: [[0.4, 'slThumpF', 0], [0.9, 'lateIdle', 0.46]], end: 0.95,
  },
  slpLeap: {
    name: 'Whole Weight', who: 'sleeper', reach: 22, delay: 1.1,
    lead: [[0.5, 'slCrouch', 0.46], [0.9, 'slCrouchB', 0.36], [1.16, 'slSpring', 0.2, 'out'], [1.4, 'slAir', 0.26]],
    blows: [{ at: 1.6, input: 'guard', wt: 13, str: 1.6, big: true, keys: [[0, 'slLand', 0.18, 'in'], [0.16, 'slLandF', 0.16, 'out']] }],
    tail: [[0.5, 'slLandF', 0], [0.86, 'slBackA', 0.3], [1.2, 'slBack', 0.32, 'lin'], [1.6, 'lateIdle', 0.34]], end: 1.62,
  },
  slpBox: {
    name: 'Boxing', who: 'sleeper', reach: 52, delay: 1.1,
    lead: [[0.4, 'slGo', 0.36], [0.82, 'slRear', 0.38]],
    blows: [{ at: 1.1, input: 'guard', wt: 4, str: 0.5, keys: [[-0.12, 'slJabA', 0.1], [0, 'slJab', 0.1, 'in']] }, { at: 1.36, input: 'guard', wt: 4, str: 0.5, keys: [[-0.13, 'slJabB', 0.1], [0, 'slJab2', 0.1, 'in']] }, { at: 1.62, input: 'guard', wt: 4, str: 0.5, keys: [[-0.13, 'slJabA', 0.1], [0, 'slJab', 0.1, 'in'], [0.1, 'slJabA', 0.1, 'out']] }, { at: 2.1, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.18, 'slRearB', 0.18], [0, 'slBoth', 0.14, 'in'], [0.16, 'slBothF', 0.16, 'out']] }],
    tail: [[0.4, 'slBothF', 0], [1.0, 'slBack', 0.5, 'lin'], [1.4, 'lateIdle', 0.36]], end: 1.42,
  },
  slpDrum: {
    name: 'Drumming', who: 'sleeper', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1,
    lead: [[0.4, 'slListen', 0.36], [0.8, 'slFootUp', 0.34]],
    blows: [1.2, 1.65, 2.1, 2.55, 3.2].map((at, i) => ({ at, input: 'guard', wt: i > 3 ? 8 : 5, str: i > 3 ? 0.85 : 0.48, big: i > 3, keys: [[-0.28, 'slFootUp', i > 3 ? 0.2 : 0.08], [-0.2, 'slFootDn', 0.08, 'in'], [-0.08, 'slFootDnF', 0.1, 'out']] })),
    tail: [[0.5, 'lateIdle', 0.4]], end: 0.8,
  },
  slpBoth: {
    name: 'Both Feet', who: 'sleeper', reach: 44, delay: 1.1,
    lead: [[0.42, 'slGo', 0.38], [0.86, 'slCrouchC', 0.38], [1.24, 'slTip', 0.34]],
    blows: [{ at: 1.5, input: 'guard', wt: 12, str: 1.5, big: true, keys: [[0, 'slKick', 0.18, 'in'], [0.14, 'slKickF', 0.14, 'out']] }],
    tail: [[0.46, 'slKickDn', 0.28], [1.06, 'slBack', 0.5, 'lin'], [1.46, 'lateIdle', 0.36]], end: 1.48,
  },
  slpDown: {
    name: 'Lies Back Down', who: 'sleeper', ranged: true, delay: 1.3, settles: true,
    lead: [[0.5, 'slYawn', 0.46], [1.0, 'slTread', 0.44]],
    blows: [{ at: 1.4, input: 'guard', wt: 6, str: 0.7, keys: [[-0.12, 'slFlop', 0.2, 'in'], [0.1, 'slFlopF', 0.16, 'out']] }],
    tail: [[0.8, 'idle', 0.6]], end: 0.95,
  },
});
const slpIs = u => !!u && u.kind === 'sleeper', slpUp = u => !!(u && u.slpUp);
KITS.sleeper = { name: 'The Sleeper', art: 'sleeper', elite: true, hp: 11100, stats: { str: 58, mag: 60, def: 18, res: 18, spd: 26 }, stagger: 76, weak: ['fire'], resist: ['frost'],
  wound: true, pushRes: 0.6, moves: ['slpEar', 'slpFoot', 'slpSigh', 'slpWide', 'slpLeap', 'slpBox', 'slpDrum', 'slpBoth', 'slpDown'],
  ai: (F, u) => {
    const m = u.mem, row = F.living('hero').length > 1; if (slpUp(u) && u.slpNew) return (m.last = 'slpWide'); if (slpUp(u) && u.slpLeft <= 0) return (m.last = 'slpDown');
    const L = (slpUp(u) ? ['slpLeap', 'slpBox', 'slpBoth'].concat(row ? ['slpDrum'] : []) : ['slpEar', 'slpFoot'].concat(row ? ['slpSigh'] : [])).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.sleeper = { name: 'The Sleeper', field: 'woundin', heroes: H(), enemies: [{ kind: 'sleeper', x: 462, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.sleeperAct = withParty(FIGHTS.sleeper, two, []); FIGHTS.sleeperUp = Object.assign({}, FIGHTS.sleeperAct, { slpUp: true }); FIGHTS.sleeperLoud = Object.assign({}, FIGHTS.sleeperAct, { slpNoise: SLP_MAX }); }
}
function slpWake(F, u, quiet) { if (slpUp(u) || u.down) return; u.slpUp = true; u.slpNew = !quiet; u.slpLeft = SLP_AWAKE; u.slpN = 0; fightEmit(F, 'slpWake', { unit: u, quiet: !!quiet }); }
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const u of F.units) if (slpIs(u)) { u.slpN = def.slpNoise || 0; if (def.slpUp) slpWake(F, u, true); } return F; };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.slpSeen, r = fr0(F, a, b); b.slpSeen = !!b.grade; if (seen || !b.grade || b.grade === 'clean' || b.input === 'auto') return r;
    for (const u of F.units) if (slpIs(u) && !u.down && !slpUp(u) && !u.broken) { const n = b.grade === 'good' ? 1 : SLP_LOUD; u.slpN = Math.min(SLP_MAX, (u.slpN || 0) + n); fightEmit(F, 'slpNoise', { unit: u, n, of: a.actor.side === 'hero' ? a.actor : b.tgt || a.target }); } return r;
  };
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, slpIs(to) && !slpUp(to) && from && from.side === 'hero' ? mul * SLP_OPEN : mul, K); };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) { for (const u of F.units) if (slpIs(u) && !slpUp(u) && !u.down && !u.broken && (u.slpN || 0) >= SLP_MAX) { slpWake(F, u); u.next = Math.min(u.next, ...F.units.filter(q => !q.down && !q.passive).map(q => q.next)) - 1e-6; } return nt0(F); };
  const fe0 = fightEndAction;
  fightEndAction = function (F) { const a = F.act, r = fe0(F), u = a && a.actor; if (slpIs(u) && !u.down && a.move.who === 'sleeper') { if (a.id === 'slpDown') { u.slpUp = false; u.slpN = 0; fightEmit(F, 'slpRest', { unit: u }); } else if (slpUp(u)) { if (a.id !== 'slpWide') u.slpLeft--; u.slpNew = false; } } return r; };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'slpZ', name: 'Asleep', icon: 'slpZ', short: 'Takes three times the damage. Every press that isn\'t clean makes a noise, and ' + SLP_MAX + ' wake it.', full: 'The Sleeper takes three times the damage while it\'s asleep. The number is how much noise you\'ve made. A press or block that isn\'t clean makes 1, and one you miss makes ' + SLP_LOUD + '. At ' + SLP_MAX + ' it wakes up and moves right away.' },
  { id: 'slpUp', name: 'Awake', icon: 'slpUp', short: 'It hits very hard. The number is how many moves until it lies down again.', full: 'The Sleeper is awake. It takes normal damage and hits very hard. After the number of moves shown it lies back down, and the noise count starts over.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function slpStatuses(F, u, add) { if (!slpIs(u) || u.down) return; if (slpUp(u)) add('slpUp', Math.max(0, u.slpLeft)); else add('slpZ', u.slpN || 0); }
function slpAuto(F, u, id, m, t) { if (!slpIs(t) || m.ally) return 0; return !slpUp(t) ? ((m.cost || 0) >= 3 || m.ult ? 30 : 0) : m.ult ? -40 : 0; }
