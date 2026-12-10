'use strict';
// Three looks for the Ember Smith (plan 25, 2.1, area 2 act 1's first elite), for the user to pick from before any
// animating. Not loaded by the game: tools/smith.html stands them on the steppe beside the hero and the Herder.
// The plan's look: a huge wandering smith with a small forge strapped to the back (a glowing door, a chimney, a
// bellows under one arm), a long-handled hammer, tongs at the belt, an anvil carried on a chain, a burnt leather
// apron. Dark body, one accent: the iron's heat. The hammer's head shows it: cold (grey), red, white.
//  A · THE FORGE-BEARER: upright and towering, broad in the back. A tall iron forge worn like a pack, its chimney
//      standing above the head. A leather hood and a scarf over the mouth. A sledge leaned on like a cane; the anvil
//      hangs off the belt behind.
//  B · THE KILN-BACK: hunched, long arms, head low and forward. The forge is built into the back as a clay hump with
//      its door in the side; the chimney is a crooked stack. Goggles. A cross-peen hammer in one hand, the anvil
//      dragged behind on a chain in the other.
//  C · THE ASH SMITH: one of the ash people (the Herder's clay mask and wide hat, the burnt coat). Carries the way the
//      herders do: a pole over one shoulder, the anvil hanging off the front of it, the forge, a clay pot-kiln, off
//      the back. The hammer is a long maul planted like a staff, its head up by the hat.
// Drawn the Bell Wardens' / Herder's way: pixel-letter heads, the rest in code, mirrored to face the party (fl 1: in
// a pose, x+ is toward the party). Bigger than the Herder (60) and the Road Ogre (74): an elite.
//
// Pose channels: drop lean tip ff fb (the body, cast.js's meaning); rHx rHy the hammer hand, lHx lHy the other;
//   ha the hammer's angle from the hammer hand (0 at the party, 90 down, -90 up); hb how far past the hand the haft's
//   butt reaches; heat 0 cold, 1 red, 2 white.

const SM_RAMPS = {
  hood: ['#0c0a0a', '#1d1816', '#302724', '#4a3d36'],
  apron: ['#120a07', '#28180f', '#40291a', '#5e4028'],
  cloth: ['#09080b', '#141218', '#221f27', '#36323c'],
  coat: ['#0c0a0e', '#1a171d', '#2c272e', '#454046'],
  skin: ['#1a1414', '#342828', '#523e38', '#725a50'],
  iron: ['#0c0c10', '#1e1e26', '#363642', '#5e5e6c'],
  ironL: ['#16161c', '#2c2c36', '#4c4c5a', '#80808e'],
  cold: ['#1c1c22', '#3e3e48', '#6c6c78', '#a0a0ac'],
  red: ['#420a04', '#901e08', '#da481a', '#ff9c52'],
  white: ['#b85418', '#ffae48', '#ffe6ae', '#fff8ec'],
  ember: ['#4a1004', '#b83208', '#f47a1c', '#ffd070'],
  wood: ['#0e0a08', '#22170f', '#3a2818', '#56402a'],
  kiln: ['#170e0b', '#2c1a13', '#46291d', '#66412c'],
  clay: ['#46322a', '#836048', '#b8906e', '#dcc09c'],
  rope: ['#2a2018', '#5a4630', '#8a7050', '#b09670'],
  boot: ['#0a0808', '#1a1412', '#2c221c', '#44362c'],
  hat: ['#0c0a0b', '#1f1a1b', '#38302e', '#5a4e46'],
};
const SM_HEAT = ['cold', 'red', 'white'];
const smRampsOf = pal => ({ ramps: SM_RAMPS, pal });
const SMP = PK;

// ---------------------------------------------------------------- the heads (facing +x, toward the party)
const SMA = smRampsOf({ h: '#0c0a0a', H: '#1d1816', j: '#302724', J: '#4a3d36', d: '#1e1410', s: '#3a281e', S: '#58402e',
  i: '#e0601c', e: '#060404', f: '#141218', F: '#221f27', g: '#36323c' });
SMA.head = [
  '......hhhhhhh.......',
  '....hhHHHHHHHhh.....',
  '...hHHjjjjHHHHHh....',
  '..hHHjjJjHHHHHHHh...',
  '.hHHjjHHHHHHHHHHHh..',
  '.hHjjHHHHHHHHHHHHHh.',
  'hHHjHHHHHHHHHhhhhhHh',
  'hHHHHHHHHHHHhddddddh',
  'hHHHHHHHHHHhdsSSSSSd',
  'hHHHHHHHHHHhdddSSSdd',
  'hHHHHHHHHHHhdsiSSSiS',
  'hHHHHHHHHHHhdsSSSSSs',
  'hHHHHHHHHHHhfFFFFFFF',
  'hHHHHHHHHHHfFFgFFFgF',
  '.hHHHHHHHHHfFgFFFFFf',
  '.hHHHHHHHHHHfFFFFFf.',
  '..hhHHHHHHHHHfffff..',
  '....hhhhhhhhhhhh....',
];
const SMB = smRampsOf({ h: '#0c0a0a', H: '#1d1816', j: '#302724', J: '#4a3d36', d: '#1e1410', s: '#3a281e',
  o: '#2c2c36', O: '#0a0a0e', q: '#4c4c5a', i: '#f07a2a', f: '#141218', F: '#221f27', g: '#36323c' });
SMB.head = [
  '.....hhhhhh.......',
  '...hhHHHHHHhh.....',
  '..hHHjjjjHHHHh....',
  '.hHHjjJHHHHHHHh...',
  'hHHjjHHHHHHHHHHh..',
  'hHjHHHHHHHHHHHHHh.',
  'hHHHHHHHHHhhhhhHh.',
  'hHHHHHHHHhdddddhHh',
  'hHHHHHHHhdqoooqooq',
  'hHHHHHHHhdoOOooOOo',
  'hHHHHHHHhdoiOooiOo',
  'hHHHHHHHhdqoooqooq',
  'hHHHHHHHHhdsssssd.',
  '.hHHHHHHHfFFFFFFf.',
  '.hHHHHHHHfFgFFgFf.',
  '..hhHHHHHHfffff...',
  '....hhhhhhhhh.....',
];
const SMC = smRampsOf({ c: '#08070a', C: '#1a171d', m: '#46322a', M: '#836048', N: '#b8906e', W: '#dcc09c',
  x: '#5a3e30', q: '#6c6c78', Q: '#a0a0ac', e: '#050304', i: '#f47a1c', k: '#2a1c16' });
SMC.head = [
  '..................',
  '.......cccc.......',
  '.....ccCCCCcc.....',
  '....cCkkkkkkkc....',
  '...ckkkMkkMMkkc...',
  '...ckMMNNNNNWNMm..',
  '...cmMNNxNNNNWNm..',
  '...cmMNqxQNNNNWM..',
  '...cmMNNNxNNNNNM..',
  '...ceeeeeeeeeieM..',
  '...cmMNNNNxNNNNM..',
  '...cmMNNNqxQNNNm..',
  '...cmMNNNNNxNNNm..',
  '...cmMMNNNNNxNMm..',
  '....cmMNNNNNNMm...',
  '....ccmmMMMMmmc...',
  '...cCCccccccccCc..',
];

// ---------------------------------------------------------------- parts
// a leg: hip H to foot F, the knee forward (toward the party)
function smIK(H, F, L1, L2) {
  const dx = F.x - H.x, dy = F.y - H.y, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05);
  const a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  const K = { x: H.x + Math.cos(a - k) * L1, y: H.y + Math.sin(a - k) * L1 };
  const u = Math.hypot(F.x - K.x, F.y - K.y) || 1;
  return { H, K, F: { x: K.x + (F.x - K.x) / u * Math.min(u, L2), y: K.y + (F.y - K.y) / u * Math.min(u, L2) } };
}
function smLeg(L, W, B, r0, r1, rb) {
  const m = { x: lerp(L.K.x, L.F.x, 0.42), y: lerp(L.K.y, L.F.y, 0.42) };
  prPart(); prCap(L.H, L.K, r0, r1, W);
  prPart(); prCap(L.K, m, r1, r1 - 0.4, W);
  prPart(); prCap(m, L.F, rb + 0.5, rb, B);
  prPart(); prCap({ x: L.F.x - rb * 0.5, y: L.F.y + 0.4 }, { x: L.F.x + rb * 1.8, y: L.F.y + 0.9 }, rb * 0.8, rb * 0.62, B);
  prLine({ x: L.F.x - rb * 0.9, y: L.F.y + 1.6 }, { x: L.F.x + rb * 2.2, y: L.F.y + 1.6 }, B.d, true);          // (the sole)
  prLine({ x: m.x - rb, y: m.y + 0.5 }, { x: m.x + rb, y: m.y + 0.5 }, B.l, true);          // (the boot's cuff)
}
// a heavy arm: the upper arm in the sleeve, a bare sooty forearm into a leather cuff, a big fist
function smArm(s, e, h, Wup, Wfore, Cuff, Hand, r) {
  prPart(); prCap(s, e, r, r * 0.86, Wup);
  const c = { x: lerp(e.x, h.x, 0.62), y: lerp(e.y, h.y, 0.62) };
  prPart(); prCap(e, c, r * 0.84, r * 0.8, Wfore);
  prPart(); prCap(c, h, r * 0.92, r * 0.9, Cuff);
  const u = { x: h.x - c.x, y: h.y - c.y }, L = Math.hypot(u.x, u.y) || 1, n = { x: -u.y / L * r * 0.9, y: u.x / L * r * 0.9 };
  for (const k of [0.3, 0.7]) { const q = { x: lerp(c.x, h.x, k), y: lerp(c.y, h.y, k) }; prLine({ x: q.x - n.x, y: q.y - n.y }, { x: q.x + n.x, y: q.y + n.y }, Cuff.d, true); prDot({ x: q.x + n.x * 0.4, y: q.y + n.y * 0.4 }, PK('#80808e')); }
  prLine({ x: e.x - n.x * 0.3, y: e.y - n.y * 0.3 }, { x: c.x - n.x * 0.3, y: c.y - n.y * 0.3 }, Wfore.d, true);          // (a sinew line down the forearm)
  prPart(); prEll(h, r * 0.82, r * 0.76, Hand);
  prDot({ x: h.x - 1, y: h.y - r * 0.5 }, Hand.h); prDot({ x: h.x + 1, y: h.y - r * 0.55 }, Hand.h);
}
// pixels drawn with no outline, no shadow and no rim (smoke, embers): only into empty pixels unless over is set
function smFree(x, y, c, over) {
  const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy);
  if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return;
  const i = Y * PR.SW + X;
  if (PR.col[i] && !over) return;
  PR.col[i] = c; PR.id[i] = SMEAR;
}
// smoke off a chimney's mouth: a ragged column that leans back and thins out (dithered, three greys)
function smSmoke(m, R, seed, h = 26) {
  const G = [PK('#3a3438'), PK('#2a2529'), PK('#1c181c')];
  for (let j = 0; j < h; j++) {
    const k = j / h, cx = m.x - k * k * 14 + Math.sin(j * 0.45 + seed) * 1.6, w = 1.6 + k * 4.5;
    for (let x = -Math.ceil(w); x <= Math.ceil(w); x++) {
      const d = Math.abs(x) / w, hh = hash2(Math.round(cx + x), j, seed);
      if (d > 1 || hh < k * 0.75 + d * 0.35) continue;
      smFree(cx + x, m.y - 1 - j, G[Math.min(2, Math.floor(k * 2.2 + d * 0.9))]);
    }
  }
}
// sparks lifting off hot iron: a few square embers, the hotter the more (white: also a shimmer of pale points)
function smEmbers(c, heat, seed, n = 6) {
  if (!heat) return;
  const T = heat > 1 ? [PK('#fff8ec'), PK('#ffe6ae'), PK('#ffae48')] : [PK('#ffd070'), PK('#f47a1c'), PK('#b83208')];
  for (let i = 0; i < n * heat; i++) {
    const h = q => hash2(i, q, seed);
    smFree(c.x + (h(1) - 0.5) * 18, c.y - 3 - h(2) * (heat > 1 ? 18 : 12), T[Math.floor(h(3) * 3)]);
  }
}
// a chain from a to b, sagging by sag: links turned each way in turn
function smChain(a, b, R, sag = 0) {
  const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(L / 1.8));
  for (let i = 0; i <= n; i++) {
    const k = i / n, q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) + Math.sin(k * Math.PI) * sag };
    prPart(); if (i % 2) prEll(q, 0.9, 0.9, R, 0.6); else prCap({ x: q.x - 0.8, y: q.y }, { x: q.x + 0.8, y: q.y }, 0.9, 0.9, R, 0.6);
  }
}
// the anvil, side on: c is the middle of its foot on whatever it stands on, d 1 its horn toward +x; s its size
function smAnvil(c, d, s, R) {
  const P = (x, y) => ({ x: c.x + x * d * s, y: c.y + y * s });
  prPart(); prPoly([P(-10, -13), P(5, -13), P(9, -12.4), P(15, -11.2), P(9, -9.8), P(5, -9), P(3, -8.6), P(3.4, -4.2), P(7, -3.2), P(7.4, 0), P(-8.4, 0), P(-8, -3.2), P(-4.4, -4.2), P(-4, -8.6), P(-10, -9.6)], R.iron, 0.45);
  prLine(P(-9.5, -12.6), P(5, -12.6), R.ironL.h, true);          // (the face, worn bright)
  prLine(P(-9.5, -12), P(4, -12), R.ironL.l, true);
  prDot(P(-7, -12.4), R.iron.d); prDot(P(-5, -12.4), R.iron.d);          // (the hardy hole and the pritchel hole)
  prLine(P(-3.4, -7.8), P(-3.4, -4.8), R.iron.d, true);
  prLine(P(-7.6, -1.6), P(6.8, -1.6), R.iron.d, true);
}
// the hammer: the haft from the hand along ha, the head at len. kind: 'sledge' (A), 'peen' (B), 'maul' (C)
function smHammer(G, p, kind, len, R) {
  const at = castAt(G.hand, p.ha), H = R[SM_HEAT[p.heat || 0]], b = p.hb || 6;
  prPart(); prCap(at(-b), at(len - 3), 1.4, 1.6, R.wood);
  for (const k of [-b + 1.5, -b + 3.5]) prLine(at(k, -1.6), at(k, 1.6), R.rope.m, true);          // (the grip's wrapping)
  prLine(at(-b + 5, 0.8), at(len - 6, 0.8), R.wood.h, true);
  prPart(); prCap(at(len - 7), at(len - 4.5), 2.3, 2.3, R.iron);          // (the iron collar)
  let c;
  if (kind === 'sledge') {
    prPart(); prPoly([at(len - 5, -8), at(len - 4, -9.5), at(len + 4, -9.5), at(len + 5, -8), at(len + 5, 8), at(len + 4, 9.5), at(len - 4, 9.5), at(len - 5, 8)], H, 0.5);
    prLine(at(len - 3.8, -9.2), at(len + 3.8, -9.2), H.h, true); prLine(at(len - 3.8, 9.2), at(len + 3.8, 9.2), H.h, true);          // (the two faces)
    prLine(at(len, -6), at(len, 6), H.d, true);
    for (const s of [-3, 3]) prDot(at(len + 2.5, s), H.d);
    c = at(len);
  } else if (kind === 'peen') {
    prPart(); prPoly([at(len - 4.5, 7.5), at(len - 3.5, 8.8), at(len + 3.5, 8.8), at(len + 4.5, 7.5), at(len + 4.5, -1), at(len + 1.2, -10), at(len - 1.2, -10), at(len - 4.5, -1)], H, 0.5);
    prLine(at(len - 3.4, 8.4), at(len + 3.4, 8.4), H.h, true);
    prLine(at(len - 0.8, -9.6), at(len + 0.8, -9.6), H.h, true);
    prDot(at(len + 2, 2), H.d); prDot(at(len - 2, 4), H.d);
    c = at(len);
  } else {
    // a heavy square block across the haft, its two faces wider than its waist, bound with two iron bands
    prPart(); prPoly([at(len - 5, -6.5), at(len + 5, -6.5), at(len + 5, 6.5), at(len - 5, 6.5)], H, 0.5);
    for (const sd of [-1, 1]) { prPart(); prPoly([at(len - 6, sd * 6.5), at(len + 6, sd * 6.5), at(len + 6.5, sd * 8), at(len + 6, sd * 9.8), at(len - 6, sd * 9.8), at(len - 6.5, sd * 8)], H, 0.4); }
    for (const sd of [-1, 1]) { prLine(at(len - 5.5, sd * 9.4), at(len + 5.5, sd * 9.4), H.h, true); prLine(at(len - 5, sd * 6.6), at(len + 5, sd * 6.6), H.d, true); }
    for (const sd of [-3, 2]) { prLine(at(len - 4.6, sd), at(len + 4.6, sd), R.iron.m, true); prLine(at(len - 4.6, sd + 1), at(len + 4.6, sd + 1), R.iron.l, true); }
    prDot(at(len + 2.5, -1), H.d); prDot(at(len - 2.5, 4.5), H.d);
    c = at(len);
  }
  return c;
}
// bellows, side on: the nozzle at n pointing along a (degrees), w long, fat across
function smBellows(n, a, w, fat, R) {
  const P = castAt(n, a);
  prPart(); prCap(P(0), P(5), 0.9, 1.4, R.iron);
  prPart(); prPoly([P(4, 0), P(w, -fat), P(w + 1.5, -fat * 0.2), P(w + 1.5, fat * 0.2), P(w, fat)], R.hood, 0.6);
  for (const k of [0.45, 0.65, 0.85]) prLine(P(4 + (w - 4) * k, -fat * k + 0.6), P(4 + (w - 4) * k, fat * k - 0.6), R.hood.h, true);          // (the pleats)
  prPart(); prCap(P(4, -0.6), P(w + 2, -fat - 0.4), 1, 1.2, R.rope);
  prPart(); prCap(P(4, 0.6), P(w + 2, fat + 0.4), 1, 1.2, R.rope);
  prPart(); prCap(P(w + 2, -fat - 0.4), P(w + 4.5, -fat - 1.2), 0.8, 0.8, R.wood);          // (the handles)
}
// tongs hung at the belt: from the belt point b, the reins down and back, the jaws closed
function smTongs(b, a, len, R) {
  const P = castAt(b, a);
  prPart(); prNoRim(); prCap(P(-2, -0.6), P(len, -0.9), 0.6, 0.6, R.iron); prPart(); prNoRim(); prCap(P(-2, 0.7), P(len, 1.1), 0.6, 0.6, R.iron);
  prPart(); prEll(P(len * 0.08), 1.1, 1.1, R.ironL);
  prPart(); prCap(P(-2, -0.4), P(-5, 1.5), 0.8, 0.7, R.iron); prPart(); prCap(P(-2, 0.4), P(-5, -1.6), 0.8, 0.7, R.iron);
}
// a leather apron's finish (after its polygon, same part): creases that run down it, light along its top edge, burn
// holes with a singed rim. cr: [[x, y0, y1], ..]; top: [a, b]; holes: [[x, y], ..]
function smLeather(cr, top, holes, R) {
  for (const [x, y0, y1, w] of cr) { prLine({ x, y: y0 }, { x: x + (w || 0), y: y1 }, R.apron.d, true); prLine({ x: x + 1, y: y0 + 2 }, { x: x + 1 + (w || 0), y: y1 - 2 }, R.apron.l, true); }
  prLine(top[0], top[1], R.apron.h, true);
  for (const [x, y] of holes) { prDot({ x, y }, PK('#050304')); prDot({ x: x + 1, y }, R.ember.d); prDot({ x, y: y + 1 }, R.apron.d); }
}
// soot: the part's pixels darkened a step, more of them toward y1 (a burnt hem), in short streaks
function smSoot(id, y0, y1, R, seed) {
  const B = [R.d, R.m, R.l, R.h];
  for (let Y = 0; Y < PR.h; Y++) { const yy = Y + PR.oy, k = clamp((yy - y0) / (y1 - y0), 0, 1); if (k <= 0) continue;
    for (let X = 0; X < PR.w; X++) { const i = Y * PR.SW + X; if (PR.id[i] !== id) continue; const b = B.indexOf(PR.col[i]); if (b <= 0) continue;
      if (hash2(X + PR.ox, Math.floor((yy + hash2(X + PR.ox, 0, seed) * 7) / 5), seed) < k * 0.9) PR.col[i] = B[b - 1]; } }          // (in streaks down the leather)
}
// burnt edges: ember-dark points and holes along a line
function smScorch(a, b, n, R, seed) {
  for (let i = 0; i < n; i++) { const k = hash2(i, 1, seed), q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - hash2(i, 2, seed) * 2.2 }; prDot(q, hash2(i, 3, seed) < 0.4 ? R.ember.d : R.apron.d); }
}

// ---------------------------------------------------------------- the rigs
function smBase(p, hip, L1, L2, hx) {
  const drop = Math.round(p.drop), lean = Math.round(p.lean), hipY = -hip + drop;
  return { drop, lean, hipY,
    front: smIK({ x: hx[0] + Math.round(lean * 0.2), y: hipY }, { x: p.ff, y: -3 }, L1, L2),
    back: smIK({ x: hx[1] + Math.round(lean * 0.2), y: hipY }, { x: p.fb, y: -3 }, L1, L2),
    hand: { x: p.rHx + lean * 0.5, y: p.rHy + drop }, handL: { x: p.lHx + lean * 0.5, y: p.lHy + drop } };
}
const SM_BASE = { fl: 1, drop: 0, lean: 0, tip: 0, ff: 9, fb: -9, rHx: 20, rHy: -48, lHx: 0, lHy: -40, ha: 85, hb: 6, heat: 1 };
const smP = o => Object.assign({}, SM_BASE, o);

// ---------------------------------------------------------------- A · the Forge-Bearer
const SMA_POSES = {
  // leaning on the sledge, its head on the ground in front; the free hand hooked in the pack's strap
  idle: smP({ rHx: 21, rHy: -57, lHx: 7, lHy: -62, ha: 82, hb: 3, heat: 1, ff: 10, fb: -10 }),
  // the sledge hauled up over the head in both hands, the body arched back under it
  windup: smP({ rHx: 6, rHy: -101, lHx: 1, lHy: -97, ha: -122, hb: 8, heat: 2, ff: 13, fb: -12, lean: -4, drop: 1, tip: -10 }),
  // brought down: the head on the ground well in front, the body bent over the haft
  strike: smP({ rHx: 18, rHy: -40, lHx: 11, lHy: -44, ha: 42, hb: 8, heat: 0, ff: 16, fb: -13, lean: 9, drop: 6, tip: 14 }),
};
function smRigA(p) {
  const G = smBase(p, 37, 18.5, 18, [4, -5]), ux = G.lean, y = G.hipY;
  G.pel = { x: Math.round(ux * 0.3), y: y - 3 };
  G.chest = { x: ux + 1, y: y - 25 }; G.sF = { x: ux + 7, y: y - 35 }; G.sB = { x: ux - 9, y: y - 36 };
  G.headX = ux - 6 + Math.round(p.tip / 10); G.headY = y - 56 + Math.round(Math.abs(p.tip) / 8);
  G.el = bwElbow(G.sF, G.hand, 16, 16, 1); G.elL = bwElbow(G.sB, G.handL, 16, 16, 1);
  G.forge = { x0: ux - 31, x1: ux - 7, y0: y - 44, y1: y - 6 };
  return G;
}
ART.smA = {
  rest: 'idle', facing: 'left', poses: SMA_POSES, mass: 3, stride: 26, hitY: 50, hitX: 10, front: 12, tall: 100, face: { x: 8, y: -84 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 8 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) {
    const G = smRigA(v.p), s = v.flip ? -1 : 1, F = G.forge;
    out.push({ x: v.x + s * ((F.x0 + F.x1) / 2), y: v.y + (F.y0 + 16), r: 40, col: [255, 130, 50], a: 0.3 });
    if (v.p.heat) { const c = castAt(G.hand, v.p.ha)(50); out.push({ x: v.x + s * c.x, y: v.y + c.y, r: v.p.heat > 1 ? 44 : 30, col: v.p.heat > 1 ? [255, 230, 180] : [255, 110, 50], a: v.p.heat > 1 ? 0.42 : 0.28 }); }
  },
  draw(p, st, o = {}) {
    const ch = castRamps(SMA), R = SMA.R, G = smRigA(p), t = st.t || 0, ux = G.lean, y = G.hipY, F = G.forge;
    prBegin(-120, -175, 130, 16);
    const hamBehind = p.ha < -60;
    // the pack: a squat iron firebox on the back, domed, riveted, its door on the side toward us
    const cx = (F.x0 + F.x1) / 2;
    prPart(); prEll({ x: cx, y: F.y0 + 1 }, (F.x1 - F.x0) / 2 - 1, 8, R.iron, 0.8);
    prPoly([{ x: F.x0, y: F.y0 }, { x: F.x1, y: F.y0 }, { x: F.x1 + 1, y: F.y1 - 2 }, { x: F.x1 - 2, y: F.y1 }, { x: F.x0 + 2, y: F.y1 }, { x: F.x0 - 1, y: F.y1 - 3 }], R.iron, 0.4);
    prStrokes(R.iron, Math.PI / 2, { len: 9, wid: 1, seed: 3, clump: 0.25 });
    for (const yy of [F.y0 + 1, F.y1 - 5]) { prLine({ x: F.x0, y: yy }, { x: F.x1, y: yy }, R.iron.d, true); prLine({ x: F.x0, y: yy + 1 }, { x: F.x1, y: yy + 1 }, R.ironL.l, true); for (let xx = F.x0 + 2; xx < F.x1; xx += 4) prDot({ x: xx, y: yy + 2 }, R.ironL.h); }
    // the chimney: up off the dome, a kink back, up again, a cap; a poker and a file hung on the side
    const c0 = { x: cx + 4, y: F.y0 - 5 }, cA = { x: cx + 4, y: F.y0 - 24 }, cB = { x: cx - 2, y: F.y0 - 30 }, c1 = { x: cx - 2, y: F.y0 - 44 };
    prPart(); prCap(c0, cA, 2.6, 2.4, R.iron); prCap(cA, cB, 2.4, 2.4, R.iron); prCap(cB, c1, 2.4, 2.2, R.iron);
    for (const q of [{ x: cx + 4, y: F.y0 - 12 }, cA, { x: cx - 2, y: F.y0 - 38 }]) prLine({ x: q.x - 2.6, y: q.y }, { x: q.x + 2.6, y: q.y }, R.iron.d, true);
    prPart(); prPoly([{ x: c1.x - 5, y: c1.y }, { x: c1.x - 1, y: c1.y - 4 }, { x: c1.x + 4, y: c1.y - 4 }, { x: c1.x + 5.5, y: c1.y }, { x: c1.x + 2, y: c1.y + 1 }, { x: c1.x - 2, y: c1.y + 1 }], R.iron, 0.4);
    prPart(); prCap({ x: F.x0 + 1, y: F.y0 + 3 }, { x: F.x0 - 4, y: F.y1 - 2 }, 0.8, 0.7, R.ironL); prPart(); prEll({ x: F.x0 + 1, y: F.y0 + 3 }, 1.2, 1.2, R.iron);
    { const dx = cx - 7, dy = F.y0 + 9, w = 13, h = 15;          // the door: an arched mouth, coals behind a grate
      prPart(); prPoly([{ x: dx - 1.5, y: dy + h + 1.5 }, { x: dx - 1.5, y: dy + 2 }, { x: dx + 2, y: dy - 2 }, { x: dx + w - 2, y: dy - 2 }, { x: dx + w + 1.5, y: dy + 2 }, { x: dx + w + 1.5, y: dy + h + 1.5 }], R.ironL, 0.3);
      prPart(); prPoly([{ x: dx, y: dy + h }, { x: dx, y: dy + 2.5 }, { x: dx + 2.5, y: dy }, { x: dx + w - 2.5, y: dy }, { x: dx + w, y: dy + 2.5 }, { x: dx + w, y: dy + h }], R.ember, 1.1);
      for (let i = 0; i < 7; i++) prDot({ x: dx + 1 + ((i * 5) % 11), y: dy + h - 1 - (i % 3) }, R.ember.d);          // (coals)
      for (let xx = dx + 2.5; xx < dx + w; xx += 3) prLine({ x: xx, y: dy + 1 }, { x: xx, y: dy + h }, R.iron.m, true);
      prLine({ x: dx + 1, y: dy + 6 }, { x: dx + w - 1, y: dy + 6 }, R.iron.m, true); }
    // the far arm, the far strap
    smArm(G.sB, G.elL, G.handL, R.cloth, R.skin, R.boot, R.skin, 4.4);
    if (hamBehind) smHammer(G, p, 'sledge', 50, R);
    // the anvil, hung off the belt behind on a short chain
    { const b = { x: G.pel.x - 9, y: y + 1 }, an = { x: G.pel.x - 20, y: y + 26 };
      smChain(b, { x: an.x + 2, y: an.y - 13 }, R.ironL, 1); smAnvil(an, -1, 0.95, R); }
    smLeg(G.back, R.cloth, R.boot, 6.8, 5.2, 3.6);
    // the body: hips, belly, a deep chest, the shoulders
    prPart(); prEll({ x: G.pel.x, y: y - 2 }, 11, 8.5, R.cloth); prEll({ x: Math.round(ux * 0.6) + 3, y: y - 13 }, 13, 11, R.cloth); prEll(G.chest, 15.5, 13, R.cloth);
    prEll(G.sB, 7, 6, R.cloth);
    smLeg(G.front, R.cloth, R.boot, 7, 5.4, 3.8);
    // the apron: a bib to the chest, down past the knees, burnt and ragged at the hem
    const px = G.pel.x;
    prPart(); prPoly([{ x: ux - 2, y: y - 33 }, { x: ux + 11, y: y - 33 }, { x: ux + 16, y: y - 20 }, { x: px + 17, y: y - 4 }, { x: px + 17, y: -14 }, { x: px + 12, y: -13 }, { x: px + 10, y: -15 }, { x: px + 4, y: -14 }, { x: px - 1, y: -15 }, { x: px - 6, y: -16 }, { x: px - 7, y: y + 4 }, { x: ux - 5, y: y - 16 }], R.apron, 0.6);
    smSoot(PR.cur, y - 6, -12, R.apron, 51);
    smLeather([[px + 4, y - 14, -16, 1], [px + 11, y - 6, -15, 2], [px - 2, y + 3, -16, -1]], [{ x: ux - 1, y: y - 33 }, { x: ux + 10, y: y - 33 }], [[px + 13, y + 16], [ux + 6, y - 25]], R);
    smScorch({ x: px - 6, y: -16 }, { x: px + 16, y: -13 }, 9, R, 4);
    for (const [x0, y0] of [[px + 9, y - 1], [ux + 3, y - 27]]) prDot({ x: x0, y: y0 }, R.ember.d);          // (burns)
    prLine({ x: px + 1, y: y - 4 }, { x: px + 6, y: y - 4 }, R.apron.h, true); prLine({ x: px + 1, y: y + 2 }, { x: px + 6, y: y + 2 }, R.apron.h, true);          // (a stitched patch)
    prLine({ x: px + 1, y: y - 4 }, { x: px + 1, y: y + 2 }, R.apron.h, true);
    prPart(); prPoly([{ x: px + 6, y: y + 6 }, { x: px + 14, y: y + 5 }, { x: px + 14, y: y + 13 }, { x: px + 6, y: y + 14 }], R.apron, 0.3);          // (a pocket, a file in it)
    prLine({ x: px + 6, y: y + 6 }, { x: px + 14, y: y + 5 }, R.apron.h, true);
    prPart(); prCap({ x: px + 9, y: y + 6 }, { x: px + 11, y: y - 1 }, 0.8, 0.6, R.ironL);
    // the belt over it, the tongs hung from it
    prPart(); prCap({ x: px - 11, y: y - 1 }, { x: px + 16, y: y - 2 }, 2.2, 2.2, R.boot);
    prPart(); prEll({ x: px + 4, y: y - 1.5 }, 2, 2, R.ironL);
    smTongs({ x: px - 4, y: y + 1 }, 104, 26, R);
    // the head, the hood's mantle round the neck and shoulders
    prPart(); prEll({ x: ux + 1, y: y - 38 }, 12, 5, R.hood);
    // (raised: the near arm and the sledge go behind the head, never across the face)
    const up = G.hand.y < G.headY + 14;
    if (up) smArm({ x: G.sF.x, y: G.sF.y }, G.el, G.hand, R.cloth, R.skin, R.boot, R.skin, 4.8);
    castHead(SMA, G, SMA.head, ch, p.tip);
    // the pack's straps over the shoulders, the bellows tucked under the near arm
    prPart(); prCap({ x: F.x1, y: F.y0 + 4 }, { x: G.sF.x + 2, y: G.sF.y - 1 }, 1.2, 1.2, R.boot);
    prPart(); prCap({ x: G.sF.x + 2, y: G.sF.y - 1 }, { x: ux + 10, y: y - 14 }, 1.2, 1.2, R.boot);
    smBellows({ x: ux + 23, y: y - 21 }, 200, 17, 5.5, R);
    if (!hamBehind) smHammer(G, p, 'sledge', 50, R);
    if (!up) smArm({ x: G.sF.x, y: G.sF.y }, G.el, G.hand, R.cloth, R.skin, R.boot, R.skin, 4.8);
    prPart(); prEll({ x: G.sF.x - 1, y: G.sF.y - 1 }, 6.5, 5, R.apron); prStrokes(R.apron, 1.6, { len: 9, wid: 1, seed: 11, clump: 0.12 });          // (a leather pauldron)
    smSmoke({ x: c1.x, y: c1.y - 4 }, R, 2);
    smEmbers(castAt(G.hand, p.ha)(50), p.heat, 4);
    sprKeep(st, true, o.tint, '#ffd0a0');
  },
};

// ---------------------------------------------------------------- B · the Kiln-Back
const SMB_POSES = {
  // hunched, the hammer hanging from the near hand, its head on the ground in front; the far hand on the chain
  idle: smP({ rHx: 31, rHy: -34, lHx: 3, lHy: -22, ha: 72, hb: 12, heat: 1, ff: 13, fb: -11, lean: 0 }),
  windup: smP({ rHx: 14, rHy: -86, lHx: -4, lHy: -26, ha: -100, hb: 6, heat: 2, ff: 15, fb: -12, lean: -6, drop: 0, tip: -12 }),
  strike: smP({ rHx: 34, rHy: -22, lHx: 4, lHy: -18, ha: 36, hb: 6, heat: 0, ff: 18, fb: -13, lean: 8, drop: 5, tip: 10 }),
};
function smRigB(p) {
  const G = smBase(p, 30, 15, 15, [3, -5]), ux = G.lean, y = G.hipY;
  G.pel = { x: Math.round(ux * 0.3), y: y - 2 };
  // the spine runs forward from the hips nearly level: the chest out in front, the hump over it, the head low under it
  G.chest = { x: ux + 12, y: y - 18 }; G.sF = { x: ux + 17, y: y - 26 }; G.sB = { x: ux + 6, y: y - 28 };
  G.hump = { x: ux - 2, y: y - 36 };
  G.headX = ux + 20 + Math.round(p.tip / 10); G.headY = y - 38 + Math.round(Math.abs(p.tip) / 10);
  G.el = bwElbow(G.sF, G.hand, 17, 18, 1); G.elL = bwElbow(G.sB, G.handL, 17, 18, 1);
  return G;
}
ART.smB = {
  rest: 'idle', facing: 'left', poses: SMB_POSES, mass: 3, stride: 22, hitY: 40, hitX: 12, front: 16, tall: 82, face: { x: 28, y: -60 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 8 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) {
    const G = smRigB(v.p), s = v.flip ? -1 : 1;
    out.push({ x: v.x + s * (G.hump.x - 10), y: v.y + G.hump.y + 4, r: 46, col: [255, 130, 50], a: 0.34 });
    if (v.p.heat) { const c = castAt(G.hand, v.p.ha)(34); out.push({ x: v.x + s * c.x, y: v.y + c.y, r: v.p.heat > 1 ? 44 : 30, col: v.p.heat > 1 ? [255, 230, 180] : [255, 110, 50], a: v.p.heat > 1 ? 0.42 : 0.28 }); }
  },
  draw(p, st, o = {}) {
    const ch = castRamps(SMB), R = SMB.R, G = smRigB(p), ux = G.lean, y = G.hipY, Hm = G.hump;
    prBegin(-125, -165, 135, 16);
    const hamBehind = p.ha < -60;
    // the anvil, dragged behind on the ground by its chain, a groove behind it
    const an = { x: -40 + Math.round(ux * 0.3), y: -1 };
    smAnvil(an, -1, 1.05, R);
    smChain({ x: an.x + 6, y: an.y - 11 }, G.handL, R.ironL, 3);
    prLine({ x: an.x + 8, y: -1 }, { x: an.x + 22, y: -1 }, R.iron.d);
    // the chimney: a crooked stack out of the back of the hump, leaning back, banded
    const k0 = { x: Hm.x - 8, y: Hm.y - 10 }, k1 = { x: Hm.x - 14, y: Hm.y - 26 }, k2 = { x: Hm.x - 22, y: Hm.y - 38 };
    prPart(); prCap(k0, k1, 3.4, 3, R.kiln); prPart(); prCap(k1, k2, 3, 2.6, R.kiln);
    prStrokes(R.kiln, -1.1, { len: 4, wid: 1, seed: 13 });
    for (const q of [k1, { x: lerp(k1.x, k2.x, 0.6), y: lerp(k1.y, k2.y, 0.6) }]) { prPart(); prCap({ x: q.x - 3.4, y: q.y - 1 }, { x: q.x + 3.4, y: q.y + 1.5 }, 1, 1, R.iron); }
    prPart(); prEll({ x: k2.x - 0.5, y: k2.y - 1 }, 3.8, 1.6, R.iron);
    for (let i = 0; i < 4; i++) smFree(k2.x - 2 + i, k2.y - 1, R.ember.d, true);          // (the mouth, lit from below)
    // the far arm: long, hanging, the chain in its fist
    smArm(G.sB, G.elL, G.handL, R.cloth, R.skin, R.boot, R.skin, 4.2);
    if (hamBehind) smHammer(G, p, 'peen', 34, R);
    smLeg(G.back, R.cloth, R.boot, 6.4, 5, 3.6);
    // the body: hips, the long back, the chest slung forward
    prPart(); prEll({ x: G.pel.x, y: y - 2 }, 10, 8.5, R.cloth); prCap({ x: G.pel.x - 1, y: y - 8 }, G.chest, 10, 12.5, R.cloth); prEll(G.sB, 6.5, 6, R.cloth);
    // the hump: the forge built onto the back, a beehive kiln of brick courses, an iron band round its foot
    prPart(); prPoly([{ x: Hm.x - 21, y: Hm.y + 13 }, { x: Hm.x - 20, y: Hm.y + 3 }, { x: Hm.x - 16, y: Hm.y - 6 }, { x: Hm.x - 10, y: Hm.y - 12 }, { x: Hm.x - 3, y: Hm.y - 15 }, { x: Hm.x + 4, y: Hm.y - 15 }, { x: Hm.x + 11, y: Hm.y - 11 }, { x: Hm.x + 16, y: Hm.y - 4 }, { x: Hm.x + 19, y: Hm.y + 5 }, { x: Hm.x + 18, y: Hm.y + 13 }], R.kiln, 0.95);
    const hid = PR.cur;
    for (let j = 0; j < 7; j++) {          // the courses, and the joints between bricks, staggered
      const yy = Hm.y - 12 + j * 3.6;
      for (let xx = -22; xx <= 20; xx++) { const X = Math.floor(Hm.x + xx - PR.ox), Y = Math.floor(yy - PR.oy), i = Y * PR.SW + X; if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h || PR.id[i] !== hid) continue;
        PR.col[i] = R.kiln.d;
        if (((xx + j * 3) % 6 + 6) % 6 === 0) for (let d = 1; d <= 3; d++) { const k = i + d * PR.SW; if (PR.id[k] === hid) PR.col[k] = R.kiln.d; }
        else if (hash2(xx, j, 41) < 0.12) { const k = i - PR.SW; if (PR.id[k] === hid && PR.col[k] !== R.kiln.d) PR.col[k] = R.kiln.h; } } }
    for (const [cx, cy] of [[-9, -7], [7, -10], [12, -1], [-15, 2], [2, -12]]) prDot({ x: Hm.x + cx, y: Hm.y + cy }, R.ember.m);          // (the fire showing through the joints)
    prLine({ x: Hm.x + 7, y: Hm.y - 10 }, { x: Hm.x + 9, y: Hm.y - 6 }, R.ember.d, true);
    prPart(); prCap({ x: Hm.x - 21, y: Hm.y + 10 }, { x: Hm.x + 19, y: Hm.y + 10 }, 1.6, 1.6, R.iron);
    for (let xx = -18; xx <= 16; xx += 4) prDot({ x: Hm.x + xx, y: Hm.y + 10 }, R.ironL.h);
    { const dx = Hm.x - 15, dy = Hm.y - 3, w = 11, h = 12;          // the door: an oven's arch low at the back, the fire behind a grate
      prPart(); prPoly([{ x: dx - 1.5, y: dy + h }, { x: dx - 1.5, y: dy + 3 }, { x: dx + 2, y: dy - 1.5 }, { x: dx + w - 2, y: dy - 1.5 }, { x: dx + w + 1.5, y: dy + 3 }, { x: dx + w + 1.5, y: dy + h }], R.ironL, 0.3);
      prPart(); prPoly([{ x: dx, y: dy + h }, { x: dx, y: dy + 3 }, { x: dx + 2.5, y: dy }, { x: dx + w - 2.5, y: dy }, { x: dx + w, y: dy + 3 }, { x: dx + w, y: dy + h }], R.ember, 1.1);
      for (let i = 0; i < 6; i++) prDot({ x: dx + 1 + ((i * 4) % 10), y: dy + h - 1 - (i % 2) }, R.ember.d);
      for (let xx = dx + 2; xx < dx + w; xx += 3) prLine({ x: xx, y: dy + 1 }, { x: xx, y: dy + h }, R.iron.m, true); }
    smLeg(G.front, R.cloth, R.boot, 6.6, 5.2, 3.8);
    // the apron hanging off the slung chest, straight down to the shins
    const ax = G.chest.x;
    prPart(); prPoly([{ x: ax - 7, y: y - 24 }, { x: ax + 8, y: y - 26 }, { x: ax + 12, y: y - 12 }, { x: ax + 11, y: -13 }, { x: ax + 6, y: -12 }, { x: ax + 3, y: -14 }, { x: ax - 3, y: -13 }, { x: ax - 8, y: -14 }, { x: ax - 10, y: y - 6 }], R.apron, 0.6);
    smSoot(PR.cur, y - 6, -12, R.apron, 51);
    smLeather([[ax + 1, y - 18, -14, -1], [ax + 7, y - 14, -13, 1]], [{ x: ax - 6, y: y - 24 }, { x: ax + 7, y: y - 26 }], [[ax - 5, y + 10]], R);
    smScorch({ x: ax - 8, y: -14 }, { x: ax + 11, y: -12 }, 9, R, 6);
    prDot({ x: ax + 2, y: y - 14 }, R.ember.d); prDot({ x: ax + 6, y: y - 4 }, R.ember.d);
    prPart(); prCap({ x: G.pel.x - 10, y: y - 3 }, { x: ax + 11, y: y - 6 }, 2.1, 2.1, R.boot);
    smTongs({ x: G.pel.x - 3, y: y - 2 }, 110, 22, R);
    // the head, low, out from under the hump's front; a hood and goggles
    castHead(SMB, G, SMB.head, ch, p.tip);
    prPart(); prEll({ x: G.headX + 6, y: G.headY + 15 }, 7, 3, R.hood);
    // the bellows, strapped under the near arm against the ribs
    smBellows({ x: G.chest.x + 15, y: y - 9 }, 200, 13, 4.5, R);
    if (!hamBehind) smHammer(G, p, 'peen', 34, R);
    smArm(G.sF, G.el, G.hand, R.cloth, R.skin, R.boot, R.skin, 4.6);
    prPart(); prEll({ x: G.sF.x - 1, y: G.sF.y - 1 }, 6, 4.6, R.apron); prStrokes(R.apron, 1.6, { len: 9, wid: 1, seed: 23, clump: 0.12 });
    smSmoke({ x: k2.x, y: k2.y - 2 }, R, 5, 30);
    smEmbers(castAt(G.hand, p.ha)(34), p.heat, 8);
    sprKeep(st, true, o.tint, '#ffd0a0');
  },
};

// ---------------------------------------------------------------- C · the Ash Smith
const SMC_POSES = {
  // the maul planted like a staff, its head up by the hat; the carrying pole over the far shoulder
  idle: smP({ rHx: 36, rHy: -58, lHx: 16, lHy: -66, ha: 92, hb: 4, heat: 1, ff: 8, fb: -9 }),
  windup: smP({ rHx: -14, rHy: -99, lHx: -17, lHy: -95, ha: -96, hb: 10, heat: 2, ff: 12, fb: -11, lean: -4, tip: -8 }),
  strike: smP({ rHx: 21, rHy: -38, lHx: 14, lHy: -42, ha: 52, hb: 10, heat: 0, ff: 15, fb: -12, lean: 8, drop: 5, tip: 12 }),
};
// (the maul is held by its middle when planted: its head is above the hand, so ha 92 is reversed: the drawn haft runs
// up from the hand. For the planted pose the hand holds 30 px from the butt.)
function smRigC(p) {
  const G = smBase(p, 36, 18, 17.5, [3, -4]), ux = G.lean, y = G.hipY;
  G.pel = { x: Math.round(ux * 0.3), y: y - 3 };
  G.chest = { x: ux + 1, y: y - 24 }; G.sF = { x: ux + 6, y: y - 34 }; G.sB = { x: ux - 7, y: y - 35 };
  G.headX = ux - 7 + Math.round(p.tip / 10); G.headY = y - 52 + Math.round(Math.abs(p.tip) / 8);
  G.el = bwElbow(G.sF, G.hand, 16, 16, 1); G.elL = bwElbow(G.sB, G.handL, 16, 16, 1);
  // the carrying pole on the far shoulder, tipped a little by the lean: front end and back end
  const a = (-6 + p.lean * 0.8) * D2R, sh = { x: G.sB.x + 2, y: G.sB.y - 3 };
  G.poleF = { x: sh.x + Math.cos(a) * 33, y: sh.y + Math.sin(a) * 33 }; G.poleB = { x: sh.x - Math.cos(a) * 30, y: sh.y - Math.sin(a) * 30 };
  G.pot = { x: G.poleB.x + 3, y: G.poleB.y + 30 };
  return G;
}
ART.smC = {
  rest: 'idle', facing: 'left', poses: SMC_POSES, mass: 3, stride: 26, hitY: 50, hitX: 10, front: 12, tall: 96, face: { x: 8, y: -80 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 8 }),
  idle(p, t, id) { castBreath(p, t, id); },
  glowOf(v, t, out) {
    const G = smRigC(v.p), s = v.flip ? -1 : 1;
    out.push({ x: v.x + s * G.pot.x, y: v.y + G.pot.y, r: 40, col: [255, 130, 50], a: 0.3 });
    if (v.p.heat) { const c = smCHead(G, v.p); out.push({ x: v.x + s * c.x, y: v.y + c.y, r: v.p.heat > 1 ? 44 : 30, col: v.p.heat > 1 ? [255, 230, 180] : [255, 110, 50], a: v.p.heat > 1 ? 0.42 : 0.28 }); }
  },
  draw(p, st, o = {}) {
    const ch = castRamps(SMC), R = SMC.R, G = smRigC(p), ux = G.lean, y = G.hipY;
    prBegin(-120, -180, 130, 16);
    const planted = p.ha > 80, hamBehind = p.ha < -60;
    // the pot-kiln hung off the back of the pole: a round clay belly on three chains, a tall thin flue up past the hat
    const P = G.pot;
    for (const dx of [-7, 7]) smChain({ x: G.poleB.x + dx * 0.25, y: G.poleB.y + 1 }, { x: P.x + dx, y: P.y - 11 }, R.ironL, 0);
    const f0 = { x: P.x - 2, y: P.y - 10 }, f1 = { x: P.x - 5, y: P.y - 66 };
    prPart(); prCap(f0, f1, 2, 1.7, R.iron);
    for (const k of [0.25, 0.5, 0.75]) prLine({ x: lerp(f0.x, f1.x, k) - 2, y: lerp(f0.y, f1.y, k) }, { x: lerp(f0.x, f1.x, k) + 2, y: lerp(f0.y, f1.y, k) }, R.iron.d, true);
    prPart(); prPoly([{ x: f1.x - 3.5, y: f1.y }, { x: f1.x, y: f1.y - 3 }, { x: f1.x + 3.5, y: f1.y }], R.iron, 0.3);
    prPart(); prPoly([{ x: P.x - 9, y: P.y - 12 }, { x: P.x + 9, y: P.y - 12 }, { x: P.x + 13, y: P.y - 4 }, { x: P.x + 13, y: P.y + 5 }, { x: P.x + 8, y: P.y + 12 }, { x: P.x - 8, y: P.y + 12 }, { x: P.x - 13, y: P.y + 5 }, { x: P.x - 13, y: P.y - 4 }], R.kiln, 0.9);
    prStrokes(R.kiln, (x, yy) => Math.atan2(yy - P.y, x - P.x) + Math.PI / 2, { len: 4, wid: 1, seed: 31, clump: 0.3 });
    prPart(); prCap({ x: P.x - 10, y: P.y - 11 }, { x: P.x + 10, y: P.y - 11 }, 1.3, 1.3, R.iron);
    prPart(); prCap({ x: P.x - 13, y: P.y + 3 }, { x: P.x + 13, y: P.y + 3 }, 1, 1, R.iron);
    { prPart(); prPoly([{ x: P.x - 5, y: P.y + 9 }, { x: P.x - 5, y: P.y - 3 }, { x: P.x - 2, y: P.y - 6 }, { x: P.x + 2, y: P.y - 6 }, { x: P.x + 5, y: P.y - 3 }, { x: P.x + 5, y: P.y + 9 }], R.ember, 1);          // the door
      for (const xx of [-2, 1]) prLine({ x: P.x + xx, y: P.y - 5 }, { x: P.x + xx, y: P.y + 9 }, R.iron.m, true); }
    for (const [cx, cy] of [[-10, 0], [9, -7], [10, 8]]) prDot({ x: P.x + cx, y: P.y + cy }, R.ember.d);
    // the far arm, up on the pole
    smArm(G.sB, G.elL, G.handL, R.coat, R.skin, R.boot, R.skin, 4);
    if (hamBehind) smCMaul(G, p, R);
    smLeg(G.back, R.coat, R.boot, 6.4, 5, 3.5);
    // the coat: long, open, burnt, its tails torn; the body under it
    prPart(); prPoly([{ x: ux - 12, y: y - 32 }, { x: ux + 4, y: y - 36 }, { x: ux + 13, y: y - 26 }, { x: G.pel.x + 10, y: y }, { x: G.pel.x + 8, y: -12 }, { x: G.pel.x + 3, y: -8 }, { x: G.pel.x - 2, y: -13 }, { x: G.pel.x - 7, y: -7 }, { x: G.pel.x - 12, y: -12 }, { x: G.pel.x - 17, y: -6 }, { x: G.pel.x - 16, y: y + 8 }], R.coat, 0.6);
    prStrokes(R.coat, Math.PI / 2 + 0.15, { len: 14, wid: 1, seed: 33, clump: 0.14 });
    prPart(); prEll(G.chest, 14, 12.5, R.cloth); prEll({ x: G.pel.x + 2, y: y - 8 }, 12, 10, R.cloth);
    smLeg(G.front, R.coat, R.boot, 6.6, 5.2, 3.6);
    // the apron, over the coat; the rope belt; tongs; a string of clay tokens like the herders'
    const px = G.pel.x;
    prPart(); prPoly([{ x: ux - 1, y: y - 32 }, { x: ux + 10, y: y - 32 }, { x: ux + 14, y: y - 18 }, { x: px + 15, y: y - 2 }, { x: px + 14, y: -16 }, { x: px + 9, y: -15 }, { x: px + 6, y: -17 }, { x: px + 1, y: -16 }, { x: px - 4, y: -17 }, { x: px - 5, y: y + 3 }, { x: ux - 4, y: y - 16 }], R.apron, 0.6);
    smSoot(PR.cur, y - 6, -12, R.apron, 51);
    smLeather([[px + 3, y - 12, -17, 0], [px + 9, y - 4, -16, 2]], [{ x: ux, y: y - 32 }, { x: ux + 9, y: y - 32 }], [[px + 11, y + 12], [px - 1, y + 20]], R);
    smScorch({ x: px - 4, y: -17 }, { x: px + 14, y: -15 }, 8, R, 8);
    prDot({ x: px + 7, y: y - 10 }, R.ember.d);
    prPart(); prCap({ x: px - 12, y: y - 1 }, { x: px + 14, y: y - 2 }, 1.8, 1.8, R.rope);
    for (const k of [3, 5, 7]) prDot({ x: px + k, y: y + 1 + (k >> 2) }, R.clay.m);
    smTongs({ x: px - 6, y: y + 1 }, 100, 24, R);
    // the mantle and the masked head under the wide hat
    prPart(); prPoly([{ x: ux - 13, y: y - 30 }, { x: ux - 8, y: y - 38 }, { x: ux + 8, y: y - 39 }, { x: ux + 14, y: y - 30 }, { x: ux + 9, y: y - 27 }, { x: ux + 4, y: y - 30 }, { x: ux - 2, y: y - 26 }, { x: ux - 7, y: y - 29 }], R.coat, 0.6);
    
    // the carrying pole, over the far shoulder, behind the head
    prPart(); prCap(G.poleB, G.poleF, 1.5, 1.5, R.wood); prLine({ x: G.poleB.x + 2, y: G.poleB.y - 1 }, { x: G.poleF.x - 2, y: G.poleF.y - 1 }, R.wood.h, true);
    const up = G.hand.y < G.headY + 14;
    if (up) { if (!hamBehind) smCMaul(G, p, R); smArm(G.sF, G.el, G.hand, R.coat, R.skin, R.boot, R.skin, 4.6); }
    castHead(SMC, G, SMC.head, ch, p.tip);
    { const k = Math.round(p.tip / 8), cx = G.headX + 9 + k, by = G.headY + 4 + Math.max(0, k), H = R.hat;
      prPart(); prPoly([{ x: cx - 7, y: by }, { x: cx - 6, y: by - 7 }, { x: cx + 5, y: by - 7 }, { x: cx + 7, y: by }], H, 0.6);
      prLine({ x: cx - 6, y: by - 1 }, { x: cx + 6, y: by - 1 }, R.clay.d, true);
      prPart(); prPoly([{ x: cx - 21, y: by + 4 + k }, { x: cx - 15, y: by + 0.5 + k * 0.6 }, { x: cx - 7, y: by - 0.8 }, { x: cx + 7, y: by - 0.8 }, { x: cx + 15, y: by + 0.5 - k * 0.6 }, { x: cx + 21, y: by + 4 - k },
        { x: cx + 15, y: by + 3.6 - k * 0.6 }, { x: cx + 6, y: by + 2.8 }, { x: cx - 6, y: by + 2.8 }, { x: cx - 15, y: by + 3.6 + k * 0.6 }], H, 0.45);
      prLine({ x: cx - 14, y: by + 0.5 + k * 0.6 }, { x: cx + 13, y: by + 0.5 - k * 0.6 }, H.h, true);
      for (const xx of [-11, 4, 12]) prDot({ x: cx + xx, y: by + 2 }, R.ember.d);          // (singed through)
      prDot({ x: cx - 17, y: by + 3 }, PK('#000000')); }
    // the anvil hung off the pole's front end on a chain
    { const an = { x: G.poleF.x - 1, y: G.poleF.y + 34 }; smChain({ x: G.poleF.x - 1, y: G.poleF.y + 1 }, { x: an.x + 1, y: an.y - 12 }, R.ironL, 0); smAnvil(an, -1, 0.9, R); }
    // the bellows under the near arm
    smBellows({ x: ux + 19, y: y - 22 }, 196, 14, 4.6, R);
    if (!up) { if (!hamBehind) smCMaul(G, p, R); smArm(G.sF, G.el, G.hand, R.coat, R.skin, R.boot, R.skin, 4.6); }
    smSmoke({ x: f1.x, y: f1.y - 3 }, R, 7, 26);
    smEmbers(smCHead(G, p), p.heat, 12);
    sprKeep(st, true, o.tint, '#ffd0a0');
  },
};
// the maul: planted, it is held by its middle, the butt on the ground below the hand and the head above it
function smCHead(G, p) { return p.ha > 80 ? castAt(G.hand, p.ha - 180)(22) : castAt(G.hand, p.ha)(36); }
function smCMaul(G, p, R) {
  if (p.ha > 80) { const q = Object.assign({}, p, { ha: p.ha - 180, hb: -G.hand.y - 2 }); return smHammer(G, q, 'maul', 22, R); }
  return smHammer(G, p, 'maul', 36, R);
}

for (const [k, n] of [['smA', 'The Forge-Bearer'], ['smB', 'The Kiln-Back'], ['smC', 'The Ash Smith']])
  KITS[k] = { name: n, art: k, hp: 6400, stats: { str: 66, def: 28, res: 14, spd: 17 }, stagger: 52, moves: [] };
