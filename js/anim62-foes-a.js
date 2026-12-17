'use strict';
// (plan 62, step 7: docs/plan/62-the-wait-and-the-finish.md) The rival, the Stranger and the Ash Pilgrim put through the
// seven checks, with the shared tools in js/anim62-foes.js. Everything is behind ANIM62 (js/fx.js); ?kit=61 shows the game
// as plan 61 left it. Hit times, guard windows, hit counts, damage, targets and the moves' plans are never changed: only
// the poses, and when a key that is not a hit sets off. Write-up: docs/anim-pass/plan62-foes-a.md.
//
// The rival is quick: a short sharp gather that runs straight into a 0.10-0.14 s cut (his wind-ups used to arrive early
// and hold 0.1-0.3 s, then the cut went in in 0.045 s); the point goes on past the hit; a decisive low stop after his last
// cut before the tiny rise into his pose. His flash steps (the passes of Lightning Cross, the cuts from every side in
// Starfall Waltz and Heaven's Applause, the ride along Thunder Road) stay snaps: they are blinks.
// The Stranger is calm and quick: his songs and calls lift the lantern over the whole wait and beat down on each note in
// 0.12 s, the lantern swinging on after it; he bends a little after the last one before he stands.
// The Ash Pilgrim is heavy: the great sword's weight carries him down after the last blow (a long sink, a slow rise), and
// a blade that lands in the ground slides on along it.
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  const { pose, edit, eachBlow, key, add, swap, fill } = F62;

  // ================================================================ the rival (ART.rival is ART.rivalGC: one pose table)
  if (ART.rivalGC && MOVES.rvFlash) {
    const R = 'rivalGC', P = ART.rivalGC.poses, rv = (n, from, d, s) => pose(R, n, from, d, s);
    // ---- new poses
    // a low settle after his last cut: lower than any of his cuts land, the front foot where it was
    rv('settleLo62', 'settle', { drop: 3.5, tip: 2, lean: 1 });
    // the falling cut carried on: the hand goes on forward instead of back (fcF pulled it back a pixel)
    rv('fcF62', 'fc', { rHx: 4, rHy: 1, lean: 1.5, drop: 1 }, { wa: 50 });
    rv('ymFA62', 'fcF62', {}, { fire: 1.2 });
    // the heavy overhead carried on, and down into his knees (it is the last cut of Three-Star Cut and Your Move)
    rv('ohF62', 'oh', { rHx: 4, lean: 1, drop: 2.5, lHx: 3 }, { wa: 56 });
    rv('ymFC62', 'ohF62', {}, { fire: 1.5 });
    // the front flip's landing cut carried on
    rv('flCutF62', 'flCut', { rHx: 3, rHy: 1, lean: 1, drop: 1 }, { wa: 60 });
    // down from the sky (Sunfall, Golden Wheel, Starfall Waltz): the blade goes on and he sinks under it
    rv('sfF62', 'sf', { rHx: 3, rHy: 1, lean: 1, drop: 2.5, tip: 2 }, { wa: 70 });
    // Lightning Cross's flick: the blade on down at his side, the knees giving
    rv('xBackLo62', 'xBackF', { drop: 3, lean: 1, tip: 2, rHx: 1, rHy: 2, ff: 2 }, { wa: 76 });
    // Half Moon's plunge: he sinks onto the planted blade
    rv('stF62', 'st', { drop: 2.5, lean: 1, tip: 2, rHy: 1 });
    // Heartstopper: leaning in on the wink; the thrust carried in; drawn back a little; driven in again; and on through, low
    rv('hsLean62', 'hsLean', { lean: 2, drop: 1, lHx: 2, lHy: -1, rHx: -1 }, { wa: 158 });
    rv('thF62', 'th', { rHx: 2, lean: 1, drop: 1 });
    rv('thSet62', 'th', { rHx: -3, lean: -2, drop: -1, tip: -2 });
    rv('thF2b62', 'thF2', { drop: 2, rHx: 1 });
    rv('thLo62', 'thF2', { drop: 5.5, rHx: 2, lean: 2, tip: 3, ff: 1 });
    // Sunbreak: wrenching at the blade in the floor while the fire runs to them
    rv('sfPull62', 'sfF', { lean: -6, tip: -8, drop: 4, rHx: -2, rHy: 3, lHy: 2 });
    // Spark Snap: the snap goes on through (the hand flicked on, the blade swinging), and a little dip with the wink
    rv('snapF62', 'snap', { lHx: 2, lHy: 2, lean: 1 }, { wa: 86 });
    rv('snapLo62', 'snap', { drop: 3, tip: 2, lean: 1 }, { wa: 80, face: 1 });
    // Comet Tail: the heel drop's landing carried down; a dip as the trail arrives
    rv('ctLand62', 'ctLand', { rHx: 3, rHy: 2 }, { wa: 64 });
    rv('ctPointLo62', 'ctPoint2', { drop: 2.5, tip: 3, lean: 1 });
    // Kingfisher: the cut out of the catch, down into his knees
    rv('kfCutLo62', 'kfCut', { rHx: 4, rHy: 1, drop: 2.5, lean: 1 }, { wa: 50 });
    // Thunder Road: the draw cut, and down low behind them before he sheathes
    rv('trDrawLo62', 'trDrawF', { drop: 4.5, tip: 3, lean: 1 });
    // Twin Suns: the spin's flat cut, sunk
    rv('spLo62', 'spF', { drop: 2, lean: 1, tip: 2 });
    // Heaven's Applause: the bow deepens as the bolt comes down
    rv('haBowLo62', 'haBow2', { drop: 2, tip: 3, lean: 1 });
    // Birdcage: his weight shifts further onto the pommel as each bar steps in
    rv('bcShift62', 'bcLean2', { drop: 2, lean: 2, tip: 3, ff: -1, lHx: 1 });
    void P;

    const swapIn = (id, at, from, to) => edit(id, at, K => swap(K, from, to));
    // the wind-ups of ordinary cuts run straight into a 0.11 s cut (r), no still gap
    const fillCut = (id, at, r = 0.11, cap) => edit(id, at, K => fill(K, r, cap));

    // ---- Lightning Cross: the two passes are flash steps (they stay 0.05 s); the gather now fills the wait before each,
    // and the flick at the end takes 0.10 s, carries on down, and he sinks before he blinks home
    fillCut('rvFlash', 0.62, 0.05); fillCut('rvFlash', 1.26, 0.05);
    edit('rvFlash', 1.88, K => add(fill(K, 0.1), 0.16, 'xBackLo62', 0.16, 'out'));
    edit('rvFlash', 'tail', K => swap(K, 'xBackF', 'xBackLo62'));

    // ---- Crescent Fang (the meter can't read it: its hits are when the fire arrives): the three throws had their wind-ups
    // reached early and held (0.35 s before the first), then thrown in 0.05 s; now they run into a 0.11-0.12 s throw
    edit('rvWave', 1.30, K => fill(K, 0.11)); edit('rvWave', 2.06, K => fill(K, 0.11)); edit('rvWave', 3.56, K => fill(K, 0.12));

    // ---- Skylark: the flip comes straight down into a 0.12 s cut and carries on; the moonsault's step runs into the cut
    edit('rvLeap', 1.06, K => swap(fill(K, 0.12), 'flCutF', 'flCutF62'));
    edit('rvLeap', 1.68, K => key(key(K, -0.07, 'msS', -0.1, 0.22), 0, 'ms', null, 0.1));

    // ---- Half Moon: the opening gathers exactly as Lightning Cross's now does (the fake is the same to the frame); the
    // plunge's wind-up runs into it and he sinks onto the blade
    edit('rvFeint', 1.36, K => key(K, -1.08, 'xsG', -0.8, 0.44));
    edit('rvFeint', 1.98, K => swap(fill(K, 0.12), 'stF', 'stF62'));
    edit('rvFeint', 1.98, K => key(K, 0.14, 'stF62', null, 0.14));

    // ---- Heartstopper
    edit('rvKiss', 1.20, K => add(fill(K, 0.11), -0.26, 'hsLean62', 0.36));
    edit('rvKiss', 1.86, K => swap(fill(K, 0.11), 'thF', 'thF62'));
    edit('rvKiss', 1.86, K => key(K, 0.14, 'thF62', 0.12, 0.12));
    edit('rvKiss', 2.24, () => [[-0.12, 'thSet62', 0.14], [0, 'thF2b62', 0.12, 'in']]);
    edit('rvKiss', 'tail', K => add(key(K, 0.3, 'thF', 0.34, 0.18), 0.16, 'thLo62', 0.16, 'out'));

    // ---- Sunbreak: he wrenches at the blade in the floor all the while the fire runs (he stood still 0.8 s); the rising
    // backhand out of it takes 0.12 s; a low settle
    edit('rvLine', 2.30, K => K.map(k => (k[0] === 0 && k[1] === 'sfF' ? [0.16, 'sfPull62', 0.76, 'lin'] : k)));
    fillCut('rvLine', 2.90, 0.12);
    edit('rvLine', 'tail', K => swap(K, 'settle', 'settleLo62'));

    // ---- Spark Snap: the hand comes up over the whole wait (it was up and held 0.4 s), the snap 0.11 s, and on through
    edit('rvCounter', 'lead', () => [[0.45, 'snapG', 0.45]]);
    edit('rvCounter', 0.56, () => [[0, 'snap', 0.11, 'in'], [0.12, 'snapF62', 0.12, 'out']]);
    edit('rvCounter', 'tail', () => [[0.34, 'snapLo62', 0.2], [0.66, 'idle', 0.3]]);

    // ---- Starfall Waltz: the five cuts from every side are flash steps and stay as they are. The finale: he gathers the
    // whole time he hangs over them (he held still 0.35 s), drops in 0.14 s, and sinks under the cut
    swapIn('rvUlt', 3.70, 'flCutF', 'flCutF62');
    edit('rvUlt', 5.60, () => [[-0.8, 'ultHi', 0.26, 'out'], [-0.14, 'ultG', 0.66], [0, 'sf', 0.14, 'in'], [0.14, 'sfF62', 0.14, 'out']]);

    // ---- the strings: each wind-up runs into a 0.11 s cut; the last cut carries on and he sinks under it
    // Golden Wheel
    fillCut('rvWheel', 2.48); fillCut('rvWheel', 2.90); fillCut('rvWheel', 3.56); fillCut('rvWheel', 3.96);
    edit('rvWheel', 4.50, K => key(key(K, -0.07, 'msS', -0.1, 0.18), 0, 'ms', null, 0.1));
    edit('rvWheel', 5.40, K => key(swap(fill(K, 0.12), 'sfF', 'sfF62'), 0.22, 'sfF62', 0.14, 0.14));
    // Three-Star Cut (the overhead's "breath on his toes" is now a rise onto them)
    edit('rvStar', 0.78, K => key(swap(fill(K, 0.11), 'fcF', 'fcF62'), 0.12, 'fcF62', null, 0.1));
    fillCut('rvStar', 1.24); fillCut('rvStar', 2.16);
    edit('rvStar', 2.84, K => key(swap(fill(K, 0.14), 'ohF', 'ohF62'), 0.18, 'ohF62', 0.16, 0.16));
    // Sunfall
    edit('rvSun', 2.86, K => key(swap(fill(K, 0.12), 'sfF', 'sfF62'), 0.22, 'sfF62', 0.14, 0.14));
    // Comet Tail
    fillCut('rv2Comet', 1.60);
    edit('rv2Comet', 2.10, K => swap(key(key(K, -0.07, 'ctFlC', -0.1, 0.06, 'out'), 0, 'ctDrop', null, 0.1), 'ctLand', 'ctLand62'));
    fillCut('rv2Comet', 2.70);
    edit('rv2Comet', 'tail', K => swap(K, 'ctPoint2', 'ctPointLo62'));
    // Kingfisher (the scabbard hits 0.10 s; the cut out of the catch 0.10 s, the wind-up starting the moment he catches)
    fillCut('rv2King', 0.90, 0.1);
    edit('rv2King', 1.20, K => [[-0.1, 'kfS2G', 0.1], [0, 'kfS2', 0.1, 'in']].concat(K.filter(k => k[0] > 0)));
    edit('rv2King', 2.20, K => swap(key(key(K, -0.08, 'kfCatchG', -0.1, 0.08), 0, 'kfCut', null, 0.1), 'kfCutF', 'kfCutLo62'));
    // Thunder Road (the ride in is a flash and stays one): down low behind them before he sheathes
    edit('rv2Road', 'tail', K => swap(K, 'trDrawF', 'trDrawLo62'));
    // Your Move (the finish held a beat too long stays: it is the joke)
    edit('rv2Yours', 0.56, K => key(swap(fill(K, 0.11), 'ymFA', 'ymFA62'), 0.11, 'ymFA62', 0.12, 0.1));
    fillCut('rv2Yours', 0.96);
    edit('rv2Yours', 1.48, K => key(swap(key(key(K, -0.05, 'ymCoil', -0.11, 0.13), 0, 'ymCC', null, 0.11), 'ymFC', 'ymFC62'), 0.12, 'ymFC62', 0.14, 0.12));
    edit('rv2Yours', 'tail', K => swap(K, 'settle', 'settleLo62'));
    // Birdcage: leaning on the pommel he shifts his weight over each whole step (he held still between them); the hand
    // goes to the hilt later, so it doesn't wait there
    for (const at of [1.5, 2.0, 2.5]) edit('rv2Cage', at, () => [[-0.2, 'bcShift62', at === 1.5 ? 0.38 : 0.3], [0, 'bcLean', 0.18]]);
    edit('rv2Cage', 3.30, K => key(fill(K, 0.11), -0.5, 'bcHand', -0.36, 0.3));
    edit('rv2Cage', 'tail', K => swap(K, 'settle', 'settleLo62'));
    // Twin Suns (his own cuts; the ember's two are its, not his)
    edit('rv2Twin', 1.40, K => key(fill(K, 0.11), -0.11, 'rgG', null, 0.67)); fillCut('rv2Twin', 2.40);
    edit('rv2Twin', 3.60, K => swap(fill(K, 0.12), 'spF', 'spLo62'));
    // Heaven's Applause: the cuts from every side stay; the bow goes deeper as the bolt lands
    edit('rv2Applause', 'tail', K => swap(K, 'haBow2', 'haBowLo62'));
  }

  // ================================================================ the Ash Pilgrim (heavy)
  if (ART.pilgrim && MOVES.pgDrop) {
    const pg = (n, from, d, s) => pose('pilgrim', n, from, d, s);
    // the slab lands and slides on along the ground under its own weight
    pg('pgDropF62', 'pgDropF', { rHx: 3, drop: 1 }, { pa: 14 });
    pg('pgRoadEndF62', 'pgRoadEndF', { rHx: 2, drop: 1 }, { pa: 18 });
    // Millwheel: the first sweep carried on round, him sinking to haul it back; the last sweep's weight takes him down
    pg('pgMillW62', 'pgMill1F', { drop: 2, lean: -2, tip: 2 }, { psi: -248 });
    pg('pgMill3F62', 'pgMill3F', { drop: 2.5, lean: 1, tip: 3 });
    // Yoke Spin: he stops the spin with his knees, deep
    pg('pgYokeStop62', 'pgYokeStop', { drop: 3.5, tip: 4, ff: 1 });
    // the sword back down across his neck after the up-cut, his knees taking it
    pg('pgCatch62', 'pgCatch', { drop: 4.5, tip: 4, lean: 1 });
    // Dirty Thunder: the bolt's shock into his knees before he brings it down; the blade on after it lands; up a little
    // on the grip between bolts; and the last bolt driving him deepest
    pg('pgStruck62', 'pgStruck', { drop: 4, tip: -2, lean: -1 });
    pg('pgStrikeF62', 'pgStrikeF', { rHx: 2, drop: 2 }, { pa: 16 });
    pg('pgStrikeU62', 'pgStrikeF', { drop: -3, lean: -5, tip: -6, rHy: -3 }, { cl: -4 });
    pg('pgStrikeLo62', 'pgStrikeP', { drop: 2.5, tip: 4, lean: 1, rHx: 2 }, { cl: 2, pa: 16 });

    // Shoulder Drop: the slab slides on after it lands
    edit('pgDrop', 1.6, K => swap(K, 'pgDropF', 'pgDropF62'));
    edit('pgDrop', 'tail', K => swap(K, 'pgDropF', 'pgDropF62'));
    // Millwheel: the back sweep took 0.24 s after a still hold; now the first sweep carries round and he hauls it back
    // in 0.16 s; the last one sinks him
    edit('pgMill', 1.98, K => [[-0.16, 'pgMillW62', 0.16], [0, 'pgMill2', 0.16, 'in']].concat(K.filter(k => k[0] > 0)));
    edit('pgMill', 2.56, K => swap(K, 'pgMill3F', 'pgMill3F62'));
    // Yoke Spin
    edit('pgYoke', 2.2, K => swap(K, 'pgYokeStop', 'pgYokeStop62'));
    // Grave Marker: the haul runs straight into the rip (the throw is a thrown sword: see the write-up)
    edit('pgGrave', 2.8, K => fill(K, 0.12));
    // Ember Grind: the sword comes down across his neck and his knees take it before he walks home
    edit('pgGrind', 'tail', K => swap(K, 'pgCatch', 'pgCatch62'));
    // Shake Off: he leans his weight onto the planted sword over the whole wait (he stood on it still 0.56 s)
    edit('pgShake', 'lead', K => key(K, 0.85, 'pgLean', 1.27, 0.77));
    // Dirty Thunder: the sword reaches its highest as the bolt strikes (it held there); the shock sinks him and he brings
    // it straight down; between the bolts he comes up off it, and leans on again for each
    edit('pgThunder', 'lead', K => key(K, 1.5, 'pgHighHold', 1.58, 0.63));
    edit('pgThunder', 1.9, K => swap(add(K, -0.14, 'pgStruck62', 0.1), 'pgStrikeF', 'pgStrikeF62'));
    edit('pgThunder', 2.4, K => add(K, -0.12, 'pgStrikeU62', 0.22));
    edit('pgThunder', 2.9, K => swap(add(K, -0.12, 'pgStrikeU62', 0.22), 'pgStrikeF', 'pgStrikeLo62'));
    // The Long Road: the last cut slides on along the ground
    edit('pgRoad', 4.1, K => swap(K, 'pgRoadEndF', 'pgRoadEndF62'));
    edit('pgRoad', 'tail', K => swap(K, 'pgRoadEndF', 'pgRoadEndF62'));
  }

  // ================================================================ the Stranger (the rebuilt fight, js/foes/stranger2-*.js)
  if (ART.stranger && MOVES.vgVerse) {
    const ks = (n, from, d = {}, s = {}) => { const q = pose('stranger', n, from, d, s); if (q && d.lean != null) q.hs = q.lean; return q; };
    // a sung beat: the lantern taken back over the wait (Up), beaten toward them on the note in 0.12 s (On), and carried on
    // after it (Off). Each song has its own shape, so no two trace the same line: Verse and the Hymn swing it forward
    // (the Hymn pushes it out at them), the Vigil lifts it on each beat as their lanterns rise, Procession lets it down
    // as each lantern comes down, the ultimate sweeps it round
    const SHAPE = {
      fwd: [[{ rHy: -3, lHx: -6, lHy: -4, tip: -3, drop: -1 }, { sa: -98 }], [{ rHx: 1 }, { sa: -80 }], [{ rHx: 2, lHx: 2, lHy: 3 }, { sa: -76 }]],
      fwdR: [[{ rHy: -3, lHx: -6, lHy: -4, tip: -3, drop: -1 }, { sa: -98 }], [{ rHx: 1 }, { sa: -84 }], [{ rHx: 2, lHx: 2, lHy: 3 }, { sa: -80 }]],
      push: [[{ rHx: -3, rHy: -2, tip: -2 }, { sa: -94 }], [{ rHx: 3, rHy: 1, drop: 1, tip: 3 }, { sa: -84 }], [{ rHx: 4, rHy: 2, drop: 1, tip: 3 }, { sa: -82 }]],
      rise: [[{ rHy: 6, drop: 1.5, tip: 4, lHy: 5 }, { sa: -86 }], [{ rHy: -4, drop: -1, lHy: -3 }, { sa: -100 }], [{ rHy: -5, drop: -1, lHy: -4 }, { sa: -104 }]],
      down: [[{ rHy: -4, lHy: -6, tip: -3 }, { sa: -96 }], [{ rHy: 4, lHy: 6, tip: 2 }, { sa: -92 }], [{ rHy: 5, lHy: 8, lHx: 2, tip: 2 }, { sa: -90 }]],
      sweep: [[{ rHx: -2, lHx: -4 }, { sa: -84 }], [{ rHx: 1, lHx: 3 }, { sa: -100 }], [{ rHx: 2, lHx: 4 }, { sa: -104 }]],
    };
    const beat = (name, from, shape) => ['Up62', 'On62', 'Off62'].forEach((x, j) => ks(name + x, from, SHAPE[shape][j][0], SHAPE[shape][j][1]));
    // each beat of a song: taken back over the time since the last one went on, down in 0.12 s, on for 0.14 s. The first
    // one's wait is long: it is taken back from the song's opening pose (first) at an even pace the whole way
    const song = (id, ats, poseOf, firstIn, step, first) => ats.forEach((at, i) => {
      const n = poseOf(i);
      edit(id, at, () => [i ? [-0.12, n + 'Up62', step - 0.26] : [-0.12, first || n + 'Up62', firstIn, 'lin'], [0, n + 'On62', 0.12, 'in'], [0.14, n + 'Off62', 0.14, 'out']]);
    });
    // the end of a song: he bends a little over the lantern before he stands
    const low = (n, from) => ks(n, from, { drop: 2.5, tip: 4 });

    // ---- Verse: the breath draws the lantern in low (it barely moved), and it rises at an even pace into the first note
    beat('vsNoteL', 'vsNoteL', 'fwd'); beat('vsNoteR', 'vsNoteR', 'fwdR'); low('vsEnd62', 'vsEnd');
    ks('vsSing62', 'vsSing', { rHy: 4, tip: 2, drop: 1 }, { sa: -80 });
    edit('vgVerse', 'lead', K => swap(K, 'vsSing', 'vsSing62'));
    song('vgVerse', [1.7, 2.32, 2.94], i => (i % 2 ? 'vsNoteR' : 'vsNoteL'), 0.63, 0.62);
    edit('vgVerse', 'tail', K => swap(K, 'vsEnd', 'vsEnd62'));
    // ---- The Last Hymn: up on his toes with it before the first beat
    beat('hySing2', 'hySing2', 'push'); beat('hySing3', 'hySing3', 'push'); low('hyEnd62', 'hyEnd');
    ks('hyFirst62', 'hySing', { rHy: -5, drop: -2, tip: -3, lHy: -4 }, { sa: -100 });
    song('vgHymn', [2.4, 3.02, 3.64], i => (i % 2 ? 'hySing3' : 'hySing2'), 0.88, 0.62, 'hyFirst62');
    edit('vgHymn', 'tail', K => swap(K, 'hyEnd', 'hyEnd62'));
    // ---- Procession: reaching on up into the dark on his toes, then each lantern let down
    beat('prBeat', 'prBeat', 'down'); beat('prBeat2', 'prBeat2', 'down'); low('prLower62', 'prLower');
    ks('prFirst62', 'prHigh', { rHy: -6, drop: -2.5, tip: -4, lHy: -6 }, { sa: -100 });
    song('vgProcess', [2.5, 3.3, 4.1], i => (i % 2 ? 'prBeat2' : 'prBeat'), 1.23, 0.8, 'prFirst62');
    edit('vgProcess', 'tail', K => swap(K, 'prLower', 'prLower62'));
    // ---- The Vigil: the lantern follows the lights down as they come (he held it up still 0.9 s), then lifts on each beat
    // as their lanterns go up
    beat('vgHigh2', 'vgHigh2', 'rise'); low('vgLower62', 'vgLower');
    song('vgVigil', [5.4, 6.02, 6.64], () => 'vgHigh2', 1.08, 0.62);
    edit('vgVigil', 'tail', K => swap(K, 'vgLower', 'vgLower62'));
    // ---- What the Light Keeps: the lantern rises on and swings back through the two seconds the kept go up into the
    // rafters (it was held still); the small lanterns are swept down one by one; each great one is called with the arm
    // over the whole wait (it held 0.5 s, then called in 0.08 s), the hand going on after it; he sinks over the lantern
    // as he shuts it
    beat('ulHold', 'ulHold', 'sweep'); beat('ulHold2', 'ulHold2', 'sweep');
    ks('ulFirst62', 'ulOpen', { rHx: -4, rHy: -8, drop: -3, lHy: -6, tip: -3 }, { sa: -80 });
    ks('ulRaise62', 'ulRaise2', { rHx: -3, rHy: -4, drop: -1 }, { sa: -104 });
    ks('ulCallF62', 'ulCall', { lHx: 2, lHy: 3, drop: 1 }, { sa: -80 });
    ks('ulShut62', 'ulShut', { drop: 3, tip: 4 });
    {
      const name = i => ((i < 3 ? i % 2 : 1 - ((i - 3) % 2)) ? 'ulHold2' : 'ulHold');
      song('vgUlt', [4.7, 5.25, 5.8, 6.35, 6.9, 7.45], name, 1.98, 0.55, 'ulFirst62');
      edit('vgUlt', 10.55, K => swap(key(K, -0.9, 'ulRaise2', null, 1.3, 'lin'), 'ulRaise2', 'ulRaise62'));
      edit('vgUlt', 10.55, K => key(key(K, -0.25, 'ulCall2', -0.12, 0.78, 'lin'), 0, 'ulCall', null, 0.12).concat([[0.14, 'ulCallF62', 0.14, 'out']]));
      for (const at of [11.17, 11.79]) edit('vgUlt', at, K => key(key(K, -0.25, 'ulCall2', -0.12, 0.36), 0, 'ulCall', null, 0.12).concat([[0.14, 'ulCallF62', 0.14, 'out']]));
      edit('vgUlt', 'tail', K => swap(K, 'ulShut', 'ulShut62'));
    }
    // ---- Window Light: he tips the lantern toward the window over the whole wait (he held it 0.5 s), pours in 0.12 s,
    // and bends a little as he lowers it
    edit('vgWindow', 2.55, K => key(key(K, -0.45, 'wlTilt2', -0.12, 1.08), 0, 'wlPour', null, 0.12));
    low('wlLower62', 'wlLower'); edit('vgWindow', 'tail', K => swap(K, 'wlLower', 'wlLower62'));
    // ---- A Kindness: the hand comes to their shoulder over the whole time the light pours (it waited there 0.4 s), the
    // touch 0.12 s, and he bends to them
    ks('knTouchF62', 'knTouchF', { drop: 2, tip: 4 });
    edit('vgKind', 3.3, K => swap(key(key(K, -0.5, 'knHand', -0.12, 1.08, 'lin'), 0, 'knTouch', null, 0.12), 'knTouchF', 'knTouchF62'));
    // ---- Keeping: the ember drawn out on its thread over the whole long cue (the lantern was held still 1.1 s)
    edit('vgKeep', 3.3, K => key(key(K, -1.1, 'kpDraw', -0.12, 1.98), 0, 'kpTake', null, 0.12));
    low('kpLower62', 'kpLower'); edit('vgKeep', 'tail', K => swap(K, 'kpLower', 'kpLower62'));
    // ---- Lights Out: each swing's wind-up runs into a 0.12 s blow (it held 0.3 s), the staff on after it, lower
    ks('ldStrikeF62', 'ldStrikeF', { drop: 2.5, lean: 1 }, { sa: 30 });
    for (const at of [2.25, 3.25, 4.25]) edit('vgDark', at, K => swap(fill(K, 0.12), 'ldStrikeF', 'ldStrikeF62'));
    // ---- Wick: the flame drawn out until the first crack's wind-up; each crack 0.12 s from its wind-up; low after
    ks('wkCrackF62', 'wkCrackF', { drop: 2.5, tip: 3 });
    edit('vgWick', 'lead', K => key(K, 1.4, 'wkDraw', 1.57, 0.67));
    edit('vgWick', 2.15, K => fill(K, 0.12));
    edit('vgWick', 2.95, K => swap(fill(K, 0.12), 'wkCrackF', 'wkCrackF62'));
    // ---- Vault: down over the staff into a 0.12 s blow
    edit('vgVault', 2.0, K => key(key(K, -0.08, 'vtDown', -0.12, 0.18), 0, 'vtStrike', null, 0.12));
  }
})();
