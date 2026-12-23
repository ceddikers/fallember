'use strict';
// THE GLEANER, drawn (plan 25; look C, "the Lamp", picked 2026-12-10; its moves in js/foes/gleaner-moves.js). One of
// the ash people, a child's size: the Herders' clay mask far too big for it, a coat too long whose tails drag, a
// carrying frame on its back that holds a shallow basket of gathered embers over its head like a lamp, and iron tongs
// as long as it is tall, trailed behind it on the ground. Dark body, one accent: the lamp's glow.
// Drawn the Herder's way: a pixel-letter head, the rest in code, mirrored to face the party (fl 1: x+ is toward them).
//
// Pose channels (over cast.js's):
//   ra rb rt  the tongs: their angle from the near hand (0 at the party, -90 up), how far the butt sticks out behind
//             the hand, how far the jaws are past it        gap  the jaws open (0 shut .. 1.6 wide)
//   em        an ember held in the jaws (over 0.5)           hot  the jaws' tips heated in the lamp (0 .. 1)
//   fa        the carrying frame tipped forward over its head (degrees: a bow)
//   sw        the lamp swinging on its ropes (degrees; lagged)   tilt  the lamp's basket tipped (degrees)
//   full      how heaped the lamp is (0 .. 1)                kick  the basket knocked up off its ropes (0 .. 1)
//   sx        the whole body moved along (art px; the scurry back out of Scatter)
//   go gait   scurrying steps                                tail  the coat's tails dragged behind
//   flem      (the idle) a stray ember on the ground in front of it    blow  (the idle) blowing on the held one

const GLE_R = {
  coat: ['#0b0c0b', '#191b19', '#2a2d29', '#43473f'],
  coatF: ['#070807', '#121412', '#1e211d', '#30342e'],
  wood: ['#0e0a08', '#22170f', '#3a2818', '#56402a'],
  iron: ['#0c0c10', '#1e1e26', '#363642', '#5e5e6c'],
  hotIron: ['#4a1004', '#b83208', '#f47a1c', '#ffd070'],
  clay: ['#4a3428', '#8a6248', '#c09674', '#e6c8a4'],
  ember: ['#4a1004', '#b83208', '#f47a1c', '#ffd070'],
  wicker: ['#160e08', '#2e1e10', '#4c341c', '#6e5030'],
  rag: ['#1e1b17', '#3a352d', '#5c5446', '#7e7462'],
  rope: ['#2a2018', '#5a4630', '#8a7050', '#b09670'],
};
const GLE = { hip: 13, sh: 9, headUp: 26, thigh: 6.8, shin: 6.8, ramps: GLE_R,
  pal: { c: '#08070a', C: '#1a171d', m: '#4a3428', M: '#8a6248', N: '#c09674', W: '#e6c8a4', x: '#6a4a36', e: '#050304', i: '#f47a1c' } };
// the hood, and the Herders' mask made far too big for the face under it
GLE.head = [
  '................',
  '.....cccc.......',
  '....cCCCCcc.....',
  '...cCCCCCCCc....',
  '...cCCCmMMMMm...',
  '..cCCCmMNNNNWm..',
  '..cCCmNNNNNNWNm.',
  '..cCCmNNNxNNNWM.',
  '..cCCmNNNNxNNNM.',
  '..cCCceeeeeeieM.',
  '..cCCmNNNNNxNNM.',
  '..cCCmMNNNNNxNm.',
  '...cCmMNNNNNNMm.',
  '...cCcmMMNNMMm..',
  '....ccCmmmmmm...',
  '................',
];
const GLE_ARM = 6.5;
const gleRot = (o, a, x, y) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return { x: o.x + x * c - y * s, y: o.y + x * s + y * c }; };

// ---------------------------------------------------------------- the body for a pose
function gleRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // scurrying: short quick steps, the feet lifted high
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 2 + 5 * s, go); q.fb = lerp(p.fb, -2 - 5 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 2.5; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 2.5;
    q.drop = p.drop + go * (1 - Math.abs(c));
  }
  const G = castRig(GLE, q), sx = Math.round(q.sx || 0);
  G.p = q;
  if (sx) { for (const k of ['sR', 'sL', 'hand', 'handL']) G[k] = { x: G[k].x + sx, y: G[k].y }; for (const L of [G.front, G.back]) for (const k of ['H', 'K', 'F']) L[k] = { x: L[k].x + sx, y: L[k].y }; G.headX += sx; }
  G.ux = G.lean + sx;
  G.elR = bwElbow(G.sR, G.hand, GLE_ARM, GLE_ARM); G.elL = bwElbow(G.sL, G.handL, GLE_ARM, GLE_ARM);
  G.tg = castAt(G.hand, q.ra);
  G.jaw = G.tg(q.rt);
  // the carrying frame: its foot at the small of the back, up behind the head and bent forward over it; tipped
  // forward with the body (and further with fa, a bow)
  const fa = (q.lean - 4) * 2 + (q.fa || 0), B = { x: G.ux - 9, y: G.hipY + 2 };
  G.B = B; G.K = gleRot(B, fa, -2, -35); G.E = gleRot(B, fa, 11, -41);
  // the lamp hangs from the frame's end on its ropes, swinging
  const sw = (q.sw || 0) * D2R, kick = q.kick || 0;
  G.c = { x: G.E.x + Math.sin(-sw) * 7, y: G.E.y + Math.cos(sw) * 7 - kick * 5 };
  return G;
}
function gleFree(x, y, c, over) {
  const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy);
  if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return;
  const i = Y * PR.SW + X;
  if (PR.col[i] && !over) return;
  PR.col[i] = c; PR.id[i] = SMEAR;
}
// the tongs: two long iron reins, a hinge ring, the jaws (open by gap; their tips red hot by hot); an ember in them
function gleTongs(G, p, R, t) {
  const at = G.tg, len = p.rt, back = p.rb, gap = clamp(p.gap || 0, 0, 1.8), hot = clamp(p.hot || 0, 0, 1);
  prPart(); prNoRim(); prCap(at(-back, -0.7), at(len - 6, -0.6), 0.6, 0.6, R.iron);
  prPart(); prNoRim(); prCap(at(-back, 0.7), at(len - 6, 0.6), 0.6, 0.6, R.iron);
  prPart(); prEll(at(len - 6), 1.3, 1.3, R.iron);
  const J = hot > 0.45 ? R.hotIron : R.iron;
  prPart(); prCap(at(len - 6, -0.6), at(len, -1.0 - gap), 0.7, 0.6, J);
  prPart(); prCap(at(len - 6, 0.6), at(len, 1.0 + gap), 0.7, 0.6, J);
  prDot(at(len - 6), R.iron.h);
  if (hot > 0.15) { prDot(at(len, -1 - gap), hot > 0.7 ? R.ember.h : R.ember.l); prDot(at(len, 1 + gap), hot > 0.7 ? R.ember.h : R.ember.l); }
  if ((p.em || 0) > 0.5) {
    const c = at(len + 0.5), b = p.blow || 0;
    prPart(); prNoRim(); prEll(c, 1.6 + b * 0.4, 1.5 + b * 0.4, R.ember, 0.4);
    prDot(c, R.ember.h); if (b > 0.3 || hash2(Math.floor(t * 6), 1, 3) < 0.5) prDot({ x: c.x - 1, y: c.y - 1 }, R.ember.h);
  }
}
// the lamp: ropes off the frame's end, a heap of embers in a shallow wicker basket (tipped by tilt), sparks lifting
function gleLamp(G, p, R, t) {
  const c = G.c, a = p.tilt || 0, f = clamp(p.full == null ? 1 : p.full, 0, 1), r = (x, y) => gleRot(c, a, x, y);
  for (const dx of [-5, 5]) { prPart(); prNoRim(); prCap(G.E, r(dx, -2), 0.4, 0.4, R.rope); }
  if (f > 0.05) {
    prPart(); prNoRim();
    const pts = [], n = 6;
    for (let i = 0; i <= n; i++) { const k = i / n; pts.push(r(lerp(-6, 6, k), -2 - Math.sin(k * Math.PI) * 5 * f - hash2(i, 1, 8) * 1.5 * f)); }
    pts.push(r(6, -1), r(-6, -1));
    prPoly(pts, R.ember, 0.9);
    for (let i = 0; i < 10 * f; i++) prDot(r(-5 + hash2(i, 3, 8) * 10, -2 - hash2(i, 4, 8) * 4 * f), hash2(i, 5, 8 + Math.floor(t * 4)) < 0.4 ? R.ember.h : R.ember.d);
    if (Math.abs(a) < 50) for (let i = 0; i < 4; i++) gleFree(c.x - 5 + hash2(i, 6, 8) * 10 + Math.sin(t * 3 + i) * 1.5, c.y - 3 - 5 * f - ((t * 9 + hash2(i, 7, 8) * 9) % 9), i % 2 ? R.ember.l : R.ember.h);
  }
  prPart(); prPoly([r(-7, -2), r(7, -2), r(5, 2), r(-5, 2)], R.wicker, 0.7);
  stWeaveGle(PR.cur, R, 4);
  prPart(); prCap(r(-7, -2), r(7, -2), 0.9, 0.9, R.wicker);
}
function stWeaveGle(id, R, seed) {
  for (let Y = 0; Y < PR.h; Y++) for (let X = 0; X < PR.w; X++) {
    const i = Y * PR.SW + X; if (PR.id[i] !== id) continue;
    const yy = Y + PR.oy, xx = X + PR.ox;
    const stake = ((xx % 4) + 4) % 4 === 0, row = Math.floor(yy / 2), over = ((Math.floor(xx / 4) + row) % 2 + 2) % 2;
    if (stake) PR.col[i] = over ? R.wicker.d : R.wicker.m;
    else if (((yy % 2) + 2) % 2 === 0) PR.col[i] = over ? R.wicker.l : R.wicker.m;
    else PR.col[i] = over ? R.wicker.m : R.wicker.d;
    if (hash2(xx, yy, seed) < 0.06) PR.col[i] = R.wicker.h;
  }
}

// ---------------------------------------------------------------- the poses
const GLE_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 3, fb: -3, lean: 4, tip: 6, rHx: -7, rHy: -11, lHx: 6, lHy: -15,
  ra: 168, rb: 4, rt: 36, gap: 0.3, em: 0, hot: 0, fa: 0, sw: 0, tilt: 0, full: 1, kick: 0, sx: 0, go: 0, gait: 0, run: 0, flem: 0, blow: 0, tail: 6 });
function gleP(o) {
  const p = Object.assign({}, GLE_BASE, o);
  if (!('sw' in o)) p.sw = clamp(-(p.lean - 4) * 2.5 - (p.fa || 0) * 0.3 + (p.go ? -6 : 0), -30, 30);
  if (!('tail' in o)) p.tail = clamp(6 - (p.lean - 4) * 0.4 + (p.go ? 3 : 0), 0, 12);
  return p;
}
const GLE_POSES = (function () {
  const P = {};
  // at rest: bent under the frame, the tongs trailed behind on the ground, the far hand on the frame's strap
  P.idle = gleP({});
  P.home = P.idle;
  P.walk1 = gleP({ adv: 0.45, go: 1, run: 1 });
  P.back1 = gleP({ adv: 0.25, go: 1, run: 1, lean: 3 });

  // ---- Pick and Throw: the tongs up into the lamp (jaws open), shut on an ember (the click), cocked back over its
  // head, and whipped forward over the top: the ember flies off the jaws, low and flat
  const up = { rHx: 5.6, rHy: -13, ra: -95, rt: 33, rb: 4, tip: -4, lHx: 4, lHy: -24 };
  P.pkSet = gleP({ rHx: 3, rHy: -14, ra: -62, rt: 30, rb: 8, lean: 5, tip: 2, lHx: 4, lHy: -22 });
  P.pkUp = gleP(Object.assign({}, up, { gap: 1.4 }));
  P.pkPluck = gleP(Object.assign({}, up, { gap: 0, em: 1, drop: 1 }));
  P.pkCock = gleP({ lean: 2, rHx: 3, rHy: -15, ra: -118, rt: 33, rb: 4, em: 1, gap: 0, tip: -6, ff: 4, fb: -4, lHx: 2, lHy: -22 });
  P.pkThrow = gleP({ lean: 8, rHx: 8, rHy: -16, ra: -18, rt: 33, rb: 4, em: 0, gap: 1, ff: 6, fb: -5, tip: 8, lHx: 2, lHy: -16 });
  P.pkThrowF = gleP({ lean: 9, rHx: 8, rHy: -14, ra: -2, rt: 33, rb: 4, gap: 1, ff: 6, fb: -5, tip: 8, lHx: 1, lHy: -15 });

  // ---- Spill: the feet braced wide, then a deep bow: the frame tips the lamp out over its head and it pours
  P.spBrace = gleP({ ff: 8, fb: -8, drop: 3, lean: 5, tip: 4, rHx: -3, rHy: -12, ra: 172, lHx: 2, lHy: -24 });
  P.spBow = gleP({ ff: 8, fb: -8, drop: 4, lean: 11, tip: 18, fa: 18, rHx: 4, rHy: -12, ra: 172, lHx: 6, lHy: -12 });
  P.spTip = gleP({ ff: 8, fb: -8, drop: 5, lean: 13, tip: 26, fa: 34, tilt: 40, sw: 12, rHx: 5, rHy: -12, ra: 172, lHx: 7, lHy: -12 });
  P.spPour = gleP({ ff: 8, fb: -8, drop: 5, lean: 13, tip: 28, fa: 42, tilt: 105, sw: 18, full: 0.15, rHx: 5, rHy: -12, ra: 172, lHx: 7, lHy: -12 });
  P.spRight = gleP({ ff: 5, fb: -5, drop: 1, lean: 3, tip: 2, full: 0.15, rHx: -6, rHy: -11 });

  // ---- Snatch the Stray: the mask on the hero's sword, held; the tongs come up over its back and level; a low run
  // in; the jaws shut on the blade and it wrenches, both feet braced; it lets go and tumbles back onto its seat
  P.snLook = gleP({ lean: 5, tip: 14, drop: 1 });
  P.snLook2 = gleP({ lean: 7, tip: 14, drop: 2, rHx: 2, rHy: -15, ra: -80, rt: 30, rb: 8 });
  P.snRun1 = gleP({ adv: 0.5, go: 1, run: 1, lean: 9, drop: 2, tip: 12, rHx: 6, rHy: -15, ra: -28, rt: 32, sw: -14, tail: 10 });
  P.snRun2 = gleP({ adv: 1, go: 1, run: 1, lean: 9, drop: 2, tip: 12, rHx: 6, rHy: -15, ra: -24, rt: 32, sw: -14, tail: 10 });
  P.snCrouch = gleP({ adv: 1, lean: 9, drop: 4, tip: 12, ff: 9, fb: -9, rHx: 6, rHy: -16, ra: -22, rt: 32, gap: 0.8, sw: 10 });
  P.snReach = gleP({ adv: 1, lean: 10, drop: 3, tip: 12, ff: 10, fb: -9, rHx: 9, rHy: -16, ra: -12, rt: 33, gap: 1.6, lHx: 9, lHy: -16 });
  P.snClamp = gleP({ adv: 1, lean: 10, drop: 3, tip: 12, ff: 10, fb: -9, rHx: 9, rHy: -16, ra: -12, rt: 33, gap: 0, lHx: 9, lHy: -16 });
  P.snWrench = gleP({ adv: 1, lean: 2, drop: 4, tip: 4, ff: 12, fb: -10, rHx: 7, rHy: -14, ra: -10, rt: 33, gap: 0, lHx: 7, lHy: -15, sw: 16 });
  P.snWrench2 = gleP({ adv: 1, lean: 0, drop: 5, tip: -6, ff: 12, fb: -10, rHx: 6, rHy: -14, ra: -13, rt: 33, gap: 0, lHx: 6, lHy: -15, sw: 22 });
  P.snLetGo = gleP({ adv: 1, lean: -6, drop: 2, tip: -10, ff: 10, fb: -10, rHx: 2, rHy: -18, ra: -40, rt: 33, gap: 1.6, ffy: 2, sw: 26 });
  P.snRoll1 = gleP({ adv: 0.75, lean: -4, drop: 8, tip: -4, ff: 8, fb: -6, ffy: 3, rHx: 0, rHy: -16, ra: -62, rt: 30, sw: 20 });
  P.snRoll2 = gleP({ adv: 0.55, lean: -2, drop: 10, tip: 0, ff: 9, fb: 5, rHx: 0, rHy: -14, ra: -66, rt: 30, sw: 8 });
  P.snSit = gleP({ adv: 0.5, lean: 0, drop: 10, tip: 6, ff: 10, fb: 6, rHx: 1, rHy: -14, ra: -70, rt: 30, sw: -4 });
  P.snUp = gleP({ adv: 0.5, lean: 5, drop: 2, tip: 10, rHx: -5, rHy: -12, ra: 168 });

  // ---- Hand Off (to an Ashwalker): the tongs into the lamp for its brightest ember, held up to look at, cocked over
  // its head and lobbed high
  P.hdTurn = gleP({ lean: 3, tip: 2, rHx: 2, rHy: -15, ra: -80, rt: 30, rb: 8 });
  P.hdUp = gleP(Object.assign({}, up, { gap: 1.4 }));
  P.hdPluck = gleP(Object.assign({}, up, { gap: 0, em: 1, drop: 1 }));
  P.hdHold = gleP({ lean: 3, tip: -8, rHx: 4, rHy: -19, ra: -68, rt: 33, em: 1, gap: 0, lHx: 7, lHy: -20 });
  P.hdCock = gleP({ lean: 0, tip: -6, rHx: 0, rHy: -17, ra: -122, rt: 33, em: 1, gap: 0, ff: 4, fb: -5, lHx: 4, lHy: -20 });
  P.hdToss = gleP({ lean: 7, tip: -2, rHx: 6, rHy: -17, ra: -45, rt: 33, em: 0, gap: 1.4, ff: 6, fb: -5, lHx: 4, lHy: -16 });
  P.hdTossF = gleP({ lean: 8, tip: -2, rHx: 7, rHy: -15, ra: -30, rt: 33, gap: 1.4, ff: 6, fb: -5, lHx: 4, lHy: -15 });
  P.hdWatch = gleP({ lean: 5, tip: -4, rHx: 4, rHy: -15, ra: -40, rt: 33, gap: 0.6 });

  // ---- Hand Off (alone): the tongs held up in the lamp until their tips glow; a run in; it turns its back, then
  // swings round and jabs with the hot tips
  P.jbUp = gleP(Object.assign({}, up, { gap: 0.6 }));
  P.jbHeat = gleP(Object.assign({}, up, { gap: 0.6, hot: 0.6, tip: -6 }));
  P.jbHeat2 = gleP(Object.assign({}, up, { gap: 0.6, hot: 1, tip: -2, drop: 1 }));
  P.jbDown = gleP({ lean: 6, tip: 8, rHx: 4, rHy: -14, ra: -20, rt: 30, hot: 1, gap: 0.6 });
  P.jbRun = gleP({ adv: 0.6, go: 1, run: 1, lean: 8, tip: 10, rHx: 4, rHy: -14, ra: -15, rt: 30, hot: 1, gap: 0.6, tail: 10 });
  // (2026-12-10, the user: it turned its back while sliding in) it faces the party the whole way: it pulls the hot tongs
  // back over its shoulder, leaning away, then whips them forward
  P.jbTurn = gleP({ adv: 1, lean: -3, drop: 3, tip: -4, ff: 6, fb: -7, rHx: -9, rHy: -15, ra: -150, rt: 28, hot: 1, gap: 0.6, sw: 10 });
  P.jbWind = gleP({ adv: 1, lean: -6, drop: 4, tip: -8, ff: 6, fb: -8, rHx: -11, rHy: -17, ra: -165, rt: 28, hot: 1, gap: 0.6, sw: 14 });
  P.jbJab = gleP({ adv: 1, fl: 1, lean: 10, drop: 3, tip: 8, ff: 10, fb: -9, rHx: 9, rHy: -15, ra: -8, rt: 28, hot: 1, gap: 0.6, sw: -16 });
  P.jbJabF = gleP({ adv: 1, lean: 9, drop: 3, tip: 8, ff: 10, fb: -9, rHx: 8, rHy: -14, ra: -4, rt: 28, hot: 0.7, gap: 0.6, sw: -8 });

  // ---- Scatter: the tongs cocked under the lamp, choked up short; a swat up into the basket's bottom that knocks it
  // off its ropes; then it scurries back out from under the shower and hides, peeking
  P.scCrouch = gleP({ drop: 4, lean: 3, tip: -8, rHx: 4, rHy: -11, ra: -100, rt: 18, rb: 8, gap: 0 });
  P.scCock = gleP({ drop: 6, lean: 2, tip: -10, rHx: 3, rHy: -9, ra: -95, rt: 18, rb: 8, ff: 6, fb: -6, gap: 0 });
  P.scSwat = gleP({ drop: 0, lean: 4, tip: -12, rHx: 5, rHy: -16, ra: -93, rt: 26, rb: 6, kick: 1, tilt: -22, sw: -6, air: 2, ff: 4, fb: -3, gap: 0 });
  P.scSwatF = gleP({ drop: 0, lean: 3, tip: -12, rHx: 5, rHy: -16, ra: -93, rt: 24, rb: 6, kick: 0.3, tilt: 12, full: 0.55, ff: 4, fb: -3, gap: 0 });
  P.scRun1 = gleP({ sx: -6, lean: -2, tip: -6, ra: 150, rHx: -5, rHy: -12, ff: 0, fb: -7, ffy: 2, full: 0.55, sw: 14 });
  P.scRun2 = gleP({ sx: -12, lean: -3, tip: -4, ra: 160, rHx: -5, rHy: -12, ff: -1, fb: -4, fby: 2, full: 0.55, sw: 10 });
  P.scHide = gleP({ sx: -14, drop: 4, lean: -1, tip: 10, ra: 168, rHx: -5, rHy: -11, lHx: 4, lHy: -30, full: 0.55, sw: 4 });
  P.scPeek = gleP({ sx: -14, drop: 2, lean: 3, tip: 2, ra: 168, full: 0.55 });
  P.scBack = gleP({ sx: -6, lean: 5, ff: 6, fb: -2, ffy: 1, full: 0.8 });

  // ---- its arrival and its fall
  P.arRun = gleP({ go: 1, run: 1, lean: 8, tip: 4, tail: 10 });
  P.arDuck = gleP({ drop: 4, lean: 1, tip: 14, lHx: 4, lHy: -28 });
  P.fallTrip = gleP({ lean: 12, tip: 20, ff: 2, fb: -8, ffy: 3, fa: 26, tilt: 60, sw: 20, rHx: 4, rHy: -8, ra: 30, rt: 36, gap: 1.2 });
  P.fallSit = gleP({ lean: 1, drop: 10, tip: 12, ff: 10, fb: 6, fa: 6, tilt: 20, full: 0, rHx: 2, rHy: -10, ra: 12, rt: 36 });
  P.fallBow = gleP({ lean: 3, drop: 10, tip: 22, ff: 10, fb: 6, fa: 8, tilt: 10, full: 0, rHx: 3, rHy: -9, ra: 8, rt: 36 });
  return P;
})();

ART.gleaner = {
  rest: 'idle', facing: 'left', poses: GLE_POSES, mass: 0.55, stride: 9, stepSfx: 'glStep', noSwing: true, hitY: 22, hitX: 4, front: 4, tall: 58, face: { x: 5, y: -30 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  // hit: a squeak; the oversized mask slips back, the lamp swings, the jaws spring open
  hurt: (h, p) => ({ lean: p.lean - 5, tip: p.tip - 14, drop: p.drop + 1, sw: p.sw + 16, gap: 1.4 }),
  // Standing by, tongs trailed. Now and then it gleans: the tongs come up over its back and down on a stray ember on
  // the ground in front of it; it holds the ember up to its mask and blows on it till it glows; then it lifts it up
  // into the lamp over its head and lets it drop in. Its mask stays turned to the hero's sword.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const T = (t + id * 2.7) % 12;
    p.flem = T < 0.6 ? 0 : T < 4.0 ? clamp((T - 0.6) / 1.2, 0.2, 1) : 0;
    if (T > 3 && T < 7.8) {
      const K = [
        [3.0, [-7, -11, 168, 36, 0.3, 0, 0, 4, 6, 0]],
        [3.55, [1.6, -12, 378, 32, 1.2, 0, 2, 6, 14, 0]],
        [3.85, [1.6, -12, 378, 32, 0, 1, 2, 6, 14, 0]],
        [4.7, [-6.4, -10, 315, 28, 0, 1, 0, 4, 6, 0]],
        [5.2, [-6.4, -10, 315, 28, 0, 1, 0, 5, 9, 1]],
        [5.8, [-6.4, -10, 315, 28, 0, 1, 0, 4, 6, 0]],
        [6.55, [5.6, -13, 265, 33, 0, 1, 0, 4, -2, 0]],
        [6.85, [5.6, -13, 265, 33, 1.2, 0, 0, 4, -2, 0]],
        [7.8, [-7, -11, 168, 36, 0.3, 0, 0, 4, 6, 0]],
      ];
      const v = castKeys(Math.floor(T * 30) / 30, K);
      [p.rHx, p.rHy, p.ra, p.rt, p.gap, p.em] = v; p.drop += v[6]; p.lean = v[7]; p.tip = v[8]; p.blow = v[9];
      p.sw = clamp(-(p.lean - 4) * 2.5, -30, 30);
      if (T > 3.85) p.flem = 0;
    }
    if (ctx && ctx.aimed) { p.tip += 4; p.lean -= 1; p.lHy -= 6; }
  },
  carryOf(v, t, a) {
    // (Snatch the Stray) the hero's arm pulled a step toward it by the wrench, taken in full
    if (a.id !== 'glSnatch' || !a.blows.length) return null;
    const b = a.blows[0], s = t - b.L;
    if (s < 0 || s > 0.8 || b.grade === 'clean' || b.grade === 'good') return null;
    const k = s < 0.2 ? smooth(s / 0.2) : 1 - smooth((s - 0.45) / 0.35);
    return { x: -View.dirOf(a.actor) * 4 * clamp(k, 0, 1), y: 0 };
  },
  hitFx(v, t, dir, k, c) {
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 4, speed: 70, t0: t, tones: ['#5c5446', '#2a2d29', '#191b19'] });
    // the squeak, and an ember jolted out of the lamp (once in a while, not on every blow of a flurry)
    if (t - (v.glDropT || -9) > 0.9) {
      v.glDropT = t;
      Sfx.play('glSqueak', 0);
      const G = gleRig(v.p || GLE_POSES.idle), s = v.flip ? -1 : 1;
      Fx.kind('glDrop', { x: v.x + s * G.c.x, y: v.y + G.c.y, fy: v.y, vx: -dir * (10 + 10 * hash2(Math.floor(t * 10), 1, 5)), t0: t, life: 1.6, seed: Math.floor(t * 31) });
    }
  },
  glowOf(v, t, out) {
    const p = v.p, G = gleRig(p), s = v.flip ? -1 : 1, f = clamp(p.full == null ? 1 : p.full, 0, 1);
    out.push({ x: v.x + s * G.c.x, y: v.y + G.c.y, r: 30 + 18 * f, col: [255, 130, 50], a: 0.16 + 0.2 * f });
    if ((p.em || 0) > 0.5) out.push({ x: v.x + s * G.jaw.x, y: v.y + G.jaw.y, r: 14 + 10 * (p.blow || 0), col: [255, 150, 70], a: 0.18 + 0.2 * (p.blow || 0) });
    if ((p.hot || 0) > 0.2) out.push({ x: v.x + s * G.jaw.x, y: v.y + G.jaw.y, r: 12, col: [255, 120, 50], a: 0.25 * p.hot });
    if ((p.flem || 0) > 0.3) out.push({ x: v.x + s * (35 + (p.sx || 0)), y: v.y - 1, r: 9, col: [255, 120, 50], a: 0.12 * p.flem });
  },
  draw(p, st, o = {}) {
    const ch = castRamps(GLE), R = GLE.R, G = gleRig(p), q = G.p, ux = G.ux, y = G.hipY, t = st.t || 0, sx = Math.round(q.sx || 0);
    prBegin(-100, -120, 100, 14);
    const pn = ((q.ra % 360) + 540) % 360 - 180, behind = pn > 100 || pn < -150;
    if (behind) gleTongs(G, q, R, t);
    // the stray ember on the ground (the idle's)
    if ((q.flem || 0) > 0.05) { const c = { x: 35 + sx, y: -1 }; prPart(); prNoRim(); prEll(c, 1.4, 1, R.ember, 0.3); if (q.flem > 0.6) prDot(c, R.ember.h); }
    // the carrying frame: two poles up the back, bent forward over the head; a rope across the shoulders
    prPart(); prCap(G.B, G.K, 1.1, 1, R.wood); prPart(); prCap(G.K, G.E, 1, 0.9, R.wood);
    prPart(); prCap({ x: ux - 13, y: y - 10 }, { x: ux - 6, y: y - 12 }, 1, 1, R.rope);
    gleLamp(G, q, R, t);
    // the far arm, the rag-wrapped legs
    castArm(G.sL, G.elL, G.handL, R.coatF, R.rag, 1.5);
    for (const L of [G.back, G.front]) castLeg(L, R.rag, R.rag, { r: 1.5, boot: 0.5 });
    for (const L of [G.back, G.front]) for (const k of [0.3, 0.6]) prDot({ x: lerp(L.K.x, L.F.x, k) + 1, y: lerp(L.K.y, L.F.y, k) }, R.rag.d);
    // the coat, far too long: its tails drag on the ground behind
    const hem = -2 + Math.round(q.drop * 0.3), tail = clamp(q.tail || 0, 0, 12), sit = q.drop > 7;
    const floorY = sit ? 0 : 0.5;
    prPart(); prPoly([{ x: ux - 6, y: y - 10 }, { x: ux + 5, y: y - 10 }, { x: ux + 6, y: y - 2 }, { x: sx + 5, y: hem - 1 }, { x: sx + 2, y: hem + 1 }, { x: sx - 1, y: hem - 1 }, { x: sx - 4, y: hem + 1 },
      { x: sx - 7 - tail * 0.5, y: Math.min(floorY, hem + tail * 0.2) }, { x: sx - 10 - tail, y: Math.min(floorY, hem + 1 + tail * 0.3) }, { x: ux - 8, y: y + 2 }], R.coat, 0.6);
    prStrokes(R.coat, Math.PI / 2 + 0.2, { len: 7, wid: 1, seed: 17, clump: 0.2 });
    for (const [x, yy] of [[3, hem], [-3, hem + 1], [-8 - tail, Math.min(0, hem + 1)]]) prDot({ x: sx + x, y: yy }, R.ember.d);          // (singed)
    prPart(); prCap({ x: ux - 6, y: y - 1 }, { x: ux + 6, y: y - 1 }, 1, 1, R.rope);
    for (const k of [1, 3]) prDot({ x: ux + k, y: y + 1 + (k >> 1) }, R.clay.m);
    castHead(GLE, G, GLE.head, ch, q.tip);
    if (!behind) gleTongs(G, q, R, t);
    castArm(G.sR, G.elR, G.hand, R.coat, R.rag, 1.6);
    sprKeep(st, true, o.tint, '#ffc890');
  },
  // Hand Off: the Ashwalker's blade (lit by the engine as the move starts) looks cold till the tossed ember lands on it
};
smoothArt(ART.gleaner, { lag: { sw: 0.2, tail: 0.14, kick: 0.05 }, hold: { lean: 0.5, drop: 0.4, tip: 1.5 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.gleaner = { slant: -0.12, line: '#1a0804', drop: '#4a1c08', fill: ['#fff4dc', '#ffd070', '#f4a040', '#d0601c', '#5a2008'] };
if (ART.ashwalker && ART.ashwalker.state) {
  const st0 = ART.ashwalker.state;
  ART.ashwalker.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a);
    const A = typeof View !== 'undefined' && View.F && View.F.act;
    if (A && A.id === 'glHand' && A.handTo === v.u && t < A.t0 + GL_HAND_CATCH) p.lit = 0;
  };
}

// ---------------------------------------------------------------- effects
// Whole pixels, short ramps, see-through only in quarter steps, hashed noise. The embers are coals (hard little
// lumps, ember-ramp); anything burning is the game's one body of fire (skBlaze), fed by where the coal has just been.
const glPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
const glQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
const GL_HOT = ['#ffffff', '#ffd070', '#f47a1c'], GL_COAL = ['#ffd070', '#f47a1c', '#b83208', '#4a1004'];
// a coal: 2x2 with a lit corner
function glCoal(q, x, y, k, seed) {
  const X = Math.round(x), Y = Math.round(y), c = k < 0.25 ? 0 : k < 0.5 ? 1 : k < 0.8 ? 2 : 3;
  glPx(q, X, Y, GL_COAL[Math.min(3, c + 1)]); glPx(q, X + 1, Y, GL_COAL[Math.min(3, c + 1)]); glPx(q, X, Y - 1, GL_COAL[c]); glPx(q, X + 1, Y - 1, GL_COAL[Math.min(3, c + (hash2(seed, 1, 2) < 0.5 ? 0 : 1))]);
}
// one body of fire round a chain of points [x, y, heat]: each a disc of radius r, the chain filled between
function glBlaze(q, S, r, len, seed, t, wind) {
  if (!S.length) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of S) { x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]); }
  const bx = Math.round(x0 - r - 4), by = Math.round(y0 - r - len * 1.6), W = Math.round(x1 - x0 + 2 * r + 8), H = Math.round(y1 - y0 + 2 * r + len * 1.6 + 2);
  skBlaze(q, bx, by, W, H, (x, y) => {
    let h = 0;
    for (let i = 0; i < S.length; i++) {
      const s = S[i]; if (s[2] <= h) continue;
      const d2 = ((x - s[0]) * (x - s[0]) + (y - s[1]) * (y - s[1])) / (r * r);
      if (d2 < 1) h = Math.max(h, s[2] * (1 - d2 * 0.6));
    }
    return h;
  }, { len, seed, t, wind: wind || 0 });
}
// where a thrown coal is s (0 .. 1) along its flight
const glArc = (e, s) => ({ x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) - e.h * 4 * s * (1 - s) });
// A coal in flight from (x0, y0) to (x1, y1), landing at e.T, over an arc e.h high; a short tail of fire behind it
FX_KINDS.glFlight = (q, e, u, dt, t) => {
  const T = e.t0 + dt, D = e.T - e.t0;
  if (T > e.T) return;
  if (e.to) { const B = glBladeOf(e.to); e.x1 = B.x; e.y1 = B.y; }          // (Hand Off) it homes on the blade as the Ashwalker moves
  const s = clamp(dt / D, 0, 1), S = [];
  for (let j = 0; j < 7; j++) { const sj = s - j * 0.02 / D * (e.big ? 1.6 : 1); if (sj < 0) break; const P = glArc(e, sj); S.push([P.x, P.y, (1 - j / 7) * (e.big ? 1.1 : 0.85)]); }
  glBlaze(q, S, e.big ? 3.6 : 3, e.big ? 9 : 7, e.seed, t, -e.dir * 0.4);
  const P = glArc(e, s);
  glQ(q, 1); glCoal(q, P.x - 0.5, P.y + 0.5, 0.1, e.seed);
  if (e.big) { glPx(q, P.x - 1, P.y, '#ffffff'); glPx(q, P.x + 1, P.y - 1, '#ffd070'); }
};
// A burst of fire where a coal lands: one body that swells, licks up and dies
FX_KINDS.glFlare = (q, e, u, dt, t) => {
  const k = clamp(dt / e.life, 0, 1), I = (1 - k) * (1 - k) * (e.I || 1.2), r = (e.r || 5) * (0.5 + 0.8 * easeOut(Math.min(1, k * 3)));
  const S = [[e.x, e.y, I]];
  if (e.w) for (let i = 1; i <= 3; i++) { S.push([e.x - i * e.w / 3, e.y + 1, I * (1 - i * 0.2)]); S.push([e.x + i * e.w / 3, e.y + 1, I * (1 - i * 0.2)]); }
  glBlaze(q, S, r, e.len || 9, e.seed, t, e.wind || 0);
};
// An ember knocked out of the lamp: it drops, bounces once, lies on the ground glowing and dies to black
FX_KINDS.glDrop = (q, e, u, dt) => {
  const fall = Math.sqrt(2 * Math.max(1, e.fy - e.y) / 300), s = Math.min(dt, fall + 0.25);
  let x = e.x + e.vx * s, y;
  if (dt < fall) y = e.y + 150 * dt * dt;
  else if (dt < fall + 0.25) { const b = dt - fall; y = e.fy - 1 - 3 * 4 * (b / 0.25) * (1 - b / 0.25); }
  else y = e.fy - 1;
  const k = clamp((dt - fall) / (e.life - fall), 0, 1);
  glQ(q, 1);
  glCoal(q, x, y, dt < fall ? 0.2 : 0.3 + k * 0.7, e.seed);
  if (dt > fall + 0.25 && k > 0.6 && k < 0.95) glPx(q, x + (hash2(Math.floor(dt * 8), 1, e.seed) < 0.5 ? 0 : 1), y - 3 - (dt * 10) % 4, '#6a6258');          // (a last wisp of smoke)
};
// Spill: the embers pouring off the tipped lamp onto the ground, a heap there
FX_KINDS.glPour = (q, e, u, dt, t) => {
  glQ(q, 1);
  const H = [];
  for (let i = 0; i < 28; i++) {
    const h = j => hash2(i, j, e.seed), st = h(1) * 0.34, a = dt - st;
    if (a < 0) continue;
    const fall = Math.sqrt(2 * Math.max(1, e.fy - e.y) / 260), vx = e.dir * (8 + 20 * h(2));
    let x, y;
    if (a < fall) { x = e.x + (h(3) - 0.5) * 5 + vx * a; y = e.y + 130 * a * a; }
    else { x = e.x + (h(3) - 0.5) * 5 + vx * fall + e.dir * h(4) * 6; y = e.fy - 1 - (h(5) < 0.4 ? 1 : 0); H.push([x, y + 1, 0.55]); if (dt > e.rollAt) continue; }
    glCoal(q, x, y, a < fall ? 0.15 : 0.35 + 0.3 * h(6), i);
  }
  if (H.length && dt < e.rollAt + 0.1) glBlaze(q, H.slice(0, 8), 4, 8, e.seed, t);
  // the stream off the lip while it pours: one falling body of fire
  if (dt < 0.4) { const S = []; for (let j = 0; j < 6; j++) S.push([e.x + e.dir * j * 0.8, e.y + j * (e.fy - e.y) / 6, (1 - dt / 0.4) * 0.9]); glBlaze(q, S, 3, 6, e.seed + 1, t); }
};
// Spill: the line of embers rolling along the ground, slowing as it goes: stops [[x, T], ...] (the first where it sets
// off from); a hot scorch behind it; small flames riding on it. Past the last stop it rolls on a little and dies.
FX_KINDS.glRoll = (q, e, u, dt, t) => {
  const T = e.t0 + dt, P = e.stops, last = P[P.length - 1];
  const xAt = T => {
    if (T <= P[0][1]) return P[0][0];
    for (let i = 1; i < P.length; i++) if (T <= P[i][1]) { const k = (T - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); return lerp(P[i - 1][0], P[i][0], 1 - (1 - k) * (1 - k)); }
    return last[0] + e.dir * 14 * easeOut(clamp((T - last[1]) / 0.5, 0, 1));
  };
  const x = xAt(T), die = clamp((T - last[1] - 0.25) / 0.45, 0, 1), y = e.y;
  // the scorch: each pixel crossed, glowing then dull then gone
  const n = Math.round(Math.abs(x - P[0][0]));
  for (let i = 0; i <= n; i++) {
    const px = P[0][0] + e.dir * i, k = (n - i) / 40 + die * 0.6;
    if (k > 1) continue;
    glQ(q, k < 0.6 ? 1 : 0.5);
    glPx(q, px, y, k < 0.08 ? '#ffd070' : k < 0.3 ? '#f47a1c' : k < 0.6 ? '#b83208' : '#4a1004');
  }
  glQ(q, 1);
  if (die >= 1) return;
  // the rolling coals: a loose knot, the front ones bouncing
  const S = [];
  for (let i = 0; i < 11; i++) {
    const h = j => hash2(i, j, e.seed), cx = x - e.dir * h(1) * 12, bob = Math.abs(Math.sin(T * (14 + 8 * h(2)) + i)) * (i < 3 ? 2 : 1);
    glCoal(q, cx, y - 1 - bob, 0.2 + 0.6 * die + 0.2 * h(3), i);
    if (i < 6) S.push([cx, y - 2, (1 - die) * 0.8]);
  }
  glBlaze(q, S, 4, 10, e.seed, t, -e.dir * 0.6);
};
// Snatch the Stray: sparks torn off the hero's blade pouring over its shoulder and up into the lamp. Each spark follows
// a curve from the blade to the lamp (followed as it moves), bright, trailing two pixels.
FX_KINDS.glStream = (q, e, u, dt) => {
  const v = View.of(e.by); if (!v || !v.p) return;
  const G = gleRig(v.p), s = v.flip ? -1 : 1, B = { x: v.x + s * G.c.x, y: v.y + G.c.y - 2 };
  const pt = (k) => { const m = { x: (e.x + B.x) / 2, y: Math.min(e.y, B.y) - 18 }; const a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k; return { x: a * e.x + b * m.x + c * B.x, y: a * e.y + b * m.y + c * B.y }; };
  for (let i = 0; i < 26; i++) {
    const h = j => hash2(i, j, e.seed), st = h(1) * e.pour, a = (dt - st) / (0.22 + 0.12 * h(2));
    if (a < 0 || a > 1) continue;
    const P = pt(a), P2 = pt(Math.max(0, a - 0.06)), jx = (h(3) - 0.5) * 6 * Math.sin(a * Math.PI), jy = (h(4) - 0.5) * 4 * Math.sin(a * Math.PI);
    glQ(q, 1); glPx(q, P.x + jx, P.y + jy, a < 0.3 ? '#ffffff' : a < 0.7 ? '#ffd070' : '#f47a1c');
    glQ(q, 0.5); glPx(q, P2.x + jx, P2.y + jy, '#f47a1c');
  }
  glQ(q, 1);
};
// Scatter: coals thrown up out of the lamp that fall back round it and go out (the four that reach the party fly as
// glFlight); the swat's own shower
FX_KINDS.glSpray = (q, e, u, dt) => {
  glQ(q, 1);
  for (let i = 0; i < 12; i++) {
    const h = j => hash2(i, j, e.seed), vy = 90 + 70 * h(1), vx = (h(2) - 0.5) * 70, a = dt;
    let x = e.x + vx * a, y = e.y - vy * a + 160 * a * a;
    const land = (vy + Math.sqrt(vy * vy + 4 * 80 * Math.max(0, e.fy - e.y))) / 320;
    if (a > land) { x = e.x + vx * land; y = e.fy - 1; }
    const k = a > land ? clamp((a - land) / 0.7, 0, 1) : 0;
    if (k >= 1) continue;
    glCoal(q, x, y, a > land ? 0.4 + 0.6 * k : 0.15, i);
  }
};
// The fall: the lamp's embers spilled round where it sits; they go out one by one, each with a last thread of smoke
FX_KINDS.glOut = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), x = e.x + e.dir * (-6 + h(1) * 34), y = e.y - (h(2) < 0.3 ? 1 : 0), out = e.out0 + i * e.step + h(3) * 0.1, k = clamp((dt - out) / 0.35, 0, 1);
    if (k >= 1) { if (dt - out < 0.9) { glQ(q, 0.5); glPx(q, x + Math.round(Math.sin((dt - out) * 6 + i)), y - 2 - (dt - out) * 12, '#6a6258'); } continue; }
    glQ(q, 1);
    glCoal(q, x, y, dt < out ? 0.25 + 0.2 * h(4) * (0.5 + 0.5 * Math.sin(dt * 7 + i)) : 0.5 + 0.5 * k, i);
  }
  glQ(q, 1);
};
FX_FLOOR.add('glRoll'); FX_FLOOR.add('glOut');

// a point on the Gleaner (what(G, p) in its art's pixels) on the stage, at fight time T of its action, as drawn
function glAt(a, T, what) {
  const v = View.of(a.actor), dir = View.dirOf(a.actor), td = View.dispTime ? View.dispTime(a, T) : T;
  const p = poseAt(actionKeys(a), GLE_POSES, 'idle', td), G = gleRig(p), P = what(G, p), S = View.strikeAt(a);
  return { x: lerp(a.actor.x, S.x, p.adv || 0) + dir * P.x, y: (v ? v.y : a.actor.y) + P.y };
}
// the tip of an Ashwalker's blade as it stands now (Hand Off's mark)
function glBladeOf(u) {
  const v = View.of(u); if (!v) return { x: u.x, y: u.y - 50 };
  const P = (typeof awRig === 'function' && v.p) ? awRig(v.p).at(AW_POLE + 10, 0) : { x: -8, y: -52 };
  return { x: v.x + View.dirOf(u) * P.x, y: v.y + P.y };
}

ART.gleaner.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const U = a.actor, id = a.id, live = i => !(a.done && i >= a.bi), fy = U.y, light = o => { if (V.lights) V.lights.push(o); }, fireCol = [255, 140, 60];
  const jaw = T => glAt(a, T, G => G.jaw), lamp = T => glAt(a, T, G => G.c);
  const land = (x, y, T, size, o = {}) => {
    Fx.kind('glFlare', { x, y, t0: T, life: 0.32 + 0.04 * size, r: 3 + size * 0.6, len: 7 + size, I: 1.1, seed: Math.floor(T * 97), wind: dir * 0.3 });
    Fx.sparks({ x, y, dx: dir, dy: o.dy == null ? -0.6 : o.dy, n: 3 + size, speed: 70 + 8 * size, life: 0.3, t0: T, tones: GL_HOT });
    light({ x, y, r: 16 + 3 * size, col: fireCol, a: 0.3, t0: T, life: 0.18 });
    if (size > 3) V.shake = { t0: T, amp: 0.8 + size * 0.2, dir, len: 0.08 };
    Sfx.play(o.sfx || 'glHit', T - t, { big: size > 4 });
  };
  // ---- Pick and Throw: the click as the jaws shut on an ember, the flick, the coal flat across at them
  if (id === 'glPick') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L;
    if (!tv) return;
    if (due('pc' + i, L - 0.3)) Sfx.play('glClick', L - 0.3 - t);
    if (due('pr' + i, L - 0.15)) {
      const T = L - 0.15, P = jaw(T);
      Sfx.play('glFlick', T - t, { i });
      Fx.kind('glFlight', { x0: P.x, y0: P.y, x1: tv.x + dir * 2, y1: tv.y - 21, h: 2, T: L, t0: T, life: L - T + 0.02, dir, seed: 60 + i });
      Fx.sparks({ x: P.x, y: P.y, dx: dir, dy: -0.3, n: 3, speed: 50, life: 0.2, t0: T, tones: GL_HOT });
    }
    if (due('ph' + i, L)) land(tv.x, tv.y - 21, L, b.def.pick === 3 ? 6 : 3, { sfx: b.def.pick === 3 ? 'glHitBurn' : 'glHit' });
  });
  // ---- Spill: the lamp tipped out (a rattle of coals), the heap, then the line rolling along the row
  if (id === 'glSpill') {
    const Tp = a.t0 + 1.12, Tr = a.t0 + 1.45;
    if (due('pour', Tp)) {
      const P = lamp(Tp + 0.08);
      Sfx.play('glPour', Tp - t);
      Fx.kind('glPour', { x: P.x + dir * 3, y: P.y, fy, dir, t0: Tp, life: Tr - Tp + 0.12, rollAt: Tr - Tp, seed: 70 });
      light({ x: P.x, y: fy - 6, r: 30, col: fireCol, a: 0.3, t0: Tp + 0.2, life: Tr - Tp });
      a.glHeap = P.x + dir * 8;
    }
    if (due('roll', Tr) && a.blows.length) {
      const stops = [[a.glHeap != null ? a.glHeap : av.x + dir * 30, Tr, fy]].concat(a.blows.map(b => { const tv = V.of(b.tgt || a.target); return [tv ? tv.x - dir * 2 : av.x, b.L, tv ? tv.u.y + 1 : fy]; }));
      const end = a.blows[a.blows.length - 1].L;
      Fx.kind('glRoll', { stops, y: fy, dir, t0: Tr, life: end - Tr + 1.0, seed: 71 });
      Sfx.play('glRoll', Tr - t, { dur: end - Tr + 0.4 });
    }
    a.blows.forEach((b, i) => {
      if (!live(i)) return;
      const tv = V.of(b.tgt || a.target);
      if (tv && due('sh' + i, b.L)) {
        land(tv.x, tv.u.y - 2, b.L, 5, { dy: -1, sfx: 'glHitBurn' });
        Fx.kind('glFlare', { x: tv.x, y: tv.u.y - 1, t0: b.L, life: 0.5, r: 4, w: 10, len: 12, I: 1, seed: 72 + i, wind: dir * 0.2 });
      }
    });
  }
  // ---- Snatch the Stray: the clang of the jaws on the blade; taken in full, the sparks pour off it into the lamp
  // and the lamp flares; held, the jaws just skid off
  if (id === 'glSnatch' && a.blows[0] && live(0)) {
    const b = a.blows[0], tv = V.of(b.tgt || a.target), L = b.L;
    if (tv) {
      const sw = { x: tv.x - dir * 9, y: tv.y - 19 };
      if (due('cl', L)) {
        Sfx.play('glClamp', L - t);
        Fx.star({ x: sw.x, y: sw.y, t0: L, size: 6 });
        Fx.sparks({ x: sw.x, y: sw.y, dx: -dir, dy: -0.5, n: 6, speed: 90, life: 0.25, t0: L, tones: ['#ffffff', '#ffe6a0', '#f4a040'] });
        V.shake = { t0: L, amp: 1.2, dir, len: 0.08 };
      }
      if (due('wr', L + 0.05)) {
        const held = b.grade === 'clean' || b.grade === 'good';
        if (held) { Sfx.play('glSkid', L + 0.05 - t); Fx.sparks({ x: sw.x, y: sw.y, dx: -dir, dy: 0.2, n: 5, speed: 60, life: 0.2, t0: L + 0.05, tones: ['#ffffff', '#c4bcae', '#6a6258'] }); }
        else {
          Sfx.play('glWrench', L + 0.05 - t);
          Fx.kind('glStream', { x: sw.x, y: sw.y, by: U, pour: 0.42, t0: L + 0.05, life: 0.85, seed: 80 });
          const Tf = L + 0.35;
          Sfx.play('glFlareUp', Tf - t);
          light({ follow: av, x: av.x, y: fy - 50, r: 60, col: [255, 170, 90], a: 0.45, t0: Tf, life: 0.5 });
          a.glFlareT = Tf;
        }
      }
      if (a.glFlareT && due('lf', a.glFlareT)) { const P = lamp(a.glFlareT); Fx.kind('glFlare', { x: P.x, y: P.y - 2, t0: a.glFlareT, life: 0.6, r: 6, w: 6, len: 14, I: 1.2, seed: 81 }); }
    }
  }
  // ---- Hand Off: the brightest ember plucked, held up, and lobbed onto the Ashwalker's blade, which catches
  if (id === 'glHand') {
    if (due('hc', a.t0 + 0.75)) Sfx.play('glClick', a.t0 + 0.75 - t);
    const to = a.handTo;
    if (to && due('ht', a.t0 + 1.17)) {
      const T = a.t0 + 1.17, P = jaw(T), B = glBladeOf(to);
      Sfx.play('glToss', T - t);
      Fx.kind('glFlight', { x0: P.x, y0: P.y, x1: B.x, y1: B.y, to, h: 26, T: a.t0 + GL_HAND_CATCH, t0: T, life: GL_HAND_CATCH - 1.17 + 0.02, dir, big: true, seed: 90 });
      a.glBlade = B;
    }
    if (to && due('hk', a.t0 + GL_HAND_CATCH)) {
      const T = a.t0 + GL_HAND_CATCH, B = glBladeOf(to);
      Sfx.play('awFlare', T - t);
      Fx.kind('glFlare', { x: B.x, y: B.y, t0: T, life: 0.5, r: 6, w: 8, len: 16, I: 1.3, seed: 91 });
      Fx.star({ x: B.x, y: B.y, t0: T, size: 6 });
      Fx.sparks({ x: B.x, y: B.y, dx: 0, dy: -1, n: 12, speed: 110, life: 0.4, t0: T, tones: GL_HOT });
      light({ x: B.x, y: B.y, r: 44, col: [255, 190, 110], a: 0.4, t0: T, life: 0.25 });
    }
  }
  // ---- Hand Off alone: the tips heating in the lamp (a sizzle, a glow), the turn, the hot jab
  if (id === 'glJab') {
    if (due('jh', a.t0 + 0.45)) { Sfx.play('glHeat', a.t0 + 0.45 - t); const P = jaw(a.t0 + 0.6); light({ x: P.x, y: P.y, r: 26, col: fireCol, a: 0.25, t0: a.t0 + 0.45, life: 0.5 }); }
    a.blows.forEach((b, i) => {
      if (!live(i)) return;
      const tv = V.of(b.tgt || a.target), L = b.L;
      if (!tv) return;
      if (due('jt' + i, L - 0.2)) Sfx.play('glTurn', L - 0.2 - t);
      if (due('jj' + i, L)) { land(tv.x + dir * 1, tv.y - 20, L, 6, { dy: -0.5, sfx: 'glHitBurn' }); Fx.ring({ x: tv.x, y: tv.y - 20, r0: 3, r1: 16, ry: 0.8, t0: L, life: 0.2, tones: ['#fff4cc', '#f47a1c', '#4a1004'] }); }
    });
  }
  // ---- Scatter: the swat (wicker struck from below), the spray, four coals falling one behind another on them
  if (id === 'glScatter') {
    const Ts = a.t0 + 0.75;
    if (due('sw', Ts)) {
      const P = lamp(Ts);
      Sfx.play('glSwat', Ts - t);
      Fx.kind('glSpray', { x: P.x, y: P.y - 3, fy, t0: Ts, life: 2.2, seed: 100 });
      Fx.sparks({ x: P.x, y: P.y - 2, dx: 0, dy: -1, n: 10, speed: 100, life: 0.4, t0: Ts, tones: GL_HOT });
      light({ x: P.x, y: P.y - 10, r: 40, col: fireCol, a: 0.35, t0: Ts, life: 0.3 });
      a.blows.forEach((b, i) => {
        const tv = V.of(b.tgt || a.target); if (!tv) return;
        const dur = b.L - Ts, xo = (hash2(i, 1, 101) - 0.5) * 8;
        Fx.kind('glFlight', { x0: P.x + (i - 1.5) * 2, y0: P.y - 4, x1: tv.x + xo, y1: tv.y - 22, h: 50 + 45 * dur, T: b.L, t0: Ts, life: dur + 0.02, dir, seed: 102 + i });
      });
    }
    a.blows.forEach((b, i) => {
      if (!live(i)) return;
      const tv = V.of(b.tgt || a.target);
      if (tv && due('sc' + i, b.L)) land(tv.x + (hash2(i, 1, 101) - 0.5) * 8, tv.y - 22, b.L, 3, { dy: -0.4, sfx: 'glPlink' });
    });
    for (const T of [1.05, 1.2]) if (due('sr' + T, a.t0 + T)) Sfx.play('glStep', a.t0 + T - t);
  }
};

// ---------------------------------------------------------------- its arrival and its fall
// It scurries in from the edge, the tongs bouncing along behind, stops short and ducks behind its own arm, peeking.
ARRIVE.gleaner = {
  len: 1.7,
  keys: [[0, 'arRun', 0], [0.95, 'arRun', 0], [1.15, 'arDuck', 0.2, 'out'], [1.45, 'arDuck', 0], [1.7, 'idle', 0.25]],
  at(v, s, p) { return { dx: s < 1.0 ? lerp(LIFE.edge(v, 50), 0, LIFE.eo(s, 0, 1.0)) : 0 }; },
  cues: [[0.2, () => Sfx.play('glStep')], [0.45, () => Sfx.play('glStep')], [0.7, () => Sfx.play('glStep')], [1.15, () => Sfx.play('glSqueak')]],
};
// It trips forward; the lamp swings out over its head and spills; it sits down among the embers, head bowed, and they
// go out one by one.
FALL.gleaner = {
  len: 3.4, lie: 0.6,
  keys: [[0, 'fallTrip', 0.18, 'out'], [0.4, 'fallTrip', 0], [0.75, 'fallSit', 0.35, 'in'], [1.3, 'fallBow', 0.55], [3.4, 'fallBow', 0]],
  cues: [[0.05, () => Sfx.play('glSqueak')],
    [0.3, (V, v, t) => { const dir = V.dirOf(v.u); Sfx.play('glPour'); Fx.kind('glOut', { x: v.u.x + dir * 4, y: v.u.y, dir, n: 9, out0: 1.0, step: 0.24, t0: t, life: 3.6, seed: 120 }); }],
    [0.75, (V, v, t) => { Sfx.play('glSit'); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 3, t0: t }); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 3, t0: t }); }]],
};

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  glStep(S, t) { S.thump(t, { f0: 220, f1: 140, dur: 0.04, gain: 0.04 }); S.burst(t, { dur: 0.03, f: 1800, q: 1, gain: 0.02 }); },
  // the tongs' jaws shutting: two small iron ticks
  glClick(S, t) { S.burst(t, { dur: 0.015, f: 4200, q: 6, gain: 0.08 }); S.burst(t + 0.035, { dur: 0.012, f: 5200, q: 7, gain: 0.06 }); },
  glFlick(S, t, o = {}) { S.swish(t, { dur: 0.14, f0: 500, fp: 1500 + 150 * (o.i || 0), f1: 700, q: 1.2, gain: 0.06, peak: 0.4 }); S.fire(t + 0.02, { dur: 0.25, f0: 400, fp: 1600, f1: 500, gain: 0.05, attack: 0.02 }); },
  glHit(S, t, o = {}) { S.thump(t, { f0: 200, f1: 100, dur: 0.08, gain: o.big ? 0.14 : 0.1 }); S.fire(t, { dur: 0.3, f0: 600, fp: 2400, f1: 500, gain: 0.08, attack: 0.01 }); },
  glHitBurn(S, t) { S.thump(t, { f0: 180, f1: 80, dur: 0.12, gain: 0.16 }); S.fire(t, { dur: 0.55, f0: 400, fp: 2600, f1: 300, gain: 0.14, attack: 0.02, lick: 8 }); },
  glPlink(S, t) { S.burst(t, { dur: 0.02, f: 3000, q: 4, gain: 0.06 }); S.fire(t, { dur: 0.22, f0: 700, fp: 2000, f1: 600, gain: 0.06, attack: 0.01 }); },
  // coals tipped out: a rattle of small hard knocks, then a soft whump as they land in a heap
  glPour(S, t) { S.debris(t, 14, 0.3, 1400, 3600, 0.06); S.thump(t + 0.3, { f0: 140, f1: 70, dur: 0.12, gain: 0.08 }); S.fire(t + 0.25, { dur: 0.5, f0: 300, fp: 1200, f1: 300, gain: 0.07 }); },
  glRoll(S, t, o = {}) { const d = o.dur || 1.5; S.debris(t, Math.round(d * 14), d, 900, 2400, 0.035); S.fire(t, { dur: d, f0: 300, fp: 1000, f1: 250, gain: 0.06, attack: 0.1, hold: 0.7 }); },
  glClamp(S, t) { S.ring(t, { f: 1700, dur: 0.35, gain: 0.08, parts: [1, 2.4, 4.1] }); S.thump(t, { f0: 240, f1: 120, dur: 0.06, gain: 0.1 }); },
  glSkid(S, t) { S.scrape(t, { dur: 0.12, f0: 2400, f1: 1400, q: 3, gain: 0.06, flutter: 50, peak: 0.3 }); },
  glWrench(S, t) { S.scrape(t, { dur: 0.45, f0: 1600, f1: 3000, q: 3, gain: 0.06, flutter: 70, peak: 0.5 }); S.noise(t, 0.45, { filter: 'highpass', f0: 4000, f1: 6000, gain: 0.04, attack: 0.02 }); },
  glFlareUp(S, t) { S.fire(t, { dur: 0.7, f0: 250, fp: 2200, f1: 300, gain: 0.16, attack: 0.04 }); S.thump(t, { f0: 110, f1: 55, dur: 0.2, gain: 0.1 }); },
  glToss(S, t) { S.swish(t, { dur: 0.3, f0: 300, fp: 900, f1: 400, q: 0.9, gain: 0.05, peak: 0.5 }); S.fire(t, { dur: 0.45, f0: 300, fp: 1100, f1: 400, gain: 0.05, attack: 0.05 }); },
  glHeat(S, t) { S.noise(t, 0.45, { filter: 'highpass', f0: 3000, f1: 5000, gain: 0.04, attack: 0.08 }); S.fire(t, { dur: 0.5, f0: 300, fp: 900, f1: 600, gain: 0.05, attack: 0.1 }); },
  glTurn(S, t) { S.swish(t, { dur: 0.22, f0: 250, fp: 800, f1: 350, q: 1, gain: 0.08, peak: 0.6 }); },
  glSwat(S, t) { S.thump(t, { f0: 160, f1: 90, dur: 0.08, gain: 0.12 }); S.burst(t, { dur: 0.06, f: 1100, q: 1.5, gain: 0.08 }); S.debris(t + 0.02, 10, 0.2, 1500, 3800, 0.05); S.fire(t, { dur: 0.5, f0: 400, fp: 2000, f1: 400, gain: 0.08, attack: 0.02 }); },
  // hurt: a small high squeak through the mask
  glSqueak(S, t) { S.tone(t, 0.09, { type: 'triangle', f0: 1300, f1: 1900, gain: 0.05, attack: 0.005 }); S.tone(t + 0.07, 0.06, { type: 'sine', f0: 1700, f1: 1400, gain: 0.03, attack: 0.004 }); },
  glSit(S, t) { S.thump(t, { f0: 150, f1: 70, dur: 0.1, gain: 0.1 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.03, attack: 0.01 }); },
});

// Snatch the Stray, taken in full: what it took, over the one it took it from
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'glSnatched' && e.unit) this.num(e.unit, null, 0, e.focus ? '-1 FOCUS' : '-' + e.kin + ' KINDLE', 'slow', e.t + 0.45);
    return r;
  };
}

// ---------------------------------------------------------------- (v0.89.1, plan 43) THE GLEANER'S RENEWAL
// Its signature: split coals. Every ember it throws is a real lump, black outside and bright in its cracks; where it
// lands it breaks in two, the halves roll off with their hot faces up, and each smokes a long thin thread as it dies.
// Its tongs leave their own mark: two bent jaws, closing. The body: more hop and less standing; the lamp swings with it.
if (A1FX.on) {
  const CRUST = ['#4e443c', '#2c2521', '#14100e'], FACE = ['#fff6d0', '#ffd070', '#f47a1c', '#b83208', '#4a1004', '#1c1210'], P = GLE_POSES, set = (n, o) => Object.assign(P[n], o), add = (n, from, o) => { P[n] = Object.assign({}, P[from], o); };
  // ---- the body
  set('pkSet', { lean: 4, drop: 3, ff: 7, fb: -6, sw: 8 }); set('pkUp', { lean: 1, drop: 0, sw: -10, ff: 5, fb: -5 }); set('pkPluck', { lean: 4, drop: 4, sw: 8 });
  set('pkCock', { lean: -5, drop: 5, sw: 20, ff: 9, fb: -8, tail: 2 }); set('pkThrow', { lean: 12, drop: 1, sw: -16, ff: 11, fb: -9, tail: 9 }); set('pkThrowF', { lean: 15, drop: 4, sw: -24, ff: 12, fb: -9, tip: 14, ra: 14, tail: 10 });
  add('pkGather', 'pkSet', { lean: 3, drop: 5, sw: 14, ra: -70, tip: 6 });
  set('spBrace', { drop: 5, lean: 0, sw: 14 }); set('spBow', { drop: 2, lean: 6 }); set('spTip', { drop: 6, lean: 15 });
  add('spShake', 'spPour', { drop: 1, lean: 9, fa: 30, tilt: 78, sw: -10, tip: 16 }); add('spShake2', 'spPour', { drop: 8, lean: 15, fa: 46, tilt: 125, sw: 24, tip: 32 });
  set('hdUp', { lean: 1, drop: 0, sw: -10 }); set('hdPluck', { lean: 4, drop: 4, sw: 8 }); set('hdHold', { lean: 4, drop: 0, tip: -14, sw: -6 }); set('hdCock', { lean: -7, drop: 6, sw: 18, ff: 9, fb: -8 }); set('hdToss', { lean: 11, drop: 0, sw: -14, ff: 10, fb: -8 }); set('hdTossF', { lean: 13, drop: 3, sw: -20, ff: 11, fb: -8, tail: 8 });
  set('jbUp', { lean: 1, drop: 4, sw: 10 }); set('jbHeat', { lean: 7, drop: 0, sw: -14, tip: -12, ff: 6, fb: -5 }); set('jbHeat2', { lean: 1, drop: 5, sw: 14, tip: 2, ff: 7, fb: -6 });
  set('jbRun', { lean: 12, drop: 3 }); set('jbTurn', { lean: -8, drop: 7, ff: 9, fb: -9 }); set('jbWind', { lean: -11, drop: 8, ff: 10, fb: -11 }); set('jbJab', { lean: 16, drop: 5, ff: 15, fb: -13, tail: 10 }); set('jbJabF', { lean: 18, drop: 7, ff: 16, fb: -13, tail: 8 });
  set('scCrouch', { drop: 6, lean: 5, sw: 10 }); set('scCock', { drop: 9, lean: 5, tip: -16, ff: 8, fb: -8 }); set('scSwat', { air: 6, lean: 1, tip: -20 }); set('scSwatF', { air: 3, lean: -2 });
  const mv = MOVES;
  add('hdNod', 'hdWatch', { lean: 8, drop: 4, tip: 8, sw: -10, ra: -32 }); mv.glHand.lead.find(k => k[0] === 2)[1] = 'hdNod'; mv.glHand.lead.find(k => k[0] === 2)[2] = 0.28;          // (a nod as it catches)
  mv.glPick.blows.forEach(b => b.keys.push([0.17, 'pkGather', 0.16]));
  mv.glSpill.blows.forEach((b, i) => { b.keys = [[-0.3, 'spShake', 0.2], [-0.08, 'spShake2', 0.16, 'in'], [0.12, 'spPour', 0.18, 'out']]; });
  // ---- the effects
  // a lump of coal: r big, k how cold (0 bright .. 1 dead), an how it lies; half: broken open, its face up
  const lump = (q, x, y, r, k, an, sd, half) => {
    const R = Math.ceil(r + 1), c = Math.cos(an), s = Math.sin(an), f = i => FACE[clamp(Math.round(i + k * 4), 0, 5)], X = Math.round(x), Y = Math.round(y);
    for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
      const a = Math.atan2(yy, xx), d = Math.hypot(xx, yy), e = r * (0.82 + 0.36 * hash2(Math.floor((a - an + 9) * 1.2), sd, 1)); if (d > e) continue; const u = xx * c + yy * s, v = -xx * s + yy * c;
      if (half && v < -r * 0.1) continue;
      const seam = Math.abs(v + Math.sin(u * 0.9 + sd) * r * 0.22), cr = Math.abs(u - r * 0.3 * Math.sin(v + sd));
      q.fillStyle = half ? (v < r * 0.28 ? f(v < 0.4 ? 0 : 1) : CRUST[v > r * 0.6 ? 2 : 1]) : seam < r * 0.2 ? f(0.4) : cr < r * 0.16 ? f(1.4) : xx + yy < -r * 0.4 ? CRUST[0] : d > e - 1 && yy > 0 ? CRUST[2] : CRUST[1];
      q.fillRect(X + xx, Y + yy, 1, 1);
    }
  };
  glCoal = function (q, x, y, k, seed) { lump(q, x, y, 2 + hash2(seed, 3, 8) * 0.9, k, seed * 1.7 + x * 0.12, (seed || 0) & 63); };
  // a thread of smoke: one thin line, curling as it climbs, breaking up from the bottom
  const thread = (q, x, y, dt, life, sd) => {
    const h = Math.min(34, dt * 34), k = dt / life; if (k >= 1 || h < 3) return; let px = null, py = 0;
    for (let i = 0; i <= 16; i++) { const f = i / 16, yy = y - h * f, xx = x + Math.sin(f * 5 + sd - dt * 3) * 5 * f + f * f * 6; if (px !== null && hash2(i, sd, 2) > k * 1.3 - f * 0.3) A1FX.ln(q, px, py, xx, yy, f < 0.3 ? '#8a8078' : f < 0.7 ? '#655c58' : '#47403f', k > 0.6 ? 0.5 : 0.75, f > 0.15 && f < 0.6 ? 2 : 1); px = xx; py = yy; }
  };
  // the halves: they jump apart off the blow, bounce, roll and lie with the hot face up, cooling
  FX_KINDS.glSplit = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) {
      const z = j => hash2(i, j, e.seed), vx = (e.dir * 0.35 + (i % 2 ? 1 : -1) * (0.45 + 0.6 * z(1))) * e.sp, v0 = (0.7 + 0.7 * z(2)) * e.sp * 1.3, g = 460, fy = e.fy + (z(3) - 0.5) * 8, t1 = (v0 + Math.sqrt(v0 * v0 + 2 * g * Math.max(1, fy - e.y))) / g, v1 = v0 * 0.35, t2 = 2 * v1 / g, r = (e.r || 3) * (0.8 + 0.5 * z(4)); let x, y, an;
      if (dt < t1) { x = e.x + vx * dt; y = e.y - v0 * dt + g * dt * dt / 2; an = dt * 14 * (i % 2 ? 1 : -1); } else { const s = dt - t1, sl = 1 - Math.exp(-s * 5); x = e.x + vx * t1 + vx * 0.12 * sl; y = s < t2 ? fy - v1 * s + g * s * s / 2 : fy; an = (i % 2 ? 1 : -1) * (t1 * 14 * (1 - Math.min(1, s / 0.15))); }
      const k = clamp((dt - t1) / (e.life - t1 - 0.2), 0, 1); if (dt > e.life - 0.15 - z(5) * 0.2) continue; lump(q, x, y - r * 0.4, r, dt < t1 ? 0 : 0.1 + k * 0.9, an, i * 7 + (e.seed & 31), true); if (dt > t1 + 0.15) thread(q, x, y - r, dt - t1 - 0.15, e.life - t1 - 0.2, i + (e.seed & 7));
    }
  };
  // a coal in the air: bigger, turning over, wrapped in its own flame, a torn line of smoke where it has been
  FX_KINDS.glFlight = (q, e, u, dt, t) => {
    const T = e.t0 + dt, D = e.T - e.t0; if (T > e.T) return; if (e.to) { const B = glBladeOf(e.to); e.x1 = B.x; e.y1 = B.y; }
    const s = clamp(dt / D, 0, 1), big = e.big ? 1.35 : 1, S = [], Pn = glArc(e, s), st = 2.8 / Math.max(30, Math.hypot(e.x1 - e.x0, e.y1 - e.y0) + e.h * 1.6) * D;
    let pr = null; for (let j = 8; j < 26; j++) { const sj = s - j * st / D; if (sj < 0) break; const Q = glArc(e, sj), y = Q.y - (j - 8) * 0.4 + Math.sin(j + e.seed) * 0.8; if (pr && hash2(j, Math.floor(T * 20), e.seed) > (j - 12) / 16) A1FX.ln(q, pr.x, pr.y, Q.x, y, j < 14 ? '#8a5a3a' : '#5c504a', j < 17 ? 0.75 : 0.5, j < 16 ? 2 : 1); pr = { x: Q.x, y }; }
    for (let j = 0; j < 12; j++) { const sj = s - j * st / D; if (sj < 0) break; const Q = glArc(e, sj); S.push([Q.x, Q.y, (1 - j / 12) * 1.15]); }
    glBlaze(q, S, 4.6 * big, 9 * big, e.seed, t, -e.dir * 0.4); q.globalAlpha = 1; lump(q, Pn.x, Pn.y, 3.1 * big, 0, -e.dir * dt * 16, e.seed & 31);
  };
  // the jaws' mark: two bent irons closing on the spot, hot, then gone
  FX_KINDS.glJaws = (q, e, u, dt) => {
    const go = easeIn(clamp(dt / 0.07, 0, 1)), k = clamp((dt - 0.09) / (e.life - 0.09), 0, 1), C = e.cold ? ['#ffffff', '#d8dce0', '#8a929c', '#3c424c'] : ['#ffffff', '#ffd070', '#f47a1c', '#8a2408'], r = e.r, gap = lerp(r * 0.9, 1, go);
    for (const s of [-1, 1]) for (const [w, c] of [[5.5, C[3]], [3.6, C[2]], [1.8, k < 0.3 ? C[0] : C[1]]]) { const A = [], Bk = []; for (let i = 0; i <= 12; i++) { const f = i / 12; if (f < k * 1.1) continue; const x = e.x + (e.dir * (f - 0.55)) * r * 2.1, y = e.y + s * (gap + Math.sin(f * Math.PI * 0.93) * r * 0.62 * (f < 0.75 ? 1 : 0.8)), ww = w * Math.sin(Math.PI * Math.min(1, 0.2 + f * 0.75)) * (1 - k * 0.7) / 2 + 0.3; A.push([x, y - ww]); Bk.unshift([x, y + ww]); } if (A.length > 2) A1FX.poly(q, A.concat(Bk), c); }
  };
  // the hot tips' path through the air as it jabs: from where the jaws are drawn, gone at once
  FX_KINDS.glHotArc = (q, e, u, dt) => {
    const T = e.t0 + dt, end = Math.min(T, e.t1), lag = clamp((T - e.t1) / 0.12, 0, 1), O = []; if (lag >= 1) return; const A0 = glAt(e.a, e.t0, G => G.jaw), B0 = glAt(e.a, e.t1, G => G.jaw), hd = clamp((T - e.t0) / (e.t1 - e.t0), 0, 1); for (let i = 0; i <= 16; i++) { const f = hd - i / 16 * 0.62 * (1 - lag * 0.6); if (f < 0) break; O.push([lerp(lerp(A0.x, lerp(A0.x, B0.x, 0.4), f), lerp(lerp(A0.x, B0.x, 0.4), B0.x, f), f), (1 - f) * (1 - f) * A0.y + 2 * f * (1 - f) * (Math.min(A0.y, B0.y) - 52) + f * f * B0.y]); } if (O.length < 4) return;          // (over its shoulder, the way the tongs swing)
    for (const [w, c] of [[7, '#8a2408'], [5, '#f47a1c'], [3, '#ffd070'], [1.4, '#ffffff']]) { const A = [], Bk = []; for (let i = 0; i < O.length; i++) { const a = O[Math.max(0, i - 1)], b = O[Math.min(O.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ww = w * (1 - i / O.length) * (1 - lag) / 2 + 0.2; A.push([O[i][0] - (b[1] - a[1]) / l * ww, O[i][1] + (b[0] - a[0]) / l * ww]); Bk.unshift([O[i][0] + (b[1] - a[1]) / l * ww, O[i][1] - (b[0] - a[0]) / l * ww]); } A1FX.poly(q, A.concat(Bk), c); }
  };
  // where a coal lands the fire draws in to its heart and goes out; it does not hang there as a red ball
  FX_KINDS.glFlare = (q, e, u, dt, t) => {
    const k = clamp(dt / (e.life * 0.75), 0, 1); if (k >= 1) return; const R = (e.r || 5) * (0.5 + 0.9 * easeOut(Math.min(1, k * 4))), S = [];
    for (let i = 0; i < 9; i++) { const z = j => hash2(i, j, e.seed), an = i / 9 * TAU + z(1), l = R * (0.5 + 0.9 * z(2)) * (i ? 1 : 0), w = e.w ? e.w / R * 1.1 : 1; if (z(3) < k * 0.9) continue; S.push([e.x + Math.cos(an) * l * w, e.y + Math.sin(an) * l * 0.8 - k * z(4) * 12, (e.I || 1.2) * (1 - k * 0.75) * (0.7 + 0.4 * z(5))]); }
    glBlaze(q, S, Math.max(1.6, R * 0.5 * (1 - k * 0.6)), (e.len || 9) * 1.3, e.seed, t, e.wind || 0); q.globalAlpha = 1;
  };
  FX_FLOOR.add('glFlare');          // (behind whoever it lands on: they are never lost in it)
  const pour0 = FX_KINDS.glPour;
  FX_KINDS.glPour = (q, e, u, dt, t) => { if (dt < 0.42) { const S = [], f = clamp(dt / 0.2, 0, 1), o = clamp((dt - 0.22) / 0.2, 0, 1); for (let j = 0; j < 12; j++) { const g = j / 11; if (g > f * f || g < o * o) continue; S.push([e.x + e.dir * g * 7, e.y + g * (e.fy - e.y), 1.1]); } glBlaze(q, S, 5.5, 8, e.seed + 1, t, 0); q.globalAlpha = 1; } pour0(q, e, u, dt, t); };
  // Spill's line: a low wave of coals tumbling over one another, one body of fire on its back, a burnt road behind it
  FX_KINDS.glRoll = (q, e, u, dt, t) => {
    const T = e.t0 + dt, Q = e.stops, last = Q[Q.length - 1], xAt = T => { if (T <= Q[0][1]) return Q[0][0]; for (let i = 1; i < Q.length; i++) if (T <= Q[i][1]) { const k = (T - Q[i - 1][1]) / (Q[i][1] - Q[i - 1][1]); return lerp(Q[i - 1][0], Q[i][0], 1 - (1 - k) * (1 - k)); } return last[0] + e.dir * 14 * easeOut(clamp((T - last[1]) / 0.5, 0, 1)); };
    const yAt = x => { for (let i = 1; i < Q.length; i++) { const A = Q[i - 1], B = Q[i]; if ((x - A[0]) * (x - B[0]) <= 0 && A[0] !== B[0] && A[2] != null) return lerp(A[2], B[2], (x - A[0]) / (B[0] - A[0])); } return last[2] != null ? last[2] : e.y; };          // (2026-12-23: down the floor to each of them, not along its own line)
    const x = xAt(T), die = clamp((T - last[1] - 0.25) / 0.6, 0, 1), y = yAt(x), n = Math.round(Math.abs(x - Q[0][0]));
    for (let i = 0; i <= n; i++) { const px = Q[0][0] + e.dir * i, k = (n - i) / 90 + die * 0.7, w = (3 + 4 * A2FX.vn(px / 7, 1, e.seed)) * (1 - clamp(k - 0.5, 0, 0.5) * 1.6); if (k > 1.1 || w < 0.5) continue; const top = Math.round(yAt(px) - w * 0.5), h = Math.max(1, Math.round(w)); q.globalAlpha = k > 0.8 ? 0.5 : 0.75; q.fillStyle = '#1c1210'; q.fillRect(Math.round(px), top, 1, h); const hot = 1 - k * 2.2 - (1 - A2FX.vn(px / 3, 4, e.seed)) * 0.5; if (hot > 0) { q.globalAlpha = 1; q.fillStyle = hot > 0.7 ? '#ffd070' : hot > 0.4 ? '#f47a1c' : '#b83208'; q.fillRect(Math.round(px), top + (h >> 1), 1, Math.max(1, Math.round(h * hot * 0.6))); } }
    q.globalAlpha = 1; if (die >= 1) return; const S = [];
    for (let i = 0; i < 15; i++) { const z = j => hash2(i, j, e.seed), ph = (T * (1.6 + z(1)) + z(2)) % 1, cx = x - e.dir * (z(3) * 22 - 2) + e.dir * Math.cos(ph * TAU) * 3, cy = y + (z(4) - 0.5) * 5 - 2.4 - Math.max(0, Math.sin(ph * TAU)) * (5 - z(3) * 3) * (1 - die); S.push([cx, cy, z(4), z(5), ph]); }
    glBlaze(q, S.filter((s, i) => i < 9).map(s => [s[0], s[1] - 1, (1 - die) * (1 - Math.abs(s[0] - x) / 40)]), 6, 13, e.seed, t, -e.dir * 0.7); q.globalAlpha = 1;
    for (const s of S.sort((a, b) => a[2] - b[2])) lump(q, s[0], s[1], 2.2 + s[3] * 1.5, 0.1 + die * 0.9, s[4] * TAU * e.dir, Math.floor(s[3] * 60));
  };
  const ax43 = ART.gleaner.actFx;
  ART.gleaner.actFx = function (V, a, t, due, dir) {
    ax43.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), T0 = a.t0, U = a.actor, id = a.id, fy = U.y; if (!av) return;
    const split = (x, y, gy, n, sp, t0, o) => Fx.kind('glSplit', Object.assign({ x, y, fy: gy, n, sp, dir, t0, life: 1.5, seed: Math.floor(t0 * 53) & 127 }, o)), blast = (x, y, R, t0, o) => Fx.kind('a2Blast', Object.assign({ floor: true, x, y, R, n: 8, t0, life: 0.7, seed: Math.floor(t0 * 11) & 7, T: ['#b8aa9a', '#877a6e', '#5d534c', '#3c3531', '#221d1b'], hot: 1 }, o)), burn = (x, y, r, t0, life = 1.4) => Fx.kind('a2Burn', { x, y: y + 1, r, t0, life, seed: Math.floor(t0 * 19) & 63 }), jaws = (x, y, r, t0, cold) => Fx.kind('glJaws', { x, y, r, dir, cold, t0, life: 0.26 });
    const live = i => !(a.done && i >= a.bi), jaw = T => glAt(a, T, G => G.jaw), lamp = T => glAt(a, T, G => G.c), foot = (x, t0, R = 12) => blast(x, fy, R, t0, { hot: 0, sq: 0.7, n: 5, life: 0.5 });
    if (id === 'glPick') a.blows.forEach((b, i) => {
      if (!live(i)) return; const L = b.L; if (due('43j' + i, L - 0.31)) { const p = jaw(L - 0.3); jaws(p.x, p.y, 5, L - 0.31); } if (due('43f' + i, L - 0.15)) foot(av.x + dir * 8, L - 0.15);
      if (due('43h' + i, L)) { const c = A1FX.hit(V, a, b, dir, 21, 2), big = i === 2; if (c) { blast(c.x, c.y, big ? 24 : 15, L, { n: big ? 10 : 7 }); split(c.x, c.y, c.fy, big ? 4 : 2, big ? 62 : 48, L, { r: big ? 3.4 : 3 }); if (big) burn(c.fx, c.fy, 13, L + 0.1); } }
    });
    if (id === 'glSpill') {
      const Tp = T0 + 1.12; if (due('43p', Tp + 0.26)) { const p = lamp(Tp + 0.08); blast(p.x + dir * 8, fy, 26, Tp + 0.26, { sq: 0.7 }); burn(p.x + dir * 8, fy, 17, Tp + 0.3, 2); split(p.x + dir * 8, fy - 2, fy, 3, 45, Tp + 0.28); }
      a.blows.forEach((b, i) => { if (!live(i) || !due('43s' + i, b.L)) return; const c = A1FX.hit(V, a, b, dir, 4, 0); if (c) { blast(c.x, c.fy, 26, b.L, { sq: 0.85, n: 10, seed: i + 1 }); split(c.x, c.fy - 3, c.fy, 4, 60, b.L); burn(c.x, c.fy, 16, b.L + 0.06, 1.7); } });
    }
    if (id === 'glSnatch' && a.blows[0] && live(0)) {
      const b = a.blows[0], L = b.L, v = V.of(b.tgt || a.target); if (due('43r', T0 + 0.6)) foot(av.x, T0 + 0.6); if (v && due('43c', L - 0.03)) jaws(v.x - dir * 9, v.y - 19, 13, L - 0.03, true);
      if (due('43d', L + 0.02)) blast(av.x + dir * 12, fy, 17, L + 0.02, { hot: 0, sq: 0.7 }); if (due('43w', L + 0.86)) foot(av.x, L + 0.86, 17);
    }
    if (id === 'glHand') {
      if (due('43j', T0 + 0.74)) { const p = jaw(T0 + 0.75); jaws(p.x, p.y, 6, T0 + 0.74); } if (due('43f', T0 + 1.17)) foot(av.x + dir * 8, T0 + 1.17, 14);
      if (a.handTo && due('43k', T0 + GL_HAND_CATCH)) { const B2 = glBladeOf(a.handTo); blast(B2.x, B2.y, 22, T0 + GL_HAND_CATCH, { floor: false }); split(B2.x, B2.y, a.handTo.y, 3, 50, T0 + GL_HAND_CATCH); }
    }
    if (id === 'glJab') a.blows.forEach((b, i) => {
      if (!live(i)) return; const L = b.L; if (due('43r', T0 + 1.02)) foot(av.x, T0 + 1.02, 14); if (due('43a' + i, L - 0.07)) { Fx.kind('glHotArc', { a, t0: L - 0.07, t1: L + 0.02, life: 0.24 }); foot(av.x + dir * 12, L - 0.07, 14); }
      if (due('43h' + i, L)) { const c = A1FX.hit(V, a, b, dir, 20, 0); if (c) { jaws(c.x, c.y, 15, L - 0.03); blast(c.x, c.y, 27, L, { n: 10, a0: dir < 0 ? -260 : -80, a1: dir < 0 ? -100 : 80 }); split(c.x, c.y, c.fy, 4, 66, L); burn(c.fx, c.fy, 13, L + 0.12); } }
    });
    if (id === 'glScatter') {
      const Ts = T0 + 0.75; if (due('43w', Ts)) { const p = lamp(Ts); blast(p.x, p.y - 2, 25, Ts, { a0: -165, a1: -15, n: 9, floor: false }); foot(av.x, Ts, 16); split(p.x, p.y, fy, 4, 70, Ts, { dir: 0 }); }
      a.blows.forEach((b, i) => { if (!live(i) || !due('43s' + i, b.L)) return; const c = A1FX.hit(V, a, b, dir, 22, 0); if (c) { const x = c.fx + (hash2(i, 1, 101) - 0.5) * 8; blast(x, c.y, 15, b.L, { n: 7, seed: i }); split(x, c.y, c.fy, 2, 50, b.L); if (i === 3) burn(c.fx, c.fy, 13, b.L + 0.15); } });
    }
  };
}
