'use strict';
// Three looks for SIX-SHOT (plan 44 section 3; area 2 act 1's road), for the user to pick from before any animating.
// All three: a long dark coat that flares when he turns, a brass-and-iron pistol with a fat six-chamber cylinder, a short
// curved sabre on the other hip, a hat. Dark body, brass the one accent.
//  A · THE DRIFTER: a dusty travel coat, the hat low, a bone-coloured scarf over the lower face, long hair; a coin turning
//      over his knuckles. Action: fanning the hammer from the hip.
//  B · THE OFFICER: an old army coat with one row of buttons left, a peaked cap, pale gloves, a grey beard cut close, a
//      scar through one eye. Action: a straight-armed duelling shot, the other hand behind his back.
//  C · THE SHOWMAN: a coat lined in wine red, a wide hat with a long feather, a waxed moustache, two bandoliers. Action: a
//      spin, the sabre round in a reverse grip and the pistol fired back over his shoulder.

const SS_R = {
  coat: ['#0c0809', '#1e1513', '#33251f', '#54402f'], coatF: ['#070505', '#140e0d', '#231916', '#392b22'],
  army: ['#080b0d', '#151b1f', '#253036', '#40525a'], armyF: ['#050708', '#0e1315', '#192024', '#2a363c'],
  night: ['#08060b', '#15101a', '#261d2c', '#42344a'], nightF: ['#050407', '#0e0b12', '#1a141f', '#2d2433'],
  wine: ['#2c0610', '#5c1020', '#8a2030', '#b84244'],
  leg: ['#0e0c10', '#1e1a20', '#322c33', '#4c444c'], legF: ['#09080a', '#151217', '#231f25', '#363037'],
  boot: ['#0a0706', '#20140f', '#3a261a', '#624430'], leather: ['#1a0e08', '#3c2214', '#5e3a22', '#8a5c36'],
  brass: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'], iron: ['#0e1014', '#262a32', '#484e5a', '#8c96a4'],
  steel: ['#2a2e38', '#6a7280', '#a8b2c0', '#eef4fa'], bone: ['#5a5040', '#948670', '#c2b498', '#e6dcc2'],
  skin: ['#4a281c', '#8a5638', '#be8456', '#e0ac7c'], glove: ['#6a665e', '#a8a296', '#d0cabc', '#f0ece0'],
  hair: ['#100c0c', '#241c1a', '#3e322c', '#625248'], grey: ['#33343a', '#62646c', '#94969e', '#c8cad0'],
  smoke: ['#3a3640', '#625e6a', '#8e8a96', '#bab6c0'],
};
const SS_PAL = { 1: '#0c0809', 2: '#241915', 3: '#3c2c22', 4: '#5e4834', G: '#e0ac40', g: '#946418', Y: '#ffe69c', h: '#120d0d', H: '#33292a', J: '#54463e',
  a: '#4a281c', s: '#94603e', S: '#cc9464', T: '#e8b888', e: '#0a0606', i: '#b0782c', q: '#6e624e', Q: '#b0a286', P: '#dcd0b4',
  c: '#0c0809', C: '#1e1513', d: '#33251f', D: '#54402f', k: '#0e0c10', K: '#2a242c', w: '#948670', W: '#d8ccb0', b: '#1a0e08', B: '#5e3a22', r: '#5c1020', R: '#9c2834', l: '#402e26' };

// ---------------------------------------------------------------- the pistol, the sabre, powder
// the pistol: H the hand on the grip, aimed along ang. A long iron barrel banded in brass, the fat cylinder with its
// chambers, the hammer standing up behind it, a hooked wooden grip. s: which side is up (1, or -1 when he holds it flipped)
function ssGun(H, ang, R, s = 1) {
  const at0 = castAt(H, ang), at = (k, w = 0) => at0(k, w * s);
  prPart(); prCap(at(0, -1.4), at(-2.4, 3.2), 1.5, 1.9, R.leather); prDot(at(-1.4, 1.4), R.leather.h); prDot(at(-2.4, 3.8), R.brass.l);
  prPart(); prCap(at(6, -2.6), at(19, -2.6), 1.35, 1.2, R.iron); prLine(at(7, -3.4), at(18, -3.4), R.iron.h, true);
  prPart(); prCap(at(8, -0.7), at(13, -0.9), 0.7, 0.6, R.brass);          // (the rod under the barrel)
  prPart(); prCap(at(18.6, -4), at(18.6, -1.2), 1, 1, R.brass); prDot(at(18.4, -4.8), R.brass.h);          // (the muzzle's ring and the sight)
  prPart(); prCap(at(-0.6, -2.2), at(6.4, -2.2), 1.9, 1.6, R.iron);
  prPart(); prPoly([at(1, -5.4), at(6, -5.4), at(6.8, -2.4), at(6, 0.8), at(1, 0.8), at(0.4, -2.4)], R.brass, 0.95);          // (the cylinder)
  for (const w of [-4.2, -2.3, -0.4]) { prLine(at(1.8, w), at(4.8, w), R.brass.d, true); prDot(at(5, w), R.iron.d); }
  prLine(at(1.6, -5), at(5.4, -5), R.brass.h, true);
  prPart(); prCap(at(-1, -3.4), at(-2.6, -5.8), 0.8, 0.7, R.iron); prDot(at(-3, -6), R.iron.h);
  prPart(); prNoRim(); prChain([at(3.4, 0.6), at(2.8, 2.4), at(1, 2.4)], [0.5, 0.5, 0.5], R.brass);          // (the trigger guard)
  return at(20.5, -2.6);
}
// a short curved sabre, edge on the s side
function ssSabre(H, ang, R, s = 1, L = 25) {
  const at0 = castAt(H, ang), cv = k => -s * 5.5 * Math.pow(k / L, 2) + s * 1.2 * (k / L);
  prPart();
  const E = at0(L, cv(L)), [x0, y0, x1, y1] = prBox(Math.min(H.x, E.x) - 9, Math.min(H.y, E.y) - 9, Math.max(H.x, E.x) + 9, Math.max(H.y, E.y) + 9), a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - H.x, dy = y + 0.5 + PR.oy - H.y, k = dx * ux + dy * uy, w = -uy * dx + ux * dy - cv(clamp(k, 0, L));
    if (k < 1.5 || k > L) continue; const hw = k > L - 7 ? 1.9 * (L - k) / 7 + 0.3 : 1.8; if (Math.abs(w) > hw) continue;
    prPut(y * PR.SW + x, R.steel, w * s > hw - 1 ? 3 : w * s > -0.5 ? 2 : 0);
  }
  prPart(); prCap(at0(-3), at0(1), 0.9, 0.9, R.leather); prPart(); prCap(at0(1.4, -2), at0(1.4, 2.4), 0.9, 0.9, R.brass);
  prPart(); prNoRim(); prChain([at0(1.4, 2.4 * s), at0(-1.4, 3.4 * s), at0(-4, 0.8 * s)], [0.6, 0.6, 0.7], R.brass);
  return at0(L, cv(L));
}
// the empty or full scabbard, hung from the belt behind him
function ssScabbard(a, ang, R, hilt) {
  const at = castAt(a, ang); prPart(); prChain([at(0), at(8, 1), at(16, 3), at(21, 5)], [1.5, 1.5, 1.3, 1], R.leather); prDot(at(9, 0.4), R.brass.l); prPart(); prCap(at(18.6, 4), at(21.6, 5.4), 1.2, 0.9, R.brass); prPart(); prCap(at(0.4), at(1.8), 1.8, 1.8, R.brass);
  if (hilt) { prPart(); prCap(at(-1), at(-6, 1), 1, 1, R.leather); prPart(); prNoRim(); prChain([at(-1, 2), at(-4, 4), at(-7, 2)], [0.6, 0.6, 0.6], R.brass); prDot(at(-7, 1), R.brass.h); }
}
// the muzzle's flash: a hard eight-pointed star, long points ahead, white inside gold; and the sparks it throws
function ssFlash(M, ang, big = 1, seed = 1) {
  const C = ['#ffffff', '#fff2a8', '#ffc440', '#e06a18'].map(PK), at = castAt(M, ang), pts = [[0, 17], [24, 9], [-24, 9], [58, 8], [-58, 8], [95, 4], [-95, 4]];
  const c = at(3);
  for (let ly = 0; ly < 4; ly++) { const q = 3 - ly;
    for (const [a, l] of pts) { const L = l * big * (1 - q * 0 - ly * 0) * [0.45, 0.7, 0.88, 1][q], A = castAt(c, ang + a); for (let k = 0; k <= L; k += 0.5) { const hw = (2.6 * big) * (1 - k / L) * [0.5, 0.75, 1, 1.2][q]; for (let w = -hw; w <= hw; w += 0.6) rbSpeck(A(k, w), C[q], 0, true); } } }
  for (let i = 0; i < 12; i++) { const A = castAt(c, ang + (hash2(i, seed, 1) - 0.5) * 80)(12 + 16 * hash2(i, seed, 2)); rbSpeck(A, C[1 + i % 3], 0); }
}
// one drifting body of powder smoke: a few rolled lobes merged, lit from the upper left, its edge broken
function ssSmoke(lobes, R, seed = 1) {
  const B = lobes.reduce((b, [x, y, r]) => [Math.min(b[0], x - r), Math.min(b[1], y - r), Math.max(b[2], x + r), Math.max(b[3], y + r)], [1e9, 1e9, -1e9, -1e9]), [x0, y0, x1, y1] = prBox(...B);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * PR.SW + x; if (PR.col[i]) continue;
    // (the lobes add up to one body; its light comes from how the whole body slopes, so no lobe shows as a ball)
    const px = x + 0.5 + PR.ox, py = y + 0.5 + PR.oy, wx = px + 1.6 * Math.sin(py * 0.55 + seed), wy = py + 1.4 * Math.sin(px * 0.5 + seed * 2);
    let f = 0, gx = 0, gy = 0;
    for (const [lx, ly, r0] of lobes) { const r = r0 * 1.45, dx = (wx - lx) / r, dy = (wy - ly) / r, z = 1 - dx * dx - dy * dy; if (z > 0) { f += z * z; gx += dx * z / r; gy += dy * z / r; } }
    if (f < 0.3 || py > -1) continue;
    const j = hash2(Math.floor(px) >> 1, Math.floor(py) >> 1, seed); if (f < 0.42 && j < 0.5) continue;
    const l = -(gx * 0.5 + gy * 0.8) * 4.4 + Math.min(0.5, f * 0.3) + (j - 0.5) * 0.1;
    PR.col[i] = l > 0.82 ? R.smoke.h : l > 0.42 ? R.smoke.l : l > 0.02 ? R.smoke.m : R.smoke.d; PR.id[i] = SMEAR;
  }
}
const ssShell = (p, a, R) => { const at = castAt(p, a); rbSpeck(at(0), R.brass.h, 0, true); rbSpeck(at(1), R.brass.l, 0, true); rbSpeck(at(2), R.brass.m, 0, true); rbSpeck(at(0, 1), R.brass.m, 0, true); rbSpeck(at(1, 1), R.brass.d, 0, true); };
// the long coat's skirts: the far tail, then (called again) the near one; lined: the lining's ramp; fl 0..1 how far they fly
function ssTails(G, R, W, WF, lining, fl, far) {
  const y = G.hipY, a = { x: far ? -2 : -4, y: y + 0.5 };
  for (const [o, w0, w1, ph] of far ? [[0, 2.6, 5, 2.1]] : [[0, 2.6, 5.2, 0.4]]) {
    const P = rbCurve(rbOff(a, o, 0), (far ? 108 : 98) + fl * (far ? 88 : 64), 8, fl ? 3 : 2.1, 0.5 - fl * 0.1, 5 + 8 * fl, ph * 2);
    if (lining) { prPart(); prRibbon(P.map(q => rbOff(q, 1.4, fl ? 1.8 : 0)), w0 + 0.4, w1 + 1, lining, { phase: ph }); }
    prPart(); prRibbon(P, w0, w1, far ? WF : W, { phase: ph });
  }
}

// ---------------------------------------------------------------- A · the Drifter
const SSA = { hip: 17.4, sh: 11.6, thigh: 7.6, shin: 7.8, headUp: 29, pal: SS_PAL, ramps: SS_R };
SSA.head = rbPad([
  '........1111111.........',
  '.......123322331........',
  '......12333222331.......',
  '......12332222331.......',
  '......12222222221.......',
  '......gGGGgGGGGYg.......',
  '.11...1222222222111.....',
  '123111222222222222211...',
  '1334332223333322222331..',
  '.112344443333333333332..',
  '...11122222222222222211.',
  '....hJHhlllllllll11.....',
  '....hHJhsSelSSel........',
  '...hHJhhsSiSSSiS........',
  '...hJHhhsTSSSSSS........',
  '...hJHhqQPPPPPPQ........',
  '..hHJhqQPPPQQPQq........',
  '..hHh.qqQPPPPQq.........',
  '...hh..qqQQQQq..........'], 24);
SSA.torso = rbPad([
  '....qQPPPPQq....',
  '...cqQPQPPQqc...',
  '..cCdqQQPPqDdc..',
  '..cCdDqqQqdDDc..',
  '.cCdDDdkKKkdDdc.',
  '.cCdDDdkKKkDDdc.',
  '.cCdDdckKKkdDdc.',
  '..cCdDckKKkdDc..',
  '..cCdDckKKkdDc..',
  '..cCdDckKKkdDc..',
  '...cCdckKKkdc...',
  '...bBGBBYGBBb...',
  '...cCbBGBbGBb...',
  '..cCdDckkkBBdc..',
  '..cCdDckKkdDdc..',
  '.cCdDDc.kKkDDdc.']);
rbLook('ssA', 'The Drifter', SSA, {
  // slouched, the pistol hanging loose by his thigh, the coin up in his other hand
  idle: { ff: 7, fb: -4, lean: -1, tip: 8, rEx: -8, rEy: -23, rHx: -3, rHy: -20, wa: 52, lEx: 7, lEy: -21, lHx: 11, lHy: -26 },
  // fanning: side on and low, the pistol level at the hip, the flat of the other hand over the hammer
  act: { ff: 12, fb: -11, drop: 5, lean: -3, tip: 8, rEx: -6, rEy: -20, rHx: 5, rHy: -21, wa: -4, lEx: 3, lEy: -25, lHx: 5, lHy: -29 },
}, { tall: 54, rim: '#ffe2b0' }, (p, R, G, ch) => {
  const act = p.drop > 3, fl = act ? 1 : 0;
  if (!act) ssScabbard({ x: -2, y: G.hipY - 1 }, 138, R, true); else ssScabbard({ x: -3, y: G.hipY - 1 }, 160, R, true);
  ssTails(G, R, R.coat, R.coatF, null, fl, true);
  if (!act) { castArm(G.sL, G.elL, G.handL, R.coatF, R.skin, 2); prPart(); prCap(rbMix(G.elL, G.handL, 0.55), rbMix(G.elL, G.handL, 0.8), 2, 2.1, R.coatF); }
  castLeg(G.back, R.legF, R.boot, { r: 2.1, boot: 0.15 }); castLeg(G.front, R.leg, R.boot, { r: 2.2, boot: 0.15 });
  for (const L of [G.back, G.front]) { prDot(rbOff(L.F, -2, 0), R.brass.l); prDot(rbOff(L.F, -3, 0), R.brass.m); prPart(); prCap(rbOff(rbMix(L.K, L.F, 0.2), -1.8, 0), rbOff(rbMix(L.K, L.F, 0.2), 1.8, 0), 0.8, 0.8, R.boot); }
  ssTails(G, R, R.coat, R.coatF, null, fl, false);
  castTorso(SSA, G, SSA.torso, ch);
  // the scarf's end thrown back over his shoulder
  { const P = rbCurve(rbOff(G.sR, -1, -1), act ? 176 : 122, 7, 2.6, act ? 0.15 : 0.7, 9, 2); prPart(); prRibbon(P, 1.3, 2.6, R.bone, { phase: 1 }); }
  rbHead(G, SSA.head, ch, p.tip, -4, -2);
  const gun = () => { const M = ssGun(G.hand, p.wa, R, act ? 1 : -1); return M; };
  const M = gun();
  castArm(G.sR, G.elR, G.hand, R.coat, R.skin, 2.1); prPart(); prCap(rbMix(G.elR, G.hand, 0.5), rbMix(G.elR, G.hand, 0.75), 2.1, 2.3, R.coat);
  // a short cape on the near shoulder, torn at the edge
  { const s = G.sR; const b = act ? -5 : 0; prPart(); prPoly([rbOff(s, 3, -2), rbOff(s, 4.4, 1), rbOff(s, 3 + b * 0.5, 6), rbOff(s, 1 + b, 4.6), rbOff(s, -1 + b, 7.6), rbOff(s, -3 + b, 5.4), rbOff(s, -6 + b, 7), rbOff(s, -5.6, 1), rbOff(s, -2, -2)], R.leather, 0.6); for (const dx of [-3, 0, 2]) rbFold(rbOff(s, dx, -1), rbOff(s, dx * 1.4 + b, 6), R.leather.d); rbFold(rbOff(s, -2, -2), rbOff(s, 3, -2), R.leather.h); }
  if (act) {
    castArm(G.sL, G.elL, G.handL, R.coatF, R.skin, 2); prPart(); prCap(rbOff(G.handL, -2, 0.6), rbOff(G.handL, 2.4, 0), 0.9, 0.8, R.skin);
    ssFlash(M, p.wa, 1.15, 3); ssSmoke([[25, -32, 4.6], [31, -37, 7], [24, -40, 4.4], [38, -35, 4.2], [33, -45, 4.6], [40, -42, 3.6], [27, -47, 3], [37, -51, 2.6]], R, 4);
    ssShell({ x: 3, y: -38 }, -50, R); ssShell({ x: -5, y: -44 }, 20, R); ssShell({ x: -12, y: -36 }, 100, R);
  } else {
    // the coin, standing on its edge over his knuckles, catching the light
    const c = rbOff(G.handL, 0.6, -5); prPart(); prEll(c, 1.7, 2.2, R.brass); prDot(rbOff(c, -0.4, -0.8), R.brass.h); rbSpeck(rbOff(c, 0, -4), R.brass.h); rbSpeck(rbOff(c, 3, 0), R.brass.l); rbSpeck(rbOff(c, -3, 0), R.brass.l);
  }
});

// ---------------------------------------------------------------- B · the Officer
const SSB = { hip: 18, sh: 12, thigh: 7.8, shin: 8.2, headUp: 30, ramps: SS_R,
  pal: Object.assign({}, SS_PAL, { 1: '#080b0d', 2: '#182024', 3: '#2c393f', 4: '#4a5e66', h: '#4a4c54', H: '#8a8c94', J: '#c4c6cc', c: '#080b0d', C: '#151b1f', d: '#253036', D: '#40525a', i: '#7a98a8' }) };
SSB.head = rbPad([
  '......1111111111........',
  '....1122333344331.......',
  '...12223333334GG41......',
  '...1222333333gGYG31.....',
  '....112222333gGGg21.....',
  '.....GGgGGgGGgGGgG......',
  '.....111111111111111....',
  '.....hHJ111144444411....',
  '.....hHhsSSSl1111111....',
  '.....hHsSSTSSSaTS.......',
  '.....hJhsSeSSSaeS.......',
  '.....hHhsSiSSTaSS.......',
  '......hHasSSSSaSs.......',
  '......hHJHJJSSJJh.......',
  '.......hHJJJJJJh........',
  '........hhHJJHh.........',
  '..........hhh...........'], 24);
SSB.torso = rbPad([
  '....cCdWWWdDc...',
  '..gGcCdDWDdDGg..',
  '.gGYGdDDCDdGYGg.',
  '.cgGdDDDCYDDgGc.',
  '.cCdDDdDCDDDDdc.',
  '.cCdDDdDCYDDDdc.',
  '..cCdDdDCDDDdc..',
  '..cCdDdDCYDDdc..',
  '..cCdDdDCDDDdc..',
  '...cCddDCgDdc...',
  '...cCddDCDDdc...',
  '...bbBBBBYGBb...',
  '...cCdDdCDDdc...',
  '...cCdDdCDDdc...',
  '..cCdDDdCcDDdc..',
  '..cCdDDc.cDDdc..']);
rbLook('ssB', 'The Officer', SSB, {
  // bolt upright, the pistol held up beside his cheek, the other hand behind his back
  idle: { ff: 4, fb: -3, lean: 0, tip: -4, rEx: 5, rEy: -21, rHx: 14, rHy: -25, wa: -80, lEx: -4, lEy: -20, lHx: -8, lHy: -18 },
  // the duelling shot: a long step, the arm dead straight, the sabre out low behind him
  act: { ff: 13, fb: -10, drop: 4, lean: 2, tip: 0, rEx: 5, rEy: -28, rHx: 14, rHy: -29, wa: -3, lEx: -8, lEy: -24, lHx: -15, lHy: -23 },
}, { tall: 57, rim: '#dfeaf2' }, (p, R, G, ch) => {
  const act = p.drop > 3, fl = act ? 0.85 : 0;
  ssScabbard({ x: -3, y: G.hipY - 1 }, act ? 148 : 122, R, !act);
  ssTails(G, R, R.army, R.armyF, null, fl, true);
  if (act) ssSabre(G.handL, 152, R, -1, 26);
  castArm(G.sL, G.elL, G.handL, R.armyF, R.glove, 2); prPart(); prCap(rbMix(G.elL, G.handL, 0.5), rbMix(G.elL, G.handL, 0.75), 2, 2, R.armyF); prDot(rbMix(G.elL, G.handL, 0.55), R.brass.l);
  castLeg(G.back, R.legF, R.iron, { r: 2, boot: 0 }); castLeg(G.front, R.leg, R.iron, { r: 2.1, boot: 0 });
  for (const L of [G.back, G.front]) { prPart(); prCap(rbOff(L.K, -1.8, 0), rbOff(L.K, 2, -0.6), 0.9, 0.9, R.iron); prLine(rbOff(rbMix(L.K, L.F, 0.2), 1, 0), rbOff(L.F, 1, -1), R.iron.h, true); }
  ssTails(G, R, R.army, R.armyF, null, fl, false);
  castTorso(SSB, G, SSB.torso, ch);
  { const a = { x: G.lean * 0.8 - 5, y: G.sR.y + 1 }, b = { x: 5, y: G.hipY - 2 }; prPart(); prNoRim(); prCap(a, b, 0.9, 0.9, R.leather); prDot(rbMix(a, b, 0.5), R.brass.h); }          // (the strap across)
  rbHead(G, SSB.head, ch, p.tip, -4, -1);
  const M = ssGun(G.hand, p.wa, R, 1);
  castArm(G.sR, G.elR, G.hand, R.army, R.glove, 2.1);
  { const c = rbMix(G.elR, G.hand, 0.55), d = rbMix(G.elR, G.hand, 0.85); prPart(); prCap(c, d, 2.2, 2.3, R.army); prPart(); prCap(d, G.hand, 1.7, 1.6, R.glove); prDot(c, R.brass.l); }
  // the epaulette, half its fringe gone
  prPart(); prEll(rbOff(G.sR, -0.4, -0.6), 3.6, 1.7, R.brass); for (const [dx, l] of [[-3, 4], [-2, 3], [0, 2], [2, 4]]) { prPart(); prNoRim(); prCap(rbOff(G.sR, dx, 1), rbOff(G.sR, dx, 1 + l), 0.5, 0.5, R.brass); }
  if (act) { ssFlash(M, p.wa, 1.3, 5); ssSmoke([[39, -42, 4.8], [46, -47, 7.4], [38, -50, 4.4], [54, -44, 4.4], [48, -56, 4.8], [56, -52, 3.8], [41, -58, 3], [53, -62, 2.6]], R, 6); ssShell({ x: 8, y: -44 }, -60, R); }
  else { for (let i = 0; i < 26; i++) { const k = i / 26, x = M.x + Math.sin(k * 7) * (0.6 + 2.6 * k), y = M.y - 2 - i * 0.8; if (hash2(i, 3, 8) < k * 0.5) continue; rbSpeck({ x, y }, k < 0.4 ? R.smoke.h : R.smoke.l); if (k > 0.25) rbSpeck({ x: x + 1, y }, R.smoke.m); } }          // (a thread of smoke off the muzzle)
});

// ---------------------------------------------------------------- C · the Showman
const SSC = { hip: 17.4, sh: 11.6, thigh: 7.6, shin: 7.8, headUp: 29, ramps: SS_R,
  pal: Object.assign({}, SS_PAL, { 1: '#08060b', 2: '#1a1420', 3: '#302538', 4: '#4e3e58', h: '#1c0e0a', H: '#4a2616', J: '#7c4424', c: '#08060b', C: '#15101a', d: '#261d2c', D: '#42344a', m: '#1c0e0a', i: '#4a7a4c' }) };
SSC.head = rbPad([
  '........11111111........',
  '.......1223333321.......',
  '.......1222333321.......',
  '.......1222233321.......',
  '.......RrRRRRrRGY.......',
  '.......RrRRRRrRgG.......',
  '.1.....1222222221....1..',
  '121...1122222222211.131.',
  '1331112222222222222113 1.',
  '.1343333222222222333331.',
  '..1112222222222222211...',
  '....hJHhlllllllll.......',
  '...hJHJhsSSSSSSSS.......',
  '..hJHhJhsSeSSSSeS.......',
  '..hHJHhhsSiSSSSiSm......',
  '..hHhJh.msSSSTSSm.......',
  '...hh...mmmmSmmm........',
  '.........asSSSa.........',
  '..........sms...........'], 24);
SSC.torso = rbPad([
  '....rWWWWWWRr...',
  '...crWPWWPWRDc..',
  '..crRWWWWWWRDdc.',
  '..crRbBwWbBRDdc.',
  '.cCrRwGBbGwRDdc.',
  '.cCdrRwBGwRDDdc.',
  '.cCdrRbGBbRDDdc.',
  '..cCdrGBwGBDdc..',
  '..cCdrBwWwBDdc..',
  '..cCdrRkKkRDdc..',
  '...cCdrkKkRdc...',
  '...bBBBBGYGBb...',
  '...cCrrkKkRdc...',
  '..cCdrRkKkRDdc..',
  '..cCdrR.kkRDdc..',
  '.cCddrr..kRDDdc.']);
rbLook('ssC', 'The Showman', SSC, {
  // one hand on his hip holding the coat open on its red lining, the pistol spun and resting back on his shoulder
  idle: { ff: 8, fb: -3, lean: -1, tip: -6, rEx: -9, rEy: -21, rHx: -6, rHy: -27, wa: -146, lEx: 10, lEy: -23, lHx: 5, lHy: -18 },
  // the spin: the sabre round low in a reverse grip, the pistol fired back over his shoulder, the coat a red wheel
  act: { ff: 12, fb: -9, fby: 3, drop: 4, lean: 4, tip: 4, rEx: -8, rEy: -26, rHx: -9, rHy: -32, wa: -158, lEx: 7, lEy: -24, lHx: 14, lHy: -20 },
}, { tall: 56, rim: '#ffd8c8' }, (p, R, G, ch) => {
  const act = p.drop > 3, fl = act ? 1 : 0;
  ssScabbard({ x: -3, y: G.hipY - 1 }, act ? 168 : 136, R, !act);
  if (act) { // the coat's skirts swung right round him, the lining out
    prPart(); prPoly([{ x: -2, y: G.hipY }, { x: -14, y: G.hipY - 3 }, { x: -24, y: G.hipY + 1 }, { x: -27, y: G.hipY + 6 }, { x: -20, y: G.hipY + 7 }, { x: -16, y: G.hipY + 11 }, { x: -9, y: G.hipY + 9 }, { x: -2, y: G.hipY + 8 }], R.nightF, 0.5); prStrokes(R.nightF, 2.9, { len: 10, wid: 1, seed: 4 });
  }
  ssTails(G, R, R.night, R.nightF, R.wine, act ? 0.8 : 0.12, true);
  if (!act) { // the far side of the coat held open by the elbow
    prPart(); prPoly([rbOff(G.sL, 2, 1), rbOff(G.elL, 2, 0), { x: 12, y: G.hipY + 3 }, { x: 14, y: -6 }, { x: 10, y: -4 }, { x: 8, y: -6 }, { x: 4, y: G.hipY }], R.wine, 0.6); prStrokes(R.wine, 1.4, { len: 9, wid: 1, seed: 9, clump: 0.2 }); prLine(rbOff(G.elL, 2, 0), { x: 12, y: G.hipY + 3 }, R.night.l); prLine({ x: 12, y: G.hipY + 3 }, { x: 14, y: -6 }, R.night.l);
    castArm(G.sL, G.elL, G.handL, R.nightF, R.skin, 2);
  }
  castLeg(G.back, R.legF, R.boot, { r: 2, boot: 0 }); castLeg(G.front, R.leg, R.boot, { r: 2.1, boot: 0 });
  for (const L of [G.back, G.front]) { prPart(); prCap(rbOff(L.K, -2.2, 0.4), rbOff(L.K, 2.4, -0.4), 1.2, 1.2, R.leather); prDot(rbOff(L.F, -2.6, 0), R.brass.h); }
  ssTails(G, R, R.night, R.nightF, R.wine, act ? 0.9 : 0.1, false);
  if (act) { prPart(); prPoly([{ x: 3, y: G.hipY + 1 }, { x: 9, y: G.hipY + 1 }, { x: 18, y: G.hipY + 4 }, { x: 21, y: G.hipY + 8 }, { x: 14, y: G.hipY + 8 }, { x: 10, y: G.hipY + 11 }, { x: 3, y: G.hipY + 8 }], R.wine, 0.5); prStrokes(R.wine, 0.4, { len: 8, wid: 1, seed: 10, clump: 0.2 }); }
  castTorso(SSC, G, SSC.torso, ch);
  // the feather, long and curled back off the band
  { const a = rbOnHead(G, p.tip, 4, 1), P = rbCurve(a, act ? -164 : -132, 8, 3.4, -0.1, 0, 0).map((q, i) => rbOff(q, 0, i * i * (act ? 0.1 : 0.3)));
    prPart();
    for (let i = 0; i < 60; i++) { const k = i / 59, j = Math.min(6, Math.floor(k * 7)), q = rbMix(P[j], P[j + 1], k * 7 - j), L = 1 + 5.5 * Math.sin(Math.PI * Math.pow(k, 0.7)) + (hash2(i, 2, 6) < 0.3 ? -1.4 : 0);
      for (let d = -L * 0.45; d <= L; d += 0.5) prDot({ x: q.x - Math.abs(d) * 0.75, y: q.y + d * 0.9 }, d < -L * 0.2 ? R.wine.l : Math.abs(d) < 0.6 ? R.wine.h : (i + Math.floor(d)) % 4 === 0 ? R.wine.d : d < L * 0.5 ? R.wine.l : R.wine.m); }
    for (let i = 0; i < 7; i++) prLine(P[i], P[i + 1], R.wine.h, true); }
  rbHead(G, SSC.head, ch, p.tip, -4, -3);
  { const c = { x: G.headX + 9.5, y: G.headY + 15.5 }; prPart(); prPoly([rbOff(c, -2.4, -0.6), rbOff(c, 2.6, -0.6), rbOff(c, 3, 2), rbOff(c, 1.4, 6), rbOff(c, -0.6, 5), rbOff(c, -2.6, 2)], R.bone, 0.6); prLine(rbOff(c, 0, 0), rbOff(c, 0.4, 4), R.bone.d, true); prDot(rbOff(c, 0.4, 0), R.wine.h); }          // (lace at his throat)
  if (act) { const S = G.handL, e = ssSabre(S, 176 - 190, R, 1, 26); castArm(G.sL, G.elL, S, R.nightF, R.skin, 2);
    rbArc({ x: 2, y: -18 }, 34, 42, 196, 338, (r, k, x, y) => (k < 0.25 && hash2(x >> 1, y, 3) < 0.6) || (r < 0.4 && hash2(x >> 2, y, 5) < 0.7 - k * 0.6) ? 0 : r > 0.8 ? R.steel.h : r > 0.5 ? R.steel.l : R.steel.m, 0.3); }
  const M = ssGun(G.hand, p.wa, R, -1);
  castArm(G.sR, G.elR, G.hand, R.night, R.skin, 2.1); { const c = rbMix(G.elR, G.hand, 0.5), d = rbMix(G.elR, G.hand, 0.8); prPart(); prCap(c, d, 2.2, 2.7, R.wine); prPart(); prEll(rbMix(d, G.hand, 0.4), 1.8, 1.6, R.glove); }          // (a turned-back red cuff, lace at the wrist)
  prPart(); prEll(rbOff(G.sR, 0, 0.6), 2.9, 2.3, R.night); prDot(rbOff(G.sR, -1, -1), R.brass.l); prDot(rbOff(G.sR, 1, -1), R.brass.l);
  if (act) { ssFlash(M, p.wa, 1.05, 8); ssSmoke([[-34, -55, 5.6], [-39, -58, 6.4], [-33, -61, 5], [-45, -62, 5], [-38, -65, 4.6], [-48, -67, 3.4]], R, 9); ssShell({ x: -6, y: -50 }, -100, R); }
});
