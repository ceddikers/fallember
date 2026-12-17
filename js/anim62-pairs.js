'use strict';
// (plan 62, docs/plan/62-the-wait-and-the-finish.md) The pair moves (step 6): the nine besides Crossfire, then the
// enemies' pair moves, put through the seven checks. Everything here is behind ANIM62 (js/fx.js); ?kit=61 shows the game
// as plan 61 left it. Hit times, press windows, hit counts, damage, costs, targets, slow motion and the scenes' own
// times are never changed: only the poses, and when a key that is not a hit sets off.
// Measured with tools/motion62-run.js (docs/anim-pass/motion-62.csv); judged in tools/compare.html, frame by frame.
//
// Pair moves are long scenes, so this is the clear faults only, not a redesign:
//  - a still hold before a hit that is not a deliberate tell becomes the wait (the pose before it sets off as the one
//    before arrives and reaches it as the release begins), and the release into the hit takes 0.11-0.14 s;
//  - a catch has a reach before it and a give after it (the one who catches dips under what arrives, then lifts):
//    Ash under Sophie's bolt in Firestorm, the Tusker under the Duskwing in Tickbird, the Sackhead under his wheel;
//  - each scene's last blow has a bottom: the body goes lower after the hit than it was on it, then rises home;
//  - Tess's draws fill her waits (the string comes to her face over the whole wait); Celestia's tolls lift for 0.11 s and
//    strike in 0.11, as her own moves do. Her releases and Tess's stay snaps.
// Crossfire, Last Ember and Twin Embers are left as they are. New poses get new names (..P), so no one's own moves,
// the solo passes (js/anim62-ash.js, anim62-simon.js, anim62-party.js) or the enemies' shared poses change.
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  const warn = (...a) => console.warn('anim62-pairs: not found', ...a);
  const near = (a, b) => Math.abs(a - b) < 2e-3;
  const cp = K => K.map(k => k.slice());
  // a blow with keys of its own at time at; its keys set (own copies: some are shared with Crossfire's) or edited
  const blowOf = (id, at) => { const m = MOVES[id]; return m && m.blows.find(b => near(b.at, at) && b.keys && b.keys.length); };
  const setBlow = (id, at, K) => { const b = blowOf(id, at); if (b) b.keys = cp(K); else warn(id, at); };
  const editBlow = (id, at, f) => { const b = blowOf(id, at); if (b) b.keys = f(cp(b.keys)); else warn(id, at); };
  // the partner's track (times from the move's start)
  const editPk = (id, f) => { const m = MOVES[id]; if (m && m.pair && Array.isArray(m.pair.keys)) m.pair.keys = f(cp(m.pair.keys)); else warn(id, 'pair keys'); };
  // one key, found by its time and pose, changed: [t, pose, in, ease] (null keeps what it had)
  const key = (K, t, pose, nt, nin, nease) => {
    const k = K.find(k => near(k[0], t) && k[1] === pose);
    if (!k) { warn(t, pose); return K; }
    if (nt != null) k[0] = +nt.toFixed(4);
    if (nin != null) k[2] = nin;
    if (nease !== undefined) { if (nease) k[3] = nease; else k.length = 3; }
    return K;
  };
  const swapPose = (K, from, to) => { for (const k of K) if (k[1] === from) k[1] = to; return K; };
  // the release into every 'in' key of a run is r, and the key before it (if it arrived early and then held) now arrives
  // as the release begins, setting off when it did (at most cap long). A contact key is never moved.
  const fill = (K, r, cap = 0.6, only) => {
    for (let i = 1; i < K.length; i++) {
      const k = K[i], p = K[i - 1];
      if (k[3] !== 'in' || (only && !only(k))) continue;
      k[2] = Math.max(k[2], r);
      const d = k[0] - k[2] - p[0];
      if (d > 1e-4 && p[3] !== 'in' && p[0] < k[0]) { p[0] = +(p[0] + d).toFixed(4); p[2] = +Math.min(p[2] + d, cap).toFixed(4); }
    }
    return K;
  };

  // ================================================================ the poses
  // Ash (js/hero-gc.js ashPose): one made from another, the hips down dh (up, if less than 0), the knees deeper, the back
  // heel up, the hands df forward and du up; the lead foot stays on its mark (as js/anim62-ash.js's)
  const G = typeof GCH !== 'undefined' ? GCH.poses : null, H = typeof HERO_POSES !== 'undefined' ? HERO_POSES : null;
  const ash = (name, from, o = {}) => {
    if (!G || !G[from]) return warn('hero pose', from);
    const q = Object.assign({}, G[from]), dh = o.dh == null ? 3 : o.dh;
    q.sth -= dh; q.crouch = clamp(q.crouch + 2 * dh, 0, 26); q.sRu = (q.sRu || 0) + (o.heel == null ? 2 : o.heel);
    if (o.df) { q.hRf += o.df; q.hLf += o.df; }
    if (o.du) { q.hRu += o.du; q.hLu += o.du; }
    if (o.lean) q.leanF += o.lean;
    G[name] = q; if (H) H[name] = H[from];
  };
  // Firestorm's catch. (His arm is straight up already, so it is the body that shows it: the hands barely go higher.)
  ash('fsSinkP', 'ulCall2', { dh: 5.5, du: -12, heel: 0 });         // sinking under the sword as the bolt comes
  ash('fsReachP', 'ulCall2', { dh: -2.5, du: 6, heel: 4 });         // up on his toes, the blade thrust up into it
  ash('fsGiveP', 'ulCall2', { dh: 3, du: -8, heel: 0 });            // the bolt's weight: hips and hands down under it
  ash('dbSinkP', 'ulCall2', { dh: 4.5, du: -6, heel: 0 });          // Dawnbreak: sinking under the beam before he swings it
  ash('suLayP', 'brDartB', { dh: 5, du: 16, heel: 1 });             // Sunfall: low behind her arrow, ready to spring (the hands up as
                                                                    // much, so the blade stays along the arrow)
  ash('slamLoP', 'ulSlamF', { dh: 4, df: 2 });                      // after a slam from the sky: lower than the landing
  ash('pumLoP', 'fl5h', { dh: 4, df: 2 });                          // Dawnbreak's last cut, carried down
  // Simon: the wall dives and the cut through the fan carried on (the point 3 further, the hips down)
  const D = typeof DUEL_POSES !== 'undefined' ? DUEL_POSES : null;
  if (D && D.fxLo) D.fxLoP = castPose({ rHx: D.fxLo.rHx + 3, rHy: D.fxLo.rHy + 1, lean: D.fxLo.lean + 1, drop: D.fxLo.drop + 1.5 }, D.fxLo);
  // Celestia: the light raised at the end of Dawnbreak comes down through her knees
  const HP = typeof HEAL_POSES !== 'undefined' ? HEAL_POSES : null;
  if (HP && HP.raiseUp) HP.raiseSinkP = Object.assign({}, HP.raiseUp, { drop: HP.raiseUp.drop + 3, lean: HP.raiseUp.lean - 1, tip: HP.raiseUp.tip + 3 });
  if (HP && HP.raiseF) HP.raiseLoP = Object.assign({}, HP.raiseF, { drop: HP.raiseF.drop + 3, tip: HP.raiseF.tip + 4, rHy: HP.raiseF.rHy + 3, lHy: HP.raiseF.lHy + 3 });
  // Sophie (her legs are whole drawings: the hips and shoulders show it): a copy of a pose sunk by dh
  const MP = typeof MAGE_POSES !== 'undefined' ? MAGE_POSES : null;
  const mg = (name, from, dh, o = {}) => { if (MP && MP[from]) MP[name] = Object.assign({}, MP[from], { drop: MP[from].drop + dh }, o); else warn('mage pose', from); };
  mg('bracedLoP', 'braced', 3, { lean: (MP && MP.braced ? MP.braced.lean : 0) + 1 });          // down off the ice pillar onto bent knees (Rime Spiral)
  mg('gatherLoP', 'gather', 2.5);                       // the spell gathered low, the book drawn in (her waits in Rime Spiral)
  mg('stormUpLoP', 'stormUp', 4);                     // the book up over a low stance
  mg('csDrawLoP', 'csDraw', 2);
  mg('stormDownLoP', 'stormDownF', 3);                  // after the last bring-down, lower before she stands (Thunderline)
  mg('rsShutLoP', 'rsShutF', 3);                        // the book shut, lower (Tide Hymn)

  // ================================================================ Firestorm (Ash + Sophie)
  if (MOVES.firestorm && typeof FS !== 'undefined') {
    // the catch: he held the sword up still for a second before her bolt came down into it, and did not move when it
    // landed. Now the sword goes on up and he sinks under it as the bolt comes, drives up onto his toes to meet it as it lands, and the
    // bolt's weight presses him down (hips and hands) before he lifts it again: reach, give, lift, as Simon catches in
    // Crossfire
    editBlow('firestorm', FS.strike, K => [[-0.13, 'fsSinkP', 1.22, 'lin'], [0, 'fsReachP', 0.13, 'in'],
      [0.11, 'fsGiveP', 0.11, 'out'], [0.5, 'ulCall2', 0.32]].concat(K.filter(k => k[0] > 1)));
    // the strike from the sky: he hung still over them for 0.68 s, then coiled in 0.16 s. Now the coil fills the whole
    // hang, from the top of the jump to the moment he drops (0.13 s down into them, as the path falls); after it he
    // sinks below where he landed before he stands and hops home
    setBlow('firestorm', FS.slam, [[-0.13, 'ulCoil', 0.92], [0, 'ulSlam', 0.13, 'in'], [0.12, 'ulSlamF', 0.12, 'out'], [0.42, 'slamLoP', 0.26]]);
    // Sophie's two bring-downs: she held her book up 0.3 s before each and slammed it in 0.08 s; now it rises the whole
    // time and comes down in 0.11 s
    editPk('firestorm', K => {
      key(K, FS.final - 0.4, 'stormUp', FS.final - 0.11, 0.6); key(K, FS.final, 'stormDown', null, 0.11);
      key(K, FS.slam - 0.22, 'stormUp', FS.slam + 0.02 - 0.11, 0.33); key(K, FS.slam + 0.02, 'stormDown', null, 0.11);
      return K;
    });
  }

  // ================================================================ the cuts Ash shares with Crossfire (CF_CUT), here
  // with the gap taken out: the gather arrived 0.03 s before the cut set off
  const cutFix = K => K.map(k => (/^gather[AB]$/.test(k[1]) && near(k[0], -0.15) ? [-0.12, k[1], 0.16] : k));

  // ================================================================ Sunfall (Ash + Tess)
  if (MOVES.sunfall && typeof SU !== 'undefined') {
    // the first cut: he stood at ready 0.8 s while she shot twice, then dashed. Now he leans into the dash over her
    // second shot
    editBlow('sunfall', SU.cut[0], K => cutFix(K).map(k => (k[1] === 'dash' ? [k[0], 'dash', 0.75] : k)));
    editBlow('sunfall', SU.cut[1], cutFix);
    // the leap after her arrow: he went up in one pose and tucked in 0.12 s at the top; now he tucks all the way up
    editBlow('sunfall', SU.split, K => key(K, -0.31, 'ulHang', null, 0.55));
    // down off the firebird: into the landing 0.12 s (it was 0.05), and a low point after it before he stands
    editBlow('sunfall', SU.boom, K => [[-0.05, 'ulSlam', 0.12, 'in'], [0.12, 'ulSlamF', 0.12, 'out'], [0.4, 'slamLoP', 0.22], [0.9, 'settle', 0.3]]);
    // Tess's last arrow: the string came to her face in 0.25 s and she held it 0.75 s; now she draws over the whole
    // wait, his blade laid along the arrow, and lets go (the snap stays)
    editPk('sunfall', K => { key(K, 17.05, 'knDraw', 17.45, 0.4); key(K, 17.3, 'knFull', 18.0, 0.55); return K; });
    // and he sinks behind it as she draws (he held still 1.1 s), so he springs onto the firebird from low
    editBlow('sunfall', SU.light, K => K.concat([[SU.last - 0.12 - SU.light, 'suLayP', 1.08, 'lin']]));
  }

  // ================================================================ Dawnbreak (Ash + Celestia)
  if (MOVES.dawnbreak && typeof DB !== 'undefined') {
    // his first swing while she sings: he ran in and stood still 0.45 s; now he draws the sword back as he runs
    editBlow('dawnbreak', DB.songs[0][0] + 0.15, K => key(K, -0.11, 'gatherA', null, 0.5));
    editBlow('dawnbreak', DB.cut[0], cutFix); editBlow('dawnbreak', DB.cut[1], cutFix);
    // the beam: he held the sword up into the sun still for a second (the silhouettes) and swung it back over his head
    // in 0.1 s. Now he sinks under it through the hold, the beam still straight up off the blade, swings it back over his
    // head in 0.3 s (the beam tipping back with it), and it comes down in 0.13 s
    editBlow('dawnbreak', DB.cutT, K => [[-0.43, 'dbSinkP', 0.9, 'lin'], [-0.13, 'reApex', 0.3], [0, 'reSlam', 0.13, 'in']].concat(K.filter(k => k[0] > 0)));
    // the last cut inside the wave carries down into a low point before he stands
    editBlow('dawnbreak', DB.pum[3], K => K.filter(k => k[1] !== 'settle').concat([[0.45, 'pumLoP', 0.26], [0.8, 'settle', 0.3]]));
    // Celestia's heal: from standing, the lantern up in 0.12 s; now she sinks and lifts over 0.4 s, the lantern carried
    // up, and comes down through her knees as the petals fall. (Down low and back first, then up: her own rule)
    editPk('dawnbreak', K => {
      // (she stood at ready still 0.66 s before it: now the lantern comes up out of it over the whole wait)
      K.splice(K.findIndex(k => near(k[0], DB.heal - 0.5) && k[1] === 'idle'), 1);
      key(K, DB.heal - 0.2, 'raiseUp', DB.heal - 0.12, 0.33);
      if (HP && HP.raiseSinkP) K.splice(K.findIndex(k => near(k[0], DB.heal - 0.12) && k[1] === 'raiseUp'), 0, [DB.heal - 0.45, 'raiseSinkP', 0.75]); key(K, DB.heal, 'raise', null, 0.12); key(K, DB.heal + 0.25, 'raiseF', DB.heal + 0.2, 0.2);
      const i = K.findIndex(k => near(k[0], DB.heal + 0.25) && k[1] === 'raiseF');
      if (i >= 0 && HP && HP.raiseLoP) K.splice(i + 1, 0, [DB.heal + 0.55, 'raiseLoP', 0.3]);
      return K;
    });
  }

  // ================================================================ Celestia's tolls in every pair move (Dawnbreak, Great
  // Bell, Night Hunt, Tide Hymn): lifted in 0.08 s and struck in 0.08 s, with a hold before the lift. Now, as in her own
  // songs: the lift sets off when the last toll is done (up to 0.2 s), the strike takes 0.11 s
  for (const id of ['dawnbreak', 'greatBell', 'nightHunt', 'tideHymn']) {
    if (!MOVES[id] || MOVES[id].pair.who !== 'healer') continue;
    editPk(id, K => {
      for (let i = 1; i < K.length; i++) {
        const k = K[i], u = K[i - 1];
        if (k[1] !== 'toll' || k[3] !== 'in' || u[1] !== 'tollUp') continue;
        k[2] = 0.11;
        const prev = i > 1 ? K[i - 2][0] : 0, t = k[0] - 0.11;
        if (t > prev + 0.03) { u[0] = +t.toFixed(4); u[2] = +Math.min(0.2, t - prev).toFixed(4); }
      }
      return K;
    });
  }

  // ================================================================ Arrowstep (Simon + Tess)
  if (MOVES.arrowstep && typeof AS !== 'undefined') {
    const S = id => MOVES.arrowstep.blows.filter(b => b.asStep === id)[0];
    // his three steps to her arrows: between them he stood at ready 0.3-0.4 s and wound up in 0.08 s; now the wind-up
    // fills the wait
    for (const [k, g, r] of [[0, 'thG', 0.35], [1, 'cutG', 0.3], [2, 'upG', 0.3]]) { const b = S(k); if (b) editBlow('arrowstep', b.at, K => key(K, -0.1, g, null, r)); }
    // off the walls: the crouch on the first wall fills the wait before it; each dive's point carries on into the floor
    const walls = MOVES.arrowstep.blows.filter(b => b.keys && b.keys.some(k => k[1] === 'fxT'));
    walls.forEach((b, j) => editBlow('arrowstep', b.at, K => { if (!j) key(K, -0.29, 'axCr', null, 0.38); return swapPose(K, 'fxLo', 'fxLoP'); }));
    // the cut through the fan: a gap of 0.04 s before it and nothing after; now its wind-up comes off the last blink, and
    // it carries on down
    const fan = MOVES.arrowstep.blows.find(b => b.keys && b.keys.some(k => k[1] === 'fxHiB'));
    if (fan) editBlow('arrowstep', fan.at, K => swapPose(key(K, -0.14, 'fxG', -0.1, 0.3), 'fxLo', 'fxLoP'));
    // the turns after it: he stood at ready 0.4-0.55 s, then wound up in 0.08 s
    const ba = MOVES.arrowstep.blows.find(b => b.keys && b.keys.some(k => k[1] === 'baG'));
    // (and the ballestra carries on, Simon's own carried follow-through from js/anim62-simon.js, where it pulled back)
    if (ba) editBlow('arrowstep', ba.at, K => { key(K, -0.15, 'baG', null, 0.5); return D && D.baF62 ? swapPose(K, 'baF', 'baF62') : K; });
    const sp = MOVES.arrowstep.blows.find(b => b.keys && b.keys.some(k => k[1] === 'spTk'));
    if (sp) editBlow('arrowstep', sp.at, K => key(K, -0.1, 'spTk', null, 0.4));
    // Tess's three turns: she drew to full in 0.16 s and held; now the draw comes to her face as the turn comes round,
    // and she eases back to ready from her last shot over the time he is in the fan (it held 0.5 s)
    editPk('arrowstep', K => {
      for (const t of [12.3, 13.2, 14.1]) {
        const iL = K.findIndex(k => near(k[0], t) && k[1] === 'knLoose'); if (iL < 2) continue;
        const f = K[iL - 1], d = K[iL - 2];
        if (f[1] === 'knFull' && d[1] === 'knDraw') { d[0] = +(t - 0.2).toFixed(4); d[2] = 0.12; f[0] = +(t - 0.02).toFixed(4); f[2] = 0.18; }
      }
      return key(K, 11.85, 'ready', null, 0.7);
    });
  }

  // ================================================================ Rime Spiral (Sophie + Simon)
  if (MOVES.rimeSpiral) {
    // her casts between his laps: each held a still pose 0.3-0.8 s, then went in 0.08 s with a gap of 0.12-0.27 s. Now
    // the gather (the book up, the free hand back) fills the wait and the cast goes in 0.11 s
    // (a low copy of the gather: her hips go down with it, so the wait shows in her whole body, not only the book)
    editBlow('rimeSpiral', 8.85, K => swapPose(key(key(K, -0.35, 'gather', -0.11, 1.1), 0, 'wishCall', null, 0.11), 'gather', 'gatherLoP'));
    for (const at of [9.728, 10.678]) editBlow('rimeSpiral', at, K => swapPose(key(key(K, -0.2, 'csDraw', -0.11, 0.42), 0, 'csFling', null, 0.11), 'csDraw', 'csDrawLoP'));
    editBlow('rimeSpiral', 12.95, K => swapPose(key(key(K, -0.3, 'stormUp', -0.11, 1.1, 'lin'), 0, 'stormDown', null, 0.11), 'stormUp', 'stormUpLoP'));
    editBlow('rimeSpiral', 15.55, K => swapPose(key(key(key(K, -0.25, 'gather', -0.11, 1.1), 0, 'wishCall', null, 0.11), 0.3, 'wishHold', 0.5, 0.45), 'gather', 'gatherLoP'));
    // the book slammed shut, then down off her pillar onto bent knees before she stands
    editBlow('rimeSpiral', 16.18, K => {
      key(K, 0, 'rsShut', null, 0.13);
      const i = K.findIndex(k => k[1] === 'braced');
      if (i >= 0 && MP && MP.bracedLoP) { K.splice(i + 1, 0, [K[i][0] + 0.14, 'bracedLoP', 0.12, 'out']); key(K, K[i + 2][0], 'settle', K[i + 2][0] + 0.12, 0.24); }
      return K;
    });
  }

  // ================================================================ Thunderline (Sophie + Tess)
  if (MOVES.thunderline) {
    // Sophie's two calls: the book held up 0.22 s before each bolt came down, then 0.08 s. Now it rises into it.
    editBlow('thunderline', 4.75, K => key(key(K, -0.3, 'stormUp', -0.11, 0.14), 0, 'stormDown', null, 0.11));
    editBlow('thunderline', 8.75, K => {
      key(K, -0.8, 'gather', null, 0.3); key(K, -0.55, 'stormUp', -0.5, 0.25); key(K, -0.3, 'wishCall', -0.11, 0.39);
      return key(K, 0, 'stormDown', null, 0.11);
    });
    // the last bring-down (the line along the ground): lower after it before she stands
    editBlow('thunderline', 11.53, K => { const i = K.findIndex(k => k[1] === 'stormDownF'); if (i >= 0) K.splice(i + 1, 0, [0.62, 'stormDownLoP', 0.3]); return K; });
    // Tess: the bow raised for the bolt in 0.2 s and held 0.4-0.6 s; now it goes up over the whole wait. Her lightning
    // swings start as she appears (a blink: that stays) and sweep in 0.12-0.18 s with no gap
    editPk('thunderline', K => {
      key(K, 4.2, 'tlRodUp', 4.64, 0.64); key(K, 4.75, 'tlRodHold', null, 0.11);
      key(K, 7.95, 'tlRodUp', 8.64, 0.7); key(K, 8.75, 'tlRodHold', null, 0.11);
      key(K, 5.5, 'tlSwB', null, 0.12); key(K, 6.8, 'tlLowB', null, 0.18);
      // (and between: she comes down from the bow raised over 0.5 s, and turns over out of the flip more slowly)
      key(K, 5.05, 'ready', 5.25, 0.5); key(K, 6.3, 'tlFlipOut', 6.5, 0.3);
      return K;
    });
  }

  // ================================================================ Tide Hymn (Sophie + Celestia)
  if (MOVES.tideHymn) {
    // the lashes: each whip was wound up in 0.08 s, held, then cracked in 0.08 s. Now the wind-up runs into a 0.11 s crack
    editBlow('tideHymn', 4.6, K => {
      fill(K, 0.11, 0.3, k => /^thLash/.test(k[1]));
      // the book shut at the end: lower after it before she stands (there was no low point)
      const i = K.findIndex(k => k[1] === 'rsShutF');
      if (i >= 0) K.splice(i + 1, 0, [K[i][0] + 0.32, 'rsShutLoP', 0.3]);
      return K;
    });
  }

  // ================================================================ the enemies' pair moves (js/foes/foepair-moves.js)
  // Tickbird: the Tusker looked up at the bird coming in (held 0.3 s) and crouched before it landed. Now its head
  // follows the bird all the way in, and it dips under the bird's weight as its feet touch its back
  if (MOVES.fpTickbird) {
    const L = MOVES.fpTickbird.lead = cp(MOVES.fpTickbird.lead);
    key(L, 0.72, 'fpTkLook2', 1.0, 0.58); key(L, 1.05, 'fpTkTake', 1.14, 0.1); key(L, 1.32, 'fpTkSnort', null, 0.18);
  }
  // Bank Shot and Wedge and Wheel: the wheel coming back into the Sackhead's hands. He caught it standing (in Wedge and
  // Wheel the catch snapped in 0.02 s); now his hands meet it and the wheel's weight carries them and his hips down
  // before he hooks it on his back
  const SQ = typeof ART !== 'undefined' && ART.sackhead ? ART.sackhead.poses : null;
  if (SQ && SQ.fpBsCatch) {
    const c = SQ.fpBsCatch;
    SQ.fpBsGiveP = Object.assign({}, c, { drop: c.drop + 3, lean: c.lean + 1, tip: c.tip + 4, rHy: c.rHy + 3, wy: (c.wy || 0) + 3 });
    if (MOVES.fpBankShot) MOVES.fpBankShot.tail = [[0.46, 'fpBsReach', 0.3], [0.85, 'fpBsCatch', 0.12, 'in'], [1.0, 'fpBsGiveP', 0.13, 'out'], [1.3, 'rHook', 0.28, 'out'], [1.6, 'idle', 0.3]];
    if (typeof fpPartnerKeys === 'function') {
      const pk0 = fpPartnerKeys;
      fpPartnerKeys = function (a) {
        const K = pk0(a);
        if (a.id !== 'fpWedge') return K;
        const i = K.findIndex(k => k.pose === 'fpBsCatch');
        if (i < 0) return K;
        const t = K[i].t;
        K[i] = Object.assign({}, K[i], { in: 0.12 });
        const o = K.slice(0, i + 1).concat([{ t: t + 0.15, pose: 'fpBsGiveP', in: 0.13, ease: 'out' }]);
        for (const k of K.slice(i + 1)) o.push(k.pose === 'rHook' && k.t < t + 0.45 ? Object.assign({}, k, { t: t + 0.45, in: 0.28 }) : k);
        return o;
      };
    }
  }
})();
