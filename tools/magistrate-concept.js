'use strict';
// Three looks for THE MAGISTRATE (plan 56 section 4; area 3 act 2, the torn edge), for the user to pick from before any
// animating. Not loaded by the game: tools/secret56.html (kinds mgA mgB mgC, and mgAs mgBs mgCs for the action pose).
// All three: dark robes, one accent of old gold, a two-handed maul with a square stone head on a handle as long as he is
// tall, and stone tablets on chains. Bigger and heavier than the party (the guide: human bosses are heavy, not scrawny).
//  A · THE HIGH BENCH: very tall, layered robes to the floor, a stiff high collar, a small flat cap; three tablets float
//      behind him like a chair back. Rest: the maul grounded, a small book open in the other hand. Action: Order, the maul
//      held high over his head in both hands, the tablets' letters lit.
//  B · THE BAILIFF: broad, robes over old armour, a ring of keys, the tablets on his back on a pack frame. Rest: both hands
//      on the maul's handle, its head on the floor. Action: Order coming down, the floor cracked, chips and dust.
//  C · THE HOODED BENCH: a deep hood, only a long white beard showing, sleeves over his hands; the maul's head hangs from
//      the handle on a short chain; two tablets hang from his belt on chains. Rest: one finger raised (wait). Action: the
//      head swung up over him on its chain.

const MG_R = {
  robe: ['#060509', '#110f17', '#1f1b28', '#363044'], robeF: ['#040306', '#0b0a10', '#16131d', '#262131'],
  robe2: ['#09070a', '#171217', '#2a2128', '#45383f'], hood: ['#050407', '#0f0d14', '#1c1825', '#312a3d'],
  gold: ['#3a2808', '#76551c', '#ad8738', '#dcbe72'], stone: ['#262422', '#46423e', '#6e6862', '#a29a8e'],
  stoneF: ['#1a1918', '#302d2a', '#4a4642', '#6c665e'], iron: ['#0c0d10', '#24262c', '#454852', '#7e8492'],
  wood: ['#1c100a', '#3a2416', '#5a3a22', '#84603c'], skin: ['#4a3028', '#8e6a58', '#bc9a84', '#dcc0a8'],
  beard: ['#6e6a66', '#a29e98', '#cecac2', '#f0ece4'], leather: ['#160d08', '#33200f', '#523620', '#7a5634'],
  paper: ['#6e6250', '#a8987c', '#d2c4a4', '#ece2c8'], dust: ['#3a3634', '#5e5954', '#85807a', '#aaa49c'],
};
const MG_PAL = { 1: '#060509', 2: '#1f1b28', 3: '#363044', 4: '#4e4660', G: '#ad8738', g: '#76551c', Y: '#dcbe72',
  h: '#3a3836', H: '#6e6a66', J: '#a29e98', K: '#cecac2', a: '#4a3028', s: '#8e6a58', S: '#bc9a84', T: '#dcc0a8', e: '#0a0608',
  i: '#c9a24a', l: '#3a2a24', m: '#6a3a30', c: '#060509', C: '#110f17', d: '#1f1b28', D: '#363044', E: '#4e4660',
  k: '#0c0d10', I: '#454852', L: '#7e8492', b: '#160d08', B: '#523620', w: '#a29e98', W: '#e2ded6', q: '#0f0d14', Q: '#1c1825' };

// ---------------------------------------------------------------- shared parts
// the maul: the stone head's middle at h, the handle running from it at ang degrees for L. A square stone block, a band of
// old gold round it where the handle goes in, chipped corners; the handle wood bound in iron at the far end.
function mgMaul(h, ang, L, R, o = {}) {
  const at = castAt(h, ang), hw = o.hw || 6.5, hl = o.hl || 4.5;          // (half the head across the handle, half along it)
  prPart(); prCap(at(hl - 1), at(L), 1.2, 1.1, R.wood); prLine(at(hl), at(L - 1), R.wood.l, true);
  for (const k of [L * 0.45, L * 0.7]) { prPart(); prCap(at(k - 0.6), at(k + 0.6), 1.5, 1.5, R.leather); }
  prPart(); prCap(at(L - 1.5), at(L + 1.6), 1.6, 1.4, R.iron); prDot(at(L + 1.4, -0.6), R.iron.h);
  // the head: a stone block, darker on the far face, chips out of two corners
  prPart(); prPoly([at(-hl, -hw + 1), at(-hl + 1, -hw), at(hl, -hw), at(hl, hw - 1.4), at(hl - 1.4, hw), at(-hl, hw), at(-hl - 0.4, 0)], R.stone, 0.5);
  prLine(at(-hl, -hw + 1), at(hl, -hw + 0.4), R.stone.h, true); prLine(at(-hl + 0.6, hw - 0.4), at(hl - 1.4, hw - 0.4), R.stone.d, true);
  prLine(at(-1, -hw + 2), at(0.6, -hw + 4.4), R.stone.d, true); prLine(at(1.6, hw - 3), at(-0.6, hw - 1.4), R.stone.d, true);          // (cracks in the face)
  prPart(); prPoly([at(hl - 2.2, -hw - 0.6), at(hl + 0.6, -hw - 0.6), at(hl + 0.6, hw + 0.4), at(hl - 2.2, hw + 0.4)], R.gold, 0.3);          // (the band)
  prLine(at(hl - 1.6, -hw), at(hl - 1.6, hw), R.gold.h, true);
  return at(L + 1.6);
}
// a tablet: a slab with a rounded top, c its middle, tipped by tilt degrees; cut letters in rows, lit gold when lit
function mgTablet(c, w, h, tilt, R, lit, seed = 1, far = false) {
  const at = castAt(c, tilt + 90), S = far ? R.stoneF : R.stone, P = [];          // (k down the slab, s across it)
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8); P.push(at(-h / 2 + w / 2 + Math.sin(a) * w / 2 * 1, -Math.cos(a) * w / 2)); }
  P.push(at(h / 2, -w / 2)); P.push(at(h / 2 - 0.5, -w / 4)); P.push(at(h / 2, w / 2));          // (the foot, one corner chipped)
  prPart(); prPoly(P, S, 0.6);
  prLine(at(-h / 2 + w / 2, -w / 2), at(h / 2 - 1, -w / 2), S.h, true);          // (the lit edge, upper left)
  const ink = lit ? R.gold.h : S.d, ink2 = lit ? R.gold.l : S.d;
  for (let r = 0, k = -h / 2 + w / 2 + 0.5; k < h / 2 - 1.5; r++, k += 2) {
    let s = -w / 2 + 1.5;
    while (s < w / 2 - 1.5) { const n = 1 + Math.floor(hash2(r, Math.floor(s * 3), seed) * 3); for (let j = 0; j < n && s + j < w / 2 - 1.2; j++) prDot(at(k, s + j), hash2(r, s + j, seed + 4) < 0.3 ? ink2 : ink); s += n + 1; }
  }
  if (lit) for (let i = 0; i < 6; i++) rbSpeck(at(-h / 2 - 1 - hash2(i, seed, 2) * 5, (hash2(i, seed, 3) - 0.5) * w), i % 2 ? R.gold.l : R.gold.h);          // (motes rising off the letters)
  return { top: at(-h / 2, 0), bot: at(h / 2, 0), tl: at(-h / 2 + 1.5, -w / 2 + 1), tr: at(-h / 2 + 1.5, w / 2 - 1) };
}
// a chain from a to b, links turned alternately (a long one, then a short one seen edge on), sagging by sag
function mgChain(a, b, R, sag = 0) {
  prPart(); prNoRim();
  const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(L / 1.6));
  for (let i = 0; i <= n; i++) {
    const k = i / n, p = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) + sag * 4 * k * (1 - k) };
    prDot(p, i % 2 ? R.iron.l : R.iron.m); if (i % 2 === 0 && i < n) prDot({ x: p.x + 0.7, y: p.y }, R.iron.d);
  }
}
// grey dust: a few lumpy clouds, broken at the edge, lit from the upper left; only where nothing else is drawn
function mgDust(lobes, R, seed = 1) {
  const B = lobes.reduce((b, [x, y, r]) => [Math.min(b[0], x - r), Math.min(b[1], y - r), Math.max(b[2], x + r), Math.max(b[3], y + r)], [1e9, 1e9, -1e9, -1e9]), [x0, y0, x1, y1] = prBox(...B);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * PR.SW + x; if (PR.col[i]) continue;
    const px = x + 0.5 + PR.ox, py = y + 0.5 + PR.oy; let f = 0, gx = 0, gy = 0;
    for (const [lx, ly, r] of lobes) { const dx = (px - lx) / r, dy = (py - ly) / r, z = 1 - dx * dx - dy * dy; if (z > 0) { f += z * z; gx += dx * z; gy += dy * z; } }
    if (f < 0.25) continue; const j = hash2(Math.floor(px) >> 1, Math.floor(py) >> 1, seed); if (f < 0.4 && j < 0.55) continue;
    const l = -(gx * 0.5 + gy * 0.8) * 1.6 + (j - 0.5) * 0.3;
    PR.col[i] = l > 0.7 ? R.dust.h : l > 0.25 ? R.dust.l : l > -0.2 ? R.dust.m : R.dust.d; PR.id[i] = SMEAR;
  }
}
// a crack in the floor running out from c: forked grooves, gold lit for a moment where letters would be cut
function mgCrack(c, R, seed = 1) {
  for (let b = 0; b < 5; b++) {
    let x = c.x, y = c.y, a = (b / 4 - 0.5) * 3.0 + (hash2(b, seed, 1) - 0.5) * 0.5;
    const n = 9 + Math.floor(hash2(b, seed, 2) * 8);
    for (let i = 0; i < n; i++) { x += Math.cos(a) * 1.6; y += Math.sin(a) * 0.45; a += (hash2(b, i, seed) - 0.5) * 0.9;
      rbSpeck({ x, y }, i < 3 ? R.gold.h : i < 6 ? R.gold.l : R.stone.d, 0, true); if (i < 5) rbSpeck({ x, y: y + 1 }, R.stone.d, 0, true); }
  }
}
const mgChip = (p, R, s = 1) => { rbSpeck(p, R.stone.l, 0, true); rbSpeck({ x: p.x + s, y: p.y }, R.stone.m, 0, true); rbSpeck({ x: p.x, y: p.y + 1 }, R.stone.d, 0, true); };
// a robe to the floor from the waist, flared over the feet; fl how far it swings back
function mgSkirt(G, W, x0, x1, f0, f1, fl = 0, seed = 1) {
  const y = G.hipY + 1, P = [{ x: x0 + G.lean * 0.2, y }, { x: x1 + G.lean * 0.2, y }, { x: f1, y: -0.5 }];
  for (let i = 1; i < 6; i++) { const k = i / 6; P.push({ x: lerp(f1, f0, k), y: -0.5 - (hash2(i, seed, 5) < 0.5 ? 1 : 0) + Math.sin(k * Math.PI) * fl * 2 }); }
  P.push({ x: f0 - fl * 4, y: -1 - fl * 3 });
  prPart(); prPoly(P, W, 0.6);
  for (let i = 0; i < 4; i++) { const k = (i + 0.6) / 4.2; rbFold({ x: lerp(x0, x1, k), y: y + 2 }, { x: lerp(f0, f1, k) + (i - 1.5), y: -1 }, i % 2 ? W.d : W.l); }
}
// the torso's rows (any width), leaning over the hips the way castTorso does
function mgTorso(G, rows, ch, w) {
  const n = rows.length;
  rows.forEach((row, j) => { prPart(); prArt([row], ch, -Math.round(w / 2) + Math.round(G.lean * (1 - j / (n - 2))), Math.round(G.hipY) - (n - 2) + j); });
}
// a heavy arm: a wide sleeve over it, the hand in H
function mgArm(s, e, h, W, H, r = 2.6, cuff = 3.2) {
  prPart(); prCap(s, e, r, r - 0.2, W); prPart(); prCap(e, rbMix(e, h, 0.8), r - 0.2, cuff, W);
  prPart(); prEll(h, 1.7, 1.6, H);
}
const mgBook = (c, R) => { prPart(); prPoly([rbOff(c, -3, -1), rbOff(c, 0, 0), rbOff(c, 3, -1), rbOff(c, 3, 2), rbOff(c, 0, 3), rbOff(c, -3, 2)], R.paper, 0.3); prLine(rbOff(c, 0, 0), rbOff(c, 0, 3), R.paper.d, true); prPart(); prCap(rbOff(c, -3.4, 2.6), rbOff(c, 3.4, 2.6), 0.8, 0.8, R.leather); for (const dx of [-2, -1, 1, 2]) prDot(rbOff(c, dx, 1), R.paper.d); };

// ---------------------------------------------------------------- A · the High Bench
const MGA = { hip: 23, sh: 16, thigh: 11, shin: 12, headUp: 36, pal: MG_PAL, ramps: MG_R };
MGA.head = rbPad([
  '.........11111111.......',
  '........1233334441......',
  '........1222333341......',
  '........GgGGGGgGYG......',
  '.......hJ1111111111.....',
  '......hJHhsSSSSSSS......',
  '......hHJhsSllSSSll.....',
  '......hJHhsSeiSSSei.....',
  '......hHJhsSSSSSSSS.....',
  '.......hHhsSSSSSTaS.....',
  '........hhasSSSSSaS.....',
  '.........asSSSmmmS......',
  '.........aasSSSSS.......',
  '..........aasSSa........',
  '...........aSSa.........',
  '...........asSa.........'], 24);
MGA.torso = rbPad([
  '.....cCDEEDdc.......',
  '....cCdYddDdDc......',
  '...cCdDGdDDEDdc.....',
  '..cCdDDGdDDEDDdc....',
  '..cCdDdGdDEDDDdc....',
  '.cCdDDdGdDEDDDDdc...',
  '.cCdDDdGdDEDDDDdc...',
  '.cCdDDdGddEDDDDdc...',
  '.cCdDdcGddDEDDDdc...',
  '..cCdDcGddDEDDdc....',
  '..cCdDcGddDDEDdc....',
  '..cCdDcGddDDEDdc....',
  '..cCdDcGcdDDDDdc....',
  '..cCdDcYcddDDDdc....',
  '..cCdDdGcdDDDDdc....',
  '.cCdDDdGcdDDDDDdc...',
  '.cCdDDdGcdDDDDDdc...',
  '.cCdDDdGcdDDDDDdc...'], 20);
rbLook('mgA', 'The High Bench', MGA, {
  // upright and still, the maul's head on the floor in front of him, a small book open in the far hand
  idle: { ff: 6, fb: -4, lean: 0, tip: 8, rEx: 4, rEy: -33, rHx: 11, rHy: -32, lEx: 9, lEy: -32, lHx: 14, lHy: -40 },
  // Order: the maul held high over his head in both hands, the tablets lifting behind him, their letters lit
  act: { ff: 11, fb: -8, drop: 2, lean: -3, tip: -8, rEx: 1, rEy: -55, rHx: 4, rHy: -66, lEx: 6, lEy: -54, lHx: 7, lHy: -63 },
}, { tall: 66, rim: '#e8dcc0', hitY: 34 }, (p, R, G, ch) => {
  const act = p.lean < -1, lift = act ? -8 : 0;
  G.sR = rbOff(G.sR, -2, 0); G.sL = rbOff(G.sL, 2, 0);
  // the three tablets behind him like the back of a chair, chained to each other and to his shoulders
  const T1 = mgTablet({ x: -14, y: -64 + lift }, 12, 18, -6, R, act, 3, true), T2 = mgTablet({ x: -22, y: -44 + lift * 0.6 }, 11, 16, -14, R, act, 5, true), T3 = mgTablet({ x: -10, y: -40 + lift * 0.6 }, 12, 17, 6, R, act, 7);
  mgChain(T1.bot, T2.top, R, 1); mgChain(T1.bot, T3.top, R, 1); mgChain(rbOff(G.sR, -2, 0), T3.tr, R, 0.5); mgChain(T1.tl, rbOff(T1.tl, -2, -10), R);
  if (act) mgMaul({ x: -17, y: -82 }, 44, 42, R, { hw: 7.5, hl: 5.5 });
  mgArm(G.sL, G.elL, G.handL, R.robeF, R.skin, 2.4, 3);
  // layered robes to the floor: an under-robe, a longer over-robe split at the front
  mgSkirt(G, R.robeF, -6, 8, G.back.F.x - 7, G.front.F.x + 7, act ? 0.6 : 0, 2);
  mgSkirt(G, R.robe, -9, 4, G.back.F.x - 9, G.front.F.x + 1, act ? 0.8 : 0, 4);
  for (const L of [G.back, G.front]) { prPart(); prCap(rbOff(L.F, -1, 0), rbOff(L.F, 3, 0.2), 1.3, 1.1, R.leather); }
  mgTorso(G, MGA.torso, ch, 20);
  // the stiff high collar, standing up behind the head to the ear, edged in gold
  { const n = { x: G.headX + 9 + G.lean * 0.2, y: G.headY + 15 }; prPart(); prPoly([rbOff(n, -8, 5), rbOff(n, -9, -6), rbOff(n, -6, -9), rbOff(n, -3, -4), rbOff(n, 2, 2), rbOff(n, 5, 4), rbOff(n, -2, 6)], R.robe, 0.7);
    prLine(rbOff(n, -9, -6), rbOff(n, -6, -9), R.gold.l); prLine(rbOff(n, -6, -9), rbOff(n, -3, -4), R.gold.m); }
  rbHead(G, MGA.head, ch, p.tip, -4, 0);
  if (!act) { mgMaul({ x: 18, y: -6 }, -104, 50, R, { hw: 7, hl: 5 }); mgBook(rbOff(G.handL, 0, -2), R); }
  // a short mantle over both shoulders, falling to the elbows: the width of him
  { const s = G.sR, t = G.sL; prPart(); prPoly([rbOff(t, 4, -1), rbOff(t, 6, 6), rbOff(t, 2, 9), rbOff(s, -2, 10), rbOff(s, -7, 7), rbOff(s, -6, -1), rbOff(s, -2, -3), rbOff(t, 1, -3)], R.robe2, 0.7);
    for (const dx of [-4, -1, 2, 5]) rbFold(rbOff(s, dx, -1), rbOff(s, dx * 1.3, 9), R.robe2.d); prLine(rbOff(s, -7, 7), rbOff(s, -2, 10), R.gold.m, true); }
  mgArm(G.sR, G.elR, G.hand, R.robe, R.skin, 2.8, 3.6);
  if (act) { for (let i = 0; i < 9; i++) mgChip({ x: -24 + hash2(i, 1, 1) * 14, y: -90 + hash2(i, 1, 2) * 12 }, R); mgDust([[-36, -4, 5], [-29, -3, 4], [22, -3, 5], [29, -5, 4]], R, 3); }
});

// ---------------------------------------------------------------- B · the Bailiff
const MGB = { hip: 21, sh: 16, thigh: 10, shin: 11, headUp: 33, ramps: MG_R,
  pal: Object.assign({}, MG_PAL, { c: '#09070a', C: '#171217', d: '#2a2128', D: '#45383f', E: '#5c4c54', h: '#120c0a', H: '#2a1c16', J: '#44302a' }) };
MGB.head = rbPad([
  '..........hhhhh.........',
  '........hHJHHJHHh.......',
  '.......hHJHHJJHHJh......',
  '......hHJHhJHHJHHh......',
  '......hHHhsSSSSSSS......',
  '......hJHhSllllSlll.....',
  '......hHhsSeiSSSeiS.....',
  '......hHhsSSSSSSSSS.....',
  '.......hhasSSSSSTaSS....',
  '.......hJHHSSSSSSaS.....',
  '.......hHJJHHmmmHJ......',
  '.......hJHJJHHHHJH......',
  '........hHJJJJJJh.......',
  '.........hhHHJJh........',
  '...........hhh..........'], 24);
MGB.torso = rbPad([
  '......kILLIk..........',
  '....kILddddDLk........',
  '..kILIdDDDDDDLIk......',
  '.kIdLIdDDEDDDIkdc.....',
  '.cIdLIdDDEDDDDIdDc....',
  '.cCdIkdDDEDDDDkdDc....',
  '.cCdDcdDDEDDDDcdDc....',
  '.cCdDcddDEDDDdcdDc....',
  '.cCdDcdddDDDDdcdDc....',
  '..cCdcddkIIkddcDc.....',
  '..cCdcdkILLIkdcDc.....',
  '..cCdcddkIIkddcDc.....',
  '..bBbbBBGBGBbbBb......',
  '..cCdcdddDDDDdcDc.....',
  '..cCdcdddDDDDdcDc.....',
  '.cCddcddddDDDdcDDc....',
  '.cCddc.dddDDDdc.Dc....'], 22);
rbLook('mgB', 'The Bailiff', MGB, {
  // square on, both hands folded over the end of the maul's handle, its head on the floor between his feet
  idle: { ff: 7, fb: -6, lean: 1, tip: 0, rEx: 5, rEy: -27, rHx: 9, rHy: -35, lEx: 10, lEy: -27, lHx: 11, lHy: -34 },
  // Order coming down: a long step, the head driven into the floor in front of him, the floor split
  act: { ff: 14, fb: -10, drop: 5, lean: 6, tip: 16, rEx: 12, rEy: -27, rHx: 18, rHy: -20, lEx: 15, lEy: -28, lHx: 21, lHy: -23 },
}, { tall: 62, rim: '#f0dcc4', hitY: 32 }, (p, R, G, ch) => {
  const act = p.drop > 3;
  G.sR = rbOff(G.sR, -3, 0); G.sL = rbOff(G.sL, 3, 0);
  // the pack frame on his back: two uprights, cross bars, two tablets lashed on, a third slung on a chain below
  { const b = { x: -10 + G.lean * 0.6, y: G.hipY - 4 }, t = { x: -12 + G.lean, y: G.hipY - 36 };
    mgTablet(rbOff(t, -4, 13), 11, 17, -6, R, act, 11, true); mgTablet(rbOff(t, 1, 12), 11, 18, 4, R, act, 13);
    for (const dx of [-4, 3]) { prPart(); prCap(rbOff(b, dx, 0), rbOff(t, dx, 0), 1, 1, R.wood); }
    for (const k of [0.15, 0.6]) { prPart(); prCap(rbOff(rbMix(t, b, k), -5, 0), rbOff(rbMix(t, b, k), 4, 0), 0.9, 0.9, R.wood); }
    prPart(); prNoRim(); prCap(rbOff(t, -4, 8), rbOff(t, 4, 9), 0.6, 0.6, R.leather);
    const T = mgTablet(rbOff(b, -6, 8), 10, 14, act ? -24 : -10, R, act, 17, true); mgChain(rbOff(b, -4, 0), T.top, R); }
  if (!act) mgMaul({ x: 12, y: -6 }, -92, 46, R, { hw: 8, hl: 5.5 });
  else mgMaul({ x: 31, y: -5 }, -140, 46, R, { hw: 8, hl: 5.5 });
  mgArm(G.sL, G.elL, G.handL, R.robeF, R.leather, 2.6, 2.8); { const a = rbMix(G.elL, G.handL, 0.3), b = rbMix(G.elL, G.handL, 0.85); prPart(); prCap(a, b, 2, 2.2, R.iron); }
  mgSkirt(G, R.robeF, -7, 7, G.back.F.x - 5, G.front.F.x + 4, act ? 0.5 : 0, 6);
  for (const L of [G.back, G.front]) { castLeg(L, R.robeF, R.iron, { r: 2.6, boot: 0.3 }); prPart(); prCap(rbOff(L.K, -2, 0), rbOff(L.K, 2.4, -0.4), 1.4, 1.4, R.iron); }
  mgSkirt(G, R.robe2, -10, 2, G.back.F.x - 8, (G.back.F.x + G.front.F.x) / 2 - 1, act ? 0.9 : 0, 8);
  mgTorso(G, MGB.torso, ch, 22);
  // the ring of keys at his belt
  { const c = { x: 6 + G.lean * 0.1, y: G.hipY + 3 }; prPart(); prNoRim(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; prDot(rbOff(c, Math.cos(a) * 2.2, Math.sin(a) * 2.2), R.iron.l); }
    for (const [dx, l] of [[-1, 4], [0.5, 5], [2, 3.4]]) { prPart(); prNoRim(); prCap(rbOff(c, dx, 2), rbOff(c, dx * 1.4, 2 + l), 0.5, 0.5, R.gold); prDot(rbOff(c, dx * 1.4 + 0.6, 2 + l), R.gold.l); } }
  rbHead(G, MGB.head, ch, p.tip, -4, 0);
  mgArm(G.sR, G.elR, G.hand, R.robe2, R.leather, 2.8, 3); { const a = rbMix(G.elR, G.hand, 0.3), b = rbMix(G.elR, G.hand, 0.85); prPart(); prCap(a, b, 2.2, 2.4, R.iron); prLine(a, b, R.iron.h, true); }
  // a heavy iron pauldron on the near shoulder, its edge worn bright
  prPart(); prPoly([rbOff(G.sR, -5, 1), rbOff(G.sR, -3, -3), rbOff(G.sR, 2, -3.4), rbOff(G.sR, 5, 0), rbOff(G.sR, 3, 3), rbOff(G.sR, -3, 3.4)], R.iron, 0.8); rbFold(rbOff(G.sR, -3, -3), rbOff(G.sR, 2, -3.4), R.iron.h);
  if (act) {
    mgCrack({ x: 31, y: 0 }, R, 4);
    for (let i = 0; i < 16; i++) { const a = (-160 + 140 * hash2(i, 2, 1)) * D2R, r = 6 + 16 * hash2(i, 2, 2); mgChip({ x: 31 + Math.cos(a) * r, y: -3 + Math.sin(a) * r * 0.8 }, R, i % 2 ? 1 : -1); }
    mgDust([[22, -3, 5], [27, -6, 6], [36, -5, 6], [42, -3, 4.6], [30, -10, 4], [17, -2, 3.6], [46, -1, 3.4]], R, 5);
  }
});

// ---------------------------------------------------------------- C · the Hooded Bench
const MGC = { hip: 22, sh: 15, thigh: 10, shin: 12, headUp: 35, ramps: MG_R,
  pal: Object.assign({}, MG_PAL, { 1: '#050407', 2: '#0f0d14', 3: '#1c1825', 4: '#312a3d', c: '#050407', C: '#0f0d14', d: '#1c1825', D: '#312a3d', E: '#463c56' }) };
MGC.head = rbPad([
  '.1111...................',
  '..12211.................',
  '...1233111111...........',
  '....12333344411.........',
  '....122233333441........',
  '...1222223333341........',
  '...12222222333331.......',
  '...1222221111133........',
  '..12222211111111........',
  '..1222221aaaaaa1........',
  '..122221asSSSS1.........',
  '..12221.qaiqqai.........',
  '..12221.qaSSSSS.........',
  '..1222.WKKKKKKW.........',
  '..122.WKKWKKKWKW........',
  '..12..wKKWKKKKWw........',
  '...1..wwKKWKKWww........',
  '......wwKKKKKWw.........',
  '.......wwKWKKw..........',
  '........wwKKw...........',
  '.........wKw............',
  '..........w.............'], 24);
MGC.torso = rbPad([
  '....cCddWKKWdc......',
  '...cCddDwKWwDdc.....',
  '..cCdDDDwKKwDDdc....',
  '..cCdDDEDwWDDEDdc...',
  '.cCdDDDEDDwDDEDdc...',
  '.cCdDDEDDDDDDEDDdc..',
  '.cCdDDEDDDDDDEDDdc..',
  '.cCdDDEDDDDDEDDDdc..',
  '.cCdDEDDDDDDEDDDdc..',
  '..cCdDEDDDDDEDDdc...',
  '..cCdDEDDDDDEDDdc...',
  '..cCdDGYGGGGYGDdc...',
  '..cCdDEDDDDDEDDdc...',
  '..cCdDEDDDDEDDDdc...',
  '.cCdDDEDDDDEDDDDdc..',
  '.cCdDDEDDDDEDDDDdc..',
  '.cCdDEDDDDDEDDDDdc..'], 20);
// the maul whose head hangs from the handle's end on a short chain
function mgChainMaul(H, ang, L, head, R) {
  const at = castAt(H, ang), end = at(L);
  const f = head.from ?? -6; prPart(); prCap(at(f), end, 1.1, 1.1, R.wood); prLine(at(f + 1), at(L - 1), R.wood.l, true); prPart(); prCap(rbOff(end, 0, 0), at(L + 1.6), 1.5, 1.5, R.iron);
  mgChain(at(L + 1.6), head.p, R, head.sag || 0);
  mgMaul(head.c, head.ang, 3, R, { hw: 6.5, hl: 4.6 });
}
rbLook('mgC', 'The Hooded Bench', MGC, {
  // still as a stone, the long handle stood upright in his far hand like a staff, the head hung from its top; one finger raised: wait
  idle: { ff: 6, fb: -5, lean: 0, tip: 0, rEx: 5, rEy: -32, rHx: 9, rHy: -42, lEx: 10, lEy: -34, lHx: 13, lHy: -40 },
  // the head swung up and round over him on its chain, ready to come down
  act: { ff: 12, fb: -9, drop: 3, lean: -2, tip: -8, rEx: 2, rEy: -50, rHx: 5, rHy: -58, lEx: 6, lEy: -49, lHx: 9, lHy: -55 },
}, { tall: 66, rim: '#e4dcd0', hitY: 34 }, (p, R, G, ch) => {
  const act = p.drop > 2;
  G.sR = rbOff(G.sR, -2, 0); G.sL = rbOff(G.sL, 2, 0);
  // two tablets hung from his belt behind him on long chains, nearly to the floor
  { const b = { x: -7, y: G.hipY + 2 }; const T1 = mgTablet({ x: -17, y: -12 }, 11, 16, act ? -22 : -6, R, act, 21, true), T2 = mgTablet({ x: -10, y: -10 }, 11, 15, act ? -14 : 6, R, act, 23);
    mgChain(b, T1.top, R, 1); mgChain(rbOff(b, 2, 0), T2.top, R, 1); }
  if (act) { // the swung head, high and back over him, its arc behind it
    mgChainMaul(G.hand, -70, 10, { p: { x: -6, y: -80 }, c: { x: -12, y: -80 }, ang: 15 }, R); }
  mgArm(G.sL, G.elL, G.handL, R.robeF, R.robeF, 3, 4);
  mgSkirt(G, R.robe, -9, 8, G.back.F.x - 8, G.front.F.x + 6, act ? 0.6 : 0, 10);
  for (const L of [G.back, G.front]) { prPart(); prCap(rbOff(L.F, -1, 0), rbOff(L.F, 2.6, 0.2), 1.3, 1.1, R.leather); }
  mgTorso(G, MGC.torso, ch, 20);
  if (!act) { const H = { x: 15, y: -1 }; mgChainMaul(H, -84, 62, { p: { x: 25, y: -37 }, c: { x: 25, y: -32 }, ang: -90, from: 0 }, R); }
  rbHead(G, MGC.head, ch, p.tip, -4, -1);
  mgArm(G.sR, G.elR, G.hand, R.robe, R.robe, 3.2, 4.2);
  if (!act) { const f = rbOff(G.hand, 0.6, -2); prPart(); prCap(rbOff(G.hand, 0, -0.6), rbOff(f, 0, -2.4), 0.7, 0.6, R.skin); }          // (the raised finger, the only skin he shows)
  // the hood's edge folded over the shoulders, a gold clasp at the throat
  prPart(); prEll(rbOff(G.sR, 0, 0), 4, 3, R.hood);
  { const c = { x: G.headX + 13 + G.lean * 0.3, y: G.headY + 21 }; prPart(); prEll(c, 1.4, 1.4, R.gold); }
  if (act) for (let i = 0; i < 6; i++) mgChip({ x: -14 + hash2(i, 9, 1) * 12, y: -92 + hash2(i, 9, 2) * 10 }, R);
});
