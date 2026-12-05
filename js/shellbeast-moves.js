// The shell beast's moves, kit and fights (v0.25.0). Data only (pose names are in js/shellbeast.js), so
// tools/check.js loads this file too.
// Lead, blow keys and tail as everywhere else: lead keys timed from the start, blow keys from the landing,
// tail keys and end from the last landing.
Object.assign(MOVES, {
  // Shear: one great scything bite, the whole body behind it. Guard it.
  sbShear: {
    name: 'Shear', who: 'shellbeast', reach: 125,
    lead: [[0.3, 'walkA', 0.3, 'in'], [1.0, 'walkB', 0.7, 'lin'], [1.35, 'arrive', 0.35, 'out']],
    blows: [
      { at: 2.5, input: 'guard', wt: 12, str: 1.1, wind: -0.62, sfx: 'sbHiss', body: true,
        keys: [[-0.92, 'shearEye', 0.22], [-0.62, 'shearCoil', 0.3, 'out'], [-0.24, 'shearCoil2', 0.38], [-0.06, 'shearGo', 0.18, 'in'], [0, 'shear', 0.06, 'lin'], [0.24, 'shearF', 0.24, 'out']] },
    ],
    tail: [[0.6, 'recover', 0.36], [1.4, 'turnAway', 0.8], [2.5, 'walkHome', 1.1], [3.3, 'homeTurn', 0.8, 'out']], end: 3.35,
  },
  // Tail wheel: the club comes round through him on the whole body's turn. Guard it.
  sbWheel: {
    name: 'Tail wheel', who: 'shellbeast', reach: 115,
    lead: [[0.8, 'arrive', 0.8]],
    blows: [
      { at: 2.35, input: 'guard', wt: 14, str: 1.3, wind: -0.75, sfx: 'gWind', body: true, perPlate: 0.1,
        keys: [[-1.2, 'wheelLook', 0.3], [-0.75, 'wheelCoil', 0.45, 'out'], [-0.24, 'wheelCoil2', 0.51], [-0.12, 'wheelGo', 0.12, 'in'], [0, 'wheel', 0.12, 'lin'], [0.3, 'wheelF', 0.3, 'out']] },
    ],
    tail: [[0.7, 'wheelHold', 0.4], [1.8, 'wheelWalk', 1.1], [2.6, 'wheelTurn', 0.8, 'out']], end: 2.65,
  },
  // Snapjaw: three bites, the third late. Guard each.
  sbSnap: {
    name: 'Snapjaw', who: 'shellbeast', reach: 115,
    lead: [[0.3, 'walkA', 0.3, 'in'], [1.0, 'walkB', 0.7, 'lin'], [1.35, 'arrive', 0.35, 'out']],
    blows: [
      { at: 2.3, input: 'guard', wt: 4, str: 0.45, wind: -0.45, sfx: 'sbHiss', body: true,
        keys: [[-0.8, 'snEye', 0.15], [-0.4, 'snBack1', 0.4, 'out'], [0, 'snap1', 0.12, 'in'], [0.12, 'snRe1', 0.12, 'out']] },
      { at: 2.78, input: 'guard', wt: 4, str: 0.45, wind: -0.2, sfx: 'sbHiss', body: true,
        keys: [[-0.2, 'snBack2', 0.12], [0, 'snap2', 0.2, 'in'], [0.12, 'snRe2', 0.12, 'out']] },
      { at: 3.55, input: 'guard', wt: 9, str: 0.9, wind: -0.5, sfx: 'sbHiss', body: true,
        keys: [[-0.5, 'snBack3', 0.11], [-0.22, 'snBack3b', 0.28], [-0.06, 'snGo3', 0.16, 'in'], [0, 'snap3', 0.06, 'lin'], [0.24, 'snap3F', 0.24, 'out']] },
    ],
    tail: [[0.6, 'recover', 0.36], [1.4, 'turnAway', 0.8], [2.5, 'walkHome', 1.1], [3.3, 'homeTurn', 0.8, 'out']], end: 3.35,
  },
  // Tail wheel the other way: a long creeping hold, then a quicker wheel. Guard it late.
  sbWheelR: {
    name: 'Tail wheel (back)', who: 'shellbeast', reach: 115,
    lead: [[0.8, 'arrive', 0.8]],
    blows: [
      { at: 2.95, input: 'guard', wt: 14, str: 1.3, wind: -0.6, sfx: 'gWind', body: true, perPlate: 0.1,
        keys: [[-1.75, 'wrLook', 0.3], [-1.3, 'wrCoil', 0.45, 'out'], [-0.8, 'wrCoil2', 0.5], [-0.16, 'wrHold', 0.64], [-0.07, 'wrGo', 0.09, 'in'], [0, 'wr', 0.07, 'lin'], [0.3, 'wrF', 0.3, 'out']] },
    ],
    tail: [[0.7, 'wrEnd', 0.4], [1.8, 'wrWalk', 1.1], [2.6, 'homeTurn', 0.8, 'out']], end: 2.65,
  },
  // Deepwake: its ultimate, once, at half health. Five blows, every one guarded.
  sbDeep: {
    name: 'Deepwake', who: 'shellbeast', reach: 110, ult: true, opens: true, delay: 1.3, banner: true,
    lead: [[0.4, 'Uroar1', 0.4], [1.1, 'Uroar', 0.7, 'out'], [1.9, 'UroarF', 0.8], [2.3, 'UwalkA', 0.4, 'in'], [2.95, 'UwalkB', 0.65, 'lin'], [3.3, 'Uarrive', 0.35, 'out']],
    blows: [
      { at: 4.45, input: 'guard', wt: 4, str: 0.5, wind: -0.45, sfx: 'sbHiss', body: true,
        keys: [[-0.85, 'UsnEye', 0.25], [-0.4, 'UsnBack1', 0.45, 'out'], [0, 'Usnap1', 0.12, 'in'], [0.12, 'UsnRe1', 0.12, 'out']] },
      { at: 4.93, input: 'guard', wt: 4, str: 0.5, wind: -0.2, sfx: 'sbHiss', body: true,
        keys: [[-0.2, 'UsnBack2', 0.12], [0, 'Usnap2', 0.2, 'in'], [0.12, 'UsnRe2', 0.12, 'out']] },
      { at: 6.6, input: 'guard', wt: 10, str: 1.1, wind: -0.75, sfx: 'gWind', body: true,
        keys: [[-1.2, 'UwheelLook', 0.3], [-0.75, 'UwheelCoil', 0.45, 'out'], [-0.24, 'UwheelCoil2', 0.51], [-0.12, 'UwheelGo', 0.12, 'in'], [0, 'Uwheel', 0.12, 'lin'], [0.3, 'UwheelF', 0.3, 'out']] },
      { at: 7.62, input: 'guard', wt: 8, str: 0.9, wind: -0.4, sfx: 'gWind', body: true,
        keys: [[-0.6, 'UbhCoil', 0.24], [-0.2, 'UbhCoil2', 0.4], [-0.07, 'UbhGo', 0.13, 'in'], [0, 'Ubh', 0.07, 'lin'], [0.24, 'UbhF', 0.24, 'out']] },
      { at: 12.3, input: 'guard', wt: 22, str: 2.0, wind: -0.5, sfx: 'sbRoar', body: true, slam: true,
        keys: [[-3.6, 'UtbTurn', 0.9], [-3.0, 'UtbBrace', 0.3], [-2.5, 'UtbHeave', 0.5, 'out'], [-1.9, 'UtbTower', 0.6], [-1.0, 'UtbHold', 0.9], [-0.3, 'UtbTip', 0.7], [-0.07, 'UtbFall', 0.23, 'in'], [0, 'Utb', 0.07, 'lin'], [0.3, 'UtbF', 0.3, 'out']] },
    ],
    tail: [[0.9, 'UtbRise', 0.6], [1.3, 'Urecover', 0.4], [2.2, 'UturnAway', 0.9], [3.3, 'UwalkHome', 1.1], [4.1, 'wheelTurn', 0.8, 'out']], end: 4.15,
  },
  // Brine shot: from home, a ball of sea water spat in a low arc. Guard as it arrives.
  sbBrine: {
    name: 'Brine shot', who: 'shellbeast', ranged: true,
    lead: [[0.4, 'bsLook', 0.4]],
    blows: [
      { at: 3.6, input: 'guard', wt: 10, str: 1.0, wind: -0.9, sfx: 'tSnort', body: true, gather: -2.65, squeeze: -0.64, shot: -0.42,
        keys: [[-2.7, 'bsDraw', 0.5, 'out'], [-1.0, 'bsHold', 1.7], [-0.62, 'bsSqueeze', 0.38], [-0.42, 'bsThrow', 0.12, 'in'], [0, 'bsAfter', 0.42], [0.4, 'bsAfter2', 0.4, 'out']] },
    ],
    tail: [[0.8, 'home', 0.8]], end: 0.85,
  },
  // Brine jet: the same gathering, let go as a jet that pours onto him. Guard as it reaches him.
  sbJet: {
    name: 'Brine jet', who: 'shellbeast', ranged: true,
    lead: [[0.4, 'bsLook', 0.4]],
    blows: [
      { at: 3.6, input: 'guard', wt: 12, str: 1.1, wind: -0.9, sfx: 'tSnort', body: true, gather: -2.65, squeeze: -0.45, shot: -0.12, jet: 0.75,
        keys: [[-2.7, 'bsDraw', 0.5, 'out'], [-1.0, 'bsHold', 1.7], [-0.45, 'bsSqueeze', 0.55], [-0.12, 'bsJet', 0.12, 'in'], [0, 'bsJet2', 0.12], [0.6, 'bsJet3', 0.6], [0.95, 'bsAfter2', 0.35, 'out']] },
    ],
    tail: [[0.9, 'home', 0.9]], end: 0.95,
  },
  // Maelstrom: in its shell it spins up where it stands, then shoots into him and ricochets home. Guard it.
  sbSpin: {
    name: 'Maelstrom', who: 'shellbeast', reach: 58,
    lead: [[0.35, 'spSink', 0.35], [0.85, 'spTuck', 0.5, 'in']],
    blows: [
      { at: 3.6, input: 'guard', wt: 14, str: 1.3, wind: -0.6, sfx: 'gWind', body: true, spin: -2.75, spinEnd: 1.2,
        keys: [[-2.2, 'spA', 0.55, 'in'], [-1.3, 'spB', 0.9, 'lin'], [-0.3, 'spC', 1.0, 'lin'], [-0.08, 'spGo', 0.22, 'lin'], [0, 'sp', 0.08, 'lin'], [0.5, 'spBack', 0.5, 'out']] },
    ],
    tail: [[0.6, 'spStop', 0.6, 'out'], [1.1, 'spOpen', 0.5], [1.6, 'spShake', 0.5, 'out']], end: 1.65,
  },
  // Plate up: no blow. Its broken plates grow back.
  sbPlate: {
    name: 'Plate up', who: 'shellbeast', ranged: true, plateUp: true, delay: 0.7,
    lead: [[0.3, 'pcSink', 0.3], [0.8, 'pcIn', 0.5, 'out'], [1.6, 'pcGrow', 0.8], [1.72, 'pcSlam', 0.12, 'in'], [2.0, 'pcRise', 0.28, 'out'], [2.6, 'pcHome', 0.6]],
    blows: [], tail: [], end: 2.65,
  },
  // Tidebreak: it stands up on its hind legs and falls on him. The staged moment (and, built, the stagger
  // check: it rises on one turn and falls on its next).
  // Tidebreak, in two turns (the stagger check, plan section 3). On one turn it rears up on its hind legs
  // where it stands and holds there (stance: the pose it keeps between turns; the turn strip shows the fall
  // coming). On its next it throws itself across the court onto him. Break it first (fill its stagger) and it
  // crashes down instead and loses the turn.
  sbTideUp: {
    name: 'Tidebreak (rising)', who: 'shellbeast', ranged: true, stance: 'tbHoldH', delay: 0.75, warn: 'sbTideFall',
    lead: [[0.3, 'tbBraceH', 0.3], [0.8, 'tbHeaveH', 0.5, 'out'], [1.4, 'tbTowerH', 0.6], [2.3, 'tbHoldH', 0.9]],
    blows: [], tail: [], end: 2.35,
  },
  // (v0.26.1, the user: the fall is spread over the party.) It crashes down where it reared, and the sea it
  // carries is thrown up as balls of brine, one for each of you standing (at least two), each at one of you
  // picked at random: with two heroes the split is 1 and 1, or 2 and 0. Each is guarded by whoever it falls
  // on, and a red mark on the floor shows who as each is thrown. crash: when it hits the floor (from the
  // start); spout: when each ball leaves the crash (from its landing).
  sbTideFall: {
    name: 'Tidebreak', who: 'shellbeast', ranged: true, fromStance: true, spread: true, crash: 1.8,
    lead: [[0.3, 'tbHoldH', 0.3], [0.9, 'tbSwayH', 0.3], [1.46, 'tbTipH', 0.56], [1.73, 'tbFall', 0.27, 'in'], [1.8, 'tb', 0.07, 'lin'], [2.1, 'tbF', 0.3, 'out']],
    blows: [
      { at: 2.75, input: 'guard', wt: 10, str: 1.0, wind: -0.85, spout: -0.85, body: true, mark: true, keys: [[0, 'tbF', 0.12]] },
      { at: 3.2, input: 'guard', wt: 10, str: 1.0, wind: -1.15, spout: -1.15, body: true, mark: true, keys: [[0, 'tbF', 0.12]] },
      { at: 3.65, input: 'guard', wt: 10, str: 1.0, wind: -1.45, spout: -1.45, body: true, mark: true, keys: [[0, 'tbF', 0.12]] },
    ],
    tail: [[0.6, 'tbRise', 0.6], [1.0, 'recover', 0.4], [1.6, 'home', 0.6, 'out']], end: 1.65,
  },
});

// The kit. plates: four shell plates, each worth 30 Plate (engine.js: Sunder breaks them, Plate up grows them
// back). With all four the hero's cuts lose 120 from their physical half (a clean cut of the chain does about
// 100 before it), so he scratches it until she breaks the shell; the fire half of his blows always gets through.
// The fight (plan section 5):
//  - Act 1: Shear, Snapjaw, the two tail wheels, Brine shot. Plate up when two or more plates are broken
//    (never twice running).
//  - Act 2 (at 60% and under): Maelstrom joins, and Tidebreak, the stagger check, every few turns.
//  - Deepwake, once, the first turn it has at half health or under: its plates lift open and stay open until
//    its turn after, so his blows bite (and a counter in the middle of it).
const SB_ACT1 = ['sbShear', 'sbSnap', 'sbWheel', 'sbBrine', 'sbWheelR'], SB_ACT2 = ['sbSpin', 'sbShear', 'sbSnap', 'sbWheelR', 'sbBrine', 'sbWheel'];
function sbAi(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, done = id => { m.prev = id; return id; };
  if (u.stance === 'tbHoldH') return done('sbTideFall');
  if (!m.deep && k <= 0.5) { m.deep = true; return done('sbDeep'); }
  if (u.platesMax - u.plates >= 2 && m.prev !== 'sbPlate') return done('sbPlate');
  const act2 = k <= 0.6;
  if (act2 && !m.act2) { m.act2 = true; m.n = 0; m.tide = 2; }
  if (act2 && --m.tide <= 0) { m.tide = 4; return done('sbTideUp'); }
  return done(aiMix(F, u, act2 ? SB_ACT2 : SB_ACT1));
}
KITS.shellbeast = { name: 'Shell Beast', art: 'shellbeast', boss: true, hp: 9000, stats: { str: 30, def: 30, res: 15, spd: 16 }, stagger: 60, weak: ['storm'], plates: { n: 4, each: 30 },
  moves: ['sbShear', 'sbSnap', 'sbWheel', 'sbWheelR', 'sbBrine', 'sbSpin', 'sbPlate', 'sbTideUp', 'sbTideFall', 'sbDeep'], ai: sbAi };
FIGHTS.showShell = { name: 'The Shell Beast', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'shellbeast', x: 430, y: FIGHT_Y }] };

FIGHTS.shell = { name: 'The Shell Beast', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'shellbeast', x: 430, y: FIGHT_Y }] };
FIGHTS.shellDuo = withParty(FIGHTS.shell, [{ kind: 'mage' }]);
