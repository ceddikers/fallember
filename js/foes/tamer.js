'use strict';
// THE BROOD TAMER, look B "the Bone Hood" (the user's pick, 2026-12-12): a dragon's skull worn as a hood, a mane of hair out of
// the back of it, a whip strung from a tail's bones, a goad across her back. Her body and how she moves; her moves are in
// tamer-moves.js, her long lashes, the chain and the sounds in tamer-fx.js, her drake in drake.js.
//
// The people's rig (js/cast.js castRig), drawn facing +x and mirrored toward the party. Pose channels beside the rig's own:
// w1..w7 (which way each stretch of the whip goes, degrees: 0 forward, 90 down, 180 back) wl (how much of it is let out; the
// long lashes are drawn on the stage instead) lit (it burns) pop (it has just cracked) | gh ga (the goad in hand, its angle) |
// emb (an ember in her fingers) | gal gait (her run).

const TMK = {
  ramps: {
    tmScale: ['#0a080b', '#1c161b', '#33282e', '#665058'], tmLeath: ['#0b0706', '#1f1411', '#38241c', '#5e4030'], tmBoot: ['#060506', '#121013', '#221e22', '#48404a'],
    tmSkin: ['#4e3026', '#8c5a44', '#c08a68', '#e8bc96'], tmBone: ['#3a3026', '#74644e', '#b0a084', '#e2d6bc'], tmIron: ['#08080a', '#17171c', '#2e2e36', '#62626e'],
    tmHair: ['#0d0506', '#260c0c', '#471613', '#7a2c20'], tmHot: ['#8a1c06', '#e8540c', '#ffa030', '#fff0b8'],
  },
  pal: { h: '#0d0506', H: '#260c0c', J: '#471613', K: '#7a2c20', s: '#8c5a44', S: '#c08a68', T: '#e8bc96', k: '#5a3628', e: '#120808', i: '#ffb050', l: '#8a2a22', w: '#e8dcc4', b: '#3a3026', B: '#74644e', N: '#b0a084', M: '#e2d6bc', c: '#0a080b', C: '#1c161b', D: '#33282e', r: '#6a5c50', R: '#a69682' },
  hip: 26, sh: 14, headUp: 33, thigh: 13, shin: 13, arm: [12, 12],
  // the skull's upper jaw down over the brow, its teeth round her face; hair out behind
  head: [
    '................', '................',
    '....bBBBBb......',
    '...bBNNNNNBb....',
    '..bBNNMMMNNNBb..',
    '..bNNMMNNNMMNNBb',
    '..bBNNbeebNNMMNb',
    '..hbBNbeibNNNNbB',
    '..hJbBNbbNwbNwb.',
    '..hHJbwksSkwSk..',
    '..hJHhskeSSeT...',
    '..hHJhsSiSSiT...',
    '..hHHhsSSSSSTs..',
    '...hHhksSSlls...',
    '....hhkkSSSs....',
    '......hkkk......',
  ],
};
const TM_SEG = 11;          // a stretch of the whip

// ---------------------------------------------------------------- how she stands and moves
const tmP = o => { const { w, ...q } = o; const r = Object.assign({}, CAST_BASE, { fl: 1, ff: 11, fb: -10, rHx: -15, rHy: -25, lHx: 17, lHy: -34, wl: 1, lit: 0, pop: 0, gh: 0, ga: -20, emb: 0, gal: 0, gait: 0, run: 0, jy: 0, dz: 0 }, q); (w || TM_W.hang).forEach((a, i) => { r['w' + (i + 1)] = a; }); return r; };
const TM_W = {
  hang: [125, 100, 92, 165, 178, 186, 180], ready: [172, 135, 104, 92, 150, 176, 182], back: [200, 192, 174, 146, 118, 104, 120], over: [262, 225, 196, 172, 150, 128, 112],
  fwd: [325, 338, 348, 356, 360, 364, 368], low: [40, 62, 82, 100, 140, 172, 184], up: [176, 196, 204, 194, 180, 168, 160], crack: [206, 236, 268, 312, 346, 366, 386], drop: [60, 20, 2, 0, 0, 0, 4], circ: [250, 290, 330, 370, 410, 440, 470],
};
const TM_POSES = (() => {
  const W = TM_W, P = { idle: tmP({ drop: 4, lean: -6, w: W.hang }) };
  const add = (n, o) => { P[n] = tmP(o); };
  // loose: backing off, low, a hand out in front of her, the whip gathered
  add('loose', { ff: 15, fb: -9, drop: 8, lean: -7, tip: 4, rHx: -13, rHy: -46, lHx: 18, lHy: -36, w: W.ready });
  // ---- the orders: the arm thrown up, the whip cracked over her own head; a whistle through her fingers
  add('ckUp', { ff: 12, fb: -12, drop: 5, lean: -8, tip: -4, rHx: -16, rHy: -50, lHx: 18, lHy: -34, wl: 0.25, w: W.up });
  add('ckOut', { ff: 14, fb: -13, drop: 7, lean: -6, tip: -8, rHx: 9, rHy: -60, lHx: 18, lHy: -34, wl: 0, w: W.ready });
  add('whIn', { ff: 10, fb: -10, drop: 3, lean: -4, tip: 2, rHx: 3, rHy: -44, lHx: 17, lHy: -34, w: W.low }); add('whOut', { ff: 13, fb: -11, drop: 6, lean: 2, tip: -10, rHx: 5, rHy: -46, lHx: 17, lHy: -36, w: W.low });
  // hauling on the chain
  add('brace', { ff: 17, fb: -9, drop: 9, lean: -5, tip: 4, rHx: 11, rHy: -32, lHx: 18, lHy: -36, w: W.low }); add('haul', { ff: 20, fb: -6, drop: 12, lean: -19, tip: 0, rHx: 4, rHy: -34, lHx: 12, lHy: -38, w: W.low }); add('haulB', { ff: 19, fb: -8, drop: 10, lean: -14, rHx: 8, rHy: -34, lHx: 14, lHy: -37, w: W.low });
  // ---- Lash
  add('laBack', { ff: 15, fb: -13, drop: 6, lean: -11, tip: -2, rHx: -19, rHy: -50, w: W.back }); add('laWind', { ff: 14, fb: -13, drop: 4, lean: -8, tip: 0, rHx: -9, rHy: -60, w: W.over });
  add('laThrow', { ff: 19, fb: -13, drop: 7, lean: 4, tip: 4, rHx: 13, rHy: -57, lHx: 15, lHy: -32, wl: 0.06, w: W.fwd }); add('laOut', { ff: 20, fb: -14, drop: 9, lean: 8, tip: 8, rHx: 20, rHy: -42, lHx: 13, lHy: -30, wl: 0, w: W.fwd });
  add('laTurn', { ff: 18, fb: -13, drop: 7, lean: 1, tip: 2, rHx: -2, rHy: -24, lHx: 15, lHy: -33, wl: 0.7, w: W.back }); add('laThrow2', { ff: 19, fb: -13, drop: 7, lean: 5, tip: 2, rHx: 17, rHy: -34, lHx: 14, lHy: -31, wl: 0, w: W.low }); add('laOut2', { ff: 19, fb: -13, drop: 6, lean: 3, tip: -4, rHx: 16, rHy: -54, lHx: 14, lHy: -33, wl: 0, w: W.fwd });
  add('laReel', { ff: 13, fb: -11, drop: 5, lean: -4, rHx: -12, rHy: -44, wl: 0.8, w: W.ready });
  // ---- Fire Whip
  add('fwSwing', { ff: 14, fb: -12, drop: 5, lean: -6, rHx: -14, rHy: -54, w: W.back }); add('fwFeed', { ff: 18, fb: -12, drop: 7, lean: 5, tip: 4, rHx: 18, rHy: -46, lHx: 16, lHy: -34, wl: 0, w: W.fwd });
  add('fwPull', { ff: 20, fb: -8, drop: 11, lean: -15, tip: -2, rHx: -10, rHy: -38, lHx: 14, lHy: -38, wl: 0, w: W.low }); add('fwLit', { ff: 16, fb: -13, drop: 6, lean: -10, tip: -6, rHx: -18, rHy: -54, lit: 1, w: W.back }); add('fwHigh', { ff: 14, fb: -13, drop: 4, lean: -6, tip: -6, rHx: -7, rHy: -62, lit: 1, w: W.over });
  add('fwLow', { ff: 17, fb: -13, drop: 6, lean: -4, rHx: -15, rHy: -44, lHx: 15, lHy: -33, lit: 1, wl: 0.8, w: W.back });          // (between two lashes: it comes back round behind her, still burning)
  // ---- Goad Hook
  add('gdDraw', { ff: 12, fb: -10, drop: 4, lean: 1, rHx: -9, rHy: -56, gh: 0.4, ga: -120, wl: 0.3, w: W.low }); add('gdGo1', { adv: 0.4, gal: 1, drop: 4, lean: 8, rHx: 4, rHy: -32, gh: 1, ga: -35, wl: 0, run: 1 }); add('gdGo2', { adv: 0.9, gal: 1, drop: 4, lean: 6, rHx: 2, rHy: -36, gh: 1, ga: -55, wl: 0, run: 1 });
  add('gdOver', { adv: 1, ff: 15, fb: -12, drop: 4, lean: -5, tip: -4, rHx: -6, rHy: -58, gh: 1, ga: -78, wl: 0 }); add('gdOver2', { adv: 1, ff: 16, fb: -12, drop: 5, lean: -7, tip: -4, rHx: -9, rHy: -59, gh: 1, ga: -92, wl: 0 });
  add('gdHook', { adv: 1, ff: 21, fb: -14, drop: 8, lean: 9, tip: 6, rHx: 17, rHy: -48, gh: 1, ga: 6, wl: 0 }); add('gdTug', { adv: 1, ff: 19, fb: -8, drop: 11, lean: -14, tip: -4, rHx: 4, rHy: -40, gh: 1, ga: -2, wl: 0 }); add('gdTugF', { adv: 1, ff: 18, fb: -9, drop: 9, lean: -11, tip: 2, rHx: 6, rHy: -41, gh: 1, ga: -6, wl: 0 });
  add('gdPoint', { adv: 0.96, ff: 12, fb: -10, drop: 3, lean: -3, tip: -10, rHx: 18, rHy: -48, gh: 1, ga: -12, wl: 0, lHx: -10, lHy: -50 }); add('gdHome', { adv: 0.1, gal: 1, drop: 3, lean: -5, rHx: 2, rHy: -34, gh: 1, ga: -50, wl: 0 });
  // ---- Ember Treat
  add('trReach', { ff: 9, fb: -9, drop: 5, lean: 3, tip: 10, rHx: -2, rHy: -25, wl: 0.15, w: W.low }); add('trShow', { ff: 10, fb: -9, drop: 2, lean: -4, tip: -8, rHx: 7, rHy: -56, emb: 1, wl: 0.15, w: W.low });
  add('trToss', { ff: 15, fb: -12, drop: 4, lean: 5, tip: -4, rHx: 16, rHy: -54, emb: 1, wl: 0.15, w: W.low }); add('trTossF', { ff: 15, fb: -12, drop: 5, lean: 6, tip: -2, rHx: 19, rHy: -40, wl: 0.15, w: W.low }); add('trPat', { ff: 8, fb: -8, drop: 2, lean: -5, tip: -12, rHx: -6, rHy: -27, wl: 0.4, w: W.low });
  // ---- Whip Dance
  add('dnIn', { adv: 0.5, gal: 1, drop: 4, lean: 9, rHx: -14, rHy: -46, lHx: 12, lHy: -32, w: W.back, run: 1 }); add('dnTurn', { adv: 0.96, fl: 0.2, ff: 8, fb: -6, drop: 3, lean: 2, rHx: -18, rHy: -44, lHx: 18, lHy: -46, w: W.back }); add('dnOpen', { adv: 1, ff: 16, fb: -13, drop: 5, lean: -8, rHx: -16, rHy: -55, lHx: 18, lHy: -42, w: W.over });
  add('dnCut1', { adv: 1, ff: 19, fb: -13, drop: 7, lean: 5, tip: 4, rHx: 17, rHy: -50, lHx: -12, lHy: -38, wl: 0, w: W.fwd }); add('dnCut1F', { adv: 1, ff: 19, fb: -12, drop: 8, lean: 7, tip: 6, rHx: 15, rHy: -30, lHx: -14, lHy: -42, wl: 0, w: W.low });
  add('dnCut2', { adv: 1, ff: 17, fb: -14, drop: 6, lean: 2, tip: 0, rHx: 18, rHy: -38, lHx: -15, lHy: -46, wl: 0, w: W.low }); add('dnCut2F', { adv: 1, ff: 16, fb: -14, drop: 5, lean: -2, tip: -4, rHx: 6, rHy: -60, lHx: -16, lHy: -40, wl: 0, w: W.fwd });
  add('dnLeap', { adv: 1, air: 20, ff: 12, fb: -10, ffy: 10, fby: 6, drop: 0, lean: -10, tip: -8, rHx: -8, rHy: -62, lHx: 14, lHy: -54, wl: 1, w: W.up }); add('dnDip', { adv: 1, ff: 17, fb: -14, drop: 13, lean: 5, tip: 8, rHx: 8, rHy: -44, lHx: -4, lHy: -32, wl: 0.95, w: W.up }); add('dnDrop', { adv: 1, air: 7, ff: 18, fb: -12, drop: 4, lean: 8, tip: 8, rHx: 18, rHy: -40, lHx: -14, lHy: -44, wl: 0, w: W.fwd }); add('dnLand', { adv: 1, ff: 21, fb: -14, drop: 13, lean: 10, tip: 10, rHx: 16, rHy: -24, lHx: -15, lHy: -40, wl: 0, w: W.low });
  add('dnBow', { adv: 1, ff: 14, fb: -12, drop: 8, lean: 12, tip: 22, rHx: -18, rHy: -38, lHx: 12, lHy: -22, wl: 0.8, w: W.hang }); add('dnHome', { adv: 0.1, gal: 1, drop: 4, lean: -5, rHx: -13, rHy: -44, w: W.ready });
  // ---- her part of his moves. Hoop: she runs out, whirls the whip, holds the ring
  add('hoRun', { gal: 1, drop: 4, lean: 8, rHx: -8, rHy: -44, wl: 0.4, w: W.back, run: 1 }); add('hoWhirl', { ff: 12, fb: -10, drop: 4, lean: -5, tip: -10, rHx: -5, rHy: -62, lHx: 14, lHy: -46, wl: 0 }); add('hoWhirl2', { ff: 13, fb: -11, drop: 5, lean: -2, tip: -10, rHx: 4, rHy: -62, lHx: 15, lHy: -44, wl: 0 });
  add('hoHold', { ff: 16, fb: -14, drop: 8, lean: -9, tip: -6, rHx: 9, rHy: -56, lHx: 15, lHy: -50, wl: 0 }); add('hoDone', { ff: 8, fb: -8, drop: 1, lean: -3, tip: -12, rHx: -18, rHy: -53, lHx: 20, lHy: -54, wl: 0.6, w: W.hang }); add('hoHome', { gal: 1, drop: 3, lean: -6, rHx: -13, rHy: -40, w: W.hang });
  // Burn It All: up onto him, and down the row
  add('rdRun', { gal: 1, drop: 5, lean: 10, rHx: -12, rHy: -42, lHx: 14, lHy: -36, wl: 0.5, w: W.back, run: 1 }); add('rdHop', { air: 0, ff: 12, fb: -9, ffy: 14, fby: 5, drop: 2, lean: 6, rHx: -14, rHy: -52, lHx: 17, lHy: -50, wl: 0.7, w: W.back });
  const R = { ff: 13, fb: -8, ffy: 13, fby: 11, dz: -26 };
  add('rdSit', Object.assign({ drop: 12, lean: 1, rHx: -14, rHy: -46, lHx: 15, lHy: -30, w: W.back }, R)); add('rdUp', Object.assign({ drop: 9, lean: -8, tip: -10, rHx: -10, rHy: -60, lHx: 15, lHy: -32, w: W.over }, R));
  add('rdThrow', Object.assign({ drop: 11, lean: 8, tip: 6, rHx: 16, rHy: -50, lHx: 13, lHy: -30, wl: 0, w: W.fwd }, R)); add('rdPull', Object.assign({ drop: 11, lean: -6, tip: -4, rHx: -13, rHy: -50, lHx: 12, lHy: -36, w: W.ready }, R)); add('rdLow', Object.assign({ drop: 16, lean: 12, tip: 6, rHx: 10, rHy: -30, lHx: 15, lHy: -28, wl: 0.4, w: W.back }, R));
  // Grand Finale: in under his neck for the chain; hanging from it, out flat behind him; up in the air; the whip hauled round
  // over her head, and down; and back on the ground for her bow
  const H = { ff: 1, fb: -7, ffy: 7, fby: 13, drop: 0, lean: 4, tip: -8, lHx: 4, lHy: -69, rHx: -17, rHy: -44, wl: 0, w: W.back };
  add('fnGrab', { ff: 14, fb: -12, drop: 9, lean: 8, tip: 8, lHx: 17, lHy: -40, rHx: -15, rHy: -36, wl: 0.7, w: W.back }); add('fnHold', { ff: 18, fb: -10, drop: 11, lean: -8, tip: 4, lHx: 14, lHy: -46, rHx: -16, rHy: -42, wl: 0.6, w: W.back });
  add('fnHang', H); add('fnHang2', Object.assign({}, H, { ff: -2, fb: -10, ffy: 11, fby: 17, rHx: -19, rHy: -50, tip: -2 }));
  add('fnAir', { ff: 8, fb: -8, ffy: 15, fby: 7, drop: 0, lean: -8, tip: -12, rHx: -5, rHy: -64, lHx: 17, lHy: -52, wl: 0, w: W.up }); add('fnCatch', { ff: 5, fb: -7, ffy: 8, fby: 14, drop: 0, lean: -5, tip: 6, rHx: 7, rHy: -56, lHx: -12, lHy: -56, wl: 0, w: W.up });
  add('fnRound', { ff: 9, fb: -9, ffy: 13, fby: 5, drop: 0, lean: -10, tip: -8, rHx: -8, rHy: -66, lHx: 18, lHy: -46, wl: 0, w: W.over }); add('fnBring', { ff: 14, fb: -11, ffy: 4, fby: 14, drop: 2, lean: 12, tip: 10, rHx: 18, rHy: -36, lHx: -14, lHy: -48, wl: 0, w: W.fwd });
  add('fnSteer', { ff: 12, fb: -10, ffy: 6, fby: 12, drop: 1, lean: 6, tip: 8, rHx: 19, rHy: -48, lHx: -15, lHy: -44, wl: 0, w: W.fwd }); add('fnLand', { ff: 17, fb: -13, drop: 14, lean: 8, tip: 8, rHx: 12, rHy: -24, lHx: -15, lHy: -42, wl: 0.3, w: W.low });
  add('fnStand', { ff: 12, fb: -11, drop: 2, lean: -8, tip: -10, rHx: -8, rHy: -62, lHx: 19, lHy: -50, wl: 0.9, w: W.over }); add('fnBow', { ff: 14, fb: -12, drop: 8, lean: 12, tip: 22, rHx: -18, rHy: -38, lHx: 15, lHy: -24, wl: 0.8, w: W.hang });
  // the chain snaps
  add('brk', { ff: 24, fb: -4, drop: 13, lean: -24, tip: -14, rHx: -12, rHy: -58, lHx: 14, lHy: -56, wl: 0.8, w: W.over }); add('brkF', { ff: 16, fb: -12, drop: 10, lean: -12, tip: 6, rHx: -8, rHy: -30, lHx: 12, lHy: -28, w: W.hang });
  // ---- in and out: she walks on cracking it for the crowd; she sits, and lets go of it
  add('arWalk', { gal: 0.55, drop: 2, lean: 1, tip: -6, rHx: -14, rHy: -34, lHx: 16, lHy: -44, w: W.hang }); add('arBow', { ff: 14, fb: -12, drop: 8, lean: 12, tip: 22, rHx: -18, rHy: -36, lHx: 17, lHy: -34, w: W.hang });
  add('flStag', { ff: 18, fb: -15, drop: 7, lean: -14, tip: -14, rHx: -18, rHy: -50, lHx: 17, lHy: -54, w: W.back }); add('flStep', { ff: 7, fb: -14, drop: 9, lean: -5, tip: 8, rHx: 2, rHy: -32, lHx: 4, lHy: -34, w: W.low });
  add('flSit', { ff: 22, fb: 10, ffy: 0, drop: 23, lean: -6, tip: 4, rHx: -14, rHy: -26, lHx: 10, lHy: -27, w: W.low }); add('flSet', { ff: 23, fb: 10, drop: 24, lean: -9, tip: -8, rHx: -17, rHy: -25, lHx: 6, lHy: -27, w: W.drop, wl: 1 });
  add('down', { ff: 24, fb: 12, drop: 24, lean: -4, tip: 24, rHx: -17, rHy: -24, lHx: 8, lHy: -25, w: W.drop });
  return P;
})();

// ---------------------------------------------------------------- the rig
function tmRig(p) {
  const g = p.gal || 0;
  if (g > 0.02) {          // her run: a long stride, the body rising over each foot
    const ph = (p.gait || 0) * Math.PI, c = Math.cos(ph), s = Math.sin(ph);
    p = Object.assign({}, p, { ff: lerp(p.ff, 3 + 14 * c, g), fb: lerp(p.fb, 1 - 14 * c, g), ffy: lerp(p.ffy, Math.max(0, -s) * 8, g), fby: lerp(p.fby, Math.max(0, s) * 8, g), drop: p.drop - 2 * Math.abs(s) * g });
  }
  const G = castRig(TMK, p), tie = (s, h) => { const d = Math.hypot(h.x - s.x, h.y - s.y); return d > 24 ? { x: s.x + (h.x - s.x) * 24 / d, y: s.y + (h.y - s.y) * 24 / d } : h; };
  G.hand = tie(G.sR, G.hand); G.handL = tie(G.sL, G.handL);
  G.elR = bwElbow(G.sR, G.hand, 12, 12); G.elL = bwElbow(G.sL, G.handL, 12, 12);
  return G;
}
// the whip's line from her hand: seven stretches, what would go through the floor lying along it
function tmLine(G, p) {
  const q = [G.hand]; let x = G.hand.x, y = G.hand.y; const L = TM_SEG * clamp(p.wl, 0, 1.3), fl = -1.5 + Math.round(p.jy || 0);
  for (let i = 1; i <= 7; i++) { const a = p['w' + i] * D2R, c = Math.cos(a), s = Math.sin(a); let ny = y + s * L, nx = x + c * L; if (ny > fl) { const k = s > 0.01 ? clamp((fl - y) / (s * L), 0, 1) : 0; ny = fl; nx = x + (c * k + (c < 0 ? -1 : 1) * (1 - k) * 0.95) * L; } x = nx; y = ny; q.push({ x, y }); }
  return q;
}
function tmCurve(q, n = 5) {          // a smooth line through points
  const out = [], g = i => q[clamp(i, 0, q.length - 1)];
  for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push({ x: f('x'), y: f('y') }); }
  out.push(q[q.length - 1]); return out;
}
function tmWhip(G, p, R) {
  const c0 = p.wl > 0.04 ? tmCurve(tmLine(G, p)) : null, d = c0 ? Math.atan2(c0[2].y - G.hand.y, c0[2].x - G.hand.x) : -0.9;
  const h = G.hand; if (p.gh < 0.5) { prPart(); prCap({ x: h.x - Math.cos(d) * 6, y: h.y - Math.sin(d) * 6 }, { x: h.x + Math.cos(d) * 3, y: h.y + Math.sin(d) * 3 }, 1.7, 1.5, R.tmLeath); }
  if (!c0) return; const c = c0, n = c.length, hotAt = n * (p.lit > 0.4 ? 0.1 : p.pop > 0.4 ? 0.62 : 0.82);
  for (let i = 1; i < n; i++) {
    const k = i / n, r = lerp(1.5, 0.5, k), hot = i > hotAt; if (i % 3 === 1 || hot) { prPart(); prNoRim(); } prCap(c[i - 1], c[i], r, r, hot ? R.tmHot : R.tmBone);
    if (i % 2 === 0 && !hot && p.wl > 0.3) { const a = Math.atan2(c[i].y - c[i - 1].y, c[i].x - c[i - 1].x) + Math.PI / 2, w = lerp(3.2, 1.3, k); prPart(); prNoRim(); prCap({ x: c[i].x - Math.cos(a) * w, y: c[i].y - Math.sin(a) * w }, { x: c[i].x + Math.cos(a) * w, y: c[i].y + Math.sin(a) * w }, 0.9, 0.9, R.tmBone); }
  }
  prPart(); prNoRim(); prEll(c[n - 1], 1.5, 1.5, R.tmHot);
}
function tmGoadAt(at, a, b, R) {          // the goad: a long haft, an iron spike, and the hook beside it
  prPart(); prCap(at(a), at(b), 1.1, 1.1, R.tmLeath); for (const k of [0.2, 0.75]) { prPart(); prCap(at(lerp(a, b, k)), at(lerp(a, b, k) + 2), 1.5, 1.5, R.tmIron); }
  prPart(); prCap(at(b), at(b + 9), 1.3, 0.5, R.tmIron); prPart(); prChain([at(b + 1), at(b + 4, 4), at(b + 1, 7.5), at(b - 4, 7)], [1.2, 1.2, 1, 0.5], R.tmIron); prLine(at(b), at(b + 7), R.tmIron.h, true);
}
const tmLegD = (L, R, r = 2.9) => {          // a close trouser, a tall boot with straps, a heel
  prPart(); prCap(L.H, L.K, r + 0.4, r - 0.5, R.tmLeath); prPart(); prCap({ x: lerp(L.H.x, L.K.x, 0.72), y: lerp(L.H.y, L.K.y, 0.72) }, L.K, r, r - 0.2, R.tmBoot); prPart(); prCap(L.K, L.F, r - 0.3, 1.7, R.tmBoot);
  prPart(); prCap({ x: L.F.x - 1.4, y: L.F.y + 1 }, { x: L.F.x + 4.2, y: L.F.y + 1.3 }, 1.5, 0.9, R.tmBoot);
  for (const k of [0.25, 0.55]) prLine({ x: lerp(L.K.x, L.F.x, k) - 2, y: lerp(L.K.y, L.F.y, k) }, { x: lerp(L.K.x, L.F.x, k) + 2, y: lerp(L.K.y, L.F.y, k) }, R.tmBoot.h, true);
};
function tmTrunk(G, R, M0) {          // ribs, a drawn-in waist, hips
  const ux = G.lean, y = G.hipY, t = G.sR.y - 1, w = { x: ux * 0.5, y: lerp(y, t, 0.35) };
  prPart(); prPoly([{ x: -5.4, y: y + 3 }, { x: w.x - 3.6, y: w.y }, { x: ux - 6.2, y: t + 3 }, { x: ux - 5, y: t - 1 }, { x: ux + 4.6, y: t - 1 }, { x: ux + 6.2, y: t + 4 }, { x: ux + 5.4, y: t + 7 }, { x: w.x + 3.6, y: w.y }, { x: 5.2, y: y + 3 }], M0, 0.8); return w;
}
function tmArm(s, e, h, R, up, lo, r = 2.1) { prPart(); prCap(s, e, r + 0.3, r - 0.2, up); prPart(); prCap(e, h, r, r - 0.5, lo); prPart(); prEll(h, 1.9, 1.8, R.tmLeath); }

// where a thing of hers is, from her feet as drawn (x left toward the party)
function tmSpot(p, name) { const G = tmRig(p), q = name === 'handL' ? G.handL : name === 'hand' ? G.hand : name === 'tip' ? tmLine(G, p)[7] : name === 'hook' ? castAt(G.hand, p.ga)(35) : { x: 0, y: -34 }; return { x: p.fl > 0.5 ? -q.x : q.x, y: q.y }; }

ART.tamer = {
  rest: 'idle', facing: 'left', poses: TM_POSES, hz: 60, mass: 1, stride: 22, hitY: 32, hitX: 6, front: 5, tall: 72, face: { x: -5, y: -46, size: 26 },
  shoulder: p => { const h = tmSpot(p, p.gh > 0.5 ? 'hook' : 'hand'); return { x: -h.x, y: h.y }; },
  // hit: a showy stagger, an arm flung up, as if it were part of the show
  hurt: (h, p) => ({ lean: p.lean - 7, tip: p.tip - 16, drop: p.drop + 3, lHx: 10, lHy: -60, rHy: p.rHy - 8, ff: p.ff + 4 }),
  // Chained: leaning back on the chain, now and then winding a turn of it round her fist, letting the whip's tail run
  // along the ground, tipping the skull up to look them over. Loose: backing away, glancing at him.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const q = t, F = typeof View !== 'undefined' && View.F, loose = F && F.tmFree, T = (q + id * 2.3) % 9;
    // never quite still: her weight goes from foot to foot, the chain draws her arm out and gives it back, the skull follows late
    { const s = Math.sin(q * 1.15 + id), s2 = Math.sin(q * 1.15 + id - 0.7), c = Math.sin(q * 1.9 + id * 2); p.lean += 1.3 * s; p.tip += 2.2 * s2 + 0.7 * c; p.lHx += 1.4 * s2; p.lHy += 1.5 * c; p.rHx += 1.1 * s; p.rHy += 1.4 * Math.sin(q * 1.9 + id * 2 - 0.9); p.drop += 0.5 + 0.5 * c; }
    for (let i = 4; i <= 7; i++) p['w' + i] += (2 + i * 1.6) * Math.sin(q * 1.7 - i * 0.7);
    if (loose) {
      const g = castBump(T, 2, 4, 0.35, 0.4), s = castBump(T, 5.5, 6.6, 0.3, 0.3);
      p.lean -= 3 * g; p.tip -= 10 * g; p.lHx -= 3 * g; p.fb -= 4 * s; p.ff -= 3 * s; p.drop += 2 * s; p.rHy += 2 * Math.sin(q * 2.2);
    } else {
      const wrap = castBump(T, 1.4, 3, 0.3, 0.4), flick = castBump(T, 4.2, 5, 0.2, 0.35), lk = castBump(T, 6, 8, 0.4, 0.4);
      p.lHx -= 4 * wrap * Math.abs(Math.cos(T * 5)); p.lHy -= 4 * wrap * Math.abs(Math.sin(T * 5)); p.lean -= 4 * wrap; p.drop += 2 * wrap;
      p.rHx += 4 * flick; p.rHy -= 6 * flick; for (let i = 2; i <= 7; i++) p['w' + i] -= 26 * castBump(T, 4.2 + i * 0.05, 5 + i * 0.05, 0.2, 0.35) * (i / 7);
      p.tip -= 12 * lk; p.lean += 4 * lk;
    }
    if (ctx && ctx.aimed) { p.lean -= 4; p.drop += 2; p.rHy -= 8; }
    if (typeof tmPartner === 'function') tmPartner(p, t, 'tamer', ctx);
  },
  hitFx(v, t, dir, k, c) { Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: 5, speed: 70, t0: t, tones: ['#e2d6bc', '#b0a084', '#665058'] }); },
  // (Goad Hook) the one it catches is pulled off their feet a step toward her, and let go
  carryOf(v, t, a) {
    if (a.id !== 'tmGoad' || !a.blows.length) return null;
    const b = a.blows[0], s = t - b.L; if (s < 0 || s > 0.75 || b.grade === 'clean' || b.grade === 'good' || b.sidestep) return null;
    const k = s < 0.16 ? easeIn(s / 0.16) : s < 0.36 ? 1 : 1 - smooth((s - 0.36) / 0.39); return { x: 15 * k, y: Math.round(2 * k) };
  },
  glowOf(v, t, out) {
    const p = v.p; if (!p || v.u.down) return; const s = v.flip === (p.fl > 0.5) ? 1 : -1;
    if (p.wl > 0.1 && p.gh < 0.5) { const e = tmSpot(p, 'tip'); out.push({ x: v.x + s * e.x, y: v.y + (v.lift || 0) + e.y, r: p.lit > 0.4 ? 50 : 14, col: [255, 160, 80], a: p.lit > 0.4 ? 0.4 : 0.22 }); }
    if (p.emb > 0.5) { const e = tmSpot(p, 'hand'); out.push({ x: v.x + s * e.x, y: v.y + e.y - 3, r: 24, col: [255, 170, 80], a: 0.35 }); }
  },
  draw(p, st, o = {}) {
    const ch = castRamps(TMK), R = TMK.R, G = tmRig(p), ux = G.lean, y = G.hipY, inH = p.gh > 0.5; prBegin(-110, -140, 120, 14);
    if (!inH) { tmGoadAt(castAt({ x: ux - 2, y: G.sR.y + 8 }, -122), -30, 34, R); }
    if (!inH) tmWhip(G, p, R);
    { const a = { x: G.headX + 3, y: G.headY + 8 }, b = G.lean * 0.4 - (p.run || 0) * 5; for (let i = 0; i < 7; i++) { const k = i / 6; prPart(); prNoRim(); prChain([{ x: a.x + k * 2, y: a.y + k * 3 }, { x: a.x - 6 + k * 4, y: a.y + 8 + k * 4 }, { x: a.x - 9 + k * 5 + b, y: a.y + 19 + k * 5 - (p.run || 0) * 3 }, { x: a.x - 15 + k * 8 + b * 2.4, y: a.y + 27 + hash2(i, 1, 3) * 8 - (p.run || 0) * 7 }], [2.6, 2.6, 1.9, 0.6], R.tmHair); } }
    tmArm(G.sL, G.elL, G.handL, R, R.tmSkin, R.tmLeath);
    tmLegD(G.back, R); tmLegD(G.front, R);
    // a skirt of big loose scales, torn off at different lengths
    const sw = G.lean * 0.4 + (p.run || 0) * 5; for (let i = 0; i < 6; i++) { const k = i / 5, x = lerp(-6, 6, k), l = Math.min(10 + hash2(i, 2, 7) * 8, Math.max(6, -y - 3)); prPart(); prPoly([{ x: x - 3, y: y - 2 }, { x: x + 3, y: y - 2 }, { x: x * 1.5 + 2.4 - sw * 0.75, y: y + l - 3 }, { x: x * 1.5 - sw, y: y + l + 1 }, { x: x * 1.5 - 3 - sw * 0.7, y: y + l - 4 }], R.tmScale, 0.9); }
    const w = tmTrunk(G, R, R.tmLeath);
    for (let i = 0; i < 3; i++) prLine({ x: lerp(ux + 1, w.x, i / 2) - 4, y: lerp(G.sR.y + 4, w.y, i / 2) }, { x: lerp(ux + 1, w.x, i / 2) + 4, y: lerp(G.sR.y + 4, w.y, i / 2) + 1 }, R.tmLeath.h, true);
    for (let i = 0; i < 3; i++) { prPart(); prCap({ x: -5 + i * 4, y: y - 1 }, { x: -5.6 + i * 4, y: y + 4 }, 1.2, 0.5, R.tmBone); }          // (teeth on the belt)
    { prPart(); prEll({ x: G.sR.x - 1, y: G.sR.y }, 5.2, 4, R.tmScale); bzScales(R.tmScale, 4, 3, 5); for (const k of [-1, 1]) { prPart(); prCap({ x: G.sR.x - 1 + k * 2, y: G.sR.y - 3 }, { x: G.sR.x - 4 + k * 2, y: G.sR.y - 9 }, 1.4, 0.4, R.tmBone); } }
    castHead(TMK, G, TMK.head, ch, p.tip);
    { const b = { x: G.headX + 5, y: G.headY + 4 }, r = (x, q) => bzRot(b, p.tip, x, q); for (const [q, w0] of [[[[0, 0], [-6, -4], [-12, -5], [-17, -2]], 1.8], [[[3, -1], [-1, -7], [-7, -11], [-13, -11]], 1.9]]) { prPart(); prChain(q.map(v => r(v[0], v[1])), [w0, w0 - 0.2, w0 - 0.7, 0.5], R.tmBone); } }
    if (inH) tmGoadAt(castAt(G.hand, p.ga), -22, 30, R);
    tmArm(G.sR, G.elR, G.hand, R, R.tmSkin, R.tmLeath); for (const k of [0.25, 0.5, 0.75]) { const q = { x: lerp(G.elR.x, G.hand.x, k), y: lerp(G.elR.y, G.hand.y, k) }; prLine({ x: q.x - 2, y: q.y - 1 }, { x: q.x + 2, y: q.y + 1 }, R.tmLeath.d, true); }
    if (p.emb > 0.5) { prPart(); prNoRim(); prEll({ x: G.hand.x + 1, y: G.hand.y - 3 }, 2.6, 2.4, R.tmHot); }
    sprKeep(st, true, o.tint, '#ffc890');
  },
};
smoothArt(ART.tamer, { lag: { tip: 0.03, lHx: 0.02, lHy: 0.03, w1: 0.01, w2: 0.03, w3: 0.05, w4: 0.07, w5: 0.09, w6: 0.11, w7: 0.13 }, hold: { lean: 0.6, drop: 0.5, tip: 2 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.tamer = { slant: 0.35, line: '#160a08', drop: '#5a2418', fill: ['#fffaf0', '#f0e2c4', '#d8b078', '#b0623a', '#5a1c14'] };
// ---------------------------------------------------------------- icons: the chain whole, the chain broken, the hook
(function tmIcons() {
  if (typeof STATUS_ART === 'undefined') { if (typeof document !== 'undefined' && !tmIcons.n) { tmIcons.n = 1; document.addEventListener('DOMContentLoaded', tmIcons); } return; }          // (main.js, which has the table, loads after this)
  const pal = { a: '#ffffff', b: '#b8b8c8', c: '#62626e', f: '#ff8a2c' };
  STATUS_ART.tmChain = { pal, rows: ['.bb....', 'b..b...', 'b.abb..', '.bba.c.', '..b..c.', '...cc.b', '.....bb'] };
  STATUS_ART.tmLoose = { pal, rows: ['.bb..f.', 'b..b.f.', 'b......', '.f...bb', '.....ab', 'f..b..b', '....bb.'] };
  STATUS_ART.tmMark = { pal: { a: '#ffffff', b: '#e8bc96', c: '#b0482a' }, rows: ['..bbb..', '.b...b.', '.b...a.', '.b.....', '.b..c..', '.b.....', '.b.....'] };
})();
