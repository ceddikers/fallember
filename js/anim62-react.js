'use strict';
// (plan 62, step 10: docs/plan/62-the-wait-and-the-finish.md) The party's reactions, their fall when knocked out and their
// rise, put through the checks. Behind ANIM62 (js/fx.js); ?kit=61 shows them as plan 61 left them. Nothing that plays
// changes: a reaction lasts as long as it did, slides as far (dx, dy, dz) and starts when it did. Only its poses.
//
// What was wrong (tools/motion62.html &react=1, the pose alone, sampled 60 times a second):
//  - every reaction froze its pose for 0.18 to 0.37 s while the body slid: a doll pushed along the floor. A guard held
//    still from the press to the end, a hurt held the hurt pose, a dodge held the hop all through the air;
//  - nothing gave at the knees: a blow taken, blocked or landed from a dodge never got lower than where it began or ended;
//  - a knock-out was one straight 0.4 s slide into the kneel, and getting up was the 0.2 s blend back to standing.
// Now each one keeps moving the whole time, and goes lower before it comes back: a block gives a little more after the
// blow and sinks, a hurt is carried on past the hurt pose and sinks before it stands, a dodge tucks in the air and lands
// low, a knock-out buckles, hits the floor lower than the kneel and settles into it, and getting up pushes down first.
//
// The in-between poses are made from each fighter's own idle and reaction poses (so nobody's look changes): further along
// the line from the idle to the pose, or part of the way, and the hips lower. Angles (the blade, the bow, the book) are
// never pushed past where the pose has them (plan 63's lesson: pushed like a place, a blade spun round).
const PFALL62 = (() => {
  const on = typeof ANIM62 !== 'undefined' && ANIM62;
  const ANG = new Set(['wa', 'wb', 'ca', 'br', 'pa', 'pb', 'ra', 'la', 'sw', 'rt', 'bYaw', 'bPitch']);
  // a new pose: from base toward pose by k (past it when k > 1, angles kept at the pose's), the hips lower by low
  // (angFrom: the angles taken from that pose instead, so a blade doesn't swing through straight down and back for nothing)
  function mk(A, name, base, pose, k, low, angFrom) {
    const I = A.poses[base], P = A.poses[pose];
    if (!I || !P) return false;
    const o = Object.assign({}, P);
    for (const c in P) if (typeof P[c] === 'number' && typeof I[c] === 'number') o[c] = ANG.has(c) && k > 1 ? P[c] : I[c] + (P[c] - I[c]) * k;
    if (angFrom && A.poses[angFrom]) for (const c of ANG) if (typeof A.poses[angFrom][c] === 'number') o[c] = A.poses[angFrom][c];
    if (low) { if ('sth' in A.poses.idle) { o.sth = (o.sth || 0) - low; o.crouch = (o.crouch || 0) + low * 1.5; } else o.drop = (o.drop || 0) + low; }
    A.poses[name] = o; return true;
  }
  const PARTY = ['hero', 'duelist', 'archer', 'healer', 'mage'];
  const NAMES = {};          // every pose made here, and the pose it stands in for on a drawing that lacks it
  if (on) {
    const arts = new Set();
    for (const k of PARTY) { const K = KITS[k]; if (!K) continue; for (const an of [K.art, K.art + 'GC']) if (ART[an] && ART[an].poses && ART[an].poses.idle) arts.add(an); }
    for (const an of arts) {
      const A = ART[an], m = (name, base, pose, k, low, af) => { if (mk(A, name, base, pose, k, low, af)) NAMES[name] = pose; };
      m('guard62t', 'idle', 'guard', 1.12, 3);          // the guard tightening as the blow comes
      m('guard62s', 'idle', 'guard', 0.35, 0.5);         // and on its way home
      m('guard62e', 'idle', 'guard', 0.12, 0);           // and nearly there (the last step home is a small one)
      m('braced62c', 'idle', 'braced', 1.15, 2.5);       // the block: the blow drives it on, lower
      m('hurt62c', 'idle', 'hurt', 1.2, 1);              // the hurt carried on past the hurt pose
      m('hurt62lo', 'idle', 'hurt', 0.6, 4);             // then down before standing
      m('hop62t', 'idle', 'hop', 1.12, 0);               // the dodge: tucked in the air
      m('land62lo', 'idle', 'hop', 0.9, 5.5);              // and landing low (from the hop: built from the guard, his sword whipped across)
      m('kneel62lo', 'idle', 'kneel', 1, 2.5);           // knocked out: the floor, lower than the kneel
      m('rise62lo', 'idle', 'kneel', 1, 3);            // getting up: a push down first
      m('rise62m', 'idle', 'kneel', 0.4, 0);             // half way up
      if (A.poses.flinch63) { m('flinch62c', 'idle', 'hurt', 0.6, 3.2, 'flinch63'); m('thrown62c', 'idle', 'hurt', 1.35, 5); }
    }
    // the same timings for all five (the slide each one has is kept), with poses that keep moving
    const keys = (kind, K) => { if (REACT[kind]) REACT[kind] = Object.assign({}, REACT[kind], { keys: K }); };
    keys('guard', [[0, 'idle'], [0.07, 'guard'], [0.38, 'guard62t'], [0.44, 'guard62s'], [0.47, 'guard62e'], [0.5, 'idle']]);
    keys('braced', [[0, 'braced'], [0.12, 'braced62c'], [0.3, 'guard'], [0.38, 'guard62s'], [0.43, 'guard62e'], [0.46, 'idle']]);
    keys('hurt', [[0, 'hurt'], [0.12, 'hurt62c'], [0.3, 'hurt62lo'], [0.56, 'idle']]);
    keys('dodge', [[0, 'idle'], [0.07, 'hop'], [0.2, 'hop62t'], [0.31, 'land62lo'], [0.46, 'guard'], [0.6, 'guard62s'], [0.72, 'idle']]);
    if (REACT.flinch63 && NAMES.flinch62c) keys('flinch63', [[0, 'flinch63'], [0.12, 'flinch62c'], [0.36, 'idle']]);
    if (REACT.thrown63 && NAMES.thrown62c) keys('thrown63', [[0, 'thrown63'], [0.2, 'thrown62c'], [0.46, 'recover63'], [0.86, 'idle']]);
    REACT.rise62 = { life: 0.6, keys: [[0, 'kneel'], [0.14, 'rise62lo'], [0.36, 'rise62m'], [0.6, 'idle']] };
    // (a drawing that plays one of these and lacks a pose made here gets the pose it stands in for, so no key names a pose
    // a drawing lacks)
    for (const A of Object.values(ART)) {
      if (!A || !A.poses) continue;
      for (const n in NAMES) if (!A.poses[n] && A.poses[NAMES[n]]) A.poses[n] = A.poses[NAMES[n]];
    }
  }
  // the knock-out (view.js plays it for the party, from the pose they were drawn in): they buckle into the hurt, hit the
  // floor lower than the kneel and settle into it
  const fall = A => ({ life: 0.62, at(t, from) {
    const P = A.poses, R = Object.assign({}, P[A.rest], from || {}), H = Object.assign({}, R, P.hurt || {}), D = P.kneel || P.down || P[A.rest];
    const L = P.kneel62lo || D, seg = (a, b, u) => poseMix(a, b, smooth(u));
    if (t < 0.12) return seg(R, H, t / 0.12);
    if (t < 0.42) return seg(H, Object.assign({}, R, L), (t - 0.12) / 0.3);
    return seg(Object.assign({}, R, L), Object.assign({}, R, D), (t - 0.42) / 0.2);
  } });
  const rise = A => ({ life: REACT.rise62 ? REACT.rise62.life : 0.2, at: t => View.reactAt({ art: A, react: { kind: 'rise62', t0: 0 } }, t).p });
  return { on, mk, fall, rise, NAMES };
})();
