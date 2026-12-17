'use strict';
// (plan 62, step 9: docs/plan/62-the-wait-and-the-finish.md) the area 2 beasts, put through the seven checks with the tools
// in js/anim62-foes.js (F62) and js/anim62-foes-c.js (F62c): the Storm Kite, the Thunder Ram, the Ember Whelp, the Thing on
// the Roof, the Coal Toad, the Strider, the Cairn, the Drake, the Ash Mother, the Hoard Keeper, the Hush Owl and the Cloud
// Eel. Area 1's beasts are in js/anim62-beasts-a.js. Behind ANIM62; ?kit=61 shows plan 61.
// Hit times, windows, counts, damage, targets and the moves' plans never change: only poses, and when keys that are not hits
// set off. Moves with a plan (they write their keys as they start) are left as they are. Write-up: docs/anim-pass/plan62-beasts-b.md.
//
// Beasts: the head, horn, claw or tail is the tip and the haunches are the hips; after the last blow the body goes on past
// the target and the haunches sink. The fliers (the Kite, the Cloud Eel) never plant: after the blow they overshoot, drift
// under where they hang, and settle up into it. js/anim63.js (plan 63) pushes the wind-ups bigger after this file.
if (typeof ANIM62 !== 'undefined' && ANIM62 && typeof F62c !== 'undefined') (() => {
  const { pose, edit, key, add, swap } = F62;
  const { rel, carry, bottom, coil, glide, look, own, ANG, HIPS } = F62c;
  // what each art strikes with (carry and coil turn these the short way) and its hips' channel (+1: a bigger value is lower)
  Object.assign(ANG, { kite: ['lean', 'fin', 'cup', 'tailA', 'tailC'] });
  Object.assign(HIPS, { kite: ['hov', -1] });

  // ================================================================ the Storm Kite (a flier: it never plants)
  if (ART.kite && MOVES.ktGlide) {
    const K = 'kite';
    // Wind Glide: the dive held 0.08 s before the swoop set off; now it runs into the swoop. Home again it wheels round
    // low, under the height it hangs at, and rises into its place (it came back down from above)
    rel('ktGlide', 0.16); bottom('ktGlide', K, 2, 1.18);
    // Tail Lash: the backhand's cock 0.08 s, its crack 0.10 (it was 0.10 and 0.08); after the scorpion crack it drifts out
    // under its height and rises back up
    rel('ktLash', 0.1, [1.64]); bottom('ktLash', K, 3);
    // Lightning Drop: the second, smaller bolt is thrown in 0.11 s (0.07); after it falls out of the sky to just under its
    // place before it rises into it
    rel('ktBolt', 0.11, [2.86]); bottom('ktBolt', K, 3);
  }

  // ================================================================ the Thunder Ram (the horns lead, the haunches sink)
  if (ART.ram && MOVES.trButt) {
    const R = 'ram';
    // Head Butt: the butt went in in 0.07 s off the top of the rear; now 0.10
    rel('trButt', 0.1);
    // Horn Hooks: the hooks waited 0.04-0.06 s after each coil or follow-through before swinging; now each carries straight
    // on into the next swing; the first swing takes 0.13 s (it squares up to him first), the rest 0.10
    rel('trHooks', 0.13, [0.8]); rel('trHooks', 0.1, [1.06, 1.58, 1.82]);
    // Storm Stamp: after the big stamp it stood up at once; now its haunches sink lower under it first
    look('trStamp', R, 'trStampBigF', 'trStampBigF62b', { crouch: 7, lean: 2, neck: -4, head: -4 }, null, 2.14);
    // Point Blank: the gallop stopped 0.11 s short of him and then rammed in 0.05; now the gallop runs into the ram, 0.16 s
    rel('rmPoint', 0.16);
  }

  // ================================================================ the Ember Whelp (the claws, the jaws or the tail lead)
  if (ART.whelp && MOVES.ewClaw) {
    const W = 'whelp';
    // Scramble: the third rake, off the top of the heave, came down in 0.08 s; now 0.11
    rel('ewClaw', 0.11, [1.86]);
    // Ember Breath (careful: pushing it harder made it worse in plan 63): the head reached the top of the draw 0.06 s
    // before it poured, and the gout burst out 0.06 s after the pour. Now it draws up for longer, and the pour and the gout
    // are one throw of the head (0.16 s). After the last gout it sinks on its haunches before it stands
    edit('ewBreath', 1.24, K => key(key(key(K, -0.3, 'ewBrHigh', -0.16, 0.44), -0.12, 'ewBrPour', -0.08, 0.08), 0, 'ewBr1', null, 0.08));
    look('ewBreath', W, 'ewBr3F', 'ewBr3F62b', { crouch: 3, lean: 2 }, null, 2.04);
    // Ember Fall: pressed down after the slam, it held 0.05 s and burst up in 0.05; now the burst takes 0.12 s
    rel('ewFall', 0.12, [2.74]);
  }

  // ================================================================ the Thing on the Roof (hangs like a weight on a rope)
  // Its blows come at the bottom of a swing: the swing back is the wait, and now the throw out of it is 0.10-0.16 s, not
  // 0.20-0.43 (it drifted into its blows). Its low point is its pelvis hanging lower (py: smaller is lower).
  if (ART.roof && MOVES.rfRake) {
    const F = 'roof';
    Object.assign(ANG, { roof: ['sw', 'sa', 'bend', 'ha', 'px', 'py', 'nhx', 'nhy', 'fhx', 'fhy'] });
    Object.assign(HIPS, { roof: ['py', -1] });
    // Hanging Rake: each swing back runs on longer and the claws come through in 0.16 s; after the big two-handed rake,
    // swinging back through the bottom, it hangs lower before it climbs back
    rel('rfRake', 0.16); bottom('rfRake', F, 5, 0.85);
    // Snatch: the swoop that grabs takes 0.16 s (0.26). (The second blow is them hitting the floor: left)
    rel('rfSnatch', 0.16, [1.12]);
    // Long Sweep: the arm swings back for longer and comes through in 0.16 s (0.40); swinging back through the bottom it
    // hangs lower
    rel('rfSweep', 0.16, [1.4]); bottom('rfSweep', F, 5, 1.15);
    // Shriek: the drop into the first and the third scream 0.16 s (0.35, 0.20); the chest keeps swelling until then
    rel('rfShriek', 0.16, [1.3, 2.0]);
    // Roof Fall: climbing the tail it stopped dead on each hand hold for 0.16 s while the rocks fell; now it climbs on
    // hand over hand without stopping
    edit('rfFall', 3.35, K => key(K, 0, 'fFClimb1', null, 0.35)); edit('rfFall', 3.7, K => key(K, 0, 'fFClimb2', null, 0.35));
    // Thrash: each rake and the lunge waited 0.04-0.06 s and then snapped in 0.06-0.10 s; now 0.11 s straight from the
    // coil; after the lunge with its jaws its body carries on forward
    rel('rfThrash', 0.11, [1.0, 1.22, 2.1]);
    look('rfThrash', F, 'th3F', 'th3F62c', { px: 8, bend: -4, ha: -6 }, null, 2.1);
    // Frenzy: no strike waits after the last (gaps of up to 0.12 s); the first arm 0.14 s (0.22), the quick ones 0.10
    // (0.04-0.08), the bite 0.12
    rel('rfFrenzy', 0.14, [1.02]); rel('rfFrenzy', 0.1, [1.24, 1.56, 1.76]); rel('rfFrenzy', 0.12, [2.26]);
    // Climb Back: the kick off him takes 0.12 s (0.08)
    rel('rfVault', 0.12);
    // Spit: after the gob it hangs lower before it settles (it is Venom Rain's first gob on purpose, so it keeps that throw)
    bottom('rfLob', F, 6);
  }

  // ================================================================ the Hush Owl (the wings and the long legs strike)
  if (ART.hushowl && MOVES.hoCloak) {
    // Cloak: the wings hung wide 0.05 s and then clapped shut in 0.10; now they open on until the clap, 0.14 s
    rel('hoCloak', 0.14);
    // Long Step: the leg came out and the foot went onto his chest as two snaps (0.12, 0.05); now one push of 0.17 s. The
    // stamp from the shoulder takes 0.11 s (0.08)
    edit('hoStep', 1.5, K => key(K, 0, 'lsFoot', null, null, 'lin')); rel('hoStep', 0.11, [2.05]);
    // Full Stop: it hangs over them with its wings folding for longer, then falls on them in 0.18 s (0.22)
    rel('hoStop', 0.18);
  }

  // ================================================================ the Coal Toad (heavy and squat: sq is how flat it sits)
  if (ART.coaltoad && MOVES.toadExpress) {
    // Express: the friend hits, not the toad, so the spit stays on its time. But the toad stopped dead as the friend landed;
    // now its kick back runs on a little and it settles flat before it peers after its friend
    pose('coaltoad', 'tdKick62b', 'tdKick', { sq: 0.22, bx: -25, pit: -4, hd: -11 });
    edit('toadExpress', 1.55, K => add(K, 0.14, 'tdKick62b', 0.14, 'out'));
    // and as its friend trots home it sinks down pleased with itself, then sits up (it went straight back up to its rest)
    pose('coaltoad', 'tdPeer62b', 'tdPeer', { sq: 0.2, pit: 3, hd: -1, lid: 0.4, lidB: 0.4 });
    edit('toadExpress', 'tail', K => add(K, 0.84, 'tdPeer62b', 0.24));
  }

  // ================================================================ the Strider (a big, frightened animal)
  if (ART.strider && MOVES.strdRoll) {
    // Ash Roll: each roll over took a quarter of a second. Now it rolls over in 0.16 s, so each wave comes off a heave
    rel('strdRoll', 0.16, [1.95, 2.5]);
  }

  // ================================================================ the Drake (heavy: the jaws lead, the haunches sink)
  if (ART.drake && MOVES.dkHoop) {
    const D = 'drake';
    Object.assign(ANG, { drake: ['lean', 'neck', 'head', 'hyaw', 'bx'] });
    Object.assign(HIPS, { drake: ['crouch', 1] });
    // Through the Hoop: the drop out of the leap onto him took 0.06 s; now 0.12. After it lands it sinks deeper on its
    // haunches before it backs off (it rose at once)
    rel('dkHoop', 0.12); look('dkHoop', D, 'hpLandF', 'hpLandF62b', { crouch: 6, lean: 2 }, null, 2.3);
    // Thrash: the chain hung back 0.12 s before the first swing; now the wind-up runs on into it. After the third swing it
    // sinks under its own weight before it stands
    rel('dkThrash', 0.16, [1.3]); look('dkThrash', D, 'thHitCF', 'thHitCF62b', { crouch: 6, lean: 2 }, null, 2.1);
    // Fire Breath (left as it is but for this: pushing it made it worse in plan 63): as the fire runs out it sinks on its
    // haunches in the smoke, then rises
    look('dkBreath', D, 'fbSmoke', 'fbSmoke62b', { crouch: 3, lean: 1 }, null, 'tail');
  }

  // ================================================================ the Ash Mother (her moves with a plan are left as they are)
  if (ART.ashmother && MOVES.amEyes) {
    // The Eyes: between the two burns her gaze sagged and then snapped back on in 0.20 s; now it sags for longer and comes
    // back on in 0.14
    rel('amEyes', 0.14, [1.8]);
  }

  // ================================================================ the Hoard Keeper (heavy: by is how low the body sits)
  if (ART.hoard && MOVES.hkGrasp) {
    Object.assign(HIPS, { hoard: ['by', 1] });
    // Crown: the crown held up high 0.06 s before it came down; now it keeps rising until it comes down in 0.14 s
    rel('hkCrown', 0.14);
    // Grasp: after the grab the body settles low under its own weight before it walks back
    bottom('hkGrasp', 'hoard', 6);
  }

  // ================================================================ the Cloud Eel (a flier: it never plants)
  if (ART.cloudeel && MOVES.ceLash) {
    // Lash: the head hung back 0.06 s before the first lash; now the draw runs into it (0.14 s). After the second lash it
    // drifts down through its coils under where it floats, and rises back into its place
    rel('ceLash', 0.14, [1.0]);
    pose('cloudeel', 'ceWh262b_ceLash', 'ceWh2', { dp: 14, hy: 12, ha: 10 });
    { const m = own('ceLash'); if (m && m.tail && m.tail.length === 1) { m.tail.unshift([0.35, 'ceWh262b_ceLash', 0.35, 'out']); m.tail[1][2] = 0.4; } }
  }
})();
