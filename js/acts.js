'use strict';
// AREA 1 AS THREE ACTS (v0.47.0): the story plan's build order, step 1 (docs/plan/12-story.md sections 3 and 12).
// "A run is one area. An area is three acts. Each act ends in a boss. There is a camp between acts."
//
//  - Act 1, the Road: what was built before (the Cliff Road, the Wayside Shrine, the Drowned Court, the Shell
//    Beast). The mage joins at the shrine.
//  - Act 2, Mistpine Hollow: the duelist joins. Its boss is fought at the Frozen Mere.
//  - Act 3, Hollowdeep: the archer and the healer join, together. Its boss is fought at the Lantern Abbey.
//  - Beating an act's boss: its reward, then the camp between acts (everyone sleeps and heals in full, and
//    can talk), then the next act's map. Beating act 3's boss clears the area.
//  - A fall: the next run starts at the start of the furthest act reached (ACT_CHECKPOINT). The plan left this
//    to the user; with acts this long, starting over at act 1 every time seemed harsh.
//
// STAND-INS: acts 2 and 3 have no monsters of their own yet (each act's family of enemies, its elite and its
// boss are steps 5 and 6, drawn and approved first). Until then their stops use the enemies there are, in bigger
// groups, and their bosses are marked as stand-ins.

const ACT_CHECKPOINT = true;          // (the user, 2026-12-06: "yeah its act based not area based for restarting")

// (v0.49.0) who joins in which act. The user: "the others shouldnt even be at camp until they join". Until the area
// is cleared, a run brings only those who join before the act it starts in; the others join again in their act.
const JOIN_ACT = { mage: 1, duelist: 2, archer: 3, healer: 3 };
const actJoined = (kind, act) => !!Bank.story.cleared1 || kind === 'mage' || (JOIN_ACT[kind] || 1) < act;

const ACTS = {
  1: {
    name: 'The Road', field: 'cliff', elite: 'shrine', bossField: 'tidecourt',
    enc: null,                                    // (ENCOUNTERS, as before)
  },
  2: {
    name: 'Mistpine Hollow', field: 'mistpine', elite: 'mistpine', bossField: 'mere',
    foeScale: { hp: 1.1, str: 1.1 },          // (plan 36) its common fights: they had become free wins (run.js applies it to 'fight' stops only)
    enc: {
      early: [{ name: 'Two Duskwings', kinds: ['duskwing', 'duskwing'] }, { name: 'Duskwing and Tusker', kinds: ['duskwing', 'tusker'] }],
      late: [{ name: 'Three Duskwings', kinds: ['duskwing', 'duskwing', 'duskwing'] }, { name: 'Two Tuskers and a Duskwing', kinds: ['tusker', 'tusker', 'duskwing'] }],
      elite: [{ name: 'Elite: Golem and two Duskwings', kinds: ['golem', 'duskwing', 'duskwing'] }],
      boss: [{ name: 'Act 2 boss (stand-in)', kinds: ['golem', 'tusker', 'duskwing'], standIn: true }],
    },
    meet: 'duelist',
  },
  3: {
    name: 'Hollowdeep', field: 'mine', elite: 'mine', bossField: 'abbey',
    foeScale: { hp: 1.1, str: 1.1 },          // (plan 36) as act 2's
    enc: {
      early: [{ name: 'Two Tuskers', kinds: ['tusker', 'tusker'] }, { name: 'Tusker and two Duskwings', kinds: ['tusker', 'duskwing', 'duskwing'] }],
      late: [{ name: 'Three Tuskers', kinds: ['tusker', 'tusker', 'tusker'] }, { name: 'Two Tuskers and two Duskwings', kinds: ['tusker', 'tusker', 'duskwing', 'duskwing'] }],
      elite: [{ name: 'Elite: two Golems', kinds: ['golem', 'golem'] }],
      // (v0.56.0) scaled to the party's levels at this point (the level check: hero about level 6, docs/changelog.md#v0.56.0)
      boss: [{ name: 'Act 3 boss (stand-in)', kinds: ['golem', 'golem', 'tusker'], standIn: true, scale: { hp: 2.2, str: 1.8 } }],
    },
    meet: 'pair',
  },
};

// the act a run is in, and its pools of fights
const actOf = s => ACTS[(s && s.act) || 1];
const actPool = (s, type) => { const A = actOf(s); return (A.enc && A.enc[type]) || ENCOUNTERS[type]; };
// where a stop's fight happens
const actField = (s, type) => { const A = actOf(s); return type === 'boss' ? A.bossField : type === 'elite' ? A.elite : A.field; };
// (v0.66.0) area 2's acts are ACTS[4..6] (js/area2.js): the area a run is in, and its act there (1 to 3)
const areaOf = s => (((s && s.act) || 1) > 3 ? 2 : 1);
const actNo = s => (((s && s.act) || 1) - 1) % 3 + 1;
const actLabel = s => 'AREA ' + areaOf(s) + ' · ACT ' + actNo(s);
// where a new run starts (App.area: the area picked at the Gate)
function actStart() {
  // (v0.86.1) the Gate's Choose destination: an act picked by hand (one reached already), for this run only
  if (typeof App !== 'undefined' && App.pickAct) { const a = App.pickAct; App.pickAct = null; return a; }
  if (typeof App !== 'undefined' && App.area === 2) return 3 + (!ACT_CHECKPOINT || Bank.story.cleared2 ? 1 : clamp(+Bank.story.reach2 || 1, 1, 3));
  if (!ACT_CHECKPOINT || Bank.story.cleared1) return 1;
  return clamp(+Bank.story.reach1 || 1, 1, 3);          // (v0.49.0: an older save may hold true here)
}

// ---------------------------------------------------------------- meeting the others (stand-in events)
// The story's real meetings (the rival's duel before the duelist, the mine and the Abbey) are steps 5 and 6.
// These put each of them in the party at the right act until then.
EVENTS.duelistMeet = {
  title: 'A FENCER IN THE MIST',
  scene: 'duelistMeet',          // (plan 41) played as an animated scene (js/scene-duelist.js), the choice taken in it
  lines: ['Steel rings out in the fog. Someone is holding off three Duskwings at once.', 'A masked fencer. He glides and spins between them.', 'One of them drops in behind him.'],
  choices: [
    { label: 'Take the one behind him', sub: 'Fight them together. He joins you', act: s => { Run.join('duelist'); Run.fight({ name: 'In the mist', kinds: ['duskwing', 'duskwing'] }, 'fight'); } },
    { label: 'Shout a warning', sub: 'He wins alone, with a cut to show for it. He joins you', act: s => { Run.join('duelist'); const p = s.party.find(q => q.kind === 'duelist'); if (p) p.hp = Math.round(p.hpMax * 0.7); RunUI.open('map'); } },
  ],
};
// (v0.49.0) met before, in an earlier run: they are waiting in their act, and come along
EVENTS.duelistBack = {
  title: 'THE FENCER AGAIN',
  lines: ['The masked fencer is leaning on a tree where the fog starts.', "He has been waiting a while. He pretends he hasn't.", '"Oh. You again. Good. I was getting bored."'],
  choices: [
    { label: 'Wave him over', sub: 'He joins you', act: s => { Run.join('duelist'); RunUI.open('map'); } },
    { label: 'Race him to the next stop', sub: 'He joins you. He says he let you win', act: s => { Run.join('duelist'); RunUI.open('map'); } },
  ],
};
EVENTS.pairBack = {
  title: 'THE MINE DOOR AGAIN',
  lines: ['The archer and the singer are at the mouth of the mine again.', 'The archer counts you as you come up the path. The singer waves both arms.', '"There you are. Sit. ...No, don\'t sit, we\'re going."'],
  choices: [
    { label: 'Fall in together', sub: 'Both join you', act: s => { Run.join('archer'); Run.join('healer'); RunUI.open('map'); } },
  ],
};
EVENTS.pairMeet = {
  title: 'TWO AT THE MINE DOOR',
  scene: 'pairMeet',          // (plan 41) played as an animated scene (js/scenes-c.js), the choice taken in it
  lines: ['Lanterns move at the mouth of the mine. A girl with a bow and a hooded singer stand back to back.', 'Tuskers have them pinned against the rock.', 'The singer rings her bell. The archer doesn\'t miss. There are still too many.'],
  choices: [
    { label: 'Charge in', sub: 'Fight them together. Both join you', act: s => { Run.join('archer'); Run.join('healer'); Run.fight({ name: 'At the mine door', kinds: ['tusker', 'tusker'] }, 'fight'); } },
    { label: 'Hold the path behind them', sub: 'Keep more from coming. You take some blows. Both join you', act: s => { s.hp = Math.max(1, Math.round(s.hp - s.hpMax * 0.15)); Run.join('archer'); Run.join('healer'); RunUI.open('map'); } },
  ],
};

// ---------------------------------------------------------------- an act's map
// Act 1 the first time is the hand-set story map (as before). Acts 2 and 3 draw their map; the first time
// through, the meeting is the second stop on every road.
function actMap(s) {
  if (s.act === 1) { if (!Bank.story.cleared1) return Run.storyMap(); const M1 = Run.makeMap(s.r, 1); if (typeof roadPlace === 'function') roadPlace(M1, s); return M1; }
  const M = Run.makeMap(s.r, actNo(s)), A = ACTS[s.act];
  if (typeof roadPlace === 'function') roadPlace(M, s);          // (v0.63.0) road events (js/roadevents.js)
  // (v0.49.0) the meeting comes whenever they aren't with him yet: the first time, or again after a restart
  const kinds = A.meet === 'duelist' ? ['duelist'] : ['archer', 'healer'];
  const here = kinds.every(k => (s.party || []).some(p => p.kind === k));
  const met = kinds.every(k => Bank.story['met' + k.charAt(0).toUpperCase() + k.slice(1)]);
  if (!here) for (const n of Object.values(M.nodes)) if (n.row === 1) { n.type = 'event'; n.road = false; n.event = A.meet === 'duelist' ? (met ? 'duelistBack' : 'duelistMeet') : (met ? 'pairBack' : 'pairMeet'); }
  return M;
}

// ---------------------------------------------------------------- between acts
// An act's boss is down: on to the camp, then the next act
function actCleared(s) {
  if (s.act === 1) Bank.story.beatShell = true;          // (the Shell Beast: what 'Beat the Shell Beast' asks for, js/levels.js)
  s.act++;
  const rk = 'reach' + areaOf(s); Bank.story[rk] = Math.max(Bank.story[rk] || 1, actNo(s)); Bank.save();
  s.map = actMap(s); s.at = null; s.path = []; s.campNext = true;
  if (typeof actVisited === 'function') actVisited(s.act);          // (v0.51.0) for the hunter: never on a first visit
}
