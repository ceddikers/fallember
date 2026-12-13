'use strict';
// THE SECRET BOSS (plan 51, step 0): three looks for the user to pick from before any animating. "Nobody" is a stand-in name.
// Each is drawn three times: k at rest (form 1, hands in pockets), ks a kick with the hands still in them, kf form 4, everything.
//  nbA · THE TRAVELLER: long coat, collar up over the mouth, hair over one eye, something long wrapped in cloth on the back.
//  nbB · THE MASK: a hood and a smooth white mask with no holes for eyes; the bar lies flat across the small of the back.
//  nbC · THE GLOVES: a sharp black suit, long hair tied back, white gloves; the bar is a walking cane.
// All three: party height, near-black, few hard lights. The only colour is the shine, oil on water: green, pink and blue sliding
// over black. At rest none of it shows.
// Needs roadboss-kit.js, onewing-concept.js (owRig, owLook), saint-concept.js (snPt), saint-concept2.js (stCloth, stLock, stBlow) first.

const NB_RAW = {
  coat: ['#08080d', '#15151f', '#272836', '#5c6078'], coatF: ['#050509', '#0d0d14', '#191a25', '#343747'],
  lin: ['#14141c', '#2a2a38', '#44465a', '#7c8098'],
  leg: ['#07070b', '#12121a', '#212230', '#474a60'], legF: ['#040408', '#0c0c13', '#171822', '#2e3040'],
  boot: ['#08070a', '#191519', '#302a30', '#7a6e72'], wrap: ['#3a342f', '#746a5e', '#a89c8a', '#dcd2bf'],
  skin: ['#5a3a38', '#a8786a', '#dcae94', '#f8dcc4'], brown: ['#2c1614', '#5c3428', '#8c5840', '#c08a66'], pale: ['#544658', '#a08a98', '#dcc8cc', '#f8ecea'],
  shirt: ['#4c4a60', '#9492a6', '#d2d0dc', '#fbfafc'], mask: ['#55536a', '#9a98ac', '#d8d6e2', '#fcfbff'],
  metal: ['#040407', '#0d0e15', '#1c1e2b', '#6a7090'],
  hairA: ['#0a0a10', '#1a1b27', '#31344a', '#8088a8'], hairB: ['#0a1014', '#182630', '#2e4856', '#8cb4bc'], hairC: ['#0c080e', '#1e1520', '#382a3a', '#86708a'],
};
const NB_PAL = {
  a: '#5a3a38', s: '#a8786a', S: '#dcae94', T: '#f8dcc4', e: '#0a080e', i: '#58e8b4', G: '#f0fff8',
  c: '#08080d', C: '#15151f', d: '#272836', D: '#5c6078', k: '#0c0c13', K: '#1c1d29', w: '#746a5e', W: '#c8bda8', b: '#100c0e', B: '#3a3034', g: '#a8acc0',
  6: '#55536a', 7: '#9a98ac', 8: '#d8d6e2', 9: '#fcfbff', X: '#58e8b4', Y: '#f07cc0', v: '#9492a6', V: '#fbfafc',
};
const nbPal = (R, more) => Object.assign({}, NB_PAL, { 1: R[0], 2: R[1], 3: R[2], 4: mixHexNb(R[2], R[3], 0.4), 5: R[3] }, more);
function mixHexNb(a, b, k) { const p = hexRGB(a), q = hexRGB(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], k)).toString(16).padStart(2, '0')).join(''); }

// ---------------------------------------------------------------- the shine
// oil on water: bands that follow a slow warped field, each a thin run green, blue, pink, with black between
const NB_OIL = ['#0e2a2c', '#17625a', '#3cc8a0', '#9cfad8', '#4ca0e8', '#4a50c0', '#9a50b8', '#f088c0', '#5c2450', '#1c1226'].map(PK);
function nbOilAt(x, y, amt = 1, ph = 0) {
  const f = x * 0.055 + y * 0.085 + 0.5 * Math.sin(y * 0.16 + ph) + 0.35 * Math.sin(x * 0.11 - y * 0.05 + ph * 1.7) + ph, u = f - Math.floor(f), w = 0.62 * amt;
  return u < w ? NB_OIL[Math.min(9, Math.floor(u / w * 10))] : 0;
}
// the part just drawn takes the shine (its lit side first); amt 0..1 how much of it
function nbOil(amt = 1, ph = 0) {
  for (let y = 0; y < PR.h; y++) for (let x = 0, i = y * PR.SW; x < PR.w; x++, i++) if (PR.id[i] === PR.cur && PR.col[i]) { const c = nbOilAt(x + PR.ox, y + PR.oy, amt, ph); if (c) PR.col[i] = c; }
}
// a film of it coming off them: a black ribbon along P, its upper edge running slowly through the colours, its lower edge dim
function nbFilm(P, w, ph = 0) {
  const n = 90, K = PK('#0a0a12'), D = PK('#221a3a'), at = t => snPt(P, t);
  for (let i = 0; i < n; i++) {
    const t = i / n, q = at(t), z = at(Math.min(1, t + 0.02)), d = Math.atan2(z.y - q.y, z.x - q.x), h = w * Math.sin(Math.PI * Math.pow(t, 0.55)) * (1 - t * 0.3) + 0.2, N = { x: -Math.sin(d), y: Math.cos(d) }, s = N.y > 0 ? -1 : 1;
    for (let k = h; k >= -h; k -= 0.4) rbSpeck({ x: q.x + N.x * k * s, y: q.y + N.y * k * s }, k < h - 1 && k > -h + 0.8 ? K : k <= -h + 0.8 ? D : NB_OIL[1 + Math.floor(((t * 0.95 + ph) % 1) * 8)], 0);
  }
}
// the black bar, from a along ang; shine: how much
function nbBar(a, ang, L, r, R, shine, ph = 0) {
  const q = castAt(a, ang); prPart(); prPoly([q(0, -r), q(L - 2, -r), q(L, -r * 0.3), q(L, r * 0.6), q(L - 1.6, r), q(0, r), q(-1.4, r * 0.3), q(-1.4, -r * 0.5)], R.metal, 0.3);
  if (shine) for (let k = 0; k < L; k += 0.5) for (let w = -r; w <= r; w += 0.5) {          // (it slides along the metal: long colours, not stripes)
    const f = k * 0.028 + w * 0.11 + 0.12 * Math.sin(k * 0.21 + ph) + ph, u = f - Math.floor(f); if (u > 0.7) continue;
    const z = q(k, w), i = Math.floor(z.y - PR.oy) * PR.SW + Math.floor(z.x - PR.ox); if (PR.id[i] === PR.cur) PR.col[i] = NB_OIL[Math.floor(u / 0.7 * 10)];
  }
  prLine(q(1, -r + 0.4), q(L - 2, -r + 0.4), R.metal.h, true);
}

// ---------------------------------------------------------------- bodies
// a leg: long and narrow, the boot's toe square to the shin, so a raised leg shows its sole
function nbLeg(L, W, B, o = {}) {
  const r = o.r || 2, m = rbMix(L.K, L.F, o.top === undefined ? 0.3 : o.top), d = Math.atan2(L.F.y - L.K.y, L.F.x - L.K.x), u = { x: Math.cos(d), y: Math.sin(d) }, t = { x: Math.cos(d - Math.PI / 2 + (o.pt || 0)), y: Math.sin(d - Math.PI / 2 + (o.pt || 0)) };
  prPart(); prCap(L.H, L.K, r + 0.3, r - 0.1, W); prPart(); prCap(L.K, rbMix(L.K, L.F, 0.8), r - 0.1, r - 0.5, W); prLine(rbOff(L.K, 0.6, 1), rbMix(L.K, L.F, 0.6), W.h, true);
  const h = rbOff(L.F, u.x * 0.8, u.y * 0.8);
  prPart(); prCap(m, h, o.br || 1.9, o.br || 1.7, B);
  prPart(); prCap(h, rbOff(h, t.x * (o.toe || 3.4), t.y * (o.toe || 3.4)), o.br ? 1.7 : 1.4, 1.1, B);
  if (o.kick) { prPart(); prCap(rbOff(h, u.x * 0.9 - t.x * 1.8, u.y * 0.9 - t.y * 1.8), rbOff(h, u.x * 0.6 + t.x * 5, u.y * 0.6 + t.y * 5), 1.5, 1.2, B); }
  const s0 = rbOff(h, u.x * 1.2 - t.x * 1.4, u.y * 1.2 - t.y * 1.4), s1 = rbOff(h, u.x * 1.2 + t.x * ((o.toe || 3.4) + 0.4), u.y * 1.2 + t.y * ((o.toe || 3.4) + 0.4)); prLine(s0, s1, o.kick ? B.h : B.d, true);
  if (o.cuff) { prPart(); prNoRim(); prCap(rbOff(m, -t.x * 1.6, -t.y * 1.6), rbOff(m, t.x * 1.8, t.y * 1.8), 0.6, 0.6, B); prDot(rbOff(m, t.x * 1.6, t.y * 1.6), B.h); }
  if (!o.dull) prDot(rbOff(h, t.x * 2 - u.x, t.y * 2 - u.y), B.h);
}
const nbSleeve = (s, e, h, W, r = 2) => { prPart(); prCap(s, e, r, r - 0.2, W); prPart(); prCap(e, h, r - 0.2, r - 0.5, W); prLine(rbOff(s, -r * 0.5, 0), rbOff(e, -r * 0.5, -0.5), W.h, true); };
// an open hand, its fingers out along ang; W its ramp
function nbHand(h, ang, W, fs = [-26, 0, 24]) { prPart(); prEll(h, 1.5, 1.4, W); for (const f of fs) { const q = castAt(h, ang + f); prPart(); prNoRim(); prLine(q(1), q(3.6), W.l); prDot(q(3.6), W.h); } }
// a bare arm that goes black from below the elbow, the shine sliding over it
function nbDip(s, e, h, W, R, ang, fs, ph) { nbSleeve(s, e, h, W, 1.9); prPart(); prCap(rbMix(e, h, 0.25), h, 1.7, 1.3, R.metal); nbOil(1, ph); nbHand(h, ang, R.metal, fs); nbOil(1, ph); }
// wind off a kick: a few thin broken streaks on their own rings, fading back along the arc; no magic in it
function nbWind(c, r, a0, a1, seed = 1) {
  const C = ['#f4f2f6', '#a8a4b8', '#5e5a72'].map(PK);
  for (let j = 0; j < 6; j++) { const q = r + 1.5 - j * 2.7, e = a1 + 4 * j, s = lerp(a1, a0, [1, 0.5, 0.78, 0.34, 0.6, 0.25][j]); for (let a = e; a < s; a += 1) { const k = (a - e) / (s - e); if (k > 0.5 && hash2(Math.floor(a / 5), j, seed) < (k - 0.4)) continue; rbSpeck({ x: c.x + Math.cos(a * D2R) * q, y: c.y + Math.sin(a * D2R) * q }, C[k < 0.18 && j < 2 ? 0 : k < 0.55 ? 1 : 2], 0); } }
}
const nbDust = (x, n, w, seed) => { const C = ['#d8d4dc', '#9c98a8', '#6a6678'].map(PK); for (let i = 0; i < n; i++) { const a = hash2(i, seed, 1) * 2 - 1, u = hash2(i, seed, 2); rbSpeck({ x: x + a * w, y: -2 - u * u * 9 * (1 - Math.abs(a) * 0.5) }, C[i % 3], u < 0.3 ? 1 : 0); } };
const NBC = { hip: 21.6, sh: 11.6, sw: 4.4, thigh: 10, shin: 10, arm: 7.4, headUp: 28.2, ramps: NB_RAW };
// the poses: the same three for all of them, with small changes
const nbUp = q => { for (const k of ['rHy', 'lHy']) if (k in q) q[k] -= 3; return q; };
const nbPoses = (a = {}, b = {}, c = {}) => ({
  idle: nbUp(Object.assign({ ff: 5, fb: -4, lean: -1, tip: 4, rHx: -3.4, rHy: -18.6, elR: [-4.2, 6.4], lHx: 5, lHy: -19, elL: [4, 6.2], fly: 0, wa: 0 }, a)),
  act: nbUp(Object.assign({ ff: 17, fb: -2, ffy: 33, fby: 0, lean: -5, tip: -4, rHx: -2, rHy: -18.6, elR: [-4.6, 5.4], lHx: 4.4, lHy: -19, elL: [3.6, 6.4], fly: 1, wa: 0 }, b)),
  full: nbUp(Object.assign({ ff: 9, fb: -7, drop: 2, lean: 1, tip: -4, rHx: -10, rHy: -27, lHx: 13, lHy: -28, fly: 2, wa: 0 }, c)),
});
function nbLook(k, name, C, poses, draw) {
  owLook(k, name, C, poses, { tall: 48, hitY: 24, hitX: 5, front: 5, face: { x: 1, y: -36 } }, (p, R, G, ch) => draw(p, R, G, ch, p.fly || 0));
  ART[k + 'f'] = Object.assign({}, ART[k], { rest: 'full' });
  for (const [v, n] of [['', 'idle'], ['s', 'act'], ['f', 'full']]) { const A = ART[k + v], d = A.draw, P = poses[n]; A.draw = (p, st, q) => d(Object.assign({}, p, { fly: P.fly, elR: P.elR, elL: P.elL }), st, q); }          // (the stage only passes on the channels it knows)
  KITS[k + 'f'] = Object.assign({}, KITS[k], { art: k + 'f' });
}

// ---------------------------------------------------------------- A · the Traveller
const NBA = Object.assign({}, NBC, { pal: nbPal(NB_RAW.hairA) });
NBA.head = rbPad([
  '....1..12.......', '..1.1212331.1...', '..121233443121..', '.1212344544321..', '.1233445543432..', '12334454434443..', '123444343454431.', '1234433444S4341.',
  '.234323443SSS31.', '123433234SeeeS..', '.23223s234SSiS..', '..1332as24SSST..', '..12.2assS4SSS..', '..1...assSSSS...', '.......assS.....', '........as......']);
NBA.wake = rbPad([
  '..1.2..1.32.1...', '.1213.1232.31...', '1.23231343432.1.', '12323423444332..', '.1234434544343..', '123443454S4443..', '.23444S4SSS443..', '123433SSSSSS43..',
  '.2342SSSSSSSS3..', '123eeeSSSeeeS...', '.22siGsSSiGsS...', '..2asSSSSTSS....', '...asSSSSSSS....', '....asSSSSS.....', '.....asSSa......', '......asa.......']);
NBA.torso = rbPad([
  '....cdDDddc.....', '...cdDDdKkdDc...', '..cCdDDWKkdDdc..', '..cCdDdwWkdDdc..', '...CddDdwWDDdc..', '...cCdDDdwWDc...', '...cCdDDdCwWc...', '...cCddDdCdDc...', '....cCdDdCdDc...',
  '....cCdDdCdDc...', '....bBBBBBgBb...', '...cCdDDdCdDDc..', '...cCdDDdCdDDc..']);
NBA.bare = rbPad([
  '....kKKKKkk.....', '...kKDKKKKKDk...', '...kKDKKKKKKk...', '...kKKDKKKKDk...', '....kKKKKKKk....', '....kKDKKKKk....', '....kKKKKKKk....', '....kKKDKKkk....', '....kKKKKKk.....',
  '....bBBBBgBb....', '....kKKKKKKk....', '....kKKKKKKk....']);
// the thing on the back: wound in old cloth, tied twice, the end of the cloth loose
function nbWrapped(a, ang, L, R, fly) {
  const q = castAt(a, ang); for (const [l, b, w] of [[17 + fly * 8, 34, 1.7], [12 + fly * 8, 60, 1.3]]) { const P = stBlow(q(L - 3), fly ? 196 : 112, l, fly ? b - 50 : b * -0.3, 16); prPart(); prRibbon(P, w, 0.8, R.wrap, { phase: b }); }
  prPart(); prCap(q(0), q(L), 2.2, 2.7, R.wrap); for (let k = 2; k < L; k += 3.4) prLine(q(k, -3), q(k + 2.4, 3), R.wrap.d, true); for (let k = 4; k < L; k += 6.8) prLine(q(k, -2), q(k + 1.4, 1), R.wrap.h, true);
  for (const k of [L * 0.3, L * 0.84]) { prPart(); prNoRim(); prCap(q(k, -2.8), q(k + 0.8, 2.8), 0.6, 0.6, R.boot); }
}
nbLook('nbA', 'The Traveller', NBA, nbPoses({}, { lean: -6 }, { rHx: -8, rHy: -31, elR: [-6, 6.6], lHx: 14, lHy: -29, elL: [6, 4.4] }), (p, R, G, ch, fly) => {
  const y = G.hipY, f = stF(0, y), o = (a, b) => rbOnHead(G, p.tip, a, b), x = G.lean, k = fly === 1 ? 1 : 0, last = fly === 2;
  if (last) {          // everything: the coat is off, the bar is out, the shine all over
    for (const [a, d, l, b, w, ph] of [[[-3, -6], 186, 48, 34, 2.6, 0.1], [[-4, 2], 158, 40, 56, 2.2, 0.5]]) nbFilm(stBlow(f([a])[0], d, l, b, 18), w, ph);
    nbBar(rbOff(G.hand, 8, 8), 227, 62, 2.4, R, 1, 2);
    nbDip(G.sL, G.elL, G.handL, R.skin, R, -40, [-30, -6, 18, 44], 1);
    nbLeg(G.back, R.legF, R.boot, { br: 2.1, cuff: 1, dull: 1, toe: 3.8 }); nbLeg(G.front, R.leg, R.boot, { br: 2.1, cuff: 1, toe: 3.8 });
    owTorso(NBA, G, NBA.bare, ch, 16);
    prPart(); prCap(f([[-4, -1]])[0], f([[4, -1]])[0], 1.2, 1.2, R.coat);                       // (the coat's sleeves, knotted at the waist)
    stCloth(f([[-5, -2], [-9, 9], [-19, 16]]), f([[0, -1], [-2, 10], [-10, 18]]), R.coat, [[0.5, 0.5, 0.1, 1, 2, 1.4], [0.8, 0.8, 0, 0.8, 3, 0.8]], { pts: 3, deep: 0.3 });
    nbDip(G.sR, G.elR, G.hand, R.skin, R, -130, [0, 30], 0.4);
    for (const [a, b, d, l, w] of [[6, 3, 222, 17, 2.4], [3, 6, 206, 18, 2.4], [2.6, 9, 192, 15, 2], [4, 4, 214, 20, 2.2], [3, 11, 176, 11, 1.6], [8, 2.6, 206, 15, 2]]) stLock(stBlow(o(a, b), d, l, -24), w, R.hairA);
    rbHead(G, NBA.wake, ch, p.tip); return;
  }
  nbWrapped(rbOff(G.sR, 8 + x * 0.2, 20), k ? 236 : 246, 56, R, k);
  // the coat's back, to the shins
  stCloth(f([[-4, -4], [-6 - k * 5, 4], [-9 - k * 10, 10 - k * 3], [-11 - k * 17, 18 - k * 11]]), f([[3, -3], [2 - k * 2, 5], [0 - k * 6, 11], [-1 - k * 10, 18]]), R.coatF, [[0.4, 0.4, 0.3, 1, 2, 1.2], [0.75, 0.75, 0.2, 0.9, 2, 1]], { pts: 3, deep: 0.16 });
  nbSleeve(G.sL, G.elL, G.handL, R.coatF, 2);
  nbLeg(G.back, R.legF, R.boot, { br: 2.1, cuff: 1, dull: 1, toe: 3.8 });
  if (!k) nbLeg(G.front, R.leg, R.boot, { br: 2.1, cuff: 1, toe: 3.8 });
  // its front: open from the belt, one long panel either side of the near leg
  stCloth(f([[2.4, -4], [3.6, 3], [4.6 - k * 8, 8], [4.4 - k * 14, 16 - k * 2]]), f([[5, -4], [7 - k * 4, 3], [8.4 - k * 12, 8], [9 - k * 19, 15]]), R.coatF, [[0.6, 0.6, 0.1, 0.9, 3, 0.8]], { pts: 1, deep: 0.16 });
  stCloth(f([[-5, -5], [-7.4 - k * 4, 3], [-9.4 - k * 10, 9 - k * 2], [-12 - k * 16, 17.4 - k * 8]]), f([[1.8, -5], [1.6 - k, 3], [0.2 - k * 5, 9], [-2 - k * 9, 17]]), R.coat, [[0.82, 0.84, 0.05, 0.95, 3, 0.8], [0.52, 0.56, 0.2, 1, 2, 1.5], [0.26, 0.2, 0.4, 1, 0, 1.2]], { pts: 3, deep: 0.16, ph: 0.3 });
  if (k) { nbWind({ x: 1.5, y }, 25, 44, -58, 3); nbDust(-4, 12, 11, 5); nbLeg(G.front, R.leg, R.boot, { br: 2.1, cuff: 1, toe: 3.8, kick: 1 }); }
  owTorso(NBA, G, NBA.torso, ch, 16);
  nbSleeve(G.sR, G.elR, G.hand, R.coat, 2.2); prPart(); prNoRim(); prLine(rbOff(G.hand, -2, 0), rbOff(G.hand, 2, 1), R.coat.h); prLine(rbOff(G.hand, -2, 1), rbOff(G.hand, 2, 2), R.coat.d);
  rbHead(G, NBA.head, ch, p.tip);
  if (k) for (const [a, b, d, l, w] of [[3, 6, 196, 9, 1.4], [4, 3, 214, 9, 1.4]]) stLock(stBlow(o(a, b), d, l, 20), w, R.hairA);
  // the collar, up over the mouth, higher behind
  prPart(); prPoly([o(3, 10.4), o(5.4, 11.6), o(13.2, 12), o(13.4, 13.6), o(12, 17.6), o(4, 17.6), o(2.4, 14)], R.coat, 0.6); prLine(o(5.4, 11.6), o(13.2, 12.2), R.coat.h, true); prLine(o(9.6, 12.4), o(8.8, 17), R.coat.d, true); prLine(o(3, 10.6), o(5.4, 11.8), R.coat.h, true);
});

// ---------------------------------------------------------------- B · the Mask
const NBB = Object.assign({}, NBC, { pal: nbPal(NB_RAW.hairB, { a: '#544658', s: '#a08a98', S: '#dcc8cc', T: '#f8ecea' }) });
NBB.head = rbPad([
  '.......cccc.....', '.....ccddDDdc...', '...ccCdddddDDc..', '..cCdddddCCCdDc.', '..cCdddCCcccccc.', '.cCdddCc778888c.', '.cCddCc7888999c.', '.cCddCc7889999c.',
  '.cCddCc78899999.', '.cCddCc78899999.', '.cCdCCc77889999.', '..cCdCcc7788999.', '..cCdCCc677889..', '...cCdCcc67788..', '...cCdCCcc667...', '....cCdCccc6....']);
NBB.wake = rbPad([
  '...1..12.1......', '..1212333121....', '.1223444433211..', '.12344554444321.', '123445444544431.', '12344544434S431.', '1234478884SSS41.', '1234478999SSS3..',
  '123447899cSSSS..', '.2347899cSeeeS..', '.2347889cSiGsS..', '.1237889cSSSST..', '..12788cSSSS....', '...16778cSSS....', '....1677aSa.....', '.......asa......']);
NBB.torso = rbPad([
  '....cdDddDc.....', '...cdDDddDDc....', '...CdDdkKdDDc...', '...cdDdKKKdDc...', '...cCdDKKDdDc...', '....cCdDKDdc....', '....cCdDKDdc....', '....cCdDKDc.....', '....cCddKDc.....',
  '....wWWwWWw.....', '....wwWWwWww....', '....kKKKKKKk....', '....kKKKKKKk....']);
nbLook('nbB', 'The Mask', NBB, nbPoses({ ff: 3, fb: -2.6, lean: 0, tip: 0, rHy: -18, lHy: -18.4 }, { ff: 15, ffy: 36 }, { ff: 11, fb: -9, drop: 4, lean: 4, tip: 4, rHx: -13, rHy: -24, elR: [-6, 3], lHx: 14, lHy: -22 }), (p, R, G, ch, fly) => {
  const y = G.hipY, f = stF(0, y), o = (a, b) => rbOnHead(G, p.tip, a, b), k = fly === 1 ? 1 : 0, last = fly === 2, b = fly ? 1 : 0;
  if (last) { for (const [a, d, l, bn, w, ph] of [[[-3, -12], 200, 50, 40, 2.6, 0.1], [[-2, -18], 222, 42, -30, 2, 0.5]]) nbFilm(stBlow(f([a])[0], d, l, bn, 16), w, ph); nbBar(rbOff(G.hand, 12, -5), 158, 56, 2.2, R, 0.9, 1); }
  else nbBar(f([[k ? 9 : 10, -5]])[0], k ? 168 : 186, 24, 1.9, R, 0, 0);
  // the hood's long point and the two ends of the sash: the only loose things on them
  if (!last) { const h = stBlow(o(3, 5), k ? 186 : 118, k ? 17 : 13, k ? 12 : -22, 10); prPart(); prChain(h, h.map((q, i) => 2.6 * (1 - i / 8) + 0.5), R.coat); }
  for (const [d, l, w] of [[k ? 190 : last ? 196 : 104, 26, 1.8], [k ? 172 : last ? 180 : 94, 21, 1.6]]) { const P = stBlow(f([[-3.6, -2]])[0], d, l, b ? 24 : 4, b ? 20 : 8); prPart(); prRibbon(P, 1.4, w, R.wrap, { phase: d }); }
  nbSleeve(G.sL, G.elL, last ? rbMix(G.elL, G.handL, 0.3) : G.handL, R.coatF, 1.8); if (last) { prPart(); prCap(rbMix(G.elL, G.handL, 0.3), G.handL, 1.7, 1.3, R.metal); nbOil(1, 2); nbHand(G.handL, -10, R.metal, [-34, -8, 18, 40]); nbOil(1, 2); }
  stCloth(f([[-4, -2], [-5 - b * 5, 6], [-7 - b * 13, 13 - b * 5]]), f([[1, -2], [0 - b * 3, 7], [-2 - b * 9, 16 - b * 3]]), R.coatF, [[0.5, 0.5, 0.1, 1, 2, 1.2], [0.85, 0.85, 0.1, 0.9, 2, 0.8]], { pts: 2, deep: 0.2 });
  // wide trousers drawn in at the shin, bound ankles, soft shoes
  for (const [A, W, far] of [[G.back, R.legF, 1], [G.front, R.leg, 0]]) {
    if (!far && k) { nbWind({ x: 1.5, y }, 25, 40, -66, 6); nbDust(-3, 12, 11, 8); }
    const m = rbMix(A.K, A.F, 0.45); prPart(); prCap(A.H, A.K, 2.6, 2.9, W); prPart(); prCap(A.K, m, 2.9, 1.7, W); prLine(rbOff(A.H, 1, 2), rbOff(A.K, 1.4, 0), W.h, true);
    nbLeg({ H: m, K: rbMix(m, A.F, 0.1), F: A.F }, R.leg, far ? R.legF : R.leg, { r: 1.5, top: 0.75, br: 1.3, toe: 3.4, dull: far, kick: !far && k });
  }
  stCloth(f([[-2.6, -2], [-2.6 - b * 4, 6], [-3 - b * 11, 14 - b * 3]]), f([[2.6, -2], [3.2 - b * 3, 6], [3 - b * 8, 15]]), R.coat, [[0.85, 0.85, 0.05, 0.95, 3, 0.8], [0.5, 0.5, 0.2, 1, 2, 1.2]], { pts: 2, deep: 0.18 });
  owTorso(NBB, G, NBB.torso, ch, 16);
  // a short cape over the near shoulder only as far as the elbow
  nbSleeve(G.sR, G.elR, G.hand, R.coat, 1.9); if (last) { prPart(); prCap(rbMix(G.elR, G.hand, 0.3), G.hand, 1.7, 1.3, R.metal); nbOil(1, 4); nbHand(G.hand, 150, R.metal, [0, 30]); } else { prPart(); prNoRim(); prLine(rbOff(G.hand, -2, 0), rbOff(G.hand, 2, 1), R.coat.h); }
  stCloth([rbOff(G.sR, -2.2, -1.4), rbOff(G.sR, -4.6 - b * 3, 3), rbOff(G.sR, -6.4 - b * 7, 8 - b * 3)], [rbOff(G.sR, 5, -2), rbOff(G.sR, 3.4, 4), rbOff(G.sR, 0 - b * 3, 9)], R.coat, [[0.8, 0.8, 0.05, 0.9, 3, 0.8], [0.45, 0.45, 0.2, 1, 2, 1.2]], { pts: 2, deep: 0.24 });
  if (last) {
    for (const [a, c, d, l, w] of [[6, 3, 218, 14, 2.2], [3, 6, 204, 17, 2.4], [2.6, 9, 190, 14, 2], [3, 11, 174, 11, 1.6], [9, 2, 232, 10, 1.8]]) stLock(stBlow(o(a, c), d, l, -22), w, R.hairB);
    rbHead(G, NBB.wake, ch, p.tip);
    // the pieces of the mask, still in the air in front of them
    for (const [a, c, r, t] of [[18, 3, 3.4, -50], [21, 10, 2.6, 24], [17, 15, 1.7, 80]]) { const q = castAt(o(a, c), t); prPart(); prPoly([q(-r, -r * 0.5), q(r * 1.1, -r * 0.2), q(r * 0.2, r * 0.8)], R.mask, 0.2); prLine(q(-r, -r * 0.5), q(r, -r * 0.2), R.mask.h, true); }
  } else {
    rbHead(G, NBB.head, ch, p.tip); prDot(o(8, 6), R.mask.h);
  }
});

// ---------------------------------------------------------------- C · the Gloves
const NBG = Object.assign({}, NBC, { hip: 22, thigh: 10.2, shin: 10.2, pal: nbPal(NB_RAW.hairC, { a: '#2c1614', s: '#6a3c2e', S: '#9c6448', T: '#c8906a' }) });
NBG.head = rbPad([
  '.....12221......', '...1233443321...', '..123445544321..', '.12344554454431.', '.1234544344S431.', '1234454343SSS41.', '123443443SSSS41.', '12344343SSSSS4..',
  '1234433SSSSSS3..', '1234eeeSSSeee...', '.123asSSSSSSS...', '.123asSSSTSS....', '..12asSSSTSS....', '....asSSSSS.....', '.....assSS......', '......asa.......']);
NBG.wake = NBG.head.slice(); NBG.wake[10] = '.123iGsSSiGsS...'; NBG.wake[0] = '...1.12221......'; NBG.wake[4] = '.123454434SS431.'; NBG.wake[5] = '123445434SSSS41.';
NBG.torso = rbPad([
  '....cdDVVdc.....', '...cdDDVvVDdc...', '..cCdDdVKVdDdc..', '..cCdDDdVKdDDc..', '...CddDDdKdDdc..', '...cCdDDdKDDc...', '....cCdDDkDDc...', '....cCdDgkDc....', '....cCdDDkDc....',
  '....cCdDgkDc....', '....cCdDdkDc....', '...cCdDDckdDc...', '...cCdDc.kkdc...']);
NBG.vest = rbPad([
  '....vVVVVVv.....', '...vVVVKVVVv....', '...vVVdKdVVv....', '...vVddKddVv....', '....CddKddC.....', '....CdDgDdC.....', '....CdDDDdC.....', '....CddgDdc.....', '....cCdDDdc.....',
  '....cCdgDdc.....', '....kKKKKKk.....', '....kKKKKKKk....', '....kKKKKKKk....']);
nbLook('nbC', 'The Gloves', NBG, nbPoses({ ff: 4, fb: -3, lean: 0, tip: 0, rHy: -19, lHx: 9, lHy: -21, elL: [3.4, 6.4] }, { ff: 18, ffy: 32, lean: -5, lHx: 4, elL: [3.6, 6.2] }, { ff: 7, fb: -6, drop: 0, lean: 0, tip: -8, rHx: -12, rHy: -38, elR: [-7.4, -1], lHx: 13, lHy: -24 }), (p, R, G, ch, fly) => {
  const y = G.hipY, f = stF(0, y), o = (a, b) => rbOnHead(G, p.tip, a, b), k = fly === 1 ? 1 : 0, last = fly === 2, T = o(1.6, 9);
  if (last) {
    
    // the hair loose: a whole mane of it, thrown up and back
    for (const [a, b, d, l, w, bn] of [[5, 2, 222, 34, 2.8, 34], [2, 5, 206, 40, 3, 36], [2, 9, 188, 38, 2.8, 30], [3, 12, 170, 30, 2.4, 20], [7, 1, 238, 26, 2.2, 36]]) stLock(stBlow(o(a, b), d, l, -bn, 14), w, R.hairC);
    // the jacket, just thrown, still holding the shape of their shoulders
    const J = f([[-30, -20]])[0]; stCloth([rbOff(J, -8, 0), rbOff(J, -11, 9), rbOff(J, -8, 19), rbOff(J, -12, 27)], [rbOff(J, 7, -4), rbOff(J, 8, 7), rbOff(J, 5, 16), rbOff(J, 8, 22)], R.coat, [[0.5, 0.5, 0, 1, 0, 1.4], [0.8, 0.8, 0.1, 0.9, 3, 0.8], [0.25, 0.2, 0.1, 1, 2, 1.2]], { pts: 2, deep: 0.3 });
    stCloth([rbOff(J, 5, -4), rbOff(J, 11, -8), rbOff(J, 15, -6)], [rbOff(J, 6, 2), rbOff(J, 12, -3), rbOff(J, 16, -2)], R.coat, [[0.4, 0.4, 0, 1, 2, 1]]);
  } else {
    // a long tail, tied low with a white ribbon
    for (const [d, l, w] of k ? [[196, 24, 2], [184, 27, 2.1]] : [[112, 22, 1.9], [104, 25, 2]]) stLock(stBlow(T, d, l, k ? 24 : -14, 8), w, R.hairC);
    // the two tails of the coat, to the back of the knee
    stCloth(f([[-4, -3], [-6 - k * 6, 4], [-8 - k * 14, 15 - k * 9]]), f([[1, -3], [0 - k * 3, 5], [-4 - k * 9, 17 - k * 5]]), R.coatF, [[0.5, 0.5, 0.1, 0.95, 2, 1.2], [0.86, 0.86, 0, 0.9, 3, 0.7]], { pts: 1, deep: 0.3 });
  }
  if (last) { nbSleeve(G.sL, G.elL, rbMix(G.elL, G.handL, 0.2), R.shirt, 2); prPart(); prCap(rbMix(G.elL, G.handL, 0.2), G.handL, 1.7, 1.3, R.metal); nbOil(1, 2); nbBar(castAt(G.handL, 24)(-9), 24, 60, 1.7, R, 1, 3); prPart(); prEll(G.handL, 1.8, 1.7, R.metal); prDot(G.handL, R.metal.h); }
  else if (k) nbSleeve(G.sL, G.elL, G.handL, R.coatF, 1.9);
  nbLeg(G.back, R.legF, R.boot, { top: 0.72, dull: 1, toe: 4, r: 1.9 });
  if (k) { nbWind({ x: 1.5, y }, 26, 44, -56, 9); nbDust(-4, 12, 11, 2); }
  nbLeg(G.front, R.leg, R.boot, { top: 0.72, toe: 4, r: 1.9, kick: k }); if (!last) prDot(rbOff(G.front.F, 2, 1), R.shirt.h);
  owTorso(NBG, G, last ? NBG.vest : NBG.torso, ch, 16);
  if (!last && !k) {          // the cane, out in front, two fingers of a white glove on the top of it
    prPart(); prCap(rbOff(G.handL, 0.6, 0), { x: G.handL.x + 2, y: -1 }, 0.7, 0.5, R.metal); prLine(rbOff(G.handL, 0.6, 2), { x: G.handL.x + 2, y: -2 }, R.metal.h, true); nbSleeve(G.sL, G.elL, G.handL, R.coat, 1.9); prPart(); prCap(rbMix(G.elL, G.handL, 0.76), rbMix(G.elL, G.handL, 0.86), 1.6, 1.6, R.shirt); prPart(); prEll(G.handL, 1.8, 1.5, R.shirt); prDot(rbOff(G.handL, 1, -1), R.shirt.h);
  }
  if (last) {
        nbSleeve(G.sR, G.elR, rbMix(G.elR, G.hand, 0.2), R.shirt, 2.1); prPart(); prCap(rbMix(G.elR, G.hand, 0.2), G.hand, 1.8, 1.3, R.metal); nbOil(1, 5); nbHand(G.hand, -50, R.metal, [-24, 4, 30]); nbOil(1, 5);
  } else { nbSleeve(G.sR, G.elR, G.hand, R.coat, 2); prPart(); prNoRim(); prLine(rbOff(G.hand, -2, 0), rbOff(G.hand, 2, 1), R.shirt.h); prLine(rbOff(G.hand, -2, 1), rbOff(G.hand, 2, 2), R.coat.d); }
  rbHead(G, last ? NBG.wake : NBG.head, ch, p.tip);
  if (!last) { prPart(); prCap(rbOff(T, -0.6, -1.4), rbOff(T, 0.2, 1.4), 1.1, 1.1, R.shirt); stLock([o(10, 2), o(12.6, 4), o(13.4, 8), o(12.8, 11)], 0.9, R.hairC); }
  else stLock([o(9, 2), o(5.6, 4.4), o(4.2, 9), o(3.4, 14), o(0, 18)], 1.1, R.hairC);
  // the high white collar
  prPart(); prPoly([o(5, 14.4), o(8, 15.6), o(11, 14.6), o(11, 17), o(5.4, 17)], R.shirt, 0.4);
});
for (const C of [NBA, NBB, NBG]) castRamps(C);
