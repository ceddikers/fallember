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
    Fx.ring({ x: P.x, y: P.y, r0: 4, r1: 26, ry: 0.9, life: 0.3, t0: b.L, tones: KS_GLOW });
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
    Fx.ring({ x: P.x, y: a.target.y, r0: 6, r1: 40, life: 0.45, t0: b.L, tones: KS_GLOW });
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
  if (due('thread', go)) { const L = ksLampAt(av); Fx.kind('vgThreadF', { x0: L.x, y0: L.y, x1: W.wx, y1: 150, t0: go, life: 0.9, wob: 0.6 }); V.lights.push({ x: W.wx, y: 140, r: 60, col: KS_LIGHT, a: 0.3, t0: go + 0.3, life: 0.8 }); }
  if (due('shaft', b.L - 0.95)) Fx.kind('vgShaftF', { wx: W.wx, x: tgt.x, y: tgt.y, harm: W.harm, L: b.L, t0: b.L - 0.95, life: 1.5 });
  if (due('hit', b.L)) {
    const C = VG_HARM_COL[W.harm] || VG_HARM_COL.sleep, P = vgMid(V, tgt), rgb = hexRGB(C[1]);
    Fx.ring({ x: P.x, y: tgt.y, r0: 6, r1: 34, life: 0.4, t0: b.L, tones: C });
    Fx.sparks({ x: P.x, y: P.y - 10, dx: 0, dy: 1, n: 12, speed: 90, t0: b.L, tones: C });
    V.lights.push({ x: P.x, y: P.y, r: 70, col: rgb, a: 0.5, t0: b.L, life: 0.35 });
  }
};
// ---- A Kindness
VG_FX.vgKind = function (V, a, t, due, dir) {
  const b0 = a.blows[0], b1 = a.blows[1], av = vgTv(V, a.actor), tg = a.target;
  if (due('say', a.t0 + 1.4)) ksSay(V, a.actor, 'Here. Let me see to that.', a.t0 + 1.4, 1.6);
  if (b0 && due('pour', b0.L - 0.3)) { const L = ksLampAt(av); Fx.kind('vgPourF', { x0: L.x, y0: L.y + 6, x1: tg.x, y1: tg.y, w: 13, seed: a.actor.id + 3, t0: b0.L - 0.3, life: 1.3 }); Sfx.play('vgPour', b0.L - 0.3 - t); V.lights.push({ x: tg.x, y: tg.y - 24, r: 60, col: KS_LIGHT, a: 0.4, t0: b0.L - 0.3, life: 1.2 }); }
  if (b1 && due('touch', b1.L)) { const P = vgMid(V, tg); Fx.ring({ x: P.x, y: P.y - 8, r0: 3, r1: 18, ry: 0.9, life: 0.4, t0: b1.L, tones: ['#ffffff', '#c8c8f0', '#6a6ab0'] }); V.lights.push({ x: P.x, y: P.y, r: 40, col: [200, 200, 255], a: 0.3, t0: b1.L, life: 0.4 }); }
};
// ---- Verse
VG_AFTER.vgVerse = function (V, a, t) { vgCue(a, t); };
VG_FX.vgVerse = function (V, a, t, due, dir) {
  const av = vgTv(V, a.actor);
  if (due('sing', a.t0 + 0.9)) Sfx.play('vgSing', a.t0 + 0.9 - t);
  a.blows.forEach((b, i) => {
    const go = b.L - 0.9;
    if (due('n' + i, go)) { const G = ksRig(KS_POSES.vsSing), H = vgAt(av, { x: G.headX + 12, y: G.headY + 10 }), P = vgMid(V, b.tgt); Fx.kind('vgNoteF', { x0: H.x, y0: H.y, x1: P.x, y1: P.y, arc: 20 + i * 6, t0: go, life: 0.9 }); }
    if (due('h' + i, b.L)) { const P = vgMid(V, b.tgt); Fx.ring({ x: P.x, y: P.y, r0: 3, r1: 20, ry: 0.9, life: 0.3, t0: b.L, tones: KS_GLOW }); V.lights.push({ x: P.x, y: P.y, r: 40, col: KS_LIGHT, a: 0.35, t0: b.L, life: 0.2 }); }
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
    if (due('h' + i, b.L)) { const P = vgMid(V, b.tgt); Fx.ring({ x: P.x, y: b.tgt.y, r0: 4, r1: 28, life: 0.4, t0: b.L, tones: KS_GLOW }); V.lights.push({ x: P.x, y: P.y, r: 50, col: KS_LIGHT, a: 0.4, t0: b.L, life: 0.3 }); }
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
  if (due('hit', b.L)) { const P = vgMid(V, b.tgt || a.target); Fx.ring({ x: P.x, y: P.y, r0: 3, r1: 22, ry: 0.9, life: 0.35, t0: b.L, tones: KS_GLOW }); V.lights.push({ x: P.x, y: P.y, r: 50, col: KS_LIGHT, a: 0.45, t0: b.L, life: 0.3 }); }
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
  Fx.ring({ x: P.x, y: u.y, r0: 6, r1: 30 + 14 * big, life: 0.45, t0: T, tones: KS_GLOW });
  Fx.ring({ x: P.x, y: P.y, r0: 4, r1: 20 + 10 * big, ry: 0.9, life: 0.3, t0: T, tones: KS_GLOW });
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
      Fx.ring({ x: P.x, y: P.y, r0: 3, r1: 22, ry: 0.9, life: 0.25, t0: b.L, tones: KS_GLOW });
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
  if (due('draw', a.t0 + 1.3)) Sfx.play('vgDrawFlame', a.t0 + 1.3 - t);
  a.blows.forEach((b, i) => {
    if (!due('h' + i, b.L)) return;
    const P = vgMid(V, b.tgt || a.target);
    Fx.slash({ x: P.x, y: P.y - (i ? -4 : 6), dir, t0: b.L - 0.02, a0: i ? -60 : 130, a1: i ? 120 : -50, r: 30, w: 4, life: 0.22, tones: ['#ffffff', '#fff4cc', '#d8a040'] });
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
  if (due('sing', a.t0 + 1.2)) { Sfx.play('vgSing', a.t0 + 1.2 - t); for (let k = 0; k < 3; k++) Fx.ring({ x: av.x, y: av.y - 60, r0: 8, r1: 70 + k * 20, ry: 0.8, life: 1.0, t0: a.t0 + 1.2 + k * 0.3, tones: KS_GLOW }); }
  a.blows.forEach((b, i) => {
    const go = b.L - 0.9;
    if (due('n' + i, go)) { const L = ksLampAt(av), P = vgMid(V, b.tgt); Fx.kind('vgNoteF', { x0: L.x, y0: L.y, x1: P.x, y1: P.y, arc: 34, s: 2, T: ['#ffffff', '#e8e0ff', '#a8a0e0'], t0: go, life: 0.9 }); }
    if (due('h' + i, b.L)) { const P = vgMid(V, b.tgt); Fx.ring({ x: P.x, y: P.y, r0: 3, r1: 24, ry: 0.9, life: 0.4, t0: b.L, tones: ['#ffffff', '#c8c8f0', '#6a6ab0'] }); V.lights.push({ x: P.x, y: P.y, r: 46, col: [210, 210, 255], a: 0.35, t0: b.L, life: 0.3 }); }
  });
  const e = a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 3;
  if (due('look', e + 2.9)) ksSay(V, a.actor, 'Rest. I\'ll keep watch.', e + 2.9, 1.6);
};
// ---- What the Light Keeps
VG_AFTER.vgUlt = function (V, a, t) { vgCue(a, t, VG_CUE); };
VG_FX.vgUlt = function (V, a, t, due, dir) {
  const U = a.vgU; if (!U) return;
  const av = vgTv(V, a.actor);
  if (due('say', U.close)) ksSay(V, a.actor, 'Look. This is what I keep.', U.close + 0.1, 2.0);
  if (due('open', U.open - 1.0)) Sfx.play('vgUltOpen', U.open - 1.0 - t);
  if (due('flash', U.open)) {
    const L = ksLampAt(av);
    V.lights.push({ x: L.x, y: L.y, r: 220, col: [255, 244, 210], a: 0.8, t0: U.open, life: 0.6 });
    Fx.ring({ x: L.x, y: L.y, r0: 6, r1: 120, ry: 0.9, life: 0.7, t0: U.open, tones: KS_GLOW });
    Fx.kind('vgRiseFieldF', { x0: -10, x1: AW + 10, y: 120, n: 60, spread: 1.5, seed: 77, t0: U.open, life: 4 });
    { const hs = a.blows.map(b => b.tgt).filter(Boolean), cx = hs.length ? hs.reduce((n, h) => n + h.x, 0) / hs.length : AW / 3, cy = hs.length ? hs.reduce((n, h) => n + h.y, 0) / hs.length : FIGHT_Y;
      Fx.kind('vgSpiralF', { x: cx, y: cy, n: 220, dur: Math.max(3, U.out - U.open), out: U.out, t0: U.open + 0.3, life: U.out - U.open + 1.2 }); }
    V.shake = { t0: U.open, amp: 3, len: 0.4 };
  }
  a.blows.forEach((b, i) => {
    const u = b.tgt, big = b.def.vgEach === 3, lead = big ? 2.0 : 1.6;
    if (due('p' + i, b.L - 1.2)) Fx.kind('vgPoolF', { x: u.x, y: u.y + 1, r: big ? 22 : 12, t0: b.L - 1.2, life: 1.2 });
    if (due('d' + i, b.L - lead)) Fx.kind('vgDropF', { x: u.x, y0: 20, y1: u.y - 26, s: big ? 2.6 : 1.4, spin: big ? 70 : 40, ph: i * 1.3, t0: b.L - lead, life: lead });
    if (due('h' + i, b.L)) vgBurst(V, u, b.L, big ? 1.4 : 0.6);
  });
  if (due('out', U.out)) {
    Sfx.play('vgUltOut', U.out - t);
    const L = ksLampAt(av);
    Fx.kind('vgShutF', { x: L.x, y: L.y, r: 140, t0: U.out, life: 0.8 });
  }
};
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
    if (v.u.yielded) vgYield(View, v, p, t);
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
    if (a.id === 'vgUlt' && a.vgU) {
      const U = a.vgU, av = V.of(a.actor), k = smooth(clamp((t - U.close) / 0.8, 0, 1)) * (1 - smooth(clamp((t - U.open - 0.35) / 0.7, 0, 1)));
      if (k > 0 && av) return { z: lerp(c.z, 2.1, k), x: lerp(c.x, av.x - 6, k), y: lerp(c.y, av.y - 70, k) };
    }
    return r;
  };
  // the dark: the windows and the hall's lanterns go for the Vigil, for Lights Out, and for his ultimate
  const cd0 = ART.stranger.cineDark;
  ART.stranger.cineDark = function (V, a, t) {
    const d0 = cd0 ? cd0.call(this, V, a, t) : 0;
    if (a.id === 'vgVigil' && a.vgVig) { const W = a.vgVig; return Math.max(d0, 0.62 * smooth(clamp((t - W.dark) / 0.8, 0, 1)) * (1 - smooth(clamp((t - a.blows[a.blows.length - 1].L - 0.4) / 1.0, 0, 1)))); }
    if (a.id === 'vgDark' && a.blows.length) { const s0 = a.t0 + 0.8, e = a.blows[a.blows.length - 1].L + 0.6; return Math.max(d0, 0.85 * smooth(clamp((t - s0) / 0.2, 0, 1)) * (1 - smooth(clamp((t - e) / 0.4, 0, 1)))); }
    if (a.id === 'vgUlt' && a.vgU) { const U = a.vgU; return Math.max(d0, 0.7 * smooth(clamp((t - U.close) / 0.6, 0, 1)) * (1 - smooth(clamp((t - U.out - 1.2) / 0.8, 0, 1))) * (t > U.open && t < U.out ? 0.75 : 1)); }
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
