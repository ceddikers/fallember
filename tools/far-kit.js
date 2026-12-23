'use strict';
// PLAN 72, the looks (2026-12-23): parts shared by the three secret bosses of area 4. Not loaded by the game: tools/roadboss.html.
// Uses roadboss-kit.js and boss5c-concept.js (b5Fair, the slim body). What is new here:
//   faHair   hair as one smooth sheet (as the sister's, tools/sister-soft.js), in any colours
//   faSky    turns the part just drawn into a window on a night sky: its stars stay still when the cloth moves
//   faShears the Tailor's shears: shut, open or apart     faPack  the Climber's pack     faThing  the Juggler's eight objects
// Head maps: digits 1 (dark) to 5 (light) are hair, s S T skin, e i w the eyes, x a blush. No mouths.

const FA_FACE = { s: '#d8a494', S: '#fbe0cc', T: '#fff4e8', a: '#7a4c50', e: '#1a0c14', w: '#ffffff', x: '#f4a8a0' };
const FA_TAN = { s: '#a8684c', S: '#dca078', T: '#f0c49c', a: '#5a3024', e: '#1a0c14', w: '#ffffff', x: '#d87c60' };
const faSkin = tan => tan ? { skin: ['#5a3024', '#a8684c', '#dca078', '#f0c49c'], skinF: ['#42221a', '#845038', '#b07c5c', '#c89c7c'] } : { skin: ['#7a4c50', '#d8a494', '#fbe0cc', '#fff4e8'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'] };
const faHairPal = H => ({ 1: H[0], 2: H[1], 3: H[2], 4: H[3], 5: H[4] });
const faHairs = {}, faPk = H => faHairs[H.join()] || (faHairs[H.join()] = H.map(PK));

// a head map; (nx, ny) is where the neck joins in the map
function faHead(p, G, ch, rows, nx, ny) { prPart(); prArtRot(rows, ch, G.headX + 8 - nx, G.headY + 16 - ny, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16); }
// a point of the head after its tip, from the neck joint
function faOn(p, G, x, y) { const a = Math.round(p.tip / 8) * 8 * D2R; return { x: G.headX + 8 + x * Math.cos(a) - y * Math.sin(a), y: G.headY + 16 + x * Math.sin(a) + y * Math.cos(a) }; }

// one lock-lined sheet of hair along a curve: P its middle line, W(u) half its width, K locks across
function faHair(H, P, W, K, o = {}) {
  prPart(); const C = faPk(H), n = P.length - 1, seen = new Set();
  let L = 0; for (let i = 0; i < n; i++) L += Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y);
  const N = Math.ceil(L * 2.5);
  for (let j = 0; j <= N; j++) {
    const u = j / N, q = u * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, c = { x: a.x + dx * f, y: a.y + dy * f }, hw = W(u); if (hw < 0.3) continue;
    for (let s = -hw; s <= hw; s += 0.4) {
      const v = clamp((s + hw) / (2 * hw), 0, 0.999), k = Math.floor(v * K), w = v * K - k, end = o.ends ? o.ends[k % o.ends.length] : 1, tip = clamp((u - end + 0.2) / 0.2, 0, 1);
      if (u > end || Math.abs(w - 0.5) > 0.5 * Math.sqrt(1 - tip * tip) + 0.1) continue;
      const x = Math.floor(c.x - dy / d * s), y = Math.floor(c.y + dx / d * s), id = x * 1000 + y; if (seen.has(id)) continue; seen.add(id);
      let t = 2.4 + (o.flip ? w - 0.55 : 0.45 - w) * 1.5 - u * 0.5 + (o.lift || 0);
      if (K > 1 && w > 0.8 && (j + k * 7) % 17 > 2) t -= 0.9; if (Math.abs(u - (o.shine ?? 0.2) - Math.abs(v - 0.5) * 0.08) < 0.04) t += 1.1; if (s < -hw + 0.7 || s > hw - 0.7) t -= 0.7;
      prDot({ x, y }, C[clamp(Math.round(t), 0, 4)]);
    }
  }
}

// one stroke of a move along points P: bright on one edge, thinning at both ends, drawn only where nothing else is
function faStroke(P, w, C, o = {}) {
  const n = P.length - 1, sd = o.side || 1;
  for (let j = 0; j <= n * 24; j++) {
    const q = j / 24, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, u = q / n, hw = w * (o.taper ? Math.pow(u, 0.7) * Math.min(1, (1 - u) * 9 + 0.12) : Math.pow(Math.sin(Math.PI * clamp(u * 0.98 + 0.01, 0, 1)), 0.8));
    for (let s = -hw; s <= hw; s += 0.45) { const v = (s / hw + 1) / 2, x = a.x + dx * f - dy / d * s * sd, y = a.y + dy * f + dx / d * s * sd; rbSpeck({ x, y }, v < 0.3 ? C.h : v < 0.64 ? C.l : C.m); }
  }
}
const faCurve = (pts, n = 24) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, [a, b, c, d] = pts, m = 1 - t; P.push({ x: m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], y: m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1] }); } return P; };

// ---------------------------------------------------------------- a window on the night
const FA_NIGHT = [[12, 10, 34], [26, 22, 66], [52, 40, 112], [92, 70, 156], [150, 116, 196]], FA_SEA = [[6, 30, 48], [10, 58, 78], [22, 96, 112], [64, 150, 152], [150, 214, 200]], FA_SUN = [[70, 24, 64], [150, 48, 84], [226, 100, 92], [250, 164, 110], [255, 222, 160]], FA_STORM = [[20, 24, 34], [40, 48, 62], [66, 78, 94], [104, 118, 132], [170, 182, 190]];
function faWin(ramp, o = {}) {
  const { SW } = PR, y0 = o.y0 ?? -60, y1 = o.y1 ?? 0;
  for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) {
    const i = y * SW + x; if (PR.id[i] !== PR.cur) continue;
    const X = x + PR.ox, Y = y + PR.oy, k = clamp((Y - y0) / (y1 - y0), 0, 1) * 3.4 + (((X + Y * 3) & 3) - 1.5) * 0.12, a = clamp(Math.floor(k), 0, 3), f = k - a > 0.5 ? a + 1 : a, c = ramp[Math.min(4, f)];
    let q = packRGB(c[0], c[1], c[2]);
    if (o.stars) { const h = hash2(X, Y, 7); if (h < 0.022) q = packRGB(255, 255, 255); else if (h < 0.05) q = packRGB(178, 190, 255); }
    if (o.waves && (Y + Math.round(Math.sin(X * 0.7) * 1.2)) % 5 === 0 && hash2(X >> 2, Y, 3) < 0.6) { const c2 = ramp[Math.min(4, f + 1)]; q = packRGB(c2[0], c2[1], c2[2]); }
    PR.col[i] = q;
  }
}
const faSky = (o = {}) => faWin(FA_NIGHT, Object.assign({ stars: 1 }, o));
// one bigger star, four points
function faStar(c, s = 2, col = '#ffffff') { const q = PK(col); prDot(c, q); for (let k = 1; k <= s; k++) for (const [x, y] of [[k, 0], [-k, 0], [0, k], [0, -k]]) prDot(rbOff(c, x, y), k === s ? PK('#b2beff') : q); }

// ---------------------------------------------------------------- the shears
// c: the screw. ang: where they point. open: degrees between the blades / 2. L: blade length. apart: draw only one half (1 or -1)
function faShears(c, ang, open, R, o = {}) {
  const L = o.L || 40, H = o.H || 17, W = o.W || 3.6, sides = o.half ? [o.half] : [-1, 1], out = {};
  for (const s of sides) {
    const at = b5Ax(c, ang + s * open), hb = b5Ax(c, ang + 180 + s * (open * (o.half ? 0 : 0.7) + (o.half ? 0 : 9)));
    // the arm and its loop: a long oval you could put a hand and wrist through
    prPart(); prCap(at(3), hb(H * 0.5), 1.5, 1.3, R.grip);
    const lc = hb(H, s * 0.5), P = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI * 2, x = Math.cos(t) * 7.6, y = Math.sin(t) * 4.6, a = (ang + 180 + s * (open * 0.7 + 9)) * D2R; P.push({ x: lc.x + x * Math.cos(a) - y * Math.sin(a), y: lc.y + x * Math.sin(a) + y * Math.cos(a) }); }
    prPart(); prChain(P, P.map(() => 1.3), R.grip);
    // the blade: a straight inner edge, a back that swells and then runs to the point
    prPart(); prPoly([at(-3, -s * 0.6), at(4, s * W), at(L * 0.35, s * W * 1.05), at(L * 0.75, s * W * 0.6), at(L, -s * 0.2), at(L * 0.5, -s * 0.8)], R.steel);
    prLine(at(3, -s * 0.5), at(L - 1, -s * 0.3), R.steel.h, true); prLine(at(5, s * W * 0.72), at(L * 0.7, s * W * 0.44), R.steel.l, true); prLine(at(6, s * W * 0.2), at(L * 0.6, s * W * 0.05), R.steel.m, true);
    out[s] = { tip: at(L), at, loop: lc };
  }
  prPart(); prEll(c, 2.3, 2.3, R.gold); prDot(c, R.gold.h); prDot(rbOff(c, 1, 1), R.gold.d);
  return out;
}
// the red thread: a slack or tight line that dips and rises like a seam
function faThread(P, R, over = false) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)); for (let k = 0; k <= n; k++) rbSpeck(rbMix(a, b, k / n), R.thread.l, 0, over); } }

// ---------------------------------------------------------------- the pack
// c: the middle of its back edge. a: its tilt. s: how big
function faPack(c, a, s, R, o = {}) {
  const at = (x, y) => { const r = a * D2R; return { x: c.x + (x * Math.cos(r) - y * Math.sin(r)) * s, y: c.y + (x * Math.sin(r) + y * Math.cos(r)) * s }; };
  const box = (x0, y0, x1, y1, r, Q, b) => { prPart(); prPoly([at(x0 + r, y0), at(x1 - r, y0), at(x1, y0 + r), at(x1, y1 - r), at(x1 - r, y1), at(x0 + r, y1), at(x0, y1 - r), at(x0, y0 + r)], Q, b); };
  // things tied on behind and above, back to front
  if (o.roll !== 0) { prPart(); prCap(at(-21, -20), at(1, -20), 4.6 * s, 4.6 * s, R.roll); for (const x of [-16, -4]) { rbFold(at(x, -25), at(x, -15), R.strap.m); rbFold(at(x + 1, -25), at(x + 1, -15), R.strap.d); } prPart(); prEll(at(1.5, -20), 2.2 * s, 4.4 * s, R.roll); prDot(at(1.5, -20), R.roll.d); prDot(at(1.5, -21.4), R.roll.d); prDot(at(2, -18.8), R.roll.d); }
  if (o.pole) { prPart(); prCap(at(-17, 12), at(-24, -42), 0.9, 0.7, R.wood); prPart(); prRibbon(rbCurve(at(-24, -41), o.fly ? 178 : 150, 9, 3.2, o.fly ? 0.1 : 0.5, 16, 0.6), 2.6, 1, R.glow, { phase: 0.6 }); }
  if (o.shell) { prPart(); prEll(at(-20, -3), 5.6 * s, 7 * s, R.shell); for (const y of [-3, 1, 5]) rbFold(at(-25, -3 + y), at(-15, -3 + y - 1), R.shell.d); rbFold(at(-23, -7), at(-18, -9), R.shell.h); }
  if (o.pot) { const q = at(-22, 9); prPart(); prNoRim(); prCap(rbOff(q, 1, -4), rbOff(q, 3, -8), 0.6, 0.6, R.pot); prPart(); prEll(q, 4.4 * s, 4.6 * s, R.pot); rbFold(rbOff(q, -3, -2.4), rbOff(q, 1, -3), R.pot.h); }
  box(-19, -15, 0, 15, 4, R.pack, 0.7);
  rbFold(at(-13, -13), at(-13, 14), R.pack.d); rbFold(at(-6, -13), at(-6, 14), R.pack.d);
  box(-20, -16, 0.5, -5, 4, R.flap, 0.6); for (const x of [-14.5, -5]) { prPart(); prNoRim(); prCap(at(x, -12), at(x, -1), 0.8, 0.8, R.strap); prPart(); prNoRim(); prEll(at(x, -2), 1.5, 1.5, R.gold); }
  box(-17, 3, -2, 13.5, 3, R.flap, 0.7); rbFold(at(-15.5, 6), at(-3.5, 6), R.flap.d); prPart(); prNoRim(); prEll(at(-9.5, 7), 1.2, 1.2, R.gold);
  if (o.plant) { const q = at(-12, -26.5); prPart(); prPoly([rbOff(q, -3.4, -2), rbOff(q, 3.4, -2), rbOff(q, 2.4, 3), rbOff(q, -2.4, 3)], R.clay); for (const [d, l] of [[-125, 6.5], [-90, 8.5], [-52, 6.5]]) { const b = b5At(rbOff(q, 0, -2), d, l); prPart(); prCap(rbOff(q, 0, -2), b, 0.6, 1.5, R.leaf); } }
  if (o.lamp) { const q = at(3.5, o.lampY ?? -8); prPart(); prNoRim(); prCap(at(0, (o.lampY ?? -8) - 4), rbOff(q, 0, -3), 0.5, 0.5, R.strap); prPart(); prPoly([rbOff(q, -2.6, -2), rbOff(q, 2.6, -2), rbOff(q, 2.2, 4), rbOff(q, -2.2, 4)], R.gold); prPart(); prNoRim(); prEll(rbOff(q, 0, 1), 1.6, 2, R.glow); prDot(rbOff(q, 0, 1), R.glow.h); }
  // the charms: his boons, on strings along the flap's edge
  const CH = ['red', 'glow', 'gold', 'blue', 'white', 'red', 'glow']; for (let i = 0; i < (o.charms || 0); i++) { const q = at(-19 + i * 4.4, -3.6 + (i % 2)); prPart(); prNoRim(); if (i % 3 === 0) prPoly([rbOff(q, 0, -1.6), rbOff(q, 1.8, 0.6), rbOff(q, 0, 3), rbOff(q, -1.8, 0.6)], R[CH[i]]); else if (i % 3 === 1) prEll(rbOff(q, 0, 0.6), 1.5, 1.5, R[CH[i]]); else prCap(rbOff(q, 0, -0.6), rbOff(q, 0, 2.2), 0.9, 0.9, R[CH[i]]); }
  return at;
}

// ---------------------------------------------------------------- the eight objects
const FA_THING = { coral: ['#6a1430', '#c02c50', '#ff6478', '#ffc0b8'], cream: ['#8a7a78', '#cfc0b4', '#fbf2e2', '#ffffff'], steel: ['#2c3048', '#6c789c', '#c4d0e8', '#ffffff'], iron: ['#07080e', '#1a1c2a', '#34384e', '#8088a8'], wood: ['#24120c', '#5a321c', '#94602c', '#d0984c'], fire: ['#c03818', '#ff8a28', '#ffd860', '#fffbe0'], blue: ['#16305c', '#2c64a8', '#64acec', '#c8ecff'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'] };
let FA_TR = null;
function faThing(kind, c, ang, k = 1) {
  const R = FA_TR || (FA_TR = Object.fromEntries(Object.entries(FA_THING).map(([n, r]) => { const [d, m, l, h] = r.map(PK), q = hexRGB(r[0]); return [n, { d, m, l, h, sep: packRGB(q[0] * 0.55, q[1] * 0.55, q[2] * 0.55) }]; }))), at = b5Ax(c, ang);
  if (kind === 'ball') { prPart(); prEll(c, 4 * k, 4 * k, R.coral); rbFold(at(-4, -1), at(4, 1), R.cream.h); rbFold(at(-4, 0), at(4, 2), R.cream.l); }
  if (kind === 'knife') { prPart(); prCap(at(-9), at(-3), 1.1, 1.1, R.wood); prPart(); prCap(at(-3, -2), at(-3, 2), 0.7, 0.7, R.gold); prPart(); prNoRim(); prPoly([at(-2, -1.6), at(6, -1.6), at(11, 0), at(6, 1.4), at(-2, 1.4)], R.steel); rbFold(at(-1, -0.8), at(8, -0.6), R.steel.h); }
  if (kind === 'torch') { prPart(); prCap(at(-10), at(3), 1, 1.4, R.wood); prPart(); prNoRim(); prPoly([at(2, -2.6), at(7, -4), at(9, -1.2), at(15, 0), at(9, 2), at(7, 4), at(2, 2.6)], R.fire); prPart(); prNoRim(); prEll(at(6), 2, 1.8, R.fire); prDot(at(6), R.fire.h); }
  if (kind === 'plate') { const E = (rx, ry, n = 18) => Array.from({ length: n }, (_, i) => at(Math.cos(i / n * 6.2832) * rx, Math.sin(i / n * 6.2832) * ry)); prPart(); prPoly(E(9, 4.8), R.cream, 0.4); const Q = E(6.2, 2.9); for (let i = 0; i < Q.length; i++) prLine(Q[i], Q[(i + 1) % Q.length], R.blue[i < 9 ? 'l' : 'm']); prDot(at(0, 0), R.blue.m); prDot(at(1, 0), R.blue.l); }
  if (kind === 'feather') { const c = u => Math.sin(u * Math.PI) * -2.4, V = [[-7, -0.6], [-4, -2.6], [2, -3.4], [8, -2.6], [15, 0], [9, 1.8], [5, 2.4], [3.6, 0.6], [2, 2.8], [-3, 2.6], [-7, 0.8]].map(([x, y]) => at(x, y + c((x + 15) / 30))); prPart(); prPoly(V, R.cream, 0.4); for (let x = -15; x < 14; x++) prDot(at(x, c((x + 15) / 30)), x < -6 ? R.cream.l : R.cream.d); for (const x of [-3, 1, 6]) prLine(at(x, c((x + 15) / 30)), at(x + 2.4, c((x + 15) / 30) - 2), R.cream.m); }
  if (kind === 'iron') { prPart(); prEll(c, 6, 6, R.iron); prPart(); prNoRim(); prEll(rbOff(c, -2, -2.4), 1.5, 1.1, R.steel); }
  if (kind === 'chair') { for (const [x, y] of [[-5, 1], [5, 1]]) { prPart(); prCap(at(x, 0), at(x * 1.1, 9), 0.9, 0.7, R.wood); } prPart(); prPoly([at(-6.5, -1.4), at(6.5, -1.4), at(6.5, 1.4), at(-6.5, 1.4)], R.coral); for (const x of [-5.4, -1.8, 1.8]) { prPart(); prCap(at(x - 0.4, -1), at(x - 1.4, -11), 0.8, 0.8, R.wood); } prPart(); prCap(at(-7, -11), at(1, -11), 1.2, 1.2, R.wood); }
  if (kind === 'brolly') { prPart(); prCap(at(0, 12), at(0, -3), 0.7, 0.7, R.wood); prPart(); prCap(at(0, 12), at(3, 12.4), 0.7, 0.7, R.wood); const P = []; for (let i = 0; i <= 10; i++) { const t = Math.PI + i / 10 * Math.PI; P.push(at(Math.cos(t) * 11, Math.sin(t) * 8.5)); } for (const x of [6, 0, -6]) P.push(at(x, -1.8)); prPart(); prPoly(P, R.coral); for (const x of [-5.5, 0, 5.5]) rbFold(at(x * 0.2, -8), at(x, -1), R.cream.l); prPart(); prNoRim(); prCap(at(0, -8.5), at(0, -11), 0.6, 0.5, R.gold); }
  if (kind === 'trunk') { prPart(); prPoly([at(-13, -4), at(13, -4), at(13, 9), at(-13, 9)], R.wood); prPart(); prPoly([at(-13, -4), at(-10, -9), at(10, -9), at(13, -4)], R.coral); for (const x of [-8, 8]) { prPart(); prNoRim(); prCap(at(x, -8), at(x, 8), 0.8, 0.8, R.gold); } prPart(); prNoRim(); prEll(at(0, -3), 2, 2, R.gold); }
  return at;
}
// where the objects are: a real shower over the head. n objects, hands at h0 and h1, top at up px over them
function faPattern(kinds, h0, h1, up, ph = 0) {
  return kinds.map((k, i) => { const n = kinds.length, t = (i + ph) / n, q = clamp(t, 0, 1), x = lerp(h0.x, h1.x, q), y = lerp(h0.y, h1.y, q) - 4 * up * q * (1 - q); return { kind: k, x, y, t: q }; });
}
