'use strict';
// THE DIVER (area 3 act 2, an elite, plan 54 section 4): his moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/diver.js. Every
// name of his own starts with dvr.
//
// A suit made for a depth nobody goes to: riveted iron, lit windows, claws, and a hose as thick as an arm that goes up out of sight. Something up there is
// still pumping.
//
// HIS RULE: THE HOSE.
//  - on the ground he's all iron, and not much gets in;
//  - when the pull has him he hangs off his own hose and it's stretched tight: everything does 60% more to him;
//  - but he swings on it, over and back, and hits somebody every time he comes past;
//  - under 40% he tears the hose off. Water goes everywhere. After that the pull can't lift him, he hits a quarter harder, and the hole lets a quarter more in.
//
//   dvrBoots   Lead Boots    One boot (1.2), and then both (1.85).
//   dvrBubble  Bubble        He lets go a big slow bubble at each of you. It looks like nothing (1.5, 1.95, 2.4).
//   dvrButt    Helmet Butt   Head down, three steps, and the helmet (1.55).
//   dvrBends   The Bends     His valves go one at a time, and each lets a jet of steam out at somebody (1.4, 1.9, 2.4, 3.05). Weak.
//   dvrPend    Pendulum      Only when he's up: over, back, over and back, and he's got his boots out for somebody each time (1.4, 2.15, 2.9, 3.65).
//   dvrPress   Pressure      The claws shut on you (1.1), and shut (1.65), and shut (2.1). Block the first one perfectly and he's missed.
//   dvrClaw    Claw          One and two (1.0, 1.35).
//   dvrCut     Cut the Line  Under 40%: he reaches behind him and pulls, and it thrashes about (2.0, 2.5, 3.0, 3.6).

const DVR_OPEN = 1.6, DVR_HARD = 1.25, DVR_LEAK = 1.25;
Object.assign(MOVES, {
  dvrBoots: {
    name: 'Lead Boots', who: 'diver', reach: 38, delay: 1.1,
    lead: [[0.5, 'dvWalk', 0.46], [0.94, 'dvLift', 0.36]],
    blows: [{ at: 1.2, input: 'guard', wt: 6, str: 0.7, keys: [[0, 'dvStamp', 0.18, 'in'], [0.14, 'dvStampF', 0.14, 'out']] }, { at: 1.85, input: 'guard', wt: 10, str: 1.1, big: true, keys: [[-0.36, 'dvHopA', 0.22], [-0.16, 'dvHop', 0.2, 'out'], [0, 'dvLand', 0.16, 'in'], [0.14, 'dvLandF', 0.14, 'out']] }],
    tail: [[0.5, 'dvLandF', 0], [1.3, 'dvHome', 0.72, 'lin'], [1.6, 'idle', 0.3]], end: 1.62,
  },
  dvrBubble: {
    name: 'Bubble', who: 'diver', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1,
    lead: [[0.4, 'dvSwell', 0.38], [0.6, 'dvBlow', 0.16, 'out']],
    blows: [1.5, 1.95, 2.4].map((at, i) => ({ at, input: 'guard', wt: 5, mag: 0.95, el: 'water', keys: i < 2 ? [[-0.62, 'dvSwell', 0.2], [-0.44, 'dvBlow', 0.16, 'out']] : [[-0.3, 'dvSwell', 0.4]] })),
    tail: [[0.6, 'idle', 0.5]], end: 0.7,
  },
  dvrButt: {
    name: 'Helmet Butt', who: 'diver', reach: 44, delay: 1.1,
    lead: [[0.46, 'dvScrape', 0.42], [0.86, 'dvScrapeB', 0.36], [1.1, 'dvRunA', 0.24, 'in'], [1.3, 'dvRunB', 0.2, 'lin']],
    blows: [{ at: 1.55, input: 'guard', wt: 10, str: 1.3, big: true, keys: [[0, 'dvButt', 0.2, 'in'], [0.16, 'dvButtF', 0.16, 'out']] }],
    tail: [[0.5, 'dvButtF', 0], [1.3, 'dvHome', 0.72, 'lin'], [1.6, 'idle', 0.3]], end: 1.62,
  },
  dvrBends: {
    name: 'The Bends', who: 'diver', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.44, 'dvSwell', 0.42], [1.0, 'dvValve', 0.5]],
    blows: [1.4, 1.9, 2.4, 3.05].map((at, i) => ({ at, input: 'guard', wt: 5, mag: 0.72, inflict: { id: 'weak', n: 2 }, keys: [[-0.2, i === 3 ? 'dvSwell' : 'dvValve', i === 3 ? 0.34 : 0.18], [-0.06, i % 2 ? 'dvSteamB' : 'dvSteam', 0.14, 'out']] })),
    tail: [[0.4, 'dvValve', 0.3], [0.9, 'idle', 0.46]], end: 0.95,
  },
  dvrPend: {
    name: 'Pendulum', who: 'diver', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3,
    lead: [[0.4, 'dvHang', 0.36], [1.0, 'dvPull', 0.5]],
    blows: [1.4, 2.15, 2.9, 3.65].map((at, i) => ({ at, input: 'guard', wt: 7, str: 0.88, big: i === 3, keys: (i ? [[-0.36, 'dvTurn', 0.2]] : []).concat(i % 2 ? [[-0.08, 'dvSwingB', 0.26, 'in']] : [[-0.1, 'dvSwing', 0.24, 'in'], [0.16, 'dvSwingF', 0.2, 'lin']]) })),
    tail: [[0.6, 'dvHang', 0.5], [1.1, 'idle', 0.44]], end: 1.15,
  },
  dvrPress: {
    name: 'Pressure', who: 'diver', reach: 36, delay: 1.1,
    lead: [[0.46, 'dvWalk', 0.42], [0.86, 'dvWide', 0.36]],
    blows: [{ at: 1.1, input: 'guard', wt: 4, str: 0.35, keys: [[0, 'dvShut', 0.18, 'in'], [0.14, 'dvShut', 0]] }, { at: 1.65, input: 'guard', wt: 6, str: 0.6, keys: [[-0.2, 'dvEase', 0.24], [0, 'dvCrush', 0.18, 'in'], [0.1, 'dvCrush', 0]] }, { at: 2.1, input: 'guard', wt: 8, str: 0.8, big: true, keys: [[-0.18, 'dvEase', 0.2], [0, 'dvCrushB', 0.16, 'in'], [0.14, 'dvCrushB', 0]] }],
    tail: [[0.4, 'dvWide', 0.26], [1.2, 'dvHome', 0.7, 'lin'], [1.5, 'idle', 0.3]], end: 1.52,
  },
  dvrClaw: {
    name: 'Claw', who: 'diver', reach: 46, delay: 1,
    lead: [[0.42, 'dvWalk', 0.38], [0.76, 'dvClawA', 0.3]],
    blows: [{ at: 1.0, input: 'guard', wt: 6, str: 0.7, keys: [[0, 'dvClawHit', 0.18, 'in'], [0.12, 'dvClawHitF', 0.12, 'out']] }, { at: 1.35, input: 'guard', wt: 6, str: 0.75, keys: [[-0.14, 'dvClawB', 0.14], [0, 'dvClawBHit', 0.14, 'in'], [0.14, 'dvClawBF', 0.14, 'out']] }],
    tail: [[0.44, 'dvClawBF', 0], [1.2, 'dvHome', 0.7, 'lin'], [1.5, 'idle', 0.3]], end: 1.52,
  },
  dvrCut: {
    name: 'Cut the Line', who: 'diver', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.4, dvrCuts: true,
    lead: [[0.5, 'dvFeel', 0.46], [1.0, 'dvGrip', 0.44], [1.5, 'dvStrain', 0.44]],
    blows: [2.0, 2.5, 3.0, 3.6].map((at, i) => ({ at, input: 'guard', wt: 10, str: 0.23, mag: 0.83, el: 'water', big: true, keys: i ? [[-0.2, 'dvRip', 0.2, 'in'], [0, 'dvRipF', 0.2, 'out']] : [[-0.28, 'dvRip', 0.14, 'in'], [0, 'dvRipF', 0.26, 'out']] })),
    tail: [[0.5, 'dvRipF', 0], [1.1, 'dvFree', 0.54], [1.5, 'idle', 0.38]], end: 1.52,
  },
});
const dvrIs = u => !!u && u.kind === 'diver';
KITS.diver = { name: 'The Diver', art: 'diver', elite: true, hp: 4320, stats: { str: 70, mag: 88, def: 34, res: 26, spd: 24 }, stagger: 70, weak: ['lightning', 'storm'], resist: ['water', 'frost'],
  pulls: true, pulOpen: DVR_OPEN, pushRes: 0.5, moves: ['dvrBoots', 'dvrBubble', 'dvrButt', 'dvrBends', 'dvrPend', 'dvrPress', 'dvrClaw', 'dvrCut'],
  ai: (F, u) => {
    const m = u.mem, row = F.living('hero').length > 1; if (pulUpNow(u)) return (m.last = 'dvrPend'); if (u.hp < u.hpMax * 0.4 && !u.pulNever) return (m.last = 'dvrCut');
    const L = ['dvrBoots', 'dvrButt', 'dvrPress', 'dvrClaw'].concat(row ? ['dvrBubble', 'dvrBends'] : []).filter(k => k !== m.last && k !== m.last2); m.last2 = m.last; return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.diver = { name: 'The Diver', field: 'tornedge', heroes: H(), enemies: [{ kind: 'diver', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.diverAct = withParty(FIGHTS.diver, two, []); FIGHTS.diverUp = Object.assign({}, FIGHTS.diverAct, { pulUp: ['diver'] }); FIGHTS.diverFree = Object.assign({}, FIGHTS.diverAct, { dvrFree: true }); }
}
function dvrTear(F, u, quiet) { if (u.pulNever) return; u.pulNever = true; u.st = Object.assign({}, u.st, { str: Math.round(u.st.str * DVR_HARD), mag: Math.round(u.st.mag * DVR_HARD) }); if (pulOn(F) && F.pul.next === u) pulMark(F, pulPick(F)); fightEmit(F, 'dvrTear', { unit: u, quiet: !!quiet }); }
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); if (def.dvrFree) for (const u of F.units) if (dvrIs(u)) { u.hp = Math.round(u.hpMax * 0.4) - 1; dvrTear(F, u, true); } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, moveId, target) { if (dvrIs(actor)) { if (moveId === 'dvrPend' && !pulUpNow(actor)) moveId = 'dvrButt'; if (moveId === 'dvrCut') dvrTear(F, actor); } return fs0(F, actor, moveId, target); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (dvrIs(a.actor) && a.id === 'dvrPress' && b.i === 0 && b.grade === 'clean') { a.blows.length = 1; a.move = Object.assign({}, a.move, { tail: [[0.3, 'dvWide', 0.24], [1.1, 'dvHome', 0.7, 'lin'], [1.4, 'idle', 0.3]], end: 1.42 }); }          // (before the engine counts the blow, or it looks for the next one)
    return fr0(F, a, b);
  };
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, dvrIs(to) && to.pulNever && from && from.side === 'hero' ? mul * DVR_LEAK : mul, K); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'dvrHose', name: 'On His Hose', icon: 'dvrHose', short: 'While he\'s in the air everything does 60% more to him.', full: 'The Diver\'s air hose is his weak spot, and it\'s only within reach while the wound has him off the ground. Until he comes back down everything does 60% more to him. He uses his turn up there to swing through the whole party and back.' },
  { id: 'dvrFree', name: 'Hose Off', icon: 'dvrFree', short: 'Hits 25% harder and takes 25% more. The wound can\'t lift him now.', full: 'The Diver tore his hose off. He hits a quarter harder, and he takes a quarter more damage through the hole it left. The wound can\'t lift him any more.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function dvrStatuses(F, u, add) { if (!dvrIs(u) || u.down) return; add(u.pulNever ? 'dvrFree' : 'dvrHose'); }
function dvrAuto(F, u, id, m, t) { if (!dvrIs(t) || m.ally) return 0; return pulUpNow(t) ? 45 : pulOn(F) && F.pul.next === t && !t.pulNever && (m.cost || 0) >= 3 ? -15 : 0; }
