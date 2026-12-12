'use strict';
// The Hunter (the mother Duskwing): her moves, her kit, the carry and her test fights (data only: tools/check.js loads
// this in Node). docs/plan/done/18-finish-area-1.md section 3, docs/plan/12-story.md section 8 ("The hunter"). Drawn in
// js/foes/hunter.js. It replaces act2.js's stand-in (the Duskwing recoloured at 1.3x: huRake, huFlurry, huStorm, huSky).
//
// Far bigger than her flock, a scar over one eye. From act 2 she drops into one fight a run (act2.js hunterJoins),
// diving in from off the screen as the fight begins; she carries a storm that changes the sky; she grabs the one
// furthest back and carries them off for a turn. An elite-level ambusher alongside a normal fight's monsters: tough,
// not a boss.
//
//   huEnter   Out of the Storm  her first turn only. She is up in her storm as the fight begins (not on the stage); her
//                               shadow slides in over one of them, a cry, and she stoops out of the top of the screen
//                               and lands on them feet first. 1 heavy hit, 1.9.
//   huRake    Talon Rake        rows in low, brakes, rakes with one foot and the other (quick-quick), a beat, and
//                               clutches with both. 3 hits: 1.3, 1.56, 2.36.
//   huLash    Tail Lash         rows in, turns her back in the air with the barbed tail coiled high over her, holds,
//                               sweeps it low along the floor through them and whips it back up. 2 hits: 1.62, 2.06.
//                               Slow on the second.
//   huBuffet  Wing Buffet       from where she hangs: she rears up and lifts her wings as high as they go, holds, and
//                               brings them down in one great stroke. The gust rolls through the party, nearest first, and
//                               shoves each one back across the floor (v0.57.2).
//                               One blow each, 0.2 s apart (spread 'row'). Slow on each taken in full.
//   huSnatch  Snatch            (cunning) goes for the one furthest back (aimBack): up over the party, hangs over them
//                               with her feet open, and drops to take them. Blocked in time: her claws are knocked aside
//                               and she wheels away. Taken: she carries them up out of the top of the stage.
//                               1 light hit (the grab), 1.45. The carry: below.
//   huLet     Let Fall          (only after a Snatch) she comes back down out of the sky with them and lets go. They
//                               fall; a block in time is landing well. 1 hit, 1.75.
//   huStorm   Storm Call        (magic, kept from the stand-in, redrawn) she rears at home, wings high, and slams them
//                               down with a roar: lightning out of the cloud she has drawn over one of them. One, a
//                               pause, two close together, the last one Slowing. 3 hits: 0.78, 1.44, 1.8.
//   huSky     Skyfall           (kept, redrawn) climbs on hard beats out of the top of the stage; only her shadow slides
//                               over; a cry; she drops out of the sky on them feet first. 1 heavy hit, 2.5.
//   huFeint   False Dive        (cunning, plan 12: "later she fakes a dive and comes in from the other side") the same
//                               climb, shadow and cry as Skyfall; then the shadow slides away off the left of the stage,
//                               and she comes in low from behind them. 1 hit, 2.7. Only once Skyfall has been seen.
// Every blow is guarded (input 'guard').

// ---------------------------------------------------------------- the carry (plan 18, hunter)
// Snatch taken in full (its blow with carry: true, not blocked in time, fightEscaped): as the move ends she and the
// one she holds are off the stage (u.off): F.living leaves them out (no one can aim at them; engine.js), the one she
// holds can't be swapped, and her next turn waits until theirs has come. When the first of these comes:
//  - the turn of the one she holds (that turn is lost: CARRIED OFF),
//  - her own turn,
//  - a turn with no one on the other side left on the stage (she can't keep the fight waiting),
// she comes back down with them and lets go (huLet), as a free action (it costs her no turn: engine.js fightEndAction,
// a.free), and the turn goes on.
// Before her first turn she is up in her storm (kit dropsIn: her stance, off the stage, and the first turn of the
// fight: engine.js makeFight); her first turn takes her off it, and the AI opens with Out of the Storm.
const HU_GONE = 'huAway';
function fightCarryStart(F, a) {
  const u = a.actor, who = a.target;
  if (!a.move.carry || u.down || who.down || F.carry || fightEscaped(a)) return;
  F.carry = { by: u, who };
  u.off = who.off = true; u.stance = HU_GONE;
  u.next = Math.max(u.next, who.next + 1e-3);          // she can't be back before they have missed their turn
  fightEmit(F, 'carried', { unit: who, by: u });
}
// At the start of u's turn: returns true if the turn has been taken by her coming back down (or her taking the stage)
function fightCarryTurn(F, u) {
  const C = F.carry;
  if (!C) { if (u.off) u.off = false; return false; }          // (her first turn: down out of the storm)
  const away = F.units.filter(q => !q.down && q.side !== u.side).every(q => q.off);
  if (u !== C.who && u !== C.by && !away) return false;
  F.carry = null;
  const by = C.by, who = C.who;
  if (u === who) { who.next = F.now + 100 / who.spd; fightEmit(F, 'lost', { unit: who, why: 'carried' }); }
  by.off = who.off = false;
  if (by.down) { by.stance = null; F.phase = 'gap'; F.gapT = F.t + TURN_GAP; return true; }
  F.turn = by;
  fightStart(F, by, KITS[by.kind].carryDrop || 'huLet', who);
  F.act.free = true; F.act.hasted = true;          // (no turn of hers spent, no Haste or Slow worn)
  by.stance = null;
  return true;
}

// ---------------------------------------------------------------- the moves
// the row in: a spring, rowing low and hard, braking with the wings thrown forward
const HU_IN = [[0.14, 'huLaunch', 0.14], [0.5, 'huGlide', 0.36, 'in'], [0.74, 'huFlare', 0.24, 'out']];
const HU_HOME = [[0.42, 'huBack', 0.3], [0.95, 'home', 0.5, 'out']];
// Skyfall's climb out of the top, which False Dive copies to the frame
const HU_CLIMB = [[0.12, 'huLaunch', 0.12], [0.46, 'huClimb', 0.34, 'out'], [0.9, 'huRise', 0.44, 'in'], [1.34, 'huGone', 0.44, 'out']];

Object.assign(MOVES, {
  huEnter: {
    name: 'Out of the Storm', who: 'hunter', reach: 26, delay: 1, fromStance: true,
    lead: [[0, 'huAwayR', 0], [0.9, 'huHigh', 0.9, 'lin']],
    blows: [
      { at: 1.9, input: 'guard', wt: 12, str: 1.0, wind: -0.6, sfx: 'huStoop', body: true,
        keys: [[-0.62, 'huStoop', 0.38, 'in'], [-0.08, 'huStoop2', 0.54, 'lin'], [0, 'huSlam', 0.08, 'lin'], [0.24, 'huSlamF', 0.24, 'out']] },
    ],
    tail: [[0.55, 'huHeave', 0.31], [1.05, 'huBack', 0.5], [1.5, 'home', 0.45, 'out']], end: 1.55,
  },
  huRake: {
    name: 'Talon Rake', who: 'hunter', reach: 92, delay: 1,
    lead: HU_IN,
    blows: [
      { at: 1.3, input: 'guard', wt: 5, str: 0.45, wind: -0.44, sfx: 'huScreech',
        keys: [[-0.44, 'huRkBack', 0.12, 'out'], [-0.1, 'huRkTop', 0.34], [0, 'huRk1', 0.1, 'in'], [0.14, 'huRk1F', 0.14, 'out']] },
      { at: 1.56, input: 'guard', wt: 5, str: 0.45, wind: -0.1, sfx: 'huBeat',
        keys: [[-0.08, 'huRk2G', 0.02], [0, 'huRk2', 0.08, 'in'], [0.14, 'huRk2F', 0.14, 'out']] },
      { at: 2.36, input: 'guard', wt: 9, str: 0.8, wind: -0.5, sfx: 'huScreech',
        keys: [[-0.46, 'huClBack', 0.18, 'out'], [-0.12, 'huClTop', 0.34], [0, 'huClutch', 0.12, 'in'], [0.22, 'huClutchF', 0.22, 'out']] },
    ],
    tail: HU_HOME, end: 1.0,
  },
  huLash: {
    name: 'Tail Lash', who: 'hunter', reach: 100, delay: 1.1,
    lead: HU_IN,
    blows: [
      { at: 1.62, input: 'guard', wt: 8, str: 0.6, wind: -0.36, sfx: 'huLash', body: true,
        keys: [[-0.62, 'huLsTurn', 0.24], [-0.26, 'huLsCoil', 0.36, 'out'], [-0.1, 'huLsCoil2', 0.16], [0, 'huLsSweep', 0.1, 'in'], [0.16, 'huLsSweepF', 0.16, 'out']] },
      { at: 2.06, input: 'guard', wt: 7, str: 0.55, wind: -0.2, sfx: 'huLash', body: true, slow: 1,
        keys: [[-0.12, 'huLsCock', 0.16, 'out'], [0, 'huLsUp', 0.12, 'in'], [0.2, 'huLsUpF', 0.2, 'out']] },
    ],
    tail: [[0.45, 'huLsTurnBack', 0.3], [0.95, 'huBack', 0.5], [1.35, 'home', 0.4, 'out']], end: 1.4,
  },
  huBuffet: {
    name: 'Wing Buffet', who: 'hunter', ranged: true, spread: 'row', mix: true, delay: 1.2,
    lead: [[0.4, 'huBfRise', 0.4], [0.9, 'huBfHigh', 0.5, 'out']],
    blows: [
      { at: 1.6, input: 'guard', wt: 9, str: 0.42, wind: -0.5, sfx: 'huBuffet', body: true, slow: 1, gust: true,
        keys: [[-0.5, 'huBfHigh2', 0.2], [-0.15, 'huBfCoil', 0.35], [0, 'huBfDown', 0.14, 'in'], [0.12, 'huBfDownF', 0.12, 'out']] },
      { at: 1.8, input: 'guard', wt: 9, str: 0.42, body: true, slow: 1, gust: true, keys: [[0, 'huBfDownF2', 0.04, 'out']] },
      { at: 2.0, input: 'guard', wt: 9, str: 0.42, body: true, slow: 1, gust: true, keys: [[0, 'huBfHold', 0.04]] },
    ],
    tail: [[0.5, 'huBfSettle', 0.4], [1.0, 'home', 0.5, 'out']], end: 1.05,
  },
  huSnatch: {
    name: 'Snatch', who: 'hunter', reach: 6, aimBack: true, delay: 1.2,
    lead: [[0.14, 'huLaunch', 0.14], [0.56, 'huSnHigh', 0.42, 'out'], [0.98, 'huSnOver', 0.42]],
    blows: [
      // (the block is on the grab, as on the Thing on the Roof's: blocked in time, she misses)
      { at: 1.48, input: 'guard', wt: 4, str: 0.25, wind: -0.32, sfx: 'huSnatch', body: true, grab: true, carry: true,
        keys: [[-0.3, 'huSnHang', 0.2], [0, 'huSnGrab', 0.12, 'in'], [0.16, 'huSnGrabF', 0.16, 'out']] },
    ],
    tail: [[0.5, 'huSnLift', 0.34], [0.95, 'huSnLift2', 0.45, 'in'], [1.4, 'huAway', 0.45, 'in']], end: 1.45,
    carry: true,
  },
  huLet: {
    name: 'Let Fall', who: 'hunter', reach: 6, delay: 1,
    lead: [[0, 'huAwayC', 0], [0.75, 'huLtDown', 0.75, 'out'], [1.15, 'huLtHold', 0.4]],
    blows: [
      // she lets go HU_DROP (0.5 s) before it lands: they fall; a block in time is landing well
      { at: 1.75, input: 'guard', wt: 10, str: 0.7, wind: -0.5, sfx: 'huDrop', body: true,
        keys: [[-0.5, 'huLtOpen', 0.1], [0, 'huLtWatch', 0.3, 'out']] },
    ],
    tail: [[0.4, 'huBack', 0.3], [0.9, 'home', 0.5, 'out']], end: 0.95,
  },
  huStorm: {
    name: 'Storm Call', who: 'hunter', ranged: true, delay: 1, el: 'storm',
    lead: [],
    blows: [
      { at: 0.78, input: 'guard', wt: 5, str: 0.12, mag: 0.36, wind: -0.5, sfx: 'huCry', body: true,
        keys: [[-0.56, 'huStRear', 0.22], [-0.12, 'huStRear1', 0.34], [0, 'huStCall', 0.1, 'in'], [0.14, 'huStCallF', 0.14, 'out']] },
      { at: 1.44, input: 'guard', wt: 5, str: 0.12, mag: 0.36, wind: -0.3, sfx: 'huBeat', body: true,
        keys: [[-0.34, 'huStRear2', 0.16], [0, 'huStCall', 0.1, 'in'], [0.14, 'huStCallF', 0.12, 'out']] },
      { at: 1.8, input: 'guard', wt: 6, str: 0.15, mag: 0.45, slow: 1, wind: -0.12, sfx: 'huBeat', body: true,
        keys: [[-0.1, 'huStRear3', 0.08], [0, 'huStCall2', 0.08, 'in'], [0.16, 'huStCallF', 0.16, 'out']] },
    ],
    tail: [[0.4, 'home', 0.34]], end: 0.6,
  },
  huSky: {
    name: 'Skyfall', who: 'hunter', reach: 26, delay: 1.4,
    lead: HU_CLIMB,
    blows: [
      { at: 2.5, input: 'guard', wt: 12, str: 1.25, wind: -0.62, sfx: 'huGale', body: true,
        keys: [[-0.66, 'huTip', 0.24], [-0.08, 'huDrop', 0.42, 'lin'], [0, 'huSlam', 0.08, 'lin'], [0.22, 'huSlamF', 0.2, 'out']] },
    ],
    tail: [[0.5, 'huHeave', 0.28], [0.95, 'huBack', 0.45], [1.35, 'home', 0.4, 'out']], end: 1.4,
  },
  huFeint: {
    name: 'False Dive', who: 'hunter', reach: 92, delay: 1.2,
    lead: HU_CLIMB,
    blows: [
      { at: 2.7, input: 'guard', wt: 10, str: 0.85, wind: -0.42, sfx: 'huScreech', body: true,
        keys: [[-0.9, 'huFtRound', 0.46], [-0.24, 'huFtIn', 0.42, 'out'], [-0.1, 'huFtTop', 0.14], [0, 'huFtRake', 0.1, 'in'], [0.18, 'huFtRakeF', 0.18, 'out']] },
    ],
    tail: [[0.5, 'huFtUp', 0.32], [0.95, 'huFtTurn', 0.45], [1.5, 'huBack', 0.55], [1.9, 'home', 0.4, 'out']], end: 1.95,
  },
});

// ---------------------------------------------------------------- the kit
// Her turns: Out of the Storm first. Then a mix of the rest, with these rules:
//  - Snatch only when another monster is standing (someone has to keep the party busy while she is gone) and two
//    or more of the party are on the stage; never two turns running, and then not for three of her turns;
//  - False Dive only once Skyfall has been seen (the cunning is in looking the same);
//  - Wing Buffet more often against a full row (it hits each of them).
const HU_ACT3 = { str: 14, hp: 1.3 };
function huAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; if (m.snWait > 0) m.snWait--; if (id === 'huSky') m.sky = true; return id; };
  if (!m.entered) {
    m.entered = true; m.snWait = 1;
    // act 3: a party of four, and she hits harder and lasts longer to match (set before anyone can reach her)
    if (((F.def && F.def.act) || 1) >= 3) { u.st.str += HU_ACT3.str; u.st.mag += HU_ACT3.str; u.hpMax = Math.round(u.hpMax * HU_ACT3.hp); u.hp = u.hpMax; }
    return done('huEnter');
  }
  const others = F.living('enemy').some(q => q !== u), row = F.living('hero').length;
  if (others && row >= 2 && !(m.snWait > 0) && m.prev !== 'huSnatch' && (m.n || 0) >= 1 && F.rng() < 0.45) { m.snWait = 3; return done('huSnatch'); }
  if (m.sky && !m.feinted && m.prev !== 'huSky' && F.rng() < 0.5) { m.feinted = true; return done('huFeint'); }
  const list = ['huRake', 'huStorm', 'huLash', 'huSky', 'huBuffet', 'huRake', 'huLash', 'huStorm'].concat(row >= 3 ? ['huBuffet'] : []).concat(m.feinted ? ['huFeint'] : []);
  let id = aiMix(F, u, list);
  if (id === m.prev && (id === 'huSky' || id === 'huBuffet' || id === 'huFeint')) id = 'huRake';
  return done(id);
}
const HU_STANDIN = KITS.hunter;
// (balance: docs/look/foes/hunter-notes.md) an elite beside two of the act's monsters, never alone in the acts
KITS.hunter = { name: 'The Hunter', art: 'hunter', hp: 1900, stats: { str: 33, mag: 30, def: 12, res: 18, spd: 27, eva: 15 }, stagger: 40,
  weak: ['storm'], resist: ['frost'], dropsIn: HU_GONE, carryDrop: 'huLet',
  moves: ['huEnter', 'huRake', 'huLash', 'huBuffet', 'huSnatch', 'huLet', 'huStorm', 'huSky', 'huFeint'], ai: huAi };
// (in the game, her drawing must have loaded too: if js/foes/hunter.js didn't, the stand-in fights instead)
if (typeof document !== 'undefined' && HU_STANDIN) document.addEventListener('DOMContentLoaded', () => { if (!(typeof ART !== 'undefined' && ART.hunterHU)) KITS.hunter = HU_STANDIN; });

// test fights (tools/film.html fight=hunter, hunterAct, hunterAct3): her alone with the hero; and as she comes in the
// acts, beside two of the act's monsters, against the act's party
FIGHTS.hunter = { name: 'The Hunter', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'hunter', x: 470, y: FIGHT_Y }] };
// (made when asked for: in Node, tools/check.js loads the -moves files in name order, before the act monsters' kits)
const HU_ACT = (a, b, party, bench) => withParty({ name: KITS[a].name + ', ' + KITS[b].name + ', and the Hunter', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: a, x: 430, y: FIGHT_Y + 12 }, { kind: b, x: 490, y: FIGHT_Y - 22 }, { kind: 'hunter', x: 556, y: FIGHT_Y + 2 }] }, party.map(kind => ({ kind })), (bench || []).map(kind => ({ kind })));
Object.defineProperty(FIGHTS, 'hunterAct', { get: () => HU_ACT('stalker', 'fogfang', ['mage', 'duelist']), enumerable: true, configurable: true });
Object.defineProperty(FIGHTS, 'hunterAct3', { get: () => HU_ACT('moth', 'crawler', ['archer', 'healer'], ['mage', 'duelist']), enumerable: true, configurable: true });
