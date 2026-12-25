'use strict';
// (plan 62, docs/plan/62-the-wait-and-the-finish.md) Tess, Celestia and Sophie (step 5): the poses of each move put through the seven checks.
// Everything here is behind ANIM62 (js/fx.js); ?kit=61 shows the game as plan 61 left it. Hit times, press windows, hit
// counts, damage, costs and targets are never changed: only the poses, and when a key that is not a hit sets off.
// Measured with tools/motion62-run.js (docs/anim-pass/motion-62.csv); judged in tools/compare.html, frame by frame.
//
// The new poses are copies with their own names (..62), so the pair moves, the enemies' shared poses and the engine's own
// keys (a song's call, the hop home) keep the poses they had. Pair moves (a `pair` field) are left for step 6.
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  // a pose copied from another with some channels moved by so much (d) and some set (abs)
  const R = (P, n, from, d = {}, abs = {}) => { const q = Object.assign({}, P[from]); for (const k in d) q[k] = (q[k] || 0) + d[k]; P[n] = Object.assign(q, abs); return n; };
  const solo = id => MOVES[id] && !MOVES[id].pair && !MOVES[id].item;
  const keys = (id, i, K) => { const b = solo(id) && MOVES[id].blows[i]; if (b) b.keys = K; };
  const blowsOf = (who, f) => { for (const id in MOVES) if (solo(id) && MOVES[id].who === who) MOVES[id].blows.forEach((b, i) => f(b, i, id, MOVES[id])); };
  const ats = {}; for (const id in MOVES) if (MOVES[id] && MOVES[id].blows) ats[id] = MOVES[id].blows.map(b => b.at);

  // ================================================================ Celestia
  // The song is the wait: the staff lifts with each note and her weight goes back onto the far foot; the toll carries the
  // staff down through the floor's ring, the knees give under it, and she rides up out of it into the next lift.
  // Before: lift 0.08 s, strike 0.08 s, then straight back up (the staff head went up, down, up: a reversal on every toll).
  if (typeof HEAL_POSES !== 'undefined') {
    const P = HEAL_POSES, H = HEAL;
    // the lift: a little higher and further back over the far foot (the start of the stroke far from its end)
    R(P, 'tollUp62', 'tollUp', { rHy: -3, rEy: -2, lHy: -3, lEy: -2, lean: -1, tip: -3, drop: -1 }); castWeigh(P, H, 0.2, ['tollUp62']);
    R(P, 'tollRU62', 'tollRU', { rHy: -2, rEy: -1, lHy: -2, tip: -2 });
    // the carry: driven on down, the staff tipping on forward, the knees giving; the lantern swings on
    for (const [c, n] of [['toll', 'tollDn62'], ['tollR', 'tollRDn62'], ['tollL', 'tollLDn62']]) { R(P, n, c, { rHy: 2, rEy: 2, lHy: 2, lEy: 2, wa: 7, drop: 2, lean: 1, tip: 4 }); castWeigh(P, H, 0.66, [n]); }
    const UP = { tollUp: 'tollUp62', tollRU: 'tollRU62' }, DN = { toll: 'tollDn62', tollR: 'tollRDn62', tollL: 'tollLDn62' };
    // a toll's keys: lifted (over up to 0.2 s, from wherever the last toll left her), struck in 0.11 s, carried down 0.06 s.
    // The answers can come 0.25 s apart, so nothing of one toll is left by the time the next one lifts.
    const toll62 = K => { const u = K.find(k => k[0] < 0 && UP[k[1]]), h = K.find(k => k[0] === 0 && DN[k[1]]);
      return u && h ? [[-0.11, UP[u[1]], 0.2], [0, h[1], 0.11, 'in'], [0.06, DN[h[1]], 0.06, 'out']] : K; };
    blowsOf('healer', (b, i, id) => { if (b.beat) keys(id, i, toll62(b.keys)); });
    // the bell's call, before the answers (the engine's plain tolls), the same way (each still lands on its note)
    for (const id in MOVES) { const m = MOVES[id]; if (solo(id) && m.who === 'healer' && m.song && !m.song.callKeys)
      m.song = Object.assign({}, m.song, { callKeys: call => call.flatMap(c => [[c.t - 0.11, 'tollUp62', 0.2], [c.t, 'toll', 0.11, 'in'], [c.t + 0.06, 'tollDn62', 0.06, 'out']]) }); }

    // ---- the light sent (Lantern Song, Lantern's Blessing): wound back over the far foot, cast through, the staff carried
    // on down after the light, the knees giving, then up and home. Before: the cast took 0.08 s and the staff swung straight
    // back up (sendF) on the hit.
    R(P, 'sendG62', 'sendG', { rHy: -1, lHy: -1, lean: -1, tip: -2, drop: 1 }); castWeigh(P, H, 0.18, ['sendG62']);
    R(P, 'send62', 'send', { wa: -6, rHy: -1, lean: -1 });          // (contact: a little short of the reach, so there is some left)
    R(P, 'sendC62', 'send', { wa: 10, rHx: 1, rHy: 1, lean: 1, tip: 3, drop: 2 }); castWeigh(P, H, 0.74, ['sendC62']);
    R(P, 'sendLo62', 'sendF', { drop: 3, tip: 4, wa: 6, rHy: 1 }); castWeigh(P, H, 0.6, ['sendLo62']);
    const send = (id, i, g) => keys(id, i, [[g, 'sendG62', 0.14, 'out'], [0, 'send62', 0.12, 'in'], [0.1, 'sendC62', 0.1, 'out'], [0.26, 'sendLo62', 0.16]]);
    send('lanternToll', 4, -0.12); send('blessing', 3, -0.12);

    // ---- the lantern raised (Mending Light, Benediction, Vigil): down low and back first, then up on her toes, the lantern
    // carried on up past the hit, and down through the knees as the light falls
    R(P, 'raiseUp62', 'raiseUp', { drop: 2, rHy: 3, lHy: 3, rEy: 2, lEy: 2, tip: 5, lean: 1 }); castWeigh(P, H, 0.3, ['raiseUp62']);
    R(P, 'raise62', 'raise', { rHy: 2, lHy: 2, tip: 3 });
    R(P, 'raiseC62', 'raise', { rHy: -2, lHy: -2, rEy: -1, lEy: -1, tip: -3, drop: -1 });
    R(P, 'raiseLo62', 'raiseF', { drop: 4, tip: 6, rHy: 8, lHy: 8, rEy: 6, lEy: 6 });
    for (const [id, i] of [['mendLight', 3], ['benediction', 4], ['vigil', 5]]) {
      const b = solo(id) && MOVES[id].blows[i]; if (!b) continue;
      // (sinking from the moment the last toll is carried down, however long that is)
      keys(id, i, [[-0.12, 'raiseUp62', 0.4], [0, 'raise62', 0.12, 'in'], [0.1, 'raiseC62', 0.1, 'out'], [0.26, 'raiseLo62', 0.16]]);
    }

    // ---- Dazzle: hugged in, sinking lower round the lantern (it used to wait 0.17 s still in one pose), thrown out at arm's
    // length, the arm carrying on after the flash, the knees giving
    R(P, 'dzG62', 'dzG', { drop: 1, lean: 1, tip: 3, rHx: -1 }); castWeigh(P, H, 0.24, ['dzG62']);
    R(P, 'dz62', 'dz', { wa: -6, rHx: -1 });
    R(P, 'dzC62', 'dz', { wa: 8, rHx: 1, lean: 1, drop: 1 });
    R(P, 'dzLo62', 'dzF', { drop: 2, tip: 3 });
    keys('dazzle', 3, [[-0.25, 'dzG', 0.1, 'out'], [-0.11, 'dzG62', 0.14], [0, 'dz62', 0.11, 'in'], [0.1, 'dzC62', 0.1, 'out'], [0.26, 'dzLo62', 0.16]]);

    // ---- Daybreak: she sways with the bell before the first toll (she stood still for half a second); down low with the
    // lantern at her knees, sinking lower, then up on her toes as the sun comes; arms wide, carried on, and down through
    if (solo('daybreak')) MOVES.daybreak.lead = [[0.14, 'ready', 0.12], [0.46, 'swB', 0.3]];
    R(P, 'dkG62', 'dkG', { drop: 1, tip: 2, rHy: 1 });
    R(P, 'dkO62', 'dkO', { rHy: 2, lHy: 2 });
    R(P, 'dkC62', 'dkO', { rHy: -2, lHy: -3, lHx: -1, tip: -3 });
    R(P, 'dkUC62', 'dkU', { rHy: -2, lHy: -2, tip: -2, drop: -1 });
    R(P, 'dkLo62', 'raiseF', { drop: 4, tip: 6, rHy: 8, lHy: 8, rEy: 6, lEy: 6 });
    keys('daybreak', 5, [[-0.34, 'dkG', 0.12], [-0.12, 'dkG62', 0.22], [0, 'dkU', 0.12, 'in']]);
    keys('daybreak', 6, [[0, 'dkUC62', 0.1, 'out']]);          // (the sun still rising: she goes on up onto her toes)
    keys('daybreak', 7, [[-0.12, 'raise', 0.16], [0, 'dkO62', 0.12, 'in'], [0.1, 'dkC62', 0.1, 'out'], [0.3, 'dkLo62', 0.18]]);

    // ---- Lullaby: the slow rock stays slow (0.26 s into each answer is the song, not a strike: named as the exception to
    // check 2), but each rock now drifts on after its note instead of stopping on it, and the hush sinks on down over the
    // lantern before she straightens
    if (solo('lullaby')) {
      const m = MOVES.lullaby, call = m.song.callKeys, DR = { lulF: 'lulFc62', lulB: 'lulBc62' };
      R(P, 'lulFc62', 'lulF', { rHx: 1, wa: 6, tip: 3, lean: 1, drop: 1 });
      R(P, 'lulBc62', 'lulB', { rHx: 1, wa: -5, tip: -2, lean: -1 });
      R(P, 'lulHushLo62', 'lulHush', { drop: 3, tip: 5, rHy: 3, lHy: 3, lEy: 3, wa: 4 });
      // (each drift is laid on the rock after it, so it lasts however long the gap is: it runs until the next rock begins)
      m.song = Object.assign({}, m.song, { callKeys: (c, r0, pat) => { const K = call(c, r0, pat), out = [];
        K.forEach((k, j) => { if (j && DR[K[j - 1][1]]) out.push([k[0] - k[2], DR[K[j - 1][1]], 0.6]); out.push(k); }); return out; } });
      let prev = 'lulF';
      m.blows.forEach((b, i) => { if (b.beat) { const n = b.keys[0][1]; keys('lullaby', i, [[-0.26, DR[prev], 0.6], b.keys[0]]); prev = n; } });
      keys('lullaby', 3, [[-0.84, DR[prev], 0.6], [-0.36, 'lulLift', 0.4], [0, 'lulHush', 0.36], [0.4, 'lulHushLo62', 0.4]]);
    }
    // ---- Sanctuary: each answer rises into its step in 0.11 s (it was 0.08) and settles at once (the answers can come
    // 0.2 s apart); before the first, she sinks over the lantern through the whole rest after the call (she stood still in
    // it); the raise carries on up past the light, and comes down through the knees
    if (solo('sanctuary')) {
      const m = MOVES.sanctuary, call = m.song.callKeys;
      m.song = Object.assign({}, m.song, { callKeys: (c, r0, pat) => call(c, r0, pat).filter(k => k[1] !== 'sanG0').concat([[r0 - 0.11, 'sanG062', 0.5]]) });
      R(P, 'sanG062', 'sanG0', { drop: 2, tip: 4, rHy: 2, lHy: 2 });
      m.blows.forEach((b, i) => { if (b.beat) { const a = b.keys[0][1], f = b.keys[1] && b.keys[1][1];
        // (a dip before each step up, from wherever the last one left her: answers come 0.2 to 0.4 s apart)
        if (i) R(P, a + 'W62', a, { drop: 2, tip: 4, rHy: 3, lHy: 2, lEy: 2 });
        keys('sanctuary', i, (i ? [[-0.11, a + 'W62', 0.3]] : []).concat([[0, a, 0.11, 'in'], [0.08, f, 0.08, 'out']])); } });
      // the raise: up through the rest after the answers, still rising as it nears its moment, then the lantern lowered
      // onto them and on down through her knees
      R(P, 'sanRaiseHi62', 'sanRaise', { rHy: -3, lHy: -3, rEy: -2, lEy: -2, tip: -3, drop: -1 });
      R(P, 'sanHoldC62', 'sanHold', { drop: 1, rHy: 2, lHy: 2, lEy: 1, tip: 2 });
      R(P, 'sanLo62', 'sanHold', { drop: 4, tip: 8, rHy: 9, lHy: 9, rEy: 7, lEy: 7, lHx: 3, lEx: 2 });
      keys('sanctuary', 4, [[-0.72, 'sanRaise', 0.3, 'out'], [-0.14, 'sanRaiseHi62', 0.6], [0, 'sanHold', 0.14, 'in'], [0.11, 'sanHoldC62', 0.11, 'out']]);
      keys('sanctuary', 5, [[0.3, 'sanLo62', 0.2]]);
    }
    // ---- Lantern Comet: the call's tolls the new way; she sinks into the set through the rest; and as the comet comes down
    // she brings the staff down with it, like a conductor (a hit of her own, with a carry and a bottom: she only watched)
    if (solo('lanternComet')) {
      const m = MOVES.lanternComet;
      m.song = Object.assign({}, m.song, { callKeys: (call, r0) => call.flatMap(c => [[c.t - 0.1, 'tollUp62', 0.2], [c.t, 'toll', 0.1, 'in'], [c.t + 0.05, 'tollDn62', 0.05, 'out']]).concat([[r0 - 0.16, 'cmReady62', 0.4]]) });
      R(P, 'cmReady62', 'cmReady', { drop: 1, lean: -1, tip: 2, rHx: -2 }); castWeigh(P, H, 0.3, ['cmReady62']);
      keys('lanternComet', 0, [[0, 'cmWind', 0.16, 'out'], [0.1, 'cmSpinA', 0.1]]);
      keys('lanternComet', 1, MOVES.lanternComet.blows[1].keys.map(k => k[0] === 0 ? [0, k[1], Math.max(k[2], 0.1), ...k.slice(3)] : k));
      R(P, 'cmGuide62', 'cmWatch', { wa: 12, drop: 1, lean: 1, tip: 3, rHy: 1 });
      R(P, 'cmGuideC62', 'cmWatch', { wa: 20, drop: 3, lean: 2, tip: 6, rHy: 2 }); castWeigh(P, H, 0.66, ['cmGuideC62']);
      keys('lanternComet', 3, [[-0.14, 'cmWatch', 0.14], [0, 'cmGuide62', 0.11, 'in'], [0.1, 'cmGuideC62', 0.1, 'out']]);
    }

    // ---- the way home: down into the knees (a bottom) before she straightens
    R(P, 'settle62', 'settle', { drop: 2, tip: 3 });
    for (const id of ['lanternToll', 'mendLight', 'benediction', 'blessing', 'dazzle', 'vigil', 'daybreak']) if (solo(id)) {
      const m = MOVES[id], s = m.tail.find(k => k[1] === 'settle');
      if (s) m.tail = m.tail.map(k => k === s ? [Math.max(k[0], 0.42), 'settle62', k[2] + 0.04] : k);
    }
  }

  // ================================================================ Sophie
  // The charge is the wait: through the presses the grimoire rises and her hands open apart, her hips come up out of the
  // low gather and her chin lifts (she starts low and close, and ends tall and open, so the time between shows the spell
  // building). Each press is a little cast of its own: 0.11 s into it (it was 0.08), the hand met a touch short of where it
  // was going and carried on past it, then into the next. The release is met short and the hand follows the spell out;
  // after it she sinks on into the lunge, then settles back up and home. Her legs are two whole drawings (standing, or a
  // lunge from hips down 2.5), so all of it shows in her hips, shoulders, hands and book; the charge stays on the lunge side.
  if (typeof MAGE_POSES !== 'undefined') {
    const P = MAGE_POSES, HAND = ['lHx', 'lHy', 'lEx', 'lEy', 'rHx', 'rHy', 'rEx', 'rEy', 'bx', 'by', 'br', 'lean', 'tip'];
    const LUNGE = 2.5, lunge = n => (P[n].drop || 0) >= LUNGE;
    // a pose moved along the way from a to b by k (k < 0: short of b; k > 0: past it); each channel by at most m
    const along = (n, a, b, k, d = {}, m = 4) => { const q = Object.assign({}, P[b]); for (const c of HAND) if (typeof P[a][c] === 'number') q[c] += clamp((P[b][c] - P[a][c]) * k, -m, m);
      for (const c in d) q[c] = (q[c] || 0) + d[c]; P[n] = q; return n; };
    // the build at f (0 .. 1 through the presses): the book up, the hands apart, the chin up, the hips up out of the gather
    const build = (n, from, f, full) => R(P, n, from, Object.assign({ by: -4 * f, rHx: -2 * f, rHy: -2 * f, rEy: -1 * f, lHy: -2 * f, lEy: -1 * f, tip: -4 * f },
      full && lunge(from) ? { drop: 4.5 - 1.5 * f - P[from].drop } : {}), { glow: Math.min(1, (P[from].glow || 0) + 0.1 * f) });
    const FULL = new Set(['frostLance', 'stoneWard', 'tailwind', 'stormLattice']);
    // each spell's presses have their own line (two spells' hands used to trace the same path into the first key): frost
    // points forward, earth stamps low, wind flicks up, storm draws high and back, water scoops, fire rises, the weave goes wide
    const FLAV = { frostLance: { lHx: 4 }, stoneWard: { lHy: 4, lEy: 2 }, tailwind: { lHx: 2, lHy: -5, lEy: -2 }, stormLattice: { lHx: -4, lHy: -1 },
      mend: { lHx: -3, lHy: 3 }, fireLark: { lHx: 3, lHy: -4, lEy: -2 }, spiralWeave: { lHx: 3, lHy: -3 }, hailbloom: { lHx: 4, lHy: 4 }, chainSpark: { lHx: -3, lHy: -5 } };
    const SKIP = /^rmLock/;
    const dist = (a, b) => Math.hypot(P[b].lHx - P[a].lHx, P[b].lHy - P[a].lHy);
    // the presses and the plain casts, every one the same way
    for (const id in MOVES) {
      const m = MOVES[id];
      if (!solo(id) || m.who !== 'mage' || SKIP.test(id)) continue;
      const B = m.blows, beats = B.filter(b => b.beat), full = FULL.has(id);
      // first what each blow is: which can be redone (one key in at most before the hit, one after, room after it), and
      // whether it keeps a wind-up (there is room for one)
      const Q = B.map((b, i) => { const K = b.keys, hi = K.findIndex(k => k[0] === 0 && k[3] === 'in'), gp = i ? b.at - B[i - 1].at : Infinity, gn = i + 1 < B.length ? B[i + 1].at - b.at : Infinity;
        return { K, hi, gp, gn, ok: hi >= 0 && hi <= 1 && K.length <= hi + 2 && gn > 0.19 }; });
      // the carry of each lasts until the next one starts, when the next has no wind-up of its own (no dead stop between)
      const cT = Q.map((q, i) => { const n = Q[i + 1]; if (!n || !n.ok || n.gp > 0.5) return 0.09; const wind = n.hi && n.gp - 0.09 >= 0.2; return wind ? 0.09 : clamp(n.gp - 0.11, 0.09, 0.25); });
      let last = (m.lead && m.lead.length) ? m.lead[m.lead.length - 1][1] : 'ready', prevX = last, carried = 0;
      B.forEach((b, i) => {
        const { K, hi, gp, ok } = Q[i];
        if (!ok) { carried = 0; last = prevX = K.length ? K[K.length - 1][1] : last; return; }
        const f = b.beat ? (beats.indexOf(b) + 1) / beats.length : 1, X = K[hi][1], W = hi ? K[hi - 1][1] : last;
        const pre = `${id}${i}`, Xb = b.beat ? build(pre + 'x62', X, f, full) : X, Wb = hi && b.beat ? build(pre + 'w62', W, Math.max(0, f - 0.5 / beats.length), full) : W;
        if (b.beat && FLAV[id]) { R(P, Xb, Xb, FLAV[id]); if (hi) { const h = {}; for (const c in FLAV[id]) h[c] = -FLAV[id][c] / 2; R(P, Wb === W ? (pre + 'w62') : Wb, Wb, h); } }
        if (lunge(Xb) !== lunge(X)) P[Xb].drop = lunge(X) ? LUNGE : LUNGE - 0.1;
        // (the way the hand was going: from its wind-up, or from the last key when the wind-up is nearly where it ends)
        const D = dist(Wb, Xb) >= 3 || !P[prevX] ? Wb : prevX;
        const C = along(pre + 'c62', D, Xb, -0.12), F = along(pre + 'f62', D, Xb, 0.3, b.beat ? {} : { drop: lunge(Xb) ? 2 : 0.4 });
        const room = carried ? gp - carried : gp, wind = hi && room >= 0.2, rel = clamp(wind ? 0.11 : room, 0.06, wind ? 0.11 : 0.12);
        const out = [];
        if (wind) out.push([-rel, Wb, Math.max(0.08, Math.min(0.3, room - rel - 0.01))]);
        out.push([0, C, rel, 'in'], [cT[i], F, cT[i], 'out']);
        for (const k of K.slice(hi + 1)) if (k[0] > cT[i] + 0.05) out.push(k);
        keys(id, i, out);
        carried = cT[i]; last = out[out.length - 1][1]; prevX = Xb;
      });
      // the lead: from the gather, low and close, rising slowly into the first press (she stood still in the hold)
      // (when the first press has a wind-up, the rise is the wind-up itself, all the way from the gather)
      if (m.lead && m.lead.length === 2 && m.lead[0][1] === 'gather') {
        const K0 = B[0].keys, k0 = K0[0], g = R(P, id + 'g62', 'gather', { drop: 1.5, by: 3, rHx: 2, rHy: 2, tip: 3, lHx: -1, lHy: 2 });
        if (!full) { if (K0.length > 1 && k0[3] !== 'in') K0[0] = [k0[0], k0[1], Math.max(k0[2], B[0].at + k0[0] - m.lead[1][0]), ...k0.slice(3)]; }
        else if (K0.length > 1 && k0[3] !== 'in') { m.lead = [[0.14, g, 0.14]]; K0[0] = [k0[0], k0[1], B[0].at + k0[0] - 0.15, ...k0.slice(3)]; }
        else { const s = B[0].at + k0[0] - k0[2], h = R(P, id + 'h62', m.lead[1][1], { lHy: -3, lHx: 1, by: -2, tip: -1 }); m.lead = [[0.14, g, 0.14], [Math.max(0.3, s), h, Math.max(0.16, s - 0.14)]]; }
      }
    }

    if (P.stormLattice0f62) R(P, 'stormLattice0f62', 'stormLattice0f62', { lHx: -2, lHy: -2 });          // (the first node drawn on up and back)

    // ---- Frost Lance: drawn in close (over 0.16 s, not 0.09), thrown in 0.11 s (it was 0.04: one drawing), her hand
    // following the lance out until it strikes, carried on as it does, and down into the lunge
    R(P, 'flRel62', 'release', { lHx: -2, bx: -1, lean: -1 });
    R(P, 'flRelM62', 'releaseF', { lHx: 1, lHy: -1, lEx: 1, bx: 1 });
    R(P, 'flRelF62', 'releaseF', { lHx: 2, lHy: -2, lEx: 1, lEy: -1, bx: 1, lean: 1 });
    R(P, 'flRelC62', 'releaseF', { lHx: 4, lHy: -1, lEx: 2, bx: 1, drop: 2.5, lean: 1, tip: 3 });
    keys('frostLance', 3, [[-0.37, 'relDraw', 0.16], [-0.26, 'flRel62', 0.11, 'in'], [-0.13, 'flRelM62', 0.13, 'out'], [0, 'flRelF62', 0.13], [0.12, 'flRelC62', 0.12, 'out']]);

    // ---- Storm Lattice: a second and a half between the net and the drop, held still. Now the net is held up and she
    // rises under it, the book lifting all the way to the last key; the drop is met short and carried on down
    R(P, 'slHoldA62', 'stormLattice3x62', { by: -2, rHx: -3, rHy: -2, lHx: 3, lHy: -1, tip: -1 });
    R(P, 'slHoldB62', 'stormLattice3x62', { by: -5, rHx: -4, rHy: -5, rEy: -2, lHx: 2, lHy: -6, lEy: -3, tip: -3, drop: -0.3 });
    R(P, 'slHold62', 'stormLattice3x62', { by: -8, rHx: -2, rHy: -7, rEy: -3, lHx: -1, lHy: -10, lEy: -4, tip: -6, drop: -0.5 });
    if (solo('stormLattice')) { const b = MOVES.stormLattice.blows[4]; keys('stormLattice', 4, [[-1.12, 'slHoldA62', 0.36, 'out'], [-0.6, 'slHoldB62', 0.52, 'lin'], [-0.11, 'slHold62', 0.49, 'lin']].concat(b.keys.filter(k => k[0] >= 0))); }
    R(P, 'stormDown62', 'stormDown', { by: -2, bx: -1, lHx: -1, lean: -1 });
    R(P, 'stormDownC62', 'stormDownF', { by: 2, bx: 1, lHx: 1, lHy: 1, drop: 1.5, lean: 1, tip: 2 });
    keys('stormLattice', 5, [[-0.12, 'stormUp', 0.24], [0, 'stormDown62', 0.12, 'in'], [0.1, 'stormDownC62', 0.1, 'out'], [0.22, 'stormDownF', 0.12]]);

    // ---- Wisp Bolts: the three throws come 0.14 and 0.2 s apart, so the overhand throw's follow-through is the scoop
    // into the backhand; each throw 0.1 s (0.08), and the last carries her on down after the frost
    R(P, 'wbT1c62', 'wbT1', { lHx: -1, lHy: -1 });
    R(P, 'wbT3c62', 'wbT3', { lHx: -2, rHx: -1, bx: -1, lean: -1 });
    R(P, 'wbT3C62', 'wbT3', { lHx: 2, lHy: 1, rHx: 1, bx: 1, drop: 2, lean: 1, tip: 2 });
    keys('wispBolts', 3, [[-0.1, 'wbW1', 0.1], [0, 'wbT1c62', 0.1, 'in']]);
    keys('wispBolts', 4, [[-0.09, 'wbW2', 0.05, 'out'], [0, 'wbT2_lg', 0.09, 'in']]);
    keys('wispBolts', 5, [[-0.11, 'wbW3', 0.09], [0, 'wbT3c62', 0.11, 'in'], [0.09, 'wbT3C62', 0.09, 'out'], [0.22, 'wbT3F', 0.12]]);

    // ---- Spiral Weave: the five strands stay a volley (0.12 s apart, each a kick back); the knot is met short, thrown on
    // open, and she sinks under the five as they fall
    R(P, 'swOpen62', 'swOpen', { rHx: 2, lHx: -2, rHy: 2, lHy: 2, by: 2, tip: 2 });
    R(P, 'swOpenC62', 'swOpen', { rHx: -1, lHx: 1, rHy: -2, lHy: -2, by: -2, tip: -2, air: 1 });
    R(P, 'swOpenF62', 'swOpenF', { drop: 1, tip: 3, rHy: 3, lHy: 3, by: 3 });
    keys('spiralWeave', 5, [[-0.11, 'swPull', 0.3], [0, 'swGo', 0.11, 'in'], [0.05, 'swK', 0.05]]);
    keys('spiralWeave', 10, [[-0.11, 'swTw', 0.15], [0, 'swOpen62', 0.11, 'in'], [0.1, 'swOpenC62', 0.1, 'out'], [0.3, 'swOpenF62', 0.18]]);

    // ---- Tidemend: the water heaved up over her head is met short, carried on up onto her toes, and falls with her arms
    R(P, 'mnUp62', 'mnUp', { rHy: 3, lHy: 3, by: 3, air: -2 });
    R(P, 'mnUpC62', 'mnUp', { rHy: -1, lHy: -1, by: -2, air: 1, tip: -2 });
    R(P, 'mnOpen62', 'mnOpen', { drop: 0.4, rHy: 2, lHy: 2, by: 2, tip: 2 });
    keys('mend', 2, [[-0.11, 'mnG', 0.17], [0, 'mnUp62', 0.11, 'in'], [0.1, 'mnUpC62', 0.1, 'out'], [0.26, 'mnOpen62', 0.16, 'out']]);

    // ---- Fire Lark: thrown up in 0.1 s (0.08); while it flies she leans after it, and when it strikes she flings her hand
    // after it (she only watched); the opening is met short and carried on
    R(P, 'flWatch62', 'flWatch', { lHx: 2, lHy: -2, lean: 1, tip: -2 });
    R(P, 'flStrike62', 'flWatch', { lHx: 4, lHy: 1, lEx: 2, lean: 2, drop: 0.5, tip: 2 });
    R(P, 'flStrikeC62', 'flWatch', { lHx: 6, lHy: 2, lEx: 3, lean: 3, drop: 1, tip: 3 });
    keys('fireLark', 4, [[-0.64, 'flLift', 0.14], [-0.54, 'flToss', 0.1, 'in'], [-0.4, 'flTossF', 0.14, 'out'], [-0.11, 'flWatch62', 0.28], [0, 'flStrike62', 0.11, 'in'], [0.09, 'flStrikeC62', 0.09, 'out']]);
    R(P, 'flOpen62', 'flOpen', { lHx: -1, rHx: 1, by: 1 });
    along('flOpenC62', 'flPoint', 'flOpen', 0.35, { drop: 2, tip: 2, by: 1 });
    keys('fireLark', 5, [[-0.11, 'flPoint', 0.18], [0, 'flOpen62', 0.11, 'in'], [0.1, 'flOpenC62', 0.1, 'out'], [0.24, 'flOpenF', 0.12]]);

    // ---- Chain Spark: the three flings stay a burst (0.12 s apart); the push is met short and carried on down
    R(P, 'csPushF62', 'csPushF', { lHx: -2, bx: -1, lean: -1 });
    R(P, 'csPushC62', 'csPushH', { lHx: 1, bx: 1, drop: 2, lean: 1, tip: 3 });
    keys('chainSpark', 4, [[-0.11, 'csDraw', 0.3], [0, 'csFling', 0.11, 'in']]);
    keys('chainSpark', 7, [[-0.11, 'csPush', 0.09], [0, 'csPushF62', 0.11, 'in'], [0.1, 'csPushC62', 0.1, 'out'], [0.24, 'csPushH', 0.12]]);

    // ---- Hailbloom: the grip and snap, and the drag and the fall, each met short and carried on
    R(P, 'hbSnap62', 'hbSnap', { lHx: -2, bx: -1 });
    R(P, 'hbSnapC62', 'hbSnap', { lHx: 1, lHy: 1, bx: 1, drop: 0.5, lean: 1 });
    keys('hailbloom', 4, [[-0.11, 'hbGrip', 0.2], [0, 'hbSnap62', 0.11, 'in'], [0.1, 'hbSnapC62', 0.1, 'out']]);
    R(P, 'hbDown62', 'hbDown', { lHy: -2, by: -2, br: -4 });
    R(P, 'hbDownC62', 'hbDownF', { lHy: 1, by: 2, drop: 1.5, lean: 1, tip: 2 });
    keys('hailbloom', 5, [[-0.11, 'hbDrag', 0.22], [0, 'hbDown62', 0.11, 'in'], [0.1, 'hbDownC62', 0.1, 'out'], [0.22, 'hbDownF', 0.12]]);

    // ---- the way home: a little lower before she straightens (standing legs: the hips come down 2, not into a lunge)
    R(P, 'settle62', 'settle', { drop: 2.6, tip: 5, by: 1, lean: 1 });          // (a little bob, like a curtsy: the lunge legs for a moment)
    for (const id in MOVES) { const m = MOVES[id]; if (solo(id) && m.who === 'mage' && !SKIP.test(id) && m.tail) m.tail = m.tail.map(k => k[1] === 'settle' ? [k[0], 'settle62', k[2] + 0.04, ...k.slice(3)] : k); }
    if (typeof mageLegsSteady === 'function') mageLegsSteady();
  }

  // ================================================================ Tess
  // The draw is the wait: the bow comes up from below the line as she draws (the bow arm rising and levelling, the string
  // coming back to her face over the whole draw, her hips settling back), where before the bow was already up and level
  // and only the string hand moved. The release stays a snap (0.04 s: a string is fast). After it the bow arm drifts up
  // and the string hand is flung on back, and on the way home her knees give a little before she straightens.
  if (typeof ARCH_POSES !== 'undefined') {
    const P = ARCH_POSES, A = ARCH, FULLRE = /^full|Full/, LOOSE = /oose/, SKIP = /^rmLock/;
    const drawFrom = {}, after = {};
    // the bow arm below the line at the start of the draw: lower, tipped down, the string less far back, the hips forward
    // (and the bow arm bent, nearer her: it pushes the bow out at them as the string comes back, as an archer does)
    const low = n => drawFrom[n] || (drawFrom[n] = (R(P, n + '62', n, { lHy: 5, lEy: 3.5, lHx: -3, lEx: -2, wa: 14, drop: -0.5, lean: 0.5 }, { pull: Math.min(P[n].pull || 0, 0.35), glow: Math.min(P[n].glow || 0, 0.35) }), castWeigh(P, A, 0.5, [n + '62']), n + '62'));
    // after the loose: the bow arm drifts up, the bow tipping up, the string hand flung on back
    // (each shot's own follow-through carried on further the way it already went, so no two shots end alike)
    const cl = v => Math.max(-4, Math.min(4, v));
    const u = n => ((([...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) % 13) + 13) % 13) / 6 - 1;   // (-1..1, fixed per pose)
    // (the hold at full draw: the aim still creeping, each shot its own way (up, or in, or out), the hips settling. Its name
    // leaves out "full" so her blend moves it as one easy motion, not a second draw)
    const held = {}, hold = n => held[n] || (held[n] = R(P, n.replace(/full|Full/, 'aim') + 'H62', n, { lHx: 2.5 * u(n), lHy: -2.5 - 1.5 * u(n + 'h'), lEy: -1, wa: -4, drop: 0.5, tip: -1, lean: -0.5 }));
    const drift = (n, lo) => after[n] || (after[n] = R(P, n + '62', n, { lHx: cl(0.7 * (P[n].lHx - P[lo].lHx) + 3 * u(n + 'd')), lHy: cl(0.7 * (P[n].lHy - P[lo].lHy) - 4 - 2 * u(n + 'e')), lEy: -1.5, wa: -6,
      rHx: cl(0.7 * (P[n].rHx - P[lo].rHx) - 2), rHy: cl(0.7 * (P[n].rHy - P[lo].rHy)), rEx: -1.5 }));
    // the arrow taken from the quiver with the bow held lower, so the bow rises all the way from the nock to the full draw
    R(P, 'nock62', 'nock', { lHy: 6, lEy: 4, lHx: -2, lEx: -1, wa: 16 });
    const nk = K => K.map(k => k[1] === 'nock' ? [k[0], 'nock62', ...k.slice(2)] : k);
    for (const id in MOVES) {
      const m = MOVES[id];
      if (!solo(id) || m.who !== 'archer' || SKIP.test(id)) continue;
      if (m.lead) m.lead = nk(m.lead);
      m.blows.forEach((b, i) => {
        if (b.keys.some(k => k[1] === 'nock')) keys(id, i, nk(b.keys));
        const K = b.keys.slice();
        let changed = false;
        for (let j = 1; j < K.length; j++) {
          const k = K[j], d = K[j - 1], D = P[d[1]];
          // a draw: the key into the full draw is long (the wait), and the one before it has an arrow on the string
          if (FULLRE.test(k[1]) && k[2] >= 0.2 && k[0] < 0 && D && D.wk > 0.5 && !D.air && !P[k[1]].air && !FULLRE.test(d[1])) {
            K[j - 1] = [d[0], low(d[1]), ...d.slice(2)]; changed = true;
            // a long draw ends in the hold: the aim still creeping up and the hips still settling, not a dead stop
            // (and the draw starts the moment the bow is lowered: no stop between)
            if (k[2] >= 0.4) { K.splice(j, 1, [k[0] - 0.22, k[1], Math.max(k[2] - 0.22, k[0] - 0.22 - d[0]), ...k.slice(3)], [k[0], hold(k[1]), 0.22]); j++; }
          }
          // the follow-through after a loose
          if (d[0] === 0 && LOOSE.test(d[1]) && k[0] > 0 && k[3] === 'out' && P[k[1]] && P[k[1]].wk < 0.5 && !P[k[1]].air) { K[j] = [k[0], drift(k[1], d[1]), ...k.slice(2)]; changed = true; }
        }
        if (changed) keys(id, i, K);
      });
    }
    // the way home: the knees give a little first
    R(P, 'settle62', 'settle', { drop: 3.5, tip: 4, lHy: 2, lEy: 1, wa: 8 }); castWeigh(P, A, 0.45, ['settle62']);
    // (lower than she shot from, when she shot from low: a shot from a crouch or a knee is its own low point, held, and
    // she comes up out of it, so those keep the plain dip)
    for (const id in MOVES) { const m = MOVES[id]; if (!solo(id) || m.who !== 'archer' || SKIP.test(id) || !m.tail || !m.blows?.length) continue;
      const lb = m.blows[m.blows.length - 1], hk = lb.keys.find(k => k[0] === 0), hd = hk && P[hk[1]] ? P[hk[1]].drop || 0 : 0;
      let st = 'settle62';
      if (hd > 1 && hd + 1.5 <= 5.5) { st = 'settle62' + id; R(P, st, 'settle62', { drop: hd + 1.5 - P.settle62.drop }); }
      if (m.tail.some(k => k[1] === 'settle')) m.tail = m.tail.map(k => k[1] === 'settle' ? [k[0], st, k[2] + 0.04, ...k.slice(3)] : k);
      // (a way home straight to standing gets the dip on its way)
      else if (m.tail[m.tail.length - 1][1] === 'idle') { const [t, , x] = m.tail[m.tail.length - 1]; m.tail = m.tail.slice(0, -1).concat([[t - 0.45 * x, st, 0.55 * x], [t, 'idle', 0.45 * x]]); } }
  }

  // ---------------------------------------------------------------- nothing that plays has moved
  for (const id in ats) { const B = MOVES[id].blows; if (B.length !== ats[id].length || B.some((b, i) => b.at !== ats[id][i])) console.error('anim62-party: a hit moved in ' + id); }
})();
