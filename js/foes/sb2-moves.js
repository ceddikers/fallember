'use strict';
// THE SHELL BEAST, REMADE (plan 31, docs/plan/done/31-shell-beast-remake.md; 2026-12-09, the user: "Go ahead and make the
// shell beast remake"). Its new rule, its new moves, its mind and the engine hooks (data and engine only: tools/check.js
// loads this file in Node). How it looks is js/foes/sb2-fx.js. The old fight's kit stays as KITS.shellbeastOld.
//
// What stays (the user's, 2026-12-05): the plates, the hero scratching the shell until the mage's Sunder breaks it,
// Plate up, and the moves already approved (Shear, Snapjaw, the tail wheels, Brine shot, Maelstrom, Pounce, Shell
// Pound, Tidebreak).
//
// ITS RULE, THE TIDE (u.mem.tide: 0 Low, 1 Mid, 2 High; the fight starts at Mid). The court's water, drawn on the floor:
//  - High: as each of its turns comes, one broken plate grows back (the sea washes over the shell).
//  - Low: the plates are dry; each Sunder that breaks a plate breaks one more. It can't Plate up.
//  - It raises the tide with Call the Tide (one level). The hero's fire skills, landing in time, boil it back down one
//    level (once a move): his job against the shell while she breaks it.
// ITS FIGHT:
//  - 100-50%: its old moves, Call the Tide every few turns (always at Low, never at High).
//  - THE HIT THAT TAKES IT BELOW 50% KNOCKS IT OVER (2026-12-26, the user: "even just hitting it below 50% can do it"; its own move used to
//    tip it over). It reels where it stands, and as that attack ends it goes over onto its back (sbFall, no turn spent): its plates are under
//    it (open) until its next turn, a full round away, which is Right Itself. The turn after that: THE SEA GOES OUT. The water runs out past
//    the party (one beat each). Phase 2 (dry): Low tide, held; Strength x1.3 (bot fights: x1.15 left it easier than the old fight); no Plate up, no Call the Tide.
//  - At 25%, its first turn there: DEEPWAKE, its ultimate. The sea comes back as a wall of water (one beat each) and it
//    rides the wave in onto one of them. Every plate is whole again and the tide is High from then.
//
//   sbCall   Call the Tide   at home: it rears and beats both front claws down into the water three times (the third
//                            the biggest); the swell it raised rolls through the party, one beat each. Tide +1.
//   sbFall   Knocked Over    (free, once) the blow that took it under half threw it up onto its hind legs: a foot skids, it claws for its
//                            balance, hangs at the top of it and crashes onto its shell.
//   sbRight  Right Itself    (from capsized) it rocks, rocks harder, and heaves itself back over; the shell slams
//                            down and cracks the stones. No hit: getting up is its whole turn.
//   sbEbb    The Sea Goes Out  (set piece) it rears high and bellows; the sea drains out of the court past them, one
//                            beat each as it drags at their feet; it comes down on dry stone.
//   sbDeep   Deepwake        (ultimate) plates flared, it bellows at the sky; far off the sea stands up and comes in
//                            over the court through each of them; it rides the wave in and comes down on one of them
//                            with the whole shell. One beat each, then 1 huge hit.
// Whole-party moves: one beat for each of them standing, nearest first, 0.5 s apart.

const SB2_FIRE = new Set(['risingEmber', 'heartfire', 'cinderWheel', 'lastEmber']);          // the hero's fire skills
const sb2Each = (at, keys, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.45, body: true, sb2Each: true, sfx: 'sbWave', wind: -0.1, keys }, o);
// a row move's beats: one for each of the party standing (nearest first); the rest are dropped
function sb2Row(F, a) {
  const row = foeRow(F, F.living('hero').filter(q => !q.off), a), each = a.blows.filter(b => b.def.sb2Each);
  // (2026-12-23) a wave goes one way: it reaches whoever stands nearest first. In the order of the dice it washed over Simon, back to Ash and in again
  if (a.move.sbTide || a.move.sbDeep) row.sort((p, q) => Math.abs(p.x - a.actor.x) - Math.abs(q.x - a.actor.x));
  a.blows = a.blows.filter(b => !b.def.sb2Each || each.indexOf(b) < row.length);
  let i = 0; for (const b of a.blows) if (b.def.sb2Each) b.tgt = row[i++];
  // (Deepwake's last blow, the shell, comes down on one of them by the dice)
  const last = a.blows[a.blows.length - 1];
  if (last && !last.def.sb2Each) last.tgt = row.length ? row[Math.floor(F.rng() * row.length)] : a.target;
  a.target = (a.blows[0] || {}).tgt || a.target;          // (2026-12-13) it was the slam's target, so Deepwake's first wave washed over one fighter and hurt another
}

Object.assign(MOVES, {
  sbCall: {
    name: 'Call the Tide', who: 'shellbeast', ranged: true, stay: true, delay: 1.1, plan: sb2Row, sbTide: 1,
    lead: [[0.35, 'ctBrace', 0.35], [0.82, 'ctUp', 0.47, 'out'], [1.0, 'ctTop', 0.18], [1.12, 'ctFall', 0.12, 'in'], [1.2, 'ctHit', 0.08, 'lin'], [1.45, 'ctHitF', 0.25, 'out'],
      [1.74, 'ctUp2', 0.29, 'out'], [1.85, 'ctFall2', 0.11, 'in'], [1.91, 'ctHit2', 0.06, 'lin'], [2.14, 'ctHitF', 0.23, 'out'],
      [2.78, 'ctUp3', 0.64, 'out'], [3.08, 'ctTop3', 0.3], [3.22, 'ctFall3', 0.14, 'in'], [3.3, 'ctHit3', 0.08, 'lin'], [3.62, 'ctHit3F', 0.32, 'out']],
    blows: [0, 1, 2].map(i => sb2Each(4.3 + i * 0.5, [[-0.14, 'ctLift', i ? 0.18 : 0.4, 'out'], [0, 'ctShove', 0.12, 'in'], [0.15, 'ctWatch', 0.15]])),
    tail: [[0.5, 'ctWatch', 0.3], [1.0, 'home', 0.5, 'out']], end: 1.0,
  },
  sbEbb: {
    name: 'The Sea Goes Out', who: 'shellbeast', ranged: true, stay: true, delay: 1.3, banner: true, plan: sb2Row, sbEbb: true,
    lead: [[0.4, 'tbBraceH', 0.4], [1.0, 'tbHeaveH', 0.6, 'out'], [1.6, 'tbTowerH', 0.6], [2.1, 'ebRoar', 0.5, 'out'], [2.4, 'ebRoarL', 0.28], [2.72, 'ebRoarR', 0.3], [3.0, 'ebRoarF', 0.28], [3.4, 'ebWatch', 0.36]],
    blows: [0, 1, 2].map(i => sb2Each(3.9 + i * 0.5, i % 2 ? [[-0.06, 'ebLurch2', 0.27, 'out'], [0, 'ebLurch2', 0.04], [0.16, 'ebCatch2', 0.16, 'in']] : [[-0.06, 'ebLurch', 0.27, 'out'], [0, 'ebLurch', 0.04], [0.16, 'ebCatch', 0.16, 'in']], { str: 0.4, sfx: 'sbDrain' })),
    // (its fall is sbFall's now: it holds there over the bare court, and drops back onto its front feet)
    tail: [[0.46, 'ebWatch', 0.3, 'out'], [0.62, 'ebDrop', 0.16, 'in'], [0.78, 'ebDropF', 0.16, 'out'], [1.2, 'cpWatch', 0.42], [1.65, 'home', 0.45, 'out']], end: 1.65,
  },
  // Knocked Over: what the hit that takes it below half does to it. The beats are SB2_FALL's
  sbFall: {
    name: 'Knocked Over', who: 'shellbeast', ranged: true, stay: true, sbFall: true,
    lead: [[0.22, 'fkReel', 0.22, 'out'], [0.5, 'ebSkid', 0.22, 'out'], [0.84, 'ebClaw', 0.34], [1.18, 'cpHang', 0.34, 'out'], [1.44, 'cpTip', 0.26, 'in'], [1.6, 'cpOver', 0.16, 'lin'], [1.68, 'cpLand', 0.08, 'lin'],
      [1.86, 'cpBounce', 0.18, 'out'], [2.04, 'cpSettle', 0.18, 'in'], [2.45, 'capsized', 0.41, 'out']],
    blows: [], tail: [], end: 2.5,
  },
  sbRight: {
    name: 'Right Itself', who: 'shellbeast', ranged: true, stay: true, fromStance: true, delay: 0.8,
    // (2026-12-16, the user: "i just don't think right itself should hit the player": getting up costs it the turn and
    // hurts no one; the slam, the crack and the dust stay)
    // (2026-12-26: it rocked in place and was turned back over. Now each swing of its legs carries it further, its spines tear out of the paving on
    // the third, tail and neck shove it up onto its side, it hangs there, and comes down on its feet; then it bellows. The beats are SB2_RISE's)
    lead: [[0.3, 'cpDraw', 0.3, 'out'], [0.62, 'cpRock1', 0.32], [0.96, 'cpRock2', 0.34], [1.3, 'cpRock1b', 0.34], [1.64, 'cpRock2b', 0.34], [2.02, 'cpHeave', 0.38, 'out'], [2.28, 'cpBal', 0.26], [2.48, 'cpUp', 0.2, 'in'], [2.6, 'cpSlam', 0.12, 'lin'],
      [2.74, 'cpSlamF', 0.14, 'out'], [3.0, 'cpGather', 0.26], [3.2, 'cpBellow', 0.2, 'out'], [3.62, 'cpBellowF', 0.42], [3.95, 'cpWatch', 0.33], [4.35, 'home', 0.4, 'out']],
    blows: [], tail: [], end: 4.35,
  },
  sbDeep2: {
    name: 'Deepwake', who: 'shellbeast', reach: 122, ult: true, delay: 1.3, banner: true, plan: sb2Row, sbDeep: true,
    lead: [[0.4, 'Uroar1', 0.4], [1.1, 'Uroar', 0.7, 'out'], [1.9, 'UroarF', 0.8], [2.6, 'Uroar', 0.6], [3.12, 'dwGather', 0.46], [3.6, 'dwWatch', 0.46, 'out']],
    blows: [0, 1, 2].map(i => sb2Each(4.6 + i * 0.55, [[-0.12, 'dwLift', i ? 0.24 : 0.4, 'out'], [0, 'dwDrop', 0.11, 'in'], [0.17, 'dwDropF', 0.16, 'out']], { wt: 8, str: 0.7, sfx: 'sbWave' })).concat([
      { at: 7.2, input: 'guard', wt: 24, str: 2.0, wind: -0.6, sfx: 'sbLeap', body: true, slam: true, sbRide: true, goes: true,
        keys: [[-1.0, 'poSink', 0.3, 'out'], [-0.7, 'poCoil', 0.3, 'out'], [-0.4, 'poLeap', 0.3, 'in'], [-0.12, 'poFly', 0.28, 'lin'], [0, 'poHit', 0.12, 'in'], [0.32, 'poHitF', 0.32, 'out']] },
    ]),
    tail: [[0.6, 'recover', 0.5], [1.4, 'turnAway', 0.8], [2.5, 'walkHome', 1.1], [3.3, 'homeTurn', 0.8, 'out']], end: 3.35,
  },
});
// (v0.89.1, plan 43) the body kept moving in two of its older moves (their times, hits and tells are js/shellbeast-moves.js's):
// Tidebreak lay flat for a second and a half while the brine came down, and Brine Shot stood with its head up as long
{
  const tb = MOVES.sbTideFall, bs = MOVES.sbBrine, sn = MOVES.sbSnap;
  // (rising, it totters on its hind legs, back and then forward, before it has its balance)
  if (MOVES.sbTideUp) MOVES.sbTideUp.lead = MOVES.sbTideUp.lead.filter(k => k[1] !== 'tbHoldH').concat([[1.7, 'tbReel', 0.3, 'out'], [1.98, 'tbReel2', 0.28], [2.3, 'tbHoldH', 0.32, 'out']]);
  if (sn) sn.blows[0].keys = [[-0.8, 'snEye', 0.15], [-0.48, 'snBack1', 0.32, 'out'], [-0.16, 'snBack1b', 0.32], [0, 'snap1', 0.13, 'in'], [0.12, 'snRe1', 0.12, 'out']];
  if (tb) {
    tb.lead = tb.lead.filter(k => k[1] !== 'tbF').concat([[1.93, 'tbBounce', 0.13, 'out'], [2.14, 'tbSlump', 0.21, 'in']]);
    tb.blows.forEach((b, i) => { b.keys = (i ? [] : [[-0.3, 'tbF', 0.25]]).concat(i % 2 ? [[-0.08, 'tbGasp2', 0.2, 'out'], [0.12, 'tbSlump2', 0.2, 'in']] : [[-0.08, 'tbGasp', 0.2, 'out'], [0.12, 'tbSlump', 0.2, 'in']]); b.keys.splice(-1, 0, [0, i % 2 ? 'tbGasp2' : 'tbGasp', 0.06]); b.keys[b.keys.length - 1][2] = 0.12; });
  }
  if (bs) bs.blows[0].keys = [[-2.7, 'bsDraw', 0.5, 'out'], [-2.42, 'bsGulp', 0.26], [-2.08, 'bsDraw', 0.34, 'out'], [-1.82, 'bsGulp2', 0.24], [-1.46, 'bsHold', 0.36, 'out'], [-1.22, 'bsGulp2', 0.22], [-0.86, 'bsHold2', 0.36, 'out'], [-0.62, 'bsSqueeze', 0.24], [-0.42, 'bsThrow', 0.12, 'in'], [-0.24, 'bsKick', 0.17, 'out'], [0, 'bsAfter', 0.24], [0.4, 'bsAfter2', 0.4, 'out']];
}

// when each thing happens as it goes over and as it gets up, from the start of each: the keys above, the effects and the camera
const SB2_FALL = { skid: 0.38, hang: 1.18, hit: 1.68, hit2: 2.04, end: 2.5 };
const SB2_RISE = { fling: [0.5, 1.16], tear: 1.2, tail: 1.72, slam: 2.6, roar: 3.12, end: 4.35 };

// ---------------------------------------------------------------- the engine: the tide, the fall at half health, the phases
const SB2_HALF = 0.5, SB2_DOWN = 1.3;          // it goes over below this share of its health; how long until its next turn then, in turns of its own (what The Sea Goes Out left it)
const sb2On = u => !!(u && u.kind === 'shellbeast' && KITS.shellbeast && KITS.shellbeast.tide);
const sb2Beast = F => F.units.find(q => sb2On(q) && !q.down);
const sb2Falls = q => sb2On(q) && !q.down && !q.off && (q.mem.phase || 1) === 1 && !q.mem.fell && q.hp <= q.hpMax * SB2_HALF;          // (once a fight)
function sb2SetTide(F, u, n, why) {
  n = clamp(isNaN(n) ? 1 : n, 0, 2);
  if (u.mem.tide === n) return;
  u.mem.tide = n;
  fightEmit(F, 'sbTide', { unit: u, tide: n, why });
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const foe = a.actor.side === 'hero' ? a.target : null, pl0 = foe && sb2On(foe) ? foe.plates : null;
    const r = fr0(F, a, b), u = a.actor;
    // Low tide: dry plates crack; a Sunder that broke one breaks one more
    if (pl0 != null && foe.plates < pl0 && foe.plates > 0 && foe.mem.tide === 0) { foe.plates--; fightPlates(foe); fightEmit(F, 'sbDry', { unit: foe }); }
    // the hero's fire, landing in time on it, boils the tide down a level (once a move)
    if (foe && sb2On(foe) && !foe.down && u.kind === 'hero' && SB2_FIRE.has(a.id) && (b.grade === 'clean' || b.grade === 'good' || b.input === 'auto') && !a.sb2Boiled && foe.mem.tide > 0 && !foe.mem.held) {
      a.sb2Boiled = true; sb2SetTide(F, foe, foe.mem.tide - 1, 'boil');
    }
    // its own moves, on their last blow
    if (sb2On(u) && a.blows[a.blows.length - 1] === b) {
      if (a.move.sbTide) sb2SetTide(F, u, (u.mem.tide == null ? 1 : u.mem.tide) + a.move.sbTide, 'call');
      if (a.move.sbEbb) {
        sb2SetTide(F, u, 0, 'ebb'); u.mem.held = true; u.mem.phase = 2;
        u.st.str = Math.round(u.st.str * KITS.shellbeast.str2);
      }
      if (a.move.sbDeep) {
        u.mem.held = false; u.mem.phase = 3; sb2SetTide(F, u, 2, 'deep');
        if (u.plates < u.platesMax) { u.plates = u.platesMax; fightPlates(u); fightEmit(F, 'plated', { unit: u }); }
      }
    }
    // the blow of theirs that takes it below half: it is thrown up onto its hind legs and totters there until the attack is over
    if (foe && sb2Falls(foe) && !foe.mem.reel && !F.script && !F.drill) { foe.mem.reel = true; if (!foe.broken) foe.stance = 'fkTotter'; fightEmit(F, 'sbReel', { unit: foe, from: u }); }
    // (a break while it lies on its back doesn't stand it up: it still has to right itself)
    if (sb2On(u) || (foe && sb2On(foe))) { const s = sb2On(u) ? u : foe; if (s.mem.capsized && !s.stance && !s.down) s.stance = 'capsized'; }
    return r;
  };
  // and then it goes over, before anyone else has a turn, whatever took it there (a blow, a counter, a burn). Not a turn of its own: that comes a full round later
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const u = !F.over && !F.script && !F.drill && F.units.find(sb2Falls), H = u ? F.living('hero') : [];
    if (!H.length) return nt0.apply(this, arguments);
    u.mem.fell = u.mem.capsized = true; u.next = Math.max(u.next, F.now + 100 / u.spd * SB2_DOWN, ...H.filter(h => !h.off).map(h => h.next + 0.001));          // (and never before each of them has had a turn at its belly: a slow move could cost them all of it)
    F.turn = u; fightStart(F, u, 'sbFall', H[0]); if (F.act) F.act.free = F.act.hasted = true;
    u.stance = 'capsized'; u.open = true; fightPlates(u); fightEmit(F, 'open', { unit: u });
  };
}

// ---------------------------------------------------------------- its mind
const SB2_P1 = ['sbShear', 'sbPounce', 'sbSnap', 'sbWheel', 'sbBrine', 'sbWheelR', 'sbSpin', 'sbPound'];
const SB2_P2 = ['sbSpin', 'sbPound', 'sbShear', 'sbPounce', 'sbWheelR', 'sbSnap', 'sbWheel'];
function sb2Ai(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, done = id => { m.prev = id; return id; };
  if (m.tide == null) m.tide = 1;
  if (!m.phase) m.phase = 1;
  // High tide: the sea washes over the shell and a broken plate grows back
  if (m.tide === 2 && u.plates < u.platesMax && !u.down) { u.plates++; fightPlates(u); fightEmit(F, 'sbRegrow', { unit: u }); }
  if (m.capsized || u.stance === 'capsized') return done('sbRight');
  if (u.stance === 'tbHoldH') return done('sbTideFall');
  if (m.phase === 1 && (m.fell || k <= SB2_HALF)) return done('sbEbb');
  if (m.phase === 2 && k <= 0.25) return done('sbDeep2');
  const low = m.tide === 0;
  m.call = (m.call || 0) + 1;
  if (!m.held) {
    if (low && m.prev !== 'sbCall') { m.call = 0; return done('sbCall'); }
    if (m.tide < 2 && m.call >= 4 && m.prev !== 'sbCall') { m.call = 0; return done('sbCall'); }
  }
  if (!low && u.platesMax - u.plates >= 2 && m.prev !== 'sbPlate') return done('sbPlate');
  if (m.prev === 'sbPlate' && !m.plPounce) { m.plPounce = true; return done('sbPounce'); }
  if (m.phase === 1 && !m.pound1 && u.platesMax - u.plates === 1) { m.pound1 = true; return done('sbPound'); }
  if (m.phase >= 2 && m.prev !== 'sbTideFall') { m.tb = (m.tb == null ? 2 : m.tb) - 1; if (m.tb <= 0) { m.tb = 4; return done('sbTideUp'); } }
  const L = m.phase === 1 ? SB2_P1 : SB2_P2;
  let id = aiMix(F, u, L);
  if (id === m.prev) id = L[(L.indexOf(id) + 1) % L.length];
  return done(id);
}

const SB2_OLD = KITS.shellbeast;
KITS.shellbeastOld = SB2_OLD;
KITS.shellbeast = Object.assign({}, SB2_OLD, { tide: true, str2: 1.3,
  moves: ['sbShear', 'sbSnap', 'sbWheel', 'sbWheelR', 'sbBrine', 'sbSpin', 'sbPlate', 'sbTideUp', 'sbTideFall', 'sbPounce', 'sbPound', 'sbCall', 'sbEbb', 'sbRight', 'sbDeep2', 'sbFall'], ai: sb2Ai,
  actEnd: (F, u, a) => { if (a.id === 'sbRight') u.mem.capsized = false; } });          // (Right Itself has no blow now, so it stands up here)
// (in the game its new look must have loaded too: if js/foes/sb2-fx.js didn't, the old fight is used)
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (!(typeof ART !== 'undefined' && ART.shellbeast && ART.shellbeast.sb2)) KITS.shellbeast = SB2_OLD; });

// test fights: the act's party (hero and mage); phase 2 (stranded) and 3 (after Deepwake) to start in, for filming
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), B = def.sbPhase && F.units.find(q => sb2On(q));
    for (const q of F.units) if (sb2On(q)) { q.mem.tide = 1; q.mem.phase = 1; }          // (the fight opens at Mid tide)
    if (B) {
      B.mem.phase = def.sbPhase; B.mem.tide = [1, 1, 0, 2][def.sbPhase]; B.mem.held = def.sbPhase === 2;
      B.hp = Math.round(B.hpMax * (def.sbPhase === 2 ? 0.45 : 0.22)); if (def.sbPhase === 2) B.st.str = Math.round(B.st.str * KITS.shellbeast.str2);
    }
    if (B && def.sbHp) B.hp = Math.round(B.hpMax * def.sbHp);
    if (B && def.sbFell) B.mem.fell = true;
    if (def.sbTide != null) for (const q of F.units) if (sb2On(q)) q.mem.tide = def.sbTide;
    if (def.sbCapsized) for (const q of F.units) if (sb2On(q)) { q.mem.capsized = true; q.stance = 'capsized'; q.open = true; fightPlates(q); }
    return F;
  };
}
FIGHTS.sb2 = FIGHTS.shellDuo;
FIGHTS.sb2low = Object.assign({}, FIGHTS.shellDuo, { sbTide: 0 });
FIGHTS.sb2high = Object.assign({}, FIGHTS.shellDuo, { sbTide: 2 });
FIGHTS.sb2p2 = Object.assign({}, FIGHTS.shellDuo, { sbPhase: 2 });
FIGHTS.sb2cap = Object.assign({}, FIGHTS.shellDuo, { sbPhase: 2, sbCapsized: true });
FIGHTS.sb2ebb = Object.assign({}, FIGHTS.shellDuo, { sbPhase: 1, sbHp: 0.45, sbFell: true });          // (it has been over and is up again: The Sea Goes Out)
FIGHTS.sb2fall = Object.assign({}, FIGHTS.shellDuo, { sbPhase: 1, sbHp: 0.53 });          // (the first good hits knock it over)
FIGHTS.sb2deep = Object.assign({}, FIGHTS.shellDuo, { sbPhase: 2, sbHp: 0.24 });
FIGHTS.sb2p3 = Object.assign({}, FIGHTS.shellDuo, { sbPhase: 3 });

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks sb2Auto)
// Fire from the hero is worth more the higher the tide stands while plates are broken (it stops them growing back and
// lets her Sunder break more); on its back, every blow is worth more.
function sb2Auto(F, u, id, m, t) {
  if (!t || !sb2On(t) || m.ally) return 0;
  let v = 0;
  if (u.kind === 'hero' && SB2_FIRE.has(id) && t.mem.tide > 0 && !t.mem.held) v += 160 + (t.platesMax - t.plates) * 90 + (t.mem.tide === 2 ? 140 : 0);
  if (t.mem.capsized && (m.blows || []).some(b => b.str || b.mag)) v += 220;
  return v;
}

// ---------------------------------------------------------------- its statuses, as icons (main.js unitStatuses asks sb2Statuses)
function sb2Statuses(F, u, add) {
  if (!sb2On(u) || u.down) return;
  add(['tideLow', 'tideMid', 'tideHigh'][u.mem.tide == null ? 1 : u.mem.tide]);
  if (u.mem.capsized) add('capsized');
}
if (typeof GLOSSARY !== 'undefined') {
  const add = e => { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; };
  add({ id: 'tideHigh', name: 'High tide', icon: 'tideHigh', short: 'A broken plate grows back each turn. Some of {hero}\'s fire skills lower the tide.',
    full: 'The sea covers the court. At the start of each of its turns, one broken plate grows back. Rising Ember, Heartfire, Cinder Wheel and Last Ember, landing in time, lower the tide one step.' });
  add({ id: 'tideMid', name: 'Mid tide', icon: 'tideMid', short: 'It can call the sea higher. Some of {hero}\'s fire skills lower the tide.',
    full: 'The sea covers half the court. It can call the tide higher, and then its broken plates grow back. Rising Ember, Heartfire, Cinder Wheel and Last Ember, landing in time, lower the tide one step.' });
  add({ id: 'tideLow', name: 'Low tide', icon: 'tideLow', short: 'Dry plates: each Sunder breaks 1 more. Cannot grow plates back.',
    full: 'The sea is out and its shell is dry. Each Sunder that breaks a plate breaks one more, and it cannot grow plates back. It will try to call the sea in again.' });
  add({ id: 'capsized', name: 'On its back', icon: 'capsized', short: 'No plates until it gets up on its next turn.',
    full: 'The hit that took it below half HP knocked it over. Its plates are under it, so every hit lands on its belly, until it gets back up on its next turn.' });
}
// (main.js may load before or after this file: the game loads it after, the filming pages before)
function sb2Icons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.tideHigh) return;
  Object.assign(STATUS_ART, {
    tideHigh: { pal: { a: '#f0fffa', b: '#3ec4a2', c: '#0d4d42' }, rows: ['..aab..', '.abbbb.', 'abb..bb', 'b..aab.', '.aabbbb', 'abbbbcc', 'ccccccc'] },
    tideMid:  { pal: { a: '#f0fffa', b: '#3ec4a2', c: '#0d4d42' }, rows: ['.......', '.......', '..aab..', '.abbbb.', 'abb..ab', 'bbbbbbc', 'ccccccc'] },
    tideLow:  { pal: { a: '#e8dcb8', b: '#a8946a', c: '#5a4a32', w: '#3ec4a2' }, rows: ['.......', '.......', '.......', '.......', '...ww..', 'abbbbbc', 'bcbcbcc'] },
    capsized: { pal: { a: '#8a9a90', b: '#3a4a44', c: '#1a2420', d: '#c8b88a' }, rows: ['d.d.d.d', '.d.d.d.', '.aaaab.', 'abbbbbc', 'abbbbbc', '.bbbcc.', '.......'] },
  });
}
sb2Icons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', sb2Icons);
