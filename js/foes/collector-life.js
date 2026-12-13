'use strict';
// THE COLLECTOR's life (plan 44, 4.3; step 15): his idle, what a blow and being aimed at do to him, changing weapons, his
// entrance, his fall, his sounds. His body: js/foes/collector.js. The weapon he has: u.wpn (js/foes/collector-rack.js), and how
// he stands with it u.stance (CQ_REST); cqTake(u, w) sets both, and he makes the change as soon as his hands are free.
const CQ_HAB = {}, CQ_FREE = {};          // (when each last had something better to do than his idle habits)
const CQ_SWITCH = { face: 1, wl: 1, lf: 1, si: 1, w: 1 };
const cqTake = (u, w) => { u.wpn = w; u.stance = w === 1 ? null : CQ_REST[w]; };
// a run of part poses over what he is doing: [time, the channels it sets (null: as he was), ease]
function cqPlay(p, T, K) {
  const n = K.length; if (T <= K[0][0] || T >= K[n - 1][0]) return false;
  let i = 0; while (i < n - 2 && T >= K[i + 1][0]) i++;
  const u = clamp((T - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), e = K[i + 1][2], f = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u), A = K[i][1] || {}, B = K[i + 1][1] || {}, p0 = Object.assign({}, p);
  for (const c of new Set(Object.keys(A).concat(Object.keys(B)))) { const a = c in A ? A[c] : p0[c], b = c in B ? B[c] : p0[c]; p[c] = CQ_SWITCH[c] ? (u > 0.5 ? b : a) : lerp(a, b, f); }
  return true;
}

// ---------------------------------------------------------------- standing there
// Still as a post, breathing slow. About every seven seconds one of three things: the fork has slipped crooked on the rack and
// he reaches back and puts it straight without looking; he rolls his neck; he tries the edge with his thumb.
ART.collector.idle = function (p, t, id, ctx) {
  const q0 = Math.floor(t * 12) / 12 + id * 1.7; p.sho += 0.9 * Math.sin(q0 * 1.5); if (Math.sin(q0 * 1.5) < -0.35) p.drop += 1;
  // (cut short half way through a habit, he lets go of it over a fifth of a second)
  const was = Object.assign({}, p), busy = CQ_FREE[id] <= t && t - CQ_FREE[id] < 0.1; let H = CQ_HAB[id]; if (!H || t < H.t || t - H.t > 0.5) H = CQ_HAB[id] = { t, k: 1, s0: 0 };
  H.k = busy ? Math.max(0, H.k - (t - H.t) / 0.2) : 1; H.t = t; if (!busy && ctx) H.s0 = Math.max(ctx.since || 0, CQ_FREE[id] <= t ? CQ_FREE[id] : 0);
  const s0 = ctx ? H.s0 : 0, T = (t - s0 + (ctx ? [0, 6.6, 13.2][Math.floor(hash2(Math.round(s0 * 30), id, 931) * 3) % 3] : 0)) % 21, q = Math.floor(T * 30) / 30;
  const on = ctx ? { idleH: 2, idleS: 3, idleW: 4, bow: 0, idleO: 5, idleF: 6, idleT: 7, idleX: 8, idleC: 9, axStuck: 0, idleN: 0 }[ctx.stance] : cqHeld(p), w = on == null ? 1 : on;
  if (w === 1) {
    // the fork: it drops over with a clack; he waits, puts a hand back, sets it straight, and gives it a pat
    const X = { fix: 15 }, U = { fix: 15, sr: 1, si: 6, rHx: 2, rHy: -58, eR: 1, tw: -0.25, sho: 1, tip: 4 };
    cqPlay(p, q, [[1.6, null], [1.72, X, 'in'], [2.45, Object.assign({ face: 3 }, X)], [2.75, { fix: 15, rHx: 6, rHy: -50, face: 0 }], [3.05, Object.assign({}, U, { rHx: 2, rHy: -58 })], [3.15, U], [3.4, Object.assign({}, U, { fix: -2 })], [3.55, Object.assign({}, U, { fix: 0 })], [3.66, Object.assign({}, U, { fix: 0, sr: 0.86 })], [3.74, Object.assign({}, U, { fix: 1.5, sr: 1 }), 'in'], [3.9, Object.assign({}, U, { fix: 0 })], [4.2, { rHx: 6, rHy: -50, face: 0 }], [4.65, null]]);
    // the edge: the halberd comes down across him, its head by his hand
    const E = { lHx: 15, lHy: -33, wa: -30, gp: 53, ws: 1, tw: 0.5, tip: 8, face: 4, lean: 1, rHx: 4, rHy: -40 }, G = Object.assign({}, E, { rHx: 12, rHy: -47 });
    cqPlay(p, q, [[14.6, null], [15.25, E], [15.4, E], [15.7, G], [15.85, G], [16.5, Object.assign({}, G, { rHx: 16, rHy: -44 })], [16.62, Object.assign({}, G, { rHx: 11, rHy: -43 }), 'out'], [16.9, Object.assign({}, G, { rHx: 8, rHy: -42, face: 2, tip: 2 })], [17.5, Object.assign({}, E, { rHx: 2, rHy: -38, face: 2, tip: 0 })], [18.2, null]]);
  } else if (w === 2) {
    // a tug on the rope: the weight hops, and swings itself still
    cqPlay(p, q, [[3, null], [3.2, { rl: 23, lHy: -40, tip: 8, face: 4 }], [3.34, { rl: 15, lHy: -48, tip: 2, face: 4 }, 'out'], [3.5, { rl: 21, lHy: -43, tip: 6, face: 4 }, 'in'], [4.4, { tip: 6, face: 4 }], [4.8, null]]);
    cqPlay(p, q, [[15, null], [15.3, { lHx: 20 }], [15.7, { lHx: 27 }], [16.1, { lHx: 19 }], [16.5, { lHx: 26 }], [17, null]]);
  } else if (w === 3) {
    // two knocks of the shaft on the rim of the shield
    const K = { rHy: -35, wa: -2, lean: 3 }, N = { rHy: -30, wa: -8, lean: 3 };
    cqPlay(p, q, [[4, null], [4.3, K], [4.38, N, 'in'], [4.6, K], [4.68, N, 'in'], [5.2, null]]);
  }
  if (typeof cqHabit === 'function') cqHabit(p, q, w);
  // his neck: over one way, round, over the other, and the shoulders let down
  cqPlay(p, q, [[8, null], [8.5, { tip: -18, sho: 2, face: 3 }], [8.8, { tip: -18, sho: 3, face: 3 }], [9.3, { tip: 10, sho: 1.5, face: 3 }], [9.7, { tip: 22, sho: 0, face: 3 }], [10, { tip: 22, sho: 0, face: 3 }], [10.5, { tip: 4, sho: -2, face: 3 }], [11.1, null]]);
  if (ctx && H.k < 1) for (const c in p) if (p[c] !== was[c]) p[c] = CQ_SWITCH[c] ? (H.k > 0.5 ? p[c] : was[c]) : lerp(was[c], p[c], smooth(H.k));
};
// (js/view.js asks every frame) what shows on him besides the pose: which weapon he has, and changing it; the rack that
// rattles when he is hit; one step back from a big blow, and how much he liked it; his head turned when he is aimed at
ART.collector.state = function (v, p, t, a) {
  const dt = clamp(t - (v.cqT == null ? t : v.cqT), 0, 0.1), A0 = View.F.arrive && View.F.arrive[v.u.id], arr = A0 != null && t < A0 + ARRIVE.collector.len, down = v.u.down && v.fallT !== null && t >= v.fallT;
  if (v.cqT == null || t < v.cqT - 1e-6) { v.cqSee = 0; v.cqChg = null; v.cqHitT = null; v.cqW = v.u.wpn == null ? 1 : v.u.wpn; v.cqHit = v.hit; } v.cqT = t;
  const go = (k, on, s) => (v[k] = clamp((v[k] || 0) + (on ? dt : -dt) / s, 0, 1));
  if (arr) return;
  const hit = v.react && t >= v.react.t0;
  // a change of weapon: it starts when his hands are free
  const want = v.u.wpn === 0 && v.u.mem.cqAway ? 0 : v.u.wpn === 0 || v.cqW === 0 ? v.cqW : v.u.wpn || 1; if (!v.cqChg && want !== v.cqW && !a && !down && !hit) v.cqChg = { from: v.cqW, to: want, t0: t, cue: 0 };
  const C = v.cqChg;
  if (C) {
    const s = Math.floor((t - C.t0) * 30 + 1e-6) / 30, L = cqChangeLen(C.from, C.to);
    if (a || down) { v.cqW = C.to; v.cqChg = null; }          // (cut short: he has it in his hands by now)
    else {
      cqChange(p, s, C.from, C.to); const cues = cqChangeCues(C.from, C.to); while (C.cue < cues.length && s >= cues[C.cue][0]) cues[C.cue++][1](v, t);
      if (s >= L) { v.cqW = C.to; v.cqChg = null; }
      CQ_FREE[v.u.id] = t;
    }
  }
  if (!v.cqChg) { p.w = v.cqW; if (v.cqW !== 3) p.sh = 0; else if (!a && !down) p.sh = 1; }
  // aimed at: his head, and the tassels
  const busy = !!a || down || hit || !!v.cqChg, aimed = !busy && ((typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id) || v.cqAimTest);
  if (aimed && !v.cqAimed) v.cqSeeT = t; v.cqAimed = aimed;
  const see = smooth(Math.floor(go('cqSee', aimed, 0.22) * 8) / 8);
  if (see > 0) { p.tip = lerp(p.tip, -6, see); if (see > 0.4) p.face = 5; CQ_FREE[v.u.id] = t; }
  if (v.cqSeeT != null) { const u = t - v.cqSeeT; if (u < 1.6) p.tsw += 1.2 * Math.sin(u * 7) * Math.exp(-u * 2.2); }
  // a blow: the rack takes it for him
  if (v.hit && v.hit !== v.cqHit) { v.cqHit = v.hit; v.cqHitT = t + (v.hit.hold || 0); v.cqAmp = clamp((v.hit.amp || 1) * (v.hit.parry ? 0.5 : 1), 0.4, 3); v.cqBig = (v.hit.amp || 0) > 1.9 && !v.hit.parry && !a; Sfx.play(v.cqAmp > 1.4 ? 'cqRattleBig' : 'cqRattle', v.hit.hold || 0); }
  if (v.cqHitT != null && t >= v.cqHitT) {
    const u = Math.floor((t - v.cqHitT) * 30) / 30;
    if (u < 1.1) { const k = v.cqAmp * Math.exp(-u * 5); p.rt += 5.5 * k * Math.sin(u * 30); p.fix += 4 * k * Math.sin(u * 37); p.tsw -= 0.5 * k * Math.cos(u * 16); }
    if (v.cqBig && !a && !down && !v.cqChg && u < 2.2) {
      const B = { fb: p.fb - 9, drop: p.drop + 3, lean: p.lean - 3, tip: -4 };
      cqPlay(p, u, [[0, null], [0.14, Object.assign({ fby: 3, face: 1 }, B, { fb: p.fb - 5 })], [0.28, Object.assign({ fby: 0, face: 1 }, B)], [0.62, Object.assign({ face: 1 }, B)], [0.95, { fb: p.fb - 9, drop: p.drop + 1, tip: 10, face: 2 }], [1.5, { fb: p.fb - 9, tip: 10, face: 2 }], [1.64, { fb: p.fb - 4, fby: 2.5, tip: 8, face: 2 }], [1.8, { fby: 0, tip: 6, face: 2 }], [2.2, null]]);
    }
    if (u < 2.2) CQ_FREE[v.u.id] = t;
  }
};

// ---------------------------------------------------------------- changing weapons
// The old one goes home over his near shoulder, and the same hand comes away with the next. Each weapon has its way home
// (CQ_HOME) and its way out (CQ_DRAW): [seconds, full pose, ease]. Where the weapon in his hands changes, it is lying exactly in
// its slot, so nothing jumps.
const cqP = (base, ...o) => Object.assign({}, CQ_POSES[base], ...o);
const CQ_HOME = {
  1: (function () {
    const up = { lHx: 20, lHy: -75, rHx: 6, rHy: -75, gn: 1, nk: -14, wa: -10, gp: 38, drop: 0, lean: 0, tip: 12, tw: 0.5, eR: 1, eL: -1, ws: -0.4, sho: 5 };
    return [[0, cqP('idle')], [0.2, cqP('idle', { rHx: 3, rHy: -38, drop: 3, lean: 2, tip: 8, lHy: -34, face: 4 })], [0.46, cqP('idle', up), 'out'],
      [0.56, cqP('idle', up, { wh: 0, gp: 24, gn: 0, lHx: 18, lHy: -62 })], [0.74, cqP('idle', { wl: 1, wh: 0, sl: 1, sd: 15, rHx: 0, rHy: -68, wa: -75, gp: 44, lHx: 18, lHy: -34, sho: 2, tip: 4, drop: 0 })], [0.84, cqP('idle', { wl: 1, wh: 0, sl: 1, sd: 0, rHx: 0, rHy: -60, wa: -75, gp: 44, lHx: 17, lHy: -30, drop: 2, tip: 6 }), 'in']];
  })(),
  2: (function () {
    const R = { rs: 1 };
    return [[0, cqP('idleH')], [0.22, cqP('idleH', R, { wa: 128, lHx: 16, lHy: -38, drop: 3, lean: -2, rl: 18 })], [0.4, cqP('idleH', R, { wa: 10, lHx: 25, lHy: -50, drop: 0, lean: 3, tip: 0, rl: 22 }), 'in'],
      [0.54, cqP('idleH', R, { wa: -90, lHx: 16, lHy: -66, rHx: -4, rHy: -60, lean: 0, tip: -8, rl: 16, eL: -1 }), 'out'], [0.7, cqP('idleH', R, { wa: -165, wh: 0, rHx: -16, rHy: -64, lHx: 18, lHy: -42, lean: -2, tip: 0, rl: 12, lf: 0 })],
      [0.86, cqP('idleH', R, { wa: -178, wh: 0, sl: 1, rl: 8, rHx: -30, rHy: -40, lHx: 17, lHy: -30, lean: -3, tw: -0.4, tip: 8, lf: 0, drop: 2 }), 'in']];
  })(),
  3: (function () {
    const B = { wl: 1 };
    return [[0, cqP('idleS')], [0.24, cqP('idleS', { rHx: -2, rHy: -62, wa: -60, lHy: -30, lHx: 18, drop: 0, lean: 0, tip: 0, gp: 22 })], [0.4, cqP('idleS', B, { rHx: -14, rHy: -70, wa: -110, lHx: 14, lHy: -34, sh: 0.75, lean: -1, drop: 0, gp: 26 })],
      [0.62, cqP('idleS', B, { sl: 1, sd: 10, wa: -194, rHx: -30, rHy: -36, gp: 26, sh: 0.2, lHx: 16, lHy: -32, lean: -3, tw: -0.4 })], [0.74, cqP('idleS', B, { sl: 1, sd: 0, wa: -194, rHx: -30, rHy: -34, gp: 26, sh: 0, lHx: 16, lHy: -30, lean: -3, tw: -0.4, drop: 3 }), 'in']];
  })(),
};
const CQ_DRAW = {
  1: (function () {
    const S = { w: 1, wl: 1, wh: 0, sl: 1, rHx: 0, rHy: -62, wa: -75, gp: 44, lHx: 17, lHy: -32 };
    return [[0, cqP('idle', S, { sd: 0, tip: 4 })], [0.16, cqP('idle', S, { sd: 12, tip: 0, sho: 2, rHy: -70 }), 'out'], [0.34, cqP('idle', { wl: 0, wh: 0, wa: -10, gp: 24, rHx: 6, rHy: -75, lHx: 18, lHy: -62, ws: -0.4, sho: 5, tw: 0.5, tip: 12, eL: -1 })], [0.44, cqP('idle', { wa: -18, wh: 1, gp: 38, lHx: 20, lHy: -73, gn: 1, nk: -14, rHx: 6, rHy: -73, eL: -1, tw: 0.5, tip: 10, sho: 4 })],
      [0.66, cqP('idle', { lHx: 26, lHy: -44, wa: -84, gp: 34, rHx: 5, rHy: -42, drop: 0, sho: 1 })], [0.74, cqP('idle', { drop: 3, lean: 2, tip: 8, lHy: -33, lHx: 27, rHx: -4, rHy: -30 }), 'in'], [1.1, cqP('idle')]];
  })(),
  2: (function () {
    const R = { rs: 1 }, N = { wh: 0, lf: 0 };
    return [[0, cqP('idleH', R, N, { wa: 182, sl: 1, rl: 8, rHx: -32, rHy: -38, lHx: 17, lHy: -32, lean: -3, tw: -0.4, tip: 6, drop: 2 })], [0.2, cqP('idleH', R, N, { wa: 110, rl: 12, rHx: -18, rHy: -27, lHx: 16, lHy: -32, drop: 3, lean: 0, tip: 8 }), 'in'],
      [0.34, cqP('idleH', R, { wa: 20, rl: 24, wh: 0.5, rHx: 4, rHy: -34, lHx: 20, lHy: -38, lean: 4, tip: 4, drop: 2 })], [0.5, cqP('idleH', R, { wa: -62, rl: 26, lHx: 23, lHy: -54, lean: 1, tip: -8, drop: 0 }), 'out'], [0.6, cqP('idleH', R, { wa: -68, rl: 27, lHx: 23, lHy: -56, lean: 0, tip: -8 })],
      [0.82, cqP('idleH', R, { wa: 78, rl: 22, lHx: 24, lHy: -45, lean: 1, tip: 4 }), 'in'], [0.9, cqP('idleH', { rs: 0.8, wa: 90, rl: 22, lHx: 23, lHy: -38, drop: 4, lean: 2, tip: 10 }), 'out'], [1.2, cqP('idleH', { rs: 0.1 })]];
  })(),
  3: (function () {
    const S = { w: 3, wl: 1, wa: -194, gp: 26, sl: 1, rHx: -30, rHy: -34, lean: -3, tw: -0.4 };
    return [[0, cqP('idleS', S, { sd: 0, sh: 0, lHx: 14, lHy: -30, drop: 3 })], [0.14, cqP('idleS', S, { sd: 9, sh: 0.12, lHx: 10, lHy: -32, drop: 2 }), 'out'], [0.36, cqP('idleS', { wl: 1, wa: -110, gp: 22, rHx: -14, rHy: -70, sh: 0.72, lHx: 12, lHy: -36, lean: 0, drop: 0, tip: 0 })],
      [0.52, cqP('idleS', { wa: -60, gp: 20, rHx: -3, rHy: -62, sh: 1, lHx: 23, lHy: -37, lean: 2, drop: 0, tip: 0 })], [0.64, cqP('idleS', { wa: -30, rHx: -4, rHy: -48, lHx: 23, lHy: -20, lean: 4, drop: 4, tip: 8 }), 'in'], [0.82, cqP('idleS', { wa: -6, rHx: -2, rHy: -33, lean: 4, drop: 3, tip: 8 })], [1.15, cqP('idleS')]];
  })(),
  // the wooden sword. This one he takes his time over: it comes off the rack slowly, is held level in both hands, and looked at
  4: (function () {
    const S = { w: 4, wl: 1, sl: 1, wa: -135, gp: 5, rHx: -20, rHy: -58, lHx: 12, lHy: -28, face: 3 }, H = { wa: -6, gp: 5, rHx: -6, rHy: -35, lHx: 17, lHy: -37, gf: 1, fk: 24, tip: 14, lean: 2, face: 4 };
    return [[0, cqP('idleW', S, { sd: 0 })], [0.4, cqP('idleW', S, { sd: 0, tip: 6 })], [0.95, cqP('idleW', S, { sd: 12, rHx: -18, rHy: -68, sho: 2 })], [1.25, cqP('idleW', { wl: 0, wa: -62, gp: 5, rHx: -5, rHy: -62, lHx: 14, lHy: -36, face: 4, tip: -4, sho: 1 })], [1.5, cqP('idleW', { wa: -34, gp: 5, rHx: 11, rHy: -47, lHx: 17, lHy: -34, tw: 0.3, face: 4, tip: 0 })],
      [1.85, cqP('idleW', H)], [2.5, cqP('idleW', H)], [2.9, cqP('idleW', { wa: 20, rHx: 5, rHy: -32, lHx: 10, lHy: -32, tip: 4, face: 2 })], [3.4, cqP('idleW', { face: 2 })], [3.5, cqP('idleW')]];
  })(),
};
const CQ_SWAP = {}, CQ_GAP = 0.16;          // (the gap: his hand going from the one slot to the other)
function cqSwap(a, b) {
  const k = a * 10 + b; if (CQ_SWAP[k]) return CQ_SWAP[k];
  const H = CQ_HOME[a], D = CQ_DRAW[b], t0 = H[H.length - 1][0], d = t0 + CQ_GAP;
  return (CQ_SWAP[k] = { H, D, t0, d, A: H[H.length - 1][1], B: D[0][1], a, b, len: d + D[D.length - 1][0] });
}
const cqChangeLen = (a, b) => cqSwap(a, b).len;
function cqTrack(K, s) {
  let i = 0; while (i < K.length - 2 && s >= K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1], u = clamp((s - A[0]) / (B[0] - A[0]), 0, 1), e = B[2], f = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u), o = {};
  for (const c in A[1]) o[c] = CQ_SWITCH[c] ? (u > 0.5 ? B : A)[1][c] : lerp(A[1][c], B[1][c], f);
  return o;
}
function cqChange(p, s, a, b) {
  const S = cqSwap(a, b); let o;
  if (s < S.t0) { o = cqTrack(S.H, s); o.w = a; }
  else if (s < S.d) {
    // empty-handed: from the old one to the new one
    const u = smooth((s - S.t0) / CQ_GAP), G0 = cqRig(Object.assign({}, S.A, { w: a })).hand, G1 = cqRig(Object.assign({}, S.B, { w: b })).hand; o = {};
    for (const c in S.A) o[c] = CQ_SWITCH[c] ? (u > 0.5 ? S.B : S.A)[c] : lerp(S.A[c], S.B[c], u);
    Object.assign(o, { w: 0, sl: 0, wh: 0, sh: 0, gn: 0, gf: 0, rHx: lerp(G0.x, G1.x, u), rHy: lerp(G0.y, G1.y, u) });
  } else { o = cqTrack(S.D, s - S.d); o.w = b; }
  const m = Math.min(smooth(clamp(s / 0.12, 0, 1)), smooth(clamp((S.len - s) / 0.15, 0, 1)));          // (from how he stood, breath and all, and back)
  for (const c in o) if (c in p) p[c] = CQ_SWITCH[c] ? o[c] : lerp(p[c], o[c], m);
}
const cqSay = n => () => Sfx.play(n);
const cqThud = (x, n, amp, snd) => (v, t) => { Sfx.play(snd); const q = cqAt(v, { x, y: 0 }); for (const d of [1, -1]) Fx.dust({ x: q.x, y: v.y, dir: d, n, t0: t }); if (amp) View.shake = { t0: t, amp, len: 0.14 }; };
const cqJolt = (k, snd) => (v, t) => { Sfx.play(snd); v.cqHitT = t; v.cqAmp = k; v.cqBig = false; };
const CQ_CUES = {
  H1: [[0.1, cqSay('cqCloth')], [0.3, cqSay('cqSwing')], [0.84, cqJolt(0.8, 'cqSlot')]],
  H2: [[0.28, cqSay('cqSwing')], [0.86, cqJolt(1.2, 'cqSlotIron')]],
  H3: [[0.1, cqSay('cqSwing')], [0.4, cqSay('cqCloth')], [0.74, cqJolt(1, 'cqSlot')]],
  D1: [[0.02, cqSay('cqDraw')], [0.28, cqSay('cqSwing')], [0.74, cqThud(30, 3, 0.8, 'cqPlant')]],
  D2: [[0.02, cqSay('cqRope')], [0.2, cqSay('cqSwing')], [0.86, cqSay('cqRope')]],
  D3: [[0.02, cqSay('cqDraw')], [0.2, cqSay('cqCloth')], [0.64, cqThud(27, 5, 1.8, 'cqDoor')]],
  D4: [[0.4, cqSay('cqWood')], [1.4, cqSay('cqCloth')]],
};
const cqChangeCues = (a, b) => { const S = cqSwap(a, b); return S.cues || (S.cues = CQ_CUES['H' + a].concat(CQ_CUES['D' + b].map(([t, f]) => [t + S.d, f]))); };

// ---------------------------------------------------------------- his entrance and his fall
// HIS ENTRANCE (ARRIVE.collector, 5.3 s, star). He is sitting cross-legged in the road, eyes shut, the rack stood behind him.
// One eye opens. He gets up in one slow push, backs under the rack and shrugs it onto his shoulders: every weapon on it clatters
// and they settle one after another. Then he reaches back for the halberd and stands it on the ground.
// HIS FALL (FALL.collector, 5.4 s). He takes the last blow standing, and breathes out. The rack comes off his back and is stood
// where it was. He sits down in front of it, lays the sword across his knees, and bows from the waist.
{
  const Z = { w: 0, wh: 0, rg: 1, sit: 1, drop: 20, ff: 6, fb: -6 };
  cqPoseAdd('aSit', Object.assign({}, Z, { rHx: -16, rHy: -32, lHx: 17, lHy: -32, tip: 12, lean: 1, face: 3 }));
  cqPoseAdd('aEye', Object.assign({}, Z, { rHx: -16, rHy: -32, lHx: 17, lHy: -32, tip: 4, lean: 0, face: 5 }));
  cqPoseAdd('aPush', Object.assign({}, Z, { sit: 0, drop: 14, ff: 14, fb: -12, rHx: -4, rHy: -36, lHx: 9, lHy: -36, lean: 8, tip: 14, bw: 4, face: 4 }));
  cqPoseAdd('aStand', { w: 0, wh: 0, rg: 1, drop: 0, ff: 10, fb: -9, rHx: -12, rHy: -25, lHx: 15, lHy: -25, lean: 1, tip: 2, face: 0 });
  cqPoseAdd('aUnder', { w: 0, wh: 0, rg: 0.82, rt: -6, drop: 9, ff: 11, fb: -13, rHx: -18, rHy: -35, lHx: 6, lHy: -33, lean: -6, tip: 10, tw: -0.4, face: 4 });
  cqPoseAdd('aHeave', { w: 0, wh: 0, rg: 0, rt: 7, drop: -1, ff: 11, fb: -11, rHx: -6, rHy: -40, lHx: 8, lHy: -40, lean: 4, tip: 4, sho: 4, face: 3 });
  cqPoseAdd('aBack', { w: 0, wh: 0, rg: 0, rt: 0, drop: 3, ff: 11, fb: -11, rHx: -7, rHy: -35, lHx: 8, lHy: -36, lean: 2, tip: 6, sho: -1, face: 4 });
  cqPoseAdd('aRoll', { w: 0, wh: 0, drop: 0, ff: 10, fb: -8, rHx: -11, rHy: -27, lHx: 15, lHy: -27, tip: -8, sho: 2, face: 0 });
  cqPoseAdd('aHand', { w: 0, wh: 0, drop: 0, ff: 10, fb: -8, sr: 1, si: 1, rHx: 0, rHy: -60, lHx: 17, lHy: -32, tip: 4, face: 0 });
  // his fall
  cqPoseAdd('fStep', { w: 4, wh: 0, ws: 1, gp: 5, wa: 48, ff: 8, fb: -13, drop: 4, lean: -5, tip: -10, rHx: -2, rHy: -30, lHx: 12, lHy: -33, face: 1 });
  cqPoseAdd('fBreath', { w: 4, wh: 0, ws: 1, gp: 5, wa: 54, ff: 7, fb: -9, drop: 1, lean: 0, tip: 8, rHx: 5, rHy: -27, lHx: 14, lHy: -25, sho: -2, face: 2 });
  cqPoseAdd('fOff', { w: 4, wh: 0, ws: 1, gp: 5, wa: 26, ff: 9, fb: -12, drop: 7, lean: -5, tip: 8, rHx: 4, rHy: -24, lHx: 5, lHy: -32, rg: 0.8, rt: -5, tw: -0.2, face: 4 });
  cqPoseAdd('fFree', { w: 4, wh: 0, ws: 1, gp: 5, wa: 48, ff: 9, fb: -10, drop: 2, lean: 1, tip: 4, rHx: 5, rHy: -27, lHx: 14, lHy: -25, rg: 1, face: 4 });
  cqPoseAdd('fDown', { w: 4, wh: 0, ws: 1, gp: 5, wa: 24, ff: 14, fb: -11, sit: 0, drop: 14, lean: 6, tip: 10, rHx: -2, rHy: -36, lHx: 9, lHy: -36, bw: 3, rg: 1, face: 4 });
  const S = { w: 4, wh: 0, ws: 1, gp: 5, rg: 1, sit: 1, drop: 20, ff: 6, fb: -6, wa: 0, gf: 1, fk: 26, rHx: -13, rHy: -33, lHx: 14, lHy: -33 };
  cqPoseAdd('fSit', Object.assign({}, S, { wa: -10, rHy: -38, tip: 10, lean: 1, face: 4 }));
  cqPoseAdd('fLay', Object.assign({}, S, { tip: 14, lean: 1, face: 4 }));
  cqPoseAdd('fLook', Object.assign({}, S, { tip: -2, lean: 0, face: 2 }));
  cqPoseAdd('fBow', Object.assign({}, S, { tip: 30, lean: 11, bw: 8, rHx: -24, lHx: 3, face: 3 }));
}
// a walk laid over a pose: d pixels gone so far (going down when he goes backwards), w how much of it. The foot on the floor
// stays where it was put
function cqWalk(p, d, stride, w) {
  const foot = ph => { const c = ((ph % 2) + 2) % 2; return c < 1 ? { x: stride * (0.5 - c), up: 0 } : { x: stride * (c - 1.5), up: 3 * Math.sin((c - 1) * Math.PI) }; };
  const a = foot(d / stride + 0.5), b = foot(d / stride + 1.5);
  p.ff += (a.x + 4 - p.ff) * w; p.fb += (b.x - 4 - p.fb) * w; p.ffy += a.up * w; p.fby += b.up * w;
}
const cqQ = s => Math.floor(s * 30 + 1e-6) / 30, CQ_TAKE = 4.02;
ARRIVE.collector = {
  len: 5.3, star: true, cam: { dx: 8, dy: -100 },
  keys: [[0, 'aSit'], [0.8, 'aSit'], [1.0, 'aEye', 0.2], [1.45, 'aEye'], [2.0, 'aPush', 0.5], [2.5, 'aStand', 0.5], [2.62, 'aStand'], [2.96, 'aUnder', 0.32], [3.06, 'aUnder'], [3.24, 'aHeave', 0.18, 'in'], [3.38, 'aBack', 0.14, 'out'], [3.5, 'aBack'], [3.72, 'aRoll', 0.22], [3.82, 'aRoll'], [4.02, 'aHand', 0.2]],
  at(v, s0, p) {
    const s = cqQ(s0); p.face = s < 0.94 ? 3 : s < 1.6 ? 5 : s < 2.3 ? 4 : s < 2.75 ? 0 : s < 3.16 ? 4 : s < 3.3 ? 3 : s < 3.6 ? 4 : 0; p.w = 0; p.wh = 0;
    // back under the rack, and forward again with it on him
    const X = castKeys(s, [[2.56, [0]], [2.92, [12]], [3.36, [12]], [3.8, [0]]])[0], wk = Math.max(castBump(s, 2.54, 2.98, 0.06, 0.1), castBump(s, 3.32, 3.86, 0.08, 0.1)); if (wk > 0) cqWalk(p, -X, 12, wk); p.rgx += X;
    if (s < 0.9) p.sho += Math.floor(s * 10) % 18 < 9 ? 0 : 1;
    if (s >= 3.3 && s < 4.3) { const u = s - 3.3, k = 1.5 * Math.exp(-u * 4); p.rt += 6 * k * Math.sin(u * 28); p.fix += 8 * k * Math.sin(u * 33); }
    // (plan 45 step 26) whichever weapon they asked for first, the way he always takes that one
    if (s >= CQ_TAKE) { const w = CQ_DRAW[v.u.wpn] ? v.u.wpn : 1, q = s - CQ_TAKE, C = CQ_CUES['D' + w] || []; Object.assign(p, cqTrack(CQ_DRAW[w], q)); p.w = w; v.cqArr = v.cqArr || 0; while (v.cqArr < C.length && q >= C[v.cqArr][0]) C[v.cqArr++][1](v, View.F.t); }
    else v.cqArr = 0;
    return { dx: -View.dirOf(v.u) * X };
  },
  cues: [
    [1.5, () => Sfx.play('cqCloth')], [1.9, () => Sfx.play('cqPlates')], [2.4, () => Sfx.play('cqStep')],
    [2.72, () => Sfx.play('cqStep')], [2.95, () => Sfx.play('cqCloth')],
    [3.3, (V, v, t) => { Sfx.play('cqRattleBig'); for (const d of [1, -1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 4, t0: t }); V.shake = { t0: t, amp: 1.6, len: 0.16 }; }],
    [3.62, () => Sfx.play('cqTick')], [3.78, () => Sfx.play('cqTick')], [3.98, () => Sfx.play('cqTick')],
  ],
};
FALL.collector = {
  len: 5.4, lie: 1.2,
  keys: [[0, 'hurt'], [0.24, 'fStep', 0.24, 'out'], [0.7, 'fStep'], [1.1, 'fBreath', 0.4], [1.5, 'fBreath'], [1.85, 'fOff', 0.32], [1.95, 'fOff'], [2.2, 'fFree', 0.24], [2.4, 'fFree'], [2.85, 'fDown', 0.42], [3.15, 'fSit', 0.3, 'out'], [3.5, 'fLay', 0.3], [3.8, 'fLay'], [4.05, 'fLook', 0.24], [4.4, 'fLook'], [5.1, 'fBow', 0.66]],
  at(v, s0, p) {
    const s = cqQ(s0); p.w = v.cqW || 4; p.sh = 0; p.face = s < 0.8 ? 1 : s < 1.6 ? 2 : s < 3.95 ? 4 : s < 4.6 ? 2 : 3;
    if (s < 0.24) { p.wa = lerp(58, 48, s / 0.24); p.gp = 5; p.ws = 1; p.wh = 0; }
    if (s > 0.02 && s < 0.22) p.fby = 3 * Math.sin((s - 0.02) / 0.2 * Math.PI);
    if (s >= 2.02 && s < 2.9) { const u = s - 2.02, k = Math.exp(-u * 4.5); p.rt += 4 * k * Math.sin(u * 28); p.fix += 6 * k * Math.sin(u * 33); }
    return {};
  },
  cues: [
    [0.2, () => { Sfx.play('cqStep'); Sfx.play('cqRattle'); }], [1.6, () => Sfx.play('cqCloth')],
    [2.02, (V, v, t) => { Sfx.play('cqRattle'); const q = cqAt(v, { x: -26, y: 0 }); for (const d of [1, -1]) Fx.dust({ x: q.x, y: v.y, dir: d, n: 4, t0: t }); V.shake = { t0: t, amp: 0.8, len: 0.12 }; }],
    [2.3, () => Sfx.play('cqTick')], [2.5, () => Sfx.play('cqTick')],
    [2.95, (V, v, t) => { Sfx.play('cqSit'); for (const d of [1, -1]) Fx.dust({ x: v.x, y: v.y, dir: d, n: 3, t0: t }); }],
    [3.5, () => Sfx.play('cqWood')], [4.6, () => Sfx.play('cqCloth')],
  ],
};

// ---------------------------------------------------------------- his sounds: old plates, old wood, and a great many loose weapons
const cqClink = (S, t, f, g) => { S.tone(t, 0.16, { type: 'triangle', f0: f, f1: f * 0.985, gain: g, attack: 0.001, air: 0.3 }); S.tone(t, 0.07, { type: 'sine', f0: f * 2.63, f1: f * 2.6, gain: g * 0.6, attack: 0.001 }); };
const cqLoose = (n, len, g) => (S, t) => { for (let i = 0; i < n; i++) { const k = t + len * Math.pow(i / n, 1.4) + Math.random() * 0.02, e = g * (1 - 0.7 * i / n); if (i % 3 === 2) S.burst(k, { dur: 0.03, f: 500 + 300 * Math.random(), q: 3, gain: e * 2.2 }); else cqClink(S, k, 900 + 1500 * Math.random(), e); } };
Object.assign(SOUNDS, {
  cqStep(S, t) { S.thump(t, { f0: 105, f1: 52, dur: 0.13, gain: 0.2 }); S.burst(t, { dur: 0.06, f: 600, f1: 200, type: 'lowpass', gain: 0.1 }); cqClink(S, t + 0.03, 1300, 0.012); },
  cqRattle(S, t) { cqLoose(7, 0.42, 0.035)(S, t); },
  cqRattleBig(S, t) { cqLoose(14, 0.8, 0.05)(S, t); S.thump(t, { f0: 120, f1: 55, dur: 0.16, gain: 0.2 }); },
  cqTick(S, t) { cqClink(S, t, 1100 + 700 * Math.random(), 0.025); S.burst(t, { dur: 0.02, f: 700, q: 4, gain: 0.06 }); },
  cqSlot(S, t) { S.burst(t, { dur: 0.05, f: 420, q: 2.6, gain: 0.3 }); S.thump(t, { f0: 150, f1: 80, dur: 0.1, gain: 0.16 }); cqClink(S, t + 0.015, 980, 0.05); cqLoose(5, 0.3, 0.025)(S, t + 0.05); },
  cqSlotIron(S, t) { S.thump(t, { f0: 130, f1: 60, dur: 0.16, gain: 0.28 }); S.burst(t, { dur: 0.06, f: 340, q: 2, gain: 0.3 }); cqClink(S, t, 520, 0.08); cqLoose(6, 0.4, 0.03)(S, t + 0.06); },
  cqDraw(S, t) { S.scrape(t, { dur: 0.22, f0: 900, f1: 2300, q: 5, gain: 0.07, flutter: 50, peak: 0.7 }); cqClink(S, t + 0.18, 1500, 0.04); },
  cqSwing(S, t) { S.swish(t, { dur: 0.24, f0: 240, fp: 720, f1: 220, q: 1, gain: 0.16, peak: 0.45, pan: 0.3 }); },
  cqRope(S, t) { S.burst(t, { dur: 0.08, f: 700, f1: 300, type: 'lowpass', gain: 0.12 }); S.scrape(t + 0.03, { dur: 0.25, f0: 300, f1: 520, q: 3, gain: 0.05, flutter: 34, peak: 0.4 }); },
  cqPlant(S, t) { S.thump(t, { f0: 140, f1: 62, dur: 0.17, gain: 0.3 }); S.burst(t, { dur: 0.05, f: 460, q: 2, gain: 0.22 }); cqClink(S, t + 0.02, 1250, 0.035); },
  cqDoor(S, t) { S.thump(t, { f0: 96, f1: 38, dur: 0.3, gain: 0.46 }); S.burst(t, { dur: 0.09, f: 320, q: 1.6, gain: 0.32 }); cqClink(S, t, 410, 0.07); cqLoose(4, 0.3, 0.02)(S, t + 0.08); },
  cqCloth(S, t) { S.swish(t, { dur: 0.24, f0: 320, fp: 760, f1: 340, q: 0.8, gain: 0.07, peak: 0.5, pan: 0.3 }); },
  cqPlates(S, t) { for (let i = 0; i < 4; i++) S.burst(t + 0.07 * i + Math.random() * 0.02, { dur: 0.025, f: 1200 + 400 * Math.random(), q: 3, gain: 0.05 }); S.swish(t, { dur: 0.3, f0: 300, fp: 600, f1: 300, q: 0.8, gain: 0.05, peak: 0.5, pan: 0.3 }); },
  cqSit(S, t) { S.thump(t, { f0: 100, f1: 46, dur: 0.2, gain: 0.26 }); cqLoose(3, 0.2, 0.015)(S, t + 0.02); },
  cqWood(S, t) { S.burst(t, { dur: 0.04, f: 760, q: 5, gain: 0.2 }); S.tone(t, 0.1, { type: 'triangle', f0: 420, f1: 400, gain: 0.07, attack: 0.002 }); },
});
