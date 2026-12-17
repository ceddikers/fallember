'use strict';
// (plan 62, step 9: docs/plan/62-the-wait-and-the-finish.md) the beasts of area 1, put through the seven checks: the
// golem, the Tusker, the Duskwing, the White Stag, the Hunter (the mother of the Duskwings), the Shellback, the Rockjaw,
// the Fogfang, the Mire Stalker, the Lantern Moth, the Mine Crawler, and the Ash Jackal and the Cinder Beetle that meet
// you first there. Area 2's beasts are in js/anim62-beasts-b.js. Tools: js/anim62-foes.js (F62) and js/anim62-foes-c.js
// (F62c). Behind ANIM62; ?kit=61 shows plan 61. Hit times, windows, counts, damage, targets and the moves' plans never
// change: only poses, and when keys that are not hits set off (the guard in js/anim62-foes.js throws if a hit moves).
// Write-up: docs/anim-pass/plan62-beasts-a.md (each change, and every move left as it is with the reason).
//
// Beasts: the head, the horn, the claw or the tail leads, and the haunches are the hips. The body follows through past
// them and the haunches sink after. The fliers (the Duskwing, the Hunter, the Moth) squeeze smaller and drift back in the
// wait, overshoot, drift and settle: nothing plants, so their low point after the last blow is a sag in the air. Common
// foes are many and their moves short, so this is the clear faults only. js/anim63.js runs after this file and pushes the
// wind-ups bigger and the low point lower on its own.
// New poses are named after the pose and the move (gather62f_frenzy), so two moves never share one.
if (typeof ANIM62 !== 'undefined' && ANIM62 && typeof F62c !== 'undefined') (() => {
  const { pose, edit, key, add, swap } = F62;
  const { rel, carry, bottom, coil, glide, look, own, ANG, HIPS } = F62c;
  // what each art strikes with (carried on by carry, drawn back by coil), and its hips' channel (+1: a bigger value is lower)
  Object.assign(ANG, {
    golemGC: ['aN', 'bN', 'aF', 'bF', 'lean'],
    tuskerGC: ['head', 'lean', 'bx'],
  });
  Object.assign(HIPS, { golemGC: ['crouch', 1], tuskerGC: ['crouch', 1] });

  // ================================================================ the golem (heavy)
  // One-two and the hammer: the second punch set off 0.05 s after the cock arrived, and took 0.20 s; now the cock runs
  // on into it and the punch takes 0.14
  rel('barrage', 0.14, [2.24]);

  // ================================================================ the Tusker (the tusks lead)
  // Charge: the last stretch into the ram was 0.03 s; now the run reaches it 0.12 s before and drives in
  rel('charge', 0.12);
  // Frenzy opened exactly as Gore does. Now its first hook scoops up from lower and nearer the floor, and the head is
  // pulled back down after it, ready for the next, instead of tossed high; the second hook sets off as the gather ends
  look('frenzy', 'tuskerGC', 'gather', 'gather62f_frenzy', { head: -16, crouch: 2, bx: -3, lean: 4 }, null, 1.26);
  look('frenzy', 'tuskerGC', 'drive', 'drive62f_frenzy', { head: -14, lean: 4, bx: -2 }, null, 1.26);
  look('frenzy', 'tuskerGC', 'hookF', 'hookF62f_frenzy', { head: -30, lean: 6, rear: -0.2, kick: -0.4, crouch: 2 }, null, 1.26);
  rel('frenzy', 0.15, [1.9]);
  // Tusk Rip: both rips 0.12 s (they were 0.08), the second set off as the pull back ends
  rel('tkRip', 0.12);

  // ================================================================ the fliers' low point
  // sag: a flier can't sink onto its haunches; after its last blow it drops on past the strike instead (its momentum),
  // then beats back up. The pose straight after the last hit (in that blow, or the tail key at `which`) becomes one whose
  // body hangs dh lower on the screen than both on the hit and at the end (where its wings' beat leaves it), made by
  // lowering its height channel. HY: the body's height on the screen (bigger is lower) and the channel (bigger is higher)
  const flatY = (s, yaw, tilt) => -s.x * Math.sin((yaw || 0) * D2R) * tilt + s.y;
  const HY = {
    duskwingGC: [p => { const J = ART.duskwingGC.joints3(p); return flatY(J.T(J.B(0, 0)), p.yaw, DUSK5.tilt); }, 'hov'],
    hunterGC: [p => { const J = huJoints(p); return flatY(J.T(J.B(0, 0)), p.yaw, HU.tilt); }, 'hov'],
    moth: [p => { const J = lmJoints(p); return flatY(J.T(J.B(0, 0)), p.yaw, LM.tilt); }, 'hov'],
  };
  function sag(id, art, dh = 4, which) {
    const m = own(id); if (!m) return F62.warn('move', id);
    const A = ART[art], P = A.poses, full = n => Object.assign({}, P[A.rest || 'idle'], P[n]), [H, ch] = HY[art];
    const z = Math.max(...m.blows.map(b => b.at)), lb = m.blows.filter(b => F62.near(b.at, z) && b.keys && b.keys.length).pop();
    const hitK = lb && lb.keys.find(k => Math.abs(k[0]) < 1e-9), endK = m.tail && m.tail[m.tail.length - 1];
    if (!hitK || !endK) return F62.warn(id, 'sag keys');
    const k = which == null ? (lb.keys.find(q => q[0] > 1e-9) || m.tail[0]) : m.tail.find(q => F62.near(q[0], which));
    if (!k || !P[k[1]]) return F62.warn(id, 'sag key');
    const name = k[1] + '62s_' + id, target = Math.max(H(full(hitK[1])), H(full(endK[1]))) + dh, q = full(k[1]), h0 = H(q);
    if (!P[name]) {
      // (found by stepping the channel down until the body is that low: the drawings round their heights)
      const d = {};
      if (h0 < target) { let v = 0; for (let i = 0; i < 80 && H(Object.assign({}, q, { [ch]: q[ch] + v })) < target; i++) v -= 0.5; d[ch] = v; }
      pose(art, name, k[1], d);
    }
    k[1] = name;
  }

  // ================================================================ the Duskwing (flier: the striking foot leads, or the beak)
  const D = 'duskwingGC';
  Object.assign(ANG, { duskwingGC: ['lean', 'wing', 'neck', 'bx', 'talon', 'tailA'] });
  // Rake opened exactly as Flurry does. Flurry's first rake now drops from higher and further back, and after it the
  // feet are pulled back in for the second rake instead of hanging out
  look('flurry', D, 'rakeTop', 'rakeTop62f_flurry', { hov: 8, bx: -5, lean: -6, wing: 10 }, null, 1.16);
  look('flurry', D, 'rake1F', 'rake1F62f_flurry', { bx: -7, hov: 5, lean: -10, wing: 30, talon: -0.15 }, null, 1.16);
  // Dive: the plunge reaches the grab 0.12 s before it (it was 0.07) and the talons close as it lands
  rel('dive', 0.12);
  // Gale: after each of the first two beats the wings went still until the next set off; now each beat carries on past
  // its gust, and the last stroke is 0.14 s (it eased in over 0.3)
  carry('dwGale', D, 2.3, 0.5, 0.12); rel('dwGale', 0.14, [2.62]); carry('dwGale', D, 2.62, 0.5, 0.1); rel('dwGale', 0.14, [3.42]);
  // after the last blow each one drops on past the strike, then beats back up and away
  for (const id of ['rake', 'flurry', 'dive', 'dwSnap', 'dwGale', 'dwBlade']) sag(id, D, 5);

  // ================================================================ the Hunter (a heavy flier: the striking foot leads)
  const U = 'hunterGC';
  // Out of the Storm and Skyfall: the stoop out of the sky reaches the slam 0.12 s before it (it was 0.08)
  rel('huEnter', 0.12); rel('huSky', 0.12);
  // Talon Rake: the first foot's follow-through is 0.02 s shorter, so the second foot's rake takes 0.10 s (0.08)
  edit('huRake', 1.3, K => key(K, 0.14, 'huRk1F', 0.12, 0.12));
  rel('huRake', 0.1, [1.56]);
  // Wing Buffet: after the downstroke the wings stopped dead while the gust rolled through the row (0.04 s moves); now
  // they carry on down and through over the three gusts, and she lets go of the stroke as the last one lands
  edit('huBuffet', 1.6, K => key(K, 0.12, 'huBfDownF', 0.1, 0.1));
  edit('huBuffet', 1.8, K => key(K, 0, 'huBfDownF2', null, 0.1));
  edit('huBuffet', 2.0, K => key(K, 0, 'huBfHold', null, 0.18));
  edit('huBuffet', 'tail', K => key(K, 0.5, 'huBfSettle', null, 0.5));
  // Snatch: she hung still over them, then dropped; now she drifts on down over them the whole hang (a tell: a slow
  // drift, not a stop) and the drop takes 0.12 s
  rel('huSnatch', 0.12);
  // Storm Call: in the pause before the second call she keeps rearing up instead of holding still; the third call 0.10 s
  rel('huStorm', 0.12, [1.44]); rel('huStorm', 0.1, [1.8]);
  // after the last blow she drops on past it, heavy (in Snatch, under their weight), then climbs back
  for (const id of ['huEnter', 'huRake', 'huLash', 'huBuffet', 'huSnatch', 'huLet', 'huStorm', 'huSky', 'huFeint']) sag(id, U, 5);

  // ================================================================ the White Stag (heavy: the antlers lead)
  // (Antler Sweep, Frost Breath, Ghost Tracks and the Hollow Herd write their keys as they start: left as they are)
  const G = 'stagGC';
  Object.assign(ANG, { stagGC: ['neck', 'head', 'lean', 'bx'] });
  HIPS.stagGC = ['crouch', 1];
  // Rut Charge: the run reaches the hook 0.12 s before it (0.08); after the fling it sinks onto its haunches
  rel('sg2Rut', 0.12); bottom('sg2Rut', G, 3);
  // Hindkick: the hips gather the whole time it looks back (they arrived and held 0.2 s), the plant runs into the kick,
  // and the kick takes 0.12 s (0.06 after a still 0.1); it comes down low onto its hind legs after
  rel('sg2Kick', 0.12); glide('sg2Kick', 0.2); bottom('sg2Kick', G, 3);
  // Mist Walk: out of the mist it held its lunge and its hook ready 0.2 s; now it leans on into each until it goes
  // (the pop out of the mist itself stays a pop)
  rel('sgMist', 0.12, [1.85, 2.9]);

  // ================================================================ the Shellback (the beak and the claws lead)
  Object.assign(ANG, { shellback: ['bx', 'lean', 'head', 'rear', 'neck', 'nfx', 'ffx'] });
  HIPS.shellback = ['crouch', 1];
  // Claw Flurry: each rake 0.10 s (they were 0.06-0.07), the first two set off as the claw comes up
  rel('shClaw', 0.1);
  // Shell Slam: the slam takes 0.14 s (it eased down over 0.2 from a still hitch); it pitches on forward past the hit
  // and squats lower before it pulls itself up
  rel('shSlam', 0.14); carry('shSlam', 'shellback', 2.4, 0.2, 0.12); bottom('shSlam', 'shellback', 1.5);
  // Shell Spin: the second bite set off 0.04 s after the grind arrived; now as it arrives (0.14 s). The kick into the
  // last bite takes 0.10 s (0.06)
  edit('shSpin', 2.16, K => key(K, 0, 'ssBite2', null, 0.14)); rel('shSpin', 0.1, [2.48]);

  // ================================================================ the Rockjaw (the plated head leads)
  Object.assign(ANG, { rockjaw: ['bx', 'lean', 'head', 'rear', 'neck', 'nfx', 'ffx'] });
  HIPS.rockjaw = ['crouch', 1];
  // Head Butt: the second and third butts 0.12 and 0.10 s (0.06 and 0.08)
  rel('rjButt', 0.12, [1.7]); rel('rjButt', 0.1, [1.94]);
  // Grit Spray: each fling 0.10 s (0.06), set off as the paw comes back
  rel('rjGrit', 0.1);
  // Burrow: out of the floor in 0.12 s (it burst up in 0.04, and that from a stop): the rise under them starts sooner
  edit('rjBurrow', 2.76, K => key(K, -0.12, 'bur0', -0.16, null)); rel('rjBurrow', 0.12);
  // Lunge Bite: the bite and the wrench 0.12 s each (0.08)
  rel('rjLunge', 0.12);
  // Hammerhead: the head comes down off the top in 0.12 s, then the smash 0.12 s (it whipped down in 0.07)
  rel('rjHammer', 0.12);

  // ================================================================ the Fogfang (quick: the jaws lead)
  // (Pack Relay's second and third hits are its packmates' bites: it is running up the field then, and is left so)
  const F = 'fogfang';
  Object.assign(ANG, { fogfang: ['bx', 'lean', 'neck', 'head'] });
  HIPS.fogfang = ['crouch', 1];
  // Pack Relay (both ways), Lunge, Howl: the leap or the dart reaches the bite 0.12 s before it (0.06-0.08)
  rel('ffRelay', 0.12, [2.7]); rel('ffRelay1', 0.12); rel('ffLunge', 0.12); rel('ffHowl', 0.12);
  // Snap: each snap 0.10 s (0.06), set off as the head comes back; the first now comes down from a head held higher
  // (it was Pack Relay's bite over again)
  look('ffSnap', F, 'snapCock', 'snapCock62u_ffSnap', { neck: 8, head: 14, bx: -2, lean: -3 }, null, 0.95);
  rel('ffSnap', 0.1);
  // Fog Fangs opened with Pack Relay's bite. Its first bite from behind now comes up from low under him, and each bite
  // out of the mist leans on in until it goes (it held 0.2 s)
  look('ffFade', F, 'fBite0B', 'fBite0B62u_ffFade', { crouch: 4, bx: -3, neck: -10, head: 10, lean: 3 }, null, 1.6);
  rel('ffFade', 0.12, [1.6, 2.25]); rel('ffFade', 0.1, [2.62]);

  // ================================================================ the Mire Stalker (quick: the beak leads, or the kicking foot)
  const M = 'stalker';
  Object.assign(ANG, { stalker: ['lean', 'neck', 'head', 'bx', 'wo', 'wu', 'ws'] });
  HIPS.stalker = ['crouch', 1];
  // Talon Kicks: the second kick 0.10 s (0.09)
  rel('msKicks', 0.1, [1.84]);
  // Frost Gust: each downstroke ended 0.2 s before its gust landed and the wings eased in over those 0.2 s; now the
  // stroke runs on later, the last part takes 0.14 s, and the wings carry on down past the gust. It squats after
  // (and the neck throws the head on out after the gust, the body leaning in behind it)
  rel('msGust', 0.14); carry('msGust', M, 1.42, 0.35, 0.12); carry('msGust', M, 2.1, 0.35, 0.12);
  look('msGust', M, 'gsBeatF62c_msGust', 'gsBeatF62t_msGust', { bx: 3, lean: 4, neck: 0.3, head: -4 }, null, 1.42);
  look('msGust', M, 'gsBeat2F62c_msGust', 'gsBeat2F62t_msGust', { bx: 3, lean: 4, neck: 0.3, head: -4 }, null, 2.1);
  bottom('msGust', M, 3);
  // Spear Lunge: the leap reaches the strike 0.12 s before it (0.07)
  rel('msLunge', 0.12);

  // ================================================================ the Lantern Moth (flier: the head leads, or the lantern bead)
  const L = 'moth';
  Object.assign(ANG, { moth: ['lean', 'bx', 'wing', 'sweep', 'curl'] });
  // Wing Buffet: the second and fourth blows 0.10 s each (0.06, from a still 0.06)
  rel('lmBuffet', 0.1, [1.42, 2.32]);
  // over: the hit pose carried on by d (an overshoot past the strike), reached dt after the hit in that blow's keys
  const over = (id, art, at, d, dt = 0.06) => {
    const m = own(id), b = m && m.blows.find(q => F62.near(q.at, at) && q.keys); if (!b) return F62.warn(id, 'over', at);
    const h = b.keys.find(k => Math.abs(k[0]) < 1e-9), name = h[1] + '62o_' + id;
    if (!ART[art].poses[name]) pose(art, name, h[1], d);
    add(b.keys, dt, name, dt, 'out');
  };
  // Sleep Dust: each beat ended long before its dust landed and the wings then rose over 0.3 s; now the downstroke
  // runs on, the lift into the dust takes 0.14 s, and it carries on up and drifts back after it
  rel('lmDust', 0.14);
  for (const t of [1.9, 2.8, 3.5]) carry('lmDust', L, t, 0.5, 0.12);
  look('lmDust', L, 'dsUp262c_lmDust', 'dsUp262d_lmDust', { hov: 3, bx: -2 }, null, 1.9);
  look('lmDust', L, 'dsUp62c_lmDust', 'dsUp62d_lmDust', { hov: 3, bx: -2 }, null, 2.8);
  // Lantern Drop: the fall reaches the hit 0.12 s before it (0.08)
  rel('lmDrop', 0.12);
  // Dart: the dive into the first dart takes 0.14 s (it eased in over 0.26), and it dips on a little past him before it
  // pulls up (it bounced straight off); the second sets off as the first ends
  rel('lmDart', 0.14); over('lmDart', L, 0.72, { hov: -4, bx: 3, lean: 4 }, 0.06);
  // after the last blow it drops on past it, then beats back up
  for (const id of ['lmBuffet', 'lmDust', 'lmDrop', 'lmDart']) sag(id, L, 4);

  // ================================================================ the Mine Crawler (the fangs lead, or the ore club)
  // (its body lies along the floor: its low point is its head and neck coming down, hy)
  const C = 'crawler';
  Object.assign(ANG, { crawler: ['hx', 'hy', 'na', 'head', 'bx', 'swing', 'whip', 'wl'] });
  HIPS.crawler = ['hy', -1];
  // Ore Whip: the club rose on through the hold at the top until it came down (0.14 s, it was 0.20); the first crack
  // sets off as the cock ends, and the club runs on a little past it before it bounces up (it bounced straight off)
  rel('mcWhip', 0.14, [1.86, 2.96]); carry('mcWhip', C, 1.86, 0.25, 0.05);
  // Fang Flurry: each bite 0.10 s (0.06-0.08), set off as the head comes back; the second and fourth bites go on in a
  // little before the head pulls back (it sprang straight back off them)
  rel('mcFlurry', 0.1); carry('mcFlurry', C, 1.43, 0.3, 0.04); carry('mcFlurry', C, 2.31, 0.3, 0.04);
  // Venom Spit: after the spit its head comes down low before it lifts back to stand
  look('mcSpit', C, 'spFollow', 'spFollow62b_mcSpit', { hy: -6, head: -4 }, null, 1.5);
  // Coil and Lash: the first and last lashes 0.14 s (0.20 and 0.22): the coil goes on longer
  rel('mcLash', 0.14, [1.86, 3.06]);
  // Rush Bite: the bite and the wrench 0.10 s from where the rear ends; the head stays down after the wrench
  rel('mcRush', 0.1); bottom('mcRush', C, 4);

  // ================================================================ the Ash Jackal
  // (Cinder Trail, Coal Kick, Ash Devil and Fire Wheel run on their own clock: left as they are; Ash Double passes)

  // ================================================================ the Cinder Beetle (heavy: the horn leads; its hips are its hind hips, lift)
  const B = 'beetle';
  Object.assign(ANG, { beetle: ['pitch', 'horn', 'fwd', 'lift'] });
  HIPS.beetle = ['lift', -1];
  // Bellows: after the second pour it sags right down, emptied, before it rises
  bottom('cbBellows', B, 2);
  // Slag Ball: it settles lower as it turns back from watching the ball
  bottom('cbSlag', B, 3);
  // Brand Toss: between the heat pulses the horn rose back a little and held; now it keeps sinking and drawing back
  // through each hold, down to the scoop
  look('cbBrand', B, 'btHeat2H', 'btHeat2H62w_cbBrand', { horn: -7, pitch: -3, lift: -1, fwd: -2 }, null, 'lead');
  look('cbBrand', B, 'btHeat1H', 'btHeat1H62w_cbBrand', { horn: -6, pitch: -2, lift: -0.5, fwd: -1 }, null, 'lead');
  // Steam Whistle: it reared and held still 0.3 s before the first puff; now it keeps rearing up as the pressure
  // builds and the puff goes in 0.10 s from where it gets to. It comes down low after the last
  look('cbWhistle', B, 'swOpenH', 'swOpenH62w_cbWhistle', { pitch: 5, lift: 2, horn: 4, fwd: -2 }, null, 1.3);
  rel('cbWhistle', 0.1, [1.3]); bottom('cbWhistle', B, 3);
  // Blowout: heaved up, it held still 0.5 s before the first slam; now it keeps heaving higher until it slams. Each
  // slam and vent 0.14 s (the vents eased out over 0.22). It sags right down after, spent
  edit('cbBlowout', 'lead', K => add(K, 1.6, 'boHeave62w_cbBlowout', 0.5));
  pose(B, 'boHeave62w_cbBlowout', 'boHeave', { lift: 3, pitch: 4, horn: 4, swell: 0.2 });
  rel('cbBlowout', 0.14); bottom('cbBlowout', B, 2);
})();
