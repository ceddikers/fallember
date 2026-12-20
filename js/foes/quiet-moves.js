'use strict';
// THE QUIET (area 3 act 3, plan 54 section 5): its moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/quiet.js. Every name of
// its own starts with qut.
//
// Nearly a person, folded up on stilt legs, long wet hair over the face, one finger up.
//
// ITS RULE: IT MAKES NO SOUND.
//  - the music drops away when its turn starts, and nothing it does can be heard. Only your own blocks can;
//  - so watch its body. Before every blow its raised finger goes down, always by the same length of time (QUT_TELL seconds).
//
//   qutStep   Step         One long leg, up and down (1.2).
//   qutStab   Stab         All its fingers together, straight out (1.5).
//   qutStill  Still        It stands there. And stands there. Then both hands (2.5).
//   qutTwo    Two Steps    One foot (1.1), a long wait, the other (1.95).
//   qutGone   Gone Still   It folds right up. Then a stab (2.0), a foot (2.6) and both hands (3.3), each for anybody.

const QUT_TELL = 0.3;
Object.assign(MOVES, {
  qutStep: {
    name: 'Step', who: 'quiet', reach: 34, delay: 0.95,
    lead: [[0.5, 'qtWalk', 0.46], [0.88, 'qtHigh', 0.36]],
    blows: [{ at: 1.2, input: 'guard', wt: 8, str: 1.1, keys: [[-0.18, 'qtHighB', 0.12], [0, 'qtDown', 0.14, 'in'], [0.14, 'qtDownF', 0.12, 'out']] }],
    tail: [[0.4, 'qtDownF', 0], [1.0, 'qtHome', 0.56, 'lin'], [1.32, 'idle', 0.32]], end: 1.34,
  },
  qutStab: {
    name: 'Stab', who: 'quiet', reach: 58, delay: 1,
    lead: [[0.5, 'qtWalk', 0.46], [1.0, 'qtDraw', 0.46]],
    blows: [{ at: 1.5, input: 'guard', wt: 9, str: 1.2, keys: [[-0.18, 'qtDrawB', 0.12], [0, 'qtStab', 0.12, 'in'], [0.16, 'qtStab', 0]] }],
    tail: [[0.44, 'qtStabF', 0.24], [1.04, 'qtHome', 0.56, 'lin'], [1.36, 'idle', 0.32]], end: 1.38,
  },
  qutStill: {
    name: 'Still', who: 'quiet', reach: 40, delay: 1.1,
    lead: [[0.6, 'qtWalk', 0.56], [1.1, 'qtStand', 0.44], [2.1, 'qtStandB', 0.96]],
    blows: [{ at: 2.5, input: 'guard', wt: 11, str: 1.4, big: true, keys: [[-0.18, 'qtBothA', 0.14], [0, 'qtBoth', 0.14, 'in'], [0.16, 'qtBothF', 0.14, 'out']] }],
    tail: [[0.44, 'qtBothF', 0], [1.04, 'qtHome', 0.56, 'lin'], [1.36, 'idle', 0.32]], end: 1.38,
  },
  qutTwo: {
    name: 'Two Steps', who: 'quiet', reach: 34, delay: 1,
    lead: [[0.44, 'qtWalk', 0.4], [0.8, 'qtHigh', 0.34]],
    blows: [{ at: 1.1, input: 'guard', wt: 6, str: 0.7, keys: [[-0.18, 'qtHighB', 0.12], [0, 'qtDown', 0.14, 'in'], [0.14, 'qtDownF', 0.12, 'out']] }, { at: 1.95, input: 'guard', wt: 7, str: 0.85, keys: [[-0.46, 'qtHigh2', 0.24], [-0.18, 'qtHigh2B', 0.12], [0, 'qtDown2', 0.14, 'in'], [0.14, 'qtDown2F', 0.12, 'out']] }],
    tail: [[0.4, 'qtDown2F', 0], [1.0, 'qtHome', 0.56, 'lin'], [1.32, 'idle', 0.32]], end: 1.34,
  },
  qutGone: {
    name: 'Gone Still', who: 'quiet', reach: 58, spread: 'row', mix: true, wild: true, walks: true, delay: 1.1,
    lead: [[0.5, 'qtWalk', 0.46], [1.0, 'qtFold', 0.46], [1.6, 'qtFold', 0]],
    blows: [{ at: 2.0, input: 'guard', wt: 6, str: 0.7, reach: 58, keys: [[-0.18, 'qtFoldB', 0.12], [0, 'qtStab', 0.12, 'in'], [0.14, 'qtStabF', 0.12]] }, { at: 2.6, input: 'guard', wt: 6, str: 0.7, reach: 34, keys: [[-0.18, 'qtHighB', 0.24], [0, 'qtDown', 0.14, 'in'], [0.14, 'qtDownF', 0.12, 'out']] }, { at: 3.3, input: 'guard', wt: 8, str: 0.9, big: true, reach: 40, keys: [[-0.18, 'qtBothA', 0.34], [0, 'qtBoth', 0.14, 'in'], [0.16, 'qtBothF', 0.14, 'out']] }],
    tail: [[0.4, 'qtBothF', 0], [0.84, 'qtHome', 0.56, 'lin'], [1.16, 'idle', 0.32]], end: 1.18,
  },
});
const qutIs = u => !!u && u.kind === 'quiet';
KITS.quiet = { name: 'The Quiet', art: 'quiet', hp: 1360, stats: { str: 61, mag: 50, def: 14, res: 18, spd: 29 }, stagger: 38, weak: ['fire', 'lightning'], resist: ['water', 'frost'],
  wound: true, moves: ['qutStep', 'qutStab', 'qutStill', 'qutTwo', 'qutGone'],
  ai: (F, u) => { const m = u.mem, L = ['qutStep', 'qutStab', 'qutStill', 'qutTwo'].concat(F.living('hero').length > 1 ? ['qutGone'] : []).filter(k => k !== m.last && k !== m.last2); m.last2 = m.last; return (m.last = L[Math.floor(F.rng() * L.length)]); } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.quiet = { name: 'The Quiet', field: 'woundin', heroes: H(), enemies: [{ kind: 'quiet', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') FIGHTS.quietAct = withParty(FIGHTS.quiet, two, []);
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'qutHush', name: 'No Sound', icon: 'qutHush', short: 'You can\'t hear it. Its raised finger drops just before every blow.', full: 'The Quiet makes no sound at all, and the music drops away on its turn. Watch its body instead. Its raised finger goes down just before every blow, and always by the same length of time.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function qutStatuses(F, u, add) { if (qutIs(u) && !u.down) add('qutHush'); }
