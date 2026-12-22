'use strict';
// THE ROAD OGRE (area 1 act 1's elite; stand-in name): how he is drawn, how he moves, his effects and sounds. His
// moves and kit are in js/foes/ogre-moves.js. Look A ("the Nailed Club") from docs/look/foes/ogre-looks.png, the
// user's pick (2026-12-07). The user asked for "some sort of road ogre with a giant club ... based a bit on the ogre from
// warcraft 3": the classic brute's build only, drawn the way this game draws.
//  - HIM: about twice the hero's height and hunched. A green-grey hide, a lighter belly, and a hump of back muscle
//    that the small head sits forward of, lower than its top. A heavy brow over small hot eyes, an underbite with two
//    tusks, and a rust ring in his ear. A black topknot tied with rust. A leather belt and a loincloth.
//  - THE PAULDRON: one spiked iron plate on his near shoulder, held by a rust strap across his chest to the belt.
//  - THE CLUB: an oak club as long as he is tall, its grip wrapped in leather, studded with cart nails. Each Hammer
//    It In drives a big new nail into it (p.nails, from the unit, ogre.state).
// Sculpted in code (pix.js), mirrored to face the party: in a pose, x+ is toward them.
//
// Pose channels:
//   adv go gait run   the walk in (view.js), as the others'      yaw   (only so that view.js hands him p.drag)
//   lean   chest and head over the hips      drop  the hips lowered      air  off the floor
//   ff fb ffy fby     the feet, and lifted                       tip   the head tipped down (degrees)
//   rHx rHy   the club hand        lHx lHy   the free hand       ca    the club's angle from the club hand (0 at the
//                                                                      party, 90 down, -90 straight up)
//   lo     0 the free hand a fist, 1 open (the grab)             nail  a big nail held in the free hand (0 or 1)
//   grin   the mouth open in a grin                              glint the nails catching the light
//   knot cloth bel    the topknot's swing, the loincloth's, the belly's sag: made from the body's channels by ogP,
//                     and lagged by smoothArt so they trail the body and settle after it

const OG_R = {
  skin: ['#18201a', '#34442e', '#566a44', '#7e9060'],
  belly: ['#34442e', '#5a6c44', '#8a9a62', '#b4bc84'],
  oak: ['#24180e', '#4a3220', '#74522e', '#9a7444'],
  iron: ['#0e0e12', '#26262e', '#4a4a56', '#8a8a96'],
  rust: ['#2a0e08', '#6a2412', '#b04a22', '#f08a4a'],
  leather: ['#1a100a', '#3a2416', '#5e3c24', '#865c38'],
  hair: ['#0a0808', '#1e1614', '#3a2a24', '#5a4236'],
  bone: ['#4a4030', '#8a7e64', '#c8bc9c', '#f0e8d0'],
  cloth: ['#1e1410', '#3e2a1e', '#5e4430', '#82603e'],
};
const OGC = { ramps: OG_R, pal: {} };
const OG_CLUB = 46;          // the club, hand to tip
// where the nails sit on the club (along it, across it); the big ones he hammers in, in the order they go in
const OG_NAILS = [[24, -4], [29, 5], [33, -6], [37, 6.5], [41, -7], [44, 3], [46, -2], [35, 0], [27, -1], [40, 1]];
const OG_BIG = [[31, -7.4, -1], [39, 8.2, 1]];

// ---------------------------------------------------------------- the body for a pose
function ogRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // walking: long heavy steps, the hips rolling, each foot set down hard
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 4 + 11 * s, go); q.fb = lerp(p.fb, -4 - 11 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 4; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 4;
    q.drop = p.drop + go * (1 - Math.abs(c)) * 2.2;
    q.lean = p.lean + go * s * 1.2;
  }
  const hipY = -23 + q.drop - (q.air || 0), lean = q.lean, air = q.air || 0;
  const leg = (hx, fx, up) => {
    const H = { x: hx, y: hipY }, F = { x: fx, y: -3 - air - up }, L1 = 13, L2 = 12;
    const dx = F.x - H.x, dy = F.y - H.y, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05);
    const a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    const K = { x: H.x + Math.cos(a - k) * L1, y: H.y + Math.sin(a - k) * L1 };
    const u = Math.hypot(F.x - K.x, F.y - K.y) || 1;
    return { H, K, F: { x: K.x + (F.x - K.x) / u * Math.min(u, L2), y: K.y + (F.y - K.y) / u * Math.min(u, L2) } };
  };
  const ux = lean * 0.8, G = { p: q, hipY, lean, air,
    front: leg(4, q.ff, q.ffy || 0), back: leg(-5, q.fb, q.fby || 0),
    belly: { x: 5 + lean * 0.3, y: hipY - 8 + (q.bel || 0) * 0.5 }, C: { x: ux - 1, y: hipY - 23 }, hump: { x: ux - 7, y: hipY - 32 },
    H: { x: ux + 18, y: hipY - 30 + q.tip / 5 },
    sF: { x: ux + 4, y: hipY - 30 }, sB: { x: ux - 9, y: hipY - 31 },
    hand: { x: q.rHx + lean * 0.5, y: q.rHy + q.drop - air }, handL: { x: q.lHx + lean * 0.5, y: q.lHy + q.drop - air } };
  // (Boomerang Club) sx: the whole of him shifted along the floor (the skid back as he catches it)
  if (q.sx) { const sh = o => { o.x += q.sx; }; for (const k of ['belly', 'C', 'hump', 'H', 'sF', 'sB', 'hand', 'handL']) sh(G[k]); for (const L of [G.front, G.back]) { sh(L.H); sh(L.K); sh(L.F); } }
  G.el = bwElbow(G.sF, G.hand, 17, 17, 1); G.elL = bwElbow(G.sB, G.handL, 17, 17, 1);
  G.at = castAt(G.hand, q.ca);
  return G;
}
// a huge arm: the shoulder's ball, the upper arm with its bulge, the forearm thicker than it, the fist
function ogArm(s, e, h, R, open) {
  prPart();
  prEll(s, 6.4, 6, R);
  prCap(s, e, 5.4, 4.2, R);
  prEll({ x: lerp(s.x, e.x, 0.45), y: lerp(s.y, e.y, 0.45) + 1 }, 4.6, 4.2, R);          // (the bulge of the upper arm)
  prCap(e, h, 4.6, 6.2, R);
  prEll({ x: lerp(e.x, h.x, 0.4), y: lerp(e.y, h.y, 0.4) }, 5.6, 5.2, R);          // (the forearm's mass)
  prPart();
  if (open) { prEll(h, 5.6, 4, R); for (const k of [-3, 0, 3]) { const u = { x: h.x - e.x, y: h.y - e.y }, L = Math.hypot(u.x, u.y) || 1, n = { x: -u.y / L, y: u.x / L }; prCap({ x: h.x + n.x * k, y: h.y + n.y * k }, { x: h.x + u.x / L * 6 + n.x * k * 1.2, y: h.y + u.y / L * 6 + n.y * k * 1.2 }, 1.6, 1.1, R); } }
  else prEll(h, 5.2, 4.8, R);
}
function ogLeg(L, R) {
  prPart(); prCap(L.H, L.K, 7, 5.6, R); prEll({ x: lerp(L.H.x, L.K.x, 0.45) + 1, y: lerp(L.H.y, L.K.y, 0.45) }, 6.4, 5, R); prCap(L.K, L.F, 5.6, 4.6, R);
  prPart(); prEll({ x: L.F.x + 3, y: L.F.y + 0.5 }, 6.6, 3.2, R);
  for (const k of [6, 8.5]) prDot({ x: L.F.x + k, y: L.F.y + 1 }, R.d);          // (toes)
}
function ogHead(G, R, p) {
  const H = G.H, T = OGC.R;
  prPart();
  prEll({ x: H.x - 4.5, y: H.y - 1 }, 2.4, 3.2, R);          // the ear
  prEll(H, 8, 7.4, R);
  prEll({ x: H.x + 3, y: H.y + 5 + (p.grin || 0) * 0.8 }, 7.6, 4.8, R);          // the underbite (dropped a little in a grin)
  prPart(); prCap({ x: H.x - 1, y: H.y - 3.6 }, { x: H.x + 8.4, y: H.y - 2.2 }, 2.6, 2, R);          // the brow
  // the tusks, up out of the underbite
  for (const [x, l] of [[7.6, 4.8], [3.4, 3.4]]) { prPart(); prCap({ x: H.x + x, y: H.y + 5.4 }, { x: H.x + x + 0.9, y: H.y + 5.4 - l }, 1.4, 0.6, T.bone); }
  // the ear ring
  prDot({ x: H.x - 5, y: H.y + 2 }, T.rust.l); prDot({ x: H.x - 4, y: H.y + 3 }, T.rust.m);
  // small hot eyes under the brow, the nostril, the mouth's line (open in a grin: a dark gap with the teeth)
  prDot({ x: H.x + 5, y: H.y - 0.6 }, PK('#ffb040')); prDot({ x: H.x + 6, y: H.y - 0.6 }, PK('#fff0a0'));
  prDot({ x: H.x + 9, y: H.y + 0.8 }, R.d);
  if ((p.grin || 0) > 0.5) { prLine({ x: H.x + 3, y: H.y + 2.6 }, { x: H.x + 10, y: H.y + 2.2 }, PK('#100808'), true); prLine({ x: H.x + 4, y: H.y + 3.6 }, { x: H.x + 9, y: H.y + 3.2 }, PK('#100808'), true); prDot({ x: H.x + 6, y: H.y + 2.6 }, T.bone.l); prDot({ x: H.x + 8, y: H.y + 2.4 }, T.bone.l); }
  else prLine({ x: H.x + 3, y: H.y + 2.8 }, { x: H.x + 10, y: H.y + 2.2 }, R.d, true);
}
// the topknot: tied up off the back of the skull with rust, the tail swinging behind (knot: its swing, lagged)
function ogKnot(G, p) {
  const H = G.H, R = OGC.R, k = clamp((p.knot || 0) + clamp((p.drag || 0) * 0.08, -0.6, 0.6), -1.4, 1.4), b = { x: H.x - 2, y: H.y - 7 };
  const pts = [b];
  let a = -100 * D2R - k * 0.5, x = b.x, y = b.y;
  for (const [L, turn] of [[4, -0.9], [4.5, -1.3], [4, -0.8], [3.5, -0.5]]) { a += (turn - k * 0.35) * 0.55; x += Math.cos(a) * L; y += Math.sin(a) * L; pts.push({ x, y }); }
  prPart(); prNoRim(); prChain(pts, [2.3, 2.1, 1.8, 1.3, 0.7], R.hair);
  prPart(); prEll(b, 2.5, 1.7, R.rust);
}
// the club: oak, wrapped at the grip, studded with nails; the big nails he has hammered in
function ogClub(G, p) {
  const R = OGC.R, at = G.at;
  prPart(); prCap(at(-6), at(14), 2.4, 2.8, R.oak); prCap(at(14), at(OG_CLUB), 3, 8.4, R.oak); prEll(at(OG_CLUB - 1), 8, 7.6, R.oak);
  prPart(); prCap(at(7), at(13), 3.2, 3.2, R.leather);
  prLine(at(8, -3), at(9, 3), R.leather.d, true); prLine(at(11, -3), at(12, 3), R.leather.d, true);
  for (const k of [20, 30, 40]) prLine(at(k, -2), at(k + 5, 1), R.oak.d, true);          // (the grain)
  const gl = p.glint || 0;
  OG_NAILS.forEach(([k, s], i) => { const on = gl > 0 && ((i * 3 + Math.floor(gl * 7)) % 4 === 0); prDot(at(k, s), on ? PK('#ffffff') : i % 2 ? R.iron.h : R.rust.l); });
  for (const [k, s] of [[30, 5.6], [40, 7.6], [44, -8], [36, -7]]) { prPart(); prCap(at(k, s), at(k + 1, s + Math.sign(s) * 3.2), 0.9, 0.5, R.iron); }
  const n = clamp(Math.round(p.nails || 0), 0, OG_BIG.length);
  for (let i = 0; i < n; i++) { const [k, s, d] = OG_BIG[i]; prPart(); prCap(at(k, s), at(k + 0.5, s + d * 5.5), 1.3, 0.6, R.iron); prPart(); prEll(at(k, s - d * 0.4), 1.8, 1.4, R.iron); prDot(at(k, s), gl > 0 ? PK('#ffffff') : R.iron.h); }
}
// the pauldron on the near shoulder, its spikes, and its rust strap across the chest to the belt
function ogPad(G) {
  const R = OGC.R, c = { x: G.sF.x - 5, y: G.sF.y };
  prPart(); prCap(c, { x: G.belly.x + 11, y: G.hipY - 1 }, 1.2, 1.2, R.rust);
  prPart(); prEll(c, 8, 6, R.iron);
  prLine({ x: c.x - 7, y: c.y + 2 }, { x: c.x + 7, y: c.y + 2 }, R.iron.d, true);
  for (const k of [-6, -1, 4]) { prPart(); prCap({ x: c.x + k, y: c.y - 5 }, { x: c.x + k * 1.5 - 2, y: c.y - 13 }, 1.8, 0.4, R.iron); }
  for (const k of [-5, 0, 5]) prDot({ x: c.x + k, y: c.y + 3 }, R.rust.l);          // (rivets)
}

// ---------------------------------------------------------------- his poses
const OG_BASE = { adv: 0, go: 0, gait: 0, run: 0, yaw: 0, fl: 1, lean: 5, drop: 0, air: 0, ff: 12, fb: -10, ffy: 0, fby: 0,
  rHx: 8, rHy: -36, lHx: 4, lHy: -22, ca: -118, tip: 0, lo: 0, nail: 0, grin: 0, glint: 0, knot: 0, cloth: 0, bel: 0, held: 1, sx: 0 };
// a pose; the loose parts follow the body (lagged by smoothArt)
function ogP(o) {
  const p = Object.assign({}, OG_BASE, o);
  if (!('knot' in o)) p.knot = clamp(-p.lean * 0.08 - p.tip * 0.02 + p.air * 0.05, -1.4, 1.4);
  if (!('cloth' in o)) p.cloth = clamp(p.lean * 0.4 + (p.ff - 12) * 0.3, -8, 8);
  if (!('bel' in o)) p.bel = clamp(p.drop * 0.6 - p.air * 0.3, -3, 5);
  return p;
}
const OG_POSES = (function () {
  const P = {};
  // the club on his shoulder, the free fist hanging by his knee
  P.idle = ogP({});
  P.home = P.idle;
  P.walk1 = ogP({ adv: 0.45, go: 1, run: 1, lean: 7 });
  P.walk2 = ogP({ adv: 0.86, go: 1, run: 1, lean: 7 });
  P.back1 = ogP({ adv: 0.45, go: 1, run: 1, lean: 4 });

  // ---- Nail Driver: the club up high, the nails glinting; then three overhead blows, slow, slow, fast, driving
  // whoever is under it into the floor like a stake. Each lands on them about 20 up.
  const nd = (o) => ogP(Object.assign({ adv: 1 }, o));
  P.ndRaise = nd({ rHx: 4, rHy: -58, lHx: 6, lHy: -56, ca: -96, lean: -3, tip: -10, drop: 1, ff: 13, fb: -12 });
  P.ndHigh = nd({ rHx: 1, rHy: -64, lHx: 3, lHy: -62, ca: -112, lean: -9, tip: -18, drop: -1, ff: 13, fb: -12, glint: 1 });
  // (v0.89.1, plan 43: he stood under the raised club for most of a second) he sinks under its weight first, knees bent, then
  // heaves it the rest of the way up with his whole back
  P.ndHeft = nd({ rHx: 7, rHy: -49, lHx: 9, lHy: -48, ca: -78, lean: 5, tip: 6, drop: 9, ff: 15, fb: -13, glint: 1 });
  P.ndHigh2 = nd({ rHx: 1, rHy: -63, lHx: 3, lHy: -61, ca: -106, lean: -6, tip: -14, drop: 0, ff: 13, fb: -12, glint: 2 });
  P.ndCock = nd({ rHx: -2, rHy: -60, lHx: 0, lHy: -58, ca: -136, lean: -7, tip: -16, drop: 1, ff: 13, fb: -12, glint: 3 });
  // the blow: both hands down to his chest, the club's head on them; his whole weight dropped behind it
  P.ndHit = nd({ rHx: 12, rHy: -40, lHx: 10, lHy: -42, ca: 16, lean: 12, tip: 14, drop: 7, ff: 16, fb: -13 });
  P.ndHitF = nd({ rHx: 13, rHy: -38, lHx: 11, lHy: -40, ca: 40, lean: 13, tip: 16, drop: 8, ff: 16, fb: -13 });
  // up again: hauled off them, high over his head
  P.ndUp = nd({ rHx: 4, rHy: -60, lHx: 6, lHy: -58, ca: -112, lean: -4, tip: -12, drop: 2, ff: 15, fb: -13 });
  P.ndUpLow = nd({ rHx: 8, rHy: -54, lHx: 9, lHy: -54, ca: -60, lean: 2, tip: -2, drop: 4, ff: 15, fb: -13 });
  // the last one: higher, from further back, his front foot up for the stamp
  P.ndUp3 = nd({ rHx: -1, rHy: -63, lHx: 1, lHy: -61, ca: -140, lean: -8, tip: -16, drop: 0, ff: 18, ffy: 4, fb: -13 });
  P.ndHit3 = nd({ rHx: 14, rHy: -37, lHx: 12, lHy: -39, ca: 10, lean: 15, tip: 18, drop: 10, ff: 18, fb: -14 });
  P.ndHit3F = nd({ rHx: 14, rHy: -36, lHx: 12, lHy: -38, ca: 42, lean: 16, tip: 20, drop: 11, ff: 18, fb: -14 });
  // he works the club loose from the floor, rolls it back onto his shoulder
  P.ndPry = nd({ rHx: 8, rHy: -34, lHx: 4, lHy: -36, ca: 52, lean: 6, tip: 6, drop: 6, ff: 15, fb: -12 });
  P.ndHeave = nd({ rHx: 10, rHy: -50, lHx: 8, lHy: -48, ca: -40, lean: 0, tip: -4, drop: 2, ff: 14, fb: -12 });
  P.ndShoulder = nd({ rHx: 8, rHy: -37, ca: -118, lean: 3, tip: 0, drop: 1, ff: 13, fb: -11 });

  // ---- Wide Swing: the club let down behind him, dragged along the road throwing sparks as he walks in; he coils
  // round, then the club comes round low and flat through the whole party in one long arc
  const ws = (o) => ogP(Object.assign({ adv: 1 }, o));
  P.wsDrag1 = ogP({ adv: 0.45, go: 1, run: 1, lean: 9, rHx: -10, rHy: -22, ca: 166, lHx: 6, lHy: -22 });
  P.wsDrag2 = ogP({ adv: 0.9, go: 1, run: 1, lean: 9, rHx: -10, rHy: -22, ca: 168, lHx: 6, lHy: -22 });
  P.wsSet = ws({ rHx: -12, rHy: -22, ca: 170, lHx: 2, lHy: -22, lean: 8, drop: 3, ff: 16, fb: -14 });
  // the coil: shoulders wound away from them, the club up and back at hip height, his head still on them
  // (v0.89.1, plan 43: the coil crept back a few pixels in a second) he rocks forward onto his front foot first, the club
  // left dragging; then everything goes back at once, that foot off the floor, the club right round behind him
  P.wsRock = ws({ rHx: -6, rHy: -20, ca: 158, lHx: 8, lHy: -24, lean: 15, tip: 12, drop: 8, ff: 17, fb: -15 });
  P.wsCoil = ws({ rHx: -19, rHy: -36, ca: 198, lHx: -15, lHy: -35, lean: -8, tip: -8, drop: 5, ff: 19, ffy: 5, fb: -16 });
  P.wsCoil2 = ws({ rHx: -21, rHy: -38, ca: 206, lHx: -17, lHy: -37, lean: -10, tip: -9, drop: 7, ff: 19, ffy: 3, fb: -16 });
  // round it comes, flat, about 20 up: in front of him, then out past him, then wrapped round his far shoulder
  P.wsGo = ws({ rHx: 2, rHy: -26, ca: 150, lHx: 0, lHy: -27, lean: 4, tip: 2, drop: 6, ff: 18, fb: -16 });
  P.ws1 = ws({ rHx: 20, rHy: -26, ca: 6, lHx: 18, lHy: -27, lean: 10, tip: 6, drop: 6, ff: 19, fb: -16 });
  P.ws2 = ws({ rHx: 18, rHy: -28, ca: -18, lHx: 16, lHy: -29, lean: 10, tip: 4, drop: 6, ff: 19, fb: -15 });
  P.ws3 = ws({ rHx: 12, rHy: -32, ca: -44, lHx: 10, lHy: -33, lean: 8, tip: 2, drop: 5, ff: 19, fb: -14 });
  // between the blows the club keeps going at the same speed (the blow keys are 0.2 apart; these carry it 4/5 of the way)
  const mix = (A, B, k) => { const o = {}; for (const n in B) o[n] = typeof B[n] === 'number' ? A[n] + (B[n] - A[n]) * k : B[n]; return o; };
  P.ws12 = mix(P.ws1, P.ws2, 0.8); P.ws23 = mix(P.ws2, P.ws3, 0.8);
  P.ws3F = ws({ rHx: 2, rHy: -42, ca: -150, lHx: 0, lHy: -42, lean: 2, tip: -2, drop: 4, ff: 18, fb: -12 });
  P.wsRec = ws({ rHx: 8, rHy: -40, ca: -128, lean: 3, drop: 2, ff: 15, fb: -12 });

  // ---- Batting Practice: he grabs them by the collar, lifts them off their feet, tosses them up, sets his feet like a
  // batter and swats them as they come down
  const bt = (o) => ogP(Object.assign({ adv: 1 }, o));
  P.btReach = bt({ lHx: 26, lHy: -34, lo: 1, lean: 9, tip: 4, ff: 15, fb: -12 });
  P.btLunge = bt({ lHx: 36, lHy: -32, lo: 1, lean: 14, tip: 8, drop: 4, ff: 19, fb: -12 });
  P.btGrab = bt({ lHx: 38, lHy: -30, lo: 0, lean: 15, tip: 8, drop: 5, ff: 19, fb: -12 });
  P.btGrabF = bt({ lHx: 35, lHy: -32, lo: 0, lean: 13, tip: 6, drop: 4, ff: 19, fb: -12 });
  // lifted up off their feet, held out at arm's length, looked at
  P.btLift = bt({ lHx: 24, lHy: -54, lo: 0, lean: 4, tip: -8, drop: 1, ff: 16, fb: -12, grin: 1 });
  P.btLift2 = bt({ lHx: 22, lHy: -58, lo: 0, lean: 2, tip: -10, drop: 0, ff: 16, fb: -12, grin: 1 });
  P.btToss = bt({ lHx: 22, lHy: -66, lo: 1, lean: -2, tip: -16, drop: 0, air: 2, ff: 16, fb: -12 });
  // the batter's stance: the club off his shoulder, back behind his ear, his weight on the back foot
  P.btStance = bt({ rHx: -6, rHy: -46, lHx: -4, lHy: -44, ca: -158, lean: -6, tip: -18, drop: 5, ff: 18, fb: -16 });
  P.btCock = bt({ rHx: -10, rHy: -42, lHx: -8, lHy: -41, ca: -176, lean: -9, tip: -16, drop: 6, ff: 20, ffy: 3, fb: -16 });
  P.btSwat = bt({ rHx: 22, rHy: -30, lHx: 20, lHy: -31, ca: -10, lean: 12, tip: -4, drop: 6, ff: 21, fb: -15 });
  P.btSwatF = bt({ rHx: 6, rHy: -46, lHx: 4, lHy: -46, ca: -140, lean: 4, tip: -10, drop: 4, ff: 20, fb: -13, grin: 1 });
  P.btWatch = bt({ rHx: 10, rHy: -40, ca: -124, lean: 1, tip: -12, drop: 2, ff: 16, fb: -12, grin: 1 });

  // ---- Hammer It In (at home): a big nail from his belt, the club across his body, hammered in with his fist
  P.nlReach = ogP({ lHx: -2, lHy: -16, lean: 6, tip: 10, drop: 2 });
  P.nlPull = ogP({ lHx: 8, lHy: -30, nail: 1, lean: 3, tip: 4, drop: 1 });
  // the club brought down across him, head forward at chest height; the nail set on it
  P.nlSet = ogP({ rHx: 4, rHy: -24, ca: -24, lHx: 22, lHy: -42, nail: 1, lean: 6, tip: 12, drop: 3, ff: 14, fb: -12 });
  P.nlLift = ogP({ rHx: 4, rHy: -24, ca: -24, lHx: 18, lHy: -56, lean: 4, tip: 10, drop: 3, ff: 14, fb: -12 });
  P.nlHit = ogP({ rHx: 4, rHy: -23, ca: -22, lHx: 22, lHy: -42, lean: 7, tip: 14, drop: 4, ff: 14, fb: -12 });
  P.nlLift2 = ogP({ rHx: 4, rHy: -24, ca: -24, lHx: 14, lHy: -62, lean: 2, tip: 8, drop: 2, ff: 14, fb: -12 });
  // the grin: the club held up to look at, nails glinting
  P.nlShow = ogP({ rHx: 12, rHy: -50, ca: -60, lHx: 4, lHy: -24, lean: -2, tip: -8, drop: 0, ff: 13, fb: -11, grin: 1, glint: 2 });
  P.nlShow2 = ogP({ rHx: 12, rHy: -52, ca: -66, lHx: 2, lHy: -22, lean: -3, tip: -10, drop: 0, ff: 13, fb: -11, grin: 1, glint: 4 });

  // down: sat down hard, the club across his knees
  // ---- Boomerang Club: one spin on the spot, the club let fly from the end of it; empty-handed while it flies (he beats
  // his chest), ducks as it comes back over his head, and catches it, skidding back a step
  P.rgCrouch = ogP({ rHx: -6, rHy: -30, ca: 172, lHx: 2, lHy: -26, lean: -4, tip: -4, drop: 6, ff: 16, fb: -14 });
  P.rgSpin1 = ogP({ fl: 0, rHx: 18, rHy: -36, ca: 4, lHx: 6, lHy: -30, lean: 6, tip: 2, drop: 5, ff: 14, fb: -12 });
  P.rgSpin2 = ogP({ rHx: -10, rHy: -38, ca: 186, lHx: -2, lHy: -32, lean: -2, tip: -2, drop: 5, ff: 18, fb: -14 });
  P.rgRelease = ogP({ rHx: 26, rHy: -42, ca: -8, held: 0, lHx: 0, lHy: -28, lean: 11, tip: 4, drop: 6, ff: 21, fb: -12 });
  P.rgWatch = ogP({ rHx: 12, rHy: -28, held: 0, lHx: 4, lHy: -24, lean: 4, tip: -4, drop: 2, ff: 15, fb: -12 });
  P.rgWatch2 = ogP({ rHx: 11, rHy: -27, held: 0, lHx: 3, lHy: -23, lean: 3, tip: -6, drop: 1, ff: 15, fb: -12, grin: 1 });
  P.rgChest1 = ogP({ rHx: 15, rHy: -46, held: 0, lHx: 6, lHy: -52, lean: -3, tip: -10, drop: 0, ff: 14, fb: -12, grin: 1, bel: 1 });
  P.rgChest2 = ogP({ rHx: 7, rHy: -52, held: 0, lHx: 18, lHy: -46, lean: -4, tip: -12, drop: 1, ff: 14, fb: -12, grin: 1 });
  P.rgLook = ogP({ rHx: 12, rHy: -30, held: 0, lHx: 4, lHy: -26, lean: 1, tip: -8, drop: 2, ff: 15, fb: -12 });
  P.rgLook2 = ogP({ rHx: 12, rHy: -34, held: 0, lHx: 5, lHy: -30, lean: -2, tip: -16, drop: 2, ff: 15, fb: -12 });
  P.rgDuck = ogP({ rHx: 16, rHy: -30, held: 0, lHx: 18, lHy: -32, lean: 16, tip: 26, drop: 12, ff: 17, fb: -14 });
  P.rgUp = ogP({ rHx: 8, rHy: -60, held: 0, lHx: 4, lHy: -26, lean: -2, tip: -12, drop: 4, ff: 15, fb: -13 });
  P.rgCatch = ogP({ rHx: 4, rHy: -58, ca: -100, held: 1, lHx: 4, lHy: -26, lean: -7, tip: -10, drop: 5, ff: 14, fb: -14 });
  P.rgSkid = ogP({ sx: -8, rHx: 8, rHy: -42, ca: -116, lHx: 4, lHy: -24, lean: -4, tip: -2, drop: 5, ff: 10, fb: -15, grin: 1 });

  P.down = ogP({ rHx: 18, rHy: -10, ca: 6, lHx: 4, lHy: -8, ff: 18, ffy: 1, fb: 10, drop: 12, lean: -6, tip: 18 });
  return P;
})();

ART.ogre = {
  rest: 'idle', facing: 'left', poses: OG_POSES, mass: 3, stride: 20, stepSfx: 'ogStep', stepShake: 1,
  hitY: 40, hitX: 10, front: 10, tall: 74, face: { x: 21, y: -54, size: 28 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 5, tip: p.tip - 12, drop: p.drop + 2 }),
  // Standing by: the club on his shoulder, breathing slow and deep. Now and then he scratches his belly; once in a
  // while he rolls the club on his shoulder and grunts.
  idle(p, t, id) {
    const b = Math.sin((t + id) * 1.7);
    p.drop += b * 0.7; p.rHy += b * 0.6; p.tip += b * 1.5; p.bel += b * 0.5;
    const T = (t + id * 2.9) % 10.4;
    if (T > 2.2 && T < 4.2) { const k = castBump(T, 2.2, 4.2, 0.4, 0.5); p.lHx += 8 * k; p.lHy -= 4 * k + Math.sin((T - 2.2) * 16) * 1.2 * k; p.tip += 8 * k; }
    else if (T > 6.4 && T < 8) { const k = castBump(T, 6.4, 8, 0.35, 0.45); p.ca -= 16 * k; p.rHy -= 3 * k; p.lean -= 2 * k; p.tip -= 6 * k; }
  },
  // the big nails he has driven in this fight; while he drives one, it shows from the moment it goes in
  state(v, p, t, a) {
    let n = v.u.nails || 0;
    if (a && a.id === 'ogNail' && a.actor === v.u) n = Math.max(0, n - (a.done ? 0 : 1)) + (t >= a.t0 + 1.56 ? 1 : 0);
    p.nails = n;
  },
  // (Batting Practice) the one he grabs is carried in his fist, tossed up, and swatted down out of the air
  carryOf(v, t, a) {
    if (a.id !== 'ogBat' || a.blows.length < 2 || (a.done && a.bi < 2)) return null;
    if (typeof fightEscaped === 'function' && fightEscaped(a)) return null;
    const b0 = a.blows[0], b1 = a.blows[1], rel = b1.L - OG_TOSS, after = b1.L + 0.55;
    if (t < b0.L - 0.02 || t > after) return null;
    const av = View.of(a.actor);
    if (!av) return null;
    const dir = View.dirOf(a.actor);
    const hold = tt => {
      const P = poseAt(actionKeys(a), OG_POSES, 'idle', tt), x0 = lerp(a.actor.x, View.strikeAt(a).x, P.adv || 0);
      const G = ogRig(P), h = { x: x0 + dir * G.handL.x, y: av.y + G.handL.y };
      return { x: h.x - v.u.x, y: h.y + 32 - v.u.y };
    };
    if (t <= rel) { const q = hold(t), k = smooth((t - b0.L + 0.02) / 0.12); return { x: q.x * k, y: Math.min(0, q.y) * k }; }
    // tossed: up out of his hand, over the top, and down to where the club meets them (14 off the floor)
    const q = hold(rel);
    if (t <= b1.L) { const s = (t - rel) / OG_TOSS; return { x: q.x * (1 - s), y: lerp(q.y, -14, s) - OG_TOSS_H * 4 * s * (1 - s) }; }
    // swatted: thrown back off their feet, down onto the floor, and they find their feet where they stood
    const s = (t - b1.L) / (after - b1.L), back = Math.sin(Math.min(1, s * 1.6) * Math.PI / 2) * (1 - smooth(clamp((s - 0.55) / 0.45, 0, 1)));
    return { x: dir * 36 * back, y: -14 * (1 - smooth(Math.min(1, s * 2.2))) };
  },
  hitFx(v, t, dir, k, c) {
    Fx.dust({ x: c.x, y: v.y, dir, n: 3, t0: t });
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 4, speed: 60, t0: t, tones: ['#b4bc84', '#566a44', '#18201a'] });
  },
  draw(p, st, o = {}) {
    castRamps(OGC); const R = OGC.R, S = R.skin, G = ogRig(p);
    prBegin(-110, -140, 120, 16);
    const behind = p.ca < -60 || p.ca > 120;
    const held = (p.held == null ? 1 : p.held) > 0.5;
    if (behind && held) ogClub(G, p);
    ogArm(G.sB, G.elL, G.handL, S, false);
    ogLeg(G.back, S);
    // the hump, the chest and the trapezius into the neck, one mass; the lighter belly; the loincloth and belt
    prPart(); prEll(G.hump, 11, 8, S); prEll(G.C, 15, 12, S); prEll({ x: G.C.x + 8, y: G.C.y - 7 }, 8, 6, S);
    prPart(); prEll(G.belly, 12, 10.5 + (p.bel || 0) * 0.25, R.belly);
    for (const k of [-3, 3]) prDot({ x: G.belly.x + 4 + k * 0.3, y: G.belly.y + k }, R.belly.m);          // (the navel's crease)
    const cl = clamp((p.cloth || 0) + clamp((p.drag || 0) * 0.4, -5, 5), -8, 8);
    prPart(); prPoly([{ x: G.belly.x - 7, y: G.hipY + 2 }, { x: G.belly.x + 11, y: G.hipY + 2 }, { x: G.belly.x + 9 - cl * 0.4, y: G.hipY + 16 }, { x: G.belly.x - 2 - cl * 0.6, y: G.hipY + 15 }], R.cloth, 0.5);
    prPart(); prCap({ x: G.belly.x - 13, y: G.hipY + 1 }, { x: G.belly.x + 13, y: G.hipY + 1 }, 2.6, 2.6, R.leather);
    prDot({ x: G.belly.x + 6, y: G.hipY + 1 }, R.iron.h);          // (the buckle)
    // the nails on his belt (one fewer for each he has hammered in)
    for (let i = 0; i < 2 - clamp(p.nails || 0, 0, 2); i++) { prPart(); prCap({ x: G.belly.x - 8 + i * 3, y: G.hipY - 1 }, { x: G.belly.x - 8 + i * 3, y: G.hipY + 6 }, 0.8, 0.5, R.iron); }
    ogLeg(G.front, S);
    ogHead(G, S, p);
    ogKnot(G, p);
    if (!behind && held) ogClub(G, p);
    ogArm(G.sF, G.el, G.hand, S, !held);
    ogPad(G);
    // the free hand's nail, or the hand open to grab, in front of all (the free arm is behind him otherwise)
    if (p.lo > 0.5 || p.nail > 0.5 || p.lHx > 16) ogArm(G.sB, G.elL, G.handL, S, p.lo > 0.5);
    if (p.nail > 0.5) { const h = G.handL; prPart(); prCap({ x: h.x, y: h.y - 2 }, { x: h.x + 1, y: h.y - 10 }, 1.2, 0.6, R.iron); prPart(); prEll({ x: h.x + 1, y: h.y - 10 }, 2, 1.2, R.iron); }
    sprKeep(st, true, o.tint, '#ffe0c0');
  },
};
const OG_TOSS = 0.66, OG_TOSS_H = 34;
smoothArt(ART.ogre, { lag: { knot: 0.14, cloth: 0.1, bel: 0.08 }, hold: { lean: 0.6, drop: 0.5, tip: 2 } });

// ---------------------------------------------------------------- effects
// (v0.63.0, the user: "add vfx to the moves just to make them a bit more appealing") Pixel effects in the sprite library's
// way (sprite-library/vfx): whole pixels, short hand-picked ramps, see-through only in quarter steps, hashed noise.
// Where they come from is always drawn: the trails follow the drawn club (its pose at the view's own clock), the chips
// fly from where the club meets the floor, the glints sit on the nails.
const ogPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
const ogQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
const OG_STONE = ['#f4ead2', '#b8a888', '#7a6a54', '#3a3028'];
// a point on his club (k along it from the hand, s across) on the stage, at time T of his action, as it is drawn
function ogClubAt(a, T, k, s, raw) {
  const v = View.of(a.actor), dir = View.dirOf(a.actor), td = raw || !View.dispTime ? T : View.dispTime(a, T);
  const G = ogRig(poseAt(actionKeys(a), OG_POSES, 'idle', td)), p = G.at(k, s || 0);
  return { x: v.x + dir * p.x, y: v.y + p.y };
}
// The club's trail: a crescent smear between its middle and its head, laid down over the last `w` seconds of the drawn
// swing; white at the leading edge, then light, deep and a see-through dark rim; ragged on the inside. Its own tones.
FX_KINDS.ogSmear = (q, e, u, dt, t) => {
  const a = e.act, T = e.t0 + dt;
  if (!a || !View.of(a.actor)) return;
  // (v0.89.1, plan 43: one heavy sweep of dusty air, hard on the outside and torn within; it was a fan of faint bands)
  const k1 = e.k1 || OG_CLUB + 6, k0 = e.k0 || OG_CLUB * 0.45, hit = e.hit || e.t0 + 0.12, now = Math.min(View.dispTime ? View.dispTime(a, T) : T, hit + 0.05), out = clamp((T - hit - 0.05) / Math.max(0.05, e.t0 + e.life - hit - 0.05), 0, 1), from = lerp(Math.max(e.t0, now - e.w), now, out * 0.8), O = [], I = [];
  for (let j = 0; j <= 50; j++) { const tj = lerp(from, now, j / 50); O.push(ogClubAt(a, tj, k1, 0, true)); I.push(ogClubAt(a, tj, k0, 0, true)); }
  if (O.some(P => Math.hypot(O[0].x - P.x, O[0].y - P.y) > 8)) efBlade(q, O, I, e.tones || ['#4a3220', '#8e6a42', '#d2ac78', '#fff0d2'], e.seed, { out });
};
// A glint run along the raised nails: one star hopping from the grip end to the head, each nail lit as it passes
FX_KINDS.ogGlint = (q, e, u, dt, t) => {
  const a = e.act;
  if (!a || !View.of(a.actor)) return;
  const nails = OG_NAILS.slice().sort((p, r) => p[0] - r[0]), n = nails.length, f = u * (n + 1), i = Math.floor(f);
  for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i); j++) {
    const [k, s] = nails[j], p = ogClubAt(a, e.t0 + dt, k, s), hot = j === i, r = hot ? (f - i < 0.5 ? 3 : 2) : 1;
    ogPx(q, p.x, p.y, '#ffffff');
    if (hot || j === i - 1) for (let d = 1; d <= r; d++) for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ogPx(q, p.x + ux * d, p.y + uy * d, d < r ? '#fff6d0' : '#ffd27a');
  }
};
// Stone chips thrown up where the club meets the floor: 1-2 px squares on arcs, cooling through three tones, settling
FX_KINDS.ogChips = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), sp = (e.speed || 70) * (0.5 + 0.7 * h(1)), ang = (0.15 + 0.7 * h(2)) * Math.PI, life = e.life * (0.55 + 0.45 * h(3));
    if (dt > life) continue;
    const s = dt, x = e.x + Math.cos(ang) * sp * s * (h(4) < 0.5 ? -1 : 1), y = Math.min(e.y + 2 * h(5), e.y - Math.sin(ang) * sp * s + 260 * s * s);
    const c = dt < life * 0.3 ? OG_STONE[0] : dt < life * 0.65 ? OG_STONE[1] : OG_STONE[2], big = h(6) < 0.35;
    ogPx(q, x, y, c); if (big) { ogPx(q, x + 1, y, c); ogPx(q, x, y + 1, OG_STONE[3]); }
  }
};
// A crack in the floor where the club comes down: a groove with a lit lip that grows out from the blow, with forks;
// it glows with the blow's light for a moment, then cools in steps and closes from its tips. hole: a crater under it.
FX_KINDS.ogCrack = (q, e, u, dt) => {
  const grow = 0.1, k = smooth(clamp(dt / grow, 0, 1)), shut = clamp((u - 0.6) / 0.4, 0, 1), lit = dt < 0.12 ? 2 : dt < 0.3 ? 1 : 0;
  const line = (x0, y0, x1, y1, t) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let j = 0; j <= n; j++) {
      const x = lerp(x0, x1, j / n), y = lerp(y0, y1, j / n);
      ogPx(q, x, y - 1, lit === 2 && t < 0.5 ? '#ffffff' : lit ? '#f4ead2' : '#9a8a70');
      ogPx(q, x, y, lit === 2 && t < 0.3 ? '#ffe6b0' : '#140e0a');
      if (t < 0.45 && (e.r || 14) > 14) ogPx(q, x + 1, y, '#1e1612');
    }
  };
  const n = e.n || 5, R = e.r || 14, ry = e.ry || 0.3;
  for (let b = 0; b < n; b++) {
    const h = j => hash2(b, j, e.seed), len = R * (0.6 + 0.5 * h(2)) * (1 - shut), reach = len * k;
    let x = e.x, y = e.y, a = (b / n) * Math.PI * 2 + (h(1) - 0.5) * 0.8;
    for (let sI = 0; sI < 4; sI++) {
      const L = len / 4, tt = sI / 4;
      if (tt * len >= reach) break;
      a += (hash2(b, sI, e.seed + 3) - 0.5) * 0.9;
      const l = Math.min(L, reach - tt * len), nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l * ry;
      line(x, y, nx, ny, tt);
      if (sI > 0 && hash2(b, sI, e.seed + 5) < 0.45) { const fa = a + (hash2(b, sI, e.seed + 6) < 0.5 ? -0.8 : 0.8); line(nx, ny, nx + Math.cos(fa) * L * 0.5, ny + Math.sin(fa) * L * 0.5 * ry, tt + 0.3); }
      x = nx; y = ny;
    }
  }
  if (e.hole && k >= 1) {
    const r = e.hole * (1 - shut * 0.6);
    for (let yy = -Math.ceil(r * ry) - 1; yy <= Math.ceil(r * ry) + 1; yy++) for (let xx = -Math.ceil(r) - 1; xx <= Math.ceil(r) + 1; xx++) {
      const d = Math.hypot(xx / r, yy / (r * ry)), jag = 0.82 + 0.25 * hash2(Math.round(Math.atan2(yy, xx) * 5), 1, e.seed);
      if (d > jag + 0.14) continue;
      ogPx(q, e.x + xx, e.y + yy, d > jag ? (yy < 0 ? '#9a8a70' : '#2a231c') : d > jag - 0.22 ? '#1a1410' : '#070504');
    }
  }
};
// A shockwave along the floor: a flat arc of air and grit thrown out from the blow on both sides, its front bright
FX_KINDS.ogShock = (q, e, u) => {
  const r = lerp(e.r0 || 6, e.r1, easeOut(u)), ry = e.ry || 0.26, al = u < 0.4 ? 1 : u < 0.7 ? 0.75 : u < 0.88 ? 0.5 : 0.25;
  ogQ(q, al);
  for (let i = 0; i < 64; i++) {
    const a = Math.PI + (i / 63) * Math.PI;          // the near half of the ellipse, on the floor in front
    if (hash2(i, Math.floor(u * 6), e.seed) < u * 0.9) continue;          // (breaking into arcs as it goes)
    const x = e.x + Math.cos(a) * r, y = e.y - Math.sin(a) * r * ry;
    ogPx(q, x, y, '#fff6e2'); ogPx(q, x, y + 1, '#b8a888');
    if (e.thick) ogPx(q, x, y - 1, '#7a6a54');
  }
  ogQ(q, 1);
};
// Wind off the follow-through: a few long thin curls of air thrown out the way the club went, thinning as they go
FX_KINDS.ogGust = (q, e, u) => {
  ogQ(q, u < 0.35 ? 0.75 : u < 0.7 ? 0.5 : 0.25);
  for (let i = 0; i < (e.n || 4); i++) {
    const h = j => hash2(i, j, e.seed), y0 = e.y - h(1) * (e.h || 30), len = 10 + 14 * h(2), x0 = e.x + e.dir * (u * (40 + 30 * h(3)) + h(4) * 8);
    for (let s = 0; s < len * (1 - u * 0.6); s++) {
      const x = x0 + e.dir * s, y = y0 - Math.sin(s / len * Math.PI) * (2 + 3 * h(5)) + (h(6) - 0.5) * s * 0.15;
      ogPx(q, x, y, s > len * 0.7 ? '#fff6e2' : '#c8c0b0');
    }
  }
  ogQ(q, 1);
};
// Speed lines streaming off the one he swatted, behind them as they fly
FX_KINDS.ogStreak = (q, e, u) => {
  const v = e.u && View.of(e.u);
  if (!v) return;
  ogQ(q, u < 0.5 ? 0.75 : 0.5);
  for (let i = 0; i < 5; i++) {
    const h = j => hash2(i, j, e.seed), y = v.y + (v.lift || 0) - 6 - h(1) * 26, x = v.x - e.dir * (6 + h(2) * 6), len = (14 + 16 * h(3)) * (1 - u);
    for (let s = 0; s < len; s++) ogPx(q, x - e.dir * s, y, s < 3 ? '#ffffff' : s < len * 0.6 ? '#ffe6c0' : '#c8905a');
  }
  ogQ(q, 1);
};
// The power-up: heat rising off him, wavering lines of hot air (no flame), and a hot glint on the new nail
FX_KINDS.ogHeat = (q, e, u, dt) => {
  const v = e.u && View.of(e.u);
  if (!v) return;
  ogQ(q, u < 0.2 ? u * 4 * 0.75 : u < 0.7 ? 0.75 : u < 0.85 ? 0.5 : 0.25);
  for (let i = 0; i < 7; i++) {
    const h = j => hash2(i, j, e.seed), x0 = v.x + (h(1) - 0.5) * 44, rise = ((dt * (22 + 10 * h(2)) + h(3) * 50) % 50), y0 = v.y - 10 - rise, len = 6 + 6 * h(4);
    for (let s = 0; s < len; s++) ogPx(q, x0 + Math.sin((dt * 9 + s * 0.6 + i) ) * 1.4, y0 - s, s < 2 || s > len - 2 ? '#e05a1a' : '#ffb070');
  }
  ogQ(q, 1);
};
FX_KINDS.ogHotNail = (q, e, u, dt) => {
  const a = e.act, v = a && View.of(a.actor);
  if (!v) return;
  const [k, s] = OG_BIG[clamp((a.actor.nails || 1) - 1, 0, OG_BIG.length - 1)], p = ogClubAt(a, e.t0 + dt, k, s), on = Math.floor(dt * 12) % 2 === 0;
  const r = u < 0.3 ? 3 : u < 0.7 ? 2 : 1, tones = on ? ['#ffffff', '#ffe0a0', '#ff9040'] : ['#fff0c0', '#ffb040', '#e05a1a'];
  ogPx(q, p.x, p.y, tones[0]);
  for (let d = 1; d <= r; d++) for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ogPx(q, p.x + ux * d, p.y + uy * d, d < r ? tones[1] : tones[2]);
};

// ---- Boomerang Club: the club's flight, laid down by ogRangPlan (js/foes/ogre-moves.js) as the move starts, on the
// fight clock. Drawn by that clock too (View.dispTime gives an ownClock move the plain clock), so it never holds or skips.
function ogRangPath(a) { return a._rang; }
function ogRangAt(R, T) {
  const P = R.pts;
  if (T <= P[0].t) return { x: P[0].x, y: P[0].y };
  for (let i = 0; i < P.length - 1; i++) {
    const A = P[i], B = P[i + 1];
    if (T > B.t) continue;
    const h = B.t - A.t, u = (T - A.t) / h, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return { x: h00 * A.x + h10 * h * A.mx + h01 * B.x + h11 * h * B.mx, y: h00 * A.y + h10 * h * A.my + h01 * B.y + h11 * h * B.my };
  }
  const L = P[P.length - 1];
  return { x: L.x, y: L.y };
}
// The club in the air: whirling end over end (three turns a second), drawn whole in its own pixels with the head's
// path as a spinning smear behind it, its nails sparkling, and a thin whoosh line along the way it has come
FX_KINDS.ogRang = (q, e, u, dt, t) => {
  const a = e.act;
  if (!a || !View.of(a.actor)) return;
  const R = ogRangPath(a), td = View.dispTime ? View.dispTime(a, t) : t;
  if (td < R.rel || td >= R.tc) return;
  const c = ogRangAt(R, td), spin = -R.dir * Math.PI * 2 * 3, th = (td - R.rel) * spin;
  // the whoosh along the path, and the circle its head cuts as it whirls (v0.89.1, plan 43: solid tapered strokes; they were
  // a line of single dots)
  const way = []; for (let j = 12; j >= 0; j--) way.push(ogRangAt(R, Math.max(R.rel, td - j * 0.016)));
  efStreak(q, way, k => 4.2 * k * k, ['#7a5c3c', '#d8b88c', '#fff4dc']);
  for (const [back, r0, w] of [[0, 17, 3], [Math.PI, 20, 1.6]]) { const arc = []; for (let j = 0; j <= 14; j++) { const f = 1 - j / 14, ang = th + back - Math.sign(spin) * f * 2.3; arc.push({ x: c.x + Math.cos(ang) * (r0 - f * 2), y: c.y + Math.sin(ang) * (r0 - f * 2) }); } efStreak(q, arc, k => w * k, ['#9a7444', '#f0d2a0', '#ffffff']); }
  ogQ(q, 1);
  // the club: grip at -22, the head's bulb round +16; each pixel by its place along it and across it
  const ux = Math.cos(th), uy = Math.sin(th), rOf = s => s < -13 ? 1.6 : s < 9 ? lerp(2, 4.2, (s + 13) / 22) : s < 23.5 ? 6.6 * Math.sqrt(Math.max(0, 1 - ((s - 16) / 7.6) ** 2)) : -1;
  const oak = ['#24180e', '#4a3220', '#74522e', '#9a7444'];
  for (let yy = -25; yy <= 25; yy++) for (let xx = -25; xx <= 25; xx++) {
    const s = xx * ux + yy * uy, n = -xx * uy + yy * ux;
    if (s < -23 || s > 24) continue;
    const r = rOf(s);
    if (r < 0 || Math.abs(n) > r + 1) continue;
    const col = Math.abs(n) > r ? oak[0] : s < -13 ? (n < 0 ? '#865c38' : '#5e3c24') : n < -r * 0.45 ? oak[3] : n > r * 0.45 ? oak[1] : oak[2];
    ogPx(q, c.x + xx, c.y + yy, col);
  }
  // the nails round the head, catching the light as it turns
  [[4, 1], [9, -1], [13, 1], [16, -1], [19, 1], [21, -1]].forEach(([s, sd], i) => {
    const r = rOf(s) + 1, x = c.x + ux * s - uy * r * sd, y = c.y + uy * s + ux * r * sd, on = hash2(i, Math.floor(td * 20), 7) < 0.3;
    ogPx(q, x, y, on ? '#ffffff' : '#8a8a96');
    if (on) { ogPx(q, x + 1, y, '#fff6d0'); ogPx(q, x - 1, y, '#fff6d0'); ogPx(q, x, y + 1, '#ffd27a'); ogPx(q, x, y - 1, '#ffd27a'); }
  });
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) his effects renewed
// Up to the Sable bar in his own stuff: oak, road stone and nail iron. A burst of his own for each heavy blow (a ragged
// star of stone light with oak splinters and nail-glints thrown out of it, never the shared gold star, which means a
// clean hit), road dust that billows up and hangs after his blows, the field dimming while the club is up, and grit
// dragged in along the floor to his feet as he sets for the last of the Nail Driver.
const OG_HIT = ['#ffffff', '#fff6e2', '#e8c89a', '#b8a888', '#7a6a54', '#3a3028'];          // Fx.burst in road stone
const OG_OAK = ['#e8c89a', '#9a7444', '#4a3220'];
FX_FLOOR.add('ogDim'); FX_FLOOR.add('ogRangShadow');
Object.assign(FX_KINDS, {
  // his burst: a ragged star of light (white core, bone, tan, a dark oak rim), its points uneven; oak splinters and nail
  // glints flung out of it. iron: the nail's own (white, steel, hot), small. chips: fewer splinters (a lesser blow).
  ogBurst(q, e, u, dt) {
    const tones = e.iron ? ['#ffffff', '#fff0c0', '#c8c8d0', '#6a6a76'] : ['#ffffff', '#f4ead2', '#e8c89a', '#4a3220'];
    const grow = easeOut(clamp(dt / 0.06, 0, 1)), R = e.r * grow * (1 - 0.35 * u), N = 11, hole = u > 0.35 ? (u - 0.35) / 0.65 : 0;
    const spike = an => { const i = Math.floor((an / TAU + 1) * N) % N, f = ((an / TAU + 1) * N) % 1, h = j => 0.45 + 0.55 * hash2(j % N, 1, e.seed); return lerp(h(i), h(i + 1), f < 0.5 ? 0 : (f - 0.5) * 2) * (0.55 + 0.45 * Math.abs(Math.cos(f * Math.PI))); };
    const ri = Math.ceil(R) + 1;
    for (let y = -ri; y <= ri; y++) for (let x = -ri; x <= ri; x++) {
      const d = Math.hypot(x, y) / Math.max(1, R), s = spike(Math.atan2(y, x) + Math.PI);
      if (d > s || d < hole * s) continue;
      const k = d / s;
      ogQ(q, 1 - Math.max(0, u - 0.5) * 1.6);
      ogPx(q, e.x + x, e.y + y, k < 0.3 && u < 0.4 ? tones[0] : k < 0.55 ? tones[1] : k < 0.85 ? tones[2] : tones[3]);
    }
    // splinters and glints
    const n = e.iron ? 6 : e.chips ? 5 : 12;
    for (let i = 0; i < n; i++) {
      const h = j => hash2(i, j, e.seed + 9), an = h(1) * TAU, sp = e.r * (3 + 4 * h(2)), T = dt;
      const x = e.x + Math.cos(an) * sp * T, y = e.y + Math.sin(an) * sp * T + 120 * T * T, c = e.iron || h(3) < 0.3 ? '#ffffff' : OG_OAK[i % 3];
      ogQ(q, 1 - u);
      ogPx(q, x, y, c); ogPx(q, x - Math.cos(an) * 1.5, y - Math.sin(an) * 1.5, e.iron ? '#ffd27a' : OG_OAK[Math.min(2, i % 3 + 1)]);
    }
    ogQ(q, 1);
  },
  // road dust billowing up off a blow: one curling body, lit along its tops, worn through into wisps as it hangs
  ogPlume(q, e, u, dt) { efSmoke(q, e, e.x, e.y, e.w * 1.1, e.h * 1.6, u, dt, ['#dccbaa', '#b59f80', '#8a745c', '#62503f'], e.seed, { n: 7 }); },
  // the field dims behind him while the club is up (k: how dark at the peak, in and out at the ends of its life)
  ogDim(q, e, u, dt) {
    const k = (e.k || 0.3) * smooth(clamp(dt / 0.25, 0, 1)) * (1 - smooth(clamp((u - 0.75) / 0.25, 0, 1)));
    if (k <= 0.01) return;
    q.save(); q.globalAlpha = k; q.fillStyle = '#0a0806'; q.fillRect(-40, -40, AW + 80, AH + 80); q.restore();
  },
  // grit dragged in along the floor to his feet as he sets himself (the gathering)
  ogDraw(q, e, u, dt) {
    for (let i = 0; i < 26; i++) {
      const h = j => hash2(i, j, e.seed), ph = (u * 1.6 + h(1)) % 1, side = h(2) < 0.5 ? -1 : 1, r = (1 - easeIn(ph)) * (40 + 30 * h(3));
      const x = e.x + side * r, y = e.y + (h(4) - 0.5) * 10 * (1 - ph) - (ph > 0.8 ? (ph - 0.8) * 20 : 0);
      ogQ(q, ph < 0.2 ? 0.5 : 1); ogPx(q, x, y, ph > 0.75 ? OG_STONE[0] : OG_STONE[1 + (i % 2)]);
      if (ph > 0.5) ogPx(q, x + side, y, OG_STONE[2]);
    }
    ogQ(q, 1);
  },
  // the club's shadow on the floor under it as it flies (so its height reads)
  ogRangShadow(q, e, u, dt, t) {
    const a = e.act;
    if (!a || !View.of(a.actor)) return;
    const R = ogRangPath(a), td = View.dispTime ? View.dispTime(a, t) : t;
    if (td < R.rel || td >= R.tc) return;
    const c = ogRangAt(R, td), fy = Math.max(a.actor.y, c.y + 10), hgt = fy - c.y, w = Math.max(4, 12 - hgt * 0.06);
    ogQ(q, hgt > 80 ? 0.25 : 0.5); q.fillStyle = '#140e0a';
    for (let j = -2; j <= 2; j++) { const ww = Math.round(w * Math.sqrt(1 - (j / 2.5) ** 2)); q.fillRect(Math.round(c.x - ww), Math.round(fy + j), ww * 2 + 1, 1); }
    ogQ(q, 1);
  },
});
// laid over his effects below: the dimming, the gathering, the dust left hanging, the club's shadow
ART.ogre.actFx43 = function (V, a, t, due, dir) {
  const av = V.of(a.actor), id = a.id, light = o => { if (V.lights) V.lights.push(o); };
  if (!av) return;
  const tv = V.of(a.target);
  if (id === 'ogDrive') {
    const b3 = a.blows[2];
    if (due('n43dim', a.t0 + 1.25)) Fx.kind('ogDim', { t0: a.t0 + 1.25, life: (b3 ? b3.L : a.t0 + 3.8) - a.t0 - 1.25 + 0.5, k: 0.22 });
    if (b3 && due('n43draw', b3.L - 0.62)) { Fx.kind('ogDraw', { x: av.x + dir * 20, y: a.actor.y, t0: b3.L - 0.62, life: 0.62, seed: 7 }); light({ follow: av, r: 60, col: [255, 220, 170], a: 0.16, t0: b3.L - 0.5, life: 0.5 }); }
    a.blows.forEach((b, i) => { if (!(a.done && i >= a.bi) && tv && due('n43pl' + i, b.L)) Fx.kind('ogPlume', { x: lerp(tv.x, av.x, 0.3), y: tv.y + 1, w: 15 + 5 * i, h: 10 + 4 * i, t0: b.L + 0.03, life: 0.9 + 0.4 * i, seed: 20 + i }); });
  }
  if (id === 'ogSweep') {
    const b0 = a.blows[0];
    if (b0 && due('n43dim', a.t0 + 1.3)) Fx.kind('ogDim', { t0: a.t0 + 1.3, life: b0.L - a.t0 - 1.3 + 0.9, k: 0.18 });
    a.blows.forEach((b, i) => { const g = V.of(b.tgt || a.target); if (g && !(a.done && i >= a.bi) && due('n43pl' + i, b.L)) Fx.kind('ogPlume', { x: g.x - dir * 4, y: g.y + 1, w: 18, h: 12, t0: b.L + 0.02, life: 0.8, seed: 30 + i }); });
  }
  if (id === 'ogBat') {
    const b1 = a.blows[1];
    if (b1 && due('n43dim', b1.L - 0.4)) Fx.kind('ogDim', { t0: b1.L - 0.4, life: 0.75, k: 0.26 });
    if (b1 && tv && !(typeof fightEscaped === 'function' && fightEscaped(a)) && due('n43pl', b1.L + 0.36)) Fx.kind('ogPlume', { x: tv.x, y: tv.y + 1, w: 24, h: 18, t0: b1.L + 0.36, life: 1.1, seed: 40 });
  }
  if (id === 'ogRang') { const R = ogRangPath(a); if (R && due('n43sh', R.rel)) Fx.kind('ogRangShadow', { act: a, t0: R.rel, life: R.tc - R.rel + 0.1 }); }
  if (id === 'ogNail' && due('n43dim', a.t0 + 1.2)) Fx.kind('ogDim', { t0: a.t0 + 1.2, life: 1.6, k: 0.2 });
};
ART.ogre.actFx = function (V, a, t, due, dir) {
  ART.ogre.actFx43(V, a, t, due, dir);
  const av = V.of(a.actor);
  if (!av) return;
  const live = i => !(a.done && i >= a.bi), id = a.id, light = o => { if (V.lights) V.lights.push(o); };
  // Nail Driver: the nails glint as the club goes up, a light running along them
  if (id === 'ogDrive' && due('glint', a.t0 + 1.5)) { Sfx.play('ogGlint', a.t0 + 1.62 - t); Fx.kind('ogGlint', { act: a, t0: a.t0 + 1.5, life: 0.5 }); }
  // Wide Swing: the club dragged along the road behind him, sparks off its nails as it scrapes
  if (id === 'ogSweep') for (const [k, T] of [['d1', 0.35], ['d2', 0.55], ['d3', 0.75], ['d4', 0.95], ['d5', 1.15]]) if (due(k, a.t0 + T)) {
    const p = ogClubAt(a, a.t0 + T, OG_CLUB - 2);
    if (k !== 'd2' && k !== 'd4') Sfx.play('ogScrape', a.t0 + T - t);
    Fx.sparks({ x: p.x, y: a.actor.y - 1, dx: dir, dy: -0.7, n: 5, speed: 90, life: 0.3, t0: a.t0 + T, tones: ['#ffffff', '#ffd27a', '#e8823c'] });
    light({ x: p.x, y: a.actor.y - 2, r: 16, col: [255, 180, 110], a: 0.18, t0: a.t0 + T, life: 0.12 });
    if (k === 'd1' || k === 'd3' || k === 'd5') Fx.dust({ x: p.x, y: a.actor.y, dir, n: 2, t0: a.t0 + T });
  }
  // Boomerang Club: let fly at the end of the spin (by the drawn clock, so it leaves the hand as the hand opens), the
  // whirr panned along its way and rising; caught with a slap, a grunt, dust off his skidding feet
  if (id === 'ogRang') {
    const R = ogRangPath(a), td = V.dispTime ? V.dispTime(a, t) : t, once = k => { if (a.fired.has(k)) return false; a.fired.add(k); return true; };
    if (td >= R.rel && once('rel')) {
      Fx.kind('ogRang', { act: a, t0: t, life: R.tc - R.rel + 1.2 });
      Sfx.play('ogSwoosh', 0);
      Fx.dust({ x: av.x - dir * 6, y: a.actor.y, dir: -dir, n: 4, t0: t });
      for (let T = R.rel; T < R.tc - 0.06; T += 0.12) { const c = ogRangAt(R, T); Sfx.play('ogWhirr', T - R.rel, { pan: clamp((c.x - 320) / 300, -1, 1), k: (T - R.rel) / (R.tc - R.rel) }); }
    }
    if (td >= R.tc && once('catch')) {
      const c = ogRangAt(R, R.tc);
      Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.6, n: 7, speed: 90, t0: t, tones: ['#ffffff', '#ffe6c0', '#c8905a'] });
      Fx.kind('ogBurst', { x: c.x, y: c.y, r: 10, t0: t, life: 0.26, seed: 95, chips: 1 });          // (v0.89.1, plan 43)
      Fx.kind('ogPlume', { x: av.x + dir * 4, y: a.actor.y, w: 26, h: 16, t0: t + 0.04, life: 1.1, seed: 96 });
      for (const k of [-6, 10]) Fx.dust({ x: av.x + dir * k, y: a.actor.y, dir: -dir, n: 4, t0: t + 0.04 });
      Fx.ring({ x: av.x, y: a.actor.y + 1, r0: 6, r1: 26, ry: 0.3, t0: t + 0.04, life: 0.3, tones: ['#f4ead2', '#b8a888', '#4a3e32'] });
      V.shake = { t0: t, amp: 4, dir: -dir, len: 0.2 };
      Sfx.play('ogCatch', 0);
    }
  }
  // Batting Practice: the toss
  if (id === 'ogBat' && a.blows[1] && live(1) && due('toss', a.blows[1].L - OG_TOSS)) Sfx.play('ogToss', a.blows[1].L - OG_TOSS - t);
  // Hammer It In: three knocks of his fist on the nail, sparks off it; then the new nail hot, and heat off him
  if (id === 'ogNail') {
    for (const [k, T] of [['h1', 1.56], ['h2', 1.86], ['h3', 2.3]]) if (due(k, a.t0 + T)) {
      const G = ogRig(poseAt(actionKeys(a), OG_POSES, 'idle', a.t0 + T)), x = av.x + dir * G.handL.x, y = av.y + G.handL.y + 2, big = k === 'h3';
      Sfx.play(big ? 'ogNailBig' : 'ogNail', a.t0 + T - t);
      Fx.sparks({ x, y, dx: dir * 0.3, dy: -1, n: big ? 12 : 6, speed: big ? 120 : 90, t0: a.t0 + T, tones: ['#ffffff', '#ffe0a0', '#e8823c'] });
      Fx.kind('ogBurst', { x, y, r: big ? 12 : 6, t0: a.t0 + T, life: big ? 0.3 : 0.18, seed: 100 + T * 10, iron: 1 });          // (v0.89.1, plan 43: was the gold star)
      light({ x, y, r: big ? 30 : 18, col: [255, 200, 140], a: big ? 0.35 : 0.2, t0: a.t0 + T, life: big ? 0.2 : 0.1 });
      if (big) { Fx.kind('ogHotNail', { act: a, t0: a.t0 + T, life: 1.2 }); V.shake = { t0: a.t0 + T, amp: 2, len: 0.16 }; }
    }
    if (due('heat', a.t0 + 2.5)) {
      Fx.kind('ogHeat', { u: a.actor, t0: a.t0 + 2.5, life: 1.3, seed: 31 });
      Fx.ring({ x: av.x, y: a.actor.y + 1, r0: 8, r1: 34, ry: 0.3, t0: a.t0 + 2.5, life: 0.45, tones: ['#ffe0a0', '#ff9040', '#a03010'] });
      light({ follow: av, r: 46, col: [255, 140, 70], a: 0.28, t0: a.t0 + 2.5, life: 1.1 });
    }
  }
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L;
    if (!tv) return;
    if (b.def.drive) {
      // each blow's trail down onto them, then an impact that grows over the three: dust ring, chips, a shockwave on the
      // floor, the floor split under them, the shake; the third a flash and a crater
      const n = b.def.drive, big = n === 3, W = [0, 0.55, 0.75, 1][n];
      if (due('dsm' + i, L - 0.1)) Fx.kind('ogSmear', { act: a, t0: L - 0.12, hit: L, w: 0.16, life: 0.32, seed: 40 + n });
      if (due('drive' + i, L)) {
        const hG = ogRig(poseAt(actionKeys(a), OG_POSES, 'idle', L + 0.2)), hx = av.x + dir * hG.at(OG_CLUB).x, fx = Math.round(lerp(tv.x, hx, 0.6)), fy = tv.y + 1;          // (where the head meets the floor, just short of them)
        Fx.kind('ogCrack', { x: fx, y: fy, n: [0, 3, 5, 8][n], r: [0, 10, 16, 28][n], hole: big ? 7 : 0, t0: L, life: big ? 1.8 : 1.1, seed: 11 + n });
        Fx.kind('ogShock', { x: fx, y: fy, r1: [0, 30, 44, 76][n], thick: n > 1, t0: L, life: 0.3 + 0.12 * n, seed: 50 + n });
        Fx.ring({ x: fx, y: fy, r0: 4, r1: [0, 20, 30, 48][n], ry: 0.3, t0: L, life: 0.3, tones: ['#f4ead2', '#b8a888', '#4a3e32'] });
        Fx.kind('ogChips', { x: fx, y: fy - 1, n: [0, 6, 10, 18][n], speed: 60 + 30 * n, t0: L, life: 0.5 + 0.1 * n, seed: 60 + n });
        for (const dd of [-1, 1]) Fx.dust({ x: fx + dd * (8 + 4 * n), y: tv.y, dir: dd, n: 2 + 2 * n, t0: L });
        V.shake = { t0: L, amp: 2 + 3 * n * W, dir: 0, down: true, len: 0.16 + 0.08 * n };
        light({ x: fx, y: fy - 10, r: 20 + 10 * n, col: [255, 236, 200], a: 0.12 + 0.08 * n, t0: L, life: 0.1 + 0.04 * n });
        if (big) {
          if (typeof HeroFx !== 'undefined') HeroFx.flashes.push({ t0: L, life: 0.06, col: '#fff4e0', a: 0.3 });
          Fx.kind('ogBurst', { x: fx, y: fy - 12, r: 26, t0: L, life: 0.5, seed: 13 });          // (v0.89.1, plan 43: his own, not the borrowed flare)
          Fx.wave({ x0: fx, x1: fx - dir * 46, y: fy, t0: L, dur: 0.3 });
        }
        Sfx.play(big ? 'ogSlamBig' : 'ogSlam', L - t);
      }
    }
    if (b.def.sweep) {
      // one long crescent trail behind the club all the way round; each of them hit as it passes; wind off the end
      if (i === 0 && due('ssm' + i, L - 0.2)) { Fx.kind('ogSmear', { act: a, t0: L - 0.2, hit: a.blows[a.blows.length - 1].L, w: 0.24, life: 0.2 + 0.2 * a.blows.length + 0.2, k0: OG_CLUB * 0.4, k1: OG_CLUB + 8, seed: 70 }); Sfx.play('ogSwoosh', L - 0.12 - t); }
      if (due('sweep' + i, L)) {
        const c = { x: tv.x, y: tv.y - 20 };
        Fx.burst({ x: c.x, y: c.y, r: 11, t0: L, tones: OG_HIT });          // (v0.89.1, plan 43: was the gold star, which means a clean hit)
        Fx.kind('ogBurst', { x: c.x, y: c.y, r: 12, t0: L, life: 0.3, seed: 71 + i, chips: 1 });
        Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: 6, speed: 110, t0: L, tones: ['#ffffff', '#ffe6c0', '#c8905a'] });
        Fx.dust({ x: tv.x, y: tv.y, dir, n: 3, t0: L });
        V.shake = { t0: L, amp: 3, dir, len: 0.14 };
      }
      if (i === a.blows.length - 1 && due('gust' + i, L + 0.08)) Fx.kind('ogGust', { x: tv.x, y: tv.y - 6, h: 34, dir, n: 5, t0: L + 0.08, life: 0.5, seed: 80 });
    }
    if (b.def.rang && due('rg' + i, L)) {
      // the club whirling through them: a burst of sparks off the nails and a thunk, the way it's going
      const R = ogRangPath(a), c = ogRangAt(R, L), p0 = ogRangAt(R, L - 0.03), p1 = ogRangAt(R, L + 0.03), mx = Math.sign(p1.x - p0.x) || -dir;
      Fx.sparks({ x: c.x, y: c.y, dx: mx, dy: -0.3, n: 9, speed: 130, t0: L, tones: ['#ffffff', '#ffe6c0', '#c8905a'] });
      Fx.burst({ x: c.x, y: c.y, r: 11, t0: L, tones: OG_HIT });          // (v0.89.1, plan 43: was the gold star)
      Fx.kind('ogBurst', { x: c.x, y: c.y, r: 13, t0: L, life: 0.3, seed: 81 + i, chips: 1 });
      V.shake = { t0: L, amp: 2, dir: mx, len: 0.12 };
      Sfx.play('ogThunk', L - t, { pan: clamp((c.x - 320) / 300, -1, 1) });
    }
    if (b.def.grab && due('grab' + i, L)) Sfx.play('ogGrab', L - t);
    if (b.def.swat) {
      const esc = typeof fightEscaped === 'function' && fightEscaped(a);
      if (due('bsm' + i, L - 0.14)) Fx.kind('ogSmear', { act: a, t0: L - 0.14, hit: L, w: 0.2, life: 0.4, seed: 90 });
      if (due('swat' + i, L)) {
        if (!esc) {
          const c = { x: tv.x, y: tv.y - 28 };
          Fx.kind('ogBurst', { x: c.x, y: c.y, r: 24, t0: L, life: 0.45, seed: 93 });          // (v0.89.1, plan 43: his own burst, not the star and flare)
          Fx.ring({ x: c.x, y: c.y, r0: 4, r1: 26, ry: 0.9, t0: L, life: 0.28, tones: ['#ffffff', '#ffe6c0', '#c8905a'] });
          Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.2, n: 14, speed: 160, t0: L, tones: ['#ffffff', '#ffe0c0', '#9a7444'] });
          Fx.kind('ogStreak', { u: tv.u, dir, t0: L + 0.02, life: 0.4, seed: 91 });
          if (typeof HeroFx !== 'undefined') HeroFx.flashes.push({ t0: L, life: 0.05, col: '#fff4e0', a: 0.2 });
          V.shake = { t0: L, amp: 7, dir, len: 0.3 };
          Sfx.play('ogSwat', L - t);
        } else Sfx.play('ogWhiff', L - 0.08 - t);
      }
      if (!esc && due('thud' + i, L + 0.36)) { Fx.dust({ x: tv.x, y: tv.y, dir, n: 6, t0: L + 0.36 }); Fx.kind('ogChips', { x: tv.x, y: tv.y, n: 6, speed: 50, t0: L + 0.36, life: 0.45, seed: 92 }); Sfx.play('ogThud', L + 0.36 - t); }
    }
  });
};

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // bare feet the size of doors on stone
  ogStep(S, t) { S.thump(t, { f0: 90, f1: 40, dur: 0.14, gain: 0.2 }); S.burst(t, { dur: 0.05, f: 500, q: 1, gain: 0.05 }); },
  ogGlint(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 2600, f1: 3200, gain: 0.03, attack: 0.01 }); S.tone(t + 0.08, 0.3, { type: 'sine', f0: 3400, f1: 3900, gain: 0.02, attack: 0.01 }); },
  // the club coming down on them: wood and iron into the floor
  ogSlam(S, t) { S.thump(t, { f0: 110, f1: 40, dur: 0.3, gain: 0.34 }); S.burst(t, { dur: 0.08, f: 700, q: 1.2, gain: 0.16 }); S.debris(t + 0.03, 4, 0.3, 700, 2000, 0.03); },
  ogSlamBig(S, t) { S.thump(t, { f0: 90, f1: 28, dur: 0.5, gain: 0.42 }); S.burst(t, { dur: 0.3, f: 900, f1: 160, type: 'lowpass', gain: 0.26 }); S.debris(t + 0.04, 8, 0.5, 700, 2400, 0.035); },
  // the nails scraping along the road
  ogScrape(S, t) { S.scrape(t, { dur: 0.22, f0: 2200, f1: 1400, q: 3, gain: 0.05, flutter: 50, peak: 0.4 }); },
  ogSwoosh(S, t) { S.swish(t, { dur: 0.5, f0: 120, fp: 360, f1: 180, q: 0.8, gain: 0.12, peak: 0.5 }); },
  ogGrab(S, t) { S.thump(t, { f0: 180, f1: 100, dur: 0.06, gain: 0.12 }); S.burst(t, { dur: 0.04, f: 1200, q: 2, gain: 0.06 }); },
  ogToss(S, t) { S.swish(t, { dur: 0.3, f0: 200, fp: 600, f1: 400, q: 0.9, gain: 0.07, peak: 0.6 }); },
  ogSwat(S, t) { S.thump(t, { f0: 160, f1: 60, dur: 0.22, gain: 0.34 }); S.burst(t, { dur: 0.06, f: 1600, q: 1.5, gain: 0.18 }); S.tone(t, 0.12, { type: 'triangle', f0: 420, f1: 180, gain: 0.05, attack: 0.005 }); },
  ogWhiff(S, t) { S.swish(t, { dur: 0.32, f0: 160, fp: 520, f1: 240, q: 0.8, gain: 0.1, peak: 0.5 }); },
  // the club whirling through the air: a rising whirr, each piece panned where the club is
  ogWhirr(S, t, o = {}) { const k = o.k || 0; S.noise(t, 0.16, { filter: 'bandpass', f0: 380 + 260 * k, f1: 520 + 300 * k, q: 2.2, gain: 0.05, attack: 0.04, pan: o.pan || 0 }); S.tone(t, 0.14, { type: 'triangle', f0: 70 + 40 * k, f1: 90 + 40 * k, gain: 0.03, attack: 0.03, pan: o.pan || 0 }); },
  ogThunk(S, t, o = {}) { S.thump(t, { f0: 150, f1: 70, dur: 0.12, gain: 0.26, pan: o.pan || 0 }); S.burst(t, { dur: 0.04, f: 1500, q: 1.6, gain: 0.12, pan: o.pan || 0 }); },
  // the club smacked back into his palm, and his grunt
  ogCatch(S, t) { S.burst(t, { dur: 0.05, f: 900, q: 0.9, gain: 0.22 }); S.thump(t, { f0: 130, f1: 60, dur: 0.16, gain: 0.26 }); S.tone(t + 0.04, 0.22, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.04, attack: 0.02 }); },
  ogThud(S, t) { S.thump(t, { f0: 120, f1: 50, dur: 0.18, gain: 0.18 }); },
  // his fist on the nail's head
  ogNail(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 4, gain: 0.12 }); S.thump(t, { f0: 200, f1: 110, dur: 0.06, gain: 0.1 }); },
  ogNailBig(S, t) { S.burst(t, { dur: 0.04, f: 2900, q: 4, gain: 0.16 }); S.thump(t, { f0: 160, f1: 80, dur: 0.12, gain: 0.16 }); S.tone(t + 0.02, 0.4, { type: 'sine', f0: 1800, f1: 1750, gain: 0.03, attack: 0.005 }); },
});
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.ogre = { slant: 0, line: '#10140c', drop: '#34442e', fill: ['#ffffff', '#f4f0d8', '#b4bc84', '#566a44', '#18201a'] };

// ---------------------------------------------------------------- (plan 30) how he comes on, and how he falls
// He comes on dragging the club: he walks in from off the right with it trailing behind him on the road, nails down,
// sparks and grit kicking off them on every step, stops, and heaves it up onto his shoulder with a grunt that shakes
// the floor a little. He falls in two drops: to his knees, the club head thumping down; a breath, swaying; then face
// first, the club falling out of his hand and rolling once on the road, nails winking as it turns, and rocking still.
Object.assign(OG_POSES, {
  lfDrag: ogP({ go: 1, run: 1, lean: 9, rHx: -10, rHy: -22, ca: 166, lHx: 6, lHy: -22 }),
  lfDragStop: ogP({ lean: 7, rHx: -10, rHy: -22, ca: 168, lHx: 6, lHy: -22, drop: 3, ff: 14, fb: -12 }),
  lfHeave: ogP({ rHx: 10, rHy: -50, lHx: 8, lHy: -48, ca: -40, lean: 0, tip: -4, drop: 2, ff: 14, fb: -12 }),
  lfHeave2: ogP({ rHx: 6, rHy: -52, ca: -100, lHx: 5, lHy: -30, lean: -2, tip: -8, drop: 1, ff: 13, fb: -11, grin: 1 }),
  lfShrug: ogP({ rHx: 8, rHy: -34, ca: -118, lean: 6, tip: 4, drop: 3, ff: 12, fb: -10 }),
  lfReel: ogP({ rHx: 14, rHy: -30, ca: 30, lHx: 2, lHy: -40, lean: -6, tip: -14, drop: 3, ff: 10, fb: -13 }),
  lfKnees: ogP({ rHx: 20, rHy: -20, ca: 4, lHx: 6, lHy: -14, lean: 6, tip: 16, drop: 13, ff: 4, ffy: 2, fb: -18, fby: 2 }),
  lfSway: ogP({ rHx: 21, rHy: -19, ca: 6, lHx: 4, lHy: -12, lean: 9, tip: 26, drop: 14, ff: 4, ffy: 2, fb: -18, fby: 2 }),
  lfFace: ogP({ rHx: 24, rHy: -22, ca: 0, lHx: 20, lHy: -24, lo: 1, lean: 8, tip: 20, drop: 1, ff: 3, ffy: 2, fb: -4, fby: 4 }),
});
const ogDragFx = (V, v, t, snd) => {
  const G = ogRig(v.p || OG_POSES.lfDrag), c = G.at(OG_CLUB - 2), x = v.x - c.x, y = v.u.y - 1;
  if (snd) Sfx.play('ogScrape');
  Fx.sparks({ x, y, dx: -1, dy: -0.7, n: 5, speed: 90, life: 0.3, t0: t, tones: ['#ffffff', '#ffd27a', '#e8823c'] });
  if (V.lights) V.lights.push({ x, y: y - 1, r: 16, col: [255, 180, 110], a: 0.18, t0: t, life: 0.12 });
  Fx.dust({ x, y: v.u.y, dir: -1, n: 2, t0: t });
};
ARRIVE.ogre = {
  len: 1.85,
  keys: [[0, 'lfDrag', 0], [0.92, 'lfDrag', 0], [1.04, 'lfDragStop', 0.12], [1.3, 'lfHeave', 0.26, 'in'], [1.46, 'lfHeave2', 0.16], [1.64, 'lfShrug', 0.18, 'in'], [1.85, 'idle', 0.21]],
  at(v, s, p) { p.go *= 1 - LIFE.k(s, 0.9, 0.12); return { dx: s < 0.96 ? lerp(LIFE.edge(v, 80), 6, LIFE.k(s, 0, 0.96)) : 6 * (1 - LIFE.eo(s, 0.96, 0.14)) }; },
  cues: [[0.2, (V, v, t) => ogDragFx(V, v, t, 1)], [0.42, (V, v, t) => ogDragFx(V, v, t, 0)], [0.62, (V, v, t) => ogDragFx(V, v, t, 1)],
    [0.82, (V, v, t) => ogDragFx(V, v, t, 0)], [1.0, (V, v, t) => ogDragFx(V, v, t, 1)],
    [1.3, () => Sfx.play('ogSwoosh')], [1.64, (V, v, t) => { Sfx.play('ogThud'); LIFE.shake(V, t, 1.5, 0.18); }]],
};
FALL.ogre = {
  len: 1.8, lie: 0.6,
  keys: [[0, 'lfReel', 0], [0.22, 'lfReel', 0.22], [0.44, 'lfKnees', 0.22, 'in'], [0.56, 'lfKnees', 0], [0.86, 'lfSway', 0.3], [1.04, 'lfFace', 0.18, 'in']],
  at(v, s, p) {
    // face first: the whole of him tipping over his knees
    const k = LIFE.ei(s, 0.88, 0.26);
    p.roll = 72 * k - 4 * LIFE.bump(s, 1.14, 0.12); p.piv = 6;
    p.ca -= p.roll * 1.35;          // (the club stays lying along the road while he tips over onto it)
    // the club, let go as he lands, rolls once along the road and rocks still: its nails turning past the light
    if (s > 1.1) { const r = LIFE.eo(s, 1.1, 0.5); p.ca += 22 * r - 4 * Math.sin((s - 1.1) * 12) * Math.max(0, 1 - (s - 1.1) / 0.6); p.glint = 1 + Math.floor(r * 6) * (r < 1 ? 1 : 0); }
    return { dx: Math.round(-10 * k), dy: Math.round(-6 * k) };
  },
  cues: [[0.44, (V, v, t) => { Sfx.play('ogThud'); Fx.dust({ x: v.u.x - 4, y: v.u.y, dir: -1, n: 4, t0: t }); Fx.dust({ x: v.u.x + 14, y: v.u.y, dir: 1, n: 4, t0: t }); LIFE.shake(V, t, 2.5, 0.2); }],
    [1.14, (V, v, t) => { Sfx.play('ogSlam'); Fx.dust({ x: v.u.x - 40, y: v.u.y, dir: 1, n: 6, t0: t }); Fx.dust({ x: v.u.x - 40, y: v.u.y, dir: -1, n: 6, t0: t }); LIFE.shake(V, t, 4, 0.3); }],
    [1.3, () => Sfx.play('ogNail')], [1.5, () => Sfx.play('ogNail')]],
};
