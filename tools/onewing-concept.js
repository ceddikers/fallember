'use strict';
// Three looks for ONE WING (plan 47, step 1; area 2 act 2's road), for the user to pick from before any animating.
// Each is drawn twice: on foot with the sword (owA), and in the air with the wing (owAs).
// All three: a near-black body and one glow, starlight at dawn (cream in the middle, rose at the edge). The sword is five
// pieces of dark steel hanging in a line off a long grip, never touching, light in the gaps. The pieces are feather-shaped,
// and in the second form four of them are the bones of her one wing, the night sky filling the space between them; the
// fifth is what is left of the sword.
//  A · THE CAPTAIN: tall, short black hair blown back, armour on the sword side only, a half cape over the bare shoulder.
//  B · THE SLEEPER: a thin young man, barefoot, one sleeve off, his hair drifting up as if he were under water.
//  C · THE HERALD: very tall, a smooth mask with a crack of light down it, a broken ring of metal behind the head.
// Facing +x (the party) like every body here; the wing is on the near shoulder, the one turned away from them.

const OW_R = {
  steel: ['#0b0d18', '#1d2338', '#3a4464', '#8f9cc0'], grip: ['#08070c', '#1a1620', '#322a38', '#5a4c5e'],
  coat: ['#07070e', '#12121e', '#202132', '#3c3e58'], coatF: ['#04040a', '#0c0c15', '#171824', '#282a3e'],
  plate: ['#0c0e18', '#222739', '#434c68', '#a2aecb'], plateF: ['#080910', '#171b29', '#2d3449', '#68738f'],
  leg: ['#08080f', '#151622', '#252738', '#3e415a'], legF: ['#05050a', '#0e0f18', '#1a1b28', '#2c2e42'],
  boot: ['#06060b', '#101119', '#1e202c', '#4a4e66'], cape: ['#0a0a16', '#161730', '#262a4c', '#444a78'], lining: ['#3e1430', '#7a2c4e', '#bc5674', '#f2a0a4'],
  skin: ['#5c3a40', '#a87468', '#dca890', '#f8d8bc'], skinF: ['#42282f', '#7e544e', '#b0816e', '#d6ac92'],
  pale: ['#6a4c5c', '#b09298', '#dcc2bc', '#f8e6da'], paleF: ['#4c3846', '#80686f', '#ab9190', '#d0b8b0'],
  robe: ['#080a18', '#14172f', '#262c50', '#48517e'], robeF: ['#050610', '#0d0f20', '#191d38', '#2e345a'],
  hair: ['#07070c', '#14141e', '#282a3a', '#565c7a'], hairB: ['#181a34', '#333a66', '#6670a4', '#b8c0e2'],
  mask: ['#2a2734', '#5c5868', '#9a95a2', '#dcd6d8'], ring: ['#14141e', '#32343f', '#5f6476', '#b4bccc'],
  glow: ['#8c3458', '#d8688a', '#ffb2ae', '#fff3de'],
};
const OWG = { w: PK('#fff6e2'), c: PK('#ffd6bc'), r: PK('#f58aa0'), d: PK('#a43e66'), k: PK('#551d44') };
const OW_PAL = {
  1: '#07070c', 2: '#14141e', 3: '#262838', 4: '#454a64', 5: '#8088a6',
  a: '#5c3a40', s: '#a87468', S: '#dca890', T: '#f8d8bc', e: '#0a0810', i: '#f58aa0', k: '#1a0e14',
  c: '#07070e', C: '#12121e', d: '#202132', D: '#3c3e58', p: '#0c0e18', P: '#222739', q: '#434c68', Q: '#a2aecb',
  b: '#1a1620', B: '#4a3c4c', g: '#f58aa0', G: '#fff3de', r: '#7a2c4e', R: '#bc5674',
};

// ---------------------------------------------------------------- the five pieces
// one piece of steel: a feather-shaped blade, a notch where the one before it nests, the point leading. at(k, w): k along
// it, w to its side. L long, W half as wide. lit: how brightly the light in its root burns
function owPiece(at, L, W, R, lit = 1, far = false, cut = 0) {
  prPart();
  if (cut) {          // (in the sword: one straight blade cut into chevrons, each nesting in the next)
    const t = cut > 1 ? L * 0.5 : L - W * 1.1;
    prPoly([at(W * 0.9), at(-1, -W), at(t, -W), at(L, 0), at(t, W * 0.86), at(-1, W * 0.86)], R.steel, 0.12);
    prLine(at(0, -W * 0.86), at(t, -W * 0.86), R.steel.h, true); prLine(at(0, -W * 0.5), at(t, -W * 0.5), R.steel.l, true); prLine(at(t, -W * 0.86), at(L, 0), cut > 1 ? OWG.w : R.steel.h, true);
    prLine(at(W * 1.1, 0.2), at(L - 2, 0.2), R.steel.d, true); prLine(at(W * 1.6, W * 0.4), at(W * 1.6 + 3, W * 0.8), R.steel.l, true);
    prLine(at(-0.6, -W * 0.8), at(W * 0.9, 0), OWG.c, true); prLine(at(W * 0.9, 0), at(-0.6, W * 0.7), OWG.r, true);
    return;
  }
  prPoly([at(L * 0.16), at(0, -W * 0.95), at(L * 0.3, -W * 1.1), at(L * 0.68, -W * 0.86), at(L, 0), at(L * 0.72, W * 0.6), at(L * 0.3, W * 0.8), at(0, W * 0.75)], R.steel, 0.2);
  prLine(at(L * 0.06, -W * 0.9), at(L * 0.66, -W * 0.8), far ? R.steel.l : R.steel.h, true);          // (the cutting edge)
  prLine(at(L * 0.66, -W * 0.8), at(L * 0.96, 0), far ? R.steel.l : OWG.w, true);
  prLine(at(L * 0.22), at(L * 0.84), R.steel.d, true);                                                // (the quill down its middle)
  for (let k = 0.3; k < 0.7; k += 0.16) prLine(at(L * k, 0), at(L * (k + 0.1), W * 0.7), R.steel.d, true);
  if (lit) { prDot(at(L * 0.12, 0), OWG.w); prDot(at(L * 0.06, -W * 0.45), OWG.c); prDot(at(L * 0.06, W * 0.4), OWG.c); }
}
// light in a gap, between a and b: cream in the middle, rose round it
function owGap(a, b, r = 1.6) {
  const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y)));
  for (let i = 0; i <= n; i++) { const p = rbMix(a, b, i / n); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const d = Math.hypot(x, y); if (d <= r) rbSpeck({ x: p.x + x, y: p.y + y }, d < 0.5 ? OWG.r : OWG.d); } }
  for (let i = 0; i <= n; i++) rbSpeck(rbMix(a, b, i / n), OWG.w, 0, true);
}
// the sword from the hand H at ang: n pieces, step apart (12.6 shut), each drifted a little out of line (drift) and the whole
// line bent (bend, degrees by the end). Returns the tip
function owSword(H, ang, R, o = {}) {
  const n = o.n || 5, step = o.step || 16, L = o.L || 13.6, W = o.W || 3.2, g = castAt(H, ang), B = o.butt || 8;
  prPart(); prCap(g(-B), g(5), 1.1, 1.2, R.grip); for (let k = -B + 1.5; k < 4; k += 2.4) prDot(g(k, 0.4), R.grip.h);
  prPart(); prEll(g(-B - 0.6), 1.5, 1.5, R.steel); prDot(g(-B - 0.8), OWG.r);
  prPart(); prPoly([g(4.4, -4.6), g(6.4, -3), g(6.8, 0), g(6.4, 2.6), g(4.4, 3.6), g(4.6, 0)], R.steel, 0.4); prLine(g(4.8, -4), g(6.4, -2), R.steel.h, true);
  let P = g(8.4), tip = null; const C = [];
  for (let i = 0; i < n; i++) {
    const a = ang + (o.bend || 0) * Math.pow(i / 4, 1.3) + (o.drift || 0) * [0, 1, -0.8, 1.1, -1][i], at = castAt(castAt(P, a)(0, (o.off || 0) * [0, 0.7, -0.6, 0.9, -0.5][i]), a);
    C.push([at, a]); tip = at(L); P = castAt(P, a)(step);
  }
  owGap(g(7), C[0][0](2), 1.3); for (let i = 1; i < n; i++) owGap(C[i - 1][0](L), C[i][0](W * 0.9), 1.6);
  for (let i = 0; i < n; i++) owPiece(C[i][0], i === n - 1 ? L * 1.25 : L, W * (1 - i * 0.04), R, 1, false, i === n - 1 ? 2 : 1);
  return tip;
}

// ---------------------------------------------------------------- the wing
// Night sky in the shape of feathers, fanned from the shoulder S. Every pixel is unbent along the feathers' curve to find
// which feather it is in; the sky itself stays still behind it (stars by screen place), so the wing is a window.
const OW_SKY = ['#080718', '#100d2c', '#1c1748', '#302464', '#553178', '#873f7c'].map(PK);
function owRay(S, o) {          // the point r along the feather at v (0 the leading edge .. 1 the last, lowest)
  const p = o.p || 1.5;
  return (r, v) => { const a = (lerp(o.a0, o.a1, v) + o.bend * Math.pow(r / o.R, p)) * D2R; return { x: S.x + Math.cos(a) * r, y: S.y + Math.sin(a) * r * (o.sq || 1) }; };
}
function owWingLen(v, o) { return o.len ? o.len(v) : lerp(0.9, 1, smooth(clamp(v / 0.16, 0, 1))) * (v < 0.3 ? 1 : lerp(1, 0.42, Math.pow((v - 0.3) / 0.7, 0.9))); }
function owWing(S, R, o) {
  o = Object.assign({ a0: -98, a1: -212, bend: -26, R: 84, N: 14, p: 1.5, sky: 7 }, o);
  const Rm = o.R * 1.06, [x0, y0, x1, y1] = prBox(S.x - Rm, S.y - Rm, S.x + Rm, S.y + Rm), SW = PR.SW, s = Math.sign(o.a1 - o.a0);
  const look = (x, y) => {          // -> [feather's edge 0..1 from its middle, along 0..1, feather no., r, layer] or null
    const dx = x + 0.5 + PR.ox - S.x, dy = (y + 0.5 + PR.oy - S.y) / (o.sq || 1), r = Math.hypot(dx, dy); if (r > Rm || r < 2) return null;
    let th = Math.atan2(dy, dx) / D2R - o.bend * Math.pow(r / o.R, o.p); while ((th - o.a0) * s < -180) th += 360 * s; while ((th - o.a0) * s > 270) th -= 360 * s;
    const v = (th - o.a0) / (o.a1 - o.a0); if (v < 0 || v > 1) return null;
    const f = v * o.N, n = Math.floor(f), u = f - n, e = u < 0.3 ? (0.3 - u) / 0.3 * 0.55 : (u - 0.3) / 0.7, L = owWingLen((n + 0.5) / o.N, o) * o.R * (0.97 + 0.06 * hash2(n, 3, o.sky));
    const top = L * (1 - (o.point || 0.3) * Math.pow(clamp(e, 0, 1), 1.5)); if (r > top) return null;
    const open = r / L; if (open > 0.55 && u > 1.03 - (open - 0.55) * 0.72 && n < o.N - 1) return null;          // (the feathers part toward their tips)
    return [u, open, n, r, top - r];
  };
  prPart(); prNoRim(); const id = PR.cur;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const q = look(x, y); if (!q) continue;
    const [u, k, n, r, rest] = q, i = y * SW + x, X = x + PR.ox, Y = y + PR.oy;
    // the sky: deep blue, a soft band of violet across it, dithered between tones
    const band = Math.sin((X * 0.62 + Y * 0.9) * 0.052 + o.sky) * 0.5 + 0.5, cl = hash2(X >> 3, Y >> 3, 5) * 0.16 + hash2(X >> 2, Y >> 2, 9) * 0.1;
    let t = 0.5 + 2.5 * Math.pow(band, 1.6) + cl * 2.4 + 1.5 * Math.pow(k, 5) + ((x + y) % 2 ? 0.26 : -0.26);
    let c = OW_SKY[clamp(Math.floor(t), 0, 5)];
    // each feather: a dark line where it lies over the next, a lighter one down its own edge
    if (k > 0.2 && u > 0.9 - 0.04 * k) c = OW_SKY[0]; else if (k > 0.34 && u < 0.09 && r > 12) c = OW_SKY[clamp(Math.floor(t) + 2, 0, 5)];
    // the short feathers near the shoulder: a second row, its scalloped ends edged in violet
    const f2 = (n + u) * 0.8 + 0.3, u2 = f2 - Math.floor(f2), r2 = o.R * (0.33 + 0.05 * hash2(Math.floor(f2), 1, 4)) * (1 - 0.18 * Math.pow(Math.abs(u2 - 0.5) * 2, 2));
    if (r < r2) { c = OW_SKY[clamp(Math.floor(t * 0.55) + 1, 0, 4)]; if (r > r2 - 1.3) c = OW_SKY[5]; else if (u2 > 0.9) c = OW_SKY[0]; } else if (r < r2 + 1.6) c = OW_SKY[0];
    // dawn along the tips: cream at the very end, rose under it
    if (rest < 1.1) c = u > 0.08 && u < 0.6 ? OWG.w : OWG.r; else if (rest < 2.2) c = u < 0.66 ? OWG.r : OWG.d; else if (rest < 5 && (x + y) % 2 && u < 0.7) c = OWG.d;
    PR.col[i] = c; PR.id[i] = id;
  }
  // the stars: one to a patch of sky, most of them a single pixel, a few with arms
  for (let Y = Math.floor((PR.oy + y0) / 6); Y <= (PR.oy + y1) / 6; Y++) for (let X = Math.floor((PR.ox + x0) / 6); X <= (PR.ox + x1) / 6; X++) {
    const h = hash2(X, Y, o.sky + 20); if (h > 0.46) continue;
    const p = { x: X * 6 + 1 + Math.floor(hash2(X, Y, 21) * 5), y: Y * 6 + 1 + Math.floor(hash2(X, Y, 22) * 5) }, at = (dx, dy, c) => { const a = p.x + dx - PR.ox, b = p.y + dy - PR.oy; if (a < 0 || b < 0 || a >= PR.w || b >= PR.h) return; const i = b * SW + a; if (PR.id[i] === id) PR.col[i] = c; };
    if (h < 0.035) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) at(a, b, OWG.r); for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) at(a, b, OWG.d); }
    at(0, 0, h < 0.18 ? OWG.w : h < 0.32 ? OWG.c : PK('#8a7ec0'));
  }
  // the steel: each piece laid along its feather, a thread of light from her shoulder to it and on to the feather's end
  const ray = owRay(S, o), V = o.bones || [0.035, 0.24, 0.47, 0.72], LB = o.LB || 42;
  V.forEach((v, j) => {
    const l = owWingLen(v, o) * o.R, r0 = o.r0 === undefined ? 12 : o.r0, f = o.fit ? Math.min(1, l * o.fit / LB) : 1, B = LB * f, at = (k, w) => { const a = ray(r0 + k, v), b = ray(r0 + k + 1, v), q = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / q, ny = (b.x - a.x) / q; return { x: a.x + nx * (w || 0) * -s, y: a.y + ny * (w || 0) * -s }; };
    prPart(); prNoRim(); let a = ray(3, v); for (let r = 5; r < l - 3; r += 2) { const b = ray(r, v); prLine(a, b, r < r0 + 3 ? OWG.w : r < r0 + B + 8 ? OWG.c : OWG.r); a = b; }
    owPiece(at, B, o.WB || 3.9, R, 1);
  });
}
// where it grows from: light breaking out of the shoulder
function owRoot(S, r = 3) {
  prPart(); prNoRim(); prEll(S, r * 0.7, r * 0.9, { d: OWG.r, m: OWG.c, l: OWG.w, h: OWG.w, sep: OWG.d });
  for (const [a, l] of [[-90, 3.4], [90, 3.4], [0, 2.2], [180, 2.2]]) { const q = castAt(S, a); for (let k = 1; k < r * l; k++) prDot(q(k), k < r * l * 0.4 ? OWG.w : k < r * l * 0.75 ? OWG.c : OWG.r); }
}
// motes of starlight let go by the wing
function owMotes(S, n, rx, ry, seed) { for (let i = 0; i < n; i++) { const p = { x: S.x - rx * hash2(i, seed, 1), y: S.y + ry * (hash2(i, seed, 2) - 0.35) }; if (p.y < -2) rbSpeck(p, hash2(i, seed, 3) < 0.4 ? OWG.w : hash2(i, seed, 4) < 0.6 ? OWG.r : OWG.d, 0); } }

// the rig: cast.js's legs, wider shoulders, elbows by IK
function owRig(C, p) {
  const G = castRig(C, p), x = G.lean, y = G.hipY;
  G.sR = { x: x - C.sw, y: y - C.sh + (p.hike ? -p.hike : 0) }; G.sL = { x: x + C.sw * 0.9, y: y - C.sh + 0.6 + (p.hike || 0) * 0.6 };
  const L = C.arm;
  G.elR = p.elR ? rbOff(G.sR, p.elR[0], p.elR[1]) : bwElbow(G.sR, G.hand, L, L); G.elL = p.elL ? rbOff(G.sL, p.elL[0], p.elL[1]) : bwElbow(G.sL, G.handL, L, L, 0.4);
  return G;
}
// the typed torso, w wide, its rows leaning over the hips
function owTorso(C, G, rows, ch, w = 18) { const n = rows.length; rows.forEach((row, j) => { prPart(); prArt([row], ch, -w / 2 + Math.round(G.lean * (1 - j / (n - 2))), Math.round(G.hipY) - (n - 2) + j); }); }
function owArm(s, e, h, r, W, F, H) { prPart(); prCap(s, e, r, r - 0.3, W); prPart(); prChain([e, rbMix(e, h, 0.35), h], [r - 0.2, r - 0.1, r - 0.8], F); prPart(); prEll(h, r * 0.8, r * 0.75, H); }
const owLook = (k, name, C, poses, o, draw) => {
  rbLook(k, name, C, poses, o, () => {});
  const d = (p, st, q = {}) => { castRamps(C); prBegin(-165, -225, 165, 24); draw(p, C.R, owRig(C, p), C.ch); sprKeep(st, true, q.tint, '#ffd9cf'); };
  ART[k].draw = d; ART[k + 's'].draw = d;
};

// ---------------------------------------------------------------- A · the Captain
const OWA = { hip: 25, sh: 15.4, sw: 6.4, thigh: 11.8, shin: 12.6, arm: 8.6, headUp: 35.6, pal: Object.assign({}, OW_PAL, { m: '#b8485e' }), ramps: OW_R };
OWA.head = rbPad([
  '...1.....11.......',
  '1..121.112311.1...',
  '.11.12123343121...',
  '..12123345443321..',
  '1.1233455544332 1.',
  '.123344554433321..',
  '112344443343S3331.',
  '.123343ee34See331.',
  '12333433SS3SSSS31.',
  '.12323SeSSSSeS3...',
  '.1.233SeTSSSeT....',
  '..123asSSSSTSS....',
  '...12asSSSSTSS....',
  '....1.asSSmmS.....',
  '.......asSSSS.....',
  '........aSSa......',
  '........asSa......'], 18);
OWA.torso = rbPad([
  '......cCddDc......',
  '.....cCdDDDDq.....',
  '...cCdddDDPqQqP...',
  '..cCdddDdPqqQqqP..',
  '..cCddDDdPqqqQqP..',
  '..cCddDDdPPqqqqP..',
  '..cCddDDddPPqqPp..',
  '...cCdDDddPPPPp...',
  '...cCddDDddDdCc...',
  '...cCddDDdDDdCc...',
  '....cCdDDdDdCc....',
  '....cCddDdDdCc....',
  '....bBBBBBBBBb....',
  '....bbBGgBbbBb....',
  '...cCddDcDDdCc....',
  '...cCdDDcdDDdCc...',
  '..cCddDDcdDDDdCc..'], 18);
owLook('owA', 'The Captain', OWA, {
  // weight on the back leg, chin up, the long sword low across the road in front of her, the cape blown back
  idle: { ff: 8, fb: -6, lean: -1, tip: -4, rHx: -7, rHy: -25, lHx: 15, lHy: -31, wa: 20 },
  // hung off the wing like a coat on one hook: that shoulder dragged up, the rest of her tipping away under it
  act: { air: 31, ff: 10, fb: -6, ffy: 9, fby: 1, lean: -5, tip: 8, hike: 4, rHx: -16, rHy: -30, elR: [-7, 6], lHx: 14, lHy: -30, wa: 30 },
}, { tall: 62 }, (p, R, G, ch) => {
  const fly = p.air > 10, x = G.lean, y = G.hipY;
  const armour = L => {          // the sword side's long boot: plates to the thigh
    prPart(); prCap(L.H, L.K, 3.6, 2.9, R.leg); prPart(); prCap(rbMix(L.H, L.K, 0.5), L.K, 3.5, 3, R.plate); prLine(rbOff(rbMix(L.H, L.K, 0.5), 1, 0), rbOff(L.K, 1, -2), R.plate.h, true);
    prPart(); prCap(L.K, L.F, 3, 2, R.plate); prLine(rbOff(L.K, 1.4, 2), rbOff(L.F, 1, -2), R.plate.h, true); prLine(rbOff(L.K, -1.6, 2), rbOff(L.F, -1, -2), R.plate.d, true);
    prPart(); prPoly([rbOff(L.K, -2.6, 1.6), rbOff(L.K, 1, -4.6), rbOff(L.K, 4, 0.4), rbOff(L.K, 1.4, 3.4)], R.plate, 0.6); prDot(rbOff(L.K, 1, -2), R.plate.h);
    const t = fly ? [1.4, 4.6] : [4.6, 1.2]; prPart(); prCap(rbOff(L.F, fly ? 0 : -1.4, 0.4), rbOff(L.F, t[0], t[1]), 1.8, 0.9, R.plate); prDot(rbOff(L.F, t[0] - 1, t[1] - 1), R.plate.h);
  };
  const bootB = L => {
    prPart(); prCap(L.H, L.K, 3.4, 2.5, R.legF); prPart(); prCap(L.K, L.F, 2.5, 1.7, R.boot); prPart(); prCap(rbOff(L.K, -2, 0.4), rbOff(L.K, 2, 0.4), 1, 1, R.legF);
    const t = fly ? [0.6, 4.6] : [3.8, 1.2]; prPart(); prCap(rbOff(L.F, fly ? 0 : -1.2, 0.4), rbOff(L.F, t[0], t[1]), 1.5, 0.8, R.boot);
  };
  const S = { x: G.sR.x - 1.4, y: G.sR.y + 1.6 };
  if (fly) { owMotes(S, 34, 92, 110, 3); owWing(S, R, { a0: -84, a1: -206, bend: -30, R: 92, N: 12 }); }
  else {          // the half cape, from the near shoulder, behind her: rose inside
    const c = (o, W) => { prPart(); prPoly([{ x: x - 9, y: y - 14 - o }, { x: x - 2, y: y - 16 - o }, { x: -1, y: y }, { x: -6, y: -9 + o }, { x: -11, y: -5 + o }, { x: -14, y: -9 + o }, { x: -20 - o, y: -3 + o }, { x: -22 - o, y: -8 + o }, { x: -30 - o, y: -5 + o }, { x: -24 - o, y: -18 }, { x: -15 - o, y: y - 4 }], W, 0.7); };
    c(1.6, R.lining); c(0, R.cape); prStrokes(R.cape, 2.0, { len: 14, wid: 2, seed: 4, clump: 0.2 });
  }
  // the coat's long split tail, under the belt
  const tail = (dx, w, W, ph) => { prPart(); prRibbon(rbCurve({ x: x * 0.2 + dx, y: y - 1 }, fly ? 150 - ph * 8 : 110, 8, fly ? 4.4 : 2.8, fly ? 0.45 : 0.6, fly ? 10 : 4, ph), 2.4, w, W, { phase: ph }); };
  tail(-4, 4.2, R.coatF, 2);
  bootB(G.back);
  armour(G.front);
  if (fly) { tail(-2, 3.4, R.coat, 0.5); prPart(); prPoly([{ x: x * 0.2 - 5.6, y: y - 2 }, { x: x * 0.2 + 6, y: y - 2 }, { x: 7, y: y + 4 }, { x: 2, y: y + 7 }, { x: -3, y: y + 5 }, { x: -8, y: y + 8 }], R.coat, 0.6); } else { tail(-1, 3.6, R.coat, 0.5); tail(4, 2.6, R.coat, 1.6); }
  if (fly) {          // the bare arm, flung back for balance, wrapped from the elbow down
    owArm(G.sR, G.elR, G.hand, 2.5, R.skin, R.skin, R.skin);
    for (const k of [0.15, 0.35, 0.55, 0.75]) { const q = rbMix(G.elR, G.hand, k); prPart(); prNoRim(); prCap(rbOff(q, -1.4, 1), rbOff(q, 1.4, -1.2), 0.9, 0.9, R.coatF); }
  }
  owTorso(OWA, G, OWA.torso, ch);
  // her hair blown straight back off her face in thick locks, one long one loose across the front
  const lock = (a, b, c, w, C) => { const A = rbOnHead(G, p.tip, a[0], a[1]), B = rbOnHead(G, p.tip, b[0], b[1]), Z = rbOnHead(G, p.tip, c[0], c[1]); prPart(); prChain([A, B, Z], [w, w * 0.8, 0.5], C, 0.8); prLine(rbOff(A, -0.6, -1), rbOff(B, 0, -0.8), C.h, true); };
  for (const [a, b, c, w] of [[[3, 13], [-1, 17], [-6, 18], 1.9], [[4, 11], [-3, 13.4], [-10, 12], 2.5], [[4, 8], [-4, 9], [-12, 6], 2.7], [[4, 5.4], [-3, 4.6], [-10, 1], 2.7], [[6, 3], [0, 1], [-5, -2.6], 2.5]]) lock(a, b, c, w, R.hair);
  rbHead(G, OWA.head, ch, p.tip, -1, 0);
  lock([8, 4], [12, 4.6], [15, 7.4], 1.2, R.hair); lock([4.4, 9], [3.6, 13], [5.4, 17], 1.3, R.hair); prDot(rbOnHead(G, p.tip, 6, 13), OWG.w); prDot(rbOnHead(G, p.tip, 6, 14), OWG.r);
  // the sword arm, all plate, its great shoulder of three plates with a spike
  owArm(G.sL, G.elL, G.handL, 2.8, R.plate, R.plate, R.plateF); for (const k of [0.2, 0.5, 0.8]) { const q = rbMix(G.elL, G.handL, k); prDot(rbOff(q, 0, -1), R.plate.h); prDot(rbOff(q, 0.6, 1), R.plate.d); }
  for (const [dx, dy, rx, ry] of [[2.6, 4.8, 3.6, 2.6], [1.8, 2, 4.4, 3], [0.6, -0.8, 4.8, 3.6]]) { const c = rbOff(G.sL, dx, dy); prPart(); prEll(c, rx, ry, R.plate); prLine(rbOff(c, -rx + 1, ry - 1.2), rbOff(c, rx - 1, ry - 1.2), R.plate.d, true); prLine(rbOff(c, -rx + 2, -ry + 1.2), rbOff(c, rx - 2, -ry + 1.2), R.plate.h, true); }
  prPart(); prChain([rbOff(G.sL, 3, -2.6), rbOff(G.sL, 7, -4.6), rbOff(G.sL, 10.6, -8)], [1.9, 1.3, 0.5], R.plate); prLine(rbOff(G.sL, 4, -4.4), rbOff(G.sL, 9.4, -7), R.plate.h, true);
  owSword(G.handL, p.wa, R, fly ? { n: 1, L: 18, W: 3.8 } : { bend: -5, drift: 3, off: 1 });
  prPart(); prEll(G.handL, 2.3, 2.1, R.plate); prDot(rbOff(G.handL, 0, -1), R.plate.h);
  if (fly) {          // the old crescent scar, burning, the wing coming out of it
    owRoot(S, 2.6); for (const a of [-70, -35, 0, 35, 70]) { const q = { x: S.x + 2.2 + Math.cos(a * D2R) * 3, y: S.y + Math.sin(a * D2R) * 4.6 }; prDot(q, Math.abs(a) > 60 ? OWG.r : OWG.w); }
  } else {          // the cape's collar over the near shoulder, pinned with a crescent; her hand out of sight under it
    const s = G.sR;
    prPart(); prPoly([rbOff(s, -5, -1), rbOff(s, -1, -4), rbOff(s, 6, -3.6), rbOff(s, 8, 0), rbOff(s, 4, 4), rbOff(s, 3.4, 12), rbOff(s, 2, 21), rbOff(s, -3, 24), rbOff(s, -8, 22), rbOff(s, -9.6, 12), rbOff(s, -7, 3)], R.cape, 0.85);
    prStrokes(R.cape, 1.75, { len: 13, wid: 2, seed: 8, clump: 0.18 });
    prLine(rbOff(s, 3.6, 5), rbOff(s, 2, 20), R.lining.l, true); prLine(rbOff(s, 2, 20), rbOff(s, -3, 23), R.lining.l, true); prLine(rbOff(s, -3, 23), rbOff(s, -8, 21), R.lining.m, true);
    const m = rbOff(s, 6, -0.6); prPart(); prEll(m, 2, 2, R.plate); for (const [dx, dy, c] of [[-1, -1, OWG.w], [-1.6, 0, OWG.w], [-1, 1, OWG.c], [0, 1.6, OWG.r]]) prDot(rbOff(m, dx, dy), c);
  }
});

// ---------------------------------------------------------------- B · the Sleeper
const OWB = { hip: 23, sh: 14.4, sw: 4.6, thigh: 11, shin: 11.6, arm: 7.8, headUp: 31.8, pal: Object.assign({}, OW_PAL, { 1: '#14162e', 2: '#262c52', 3: '#48518a', 4: '#6670a4', 5: '#b8c0e2', a: '#6a4c5c', s: '#b09298', S: '#e6ccc4', T: '#fbeade', i: '#f2a0a4', c: '#080a18', C: '#14172f', d: '#262c50', D: '#48517e' }), ramps: OW_R };
const OWB_HEAD = [
  '....11..1..1......',
  '...1221121121.....',
  '..122232232221....',
  '.12223323323221...',
  '.12233332332321...',
  '122333333333321...',
  '122333323332331...',
  '.12332332S323S31..',
  '12332332SS32SSS1..',
  '.1233SSSSSSSSSS...',
  '.1233SeeeSSSeeS...',
  '..123asTSSSSTS....',
  '...12asSSSSTSS....',
  '....1.asSSkSS.....',
  '.......asSSS......',
  '........aSSa......'];
OWB.head = rbPad(OWB_HEAD, 18);
OWB.wide = rbPad(OWB_HEAD.map((r, j) => j === 9 ? '.1233SeeSSSSee....' : j === 10 ? '.1233SGeSSSSGe....' : j === 11 ? '..123aiiSSSSii....' : j === 13 ? '....1.asSkkSS.....' : r), 18);
OWB.torso = rbPad([
  '......aSSSa.......',
  '.....sSSTSDDc.....',
  '....sSSTTSDDDc....',
  '...sSSTTSSdDDDc...',
  '...aSSSTSdDDdDc...',
  '....sSSSTdDDdDc...',
  '....aSSSdDDddDc...',
  '....asSSdDddDDc...',
  '....casdDDdDDCc...',
  '....cCdDDdDDdCc...',
  '....bBBBBBBBBb....',
  '....bbBBBBBgbb....',
  '....cCdDddDDdc....',
  '...cCdDDcdDDdCc...',
  '...cCdDDcdDDDCc...'], 18);
owLook('owB', 'The Sleeper', OWB, {
  // slouched, head lolling, one arm hanging; the sword is not held so much as trailing up off his fingers
  idle: { ff: 4, fb: -4, lean: 2, tip: 8, rHx: -5, rHy: -20, lHx: 10, lHy: -24, wa: 34 },
  // wide awake for the first time: curled in the air as if he were under water, knees up, the last piece over his palm
  act: { air: 34, ff: 11, fb: 2, ffy: 8, fby: 5, lean: -3, tip: -10, hike: 3, rHx: -15, rHy: -44, elR: [-7, -3], lHx: 14, lHy: -34, wa: -24 },
}, { tall: 58 }, (p, R, G, ch) => {
  const fly = p.air > 10, x = G.lean, y = G.hipY, S = { x: G.sR.x - 1, y: G.sR.y + 2 };
  if (fly) { owMotes(S, 40, 100, 120, 5); owWing(S, R, { a0: -112, a1: -262, bend: 14, R: 88, N: 13, point: 0.22, sky: 11, r0: 26, LB: 34, bones: [0.05, 0.27, 0.5, 0.76], len: v => 0.86 + 0.16 * Math.sin(v * Math.PI * 1.1) - 0.2 * v * v }); }
  // the sleeve he has slipped off, hanging from the sash behind him, long and empty
  { const P = rbCurve({ x: x * 0.3 - 4, y: y - 4 }, fly ? 168 : 118, 8, fly ? 4 : 2.9, fly ? 0.15 : 0.7, fly ? 12 : 4, 1); prPart(); prRibbon(P, 2, 4.6, R.lining, { phase: 1 }); prPart(); prRibbon(P, 1.6, 4, R.robe, { phase: 1 }); }
  // thin bare legs
  for (const [L, K] of [[G.back, R.paleF], [G.front, R.pale]]) {
    prPart(); prCap(L.H, L.K, 2.4, 1.9, K); prPart(); prCap(L.K, L.F, 1.9, 1.2, K);
    const t = fly ? [2.6, 3.6] : [3.8, 1.4]; prPart(); prCap(rbOff(L.F, -0.6, 0.6), rbOff(L.F, t[0], t[1]), 1.3, 0.8, K);
  }
  // the robe: loose to the shin, its hem in rags that float
  { const b = G.back.K, f = G.front.K, o = fly ? 1 : 0, hem = fly ? f.y + 9 : -7;
    const sk = (g, W, bg) => { prPart(); prPoly([{ x: x * 0.2 - 6, y: y - 2 }, { x: x * 0.2 + 6, y: y - 2 }, { x: f.x + 4, y: f.y }, { x: f.x + (o ? 3 : 4.6), y: hem + g }, { x: f.x - 1, y: hem - 3 + g }, { x: f.x - 4, y: hem + 2 + g }, { x: -2 - o * 2, y: hem - 3 + g }, { x: b.x - 4 - o * 3, y: hem + 3 + g }, { x: b.x - 6 - o * 7, y: hem - 2 + g }, { x: b.x - 9 - o * 14, y: hem + 1 + g - o * 3 }, { x: -9 - o * 4, y: y + 8 }], W, bg); };
    sk(1.6, R.lining, 0.4); sk(0, R.robe, 0.75); prStrokes(R.robe, fly ? 2.1 : 1.6, { len: 12, wid: 1, seed: 6, clump: 0.2 });
    rbFold({ x: x * 0.2 + 2, y }, { x: f.x - 1, y: hem - 4 }, R.robe.d); for (let i = 0; i < 12; i++) { const q = { x: -7 + 14 * hash2(i, 1, 8) - o * 4, y: y + 4 + (hem - y - 8) * hash2(i, 2, 8) }; prLine(q, q, hash2(i, 3, 8) < 0.5 ? OWG.r : OWG.c, true); } }
  if (fly) owArm(G.sR, G.elR, G.hand, 2, R.pale, R.pale, R.pale);
  owTorso(OWB, G, OWB.torso, ch);
  // his hair, let go of by the ground: long locks drifting straight up and apart
  { const H = (a, b) => rbOnHead(G, p.tip, a, b), up = [[1.6, 9, -138, 6, 2.6], [12.4, 5, -66, 5, 2], [2.4, 6, -124, 8, 3.2], [11, 3, -80, 7, 2.8], [4, 4, -112, 9, 3.6], [9, 3, -90, 10, 3.6], [6.4, 4, -101, 12, 4]];
    up.forEach(([a, b, d, n, w], j) => { const P = [H(a, b)]; for (let i = 1; i < n; i++) { const e = (d - 3 * i + 13 * Math.sin(i * 0.62 + j * 1.3)) * D2R; P.push({ x: P[i - 1].x + Math.cos(e) * 2.2, y: P[i - 1].y + Math.sin(e) * 2.2 }); }
      prPart(); prChain(P, P.map((q, i) => Math.max(0.5, w * Math.pow(1 - i / (n - 0.6), 0.75))), R.hairB, 1.15); prStrokes(R.hairB, d * D2R, { len: 11, wid: 1, seed: 30 + j, clump: 0.1 }); for (let i = 0; i < n - 3; i++) prLine(rbOff(P[i], -w * 0.3, 0), rbOff(P[i + 1], -w * 0.25, 0), i % 5 === 2 ? R.hairB.h : R.hairB.l, true); }); }
  rbHead(G, fly ? OWB.wide : OWB.head, ch, p.tip, -1, 0);
  // the far arm in its wide sleeve
  { const e = G.elL, h = G.handL; prPart(); prCap(G.sL, e, 2.6, 3, R.robe);
    prPart(); prPoly([rbOff(e, -1, -3), rbOff(h, -2, -2.4), rbOff(h, -1, 2.6), rbOff(h, -2 - (fly ? 3 : 0), 10), rbOff(h, -6 - (fly ? 4 : 0), 13), rbOff(h, -9, 9), rbOff(e, -3, 3)], R.robe, 0.6); prStrokes(R.robe, 1.6, { len: 8, wid: 1, seed: 3, clump: 0.2 }); prLine(rbOff(h, -1, 3), rbOff(h, -2 - (fly ? 3 : 0), 10), R.lining.h, true);
    prPart(); prCap(rbOff(h, -2, 0), h, 1.4, 1.3, R.pale); prPart(); prNoRim(); prCap(h, rbOff(h, 2, fly ? -1 : 1.2), 0.9, 0.6, R.pale); }
  if (!fly) { owArm(G.sR, G.elR, G.hand, 2, R.pale, R.pale, R.pale); owSword(rbOff(G.handL, 2.4, 1), p.wa, R, { bend: -112, step: 16, butt: 4, W: 3 }); }
  else { owSword(rbOff(G.handL, 5, -5), p.wa, R, { n: 1, L: 16, W: 3.4, butt: 5 }); owRoot(S, 2.2); }
});

// ---------------------------------------------------------------- C · the Herald
const OWC = { hip: 35, sh: 21, sw: 8, thigh: 17, shin: 17, arm: 13, headUp: 44, ramps: OW_R, pal: Object.assign({}, OW_PAL, { 1: '#14121c', 2: '#2a2734', 3: '#5c5868', 4: '#9a95a2', 5: '#dcd6d8', n: '#080718', N: '#1c1748', o: '#553178' }) };
const OWC_HEAD = [
  '.....cCCCCc......',
  '...cCddddddCc....',
  '..cCd12334432c...',
  '..Cd1233444432...',
  '.cCd2334445443...',
  '.cd12334445444...',
  '.cd12334444g44...',
  '.cd12333444g43...',
  '.cd12333344Gg3...',
  '.cd1223334gG33...',
  '.cCd123333G332...',
  '.cCd12233gG32....',
  '..Cd1123g3332....',
  '..cCd122G332.....',
  '..cCCd12g32......',
  '...cCCd122.......',
  '....cCCd2........',
  '.....cCCc........'];
OWC.head = rbPad(OWC_HEAD, 18);
// the front half of the mask gone: the night behind it, and one star
OWC.open = rbPad([
  '.....cCCCCc......', '...cCddddddCc....', '..cCd1233nnnnc...', '..Cd12334nNnnn...', '.cCd2334nnNNnn...', '.cd12334nNoNnG...', '.cd12334NooNNn...', '.cd1233nNogoNn...', '.cd1233nogGgoN...', '.cd1223nNogoNn...', '.cCd123nnNoNnn...', '.cCd1223nNNnG....', '..Cd1123nnNnn....', '..cCd122nnnn.....', '..cCCd12nnn......', '...cCCd1nn.......', '....cCCdn........', '.....cCCc........'], 18);
function owRing(c, r, R, gap, tilt = 0) {          // a broken ring of metal: three pieces that don't quite meet
  for (const [a, b] of gap) {
    prPart(); const [x0, y0, x1, y1] = prBox(c.x - r - 3, c.y - r - 3, c.x + r + 3, c.y + r + 3);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 + PR.ox - c.x, dy = y + 0.5 + PR.oy - c.y, d = Math.hypot(dx, dy) - r; let t = Math.atan2(dy, dx) / D2R; while (t < a) t += 360; if (t > b) continue;
      const e = Math.min(t - a, b - t) / 14, w = 1.8 * Math.min(1, 0.35 + e); if (Math.abs(d) > w) continue;
      prPut(y * PR.SW + x, R.ring, d > w - 1 ? (dy < 0 ? 3 : 2) : d > -0.4 ? 1 : 0);
    }
    for (const t of [a, b]) { const q = { x: c.x + Math.cos(t * D2R) * r, y: c.y + Math.sin(t * D2R) * r }; rbSpeck(q, OWG.r, 1, true); rbSpeck(q, OWG.w, 0, true); }
    { const t = lerp(a, b, 0.5) * D2R, q = d => ({ x: c.x + Math.cos(t) * d, y: c.y + Math.sin(t) * d }); prPart(); prNoRim(); prCap(q(r + 2), q(r + 4.4), 1.1, 0.5, R.ring); prDot(q(r + 4.4), OWG.c); }
  }
}
owLook('owC', 'The Herald', OWC, {
  // dead straight, the sword stood upright before the mask like a candle, the other hand behind the back
  idle: { ff: 5, fb: -4, lean: 0, tip: 0, rHx: -13, rHy: -36, lHx: 16, lHy: -44, wa: -86 },
  // the front of the mask has fallen away; arms open, the long coat hanging, crooked on the wing like a torn banner
  act: { air: 26, ff: 7, fb: -2, ffy: 2, fby: 0, lean: -3, tip: 10, hike: 4, rHx: -24, rHy: -40, elR: [-10, 7], lHx: 23, lHy: -48, wa: 8 },
}, { tall: 88, hitY: 38, hitX: 7, front: 8, face: { x: 2, y: -70 } }, (p, R, G, ch) => {
  const fly = p.air > 10, x = G.lean, y = G.hipY, S = { x: G.sR.x - 1, y: G.sR.y + 2 }, hc = rbOnHead(G, p.tip, 8, 8);
  if (fly) { owMotes(S, 40, 100, 130, 9); owWing(S, R, { a0: -88, a1: -204, bend: -7, p: 1.3, R: 100, N: 16, point: 0.42, sky: 23, LB: 52, WB: 4.4, bones: [0.03, 0.22, 0.41, 0.6] }); }
  owRing(hc, 17, R, fly ? [[-158, -96], [-74, -22], [112, 168]] : [[-196, -108], [-92, -34], [118, 150]]);
  // the coat: four long tails to the floor, split, rose inside
  const tail = (dx, d, w0, w1, n, W, ph, L) => { const P = rbCurve({ x: x * 0.2 + dx, y: y - 2 }, d, 9, n, fly ? 0.5 : 0.8, fly ? 9 : 3, ph); if (L) { prPart(); prRibbon(P.map(q => rbOff(q, L, 0.6)), w0, w1, R.lining, { phase: ph }); } prPart(); prRibbon(P, w0, w1, W, { phase: ph }); };
  const n = fly ? 5 : 4.1;
  tail(-5, 108, 3.6, 6.4, n, R.coatF, 2.2, 1.4);
  for (const [L, W] of [[G.back, R.legF], [G.front, R.leg]]) { prPart(); prCap(L.H, L.K, 3.6, 2.6, W); prPart(); prCap(L.K, L.F, 2.5, 1.6, R.boot); const t = fly ? [1.4, 6] : [5, 1.2]; prPart(); prCap(rbOff(L.F, -0.6, 0.4), rbOff(L.F, t[0], t[1]), 1.6, 0.6, R.boot); prLine(rbOff(L.K, 1.4, 1), rbOff(L.F, 1, -2), R.boot.h, true); }
  tail(6, fly ? 100 : 84, 2.8, 4.6, n * 0.96, R.coat, 0.6, -0.8); tail(-3, 98, 3.4, 5.6, n, R.coat, 1.3, 1.4);
  const near = () => { owArm(G.sR, G.elR, G.hand, 3, R.coat, R.coat, R.plate); prPart(); prCap(rbMix(G.elR, G.hand, 0.5), rbMix(G.elR, G.hand, 0.9), 2.6, 2.2, R.plate); for (const d of [-1.4, 0, 1.4]) { prPart(); prNoRim(); prCap(rbOff(G.hand, d - 1, 1), rbOff(G.hand, d * 1.6 - 3, 5), 0.8, 0.5, R.plate); } };
  if (!fly) near();
  // a long narrow body, buttoned high, one seam of light
  prPart(); prPoly([{ x: x - 9.4, y: y - 21 }, { x: x - 4, y: y - 24 }, { x: x + 5, y: y - 24 }, { x: x + 9, y: y - 20.6 }, { x: x * 0.7 + 7.6, y: y - 11 }, { x: x * 0.3 + 5.6, y: y - 4 }, { x: x * 0.2 + 7, y: y + 1 }, { x: x * 0.2 - 7.4, y: y + 1 }, { x: x * 0.3 - 6, y: y - 4 }, { x: x * 0.7 - 8, y: y - 11 }], R.coat, 0.9);
  prStrokes(R.coat, 1.6, { len: 9, wid: 1, seed: 12, clump: 0.15 });
  prLine({ x: x + 3, y: y - 23 }, { x: x * 0.3 + 2, y: y }, R.coat.d, true); for (let k = 2; k < 22; k += 4) { prDot({ x: lerp(x + 4.6, x * 0.3 + 3.6, k / 22), y: y - 22 + k }, R.plate.h); prDot({ x: lerp(x + 4.6, x * 0.3 + 3.6, k / 22), y: y - 21 + k }, R.plate.m); }
  for (const s of [0, 1]) prLine({ x: x - 5 + s, y: y - 21 }, { x: x * 0.4 - 4 + s, y: y - 5 }, s ? R.coat.h : R.coat.d, true);
  prPart(); prCap({ x: x * 0.3 - 6.4, y: y - 3 }, { x: x * 0.3 + 6.2, y: y - 3 }, 1.5, 1.5, R.plate); prPart(); prEll({ x: x * 0.3 + 2.6, y: y - 3 }, 2, 2, R.glow);
  if (fly) near();
  // a stiff high collar like an open book, then the mask in its hood
  prPart(); prPoly([{ x: x - 8, y: y - 33 }, { x: x - 2, y: y - 27 }, { x: x + 4, y: y - 26 }, { x: x + 8, y: y - 30 }, { x: x + 7, y: y - 21 }, { x: x - 1, y: y - 18 }, { x: x - 7, y: y - 21 }], R.coat, 0.6); prLine({ x: x - 8, y: y - 32.6 }, { x: x - 2, y: y - 27 }, R.lining.h, true); prLine({ x: x + 4, y: y - 26 }, { x: x + 8, y: y - 30 }, R.lining.h, true);
  rbHead(G, fly ? OWC.open : OWC.head, ch, p.tip, -1, 0);
  if (fly) for (const [dx, dy, a] of [[13, 7, 30], [17, 15, 70]]) { const c = rbOff(hc, dx, dy), q = castAt(c, a); prPart(); prPoly([q(-4, -1), q(0, -2.4), q(4, 0), q(0, 1.6)], R.mask, 0.4); prDot(c, R.mask.h); }          // (bits of it still falling)
  // sharp shoulders, and the sword hand
  owArm(G.sL, G.elL, G.handL, 3, R.coat, R.coat, R.plate); prPart(); prCap(rbMix(G.elL, G.handL, 0.45), rbMix(G.elL, G.handL, 0.9), 2.7, 2.3, R.plate); prLine(rbMix(G.elL, G.handL, 0.5), rbMix(G.elL, G.handL, 0.85), R.plate.h, true);
  for (const [s, d] of fly ? [[G.sL, 1]] : [[G.sL, 1], [G.sR, -1]]) { prPart(); prPoly([rbOff(s, -4 * d, -2.6), rbOff(s, 2 * d, -4), rbOff(s, 10 * d, -7), rbOff(s, 6 * d, -0.6), rbOff(s, 3.6 * d, 3.4), rbOff(s, -3 * d, 2.6)], R.plate, 0.7); prLine(rbOff(s, 0, -3), rbOff(s, 9 * d, -6.4), R.plate.h, true); }
  owSword(G.handL, p.wa, R, fly ? { n: 1, L: 22, W: 4.2, butt: 10 } : { step: 18, L: 15.4, W: 3.7, butt: 11, drift: 1.4, off: 0.9 });
  prPart(); prEll(G.handL, 2.5, 2.3, R.plate); prDot(rbOff(G.handL, -0.6, -1), R.plate.h);
  if (fly) owRoot(S, 3);
});
