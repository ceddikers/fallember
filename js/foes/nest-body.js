'use strict';
// (plan 27 step 8) The Hunter at her nest, grown old: her body, built the Gravecaller way (the sculptor, as every foe),
// to the user's picture (docs/look/foes/nest-ref.webp; the look approved on docs/look/foes/nest-looks.png, 2026-12-10:
// "wyvern looks a bit better, make sure the animations are good"). Area 1's Hunter (js/foes/hunter.js) is untouched;
// this is ART.nestMother, the nest fight's art. Her moves: js/foes/nest-moves.js; their effects: js/foes/nest.js.
//
// What she is:
//  - a raptor's head: a big hooked grey beak, a heavy brow over one gold eye, red-orange scar cracks over the face and
//    down the neck; two long horns swept back off the skull, a crest of violet feathers behind them;
//  - a long S neck, a pale plated belly from the throat to a deep chest; slate scales everywhere else;
//  - four legs: strong front arms with big pale hooked talons, heavy round haunches and folded hind legs;
//  - huge feathered wings on a long arm with a clawed thumb at the wrist: long layered flight feathers, torn at the
//    ends, their tips glowing violet, lightning crawling along them when she is charged;
//  - a long thick tail curled round on the floor, violet tufts down it and a violet feather fin at its end;
//  - violet tufts down the spine and at the elbows: violet is her one bright colour, with the gold eye.
//
// Her skeleton is flat (x forward, toward the party; y down; the floor at 0; art pixels), turned onto the screen facing
// left (T), and given depth by the sculptor. The hips are where she turns from: rearing (lean < 0) lifts the front off
// the floor and keeps the hind feet down.
//
// Pose channels (NM_BASE):
//   adv bk fl        the view's: across to the strike point (adv), past it (bk), turned the other way (fl)
//   hov              the whole body up off the floor (art px); bx: carried forward (+) or back (-) of where she stands
//   lean tilt        pitch, degrees (< 0 rears up, > 0 pitches forward); tilt: the view's daze sway
//   gr               1 standing on all four feet; 0 in the air (the legs hang, the tail streams behind)
//   crouch           0..1 the body sunk down over the legs (gathering, landing)
//   paw pawF px py   the near (far) front foot thrown out to strike at (px, py) from where she stands
//   kick             0..1 both hind feet thrown forward under her (landing on someone)
//   neck look        the neck: > 0 thrust out and down (a beak strike), < 0 coiled back into a tight S; look: the head's
//                    pitch (degrees, > 0 down)
//   mouth roar crest the beak open; a scream; the crest and mane raised
//   wing wingF       the near wing's arm, degrees up from lying back along her (95: raised as in the picture); the far
//                    wing's, added to it
//   flap fold spread the wings beating on their own clock (wingBeat: a fast heavy downstroke, a slower folded upstroke),
//                    folded along her back, thrown wide (the joints straightened, the feathers fanned)
//   tailA tailCurl   the tail lifted, and its end curled; tailUp: raised high behind her;
//   tailUp tailSlam  tailSlam: brought down behind her onto whoever is there (she turns her back to strike with it)
//   yaw hyaw         turned in depth (degrees), and the head turned on the neck
//   spark            0..1 lightning crawling along the wings, the violet tips burning brighter
//   beat breath fly blue drag   the view's clocks and states

// (2026-12-10, the user: "it might be better to make it a bit smaller, the boss") S: her size on screen. Her
// skeleton stays in its own units (the numbers below); S scales it onto the stage, once, here. Everything that
// places a hit or an effect on her goes through nmAt, so it follows.
const NM = {
  S: 0.42, HS: 1.3, tilt: 0.5, beat: 0.78, stride: 110,
  pal: {
    hide: [['#100e17', '#1a1724', '#262234', '#353047', '#463f5e', '#5b5378', '#756d94', '#948cb2'], 'body', 3],
    belly: [['#1c1a24', '#2c2936', '#403c4c', '#57525f', '#706b7a', '#8c8796', '#aaa5b4', '#c6c2ce'], 'body', 3],
    plume: [['#0c0b12', '#15131e', '#201d2c', '#2d293d', '#3d3852', '#514b6b', '#6a6388', '#8780a6'], 'veil', 1],
    cover: [['#0e0c14', '#181521', '#24202f', '#322d42', '#433d58', '#585174', '#726b92', '#8e88ac'], 'veil', 1],
    violet: [['#120826', '#22104a', '#361a74', '#4e26a2', '#6a36cc', '#8a56ee', '#ab82ff'], 'body', 1],
    beak: [['#1a1920', '#2c2a33', '#45424e', '#625e6a', '#827e8a', '#a4a0ab', '#c2bec8'], 'bone', 6],
    face: [['#1e1c25', '#2e2b36', '#423e4b', '#5a5664', '#76717f', '#928e9b'], 'bone', 1],
    horn: [['#0c0b10', '#18161d', '#26232c', '#37333e', '#4c4754', '#65606e', '#827c8b'], 'iron', 6],
    talon: [['#221e1a', '#3c362f', '#5e564b', '#857c6d', '#aca291', '#cdc4b2', '#e4ddd0'], 'bone', 0],
  },
  light: { eye: '#ffc83a', glow: '#ffb030' },
  gold: ['#ffc83a', '#fff0b0'].map(PK), scar: ['#5a1a10', '#a83a1a', '#e8642a', '#ffa860'].map(PK),
  spark: ['#6a4ad8', '#a084ff', '#d8ccff', '#ffffff'].map(PK), vtip: ['#4e26a2', '#7a46e4', '#a47cff', '#d2bcff'].map(PK),
  clawTip: PK('#efe8da'), brow: PK('#05040a'),
};
const NM_BASE = { adv: 0, bk: 0, fl: 0, hov: 0, lean: 0, bx: 0, tilt: 0, gr: 1, crouch: 0, paw: 0, pawF: 0, px: 84, py: -40, kick: 0,
  neck: 0, look: 0, mouth: 0, roar: 0, crest: 0, wing: 92, wingF: 0, flap: 0, fold: 0, spread: 0, ruf: 0, kb: 0,
  tailA: 0, tailCurl: 0, tailUp: 0, tailSlam: 0, yaw: 0, hyaw: 0, spark: 0, beat: 0, breath: 0, fly: 0, blue: 0, drag: 0 };
const nmPose = o => Object.assign({}, NM_BASE, o);

// ---------------------------------------------------------------- her skeleton
const nmDir = a => ({ x: Math.cos(a), y: Math.sin(a) });
const nmGo = (o, a, L) => ({ x: o.x + Math.cos(a) * L, y: o.y + Math.sin(a) * L });
const nmLerpP = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const nmAng = (a, b, k) => a + (((b - a) % TAU + 3 * Math.PI) % TAU - Math.PI) * k;
// two bones from A reaching for C; s: which way the joint bends (+1 back, as an elbow; -1 forward, as a knee)
function nmIK(A, C, L1, L2, s) {
  const dx = C.x - A.x, dy = C.y - A.y, d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - 0.4), f = Math.atan2(dy, dx);
  const al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), J = nmGo(A, f + s * al, L1);
  return { J, E: nmGo(A, f, d) };
}
// the tail's shapes (each link's angle, degrees, the floor's frame): lying back along the floor, its end curled up; streaming
// back in the air; raised high behind her, the fin hooked back; brought down behind her onto the floor (Tail Hammer is
// struck with her back to them)
const NM_TAIL = {
  curl: [132, 150, 168, 178, 184, 196, 222, 256],
  air: [172, 176, 180, 182, 184, 186, 186, 188],
  up: [-150, -132, -118, -108, -104, -110, -124, -146],
  slam: [-168, -178, 172, 162, 152, 146, 142, 140],
};
const NM_TL = [20, 19, 18, 17, 16, 15, 14, 13];
const NM_NECK = { base: [-58, -88, -112, -50], len: [31, 23, 21, 17], thrust: [40, 75, 110, 62], coil: [20, 25, 25, -25] };

// (2026-12-11, animation pass) her own follow-through, from how her body moves (mem: the sprite's memory, so it runs on
// between draws): the tail swings out behind a turn or a lunge and whips on a beat later, tip after base; the neck is
// thrown back by a surge and forward by a stop; a sharp change of speed (a landing, a blow) ruffles her feathers
function nmFollow(p, mem) {
  const none = { ta: 0, tb: 0, na: 0, ruf: 0 };
  if (!mem) return none;
  const face = (p.fl || 0) > 0.5 ? 180 - (p.yaw || 0) : (p.yaw || 0), x = (p.bx || 0) + (p.adv || 0) * 160;
  let f = mem.nmf; const dt = f ? p.beat - f.t : -1;
  if (!f || dt < 0 || dt > 0.25) { mem.nmf = { t: p.beat, lean: p.lean, hov: p.hov, x, face, cr: p.crouch || 0, sp: 0, ta: 0, tv: 0, tb: 0, tw: 0, na: 0, nv: 0, r: 0 }; return none; }
  if (dt > 0) {
    const vl = (p.lean - f.lean) / dt, vh = (p.hov - f.hov) / dt, vx = (x - f.x) / dt, vf = (face - f.face) / dt, vc = ((p.crouch || 0) - f.cr) / dt;
    const gT = clamp(vl * 0.005 - vh * 0.004 + vx * 0.004 + vf * 0.005 + vc * 0.5, -1.3, 1.3), gN = clamp(-vl * 0.003 - vx * 0.005 + vh * 0.002 - vc * 0.5, -0.6, 0.6);
    const sp = Math.abs(vh) + Math.abs(vx) + Math.abs(vl) * 0.6 + Math.abs(vf) * 0.4, n = Math.ceil(dt * 60), h = dt / n;
    for (let i = 0; i < n; i++) {
      f.tv += ((gT - f.ta) * 60 - f.tv * 7) * h; f.ta += f.tv * h;
      f.tw += ((f.ta - f.tb) * 45 - f.tw * 6) * h; f.tb += f.tw * h;          // (the tip: a beat behind the base)
      f.nv += ((gN - f.na) * 90 - f.nv * 10) * h; f.na += f.nv * h;
    }
    f.r = Math.max(f.r * Math.exp(-dt * 4), clamp(Math.abs(sp - f.sp) / dt * 0.00012, 0, 1));
    Object.assign(f, { t: p.beat, lean: p.lean, hov: p.hov, x, face, cr: p.crouch || 0, sp });
  }
  return { ta: f.ta, tb: f.tb, na: f.na, ruf: f.r };
}

function nmJoints(p, mem) {
  const nf = nmFollow(p, mem), air = clamp((p.hov - 14) / 40, 0, 1) * (1 - clamp(p.gr, 0, 1));
  const amt = Math.max(p.flap, air * (1 - clamp(p.kb || 0, 0, 1))) * (1 - p.fold),          // (kb: her beats are keyed by the move)
  ph = p.beat * NM.beat + (p.fly || 0), bt = wingBeat(ph), ft = wyvFollow(p, mem);
  const la = (p.lean + (p.tilt || 0)) * D2R, cr = p.crouch || 0, gr = clamp(p.gr, 0, 1);
  const bob = bt.bob * 9 * amt * (1 - gr * 0.8), breath = Math.sin(p.beat * 2.3) * 0.8 * gr;          // (a hold still breathes)
  const hip = { x: (p.bx || 0) - 50, y: -46 - p.hov + cr * 13 - bob + breath };
  const B = (x, y) => ({ x: hip.x + x * Math.cos(la) - y * Math.sin(la), y: hip.y + x * Math.sin(la) + y * Math.cos(la) });
  const T = q => ({ x: -q.x, y: q.y });
  // ---- the neck: four links in an S off the top of the chest, the head kept nearer level than the body
  const nk = (p.neck || 0) + nf.na + ft.neck * clamp(1 - Math.max(0, (p.neck || 0) - 0.5) * 2.5, 0, 1), neck = [B(80, -34)];
  for (let i = 0; i < 4; i++) {
    const d = nk > 0 ? NM_NECK.thrust[i] * nk : NM_NECK.coil[i] * nk;
    const a = (NM_NECK.base[i] + d) * D2R + la * [0.85, 0.65, 0.45, 0.3][i] + Math.sin(p.beat * 1.6 + i * 0.8) * 0.03 * amt;
    neck.push(nmGo(neck[i], a, NM_NECK.len[i] * (1 + 0.1 * Math.max(0, nk))));
  }
  const ha = (8 + (p.look || 0)) * D2R + la * 0.2 + Math.max(0, nk) * 0.3, hc = nmGo(neck[4], ha, 4);
  const H = (x, y) => ({ x: hc.x + x * Math.cos(ha) - y * Math.sin(ha), y: hc.y + x * Math.sin(ha) + y * Math.cos(ha) });
  // ---- the tail: eight links from under the haunch, blended between its shapes; swaying with the wings and the body
  const up = clamp(p.tailUp || 0, 0, 1), sl = clamp(p.tailSlam || 0, 0, 1), tail = [B(-26, 16)];
  const tA = (p.tailA || 0) + ft.tail * 0.6, tC = p.tailCurl || 0, tw = i => (nf.ta * (1 - i / 7) + nf.tb * i / 7) * (0.12 + i * 0.07);
  for (let i = 0; i < 8; i++) {
    let a = nmAng(NM_TAIL.air[i] * D2R, NM_TAIL.curl[i] * D2R, gr);
    a = nmAng(a, NM_TAIL.up[i] * D2R, up * (1 - sl)); a = nmAng(a, NM_TAIL.slam[i] * D2R, sl);
    a += la * (1 - i * 0.1) * (1 - gr * 0.6) * (1 - up) - tA * (0.12 + i * 0.05) * (a > Math.PI / 2 || a < -Math.PI / 2 ? -1 : 1) + tC * i * 0.06 - tw(i)
      + Math.sin(p.beat * NM.beat * TAU * 0.5 - i * 0.7) * (0.03 + i * 0.02) * (0.3 + amt) + Math.sin(p.beat * 0.9 - i * 0.5) * 0.025 * i * (1 - up);
    const q = nmGo(tail[i], a, NM_TL[i]);
    if (q.y > -3) q.y = -3;          // (it lies along the floor, not through it)
    tail.push(q);
  }
  // ---- the wings: an arm, a forearm, a hand. wing lifts the arm; the elbow and wrist bend back (folding the wing
  // along her back as fold goes to 1); the beat swings the arm and folds it on the upstroke (flex), and the air bends
  // the feathers back on the downstroke (lag)
  const mkWing = (sx, sy, dW, far) => {
    const b = far ? wingBeat(ph - 0.06) : bt, flex = clamp(b.flex * amt + ft.flex, 0, 1), lag = b.lag * amt + ft.lag, fo = p.fold, sp = p.spread || 0;
    const e = p.wing + dW + b.a * (b.a > 0 ? 36 : 28) * amt + Math.sin(p.beat * 1.9 + (far ? 1 : 0)) * 2 * gr, S = B(sx, sy);
    const t1 = (180 + e) * D2R + la;
    const eb = (lerp(lerp(-40, -14, sp), -192, fo) - 46 * flex) * D2R, wb = (lerp(lerp(-63, -26, sp), -184, fo) - 58 * flex + 10 * lag) * D2R;
    const E = nmGo(S, t1, 47 * (1 - fo * 0.15)), t2 = t1 + eb, W = nmGo(E, t2, 58 * (1 - fo * 0.3)), t3 = t2 + wb, Tp = nmGo(W, t3, 100 * (1 - 0.12 * flex) * (1 - fo * 0.35));
    return { S, E, W, T: Tp, t1, t2, t3, flex, lag, fo, sp };
  };
  const wingN = mkWing(36, -44, 0, false), wingF = mkWing(46, -52, 20 + (p.wingF || 0), true);
  // ---- the legs: each foot goes where it stands on the floor, hangs in the air, or strikes
  const reach = (stand, air, k) => nmLerpP(air, stand, k);
  const tgt = (base, s) => nmLerpP(base, s.at, s.k);
  const fN = tgt(reach({ x: 52, y: 0 }, B(70, 40), gr), { at: { x: p.px, y: p.py }, k: clamp(p.paw, 0, 1) });
  const fF = tgt(reach({ x: 32, y: 0 }, B(60, 42), gr), { at: { x: p.px - 16, y: p.py + 8 }, k: clamp(p.pawF, 0, 1) });
  const hN = nmLerpP(reach({ x: -29, y: 0 }, B(-28, 50), gr), B(36, 56), clamp(p.kick || 0, 0, 1));
  const hF = nmLerpP(reach({ x: -44, y: 0 }, B(-36, 48), gr), B(28, 58), clamp(p.kick || 0, 0, 1));
  const front = (sh, foot, k) => {
    const fv = nmLerpP({ x: 13, y: 13 }, { x: 17, y: 3 }, k), w = { x: foot.x - fv.x, y: foot.y - fv.y }, ik = nmIK(sh, w, 27, 23, 1);
    return { sh, el: ik.J, wr: ik.E, ft: { x: ik.E.x + fv.x, y: ik.E.y + fv.y }, k };
  };
  const hind = (hp, foot) => {
    const hk = { x: foot.x - 21, y: foot.y - 8 }, ik = nmIK(hp, hk, 35, 30, -1);
    return { hp, kn: ik.J, hk: ik.E, ft: { x: ik.E.x + 21, y: ik.E.y + 8 } };
  };
  const legN = front(B(79, -10), fN, p.paw), legF = front(B(62, -12), fF, p.pawF);
  const hindN = hind(B(2, 4), hN), hindF = hind(B(-6, 2), hF);
  return { T, B, H, hip, la, neck, ha, tail, wingN, wingF, legN, legF, hindN, hindF, amt, ruf: Math.max(p.ruf || 0, nf.ruf) };
}

// ---------------------------------------------------------------- her body
function nmDraw(p, st, o = {}) {
  const J = nmJoints(p, st), { B } = J, H = (x, y) => J.H(x * NM.HS, y * NM.HS), S = NM.S, T = q => ({ x: -q.x * S, y: q.y * S });
  const top = Math.round(Math.min(J.hip.y - 320, -420) * S), bot = Math.min(30, Math.round((J.hip.y + 220) * S));
  // (v0.89.1: as wide and as low as her long feathers reach this frame, so a wing swung down or forward isn't cut off flat)
  let x0 = -200, x1 = 300, y1 = bot / S;
  for (const W of [J.wingN, J.wingF]) if (W.fo < 0.6) for (const [q, a, L] of [[W.T, W.t3, 14], [W.T, W.t3 - 0.45, 140], [W.W, W.t3 - 1.4, 145], [W.W, W.t2 - 1.6, 100], [W.E, W.t2 - 1.8, 90]]) { const e = nmGo(q, a, L); x0 = Math.min(x0, -e.x - 24); x1 = Math.max(x1, -e.x + 24); y1 = Math.max(y1, e.y + 24); }
  const K = scStart(st, NM, [Math.round(Math.max(-340, x0) * S), top, Math.round(Math.min(420, x1) * S), Math.round(Math.min(y1, bot / S + 190) * S)], Math.floor((p.beat || 0) * 24), p.yaw || 0);
  // the sculptor's tools at her size: sizes scale with her; points come through P, already scaled
  const M0 = scM(), M = Object.assign({}, M0, {
    mass: (a, b, r0, r1, m, g) => M0.mass(a, b, r0 * S, r1 * S, m, g), ball: (a, r, m, g) => M0.ball(a, r * S, m, g),
    horn: (q, d, to, len, w, m, n, g) => M0.horn(q, d, to, len * S, Math.max(0.6, w * S), m, n, g), glow: (q, r, a, c) => M0.glow(q, r * S, a, c) });
  const P0 = scPoint(T, NM.tilt), PH0 = scHead(T, NM.tilt, H(0, 0), p.hyaw || 0), P = (q, d = 0) => P0(q, d * S), PH = (q, d = 0) => PH0(q, d * S);
  const tips = [], glowTips = [], scars = [], sp = p.spark || 0;

  // ---- a feather: a long leaf from its root along angle a; w its half width; torn: its end ragged. Lit along its
  // leading edge (the side toward the arm), dark along its trailing edge.
  const feather = (q, a, L, w, d, mat, torn, lead = 1) => {
    if (J.ruf > 0.02) { const hz = hash2(Math.round(q.x * 3), Math.round(q.y * 3), 91); a += J.ruf * (hz - 0.5) * 0.55; L *= 1 + J.ruf * 0.12 * hz; }          // (ruffled by a blow or a landing)
    const f = nmDir(a), n = { x: -f.y * lead, y: f.x * lead }, at = (s, k) => ({ x: q.x + f.x * L * s + n.x * w * k, y: q.y + f.y * L * s + n.y * w * k });
    const pts = torn ? [at(0, 0.5), at(0.35, 1), at(0.78, 0.8), at(0.93, 0.45), at(0.84, 0), at(0.97, -0.4), at(0.72, -0.85), at(0.35, -1), at(0, -0.5)]
      : [at(0, 0.5), at(0.35, 1), at(0.8, 0.7), at(1, 0), at(0.75, -0.8), at(0.35, -1), at(0, -0.5)];
    const n0 = pts.length, b = pts.map((_, i) => (i < n0 / 2 ? 0.24 - i * 0.012 : 0.02) + (i === 0 || i === n0 - 1 ? -0.1 : 0));
    M.poly(pts.map(r => P(r, d)), mat, { b });
    return at(1, 0);
  };
  // ---- a wing: the long feathers off the hand (primaries) and the forearm (secondaries) and near the body, two rows
  // of shorter ones over them (coverts), then the arm along the leading edge and the clawed thumb
  const wing = (W, d, far) => {
    const F = [], row = (A, Bp, ta, n, k0, k1, len, w, layer) => { for (let i = 0; i < n; i++) { const s = (i + 0.5) / n; F.push({ q: nmLerpP(A, Bp, s), ta, k: lerp(k0, k1, s), len, w, layer, i }); } };
    row(W.W, W.T, W.t3, 10, 0.55, 1, 96, 7, 0); row(W.E, W.W, W.t2, 9, 0.2, 0.55, 74, 6.5, 0); row(W.S, W.E, W.t1, 4, 0, 0.2, 52, 6, 0);
    row(W.E, W.W, W.t2, 8, 0.2, 0.55, 42, 6, 1); row(W.W, W.T, W.t3, 6, 0.55, 0.85, 50, 6, 1);
    row(W.S, W.E, W.t1, 5, 0, 0.2, 24, 5.5, 2); row(W.E, W.W, W.t2, 8, 0.2, 0.55, 22, 5, 2); row(W.W, nmLerpP(W.W, W.T, 0.5), W.t3, 4, 0.55, 0.75, 20, 4.5, 2);
    const back = J.la + Math.PI + 0.1, prim = [];
    for (const f of F.sort((a, b) => a.layer - b.layer || b.k - a.k)) {
      const bend = f.k < 0.55 ? lerp(1.9, 1.55, f.k / 0.55) : lerp(1.55, 0.45, Math.pow((f.k - 0.55) / 0.45, 0.9));
      let a = f.ta - (bend * (1 + 0.12 * W.sp) - (f.layer ? 0.1 * f.layer : 0)) * (1 - 0.2 * W.flex) + W.lag * 0.18 * (f.layer ? 0.5 : 1) + (hash2(f.i, f.layer, 611) - 0.5) * 0.1;
      a = nmAng(a, back + f.k * 0.05, W.fo);
      const sp2 = f.layer ? 1 : f.k > 0.55 ? 1 + 0.3 * Math.sin(Math.PI * Math.min(1, (f.k - 0.55) / 0.55)) : 0.72 + 0.28 * Math.min(1, f.k * 2.2);
      const L = f.len * sp2 * (0.86 + 0.24 * hash2(f.i, f.layer, 613)) * (1 - W.fo * 0.15), torn = !f.layer && hash2(f.i, 3, 619) < 0.45;
      const dd = d + f.layer * 2.6 + (far ? -1 : 1) * f.i * 0.22 - (f.layer ? 0 : 1.2);
      const tip = feather(f.q, a, L, f.w, dd, f.layer ? 'cover' : 'plume', torn);
      if (!f.layer && f.k > 0.3) { prim.push({ q: f.q, a, L, d: dd, tip }); if (hash2(f.i, 7, 617) < 0.5 + sp * 0.4) glowTips.push({ q: f.q, a, L, d: dd, far }); }
    }
    // the arm along the leading edge: thick at the shoulder, a bulge on the forearm, thin to the hand; the thumb claw
    M.mass(P(W.S, d + 2), P(W.E, d + 2), 6, 4, 'cover'); M.mass(P(W.E, d + 2), P(W.W, d + 2), 4.4, 3.2, 'cover');
    M.mass(P(W.W, d + 2), P(nmLerpP(W.W, W.T, 0.45), d + 2), 3.2, 2, 'hide'); M.mass(P(nmLerpP(W.W, W.T, 0.45), d + 2), P(W.T, d + 1), 2, 1, 'plume');
    const tu = nmGo(W.W, W.t2 - 0.6, 3);
    tips.push(M.horn(P(tu, d + 6), M.norm({ x: -Math.cos(W.t2 - 1.1), y: 0, u: -Math.sin(W.t2 - 1.1) }), M.norm({ x: -1, y: 0, u: -0.6 }), 11, 2.4, 'talon', 3, 1.3));
    return prim;
  };
  // ---- a front leg: a heavy upper arm, a forearm with a violet tuft at the elbow, a scaled wrist, the foot, big hooked talons
  const frontLeg = (L, d, s) => {
    M.mass(P(L.sh, d), P(L.el, d), 21 * s, 15 * s, 'hide'); M.mass(P(L.el, d), P(L.wr, d), 14 * s, 10 * s, 'hide');
    M.mass(P(L.wr, d), P(L.ft, d), 10 * s, 7.5 * s, 'hide');
    const fw = Math.atan2(L.ft.y - L.wr.y, L.ft.x - L.wr.x);
    for (let i = 0; i < 3; i++) {
      const r = P({ x: L.ft.x, y: L.ft.y - 1 }, d + (i - 1) * 4), a = fw + (L.k > 0.5 ? -0.3 : 0.2) + (i - 1) * 0.12;
      tips.push(M.horn(r, M.norm({ x: -Math.cos(a), y: (i - 1) * 0.3, u: -Math.sin(a) }), M.norm({ x: 0, y: 0, u: -1 }), (13 + (i === 1 ? 3 : 0)) * s, 3.2 * s, 'talon', 3, 1.4));
    }
    tips.push(M.horn(P(nmGo(L.ft, fw + Math.PI, 7), d), M.norm({ x: Math.cos(fw) * 0.6, y: 0, u: -0.8 }), M.norm({ x: 0.5, y: 0, u: -1 }), 7 * s, 2 * s, 'talon', 2, 1.3));
    // the tuft at the elbow: violet feathers laid back down the forearm
    for (let i = 0; i < 4; i++) feather(nmGo(L.el, -1.2, 3), Math.atan2(L.wr.y - L.el.y, L.wr.x - L.el.x) + Math.PI * 0.85 + i * 0.16, 13 + i * 2, 2.6, d + 6 + i * 0.3, 'violet', false);
  };
  const hindLeg = (L, d, s) => {
    M.mass(P(L.hp, d), P(L.kn, d), 15 * s, 11 * s, 'hide'); M.mass(P(L.kn, d), P(L.hk, d), 9 * s, 6.5 * s, 'hide'); M.mass(P(L.hk, d), P(L.ft, d), 5.5 * s, 4.5 * s, 'hide');
    const fw = Math.atan2(L.ft.y - L.hk.y, L.ft.x - L.hk.x);
    for (let i = 0; i < 3; i++) tips.push(M.horn(P({ x: L.ft.x, y: L.ft.y - 1 }, d + (i - 1) * 3.5), M.norm({ x: -Math.cos(fw + 0.4), y: (i - 1) * 0.3, u: -Math.sin(fw + 0.4) }), M.norm({ x: 0, y: 0, u: -1 }), 11 * s, 2.6 * s, 'talon', 3, 1.4));
  };

  // ---- behind: the far wing, the far legs
  const primF = wing(J.wingF, -26, true);
  frontLeg(J.legF, -15, 0.92); hindLeg(J.hindF, -14, 0.95);

  // ---- the tail: thick, scaled, violet tufts down its top, the fin at its end
  const tl = J.tail, tr = [18, 15.5, 13, 11, 9, 7.5, 6, 4.5, 3.4], tdz = i => -2 + i * 1.6;
  for (let i = 0; i < tl.length - 1; i++) M.mass(P(tl[i], tdz(i)), P(tl[i + 1], tdz(i + 1)), tr[i], tr[i + 1], 'hide');
  for (let i = 1; i < tl.length - 1; i += 1) {
    const a = Math.atan2(tl[i + 1].y - tl[i].y, tl[i + 1].x - tl[i].x), upN = { x: Math.sin(a), y: -Math.cos(a) }, s = upN.y < 0 ? 1 : -1;
    const q = { x: tl[i].x + upN.x * s * tr[i] * 0.8, y: tl[i].y + upN.y * s * tr[i] * 0.8 };
    for (let j = 0; j < 2; j++) feather(q, a + Math.PI * (j ? 1.05 : 1.2) * 0 + (j ? -0.35 : -0.6) * s * -1 + Math.PI * 0, 12 + (8 - i) * 1.4 - j * 3, 2.8, tdz(i) + 3 + j, 'violet', false, -s);
  }
  const te = tl[tl.length - 1], tb = tl[tl.length - 2], ta = Math.atan2(te.y - tb.y, te.x - tb.x);
  for (let k = 0; k < 7; k++) { const a = ta + (k - 3) * 0.1 - 0.25, L = 22 + Math.sin(Math.PI * k / 6) * 14; feather(nmGo(te, ta, -9 + k * 1.5), a, L, 3.4, tdz(8) + 1 + k * 0.3, 'violet', k % 3 === 1, k < 3 ? 1 : -1); glowTips.push({ q: nmGo(te, ta, -9 + k * 1.5), a, L, d: tdz(8) + 1, fin: true }); }

  // ---- the body: haunch, barrel, a deep chest with the pale plates down its front
  const br = 1 + 0.04 * (p.breath || 0);
  M.ball(P(B(-2, 0), 8), 34, 'hide'); M.ball(P(B(-4, -2), -10), 30, 'hide');
  M.mass(P(B(2, -6)), P(B(56, -16)), 29, 29 * br, 'hide');
  M.ball(P(B(76, -24)), 30 * br, 'hide');
  M.mass(P(B(80, -4), 14), P(B(96, -38), 12), 19 * br, 15, 'belly'); M.mass(P(B(52, 6), 10), P(B(80, -2), 14), 15, 18 * br, 'belly');
  // ---- the near hind leg (the haunch's leg, folded) and the neck
  hindLeg(J.hindN, 16, 1);
  const nk = J.neck, nr = [24, 19, 14.5, 12, 11];
  for (let i = 0; i < 4; i++) {
    M.mass(P(nk[i]), P(nk[i + 1]), nr[i], nr[i + 1], 'hide');
    // the plates down its front: a pale band on the side toward the party, standing out toward the viewer
    const dx = nk[i + 1].x - nk[i].x, dy = nk[i + 1].y - nk[i].y, l = Math.hypot(dx, dy) || 1, fr = dy / l > 0 ? { x: dy / l, y: -dx / l } : { x: -dy / l, y: dx / l };
    const fw = fr.x < 0 ? { x: -fr.x, y: -fr.y } : fr;
    M.mass(P({ x: nk[i].x + fw.x * nr[i] * 0.5, y: nk[i].y + fw.y * nr[i] * 0.5 }, nr[i] * 0.45), P({ x: nk[i + 1].x + fw.x * nr[i + 1] * 0.5, y: nk[i + 1].y + fw.y * nr[i + 1] * 0.5 }, nr[i + 1] * 0.45), nr[i] * 0.62, nr[i + 1] * 0.62, 'belly');
    scars.push([P(nmLerpP(nk[i], nk[i + 1], 0.3), nr[i] * 0.8), P(nmLerpP(nk[i], nk[i + 1], 0.75), nr[i + 1] * 0.8), i]);
  }

  // ---- the head: a feathered skull, a heavy brow, the paler face round the eye, the great hooked beak
  const op = Math.max(0, p.mouth), ja = op * (0.6 + 0.35 * (p.roar || 0)), cr = p.crest || 0;
  const hp = (pts, mat, d, b) => M.poly(pts.map(([u, v]) => PH(H(u, v), d)), mat, { b });
  const jw = (u, v) => { const du = u - 8, dv = v - 3; return [8 + du * Math.cos(ja) - dv * Math.sin(ja), 3 + du * Math.sin(ja) + dv * Math.cos(ja)]; };
  // the far horn, behind the skull
  const hornAt = (pts, rr, d, mat) => { for (let i = 0; i < pts.length - 1; i++) M.mass(PH(H(...pts[i]), d), PH(H(...pts[i + 1]), d), rr[i], rr[i + 1], mat); };
  const hl = k => [[-2, -7], [-12, -11 - k * 3], [-23, -13 - k * 5], [-32, -11 - k * 7]];
  hornAt(hl(cr), [4, 3.2, 2, 0.8], -6, 'horn');
  // the lower beak (it swings open about the hinge), the mouth's dark inside
  hp([jw(8, 3), jw(26, 3), jw(30, 5), jw(24, 7.5), jw(10, 8.5)], 'beak', 9, [0.16, 0.2, 0.14, 0.04, 0.04]);
  if (ja > 0.12) hp([[10, 2], [28, 3], jw(26, 4), jw(10, 5)], 'hide', 8, -0.3);
  // the skull: feathered, round at the back
  M.mass(PH(H(-6, 0)), PH(H(6, -1)), 13 * NM.HS, 11 * NM.HS, 'hide');
  M.mass(PH(H(4, 2), 2), PH(H(13, 1), 2), 9 * NM.HS, 7 * NM.HS, 'hide');
  // the upper beak: thick at the root, a ridge along its top, hooking down to the point
  hp([[12, -8], [22, -8], [30, -5], [35, -1], [37, 4], [30, 4], [22, 3], [13, 3]], 'beak', 6, [0.4, 0.42, 0.38, 0.32, 0.22, 0.12, 0.1, 0.14]);
  hp([[37, 4], [35, 9], [33, 10.5], [32, 7], [30, 4]], 'beak', 6, [0.24, 0.14, 0.06, 0.04, 0.12]);
  // the face: paler grey round the eye and down the cheek, under the heavy dark brow
  hp([[3, -6], [14, -6], [15, 3], [8, 7], [0, 6], [-3, 1]], 'face', 9, [0.26, 0.28, 0.2, 0.12, 0.1, 0.18]);
  hp([[1, -10], [9, -11], [17, -8.5], [16, -5], [8, -5.5], [2, -6]], 'hide', 11, [0.1, 0.12, 0.06, -0.12, -0.16, -0.1]);
  // the near horn, over the crest
  hornAt([[1, -8], [-13, -13 - cr * 3], [-27, -15 - cr * 5], [-38, -12 - cr * 7]], [5.5, 4.2, 2.6, 0.9], 7, 'horn');
  // the crest: violet feathers raked back off the head
  for (let i = 0; i < 14; i++) {
    const q = H(-4 - i * 1.4, -6 + i * 1.6), a = Math.PI + J.ha - 0.15 - cr * 0.4 + i * 0.11;
    feather(q, a, (22 + hash2(i, 1, 641) * 10 - i * 0.5) * (1 + cr * 0.3), 3.4, 5 + i * 0.25, 'violet', false, 1);
  }
  // ---- the mane: violet feathers laid back down the back of the neck
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const s = (j + 0.5) / 3, q0 = nmLerpP(nk[4 - i], nk[3 - i], s), a = Math.atan2(nk[3 - i].y - nk[4 - i].y, nk[3 - i].x - nk[4 - i].x), r = lerp(nr[4 - i], nr[3 - i], s);
    const bk = { x: -Math.sin(a), y: Math.cos(a) }, sgn = bk.x < 0 ? 1 : -1, q = { x: q0.x + bk.x * sgn * r * 0.7, y: q0.y + bk.y * sgn * r * 0.7 };
    feather(q, a + sgn * -0.35 * (1 + cr * 0.6), (15 + hash2(i, j, 659) * 9) * (1 + cr * 0.2), 3, 6 + j * 0.4, 'violet', false, sgn);
  }
  // ---- tufts down the spine: clumps at the shoulders, over the back, at the rump
  for (const [x0, y0, n, L] of [[52, -34, 5, 22], [24, -30, 4, 18], [-6, -32, 3, 14]]) for (let i = 0; i < n; i++) {
    const q = B(x0 - i * 3, y0 + i * 0.5), a = J.la + Math.PI + 0.5 + i * 0.08;
    feather(q, a, L - i * 1.5 + hash2(i, x0, 655) * 5, 3.4, 12 + i * 0.4, 'violet', false, -1);
  }
  // ---- the near front leg and the near wing, over it all
  frontLeg(J.legN, 17, 1);
  const primN = wing(J.wingN, 12, false);
  M.flush();

  // ---- after the flush: the gold eye under the brow, the scar cracks, the claw tips, the violet tips glowing, lightning
  const eN = PH(H(10, -3), 11);
  const hot = o.angry || (p.roar || 0) > 0.4 ? 1 : 0;
  if (M.dot(eN, NM.gold[hot], 2.6)) { M.dot({ ...eN, x: eN.x - 1 }, NM.gold[0], 2.6); M.dot({ ...eN, u: eN.u + 1 }, NM.brow, 2.6); M.dot({ ...eN, x: eN.x + 1, u: eN.u + 1 }, NM.brow, 2.6); }
  M.glow(eN, 4, 0.36 + 0.24 * (p.roar || 0), NM.light.glow);
  // the cracks: over the face and down the neck, red-orange, glowing a little
  const crack = (a, b, seed, c) => { let q = a; for (let i = 1; i <= 5; i++) { const k = i / 5, n = { x: lerp(a.x, b.x, k) + (hash2(seed, i, 501) - 0.5) * 3, y: lerp(a.y, b.y, k), u: lerp(a.u, b.u, k) + (hash2(seed, i, 503) - 0.5) * 2 }; M.line(q, n, NM.scar[c], 3, true); q = n; } };
  crack(PH(H(6, -7), 11), PH(H(4, 4), 10), 1, 1);
  for (const [a, b, i] of scars) if (i === 1) crack(a, b, 10 + i, 0);
  for (const q of tips) M.dot(q, NM.clawTip, 2);
  // the violet tips: the last of each lit feather glowing; brighter with the storm in her
  for (const g of glowTips) {
    const f = nmDir(g.a), n = Math.round(g.L * 0.16) + 2;
    for (let i = 0; i < n; i++) { const s = 1 - i / g.L * 1.2, q = P({ x: g.q.x + f.x * g.L * s, y: g.q.y + f.y * g.L * s }, g.d + 1); M.line(q, q, NM.vtip[i < 2 ? 3 : i < 4 ? 2 : 1], 2.5); }
    if (!g.fin && hash2(Math.round(g.q.x), Math.round(g.q.y), 7) < 0.3 + sp * 0.5) M.glow(P({ x: g.q.x + f.x * g.L, y: g.q.y + f.y * g.L }, g.d), 5 + 4 * sp, 0.1 + 0.22 * sp, '#9a6aff');
  }
  // lightning crawling from tip to tip along the trailing edge of each wing
  if (sp > 0.05) {
    const f = Math.floor(GC.MO.tick * 1.5);
    for (const [prim, dd] of [[primN, 12], [primF, -26]]) {
      const pts = prim.map(q => q.tip).sort((a, b) => a.x - b.x);
      for (let i = 0; i < pts.length - 1; i++) {
        if (hash2(f, i + dd, 71) > 0.25 + 0.6 * sp) continue;
        let q = pts[i];
        for (let s = 1; s <= 4; s++) { const k = s / 4, nq = { x: lerp(pts[i].x, pts[i + 1].x, k) + (hash2(f, i * 5 + s, 74) - 0.5) * 6, y: lerp(pts[i].y, pts[i + 1].y, k) + (hash2(f, i * 5 + s, 75) - 0.5) * 6 }; M.line(P(q, dd + 4), P(nq, dd + 4), NM.spark[s === 2 ? 3 : 2], 8); q = nq; }
        M.glow(P(pts[i], dd), 9, 0.16 * sp, '#a084ff');
      }
    }
  }
  if (op > 0.3) M.glow(PH(H(14, 4), 2), 6 + 5 * (p.roar || 0), 0.08 + 0.16 * (p.roar || 0), '#a084ff');
  const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
  nmRim();
  sprKeep(st, true, tint, '#b8a8ff');
}
// (2026-12-11) the storm's light along her top edges, baked in, so her shape reads against the dark nest: the top pixel of
// every run lifted toward violet-white, the one under it a little
const NM_RIM = [184, 172, 255];
function nmRim() {
  const { w, h, SW, col, id } = PR;
  for (let y = 1; y < h; y++) for (let x = 0, i = y * SW; x < w; x++, i++) {
    const c = col[i]; if (!c || id[i] === SMEAR) continue;
    const k = !col[i - SW] ? 0.5 : y > 1 && !col[i - 2 * SW] ? 0.2 : 0; if (!k) continue;
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    col[i] = packRGB(r + (NM_RIM[0] - r) * k, g + (NM_RIM[1] - g) * k, b + (NM_RIM[2] - b) * k, (c >>> 24) & 255);
  }
}

// her joints as they stand on the stage (screen px from where she stands, facing left); and one of them
function nmJ3(p, mem) { const J = nmJoints(p, mem), S = NM.S; J.T = q => ({ x: -q.x * S, y: q.y * S }); return J; }
const nmAt = (p, pick, mem) => { const J = nmJ3(p, mem); return J.T(pick(J)); };

// ---------------------------------------------------------------- her poses
// (the moves' own poses are added by js/foes/nest-moves.js, next to the moves that use them)
const NM_POSES = {
  idle: nmPose({ yaw: 18 }),
  home: nmPose({ yaw: 18 }),
  // beaten: down on her side, the near wing crumpled over her, the neck laid out along the floor, the gold eye open
  down: nmPose({ crouch: 1, lean: 8, wing: 20, fold: 0.6, neck: 0.9, look: 30, mouth: 0.3, tailA: -0.3, yaw: 18, crest: 0 }),
};

// ---------------------------------------------------------------- the art
ART.nestMother = {
  rest: 'idle', facing: 'left', floats: false, poses: NM_POSES,
  hitY: 40, hitX: 12, front: 14, wide: 92, tall: 96, tagUp: 104, face: { x: -46, y: -84, size: 34 }, mass: 3,
  stepSfx: 'huBeat', wingStride: NM.stride,
  joints3: nmJ3, draw: nmDraw,
  // the line of whatever she strikes with: the near front foot, from the elbow to the talons
  edge: p => { const J = nmJ3(p); return [J.T(J.legN.el), J.T(J.legN.ft)]; },
  shoulder: p => nmAt(p, J => J.B(80, -30)),
  beatAt: p => p.beat * NM.beat + (p.fly || 0),
  // struck: the head thrown back on the long neck, the wings flung up and open, a front foot off the floor, the tail
  // lashing; a blow from above drives her down onto her chest with the wings up behind her
  hurt: h => (h.down ? { crouch: 0.9, lean: 10, wing: 120, spread: 0.8, neck: 0.5, look: 20, mouth: 1, tailA: 0.8, crest: 0 }
    : { lean: -16, crouch: 0.2, wing: 132, spread: 1, paw: 0.35, px: 70, py: -26, neck: -0.9, look: -24, mouth: 1, roar: 0.4, tailA: 1, tailCurl: 0.5, hyaw: 22, crest: 0 }),
  // Standing by: she breathes slow and deep, the chest rising; the wings shift and resettle on her back; the tail
  // sweeps the floor; the head moves less than the rest and stays on the party. Every so often she lifts both wings
  // half open and resettles them with one heavy beat (a gust off the downstroke); now and then she turns her head
  // right round to look at them with the gold eye and growls. Aimed at: the crest up, the neck drawn back, the beak open.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.9, cyc = P => q % P;
    p.breath = 0.5 + 0.5 * Math.sin(q * 1.3);
    p.crouch += 0.05 + 0.05 * Math.sin(q * 1.3);
    p.look += Math.sin(q * 0.45) * 4 + Math.sin(q * 1.3) * 1.5;
    p.neck += 0.08 * Math.sin(q * 0.4);
    p.tailA += 0.16 * Math.sin(q * 0.7); p.tailCurl += 0.2 * Math.sin(q * 0.5 + 1);
    p.wing += Math.sin(q * 0.6) * 4; p.wingF += Math.sin(q * 0.6 + 0.8) * 5;
    p.hyaw += Math.sin(q * 0.5) * 6;
    // the look with the gold eye: the head turned round toward the party, held, a growl in the throat
    const lk = cyc(8.3);
    if (lk < 2.6) {
      const k = smooth(clamp(lk / 0.5, 0, 1)) * (1 - smooth(clamp((lk - 2.0) / 0.6, 0, 1)));
      p.hyaw = lerp(p.hyaw, -34, k); p.look -= 8 * k; p.neck += 0.2 * k;
      const g = bump(lk, 1.2, 0.5);
      p.mouth = Math.max(p.mouth, 0.3 * g); p.roar = Math.max(p.roar || 0, 0.25 * g); p.crest = Math.max(p.crest || 0, 0.5 * k);
    }
    // the wings resettled: lifted half open (the shoulders first), one heavy downstroke, folded back down
    const sh = cyc(12.7);
    if (sh > 6 && sh < 7.7) {
      const s = sh - 6, up = smooth(clamp(s / 0.55, 0, 1)), dn = smooth(clamp((s - 0.7) / 0.22, 0, 1)), back = smooth(clamp((s - 1.05) / 0.6, 0, 1));
      p.wing += 34 * up - 58 * dn * (1 - back) - 34 * back * up + 0 * back; p.spread = Math.max(p.spread, 0.7 * up * (1 - back));
      p.crouch += 0.25 * dn * (1 - back); p.lean -= 4 * up * (1 - dn); p.neck -= 0.2 * up * (1 - back);
    }
    if (c.aimed) { p.crest = 1; p.neck = -0.5; p.look = -4; p.mouth = Math.max(p.mouth, 0.45); p.tailA = 0.4; p.hyaw = -26; p.wing += 12; }
  },
  idleFx: null,
};
smoothArt(ART.nestMother, { hold: { hov: 1.5, lean: 1.5 }, damp: 0.45,
  lag: { neck: 0.07, look: 0.09, hyaw: 0.08, tailA: 0.12, tailCurl: 0.14, tailUp: 0.09, crest: 0.1, spread: 0.06, wingF: 0.07, mouth: 0.04 } });          // (2026-12-11: the neck, head, tail and far wing trail the body and overshoot)
// the tip of her beak, and the middle of her head, in her skeleton's units (for nmAt)
const nmBeak = J => J.H(36 * NM.HS, 6 * NM.HS), nmSkull = J => J.H(2 * NM.HS, 0);

// ---------------------------------------------------------------- her moves' poses
// (the keys that string them together: js/foes/nest-moves.js. The rules they follow, from the user: the body leads and the
// limbs follow; no wind-up held as one pose; real wingbeats, a fast heavy downstroke and a slower upstroke; she turns
// through head-on, never by flipping; every touch on a fighter is a strike with its own wind-up, contact and follow-through)
const nmP = o => nmPose(Object.assign({ yaw: 18 }, o));
Object.assign(NM_POSES, {
  // ---- Pounce: the hips go up and the chest down, the wings lift; one downstroke throws her along the floor, the front
  // feet reaching; she lands with both front feet on them; the head draws back high and the beak comes down
  npCoil: nmP({ hov: 4, crouch: 0.6, lean: 16, bx: -6, wing: 110, wingF: 4, spread: 0.3, neck: -0.6, look: 8, mouth: 0.2, tailA: 0.5, crest: 0.6 }),
  npCoil2: nmP({ hov: 4, crouch: 0.95, lean: 26, bx: -20, wing: 92, wingF: 6, spread: 0.9, neck: -1.05, look: 2, mouth: 0.35, tailA: 1, crest: 1 }),
  npLeap: nmP({ adv: 0.5, hov: 34, gr: 0, lean: -6, wing: -34, wingF: -6, spread: 1, paw: 0.7, pawF: 0.7, px: 104, py: -34, neck: 0.2, mouth: 0.5, tailA: 0.2, crest: 1 }),
  npReach: nmP({ adv: 0.9, hov: 22, gr: 0, lean: 8, wing: 100, spread: 0.8, paw: 1, pawF: 1, px: 104, py: -50, neck: -0.2, look: -4, mouth: 0.7, tailA: 0.4, crest: 1 }),
  npTalon: nmP({ adv: 1, hov: 0, gr: 1, crouch: 0.55, lean: 20, bx: 12, wing: 110, wingF: 0, spread: 1, paw: 1, pawF: 1, px: 100, py: -42, neck: -0.5, look: -6, mouth: 0.9, roar: 0.4, tailA: 0.9, crest: 1 }),
  npRaise: nmP({ adv: 1, hov: 5, crouch: 0.05, lean: -18, bx: -2, wing: 74, wingF: 16, spread: 1, paw: 0.9, pawF: 0.9, px: 100, py: -40, neck: -1.25, look: -40, mouth: 1, roar: 0.7, tailA: 0.2, crest: 1 }),
  npBeak: nmP({ adv: 1, crouch: 0.7, lean: 27, bx: 10, wing: 84, wingF: 10, spread: 1, paw: 1, pawF: 1, px: 98, py: -36, neck: -0.8, look: 62, mouth: 0.3, tailA: 1.1, crest: 1 }),
  npBeakF: nmP({ adv: 1, crouch: 0.55, lean: 18, bx: 6, wing: 92, wingF: 4, spread: 0.8, paw: 0.9, pawF: 0.9, px: 96, py: -32, neck: -0.6, look: 46, mouth: 0.2, tailA: 0.6, crest: 0.8 }),
  npPush: nmP({ adv: 0.8, hov: 14, gr: 0.3, lean: -12, wing: -30, wingF: -4, spread: 1, kick: 0.3, neck: -0.3, tailA: 0.2, crest: 0.6 }),
  npAway: nmP({ adv: 0.3, hov: 22, gr: 0, lean: -6, wing: 112, spread: 0.4, neck: -0.2, tailA: 0.3, crest: 0.4 }),
  npLand: nmP({ crouch: 0.75, lean: 10, wing: 48, wingF: 6, spread: 0.85, neck: -0.25, look: 2, tailA: 0.5, crest: 0.6 }),
  // ---- Wing Smash: a short bound in; she rears and the near wing goes up and back, open; her body swings round and
  // drives the wing forward and down, flat along the floor, through all of them; it carries on past and she rocks back
  nwBound: nmP({ adv: 0.55, hov: 20, gr: 0.2, lean: -4, wing: -20, spread: 0.8, neck: -0.2, tailA: 0.3, crest: 0.6 }),
  nwPlant: nmP({ adv: 1, crouch: 0.85, lean: 16, bx: 6, wing: 44, fold: 0.4, spread: 0.3, neck: 0.3, look: 10, tailA: 0.5, crest: 0.8 }),
  nwRear: nmP({ adv: 1, hov: 2, crouch: 0.3, lean: -16, bx: -6, wing: 84, wingF: 20, spread: 0.9, neck: -0.6, look: -4, mouth: 0.4, tailA: 0.7, yaw: 30, crest: 1 }),
  nwRear2: nmP({ adv: 1, hov: 10, crouch: 0, lean: -34, bx: -16, wing: 66, wingF: 46, spread: 1, neck: -1, look: -14, mouth: 0.8, tailA: 0.9, yaw: 42, crest: 1 }),
  nwSweep: nmP({ adv: 1, crouch: 0.5, lean: 20, bx: 12, wing: 196, wingF: -92, spread: 1, neck: 0.4, look: 14, mouth: 1, roar: 0.5, tailA: -0.2, yaw: 4, crest: 1 }),
  nwSweep2: nmP({ adv: 1, crouch: 0.55, lean: 24, bx: 16, wing: 200, wingF: -100, spread: 1, neck: 0.5, look: 18, mouth: 0.8, tailA: -0.3, yaw: 4, crest: 1 }),
  nwPast: nmP({ adv: 1, crouch: 0.6, lean: 26, bx: 18, wing: 202, wingF: -104, spread: 0.8, neck: 0.6, look: 20, mouth: 0.5, tailA: -0.4, yaw: 2, crest: 0.8 }),
  nwBack: nmP({ adv: 1, crouch: 0.35, lean: 2, bx: 4, wing: 96, spread: 0.5, neck: 0, look: 6, tailA: 0.2, yaw: 12, crest: 0.6 }),
  nwHome: nmP({ adv: 0.4, hov: 18, gr: 0.2, lean: -6, wing: -24, spread: 0.8, neck: -0.2, tailA: 0.3 }),
  // ---- Tail Hammer: a hop in; she turns her back on them (round through head-on), the tail rising high behind her with
  // the fin hooked; it comes down over onto the one behind her; she turns back and hops home
  ntHop: nmP({ adv: 0.6, hov: 18, gr: 0.2, lean: -4, wing: -20, spread: 0.8, neck: -0.2, tailA: 0.3 }),
  ntLand: nmP({ adv: 1, crouch: 0.5, lean: 6, wing: 86, spread: 0.5, neck: 0, look: 4, tailA: 0.4 }),
  ntTurn0: nmP({ adv: 1, crouch: 0.65, lean: 8, wing: 70, spread: 0.6, neck: 0.1, look: 6, tailA: -0.6, yaw: 34, crest: 0.6 }),          // (loading the turn: down on the legs, the tail swung the other way)
  ntTurnA: nmP({ adv: 1, hov: 8, gr: 0.6, crouch: 0.1, lean: -6, wing: 56, wingF: 10, spread: 1, neck: -0.3, tailA: 1, tailUp: 0.3, yaw: 48, fl: 0.49, crest: 0.8 }),
  ntTurnB: nmP({ adv: 1, hov: 8, gr: 0.6, crouch: 0.1, lean: -6, wing: 56, wingF: 10, spread: 1, neck: -0.3, tailA: 1, tailUp: 0.3, yaw: 48, fl: 0.51, crest: 0.8 }),
  ntUp: nmP({ adv: 1, crouch: 0.75, lean: 20, bx: 4, wing: 116, spread: 0.6, neck: -0.2, look: 16, hyaw: -30, mouth: 0.4, tailUp: 1, tailCurl: 0.2, tailA: 0.2, yaw: 20, fl: 1, crest: 1 }),
  ntUp2: nmP({ adv: 1, hov: 12, gr: 0.9, crouch: 0, lean: 4, bx: -6, wing: 74, wingF: 8, spread: 1, neck: -0.9, look: 4, hyaw: -40, mouth: 0.8, roar: 0.3, tailUp: 1, tailCurl: 0.9, tailA: -0.5, yaw: 32, fl: 1, crest: 1 }),
  ntSlam: nmP({ adv: 1, crouch: 0.25, lean: 12, wing: 60, spread: 1, neck: 0.3, look: 14, hyaw: -30, mouth: 1, roar: 0.6, tailUp: 1, tailSlam: 1, yaw: 22, fl: 1, crest: 1 }),
  ntSlamF: nmP({ adv: 1, hov: 3, crouch: 0.3, lean: 4, bx: 3, wing: 88, spread: 0.9, neck: 0, look: 8, hyaw: -34, mouth: 0.7, roar: 0.3, tailUp: 1, tailSlam: 0.9, yaw: 26, fl: 1, crest: 0.9 }),
  ntLift: nmP({ adv: 1, crouch: 0.3, lean: 6, wing: 60, spread: 0.9, neck: -0.2, look: 6, tailUp: 0.4, yaw: 40, fl: 1, crest: 0.5 }),
  ntBackA: nmP({ adv: 1, hov: 6, gr: 0.6, crouch: 0.2, wing: 56, wingF: 10, spread: 1, neck: -0.2, tailA: 0.8, yaw: 48, fl: 0.51 }),
  ntBackB: nmP({ adv: 1, hov: 6, gr: 0.6, crouch: 0.2, wing: 56, wingF: 10, spread: 1, neck: -0.2, tailA: 0.8, yaw: 48, fl: 0.49 }),
  ntHome: nmP({ adv: 0.4, hov: 18, gr: 0.2, lean: -6, wing: -24, spread: 0.8, neck: -0.2, tailA: 0.3, yaw: 40, fl: 0 }),
  // ---- Eye Wall: up on her hind legs at home, the wings driving the storm across the stage: each stroke slow up, hard
  // down, the downstroke lifting her front off the floor
  neRear: nmP({ crouch: 0.45, lean: -4, wing: 90, spread: 0.7, neck: 0.4, look: 8, mouth: 0.5, tailA: 0.6, crest: 0.8, spark: 0.2 }),
  neUp: nmP({ crouch: 0.3, lean: -16, bx: -6, wing: 76, wingF: 10, spread: 1, neck: 0, look: 2, mouth: 0.6, tailA: 0.8, crest: 1, spark: 0.3 }),
  neDown: nmP({ hov: 4, gr: 0.85, crouch: 0.45, lean: -14, bx: 8, wing: 228, wingF: -30, spread: 1, neck: 0.9, look: 16, mouth: 1, roar: 0.5, tailA: 0.3, crest: 1, spark: 0.4 }),
  neDownF: nmP({ hov: 3, gr: 0.85, crouch: 0.5, lean: -6, bx: 10, wing: 246, wingF: -40, spread: 0.9, neck: 0.7, look: 10, mouth: 0.7, tailA: 0.4, crest: 1, spark: 0.3 }),
  neSettle: nmP({ crouch: 0.4, lean: -6, wing: 70, spread: 0.5, neck: 0, look: 4, tailA: 0.4, crest: 0.6 }),
  // ---- Forked Sky: reared right up, head thrown back, screaming at the cloud; each fork jerks her head with the scream
  nfUp: nmP({ hov: 6, gr: 0.8, lean: -50, wing: 100, spread: 0.8, neck: -1.1, look: -40, mouth: 0.6, tailA: 0.4, crest: 0.8, spark: 0.5 }),
  nfScream: nmP({ hov: 8, gr: 0.8, lean: -54, wing: 150, wingF: -10, spread: 1, neck: -1.4, look: -64, mouth: 1, roar: 1, tailA: 0.7, tailCurl: 0.3, crest: 1, spark: 1 }),
  nfScream2: nmP({ hov: 6, gr: 0.8, crouch: 0.1, lean: -48, wing: 70, wingF: 12, spread: 0.9, neck: -1, look: -36, mouth: 0.6, roar: 0.4, tailA: 0.5, crest: 0.8, spark: 0.8 }),
  nfDown: nmP({ crouch: 0.4, lean: -6, wing: 76, spread: 0.6, neck: 0.1, look: 6, mouth: 0.3, tailA: 0.4, crest: 0.6, spark: 0.2 }),
  // ---- Nest Toss: down to the nest at her side, a dead tree clamped in the beak; she rears up with it, then throws it with
  // her whole body, the neck whipping forward
  nsDip: nmP({ crouch: 0.5, lean: 18, wing: 96, spread: 0.4, neck: 0.6, look: 44, hyaw: 40, mouth: 0.8, tailA: 0.3, yaw: 40, crest: 0.6 }),
  nsGrip: nmP({ crouch: 0.85, lean: 28, bx: 4, wing: 118, wingF: -6, spread: 0.8, neck: 0.7, look: 50, hyaw: 44, mouth: 0.25, tailA: 0.9, yaw: 46, crest: 1 }),
  nsHaul: nmP({ hov: 2, crouch: 0.35, lean: -14, bx: -4, wing: 84, wingF: 12, spread: 1, neck: -0.2, look: -4, hyaw: 26, mouth: 0.3, tailA: 0.4, yaw: 34, crest: 1 }),
  nsCock: nmP({ hov: 14, gr: 0.9, lean: -46, bx: -18, wing: 72, wingF: 22, spread: 1, neck: -1.35, look: -48, mouth: 0.3, tailA: 1.2, tailCurl: 0.4, yaw: 26, crest: 1 }),
  nsThrow: nmP({ crouch: 0.75, lean: 30, bx: 20, wing: 168, wingF: -50, spread: 1, neck: 1.1, look: 14, mouth: 1, roar: 0.8, tailA: -0.5, yaw: 8, crest: 1 }),
  nsWatch: nmP({ crouch: 0.4, lean: 10, bx: 8, wing: 92, wingF: -6, spread: 0.8, neck: 0.5, look: 2, mouth: 0.6, tailA: 0.5, yaw: 16, crest: 1 }),
  // ---- Thunder Wall: a crouch, a leap up and back on a hard downstroke, beating up out of the top into the cloud wall;
  // out of it later steep and fast, feet first, all four sets of claws onto the one she picked
  nwlCrouch: nmP({ crouch: 1, lean: -6, wing: 100, spread: 0.8, neck: -0.6, look: -16, tailA: 0.7, crest: 0.8 }),
  nwlLeap: nmP({ adv: 0.1, hov: 140, gr: 0, lean: -24, wing: 232, wingF: -24, spread: 1, neck: -0.3, look: -24, tailA: 0.5, kb: 1, crest: 0.8 }),
          // (2026-12-11, the user: the fly-up looked tacky) beats you can count on the way up: upstrokes slow, downstrokes throw her higher
  nwlUp1: nmP({ adv: 0.12, hov: 200, gr: 0, lean: -32, wing: 78, wingF: 10, spread: 0.6, neck: -0.5, look: -30, tailA: 0.2, kb: 1, crest: 0.8 }),
  nwlDn1: nmP({ adv: 0.14, hov: 380, gr: 0, lean: -22, wing: 232, wingF: -24, spread: 1, neck: -0.3, look: -24, tailA: 0.4, kb: 1, crest: 0.8 }),
  nwlUp2: nmP({ adv: 0.16, hov: 420, gr: 0, lean: -34, wing: 78, wingF: 10, spread: 0.6, neck: -0.5, look: -32, tailA: 0.2, kb: 1, crest: 0.8 }),
  nwlDn2: nmP({ adv: 0.18, hov: 600, gr: 0, lean: -24, wing: 232, wingF: -24, spread: 1, neck: -0.4, look: -30, tailA: 0.4, kb: 1, crest: 0.8 }),
  // the brake: talons thrown forward, wings flared open, a blink before her feet hit
  nwlFlare: nmP({ adv: 1, hov: 60, gr: 0, lean: -30, wing: 96, spread: 1, kick: 1, paw: 1, pawF: 1, px: 70, py: 20, neck: -0.3, look: 10, mouth: 1, roar: 1, tailA: 0.6, crest: 1, kb: 1, spark: 0.6 }),
  nwlClimb: nmP({ adv: 0.2, hov: 760, gr: 0, lean: -50, wing: 60, fold: 0.6, neck: -0.6, look: -40, tailA: 0, kb: 1 }),
  nwlGone: nmP({ adv: 0.2, hov: 1000, gr: 0, lean: -50, wing: 60, fold: 0.6, neck: -0.6, look: -40, tailA: 0, kb: 1 }),
  nwlHigh: nmP({ adv: 0.8, hov: 900, gr: 0, lean: 58, wing: -40, fold: 0.2, spread: 0, neck: 0.9, look: 34, mouth: 1, tailA: 0, crest: 1, kb: 1, spark: 0.6 }),
  nwlDrop: nmP({ adv: 0.97, hov: 200, gr: 0, lean: 62, wing: -40, fold: 0.2, spread: 0, neck: 0.9, look: 34, mouth: 1, roar: 0.6, tailA: 0, crest: 1, kb: 1, spark: 0.8 }),
  nwlHit: nmP({ adv: 1, hov: 0, gr: 1, crouch: 1, lean: 14, wing: 100, spread: 1, kick: 0.4, paw: 0.5, pawF: 0.5, px: 70, py: 0, neck: 0.4, look: 20, mouth: 1, roar: 1, tailA: 0.9, crest: 1, spark: 0.5 }),
  nwlRise: nmP({ adv: 1, crouch: 0.5, lean: 2, wing: 80, spread: 0.6, neck: 0, look: 4, tailA: 0.4, crest: 0.6 }),
  // ---- The Marked One: the head turned so the scarred side faces them, held, the crest up, the tail lashing
  nmGlare: nmP({ crouch: 0.4, lean: 6, wing: 104, spread: 0.7, neck: 0.4, look: 12, hyaw: -38, mouth: 0.3, tailA: 0.6, tailCurl: 0.5, crest: 1 }),
  nmToss: nmP({ hov: 2, crouch: 0.1, lean: -16, bx: -8, wing: 82, wingF: 8, spread: 1, neck: -1.1, look: -40, hyaw: -6, mouth: 0.8, roar: 0.5, tailA: 1, crest: 1 }),          // (v0.89.1, plan 43)
  nmGlareLow: nmP({ crouch: 0.85, lean: 20, bx: 8, wing: 122, wingF: -8, spread: 1, neck: 0.95, look: 26, hyaw: -44, mouth: 0.9, roar: 0.6, tailA: 1, tailCurl: 0.7, crest: 1, ruf: 1 }),
  nmGlare2: nmP({ crouch: 0.65, lean: 14, bx: 5, wing: 112, spread: 0.9, neck: 0.8, look: 22, hyaw: -42, mouth: 0.5, roar: 0.3, tailA: 0.7, tailCurl: 0.9, crest: 1 }),
  // ---- Reckoning: up and out of the top; straight down on the marked one, talons first
  nrCrouch: nmP({ crouch: 1, lean: -14, wing: 100, spread: 0.6, neck: -0.6, look: -24, mouth: 0.4, tailA: 0.5, crest: 1 }),
  nrLeap: nmP({ adv: 0.05, hov: 70, gr: 0, lean: -30, wing: 236, wingF: -24, spread: 1, neck: -0.5, look: -30, tailA: 0.3, kb: 1, crest: 1 }),
  nrApex: nmP({ adv: 0.1, hov: 120, gr: 0, flap: 1, lean: -34, wing: 100, spread: 1, kick: 0.3, neck: -0.9, look: -40, mouth: 1, roar: 0.6, tailA: 0.4, crest: 1 }),          // (hanging at the top, screaming, before she turns over)
  nrApex2: nmP({ adv: 0.11, hov: 128, gr: 0, flap: 1, lean: -44, wing: 96, spread: 1, kick: 0.5, neck: -1.2, look: -58, mouth: 1, roar: 1, tailA: 0.8, crest: 1, ruf: 1 }),          // (v0.89.1, plan 43)
  nrAim: nmP({ adv: 0.13, hov: 150, gr: 0, lean: -6, wing: 70, wingF: 20, spread: 1, kick: 0.7, paw: 0.5, pawF: 0.5, px: 60, py: 30, neck: 0.7, look: 40, mouth: 0.5, tailA: 0.1, crest: 1, ruf: 1 }),          // (knees up, wings right back, the head down on the one she marked)
  nrFlare: nmP({ adv: 1, hov: 20, gr: 0, lean: -34, wing: 100, spread: 1, kick: 1, paw: 1, pawF: 1, px: 80, py: 20, neck: -0.2, look: 14, mouth: 1, roar: 1, tailA: 0.7, crest: 1, kb: 1 }),
  nrClimb: nmP({ adv: 0.08, hov: 100, gr: 0, lean: -36, wing: 78, wingF: 10, spread: 0.6, neck: -0.6, look: -34, tailA: 0.2, kb: 1, crest: 1 }),
  nrGone: nmP({ adv: 0.1, hov: 120, gr: 0, lean: -34, wing: 100, spread: 1, neck: -0.9, look: -40, mouth: 1, roar: 0.6, tailA: 0.4, crest: 1 }),
  nrTip: nmP({ adv: 0.18, hov: 140, gr: 0, lean: 70, wing: -40, fold: 0.2, spread: 0, neck: 1, look: 40, mouth: 1, tailA: 0, crest: 1, kb: 1 }),
  nrDrop: nmP({ adv: 0.96, hov: 50, gr: 0, lean: 50, wing: -40, fold: 0.2, spread: 0, neck: 0.9, look: 30, mouth: 1, roar: 1, tailA: 0, crest: 1, kb: 1 }),
  nrHit: nmP({ adv: 1, hov: 0, gr: 1, crouch: 1, lean: 16, wing: 104, spread: 1, kick: 0.4, paw: 0.6, pawF: 0.6, px: 74, py: 0, neck: 0.6, look: 24, mouth: 1, roar: 1, tailA: 1, crest: 1 }),
  // ---- brought down (a Kindled perfect block of a dive, or Reckoning on no one): thrown onto her side, scrabbling up
  nkCrash: nmP({ adv: 1, crouch: 1, lean: 20, wing: 140, spread: 1, neck: 1, look: 40, mouth: 1, roar: 0.6, tailA: 1, yaw: 30, crest: 0.3 }),
  nkKnocked: nmP({ adv: 1, crouch: 1, lean: 4, bx: 10, wing: 20, fold: 0.3, spread: 1, neck: 0.9, look: 30, mouth: 0.8, tailA: -0.4, tailCurl: 0.6, yaw: 50, crest: 0 }),
  nkCrawl: nmP({ adv: 0.5, crouch: 0.8, lean: 10, wing: 60, spread: 1, neck: 0.5, look: 16, mouth: 0.6, tailA: -0.2, yaw: 36, crest: 0.2 }),
  nkGround: nmP({ crouch: 0.85, lean: 12, wing: 50, spread: 0.8, neck: 0.7, look: 20, mouth: 0.5, tailA: -0.3, tailCurl: 0.4, yaw: 30, crest: 0.2 }),
  // ---- The Storm Comes Down: up into the air over the nest, the wings dragging the cloud down with every stroke
  nsrRise: nmP({ adv: 0.2, hov: 60, gr: 0, lean: -20, wing: -30, spread: 1, neck: -0.4, tailA: -0.2, crest: 0.6, spark: 0.4 }),
  nsrUp: nmP({ adv: 0.25, hov: 92, gr: 0, lean: -50, bx: -6, wing: 74, wingF: 16, spread: 1, kick: 0.5, neck: -1.1, look: -44, mouth: 0.8, roar: 0.6, tailA: -0.5, crest: 1, spark: 1 }),
  nsrPull: nmP({ adv: 0.25, hov: 58, gr: 0, lean: -8, bx: 8, wing: 248, wingF: -34, spread: 1, kick: 0.2, neck: 0.7, look: 20, mouth: 1, roar: 1, tailA: 0.9, crest: 1, spark: 1 }),
  nsrEnd: nmP({ adv: 0.1, hov: 30, gr: 0.3, lean: -10, wing: 110, spread: 0.6, neck: -0.2, look: 4, tailA: 0.1, crest: 0.6 }),
  // ---- Last Flight: up out of the stage; gone through the eye; down again, feet first and burning, onto one
  nlLeap: nmP({ adv: 0.1, hov: 70, gr: 0, lean: -26, wing: 236, wingF: -26, spread: 1, neck: -0.6, look: -36, mouth: 1, roar: 1, tailA: 0.4, kb: 1, crest: 1, spark: 1 }),
  nlGone: nmP({ adv: 0.2, hov: 1100, gr: 0, lean: -50, wing: 60, fold: 0.6, neck: -0.6, look: -40, tailA: 0, kb: 1, spark: 1 }),
  nlTip: nmP({ adv: 0.5, hov: 146, gr: 0, lean: 64, wing: -40, fold: 0.2, spread: 0, neck: 1, look: 36, mouth: 1, tailA: 0, crest: 1, kb: 1, spark: 1 }),
  nlFlare: nmP({ adv: 1, hov: 24, gr: 0, lean: -34, wing: 104, spread: 1, kick: 1, paw: 1, pawF: 1, px: 80, py: 20, neck: -0.3, look: 14, mouth: 1, roar: 1, tailA: 0.7, crest: 1, kb: 1, spark: 1 }),
  nlDrop: nmP({ adv: 0.97, hov: 60, gr: 0, lean: 60, wing: -40, fold: 0.2, spread: 0, neck: 0.9, look: 30, mouth: 1, roar: 1, tailA: 0, crest: 1, kb: 1, spark: 1 }),
  nlHit: nmP({ adv: 1, hov: 0, gr: 1, crouch: 1, lean: 16, wing: 132, spread: 1, kick: 0.4, paw: 0.6, pawF: 0.6, px: 74, py: 0, neck: 0.5, look: 20, mouth: 1, roar: 1, tailA: 1, crest: 1, spark: 0.8 }),
  // ---- her end by the nest: a last rear, the legs going, down over the nest with one wing spread over it
  ndRear: nmP({ crouch: 0.2, lean: -30, wing: 120, spread: 1, neck: -0.9, look: -30, mouth: 1, roar: 0.6, tailA: 0.6, crest: 0.6 }),
  ndSag: nmP({ crouch: 0.9, lean: 16, wing: 60, spread: 1, neck: 0.6, look: 30, mouth: 0.5, tailA: -0.4, yaw: 30, crest: 0 }),
});

// ---------------------------------------------------------------- plan 39 (2026-12-11): the boss-level kit's poses
// (the user: "revamp her kit to make it boss level, like use the rival as a baseline". Flying moves (Strafing Run, Eye of
// the Storm) take her height and place from a path (js/foes/nest.js, View.posHook), so their poses keep hov 0)
Object.assign(NM_POSES, {
  // her opening after a big move: the head low, panting, the wings hanging half open
  nkPant: nmP({ crouch: 0.65, lean: 16, wing: 70, spread: 0.5, neck: 0.85, look: 32, mouth: 0.7, tailA: -0.2, tailCurl: 0.3, crest: 0.2 }),
  // ---- Draw the Storm: planted, wings spread, screaming up at the cloud; struck through the crest; the roar
  ndPlant: nmP({ crouch: 0.55, lean: -10, wing: 96, wingF: 8, spread: 1, neck: -0.8, look: -36, mouth: 0.4, tailA: 0.6, crest: 1 }),
  ndGather: nmP({ crouch: 0.95, lean: 18, bx: -4, wing: 128, wingF: -8, spread: 0.7, neck: 0.1, look: 40, mouth: 0.2, tailA: -0.4, tailCurl: 0.6, crest: 0.6, ruf: 1 }),          // (v0.89.1, plan 43)
  ndScreamUp: nmP({ hov: 10, gr: 0.9, crouch: 0, lean: -44, bx: -8, wing: 74, wingF: 22, spread: 1, neck: -1.5, look: -72, mouth: 1, roar: 1, tailA: 1.1, tailCurl: 0.5, crest: 1, ruf: 1 }),
  ndScream: nmP({ crouch: 0.2, lean: -34, wing: 90, wingF: 10, spread: 1, neck: -1.35, look: -62, mouth: 1, roar: 1, tailA: 0.8, tailCurl: 0.3, crest: 1 }),
  ndStruck: nmP({ crouch: 0.5, lean: -24, wing: 106, wingF: 14, spread: 1, neck: -1.15, look: -48, mouth: 1, roar: 1, tailA: 1, crest: 1, ruf: 1, spark: 1 }),
  ndScream2: nmP({ crouch: 0.3, lean: -30, wing: 94, wingF: 10, spread: 1, neck: -1.3, look: -56, mouth: 1, roar: 1, tailA: 0.9, crest: 1, spark: 1 }),
  ndRoar: nmP({ crouch: 0.7, lean: 22, bx: 16, wing: 134, wingF: -12, spread: 1, neck: 0.95, look: 12, mouth: 1, roar: 1, tailA: 0.9, crest: 1, ruf: 1, spark: 1 }),
  ndCharged: nmP({ crouch: 0.25, lean: -4, wing: 98, spread: 0.6, neck: -0.2, look: -6, mouth: 0.4, tailA: 0.5, crest: 1, spark: 0.6 }),
  // ---- Storm Breath: reared, the neck coiled back and back; the head snaps down, jaw wide; it turns across them
  nbRear: nmP({ crouch: 0.4, lean: -24, wing: 100, spread: 0.8, neck: -1.3, look: -20, tailA: 0.5, crest: 1 }),
  nbCoil: nmP({ crouch: 0.5, lean: -30, wing: 104, spread: 0.9, neck: -1.45, look: -26, mouth: 0.1, tailA: 0.6, crest: 1, spark: 0.5 }),
  nbCoil2: nmP({ crouch: 0.55, lean: -34, wing: 108, spread: 1, neck: -1.55, look: -30, mouth: 0.25, tailA: 0.7, tailCurl: 0.3, crest: 1, spark: 0.9 }),
  nbSnap: nmP({ crouch: 0.6, lean: 14, bx: 6, wing: 120, wingF: -10, spread: 1, neck: 0.75, look: 46, mouth: 1, roar: 1, tailA: 0.3, crest: 1, spark: 1 }),
  nbRake1: nmP({ crouch: 0.6, lean: 12, bx: 6, wing: 118, wingF: -8, spread: 1, neck: 0.7, look: 44, hyaw: -4, mouth: 1, roar: 1, tailA: 0.4, crest: 1, spark: 1 }),
  nbRake2: nmP({ crouch: 0.62, lean: 10, bx: 3, wing: 116, wingF: -6, spread: 1, neck: 0.62, look: 40, hyaw: -14, mouth: 1, roar: 1, tailA: 0.6, crest: 1, spark: 1 }),
  nbRake3: nmP({ crouch: 0.64, lean: 8, bx: 0, wing: 114, wingF: -4, spread: 1, neck: 0.55, look: 36, hyaw: -26, mouth: 1, roar: 1, tailA: 0.8, crest: 1, spark: 1 }),
  // ---- Carry Off: low, launched, hind talons out; up with them on hard beats; over and hurling them down
  ncLow: nmP({ crouch: 0.95, lean: 18, wing: 100, spread: 0.8, neck: 0.5, look: 20, tailA: 0.6, crest: 0.8 }),
  ncLaunch: nmP({ adv: 0.8, hov: 70, gr: 0, lean: 12, wing: 232, wingF: -24, spread: 1, neck: 0.5, look: 14, kick: 0.5, tailA: 0.3, kb: 1, crest: 1 }),
  ncReach: nmP({ adv: 1, hov: 56, gr: 0, lean: -22, wing: 92, spread: 1, neck: 0.1, look: 10, kick: 1, paw: 0.6, pawF: 0.6, px: 60, py: 30, mouth: 1, tailA: 0.6, kb: 1, crest: 1 }),
  ncGrab: nmP({ adv: 1, hov: 44, gr: 0, lean: -30, wing: 104, spread: 1, neck: -0.1, look: 6, kick: 1, paw: 0.4, pawF: 0.4, px: 50, py: 40, mouth: 1, roar: 0.6, tailA: 0.8, kb: 1, crest: 1 }),
  ncUp1: nmP({ adv: 0.92, hov: 200, gr: 0, lean: -20, wing: 232, wingF: -24, spread: 1, neck: -0.3, look: -10, kick: 1, px: 50, py: 40, tailA: 0.5, kb: 1, crest: 1 }),
  ncUp2: nmP({ adv: 0.88, hov: 250, gr: 0, lean: -28, wing: 78, wingF: 10, spread: 0.6, neck: -0.4, look: -16, kick: 1, px: 50, py: 40, tailA: 0.3, kb: 1, crest: 1 }),
  ncUp3: nmP({ adv: 0.86, hov: 360, gr: 0, lean: -20, wing: 236, wingF: -26, spread: 1, neck: -0.3, look: -12, kick: 1, px: 50, py: 40, tailA: 0.5, kb: 1, crest: 1 }),
  ncRoll: nmP({ adv: 0.86, hov: 380, gr: 0, lean: 50, wing: 120, spread: 1, neck: 0.8, look: 30, mouth: 1, kick: 1, px: 60, py: 50, tailA: 0.2, kb: 1, crest: 1 }),
  ncHurl: nmP({ adv: 0.88, hov: 330, gr: 0, lean: 30, wing: 210, wingF: -20, spread: 1, neck: 0.7, look: 36, mouth: 1, roar: 1, kick: 0, tailA: 0.8, kb: 1, crest: 1 }),
  ncDrop: nmP({ adv: 0.86, hov: 80, gr: 0, lean: -20, wing: 96, spread: 1, kick: 1, paw: 0.6, pawF: 0.6, px: 70, py: 20, neck: -0.2, look: 10, mouth: 0.6, tailA: 0.6, kb: 1, crest: 0.8 }),
  // ---- Strafing Run (on a path): down and back; the spring; gliding in low, jaw open; banking round; back, landing in a skid
  nsfCrouch: nmP({ crouch: 1, lean: 10, wing: 100, spread: 0.8, neck: 0.3, look: 10, tailA: 0.6, crest: 1 }),
  nsfLeap: nmP({ gr: 0, lean: -22, wing: 232, wingF: -24, spread: 1, neck: -0.3, look: -10, tailA: 0.4, kb: 1, crest: 1 }),
  nsfGlide: nmP({ gr: 0, lean: 16, wing: 104, wingF: 4, spread: 1, neck: 0.6, look: 34, mouth: 1, roar: 0.6, tailA: 0.2, kb: 1, crest: 1, spark: 0.6 }),
  nsfBreath: nmP({ gr: 0, lean: 20, wing: 108, wingF: 6, spread: 1, neck: 0.8, look: 46, mouth: 1, roar: 1, tailA: 0.3, kb: 1, crest: 1, spark: 1 }),
  nsfBreathR: nmP({ gr: 0, fl: 1, lean: 20, wing: 108, wingF: 6, spread: 1, neck: 0.8, look: 46, mouth: 1, roar: 1, tailA: 0.3, kb: 1, crest: 1, spark: 1 }),
  nsfBank: nmP({ gr: 0, lean: -8, wing: 72, spread: 1, neck: -0.2, look: -6, tailA: 1, tailUp: 0.3, yaw: 48, fl: 0.49, kb: 1, crest: 1 }),
  nsfBank2: nmP({ gr: 0, lean: -8, wing: 72, spread: 1, neck: -0.2, look: -6, tailA: 1, tailUp: 0.3, yaw: 48, fl: 0.51, kb: 1, crest: 1 }),
  nsfBack: nmP({ gr: 0, flap: 1, fl: 1, lean: 8, wing: 96, spread: 1, neck: 0.3, look: 10, tailA: 0.3, crest: 1 }),
  nsfSkid: nmP({ fl: 1, crouch: 0.85, lean: -22, wing: 98, spread: 1, kick: 0.4, neck: -0.3, look: 4, mouth: 0.6, tailA: 0.9, crest: 0.8 }),
  nsfTurn: nmP({ fl: 0.49, yaw: 48, crouch: 0.6, lean: 4, wing: 80, spread: 0.7, neck: 0.3, look: 14, tailA: 0.8, crest: 0.6 }),
  nsfTurn2: nmP({ fl: 0.51, yaw: 48, crouch: 0.6, lean: 4, wing: 80, spread: 0.7, neck: 0.3, look: 14, tailA: 0.8, crest: 0.6 }),
  // ---- Eye of the Storm (on a path): wheeling inside the funnel; talons out across one; the stoop into the middle
  nfFly: nmP({ gr: 0, flap: 1, lean: 6, wing: 96, spread: 1, neck: 0.2, look: 10, mouth: 0.5, tailA: 0.4, crest: 1, spark: 1 }),
  nfRise: nmP({ gr: 0, flap: 1, lean: -30, wing: 100, spread: 1, neck: -0.6, look: -30, mouth: 1, roar: 0.8, tailA: 0.6, crest: 1, spark: 1 }),
  nfRake: nmP({ gr: 0, lean: -22, wing: 112, spread: 1, kick: 1, paw: 1, pawF: 1, px: 76, py: 20, neck: 0.3, look: 20, mouth: 1, roar: 0.8, tailA: 0.8, kb: 1, crest: 1, spark: 1 }),
  nfStoop: nmP({ gr: 0, lean: 62, wing: -40, fold: 0.2, spread: 0, neck: 0.95, look: 36, mouth: 1, roar: 1, tailA: 0, kb: 1, crest: 1, spark: 1 }),
  nfFlare: nmP({ gr: 0, lean: -30, wing: 100, spread: 1, kick: 1, paw: 1, pawF: 1, px: 70, py: 20, neck: -0.3, look: 10, mouth: 1, roar: 1, tailA: 0.6, kb: 1, crest: 1, spark: 1 }),
  nfHit: nmP({ crouch: 1, lean: 14, wing: 104, spread: 1, kick: 0.4, paw: 0.5, pawF: 0.5, px: 70, neck: 0.4, look: 20, mouth: 1, roar: 1, tailA: 0.9, crest: 1, spark: 1 }),
  // ---- Last Flight: hanging high over them in the storm, struck again and again, screaming
  nlHang: nmP({ adv: 0.45, hov: 118, gr: 0, lean: -30, wing: 100, spread: 1, neck: -0.6, look: -24, mouth: 0.6, tailA: 0.5, crest: 1, spark: 1 }),
  nlScream: nmP({ adv: 0.45, hov: 126, gr: 0, lean: -42, wing: 92, spread: 1, neck: -1.3, look: -60, mouth: 1, roar: 1, tailA: 0.8, crest: 1, spark: 1, ruf: 1 }),
  nlHang2: nmP({ adv: 0.48, hov: 132, gr: 0, lean: -26, wing: 98, spread: 1, neck: -0.5, look: -16, mouth: 1, tailA: 0.4, crest: 1, spark: 1 }),
});

// (2026-12-11) Eye of the Storm ridden fast, and Last Flight remade: on a path, so no height (hov) of their own
if (typeof NM_POSES !== 'undefined') Object.assign(NM_POSES, {
  nfBank: nmP({ gr: 0, flap: 1, lean: 24, wing: 66, wingF: -14, fold: 0.3, spread: 0.6, neck: 0.5, look: 22, mouth: 0.6, tailA: 0.2, crest: 1, spark: 1, ruf: 1 }),
  nlxLeap: nmP({ gr: 0, lean: -40, wing: 120, spread: 1, kick: 0.6, neck: -0.5, look: -30, mouth: 0.6, tailA: 0.6, crest: 1, kb: 1 }),
  nlxClimb: nmP({ gr: 0, flap: 1, lean: -30, wing: 96, spread: 1, neck: -0.5, look: -26, mouth: 0.5, tailA: 0.5, crest: 1, spark: 1 }),
  nlxClimb2: nmP({ gr: 0, flap: 1, lean: -20, wing: 90, wingF: 8, spread: 1, neck: -0.3, look: -18, mouth: 0.8, roar: 0.5, tailA: 0.7, crest: 1, spark: 1, ruf: 1 }),
  nlxGather: nmP({ gr: 0, lean: -44, wing: 128, wingF: 10, spread: 1, kick: 0.3, neck: -1.3, look: -64, mouth: 1, roar: 1, tailA: 0.9, crest: 1, spark: 1, ruf: 1 }),
  nlxGather2: nmP({ gr: 0, lean: -38, wing: 140, wingF: 20, spread: 1, kick: 0.5, neck: -1.1, look: -56, mouth: 1, roar: 1, tailA: 1, crest: 1, spark: 1, ruf: 1 }),
  nlxTip: nmP({ gr: 0, lean: 66, wing: -40, fold: 0.2, spread: 0, neck: 1, look: 38, mouth: 1, roar: 1, tailA: 0, crest: 1, kb: 1, spark: 1 }),
  nlxStoop: nmP({ gr: 0, lean: 62, wing: -44, fold: 0.25, spread: 0, neck: 0.95, look: 32, mouth: 1, roar: 1, tailA: -0.1, crest: 1, kb: 1, spark: 1 }),
  nlxFlare: nmP({ gr: 0, lean: -34, wing: 104, spread: 1, kick: 1, paw: 1, pawF: 1, px: 80, py: 20, neck: -0.3, look: 14, mouth: 1, roar: 1, tailA: 0.7, crest: 1, kb: 1, spark: 1 }),
  nlxStoop2: nmP({ gr: 0, lean: 70, wing: -52, fold: 0.4, spread: 0, neck: 1, look: 36, mouth: 1, roar: 1, tailA: -0.2, crest: 1, kb: 1, spark: 1 }),
  nlxRoar: nmP({ crouch: 0.4, lean: -30, wing: 124, spread: 1, kick: 0.2, neck: -1.2, look: -62, mouth: 1, roar: 1, tailA: 0.8, crest: 1, spark: 1, ruf: 1 }),
  nlxRoar2: nmP({ crouch: 0.5, lean: -24, wing: 134, wingF: 12, spread: 1, kick: 0.3, neck: -1.0, look: -54, mouth: 1, roar: 1, tailA: 1, crest: 1, spark: 1, ruf: 1 }),
  nlxHang: nmP({ gr: 0, flap: 1, lean: 8, wing: 100, spread: 1, neck: 0.6, look: 28, mouth: 0.6, tailA: 0.5, crest: 1, spark: 1 }),
  nlxEye: nmP({ gr: 0, flap: 1, lean: 14, wing: 96, spread: 1, neck: 0.95, look: 44, mouth: 0.8, roar: 0.4, tailA: 0.5, crest: 1, spark: 1, ruf: 1 }),
  nlxCall: nmP({ gr: 0, lean: -10, wing: 142, wingF: -30, spread: 1, neck: 0.8, look: 40, mouth: 1, roar: 0.6, tailA: 0.8, crest: 1, kb: 1, spark: 1, ruf: 1 }),
  nlxCast: nmP({ gr: 0, lean: 22, wing: 30, wingF: 26, spread: 0.8, kick: 0.4, neck: 1.0, look: 46, mouth: 1, roar: 1, tailA: 0.2, crest: 1, kb: 1, spark: 1 }),
  nlxSpread: nmP({ gr: 0, lean: -40, wing: 150, wingF: 26, spread: 1, kick: 0.6, neck: -1.2, look: -60, mouth: 1, roar: 1, tailA: 1, crest: 1, spark: 1, ruf: 1 }),
  nlxSpot: nmP({ gr: 0, lean: 30, wing: 140, wingF: 22, spread: 1, kick: 0.4, neck: 1.1, look: 58, mouth: 1, roar: 0.6, tailA: 0.9, crest: 1, kb: 1, spark: 1, ruf: 1 }),
  nlxDrive: nmP({ gr: 1, crouch: 1, lean: 26, wing: 120, spread: 1, kick: 0.2, paw: 0.4, pawF: 0.4, px: 70, py: 0, neck: 0.75, look: 26, mouth: 0.8, roar: 0.5, tailA: 0.6, crest: 0.6, spark: 0.6 }),
  nlxHit: nmP({ gr: 1, crouch: 1, lean: 44, wing: 70, spread: 1, kick: 0.4, paw: 0.6, pawF: 0.6, px: 74, py: 0, neck: 0.5, look: 20, mouth: 1, roar: 1, tailA: 1, crest: 1, spark: 0.8 }),
});
