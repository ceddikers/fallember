'use strict';
// FOES THAT FIGHT TOGETHER, how they look (plan 30 5.3; the moves, their rules and their plans are
// js/foes/foepair-moves.js). Loaded after every foe file it poses: the Tusker, the Duskwing, the Sackhead, the Millstone
// Man and the Quarry Ox.
//
//  - Tickbird: the Duskwing flies over and lands on the Tusker's back (the Tusker sags under it and snorts), rides it
//    through the paw, the set and the gallop with its wings half open for balance, crouches on the last stride and
//    springs off it in a downdraft, tops out over them and folds into a drop, talons first, a violet streak behind it.
//    The tusks hit, then the talons rake down: three claw lines. Then it beats home and the Tusker trots back.
//  - Bank Shot: the Miller turns his stone to the Sackhead, hunkers down and knocks on it twice. The Sackhead bowls the
//    wheel at it: a white clack, stone chips and a puff of flour off the old man as it throws him forward a step; the
//    wheel shoots off across the floor to the back of the party, cutting a rut, and bounces back up off them in a high
//    arc, spinning, into the hook of the Sackhead's pole (he has spun round to watch it go and throws the pole up).
//  - Wedge and Wheel: the Ox drives the maul into the floor and a fissure tears across it to one of them, its lips
//    lit rust where it opens. The Sackhead bowls the wheel into it and it runs down the crack, grinding sparks off
//    both lips. The Ox throws his weight on the pole like a wedge: a slab of floor heaves up under them, a ramp, and
//    the wheel runs up it into them, then bounces back to the Sackhead's hook. The slab drops back in a cloud of dust.
// The bird's path is View.posHook's (the partner); the wheel is drawn on its own clock (from the plan, fight seconds),
// out of the Sackhead's hands while it rolls (his poses' nw: no wheel on him).

const FPC = {
  claw: ['#ffffff', '#e4d8fa', '#b8a0e4', '#7a5eb0', '#4a3274'],          // the Duskwing's violet (wyvern.js WYV_TRAIL)
  air: ['#ffffff', '#e8e0f8', '#b8a8d8', '#6e5e94'],
  stone: ['#ffffff', '#e8e0d0', '#b8ae9a', '#86806e', '#56524a'],
  rust: ['#fff4dc', '#ffd8a8', '#f08a4a', '#b04a22', '#4a1c0c'],
  crack: ['#08060a', '#1c1418', '#3a2a26'],
};
const fpq = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };

// ---------------------------------------------------------------- poses
// The Tusker: looking round at the bird, sagging under it as it lands, the snort, watching it dive
Object.assign(TUSK_POSES, {
  fpTkLook: tuskPose({ head: 14, hyaw: 30, ear: 1, tail: 50, yaw: 18, crouch: 1, hackle: 0.4 }),
  fpTkLook2: tuskPose({ head: 22, hyaw: 40, ear: 0.6, tail: 40, yaw: 10, crouch: 1, lean: -2, hackle: 0.4 }),
  fpTkTake: tuskPose({ crouch: 6, lean: 3, head: -8, tail: -30, yaw: 8, hackle: 0.8, ear: 1, bx: -2 }),
  fpTkSnort: tuskPose({ head: 26, hackle: 1, ear: 1, lean: -4, tail: 60, yaw: 4, crouch: 2 }),
  fpTkWatch: tuskPose({ adv: 1.05, head: 34, hyaw: -10, crouch: 3, lean: -7, ear: 1, tail: 50, hackle: 0.8, bx: -4 }),
});
// The Duskwing: down on its back, riding, the crouch on the last stride and the spring off it (its hov is evened out by
// the path: View.posHook below puts its feet where they belong)
{
  const P = WYV_POSES;
  Object.assign(P, {
    fpTbPerch: wyvPose({ hov: 10, lean: 14, wing: -34, flap: 0, fold: 0.6, talon: 0.05, neck: 0.25, look: 4, mouth: 0.2, tailA: 0.55, tailCurl: 0.25, yaw: 8 }),
    fpTbRide: wyvPose({ hov: 10, lean: 22, wing: 26, flap: 0.5, fold: 0.15, spread: 0.7, neck: 0.75, mouth: 0.7, roar: 0.3, look: 10, tailA: 0.3, trail: 0.2 }),
    fpTbCrouch: wyvPose({ hov: 7, lean: 30, wing: 96, flap: 0, spread: 0.9, neck: -0.5, mouth: 0.9, roar: 0.6, look: -10, tailA: 0.6, talon: 0.1 }),
    fpTbSpring: wyvPose({ hov: 24, lean: -16, wing: -24, flap: 0, spread: 1, talon: 0.35, neck: -0.7, mouth: 1, roar: 0.9, look: -20, tailA: -0.35, trail: 0.3 }),
  });
  // (the old flat Duskwing, chosen in Options, has its own table: the same poses, so nothing is missing)
  if (ART.duskwing && ART.duskwing.poses && ART.duskwing.poses !== P) for (const k of ['fpTbPerch', 'fpTbRide', 'fpTbCrouch', 'fpTbSpring', 'launch', 'glide', 'flare', 'stall', 'fold', 'dropA', 'grab', 'grabF', 'flyOut', 'home'])
    if (!ART.duskwing.poses[k]) ART.duskwing.poses[k] = Object.assign({}, DUSK_BASE, P[k]);
}
// The Sackhead. nw 1: the wheel is not on him (it is rolling on its own clock). Every pose of his gets nw 0, so it blends.
SQ_BASE.nw = 0;
for (const k in SQ_POSES) if (SQ_POSES[k] && SQ_POSES[k].nw == null) SQ_POSES[k].nw = 0;
{
  const P = SQ_POSES, both = (n, o) => { P[n] = sqT(o.h[0], o.h[1], o.h[2], Object.assign({ fl: 0 }, o.o)); P[n + '_'] = sqT(o.h[0], o.h[1], o.h[2], Object.assign({}, o.o, { fl: 1 })); };
  // Bank Shot: turned round to face the Miller (fl 0; the '_' poses when the Miller stands nearer the party)
  both('fpBsTurn', { h: [12, -30, 52], o: { ff: 7, fb: -6, lean: 2, tip: -4 } });
  both('fpBsUnhook', { h: [8, -34, 20], o: { ff: 8, fb: -6, lean: 1, tip: -4, wm: 1, wx: 18 } });
  both('fpBsCrouch', { h: [2, -24, -40], o: { ff: 9, fb: -9, drop: 7, lean: -2, tip: 8, wm: 1, wx: 4, wr: -30, lf: 1, lHx: 8, lHy: -16 } });
  both('fpBsBowl', { h: [18, -22, 0], o: { ff: 15, fb: -11, drop: 8, lean: 9, tip: 14, wm: 1, wx: 14, lf: 1, lHx: 24, lHy: -14 } });
  both('fpBsGo', { h: [18, -22, 0], o: { ff: 15, fb: -11, drop: 8, lean: 9, tip: 14, wm: 1, wx: 14, lf: 1, lHx: 26, lHy: -13, nw: 1 } });
  both('fpBsFollow', { h: [16, -26, -10], o: { ff: 15, fb: -10, drop: 5, lean: 6, tip: 4, nw: 1, lf: 1, lHx: 18, lHy: -22 } });
  // spun round to watch it go, the pole thrown up when it lands, held out for the catch, and the catch
  P.fpBsSpin = sqT(12, -32, 30, { ff: 8, fb: -7, drop: 2, lean: -2, tip: -10, nw: 1 });
  P.fpBsCheer = sqT(6, -44, -64, { ff: 9, fb: -7, drop: 1, lean: -4, tip: -14, nw: 1, lf: 1, lHx: 2, lHy: -47 });
  P.fpBsReach = sqT(16, -32, 0, { ff: 10, fb: -8, drop: 3, lean: 3, tip: -6, nw: 1 });
  P.fpBsCatch = sqT(14, -32, 30, { ff: 9, fb: -7, drop: 2, lean: 2, tip: 4, wm: 1, wx: 34, wy: -14 });
  // Wedge and Wheel: facing the party, the bowl into the crack
  P.fpWwUnhook = P.fpBsUnhook_; P.fpWwCrouch = P.fpBsCrouch_;
  P.fpWwBowl = sqT(18, -22, 0, { ff: 15, fb: -11, drop: 8, lean: 9, tip: 14, wm: 1, wx: 18, lf: 1, lHx: 24, lHy: -14 });
  P.fpWwGo = sqT(18, -22, 0, { ff: 15, fb: -11, drop: 8, lean: 9, tip: 14, wm: 1, wx: 18, lf: 1, lHx: 26, lHy: -13, nw: 1 });
  P.fpWwFollow = P.fpBsFollow_;
}
// The Millstone Man: his stone turned to the Sackhead (fl 0: his back to the party; '_' the other way), hunkered down,
// two knocks on the stone, braced and peeking back; thrown a step forward by the clack; a nod after
{
  const P = ML_POSES, both = (n, h, o) => { P[n] = mlT(h[0], h[1], h[2], Object.assign({ fl: 0 }, o)); P[n + '_'] = mlT(h[0], h[1], h[2], Object.assign({}, o, { fl: 1 })); };
  both('fpMlTurn', [10, -20, 80], { ff: 7, fb: -7, drop: 3, lean: 2, tip: 6, lHx: -4, lHy: -22 });
  both('fpMlHunker', [8, -15, 72], { ff: 9, fb: -9, drop: 7, lean: 9, tip: 10, lHx: -2, lHy: -16 });
  both('fpMlKnockA', [8, -15, 72], { ff: 9, fb: -9, drop: 7, lean: 9, tip: 4, lHx: -9, lHy: -34 });
  both('fpMlKnock', [8, -15, 72], { ff: 9, fb: -9, drop: 8, lean: 9, tip: 8, lHx: -11, lHy: -28 });
  both('fpMlBrace', [8, -15, 72], { ff: 9, fb: -9, drop: 7, lean: 8, tip: -12, lHx: -2, lHy: -18 });
  both('fpMlBrace2', [8, -14, 72], { ff: 10, fb: -10, drop: 9, lean: 10, tip: -8, lHx: -2, lHy: -17 });
  both('fpMlJolt', [10, -16, 64], { ff: 15, fb: -3, drop: 5, lean: 17, tip: 18, lHx: 4, lHy: -18 });
  both('fpMlJoltF', [10, -17, 68], { ff: 13, fb: -5, drop: 6, lean: 12, tip: 10, lHx: 2, lHy: -19 });
  both('fpMlPeek', [10, -20, 80], { ff: 9, fb: -7, drop: 3, lean: 2, tip: -18, lHx: -2, lHy: -22 });
  both('fpMlNod', [10, -20, 80], { ff: 9, fb: -7, drop: 4, lean: 3, tip: 14, lHx: -2, lHy: -22 });
}
// The Quarry Ox: the maul driven into the floor (Splitter's slam), his weight on the pole, then the heave on it that
// lifts the slab, and holding it there to watch
Object.assign(QX_POSES, {
  fpQxDrive: Object.assign({}, QX_POSES.spSlam),
  fpQxDriveF: Object.assign({}, QX_POSES.spSlamF),
  fpQxLean: qxT(16, -27, 38, { adv: 1, ff: 14, fb: -10, drop: 8, lean: 12, tip: 14, mz: 1, st: 0 }),
  fpQxPry0: qxT(13, -35, 46, { adv: 1, ff: 13, fb: -9, drop: 3, lean: 4, tip: -4, mz: 1, st: 0 }),
  fpQxPry: qxT(11, -23, 32, { adv: 1, ff: 15, fb: -10, drop: 11, lean: 16, tip: 18, mz: 1, st: 0 }),
  fpQxPryF: qxT(11, -24, 33, { adv: 1, ff: 15, fb: -10, drop: 10, lean: 15, tip: 14, mz: 1, st: 0 }),
  fpQxHold: qxT(12, -27, 38, { adv: 1, ff: 14, fb: -9, drop: 7, lean: 8, tip: -6, mz: 1, st: 0 }),
  fpQxHoldF: qxT(12, -27, 38, { adv: 1, ff: 14, fb: -9, drop: 7, lean: 7, tip: -12, mz: 1, st: 0 }),
});

// ---------------------------------------------------------------- the partner's poses for this act (view.js poseOf: a.pairK)
const fpK = (a, L) => L.map(k => ({ t: a.t0 + k[0], pose: k[1], in: k[2], ease: k[3] }));
function fpPartnerKeys(a) {
  const f = a.fp, r = T => T - a.t0;
  if (a.id === 'fpTickbird') {
    const b1 = r(a.blows[0].L), b2 = r(a.blows[1].L), S = b1 - FP_TB.spring, A = b1 + FP_TB.top;
    return fpK(a, [[0.24, 'launch', 0.2], [0.5, 'glide', 0.26], [0.86, 'flare', 0.24, 'out'], [FP_TB.land, 'fpTbPerch', 0.12, 'in'], [1.5, 'fpTbRide', 0.34],
      [S - 0.02, 'fpTbCrouch', 0.14, 'out'], [S + 0.08, 'fpTbSpring', 0.08, 'out'], [A, 'stall', 0.2, 'out'], [A + 0.14, 'fold', 0.12],
      [b2 - 0.05, 'dropA', 0.2, 'in'], [b2, 'grab', 0.05, 'lin'], [b2 + 0.2, 'grabF', 0.18, 'out'], [b2 + 0.45, 'flyOut', 0.22], [b2 + 0.86, 'home', 0.3, 'out']]);
  }
  if (a.id === 'fpBankShot' && f) {
    const v = f.side > 0 ? '' : '_', Tc = r(f.Tc), L = r(f.L);
    return fpK(a, [[0.26, 'fpMlTurn' + v, 0.3], [0.62, 'fpMlHunker' + v, 0.3, 'out'], [0.98, 'fpMlKnockA' + v, 0.16], [1.08, 'fpMlKnock' + v, 0.1, 'in'], [1.22, 'fpMlKnockA' + v, 0.14],
      [1.32, 'fpMlKnock' + v, 0.1, 'in'], [1.52, 'fpMlBrace' + v, 0.2], [Tc - 0.02, 'fpMlBrace2' + v, Math.min(0.2, Tc - 1.54)], [Tc + 0.02, 'fpMlJolt' + v, 0.04, 'in'], [Tc + 0.3, 'fpMlJoltF' + v, 0.26, 'out'],
      [Math.max(Tc + 0.6, L - 0.3), 'fpMlPeek' + v, 0.28], [L + 0.25, 'fpMlNod' + v, 0.2], [L + 0.5, 'fpMlPeek' + v, 0.2], [L + 0.95, 'tsSet', 0.3], [L + 1.4, 'idle', 0.4]]);
  }
  if (a.id === 'fpWedge' && f) {
    const Tr = r(f.Tr), L2 = r(f.L2), Ts = r(f.Ts);
    return fpK(a, [[Ts - 0.55, 'fpWwUnhook', 0.28], [Tr - 0.32, 'fpWwCrouch', 0.22, 'out'], [Tr - 0.04, 'fpWwBowl', 0.1, 'in'], [Tr, 'fpWwGo', 0.02], [Tr + 0.3, 'fpWwFollow', 0.24, 'out'],
      [L2, 'fpBsCheer', 0.14, 'out'], [L2 + 0.5, 'fpBsReach', 0.3], [L2 + FP_WW.back, 'fpBsCatch', 0.02, 'in'], [L2 + FP_WW.back + 0.3, 'rHook', 0.25, 'out'], [L2 + FP_WW.back + 0.8, 'idle', 0.4]]);
  }
  return [];
}
// the Sackhead's own poses in Bank Shot, turned the right way for where the Miller stands, and the tail's catch on time
{
  const ko = ART.sackhead.keysOf;
  ART.sackhead.keysOf = function (a, K) {
    const K0 = ko ? ko.call(this, a, K) : K;
    if (a.id !== 'fpBankShot' || !a.fp || a.fp.side > 0) return K0;
    const P = this.poses; for (const k of K0) if (P[k.pose + '_']) k.pose = k.pose + '_';
    return K0;
  };
}
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'fpPair' && e.act) { e.act.pairK = fpPartnerKeys(e.act); e.act.fpv = null; }
    return r;
  };
}

// ---------------------------------------------------------------- the wheel off his body
{
  const SQW = sqWheel, d0 = ART.sackhead.draw;
  ART.sackhead.draw = function (p, st, o) {
    if (!(p.nw > 0.5)) return d0.call(this, p, st, o);
    sqWheel = () => {};
    try { return d0.call(this, p, st, o); } finally { sqWheel = SQW; }
  };
  // the wheel drawn on its own: hub h px off the floor at (x, y), turned rot degrees
  const W = { st: {}, key: null };
  var fpWheelSprite = (q, x, y, h, rot, hoops, sink) => {
    const key = Math.round(rot / 7.5) + '|' + hoops;
    if (W.key !== key) { castRamps(SQ); prBegin(-16, -30, 16, 4); SQW({ x: 0, y: -12 }, rot, 1, SQ.R, hoops); sprKeep(W.st, true, null, '#ffe0b0'); W.key = key; }
    // its shadow on the floor, smaller and fainter as it goes up
    const k = clamp(1 - h / 90, 0.25, 1), rx = Math.round(10 * k);
    q.globalAlpha = 0.45 * k; q.fillStyle = '#05040a';
    for (let dx = -rx; dx <= rx; dx++) { const yy = Math.round(Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx))) * 2); q.fillRect(Math.round(x + dx), Math.round(y) - yy, 1, yy * 2 + 1); }
    q.globalAlpha = 1;
    const lit = typeof Light !== 'undefined' && Light.at ? Light.at(x) : null;
    sprDraw(q, W.st, x, y - (h - 12) + (sink || 0), lit ? { shade: lit.shade, rimL: lit.rimL, rimR: lit.rimR } : {});
  };
}

// ---------------------------------------------------------------- where things are
// The Tusker as it is drawn at fight time T (pure: from its keys, as view.js draws it), and the point on its back where
// a rider's feet go: { x, y (the floor line it stands on), h (up from there) }
function fpSaddle(V, a, T) {
  const tu = a.actor, v = V.of(tu); if (!v) return { x: tu.x, y: tu.y, h: 50 };
  const A = v.art, strike = V.strikeAt(a), td = V.dispTime(a, T), p = Object.assign({}, poseAt(actionKeys(a), A.poses, A.rest, td));
  const x = Math.round(lerp(tu.x, strike.x, p.adv || 0) + V.pastOf(a, p)), y = Math.round(lerp(tu.y, strike.y, p.adv || 0));
  p.gait = V.gaitOf({ x, u: tu, art: A }, a, strike);
  const J = ART.tusker.joints(p), pt = J.T(J.B(-5, -38)), yc = Math.cos((p.yaw || 0) * D2R);
  return { x: x + pt.x * yc, y, h: -pt.y };
}
// the bird's pose now (as view.js poses a partner), and how far its feet hang under its body for that pose
function fpBirdPose(V, a, v, t) { return poseAt(a.pairK, v.art.poses, v.art.rest, a.t0 + Math.floor((t - a.t0) * 30 + 1e-6) / 30); }
const fpFeet = p => 1.45 * ((p.hov || 0) - 4);
// The Duskwing's path through Tickbird: { x, y, h } its feet, fight seconds
function fpBirdAt(V, a, t) {
  const bird = a.partner, tg = a.target, b1 = a.blows[0].L, b2 = a.blows[1].L, T0 = a.t0;
  const home = { x: bird.x, y: bird.y }, land = T0 + FP_TB.land, S = b1 - FP_TB.spring, A = b1 + FP_TB.top;
  const front = (V.artOf(tg).front || 0), hit = { x: tg.x + 6 + front, y: tg.y + 2 }, apex = { x: tg.x + 60 + front, y: tg.y + 1, h: 118 };
  const hov = pose => fpFeet(V.of(bird).art.poses[pose] || {});
  if (t < T0 + 0.24) return { x: home.x, y: home.y, h: null };
  if (t < land) {
    const s = smooth((t - T0 - 0.24) / (land - T0 - 0.24)), sd = fpSaddle(V, a, t), f0 = hov('launch');
    return { x: lerp(home.x, sd.x, s), y: lerp(home.y, sd.y + 1, s), h: lerp(f0, sd.h, s) + 36 * Math.sin(Math.PI * s) };
  }
  if (t < S) { const sd = fpSaddle(V, a, t); return { x: sd.x, y: sd.y + 1, h: sd.h }; }
  if (t < A) {
    const s0 = fpSaddle(V, a, S), s = easeOut(clamp((t - S) / (A - S), 0, 1));
    return { x: lerp(s0.x, apex.x, s), y: lerp(s0.y + 1, apex.y, s), h: lerp(s0.h, apex.h, s) };
  }
  // the cut: they fell to the tusks, so it peels off and beats home
  const cut = a.done && a.bi < 2 && a.endT < Infinity;
  if (cut) {
    const e = a.endT - 0.06, s = smooth(clamp((t - A) / Math.max(0.2, e - A), 0, 1));
    return { x: lerp(apex.x, home.x, s), y: lerp(apex.y, home.y, s), h: lerp(apex.h, hov('home'), s) + 20 * Math.sin(Math.PI * s), done: t >= e };
  }
  // (its feet come down on their head and shoulders, over the Tusker's snout, not on the floor)
  if (t < b2) { const s = clamp((t - A) / (b2 - A), 0, 1); return { x: lerp(apex.x, hit.x, smooth(s)), y: hit.y, h: lerp(apex.h, FP_TB.rake, easeIn(s)) }; }
  if (t < b2 + 0.45) { const s = (t - b2) / 0.45; return { x: hit.x + 6 * s, y: hit.y, h: FP_TB.rake - 6 * Math.sin(Math.PI * Math.min(1, s * 2.5)) + 30 * s * s }; }
  const e = b2 + 0.88, s = smooth(clamp((t - b2 - 0.45) / (e - b2 - 0.45), 0, 1));
  return { x: lerp(hit.x + 6, home.x, s), y: lerp(hit.y, home.y, s), h: lerp(FP_TB.rake + 30, hov('home'), s) + 26 * Math.sin(Math.PI * s), done: t >= e };
}
function fpPosAt(V, v, t) {
  const F = V.F, a = F && F.act;
  if (!a || !a.move.fp || a.partner !== v.u || a.id !== 'fpTickbird' || !a.pairK) return null;
  // (cut short: its poses after the tusks become a beat home)
  if (a.done && a.bi < 2 && !a.fpCutK) {
    a.fpCutK = true; const T = a.blows[0].L + FP_TB.top;
    a.pairK = a.pairK.filter(k => k.t <= T).concat([{ t: T + 0.3, pose: 'flyOut', in: 0.26 }, { t: a.endT - 0.1, pose: 'home', in: 0.3, ease: 'out' }]);
  }
  const o = fpBirdAt(V, a, t);
  if (o.done) return null;
  const p = fpBirdPose(V, a, v, t);
  return { x: Math.round(o.x), y: Math.round(o.y), up: o.h == null ? Math.round(o.up || 0) : Math.round(o.h - fpFeet(p)), flip: null };
}
function fpHook() {
  if (View.posHook && View.posHook.fp) return;
  const ph0 = View.posHook;
  const h = function (v, t) { const o = ph0 ? ph0.call(this, v, t) : null; return o || fpPosAt(View, v, t); };
  h.fp = true; View.posHook = h;
}
{
  const rs0 = View.reset;
  View.reset = function (F) { fpHook(); return rs0.call(this, F); };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', fpHook);
}

// The wheel's path (Bank Shot, Wedge and Wheel), fight seconds: { x, y (floor), h (hub up off it), rot, sink } or null
// while it is on him
function fpWheelAt(a, t) {
  const f = a.fp; if (!f) return null;
  const late = a.done && a.actor.kind === 'sackhead' ? (a.tailLate || 0) : 0;
  const seg = (P, Q, s) => ({ x: lerp(P.x, Q.x, s), y: lerp(P.y, Q.y, s) });
  let o = null;
  if (f.kind === 'bs') {
    if (t < f.Tr) return null;
    const Lq = f.L + late + FP_BS.back;
    if (t < f.Tc) o = Object.assign(seg(f.R0, f.C, (t - f.Tr) / (f.Tc - f.Tr)), { h: 12 });
    else if (t < f.L) { const s = (t - f.Tc) / (f.L - f.Tc); o = Object.assign(seg(f.C, f.E, s), { h: 12 + 7 * Math.sin(Math.PI * clamp(s / 0.16, 0, 1)) }); }
    else if (t < Lq) { const s = clamp((t - f.L) / (Lq - f.L), 0, 1); o = Object.assign(seg(f.E, f.Q, smooth(s) * 0.85 + s * 0.15), { h: lerp(12, 14, s) + 64 * Math.sin(Math.PI * s) }); }
    else return null;
    o.rot = (o.x - f.R0.x) / 12 / D2R;
    return o;
  }
  if (f.kind === 'ww') {
    if (t < f.Tr) return null;
    const Lq = f.L2 + FP_WW.back;
    if (t < f.Tk) o = Object.assign(seg(f.R0, f.K, (t - f.Tr) / (f.Tk - f.Tr)), { h: 12, sink: 0 });
    else if (t < f.Te) { const s = (t - f.Tk) / (f.Te - f.Tk); o = Object.assign(seg(f.K, f.E, s), { h: 12, sink: Math.round(3 * Math.min(1, s * 6)), groove: true }); }
    else if (t < f.L2) { const s = (t - f.Te) / (f.L2 - f.Te); o = Object.assign(seg(f.E, f.H, s), { h: 12 + 17 * easeOut(s), sink: Math.round(3 * (1 - s)) }); }
    else if (t < Lq) { const s = clamp((t - f.L2) / (Lq - f.L2), 0, 1); o = Object.assign(seg(f.H, f.Q, smooth(s) * 0.85 + s * 0.15), { h: lerp(29, 14, s) + 56 * Math.sin(Math.PI * s), sink: 0 }); }
    else return null;
    o.rot = (o.x - f.R0.x) / 12 / D2R;
    return o;
  }
  return null;
}
// the act the wheel belongs to: the one under way, or one just over (its wheel still on the way home)
const fpWheelAct = F => [F.act, F.lastAct].find(a => a && a.fp && (a.fp.kind === 'bs' || a.fp.kind === 'ww') && (a === F.act || !F.act));

// ---------------------------------------------------------------- effects
// A rut cut in the floor along the wheel's path (pts), with grit along it, fading
FX_KINDS.fpRut = (q, e, u, dt, t) => {
  const fade = 1 - clamp((u - 0.55) / 0.45, 0, 1);
  for (let i = 0; i < e.pts.length; i++) {
    const p = e.pts[i]; if (p.t > t) break;
    if (hash2(i, 1, e.seed) > fade) continue;
    fpq(q, p.x, p.y, i % 4 ? '#1c1a1e' : '#2a2626');
    if (hash2(i, 2, e.seed) < 0.25 * fade) fpq(q, p.x + 1, p.y - 1, FPC.stone[3]);
  }
};
// The fissure: a jagged line torn from the maul to them (front reaching at e.T0 + e.dur), a dark slot with lit lips, rust
// light glowing out of it where it has just opened, hairline cracks off it; it closes up and fades at the end
FX_KINDS.fpFissure = (q, e, u, dt, t) => {
  const n = e.pts.length, front = clamp((t - e.t0) / e.dur, 0, 1), fade = t > e.t1 ? clamp(1 - (t - e.t1) / 0.6, 0, 1) : 1;
  if (fade <= 0) return;
  for (let i = 0; i < n * front; i++) {
    const p = e.pts[i], age = t - (e.t0 + e.dur * i / n);
    if (hash2(i, 9, e.seed) > fade) continue;
    const w = p.w;
    // the slot, its lit far lip, its shadowed near lip
    for (let k = 0; k < w; k++) fpq(q, p.x, p.y + k, FPC.crack[0]);
    fpq(q, p.x, p.y - 1, i % 3 ? FPC.stone[2] : FPC.stone[1]);
    fpq(q, p.x, p.y + w, FPC.crack[2]);
    // the glow out of it, hottest at the front and fading back along it
    const hot = clamp(1 - age / 0.5, 0, 1) * fade;
    if (hot > 0.15 && w > 1) fpq(q, p.x, p.y + Math.floor(w / 2), FPC.rust[hot > 0.75 ? 1 : hot > 0.4 ? 2 : 3]);
  }
  for (const b of e.branch) if (b.i < n * front) for (let k = 0; k < b.len; k++) { if (hash2(k, b.i, e.seed) > fade) continue; fpq(q, b.x + b.dx * k, b.y + Math.round(b.dy * k), FPC.crack[k < 2 ? 0 : 1]); }
  // the front: a spark of rust as it tears
  if (front < 1) { const p = e.pts[Math.min(n - 1, Math.floor(n * front))]; fpq(q, p.x - 1, p.y - 1, FPC.rust[0], 2, 2); fpq(q, p.x + 1, p.y, FPC.rust[2]); }
};
// The slab: a block of floor heaved up under them, hinged on the side toward the wheel (a ramp), its broken lip high
// under them; dust running off its edges; then dropped back
FX_KINDS.fpSlab = (q, e, u, dt, t) => {
  const up = t < e.L1 ? easeOut(clamp((t - e.t0) / (e.L1 - e.t0), 0, 1)) * 1.12 : t < e.L1 + 0.1 ? lerp(1.12, 1, (t - e.L1) / 0.1) : 1;
  const down = clamp((t - e.drop) / 0.18, 0, 1), k = up * (1 - easeIn(down)), H = e.H * k;
  if (k <= 0.01) return;
  const xl = Math.min(e.xHi, e.xLo), xr = Math.max(e.xHi, e.xLo), len = xr - xl;
  for (let x = xl; x <= xr; x++) {
    const s = (x - e.xLo) / (e.xHi - e.xLo), top = e.y - H * s, d = Math.round(3 + 3 * s * k);
    // the top face (lit), its front face (dark, the broken stone), the cut in the floor behind it
    fpq(q, x, Math.round(top) - 2, x % 5 ? FPC.stone[3] : FPC.stone[2], 1, 2);
    fpq(q, x, Math.round(top), x % 3 ? '#46464a' : '#3a3a40', 1, d);
    fpq(q, x, Math.round(top) + d, FPC.crack[0]);
    if (s > 0.1 && hash2(x, 3, e.seed) < 0.2) fpq(q, x, Math.round(top) - 3, FPC.stone[1]);
  }
  // the broken lip under them, a few hanging chips
  const lipX = e.xHi, lipY = e.y - H;
  fpq(q, lipX, Math.round(lipY) - 2, FPC.stone[1], 1, Math.round(4 + H * 0.4));
  for (let i = 0; i < 5; i++) { const ft = ((t * 1.7 + hash2(i, 4, e.seed)) % 0.6) / 0.6; fpq(q, lipX + (e.xHi > e.xLo ? 1 : -1) * (1 + i % 3), lipY + ft * (H + 2), FPC.stone[2 + (i % 2)]); }
};
// The talons raking down: three claw lines across them, drawn in as the foot comes through, fading in steps
FX_KINDS.fpRake = (q, e, u) => {
  const draw = clamp(u / 0.18, 0, 1), fade = u < 0.5 ? 1 : 1 - (u - 0.5) / 0.5;
  for (let c = -1; c <= 1; c++) {
    const L = 26 - Math.abs(c) * 4, n = Math.round(L * draw);
    for (let i = 0; i < n; i++) {
      const s = i / L, x = e.x + 10 - s * 20 + c * 4, y = e.y - 14 + s * 26 + c * 2;
      if (hash2(i, c + 5, e.seed) > fade * 1.2) continue;
      const tone = FPC.claw[Math.min(4, Math.floor((1 - fade) * 3 + (i > n - 4 ? 0 : 1)))];
      fpq(q, x, y, tone); if (i % 2 === 0) fpq(q, x + 1, y, FPC.claw[Math.min(4, 2 + Math.floor((1 - fade) * 2))]);
    }
  }
};
// The downdraft off its wings as it springs: arcs of pale air thrown down and out over the Tusker's back
FX_KINDS.fpGust = (q, e, u) => {
  for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) {
    const r = 8 + j * 5 + 26 * easeOut(u), a0 = 0.2 + j * 0.15, n = 10;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * 1.0, x = e.x + sd * Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.55;
      if (hash2(i, j + (sd > 0 ? 7 : 3), e.seed) < u * 1.1) continue;
      fpq(q, x, y, FPC.air[Math.min(3, j + Math.floor(u * 3))]);
    }
  }
};
// The streak behind the dropping bird: three violet lines along where its talons have just been
FX_KINDS.fpDive = (q, e, u, dt, t) => {
  const V = typeof View !== 'undefined' ? View : null, a = e.act; if (!V || !a || !a.partner) return;
  const T1 = Math.min(t, e.end), T0 = Math.max(e.from, T1 - 0.2), fade = t > e.end ? clamp(1 - (t - e.end) / 0.25, 0, 1) : 1;
  if (T1 <= T0 || fade <= 0) return;
  for (let i = 0; i <= 14; i++) {
    const T = lerp(T0, T1, i / 14), o = fpBirdAt(V, a, T), k = i / 14;
    for (const c of [-3, 0, 3]) {
      if (hash2(i, c + 9, e.seed) > fade * (0.4 + 0.6 * k)) continue;
      fpq(q, o.x + c - 2, o.y - o.h - 10 + Math.abs(c) * 0.5, FPC.claw[Math.min(4, Math.floor((1 - k) * 4) + (c ? 1 : 0))]);
    }
  }
};
// Speed lines off the wheel: short grey strokes trailing it
FX_KINDS.fpWhirr = (q, e, u, dt, t) => {
  const a = e.act, now = fpWheelAt(a, t), was = fpWheelAt(a, t - 0.07); if (!now || !was) return;
  const dx = now.x - was.x, dy = (now.y - now.h) - (was.y - was.h), L = Math.hypot(dx, dy); if (L < 6) return;
  for (const o of [-6, 0, 6]) for (let i = 0; i < Math.min(14, L); i++) { if (hash2(i, o + 20, e.seed) < 0.3) continue; const s = i / L; fpq(q, now.x - dx * s * 1.4 - Math.sign(dx) * 12, now.y - now.h + o - dy * s, i < 4 ? FPC.stone[2] : FPC.stone[3]); }
};

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // stone on stone, hard and bright: the clack
  fpClack(S, t) { S.burst(t, { dur: 0.025, f: 2600, q: 5, gain: 0.26 }); S.burst(t + 0.004, { dur: 0.05, f: 1100, q: 3, gain: 0.16 }); S.thump(t, { f0: 240, f1: 120, dur: 0.08, gain: 0.14 }); S.debris(t + 0.02, 4, 0.2, 1600, 3200, 0.03); },
  // the floor tearing open
  fpRip(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 900, f1: 300, q: 1.2, gain: 0.12 }); S.debris(t + 0.05, 8, 0.45, 900, 2600, 0.03); S.thump(t, { f0: 90, f1: 40, dur: 0.3, gain: 0.18 }); },
});

// ---------------------------------------------------------------- each move's effects, as the leader's art plays it
// (once a moment passes: due; things the move's blows do only if they land: live)
function fpTimed(V, a, t, due) {
  const live = i => !(a.done && i >= a.bi), sh = (T, amp, len) => { V.shake = { t0: T, amp, len: len || 0.25 }; };
  if (a.id === 'fpTickbird') {
    const tu = a.actor, bird = a.partner, b1 = a.blows[0].L, b2 = a.blows[1].L, T0 = a.t0, land = T0 + FP_TB.land, S = b1 - FP_TB.spring, tv = V.of(a.target);
    if (!bird || !tv) return;
    if (due('scr', T0 + 0.24)) Sfx.play('dScreech', T0 + 0.24 - t);
    // it lands on the Tusker: a thump, grit off its fur, the Tusker grunts
    if (due('land', land)) { const sd = fpSaddle(V, a, land); Sfx.play('dFlap', land - t); Sfx.play('tSnort', land + 0.27 - t); Fx.dust({ x: sd.x - 10, y: sd.y - sd.h + 2, dir: -1, n: 3, t0: land }); Fx.dust({ x: sd.x + 10, y: sd.y - sd.h + 2, dir: 1, n: 3, t0: land }); Fx.kind('sqGrit', { x: sd.x, y: sd.y - sd.h, n: 8, dir: 0, t0: land, life: 0.5, seed: 801 }); }
    // the gallop: a trail of dust, hooves
    for (let i = 0; i < 6; i++) { const T = b1 - 0.4 + i * 0.07; if (due('gd' + i, T)) { const sd = fpSaddle(V, a, T); Fx.dust({ x: sd.x + 24, y: sd.y, dir: 1, n: 4, t0: T }); Sfx.play('hoof', T - t); } }
    // the spring off its back: the downdraft, dust off the floor each side of the Tusker, a screech
    if (due('spr', S)) { const sd = fpSaddle(V, a, S); Fx.kind('fpGust', { x: sd.x, y: sd.y - sd.h + 4, t0: S, life: 0.32 }); Fx.dust({ x: sd.x - 22, y: sd.y, dir: -1, n: 5, t0: S + 0.04 }); Fx.dust({ x: sd.x + 22, y: sd.y, dir: 1, n: 5, t0: S + 0.04 }); Sfx.play('dFlap', S - t); Sfx.play('dScreech', S + 0.06 - t); }
    // the drop: the streak behind it, the whistle of the fall
    if (live(1) && due('dive', b1 + FP_TB.top + 0.12)) { const T = b1 + FP_TB.top + 0.12; Fx.kind('fpDive', { act: a, from: T, end: b2, t0: T, life: b2 - T + 0.3 }); }
    // the tusks
    if (live(0) && due('h1', b1)) {
      Fx.sparks({ x: tv.x + 10, y: tv.y - 22, t0: b1, n: 12, dx: -1, dy: -0.6, tones: ['#fff4dc', '#ffc062', '#a8501a'] });
      for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 14, y: tv.y, dir: dd, n: 7, t0: b1 });
      sh(b1, 4.5);
    }
    // the talons from above: three claw lines, scales, a slam into the floor under them
    if (live(1) && due('h2', b2)) {
      Fx.kind('fpRake', { x: tv.x, y: tv.y - 24, t0: b2, life: 0.4 });
      Fx.add({ type: 'scales', life: 1.0, x: tv.x + 8, y: tv.y - 30, dir: 1, n: 10, floorY: tv.y + 2, hot: true, t0: b2 });
      Fx.ring({ x: tv.x + 4, y: tv.y + 1, r0: 4, r1: 30, ry: 0.3, t0: b2, life: 0.3, tones: FPC.claw.slice(0, 3) });
      Fx.dust({ x: tv.x - 10, y: tv.y, dir: -1, n: 5, t0: b2 + 0.02 }); Fx.dust({ x: tv.x + 14, y: tv.y, dir: 1, n: 5, t0: b2 + 0.02 });
      V.lights.push({ x: tv.x, y: tv.y - 24, r: 40, col: [200, 170, 255], a: 0.3, t0: b2, life: 0.16 });
      sh(b2, 4, 0.3); Sfx.play('dScreech', b2 + 0.05 - t);
    }
    if (due('home', b2 + 0.5)) Sfx.play('dFlap', b2 + 0.5 - t);
    return;
  }
  const f = a.fp; if (!f) return;
  const rutPts = (P, Q, T0, T1, sink) => { const L = Math.max(1, Math.round(fpDist(P, Q))), out = []; for (let i = 0; i <= L; i++) { const s = i / L; out.push({ x: Math.round(lerp(P.x, Q.x, s)), y: Math.round(lerp(P.y, Q.y, s)) + (sink || 0), t: lerp(T0, T1, s) }); } return out; };
  if (a.id === 'fpBankShot') {
    const mv = V.of(a.partner), tv = V.of(a.target), late = a.done ? (a.tailLate || 0) : 0, Lq = f.L + late + FP_BS.back;
    // the Miller's two knocks on his stone: ready
    for (const [k, T] of [['k1', a.t0 + 1.08], ['k2', a.t0 + 1.32]]) if (due(k, T)) { Sfx.play('mlKnock', T - t); if (mv) Fx.kind('mlPuff', { x: mv.x - f.side * 10, y: mv.y - 30, r: 5, n: 3, t0: T, life: 0.5 }); }
    // the bowl
    if (due('rel', f.Tr)) { Sfx.play('sqBowl', f.Tr - t); Fx.dust({ x: f.R0.x, y: f.R0.y, dir: -f.side, n: 5, t0: f.Tr }); Fx.kind('fpRut', { pts: rutPts(f.R0, f.C, f.Tr, f.Tc), t0: f.Tr, life: 2.4, floor: true }); }
    for (let i = 0; i < 3; i++) { const T = f.Tr + (f.Tc - f.Tr) * (i + 0.5) / 3; if (due('r1' + i, T)) Sfx.play('sqStep', T - t); }
    // the clack: the cue
    if (due('clack', f.Tc)) {
      const c = { x: f.C.x + f.side * 10, y: f.C.y - 14 };
      Sfx.play('fpClack', f.Tc - t);
      Fx.star({ x: c.x, y: c.y, t0: f.Tc, size: 11, life: 0.16 });
      Fx.ring({ x: c.x, y: c.y, r0: 3, r1: 26, ry: 0.95, t0: f.Tc, life: 0.26, tones: ['#ffffff', '#ffe8c8', '#c8a080'] });
      Fx.sparks({ x: c.x, y: c.y, dx: -f.side, dy: -0.5, n: 14, speed: 150, t0: f.Tc, tones: FPC.rust.slice(0, 4) });
      Fx.kind('sqGrit', { x: c.x, y: c.y, n: 14, dir: -f.side, t0: f.Tc, life: 0.6, seed: 811 });
      if (mv) Fx.kind('mlPuff', { x: mv.x, y: mv.y - 26, r: 14, n: 8, t0: f.Tc + 0.03, life: 0.9 });
      V.lights.push({ x: c.x, y: c.y, r: 46, col: [255, 236, 210], a: 0.42, t0: f.Tc, life: 0.14 });
      sh(f.Tc, 2.6, 0.2);
      Fx.kind('fpRut', { pts: rutPts(f.C, f.E, f.Tc, f.L), t0: f.Tc, life: 2.2, floor: true });
      Fx.kind('fpWhirr', { act: a, t0: f.Tc + 0.04, life: f.L - f.Tc - 0.04 });
    }
    for (let i = 0; i < 6; i++) { const T = f.Tc + (f.L - f.Tc) * (i + 0.5) / 6, o = fpWheelAt(a, T); if (o && due('g' + i, T)) { Fx.kind('sqGrit', { x: o.x, y: o.y, n: 4, dir: 1, t0: T, life: 0.4, seed: 820 + i }); if (i % 2) Sfx.play('sqStep', T - t); } }
    // it hits them, and bounces back up off them
    if (tv && live(0) && due('hit', f.L)) {
      Fx.kind('sqGrit', { x: tv.x + 6, y: tv.y - 20, n: 16, dir: 1, t0: f.L, life: 0.6, seed: 831 });
      Fx.ring({ x: tv.x + 8, y: tv.y - 18, r0: 3, r1: 20, ry: 0.9, t0: f.L, life: 0.22, tones: FPC.stone.slice(0, 3) });
      sh(f.L, 4, 0.26);
    }
    if (due('up', f.L + 0.05)) Sfx.play('sqWhoosh', f.L + 0.05 - t);
    // into the hook
    if (due('catch', Lq)) { const sv = V.of(a.actor); Sfx.play('sqClank', Lq - t); if (sv) Fx.sparks({ x: f.Q.x, y: f.Q.y - 20, dx: 1, dy: -0.6, n: 5, speed: 70, t0: Lq, tones: FPC.rust.slice(0, 3) }); }
    return;
  }
  if (a.id === 'fpWedge') {
    const tv = V.of(a.target), Lq = f.L2 + FP_WW.back;
    // the maul into the floor
    if (due('slam', f.Ts)) {
      Sfx.play('qxSlam', f.Ts - t);
      Fx.kind('sqCrack', { x: f.S.x, y: f.S.y, t0: f.Ts, life: 1.8, seed: 841 });
      Fx.kind('sqGrit', { x: f.S.x, y: f.S.y, n: 16, dir: f.dir, t0: f.Ts, life: 0.6, seed: 842 });
      Fx.ring({ x: f.S.x, y: f.S.y + 1, r0: 6, r1: 46, ry: 0.28, t0: f.Ts, life: 0.4, tones: FPC.rust.slice(1, 4) });
      for (const dd of [-1, 1]) Fx.dust({ x: f.S.x + dd * 10, y: f.S.y, dir: dd, n: 7, t0: f.Ts });
      sh(f.Ts, 6, 0.3);
      // the fissure across the floor to them
      const L = Math.max(2, Math.round(fpDist(f.S, f.Z))), pts = [], branch = [];
      for (let i = 0; i <= L; i++) {
        const s = i / L, wob = Math.round((hash2(Math.floor(i / 5), 1, 61) - 0.5) * 3 + (hash2(i, 2, 61) - 0.5) * 1.2);
        pts.push({ x: Math.round(lerp(f.S.x, f.Z.x, s)), y: Math.round(lerp(f.S.y, f.Z.y, s)) + wob, w: s < 0.04 || s > 0.97 ? 1 : 2 + (hash2(i, 3, 61) < 0.3 ? 1 : 0) });
        if (i % 13 === 6) branch.push({ i, x: pts[i].x, y: pts[i].y, dx: (hash2(i, 4, 61) < 0.5 ? 1 : -1), dy: (hash2(i, 5, 61) - 0.5) * 1.4, len: 3 + Math.floor(hash2(i, 6, 61) * 5) });
      }
      Fx.kind('fpFissure', { pts, branch, t0: f.Ts, dur: f.crack, t1: Math.max(f.L1, Lq) + 0.2, life: Math.max(f.L1, Lq) - f.Ts + 0.9, floor: true });
      Sfx.play('fpRip', f.Ts + 0.04 - t);
    }
    // chips popping up at the crack's front as it runs
    for (let i = 0; i < 6; i++) { const T = f.Ts + f.crack * (i + 0.5) / 6, s = (i + 0.5) / 6; if (due('cf' + i, T)) Fx.kind('sqGrit', { x: lerp(f.S.x, f.Z.x, s), y: lerp(f.S.y, f.Z.y, s), n: 6, dir: f.dir, t0: T, life: 0.45, seed: 850 + i }); }
    // the Sackhead bowls it into the crack
    if (due('rel', f.Tr)) { Sfx.play('sqBowl', f.Tr - t); Fx.dust({ x: f.R0.x, y: f.R0.y, dir: -f.dir, n: 5, t0: f.Tr }); Fx.kind('fpRut', { pts: rutPts(f.R0, f.K, f.Tr, f.Tk), t0: f.Tr, life: 2, floor: true }); }
    if (due('in', f.Tk)) { Sfx.play('sqStone', f.Tk - t); Fx.sparks({ x: f.K.x, y: f.K.y - 2, dx: f.dir, dy: -0.8, n: 8, speed: 100, t0: f.Tk, tones: FPC.rust.slice(0, 4) }); Fx.kind('fpWhirr', { act: a, t0: f.Tk + 0.03, life: f.L2 - f.Tk }); }
    // it grinds down the crack: sparks off both lips
    const n = Math.max(2, Math.round((f.Te - f.Tk) / 0.07));
    for (let i = 0; i < n; i++) { const T = f.Tk + (f.Te - f.Tk) * (i + 0.5) / n, o = fpWheelAt(a, T); if (o && due('gr' + i, T)) { Fx.sparks({ x: o.x + f.dir * 2, y: o.y - 1, dx: -f.dir, dy: -0.9, n: 3, speed: 90, t0: T, tones: FPC.rust.slice(0, 4) }); if (i % 2 === 0) Sfx.play('sqGrind', T - t); } }
    // the slab heaves up under them (the Ox's heave on the pole), a ramp; it drops back after the wheel has gone up it
    if (due('rum', f.L1 - 0.24)) Sfx.play('qxRumble', f.L1 - 0.24 - t);
    if (tv && due('slab', f.L1 - 0.12)) {
      Fx.kind('fpSlab', { y: f.Z.y + 1, xHi: f.Z.x + f.dir * 2, xLo: f.E.x - f.dir * 6, H: 20, L1: f.L1, drop: Math.max(f.L1 + 0.4, f.L2 + 0.12), t0: f.L1 - 0.12, life: Math.max(f.L1 + 0.4, f.L2 + 0.12) - f.L1 + 0.42 });
    }
    if (tv && live(0) && due('h1', f.L1)) { Fx.kind('sqGrit', { x: tv.x, y: tv.y - 4, n: 18, dir: 0, t0: f.L1, life: 0.7, seed: 861 }); for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 12, y: tv.y, dir: dd, n: 6, t0: f.L1 }); sh(f.L1, 4.5, 0.3); }
    const drop = Math.max(f.L1 + 0.4, f.L2 + 0.12) + 0.18;
    if (due('dropS', drop)) { Sfx.play('qxStamp', drop - t); for (const dd of [-1, 1]) Fx.dust({ x: f.Z.x - f.dir * 10 + dd * 12, y: f.Z.y, dir: dd, n: 6, t0: drop }); }
    if (due('ramp', f.Te)) Sfx.play('sqWhoosh', f.Te - t);
    if (tv && live(1) && due('h2', f.L2)) {
      Fx.kind('sqGrit', { x: tv.x + 6, y: tv.y - 24, n: 16, dir: -f.dir, t0: f.L2, life: 0.6, seed: 871 });
      Fx.ring({ x: tv.x + 8, y: tv.y - 24, r0: 3, r1: 22, ry: 0.9, t0: f.L2, life: 0.22, tones: FPC.stone.slice(0, 3) });
      Fx.sparks({ x: tv.x + 8, y: tv.y - 24, dx: -1, dy: -0.4, n: 10, speed: 120, t0: f.L2, tones: FPC.rust.slice(0, 4) });
      sh(f.L2, 5, 0.28);
    }
    if (due('catch', Lq)) { Sfx.play('sqClank', Lq - t); Fx.sparks({ x: f.Q.x, y: f.Q.y - 20, dx: 1, dy: -0.6, n: 5, speed: 70, t0: Lq, tones: FPC.rust.slice(0, 3) }); }
  }
}
for (const kind of ['tusker', 'sackhead', 'quarryox']) {
  const A = ART[kind]; if (!A) continue;
  const ax0 = A.actFx;
  A.actFx = function (V, a, t, due, dir) {
    if (!a.move.fp) return ax0 ? ax0.call(this, V, a, t, due, dir) : undefined;
    fpTimed(V, a, t, due);
  };
}
// the wheel, drawn on its own while it rolls (over the fighters)
{
  const d0 = Fx.draw;
  Fx.draw = function (q, t) {
    const r = d0.call(this, q, t), V = typeof View !== 'undefined' ? View : null, F = V && V.F;
    const a = F && fpWheelAct(F);
    if (a && a.actor && a.fp) {
      const o = fpWheelAt(a, t), s = a.fp.kind === 'bs' ? a.actor : a.partner;
      if (o && s) fpWheelSprite(q, o.x, o.y, o.h, o.rot, s.platesMax ? s.plates : 2, o.sink);
    }
    return r;
  };
}

// ---------------------------------------------------------------- (v0.89.1, plan 43) the pairs' own effects
// Bank Shot is a billiard shot. The wheel goes off with a comet of grit behind it; the millstone rings like a gong, its
// furrowed face standing in the air as it is struck, and the flour off it is blown away in a ring with the wheel's own
// round hole through it; from there the wheel burns rust hot all the way to the one at the back, and goes into them like
// a break shot, chips and sparks opening in a fan ahead of it.
// Wedge and Wheel is a split. The floor stands up in square teeth along both sides of the crack as it runs, red light
// between them; the wheel comes down the middle and the teeth fall behind it under a rooster's tail of sparks; the slab
// throws up blocks behind them as it heaves; and off the top of it the wheel leaves a hoop of fire and goes through it.
{
  const X = A1FX, RU = ['#ffffff', '#ffd8a8', '#f08a4a', '#b04a22', '#4a1c0c'], FL = ['#ddd5cc', '#aea4a4', '#766d78'], GR = ['#d0c6b4', '#a0967f', '#6a6252'], BL = ['#16161a', '#46464a', '#85827a', '#e6dcc6'], SN = ['#1c1a18', '#56524a', '#86806e', '#e8e0d0'];
  const mid = (a, t) => { const o = fpWheelAt(a, t); return o ? [o.x, o.y - o.h, o.y] : null; };
  // the comet behind the wheel, along the way it really went (fpWheelAt): a hot core and its edges frayed, or only grit
  FX_KINDS.a1fpComet = (q, e, u, dt, t) => {
    if (t > e.end + 0.12) return; const T = Math.min(t, e.end), n = e.hot ? 26 : 18, late = Math.max(0, t - e.end) / 0.12;
    for (let i = n; i >= 1; i--) { const tt = T - i / n * e.len * (1 - late), p = tt > e.t0 ? mid(e.act, tt) : null; if (!p) continue; const k = 1 - i / n, h = hash2(i, Math.floor(t * 30), e.seed), r = 2 + 9 * k;
      if (e.hot) { if (h > 0.25 + 0.7 * k) continue; X.puff(q, p[0] + (h - 0.5) * 3, p[1] + (hash2(i, Math.floor(t * 30) + 3, e.seed) - 0.5) * 6 * (1 - k), r, 0.55 - 0.5 * k, k > 0.75 ? [RU[1], RU[2], RU[3]] : k > 0.4 ? [RU[2], RU[3], RU[4]] : [RU[3], RU[4], RU[4]], e.seed + i, 0.75); }
      else if (i % 2) X.puff(q, p[0], p[2] - 2 - 5 * (1 - k) * h - r * 0.4, r * 0.7, 0.7 - 0.6 * k, GR, e.seed + i, 0.75); }
  };
  // the gong: the stone's face in light, seen edge on (it faces along the floor), ringing outward twice; the flour off
  // it blown out round a clean hole
  FX_KINDS.a1fpGong = (q, e, u, dt) => {
    const k = clamp((u - 0.35) / 0.65, 0, 1);
    for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + 0.2, h = hash2(i, 1, e.seed), R = 15 + 26 * easeOut(Math.min(1, u * 1.6)) * (0.8 + 0.4 * h); X.puff(q, e.x + e.side * (8 + 16 * u) + Math.cos(an) * R * 0.5, e.y + Math.sin(an) * R + 8 * u * u, 5 + 4 * h, clamp((u - 0.12) / 0.6, 0, 1), FL, e.seed + i); }
    for (let r = 0; r < 3; r++) { const s = clamp(u * 1.9 - r * 0.28, 0, 1); if (s <= 0 || s >= 1) continue; const R = 14 + 30 * easeOut(s), n = 40; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 0.8) / n * TAU; if (hash2(i, r, e.seed) < s * 1.1 - 0.35) continue; X.ln(q, e.x + Math.cos(a0) * R * 0.42, e.y + Math.sin(a0) * R, e.x + Math.cos(a1) * R * 0.42, e.y + Math.sin(a1) * R, s < 0.3 ? RU[0] : s < 0.65 ? RU[1] : RU[2], 1, s < 0.5 ? 2 : 1); } }
    if (k < 1) for (let i = 0; i < 8; i++) { const an = (i / 8 + 0.06) * TAU, c = Math.cos(an) * 0.42, s = Math.sin(an); X.ln(q, e.x + c * 7, e.y + s * 7, e.x + c * 20 * (1 - k * 0.4), e.y + s * 20 * (1 - k * 0.4), u < 0.2 ? RU[0] : RU[2], 1 - k, 2); }
    if (u < 0.2) for (const an of [0, 34, -34, 68, -68]) X.shard(q, e.x, e.y, e.side > 0 ? 180 - an : an, (50 - Math.abs(an) * 0.4) * (1 - u * 3), 6, [null, RU[2], RU[1], RU[0]]);
  };
  // the break: what it hits opens ahead of it in a fan, five hard lines and the chips between them
  FX_KINDS.a1fpFan = (q, e, u, dt) => {
    const k = clamp((u - 0.15) / 0.4, 0, 1), go = Math.min(1, u * 10);
    if (k < 1) for (let i = -2; i <= 2; i++) { const an = (e.dir > 0 ? 0 : 180) - e.dir * -i * 24 - e.dir * 10, L = (58 - Math.abs(i) * 9) * go; X.shard(q, e.x + Math.cos(an * D2R) * 34 * k, e.y + Math.sin(an * D2R) * 34 * k, an, L * (1 - k), (8 - Math.abs(i)) * (1 - k * 0.5), [null, i ? RU[3] : RU[2], i ? RU[2] : RU[1], RU[0]]); }
    if (u < 0.35) X.band(q, e.x, e.y, 17 + 5 * easeOut(u * 2.8), 5, 0, 360, 1, 1, u < 0.1 ? [RU[0], RU[0], RU[1]] : [RU[1], RU[2], RU[3]], clamp((u - 0.12) / 0.23, 0, 1), e.seed);
    X.debris(q, { x: e.x, y: e.y, n: 12, sp: 190, up: 120, dir: e.dir, fy: e.fy, size: 5, seed: e.seed, lie: 0.6 }, dt, SN);
  };
  // the split: square teeth of floor stood up both sides of the crack, one pair after another as it runs, hot between;
  // each pair drops as the wheel goes by it
  FX_KINDS.a1fpTeeth = (q, e, u, dt, t) => {
    const n = Math.max(6, Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 11)), d = Math.sign(e.x1 - e.x0) || 1;
    for (const back of [1, 0]) for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, a = t - e.t0 - e.run * s, h = hash2(i, 1 + back, e.seed); if (a < 0) continue;
      const off = t - (s < e.k ? e.t0 + e.run + 0.25 + s * 0.2 : lerp(e.in0, e.in1, (s - e.k) / (1 - e.k))), up = (a < 0.07 ? easeOut(a / 0.07) * 1.15 : 1) * (1 - easeIn(clamp(off / 0.16, 0, 1))), H = (7 + 9 * h) * up; if (H < 1.5) continue;
      const x = lerp(e.x0, e.x1, s) + (h - 0.5) * 4, y = lerp(e.y0, e.y1, s) + (back ? -3 : 5), w = 4 + 2 * h, tip = d * 3 + (h - 0.5) * 6;
      X.poly(q, [[x - w - 1, y + 1], [x - w + tip - 1, y - H - 1], [x + w + tip + 1, y - H * 0.75 - 1], [x + w + 1, y + 1]], BL[0]); X.poly(q, [[x - w, y], [x - w + tip, y - H], [x + tip, y - H * 0.9], [x, y]], BL[2]); X.poly(q, [[x, y], [x + tip, y - H * 0.9], [x + w + tip, y - H * 0.75], [x + w, y]], BL[1]);
      X.ln(q, x - w + tip, y - H, x + w + tip, y - H * 0.78, a < 0.12 ? '#ffffff' : BL[3]); if (a < 0.5) X.ln(q, x - w, y + (back ? 1 : -1), x + w, y + (back ? 1 : -1), a < 0.12 ? RU[1] : a < 0.28 ? RU[2] : RU[3]); }
  };
  FX_FLOOR.add('a1fpTeeth');
  // the rooster's tail: sparks thrown up and back off the rim, in one curling sheet, for as long as it grinds
  FX_KINDS.a1fpTail = (q, e, u, dt, t) => {
    for (let i = 0; i < 46; i++) { const h = j => hash2(i, j, e.seed), born = e.t0 + h(1) * (e.end - e.t0), a = t - born, L = 0.16 + 0.16 * h(2); if (a < 0 || a > L) continue; const p = mid(e.act, born); if (!p) continue;
      const an = (-100 - 52 * h(3)) * D2R, sp = 120 + 130 * h(4), P = s => [p[0] - e.dir * (6 - Math.cos(an) * sp * s), p[2] - 2 + Math.sin(an) * sp * s + 300 * s * s], b = P(Math.max(0, a - 0.045)), c = P(a), k = a / L; X.ln(q, b[0], b[1], c[0], c[1], k < 0.3 ? RU[1] : k < 0.65 ? RU[2] : RU[3], 1, k < 0.45 ? 2 : 1); }
  };
  // the heave: blocks of floor thrown up behind them by the slab, square cut, with the dust driven out low
  FX_KINDS.a1fpHeave = (q, e, u, dt) => {
    const rise = dt < 0.07 ? easeOut(dt / 0.07) : dt < 0.28 ? 1 : 1 - easeIn(clamp((dt - 0.28) / 0.3, 0, 1));
    if (rise > 0) for (let i = 0; i < 7; i++) { const f = i / 6 - 0.5, h = hash2(i, 1, e.seed); X.shard(q, e.x + f * 54, e.y - 3 - (1 - Math.abs(f) * 2) * 4, -90 + f * 62, (20 + 18 * h) * (1.25 - Math.abs(f)) * rise, 12, BL); }
    X.debris(q, { x: e.x, y: e.y - 10, n: 16, sp: 130, up: 230, w: 34, fy: e.y + 2, size: 6, seed: e.seed, lie: 0.7 }, dt, BL);
  };
  FX_FLOOR.add('a1fpHeave');
  FX_KINDS.a1fpLow = (q, e, u) => X.bank(q, { x: e.x, y: e.y, n: 18, w: 58, r: 6, rise: 5, seed: e.seed }, u, GR);
  // the hoop: off the top of the ramp it goes through a ring of fire its own size, which opens and frays behind it
  FX_KINDS.a1fpHoop = (q, e, u) => {
    for (let r = 0; r < 2; r++) { const s = clamp(u * 1.4 - r * 0.25, 0, 1); if (s <= 0 || s >= 1) continue; const R = 15 + (20 - r * 5) * easeOut(s); X.band(q, e.x, e.y, R, (7 - r * 2) * (1 - s * 0.6), 0, 360, 1, 1, s < 0.15 ? [RU[0], RU[0], RU[1]] : s < 0.5 ? [RU[1], RU[2], RU[3]] : [RU[2], RU[3], RU[4]], clamp((s - 0.2) / 0.8, 0, 1), e.seed + r); }
    if (u < 0.5) for (let i = 0; i < 10; i++) { const an = i * 36 + u * 110, c = Math.cos(an * D2R), s = Math.sin(an * D2R), R = 20 + 26 * easeOut(u * 2); X.shard(q, e.x + c * R, e.y + s * R, an + 70, 13 * (1 - u * 2), 3.5, [null, RU[3], RU[2], RU[1]]); }
  };

  const pair = (V, a, t, due) => {
    const f = a.fp, G = [255, 170, 90], W = [255, 240, 220], sd = 1200 + ((a.t0 * 10) | 0), tv = V.of(a.target); if (!X.on || !f || !tv) return;
    const live = i => !(a.done && i >= a.bi), put = (k, T, kind, o, r, col) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ t0: T, seed: sd + k.charCodeAt(0) * 3 }, o)); if (r) X.glow(V, { x: o.x, y: o.y, r, col: col || G, a: 0.34, t0: T }); } };
    if (a.id === 'fpBankShot') {
      put('c', f.Tr, 'a1fpComet', { act: a, end: f.Tc, len: 0.2, life: f.Tc - f.Tr + 0.12 });
      put('g', f.Tc, 'a1fpGong', { x: f.C.x + f.side * 12, y: f.C.y - 22, side: f.side, life: 0.7 }, 84, W); put('j', f.Tc, 'a1qxBreak', { x: f.C.x + f.side * 8, y: f.C.y - 16, dir: -f.side, r: 16, fy: f.C.y + 2, life: 0.6 });
      if (due('43l', f.Tc + 0.02)) for (let i = 0; i < 5; i++) { const T = lerp(f.Tc, f.L, (i + 0.5) / 5), p = mid(a, T); if (p) X.glow(V, { x: p[0], y: p[1], r: 40, col: G, a: 0.2, t0: T, life: 0.2 }); }
      put('h', f.Tc, 'a1fpComet', { act: a, end: f.L, len: 0.26, hot: true, life: f.L - f.Tc + 0.12 });
      if (live(0)) { const d = Math.sign(f.E.x - f.C.x) || -1; put('k', f.L, 'a1fpFan', { x: f.E.x, y: f.E.y - 16, dir: d, fy: f.E.y + 2, life: 0.9 }, 70); put('w', f.L, 'a1sqWheel', { x: f.E.x, y: f.E.y - 16, r: 15, n: 22, dir: d, spread: 0.1, life: 0.55 }); put('p', f.L, 'a1sqPrint', { x: f.E.x, y: f.E.y + 1, r: 26, n: 5, ring: 13, hot: 0.6, life: 1.5 }); }
    }
    if (a.id === 'fpWedge') {
      const k = fpDist(f.S, f.K) / Math.max(1, fpDist(f.S, f.Z));
      put('a', f.Ts, 'a1qxBlocks', { x: f.S.x, y: f.S.y + 1, r: 20, dir: f.dir, life: 1.1 }, 84, W);
      put('t', f.Ts + 0.02, 'a1fpTeeth', { x0: f.S.x + f.dir * 16, y0: f.S.y, x1: f.Z.x - f.dir * 12, y1: f.Z.y, run: f.crack, k, in0: f.Tk, in1: f.Te, life: f.Te - f.Ts + 0.3 });
      for (let i = 0; i < 4; i++) if (due('43r' + i, f.Ts + f.crack * (i + 0.5) / 4)) X.glow(V, { x: lerp(f.S.x, f.Z.x, (i + 0.5) / 4), y: lerp(f.S.y, f.Z.y, (i + 0.5) / 4) - 4, r: 34, col: G, a: 0.24, t0: f.Ts + f.crack * (i + 0.5) / 4, life: 0.3 });
      put('s', f.Tk, 'a1fpTail', { act: a, end: f.Te, dir: f.dir, life: f.Te - f.Tk + 0.34 }); put('q', f.Tk, 'a1sqWheel', { x: f.K.x, y: f.K.y - 8, r: 11, n: 14, dir: f.dir, life: 0.4 }, 40);
      if (live(0)) { put('v', f.L1 - 0.04, 'a1fpHeave', { x: f.Z.x + f.dir * 8, y: f.Z.y - 2, life: 1.2 }, 80, W); put('d', f.L1, 'a1fpLow', { x: f.Z.x, y: f.Z.y + 3, life: 0.8 }); }
      put('o', f.Te, 'a1fpComet', { act: a, end: f.L2 + 0.1, len: 0.2, hot: true, life: f.L2 - f.Te + 0.22 });
      if (live(1)) { put('h', f.L2, 'a1fpHoop', { x: f.H.x, y: f.H.y - 29, life: 0.5 }, 74); put('i', f.L2, 'a1fpFan', { x: f.H.x, y: f.H.y - 27, dir: f.dir, fy: f.Z.y + 2, life: 0.8 }); }
    }
  };
  for (const kind of ['sackhead', 'quarryox']) { const A = ART[kind], ax1 = A && A.actFx; if (A) A.actFx = function (V, a, t, due, dir) { const r = ax1.call(this, V, a, t, due, dir); if (a.move.fp) pair(V, a, t, due); return r; }; }
}
