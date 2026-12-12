'use strict';
// THE EEL-NETTER's body (moves: netter-moves.js; effects: netter-fx.js). Plan 46, section 3.1; the look approved 2026-12-13
// (tools/mistpine-concept.js, docs/look/foes/common46/mistpine-looks.png), taken apart here so she can move.
//
// Tall and narrow: waders to the chest, a coat hung with old net, corks and leads, a deep oilskin hood, an eel spear with five
// flat teeth, a wet net over one shoulder, and a wicker trap on her back with an eel looking out of it.
//
// Pose channels over cast.js's:
//   rHx rHy wa sf  the near hand, the spear's angle in it, and how much of the pole is in front of it
//   two lk         the far hand on the pole too, lk along it from the near one      lf  the far arm drawn in front
//   net  the net over her shoulder      bun bs  the net gathered in her far hand, and how far it has swung (+ toward the party)
//   tr lid eel     the trap tipped forward (degrees), its lid up, the eel looking out of it (1) or gone (0)
//   mud  the spear's point is under the floor      mend  a corner of the net up at her teeth      rat  her corks rattling
//   hip  the rope round her hips (netter-fx.js draws it)      wrp  the net pulled round the whole of her      go gait  walking

const NNK = { hip: 21.5, sh: 11.5, thigh: 9.8, shin: 10.2, headUp: 29, pal: {
  1: '#07090a', 2: '#131a19', 3: '#24302c', 4: '#3c4d44', 5: '#62776a', 6: '#93a894', a: '#4a2c24', s: '#8a5c46', S: '#bd8a68', T: '#e2b48c', e: '#0a0706', h: '#0c0f14', H: '#232a36', j: '#3c4656',
  c: '#0a0f0f', C: '#16201f', d: '#263531', D: '#3e5249', n: '#5c5640', N: '#948a66', b: '#2a1a10', B: '#5c3c22' },
ramps: {
  oil: ['#080c0c', '#151f1d', '#273732', '#4c6357'], oilF: ['#050808', '#0f1615', '#1b2724', '#324239'], wader: ['#0a0c0b', '#1a1f1b', '#313a30', '#5b6750'], waderF: ['#060807', '#121612', '#222920', '#3b4535'],
  wood: ['#1e140e', '#42301f', '#6c5234', '#a08358'], iron: ['#101418', '#2c353d', '#566570', '#a8bac2'], net: ['#2c2a1e', '#57523a', '#8b8460', '#c8c096'], cork: ['#5e2c08', '#b4560f', '#f08a2a', '#ffc676'],
  lead: ['#14161c', '#343944', '#636b7a', '#a4aebc'], wick: ['#221508', '#4c3216', '#7e5a2c', '#b98f50'], eel: ['#06090c', '#132027', '#27424a', '#6f9c98'], skin: ['#4a2c24', '#8a5c46', '#bd8a68', '#e2b48c'], water: ['#1c3a44', '#3a6a76', '#78b0b4', '#d0f0ec'],
} };
const NN_HEAD = [
  '....111.............',
  '...13441............',
  '...1344411..........',
  '....13445411........',
  '....1334455511......',
  '....13334455541.....',
  '...1333344455541....',
  '...13333444445551...',
  '..1233334444444541..',
  '..12333333333344431.',
  '..1233322222222343..',
  '..123332hhhhhhh2241.',
  '..123332hhaasssa24..',
  '..123322haesSSea21..',
  '..122332hassSSSs2...',
  '..122332haaSSSTa1...',
  '..1222332hasSkk1....',
  '...122333haSSS2.....',
  '...1222333222221....',
  '....1122333332......',
].map(r => (r + '....................').slice(0, 20));
const NN_TORSO = [
  '......dDDd......',
  '.....dDDDdDd....',
  '....dDCddDDDd...',
  '...cdDdnNdDDDc..',
  '...cCdnNnNdDDc..',
  '...cCdnNnNddDc..',
  '...cCddnNndDDc..',
  '...cCdddnddDc...',
  '....cCCddddDc...',
  '....cCdddDDDc...',
  '....bBBBBBBBb...',
  '....cCCddDDDc...',
  '...cCCdddDDDc...',
  '...cCCddDDDDc...',
].map(r => (r + '................').slice(0, 16));

const nnOff = (a, x, y) => ({ x: a.x + x, y: a.y + y }), nnMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const nnLine = (P, c, only) => { for (let i = 0; i < P.length - 1; i++) prLine(P[i], P[i + 1], c, only); };
// a hanging or lifted run of points from a, setting out at dir degrees and bending by droop toward the floor
function nnCurve(a, dir, n, seg, droop = 0.5, wave = 0, ph = 0) {
  const P = [{ x: a.x, y: a.y }];
  for (let i = 1; i < n; i++) { const k = i / (n - 1), d = (dir + (90 - dir) * droop * k + wave * Math.sin(ph + i * 0.9)) * D2R; P.push({ x: P[i - 1].x + Math.cos(d) * seg, y: P[i - 1].y + Math.sin(d) * seg }); }
  return P;
}
const nnCork = (p, R, r = 2) => { prPart(); prEll(p, r, r * 0.85, R.cork); prDot(nnOff(p, -0.7, -0.9), R.cork.h); prDot(nnOff(p, 0.6, 0.4), R.cork.d); };
const nnLead = (p, R) => { prPart(); prEll(p, 1.3, 1.7, R.lead); prDot(nnOff(p, -0.5, -0.8), R.lead.h); };
function nnMesh(pts, R, step, sx, sy) {
  const n = pts.length, xs = pts.map(q => q.x), ys = pts.map(q => q.y), [x0, y0, x1, y1] = prBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  prPart(); prNoRim();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5 + PR.ox, py = y + 0.5 + PR.oy; let c = false;
    for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j]; if ((a.y > py) !== (b.y > py) && px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) c = !c; }
    if (!c) continue;
    const u = ((Math.floor(px * sx + py * sy) % step) + step) % step, v = ((Math.floor(px * sx - py * sy) % step) + step) % step;
    if (u && v) continue;
    const i = y * PR.SW + x; PR.col[i] = !u && !v ? R.net.h : !u ? R.net.l : R.net.m; PR.id[i] = PR.cur;
  }
}

// the eel spear: an ash pole, a socket, five flat blunt teeth spread like a hand
const NN_POLE = 49;
function nnSpear(u, f, R, mud) {
  const b = NN_POLE - f, H0 = PR.h; if (mud > 0.5) PR.h = Math.min(PR.h, Math.max(1, 1 - PR.oy));          // (what is under the floor isn't seen)
  prPart(); prCap(u(-b), u(f), 1, 1.1, R.wood); for (let k = -b + 4; k < f; k += 7) prDot(u(k, -0.6), R.wood.h);
  prPart(); prCap(u(-b - 1), u(-b + 3), 1.2, 1.1, R.iron);
  for (const s of [-2, 2, -1, 1, 0]) {
    const r = u(f + 1, s * 0.5), m = u(f + 6, s * 3.5), t = u(f + 17 - Math.abs(s) * 1.5, s * 4.3);
    prPart(); prChain([r, m, t], [1, 1, 1.15], R.iron, 0.7); prLine(nnMix(m, t, 0.1), t, s <= 0 ? R.iron.h : R.iron.l, true);
  }
  prPart(); prCap(u(f - 2.5), u(f + 2.5), 1.6, 2.1, R.iron); prLine(u(f - 2, -1.4), u(f - 2, 1.4), R.iron.h, true);
  PR.h = H0;
}
// the trap: a long bottle of basketwork, its mouth up behind her shoulder, the eel looking out of it
function nnTrap(G, p, R, t) {
  const u = G.trap, al = p.eel, a = G.trapA + 180;
  if (al > 0.15) {
    const E = nnCurve(u(2), a + 22 + 8 * Math.sin(t * 1.3), 8, 3.1 * al, -0.25, 30, 0.9 + Math.sin(t * 2.1) * 0.35), n = E.length, h = E[n - 1], v = castAt(h, 6 + 10 * Math.sin(t * 0.9));
    prPart(); prChain(E, E.map((q, i) => lerp(2.3, 1.8, i / n)), R.eel); nnLine(E.map(q => nnOff(q, -0.8, -0.6)), R.eel.h, true);
    prPart(); prCap(v(-1), v(3.8), 2.1, 1.2, R.eel); prLine(v(0.5, -1), v(3.4, -0.8), R.eel.h, true); prDot(v(1, -0.8), R.cork.h); prLine(v(1.6, 1), v(4.4, 0.6), R.eel.d, true);
  }
  prPart(); prPoly([u(0, -4.6), u(3, -3.4), u(10, -5.4), u(19, -4.8), u(25, -2.2), u(25, 2.2), u(19, 4.8), u(10, 5.4), u(3, 3.4), u(0, 4.6)], R.wick, 0.9);
  for (let k = 1; k < 25; k += 2) for (let s = -6; s <= 6; s++) if ((s + (k >> 1)) & 1) prLine(u(k, s), u(k + 1, s), R.wick.d, true); else prLine(u(k, s), u(k, s + 0.5), s < 0 ? R.wick.h : R.wick.l, true);
  for (const k of [0, 9, 20]) { prPart(); prCap(u(k, k ? -5 : -4.4), u(k, k ? 5 : 4.4), 0.9, 0.9, R.wood); }
  const L = clamp(p.lid, 0, 1), q = castAt(u(-0.5, 4.6), G.trapA - 90 + 105 * Math.max(L, al > 0.15 ? 0.75 : 0)); prPart(); prCap(q(0), q(8.6), 1.3, 1, R.wick); prLine(q(1, -0.6), q(8, -0.6), R.wick.h, true);          // (its lid, on a thong)
}

// ---------------------------------------------------------------- poses (x+ toward the party)
const NN_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 6, fb: -5, lean: -1, tip: 0, rHx: -10, rHy: -20, wa: -86, sf: 30, lHx: 12, lHy: -21, two: 0, lk: 9, lf: 0, net: 1, bun: 0, bs: 0, tr: 0, lid: 0, eel: 1, mud: 0, mend: 0, rat: 0, hip: 0, wrp: 0, go: 0, gait: 0, run: 0 });
const nnP = (o, from = NN_BASE) => Object.assign({}, from, o);
const NN_POSES = (function () {
  const P = { idle: nnP({}) };
  P.home = P.idle;
  P.walkHome = nnP({ adv: 0, go: 1, run: 1, lean: -2, drop: 1 });

  // ---- Cast: the net off her shoulder; swung low, back, and right back with her shoulders turned after it; then her whole body
  // comes round and it leaves her hand. She pulls the rope tight, and takes the net in again hand over hand
  P.caTake = nnP({ lean: -3, tip: 10, drop: 1, lHx: -5, lHy: -36, lf: 1, wa: -92, sf: 27 });
  P.caLow = nnP({ lean: -6, tip: 4, drop: 4, ff: 9, fb: -10, lHx: -11, lHy: -15, lf: 1, net: 0, bun: 1, bs: -30, wa: -104, sf: 25, rHx: -13, rHy: -22 });
  P.caFore = nnP({ lean: 5, tip: 2, drop: 5, ff: 12, fb: -10, lHx: 17, lHy: -17, lf: 1, net: 0, bun: 1, bs: 48, wa: -112, sf: 22, rHx: -13, rHy: -23 });
  P.caWind = nnP({ lean: -13, tip: -2, drop: 6, ff: 13, fb: -12, ffy: 2, lHx: -15, lHy: -24, lf: 1, net: 0, bun: 1, bs: -84, wa: -128, sf: 20, rHx: -15, rHy: -24 });
  P.caFling = nnP({ lean: 8, tip: -8, drop: 6, ff: 17, fb: -15, lHx: 17, lHy: -39, lf: 1, net: 0, bun: 1, bs: 92, wa: -150, sf: 17, rHx: -15, rHy: -27 });
  P.caLet = nnP({ bun: 0 }, P.caFling);
  P.caOpen = nnP({ lean: 6, tip: -8, drop: 6, lHx: 19, lHy: -38, wa: -154, rHy: -29 }, P.caLet);
  P.caWatch = nnP({ lean: 3, tip: -4, drop: 5, lHx: 16, lHy: -31, wa: -146 }, P.caLet);
  P.caWatchB = nnP({ lean: 1, tip: 0, lHx: 15, lHy: -28, wa: -138 }, P.caWatch);
  P.caPull = nnP({ lean: -14, tip: 2, drop: 9, ff: 15, fb: -9, lHx: -3, lHy: -22, lf: 1, net: 0, wa: -118, sf: 22, rHx: -15, rHy: -22 });
  P.caPullF = nnP({ lean: -10, drop: 7 }, P.caPull);
  P.caHand = nnP({ lean: 3, tip: 8, drop: 4, ff: 11, fb: -8, lHx: 16, lHy: -22, lf: 1, net: 0, wa: -104, sf: 25, rHx: -12, rHy: -21 });
  P.caHandB = nnP({ lean: -5, tip: 10, drop: 4, ff: 11, fb: -8, lHx: -2, lHy: -20, lf: 1, net: 0, bun: 0.7, bs: 34, wa: -98, sf: 26, rHx: -12, rHy: -21 });
  P.caUp = nnP({ lean: -5, tip: 12, drop: 1, lHx: -6, lHy: -36, lf: 1, net: 1, wa: -92, sf: 28 });

  // ---- Haul: over to them; the rope up off the floor and round her hips; backwards, all her weight on it, three heaves; then
  // one hand lets go, and the spear's fan comes up into the first of them and flat across the second
  P.haWalk = nnP({ adv: 1.16, go: 1, run: 1, lean: 4, drop: 2, tip: 4 });
  P.haGrab = nnP({ adv: 1.16, lean: 18, tip: 12, drop: 13, ff: 13, fb: -8, lHx: 16, lHy: -18, lf: 1, wa: -70, sf: 27, rHx: -7, rHy: -25 });
  P.haWrap = nnP({ adv: 1.12, lean: -3, tip: 6, drop: 4, ff: 9, fb: -9, lHx: -2, lHy: -19, lf: 1, hip: 1, wa: -74, sf: 27, rHx: -8, rHy: -24 });
  const pull = (adv, o) => nnP(Object.assign({ adv, go: 0.75, run: 1, lean: -18, tip: 10, drop: 9, ff: 15, fb: -3, lHx: 11, lHy: -19, lf: 1, hip: 1, wa: -62, sf: 26, rHx: 5, rHy: -24 }, o));
  P.ha1 = pull(1.02); P.ha2 = pull(0.91, { lean: -21, drop: 11, tip: 14 }); P.ha3 = pull(0.8, { lean: -19, drop: 10 });
  P.haLow = nnP({ adv: 0.8, lean: -13, tip: 8, drop: 11, ff: 15, fb: -9, lHx: 9, lHy: -20, hip: 1, wa: 24, sf: 21, rHx: -8, rHy: -20, lf: 1 });
  P.haDrive = nnP({ adv: 0.84, lean: 3, tip: -4, drop: 6, ff: 16, fb: -11, lHx: -4, lHy: -20, hip: 1, wa: -24, sf: 25, rHx: 14, rHy: -27 });
  P.haDriveF = nnP({ adv: 0.84, lean: -1, tip: -12, drop: 3, lHx: -6, lHy: -21, wa: -52, rHx: 13, rHy: -33 }, P.haDrive);
  P.haOver = nnP({ adv: 0.84, lean: -8, tip: -8, drop: 2, ff: 14, fb: -11, hip: 0.4, wa: -118, sf: 24, rHx: -3, rHy: -44, two: 1, lk: -13, lf: 1 });
  P.haSlap = nnP({ adv: 0.86, lean: 10, tip: 8, drop: 8, ff: 18, fb: -13, hip: 0, wa: 14, sf: 26, rHx: 15, rHy: -29, two: 1, lk: -13, lf: 1 });
  P.haSlapF = nnP({ adv: 0.86, lean: 13, tip: 12, drop: 10, wa: 32, rHx: 13, rHy: -24 }, P.haSlap);
  P.haDrop = nnP({ adv: 0.84, lean: 0, drop: 3, tip: 2, ff: 9, fb: -7, wa: -50, sf: 28, rHx: -6, rHy: -23 });
  // (the rope is cut while she leans on it: over backwards, and down)
  P.haTip = nnP({ adv: 0.78, lean: -22, tip: -22, drop: 9, ff: 19, ffy: 9, fb: 7, fby: 2, lHx: 16, lHy: -42, lf: 1, wa: -112, sf: 27, rHx: -13, rHy: -40, rat: 1, lid: 0.6 });
  P.haSit = nnP({ adv: 0.7, lean: -11, tip: 12, drop: 20, ff: 20, ffy: 3, fb: 15, lHx: -9, lHy: -21, wa: -50, sf: 27, rHx: -13, rHy: -22, rat: 1, lid: 1 });
  P.haSitB = nnP({ adv: 0.7, lean: -5, tip: 2, drop: 18.5, ff: 18, fb: 13, rat: 0.6, lid: 0.2 }, P.haSit);
  P.nnSat = nnP({ adv: 0, lean: 1, tip: 16, drop: 19, ff: 18, fb: 13, lHx: 13, lHy: -24, wa: -66, sf: 27, rHx: -11, rHy: -23 });
  P.nnSat.go = 0;

  // ---- Gig: both hands on the pole; a step and a stab, three times; the last goes deep, she sinks her weight on the pole, and
  // the fan comes up out of the floor
  const gi = o => nnP(Object.assign({ adv: 1, two: 1, lk: 11, lf: 1, lean: 5, tip: 12, drop: 4, ff: 11, fb: -10 }, o));
  P.giUp1 = gi({ adv: 0.5, go: 1, run: 1, rHx: 4, rHy: -41, wa: 58, sf: 22, lean: 0 });
  P.giIn1 = gi({ adv: 0.54, rHx: 10, rHy: -27, wa: 58, sf: 21, drop: 7, lean: 10, mud: 1 });
  P.giUp2 = gi({ adv: 0.76, go: 1, run: 1, rHx: 5, rHy: -42, wa: 54, sf: 22, lean: 1 });
  P.giIn2 = gi({ adv: 0.79, rHx: 11, rHy: -27, wa: 54, sf: 21, drop: 7, lean: 11, mud: 1 });
  P.giUp3 = gi({ adv: 0.97, go: 1, run: 1, rHx: 4, rHy: -46, wa: 50, sf: 23, lean: -4, tip: 6 });
  P.giIn3 = gi({ adv: 1, rHx: 13, rHy: -23, wa: 46, sf: 23, drop: 9, lean: 13, tip: 18, mud: 1, ff: 14, fb: -12 });
  P.giDeep = gi({ rHx: 12, rHy: -23, wa: 38, sf: 27, drop: 11, lean: 12, tip: 16, mud: 1, ff: 14, fb: -12 });
  P.giLean = gi({ rHx: 8, rHy: -26, wa: 33, sf: 29, lk: -10, drop: 15, lean: 4, tip: 8, mud: 1, ff: 15, fb: -13 });
  P.giHeave = gi({ rHx: 11, rHy: -25, wa: -30, sf: 25, lk: -13, drop: 5, lean: -9, tip: -10, ff: 16, fb: -12, rat: 0.6 });
  P.giHeaveF = gi({ rHx: 10, rHy: -29, wa: -56, sf: 25, lk: -13, drop: 2, lean: -13, tip: -16, ff: 15, fb: -11, rat: 0.4 });
  P.giDown = gi({ rHx: -2, rHy: -24, wa: -60, sf: 28, two: 0, lf: 0, drop: 3, lean: 0, tip: 4, ff: 9, fb: -7 });

  // ---- Loose Eel: bent over so the trap points at them; a slap on its side; the eel goes; two fingers and a whistle; she bends
  // and it goes back in
  P.eeTurn = nnP({ lean: 9, tip: -6, drop: 5, ff: 11, fb: -8, tr: 18, lHx: 6, lHy: -24, wa: -80 });
  P.eeCock = nnP({ lean: 12, tip: -10, drop: 7, ff: 12, fb: -9, tr: 26, lHx: -20, lHy: -14, wa: -78, sf: 28 });
  P.eeThump = nnP({ lean: 17, tip: -12, drop: 8, ff: 13, fb: -10, tr: 44, lHx: -15, lHy: -29, wa: -74, sf: 28, lid: 1, rat: 0.7 });
  P.eeOut = nnP({ eel: 0 }, P.eeThump);
  P.eeOutF = nnP({ lean: 10, tip: -10, drop: 6, tr: 24, eel: 0, lid: 0.8, lHx: -8, lHy: -24, ff: 12, fb: -9 });
  P.eeWatch = nnP({ lean: 2, tip: -6, drop: 2, tr: 6, eel: 0, lid: 0.6, lHx: 10, lHy: -23, ff: 8, fb: -6 });
  P.eeCall = nnP({ lean: -3, tip: -10, drop: 0, eel: 0, lid: 0.6, lHx: 9, lHy: -44, lf: 1 });
  P.eeOpen = nnP({ lean: 13, tip: -8, drop: 7, tr: 34, eel: 0, lid: 1, lHx: 4, lHy: -20, ff: 12, fb: -9 });
  P.eeCatch = nnP({ lean: 7, tip: 2, drop: 9, tr: 10, eel: 0.3, lid: 0.8, lHx: 2, lHy: -18, ff: 12, fb: -9, rat: 0.8 });
  P.eeCatchF = nnP({ lean: -3, tip: 8, drop: 2, tr: -3, eel: 0.5, lid: 0.1, lHx: -8, lHy: -33, ff: 8, fb: -6 });

  // ---- arriving, and falling
  P.arWade = nnP({ go: 1, run: 1, lean: 5, drop: 3, tip: 6, net: 0, bun: 1, bs: -20, lHx: -6, lHy: -18 });
  P.arShake = nnP({ lean: -7, tip: -4, drop: 1, net: 0, bun: 1, bs: -50, lHx: 4, lHy: -42, lf: 1 });
  P.arSnap = nnP({ lean: 8, tip: 6, drop: 6, ff: 11, net: 0, bun: 1, bs: 62, lHx: 18, lHy: -24, lf: 1 });
  P.arUp = nnP({ lean: -5, tip: 10, drop: 1, net: 0.7, bun: 0.3, bs: 10, lHx: -6, lHy: -36, lf: 1 });
  P.flJolt = nnP({ lean: -12, tip: -18, drop: 5, ff: 10, fb: -10, rat: 1, lid: 0.5, lHx: 6, lHy: -34 });
  P.flKnee = nnP({ lean: 6, tip: 10, drop: 12, ff: 9, fb: -12, net: 0.2, wrp: 0.35, lHx: 4, lHy: -30, wa: -70, sf: 24, rHx: -6, rHy: -22 });
  P.flWrap = nnP({ lean: 5, tip: 18, drop: 16, ff: 10, fb: -9, net: 0, wrp: 0.9, lHx: 8, lHy: -27, lf: 1, wa: -40, sf: 22, rHx: -10, rHy: -22 });
  P.flDown = nnP({ lean: 17, tip: 44, drop: 21, ff: 12, fb: -8, net: 0, wrp: 1, lHx: 9, lHy: -22, wa: -4, sf: 18, rHx: -12, rHy: -22, lid: 1 });
  P.flStill = nnP({ lean: 19, tip: 52, drop: 22 }, P.flDown);
  P.flGone = nnP({ eel: 0 }, P.flStill);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
function nnRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // wading: the knee comes up high, the foot goes down flat, and she drops onto it
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 1 + 12 * s, go); q.fb = lerp(p.fb, 1 - 12 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 6; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 6;
    q.drop = p.drop + go * 2.6 * Math.abs(s); q.lean = p.lean + go * 1.6 * s; q.tip = p.tip + go * 2 * Math.abs(s);
  }
  const G = castRig(NNK, q); G.p = q; G.u = castAt(G.hand, p.wa);
  if (p.two > 0) { const h = G.u(p.lk); G.handL = nnMix(G.handL, h, smooth(clamp(p.two, 0, 1))); }
  const fit = (s, h) => { const d = Math.hypot(h.x - s.x, h.y - s.y), m = 20.5; return d > m ? nnMix(s, h, m / d) : h; };
  G.handL = fit(G.sL, G.handL);
  G.elR = bwElbow(G.sR, G.hand, 10.5, 10.5); G.elL = bwElbow(G.sL, G.handL, 10.5, 10.5);
  G.trapA = 102 + p.tr + q.lean * 0.6; G.trap = castAt({ x: G.sR.x - 9, y: G.sR.y - 7 }, G.trapA);
  G.mouth = G.trap(-1); G.point = G.u(p.sf + 15); G.hips = { x: G.lean * 0.1, y: G.hipY - 2 };
  return G;
}
function nnArm(s, e, h, W, R) {
  prPart(); prCap(s, e, 2.5, 2.2, W); prPart(); prCap(e, h, 2.2, 1.7, W);
  prPart(); prCap(nnMix(e, h, 0.72), nnMix(e, h, 0.86), 2.1, 2.1, R.wader); prPart(); prEll(h, 1.6, 1.5, R.skin);
}
// the net gathered in her hand: a wet bag of mesh that swings, its corks and leads along the bottom
function nnBundle(G, p, R) {
  const k = clamp(p.bun, 0, 1), a = 90 - p.bs, u = castAt(G.handL, a), L = 26 * k, w = 7 * k, sw = clamp(-p.bs / 90, -1, 1) * 3, floor = y => Math.min(y, 1.5);
  const P = [u(0, -1), u(L * 0.35, -w * 0.55 + sw * 0.3), u(L * 0.75, -w + sw), u(L, -w * 0.5 + sw * 1.4), u(L * 1.06, w * 0.2 + sw * 1.6), u(L * 0.96, w * 0.8 + sw * 1.3), u(L * 0.7, w + sw * 0.8), u(L * 0.35, w * 0.6), u(0, 1)].map(q => ({ x: q.x, y: floor(q.y) }));
  prPart(); prPoly(P, R.oilF, 0.8); nnMesh(P, R, 4, 1, 0.8);
  for (const i of [2, 4, 6]) nnCork(P[i], R, 1.8); for (const i of [3, 5]) nnLead(nnOff(P[i], 0, 1), R);
}

// ---------------------------------------------------------------- how she stands, mends, checks the trap, is struck
ART.netter = {
  rest: 'idle', facing: 'left', poses: NN_POSES, mass: 1.15, stride: 22, stepSfx: 'nnStep', noSwing: true, hitY: 28, hitX: 8, front: 8, tall: 62, face: { x: 1, y: -42 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 8, tip: p.tip - 14, drop: p.drop + 3, rat: 1, lHx: p.lHx + 3, lHy: p.lHy - 8, lid: 0.5 }),
  // Standing by: she finds a hole in the net, lifts it to her teeth and ties it off, two tugs. Aimed at: the hood comes up. After
  // a blow of hers lands she reaches back and checks that the trap is still shut.
  idle(p, t, id, c) {
    castBreath(p, t, id);
    const v = c && c.nnV, T = (t + id * 3.1) % 12, k = c && (c.aimed || c.stance === 'nnSat') ? 0 : castBump(T, 3.4, 7.2, 0.5, 0.5), tug = castBump(T, 5.2, 5.5, 0.1, 0.15) + castBump(T, 5.95, 6.25, 0.1, 0.15);
    const s = v ? t - (v.nnCheck || -9) : 9, ck = s > 0 && s < 1.5 ? castBump(s, 0.15, 1.45, 0.28, 0.3) : 0, pat = ck ? Math.max(0, Math.sin((s - 0.5) * 15)) * castBump(s, 0.5, 1.1, 0.08, 0.08) : 0;
    p.eel += 0.12 * Math.sin(t * 0.8 + id) - 0.1;
    if (c && c.stance === 'nnSat') { p.tip += 4 * Math.sin(t * 2.2); p.lHx += 1.5 * Math.sin(t * 2.2 + 1); return; }
    p.lean += 0.7 * Math.sin(t * 1.5 + id);
    const m = k * (1 - ck); p.mend = m; p.lf = Math.max(p.lf, m > 0.2 ? 1 : 0);
    p.lHx = lerp(p.lHx, 9 + 3 * tug, m); p.lHy = lerp(p.lHy, -41 + 2 * tug, m); p.tip += (12 - 12 * tug) * m; p.lean += 1.5 * m;
    if (ck) { p.lHx = lerp(p.lHx, -15, ck); p.lHy = lerp(p.lHy, -30 + 2.5 * pat, ck); p.lean -= 2 * ck; p.tip -= 8 * ck; p.eel = lerp(p.eel, 0.35 - 0.15 * pat, ck); p.lid = 0.15 * pat; }
    if (c && c.aimed) { p.tip -= 12; p.lean -= 2; p.lHx -= 3; p.lHy -= 4; }
  },
  // Haul: both of them come with the rope
  carryOf(v, t, a) { const x = nnDragOf(v, t, a); return x ? { x, y: 0 } : a.id === 'nnEel' ? nnThrown(v, t, a) : null; },
  hitFx(v, t, dir, k, c) {
    Fx.kind('nnDrops', { x: c.x, y: c.y, fy: v.u.y, n: 4 + Math.round(5 * k), sp: 70, dir, t0: t, life: 0.8, seed: Math.floor(t * 41) & 255 }); Sfx.play('nnRattle', 0);
  },
  draw(p, st, o = {}) {
    const ch = castRamps(NNK), R = NNK.R, G = nnRig(p), q = G.p, t = st.t || 0, y = G.hipY, sx = G.sR.x, sy = G.sR.y, rj = i => (p.rat > 0.05 ? Math.sin(t * 46 + i * 2.4) * 1.5 * p.rat : 0);
    prBegin(-95, -110, 100, 22);
    nnTrap(G, p, R, t);
    const front = p.lf > 0.5; if (!front) nnArm(G.sL, G.elL, G.handL, R.oilF, R);
    // waders: baggy to the chest, creased at the knee, wet below it
    for (const [L, W] of [[G.back, R.waderF], [G.front, R.wader]]) {
      prPart(); prChain([L.H, L.K, L.F], [3.3, 2.9, 2.7], W); prStrokes(W, 1.2, { len: 5, wid: 1, seed: 8, clump: 0.2 });
      prLine(nnOff(L.K, -2.5, 1), nnOff(L.K, 2, 2), W.d, true); prLine(nnOff(L.K, -2, 3.4), nnOff(L.K, 2, 4), W.d, true);
      prLine(nnOff(L.F, -2.4, -4), nnOff(L.F, 2.6, -4.6), R.water.l, true); prLine(nnOff(L.F, -2.2, -2), nnOff(L.F, -1.8, 0), W.h, true);
      prPart(); prCap(nnOff(L.F, -1, 0.6), nnOff(L.F, 4, 0.8), 1.9, 1.6, W); prLine(nnOff(L.F, -2, 2), nnOff(L.F, 5, 2), W.d, true); prDot(nnOff(L.F, 3.4, -0.6), W.h);
    }
    // the coat's tails, hung with net: mesh over oilskin, floats and leads sewn along the hem. They swing after her
    const b = clamp(-q.lean * 0.55 - 5 * clamp(p.go, 0, 1), -10, 9), up = Math.abs(b) * 0.25, fl = Y => Math.min(Y, -1), w = Math.max(0, p.drop - 12) * 0.5;
    const H = [{ x: -11 + b - w, y: fl(y + 9 - up) }, { x: -5 + b * 0.8 - w * 0.5, y: fl(y + 11 - up) }, { x: b * 0.6, y: fl(y + 9) }, { x: 5 + b * 0.5, y: fl(y + 10 - up * 0.5) }, { x: 9 + b * 0.4, y: fl(y + 7) }], T = [{ x: -5, y: y - 3 }, { x: 6, y: y - 3 }, H[4], H[3], H[2], H[1], H[0]];
    prPart(); prPoly(T, R.oil, 0.7); prStrokes(R.oil, 1.6 - b * 0.06, { len: 8, wid: 1, seed: 12, clump: 0.2 }); nnMesh(T, R, 5, 0.8, 0.9);
    H.forEach((h, i) => (i % 2 ? nnLead(nnOff(h, rj(i) * 0.6, 1.4), R) : nnCork(nnOff(h, rj(i), 1 + rj(i + 3) * 0.5), R, 1.8)));
    castTorso(NNK, G, NN_TORSO, ch);
    const N = [-3, 0, 3, 6].map((x, i) => ({ x: G.lean * 0.8 + x - 1 + rj(i), y: sy + 3 + Math.sin((i + 0.5) / 4 * Math.PI) * 3.4 })); nnLine(N, R.net.d); for (const h of N) nnCork(h, R, 1.3);          // (floats strung round her neck)
    prPart(); prArtRot(NN_HEAD, ch, G.headX - 2, G.headY - 3, Math.round(q.tip / 8) * 8, G.headX + 8, G.headY + 16);
    if (p.net > 0.05) {
      // the net, wet and heavy, folded over the near shoulder and trailing behind her to the floor
      const k = clamp(p.net, 0, 1), dy = G.drop, P = [[4, -1], [5, 5], [1, 9], [-2, 17], [-4, 25 - dy], [-8, 31 - dy], [-17 - b * 0.3, 32 - dy], [-20 - b * 0.3, 29 - dy], [-13, 25 - dy], [-10, 14], [-8, 4], [-4, -2]].map(([x, Y]) => ({ x: sx + x * lerp(0.5, 1, k), y: Math.min(sy + Y * k, 1) }));
      prPart(); prPoly(P, R.oilF, 0.8); nnMesh(P, R, 4, 1, 0.8);
      for (const i of [2, 3, 4, 6, 7]) nnCork(nnOff(P[i], rj(i), 0), R, 1.9); for (const i of [9, 8, 10]) nnLead(P[i], R);
      if (p.mend > 0.1) {          // (a corner of it up at her teeth)
        const h = G.handL, M = [nnOff(h, 1, 0), nnOff(h, -1, 5), { x: lerp(h.x, sx, 0.5), y: lerp(h.y, sy, 0.5) + 9 }, { x: sx + 2, y: sy + 8 }, { x: sx + 3, y: sy }, { x: lerp(h.x, sx, 0.5), y: lerp(h.y, sy, 0.5) + 2 }];
        prPart(); prPoly(M, R.oilF, 0.6); nnMesh(M, R, 4, 1, 0.8); nnCork(M[2], R, 1.7);
      }
    }
    nnSpear(G.u, p.sf, R, p.mud);
    if (p.bun > 0.12) nnBundle(G, p, R);
    if (front) nnArm(G.sL, G.elL, G.handL, R.oilF, R);
    nnArm(G.sR, G.elR, G.hand, R.oil, R);
    if (p.wrp > 0.05) {          // the net pulled round the whole of her: over the shoulders first, then down to the floor
      const k = clamp(p.wrp, 0, 1), hx = G.headX + 7, hy = G.headY, bot = lerp(sy + 8, 1, k), P = [{ x: hx - 5, y: hy + 1 }, { x: hx + 4, y: hy }, { x: hx + 10, y: hy + 8 }, { x: hx + 11, y: lerp(hy + 14, bot, 0.6) }, { x: Math.max(hx + 8, 12 * k), y: bot }, { x: 2, y: bot + 1 }, { x: -13 * k - 4, y: bot }, { x: -16, y: lerp(sy, bot, 0.5) }, { x: sx - 9, y: sy - 3 }].map(h => ({ x: h.x, y: Math.min(h.y, 1) }));
      prPart(); nnMesh(P, R, 5, 1, 0.9); nnLine(P.concat(P[0]), R.net.l); for (const i of [0, 2, 4, 6, 8]) nnCork(P[i], R, 1.8); for (const i of [3, 5, 7]) nnLead(P[i], R);
    }
    sprKeep(st, true, o.tint, '#d8e0c8');
  },
};
smoothArt(ART.netter, { lag: { bs: 0.07, tr: 0.03 }, hold: { lean: 0.5, drop: 0.4, tip: 1.2 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.netter = { slant: 0, line: '#0a0f0c', drop: '#3a2410', fill: ['#fff2d0', '#ffc676', '#f08a2a', '#9a4a12', '#33200e'] };
// how far Haul has dragged them by now: 0 .. 1, in three heaves, with hers
const NN_HEAVE = [[1.34, 0.4], [1.78, 0.42], [2.22, 0.38]];
const nnHeave = s => NN_HEAVE.reduce((n, [a, d]) => n + easeOut(clamp((s - a) / d, 0, 1)) / 3, 0);
const NN_CLOSE = 45;          // (how far in front of her they end up)
function nnDragOf(v, t, a) {
  if (a.id !== 'nnHaul' || v.u.side !== 'hero' || !a.blows.length) return 0;
  if (a.nnWith === undefined) { const F = View.F; a.nnWith = [...new Set(a.blows.map(b => b.tgt || a.target))]; if (F) { const S = View.strikeAt(a), x = lerp(a.actor.x, S.x, 0.84); a.nnGo = a.nnWith.map((h, i) => Math.max(0, x + View.dirOf(a.actor) * (NN_CLOSE + 13 * i) - h.x)); } }
  const i = a.nnWith.indexOf(v.u); if (i < 0) return 0;
  const L = a.blows[a.nnSat ? 0 : Math.min(i, a.blows.length - 1)].L, over = a.done && t > a.lastL + 0.1 ? t - a.lastL - 0.1 : 0, back = over ? smooth(clamp(over / 0.55, 0, 1)) : 0;
  return Math.round(a.nnGo[i] * nnHeave(Math.min(t, L) - a.t0) * (1 - back));
}
// Loose Eel: off their feet, and down
function nnThrown(v, t, a) {
  const b = a.blows[0], s = b ? t - b.L : -1; if (s < 0 || s > 0.6 || b.grade === 'clean' || !b.grade) return null;
  const A = b.grade === 'good' ? 3 : 9; return { x: 0, y: Math.round(s < 0.3 ? -A * Math.sin(Math.PI * s / 0.3) : 3 * (1 - smooth((s - 0.3) / 0.3))) };
}
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) {
    const c = ic0.call(this, v), a = this.F && this.F.act;
    if (v.u.kind === 'netter') c.nnV = v;
    // (dragged along: they dig their heels in)
    if (a && a.id === 'nnHaul' && v.u.side === 'hero' && !a.done && v.art.poses.bracing && a.nnWith && a.nnWith.includes(v.u) && this.F.t > a.t0 + 1.2) { c.stance = 'bracing'; c.braced = true; }
    return c;
  };
}
