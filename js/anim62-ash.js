'use strict';
// (plan 62, docs/plan/62-the-wait-and-the-finish.md) Ash (step 3): the poses of each move put through the seven checks.
// Everything here is behind ANIM62 (js/fx.js); ?kit=61 shows the game as plan 61 left it. Hit times, press windows, hit
// counts, damage, costs and targets are never changed: only the poses, and when a key that is not a hit sets off.
// Measured with tools/motion62-run.js (docs/anim-pass/motion-62.csv); judged in tools/compare.html, frame by frame.
//
// Heartfire is the bar, and Three Cuts, Heartfire, Gravebreaker and Last Ember / Twin Embers are left as they are. For
// the rest of his moves the study's lessons come down to three changes:
//  - the wait fills its time. A gather that arrived early and then held still (0.03 to 0.11 s of nothing before the
//    release) now sets off as the pose before it arrives and ends exactly where the release begins, as Heartfire's coil
//    does (check 1 and 2);
//  - the release into each hit takes Ash's own 0.10 to 0.17 s (it was 0.045 to 0.085 on some), and still lands when it did
//    (check 2). Blazing Rush's two passes stay quick: they are blinks through the enemy, the point of the move;
//  - every ending has a bottom: after the last hit he touches down, sinks lower than he was on the hit (the lead foot where
//    it is, the back heel up, the point carried on), rises a little, then goes home, all in the time the move had (check 5).
if (typeof ANIM62 !== 'undefined' && ANIM62 && typeof GCH !== 'undefined') (() => {
  const P = GCH.poses, H = HERO_POSES;
  // ---- the poses: a low pose made from another (hips down dh, knees deeper, the back heel up, the point carried on by
  // df forward and du up, the blade tipped by pitch); the lead foot stays on its mark
  const sink = (name, from, o = {}) => {
    const q = Object.assign({}, P[from]), dh = o.dh == null ? 3 : o.dh;
    q.sth -= dh; q.crouch = clamp(q.crouch + 2 * dh, 0, 26); q.sRu = (q.sRu || 0) + (o.heel == null ? 2 : o.heel);
    if (o.df) { q.hRf += o.df; q.hLf += o.df; }
    if (o.du) { q.hRu += o.du; q.hLu += o.du; }
    if (o.lean) q.leanF += o.lean;
    if (o.pitch) q.bPitch += o.pitch;
    P[name] = q; H[name] = H[from];
  };
  // a new pose drawn the way his own are (js/hero-gc.js ashPose: [toward, hip height, lean], [lead foot, rear foot, lifts],
  // [sword hand forward, side, up], [blade yaw, pitch], twist), using the old drawing's name for the old art
  const ash = (name, from, ...marks) => { P[name] = gcFlat(ashPose(...marks), { adv: 1, air: 0, bk: 0, dz: 0 }); H[name] = H[from]; };
  // Quick Slash: the point went in forward and down and then flew straight back up over his shoulder (a bounce, 45
  // units back the way it came). Now it carries on down past the enemy, the chest and both hands after it
  ash('qsF62', 'qsF', [10, 6, 12], [17, -4, 0, 4], [39, 3, 49], [-0.22, -0.5], -0.86, [-2, -14, 76]);
  sink('qsSink', 'qsF62', { dh: 3, df: 2 });                     // then he sinks through it
  // Searing Brand: the rising second cut went back up over his head behind him; now the point keeps rising in front
  ash('brandHigh62', 'brandHigh', [8, 12, 2], [14, -5, 0, 4], [35, 9, 80], [0.12, 0.9], 0.3);
  sink('cwLand', 'settle', { dh: 5, heel: 1 });                  // Cinder Wheel: down from the rising cut onto bent knees
  sink('brandSink', 'brandHigh62', { dh: 6, du: -10, pitch: -0.6 });          // Searing Brand: the point comes down from high as he sinks
  sink('brFlickS', 'brFlickF', { dh: 5 });                       // Blazing Rush: the flick's weight settles before he stands
  sink('sbTearF62', 'sbTearF', { dh: 3 });                       // Sunbreaker: the tear's weight goes down after it
  sink('sbWatch62', 'sbWatch', { dh: 2 });                       // and he stays low as the wall rolls out
  sink('sbRest62', 'sbRest', { dh: 7, heel: 1 });                // the rest (hips 13) goes below standing (6; home is 9), then home rises out of it
  sink('fnCwE62', 'fnCwE', { dh: 3 });                           // Crescent Reap (Cinder Wheel's finisher) ends lower
  sink('bdLand', 'settle', { dh: 5, heel: 1 });                  // Backdraft: down from the blast's leap
  sink('tossS', 'tossF', { dh: 2, heel: 0, df: 2, du: 3 });      // Item: the hand follows the bottle out, a small give after

  // The study's open question (docs/reference/ash-sword-motion-claude.md): Crossfire's low landing can read nearly flat.
  // With &cfknee=1 (tools/compare.html shows the two side by side) it has a higher chest and a clearer bent knee: the
  // hips a little up, the chest back up from a lean of 12 to 6, the lead foot further out and the back knee low.
  if (/[?&]cfknee=1\b/.test(location.search) && P.cfKnee)
    ash('cfKnee', 'ulSlamF', [7, 6, 6], [17, -7, 0, 4], [29, 4, 72], [-0.08, -0.2], -0.42);

  // ---- the keys, in the move's own time (seconds from its start). setKey moves one key: when it arrives (t), how long
  // it takes to get there (inn), and its ease. A hit's key keeps its time; only how long it takes into it changes.
  const where = (m, pose) => {
    for (const k of m.lead || []) if (k[1] === pose) return { k, base: 0 };
    for (const b of m.blows) for (const k of b.keys || []) if (k[1] === pose) return { k, base: b.at };
    return null;
  };
  const setKey = (id, pose, t, inn, ease) => {
    const m = MOVES[id], w = m && where(m, pose);
    if (!w) { console.warn('anim62-ash: no key', id, pose); return; }
    if (t != null) w.k[0] = +(t - w.base).toFixed(4);
    if (inn != null) w.k[2] = inn;
    if (ease !== undefined) w.k[3] = ease;
  };
  // the keys after the last hit (from it), and the same for the way home after a counter cut it short if asked
  const setTail = (id, T, cut) => { const m = MOVES[id]; if (!m) return; m.tail = T; if (cut) m.cutTail = T; };
  const swap = (id, from, to) => { const m = MOVES[id], w = m && where(m, from); if (w) w.k[1] = to; };

  swap('quickSlash', 'qsF', 'qsF62'); swap('searBrand', 'brandHigh', 'brandHigh62');   // (the two new follow-throughs)

  // Quick Slash (one hit at 0.48): the gather set off from the dash and held 0.055 s before the cut; now it takes the
  // whole of that and the cut 0.13 s. After it he sinks through it before he comes back up.
  setKey('quickSlash', 'qsG', 0.35, 0.11); setKey('quickSlash', 'qsCut', null, 0.13);
  setTail('quickSlash', [[0.21, 'qsSink', 0.1, 'out'], [0.31, 'settle', 0.1], [0.4, 'home', 0.18]]);
  // Rising Ember (0.62, 1.12): both gathers held 0.065 and 0.045 s; now each runs into its stroke
  setKey('risingEmber', 'reLow', 0.48, 0.18); setKey('risingEmber', 'reRise', null, 0.14);
  setKey('risingEmber', 'reApex', 0.95, 0.17); setKey('risingEmber', 'reSlam', null, 0.17);
  // Cinder Wheel (0.62, 1.14): the low gathers held 0.05 and 0.08 s; and he came down from the rising cut straight to
  // standing: now onto bent knees first
  setKey('cinderWheel', 'cwLow', 0.47, 0.17);
  setKey('cinderWheel', 'reLow', 1.0, 0.26); setKey('cinderWheel', 'reRise', null, 0.14);
  setTail('cinderWheel', [[0.3, 'cwLand', 0.14], [0.44, 'settle', 0.12], [0.56, 'home', 0.22]]);
  // Searing Brand (0.56, 0.92): the cross's gathers run into their cuts; it ended point up, high, and went home from there
  setKey('searBrand', 'brandG', 0.43, 0.13); setKey('searBrand', 'brandCut', null, 0.13);
  setKey('searBrand', 'brandLow', 0.8, 0.13); setKey('searBrand', 'brandRise', null, 0.12);
  setTail('searBrand', [[0.24, 'brandSink', 0.13], [0.37, 'settle', 0.12], [0.5, 'home', 0.22]]);
  // Blazing Rush (0.5, 1.16, 1.74): the two blinks through stay quick (0.085 s: they are the move). The flick's wind-up
  // held 0.085 s before it; now it fills the turn, and the flick takes 0.14 s. A settle before he stands.
  setKey('blazingRush', 'brFlickG', 1.6, 0.28); setKey('blazingRush', 'brFlick', null, 0.14);
  setTail('blazingRush', [[0.3, 'brFlickS', 0.1], [0.46, 'brStand', 0.16], [0.78, 'home', 0.4]], true);
  // Phoenix Spiral (0.6, 0.98, 1.34, 1.86, 2.22, 2.98): the circling cuts went in in 0.06 s; now 0.10, the gathers shorter
  // to make the room (they come off the circling pass)
  setKey('phoenixSpiral', 'ps1G', 0.47, 0.17);
  setKey('phoenixSpiral', 'ps2G', 0.88, 0.06); setKey('phoenixSpiral', 'ps2C', null, 0.1);
  setKey('phoenixSpiral', 'ps3G', 1.24, 0.04); setKey('phoenixSpiral', 'ps3C', null, 0.1);
  setKey('phoenixSpiral', 'ps5G', 2.12, 0.04); setKey('phoenixSpiral', 'ps5C', null, 0.1);
  // Sunbreaker (0.66 plant, 1.56 tear): the lift held 0.075 s before the plant; now it rises all the way into it. He sinks
  // while the wall rolls out, then rests
  setKey('sunbreaker', 'sbLift', 0.515, 0.375);
  swap('sunbreaker', 'sbWatch', 'sbWatch62'); swap('sunbreaker', 'sbTearF', 'sbTearF62');
  for (const T of [MOVES.sunbreaker.tail, MOVES.sunbreaker.cutTail]) for (const k of T || []) if (k[1] === 'sbRest') k[1] = 'sbRest62';
  if (typeof HERO_FIN !== 'undefined' && HERO_FIN.cinderWheel) for (const k of HERO_FIN.cinderWheel.def.keys) if (k[1] === 'fnCwE') k[1] = 'fnCwE62';
  // Backdraft (1.08, 1.58): crouched with the fire coming in, he held still for 0.28 s and then wound up; now the whole
  // breath in is the wind-up, and the rising cut's wind-up runs into it. Down onto bent knees after the blast.
  setKey('backdraft', 'ag_backdraft_3G', 0.935, 0.455);
  setKey('backdraft', 'ag_backdraft_4G', 1.435, 0.231);
  setTail('backdraft', [[0.34, 'bdLand', 0.16], [0.5, 'settle', 0.14], [0.7, 'home', 0.3]]);
  // Wildfire Relay (0.58, 1.02, 1.78): the two passes went in in 0.075 s from gathers that held; the leap's apex snapped
  // in on one frame (two keys on the same moment). Now each runs into the next.
  setKey('wildfire', 'ag_wildfire_0G', 0.48, 0.22); setKey('wildfire', 'ag_wildfire_0S', null, 0.1);
  setKey('wildfire', 'ag_wildfire_1G', 0.92, 0.22); setKey('wildfire', 'ag_wildfire_1S', null, 0.1);
  setKey('wildfire', 'ag_wildfire_3G', 1.33, 0.19);
  setKey('wildfire', 'ag_wildfire_3F', 1.5, 0.08); setKey('wildfire', 'ag_wildfire_4G', 1.615, 0.115);
  // Hearthguard (1.0 plunge, 1.52 tear): the leap snapped up in 0.045 s, and both gathers held (0.11, 0.058 s)
  setKey('hearthguard', 'ag_hearthguard_3G', 0.5, 0.18); setKey('hearthguard', 'ag_hearthguard_3S', null, 0.12);
  setKey('hearthguard', 'ag_hearthguard_4G', 0.89, 0.15);
  setKey('hearthguard', 'ag_hearthguard_7G', 1.41, 0.286);
  // Item: the bottle flicked up in 0.06 s from a pose held 0.04 s; now the swing back runs into a 0.10 s flick
  setKey('useItem', 'toss', 0.36, 0.22); setKey('useItem', 'tossF', null, 0.1);
  setTail('useItem', [[0.16, 'tossS', 0.12], [0.3, 'idle', 0.14]]);
  // (Item is everyone's move: anyone whose drawing has the throw gets the small give too, as a lower copy of its follow-through)
  for (const k in ART) {
    const Q = ART[k] && ART[k].poses;
    if (!Q || !Q.tossF || Q.tossS || Q === P) continue;
    Q.tossS = Object.assign({}, Q.tossF);
    if (typeof Q.tossS.drop === 'number') Q.tossS.drop += 2;
  }
})();
