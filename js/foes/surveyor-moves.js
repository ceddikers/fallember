'use strict';
// THE SURVEYOR (area 3 act 2, an elite, plan 54 section 4): her moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/surveyor.js.
// Every name of her own starts with svy.
//
// A mapmaker in a straight navy coat and round glasses, with a red and white staff taller than she is. She's measured this place and you aren't on the plan.
//
// HER RULE: SHE AIMS THE PULL.
//  - the wound doesn't pick who goes up next. She does: she chalks a cross under somebody;
//  - hit her with a move of two or more presses, all clean, and you scuff it: the cross ends up under her own feet, and she's the one who goes up;
//  - up there she takes half as much again from everything, and she spends her turn kicking (svyDown). She hates it.
//  - she comes at whoever's cross it is, hardest.
//
//   svyMark     Mark            The bag swings round and a fist of chalk goes in your face (1.15). The cross is under you now.
//   svyPlumb    Plumb Line      She lets the bob down out of the sky over your head (1.0), and then lets go of it (1.7).
//   svyBook     By the Book     Four thrusts, one for each figure on the page, all the same distance apart (1.0, 1.4, 1.8, 2.2).
//   svyThumb    Rule of Thumb   One eye shut, thumb up, one step back for a better look. Then the staff, all the way round (1.95).
//   svyMeasure  Re-measure      Thrust (1.0); she looks at the staff, and takes it again (1.3); no: overhead (2.0).
//   svyLevel    Dead Level      She rules a line to somebody's neck and cuts along it: forehand, back the other way, and all the way round (1.45, 2.05, 2.8).
//   svyFault    Fault Line      Half health. She writes the crack on the floor first, and then hits it, and hits it again (1.9, 2.5, 3.1). It goes
//                               where she wrote it: a ring round your feet for each time it'll come up under you. The middle of the line goes up.
//   svyDown     Put Me Down     Only when the pull has her: a kick from up there, if you stand too close (1.3).

const SVY_OPEN = 1.5;
Object.assign(MOVES, {
  svyMark: {
    name: 'Mark', who: 'surveyor', ranged: true, delay: 0.9,
    lead: [[0.4, 'svBag', 0.38], [0.86, 'svFist', 0.34]],
    blows: [{ at: 1.15, input: 'guard', wt: 4, str: 0.6, svyX: true, inflict: { id: 'blind', n: 1 }, keys: [[0, 'svToss', 0.2, 'in'], [0.14, 'svTossF', 0.14, 'out']] }],
    tail: [[0.4, 'svNod', 0.26], [0.7, 'svNod', 0], [1.0, 'idle', 0.3]], end: 1.02,
  },
  svyPlumb: {
    name: 'Plumb Line', who: 'surveyor', ranged: true, delay: 1,
    lead: [[0.36, 'svLineA', 0.34], [0.8, 'svLineB', 0.4]],
    blows: [{ at: 1.0, input: 'guard', wt: 4, str: 0.5, keys: [[0, 'svLineC', 0.2, 'in'], [0.2, 'svLineB', 0.2, 'out']] }, { at: 1.7, input: 'guard', wt: 8, str: 1.0, big: true, keys: [[-0.3, 'svLineD', 0.24], [0, 'svLineE', 0.16, 'in'], [0.14, 'svLineE', 0]] }],
    tail: [[0.44, 'svLineA', 0.28], [0.9, 'idle', 0.4]], end: 0.95,
  },
  svyBook: {
    name: 'By the Book', who: 'surveyor', reach: 64, delay: 1,
    lead: [[0.4, 'svStep', 0.36], [0.8, 'svBack', 0.32]],
    blows: [1.0, 1.4, 1.8, 2.2].map((at, i) => ({ at, input: 'guard', wt: 4, str: 0.42, keys: [[-0.2, i % 2 ? 'svBackB' : 'svBack', 0.16], [0, i % 2 ? 'svThrustB' : 'svThrust', 0.14, 'in'], [0.1, i % 2 ? 'svThrustB' : 'svThrust', 0]] })),
    tail: [[0.4, 'svPlant', 0.26], [0.7, 'svPlant', 0], [1.2, 'svHome', 0.46, 'lin'], [1.5, 'idle', 0.28]], end: 1.52,
  },
  svyThumb: {
    name: 'Rule of Thumb', who: 'surveyor', reach: 54, delay: 1.1,
    lead: [[0.4, 'svStep', 0.36], [0.8, 'svThumb', 0.34], [1.36, 'svThumbB', 0.4], [1.6, 'svWind', 0.2]],
    blows: [{ at: 1.95, input: 'guard', wt: 9, str: 1.25, big: true, keys: [[-0.2, 'svWind', 0], [0, 'svRound', 0.2, 'in'], [0.16, 'svRoundF', 0.16, 'out']] }],
    tail: [[0.5, 'svRoundF', 0], [1.1, 'svHome', 0.54, 'lin'], [1.4, 'idle', 0.28]], end: 1.42,
  },
  svyMeasure: {
    name: 'Re-measure', who: 'surveyor', reach: 60, delay: 1,
    lead: [[0.4, 'svStep', 0.36], [0.8, 'svBack', 0.32]],
    blows: [{ at: 1.0, input: 'guard', wt: 4, str: 0.45, keys: [[0, 'svThrust', 0.14, 'in'], [0.1, 'svThrust', 0]] }, { at: 1.3, input: 'guard', wt: 4, str: 0.45, keys: [[-0.12, 'svBackB', 0.12], [0, 'svThrustB', 0.12, 'in'], [0.1, 'svThrustB', 0]] },
      { at: 2.0, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.44, 'svPlant', 0.22], [-0.2, 'svHigh', 0.22], [0, 'svOver', 0.18, 'in'], [0.14, 'svOverF', 0.14, 'out']] }],
    tail: [[0.46, 'svOverF', 0], [1.0, 'svHome', 0.5, 'lin'], [1.3, 'idle', 0.28]], end: 1.32,
  },
  svyLevel: {
    name: 'Dead Level', who: 'surveyor', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.44, 'svSight', 0.42], [0.9, 'svSight', 0], [1.2, 'svWind', 0.28]],
    blows: [
      { at: 1.45, input: 'guard', wt: 6, str: 0.7, keys: [[0, 'svRound', 0.2, 'in'], [0.18, 'svRoundF', 0.18, 'out']] },
      { at: 2.05, input: 'guard', wt: 6, str: 0.7, keys: [[-0.18, 'svBackA', 0.2], [0, 'svBack', 0.16, 'in'], [0.16, 'svBackF', 0.16, 'out']] },
      { at: 2.8, input: 'guard', wt: 7, str: 0.85, keys: [[-0.26, 'svWind', 0.3], [0, 'svRound', 0.2, 'in'], [0.2, 'svRoundF', 0.2, 'out']] }],
    tail: [[0.5, 'svPlant', 0.3], [0.95, 'idle', 0.42]], end: 1.0,
  },
  svyFault: {
    name: 'Fault Line', who: 'surveyor', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.4, svySplit: true,
    lead: [[0.4, 'svKneel', 0.38], [0.8, 'svWrite', 0.36], [1.16, 'svWriteB', 0.34], [1.6, 'svHigh', 0.38]],
    blows: [1.9, 2.5, 3.1].map((at, i) => ({ at, input: 'guard', wt: 10, str: 1.1, el: 'earth', big: true, keys: [...(i ? [[-0.28, 'svHigh', 0.24]] : []), [-0.1, 'svOver', 0.14, 'in'], [0.08, 'svOverF', 0.14, 'out']] })),
    tail: [[0.4, 'svOverF', 0], [0.8, 'svPlant', 0.36], [1.3, 'idle', 0.42]], end: 1.32,
  },
  svyDown: {
    name: 'Put Me Down', who: 'surveyor', ranged: true, delay: 0.8,
    lead: [[0.3, 'svKickA', 0.28], [0.6, 'svKickB', 0.28], [0.9, 'svKickA', 0.28]],
    blows: [{ at: 1.3, input: 'guard', wt: 3, str: 0.4, keys: [[-0.14, 'svKickB', 0.2], [0, 'svKick', 0.14, 'in'], [0.16, 'svKickA', 0.2]] }],
    tail: [[0.4, 'svKickB', 0.28], [0.8, 'svFloat', 0.3]], end: 0.85,
  },
});
const svyIs = u => !!u && u.kind === 'surveyor';
function svyMarks(F, u, h) { if (!pulOn(F) || !h || h.down || !pulCan(F, h)) return; pulMark(F, h, 'svy'); }
KITS.surveyor = { name: 'The Surveyor', art: 'surveyor', elite: true, hp: 2900, stats: { str: 66, mag: 50, def: 17, res: 18, spd: 30 }, stagger: 56, weak: ['shadow'], resist: ['light'],
  pulls: true, pulMarks: true, pulOpen: SVY_OPEN, moves: ['svyMark', 'svyPlumb', 'svyBook', 'svyThumb', 'svyMeasure', 'svyLevel', 'svyFault', 'svyDown'],
  ai: (F, u) => {
    const m = u.mem, H = F.living('hero'), n = F.pul && F.pul.next; if (pulUpNow(u)) return (m.last = 'svyDown'); m.n = (m.n || 0) + 1;
    if (u.hp <= u.hpMax / 2 && m.fault == null) { m.fault = m.n; return (m.last = 'svyFault'); }
    if (pulOn(F) && (!n || n === u || n.down) && m.last !== 'svyMark') { const L = H.filter(h => pulCan(F, h)); if (L.length) { u.svyAt = L[Math.floor(F.rng() * L.length)]; return (m.last = 'svyMark'); } }
    if (n && n.side === 'hero' && !n.down && F.rng() < 0.5) u.svyAt = n;
    if (u.hp <= u.hpMax / 2 && m.n - m.fault >= 5) { m.fault = m.n; u.svyAt = null; return (m.last = 'svyFault'); }
    const L = ['svyPlumb', 'svyBook', 'svyThumb', 'svyMeasure'].concat(H.length > 1 ? ['svyLevel', 'svyLevel'] : []).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.surveyor = { name: 'The Surveyor', field: 'tornedge', heroes: H(), enemies: [{ kind: 'surveyor', x: 458, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.surveyorAct = withParty(FIGHTS.surveyor, two, []); FIGHTS.surveyorUp = Object.assign({}, FIGHTS.surveyorAct, { pulUp: ['surveyor'] }); }
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (!svyIs(actor)) return fs0(F, actor, moveId, target);
    const t = actor.svyAt; actor.svyAt = null; if (t && !t.down && F.units.includes(t) && !MOVES[moveId].spread) target = t; return fs0(F, actor, moveId, target);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.svySeen, r = fr0(F, a, b); b.svySeen = !!b.grade; if (seen || !b.grade) return r; const u = a.actor, h = b.tgt || a.target;
    if (svyIs(u) && b.def.svyX && b.grade !== 'clean') svyMarks(F, u, h);
    if (svyIs(u) && a.move.svySplit && b.i === a.blows.length - 1 && !u.down && pulOn(F)) { const L = a.blows.filter(q => q.grade && q.grade !== 'clean').map(q => q.tgt || a.target).filter(q => !q.down && pulCan(F, q)); if (L.length && !F.units.some(pulUpNow)) pulLift(F, L[Math.floor(L.length / 2)], u); }
    // her cross, scuffed over to her
    if (u.side === 'hero' && h && svyIs(h) && !h.down && pulOn(F) && F.pul.next !== h && pulCan(F, h)) { const P = fightPresses(a); if (P.length > 1 && P.every(q => q.grade === 'clean') && b.i === a.blows.length - 1) { pulMark(F, h, 'scuff'); fightEmit(F, 'svyScuff', { unit: h, by: u }); } }
    return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'svyX', name: 'Her Cross', icon: 'svyX', short: 'She picks who goes up next. A move of two or more clean presses on her puts the cross under her instead.', full: 'The Surveyor chalks a cross under whoever the wound will lift next. Hit her with a move of two or more presses, all clean, and the cross ends up under her. When she\'s lifted she takes half as much again from everything and wastes her turn.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function svyStatuses(F, u, add) { if (svyIs(u) && !u.down) add('svyX'); }
function svyAuto(F, u, id, m, t) { if (!svyIs(t) || m.ally) return 0; return (pulUpNow(t) ? 35 : 0) + (pulOn(F) && F.pul.next !== t && !pulUpNow(t) && (m.blows || []).length > 1 ? 18 : 0); }
