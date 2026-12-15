'use strict';
// Three looks for THE OUTRIDER (plan 56 section 3; area 2 act 1, the steppe), for the user to pick from before any animating.
// The only mounted fighter in the game: rider and horse are one sprite here, the horse drawn in code with its own build
// (barrel, long neck, head, four legs jointed like a horse's: elbow and knee in front, stifle and hock behind).
// All three: ash-grey and black, ONE accent of sky blue. Rest pose (orA) and action pose (orAs) for each.
//  A · THE LANCER: long coat split for riding, one long braid, a lance twice her height with a blue pennant. A heavy
//      dark horse with feathered feet. Action: a pass at the gallop, the lance couched level.
//  B · THE COURIER: light leathers, goggles pushed up, a scarf, a short spear across her knees, a coiled rope. A lean pale
//      horse with a blue saddle blanket. Action: at the gallop, the rope's loop swung over her head (the Rope).
//  C · THE HORSE-LORD: fur collar, lamellar plates, a helm with a tall blue crest, a long glaive. A broad shaggy steppe
//      horse in a plated blanket, its head low like a bull's. Action: the Rear, both front hooves up over the party.

const OR_R = {
  // her
  coat: ['#0a0a0c', '#18181c', '#2a2a30', '#46464e'], coatF: ['#060608', '#101014', '#1c1c22', '#2e2e36'],
  hide: ['#120e0c', '#261e1a', '#3e322a', '#5e4e42'], hideF: ['#0a0807', '#181311', '#28201b', '#3c322a'],
  leg: ['#0c0c0e', '#1a1a1e', '#2c2c32', '#44444c'], legF: ['#08080a', '#121216', '#1e1e24', '#30303a'],
  boot: ['#0a0807', '#1a1412', '#2e2420', '#4a3c34'], leather: ['#140e0a', '#2c2018', '#463428', '#6a5240'],
  iron: ['#0e1014', '#24282e', '#444a54', '#7c8490'], steel: ['#2a2e36', '#626a76', '#a0a8b4', '#e0e6ee'],
  wood: ['#160f0a', '#2e2016', '#4a3624', '#6c523a'], skin: ['#4a2c22', '#8a5a42', '#bc8a66', '#dcae88'],
  sky: ['#16324e', '#2a6496', '#58a0d2', '#a4d8f4'], scarf: ['#2c2c32', '#4c4c54', '#727280', '#9a9aa6'],
  fur: ['#1a1612', '#342c24', '#54483a', '#7c6c58'], rope: ['#2e2418', '#54442e', '#7e6a4a', '#a8926c'],
  plate: ['#0c0e12', '#1e2228', '#363c46', '#5e6674'],
  dust: ['#3a3026', '#5e5040', '#867460', '#ac9a82'],
  // the horses
  hA: ['#0a0708', '#181111', '#2a1e1c', '#44342e'], hAF: ['#060405', '#0e0a0a', '#1a1312', '#2a201c'],
  mA: ['#050406', '#0e0c10', '#1c1a20', '#34323a'], feath: ['#383840', '#5c5c66', '#84848e', '#aaaab4'],
  hB: ['#46484e', '#72767e', '#9a9ea6', '#bcc0c8'], hBF: ['#30323a', '#50545c', '#6e727c', '#8a8e98'],
  mB: ['#222428', '#3c3e44', '#5c5e66', '#80828c'],
  hC: ['#12100e', '#26211c', '#3e362c', '#5e5242'], hCF: ['#0a0908', '#171411', '#262019', '#383026'],
  mC: ['#0a0807', '#181410', '#2a241c', '#40382c'],
  hoof: ['#0a0908', '#1c1a18', '#34302c', '#544e48'],
};
const OR_PAL = {
  1: '#0c0c10', 2: '#1c1c22', 3: '#30303a', 4: '#4e4e5a',                                  // hair: ash-black
  a: '#5a3428', s: '#9a6a4e', S: '#c4946e', T: '#e0b28c', e: '#0c0808', i: '#58a0d2', r: '#8e4a44',
  c: '#0a0a0c', C: '#18181c', d: '#2a2a30', D: '#46464e', k: '#141418', K: '#2c2c34',
  b: '#1e1610', B: '#463428', g: '#7c8490', u: '#2a6496', U: '#58a0d2',
  q: '#2c2c32', Q: '#4c4c54', P: '#727280',
};

// ---------------------------------------------------------------- small helpers
const orRot = (c, deg) => { const a = deg * D2R, co = Math.cos(a), si = Math.sin(a); return p => ({ x: c.x + (p.x - c.x) * co - (p.y - c.y) * si, y: c.y + (p.x - c.x) * si + (p.y - c.y) * co }); };
const orV = (x, y) => ({ x, y });
// a leg from top, each segment [length, degrees from straight down, + toward the front]; radii at each joint
function orLegPts(top, segs) { const P = [top]; let p = top; for (const [L, a] of segs) { p = { x: p.x + Math.sin(a * D2R) * L, y: p.y + Math.cos(a * D2R) * L }; P.push(p); } return P; }

// a drifting body of dust: a few rolled lobes merged, lit from the upper left, the edge broken
function orDust(lobes, R, seed = 1) {
  const B = lobes.reduce((b, [x, y, r]) => [Math.min(b[0], x - r), Math.min(b[1], y - r), Math.max(b[2], x + r), Math.max(b[3], y + r)], [1e9, 1e9, -1e9, -1e9]), [x0, y0, x1, y1] = prBox(...B);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * PR.SW + x; if (PR.col[i]) continue;
    const px = x + 0.5 + PR.ox, py = y + 0.5 + PR.oy, wx = px + 1.6 * Math.sin(py * 0.55 + seed), wy = py + 1.4 * Math.sin(px * 0.5 + seed * 2);
    let f = 0, gx = 0, gy = 0;
    for (const [lx, ly, r0] of lobes) { const r = r0 * 1.45, dx = (wx - lx) / r, dy = (wy - ly) / r, z = 1 - dx * dx - dy * dy; if (z > 0) { f += z * z; gx += dx * z / r; gy += dy * z / r; } }
    if (f < 0.3 || py > 1) continue;
    const j = hash2(Math.floor(px) >> 1, Math.floor(py) >> 1, seed); if (f < 0.45 && j < 0.55) continue;
    const l = -(gx * 0.5 + gy * 0.8) * 4.4 + Math.min(0.5, f * 0.3) + (j - 0.5) * 0.1;
    PR.col[i] = l > 0.82 ? R.dust.h : l > 0.42 ? R.dust.l : l > 0.02 ? R.dust.m : R.dust.d; PR.id[i] = SMEAR;
  }
}
// clods of earth thrown up behind the hooves
function orClods(at, n, R, seed) { for (let i = 0; i < n; i++) { const p = orV(at.x - 3 - 16 * hash2(i, seed, 1), at.y - 2 - 9 * hash2(i, seed, 2)); rbSpeck(p, i % 3 ? R.dust.d : R.leather.m, hash2(i, seed, 3) < 0.3 ? 1 : 0); } }

// ---------------------------------------------------------------- the horse
// S: { coat, coatF, mane, w (build: how thick), feath (feathered feet), shag (a shaggy coat), long (body length) }
// o: { rot (degrees, - rears the nose up), pv (the point it turns about), dx, dy, nk (neck bent down, degrees), hk (head tucked),
//      legs: { nf, ff, nh, fh } each [a0, a1, a2, a3] (degrees from down) and world: true for hinds set against the floor,
//      tail: 'hang' | 'stream' | 'sweep', mane: 'hang' | 'stream' }
// Local frame: faces +x, the floor at y 0, the saddle's middle over x 0. Returns where the saddle sits and the bit.
function orHorse(S, R, o) {
  const sc = S.sc || 1.3, w = (S.w || 1) * sc, L = S.long || 1, rot = o.rot || 0, pv = o.pv || orV(0, 0), Tb = orRot(orV(pv.x * sc, pv.y * sc), rot), T = q => { const p = Tb(orV(q.x * sc, q.y * sc)); return orV(p.x + (o.dx || 0), p.y + (o.dy || 0)); };
  const X = x => x * L;
  // (the neck a little longer than the body's frame gives, the head a fifth bigger about the poll: a horse's head is long)
  const nb = orV(X(12), -27), poll = orV(X(12) + 11, -44), str = (c, k) => q => orV(c.x + (q.x - c.x) * k, c.y + (q.y - c.y) * k);
  const NS = str(nb, 1.14), HS = str(poll, 1.22), NK = q => orRot(nb, o.nk || 0)(NS(q)), HK = q => orRot(poll, o.hk || 0)(HS(q)), Tn = q => T(NK(q)), Th = q => T(NK(HK(q)));
  const C = R[S.coat], CF = R[S.coatF], M = R[S.mane], H = R.hoof;
  const foreTop = orV(X(12), -21.5), hindTop = orV(X(-12), -23);
  const FORE = [6, 7.5, 6, 2.4], HIND = [7.5, 8, 7, 2.4];
  const leg = (top, lens, ang, rad, Cc, far, world) => {
    const a = world ? ang.map(v => v + rot) : ang, P = orLegPts(top, lens.map((l, i) => [l, a[i]])).map(T).map(q => far ? orV(q.x + 1.5, q.y - 1.2) : q);
    prPart(); prChain(P, rad.map(r => r * w), Cc);
    prEll(P[2], rad[2] * w + 0.5, rad[2] * w + 0.4, Cc);                                     // (the knee or the hock)
    prEll(P[3], rad[3] * w + 0.45, rad[3] * w + 0.35, Cc);                                   // (the fetlock)
    const h = (world ? ang[3] : a[3] + rot) - 30, F = P[4], hr = orRot(orV(0, 0), -h);
    if (S.feath) { prPart(); prNoRim(); const fr = orRot(orV(0, 0), -h); prPoly([orV(-1.6, -5.2), orV(1.6, -5.2), orV(2.9, -0.4), orV(1, 0.9), orV(-1.4, 1), orV(-2.8, -0.2)].map(q => { const v = fr(q); return orV(F.x + v.x * w, F.y + v.y * w); }), far ? R.coatF : R.feath, 0.4); prStrokes(far ? R.hAF : R.feath, Math.PI / 2 + h * D2R * -1, { len: 4, wid: 1, seed: 7 + top.x }); }
    prPart(); prPoly([orV(-1.6, -1.4), orV(1.4, -1.4), orV(2.3, 0.9), orV(-1.9, 0.9)].map(q => { const v = hr(q); return orV(F.x + v.x * w, F.y + v.y * w); }), H, 0.3);
    return P;
  };
  const lg = o.legs;
  // the far legs, in shadow
  leg(hindTop, HIND, lg.fh, [4.2, 2.6, 1.6, 1.25, 1.15], CF, true, lg.world);
  leg(foreTop, FORE, lg.ff, [3, 2.2, 1.55, 1.25, 1.15], CF, true, false);
  // the tail
  { const root = T(orV(X(-18.5), -28)), mode = o.tail || 'hang';
    const dir = mode === 'stream' ? 186 + rot * 0.2 : mode === 'sweep' ? 105 : 112 + rot * 0.3, P = rbCurve(root, dir, 8, (mode === 'stream' ? 3.4 : 2.7) * sc, mode === 'stream' ? -0.06 : 0.75, mode === 'stream' ? 5 : 2, 1);
    prPart(); prRibbon(P, 1.6 * w, 3.4 * w, M, { phase: 2 }); prStrokes(M, dir * D2R, { len: 7, wid: 1, seed: 3 });
    prPart(); prCap(root, rbMix(P[0], P[1], 0.8), 1.8 * w, 1.6 * w, C); }
  // the body: barrel, shoulder and quarters
  prPart();
  const body = [[-18.5, -28.4], [-15, -30.6], [-7, -29.6], [0, -28.8], [6, -29.6], [10, -31.6], [14, -30.4], [17.5, -27], [18.6, -23], [16, -19.2], [9, -17.2], [0, -16.6], [-8, -17.2], [-14, -18.6], [-18.6, -21.6], [-19.8, -25.2]].map(([x, y]) => T(orV(X(x), y + (y > -24 ? (w - 1) * 3 : -(w - 1) * 1.5))));
  prPoly(body, C, 0.85);
  prEll(T(orV(X(-12.5), -24.5)), 7.2 * w, 6.4 * w, C);
  prEll(T(orV(X(12.5), -24)), 5.4 * w, 6.4 * w, C);
  if (S.shag) prStrokes(C, (90 + rot) * D2R, { len: 5, wid: 1, seed: 11, clump: 0.3 });
  prLine(T(orV(X(-6), -18)), T(orV(X(6), -17.6)), C.d, true);                              // (the belly's shade)
  prLine(T(orV(X(-16), -26)), T(orV(X(-9), -19.5)), C.d, true);                            // (the stifle's fold)
  // the neck, arched, and the head
  prPart();
  const neck = [orV(X(9), -31.5), orV(X(12) + 2.5, -36.5), orV(X(12) + 6.5, -41), orV(X(12) + 10, -43.8), orV(X(12) + 12.5, -42.6), orV(X(12) + 11.6, -38.2), orV(X(12) + 9, -33), orV(X(12) + 6.6, -26.6), orV(X(12) + 5, -21.5), orV(X(10), -21.5)].map(Tn);
  prPoly(neck, C, 0.7);
  prPart();
  const hx = X(12) + 11, head = [orV(hx - 0.6, -44.6), orV(hx + 3, -43.2), orV(hx + 7.4, -37.8), orV(hx + 9.6, -34.4), orV(hx + 9.4, -32.4), orV(hx + 7, -31.6), orV(hx + 5.6, -33.2), orV(hx + 3.4, -35), orV(hx + 0.4, -36.2), orV(hx - 1.4, -38.6)].map(Th);
  prPoly(head, C, 0.75); prEll(Th(orV(hx + 1.2, -38.2)), 2.7 * sc * 1.2, 2.5 * sc * 1.2, C);                           // (the jowl)
  prEll(Th(orV(hx + 8.4, -33.2)), 1.7 * sc * 1.2, 1.5 * sc * 1.2, C);                                                 // (the muzzle)
  prDot(Th(orV(hx + 2.4, -40.8)), PK('#060404')); prDot(Th(orV(hx + 2.4, -41.8)), C.d); prDot(Th(orV(hx + 1.6, -40.8)), C.d);   // (the eye, under its brow)
  prDot(Th(orV(hx + 8.8, -34.2)), C.d); prLine(Th(orV(hx + 7, -32.2)), Th(orV(hx + 9, -32.4)), C.d, true);
  prPart(); prPoly([orV(hx - 0.8, -44), orV(hx - 0.4, -48), orV(hx + 1.6, -44.4)].map(Th), C, 0.4);   // (the ear)
  // the bridle and the bit
  { const bit = Th(orV(hx + 6.8, -32.8)); prPart(); prNoRim(); prLine(Th(orV(hx - 0.2, -44)), Th(orV(hx + 1, -37)), R.leather.m); prLine(Th(orV(hx + 1, -37)), bit, R.leather.m); prLine(Th(orV(hx + 2.6, -42.2)), Th(orV(hx + 8.6, -35.6)), R.leather.m);
    prDot(bit, R.iron.h); o.bit = bit; }
  // the mane: down the crest, hanging or streaming back
  { const N = 9, mode = o.mane || 'hang', top = [], bot = [];
    for (let i = 0; i < N; i++) { const k = i / (N - 1), p = rbMix(orV(X(12) + 10.2, -44.4), orV(X(8.5), -31.6), k), up = Math.sin(k * Math.PI) * 2.6, c = orV(p.x - 0.2, p.y - up - 0.6), len = (mode === 'stream' ? 2.6 + 1.4 * k : 3.8) + (mode === 'stream' ? 1.4 : 2.4) * hash2(i, 5, S.w * 10) + (S.shag ? 2 : 0);
      top.push(Tn(c)); const d = mode === 'stream' ? (200 - (o.nk || 0)) * D2R : (110 - k * 25) * D2R; bot.push(Tn(orV(c.x + Math.cos(d) * len, c.y + Math.sin(d) * len))); }
    prPart(); prPoly(top.concat(bot.reverse()), M, 0.5); prStrokes(M, mode === 'stream' ? Math.PI : Math.PI * 0.6, { len: 5, wid: 1, seed: 4 });
    // (the forelock)
    prPart(); prCap(Th(orV(hx, -44.4)), Th(orV(hx + 2.8, -40.4 + (S.shag ? 1.6 : 0))), 1.3 * sc, 0.7 * sc, M); }
  // the near legs
  const nf = leg(foreTop, FORE, lg.nf, [3.3, 2.4, 1.7, 1.35, 1.25], C, false, false);
  const nh = leg(hindTop, HIND, lg.nh, [4.6, 2.9, 1.8, 1.35, 1.25], C, false, lg.world);
  // (the forearm and gaskin muscle shown where the leg leaves the body)
  return { saddle: T(orV(0, -29.4)), T, nf, nh, bit: o.bit, rump: T(orV(X(-18), -26)), hooves: [nf[4], nh[4]] };
}

// a saddle and blanket over the barrel at the saddle point S (already turned with the horse by rot)
function orSaddle(S, rot, R, blanket, o = {}) {
  const r = orRot(orV(0, 0), rot), at = (x, y) => { const v = r(orV(x * 1.3, y * 1.2)); return orV(S.x + v.x, S.y + v.y); };
  if (blanket === 'plates') {          // lamellar: rows of small iron plates laced with blue cord
    prPart(); prPoly([at(-9, -0.4), at(8, -0.6), at(9, 9.6), at(-10, 10)], R.plate, 0.5);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) { const x = -9 + i * 2.1 + (row % 2) * 1, y = 0.6 + row * 2.4; prDot(at(x, y), R.plate.h); prDot(at(x, y + 1), R.plate.l); prDot(at(x + 1, y + 1.6), R.plate.d); }
    prLine(at(-10, 10.2), at(9, 9.8), R.sky.m, true);
  } else if (blanket) {
    prPart(); prPoly([at(-8.5, -0.2), at(7.5, -0.4), at(8.4, 8.6), at(-9.4, 9)], R[blanket], 0.5);
    prLine(at(-9.2, 8.2), at(8.2, 7.8), R[blanket].h, true); prLine(at(-8.6, 0.6), at(-9.2, 8.6), R[blanket].d, true);
  }
  prPart(); prPoly([at(-6.5, -1.6), at(-4.5, -0.4), at(4.5, -0.4), at(6.6, -2.6), at(6, 1.6), at(4, 4), at(-5, 4), at(-6.4, 1.6)], R.leather, 0.6);   // (the saddle)
  prPart(); prNoRim(); prLine(at(1, 3), at(1.4, 10), R.leather.d);                           // (the girth)
}

// a long shaft through the hand H at ang: back behind the hand, len ahead. o: head ('lance' | 'spear' | 'glaive'), pennant, tassel
function orShaft(H, ang, R, len, back, o = {}) {
  const at = castAt(H, ang);
  prPart(); prCap(at(-back), at(len - 2), 0.85, 0.75, R.wood); prLine(at(-back + 1, -0.5), at(len - 3, -0.5), R.wood.l, true);
  prPart(); prCap(at(-back - 1.2), at(-back + 0.6), 1, 1, R.iron);
  if (o.grip) { prPart(); prCap(at(-2.5), at(2.5), 1.1, 1.1, R.leather); }
  const T = len - 2;
  prPart();
  if (o.head === 'glaive') prPoly([at(T - 1, -1.2), at(T + 3, -2.6), at(T + 11, -2.2), at(T + 15, 0.4), at(T + 9, 1.6), at(T, 1.2)], R.steel, 0.5);
  else if (o.head === 'spear') prPoly([at(T, -1), at(T + 3, -2), at(T + 8, 0), at(T + 3, 2), at(T, 1)], R.steel, 0.5);
  else prPoly([at(T, -1.1), at(T + 4, -2.1), at(T + 12, 0), at(T + 4, 2.1), at(T, 1.1)], R.steel, 0.5);
  prLine(at(T + 1, 0), at(T + (o.head === 'spear' ? 7 : 11), 0), R.steel.h, true);
  prPart(); prCap(at(T - 1.5), at(T + 0.5), 1.2, 1.2, R.iron);
  if (o.tassel) { const P = rbCurve(at(T - 2), o.tdir, 6, 2.2, o.tdroop ?? 0.7, 3, 1); prPart(); prRibbon(P, 1.2, 2.4, R.sky, { phase: 1 }); prStrokes(R.sky, o.tdir * D2R, { len: 5, wid: 1, seed: 6 }); }
  if (o.pennant) { const P = rbCurve(at(T - 4, -0.8), o.pdir, 7, 2.4, o.pdroop ?? 0.2, o.pwave ?? 5, 0.6); prPart(); prRibbon(P, 2.6, 2.2, R.sky, { phase: 0.4 }); prPart(); prNoRim(); prLine(at(T - 4), at(T - 9), R.sky.d); }
  return at(T + 12);
}

// the rider's coat skirts split for riding: hanging down the horse's flank, or streaming back
function orSkirts(G, R, W, fl, far) {
  const a = { x: far ? 0 : -2, y: G.hipY + 0.5 };
  const P = rbCurve(a, (far ? 120 : 108) + fl * 62, 7, fl ? 2.9 : 2.2, 0.45 - fl * 0.25, 4 + 6 * fl, far ? 1.6 : 0.3);
  prPart(); prRibbon(P, 2.6, 4.6, W, { phase: far ? 1.6 : 0.3 });
}

// draw fn with everything shifted by (dx, dy): the rider set onto the saddle wherever the horse has it
function orShift(dx, dy, fn) { dx = Math.round(dx); dy = Math.round(dy); PR.ox -= dx; PR.oy -= dy; try { fn(); } finally { PR.ox += dx; PR.oy += dy; } }

// legs the horse can take (degrees from down, + toward the front): near fore, far fore, near hind, far hind
const OR_STAND = { nf: [-10, 2, 0, 34], ff: [-4, 8, 4, 36], nh: [30, -38, 4, 34], fh: [22, -48, 14, 58] };
const OR_GALLOP = { nf: [34, 64, 52, 40], ff: [-16, -26, -118, -136], nh: [8, -66, -54, -42], fh: [46, -4, 24, 50] };
const OR_REAR = { nf: [24, 78, -36, -54], ff: [14, 58, -28, -40], nh: [52, -54, 12, 36], fh: [44, -46, 16, 40], world: true };
const OR_STAND_HEAVY = { nf: [-8, 0, 0, 32], ff: [2, 6, 2, 34], nh: [30, -38, 4, 34], fh: [26, -34, 2, 32] };

// One look: kit k, horse spec, rider spec; draw rider via rideFn(p, R, G, ch, H) with H the horse's points
function orLook(k, name, C, poses, o, horse, rideFn) {
  rbLook(k, name, C, poses, Object.assign({ tall: 64, hitY: 34, hitX: 4, front: 22, mass: 3, face: { x: 1, y: -52 } }, o), (p, R, G, ch) => {
    const g = Math.round(p.pull || 0), mode = g === 1 ? 'gallop' : g === 2 ? 'rear' : 'stand';
    const ho = Object.assign({ pv: orV(-12, -23), legs: OR_STAND, tail: 'hang', mane: 'hang' }, horse.stand, mode === 'gallop' ? horse.gallop : mode === 'rear' ? horse.rear : {});
    // the far coat skirt and the far stirrup go behind the horse
    const H = { mode };
    const pre = orHorse(horse.spec, R, Object.assign({}, ho, { probe: true }));
    PR.col.fill(0); PR.id.fill(0);          // (a dry run for the saddle point; nothing it drew is kept)
    const s = pre.saddle, dx = s.x - 0, dy = s.y + 29.4;
    orShift(dx, dy, () => { orSkirts(G, R, R[o.coatF || 'coatF'], mode === 'stand' ? 0 : 1, true); });
    Object.assign(H, orHorse(horse.spec, R, ho));
    orSaddle(H.saddle, ho.rot || 0, R, horse.blanket);
    orShift(dx, dy, () => rideFn(p, R, G, ch, H, mode, { dx: Math.round(dx), dy: Math.round(dy) }));
    // dust: rolled up behind the gallop, or kicked off the hind hooves as it rears (only where nothing is drawn)
    const seed = k.charCodeAt(1) + k.charCodeAt(2);
    if (mode === 'gallop') { orDust([[-32, -4, 4.6], [-40, -6, 6.4], [-48, -5, 5], [-56, -8, 4.4], [-37, -11, 4], [-63, -5, 3.4], [-26, -3, 3], [-50, -13, 3]], R, seed); orClods(orV(-20, -6), 9, R, seed); }
    else if (mode === 'rear') orDust([[-16, -3, 4], [-22, -4, 5.5], [-28, -3, 4], [-6, -2, 3], [-34, -5, 3.4], [-20, -9, 3]], R, seed);
  });
}

// ---------------------------------------------------------------- A · the Lancer
const ORA = { hip: 30, sh: 11.4, thigh: 7.8, shin: 8, headUp: 28.4, pal: OR_PAL, ramps: OR_R };
ORA.head = rbPad([
  '..........111111........',
  '........1123332211......',
  '.......122333332221.....',
  '......12233332222221....',
  '.....1223222222222221...',
  '.....12222222222222221..',
  '....122222222S2222S21...',
  '....12222222sSSSSSSS1...',
  '....1222221sSeiSSSeiS...',
  '....122221asSSSSSSSSS...',
  '....12221.asSSSSSTSS....',
  '.....121..aasSSSSrSS....',
  '.....11....aasSSSSS.....',
  '.............aasss......',
  '..............aSa.......',
  '..............aSa.......'], 24);
ORA.torso = rbPad([
  '.....cCdDdc.....',
  '....cCdsSdDc....',
  '...cCdDdadDdc...',
  '..cCdDDdddDDdc..',
  '.cCdDDdkKkdDDdc.',
  '.cCdDDdkKKdDDdc.',
  '.cCdDdckKKkdDdc.',
  '..cCdDckKKkdDc..',
  '..cCdDckKKkdDc..',
  '..cCdDckKKkdDc..',
  '...cCdckKKkdc...',
  '...bBBBgBBBBb...',
  '...cCbBBBbBBb...',
  '..cCdDckkkdDdc..',
  '..cCdDckKkdDdc..',
  '.cCdDDc.kKkDDdc.']);
orLook('orA', 'The Lancer', ORA, {
  // the horse standing square, weight back; the lance upright, its butt on her stirrup, the pennant hanging
  idle: { pull: 0, ff: 4, fb: 2, ffy: 12, fby: 12, lean: 0, tip: 0, rEx: -1, rEy: -35, rHx: 5, rHy: -35, wa: -86, lEx: 6, lEy: -35, lHx: 10, lHy: -33 },
  // the pass: at the gallop, low over the neck, the lance couched level under her arm
  act: { pull: 1, ff: 5, fb: 2, ffy: 12, fby: 12, lean: 4, tip: 8, rEx: -5, rEy: -37, rHx: 4, rHy: -36, wa: 1, lEx: 9, lEy: -36, lHx: 13, lHy: -34 },
}, { tall: 70, rim: '#e2e8f0' }, {
  spec: { coat: 'hA', coatF: 'hAF', mane: 'mA', w: 1.18, feath: true },
  stand: { legs: OR_STAND_HEAVY, nk: 4 },
  gallop: { legs: OR_GALLOP, nk: 18, hk: -6, tail: 'stream', mane: 'stream', dy: 1 },
}, (p, R, G, ch, H, mode) => {
  const run = mode !== 'stand';
  // the far arm on the reins, then the reins to the bit
  castArm(G.sL, G.elL, G.handL, R.coatF, R.skin, 1.9);
  castTorso(ORA, G, ORA.torso, ch);
  // the braid: one long rope of hair, banded, down her back or flying
  { const P = rbCurve(rbOff(rbOnHead(G, p.tip, 3, 10), 0, 0), run ? 184 : 104, 8, 2.4, run ? -0.05 : 0.55, run ? 4 : 1.5, 2);
    for (let i = 0; i < P.length - 1; i++) { prPart(); prCap(P[i], P[i + 1], 1.5 - i * 0.08, 1.4 - i * 0.08, R.leg); if (i % 2) prDot(rbMix(P[i], P[i + 1], 0.5), R.leg.h); }
    prPart(); prCap(P[P.length - 1], rbOff(P[P.length - 1], run ? -2 : 0, run ? 0 : 2), 0.9, 0.6, R.leg); prDot(P[P.length - 2], R.iron.l); }
  rbHead(G, ORA.head, ch, p.tip, -4, -1);
  // the near leg bent round the barrel, the stirrup under the boot
  orSkirts(G, R, R.coat, run ? 1 : 0, false);
  castLeg(G.front, R.leg, R.boot, { r: 2.2, boot: 0.2 });
  prPart(); prNoRim(); prLine(rbOff(G.front.F, -1, -1), rbOff(G.front.F, -0.6, -8), R.leather.d); prPart(); prCap(rbOff(G.front.F, -1.6, 1.4), rbOff(G.front.F, 2, 1.4), 0.6, 0.6, R.iron);
  // the lance: twice her height, the pennant hanging or cracking straight back
  orShaft(G.hand, p.wa, R, run ? 58 : 50, run ? 14 : 18, { head: 'lance', grip: true, pennant: true, pdir: run ? 180 : 170, pdroop: run ? -0.02 : 0.75, pwave: run ? 3 : 6 });
  castArm(G.sR, G.elR, G.hand, R.coat, R.skin, 2.1); prPart(); prCap(rbMix(G.elR, G.hand, 0.5), rbMix(G.elR, G.hand, 0.8), 2.1, 2.3, R.coat);
  prPart(); prEll(rbOff(G.sR, 0, 0.6), 2.8, 2.2, R.coat);                                 // (the near shoulder)
});

// ---------------------------------------------------------------- B · the Courier
const ORB = { hip: 30, sh: 11, thigh: 7.6, shin: 7.8, headUp: 28, ramps: OR_R,
  pal: Object.assign({}, OR_PAL, { 1: '#120e0c', 2: '#261e1a', 3: '#3e322a', 4: '#5e4e42', c: '#120e0c', C: '#261e1a', d: '#3e322a', D: '#5e4e42', o: '#2a3a46', O: '#8aa4b4', w: '#d8e4ec', m: '#1a1412', M: '#3c3028' }) };
ORB.head = rbPad([
  '..........1111..........',
  '........11222211........',
  '.......1mMmMMmMm1.......',
  '......1mOwoMMOwom.......',
  '......1moooMMoooM1......',
  '.....122mmmmmmmmm21.....',
  '.....1222222222222221...',
  '.....12222222222S2221...',
  '....1222222sSSSSSSSS1...',
  '....122221sSeiSSSeiS....',
  '....12221asSSSSSSSSS....',
  '....1221.asSSSSSTSS.....',
  '.....11..aasSSSSrSS.....',
  '..........aasSSSSS......',
  '............aasss.......',
  '.............aSa........'], 24);
ORB.torso = rbPad([
  '....qQPPPPQq....',
  '...qQPQPPQQPq...',
  '..cqQQPPQPQqDc..',
  '..cCqqQQQqqDDc..',
  '.cCdDDdbBbdDDdc.',
  '.cCdDDbBbdDDDdc.',
  '.cCdDbBbddDDDdc.',
  '..cCbBbdDDDDdc..',
  '..cCdDdDDDDDdc..',
  '..cCdDdDgDDDdc..',
  '...cCddDDDDdc...',
  '...bBBBgBBBBb...',
  '...cCdDdcDDdc...',
  '..cCdDDdcDDDdc..',
  '..cCdDDdcDDDdc..',
  '..cCdDc..cDDdc..']);
orLook('orB', 'The Courier', ORB, {
  // the pale horse resting a hind hoof; the short spear across her knees, one hand on the reins
  idle: { pull: 0, ff: 4, fb: 2, ffy: 12, fby: 12, lean: 1, tip: -6, rEx: 0, rEy: -34, rHx: 5, rHy: -32, wa: -8, lEx: 7, lEy: -35, lHx: 11, lHy: -33 },
  // the Rope: at the gallop, standing in the stirrups, the loop swung flat over her head
  act: { pull: 1, ff: 4, fb: 2, ffy: 12, fby: 12, drop: -2, lean: 3, tip: -8, rEx: 1, rEy: -50, rHx: 3, rHy: -57, wa: -90, lEx: 9, lEy: -37, lHx: 13, lHy: -35 },
}, { tall: 66, rim: '#e8eef4' }, {
  spec: { coat: 'hB', coatF: 'hBF', mane: 'mB', w: 0.88, long: 1.06 },
  blanket: 'sky',
  stand: { legs: OR_STAND, nk: 2, hk: 4 },
  gallop: { legs: OR_GALLOP, nk: 16, hk: -8, tail: 'stream', mane: 'stream', dy: 1 },
}, (p, R, G, ch, H, mode) => {
  const run = mode !== 'stand';
  castArm(G.sL, G.elL, G.handL, R.hideF, R.leather, 1.8);
  if (run) { // (the spear rides in a boot behind the saddle)
    orShaft(orV(-17, G.hipY + 8), -150, R, 22, 2, { head: 'spear' }); }
  castTorso(ORB, G, ORB.torso, ch);
  // the scarf's end blown back off her shoulder
  { const P = rbCurve(rbOff(G.sR, -1, -2), run ? 182 : 130, 7, 2.5, run ? 0.05 : 0.6, run ? 6 : 3, 1.2); prPart(); prRibbon(P, 1.3, 2.6, R.scarf, { phase: 1 }); }
  rbHead(G, ORB.head, ch, p.tip, -4, -1);
  // the coiled rope at the saddle bow, on the near side
  if (!run) { const c = orV(5, G.hipY + 5); for (let r = 0; r < 3; r++) { prPart(); prNoRim(); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, q = orV(c.x + Math.cos(a) * (3.2 - r * 0.5), c.y + Math.sin(a) * (4.2 - r * 0.5)); prDot(q, i % 3 ? R.rope.l : R.rope.d); } } }
  castLeg(G.front, R.hide, R.boot, { r: 2, boot: 0.25 });
  prPart(); prNoRim(); prLine(rbOff(G.front.F, -1, -1), rbOff(G.front.F, -0.6, -8), R.leather.d); prPart(); prCap(rbOff(G.front.F, -1.6, 1.4), rbOff(G.front.F, 2, 1.4), 0.6, 0.6, R.iron);
  if (run) {
    // the loop: a flat ring of rope turning over her head, the line from her fist into it
    const c = orV(G.hand.x - 2, G.hand.y - 4), rx = 13, ry = 3.4;
    prPart(); prNoRim();
    for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2, q = orV(c.x + Math.cos(a) * rx, c.y + Math.sin(a) * ry), front = Math.sin(a) > 0; prDot(q, front ? R.rope.h : R.rope.m); prDot(orV(q.x, q.y + 1), front ? R.rope.m : R.rope.d); }
    prLine(G.hand, orV(c.x + rx * 0.7, c.y + ry * 0.7), R.rope.l);
    // a blur along the ring's leading arc
    rbArc(c, rx - 1.5, rx + 1.5, 200, 320, (r, k, x, y) => hash2(x >> 1, y, 4) < 0.5 - k * 0.3 ? R.rope.l : 0, ry / rx);
  } else {
    orShaft(G.hand, p.wa, R, 18, 16, { head: 'spear', grip: false });
  }
  castArm(G.sR, G.elR, G.hand, R.hide, R.leather, 2);
  prPart(); prEll(rbOff(G.sR, 0, 0.6), 2.6, 2.1, R.hide);
});

// ---------------------------------------------------------------- C · the Horse-Lord
const ORC = { hip: 30, sh: 12, thigh: 8, shin: 8.2, headUp: 29.6, ramps: OR_R,
  pal: Object.assign({}, OR_PAL, { m: '#0c0e12', M: '#1e2228', n: '#363c46', N: '#5e6674', f: '#342c24', F: '#54483a', G: '#7c6c58', c: '#0c0e12', C: '#1e2228', d: '#363c46', D: '#5e6674' }) };
ORC.head = rbPad([
  '..........mmmm..........',
  '........mmMnnMmm........',
  '.......mMnnNNnnMm.......',
  '......mMnNNNnnnnMm......',
  '......mMnnnnnnnnnMm.....',
  '.....mMMMMMMMMMMMMMm....',
  '.....mMnNmmmmmmmmmNm....',
  '.....mMnmsSSSSSSSSm.....',
  '.....mMnmsSeiSSSeiS.....',
  '.....mMnmaSSSSSSSSS.....',
  '.....mMnmasSSSSSTSS.....',
  '.....mMnmaasSSSSrS......',
  '......mMm.aasSSSSS......',
  '......mm....aasss.......',
  '.............aSa........',
  '.............aSa........'], 24);
ORC.torso = rbPad([
  '..fFGFGFFGFGFf..',
  '.fFGFfFGGFfGFFf.',
  'fFfGFFfFfFGFfFFf',
  '.fcmnNmnNmnNmc..',
  '.cmNnmNnmNnmNnc.',
  '.cmnNmnNmnNmnNc.',
  '.cmNnmNnmNnmNnc.',
  '..mnNmnNmnNmnm..',
  '..mNnmNnmNnmNm..',
  '..mnNmnNmnNmnm..',
  '...mNnmNnmNnm...',
  '...bBBBuUBBBb...',
  '...cmNnmNnmNc...',
  '..cmnNmnNmnNmc..',
  '..cmNnmNnmNnmc..',
  '.cmnNmc..mNnNmc.']);
orLook('orC', 'The Horse-Lord', ORC, {
  // the steppe horse planted, head low like a bull's; the glaive upright beside her, its blue tassel hanging
  idle: { pull: 0, ff: 4, fb: 2, ffy: 12, fby: 12, lean: 0, tip: 0, rEx: 0, rEy: -35, rHx: 6, rHy: -36, wa: -80, lEx: 6, lEy: -35, lHx: 10, lHy: -32 },
  // the Rear: the horse up on its hind legs over the party, both forefeet up; she leans into its neck, the glaive raised
  act: { pull: 2, ff: 5, fb: 2, ffy: 12, fby: 12, lean: 3, tip: 8, rEx: 0, rEy: -52, rHx: 1, rHy: -60, wa: -34, lEx: 10, lEy: -40, lHx: 14, lHy: -40 },
}, { tall: 74, rim: '#e2e4ea' }, {
  spec: { coat: 'hC', coatF: 'hCF', mane: 'mC', w: 1.22, shag: true, long: 0.96 },
  blanket: 'plates',
  stand: { legs: OR_STAND_HEAVY, nk: 26, hk: 10 },
  rear: { legs: OR_REAR, rot: -40, pv: orV(-12, -23), dy: 3, nk: -6, hk: 14, tail: 'sweep' },
}, (p, R, G, ch, H, mode) => {
  const up = mode === 'rear';
  castArm(G.sL, G.elL, G.handL, R.plate, R.leather, 2);
  // the crest: a tall comb of blue horsehair off the helm, falling back
  { const a = rbOnHead(G, p.tip, 7, 0), P = rbCurve(orV(a.x, a.y - 1), up ? -150 : -120, 8, 2.6, up ? -0.4 : -0.2, 0, 0).map((q, i) => rbOff(q, 0, i * i * (up ? 0.12 : 0.22)));
    prPart(); for (let i = 0; i < P.length - 1; i++) prCap(P[i], P[i + 1], 1.8 + i * 0.25, 1.9 + i * 0.25, R.sky); prStrokes(R.sky, up ? Math.PI * 1.1 : Math.PI * 0.85, { len: 5, wid: 1, seed: 9 });
    prPart(); prCap(orV(a.x - 1, a.y + 1), orV(a.x + 1.5, a.y - 1), 1.3, 1.1, R.iron); }
  castTorso(ORC, G, ORC.torso, ch);
  rbHead(G, ORC.head, ch, p.tip, -4, -1);
  // the lamellar skirt over her thigh
  { const h = G.front.H, k = G.front.K; prPart(); prPoly([rbOff(h, -4, -1), rbOff(h, 3, -1), rbOff(k, 3, 1), rbOff(k, -3, 2)], R.plate, 0.6); for (let j = 0; j < 3; j++) prLine(rbMix(rbOff(h, -4, 0), rbOff(k, -3, 2), j / 3 + 0.2), rbMix(rbOff(h, 3, 0), rbOff(k, 3, 1), j / 3 + 0.2), R.plate.h, true); }
  castLeg(G.front, R.leg, R.boot, { r: 2.3, boot: 0.2 });
  prPart(); prCap(rbOff(G.front.F, -1.6, 1.4), rbOff(G.front.F, 2, 1.4), 0.6, 0.6, R.iron);
  // the glaive, its tassel blue
  orShaft(G.hand, p.wa, R, up ? 40 : 42, up ? 12 : 20, { head: 'glaive', grip: true, tassel: true, tdir: up ? 200 : 100, tdroop: up ? 0.2 : 0.9 });
  castArm(G.sR, G.elR, G.hand, R.plate, R.leather, 2.2);
  // the near pauldron: three iron lames under a ruff of fur
  prPart(); for (let j = 0; j < 3; j++) { prPart(); prEll(rbOff(G.sR, -0.5, 0.6 + j * 1.7), 3.6 - j * 0.4, 1.4, R.plate); }
  prPart(); prEll(rbOff(G.sR, 0.5, -1), 3.2, 1.8, R.fur); prStrokes(R.fur, Math.PI / 2, { len: 3, wid: 1, seed: 2 });
});

