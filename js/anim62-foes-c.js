'use strict';
// (plan 62, step 7: docs/plan/62-the-wait-and-the-finish.md) The people among the common foes, put through the seven
// checks: the Ash Walkers, the Bell Wardens, and the road's working people (the Rod-Bearer, the Gleaner, the Sackhead, the
// Quarry Ox, the Miller, the Road Ogre, the Netter, the Sawyers, the Keg-Runner, the Lamplighter, the Brazier, the
// Stilt-walker, the Hollow Mail, the Doorman, the Tamer, the Ash Painter). The Rival, the Stranger and the Ash Pilgrim are
// in js/anim62-foes-a.js; the Smith, the Storm Dancer, the Thorn Knight and the Lancer in -b.js. Behind ANIM62; ?kit=61
// shows them as plan 61 left them. Hits, guard windows, counts, damage and the moves' own plans never change (the guard
// in js/anim62-foes.js throws if one does): only poses, and when the keys that aren't hits set off.
//
// Common foes are many and their moves are short, so this is the clear faults only, with four tools used move by move:
//   rel     the release into a hit takes 0.10-0.18 s and starts as the coil before it arrives (no still gap, no snap);
//   carry   the weapon goes on past the hit: the pose after it carries the strike a little further the way it was going;
//   bottom  after the last hit the hips go lower than on the hit and than at the end, then rise home (feet stay put);
//   coil    a held pose before a hit becomes a slow coil: by the end of the hold the weapon is drawn further back and the
//           hips are lower, so the wait shows something (the release still sets off when it did).
// New poses are named after the pose and the move (laReel62b_tmFire: laReel, sunk, for Fire Whip), so two moves never
// share one. Each move's write-up is in docs/anim-pass/plan62-writeups.md.
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  const { warn, near, cp } = F62;
  const ARMS = ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'];
  // what strikes, per art: the arms and the held thing's angles (degrees, so they turn the short way)
  const ANG = { ashwalker: ['pa'], rodbearer: ['ra', 'la'], gleaner: ['ra', 'fa', 'sw'], bwtall: ['ba', 'bsw'], bwquick: ['wa', 'wb'],
    sackhead: ['pa'], quarryox: ['pa'], miller: ['ba', 'la'], ogre: ['ca'], netter: ['wa'], kegrunner: ['wa'],
    brazier: ['ra'], ashpainter: ['pa', 'pb'], tamer: [], lamplighter: ['wa', 'yw'] };
  const turn = d => ((d % 360) + 540) % 360 - 180;
  const PZ = art => ART[art].poses;
  const own = id => { const m = MOVES[id]; if (!m) return null;          // own copies of every key list (some are shared)
    if (m._c62) return m; m._c62 = true;
    if (m.lead) m.lead = cp(m.lead); if (m.tail) m.tail = cp(m.tail); if (m.cutTail) m.cutTail = cp(m.cutTail);
    for (const b of m.blows) if (b.keys) b.keys = cp(b.keys);
    return m; };
  const lastAt = m => Math.max(...m.blows.map(b => b.at));
  // the move as one line of keys in its own seconds: { abs, k, set(t) } (set puts the key at a time in the move's seconds)
  function flat(m) {
    const L = [], z = lastAt(m);
    for (const k of m.lead || []) L.push({ abs: k[0], k, base: 0 });
    for (const b of m.blows) for (const k of b.keys || []) L.push({ abs: b.at + k[0], k, base: b.at, hit: Math.abs(k[0]) < 1e-9 });
    for (const k of m.tail || []) L.push({ abs: z + k[0], k, base: z, tail: true });
    L.sort((a, b) => a.abs - b.abs || (a.tail ? 1 : 0) - (b.tail ? 1 : 0));
    for (const e of L) e.set = t => { e.k[0] = +(t - e.base).toFixed(4); e.abs = t; };
    return L;
  }
  const f0 = (L, c) => L[c].abs - (L[c].k[2] || 0);
  const start = (L, i) => Math.max(L[i].abs - (L[i].k[2] || 0), i ? L[i - 1].abs : -Infinity);

  // ---- rel: every hit of the move (or those at the times given) is reached in r seconds from where the coil before it
  // ends. A strike in two keys (speeding up, then carrying on evenly) counts as one.
  function rel(id, r = 0.12, only) {
    const m = own(id); if (!m) return warn('move', id);
    for (const b of m.blows) {
      if (only && !only.some(t => near(t, b.at))) continue;
      const L = flat(m); let i = L.findIndex(e => e.hit && near(e.abs, b.at) && e.k === (b.keys || []).find(k => Math.abs(k[0]) < 1e-9));
      if (i < 1) continue;
      let c = i;
      while (c > 0 && L[c].k[3] === 'lin' && (L[c - 1].k[3] === 'in' || L[c - 1].k[3] === 'lin') && !L[c - 1].hit && L[c - 1].abs >= start(L, c) - 1e-6 && b.at - start(L, c - 1) <= 0.25) c--;
      const p = L[c - 1]; if (!p || p.hit) continue;          // (straight after another hit: a run of blows, left as it is)
      const s0 = b.at - r;
      // the key the release begins from arrives at s0: later if it held still (its start is kept), earlier if it ran on
      // into the release (it starts when it did, so it moves faster), never before the key ahead of it
      // (a key that only holds the pose before it can set off from where that one arrived)
      const pp = L[c - 2], lo = pp ? pp.abs + 0.04 : -Infinity, hold = pp && pp.k[1] === p.k[1];
      const t = Math.max(s0, lo);
      let ps = hold ? pp.abs : start(L, c - 1);
      if (ps > t - 0.04) ps = Math.max(pp ? pp.abs : -Infinity, t - Math.max(0.04, p.k[2] || 0));
      if (Math.abs(t - p.abs) < 0.005 && Math.abs(f0(L, c) - t) < 0.005) continue;
      p.k[2] = +(t - ps).toFixed(4); p.set(t);
      // the release itself: the first key of the strike sets off at t
      const f = L[c]; f.k[2] = +(f.abs - t).toFixed(4);
    }
  }

  // ---- carry: after the hit at `at` the strike goes on: the pose straight after it is the hit carried on by k of the way
  // the strike came (arms and the held thing), reached by dt after the hit. Makes a new pose (..62c).
  function carry(id, art, at, k = 0.35, dt = 0.12) {
    const m = own(id); if (!m) return warn('move', id);
    const b = m.blows.find(b => near(b.at, at) && b.keys); if (!b) return warn(id, 'blow', at);
    const L = flat(m), i = L.findIndex(e => e.hit && near(e.abs, at)); if (i < 1) return warn(id, 'hit key', at);
    const P = PZ(art), H = P[L[i].k[1]];
    let j = i - 1; while (j > 0 && L[j].k[1] === L[i].k[1]) j--;
    const Pre = P[L[j].k[1]]; if (!H || !Pre) return warn(id, 'poses', at);
    const name = L[i].k[1] + '62c_' + id, d = {}, angs = ANG[art] || [];
    for (const c of [...ARMS, ...angs]) if (typeof H[c] === 'number' && typeof Pre[c] === 'number') d[c] = (angs.includes(c) ? turn(H[c] - Pre[c]) : H[c] - Pre[c]) * k;
    if (!P[name]) F62.pose(art, name, L[i].k[1], d);
    // the key after the hit in this blow: its pose becomes the carry if it is (nearly) the hit's own; else a key is put in
    const nx = b.keys.find(q => q[0] > 1e-9);
    if (nx && nx[1] === L[i].k[1]) { nx[1] = name; if ((nx[2] || 0) < nx[0] * 0.5) { nx[2] = nx[0]; nx[3] = 'out'; } return; }          // (a hold of the hit: it now carries on over the hold)
    if (nx && nx[0] <= dt + 0.02) { nx[1] = name; return; }
    const N = L[i + 1]; if (N && N.abs < at + dt + 0.04) dt = Math.max(0.06, N.abs - at - 0.04);
    F62.add(b.keys, dt, name, dt, 'out');
  }

  // ---- bottom: after the last hit, the first key of the way home (or `which`, a time in the tail) is made dh lower than
  // both the hit and the end (it sinks into it in `sink` s, easing out); the keys after it rise home as before.
  // (ch: the hips' channel and which way is down: drop +, the Doorman's and the Hollow Mail's by -, the Stilt-walker's hip -)
  const HIPS = { doorman: ['by', -1], hmail: ['by', -1], stilt2: ['hip', -1] };
  function bottom(id, art, dh = 3, which, sink) {
    const m = own(id); if (!m || !m.tail || !m.tail.length) return warn(id, 'tail');
    const P = PZ(art), L = flat(m), z = lastAt(m), hitK = L.find(e => e.hit && near(e.abs, z));
    const endK = m.tail[m.tail.length - 1], k = which == null ? m.tail[0] : m.tail.find(q => near(q[0], which));
    if (!hitK || !k) return warn(id, 'bottom keys');
    const [ch, sg] = HIPS[art] || ['drop', 1], dr = q => (P[q] && typeof P[q][ch] === 'number' ? sg * P[q][ch] : 0);
    const target = Math.max(dr(hitK.k[1]), dr(endK[1])) + dh, name = k[1] + '62b_' + id;
    if (!P[name]) F62.pose(art, name, k[1], {}, { [ch]: sg * Math.max(dr(k[1]), target) });
    const i = m.tail.indexOf(k), prevT = i ? m.tail[i - 1][0] : Math.max(0, ...m.blows.filter(b => near(b.at, z)).flatMap(b => (b.keys || []).map(q => q[0])));
    k[1] = name;
    if (sink || (k[2] || 0) < 0.12) { k[2] = +Math.min(sink || 0.3, Math.max(0.1, k[0] - prevT)).toFixed(4); k[3] = 'out'; }
  }

  // ---- coil: a pose held still before a hit (two keys of the same pose, the second arriving in no time) becomes a coil:
  // the second is the pose drawn on back away from the hit by k and dh lower, reached over the whole hold.
  function coil(id, art, k = 0.3, dh = 1.5, only) {
    const m = own(id); if (!m) return warn('move', id);
    const P = PZ(art), L = flat(m), angs = ANG[art] || [];
    for (let i = 1; i < L.length; i++) {
      const e = L[i], p = L[i - 1];
      if (e.hit || e.k[1] !== p.k[1] || (e.k[2] || 0) > 0.02 || e.abs - p.abs < 0.2) continue;
      if (only && !only.some(t => near(t, e.abs))) continue;
      const h = L.slice(i + 1).find(q => q.hit); if (!h) continue;
      const A = P[e.k[1]], H = P[h.k[1]]; if (!A || !H) continue;
      const name = e.k[1] + '62w_' + id, d = {};
      for (const c of [...ARMS, ...angs]) if (typeof A[c] === 'number' && typeof H[c] === 'number') d[c] = (angs.includes(c) ? turn(A[c] - H[c]) : A[c] - H[c]) * k;
      if (typeof A.drop === 'number') d.drop = dh;
      if (!P[name]) F62.pose(art, name, e.k[1], d);
      const was = e.k[1]; e.k[1] = name; e.k[2] = +(e.abs - p.abs).toFixed(4); e.k.length = 3;
      // (keys after it that only hold the same pose stay on the coil, so the body doesn't snap back before the release)
      for (let j = i + 1; j < L.length && !L[j].hit && L[j].k[1] === was; j++) L[j].k[1] = name;
    }
  }
  // ---- glide: a key before a hit that waits still after the one before it arrives (min s or more) sets off as that one
  // arrives, so the body moves through the whole wait instead of holding and then jumping
  function glide(id, min = 0.2, only) {
    const m = own(id); if (!m) return warn('move', id);
    const L = flat(m), hits = L.filter(e => e.hit).map(e => e.abs);
    for (let i = 1; i < L.length; i++) {
      const e = L[i], p = L[i - 1];
      if (e.hit || e.tail || (only && !only.some(t => near(t, e.abs)))) continue;
      if (!hits.some(h => h > e.abs && h - e.abs < 1.2)) continue;
      if (start(L, i) - p.abs >= min) e.k[2] = +(e.abs - p.abs).toFixed(4);
    }
  }
  // ---- look: a new pose for one move only, made from another (d added, set put), swapped in for the old one in that move
  function look(id, art, from, name, d, set, part) {
    const m = own(id); if (!m) return warn('move', id);
    if (!PZ(art)[name]) F62.pose(art, name, from, d, set || {});
    const sw = K => { for (const k of K) if (k[1] === from) k[1] = name; };
    if (part == null || part === 'lead') sw(m.lead || []);
    for (const b of m.blows) if (part == null || (typeof part === 'number' && near(b.at, part))) sw(b.keys || []);
    if (part == null || part === 'tail') sw(m.tail || []);
  }
  // (step 8 uses these too: a new art adds its angle channels to ANG and, if its hips are not castRig's drop, to HIPS)
  window.F62c = { rel, carry, bottom, coil, glide, look, flat, own, ANG, HIPS };

  // ================================================================ the Ash Walkers (the glaive; 'ash' temperament)
  // Strike the Match: the coil runs on until the drag-under sets off (no still 0.2 s); after the cut she sinks into it
  rel('awMatch', 0.14); bottom('awMatch', 'ashwalker', 3);
  // Windmill: the step runs on into the first cut; she settles low after the second
  rel('awMill', 0.12); bottom('awMill', 'ashwalker', 3);
  // Ditch Leap: the kick and the rip each take 0.11 s, not a snap; a low landing after the rip
  rel('awVault', 0.11); bottom('awVault', 'ashwalker', 3);
  // Ash Curtain: the shade pose runs on until the burst
  rel('awCurtain', 0.14); bottom('awCurtain', 'ashwalker', 3);
  // Herder's Hook: the reach and the chop each 0.11-0.12 s; the lift runs on into the chop
  rel('awHook', 0.12); bottom('awHook', 'ashwalker', 3);
  // Come By: the call and the sit are coils (she draws the glaive back while she waits), the first pass's release runs on
  coil('awRide', 'ashwalker', 0.25, 1.5); rel('awRide', 0.14, [2.75]);

  // ================================================================ the Rod-Bearer
  // Call Down: the aim held up still, then a 0.03 s zap; now the rod comes down to them in 0.1 s; a low point after
  rel('rbCall', 0.1); bottom('rbCall', 'rodbearer', 3);
  // Wire Whip: the crack and the jolt each take 0.11 s; he sinks as he reels it in
  rel('rbWhip', 0.11); bottom('rbWhip', 'rodbearer', 3);
  // Ground Fault: the bow between strikes was held 0.45 s, then stabbed down in 0.05; now the bow goes on down the whole time
  rel('rbFault', 0.12);
  // Golf swing: the turn runs into the hit; he settles low after it
  rel('rbSwing', 0.11); bottom('rbSwing', 'rodbearer', 3);

  // ================================================================ the Gleaner
  rel('glSnatch', 0.1); rel('glJab', 0.1); bottom('glPick', 'gleaner', 3);

  // ================================================================ the Bell Wardens (the tall one; the quick one)
  bottom('bwToll', 'bwtall', 3);
  rel('bw2Pend', 0.12); bottom('bw2Pend', 'bwtall', 3);
  bottom('bwPeal', 'bwtall', 3);
  bottom('bw2Shelt', 'bwtall', 3);
  // Ring Out opened with the same strike as Bell Patter; now its first bell comes from higher, over the shoulder
  look('bw2Ring', 'bwquick', 'p1A', 'p1A62u', { wa: 45, rHy: -6, rHx: -2 }, null, 0.95);          // (wa: -165 behind her, now -120, up over her shoulder)
  rel('bw2Ring', 0.1); bottom('bw2Ring', 'bwquick', 3);
  rel('bwPatter', 0.1); carry('bwPatter', 'bwquick', 1.16); carry('bwPatter', 'bwquick', 2.08); bottom('bwPatter', 'bwquick', 3);
  // Wrong Note: between notes she stood 0.5 s still; now she draws back through the whole beat and sings out in 0.12 s
  for (const t of [1.9, 2.7, 3.5, 4.3, 5.1]) carry('bw2Wrong', 'bwquick', t, 0.8);
  glide('bw2Wrong', 0.2); rel('bw2Wrong', 0.12); bottom('bw2Wrong', 'bwquick', 3);
  rel('bw2Last', 0.12);

  // ================================================================ the Sackhead, the Quarry Ox, the Miller
  bottom('sqFling', 'sackhead', 3);
  rel('sqGrind', 0.1);
  bottom('qxSpin', 'quarryox', 3);
  bottom('qxDrive', 'quarryox', 3);
  rel('qxButt', 0.1); bottom('qxButt', 'quarryox', 3);
  carry('mlDrop', 'miller', 2.7); bottom('mlDrop', 'miller', 3);
  rel('mlLever', 0.12); carry('mlLever', 'miller', 1.5); bottom('mlLever', 'miller', 3);

  // ================================================================ the Road Ogre (heavy)
  // Nail Driver: the club went up and held there before each blow; now it keeps rising until it comes down. A long sink after
  rel('ogDrive', 0.12); bottom('ogDrive', 'ogre', 4);
  bottom('ogSweep', 'ogre', 4);
  rel('ogBat', 0.11); bottom('ogBat', 'ogre', 4);
  // ================================================================ the Netter
  bottom('ntCast', 'netter', 3);
  rel('ntHaul', 0.12);
  rel('ntGig', 0.11); bottom('ntGig', 'netter', 3);
  // ================================================================ the Sawyers (two on one saw; the drawing is two bodies, so no one hip height)
  rel('syCross', 0.14); rel('syTimber', 0.12);
  // ================================================================ the Keg-Runner
  glide('krRoll', 0.2); bottom('krRoll', 'kegrunner', 3);
  carry('krRide', 'kegrunner', 2.4, 0.5); bottom('krRide', 'kegrunner', 3);
  // ================================================================ the Lamplighter
  carry('wickSnuff', 'lamplighter', 2.3); bottom('wickSnuff', 'lamplighter', 3);
  // House Rules: each sweep of the pole took 0.2-0.3 s and then stopped dead; now 0.14, carrying on past them
  rel('wickRules', 0.14); for (const t of [2.4, 2.86, 3.32]) carry('wickRules', 'lamplighter', t, 0.4);
  F62.edit('wickRules', 3.78, K => F62.swap(K, 'ruSweepC', 'ruSweepC62c_wickRules')); bottom('wickRules', 'lamplighter', 3);          // (the last sweep stays carried on)
  // Light the Way: the touch held still 0.6 s; now he bends on into it while the light gathers
  coil('wickWay', 'lamplighter', 0.25, 3); carry('wickWay', 'lamplighter', 2.5, 0.4); bottom('wickWay', 'lamplighter', 3);

  // ================================================================ the Brazier
  // Pour: a low point after the pour (the held tip is the pour itself, so it stays)
  glide('bzPour', 0.2); bottom('bzPour', 'brazier', 3);
  rel('bzCough', 0.1); rel('bzWalk', 0.1); bottom('bzWalk', 'brazier', 3);
  // Offering: the first gift is handed on in 0.14 s instead of 0.22, and he kneels lower after the last
  glide('bzOffer', 0.2); rel('bzOffer', 0.14); bottom('bzOffer', 'brazier', 3);
  // ================================================================ the Stilt-walker (his hips are his height on the stilts)
  rel('stiltStride', 0.13); bottom('stiltStride', 'stilt2', 3);
  carry('stiltPole', 'stilt2', 2.5, 0.4); bottom('stiltPole', 'stilt2', 3);
  rel('stiltFeet', 0.1); carry('stiltFeet', 'stilt2', 1.75, 0.4); bottom('stiltFeet', 'stilt2', 3);
  coil('stiltShoe', 'stilt2', 0.25, 0); bottom('stiltShoe', 'stilt2', 3);
  // ================================================================ the Doorman (his hips: by)
  bottom('dmanSlam', 'doorman', 3); bottom('dmanDraft', 'doorman', 3);
  // (the Hollow Mail's last cut: three keys, 0.2 s; now 0.17)
  F62.edit('hmailOrder', 3.42, K => F62.key(K, -0.11, 'hlCutA', null, 0.06)); bottom('dmanKnock', 'doorman', 3); rel('dmanRide', 0.12);
  // ================================================================ the Tamer
  rel('tmLash', 0.12); carry('tmLash', 'tamer', 1.34, 0.4); bottom('tmLash', 'tamer', 3);
  bottom('tmFire', 'tamer', 3); rel('tmDance', 0.1);
  // ================================================================ the Ash Painter
  bottom('apFuse', 'ashpainter', 3);
  rel('apDots', 0.1); bottom('apDots', 'ashpainter', 3);
  glide('apCloth', 0.2); bottom('apCloth', 'ashpainter', 3);
  bottom('apSky', 'ashpainter', 3);
})();

// (plan 62, the sword jumps) The rival's blade no longer flips from in front of him to behind in one frame when it passes
// straight down: it turns through (js/cast.js castFloorTurn). His resting poses with the point down past the floor (34 of
// them, all forward) are set just outside that turn, so they draw exactly as before: the long blade along the floor.
if (typeof ANIM62 !== 'undefined' && ANIM62 && typeof ART !== 'undefined' && ART.rivalGC && typeof castFloorTurn === 'function') (() => {
  const A = ART.rivalGC;
  for (const p of Object.values(A.poses)) {
    if (p.plant) continue;
    const q = Object.assign({}, A.rest, p), G = rvRig(q), need = (-1.5 - G.hand.y) / RV_BLADE;
    if (need <= 0.05 || Math.sin(q.wa * D2R) <= need) continue;
    const lim = Math.asin(clamp(need, -1, 1)) / D2R, c = ((q.wa % 360) + 360) % 360, off = c - 90, W = Math.min(28, 90 - lim);
    if (Math.abs(off) >= W) continue;
    p.wa = q.wa + ((off > 0 ? 90 + W + 0.5 : 90 - W - 0.5) - c);
  }
})();
