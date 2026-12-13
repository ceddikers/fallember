'use strict';
// THE SECRET BOSS's last form, round two (plan 51, step 0). The user picked A, the Traveller, but "the third form looks lame". Their
// answers: cool and stylish; the body half changed; the things you notice are the coat, the weapon and the world around them; the
// feeling of Malenia, Sephiroth, Seymour, Simon (Expedition 33) and Yozora (the feeling only, none of their designs).
// So: they stop slouching (a head taller than in form 1), the coat stays on and its inside is the shine, half the face and one
// arm have gone black, the bar has its true shape, and the road comes up round them. The old wrapping is still tied to the grip.
//  nbX · THE LONG BLADE: one hand in a pocket, the blade trailing behind, the coat one great wave.
//  nbY · THE SPLIT BLADE: held out level in one hand, open down its middle; the coat in long tails.
//  nbZ · THE SLAB: planted in the road, a hand resting on it; the coat spilling down and along the ground.
// Needs nobody-concept.js first.

// the inside of the coat. Thin film: the colour follows how the cloth is turned, so it runs along the folds, black in the valleys
const NB_HUE = [['#0c2c30', '#1c6c66', '#56d8b4'], ['#0c2440', '#22609c', '#68c0f4'], ['#16184a', '#3c3c9c', '#8488ec'], ['#2a1446', '#6a3290', '#c07ce0'], ['#3c1238', '#963a74', '#f694c4'], ['#201238', '#46307c', '#8c7ce0']].map(h => h.map(PK));
const NB_INK = PK('#080810'), NB_INK2 = PK('#12121e');
function nbSilk(A, B, o = {}) {
  const len = P => P.reduce((s, q, i) => i ? s + Math.hypot(q.x - P[i - 1].x, q.y - P[i - 1].y) : 0, 0), M = Math.ceil(Math.max(len(A), len(B)) * 2.2), n = o.n || 5, ph = o.ph || 0; prPart(); prNoRim();
  for (let j = 0; j <= M; j++) {
    const v = j / M, a = snPt(A, v), b = snPt(B, v), wd = Math.hypot(b.x - a.x, b.y - a.y), N = Math.ceil(wd * 2.2) + 1;
    for (let i = 0; i <= N; i++) {
      const u = i / N; let cut = 0;
      if (o.pts) { const k = u * o.pts + 0.2, f = Math.abs(k - Math.floor(k) - 0.5) * 2; cut = (o.deep || 0.2) * (0.5 + 0.5 * hash2(Math.floor(k), 5, o.pts)) * Math.pow(f, 0.8); if (v > 1 - cut) continue; }
      const x = Math.floor(lerp(a.x, b.x, u) - PR.ox), y = Math.floor(lerp(a.y, b.y, u) - PR.oy); if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) continue;
      const w = u * n + 0.45 * Math.sin(v * 3.4 + ph) + 0.15 * Math.sin(v * 8 + ph * 2), q = 0.5 + 0.5 * Math.sin(w * TAU), ck = (x + y) % 2 ? 0.07 : -0.07, e = Math.min(u, 1 - u) * wd;
      const l = q * (0.5 + 0.62 * Math.sin(Math.PI * Math.min(1, v * 1.1 + 0.08))) + ck, hu = v * 3.4 + u * 1.6 + q * 0.7 + ph + ck * 2, H = NB_HUE[((Math.floor(hu) % 6) + 6) % 6];
      PR.col[y * PR.SW + x] = e < 1 || v > 1 - cut - 1.6 / (M / 2.2) ? NB_INK2 : l > 0.94 ? H[2] : l > 0.66 ? H[1] : l > 0.4 ? H[0] : NB_INK; PR.id[y * PR.SW + x] = PR.cur;
    }
  }
}
// the true shape of the bar. W half its width, L its length. style 0 the long blade, 1 split down the middle, 2 the slab
function nbBlade(H, ang, L, W, R, o = {}) {
  const g = castAt(H, ang), s = o.up || 1, q = (k, w) => g(k, w * s), B = o.butt || 12, r0 = 7;
  // the cloth that used to hide it, still knotted on the grip
  for (const [d, l, b, w] of o.cloth || []) { const P = stBlow(g(-B + 3), d, l, b, 18); prPart(); prRibbon(P, 1.2, w, R.wrap, { phase: d }); }
  prPart(); prCap(q(-B, 0), q(r0, 0), 1.1, 1.3, R.metal); for (let k = -B + 1; k < r0 - 1; k += 2.6) prLine(q(k, -1.4), q(k + 1.6, 1.4), R.wrap.m, true);
  prPart(); prPoly([q(-B - 3, 0), q(-B, -1.8), q(-B + 1, 0), q(-B, 1.8)], R.metal, 0.3); prDot(q(-B - 2, 0), R.mask.h);
  const halves = o.style === 1 ? [[-1, -W, -W * 0.34], [1, W * 0.34, W]] : [[0, -W, W]];
  if (o.style === 1) { prPart(); prNoRim(); for (let k = r0; k < L * 0.86; k += 0.5) for (let w = -W * 0.5; w <= W * 0.5; w += 0.5) { const u = (k * 0.02 + 0.1 * Math.sin(k * 0.17)) % 1; prDot(q(k, w), Math.abs(w) < 0.6 && hash2(Math.floor(k / 3), 2, 5) < 0.8 ? PK('#f4fffb') : NB_HUE[Math.floor(u * 5.99)][2]); } }
  for (const [h, a, b] of halves) {
    prPart();
    if (h < 0) prPoly([q(r0 + 2, a * 0.6), q(r0 + 6, a * 1.15), q(L * 0.7, a), q(L, b * 1.2), q(L * 0.8, b), q(r0, b)], R.metal, 0.25);
    else if (h > 0) prPoly([q(r0, a), q(L * 0.8, a), q(L * 0.93, b * 0.5), q(L * 0.66, b), q(r0 + 10, b * 1.1), q(r0 + 4, b * 1.5), q(r0 + 1, b * 0.8)], R.metal, 0.25);
    else if (o.style === 2) prPoly([q(r0, -W * 0.5), q(r0 + 4, -W), q(L, -W * 0.94), q(L, W * 0.9), q(r0 + 13, W), q(r0 + 11, W * 0.6), q(r0 + 8, W * 0.62), q(r0 + 5, W * 1.15), q(r0, W * 0.6)], R.metal, 0.25);
    else prPoly([q(r0, -W * 0.7), q(r0 + 5, -W * 1.2), q(L * 0.6, -W), q(L - 4, -W * 0.9), q(L, W * 0.2), q(L * 0.86, W), q(r0 + 12, W * 0.86), q(r0 + 6, W * 1.5), q(r0 + 2, W * 0.7)], R.metal, 0.25);
    // the shine in it, long and slow, low on the flat; then one hard edge of light
    if (o.style !== 1) for (let k = r0 + 4; k < L - 5; k += 0.5) for (let w = -W * 0.55; w <= W * 0.5; w += 0.5) { const c = W * (0.22 * Math.sin(k * 0.09 + 1) + 0.05), d = Math.abs(w - c), t = W * 0.36 * (0.55 + 0.45 * Math.sin(k * 0.13)); if (d > t) continue; const z = q(k, w), i = Math.floor(z.y - PR.oy) * PR.SW + Math.floor(z.x - PR.ox); if (PR.id[i] === PR.cur) PR.col[i] = NB_HUE[Math.floor((k * 0.045 + w * 0.08 + 6) % 6)][d < t * 0.4 ? 2 : d < t * 0.75 ? 1 : 0]; }
  }
  const E = o.style === 1 ? [[r0 + 6, -W * 1.05, L * 0.7, -W * 0.9], [L * 0.7, -W * 0.9, L - 1, -W * 0.4]] : o.style === 2 ? [[r0 + 4, -W + 0.6, L, -W * 0.94 + 0.6]] : [[r0 + 5, -W * 1.1, L * 0.6, -W * 0.9], [L * 0.6, -W * 0.9, L - 4, -W * 0.8], [L - 4, -W * 0.8, L - 1, 0]];
  for (const [a, b, c, d] of E) prLine(q(a, b), q(c, d), R.mask.h, false);
  return q(L, 0);
}
// the road coming up: slabs of it in the air, a lit top and a dark broken side, dust falling off them
const NB_STONE = { d: PK('#1a1622'), m: PK('#352e42'), l: PK('#5c526a'), h: PK('#a498b0'), sep: PK('#1a1622') };
function nbRock(x, y, w, seed, tilt = 0) {
  const q = castAt({ x, y }, tilt), n = 5, T = [], U = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; T.push(q(u * w, -w * 0.12 * (1 - u * u) + (hash2(i, seed, 1) - 0.5) * 0.8)); U.unshift(q(u * w * 0.94, w * (0.2 + 0.62 * (1 - u * u) * (0.55 + 0.6 * hash2(i, seed, 2))))); }
  prPart(); prPoly([...T, ...U], NB_STONE, 0.5); for (let i = 0; i < n; i++) { prLine(T[i], T[i + 1], NB_STONE.h, true); prLine(rbOff(T[i], 0, 1), rbOff(T[i + 1], 0, 1), NB_STONE.l, true); }
  if (w > 4) prLine(T[2], rbOff(U[2], 0, -1), NB_STONE.d, true);
  for (let i = 0; i < w * 0.8; i++) rbSpeck({ x: x + (hash2(i, seed, 5) * 2 - 1) * w * 0.7, y: Math.min(-2, y + w * 0.7 + hash2(i, seed, 6) * w * 1.6) }, hash2(i, seed, 7) < 0.4 ? NB_STONE.h : NB_STONE.l, 0);
}
// the ground broken under them: flat cracks running out, the shine down in the widest
function nbCracks(x, n, r, seed) {
  for (let i = 0; i < n; i++) { const a0 = i / n * TAU + hash2(i, seed, 1) * 0.6; let a = a0, p = { x, y: -1 }; const L = r * (0.6 + 0.5 * hash2(i, seed, 2)), m = 6; prPart(); prNoRim();
    for (let j = 0; j < m; j++) { a = a0 + (hash2(i, j, seed + 3) - 0.5) * 1.1; const z = { x: p.x + Math.cos(a) * L / m, y: p.y + Math.sin(a) * L / m * 0.24 }; for (let k = 0; k <= 1; k += 0.08) { const t = rbMix(p, z, k); if (j < 4) rbSpeck(t, j < 2 ? NB_HUE[(i + j) % 6][2] : NB_HUE[(i + j) % 6][1], 0); rbSpeck(rbOff(t, 0, 1), NB_INK, 0); if (j < 2) rbSpeck(rbOff(t, 1, 1), NB_INK, 0); } p = z; } }
}

const NBW = { hip: 27, sh: 14, sw: 5.4, thigh: 12.6, shin: 12.6, arm: 9, headUp: 30.6, ramps: NB_RAW, pal: nbPal(NB_RAW.hairA, { m: '#0b0c14', n: '#2a2e4a', X: '#8cfad4', q: '#b060c8' }) };
NBW.head = rbPad([
  '..1.2..1.32.1...', '.1213.1232.31...', '1.23231343432.1.', '12323423444332..', '.1234434544343..', '123443454S4443..', '.23444m4SSS443..', '123433mqSSSS43..',
  '.2342mmmqSSSS3..', '123mXXmmqeeeS...', '.22mmGXmSiGsS...', '..2mmmmqSTSS....', '...mmmmmqSSS....', '....mmmqSSS.....', '.....mmmSa......', '......mma.......']);
NBW.torso = rbPad([
  '....cDkKKkDc....', '..cCdDKkKkDDdc..', '.cCddDkKKkkDddc.', '.cCddDKkKKkDddc.', '.cCddDkKkKkDdc..', '..cCdDkKKkkDdc..', '..cCdDKkKKkDdc..', '..cCdDkKkKkDc...', '...cCdDkKKkDc...', '...cCdDKkKkDc...', '...cCdDkKKkDc...',
  '...bBBBBBBgBb...', '...cBbBBbBBBb...', '...cCdDkKKkDdc..', '..cCddDkKKkDdc..', '..cCddDkKkkDdc..']);
castRamps(NBW);
// the changed arm: black from the shoulder, the shine over it, long fingers
function nbArmX(s, e, h, R, ph) { prPart(); prCap(s, e, 2.4, 2, R.metal); nbOil(0.8, ph); prPart(); prCap(e, h, 2, 1.4, R.metal); nbOil(1, ph + 0.3); prLine(rbOff(s, -1, -1), rbOff(e, -1, -1), R.metal.h, true); }
const nbCoatArm = (s, e, h, W, R) => { nbSleeve(s, e, h, W, 2.5); const a = rbMix(e, h, 0.72), b = rbMix(e, h, 0.9); prPart(); prCap(a, b, 2.5, 2.6, W); prLine(rbOff(b, -2, 0), rbOff(b, 2, 0), R.coat.h, true); };
const nbBoots = (G, R) => { for (const [A, W, far] of [[G.back, R.legF, 1], [G.front, R.leg, 0]]) nbLeg(A, W, R.boot, { r: 2.1, br: 2, top: 0.2, toe: 4.4, cuff: 1, dull: far }); };
// the hair: to the waist now, all of it thrown one way, two locks ending in the shine
function nbMane(o, R, dir, len, bend) {
  for (const [a, b, dd, k, w] of [[5, 2, 16, 0.8, 2.6], [2.4, 5, 6, 1, 2.8], [2, 9, -8, 0.96, 2.6], [2.6, 12, -20, 0.8, 2.2], [3, 7, 0, 1.12, 2.2], [8, 1.6, 24, 0.62, 2]]) stLock(stBlow(o(a, b), dir + dd, len * k, bend, 16), w, R.hairA);
}
function nbHeadX(G, R, ch, p, o) {
  // the collar stands open behind the jaw
  prPart(); prPoly([o(1, 11), o(4.4, 14), o(5, 18.4), o(1.4, 18.4), o(-1.6, 15)], R.coat, 0.5); prLine(o(1, 11), o(4.4, 14), R.coat.h, true); prPart(); prPoly([o(14.6, 12.6), o(11.4, 15), o(10.6, 18.4), o(14, 18)], R.coat, 0.5); prLine(o(14.6, 12.6), o(11.4, 15), R.coat.h, true);
  rbHead(G, NBW.head, ch, p.tip); stLock([o(8, 2), o(5, 4), o(4.4, 8), o(3.4, 13), o(1, 17)], 1, R.hairA); stLock([o(9, 2), o(12, 4.4), o(13.4, 8), o(13, 12)], 0.9, R.hairA);
}
function nbFull(k, name, pose, draw) {
  owLook(k, name, NBW, { idle: pose, act: pose }, { tall: 60, hitY: 28, hitX: 6, front: 6, face: { x: 1, y: -46 } }, (p, R, G, ch) => { if (pose.elR) G.elR = rbOff(G.sR, ...pose.elR); if (pose.elL) G.elL = rbOff(G.sL, ...pose.elL); draw(p, R, G, ch, stF(0, G.hipY), (a, b) => rbOnHead(G, p.tip, a, b)); });
}

nbFull('nbX', 'The Long Blade', { ff: 9, fb: -8, lean: 0, tip: 4, rHx: -13, rHy: -27, elR: [-7, 6], lHx: 6, lHy: -26, elL: [4.6, 7.4], wa: 163 }, (p, R, G, ch, f, o) => {
  nbCracks(0, 9, 44, 3); nbRock(34, -34, 6, 2, -14); nbRock(-58, -12, 5, 4, 12); nbRock(24, -70, 4, 6, 20); nbRock(-30, -98, 5, 8, -10); nbRock(46, -58, 2.6, 9, 0); nbRock(-84, -50, 4, 11, 16);
  // one great wave, from the shoulders up and away, its inside toward us
  nbSilk(f([[-4, -13], [-22, -26], [-46, -40], [-70, -38], [-92, -56]]), f([[1, 2], [-12, 14], [-34, 16], [-58, 4], [-86, -8]]), { n: 5, ph: 0.6, pts: 4, deep: 0.16 });
  stCloth(f([[-5, -13], [-23, -28], [-47, -43], [-71, -41], [-93, -59]]), f([[-3, -8], [-21, -21], [-45, -35], [-69, -34], [-91, -54]]), R.coat, [[0.3, 0.3, 0, 1, 3, 0.8], [0.7, 0.7, 0, 1, 0, 1]]);          // (its outside, turned over along the top)
  nbMane(o, R, 194, 34, 22);
  nbCoatArm(G.sL, G.elL, G.handL, R.coatF, R); nbBoots(G, R);
  stCloth(f([[2, -2], [5, 7], [7, 15]]), f([[6, -2], [10, 7], [13, 13]]), R.coatF, [[0.7, 0.7, 0, 1, 3, 0.8]], { pts: 1, deep: 0.2 });
  stCloth(f([[-6, -3], [-10, 8], [-18, 19]]), f([[-1, -2], [-3, 9], [-8, 20]]), R.coat, [[0.85, 0.85, 0, 0.95, 3, 0.9], [0.4, 0.4, 0.2, 1, 2, 1.4]], { pts: 2, deep: 0.2 });
  owTorso(NBW, G, NBW.torso, ch, 16);
  nbBlade(G.hand, p.wa, 78, 4.2, R, { up: -1, butt: 11, cloth: [[100, 19, 24, 1.6], [84, 14, 30, 1.3]] });
  nbArmX(G.sR, G.elR, G.hand, R, 0.2); prPart(); prEll(G.hand, 2, 1.9, R.metal); prDot(G.hand, R.metal.h);
  nbHeadX(G, R, ch, p, o);
});

nbFull('nbY', 'The Split Blade', { ff: 10, fb: -9, lean: 0, tip: 0, rHx: -11, rHy: -24, elR: [-5.6, 7.4], lHx: 16, lHy: -42, elL: [6, 5], wa: 8 }, (p, R, G, ch, f, o) => {
  nbCracks(0, 9, 44, 5); nbRock(30, -74, 6, 3, 10); nbRock(62, -60, 3.4, 5, -18); nbRock(-40, -10, 5, 7, 14); nbRock(44, -14, 4, 12, -8); nbRock(-76, -84, 5, 13, 12); nbRock(-18, -98, 3, 15, 0);
  // the coat has come apart into long tails, each turned a different way
  for (const [a, d, l, b, w, ph] of [[[-4, -12], 214, 92, 20, 8, 0.2], [[-5, -8], 196, 96, 10, 9, 1.4], [[-5, -2], 178, 88, 6, 8.5, 2.7], [[-4, 1], 156, 70, 18, 8, 3.8], [[-2, 2], 128, 44, 40, 7, 5]]) { const P = stBlow(f([a])[0], d, l, b, 22), S = P.map((q, i) => { const z = P[Math.min(P.length - 1, i + 1)], y0 = P[Math.max(0, i - 1)], t = Math.atan2(z.y - y0.y, z.x - y0.x), h = w * Math.sin(Math.PI * (0.12 + 0.84 * Math.pow(i / (P.length - 1), 0.8))); return [{ x: q.x - Math.sin(t) * h, y: Math.min(-1, q.y + Math.cos(t) * h) }, { x: q.x + Math.sin(t) * h, y: Math.min(-1, q.y - Math.cos(t) * h) }]; }); nbSilk(S.map(q => q[1]), S.map(q => q[0]), { n: 1.6, ph }); }
  nbMane(o, R, 198, 36, 18); nbBoots(G, R);
  stCloth(f([[2, -2], [5, 7], [8, 14]]), f([[6, -2], [10, 7], [14, 12]]), R.coatF, [[0.7, 0.7, 0, 1, 3, 0.8]], { pts: 1, deep: 0.2 });
  stCloth(f([[-6, -3], [-11, 8], [-20, 18]]), f([[-1, -2], [-3, 9], [-8, 20]]), R.coat, [[0.85, 0.85, 0, 0.95, 3, 0.9], [0.4, 0.4, 0.2, 1, 2, 1.4]], { pts: 2, deep: 0.2 });
  owTorso(NBW, G, NBW.torso, ch, 16); nbCoatArm(G.sR, G.elR, G.hand, R.coat, R); nbHand(G.hand, 100, R.skin, [-22, 0, 20]);
  nbArmX(G.sL, G.elL, G.handL, R, 0.5); nbBlade(G.handL, p.wa, 84, 6, R, { style: 1, W2: 1, butt: 11, cloth: [[84, 15, 14, 1.5], [98, 20, 22, 1.4]] }); prPart(); prEll(G.handL, 2, 1.9, R.metal); prDot(G.handL, R.metal.h);
  nbHeadX(G, R, ch, p, o);
});

nbFull('nbZ', 'The Slab', { ff: 7, fb: -7, lean: -1, tip: 4, rHx: -5, rHy: -27, elR: [-5.4, 8], lHx: 15, lHy: -52, elL: [8, 0], wa: 88 }, (p, R, G, ch, f, o) => {
  nbCracks(17, 10, 40, 7); nbRock(40, -40, 5, 2, -14); nbRock(-34, -86, 6, 4, 12); nbRock(38, -82, 4, 6, 14); nbRock(-66, -58, 5, 8, -10); nbRock(-92, -26, 4, 9, 8); nbRock(54, -16, 3, 11, 0);
  // the coat falls from the shoulders and runs out along the ground behind them
  nbSilk(f([[-5, -13], [-20, -6], [-32, 8], [-56, 14], [-96, 10]]), f([[2, -2], [0, 12], [-8, 23], [-40, 26], [-88, 25]]), { n: 5, ph: 2.2, pts: 5, deep: 0.14 });
  stCloth(f([[-6, -14], [-21, -8], [-33, 6], [-57, 12], [-97, 8]]), f([[-4, -9], [-18, -3], [-30, 11], [-55, 17], [-94, 13]]), R.coat, [[0.3, 0.3, 0, 1, 3, 0.8], [0.7, 0.7, 0, 1, 0, 1]]);
  nbMane(o, R, 176, 32, 6); nbBoots(G, R);
  stCloth(f([[2, -2], [4, 8], [5, 19]]), f([[6, -2], [8.4, 8], [11, 18]]), R.coatF, [[0.7, 0.7, 0, 1, 3, 0.8]], { pts: 1, deep: 0.2 });
  stCloth(f([[-6, -3], [-9, 8], [-14, 22]]), f([[-1, -2], [-2, 9], [-4, 23]]), R.coat, [[0.85, 0.85, 0, 0.95, 3, 0.9], [0.4, 0.4, 0.2, 1, 2, 1.4]], { pts: 2, deep: 0.18 });
  owTorso(NBW, G, NBW.torso, ch, 16); nbCoatArm(G.sR, G.elR, G.hand, R.coat, R); prPart(); prNoRim(); prLine(rbOff(G.hand, -2, 1), rbOff(G.hand, 2, 2), R.coat.h);
  nbBlade({ x: G.handL.x + 2, y: G.handL.y - 2 }, p.wa, 53, 8.4, R, { style: 2, butt: 15, cloth: [[206, 24, -20, 1.8], [188, 17, -10, 1.4]] });
  nbArmX(G.sL, G.elL, G.handL, R, 0.5); prPart(); prEll(rbOff(G.handL, 2, -1), 2.1, 1.9, R.metal); prDot(rbOff(G.handL, 1, -2), R.metal.h);
  nbHeadX(G, R, ch, p, o);
});
