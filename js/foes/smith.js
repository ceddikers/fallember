'use strict';
// THE EMBER SMITH (area 2 act 1's elite, plan 25 section 2.1): how it is drawn, its poses, its idle, its arrival and
// its fall. Its moves, kit and rule are in js/foes/smith-moves.js; its effects and sounds in js/foes/smith-fx.js.
// Look A, "the Forge-Bearer", the user's pick from docs/look/foes/smith-looks.png (tools/smith-concept.js, kind smA):
//  - towering and broad in the back, a leather hood, a scarf over the mouth, two fire-lit eyes;
//  - an iron stove strapped on like a pack, a bent chimney smoking over the head, a glowing door on its side;
//  - a burnt leather apron with a small iron plate on the bib, a belt with the tongs, a water skin and the anvil's chain;
//  - the anvil hung off the belt behind on that chain; a bellows under the near arm;
//  - a long sledgehammer whose head shows the iron's heat: cold (grey), red, white.
// Dark all over with one accent: the iron's heat. Drawn the Bell Wardens' / Herder's way (pixel-letter head, the rest
// in code), mirrored to face the party: in a pose, x+ is toward them.
//
// Pose channels (cast.js's body channels, then):
//   rHx rHy  the hammer hand        lHx lHy the other hand      l2 where the other hand holds the haft (-99: free)
//   ha       the hammer's angle from the hand (0 at the party, 90 down, -90 up)     hb  butt past the hand
//   gsl      the grip slid up the haft (choked up)          hm   the hammer hung in the belt (the hand free)
//   sx       the whole of him shifted along the floor       go gait  walking (view.js sets the gait)
//   an ax ay the anvil: 0 on its chain at the belt, 1 set down at (ax, ay); anh: drawn by the effects instead (world)
//   bil      a billet of hot iron on the anvil              mwb  the Masterwork's blade forged on it (0..3 strikes)
//   tg ta tl tj tc rv  the tongs: in the hand (tg), their angle, length, open (tj); held in them (tc: 1..3 horseshoes,
//            4 the rivet strip with rv rivets left)
//   ld la lm the ladle in the free hand, its angle, how full
//   gw       the greatsword in the hands instead of the hammer (along ha); gL its length; gbd bent; gcl cooled to grey;
//            gdr being drawn out of the forge (only the part outside the door shows)
//   fg fgx ft the forge: 0 on his back, 1 set on the floor in front at fgx, tipped ft degrees toward the party
//   door     the forge door open (also open for good from half health: state)        dark  the forge gone out (his fall)
//   bl blx bp the bellows: 0 under the near arm, 1 on the floor at blx; squeezed flat (bp)
//   aps      the apron's swing (lagged)    spit stm  the idle's spit and the steam off the iron    heat  the iron (state)

const ES_R = {
  hood: ['#0c0a0a', '#1d1816', '#302724', '#4a3d36'],
  apron: ['#120a07', '#28180f', '#40291a', '#5e4028'],
  cloth: ['#09080b', '#141218', '#221f27', '#36323c'],
  skin: ['#1a1414', '#342828', '#523e38', '#725a50'],
  iron: ['#0c0c10', '#1e1e26', '#363642', '#5e5e6c'],
  ironL: ['#16161c', '#2c2c36', '#4c4c5a', '#80808e'],
  cold: ['#1c1c22', '#3e3e48', '#6c6c78', '#a0a0ac'],
  red: ['#420a04', '#901e08', '#da481a', '#ff9c52'],
  white: ['#b85418', '#ffae48', '#ffe6ae', '#fff8ec'],
  ember: ['#4a1004', '#b83208', '#f47a1c', '#ffd070'],
  ash: ['#16141a', '#2a2630', '#46424c', '#6a6670'],
  wood: ['#0e0a08', '#22170f', '#3a2818', '#56402a'],
  rope: ['#2a2018', '#5a4630', '#8a7050', '#b09670'],
  boot: ['#0a0808', '#1a1412', '#2c221c', '#44362c'],
  skinW: ['#141c22', '#22303a', '#344a56', '#4c6672'],
};
const ES_HEAT = ['cold', 'red', 'white'];
const ESK = { ramps: ES_R, pal: { h: '#0c0a0a', H: '#1d1816', j: '#302724', J: '#4a3d36', d: '#1e1410', s: '#3a281e', S: '#58402e',
  i: '#e0601c', e: '#060404', f: '#141218', F: '#221f27', g: '#36323c' } };
ESK.head = [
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
// the same head, the eyes gone dark (his fall: the forge goes out)
ESK.headDark = ESK.head.map(r => r.replace(/i/g, 's'));
const ES_HAM = 50, ES_SWORD = 86;          // the hammer: hand to the head's middle; the greatsword: hand to its point

// ---------------------------------------------------------------- parts
function esIK(H, F, L1, L2) {
  const dx = F.x - H.x, dy = F.y - H.y, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05);
  const a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  const K = { x: H.x + Math.cos(a - k) * L1, y: H.y + Math.sin(a - k) * L1 };
  const u = Math.hypot(F.x - K.x, F.y - K.y) || 1;
  return { H, K, F: { x: K.x + (F.x - K.x) / u * Math.min(u, L2), y: K.y + (F.y - K.y) / u * Math.min(u, L2) } };
}
function esLeg(L, W, B, r0, r1, rb) {
  const m = { x: lerp(L.K.x, L.F.x, 0.42), y: lerp(L.K.y, L.F.y, 0.42) };
  prPart(); prCap(L.H, L.K, r0, r1, W);
  prPart(); prCap(L.K, m, r1, r1 - 0.4, W);
  prPart(); prCap(m, L.F, rb + 0.5, rb, B);
  prPart(); prCap({ x: L.F.x - rb * 0.5, y: L.F.y + 0.4 }, { x: L.F.x + rb * 1.8, y: L.F.y + 0.9 }, rb * 0.8, rb * 0.62, B);
  prLine({ x: L.F.x - rb * 0.9, y: L.F.y + 1.6 }, { x: L.F.x + rb * 2.2, y: L.F.y + 1.6 }, B.d, true);
  prLine({ x: m.x - rb, y: m.y + 0.5 }, { x: m.x + rb, y: m.y + 0.5 }, B.l, true);
}
function esArm(s, e, h, Wup, Wfore, Cuff, Hand, r) {
  prPart(); prCap(s, e, r, r * 0.86, Wup);
  const c = { x: lerp(e.x, h.x, 0.62), y: lerp(e.y, h.y, 0.62) };
  prPart(); prCap(e, c, r * 0.84, r * 0.8, Wfore);
  prPart(); prCap(c, h, r * 0.92, r * 0.9, Cuff);
  const u = { x: h.x - c.x, y: h.y - c.y }, L = Math.hypot(u.x, u.y) || 1, n = { x: -u.y / L * r * 0.9, y: u.x / L * r * 0.9 };
  for (const k of [0.3, 0.7]) { const q = { x: lerp(c.x, h.x, k), y: lerp(c.y, h.y, k) }; prLine({ x: q.x - n.x, y: q.y - n.y }, { x: q.x + n.x, y: q.y + n.y }, Cuff.d, true); prDot({ x: q.x + n.x * 0.4, y: q.y + n.y * 0.4 }, PK('#80808e')); }
  prLine({ x: e.x - n.x * 0.3, y: e.y - n.y * 0.3 }, { x: c.x - n.x * 0.3, y: c.y - n.y * 0.3 }, Wfore.d, true);
  prPart(); prEll(h, r * 0.82, r * 0.76, Hand);
  prDot({ x: h.x - 1, y: h.y - r * 0.5 }, Hand.h); prDot({ x: h.x + 1, y: h.y - r * 0.55 }, Hand.h);
}
// pixels with no outline, shadow or rim (smoke, steam, embers): only into empty pixels unless over is set
function esFree(x, y, c, over) {
  const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy);
  if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return;
  const i = Y * PR.SW + X;
  if (PR.col[i] && !over) return;
  PR.col[i] = c; PR.id[i] = SMEAR;
}
// smoke off the chimney's mouth: a ragged column that leans back and thins (dithered greys); puff: a stamp of the bellows
function esSmoke(m, seed, h, puff) {
  const G = [PK('#3a3438'), PK('#2a2529'), PK('#1c181c')];
  for (let j = 0; j < h; j++) {
    const k = j / h, cx = m.x - k * k * 14 + Math.sin(j * 0.45 + seed) * 1.6, w = 1.6 + k * 4.5 + puff * 3 * (1 - k);
    for (let x = -Math.ceil(w); x <= Math.ceil(w); x++) {
      const d = Math.abs(x) / w, hh = hash2(Math.round(cx + x), j, seed);
      if (d > 1 || hh < k * 0.75 + d * 0.35 - puff * 0.25) continue;
      esFree(cx + x, m.y - 1 - j, G[Math.min(2, Math.floor(k * 2.2 + d * 0.9))]);
    }
  }
}
function esEmbers(c, heat, seed, n = 6) {
  if (!heat) return;
  const T = heat > 1 ? [PK('#fff8ec'), PK('#ffe6ae'), PK('#ffae48')] : [PK('#ffd070'), PK('#f47a1c'), PK('#b83208')];
  for (let i = 0; i < n * heat; i++) { const h = q => hash2(i, q, seed); esFree(c.x + (h(1) - 0.5) * 18, c.y - 3 - h(2) * (heat > 1 ? 18 : 12), T[Math.floor(h(3) * 3)]); }
}
function esChain(a, b, R, sag = 0) {
  const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(L / 1.8));
  for (let i = 0; i <= n; i++) {
    const k = i / n, q = { x: lerp(a.x, b.x, k), y: Math.min(-0.5, lerp(a.y, b.y, k) + Math.sin(k * Math.PI) * sag) };
    prPart(); if (i % 2) prEll(q, 0.9, 0.9, R, 0.6); else prCap({ x: q.x - 0.8, y: q.y }, { x: q.x + 0.8, y: q.y }, 0.9, 0.9, R, 0.6);
  }
}
// the anvil, side on: c is the middle of its foot, d 1 its horn toward +x, s its size. Returns the middle of its face.
function esAnvil(c, d, s, R) {
  const P = (x, y) => ({ x: c.x + x * d * s, y: c.y + y * s });
  prPart(); prPoly([P(-10, -13), P(5, -13), P(9, -12.4), P(15, -11.2), P(9, -9.8), P(5, -9), P(3, -8.6), P(3.4, -4.2), P(7, -3.2), P(7.4, 0), P(-8.4, 0), P(-8, -3.2), P(-4.4, -4.2), P(-4, -8.6), P(-10, -9.6)], R.iron, 0.45);
  prLine(P(-9.5, -12.6), P(5, -12.6), R.ironL.h, true);
  prLine(P(-9.5, -12), P(4, -12), R.ironL.l, true);
  prDot(P(-7, -12.4), R.iron.d); prDot(P(-5, -12.4), R.iron.d);
  prLine(P(-3.4, -7.8), P(-3.4, -4.8), R.iron.d, true);
  prLine(P(-7.6, -1.6), P(6.8, -1.6), R.iron.d, true);
  return P(-2.5, -13);
}
// a sledge's head across the haft at k along `at`, in heat ramp H
function esSledge(at, k, H) {
  prPart(); prPoly([at(k - 5, -8), at(k - 4, -9.5), at(k + 4, -9.5), at(k + 5, -8), at(k + 5, 8), at(k + 4, 9.5), at(k - 4, 9.5), at(k - 5, 8)], H, 0.5);
  prLine(at(k - 3.8, -9.2), at(k + 3.8, -9.2), H.h, true); prLine(at(k - 3.8, 9.2), at(k + 3.8, 9.2), H.h, true);
  prLine(at(k, -6), at(k, 6), H.d, true);
  for (const s of [-3, 3]) prDot(at(k + 2.5, s), H.d);
}
// the hammer from hand h along ang: the haft, the grip's wrapping, the collar and the head (len from the hand)
function esHammer(h, ang, len, hb, R, H) {
  const at = castAt(h, ang);
  prPart(); prCap(at(-hb), at(len - 3), 1.4, 1.6, R.wood);
  for (const k of [-hb + 1.5, -hb + 3.5]) prLine(at(k, -1.6), at(k, 1.6), R.rope.m, true);
  prLine(at(-hb + 5, 0.8), at(len - 6, 0.8), R.wood.h, true);
  prPart(); prCap(at(len - 7), at(len - 4.5), 2.3, 2.3, R.iron);
  esSledge(at, len, H);
  return at(len);
}
// the unfinished greatsword: a rough tang wrapped in rag, no guard but a bar of iron, a long blade hammered thin, its
// edge ragged. White hot (cooled: grey). bend: the outer part sags. vis: how much of it is out of the forge (from the hilt)
function esSword(h, ang, L, bend, cool, vis, R, wd = 1) {
  // (the coordinator's pass) white-hot and broad: wd widens it; it cools white, then red, then grey
  const W = R.white, Rd = R.red, C = R.cold, mix = (a, b, c) => ({ d: c > 0.66 ? b.d : a.d, m: c > 0.5 ? b.m : a.m, l: c > 0.33 ? b.l : a.l, h: c > 0.16 ? b.h : a.h, sep: a.sep });
  const B = cool <= 0 ? W : cool < 0.5 ? mix(W, Rd, cool * 2) : cool < 1 ? mix(Rd, C, cool * 2 - 1) : C, at0 = castAt(h, ang), bk = L * 0.55;
  const at = (k, s = 0) => { if (k <= bk || !bend) return at0(k, s); const q = castAt(at0(bk), ang + bend * 42 * clamp((k - bk) / (L - bk), 0, 1) * 1.4)(k - bk, s); return q; };
  const end = Math.min(L, vis);
  prPart(); prCap(at(-9 * Math.min(wd, 1.6)), at(3), 1.3 + 0.3 * wd, 1.3 + 0.3 * wd, R.rope);          // (the tang, wrapped)
  if (end < 4) return at(end);
  prPart(); prCap(at(3, -4.5 * wd), at(3, 4.5 * wd), 1.4 + 0.4 * wd, 1.4 + 0.4 * wd, R.iron);          // (a bar for a guard)
  if (end > 5) {
    const pts = [], n = 14;
    for (let i = 0; i <= n; i++) { const k = 5 + (end - 5) * i / n, w = (3.2 - 1.4 * (k / L)) * wd + (hash2(i, 3, 7) - 0.5) * 0.8; pts.push(at(k, -w)); }
    pts.push(at(end + (end >= L ? 3 + 2 * wd : 0), 0));
    for (let i = n; i >= 0; i--) { const k = 5 + (end - 5) * i / n, w = (2.6 - 1.1 * (k / L)) * wd + (hash2(i, 5, 7) - 0.5) * 1.1; pts.push(at(k, w)); }
    prPart(); prNoRim(); prPoly(pts, B, 0.4);
    // the core runs hottest: a bright spine down the middle, and the fuller's line
    for (let o = -Math.floor(wd * 0.6); o <= Math.floor(wd * 0.6); o++) prLine(at(7, o * 0.8 - 0.4), at(end - 2 - wd, o * 0.8 - 0.4), B.h, true);
    prLine(at(7, 0.9 * wd), at(end - 4, 0.9 * wd), B.l, true);
    for (let i = 0; i < 6 + 4 * wd; i++) { const k = 10 + (end - 14) * hash2(i, 9, 2); if (k < end - 2) prDot(at(k, (hash2(i, 4, 2) - 0.3) * 2 * wd), B.d); }          // (hammer marks)
  }
  return at(end);
}
// the forge: an iron firebox, domed, riveted, its door on the side toward us, a bent chimney. o: the middle of its
// bottom, a: tipped (degrees, toward +x). door 0..1 open; fire: how lit (0 out). Returns its points.
function esForge(o, a, door, fire, R, flick, pipe = 1) {
  const ca = Math.cos(a * D2R), sa = Math.sin(a * D2R), P = (x, y) => ({ x: o.x + x * ca - y * sa, y: o.y + x * sa + y * ca });
  const w = 12, h = 38;
  // the box with a domed top
  const dome = []; for (let i = 0; i <= 8; i++) { const k = Math.PI * i / 8; dome.push(P(-w * Math.cos(k), -h - 7 * Math.sin(k))); }
  prPart(); prPoly([P(-w - 1, -3), P(-w, -h)].concat(dome).concat([P(w, -h), P(w + 1, -2), P(w - 2, 0), P(-w + 2, 0)]), R.iron, 0.4);
  prStrokes(R.iron, Math.PI / 2 + a * D2R, { len: 9, wid: 1, seed: 3, clump: 0.25 });
  for (const yy of [-h + 1, -5]) { prLine(P(-w, yy), P(w, yy), R.iron.d, true); prLine(P(-w, yy + 1), P(w, yy + 1), R.ironL.l, true); for (let xx = -w + 2; xx < w; xx += 4) prDot(P(xx, yy + 2), R.ironL.h); }
  // the chimney: up off the dome, a kink back, up again, a cap
  const c0 = P(4, -h - 5), cA = P(4, -h - 24), cB = P(-2, -h - 30), c1 = P(-2, -h - 44);
  if (pipe < 0.5) {          // (Slag Wave: the kick knocked the pipe off; a torn stub is left)
    prPart(); prCap(c0, P(4, -h - 11), 2.6, 2.6, R.iron); prPoly([P(1.4, -h - 11), P(3, -h - 14), P(5, -h - 12), P(6.6, -h - 13), P(6.6, -h - 10), P(1.4, -h - 10)], R.iron, 0.4);
  } else {
  prPart(); prCap(c0, cA, 2.6, 2.4, R.iron); prCap(cA, cB, 2.4, 2.4, R.iron); prCap(cB, c1, 2.4, 2.2, R.iron);
  for (const q of [P(4, -h - 12), cA, P(-2, -h - 38)]) prLine({ x: q.x - 2.6 * ca, y: q.y - 2.6 * sa }, { x: q.x + 2.6 * ca, y: q.y + 2.6 * sa }, R.iron.d, true);
  prPart(); prPoly([P(-7, -h - 44), P(-3, -h - 48), P(2, -h - 48), P(3.5, -h - 44), P(0, -h - 43), P(-4, -h - 43)], R.iron, 0.4);
  }
  // a poker hung on the side
  prPart(); prCap(P(-w + 1, -h + 3), P(-w - 4, -4), 0.8, 0.7, R.ironL); prPart(); prEll(P(-w + 1, -h + 3), 1.2, 1.2, R.iron);
  // the door: an arched mouth, coals behind a grate; open, the plate swung out toward us and the fire showing
  const dx = -7, dy = -h + 9, dw = 13, dh = 15, F = fire > 0.05;
  prPart(); prPoly([P(dx - 1.5, dy + dh + 1.5), P(dx - 1.5, dy + 2), P(dx + 2, dy - 2), P(dx + dw - 2, dy - 2), P(dx + dw + 1.5, dy + 2), P(dx + dw + 1.5, dy + dh + 1.5)], R.ironL, 0.3);
  prPart(); prPoly([P(dx, dy + dh), P(dx, dy + 2.5), P(dx + 2.5, dy), P(dx + dw - 2.5, dy), P(dx + dw, dy + 2.5), P(dx + dw, dy + dh)], F ? R.ember : R.iron, 1.1);
  const mouthId = PR.cur;
  for (let i = 0; i < 7; i++) prDot(P(dx + 1 + ((i * 5) % 11), dy + dh - 1 - (i % 3)), F ? R.ember.d : R.iron.d);
  if (door < 0.5) {
    for (let xx = dx + 2.5; xx < dx + dw; xx += 3) prLine(P(xx, dy + 1), P(xx, dy + dh), R.iron.m, true);
    prLine(P(dx + 1, dy + 6), P(dx + dw - 1, dy + 6), R.iron.m, true);
  } else {
    // open: the fire stands up in the mouth, one body, licking with the frames (flick), hottest low in the middle
    if (F) for (let xx = 0; xx <= dw; xx++) {
      const k = xx / dw, hgt = Math.round(fire * (dh * 0.55 + dh * 0.35 * Math.sin(k * Math.PI) + 2.5 * Math.sin(xx * 1.3 + flick * 1.7) + 1.5 * hash2(xx, flick, 5)));
      for (let j = 0; j < hgt; j++) { const w2 = j / Math.max(1, hgt), q = P(dx + xx, dy + dh - 1 - j);
        const X = Math.floor(q.x - PR.ox), Y = Math.floor(q.y - PR.oy); if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h || PR.id[Y * PR.SW + X] !== mouthId) continue;
        PR.col[Y * PR.SW + X] = w2 < 0.35 ? PK('#fff4cc') : w2 < 0.65 ? R.ember.h : w2 < 0.85 ? R.ember.l : R.ember.m; }
    }
    // the plate, swung out on its hinge: seen edge on, a narrow slab with its grate, standing off the near side
    prPart(); prPoly([P(dx - 2, dy - 1), P(dx - 5, dy + 1), P(dx - 5, dy + dh + 3), P(dx - 2, dy + dh + 1)], R.ironL, 0.2);
    prLine(P(dx - 4, dy + 2), P(dx - 4, dy + dh + 1), R.iron.d, true);
  }
  return { door: P(dx + dw / 2, dy + dh / 2), mouth: P(-2, -h - 48), top: P(0, -h - 7), lip: P(0, -h) };
}
function esTongs(b, a, len, open, R) {
  const P = castAt(b, a), o = open * 2.2;
  prPart(); prNoRim(); prCap(P(-2, -0.6), P(len, -0.9 - o), 0.6, 0.6, R.iron); prPart(); prNoRim(); prCap(P(-2, 0.7), P(len, 1.1 + o), 0.6, 0.6, R.iron);
  prPart(); prEll(P(len * 0.08), 1.1, 1.1, R.ironL);
  prPart(); prCap(P(len - 0.5, -0.9 - o), P(len + 2, -0.2 - o * 0.6), 0.8, 0.6, R.iron); prPart(); prCap(P(len - 0.5, 1.1 + o), P(len + 2, 0.3 + o * 0.6), 0.8, 0.6, R.iron);
  return P(len + 1.5);
}
// a horseshoe at c (open end along ang), heat ramp H
function esShoe(c, ang, H, s = 1) {
  const at = castAt(c, ang), pts = [];
  for (let i = 0; i <= 10; i++) { const k = Math.PI * (0.15 + 0.7 * i / 10) * 2 - Math.PI * 0.3; pts.push(at(-Math.cos(k) * 3.2 * s, Math.sin(k) * 3.4 * s)); }
  prPart(); prChain(pts, pts.map(() => 0.9 * s), H, 0.6);
  prDot(at(-2.6 * s, 0), H.h);
}
// the bellows: the nozzle at n pointing along a, w long, fat across; sq squeezed flat
function esBellows(n, a, w, fat, sq, R) {
  const P = castAt(n, a), f = fat * (1 - 0.6 * sq);
  prPart(); prCap(P(0), P(5), 0.9, 1.4, R.iron);
  prPart(); prPoly([P(4, 0), P(w, -f), P(w + 1.5, -f * 0.2), P(w + 1.5, f * 0.2), P(w, f)], R.hood, 0.6);
  for (const k of [0.45, 0.65, 0.85]) prLine(P(4 + (w - 4) * k, -f * k + 0.6), P(4 + (w - 4) * k, f * k - 0.6), R.hood.h, true);
  prPart(); prCap(P(4, -0.6), P(w + 2, -f - 0.4), 1, 1.2, R.rope);
  prPart(); prCap(P(4, 0.6), P(w + 2, f + 0.4), 1, 1.2, R.rope);
  prPart(); prCap(P(w + 2, -f - 0.4), P(w + 4.5, -f - 1.2), 0.8, 0.8, R.wood);
}
function esLeather(cr, top, holes, R) {
  for (const [x, y0, y1, w] of cr) { prLine({ x, y: y0 }, { x: x + (w || 0), y: y1 }, R.apron.d, true); prLine({ x: x + 1, y: y0 + 2 }, { x: x + 1 + (w || 0), y: y1 - 2 }, R.apron.l, true); }
  prLine(top[0], top[1], R.apron.h, true);
  for (const [x, y] of holes) { prDot({ x, y }, PK('#050304')); prDot({ x: x + 1, y }, R.ember.d); prDot({ x, y: y + 1 }, R.apron.d); }
}
function esSoot(id, y0, y1, R, seed) {
  const B = [R.d, R.m, R.l, R.h];
  for (let Y = 0; Y < PR.h; Y++) { const yy = Y + PR.oy, k = clamp((yy - y0) / (y1 - y0), 0, 1); if (k <= 0) continue;
    for (let X = 0; X < PR.w; X++) { const i = Y * PR.SW + X; if (PR.id[i] !== id) continue; const b = B.indexOf(PR.col[i]); if (b <= 0) continue;
      if (hash2(X + PR.ox, Math.floor((yy + hash2(X + PR.ox, 0, seed) * 7) / 5), seed) < k * 0.9) PR.col[i] = B[b - 1]; } }
}
function esScorch(a, b, n, R, seed) {
  for (let i = 0; i < n; i++) { const k = hash2(i, 1, seed), q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - hash2(i, 2, seed) * 2.2 }; prDot(q, hash2(i, 3, seed) < 0.4 ? R.ember.d : R.apron.d); }
}

// ---------------------------------------------------------------- the body for a pose
const ES_BASE = { fl: 1, adv: 0, sx: 0, go: 0, gait: 0, run: 0, air: 0, drop: 0, lean: 0, tip: 0, ff: 10, fb: -10, ffy: 0, fby: 0,
  rHx: 21, rHy: -57, lHx: 7, lHy: -62, ha: 82, hb: 3, l2: -99, gsl: 0, hm: 0, heat: 1,
  an: 0, ax: 32, ay: 0, anh: 0, bil: 0, mwb: 0,
  tg: 0, ta: 100, tl: 26, tj: 0, tc: 0, rv: 0, ld: 0, la: 0, lm: 0,
  gw: 0, gL: ES_SWORD, gwd: 1, gbd: 0, gcl: 0, gv: 1, awo: 0, aw: 0, axs: 52,
  fg: 0, fgx: 34, ft: 0, door: 0, dark: 0, bl: 0, blx: 22, bp: 0, aps: 0, spit: 0, stm: 0, fk: 0, puff: 0 };
const esP = o => Object.assign({}, ES_BASE, o);
function esRig(p0) {
  const p = Object.assign({}, p0), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // walking: long heavy steps, the body bobbing down onto each foot
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    p.ff = lerp(p.ff, 3 + 11 * s, go); p.fb = lerp(p.fb, -3 - 11 * s, go);
    p.ffy = (p.ffy || 0) + go * Math.max(0, c) * 3; p.fby = (p.fby || 0) + go * Math.max(0, -c) * 3;
    p.drop = p.drop + go * (1 - Math.abs(c)) * 1.6;
  }
  const sx = Math.round(p.sx || 0), drop = Math.round(p.drop), lean = Math.round(p.lean), air = Math.round(p.air || 0), y = -37 + drop - air;
  const G = { p, sx, drop, lean, hipY: y, ux: lean + sx };
  G.front = esIK({ x: sx + 4 + Math.round(lean * 0.2), y }, { x: sx + p.ff, y: -3 - (p.ffy || 0) - air }, 18.5, 18);
  G.back = esIK({ x: sx - 5 + Math.round(lean * 0.2), y }, { x: sx + p.fb, y: -3 - (p.fby || 0) - air }, 18.5, 18);
  const ux = G.ux;
  G.hand = { x: sx + p.rHx + lean * 0.5, y: p.rHy + drop - air };
  G.handL = { x: sx + p.lHx + lean * 0.5, y: p.lHy + drop - air };
  G.at = castAt(G.hand, p.ha);
  if (p.l2 > -90) G.handL = G.at(p.l2);
  G.pel = { x: Math.round(ux * 0.3) + Math.round(sx * 0.7), y: y - 3 };
  G.chest = { x: ux + 1, y: y - 25 }; G.sF = { x: ux + 7, y: y - 35 }; G.sB = { x: ux - 9, y: y - 36 };
  G.headX = ux - 6 + Math.round(p.tip / 10); G.headY = y - 56 + Math.round(Math.abs(p.tip) / 8);
  G.mouth = { x: G.headX + 17, y: G.headY + 13 };
  G.el = bwElbow(G.sF, G.hand, 16, 16, 1); G.elL = bwElbow(G.sB, G.handL, 16, 16, 1);
  G.forgeO = { x: ux - 19, y: y - 6 };          // the middle of the forge's bottom on his back
  G.ham = G.at(ES_HAM - (p.gsl || 0));          // the hammer head's middle
  G.face = castAt(G.ham, p.ha + 90)(9.5);          // the head's striking face (the one that leads a downward blow)
  G.belt = { x: G.pel.x - 9, y: y + 1 };
  G.anvilBelt = { x: G.pel.x - 20, y: y + 26 };
  const an = clamp(p.an, 0, 1), lift = Math.sin(an * Math.PI) * 16;
  G.fs = p.fl > 0.5 ? 1 : -1;          // (ax, blx, fgx: toward the party, whichever way he faces; v0.89.1: set down, they stay put when his hips shift, sx)
  G.anvil = { x: lerp(G.anvilBelt.x, G.fs * p.ax, an), y: Math.min(0, lerp(G.anvilBelt.y, p.ay, an) - lift) };
  G.anvilFace = { x: G.anvil.x + 2.4, y: G.anvil.y - 12.4 };
  G.tongs = p.tg >= 0.5 ? castAt(G.handL, p.ta)(p.tl + 1.5) : null;
  G.ladle = p.ld >= 0.5 ? castAt(G.handL, p.la)(19) : null;
  G.sword = p.gw >= 0.5 ? G.at(p.gL) : null;
  // the forge: on his back, or set on the floor in front (between, carried round low in both hands). Tipped (ft), it
  // turns on its front bottom corner, so that corner stays on the floor
  const fg = clamp(p.fg, 0, 1);
  G.forgeAt = { x: lerp(G.forgeO.x, G.fs * p.fgx, fg), y: lerp(G.forgeO.y, 0, fg) - Math.sin(fg * Math.PI) * 10 };
  G.forgeA = lerp(0, p.ft, fg);
  if (G.forgeA > 0.5) { const a = G.forgeA * D2R; G.forgeAt.x += 12 * (1 - Math.cos(a)); G.forgeAt.y -= 12 * Math.sin(a); }
  const h = 38; G.door = { x: G.forgeAt.x - 0.5, y: G.forgeAt.y - h + 16.5 };
  if (fg > 0.01 || G.forgeA) { const ca = Math.cos(G.forgeA * D2R), sa = Math.sin(G.forgeA * D2R); G.door = { x: G.forgeAt.x - 0.5 * ca - (-h + 16.5) * sa, y: G.forgeAt.y - 0.5 * sa + (-h + 16.5) * ca }; G.forgeTop = { x: G.forgeAt.x + h * sa, y: G.forgeAt.y - h * ca }; }
  G.plate = { x: ux + 5, y: y - 24 };
  G.skin = { x: G.pel.x + 13, y: y + 8 };
  return G;
}

ART.smith = {
  rest: 'idle', facing: 'left', mass: 3, stride: 26, stepSfx: 'esStep', hitY: 50, hitX: 10, front: 12, tall: 100, face: { x: 8, y: -84 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  // a hit: one grunt, the apron swings, never a step back
  hurt: (h, p) => ({ lean: p.lean - 2, tip: p.tip - 7, drop: p.drop + 1, aps: -3 }),
  idle(p, t, id, ctx) { esIdle(p, t, id, ctx); },
  // the iron's heat, the forge door (open for good from half health), the coals flickering, the forge out when he falls
  state(v, p, t, a) {
    const u = v.u, h = clamp(u.heat || 0, 0, 2), S = v.esH || (v.esH = { h, from: h, t0: -9 });
    if (h !== S.h) { S.from = S.h; S.h = h; S.t0 = t; }
    const q = t - S.t0;
    p.heat = q < 0.36 && Math.floor(q * 15) % 2 === 0 ? S.from : h;          // (a change flickers in over a third of a second)
    if (u.esHalf) p.door = Math.max(p.door, clamp((t - (u.esHalfT || 0)) / 0.12, 0, 1));
    p.fk = Math.floor(t * 12) % 6;
    // (Anvil Kick) the anvil placed in the world: off his home (aw 0) or off the strike spot (aw 1), whatever he does
    if (p.awo >= 0.5 && a && a.actor === u && typeof View !== 'undefined') {
      const st = View.strikeAt(a), dir = View.dirOf(u), W = lerp(u.x + dir * p.ax, st.x + dir * p.axs, clamp(p.aw, 0, 1));
      p.ax = (W - v.x) / dir;
    }
  },
  glowOf(v, t, out) {
    const p = v.p; if (!p) return;
    const G = esRig(p), s = v.flip ? -1 : 1, lit = 1 - clamp(p.dark || 0, 0, 1);
    if (lit > 0.02) out.push({ x: v.x + s * G.door.x, y: v.y + G.door.y, r: p.door > 0.5 ? 58 : 40, col: [255, 130, 50], a: (p.door > 0.5 ? 0.44 : 0.28) * lit });
    if (p.heat && !p.hm && !(p.gw >= 0.5)) out.push({ x: v.x + s * G.ham.x, y: v.y + G.ham.y, r: p.heat > 1 ? 46 : 30, col: p.heat > 1 ? [255, 230, 180] : [255, 110, 50], a: p.heat > 1 ? 0.44 : 0.28 });
    if (p.gw >= 0.5) {
      const cl = p.gcl || 0, col = cl < 0.4 ? [255, 236, 200] : [255, 120, 50], a = 0.55 * (cl < 0.5 ? 1 : clamp((1 - cl) * 2, 0, 1)), wd = p.gwd || 1;
      for (const f of [0.45, 0.9]) { const c = G.at(p.gL * f); out.push({ x: v.x + s * c.x, y: v.y + c.y, r: 16 + 9 * wd, col, a: a * 0.6 }); }
    }
  },
  draw(p, st, o = {}) {
    const ch = castRamps(ESK), R = ESK.R, G = esRig(p), y = G.hipY, ux = G.ux, H = R[ES_HEAT[clamp(Math.round(p.heat || 0), 0, 2)]];
    prBegin(-175, -258, 185, 20);
    const lit = 1 - clamp(p.dark || 0, 0, 1), onBack = p.fg < 0.5;
    const hamOn = !(p.hm >= 0.5) && !(p.gw >= 0.5), hamBehind = hamOn && (p.ha < -60 && p.ha > -175);
    const swBehind = p.gw >= 0.5 && (p.ha < -60 && p.ha > -185 || p.gv < 0.98);
    let FG = null;
    if (onBack) FG = esForge(G.forgeAt, G.forgeA, p.door, lit, R, p.fk);
    // the far arm (behind everything but the pack)
    esArm(G.sB, G.elL, G.handL, R.cloth, R.skin, R.boot, R.skin, 4.4);
    // held in the far hand: the tongs, the ladle
    if (p.tg >= 0.5) {
      const tip = esTongs(G.handL, p.ta, p.tl, p.tj, R);
      const nS = Math.ceil(p.tc - 0.05); if (p.tc > 0.05 && p.tc < 3.5) for (let i = 0; i < nS; i++) esShoe({ x: tip.x + i * 1.5, y: tip.y - i * 1.2 }, p.ta + 180, R.white.m === H.m ? R.white : R.red);
      if (p.tc >= 3.5) { const at = castAt(tip, p.ta); prPart(); prCap(at(-1), at(9), 1.2, 1.2, R.iron); for (let i = 0; i < Math.ceil(p.rv - 0.05); i++) { prPart(); prEll(at(2 + i * 2.2, -1.6), 1.1, 1.1, R.white); } }
    }
    if (p.ld >= 0.5) {
      const at = castAt(G.handL, p.la);
      prPart(); prCap(at(-2), at(15), 0.9, 0.9, R.ironL);
      const c = at(19); prPart(); prEll(c, 4, 3, R.iron, 0.5);
      if (p.lm > 0.05) { prPart(); prEll({ x: c.x, y: c.y - 1 }, 3 * Math.min(1, p.lm + 0.3), 1.2, R.white); }
    }
    if (hamBehind) esHammer(G.hand, p.ha, ES_HAM - p.gsl, p.hb + p.gsl, R, H);
    if (swBehind) esSword(G.hand, p.ha, p.gL, p.gbd, p.gcl, p.gL * clamp(p.gv, 0, 1), R, p.gwd || 1);
    // the anvil, hung off the belt behind on its chain (or set down in front, its chain run out to it)
    const anOn = !(p.anh >= 0.5), front = p.an >= 0.5;
    const drawAnvil = () => { esChain(G.belt, { x: G.anvil.x + 2, y: G.anvil.y - 13 }, R.ironL, front ? 4 : 1); esAnvil(G.anvil, -1, 0.95, R);
      if (p.bil > 0.5 && !(p.mwb > 0.05)) { prPart(); prCap({ x: G.anvilFace.x - 6, y: G.anvilFace.y - 1.5 }, { x: G.anvilFace.x + 5, y: G.anvilFace.y - 1.5 }, 1.6, 1.6, R.white); }
      if (p.mwb > 0.05 && p.gw < 0.5) { const n = clamp(p.mwb / 3, 0, 1), x0 = G.anvilFace.x - 9, L = 10 + 22 * n; prPart(); prPoly([{ x: x0, y: G.anvilFace.y - 1 }, { x: x0 + L, y: G.anvilFace.y - 1.5 }, { x: x0 + L + 3, y: G.anvilFace.y - 2.5 }, { x: x0 + L, y: G.anvilFace.y - 3.6 }, { x: x0, y: G.anvilFace.y - 3.4 }], n > 0.9 ? R.white : R.red, 0.3); } };
    if (anOn && !front) drawAnvil();
    esLeg(G.back, R.cloth, R.boot, 6.8, 5.2, 3.6);
    // the body: hips, belly, a deep chest, the shoulders
    prPart(); prEll({ x: G.pel.x, y: y - 2 }, 11, 8.5, R.cloth); prEll({ x: Math.round(ux * 0.6) + 3, y: y - 13 }, 13, 11, R.cloth); prEll(G.chest, 15.5, 13, R.cloth);
    prEll(G.sB, 7, 6, R.cloth);
    esLeg(G.front, R.cloth, R.boot, 7, 5.4, 3.8);
    // the apron: a bib to the chest, down past the knees, burnt and ragged at the hem, swinging (aps)
    const px = G.pel.x, sw = p.aps || 0;
    prPart(); prPoly([{ x: ux - 2, y: y - 33 }, { x: ux + 11, y: y - 33 }, { x: ux + 16, y: y - 20 }, { x: px + 17, y: y - 4 }, { x: px + 17 + sw, y: -14 + G.drop * 0.6 }, { x: px + 12 + sw, y: -13 + G.drop * 0.6 }, { x: px + 10 + sw, y: -15 + G.drop * 0.6 }, { x: px + 4 + sw, y: -14 + G.drop * 0.6 }, { x: px - 1 + sw, y: -15 + G.drop * 0.6 }, { x: px - 6 + sw, y: -16 + G.drop * 0.6 }, { x: px - 7, y: y + 4 }, { x: ux - 5, y: y - 16 }], R.apron, 0.6);
    esSoot(PR.cur, y - 6, -12, R.apron, 51);
    esLeather([[px + 4, y - 14, -16 + G.drop * 0.6, 1 + sw * 0.5], [px + 11, y - 6, -15 + G.drop * 0.6, 2 + sw * 0.5], [px - 2, y + 3, -16 + G.drop * 0.6, -1 + sw * 0.5]], [{ x: ux - 1, y: y - 33 }, { x: ux + 10, y: y - 33 }], [[px + 13, y + 16], [ux + 6, y - 25]], R);
    esScorch({ x: px - 6 + sw, y: -16 + G.drop * 0.6 }, { x: px + 16 + sw, y: -13 + G.drop * 0.6 }, 9, R, 4);
    prPart(); prPoly([{ x: px + 6, y: y + 6 }, { x: px + 14, y: y + 5 }, { x: px + 14, y: y + 13 }, { x: px + 6, y: y + 14 }], R.apron, 0.3);
    prLine({ x: px + 6, y: y + 6 }, { x: px + 14, y: y + 5 }, R.apron.h, true);
    prPart(); prCap({ x: px + 9, y: y + 6 }, { x: px + 11, y: y - 1 }, 0.8, 0.6, R.ironL);
    // the plate on the bib: a small square of iron, four rivets (Temper strikes it)
    prPart(); prPoly([{ x: G.plate.x - 4, y: G.plate.y - 4 }, { x: G.plate.x + 4, y: G.plate.y - 5 }, { x: G.plate.x + 5, y: G.plate.y + 3 }, { x: G.plate.x - 3, y: G.plate.y + 4 }], R.ironL, 0.3);
    for (const [dx, dy] of [[-2, -2], [2, -3], [3, 1], [-1, 2]]) prDot({ x: G.plate.x + dx, y: G.plate.y + dy }, R.ironL.h);
    // the belt over it, the tongs hung from it (when not in hand), the water skin
    prPart(); prCap({ x: px - 11, y: y - 1 }, { x: px + 16, y: y - 2 }, 2.2, 2.2, R.boot);
    prPart(); prEll({ x: px + 4, y: y - 1.5 }, 2, 2, R.ironL);
    if (p.tg < 0.5) esTongs({ x: px - 4, y: y + 1 }, 104, 26, 0, R);
    prPart(); prEll(G.skin, 4.2, 5, R.skinW, 0.7); prLine({ x: G.skin.x - 1, y: G.skin.y - 5 }, { x: G.skin.x - 3, y: G.skin.y - 7 }, R.rope.m);
    // the hammer, hung in the belt (head up in a loop, the haft trailing to the floor)
    if (p.hm >= 0.5 || p.gw >= 0.5) { const hd = { x: px + 15, y: y - 6 }, ang = 118, but = castAt(hd, ang)(46); esHammer(but, ang - 180, 46, 2, R, H); }
    // the hood's mantle round the neck and shoulders
    prPart(); prEll({ x: ux + 1, y: y - 38 }, 12, 5, R.hood);
    const up = G.hand.y < G.headY + 14 && G.hand.x < G.headX + 22;
    if (up) esArm(G.sF, G.el, G.hand, R.cloth, R.skin, R.boot, R.skin, 4.8);
    if (lit > 0.5) castHead(ESK, G, ESK.head, ch, p.tip); else castHead(ESK, G, ESK.headDark, ch, p.tip);
    // the pack's straps over the shoulders; the bellows tucked under the near arm (or set on the floor)
    if (onBack) { prPart(); prCap({ x: G.forgeAt.x + 12, y: G.forgeAt.y - 34 }, { x: G.sF.x + 2, y: G.sF.y - 1 }, 1.2, 1.2, R.boot); prPart(); prCap({ x: G.sF.x + 2, y: G.sF.y - 1 }, { x: ux + 10, y: y - 14 }, 1.2, 1.2, R.boot); }
    { const bl = clamp(p.bl, 0, 1), n = { x: lerp(ux + 23, G.fs * p.blx, bl), y: lerp(y - 21, -5, bl) - Math.sin(bl * Math.PI) * 6 }; esBellows(n, lerp(200, 180, bl), 17, 5.5, p.bp, R); }
    if (anOn && front) drawAnvil();
    if (!onBack) FG = esForge(G.forgeAt, G.forgeA, 1, lit, R, p.fk, G.forgeA > 30 ? 0 : 1);
    if (hamOn && !hamBehind) esHammer(G.hand, p.ha, ES_HAM - p.gsl, p.hb + p.gsl, R, H);
    if (p.gw >= 0.5 && !swBehind) esSword(G.hand, p.ha, p.gL, p.gbd, p.gcl, p.gL * clamp(p.gv, 0, 1), R, p.gwd || 1);
    if (!up) esArm(G.sF, G.el, G.hand, R.cloth, R.skin, R.boot, R.skin, 4.8);
    if (p.l2 > -90) { prPart(); prEll(G.handL, 3.6, 3.4, R.skin); }          // (the far hand on the haft, in front of it)
    prPart(); prEll({ x: G.sF.x - 1, y: G.sF.y - 1 }, 6.5, 5, R.apron); prStrokes(R.apron, 1.6, { len: 9, wid: 1, seed: 11, clump: 0.12 });          // (a leather pauldron)
    if (lit > 0.3 && FG) esSmoke({ x: FG.mouth.x, y: FG.mouth.y - 4 }, 2, Math.round(26 * lit), clamp(p.puff || 0, 0, 1));
    if (hamOn) esEmbers(G.ham, p.heat, 4);
    // (the idle) the spit: a fleck from the scarf to the iron; then the iron hisses a puff of steam (hot), or just wets (cold)
    if (p.spit > 0.02 && p.spit < 0.98 && hamOn) { const k = p.spit, q = { x: lerp(G.mouth.x, G.ham.x - 2, k), y: lerp(G.mouth.y, G.ham.y - 10, k) - Math.sin(k * Math.PI) * 6 }; esFree(q.x, q.y, PK('#d8d4cc'), true); esFree(q.x + 1, q.y, PK('#a8a49c'), true); }
    if (p.stm > 0.02 && hamOn) {
      const u = p.stm, c = { x: G.ham.x, y: G.ham.y - 10 };
      if (p.heat > 0) for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 33); if (h(1) < u * 0.85) continue; const r = u * (6 + 10 * h(2)); esFree(c.x + (h(3) - 0.5) * (4 + 14 * u), c.y - r, h(4) < 0.4 ? PK('#ffffff') : h(4) < 0.8 ? PK('#d8d4cc') : PK('#a8a49c'), true); }
      else esFree(c.x, c.y + 1, PK('#46424c'), true);
    }
    sprKeep(st, true, o.tint, '#ffd0a0');
  },
};

// ---------------------------------------------------------------- the poses
const ES_POSES = (function () {
  const P = {};
  // standing by: leaning on the sledge, its head on the ground in front; the free hand hooked in the pack's strap
  P.idle = esP({});
  P.home = P.idle;
  P.walk1 = esP({ adv: 0.5, go: 1, run: 1, lean: 3, rHx: 22, rHy: -54, ha: 70, lHx: 8, lHy: -58 });
  P.walk2 = esP({ adv: 1, go: 1, run: 1, lean: 3, rHx: 22, rHy: -54, ha: 70, lHx: 8, lHy: -58 });
  P.back1 = esP({ adv: 0.5, go: 1, run: 1, fl: 0, lean: 2, rHx: 22, rHy: -54, ha: 70, lHx: 8, lHy: -58 });
  P.back2 = esP({ adv: 0.08, go: 1, run: 1, fl: 0, lean: 2, rHx: 22, rHy: -54, ha: 70, lHx: 8, lHy: -58 });
  P.shoulder = esP({ adv: 1, rHx: 16, rHy: -70, ha: -128, hb: 4, lHx: 8, lHy: -58, lean: -1 });          // (the sledge on his shoulder, done)
  // the fall: sat down on the anvil behind him, the hammer across his knees, the head bowed
  P.fallReel = esP({ lean: -6, tip: -12, drop: 2, rHx: 24, rHy: -50, ha: 40, lHx: 2, lHy: -56, aps: -3 });
  P.fallSwing = esP({ lean: -2, tip: -4, drop: 5, rHx: 18, rHy: -52, ha: 60, lHx: -4, lHy: -42, an: 0.6, ax: -14, ay: 0, ff: 13, fb: -6 });
  P.fallSit = esP({ lean: 3, tip: 10, drop: 22, rHx: 24, rHy: -40, ha: 4, lHx: 18, lHy: -34, an: 1, ax: -12, ay: 0, ff: 22, ffy: 0, fb: 14, fby: 0 });
  P.fallBow = esP({ lean: 5, tip: 26, drop: 23, rHx: 26, rHy: -38, ha: 2, lHx: 20, lHy: -32, an: 1, ax: -12, ay: 0, ff: 22, fb: 14, dark: 1 });
  P.kneel = P.fallBow;
  // the arrival: walked in, the anvil swung down in front, the spit, the anvil back up
  P.arWalk = esP({ go: 1, run: 1, lean: 3, rHx: 22, rHy: -54, ha: 70, lHx: 8, lHy: -58 });
  P.arSwing = esP({ lean: -2, rHx: 22, rHy: -56, ha: 76, lHx: -2, lHy: -46, an: 0.55, ax: 30, drop: 2 });
  P.arSet = esP({ lean: 5, tip: 6, rHx: 22, rHy: -56, ha: 74, lHx: 4, lHy: -42, an: 1, ax: 30, drop: 4 });
  P.arLook = esP({ lean: 2, tip: 8, rHx: 14, rHy: -66, ha: 36, lHx: 4, lHy: -48, an: 1, ax: 30, drop: 2 });
  P.arSpit = esP({ lean: 4, tip: 16, rHx: 14, rHy: -66, ha: 36, lHx: 4, lHy: -48, an: 1, ax: 30, drop: 3 });
  return P;
})();
ART.smith.poses = ES_POSES;

// ---- the moves' poses (js/foes/smith-moves.js). Worked out from the rig: the hammer's head is the hand plus 50 along
// ha (less gsl); its striking face 9.5 past that, square to the haft. The anvil's face is at (ax + 2.4, -12.4).
(function () {
  const P = ES_POSES, A = o => esP(o);
  const UP = { rHx: 6, rHy: -100, ha: -118, hb: 6, l2: 14, lean: -4, drop: 1, tip: -8, ff: 13, fb: -12 };          // (the sledge high over his head in both hands)
  const SH = { rHx: 16, rHy: -70, ha: -128, hb: 4 };          // (the sledge on his shoulder)
  // Smith's Rhythm: the anvil at 50, the taps on its face, the strike past it on them (70 off)
  const RA = { adv: 1, an: 1, ax: 50 };
  Object.assign(P, {
    rhSet: A(Object.assign({}, RA, { lean: 5, drop: 4, tip: 6, rHx: 22, rHy: -54, ha: 74, lHx: 26, lHy: -30 })),
    rhTap: A(Object.assign({}, RA, { rHx: 13, rHy: -48, ha: 30, lHx: 8, lHy: -46, lean: 2, drop: 2, tip: 8 })),
    rhLift: A(Object.assign({}, RA, { rHx: 13, rHy: -54, ha: 12, lHx: 8, lHy: -46, lean: 2, drop: 2, tip: 6 })),
    rhUp: A(Object.assign({}, RA, UP)),
    rhHit: A(Object.assign({}, RA, { rHx: 15, rHy: -54, ha: 22, l2: 20, lean: 6, drop: 4, tip: 12, ff: 15, fb: -12, aps: 3 })),
    rhHitF: A(Object.assign({}, RA, { rHx: 17, rHy: -51, ha: 30, l2: 20, lean: 7, drop: 5, tip: 12, ff: 15, fb: -12, aps: 2 })),
    rhPick: A({ adv: 1, an: 0, ax: 50, lHx: 0, lHy: -50, rHx: 22, rHy: -54, ha: 74, lean: -2 }),
  });
  // Anvil Kick: set down at home (ax off home), shoved to their shins (axs off the strike spot); he walks after it
  const KA = { awo: 1, an: 1, ax: 26, aw: 0, axs: 52 };
  Object.assign(P, {
    kkSwing: A(Object.assign({}, KA, { an: 0.5, lHx: -2, lHy: -46, lean: -2, drop: 2 })),
    kkSet: A(Object.assign({}, KA, { lean: 5, drop: 4, tip: 6, lHx: 18, lHy: -30 })),
    kkFoot: A(Object.assign({}, KA, { ff: 14, ffy: 12, lean: -3, drop: 1, rHx: 22, rHy: -56, ha: 74, lHx: 4, lHy: -52 })),
    kkShove: A(Object.assign({}, KA, { ff: 20, ffy: 6, lean: 5, drop: 2, rHx: 22, rHy: -56, ha: 74, lHx: 10, lHy: -50 })),
    kkSkid: A(Object.assign({}, KA, { aw: 1, ff: 12, lean: 2, drop: 1, rHx: 22, rHy: -56, ha: 74, lHx: 6, lHy: -54, tip: 4 })),
    kkW1: A(Object.assign({}, KA, SH, { aw: 1, adv: 0.5, go: 1, run: 1, lean: 2 })),
    kkW2: A(Object.assign({}, KA, SH, { aw: 1, adv: 1, go: 1, run: 1, lean: 2 })),
    kkUp: A(Object.assign({}, KA, UP, { aw: 1, adv: 1 })),
    kkDown: A(Object.assign({}, KA, { aw: 1, adv: 1, rHx: 14, rHy: -50, ha: 30, l2: 20, lean: 4, drop: 4, tip: 12, ff: 15, fb: -12, aps: 3 })),
    kkDownF: A(Object.assign({}, KA, { aw: 1, adv: 1, rHx: 14, rHy: -50, ha: 33, l2: 20, lean: 4, drop: 6, tip: 12, ff: 15, fb: -12, aps: 2 })),
    kkYank: A(Object.assign({}, KA, { aw: 1, adv: 1, an: 0, lHx: -4, lHy: -44, lean: -4, drop: 2, rHx: 20, rHy: -56, ha: 70 })),
  });
  // Horseshoes: the tongs into the forge door behind him, three shoes; two tossed underarm; the third flipped up and batted
  const T = { tg: 1, tl: 26 };
  Object.assign(P, {
    hsDraw: A(Object.assign({}, T, { ta: 215, tj: 0.7, lHx: -4, lHy: -62, tip: -6, lean: -1, door: 1 })),
    hsReady: A(Object.assign({}, T, { tc: 3, ta: 70, lHx: 12, lHy: -44 })),
    hsSwB: A(Object.assign({}, T, { tc: 3, ta: 125, lHx: -2, lHy: -36, lean: -2, drop: 1 })),
    hsToss: A(Object.assign({}, T, { tc: 2, ta: 20, tj: 0.6, lHx: 24, lHy: -50, lean: 3 })),
    hsTossF: A(Object.assign({}, T, { tc: 2, ta: 8, tj: 0.6, lHx: 26, lHy: -54, lean: 3 })),
    hsSwB2: A(Object.assign({}, T, { tc: 2, ta: 125, lHx: -2, lHy: -36, lean: -2, drop: 1 })),
    hsToss2: A(Object.assign({}, T, { tc: 1, ta: 20, tj: 0.6, lHx: 24, lHy: -50, lean: 3 })),
    hsTossF2: A(Object.assign({}, T, { tc: 1, ta: 8, tj: 0.6, lHx: 26, lHy: -54, lean: 3 })),
    hsFlip: A(Object.assign({}, T, { tc: 0, ta: -60, tj: 0.6, lHx: 14, lHy: -66, tip: -12 })),
    hsCock: A({ l2: 10, rHx: -2, rHy: -64, ha: -165, hb: 6, lean: -5, tip: -12, ff: 13, fb: -12, drop: 1 }),
    hsBat: A({ rHx: 16, rHy: -58, ha: -8, l2: 16, lean: 5, tip: -4, ff: 15, fb: -12, drop: 2 }),
    hsBatF: A({ rHx: 12, rHy: -66, ha: -80, l2: 12, lean: 6, tip: 0, ff: 15, fb: -12, drop: 2 }),
    hsRest: A({ rHx: 18, rHy: -60, ha: 60, lHx: 6, lHy: -56, tip: 2 }),
  });
  // Rivet Shot: the strip held out in the tongs; the hammer choked up, one hand, knocking them off one by one
  const RV = { tg: 1, tl: 26, tc: 4, ta: -15, lHx: 16, lHy: -54, gsl: 18 };
  Object.assign(P, {
    rvDraw: A({ tg: 1, tl: 26, tc: 4, rv: 4, ta: 215, lHx: -4, lHy: -62, door: 1, tip: -6 }),
    rvHold: A(Object.assign({}, RV, { rv: 4, rHx: 14, rHy: -60, ha: 60 })),
    rvCock: A(Object.assign({}, RV, { rv: 4, rHx: 6, rHy: -70, ha: -60, lean: -2, tip: 4 })),
    rvDone: A(Object.assign({}, RV, { rv: 0, rHx: 18, rHy: -58, ha: 50 })),
  });
  for (let i = 0; i < 4; i++) {
    P['rvHit' + i] = A(Object.assign({}, RV, { rv: 3 - i, rHx: 16, rHy: -58, ha: -8, lean: 2, tip: 6, aps: 2 }));
    P['rvHitF' + i] = A(Object.assign({}, RV, { rv: 3 - i, rHx: 18, rHy: -56, ha: 22, lean: 2, tip: 6 }));
    P['rvCock' + i] = A(Object.assign({}, RV, { rv: 4 - i, rHx: 6, rHy: -70, ha: -60, lean: -2, tip: 4 }));
  }
  // Spark Shower: the anvil at 34, a billet on it; one huge strike
  const SP = { an: 1, ax: 34 };
  Object.assign(P, {
    spSet: A(Object.assign({}, SP, { bil: 1, lean: 4, drop: 3, tip: 6, lHx: 22, lHy: -30 })),
    spUp: A(Object.assign({}, SP, UP, { bil: 1, rHx: 4, rHy: -104, ha: -112, lean: -5, tip: -10 })),
    spStrike: A(Object.assign({}, SP, { bil: 1, rHx: 1, rHy: -60, ha: 40, l2: 18, lean: 6, drop: 6, tip: 14, ff: 15, fb: -12, aps: 3 })),
    spHold: A(Object.assign({}, SP, { rHx: 1, rHy: -61, ha: 36, l2: 18, lean: 5, drop: 5, tip: 10, ff: 15, fb: -12 })),
    spLook: A(Object.assign({}, SP, { rHx: 8, rHy: -62, ha: 50, lHx: 6, lHy: -50, tip: -14, lean: -2, drop: 2 })),
    spLook2: A(Object.assign({}, SP, { rHx: 10, rHy: -60, ha: 60, lHx: 6, lHy: -52, tip: -4, drop: 1 })),
    spPick: A({ an: 0, ax: 34, lHx: 0, lHy: -50, rHx: 20, rHy: -56, ha: 74, lean: -2 }),
  });
  // Bellows Kick: the bellows on the floor before him; three stamps; he turns his back and the forge door faces them
  const BL = { bl: 1, blx: 30 };
  Object.assign(P, {
    blSet: A(Object.assign({}, BL, { lean: 4, drop: 3, tip: 6, lHx: 22, lHy: -30 })),
    blUp: A(Object.assign({}, BL, { ff: 24, ffy: 16, lean: -3, lHx: 0, lHy: -56, tip: 4 })),
    blStamp: A(Object.assign({}, BL, { ff: 27, ffy: 4, bp: 1, lean: 3, drop: 3, lHx: 2, lHy: -52, tip: 8, puff: 1 })),
    blTurn0: A(Object.assign({}, BL, { lean: -2, tip: -6, lHx: 0, lHy: -54 })),
    blTurn: A(Object.assign({}, BL, { fl: 0, lean: 6, drop: 3, tip: 10, door: 1, lHx: 10, lHy: -40, rHx: 22, rHy: -52, ha: 80 })),
    blBrace: A(Object.assign({}, BL, { fl: 0, lean: 7, drop: 4, tip: 12, door: 1, lHx: 10, lHy: -40, rHx: 22, rHy: -52, ha: 80, puff: 1 })),
    blBrace2: A(Object.assign({}, BL, { fl: 0, lean: 6, drop: 3, tip: 10, door: 1, lHx: 10, lHy: -40, rHx: 22, rHy: -52, ha: 80, puff: 0.5 })),
    blPick: A({ bl: 0, blx: 30, lean: 2, lHx: 8, lHy: -50 }),
  });
  // Casting: the ladle filled at the forge door, tipped round their feet (46 off); the hammer down on the casting
  Object.assign(P, {
    ctDip: A({ adv: 1, ld: 1, la: 205, lm: 1, lHx: -6, lHy: -54, door: 1, tip: -6, lean: -2 }),
    ctDip2: A({ adv: 1, ld: 1, la: 198, lm: 1, lHx: -5, lHy: -55, door: 1, tip: -4, lean: -2 }),
    ctLift: A({ adv: 1, ld: 1, la: 10, lm: 1, lHx: 18, lHy: -46, lean: 3, tip: 6 }),
    ctPour: A({ adv: 1, ld: 1, la: 65, lm: 0.2, lHx: 24, lHy: -40, lean: 5, drop: 2, tip: 10 }),
    ctDrop: A({ adv: 1, lHx: 4, lHy: -52, rHx: 18, rHy: -66, ha: -40, tip: 4 }),
    ctUp: A(Object.assign({ adv: 1 }, UP)),
    ctSmash: A({ adv: 1, rHx: 19, rHy: -58, ha: 60, l2: 20, lean: 8, drop: 6, tip: 16, ff: 16, fb: -13, aps: 3 }),
    ctSmashF: A({ adv: 1, rHx: 19, rHy: -57, ha: 62, l2: 20, lean: 8, drop: 7, tip: 16, ff: 16, fb: -13, aps: 2 }),
  });
  // Tongs: reached out long (70 off), the weapon caught, pulled back to the forge door, let go
  Object.assign(P, {
    tgSet: A({ adv: 1, tg: 1, ta: 40, tl: 26, lHx: 14, lHy: -50, lean: 2 }),
    tgOut: A({ adv: 1, tg: 1, ta: 25, tl: 40, tj: 1, lHx: 26, lHy: -48, lean: 6, drop: 2, tip: 6, ff: 14 }),
    tgCatch: A({ adv: 1, tg: 1, ta: 25, tl: 40, tj: 0.15, lHx: 26, lHy: -48, lean: 6, drop: 2, tip: 6, ff: 14 }),
    tgPull: A({ adv: 1, tg: 1, ta: 150, tl: 34, tj: 0.15, lHx: 0, lHy: -54, lean: -4, tip: -4, door: 1 }),
    tgDoor: A({ adv: 1, tg: 1, ta: 200, tl: 22, tj: 0.15, lHx: -2, lHy: -58, lean: -3, tip: -6, door: 1 }),
    tgLet: A({ adv: 1, tg: 1, ta: 60, tl: 26, tj: 1, lHx: 12, lHy: -48 }),
  });
  // Temper: the hammer choked up and plunged into the water skin; then struck on his own chest plate
  Object.assign(P, {
    tmLift: A({ rHx: 14, rHy: -66, ha: -60, gsl: 20, lHx: 4, lHy: -52, tip: 4 }),
    tmDip: A({ rHx: 18, rHy: -59, ha: 100, gsl: 20, lHx: 4, lHy: -52, tip: 12, lean: 2, drop: 1 }),
    tmDip2: A({ rHx: 18, rHy: -57, ha: 100, gsl: 20, lHx: 4, lHy: -52, tip: 12, lean: 2, drop: 1 }),
    tmBack: A({ rHx: 40, rHy: -66, ha: 160, gsl: 20, lHx: 4, lHy: -52, tip: -2 }),
    tmStrike: A({ rHx: 36, rHy: -61, ha: 180, gsl: 20, lHx: 4, lHy: -52, tip: -4, lean: -1 }),
    tmStrikeF: A({ rHx: 37, rHy: -60, ha: 186, gsl: 20, lHx: 4, lHy: -52, tip: -8, lean: -3, aps: -2 }),
  });
  // Draw the Blade (72 off): the hammer hung up, the greatsword drawn out of the forge door, overhead, one cut
  const B = { adv: 1, hm: 1, gL: 100, gwd: 1.9 };
  Object.assign(P, {
    bdReach: A(Object.assign({}, B, { rHx: -10, rHy: -68, ha: -180, lean: 3, tip: -8, door: 1, lHx: 10, lHy: -46 })),
    bdGrip: A(Object.assign({}, B, { gw: 1, gv: 0, rHx: -10, rHy: -66, ha: -180, lean: 3, tip: -8, door: 1, lHx: 10, lHy: -46 })),
    bdDraw: A(Object.assign({}, B, { gw: 1, gv: 1, rHx: 10, rHy: -100, ha: -80, l2: 12, door: 1, tip: -10, lean: -2 })),
    bdHold: A(Object.assign({}, B, { gw: 1, rHx: 12, rHy: -96, ha: -85, l2: 12, tip: -6 })),
    bdRaise: A(Object.assign({}, B, { gw: 1, rHx: 6, rHy: -104, ha: -100, l2: 12, lean: -3, tip: -8 })),
    bdTop: A(Object.assign({}, B, { gw: 1, rHx: 2, rHy: -104, ha: -118, l2: 12, lean: -6, tip: -12, ff: 13, fb: -12 })),
    bdCut: A(Object.assign({}, B, { gw: 1, rHx: 16, rHy: -57, ha: 25, l2: 22, lean: 8, drop: 5, tip: 14, ff: 16, fb: -13, aps: 3 })),
    bdCutF: A(Object.assign({}, B, { gw: 1, rHx: 16, rHy: -56, ha: 28, l2: 22, lean: 9, drop: 6, tip: 14, ff: 16, fb: -13, aps: 2 })),
    bdBend: A(Object.assign({}, B, { gw: 1, gbd: 1, gcl: 0.4, rHx: 16, rHy: -60, ha: 20, l2: 22, lean: 5, drop: 4, tip: 8, ff: 15, fb: -12 })),
    bdLook: A(Object.assign({}, B, { gw: 1, gbd: 1, gcl: 0.7, rHx: 14, rHy: -62, ha: 16, l2: 22, lean: 3, drop: 3, tip: 4, ff: 14, fb: -12 })),
    bdThrow: A(Object.assign({}, B, { gw: 1, gbd: 1, gcl: 0.85, rHx: -6, rHy: -80, ha: -150, lean: -4, tip: -4 })),
    bdThrowF: A({ adv: 1, rHx: 16, rHy: -66, ha: -110, lean: 0, tip: 2 }),
  });
  // Slag Wave: the forge off his back, swung over and set down before him (30 off), tipped over with a kick
  Object.assign(P, {
    sgUnstrap: A({ hm: 1, rHx: 4, rHy: -70, lHx: -4, lHy: -66, tip: -4, lean: -2 }),
    sgSwing: A({ hm: 1, fg: 0.5, fgx: 30, rHx: 22, rHy: -50, lHx: 12, lHy: -54, lean: 5, drop: 3, tip: 8, door: 1 }),
    sgSet: A({ hm: 1, fg: 1, fgx: 30, rHx: 26, rHy: -44, lHx: 20, lHy: -46, lean: 8, drop: 5, tip: 10 }),
    sgFoot: A({ hm: 1, fg: 1, fgx: 30, ff: 18, ffy: 16, lean: -4, rHx: 16, rHy: -56, lHx: 4, lHy: -52 }),
    sgKick: A({ hm: 1, fg: 1, fgx: 30, ft: 92, ff: 28, ffy: 14, lean: 4, rHx: 16, rHy: -56, lHx: 4, lHy: -52, aps: 3 }),
    sgKickF: A({ hm: 1, fg: 1, fgx: 30, ft: 92, ff: 16, lean: 2, rHx: 16, rHy: -58, lHx: 4, lHy: -54 }),
    sgWatch: A({ hm: 1, fg: 1, fgx: 30, ft: 92, rHx: 18, rHy: -58, lHx: 6, lHy: -56, tip: 4 }),
    sgWatch2: A({ hm: 1, fg: 1, fgx: 30, ft: 92, rHx: 18, rHy: -58, lHx: 6, lHy: -56, tip: 0, drop: 1 }),
    sgOn: A({ hm: 1, fg: 0, fgx: 30, rHx: 6, rHy: -70, lHx: -2, lHy: -66, tip: -2 }),
  });
  // Masterwork: the anvil at 40 with a billet; three rounds of tap, tap, strike forge a blade on it (mwb); lifted;
  // turned once (his back to them a moment); one cut through the row; it cools grey and crumbles
  const MW = { an: 1, ax: 40, bil: 1 };
  Object.assign(P, {
    mwWalk: A(Object.assign({}, SH, { lean: 2, tip: -6 })),
    mwSet: A(Object.assign({}, MW, { lean: 5, drop: 4, tip: 6, lHx: 26, lHy: -30, rHx: 20, rHy: -56, ha: 76 })),
    mwReady: A(Object.assign({}, MW, { rHx: 4, rHy: -54, ha: 20, lHx: 14, lHy: -34, tip: 8, lean: 2, drop: 2 })),
    mwLiftB: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, rHx: 14, rHy: -66, ha: -10, l2: 22, lean: 3, tip: 6 }),
    mwRaise: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, rHx: 10, rHy: -100, ha: -90, l2: 10, lean: -2, tip: -10 }),
    mwTurn1: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, fl: 0, rHx: 8, rHy: -100, ha: -95, l2: 10, lean: 2, tip: -6 }),
    mwTurn2: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, rHx: -4, rHy: -88, ha: -160, l2: 10, lean: -6, tip: -8, ff: 14, fb: -13 }),
    mwCoil: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, rHx: -6, rHy: -72, ha: -175, l2: 10, lean: -7, drop: 3, tip: -6, ff: 15, fb: -13 }),
    mwCut: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, rHx: 26, rHy: -50, ha: 5, l2: 22, lean: 9, drop: 5, tip: 8, ff: 17, fb: -13, aps: 3 }),
    mwHold: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, rHx: 26, rHy: -48, ha: 10, l2: 22, lean: 9, drop: 6, tip: 8, ff: 17, fb: -13 }),
    mwRed: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, gcl: 0.5, rHx: 24, rHy: -46, ha: 20, l2: 22, lean: 6, drop: 5, tip: 10, ff: 16, fb: -13 }),
    mwCool: A({ an: 1, ax: 40, gw: 1, gL: 126, gwd: 2.7, gcl: 1, rHx: 24, rHy: -46, ha: 30, l2: 22, lean: 6, drop: 5, tip: 10, ff: 16, fb: -13 }),
    mwCrumble: A({ an: 1, ax: 40, rHx: 22, rHy: -54, ha: 74, lHx: 10, lHy: -46, lean: 2, drop: 2, tip: 12 }),
    mwPick: A({ an: 0, ax: 40, lHx: 0, lHy: -50, rHx: 22, rHy: -54, ha: 74, lean: -2 }),
  });
  for (let i = 0; i < 3; i++) {
    P['mwTap' + i] = A(Object.assign({}, MW, { mwb: i, rHx: 2, rHy: -50, ha: 30, lean: 2, drop: 2, tip: 10, lHx: 14, lHy: -34 }));
    P['mwLift' + i] = A(Object.assign({}, MW, { mwb: i, rHx: 2, rHy: -56, ha: 14, lean: 2, drop: 2, tip: 8, lHx: 14, lHy: -34 }));
    P['mwHigh' + i] = A(Object.assign({}, MW, { mwb: i, rHx: 2, rHy: -86, ha: -62, l2: 12, lean: -2, drop: 1, tip: 2 }));
    P['mwStrike' + i] = A(Object.assign({}, MW, { mwb: i + 1, rHx: 0, rHy: -53, ha: 30, l2: 16, lean: 5, drop: 5, tip: 14, ff: 14, fb: -12, aps: 3 }));
    P['mwStrikeF' + i] = A(Object.assign({}, MW, { mwb: i + 1, rHx: 0, rHy: -52, ha: 32, l2: 16, lean: 5, drop: 4, tip: 12, ff: 14, fb: -12 }));
  }
})();
// (v0.89.1, plan 43) His weight in every blow. The poses above set the arms; this sets the rest of him, so that no
// swing is an arm moving alone: the hips go back over the rear foot and the front heel comes up before a blow, then the
// hips drive through onto the front foot and he sinks with it. Each row: a pose, then what changes. F, B: where the feet
// stand on the floor (the hips move over them, they don't slide). The hands stay where the pose put them, so hammer,
// tongs and ladle still meet what they met; hx, hy move them as well, and rel lets them go with the body.
function esBody(list) {
  const P = ES_POSES;
  for (const [names, o] of list) for (const n of names.split(' ')) {
    const p = P[n], q = Object.assign({}, p, o), k = o.rel ? 0 : 1, dx = k * ((p.sx - q.sx) + (p.lean - q.lean) * 0.5) + (o.hx || 0), dy = k * (p.drop - q.drop) + (o.hy || 0);
    q.rHx += dx; q.lHx += dx; q.rHy += dy; q.lHy += dy;
    if (o.F != null) q.ff = o.F - q.sx;
    if (o.B != null) q.fb = o.B - q.sx;
    for (const x of ['rel', 'hx', 'hy', 'F', 'B']) delete q[x];
    P[n] = q;
  }
}
{
  const P = ES_POSES, as = (to, from, o) => { P[to] = Object.assign({}, P[from], o); };
  // (poses only these moves use, made from the ones above)
  as('rhUp3', 'rhUp'); as('rhReb', 'rhHitF', { rHy: -60, ha: 6 }); as('rhSwB', 'rhSet', { an: 0.35 });
  as('kkReb', 'kkDownF', { ha: 12 }); as('kkCrouch', 'kkSet', { an: 1 });
  as('hsBatW', 'hsBatF', { ha: -120, rHx: 4, rHy: -72 });
  as('spReb', 'spHold', { ha: 14 }); as('spUp0', 'spSet', { rHx: 10, rHy: -70, ha: -60, l2: 14 });
  as('blUp3', 'blUp'); as('blStamp3', 'blStamp');
  as('ctReb', 'ctSmashF', { ha: 40 });
  as('tmOut', 'tmStrikeF');
  as('bdHeave', 'bdGrip', { rHx: -6, rHy: -72 }); as('bdOver', 'bdCutF', { ha: 34 });
  as('sgHeave', 'sgUnstrap'); as('sgRoar', 'sgWatch');
  // (the cut goes from the one farthest back to the nearest: the blade is hauled on round, lower each time)
  P.mwCut.ha = -5; as('mwCutF', 'mwHold', { ha: -2 }); as('mwGive1', 'mwHold', { ha: -10 }); as('mwSweep', 'mwHold', { ha: 10 }); as('mwGive2', 'mwHold', { ha: 2 }); P.mwHold.ha = 25;
  esBody([
    // Smith's Rhythm: the taps bob him; each strike is a bigger heave, and for the third both feet leave the floor
    ['rhSwB', { sx: -4, lean: -6, drop: 3, lHx: -6, lHy: -44, rel: 1, B: -12 }],
    ['rhSet', { sx: 5, lean: 9, drop: 9, tip: 12, F: 17, B: -12 }],
    ['rhTap0 rhTap1 rhTap2 rhTap'.split(' ').filter(n => P[n]).join(' '), { sx: 3, lean: 5, drop: 5, tip: 12, F: 15, B: -12 }],
    ['rhLift', { sx: 0, lean: 1, drop: 2, tip: 6, F: 15, B: -12 }],
    ['rhUp', { sx: -6, lean: -8, drop: 4, tip: -12, F: 15, ffy: 5, B: -13, rel: 1, hx: 3 }],
    ['rhUp3', { sx: -3, lean: -9, drop: -1, tip: -16, air: 7, F: 17, ffy: 3, B: -11, rel: 1, hx: 2 }],
    ['rhHit', { sx: 8, lean: 12, drop: 9, tip: 16, F: 22, B: -13, fby: 2, aps: 5 }],
    ['rhReb', { sx: 6, lean: 8, drop: 6, tip: 10, F: 22, B: -13, aps: -2 }],
    ['rhHitF', { sx: 6, lean: 9, drop: 8, tip: 14, F: 22, B: -13 }],
    ['rhPick', { sx: -4, lean: -6, drop: 5, F: 12, B: -13, rel: 1 }],
    // Anvil Kick: a knee to the chest, the whole leg behind the shove; then up off the floor and down on it
    ['kkSwing', { sx: -4, lean: -6, drop: 4, F: 11, B: -12, rel: 1 }],
    ['kkSet', { sx: 4, lean: 9, drop: 9, tip: 12, F: 13, B: -12 }],
    ['kkFoot', { sx: -8, lean: -9, drop: 3, tip: 4, F: 5, ffy: 21, B: -11, rel: 1, hx: -2 }],
    ['kkShove', { sx: 5, lean: 1, drop: 4, tip: 10, F: 29, ffy: 8, B: -12, fby: 3, rel: 1, aps: 4 }],
    ['kkSkid', { sx: 8, lean: 8, drop: 6, tip: 8, F: 22, B: -12, fby: 4, rel: 1 }],
    ['kkW1 kkW2', { lean: 7, drop: 2, tip: 4, rel: 1 }],
    ['kkUp', { sx: -3, lean: -10, drop: -1, tip: -16, air: 8, F: 14, ffy: 5, B: -11, rel: 1, hx: 2 }],
    ['kkDown', { sx: 5, lean: 12, drop: 12, tip: 18, F: 20, B: -16, aps: 5 }],
    ['kkReb', { sx: 2, lean: 7, drop: 8, tip: 10, F: 20, B: -16, aps: -2 }],
    ['kkDownF', { sx: 3, lean: 10, drop: 11, tip: 16, F: 20, B: -16 }],
    ['kkYank', { sx: -6, lean: -8, drop: 6, F: 11, B: -14, rel: 1 }],
    // Horseshoes: thrown from the hips, underarm; the bat with a step into it
    ['hsDraw', { sx: -3, lean: -6, drop: 2, F: 11, B: -12 }],
    ['hsReady', { sx: -1, lean: 2, drop: 2 }],
    ['hsSwB hsSwB2', { sx: -6, lean: -5, drop: 7, tip: 4, F: 14, ffy: 3, B: -12, rel: 1 }],
    ['hsToss hsToss2', { sx: 6, lean: 9, drop: 3, F: 17, B: -11, fby: 5, rel: 1, hx: -6 }],
    ['hsTossF hsTossF2', { sx: 5, lean: 5, drop: 1, tip: -6, F: 17, B: -10, fby: 6, rel: 1, hx: -5, hy: -3 }],
    ['hsFlip', { sx: -1, lean: -5, drop: -1, tip: -18, F: 13, B: -10, rel: 1, hy: -4 }],
    ['hsCock', { sx: -9, lean: -9, drop: 5, tip: -8, F: 7, ffy: 9, B: -14, rel: 1 }],
    ['hsBat', { sx: 8, lean: 8, drop: 6, tip: 4, F: 23, B: -13, fby: 3, aps: 5 }],
    ['hsBatF', { sx: 10, lean: 8, drop: 5, tip: 6, F: 23, B: -11, fby: 7, rel: 1, hx: -4 }],
    ['hsBatW', { sx: 8, lean: 3, drop: 5, tip: 4, F: 23, B: -11, fby: 5, rel: 1 }],
    ['hsRest', { sx: 2, lean: 2, drop: 3, F: 14, B: -11 }],
    // Rivet Shot: a blow with the shoulder in it each time, the last with a step
    ['rvDraw', { sx: -3, lean: -5, drop: 2, B: -12 }],
    ['rvHold', { sx: 0, lean: 3, drop: 3, F: 14, B: -12 }],
    ['rvCock rvCock1 rvCock2', { sx: -3, lean: -5, drop: 3, F: 14, B: -12 }],
    ['rvCock3', { sx: -6, lean: -8, drop: 4, tip: -2, F: 14, ffy: 6, B: -13, rHx: 2, rHy: -78, ha: -90 }],
    ['rvHit0 rvHit1 rvHit2', { sx: 3, lean: 6, drop: 5, tip: 12, F: 14, B: -12, aps: 3 }],
    ['rvHitF0 rvHitF1 rvHitF2', { sx: 3, lean: 6, drop: 6, tip: 12, F: 14, B: -12 }],
    ['rvHit3', { sx: 6, lean: 10, drop: 8, tip: 14, F: 20, B: -13, aps: 5 }],
    ['rvHitF3', { sx: 7, lean: 11, drop: 9, tip: 16, F: 20, B: -13, fby: 2 }],
    ['rvDone', { sx: 2, lean: 2, drop: 3, tip: -4, F: 14, B: -12 }],
    // Spark Shower: hauled up over him, on his toes, and down with all of him; then he leans back to watch it fall
    ['spSet', { sx: 3, lean: 8, drop: 8, tip: 12, F: 13, B: -12 }],
    ['spUp0', { sx: -3, lean: -2, drop: 7, F: 13, B: -13, rel: 1 }],
    ['spUp', { sx: -5, lean: -11, drop: -2, tip: -20, air: 5, F: 14, ffy: 5, B: -11, rel: 1, hx: 2 }],
    ['spStrike', { sx: 2, lean: 12, drop: 13, tip: 18, F: 20, B: -17, aps: 6 }],
    ['spReb', { sx: -2, lean: 5, drop: 8, tip: 4, F: 20, B: -17, aps: -3 }],
    ['spHold', { sx: -3, lean: 2, drop: 6, tip: -4, F: 19, B: -16 }],
    ['spLook', { sx: -7, lean: -9, drop: 4, tip: -20, F: 12, B: -14, lHx: 20, lHy: -86, rel: 1 }],
    ['spLook2', { sx: -4, lean: -5, drop: 4, tip: -12, F: 12, B: -14, rel: 1 }],
    ['spPick', { sx: -4, lean: -6, drop: 4, F: 11, B: -12, rel: 1 }],
    // Bellows Kick: all his weight on each stamp, the third from a jump; he digs in against the flame's push
    ['blSet', { sx: 3, lean: 9, drop: 8, tip: 12, B: -12 }],
    ['blUp', { sx: -4, lean: -6, drop: 1, F: 18, ffy: 22, B: -10, rel: 1 }],
    ['blStamp', { sx: 8, lean: 7, drop: 8, tip: 12, F: 27, ffy: 4, B: -10, fby: 5, rel: 1, aps: 4 }],
    ['blUp3', { sx: 2, lean: -7, drop: -2, air: 8, tip: -2, F: 22, ffy: 18, B: -5, fby: 2, rel: 1 }],
    ['blStamp3', { sx: 12, lean: 8, drop: 13, tip: 16, F: 27, ffy: 4, B: -8, fby: 8, rel: 1, aps: 6 }],
    ['blTurn0', { sx: 2, lean: -4, drop: 7, tip: -4, F: 12, B: -12, rel: 1 }],
    ['blTurn', { sx: 4, lean: 10, drop: 8, tip: 14, F: 17, B: -13, rel: 1 }],
    ['blBrace', { sx: 8, lean: 13, drop: 10, tip: 16, F: 21, B: -14, rel: 1, aps: 4 }],
    ['blBrace2', { sx: 5, lean: 10, drop: 8, tip: 18, F: 21, B: -14, rel: 1, aps: 1 }],
    ['blPick', { sx: -2, lean: 5, drop: 5 }],
    // Casting: the ladle is heavy; he carries it through his hips, backs off a step, and comes down on the casting
    ['ctDip', { sx: -4, lean: -6, drop: 3, F: 12, B: -12 }],
    ['ctDip2', { sx: -4, lean: -7, drop: 5, F: 12, B: -12 }],
    ['ctLift', { sx: 1, lean: 0, drop: 5, tip: 8, F: 15, B: -13 }],
    ['ctPour', { sx: 7, lean: 11, drop: 8, tip: 16, F: 20, B: -13, fby: 2 }],
    ['ctDrop', { sx: -5, lean: -4, drop: 4, tip: 8, F: 14, B: -14, rel: 1 }],
    ['ctUp', { sx: -3, lean: -11, drop: -2, tip: -18, air: 8, F: 14, ffy: 5, B: -11, rel: 1, hx: 2 }],
    ['ctSmash', { sx: 9, lean: 13, drop: 13, tip: 20, F: 24, B: -14, aps: 6 }],
    ['ctReb', { sx: 6, lean: 8, drop: 9, tip: 12, F: 24, B: -14, aps: -2 }],
    ['ctSmashF', { sx: 7, lean: 11, drop: 12, tip: 18, F: 24, B: -14 }],
    // Tongs: a lunge, then he hauls on them with his whole back, hips against it
    ['tgSet', { sx: -4, lean: -3, drop: 5, F: 14, B: -13 }],
    ['tgOut tgCatch', { sx: 9, lean: 11, drop: 9, tip: 12, F: 25, B: -14, fby: 3 }],
    ['tgPull', { sx: -8, lean: -11, drop: 8, tip: -6, F: 18, ffy: 2, B: -17, rel: 1 }],
    ['tgDoor', { sx: -5, lean: -6, drop: 6, tip: -12, F: 14, B: -16, rel: 1 }],
    ['tgLet', { sx: 3, lean: 4, drop: 3, F: 14, B: -13, rel: 1 }],
    // Temper: bent over the water skin; then the blow on his own chest rocks him, and he squares up behind it
    ['tmLift', { sx: -2, lean: -3, drop: 0 }],
    ['tmDip', { sx: 1, lean: 6, drop: 6, tip: 18, F: 13, B: -12 }],
    ['tmDip2', { sx: 1, lean: 7, drop: 8, tip: 20, F: 13, B: -12 }],
    ['tmBack', { sx: -2, lean: -7, drop: 3, tip: -10, F: 14, B: -14, rel: 1 }],
    ['tmStrike', { sx: -1, lean: 1, drop: 7, tip: 6, F: 15, B: -15, aps: 3 }],
    ['tmStrikeF', { sx: -5, lean: -5, drop: 6, tip: -8, F: 15, B: -15 }],
    ['tmOut', { sx: 0, lean: -3, drop: 5, tip: -16, F: 16, B: -16, rHx: 28, rHy: -52, ha: 120, lHx: -14, lHy: -44, gsl: 8, rel: 1 }],
    // Draw the Blade: it comes hard out of the forge; he leans back under it; one step and all of him behind the cut
    ['bdReach', { sx: 2, lean: 6, drop: 5, F: 14, B: -12 }],
    ['bdGrip', { sx: 3, lean: 8, drop: 8, tip: 2, F: 15, B: -12 }],
    ['bdHeave', { sx: 0, lean: 2, drop: 6, tip: 8, F: 15, B: -13, rel: 1 }],
    ['bdDraw', { sx: -4, lean: -8, drop: 1, tip: -18, F: 13, B: -12, rel: 1, hx: 2 }],
    ['bdHold', { sx: -1, lean: -3, drop: 3, tip: -10, F: 14, B: -13, rel: 1 }],
    ['bdRaise', { sx: -5, lean: -6, drop: 4, tip: -10, F: 14, B: -14, rel: 1 }],
    ['bdTop', { sx: -8, lean: -12, drop: 3, tip: -18, F: 10, ffy: 10, B: -14, rel: 1, hx: 4 }],
    ['bdCut', { sx: 12, lean: 14, drop: 13, tip: 18, F: 30, B: -14, fby: 3, aps: 7, hx: 3 }],
    ['bdCutF', { sx: 13, lean: 15, drop: 15, tip: 20, F: 30, B: -14, fby: 4, hx: 3 }],
    ['bdOver', { sx: 12, lean: 12, drop: 13, tip: 16, F: 30, B: -14, fby: 2, hx: 3 }],
    ['bdBend', { sx: 5, lean: 3, drop: 9, tip: 6, F: 26, B: -14 }],
    ['bdLook', { sx: 2, lean: -2, drop: 6, tip: 8, F: 24, B: -14 }],
    ['bdThrow', { sx: 9, lean: 6, drop: 7, F: 22, B: -13, fby: 3, rel: 1, hx: 4 }],
    ['bdThrowF', { sx: -2, lean: -7, drop: 3, F: 14, B: -14, rel: 1 }],
    // Slag Wave: the forge is as heavy as he is: hips under it, then a knee up and a boot through it
    ['sgUnstrap', { sx: -2, lean: 4, drop: 7, F: 13, B: -13 }],
    ['sgSwing', { sx: -4, lean: -6, drop: 7, tip: 2, F: 13, B: -14, rel: 1, hx: 2 }],
    ['sgSet', { sx: 4, lean: 12, drop: 12, tip: 14, F: 14, B: -14 }],
    ['sgFoot', { sx: -9, lean: -11, drop: 3, tip: -4, F: 6, ffy: 26, B: -11, rel: 1, hx: -2 }],
    ['sgKick', { sx: 7, lean: 1, drop: 4, tip: 10, F: 32, ffy: 18, B: -11, fby: 4, rel: 1, aps: 6 }],
    ['sgKickF', { sx: 8, lean: 8, drop: 8, F: 22, B: -12, fby: 4, rel: 1 }],
    ['sgWatch', { sx: 1, lean: -4, drop: 4, tip: -8, F: 15, B: -15, rel: 1 }],
    ['sgWatch2', { sx: 3, lean: -1, drop: 6, tip: 0, F: 15, B: -15, rel: 1 }],
    ['sgRoar', { sx: 1, lean: -8, drop: 5, tip: -20, F: 16, B: -16, rHx: 24, rHy: -62, lHx: -16, lHy: -60, rel: 1 }],
    // Masterwork
    ['mwWalk', { sx: -2, lean: -3, drop: 2, tip: -8, rel: 1 }],
    ['mwSet', { sx: 5, lean: 11, drop: 11, tip: 14, F: 16, B: -13 }],
    ['mwReady', { sx: 1, lean: 4, drop: 5, F: 15, B: -13 }],
    ['mwTap0 mwTap1 mwTap2', { sx: 3, lean: 6, drop: 6, tip: 14, F: 15, B: -13 }],
    ['mwLift0 mwLift1 mwLift2', { sx: 0, lean: 1, drop: 3, tip: 8, F: 15, B: -13 }],
    ['mwHigh0', { sx: -5, lean: -7, drop: 3, tip: -4, F: 15, ffy: 4, B: -14, rel: 1, hx: 2 }],
    ['mwHigh1', { sx: -6, lean: -9, drop: 2, tip: -10, F: 15, ffy: 6, B: -14, rel: 1, hx: 2, hy: -6, ha: -80 }],
    ['mwHigh2', { sx: -3, lean: -10, drop: -2, tip: -16, air: 9, F: 15, ffy: 4, B: -12, rel: 1, hx: 2, hy: -10, ha: -100 }],
    ['mwStrike0 mwStrike1 mwStrike2', { sx: 4, lean: 11, drop: 11, tip: 18, F: 19, B: -15, aps: 6 }],
    ['mwStrikeF0 mwStrikeF1 mwStrikeF2', { sx: 3, lean: 9, drop: 9, tip: 14, F: 19, B: -15 }],
    ['mwLiftB', { sx: 2, lean: 5, drop: 8, tip: 10, F: 16, B: -14 }],
    ['mwRaise', { sx: -3, lean: -7, drop: 0, tip: -18, F: 13, B: -12, rel: 1 }],
    ['mwTurn1', { sx: 1, lean: -2, drop: 4, tip: -4, F: 11, B: -11, rel: 1 }],
    ['mwTurn2', { sx: -6, lean: -9, drop: 6, tip: -4, F: 12, ffy: 6, B: -14, rel: 1 }],
    ['mwCoil', { sx: -10, lean: -12, drop: 10, tip: -4, F: 12, ffy: 3, B: -16, rel: 1 }],
    ['mwCut', { sx: 13, lean: 15, drop: 14, tip: 14, F: 30, B: -15, fby: 4, aps: 8 }],
    ['mwCutF', { sx: 14, lean: 16, drop: 16, tip: 16, F: 30, B: -15, fby: 5, aps: 3 }],
    ['mwGive1', { sx: 8, lean: 9, drop: 12, tip: 10, F: 30, B: -15 }],
    ['mwSweep', { sx: 13, lean: 15, drop: 16, tip: 18, F: 30, B: -15, fby: 4, aps: 5 }],
    ['mwGive2', { sx: 8, lean: 8, drop: 12, tip: 12, F: 30, B: -15 }],
    ['mwHold', { sx: 14, lean: 18, drop: 18, tip: 22, F: 30, B: -15, fby: 6, aps: 7 }],
    ['mwRed', { sx: 7, lean: 8, drop: 12, tip: 18, F: 28, B: -15 }],
    ['mwCool', { sx: 5, lean: 6, drop: 10, tip: 22, F: 26, B: -15 }],
    ['mwCrumble', { sx: 1, lean: 3, drop: 7, tip: 20, F: 18, B: -14 }],
    ['mwPick', { sx: -4, lean: -6, drop: 4, F: 12, B: -13, rel: 1 }],
  ]);
}

// ---------------------------------------------------------------- standing by
// Every so often he turns the iron over and looks along its edge, then spits on it to hear it hiss. Aimed at, he takes
// the sledge up off the ground in both hands. From half health he works faster and breathes hard: the same things,
// sooner and quicker, and his shoulders heave.
function esIdle(p, t, id, ctx) {
  const half = ctx && ctx.v && ctx.v.u && ctx.v.u.esHalf;
  if (half) { const q = Math.floor(t * 12) / 12; p.drop += Math.floor(q * 4.5) % 2 ? 1 : 0; p.lHy += Math.floor(q * 4.5) % 2 ? 1 : 0; }
  else castBreath(p, t, id);
  const L = half ? 8.5 : 13, sp = half ? 0.7 : 1, T = ((t + id * 3.1) % L) / sp;
  if (T > 2 && T < 5.6) {
    // up off the ground to the eye: looked along, turned over once in the hand, looked along again, let down
    const k = castBump(T, 2, 5.6, 0.55, 0.6), roll = castBump(T, 3.4, 4.1, 0.2, 0.2);
    p.rHx += (13 - 21) * k; p.rHy += (-70 + 57) * k; p.ha += (-24 - 82) * k + 160 * roll; p.tip += 10 * k - 4 * roll; p.lean -= 1 * k;
    p.lHx += 6 * k; p.lHy += 8 * k;
  } else if (T > 7.2 && T < 10.4) {
    // the iron brought up in front, the head bowed to it; a spit; the hiss
    const k = castBump(T, 7.2, 10.4, 0.5, 0.6);
    p.rHx += (14 - 21) * k; p.rHy += (-64 + 57) * k; p.ha += (38 - 82) * k; p.tip += 10 * k;
    p.tip += 8 * castBump(T, 8.2, 8.7, 0.12, 0.2);
    p.spit = clamp((T - 8.35) / 0.3, 0, 1); if (T > 8.66) p.spit = 0;
    p.stm = T > 8.62 && T < 9.9 ? clamp((T - 8.62) / 1.2, 0, 1) : 0;
  }
  if (ctx && ctx.aimed) { p.rHx -= 4; p.rHy -= 8; p.ha -= 30; p.lHx += 8; p.lHy += 4; p.tip += 4; }
}

smoothArt(ART.smith, { lag: { aps: 0.18 }, hold: { lean: 0.5, drop: 0.4, tip: 1.5 } });
// his numbers: stamped like a maker's mark, in the iron's colour (js/foes/smith-fx.js picks cold, red or white)
if (typeof NUM_STYLE !== 'undefined') {
  NUM_STYLE.smith = { slant: 0, line: '#0c0c10', drop: '#363642', fill: ['#ffffff', '#d8d8e0', '#a0a0ac', '#6c6c78', '#1e1e26'] };
  NUM_STYLE.smith1 = { slant: 0, line: '#1a0604', drop: '#420a04', fill: ['#fff0d8', '#ffc078', '#ff9c52', '#da481a', '#901e08'] };
  NUM_STYLE.smith2 = { slant: 0, line: '#4a1a06', drop: '#b85418', fill: ['#ffffff', '#fff8ec', '#ffe6ae', '#ffae48', '#b85418'] };
}

// ---------------------------------------------------------------- his arrival and his fall
// He walks in, the sledge in hand; swings the anvil off his belt and down in front of him; looks along the iron; spits
// on it (it hisses); hooks the anvil back up and stands.
ARRIVE.smith = {
  len: 3.3,
  keys: [[0, 'arWalk', 0], [1.1, 'arWalk', 0], [1.3, 'idle', 0.2], [1.55, 'arSwing', 0.25], [1.75, 'arSet', 0.2, 'in'], [2.1, 'arLook', 0.35], [2.4, 'arSpit', 0.2], [2.8, 'arLook', 0.3], [3.05, 'arSwing', 0.25], [3.3, 'idle', 0.25]],
  at(v, s, p) {
    p.go *= 1 - LIFE.k(s, 1.05, 0.2);
    if (s > 2.4 && s < 2.75) p.spit = clamp((s - 2.4) / 0.25, 0, 1) < 1 ? clamp((s - 2.4) / 0.25, 0, 1) : 0;
    if (s > 2.62) p.stm = clamp((s - 2.62) / 1.0, 0, 1) * (s < 3.62 ? 1 : 0);
    return { dx: s < 1.15 ? lerp(LIFE.edge(v, 90), 0, LIFE.k(s, 0, 1.15)) : 0 };
  },
  cues: [[0.3, () => Sfx.play('esStep')], [0.62, () => Sfx.play('esStep')], [0.94, () => Sfx.play('esStep')],
    [1.75, (V, v, t) => { Sfx.play('esAnvilSet'); LIFE.shake(V, t, 1.5, 0.16); Fx.dust({ x: v.u.x - 30, y: v.u.y, dir: -1, n: 5, t0: t }); Fx.dust({ x: v.u.x - 30, y: v.u.y, dir: 1, n: 3, t0: t }); }],
    [2.55, () => Sfx.play('esSpit')], [2.64, (V, v) => { if ((v.u.heat || 0) > 0) Sfx.play('esHiss'); }]],
};
// One last blow taken: he reels; swings the anvil round behind him on its chain; sits down on it heavily; lays the
// hammer across his knees and bows his head. The forge goes dark: its door's glow sinks and the smoke stops.
FALL.smith = {
  len: 2.6, lie: 0.9,
  keys: [[0, 'fallReel', 0], [0.3, 'fallReel', 0.3], [0.72, 'fallSwing', 0.42], [1.06, 'fallSit', 0.34, 'in'], [1.7, 'fallBow', 0.6], [2.6, 'fallBow', 0]],
  at(v, s, p) { p.dark = clamp((s - 1.5) / 1.0, 0, 1); },
  cues: [[0.05, () => Sfx.play('esGrunt')], [1.06, (V, v, t) => { Sfx.play('esAnvilSet'); LIFE.shake(V, t, 2.5, 0.2); Fx.dust({ x: v.u.x + 12, y: v.u.y, dir: 1, n: 5, t0: t }); Fx.dust({ x: v.u.x + 12, y: v.u.y, dir: -1, n: 5, t0: t }); }],
    [1.7, () => Sfx.play('esCoolDown')]],
};
