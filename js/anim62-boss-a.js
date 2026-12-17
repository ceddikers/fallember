'use strict';
// (plan 62, step 8: docs/plan/62-the-wait-and-the-finish.md) the area bosses: the Shell Beast, the Frozen Bearer, the Nest Mother, the Black Sun and the Master, put through the seven checks
// with the tools in js/anim62-foes.js (F62) and js/anim62-foes-c.js (F62c). Behind ANIM62; ?kit=61 shows plan 61.
// Hit times, windows, counts, damage, targets and the moves' plans never change: only poses, and when keys that are not hits set off.
// Write-up: docs/anim-pass/plan62-boss-a.md (each change, and every move left as it is with the reason).
//
// Bosses are heavy: a long wait into a release of 0.12-0.16 s, and after the last blow they catch their own weight (a long
// sink, a slow rise). The Shell Beast and the Nest Mother are beasts (the beak and the talons lead, the haunches sink); the
// Bearer is a swordsman; the Black Sun a serpent (his chest is what sinks). The Master is left as he is: his rule is
// stillness on purpose, small swings, and the weight in the ground (the crater and the aftershocks), not in him.
// Moves that run on their own clock (ownClock) or whose body is posed by their own effects code are not touched.
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  const { pose, edit, key, add, swap } = F62;
  const { rel, carry, bottom, coil, glide, look, own, ANG, HIPS } = F62c;
  // what each art strikes with (turned the short way by carry and coil), and its hips' channel (raising it lowers them)
  Object.assign(ANG, { shellbeast: ['head', 'neck', 'bx', 'lean', 'rear'], nestMother: ['px', 'py', 'paw', 'neck', 'look'], blackSun: ['a', 'b', 'c', 'look', 'x', 'nS', 'nE', 'fS', 'fE'] });
  Object.assign(HIPS, { shellbeast: ['crouch', 1], bearerGC: ['crouch', 1], nestMother: ['crouch', 1], blackSun: ['y', 1] });
  // ---- sink: bottom() for these bodies, whose hips are not one channel (the Bearer floats up under the ice, the Nest
  // Mother hovers, the Shell Beast's haunches rise as it pitches forward, the Black Sun's chest is set by his bends). The
  // key after the last hit (or the tail key at `which`) becomes a pose whose hips are dh lower than both on the hit and at
  // the end, made by moving the art's own channel; it sinks into it in `sink` s
  const HIPY = {
    shellbeast: [p => -sbRig(p).body(-36, 0, 22)[2], 'crouch'],
    bearerGC: [p => fbJoints(p).hip.y * FB.S * (p.gs || 1), 'crouch'],
    nestMother: [p => nmJ3(p).hip.y * NM.S, 'crouch', 1.4],
    blackSun: [p => blkAt(p, J => J.heart).y, 'y'],
  };
  function sink(id, art, dh = 3, which, sinkT) {
    const m = own(id); if (!m || !m.tail || !m.tail.length) return F62.warn(id, 'tail');
    const A = ART[art], P = A.poses, full = n => Object.assign({}, P[A.rest || 'idle'], P[n]), [H, ch, max] = HIPY[art];
    const L = F62c.flat(m), z = Math.max(...m.blows.map(b => b.at)), hitK = L.find(e => e.hit && F62.near(e.abs, z));
    const endK = m.tail[m.tail.length - 1], k = which == null ? m.tail[0] : m.tail.find(q => F62.near(q[0], which));
    if (!hitK || !k || !P[k[1]]) return F62.warn(id, 'sink keys');
    const target = Math.max(H(full(hitK.k[1])), H(full(endK[1]))) + dh, q = full(k[1]), h0 = H(q);
    const name = k[1] + '62b_' + id;
    if (!P[name]) {
      const d = {};
      if (h0 < target) { q[ch] += 1; const sl = H(q) - h0; if (Math.abs(sl) > 1e-3) d[ch] = (target - h0) / sl; }
      if (max != null && d[ch] != null && full(k[1])[ch] + d[ch] > max) {          // (her crouch goes so far; then she comes down out of the air)
        d[ch] = Math.max(0, max - full(k[1])[ch]);
        const r = full(k[1]); r[ch] += d[ch]; const h1 = H(r), hv = r.hov || 0;
        if (hv > 0 && h1 < target) { r.hov = hv - 1; const sl = H(r) - h1; if (sl > 1e-3) d.hov = -Math.min(hv, (target - h1) / sl); }
      }
      pose(art, name, k[1], d);
    }
    const i = m.tail.indexOf(k), prevT = i ? m.tail[i - 1][0] : Math.max(0, ...m.blows.filter(b => F62.near(b.at, z)).flatMap(b => (b.keys || []).map(q => q[0])));
    k[1] = name;
    if (sinkT || (k[2] || 0) < 0.12) { k[2] = +Math.min(sinkT || 0.3, Math.max(0.1, k[0] - prevT)).toFixed(4); k[3] = 'out'; }
  }
  // a move whose way home is one key: a key put in at t (the pose the last blow ended on), so bottom() has a low point to
  // make; the way home then sets off from it
  const tailKey = (id, t, from, inT) => { const m = own(id); if (!m || !m.tail) return; m.tail.unshift([t, from, inT, 'out']); m.tail.sort((a, b) => a[0] - b[0]); const nx = m.tail[m.tail.indexOf(m.tail.find(k => k[0] === t)) + 1]; if (nx && nx[0] - nx[2] < t) nx[2] = +(nx[0] - t).toFixed(4); };

  // ================================================================ the Shell Beast (heavy beast: the beak leads, the haunches sink)
  if (ART.shellbeast && MOVES.sbShear) {
    const S = 'shellbeast';
    // Shear and Snapjaw: the head was coiled back and then thrown in 0.20-0.24 s; now the coil runs on longer and the bite
    // goes in in 0.14-0.16 s
    rel('sbShear', 0.16); rel('sbSnap', 0.14);
    // Tail wheel: the spin's last push 0.16 s (was 0.24); it sinks onto its haunches after the wheel, then walks home
    rel('sbWheel', 0.16); sink('sbWheel', S, 4);
    // Tail wheel (back): it held its coil still for 0.3 s; now it keeps sinking into the coil the whole wait
    look('sbWheelR', S, 'wrHold', 'wrHold62w', { crouch: 3, lean: 1, tsw: 6, hyaw: 4 });
    // Pounce: the landing takes 0.10 s, not 0.08 (the flight runs into it)
    rel('sbPounce', 0.1, [0.86]);
    // Shell Pound: the first and third rearing-up blows come down in 0.14 s (they took 0.20 and 0.24)
    rel('sbPound', 0.14, [2.45, 4.1]);
    // ... and after the smash it presses its chest on down before it rears up again
    look('sbPound', S, 'pdSmashF', 'pdSmashF62b', { crouch: 3, head: -3 }, null, 4.38);
    // Deepwake: after riding the wave down onto them it sinks into the shell before it gets up
    sink('sbDeep2', S, 3);
    // Brine shot: after the shot it sinks on lower over its front feet before it goes home (it rose straight away)
    look('sbBrine', S, 'bsAfter2', 'bsAfter262b', { crouch: 6, lean: 2, head: -4 }, null, 3.6);
    // Call the Tide: after the swell has gone through them it sinks onto its haunches, then rises home
    sink('sbCall', S, 3);
  }

  // ================================================================ the Frozen Bearer (the giant, then the man under the ice)
  if (ART.bearerGC && MOVES.fgFall) {
    const B = 'bearerGC';
    // Glacier Fall: the tower tipped and fell in 0.26 s from a held tip; now it leans out over its toes longer and falls in 0.18
    rel('fgFall', 0.18);
    // Mere Breaker: after the last wave he sinks into the stamp before he stands (he stood up at once)
    tailKey('fgBreak', 0.3, 'bkPushF', 0.15); sink('fgBreak', B, 3, 0.3, 0.2);
    // Frost Crown and Coffin: a lower settle after the last icicle / the breath
    sink('fgCrown', B, 3); sink('fgCoffin', B, 3);
    // The Mere Gives Way: kneeling under the falling ice, he looked up and held still 0.5 s; now he turns his face up
    // slowly the whole time the slabs come, and braces; a deep sink after the last slab
    pose(B, 'gvLook62u', 'gvLook', { head: -14, crouch: -5, lean: -8, gy: -2 });
    edit('fgGive', 5.2, K => { swap(K, 'gvLook', 'gvLook62u'); const k = K.find(q => F62.near(q[0], -0.12)); if (k) { k[1] = 'gvLook'; k[2] = 0.63; k.length = 3; } return K; });
    sink('fgGive', B, 2);
    // Silt Lunge: flying flat, he held the swim 0.22 s and thrust in 0.08; now the glide runs on and the thrust takes 0.12
    rel('fgLunge', 0.12);
    // Dead Calm: out of the water he coils and cuts in 0.12 s (it was 0.05 after a still gap); a sink after the second cut
    rel('fgCalm', 0.12); sink('fgCalm', B, 3);
    // Anchor: falling head first he straightens into the point the whole way down (he held the dive pose), lands in 0.14
    rel('fgAnchor', 0.14);
    // The Ember Wakes: a sink after the last blast of steam
    sink('fgWake', B, 3);
    // Steam Cut: the cut and the backhand take 0.12 s, set off as the coil ends; he settles low before he turns for home
    rel('fgSteam', 0.12); sink('fgSteam', B, 3);
    // Thaw: the three crossing cuts take 0.12 s each (0.05 from a still run), and each carries on past them
    rel('fgThaw', 0.12, [8.4, 8.9, 9.4]);
    pose(B, 'thCut062c', 'thCut0', { sw: -40, gx: 2, gy: 2, tw: 10, lean: 2 }); pose(B, 'thCut162c', 'thCut1', { sw: -30, gx: 2, gy: 3, tw: -8, lean: 2 });
    edit('fgThaw', 8.4, K => add(K, 0.1, 'thCut062c', 0.1, 'out')); edit('fgThaw', 8.9, K => add(K, 0.1, 'thCut162c', 0.1, 'out'));
    // Boiling Point: twisting the sword in the floor he leans his weight onto it (he held still); a sink after the last boil
    look('fgBoil', B, 'gvTwist2', 'gvTwist262w', { crouch: 2.5, lean: 4 }, null, 'lead');
    edit('fgBoil', 'lead', K => key(key(K, 1.9, 'gvKneel', 1.8, 0.35), 2.25, 'gvTwist1', null, 0.45));          // (the twist sets off as he lands on his knee: he knelt and waited 0.3 s)
    sink('fgBoil', B, 3);
    // The Last Form: each of the four cuts 0.12 s (was 0.06 after a held coil); he sinks as the cuts go up behind him
    rel('fgForm', 0.12, [2.2, 3.0, 3.8, 4.2]); sink('fgForm', B, 3);
  }

  // ================================================================ the Nest Mother (beast: the talons lead, the haunches sink)
  if (ART.nestMother && MOVES.hnPounce) {
    const N = 'nestMother';
    // Pounce: the talons rake on past the hit; the beak strike takes 0.11 s (0.08); a low crouch before she springs away
    carry('hnPounce', N, 1.0, 0.8, 0.12); rel('hnPounce', 0.11, [1.42]); sink('hnPounce', N, 3);
    // Wing Smash: she settles lower after the sweep
    sink('hnWing', N, 3);
    // Storm Breath: the snap of the head into the breath 0.16 s (0.20); she sinks as the breath ends
    rel('hnBreath', 0.16); tailKey('hnBreath', 0.25, 'nbRake3', 0.2); sink('hnBreath', N, 3, 0.25, 0.25);
    // Carry Off: the throw takes 0.15 s (0.20)
    rel('hnCarry', 0.15, [2.0]);
    // Strafing Run: she drifts on the glide longer and turns into the breath in 0.16 s (it took 0.4)
    rel('hnStrafe', 0.16, [1.3]); rel('hnStrafe2', 0.16, [1.3]);
    // Eye of the Storm: each rake is gathered over the whole bank (she held the bank still) and goes in in 0.14 s; the
    // stoop's landing flares and slams in 0.12 s (it was 0.02)
    pose(N, 'nfBank62w', 'nfBank', { neck: -0.3, look: -10, lean: 14, wing: -22, fold: 0.2 });
    for (const at of [2.5, 3.5, 4.3]) edit('hnFunnel', at, K => { const k = K.find(q => F62.near(q[0], -0.3)); if (k) k[1] = 'nfBank62w'; return K; });
    rel('hnFunnel', 0.14, [2.5, 3.5, 4.3]); glide('hnFunnel', 0.2);
    edit('hnFunnel', 5.5, K => K.filter(k => k[0] < -0.3).concat([[-0.12, 'nfFlare', 0.12, 'out'], [0, 'nfHit', 0.12, 'in']]));
    sink('hnFunnel', N, 2);
    // Reckoning: the drop, the flare and the strike in one 0.14 s run (it snapped down in 0.02)
    edit('hnReck', 2.2, K => K.filter(k => k[0] < -0.2).concat([[-0.14, 'nrDrop', 0.16, 'in'], [-0.06, 'nrFlare', 0.08, 'in'], [0, 'nrHit', 0.06, 'lin']]));
    carry('hnReck', N, 2.2, 0.5, 0.12);          // (step 11) the talons carry on into the one she lands on
    sink('hnReck', N, 3);
    // The Storm Comes Down: each yank takes 0.10 s (0.08) and carries on down
    rel('hnStorm', 0.1);
    look('hnStorm', N, 'nsrUp', 'nsrUp62r', { hov: -14, lean: 12, wing: -24, look: 12 }, null, 'lead');          // (she keeps climbing until the first yank: she hung still at the top)
    for (const at of MOVES.hnStorm.blows.map(b => b.at)) carry('hnStorm', N, at, 0.4, 0.1);
  }

  // ================================================================ the Black Sun (a serpent: the mouth leads, the chest sinks)
  if (ART.blackSun && MOVES.blkFangs) {
    const K = 'blackSun';
    // Black Fangs: the rearing fall onto them takes 0.15 s (0.20)
    rel('blkFangs', 0.15, [3.55]);
    // Cinder Breath: each pulse 0.10 s (0.08); he sinks as the breath runs out
    rel('blkBreath', 0.1); sink('blkBreath', K, 4);
    // Dead Men's Swords: while the four swords climb he coils back further (he held still 0.8 s), drops them in 0.15 s,
    // and sinks under them
    coil('blkSwords', K, 0.3, 0); rel('blkSwords', 0.15, [4.95]); sink('blkSwords', K, 4);
    // Devour: he leans in the whole wait before the first mouthful (he held 0.4 s); a sink after the last
    glide('blkDevour', 0.2, [1.68]); sink('blkDevour', K, 4);
    // Playing Dead: the strike up off the floor takes 0.12 s (0.04)
    rel('blkAnswer', 0.12); sink('blkAnswer', K, 4);
    // Molten Heart: between the two pairs of beats his chest swells (he held still 0.7 s), and he sinks after the last
    pose(K, 'blkHtSw62', 'blkHt', { a: -6, b: -4, c: -4, look: -4, nS: -6 }, { heat: 1.9 });
    edit('blkHeart', 2.0, Q => add(Q, -0.14, 'blkHtSw62', 0.76));
    edit('blkHeart', 3.3, Q => add(Q, -0.14, 'blkHtSw62', 0.68));
    rel('blkHeart', 0.14, [2.36, 3.66]);          // (the second beat of each pair set off as the chest comes back from the first: no 0.1 s stop)
    sink('blkHeart', K, 4);
    // Ember Clash: a sink after the last push
    sink('blkClash', K, 4);
  }
})();
