'use strict';
// THE HUSH OWL's body (moves: hushowl-moves.js; effects: hushowl-fx.js). Plan 46, section 3.2; the look approved 2026-12-13
// (tools/mistpine-concept.js, docs/look/foes/common46/mistpine-looks.png), taken apart here so it can move.
//
// The head is a ball that can be turned any way on top of the body: it stays level and on whoever it is watching while the
// body walks, turns and kicks underneath it. The wings are a cloak when shut (open 0), hang out from the shoulders as they
// part (0.25), and spread from there (1); clap brings both round to the front. The legs are far longer than the cloak lets on.

const HO_PAL = { ramps: {
  back: ['#100b09', '#2b1e17', '#4a3628', '#a3835f'], wing: ['#0b0807', '#1e1511', '#37281f', '#80654c'], quill: ['#070505', '#14100d', '#261c17', '#5d4938'], horn: ['#0b0807', '#241913', '#45311f', '#b08c60'],
  front: ['#4e3c2c', '#8a7054', '#b89c74', '#e2cda2'], disc: ['#7a6850', '#b09c7a', '#d6c6a2', '#fbf2d8'], dark: ['#030204', '#08060a', '#100c13', '#2a2028'], leg: ['#2a2018', '#57462f', '#8a7048', '#c4a66c'], claw: ['#050505', '#151316', '#35313a', '#7c7684'],
}, pal: {} };
const hoOff = (a, x, y) => ({ x: a.x + x, y: a.y + y }), hoMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

// ---------------------------------------------------------------- poses (x+ toward the party)
//  ax ay bx by  the near and the far foot, from the floor (y up is minus); up: the whole of it off the floor; px: moved on
//  drop         the hips lowered; lean: the shoulders forward; turn: the body under the head, -1 turned away .. 1 toward them
//  hy hp hr     the head: turned (0 to the viewer, 90 at the party), tipped (+ down), tipped over sideways (degrees)
//  hx hd        the head moved forward, and down into its collar
//  open wu clap the wings: see above; wu: raised (-) or beaten down (+), degrees
//  puff hem sink  feathers puffed out; the hem off the floor; folded down into a heap
//  lid glow     the eyes: shut 0..1, how bright; legs: drawn over the cloak
const HO_BASE = { adv: 0, bk: 0, fl: 1, go: 0, gait: 0, run: 0, jy: 0, px: 0, ax: 4.5, ay: 0, bx: -3.5, by: 0, drop: 0, lean: 0, turn: 0.25, hy: 24, hp: 0, hr: 0, hx: 1, hd: 0, open: 0, wu: 0, clap: 0, puff: 0, hem: 0, sink: 0, lid: 0, glow: 0.5, legs: 0, hide: 0 };
const hoP = (o, from = HO_BASE) => Object.assign({}, from, o);
const HO_POSES = (function () {
  const P = { idle: hoP({}) };
  P.home = P.idle;
  P.walk = hoP({ adv: 1, go: 1, run: 1, lean: 1.5, hem: 1 });
  P.walkHome = hoP({ adv: 0, go: 1, run: 1, lean: -1.5, hem: 1, turn: -0.5 });

  // ---- Cloak: it stops close, draws itself up; the hem lifts; the wings swing open, black inside; a hang; they clap shut
  // round whoever is there, and squeeze; then it lets them go and gathers itself up again
  P.ckStop = hoP({ adv: 1, lean: -2, drop: 1, hp: 0.3 });
  P.ckHem = hoP({ adv: 1, lean: -4, drop: -1, hem: 4, hp: 0.8, hd: -2, glow: 0.9 });
  P.ckOpen = hoP({ adv: 1, lean: -6, drop: -2, open: 0.85, wu: -6, hp: 1, hd: -2, glow: 1, ax: 7, bx: -6 });
  P.ckWide = hoP({ adv: 1, lean: -8, drop: -3, open: 1, wu: -20, hp: 1.1, hd: -2, glow: 1.3, ax: 8, bx: -7 });
  P.ckShut = hoP({ adv: 1, lean: 11, drop: 4, open: 1, wu: 10, clap: 1, hx: 7, hp: 1.5, hd: 3, glow: 1, ax: 12, bx: -8 });
  P.ckSqueeze = hoP({ adv: 1, lean: 8, drop: 6, open: 0.9, wu: 16, clap: 1, hx: 6, hp: 1.4, hd: 4, glow: 0.8, puff: 0.5, ax: 12, bx: -8 });
  P.ckLet = hoP({ adv: 1, lean: -5, drop: 0, open: 0.95, wu: 0, hp: 0.2, glow: 0.6, ax: 8, bx: -7 });
  P.ckGather = hoP({ adv: 1, lean: -2, drop: 2, open: 0, hp: 0, hem: 1 });

  // ---- Long Step: back like someone about to climb a stair; a leg out of the cloak; a foot on the chest; up onto it; the other
  // foot on the shoulder; and off the far side. Then one hop and a glide home over their heads
  P.lsStop = hoP({ adv: 1, lean: -2, drop: 2, hem: 1 });
  P.lsBack = hoP({ adv: 1, lean: -12, drop: 4, hem: 3, hx: -3, hp: 1, ax: 6, ay: -5, bx: -7, legs: 0.3, glow: 0.8 });
  P.lsOut = hoP({ adv: 1, lean: -10, drop: 3, open: 0.18, hem: 4, hp: 1, ax: 21, ay: -27, bx: -8, legs: 1, glow: 0.9 });
  P.lsFoot = hoP({ adv: 1, lean: -4, drop: 1, open: 0.22, hem: 4, hx: 2, hp: 1.1, ax: 32, ay: -21, bx: -8, legs: 1, glow: 1 });
  P.lsFootF = hoP({ adv: 1, lean: 3, drop: 2, open: 0.28, hem: 4, hx: 4, hp: 1.2, ax: 31, ay: -18, bx: -7, by: -2, legs: 1, glow: 0.9 });
  P.lsClimb = hoP({ adv: 1, px: 22, up: 19, lean: 4, drop: -3, open: 0.5, wu: -14, hx: 3, hp: 1.4, ax: 9, ay: -17, bx: -5, by: -24, legs: 1, glow: 0.9 });
  P.lsRaise = hoP({ adv: 1, px: 28, up: 25, lean: -2, drop: -3, open: 0.6, wu: -26, hx: 3, hp: 1.6, ax: 3, ay: -17, bx: 14, by: -48, legs: 1, glow: 1 });
  P.lsStamp = hoP({ adv: 1, px: 33, up: 24, lean: 5, drop: 2, open: 0.5, wu: 0, hx: 4, hp: 1.7, ax: -3, ay: -24, bx: 2, by: -26, legs: 1, glow: 1 });
  P.lsStampF = hoP({ adv: 1, px: 35, up: 20, lean: 6, drop: 5, open: 0.4, wu: 8, hx: 4, hp: 1.5, ax: -4, ay: -24, bx: 1, by: -21, legs: 1, glow: 0.8 });
  P.lsOff = hoP({ adv: 1, px: 58, up: 15, lean: 3, drop: 0, open: 0.6, wu: -16, hp: 0.5, ax: 8, ay: -14, bx: -9, by: -20, legs: 1 });
  P.lsLand = hoP({ adv: 1, px: 70, up: 0, lean: 4, drop: 8, open: 0.4, wu: 10, hp: 0.4, ax: 7, bx: -7, legs: 0.6 });
  P.lsSettle = hoP({ adv: 1, px: 70, lean: -1, drop: 1, hp: 0, hem: 1, turn: -0.5 });
  P.lsHop = hoP({ adv: 1, px: 62, up: 12, lean: -8, drop: 3, open: 0.9, wu: 30, ax: 4, ay: -6, bx: -5, by: -4, legs: 0.6, turn: -0.5 });
  P.lsOver = hoP({ adv: 0.16, px: 0, up: 46, lean: -10, drop: 0, open: 1, wu: -14, ax: 6, ay: -40, bx: -6, by: -38, legs: 0.8, turn: -0.4 });
  P.lsDown = hoP({ adv: 0, up: 0, lean: 3, drop: 8, open: 0.45, wu: 12, ax: 8, bx: -7, legs: 0.4 });

  // ---- Not You: the head is set on the one it watches and stays there. The body walks to someone else, stops, lets the stare
  // go on a little too long, turns under the head, and kicks sideways
  const st = { hy: -6, hp: 0.2, glow: 1 };
  P.nyWalk = hoP(Object.assign({ adv: 1, go: 1, run: 1, lean: 0.5, hem: 1, turn: 0 }, st));
  P.nyStop = hoP(Object.assign({ adv: 1, lean: -1, drop: 2, turn: 0 }, st));
  P.nyStare = hoP(Object.assign({ adv: 1, lean: -2, drop: 0, hd: -2, turn: -0.2 }, st, { glow: 1.5 }));
  P.nyTurn = hoP(Object.assign({ adv: 1, lean: -8, drop: 3, hx: -3, turn: 1, open: 0.12, hem: 4, ax: 5, bx: 4, by: -22, legs: 0.8 }, st, { glow: 1.5 }));
  P.nyKick = hoP(Object.assign({ adv: 1, lean: -15, drop: 1, hx: -8, turn: 1, open: 0.45, wu: -16, hem: 4, ax: 4, bx: 41, by: -27, legs: 1 }, st, { glow: 1.4 }));
  P.nyKickF = hoP(Object.assign({ adv: 1, lean: -12, drop: 2, hx: -7, turn: 1, open: 0.35, wu: -4, hem: 4, ax: 4, bx: 31, by: -22, legs: 1 }, st, { glow: 1.1 }));
  P.nyDown = hoP(Object.assign({ adv: 1, lean: -2, drop: 3, turn: 0.6, ax: 4, bx: 6, hem: 2, legs: 0.2 }, st));
  P.nyLook = hoP({ adv: 1, lean: -1, drop: 1, hy: 52, hp: 0.6, turn: 0.3 });

  // ---- Full Stop: down into itself; straight up, without a sound; over them; it hangs, wings wide; the wings fold, and it falls
  P.fsCoil = hoP({ lean: 1, drop: 13, hd: 5, puff: 0.5, hp: -0.4, ax: 6, bx: -6, glow: 0.9 });
  P.fsRise = hoP({ up: 44, lean: 0, drop: -4, open: 1, wu: 34, hp: 0.6, ax: 3, ay: -36, bx: -4, by: -33, legs: 0.6, glow: 0.9 });
  P.fsUp = hoP({ up: 112, lean: -2, open: 1, wu: -24, hp: 1.4, ax: 5, ay: -104, bx: -5, by: -100, legs: 0.6, glow: 1 });
  P.fsOver = hoP({ adv: 1, up: 124, lean: 0, open: 1, wu: -12, hy: 24, hp: 1.9, hd: 2, ax: 6, ay: -114, bx: -6, by: -111, legs: 0.6, glow: 1.3 });
  P.fsHang = hoP({ adv: 1, up: 128, lean: 0, open: 1, wu: -26, hy: 14, hp: 2.1, hd: 3, ax: 7, ay: -112, bx: -7, by: -110, legs: 0.8, glow: 1.8 });
  P.fsTuck = hoP({ adv: 1, up: 132, lean: 0, drop: -2, open: 0.5, wu: -34, hy: 14, hp: 2.1, hd: 4, ax: 6, ay: -132, bx: -6, by: -133, legs: 1, glow: 1.8 });
  P.fsDrop = hoP({ adv: 1, up: 76, lean: 0, drop: -2, open: 0.5, wu: -50, hy: 14, hp: 2.1, hd: 2, ax: 6, ay: -50, bx: -6, by: -54, legs: 1, glow: 1.8 });
  P.fsHit = hoP({ adv: 1, up: 10, lean: 2, drop: 6, open: 0.6, wu: -52, hy: 18, hp: 1.9, hd: 2, ax: 8, ay: -12, bx: -7, by: -9, legs: 1, glow: 1.5 });
  P.fsCrouch = hoP({ adv: 1, up: 0, lean: 4, drop: 15, open: 0.7, wu: 8, hy: 30, hp: 1.2, hd: 5, puff: 0.3, ax: 11, bx: -10, legs: 0.6, glow: 1 });
  P.fsStand = hoP({ adv: 1, lean: -1, drop: 1, hem: 1 });

  // ---- dazzled: a wing up over its eyes, rocking, until its next turn
  P.dazed = hoP({ lean: -5, drop: 4, hide: 1, lid: 1, glow: 0, hd: 3, hp: 1, hr: -10, puff: 0.4, hy: 20 });

  // ---- arriving and falling
  P.arHid = hoP({ lid: 1, glow: 0, hd: 3, drop: 2 });
  P.arEyes = hoP({ lid: 0, glow: 1.4, hd: 1, drop: 1 });
  P.flStop = hoP({ lean: -6, drop: 1, puff: 1, hd: -2, lid: 0, glow: 1.6, hy: 10 });
  P.flShut = hoP({ lean: 1, drop: 3, puff: 0.2, hd: 2, lid: 0.7, glow: 0.3, hy: 6, hr: 12 });
  P.flFold = hoP({ lean: 3, drop: 4, hd: 8, lid: 1, glow: 0, hy: 4, hr: 22, hp: 1.6, sink: 0.45 });
  P.flHeap = hoP({ lean: 2, drop: 4, hd: 13, lid: 1, glow: 0, hy: 0, hr: 30, hp: 2, sink: 0.8, hem: 0 });
  // (up, above, is the height off the floor with the feet counted from the floor; the view lifts the whole body by jy)
  for (const k in P) { const q = P[k], up = q.up || 0; delete q.up; q.jy = up; q.ay += up; q.by += up; }
  return P;
})();

// ---------------------------------------------------------------- where everything is for a pose
function hoRig(p) {
  const go = clamp(p.go || 0, 0, 1), ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph), jy = p.jy || 0;
  let ax = p.ax, ay = p.ay, bx = p.bx, by = p.by, drop = p.drop, lean = p.lean, bob = 0;
  if (go > 0) {          // long unhurried steps; the body drops onto each foot and rocks over it, the head stays level
    ax = lerp(ax, 1 + 13 * s, go); bx = lerp(bx, 1 - 13 * s, go); ay -= go * Math.max(0, c) * 5; by -= go * Math.max(0, -c) * 5; bob = go * 2.6 * Math.abs(s); drop += bob; lean += go * 1.2 * s;
  }
  const sk = 1 - clamp(p.sink, 0, 1), Y = y => (y * sk) + drop * sk, K = y => clamp((y + 47) / 47, 0, 1), X = (x, y) => x * (1 + 0.28 * p.puff * Math.sin(K(y) * Math.PI) + 0.35 * p.sink) + lean * (1 - K(y));
  const at = (x, y) => ({ x: X(x, y), y: Y(y) });
  const head = { x: Math.round(p.hx + lean), y: Math.round(-57 * sk + (drop - bob) * sk + p.hd * (0.5 + 0.5 * sk)) };
  return { p, Y, K, X, at, jy, sk, lean, drop, head, A: { x: ax, y: Math.min(jy - 1.8, ay - 1.8) }, B: { x: bx, y: Math.min(jy - 1.8, by - 2.4) }, eyes: { x: head.x + 10 * Math.sin(p.hy * D2R), y: head.y + 1.5 + 3 * p.hp }, chest: at(6, -30) };
}

// ---------------------------------------------------------------- the parts
// one feather from root a, at ang degrees (90 down), l long and w wide: a dark shaft, a pale rim round the tip
function hoFeather(a, ang, l, w, R, lit = 0, bar = 0) {
  const u = castAt(a, ang);
  prPart(); prPoly([u(0, -w * 0.45), u(l * 0.3, -w * 0.95), u(l * 0.75, -w * 0.95), u(l, -w * 0.15), u(l * 0.88, w * 0.8), u(l * 0.35, w * 0.95), u(0, w * 0.45)], R, 0.35);
  prLine(u(1), u(l * 0.75), R.d, true);
  if (lit) { const T = [u(l * 0.62, -w * 0.9), u(l * 0.84, -w * 0.72), u(l * 0.97, -w * 0.1), u(l * 0.86, w * 0.62), u(l * 0.66, w * 0.8)], n = lit > 1 ? 5 : 4; for (let i = 0; i < n - 1; i++) prLine(T[i], T[i + 1], R.h, true); }
  if (bar) { prLine(u(l * 0.5, -w), u(l * 0.6, 0), bar, true); prLine(u(l * 0.6, 0), u(l * 0.5, w), bar, true); }
}
// the head: a soft ball with a pale disc round each eye. Each thing on its front sits at its own angle round the ball, so it
// turns: narrow at the edge, and out of sight behind
let hoEyeC = null;
function hoHead(G, R) {
  const p = G.p, c = G.head, ro = p.hr * D2R, cr = Math.cos(ro), sr = Math.sin(ro), pf = 1 + 0.16 * p.puff, u = (x, y) => ({ x: c.x + (x * cr - y * sr), y: c.y + (x * sr + y * cr) }), deg = p.hr;
  const back = Math.cos(p.hy * D2R) < 0, sy = Math.sin(p.hy * D2R);
  for (const s of [-1, 1]) {          // (the two tufts, like a hat with its sides turned up)
    const X = s * 8 * Math.abs(Math.cos(p.hy * D2R * 0.5)) + 2.5 * sy, lay = p.lid > 0.6 ? 18 : 0;
    for (const [i, d, l] of [[0, 62, 11], [1, 50, 15.5], [2, 37, 12]]) hoFeather(u(X + s * (i * 1.5 - 1.5), -6.5 + i * 1.4), (s > 0 ? -d + lay : -180 + d - lay) + deg, l, 2.3, R.horn, 1);
  }
  prPart(); prEll(c, 14.5 * pf, 11.5 * pf, R.back); prStrokes(R.back, (x, y) => Math.atan2(y - c.y, x - c.x), { len: 5, wid: 1, seed: 6, clump: 0.16 });
  for (let i = 0; i < 9; i++) { const a = lerp(200, 340, i / 8), r = a * D2R; hoFeather(u(Math.cos(r) * 9 * pf, Math.sin(r) * 7 * pf), a + deg, 4.4, 1.9, R.back, 1); }
  if (back) for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) hoFeather(u(i * 4.6 + (j % 2) * 2 + 3 * sy, -6 + j * 3.6), 90 + deg - i * 5, 5.4, 2.2, R.back, 1);          // (the back of its head)
  const C = hoEyeC || (hoEyeC = ['#8a3804', '#f08a14', '#ffd048', '#fff6c8', '#0a0504'].map(PK)), hot = p.glow > 1.05, fy = 1.5 + 2.2 * p.hp;
  const S = [-1, 1].map(s => { const th = (p.hy + s * 27) * D2R; return { s, x: 12.2 * Math.sin(th), k: Math.cos(th) }; }).sort((a, b) => a.k - b.k);
  for (const { s, x, k } of S) if (k > 0.12) { const w = clamp(k * 1.15, 0.3, 1), o = u(x, fy + 0.4); prPart(); prEll(o, 6.6 * lerp(w, 1, Math.abs(sr)), 7.6 * lerp(1, w, Math.abs(sr)), R.disc); prStrokes(R.disc, (X, Y) => Math.atan2(Y - o.y, X - o.x), { len: 3, wid: 1, seed: 3 + s, clump: 0.1 }); }
  for (const { x, k } of S) if (k > 0.2) {
    const w = clamp(k * 1.15, 0.4, 1), o = u(x * 0.96, fy), e = { x: Math.floor(o.x) + 0.5, y: Math.floor(o.y) + 0.5 }, cut = -5 + 10.5 * clamp(p.lid, 0, 1); prPart(); prNoRim();
    for (let y = -5; y <= 5; y++) for (let X = -5; X <= 5; X++) {
      const a = (X * cr + y * sr) / w, b = -X * sr + y * cr, r = Math.hypot(a, b); if (r > 4.6) continue;
      prDot(hoOff(e, X, y), r > 3.9 ? C[4] : b < cut ? (b > cut - 1.4 ? R.horn.h : R.horn.m) : r < (hot ? 1.5 : 1.9) ? C[4] : r > 3.2 ? C[hot ? 1 : 0] : r > 2.5 ? C[hot ? 2 : 1] : C[hot ? 3 : 2]);
    }
    if (p.lid < 0.35) { prDot(hoOff(e, -1, -2), C[3]); prDot(hoOff(e, -2, -1), C[3]); }
  }
  if (Math.cos(p.hy * D2R) > -0.15) {
    const bx = 11.5 * sy, o = 3.2 * sy; prPart(); prPoly([u(bx - 1.3, fy - 1.5), u(bx + 1.3, fy - 1.5), u(bx + 1 + o * 0.7, fy + 4), u(bx + o * 0.8, fy + 7.4), u(bx - 1 + o * 0.2, fy + 4)], R.claw, 0.6); prLine(u(bx - 0.6, fy - 1), u(bx - 0.6 + o * 0.3, fy + 4), R.claw.h, true);
    for (const { s, x, k } of S) if (k > 0.1) {          // the brow: two dark slabs that come down hard to the beak
      const X = t => lerp(bx, x + s * 5.6 * k, t), dn = p.lid * 1.6; prPart();
      prPoly([u(X(0.02), fy - 1.4 + dn), u(X(0.3), fy - 4.4 + dn), u(X(1), fy - 7.4 + dn), u(X(0.96), fy - 10), u(X(0.3), fy - 8), u(X(0), fy - 4.5)], R.wing, 0.4); prLine(u(X(0.08), fy - 4.6), u(X(0.9), fy - 9), R.horn.h, true);
    }
  }
}
// a leg: shaggy to the knee, then one long scaled shank and a foot of hooked toes. off: not on the floor, the toes open
function hoLeg(H, F, R, off) {
  const dx = F.x - H.x, dy = F.y - H.y, Lk = clamp(Math.hypot(dx, dy) * 0.6, 8.5, 22), L1 = Lk, L2 = Lk + 1, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.1), a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D || 1), -1, 1)), K = { x: H.x + Math.cos(a - k) * L1, y: H.y + Math.sin(a - k) * L1 };
  prPart(); prCap(K, F, 1.9, 1.5, R.leg); for (let i = 1; i < 8; i++) { const q = hoMix(K, F, i / 8); prLine(hoOff(q, -1.6, 0), hoOff(q, 1.6, 0.6), R.leg.d, true); }
  prPart(); prCap(H, K, 5.6, 2.6, R.front); prStrokes(R.front, Math.atan2(K.y - H.y, K.x - H.x), { len: 5, wid: 1, seed: 9 });
  for (let i = 0; i < 5; i++) { const q = hoMix(H, K, 0.45 + i * 0.13); hoFeather(hoOff(q, (i % 2 ? 1.5 : -1.5), 0), Math.atan2(K.y - H.y, K.x - H.x) / D2R + (i % 2 ? -14 : 14), 5.5, 1.8, R.front, 1); }
  hoFoot(F, R, off ? clamp(Math.atan2(F.y - K.y, F.x - K.x) / D2R, -70, 100) : 90, off);
}
function hoFoot(f, R, ang = 90, open = false) {
  const t = (x, y) => { const a = (ang - 90) * D2R; return { x: f.x + x * Math.cos(a) - y * Math.sin(a), y: f.y + x * Math.sin(a) + y * Math.cos(a) }; };
  for (const [x, y] of open ? [[-4.6, 2.2], [0.4, 4.6], [5, 2.6]] : [[-2.6, 1], [1.4, 1.6], [4.6, 1]]) { prPart(); prCap(f, t(x, y), 1.4, 1.1, R.leg); prPart(); prCap(t(x, y), open ? t(x * 1.35, y + 3) : t(x + 2.4, y + 0.8), 0.9, 0.5, R.claw); prDot(hoOff(t(x, y), 0.4, -0.6), R.claw.h); }
}
// a wing out of the cloak: s +1 the one toward the party. k 0.25 hanging from the shoulder .. 1 thrown wide
function hoWing(G, S, s, R) {
  const p = G.p, k = clamp((p.open - 0.25) / 0.75, 0, 1), cl = clamp(p.clap, 0, 1), wu = p.wu * D2R * s, T = (x, y) => { const c = Math.cos(wu), n = Math.sin(wu); return { x: S.x + x * c - y * n, y: S.y + x * n + y * c }; };
  const mix = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], E0 = mix([s * 10, 9], [s * 13, -13], k), W0 = mix([s * 13, 22], [s * 25, -25], k);
  // (clapped: both reach forward, the far one over the near)
  const E1 = s > 0 ? [17, -3] : [13, 4], W1 = s > 0 ? [33, 0] : [30, 9], E = mix(E0, E1, cl), W = mix(W0, W1, cl), el = T(E[0], E[1]), wr = T(W[0], W[1]);
  const A = d => (s > 0 ? d : 180 - d) + p.wu * s, a0 = lerp(80, -30, k), N = 15, root = u => (u < 0.5 ? hoMix(wr, el, u * 2) : hoMix(el, S, (u - 0.5) * 2));
  const an = (u, sp) => lerp(A(lerp(a0 - sp, 96, Math.pow(u, 0.85))), (s > 0 ? lerp(58 - sp, 108, u) : lerp(66 - sp, 116, u)), cl), L = lerp(22, 35, k), short = cl * 6;
  for (let i = N; i >= 0; i--) { const u = i / N; hoFeather(root(u), an(u, 0), lerp(L, 25, u) - (i % 2) * 1.6 - short * (1 - u), 3.2, i % 2 ? R.quill : R.wing, 2); }
  for (let i = N; i >= 0; i--) { const u = i / N; hoFeather(hoOff(root(u), 0, -0.6), an(u, 6), lerp(L * 0.55, 14, u), 2.8, i % 3 ? R.dark : R.quill, 1); }
  prPart(); prChain([S, el, wr], [4.4, 3.6, 2.4], R.back); prStrokes(R.back, s * 0.4, { len: 6, wid: 1, seed: 4 });
  for (let i = 0; i < 9; i++) { const u = i / 8; hoFeather(hoOff(root(u), 0, -1.2), lerp(A(lerp(lerp(70, 20, k), 88, u)), lerp(70, 100, u), cl), 7.5, 2.1, R.back, 1); }
}
// the cloak: both wings folded down the front to the floor, feather over feather from the hem up, parted where it faces
function hoCloakOn(G, R) {
  const p = G.p, K = G.K, Y = G.Y, o = p.open / 0.25, part0 = 6 * p.turn + 5 * o * Math.sign(p.turn || 1) * 0.4, lift = p.hem + 2 * o;
  const edge = (y, s) => { const k = K(y); return s < 0 ? lerp(-9, -19 - 3 * o, Math.pow(k, 0.6)) - (k > 0.8 ? (k - 0.8) * 14 : 0) : lerp(10, 15.5 + 5 * o, Math.pow(k, 0.55)); };
  const part = (y, s) => { const k = K(y), w = Math.sin(k * Math.PI); return part0 * (0.4 + 0.6 * k) + (s < 0 ? lerp(1, 0.5, k) - 4 * w * (1 - k * 0.5) - 5 * o * k : lerp(5, 4, k) + 2.5 * w + 6 * o * k); };
  const sway = y => Math.round((p.go > 0 ? Math.sin((p.gait || 0) * Math.PI - 0.8) * 2.4 * p.go : 0) * Math.pow(K(y), 2)), at = (x, y) => ({ x: G.X(x, y) + sway(y), y: Math.min(G.jy - 0.5, Y(y) - lift * K(y)) });
  for (const s of [-1, 1]) {
    const P = []; for (let y = -47; y <= -4; y += 4) P.push(at(edge(y, s), y)); for (let y = -4; y >= -47; y -= 4) P.push(at(part(y, s), y));
    prPart(); prPoly(P, R.quill, 0.8);
  }
  const rows = [[-17, 15.4, 2.9, 'quill', 0], [-23, 13.5, 2.7, 'wing', 1], [-29, 10.5, 2.7, 'wing', 1], [-34, 8.5, 2.6, 'back', 1], [-38.5, 7.5, 2.4, 'back', 1], [-42.5, 7, 2.1, 'back', 1], [-46, 6.4, 2, 'back', 1]], sh = 0.45 + 0.55 * G.sk;
  rows.forEach(([y, l, w, r, lit], j) => { for (const s of [-1, 1]) {
    const a = edge(y, s), b = part(y, s), n = Math.max(2, Math.round(Math.abs(b - a) / (w * 1.62)));
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = lerp(a, b, k) + s * (j % 2 ? 0.8 : 0), long = (l + (j === 0 ? hash2(i, s + 3, 8) * 2.6 - 1 : hash2(i, j, 6) * 1.6)) * sh, pf = p.puff * 24 * (1 - k);
      hoFeather(at(x, y), 90 - s * (lerp(13, 1, k) + pf + 6 * o * (1 - j / 7)), long, w, R[r], j > 4 ? 2 : 1);
    }
  } });
}

// ---------------------------------------------------------------- how it stands, watches, dodges, is struck
const hoYawTo = (u, w) => (w ? clamp(26 - (w.y - u.y) * 0.6, 4, 48) : 0);          // (someone nearer the viewer: the head comes round to the front)
ART.hushowl = {
  rest: 'idle', facing: 'left', poses: HO_POSES, mass: 1.3, stride: 24, stepSfx: 'hoPad', noSwing: true, hitY: 30, hitX: 9, front: 10, tall: 70, face: { x: 2, y: -56 },
  shoulder: p => ({ x: 8, y: -43 }),
  // struck: the feathers stand out, so it is twice as wide for a moment
  hurt: (h, p) => ({ puff: 1, lean: p.lean - 6, hd: p.hd - 2, hr: p.hr - 10, drop: p.drop + 2, glow: 1.2 }),
  // Standing by, watching one of them: the body breathes, the head doesn't move at all. Every so often it tips over sideways
  // until it's nearly upside down, has a look from there, and comes back. When its eye is on someone new the head goes all the way round to them.
  idle(p, t, id, c) {
    const v = c && c.hoV, u = v && v.u, w = u && u.watch && !u.watch.down ? u.watch : null, q = Math.floor(t * 12) / 12 + id * 1.7;
    p.drop += 0.8 + 0.8 * Math.sin(q * 1.9); p.puff += 0.07 + 0.07 * Math.sin(q * 1.9);
    if (c && c.stance === 'dazed') { p.lean += 2.5 * Math.sin(q * 2.6); p.hr += 6 * Math.sin(q * 2.6 + 0.8); return; }
    const want = hoYawTo(u || { y: 0 }, w);
    if (v) {          // (the head eases to a new place; it never jumps)
      const dt = clamp(t - (v.hoT == null ? t : v.hoT), 0, 0.1); v.hoT = t; v.hoYaw = v.hoYaw == null ? want : v.hoYaw + (want - v.hoYaw) * (1 - Math.exp(-dt * 12)); p.hy = v.hoYaw;
      const s = t - (v.hoTurn || -9); if (s >= 0 && s < 0.8) { const k = smooth(s / 0.8); p.hy = v.hoFrom + (want + 360 - v.hoFrom) * k; v.hoYaw = want; p.hd -= 1.5 * Math.sin(Math.PI * k); p.glow += 0.6 * k; }
      const h = t - (v.hoHuff || -9), far = h > 0 ? castBump(h, 0.05, 1.7, 0.35, 0.4) : 0; if (far) { p.hy = lerp(p.hy, -58, far); p.hp -= 0.9 * far; p.lid = Math.max(p.lid, 0.45 * far); p.glow *= 1 - 0.6 * far; }          // (it wasn't really trying)
      const d = t - (v.hoDodge || -9); if (d >= 0 && d < 0.55) { const k = d < 0.12 ? easeOut(d / 0.12) : 1 - smooth((d - 0.12) / 0.43); p.lean -= 13 * k; p.turn -= 1.1 * k; p.hx += 6 * k; p.open = Math.max(p.open, 0.16 * k); p.hem += 2 * k; p.bx -= 5 * k; }
    }
    const T = (t + id * 3.7) % 13, tip = castBump(T, 6, 9, 0.9, 0.5) * (c && c.aimed ? 0 : 1);
    p.hr += 142 * tip; p.hd += 1.5 * tip; p.hx += 2 * tip;
    if (castBump(T, 3, 3.16, 0.06, 0.06) || castBump(T, 10.4, 10.56, 0.06, 0.06)) p.lid = 1;          // (a blink)
    if (c && c.aimed) { const me = w && typeof View !== 'undefined' && View.F && View.F.turn === w; p.glow += me ? 0.7 : 0; p.lean -= me ? 3 : 0; p.drop -= me ? 1.5 : 0; p.puff = me ? 0 : p.puff; }          // (the one it's watching takes aim: it draws itself up, ready)
  },
  liftOf: p => (p.px ? { x: -p.px, y: 0 } : null),
  hitFx(v, t, dir, k, c) { hoFluff({ x: c.x, y: c.y - 6, fy: v.u.y, dir, n: 3 + Math.round(3 * k), sp: 60, t0: t }); },
  glowOf(v, t, out) {
    const p = v.p; if (!p || p.glow < 0.1 || p.lid > 0.8) return; const G = hoRig(p), s = v.flip ? -1 : 1, b = Math.min(1.8, p.glow) * (1 - p.lid) * (v.alpha == null ? 1 : v.alpha);
    if (Math.cos(p.hy * D2R) > -0.1) out.push({ x: v.x + s * G.eyes.x, y: v.y + v.lift + G.eyes.y, r: 18 + 8 * b, col: [255, 176, 60], a: 0.08 + 0.09 * b });
    const w = v.u.watch; if (w && !w.down && !v.u.down) { const V = View.of(w); if (V) out.push({ x: V.x, y: V.y - 18, r: 34, col: [255, 180, 70], a: 0.1 + 0.1 * b }); }
  },
  draw(p, st, o = {}) {
    castRamps(HO_PAL); const R = HO_PAL.R, G = hoRig(p), Y = G.Y, open = p.open > 0.25, sh = -43, at = G.at;
    prBegin(-95, -125, 95, 34);
    const SN = at(8, sh), SF = at(-7, sh), hips = [at(-3.5, -15), at(4.5, -15)], raised = f => f.y < -3.01 || G.jy > 3;
    const leg = (near) => { const F = near ? G.A : G.B, H = hips[near ? 1 : 0], far = Math.hypot(F.x - (near ? 4.5 : -3.5), F.y + 2) > 7; if (p.sink > 0.3) return; if (p.legs > 0.15 || open || (p.go < 0.5 && far)) hoLeg(H, F, R, raised(F)); else hoFoot(F, R); };
    const kickFar = p.bx > 12 || (p.legs > 0.5 && p.by < p.ay - 8);          // (the far leg is the one being used: drawn over the body)
    if (open && p.clap < 0.5) { hoWing(G, SF, -1, R); hoWing(G, SN, 1, R); } else if (open) hoWing(G, SN, 1, R);
    if (!kickFar) leg(false); if (p.legs < 0.5) leg(true);
    // the body: a long barrel, barred down the breast like a shirt front
    const B = [[-8, -46], [9, -46], [12, -34], [10.5, -18], [6, -8], [-5, -8], [-10, -18], [-11, -34]];
    prPart(); prPoly(B.map(([x, y]) => at(x, y)), R.front, 0.9);
    for (let j = 8; j >= 0; j--) { const y = -44 + j * 4.1, w = 10.5 - Math.abs(j - 3) * 0.7; for (let x = -w + (j % 2) * 1.7; x <= w + 0.5; x += 3.5) hoFeather(at(x + 0.5, y), 90 - x * 1.6, 6.4 * (0.4 + 0.6 * G.sk), 2.2, R.front, 0, (j + Math.round(x / 3.5)) & 1 ? R.back.m : 0); }
    if (!open) hoCloakOn(G, R);
    if (p.legs >= 0.5) leg(true); if (kickFar) leg(false);
    if (open && p.clap >= 0.5) hoWing(G, SF, -1, R);
    // a collar of small pale-edged feathers where the cloak closes
    for (let i = 0; i < 11; i++) { const k = i / 10; hoFeather(at(lerp(-11, 12, k), -47 + Math.sin(k * Math.PI) * 4), lerp(120, 62, k), 6.8, 2.2, R.horn, 2); }
    hoHead(G, R);
    if (p.hide > 0.05) {          // (dazzled: the near wing thrown up over its eyes)
      const S = at(9, -42), el = hoMix(at(15, -32), hoOff(G.head, 25, 8), p.hide), wr = hoMix(at(12, -22), hoOff(G.head, 13, -9), p.hide);
      for (let i = 8; i >= 0; i--) { const u = i / 8, r = u < 0.5 ? hoMix(wr, el, u * 2) : hoMix(el, S, u * 2 - 1); hoFeather(r, lerp(90, lerp(188, 112, u), p.hide), lerp(21, 15, u), 2.9, i % 2 ? R.quill : R.wing, 2); }
      prPart(); prChain([S, el, wr], [3.8, 3.2, 2.2], R.back); for (let i = 0; i < 6; i++) { const u = i / 5; hoFeather(u < 0.5 ? hoMix(wr, el, u * 2) : hoMix(el, S, u * 2 - 1), lerp(170, 110, u), 6.5, 2, R.back, 1); }
    }
    sprKeep(st, true, o.tint, '#ffe2b0');
  },
};
smoothArt(ART.hushowl, { lag: { wu: 0.04, puff: 0.06 }, hold: { lean: 0.5, drop: 0.4, hd: 0.5 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.hushowl = { slant: 0, line: '#140c06', drop: '#4a2c10', fill: ['#fff6d8', '#ffd97a', '#f0a030', '#a8641c', '#3e2410'] };
{          // (its idle needs its own view, to keep where its head is)
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'hushowl') c.hoV = v; return c; };
}
