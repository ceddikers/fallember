'use strict';
// THE SKIFF MAN (area 3 act 2, an elite, plan 54 section 4): his moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/skiffman.js.
// Every name of his own starts with skf.
//
// A ferryman in a tall reed hat, with a black flat boat, a long pole and a lamp on the bow. The river went up into the sky, and he went on working it.
//
// HIS RULE: HIGH WATER, LOW WATER.
//  - his boat is up there or it's down here. Up there a sword from the floor only does half. He comes down to hit you, and he stays down until Wake takes him up again;
//  - if one of you has been lifted, he fishes them out of the air into the boat. For their next two turns they're face to face with him: they do a quarter more to him,
//    and everybody else does half. Then he throws them out;
//  - at half health he turns the whole boat over on you. After that he's hanging off the side of it until his next turn, and everything does a third more.
//
//   skfPole     Pole Vault   The pole goes down, he goes over it: both feet (1.2), and then the pole after him (1.75).
//   skfWake     Wake         He digs in and turns her, and again, and again: a wave each time, each at somebody (1.4, 2.05, 2.7). Ends up high.
//   skfAboard   Come Aboard  Only for someone who's up: the pole's hook goes round their belt (1.25). Block it perfectly and it slips off.
//   skfBail     Bail Out     He tips the boat and puts his boot in their back (1.3).
//   skfMoor     Moor         From high: a lump of iron on a rope goes over the side, down on your head (1.55), and she comes down after it.
//   skfRam      Ram          He backs her off, right back, and then runs you down with the bow (1.65).
//   skfCapsize  Capsize      Half health. He takes her up over one of you and rolls her, three times, and he may not be done with you (1.9, 2.4, 2.9).

const SKF_IN = 1.25, SKF_OUT = 0.5, SKF_OVER = 1.33, SKF_STAY = 2;
Object.assign(MOVES, {
  skfPole: {
    name: 'Pole Vault', who: 'skiffman', reach: 96, delay: 1, skfLow: true,
    lead: [[0.4, 'skRun', 0.36], [0.86, 'skPlant', 0.3, 'out']],
    blows: [{ at: 1.2, input: 'guard', wt: 6, str: 0.7, keys: [[-0.12, 'skVault', 0.22, 'out'], [0, 'skKick', 0.12, 'in'], [0.14, 'skKickF', 0.14, 'out']] }, { at: 1.75, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.2, 'skOver', 0.26, 'out'], [0, 'skSlam', 0.18, 'in'], [0.14, 'skSlamF', 0.14, 'out']] }],
    tail: [[0.44, 'skSlamF', 0], [0.72, 'skHop', 0.26], [0.96, 'skDeck', 0.22, 'in'], [1.5, 'skHome', 0.5, 'lin'], [1.8, 'idle', 0.3]], end: 1.8,
  },
  skfWake: {
    name: 'Wake', who: 'skiffman', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, skfUp: true,
    lead: [[0.44, 'skReach', 0.42], [1.0, 'skDig', 0.5]],
    blows: [1.4, 2.05, 2.7].map((at, i) => ({ at, input: 'guard', wt: 6, mag: 1.4, el: 'water', keys: (i ? [[-0.34, 'skDig', 0.18]] : []).concat([[-0.1, 'skTurn', 0.24, 'in'], [0.12, 'skTurnF', 0.22, 'out']]) })),
    tail: [[0.5, 'skRise', 0.38], [1.1, 'idle', 0.5]], end: 1.12,
  },
  skfAboard: {
    name: 'Come Aboard', who: 'skiffman', ranged: true, delay: 1,
    lead: [[0.4, 'skReach', 0.38], [0.9, 'skCast', 0.4]],
    blows: [{ at: 1.25, input: 'guard', wt: 4, str: 0.45, skfHook: true, keys: [[-0.2, 'skCast', 0], [0, 'skHook', 0.2, 'in'], [0.14, 'skHook', 0]] }],
    tail: [[0.28, 'skPull', 0.24], [0.8, 'skPull', 0], [1.2, 'idle', 0.38]], end: 1.22,
  },
  skfBail: {
    name: 'Bail Out', who: 'skiffman', ranged: true, delay: 0.9,
    lead: [[0.4, 'skTip', 0.38], [0.9, 'skBoot', 0.4]],
    blows: [{ at: 1.3, input: 'guard', wt: 9, str: 1.2, big: true, skfThrow: true, keys: [[-0.16, 'skBoot', 0], [0, 'skPunt', 0.16, 'in'], [0.14, 'skPuntF', 0.14, 'out']] }],
    tail: [[0.5, 'skPuntF', 0], [1.0, 'idle', 0.44]], end: 1.05,
  },
  skfMoor: {
    name: 'Moor', who: 'skiffman', ranged: true, delay: 1.1, skfDown: true,
    lead: [[0.44, 'skStoop', 0.42], [1.0, 'skHeft', 0.46]],
    blows: [{ at: 1.55, input: 'guard', wt: 9, str: 1.2, big: true, keys: [[-0.3, 'skDrop', 0.18, 'in'], [0, 'skDropF', 0.2, 'out']] }],
    tail: [[0.5, 'skHaul', 0.34], [0.9, 'skHaul', 0], [1.3, 'idle', 0.38]], end: 1.32,
  },
  skfRam: {
    name: 'Ram', who: 'skiffman', reach: 58, delay: 1.1, skfLow: true,
    lead: [[0.5, 'skBack', 0.48], [1.2, 'skBackB', 0.6]],
    blows: [{ at: 1.65, input: 'guard', wt: 11, str: 1.35, big: true, keys: [[-0.34, 'skBackB', 0], [0, 'skRam', 0.32, 'in'], [0.16, 'skRamF', 0.16, 'out']] }],
    tail: [[0.5, 'skRamF', 0], [1.3, 'skHome', 0.72, 'lin'], [1.6, 'idle', 0.3]], end: 1.62,
  },
  skfCapsize: {
    name: 'Capsize', who: 'skiffman', reach: 0, spread: 'row', mix: true, wild: true, goes: true, delay: 1.4, skfLow: true,
    lead: [[0.5, 'skLook', 0.46], [1.3, 'skSky', 0.76]],
    blows: [1.9, 2.4, 2.9].map((at, i) => ({ at, input: 'guard', wt: 9, str: 0.4, mag: 1.2, el: 'water', big: true, keys: i ? [[-0.3, 'skSkyB', 0.2], [0, 'skRoll', 0.26, 'in']] : [[-0.26, 'skSky', 0], [0, 'skRoll', 0.24, 'in']] })),
    tail: [[0.4, 'skRollF', 0.3], [1.2, 'skHangH', 0.7, 'lin'], [1.6, 'skHang', 0.36]], end: 1.62, stance: 'skHang',
  },
});
const skfIs = u => !!u && u.kind === 'skiffman', skfOver = u => skfIs(u) && u.stance === 'skHang' && !u.down, skfGuest = (F, u) => (u && u.skfGuest && !u.skfGuest.down && F.units.includes(u.skfGuest) ? u.skfGuest : null), skfHost = (F, h) => F.units.find(u => skfIs(u) && !u.down && u.skfGuest === h) || null;
function skfSet(F, u, high) { if (!pulOn(F) || !!u.high === high) return; u.high = high; pulPlace(u); fightEmit(F, 'skfTide', { unit: u, high }); }
function skfFree(F, u, why) { const h = u.skfGuest; if (!h) return; u.skfGuest = null; h.skfT = 0; fightEmit(F, 'skfOff', { unit: u, hero: h, why }); if (pulUpNow(h)) pulLower(F, h, why === 'thrown' ? 'haul' : 'turn'); }
KITS.skiffman = { name: 'The Skiff Man', art: 'skiffman', elite: true, hp: 3000, stats: { str: 64, mag: 78, def: 18, res: 20, spd: 29 }, stagger: 60, weak: ['fire'], resist: ['water'],
  pulls: true, rides: true, moves: ['skfPole', 'skfWake', 'skfAboard', 'skfBail', 'skfMoor', 'skfRam', 'skfCapsize'],
  ai: (F, u) => {
    const m = u.mem, say = id => { m.low = u.high ? 0 : (m.low || 0) + 1; return (m.last = id); }; if (skfGuest(F, u)) return say('skfBail');
    if (u.hp <= u.hpMax / 2 && !m.cap) { m.cap = 1; return say('skfCapsize'); }
    const up = F.living('hero').find(pulUpNow); if (up && m.last !== 'skfAboard') { u.skfAt = up; return say('skfAboard'); }
    if (!u.high && (m.low || 0) >= 1 && m.last !== 'skfWake') return say('skfWake');
    const L = (u.high ? ['skfMoor', 'skfPole', 'skfRam'] : ['skfPole', 'skfRam', 'skfWake']).filter(k => k !== m.last); return say(L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.skiffman = { name: 'The Skiff Man', field: 'tornedge', heroes: H(), enemies: [{ kind: 'skiffman', x: 462, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.skiffmanAct = withParty(FIGHTS.skiffman, two, []); FIGHTS.skiffmanUp = Object.assign({}, FIGHTS.skiffmanAct, { pulUp: ['hero'] }); FIGHTS.skiffmanIn = Object.assign({}, FIGHTS.skiffmanUp, { skfIn: true }); }
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0.apply(this, arguments); for (const u of F.units) if (skfIs(u) && pulOn(F)) { u.high = true; pulPlace(u); if (def.skfIn) { const h = F.living('hero')[0]; u.skfGuest = h; h.skfT = SKF_STAY; } } return F; };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (!skfIs(actor)) return fs0(F, actor, moveId, target); const g = skfGuest(F, actor);
    if (actor.skfAt) { if (!actor.skfAt.down && F.units.includes(actor.skfAt)) target = actor.skfAt; actor.skfAt = null; }
    if (moveId === 'skfBail') { if (g) target = g; else moveId = 'skfPole'; } if (moveId === 'skfAboard' && !pulUpNow(target)) { const up = F.living('hero').find(pulUpNow); if (up) target = up; else moveId = 'skfPole'; }
    const m = MOVES[moveId]; actor.stance = null; if (m.skfLow) skfSet(F, actor, false); if (m.skfDown) skfSet(F, actor, true); return fs0(F, actor, moveId, target);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.skfSeen, r = fr0(F, a, b); b.skfSeen = !!b.grade; if (seen || !b.grade || !skfIs(a.actor)) return r; const u = a.actor, h = b.tgt || a.target, last = b.i === a.blows.length - 1;
    if (b.def.skfHook && b.grade !== 'clean' && h && !h.down && pulUpNow(h) && !u.down && !u.broken) { u.skfGuest = h; h.skfT = SKF_STAY; fightEmit(F, 'skfOn', { unit: u, hero: h }); }
    if (b.def.skfThrow) skfFree(F, u, 'thrown');
    if (last && !u.down && !u.broken) { if (a.move.skfUp) skfSet(F, u, true); if (a.move.skfDown) skfSet(F, u, false); } return r;
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const was = F.turn, host = was && was.side === 'hero' ? skfHost(F, was) : null; if (host && F.act !== undefined && was.pulSeen) { if (--was.skfT > 0) was.pulSeen = 0; else skfFree(F, host, 'left'); }
    for (const u of F.units) if (skfIs(u)) { if (u.skfGuest && (u.down || u.broken || !skfGuest(F, u))) skfFree(F, u, 'broke'); if (u.broken || u.down) { if (u.high) { u.high = false; pulPlace(u); } } } return nt0(F);
  };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const u = out && skfHost(F, out), r = sw0(F, out, inn); if (u && F.units.includes(inn) && !F.units.includes(out)) { u.skfGuest = inn; inn.skfT = out.skfT; fightEmit(F, 'skfOn', { unit: u, hero: inn, kept: true }); } return r; };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { if (skfIs(to) && from && from.side === 'hero') { if (skfOver(to)) mul *= SKF_OVER; if (to.skfGuest && !to.skfGuest.down) mul *= to.skfGuest === from ? SKF_IN : SKF_OUT; } return fd0(from, to, d, m, mul, K); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'skfHas', name: 'Passenger', icon: 'skfIn', short: 'The one in his boat does 25% more to him. Everyone else does half.', full: 'The Skiff Man has pulled a fighter into his boat. They\'re right next to him, so they do a quarter more damage to him. Everyone else does half until they\'re out. They get two turns in there, unless he throws them out first.' },
  { id: 'skfIn', name: 'In the Boat', icon: 'skfIn', short: 'In the Skiff Man\'s boat for two turns. You do 25% more to him. Next he tries to throw you out.', full: 'This fighter is in the Skiff Man\'s boat for two turns. They do a quarter more damage to him, and everyone else does half. His next move will be to throw them out.' },
  { id: 'skfOver', name: 'Capsized', icon: 'skfOver', short: 'Hanging off his own boat. Takes 33% more until his next turn.', full: 'The boat is upside down and the Skiff Man is hanging off the side of it. He takes a third more damage from everything until his next turn.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function skfStatuses(F, u, add) { if (u.down) return; if (skfIs(u)) { if (skfGuest(F, u)) add('skfHas'); if (skfOver(u)) add('skfOver'); } else if (u.side === 'hero' && skfHost(F, u)) add('skfIn', Math.max(1, u.skfT || 1)); }
function skfAuto(F, u, id, m, t) { if (!skfIs(t) || m.ally) return 0; const g = skfGuest(F, t); return (skfOver(t) ? 40 : 0) + (g ? (g === u ? 30 : -25) : 0); }
