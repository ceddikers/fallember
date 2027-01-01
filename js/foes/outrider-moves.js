'use strict';
// THE OUTRIDER (docs/plan/56-three-more-secret-bosses.md, section 3): her rule, her kit, and the moves she makes from the saddle.
// Her body and the gaits: js/foes/outrider.js. Dust, trails and sounds: outrider-fx.js. Everything of hers starts with ou.
//
// HER RULE. Two targets on one body.
//   her        She has the health. At a Gallop, close blows on her do half (arrows and spells do all of it).
//   the horse  A unit of its own (kind outhorse) that never takes a turn. Its health bar is its Wind. At empty it is winded: the gait
//              drops to a Walk, she takes OU_TIRED more damage and is dazed twice as fast, and her next turn goes on letting it rest.
// u.gait 0 Walk, 1 Canter, 2 Gallop: up one as each of her turns starts (not the first, and not the one after a rest), down to a Walk when
// she is dazed. Her blows do OU_GK of their damage at each gait. A lance pass guarded CLEAN costs the horse Wind; at a Gallop, a lot of it.
//
//   ouPass   Pass    out to the edge of the stage, the lance comes down, and through one fighter. From a Canter the horse kicks back as it goes
//                    by. At a Gallop she wheels behind them and comes through again (1, 2 or 3 hits)
//   ouRear   Rear    the horse goes up over one fighter, and its fore feet come down one after the other (1.85, 2.5)
//   ouRing   Ring    round the whole party inside a wall of dust; out of it, the butt of the lance, once for each of them, in any order
//   ouHeels  Heels   the horse turns its back on one fighter and kicks (1.95). Not blocked CLEAN, their next turn comes later
//   ouRest   Breather   the horse is winded: she lets it stand. No damage
//
// SHE RIDES TO WHOEVER SHE HITS. ouCourse lays the whole ride down as one line across the floor, from where she stands and back to it;
// ouWay says where on it she is and how far the horse has gone, so its feet stay where they come down (ouMoving).

const OU_GK = [1, 1.2, 1.45], OU_TIRED = 1.6, OU_CLOSE = 0.5, OU_MORE = 1.2, OU_COST = { pass: 0.12 }, OU_LATE = 0.35, OU_HALF = 0.5, OU_SPENT = 1;
const ouIs = u => !!u && u.kind === 'outrider', ouHorseIs = u => !!u && u.kind === 'outhorse';
const ouOf = F => F.units.find(ouIs) || null, ouHorseOf = F => F.units.find(ouHorseIs) || null;
const ouGaitOf = u => (u && u.gait) || 0;

// ---------------------------------------------------------------- poses for the moves (adv 1: the course says where she is)
if (typeof ouPose === 'function') {          // (the tools that only fight load this without her body)
  const P = (n, base, o) => ouPose(n, Object.assign({}, base ? OU_POSES[base] : {}, o, { adv: 1 }));
  // riding out, looking back at the one she has picked; the lance coming down; couched; driven; and lifted clear as she goes by
  P('gGo', 'ride', { wa: -66, lean: 4 }); P('gBack', 'ride', { wa: -70, face: 2, tip: -10, lean: 0 });
  P('gDown', 'ride', { lean: 5, tip: 6, rEx: -7, rEy: -39, rHx: 2, rHy: -39, wa: -24, lg: 18, wd: 0.8 });
  P('gLance', 'couch', { lean: 8, tip: 14, rEx: -8, rEy: -38, rHx: 0, rHy: -36, wa: 13, lg: 18, wd: 1 });
  P('gHit', 'couch', { lean: 11, tip: 16, rEx: -2, rEy: -36, rHx: 7, rHy: -35, wa: 14, lg: 18, wd: 1 });
  P('gThru', 'couch', { lean: 2, tip: 4, rEx: -8, rEy: -38, rHx: -3, rHy: -42, wa: -58, lg: 20, wd: 1 });
  // the buck: the quarters go up over the fore feet, both hind feet out behind
  P('gKick0', 'ride', { lean: 4, tip: 8, wa: -74, hr: -4, hy: 3, nhx: 8, fhx: 9, nfx: 4, ffx: 2, nk: -4, hk: 10, er: 1 });
  P('gKick', 'ride', { lean: -11, tip: -14, rHx: 0, rHy: -44, rEx: -8, rEy: -40, wa: -98, hr: 15, hy: 1, nhk: 1, fhk: 1, nfx: -2, ffx: -4, nk: 26, hk: -8, er: 1, wd: 0.5 });
  P('gKickB', 'ride', { lean: -5, tip: -4, wa: -84, hr: 6, hy: 1, nhk: 0.35, fhk: 0.25, nhu: 8, fhu: 6, nhx: 2, fhx: 0, nfx: -6, ffx: -8, nk: 18, hk: 0, er: 0.6, wd: 0.5 });
  P('gWheel', 'ride', { lean: -3, tip: 2, wa: -80, face: 1 }); P('gHome', 'ride', { wa: -76, lean: 1 }); P('gStand', 'idle', {});
  // the rear, and one fore foot at a time out of it
  P('rStop', 'stop', { hr: -13 }); P('rUp', 'rear', { hr: -44 }); P('rUpB', 'rear', { hr: -47, lean: 11, tip: 12, nk: 12, hk: 24 });
  P('rHitA', 'rear', { hr: -27, hy: 4, lean: 7, tip: 16, nfk: 1, nk: 26, hk: 6, er: 1, wa: -100, nhx: 7, fhx: 10 });
  P('rHitB', 'land', { hr: 5, hy: 5, lean: 6, tip: 18, nfx: 9, ffx: 12, nhx: 6, fhx: 8, nk: 26, hk: 2, er: 1, wa: -82 });
  // round the ring: the lance reversed, its butt low in front of her; drawn back; and struck forward
  P('nRide', 'ride', { lean: 4, tip: 6, rEx: -7, rEy: -38, rHx: 1, rHy: -40, wa: -150, lg: 30, wd: 0.9 });
  P('nWind', 'ride', { lean: -4, tip: 2, rEx: -10, rEy: -40, rHx: -7, rHy: -44, wa: -163, lg: 34, wd: 0.9 });
  P('nHit', 'ride', { lean: 12, tip: 18, rEx: 1, rEy: -37, rHx: 9, rHy: -37, wa: -158, lg: 46, wd: 0.9 });
  P('nThru', 'ride', { lean: 8, tip: 10, rEx: -6, rEy: -35, rHx: 2, rHy: -33, wa: -176, lg: 42, wd: 0.9 });
  // its back turned: she looks round behind her, its ears go flat, the hind feet come up under it; and both go
  P('hLook', 'idle', { lean: -2, tip: -12, face: 2, wa: -84, nk: 2, hk: 12, er: 0.7, nhx: 3, fhx: 4 });
  P('hCoil', 'idle', { lean: 6, tip: 4, face: 2, wa: -78, hr: -9, hy: 5, nhx: 11, fhx: 12, nk: -6, hk: 16, er: 1, lHx: 14 });
  P('hKick', 'gKick', { hr: 21, lean: -15, tip: -10, nk: 36, hk: -10, nfx: 1, ffx: -2, wd: 0.3 }); P('hKickB', 'gKickB', { nfx: 2, ffx: 0, wd: 0.2 });
  // winded: the head low, the legs apart, and she sits forward off its back
  ouPose('wBlow', Object.assign({}, OU_POSES.pat, { nk: 44, hk: -2, er: 0.5, hy: 2, nfx: 4, ffx: 6, nhx: -5, fhx: -3, lean: 8, tip: 20 }));
  ouPose('wBlowB', Object.assign({}, OU_POSES.wBlow, { adv: 1 })); ouPose('wUp', Object.assign({}, OU_POSES.pat, { adv: 1, nk: -4, hk: 14, er: 0 }));
}
// ---------------------------------------------------------------- the ride
// P: where she is, { t, x, y }, t from the move's start. turns: [from, how long, 1 facing the party or -1 away from it]. Times after the last blow come
// from ouAfter, by what that blow was; she is home as it runs out
const OU_AFTER = { lance: 2.75, kick: 2.5, back: 1.35, rear: 1.65, ring: 1.35, ringFar: 2.15, heels: 1.55, tramp: 2.4, cut: 2.3, turn: 2.1 };
const OU_PASS_R = 57, OU_KICK_R = 41, OU_REAR_R = 36, OU_RING_R = 47, OU_TRAMP_R = 36, OU_STAY = { x: 548, y: 262 };          // (OU_STAY: where the horse stands when she isn't on it)
const ouAfter = (a, b) => (a.ouThrown ? 2.75 : OU_AFTER[b.def.ou]);
const ouLaneY = y => clamp(y, 222, 344);
const OU_LAP = 1.6, ouRingAt = (C, th) => ({ x: C.x + 116 * Math.cos(th * (Math.PI / 180)), y: ouLaneY(C.y - 56 * Math.sin(th * (Math.PI / 180))) });
const ouRingT = th => 0.35 + th / 360 * OU_LAP;
function ouCourse(a) {
  const H = a.actor, home = { x: H.x, y: H.y }, B = a.done ? a.blows.slice(0, a.bi) : a.blows, n = B.length, L = B.map(b => b.L - a.t0), U = B.map(b => b.tgt || a.target), P = [{ t: 0, x: home.x, y: home.y }], turns = [], last = n ? L[n - 1] : 0;
  const fin = a.ouThrown ? OU_STAY : home;          // (step 9: thrown, the horse goes on without her and stops further back)
  const at = (t, x, y) => P.push({ t, x, y: ouLaneY(y) }), id = a.id, T = U[0] || a.target, E = last + (n ? ouAfter(a, B[n - 1]) : 0), back = () => { at(E - 0.16, fin.x - 3, fin.y); at(E, fin.x, fin.y); turns.push([E - 0.34, 0.32, 1]); };
  if (id === 'ouPass') {
    const Y = T.y + 4, L1 = L[0] || a.move.blows[0].at, run = a.ouG > 1 ? 0.82 : 1.14;
    turns.push([0.02, 0.3, -1], [L1 - run - 0.46, 0.36, 1]);
    at(0.32, home.x + 16, home.y - 4); at(L1 - run - 0.46, 574, lerp(home.y, Y, 0.3) - 16); at(L1 - run - 0.22, 592, lerp(home.y, Y, 0.7) - 8); at(L1 - run, 574, Y); at(L1, T.x + OU_PASS_R, Y);
    if (n === 1) { at(L1 + 0.46, T.x - 48, Y); at(L1 + 0.78, T.x - 104, Y - 8); at(L1 + 1.0, T.x - 116, Y - 20); at(L1 + 1.26, T.x - 92, Y - 30); turns.push([L1 + 0.84, 0.34, -1]); back(); }
    if (n > 1) {
      const K = L[1]; at(K, T.x - OU_KICK_R, Y); at(K + 0.2, T.x - OU_KICK_R - 12, Y);
      if (n === 2) { at(K + 0.52, T.x - 100, Y - 6); at(K + 0.76, T.x - 112, Y - 18); at(K + 1.02, T.x - 88, Y - 30); turns.push([K + 0.6, 0.34, -1]); back(); }
      else { const Z = L[2]; at(K + 0.62, T.x - 166, Y - 7); at(K + 0.84, T.x - 186, Y - 12); at(K + 1.06, T.x - 168, Y - 5); at(Z, T.x - OU_PASS_R, Y); at(Z + 0.3, T.x + 44, Y); if (a.ouThrown) at(Z + 0.95, 432, 246); turns.push([K + 0.68, 0.34, -1]); back(); }
    }
  } else if (id === 'ohKick') {          // (loose, step 9: past them at a canter, and both hind feet back at them)
    const Y = T.y + 4, K = L[0] || a.move.blows[0].at; at(0.34, home.x - 8, home.y); at(K - 0.62, T.x + 84, Y); at(K, T.x - OU_KICK_R, Y); at(K + 0.2, T.x - OU_KICK_R - 12, Y); at(K + 0.52, T.x - 100, Y - 6); at(K + 0.76, T.x - 112, Y - 18); at(K + 1.02, T.x - 88, Y - 30); turns.push([K + 0.6, 0.34, -1]); back();
  } else if (id === 'ohTrample') {          // (one long loop through all of them, from one side and then the other)
    at(0.34, home.x - 8, home.y); let s = -1; U.slice(0, Math.max(1, n)).forEach((h, i) => {
      const K = L[i] || a.move.blows[0].at, Y = h.y + 3, nx = i + 1 < n && U[i + 1]; if (!i) at(K - 0.5, h.x + 150, Y - 2); at(K, h.x - s * OU_TRAMP_R, Y);
      if (nx) { const w = L[i + 1] - K; at(K + w * 0.3, h.x + s * 46, lerp(Y, nx.y, 0.1)); at(K + w * 0.52, h.x + s * 72, lerp(Y, nx.y + 3, 0.5)); turns.push([K + w * 0.52 - 0.16, 0.32, s]); s = -s; }
      else if (s < 0) { at(K + 0.34, h.x - 62, Y); at(K + 0.62, h.x - 106, Y - 8); at(K + 0.82, h.x - 114, Y - 20); at(K + 1.06, h.x - 90, Y - 30); turns.push([K + 0.68, 0.34, -1]); } else at(K + 0.4, h.x + 96, lerp(Y, home.y, 0.3));
    }); back();
  } else if (id === 'ouRear') {
    const x = T.x + OU_REAR_R, Y = T.y + 2; at(0.12, home.x - 2, home.y); at(0.98, x + 16, Y); at(1.2, x, Y); at(last + 0.34, x, Y);
    turns.push([last + 0.28, 0.36, -1]); at(last + 0.56, x + 8, Y - 2); back();
  } else if (id === 'ouHeels') {
    const x = T.x + OU_KICK_R, Y = T.y + 2; at(0.1, home.x - 2, home.y); at(0.94, x + 22, Y); at(1.16, x + 4, Y); at(1.34, x, Y); at(last + 0.3, x, Y); at(last + 0.46, x + 12, Y);
    turns.push([0.96, 0.4, -1]); back();
  } else if (id === 'ouRing') {
    const C = a.ouC, N = a.ouTh, S = new Map(); N.slice(0, n).forEach((th, i) => S.set(Math.round(th), i));
    const end = N[n - 1] || 270, K = []; for (let th = 0; th <= end; th += 1) { const r = ((th % 360) + 360) % 360; if (([0, 40, 140, 180, 220, 320].includes(r) || r === 90 || r === 270 || S.has(th)) && !N.slice(0, n).some(q => q !== th && Math.abs(q - th) < 36)) K.push(th); }
    for (const th of K) { const i = S.get(th), q = ouRingAt(C, th), lane = th % 360 < 180 ? 1 : -1; if (i == null) at(ouRingT(th), q.x, q.y); else at(L[i], U[i].x + lane * OU_RING_R, lane > 0 ? U[i].y - 3 : U[i].y + 4); }
    for (let th = 180; th <= end + 1; th += 180) turns.push([ouRingT(th) - 0.15, 0.3, (th / 180) % 2 ? -1 : 1]);
    // (the last of them struck on the near side: on round to where she started. Cut short on the far side, round the end first)
    if (n && end % 360 < 180) { const z = ouRingT(end); for (const th of [140, 180, 220, 270]) { const t = ouRingT(end - end % 360 + th), q = ouRingAt(C, th); if (t - z > 0.12) at(last + t - z, q.x, q.y); } turns.push([ouRingT(end - end % 360 + 180) - 0.15, 0.3, -1]); }
    back();
  }
  return ouLine(P, turns);
}
// where she is all the way along a line of points, and how far the horse has gone
function ouLine(P, turns) {
  const m = P.length, D = [], te = P[m - 1].t, v = (j, c) => (j <= 0 || j >= m - 1 ? 0 : (P[j + 1][c] - P[j - 1][c]) / (P[j + 1].t - P[j - 1].t)); let i = 1, d = 0, q0 = null; const far = P.some(q => q.z);          // (z: how big she is drawn, far off: The Long Ride)
  for (let k = 0; k <= Math.ceil(te * 60); k++) {
    const t = k / 60; while (i < m - 1 && P[i].t < t) i++;
    const A = P[i - 1], Z = P[i], w = Z.t - A.t, u = clamp((t - A.t) / w, 0, 1), h = c => (2 * u * u * u - 3 * u * u + 1) * A[c] + (u * u * u - 2 * u * u + u) * v(i - 1, c) * w + (3 * u * u - 2 * u * u * u) * Z[c] + (u * u * u - u * u) * v(i, c) * w, q = { x: h('x'), y: h('y') }; if (far) q.z = lerp(A.z || 1, Z.z || 1, u);
    if (q0) { const z = q.z || 1, dx = Math.abs(q.x - q0.x) / z, dy = Math.abs(q.y - q0.y) / z, m1 = z < 1 ? 7 : 1e9; d += Math.min(m1, dx + 0.8 * Math.max(0, dy - dx)); q.sp = Math.min(m1, Math.hypot(dx, dy)) * 60; } else q.sp = 0; q.d = d; D.push(q); q0 = q;
  }
  return { D, turns, te };
}
// where she is on it at T: { x, y, d, sp, c } (c: 1 facing the party, -1 away, between as she turns)
function ouWay(a, T) {
  const key = (a.done ? 'd' + a.bi : 'n') + a.blows.map(b => (b.tgt ? b.tgt.id : '-')).join(); if (!a._ouW || a._ouW.key !== key) a._ouW = Object.assign(ouCourse(a), { key });
  return ouOn(a._ouW, T - a.t0);
}
function ouOn(W, q) {
  const s = clamp(q * 60, 0, W.D.length - 1), i = Math.min(W.D.length - 2, Math.floor(s)), k = s - i, A = W.D[i], B = W.D[i + 1] || A; let c = 1;
  for (const [t, l, f] of W.turns) { const u = clamp((q - t) / l, 0, 1); if (u <= 0) continue; c = u >= 1 ? f : Math.cos(Math.PI * (f > 0 ? 1 - smooth(u) : smooth(u))); }
  return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), d: lerp(A.d, B.d, k), sp: lerp(A.sp, B.sp, k), c, z: A.z ? lerp(A.z, B.z, k) : 1 };
}
if (typeof View !== 'undefined') { const sa0 = View.strikeAt; View.strikeAt = function (a) { return a.move.ouRide && (ouIs(a.actor) || ouHorseIs(a.actor)) ? ouWay(a, this.F ? this.dispTime(a, this.F.t) : a.t0) : sa0.call(this, a); }; }

// ---------------------------------------------------------------- the moves
const ouBlow = (at, ou, def) => Object.assign({ at, ou, input: 'guard' }, def);
const OU_LEAD_PASS = (L1, run) => [[0.3, 'gGo', 0.3], [0.8, 'gBack', 0.4], [L1 - run - 0.1, 'gWheel', 0.3], [L1 - run * 0.62, 'gDown', run * 0.4], [L1 - 0.22, 'gLance', 0.3]];
let ouTail = end => [[0.36, 'gHome', 0.26], [end - 0.36, 'gHome', 0], [end, 'gStand', 0.36]];
Object.assign(MOVES, {
  ouPass: {
    name: 'Pass', who: 'outrider', ouRide: true, reach: OU_PASS_R, delay: 1.1, plan: ouPassPlan,
    lead: OU_LEAD_PASS(2.5, 1.14),
    blows: [ouBlow(2.5, 'lance', { wt: 9, str: 0.95, big: true, keys: [[0, 'gHit', 0.14, 'in'], [0.12, 'gHit', 0], [0.34, 'gThru', 0.22, 'out']] }),
      ouBlow(3.04, 'kick', { wt: 7, str: 0.65, body: true, keys: [[-0.14, 'gKick0', 0.16], [0, 'gKick', 0.12, 'in'], [0.12, 'gKick', 0], [0.3, 'gKickB', 0.18]] }),
      ouBlow(4.5, 'back', { wt: 10, str: 1.05, big: true, keys: [[-1.0, 'gWheel', 0.3], [-0.5, 'gDown', 0.4], [-0.2, 'gLance', 0.24], [0, 'gHit', 0.14, 'in'], [0.12, 'gHit', 0], [0.34, 'gThru', 0.22, 'out']] })],
    tail: ouTail(OU_AFTER.lance), end: OU_AFTER.lance,
  },
  ouRear: {
    name: 'Rear', who: 'outrider', ouRide: true, reach: OU_REAR_R, delay: 1.15,
    lead: [[0.3, 'gGo', 0.3], [0.92, 'gGo', 0.4], [1.16, 'rStop', 0.22, 'out'], [1.46, 'rUp', 0.28, 'out'], [1.7, 'rUpB', 0.24]],
    blows: [ouBlow(1.85, 'rear', { wt: 9, str: 0.8, body: true, keys: [[0, 'rHitA', 0.14, 'in'], [0.1, 'rHitA', 0], [0.36, 'rUp', 0.26, 'out'], [0.5, 'rUpB', 0.14]] }),
      ouBlow(2.5, 'rear', { wt: 12, str: 1.1, big: true, body: true, keys: [[0, 'rHitB', 0.14, 'in'], [0.16, 'rHitB', 0]] })],
    tail: ouTail(OU_AFTER.rear), end: OU_AFTER.rear,
  },
  ouRing: {
    name: 'Ring', who: 'outrider', ouRide: true, holdPc: true, reach: OU_RING_R, delay: 1.25, spread: 'row', mix: true, plan: ouRingPlan,
    lead: [[0.3, 'gGo', 0.3], [0.9, 'nRide', 0.5]],
    blows: [0, 1, 2].map(i => ouBlow(2.9 + i * 0.75, 'ring', { wt: 7, str: 0.8, keys: [[-0.2, 'nWind', 0.22], [0, 'nHit', 0.16, 'in'], [0.1, 'nHit', 0], [0.26, 'nThru', 0.16, 'out'], [0.46, 'nRide', 0.2]] })),
    tail: ouTail(OU_AFTER.ring), end: OU_AFTER.ring,
  },
  ouHeels: {
    name: 'Heels', who: 'outrider', ouRide: true, reach: OU_KICK_R, delay: 1.1, aimAt: F => F.living('hero').filter(h => !h.veiled).reduce((b, h) => (!b || h.next < b.next ? h : b), null),
    lead: [[0.3, 'gGo', 0.3], [0.94, 'gGo', 0.4], [1.36, 'hLook', 0.4], [1.72, 'hCoil', 0.32], [1.84, 'hCoil', 0]],
    blows: [ouBlow(1.95, 'heels', { wt: 13, str: 1.35, big: true, body: true, late: true, keys: [[0, 'hKick', 0.1, 'in'], [0.14, 'hKick', 0], [0.34, 'hKickB', 0.2, 'out']] })],
    tail: ouTail(OU_AFTER.heels), end: OU_AFTER.heels,
  },
  ouRest: {
    name: 'Breather', who: 'outrider', hint: 'The horse gets its Wind back', ranged: true, bare: true, blows: [], delay: 0.8, ouRests: true,
    lead: [[0.4, 'wBlowB', 0.38], [1.5, 'wBlowB', 0], [2.0, 'wUp', 0.45], [2.3, 'wUp', 0], [2.7, 'gStand', 0.4]], tail: [], end: 2.75,
  },
});
// how many hits: one at a Walk, the kick as well at a Canter, the second pass at a Gallop (and everything sooner, since it is faster)
function ouPassPlan(F, a) {
  const g = a.ouG = ouGaitOf(a.actor), L1 = g > 1 ? 2.16 : 2.5, run = g > 1 ? 0.82 : 1.14;
  a.blows = a.blows.slice(0, g + 1); a.blows.forEach((b, i) => { b.L = a.t0 + L1 + [0, 0.54, 2.0][i]; b.tgt = a.target; });
  a.move = Object.assign({}, a.move, { lead: OU_LEAD_PASS(L1, run) });
}
// where on the ring each of them is struck (a.ouTh, degrees ridden): whoever stands furthest back from the far side, whoever is nearest from the near
// side, the one between from whichever comes next. The dust has been round them once before the first
function ouRingPlan(F, a) {
  const n = a.blows.length = Math.min(a.blows.length, F.living('hero').length), H = a.blows.map(b => b.tgt), m = k => H.reduce((s, h) => s + h[k], 0) / n, Y = H.map(h => h.y), lo = Math.min(...Y), hi = Math.max(...Y);
  const C = a.ouC = { x: m('x'), y: lerp(m('y'), 288, 0.5) }, side = h => (n > 1 && h.y === lo ? 1 : h.y === hi ? -1 : 0); a.ouTh = []; let was = 0;          // (1 the far side, where she rides left; -1 the near side)
  H.forEach((h, i) => { const s = side(h) || (was ? -was : i + 1 < n && side(H[i + 1]) ? -side(H[i + 1]) : -1), q = Math.acos(clamp((h.x + s * OU_RING_R - C.x) / 116, -0.95, 0.95)) / (Math.PI / 180); let th = s > 0 ? q : 360 - q; const from = i ? a.ouTh[i - 1] + 90 : 400; while (th < from) th += 360; a.ouTh.push(Math.round(th)); was = s; });
  a.blows.forEach((b, i) => { b.i = i; b.L = a.t0 + ouRingT(a.ouTh[i]); b.def = Object.assign({}, b.def, { ou: a.ouTh[i] % 360 < 180 ? 'ringFar' : 'ring' }); });
}

// ---------------------------------------------------------------- what she does
function ouAi(F, u) {
  const m = u.mem, go = id => { m.last = id; return id; }, g = ouGaitOf(u), H = F.living('hero').length;
  if (u.foot) return ouFootAi(F, u, go);
  if (u.winded) return go('ouRest');
  if (!m.rode && u.hp <= u.hpMax / 2) { m.rode = true; m.g = g; return go('ouLong'); }          // (once, at half: outrider-ride-moves.js)
  if (m.rode && !m.roped) { m.roped = true; m.g = g; return go('ouRope'); }          // (the first thing she does after it)
  if (g === 2 && m.g !== 2) { m.g = 2; return go('ouPass'); }          // (she has just got up to a Gallop)
  m.g = g; const L = [['ouPass', 1.2], ['ouRear', 1], ['ouHeels', 1]]; if (H > 1) L.push(['ouRing', H > 2 ? 2 : 1]); if (m.rode) L.push(['ouRope', 1.8]);
  const P = L.filter(q => q[0] !== m.last); let r = F.rng() * P.reduce((s, q) => s + q[1], 0); for (const q of P) { r -= q[1]; if (r < 0) return go(q[0]); } return go(P[0][0]);
}
KITS.outrider = { pickY: 70, topBar: true, name: 'The Outrider', art: 'outrider', bossy: true, hp: 28000, stats: { str: 134, mag: 12, def: 16, res: 14, spd: 50, eva: 0 }, stagger: 55, weak: [], resist: [], immune: ['sleep', 'frozen', 'confused', 'doom'],
  moves: ['ouPass', 'ouRear', 'ouRing', 'ouHeels', 'ouRest', 'ouDraw', 'ouVault', 'ouWhistle', 'ouRope', 'ouLong'], ai: ouAi,
  onLand(F, a, b, r) {
    if (b.def.late && r.g !== 'clean' && !(b.key === 'dodge' && r.inTime) && !a.target.down) a.ouLate = fightPush(F, a.target, OU_LATE);
    if (a.id === 'ouPass' && r.g === 'clean' && b.key === 'act' && b.def.ou !== 'kick') { if (!a.ouThrown) ouBlown(F, OU_COST.pass); }          // (at a Gallop it throws her: outrider-onfoot-moves.js)
  } };
KITS.outhorse = { name: 'Her Horse', art: 'outhorse', pickY: 22,          // (pickY: how far above the ground the mouse takes hold of it; she has the same spot, higher up)
  hp: 900, stats: { str: 98, mag: 0, def: 14, res: 12, spd: 38, eva: 0 }, stagger: 0, passive: true, weak: [], resist: [], barCol: '#6ab4dc',
  immune: ['sleep', 'frozen', 'confused', 'doom', 'stun', 'poison', 'burn', 'bleed', 'slow', 'weak', 'blind', 'silence', 'vuln', 'chill', 'paralyze'], moves: ['ohKick', 'ohTrample'], ai: (F, u) => ouHorseAi(F, u) };
{
  const H = [{ kind: 'hero', x: 232, y: FIGHT_Y }], E = [{ kind: 'outrider', x: 452, y: FIGHT_Y }, { kind: 'outhorse', x: 452, y: FIGHT_Y }];
  FIGHTS.outrider = { name: 'The Outrider', heroes: H, enemies: E };
  // test fights: already at a Canter, at a Gallop; the horse nearly out of Wind; winded
  FIGHTS.ouCanter = Object.assign({}, FIGHTS.outrider, { ouGait: 1 }); FIGHTS.ouGallop = Object.assign({}, FIGHTS.outrider, { ouGait: 2 });
  FIGHTS.ouTired = Object.assign({}, FIGHTS.outrider, { ouGait: 1, ouWind: 0.04 }); FIGHTS.ouWinded = Object.assign({}, FIGHTS.outrider, { ouGait: 1, ouWind: 0 });
  if (typeof withParty === 'function') for (const id of ['outrider', 'ouCanter', 'ouGallop', 'ouTired', 'ouWinded']) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
}

// ---------------------------------------------------------------- her rule
function ouSetGait(F, u, g, how) { const was = ouGaitOf(u); u.gait = g; if (g !== was) fightEmit(F, 'ouGait', { unit: u, g, was, how }); }
// Wind lost some other way than by a blow (k: the share of a full bar)
function ouBlown(F, k) { const h = ouHorseOf(F); if (h && !h.down && !h.off && h.passive) { const n = Math.min(h.hp - 1, Math.round(h.hpMax * k)); h.hp -= n; fightEmit(F, 'ouWind', { unit: h, n }); ouSpent(F); } }
function ouSpent(F) {
  const h = ouHorseOf(F), u = ouOf(F); if (!h || !u || u.down || u.winded) return;
  // under half its Wind it can't hold the pace: one gait down, once until it has been over half again
  if (h.hp > h.hpMax * OU_HALF) u.ouSlowed = false; else if (h.hp > 1 && !u.foot && !u.ouSlowed) { u.ouSlowed = true; if (ouGaitOf(u)) ouSetGait(F, u, ouGaitOf(u) - 1, 'slowed'); }
  if (h.hp > 1) return;
  if (u.foot) return ouShy(F, u, h);
  u.winded = true; h.off = true; u.next = Math.max(u.next, F.now + OU_SPENT * 100 / u.spd);          // (a whole turn of hers to make use of it)
  fightEmit(F, 'ouWinded', { unit: u }); ouSetGait(F, u, 0, 'winded');          // (off: nothing to be gained by aiming at it till it has its Wind back)
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), u = ouOf(F), h = ouHorseOf(F); if (!u || !h) return F; h.minHp = 1; u.gait = def.ouGait || 0; u.ouFresh = true; u.mem.g = u.gait === 2 ? 0 : u.gait;
    if (def.ouWind != null) { h.hp = Math.max(1, Math.round(h.hpMax * def.ouWind)); ouSpent(F); } return F;
  };
  // at a Gallop a blade can't keep up with her; winded, everything gets to her; her own blows go by the gait
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    let k = 1; if (d && ouIs(to)) { if (to.foot) k = OU_FOOT_MORE; else if (to.winded) k = OU_TIRED; else if (ouGaitOf(to) > 1 && (d.str || 0) > (d.mag || 0) && !d.arrow && !d.shaft) k = OU_CLOSE; } else if (ouIs(from)) k = OU_GK[ouGaitOf(from)];
    return fd0(from, to, d, m, k === 1 ? mul : (mul == null ? 1 : mul) * k, K);
  };
  const fh0 = fightHurt;
  fightHurt = function (F, u, n) { const r = fh0(F, u, n); if (ouHorseIs(u)) ouSpent(F); if (ouIs(u) && u.down) { const h = ouHorseOf(F); if (h && !h.down) { h.down = true; h.hp = 0; } } return r; };
  // a push or a pull on the horse's clock is one on hers
  const fp0 = fightPush; fightPush = function (F, u, p, kind) { return fp0(F, (ouHorseIs(u) && u.passive && ouOf(F)) || u, p, kind); };
  // winded, her gauge fills twice as fast; and the way home is as long as the last blow landed needs
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const u = ouOf(F), half = u && u.winded && !u.broken ? u.stagMax : 0; if (half) { u.stagMax /= 2; u.stag /= 2; }
    const r = fr0(F, a, b); if (half) { u.stagMax = half; u.stag = u.broken ? half : u.stag * 2; }
    if (u && u.broken && ouGaitOf(u)) ouSetGait(F, u, 0, 'dazed');
    if ((ouIs(a.actor) || ouHorseIs(a.actor)) && (a.move.ouRide || a.move.ouFoot) && a.done && !a.ouEnd) { const z = a.blows[a.bi - 1], e = ouAfter(a, z); a.ouEnd = true; a.endT += e - a.move.end; a.move = Object.assign({}, a.move, { end: e, tail: a.move.ouFoot ? OU_FTAIL[z.def.ou] : ouTail(e, a) }); }
    return r;
  };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    if (type === 'turn' && ouIs(data.unit) && !data.unit.down) { const u = data.unit; if (!u.winded && !u.foot) { if (u.ouFresh) u.ouFresh = false; else if (ouGaitOf(u) < 2) ouSetGait(F, u, ouGaitOf(u) + 1, 'up'); } }
    if (type === 'actEnd' && data.act && data.act.move.ouRests) { const u = data.act.actor, h = ouHorseOf(F); if (u.winded && !u.down) { u.winded = false; u.ouFresh = true; if (h) { h.off = false; h.hpMax = Math.round(h.hpMax * OU_MORE); h.hp = h.hpMax; } em0(F, 'ouRested', { unit: u }); } }
    return em0(F, type, data);
  };
}

// ---------------------------------------------------------------- icons, notes, and the auto-battle
const OU_ST = ['ouWalk', 'ouCanter', 'ouGallop'];
for (const g of [
  { id: 'ouWalk', name: 'Walk', icon: 'ouWalk', short: 'The horse speeds up on each of her turns. The faster it goes, the harder she hits.', full: 'The horse goes from a Walk to a Canter to a Gallop, one step on each of her turns. Her attacks hit harder at each step, and the lance pass hits more times. Hit the horse to slow it down. Out of Wind, it drops back to a Walk.' },
  { id: 'ouCanter', name: 'Canter', icon: 'ouCanter', short: 'She hits 20% harder. On her next turn the horse gallops.', full: 'Her attacks hit 20% harder, and the horse kicks as she rides past. On her next turn it gets up to a Gallop, unless it runs out of Wind first.' },
  { id: 'ouGallop', name: 'Gallop', icon: 'ouGallop', short: 'She hits 45% harder. Blades do half damage to her. Arrows and spells do full damage.', full: 'Her attacks hit 45% harder and the lance pass hits three times. Blades do half damage to her. Arrows, spells and any hit on the horse do full damage. Blocking the lance CLEAN knocks her off the horse.' },
  { id: 'ouWindless', name: 'Out of Wind', icon: 'ouWindless', short: 'She takes 60% more damage and her stagger bar fills twice as fast. She spends her next turn letting the horse rest.', full: 'The horse has nothing left. Until she has let it rest for a turn, she takes 60% more damage and her stagger bar fills twice as fast. Then it starts again at a Walk, or at a Canter after The Long Ride, with more Wind than before.' },
  { id: 'ouWindBar', name: 'Wind', icon: 'ouWindBar', short: 'The horse cannot be beaten, only tired out. At half Wind it slows down. At 0 it stops.', full: 'Hitting the horse does not hurt the Outrider. It wears down the horse\'s Wind. At half it slows down one step. With no Wind left it drops to a Walk and the Outrider loses her next turn. It has more Wind each time it recovers.' },
]) if (typeof GLOSSARY !== 'undefined') { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof clbStatuses === 'function') {
  const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (u.down) return; if (ouIs(u)) add(u.foot ? 'ouAfoot' : u.winded ? 'ouWindless' : OU_ST[ouGaitOf(u)]); if (ouHorseIs(u)) add(!u.passive ? 'ouLoose' : ouOf(F) && ouOf(F).winded ? 'ouWindless' : 'ouWindBar'); };
  // (it goes for the horse when one move would take a good share of the Wind it has left; 8000 measured, 2026-12-20)
  const a0 = clbAuto; clbAuto = function (F, u, id, m, t) { let v = a0(F, u, id, m, t); const H = t && ouHorseIs(t) && ouOf(F); if (H && H.foot) v += t.hp < t.hpMax * 0.2 ? 6 : -18; else if (H && !H.winded && !m.ally) v += 8000 * Math.min(1, autoDamage(F, u, m, t).dmg / Math.max(1, t.hp)); return v; };
}
function ouIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.ouWalk) return;
  const pal = { k: '#141014', i: '#c8d0d8', I: '#ffffff', d: '#9c7460', D: '#d8a888', b: '#58a0d2', B: '#b8e4ff', r: '#e8503a' };
  // a horseshoe, and one, two or three lines of dust behind it
  STATUS_ART.ouWalk = { pal, rows: ['.......', '..iii..', '.iI.ii.', '.i...i.', '.i...i.', '.ii.ii.', 'd......'] };
  STATUS_ART.ouCanter = { pal, rows: ['...iii.', '..iI.ii', 'dd.i..i', '...i..i', '.dd....', '..ii.ii', 'dd.....'] };
  STATUS_ART.ouGallop = { pal, rows: ['rr.iii.', '..iI.ii', 'rrr...i', '..i...i', 'rrr...i', '..ii.ii', 'rr.....'] };
  STATUS_ART.ouWindless = { pal, rows: ['r.....r', '.r...r.', '..iii..', '.i.r.i.', '..r.r..', '.r...r.', 'r.....r'] };
  STATUS_ART.ouWindBar = { pal, rows: ['.......', '.BBBb..', '.....b.', 'BBBBb..', '.......', '.BBb...', '...b...'] };
}
ouIcons(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', ouIcons);
