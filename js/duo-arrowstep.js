'use strict';
// ARROWSTEP (2026-12-27, docs/plan/89-pair-moves-storm.md): Simon and Tess. Every arrow she shoots is a door he steps out of, and the last arrow is
// him. Built on js/pairkit.js and js/pairfoes.js. The user, on the first one: "simon riding the arrow leaves quite a bit to be desired", and on all of
// them: "i am seeing a lot of like the same enemies being tossed around". So nobody is thrown here: they swing at him and he isn't there.
//
// The film, by its own clock T: she shoots past us and we go with the arrow, the canyon streaming by; a hand takes hold of the shaft and he comes over it
// and rides it sideways, on one foot, his point dragging a line along the rock. It goes into the ground between them. They swing at him one after
// another, and he has stepped into that arrow and out of another one behind them; two of them hit each other. She's at the head of the canyon, a mile
// off, and plants more, a ring of twelve, and every cut leaves its line lying on the sand. From above it's a star with them in the middle. He sheathes and
// it closes. The arrows pull out of the ground and hang, points in, one of him on each; all twelve go through the middle at once and up, winding round each
// other, out of the canyon into the last of the sun, and there's one of him, with twelve arrows open behind his back like wings. They shut round him: one
// great arrow, his rapier for its point. He goes all the way back to her with it, over her head, about, and on to the string of a bow as wide as the canyon.
// She breathes out. Through all of them and through the mountain and out the other side. He lands, stands up and puts the rapier away. Click. The top of it slides.
const AST = {
  loose: 2.42, ride: 2.62, grab: 2.92, vault: 3.1, foot: 3.34, kick: 4.4, field: 4.74, stick: 4.84, perch: 5.06,
  swing: [5.54, 6.42], cut: [5.74, 6.62, 6.92, 8.62, 8.82, 9.12, 9.32, 9.5, 9.66, 9.81, 9.95, 10.1], rim: 7.08, rimEnd: 7.7, clash: 8.34,
  over: 9.24, above: 10.26, show: 10.4, sheath: 11.3, close: 11.62, shut: 11.92, floor: 12.6,
  pull: 12.72, dome: 13.24, open: 13.32, step: 0.045, still: 13.95, gone: 14.34, cross: 14.5, climb: 14.78, top: 15.74, wings: 16.0, spread: 16.4, shutUp: 16.82, wound: 17.46,
  bow: 17.76, pass: 18.18, nock: 18.62, haul: 18.82, full: 19.52, breath: 19.64, go: 20.42, chase: 20.54, tight: 20.88, behind: [21.7, 22.22], thru: [21.5, 21.98, 22.4], ink: 22.8, black: 22.845, out: 23.78, burst: 24.04, peel: 24.38, clean: 25.4, stop: 26.18, rise: 26.34, sheathe: 26.86, click: 27.42,
  drop: 27.62, last: 28.1, slide: 28.36, hole: 28.76, fall: 29.5, after: 30.9, give: 31.56, finish: 32.84,
};
const AST_V = ['#120828', '#2a1262', '#4a24a4', '#7a48e4', '#a878ff', '#d8bcff', '#ffffff'], AST_G = ['#0a1a16', '#14421f', '#226e2a', '#42b03a', '#84e05a', '#c8f894', '#f8ffe6'];
const AST_V5 = ['#2a1262', '#4a24a4', '#7a48e4', '#b48cff', '#ffffff'], AST_G5 = ['#14421f', '#226e2a', '#42b03a', '#a8f070', '#ffffff'];
const AST_WOOD = ['#2c1412', '#5c3018', '#9c5e2c', '#dca452', '#ffe6a8'], AST_STEEL = ['#150c2c', '#2e2456', '#524a8a', '#807ab8', '#b0acde', '#dcdaf8', '#ffffff'];
const AST_ROCK = ['#160a1c', '#2c1226', '#4c1e30', '#74303a', '#a04a3e', '#cc7048', '#f2a662'], AST_CHIP = ['#1c0c1e', '#4c1e30', '#a04a3e', '#cc7048', '#f2a662'], AST_FARR = ['#2c1434', '#40203e', '#562c48', '#6c3a50', '#844c58', '#a4665e'];
const AST_SKY = ['#33285e', '#42306c', '#553a78', '#6c4682', '#845286', '#9c5e84', '#b46c7e', '#ca7c74', '#dc906a', '#eaaa68', '#f6c878', '#ffe8a8'], AST_HAZE = ['#33224e', '#42305c', '#543f6c', '#69507a', '#826486', '#a07c90'];
const AST_MT = ['#150a24', '#241034', '#381a44', '#502852', '#6c3a5e', '#8e5468', '#b87a74'], AST_SAND = ['#401c3c', '#5c2a46', '#7c3c4c', '#9c5452', '#bc7258', '#d89664', '#f2c07c'], AST_SUNK = ['#1e0e30', '#2c163c', '#3e2048', '#542e54', '#6e4060', '#8a566a'];
const AST_DUST = ['#3c1c3c', '#643048', '#924c50', '#c07458', '#e4a066', '#fad08c'];
const AST_WD = ['#1c0b12', '#3e1c14', '#70401e', '#a86c30', '#dca24c', '#f8d084', '#fff0c0'], AST_WARM = ['#3c1420', '#8c3a30', '#dc8040', '#ffcc78', '#fff4d0'];

// ---------------------------------------------------------------- his poses in the air (one for every arrow of the ring, no two alike)
(function () {
  const P = ART.duelist.poses, st = (n, from, o) => { P[n] = Object.assign({}, P.idle, P[from] || {}, { adv: 1, air: 0, roll: 0, piv: 22 }, o); };
  st('aspA0', 'axB', { wa: -75, rHx: 5, rHy: -25, fby: 6, ffy: 9, ff: 6 }); st('aspA1', 'abEnd', { wa: -45 }); st('aspA2', 'th', { wa: -15, rHx: 12, rHy: -25, fb: -15, fby: 11, ff: 5, ffy: 3, drop: 2, wb: 190, lHy: -23 });
  st('aspA3', 'glF62', { wa: 15, rHx: 16, rHy: -20, ff: 6, ffy: 8, tip: 6 }); st('aspA4', 'fxDv', { wa: 45, rHx: 12, rHy: -13, ff: 7, ffy: 3, fb: -14, fby: 14, drop: 3, tip: 14, lean: 8 }); st('aspA5', 'lcDvG', { wa: 75, rHx: 5, rHy: -16, ffy: 6, fby: 12, fb: -7 });
  st('aspB0', 'hop', { wa: 75, rEx: 4, rEy: -18, rHx: 4, rHy: -12, lEx: -7, lEy: -21, lHx: -12, lHy: -26, wb: 200, tip: 4, lean: 1, ff: 5, ffy: 12, fb: -4, fby: 7, drop: 1 }); st('aspB1', 'hop', { wa: 45, rEx: 6, rEy: -20, rHx: 11, rHy: -14, lEx: -8, lEy: -24, lHx: -14, lHy: -29, wb: 215, wk: 1, ff: 7, ffy: 10, fb: -6, fby: 15, drop: 1, lean: 5, tip: 10 });
  st('aspB2', 'rsCoil', { wa: 15, rHx: 11, rHy: -17 }); st('aspB3', 'esH', { wa: -15 }); st('aspB4', 'wzUp', { wa: -45 }); st('aspB5', 'dsUnT', { wa: -75, rHx: 7, rHy: -30 });
  st('aspFly', 'glF62', { wa: 0, rHx: 17, rHy: -22, rEy: -22, lHy: -23, ff: 0, fb: -19, fby: 17, ffy: 7, lean: 7, tip: 5 }); st('aspDown', 'fxDv', { wa: 45, rHx: 12, rHy: -13, fb: -14, fby: 12, ff: 8, ffy: 5, drop: 3 }); st('aspUp', 'hop', { wa: -90, rEx: 5, rEy: -24, rHx: 7, rHy: -31, lEx: -7, lEy: -19, lHx: -4, lHy: -13, wb: 110, ff: 2, fb: -3, tip: -8, lean: -1, drop: 0, fby: 9, ffy: 6 }); st('aspWall', 'hop', { wa: 90, ff: 6, fb: -7, fby: 0, ffy: 0, drop: 9, lean: 2, tip: 8, rHx: 5, rHy: -9, rEx: 7, rEy: -14, lEx: -8, lEy: -16, lHx: -13, lHy: -20, wb: 200 });
  st('aspBoot', 'dash', { wa: 160, rEx: -7, rEy: -20, rHx: -13, rHy: -17, lEx: 4, lEy: -24, lHx: 9, lHy: -28, wb: -40, ff: 15, ffy: 10, fb: -2, fby: 9, drop: 2, lean: -5, tip: 4 }); st('aspSpin', 'spA', { fby: 8, ffy: 3 }); st('aspTuck', 'axA2', { ffy: 9, fby: 6 });
  st('aspSwing', 'hop', { wa: -74, rEx: 5, rEy: -25, rHx: 8, rHy: -31, lEx: -8, lEy: -17, lHx: -13, lHy: -10, wk: 0, ff: 6, ffy: 11, fb: -3, fby: 4, lean: 3, drop: 0, tip: 6 }); st('aspCr', 'axCr', { wa: -4, rHx: 9, rHy: -13, rEx: 2, rEy: -13, lEx: -9, lEy: -16, lHx: -14, lHy: -21, wb: 205, wk: 0, ff: 10, fb: -9, drop: 9, lean: 6, tip: 8 });
  st('aspPlant', 'idle', { adv: 0, wa: 80, rEx: 8, rEy: -21, rHx: 12, rHy: -24, wk: 0, tip: 2 }); st('aspFan', 'idle', { adv: 0, wa: -90, rEx: 6, rEy: -25, rHx: 7, rHy: -33, lEx: -8, lEy: -19, lHx: -5, lHy: -13, wk: 0, ff: 5, fb: -5, lean: -1, tip: -4 }); st('aspSal', 'salute', { adv: 0 }); st('aspCrouch', 'axCr', { adv: 0 }); st('aspWait', 'idle', { adv: 0, wa: 62, rHx: 3, rHy: -13, wk: 0 });
  const A = ART.archer.poses, sa = (n, from, o) => { A[n] = Object.assign({}, A[from], { roll: 0, jy: 0 }, o); };
  // on the arrow: hanging off it by one hand, over it, low and sideways on one foot, and off it again
  const rd = (n, from, o) => { P[n] = Object.assign({}, P.idle, P[from] || {}, { adv: 0, air: 0, roll: 0, piv: 24, wk: 0 }, o); };
  rd('aspRdHang', 'hop', { lEx: 3, lEy: -33, lHx: 5, lHy: -42, rEx: -8, rEy: -20, rHx: -13, rHy: -15, wa: 160, ff: 1, ffy: 2, fb: -4, fby: 5, drop: 0, lean: 1, tip: -8 });
  rd('aspRdOver', 'hop', { lEx: 5, lEy: -14, lHx: 6, lHy: -6, rEx: -7, rEy: -24, rHx: -12, rHy: -29, wa: 215, ff: 9, ffy: 15, fb: 2, fby: 11, drop: 3, lean: 5, tip: 8 });
  rd('aspRdLow', 'hop', { lEx: 9, lEy: -20, lHx: 15, lHy: -16, rEx: -9, rEy: -22, rHx: -15, rHy: -26, wa: 200, ff: 6, ffy: 0, fb: -9, fby: 3, drop: 12, lean: 6, tip: 10 });
  rd('aspRdA', 'hop', { lEx: 7, lEy: -24, lHx: 13, lHy: -29, rEx: -9, rEy: -20, rHx: -16, rHy: -19, wa: 192, ff: 15, ffy: 9, fb: -3, fby: 0, drop: 8, lean: -6, tip: -4 });
  rd('aspRdB', 'hop', { lEx: 9, lEy: -21, lHx: 16, lHy: -21, rEx: -8, rEy: -23, rHx: -15, rHy: -26, wa: 204, ff: 5, ffy: 0, fb: -17, fby: 9, drop: 8, lean: 9, tip: 4 });
  rd('aspRdC', 'hop', { lEx: 8, lEy: -15, lHx: 12, lHy: -8, rEx: -9, rEy: -23, rHx: -16, rHy: -27, wa: 198, ff: 8, ffy: 0, fb: -6, fby: 0, drop: 12, lean: 4, tip: 6 });
  rd('aspRdKick', 'hop', { lEx: 6, lEy: -30, lHx: 12, lHy: -36, rEx: -7, rEy: -25, rHx: -12, rHy: -32, wa: 235, ff: 9, ffy: 14, fb: -7, fby: -3, drop: -2, lean: 4, tip: -8 });
  rd('aspPerch', 'idle', { lEx: 7, lEy: -21, lHx: 12, lHy: -25, rEx: -8, rEy: -19, rHx: -12, rHy: -13, wa: 150, ff: 1, ffy: 0, fb: -5, fby: 9, drop: 1, lean: -1, tip: -6 });
  // him as the arrow: drawn out straight behind his point; crouched on the string; the leap; coming open; landing
  rd('aspDart', 'idle', { rEx: 3, rEy: -33, rHx: 5, rHy: -43, wa: -90, lEx: 0, lEy: -32, lHx: 4, lHy: -40, ff: 3, ffy: 2, fb: -1, fby: 5, drop: -1, lean: 0, tip: -64 });
  rd('aspNock', 'hop', { rEx: 8, rEy: -19, rHx: 15, rHy: -21, wa: -10, lEx: -8, lEy: -19, lHx: -13, lHy: -13, ff: 10, ffy: 0, fb: -10, fby: 0, drop: 11, lean: 5, tip: 4 });
  rd('aspReign', 'idle', { rEx: 9, rEy: -21, rHx: 16, rHy: -17, wa: 48, lEx: -9, lEy: -22, lHx: -16, lHy: -19, ff: 3, ffy: 3, fb: -4, fby: 9, drop: 0, lean: -2, tip: -9 });
  rd('aspLeap', 'hop', { rEx: -7, rEy: -24, rHx: -13, rHy: -29, wa: 220, lEx: 7, lEy: -27, lHx: 13, lHy: -32, ff: 8, ffy: 13, fb: -9, fby: -4, drop: -1, lean: 4, tip: -6 });
  rd('aspTwist', 'axA', { air: 0, rEx: 4, rEy: -20, rHx: 1, rHy: -25, wa: -88, lEx: -2, lEy: -19, lHx: 3, lHy: -22, ff: 2, ffy: 5, fb: -1, fby: 9, drop: 2, lean: 0, tip: -4 });
  rd('aspOpen', 'hop', { rEx: 9, rEy: -27, rHx: 16, rHy: -31, wa: -35, lEx: -8, lEy: -26, lHx: -15, lHy: -29, ff: 11, ffy: 9, fb: -11, fby: 7, drop: 0, lean: 2, tip: -6 });
  rd('aspLand', 'hop', { lEx: 8, lEy: -11, lHx: 10, lHy: -2, rEx: -9, rEy: -22, rHx: -16, rHy: -25, wa: 202, ff: 15, ffy: 0, fb: -7, fby: 0, drop: 13, lean: 9, tip: 6 });
  rd('aspSlide', 'hop', { lEx: 5, lEy: -11, lHx: 4, lHy: -2, rEx: -8, rEy: -24, rHx: -14, rHy: -30, wa: 214, ff: 17, ffy: 0, fb: -8, fby: 0, drop: 12, lean: 4, tip: 0 });
  rd('aspUp1', 'idle', { rEx: -7, rEy: -19, rHx: -12, rHy: -15, wa: 158, lEx: 5, lEy: -17, lHx: 6, lHy: -11, ff: 8, fb: -6, drop: 6, lean: 4, tip: 12 });
  rd('aspStand', 'idle', { rEx: -6, rEy: -18, rHx: -10, rHy: -12, wa: 128, lEx: -5, lEy: -18, lHx: -3, lHy: -12, ff: 4, fb: -4, drop: 0, lean: -1, tip: -4 });
  rd('aspShG', 'idle', { rEx: 6, rEy: -23, rHx: 11, rHy: -26, wa: -65, lEx: 3, lEy: -17, lHx: 5, lHy: -14, ff: 4, fb: -4, drop: 0, lean: 0, tip: 0 });
  rd('aspShA', 'idle', { rEx: 8, rEy: -20, rHx: 14, rHy: -17, wa: 162, lEx: 3, lEy: -17, lHx: 4, lHy: -13, ff: 4, fb: -4, drop: 0, lean: 0, tip: 8 });
  rd('aspShB', 'idle', { rEx: 3, rEy: -18, rHx: 5, rHy: -14, wa: 162, lEx: 2, lEy: -17, lHx: 3, lHy: -13, ff: 4, fb: -4, drop: 0, lean: -1, tip: 4 });
  rd('aspWing', 'idle', { rEx: 5, rEy: -15, rHx: 6, rHy: -8, wa: 78, lEx: -8, lEy: -18, lHx: -12, lHy: -12, ff: 5, fb: -5, drop: 1, lean: 0, tip: 6 });
  sa('aspTk', 'hdTuck', { ffy: 12, fby: 9, lHx: 9, lHy: -26, wk: 0 }); sa('aspHang', 'hop', { lEx: 5, lEy: -28, lHx: 8, lHy: -38, wa: 60, fb: -8, fby: 7, ff: 0, ffy: 1 }); sa('aspLow', 'kneel', {}); const hl = (n, o) => sa(n, 'nock', Object.assign({ wk: 0, pull: 0, glow: 0 }, o));
  // her on the great string: she hooks her own bow behind it, and then it's her whole weight, heels in
  hl('aspH0', { ff: 9, fb: -5, drop: 5, lean: 7, tip: 6, lEx: 9, lEy: -20, lHx: 16, lHy: -22, rEx: 6, rEy: -17, rHx: 13, rHy: -19, wa: -20 }); hl('aspH1', { ff: 12, fb: 1, drop: 4, lean: -4, tip: -6, lEx: 7, lEy: -24, lHx: 15, lHy: -26, rEx: 4, rEy: -20, rHx: 12, rHy: -23, wa: -8 }); hl('aspH2', { ff: 14, fb: 3, drop: 5, lean: -5, tip: -12, lEx: 8, lEy: -25, lHx: 16, lHy: -28, rEx: 5, rEy: -21, rHx: 13, rHy: -25, wa: 6 }); hl('aspH3', { ff: 10, fb: -9, drop: 5, lean: -2, tip: -2, lEx: 9, lEy: -26, lHx: 16, lHy: -31, rEx: -8, rEy: -24, rHx: -14, rHy: -29, wa: 16 }); sa('aspDrop', 'settle', { wa: 70, tip: -3, lHy: -11 }); sa('aspTurn', 'nhB2B', { wk: 0, pull: 0, glow: 0, wa: 30 }); sa('aspGet', 'nhB2B', { wk: 0, pull: 0, glow: 0, wa: 30, rEx: -9, rEy: -26, rHx: -14, rHy: -34, ha: 0 }); sa('aspGot', 'nhB2B', { wk: 0, pull: 0, glow: 0, wa: 30, rEx: -7, rEy: -16, rHx: -5, rHy: -13, ha: 1, haA: -60 });
})();
// the ring: where each arrow stops (degrees round the middle), how he comes out of it
const AST_SLOT = [[285, 'aspB0', 1], [315, 'aspB1', 1], [345, 'aspB2', 1], [15, 'aspB3', 1], [45, 'aspB4', 1], [75, 'aspB5', 1], [105, 'aspA0', 0], [135, 'aspA1', 0], [165, 'aspA2', 0], [195, 'aspA3', 0], [225, 'aspA4', 0], [255, 'aspA5', 0]];

// ---------------------------------------------------------------- him and the arrow: one is the other
function aspEdge(v, pose) { const L = v._aspE || (v._aspE = {}); if (L[pose]) return L[pose]; const e = v.art.edge(v.art.poses[pose]), a = e[0], b = e[e.length - 1]; return (L[pose] = { gx: a.x, gy: a.y, tx: b.x, ty: b.y, a: Math.atan2(b.y - a.y, b.x - a.x) / D2R }); }
function aspPt(px, py, x, y, roll, flip) { const r = (roll || 0) * D2R, Y = py + 24, X = px * Math.cos(r) - Y * Math.sin(r); return [x + (flip ? -X : X), y + px * Math.sin(r) + Y * Math.cos(r) - 24]; }
// where he stands, and how he's turned, for the point of his blade to be at (tx, ty) with the blade along D (degrees)
function aspFit(v, pose, D, flip, tx, ty) { const b = aspEdge(v, pose); let r = (flip ? 180 - D : D) - b.a; r = ((r + 180) % 360 + 360) % 360 - 180; const p = aspPt(b.tx, b.ty, 0, 0, r, flip); return { x: tx - p[0], y: ty - p[1], roll: r, flip: !!flip }; }
// him k 0 .. 1 of the way out of an arrow: first the blade, then the hand, then the coat spreading back out of the feathers, green where it's still coming
const AST_N = 9;
function aspPart(v, pose, k) {
  const st = Duo.poseSt(v, pose), L = v._aspD || (v._aspD = {}), id = pose + k + (typeof Looks !== 'undefined' ? Looks.key(v.u.kind) : ''); if (L[id]) return L[id]; const w = st.w, h = st.h, sc = st.sc || 1, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), D = new Uint32Array(im.data.buffer), b = aspEdge(v, pose), ca = Math.cos(b.a * D2R), sa = Math.sin(b.a * D2R), ln = Math.hypot(b.tx - b.gx, b.ty - b.gy), hx = b.gx - ca * 7, hy = b.gy - sa * 7, V = Duo.ramp(AST_V), G = Duo.ramp(AST_G);
  const dist = (x, y) => { const dx = x - hx, dy = y - hy, s = dx * ca + dy * sa, d = Math.abs(-dx * sa + dy * ca), e = s < 0 ? Math.hypot(s * 0.8, d) : s > ln + 7 ? Math.hypot(s - ln - 7, d) : d, an = Math.atan2(dy, dx); return s > 5 && d < 1.7 ? -1 : e + 5 * Math.abs(((an * 2.2 + e * 0.045) % 1 + 1) % 1 - 0.5); };
  let R = 0; const Z = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (D[i] >>> 24 < 90) { Z[i] = 1e9; continue; } const d = Z[i] = dist(st.ox + (x + 0.5) * sc, st.oy + (y + 0.5) * sc); if (d > R) R = d; }
  const r = k / AST_N * (R + 5); for (let i = 0; i < Z.length; i++) { const z = Z[i]; if (z > 1e8) continue; if (z > r) D[i] = 0; else if (z >= 0) { const e = r - z; if (e < 1.6) D[i] = G[5]; else if (e < 3.6) D[i] = (i & 1) ? G[4] : V[5]; else if (e < 6.5) D[i] = V[4]; else if (e < 9 && (i + (i / w | 0)) & 1) D[i] = V[3]; } }
  g.putImageData(im, 0, 0); return (L[id] = { c, w, h, ox: st.ox, oy: st.oy, sc: st.sc, drawn: 1 });
}
// one colour on its way to another, in eight steps
const AST_MIX = {}, aspMix = (a, b, k) => { const n = Math.round(clamp(k, 0, 1) * 8), id = a + b + n; if (!n) return a; if (AST_MIX[id]) return AST_MIX[id]; const h = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); return (AST_MIX[id] = '#' + [0, 1, 2].map(i => Math.round(lerp(h(a, i), h(b, i), n / 8)).toString(16).padStart(2, '0')).join('')); };
// an arrow, its point at (x, y), flying along a (radians). o: s (how big), swell (its feathers opening), v (how much of it is his), vm (0 .. 1: its shaft going the colour it has in the winding, vg: the green one), L
function aspArrow(q, x, y, a, o = {}) {
  const z = o.s || 1, L = (o.L || 34) * z, ca = Math.cos(a), sa = Math.sin(a), pt = (s, d) => [x - ca * s - sa * d * z, y - sa * s + ca * d * z], w = o.swell || 0, up = ca >= 0 ? -1 : 1, V = o.v > 0.5, vm = o.vm || 0, C = (g, c) => (V ? c : vm ? aspMix(g, c, vm) : g), F = [0, 1, 2, 3, 4, 5].map(i => C(AST_G[i], AST_V[i])), wd = (c, i) => { const f = V ? AST_V[i ? 6 : 4] : c; return vm ? aspMix(f, (o.vg ? AST_G : AST_V)[i ? 4 : 3], vm) : f; }, m = 1 + w * 1.5, dk = '#120a1e';
  if (!o.bare) for (const e of [1, -1]) { const lit = e === up, f = [pt(L - 11 * z - w * 5, e), pt(L - 6 * z, e * 4.6 * m), pt(L + 2 * z + w * 7, e * 5.2 * m), pt(L - 1 * z, e)]; Duo.poly(q, [pt(L - 13 * z - w * 5, 0), pt(L - 6 * z, e * 5.8 * m), pt(L + 3.4 * z + w * 7, e * 6.6 * m), pt(L, 0)], dk); Duo.poly(q, f, F[lit ? 4 : 2]); Duo.poly(q, [pt(L - 9 * z, e * 0.8), pt(L - 5 * z, e * 2.8 * m), pt(L + w * 5, e * 3 * m), pt(L - 1 * z, e)], F[lit ? 5 : 3]); }
  Duo.poly(q, [pt(6 * z, -1.9), pt(L, -1.9), pt(L, 1.9), pt(6 * z, 1.9)], dk); Duo.poly(q, [pt(6 * z, -1.1), pt(L, -1.1), pt(L, 1.1), pt(6 * z, 1.1)], wd(AST_WOOD[3], 0)); Duo.poly(q, [pt(6 * z, up * 0.1), pt(L, up * 0.1), pt(L, up * 1.1), pt(6 * z, up * 1.1)], wd(AST_WOOD[4], 1));
  if (o.nohead) return; Duo.poly(q, [pt(-1.6, 0), pt(8 * z, -4.8), pt(11.5 * z, 0), pt(8 * z, 4.8)], dk); Duo.poly(q, [pt(0, 0), pt(8 * z, up * 3.4), pt(10 * z, 0)], AST_STEEL[6]); Duo.poly(q, [pt(0, 0), pt(8 * z, -up * 3.4), pt(10 * z, 0)], AST_STEEL[3]);
}
// the air an arrow has just come through: a solid tail with a hot middle, thinning out behind. P: where it was, newest first
function aspTail(q, P, w, R) { const n = P.length - 1; if (n < 1) return; for (const [k, c, l] of [[1, 1, 1], [0.66, 2, 0.8], [0.34, 3, 0.55]]) { const A = [], B = [], m = Math.max(1, Math.round(n * l)); for (let i = 0; i <= m; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w * k * (1 - i / m) ** 0.8 * Math.min(1, 0.4 + i / m * 5), nx = -(b[1] - a[1]) / L * h, ny = (b[0] - a[0]) / L * h; A.push([P[i][0] + nx, P[i][1] + ny]); B.unshift([P[i][0] - nx, P[i][1] - ny]); } Duo.poly(q, [...A, ...B], R[c]); } }
// him on his way out of an arrow (k 0 .. 1) or back into one (k going down), standing at f (from aspFit)
function aspDoor(q, v, pose, f, k, o = {}) {
  const b = aspEdge(v, pose), t = aspPt(b.tx, b.ty, f.x, f.y, f.roll, f.flip), g = aspPt(b.gx, b.gy, f.x, f.y, f.roll, f.flip), n = clamp(Math.round(k * AST_N), 0, AST_N); if (k < 0.72) aspArrow(q, t[0] + (t[0] - g[0]) * 0.04, t[1] + (t[1] - g[1]) * 0.04, Math.atan2(t[1] - g[1], t[0] - g[0]), { s: lerp(o.s || 1, 1, Math.min(1, k / 0.5)), swell: Math.min(1, k * 1.7), v: k > 0.3 ? 1 : o.v || 0 });
  if (o.rim && n > 1) { const st = n === AST_N ? Duo.poseSt(v, pose) : aspPart(v, pose, n); for (const [dx, dy, c] of [[-1, 0, o.rim], [1, 0, o.rim], [0, -1, o.rim]]) Duo.blit(q, st, f.x + dx, f.y + dy, { flip: f.flip, roll: (f.roll || 0) * D2R, piv: 24, col: c }); }
  if (n > 0) Duo.blit(q, n === AST_N ? Duo.poseSt(v, pose) : aspPart(v, pose, n), f.x, f.y, { flip: f.flip, roll: (f.roll || 0) * D2R, piv: 24 }); return t;
}
// what a cut or an arrow does to somebody: one wedge of light along the way it went, and bits of it flying on. d: seconds since
function aspHit(q, x, y, d, a, R, s = 1, seed = 1) {
  if (d < 0 || d > 0.32) return; const ca = Math.cos(a), sa = Math.sin(a), F = Math.floor(d * 30), bw = (seed % 2 ? 1 : -1) * s * 11, sl = (L0, L1, w, c, m, t0, t1, z) => { const A = [], B = []; for (let i = 0; i <= 9; i++) { const t = lerp(t0, t1, i / 9), e = i === 0 || i === 9 ? 0 : 1, r = lerp(-L0, L1, t), b = m + bw * (1 - (2 * t - 1) ** 2), h = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 1.3) * w, h1 = h * (0.7 + 0.45 * hash2(i, seed, 14)) * e + z * e, h2 = h * (0.25 + 1.1 * hash2(i, seed + F, 15)) * e + z * e; A.push([x + ca * r - sa * (b - h1), y + sa * r + ca * (b - h1)]); B.unshift([x + ca * r - sa * (b + h2), y + sa * r + ca * (b + h2)]); } Duo.poly(q, [...A, ...B], c); };
  if (d < 0.17) { const k = 1 - d / 0.17, L = s * (40 + 30 * (1 - k)), w = s * 5.6 * k ** 0.8, u = 0.62 * (1 - k); if (w > 0.6) { for (const [m, l, f] of [[-10 * s, 0.5, 0.2], [8 * s, 0.8, 0.26]]) { sl(L * l, L * l * 1.15, w * f, R[0], m, u, 1, 1.4); sl(L * l, L * l * 1.15, w * f, R[2], m, u, 1, 0); } sl(L, L * 1.25, w, R[0], 0, u, 1, 2); sl(L, L * 1.25, w, R[2], 0, u, 1, 0.5); sl(L * 0.96, L * 1.18, w * 0.7, R[3], 0, u + 0.02, 0.98, 0); sl(L * 0.8, L, w * 0.36, R[4], 0, u + 0.06, 0.94, 0); } }
  const u = d / 0.32, e = 1 - (1 - u) ** 2; for (let i = 0; i < 11; i++) { const b = a + (hash2(i, seed, 11) - 0.5) * 1.7, r = s * (8 + (22 + 54 * hash2(i, seed, 12)) * e), z = s * (2 + 5 * hash2(i, seed, 13)) * (1 - u), px = x + Math.cos(b) * r, py = y + Math.sin(b) * r + 34 * u * u, t = b + d * 12 * (i % 2 ? 1 : -1), c = Math.cos(t), n = Math.sin(t); if (z < 0.8) continue; Duo.poly(q, [[px + c * z * 2, py + n * z * 2], [px - n * z * 0.75, py + c * z * 0.75], [px - c * z * 1.2, py - n * z * 1.2], [px + n * z * 0.75, py - c * z * 0.75]], R[i % 3 ? 2 : 3]); if (z > 2) Duo.poly(q, [[px + c * z * 2, py + n * z * 2], [px + n * z * 0.75, py - c * z * 0.75], [px - c * z * 1.2, py - n * z * 1.2]], R[i % 3 ? 3 : 4]); }
}

// a light running out along an edge to its point at (x, y), which lies along a (radians), n long. k: 0 .. 1
function aspGlint(q, x, y, a, n, k) { if (k <= 0 || k >= 1) return; const c = Math.cos(a), s = Math.sin(a), m = n * (1 - k * 1.15), l = 13 * Math.sin(k * Math.PI) + 2, w = 2.6 * Math.sin(k * Math.PI), P = (u, d) => [x - c * u - s * d, y - s * u + c * d]; Duo.poly(q, [P(m - l, 0), P(m - l * 0.2, -w), P(m + l * 1.5, 0), P(m + l * 0.1, w)], '#fff0c0'); Duo.poly(q, [P(m - l * 0.7, 0), P(m, -w * 0.6), P(m + l * 0.8, 0), P(m, w * 0.6)], '#ffffff'); }

// ---------------------------------------------------------------- the mountain, the same one all the way through
const AST_PK = [[-1, 0], [-0.86, 0.09], [-0.62, 0.34], [-0.48, 0.58], [-0.37, 0.63], [-0.21, 0.71], [-0.08, 0.95], [0, 1], [0.08, 0.93], [0.21, 0.72], [0.31, 0.665], [0.43, 0.49], [0.57, 0.3], [0.76, 0.15], [1, 0]];
const AST_PKC = new Float32Array(8194).fill(-1);
function aspPk(u) { if (u <= -1 || u >= 1) return 0; const n = Math.round((u + 1) * 4096), m = AST_PKC[n]; return m >= 0 ? m : (AST_PKC[n] = Math.max(0, aspPk0(n / 4096 - 1))); }
function aspPk0(u) { let i = 1; while (AST_PK[i][0] < u) i++; const a = AST_PK[i - 1], b = AST_PK[i], k = (u - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], k) + ((Duo.nz(u * 13 + 40, 3) - 0.5) * 0.09 + (Duo.nz(u * 41 + 40, 9) - 0.5) * 0.035) * (1 - Math.abs(u) ** 3); }
// is (x, y) off it
const aspOff = (x, y, cx, base, hw, ht) => { const v = (base - y) / ht; return v < 0 || v > aspPk((x - cx) / hw); };
// its face at (x, y): 0 .. 1 how light, or -1 off it: planes of rock running down from the top, each with a lit side and a dark one.
// cx: its middle, base: its foot, hw: half its width, ht: how high; lit: 1 the light is on the right, -1 on the left
const aspZag = (v, n, s) => { const k = v * n, i = Math.floor(k), f = k - i; return lerp(hash2(i, s, 61), hash2(i + 1, s, 61), f) - 0.5; };
function aspFace(x, y, cx, base, hw, ht, lit = -1) {
  const u = (x - cx) / hw, v = (base - y) / ht, p = aspPk(u); if (v < 0 || v > p) return -1; const fan = u / (1.12 - Math.min(1, v * 0.92)), f1 = fan * 2.6 + 40.3 + aspZag(v, 6, 1) * 0.5, i1 = Math.floor(f1), c1 = f1 - i1, s1 = c1 < 0.44 ? 1 : -1, f2 = fan * 6.7 + 90 + aspZag(v, 11, i1) * 0.9, i2 = Math.floor(f2), c2 = f2 - i2, s2 = c2 < 0.5 ? 1 : -1, f3 = fan * 15 + 200 + aspZag(v, 21, i2) * 1.3, c3 = f3 - Math.floor(f3);
  const st = v * 13 + aspZag(u + 2, 9, 4) * 1.6, sf = st - Math.floor(st); return clamp(0.42 - lit * (0.17 * s1 + 0.1 * s2 + 0.05 * (c3 < 0.5 ? 1 : -1)) + (Math.abs(c1 - 0.44) < 0.05 ? 0.1 : 0) + (sf < 0.12 ? -0.09 : 0) + (hash2(Math.floor(st), i2, 62) - 0.5) * 0.1 + (Duo.nz(x * 0.2, y * 0.2) - 0.5) * 0.07 + 0.1 * (0.4 - v), 0, 0.999);
}

// ---------------------------------------------------------------- up on the rim: the evening, the desert, the mountain with the sun behind it
const AST_CX = 372, AST_CY = 178, AST_HZ = 236;
const AST_SKC = { x: 1e9, y: 0, c: 0 };
const aspSkyAt = (x, y, sx, sy, hz, gl = 0.3) => {
  const d = Math.hypot((x - sx) * 0.7, y - sy), k = clamp((y + 8) / (hz + 8), 0, 1), v = 0.04 + 0.72 * k ** 1.2 + gl * Math.max(0, 1 - d / 130) ** 1.5, R = Duo.ramp(AST_SKY); if (y > hz - 12) return Duo.tone(R, Math.min(0.99, v), x, y, 0.8);
  const f = (X, Y) => Duo.fbm(X * 0.011 + 3, Y * 0.07 + 2), xe = x & ~1, c = AST_SKC.x === xe && AST_SKC.y === y ? AST_SKC.c : (AST_SKC.x = xe, AST_SKC.y = y, AST_SKC.c = f(xe, y)), th = 0.615 - 0.03 * k; if (c > th) { const un = f(x, y + 3) < th, dp = Math.min(1, (c - th) / 0.09); return Duo.tone(R, clamp(v + (un ? 0.12 : -0.05 - 0.13 * dp), 0, 0.97), x, y, 0.35); } return Duo.tone(R, Math.min(0.99, v), x, y, 0.8);
};
// a big picture painted in two goes, so getting it ready never holds the game up: f.half() is the first of them
const aspTwo = (name, W, H, paint) => { const m = H * 0.62 | 0, half = () => Duo.still(name + '0', W, H, (put, D) => paint(D, W, H, 0, m)), f = () => Duo.still(name, W, H, (put, D) => { D.set(new Uint32Array(half().getContext('2d').getImageData(0, 0, W, m).data.buffer)); paint(D, W, H, m, H); }); f.half = half; return f; };
const aspRimSky = aspTwo('aspRimSky', 656, 384, (D, W, H, j0, j1) => {
  const HZ = Duo.ramp(AST_HAZE), SA = Duo.ramp(AST_SAND); for (let j = j0; j < j1; j++) for (let i = 0; i < W; i++) { const x = i - 8, y = j - 8; let c;
    const f = y < AST_HZ + 1 ? aspFace(x, y, AST_CX, AST_HZ + 1, 172, 122, 1) : -1; if (f >= 0) { const e = aspOff(x, y - 2, AST_CX, AST_HZ + 1, 172, 122); c = e ? Duo.hex('#ffd890') : Duo.tone(HZ, clamp(f * 0.8 + 0.28 * (1 - (AST_HZ - y) / 122), 0, 0.99), x, y, 0.5); }
    else if (y < AST_HZ) { const m = [[60, 74, 20], [152, 40, 12], [566, 58, 17], [634, 40, 26], [500, 26, 8]].some(([a, w, h]) => Math.abs(x - a) < w - Math.max(0, (AST_HZ - y) - h * 0.55) * 0.5 - 4 * hash2(y >> 2, a, 5) && AST_HZ - y < h); c = m ? Duo.hex(AST_HAZE[AST_HZ - y > 0 && Duo.nz(x * 0.09, y * 0.2) > 0.5 ? 4 : 3]) : aspSkyAt(x, y, AST_CX, AST_HZ - 96, AST_HZ); }
    else { const z = 24 / (y - AST_HZ + 2), n = Duo.nz((x - 320) * 0.012 * z + 20, z * 3 + 4) * 0.6 + Duo.nz(x * 0.05 * z + 9, z * 9) * 0.4, sh = Math.abs(x - AST_CX) < 164 + (y - AST_HZ) * 1.5 + 22 * (Duo.nz(3, y * 0.5) - 0.5) ? 0.3 : 0; c = Duo.tone(SA, clamp(0.9 - (y - AST_HZ) * 0.006 + (n - 0.5) * 0.5 - sh, 0, 0.98), x, y, 0.6); }
    D[j * W + i] = c; }
});
// the walls. A stratum at a time, blocks with joints between them; the edge steps in and out. side -1: the left one. cap: the top of it
function aspRows(sd) { const L = []; let y = 0, i = 0; while (y < 480) { let h = 13 + Math.floor(25 * hash2(i, sd, 1)); if (480 - y - h < 13) h = 480 - y; L.push({ y, h, o: Math.round(24 * hash2(i, sd, 2)), i }); y += h; i++; } return L; }
const AST_ROW = { '-1': aspRows(7), 1: aspRows(19) }, AST_WW = 216, AST_WBASE = 146;
const aspRowOf = (side, r) => { const L = AST_ROW[side]; r = ((r % 480) + 480) % 480; for (let i = L.length - 1; i >= 0; i--) if (r >= L[i].y) return L[i]; return L[0]; };
const aspWide = (side, r, cap) => (cap && r < 30 ? AST_WW - 4 - Math.max(0, r - 17) * 0.9 : AST_WBASE + aspRowOf(side, r).o);
function aspWallStill(side, cap) {
  return Duo.still('aspWall' + side + (cap ? 'c' : ''), AST_WW, 480, (put, D, W, H) => {
    const R = Duo.ramp(AST_ROCK), L = AST_ROW[side], sd = side > 0 ? 40 : 3; for (let y = 0; y < H; y++) { const row = aspRowOf(side, y), prev = L[(row.i + L.length - 1) % L.length], f = y - row.y, w = Math.floor(aspWide(side, y, cap) + (Duo.nz(y * 0.4, sd) - 0.5) * 4), bw = 22 + 26 * hash2(row.i, sd, 5);
      for (let u = 0; u < w; u++) { const x = side < 0 ? w - 1 - u : W - w + u; if (x < 0 || x >= W) continue;
        if (cap && y < 17) { const e = 2 + 3 * Duo.nz(x * 0.12, sd); if (y < e) continue; D[y * W + x] = Duo.tone(R, y < e + 1.6 ? 0.99 : 0.66 - (y - e) * 0.014 + (Duo.nz(x * 0.09, y * 0.35) - 0.5) * 0.24, x, y, 0.5); continue; }
        const ju = (u + hash2(row.i, sd, 6) * 40) / bw, cell = Math.floor(ju), fr = (ju - cell) * bw; let v = 0.6 - Math.min(0.34, u / 300) + (hash2(cell, row.i, sd) - 0.5) * 0.2 + (Duo.fbm(x * 0.11, y * 0.19 + sd) - 0.5) * 0.3;
        if (prev.o < row.o && f < 3) v += 0.24 - f * 0.05; else if (prev.o > row.o + 3 && f < 7) v -= 0.26 - f * 0.03; else if (f < 1) v -= 0.18; if (f > row.h - 3) v -= 0.15; if (fr < 1.2) v -= 0.22; else if (fr < 2.6) v += 0.09; if (u < 1.5) v += 0.34; else if (u < 4) v += 0.14; if (cap && y < 26) v = y < 19 ? 0.86 : v - 0.24;
        D[y * W + x] = Duo.tone(R, clamp(v, 0.02, 0.99), x, y, 0.45); } }
  });
}
const aspBackWall = cap => Duo.still('aspBack' + (cap ? 'c' : ''), 656, 480, (put, D, W, H) => {
  const R = Duo.ramp(AST_FARR), C = []; for (let x = 0, c = 0; x < W; c++) { const w = 26 + Math.floor(40 * hash2(c, 2, 71)); C.push({ x, w, c, bh: [60, 80, 48, 96, 120][Math.floor(hash2(c, 3, 71) * 5)], oy: Math.floor(hash2(c, 4, 71) * 90), z: hash2(c, 5, 71) }); x += w; } let ci = 0;
  for (let i = 0; i < W; i++) { while (ci < C.length - 1 && i >= C[ci].x + C[ci].w) ci++; const K = C[ci]; for (let y = 0; y < H; y++) { const e = Math.floor(6 * (Duo.nz(9, y * 0.1333 * 2) - 0.5)), top = Math.floor(6 + 9 * K.z + 3 * Duo.nz(i * 0.2, 8)); if (cap && y < top) continue; const px = i - K.x + e, Y = (y + K.oy) % 480, r = Math.floor(Y / K.bh), f = Y - r * K.bh; let v = 0.36 + 0.16 * (K.z - 0.5) + (hash2(K.c, r, 72) - 0.5) * 0.18 + (px < 2 ? 0.2 : px < 7 ? 0.1 : px > K.w - 5 ? -0.17 : px > K.w - 12 ? -0.07 : 0) + (f < 2 ? 0.14 : f > K.bh - 4 ? -0.14 : 0) + (Duo.nz(i * 0.09, y * 0.1333) - 0.5) * 0.16; if (cap && y < top + 9) v = y < top + 2 ? 0.99 : 0.9 - (y - top) * 0.03; D[y * W + i] = Duo.tone(R, clamp(v, 0, 0.99), i, y, 0.4); } }
});
// him with his coat in the wind of the scene. dir: the way it blows (degrees), amp: how hard it flaps, len: how far it's pulled out, ph: which moment of it
const AST_TAILS = { tail: [0, 9], tail2: [-9, 9], sash: [8, 8], sash2: [15, 7], braid: [-4, 9] };
function aspCoat(p, dir, amp, len, ph) { const c = ART.duelist.cloth(p, 0), R = {}; let n = 0; for (const k in c) { const s = c[k], f = AST_TAILS[k] || [0, s.n], L = [{ x: s.at.x, y: s.at.y }]; n++; for (let i = 1; i < f[1]; i++) { const a = (dir + f[0] + amp * (0.35 + 0.65 * i / f[1]) * Math.sin(ph - i * 0.95 + n * 1.3)) * D2R, b = L[i - 1]; L.push({ x: b.x + Math.cos(a) * s.seg * len, y: b.y + Math.sin(a) * s.seg * len }); } R[k] = L; } return R; }
// his picture as he is at T, 24 new ones a second (or o.fps), one kept for each name
function aspSelf(S, v, T, o) {
  const hz = o.fps || 24, f = Math.floor(T * hz + 1e-6), L = v._aspH || (v._aspH = {}), n = o.name || 'a', id = f + (o.pose || '') + (o.dir || 0) + (typeof Looks !== 'undefined' ? Looks.key(v.u.kind) : ''); let e = L[n]; if (e && e.id === id) return e;
  if (!e) e = L[n] = { st: {}, n: 0 }; const p = o.pose ? Object.assign({}, v.art.poses[o.pose]) : Duo.pose(S, 'actor', f / hz, v.art); if ('beat' in p) p.beat = 0; const at = { x: v.x, y: v.y, lift: v.lift }; v.art.draw(p, e.st, { cloth: aspCoat(p, o.dir == null ? 178 : o.dir, o.amp == null ? 15 : o.amp, o.len || 1.5, f * 24 / hz * (o.hz || 0.9)) }); Object.assign(v, at); e.st.drawn = ++e.n; e.p = p; e.id = id; return e;
}
// drawn at (x, y): rim: [[dx, dy, colour], ...] the light on his edges
function aspHimAt(q, S, v, T, x, y, o = {}) {
  const e = aspSelf(S, v, T, o), roll = o.roll == null ? (e.p.roll || 0) * D2R : o.roll, b = { flip: o.flip, roll, piv: o.piv || e.p.piv || 24, sc: o.sc, alpha: o.alpha }; for (const r of o.rim || []) Duo.blit(q, e.st, x + r[0], y + r[1], Object.assign({}, b, { col: r[2] })); Duo.blit(q, e.st, x, y, b); return e;
}
// him stepping up out of a planted arrow, or down into it, on the floor at (x, y): k 0 .. 1 how much of him is out
function aspStep(q, v, pose, x, y, k, flip, sc) { const n = clamp(Math.round(k * AST_N), 0, AST_N); if (n > 0) Duo.blit(q, n === AST_N ? Duo.poseSt(v, pose) : aspPart(v, pose, n), x, y, { flip, roll: (v.art.poses[pose].roll || 0) * D2R, piv: 24, sc }); }
// where he was a moment ago: he's still standing there, violet, and what they swing goes through it. d: seconds since the swing (under 0: not yet)
function aspShade0(q, v, pose, x, y, flip, d, dir) {
  if (d > 0.42) return; const st = Duo.poseSt(v, pose, { color: '#7a48e4', a: 0.62 }), h = st.h, sc = st.sc || 1; if (d < 0) { Duo.blit(q, st, x, y, { flip }); return; }
  const u = d / 0.42, n = 7, at = [0, 0.13, 0.27, 0.42, 0.55, 0.7, 0.86, 1], dark = Duo.tinted(st, '#4a24a4'); q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (flip) q.scale(-1, 1); const s = flip ? -dir : dir;
  for (let i = 0; i < n; i++) { const a = Math.floor(at[i] * h), b = Math.floor(at[i + 1] * h), keep = 1 - clamp((u - 0.15 - 0.3 * hash2(i, 3, 12)) / 0.55, 0, 1); if (keep <= 0) continue; const m = (i % 2 ? 1 : -0.35) * (4 + 34 * (1 - (1 - u) ** 2.4)) * s + (hash2(i, 5, 12) - 0.5) * 8 * u, sh = Math.max(1, Math.round((b - a) * keep)); q.drawImage(u > 0.35 ? dark : st.c, 0, a, st.w, sh, Math.round(st.ox + m), Math.round(st.oy + (a + (b - a - sh) / 2) * sc), st.w * sc, sh * sc); } q.restore();
}
// what one of them swings: a heavy bent sweep of air, warm like the rock, from behind its head down through where he was. s: which way (1 right)
function aspSwipe(q, x, y, s, d, R0 = 44) {
  if (d < -0.05 || d > 0.42) return; const D = Math.floor(d * 30) / 30, k = clamp((D + 0.06) / 0.1, 0.12, 1), g = clamp((D - 0.02) / 0.4, 0, 1), a0 = -2.1, a1 = 1.0, R1 = R0 * (1.02 + 0.5 * (1 - (1 - g) ** 2)), C = AST_SWC || (AST_SWC = Duo.ramp(AST_DUST.concat(['#fff0c0']))), w = R1 * 1.35 + 10, sd = Math.round(R0 * 7 + x);
  Duo.raster(q, Math.round(x - w), Math.round(y - w), Math.round(w * 2), Math.round(w * 2), (X, Y) => { const dx = s * (X - x) + 6, dy = (Y - y - 20 * g * g) / 0.88, r = Math.sqrt(dx * dx + dy * dy); if (r < R1 * 0.5 || r > R1 * 1.34) return 0; const an = Math.atan2(dy, dx), u = (an - a0) / (a1 - a0); if (u < 0 || u > k) return 0; const tail = clamp((k - u) / 0.75, 0, 1), th = R1 * (0.05 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.08))) * (0.6 + 0.4 * tail), v = (r - R1) / th, n = Duo.nz(u * 5 + sd, r * 0.16), m = Duo.nz(u * 13 - D * 3 + sd, r * 0.34 + 7); if (v > 0.55 + 0.8 * (m - 0.3) || v < -1) return 0; const eat = n * 0.65 + m * 0.35 - 0.22 - 0.95 * g + 0.22 * v - 0.25 * (1 - u); if (eat < 0) return 0; const c = 2.2 + 3.4 * (n - 0.45) + 2.2 * v + 1.6 * (1 - tail) * (1 - g) + (eat < 0.05 ? -1.4 : 0) + (bayer(X, Y) - 0.5) * 0.7; return C[clamp(c | 0, 0, 6)]; });
  for (let i = 0; i < 12; i++) { const h = j => hash2(i, j, sd % 97 + 160), u = h(1) * k, an = a0 + (a1 - a0) * u, t = Math.max(0, D - (u - 0.4) * 0.1), v = 90 + 150 * h(2), r = R0 * (0.9 + 0.3 * h(3)), px = x + s * (Math.cos(an) * r + Math.cos(an + 0.9) * v * t), py = y + Math.sin(an) * r * 0.86 + Math.sin(an + 0.9) * v * t + 300 * t * t, z = 1.6 + 4.6 * h(4) ** 2; if (D > 0.1 + 0.3 * h(5)) continue; Duo.rock(q, px, py, z, D * 9 + i, AST_CHIP, i, 0.5, -0.8); }
}
let AST_SWC = null;
// Two of them run into each other over the place he was: the floor of the canyon breaks and stands up under them, and what comes off it rolls away on both sides. (x, y): on the ground
function aspCrash(q, x, y, d, part) {
  if (d < 0 || d > 1) return; const C = AST_ROCK;
  if (part !== 1) { // the slabs, from the back to the front. (part 0: the ones that stand up behind the two of them; 2: the low ones by their feet, and what flies)
    const up = d < 0.09 ? 1 - (1 - d / 0.09) ** 2.4 : 1; for (let i = part ? 7 : 0; i < (part ? 12 : 7); i++) { const h = j => hash2(i, j, 177), bk = i < 7, e = bk ? (i - 3) / 3 + 0.2 * (h(1) - 0.5) : (i - 9) / 2.3 + 0.24 * (h(1) - 0.5), ab = Math.abs(e), dn = clamp((d - 0.12 - 0.12 * h(2)) / 0.26, 0, 1), H = (bk ? 54 : 13) * (1.15 - 0.6 * ab) * (0.55 + 0.75 * h(3)) * up, w = (bk ? 11 : 13) * (0.65 + 0.8 * h(4)), a = e * 1.0 + (h(5) - 0.5) * 0.5 + dn * (e < 0 ? -0.5 : 0.5), bx = x + e * (bk ? 62 : 54), by = y + (bk ? -8 : 5) - 4 * ab, sk = dn * dn * H * 1.3, c = Math.cos(a), s = Math.sin(a), sh = (h(6) - 0.5) * 1.1, P = (u, v) => [bx + (u + sh * v * 0.3) * c + v * s, by + sk + u * s * 0.35 - v * c]; if (H < 5) continue; q.save(); q.beginPath(); q.rect(-8, -8, AW + 16, by + 12); q.clip();
      const T = [[-1, 0.5 + 0.35 * h(7)], [-0.72, 0.74 + 0.2 * h(8)], [-0.3 + 0.3 * h(9), 0.84 + 0.2 * h(10)], [0.2 + 0.2 * h(11), 0.7 + 0.34 * h(12)], [0.66, 0.6 + 0.3 * h(13)], [1, 0.3 + 0.4 * h(14)]].map(p => [p[0] * w, p[1] * H]), top = u => { for (let j = 1; j < 6; j++) if (u <= T[j][0]) return lerp(T[j - 1][1], T[j][1], (u - T[j - 1][0]) / (T[j][0] - T[j - 1][0])); return T[5][1]; }, all = g => [P(-w - g, -5), ...T.map((p, j) => P(p[0] + (j === 0 ? -g : j === 5 ? g : 0), p[1] + g)), P(w + g, -5)], lf = e < 0, m = T[2][0], m1 = m * 0.4 + (h(15) - 0.5) * 5;
      Duo.poly(q, all(1.5), C[0]); Duo.poly(q, all(0), C[3]); Duo.poly(q, [P(m1, -5), P(m1 + 2, H * 0.36), P(m - 1.5, H * 0.62), P(m, T[2][1]), P(...T[3]), P(...T[4]), P(...T[5]), P(w, -5)], C[lf ? 4 : 2]);
      for (let j = 0; j < 3; j++) { const v = H * (0.16 + 0.24 * j + 0.1 * h(j + 16)), u0 = -w + w * 0.9 * h(j + 19), u1 = u0 + w * (0.5 + 0.9 * h(j + 22)), z = 1 + 2.6 * h(j + 25), tl = (h(j + 28) - 0.5) * 5; if (v + 3 > Math.min(top(clamp(u0, -w, w)), top(clamp(u1, -w, w)))) continue; Duo.poly(q, [P(u0, v), P((u0 + Math.min(w, u1)) / 2, v + z + tl * 0.5), P(Math.min(w, u1), v + tl)], C[j === 1 ? 5 : lf ? 2 : 1]); }
      for (let j = 1; j < 6; j++) { const p = T[j - 1], r = T[j], z = (j === 3 ? 3.4 : 2) * (0.7 + 0.6 * h(j + 31)); Duo.poly(q, [P(...p), P(...r), P(r[0] - 0.4, r[1] - z), P(p[0] + 0.6, p[1] - z * 0.6)], C[(r[1] < p[1]) === lf ? 5 : 6]); } q.restore(); }
    if (part) for (let i = 0; i < 18; i++) { const h = j => hash2(i, j, 172), vx = (h(1) - 0.5) * 420, vy = -(110 + 250 * h(2)), X = x + vx * d + (h(3) - 0.5) * 60, Y = y - 8 + vy * d + 440 * d * d; if (Y > y + 10 || d > 0.8) continue; Duo.rock(q, X, Y, 2.4 + 8.5 * h(4) ** 2.2, d * 10 * (h(5) - 0.5) + i, AST_CHIP.concat([AST_ROCK[6]]).slice(-5), i, -0.6, -0.8); }
  } else if (d < 0.72) { const L = [], e = 1 - Math.exp(-d * 6.5); for (let i = 0; i < 20; i++) { const h = j => hash2(i, j, 173), sd = i % 2 ? 1 : -1, u = 0.15 + 0.85 * h(1), r = 118 * e * u; L.push([x + sd * (12 + r), y + 4 - (6 + 30 * h(2) * (1 - u * 0.6)) * e, (9 + 15 * h(3)) * (0.5 + 0.8 * e), i]); } Duo.billow(q, L, AST_DUST, { rough: 0.38, seed: 61, light: [-0.6, -0.7, 0.35], line: 1, t: d, eat: smooth(clamp((d - 0.12) / 0.56, 0, 1)) }); }
}
// the sand that stands up along a cut as he goes through, and falls back. at(k): how long ago he was k of the way along it
function aspCurtain(q, E, i, j, at, sd) {
  const A = aspOn(E, i), B = aspOn(E, j), dx = B[0] - A[0]; if (Math.abs(dx) < 34) return; const C = AST_SWC || (AST_SWC = Duo.ramp(AST_DUST.concat(['#fff0c0']))), N = 20, T = []; let any = 0; for (let n = 0; n <= N; n++) { const e = at(n / N); T.push(e); if (e > 0 && e < 0.44) any = 1; } if (!any) return; const x0 = Math.min(A[0], B[0]), w = Math.abs(dx), y0 = Math.min(A[1], B[1]) - 44, h = Math.abs(B[1] - A[1]) + 50;
  Duo.raster(q, Math.round(x0), Math.round(y0), Math.round(w), Math.round(h), (X, Y) => { const k = (X - A[0]) / dx; if (k <= 0.02 || k >= 0.98) return 0; const n = k * N, m = Math.floor(n), e = lerp(T[m], T[m + 1], n - m); if (e <= 0 || e > 0.44) return 0; const g = lerp(A[1], B[1], k), r = e / 0.44, p = Duo.nz(X * 0.07 + sd, 3) * 0.75 + Duo.nz(X * 0.2 + sd, 9) * 0.25, f = Duo.nz((X - Y * 0.25) * 0.15 + sd, Y * 0.11 + e * 7) * 0.7 + Duo.nz(X * 0.33 + sd, Y * 0.24 + e * 12) * 0.3, H = 40 * Math.sin(Math.PI * Math.pow(r, 0.55)) * (0.25 + 1.1 * p) * Math.min(1, k * 6, (1 - k) * 6), v = (g - Y) / Math.max(1, H); if (v < -0.05 || v > 1 || H < 3) return 0; const eat = f - 0.12 - 0.5 * v * v - 0.62 * r; if (eat < 0) return 0; const c = 1.6 + 3 * (f - 0.4) + 2.6 * v * (1 - r) + (1 - r) * 1.2 + (bayer(X, Y) - 0.5) * 0.8; return C[clamp(c | 0, 0, 6)]; });
}

// ---------------------------------------------------------------- the ring of arrows on the floor, and the lines he leaves between them
// slot n of twelve, on a circle; and a point of that circle on the stage. E: { x, y, rx, ry }
const aspU = n => { const a = (15 + n * 30) * D2R; return [Math.cos(a), Math.sin(a)]; }, aspG = (E, u, v) => [E.x + u * E.rx, E.y + v * E.ry], aspOn = (E, n) => { const u = aspU(n); return aspG(E, u[0], u[1]); };
const AST_E = { x: 396, y: 284, rx: 152, ry: 39 }, AST_EA = { x: 344, y: 204, rx: 170, ry: 90 };          // (on the floor of the canyon, and from above)
const aspStick = n => (64 + 22 * (hash2(n, 4, 15) - 0.5)) * D2R;          // (how each one stands in the ground: she shoots from up on the left)
// one cut as it lies in the sand: thin where he came in, fat a third of the way along, drawn out to nothing where he left. a gash with a dark side, the light
// down in it, and a lip of sand the sun catches. from slot i to slot j, k0 .. k1 of the way. o.w: half as wide as it is in the circle, o.hot: 0 .. 1 how fresh
// it is, o.up: how much it stands off the floor
function aspBand(q, E, i, j, k0, k1, o = {}) {
  if (k1 - k0 < 0.01) return; const A = aspU(i), B = aspU(j), L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / L, ny = (B[0] - A[0]) / L, w = (o.w || 0.05) * 1.5 * (1 - 0.42 * Math.abs(nx)), up = o.up == null ? 1 : o.up, hot = o.hot || 0, s = ny * E.ry <= 0 ? 1 : -1, N = 16, sd = i * 13 + j * 7;          // (s: the side of it that's further from us)
  const g = 0.9 / Math.hypot(nx * E.rx, ny * E.ry), fat = t => (t < 0.34 ? Math.pow(t / 0.34, 0.62) : Math.pow(1 - (t - 0.34) / 0.66, 0.8)), pt = (t, m, dy = 0) => { const k = lerp(k0, k1, t), p = aspG(E, lerp(A[0], B[0], k) + nx * m, lerp(A[1], B[1], k) + ny * m); return [p[0], p[1] + dy]; };
  const cut = (f0, f1, a, b, c, dy = 0, rag = 0) => { const P = []; for (let n = 0; n <= N; n++) { const t = lerp(a, b, n / N); P.push(pt(t, f0 * w * fat(t) - (f0 < f1 ? 1 : -1) * rag * g * hash2(n, 1, sd), dy)); } for (let n = N; n >= 0; n--) { const t = lerp(a, b, n / N); P.push(pt(t, f1 * w * fat(t) + (f0 < f1 ? 1 : -1) * rag * g * hash2(n, 2, sd), dy)); } Duo.poly(q, P, c); };
  if (hot > 0.62) { cut(-1.25, 1.25, 0, 1, '#1c0a48', up, 2.6); cut(-1.0, 1.0, 0, 1, AST_V[3], 0, 2); cut(-0.7, 0.6, 0.02, 0.95, AST_V[5], 0, 1.4); cut(-0.36, 0.3, 0.04, 0.86, AST_V[6], 0, 0.8); return; }
  cut(s * 1.7, s * 0.8, 0.05, 0.93, o.lip || '#ffcf86', -0.6, 2.2); cut(-1.2, 1.2, 0, 1, '#150628', up * 0.6, 3); cut(-s * 0.95, s * 0.2, 0.03, 0.96, AST_V[1], 0, 0.8); const nk = o.nk || 9; for (let n = 0; n < nk; n++) { const r = m => hash2(n, m, sd + 60), t0 = 0.05 + 0.86 * (n + 0.35 * r(1)) / nk, t1 = t0 + 0.86 / nk * (0.45 + 0.5 * r(2)), lv = hot > 0.12 ? (r(3) > 0.45 ? 5 : 3) : r(3) > 0.7 ? 4 : 2; cut(-s * 0.92, -s * (0.1 + 0.4 * r(4)), t0, t1, AST_V[lv], 0, 0.5); if (lv === 5) cut(-s * 0.8, -s * 0.5, lerp(t0, t1, 0.25), lerp(t0, t1, 0.8), AST_V[6]); }
  // what it threw out along both sides: plates of the crust tipped up, the sun on their tops
  if (!o.bare) for (let n = 0; n < 15; n++) { const r = m => hash2(n, m, sd + 80), t = 0.05 + 0.9 * (n + 0.8 * r(1)) / 15, nr = r(2) > 0.4, p = pt(t, (nr ? s : -s) * w * fat(t) * (1.05 + 0.5 * r(3))), z = (2.2 + 5.4 * r(4) ** 1.6) * Math.min(1, fat(t) + 0.2) * (o.chip || 1), l = (r(5) - 0.5) * 0.9 * z, c = AST_ROCK; if (z < 1.6) continue; Duo.poly(q, [[p[0] - z, p[1] + 1], [p[0] - z * 0.8 + l, p[1] - z * 0.95], [p[0] + z * 0.5 + l, p[1] - z * 1.15], [p[0] + z * 1.1, p[1] + 1]], c[0]); Duo.poly(q, [[p[0] - z * 0.8, p[1] + 0.6], [p[0] - z * 0.6 + l, p[1] - z * 0.8], [p[0] + z * 0.45 + l, p[1] - z], [p[0] + z * 0.9, p[1] + 0.6]], c[nr ? 3 : 4]); Duo.poly(q, [[p[0] - z * 0.7 + l, p[1] - z * 0.85], [p[0] + z * 0.45 + l, p[1] - z * 1.1], [p[0] + z * 0.7 + l, p[1] - z * 0.6], [p[0] - z * 0.4 + l, p[1] - z * 0.5]], c[6]); }
}
// an arrow of hers in the ground at slot n: how it shakes (e seconds since it hit), glow 0 .. 1: he's in it
function aspPlanted(q, E, n, e, o = {}) {
  const p = aspOn(E, n), a = (o.a == null ? aspStick(n) : o.a) + 0.16 * Math.sin(e * 58) * Math.exp(-e * 9) + (o.tilt || 0), z = o.s || 1.45, x = p[0] + Math.cos(a) * 5, y = p[1] + Math.sin(a) * 5 - (o.up || 0); if (!(o.up > 2)) { Duo.poly(q, [[p[0] - 7, p[1]], [p[0] - 2, p[1] - 2.6], [p[0] + 5, p[1] - 2], [p[0] + 8, p[1] + 1], [p[0] + 2, p[1] + 3], [p[0] - 5, p[1] + 2.4]], '#2c1226'); }
  q.save(); if (!(o.up > 2)) { q.beginPath(); q.rect(-20, -20, AW + 40, p[1] + 21.5); q.clip(); } aspArrow(q, x, y, a, { s: z, v: o.glow > 0.4 ? 1 : 0, swell: (o.glow || 0) * 0.55 }); q.restore(); if (!(o.up > 2)) { Duo.rect(q, p[0] - 5, p[1] + 1, 11, 2, '#4c1e30'); Duo.rect(q, p[0] - 4, p[1] + 1, 7, 1, '#cc7048'); }
}
// where a shot of hers is on its way down to (x, y): u 0 .. 1. She's a mile off: they come out of the sky
const aspShotAt = (x, y, u) => [x - 0.45 * 440 * (1 - u), y - 0.89 * 440 * (1 - u)];
function aspShot(q, x, y, d, len, R = AST_G5) { const u = clamp(1 + d / len, 0, 1), P = [0, 0.09, 0.19, 0.31, 0.46].map(k => aspShotAt(x, y, u - k)); aspTail(q, P, 4.8, R); aspArrow(q, P[0][0], P[0][1], Math.atan2(0.89, 0.45), { s: 1.45 }); }
// ---------------------------------------------------------------- the floor of the canyon from above: low sun from the left, the wall's own shadow over it
const aspAbove = aspTwo('aspAbove', 656, 384, (D, W, H, j0, j1) => {
  const S = Duo.ramp(AST_SAND), K = Duo.ramp(AST_SUNK), R = Duo.ramp(AST_ROCK); for (let j = j0; j < j1; j++) { const y = j - 8, xl = 60 + 26 * (Duo.nz(2, y * 0.022 + 7) - 0.5) + 9 * (hash2(y >> 4, 1, 78) - 0.5), xr = 598 + 26 * (Duo.nz(5, y * 0.024 + 3) - 0.5) + 9 * (hash2(y >> 4, 2, 78) - 0.5), sh = xl + 52 + 60 * Duo.nz(9, y * 0.03) + 26 * hash2(Math.floor(y / 23), 3, 78);
    for (let i = 0; i < W; i++) { const x = i - 8; let c;
      if (x < xl || x > xr) { const s = x < xl ? xl - x : x - xr, bl = hash2(Math.floor((s + 8 * Duo.nz(y * 0.07, 4)) / 19), Math.floor(y / 21 + hash2(Math.floor(s / 19), 5, 78)), 79); let v = 0.44 + (bl - 0.5) * 0.3 + (Duo.fbm(x * 0.09, y * 0.09) - 0.5) * 0.4; if (s < 2.4) v = x < xl ? 0.99 : 0.9; else if (s < 6) v += 0.16; c = Duo.tone(R, clamp(v, 0.05, 0.99), x, y, 0.45); if (x > xr && s < 11 && s > 2.4) c = Duo.tone(R, clamp(0.86 - s * 0.03 + (Duo.nz(s * 0.4, y * 0.2) - 0.5) * 0.3, 0, 0.99), x, y, 0.4); }
      else { const w = Duo.fbm(x * 0.013 + 4, y * 0.02 + 9), rip = Math.sin((y + 34 * w + 0.12 * x) * 0.42 + 5 * Duo.nz(x * 0.012, y * 0.03)), g = Duo.nz(x * 0.31, y * 0.4), d = Math.hypot((x - AST_EA.x) / (AST_EA.rx + 8), (y - AST_EA.y) / (AST_EA.ry + 6)); let v = 0.62 + (w - 0.5) * 0.5 + rip * 0.055 + (g - 0.5) * 0.1 + (d < 1.02 ? -0.05 : 0); if (d < 1 && Duo.nz(x * 0.17 + 9, y * 0.23) > 0.74) v -= 0.12; if (hash2(x >> 1, y >> 1, 80) > 0.996) v += 0.2; const dark = x < sh; if (x - xl < 13) v -= 0.3; c = Duo.tone(dark ? K : S, clamp(dark ? v * 0.86 : v, 0, 0.98), x, y, 0.55); if (dark && sh - x < 2) c = Duo.tone(S, 0.3, x, y, 0.5); }
      D[j * W + i] = c; } }
});
// the star his cuts have cut the floor into: every piece between two lines is a face of it, with its own light (the pieces: { c, x, y, cx, cy, r, a, ... })
const AST_GW = 344, AST_GH = 184;
function aspGem() {
  if (Duo._st.aspGem) return Duo._st.aspGem; const N = Array.from({ length: 12 }, (_, j) => { const a = (15 + j * 30 + 75) * D2R; return [Math.cos(a), Math.sin(a)]; }), H = Array.from({ length: 12 }, (_, j) => [Math.cos(j * 30 * D2R), Math.sin(j * 30 * D2R)]), W = AST_GW, HH = AST_GH, M = new Int32Array(W * HH), P = new Map();
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5 - W / 2) / (W / 2 - 2), v = (y + 0.5 - HH / 2) / (HH / 2 - 2); let m = 1; for (const h of H) if (u * h[0] + v * h[1] > 0.966) { m = 0; break; } if (m) for (let j = 0; j < 12; j++) if (u * N[j][0] + v * N[j][1] > 0.2588) m |= 2 << j;
      if (m === 1) { const a = ((Math.atan2(v + 0.06, u - 0.07) / TAU + 1.03) % 1 + 1) % 1; m |= (1 + [0.17, 0.29, 0.52, 0.64, 0.86, 1].findIndex(e => a < e)) << 13; }          // (the one in the middle is split from a point off its centre into long slivers, no two alike)
      M[y * W + x] = m; if (m) { let p = P.get(m); if (!p) P.set(m, p = { m, n: 0, sx: 0, sy: 0, x0: 999, y0: 999, x1: 0, y1: 0 }); p.n++; p.sx += x; p.sy += y; p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x); p.y0 = Math.min(p.y0, y); p.y1 = Math.max(p.y1, y); } }
  const L = []; for (const p of P.values()) {
    if (p.n < 5) continue; const cx = p.sx / p.n, cy = p.sy / p.n, dx = cx - W / 2, dy = (cy - HH / 2) * 1.2, r = Math.hypot(dx, dy) / (W / 2), a = Math.atan2(dy, dx), sec = Math.round(a / (15 * D2R)), w = p.x1 - p.x0 + 1, h = p.y1 - p.y0 + 1, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), D = new Uint32Array(im.data.buffer);
    const table = r < 0.12, green = !table && ((sec + 48) % 3 === 0 || hash2(p.m & 1023, p.m >> 10, 5) < 0.2), R = Duo.ramp(green ? AST_G : AST_V), base = table ? 0.66 : clamp(0.5 - 0.4 * (Math.cos(a) * 0.55 + Math.sin(a) * 0.83) * (0.5 + r * 0.7) + (hash2(p.m & 1023, p.m >> 10, 4) - 0.5) * 0.36, 0.1, 0.74);
    for (let y = p.y0; y <= p.y1; y++) for (let x = p.x0; x <= p.x1; x++) { const i = y * W + x; if (M[i] !== p.m) continue; const e = M[i - 1] !== p.m || M[i - W] !== p.m, f = M[i + 1] !== p.m || M[i + W] !== p.m, q = ((x - cx) * 0.6 + (y - cy) * 0.8) / 46, gl = Math.abs((x + y * 1.4) - (W * 0.86)) < 7 || Math.abs((x + y * 1.4) - (W * 0.99)) < 2.5; D[(y - p.y0) * w + x - p.x0] = Duo.tone(R, clamp(base - q * 0.4 + (e ? 0.22 : f ? -0.2 : 0) + (gl ? 0.16 : 0), 0.02, 0.93), x, y, 0.3); if (!M[i - 1] || !M[i + 1] || !M[i - W] || !M[i + W] || !M[i - 2] || !M[i + 2]) D[(y - p.y0) * w + x - p.x0] = Duo.hex('#120a1e'); }
    g.putImageData(im, 0, 0); L.push({ c, x: p.x0 - W / 2, y: p.y0 - HH / 2, cx: cx - W / 2, cy: cy - HH / 2, w, h, r, a, table, s: hash2(p.m & 1023, p.m >> 10, 6), n: p.n });
  }
  return (Duo._st.aspGem = L);
}
// the pieces of it closing over the floor from the ring in to the middle, holding, and going up at us. c: seconds since it began to close, b: since it broke
function aspStar(q, c, b) {
  const L = aspGem(), E = AST_EA; for (const p of L) {
    const on = (1 - Math.min(1, p.r)) * 0.2 + p.s * 0.035, f = c - on; if (f < 0) continue; let x = E.x + p.cx, y = E.y + p.cy, sc = 1, r = 0, up = 0; if (b < 0) { if (f < 0.07) { const e = (1 - f / 0.07) ** 2; up = 16 * e; } }
    else { const w = b - 0.05 * p.r, sp = 80 + 250 * p.s + 90 * p.r; if (w > 0) { const e = 1 - Math.exp(-w * 3.6); x += Math.cos(p.a) * sp * e; y += Math.sin(p.a) * sp * e * 0.62 - (190 + 190 * p.s) * w + 420 * w * w; r = (p.s - 0.5) * 11 * w; sc = 1 + 0.5 * e - clamp((w - 0.22 - p.s * 0.26) / 0.34, 0, 1) * 1.5; if (sc <= 0.05) continue; } }
    q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y - up)); if (r || sc !== 1) { q.rotate(r); q.scale(sc * Math.max(0.24, Math.abs(Math.cos(Math.max(0, b) * 8 * (0.4 + p.s)))), sc); } q.drawImage(p.c, Math.round(p.x - p.cx), Math.round(p.y - p.cy)); q.restore();
  }
}
// ---------------------------------------------------------------- up on the rim. r: pixels of wall still over it (0: they're at the top)
const AST_LEDGE = 278, AST_CAPY = { '-1': AST_LEDGE - 11, 1: 292 };          // (where the tops of the two walls come to rest)
function aspPlace(q, r = 0) { r = Math.round(r); q.drawImage(aspRimSky(), -8, -8 - Math.round(Math.max(0, r) * 0.05)); const f0 = Math.round(268 - r * 0.62); if (f0 > -480) q.drawImage(aspBackWall(1), -8, f0); for (let y = f0 + 480; y < 368; y += 480) if (y > -480) q.drawImage(aspBackWall(0), -8, y); }
function aspWalls(q, r = 0) { r = Math.round(r); for (const side of [-1, 1]) { const y0 = Math.round(AST_CAPY[side] - r), x = side < 0 ? -8 : AW + 8 - AST_WW; if (y0 > -480) q.drawImage(aspWallStill(side, 1), x, y0); for (let y = y0 + 480; y < 368; y += 480) if (y > -480) q.drawImage(aspWallStill(side, 0), x, y); } }

// ---------------------------------------------------------------- the dome: twelve arrows hanging round them, points in, and one of him on each (all of him, inside the black bars)
const AST_RD = { x: 396, y: 206, rx: 146, ry: 60 };
const aspSlot = i => { const th = AST_SLOT[i][0] * D2R; return { x: AST_RD.x + Math.cos(th) * AST_RD.rx, y: AST_RD.y + Math.sin(th) * AST_RD.ry, D: AST_SLOT[i][0] + 180, pose: AST_SLOT[i][1], flip: AST_SLOT[i][2], n: Math.round((AST_SLOT[i][0] - 15) / 30) % 12 }; };
const aspSlotFit = (v, i) => { const s = aspSlot(i), L = v._aspS || (v._aspS = []); return L[i] || (L[i] = Object.assign(aspFit(v, s.pose, s.D, s.flip, s.x, s.y), { pose: s.pose })); };
// arrow i on its way out of the ground to its place in the dome: { x, y (its point), a, e (how long it's hung there) }
const aspRise = (i, T) => { const s = aspSlot(i), p = aspOn(AST_E, s.n), t0 = AST.pull + 0.1 + 0.018 * ((i * 5) % 12), u = clamp((T - t0) / 0.42, 0, 1), e = 1 - (1 - u) ** 2.6, a0 = aspStick(s.n), a1 = s.D * D2R; let da = a1 - a0; da = ((da + Math.PI) % TAU + TAU) % TAU - Math.PI; const ov = Math.sin(u * Math.PI) * 24, bob = 1.6 * Math.sin(T * 3 + i * 1.7) * clamp((T - t0 - 0.42) * 4, 0, 1) ; return { u, t0, x: lerp(p[0], s.x, e) - Math.cos(a1) * ov * 0.2, y: lerp(p[1], s.y, e) - ov + bob, a: a0 + da * smooth(clamp((u - 0.12) / 0.8, 0, 1)), bob, d: T - t0 - 0.42 }; };
const aspOpenAt = i => AST.open + ((i * 7) % 12) * AST.step, aspGoneAt = i => AST.gone + ((i * 5) % 12) * 0.005;
// one of them going through: from his place straight over the middle to the far side (m 0 .. 0.42), and round and up out of the canyon with the rest
function aspDive(i, m) {
  const s = aspSlot(i), D = s.D * D2R, c = Math.cos(D), z = Math.sin(D), d0 = Math.hypot(AST_RD.x - s.x, AST_RD.y - s.y), F = [AST_RD.x + c * d0 * 0.92, AST_RD.y + z * d0 * 0.92]; if (m < 0.42) { const e = m / 0.42; return [lerp(s.x, F[0], e), lerp(s.y, F[1], e)]; }
  const u = (m - 0.42) / 0.58, w = 1 - u, C = [F[0] + c * 90, F[1] + z * 60 - 30], E = [AST_RD.x + Math.cos(i / 12 * TAU) * 58, -130]; return [w * w * F[0] + 2 * w * u * C[0] + u * u * E[0], w * w * F[1] + 2 * w * u * C[1] + u * u * E[1]];
}
function aspDome(q, S, v, T, front) {
  for (let i = 0; i < 12; i++) {
    const s = aspSlot(i), r = aspRise(i, T), p = aspOn(AST_E, s.n); if ((p[1] > AST_E.y - 4) !== front && T < AST.dome) continue; if (T >= AST.dome && (Math.sin(AST_SLOT[i][0] * D2R) > 0.2) !== front) continue;
    if (r.u <= 0) { const w = clamp((T - AST.pull) / 0.1, 0, 1); aspPlanted(q, AST_E, s.n, 9, { tilt: 0.05 * w * Math.sin(T * 70 + i), glow: s.n === 3 ? 1 : 0 }); continue; }          // (the one he's gone into)
    if (T - r.t0 < 0.5) Duo.debris(q, p[0], p[1] + 1, T - r.t0, AST_CHIP, { n: 6, spread: 30, h: 34, size: 3, seed: i + 610, stay: 0.02 });
    const g = T - aspGoneAt(i), f = aspSlotFit(v, i), k = g > 0 ? 1 : (T - aspOpenAt(i)) / 0.26;
    if (g > 0.09) { const m = (g - 0.09) / 0.36, at = w => aspDive(i, Math.max(0, m - w)), P = at(0), b = at(0.025); if (m > 1.25) continue; aspTail(q, [0, 0.05, 0.1, 0.17, 0.25, 0.34].map(at), 7, i % 3 ? AST_V5 : AST_G5); aspArrow(q, P[0], P[1], m < 0.03 ? s.D * D2R : Math.atan2(P[1] - b[1], P[0] - b[0]), { s: 1.6, v: i % 3 ? 1 : 0 }); continue; }
    if (k <= 0) { if (r.u < 1) aspTail(q, [0, 0.03, 0.06, 0.1, 0.14].map(d => { const z = aspRise(i, T - d); return [z.x - Math.cos(z.a) * 20, z.y - Math.sin(z.a) * 20]; }), 4.4 * (1 - r.u), AST_G5); aspArrow(q, r.x, r.y, r.a + 0.12 * Math.sin(Math.max(0, r.d) * 50) * Math.exp(-Math.max(0, r.d) * 9), { s: 1.45 }); continue; }
    const dr = clamp((T - AST.still + 0.1) / (AST.gone - AST.still), 0, 1), pl = 7 * dr * dr + 0.7 * dr * Math.sin(T * 74 + i * 2) + (g > 0 ? 9 * Math.sin(Math.min(1, g / 0.075) * Math.PI / 2) : 0), F = Object.assign({}, f, { x: f.x - Math.cos(s.D * D2R) * pl, y: f.y + r.bob - Math.sin(s.D * D2R) * pl }); aspDoor(q, v, f.pose, F, clamp(k, 0, 1), { s: 1.45, v: g > 0 ? 1 : 0, rim: '#c8a4ff' });
  }
}

// ---------------------------------------------------------------- up out of the canyon: the twelve arrows winding round him, a rope of light behind them
const AST_UX = 322;
const aspUpAt = T => { const d = T - AST.climb, D = AST.top - AST.climb; return d < D ? 1180 * (D - d) : -430 * (1 - Math.exp(-(d - D) * 2.744)); };          // (how far it is yet to the rim)
const aspUpY = T => { const d = T - AST.climb; return 158 + 96 * Math.max(0, 1 - d / 0.34) ** 2 + 24 * smooth(clamp((T - AST.top) / 0.6, 0, 1)); };          // (where his shoulders are)
const aspUpR = T => { const u = clamp((T - AST.climb) / 0.62, 0, 1); return lerp(150, 50, 1 - (1 - u) ** 2) + 16 * smooth(clamp((T - AST.top + 0.05) / 0.4, 0, 1)); };
const aspUpW = T => { const d = T - AST.climb, D = AST.top - AST.climb; return d < D ? 13 * d : 13 * D + 13 * (1 - Math.exp(-(d - D) * 5)) / 5; };
// arrow i of them at T: its point, which way it's going, z: 1 near us .. -1 behind him
function aspUpOne(i, T) { const f = i / 12 * TAU + aspUpW(T), R = aspUpR(T), d = T - AST.top, w = d < 0 ? 13 : 13 * Math.exp(-d * 5), z = Math.sin(f); return { x: AST_UX + Math.cos(f) * R, y: aspUpY(T) - 22 + (i % 3) * 22 + z * R * 0.42, a: Math.atan2(-1180, -z * R * w), z, f }; }
function aspRope(q, T, front) {
  const r0 = aspUpAt(T), N = 20, st = 0.019; for (let i = 0; i < 12; i++) {
    const G = i % 3 === 0, R = G ? AST_G : AST_V, P = Array.from({ length: N + 1 }, (_, j) => { const t = Math.max(AST.climb - 0.25, T - j * st), o = aspUpOne(i, t), m = 32 * 1.75 * (1 + 0.14 * o.z); return [o.x - Math.cos(o.a) * m, o.y - Math.sin(o.a) * m + (aspUpAt(t) - r0), o.z]; });          // (where its feathers have been)
    for (let j = N - 1; j >= 0; j--) { const a = P[j], b = P[j + 1], z = (a[2] + b[2]) / 2; if ((z > 0) !== front || a[1] > 372) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (L < 1) continue; const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, W = (m, p) => 5.4 * Math.min(1, 0.6 + m * 0.13) * (1 - m / N) ** 1.15 * (0.22 + 0.78 * Math.abs(p[2])) * (1 + 0.25 * p[2]), wa = W(j, a), wb = W(j + 1, b), B = (m0, m1, c) => Duo.poly(q, [[a[0] + nx * wa * m0, a[1] + ny * wa * m0], [b[0] + nx * wb * m0, b[1] + ny * wb * m0], [b[0] + nx * wb * m1, b[1] + ny * wb * m1], [a[0] + nx * wa * m1, a[1] + ny * wa * m1]], c); if (wa < 0.6) continue; B(-1, 1, R[front ? 2 : 1]); B(-0.85, 0.3, R[front ? (z > 0.45 && j < 13 ? 4 : 3) : 2]); if (front && z > 0.55 && j < 11) B(-0.6, -0.15, R[5]); }
  }
}
function aspRise12(q, T, front) { const L = []; for (let i = 0; i < 12; i++) { const o = aspUpOne(i, T); if ((o.z > 0) === front) L.push([o.z, i, o]); } L.sort((a, b) => a[0] - b[0]); for (const [z, i, o] of L) aspArrow(q, o.x, o.y, o.a, { s: 1.75 * (1 + 0.14 * z), v: i % 3 ? 1 : 0 }); }
// what they tear off the walls on the way, and what blows out over the edge with them
function aspUpGrit(q, T) {
  const r = aspUpAt(T); for (let i = 0; i < 26; i++) { const P = 0.42 + 0.3 * hash2(i, 1, 111), k = (T - AST.climb) / P + hash2(i, 2, 111), n = Math.floor(k), u = k - n, sd = i % 2 ? 1 : -1, x = AST_UX + sd * lerp(226, 60 + 90 * hash2(n, i, 112), u ** 0.6), y = 330 - 330 * u + 60 * hash2(n, i, 113); if (T > AST.top + 0.05) continue; Duo.chunk(q, x, y, (2 + 5 * hash2(n, i, 114)) * Math.sin(u * Math.PI) ** 0.6, i + Math.round(T * 9), AST_CHIP, i + n * 7); }
  const d = T - AST.top + 0.04; if (d < 0 || d > 1.1) return; const B = [], e = 1 - Math.exp(-d * 5); for (let i = 0; i < 34; i++) { const h = [1, 2, 3].map(n => hash2(i, n, 115)), sd = i % 2 ? 1 : -1, x = AST_UX + sd * (70 + 130 * h[0] + 90 * e * h[1]), y = AST_LEDGE - r * 0.9 - 74 * e * h[2] + 6, w = (12 + 17 * h[1]) * (0.4 + 0.6 * Math.min(1, d * 8)) * (1 - d / 1.3); if (y < 400 && w > 2) B.push([x, y, w, i % 4]); } if (B.length) Duo.billow(q, B, AST_DUST, { light: [0.6, -0.5, 0.4], rough: 0.42, seed: 117, t: T });
}

// his wings: twelve arrows open behind his back, feathers out, silk the colour of his coat between them. (x, y): between his shoulders. open: 0 .. 1,
// flap: -1 .. 1. shut: 0 .. 1, they close like an umbrella: each sweeps down and back till it lies along him behind the line of his blade (its point at P, pointing
// along a, radians), in the place it's going to have in the winding, half of them behind him and half in front
const AST_WL = [1.34, 1.36, 1.22, 1.02, 0.82, 0.62], AST_WS = 88;
const aspWingAt = (x, y, m, j, o) => { const sp = lerp(8, 33 + j * 16.5, o.open), f = (o.flap || 0) * (9 + j * 5), al = (-90 + m * (sp + f)) * D2R + (o.roll || 0), L = AST_WS * AST_WL[j] * lerp(0.75, 1, o.open), r0 = 7 + j; return { hx: x + Math.cos(al) * r0, hy: y + Math.sin(al) * r0, a: al + Math.PI, tx: x + Math.cos(al) * (r0 + L), ty: y + Math.sin(al) * (r0 + L), al, L, r0 }; };
const AST_WK = [2, 3, 1, 4, 0, 5];          // (which strip of the winding each of a wing comes to lie on, counted from the one over his chest round to his back)
function aspFoldAt(x, y, m, j, o) {
  const W = aspWingAt(x, y, m, j, o), u = clamp((o.shut || 0) * 1.35 - 0.07 * (5 - j), 0, 1); W.e = 0; if (u <= 0) return W; const e = u * u * (3 - 2 * u), th = ((m < 0 ? AST_WK[j] : 11 - AST_WK[j]) + 0.5) * 0.5236, n = Math.sin(th), ca = Math.cos(o.a), sa = Math.sin(o.a), on = (b, d) => [o.P[0] - ca * b + sa * d, o.P[1] - sa * b - ca * d], H = on(56, n * 14), E = on(166, n * 8.5);
  const da = ((m * (Math.atan2(E[1] - H[1], E[0] - H[0]) - W.al)) % TAU + TAU) % TAU, al = W.al + m * da * e, hx = lerp(W.hx, H[0], e), hy = lerp(W.hy, H[1], e), L = lerp(W.L, Math.hypot(E[0] - H[0], E[1] - H[1]), e); return { hx, hy, al, a: al + Math.PI, tx: hx + Math.cos(al) * L, ty: hy + Math.sin(al) * L, L, r0: W.r0, e, z: Math.cos(th), g: ((m < 0 ? AST_WK[j] : 11 - AST_WK[j]) & 3) === 0 };
}
function aspWings(q, x, y, o) {
  const at = (m, j) => aspFoldAt(x, y, m, j, o), dk = '#120a1e', shut = o.shut || 0, sk = (o.silk == null ? 1 : o.silk) * (1 - clamp((shut - 0.42) / 0.4, 0, 1));
  if (sk > 0.05 && !o.front) for (const m of [-1, 1]) for (let j = 4; j >= 0; j--) {          // the silk: a pleat between each two, hanging in a scallop. It folds up between them as they close
    const A = at(m, j), B = at(m, j + 1), p = (W, r) => [W.hx + Math.cos(W.al) * (r - W.r0), W.hy + Math.sin(W.al) * (r - W.r0)], mid = (r0, r1, k = 0.5) => { const a = p(A, r0), b = p(B, r1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }, ra = A.r0 + 6 + (A.L * 0.8 - 6) * sk, rb = B.r0 + 6 + (B.L * 0.8 - 6) * sk, i0 = 14, dip = mid(ra * 0.86, rb * 0.86), fold = mid(i0, i0, 0.5), li = m < 0 ? 0 : 1;
    Duo.poly(q, [p(A, i0 - 3), p(A, ra + 2), [dip[0] + Math.cos(A.al) * 2, dip[1] + Math.sin(A.al) * 2], p(B, rb + 2), p(B, i0 - 3)], dk); Duo.poly(q, [p(A, i0), p(A, ra), dip, fold], AST_V[2 + li]); Duo.poly(q, [fold, dip, p(B, rb), p(B, i0)], AST_V[1 + li]); Duo.poly(q, [mid(ra * 0.7, rb * 0.7, 0.04), p(A, ra), dip, mid(ra * 0.72, rb * 0.72, 0.5)], AST_V[3 + li]);
  }
  for (let j = 5; j >= 0; j--) for (const m of [-1, 1]) {
    const W = at(m, j), n = j * 2 + (m > 0 ? 1 : 0); if ((W.e > 0.5 && W.z > 0) !== !!o.front) continue; const s = lerp(AST_WS * AST_WL[j] / 34 * 0.92 * lerp(0.75, 1, o.open), 1.5, W.e); aspArrow(q, W.hx, W.hy, W.a, { s, v: n % 3 === 0 ? 1 : 0, vm: smooth(clamp((W.e - 0.35) / 0.6, 0, 1)), vg: W.g, L: W.L / s });
  }
}

// ---------------------------------------------------------------- the great arrow. He's the spine of its head: his rapier is the point, five blades of steel stand
// back off him on either side, each a little further out than the last, and behind him the twelve shafts are wound into one, with raven feathers to the end of it
// (x, y): the point of his rapier. a: the way it points (radians). o: L (how long), z (how big), loose (0 tight .. 1 open), spin (radians), tw (0 .. 1: how far the
// shafts are wound), vs, vl (how wide its feathers are, and how far up it they come), hd: 0 .. 1 how far the blades have come out, hot: 0 .. 1, back: the far side
// of it, behind him, or the near side, in front of him
const AST_LL = 292, AST_LH = 50;
function aspRad(u, L, o) { const lo = o.loose || 0, w = o.wide == null ? 12 : o.wide; if (u < AST_LH - 2) return 0; const m = clamp((u - AST_LH) / 18, 0, 1), th = clamp((u - 84) / 60, 0, 1); return lerp(8 + 5 * m, 6.6, th * th * (3 - 2 * th)) + lo * w * Math.min(1, (u - AST_LH + 4) / 30) * (u > L - 80 ? 1 - 0.7 * Math.min(1, (u - L + 80) / 60) : 1); }
// blade i of five, [how far back, how far out]: its root by his sword, the bend of its edge, the barb, the notch behind it, and back in beside him
const aspBlade = i => [[8 + 12 * i, 3.6 + 1.5 * i], [38 + 15 * i, 12.5 + 4.4 * i], [72 + 19.5 * i, 23.5 + 7 * i], [61 + 15.5 * i, 13.5 + 3.6 * i], [42 + 13 * i, 7 + 2 * i]];
function aspHead(q, x, y, a, o) {
  const Z = o.z || 1, ca = Math.cos(a), sa = Math.sin(a), up = ca >= 0 ? 1 : -1, hd = o.hd == null ? 1 : o.hd, hot = o.hot || 0, T = o.T || 0, pt = (u, d) => [x - (ca * u + sa * d * up) * Z, y - (sa * u - ca * d * up) * Z], dk = '#120a1e', S = AST_STEEL; if (hd <= 0) return;
  for (let i = 4; i >= 0; i--) for (const m of [1, -1]) {
    const w = clamp(hd * 1.5 - i * 0.12, 0, 1), e = w < 1 ? w * (1 + 0.5 * Math.sin(w * Math.PI)) : 1; if (e < 0.04) continue; const B = aspBlade(i).map(([u, d], k) => [k === 2 ? lerp(u + 16, u, e) : u, m * lerp(5, d, e)]), [A, M, P, C, D] = B, L = m < 0, g = (b, du, dd) => pt(b[0] + du, b[1] + m * dd), h = clamp(hot * (0.55 + 0.75 * Math.max(0, Math.sin(T * 17 - i * 1.1)) ** 2), 0, 1);
    Duo.poly(q, [g(A, -3.4, 0.4), g(M, -1.4, 2), g(P, 4.6, 1.8), g(C, 1.4, -1.8), g(D, 0, -1.8), g(A, 2, -1.4)], dk); Duo.poly(q, [A, M, P, C, D].map(b => pt(b[0], b[1])), L ? S[i % 2 ? 3 : 4] : S[i % 2 ? 1 : 2]);
    Duo.poly(q, [g(D, 2, 0.4), g(M, 5, -3.4), g(P, -9, -5), g(C, -3, 0.8)], L ? AST_V[i % 2 ? 3 : 2] : AST_V[i % 2 ? 2 : 1]); if (i % 2 === 0) Duo.poly(q, [g(M, 6, -4.4), g(P, -14, -6.4), g(P, -19, -7.4), g(M, 9, -6)], AST_G[L ? 4 : 3]);          // (violet let into the steel, and a line of her green)
    Duo.poly(q, [g(A, 0, 0), g(M, 0, 0), g(P, 0, 0), g(P, -8, -3.2), g(M, 3, -3)], h > 0.6 ? '#ffffff' : h > 0.3 ? AST_V[5] : L ? S[6] : S[4]); if (L && h <= 0.3) Duo.poly(q, [g(M, 0, 0), g(P, 0, 0), g(P, -5, -1.6), g(M, 1.6, -1.5)], '#ffffff');
  }
}
function aspLance(q, x, y, a, o = {}) {
  const Z = o.z || 1, L = o.L || AST_LL, ca = Math.cos(a), sa = Math.sin(a), up = ca >= 0 ? 1 : -1, sp = o.spin || 0, lo = o.loose || 0, back = o.back, tw = o.tw == null ? 1 : o.tw, hot = o.hot || 0, W = Duo.ramp(AST_WD), G = Duo.ramp(AST_G), V = Duo.ramp(AST_V), dk = Duo.hex('#120a1e'), vs = o.vs || 1, vl = o.vl || 1, T = o.T || 0, F0 = L - 96 * vl, RM = 26 + (o.wide == null ? 12 : o.wide) * lo, Rt = new Float32Array(Math.ceil(L) + 24); for (let u = 0; u < Rt.length; u++) Rt[u] = aspRad(u, L, o);
  const box = (u0, u1, r, fn) => { if ((u1 - u0) * Z > 60 && Math.abs(ca * sa) > 0.06) { const m = (u0 + u1) / 2; box(u0, m, r, fn); box(m, u1, r, fn); return; } const cs = [[u0, -r], [u1, -r], [u1, r], [u0, r]].map(([u, d]) => [x - (ca * u + sa * d) * Z, y - (sa * u - ca * d) * Z]), x0 = Math.floor(Math.min(...cs.map(c => c[0]))), y0 = Math.floor(Math.min(...cs.map(c => c[1]))), x1 = Math.ceil(Math.max(...cs.map(c => c[0]))), y1 = Math.ceil(Math.max(...cs.map(c => c[1]))); Duo.raster(q, x0, y0, x1 - x0, y1 - y0, (X, Y) => { const rx = (X + 0.5 - x) / Z, ry = (Y + 0.5 - y) / Z, u = -(rx * ca + ry * sa); return u < u0 || u >= u1 ? 0 : fn(u, (-rx * sa + ry * ca) * up, X, Y); }); };
  // the feathers of all twelve, laid together into four great vanes: long quills swept back, dark by the shaft, the light of her green along their ends
  const vane = (u, d, X, Y) => { for (let i = 0; i < 4; i++) { const ph = sp + i * Math.PI / 2 + u * 0.006, z = Math.sin(ph); if ((z > 0) === !!back) continue; const e = Math.cos(ph), h = d / (Math.abs(e) < 0.05 ? 0.05 * (e < 0 ? -1 : 1) : e); if (h < 0 || h > 46 * vs) continue;
    const s = (u - F0 - h * 1.25) / (10.5 * vl), k = Math.floor(s), fr = s - k; if (k < 0 || k > 6) continue; const H = (15 + 29 * (1 - (1 - (k + 1) / 7) ** 1.7)) * vs, tp = H * (1 - 1.1 * (fr - 0.42) * (fr - 0.42)); if (h > tp) continue; const far = h / H; if (h > tp - 1.7 / Math.max(0.3, Math.abs(e)) || (far > 0.55 && (fr < 0.13 || fr > 0.93))) return dk; if (fr < 0.09) return dk;
    const q0 = Math.abs(fr - 0.42), R = far > 0.66 ? G : V; let t = (far > 0.66 ? 0.56 : 0.22 + 0.36 * far) - 0.17 * e + 0.12 * z + (q0 < 0.08 ? 0.24 : fr > 0.5 ? -0.1 : 0.03) + hot * 0.16; return Duo.tone(R, clamp(t, 0.08, 0.84), X, Y, 0.2); } return 0; };
  // the shafts, wound: dark violet, with a thread of green going round and round it, and a gold ring at each end
  const shaft = (u, d, X, Y) => {
    const R = Rt[u | 0], ad = d < 0 ? -d : d; if (ad > R || u < AST_LH - 1 || u > L - 17 + 9 * ad / R) return 0; const th = Duo.asin(clamp(d / R, -0.999, 0.999)), ph = (back ? Math.PI - th : th) + (u - AST_LH) * 0.03 * tw + sp, c = ph / 0.5236, id = Math.floor(c), fr = c - id, fd = Math.abs(fr - 0.5), k = ((id % 12) + 12) % 12;
    const m = clamp((u - AST_LH + 1) / 26, 0, 1), w = Math.min(0.08 + m * 0.5, lerp(0.3, 0.5 - 0.2 * lo, smooth(clamp((u - 74) / 34, 0, 1)))); if (fd > w) return back && lo < 0.05 && m > 0.6 ? dk : 0; if (ad > R - 1 && !back && w > 0.4) return dk; const tie = tw > 0.93 && ((u > 116 && u < 122) || (u > F0 - 10 && u < F0 - 2)), g = k % 4 === 0; if (fd > w - 0.09) return tie ? W[1] : dk;          // (tie: the gold rings. They shut on it with a click when it's tight)
    let t = (g ? 0.62 : 0.42) - 0.36 * (d / R) + (0.5 - fr) * 0.34 - (back ? 0.3 : 0); if (hot) t += hot * Math.max(0, Math.sin(u * 0.045 + T * 24)) ** 6 * 0.6; return Duo.tone(tie ? W : g ? G : V, clamp(tie ? t + 0.24 : t, 0.05, tie ? 0.95 : 0.86), X, Y, 0.25);
  };
  if (back) { box(F0 - 2, L + 26, 47 * vs + 2, vane); box(AST_LH - 2, L - 8, RM, shaft); aspHead(q, x, y, a, o); } else { box(AST_LH - 2, L - 8, RM, shaft); box(F0 - 2, L + 26, 47 * vs + 2, vane); }
}
// the arrow with him at the head of it. pose: how he lies in it
function aspLanceHim(q, S, v, T, x, y, a, o = {}) {
  const Z = o.z || 1, pose = o.pose || 'aspDart', flip = Math.cos(a) < 0 ? !o.fl : !!o.fl, f = aspFit(v, pose, a / D2R, flip, 0, 0); aspLance(q, x, y, a, Object.assign({}, o, { T, back: true })); aspHimAt(q, S, v, T, x + f.x * Z, y + f.y * Z, { pose, roll: f.roll * D2R, flip, sc: Z === 1 ? undefined : Z, dir: o.dir == null ? 92 : o.dir, amp: o.amp == null ? 10 : o.amp, len: o.len || 1.3, name: 'lance', rim: o.rim }); aspLance(q, x, y, a, Object.assign({}, o, { T }));
}
// ---------------------------------------------------------------- how far off she is: from beside her at the head of the canyon, and them a mile down it, no bigger than ants
const AST_FAR = [450, 134];
// one of her arrows on its way there. u: 0 .. 1; it's no bigger than they are by the time it lands
function aspAway(q, x, y, d, len) {
  const at = m => { const u = clamp(1 + m / len, 0, 1), z = 1 / (1 + 9 * u), e = (1 - z) / 0.9; return [lerp(172, x, e), lerp(240, y, e) - 34 * Math.sin(e * Math.PI), 1.8 * z]; }, p = at(d), b = at(d - 0.012); aspTail(q, [0, 0.01, 0.02, 0.032, 0.046, 0.062, 0.08, 0.1, 0.12].map(k => at(d - k)), Math.max(1.2, 4.6 * p[2]), AST_G5); if (p[2] > 0.3) aspArrow(q, p[0], p[1], Math.atan2(p[1] - b[1], p[0] - b[0] || 1), { s: p[2] }); else Duo.rect(q, p[0] - 1, p[1] - 1, 3, 2, '#f8ffe6');
}
// what there is to see of it from here: the ring standing in the sand, dark backs, dust, and his cuts going off among them like sparks
function aspAnts(q, T, J) {
  const [X, Y] = AST_FAR; Duo.poly(q, [[X - 22, Y + 1], [X - 10, Y - 4], [X + 12, Y - 4], [X + 21, Y], [X + 8, Y + 5], [X - 12, Y + 5]], '#6e4060'); for (const [a, b, k] of J.lines) if (k > 0) { const p = [X + a[0] * 17, Y + a[1] * 4], r = [X + b[0] * 17, Y + b[1] * 4]; Duo.poly(q, [[p[0], p[1] - 0.7], [lerp(p[0], r[0], k), lerp(p[1], r[1], k) - 0.7], [lerp(p[0], r[0], k), lerp(p[1], r[1], k) + 0.7], [p[0], p[1] + 0.7]], '#a878ff'); }
  for (const u of J.up) { Duo.rect(q, X + u[0] * 17, Y + u[1] * 4 - 4, 1, 4, '#84e05a'); } for (const f of J.foes) { const x = Math.round(X + f[0] * 17 + Math.sin(T * 9 + f[0] * 9)), y = Math.round(Y + f[1] * 4); Duo.rect(q, x - 3, y - 4, 6, 4, '#160a1c'); Duo.rect(q, x - 2, y - 5, 4, 1, '#f2a662'); }
  const n = Math.floor(T * 11), u = T * 11 - n, a = (hash2(n, 1, 121) - 0.5) * 1.3, x = X + 22 * (hash2(n, 2, 121) - 0.5), y = Y - 3 + 3 * (hash2(n, 3, 121) - 0.5), L = 15 * (1 - u * 0.4), w = 2.4 * (1 - u), c = Math.cos(a), s = Math.sin(a); if (hash2(n, 4, 121) < 0.8) for (const [k, col] of [[1, '#7a48e4'], [0.55, '#ffffff']]) Duo.poly(q, [[x - c * L * k, y - s * L * k], [x - s * w * k, y + c * w * k], [x + c * L * k, y + s * L * k], [x + s * w * k, y - c * w * k]], col);
  for (let i = 0; i < 9; i++) { const P = 0.5, k = T / P + hash2(i, 1, 122), m = Math.floor(k), v = k - m, r = 1 + 2.4 * Math.sin(v * Math.PI); Duo.rect(q, X + 34 * (hash2(m, i, 123) - 0.5) - r, Y + 3 - 7 * v - r, r * 2, r * 1.6, i % 2 ? '#dc9460' : '#a85a4c'); }
}
// ---------------------------------------------------------------- going with the arrow, side on: the canyon streaming by behind it
const AST_RW = 1040;          // (each piece of the canyon is one long picture that joins up with itself)
const aspRunSky = () => Duo.still('aspRunSky', 656, 384, (put, D, W, H) => { const K = Duo.ramp(AST_SKY); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = Duo.fbm(x * 0.01 + 7, y * 0.07 + 3), d = Math.hypot((x - 470) * 0.6, y - 150); D[y * W + x] = d < 17 ? K[11] : d < 21 ? K[10] : Duo.tone(K, clamp(0.28 + y / 330 + 0.3 * Math.max(0, 1 - d / 150) - (n > 0.58 ? 0.13 : 0), 0, 0.97), x, y, n > 0.58 ? 0.3 : 0.7); } });
const aspRunFar = () => Duo.still('aspRunFar', AST_RW, 384, (put, D, W, H) => { const R = Duo.ramp(AST_HAZE.concat(['#c08e90', '#e8b48c'])), f = 64 / W; for (let x = 0; x < W; x++) { const top = 118 + Math.floor(34 * (Duo.nz(x * f, 5) - 0.5) + 16 * (hash2(Math.floor(x / 52), 1, 85) - 0.5)); for (let y = top; y < H; y++) { const b = Math.floor((y + 5 * Duo.nz(x * f * 2, 9)) / 13), c = Math.floor(x / 52), v = 0.5 + (hash2(b, 2, 85) - 0.5) * 0.2 + (hash2(c, b >> 1, 86) - 0.5) * 0.16 + (Duo.nz(x * f * 3, y * 0.13) - 0.5) * 0.25 - (y - top) * 0.0014; D[y * W + x] = Duo.tone(R, y < top + 2 ? 0.99 : clamp(v, 0.02, 0.86), x, y, 0.5); } } });
// the wall his point drags along. It stands open in places, down to the sky
const aspRunTop = x => { const f = 64 / AST_RW, c = Math.floor(x / 65), g = (x > 330 && x < 452) || (x > 806 && x < 878); return (g ? 268 : 132) + Math.floor(26 * (Duo.nz(x * f * 1.4, 21) - 0.5) + 18 * (hash2(c, 3, 85) - 0.5)); };
const aspRunWall = () => Duo.still('aspRunWall', AST_RW, 384, (put, D, W, H) => {
  const R = Duo.ramp(AST_ROCK), f = 64 / W; for (let x = 0; x < W; x++) { const top = aspRunTop(x), tl = aspRunTop((x + W - 2) % W), tr = aspRunTop((x + 2) % W); for (let y = top; y < H; y++) {
    const wob = 7 * (Duo.nz(x * f * 2, 13) - 0.5), b = Math.floor((y + wob + 6 * hash2(Math.floor((y + wob) / 38), 4, 87)) / 19), fb = (y + wob + 6 * hash2(Math.floor((y + wob) / 38), 4, 87)) / 19 - b, w = 65, cx = x + 40 * hash2(b, 5, 87), c = Math.floor(cx / w) % 16, fc = cx / w - Math.floor(cx / w); let v = 0.46 + (hash2(b, 6, 87) - 0.5) * 0.24 + (hash2(c, b, 88) - 0.5) * 0.17 + (Duo.nz(x * f * 4, y * 0.2) - 0.5) * 0.34; if (fb < 0.12) v += 0.2; else if (fb > 0.86) v -= 0.26; if (fc < 0.035) v -= 0.3; else if (fc < 0.075) v += 0.16; v -= Math.max(0, y - 214) * 0.0042; if (y < top + 2) v = 0.99; else if (y < top + 6) v += 0.2; if (tl > y + 8) v += 0.34; if (tr > y + 8) v += 0.24; D[y * W + x] = Duo.tone(R, clamp(v, 0.02, 0.98), x, y, 0.4); } } });
// the same rock gone to lines: what there is to see of it at full speed
const aspRunLines = () => Duo.still('aspRunLines', AST_RW, 384, (put, D, W, H) => { const R = Duo.ramp(AST_ROCK), S = Duo.ramp(AST_SAND), f = 64 / W, K = Duo.ramp(['#6c4682', '#9c5e84', '#ca7c74', '#eaaa68', '#f6c878']); for (let y = 0; y < H; y++) { const d = Math.abs(y - 190) / 190, base = hash2(y >> 1, 1, 89) * 0.5 + hash2(y >> 3, 2, 89) * 0.5, z = 0.5 + 2.2 * hash2(y >> 1, 3, 89) | 0 || 1; for (let x = 0; x < W; x++) { const n = Duo.nz(x * f * z + 13 * (y >> 1), y * 0.35); let v = 0.2 + 0.5 * base * (1 - d * 0.5) + (n - 0.5) * 0.75; D[y * W + x] = y > 296 ? Duo.tone(S, clamp(0.2 + v * 0.7, 0, 0.9), x, y, 0.4) : y < 74 && base > 0.42 && n > 0.4 ? Duo.tone(K, clamp(v, 0, 0.9), x, y, 0.4) : Duo.tone(R, clamp(v * (1.06 - d * 0.35), 0.02, 0.93), x, y, 0.35); } } });
const aspTile = (q, c, m, y = 0, sy = 0, h = 384) => { m = ((Math.round(m) % AST_RW) + AST_RW) % AST_RW; for (let x = -m - 8; x < 648; x += AST_RW) q.drawImage(c, 0, sy, AST_RW, h, x, y - 8 + sy, AST_RW, h); };
// (how far the wall has gone by at T)
const AST_RV = 1150, aspGoneBy = T => { const d = T - AST.ride; return 60 + AST_RV * d - 300 * Math.exp(-d * 3) + 300; };
// the arrow: where the middle of its shaft is, which way it leans, how it bends under him
function aspRideAt(T) {
  const d = T - AST.ride, f = T - AST.foot, k = T - AST.kick, bank = f > 0 ? Math.sin(f * 5.2) * Math.min(1, f * 3) : 0, sway = Math.sin(d * 3.1);
  let bend = f > 0 ? 11 * Math.exp(-f * 5) * Math.cos(f * 24) + 5 : T > AST.grab ? -1 + 3.5 * Math.min(1, (T - AST.grab) * 9) + 2 * Math.sin((T - AST.grab) * 24) * Math.exp(-(T - AST.grab) * 6) : 0; if (T > AST.kick - 0.16) bend = k < 0 ? lerp(bend, 15, smooth((k + 0.16) / 0.16)) : -9 * Math.exp(-k * 8) * Math.cos(k * 40);
  const drop = k > 0 ? 520 * k * k : 0; return { x: 330 - 8 * sway + 10 * bank + (k > 0 ? 900 * k * k : 0), y: 214 + 5 * sway + 9 * bank + (f > 0 ? 9 * Math.exp(-f * 6) * Math.sin(f * 19) : 0) + drop, a: (-2 + 4.5 * bank + (f > 0 ? 3 * Math.exp(-f * 5) * Math.sin(f * 22) : 0) + (k > 0 ? 60 * k : 0)) * D2R, bend, bank };
}
const AST_RL = 296;
// where along it (s, from its nock) and off it (d, up is less) a point is on the stage
const aspRideBend = (g, s) => g.bend * Math.sin(clamp((s - 20) / (AST_RL - 60), 0, 1) * Math.PI) ** 1.2;
const aspRidePt = (g, s, d) => { const m = s - AST_RL / 2, y = d + aspRideBend(g, s), c = Math.cos(g.a), n = Math.sin(g.a); return [g.x + c * m - n * y, g.y + n * m + c * y]; };
function aspBigArrow(q, T, g) {
  const L = AST_RL, ca = Math.cos(g.a), sa = Math.sin(g.a), W = Duo.ramp(AST_WD), G = Duo.ramp(AST_G), V = Duo.ramp(AST_V), S = Duo.ramp(AST_STEEL), dk = Duo.hex('#120a1e'), Bd = new Float32Array(L + 8); for (let s = 0; s < L + 8; s++) Bd[s] = aspRideBend(g, s);
  const P = [[-6, -34], [L + 4, -34], [L + 4, 40], [-6, 40]].map(([s, d]) => aspRidePt(Object.assign({}, g, { bend: 0 }), s, d)), x0 = Math.floor(Math.min(...P.map(p => p[0]))), y0 = Math.floor(Math.min(...P.map(p => p[1]))), x1 = Math.ceil(Math.max(...P.map(p => p[0]))), y1 = Math.ceil(Math.max(...P.map(p => p[1]))), HD = 60, fl = Math.floor(T * 30);
  Duo.raster(q, x0, y0, x1 - x0, y1 - y0, (X, Y) => {
    const rx = X + 0.5 - g.x, ry = Y + 0.5 - g.y, s = rx * ca + ry * sa + L / 2; if (s < -4 || s > L) return 0; const d = -rx * sa + ry * ca - Bd[s < 0 ? 0 : s | 0], ad = d < 0 ? -d : d;
    // the head: one broad leaf of steel, ground bright along its edges, with a rib down the middle
    if (s > L - HD) { const u = (L - s) / HD, h = u < 0.66 ? 19 * Math.sin(u / 0.66 * 1.5708) ** 0.86 : 19 - (u - 0.66) / 0.34 * -5, inn = u < 0.7 ? -1 : (u - 0.7) / 0.3 * 19 + 5; if (ad <= h && ad >= inn) { if (ad > h - 1.3 || u > 0.985 || (u > 0.74 && ad < inn + 1.3)) return dk; const e = h - ad, upp = d < 0; let t = upp ? 0.68 - ad * 0.008 : 0.34 - ad * 0.006; if (e < 4.4) t = upp ? 0.94 : 0.6; else if (e < 5.6) t -= 0.2; if (ad < 2.4) t = upp ? 0.96 : 0.22; else if (ad < 3.6) t -= 0.14; const et = Math.abs(ad - 8 - 2 * Math.sin(u * 9)); if (et < 0.9 && u > 0.24 && u < 0.62) return V[upp ? 4 : 2]; return Duo.tone(S, clamp(t + (Duo.nz(s * 0.1, d * 0.3) - 0.5) * 0.12, 0.03, 0.98), X, Y, 0.25); } if (u < 0.7) return 0; }
    // three vanes of feather, two of them seen edge on, shaking in the wind
    if (s > 6 && s < 92) { const u = (s - 6) / 86, sh = 1.6 * Math.sin(s * 0.3 - T * 70) * (1 - u), prof = (u < 0.16 ? 12 + 11 * u / 0.16 : 23 * (1 - (u - 0.16) / 0.84) ** 0.7), rag = hash2(Math.floor((s + ad * 0.9) / 6), (d < 0 ? 1 : 2) + (fl & 1) * 0, 5) < 0.34 ? 4 : 0, f = prof + sh - rag; if (ad > 5.4 && ad < f + 5) { if (ad > f + 3.6) return dk; const b = ((s + ad * 1.05) / 6 % 1 + 1) % 1, upp = d < 0; let t = (upp ? 0.74 : 0.42) - ad * 0.006 + (b < 0.22 ? -0.2 : b > 0.8 ? 0.1 : 0) + (ad < 8 ? -0.12 : 0); return Duo.tone(ad > f - 4 || (u > 0.3 && u < 0.38) || (u > 0.46 && u < 0.5) ? V : G, clamp(t, 0.05, 0.9), X, Y, 0.25); } if (ad < 5.4 && u > 0.03 && u < 0.94 && d > -3.4 + u * 1.5 && d < 3.8 - u * 2.2) { const b = (s / 5 % 1 + 1) % 1; return d < -2.6 + u * 1.5 ? G[5] : Duo.tone(G, clamp(0.6 - d * 0.07 - (b < 0.25 ? 0.2 : 0), 0.1, 0.85), X, Y, 0.25); } }
    // the shaft: a peeled pole, lit from over it, bound in thread at both ends
    if (s > L - 42) return 0; const tie = (s > 92 && s < 106) || (s > L - 58 && s < L - 40), r = (tie ? 6.6 : 5.4) + (s < 7 ? 1.4 : 0); if (ad > r) return 0; if (s < 5 && ad < 2.4) return 0; if (ad > r - 1.2) return dk; const nd = d / r; if (tie) { const f = ((s * 0.42 + d * 0.16) % 1 + 1) % 1; return Duo.tone(V, clamp(0.72 - 0.42 * (nd * 0.5 + 0.5) * 1.3 - (f < 0.3 ? 0.24 : 0), 0.05, 0.9), X, Y, 0.25); } if ((s > 112 && s < 115) || (s > 119 && s < 121)) return G[nd < 0 ? 5 : 3];
    let t = nd < -0.5 ? 0.93 : nd < -0.05 ? 0.72 : nd < 0.45 ? 0.5 : 0.27; t += (Duo.nz(s * 0.07 + 3, d * 0.9 + 9) - 0.5) * 0.3; if (hash2(Math.floor(s / 27), 4, 91) > 0.62 && Math.abs((s % 27) - 13) < 3 && Math.abs(d - 1) < 1.6) t -= 0.3; return Duo.tone(W, clamp(t, 0.06, 0.98), X, Y, 0.3);
  });
}
// one of the two walls close by, going past the camera. m: where its left edge is
function aspPillar(q, x, w, seed) { const P = Array.from({ length: 13 }, (_, i) => [x + 16 * (hash2(i, seed, 3) - 0.5) + (i % 2 ? 9 : 0), -10 + i * 32]), Z = P.map((p, i) => [p[0] + w + 20 * (hash2(i, seed, 4) - 0.5), p[1]]).reverse(); Duo.poly(q, [...P, ...Z], '#160a1c'); for (let i = 0; i < 12; i++) { const a = P[i], b = P[i + 1]; Duo.poly(q, [a, b, [b[0] + 7 + 8 * hash2(i, seed, 5), b[1]], [a[0] + 9 + 6 * hash2(i, seed, 6), a[1]]], i % 2 ? '#a04a3e' : '#74303a'); const y = a[1] + 10; Duo.poly(q, [[a[0] + 14, y], [a[0] + w * 0.8, y + 3], [a[0] + w * 0.8, y + 6], [a[0] + 14, y + 4]], '#2c1226'); } }
function aspRideBack(q, T) {
  const g = aspGoneBy(T); q.drawImage(aspRunSky(), -8, -8); aspTile(q, aspRunFar(), g * 0.36); aspTile(q, aspRunWall(), g);
}
// where the rapier's point is on the wall, as it's been: a groove cut in the rock, violet, sparks off the point
function aspGroove(q, S, T) {
  const t0 = AST.foot + 0.1, t1 = AST.kick - 0.06; if (T < t0) return; const at = t => { const b = Duo.blade(S, 'actor', clamp(t, t0, t1)); return b ? b[1] : [300, 180]; }, N = 26, L = [], now = Math.min(T, t1); for (let i = 0; i <= N; i++) { const t = now - 0.46 * (i / N) ** 1.3; if (t < t0) break; const p = at(t); L.push([p[0] - (aspGoneBy(T) - aspGoneBy(t)), p[1], i / N]); } if (L.length < 2) return; if (T > t1 + 0.4) return;
  const rib = (w, o, c, m = 1) => { const A = [], Z = []; for (let i = 0; i < L.length * m; i++) { const p = L[i], k = w * (i === 0 ? 0.3 : 1) * (1 - 0.35 * p[2]); A.push([p[0], p[1] - k + o]); Z.unshift([p[0], p[1] + k * 0.8 + o]); } if (A.length > 1) Duo.poly(q, [...A, ...Z], c); }; rib(4.6, 0.6, '#160a1c'); rib(3.2, 0.4, AST_V[2]); rib(2.2, 0, AST_V[3]); rib(1.1, -1.1, AST_V[4]); rib(1.2, 0, AST_V[6], 0.3);
  if (T < t1) { const p = L[0]; for (let i = 0; i < 16; i++) { const u = (T * (3 + 2 * hash2(i, 1, 14)) + hash2(i, 2, 14)) % 1, r = 6 + 110 * u, an = Math.PI + (hash2(i, 3, 14) - 0.62) * 1.5, x = p[0] + Math.cos(an) * r, y = p[1] + Math.sin(an) * r + 46 * u * u, s = 3.4 * (1 - u); Duo.poly(q, [[x - s * 2.4, y - s * 0.3], [x, y - s * 0.7], [x + s, y], [x, y + s * 0.7]], i % 3 ? '#ffdc90' : AST_V[5]); } Duo.poly(q, [[p[0] - 13, p[1]], [p[0] - 2, p[1] - 4], [p[0] + 5, p[1]], [p[0] - 2, p[1] + 4]], '#ffffff'); }
}
// long solid strips of air, over and under it
function aspGusts(q, T, n, R, v = 1, sd = 1) { for (let i = 0; i < n; i++) { const P = 0.24 + 0.2 * hash2(i, 1, sd), k = T / P + hash2(i, 2, sd), c = Math.floor(k), u = (k - c), y = 60 + 250 * hash2(c, i, sd + 3), L = (70 + 150 * hash2(c, i, sd + 4)) * v, x = 720 - (900 + L) * u, w = 0.9 + 2.2 * hash2(c, i, sd + 5); if (Math.abs(y - 200) < 26) continue; Duo.poly(q, [[x, y], [x + L * 0.25, y - w], [x + L, y - w * 0.2], [x + L * 0.3, y + w]], R[i % R.length]); } }
// ---------------------------------------------------------------- the canyon from its head, with the mountain at the other end and the sun behind it
const AST_VP = [516, 104], AST_GN = [150, 236];          // (where it all runs to; where the string is when it's full)
const aspGorge = aspTwo('aspGorge', 656, 384, (D, W, H, j0, j1) => {
  const S = Duo.ramp(AST_SAND), R = Duo.ramp(AST_ROCK), FR = Duo.ramp(AST_FARR), M = Duo.ramp(AST_HAZE), K = Duo.ramp(AST_SUNK), [vx, vy] = AST_VP, hz = 106;
  for (let j = j0; j < j1; j++) for (let i = 0; i < W; i++) {
    const x = i - 8, y = j - 8; let c; const f = y < hz + 1 ? aspFace(x, y, vx, hz + 1, 104, 86, 1) : -1;
    if (f >= 0) c = aspOff(x, y - 1.8, vx, hz + 1, 104, 86) ? Duo.hex('#ffe0a0') : Duo.tone(M, clamp(f * 0.86, 0, 0.99), x, y, 0.5); else if (y < hz) c = aspSkyAt(x, y, vx, vy - 26, hz, 0.42);
    else {
      const dx = vx - x, dy = y - vy, q0 = dx <= 0 ? 99 : dy / dx, e1 = 0.055 + 0.012 * (Duo.nz(Math.log(Math.abs(dx) + 4) * 9, 3) - 0.5) + (hash2(Math.floor(Math.log(Math.abs(dx) + 6) * 11), 2, 101) < 0.4 ? 0.006 : 0), e2 = 0.36, e3 = 0.6 + 0.02 * (Duo.nz(Math.log(Math.abs(dx) + 4) * 8, 23) - 0.5), z = 90 / (dy + 4), lg = Math.log(Math.abs(dx) + 5);          // (q0: how far down the fan of lines that run to the mountain)
      const near = q0 - e3 > 0.34 + 0.5 * Duo.nz(lg * 5 + 7, dy * 0.045); if (q0 < e1 || dx <= 0 || near) { const n = Duo.nz((x - vx) * 0.013 * z + 20, z * 3 + 4) * 0.6 + Duo.nz(x * 0.05 * z + 9, z * 9) * 0.4; c = Duo.tone(S, clamp(0.84 - (y - hz) * 0.004 + (n - 0.5) * 0.45, 0, 0.98), x, y, 0.6); if (dx <= 0 && q0 === 99 && dy > 0 || near) c = Duo.tone(S, clamp(0.8 - dy * 0.0036 + (n - 0.5) * 0.4, 0, 0.98), x, y, 0.6); }
      else if (q0 < e2) { const h = (q0 - e1) / (e2 - e1), b = Math.floor(h * 7 + 0.7 * Duo.nz(lg * 6, 40)), fb = h * 7 + 0.7 * Duo.nz(lg * 6, 40) - b, cl = Math.floor(lg * 7 + hash2(b, 3, 102)), fc = lg * 7 + hash2(b, 3, 102) - cl; let v = 0.66 - 0.5 * h + (hash2(b, 4, 102) - 0.5) * 0.18 + (hash2(cl, b, 103) - 0.5) * 0.2 + (Duo.nz(lg * 40, y * 0.17) - 0.5) * 0.26 + (fb < 0.13 ? 0.18 : fb > 0.88 ? -0.18 : 0) + (fc < 0.06 ? -0.2 : 0); if (h < 0.035) v = 0.99; const far = clamp(1 - dx / 260, 0, 1); c = Duo.tone(R, clamp(lerp(v, 0.62 - 0.2 * h, far * 0.6), 0.02, 0.98), x, y, 0.45); }
      else if (q0 < e3) { const h = (q0 - e2) / (e3 - e2), n = Duo.nz(lg * 11, h * 7) * 0.6 + Duo.nz(lg * 30, h * 16) * 0.4, riv = Math.abs(h - 0.4 - 0.16 * Math.sin(lg * 4)) < 0.1; c = Duo.tone(K, clamp(0.34 + (n - 0.5) * 0.5 + (1 - clamp(dx / 420, 0, 1)) * 0.36 - (h > 0.8 ? 0.2 : 0), 0, 0.92), x, y, 0.5); if (riv && n > 0.34) c = Duo.tone(Duo.ramp(['#6c4682', '#9c5e84', '#ca7c74', '#f2b468', '#ffe8a8']), clamp(0.3 + (1 - dx / 560) * 0.7 + (n - 0.5) * 0.5, 0, 0.98), x, y, 0.4); }
      else { const h = q0 - e3, n = Duo.fbm(lg * 9 + 3, q0 * 26), bl = hash2(Math.floor(lg * 9), Math.floor(q0 * 9), 104); let v = 0.7 - h * 0.34 + (n - 0.5) * 0.5 + (bl - 0.5) * 0.12; if (h < 0.012 + 0.008 * dy / 200) v = 0.99; else if (h < 0.03) v += 0.14; c = Duo.tone(R, clamp(v, 0.04, 0.97), x, y, 0.5); }
      // the ledge she's on, at the head of it
      const lx = 214 - 0.42 * (y - 268) + 7 * (Duo.nz(y * 0.12, 6) - 0.5); if (y > 266 + 2 * Duo.nz(x * 0.1, 5) && x < lx) { const n = Duo.nz(x * 0.09, y * 0.3); c = y < 269 ? R[6] : Duo.tone(R, clamp(0.72 - (y - 268) * 0.005 + (n - 0.5) * 0.36 - (x > lx - 5 ? 0.3 : 0), 0.05, 0.97), x, y, 0.5); }
    }
    D[j * W + i] = c;
  }
});
// the great bow, laid over the canyon from one rim to the other, and the string of it. N: where the string is held, p: 0 (nearly straight) .. 1 (full), k: how it shakes, sag: how slack the string hangs
function aspBowOver(q, T, N, p, k, front, sag = 0) {
  const G = [374 + 30 * p + k, 148], F = [322 - 32 * p + k * 0.6, 116 + 1 * p], E = [362 - 48 * p + k * 1.6, 330 + 2 * p], dk = '#120a1e';
  const bz = (A, B, C, D0, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * A[0] + 3 * u * u * t * B[0] + 3 * u * t * t * C[0] + t * t * t * D0[0], u * u * u * A[1] + 3 * u * u * t * B[1] + 3 * u * t * t * C[1] + t * t * t * D0[1]]; });
  const far = bz(G, [G[0] - 14 + 12 * p, 134 - 4 * p], [F[0] + 24 + 22 * p, 113 - 5 * p], F, 14), near = bz(G, [G[0] + 7 + 18 * p, 198], [E[0] + 20 + 86 * p, 282 + 6 * p], E, 26), limb = (L, w0, w1) => { const n = L.length - 1, W = i => lerp(w0, w1, (i / n) ** 0.8) * (i / n > 0.86 ? 1 - (i / n - 0.86) * 2.6 : 1), e = (i, o) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [L[i][0] - (b[1] - a[1]) / l * o, L[i][1] + (b[0] - a[0]) / l * o]; }, band = (a, b, c, m) => { const A = [], B = []; for (let i = 0; i <= n; i++) { A.push(e(i, a * W(i) + m[0])); B.unshift(e(i, b * W(i) + m[1])); } Duo.poly(q, [...A, ...B], c); };
    const s = L === near ? 1 : -1; band(-1, 1, dk, [-1.6, 1.6]); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, tie = t < 0.05 || Math.abs(t - 0.42) < 0.03 || Math.abs(t - 0.5) < 0.022 || t > 0.84 && t < 0.88, horn = t > 0.88, R = horn ? AST_STEEL.slice(2) : tie ? AST_V.slice(0) : ['#241008', '#4a2414', '#7c4420', '#b87434', '#e8b45c'], Q = (a, b, c) => Duo.poly(q, [e(i, a * W(i)), e(i + 1, a * W(i + 1)), e(i + 1, b * W(i + 1)), e(i, b * W(i))], c); Q(-1, 1, R[2]); Q(-s, -s * 0.35, R[4]); Q(-s * 0.35, s * 0.1, R[3]); Q(s * 0.5, s, R[1]); if (!tie && !horn) { Q(s * 0.1, s * 0.17, R[1]); if (i % 3) Q(-s * 0.72, -s * 0.62, R[3]); if (L === near) Q(s * 0.86, s, R[3]); } } };
  const str = (A, w0, w1, a) => { const L = Math.hypot(N[0] - A[0], N[1] - A[1]) || 1, nx = -(N[1] - A[1]) / L, ny = (N[0] - A[0]) / L, hum = T > AST.haul && T < AST.go ? 0.5 * Math.sin(T * 90) : 0, m = [(A[0] + N[0]) / 2 + nx * hum, (A[1] + N[1]) / 2 + ny * hum]; if (sag > 0.02) { const P = Array.from({ length: 9 }, (_, i) => { const t = i / 8, b = 4 * t * (1 - t); return [lerp(A[0], N[0], t) + b * sag * 2.4 * Math.sin(T * 4 + t * 5), lerp(A[1], N[1], t) + b * sag * 15]; }); for (const [z, c] of [[1.4, dk], [0, a]]) { const U = [], V = []; P.forEach((b, i) => { const w = lerp(w0, w1, i / 8) + z; U.push([b[0] + nx * w, b[1] + ny * w]); V.unshift([b[0] - nx * w, b[1] - ny * w]); }); Duo.poly(q, [...U, ...V], c); } return; } for (const [z, c] of [[1.4, dk], [0, a]]) Duo.poly(q, [[A[0] + nx * (w0 + z), A[1] + ny * (w0 + z)], [m[0] + nx * ((w0 + w1) / 2 + z), m[1] + ny * ((w0 + w1) / 2 + z)], [N[0] + nx * (w1 + z), N[1] + ny * (w1 + z)], [N[0] - nx * (w1 + z), N[1] - ny * (w1 + z)], [m[0] - nx * ((w0 + w1) / 2 + z), m[1] - ny * ((w0 + w1) / 2 + z)], [A[0] - nx * (w0 + z), A[1] - ny * (w0 + z)]], c); };
  if (!front) { limb(far, 5, 2.6); str(F, 0.6, 1.2, '#c8f894'); for (const [x, y, r] of [[F[0] + 2, F[1] + 5, 9]]) { Duo.poly(q, [[x - r, y], [x - 5, y - 4], [x + 5, y - 3], [x + r, y + 1], [x + 4, y + 4], [x - 6, y + 4]], '#4c1e30'); Duo.poly(q, [[x - r + 2, y - 1], [x - 5, y - 4], [x + 5, y - 3], [x + r - 2, y - 1]], '#f2a662'); } return; }
  limb(near, 6, 12.5); str(E, 1.6, 1.4, '#c8f894'); { const [x, y] = E; Duo.poly(q, [[x - 34, y + 8], [x - 22, y - 9], [x - 2, y - 2], [x + 14, y - 11], [x + 36, y + 9], [x + 10, y + 18], [x - 14, y + 18]], '#2c1226'); Duo.poly(q, [[x - 32, y + 5], [x - 21, y - 8], [x - 3, y - 1], [x + 14, y - 10], [x + 33, y + 6], [x + 12, y + 3], [x - 12, y + 6]], '#a04a3e'); Duo.poly(q, [[x - 28, y - 1], [x - 21, y - 8], [x - 3, y - 1], [x + 14, y - 10], [x + 26, y], [x + 12, y - 3], [x - 4, y + 2], [x - 20, y - 4]], '#f2a662'); }
  // the grip, wound in violet
  Duo.poly(q, [[G[0] - 7, G[1] - 9], [G[0] + 6, G[1] - 10], [G[0] + 10, G[1] + 11], [G[0] - 3, G[1] + 13]], dk); Duo.poly(q, [[G[0] - 6, G[1] - 8], [G[0] + 1, G[1] - 8], [G[0] + 4, G[1] + 11], [G[0] - 2, G[1] + 12]], AST_V[4]); Duo.poly(q, [[G[0] + 1, G[1] - 8], [G[0] + 5, G[1] - 9], [G[0] + 9, G[1] + 10], [G[0] + 4, G[1] + 11]], AST_V[2]); for (let i = 0; i < 4; i++) Duo.poly(q, [[G[0] - 6 + i, G[1] - 5 + i * 4.6], [G[0] + 6 + i, G[1] - 7 + i * 4.6], [G[0] + 6 + i, G[1] - 6 + i * 4.6], [G[0] - 6 + i, G[1] - 3.6 + i * 4.6]], AST_V[1]);
}

// ---------------------------------------------------------------- the flight
// how much of the canyon has gone to lines
const aspLinesK = T => clamp((T - AST.tight) / 1.2, 0, 1);
// how far he's gone by at T. The ones in his way are heavy: the canyon slows as he comes to each of them we see from the side, and it's off again once he's through
const aspFlownT = [], aspFlown = T => {
  const L = aspFlownT; if (!L.length) for (let i = 0, g = 0; i < 580; i++) { const d = i / 240; L.push(g); let b = 0; for (const t of [AST.thru[0], AST.thru[2]]) { const e = d + AST.chase - t; b = Math.max(b, smooth(clamp((e + 0.32) / 0.17, 0, 1)) * (1 - smooth(clamp((e - 0.06) / 0.16, 0, 1)))); } g += (900 + 1000 * d) * (1 - 0.68 * b) / 240; }
  const n = clamp((T - AST.chase) * 240, 0, L.length - 1.01), i = Math.floor(n); return lerp(L[i], L[i + 1], n - i);
};
function aspStream(q, T) {
  const g = aspFlown(T), k = aspLinesK(T), Ln = aspRunLines(); q.drawImage(aspRunSky(), -8, -8); if (k < 1) { aspTile(q, aspRunFar(), g * 0.4 + 300); aspTile(q, aspRunWall(), g + 200); }
  if (k > 0) for (let y = 0; y < 384; y += 4) { const h = hash2(y >> 2, 3, 44), r = Math.abs(y - 200) / 200; if (h * 0.5 + (1 - r) * 0.5 > k * 1.15) continue; aspTile(q, Ln, g * (1.4 + 0.5 * h) + 999 * h, 0, y, 4); }
  if (k < 1) { q.save(); q.globalAlpha = 0.9; for (let y = 296; y < 368; y += 4) aspTile(q, Ln, g * (1.2 + (y - 296) * 0.012), 0, y + 8, 4); q.restore(); }
}
// the air folding back off his point: three skins of it, one inside the next, each peeling away at its lip into tongues
const AST_BH = Array.from({ length: 460 }, (_, i) => 1.24 * Math.pow(i, 0.76) + 1.5);
function aspAir(q, x, y, a, T, k) {
  const c = Math.cos(a), s = Math.sin(a), V5 = Duo.ramp(AST_V), G5 = Duo.ramp(AST_G), dk = V5[0], Lm = 330 * k; if (Lm < 20) return;
  Duo.cel(q, 'aspAir', T, 24, x - Lm - 12, y - 118, Lm + 30, 236, (X, Y, t) => {
    const rx = X + 0.5 - x - 12 * c, ry = Y + 0.5 - y - 12 * s, u = -(rx * c + ry * s), w = -rx * s + ry * c; if (u < 0 || u > Lm) return 0; const aw = w < 0 ? -w : w, up = w < 0; let out = 0;
    for (let j = 0; j < 3; j++) {
      const v = u - j * 30; if (v < 0) break; const h = AST_BH[v | 0] * (1 - j * 0.1), nd = w / h; if (nd > 1.12 || nd < -1.12) break; const an = Duo.asin(clamp(nd, -0.999, 0.999)), ph = an * 1.05 + v * 0.011 - t * (9 + j * 2) + j * 1.3, st = ph / 0.78, id = Math.floor(st), fr = st - id, end = (72 + 78 * hash2(id & 63, j, 88) + j * 44) * k, th = 5 + v * 0.045;
      if (v < end) { if (aw > h) continue; if (aw < h - th * (1 + 0.5 * Math.sin(fr * Math.PI))) { if (v > end * 0.45) continue; if (aw < h * 0.62) continue; } const lip = 1 - Math.abs(fr - 0.5) * 2, gone = v > end * 0.6 && lip < (v / end - 0.6) * 2.4; if (gone) continue; if (aw > h - 1.5 || (v > end * 0.6 && lip < (v / end - 0.6) * 2.4 + 0.12)) return dk; const R = id % 4 === 0 ? G5 : V5; let val = 0.6 - 0.36 * nd - v / 330 * 0.3 + (fr < 0.14 ? -0.22 : fr > 0.84 ? 0.2 : 0) + (aw > h - 4 ? 0.16 : 0); if (v < 16) val += 0.25; return Duo.tone(R, clamp(val, 0.05, 0.9), X, Y, 0.3); }
    }
    return out;
  }, { ph: 0.5 });
}

// ---------------------------------------------------------------- inside the mountain: black, and only his own sparks to see it by
function aspBlack(q, T, tx, ty) {
  const R = Duo.ramp(['#07040e', '#12081a', '#2c1226', '#5c2438', '#a04a3e', '#e08a4c', '#ffd890']), d0 = T - AST.black, open = clamp((T - AST.out + 0.2) / 0.2, 0, 1); Duo.rect(q, -9, -9, AW + 18, AH + 18, '#07040e');
  Duo.cel(q, 'aspBlack', T, 24, -8, 30, AW + 16, 300, (x, y, t) => {
    const f = Math.floor(t * 24), dx = x - tx, dy = y - ty, ad = dy < 0 ? -dy : dy, fl = 0.8 + 0.35 * hash2(f, 1, 46), r = Math.hypot(dx * (dx < 0 ? 0.42 : 1.1), dy * 1.25), li = clamp(1.02 * fl - r / 128, 0, 1); if (li <= 0.02) return 0; const sx = x + (t - AST.black) * 2100, hole = (dx > -46 ? 16 : lerp(16, 41, Math.min(1, (-46 - dx) / 60))) + 3 * Math.sin(sx * 0.021);
    if (dx < 6 && ad < hole) { const gr = ((sx * 0.012 + dy * 0.05 + (dy < 0 ? 0 : 0.5)) % 1 + 1) % 1, nd = dy / hole; if (ad < hole - 9) return 0; return Duo.tone(R, clamp(li * (0.75 - 0.3 * nd + (gr < 0.25 ? 0.25 : 0)) , 0, 0.99), x, y, 0.4); }          // (the bore behind him, screwed by the shafts)
    const c = Math.floor((sx + 20 * Duo.nz(y * 0.1, 7)) / 62), b = Math.floor((y + 12 * hash2(c, 5, 47)) / 27), v = 0.52 + (hash2(c, b, 47) - 0.5) * 0.5 + (Duo.nz(sx * 0.05, y * 0.16) - 0.5) * 0.7; const e = ((y + 12 * hash2(c, 5, 47)) / 27) - b; return Duo.tone(R, clamp(li * (v + (e < 0.1 ? 0.3 : e > 0.9 ? -0.3 : 0)) * 1.1, 0, 0.99), x, y, 0.45);
  });
  // rock coming off the point, and fire off the rock
  for (let i = 0; i < 30; i++) { const P = 0.17 + 0.16 * hash2(i, 1, 48), k = d0 / P + hash2(i, 2, 48), c = Math.floor(k), u = k - c, a = Math.PI + (hash2(c, i, 49) - 0.5) * 2.1, r = 10 + 330 * u, x = tx - 4 + Math.cos(a) * r, y = ty + Math.sin(a) * r * 0.5 + 40 * u * u, z = (2 + 7 * hash2(c, i, 50) ** 2) * (1 - u * 0.6); Duo.chunk(q, x, y, z, Math.round((k * 9 + i) * 3) / 3, u < 0.35 ? AST_ROCKF : ['#07040e', '#1c0a24', '#4e1c3c', '#8c3a48', '#da8450'], i); }
  for (let i = 0; i < 34; i++) { const P = 0.12 + 0.13 * hash2(i, 1, 51), k = d0 / P + hash2(i, 2, 51), c = Math.floor(k), u = k - c, a = Math.PI + (hash2(c, i, 52) - 0.5) * 1.9, r = 6 + 300 * u, x = tx + Math.cos(a) * r, y = ty + Math.sin(a) * r * 0.55, L = 16 * (1 - u) + 3, w = 2.2 * (1 - u) + 0.5, ca = Math.cos(a), sa = Math.sin(a) * 0.55; Duo.poly(q, [[x, y], [x + ca * L * 0.3 - sa * w, y + sa * L * 0.3 + w], [x + ca * L, y + sa * L], [x + ca * L * 0.3 + sa * w, y + sa * L * 0.3 - w]], u < 0.4 ? '#fff0b8' : u < 0.7 ? '#ffb060' : '#d8562c'); }
  // and then there's light in the cracks ahead
  if (open > 0) for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.4, L = 520 * open, w = (3 + 26 * hash2(i, 3, 53)) * open * open, x = 660, y = ty + Math.sin(a) * 90; Duo.poly(q, [[x, y - w], [x - L * Math.cos(a * 0.6), y - Math.sin(a) * L * 0.4], [x, y + w]], i % 2 ? '#ffe8a8' : '#f6c878'); }
}

// ---------------------------------------------------------------- and from right behind him: the feathers turning, him past them, and all of it running to one point
const AST_BV = [322, 138];          // (where it all runs to)
// how a thing z away looks, from up close behind him: where the point (x, y) beside the line of flight is on the screen, and how big
const aspDeep = (x, y, z) => [AST_BV[0] + x / z, AST_BV[1] + y / z, 1 / z];
// (what doesn't change of it, worked out once: which streak each pixel is in, how far out it is, how light it starts and what it's made of)
const AST_TL = Array.from({ length: 256 }, (_, i) => [3.4 + 2.2 * hash2(i, 2, 71), 9 * hash2(i, 1, 71)]);
function aspTunMap() {
  if (aspTunMap.M) return aspTunMap.M; const W = AW + 16, H = AH + 16, I = new Uint8Array(W * H), L = new Float32Array(W * H), B = new Float32Array(W * H), K = new Uint8Array(W * H), [vx, vy] = AST_BV;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const dx = i - 7.5 - vx, dy = j - 7.5 - vy, r = Math.sqrt(dx * dx + dy * dy) + 1, ad = Math.abs(dx), k = dy < 0 && ad < -dy * 0.62 + 14 ? 0 : dy > ad * 0.5 + 2 ? 1 : 2, n = j * W + i; K[n] = k; I[n] = 120 + Math.floor(Math.atan2(dy, dx) * 34 + 0.6 * Math.sin(r * 0.03)); L[n] = Math.log(r) * 2.2; B[n] = (k === 0 ? 0.55 + 0.4 * clamp(1 - r / 190, 0, 1) : k === 1 ? 0.62 - 0.0011 * r : 0.62 - 0.0016 * r) + (r < 46 ? (46 - r) * 0.012 : 0); }
  return (aspTunMap.M = { W, I, L, B, K });
}
const AST_TR = [AST_SKY.slice(3), ['#40203e', '#74303a', '#a04a3e', '#cc7048', '#f2a662', '#ffdc98'], ['#160a1c', '#2c1226', '#4c1e30', '#74303a', '#a04a3e', '#dc8a50']];
function aspTunnel(q, T) {
  const R = AST_TR.map(c => Duo.ramp(c)), V = Duo.ramp(AST_V), { W, I, L, B, K } = aspTunMap();
  Duo.cel(q, 'aspTun', T, 24, -8, -8, AW + 16, AH + 16, (x, y, t) => {
    const n = (y + 8) * W + x + 8, id = I[n], k = K[n], lr = L[n] - t * AST_TL[id][0] + AST_TL[id][1], c = Math.floor(lr), h = hash2(id, c, 72); let v = B[n] + (h - 0.5) * (k ? 0.5 : 0.16) + (lr - c > 0.86 ? 0.12 : 0);
    if (k && h > 0.86) { if (h > 0.93) return Duo.tone(V, 0.72 + 0.18 * (lr - c), x, y, 0.3); v += 0.36; } return Duo.tone(R[k], v < 0.02 ? 0.02 : v > 0.98 ? 0.98 : v, x, y, 0.35);
  });
}
// the mountain at the end of it, coming
function aspAhead(q, k) {
  const [vx, vy] = AST_BV, s = lerp(0.42, 0.86, k), p = (x, y) => [vx + x * s, vy + 14 + y * s], hx = i => hash2(i, 4, 73) - 0.5, O = [[-120, 0], [-96, -22], [-74, -34], [-52, -66], [-36, -74], [-18, -104], [-2, -112], [16, -96], [30, -70], [50, -58], [70, -30], [98, -18], [124, 0]].map(a => p(a[0], a[1]));
  Duo.poly(q, O.map(a => [a[0], a[1] - 2]), '#ffe0a0'); Duo.poly(q, O, '#4e3568'); for (let i = 0; i < 9; i++) { const x = -92 + i * 22, t = -100 + Math.abs(x) * 0.86; Duo.poly(q, [p(x * 0.22 + 4 * hx(i), t * 0.94), p(x + 12, 0), p(x + 2 + 8 * hx(i + 20), 0), p(x * 0.5 - 5, t * 0.45)], i < 5 ? '#826486' : '#33285e'); if (i < 5) Duo.poly(q, [p(x * 0.22 + 4 * hx(i), t * 0.94), p(x * 0.62, t * 0.4), p(x + 3, 0), p(x - 3, 0)], '#a07c90'); }
}
// him and his arrow from behind: the point of it far down the line and small, the feathers near and wide. s: how big, spin: radians
function aspTailOn(q, S, v, T, x, y, s, spin) {
  const dk = '#120a1e', w = 5 * Math.sin(T * 9), B = [lerp(x, AST_BV[0], 0.62) + w * 0.5, lerp(y, AST_BV[1], 0.62) + 26], tl = Math.atan2(AST_BV[1] - y, AST_BV[0] - x) + Math.PI / 2, cs = [Duo.ramp(AST_G), Duo.ramp(AST_V)], dh = Duo.hex(dk);
  // the four vanes stand up off the end of it and run a third of the way along: near end wide and swept back at us, far end down to nothing. Each has the air it's just cut through behind it
  const ax = (k, r, a) => { const z = s * (1 - 0.62 * k), X0 = lerp(x, B[0], k), Y0 = lerp(y, B[1] - 14, k); return [X0 + Math.cos(a) * r * z, Y0 + Math.sin(a) * r * z * 0.92]; };
  const vane = a => {
    const li = Math.cos(a + 2.2), up = li > 0.25 ? 1 : li > -0.5 ? 0 : -1, c = k => Math.max(1, Math.min(5, k + up)), b = a - 0.16;
    for (let k = 6; k >= 0; k--) { const u = 0.02 + k * 0.095, R = 70 - 5.4 * k - (k === 0 ? 9 : 0), q0 = [[u + 0.075, 7], [u + 0.03, R * 0.56], [u - 0.2 + 0.016 * k, R], [u - 0.085, R * 0.52], [u - 0.03, 7]], O = q0.map(([w, r], n) => ax(w, r, n === 2 ? b : n === 0 || n === 4 ? a : a - 0.05)), m = [O[1], O[3]].reduce((x, e) => [x[0] + e[0] / 2, x[1] + e[1] / 2], [0, 0]);
      Duo.poly(q, O.map(e => { const l = Math.hypot(e[0] - m[0], e[1] - m[1]) || 1; return [e[0] + (e[0] - m[0]) / l * 2, e[1] + (e[1] - m[1]) / l * 2]; }), dk); Duo.poly(q, O, AST_V[c(3)]); Duo.poly(q, [O[4], O[3], O[2], ax(u - 0.02, R * 0.5, a - 0.05), ax(u + 0.02, 7, a)], AST_V[c(2)]);
      const g0 = lerp(0.6, 0.66, k / 6), E = (A, B, t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)]; Duo.poly(q, [E(O[1], O[2], g0 - 0.3), O[2], E(O[3], O[2], g0 - 0.2)], AST_G[c(3)]); Duo.poly(q, [E(O[1], O[2], g0 - 0.3), O[2], E(O[1], O[2], g0 - 0.12)], AST_G[Math.min(5, c(4))]); Duo.poly(q, [O[0], O[1], E(O[1], O[0], 0.14)], AST_V[Math.min(5, c(4))]); }
  };
  const VN = [0, 1, 2, 3].map(i => { const a = spin + i / 4 * TAU; return Math.atan2(Math.sin(a), Math.cos(a)); }).sort((p, q) => Math.sin(q) - Math.sin(p)); for (const a of VN) if (Math.sin(a) > 0.35) vane(a);
  // his blade, him, the blades of its head standing out past him, and the shafts running back to us in a screw
  const st = aspSelf(S, v, T, { name: 'tail', pose: 'aspDart', dir: 92, amp: 10, len: 1.1 }).st, hy = B[1], c9 = Math.cos(tl * 0.8), s9 = Math.sin(tl * 0.8), hp = (X, Y) => [B[0] + X * c9 - (Y + 24) * s9, hy - 24 + X * s9 + (Y + 24) * c9];
  for (let i = 4; i >= 0; i--) for (const m of [-1, 1]) { const O = [[m * 3, -56 + i * 5], [m * (22 + 9 * i), -26 + 8 * i], [m * (30 + 13 * i), -4 + 11 * i], [m * (17 + 7 * i), -14 + 9 * i], [m * 7, -30 + 6 * i]], up = m < 0; Duo.poly(q, O.map(([X, Y], n) => hp(X + m * [0, 2, 3, 0, 0][n], Y + [-3, -2, 3, 2, 2][n])), dk); Duo.poly(q, O.map(o => hp(o[0], o[1])), AST_STEEL[up ? (i % 2 ? 3 : 4) : i % 2 ? 1 : 2]); Duo.poly(q, [hp(...O[0]), hp(...O[1]), hp(...O[2]), hp(O[2][0] - m * 5, O[2][1] - 5), hp(O[1][0] - m * 4, O[1][1] + 2)], up ? AST_STEEL[6] : AST_V[4]); }
  for (const [dx, dy, c] of [[-1, 0, '#ffd890'], [1, 0, '#ffd890'], [0, -1, '#fff0c0'], [0, 0, null]]) Duo.blit(q, st, B[0] + dx, hy + dy, { col: c, roll: tl * 0.8, piv: 24, sc: 1.4 });
  { const n = 12, X0 = B[0] + 3, Y0 = hy - 20, l = Math.hypot(x - X0, y - Y0) || 1, nx = -(y - Y0) / l, ny = (x - X0) / l, rr = u => lerp(11, 11.5 * s, u); Duo.poly(q, [[X0 + nx * rr(0), Y0 + ny * rr(0)], [x + nx * (rr(1) + 1.6), y + ny * (rr(1) + 1.6)], [x - nx * (rr(1) + 1.6), y - ny * (rr(1) + 1.6)], [X0 - nx * rr(0), Y0 - ny * rr(0)]], dk);
    for (let i = 0; i < 12; i++) { const a0 = spin + i / 12 * TAU, C = i % 4 === 0 ? AST_G : AST_V; for (let k = 0; k < n; k++) { const f = u => a0 + u * 3, z = Math.cos(f((k + 0.5) / n)); if (z < 0.05) continue; const P = (u, o) => { const g = Math.sin(clamp(f(u) + o, f(u) - 0.3, f(u) + 0.3)) * rr(u); return [lerp(X0, x, u) + nx * g, lerp(Y0, y, u) + ny * g]; }, u0 = k / n, u1 = (k + 1.06) / n, sh = -Math.sin(f((k + 0.5) / n)) * nx; Duo.poly(q, [P(u0, -0.2), P(u1, -0.2), P(u1, 0.2), P(u0, 0.2)], C[sh > 0.45 ? 5 : sh > 0 ? 4 : sh > -0.5 ? 3 : 2]); } }
    for (const u of [0.24, 0.62]) { const e = 0.035, P = (w, o) => [lerp(X0, x, w) + nx * rr(w) * o, lerp(Y0, y, w) + ny * rr(w) * o]; for (const [o0, o1, c] of [[-1.06, 1.06, 1], [-0.95, 0.95, 3], [-0.8, -0.1, 4]]) Duo.poly(q, [P(u - e, o0), P(u + e, o0), P(u + e, o1), P(u - e, o1)], AST_WD[c]); } }
  for (const a of VN) if (Math.sin(a) <= 0.35) vane(a);
  Duo.poly(q, Array.from({ length: 12 }, (_, i) => [x + Math.cos(i / 12 * TAU) * 9 * s, y + Math.sin(i / 12 * TAU) * 9 * s]), dk); for (const [m, c] of [[7.6, AST_WD[2]], [6, AST_WD[4]]]) Duo.poly(q, Array.from({ length: 10 }, (_, i) => [x - (m < 7 ? 1 : 0) + Math.cos(i / 10 * TAU) * m * s, y - (m < 7 ? 1 : 0) + Math.sin(i / 10 * TAU) * m * s]), c); { const c = Math.cos(spin) * 8 * s, n = Math.sin(spin) * 8 * s; Duo.poly(q, [[x - c - n * 0.24, y - n + c * 0.24], [x + c - n * 0.24, y + n + c * 0.24], [x + c + n * 0.24, y + n - c * 0.24], [x - c + n * 0.24, y - n - c * 0.24]], dk); }
}
// rings of air he's going out of the middle of, coming back past us
function aspWake(q, x, y, T, n = 3) { for (let j = 0; j < n; j++) { const k = T * 4.6 + j / n, c = Math.floor(k), u = k - c, r = 40 + 330 * u * u, w = (5 + 15 * u) * (1 - u * 0.4), X = lerp(AST_BV[0], x, 0.4 + u), Y = lerp(AST_BV[1], y, 0.4 + u); for (let i = 0; i < 14; i++) { if (hash2(i, c * 3 + j, 74) < 0.42) continue; const a0 = i / 14 * TAU + c, a1 = a0 + 0.36, P = (a, m) => [X + Math.cos(a) * m, Y + Math.sin(a) * m * 0.8]; for (const [e, col] of [[w + 1.5, AST_V[0]], [w, AST_V[2]], [w * 0.45, AST_V[4]]]) Duo.poly(q, [P(a0, r), P((a0 + a1) / 2, r + e), P(a1, r), P((a0 + a1) / 2, r - e * 0.5)], col); } } }

// ---------------------------------------------------------------- the far side of the mountain, with the sun full on it
const AST_SUNNY = ['#200c2a', '#401836', '#642840', '#8e4044', '#b8603f', '#dc8c4a', '#f8c47c'], AST_ROCKF = ['#1c0a24', '#4e1c3c', '#8c3a48', '#da8450', '#ffe2a4'];
const AST_SX = 156, AST_SY = 208, aspSunny = (x, y) => aspFace(x, y, 138, 272, 330, 326, 1);
const aspBeyond = aspTwo('aspBeyond', 656, 384, (D, W, H, j0, j1) => {
  const K = Duo.ramp(AST_SKY), M = Duo.ramp(AST_SUNNY), G = Duo.ramp(AST_SAND), cl = (x, y) => Duo.fbm(x * 0.009 + 21, y * 0.055 + 40);
  for (let j = j0; j < j1; j++) for (let i = 0; i < W; i++) { const x = i - 8, y = j - 8; let c; const f = y < 272 ? aspSunny(x, y) : -1;
    if (f >= 0) { const e = aspOff(x + 1.5, y - 1, 138, 272, 330, 326); c = e ? Duo.hex('#ffd890') : Duo.tone(M, clamp(f * 1.02 - 0.06 + 0.14 * (x - 60) / 400 - 0.12 * Math.max(0, (y - 215) / 57), 0.02, 0.97), x, y, 0.45); }
    else if (y < 262) { const h = clamp(x / 640, 0, 1), k = clamp((y + 8) / 270, 0, 1); let v = 0.02 + 0.34 * h ** 1.3 + 0.5 * k ** 1.5 * (0.45 + 0.55 * h); const n = cl(x, y), th = 0.6 - 0.03 * k; if (n > th) v += cl(x + 5, y + 2) < th ? 0.16 : -0.04 - 0.1 * Math.min(1, (n - th) / 0.09); else if (v < 0.24 && hash2(x >> 1, y >> 1, 61) > 0.9975) { c = Duo.hex('#d8bcff'); D[j * W + i] = c; continue; } c = Duo.tone(K, clamp(v, 0, 0.96), x, y, n > th ? 0.35 : 0.8); }
    else { const z = 24 / (y - 262 + 2), n = Duo.nz((x - 320) * 0.012 * z + 50, z * 3 + 9) * 0.6 + Duo.nz(x * 0.05 * z + 19, z * 9) * 0.4; c = Duo.tone(G, clamp(0.93 - (y - 262) * 0.0052 + (n - 0.5) * 0.5 - (x < 60 + (y - 262) * 0.6 ? 0.14 : 0), 0, 0.98), x, y, 0.6); }
    D[j * W + i] = c; }
});
// the hole as you see it from there: the rock torn outward round it, the sun a little way in, and the evening at the other end
const aspTorn = () => Duo.still('aspTorn', 224, 236, (put, D, W, H) => {
  const G = Duo.ramp(['#14071c', '#2a0f28', '#4e1c36', '#7c3146', '#b85c44', '#e89a58']), M = Duo.ramp(AST_SUNNY), dk = Duo.hex('#14071c'), n = 13, pl = Array.from({ length: n }, (_, i) => [0.86 + 0.24 * hash2(i, 1, 97), 1 + 0.46 * hash2(i, 2, 97) ** 1.5, hash2(i, 3, 97)]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - 112) / 73, dy = (y - 118) / 78, r = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) / TAU + 1) % 1, k = (a + 0.055 * Math.sin(a * TAU * 2 + 1) + 0.03 * Math.sin(a * TAU * 5)) * n + n, i = Math.floor(k) % n, f = k - Math.floor(k), p = pl[i], ro = lerp(p[0], pl[(i + 1) % n][0], f) + 0.12 * (Duo.nz(a * 40, 7) - 0.5), re = Math.max(ro + 0.035, p[1] * (1 - 0.3 * Math.abs(f - 0.2 - 0.6 * p[2])) + 0.06 * (Duo.nz(a * 60, 19) - 0.5)); if (r > re) continue;
    if (r > ro) { const li = Math.cos(a * TAU - 0.2) * -0.5 + 0.5, u = (r - ro) / (re - ro); D[y * W + x] = r > re - 0.032 || f < 0.05 ? dk : Duo.tone(M, clamp(0.25 + 0.55 * li + (f < 0.45 ? 0.14 : -0.12) - 0.2 * u + (u < 0.18 ? 0.24 : 0) + (p[2] - 0.5) * 0.2, 0.04, 0.98), x, y, 0.4); continue; }
    const ex = (x - 92) / 27, ey = (y - 121) / 29, e = Math.hypot(ex, ey); if (e < 1) { D[y * W + x] = Duo.hex(ey > 0.45 ? '#b46c7e' : ey > 0 ? '#845286' : '#553a78'); continue; } const an = Math.atan2(ey, ex), dp = clamp((ro - r) / 0.62, 0, 1), li = 0.5 - 0.5 * Math.cos(an); D[y * W + x] = r > ro - 0.022 ? dk : Duo.tone(G, clamp((1 - dp) ** 1.3 * (0.16 + 0.95 * li * li) + (Duo.nz(an * 5 + 30, dp * 7) - 0.5) * 0.36, 0, 0.98), x, y, 0.4); }
});
// him coming out of it: where his point is, and which way he's going. Then the shafts let go of him one after another and he turns over among them
const aspOutAt = T => { const d = T - AST.burst, e = 1 - Math.exp(-d * 4.2); return { x: lerp(120, 372, e) + 74 * d, y: 206 - 46 * d + 6 * d * d, a: (-7 + 7 * d) * D2R }; };
const AST_ROCKS = Array.from({ length: 58 }, (_, i) => ({ a: (hash2(i, 1, 93) - 0.5) * (i % 4 ? 2.2 : 4.4), sp: 230 + 640 * hash2(i, 2, 93), z: 3 + 29 * hash2(i, 3, 93) ** 2.6 })), AST_BIG = [[-0.62, 0.02, 1.5], [0.3, 0.05, 1.9], [-0.2, 0.12, 1.2], [0.72, 0.09, 1.35], [-1.15, 0.08, 1.1]];
// where the face of the mountain gives first: cracks running out from the place, forking
const AST_CRK = Array.from({ length: 11 }, (_, i) => { const a = [1.2, 4.5, 2.7, 5.7, 0.35, 1.9, 3.9, 5.0, 0.9, 3.2, 2.2][i], L = [110, 120, 84, 76, 70, 60, 54, 62, 50, 46, 58][i], P = [i < 5 ? [0, 0] : [[14, 38], [-12, -34], [8, -52], [34, 12], [-30, 14], [-4, 60]][i - 5]]; for (let k = 1; k <= 7; k++) { const b = a + 1.7 * (hash2(k, i, 96) - 0.5); P.push([P[k - 1][0] + Math.cos(b) * L / 7, P[k - 1][1] + Math.sin(b) * L / 7]); } return P; });
// the low sun across the canyon floor: long bars of it between the shadows of the rim, broken up where the ground is rough
const aspLow = () => Duo.still('aspLow', 656, 376, (put, D, W, H) => { const C = Duo.ramp(['#94482e', '#b05c36', '#cc7a40', '#e6a054']); for (let y = 168; y < H; y++) for (let x = 0; x < W; x++) { const d = (y - 150) / 150, u = x - 120 - (y - 168) * 0.5, n = Duo.fbm(x * 0.018, y * 0.09, 3), g = Duo.nz(x * 0.05 / d, y * 0.5 / d); let v = 0; for (const [a, w, k] of [[40, 130, 1], [250, 62, 0.8], [390, 40, 0.55]]) { const e = 1 - Math.abs(u - a * (0.6 + 0.5 * d)) / (w * (0.6 + 0.6 * d)); if (e > 0) v = Math.max(v, Math.min(1, e * 2.6) * k); } v = v * (0.62 + 0.6 * n) * smooth(clamp((y - 168) / 26, 0, 1)) - 0.24 * (g < 0.3 ? 1 : 0); const i = v * 4.4 - 0.7 + ((x + y) & 1) * 0.3; if (i > 0) D[y * W + x] = C[Math.min(3, i | 0)]; } });
function aspOut(q, T, S, v) {
  const d = T - AST.burst, X = AST_SX, Y = AST_SY - 6; q.drawImage(aspBeyond(), -8, -8);
  if (d < 0) {          // whole, and quiet. Then it's struck from the inside
    const u = clamp((T - AST.out - 0.08) / (AST.burst - AST.out - 0.08), 0, 1); if (u <= 0) return; AST_CRK.forEach((P, i) => { const n = u * 7.4 - (i % 3) * 0.7; for (let k = 1; k < P.length && k <= n; k++) { const a = P[k - 1], b = P[k], w = Math.max(1, 4.4 * (1 - k / 8) * u); Duo.poly(q, [[X + a[0] - w, Y + a[1]], [X + b[0] - w * 0.8, Y + b[1]], [X + b[0] + w * 0.8, Y + b[1]], [X + a[0] + w, Y + a[1]]], '#1a0a22'); Duo.poly(q, [[X + a[0] + w, Y + a[1]], [X + b[0] + w * 0.8, Y + b[1]], [X + b[0] + w * 0.8 + 1.5, Y + b[1]], [X + a[0] + w + 1.5, Y + a[1]]], '#f8c47c'); } });
    for (let i = 0; i < 16; i++) { const t = u - 0.3 * hash2(i, 1, 98), x = X + 150 * (hash2(i, 2, 98) - 0.5) + 14 * t, y = Y - 60 + 110 * hash2(i, 3, 98) + 70 * t * t; if (t > 0) Duo.chunk(q, x, y, 1.6 + 3 * hash2(i, 4, 98), i + Math.round(t * 5), AST_ROCKF, i); } return;
  }
  { const g = Math.min(1, 0.5 + d * 8), w = aspTorn(); q.save(); q.imageSmoothingEnabled = false; q.drawImage(w, Math.round(X - 112 * g), Math.round(Y - 118 * g), Math.round(224 * g), Math.round(236 * g)); q.restore(); }
  const f = 1 - Math.exp(-d * 5), B = [];
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + 0.2 * hash2(i, 5, 92), r = 66 + (96 + 60 * hash2(i, 2, 94)) * f, y = Y + Math.sin(a) * r * 0.92; if (y < 292) B.push([X + Math.cos(a) * r * 1.12, y, (13 + 17 * hash2(i, 3, 94)) * Math.min(1, 0.4 + d * 6) * (1 - 0.35 * Math.min(1, d)), (i % 3) * 5 - 6]); }          // what comes off the face, running out over it
  for (let i = 0; i < 34; i++) { const a = (hash2(i, 1, 92) - 0.5) * 2.1, r = 40 + (120 + 400 * hash2(i, 2, 92)) * f; B.push([X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.8 - 16 * d, (12 + 36 * hash2(i, 3, 92)) * Math.min(1, 0.5 + d * 6) * (1 - 0.2 * d), 4 + (i % 4) * 7]); }          // and what comes out with him
  if (d < 1.34) Duo.cel(q, 'aspOut', T, 20, -8, -8, 656, 344, null, { paint: h => Duo.billow(h, B, AST_DUST, { light: [0.82, -0.4, 0.4], rough: 0.4, eat: clamp((d - 0.14) * 0.85, 0, 0.95), seed: 6, t: T * 0.4 }) });
  AST_ROCKS.forEach((r, i) => { const x = X + Math.cos(r.a) * (30 + r.sp * d), y = Y + Math.sin(r.a) * (40 + r.sp * 0.74 * d) + 250 * d * d; Duo.rock(q, x, y, r.z * Math.min(1, 0.5 + d * 7), d * (r.z > 12 ? 3.4 : 8) * (i % 2 ? 1 : -1) + i, AST_ROCKF, i, 0.7, -0.6); });
}
// the biggest of them, that come right past us
function aspOutNear(q, T) { const d = T - AST.burst; if (d < 0.03 || d > 0.9) return; AST_BIG.forEach(([a, t0, w], i) => { const e = d - t0; if (e < 0) return; const z = 1 / Math.max(0.09, 1 - e * w), r = 7 * z, x = AST_SX + 30 + Math.cos(a) * 46 * (z - 1) + 40 * e, y = AST_SY + Math.sin(a) * 46 * (z - 1) + 20 * e; if (z < 11 && r < 84) Duo.rock(q, x, y, r, i + e * 5 * (i % 2 ? 1 : -1), AST_ROCKF, i + 2, 0.7, -0.6); }); }
// the ten blades of its head, springing off him the moment the winding goes, and away over their own ends
function aspShed(q, P, d) {
  if (d < 0 || d > 0.85) return; const ca = Math.cos(P.a), sa = Math.sin(P.a); for (let i = 4; i >= 0; i--) for (const m of [-1, 1]) {
    const B = aspBlade(i).map(([u, w]) => [-u, m * w]), c = B.reduce((x, b) => [x[0] + b[0] / 5, x[1] + b[1] / 5], [0, 0]), e = 1 - Math.exp(-d * 4), g = m * (2 + i * 0.8) * e * 1.9, cg = Math.cos(g), sg = Math.sin(g), X = c[0] + (150 - 34 * i) * e + 60 * d, Y = c[1] + m * (60 + 40 * ((i * 3) % 5)) * e + 210 * d * d; const pt = ([u, w], k = 1) => { const a = (u - c[0]) * k, b = (w - c[1]) * k, r = a * cg - b * sg + X, t = a * sg + b * cg + Y; return [P.x + ca * r - sa * t, P.y + sa * r + ca * t]; };
    Duo.poly(q, B.map(b => pt(b, 1.12)), '#120a1e'); Duo.poly(q, B.map(b => pt(b)), AST_STEEL[Math.cos(g + i) > 0 ? 4 : 2]); Duo.poly(q, [B[0], B[1], B[2], [lerp(B[1][0], B[4][0], 0.4), lerp(B[1][1], B[4][1], 0.4)]].map(b => pt(b)), Math.cos(g + i) > 0 ? AST_STEEL[6] : AST_V[3]);
  }
}
// one of the twelve letting go of him: out along its own bend of the screw, turning over, and away
function aspLetGo(q, T, front) {
  const P = aspOutAt(T), o = aspOutAt(AST.peel); for (let i = 0; i < 12; i++) { const t0 = AST.peel + 0.012 * ((i * 5) % 12), d = Math.max(0, T - t0); const w = i / 12 * TAU + 0.4, z = Math.cos(w); if ((z > 0) !== front) continue; const m = Math.sin(w), e = 1 - Math.exp(-d * 3), x = P.x - 58 - 62 * (i % 3) * (1 - e) - (30 + 90 * (0.5 + 0.5 * z)) * e * (i % 2 ? 1 : 0.35) + (i % 3 - 1) * 70 * e, y = P.y + m * (17 + 120 * e) - 30 * d + 150 * d * d * (0.6 + 0.4 * hash2(i, 2, 54)), a = P.a + m * 2.1 * e + (i % 2 ? 1 : -1) * 7.5 * Math.max(0, d - 0.06) * (0.7 + 0.5 * hash2(i, 3, 54)); aspArrow(q, x, y, a, { s: 1.5 + 0.35 * z + 0.9 * Math.exp(-d * 7), v: i % 3 ? 1 : 0 }); }
}

// ---------------------------------------------------------------- where he lands: the desert on the far side, him in the sun, and small behind him the mountain with a hole in it
const AST_CM = { cx: 218, base: 232, hw: 172, ht: 138, x: 222, y: 172, r: 16 };
const aspClean = aspTwo('aspClean', 656, 384, (D, W, H, j0, j1) => {
  const K = Duo.ramp(AST_SKY), M = Duo.ramp(AST_SUNNY), G = Duo.ramp(AST_SAND), C = AST_CM, cl = (x, y) => Duo.fbm(x * 0.009 + 31, y * 0.06 + 12), Gd = Duo.ramp(['#1c0c28', '#4e1c36', '#8c4648', '#d08050', '#ffcf80']);
  // the hole: broken all round, with cracks running off it and the stuff that fell out of it down the face; the thick of the rock inside it, in the dark; and a small ragged piece of the evening at the far end
  const CR = [[-2.5, 15], [-0.7, 19], [0.55, 12], [2.3, 17], [1.2, 10]]; for (let j = j0; j < j1; j++) for (let i = 0; i < W; i++) {
    const x = i - 8, y = j - 8; let c; const f = y < C.base ? aspFace(x, y, C.cx, C.base, C.hw, C.ht, 1) : -1, hx = x - C.x, hy = y - C.y, dh = Math.hypot(hx, hy), nr = dh < 60, ux = nr ? hx / (dh || 1) : 0, uy = nr ? hy / (dh || 1) : 0, re = nr ? C.r + 16 * (Duo.nz(ux * 1.7 + 9, uy * 1.7 + 4) - 0.5) + 5 * (Duo.nz(ux * 3.4 + 30, uy * 3.4 + 7) - 0.5) : 0, di = Math.hypot(hx + 4.5, (hy + 1) * 0.92), op = nr && dh < re - 2 && di < 8.6 + 8 * (Duo.nz((hx + 4.5) / (di || 1) * 2.4 + 50, hy / (di || 1) * 2.4 + 3) - 0.5);
    if (f >= 0 && !op) { const e = aspOff(x + 1.5, y - 1, C.cx, C.base, C.hw, C.ht), ck = nr && dh >= re && CR.some(([a, l]) => { const s = dh - re, b = a + 0.35 * Math.sin(s * 0.42 + a * 5); return s < l && hx * Math.cos(b) + hy * Math.sin(b) > 0 && Math.abs(-hx * Math.sin(b) + hy * Math.cos(b)) < 1.3 * (1 - s / l) + 0.3; }), sp = nr && hy > 6 && Math.abs(hx - hy * 0.12) < 5 + hy * 0.36 && hy < 56 && Duo.nz(x * 0.42 + 3, y * 0.12) > 0.34 + hy * 0.006;
      if (nr && dh < re) c = dh > re - 1.5 ? Duo.hex('#14071c') : Duo.tone(Gd, clamp(0.7 * clamp((dh - 5) / 11, 0, 1) * (0.5 - 0.5 * ux) ** 1.5 + 0.12 + (Duo.nz(ux * 5 + 20, di * 0.36 + uy * 3) - 0.5) * 0.34, 0, 0.99), x, y, 0.35); else if (nr && dh < re + 2.4 && Duo.nz(ux * 5 + 70, uy * 5 + 2) > 0.36) c = Duo.hex(ux + uy * 0.4 < 0.1 ? '#f8c47c' : '#8e5468'); else if (ck) c = Duo.hex('#381a44'); else if (sp) c = Duo.tone(M, clamp(f * 1.02 - 0.24 + 0.16 * hx / C.hw, 0.02, 0.9), x, y, 0.6); else c = e ? Duo.hex('#ffd890') : Duo.tone(M, clamp(f * 1.02 - 0.04 + 0.16 * (x - C.cx) / C.hw - 0.14 * Math.max(0, (y - 200) / 32), 0.02, 0.97), x, y, 0.45); }
    else if (y < C.base) { const h = clamp(x / 640, 0, 1), k = clamp((y + 8) / 240, 0, 1); let v = 0.06 + 0.3 * h ** 1.2 + 0.46 * k ** 1.4 * (0.5 + 0.5 * h); const n = cl(x, y), th = 0.585 - 0.03 * k; if (n > th) v += cl(x + 5, y + 2) < th ? 0.17 : -0.05 - 0.1 * Math.min(1, (n - th) / 0.09); if (op) v = 0.5 + hy * 0.022 + (Duo.nz(x * 0.12, y * 0.5) > 0.62 ? 0.1 : 0); const m = [[430, 60, 13], [540, 90, 20], [628, 50, 15], [16, 46, 11]].some(([a, w, t]) => C.base - y < t * (1 - ((x - a) / w) ** 2) + 3 * (hash2(x >> 2, a, 5) - 0.5)); c = m && !op ? Duo.tone(Duo.ramp(AST_HAZE), 0.5 + (Duo.nz(x * 0.09, y * 0.2) - 0.5) * 0.5, x, y, 0.4) : Duo.tone(K, clamp(v, 0, 0.96), x, y, n > th ? 0.35 : 0.8); }
    else { const z = 24 / (y - C.base + 2), n = Duo.nz((x - 320) * 0.012 * z + 50, z * 3 + 9) * 0.6 + Duo.nz(x * 0.05 * z + 19, z * 9) * 0.4, sh = x < C.cx + 120 - (y - C.base) * 1.2 && x > C.cx - 420 - (y - C.base) * 4 && y < C.base + 34 + 8 * (Duo.nz(x * 0.05, 3) - 0.5) ? 0.3 : 0; c = Duo.tone(G, clamp(0.96 - (y - C.base) * 0.0036 + (n - 0.5) * 0.5 - sh, 0, 0.98), x, y, 0.6); }
    D[j * W + i] = c;
  }
});
const aspSlideX = T => { const u = clamp((T - AST.clean) / (AST.stop - AST.clean), 0, 1); return lerp(270, 418, 1 - (1 - u) ** 2.2); };
function aspLanding(q, T) {          // the track he leaves in the sand, and what he throws up
  const x = aspSlideX(T), d = T - AST.clean, y = 292; for (const [o, w, c] of [[0, 5, '#7c3c4c'], [-1.6, 2, '#bc7258'], [3.4, 1.6, '#f2c07c']]) Duo.poly(q, [[264, y + o], [280, y + o - w * 0.5], [x + 4, y + o - w * 0.6], [x + 14, y + o], [x + 4, y + o + w * 0.6], [280, y + o + w * 0.5]], c); for (let i = 0; i < 16; i++) { const k = i / 15, a = 288 + (x - 288) * k; if (a > x - 4) continue; Duo.chunk(q, a, y + (i % 2 ? 6 : -5), 1.6 + 1.8 * hash2(i, 2, 55), i, ['#401c3c', '#7c3c4c', '#bc7258', '#d89664', '#f2c07c'], i + 700); }
  if (d < 1.5) { const B = []; for (let i = 0; i < 26; i++) { const t = 0.03 * i, e = d - t; if (e < 0 || t > AST.stop - AST.clean) continue; const px = aspSlideX(AST.clean + t) + 6, g = 1 - Math.exp(-e * 3), r = (5 + 15 * hash2(i, 1, 56)) * (0.4 + g) * (1 - clamp((e - 0.35) / 0.8, 0, 1)); if (r > 1.5) B.push([px - 44 * g * hash2(i, 2, 56) + 26 * g * (i % 3 === 0 ? 1 : 0), y - 6 - 44 * g * hash2(i, 3, 56), r, (i % 4) * 4]); } if (B.length) Duo.cel(q, 'aspLandD', T, 20, 200, 170, 400, 150, null, { paint: g => Duo.billow(g, B, AST_DUST, { light: [0.75, -0.55, 0.4], rough: 0.36, eat: clamp((d - 0.5) * 0.9, 0, 0.9), seed: 3, t: T * 0.5, floor: 304 }) }); }
}

// the twelve of them come down after him, one behind the other all the way along his slide, and stay there
const AST_AFT = Array.from({ length: 12 }, (_, i) => ({ t: AST.clean + 0.1 + i * 0.062, x: 222 + i * 15.6 + 13 * (hash2(i, 1, 57) - 0.5), y: [281, 304, 297, 279, 308, 284, 300, 278, 306, 282, 303, 279][i], a: (60 + 30 * (hash2(i, 3, 57) - 0.5)) * D2R, v: i % 3 === 0 }));
function aspAfterHim(q, T, near) {
  for (const A of AST_AFT) {
    if ((A.y > 292 ? 1 : 0) !== near) continue; const d = T - A.t; if (d < -0.16) continue; const ca = Math.cos(A.a), sa = Math.sin(A.a); if (d < 0) { const at = k => [A.x + ca * (d - k) * 1500, A.y + sa * (d - k) * 1500], p = at(0); aspTail(q, [0, 0.012, 0.028, 0.046, 0.066].map(at), 3.8, A.v ? AST_V5 : AST_G5); aspArrow(q, p[0], p[1], A.a, { s: 1.15, v: A.v ? 1 : 0 }); continue; }
    const w = A.a + 0.2 * Math.sin(d * 56) * Math.exp(-d * 9), L = 40; Duo.poly(q, [[A.x - 1, A.y], [A.x + 2, A.y + 2.4], [A.x + L * 1.1, A.y + 4], [A.x + L * 1.1, A.y + 2]], '#a45c58'); q.save(); q.beginPath(); q.rect(-20, -20, AW + 40, A.y + 21); q.clip(); aspArrow(q, A.x + Math.cos(w) * 9, A.y + Math.sin(w) * 9, w, { s: 1.15, v: A.v ? 1 : 0 }); q.restore(); Duo.rect(q, A.x - 5, A.y, 10, 2, '#7c3c4c'); Duo.rect(q, A.x - 4, A.y, 6, 1, '#f2c07c'); if (d < 0.5) Duo.debris(q, A.x, A.y + 1, d, AST_DUST, { n: 9, spread: 36, h: 26, size: 3.4, seed: A.x | 0, stay: 0.02 });
  }
}
// ---------------------------------------------------------------- the mountain, from the rim, along the way the arrow went
const AST_HX = 330, AST_HY = 170, AST_HR = 38, AST_MB = 254, aspCutY = x => AST_HY + (AST_HX - x) * 0.27 + (Duo.nz(x * 0.06, 77) - 0.5) * 5;
const aspBig = (x, y) => aspFace(x, y, 338, AST_MB, 252, 196, -1);
const AST_SUNX = AST_HX + 7, AST_SUNY = AST_HY + 13;
const aspFarSky = () => Duo.still('aspFarSky', 656, 384, (put, D, W, H) => { const K = Duo.ramp(AST_SKY); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i - 8, y = j - 8, d = Math.hypot(x - AST_SUNX, y - AST_SUNY); if (y >= AST_MB + 4) continue; const a = aspSkyAt(x, y, AST_HX, AST_HY, AST_MB + 6, 0.12), h = d < 26 ? Duo.nz(x * 0.05, y * 0.34) : 0; D[j * W + i] = d < 12 ? K[11] : d < 14 ? K[10] : d < 26 - 7 * h ? K[8] : a; } });
// part: 'whole', 'hole' (with the hole through it), 'top' (over the cut) or 'low' (under it)
const aspFarMt = part => Duo.still('aspFar' + part, 656, 384, (put, D, W, H) => {
  const M = Duo.ramp(AST_MT), Gd = Duo.ramp(['#1c0c28', '#341634', '#54263e', '#8c4648', '#d08050']), Ct = Duo.ramp(['#6c3a4e', '#a45a50', '#d08050', '#f2b468', '#ffdc90']); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i - 8, y = j - 8, f = aspBig(x, y); if (f < 0) continue; const cy = aspCutY(x); if (part === 'top' && y >= cy || part === 'low' && y < cy) continue; let c = Duo.tone(M, f, x, y, 0.45); const e = aspOff(x, y - 1, 338, AST_MB, 252, 196) ? 1 : aspOff(x, y - 2.6, 338, AST_MB, 252, 196) ? 2 : 0; if (e) c = Duo.hex(e === 1 ? '#ffd890' : '#d8705c');
    if (part !== 'whole') { const d = Math.hypot(x - AST_HX, y - AST_HY); if (d < AST_HR) { const t = Math.hypot(x - AST_HX - 7, y - AST_HY - 6); if (t < AST_HR - 6) continue; const an = Math.atan2(y - AST_HY, x - AST_HX), z = t - AST_HR + 6; c = z < 1.6 ? Duo.hex('#f2b468') : Duo.tone(Gd, clamp(0.72 - z * 0.055 + (Duo.nz(an * 6 + 20, t * 0.16) - 0.5) * 0.6, 0, 0.99), x, y, 0.4); } else if (d < AST_HR + 2.6) c = d < AST_HR + 1.3 ? Duo.hex(x < AST_HX ? '#d8705c' : '#8e5468') : M[0]; if (part === 'low' && y - cy < 6) c = Duo.tone(Ct, clamp(0.95 - (y - cy) * 0.12, 0, 0.99), x, y, 0.4); if (part === 'top' && cy - y < 3) c = M[0]; }
    D[j * W + i] = c; }
});
const aspShade = (x, j) => { const l = 78 - j * 1.9 + 12 * (Duo.nz(3, j * 0.4) - 0.5), rr = 598 + j * 1.5 + 12 * (Duo.nz(9, j * 0.4) - 0.5); return x > l && x < rr; };
const aspFarSand = lit => Duo.still('aspSand' + lit, 656, 130, (put, D, W, H) => { const Ra = Duo.ramp(AST_SAND), Rb = Duo.ramp(AST_SUNK); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i - 8, y = AST_MB - 2 + j, li = lit || !aspShade(x, j), R = li ? Ra : Rb, z = 26 / (j + 3), n = Duo.nz((x - 330) * 0.013 * z + 20, z * 3.4 + 4) * 0.55 + Duo.nz((x - 330) * 0.05 * z + 9, z * 10) * 0.45, m = Duo.nz(x * 0.045 + 3, 6) * 7 + 2 > j ? -0.16 : 0; D[j * W + i] = Duo.tone(R, clamp((li ? 0.86 : 0.62) - j * 0.0042 + (n - 0.5) * 0.6 + m, 0, 0.98), x, y, 0.55); } });
// the top in pieces: each its own picture, and the middle of it
function aspBits() { if (Duo._st.aspBits) return Duo._st.aspBits; const src = aspFarMt('top'), N = [[150, 196], [196, 160], [236, 184], [262, 128], [300, 96], [318, 146], [352, 74], [372, 118], [398, 146], [420, 104], [452, 126], [500, 128]], L = N.map(([x, y]) => ({ x, y, c: Object.assign(document.createElement('canvas'), { width: 150, height: 150 }) })), D = src.getContext('2d').getImageData(0, 0, 656, 384).data, ims = L.map(l => l.c.getContext('2d').createImageData(150, 150)); for (let j = 0; j < 384; j++) for (let i = 0; i < 656; i++) { const k = (j * 656 + i) * 4; if (!D[k + 3]) continue; const x = i - 8, y = j - 8; let b = 0, bd = 1e9, b2 = 1e9; for (let n = 0; n < N.length; n++) { const d = Math.hypot(x - N[n][0], y - N[n][1]) + 9 * (Duo.nz(x * 0.07 + n * 9, y * 0.07) - 0.5); if (d < bd) { b2 = bd; bd = d; b = n; } else if (d < b2) b2 = d; } const u = x - N[b][0] + 75, v = y - N[b][1] + 75; if (u < 0 || v < 0 || u > 149 || v > 149) continue; const o = (v * 150 + u) * 4, dk = b2 - bd < 1.8 ? 0.45 : 1; ims[b].data[o] = D[k] * dk; ims[b].data[o + 1] = D[k + 1] * dk; ims[b].data[o + 2] = D[k + 2] * dk; ims[b].data[o + 3] = 255; } L.forEach((l, n) => l.c.getContext('2d').putImageData(ims[n], 0, 0)); return (Duo._st.aspBits = L); }
const aspSlip = T => { const u = T - AST.slide; if (u <= 0) return 0; const e = Math.max(0, u - 0.22); return 5 * Math.min(1, u / 0.14) + 34 * e + 150 * e * e; };
// the ledge again, with the light behind it
// the ledge she watches it from, with the light behind it
const aspLedge = () => Duo.still('aspLedge', AST_WW, 480, (put, D, W, H) => { const src = aspWallStill(-1, 1).getContext('2d').getImageData(0, 0, W, 90).data; for (let i = 0; i < W * 90; i++) if (src[i * 4 + 3]) { const top = i < W || !src[(i - W) * 4 + 3] || (i >= 2 * W && !src[(i - 2 * W) * 4 + 3]), k = top ? 0.92 : 0.4; D[i] = (255 << 24 | (src[i * 4 + 2] * (top ? 0.8 : 0.62)) << 16 | (src[i * 4 + 1] * k * 0.9) << 8 | src[i * 4] * k) >>> 0; } });
function aspFar(q, T) {
  const s = aspSlip(T), sx = -s * 0.965, sy = s * 0.26, open = clamp((s - 8) / 90, 0, 1); q.drawImage(aspFarSky(), -8, -8);
  if (s > 20) { const r = 12 + 8 * open; Duo.cel(q, 'aspSun', T, 12, AST_HX - 40, AST_HY - 40, 80, 80, (x, y) => { const d = Math.hypot(x - AST_SUNX, y - AST_SUNY); return d < r ? Duo.hex('#ffe8a8') : d < r + 2.5 ? Duo.hex('#f6c878') : d < r + 8 + 5 * open && Duo.nz(x * 0.05, y * 0.34) < 0.62 ? Duo.hex('#eaaa68') : 0; }); }
  if (s <= 0) q.drawImage(aspFarMt('hole'), -8, -8); else { const fl = T - AST.fall; if (fl < 0) q.drawImage(aspFarMt('top'), Math.round(-8 + sx), Math.round(-8 + sy)); q.drawImage(aspFarMt('low'), -8, -8); if (fl >= 0) aspTumble(q, fl); }
  const G0 = aspFarSand(0), G1 = aspFarSand(1); q.drawImage(G0, -8, AST_MB - 2);          // the desert, in the mountain's shade; and the light coming down it
  for (let j = 0; j < 122; j++) { const y = AST_MB - 2 + j, w = lerp(AST_HR * 0.8 + j * 0.62, 420, smooth(clamp(open * 2.4 - j / 122 * 1.2, 0, 1))) + 5 * (Duo.nz(j * 0.35, 12) - 0.5), cx = AST_HX - j * 0.16, a = Math.max(-8, Math.round(cx - w)), b = Math.min(648, Math.round(cx + w)); q.drawImage(G1, a + 8, j, b - a, 1, a, y, b - a, 1); }
}
// the top coming down: it goes from the foot up, each piece as what's under it gives, down the face and toward us
function aspTumble(q, fl) {
  fl *= 0.74; const s0 = aspSlip(AST.fall); aspBits().map((b, i) => { const h = clamp((AST_MB - b.y) / 190, 0, 1), d = Math.max(0, fl - 0.42 * h - 0.05 * hash2(i, 3, 7)), run = 150 * (1 - Math.exp(-fl * 1.5)); return { x: b.x - s0 * 0.965 - run + (b.x - 300) * 0.16 * fl, y: b.y + s0 * 0.26 + 46 * fl + 330 * d * d, r: 0.16 * smooth(Math.min(1, fl * 1.6)) + (hash2(i, 4, 7) - 0.62) * 1.5 * d, z: 1 + 0.3 * d, b, h }; }).sort((a, b) => b.h - a.h).forEach(o => { if (o.y > 360) return; q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(o.x), Math.round(o.y)); q.rotate(Math.round(o.r * 24) / 24); q.scale(o.z, o.z); q.drawImage(o.b.c, -75, -75); q.restore(); });
}
// the dust of it, rolling over us; and in the canyon, thinning out. The same bank before and after
const AST_WAVE = 0.5;
function aspWave(q, T) {
  const d = T - AST.after + AST_WAVE; if (d < 0 || d > AST_WAVE + 0.64) return; const B = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
    const i = r * 8 + c, h = [1, 2, 3, 4].map(n => hash2(i, n, 96)), t0 = 0.04 * c + 0.05 * r - 0.03 * h[3], e = 1 - (1 - clamp((d - t0) / 0.24, 0, 1)) ** 2; if (e <= 0) continue;          // it comes in low from the left, one lump over the next, and goes by to the right, the low ones last
    const u = clamp((d - AST_WAVE - 0.012 * r) / (0.62 - 0.04 * r), 0, 1), o = u * u * (2.2 - 1.2 * u); const x = -30 + c * 100 + (r % 2) * 46 + 58 * (h[0] - 0.5) - 70 * (1 - e) + 900 * o, y = lerp(420, 372 - r * 82 + 54 * (h[1] - 0.5), e) + 26 * u * (h[2] - 0.2), z = (60 + 44 * h[2]) * (0.4 + 0.6 * e) * (1 - (c < 2 ? 0.35 : 0.12) * u); if (x - z < 660) B.push([x, y, z, 26 * h[3] - r * 5]); }
  if (!B.length) return;
  Duo.cel(q, 'aspWave', T, T < AST.after ? 15 : 30, -8, -8, AW + 16, AH + 16, null, { paint: g => Duo.billow(g, B, AST_DUST, { light: [0.15, -0.75, 0.42], rough: 0.27, seed: 17, t: T * 0.35, lift: -0.12 }) });
}
function aspFarFront(q, T) {
  const s = aspSlip(T), open = clamp((s - 8) / 90, 0, 1);
  if (s > 0 && T < AST.after) {          // grit and dust off the cut as it goes, and the bank of it where the top comes down
    const u = T - AST.slide, fl = T - AST.fall; for (let i = 0; i < 40; i++) { const t0 = 0.02 + 1.0 * hash2(i, 1, 41), d = u - t0; if (d < 0 || d > 0.9) continue; const x = lerp(140, 500, hash2(i, 2, 41)) - 60 * d, y = aspCutY(x) + 40 * d + 190 * d * d; if (y > AST_MB + 6) continue; Duo.chunk(q, x, y, 1.6 + 4.4 * hash2(i, 3, 41) ** 2, i + Math.round(d * 12) / 2, ['#150a24', '#381a44', '#6c3a5e', '#d8705c', '#ffd890'], i); }
    const L = []; if (u < 1.3) for (let i = 0; i < 15; i++) { const x = 118 + i * 27 - s * 0.7; if (x < 40) continue; L.push([x, aspCutY(x) + 5 + 8 * u, (3 + 9 * hash2(i, 4, 42)) * Math.min(1, u * 3) * (1.15 - u * 0.5), i % 4]); } if (L.length) Duo.cel(q, 'aspSlipD', T, 20, 0, 80, 560, 190, null, { paint: g => Duo.billow(g, L, AST_DUST, { light: [0.4, -0.7, 0.4], rough: 0.45, eat: clamp(u * 0.4 - 0.05, 0, 0.8), seed: 11, t: T }), ph: 0.5 });
    if (fl > 0.14) { const d = fl - 0.14, e = 1 - Math.exp(-d * 2.4), B = []; for (let i = 0; i < 34; i++) { const g = i / 33, rise = 1 - Math.exp(-d * (2.2 + 2 * hash2(i, 6, 43))); B.push([lerp(196, lerp(-60, 420, g), e) + 14 * (hash2(i, 5, 43) - 0.5), AST_MB + 14 - (14 + 78 * Math.sin(g * Math.PI) ** 0.7 * hash2(i, 7, 43)) * rise, (13 + 25 * hash2(i, 8, 43)) * Math.min(1, 0.3 + d * 3), (i % 5) * 6]); } Duo.cel(q, 'aspBank', T, 15, -8, 130, 470, 170, null, { paint: g => Duo.billow(g, B, AST_DUST, { light: [0.62, -0.5, 0.42], rough: 0.36, seed: 21, t: T * 0.5, floor: 296, lift: -0.08 }) }); Duo.debris(q, 170, AST_MB + 14, d, ['#150a24', '#381a44', '#6c3a5e', '#b87a74', '#ffd890'], { n: 20, spread: 190, h: 90, size: 9, seed: 5, stay: 0.4 }); }
  }
  if (open > 0) { q.save(); q.globalAlpha = 0.05 * open; Duo.rect(q, -9, -9, AW + 18, AH + 18, '#f29664'); q.restore(); }
  // the ledge she's on
  q.drawImage(aspLedge(), -8, 281);
}

// ---------------------------------------------------------------- the canyon floor, with the mountain at the end of it. kind: 0 whole, 1 what's left of it, 2 with the hole in it, 3 only the top
const aspVale = kind => Duo.still('aspVale' + kind, 656, 190, (put, D, W, H) => {
  const K = Duo.ramp(AST_SKY), M = Duo.ramp(kind ? AST_MT.slice(1) : AST_HAZE), cx = 322, base = 168, cut = x => 124 + (cx - x) * 0.27, low = kind === 1, top = kind === 3, hole = kind > 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i - 8, y = j - 8; if (y >= base || x < rcLeft(y) + 1 || x > rcRight(y) - 1) continue; const f = y < 0 ? -1 : aspFace(x, y, cx, base, 86, 112, 1), d = Math.hypot(x - cx, y - 126), gone = low && y < cut(x) || top && y >= cut(x); if (top && (gone || f < 0 || d < 14)) continue;
    if (f >= 0 && !gone && !(hole && d < 14)) D[j * W + i] = aspOff(x, y - 1.6, cx, base, 86, 112) || (low && y - cut(x) < 2.5) ? Duo.hex('#ffe0a0') : hole && d < 15.5 ? Duo.hex('#f2b468') : Duo.tone(M, clamp(f * 0.85, 0, 0.99), x, y, 0.5); else D[j * W + i] = d < 14 && hole ? K[11] : d < 16 && low ? K[10] : hole ? aspSkyAt(x, y, cx, 126, base + 24, 0.16) : aspSkyAt(x, y, cx, 104, base);
  }
});

// ---------------------------------------------------------------- how they go down, and lie there
// Its own way of falling, as far as the ground (js/core.js, FALL), or its own pose for lying there, or for one that has neither, low on its legs as it is before it strikes.
// (Anyone small on two legs is tipped over whole by setup, and hasn't one here.) aspDrop: the pose d seconds after its legs go
// aspGround: which of its own attacks it gets ready for with its feet on the ground (a few of them are up out of the picture by then). -1: none
function aspGround(v) { const A = v.art; if (A.photo || !A.poses) return 0; if (v._aspG && v._aspG.A === A) return v._aspG.n; let n = -1; for (let i = 0; i < 6 && n < 0; i++) { const tr = DuoFoe.track(v, i); if (!tr) break; if ([0.3, 0.5, 0.7, 0.85, 1].every(u => { const p = poseAt(tr.K, A.poses, A.rest, (tr.at - 0.12) * u); return Math.abs(p.jy || 0) + Math.abs(p.air || 0) < 26; })) n = i; } v._aspG = { A, n }; return n; }
const AST_DOWN = /lie|lay|ly\d|down|flop|still$|kne|heap|crash|floor|flat$|face|sunk|fallen|fl[3-9]$/i;
function aspFalls(v) {
  const A = v.art, P = A.poses || {}; let F = v._aspF; if (F && F.A === A) return F.K ? F : null; F = v._aspF = { A, K: null, end: 0, at: null }; const own = !A.photo && typeof FALL !== 'undefined' && FALL[v.u.kind], L = own && own.keys || [], n = L.findIndex(k => k[0] >= 0.4 && AST_DOWN.test(k[1] || '') && P[k[1]]);
  if (n > 0 && L[n][0] < 1.5 && L.slice(0, n).every(k => P[k[1] || A.rest])) { F.K = L.slice(0, n + 1).map(k => ({ t: k[0], pose: k[1] || A.rest, in: k[2] || 0, ease: k[3] })); F.end = L[n][0]; F.at = own.at; return F; }
  const to = n > 0 ? L[n][1] : ['fallen', 'down', 'lie', 'kneel', 'daze'].find(k => P[k]); if (to) { F.K = [{ t: 0.04, pose: P.hurt ? 'hurt' : A.rest, in: 0.04 }, { t: 0.4, pose: to, in: 0.34, ease: 'in' }]; F.end = 0.4; return F; }
  const g = aspGround(v), tr = g < 0 ? null : DuoFoe.track(v, g); if (!tr) return null; F.K = tr.K; F.low = tr.at - 0.14; F.end = 0.4; return F;
}
function aspDrop(v, d) { const F = aspFalls(v), A = v.art; if (!F) return null; const s = clamp(d, 0, F.end), p = Object.assign({}, poseAt(F.K, A.poses, A.rest, F.low != null ? F.low * smooth(s / F.end) : s)); if (F.at) try { F.at(Object.create(v), s, p); } catch (e) { F.at = null; } return p; }
(function () {
  if (typeof View === 'undefined') return; const po = View.poseOf; View.poseOf = function (v, t) {
    const r = po.apply(this, arguments), S = Duo.live(), D = S && S.mem && S.mem.aspDown; if (!D || !r || !r.p) return r; const T = t - S.t0, e = D[S.foes.indexOf(v.u)]; if (!e || T < e.t || T > e.up + 0.6 || (v.fallT != null && t >= v.fallT)) return r;
    const F = aspFalls(v), q = F && aspDrop(v, (T - e.t) * clamp(F.end / 0.4, 1.2, 1.8)); if (!q) return r; const k = smooth(clamp((T - e.t) / 0.12, 0, 1)) * (1 - smooth(clamp((T - e.up) / 0.6, 0, 1))), a = Object.assign({}, r.p); for (const c in q) if (typeof q[c] === 'number' && a[c] === undefined) a[c] = 0;
    const p = k < 1 ? poseMix(a, q, k) : q; if (r.p.roll) { p.roll = r.p.roll; p.piv = r.p.piv; } if ('adv' in p) p.adv = 0; r.p = p; r.smear = null; return r;
  };
})();

// pictures and copies made ahead, while the keys are being pressed
const aspHim = () => { const F = typeof View !== 'undefined' && View.F, a = F && F.act, u = a && [a.actor, a.partner].find(x => x && x.kind === 'duelist'); return u ? View.of(u) : null; };
const AST_PREP = [aspTunMap, aspRunSky, aspRunFar, aspRunWall, aspRunLines, aspAbove.half, aspAbove, aspGem, aspRimSky.half, aspRimSky, () => aspWallStill(-1, 1), () => aspWallStill(1, 1), () => aspWallStill(1, 0), () => aspWallStill(-1, 0), () => aspBackWall(1), () => aspBackWall(0), aspGorge.half, aspGorge, aspBeyond.half, aspBeyond, aspTorn, aspClean.half, aspClean, aspFarSky, aspLedge, () => aspFarMt('hole'), () => aspFarMt('top'), () => aspFarMt('low'), () => aspFarSand(0), () => aspFarSand(1), aspBits, () => aspVale(0), () => aspVale(1), () => aspVale(2), () => aspVale(3),
  ...[0, 3, 6, 9].map(n => () => { const v = aspHim(); if (v) for (const s of AST_SLOT.slice(n, n + 3)) for (let k = 1; k < AST_N; k++) aspPart(v, s[1], k); }), ...[['aspPerch', 'cutG'], ['upG', 'thG'], ['aspWait', 'aspPlant']].map(L => () => { const v = aspHim(); if (v) for (const p of L) for (let k = 1; k < AST_N; k++) aspPart(v, p, k); })];

(function () {
  const was = MOVES.arrowstep, P0 = was.pair, X = AST, hit = (at, o) => Object.assign({ at, input: 'press', keys: [] }, o), her = (at, o) => hit(at, Object.assign({ input: 'auto', partner: true }, o));
  const V = S => S.mem.him || View.of(S.a.actor), W = S => S.mem.her || View.of(S.a.partner), E = AST_E, GOLD = '#ffd890';
  // the twelve cuts: [from slot, to slot, who it's for, how long he takes to get there, how long past, his three poses]. Every arrow gets joined to the one five on
  const CUTS = [[0, 5, 1, 0.13, 0.17, 'cutG', 'cut', 'cutF'], [10, 5, 0, 0.12, 0.14, 'thG', 'th', 'swF'], [6, 11, 0, 0.09, 0.2, 'upG', 'up', 'upF'], [11, 4, 1, 0.12, 0.13, 'cutG', 'cut', 'cutF'], [7, 0, 0, 0.11, 0.14, 'thG', 'th', 'swF'], [1, 6, 2, 0.1, 0.11, 'upG', 'up', 'upF'], [3, 8, 0, 0.08, 0.09, 'aspSpin', 'cut', 'swF'], [4, 9, 2, 0.08, 0.08, 'cutG', 'cut', 'cutF'], [9, 2, 1, 0.07, 0.08, 'aspSpin', 'up', 'upF'], [2, 7, 0, 0.07, 0.07, 'thG', 'th', 'swF'], [8, 1, 1, 0.06, 0.07, 'upG', 'up', 'upF'], [10, 3, 2, 0.08, 0.12, 'cutG', 'cut', 'cutF']];
  // when she puts an arrow at each slot
  const LAND = { 0: 5.26, 5: 5.38, 10: 6.1, 6: 6.22, 11: 6.7, 4: 7.42, 7: 7.56, 1: 7.72, 3: 8.7, 8: 8.92, 9: 9.0, 2: 9.18 };
  // her arrows that go through one of them on the way: [when, who]
  const SHOT = [[6.1, 2], [6.7, 2], [8.7, 0], [9.18, 1], [9.42, 0], [9.74, 1]];
  const FOE = { 1: [[26, 2]], 2: [[-70, 0], [74, 5]], 3: [[-74, 0], [78, 6], [8, -24]], 4: [[-84, 0], [86, 6], [-16, -25], [22, 20]], 5: [[-88, 2], [90, 6], [-20, -25], [30, 20], [-34, 18]] }, ABV = { 1: [[0, 6]], 2: [[-46, -6], [46, 8]], 3: [[-60, -10], [60, -2], [2, 26]], 4: [[-62, -22], [60, -14], [-24, 26], [46, 30]], 5: [[-70, -20], [70, -16], [0, -30], [-34, 26], [40, 28]] };
  // (and on the floor again under the dome, in the order they're in from above)
  const DOM = (n, k) => { const o = (ABV[n] || ABV[4])[k] || [0, 0]; return [o[0] * 1.08, o[1] * 0.42 + 3]; };
  const cutOf = c => CUTS[c], span = c => [X.cut[c] - CUTS[c][3], X.cut[c] + CUTS[c][4]];
  // how far along its line cut c is at T: 0 .. 1; quick through the one it's for
  const along = (c, T) => { const [a, b] = span(c), m = CUTS[c][8] || 0.5; return T <= a ? 0 : T >= b ? 1 : T < X.cut[c] ? lerp(0, m, ((T - a) / (X.cut[c] - a)) ** 1.5) : lerp(m, 1, 1 - (1 - (T - X.cut[c]) / (b - X.cut[c])) ** 1.8); };

  function setup(S, A, J) {
    const n = J.n, K = S.K, M = S.mem, v = M.him = View.of(S.a.actor), w9 = M.her = View.of(S.a.partner), P = [], R = [], Q = [], B = M.bodies = {}, one = n === 1; M.hid = []; M.doors = []; M.img = [];
    const at = (T, x, y, e = 'lin', f = false, up = 0) => P.push([T, x, y, e, up, f]), pose = (T, p, i = 0.05, e) => Q.push([T, p, i, e]), away = (a, b) => M.hid.push([a, b]), roll = (a, b, r0, r1, e, pv = 24) => R.push([a, b, r0, r1 == null ? r0 : r1, pv, e]), door = (a, b, p, x, y, flip, shut, n0) => M.doors.push({ a, b, p, x, y, flip, shut, n: n0 });
    // ---- where the enemies stand while he's among them, and in every place after
    J.each((k, L) => { const o = (FOE[n] || FOE[4])[k], h = L.w < 0.3 ? 0.5 : 1; J.add(k, X.ride, { k: 'rest', x: E.x + o[0] * h + (one && L.w < 0.3 ? 30 : 0), y: E.y + o[1], up: 0, roll: 0, hit: false }); });
    // ---- the ride: his feet are on the shaft
    for (let T = X.grab; T < X.field; T += STEP) {
      const g = aspRideAt(T), s = T < X.vault ? 176 : 164, p = aspRidePt(g, s, -5); let x = p[0], y = p[1], up = 0; if (T < X.vault) { const u = smooth(clamp((T - X.grab) / 0.1, 0, 1)); x -= 5; y += 50 + 20 * (1 - u); }          // (hanging: it's his hand that's on it)
      else if (T < X.foot) { const u = (T - X.vault) / (X.foot - X.vault), h = aspRidePt(g, 176, -5); x = lerp(h[0] - 5, p[0], smooth(u)); y = lerp(h[1] + 50, p[1], u) - 176 * u * (1 - u) ** 0.8; } else if (T > X.kick) { const u = T - X.kick, h = aspRidePt(aspRideAt(X.kick), 164, -5); x = h[0] + 40 * u; y = h[1] - 330 * u + 380 * u * u; }
      P.push([T, x, 300, T - STEP < X.grab ? 'cut' : 'lin', 300 - y + up, false]);
    }
    Q.push([0, 'aspRdHang', 0.01]); pose(X.grab, 'aspRdHang', 0.01); pose(X.vault + 0.06, 'aspRdOver', 0.08); pose(X.foot - 0.03, 'aspRdLow', 0.09, 'in'); pose(X.foot + 0.24, 'aspRdA', 0.2, 'io'); pose(X.foot + 0.6, 'aspRdB', 0.26, 'io'); pose(X.foot + 0.86, 'aspRdA', 0.22, 'io'); pose(X.kick - 0.04, 'aspRdC', 0.14); pose(X.kick + 0.05, 'aspRdKick', 0.05, 'in'); pose(X.kick + 0.2, 'aspTuck', 0.08); roll(X.kick + 0.1, X.field, 0, 330, 'io');
    // ---- down on to the arrow, in the middle of them
    const px = E.x + 3, py = E.y + 5; M.px = px; M.py = py; at(X.field, px - 40, py, 'cut', false, 168); at(X.perch, px - 7, py, 'fall', false, 43); roll(X.field, X.perch - 0.04, 330, 720, 'lin'); pose(X.perch, 'aspPerch', 0.05); at(X.swing[0] - 0.02, px - 7, py, 'lin', false, 43);
    // ---- the first two swing at him, one at a time (everything among them is put down in the order it happens: later(when, what))
    const wind = (k, T, o) => { const g = aspGround(J.of(k).v); DuoFoe.act(S, k, T, g < 0 ? 'free' : 'wind', Object.assign({ n: Math.max(0, g) }, o)); };
    const EV = [], later = (T, f) => EV.push([T, EV.length, f]), spot = i => (FOE[n] || FOE[4])[i], show = T => { for (const h of M.hid) if (h[0] < T && h[1] > T) h[1] = T; };
    const strike = (k, T, side, o = {}) => { const i = J.i(k), L = J.of(i), own = DuoFoe.track(L.v, o.n || 0); later(T - 0.7, () => { DuoFoe.face(S, i, T - (o.turn || 0.62), side > 0); DuoFoe.act(S, i, T, 'strike', { n: o.n || 0, lead: o.lead || 0.6 }); }); if (L.w > 0.3 || !own) later(T - 0.12, () => DuoFoe.step(J, i, T - 0.12, { x: J.at(i, T - 0.12).x + side * (o.dx || 24), y: T > X.over ? J.at(i, T - 0.12).y : null, t: 0.12, ease: 'in' })); }, shove = (k, T, dx, o = {}) => later(T, () => { const i = J.i(k); DuoFoe.act(S, i, T, 'free'); if (T < X.over) DuoFoe.shove(J, i, T, { dx, t: o.t || 0.26 }); else { const a = J.at(i, T); J.add(i, T, { k: 'go', t1: T + (o.t || 0.26), x1: a.x + dx * J.of(i).w, y1: a.y, up1: 0, roll1: 0, ease: 'out', arc: 0, then: 'rest', hit: true }); } }), home = (k, T, t = 0.4) => later(T, () => { const i = J.i(k); DuoFoe.step(J, i, T, { x: E.x + spot(i)[0], t }); }), turn = (k, T, to) => DuoFoe.face(S, J.i(k), T, to);
    const image = (t, x, y, p, flip, dir, from) => M.img.push({ t, x, y, p, flip, dir, from }), y5 = E.y + 10;
    J.each(k => DuoFoe.face(S, k, X.ride, spot(k)[0] < 0));
    strike(1, X.swing[0], -1, { dx: 30 }); door(X.swing[0] - 0.1, X.swing[0] - 0.02, 'aspPerch', px - 7, py - 43, false, 1); image(X.swing[0], px - 7, py - 43, 'aspPerch', false, -1, X.swing[0] - 0.1); away(X.swing[0] - 0.1, span(0)[0]);
    // ---- a cut: up out of one arrow, along the floor to the next, through whoever's on the way
    const run = (c, hide = 1) => later(span(c)[0], () => {
      const D = CUTS[c], Q0 = X.cut[c] > X.over ? AST_EA : E, a = aspOn(Q0, D[0]), b = aspOn(Q0, D[1]), dir = b[0] > a[0] ? 1 : -1, [t0, t1] = span(c), T = X.cut[c], who = J.i(D[2]), f = J.at(who, T), flip = dir < 0; show(t0); D[8] = Math.abs(b[0] - a[0]) < 30 ? 0.5 : clamp((f.x - dir * 16 - a[0]) / (b[0] - a[0]), 0.2, 0.8);
      door(t0 - 0.05, t0, D[5], a[0], a[1], flip, 0, D[0]); for (let i = 0; i <= 12; i++) { const t = lerp(t0, t1, i / 12), k = along(c, t); at(t, lerp(a[0], b[0], k), lerp(a[1], b[1], k), i ? 'lin' : 'cut', flip, (c % 3 === 1 ? 9 : 4) * Math.sin(k * Math.PI)); }
      pose(t0, D[5], 0.01); pose(T - 0.005, D[6], Math.min(0.06, D[3] * 0.6), 'in'); pose(T + 0.05, D[7], 0.05); M.bodies[c] = [f.x, f.cy, Math.atan2((b[1] - a[1]) * 0.8, b[0] - a[0]), who]; if (hide) { door(t1, t1 + (c < 5 ? 0.09 : 0.05), D[7], b[0], b[1], flip, 1, D[1]); away(t1, 99); }
    });
    run(0); shove(1, X.cut[0], -26);
    // he steps out of the one he went into and stands there, in front of the next of them
    const wx = E.x + (one ? -58 : -120), wy = y5 + 2, w0 = span(0)[1] + 0.12; later(w0, () => { show(w0); door(w0, w0 + 0.1, 'aspWait', wx, wy, false, 0, 5); at(w0, wx, wy, 'cut', false); at(X.swing[1] - 0.09, wx, wy); pose(w0 - 0.02, 'aspWait', 0.01); door(X.swing[1] - 0.09, X.swing[1] - 0.01, 'aspWait', wx, wy, false, 1, 5); image(X.swing[1], wx, wy, 'aspWait', false, -1, X.swing[1] - 0.09); away(X.swing[1] - 0.09, 99); });
    strike(0, X.swing[1], -1, { dx: one ? 26 : 16, turn: 0.4 }); run(1); shove(0, X.cut[1], -14); turn(0, X.cut[1] + 0.14, true); run(2); shove(0, X.cut[2], 22); if (!one) turn(2, X.cut[2] + 0.1, true);
    // ---- two of them at once, and he isn't between them
    const mx = E.x + 2, my = E.y + 6, T3 = X.rimEnd - 0.02; home(0, 7.2, 0.3); if (!one) home(1, 7.21, 0.3); later(T3, () => { show(T3); at(T3, mx, my, 'cut', false); pose(T3 - 0.01, 'aspPlant', 0.01); at(X.clash - 0.14, mx, my); door(X.clash - 0.14, X.clash - 0.05, 'aspPlant', mx, my, false, 1); image(X.clash, mx, my, 'aspPlant', false, 1, X.clash - 0.14); away(X.clash - 0.14, 99); });
    if (one) strike(0, X.clash, -1, { dx: 22, n: 1, turn: 0.7 }); else for (const [k, s] of [[0, 1], [1, -1]]) { later(X.rimEnd - 0.1, () => { turn(k, X.rimEnd - 0.1, s > 0); wind(J.i(k), X.rimEnd - 0.05 + 0.06 * k, { t: 0.3 }); DuoFoe.act(S, J.i(k), X.clash, 'strike', { n: Math.max(0, aspGround(J.of(k).v)), lead: 0.2 }); }); if (J.of(k).w > 0.3) later(X.clash - 0.14, () => DuoFoe.step(J, k, X.clash - 0.14, { x: E.x - s * 33, t: 0.14, ease: 'in' })); }
    if (one) shove(0, X.clash + 0.02, -8); else { shove(0, X.clash + 0.01, -46, { t: 0.34 }); shove(1, X.clash + 0.01, 46, { t: 0.34 }); }
    // ---- and faster than they can turn
    for (let c = 3; c < 12; c++) { const dir = aspU(CUTS[c][1])[0] > aspU(CUTS[c][0])[0] ? 1 : -1; run(c, c < 11 ? 1 : 0); shove(CUTS[c][2], X.cut[c], dir * (c < 5 ? 20 : 11), { t: 0.16 }); J.each(k => { if ((k + c) % 2 === 0 || c < 5) turn(k, X.cut[c] + 0.07, c % 2 === 0); }); } if (!one) { strike(2, 9.4, 1, { dx: 14, lead: 0.5 }); strike(0, 9.86, 1, { dx: 10, lead: 0.4 }); } else strike(0, 9.6, 1, { dx: 12, lead: 0.4 });
    later(X.over - 0.001, () => J.each(k => { const o = (ABV[n] || ABV[4])[k]; J.add(k, X.over, { k: 'rest', x: AST_EA.x + o[0], y: AST_EA.y + o[1] + 22, up: 0, roll: 0, hit: false }); }));          // (the last of it is seen from above)
    EV.sort((p, q) => p[0] - q[0] || p[1] - q[1]).forEach(e => e[2]());
    M.clash = [mx, my - 26];
    // ---- from above
    const Q3 = aspOn(AST_EA, 3), hx = Q3[0] + 34, hy = Q3[1] + 1; J.each((k, L) => { DuoFoe.act(S, k, X.above, 'free'); DuoFoe.face(S, k, X.above, k % 2 === 0);
      // they find him, get ready, and go for his back; and it shuts on them
      const a = J.at(k, X.above), s = a.x < hx ? 1 : -1; DuoFoe.face(S, k, X.show + 0.1 + 0.08 * k, s > 0); wind(k, X.show + 0.3 + 0.08 * k, { t: 0.55 }); if (aspGround(L.v) >= 0) DuoFoe.act(S, k, X.shut + 0.2, 'strike', { n: aspGround(L.v), lead: 0.42 }); J.add(k, X.close - 0.12 + 0.02 * k, { k: 'go', t1: X.shut, x1: a.x + s * 13 * L.w, y1: a.y + 5 * L.w, up1: 0, roll1: 0, ease: 'in', arc: 0, then: 'rest', hit: false });
      const o = DOM(n, k); DuoFoe.act(S, k, X.shut + 0.03, 'hurt', { k: 1 }); J.add(k, X.floor, { k: 'rest', x: E.x + o[0], y: E.y + o[1], up: 0, roll: 0, hit: false }); wind(k, X.floor, { t: 0.6, shake: 0 }); DuoFoe.act(S, k, X.still, 'hold'); DuoFoe.act(S, k, X.cross, 'hurt', { k: 1 }); });
    show(X.above); at(X.above + 0.36, hx, hy, 'out', false); pose(X.above - 0.01, 'aspLand', 0.01); pose(X.show + 0.3, 'aspUp1', 0.26, 'io'); pose(X.show + 0.56, 'aspStand', 0.2, 'io'); pose(X.sheath - 0.04, 'aspShG', 0.2, 'io'); pose(X.sheath + 0.18, 'aspShA', 0.16, 'io'); pose(X.close, 'aspShB', 0.1, 'in'); at(X.floor - 0.001, hx, hy, 'lin', false);
    // down on the floor again: he walks into the arrow beside him, and they come out of the ground
    const Q4 = aspOn(E, 3); pose(X.floor, 'aspStand', 0.12, 'io'); at(X.floor, Q4[0] + 27, Q4[1] + 1, 'cut', true); at(X.floor + 0.04, Q4[0] + 27, Q4[1] + 1, 'lin', true); at(X.floor + 0.2, Q4[0] + 9, Q4[1] + 1, 'io', true); door(X.floor + 0.17, X.floor + 0.3, 'aspStand', Q4[0] + 7, Q4[1] + 1, true, 1, 3); away(X.floor + 0.17, 99);
    // ---- one of him again, drawn with his arrows by the scene itself from here to where he lands (leapAt, bowAt, lanceAt, aspOutAt, aspSlideX)
    pose(X.climb - 0.02, 'aspCrouch', 0.01); pose(X.climb + 0.06, 'aspCrouch', 0.01); pose(X.climb + 0.24, 'aspUp', 0.16, 'out'); pose(X.climb + 0.44, 'aspUp', 0.05); pose(X.climb + 0.62, 'aspSpin', 0.16, 'io'); pose(X.top - 0.12, 'aspSpin', 0.05); pose(X.top + 0.06, 'aspUp', 0.14, 'out'); pose(X.wings, 'aspUp', 0.05); pose(X.spread - 0.04, 'aspReign', 0.26, 'io'); pose(X.shutUp - 0.02, 'aspReign', 0.05); pose(X.shutUp + 0.2, 'aspTwist', 0.18, 'io'); pose(X.shutUp + 0.3, 'aspTwist', 0.01); pose(X.wound - 0.1, 'aspDart', 0.22, 'io');
    pose(X.peel, 'aspDart', 0.01); pose(X.peel + 0.13, 'aspOpen', 0.12, 'out'); pose(X.peel + 0.44, 'aspOpen', 0.05); pose(X.peel + 0.62, 'aspTuck', 0.16, 'io'); pose(X.clean - 0.06, 'aspOpen', 0.1); pose(X.clean, 'aspLand', 0.01); pose(X.clean + 0.26, 'aspSlide', 0.2, 'io'); pose(X.stop, 'aspLand', 0.24, 'io'); pose(X.rise, 'aspLand', 0.05); pose(X.rise + 0.24, 'aspUp1', 0.22, 'io'); pose(X.rise + 0.44, 'aspStand', 0.18, 'io'); pose(X.sheathe + 0.1, 'aspShG', 0.2, 'io'); pose(X.sheathe + 0.3, 'aspShA', 0.16, 'io'); pose(X.click - 0.05, 'aspShA', 0.05); pose(X.click, 'aspShB', 0.05, 'in');
    P.sort((a, b) => a[0] - b[0]); Q.sort((a, b) => a[0] - b[0]); M.pA = Q;
    // ---- after
    show(X.after); at(X.out, 300, 250, 'cut'); const ax = 262, ay = 264; M.mx = ax; M.my = ay; P.push([X.after, ax + 18, ay + 1, 'cut', 0, false]); pose(X.after, 'aspPlant', 0.01); pose(X.give + 0.62, 'aspWait', 0.2, 'io'); P.sort((a, b) => a[0] - b[0]);
    // ---- the enemies, on the floor of the canyon, as he comes at them; and where he left them
    DIP = [0, 2].map(i => { const L = J.of(n > 2 ? i : 0); return clamp(FLR - (L ? L.hy : 26) * 0.76, 212, 266) - 246; });
    J.each((k, L) => { wind(k, X.chase, { t: 0.5 }); DuoFoe.face(S, k, X.chase, false); J.carry(k, X.chase, T => { const f = foeBy(S, k, T); return { x: f.x, y: FLR, up: Math.max(0, f.up), roll: 0, air: false, hurt: f.met ? 1 : 0 }; }); const o = { 1: [0], 2: [-52, 56], 3: [-92, 4, 96], 4: [-120, -40, 44, 124], 5: [-132, -66, 2, 70, 136] }[n] || [0], x0 = 326 + (o[k] || 0), y0 = 284 + (k % 2 ? 12 : 0); J.add(k, X.drop, { k: 'rest', x: x0, y: y0, up: 0, roll: 0, hit: false }); DuoFoe.act(S, k, X.drop, 'hold'); DuoFoe.face(S, k, X.drop, false);
      // the last of it throws every one of them up off the ground, and down again. Nobody gets up: when the dust's gone by they're lying in their own places, and only then, slowly
      const tf = X.last + 0.04 * k, low = L.w < 0.7 || L.lie === 0, m = x0 < 312 ? -1 : 1, H = 62 * L.w ** 1.4, flat = Math.max(0, L.piv - 13), up = X.give + 0.6 + 0.05 * k; M.aspDown = M.aspDown || []; if (low) M.aspDown[k] = { t: tf + (L.w < 0.7 ? 0.06 : 0.24), up };
      DuoFoe.act(S, k, tf, 'hurt', { k: 1 }); J.carry(k, tf, T => { const d = T - tf, u = clamp(d / 0.44, 0, 1), b = clamp((d - 0.44) / 0.14, 0, 1), l = low ? 0 : smooth(clamp((d - 0.04) / 0.4, 0, 1)); return { x: x0 + m * (26 * u + 8 * (1 - (1 - b) ** 2)) * L.w, y: y0, up: 4 * H * u * (1 - u) + 22 * L.w * b * (1 - b) - flat * l, roll: low ? m * 24 * Math.sin(u * Math.PI) : -84 * l, air: d < 0.58, hurt: 1 }; });
      J.carry(k, X.after, T => { const e = smooth(clamp((T - up) / 0.6, 0, 1)); return { x: L.x, y: L.y, up: low ? 0 : -flat * (1 - e) + 0.8 * (1 - e) * Math.sin(T * 2.6 + k), roll: low ? 0 : -84 * (1 - e), air: false, hurt: 1 - e }; }); J.add(k, up + 0.62, { k: 'rest', x: L.x, y: L.y, up: 0, roll: 0, hit: false }); DuoFoe.act(S, k, X.after, 'hurt', { k: 1 }); DuoFoe.act(S, k, up, 'free', { blend: 0.6 }); });
    K.turns = { actor: R, partner: M.R2 = [[X.field, X.above, 13, 13, 22], [X.haul, X.full, 0, -40, 1, 'io'], [X.full, X.go, -40, -44, 1], [X.go, X.go + 0.12, -44, 0, 1, 'out']] };
    // ---- her: alone in the canyon; up on the rim; on the ledge, watching; under the row of him; with her whole weight on the string; and after
    const Z = [[0, 316, 262, 'lin', 0, false], [X.ride, 316, 262, 'lin', 0, false], [X.ride + 0.02, 150, 268, 'cut', 0, false]];
    for (let T = X.bow; T < X.go; T += STEP * 2) { const b = bowAt(T); Z.push([T, b.hx - herd(T), lerp(b.hy + 22, 268, b.k), T === X.bow ? 'cut' : 'lin', 0, false]); } Z.push([X.go, AST_GN[0] + 6, 268, 'lin', 0, false], [X.go + 0.1, AST_GN[0] - 26, 268, 'out', 0, false], [X.hole, 94, 292, 'cut', 0, false], [X.after - 0.01, 94, 292, 'lin', 0, false], [X.after, ax - 20, ay, 'cut', 0, true], [99, ax - 20, ay, 'lin', 0, true]);
    return { actor: P, partner: Z };
  }
  // ---------------------------------------------------------------- where he is once he's the arrow
  const herd = T => lerp(15, -6, bowAt(T).k), ease3 = u => 1 - (1 - clamp(u, 0, 1)) ** 3;
  // up over the canyon: where his feet would be, and how far he's turned (degrees). He leans into it as the wings go up; they beat down and lift him, and he goes over backwards
  // till he's pointing back the way he came, and drops
  const FOLD = 0.32, leapAt = (S, T) => { const k = T - X.shutUp, e = smooth(clamp((k - 0.05) / (X.wound - X.shutUp - 0.13), 0, 1)), up = clamp(k / 0.3, 0, 1), dive = clamp((k - 0.26) / (X.wound - X.shutUp - 0.26), 0, 1) ** 1.6; return { x: AST_UX - 28 * dive, y: aspUpY(T) + 25 + 1.6 * Math.sin((T - X.spread) * 3) * (1 - dive) + (k > -0.2 && k < 0.06 ? 6 * Math.sin((k + 0.2) / 0.26 * Math.PI) : 0) - 14 * Math.sin(up * Math.PI) + 48 * dive, roll: 8 * smooth(clamp((k + 0.2) / 0.18, 0, 1)) - 130 * e }; };
  // the string: where it's held. It lies slack over the ledge by her feet; once he's gone over she picks it up (sag), it gives under him as he lands on it, and then she hauls it back, in two goes. (hx, hy: where her hands work)
  const AIM = Math.atan2(AST_VP[1] - AST_GN[1] + 8, AST_VP[0] - AST_GN[0]);
  const bowAt = T => { const u = clamp((T - X.haul) / (X.full - X.haul), 0, 1), k = 0.46 * smooth(clamp(u / 0.46, 0, 1)) + 0.54 * smooth(clamp((u - 0.5) / 0.5, 0, 1)), h = smooth(clamp((T - X.nock + 0.28) / 0.24, 0, 1)), c = T - X.nock, dip = c > 0 ? 13 * Math.exp(-c * 7) * Math.sin(c * 21) : 0, st = T > X.full ? 1.6 * (T - X.full) : 0; const hx = lerp(204, AST_GN[0], k) - dip * 0.8 - st, hy = lerp(244, AST_GN[1], k) + dip * 0.6 + st * 0.4; return { x: hx + 4 * (1 - h), y: hy + 21 * (1 - h), hx, hy, p: lerp(0.12, 1, k) * h + dip * 0.015, k, sag: 1 - h }; };
  // his point, on the way down the canyon
  const FLR = 292; let DIP = [0, 0];          // (the ground they stand on there; and how far down his point goes for the body of each we see him go through)
  const lanceAt = T => { const d = Math.max(0, T - X.chase); let j = 0, y = 0, b = 0; for (const t of X.thru) if (T > t) j += 16 * Math.min(1, (T - t) / 0.04) * Math.exp(-(T - t) * 9); [X.thru[0], X.thru[2]].forEach((t, i) => { const w = smooth(clamp((T - t + 0.44) / 0.36, 0, 1)) * (1 - smooth(clamp((T - t - 0.1) / 0.26, 0, 1))); b += 44 * w; y += DIP[i] * w; }); return { x: lerp(210, 412, 1 - Math.exp(-d * 5.5)) + 9 * Math.sin(T * 2.3) - j - b, y: 246 + y + 3 * Math.sin(T * 4.1) + 0.8 * Math.sin(T * 47), a: (-3 + 1.6 * Math.sin(T * 3.3)) * D2R }; };
  // whoever's in his way down the canyon: when each of them is gone through. With only one or two there, the first is knocked on ahead of him and met again
  const HELD = 0.07, metBy = (n, k) => (n === 1 ? X.thru : n === 2 && k === 0 ? [X.thru[0], X.thru[2]] : [X.thru[k % 3] + (k > 2 ? 0.05 : 0)]);
  // where that one is, from the side: coming at him; on his point, for a moment; then up off it, over and away behind him (a big one's shoved aside, leaning), or on ahead.
  // e: seconds since he last went into it (under 0: not yet)
  const foeBy = (S, k, T) => {
    const L = S.J.of(k), M = metBy(S.J.n, k), big = L.w < 0.7, x = lanceAt(T).x - 8, i = M.filter(t => T >= t).length, t = M[i - 1], g = L.v && L.v.art && L.v.art.planted; if (!i) return { x: x + aspFlown(M[0]) - aspFlown(T), up: 0, roll: 0, big, e: T - M[0], met: 0 };
    const e = T - t, m = e - HELD, lift = big ? 0 : 5 * Math.min(1, e / HELD); if (m < 0) return { x: x + 2.4 * Math.sin(T * 130), up: lift, roll: big ? 5 * e / HELD : 0, big, e, met: 1 };
    if (i < M.length) { const u = m / (M[i] - t - HELD), s = Math.sin(u * Math.PI); return { x: x + (big ? 120 : 230) * s ** 0.8, up: big ? 0 : 5 + 62 * s, roll: big ? 5 : 360 * u, big, e, met: 1 }; }
    return { x: x - 0.8 * (aspFlown(T) - aspFlown(t + HELD)), up: big ? 0 : 5 + 500 * m - 560 * m * m, roll: big ? 5 + 5 * Math.min(1, m / 0.12) : 5 + 560 * m, big, e, met: 1, g };
  };
  // and from right behind him: down the line ahead of him, and then past us. z: how far off (1.28: on his point), or null
  const foeDeep = (S, k, T) => {
    const L = S.J.of(k), M = metBy(S.J.n, k), big = L.w < 0.7, i = M.filter(t => T >= t).length, t = M[i - 1], s = k === (S.J.n === 1 ? 0 : 1) ? -1 : 1, X0 = s < 0 ? -20 : 32, H0 = big ? 66 : 54; if (!i) return { z: 1.28 + 9 * (M[0] - T), x: X0, h: H0, roll: 0, big };
    const m = T - t - HELD; if (m < 0) return { z: 1.28, x: X0 + 2 * Math.sin(T * 130), h: H0 - 4, roll: 0, big, met: 1 }; if (i < M.length) { const u = m / (M[i] - t - HELD), w = Math.sin(u * Math.PI); return { z: 1.28 + 2.4 * w, x: X0 * (1 - 0.6 * w), h: H0 - (big ? 0 : 60 * w), roll: big ? 0 : 360 * u, big, met: 1 }; }
    const z = 1.28 - 4 * m; return z < 0.24 ? null : { z, x: X0 + s * 330 * m, h: H0 - (big ? 0 : 200 * m), roll: big ? 6 * s : s * 520 * m, big, met: 1 };
  };
  const inField = T => T >= X.field && T < X.rim || T >= X.rimEnd && T < X.over, inOver = T => T >= X.over && T < X.above + 0.1 || T >= X.floor && T < X.climb, OVZ = 1.22;          // (OVZ: how much nearer us he is from above than they are)

  // ---------------------------------------------------------------- her arrows, and what's standing in the ground
  const FLY = 0.16, landAt = n => LAND[n] + (SHOT.some(s => s[0] === LAND[n]) ? 0.05 : 0);
  const LOOSE = [...Object.values(LAND), ...SHOT.map(s => s[0]).filter(t => !Object.values(LAND).includes(t))].map(t => t - FLY).sort((a, b) => a - b);
  const herPoses = () => [[0, 'ready', 0.01], [1.7, 'nock', 0.14], [1.95, 'full', 0.2, 'out'], [X.loose, 'loose', 0.03, 'in'], [X.loose + 0.08, 'looseF', 0.08], [X.field - 0.02, 'nock', 0.01],
    ...LOOSE.flatMap((t, i) => { const g = i ? t - LOOSE[i - 1] : 9; return [...(g > 0.45 ? [[t - 0.34, 'nock', 0.08]] : []), [t - Math.min(0.12, g * 0.4), 'full', Math.min(0.1, g * 0.3), 'out'], [t + 0.005, 'loose', 0.02, 'in'], ...((LOOSE[i + 1] || 99) - t > 0.3 ? [[t + 0.12, 'looseF', 0.08]] : [])]; }),
    [X.above - 0.02, 'looseF', 0.1], [X.bow - 0.01, 'pcWatch', 0.01], [X.pass - 0.14, 'pcWatch', 0.01], [X.pass - 0.02, 'aspLow', 0.1, 'out'], [X.nock - 0.27, 'aspLow', 0.02], [X.nock - 0.04, 'aspH0', 0.2, 'io'], [X.haul + 0.06, 'aspH0', 0.1], [X.haul + 0.34, 'aspH1', 0.24, 'io'], [X.full, 'aspH2', 0.26, 'io'], [X.go, 'aspH2', 0.05], [X.go + 0.05, 'aspH3', 0.05, 'in'], [X.hole, 'aspDrop', 0.01], [X.after - 0.42, 'aspDrop', 0.1], [X.after - 0.3, 'vsShield63', 0.12], [X.after, 'aspTurn', 0.01], [X.give + 0.34, 'aspGet', 0.12, 'out'], [X.give + 0.68, 'aspGot', 0.16, 'io']];
  const slotMid = n => ({ y: T => (inField(T) ? aspOn(E, n)[1] : -60), draw(q, T, S) {
    const e = T - landAt(n); if (!inField(T) || e < 0) return; const p = aspOn(E, n); let g = 0; for (const d of S.mem.doors) if (d.n === n && T >= d.a - 0.05 && T < d.b + 0.12) g = 1;
    if (e < 0.45) Duo.debris(q, p[0], p[1] + 1, e, AST_CHIP, { n: 7, spread: 40, h: 30, size: 3.4, seed: n + 500, stay: 0.02 }); aspPlanted(q, E, n, e, { glow: g });
  } });
  // him on his way into an arrow or out of one; and what's left standing there
  const doorMid = j => { const cur = (T, S) => (S.mem.doors ? S.mem.doors.filter(d => T >= d.a && T < d.b)[j] : null); return { y: (T, S) => { const d = (inField(T) || inOver(T)) && cur(T, S); return d ? (d.p === 'aspPerch' ? S.mem.py : d.y) + 0.5 : -60; }, draw(q, T, S) { const d = (inField(T) || inOver(T)) && cur(T, S); if (!d) return; const k = clamp((T - d.a) / (d.b - d.a), 0, 1); aspStep(q, V(S), d.p, d.x, d.y, d.shut ? 1 - k : k, d.flip, T >= X.over && T < X.floor ? OVZ : 1); } }; };
  const shadeMid = j => ({ y: (T, S) => { const m = S.mem.img && S.mem.img[j]; return m && inField(T) && T >= m.from && T < m.t + 0.42 ? (m.p === 'aspPerch' ? S.mem.py : m.y) + 0.4 : -60; }, draw(q, T, S) { const m = S.mem.img && S.mem.img[j]; if (m && inField(T) && T >= m.from && T < m.t + 0.42) aspShade0(q, V(S), m.p, m.x, m.y, m.flip, T - m.t, m.dir); } });
  // the one he came in on: it stands in the middle of them till one of them breaks it
  const rodMid = { y: (T, S) => (inField(T) && S.mem.py ? S.mem.py : -60), draw(q, T, S) {
    if (T < X.field || T > X.swing[0] + 0.02) return; const x = S.mem.px, y = S.mem.py, a = 81 * D2R, e = T - X.stick, at = t => { const m = Math.max(0, X.stick - t) * 1900; return [x + 1 - Math.cos(a - 0.4) * m, y + 5 - Math.sin(a - 0.4) * m]; };
    if (e < 0) { const p = at(T); aspTail(q, [0, 0.015, 0.03, 0.05, 0.07].map(k => at(T - k)), 5, AST_V5); aspArrow(q, p[0], p[1], a - 0.4, { s: 1.5, v: 1 }); return; }
    Duo.debris(q, x, y + 1, e, AST_CHIP, { n: 16, spread: 96, h: 64, size: 5, seed: 77, stay: 0.1 }); const b = T - X.perch, w = a + (0.2 * Math.sin(e * 52) * Math.exp(-e * 9)) + (b > 0 ? 0.13 * Math.sin(b * 34) * Math.exp(-b * 7) : 0);
    q.save(); q.beginPath(); q.rect(-20, -20, AW + 40, y + 21.5); q.clip(); aspArrow(q, x + 1 + Math.cos(w) * 5, y + Math.sin(w) * 5, w, { s: 1.5 }); q.restore(); Duo.rect(q, x - 6, y + 1, 12, 2, '#4c1e30'); Duo.rect(q, x - 4, y + 1, 7, 1, '#cc7048');
  } };
  // the light round him, so he's never lost among them
  const himMid = { y: (T, S) => (inField(T) && !S.mem.hid.some(h => T >= h[0] && T < h[1]) ? V(S).y - 0.6 : -60), draw(q, T, S) { if (!inField(T) || S.mem.hid.some(h => T >= h[0] && T < h[1])) return; const v = V(S); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1]]) Duo.shape(q, v, '#7a48e4', { dx, dy }); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) Duo.shape(q, v, '#d8bcff', { dx, dy }); } };
  // the floor breaking under the two that hit each other: it stands up behind them, so they're seen going into it
  const crashMid = { y: T => (T >= X.clash && T < X.clash + 0.8 ? E.y - 3 : -60), draw(q, T, S) { const d = T - X.clash; if (!inField(T) || d < 0 || d > 0.8 || !S.mem.clash) return; aspCrash(q, S.mem.clash[0], E.y + 5, d, 0); aspCrash(q, S.mem.clash[0], E.y + 3, d, 1); } };
  function shots(q, T, S) {
    if (!inField(T)) return; for (const n in LAND) { const t = LAND[n], sh = SHOT.find(s => s[0] === t), p = aspOn(E, +n); if (sh) continue; if (T >= t - FLY && T < t) aspShot(q, p[0], p[1] - 3, T - t, FLY); }
    SHOT.forEach(([t, who], i) => { if (T < t - FLY || T > t + 0.09) return; const b = S.J.body(who, t), n = Object.keys(LAND).find(k => LAND[k] === t), g = n ? aspOn(E, +n) : [b[0] + 44, E.y + 14]; if (T < t) { aspShot(q, b[0], b[1], T - t, FLY); return; } if (T < t + 0.05) { const u = (T - t) / 0.05, p = [lerp(b[0], g[0], u), lerp(b[1], g[1], u)], a = Math.atan2(g[1] - b[1], g[0] - b[0]); aspTail(q, [0, 20, 44, 72].map(m => [p[0] - Math.cos(a) * m, p[1] - Math.sin(a) * m]), 4.4, AST_G5); aspArrow(q, p[0], p[1], a, { s: 1.45 }); } });
  }
  // from beside her, a mile up the canyon
  function well(q, T, S) {
    q.drawImage(aspGorge(), -8, -8); aspAnts(q, T, { foes: S.foes.map((u, i) => { const o = (FOE[S.J.n] || FOE[4])[i]; return o && !u.down ? [o[0] / E.rx, o[1] / E.ry] : null; }).filter(Boolean), lines: CUTS.slice(0, 3).map((D, c) => [aspU(D[0]), aspU(D[1]), along(c, T)]), up: Object.keys(LAND).filter(n => T >= LAND[n]).map(n => aspU(+n)) });
  }
  function wellFront(q, T) { for (const n in LAND) { const t = LAND[n], c = aspU(+n); if (T >= X.rim && T >= t - FLY && T < t) aspAway(q, AST_FAR[0] + c[0] * 17, AST_FAR[1] + c[1] * 4, T - t, FLY); } }
  // what a cut looks like on whoever it's for, and what the last two of them swing at nothing
  function hits(q, T, S) {
    const M = S.mem, sw = (t, x, y, s, R) => aspSwipe(q, x, y, s, T - t, R);
    if (S.J.n > 1) { const f = S.J.at(2, 9.4), g = S.J.at(0, 9.86); sw(9.4, f.x + 26, f.cy, 1, 42); sw(9.86, g.x + 26, g.cy, 1, 42); }
    X.cut.forEach((t, c) => { const b = M.bodies[c]; if (b && T >= t && T < t + 0.32) aspHit(q, b[0], b[1], T - t, b[2], AST_V5, c < 3 ? 1.5 : 1.25, c + 1); });
    SHOT.forEach(([t, who], i) => { if (T >= t && T < t + 0.32) { const b = S.J.body(who, t); aspHit(q, b[0], b[1], T - t, 0.55, AST_G5, 1, i + 30); } });
  }
  function fightFront(q, T, S) {
    const M = S.mem; shots(q, T, S);
    // what they swing, going through where he was
    const sw = (t, x, y, s, R) => aspSwipe(q, x, y, s, T - t, R); sw(X.swing[0], M.px + 6, M.py - 48, -1, 46); { const m = M.img[1]; if (m) sw(X.swing[1], m.x + 12, m.y - 26, -1, 44); } sw(X.clash, M.clash[0] + 26, M.clash[1], -1, 48); if (S.J.n > 1) sw(X.clash, M.clash[0] - 26, M.clash[1], 1, 48);
    // the arrow he'd been standing on
    { const d = T - X.swing[0]; if (d >= 0 && d < 0.6) for (let i = 0; i < 9; i++) { const a = Math.PI + (hash2(i, 1, 57) - 0.35) * 2, sp = 90 + 190 * hash2(i, 2, 57), L = 5 + 13 * hash2(i, 3, 57), t = a + d * 14 * (i % 2 ? 1 : -1), x = M.px + Math.cos(a) * sp * d, y = M.py - 8 - 38 * (i / 9) + Math.sin(a) * sp * d - 60 * d + 420 * d * d; if (y > M.py + 4) continue; const c = Math.cos(t), s = Math.sin(t), g = i > 6; Duo.poly(q, [[x - c * L - s * 2.6, y - s * L + c * 2.6], [x + c * L - s * 2.6, y + s * L + c * 2.6], [x + c * L + s * 2.6, y + s * L - c * 2.6], [x - c * L + s * 2.6, y - s * L - c * 2.6]], '#120a1e'); Duo.poly(q, [[x - c * (L - 1) - s * 1.4, y - s * (L - 1) + c * 1.4], [x + c * (L - 1) - s * 1.4, y + s * (L - 1) + c * 1.4], [x + c * (L - 1) + s * 1.4, y + s * (L - 1) - c * 1.4], [x - c * (L - 1) + s * 1.4, y - s * (L - 1) - c * 1.4]], g ? AST_G[4] : AST_WOOD[3]); } }
    hits(q, T, S);
    // the two of them hitting each other
    { const d = T - X.clash; if (d >= 0 && d < 0.8) { const [x, y] = M.clash; aspCrash(q, x, E.y + 11, d, 2); Duo.debris(q, x, E.y + 8, d, AST_CHIP, { n: 16, spread: 150, h: 70, size: 5, seed: 53, stay: 0.1 }); } }
  }

  // ---------------------------------------------------------------- from above
  function above(q, T, S) {
    q.drawImage(aspAbove(), -8, -8); const A = AST_EA; for (let n = 0; n < 12; n++) { const p = aspOn(A, n); Duo.poly(q, [[p[0], p[1] - 1.5], [p[0] + 40, p[1] + 3], [p[0] + 41, p[1] + 6], [p[0], p[1] + 2]], '#5c2a46'); }
    for (const u of S.foes.concat([S.a.actor])) { const v = View.of(u), o = PairScene.posAt(u, T + S.t0); if (o && v && v.st) DuoFoe.shadow(q, v.st, o.x, o.y - 1, { dx: 1.1, dy: 0.12, col: '#40203e', a: 0.62 }); }
    for (let c = 0; c < 12; c++) { const D = CUTS[c], tp = X.show + 0.08 + c * 0.055, h = Math.max(0, 1 - Math.abs(T - tp) / 0.13), k = c < 6 ? 1 : along(c, T), nw = c < 6 ? 0 : clamp(1 - (T - X.cut[c]) * 2.2, 0, 1); if (k > 0.01) aspBand(q, A, D[0], D[1], 0, k, { w: 0.032 * (1 + 0.5 * h + 0.7 * nw), hot: Math.max(h, nw, T > X.show ? 0.2 : 0.13), up: 1 }); }
    for (let n = 0; n < 12; n++) { let g = 0; for (const d of S.mem.doors) if (d.n === n && T >= d.a - 0.05 && T < d.b + 0.12) g = 1; aspPlanted(q, A, n, 9, { s: 1.2, a: aspStick(n) - 0.25, glow: g }); }
  }
  // him from up there: over everyone, dark, with the light of it all round his edges. And at the end of each cut, for a moment after he's gone into the arrow, the violet of him still in its last pose
  function himOver(q, T, S) {
    const v = V(S), M = S.mem; for (let c = 5; c < 11; c++) { const D = CUTS[c], t1 = span(c)[1], d = T - t1 - 0.1; if (t1 < X.over || d < -0.1 || d > 0.42) continue; const p = aspOn(AST_EA, D[1]), f = aspOn(AST_EA, D[0])[0] > p[0]; q.save(); q.translate(p[0], p[1]); q.scale(OVZ, OVZ); aspShade0(q, v, D[7], 0, 0, f, d, f ? -1 : 1); q.restore(); }
    if (M.hid.some(h => T >= h[0] && T < h[1])) return; const o = Duo.at(S, 'actor', T); if (!o) return; const E1 = '#ecdcff'; aspHimAt(q, S, v, T, o.x, o.y - (o.up || 0), { name: 'over', fps: 60, flip: o.flip, sc: OVZ, dir: T < X.above + 0.2 ? 178 : 100, amp: 8, len: 1.2, rim: [[-2, 0, '#120828'], [2, 0, '#120828'], [0, -2, '#120828'], [0, 2, '#120828'], [-1, 0, E1], [1, 0, E1], [0, -1, E1]] });
  }
  function aboveFront(q, T, S) {
    if (T < X.close + 0.1) himOver(q, T, S); if (T < X.above + 0.35) { SHOT.forEach(([t, who], i) => { const u = 1 + (T - t) / FLY; if (t < X.over || u < 0 || u > 1.3) return; const b = S.J.body(who, t), at = m => { const w = Math.max(0, m); return [lerp(b[0] - 330, b[0], w), lerp(b[1] - 260, b[1], w)]; }, p = at(u), a = Math.atan2(260, 330); aspTail(q, [u, u - 0.1, u - 0.2, u - 0.32, u - 0.46].map(at), 4.6, AST_G5); aspArrow(q, p[0], p[1], a, { s: 1.45 }); }); hits(q, T, S); }
    const c = T - X.close, b = T - X.shut - 0.12; if (c < 0) return; aspStar(q, c, b); if (c > 0.2 && b < 0.04) for (const u of S.foes) { const v = View.of(u); Duo.shape(q, v, '#d8bcff', { dx: -1, dy: -1 }); Duo.shape(q, v, b > -0.06 ? '#120828' : '#2a1262', {}); }
    // his sword going home, and the light off it
    if (c >= 0.1) himOver(q, T, S);
  }

  // ---------------------------------------------------------------- the ride
  function rideBack(q, S, T) { aspRideBack(q, T); aspGroove(q, S, T); }
  function rideFront(q, S, T) {
    const v = V(S), g = aspRideAt(T), o = Duo.at(S, 'actor', T), him = () => aspHimAt(q, S, v, T, o.x, o.y - o.up, { name: 'ride', rim: [[1, 0, GOLD], [0, -1, GOLD]], amp: 13, dir: T < X.vault ? 168 : 180, len: 1.6 }); aspGusts(q, T, 7, ['#dca06a', '#f6c878', '#8c5a80'], 1, 3);
    const e = T - X.ride, G = Object.assign({}, g, { x: g.x - 420 * Math.max(0, 1 - e / 0.16) ** 2 }); if (T >= X.grab && T < X.vault + 0.03) him(); aspBigArrow(q, T, G); if (T >= X.vault + 0.03) him();
    if (T >= X.grab && T < X.vault) { const h = aspRidePt(g, 176, -7); Duo.rect(q, h[0] - 4, h[1] - 1, 8, 6, '#120a1e'); Duo.rect(q, h[0] - 3, h[1], 6, 4, '#2e2456'); Duo.rect(q, h[0] - 3, h[1], 6, 1, '#807ab8'); }          // (his glove, over the shaft)
    aspGusts(q, T, 5, ['#fff0c0', '#ffd890'], 1.5, 9); for (let i = 0; i < 3; i++) { const P = 0.74, k = T / P + i / 3 + 0.2 * hash2(i, 1, 58), c = Math.floor(k), u = k - c; if (hash2(c, i, 58) > 0.5) aspPillar(q, 760 - 1500 * u * 1.1, 74 + 60 * hash2(c, i, 59), c * 3 + i); }
  }

  // ---------------------------------------------------------------- up out of the canyon, the twelve arrows open behind his back, and shut round him
  const shoulder = (x, y, roll) => aspPt(-2, -25, x, y, roll, false);
  const wingOpen = T => { const d = T - X.spread, k = T - X.shutUp; return 0.8 + 0.2 * ease3(d / 0.3) + (k > -0.2 ? 0.1 * smooth(clamp((k + 0.2) / 0.16, 0, 1)) : 0); };
  const wingFlap = T => { const d = T - X.spread, k = T - X.shutUp; return -0.55 * Math.sin(clamp(d / 0.36, 0, 1) * Math.PI) + 0.12 * Math.sin(Math.max(0, d) * 5) - (k > -0.24 ? 0.95 * smooth(clamp((k + 0.24) / 0.2, 0, 1)) : 0); };
  const silkOf = T => ease3((T - X.spread + 0.04) / 0.24);
  // from going round him to standing open behind him: each goes over end to end on its way to its own place
  function toWings(q, c, T) {
    const L = Array.from({ length: 12 }, (_, i) => Object.assign({ i }, aspUpOne(i, X.wings))), side = m => L.filter(o => (Math.cos(o.f) >= 0 ? 1 : -1) === m).sort((a, b) => Math.abs(Math.cos(a.f)) - Math.abs(Math.cos(b.f))), Z = []; for (const m of [-1, 1]) side(m).forEach((o, j) => Z.push([o.i, m, Math.min(5, j)]));
    for (const [i, m, j] of Z.sort((a, b) => b[2] - a[2])) { const u = smooth(clamp((T - X.wings - 0.022 * j) / (X.spread - X.wings - 0.11), 0, 1)), o = aspUpOne(i, lerp(T, X.wings, 0)), w = aspWingAt(c[0], c[1], m, j, { open: 0.8, flap: 0 }), s0 = 1.75, s1 = AST_WS * AST_WL[j] / 34 * 0.92 * lerp(0.75, 1, 0.8), x0 = o.x - Math.cos(o.a) * 17 * s0, y0 = o.y - Math.sin(o.a) * 17 * s0, x1 = (w.hx + w.tx) / 2, y1 = (w.hy + w.ty) / 2, k = Math.sin(u * Math.PI); let da = w.a - o.a; da = ((da % TAU) + TAU + Math.PI) % TAU - Math.PI; if (da * m < 0) da += m * TAU; const a = o.a + da * u, s = lerp(s0, s1, u), l = lerp(34, 34 / 0.92, u) * s, x = lerp(x0, x1, u) + Math.cos(w.al) * 26 * k, y = lerp(y0, y1, u) + Math.sin(w.al) * 26 * k; aspArrow(q, x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2, a, { s, L: lerp(34, 34 / 0.92, u), v: i % 3 ? 1 : 0 }); }
  }
  function climbFront(q, S, T) {
    const v = V(S), P = leapAt(S, T), c = shoulder(P.x, P.y, P.roll), RM = [...(T < X.top ? [[-2, 0, '#7a48e4'], [2, 0, '#7a48e4'], [0, -2, '#7a48e4']] : []), [-1, 0, GOLD], [0, -1, GOLD], [1, 0, T > X.top ? GOLD : '#d8bcff']], him = o => aspHimAt(q, S, v, T, P.x, P.y, Object.assign({ name: 'leap', dir: T < X.wings ? 90 : 90 + 34 * smooth(clamp((T - X.wings) / 0.4, 0, 1)), amp: T < X.wings ? 10 : 7, len: 1.6, roll: P.roll * D2R, rim: RM }, o)); if (T >= X.climb && T < X.top + 0.8) aspUpGrit(q, T);
    if (T < X.wings) { aspRope(q, T, false); aspRise12(q, T, false); him(); aspRope(q, T, true); aspRise12(q, T, true); return; }
    if (T < X.spread) { aspRope(q, T, false); toWings(q, c, T); him(); return; }
    // they shut on him (sh); then the twelve of them are wound up tight, and drawn out behind him, and the blades of its head come out (w)
    const sh = clamp((T - X.shutUp) / FOLD, 0, 1), u = clamp((T - X.shutUp - FOLD) / (X.wound - X.shutUp - FOLD), 0, 1), w = u * u * (3 - 2 * u), b = aspEdge(v, 'aspDart'), tip = aspPt(b.tx, b.ty, P.x, P.y, P.roll, false), a = (b.a + P.roll) * D2R, d = T - X.wound, hd = smooth(clamp((sh - 0.8) / 0.2 * 0.2 + u * 0.9, 0, 1));
    // and he's away with it: over on his point and back past us, down the canyon the way he came
    if (d > 0) { const k = clamp((T - X.wound - 0.1) / (X.bow - X.wound - 0.1), 0, 1), A = a - 0.16 * k, Z = 1 + 1.35 * k ** 2.4, D = -34 * Math.sin(clamp(d / 0.14, 0, 1) * Math.PI) * 0.4 + 640 * k ** 2.2; aspLanceHim(q, S, v, T, tip[0] + Math.cos(A) * D, tip[1] + Math.sin(A) * D, A, { z: Z, fl: true, spin: -3.2 - d * 13, hot: Math.max(0, 1 - d * 5), dir: 90, amp: 7, len: 1.5, rim: [[-1, 0, GOLD], [0, -1, GOLD]] }); }
    else if (sh < 1) { const O = { open: wingOpen(T), flap: wingFlap(T), silk: silkOf(T), roll: P.roll * D2R, shut: sh, P: tip, a }; aspWings(q, c[0], c[1], O); if (hd > 0) aspHead(q, tip[0], tip[1], a, { hd, T }); him(); aspWings(q, c[0], c[1], Object.assign({ front: true }, O)); }
    else { const O = { loose: 1 - w, wide: 6, tw: w, L: lerp(176, AST_LL, w), vs: lerp(0.4, 1, w), vl: lerp(0.35, 1, w), spin: -3.2 * u ** 1.5, T, hd }; aspLance(q, tip[0], tip[1], a, Object.assign({}, O, { back: true })); him(); aspLance(q, tip[0], tip[1], a, O); }
    aspGlint(q, tip[0], tip[1], a, 44, (d + 0.04) / 0.2);
  }

  // ---------------------------------------------------------------- on the string
  function bowScene(q, S, T) {
    const v = V(S), N = bowAt(T), d = T - X.go, k = d > 0 ? 7 * Math.exp(-d * 9) * Math.cos(d * 80) : T > X.haul ? 0.7 * Math.sin(T * 83) * N.k : 0, H = W(S), her = () => { if (H && H.st) for (const o of [[1, 0, GOLD], [0, -1, GOLD], [0, 0]]) Duo.blit(q, H.st, H.x + o[0], H.y + (H.lift || 0) + o[1], { col: o[2], flip: H.flip, roll: H.p && H.p.roll ? H.p.roll * D2R : 0, piv: H.p && H.p.piv }); };
    const a = AIM, ca = Math.cos(a), sa = Math.sin(a), out = d > 0 ? 900 * d + 9000 * d * d : 0, SN = d > 0 ? [lerp(N.x, 336, Math.min(1, d / 0.04)), lerp(N.y, 222, Math.min(1, d / 0.04))] : [N.x, N.y], P = d > 0 ? 0.2 : N.p, R = [[1, 0, GOLD], [0, -1, GOLD]]; aspBowOver(q, T, SN, P, k, false, N.sag); aspBowOver(q, T, SN, P, k, true, N.sag);
    // he comes back to her down the whole of the canyon: a splinter of light under the mountain, then all of him, and then the whole length of it right over her head
    const c = T - X.bow, fa = 0.26, fb = 0.28, at = t => { if (t < fa) { const z = 1 / lerp(20, 2, clamp(t / fa, 0, 1)); return [AST_VP[0] - 176 * z, AST_VP[1] - 12 - 30 * z, z, 189.7]; } const u = (t - fa) / fb; return [428 - 740 * u - 500 * u * u, 77 + 24 * smooth(clamp(u, 0, 1)), 0.5 + 1.8 * (1 - (1 - Math.min(1, u)) ** 2), 189.7 - 12 * smooth(clamp(u, 0, 1))]; };
    if (c < fa + fb) { const p = at(c), a1 = p[3] * D2R; if (p[2] < 0.13) { aspTail(q, [0, 0.03, 0.06, 0.09].map(t => at(Math.max(0, c - t))), 12 * p[2] + 1, AST_V5); aspGlint(q, p[0], p[1], a1, 3, 0.3 + 0.2 * Math.sin(T * 40)); } else aspLanceHim(q, S, v, T, p[0], p[1], a1, { z: p[2], spin: -T * 13, hot: 0.4, dir: 90, amp: 7, len: 1.5, rim: [[-1, 0, GOLD], [0, -1, GOLD]] }); }
    // and about, over her shoulder, and on to the string
    const w = clamp((T - X.nock + 0.22) / 0.22, 0, 1), e = (1 - w) ** 1.35, aa = a + 0.6 * e, on = T >= X.nock - 0.22 && d < 0.13, tail = [N.hx - 420 * e, N.hy - 150 * e * (0.4 + 0.6 * e)], tb = N.k > 0.5 && d < 0 ? 0.6 * Math.sin(T * 91) : 0, L = AST_LL - 6 + out, tp = [tail[0] + Math.cos(aa) * L, tail[1] + Math.sin(aa) * L + tb], hot = d > 0 ? 0.8 : T > X.haul ? smooth(clamp((T - X.haul - 0.2) / 0.8, 0, 1)) * 0.75 : 0;
    // the air that comes with it: drawn in along the shaft while she pulls, and gone into the point of it
    const stream = front => { if (T < X.haul + 0.12 || d > 0) return; const m = T - X.haul - 0.12, G = clamp(m / 0.5, 0, 1); for (let i = 0; i < 14; i++) { const PP = 0.62 - 0.18 * G, kk = m / PP + hash2(i, 1, 131), nn = Math.floor(kk), u = kk - nn; if (nn < 1 && hash2(i, 1, 131) > kk) continue; const F = i * 2.4 + nn, at = z => { const y = clamp(z, 0, 1), s = lerp(L + 26, 10, y ** 1.15), g = F + y * 7.5, o = Math.cos(g) * (52 * (1 - y) ** 0.7 + 10) * (1 - smooth(clamp((y - 0.82) / 0.18, 0, 1))); return [tp[0] - ca * s - sa * o, tp[1] - sa * s + ca * o, Math.sin(g)]; }; if ((at(u)[2] > 0) !== front) continue; aspTail(q, [0, 0.035, 0.075, 0.12, 0.17, 0.23, 0.3].map(z => at(u - z)), (2.2 + 2.6 * hash2(nn, i, 133)) * Math.sin(u * Math.PI) ** 0.5 * (0.5 + 0.5 * G), i % 3 === 0 ? AST_G5 : i % 3 === 1 ? AST_V5 : ['#5c2a46', '#a04a3e', '#dc906a', '#f6c878', '#ffffff']); } };
    if (on) { stream(false); aspLanceHim(q, S, v, T, tp[0], tp[1], aa, { spin: d > 0 ? 0.62 - d * 40 : 0.62 - 7 * e - 0.9 * Math.exp(-Math.max(0, T - X.nock) * 6), hot, dir: 90 + 14 * Math.sin(T * 5), amp: 8, len: 1.4, rim: R }); stream(true); }
    aspGlint(q, tp[0], tp[1], aa, 52, (T - X.breath - 0.36) / 0.34);          // (a light running up his blade to the point, just before she lets go)
    her();
    // the wind of him going over: stones and dust off the rim and the ledge, dragged along after him
    { const g = T - X.pass + 0.04; if (g > 0 && g < 0.7) { for (let i = 0; i < 26; i++) { const h = [1, 2, 3, 4].map(n => hash2(i, n, 134)), e = g - 0.12 * h[0]; if (e <= 0) continue; const s = 1 - Math.exp(-e * 5), x = lerp(120, 560, h[1]) - (240 + 260 * h[2]) * s, y = lerp(262, 128, h[1]) + 14 * h[3] - (50 + 70 * h[3]) * s + 330 * e * e; Duo.chunk(q, x, y, (1.6 + 3.6 * h[2] ** 2) * Math.min(1, e * 30), i + Math.round(e * 14) / 3, AST_CHIP, i + 170); } const B = []; for (let i = 0; i < 34; i++) { const h = [1, 2, 3].map(n => hash2(i, n, 135)), f = i / 33, s = 1 - Math.exp(-g * 7), r = (3 + 17 * f ** 1.3) * (0.5 + 0.9 * h[1]) * Math.min(1, g * 12) * (1 - 0.7 * clamp((g - 0.25) / 0.4, 0, 1)); if (r > 1.5) B.push([226 - (16 + 236 * f) * s + 16 * (h[2] - 0.5), 267 - (2 + 52 * f * h[0] ** 1.4) * s, r, (i * 5) % 11]); } if (B.length) Duo.billow(q, B, AST_DUST, { light: [0.75, -0.5, 0.4], rough: 0.62, eat: clamp(0.1 + g * 1.7, 0, 0.94), seed: 12, t: T }); } }
    // small stones coming up off the ledge while she holds it, and what the string throws when it goes
    if (T > X.haul + 0.2 && d < 0) for (let i = 0; i < 20; i++) { const u = ((T - X.haul) * (0.5 + 0.5 * hash2(i, 1, 25)) + hash2(i, 2, 25)) % 1, y = 276 - 74 * u, x = 10 + 190 * hash2(i, 3, 25); Duo.chunk(q, x, y, (1 + 2.6 * hash2(i, 4, 25)) * Math.sin(u * Math.PI), i + Math.round(T * 6) / 3, AST_CHIP, i + 130); }
    if (d >= 0) { const B = []; for (let i = 0; i < 20; i++) { const w = Math.PI + (hash2(i, 1, 26) - 0.5) * 2.2, r = (18 + 130 * hash2(i, 2, 26)) * (1 - Math.exp(-(d + 0.03) * 16)); B.push([AST_GN[0] + 10 + Math.cos(w) * r, 262 + Math.sin(w) * r * 0.5, 8 + 14 * hash2(i, 3, 26), i % 4]); } Duo.billow(q, B, AST_DUST, { light: [0.6, -0.5, 0.4], rough: 0.4, seed: 31, t: T }); }
  }

  // ---------------------------------------------------------------- the flight
  function behind(q, S, T) {
    const v = V(S), d = T - X.behind[0], x = 396 + 9 * Math.sin(T * 7) - 60 * (1 - ease3(d / 0.2)), y = 258 - 6 * Math.sin(T * 5.2), sz = 1.02 + 0.5 * clamp(1 - d / 0.14, 0, 1) ** 2; aspTunnel(q, T); aspAhead(q, clamp(d / 0.6, 0, 1));
    // whoever's in the way: small and dead ahead, then on his point, and then thrown past the side of us
    const Z = []; S.J.each((k, L) => { const f = L.v && L.v.st && foeDeep(S, k, T); if (f && f.z < 7) Z.push([f.z, L, f]); }); Z.sort((a, b) => b[0] - a[0]);
    const near = ([z, L, f]) => { const p = aspDeep(f.x, f.h, z), g = aspDeep(f.x, f.big ? 66 : 54, z), sc = 0.98 / z, r = f.roll * D2R, o = { sc, flip: L.v.flip, roll: L.v.flip ? -r : r, piv: L.piv }; if (p[0] < -220 || p[0] > AW + 220) return; Duo.poly(q, [[g[0] - 32 * sc, g[1]], [g[0] - 16 * sc, g[1] - 4 * sc], [g[0] + 18 * sc, g[1] - 4 * sc], [g[0] + 34 * sc, g[1]], [g[0], g[1] + 4 * sc]], '#40203e'); for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) Duo.blit(q, L.v.st, p[0] + a, p[1] + b, Object.assign({ col: '#ffd890' }, o)); Duo.blit(q, L.v.st, p[0], p[1], o); };
    for (const f of Z) if (f[0] > 1.2) near(f); aspWake(q, x, y, T, 2); const hits = []; S.J.each((k, L) => { for (const t of metBy(S.J.n, k)) if (T >= t && T < t + 0.3 && t >= X.behind[0]) { const f = foeDeep(S, k, t), p = aspDeep(f.x, f.h - L.hy * 0.98, 1.28); hits.push(() => { aspHit(q, p[0], p[1], T - t, -2.3, AST_V5, 1.5, k + 80); aspHit(q, p[0], p[1], T - t, -0.7, AST_G5, 1.1, k + 85); }); } });
    aspTailOn(q, S, v, T, x, y, sz, -T * 11); hits.forEach(f => f()); for (const f of Z) if (f[0] <= 1.2) near(f);
    for (let i = 0; i < 26; i++) { const P = 0.16 + 0.14 * hash2(i, 1, 76), k = T / P + hash2(i, 2, 76), n = Math.floor(k), u = k - n, a = hash2(n, i, 77) * TAU, r0 = 60 + 380 * u * u, L = 16 + 90 * u, w = 0.8 + 3 * u, ca = Math.cos(a), sa = Math.sin(a) * 0.8; Duo.poly(q, [[AST_BV[0] + ca * r0, AST_BV[1] + sa * r0], [AST_BV[0] + ca * (r0 + L) - sa * w, AST_BV[1] + sa * (r0 + L) + ca * w], [AST_BV[0] + ca * (r0 + L * 1.2), AST_BV[1] + sa * (r0 + L * 1.2)], [AST_BV[0] + ca * (r0 + L) + sa * w, AST_BV[1] + sa * (r0 + L) - ca * w]], i % 4 ? '#ffd890' : AST_V[5]); }
  }
  function flight(q, S, T) {
    const v = V(S), P = lanceAt(T), d = T - X.chase, k = smooth(clamp((T - X.chase - 0.1) / 0.5, 0, 1)); aspGusts(q, T, 6, ['#8c5a80', '#dca06a'], 1.6, 5);
    // the ones in his way, the light of the sun on their backs and the light of his point on their faces as he comes to them
    const Z = []; S.J.each((k, L) => { if (!L.v || !L.v.st) return; const f = foeBy(S, k, T); if (f.x > -90 && f.x < AW + 110) Z.push([k, L, f]); }); const foe = ([k, L, f]) => {
      const y = FLR + (k > 2 ? 7 : 0), st = L.v.st, r = f.roll * D2R, o = { flip: L.v.flip, roll: L.v.flip ? -r : r, piv: L.piv }, li = !f.met ? 1 - (f.x - P.x) / 150 : 1 - f.e * 4; if (f.up < 6) DuoFoe.shadow(q, st, f.x, y - 1, { dx: -0.8, dy: 0.2, col: '#2c1226', a: 0.6 }); else Duo.shadow(q, f.x, y, f.up, 20);
      for (const [dx, dy, c] of [[1, 0, GOLD], [0, -1, GOLD], ...(li > 0 ? [[-1, 0, li > 0.5 ? AST_V[5] : AST_V[4]]] : [])]) Duo.blit(q, st, f.x + dx, y - f.up + dy, Object.assign({ col: c }, o)); Duo.blit(q, st, f.x, y - f.up, o); };
    aspAir(q, P.x, P.y, P.a, T, k); for (const f of Z) if (f[2].big && f[2].e > HELD) foe(f);
    aspLanceHim(q, S, v, T, P.x, P.y, P.a, { spin: -T * 17, loose: 0, hot: 0.35, dir: 90, amp: 7, len: 1.5, rim: [[0, -1, GOLD]] });
    { const c = Math.cos(P.a), s = Math.sin(P.a), f = 3.5 * hash2(Math.floor(T * 24), 1, 60); for (const [r, w, c0] of [[24 + f, 9, AST_V[4]], [17 + f, 6, AST_V[5]], [11, 3.6, '#ffffff']]) Duo.poly(q, [[P.x + c * r * 0.8, P.y + s * r * 0.8], [P.x - s * w, P.y + c * w], [P.x - c * r, P.y - s * r], [P.x + s * w, P.y - c * w]], c0); }          // (the air alight on his point)
    for (const f of Z) if (!(f[2].big && f[2].e > HELD)) foe(f);          // (his blade's gone into them: they're in front of it till they're off it)
    // the blow: along the way he's going; and the ground they were standing on, torn up and left behind
    S.J.each((k, L) => { for (const t of metBy(S.J.n, k)) { const e = T - t, b = 0.8 * (aspFlown(T) - aspFlown(t + 0.03)), p = lanceAt(t); if (e < 0 || e > 0.5 || isBehind(t)) continue; Duo.debris(q, p.x - b, FLR + 2, e, AST_CHIP, { n: 14, spread: 110, h: 62, size: 5, seed: k + 611, dir: -1 }); aspHit(q, p.x + 6 - Math.max(0, b), p.y, e, P.a, k % 2 ? AST_G5 : AST_V5, 1.25, k + 70); } });
    aspGusts(q, T, 6, ['#fff0c0', '#ffd890', AST_V[5]], 2, 11);
    // the foot of the mountain, coming
    const m = T - X.ink + 0.3; if (m > 0) { const x = 700 - 270 * (m / 0.3) ** 1.7, F = Array.from({ length: 14 }, (_, i) => [x + 34 * (hash2(i, 5, 61) - 0.5) + (i % 2 ? 12 : -8), -12 + i * 30]); Duo.poly(q, [...F, [700, 400], [700, -20]], '#160a1c'); for (let i = 0; i < 13; i++) { const a = F[i], b = F[i + 1]; Duo.poly(q, [[a[0] + 3, a[1]], [b[0] + 3, b[1]], [b[0] + 26, b[1]], [a[0] + 30, a[1]]], i % 2 ? '#a04a3e' : '#cc7048'); Duo.poly(q, [[a[0] + 30, a[1]], [b[0] + 26, b[1]], [b[0] + 60, b[1] - 6], [a[0] + 70, a[1] + 5]], i % 2 ? '#74303a' : '#4c1e30'); } }
  }
  function outFront(q, S, T) {
    if (T < X.burst) return; const v = V(S), P = aspOutAt(T), R = [[1, 0, GOLD], [0, -1, GOLD]], lo = smooth(clamp((T - X.peel + 0.17) / 0.17, 0, 1)); if (T < X.peel) return aspLanceHim(q, S, v, T, P.x, P.y, P.a, { spin: -T * 15, loose: lo * 0.9, wide: 20, dir: 92, amp: 8, len: 1.4, rim: R });
    const u = clamp((T - X.peel) / (X.clean - X.peel), 0, 1), f = aspFit(v, 'aspDart', P.a / D2R, false, P.x, P.y), f0 = aspFit(v, 'aspDart', aspOutAt(X.peel).a / D2R, false, 0, 0), r = lerp(f0.roll, 372, smooth(Math.min(1, u * 1.08))), t = T - X.peel; aspLetGo(q, T, false); aspShed(q, aspOutAt(X.peel), t); aspHimAt(q, S, v, T, f.x + 6 * u, f.y - 60 * t + 96 * t * t, { name: 'out', roll: r * D2R, dir: 176, amp: 14, len: 1.5, rim: R }); aspLetGo(q, T, true);
  }
  function cleanFront(q, S, T) {
    const v = V(S), x = aspSlideX(T), R = [[1, 0, GOLD], [0, -1, GOLD]]; aspLanding(q, T); aspAfterHim(q, T, 0); const o = { name: 'clean', dir: T < X.stop ? 176 : 100 + 50 * Math.exp(-(T - X.stop) * 3), amp: T < X.stop ? 14 : 5, len: T < X.stop ? 1.5 : 1.1, rim: R }, e = aspSelf(S, v, T, o); DuoFoe.shadow(q, e.st, x, 293, { dx: -1.5, dy: -0.07, col: '#7c3c4c', a: 0.8 }); aspHimAt(q, S, v, T, x, 292, o); aspAfterHim(q, T, 1);
    const d = T - X.click; if (d >= -0.01 && d < 0.2) { const g = aspEdge(v, 'aspShB'), p = [x + g.gx, 292 + g.gy], r = 34 * Math.sin((d + 0.01) / 0.21 * Math.PI); Duo.poly(q, [[p[0] - r, p[1]], [p[0], p[1] - 2.6], [p[0] + r, p[1]], [p[0], p[1] + 2.6]], '#ffffff'); Duo.poly(q, [[p[0] - 2.2, p[1]], [p[0], p[1] - r * 0.6], [p[0] + 2.2, p[1]], [p[0], p[1] + r * 0.6]], '#fff0c0'); }
  }
  // The enemies where he left them, with the hole behind them. What he went through only gives now: it comes down the canyon after him, a fin of cut air for each of them
  // with the ground tearing open under it, through them, and past us. z: how far off (1 where they stand)
  const runs = (S, fn) => { const n = S.J.n; S.J.each((k, L) => { const o = S.J.at(k, X.last), t0 = X.last - RUNL + 0.04 * k; fn(k, o, t0, n === 1 ? 1.6 : 1, z => [322 + (o.x - 322) / z, 160 + (o.y - 158) / z]); }); }, RUNZ = 7, RUNL = 0.3, runZ = (T, t0) => RUNZ - (RUNZ - 1) * (T - t0) / RUNL;
  function runGround(q, S, T) {
    runs(S, (k, o, t0, w, at) => { const zh = Math.max(0.5, runZ(T, t0)); if (T < t0) return; const A = [], B = [], C = []; for (let i = 0; i <= 26; i++) { const z = RUNZ * (0.5 / RUNZ) ** (i / 26); if (z < zh) break; const p = at(z), h = (4.6 * w * (0.45 + 0.9 * hash2(i, k, 331)) + 0.6) / z * Math.min(1, (z - zh) * 2 + 0.15), x = p[0] + 5 / z * (hash2(i, k, 332) - 0.5); A.push([x - h, p[1]]); B.unshift([x + h, p[1]]); C.unshift([x + h + 1 + 1.6 / z, p[1] - 0.4]); } if (A.length < 2) return; Duo.poly(q, A.concat(C), '#ffc47c'); Duo.poly(q, A.concat(B), '#1c0a22'); });
  }
  function runDust(q, S, T, near) {
    const d = T - X.last + RUNL; if (d < 0 || d > 1.15) return; const B = [], G = []; runs(S, (k, o, t0, w, at) => { for (let i = 0; i < 26; i++) { const z = 6.6 * (0.5 / 6.6) ** ((i + 0.5 * hash2(i, k, 341)) / 25), a = T - t0 - (RUNZ - z) / (RUNZ - 1) * RUNL; if (a < 0 || (z < 0.97) !== near) continue; const p = at(z), h = hash2(i, k, 342), m = i % 2 ? 1 : -1, e = 1 - Math.exp(-a * 8), sc = w / z, u = i % 3;
      if (!near || i % 2) B.push([p[0] + m * (3 + (10 + 26 * h) * e) * sc, p[1] - ((near ? 10 : 18) + (near ? 24 : [104, 66, 34][u]) * (0.6 + 0.5 * h) * e - 34 * a * a) * sc, ([13, 17, 20][u] + 11 * hash2(i, k, 343)) * sc * Math.min(1, 0.5 + a * 9), -z * 14 + u * 5]); for (let r = 0; r < 3; r++) { const g = hash2(i * 3 + r, k, 344), y = p[1] - (210 * g * a - 330 * a * a) * sc; if (y > p[1] + 3) continue; G.push([p[0] + (r % 2 ? 1 : -1) * (6 + 130 * hash2(i * 3 + r, k, 345) * a) * sc, y, (1.6 + 8.5 * hash2(i * 3 + r, k, 346) ** 2) * sc, a * 9 + i, i + r]); } } });
    if (B.length) Duo.cel(q, near ? 'aspRunN' : 'aspRunF', T, 24, -8, 60, 656, 316, null, { ph: near ? 0.5 : 0, paint: g => Duo.billow(g, B, AST_DUST, { light: [0.05, -0.8, 0.12], rough: 0.4, eat: clamp((d - RUNL - 0.1) * 1.25, 0, 0.95), seed: near ? 31 : 27, t: T * 0.4 }) }); for (const r of G) Duo.rock(q, r[0], r[1], r[2], r[3], AST_ROCK, r[4], 0, -1);
  }
  // the cut itself, standing on its point: at (x, y) on the ground, H high, bent to the side m. go: how much of it there is, f: how far it has gone
  function runCut(q, x, y, H, m, w, go, f) { const L = (u, t) => { const P = []; for (let i = 0; i <= 14; i++) { const v = i / 14; P.push([x + m * H * (0.3 * Math.sin(v * Math.PI * 0.92) - 0.1) + t * w * u * Math.sin(v * Math.PI) ** 0.8 * (1 - f) ** 0.8, y - H * v * go]); } return P; }; if (f < 1) for (const [u, c] of [[1.5, '#120828'], [1.15, AST_V[3]], [0.7, AST_V[5]], [0.34, '#ffffff']]) Duo.poly(q, L(u, -1).concat(L(u, 0.5).reverse()), c); }
  function lastFront(q, S, T) {
    runDust(q, S, T, true); const d = T - X.last; if (d < -RUNL || d > 0.46) return; runs(S, (k, o, t0, w, at) => { const m = o.x < 312 ? -1 : 1, z = runZ(T, t0), e = T - t0 - RUNL; if (z > 1.02 && T > t0) { const p = at(z); runCut(q, p[0], p[1], 104 * w / z, m, 11 * w / z, 1, 0); } if (e >= 0 && e < 0.36) { runCut(q, o.x, o.y + 8, 118 * w * (1 + 0.25 * clamp(e / 0.3, 0, 1)), m, 15 * w, 1, clamp((e - 0.07) / 0.26, 0, 1)); aspHit(q, o.x, o.cy, e, -Math.PI / 2 + m * 0.5, AST_V5, 1.25 * w, k + 90); } });
  }

  const isBehind = T => T >= X.behind[0] && T < X.behind[1];
  // the ink: him, wound up in his arrows, at the face of it; the point going in and the rock breaking; and only the mountain, with a line through it
  function inkArt(q, k, S, ac, fg, bg) {
    const N = lanceAt(X.ink), c = Math.cos(N.a), s = Math.sin(N.a), px = N.x + 30 + k * 26, pt = (u, w) => [px - c * u - s * w, N.y - s * u + c * w], Mt = [[96, 330], [150, 268], [186, 250], [222, 190], [262, 164], [292, 108], [322, 92], [344, 48], [362, 74], [392, 86], [416, 140], [452, 168], [486, 222], [540, 262], [600, 330]];
    if (k === 2) { const M2 = Mt.map(([x, y]) => [376 + (x - 344) * 0.8, 318 - (330 - y) * 0.74]); for (let i = 0; i < 13; i++) { if (Math.abs(i - 6) < 2) continue; Duo.brush(q, 100, 96 + i * 18, 230 + 120 * hash2(i, 1, 5), 208 + (i - 6) * 9, 2 + 6 * hash2(i, 2, 5), fg, i * 3); } Duo.poly(q, [[-20, 318], ...M2, [700, 318], [700, 420], [-20, 420]], fg); Duo.poly(q, [[60, 236], [660, 188], [660, 193], [60, 246]], bg); Duo.poly(q, [[60, 238], [660, 189], [660, 192], [60, 243]], ac); return; }
    for (let i = 0; i < 25; i++) { const w = (i - 12) * 15 + 8 * (hash2(i, k, 4) - 0.5); if (Math.abs(w) < 62) continue; const p0 = pt(560, w * 1.25), p1 = pt(150 - 150 * hash2(i, k, 6) + Math.abs(w) * 0.6, w * 0.92); Duo.brush(q, p0[0], p0[1], p1[0], p1[1], 2 + 7 * hash2(i, k, 7), fg, i * 3 + k * 17); }
    const F = [[px + 40 - k * 14, -20], [px + 62, 40], [px + 34, 84], [px + 54, 130], [px + 26, 176], [px + 8, 214], [px + 6, 262], [px + 34, 292], [px + 20, 330], [px + 40, 380], [700, 380], [700, -20]]; Duo.poly(q, F, k ? ac : fg);
    if (k === 1) for (let i = 0; i < 19; i++) { const a = Math.PI + (i / 18 - 0.5) * 3 + 0.2 * (hash2(i, 4, 3) - 0.5), r0 = 34 + 90 * hash2(i, 1, 3), L = 12 + 34 * hash2(i, 2, 3) ** 1.6, w = 5 + 14 * hash2(i, 3, 3), x = px + 10 + Math.cos(a) * r0, y = N.y + Math.sin(a) * r0, ca = Math.cos(a), sa = Math.sin(a); Duo.poly(q, [[x + ca * L, y + sa * L], [x - sa * w, y + ca * w], [x - ca * 16, y - sa * 16], [x + sa * w, y - ca * w]], i % 3 ? ac : fg); }
    // him at the head of it, flat: his blade, the screw of the shafts, the feathers with the cuts in them
    const Z = 1.55, zt = (u, w) => pt(u * Z, w * Z), side = (o, m) => [[196, 5 + o], [212, 21 + o], [230, 32 + o], [249, 37 + o], [245, 25], [261, 40 + o], [259, 27], [275, 42 + o], [272, 28], [293 + o, 45 + o], [272 + o, 13], [264 + o, 0]].map(([u, w]) => zt(u, m * w)); for (const [o, c] of [[2, bg], [0, ac]]) { for (const m of [-1, 1]) Duo.poly(q, [zt(196, -m * 4), ...side(o, m)], c); Duo.poly(q, [zt(48 - o, -7 - o), zt(62, -13 - o), zt(84, -13 - o), zt(140, -7 - o), zt(214, -6 - o), zt(214, 6 + o), zt(140, 7 + o), zt(84, 13 + o), zt(62, 13 + o), zt(48 - o, 7 + o)], c); }
    for (let i = 0; i < 15; i++) { const u = 58 + i * 10, w = u < 90 ? 13 : 8; Duo.poly(q, [zt(u, -w), zt(u + 3, -w), zt(u + 13, w), zt(u + 10, w)], bg); } for (const m of [-1, 1]) for (let i = 0; i < 4; i++) Duo.poly(q, [zt(213 + i * 13, m * 5), zt(215 + i * 13, m * 5), zt(231 + i * 13, m * 25), zt(228 + i * 13, m * 25)], bg);
    for (let i = 4; i >= 0; i--) for (const m of [-1, 1]) { const B = aspBlade(i); Duo.poly(q, B.map(([u, w], n) => zt(u + [-3, -1, 4, 2, 0][n], m * (w + [0, 2, 2, -2, -2][n]))), bg); Duo.poly(q, B.map(([u, w]) => zt(u, m * w)), ac); }
    const v = V(S), f = aspFit(v, 'aspDart', N.a / D2R, false, 0, 0), st = aspSelf(S, v, X.ink + 0.1, { name: 'ink', pose: 'aspDart', dir: 92, amp: 8, len: 1.2 }).st, b = { sc: Z, roll: f.roll * D2R, piv: 24 }; for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) Duo.blit(q, st, px + f.x * Z + dx, N.y + f.y * Z + dy, Object.assign({ col: bg }, b)); Duo.blit(q, st, px + f.x * Z, N.y + f.y * Z, Object.assign({ col: ac }, b));
  }
  // the floor of the canyon by itself, with the end of it: whole, with a hole in the mountain, and with the top on its way
  function vale(q, T) {
    const dim = (a, c) => { q.save(); q.globalAlpha = a; Duo.rect(q, -9, -9, AW + 18, AH + 18, c); q.restore(); };
    if (T < X.climb) { dim(0.3, '#180a2c'); q.drawImage(aspVale(0), -8, -8); if (inField(T)) q.drawImage(aspLow(), -8, -8); if (T >= X.floor) dim(0.36 * smooth(clamp((T - X.pull) / 0.4, 0, 1)), '#1c0c38'); return; }
    if (T < X.slide) { q.drawImage(aspVale(2), -8, -8); dim(0.2, '#200c30'); return; } if (T < X.after) { const s = aspSlip(T); q.drawImage(aspVale(1), -8, -8); q.drawImage(aspVale(3), Math.round(-8 - s * 0.965), Math.round(-8 + s * 0.26)); return; } q.drawImage(aspVale(1), -8, -8);
  }

  Duo.move('arrowstep', {
    noCut: true, dashAt: null,
    lead: [[0.14, 'salute', 0.12], [1.3, 'aspWait', 0.01]], tail: [[0.3, 'vic', 0.2], [0.8, 'settle', 0.2], [1.1, 'idle', 0.25]], end: 0.9,
    // twelve cuts and the arrows between them, a Mark for each of ten; the star closing on all of them; once through each; and what he left behind him
    blows: [
      ...X.cut.map((t, c) => hit(t, { hop: CUTS[c][2], wt: c < 3 ? 6 : 4, str: [0.6, 0.55, 0.55, 0.45, 0.4, 0.4, 0.35, 0.35, 0.3, 0.3, 0.3, 0.35][c], ...(c < 10 ? { mark: 1 } : {}) })),
      ...SHOT.map(([t, k], i) => her(t, { hop: k, wt: 2, str: [0.3, 0.3, 0.25, 0.25, 0.2, 0.2][i] })), hit(X.clash, { hop: 0, wt: 7, str: 0.5, input: 'auto' }),
      hit(X.shut, { hop: 0, all: true, wt: 10, str: 1.3, mark: 2 }), hit(X.cross, { hop: 0, all: true, wt: 6, str: 0.8, input: 'auto' }), ...X.thru.map((t, k) => her(t, { hop: k, wt: 12, str: 0.6 })), hit(X.last, { hop: 0, all: true, wt: 18, str: 3.0, reap: 1, quiet: true, input: 'auto' }),
    ].sort((a, b) => a.at - b.at),
    pair: Object.assign({}, P0, {
      finish: X.finish, path: null, frames: [], cutins: [], lens: null, overlay: null, dim: null, foeUp: null, land: null, fx: null, wallAt: null, spinAt: null,
      lines: [[1.92, 'archer', 'Keep up.', 0.62], [X.foot + 0.16, 'duelist', 'Lead the way.', 0.76]],
      title: [X.foot + 0.12, [['ARROW', 'archer'], ['STEP', 'duelist']], 0.9],
      keys: [[0, 'idle', 0.01]], slow: [[X.foot - 0.06, 0.16, 0.5], [X.clash, 0.16, 0.4], [X.shutUp + 0.06, 0.36, 0.6], [X.thru[0] - 0.12, 0.2, 0.62], [X.thru[1] - 0.03, 0.14, 0.7], [X.thru[2] - 0.12, 0.22, 0.62], [X.burst + 0.05, 0.2, 0.55], [X.peel + 0.1, 0.4, 0.7]],
      shots: [
        [1.2, () => [320, 176], 1.14, 0, 0], [1.9, () => [326, 206], 1.72, 0.6, 0.03],
        [X.ride, () => [336, 206], 1.5, 0, 0.1], [X.grab - 0.06, () => [346, 220], 2.0, 0.2, 0.03], [X.foot - 0.04, () => [338, 200], 1.7, 0.16, -0.06], [X.foot + 0.5, () => [322, 196], 1.36, 0.4, 0.02], [X.kick - 0.06, () => [350, 168], 1.6, 0.2],
        [X.field, () => [E.x - 24, 196], 1.42, 0], [X.perch, () => [E.x - 10, 224], 1.75, 0.12], [5.16, () => [E.x - 50, 214], 1.36, 0.16, 0.03], [X.swing[0] - 0.12, () => [E.x + 4, 242], 1.8, 0.12], [X.cut[0] + 0.02, () => [E.x + 6, 250], 1.75, 0.1], [5.98, () => [E.x - 70, 236], 1.5, 0.16, 0.04], [X.swing[1] - 0.1, S => [E.x - 74, 250], 1.85, 0.12], [X.cut[1], () => [E.x - 50, 248], 1.8, 0.08], [X.cut[2] - 0.08, () => [E.x - 24, 238], 1.6, 0.1],
        [X.rim, () => [238, 212], 1.42, 0, 0.06], [7.3, () => [398, 160], 2.1, 0.3, 0.5], [X.rimEnd, () => [E.x, 234], 1.66, 0, 0.1], [X.clash - 0.14, () => [E.x, 246], 2.05, 0.12], [X.clash + 0.2, () => [E.x - 14, 240], 1.58, 0.16, 0.05], [8.9, () => [E.x - 14, 244], 1.68, 0.3, 0.14],
        [X.over, () => [344, 178], 1.2, 0, 0.04], [X.above - 0.04, () => [346, 216], 1.48, 0.4, 0.05], [X.sheath - 0.2, () => [aspOn(AST_EA, 3)[0] + 44, aspOn(AST_EA, 3)[1] - 26], 2.1, 0.26, 0.05], [X.close - 0.02, () => [346, 202], 1.28, 0.14], [X.shut, () => [344, 200], 1.34, 0.06],
        [X.floor, () => [E.x - 26, 232], 1.36, 0, 0.02], [X.pull + 0.1, () => [E.x - 20, 212], 1.2, 0.4, -0.02], [X.open - 0.04, () => [E.x, 206], 1.12, 0.4, 0.01], [X.still, () => [E.x, 205], 1.13, 0.36, 0.01], [X.gone + 0.06, () => [E.x, 206], 1.16, 0.1], [X.cross + 0.05, () => [E.x - 8, 168], 1.08, 0.12],
        [X.climb, () => [AST_UX, 196], 1.5, 0], [X.climb + 0.26, () => [AST_UX, 176], 1.3, 0.6], [X.top - 0.08, () => [AST_UX, 160], 1.1, 0.3], [X.spread - 0.24, () => [AST_UX, 156], 1.24, 0.5, 0.05], [X.shutUp - 0.1, () => [330, 180], 1.1, 0.3, 0.02], [X.shutUp + 0.34, () => [350, 170], 1.14, 0.26, 0.02], [X.wound + 0.08, () => [270, 176], 1.1, 0.22],
        [X.bow, () => [352, 178], 1.12, 0, 0.1], [X.pass - 0.08, () => [300, 180], 1.02, 0.16], [X.nock + 0.02, () => [304, 184], 1.12, 0.2], [X.haul + 0.06, () => [282, 200], 1.15, 0.5, 0.02], [X.full - 0.04, () => [212, 210], 1.8, 0.3, 0.05], [X.breath + 0.2, () => [366, 162], 2.0, 0.34, 0.08], [X.go - 0.05, () => [310, 192], 1.04, 0.07],
        [X.chase, () => [330, 224], 1.3, 0, 0.16], [X.tight + 0.1, () => [322, 232], 1.62, 0.3, 0.02], [X.thru[0] - 0.4, () => [384, 226], 1.28, 0.26, 0.03], [X.behind[0], () => [340, 196], 1.32, 0, 0.45], [X.thru[1] + 0.02, () => [334, 192], 1.22, 0.07, 0.5], [X.behind[1], () => [386, 226], 1.27, 0, 0.05], [X.thru[2] + 0.12, () => [380, 228], 1.36, 0.2], [X.black, () => [330, 210], 1.5, 0, 0.1],
        [X.out, () => [306, 190], 1.16, 0, 0.02], [X.burst, () => [332, 184], 1.02, 0.09, 0.05], [X.peel, () => [388, 186], 1.4, 0.3, 0.06], [X.clean, () => [314, 220], 1.36, 0, 0.03], [X.stop - 0.34, () => [322, 226], 1.5, 0.5, 0.03], [X.sheathe - 0.1, () => [330, 229], 1.66, 0.6, 0.02],
        [X.drop, () => [324, 210], 1.3, 0, 0.05], [X.last - RUNL, () => [324, 206], 1.24, 0.12], [X.last, () => [324, 218], 1.46, 0.05], [X.slide, () => [322, 186], 1.3, 0.2], [X.hole, () => [320, 180], 1.0, 0, 0.02], [X.after - 0.5, () => [312, 180], 1.14, 0.5], [X.after, () => [312, 180], 1.14, 0, 0.03], [X.give - 0.52, () => [304, 190], 1.62, 0.9, 0.02],
      ],
      kit: {
        setup, prep: AST_PREP, poses: { actor: S => S.mem.pA, partner: herPoses }, turns: { actor: [], partner: [] },
        ghosts: CUTS.map((D, c) => [span(c)[0] + 0.02, span(c)[1], 'actor', 0.028]), trails: CUTS.map((D, c) => [X.cut[c] - 0.06, X.cut[c] + 0.09, 'actor', AST_V5, 0.08]),
        sets: [[X.ride, X.field], [X.rim, X.rimEnd], [X.over, X.floor], [X.climb, X.drop], [X.hole, X.after]], sharp: [[0, 99]],
        hides: (w, T, S) => {
          if (typeof w === 'number') { const dead = !(S.foes[w] && S.foes[w].hp > 0); return T < X.field || T >= X.rim && T < X.rimEnd || T >= X.climb && T < X.drop || T >= X.hole && T < X.after || T >= X.after && dead; }
          if (w === 'partner') return T >= X.ride && T < X.rim || T >= X.rimEnd && T < X.bow || T >= X.chase && T < X.hole;
          return T < X.field || T >= X.rim && T < X.rimEnd || T >= X.over && T < X.floor || T >= X.climb && T < X.give + 0.4 || S.mem.hid.some(h => T >= h[0] && T < h[1]);
        },
        stops: [[X.foot, 0.06], [X.stick, 0.05], ...X.cut.map((t, c) => [t, c < 3 ? 0.06 : c < 6 ? 0.04 : 0.025]), [X.clash, 0.1], [X.shut, 0.08], [X.cross, 0.06], [X.wound, 0.06], [X.nock, 0.03], [X.go, 0.06], ...X.thru.map(t => [t, 0.07]), [X.burst + 0.06, 0.08], [X.clean, 0.07], [X.click, 0.05], [X.last + 0.04, 0.09]],
        ink: [[X.ink, { n: -1, hold: 0.055, tones: ['#a8f070', '#10081c', '#8a5cf0'], art: inkArt }]],
        shakes: [[X.foot, 6, 0.24, 1], [X.kick, 4, 0.2], [X.stick, 7, 0.26], ...[5.31, 5.43, 6.15, 6.75].map(t => [t, 2.4, 0.12]), [X.swing[0], 4, 0.2], [X.swing[1], 4, 0.2], ...X.cut.map((t, c) => [t, c < 3 ? 5 : 3.4, 0.16, c % 2 ? 1 : -1]), [X.clash, 10, 0.4], [X.shut, 9, 0.34], [X.pull + 0.1, 3, 0.4], [X.gone, 3, 0.1], [X.cross, 11, 0.32], [X.climb, 3, X.top - X.climb], [X.top, 9, 0.4], [X.spread, 5, 0.22], [X.wound, 6, 0.2], [X.pass - 0.04, 8, 0.26], [X.nock, 5, 0.22], [X.full - 0.1, 1.6, X.go - X.full + 0.1], [X.go, 12, 0.34], ...X.thru.map(t => [t, 9, 0.22, 1]), [X.black, 7, X.out - X.black], [X.out + 0.1, 3, X.burst - X.out - 0.1], [X.burst, 18, 0.7], [X.clean, 8, 0.36], [X.last - RUNL, 5, 0.3], [X.last, 15, 0.42], [X.slide, 3, 0.5], [X.hole, 3, 0.6], [X.fall, 5, 0.3], [X.fall + 0.2, 11, 1.0]],
        punch: [[X.foot, 0.08, 0.2], ...X.cut.map((t, c) => [t, c < 3 ? 0.09 : 0.05, 0.16]), [X.clash, 0.14, 0.28], [X.shut, 0.12, 0.26], [X.cross, 0.12, 0.2], [X.wound, 0.1, 0.2], [X.go, 0.16, 0.16], ...X.thru.map(t => [t, 0.1, 0.14]), [X.burst, 0.16, 0.26], [X.last, 0.15, 0.26]],
        glow: (T, S) => { const L = []; if (T >= X.chase && T < X.ink && !isBehind(T)) { const P = lanceAt(T); L.push([P.x, P.y, 60, [170, 140, 255], 0.1]); } if (T >= X.top - 0.1 && T < X.bow) L.push([AST_UX, 150, 120, [255, 190, 130], 0.08 * smooth(clamp((T - X.top + 0.1) / 0.4, 0, 1))]); if (T >= X.haul && T < X.go) L.push([410, 148, 60, [190, 160, 255], 0.12 * clamp((T - X.haul) / 0.8, 0, 1)]); if (T >= X.black && T < X.out) L.push([400, 214, 70, [255, 170, 90], 0.12]); if (T >= X.hole && T < X.after) { const o = clamp((aspSlip(T) - 8) / 90, 0, 1); L.push([AST_HX, AST_HY, 80 + 120 * o, [255, 180, 110], 0.07 + 0.07 * o]); } if (T >= X.drop && T < X.hole) L.push([322, 126, 80, [255, 190, 120], 0.12]); if (T >= X.after) L.push([322, 130, 90, [255, 190, 120], 0.08]); return L; },
        lit: T => (inField(T) ? { shade: 0.04, rimL: 0.05, rimR: 0.85 } : T >= X.over && T < X.floor ? { shade: 0, rimL: 0.7, rimR: 0 } : T >= X.climb && T < X.chase ? { shade: 0.06, rimL: 0.1, rimR: 0.75 } : T >= X.chase && T < X.ink ? { shade: 0.1, rimL: 0.8, rimR: 0.2 } : T >= X.drop && T < X.hole ? { shade: 0.34, rimL: 0.7, rimR: 0.7 } : T >= X.hole && T < X.after ? { shade: 0.06, rimL: 0.1, rimR: 0.75 } : null),
        snd: [[1.95, 'overdraw'], [X.loose, 'twang'], [X.ride + 0.02, 'gWhoosh'], [X.ride + 0.5, 'windB'], [X.grab, 'csLock'], [X.vault, 'windA'], [X.foot, 'rvLand'], [X.foot + 0.14, 'gmGrind'], [X.foot + 0.6, 'gWhoosh'], [X.kick, 'rvDash'], [X.field - 0.05, 'whoosh'], [X.stick, 'gPound'], [X.perch, 'rvLand'], ...LOOSE.map(t => [t, 'twang']), ...Object.values(LAND).map(t => [t, 'pcPin']), ...SHOT.map(s => [s[0], 'pcHit']),
          [X.swing[0] - 0.12, 'brBlink'], [X.swing[0], 'gWhoosh'], [X.swing[0] + 0.04, 'crack'], [X.swing[1] - 0.12, 'brBlink'], [X.swing[1], 'gWhoosh'], ...X.cut.flatMap((t, c) => [[t - CUTS[c][3], ['windA', 'windB', 'windC'][c % 3]], [t, c < 3 || c % 3 === 0 ? 'rvThrust' : 'brBlink']]), [X.clash - 0.14, 'brBlink'], [X.clash, 'rvHeavy'], [X.clash + 0.03, 'thud'], [X.over, 'gWhoosh'], [X.above + 0.02, 'rvLand'], ...Array.from({ length: 6 }, (_, i) => [X.show + 0.1 + i * 0.11, i % 2 ? 'dPush' : 'ting']), [X.sheath, 'rvGlint'], [X.close, 'csLock'], [X.close + 0.06, 'rv2Star'], [X.shut, 'rvHeavy'], [X.shut + 0.12, 'sg2Shatter'],
          [X.pull + 0.08, 'gRumble'], [X.pull + 0.14, 'windB'], ...Array.from({ length: 12 }, (_, i) => [X.open + i * X.step + 0.04, i % 2 ? 'dPush' : 'ting']), [X.still, 'nnHush'], [X.gone, 'overdraw'], [X.gone + 0.09, 'rvDash'], [X.cross, 'rvHeavy'], [X.cross + 0.02, 'crack'], [X.cross + 0.12, 'gWhoosh'], [X.climb, 'windC'], [X.climb + 0.06, 'gRumble'], [X.climb + 0.3, 'windA'], [X.climb + 0.55, 'windB'], [X.climb + 0.76, 'windC'], [X.top - 0.04, 'ultBoom'], [X.top + 0.04, 'gWhoosh'], ...Array.from({ length: 6 }, (_, i) => [X.wings + 0.1 + i * 0.035, i % 2 ? 'dPush' : 'ting']), [X.spread - 0.02, 'gWhoosh'], [X.spread + 0.02, 'rvGlint'], [X.shutUp - 0.16, 'windA'], [X.shutUp, 'rvDash'], ...Array.from({ length: 6 }, (_, i) => [X.shutUp + 0.16 + i * 0.045, i % 2 ? 'dStop' : 'ting']), [X.wound - 0.06, 'csLock'], [X.wound, 'rvHeavy'], [X.wound + 0.05, 'rvGlint'], [X.wound + 0.12, 'gWhoosh'], [X.bow + 0.02, 'ting'], [X.pass - 0.1, 'gWhoosh'], [X.pass - 0.04, 'rvDash'], [X.nock - 0.2, 'windB'],
          [X.nock, 'twang'], [X.nock + 0.01, 'csLock'], [X.haul, 'overdraw'], [X.haul + 0.4, 'gRumble'], [X.breath, 'nnHush'], [X.go, 'nnLoose'], [X.go + 0.02, 'ultBoom'], [X.chase + 0.02, 'gWhoosh'], [X.chase + 0.5, 'windA'], [X.chase + 0.75, 'gWhoosh'], ...X.thru.flatMap(t => [[t, 'rvThrust'], [t + 0.02, 'gPound']]), [X.ink, 'ultBoom'], [X.black + 0.04, 'gmGrind'], [X.black + 0.3, 'gRumble'], [X.black + 0.5, 'gmGrind'], [X.out + 0.1, 'crack'], [X.burst - 0.02, 'ultBoom'], [X.burst + 0.04, 'sg2Shatter'], [X.burst + 0.1, 'gWhoosh'], [X.burst + 0.2, 'gRumble'], [X.peel, 'windB'], [X.peel + 0.1, 'ting'], [X.peel + 0.24, 'ting'], [X.peel + 0.5, 'windC'], [X.clean, 'rvLand'], [X.clean + 0.02, 'thud'], [X.clean + 0.1, 'gmGrind'], ...AST_AFT.map(A => [A.t, 'pcPin']), [X.rise + 0.1, 'windA'], [X.sheathe, 'rvGlint'], [X.click, 'csLock'], [X.click + 0.02, 'ting'],
          [X.last - RUNL, 'gRumble'], [X.last - 0.2, 'gWhoosh'], [X.last, 'brBlink'], [X.last + 0.03, 'ultBoom'], [X.last + 0.08, 'crack'], [X.slide, 'gmGrind'], [X.slide + 0.3, 'gRumble'], [X.fall - 0.1, 'crack'], [X.fall + 0.16, 'ultBoom'], [X.fall + 0.3, 'gRumble'], [X.give - 0.2, 'windA'], [X.give, 'pcPin'], [X.give + 0.12, 'brBlink'], [X.give + 0.5, 'ting'], [X.give + 0.7, 'keyOk']],
        back(q, T, S) {
          if (T >= X.ride && T < X.field) return rideBack(q, S, T); if (T >= X.rim && T < X.rimEnd) return well(q, T, S); if (T >= X.over && T < X.floor) return above(q, T, S); if (T >= X.climb && T < X.bow) { const r = aspUpAt(T); aspPlace(q, r); if (r > 0) { q.save(); q.globalAlpha = 0.32 * clamp(r / 420, 0, 1); Duo.rect(q, -9, -9, AW + 18, AH + 18, '#1c0c38'); q.restore(); } return; } if (T >= X.bow && T < X.chase) { q.drawImage(aspGorge(), -8, -8); return; }
          if (isBehind(T)) return; if (T >= X.chase && T < X.black) return aspStream(q, T); if (T >= X.black && T < X.out) { const P = blackAt(T); return aspBlack(q, T, P.x, P.y); } if (T >= X.out && T < X.clean) return aspOut(q, T, S, V(S)); if (T >= X.clean && T < X.drop) { q.drawImage(aspClean(), -8, -8); return; } if (T >= X.hole && T < X.after) return aspFar(q, T); vale(q, T);
        },
        floor(q, T, S) {
          if (inField(T)) for (const u of S.foes) { const v = View.of(u); if (v && v.st && v.alpha !== 0) DuoFoe.shadow(q, v.st, v.x, v.y - 2, { dx: -0.95, dy: 0.3, col: '#2c1226', a: 0.62 }); }
          if (T >= X.floor && T < X.climb) { const w = 1 - smooth(clamp((T - X.pull - 0.16) / 0.5, 0, 1)); if (w > 0.1) for (const D of CUTS) aspBand(q, E, D[0], D[1], 0, 1, { w: 0.05 * w, hot: 0.12, up: 1.2 * w, lip: '#b8604c', bare: w < 0.6, chip: w }); }          // (his cuts are still there, and close up as the arrows come out)
          if (T >= X.after) Duo.pool(q, 322, 208, 230, ['#8e4848', '#a85a4c', '#c47450', '#dc9460'], 0.5, 0.34);
          if (inField(T)) for (let c = 0; c < 12; c++) { const D = CUTS[c], k = along(c, T); if (k > 0.01) aspBand(q, E, D[0], D[1], 0, k, { w: 0.05, hot: Math.max(0, 1 - (T - X.cut[c]) * 1.9), up: 1.2, lip: '#e08a58' }); if (T < X.cut[c] + 0.7) { const tb = CUTS[c].tb || (CUTS[c].tb = (() => { const [a, b] = span(c), L = []; for (let n = 0; n <= 20; n++) { let t = a; while (t < b && along(c, t) < n / 20) t += 0.004; L.push(t); } return L; })()); aspCurtain(q, E, D[0], D[1], k => T - tb[Math.round(k * 20)], c * 9 + 3); } }
          if (T >= X.drop && T < X.hole) { Duo.pool(q, 322, 240, 250, ['#a85a4c', '#cc7048', '#eaa060', '#ffdc98'], 0.75, 0.42); if (T >= X.last - RUNL) { runGround(q, S, T); runDust(q, S, T, false); } for (const u of S.foes) { const v = View.of(u); if (v && v.st && v.alpha !== 0) DuoFoe.shadow(q, v.st, v.x, v.y - 2, { dx: (v.x - 322) * 0.006, dy: 0.62, col: '#2c1226', a: 0.8 }); } }
        },
        mid: [{ y: () => 200, draw(q, T) { if (T >= X.climb && T < X.bow) aspWalls(q, aspUpAt(T)); } },
          { y: () => 262, draw(q, T, S) { if (T >= X.floor && T < X.climb) aspDome(q, S, V(S), T, false); } }, crashMid, rodMid, himMid, ...Array.from({ length: 12 }, (_, n) => slotMid(n)), doorMid(0), doorMid(1), doorMid(2), shadeMid(0), shadeMid(1), shadeMid(2)],
        front(q, T, S) {
          const v = V(S), M = S.mem;
          if (T < X.ride && T >= X.loose) { const d = T - X.loose; if (d < 0.2) { const at = m => { const u = clamp(m / 0.17, 0, 1), e = u ** 1.7; return [336 + 330 * e, 236 + 74 * e, 1 + 9 * e * e]; }, p = at(d), a = Math.atan2(74, 330); aspTail(q, [p, at(d - 0.02), at(d - 0.045), at(d - 0.075), at(d - 0.11)], 3.6 * p[2], AST_G5); aspArrow(q, p[0], p[1], a, { s: p[2] }); } }
          if (T >= X.ride && T < X.field) rideFront(q, S, T); if (inField(T)) fightFront(q, T, S);
          if (T >= X.rim && T < X.rimEnd) wellFront(q, T);
          if (T >= X.over && T < X.floor) aboveFront(q, T, S); if (T >= X.floor && T < X.climb) { aspDome(q, S, v, T, true); const d = T - X.cross; if (d >= 0 && d < 0.34) S.J.each((k, L) => { const o = S.J.at(k, X.cross); aspHit(q, o.x, o.cy, d, k * 2.1 - 0.4, k % 2 ? AST_G5 : AST_V5, 1.7, k + 140); aspHit(q, o.x, o.cy, d, k * 2.1 + 2.5, AST_V5, 1.5, k + 150); }); } if (T >= X.climb && T < X.bow) climbFront(q, S, T); if (T >= X.bow && T < X.chase) bowScene(q, S, T);
          if (isBehind(T)) behind(q, S, T); else if (T >= X.chase && T < X.black) flight(q, S, T); if (T >= X.black && T < X.out) { const P = blackAt(T); aspLanceHim(q, S, v, T, P.x, P.y, P.a, { spin: -T * 19, loose: 0, hot: 0.5, dir: 91, amp: 6, len: 1.5, rim: [[1, 0, '#ffb060'], [0, -1, '#e08a4c']] }); } if (T >= X.out && T < X.clean) { outFront(q, S, T); aspOutNear(q, T); } if (T >= X.clean && T < X.drop) cleanFront(q, S, T);
          if (T >= X.drop && T < X.hole) lastFront(q, S, T); if (T >= X.hole && T < X.after) aspFarFront(q, T);
          if (T >= X.after) after(q, S, T); if (T >= X.after - AST_WAVE) aspWave(q, T);
        },
        tick(S, T, V) { if (S.K.sets.some(w => T >= w[0] && T < w[1])) for (let i = V.lights.length - 1; i >= 0; i--) if (V.lights[i].life !== 0.05) V.lights.splice(i, 1); },
      },
    }),
  });
  // inside the mountain: hardly getting on at first, then through
  function blackAt(T) { const d = T - X.black; return { x: 392 + 46 * d + 3 * Math.sin(T * 61), y: 214 + 2.4 * Math.sin(T * 53), a: (-3 + 1.2 * Math.sin(T * 37)) * D2R }; }
  function after(q, S, T) {
    const v = V(S), M = S.mem, d = T - X.give, f = { x: M.mx + 18, y: M.my + 1, roll: 0, flip: false }, b = aspEdge(v, 'aspPlant'), tp = aspPt(b.tx, b.ty, f.x, f.y, 0, false), a0 = b.a * D2R, drop = (x, y, a, back) => { const at = k => [x - Math.cos(a) * (back + k), y - Math.sin(a) * (back + k)]; aspTail(q, [20, 46, 76, 110].map(at), 3.6, AST_G5); const p = at(0); aspArrow(q, p[0], p[1], a); };
    // one of them comes down beside her, and it's him
    if (d > -0.3 && d < 0) drop(tp[0], tp[1], a0, -d * 1200); else if (d >= 0 && d < 0.1) aspArrow(q, tp[0], tp[1], a0 + 0.09 * Math.cos(d * 95) * (1 - d * 9)); else if (d >= 0.1 && d < 0.4) aspDoor(q, v, 'aspPlant', f, (d - 0.1) / 0.3);
    if (d > 0 && d < 0.6) Duo.debris(q, tp[0], tp[1] + 1, d, AST_CHIP, { n: 8, spread: 30, h: 14, size: 2.4, seed: 33, stay: 0.1 });
    // the next she takes out of the air without looking
    const g = d - 0.5, hx = M.mx - 5, hy = M.my - 32; if (g > -0.3 && g < 0) drop(hx, hy + 14, Math.PI / 2, -g * 1200); else if (g >= 0) { const e = smooth(clamp((g - 0.18) / 0.16, 0, 1)), a = lerp(90, 122, e) * D2R + 0.12 * Math.cos(g * 60) * Math.max(0, 1 - g * 7), X0 = Math.round(lerp(hx, M.mx - 15, e)), Y0 = Math.round(lerp(hy, M.my - 13, e)); aspArrow(q, X0 + Math.cos(a) * 14, Y0 + Math.sin(a) * 14, a); Duo.rect(q, X0 - 3, Y0 - 2, 6, 5, '#2a140e'); Duo.rect(q, X0 - 2, Y0 - 1, 4, 3, '#9a603a'); Duo.rect(q, X0 - 2, Y0 - 1, 4, 1, '#c4885a'); }          // (her fingers round it)
    for (let i = 0; i < 30; i++) { const y = ((hash2(i, 1, 51) * 300 + (T - X.after) * (9 + 12 * hash2(i, 2, 51))) % 300) + 30, x = (hash2(i, 3, 51) * 660 - (T - X.after) * 14 + 700) % 660; Duo.rect(q, x, y, 1 + (i % 5 === 0), 1, i % 3 ? '#ffd890' : '#fff4c8'); }
  }
})();
