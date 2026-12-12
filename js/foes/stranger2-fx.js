'use strict';
// THE STRANGER, FIGHT 1, REBUILT (plan 22 section 2): how it looks. His moves, kit and rules are js/foes/stranger2-moves.js;
// his body is drawn as it always was (js/foes/stranger.js, ksDraw): only new poses, places, effects, sounds, a camera and a
// dark of his own are added here, all wrapped round the old art so the old fight (FIGHTS.strangerOld) still plays.
// Everything is his pale gold light (KS_GLOW), worked from the fight clock and hashed noise (never Math.random), in whole
// pixels with stepped alpha.
//  - Two new pose channels: vgHide (1: the lantern is off his staff: out on its chain, or its flame out in his hand) and
//    vgGrip (1: he holds the staff near its top, as a vaulting pole).
//  - Where a walking move carries him (VG_PLACE): Censer, Vault, Lights Out, Wick, the Last Hymn's walk, his yield.
//  - The kept lanterns (ART.keptlamp): a paper lantern hung in the air over where one of them fell, their ember inside.

// ---------------------------------------------------------------- the lantern off the staff, the grip
// (vgGrip 1: his hand near the staff's top, a vaulting pole; below 0: the staff slid up through his hand, so he holds the
// lantern high with his hand at his chest. His near arm is drawn over his face, so it never goes up past his chin.)
{
  Object.assign(KS_BASE, { vgHide: 0, vgGrip: 0 });
  const rig0 = ksRig;
  // (a pole grip: the hand slides up the staff, so most of it is below the hand)
  ksRig = function (p) {
    const g = p && p.vgGrip ? clamp(p.vgGrip, -1, 1) : 0;
    if (!g) return rig0(p);
    const U = KS_STAFF.up, D = KS_STAFF.down;
    KS_STAFF.up = U - 44 * g; KS_STAFF.down = D + 44 * g;
    try { return rig0(p); } finally { KS_STAFF.up = U; KS_STAFF.down = D; }
  };
  let hide = false;
  const lan0 = ksLantern;
  ksLantern = function (...A) { if (!hide) lan0(...A); };
  const dr0 = ART.stranger.draw;
  ART.stranger.draw = function (p, st, o) { hide = (p.vgHide || 0) > 0.5; try { dr0.call(this, p, st, o); } finally { hide = false; } };
}

// ---------------------------------------------------------------- his new poses
{
  const P = KS_POSES, add = (n, hx, hy, sa, o = {}) => { P[n] = ks(hx, hy, sa, o); };
  add('vgStand', 9, -40, -88, { lg: 0.6 });
  add('bowLow', 9, -36, -84, { lean: 6, tip: 24, drop: 3, lHx: 6, lHy: -40, lg: 0.35 });
  // ---- Censer: the walk out, the staff lifted high; the lantern let out on its chain and whirled; reeled in
  add('csWalk1', 11, -40, -80, { go: 1, lean: 2, sl: 96 });
  add('csWalk2', 11, -40, -80, { go: 1, lean: 2, sl: 100 });
  add('csLet', 15, -54, -92, { lean: -1, tip: -4, lHx: 8, lHy: -42, sl: 90, lg: 0.8, ff: 6, fb: -6 });
  add('csWhirl', 17, -57, -90, { vgGrip: -0.35, lean: 0, tip: -6, drop: 2, ff: 8, fb: -8, lHx: 10, lHy: -44, open: 1, lg: 0.9, vgHide: 1 });
  add('csReel', 16, -55, -90, { vgGrip: -0.4, lean: -1, tip: -2, drop: 1, ff: 6, fb: -6, lHx: 8, lHy: -50, lg: 0.8, vgHide: 1 });
  add('csWalkB1', 10, -40, -86, { go: 1, lean: -1, sl: 80 });
  add('csWalkB2', 10, -40, -86, { go: 1, lean: -1, sl: 84 });
  // ---- Vault: two long strides, the staff planted (hand slid up it), up and over it, the staff swung round, down butt first
  add('vtStride1', 12, -42, -70, { go: 1, lean: 4, sl: 110, ff: 9, fb: -7 });
  add('vtStride2', 13, -46, -50, { go: 1, lean: 6, sl: 125, ff: 11, fb: -9 });
  add('vtPlant', 18, -56, -60, { lean: 5, drop: 4, tip: 4, ff: 12, fb: -10, lHx: 10, lHy: -56, sl: 140, vgGrip: 1 });
  add('vtRise', 18, -58, -80, { lean: -3, tip: -6, ff: 6, fb: -12, lHx: 8, lHy: -62, sl: 150, vgGrip: 1 });
  add('vtApex', 17, -60, -100, { lean: 2, tip: 10, ff: 4, fb: -8, lHx: 6, lHy: -62, sl: 120, vgGrip: 1 });
  add('vtOver', 17, -58, -150, { lean: 3, tip: 12, ff: 6, fb: -6, lHx: 4, lHy: -64, sl: 100, vgGrip: 0.5 });
  add('vtDown', 17, -56, -132, { lean: 6, tip: 12, ff: 8, fb: -6, lHx: 10, lHy: -60, sl: 120, vgGrip: 0.3 });
  add('vtStrike', 12, -48, -122, { lean: 8, tip: 12, drop: 2, ff: 10, fb: -8, lHx: 12, lHy: -50, sl: 150 });
  add('vtLand', 12, -42, -118, { lean: 7, tip: 10, drop: 5, ff: 11, fb: -9, lHx: 12, lHy: -46, sl: 170 });
  add('vtUp', 10, -42, -92, { lean: 1, tip: 2, sl: 100 });
  // ---- Window Light: he turns his face up to the window, the lantern lifted and tipped toward it; the far hand shows them
  add('wlTurn', 9, -44, -96, { lean: -1, tip: -8, sl: 90 });
  add('wlLift', 16, -55, -100, { vgGrip: -0.5, lean: -3, tip: -14, lHx: 6, lHy: -44, lg: 0.85, sl: 80 });
  add('wlTilt', 17, -57, -112, { vgGrip: -0.7, lean: -4, tip: -16, lHx: 6, lHy: -46, lg: 0.95, sl: 62 });
  add('wlTilt2', 17, -57, -120, { vgGrip: -0.7, lean: -5, tip: -18, lHx: 6, lHy: -48, lg: 1, sl: 52 });
  add('wlPour', 17, -56, -104, { vgGrip: -0.7, lean: -1, tip: -10, lHx: 18, lHy: -56, open: 1, lg: 1, sl: 70 });
  add('wlPourF', 16, -55, -98, { vgGrip: -0.6, lean: 0, tip: -6, lHx: 16, lHy: -50, open: 1, lg: 0.9, sl: 84 });
  add('wlLower', 9, -44, -90, { tip: 0, lg: 0.6 });
  // ---- A Kindness: he walks over, holds the lantern out over them, then a hand on their shoulder
  add('knWalk1', 11, -40, -82, { adv: 0.4, go: 1, lean: 2, sl: 96 });
  add('knWalk2', 11, -40, -82, { adv: 0.85, go: 1, lean: 2, sl: 96 });
  add('knArrive', 10, -42, -86, { adv: 1, lean: 1, tip: 6, sl: 90 });
  add('knHold', 18, -54, -58, { vgGrip: -0.3, adv: 1, lean: 4, tip: 14, lg: 1, sl: 90, lHx: 6, lHy: -42 });
  add('knHand', 17, -52, -66, { vgGrip: -0.3, adv: 1, lean: 6, tip: 14, lHx: 16, lHy: -52, open: 1, lg: 0.9 });
  add('knTouch', 16, -50, -70, { vgGrip: -0.3, adv: 1, lean: 8, tip: 16, lHx: 22, lHy: -48, open: 1, lg: 0.8, drop: 2 });
  add('knTouchF', 14, -48, -76, { adv: 1, lean: 6, tip: 18, lHx: 20, lHy: -46, open: 1, lg: 0.7, drop: 2 });
  add('knStand', 10, -42, -86, { adv: 1, lean: 1, tip: 8 });
  add('knBack1', 10, -40, -88, { adv: 0.55, go: 1, lean: -1, sl: 82 });
  add('knBack2', 10, -40, -88, { adv: 0.15, go: 1, lean: -1, sl: 86 });
  // ---- Verse: a breath, the far hand lifted open as he sings, a note sent each way
  add('vsBreath', 9, -42, -88, { lean: -2, tip: -6, lHx: 4, lHy: -46 });
  add('vsSing', 9, -44, -88, { lean: -1, tip: -10, lHx: 14, lHy: -54, open: 1, lg: 0.8 });
  add('vsNoteL', 9, -44, -86, { lean: 1, tip: -4, lHx: 18, lHy: -58, open: 1, lg: 0.9 });
  add('vsNoteR', 9, -44, -90, { lean: -1, tip: -12, lHx: 12, lHy: -64, open: 1, lg: 0.9 });
  add('vsEnd', 9, -42, -88, { tip: 4, lHx: 6, lHy: -42, lg: 0.6 });
  // ---- The Vigil: head bowed; the lantern lifted slowly as high as he can reach, the far hand open under the rising lights
  add('vgStill', 9, -40, -88, { tip: 10, lg: 0.4 });
  add('vgLift1', 15, -52, -90, { vgGrip: -0.3, tip: -2, lg: 0.7, lHx: 8, lHy: -50, open: 1 });
  add('vgLift2', 17, -56, -92, { vgGrip: -0.7, tip: -14, lean: -2, lg: 0.9, lHx: 14, lHy: -62, open: 1 });
  add('vgHigh', 18, -58, -94, { vgGrip: -1, tip: -20, lean: -3, lg: 1, lHx: 18, lHy: -70, open: 1, drop: -1 });
  add('vgHigh2', 18, -58, -90, { vgGrip: -1, tip: -16, lean: -2, lg: 1, lHx: 20, lHy: -66, open: 1 });
  add('vgLower', 9, -46, -88, { tip: 4, lg: 0.6 });
  // ---- Keeping: the lantern held out to one of them; drawn back as the ember comes
  add('kpRaise', 16, -52, -72, { vgGrip: -0.3, lean: 2, lg: 0.8, lHx: 8, lHy: -44 });
  add('kpHold', 19, -54, -50, { vgGrip: -0.4, lean: 4, tip: 4, lg: 1, lHx: 14, lHy: -52, open: 1, ff: 7 });
  add('kpDraw', 15, -54, -64, { vgGrip: -0.4, lean: -2, tip: -2, lg: 1, lHx: 6, lHy: -56, open: 1 });
  add('kpTake', 13, -52, -74, { vgGrip: -0.4, lean: -4, tip: -6, lg: 1, lHx: 0, lHy: -58, drop: 1 });
  add('kpTakeF', 13, -50, -80, { vgGrip: -0.2, lean: -2, tip: -2, lg: 0.9, lHx: 2, lHy: -50 });
  add('kpLower', 9, -44, -88, { lg: 0.6 });
  // ---- Procession: the lantern up to the dark; the far hand lets each lantern down
  add('prRaise', 15, -52, -92, { vgGrip: -0.4, tip: -8, lHx: 10, lHy: -54, open: 1, lg: 0.8 });
  add('prHigh', 18, -57, -94, { vgGrip: -1, tip: -18, lean: -2, lHx: 16, lHy: -70, open: 1, lg: 1 });
  add('prBeat', 18, -57, -90, { vgGrip: -1, tip: -8, lean: 1, lHx: 24, lHy: -56, open: 1, lg: 1 });
  add('prBeat2', 18, -57, -96, { vgGrip: -1, tip: -12, lean: -1, lHx: 20, lHy: -50, open: 1, lg: 1 });
  add('prLower', 9, -46, -88, { lg: 0.6 });
  // ---- Lights Out: the far hand closes the lantern; in the dark, the staff up behind him and swung, the lantern clicking open
  add('ldCup', 10, -48, -80, { lHx: 12, lHy: -62, lean: 1, tip: 4, lg: 0.5 });
  add('ldShut', 10, -48, -80, { lHx: 14, lHy: -64, lean: 1, tip: 6, lg: 0 });
  add('ldStill', 9, -42, -86, { tip: 2, lg: 0, go: 1 });
  add('ldWind', 8, -48, -160, { lean: -4, tip: -6, lg: 0.3, ff: 7, fb: -6 });
  add('ldWind2', 14, -34, 40, { lean: -3, tip: 6, drop: 3, lg: 0.3, ff: 8, fb: -7 });
  add('ldStrike', 15, -38, 8, { lean: 6, tip: 4, drop: 3, lg: 1, ff: 10, fb: -6, sl: 150 });
  add('ldStrike2', 16, -54, -40, { lean: 5, tip: -6, drop: 2, lg: 1, ff: 10, fb: -6, sl: 60 });
  add('ldStrikeF', 13, -36, 20, { lean: 6, tip: 6, drop: 3, lg: 0.4, ff: 10, fb: -6, sl: 170 });
  add('ldOpen', 9, -42, -86, { lg: 0.7 });
  // ---- Wick: a step out, the far hand into the lantern, the flame drawn out long; back, and cracked, twice
  add('wkStep', 11, -42, -80, { go: 1, lean: 3 });
  add('wkOut', 12, -52, -62, { lean: 2, tip: 2, lHx: 14, lHy: -58, lg: 1 });
  add('wkDraw', 10, -48, -82, { lean: -2, tip: -2, lHx: -4, lHy: -58, lg: 0.55 });
  add('wkBack', 10, -46, -84, { lean: -5, tip: -6, lHx: -12, lHy: -70, lEx: -4, lEy: -62, lg: 0.5 });
  add('wkCrack', 10, -44, -84, { lean: 6, tip: 6, drop: 2, lHx: 22, lHy: -48, lg: 0.5, ff: 9, fb: -6 });
  add('wkCrackF', 10, -44, -84, { lean: 5, tip: 6, drop: 2, lHx: 18, lHy: -40, lg: 0.5, ff: 9, fb: -6 });
  add('wkBack2', 10, -46, -84, { lean: -4, tip: -2, lHx: -10, lHy: -40, lg: 0.5 });
  add('wkCrack2', 10, -44, -84, { lean: 6, tip: 0, drop: 2, lHx: 22, lHy: -64, lg: 0.5, ff: 9, fb: -6 });
  add('wkIn', 9, -42, -86, { lHx: 12, lHy: -58, lg: 0.8 });
  // ---- The Last Hymn: a breath, then sung with the lantern high; then he walks among them, looking at each
  add('hyBreath', 9, -42, -88, { tip: -4, lean: -2, lHx: 4, lHy: -48, lg: 0.7 });
  add('hySing', 17, -56, -90, { vgGrip: -0.8, tip: -16, lean: -3, lHx: 14, lHy: -64, open: 1, lg: 1 });
  add('hySing2', 17, -56, -88, { vgGrip: -0.8, tip: -12, lean: -1, lHx: 20, lHy: -60, open: 1, lg: 1 });
  add('hySing3', 17, -56, -92, { vgGrip: -0.8, tip: -18, lean: -3, lHx: 16, lHy: -68, open: 1, lg: 1 });
  add('hyEnd', 9, -44, -88, { tip: 6, lg: 0.7 });
  add('hyWalk1', 11, -40, -82, { go: 1, lean: 1, tip: 8, lg: 0.7 });
  add('hyWalk2', 11, -40, -82, { go: 1, lean: 1, tip: 10, lg: 0.7, sl: 100 });
  add('hyLook', 10, -46, -80, { tip: 16, lean: 3, lg: 0.9, lHx: 8, lHy: -44 });
  add('hyWalk3', 10, -40, -86, { go: 1, lean: -1, tip: 6, lg: 0.7 });
  add('hyWalk4', 10, -40, -86, { go: 1, lean: -1, tip: 4, lg: 0.7, sl: 84 });
  // ---- What the Light Keeps: still; the lantern lifted shut; thrown open as far as it goes; held; the far hand calls them down
  add('ulStill', 9, -40, -88, { tip: 12, lg: 0.3 });
  // (2026-12-10 remake) the staff set down hard; the far arm lifted higher still as the great three are lit; the light
  // gathered back toward him; the lantern pulled in to his chest and shut
  add('ulPlant', 10, -38, -90, { tip: 6, drop: 2, lean: 2, lg: 0.4 });
  add('ulRaise2', 18, -60, -96, { vgGrip: -1, tip: -24, lean: -5, lg: 1, lHx: 8, lHy: -80, open: 1, drop: -3 });
  add('ulGather', 17, -55, -90, { vgGrip: -0.8, tip: -4, lean: 2, lg: 1, lHx: 20, lHy: -58, open: 1, drop: 1 });
  add('ulShut', 12, -48, -84, { vgGrip: -0.3, tip: 10, lean: 4, lg: 0.15, lHx: 12, lHy: -52, drop: 2 });
  add('ulLift', 16, -54, -90, { vgGrip: -0.6, tip: -6, lg: 0.08, lHx: 10, lHy: -62 });
  add('ulOpen', 18, -58, -92, { vgGrip: -1, tip: -18, lean: -3, lg: 1, lHx: 22, lHy: -70, open: 1, drop: -1 });
  add('ulHold', 18, -58, -92, { vgGrip: -1, tip: -14, lean: -2, lg: 1, lHx: 24, lHy: -62, open: 1 });
  add('ulHold2', 18, -58, -90, { vgGrip: -1, tip: -18, lean: -3, lg: 1, lHx: 18, lHy: -72, open: 1 });
  add('ulRaise', 18, -59, -94, { vgGrip: -1, tip: -22, lean: -4, lg: 1, lHx: 12, lHy: -76, open: 1, drop: -2 });
  add('ulCall', 18, -56, -88, { vgGrip: -1, tip: -6, lean: 3, lg: 1, lHx: 26, lHy: -52, open: 1, drop: 2 });
  add('ulCall2', 18, -57, -90, { vgGrip: -1, tip: -10, lean: 1, lg: 1, lHx: 24, lHy: -60, open: 1 });
  add('ulDark', 16, -54, -90, { vgGrip: -0.6, tip: 4, lg: 0.05, lHx: 10, lHy: -60 });
  add('ulLower', 9, -44, -88, { tip: 10, lg: 0.3 });
  // his yield: straightened, then turned away to go
  add('ydUp', 9, -40, -88, { tip: 4, lg: 0.5 });
  add('ydGo', 10, -40, -86, { go: 1, tip: 2, lg: 0.6, fl: 0, sl: 80 });
  for (const n in P) for (const c of ['vgHide', 'vgGrip']) if (P[n][c] === undefined) P[n][c] = 0;
}

// ---------------------------------------------------------------- small helpers
const vgQ = a => Math.round(clamp(a, 0, 1) * 4) / 4;
function vgPx(q, x, y, c, a = 1) { const A = vgQ(a); if (A <= 0) return; q.globalAlpha = A; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
function vgRect(q, x, y, w, h, c, a = 1) { const A = vgQ(a); if (A <= 0) return; q.globalAlpha = A; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); q.globalAlpha = 1; }
function vgLn(q, x0, y0, x1, y1, c, a = 1, step = 1) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step)); for (let i = 0; i <= n; i++) vgPx(q, lerp(x0, x1, i / n), lerp(y0, y1, i / n), c, a); }
// piecewise keys [[t, v, ease], ...]: ease (on the segment into that key) 'lin', 'in', 'out', or smooth
function vgKey(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) {
    const [a, va] = K[i - 1], [b, vb, e] = K[i], s = clamp((t - a) / Math.max(1e-6, b - a), 0, 1);
    return lerp(va, vb, e === 'lin' ? s : e === 'in' ? s * s : e === 'out' ? 1 - (1 - s) * (1 - s) : smooth(s));
  }
  return K[K.length - 1][1];
}
// how far a path of keys has been walked by t (for the stride)
function vgWalked(K, t) { let d = 0; for (let i = 1; i < K.length; i++) { if (t <= K[i - 1][0]) break; d += Math.abs(vgKey(K, Math.min(t, K[i][0])) - K[i - 1][1]); } return d; }
// a point of his rig on the stage (he faces the party: drawn mirrored)
function vgAt(v, P) { const f = v.flip || (v.p && v.p.fl > 0.5); return { x: f ? v.x - P.x : v.x + P.x, y: v.y + (v.lift || 0) + P.y }; }
const vgTv = (V, u) => V.of(u) || u;
const vgMid = (V, u) => { const v = vgTv(V, u); return { x: v.x, y: v.y + (v.lift || 0) - 24 }; };
// a small paper lantern in pixels, at (x, y) its middle: wooden cap and foot, ribbed paper lit from inside
const VG_PAPER = ['#fff8e0', '#ffe8a8', '#d8b874', '#8a6a3a'];
function vgLampPx(q, x, y, lg = 1, s = 1, a = 1, tilt = 0) {
  x = Math.round(x); y = Math.round(y);
  const rx = Math.round(3 * s), ry = Math.round(4 * s), T = lg > 0.4 ? VG_PAPER : ['#8a7a5a', '#6a5a40', '#4a3e2c', '#2a2218'];
  for (let j = -ry; j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2))), ox = Math.round(j * tilt);
    for (let i = -w; i <= w; i++) {
      const lit = (1 - Math.abs(i) / (w + 1)) * (1 - Math.abs(j + 1) / (ry + 1));
      const c = Math.abs(i) === w ? T[3] : i % 3 === 0 && i ? T[2] : lit > 0.55 ? T[0] : lit > 0.25 ? T[1] : T[2];
      vgPx(q, x + i + ox, y + j, c, a);
    }
  }
  const cw = Math.max(1, Math.round(2 * s));
  for (let i = -cw; i <= cw; i++) { vgPx(q, x + i - Math.round(ry * tilt), y - ry - 1, '#3e2c1c', a); vgPx(q, x + i + Math.round(ry * tilt), y + ry + 1, '#3e2c1c', a); }
}
// a bloom of his light: a soft square-stepped glow (three rings of stepped alpha)
function vgBloom(q, x, y, r, a = 1, c = '#fff4cc') {
  for (const [k, al] of [[1, 0.25], [0.66, 0.5], [0.33, 0.75]]) {
    const R = Math.max(1, Math.round(r * k)), A = vgQ(al * a); if (A <= 0) continue;
    q.globalAlpha = A; q.fillStyle = c;
    for (let j = -R; j <= R; j++) { const w = Math.round(R * Math.sqrt(1 - (j / (R + 0.5)) ** 2)); q.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); }
  }
  q.globalAlpha = 1;
}
// a music note in pixels (head, stem, flag), s: 1 or 2
function vgNotePx(q, x, y, a = 1, s = 1, T = KS_GLOW) {
  const N = (i, j, c) => vgRect(q, Math.round(x) + i * s, Math.round(y) + j * s, s, s, c, a);
  N(0, 0, T[0]); N(1, 0, T[1]); N(-1, 0, T[2]); N(0, 1, T[2]); N(1, 1, T[2]); N(-1, -1, T[2]); N(0, -1, T[1]);
  N(1, -1, T[1]); N(1, -2, T[2]); N(1, -3, T[2]); N(1, -4, T[1]); N(2, -4, T[1]); N(3, -3, T[2]);
}

// ---------------------------------------------------------------- the beat cue: a gold ring closing on whoever is next
// Every party-wide move: each fighter's hit is shown 0.9 s ahead by a ring on the floor round them, closing, still for its
// last quarter second; a small gold cross on them as it lands.
const VG_CUE = 0.9;
FX_FLOOR.add('vgCueF');
FX_KINDS.vgCueF = function (q, e) {
  const { x, y } = e, k = clamp(e.k / 0.72, 0, 1), r = lerp(22, 9, smooth(k)), n = Math.round(r * 6), a = 0.35 + 0.6 * e.k;
  for (let i = 0; i < n; i++) { const an = i / n * TAU; const cx = x + Math.cos(an) * r, cy = y + Math.sin(an) * r * 0.36; vgPx(q, cx, cy + 1, '#140c04', a * 0.6); vgPx(q, cx, cy, e.k > 0.85 ? '#ffffff' : i % 3 ? '#ffd98a' : '#fff4cc', a); }
};
function vgCue(a, t, lead = VG_CUE, only) {
  for (const b of a.blows) {
    if (b.grade || !b.tgt || b.tgt.down || (only && !only(b)) || t < b.L - lead || t >= b.L + 0.02) continue;
    Fx.kind('vgCueF', { x: Math.round(b.tgt.x), y: Math.round(b.tgt.y), k: clamp((t - (b.L - lead)) / lead, 0, 1), t0: t, life: 1 / 30 });
  }
}

// ---------------------------------------------------------------- effects
// the lantern on its chain (Censer), drawn in front of him (behind him it is drawBack's), with its trail
FX_KINDS.vgCensF = function (q, e) {
  // its trail: an arc of its light behind it, two pixels thick, fading in steps
  let P0 = { x: e.x, y: e.y };
  e.trail.forEach((P, i) => { const a = 0.85 - i * 0.08; vgLn(q, P0.x, P0.y, P.x, P.y, i < 3 ? '#fff4cc' : '#ffd98a', a); vgLn(q, P0.x, P0.y + 1, P.x, P.y + 1, '#d8a040', a * 0.7); P0 = P; });
  vgLn(q, e.hx, e.hy, e.x, e.y - 7, '#b0b0ba', 1); vgLn(q, e.hx + 1, e.hy, e.x + 1, e.y - 7, '#4a4a56', 0.75);
  vgBloom(q, e.x, e.y, 10, 0.6);
  vgLampPx(q, e.x, e.y, 1, 1.5);
};
// the coloured light down out of a window onto one of them: hard edges, stepped dither, held still in its last quarter second
const VG_HARM_COL = { sleep: ['#e8f0ff', '#8fb0ff', '#4a5ab8'], burn: ['#fff0e0', '#ff7a5a', '#a8302a'], poison: ['#f0ffe0', '#7ad86a', '#2e7a2a'], silence: ['#f4eeff', '#b88aff', '#5a3a9a'] };
FX_KINDS.vgShaftF = function (q, e, u, dt, t) {
  const C = VG_HARM_COL[e.harm] || VG_HARM_COL.sleep, grow = clamp((t - e.t0) / Math.max(0.01, e.L - 0.25 - e.t0), 0, 1), after = t - e.L;
  const k = after < 0 ? smooth(grow) : 1, fade = after < 0 ? 1 : 1 - clamp(after / 0.5, 0, 1);
  if (fade <= 0) return;
  const top = { x: e.wx, y: 150 }, bot = { x: e.x, y: e.y }, H = bot.y - top.y, w0 = 12 * k + 2, w1 = after < 0 ? 4 + 9 * k : 13 + after * 10;
  for (let j = 0; j <= H * Math.min(1, k * 1.4); j++) {
    const s = j / H, cx = lerp(top.x, bot.x, s), w = Math.round(lerp(w0, w1, s));
    for (let i = -w; i <= w; i++) {
      const edge = Math.abs(i) >= w - 1, d = hash2(Math.round(cx + i), j, 7711) < (edge ? 0.9 : 0.42);
      if (!d) continue;
      vgPx(q, cx + i, top.y + j, edge ? C[1] : Math.abs(i) < w * 0.3 ? C[0] : C[1], (edge ? 0.75 : 0.45) * fade);
    }
  }
  // the window itself lit in the colour: its pointed arch
  const W = typeof ABBEY !== 'undefined' ? ABBEY.win : { yS: 104, hw: 19, R: 40, yB: 176 }, wa = (after < 0 ? 0.4 + 0.5 * k : 0.9) * fade;
  for (let y = W.yS; y <= W.yB; y++) {
    const yy = y - W.yS, w = yy < 24 ? Math.round(Math.sqrt(Math.max(0, W.R * W.R - (W.R - yy) * (W.R - yy))) - (W.R - W.hw)) : W.hw;
    for (let x = -Math.max(0, w) + 2; x <= Math.max(0, w) - 2; x++) if (hash2(x, y, 7713) < 0.55) vgPx(q, e.wx + x, y, (x + y) % 5 ? C[1] : C[0], wa * 0.7);
  }
};
// his light thrown up to the window (Window Light's lift): a gold thread running up
FX_KINDS.vgThreadF = function (q, e, u, dt) {
  const reach = clamp(u / 0.4, 0, 1), fade = 1 - clamp((u - 0.75) / 0.25, 0, 1), n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 2);
  for (let i = 0; i <= n * reach; i++) {
    const s = i / n, w = Math.sin(s * 8 + dt * 7) * (e.wob || 1);
    vgPx(q, lerp(e.x0, e.x1, s) + w, lerp(e.y0, e.y1, s), (i + Math.floor(dt * 30)) % 6 ? (e.c || KS_GLOW[2]) : KS_GLOW[0], 0.9 * fade);
  }
};
// a pour of light from the lantern over one of them (A Kindness): a cone, its pool on the floor, motes falling in it
FX_KINDS.vgPourF = function (q, e, u, dt) {
  const k = smooth(clamp(u / 0.3, 0, 1)) * (1 - smooth(clamp((u - 0.75) / 0.25, 0, 1)));
  if (k <= 0.05) return;
  const H = e.y1 - e.y0;
  for (let j = 0; j <= H; j++) { const w = Math.round(2 + (e.w - 2) * (j / H)), x = lerp(e.x0, e.x1, j / H); for (let i = -w; i <= w; i++) if (hash2(Math.round(x + i), j, 7721) < (Math.abs(i) >= w - 1 ? 0.8 : 0.35)) vgPx(q, x + i, e.y0 + j, Math.abs(i) < w * 0.4 ? '#fff8e0' : '#ffe8a8', 0.5 * k); }
  for (let i = 0; i < 12; i++) { const ph = (dt * 0.8 + hash2(i, e.seed, 1)) % 1; vgPx(q, e.x1 + (hash2(i, e.seed, 2) - 0.5) * e.w * 1.6, lerp(e.y0, e.y1, ph), KS_GLOW[ph > 0.6 ? 0 : 1], k); }
  for (let i = -e.w - 4; i <= e.w + 4; i++) vgPx(q, e.x1 + i, e.y1, '#fff4cc', 0.5 * k * (1 - Math.abs(i) / (e.w + 5)));
};
// a note of his song, flown on an arc from (x0, y0) to (x1, y1), arriving as life ends
FX_KINDS.vgNoteF = function (q, e, u) {
  const k = smooth(u), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - Math.sin(k * Math.PI) * (e.arc || 22);
  for (let i = 1; i < 6; i++) { const kk = smooth(Math.max(0, u - i * 0.035)); vgPx(q, lerp(e.x0, e.x1, kk), lerp(e.y0, e.y1, kk) - Math.sin(kk * Math.PI) * (e.arc || 22), i < 3 ? KS_GLOW[1] : KS_GLOW[2], 0.8 - i * 0.13); }
  vgBloom(q, x, y - 2, 5, 0.35);
  vgNotePx(q, x, y, 1, e.s || 2, e.T || KS_GLOW);
};
// a small lantern rising (the Vigil's, the yield's): from (x, y0) up and away, swaying, its light stepping up and down
FX_KINDS.vgRiseLampF = function (q, e, u, dt) {
  const y = lerp(e.y0, e.y1, easeIn(clamp(u * 1.1, 0, 1)) * 0.6 + u * 0.4), x = e.x + Math.sin(dt * 1.7 + e.ph) * 3;
  const a = clamp(dt / 0.25, 0, 1) * (1 - clamp((u - 0.8) / 0.2, 0, 1));
  vgBloom(q, x, y, 5, 0.3 * a);
  vgLampPx(q, x, y, 1, e.s || 0.7, a);
};
// many small lanterns rising off the floor across the hall
FX_KINDS.vgRiseFieldF = function (q, e, u, dt) {
  for (let i = 0; i < e.n; i++) {
    const st = hash2(i, e.seed, 1) * e.spread, life = 2.2 + hash2(i, e.seed, 2) * 1.6, s = dt - st;
    if (s < 0 || s > life) continue;
    const k = s / life, x0 = e.x0 + hash2(i, e.seed, 3) * (e.x1 - e.x0), y0 = e.y + hash2(i, e.seed, 4) * 50 - 20;
    const x = x0 + Math.sin(s * 1.4 + i) * 4, y = y0 - k * k * 30 - k * (y0 - 10), a = clamp(s / 0.3, 0, 1) * (1 - clamp((k - 0.8) / 0.2, 0, 1));
    const d = hash2(i, e.seed, 5), sc = 0.35 + d * d * 0.9;          // (depth: most far and small, a few near and big)
    if (sc < 0.5) { vgPx(q, x, y, '#fff4cc', a * 0.8); vgPx(q, x, y + 1, '#ffd98a', a * 0.8); vgPx(q, x, y - 1, '#d8a040', a * 0.5); }
    else { if (sc > 0.8) vgBloom(q, x, y, 4 + sc * 4, 0.3 * a); vgLampPx(q, x, y, 1, sc, a); }
  }
};
// a lantern let down out of the dark on its cord (Procession, the ultimate), landing on one of them at life's end;
// e.spin: it comes down on a slow spiral instead of straight
FX_KINDS.vgDropF = function (q, e, u, dt) {
  const k = e.spin ? smooth(u) : u * 0.45 + easeIn(u) * 0.55, sp = e.spin ? (1 - k) * e.spin : 0, an = dt * 3 + e.ph;
  const x = e.x + Math.cos(an) * sp, y = lerp(e.y0, e.y1, k) + Math.sin(an) * sp * 0.3;
  if (!e.spin) for (let s = 1; s < 70; s += 2) { const cy = y - 6 - s; if (cy < -8) break; vgPx(q, x + Math.sin(s * 0.3 + u * 6) * 0.6, cy, '#4a4a56', 0.8); }
  else for (let i = 1; i < 6; i++) { const t2 = dt - i * 0.05, kk = smooth(clamp(t2 / Math.max(0.01, e.life), 0, 1)), s2 = (1 - kk) * e.spin, a2 = t2 * 3 + e.ph; vgPx(q, e.x + Math.cos(a2) * s2, lerp(e.y0, e.y1, kk) + Math.sin(a2) * s2 * 0.3, '#ffd98a', 0.6 - i * 0.1); }
  vgBloom(q, x, y, 6 * (e.s || 1), 0.4);
  vgLampPx(q, x, y, 1, e.s || 1);
};
// his ultimate: every lantern in the hall coming down at once in one slow spiral round them, the near ones big, the far
// ones specks; at e.out the light goes out of all of them together, and they hang there dark a moment before they fade
FX_KINDS.vgSpiralF = function (q, e, u, dt) {
  const out = e.t0 + dt - e.out;
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, 611), st = h(1) * 0.5, s = dt - st; if (s < 0) continue;
    const k = Math.min(1, s / (e.dur - st)), an = h(2) * 6.283 + s * (0.5 + 0.4 * h(3)) + k * 2.2, rad = lerp(260 + 80 * h(4), 40 + 60 * h(5), smooth(k));
    const x = e.x + Math.cos(an) * rad, y = lerp(6 + 60 * h(6), e.y - 40 - 50 * h(7), k * k * 0.4 + k * 0.6) + Math.sin(an) * rad * 0.18, d = h(8);
    if (out > 0) { if (out > 0.9) continue; const a = 1 - out / 0.9; vgPx(q, x, y, '#4a3e2c', a); if (d > 0.6) vgLampPx(q, x, y, 0, 0.4 + (d - 0.6) * 1.2, a); continue; }
    const a = clamp(s / 0.4, 0, 1);
    if (d < 0.55) { vgPx(q, x, y, '#fff4cc', a); vgPx(q, x, y + 1, '#ffd98a', a * 0.75); }
    else { const sc = 0.4 + (d - 0.55) * 1.4; if (d > 0.88) vgBloom(q, x, y, 4 + sc * 4, 0.3 * a); vgLampPx(q, x, y, 1, sc, a); }
  }
};
// the pool of light on the floor where a lantern will land (the warning: its shape, growing, still in its last quarter second)
FX_FLOOR.add('vgPoolF');
FX_KINDS.vgPoolF = function (q, e, u, dt, t) {
  const k = clamp((t - e.t0) / Math.max(0.01, e.life - 0.25), 0, 1), rx = Math.round(4 + (e.r || 16) * smooth(k)), ry = Math.max(1, Math.round(rx * 0.3));
  for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); for (let i = -w; i <= w; i++) vgPx(q, e.x + i, e.y + j, Math.abs(i) >= w - 1 ? '#fff4cc' : '#ffd98a', (Math.abs(i) >= w - 1 ? 0.8 : 0.35) * (0.4 + 0.6 * k)); }
};
// an ember drawn out of someone on a thread (Keeping), or up into a kept lantern: e.k 0..1 along the line (set per frame)
FX_KINDS.vgEmberF = function (q, e, u, dt) {
  const k = e.k != null ? e.k : smooth(u), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - Math.sin(k * Math.PI) * (e.arc || 0);
  if (e.thread) { const n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 2); for (let i = 0; i <= n; i++) { const s = i / n; if (hash2(i, Math.floor(dt * 20), 7731) < 0.55) vgPx(q, lerp(e.x0, e.x1, s) + Math.sin(s * 10 + dt * 9) * (e.tight ? 0.4 : 1.6), lerp(e.y0, e.y1, s), (i + Math.floor(dt * 24)) % 5 ? '#ffd98a' : '#ffffff', e.ta || 0.7); } }
  const C = e.col || '#ff9a3a';
  vgBloom(q, x, y, 5, 0.55, C);
  vgRect(q, x - 1, y - 1, 3, 3, C); vgPx(q, x, y, '#ffffff'); vgPx(q, x, y - 2, '#fff4cc', 0.75);
};
// the whip of light (Wick): from the hand (x0, y0) along a curve to its tip, a white core in gold, the crack at the tip
FX_KINDS.vgWhipF = function (q, e) {
  const P = e.pts;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], w = i < P.length * 0.6 ? 1 : 0;
    vgLn(q, a.x, a.y, b.x, b.y, KS_GLOW[2], 0.85);
    if (w) { vgLn(q, a.x, a.y - 1, b.x, b.y - 1, KS_GLOW[3], 0.5); vgLn(q, a.x, a.y + 1, b.x, b.y + 1, KS_GLOW[1], 0.75); }
    if (i % 2 === 0) vgLn(q, a.x, a.y, b.x, b.y, '#ffffff', 0.75);
  }
  const T = P[P.length - 1];
  vgBloom(q, T.x, T.y, 4, 0.5);
  if (e.crack) { for (let d = -5; d <= 5; d++) { vgPx(q, T.x + d, T.y, '#ffffff', 1 - Math.abs(d) / 6); vgPx(q, T.x, T.y + d, '#ffffff', 1 - Math.abs(d) / 6); } vgBloom(q, T.x, T.y, 12, 0.6); }
};
// a lantern bursting (kept lantern broken): paper shreds and gold sparks
FX_KINDS.vgShredF = function (q, e, u, dt) {
  for (let i = 0; i < 18; i++) {
    const an = hash2(i, e.seed, 1) * TAU, sp = 30 + hash2(i, e.seed, 2) * 60, x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt * 0.8 + 40 * dt * dt;
    vgPx(q, x, y, i % 3 ? '#fff0c0' : '#d8b874', 1 - u); if (i % 2) vgPx(q, x + 1, y, '#8a6a3a', 1 - u);
  }
};
// the dark taken in: a gold ring shrinking to a point (the light going out of all of them, his ultimate's end)
FX_KINDS.vgShutF = function (q, e, u) {
  const r = Math.round((e.r || 30) * (1 - easeIn(u)) + 1), n = Math.round(r * 6);
  for (let i = 0; i < n; i++) { const an = i / n * TAU; vgPx(q, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.9, i % 4 ? KS_GLOW[2] : KS_GLOW[0], 0.9); }
};

// ---------------------------------------------------------------- (v0.89.1, plan 43, sheet C12) the user's lantern sheet
// His light in the sheet's four steps, and it always starts on the lantern. Gather: vgHaloF, the lantern swelling bright,
// rings of its light stepping out round it and a white heart as it peaks. Travel: what he sends flies with a soft smoky
// trail of light behind it (vgTrailF, used by the rising and falling lanterns). Impact: vgRingF, a bloom on them with rings
// of light in chunky steps going out one after another (white, gold, then brown), and short arcs either side of each, like
// a bell's sound. After: vgAfterF, a pool of light on the floor, shrinking, and embers rising out of it and drifting off.
const VG_RING = ['#ffffff', '#fff4cc', '#ffd98a', '#d8a040', '#8a5a20', '#3e2810'];
// a shorter set of tones (a harm's three) stretched to six: white first, its own colours, then its darkest twice
const vgTones = T => !T ? VG_RING : T.length >= 6 ? T : T[0] === '#ffffff' ? T.concat(Array(6 - T.length).fill(T[T.length - 1])) : ['#ffffff'].concat(T, Array(Math.max(0, 5 - T.length)).fill(T[T.length - 1])).slice(0, 6);
// the lantern swelling while he gathers, from 'from' to its peak, gone by 'end' (call each frame from a move's effects)
function vgHalo(V, a, t, from, peak, end, T) {
  if (t < from || t > end) return;
  const v = vgTv(V, a.actor), L = ksLampAt(v), k = t < peak ? smooth((t - from) / Math.max(0.05, peak - from)) : 1 - smooth((t - peak) / Math.max(0.05, end - peak));
  Fx.kind('vgHaloF', { x: L.x, y: L.y, k, t: t, T, t0: t - 0.001, life: 0.034 });
}
// the lantern swelling (drawn each frame on the lantern): e: x, y, k (0..1)
FX_KINDS.vgHaloF = function (q, e) {
  const k = clamp(e.k, 0, 1), T = vgTones(e.T);
  if (k <= 0.03) return;
  vgBloom(q, e.x, e.y, 8 + 14 * k, 0.35 + 0.4 * k, T[1]);
  // the rings stepping out from it: three at once, each moving out and dimming, chunky (two pixels, broken)
  for (let i = 0; i < 3; i++) {
    const ph = ((e.t || 0) * 0.9 + i / 3) % 1, r = 7 + (10 + 14 * k) * ph, n = Math.round(r * 5), a = k * (1 - ph) * 0.9;
    for (let j = 0; j < n; j++) { if (j % 7 === 6) continue; const an = j / n * TAU; vgRect(q, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r, 2, 1, ph < 0.4 ? T[1] : ph < 0.7 ? T[2] : T[3], a); }
  }
  if (k > 0.6) { const c = Math.round(1 + 2 * (k - 0.6) / 0.4); vgRect(q, e.x - c, e.y - c, 2 * c + 1, 2 * c + 1, '#ffffff', 0.75); }
};
// a struck one: e: x, y (their middle), s (how big), T (tones, the window's colour or his gold), seed
FX_KINDS.vgRingF = function (q, e, u, dt) {
  const s = e.s || 1, T = vgTones(e.T), tq = Math.floor(dt * 30);
  if (dt < 0.14) { vgBloom(q, e.x, e.y, (16 + 10 * s) * (1 - dt / 0.14) + 4, 1, T[0] === '#ffffff' ? T[1] : T[0]); vgRect(q, e.x - 2, e.y - 2, 5, 5, '#ffffff', 1 - dt / 0.14); }
  else if (u < 0.6) vgBloom(q, e.x, e.y, 10 * s, 0.6 * (1 - u / 0.6), T[1]);
  for (let i = 0; i < 3; i++) {
    const st = i * 0.07, k = clamp((dt - st) / Math.max(0.05, e.life - st), 0, 1); if (dt < st || k >= 1) continue;
    const r = (6 + (18 + 8 * i) * s * easeOut(k)), n = Math.max(8, Math.round(r * 4)), a = 1 - k * k, c = k < 0.3 ? T[0] : k < 0.6 ? T[1] || T[0] : T[2] || T[1];
    for (let j = 0; j < n; j++) {
      const an = j / n * TAU; if ((j + i * 3) % 9 === 8) continue;
      const X = e.x + Math.cos(an) * r, Y = e.y + Math.sin(an) * r * 0.9;
      vgRect(q, X, Y, 2, 2, c, a); if (i === 0 && k < 0.5) vgPx(q, X, Y + 2, T[3] || T[2], a * 0.5);
    }
    // the bell's arcs either side, a step ahead of the ring
    for (const sd of [-1, 1]) for (let j = -4; j <= 4; j++) { const an = j * 0.09, rr = r + 6 + 3 * i; vgRect(q, e.x + sd * Math.cos(an) * rr, e.y + Math.sin(an) * rr, 1, 2, i ? (T[2] || T[1]) : T[1], a * 0.75); }
  }
  void tq;
};
// after: e: x, y (the floor), w (half its width), seed. A pool of light shrinking; embers rising out of it, drifting, going out
FX_KINDS.vgAfterF = function (q, e, u, dt) {
  const w = Math.round(e.w * (1 - u * 0.7)), T = vgTones(e.T);
  for (let j = -2; j <= 2; j++) { const ww = Math.round(w * Math.sqrt(1 - (j / 2.5) ** 2)); vgRect(q, e.x - ww, e.y + j, ww * 2 + 1, 1, Math.abs(j) < 1 ? T[1] : T[2], (1 - u) * (Math.abs(j) < 1 ? 0.6 : 0.35)); }
  for (let i = 0; i < 16; i++) {
    const st = hash2(i, e.seed, 1301) * 0.4, s2 = dt - st; if (s2 < 0) continue;
    const lf = 0.7 + 0.8 * hash2(i, e.seed, 1302), k = s2 / lf; if (k >= 1) continue;
    const x = e.x + (hash2(i, e.seed, 1303) - 0.5) * e.w * 1.6 + Math.sin(s2 * 4 + i) * 3 * k, y = e.y - 2 - s2 * (24 + 30 * hash2(i, e.seed, 1304));
    const big = hash2(i, e.seed, 1305) < 0.35 && k < 0.5, c = k < 0.3 ? T[0] : k < 0.65 ? T[2] : T[3];
    if (Math.floor(dt * 15 + i) % 5 === 0 && k > 0.5) continue;          // (flickering out)
    vgRect(q, x, y, big ? 2 : 1, big ? 2 : 1, c, 1 - k * 0.6);
  }
};
// a smoky trail of light behind something flying: e: pts (newest first), T
FX_KINDS.vgTrailF = function (q, e) {
  const P = e.pts, T = vgTones(e.T);
  for (let i = 0; i < P.length - 1; i++) {
    const k = i / (P.length - 1), a = P[i], b = P[i + 1], wob = Math.sin(i * 0.9 + (e.ph || 0)) * 1.5 * k;
    vgLn(q, a.x + wob, a.y, b.x + wob, b.y, k < 0.3 ? T[2] : k < 0.65 ? T[3] : T[4], 0.75 * (1 - k));
    if (i % 2 === 0) vgLn(q, a.x - wob, a.y + 2, b.x - wob, b.y + 2, T[4], 0.5 * (1 - k));
  }
};
// a hit, in the sheet's shape: the rings on them, and the light pooled on the floor under them with embers rising
function vgStrike(V, u, T, o = {}) {
  const P = vgMid(V, u), tv = vgTv(V, u);
  Fx.kind('vgRingF', { x: P.x, y: P.y, s: o.s || 1, T: o.T, t0: T, life: o.life || 0.45 });
  Fx.kind('vgAfterF', { x: P.x, y: tv.y + 1, w: Math.round(12 * (o.s || 1)), T: o.T, seed: Math.round(T * 30) % 97 + (u.id || 0), t0: T + 0.05, life: 1.3 });
}
// ---------------------------------------------------------------- his voice: a hum, paper, chain, glass and light
Object.assign(SOUNDS, {
  // the staff through the air
  vgSwish(S, t) { S.swish(t, { dur: 0.36, f0: 240, fp: 1200, f1: 460, q: 1.2, gain: 0.15, peak: 0.82, pan: 0.4 }); },
  // the lantern on its chain going round: the chain's whir rising to the pass, the paper rushing by
  vgChainWhir(S, t) {
    S.swish(t, { dur: 0.5, f0: 300, fp: 1800, f1: 600, q: 1.6, gain: 0.12, peak: 0.84, pan: 0.5 });
    for (let i = 0; i < 6; i++) S.burst(t + 0.12 + i * 0.045, { dur: 0.02, f: 3400 - i * 160, type: 'bandpass', gain: 0.04 });
    S.ring(t + 0.42, { f: 990, dur: 0.5, gain: 0.04, parts: [1, 2.76], vary: 0.004 });
  },
  // the vault: the air going past as he comes down, and the staff's butt landing
  vgVaultFall(S, t) { S.swish(t, { dur: 0.4, f0: 180, fp: 900, f1: 300, q: 1, gain: 0.18, peak: 0.88, pan: 0.3 }); S.thump(t + 0.36, { f0: 130, f1: 50, dur: 0.32, gain: 0.32 }); S.burst(t + 0.36, { dur: 0.03, f: 2600, type: 'highpass', gain: 0.1 }); },
  vgPlant(S, t) { S.thump(t, { f0: 160, f1: 70, dur: 0.18, gain: 0.18 }); S.burst(t, { dur: 0.02, f: 3000, type: 'highpass', gain: 0.07 }); },
  // window light: the glass singing as the light goes through it
  vgGlass(S, t) {
    S.tone(t, 0.9, { type: 'sine', f0: 784, f1: 1175, gain: 0.04, attack: 0.6 });
    for (let i = 0; i < 4; i++) S.ring(t + 0.6 + i * 0.09, { f: 1568 * [1, 1.26, 1.5, 2][i], dur: 0.9, gain: 0.03, parts: [1, 2.76, 5.4], vary: 0.003 });
    S.ring(t + 0.95, { f: 1046, dur: 1.4, gain: 0.06, parts: [1, 2.32, 4.1], vary: 0.003 });
  },
  // a hand on the shoulder: a breath out, a hush
  vgHush(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 900, f1: 400, q: 1.2, gain: 0.07, attack: 0.3 }); S.tone(t + 0.4, 0.8, { type: 'sine', f0: 392, f1: 330, gain: 0.05, attack: 0.1 }); },
  vgPour(S, t) { S.tone(t, 1.0, { type: 'sine', f0: 523, f1: 784, gain: 0.04, attack: 0.4 }); for (let i = 0; i < 3; i++) S.ring(t + 0.3 + i * 0.14, { f: 2093 + i * 262, dur: 0.6, gain: 0.025, parts: [1, 2.76], vary: 0.004 }); },
  // a sung note arriving (n: which one)
  vgNote(S, t, n) { const f = [523, 659, 784, 698][((n || 0) % 4)]; S.tone(t + 0.5, 0.5, { type: 'triangle', f0: f, f1: f, gain: 0.06, attack: 0.08, air: 0.3 }); S.ring(t + 0.9, { f: f * 2, dur: 0.6, gain: 0.03, parts: [1, 2.76], vary: 0.004 }); },
  vgSing(S, t) { S.tone(t, 1.2, { type: 'triangle', f0: 392, f1: 392, gain: 0.05, attack: 0.3, air: 0.4 }); S.tone(t, 1.2, { type: 'sine', f0: 587, f1: 587, gain: 0.03, attack: 0.4 }); },
  // the Vigil: a low held chord as the light goes, the rush of the lanterns going up, and a soft bell on each beat
  vgVigilHush(S, t) { S.tone(t, 2.4, { type: 'sine', f0: 131, f1: 131, gain: 0.07, attack: 1.0 }); S.tone(t, 2.4, { type: 'sine', f0: 196, f1: 196, gain: 0.04, attack: 1.2 }); },
  vgVigilRise(S, t) { S.noise(t, 2.4, { filter: 'bandpass', f0: 300, f1: 2400, q: 0.8, gain: 0.07, attack: 1.2 }); for (let i = 0; i < 10; i++) S.ring(t + 0.4 + i * 0.19, { f: 1318 + (i % 4) * 196, dur: 0.8, gain: 0.02, parts: [1, 2.76], vary: 0.004 }); },
  vgRiseBeat(S, t) { S.ring(t + 0.6, { f: 784, dur: 1.4, gain: 0.07, parts: [1, 2.32, 3.9], vary: 0.003 }); S.tone(t + 0.1, 0.5, { type: 'sine', f0: 392, f1: 784, gain: 0.03, attack: 0.3 }); },
  // Keeping: a thin high note pulled tight, and the snap as it comes free (or doesn't)
  vgKeepDraw(S, t) { S.tone(t, 2.0, { type: 'sine', f0: 660, f1: 990, gain: 0.04, attack: 1.2 }); S.tone(t + 0.6, 1.4, { type: 'triangle', f0: 1320, f1: 1480, gain: 0.02, attack: 0.8 }); S.burst(t + 2.0, { dur: 0.03, f: 4000, type: 'highpass', gain: 0.1 }); },
  vgKeepIn(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 330, f1: 880, gain: 0.06, attack: 0.3 }); S.ring(t + 0.6, { f: 1175, dur: 1.2, gain: 0.05, parts: [1, 2.32], vary: 0.003 }); },
  vgShatter(S, t) { S.burst(t, { dur: 0.08, f: 3000, type: 'bandpass', gain: 0.16 }); S.noise(t, 0.4, { filter: 'highpass', f0: 2400, f1: 1200, q: 0.8, gain: 0.08, attack: 0.005 }); S.ring(t + 0.05, { f: 784, dur: 1.2, gain: 0.06, parts: [1, 2.01, 3], vary: 0.004 }); S.tone(t + 0.1, 0.8, { type: 'sine', f0: 392, f1: 784, gain: 0.05, attack: 0.1 }); },
  vgGoneDark(S, t) { S.tone(t, 1.2, { type: 'sine', f0: 392, f1: 131, gain: 0.06, attack: 0.05 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 900, f1: 200, q: 0.7, gain: 0.05, attack: 0.05 }); },
  // a lantern let down landing in a bloom
  vgBloom(S, t) { S.swish(t + 0.6, { dur: 0.8, f0: 200, fp: 900, f1: 400, q: 1, gain: 0.06, peak: 0.9, pan: 0.3 }); S.ring(t + 1.4, { f: 659, dur: 1.2, gain: 0.07, parts: [1, 2.32, 3.9], vary: 0.003 }); S.thump(t + 1.4, { f0: 120, f1: 60, dur: 0.25, gain: 0.16 }); },
  vgBigBloom(S, t) { S.swish(t + 0.8, { dur: 1.2, f0: 120, fp: 700, f1: 300, q: 0.9, gain: 0.1, peak: 0.95, pan: 0.5 }); S.ring(t + 2.0, { f: 330, dur: 2.4, gain: 0.1, parts: [1, 2.0, 2.4, 3.0], vary: 0.003 }); S.thump(t + 2.0, { f0: 90, f1: 40, dur: 0.45, gain: 0.3 }); S.burst(t + 2.0, { dur: 0.04, f: 2400, type: 'highpass', gain: 0.1 }); },
  // Lights Out: the lantern shut, and the click of it opening on each blow
  vgShut(S, t) { S.burst(t, { dur: 0.04, f: 1600, type: 'bandpass', gain: 0.12 }); S.tone(t, 0.5, { type: 'sine', f0: 330, f1: 110, gain: 0.05, attack: 0.02 }); },
  vgClick(S, t) { S.burst(t, { dur: 0.015, f: 3800, type: 'bandpass', gain: 0.14 }); S.swish(t + 0.06, { dur: 0.3, f0: 260, fp: 1300, f1: 500, q: 1.2, gain: 0.15, peak: 0.85, pan: 0.4 }); S.thump(t + 0.36, { f0: 120, f1: 50, dur: 0.2, gain: 0.2 }); },
  vgStep(S, t) { S.burst(t, { dur: 0.05, f: 500, f1: 180, type: 'lowpass', gain: 0.05 }); },
  // Wick: the flame drawn out with a hiss, the crack of the whip
  vgDrawFlame(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 800, f1: 2600, q: 1.4, gain: 0.07, attack: 0.3 }); S.tone(t, 0.6, { type: 'sine', f0: 440, f1: 880, gain: 0.03, attack: 0.3 }); },
  vgCrack(S, t) { S.swish(t, { dur: 0.36, f0: 400, fp: 2400, f1: 900, q: 2, gain: 0.1, peak: 0.95, pan: 0.4 }); S.burst(t + 0.36, { dur: 0.012, f: 5000, type: 'highpass', gain: 0.22 }); S.ring(t + 0.36, { f: 1760, dur: 0.4, gain: 0.04, parts: [1, 2.76], vary: 0.004 }); },
  // the Last Hymn's beats: a held choir note dropping a step
  vgHymnBeat(S, t) { S.tone(t + 0.2, 0.9, { type: 'triangle', f0: 523, f1: 494, gain: 0.05, attack: 0.3, air: 0.4 }); S.tone(t + 0.2, 0.9, { type: 'sine', f0: 330, f1: 330, gain: 0.04, attack: 0.3 }); S.ring(t + 0.9, { f: 988, dur: 0.9, gain: 0.04, parts: [1, 2.76], vary: 0.004 }); },
  // his ultimate: the lantern opened (a swelling chord and a flash), and the light going out of every lantern
  vgUltOpen(S, t) { S.tone(t, 1.0, { type: 'sine', f0: 196, f1: 392, gain: 0.07, attack: 0.8 }); S.tone(t, 1.0, { type: 'sine', f0: 294, f1: 587, gain: 0.05, attack: 0.8 }); S.ring(t + 1.0, { f: 784, dur: 2.4, gain: 0.08, parts: [1, 1.5, 2.0, 3.0], vary: 0.003 }); S.burst(t + 1.0, { dur: 0.06, f: 3000, type: 'highpass', gain: 0.1 }); },
  vgUltOut(S, t) { S.tone(t, 1.6, { type: 'sine', f0: 523, f1: 65, gain: 0.07, attack: 0.05 }); S.noise(t, 1.0, { filter: 'lowpass', f0: 2000, f1: 200, q: 0.7, gain: 0.06, attack: 0.02 }); },
  // his hum while he waits, and a lantern let go
  vgHum(S, t) { S.tone(t, 1.6, { type: 'sine', f0: 196, f1: 220, gain: 0.025, attack: 0.5 }); },
});

// ---------------------------------------------------------------- where a walking move carries him (VG_PLACE), what each adds per frame (VG_AFTER)
const VG_PLACE = {}, VG_AFTER = {}, VG_FX = {};
// walk him along keys K (x) and Ky (y), and stride as he goes
function vgWalkTo(v, p, t, K, Ky, L) {
  v.x = Math.round(vgKey(K, t)); if (Ky) v.y = Math.round(vgKey(Ky, t));
  if (L) v.lift = (v.lift || 0) + Math.round(vgKey(L, t));
  p.gait = vgWalked(K, t) / 12;
}
// ---- Censer
function vgCensPath(a) {
  const C = a.vgC, u = a.actor, t0 = a.t0; if (!C) return null;
  return { K: [[t0, u.x], [t0 + 0.4, u.x - 4, 'in'], [t0 + 1.45, C.cx, 'out'], [C.walkBack, C.cx], [C.walkBack + 1.25, u.x]],
    Ky: [[t0, u.y], [t0 + 1.45, C.cy], [C.walkBack, C.cy], [C.walkBack + 1.25, u.y]] };
}
VG_PLACE.vgCenser = function (V, a, t, v, p) { const W = vgCensPath(a); if (W) vgWalkTo(v, p, t, W.K, W.Ky); };
VG_AFTER.vgCenser = function (V, a, t, v, p) {
  const C = a.vgC; if (!C) return;
  vgCue(a, t);
  if (t < C.ws - 0.05 || t > C.end + 0.05) { v.vgCens = null; return; }
  // the chain from his raised crook; the lantern round him on it, and its trail
  p.lean += Math.cos(vgCsTh(C, t)) * 4; p.tip += Math.sin(vgCsTh(C, t)) * 5;
  // (his whole body turns with it: he faces the lantern, leaning out against its pull, turning as it passes behind him)
  { const L0 = vgCensAt(C, t); if (Math.abs(L0.x - v.x) > 6) v.flip = L0.x > v.x; }
  const G = ksRig(p), hk = vgAt(v, G.hook), L = vgCensAt(C, t), trail = [];
  for (let i = 1; i <= 10; i++) { const T = vgCensAt(C, t - i * 0.016); if (t - i * 0.018 > C.ws) trail.push({ x: T.x, y: T.y }); }
  const o = { x: L.x, y: L.y, hx: hk.x, hy: hk.y, trail, t0: t, life: 1 / 30 };
  if (L.z >= C.cy) { v.vgCens = null; Fx.kind('vgCensF', o); } else v.vgCens = o;
  V.lights.push({ x: L.x, y: L.y, r: 34, col: KS_LIGHT, a: 0.22, t0: t, life: 1 / 30 });
};
VG_FX.vgCenser = function (V, a, t, due, dir) {
  const C = a.vgC; if (!C) return;
  if (due('let', C.ws - 0.1)) { Sfx.play('vgSwish', C.ws - 0.1 - t); }
  a.blows.forEach((b, i) => {
    if (!due('h' + i, b.L)) return;
    const P = vgMid(V, b.tgt);
    vgStrike(V, b.tgt, b.L, { s: 0.8 });          // (v0.89.1, plan 43, sheet C12: his light lands as rings stepping out, and pools on the floor)
    Fx.sparks({ x: P.x, y: P.y, dx: Math.sign(-Math.sin(vgCsTh(C, b.L))) || dir, dy: -0.4, n: 10, speed: 110, t0: b.L, tones: KS_GLOW });
    V.lights.push({ x: P.x, y: P.y, r: 54, col: KS_LIGHT, a: 0.45, t0: b.L, life: 0.25 });
    V.shake = { t0: b.L, amp: 2, len: 0.2 };
  });
};
// ---- Vault
function vgVaultPath(a) {
  const u = a.actor, tg = a.target, t0 = a.t0, b = a.blows[0]; if (!b) return null;
  const L = b.L, tx = tg.x, ty = tg.y, x0 = u.x;
  return {
    tx, plant: { x: tx + 96, y: ty }, tPlant: t0 + 1.05, tApex: t0 + 1.62, L,
    K: [[t0, x0], [t0 + 0.42, x0 - 26, 'in'], [t0 + 0.82, lerp(x0, tx + 134, 0.6), 'lin'], [t0 + 1.05, tx + 128, 'lin'], [t0 + 1.4, tx + 100, 'lin'], [t0 + 1.62, tx + 80, 'lin'], [L - 0.08, tx + 50, 'lin'], [L, tx + 42, 'out'], [L + 0.3, tx + 38, 'out'],
      [L + 0.7, tx + 38], [L + 2.25, x0]],
    Ky: [[t0, u.y], [t0 + 1.05, ty], [L + 0.7, ty], [L + 2.25, u.y]],
    Lf: [[t0 + 1.05, 0], [t0 + 1.4, -32, 'out'], [t0 + 1.62, -42, 'out'], [L - 0.3, -40, 'in'], [L - 0.08, -18, 'in'], [L, -6, 'in'], [L + 0.1, 0, 'in']],
  };
}
VG_PLACE.vgVault = function (V, a, t, v, p) {
  const W = vgVaultPath(a); if (!W) return;
  vgWalkTo(v, p, t, W.K, W.Ky, W.Lf);
  if (t > W.tPlant - 0.05 && t < W.tApex + 0.12) p.go = 0;
  // planted to the apex: the staff's butt pinned to the floor where he planted it, the staff along the line to his hand
  if (t >= W.tPlant && t < W.tApex + 0.1) {
    const G = ksRig(p), h = vgAt(v, G.hand), dx = -(W.plant.x - h.x), dy = W.plant.y - h.y;          // (in his own frame: x toward the party)
    p.sa = Math.atan2(-dy, -dx) / D2R;
  }
};
VG_FX.vgVault = function (V, a, t, due, dir) {
  const W = vgVaultPath(a); if (!W) return;
  if (due('plant', W.tPlant)) { Sfx.play('vgPlant', W.tPlant - t); Fx.dust({ x: W.plant.x, y: W.plant.y, dir: 1, n: 5, t0: W.tPlant }); Fx.dust({ x: W.plant.x, y: W.plant.y, dir: -1, n: 3, t0: W.tPlant }); }
  if (due('push', W.tPlant + 0.15)) Fx.dust({ x: W.plant.x + 30, y: W.plant.y, dir: 1, n: 4, t0: W.tPlant + 0.15 });
  const b = a.blows[0];
  if (due('hit', b.L)) {
    const P = vgMid(V, a.target);
    vgStrike(V, a.target, b.L, { s: 1.4, life: 0.55 });          // (v0.89.1, plan 43, sheet C12: his light lands as rings stepping out, and pools on the floor)
    Fx.sparks({ x: P.x, y: P.y, dx: dir, dy: -0.6, n: 14, speed: 150, t0: b.L, tones: ['#ffffff', '#fff4cc', '#3a3a46'] });
    Fx.star({ x: P.x, y: P.y - 4, t0: b.L, size: 7 });
    V.lights.push({ x: P.x, y: P.y, r: 70, col: KS_LIGHT, a: 0.5, t0: b.L, life: 0.3 });
    V.shake = { t0: b.L, amp: 4, down: true, len: 0.3 };
  }
  if (due('land', b.L + 0.1)) { Fx.dust({ x: W.tx + 42, y: a.target.y, dir: 1, n: 6, t0: b.L + 0.1 }); Fx.dust({ x: W.tx + 42, y: a.target.y, dir: -1, n: 4, t0: b.L + 0.1 }); }
};
// the vault's arc of light behind him, from the plant to the strike
VG_AFTER.vgVault = function (V, a, t, v, p) {
  const W = vgVaultPath(a); if (!W || t < W.tPlant + 0.1 || t > W.L + 0.25) return;
  const pts = [];
  for (let i = 0; i < 9; i++) { const T = t - i * 0.03; if (T < W.tPlant + 0.1) break; const x = vgKey(W.K, T), y = vgKey(W.Ky, T) + vgKey(W.Lf, T) - 40; pts.push({ x, y }); }
  if (pts.length > 1) Fx.kind('vgArcF', { pts, t0: t, life: 1 / 30 });
};
FX_KINDS.vgArcF = function (q, e) { const P = e.pts; for (let i = 0; i < P.length - 1; i++) vgLn(q, P[i].x, P[i].y, P[i + 1].x, P[i + 1].y, i < 3 ? KS_GLOW[1] : KS_GLOW[2], 0.6 - i * 0.07); };
// ---- Window Light
VG_FX.vgWindow = function (V, a, t, due, dir) {
  const W = a.vgWin, b = a.blows[0]; if (!W || !b) return;
  const av = vgTv(V, a.actor), tgt = b.tgt || a.target, go = a.t0 + 1.35;
  vgHalo(V, a, t, a.t0 + 0.4, go, go + 0.4);          // (v0.89.1, plan 43, sheet C12: the light gathers on the lantern first)
  if (due('thread', go)) { const L = ksLampAt(av); Fx.kind('vgThreadF', { x0: L.x, y0: L.y, x1: W.wx, y1: 150, t0: go, life: 0.9, wob: 0.6 }); V.lights.push({ x: W.wx, y: 140, r: 60, col: KS_LIGHT, a: 0.3, t0: go + 0.3, life: 0.8 }); }
  if (due('shaft', b.L - 0.95)) Fx.kind('vgShaftF', { wx: W.wx, x: tgt.x, y: tgt.y, harm: W.harm, L: b.L, t0: b.L - 0.95, life: 1.5 });
  if (due('hit', b.L)) {
    const C = VG_HARM_COL[W.harm] || VG_HARM_COL.sleep, P = vgMid(V, tgt), rgb = hexRGB(C[1]);
    vgStrike(V, tgt, b.L, { s: 1.2, T: C });          // (v0.89.1, plan 43, sheet C12: his light lands as rings stepping out, and pools on the floor)
    Fx.sparks({ x: P.x, y: P.y - 10, dx: 0, dy: 1, n: 12, speed: 90, t0: b.L, tones: C });
    V.lights.push({ x: P.x, y: P.y, r: 70, col: rgb, a: 0.5, t0: b.L, life: 0.35 });
  }
};
// ---- A Kindness
VG_FX.vgKind = function (V, a, t, due, dir) {
  const b0 = a.blows[0], b1 = a.blows[1], av = vgTv(V, a.actor), tg = a.target;
  if (due('say', a.t0 + 1.4)) ksSay(V, a.actor, 'Here. Let me see to that.', a.t0 + 1.4, 1.6);
  if (b0 && due('pour', b0.L - 0.3)) { const L = ksLampAt(av); Fx.kind('vgPourF', { x0: L.x, y0: L.y + 6, x1: tg.x, y1: tg.y, w: 13, seed: a.actor.id + 3, t0: b0.L - 0.3, life: 1.3 }); Sfx.play('vgPour', b0.L - 0.3 - t); V.lights.push({ x: tg.x, y: tg.y - 24, r: 60, col: KS_LIGHT, a: 0.4, t0: b0.L - 0.3, life: 1.2 }); }
  if (b0) vgHalo(V, a, t, a.t0 + 0.5, b0.L - 0.3, b0.L + 0.1);
  if (b1 && due('touch', b1.L)) { const P = vgMid(V, tg); vgStrike(V, tg, b1.L, { s: 0.7, T: ['#ffffff', '#c8c8f0', '#6a6ab0'] }); V.lights.push({ x: P.x, y: P.y, r: 40, col: [200, 200, 255], a: 0.3, t0: b1.L, life: 0.4 }); }
};
// ---- Verse
VG_AFTER.vgVerse = function (V, a, t) { vgCue(a, t); };
VG_FX.vgVerse = function (V, a, t, due, dir) {
  const av = vgTv(V, a.actor);
  if (due('sing', a.t0 + 0.9)) Sfx.play('vgSing', a.t0 + 0.9 - t);
  a.blows.forEach((b, i) => {
    const go = b.L - 0.9;
    if (due('n' + i, go)) { const G = ksRig(KS_POSES.vsSing), H = vgAt(av, { x: G.headX + 12, y: G.headY + 10 }), P = vgMid(V, b.tgt); Fx.kind('vgNoteF', { x0: H.x, y0: H.y, x1: P.x, y1: P.y, arc: 20 + i * 6, t0: go, life: 0.9 }); }
    if (due('h' + i, b.L)) { const P = vgMid(V, b.tgt); vgStrike(V, b.tgt, b.L, { s: 0.7 }); V.lights.push({ x: P.x, y: P.y, r: 40, col: KS_LIGHT, a: 0.35, t0: b.L, life: 0.2 }); }
  });
};
// ---- The Vigil
VG_AFTER.vgVigil = function (V, a, t) { vgCue(a, t); };
VG_FX.vgVigil = function (V, a, t, due, dir) {
  const W = a.vgVig; if (!W) return;
  if (due('hush', W.dark)) Sfx.play('vgVigilHush', W.dark - t);
  if (due('say', W.dark + 0.2)) ksSay(V, a.actor, 'Now. Be still a moment.', W.dark + 0.2, 1.8);
  if (due('rise', W.rise)) {
    Sfx.play('vgVigilRise', W.rise - t);
    Fx.kind('vgRiseFieldF', { x0: -10, x1: AW + 10, y: a.actor.y - 10, n: 300, spread: 3.2, seed: 41, t0: W.rise, life: 7.5 });
    V.lights.push({ x: AW / 2, y: FIGHT_Y - 120, r: 520, col: KS_LIGHT, a: 0.35, t0: W.rise + 0.8, life: 4.5 });
  }
  a.blows.forEach((b, i) => {
    const go = b.L - 0.6;
    if (due('l' + i, go)) { const u = b.tgt; Fx.kind('vgRiseLampF', { x: u.x, y0: u.y - 6, y1: -40, s: 1, ph: i * 2, t0: go, life: 3.2 }); }
    if (due('h' + i, b.L)) { const P = vgMid(V, b.tgt); vgStrike(V, b.tgt, b.L, { s: 1 }); V.lights.push({ x: P.x, y: P.y, r: 50, col: KS_LIGHT, a: 0.4, t0: b.L, life: 0.3 }); }
  });
};
// ---- Keeping
VG_AFTER.vgKeep = function (V, a, t, v, p) {
  const b = a.blows[0]; if (!b) return;
  const s0 = b.L - 2.0, tg = b.tgt || a.target;
  if (t < s0 || t > b.L + 0.6 || !tg) return;
  const L = ksLampAt(v), P = vgMid(V, tg), held = b.grade === 'clean';
  // the ember drawn out of them on the thread, a little way, then further; on the beat it goes, or snaps back in
  let k = vgKey([[s0, 0], [s0 + 0.8, 0.12, 'out'], [b.L - 0.6, 0.22], [b.L - 0.25, 0.3, 'in'], [b.L - 0.25 + 1e-3, 0.3]], t);
  if (t >= b.L) k = b.grade ? (held ? Math.max(0, 0.3 - (t - b.L) * 3) : clamp(0.3 + (t - b.L) * 2.4, 0, 1)) : 0.3;
  if (k <= 0 && t > b.L) return;
  Fx.kind('vgEmberF', { x0: P.x, y0: P.y, x1: L.x, y1: L.y, k, thread: t < b.L + (held ? 0.15 : 0.4), tight: t > b.L - 0.25, ta: 0.4 + 0.5 * clamp((t - s0) / 2, 0, 1), col: VG_EMBER[tg.kind], t0: t, life: 1 / 30 });
};
const VG_EMBER = { hero: '#ff8a2e', mage: '#ff9ad0', duelist: '#c8a8ff', archer: '#a8e070', healer: '#9adcff' };
VG_FX.vgKeep = function (V, a, t, due, dir) {
  const b = a.blows[0]; if (!b) return;
  if (due('say', a.t0 + 0.5)) ksSay(V, a.actor, 'Hold on to it, if you can.', a.t0 + 0.5, 1.8);
  vgHalo(V, a, t, a.t0 + 0.9, b.L - 0.35, b.L + 0.15);
  if (due('hit', b.L)) { const P = vgMid(V, b.tgt || a.target); vgStrike(V, b.tgt || a.target, b.L, { s: 0.9 }); V.lights.push({ x: P.x, y: P.y, r: 50, col: KS_LIGHT, a: 0.45, t0: b.L, life: 0.3 }); }
};
// ---- Procession
VG_AFTER.vgProcess = function (V, a, t) { vgCue(a, t); };
VG_FX.vgProcess = function (V, a, t, due, dir) {
  a.blows.forEach((b, i) => {
    const u = b.tgt, pool = b.L - 1.4, drop = b.L - 1.1;
    if (due('p' + i, pool)) Fx.kind('vgPoolF', { x: u.x, y: u.y + 1, r: 16, t0: pool, life: b.L - pool });
    if (due('d' + i, drop)) Fx.kind('vgDropF', { x: u.x, y0: 30, y1: u.y - 26, s: 1.8, ph: i, t0: drop, life: b.L - drop });
    if (due('h' + i, b.L)) vgBurst(V, u, b.L, 1);
  });
};
// a lantern landing in a bloom on one of them
function vgBurst(V, u, T, big) {
  const P = vgMid(V, u);
  vgStrike(V, u, T, { s: 1 + 0.4 * big, life: 0.5 });          // (v0.89.1, plan 43, sheet C12: his light lands as rings stepping out, and pools on the floor)
  Fx.kind('vgShredF', { x: P.x, y: P.y, seed: Math.round(T * 30) % 97, t0: T, life: 0.6 });
  Fx.sparks({ x: P.x, y: P.y, dx: 0, dy: -1, n: 10 + 6 * big, speed: 120, t0: T, tones: KS_GLOW });
  V.lights.push({ x: P.x, y: P.y, r: 60 + 30 * big, col: KS_LIGHT, a: 0.5, t0: T, life: 0.35 });
  V.shake = { t0: T, amp: 2 + 2 * big, down: true, len: 0.25 };
}
// ---- Lights Out: he walks in the dark to each of them; he is only seen when the lantern clicks open
function vgDarkPath(a) {
  const u = a.actor, t0 = a.t0, B = a.blows; if (!B.length) return null;
  const spot = b => (b.tgt || a.target).x + 40, K = [[t0, u.x], [t0 + 1.25, u.x]], Ky = [[t0, u.y], [t0 + 1.25, u.y]];
  B.forEach((b, i) => { const T = b.tgt || a.target; K.push([b.L - 0.42, spot(b)], [b.L + 0.3, spot(b)]); Ky.push([b.L - 0.42, T.y], [b.L + 0.3, T.y]); void i; });
  const e = B[B.length - 1].L; K.push([e + 1.2, spot(B[B.length - 1])], [e + 2.3, u.x]); Ky.push([e + 1.2, (B[B.length - 1].tgt || a.target).y], [e + 2.3, u.y]);
  return { K, Ky };
}
const vgDarkSeen = (a, t) => {
  const B = a.blows; if (!B.length) return 1;
  const shut = a.t0 + 0.85, open = B[B.length - 1].L + 0.6;
  if (t < shut || t > open + 0.3) return 1;
  for (const b of B) if (t > b.L - 0.38 && t < b.L + 0.34) return 1;
  return t > open ? 0.25 + 0.75 * (t - open) / 0.3 : 0.25;
};
VG_PLACE.vgDark = function (V, a, t, v, p) { const W = vgDarkPath(a); if (W) vgWalkTo(v, p, t, W.K, W.Ky); };
VG_AFTER.vgDark = function (V, a, t, v, p) {
  const s = vgDarkSeen(a, t); v.alpha = Math.min(v.alpha, Math.round(s * 4) / 4);
  // (his eyes, two pale gold points in the dark, a moment before each click)
  for (const b of a.blows) if (t > b.L - 0.75 && t < b.L - 0.38) { const G = ksRig(p), f = vgAt(v, { x: G.headX + 15, y: G.headY + 9 }); Fx.kind('vgEyesF', { x: f.x, y: f.y, t0: t, life: 1 / 30 }); }
};
FX_KINDS.vgEyesF = function (q, e) { vgPx(q, e.x, e.y, '#fff4cc'); vgPx(q, e.x - 3, e.y, '#ffd98a', 0.75); };
VG_FX.vgDark = function (V, a, t, due, dir) {
  if (due('shut', a.t0 + 0.8)) { Sfx.play('vgShut', a.t0 + 0.8 - t); ksSay(V, a.actor, 'Can you find me in the dark?', a.t0 + 0.9, 1.6); }
  a.blows.forEach((b, i) => {
    const T = b.tgt || a.target, op = b.L - 0.36;
    if (due('st' + i, b.L - 0.7)) Sfx.play('vgStep', b.L - 0.7 - t);
    if (due('o' + i, op)) { V.lights.push({ x: T.x + 40, y: T.y - 60, r: 80, col: KS_LIGHT, a: 0.55, t0: op, life: 0.7 }); }
    if (due('h' + i, b.L)) {
      const P = vgMid(V, T);
      Fx.sparks({ x: P.x, y: P.y, dx: dir, dy: -0.4, n: 10, speed: 130, t0: b.L, tones: ['#ffffff', '#fff4cc', '#3a3a46'] });
      vgStrike(V, b.tgt || a.target, b.L, { s: 0.8 });          // (v0.89.1, plan 43, sheet C12: his light lands as rings stepping out, and pools on the floor)
      V.shake = { t0: b.L, amp: 3, len: 0.2 };
    }
  });
};
// ---- Wick
function vgWickPath(a) { const u = a.actor, t0 = a.t0, B = a.blows, e = B.length ? B[B.length - 1].L : t0 + 3; return { K: [[t0, u.x], [t0 + 0.2, u.x - 2, 'in'], [t0 + 0.9, u.x - 64, 'out'], [e + 0.7, u.x - 64], [e + 1.7, u.x]] }; }
VG_PLACE.vgWick = function (V, a, t, v, p) { vgWalkTo(v, p, t, vgWickPath(a).K); };
// the whip: from the far hand, its tip on a planned arc: back behind him for the wind, across through them on the crack
function vgWhipTip(a, b, t, hand) {
  const T = b.tgt || a.target, tip = { x: T.x + 2, y: T.y - (b.def.vgWhip ? 18 : 30) }, s0 = b.L - 0.36, back = { x: hand.x + 46, y: hand.y + (b.def.vgWhip ? 26 : -40) };
  if (t < s0) return { x: hand.x + 30, y: hand.y + 26, slack: 1 };
  if (t < b.L - 0.12) { const k = smooth((t - s0) / 0.24); return { x: lerp(hand.x + 30, back.x, k), y: lerp(hand.y + 26, back.y, k), slack: 1 - k * 0.5 }; }
  if (t < b.L) { const k = easeIn((t - (b.L - 0.12)) / 0.12); return { x: lerp(back.x, tip.x, k), y: lerp(back.y, tip.y, k) - Math.sin(k * Math.PI) * (b.def.vgWhip ? -24 : 30), slack: 0.2 }; }
  const k = smooth(clamp((t - b.L) / 0.3, 0, 1)); return { x: lerp(tip.x, hand.x - 40, k * 0.3), y: lerp(tip.y, hand.y + 40, k), slack: 0.3 + k * 0.6 };
}
VG_AFTER.vgWick = function (V, a, t, v, p) {
  const B = a.blows; if (!B.length) return;
  const drawT = a.t0 + 1.4, endT = B[B.length - 1].L + 0.7;
  if (t < drawT - 0.1 || t > endT) return;
  const G = ksRig(p), hand = vgAt(v, G.handL), b = B.find(q => t < q.L + 0.55) || B[B.length - 1];
  let tip = vgWhipTip(a, b, t, hand);
  if (t < drawT + 0.4) { const k = smooth((t - drawT + 0.1) / 0.5), L = ksLampAt(v); tip = { x: lerp(L.x, hand.x + 30, k), y: lerp(L.y, hand.y + 26, k), slack: 0.5 }; }
  if (t > endT - 0.3) { const k = smooth((t - endT + 0.3) / 0.3); tip = { x: lerp(tip.x, hand.x, k), y: lerp(tip.y, hand.y, k), slack: 0 }; }
  // a curve from the hand to the tip, its middle sagging (slack) and lagging behind the tip's swing
  const pts = [], n = 14, mx = (hand.x + tip.x) / 2, my = (hand.y + tip.y) / 2 + 18 * (tip.slack || 0);
  for (let i = 0; i <= n; i++) { const s = i / n, x = (1 - s) * (1 - s) * hand.x + 2 * s * (1 - s) * mx + s * s * tip.x, y = (1 - s) * (1 - s) * hand.y + 2 * s * (1 - s) * my + s * s * tip.y; pts.push({ x: x + Math.sin(s * 9 + t * 14) * s * 1.2, y }); }
  Fx.kind('vgWhipF', { pts, crack: B.some(q => t >= q.L - 0.02 && t < q.L + 0.08), t0: t, life: 1 / 30 });
  V.lights.push({ x: tip.x, y: tip.y, r: 30, col: KS_LIGHT, a: 0.25, t0: t, life: 1 / 30 });
};
VG_FX.vgWick = function (V, a, t, due, dir) {
  vgHalo(V, a, t, a.t0 + 0.6, a.t0 + 1.3, a.t0 + 1.6);
  if (due('draw', a.t0 + 1.3)) Sfx.play('vgDrawFlame', a.t0 + 1.3 - t);
  a.blows.forEach((b, i) => {
    if (!due('h' + i, b.L)) return;
    const P = vgMid(V, b.tgt || a.target);
    Fx.slash({ x: P.x, y: P.y - (i ? -4 : 6), dir, t0: b.L - 0.02, a0: i ? -60 : 130, a1: i ? 120 : -50, r: 30, w: 4, life: 0.22, tones: ['#ffffff', '#fff4cc', '#d8a040'] });
    vgStrike(V, b.tgt || a.target, b.L, { s: i ? 1 : 0.7 });          // (v0.89.1, plan 43, sheet C12: his light lands as rings stepping out, and pools on the floor)
    Fx.sparks({ x: P.x, y: P.y, dx: dir, dy: i ? -0.8 : 0.2, n: 12, speed: 140, t0: b.L, tones: KS_GLOW });
    V.lights.push({ x: P.x, y: P.y, r: 60, col: KS_LIGHT, a: 0.5, t0: b.L, life: 0.25 });
    V.shake = { t0: b.L, amp: 3, len: 0.2 };
  });
};
// ---- The Last Hymn: sung to them all; then he walks among them, looking at each
function vgHymnPath(a) {
  const u = a.actor, B = a.blows, e = B.length ? B[B.length - 1].L : a.t0 + 3, W = a.vgWalk || { x: u.x - 150 };
  return { K: [[a.t0, u.x], [e + 0.7, u.x], [e + 2.2, W.x + 30, 'lin'], [e + 2.9, W.x], [e + 3.6, W.x], [e + 4.9, u.x]], Ky: [[a.t0, u.y], [e + 2.2, u.y - 10], [e + 3.6, u.y + 8], [e + 4.9, u.y]] };
}
VG_PLACE.vgHymn = function (V, a, t, v, p) { const W = vgHymnPath(a); vgWalkTo(v, p, t, W.K, W.Ky); };
VG_AFTER.vgHymn = function (V, a, t) { vgCue(a, t); };
VG_FX.vgHymn = function (V, a, t, due, dir) {
  const av = vgTv(V, a.actor);
  vgHalo(V, a, t, a.t0 + 0.5, a.t0 + 1.2, a.t0 + 1.8, ['#ffffff', '#c8c8f0', '#6a6ab0']);
  if (due('sing', a.t0 + 1.2)) { Sfx.play('vgSing', a.t0 + 1.2 - t); for (let k = 0; k < 3; k++) Fx.ring({ x: av.x, y: av.y - 60, r0: 8, r1: 70 + k * 20, ry: 0.8, life: 1.0, t0: a.t0 + 1.2 + k * 0.3, tones: KS_GLOW }); }
  a.blows.forEach((b, i) => {
    const go = b.L - 0.9;
    if (due('n' + i, go)) { const L = ksLampAt(av), P = vgMid(V, b.tgt); Fx.kind('vgNoteF', { x0: L.x, y0: L.y, x1: P.x, y1: P.y, arc: 34, s: 2, T: ['#ffffff', '#e8e0ff', '#a8a0e0'], t0: go, life: 0.9 }); }
    if (due('h' + i, b.L)) { const P = vgMid(V, b.tgt); vgStrike(V, b.tgt, b.L, { s: 0.8, T: ['#ffffff', '#c8c8f0', '#6a6ab0'] }); V.lights.push({ x: P.x, y: P.y, r: 46, col: [210, 210, 255], a: 0.35, t0: b.L, life: 0.3 }); }
  });
  const e = a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 3;
  if (due('look', e + 2.9)) ksSay(V, a.actor, 'Rest. I\'ll keep watch.', e + 2.9, 1.6);
};
// ---- What the Light Keeps (2026-12-10 remake, the user: "pair-skill animation level ... rival level animation vfx and
// style x2"). A film of its own, on his own stage:
//   the hush      the staff set down; the hall goes dark from the edges in; bars close in; the clock slows and the camera
//                 goes in close on the lantern in his raised hand; a glint runs round its frame
//   the opening   the lantern thrown open: one held frame in gold negative, then hard shafts of light turning out of it,
//                 two rings, the hall lit gold, the camera thrown back wide; the kept stream out of it up into the rafters
//                 and turn there (the spiral)
//   the kept      small lanterns spiral down on each of them, a ribbon of their own ember colour behind each; on landing a
//                 flower of light opens and a thin pillar stands for a moment
//   the three     the camera tilts up into the rafters: three great lanterns hang there dark, and light one by one; he
//                 calls them down; each lands in a pillar of light with light cracks run out over the floor; the last
//                 in slow motion, with an impact frame
//   what it keeps all the light streams back into his lantern; he shuts it; black, only its seam glowing; the hall comes
//                 back slowly, and he lowers it and bows
const VG_U_RAY = ['#ffffff', '#fff4cc', '#ffd98a', '#d8a040'];
// a four-point glint
FX_KINDS.vgGlintF = function (q, e, u) { const r = Math.round(e.r * Math.sin(Math.PI * clamp(u, 0, 1))); if (r < 1) return; vgBloom(q, e.x, e.y, r * 2, 0.3); for (let d = -r; d <= r; d++) { const a = 1 - Math.abs(d) / (r + 1); vgPx(q, e.x + d, e.y, '#ffffff', a); vgPx(q, e.x, e.y + d, '#ffffff', a); } vgPx(q, e.x - 1, e.y - 1, '#fff4cc', 0.5); vgPx(q, e.x + 1, e.y + 1, '#fff4cc', 0.5); };
// hard shafts of light turning slowly out of a point: varied widths and lengths, stepped alpha, faint middles, bright edges
FX_KINDS.vgRaysF = function (q, e, u, dt) {
  const n = e.n || 14, fade = u < 0.08 ? u / 0.08 : u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
  for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, 931), an = i / n * TAU + h(1) * 0.3 + dt * (0.12 + 0.1 * h(2)) * (i % 2 ? 1 : -1);
    const len = (e.len || 360) * (0.55 + 0.45 * h(3)) * (0.6 + 0.4 * Math.min(1, dt / 0.25)), w = 0.035 + 0.05 * h(4);
    const fl = Math.floor(dt * 12 + i) % 3 ? 1 : 0.75;
    for (let s = 6; s < len; s += 1.5) {
      const half = Math.max(0.5, s * w), cx = e.x + Math.cos(an) * s, cy = e.y + Math.sin(an) * s * 0.85, nx = -Math.sin(an), ny = Math.cos(an) * 0.85;
      const k = 1 - s / len, A = fade * fl * (0.25 + 0.5 * k);
      vgPx(q, cx + nx * half, cy + ny * half, VG_U_RAY[1], A); vgPx(q, cx - nx * half, cy - ny * half, VG_U_RAY[1], A);
      if ((Math.round(s) % 3) === 0) vgPx(q, cx, cy, VG_U_RAY[2], A * 0.5);
    }
  }
};
// the kept let out: embers stream from the lantern up on curving paths into the rafters
FX_KINDS.vgStreamF = function (q, e, u, dt) {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, 947), st = h(1) * (e.spread || 1.2), s = dt - st, life = 1.1 + h(2) * 0.8; if (s < 0 || s > life) continue;
    const k = s / life, tx = 20 + h(3) * (AW - 40), ty = 8 + h(4) * 70, bend = (h(5) - 0.5) * 160;
    const P = kk => ({ x: lerp(e.x, tx, kk) + Math.sin(kk * Math.PI) * bend, y: lerp(e.y, ty, easeOut(kk)) });
    const col = e.cols ? e.cols[i % e.cols.length] : KS_GLOW[1];
    for (let j = 3; j >= 0; j--) { const p = P(Math.max(0, easeOut(k) - j * 0.025)); vgPx(q, p.x, p.y, j ? KS_GLOW[2] : '#ffffff', (1 - j * 0.25) * (1 - k * 0.5)); }
    const p = P(easeOut(k)); vgPx(q, p.x + 1, p.y, col, 0.75 * (1 - k * 0.5));
  }
};
// the light taken back: every ember from the rafters and from them streams into the lantern
FX_KINDS.vgReturnF = function (q, e, u, dt) {
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, 953), st = h(1) * 0.35, s = dt - st, life = 0.55 + h(2) * 0.25; if (s < 0 || s > life) continue;
    const k = easeIn(s / life), fx = 10 + h(3) * (AW - 20), fy = 10 + h(4) * (AW * 0.45), bend = (h(5) - 0.5) * 90;
    const P = kk => ({ x: lerp(fx, e.x, kk) + Math.sin(kk * Math.PI) * bend, y: lerp(fy, e.y, kk) });
    for (let j = 4; j >= 0; j--) { const p = P(Math.max(0, k - j * 0.04)); vgPx(q, p.x, p.y, j ? KS_GLOW[2] : '#ffffff', 1 - j * 0.2); }
  }
};
// a flower of light opening where a small lantern lands: eight petals, drawn out and fading in steps
FX_KINDS.vgFlowerF = function (q, e, u) {
  const R = (e.r || 16) * easeOut(Math.min(1, u * 1.6)), A = 1 - clamp((u - 0.35) / 0.65, 0, 1), C = e.col || KS_GLOW[1];
  for (let i = 0; i < 8; i++) {
    const an = i / 8 * TAU + (e.rot || 0) + u * 0.6;
    for (let s = 2; s < R; s++) {
      const w = Math.sin(s / R * Math.PI) * R * 0.22, cx = e.x + Math.cos(an) * s, cy = e.y + Math.sin(an) * s * 0.8;
      vgPx(q, cx + -Math.sin(an) * w, cy + Math.cos(an) * w * 0.8, C, A * 0.9); vgPx(q, cx - -Math.sin(an) * w, cy - Math.cos(an) * w * 0.8, C, A * 0.9);
      if (s % 2) vgPx(q, cx, cy, '#ffffff', A * 0.5);
    }
  }
};
// a pillar of light standing from where something landed up out of the top of the screen: hard edges, a faint middle,
// a white core line, narrowing and flickering out
FX_KINDS.vgPillarF = function (q, e, u, dt) {
  // (2026-12-10, second pass) the beam drops from above in a moment; full, its white core burns and light runs up inside
  // it; two ribbons of light wind up round it; its foot flares, rays fanned out along the floor, sparks lifting; then it
  // narrows to a bright thread and goes
  const W0 = e.w || 12, bot = Math.round(e.y), top = -60, H = bot - top;
  const drop = clamp(u / 0.08, 0, 1), thin = u < 0.55 ? 1 : 1 - easeIn((u - 0.55) / 0.45), A = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25;
  const yEnd = lerp(top, bot, easeIn(drop)), hw0 = W0 / 2 * Math.max(0.08, thin);
  for (let y = top; y <= yEnd; y++) {
    const s = (y - top) / H, hw = hw0 * (0.55 + 0.45 * s) * (1 + 0.04 * Math.sin(y * 0.15 + dt * 20));
    const halo = Math.ceil(hw * 1.8);
    for (let x = -halo; x <= halo; x++) {
      const d = Math.abs(x) / Math.max(0.5, hw);
      if (d > 1) { if ((x + y) % 2 === 0) vgPx(q, e.x + x, y, KS_GLOW[2], A * 0.4 * (1.8 - d)); continue; }
      const run = ((y + dt * 300 + hash2(Math.round(x / 2), 5, 977) * 40) % 26) < 6 ? 0.25 : 0;
      vgPx(q, e.x + x, y, d < 0.22 ? '#ffffff' : d < 0.6 ? '#fff4d8' : KS_GLOW[1], A * (d < 0.22 ? 1 : Math.min(0.75, 0.2 + 0.35 * (1 - d) + run)));
    }
    // the two ribbons winding up it (in front where they swing near)
    for (const ph of [0, Math.PI]) { const an = y * 0.07 - dt * 9 + ph, rx = hw * 1.5 + 3; if (Math.sin(an) > -0.2) vgPx(q, e.x + Math.cos(an) * rx, y, Math.sin(an) > 0.5 ? '#ffffff' : KS_GLOW[1], A * thin); }
  }
  if (drop >= 1) {
    // the flare at its foot and the rays along the floor
    const fr = W0 * (1.2 + 0.6 * (1 - thin)), fa = A * (u < 0.3 ? 1 : thin);
    for (let i = -Math.round(fr * 2); i <= fr * 2; i++) { const d = Math.abs(i) / (fr * 2), h = Math.round(5 * (1 - d * d)); for (let j = -h; j <= 1; j++) vgPx(q, e.x + i, bot + j, d < 0.25 ? '#ffffff' : KS_GLOW[1], fa * (1 - d)); }
    for (let i = 0; i < 12; i++) { const an = Math.PI + (i + 0.5) / 12 * Math.PI, L = fr * (2.5 + 2 * hash2(i, 3, 977)) * Math.min(1, (u - 0.08) * 6); vgLn(q, e.x, bot, e.x + Math.cos(an) * L * 1.6, bot + Math.sin(an) * L * 0.18, i % 2 ? KS_GLOW[1] : '#ffffff', fa * 0.6, 1); }
    for (let i = 0; i < 20; i++) { const h = n => hash2(i, n, 961), ph = (dt * (0.7 + h(1)) + h(2)) % 1, x = e.x + (h(3) - 0.5) * W0 * 2.2 + Math.sin(ph * 7 + i) * 3, y = bot - ph * H * 0.6; vgPx(q, x, y, i % 3 ? KS_GLOW[1] : '#ffffff', A * (1 - ph)); }
  }
  // where it first strikes the floor: a flat white flash
  if (u >= 0.08 && u < 0.16) vgRect(q, e.x - W0 * 3, bot - 1, W0 * 6, 2, '#ffffff', 1 - (u - 0.08) / 0.08);
};
// cracks of light run out over the floor from where a great lantern landed (worked out once from the seed), glowing then
// cooling in steps
FX_FLOOR.add('vgLightCrackF');
FX_KINDS.vgLightCrackF = function (q, e, u, dt) {
  const grow = Math.min(1, dt / 0.18), cool = u < 0.4 ? 0 : (u - 0.4) / 0.6, C = cool < 0.33 ? '#ffffff' : cool < 0.66 ? KS_GLOW[1] : KS_GLOW[3], A = 1 - cool * 0.75;
  for (let i = 0; i < 9; i++) {
    let an = hash2(i, e.seed, 971) * TAU, x = e.x, y = e.y; const L = (24 + hash2(i, e.seed, 972) * 40) * grow;
    for (let s = 0; s < L; s += 1) {
      an += (hash2(i * 50 + s, e.seed, 973) - 0.5) * 0.5; x += Math.cos(an); y += Math.sin(an) * 0.32;
      vgPx(q, x, y, C, A); if (s < L * 0.4) vgPx(q, x, y - 1, KS_GLOW[3], A * 0.5);
      if (s === Math.round(L * 0.5) && hash2(i, e.seed, 974) < 0.6) { let bx = x, by = y, ba = an + (hash2(i, e.seed, 975) < 0.5 ? 0.9 : -0.9); for (let r = 0; r < L * 0.4; r++) { bx += Math.cos(ba); by += Math.sin(ba) * 0.32; vgPx(q, bx, by, C, A * 0.75); } }
    }
  }
};
// a great lantern hanging in the rafters over one of them: dark, lit (e.lit), then let fall at e.fall, landing at e.land
FX_KINDS.vgGreatLampF = function (q, e, u, dt, t) {
  if (t >= e.land) return;
  const lit = t >= e.lit ? Math.min(1, (t - e.lit) / 0.2) : 0, sw = Math.sin(t * 1.3 + e.ph) * 0.06;
  let y = e.y0, x = e.x + Math.sin(t * 1.3 + e.ph) * 3;
  if (t >= e.fall) { const k = easeIn(clamp((t - e.fall) / (e.land - e.fall), 0, 1)); y = lerp(e.y0, e.y1, k); x = lerp(x, e.x, k);
    for (let j = 1; j < 9; j++) { const kk = easeIn(clamp((t - e.fall - j * 0.025) / (e.land - e.fall), 0, 1)), yy = lerp(e.y0, e.y1, kk); for (let d = -4; d <= 4; d++) vgPx(q, e.x + d, yy - 10, d === 0 ? '#ffffff' : KS_GLOW[2], (1 - j / 9) * (1 - Math.abs(d) / 5)); } }
  else for (let s = 1; s < 80; s += 2) { const cy = y - 24 - s; if (cy < -60) break; vgPx(q, x + sw * s, cy, '#4a4a56', 0.75); }
  if (lit > 0) { vgBloom(q, x, y, 22 + 6 * Math.sin(t * 5 + e.ph), 0.45 * lit); vgBloom(q, x, y, 40, 0.15 * lit); }
  vgLampPx(q, x, y, lit > 0.5 ? 1 : 0, 5.2, 1, sw);
};
// the lantern's seam, the one light left in the black after it is shut
FX_KINDS.vgSeamF = function (q, e, u) { const A = u < 0.5 ? 1 : Math.floor(u * 14) % 2 ? 0.75 : 0.5; vgRect(q, e.x - 3, e.y, 7, 1, KS_GLOW[1], A); vgPx(q, e.x, e.y, '#ffffff', A); vgBloom(q, e.x, e.y, 6, 0.3 * A); };

VG_AFTER.vgUlt = function (V, a, t) { vgCue(a, t, VG_CUE); };
VG_FX.vgUlt = function (V, a, t, due, dir) {
  const U = a.vgU; if (!U) return;
  const av = vgTv(V, a.actor), L = () => ksLampAt(av), hs = a.blows.map(b => b.tgt).filter(Boolean);
  const cx = hs.length ? hs.reduce((n, h) => n + h.x, 0) / hs.length : AW / 3, cy = hs.length ? hs.reduce((n, h) => n + h.y, 0) / hs.length : FIGHT_Y;
  // ---- the hush
  if (due('plant', U.plant)) { Sfx.play('vgPlant', U.plant - t); Fx.ring({ x: av.x - 18, y: av.y + 1, r0: 4, r1: 46, life: 0.5, t0: U.plant, tones: ['#8a7a5a', '#5a4a3a', '#2a2218'] }); V.shake = { t0: U.plant, amp: 2, down: true, len: 0.2 }; }
  if (due('hush', U.plant + 0.2)) Sfx.play('vgHush', U.plant + 0.2 - t);
  if (due('say', U.close)) ksSay(V, a.actor, 'Look. This is what I keep.', U.close + 0.15, 1.9);
  if (due('glint', U.glint)) { const P = L(); Sfx.play('vgLatch', U.glint + 0.4 - t); Fx.kind('vgGlintF', { x: P.x - 4, y: P.y - 5, r: 5, t0: U.glint, life: 0.3 }); Fx.kind('vgGlintF', { x: P.x + 3, y: P.y + 4, r: 4, t0: U.glint + 0.25, life: 0.25 }); }
  if (due('openS', U.open - 1.2)) Sfx.play('vgUltOpen', U.open - 1.2 - t);
  // ---- the opening
  if (due('flash', U.open)) {
    const P = L();
    Sfx.play('vgThrowOpen', U.open - t);
    V.lights.push({ x: P.x, y: P.y, r: 240, col: [255, 236, 190], a: 0.5, t0: U.open, life: 0.9 });
    Fx.kind('vgRaysF', { x: P.x, y: P.y, n: 16, len: 420, t0: U.open, life: 2.4 });
    Fx.ring({ x: P.x, y: P.y, r0: 6, r1: 150, ry: 0.9, life: 0.6, t0: U.open, tones: KS_GLOW });
    Fx.ring({ x: P.x, y: P.y, r0: 6, r1: 260, ry: 0.9, life: 0.9, t0: U.open + 0.08, tones: KS_GLOW });
    Fx.ring({ x: av.x, y: av.y + 1, r0: 10, r1: 300, life: 0.8, t0: U.open, tones: KS_GLOW });
    Fx.kind('vgStreamF', { x: P.x, y: P.y, n: 150, spread: 1.4, cols: Object.values(VG_EMBER), t0: U.open + 0.1, life: 3.4 });
    Fx.kind('vgSpiralF', { x: cx, y: cy, n: 240, dur: Math.max(3, U.out - U.open), out: U.out, t0: U.open + 0.5, life: U.out - U.open + 1.0 });
    V.shake = { t0: U.open, amp: 6, len: 0.6 };
  }
  // ---- the kept, and the three
  let bigI = 0;
  a.blows.forEach((b, i) => {
    const u = b.tgt, big = b.def.vgEach === 3;
    if (!big) {
      const lead = 1.5, col = VG_EMBER[u.kind] || KS_GLOW[2];
      if (due('p' + i, b.L - 1.1)) Fx.kind('vgPoolF', { x: u.x, y: u.y + 1, r: 14, t0: b.L - 1.1, life: 1.1 });
      if (due('d' + i, b.L - lead)) { Fx.kind('vgDropF', { x: u.x, y0: 10, y1: u.y - 26, s: 2.2, spin: 55, ph: i * 1.3, t0: b.L - lead, life: lead }); Fx.kind('vgRibbonF', { x: u.x, y0: 10, y1: u.y - 26, spin: 55, ph: i * 1.3, col, t0: b.L - lead, life: lead }); }
      if (due('h' + i, b.L)) { const P = vgMid(V, u); vgBurst(V, u, b.L, 0.7); Fx.kind('vgFlowerF', { x: P.x, y: P.y, r: 22, col, rot: i, t0: b.L, life: 0.6 }); Fx.kind('vgPillarF', { x: u.x, y: u.y, w: 8, t0: b.L, life: 0.4 }); }
    } else {
      const j = bigI++;
      if (due('g' + i, U.raise - 0.4)) Fx.kind('vgGreatLampF', { x: u.x, y0: 96, y1: u.y - 34, ph: j * 2.1, lit: U.lit + j * 0.4, fall: b.L - 0.7, land: b.L, t0: U.raise - 0.4, life: b.L - U.raise + 0.5 });
      if (due('l' + i, U.lit + j * 0.4)) { Sfx.play('vgIgnite', U.lit + j * 0.4 - t); V.lights.push({ x: u.x, y: 96, r: 90, col: KS_LIGHT, a: 0.6, t0: U.lit + j * 0.4, life: 0.5 }); }
      if (due('f' + i, b.L - 0.7)) Sfx.play('vgFall', b.L - 0.7 - t);
      if (due('p' + i, b.L - 1.4)) Fx.kind('vgPoolF', { x: u.x, y: u.y + 1, r: 26, t0: b.L - 1.4, life: 1.4 });
      if (due('h' + i, b.L)) {
        const P = vgMid(V, u), lastOne = b.L >= U.last - 1e-6;
        vgBurst(V, u, b.L, 1.6);
        Fx.kind('vgPillarF', { x: u.x, y: u.y, w: lastOne ? 40 : 28, t0: b.L, life: lastOne ? 0.9 : 0.6 });
        Fx.kind('vgLightCrackF', { x: u.x, y: u.y + 1, seed: 7 + i, t0: b.L, life: 2.2 });
        Fx.kind('vgFlowerF', { x: P.x, y: P.y, r: 36, rot: i * 0.4, t0: b.L, life: 0.8 });
        Fx.ring({ x: u.x, y: u.y, r0: 10, r1: lastOne ? 220 : 120, life: 0.7, t0: b.L, tones: KS_GLOW });
        V.lights.push({ x: u.x, y: u.y - 60, r: 150, col: KS_LIGHT, a: 0.4, t0: b.L, life: 0.45 });
        V.shake = { t0: b.L, amp: lastOne ? 10 : 6, down: true, len: lastOne ? 0.7 : 0.4 };
        if (lastOne) { V.vgFrame = { t0: b.L, x: P.x, y: P.y }; Sfx.play('vgGreatLand', b.L - t); }
      }
    }
  });
  if (due('say2', U.raise)) ksSay(V, a.actor, 'Every one of these was somebody.', U.raise + 0.1, 1.9);
  // ---- what it keeps
  if (due('ret', U.out - 0.55)) { const P = L(); Fx.kind('vgReturnF', { x: P.x, y: P.y, n: 160, t0: U.out - 0.55, life: 0.95 }); Sfx.play('vgGather', U.out - 0.55 - t); }
  if (due('out', U.out)) {
    Sfx.play('vgUltOut', U.out - t);
    const P = L();
    Fx.kind('vgShutF', { x: P.x, y: P.y, r: 240, t0: U.out, life: 0.45 });
    V.lights.push({ x: P.x, y: P.y, r: 140, col: KS_LIGHT, a: 0.7, t0: U.out, life: 0.25 });
  }
  if (due('seam', U.black)) { const P = L(); Sfx.play('vgShutClick', U.black - t); Fx.kind('vgSeamF', { x: P.x, y: P.y, t0: U.black, life: U.relight - U.black }); }
};
// a ribbon of one fighter's ember colour behind a small lantern on its way down (the same path as vgDropF's spin)
FX_KINDS.vgRibbonF = function (q, e, u, dt) {
  for (let i = 2; i < 22; i++) {
    const t2 = dt - i * 0.03; if (t2 < 0) break;
    const kk = smooth(clamp(t2 / Math.max(0.01, e.life), 0, 1)), s2 = (1 - kk) * e.spin, a2 = t2 * 3 + e.ph;
    const x = e.x + Math.cos(a2) * s2, y = lerp(e.y0, e.y1, kk) + Math.sin(a2) * s2 * 0.3, A = 1 - i / 22;
    vgPx(q, x, y, e.col, A); vgPx(q, x, y + 1, e.col, A * 0.5); if (i % 3 === 0) vgPx(q, x + 1, y, '#ffffff', A * 0.5);
  }
};
// the clock: slowed through the close-up; all but held on the opening; slowed for the last great lantern; slowed as he
// shuts it
function vgUltRate(a, t) {
  const U = a.vgU; if (!U || t < U.close) return 1;
  if (t < U.open - 0.04) return lerp(1, 0.5, smooth(clamp((t - U.close) / 0.5, 0, 1)));
  if (t < U.open) return 1;
  if (t < U.open + 0.1) return 0.07;
  if (t < U.open + 0.6) return lerp(0.5, 1, smooth((t - U.open - 0.1) / 0.5));
  if (t > U.last - 0.45 && t < U.last) return lerp(1, 0.3, smooth((t - U.last + 0.45) / 0.15));
  if (t >= U.last && t < U.last + 0.1) return 0.06;
  if (t >= U.last + 0.1 && t < U.last + 0.5) return lerp(0.35, 1, smooth((t - U.last - 0.1) / 0.4));
  if (t > U.out - 0.1 && t < U.black + 0.3) return 0.55;
  return 1;
}
{
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act;
    return a && a.id === 'vgUlt' && a.vgU && Settings.motion !== 'reduced' ? r * vgUltRate(a, t) : r;
  };
  // the bars, and the two impact frames (the opening, the last great lantern), over the whole stage
  const im0 = View.drawImpact;
  View.drawImpact = function (g, t) {
    im0.call(this, g, t);
    const a = this.F && (this.F.act || this.F.lastAct), U = a && a.id === 'vgUlt' && a.vgU; if (!U) return;
    const k = smooth(clamp((t - a.t0 - 0.2) / 0.6, 0, 1)) * (1 - smooth(clamp((t - U.relight - 0.6) / 0.6, 0, 1)));
    if (k > 0) { const h = Math.round(26 * k); g.save(); g.fillStyle = '#000000'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, h + LPAD); g.fillRect(-LPAD, AH - h, AW + LPAD * 2, h + LPAD); g.restore(); }
    for (const [T0, X, Y, big] of [[U.open, null, null, 0], [U.last, this.vgFrame && this.vgFrame.x, this.vgFrame && this.vgFrame.y, 1]]) {
      const q = t - T0; if (q < 0 || q > 0.16) continue;
      g.save();
      if (q < 0.045) {
        g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
        g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(40, 24, 4, 0.6)'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
        if (big && X != null) vgShaftShape(g, Math.round(X), Math.round(Y) + 30, 8, 30);
      } else { g.globalAlpha = 0.25 * (1 - (q - 0.045) / 0.115); g.fillStyle = '#fff0c8'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); }
      g.restore();
    }
  };
}
Object.assign(SOUNDS, {
  vgPlant(S, t) { S.noise(t, 0.25, { filter: 'lowpass', f0: 500, f1: 120, q: 0.8, gain: 0.16 }); S.tone(t, 0.3, { type: 'sine', f0: 90, f1: 55, gain: 0.12, attack: 0.005 }); },
  vgHush(S, t) { S.noise(t, 1.4, { filter: 'lowpass', f0: 1200, f1: 200, q: 0.5, gain: 0.05 }); S.tone(t, 2.0, { type: 'sine', f0: 110, f1: 98, gain: 0.05, attack: 0.6 }); },
  vgLatch(S, t) { S.tone(t, 0.05, { type: 'square', f0: 2400, f1: 1800, gain: 0.04, attack: 0.002 }); S.tone(t + 0.07, 0.05, { type: 'square', f0: 1600, f1: 1200, gain: 0.04, attack: 0.002 }); },
  vgThrowOpen(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 3000, f1: 600, q: 0.6, gain: 0.12 }); S.tone(t, 2.2, { type: 'sine', f0: 392, f1: 392, gain: 0.07, attack: 0.01 }); S.tone(t, 2.2, { type: 'sine', f0: 587, f1: 587, gain: 0.05, attack: 0.01 }); S.tone(t, 2.4, { type: 'sine', f0: 784, f1: 790, gain: 0.04, attack: 0.02 }); S.tone(t, 0.5, { type: 'sine', f0: 70, f1: 40, gain: 0.16, attack: 0.005 }); },
  vgIgnite(S, t) { S.tone(t, 1.2, { type: 'sine', f0: 1046, f1: 1046, gain: 0.05, attack: 0.005 }); S.tone(t, 1.0, { type: 'sine', f0: 1568, f1: 1568, gain: 0.025, attack: 0.005 }); S.noise(t, 0.2, { filter: 'highpass', f0: 4000, f1: 2000, q: 0.5, gain: 0.03 }); },
  vgFall(S, t) { S.swish(t, { dur: 0.7, f0: 300, fp: 1600, f1: 500, q: 0.9, gain: 0.12, peak: 0.95 }); },
  vgGreatLand(S, t) { S.tone(t, 1.6, { type: 'sine', f0: 60, f1: 32, gain: 0.2, attack: 0.004 }); S.noise(t, 1.2, { filter: 'lowpass', f0: 3000, f1: 150, q: 0.6, gain: 0.14 }); S.tone(t, 2.5, { type: 'sine', f0: 523, f1: 523, gain: 0.05, attack: 0.01 }); },
  vgGather(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 500, f1: 3500, q: 0.8, gain: 0.08 }); S.tone(t, 0.6, { type: 'sine', f0: 200, f1: 800, gain: 0.05, attack: 0.3 }); },
  vgShutClick(S, t) { S.tone(t, 0.06, { type: 'square', f0: 900, f1: 500, gain: 0.07, attack: 0.002 }); S.noise(t, 0.08, { filter: 'highpass', f0: 3000, f1: 3000, q: 0.7, gain: 0.06 }); },
});
// ---- ALL SOULS (2026-12-10; his desperation move at 1 health: the rules are js/foes/stranger2-moves.js vgDespPlan)
//   the break      at 1 health he staggers; lifts the lantern and crushes it in his hand: one held frame, paper and glass
//                  bursting, its flame running down into him; from then on his own ember lights him from inside (vgGlow:
//                  his seams, hem and stole burn gold)
//   the wheel      he rises off the floor; every lantern in the hall flies in behind him into two great rings turning
//                  opposite ways, spokes of light between (the Wheel of Souls)
//   the comets     the wheel throws its lanterns down at them, two each, on curving trails
//   the dark       every light goes out but their own embers, glowing in their chests; he steps out of the dark beside each
//                  of them in turn (a ring of light closes on whoever is next) and strikes with an open palm
//   the sun        back at the wheel's middle, he draws every lantern left into one sun over his head; holds it; brings it
//                  down on all of them: a dome of light over the party, the last landing in slow motion
//   the end        embers like snow; he sinks to his knees, the light going out of him. If one of them stands, he yields
{
  const P = KS_POSES, add = (n, hx, hy, sa, o = {}) => { P[n] = ks(hx, hy, sa, o); };
  add('dsStagger', 9, -36, -84, { lean: 5, tip: 18, drop: 4, lHx: 4, lHy: -38, lg: 0.3 });
  add('dsLift', 16, -56, -96, { vgGrip: -1, tip: -14, lean: -3, lHx: 14, lHy: -70, lg: 1, open: 1 });
  add('dsCrush', 16, -56, -96, { vgGrip: -1, tip: -16, lean: -3, lHx: 16, lHy: -74, lg: 0, vgHide: 1, drop: 1 });
  add('dsRise', 17, -56, -70, { vgGrip: -0.6, tip: -10, lean: -2, lHx: 22, lHy: -66, open: 1, vgHide: 1, lg: 0, drop: -2, ff: 3, fb: -3 });
  add('dsCall', 17, -54, -70, { vgGrip: -0.6, tip: -4, lean: 2, lHx: 28, lHy: -52, open: 1, vgHide: 1, lg: 0 });
  add('dsCall2', 17, -56, -74, { vgGrip: -0.6, tip: -12, lean: -1, lHx: 24, lHy: -70, open: 1, vgHide: 1, lg: 0 });
  // (the dark) out of the light at their side: staff level across him in both hands, drawn back and charged, then pushed
  add('dsHold', 2, -42, -4, { lean: -4, tip: -3, lHx: 22, lHy: -43, vgHide: 1, lg: 0, ff: 7, fb: -7, drop: 3 });
  add('dsCharge', -2, -43, -6, { lean: -7, tip: -5, lHx: 18, lHy: -44, vgHide: 1, lg: 0, ff: 9, fb: -9, drop: 5 });
  add('dsPush', 22, -40, 2, { lean: 10, tip: 7, lHx: 44, lHy: -40, vgHide: 1, lg: 0, ff: 14, fb: -10, drop: 4 });
  add('dsPalmB', 10, -44, -80, { lean: -3, tip: -4, lHx: -6, lHy: -46, vgHide: 1, lg: 0, ff: 6, fb: -6 });
  add('dsPalm', 12, -42, -70, { lean: 8, tip: 8, drop: 3, lHx: 28, lHy: -46, open: 1, vgHide: 1, lg: 0, ff: 11, fb: -9 });
  add('dsSunUp', 16, -58, -100, { vgGrip: -1, tip: -24, lean: -5, lHx: 10, lHy: -84, open: 1, vgHide: 1, lg: 0, drop: -3 });
  add('dsSun', 17, -60, -104, { vgGrip: -1, tip: -26, lean: -6, lHx: 8, lHy: -88, open: 1, vgHide: 1, lg: 0, drop: -3 });
  add('dsSmash', 14, -46, -50, { lean: 9, tip: 12, drop: 4, lHx: 26, lHy: -40, open: 1, vgHide: 1, lg: 0, ff: 10, fb: -8 });
  // (2026-12-10) worn out after the orbs: down on one knee, the staff planted upright to hold himself, head bowed, breathing
  add('dsKneel', 13, -40, -88, { lean: 9, tip: 26, drop: 18, ff: 12, fb: -9, lHx: 12, lHy: -36, vgHide: 1, lg: 0 });
  add('dsKneel2', 13, -41, -88, { lean: 8, tip: 22, drop: 17, ff: 12, fb: -9, lHx: 12, lHy: -38, vgHide: 1, lg: 0 });
  add('dsSpent', 9, -30, -70, { lean: 7, tip: 24, drop: 12, lHx: 8, lHy: -28, vgHide: 1, lg: 0 });
}
// where the wheel turns, and where the party stands (worked out once, as it starts)
function vgDW(V, a) {
  if (a.vgDW) return a.vgDW;
  const u = a.actor, hs = V.F.living('hero'), px = hs.length ? hs.reduce((n, h) => n + h.x, 0) / hs.length : 260, py = hs.length ? hs.reduce((n, h) => n + h.y, 0) / hs.length : FIGHT_Y;
  return (a.vgDW = { cx: u.x + 4, cy: u.y - 100, sy: u.y - 158, px, py, hx: u.x, hy: u.y });
}
const VG_WI = 12, VG_WO = 20, VG_WRI = 46, VG_WRO = 84;
// a wheel slot's place at t (ring 0 inner, 1 outer)
function vgSlot(W, D, ring, k, t) {
  const N = ring ? VG_WO : VG_WI, r = ring ? VG_WRO : VG_WRI, an = k / N * TAU + (t - D.wheel) * (ring ? -0.35 : 0.6);
  return { x: W.cx + Math.cos(an) * r, y: W.cy + Math.sin(an) * r * 0.92 };
}
// which outer slot each comet leaves from
const vgCometSlot = j => (j * 7 + 3) % VG_WO;
// his height off the floor through it, his place (the blinks), and how much of him shows
function vgDespPlace(V, a, t, v, p) {
  const D = a.vgD, W = vgDW(V, a), u = a.actor; if (!D) return;
  const up = smooth(clamp((t - D.rise) / 1.2, 0, 1)) * (1 - smooth(clamp((t - D.land) / 0.5, 0, 1)));
  v.lift = (v.lift || 0) - Math.round(34 * up + Math.sin(t * 2.2) * 2 * up);
  v.alpha = 1;
  // the dark: he is a light, flying to each of them in turn; out of it at their side, staff level, charging, pushing
  if (t >= D.dark + 0.3 && t < D.gather) {
    v.alpha = 0;
    for (const b of a.blows.filter(q => q.def.vgEach === 3)) if (t >= b.L - 1.5 && t < b.L + 0.4) {
      const tv = vgTv(V, b.tgt); v.x = Math.round(tv.x + VG_REACH); v.y = tv.y; v.lift = 0; v.flip = true;
      v.alpha = t < b.L - 1.42 ? 0.5 : t > b.L + 0.33 ? 0.5 : 1;
    }
  }
  if (t >= D.gather && t < D.gather + 0.25) v.alpha = Math.floor((t - D.gather) * 40) % 2 ? 1 : 0.5;
}
VG_PLACE.vgDesp = vgDespPlace;
// how far ahead of him the staff's tip is at the push (ksRig of dsPush: top 86): he stands that far off, less a little
const VG_REACH = 80;
VG_AFTER.vgDesp = function (V, a, t, v, p) {
  const D = a.vgD; if (!D) return;
  vgCue(a, t, VG_CUE);
  // his own ember, lighting him from inside, from the crush to the end
  const gw = t < D.crush ? 0 : t < D.sink ? 1 : 1 - clamp((t - D.sink) / 1.2, 0, 1);
  p.vgGlow = gw;
  if (gw > 0 && v.alpha > 0.4) V.lights.push({ x: v.x - 6, y: v.y + (v.lift || 0) - 50, r: 44 + 10 * gw, col: KS_LIGHT, a: 0.22 * gw, t0: t, life: 0.004 });
};
FX_KINDS.vgWheelF = function (q, e, u, dt, t) {
  const D = e.D, W = e.W;
  const dark = t >= D.dark ? (t < D.gather ? 1 : 0.6) : 0, pull = t >= D.gather ? smooth(clamp((t - D.gather) / (D.held - D.gather - 0.2), 0, 1)) : 0;
  if (pull >= 1) return;
  const fade = clamp((t - D.wheel) / 0.6, 0, 1);
  // the spokes and the dotted circle at the middle (lit only while the wheel is)
  if (!dark && t > D.full - 0.6) {
    const k = clamp((t - D.full + 0.6) / 0.6, 0, 1) * (1 - pull), fl = Math.floor(t * 12) % 2 ? 1 : 0.75;
    for (let i = 0; i < VG_WI; i++) { const S = vgSlot(W, D, 0, i, t); vgLn(q, lerp(W.cx, S.x, 0.25), lerp(W.cy, S.y, 0.25), S.x, S.y, KS_GLOW[2], 0.5 * k * fl, 2); }
    for (let i = 0; i < 40; i += 1) { const an = i / 40 * TAU - (t - D.wheel) * 0.9; vgPx(q, W.cx + Math.cos(an) * 24, W.cy + Math.sin(an) * 22, i % 4 ? KS_GLOW[2] : '#ffffff', 0.75 * k); }
    for (let i = 0; i < VG_WO; i++) { const A = vgSlot(W, D, 1, i, t), B = vgSlot(W, D, 1, i + 1, t); vgLn(q, A.x, A.y, B.x, B.y, KS_GLOW[3], 0.25 * k, 3); }
  }
  for (const ring of [0, 1]) {
    const N = ring ? VG_WO : VG_WI;
    for (let k = 0; k < N; k++) {
      if (ring && e.out) { const j = e.out.indexOf(k); if (j >= 0 && t >= e.outT[j]) continue; }
      const h = n => hash2(k + ring * 50, n, 991), st = D.wheel + h(1) * 1.0, s = clamp((t - st) / 0.7, 0, 1); if (s <= 0) continue;
      const S = vgSlot(W, D, ring, k, t), fx = h(2) * AW, fy = 30 + h(3) * 200;
      let x = lerp(fx, S.x, easeOut(s)), y = lerp(fy, S.y, easeOut(s)) - Math.sin(s * Math.PI) * 30;
      if (pull > 0) { const sp = pull * pull, an = Math.atan2(y - W.cy, x - W.cx) + pull * 3; const r = Math.hypot(x - W.cx, y - W.cy) * (1 - sp); x = W.cx + Math.cos(an) * r; y = W.cy + Math.sin(an) * r; }
      if (s < 1) for (let j = 1; j < 4; j++) { const s2 = clamp(s - j * 0.06, 0, 1); vgPx(q, lerp(fx, S.x, easeOut(s2)), lerp(fy, S.y, easeOut(s2)) - Math.sin(s2 * Math.PI) * 30, KS_GLOW[2], 0.75 - j * 0.2); }
      const lit = dark ? 0 : 1;
      if (lit) vgBloom(q, x, y, ring ? 6 : 5, 0.3 * fade);
      vgLampPx(q, x, y, lit, ring ? 1.2 : 0.95, dark ? 0.75 : 1);
    }
  }
};
// a lantern thrown down off the wheel at one of them: a curving dive, a trail in a soul's colour
FX_KINDS.vgCometF = function (q, e, u, dt) {
  const at = k => ({ x: lerp(e.x0, e.x1, k) + Math.sin(k * Math.PI) * e.bend, y: lerp(e.y0, e.y1, k * k) });
  const k = clamp(u, 0, 1);
  for (let j = 1; j < 16; j++) { const kk = k - j * 0.025; if (kk < 0) break; const P = at(easeIn(kk)); vgPx(q, P.x, P.y, j < 4 ? '#ffffff' : e.col, 1 - j / 16); vgPx(q, P.x + 1, P.y, e.col, 0.75 - j / 22); if (j % 4 === 0) vgPx(q, P.x + (hash2(j, e.seed, 3) - 0.5) * 6, P.y + (hash2(j, e.seed, 4) - 0.5) * 6, KS_GLOW[1], 0.5); }
  const P = at(easeIn(k));
  vgBloom(q, P.x, P.y, 8, 0.45, e.col);
  vgLampPx(q, P.x, P.y, 1, 1.3, 1, (e.x1 - e.x0) * 0.002);
};
// a fighter's own ember, glowing in their chest in the dark
FX_KINDS.vgHeartF = function (q, e, u, dt) {
  const A = u < 0.08 ? u / 0.08 : u > 0.9 ? (1 - u) / 0.1 : 1, b = Math.floor(dt * 2.6) % 2 ? 1 : 0.75;
  vgBloom(q, e.x, e.y, 7 * b, 0.4 * A, e.col); vgRect(q, e.x - 1, e.y - 1, 3, 3, e.col, A); vgPx(q, e.x, e.y, '#ffffff', A);
};
// the ring of light closing on whoever he will step out beside next (the cue in the dark)
FX_KINDS.vgCloseRingF = function (q, e, u) {
  const r = lerp(34, 6, easeIn(u)), n = Math.round(r * 5);
  for (let i = 0; i < n; i++) { const an = i / n * TAU + u * 2; vgPx(q, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.35, i % 3 ? KS_GLOW[1] : '#ffffff', 0.5 + 0.5 * u); }
};
// where he steps out of the dark: a slit of light opening and shutting, sparks thrown off it
FX_KINDS.vgBlinkF = function (q, e, u, dt) {
  const w = Math.round(6 * Math.sin(Math.PI * clamp(u * 1.4, 0, 1))), h = 56;
  if (w > 0) { vgRect(q, e.x - w, e.y - h, w * 2 + 1, h, KS_GLOW[1], 0.5); vgRect(q, e.x, e.y - h - 6, 1, h + 10, '#ffffff', 1); vgBloom(q, e.x, e.y - h / 2, 18, 0.3); }
  for (let i = 0; i < 12; i++) { const an = hash2(i, e.seed, 1) * TAU, sp = 40 + 60 * hash2(i, e.seed, 2); vgPx(q, e.x + Math.cos(an) * sp * dt, e.y - 28 + Math.sin(an) * sp * dt + 30 * dt * dt, KS_GLOW[i % 3], 1 - u); }
};
// where the sun is at t
function vgSunAt(D, W, t) {
  if (t < D.fall) return { x: W.cx, y: lerp(W.cy, W.sy, smooth(clamp((t - D.gather) / (D.held - D.gather), 0, 1))) };
  const k = easeIn(clamp((t - D.fall) / (D.land - D.fall), 0, 1));
  return { x: lerp(W.cx, W.hx - 4, k), y: lerp(W.sy, W.hy - 60, k) };
}
// the staff charging, held level at their side: motes drawn in along it, a knot of light at its head that grows and
// shivers, the shaft lit from inside
FX_KINDS.vgChargeF = function (q, e, u, dt, t) {
  const v = View.of(e.u); if (!v || t > e.bL) return;
  const G = v.p ? ksRig(v.p) : null, k = clamp(dt / 1.2, 0, 1), H = vgAt(v, G ? G.top : { x: 44, y: -44 }), B = vgAt(v, G ? G.butt : { x: -26, y: -44 });
  for (let i = 0; i <= 70; i++) { const s = i / 70; if (s > k * 1.1) break; vgPx(q, lerp(H.x, B.x, s), lerp(H.y, B.y, s), s < 0.3 ? '#ffffff' : KS_GLOW[1], (1 - s) * 0.6 * k); }
  for (let i = 0; i < 26; i++) {
    const h = n => hash2(i, n, 1031 + e.seed), ph = (dt * 1.3 + h(1)) % 1, an = h(2) * TAU, r = 46 * (1 - easeIn(ph));
    vgPx(q, H.x + Math.cos(an) * r, H.y + Math.sin(an) * r * 0.7, i % 3 ? KS_GLOW[2] : '#ffffff', ph * k);
  }
  const R = 2 + 7 * easeIn(k) + (Math.floor(t * 30) % 2), j = k > 0.7 ? (hash2(Math.floor(t * 30), 3, 7) - 0.5) * 2 : 0;
  vgBloom(q, H.x + j, H.y, R * 2.2, 0.45 * k); vgBloom(q, H.x + j, H.y, R, 0.7 * k, KS_GLOW[1]);
  vgRect(q, H.x + j - 1, H.y - 1, 3, 3, '#ffffff', k);
  if (k > 0.5) for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * 3, L = R + 4 + 6 * k; vgLn(q, H.x + Math.cos(an) * R, H.y + Math.sin(an) * R, H.x + Math.cos(an) * L, H.y + Math.sin(an) * L, KS_GLOW[1], 0.6 * (k - 0.5) * 2, 1); }
};
// the push: a wedge of light driven off the staff's head through them, streaks running ahead of it
FX_KINDS.vgPushF = function (q, e, u, dt) {
  const k = easeOut(clamp(u * 2.2, 0, 1)), A = 1 - clamp((u - 0.35) / 0.65, 0, 1), X = lerp(e.x, e.x1, k);
  for (let x = Math.round(e.x); x >= X; x -= 1) { const s = (e.x - x) / Math.max(1, e.x - e.x1), w = 2 + s * 16; for (let y = -w; y <= w; y += 1) if (Math.abs(y) > w - 2 || (x + y) % 3 === 0) vgPx(q, x, e.y + y, Math.abs(y) > w - 2 ? KS_GLOW[1] : KS_GLOW[2], A * (0.4 + 0.6 * s)); }
  for (let y = -18; y <= 18; y++) { vgPx(q, X, e.y + y, '#ffffff', A); vgPx(q, X - 1, e.y + y, KS_GLOW[1], A); }
  for (let i = 0; i < 12; i++) { const yy = (hash2(i, e.seed, 5) - 0.5) * 40, L = 10 + 20 * hash2(i, e.seed, 6); vgLn(q, X - 4, e.y + yy, X - 4 - L, e.y + yy, '#ffffff', A * 0.75, 1); }
};
// the sun: every lantern drawn into one disc over him; held; brought down on all of them
FX_KINDS.vgSunF = function (q, e, u, dt, t) {
  const D = e.D, W = e.W;
  if (t >= D.land) return;
  const g = clamp((t - D.gather) / (D.held - D.gather), 0, 1), R = Math.round(4 + 22 * smooth(g) + (t > D.held ? 3 * Math.sin(t * 9) : 0));
  const S0 = vgSunAt(D, W, t), x = S0.x, y = S0.y;
  if (t >= D.fall) for (let j = 1; j < 10; j++) { const S2 = vgSunAt(D, W, t - j * 0.03); vgBloom(q, S2.x, S2.y, R * (1 - j / 12), 0.25, KS_GLOW[2]); }
  vgBloom(q, x, y, R * 2.4, 0.35); vgBloom(q, x, y, R * 1.5, 0.5, KS_GLOW[1]);
  for (let j = -R; j <= R; j++) { const w = Math.round(R * Math.sqrt(1 - (j / (R + 0.5)) ** 2)); for (let i = -w; i <= w; i++) { const d = Math.hypot(i, j) / R; vgPx(q, x + i, y + j, d < 0.5 ? '#ffffff' : d < 0.8 ? KS_GLOW[1] : d < 0.95 ? KS_GLOW[2] : KS_GLOW[3]); } }
  // its rim boils: short tongues of light round it
  for (let i = 0; i < 24; i++) { const an = i / 24 * TAU + t * 0.8, L = 2 + 4 * hash2(i, Math.floor(t * 12), 997); for (let s = 0; s < L; s++) vgPx(q, x + Math.cos(an) * (R + 1 + s), y + Math.sin(an) * (R + 1 + s), s < 2 ? KS_GLOW[1] : KS_GLOW[3], 1 - s / (L + 1)); }
};
// the dome of light over the party where the sun lands
FX_KINDS.vgDomeF = function (q, e, u, dt) {
  const k = easeOut(clamp(u * 1.8, 0, 1)), rx = 14 + 170 * k, ry = 6 + 78 * k, A = 1 - clamp((u - 0.3) / 0.7, 0, 1), fl = Math.floor(dt * 20) % 2 ? 1 : 0.75;
  for (let i = 0; i <= 160; i++) { const an = Math.PI + i / 160 * Math.PI; vgPx(q, e.x + Math.cos(an) * rx, e.y + Math.sin(an) * ry, i % 5 ? KS_GLOW[1] : '#ffffff', A * fl); vgPx(q, e.x + Math.cos(an) * rx * 0.96, e.y + Math.sin(an) * ry * 0.96, KS_GLOW[2], A * 0.5); }
  for (let i = 0; i <= 120; i++) { const an = i / 120 * TAU; vgPx(q, e.x + Math.cos(an) * rx, e.y + Math.sin(an) * ry * 0.22, KS_GLOW[2], A); }
};
// embers falling like snow after it
FX_KINDS.vgSnowF = function (q, e, u, dt) {
  for (let i = 0; i < e.n; i++) {
    const h = n => hash2(i, n, 1009), st = h(1) * 1.2, s = dt - st; if (s < 0) continue;
    const y = -10 + s * (14 + 12 * h(2)) + h(3) * 80, x = h(4) * AW + Math.sin(s * 1.3 + i) * 6, A = clamp(s / 0.4, 0, 1) * (1 - u);
    vgPx(q, x, y, i % 4 ? KS_GLOW[2] : '#ffffff', A); if (i % 3 === 0) vgPx(q, x, y + 1, KS_GLOW[3], A * 0.5);
  }
};
// the lantern crushed in his hand: paper and glass, and its flame running down the staff into him
FX_KINDS.vgCrushF = function (q, e, u, dt) {
  for (let i = 0; i < 26; i++) {
    const an = hash2(i, 5, 1013) * TAU, sp = 40 + 90 * hash2(i, 6, 1013), x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt * 0.8 + 60 * dt * dt;
    vgPx(q, x, y, i % 3 ? '#fff0c0' : i % 2 ? '#d8f0ff' : '#d8b874', 1 - u); if (i % 2) vgPx(q, x + 1, y, '#8a6a3a', (1 - u) * 0.75);
  }
  for (let i = 0; i < 14; i++) { const k = clamp(dt * 1.6 - i * 0.05, 0, 1); if (k <= 0 || k >= 1) continue; vgPx(q, lerp(e.x, e.x1, k) + Math.sin(k * 12 + i) * 1.5, lerp(e.y, e.y1, k), i % 3 ? KS_GLOW[1] : '#ffffff', 1 - k * 0.5); }
};
VG_FX.vgDesp = function (V, a, t, due, dir) {
  const D = a.vgD; if (!D) return;
  const W = vgDW(V, a), av = vgTv(V, a.actor), u0 = a.actor;
  // ---- the break
  if (due('say', D.stag + 0.2)) ksSay(V, u0, 'Not yet.', D.stag + 0.3, 1.2);
  if (due('lift', D.lift)) Sfx.play('vgUltOpen', D.lift - t);
  if (due('crush', D.crush)) {
    const L = ksLampAt(av);
    Sfx.play('vgCrush', D.crush - t);
    Fx.kind('vgCrushF', { x: L.x, y: L.y, x1: av.x - 6, y1: av.y - 50, t0: D.crush, life: 1.0 });
    Fx.ring({ x: L.x, y: L.y, r0: 4, r1: 90, ry: 0.9, life: 0.5, t0: D.crush, tones: KS_GLOW });
    V.lights.push({ x: L.x, y: L.y, r: 90, col: KS_LIGHT, a: 0.35, t0: D.crush, life: 0.4 });
    V.shake = { t0: D.crush, amp: 5, len: 0.4 };
  }
  if (due('say2', D.rise + 0.2)) ksSay(V, u0, 'There\'s one more thing I want you to see.', D.rise + 0.3, 2.2);
  // ---- the wheel
  if (due('wheel', D.wheel)) {
    const comets = a.blows.filter(b => b.def.vgEach === 1 || b.def.vgEach === 2).sort((p, q) => p.L - q.L);
    Fx.kind('vgWheelF', { D, W, out: comets.map((b, j) => vgCometSlot(j)), outT: comets.map(b => b.L - 0.9), t0: D.wheel, life: D.held - D.wheel + 0.2 });
    Sfx.play('vgWheel', D.wheel - t);
    Fx.ring({ x: W.cx, y: W.cy, r0: 10, r1: 160, ry: 0.92, life: 0.9, t0: D.full, tones: KS_GLOW });
  }
  if (due('full', D.full)) { Sfx.play('vgIgnite', D.full - t); V.lights.push({ x: W.cx, y: W.cy, r: 150, col: KS_LIGHT, a: 0.3, t0: D.full, life: 0.5 }); }
  if (t > D.full && t < D.dark) V.lights.push({ x: W.cx, y: W.cy, r: 130, col: KS_LIGHT, a: 0.14, t0: t, life: 0.004 });
  // ---- the comets
  a.blows.filter(b => b.def.vgEach === 1 || b.def.vgEach === 2).sort((p, q) => p.L - q.L).forEach((b, j) => {
    const go = b.L - 0.9, u = b.tgt, col = ['#ffe8a8', '#ffc8d8', '#d8c8ff', '#c8f0d0', '#c8e8ff'][j % 5];
    if (due('c' + j, go)) { const S = vgSlot(W, D, 1, vgCometSlot(j), go), P = vgMid(V, u); Fx.kind('vgCometF', { x0: S.x, y0: S.y, x1: P.x, y1: P.y, bend: (j % 2 ? 1 : -1) * 50, col, seed: j, t0: go, life: 0.9 }); Sfx.play('vgFall', go - t); }
    if (due('ch' + j, b.L)) { const P = vgMid(V, u); vgBurst(V, u, b.L, 0.8); Fx.kind('vgFlowerF', { x: P.x, y: P.y, r: 22, col, rot: j, t0: b.L, life: 0.55 }); }
  });
  // ---- the dark
  if (due('dark', D.dark)) {
    Sfx.play('vgShutClick', D.dark - t); Sfx.play('vgHeart', D.dark + 0.4 - t);
    for (const h of V.F.living('hero')) { const hv = vgTv(V, h); Fx.kind('vgHeartF', { x: hv.x, y: hv.y - 26, col: VG_EMBER[h.kind] || KS_GLOW[2], t0: D.dark + 0.2, life: D.gather - D.dark }); }
  }
  if (t > D.dark && t < D.gather) for (const h of V.F.living('hero')) { const hv = vgTv(V, h); V.lights.push({ x: hv.x, y: hv.y - 26, r: 34, col: [255, 200, 150], a: 0.3, t0: t, life: 0.004 }); }
  // he becomes a light: from the middle of the wheel to each of them, and back again at the end
  const bl = a.blows.filter(q => q.def.vgEach === 3).sort((p, q) => p.L - q.L), spot = b => { const tv = vgTv(V, b.tgt); return { x: tv.x + VG_REACH, y: tv.y }; };
  if (due('vanish', D.dark + 0.3)) { Fx.kind('vgBlinkF', { x: W.hx, y: W.hy - 30, seed: 1, t0: D.dark + 0.3, life: 0.4 }); Sfx.play('vgBlink', D.dark + 0.3 - t); }
  bl.forEach((b, j) => {
    const S = spot(b), from = j ? spot(bl[j - 1]) : { x: W.hx, y: W.hy }, go = b.L - 2.1;
    if (due('f' + j, go)) { Fx.kind('vgCometF', { x0: from.x, y0: from.y - 40, x1: S.x, y1: S.y - 40, bend: (j % 2 ? 1 : -1) * 60, col: '#fff0c0', seed: 30 + j, t0: go, life: 0.6 }); Sfx.play('vgFall', go - t); }
    if (due('b' + j, b.L - 1.5)) { Fx.kind('vgBlinkF', { x: S.x, y: S.y, seed: j + 2, t0: b.L - 1.5, life: 0.45 }); Fx.ring({ x: S.x, y: S.y - 30, r0: 4, r1: 46, ry: 0.9, life: 0.4, t0: b.L - 1.5, tones: KS_GLOW }); Sfx.play('vgBlink', b.L - 1.5 - t); }
    if (due('ch' + j + 'c', b.L - 1.2)) { Fx.kind('vgChargeF', { u: b.actor || a.actor, bL: b.L, seed: j, t0: b.L - 1.2, life: 1.2 }); Sfx.play('vgCharge', b.L - 1.2 - t); }
    if (due('r' + j, b.L - 0.85)) { const tv = vgTv(V, b.tgt); Fx.kind('vgCloseRingF', { x: tv.x, y: tv.y - 22, t0: b.L - 0.85, life: 0.85 }); }
    if (due('bh' + j, b.L)) {
      const P = vgMid(V, b.tgt), tv = vgTv(V, b.tgt);
      Fx.kind('vgPushF', { x: S.x - 60, y: S.y - 34, x1: tv.x - 50, seed: j, t0: b.L, life: 0.6 });
      Fx.kind('vgFlowerF', { x: P.x + 4, y: P.y, r: 30, t0: b.L, life: 0.5 });
      Fx.sparks({ x: P.x, y: P.y, dx: -1, dy: -0.2, n: 22, speed: 190, t0: b.L, tones: KS_GLOW });
      V.lights.push({ x: P.x, y: P.y, r: 80, col: KS_LIGHT, a: 0.4, t0: b.L, life: 0.3 }); V.shake = { t0: b.L, amp: 6, len: 0.3 };
    }
    if (due('bo' + j, b.L + 0.4)) Fx.kind('vgBlinkF', { x: S.x, y: S.y, seed: j + 9, t0: b.L + 0.4, life: 0.3 });
  });
  if (bl.length && due('home', bl[bl.length - 1].L + 0.45)) { const S = spot(bl[bl.length - 1]); Fx.kind('vgCometF', { x0: S.x, y0: S.y - 40, x1: W.hx, y1: W.hy - 40, bend: -50, col: '#fff0c0', seed: 40, t0: bl[bl.length - 1].L + 0.45, life: 0.6 }); }
  // ---- the sun
  if (due('back', D.gather)) { Fx.kind('vgBlinkF', { x: W.hx, y: W.hy - 30, seed: 20, t0: D.gather, life: 0.4 }); Sfx.play('vgGather', D.gather - t); Fx.kind('vgSunF', { D, W, t0: D.gather, life: D.land - D.gather + 0.1 }); }
  if (due('held', D.held)) { Sfx.play('vgThrowOpen', D.held - t); Fx.kind('vgRaysF', { x: W.cx, y: W.sy, n: 18, len: 380, t0: D.held, life: D.land - D.held + 0.3 }); Fx.ring({ x: W.cx, y: W.sy, r0: 20, r1: 200, ry: 0.9, life: 0.7, t0: D.held, tones: KS_GLOW }); V.shake = { t0: D.held, amp: 3, len: 0.5 }; }
  if (t > D.gather && t < D.land) { const S = vgSunAt(D, W, t); V.lights.push({ x: S.x, y: S.y, r: 80 + 70 * clamp((t - D.gather) / 2, 0, 1), col: [255, 236, 190], a: 0.3, t0: t, life: 0.004 }); }
  if (due('fall', D.fall)) Sfx.play('vgFall', D.fall - t);
  if (due('land', D.land)) {
    // the sun taken into himself: it bursts out of him into the orbs
    const X = W.hx - 4, Y = W.hy - 60;
    Sfx.play('vgGreatLand', D.land - t);
    Fx.kind('vgPillarF', { x: X, y: W.hy, w: 50, t0: D.land, life: 0.9 });
    Fx.kind('vgLightCrackF', { x: X, y: W.hy + 2, seed: 41, t0: D.land, life: 2.6 });
    Fx.ring({ x: X, y: Y, r0: 10, r1: 220, ry: 0.9, life: 0.8, t0: D.land, tones: KS_GLOW });
    Fx.kind('epFloorRingF', { x: X, y: W.hy, r0: 10, r1: 160, t0: D.land, life: 0.9 });
    V.shake = { t0: D.land, amp: 8, len: 0.6 };
    V.vgFrameD = { t0: D.land, x: X, y: Y };
    const sh = a.blows.filter(q => q.def.vgOrb).sort((p, q) => p.L - q.L);
    Fx.kind('dsOrbsF', { V, shots: sh, from: { x: X, y: Y }, spots: sh.map((q, j) => vgOrbSpot(V, q, j)), t0: D.land, life: (sh.length ? sh[sh.length - 1].L : D.land) - D.land + 0.4 });
  }
  a.blows.filter(q => q.def.vgOrb).sort((p, q) => p.L - q.L).forEach((b, j, all) => {
    const S = vgOrbSpot(V, b, j); void all;
    if (due('oc' + j, b.L - 0.6)) Sfx.play('vgCharge', b.L - 0.6 - t);
    if (due('sh' + j, b.L)) {
      const P = vgMid(V, b.tgt);
      Fx.kind('dsBeamF', { x0: S.x, y0: S.y, x1: P.x, y1: P.y, t0: b.L, life: 0.35 });
      Fx.kind('vgFlowerF', { x: P.x, y: P.y, r: 22, rot: j, t0: b.L, life: 0.45 });
      Fx.kind('epFloorRingF', { x: P.x, y: b.tgt.y, r0: 4, r1: 36, t0: b.L, life: 0.45 });
      Fx.sparks({ x: P.x, y: P.y, dx: Math.sign(P.x - S.x) || -1, dy: 0.3, n: 12, speed: 140, t0: b.L, tones: KS_GLOW });
      V.lights.push({ x: P.x, y: P.y, r: 50, col: KS_LIGHT, a: 0.35, t0: b.L, life: 0.2 }); V.shake = { t0: b.L, amp: 3, len: 0.15 };
    }
  });
  // ---- the end
  if (due('snow', D.s1 + 0.3)) Fx.kind('vgSnowF', { n: 90, t0: D.s1 + 0.3, life: 5 });
};
// the clock: slowed as he crushes it (held on the crush), slowed for the sun's last moment (held on the landing), slowed
// as he sinks
function vgDespRate(a, t) {
  const D = a.vgD; if (!D) return 1;
  if (t > D.lift && t < D.crush - 0.03) return lerp(1, 0.45, smooth(clamp((t - D.lift) / 0.4, 0, 1)));
  if (t >= D.crush && t < D.crush + 0.1) return 0.07;
  if (t >= D.crush + 0.1 && t < D.crush + 0.5) return lerp(0.5, 1, (t - D.crush - 0.1) / 0.4);
  if (t > D.held - 0.2 && t < D.held + 0.4) return 0.55;
  if (t > D.land - 0.4 && t < D.land) return lerp(1, 0.28, smooth((t - D.land + 0.4) / 0.15));
  if (t >= D.land && t < D.land + 0.12) return 0.05;
  if (t >= D.land + 0.12 && t < D.land + 0.6) return lerp(0.35, 1, (t - D.land - 0.12) / 0.48);
  if (t > D.sink && t < D.end) return 0.6;
  return 1;
}
{
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act;
    return a && a.id === 'vgDesp' && a.vgD && Settings.motion !== 'reduced' ? r * vgDespRate(a, t) : r;
  };
  const im0 = View.drawImpact;
  View.drawImpact = function (g, t) {
    im0.call(this, g, t);
    const a = this.F && (this.F.act || this.F.lastAct), D = a && a.id === 'vgDesp' && a.vgD; if (!D) return;
    const k = smooth(clamp((t - a.t0) / 0.5, 0, 1)) * (1 - smooth(clamp((t - D.end) / 0.6, 0, 1)));
    if (k > 0) { const h = Math.round(28 * k); g.save(); g.fillStyle = '#000000'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, h + LPAD); g.fillRect(-LPAD, AH - h, AW + LPAD * 2, h + LPAD); g.restore(); }
    for (const [T0, big] of [[D.crush, 0], [D.land, 1]]) {
      const q = t - T0; if (q < 0 || q > 0.18) continue;
      g.save();
      if (q < 0.05) {
        g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
        g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(40, 24, 4, 0.6)'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
        if (big && this.vgFrameD) { const X = Math.round(this.vgFrameD.x), Y = Math.round(this.vgFrameD.y); vgShaftShape(g, X, Y + 30, 14, 52); }
      } else { g.globalAlpha = 0.25 * (1 - (q - 0.05) / 0.13); g.fillStyle = '#fff0c8'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); }
      g.restore();
    }
  };
}
Object.assign(SOUNDS, {
  vgCrush(S, t) { S.noise(t, 0.35, { filter: 'highpass', f0: 5000, f1: 2500, q: 0.7, gain: 0.12 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 1800, f1: 400, q: 0.9, gain: 0.1 }); S.tone(t, 0.4, { type: 'sine', f0: 80, f1: 40, gain: 0.16, attack: 0.004 }); },
  vgWheel(S, t) { S.tone(t, 2.4, { type: 'sine', f0: 147, f1: 147, gain: 0.05, attack: 1.0 }); S.tone(t, 2.4, { type: 'sine', f0: 220, f1: 220, gain: 0.04, attack: 1.2 }); S.tone(t + 1.0, 1.6, { type: 'sine', f0: 330, f1: 330, gain: 0.03, attack: 0.6 }); },
  vgHeart(S, t) { for (let i = 0; i < 6; i++) { S.tone(t + i * 0.7, 0.12, { type: 'sine', f0: 70, f1: 45, gain: 0.14, attack: 0.005 }); S.tone(t + i * 0.7 + 0.18, 0.1, { type: 'sine', f0: 60, f1: 40, gain: 0.1, attack: 0.005 }); } },
  vgBlink(S, t) { S.noise(t, 0.18, { filter: 'bandpass', f0: 6000, f1: 1500, q: 1.2, gain: 0.07 }); S.tone(t, 0.3, { type: 'sine', f0: 1320, f1: 1980, gain: 0.03, attack: 0.005 }); },
  vgBlinkHit(S, t) { S.noise(t, 0.2, { filter: 'lowpass', f0: 2500, f1: 300, q: 0.8, gain: 0.14 }); S.tone(t, 0.5, { type: 'sine', f0: 660, f1: 660, gain: 0.04, attack: 0.004 }); },
});
// ---- the rest: his old moves (the old fight) keep their effects
{
  const af0 = ART.stranger.actFx;
  ART.stranger.actFx = function (V, a, t, due, dir) { if (VG_FX[a.id]) return VG_FX[a.id](V, a, t, due, dir); if (af0) return af0.call(this, V, a, t, due, dir); };
}

// ---------------------------------------------------------------- his yield: "That's enough." A bow, his thanks, and he goes
function vgYield(V, v, p, t) {
  const u = v.u;
  if (v.vgYT == null) {
    v.vgYT = t; v.fallT = null;
    ksSay(V, u, 'That\'s enough.', t + 0.3, 1.3);
    ksSay(V, u, 'Thank you. All of you.', t + 1.5, 1.7);
    Fx.kind('vgRiseFieldF', { x0: u.x - 260, x1: u.x + 60, y: u.y - 4, n: 40, spread: 2.0, seed: 91, t0: t + 0.9, life: 5 });
    for (const L of V.F.units.filter(q => q.kind === 'keptlamp')) { const lv = V.of(L); if (lv && lv.alpha > 0) Fx.kind('vgRiseLampF', { x: L.x, y0: L.y - KP_UP, y1: -60, s: 1.4, ph: L.id, t0: t + 0.6, life: 3 }); }
    Sfx.play('vgHum', 0.3);
  }
  const k = t - v.vgYT, B = KS_POSES.bowLow, S = KS_POSES.ydUp, G = KS_POSES.ydGo, H = KS_POSES.vgHigh, H2 = KS_POSES.vgHigh2, D = KS_POSES.ldShut;
  const kb = smooth(clamp(k / 0.7, 0, 1)) * (1 - smooth(clamp((k - 1.9) / 0.4, 0, 1)));
  for (const c of ['lean', 'tip', 'drop', 'rHy', 'lHx', 'lHy', 'lg', 'sa']) p[c] = lerp(lerp(p[c], S[c], clamp(k / 0.3, 0, 1)), B[c], kb);
  // (plan 30) his thanks: up out of the bow he lifts the lantern high and opens it, and lets his flame go to them, one
  // ember to each in their own colour; then the lantern is dark in his hand
  if (k > 2.1 && k < 4.3) {
    const ku = smooth(clamp((k - 2.1) / 0.4, 0, 1)) * (1 - smooth(clamp((k - 3.7) / 0.5, 0, 1))), kh = smooth(clamp((k - 2.6) / 0.4, 0, 1));
    for (const c of ['rHx', 'rHy', 'sa', 'vgGrip', 'tip', 'lean', 'lHx', 'lHy', 'open', 'drop']) if (typeof H[c] === 'number') p[c] = lerp(p[c] || 0, lerp(H[c], H2[c], kh), ku);
  }
  if (k > 2.7) p.lg = Math.max(0, 1 - (k - 2.7) / 0.25);
  if (k > 2.1 && k <= 2.7) p.lg = lerp(p.lg, 1, smooth(clamp((k - 2.1) / 0.3, 0, 1)));
  if (!v.vgThanks && k > 2.7) {
    v.vgThanks = true;
    const L = ksLampAt(v), to = V.F.living('hero').map(h => { const hv = vgTv(V, h); return { x: hv.x, y: hv.y + (hv.lift || 0) - 26, col: VG_EMBER[h.kind] || KS_GLOW[2] }; });
    const T0 = v.vgYT + 2.7;
    Fx.kind('vgThanksF', { x: L.x, y: L.y, to, travel: 0.9, t0: T0, life: 2.0 });
    Fx.kind('vgShutF', { x: L.x, y: L.y, r: 50, t0: T0, life: 0.4 });
    V.lights.push({ x: L.x, y: L.y, r: 110, col: KS_LIGHT, a: 0.45, t0: T0, life: 0.5 });
    Sfx.play('vgUltOpen'); Sfx.play('vgPour', 0.85); Sfx.play('vgGoneDark', 1.3);
    for (const [j, d] of to.entries()) V.lights.push({ x: d.x, y: d.y, r: 50, col: KS_LIGHT, a: 0.35, t0: T0 + 0.9 + j * 0.08, life: 0.5 });
  }
  // turned away (one step round), and walking off into the dark at the back of the hall, his lantern out, fading
  if (k > 4.2) {
    const w = k - 4.2;
    for (const c in G) if (typeof G[c] === 'number' && c !== 'adv') p[c] = G[c];
    p.fl = 0; p.go = 1; p.gait = w * 30 / 12; p.lg = 0;
    v.x = Math.round(u.x + w * 30); v.flip = false;
    v.alpha = Math.round((1 - clamp((w - 0.3) / 1.2, 0, 1)) * 8) / 8;
  }
  else v.alpha = 1;
  void D;
}

// ---------------------------------------------------------------- his idle: he trims the wick, hums, and looks at each of them
{
  const id0 = ART.stranger.idle;
  ART.stranger.idle = function (p, t, id, c) {
    id0.call(this, p, t, id, c);
    const F = typeof View !== 'undefined' && View.F; if (!F || !vgOn(F)) return;
    const T = (t + id * 1.9) % 15.6;
    // trimming the wick: the staff tipped toward him, the far hand up to the lantern, a small flicker
    if (T > 5.6 && T < 7.8) { const k = castBump(T, 5.6, 7.8, 0.5, 0.5); p.sa -= 22 * k; p.rHy += 4 * k; p.lHx += (14 - p.lHx) * k; p.lHy += (-68 - p.lHy) * k; p.tip -= 6 * k; if (T > 6.5 && T < 6.9) p.lg = 0.3 + 0.5 * (Math.floor(t * 12) % 2); }
    // looking at each of them in turn, kindly (a small nod)
    const hs = F.living('hero');
    if (hs.length && T > 10 && T < 14.6) { const j = Math.floor((T - 10) / 1.53), h = hs[j % hs.length], k = castBump(T, 10 + j * 1.53, 10 + (j + 1) * 1.53, 0.3, 0.3); p.tip += (6 + (h.y - FIGHT_Y) * 0.12 + 4 * Math.sin((T - 10 - j * 1.53) * 4) * k) * k; }
  };
}
// (his hum: small notes rising off him now and then while he waits; drawn behind him, with his verses)
function vgHumNotes(q, v, t) {
  const T = (t + v.u.id * 1.9) % 15.6; if (T < 1.0 || T > 4.4) return;
  const G = ksRig(v.p), H = vgAt(v, { x: G.headX + 10, y: G.headY + 12 });
  for (let i = 0; i < 3; i++) { const s = T - 1.0 - i * 0.9; if (s < 0 || s > 1.6) continue; const k = s / 1.6; vgNotePx(q, H.x - 4 - k * 6 + Math.sin(s * 3 + i) * 2, H.y - 6 - k * 20, 0.75 * (1 - k), 1); }
}
// his verses (the Hymn): gold notes turning slowly over his head, one for each sung
function vgVerseMarks(q, v, t) {
  const n = v.u.vgVerse || 0; if (!n || v.u.down) return;
  const G = ksRig(v.p), H = vgAt(v, { x: G.headX + 8, y: G.headY - 8 });
  for (let i = 0; i < n; i++) { const an = t * 1.2 + i * TAU / 3; vgNotePx(q, H.x + Math.cos(an) * 14, H.y + Math.sin(an) * 4, n >= 3 ? (Math.floor(t * 6) % 2 ? 1 : 0.75) : 0.75, 1, n >= 3 ? ['#ffffff', '#e8e0ff', '#a8a0e0'] : KS_GLOW); }
}

// ---------------------------------------------------------------- hooking him in
{
  const st0 = ART.stranger.state;
  ART.stranger.state = function (v, p, t, a) {
    const F = View.F;
    if (!F || !vgOn(F)) return st0.call(this, v, p, t, a);
    const mine = a && a.actor === v.u && VG_FX[a.id] ? a : null;
    if (mine && VG_PLACE[a.id]) VG_PLACE[a.id](View, mine, t, v, p);
    if (v.u.yielded) { vgYield(View, v, p, t); if (v.u.mem && v.u.mem.vgDespUsed) { p.vgHide = 1; p.lg = 0; } }
    else if (p.ring > 0.05 && !v.u.down) v.bwRing = p.ring;
    if (mine && VG_AFTER[a.id]) VG_AFTER[a.id](View, mine, t, v, p);
  };
  // behind him: the Censer's lantern when it is round the back of him, his verses, his hum
  const db0 = ART.stranger.drawBack;
  ART.stranger.drawBack = function (q, v, t) {
    if (db0) db0.call(this, q, v, t);
    if (!View.F || !vgOn(View.F)) return;
    if (v.vgCens) FX_KINDS.vgCensF(q, v.vgCens);
    vgVerseMarks(q, v, t);
    const A = View.F.act;
    if (!(A && A.actor === v.u) && !v.u.down && !v.u.yielded) vgHumNotes(q, v, t);
  };
  // the camera: up to the open roof as the Vigil's lanterns go; in close on him as he opens the lantern (his ultimate)
  const cc0 = ART.stranger.cineCam;
  ART.stranger.cineCam = function (V, a, t, c) {
    const r = cc0 ? cc0.call(this, V, a, t, c) : null;
    if (a.id === 'vgVigil' && a.vgVig) {
      const W = a.vgVig, k = smooth(clamp((t - W.up) / 1.2, 0, 1)) * (1 - smooth(clamp((t - W.down) / 0.9, 0, 1)));
      if (k > 0) return { z: lerp(c.z, Math.max(c.z, 1.35), k), x: lerp(c.x, AW / 2, k), y: lerp(c.y, 40, k) };
    }
    if (a.id === 'vgDesp' && a.vgD) return vgDespCam(V, a, t, c) || r;
    if (a.id === 'vgUlt' && a.vgU) {
      const U = a.vgU, av = V.of(a.actor); if (!av) return r;
      const hs = a.blows.map(b => b.tgt).filter(Boolean), px = hs.length ? hs.reduce((n, h) => n + h.x, 0) / hs.length : AW / 3;
      const L = ksLampAt(av), mo = Settings.motion === 'reduced' ? 0.4 : 1;
      // in close on the lantern through the hush; thrown back wide on the opening (a kick past wide)
      const kIn = smooth(clamp((t - U.close) / 1.3, 0, 1)) * (1 - smooth(clamp((t - U.open) / 0.5, 0, 1)));
      const kick = t >= U.open && t < U.open + 0.6 ? Math.exp(-(t - U.open) * 6) * 0.12 : 0;
      let o = { x: lerp(c.x, (L.x + av.x) / 2 - 2, kIn), y: lerp(c.y, (L.y + av.y - 62) / 2, kIn), z: lerp(c.z, 2.3, kIn * mo) * (1 + kick * mo) };
      // over toward them as the kept come down
      const kP = smooth(clamp((t - U.s0 + 0.9) / 0.8, 0, 1)) * (1 - smooth(clamp((t - U.raise + 0.5) / 0.5, 0, 1)));
      if (kP > 0) o = { x: lerp(o.x, lerp(c.x, px, 0.45), kP), y: lerp(o.y, c.y - 6, kP), z: lerp(o.z, 1.14, kP * mo) };
      // up into the rafters for the three; down with them as they fall
      const kU = smooth(clamp((t - U.raise + 0.5) / 0.9, 0, 1)) * (1 - smooth(clamp((t - U.big + 0.75) / 0.5, 0, 1)));
      if (kU > 0) o = { x: lerp(o.x, px + 10, kU), y: lerp(o.y, 150, kU), z: lerp(o.z, 1.3, kU * mo) };
      // the falls: a punch on each landing, wider on the last
      for (const b of a.blows) if (b.def.vgEach === 3 && t >= b.L && t < b.L + 0.5) o.z *= 1 + Math.exp(-(t - b.L) * 8) * (b.L >= U.last - 1e-6 ? 0.14 : 0.07) * mo;
      // back in on him to shut it, then out
      const kS = smooth(clamp((t - U.out + 0.4) / 0.5, 0, 1)) * (1 - smooth(clamp((t - U.relight) / 1.0, 0, 1)));
      if (kS > 0) o = { x: lerp(o.x, L.x - 10, kS), y: lerp(o.y, L.y + 14, kS), z: lerp(o.z, 1.9, kS * mo) };
      return o;
    }
    return r;
  };
  // the dark: the windows and the hall's lanterns go for the Vigil, for Lights Out, and for his ultimate
  const cd0 = ART.stranger.cineDark;
  ART.stranger.cineDark = function (V, a, t) {
    const d0 = cd0 ? cd0.call(this, V, a, t) : 0;
    if (a.id === 'vgVigil' && a.vgVig) { const W = a.vgVig; return Math.max(d0, 0.62 * smooth(clamp((t - W.dark) / 0.8, 0, 1)) * (1 - smooth(clamp((t - a.blows[a.blows.length - 1].L - 0.4) / 1.0, 0, 1)))); }
    if (a.id === 'vgDark' && a.blows.length) { const s0 = a.t0 + 0.8, e = a.blows[a.blows.length - 1].L + 0.6; return Math.max(d0, 0.85 * smooth(clamp((t - s0) / 0.2, 0, 1)) * (1 - smooth(clamp((t - e) / 0.4, 0, 1)))); }
    if (a.id === 'vgDesp' && a.vgD) {
      const D = a.vgD, K = (t0, d) => smooth(clamp((t - t0) / d, 0, 1));
      let d = 0.7 * K(D.stag, 1.0);
      d = lerp(d, 0.35, K(D.crush, 0.2) * (1 - K(D.crush + 0.3, 1.0)));
      d = lerp(d, 0.62, K(D.wheel, 1.0));
      d = lerp(d, 0.97, K(D.dark, 0.15));
      d = lerp(d, 0.55, K(D.gather, 1.5));
      d = lerp(d, 0.3, K(D.land, 0.05) * (1 - K(D.land + 0.2, 0.5)));
      d = lerp(d, 0.72, K(D.land + 0.6, 0.6));
      d *= 1 - K(D.end - 0.4, 1.0);
      return Math.max(d0, d);
    }
    if (a.id === 'vgUlt' && a.vgU) {
      // dark in from the edges through the hush; lit gold when it opens; dark again for the three; black when it shuts
      const U = a.vgU, K = (t0, d) => smooth(clamp((t - t0) / d, 0, 1));
      let d = 0.78 * K(U.plant, 1.2);
      d = lerp(d, 0.3, K(U.open, 0.15) * (1 - K(U.open + 0.4, 1.6)));
      d = lerp(d, 0.86, K(U.raise - 0.3, 0.8));
      d = lerp(d, 0.5, K(U.big - 0.1, 0.2) * (1 - K(U.last + 0.3, 0.6)));
      d = lerp(d, 0.97, K(U.out, 0.25));
      d *= 1 - K(U.relight, 1.4);
      return Math.max(d0, d);
    }
    return d0;
  };
  // his light: the lantern (off the staff it is the effects' own light); in the dark of Lights Out only on each click
  const gl0 = ART.stranger.glowOf;
  ART.stranger.glowOf = function (v, t, out) {
    if (!View.F || !vgOn(View.F)) return gl0.call(this, v, t, out);
    if (v.u.down && !v.u.yielded) return;
    if (v.p && v.p.vgHide > 0.5) return;
    const A = View.F.act;
    if (A && A.actor === v.u && A.id === 'vgDark' && vgDarkSeen(A, t) < 1) return;
    gl0.call(this, v, t, out);
    if (v.alpha < 1) { const o = out[out.length - 1]; if (o) o.a *= v.alpha; }
  };
}

// ---------------------------------------------------------------- the kept lanterns
// A paper lantern hung in the air over where one of them fell (KP_UP above the floor: out of a sword's reach), their
// ember inside it. It dims a step with each of his turns; broken, it bursts and they are back; gone dark, it sinks
// to the floor and fades. Down and dark (dormant), it isn't there at all.
const KP_UP = 66;
const KP_BASE = { sw: 0, lg: 1, hov: KP_UP, who: 0, dim: 3 };
const KP_POSES = { idle: Object.assign({}, KP_BASE), home: Object.assign({}, KP_BASE), down: Object.assign({}, KP_BASE, { lg: 0 }) };
const KP_WHO = ['hero', 'mage', 'duelist', 'archer', 'healer'];
ART.keptlamp = {
  rest: 'idle', facing: 'left', poses: KP_POSES, mass: 0.5, floats: true, ownFall: true,
  hitY: KP_UP, hitX: 0, front: 4, wide: 12, tall: KP_UP + 12, face: { x: 0, y: -KP_UP - 4 }, tagUp: KP_UP - 26,
  hurt: (h, p) => ({ sw: p.sw + 18, lg: p.lg * 0.7 }),
  idle(p, t, id) { const q = Math.floor(t * 30) / 30 + id * 1.7; p.sw += 5 * Math.sin(q * 0.9); },
  state(v, p, t) {
    const u = v.u;
    v.fallT = null;
    p.who = Math.max(0, KP_WHO.indexOf(u.keeps ? u.keeps.kind : (v.vgWho || 'hero')));
    if (u.keeps) v.vgWho = u.keeps.kind;
    p.dim = u.vgDim || 0;
    // it lights up as the ember reaches it (vgKept: v.vgInT), then a step dimmer each turn of his; flickering once low
    const lit = u.down ? 0 : clamp(u.vgDim / VG_DIM, 0, 1);
    p.lg = lit <= 0.34 ? (Math.floor(t * 8 + u.id) % 3 ? 0.35 : 0.15) : lit;
    const inK = v.vgInT != null ? clamp((t - v.vgInT) / 0.5, 0, 1) : 1;
    if (!u.down) { v.alpha = Math.round(inK * 4) / 4; p.hov = KP_UP - (1 - smooth(inK)) * 40; v.vgOutT = null; }
    else {
      // gone dark (or broken): it drops a little and is gone
      if (v.vgOutT == null) v.vgOutT = v.vgSeen ? t : -99;
      const k = clamp((t - v.vgOutT) / 0.8, 0, 1);
      v.alpha = v.vgBroke ? 0 : Math.round((1 - k) * 4) / 4; p.hov = KP_UP - 20 * easeIn(k);
    }
    if (!u.down) v.vgSeen = true;
    if (u.down && v.alpha <= 0) v.vgSeen = false;
  },
  draw(p, st, o = {}) {
    castRamps(KSB);
    const R = KSB.R, hov = p.hov == null ? KP_UP : p.hov;
    prBegin(-16, -hov - 30, 16, 2);
    const a = (90 + (p.sw || 0)) * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, top = { x: 0, y: -hov - 26 };
    const c = { x: top.x + u.x * 22, y: top.y + u.y * 22 };
    prLine(top, { x: c.x - u.x * 11, y: c.y - u.y * 11 }, R.gold.d, true);
    ksLantern(c, u, R, clamp(p.lg, 0, 1), 1.5);
    // their ember inside: a small figure of light, in their colour
    if (p.lg > 0.1) { const col = PK(VG_EMBER[KP_WHO[Math.round(p.who)]] || '#ff8a2e'); prDot({ x: c.x, y: c.y - 2 }, col); prDot({ x: c.x, y: c.y - 1 }, col); prDot({ x: c.x, y: c.y }, col); prDot({ x: c.x - 1, y: c.y }, col); prDot({ x: c.x + 1, y: c.y }, col); prDot({ x: c.x, y: c.y + 1 }, col); prDot({ x: c.x, y: c.y - 3 }, PK('#ffffff')); }
    sprKeep(st, true, o.tint, '#fff0c8');
  },
};
ART.keptlamp.crystal = p => ({ x: 0, y: -(p.hov == null ? KP_UP : p.hov) - 4 });
ART.keptlamp.glowOf = function (v, t, out) {
  if (v.u.down || v.alpha <= 0) return;
  const lg = clamp(v.p ? v.p.lg : 1, 0, 1);
  out.push({ x: v.x, y: v.y - (v.p ? v.p.hov : KP_UP) - 4, r: 26 + 26 * lg, col: KS_LIGHT, a: (0.1 + 0.2 * lg) * v.alpha });
};

// ---------------------------------------------------------------- the kept, on the stage
// Falling: they fall as anyone does; their ember is drawn up out of them into the lantern over them, and they are gone
// from the floor until it breaks. Broken: the lantern bursts and they are standing in its light. Gone dark: they are
// left lying where they fell.
{
  const on0 = View.on;
  View.on = function (e) {
    on0.call(this, e);
    if (!this.F || !vgOn(this.F)) return;
    const t = e.t != null ? e.t : this.F.t;
    if (e.type === 'vgKept') {
      const v = this.of(e.unit), lv = this.of(e.lamp); if (!v || !lv) return;
      if (v.fallT == null) v.fallT = t;
      v.vgKeptT = v.fallT; lv.vgInT = v.fallT + 1.05; lv.vgBroke = false;
      const P = { x: e.unit.x, y: e.unit.y - 10 };
      Fx.kind('vgEmberF', { x0: P.x, y0: P.y, x1: e.lamp.x, y1: e.lamp.y - KP_UP, arc: 10, col: VG_EMBER[e.unit.kind], t0: v.fallT + 0.5, life: 0.6 });
      Sfx.play('vgKeepIn', Math.max(0, v.fallT + 0.45 - t));
      this.num(e.unit, null, 0, 'KEPT', 'word', v.fallT + 0.5);
      this.lights.push({ x: e.lamp.x, y: e.lamp.y - KP_UP, r: 60, col: KS_LIGHT, a: 0.4, t0: v.fallT + 1.05, life: 0.5 });
    }
    if (e.type === 'vgFreed') {
      const v = this.of(e.unit), lv = this.of(e.lamp); if (!v) return;
      v.fallT = null; v.vgKeptT = null; v.rise = { t0: t };
      if (lv) lv.vgBroke = true;
      const P = { x: e.lamp.x, y: e.lamp.y - KP_UP };
      Fx.kind('vgShredF', { x: P.x, y: P.y, seed: e.lamp.id * 7, t0: t, life: 0.7 });
      Fx.kind('vgEmberF', { x0: P.x, y0: P.y, x1: e.unit.x, y1: e.unit.y - 20, col: VG_EMBER[e.unit.kind], t0: t, life: 0.3 });
      Fx.ring({ x: e.unit.x, y: e.unit.y, r0: 4, r1: 34, life: 0.5, t0: t + 0.2, tones: KS_GLOW });
      this.lights.push({ x: e.unit.x, y: e.unit.y - 30, r: 70, col: KS_LIGHT, a: 0.5, t0: t, life: 0.6 });
      Sfx.play('vgShatter', 0);
      this.num(e.unit, null, 0, e.yielded ? 'LET GO' : 'FREED', 'word', t + 0.3);
    }
    if (e.type === 'vgLost') {
      const v = this.of(e.unit), lv = this.of(e.lamp);
      if (v) { v.vgKeptT = null; if (v.fallT == null) v.fallT = t; }
      if (lv) lv.vgBroke = false;
      Fx.kind('vgShutF', { x: e.lamp.x, y: e.lamp.y - KP_UP, r: 14, t0: t, life: 0.5 });
      Sfx.play('vgGoneDark', 0);
      this.num(e.unit, null, 0, 'GONE DARK', 'word', t + 0.2);
    }
    if (e.type === 'vgVerse' && e.off && e.by) {
      // a note of hers flies to him and puts one of his out
      const B = this.of(e.unit), H = this.of(e.by); if (!B || !H) return;
      Fx.kind('vgNoteF', { x0: H.x, y0: H.y - 40, x1: B.x - 8, y1: B.y - 96, arc: 30, s: 2, T: ['#ffffff', '#bfe6ff', '#4f9cff'], t0: t, life: 0.6 });
      this.num(e.unit, null, 0, 'VERSE UNSUNG', 'word', t + 0.6);
    }
    if (e.type === 'vgVerse' && e.n === 3 && !e.off) this.num(e.unit, null, 0, 'THIRD VERSE', 'word', t + 0.2);
  };
  // the kept are gone from the floor (drawn far off the stage) from the moment their ember is in the lantern
  const pf0 = View.poseOf;
  View.poseOf = function (v, t) {
    const r = pf0.call(this, v, t);
    if (v.u.side === 'hero' && v.u.vgKept != null && v.vgKeptT != null && t > v.vgKeptT + 1.05) r.dy -= 900;
    return r;
  };
}

// ---------------------------------------------------------------- the hall after the Vigil: its lanterns hang in the sky over it
{
  // (drawn with the floor, over the hall's walls and under everyone; the sky layer was hidden behind the Abbey's walls)
  const sb0 = Fx.drawFloor;
  Fx.drawFloor = function (g, t) {
    sb0.call(this, g, t);
    const F = View.F, B = F && vgOn(F) && vgBoss(F), W = B && B.mem && B.mem.vgVigilAt;
    if (!W) return;
    const k = clamp((t - W.top) / 1.5, 0, 1) * (B.yielded ? 1 : 1);
    if (k <= 0) return;
    g.save();
    // a warm wash down from them over the hall
    for (let y = 0; y < 140; y += 4) { g.globalAlpha = Math.round(k * 0.12 * (1 - y / 140) * 20) / 20; g.fillStyle = '#ffc870'; g.fillRect(-LPAD / APX, y, AW + 2 * LPAD / APX, 4); }
    // far off: specks of light, a lot of them; then small lanterns; then a few near ones, big, with their glow
    for (let i = 0; i < 260; i++) {
      const d = hash2(i, 6, 881), x = hash2(i, 3, 881) * (AW + 20) - 10 + Math.sin(t * 0.3 + i) * (1 + d * 3), y = 4 + hash2(i, 4, 881) * (60 + d * 70) + Math.sin(t * 0.5 + i * 1.7) * (1 + d * 2);
      const tw = Math.sin(t * (2 + (i % 5) * 0.4) + i) > -0.6, a = k * (0.5 + 0.5 * hash2(i, 5, 881));
      if (d < 0.6) { g.globalAlpha = Math.round(a * 4) / 4; g.fillStyle = tw ? '#ffe4a0' : '#d8a040'; g.fillRect(Math.round(x), Math.round(y), 1, 2); if (i % 4 === 0) { g.fillStyle = '#fff4cc'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
      else { const sc = 0.4 + (d - 0.6) * 1.4; if (d > 0.9) vgBloom(g, x, y, 5 + sc * 3, 0.25 * k); vgLampPx(g, x, y, 1, sc, k); }
    }
    g.restore();
  };
}

// ---------------------------------------------------------------- the scenes before and after, as the hall now is
if (typeof CUTSCENES !== 'undefined' && CUTSCENES.strangerThanks && CUTSCENES.strangerThanks[0]) {
  CUTSCENES.strangerThanks[0].desc = 'The Abbey hall, quieter. Hundreds of small paper lanterns drift up through the open roof into the night. The tall man in grey lowers his lantern and gives a small bow. The party stands breathing hard, weapons still up.';
}

// ---------------------------------------------------------------- (plan 30) his entrance; his yield, made a set piece
// The user, 2026-12-09: "make bosses each have a unique entrance and death/fall animation". He never dies: he yields
// (vgYield above, now longer).
// HIS ENTRANCE (ARRIVE.stranger, 3.0 s): the hall is dark and he is not there. A spark in the black, where a hand would
// hold a lantern: a click, and the lantern catches; its light shows him, head bowed, as if he'd stood there all along. He
// lifts it high and opens it, and the light rolls out of it across the whole hall (the WOW): a ring of gold running out
// over the floor, and where it passes, small lights kindle in the air and drift up. He lowers it, bows to them, and waits.
{
  const P = KS_POSES, add = (n, hx, hy, sa, o = {}) => { P[n] = ks(hx, hy, sa, o); };
  add('arDark', 9, -40, -88, { tip: 14, lean: 1, lg: 0 });
  add('arBow', 9, -38, -86, { lean: 4, tip: 18, drop: 2, lHx: 6, lHy: -40, lg: 0.5 });
}
// a gold ring rolling out over the floor from him, kindling small lights in the air where it passes, which drift up
FX_KINDS.vgKindleF = function (q, e, u, dt, t) {
  const R = 330 * easeOut(clamp(dt / 0.9, 0, 1)), ra = 1 - clamp((dt - 0.6) / 0.4, 0, 1);
  if (ra > 0) {
    const n = Math.ceil(R * 3);
    for (let i = 0; i < n; i++) { const th = i / n * TAU, x = e.x + Math.cos(th) * R, y = e.y + Math.sin(th) * R * 0.22; if (hash2(i, 1, 991) < 0.15) continue; const fr = Math.sin(th) > 0 ? 1 : 0.5; vgPx(q, x, y, i % 3 ? KS_GLOW[1] : '#ffffff', ra * fr); vgPx(q, x, y + 1, KS_GLOW[2], ra * fr * 0.75); if (i % 2) vgPx(q, x - Math.cos(th) * 3, y - Math.sin(th) * 0.7, KS_GLOW[3], ra * fr * 0.5); }
  }
  for (let i = 0; i < 46; i++) {
    const h = j => hash2(i, j, 992), sd = h(1) < 0.5 ? -1 : 1, d = 20 + h(2) * 300, x0 = e.x + sd * d * (h(1) < 0.5 ? 1 : 0.6), y0 = e.y - 8 - h(3) * 110;
    const born = Math.pow(d / 330, 1 / 1) * 0.9 * 0.8, s = dt - born, life = 1.6 + h(4) * 1.2; if (s < 0 || s > life) continue;
    const k = s / life, a = (s < 0.12 ? 1 : 0.85) * (1 - clamp((k - 0.7) / 0.3, 0, 1)), x = x0 + Math.sin(s * 1.6 + i) * 3, y = y0 - s * (8 + 10 * h(5));
    if (s < 0.12) vgBloom(q, x, y, 6, 0.5);
    const sc = 0.5 + h(6) * h(6) * 0.9;
    if (sc < 0.6) { vgPx(q, x, y, '#fff4cc', a); vgPx(q, x, y + 1, '#ffd98a', a * 0.75); } else vgLampPx(q, x, y, 1, sc, a);
  }
};
// the spark in the black before the lantern catches
FX_KINDS.vgSparkF = function (q, e, u, dt) {
  const f = Math.floor(dt * 20);
  vgBloom(q, e.x, e.y, 8, f % 2 ? 0.5 : 0.3);
  vgPx(q, e.x, e.y, '#ffffff', 1);
  if (f % 2) { vgPx(q, e.x - 1, e.y, KS_GLOW[2], 0.75); vgPx(q, e.x + 1, e.y, KS_GLOW[2], 0.75); vgPx(q, e.x, e.y - 1, KS_GLOW[1], 0.5); }
  for (let i = 0; i < 3; i++) { const s = (dt * 2 + i / 3) % 1; vgPx(q, e.x + Math.sin(i * 2 + dt * 5) * 2, e.y - s * 8, KS_GLOW[2], 0.75 * (1 - s)); }
};
// (his yield) his flame let out of the lantern as one ember for each of them, each in its own colour, carried to them on
// a slow arc, landing on them as a small bloom
FX_KINDS.vgThanksF = function (q, e, u, dt) {
  const tr = e.travel;
  for (const [j, T] of e.to.entries()) {
    const k = clamp((dt - j * 0.08) / tr, 0, 1), c = T.col;
    if (k <= 0) continue;
    if (k < 1) {
      for (let g = 9; g >= 0; g--) {
        const kk = clamp(k - g * 0.02, 0, 1), m = smooth(kk), x = lerp(e.x, T.x, m), y = lerp(e.y, T.y, m) - Math.sin(Math.PI * m) * (40 + j * 8);
        if (g) { vgPx(q, x, y, g < 4 ? c : KS_GLOW[3], 1 - g * 0.09); if (g < 4) vgPx(q, x, y + 1, c, 0.5); } else { vgBloom(q, x, y, 12, 0.6, c); vgPx(q, x + 1, y + 1, '#ffffff'); vgPx(q, x - 2, y, c, 0.5); vgPx(q, x + 2, y, c, 0.5); vgPx(q, x, y - 2, c, 0.5); vgPx(q, x, y, '#ffffff'); vgPx(q, x - 1, y, c); vgPx(q, x + 1, y, c); vgPx(q, x, y - 1, c); vgPx(q, x, y + 1, c, 0.75); }
      }
    } else {
      const s = dt - j * 0.08 - tr; if (s > 0.6) continue;
      const r = 4 + 18 * easeOut(s / 0.6), a = 1 - s / 0.6;
      for (let i = 0; i < 24; i++) { const th = i / 24 * TAU; vgPx(q, T.x + Math.cos(th) * r, T.y + Math.sin(th) * r * 0.9, i % 2 ? c : '#ffffff', a); }
      if (s < 0.3) vgBloom(q, T.x, T.y, 22, 0.7 * (1 - s / 0.3), c);
      for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + 0.3, d = 6 + 26 * easeOut(s / 0.6); vgPx(q, T.x + Math.cos(an) * d, T.y + Math.sin(an) * d * 0.8 - s * 10, i % 2 ? '#ffffff' : c, a); }
    }
  }
};
// how long the end of the fight waits when he yields (js/main.js overWait)
var VG_YIELD_LEN = 6.0;

ARRIVE.stranger = {
  len: 3.0,
  keys: [[0, 'arDark'], [0.95, 'arDark'], [1.25, 'vgHigh', 0.35, 'out'], [1.85, 'vgHigh2', 0.4], [2.15, 'vgLower', 0.3], [2.45, 'arBow', 0.3, 'out'], [3.0, 'idle', 0.5]],
  at(v, s, p) {
    // seen only by his own lantern: dark, then the light of it catching shows him
    if (s < 0.62) return { alpha: 0 };
    p.lg = s < 0.95 ? smooth((s - 0.62) / 0.3) * 0.7 : p.lg;
    return { alpha: s < 0.68 ? 0.25 : s < 0.76 ? 0.5 : s < 0.84 ? 0.75 : 1 };
  },
  cues: [
    [0.15, (V, v, t) => { const L = ksLampAt({ x: v.u.x, y: v.u.y, p: KS_POSES.arDark, flip: v.flip }); Fx.kind('vgSparkF', { x: L.x, y: L.y, t0: t, life: 0.5 }); Sfx.play('vgClick'); Sfx.play('vgClick', 0.22); }],
    [0.62, (V, v, t) => {
      const L = ksLampAt(v); Sfx.play('vgDrawFlame'); Sfx.play('vgHum', 0.2);
      V.lights.push({ x: L.x, y: L.y, r: 70, col: KS_LIGHT, a: 0.4, t0: t, life: 2.2, grow: true });
    }],
    // the light rolls out of it over the whole hall
    [1.3, (V, v, t) => {
      const L = ksLampAt(v);
      Fx.kind('vgKindleF', { x: v.x, y: v.y, t0: t, life: 3.2 });
      Fx.kind('vgShutF', { x: L.x, y: L.y, r: 60, t0: t, life: 0.5 });
      V.lights.push({ x: L.x, y: L.y, r: 150, col: KS_LIGHT, a: 0.45, t0: t, life: 0.7 });
      Sfx.play('vgBigBloom', -0.8); Sfx.play('vgRiseBeat', -0.4);
      V.shake = { t0: t, amp: 1.5, len: 0.3 };
    }],
    [2.45, () => Sfx.play('vgStep')],
  ],
};
// All Souls' camera: in on him as he crushes the lantern; out and up to take in the wheel; down the comets' way; in the
// dark, on whoever he steps out beside; up to the sun, a punch on its landing; in on him on his knees
function vgDespCam(V, a, t, c) {
  const D = a.vgD, av = V.of(a.actor); if (!av) return null;
  const W = vgDW(V, a), mo = Settings.motion === 'reduced' ? 0.4 : 1, K = (t0, d) => smooth(clamp((t - t0) / d, 0, 1));
  let o = { x: c.x, y: c.y, z: c.z };
  const to = (x, y, z, k) => { if (k > 0) o = { x: lerp(o.x, x, k), y: lerp(o.y, y, k), z: lerp(o.z, lerp(c.z, z, mo), k) }; };
  to(W.hx - 8, W.hy - 70, 2.1, K(D.stag, 0.9) * (1 - K(D.crush + 0.2, 0.9)));
  to((W.cx + W.px) / 2 + 30, W.cy + 50, 1.05, K(D.crush + 0.4, 1.0) * (1 - K(D.c0 - 0.3, 0.8)));
  to((W.cx + W.px) / 2, c.y - 10, 1.12, K(D.c0 - 0.3, 0.8) * (1 - K(D.dark + 0.4, 0.5)));
  const bl = a.blows.filter(b => b.def.vgEach === 3);
  for (const b of bl) { const tv = V.of(b.tgt) || b.tgt; to(tv.x + 18, tv.y - 34, 1.6, K(b.L - 1.9, 0.4) * (1 - K(b.L + 0.35, 0.4))); if (t >= b.L && t < b.L + 0.4) o.z *= 1 + Math.exp(-(t - b.L) * 9) * 0.08; }
  to(W.cx - 10, W.sy + 70, 1.15, K(D.gather, 0.8) * (1 - K(D.fall, 0.5)));
  to(W.hx - 10, W.hy - 70, 1.3, K(D.fall, 0.4) * (1 - K(D.land + 0.3, 0.6)));
  to((W.hx + W.px) / 2, W.py - 70, 1.0, K(D.land + 0.3, 0.8) * (1 - K(D.sink, 0.8)));
  if (t >= D.land && t < D.land + 0.6) o.z *= 1 + Math.exp(-(t - D.land) * 7) * 0.16 * mo;
  for (const b of a.blows) if (b.def.vgOrb && t >= b.L && t < b.L + 0.4) o.z *= 1 + Math.exp(-(t - b.L) * 10) * 0.03 * mo;
  to(W.hx - 6, W.hy - 40, 1.8, K(D.sink, 0.9));
  return o;
}
// (All Souls) the staff charging at their side; and each strike landing slowed for a beat
Object.assign(SOUNDS, {
  vgCharge(S, t) { S.tone(t, 1.2, { type: 'sine', f0: 220, f1: 880, gain: 0.05, attack: 0.9 }); S.tone(t, 1.2, { type: 'triangle', f0: 330, f1: 1320, gain: 0.025, attack: 1.0 }); S.noise(t + 0.6, 0.6, { filter: 'bandpass', f0: 2000, f1: 6000, q: 2, gain: 0.04 }); },
});
{
  const r1 = vgDespRate;
  vgDespRate = function (a, t) {
    const D = a.vgD; if (D) for (const b of a.blows) if (b.def.vgOrb && t >= b.L && t < b.L + 0.05) return 0.15;
    if (D) for (const b of a.blows) if (b.def.vgEach === 3) {
      if (t > b.L - 0.25 && t < b.L) return 0.5;
      if (t >= b.L && t < b.L + 0.08) return 0.12;
    }
    return r1(a, t);
  };
}

// (2026-12-10) the shaft's silhouette for the one-frame impact flash: narrow above, widening as it falls, edges waving,
// split into bands with dark gaps, and a flat splash where it meets the floor
function vgShaftShape(g, X, B, wTop, wBot) {
  // (second pass) clean edges: a straight tapered shaft, a white seam down its middle left dark either side, thin rays
  // fanned out from its foot, and the floor line
  g.fillStyle = '#ffffff';
  for (let y = -LPAD; y < B; y += 1) { const s = (y + LPAD) / (B + LPAD), hw = Math.round(wTop + (wBot - wTop) * s); g.fillRect(X - hw, y, hw * 2, 1); }
  g.fillStyle = '#000000';
  for (let y = -LPAD; y < B - 6; y += 1) { const s = (y + LPAD) / (B + LPAD), hw = wTop + (wBot - wTop) * s; g.fillRect(Math.round(X - hw * 0.55), y, 1, 1); g.fillRect(Math.round(X + hw * 0.55), y, 1, 1); }
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 9; i++) { const an = Math.PI + (i + 0.5) / 9 * Math.PI, L = wBot * (3 + (i % 3)); for (let d = 0; d < L; d += 1) g.fillRect(Math.round(X + Math.cos(an) * d * 1.6), Math.round(B + Math.sin(an) * d * 0.35), 1, 1); }
  g.fillRect(X - wBot * 5, B, wBot * 10, 2);
}

// (All Souls, 2026-12-10) where orb j of n hangs: spread over the hall above them, between him and the party
function vgOrbSpot(V, b, j) {
  const tv = vgTv(V, b.tgt);
  return { x: Math.round(tv.x + 14 + 34 * hash2(j, 1, 1301)), y: Math.round(tv.y - 118 - 36 * hash2(j, 2, 1301)) };
}
// the orbs: thrown out of him to their places, hanging and bobbing; each one charging (it swells and a dotted line of
// light runs to whoever it will hit) in its last 0.6 s, then gone as it fires
FX_KINDS.dsOrbsF = function (q, e, u, dt, t) {
  e.shots.forEach((b, j) => {
    if (t >= b.L) return;
    const S = e.spots[j], k = easeOut(clamp(dt / (0.7 + 0.04 * j), 0, 1)), bob = Math.sin(t * 2.4 + j * 1.7) * 2;
    const x = lerp(e.from.x, S.x, k), y = lerp(e.from.y, S.y, k) - Math.sin(k * Math.PI) * 40 + bob * k;
    if (k < 1) for (let i = 1; i < 6; i++) { const k2 = easeOut(clamp((dt - i * 0.03) / (0.7 + 0.04 * j), 0, 1)); vgPx(q, lerp(e.from.x, S.x, k2), lerp(e.from.y, S.y, k2) - Math.sin(k2 * Math.PI) * 40, KS_GLOW[2], 0.75 - i * 0.12); }
    const ch = clamp((t - (b.L - 0.6)) / 0.6, 0, 1), R = 5 + 4 * ch + (ch > 0.5 && Math.floor(t * 30) % 2 ? 1 : 0);
    if (ch > 0 && b.tgt) {
      const P = vgMid(e.V, b.tgt), n = Math.round(Math.hypot(P.x - x, P.y - y) / 4);
      for (let i = 0; i < n; i++) { if ((i + Math.floor(t * 20)) % 3) continue; const s = i / n; if (s > ch) break; vgPx(q, lerp(x, P.x, s), lerp(y, P.y, s), ch > 0.8 ? '#ffffff' : KS_GLOW[1], 0.5 + 0.5 * ch); }
    }
    vgBloom(q, x, y, R * 2.2, 0.35 + 0.3 * ch); vgBloom(q, x, y, R, 0.75, KS_GLOW[1]); vgRect(q, x - 1, y - 1, 3, 3, '#ffffff');
    { const rr = R + 4, m = Math.round(rr * 5); for (let i = 0; i < m; i++) { if ((i + Math.floor(t * 12)) % 4 === 0) continue; const an = i / m * TAU + t * (j % 2 ? 2 : -2); vgPx(q, x + Math.cos(an) * rr, y + Math.sin(an) * rr, i % 3 ? KS_GLOW[1] : '#ffffff', 0.75); } }
  });
};
// an orb's shot: a straight bolt of light, white core, gold edges, narrowing as it fades
FX_KINDS.dsBeamF = function (q, e, u) {
  const w = Math.round(4 * (1 - u)), A = 1 - u * 0.6, n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)), nx = -(e.y1 - e.y0) / n, ny = (e.x1 - e.x0) / n;
  for (let k = -w - 1; k <= w + 1; k++) vgLn(q, e.x0 + nx * k, e.y0 + ny * k, e.x1 + nx * k, e.y1 + ny * k, Math.abs(k) <= w * 0.4 ? '#ffffff' : Math.abs(k) <= w ? KS_GLOW[1] : KS_GLOW[3], A * (Math.abs(k) > w ? 0.5 : 1));
  vgBloom(q, e.x0, e.y0, 8 * (1 - u), 0.6); vgBloom(q, e.x1, e.y1, 14 * (1 - u), 0.6);
};
