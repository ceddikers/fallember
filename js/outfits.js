'use strict';
// OUTFITS (plan 51, section 8 and step 10; 2026-12-15). His clothes, cut again for each of them: black cloth with the shine running along its hems, high
// collars, old grey cloth wound where he winds it. Worn from the Gate (js/outfits-ui.js). They change nothing but the look. Won by beating the secret boss's
// last form with nobody knocked out in it (js/nobodyroad.js); the game never says how many there are.
//
// Each is drawn again, not coloured in: new maps for the body, and its own coat, sleeves and cloth.
//   Ash       his long coat, open, with the tails that go with it; the collar where the scarf was, grey cloth round his shins
//   Sophie    the coat as it is, and it is far too big for her
//   Simon     the coat hung over his shoulders with nobody's arms in it
//   Tess      no sleeves; grey cloth round both arms and over her mouth, one long end of it flying
//   Celestia  the coat worn as a dress, her hood down for once
// Bank.story.fits = { own: { kind: true }, on: { kind: true } }
const Fits = {
  NAME: { hero: 'The Long Coat', mage: 'The Big Coat', duelist: 'The Coat on the Shoulders', archer: 'The One With No Sleeves', healer: 'The Coat Dress' },
  force: null,          // (a test page: { kind: true or false })
  data() { if (typeof Bank === 'undefined' || !Bank.story) return { own: {}, on: {} }; return Bank.story.fits || (Bank.story.fits = { own: {}, on: {} }); },
  owns(k) { return !!this.data().own[k]; },
  worn(k) { return this.force && k in this.force ? !!this.force[k] : !!(this.data().own[k] && this.data().on[k]); },
  wear(k, on) { const D = this.data(); if (!D.own[k]) return false; D.on[k] = !!on; Bank.save(); return true; },
  any() { return Object.keys(this.data().own).length > 0; },
  // what there is to pick from, which of them is on, and what each is called (js/nightcloaks.js adds the cloaks: 'night')
  list(k) { return [false, true]; }, now(k) { return this.worn(k); }, label(k, on) { return on ? this.NAME[k] : 'Usual clothes'; },
};
// won: theirs if they don't have it yet, else one that somebody else is missing; null when all of them are owned. It is put on at once
function fitGive(k) { const D = Fits.data(), id = !D.own[k] ? k : null; if (!id) return false; D.own[id] = D.on[id] = true; return true; }

const FIT = { ramps: {
  coat: ['#08080d', '#15151f', '#272836', '#5c6078'], coatF: ['#050509', '#0d0d14', '#191a25', '#343747'], in: ['#0a0a12', '#1c1a2c', '#2e2a48', '#4c4672'],
  wrap: ['#3a342f', '#746a5e', '#a89c8a', '#dcd2bf'], wrapF: ['#2a2522', '#564e46', '#7e7466', '#a89c8a'], vest: ['#0a0a10', '#1a1a26', '#2a2b3c', '#484b62'], boot: ['#08070a', '#191519', '#302a30', '#7a6e72'],
  vio: ['#24123e', '#44266e', '#6a409e', '#a07ad8'], vioF: ['#1a0c2e', '#321a54', '#4e2e7a', '#7a58aa'], rose: ['#7a2440', '#c04a6a', '#ec7a98', '#ffcad8'],
}, R: null };
function fitR() { if (!FIT.R) { FIT.R = {}; for (const k in FIT.ramps) { const [d, m, l, h] = FIT.ramps[k]; FIT.R[k] = { d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(d), rgb: hexRGB(m) }; } FIT.oil = NOB_SHINE.map(c => PK(c)); FIT.white = PK('#eef0fa'); } return FIT.R; }
// the shine along an edge: it runs on as the cloth moves (k)
function fitShine(P, k = 0, gap = 5) {
  let n = Math.round(k); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y))); for (let j = 0; j < L; j++, n++) if (((n % 14) + 14) % 14 < 14 - gap) prDot({ x: a.x + (b.x - a.x) * j / L, y: a.y + (b.y - a.y) * j / L }, FIT.oil[((n >> 1) % 10 + 10) % 10]); }
}
// the cloth a fight has been moving, with whatever of theirs it is missing hung at rest (a scene that moves only the old cloth)
function fitCloth(A, p, o) { const c = A.cloth(p, 0), C = o.cloth; if (!C) return clothRest(c); for (const k in c) if (!C[k]) return Object.assign(clothRest(c), C); return C; }
const fitMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
// grey cloth wound round a limb from a to b
function fitWind(a, b, r, W) { prPart(); prCap(a, b, r, r * 0.9, W); const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = { x: (b.x - a.x) / L, y: (b.y - a.y) / L }; for (let i = 1; i < L; i += 2.2) prLine({ x: a.x + u.x * i - u.y * r, y: a.y + u.y * i + u.x * r }, { x: a.x + u.x * (i + 1.1) + u.y * r, y: a.y + u.y * (i + 1.1) - u.x * r }, W.d, true); }
// two sides of a coat's panel as one sheet, with the shine down its hem
function fitPanel(A, B, W, k) { const n = A.length - 1; B = A.map((q, i) => { const z = i / n * (B.length - 1), j = Math.min(B.length - 2, Math.floor(z)); return fitMix(B[j], B[j + 1], z - j); }); prPart(); prPoly([...A, ...B.slice().reverse()], W, 0.5); const m = A.map((q, i) => fitMix(q, B[i], 0.45)); for (let i = 1; i < m.length - 1; i++) prLine(m[i], m[i + 1], W.d, true); prLine(A[0], A[A.length - 1], W.l, true); fitShine([A[A.length - 1], B[B.length - 1]], k); }
const fitLetters = (rows, w = 16) => rows.map(r => (r + '................').slice(0, w));
const fitPal = o => { const c = {}; for (const k in o) c[k] = PK(o[k]); return c; };
const FIT_PAL = { c: '#08080d', C: '#15151f', d: '#272836', D: '#5c6078', w: '#746a5e', W: '#c8bda8', b: '#0c0a10', B: '#34343f', g: '#a8acc0', N: '#eef0fa', t: '#3fb0a4', u: '#a070ea' };

// ---------------------------------------------------------------- ASH: the long coat
const FIT_HERO = { pal: null, get() {
  if (this.pal) return this.pal; const M = Object.assign({}, HERO_GC_MAPS, { tag: 'heroFit' });
  M.torso = Object.assign({}, HERO_GC_MAPS.torso, {
    SE: ['..qr.kKJk.rq..', '..qrrkKJkrrq..', '.pqrrrkKkrGrq.', '.qrtvrrKkgGrq.', '.qrtvtrrggGrq.', '.pqrtvrrgrGq..', '..pqrtrlgrGq..', '...pqrrrgrGq..', '...lLlLLLylL..', '..pqrrrrgrGq..', '.pqrtrrrg.Grq.', '.qrtvrrrg.grq.', 'pqrtrrrg...Grq', 'pqrrrrg....grq', 'pqrrrq......rq', '.pqqq.......q.'],
    E: ['...qr.kKk.r...', '...qrrkKkrq...', '..pqrrrKkGq...', '..qrtvrrgGq...', '..qrtvtrgG....', '..pqrtvrgG....', '...pqrtrgG....', '...pqrrrgG....', '...lLLlLLyl...', '..pqrrrrgGq...', '..qrtrrrgGq...', '.pqrtvrrg.Gq..', '.qrtrrrrg.Gq..', '.qrrrrrg...q..', 'pqrrrrq....q..', '.pqqqq........'],
  });
  return (this.pal = Object.assign({}, GCH.pal, {
    coat: ['#08080d', '#15151f', '#272836', '#3c3e54', '#7a80a0'], lining: ['#100f20', '#2c2a4c'], trim: ['#2f8a82', '#9a78e8'], shirt: ['#2e2a28', '#6a6258'], leather: ['#3a342f', '#8a7f70'], belt: '#1a1718', buckle: '#d8dcec',
    legs: ['#07070b', '#14141d', '#26283a'], boots: ['#08070a', '#191519', '#3a343c'], scarf: ['#3a342f', '#8a7f70', '#c8bda8'], maps: M, noSkirt: false, scarfEnds: [[1.5, 0.7, 0.95]], longCoat: true, chars: undefined, R: undefined }));
} };
if (typeof Looks !== 'undefined') { const hp = Looks.heroPal; Looks.heroPal = function (base) { return hp.call(this, base === GCH.pal && Fits.worn('hero') ? FIT_HERO.get() : base); }; const k0 = Looks.key; Looks.key = function (k) { return k0.call(this, k) + (Fits.worn(k) ? '+' : ''); }; }

// (his coat's two tails, longer than the hunter's and carried out behind him, so they show however low he crouches)
{
  const h0 = GC.hunterFrame;
  GC.hunterFrame = function (st, J, P, f, opts) {
    if (!P.longCoat || !J.tailL) return h0.call(this, st, J, P, f, opts);
    const a = J.aS, c = Math.cos(a), n = Math.sin(a), low = clamp((GC.BODY.hipH - (J.pel.u - (J.z || 0))) / 12, 0, 1);
    const far = (T, w, up) => T.map((q, i) => {          // how far back each point is: what the cloth does, kept between a least and a most
      const k = i / (T.length - 1), dx = q.x - T[0].x, dy = q.y - T[0].y, back = -(dx * c + dy * n), side = -dx * n + dy * c, b = clamp(back, (9 + 13 * low) * k * w, (20 + 4 * low) * k * w);
      return { x: T[0].x - c * b - n * side, y: T[0].y - n * b + c * side, u: T[0].u + (q.u - T[0].u) * (1.1 - 0.45 * low) + up * Math.sin(k * 2.4) * low };
    });
    const K = Object.create(J); K.tailL = far(J.tailL, 1.25, 5); K.tailR = far(J.tailR, 0.8, 0); return h0.call(this, st, K, P, f, opts);
  };
}

// ---------------------------------------------------------------- SIMON: hung over his shoulders
const FIT_DUEL = {
  torso: fitLetters(['....cCDddDCc....', '....cCDNNDCc....', '...cCddNbNdCc...', '...cCdDbNbDdCc..', '...cCdDdbbDdCc..', '...cCdDdbbDdCc..', '....cCdDbbDCc...', '....cCdDbbDCc...', '....wWwWWwWw....', '....WwWWwWWw....', '....wWwWWwWw....', '....cCdbbbdCc...', '...cCdD..dDCc...', '...cCd....dCc...']),
};
{
  const A = ART.duelist, d0 = A.draw, c0 = A.cloth;
  A.cloth = function (p, t) { const c = c0.call(this, p, t); if (!Fits.worn('duelist')) return c; const G = duelRig(p), f = clamp(p.lean / 5, 0, 1), deep = clamp(p.drop / 5, 0, 1); const w = 2 + 5 * f;
    c.fitA = { at: { x: G.sR.x - 3.4, y: G.sR.y - 1 }, dir: 106 + 32 * f + 10 * deep, n: 8, seg: 3.1, droop: 0.4, K: 8, Z: 0.36, wave: w, wf: 2.2 + 2 * f, front: 8 }; c.fitB = { at: { x: G.sL.x + 1.6, y: G.sL.y - 1 }, dir: 92 + 30 * f + 10 * deep, n: 8, seg: 3.0, droop: 0.4, K: 9, Z: 0.38, wave: w * 0.8, wf: 2.7 + 2 * f, front: 8 };
    c.fitS = { at: { x: G.sR.x - 4, y: G.sR.y + 1 }, dir: 100 + 30 * f + 8 * deep, n: 6, seg: 3.1, droop: 0.5, K: 8, Z: 0.34, wave: w, wf: 3 + 2 * f, front: 6 }; c.fitN = { at: { x: G.sR.x + 2, y: G.sR.y - 1 }, dir: 92 + 24 * f + 8 * deep, n: 6, seg: 3.0, droop: 0.5, K: 9, Z: 0.36, wave: w * 0.7, wf: 2.6 + 2 * f, front: 10 }; return c; };
  A.draw = function (p, st, o = {}) {
    if (!Fits.worn('duelist')) return d0.call(this, p, st, o); fitR(); castRamps(DUEL); const F = FIT.R, R0 = DUEL.R, T0 = DUEL.torso, ch0 = DUEL.ch, look0 = DUEL.look;
    FIT_DUEL.R = FIT_DUEL.R || Object.assign({}, R0, { coat: F.vio, coatF: F.vioF, leg: F.vest, legF: F.coatF, boot: F.boot, lining: F.in }); FIT_DUEL.ch = FIT_DUEL.ch || Object.assign({}, ch0, fitPal(FIT_PAL), { Z: PK('#58e8b4'), m: ch0.m, M: ch0.M });
    DUEL.R = FIT_DUEL.R; DUEL.torso = FIT_DUEL.torso; DUEL.ch = FIT_DUEL.ch; const b0 = prRibbon, CL = fitCloth(this, p, o); let n = 0;
    // the coat itself goes on first, where his cape would (the sash and his own two tails are left off)
    prRibbon = function () { if (n++) return; fitPanel(CL.fitA, CL.fitB, F.in, CL.fitA[CL.fitA.length - 1].x * 2); };
    // ...its far side and its collar over everything but his head, and the near side over his arm, with the sleeve he hasn't got his arm in
    const h0 = castHead, a0 = castArm;
    castHead = function (C, G, ...a) { const s = G.sL; prPart(); prPoly([{ x: s.x - 1.2, y: s.y - 3 }, { x: s.x + 2.6, y: s.y - 1.4 }, { x: s.x + 3, y: s.y + 6 }, { x: s.x + 1.2, y: s.y + 9 }, { x: s.x + 0.4, y: s.y + 2 }], F.coat, 0.7); prLine({ x: s.x - 0.6, y: s.y - 2 }, { x: s.x + 0.6, y: s.y + 3 }, F.coat.h, true); h0(C, G, ...a); };
    castArm = function (s, e, h, W, ...a) {
      a0(s, e, h, W, ...a); if (W !== F.vio) return; const A = CL.fitS, B = CL.fitN;
      fitPanel([{ x: s.x - 2.6, y: s.y - 3.4 }, ...A], [{ x: s.x + 1.4, y: s.y - 3.6 }, { x: s.x + 2.6, y: s.y - 1 }, ...B.slice(1)], F.coat, A[A.length - 1].x * 2); fitShine([{ x: s.x + 2.4, y: s.y - 1 }, ...B.slice(1)], B[4].x, 4);
      const q = A.slice(0, 5).map((z, i) => ({ x: z.x + 2 - i * 0.2, y: z.y + 1 })); prPart(); prChain(q, [1.7, 1.6, 1.5, 1.5, 1.6], F.coat, 0.6); prDot({ x: q[4].x + 0.5, y: q[4].y + 1 }, FIT.oil[1]); prDot({ x: q[4].x - 0.5, y: q[4].y + 1 }, FIT.oil[3]);
    };
    try { return d0.call(this, p, st, Object.assign({}, o, { cloth: CL })); } finally { DUEL.R = R0; DUEL.torso = T0; DUEL.ch = ch0; DUEL.look = look0; prRibbon = b0; castHead = h0; castArm = a0; }
  };
}

// ---------------------------------------------------------------- TESS: no sleeves
const FIT_ARCH = { torso: fitLetters(['.....cCDDdc.....', '....cCDddDCc....', '...cCdDddDdCc...', '...cCdDDtdDCc...', '...cCddDtdDCc...', '...cCddDDtdCc...', '....cCddDtdc....', '....cCddDtdc....', '....wWWwWWww....', '....WwwWWwWw....', '....bBBBBBgb....', '...cCdDcdDdCc...', '...cCdD.cdDCc...', '...cCd...cdCc...']) };
FIT_ARCH.head = ARCH.head.map((r, j) => (j === 11 ? '..1sSiSSSSiS31..' : j === 12 ? '..1wWWwWWwWs1...' : j === 13 ? '...wwWWwWWw.1...' : j === 14 ? '...wWwwWWww.....' : j === 15 ? '....wWWwWw......' : r));
{
  const A = ART.archer, d0 = A.draw, c0 = A.cloth;
  A.cloth = function (p, t) { const c = c0.call(this, p, t); if (!Fits.worn('archer')) return c; const G = archRig(p), f = clamp(p.lean / 5, 0, 1); c.fitW = { at: { x: G.headX + 4, y: G.headY + 15 }, dir: 164 - 12 * f, n: 10, seg: 2.7, droop: 0.42, K: 7, Z: 0.3, wave: 2.5 + 4 * f, wf: 2.6 + 2 * f }; c.fitW2 = { at: { x: G.headX + 4, y: G.headY + 16 }, dir: 140 - 10 * f, n: 6, seg: 2.5, droop: 0.5, K: 7, Z: 0.3, wave: 3 + 4 * f, wf: 3.1 + 2 * f }; c.fitC = { at: { x: -3, y: G.hipY - 1 }, dir: 104 + 30 * f, n: 6, seg: 2.5, droop: 0.4, K: 8, Z: 0.38, wave: 2 + 4 * f, wf: 2.8 + 2 * f, front: 4 }; c.fitD = { at: { x: 1, y: G.hipY - 1 }, dir: 92 + 26 * f, n: 5, seg: 2.4, droop: 0.4, K: 9, Z: 0.4, wave: 2 + 4 * f, wf: 3.3 + 2 * f, front: 6 }; return c; };
  A.draw = function (p, st, o = {}) {
    if (!Fits.worn('archer')) return d0.call(this, p, st, o); fitR(); castRamps(ARCH); const F = FIT.R, R0 = ARCH.R, T0 = ARCH.torso, H0 = ARCH.head, ch0 = ARCH.ch, CL = fitCloth(this, p, o);
    FIT_ARCH.R = FIT_ARCH.R || Object.assign({}, R0, { mantle: F.coat, shirt: R0.skin, shirtF: R0.skinF, leather: F.wrap, leg: F.vest, legF: F.coatF, boot: F.boot, glove: F.vest }); FIT_ARCH.ch = FIT_ARCH.ch || Object.assign({}, ch0, fitPal(FIT_PAL), { g: PK('#a8acc0'), F: ch0.F, f: ch0.f });
    ARCH.R = FIT_ARCH.R; ARCH.torso = FIT_ARCH.torso; ARCH.head = FIT_ARCH.head; ARCH.ch = FIT_ARCH.ch; const b0 = prRibbon, h0 = castHead; let n = 0;
    prRibbon = function (P, ...a) { if (n++) return b0(P, ...a); fitPanel(CL.fitC, CL.fitD, F.coat, CL.fitC[CL.fitC.length - 1].x * 2); };
    castHead = function (C, G, ...a) { prPart(); b0(CL.fitW2, 1.2, 1.9, F.wrapF, { phase: 2 }); prPart(); b0(CL.fitW, 1.6, 2.5, F.wrap, { phase: 0.7 }); prPart(); prPoly([{ x: G.sR.x - 2.4, y: G.sR.y + 1 }, { x: G.sR.x - 1.8, y: G.sR.y - 4 }, { x: G.sR.x + 1.6, y: G.sR.y - 2.6 }, { x: G.sR.x + 1.4, y: G.sR.y + 1.6 }], F.coat, 0.6); h0(C, G, ...a); };
    try { return d0.call(this, p, st, Object.assign({}, o, { cloth: CL })); } finally { ARCH.R = R0; ARCH.torso = T0; ARCH.head = H0; ARCH.ch = ch0; prRibbon = b0; castHead = h0; }
  };
}

// ---------------------------------------------------------------- CELESTIA: the coat worn as a dress, her hood down
const FIT_HEAL = {
  torso: fitLetters(['...DCc.aSa.cCD..', '..cCDdcaSacdDC..', '..cCddDcMcDdDCc.', '..cCdddDMDdddCc.', '..cCddDMMMDddCc.', '..cCddDMMmDddCc.', '...cCdDMMmDdCc..', '...cCdDDMDDdCc..', '....wWwWWwWWw...', '....WwWWwWWwW...', '....cCdDMmDdC...', '....cCdDMmDdC...', '...cCdDMMmmDdC..', '...cCdDMMmmDdC..']),
  head: ['......2..32.....', '.....12333421...', '....1344235431..', '...134542345431.', '..1245421345542.', '..12454132454431', '.124543333454431', '.124433S3S345431', '.12443SSSSS44431', '.12433SSSSSS4421', '.13443SSSSSSS431', '.1343SSeSSeSS431', '.1342SSiSSiSS431', '.13422aSSSSS2341', '..24311aSSa.1342', '..1341..aa..134.'],
};
{
  const A = ART.healer, d0 = A.draw, c0 = A.cloth;
  A.cloth = function (p, t) { const c = c0.call(this, p, t); if (!Fits.worn('healer')) return c; const G = healRig(p), f = clamp(p.lean / 5, 0, 1); c.fitH = { at: { x: G.headX + 4, y: G.headY + 8 }, dir: 102 + 16 * f, n: 9, seg: 2.5, droop: 0.7, K: 9, Z: 0.44, wave: 1.5 + 3 * f, wf: 2.2 + f, front: 3 }; c.fitC = { at: { x: G.sR.x - 2, y: G.sR.y - 1 }, dir: 104 + 28 * f, n: 5, seg: 2.5, droop: 0.5, K: 9, Z: 0.4, wave: 1.5 + 4 * f, wf: 2.6 + f, front: 3 }; return c; };
  A.draw = function (p, st, o = {}) {
    if (!Fits.worn('healer')) return d0.call(this, p, st, o); fitR(); castRamps(HEAL); const F = FIT.R, R0 = HEAL.R, T0 = HEAL.torso, H0 = HEAL.head, ch0 = HEAL.ch, CL = fitCloth(this, p, o);
    FIT_HEAL.R = FIT_HEAL.R || Object.assign({}, R0, { robe: F.coat, robeF: F.coatF, white: R0.white, gold: { d: FIT.oil[7], m: FIT.oil[1], l: FIT.oil[3], h: FIT.oil[6], sep: FIT.oil[7], rgb: hexRGB('#58e8b4') }, boot: F.boot, leather: F.wrap, lav: F.in, leaf: F.in }); FIT_HEAL.ch = FIT_HEAL.ch || Object.assign({}, ch0, fitPal(FIT_PAL), { W: PK('#8a7f70'), w: PK('#c8bda8'), g: PK('#a8acc0'), M: PK('#ece0c4'), m: PK('#bca888'), 5: PK('#946a48'), 4: PK('#6a4630'), 3: PK('#472c1c'), 2: PK('#2c1a10') });
    HEAL.R = FIT_HEAL.R; HEAL.torso = FIT_HEAL.torso; HEAL.head = FIT_HEAL.head; HEAL.ch = FIT_HEAL.ch; const e0 = prEll, h0 = castHead; let n = 0;
    // her hair down her back, where the hood was; the collar stands up behind her head
    prEll = function (...a) { if (n++) return e0(...a); prPart(); prRibbon(CL.fitH, 2.6, 1.7, R0.hair, { phase: 0.8 }); };
    castHead = function (C, G, ...a) { prPart(); prPoly([{ x: G.sR.x - 3, y: G.sR.y + 2 }, { x: G.sR.x - 3.2, y: G.sR.y - 5.4 }, { x: G.sR.x + 0.6, y: G.sR.y - 3 }, { x: G.sR.x + 2.4, y: G.sR.y + 2.4 }], F.coat, 0.6); fitShine([{ x: G.sR.x - 3.2, y: G.sR.y - 5.4 }, { x: G.sR.x + 0.6, y: G.sR.y - 3 }, { x: G.sR.x + 2.4, y: G.sR.y + 2.4 }], 2); prPart(); prPoly([{ x: G.sL.x + 0.4, y: G.sL.y - 3.4 }, { x: G.sL.x + 2.2, y: G.sL.y - 1 }, { x: G.sL.x, y: G.sL.y + 2.4 }], F.coat, 0.6); h0(C, G, ...a); };
    try { return d0.call(this, p, st, Object.assign({}, o, { cloth: CL })); } finally { HEAL.R = R0; HEAL.torso = T0; HEAL.head = H0; HEAL.ch = ch0; prEll = e0; castHead = h0; }
  };
}

// ---------------------------------------------------------------- SOPHIE: the coat as it is
const FIT_MAGE = { torso: ['..cCDd.K.dDCc...', '..cCDdgKgdDCc...', '.cCdDdvtvdDdCc..', '.cCdDddtvdDddCc.', '.cCddDdtvdDddCc.', '.cCddDdrtdDddCc.', '..cCdDdrtdDdCc..', '..cCdDdrtdDdCc..', '..kKJJXJJJKKk...', '..kKJJJJJKKkk...', '..cCdDdgvdDdCc..', '.cCddDdtvdDddCc.', '.cCddDdtvdDddCc.'].concat(MAGE.torso.slice(13)),
  legs: {
    stand: ['.cCddDdgvdDddCc.', '.cCddDdtvdDddCc.', 'cCdddDdtvdDddCc.', 'cCddDDdtvdDDddCc', 'cCddDDdrtdDDddCc', 'cCddDDdrtvdDddCc', 'cCddDDdrtvdDddCc', 'cCddDDdrtvdDddCc', 'cCddDD.grtgdDdCc', 'cCddDD.rtvtdDdCc', 'cCddDD.qtvq.dDCc', 'tCudCt.qtvq.tCut', '.oOQo...oOQo....', '.oGOo...oGOo....', '.oOOoo..oOOoo...'],
    lunge: ['..cCdDdtvdDddCc...', '.cCddDdtvdDdddCc..', '.cCddDdrtvdDddCCc.', 'cCddDDdrtvdDDddCCc', 'cCddDDgrtvgdDDddCc', 'cCddDDrtvvtdDDddCc', 'cCddDDrtvvtvdDDdCc', 'cCddD.qrtvtrdDDdCc', 'cCddt.qtvvtq.DddCc', 'tCud..qtvq.qt.tCut', 'oOQo..........oOQo', 'oGOoo........oGOoo'],
    sit: MAGE.legs.sit.map(r => r.replace(/g/g, 't').replace(/G/g, 'u').replace(/D/g, 'D')),
  } };
{
  const A = ART.mage, d0 = A.draw, c0 = A.cloth;
  A.cloth = function (p, t) { const c = c0.call(this, p, t); if (!Fits.worn('mage')) return c; const G = mageRig(p), f = clamp(p.lean / 5, 0, 1); c.fitA = { at: { x: G.sR.x - 3, y: G.sR.y + 1 }, dir: 104 + 26 * f, n: 8, seg: 2.6, droop: 0.4, K: 9, Z: 0.4, wave: 2 + 4 * f, wf: 2.3 + f, front: 4 }; return c; };
  A.draw = function (p, st, o = {}) {
    if (!Fits.worn('mage')) return d0.call(this, p, st, o); fitR(); mageChars(); const F = FIT.R, R0 = MAGE.R, T0 = MAGE.torso, L0 = MAGE.legs, ch0 = MAGE.ch, CL = fitCloth(this, p, o);
    FIT_MAGE.R = FIT_MAGE.R || Object.assign({}, R0, { sash: F.rose }); FIT_MAGE.ch = FIT_MAGE.ch || Object.assign({}, ch0, fitPal({ c: FIT_PAL.c, C: FIT_PAL.C, d: FIT_PAL.d, D: FIT_PAL.D, w: FIT_PAL.w, W: FIT_PAL.W, t: '#f2e8d6', u: '#a070ea', g: '#b8ac98' }));
    const hc = FIT_MAGE.ch; MAGE.R = FIT_MAGE.R; MAGE.torso = FIT_MAGE.torso; MAGE.legs = FIT_MAGE.legs; MAGE.ch = hc; const a0 = prArtRot, c1 = prCap, e0 = prEll, p0 = prPart, G = mageRig(p);
    // her arms: sleeves made for somebody with a foot more arm. Her hands don't reach the ends of them
    const cap = (a, b, ra, rb, W) => (W === R0.sleeve || W === R0.far ? c1(a, b, ra * 1.25, rb * 1.45, W === R0.sleeve ? F.coat : F.coatF) : c1(a, b, ra, rb, W));
    prCap = cap; prEll = function (c, rx, ry, W, ...z) {
      if (W === R0.cuff) return; if (W === R0.sleeve || W === R0.far) return e0(c, rx * 1.2, ry * 1.1, W === R0.sleeve ? F.coat : F.coatF, ...z);
      if (W === R0.hand || W === R0.handF) { const near = W === R0.hand, E = near ? G.elR : G.elL, L = Math.hypot(c.x - E.x, c.y - E.y) || 1, u = { x: (c.x - E.x) / L, y: (c.y - E.y) / L }, M = near ? F.coat : F.coatF, q = { x: c.x - u.x * 1.2, y: c.y - u.y * 1.2 }, end = { x: c.x + u.x * 0.8, y: c.y + u.y * 0.8 + 2.6 }; c1(q, end, 3.2, 2.9, M); fitShine([{ x: end.x - 3, y: end.y + 1.2 }, { x: end.x, y: end.y + 2.4 }, { x: end.x + 3, y: end.y + 0.8 }], 2, 3); if (near || p.bo > 0.3) { p0(); e0({ x: c.x + u.x * 2, y: c.y + u.y * 2 + 0.2 }, 0.9, 0.8, W); } return; }
      return e0(c, rx, ry, W, ...z);
    };
    // the collar, up round her ears, under her head
    prArtRot = function (rows, ...z) { const s = G.sR, h = { x: G.headX + 8, y: G.headY + 16 }; p0(); prPoly([{ x: h.x - 7, y: h.y + 5 }, { x: h.x - 7.4, y: h.y - 1.6 }, { x: h.x - 3.6, y: h.y + 1 }, { x: h.x - 2, y: h.y + 5 }], F.coat, 0.6); p0(); prPoly([{ x: h.x + 2, y: h.y + 5 }, { x: h.x + 3, y: h.y + 1 }, { x: h.x + 6.4, y: h.y - 1.2 }, { x: h.x + 6.2, y: h.y + 5 }], F.coat, 0.6); MAGE.ch = ch0; a0(rows, ch0, ...z.slice(1)); p0(); fitShine([{ x: h.x - 7.4, y: h.y - 1.6 }, { x: h.x - 3.6, y: h.y + 1 }], 1); };
    try { return d0.call(this, p, st, Object.assign({}, o, { cloth: CL })); } finally { MAGE.R = R0; MAGE.torso = T0; MAGE.legs = L0; MAGE.ch = ch0; prArtRot = a0; prCap = c1; prEll = e0; }
  };
}

// ---------------------------------------------------------------- the Gate: the Outfit tab's card (js/ui2-gear.js)
// They stand there in it, at ease, the cloth moving, with the light on them
Fits.card = function (who, on, X, Y, W, H, x, y, tw) {
  const g = UI.g, A = who === 'hero' ? ART.heroGC : ART[who], t = App.wall, S = this.S = this.S || {}, id = who + on, v = S[id] = S[id] || { x: 0, y: 0, lift: 0, art: A, st: {}, t0: t, u: { id: 0, kind: who } };
  if (t - (v.last || 0) > 0.3) v.t0 = t; v.last = t; const u = t - v.t0, p = vicPose(who, u), f0 = this.force;
  TK.head(this.label(who, on).toUpperCase(), x, y);
  this.force = { [who]: on }; const wp = Bank.piece(Bank.wornOf(who).weapon); if (wp && WEAPON_LOOKS[wp.id]) Looks.over[who] = wp.id;
  try {
    const live = A.live ? A.live(v, p, u, true) : null, cloth = live ? null : View.clothOf.call(View, v, p, u);
    if (live) GC.hunterFrame(v.st, live.J, heroSwordPal(), live.f, { rim: '#ffd6a8' }); else A.draw(p, v.st, { cloth });
  } finally { this.force = f0; delete Looks.over[who]; }
  const cx = Math.round(X + W / 2 + 2), fy = Y + H - 44, rg = g.createRadialGradient(cx, fy - 50, 4, cx, fy - 50, 74); rg.addColorStop(0, on ? 'rgba(120,150,255,0.24)' : 'rgba(255,190,120,0.2)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(cx - 76, fy - 126, 152, 152);
  uiBox(cx - 32, fy - 2, 64, 3, '#05030a'); g.save(); g.scale(3, 3); sprDraw(g, v.st, Math.round(cx / 3), Math.round(fy / 3), {}); g.restore();
  uiText(this.now(who) === on ? 'Wearing it now.' : 'Space or click: wear it.', x, Y + H - 18, { color: this.now(who) === on ? HY.gold : HY.dim });
};
