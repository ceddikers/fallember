'use strict';
// THE ROPED MAN (elite, area 3 act 1, plan 54 section 4): his moves, kit, his rule, his mind and test fights (data and engine only). Drawn in
// js/foes/ropedman.js, effects in ropedman-fx.js. Every name of his starts with rmp.
//
// A climber, two ice axes, pegs on his belt, wound in his own rope from neck to knee. One end of it goes up out of sight. The other end is for you.
//
// HIS RULE: HE TIES HIMSELF TO ONE OF YOU.
//  - whatever throws either of you back throws the other back too (half as far);
//  - a perfect block by the one he's tied to pulls him off his feet: the rest of his move never comes, and his next turn is later;
//  - swap them out and whoever comes in is on the rope instead; hit him with a string of two or more presses, all clean, and it's cut.
//
//   rmpTie   Tie On          A loop, round twice, thrown (1.45). Anything but a perfect block and it pulls tight on you.
//   rmpSlack Take In Slack   Hand over hand, and you come with it: three pulls, each sooner than the last (1.1, 1.75, 2.2).
//   rmpAxes  Axe and Axe     Right, left (0.95, 1.25). Both of them up, and both of them down (2.05).
//   rmpPeg   Peg             A peg out of his belt, set between two fingers, and flung (1.2). Weak.
//   rmpHook  Hook and Haul   The pick round your ankle (1.0), and your ankle up in the air (1.6).
//   rmpSwing Swing Across    Three steps back and off, feet first, across all of you, back, and across again (1.35, 2.15, 2.95).
//   rmpBelay Belay           A peg driven in at his feet, the rope round it, and he sits back on it (1.75). Until his next turn he can't be pulled over and takes a third less.
//   rmpDrop  The Long Drop   Up the rope, out over your head, and lets go, both axes down (2.0).
//   rmpRock  Rockfall        (under half health) Up the rope, hacking at the underside of the stair above: lumps of it on each of you (1.7, 2.35, 3.0).

const RMP_DRAG = 0.5, RMP_JERK = 0.4, RMP_BELAY = 0.67;
Object.assign(MOVES, {
  rmpTie: {
    name: 'Tie On', who: 'ropedman', ranged: true, delay: 1,
    lead: [[0.24, 'tiTake', 0.24], [0.52, 'tiUp', 0.26], [0.78, 'tiRound', 0.26, 'lin'], [1.04, 'tiUp', 0.26, 'lin']],
    blows: [{ at: 1.45, input: 'guard', wt: 5, str: 0.6, keys: [[-0.24, 'tiThrow', 0.17, 'in'], [-0.04, 'tiThru', 0.2, 'out']] }],
    tail: [[0.3, 'tiTight', 0.24], [0.6, 'tiTight', 0], [0.98, 'idle', 0.36]], end: 1.02,
  },
  rmpSlack: {
    name: 'Take In Slack', who: 'ropedman', ranged: true, delay: 1.1, rmpHauls: true,
    lead: [[0.28, 'slReach', 0.28], [0.8, 'slSet', 0.34]],
    blows: [
      { at: 1.1, input: 'guard', wt: 4, str: 0.45, keys: [[0, 'slPull', 0.2, 'in'], [0.14, 'slPullF', 0.14, 'out']] },
      { at: 1.75, input: 'guard', wt: 4, str: 0.45, keys: [[-0.26, 'slReach', 0.22], [0, 'slPullB', 0.2, 'in'], [0.13, 'slPullBF', 0.13, 'out']] },
      { at: 2.2, input: 'guard', wt: 7, str: 0.75, big: true, keys: [[-0.16, 'slSet', 0.15], [0, 'slHeave', 0.16, 'in'], [0.16, 'slHeaveF', 0.16, 'out']] }],
    tail: [[0.46, 'slReach', 0.28], [0.9, 'idle', 0.4]], end: 0.94,
  },
  rmpAxes: {
    name: 'Axe and Axe', who: 'ropedman', reach: 42, delay: 1,
    lead: [[0.16, 'rmSet', 0.16], [0.54, 'rmRun', 0.38, 'lin'], [0.76, 'axA', 0.22]],
    blows: [
      { at: 0.95, input: 'guard', wt: 5, str: 0.55, keys: [[0, 'axAHit', 0.17, 'in']] },
      { at: 1.25, input: 'guard', wt: 5, str: 0.55, keys: [[-0.14, 'axB', 0.15], [0, 'axBHit', 0.14, 'in'], [0.14, 'axBF', 0.14, 'out']] },
      { at: 2.05, input: 'guard', wt: 9, str: 1.0, big: true, keys: [[-0.42, 'axUp', 0.28, 'out'], [-0.18, 'axTop', 0.22], [0, 'axDown', 0.16, 'in'], [0.15, 'axDownF', 0.15, 'out']] }],
    tail: [[0.44, 'axOut', 0.28], [1.0, 'rmHome', 0.52, 'lin'], [1.24, 'idle', 0.24, 'out']], end: 1.26,
  },
  rmpPeg: {
    name: 'Peg', who: 'ropedman', ranged: true, delay: 0.9,
    lead: [[0.26, 'pgTake', 0.26], [0.5, 'pgLook', 0.22], [0.92, 'pgBack', 0.34]],
    blows: [{ at: 1.2, input: 'guard', wt: 5, str: 0.7, inflict: { id: 'weak', n: 2 }, keys: [[-0.14, 'pgThrow', 0.14, 'in'], [0.02, 'pgThrowF', 0.14, 'out']] }],
    tail: [[0.44, 'idle', 0.4]], end: 0.5,
  },
  rmpHook: {
    name: 'Hook and Haul', who: 'ropedman', reach: 48, delay: 1,
    lead: [[0.16, 'rmSet', 0.16], [0.52, 'rmRun', 0.36, 'lin'], [0.8, 'hkBack', 0.28]],
    blows: [
      { at: 1.0, input: 'guard', wt: 4, str: 0.45, keys: [[0, 'hkIn', 0.18, 'in'], [0.16, 'hkSet', 0.16, 'out']] },
      { at: 1.6, input: 'guard', wt: 9, str: 0.95, big: true, keys: [[-0.2, 'hkSink', 0.24], [0, 'hkUp', 0.19, 'in'], [0.16, 'hkUpF', 0.16, 'out']] }],
    tail: [[0.46, 'axOut', 0.3], [1.02, 'rmHome', 0.52, 'lin'], [1.26, 'idle', 0.24, 'out']], end: 1.28,
  },
  rmpSwing: {
    name: 'Swing Across', who: 'ropedman', reach: 30, spread: 'row', mix: true, wild: true, goes: true, delay: 1.3,
    lead: [[0.24, 'sgTake', 0.24], [0.6, 'sgBack', 0.34], [0.8, 'sgOff', 0.2, 'in'], [1.08, 'sgLow', 0.28, 'lin']],
    blows: [
      { at: 1.35, input: 'guard', wt: 8, str: 0.8, big: true, keys: [[0, 'sgKick', 0.26, 'out']] },
      { at: 2.15, input: 'guard', wt: 8, str: 0.8, big: true, keys: [[-0.5, 'sgLowB', 0.27, 'in'], [-0.4, 'sgFar', 0.1], [-0.24, 'sgLow', 0.16, 'in'], [0, 'sgKick', 0.24, 'out']] },
      { at: 2.95, input: 'guard', wt: 8, str: 0.9, big: true, keys: [[-0.5, 'sgLowB', 0.27, 'in'], [-0.4, 'sgFar', 0.1], [-0.24, 'sgLow', 0.16, 'in'], [0, 'sgKick', 0.24, 'out']] }],
    tail: [[0.34, 'sgLowB', 0.3, 'in'], [0.62, 'sgHome', 0.28, 'out'], [0.84, 'sgLand', 0.2, 'in'], [1.3, 'idle', 0.42]], end: 1.34,
  },
  rmpBelay: {
    name: 'Belay', who: 'ropedman', ranged: true, delay: 1, rmpHauls: true, rmpPin: 0.94,
    lead: [[0.28, 'byKneel', 0.28], [0.48, 'byUp', 0.18, 'out'], [0.6, 'byHit', 0.11, 'in'], [0.82, 'byUp', 0.18, 'out'], [0.94, 'byHit', 0.11, 'in'], [1.24, 'byWrap', 0.28]],
    blows: [{ at: 1.75, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.2, 'byRise', 0.28], [0, 'bySit', 0.19, 'in'], [0.18, 'bySitF', 0.18, 'out']] }],
    tail: [[0.56, 'idle', 0.36]], end: 0.6,
  },
  rmpDrop: {
    name: 'The Long Drop', who: 'ropedman', reach: 32, delay: 1.2,
    lead: [[0.22, 'sgTake', 0.22], [0.52, 'clA', 0.3], [0.8, 'clB', 0.28], [1.06, 'clTop', 0.26], [1.6, 'dpOver', 0.52], [1.76, 'dpGo', 0.16]],
    blows: [{ at: 2.0, input: 'guard', wt: 12, str: 1.6, big: true, keys: [[0, 'dpHit', 0.24, 'in'], [0.16, 'dpHitF', 0.14, 'out']] }],
    tail: [[0.5, 'axOut', 0.32], [1.06, 'rmHome', 0.54, 'lin'], [1.3, 'idle', 0.24, 'out']], end: 1.32,
  },
  rmpRock: {
    name: 'Rockfall', who: 'ropedman', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.4,
    lead: [[0.22, 'sgTake', 0.22], [0.5, 'clA', 0.28], [0.76, 'clB', 0.26], [1.0, 'clTop', 0.24], [1.14, 'rkBack', 0.14], [1.26, 'rkHit', 0.1, 'in']],
    blows: [
      { at: 1.7, input: 'guard', wt: 9, str: 0.95, big: true, el: 'earth', keys: [[-0.1, 'rkBack', 0.3]] },
      { at: 2.35, input: 'guard', wt: 9, str: 0.95, big: true, el: 'earth', keys: [[-0.46, 'rkHit', 0.1, 'in'], [-0.1, 'rkBack', 0.3]] },
      { at: 3.0, input: 'guard', wt: 9, str: 1.05, big: true, el: 'earth', keys: [[-0.46, 'rkHit', 0.1, 'in'], [-0.06, 'clTop', 0.34]] }],
    tail: [[0.6, 'clSlide', 0.5, 'in'], [0.76, 'sgLand', 0.14, 'out'], [1.24, 'idle', 0.44]], end: 1.28,
  },
});
// pulled off his feet: at home, or out where he'd got to
const RMP_OFF = [[0.1, 'jkPull', 0.1, 'in'], [0.34, 'jkDown', 0.22, 'in'], [0.9, 'jkDown', 0], [1.26, 'jkUp', 0.34], [1.62, 'idle', 0.34]], RMP_OFFA = [[0.1, 'jkPullA', 0.1, 'in'], [0.34, 'jkDownA', 0.22, 'in'], [0.86, 'jkDownA', 0], [1.2, 'jkUpA', 0.32], [1.74, 'rmHome', 0.52, 'lin'], [1.98, 'idle', 0.24, 'out']];

const rmpIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].tiesOn, rmpOn = (F, u) => (u && u.rmpOn && !u.rmpOn.down && F.units.includes(u.rmpOn) ? u.rmpOn : null), rmpBy = (F, h) => F.units.find(u => rmpIs(u) && !u.down && u.rmpOn === h) || null;
function rmpLoose(F, u, why) { const h = u.rmpOn; if (!h) return; u.rmpOn = null; u.mem.free = 2; fightEmit(F, 'rmpLoose', { unit: u, hero: h, why }); }
KITS.ropedman = { name: 'The Roped Man', art: 'ropedman', elite: true, hp: 3200, stats: { str: 66, mag: 60, def: 20, res: 18, spd: 29 }, stagger: 60, weak: ['fire'], resist: ['wind'],
  tiesOn: true, moves: ['rmpTie', 'rmpSlack', 'rmpAxes', 'rmpPeg', 'rmpHook', 'rmpSwing', 'rmpBelay', 'rmpDrop', 'rmpRock'],
  ai: (F, u) => {
    const m = u.mem, h = rmpOn(F, u), say = id => { m.n = (m.n || 0) + 1; m['t_' + id] = m.n; return (m.last = id); }, ago = id => (m['t_' + id] == null ? 99 : m.n - m['t_' + id]);
    m.free = Math.max(0, (m.free || 0) - 1); if (!h && !m.free && m.last !== 'rmpTie') return say('rmpTie');
    const row = F.living('hero').length > 1; if (u.hp < u.hpMax / 2 && row && ago('rmpRock') >= 4) return say('rmpRock');
    const L = ['rmpAxes', 'rmpPeg', 'rmpHook', 'rmpDrop'].concat(row ? ['rmpSwing', 'rmpSwing'] : [], h ? ['rmpSlack', 'rmpSlack'] : [], h && ago('rmpBelay') >= 3 ? ['rmpBelay'] : []).filter(k => k !== m.last && (k === 'rmpSlack' || ago(k) >= 2));
    return say(L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.ropedman = { name: 'The Roped Man', field: 'laststair', heroes: H(), enemies: [{ kind: 'ropedman', x: 458, y: FIGHT_Y }] };
  if (typeof withParty === 'function') FIGHTS.ropedmanAct = withParty(FIGHTS.ropedman, two, []);
  if (FIGHTS.ropedmanAct) FIGHTS.ropedmanTied = Object.assign({}, FIGHTS.ropedmanAct, { rmpTied: true });          // (for filming: tied on already)
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0.apply(this, arguments); if (def.rmpTied) { const u = F.units.find(rmpIs); if (u) { u.rmpOn = F.living('hero')[0]; u.mem.last = 'rmpTie'; } } return F; };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (!rmpIs(actor)) return fs0(F, actor, moveId, target); const h = rmpOn(F, actor), m = MOVES[moveId]; actor.rmpPin = false;
    if (m.rmpHauls) { if (h) target = h; else moveId = 'rmpAxes'; } else if (h && target === h && !m.spread) { const L = F.living('hero').filter(q => q !== h); if (L.length && F.aimRng() < 0.6) target = L[Math.floor(F.aimRng() * L.length)]; }
    const r = fs0(F, actor, moveId, target), a = F.act; if (a && a.actor === actor && a.move.rmpPin) a.rmpPin = a.t0 + a.move.rmpPin; return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null; if (a && a.rmpPin && F.t >= a.rmpPin) { a.rmpPin = null; if (!a.actor.down) { a.actor.rmpPin = true; fightEmit(F, 'rmpPinned', { unit: a.actor }); } }
    const r = fu0(F); for (const u of F.units) if (u.rmpOn && (u.down || u.rmpOn.down || !F.units.includes(u.rmpOn))) rmpLoose(F, u, u.down ? 'fell' : 'gone'); return r;
  };
  // a swap: whoever comes in is on the rope
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) { const u = out && F.units.includes(out) ? rmpBy(F, out) : null, r = sw0(F, out, inn); if (u && F.units.includes(inn) && !F.units.includes(out)) { u.rmpOn = inn; fightEmit(F, 'rmpPass', { unit: u, hero: inn }); } return r; };
  // thrown back: both of them
  const fp0 = fightPush; let deep = false;
  fightPush = function (F, u, p, kind) {
    const r = fp0.apply(this, arguments); if (deep || !(p > 0) || !u) return r; const o = rmpIs(u) ? rmpOn(F, u) : u.side === 'hero' ? rmpBy(F, u) : null; if (!o || (rmpIs(o) && o.rmpPin)) return r;
    deep = true; try { fp0(F, o, p * RMP_DRAG, 'push'); fightEmit(F, 'rmpDrag', { unit: o, by: u }); } finally { deep = false; } return r;
  };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) { return fh0.call(this, F, u, u.rmpPin && rmpIs(u) && dmg > 0 ? Math.max(1, Math.round(dmg * RMP_BELAY)) : dmg, ...k); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const u = a.actor, his = rmpIs(u), h = b.tgt || a.target, seen = b.rmpSeen, clean = b.grade === 'clean';
    const off = his && clean && b.key !== 'dodge' && !seen && rmpOn(F, u) === h && !u.rmpPin && a.id !== 'rmpTie' && !a.rmpOff && !u.down;
    if (off) { a.rmpOff = F.t; a.blows.length = b.i + 1; const out = a.move.reach && a.id !== 'rmpSwing'; a.move = Object.assign({}, a.move, { tail: out ? RMP_OFFA : RMP_OFF, end: out ? 2.0 : 1.66 }); a.rmpFrom = true; }
    const r = fr0(F, a, b); b.rmpSeen = !!b.grade; if (seen || !b.grade) return r;
    if (off && !u.down) { deep = true; fightPush(F, u, RMP_JERK); deep = false; fightEmit(F, 'rmpOff', { unit: u, hero: h }); }
    if (his && a.id === 'rmpTie' && !clean && h && !h.down && !u.down && !u.broken && F.units.includes(h)) { u.rmpOn = h; fightEmit(F, 'rmpTied', { unit: u, hero: h }); }
    if (his && a.id === 'rmpSlack' && !clean && b.grade !== 'good' && h && !h.down) { deep = true; fightPush(F, h, 0.12); deep = false; }
    if (u.side === 'hero' && h && rmpIs(h) && rmpOn(F, h) && a.blows.length > 1 && b.i === a.blows.length - 1 && a.blows.every(q => q.grade === 'clean')) rmpLoose(F, h, 'cut');
    return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'rmpRope', name: 'Tied On', icon: 'rmpRope', short: 'He\'s tied to one of you. Their perfect block pulls him over. Two or more clean presses in one move cut the rope.', full: 'The Roped Man is tied to one fighter. Anything that pushes one of them back on the turn bar pushes the other one too. If the tied fighter blocks perfectly, he\'s pulled off his feet: his move ends there and his next turn comes later. Hit him with a move of two or more presses, all clean, and the rope is cut.' },
  { id: 'rmpTied', name: 'On the Rope', icon: 'rmpRope', short: 'Tied to the Roped Man. Block perfectly to pull him over. Swap, and whoever comes in is tied instead.', full: 'This fighter is tied to the Roped Man. A perfect block pulls him off his feet. If he\'s pushed back on the turn bar, so is this fighter. Swap them out and whoever comes in is tied instead. A move of two or more presses on him, all clean, cuts the rope.' },
  { id: 'rmpPin', name: 'Belayed', icon: 'rmpPin', short: 'Takes a third less damage and can\'t be pulled over until his next turn.', full: 'The Roped Man has his rope round a peg and is sitting back on it. Until his next turn he takes a third less damage, and a perfect block can\'t pull him over.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function rmpStatuses(F, u, add) { if (u.down) return; if (rmpIs(u)) { if (rmpOn(F, u)) add('rmpRope'); if (u.rmpPin) add('rmpPin'); } if (u.side === 'hero' && rmpBy(F, u)) add('rmpTied'); }
// Auto: a string on him may cut the rope; belayed, he's worth less
function rmpAuto(F, u, id, m, t) { if (!t || !rmpIs(t) || m.ally) return 0; return (rmpOn(F, t) && (m.blows || []).length > 1 ? 30 : 0) - (t.rmpPin ? 40 : 0); }
