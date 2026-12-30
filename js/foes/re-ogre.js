'use strict';
// AREAS 1 TO 3, AGAIN: the Road Ogre (docs/plan/90-areas-1-to-3-again.md). Loaded last; his rules are in js/foes/ogre-moves.js, his old sounds and the flight of his club in js/foes/ogre.js.
// A slow brute who drives people into the ground the way other men drive fence posts. Everything he hits, the paving takes too: flags crack, sink, tip up on edge and stay that way.
//   his own channels: g2 how much his far hand is on the club, gl where on it (from the near hand, toward the head is plus) · cl how long the club looks (short: it points at us) · cz which side of him it's on (1 in front, -1 behind, 0 as its angle says)
//   dig the club's head stands in a hole · look his face turned to us · lz the far arm in front of him · hip his hips moved along over his feet
//   and from ART.ogre.state: nails big ones driven through the club, ns how far the one he's driving still stands out of it
const REOG_R = typeof a5R === 'function' ? {
  skin: a5R(['#0e1412', '#1f2a25', '#35443a', '#50614b', '#71805b', '#a0a87a', '#d8d4a4']), skinF: a5R(['#0a100e', '#17231e', '#27372e', '#3b4e3d', '#546848']), belly: a5R(['#141a14', '#2f3a2c', '#535f44', '#7c8558', '#a7a873', '#cfc894']),
  oak: a5R(['#170d08', '#332013', '#533822', '#765434', '#9a7448', '#c8a26a']), iron: a5R(['#08080c', '#1b1c24', '#363843', '#5c5f6a', '#969aa0', '#e2ddd0']), rust: a5R(['#200a06', '#55200f', '#92401c', '#cc7434', '#f0ac64']),
  hide: a5R(['#120c0a', '#2b1d16', '#4a3425', '#6d5038', '#957450']), leather: a5R(['#120a07', '#2d1a10', '#4f3120', '#765031', '#a27548']), hair: a5R(['#070608', '#15131a', '#2a2630', '#463e4a']), raw: a5R(['#5a3a20', '#94683a', '#c89c60', '#ecd09a', '#fff2cc']),
} : null;
const REOG_BUTT = 9, REOG_LEN = 47, REOG_BIG = [40, 31];          // the club: how far it goes past his hand each way; where the big nails go through it
// the outline of its head, along and across: knotted, lopsided, split
const REOG_HEAD = [[13, -3], [21, -4.4], [27, -7.4], [32, -7], [37, -9.4], [44, -9], [49, -6.4], [51.4, -1], [50.4, 4.6], [46, 8.6], [40, 7.6], [35, 9], [29, 6], [21, 4.2], [13, 3.2]];
const REOG_NAILS = [[25, -6.4], [33, -7.6], [42, -9.2], [49.6, -5], [51.2, 2.4], [44, 8.2], [34, 8.8], [27, 5.6]];
const reOgElbow = (s, h) => { const e = bwElbow(s, h, 17, 17, 1); if (e.y > Math.min(s.y, h.y) - 1.5) return e; const dx = h.x - s.x, dy = h.y - s.y, l = dx * dx + dy * dy || 1, k = ((e.x - s.x) * dx + (e.y - s.y) * dy) / l; return { x: 2 * (s.x + dx * k) - e.x, y: 2 * (s.y + dy * k) - e.y }; };
const reOgReach = (s, h) => { const d = Math.hypot(h.x - s.x, h.y - s.y); return d > 33.6 ? clbMix(s, h, 33.6 / d) : h; };
function reOgRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1), hx = p.hip || 0;
  if (go > 0) {          // he walks from the shoulders: the hips roll, the far fist swings low, each foot is put down like something heavy
    const ph = (p.gait || 0) * Math.PI * ((p.fl == null ? 1 : p.fl) < 0.5 ? -1 : 1), s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 4 + 11 * s, go); q.fb = lerp(p.fb, -4 - 11 * s, go); q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 4; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 4;
    q.drop = p.drop + go * (1 - Math.abs(c)) * 3; q.lean = p.lean + go * s * 1.8; q.lHx = p.lHx - go * 7 * s; q.lHy = p.lHy - go * 2.4 * Math.abs(s); q.tip = (p.tip || 0) - go * 5 * Math.abs(c);
  }
  const air = q.air || 0, hipY = -23 + q.drop - air, lean = q.lean, L = clbFrame({ x: hx, y: hipY }, lean * 1.7);
  const leg = (h, fx, up) => {
    const H = { x: h + hx, y: hipY }, F = { x: fx, y: -3 - air - up }, a1 = 13, a2 = 12, dx = F.x - H.x, dy = F.y - H.y, D = Math.min(Math.hypot(dx, dy), a1 + a2 - 0.05), a = Math.atan2(dy, dx), k = Math.acos(clamp((a1 * a1 + D * D - a2 * a2) / (2 * a1 * D), -1, 1));
    const K = { x: H.x + Math.cos(a - k) * a1, y: H.y + Math.sin(a - k) * a1 }, u = Math.hypot(F.x - K.x, F.y - K.y) || 1; return { H, K, up, F: { x: K.x + (F.x - K.x) / u * Math.min(u, a2), y: K.y + (F.y - K.y) / u * Math.min(u, a2) } };
  };
  const G = { p: q, hipY, lean, air, L, hx, front: leg(4, q.ff, q.ffy || 0), back: leg(-5, q.fb, q.fby || 0), belly: L(9, -8 + (q.bel || 0) * 0.3), C: L(0, -23), hump: L(-7, -32), H: L(17.5, -31), sF: L(-1, -29), sB: L(9, -30) };
  if (q.sx) { const sh = o => { o.x += q.sx; }; for (const k of ['belly', 'C', 'hump', 'H', 'sF', 'sB']) sh(G[k]); for (const l of [G.front, G.back]) { sh(l.H); sh(l.K); sh(l.F); } G.L = clbFrame({ x: hx + q.sx, y: hipY }, lean * 1.7); }
  const sx = q.sx || 0; G.hand = reOgReach(G.sF, { x: q.rHx + lean * 0.5 + sx, y: q.rHy + q.drop - air }); const ca = castAt(G.hand, q.ca), cl = q.cl == null ? 1 : q.cl; G.at = (k, s = 0) => ca(k > 0 ? k * cl : k, s);
  const own = { x: q.lHx + lean * 0.5 + sx, y: q.lHy + q.drop - air }, g2 = clamp(q.g2 || 0, 0, 1), on = G.at(q.gl == null ? -7 : q.gl); G.handL = reOgReach(G.sB, g2 > 0 ? { x: lerp(own.x, on.x, g2), y: lerp(own.y, on.y, g2) } : own);
  G.el = reOgElbow(G.sF, G.hand); G.elL = reOgElbow(G.sB, G.handL); G.Q = clbFrame(G.H, lean * 0.8 + (q.tip || 0) * 0.9); return G;
}
// ---------------------------------------------------------------- the club: a young oak's root end, with cart nails right through it
function reOgClub(G, p) {
  const R = REOG_R, at = G.at, cl = p.cl == null ? 1 : p.cl, gl = p.glint || 0, first = PR.cur + 1, dir = Math.atan2(at(40).y - at(0).y, at(40).x - at(0).x), n = clamp(Math.round(p.nails || 0), 0, 2), ns = p.ns || 0;
  // the points of the big nails, out the far side; and the small ones all round it
  const spike = (k, s, l, r) => { const S = Math.sign(s); a5Mass([['c', at(k, s - S), at(k + (k > 46 ? 2.4 : 0.6), s + S * l), r, 0.5]], R.iron, { grain: 0, soft: 0, amb: 0.4 }); };
  for (const [k, s] of REOG_NAILS) spike(k, s, 3, 1); for (let i = 0; i < n; i++) spike(REOG_BIG[n - 1 - i] || 40, 6.6, 8.6, 1.5);
  a5Mass([['c', at(-REOG_BUTT), at(15), 2.5, 3]], R.oak, { dir, len: 9, wid: 1.2, grain: 0.3, amb: 0.18 });
  a5Mass([['p', a5Sp(REOG_HEAD.map(([k, s]) => at(k, s * (cl < 0.7 ? 1.08 : 1))), 4), 7.6, 0.92]], R.oak, { dir, len: 12, wid: 1.4, grain: 0.3, amb: 0.17, at: at(20), folds: [{ p: [at(51, 1.4), at(44, 0.2), at(36, 1.8), at(29, 0)], w: 2, d: 0.42 }, { p: [at(47, -5), at(39, -4.4)], w: 1.6, d: 0.3, sp: false }] });
  if (cl < 0.62) { const e = at(REOG_LEN); a5Mass([['c', clbOff(e, -0.8, -0.6), clbOff(e, 0.8, 0.4), 7, 6.8]], R.raw, { grain: 0, amb: 0.06, gain: 0.36, tone: (X, Y) => 0.13 * Math.sin(Math.hypot(X - e.x, (Y - e.y) * 1.06) * 2.1) - 0.05 }); }
  else { const w = PK('#0d0604'); a5Ln([at(50.6, 1.2), at(43, 0), at(36, 1.6), at(31, 0.6)], w); }
  // the grip: leather, wound round
  a5Mass([['c', at(-REOG_BUTT + 1), at(9), 3, 3.1]], R.leather, { grain: 0, amb: 0.2, tone: (X, Y) => 0.16 * Math.sin(((X - G.hand.x) * Math.cos(dir) + (Y - G.hand.y) * Math.sin(dir)) * 1.9 + (Y - G.hand.y) * 0.4) });
  for (const [k, s] of [[30, -2.4], [38, 3.6], [44, -3.4], [35, -4.6]]) { const h = at(k, s); prPart(); prNoRim(); prDot(h, R.iron.t[5]); prDot(clbOff(h, 1, 0), R.iron.t[2]); prDot(clbOff(h, 0, 1), R.iron.t[1]); prDot(clbOff(h, 1, 1), R.iron.t[0]); }
  // the big ones' heads: a hammered square of iron, bent over
  for (let i = 0; i < n; i++) { const k = REOG_BIG[n - 1 - i] || 40; a5Mass([['c', at(k - 2.4, -9.4), at(k + 2.2, -9), 1.8, 1.6]], R.iron, { grain: 0, soft: 0, amb: 0.36 }); const h = at(k - 0.4, -10.4); prPart(); prNoRim(); prDot(h, PK(gl > 0 ? '#fff6dc' : '#c8c4b8')); prDot(clbOff(h, 1, 0), PK('#e2ddd0')); }
  if (ns > 0.3) { a5Mass([['c', at(40, -7), at(40.6, -7 - ns), 1.4, 1.5]], R.iron, { grain: 0, soft: 0, amb: 0.3 }); a5Mass([['c', at(38.2, -8 - ns), at(43, -8.2 - ns), 1.5, 1.5]], R.iron, { grain: 0, soft: 0, amb: 0.44 }); }
  if ((p.dig || 0) > 0.5) { const Y = Math.floor(2 - PR.oy); for (let y = Math.max(0, Y); y < PR.h; y++) for (let x = 0, i = y * PR.SW; x < PR.w; x++, i++) if (PR.id[i] >= first && PR.id[i] !== SMEAR) { PR.col[i] = 0; PR.id[i] = 0; } }
}
// ---------------------------------------------------------------- the man, if he is one
const reOgFist = (h, ang, R, far) => { const u = castAt(h, ang), a = far ? 0.08 : 0.2; a5Mass([['c', u(-2.8, 0.3), u(2.8, 0.3), 4.9, 4.8]], R, { grain: 0, amb: a }); const d = R.t[1], l = R.t[R.t.length - (far ? 1 : 2)]; for (const k of [-3.1, -0.5, 2.1]) { a5Ln([u(k, -4), u(k + 0.3, 2.6)], d, false); const q = u(k + 1.3, -3.6); a5Dot(q.x, q.y, l); } };
function reOgArm(s, e, h, far, o = {}) {
  const R = far ? REOG_R.skinF : REOG_R.skin, W = REOG_R.leather, a1 = Math.atan2(e.y - s.y, e.x - s.x), a2 = Math.atan2(h.y - e.y, h.x - e.x), u = castAt(s, a1 / D2R), v = castAt(e, a2 / D2R), l2 = Math.hypot(h.x - e.x, h.y - e.y), am = far ? 0.02 : 0.14;
  a5Mass([['c', s, u(5), 7.4, 6.6], ['c', u(4, -0.8), u(12, 0.6), 6.2, 5.2], ['c', u(10), e, 5.2, 4.6]], R, { dir: a1, len: 7, wid: 1.9, grain: 0.13, amb: am, at: s, folds: far ? [] : [{ p: [u(5, 4), u(10, 1.2), u(15, 3.4)], w: 2.4, d: 0.24 }] });
  a5Mass([['c', e, v(l2 * 0.3, -0.6), 5, 7], ['c', v(l2 * 0.3, -0.6), v(l2 * 0.62), 7, 6], ['c', v(l2 * 0.62), v(l2 * 0.92), 6, 4.3]], R, { dir: a2, len: 8, wid: 1.8, grain: 0.15, amb: am + 0.02, at: e, folds: [{ p: [v(1, 1.4), v(l2 * 0.4, 0.4), v(l2 * 0.74, 1.6)], w: 2.6, d: 0.24 }] });
  a5Mass([['c', v(l2 * 0.66), v(l2 * 0.86), 5.7, 4.9]], W, { grain: 0.1, amb: far ? 0 : 0.16, folds: [{ p: [v(l2 * 0.7, -6), v(l2 * 0.74, 6)], w: 1.4, d: 0.34, sp: false }, { p: [v(l2 * 0.8, -6), v(l2 * 0.83, 6)], w: 1.4, d: 0.34, sp: false }] });
  if (o.open) a5Hand(h, a2 / D2R, R, 1.42, [[-34, 5.8], [-12, 7], [10, 6.8], [30, 5.4], [-74, 4.8]]); else reOgFist(h, o.ang == null ? a2 / D2R + 90 : o.ang, R, far);
}
function reOgLeg(l, far) {
  const R = far ? REOG_R.skinF : REOG_R.skin, { H, K, F } = l, a = Math.atan2(K.y - H.y, K.x - H.x), b = Math.atan2(F.y - K.y, F.x - K.x), v = castAt(K, b / D2R), am = far ? 0.02 : 0.13;
  a5Mass([['c', H, clbOff(clbMix(H, K, 0.5), 0.8, 0), 8.2, 7.6], ['c', clbOff(clbMix(H, K, 0.5), 0.8, 0), K, 7.6, 5.9]], R, { dir: a, len: 8, wid: 1.9, grain: 0.13, amb: am, folds: far ? [] : [{ p: [clbOff(H, 3, 3), clbOff(clbMix(H, K, 0.7), 1, 2)], w: 2.6, d: 0.2, sp: false }] });
  a5Mass([['c', K, v(4.6, 1), 5.8, 6.2], ['c', v(4.6, 1), F, 6.2, 4.4]], R, { dir: b, len: 6, wid: 1.8, grain: 0.13, amb: am + 0.02 });
  if (!far) a5Mass([['c', v(6.6), v(10.4), 6, 5.2]], REOG_R.hide, { grain: 0.1, amb: 0.14, folds: [{ p: [v(5.6, -7), v(8.6, 7)], w: 1.5, d: 0.36, sp: false }, { p: [v(8.4, -7), v(11.4, 7)], w: 1.5, d: 0.36, sp: false }] });
  const tl = -Math.min(0.62, Math.max(0, (l.up || 0) - 2) * 0.055) * (far ? -1 : 1), tc = Math.cos(tl), ts = Math.sin(tl), f = (x, y) => clbOff(F, x * tc - y * ts, x * ts + y * tc); a5Mass([['c', f(-2.6, 0.5), f(3, 0.1), 3, 3.5], ['c', f(3, 0.3), f(9, 1.1), 3.4, 2.3]], R, { grain: 0, amb: far ? 0.06 : 0.2 }); for (const [x, y] of [[10.4, 0.6], [9, 1.8], [7, 2.4]]) { const q = f(x, y); a5Dot(q.x, q.y, R.t[R.t.length - (far ? 1 : 2)]); a5Dot(q.x - 1.4, q.y, R.t[0]); }
}
function reOgHead(G, p) {
  const R = REOG_R, S = R.skin, Q = G.Q, dot = (x, y, c) => prDot(Q(x, y), PK(c)), front = (p.look || 0) > 0.5;
  const k = clamp((p.knot || 0) + clamp((p.drag || 0) * 0.08, -0.6, 0.6), -1.4, 1.4), b = Q(front ? 0 : -3, -8.6);
  const tail = () => { a5Mass(a5Lock([b, Q(front ? -2 : -7, -13.5), Q((front ? -7 : -12.5) - k * 3, -12.6 - k), Q((front ? -10 : -15.5) - k * 6, -7.4 - k * 3)], 2.9, 0.7), R.hair, { dir: 2.4, len: 5, wid: 1, grain: 0.3, amb: 0.2 }); a5Mass([['c', clbOff(b, -1.2, 0.4), clbOff(b, 1.2, 0), 1.6, 1.5]], R.rust, { grain: 0, amb: 0.24 }); };
  if (front) {
    a5Mass([['c', Q(-8.4, -1), Q(-11.6, -3.4), 2, 0.9]], S, { grain: 0, amb: 0.12 }); a5Mass([['c', Q(8.4, -1), Q(11.4, -3.6), 2, 0.9]], S, { grain: 0, amb: 0.2 });
    a5Mass([['c', Q(-1.8, -3), Q(1.8, -3), 7.4, 7.4], ['p', a5Sp([[-8, -1], [-9.8, 4.6], [-7, 10], [0, 11.8], [7, 10], [9.8, 4.6], [8, -1], [0, -3]].map(([x, y]) => Q(x, y)), 4), 6, 0.8]], S, { grain: 0.08, dir: 1.2, amb: 0.14, folds: [{ p: [Q(-6.4, 3.4), Q(-3.4, 6)], w: 2, d: 0.24, sp: false }, { p: [Q(6.4, 3.4), Q(3.4, 6)], w: 2, d: 0.24, sp: false }] });
    tail(); a5Mass([['c', Q(-6.6, -3), Q(-1, -0.9), 2.1, 1.9], ['c', Q(1, -0.9), Q(6.6, -3), 1.9, 2.1]], S, { grain: 0, amb: 0.24 }); a5Mass([['c', Q(0, -0.4), Q(0, 3), 1.6, 2.9]], S, { grain: 0, amb: 0.22 });
    prPart(); prNoRim(); for (const s of [-1, 1]) { dot(s * 2.6, 0.9, '#0a0605'); dot(s * 5, 0.5, '#0a0605'); dot(s * 3.4, 1, '#ffb040'); dot(s * 4.4, 0.9, '#fff0a0'); dot(s * 3.8, 1.9, '#1e2c26'); dot(s * 1.5, 4.4, '#0d1512'); } dot(-11, 1, '#f0ac64'); dot(-11, 2, '#92401c'); return;
  }
  a5Mass([['c', G.L(9, -34), Q(-3, 2.6), 9, 7.4]], S, { grain: 0.1, dir: 0.7, amb: 0.02 });
  a5Mass([['c', Q(-2.6, -3), Q(2.2, -2.4), 7.4, 6.6], ['p', a5Sp([[-6, 0], [-1, -3], [6, -2], [10.2, 1.6], [11.4, 6.6], [8.4, 10.6], [2, 11], [-3.6, 8]].map(([x, y]) => Q(x, y)), 4), 6, 0.82]], S, { grain: 0.08, dir: 1.1, amb: 0.13, folds: [{ p: [Q(-1.6, 1.4), Q(1.6, 5), Q(0.6, 9.4)], w: 2.2, d: 0.26 }] });
  tail();
  a5Mass([['c', Q(-5.4, -0.6), Q(-9.6, -4.6), 2.2, 0.8]], S, { grain: 0, amb: 0.16 }); a5Mass([['c', Q(-1, -3.8), Q(8.6, -2.6), 2.1, 2.1]], S, { grain: 0, amb: 0.22 }); a5Mass([['c', Q(8.4, -0.6), Q(10.6, 2.4), 1.7, 2.3]], S, { grain: 0, amb: 0.24 });
  prPart(); prNoRim(); for (const [x, y, c] of [[3.4, -0.6, '#0a0605'], [4.6, -0.6, '#0a0605'], [6.8, -0.4, '#0a0605'], [4.8, 0.2, '#ffb040'], [5.8, 0.2, '#fff0a0'], [4.4, 1.2, '#1e2c26'], [5.6, 1.2, '#1e2c26'], [10.8, 3.6, '#0d1512']]) dot(x, y, c);
  prPart(); for (const [x, y, c] of [[-7.4, -0.4, '#f0ac64'], [-8.2, 0.6, '#92401c'], [-7.8, 1.8, '#cc7434'], [-6.6, 1.6, '#55200f']]) prDot(Q(x, y), PK(c));
}
function reOgPad(G) {
  const R = REOG_R, s = G.sF, up = clamp((s.y - G.el.y) / 15, -0.4, 1), f = clbFrame(s, G.lean * 1.3 - up * 34 - 4), pt = L => a5Sp(L.map(([x, y, c]) => a5ePt(f(x, y), c)), 4);
  for (const [a, b, r] of [[[-6, -7], [-10.6, -14.6], 2.1], [[0.4, -9], [-0.8, -17.6], 2.2], [[6.6, -6.6], [9, -11.4], 2]]) a5Mass([['c', f(a[0], a[1]), f(b[0], b[1]), r, b[0] > 5 ? 1.2 : 0.5]], R.iron, { grain: 0, soft: 0, amb: 0.26 });
  a5Mass([['p', pt([[-11, 3.4], [-10.6, -3.6], [-5.6, -8.8], [1.4, -9.8], [8, -7], [10.6, -0.6], [9.6, 4.4], [4, 2.4], [-4, 2.6]]), 6, 0.9]], R.iron, { grain: 0.12, dir: 0.4, amb: 0.15, folds: [{ p: [f(-6, -6), f(-2, -3), f(-3, 1)], w: 2.4, d: 0.34 }, { p: [f(5, -6), f(6.6, -2)], w: 1.8, d: 0.26, sp: false }] });
  a5Mass([['c', f(-10.6, 3.2), f(-3, 2.6), 1.3, 1.3], ['c', f(-3, 2.6), f(9.4, 4), 1.3, 1.3]], R.rust, { grain: 0.1, soft: 0, amb: 0.26 }); for (const k of [-8.4, -1.8, 4.8]) { const q = f(k, 2.8); a5Dot(q.x, q.y, R.iron.t[5]); }
}
function reOgPaint(p) {
  const R = REOG_R, G = reOgRig(p), L = G.L, held = (p.held == null ? 1 : p.held) > 0.5, cz = p.cz || 0, front = cz > 0.5 || (cz > -0.5 && !(p.ca < -60 || p.ca > 120)), P = L2 => a5Sp(L2.map(([x, y, c]) => a5ePt(L(x, y), c)), 5), g2 = held && (p.g2 || 0) > 0.6, bl = p.bel || 0;
  const mid = !front && cz > -0.5; if (!front && !mid && held) reOgClub(G, p);
  const farArm = () => reOgArm(G.sB, G.elL, G.handL, 1, { open: p.lo > 0.5, ang: g2 ? p.ca : null });
  farArm(); reOgLeg(G.back, 1);
  // his back: one great slope of it from his neck to his seat, heavier at the top than at the bottom
  a5Mass([['p', P([[9, -40], [0, -44.5], [-10, -42.5], [-18, -35], [-19.6, -25], [-16, -14], [-14.4, -4], [-12.6, 5], [-2, 7.4], [8, 6], [15, 1], [17.6, -7], [17, -16], [17.6, -24], [17, -31], [14, -37]]), 12, 0.94]], R.skin, { dir: 1.1, len: 9, wid: 2, grain: 0.13, amb: 0.1, at: L(0, -20), folds: [{ p: [L(-4, -41), L(-9, -31), L(-8, -20)], w: 3.4, d: 0.26 }, { p: [L(-15, -14), L(-7, -12), L(0, -8)], w: 3, d: 0.24 }, { p: [L(-14, -6), L(-6, -4.5)], w: 2.4, d: 0.2, sp: false }] });
  a5Mass([['p', P([[2, -37.4], [11, -38], [18.6, -31], [19, -22.6], [12.6, -17], [4, -19.6]]), 7, 0.8]], R.skin, { dir: 0.6, len: 7, wid: 1.9, grain: 0.1, amb: 0.15, folds: [{ p: [L(3, -19), L(11, -16.4), L(19, -21)], w: 2.4, d: 0.26 }] });
  a5Mass([['p', P([[3, -16], [10, -19 - bl * 0.2], [17.4, -16], [20.6 + bl * 0.4, -8 + bl * 0.3], [18, 0.6], [10, 4.4], [2.6, 1]]), 9, 0.9]], R.belly, { dir: 0.2, len: 7, wid: 2, grain: 0.09, amb: 0.1, folds: [{ p: [L(4, -10.6), L(12, -10), L(20, -11.6)], w: 2.2, d: 0.18 }, { p: [L(13.4, -5.6), L(13.6, -2.6)], w: 1.8, d: 0.4, sp: false }] });
  a5Mass([['c', L(-6, -37), L(8, -20), 1.7, 1.7], ['c', L(8, -20), L(17, -3), 1.7, 1.7]], R.rust, { grain: 0.16, amb: 0.16 });
  const cl = clamp((p.cloth || 0) + clamp((p.drag || 0) * 0.4, -5, 5), -8, 8), hy = G.hipY, c = (x, y, s) => a5ePt({ x: x + G.hx + (p.sx || 0) - cl * 0.55 * clamp((y - 3) / 14, 0, 1.2), y: hy + y }, s);
  a5Mass([['p', a5Sp([c(-13, 0), c(16, 0), c(16.4, 5), c(14.4, 11.4, 1), c(11, 9), c(8.6, 15, 1), c(4.6, 10.6), c(1, 13, 1), c(-2.6, 8.6), c(-6.6, 11.4, 1), c(-10.4, 7.4), c(-13.4, 9, 1)], 4), 4.4, 0.7]], R.hide, { dir: 1.5, len: 7, wid: 1.4, grain: 0.24, amb: 0.1, folds: [{ p: [c(3, 2), c(4.4, 7), c(3.4, 12)].map(q => ({ x: q[0], y: q[1] })), w: 2.6, d: 0.3 }, { p: [c(-7, 2), c(-6, 12)].map(q => ({ x: q[0], y: q[1] })), w: 2.4, d: 0.28, sp: false }, { p: [c(11, 2), c(12.4, 11)].map(q => ({ x: q[0], y: q[1] })), w: 2.2, d: 0.26, sp: false }] });
  a5Mass([['c', L(-14.6, 1.4), L(2, 3.8), 2.8, 3], ['c', L(2, 3.8), L(18, 0), 3, 2.7]], R.leather, { grain: 0.18, amb: 0.14 }); a5Mass([['c', L(12.6, 0.4), L(12.8, 3.4), 2.3, 2.3]], R.iron, { grain: 0, amb: 0.3 }); { const q = L(12.7, 1.9); a5Dot(q.x, q.y, R.leather.t[0]); a5Dot(q.x, q.y + 1, R.leather.t[0]); }
  for (let i = 0; i < 2 - clamp(Math.round((p.nails || 0) + (p.nail > 0.5 || p.ns > 0.3 ? 1 : 0)), 0, 2); i++) { const q = L(-7 + i * 4.6, 2); a5Mass([['c', clbOff(q, 0, 1), clbOff(q, 0.6 - cl * 0.12, 10.4), 1.3, 0.6]], R.iron, { grain: 0, soft: 0, amb: 0.3 }); a5Mass([['c', clbOff(q, -1.4, 0), clbOff(q, 1.6, 0), 1.2, 1.2]], R.iron, { grain: 0, soft: 0, amb: 0.42 }); }
  reOgLeg(G.front, 0); if (mid && held) reOgClub(G, p); reOgHead(G, p);
  if (front && held) reOgClub(G, p);
  if (p.nail > 0.5) { const h = G.handL; a5Mass([['c', clbOff(h, 0, 3), clbOff(h, 0.8, 11), 1.5, 0.6]], R.iron, { grain: 0, soft: 0, amb: 0.3 }); a5Mass([['c', clbOff(h, -2, -7), clbOff(h, 2.2, -7), 1.6, 1.6]], R.iron, { grain: 0, soft: 0, amb: 0.44 }); a5Mass([['c', clbOff(h, 0, -7), clbOff(h, 0, -3), 1.5, 1.5]], R.iron, { grain: 0, soft: 0, amb: 0.3 }); }
  if (p.lz > 0.5 && !g2) farArm(); else if (g2 && front || p.nail > 0.5) reOgFist(G.handL, g2 ? p.ca : 0, R.skinF, 1);
  reOgArm(G.sF, G.el, G.hand, 0, { open: !held && p.fist !== 1 && (p.kn || 0) < 0.5, ang: held ? p.ca : null }); reOgPad(G); return G;
}
if (REOG_R) {
  ogRig = reOgRig;          // (what flies out of his hand, who he carries and where his club is are all asked of it)
  ART.ogre.draw = (p, st, o = {}) => { prBegin(-116, -156, 116, 18); reOgPaint(p); sprKeep(st, true, o.tint, '#ffe0c0'); return st; };
}

// ---------------------------------------------------------------- how he stands and moves
{
  const A = { cl: 1, g2: 0, gl: -7, dig: 0, look: 0, cz: 0, lz: 0, hip: 0, ns: 0, kn: 0, lean: 6, drop: 1.5, ff: 13, fb: -10, tip: 3, rHx: 11, rHy: -44, ca: -127, lHx: 22, lHy: -25 };
  const P = (o, b) => ogP(Object.assign({}, A, b, o)), D = { adv: 1, g2: 1 }, W = { go: 1, run: 1, lean: 10, drop: 3 };
  const L = {
    idle: P({}), walk1: P({ adv: 0.45 }, W), walk2: P({ adv: 0.86 }, W), back1: P({ adv: 0.45, lean: 3, drop: 2 }, W),
    // ---- Nail Driver. A man drives a post like this: he sets the maul on top of it, sinks, goes up with it as tall as he'll go, and lets all of him come down
    rxMeas: P({ rHx: 11, rHy: -40, ca: -27, lean: 8, drop: 3, tip: 9, ff: 15 }, D), rxMeas2: P({ rHx: 11, rHy: -39, ca: -20, lean: 9, drop: 4, tip: 13, ff: 15 }, D),
    rxHeft: P({ rHx: 5, rHy: -40, ca: -74, lean: 11, drop: 11, tip: 2, ff: 17, fb: -13, hip: -2 }, D), rxTower: P({ rHx: 4, rHy: -82, ca: -95, lean: -3, drop: -2.5, tip: -14, ff: 10, fb: -7, cz: -1 }, D),
    rxCock: P({ rHx: 0, rHy: -79, ca: -134, lean: -10, drop: 1, tip: -10, ff: 17, ffy: 6, fb: -10, hip: -3, cz: -1 }, D), rxCockL: P({ rHx: -1, rHy: -78, ca: -140, lean: -11.5, drop: 2, tip: -9, ff: 18, ffy: 8, fb: -10, hip: -4, cz: -1 }, D),
    rxSlam: P({ rHx: 15, rHy: -38, ca: 16, cl: 0.88, lean: 13, drop: 11, tip: 10, ff: 20, fb: -14, hip: 1, cz: 1 }, D), rxSlamL: P({ rHx: 15, rHy: -37, ca: 18, cl: 0.88, lean: 14, drop: 12, tip: 13, ff: 20, fb: -14, hip: 1, cz: 1 }, D), rxSlamB: P({ rHx: 14, rHy: -41, ca: 10, cl: 0.9, lean: 10, drop: 9, tip: 4, ff: 20, fb: -14, cz: 1 }, D),
    rxHaul: P({ rHx: 11, rHy: -50, ca: -48, lean: 5, drop: 12, tip: 8, ff: 18, fb: -14, fby: 3, hip: -2, cz: 1 }, D), rxTower2: P({ rHx: 3, rHy: -82, ca: -100, lean: -5, drop: -1, tip: -14, ff: 12, fb: -9, cz: -1 }, D), rxCock2: P({ rHx: -2, rHy: -79, ca: -146, lean: -13, drop: 4, tip: -8, ff: 19, ffy: 10, fb: -11, hip: -5, cz: -1 }, D),
    rxSlam2: P({ rHx: 15, rHy: -39, ca: 15, cl: 0.88, lean: 16, drop: 14, tip: 12, ff: 21, fb: -16, fby: 1, hip: 2, cz: 1 }, D),
    // the third: right round past his own feet, both of them off the ground, and down with everything
    rxWind1: P({ rHx: 4, rHy: -34, ca: 78, cl: 0.7, lean: 11, drop: 12, tip: 12, ff: 18, fb: -14, cz: 1 }, D), rxWind2: P({ rHx: -18, rHy: -36, ca: 168, lean: 12, drop: 15, tip: 6, ff: 16, fb: -14, hip: -3, cz: 1 }, D), rxWind3: P({ rHx: -4, rHy: -74, ca: 238, lean: -12, drop: 1, air: 25, tip: -8, ff: 17, ffy: 7, fb: -4, fby: 11, cz: -1 }, D),
    rxSlam3: P({ rHx: 15, rHy: -41, ca: 377, cl: 0.88, lean: 18, drop: 16, tip: 14, ff: 23, fb: -17, hip: 3, cz: 1 }, D), rxSlam3L: P({ rHx: 15, rHy: -40, ca: 380, cl: 0.88, lean: 19, drop: 17, tip: 17, ff: 23, fb: -17, hip: 3, cz: 1 }, D),
    // the club stands in the hole it has made. He leans on it with both hands and has a look at us
    rxLean: P({ rHx: 33, rHy: -43, ca: 440, dig: 1, lean: 5, drop: 5, tip: 4, look: 1, ff: 16, fb: -11, hip: 2, cz: 1 }, D), rxLean2: P({ rHx: 32, rHy: -44, ca: 440, dig: 1, lean: 7, drop: 6.5, tip: 9, look: 1, ff: 16, fb: -11, hip: 3, cz: 1 }, D),
    rxTug: P({ rHx: 25.7, rHy: -44.5, ca: 424, dig: 1, lean: -4, drop: 9, tip: 4, ff: 19, fb: -13, hip: -4, cz: 1 }, D), rxTug2: P({ rHx: 28.4, rHy: -48.3, ca: 434, dig: 1, lean: 5, drop: 10, tip: 12, ff: 19, fb: -13, hip: -2, cz: 1 }, D), rxTug3: P({ rHx: 23.2, rHy: -43.3, ca: 418, dig: 1, lean: -7, drop: 10, tip: 2, ff: 20, ffy: 3, fb: -14, hip: -5, cz: 1 }, D),
    rxFree: P({ rHx: 15, rHy: -56, ca: 318, lean: -12, drop: 3, tip: -10, ff: 13, ffy: 7, fb: -16, hip: -7, cz: 1 }, D), rxHoist: P({ rHx: 7, rHy: -46, ca: 262, lean: -3, drop: 2, tip: -4, ff: 12, fb: -12, g2: 0.3 }, D), rxSettleA: P({ adv: 1, ca: 233, lean: 9, drop: 6, tip: 10, rHy: -42 }), rxSettle: P({ adv: 1, lean: 9, drop: 6, tip: 10, rHy: -42 }),
    // ---- Wide Swing: the club hauled in along the ground behind him; he rocks on over his front foot, goes back past his own hip with that foot in the air, and stamps
    rxDr1: P({ adv: 0.45, go: 1, run: 1, lean: 13, drop: 4, rHx: -15, rHy: -23, ca: 167, lHx: 21, lHy: -26, tip: -3, cz: -1 }), rxDr2: P({ adv: 0.9, go: 1, run: 1, lean: 13, drop: 4, rHx: -15, rHy: -23, ca: 167, lHx: 21, lHy: -26, tip: -3, cz: -1 }), rxDrS: P({ adv: 1, lean: 9, drop: 5, rHx: -14, rHy: -23, ca: 168, lHx: 19, lHy: -24, ff: 17, fb: -14, tip: -4, cz: -1 }),
    rxRock: P({ adv: 1, rHx: -14, rHy: -25, ca: 163, lHx: 23, lHy: -27, lean: 19, drop: 11, tip: 8, ff: 19, fb: -16, fby: 2, hip: 5, cz: -1 }), rxCoil: P({ rHx: -25, rHy: -42, ca: 200, lean: -12, drop: 5, tip: 2, ff: 20, ffy: 9, fb: -14, hip: -5, cz: -1 }, D), rxCoil2: P({ rHx: -27, rHy: -42, ca: 206, lean: -15, drop: 8, tip: 6, ff: 21, ffy: 13, fb: -14, hip: -7, cz: -1 }, D),
    rxSw0: P({ rHx: -13, rHy: -32, ca: 172, cl: 0.9, lean: 2, drop: 9, tip: 8, ff: 23, fb: -15, hip: 2, cz: 1 }, D), rxSwM: P({ rHx: 5, rHy: -30, ca: 96, cl: 0.36, lean: 9, drop: 11, tip: 6, ff: 24, fb: -16, hip: 5, cz: 1 }, D), rxSw1: P({ rHx: 18, rHy: -36, ca: 7, cl: 0.98, lean: 15, drop: 10, tip: 2, ff: 24, fb: -17, fby: 2, hip: 6, cz: 1 }, D),
    rxSw2: P({ rHx: 17, rHy: -37, ca: -17, lean: 14, drop: 9, tip: 0, ff: 24, fb: -16, fby: 3, hip: 7, cz: 1 }, D), rxSw3: P({ rHx: 12, rHy: -40, ca: -42, cl: 0.96, lean: 11, drop: 8, tip: -2, ff: 24, fb: -15, fby: 4, hip: 7, cz: 1 }, D),
    rxSwT: P({ rHx: 3, rHy: -40, ca: -84, cl: 0.4, lean: 1, drop: 7, tip: 0, ff: 9, fb: -9, hip: 0, cz: -1 }, D), rxSwTb: P({ fl: 0, rHx: 3, rHy: -40, ca: -84, cl: 0.4, lean: 1, drop: 7, tip: 0, ff: 9, fb: -9, hip: 0, cz: -1 }, D),
    rxSwO: P({ fl: 0, rHx: 15, rHy: -38, ca: 28, lean: 17, drop: 11, tip: 16, ff: 21, fb: -13, fby: 5, hip: 4, cz: 1 }, D), rxSwO2: P({ fl: 0, rHx: 13, rHy: -35, ca: 30, lean: 13, drop: 9, tip: 8, ff: 20, fb: -13, hip: 2, cz: 1 }, D),
    // ---- Batting Practice
    rxBtR: P({ adv: 1, lHx: 21, lHy: -42, lo: 1, lean: 4, drop: 6, tip: 4, ff: 14, fb: -12, hip: -3 }), rxBtB: P({ adv: 1, lHx: 17, lHy: -44, lo: 1, lean: -3, drop: 7, tip: 6, ff: 15, ffy: 4, fb: -12, hip: -5 }), rxBtG: P({ adv: 1, lHx: 32, lHy: -36, lo: 0, lean: 15, drop: 7, tip: 6, ff: 21, fb: -14, fby: 2, hip: 4 }), rxBtG2: P({ adv: 1, lHx: 31, lHy: -37, lo: 0, lean: 13, drop: 7, tip: 9, ff: 21, fb: -13, hip: 2 }),
    rxBtU: P({ adv: 1, lHx: 32, lHy: -64, lo: 0, lean: 0, drop: 0, tip: -10, ff: 15, fb: -13, hip: -2 }), rxBtU2: P({ adv: 1, lHx: 30, lHy: -56, lo: 0, lean: 4, drop: 5, tip: -2, ff: 16, fb: -13 }), rxBtT: P({ adv: 1, lHx: 29, lHy: -73, lo: 1, lean: -4, drop: -1, air: 2, tip: -18, ff: 15, fb: -11, hip: -2 }),
    rxBtS: P({ rHx: -9, rHy: -50, ca: -152, lean: -6, drop: 7, tip: -10, ff: 18, fb: -15, hip: -5, cz: -1 }, D), rxBtC: P({ rHx: -15, rHy: -47, ca: -170, lean: -12, drop: 8, tip: -4, ff: 21, ffy: 10, fb: -14, hip: -8, cz: -1 }, D), rxBtM: P({ rHx: 0, rHy: -40, ca: -258, cl: 0.4, lean: 4, drop: 10, tip: 2, ff: 23, fb: -16, hip: 2, cz: 1 }, D),
    rxBtH: P({ rHx: 16, rHy: -44, ca: -366, lean: 14, drop: 9, tip: -2, ff: 24, fb: -17, fby: 3, hip: 6, cz: 1 }, D), rxBtF: P({ rHx: 3, rHy: -62, ca: -452, lean: 2, drop: 5, tip: -4, ff: 22, fb: -12, fby: 5, hip: 5, g2: 0.7, cz: -1 }, D), rxBtF2: P({ adv: 1, rHx: 5, rHy: -40, ca: -474, lean: 3, drop: 5, tip: 4, ff: 14, fb: -9, hip: 1, lHx: 12, lHy: -20 }),
    rxTurn: P({ adv: 1, rHx: 5, rHy: -38, ca: -98, cl: 0.55, lean: 1, drop: 4, tip: 3, ff: 6, fb: -6, lHx: 8, lHy: -21, cz: -1 }), rxTurnB: P({ fl: 0, adv: 1, rHx: 5, rHy: -38, ca: -98, cl: 0.55, lean: 1, drop: 4, tip: 3, ff: 6, fb: -6, lHx: 8, lHy: -21, cz: -1 }), rxAway: P({ fl: 0, adv: 0.9 }, W), rxAway2: P({ fl: 0, adv: 0.1 }, W), rxTurnH: P({ fl: 0, adv: 0, rHx: 5, rHy: -38, ca: -98, cl: 0.55, lean: 1, drop: 4, tip: 3, ff: 6, fb: -6, lHx: 8, lHy: -21, cz: -1 }), rxTurnI: P({ adv: 0, rHx: 5, rHy: -38, ca: -98, cl: 0.55, lean: 1, drop: 4, tip: 3, ff: 6, fb: -6, lHx: 8, lHy: -21, cz: -1 }),
    // ---- Boomerang Club: once round, leaning out against it; then his fists on the ground like the big apes, till it comes back
    rxRc: P({ rHx: -24, rHy: -38, ca: 190, lean: -9, drop: 9, tip: 6, ff: 19, ffy: 5, fb: -14, hip: -5, g2: 1, cz: -1 }), rxRm: P({ rHx: 5, rHy: -32, ca: 92, cl: 0.38, lean: 2, drop: 9, tip: 4, ff: 10, fb: -9, g2: 1, cz: 1 }), rxRmB: P({ fl: 0, rHx: 5, rHy: -32, ca: 92, cl: 0.38, lean: 2, drop: 9, tip: 4, ff: 10, fb: -9, g2: 1, cz: 1 }), rxRb: P({ fl: 0, rHx: 21, rHy: -38, ca: 4, lean: -6, drop: 9, tip: 2, ff: 12, fb: -10, hip: -5, g2: 1, cz: 1 }),
    rxRn: P({ fl: 0, rHx: 3, rHy: -40, ca: -86, cl: 0.36, lean: -2, drop: 7, tip: 2, ff: 9, fb: -10, g2: 1, cz: -1 }), rxRnB: P({ rHx: 3, rHy: -40, ca: -94, cl: 0.36, lean: -2, drop: 7, tip: 2, ff: 9, fb: -10, g2: 1, cz: -1 }), rxRl: P({ rHx: 25, rHy: -45, ca: -8, lean: 12, drop: 9, tip: 2, ff: 24, fb: -15, fby: 3, hip: 5, g2: 0, lHx: 6, lHy: -30, cz: 1 }), rxRlF: P({ held: 0, rHx: 22, rHy: -30, lean: 18, drop: 12, tip: 6, ff: 24, fb: -13, fby: 6, hip: 7, lHx: 12, lHy: -18 }),
    rxRk1: P({ held: 0, kn: 1, rHx: 16, rHy: -18, lean: 19, drop: 11, tip: -14, ff: 14, fb: -16, lHx: 23, lHy: -18, hip: -3 }), rxRk2: P({ held: 0, kn: 1, rHx: 19, rHy: -19, lean: 17, drop: 10, tip: -18, ff: 11, fb: -14, lHx: 15, lHy: -20, hip: -1 }), rxRk3: P({ held: 0, kn: 1, rHx: 13, rHy: -21, lean: 16, drop: 9, tip: -22, ff: 13, fb: -13, lHx: 23, lHy: -19, hip: -2 }), rxRk4: P({ held: 0, kn: 1, rHx: 14, rHy: -28, lean: 9, drop: 6, tip: -20, ff: 14, fb: -12, lHx: 20, lHy: -26 }),
    rxRr: P({ held: 0, rHx: 14, rHy: -34, lean: -1, drop: 3, tip: -26, ff: 15, fb: -12, lHx: 14, lHy: -30 }), rxRd: P({ held: 0, rHx: 17, rHy: -30, lean: 19, drop: 14, tip: 20, ff: 18, fb: -15, lHx: 20, lHy: -30, hip: -2 }), rxRu: P({ held: 0, rHx: 15, rHy: -70, lean: -6, drop: 5, tip: -20, ff: 14, fb: -13, lHx: 16, lHy: -28, hip: -2 }), rxRh: P({ held: 1, rHx: 17.9, rHy: -65.9, ca: -140, lean: -8, drop: 5, tip: -14, ff: 15, fb: -14, lHx: 15, lHy: -28, hip: -3 }),
    rxRj: P({ held: 1, sx: 5, rHx: 26, rHy: -46, ca: -46, cl: 0.9, lean: 14, drop: 8, tip: 6, ff: 20, fb: -18, fby: 5, lHx: 4, lHy: -30, hip: 5, cz: 1 }), rxRq: P({ held: 1, sx: 3, rHx: 12, rHy: -44, ca: -96, lean: 5, drop: 7, tip: 8, ff: 16, fb: -13, hip: 1 }),
    // ---- Hammer It In: the club pinned to the ground under his foot, a cart nail as long as a hand stood up on it, and his fist
    rxN1: P({ lHx: 9, lHy: -20, lean: 8, drop: 3, tip: 14 }), rxN2: P({ lHx: 21, lHy: -44, nail: 1, lean: 4, drop: 2, tip: 4 }), rxN3: P({ rHx: 4, rHy: -38, ca: 40, lHx: 37, lHy: -33, nail: 1, lean: 15, drop: 9, tip: 16, ff: 25, ffy: 12, fb: -13, cz: 1 }),
    rxN4: P({ rHx: 7, rHy: -37, ca: 40, lHx: 15, lHy: -84, lz: 1, lean: 5, drop: 7, tip: 16, ff: 25, ffy: 12, fb: -13, hip: -2, cz: 1 }), rxN5: P({ rHx: 3, rHy: -39, ca: 40, lHx: 38, lHy: -34, lz: 1, lean: 17, drop: 10, tip: 18, ff: 25, ffy: 12, fb: -14, hip: 1, cz: 1 }), rxN5b: P({ rHx: 3, rHy: -39, ca: 40, lHx: 38, lHy: -31, lz: 1, lean: 17, drop: 10, tip: 18, ff: 25, ffy: 12, fb: -14, hip: 1, cz: 1 }),
    rxN6: P({ rHx: 8, rHy: -34, ca: 40, lHx: 4, lHy: -86, lz: 1, lean: -5, drop: 4, tip: 14, ff: 25, ffy: 9, fb: -12, hip: -5, cz: 1 }), rxN7: P({ rHx: 2, rHy: -42, ca: 40, lHx: 37, lHy: -31, lz: 1, lean: 20, drop: 13, tip: 20, ff: 25, ffy: 14, fb: -15, hip: 3, cz: 1 }),
    rxN8: P({ rHx: 11, rHy: -38, ca: 38, g2: 1, gl: 9, lean: 3, drop: 11, tip: 6, ff: 23, ffy: 9, fb: -15, hip: -6, cz: 1 }), rxN9: P({ rHx: 14, rHy: -56, ca: -50, g2: 1, lean: -11, drop: 3, tip: -10, ff: 16, ffy: 5, fb: -15, hip: -6, cz: 1 }), rxN10: P({ rHx: 15, rHy: -44, ca: -84, cl: 0.9, lean: 3, drop: 2, tip: -4, ff: 14, fb: -11, cz: 1 }),
    // ---- thrown, and swung back; on his knees
    rxHt: P({ lean: -12, tip: -20, drop: 7, ff: 13, ffy: 6, fb: -18, rHx: -3, rHy: -42, lHx: 27, lHy: -43, hip: -7 }), rxHb: P({ lean: 14, tip: 14, drop: 6, ff: 16, fb: -12, rHx: 9, rHy: -35, lHx: 20, lHy: -20, hip: 3 }),
    down: P({ rHx: 23, rHy: -26, ca: 20, lHx: 16, lHy: -18, ff: 6, ffy: 0, fb: -17, fby: 0, drop: 14, lean: 12, tip: 22, cz: 1 }),
    lfDrag: P({ go: 1, run: 1, lean: 13, drop: 4, rHx: -15, rHy: -23, ca: 167, lHx: 21, lHy: -26, tip: -3, cz: -1 }), lfDragStop: P({ lean: 8, rHx: -14, rHy: -23, ca: 168, lHx: 18, lHy: -23, drop: 6, ff: 16, fb: -13, tip: 6, cz: -1 }), lfHeave: P({ rHx: 10, rHy: -48, g2: 1, ca: 318 - 360, lean: -7, tip: -2, drop: 7, ff: 15, fb: -13, hip: -4, cz: 1 }), lfHeave2: P({ rHx: 6, rHy: -54, ca: -96, lean: -4, tip: -6, drop: 0, ff: 13, fb: -11, hip: -1 }), lfShrug: P({ rHy: -41, lean: 10, tip: 10, drop: 5 }),
    lfReel: P({ rHx: 16, rHy: -34, ca: 26, lHx: 8, lHy: -46, lean: -11, tip: -20, drop: 4, ff: 12, ffy: 3, fb: -15, hip: -5, cz: 1 }), lfKnees: P({ rHx: 21, rHy: -26, ca: 10, lHx: 18, lHy: -18, lean: 8, tip: 16, drop: 14, ff: 5, ffy: 0, fb: -18, fby: 1, cz: 1 }), lfSway: P({ rHx: 21, rHy: -25, ca: 12, lHx: 15, lHy: -16, lean: 13, tip: 28, drop: 15, ff: 5, fb: -18, fby: 1, cz: 1 }), lfFace: P({ rHx: 24, rHy: -26, ca: 0, lHx: 24, lHy: -28, lo: 1, lean: 10, tip: 22, drop: 1, ff: 3, ffy: 2, fb: -4, fby: 4, cz: 1 }),
  };
  L.home = L.idle; for (const k in L) OG_POSES[k] = L[k]; for (const k in OG_POSES) for (const c in A) if (OG_POSES[k][c] === undefined) OG_POSES[k][c] = A[c];
}

// ---------------------------------------------------------------- what he leaves behind: the paving itself
// the real floor of whatever field it is, a piece of it, read once:   { d: its pixels, x, y, w, h }
const reOgFloor = (x, y, w, h) => { x = Math.round(x); y = Math.round(y); try { return { d: Stage.bg.getContext('2d').getImageData(x + Stage.M, y + Stage.M, w, h).data, x, y, w, h }; } catch (e) { return null; } };
const reOgHex = T => T.map(c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
// a color as few as possible of them: k how bright, w how much of the lit tone is in it
const REOG_C = new Map(), reOgTo = v => (v < 0 ? 0 : v > 255 ? 255 : v) >> 3;
function reOgCol(r, g, b) { const i = reOgTo(r) << 10 | reOgTo(g) << 5 | reOgTo(b); let s = REOG_C.get(i); if (!s) { s = '#' + [i >> 10 & 31, i >> 5 & 31, i & 31].map(v => (v << 3 | v >> 2).toString(16).padStart(2, '0')).join(''); REOG_C.set(i, s); } return s; }
// the color at (x, y) of that piece of floor, k times as bright
function reOgTex(F, H, x, y, k) { if (F) { const X = ((Math.round(x) % F.w) + F.w) % F.w, Y = ((Math.round(y) % F.h) + F.h) % F.h, i = (Y * F.w + X) * 4; if (F.d[i + 3] > 200) return reOgCol(F.d[i] * k, F.d[i + 1] * k, F.d[i + 2] * k); } const h = hash2(x >> 1, y >> 1, 5), c = H[h > 0.8 ? 3 : 2]; return reOgCol(c[0] * k, c[1] * k, c[2] * k); }
// THE PIT: the paving under somebody driven down like a post. It breaks into its flags, and every one of them sinks toward the middle, further with every blow; it stays
//   { x, y, S: [[when, how far out, how deep]...], T, seed, life, floor: true }
FX_KINDS.reOgPit = (q, e, u, dt, t) => {
  const M = e.M || (e.M = Math.max(...e.S.map(s => s[1]), e.max || 0)), sq = 0.37, X = Math.ceil(M * 1.06), Y = Math.ceil(M * sq * 1.08), dn = 18, W = X * 2 + 1, H = Y * 2 + 1 + dn;
  if (!e.c) {
    e.T = e.T || RE_G(); e.c = document.createElement('canvas'); e.c.width = W; e.c.height = H; e.g = e.c.getContext('2d'); e.im = e.g.createImageData(W, H); e.F = reOgFloor(e.x - X, e.y - Y, W, Y * 2 + 1); const sd = e.seed || 1, h = (i, j) => hash2(i, j, sd);
    // the flags: a small one in the middle, five round it, nine round those
    const C = M < 22 ? [] : [[0, 0]]; for (const [n, r, a] of M < 22 ? [[5, 0.52, 0.3]] : M < 32 ? [[7, 0.64, 0.2]] : [[5, 0.36, 0.3], [9, 0.76, 0.1]]) for (let i = 0; i < n; i++) { const b = (i + a + 0.45 * (h(i, n) - 0.5)) / n * TAU, d = r * (0.86 + 0.28 * h(i, n + 1)); C.push([Math.cos(b) * d, Math.sin(b) * d]); }
    e.C = C.map(([a, b], i) => ({ a, b, d: Math.hypot(a, b), z: (h(i, 3) - 0.5) * 2.6, k: (h(i, 4) - 0.5) * 0.24, tx: (h(i, 5) - 0.5) * 0.07 })); e.id = new Int16Array(W * (Y * 2 + 1)).fill(-1); e.gap = new Float32Array(W * (Y * 2 + 1));
    for (let j = 0; j <= Y * 2; j++) for (let i = 0; i < W; i++) { const nx = (i - X) / M, ny = (j - Y) / (M * sq), wob = 0.05 * (hash2(i >> 2, j >> 1, sd) - 0.5); let a = 9, b = 9, n = 0; for (let k = 0; k < C.length; k++) { const g = Math.hypot(nx - C[k][0] + wob, ny - C[k][1]); if (g < a) { b = a; a = g; n = k; } else if (g < b) b = g; } const o = Math.hypot(nx, ny); if (o > 0.9 + 0.12 * hash2(Math.floor((Math.atan2(ny, nx) + 3.2) * 2.6), 6, sd)) continue; e.id[j * W + i] = n; e.gap[j * W + i] = (b - a) * M; }
    e.n = -1; e.HX = reOgHex(e.T);
  }
  let n = 0; while (n + 1 < e.S.length && t >= e.S[n + 1][0]) n++; const s = e.S[n], k = clamp((t - s[0]) / 0.07, 0, 1), rock = t - s[0] < 0.4 ? Math.round(3 * Math.sin((t - s[0]) * 34) * Math.exp(-(t - s[0]) * 9)) : 0, key = n * 100 + Math.round(k * 8) * 10 + rock;
  if (e.key !== key) {          // (only while something moves)
    e.key = key; const p = n ? e.S[n - 1] : [0, s[1] * 0.4, 0], R = lerp(p[1], s[1], k) / M, D = lerp(p[2], s[2], k), B = e.im.data, F = e.F, HX = e.HX; B.fill(0); const put = (i, c, v) => { i *= 4; B[i] = clamp(c[0] * v, 0, 255); B[i + 1] = clamp(c[1] * v, 0, 255); B[i + 2] = clamp(c[2] * v, 0, 255); B[i + 3] = 255; }, on = id => id >= 0 && e.C[id].d < R * 0.98, inn = (i, j) => j >= 0 && j <= Y * 2 && on(e.id[j * W + i]);
    for (let j = 0; j <= Y * 2; j++) for (let i = 0; i < W; i++) if (inn(i, j)) put(j * W + i, HX[0], M < 22 ? 0.9 : 0.42);          // the earth under it, black
    for (let j = 0; j <= Y * 2; j++) for (let i = 0; i < W; i++) {
      const o = j * W + i, id = e.id[o]; if (!on(id)) continue; const P = e.C[id], nx = (i - X) / M, ny = (j - Y) / (M * sq), r = Math.hypot(nx, ny), deep = clamp(1 - r / R, 0, 1); if (e.gap[o] < (M < 32 ? 0.8 : 1.1) + 1.5 * deep) continue;
      // each flag is a flat thing: it tips in toward the middle and stands a little higher or lower than the next
      const z = D * clamp(1 - P.d / R, 0, 1) + (P.d - r) * D * 1.15 + P.z * (0.3 + D * 0.1) + (nx - P.a) * M * P.tx + (id % 3 ? rock * 0.4 : -rock * 0.3) + 1, jj = Math.round(j + z), wall = jj > Y * 2 || !inn(i, jj); if (wall && jj > j) continue; const d = jj * W + i; if (d < 0 || d >= W * H) continue;
      const up = j > 0 ? e.gap[o - W] < (M < 32 ? 0.8 : 1.1) + 1.5 * deep || e.id[o - W] !== id : true, v = (0.8 + 0.2 * ny + P.k) * (1 - 0.46 * deep * Math.min(1, D / 7)); let c = HX[2]; if (F) { const f = o * 4; c = [F.d[f], F.d[f + 1], F.d[f + 2]]; }
      if (up) put(d, [c[0] * 0.62 + HX[4][0] * 0.38, c[1] * 0.62 + HX[4][1] * 0.38, c[2] * 0.62 + HX[4][2] * 0.38], (ny > -0.5 ? 1 : 0.76) * (1 - 0.3 * deep)); else put(d, c, v); if (d + W < W * H && inn(i, jj + 1)) put(d + W, HX[1], 0.6 + 0.2 * ny);
    }
    for (let i = 0; i < W; i++) { let lo = -1; for (let j = 0; j <= Y * 2; j++) if (inn(i, j)) lo = j; if (lo > Y * 0.9 && lo + 1 < H) put((lo + 1) * W + i, hash2(i >> 2, 2, 7) > 0.3 ? HX[4] : HX[3], hash2(i >> 2, 1, 7) > 0.24 ? 0.86 : 0.6); }          // the near side of the hole: the edge of what still lies flat
    e.g.putImageData(e.im, 0, 0);
  }
  const a = u > 0.86 ? Math.ceil((1 - u) / 0.14 * 4) / 4 : 1, a0 = q.globalAlpha; if (a <= 0) return; q.globalAlpha = a0 * a; q.drawImage(e.c, Math.round(e.x) - X, Math.round(e.y) - Y); q.globalAlpha = a0;
};
// a flag of the paving standing up on one edge: from a to b along the ground, h high, its top leaning (lx, ly) away; its face in shadow, the edge at the top as thick as it is and lit
function reOgSlab(q, a, b, h, lx, ly, F, H, o = {}) {
  const T = o.T, k0 = o.k || 0.6, sd = o.seed || 1, w = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(w * 1.15)), m = Math.max(1, Math.ceil(Math.hypot(h, lx) * 1.15)), side = o.side || 1, r = j => hash2(j, 3, sd), hi = r(1) > 0.5, K = [0, 0.26 + 0.12 * r(2), 0.62 + 0.14 * r(4), 1], Z = [0.5 + 0.26 * r(5), hi ? 1 : 0.74 + 0.12 * r(6), hi ? 0.8 + 0.1 * r(7) : 1, 0.44 + 0.26 * r(8)], cr = 0.3 + 0.36 * r(9), lit = o.lit == null ? 4 : o.lit, Bt = o.bite;
  for (let i = 0; i <= n; i++) {
    const u = i / n, g = u < K[1] ? 0 : u < K[2] ? 1 : 2, bx = a[0] + (b[0] - a[0]) * u, by = a[1] + (b[1] - a[1]) * u, top = lerp(Z[g], Z[g + 1], (u - K[g]) / (K[g + 1] - K[g])) - 0.05 * hash2(i >> 1, 4, sd), mm = Math.round(m * top);
    for (let j = 0; j <= mm; j++) { const v = j / m, x = Math.round(bx + lx * v), y = Math.round(by - h * v + ly * v), c = w > 14 && Math.abs(u - cr - 0.3 * (v - 0.4) - 0.05 * Math.sin(v * 13)) < 0.55 / w ? 0.42 : 1, bt = Bt ? Math.hypot(u * w - Bt[0] * w, (v - Bt[1]) * h) - Bt[2] - 1.6 * hash2(i >> 2, j >> 2, sd) : 9; if (bt < 0) continue; if (bt < 1.4) { fxPx(q, x, y, T[v < Bt[1] ? 4 : 1]); continue; } fxPx(q, x, y, i < 1 || i >= n ? T[side > 0 === i < 1 ? 0 : 1] : reOgTex(F, H, bx, by + v * h * 0.8 - 6, k0 * c * (0.56 + 0.5 * v))); }
    const X = Math.round(bx + lx * mm / m), Y = Math.round(by - h * mm / m + ly * mm / m); if (Bt && Math.hypot(u * w - Bt[0] * w, (mm / m - Bt[1]) * h) < Bt[2] + 1.5) continue; fxPx(q, X, Y - 1, T[Math.max(1, lit - 2)]); fxPx(q, X, Y - 2, T[g === (side > 0 ? 2 : 0) ? lit - 1 : lit]);
  }
}
// THE COLLAR: the flags round the far side of them tip up out of the ground and lean in over them. One, then two, then all of them; and those last stand till the club comes out of the hole      { R, i: which blow, fall: when they drop back }
const REOG_UP = [[[6, -5, 32, 21, 7]], [[-17, -4, 26, 21, -9], [15, -6, 34, 31, 8]], [[-15, -8, 32, 31, 6], [17, -9, 38, 43, -5], [-34, 2, 21, 14, -9], [35, 1, 26, 29, 12]]];
FX_KINDS.reOgRise = EnPaint.wrap((q, e, u, dt, t) => {
  const T = e.T5 || (e.T5 = RE_G()), H = e.HX || (e.HX = reOgHex(T)), i = clamp(e.i || 0, 0, 2), s = e.R / 40, L = REOG_UP[i], d = e.dir || 1; if (!e.F) e.F = reOgFloor(e.x - 60, e.fy - 24, 120, 40) || {}; const F = e.F.d ? e.F : null, gone = u > 0.9;
  if (gone) return; const fall = e.fall == null ? (i === 2 ? 2.4 : 0.3 + 0.07 * i) : e.fall - e.t0;
  L.forEach(([x, y, w, h, l], n) => {
    const at = 0.018 * Math.abs(x) / 10, up = bxPop(dt - at, 0.085), f = clamp((dt - fall - 0.03 * n) / 0.17, 0, 1), k = up * (1 - f * f), wob = Math.sin((dt - at) * 40) * Math.exp(-(dt - at) * 10) * 2; if (dt < at || up <= 0) return; const c = [e.x + d * x * s, e.fy + y * s + 1], tilt = 0.12 * x * s * (x < 0 ? -1 : 1) * 0.3, a = [c[0] - w * s / 2, c[1] + (x < -8 ? tilt : x > 8 ? -tilt : 0) * d], b = [c[0] + w * s / 2, c[1] + (x < -8 ? -tilt : x > 8 ? tilt : 0) * d];
    if (f >= 1) return;
    for (let g = -1; g < w * s + 1; g++) for (let j = 0; j < 3; j++) fxPx(q, Math.round(a[0] + g), Math.round(c[1] + j), T[0]);          // the slot it came out of
    reOgSlab(q, a, b, h * s * k, d * (l + wob) * s * k, (1 - k) * 5, F, H, { T, k: (i === 2 && n < 2 ? 0.46 : 0.58) + (x * d > 0 ? 0.07 : 0), lit: i === 2 && n < 2 ? 3 : 4, seed: 5 + n + i * 7, side: x * d > 0 ? -1 : 1 });
  });
});
// two or three low flags wedged up in front of their shins: they are in it, not on it      { n, fall }
FX_KINDS.reOgLip = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), H = e.HX || (e.HX = reOgHex(T)); if (!e.F) e.F = reOgFloor(e.x - 30, e.y - 8, 60, 24) || {}; const F = e.F.d ? e.F : null, fl = e.fall ? clamp((e.t0 + dt - e.fall) / 0.2, 0, 1) : 0, k = bxPop(dt, 0.08) * (1 - fl); if (k <= 0.05) return;
  for (const [x, y, w, h, l] of [[-13, 4, 15, 6, -3], [3, 6, 18, 8, 1], [17, 3, 13, 6, 4]].slice(0, e.n)) reOgSlab(q, [e.x + x - w / 2, e.y + y], [e.x + x + w / 2, e.y + y + (x > 5 ? -1 : x < -5 ? 1 : 0)], h * e.k * k, l, 0, F, H, { T, k: 0.62, lit: 3, seed: 31 + x });
});
// A FLAGSTONE STRUCK OUT OF ITS BED: over and over on its corners, away along the court, and flat      { R: half its side, dir, seed }
FX_KINDS.reOgWheel = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), H = e.HX || (e.HX = reOgHex(T)), s = e.R, d = e.dir || 1, sd = e.seed || 1; if (!e.F) e.F = reOgFloor(e.x - 40, e.fy - 14, 80, 34) || {}; const F = e.F.d ? e.F : null, end = 0.62, r = Math.min(dt, end), go = 1 - Math.exp(-r * 4.2), x = e.x + d * (4 + 78 * go), hop = r < 0.3 ? 20 * Math.sin(Math.PI * clamp(r / 0.3, 0, 1)) : 8 * Math.sin(Math.PI * (r - 0.3) / 0.32), flat = clamp((dt - end + 0.1) / 0.16, 0, 1), a = d * (0.5 + 7.6 * go) + (1 - flat) * 0, sy = 1 - 0.66 * flat * flat, gone = bxFade(u, 0.8);
  const y = e.fy - 4 - Math.max(0, hop) - s * (1.12 - 0.12 * Math.abs(Math.sin(2 * a))) * (1 - flat) * sy, c = Math.cos(a), z = Math.sin(a), cut = (A, B) => { const m = Math.floor((B + s) / (2 * s) * 5), n = Math.floor((A + s) / (2 * s) * 5); return Math.abs(A) > s * (1 - 0.12 * hash2(m, A > 0 ? 1 : 2, sd)) || Math.abs(B) > s * 0.86 * (1 - 0.12 * hash2(n, B > 0 ? 3 : 4, sd)) || A - B > s * 1.52; };
  const N = Math.ceil(s * 1.42), th = Math.round(5 - flat); for (let pass = 0; pass < 2; pass++) for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
    const A = i * c + j / 1 * z, B = -i * z + j * c; if (cut(A, B)) continue; const Y = Math.round(y + j * sy), X = Math.round(x + i); if (gone > 0 && hash2(X, Y, 3) < gone) continue;
    if (!pass) { for (let g = th; g > 0; g--) fxPx(q, X - d * Math.round(g * 0.6 * (1 - flat)), Y + g, g > th - 1 ? T[0] : T[g > 2 ? 0 : 1]); continue; }
    const o = 1.5, lit = cut((i + 0.5 * o) * c + (j - o) * z, -(i + 0.5 * o) * z + (j - o) * c), dark = cut((i - 0.4 * o) * c + (j + o) * z, -(i - 0.4 * o) * z + (j + o) * c), vein = Math.abs(A * 0.6 + B - s * 0.2 + 2 * Math.sin(A * 0.4)) < 0.7 && A < s * 0.4; fxPx(q, X, Y, lit ? T[flat > 0.5 ? 3 : 4] : dark ? T[1] : vein ? T[1] : reOgTex(F, H, e.x + A, e.fy + B * 0.5, 0.52 + 0.2 * flat + 0.05 * (A > B ? 1 : 0)));
  }
});
// ONE SPLINTER of his own club, as long as they are tall: it peels off, goes the way they go, stands in the ground and shakes      { R: how long, dir }
function reOgStick(q, x, y, a, L, w, T, sd, cutY) {
  const c = Math.cos(a), s = Math.sin(a), N = Math.ceil(L / 2 + w + 1), r = (i, j) => hash2(i, j, sd); for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
    const A = i * c + j * s, B = -i * s + j * c, u = A / L + 0.5; if (u < 0 || u > 1) continue; const W = w * (0.82 + 0.1 * Math.sin(A * 0.21 + sd) + (u < 0.5 ? 0.12 : 0)), z = clamp(Math.floor((B / W + 1) * 1.5), 0, 2); if (Math.abs(B) > W || u < [0.1, 0, 0.17][z] * (0.7 + 0.6 * r(z, 1)) || u > 1 - [0.24, 0.02, 0.13][z] * (0.7 + 0.6 * r(z, 2))) continue;
    const X = Math.round(x + i), Y = Math.round(y + j); if (cutY != null && Y > cutY) continue; const lo = B * (c < 0 ? -1 : 1), gr = Math.sin(B * 2 + Math.sin(A * 0.1 + sd) * 1.3); fxPx(q, X, Y, lo > W - 1.6 ? T[0] : lo < -W + 1.2 ? T[w < 2 ? 3 : 5] : lo > W * 0.36 ? T[1] : gr > 0.6 ? T[1] : lo < -W * 0.3 ? T[3] : T[2]);
  }
}
const REOG_WOOD = ['#170c06', '#3a2414', '#64432a', '#87603a', '#a87c4c', '#ecc88c'];
FX_KINDS.reOgStave = EnPaint.wrap((q, e, u, dt) => {
  const d = e.dir || 1, L = e.R * 1.5, land = 0.26, k = clamp(dt / land, 0, 1), gone = bxFade(u, 0.82), sd = e.seed || 3; if (gone > 0.6) return; const x = e.x + d * (2 + 50 * (1 - (1 - k) ** 1.7)), top = e.fy - 34 - 16 * Math.sin(Math.PI * Math.min(1, k * 1.1)), a1 = d > 0 ? 0.98 : Math.PI - 0.98, a0 = d > 0 ? -0.5 : Math.PI + 0.5, q1 = dt - land, a = dt < land ? lerp(a0, a1, k * k) : a1 + 0.13 * Math.sin(q1 * 46) * Math.exp(-q1 * 6), rest = [x + d * 0, e.fy + 1];
  if (dt < land) reOgStick(q, x, lerp(top, e.fy - L * 0.34, k * k), a, L, 4.6, REOG_WOOD, sd); else { const h = L * 0.4; reOgStick(q, rest[0] - Math.cos(a) * h, rest[1] - Math.sin(a) * h, a, L, 4.6, REOG_WOOD, sd, Math.round(e.fy)); const T = e.T5 || (e.T5 = RE_G()); for (const [i, w, c] of [[-7, 6, 3], [-4, 9, 0], [3, 6, 2]]) for (let g = 0; g < w; g++) fxPx(q, Math.round(rest[0] + i + g), Math.round(rest[1] + (c === 0 ? 0 : 1)), T[c]); }
});
// pieces: of the paving, or of his club. They go up, come down, hop once and lie there      { n, w, up, sp, dir, s: how big, oak }
FX_KINDS.reOgBits = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), sd = e.seed || 1, gone = bxFade(u, 0.7); for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, sd); if (h(9) < gone) continue; const s = dt - 0.03 * h(8), dr = e.dir ? e.dir * (0.25 + h(1)) : (h(1) - 0.5) * 2, vx = dr * (e.sp || 70), vz = (e.up || 90) * (0.45 + 0.6 * h(2)), g = 560, z0 = (e.z || 0) * h(3), D = (vz + Math.sqrt(vz * vz + 2 * g * z0)) / g, D2 = vz * 0.5 / g; if (s <= 0) continue; const y0 = (e.fy == null ? e.y : e.fy) + (h(4) - 0.4) * 9; let x = e.x + (h(5) - 0.5) * (e.w || 20) + vx * Math.min(s, D), z = 0, a = i + dr * 9 * Math.min(s, D);
    if (s < D) z = z0 + vz * s - g / 2 * s * s; else { const r = s - D; x += vx * 0.35 * Math.min(r, D2); a += dr * 5 * Math.min(r, D2); if (r < D2) z = vz * 0.25 * r - g / 2 * r * r; } z = Math.max(0, z); const r = (e.s || 2.4) * (0.6 + 0.8 * h(6)), down = s > D + D2;
    if (e.oak) reOgStick(q, x, y0 - z - 1, down ? 0.12 * (h(7) - 0.5) : a, r * 4.2, Math.max(1.3, r * 0.62), REOG_WOOD, i + sd); else { if (down) { for (let k = -Math.round(r); k <= r; k++) fxPx(q, Math.round(x + k), Math.round(y0 + r * 0.5) + 1, T[0]); } enRock(q, x, y0 - z - r * 0.5, r, down ? Math.round(a) : a, [T[0], T[0], T[1], i % 3 ? T[2] : T[3]], 0, sd + i); }
  }
});
// what the club tears open on its way round: one trench, a flag's thickness deep, its far lip standing      { P: [[time, x, y, w]...] }
FX_KINDS.reOgTrench = EnPaint.wrap((q, e, u, dt, t) => {
  const T = e.T5 || (e.T5 = RE_G()), H = e.HX || (e.HX = reOgHex(T)), P = e.P, gone = bxFade(u, 0.75), sd = e.seed || 5; if (!e.F) e.F = reOgFloor(e.x - 60, e.y - 14, 120, 40) || {}; const F = e.F.d ? e.F : null; let run = 0; for (let i = 1; i < P.length; i++) {
    const [t0, x0, y0, w0] = P[i - 1], [t1, x1, y1, w1] = P[i], L = Math.max(1, Math.ceil(Math.abs(x1 - x0) + Math.abs(y1 - y0) * 0.6)), k = clamp((t - t0) / Math.max(0.001, t1 - t0), 0, 1); for (let g = 0; g < L * k; g++, run++) {
      const f = g / L, z = smooth(f), x = Math.round(lerp(x0, x1, f)), y = Math.round(lerp(y0, y1, z)), n = Math.floor(run / 7), w = Math.max(1, Math.round(lerp(w0, w1, f) * (0.7 + 0.6 * hash2(n, 1, sd)))), cut = hash2(n, 2, sd), age = t - lerp(t0, t1, f); if (hash2(n, 3, sd) < gone) continue; for (let j = 0; j < w; j++) fxPx(q, x, y + j, j === 0 && w > 2 ? T[1] : T[0]); fxPx(q, x, y + w, cut > 0.25 ? T[4] : T[3]);
      if (run % 14 === 7 && lerp(w0, w1, f) > 2.4) { const h = (8 + 6 * cut) * bxPop(age, 0.07), W = 15 + 6 * cut; reOgSlab(q, [x - W / 2, y + 1], [x + W / 2, y], h, (e.dir || 1) * 4 * cut, 0, F, H, { T, k: 0.6, seed: n + 3 }); }
    } }
});
// HIS CLUB IN THE AIR. Drawn once at every angle, the very one he was holding; and what it stirs up behind it as it turns
const REOG_FR = {}, REOG_N = 28;
function reOgFrame(i, nails) { const id = i + '|' + nails; if (REOG_FR[id]) return REOG_FR[id]; const st = {}, a = i / REOG_N * 360, at = castAt({ x: 0, y: 0 }, a); prBegin(-42, -42, 42, 42); reOgClub({ hand: at(-22), at: castAt(at(-22), a) }, { cl: 1, nails }); sprKeep(st, true, null, '#ffe0c0'); return (REOG_FR[id] = st); }
FX_KINDS.reOgFly = (q, e, u, dt, t) => {
  const a = e.act, v = a && View.of(a.actor); if (!v) return; const R = ogRangPath(a), td = View.dispTime ? View.dispTime(a, t) : t; if (td < R.rel || td >= R.tc) return; const c = ogRangAt(R, td), th = reOgSpin(R, td), k = ((Math.round(th / TAU * REOG_N) % REOG_N) + REOG_N) % REOG_N; FX_KINDS.reOgAir(q, { x: Math.round(c.x), y: Math.round(c.y), th, sp: R.dir > 0 ? 1 : -1 }, u, dt, t); sprDraw(q, reOgFrame(k, clamp(Math.round(a.actor.nails || 0), 0, 2)), Math.round(c.x), Math.round(c.y), {});
};
// the dark half-turn of air that follows the head round: torn, thick where it has just been
FX_KINDS.reOgAir = EnPaint.wrap((q, e, u, dt, t) => { const T = e.T5 || (e.T5 = RE_G()); for (let j = -34; j <= 34; j++) for (let i = -34; i <= 34; i++) { const r = Math.hypot(i, j); if (r > 33 || r < 13) continue; let g = ((e.th - Math.atan2(j, i)) * e.sp % TAU + TAU) % TAU; if (g > 2.5) continue; const f = g / 2.5, n = hash2(Math.floor(r / 1.8), Math.floor(g * 5), 7), w = 1 - Math.abs(r - 25 - 2 * f) / (9 * (1 - 0.75 * f)); if (w <= 0 || n < f * 0.95 || (w < 0.3 && n < 0.5)) continue; fxPx(q, e.x + i, e.y + j, r > 30 - 3 * f ? T[2] : w > 0.55 ? T[0] : T[1]); } });
// THE BITTEN FLAG: the club goes round so low that it wrenches a flag of the paving up on its edge behind them, and takes a round bite out of it as it goes. The flag stands, and is knocked flat the way the club went      { R, dir: which way that was }
FX_KINDS.reOgBite = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), H = e.HX || (e.HX = reOgHex(T)), m = e.dir || 1, s = e.R / 40; if (!e.F) e.F = reOgFloor(e.x - 60, e.fy - 24, 120, 40) || {}; const F = e.F.d ? e.F : null, up = bxPop(dt + 0.012, 0.07), f = clamp((dt - 0.24) / 0.22, 0, 1), g = f * f, w = 46 * s, h = 41 * s, k = up * (1 - g), cx = e.x - m * 3, y = e.fy - 3; if (dt > 0.47) return;
  for (let i = -1; i < w + 1; i++) for (let j = 0; j < 3; j++) fxPx(q, Math.round(cx - w / 2 + i), Math.round(y + j), T[0]);
  reOgSlab(q, [cx - w / 2, y + 1], [cx + w / 2, y + 1], h * k, m * (5 + 26 * g) * s * up, 5 * g, F, H, { T, k: 0.6 + 0.12 * g, seed: e.seed || 4, side: m, bite: [m > 0 ? 0.74 : 0.26, 0.86, 12 * s] });
});
// the roof over the court gives up what was lying loose on it: tiles, and the dust of years      (the shrine only)
FX_KINDS.reOgTiles = EnPaint.wrap((q, e, u, dt) => { const C = ['#0c0c16', '#22243a', '#3e4260', '#7c80a0']; for (const [i, x, g0] of [[0, -58, 0.05], [1, 22, 0.16], [2, 71, 0.1], [3, -14, 0.3]]) { const s = dt - g0; if (s < 0) continue; const y = e.y + 210 * s * s, f = e.f + i * 3, X = Math.round(e.x + x + 14 * s * (x < 0 ? -1 : 1)); if (y < f) { const w = Math.round(5 * Math.abs(Math.cos(s * 6 + i)) + 1); for (let j = -3; j <= 3; j++) for (let k = -w; k <= w; k++) fxPx(q, X + k, Math.round(y) + j - (Math.abs(k) > w - 2 ? 1 : 0), j < -2 ? C[3] : k > w - 2 ? C[0] : j > 1 ? C[0] : C[2 - (k < 0 ? 0 : 1)]); } else { const l = s - Math.sqrt((f - e.y) / 210), n = 1 - bxFade(u, 0.8); if (n > 0.3) for (let k = 0; k < 5; k++) { const h = z => hash2(k, z, i + 3), z = Math.max(0, 46 * (0.5 + h(1)) * l - 260 * l * l); fxPx(q, X + Math.round((h(2) - 0.5) * 60 * Math.min(l, 0.2)), Math.round(f - z), C[2]); fxPx(q, X + 1 + Math.round((h(2) - 0.5) * 60 * Math.min(l, 0.2)), Math.round(f - z), C[1]); } } } });

// ---------------------------------------------------------------- what each hit is
Object.assign(FOE_SHAPES, {
  ogDrive: (V, o) => { const i = o.b.def.drive - 1, e = o.put('reOgRise', { R: [48, 48, 42][i], i, y: 'floor', life: i === 2 ? 3 : 0.75 }); if (i === 2) { e.R = 42 * (o.g === 'hit' ? 1 : 0.6); (o.a.reOgUp || (o.a.reOgUp = [])).push(e); if (o.g !== 'hit') e.fall = e.t0 + 0.4; } },
  ogSweep: (V, o) => o.put('reOgWheel', { R: [16, 17, 18][o.b.def.slot] || 17, y: 'floor', life: 2.2 }),
  ogBat: (V, o) => { if (o.b.def.swat) o.put('reOgStave', { R: 40, y: 'floor', life: 2.4 }); },
  ogRang: (V, o) => { const R = o.a._rang; o.put('reOgBite', { R: 40, seed: 3 + o.b.def.rang, dir: R ? Math.sign(ogRangAt(R, o.b.L + 0.03).x - ogRangAt(R, o.b.L - 0.03).x) || 1 : 1, y: 'floor', life: 0.6 }); },
});
reQuietSnd('ogDrive', 'ogSweep', 'ogBat', 'ogRang');
const REOG_A0 = -8 * D2R;
// how it lies in the air: it leaves his hand the way he held it and comes back to it the way he will hold it; and it turns as often in between as it takes to be broadside to them, not end on, as it gets to each of them
const reOgSpin = (R, td) => {
  const D = R.tc - R.rel, at = (n, t) => { const a = REOG_A0 + TAU * (n - 132 / 360) * (t - R.rel) / D; return R.dir > 0 ? a : Math.PI - a; };
  if (R.ogN == null) { const N = Math.max(1, Math.round(2.6 * D)); let best = 9; for (const n of [N, N + 1, N - 1]) { let s = n === N ? 0 : 0.12; for (const p of R.pts.slice(1, -1)) { const A = ogRangAt(R, p.t - 0.07), B = ogRangAt(R, p.t - 0.02); s += Math.abs(Math.cos(at(n, p.t - 0.06) - Math.atan2(B.y - A.y, B.x - A.x))); } if (s < best) { best = s; R.ogN = n; } } }
  return at(R.ogN, td);
};
const reOgDust = (x, y, R, t0, o = {}) => { const P = [], n = Math.round(5 + R / 6), sd = (Math.round(t0 * 60) % 50) + 3; for (let i = 0; i < n; i++) { const d = o.dir || (i % 2 ? 1 : -1), h = j => hash2(i, j, sd); P.push([t0 + 0.04 * h(1), x + d * R * (0.24 + 0.3 * h(2)), y + 1 - 4 * h(3), 2.6 + 3.6 * h(4) * Math.min(1.7, R / 26), d * R * (0.28 + 0.6 * h(5))]); } const T = RE_G(); return Fx.kind('rePuffs', { x, y, P, T: [T[0], T[1], T[1], T[2], T[2]], L: o.L || 0.75, t0, life: 1.1, seed: sd, hitBehind: o.behind }); };
FX_FLOOR.add('reOgPit'); FX_FLOOR.add('reOgTrench');

// ---------------------------------------------------------------- when. The hits themselves are where they were
{
  reKeys('ogDrive', {
    lead: [[0.45, 'walk1', 0.45], [0.9, 'walk2', 0.45, 'lin'], [1.16, 'rxMeas', 0.26, 'out'], [1.32, 'rxMeas2', 0.12, 'in'], [1.42, 'rxMeas', 0.1, 'out'], [1.68, 'rxHeft', 0.26], [1.96, 'rxTower', 0.28, 'out']],
    blows: [[[-0.18, 'rxCock', 0.16], [-0.13, 'rxCockL', 0.05], [-0.09, 'rxCock', 0.04], [0, 'rxSlam', 0.09, 'in'], [0.13, 'rxSlamL', 0.13], [0.28, 'rxSlamB', 0.15, 'out']],
      [[-0.44, 'rxHaul', 0.18, 'out'], [-0.24, 'rxTower2', 0.2, 'out'], [-0.13, 'rxCock2', 0.11], [-0.09, 'rxCock2', 0.04], [0, 'rxSlam2', 0.09, 'in'], [0.1, 'rxSlam2', 0.1]],
      [[-0.37, 'rxWind1', 0.11], [-0.24, 'rxWind2', 0.13], [-0.09, 'rxWind3', 0.15, 'out'], [0, 'rxSlam3', 0.09, 'in'], [0.14, 'rxSlam3L', 0.14], [0.34, 'rxSlam3', 0.2]]],
    tail: [[0.6, 'rxLean', 0.26, 'out'], [0.8, 'rxLean2', 0.2], [1.08, 'rxLean2', 0.28], [1.24, 'rxTug', 0.16, 'out'], [1.34, 'rxTug2', 0.1], [1.48, 'rxTug3', 0.14, 'out'], [1.6, 'rxFree', 0.12, 'in'], [1.78, 'rxHoist', 0.18], [1.92, 'rxSettleA', 0.14, 'in'], [1.921, 'rxSettle', 0.001], [2.34, 'back1', 0.42], [2.76, 'idle', 0.42, 'out']], end: 2.78,
  });
  reKeys('ogSweep', {
    lead: [[0.5, 'rxDr1', 0.5], [1.0, 'rxDr2', 0.5, 'lin'], [1.24, 'rxDrS', 0.24, 'out'], [1.5, 'rxRock', 0.26], [1.86, 'rxCoil', 0.36, 'out'], [2.1, 'rxCoil2', 0.24]],
    blows: [[[-0.12, 'rxSw0', 0.12, 'in'], [-0.05, 'rxSwM', 0.07, 'lin'], [0, 'rxSw1', 0.05, 'lin']], [[0, 'rxSw2', 0.2, 'lin']], [[0, 'rxSw3', 0.2, 'lin']]],
    tail: [[0.17, 'rxSwT', 0.17, 'lin'], [0.171, 'rxSwTb', 0.001], [0.42, 'rxSwO', 0.25, 'in'], [0.56, 'rxSwO2', 0.14, 'out'], [0.86, 'rxSwO2', 0.3], [1.1, 'rxSwTb', 0.24], [1.101, 'rxSwT', 0.001], [1.3, 'rxSettle', 0.2], [1.72, 'back1', 0.42], [2.14, 'idle', 0.42, 'out']], end: 2.16,
  });
  reKeys('ogBat', {
    lead: [[0.45, 'walk1', 0.45], [0.9, 'walk2', 0.45, 'lin'], [1.18, 'rxBtR', 0.28, 'out']],
    blows: [[[-0.1, 'rxBtB', 0.2, 'out'], [0, 'rxBtG', 0.1, 'in'], [0.22, 'rxBtG2', 0.22]],
      [[-1.02, 'rxBtU', 0.32, 'out'], [-0.84, 'rxBtU2', 0.16], [-0.66, 'rxBtT', 0.14, 'in'], [-0.4, 'rxBtS', 0.24, 'out'], [-0.14, 'rxBtC', 0.24], [-0.09, 'rxBtC', 0.05], [-0.04, 'rxBtM', 0.05, 'in'], [0, 'rxBtH', 0.04, 'lin'], [0.1, 'rxBtH', 0.1], [0.32, 'rxBtF', 0.22, 'out']]],
    tail: [[0.56, 'rxBtF2', 0.22], [0.7, 'rxTurn', 0.14], [0.701, 'rxTurnB', 0.001], [0.86, 'rxAway', 0.16], [1.5, 'rxAway2', 0.64, 'lin'], [1.62, 'rxTurnH', 0.12], [1.621, 'rxTurnI', 0.001], [1.86, 'idle', 0.24, 'out']], end: 1.88,
  });
  reKeys('ogRang', {
    lead: [[0.34, 'rxRc', 0.34, 'out'], [0.46, 'rxRc', 0.12], [0.56, 'rxRm', 0.1, 'in'], [0.561, 'rxRmB', 0.001], [0.66, 'rxRb', 0.1, 'lin'], [0.76, 'rxRn', 0.1, 'lin'], [0.761, 'rxRnB', 0.001], [OG_REL, 'rxRl', OG_REL - 0.761, 'lin'], [1.02, 'rxRlF', 0.14, 'out'], [1.32, 'rxRk1', 0.3]],
    blows: [[[0, 'rxRk2', 0.26]], [[-0.4, 'rxRk3', 0.3], [0, 'rxRk4', 0.3]]],
    tail: [[0.34, 'rxRr', 0.26], [0.6, 'rxRd', 0.18, 'out'], [0.76, 'rxRu', 0.14, 'out'], [OG_CATCH, 'rxRh', 0.1, 'in'], [1.04, 'rxRj', 0.16, 'out'], [1.24, 'rxRq', 0.2], [1.64, 'idle', 0.4, 'out']], end: 1.66,
  });
  const NL = [[0.34, 'rxN1', 0.34], [0.76, 'rxN2', 0.4, 'out'], [1.2, 'rxN3', 0.42], [1.46, 'rxN4', 0.26, 'out'], [1.56, 'rxN5', 0.1, 'in'], [1.62, 'rxN5', 0.06], [1.77, 'rxN4', 0.15, 'out'], [1.86, 'rxN5b', 0.09, 'in'], [1.92, 'rxN5b', 0.06], [2.16, 'rxN6', 0.24, 'out'], [2.21, 'rxN6', 0.05], [2.3, 'rxN7', 0.09, 'in'], [2.46, 'rxN7', 0.16], [2.72, 'rxN8', 0.24], [2.86, 'rxN9', 0.12, 'in'], [3.0, 'rxN9', 0.14], [3.22, 'rxN10', 0.2], [3.6, 'idle', 0.38, 'out']];
  reKeys('ogNail', { lead: NL, end: 3.62 });
}
// ---------------------------------------------------------------- the paving under his moves
if (REOG_R) {
  const A = ART.ogre, act0 = A.actFx, carry0 = A.carryOf, still = () => Settings.motion === 'reduced', SINK = [2, 4, 7], shrine = () => typeof Stage !== 'undefined' && Stage.field === 'shrine';
  A.camTall = 104; if (MOVES.ogDrive) MOVES.ogDrive.camTall = 128; A.wide = 46;
  // the same blow, whoever it's at: how far into the ground they are by now
  A.carryOf = function (v, t, a) {
    if (a.id !== 'ogDrive') return carry0 ? carry0.apply(this, arguments) : null; if (a.target !== v.u || v.u.down) return null; let y = 0;
    a.blows.forEach((b, i) => { if (a.done && i >= a.bi) return; if (t < b.L || !b.grade && !(t > b.L + 0.02) || b.key === 'dodge' && b.grade && b.grade !== 'miss') return; const n = SINK[i]; y = lerp(y, n, clamp((t - b.L) / 0.05, 0, 1)); }); if (!y) return null;
    if (a.done) y *= 1 - smooth(clamp((t - a.lastL - (a.bi > 2 ? 1.5 : 0.4)) / 0.3, 0, 1)); return y > 0.2 ? { x: 0, y: Math.round(y) } : null;
  };
  A.actFx = function (V, a, t, due, dir) {
    if (a.move.fp) return act0.apply(this, arguments);
    const K = reDo(V, a, t, due, dir), { av, u, T0 } = K, B = a.blows; if (!av) return; const S = V.strikeAt(a), back = -dir, tx = a.target.x, ty = a.target.y, snd = (key, T, n, o) => K.once(key, T, () => K.play(n, T, o)), dust = (key, T, x, y, R, o) => K.once(key, T, () => reOgDust(x, y, R, T, o)), club = (T, k, s) => ogClubAt(a, T, k, s, true), sparks = (x, y, T, n, dx, dy, sp) => Fx.sparks({ x, y, dx, dy, n, speed: sp || 80, life: 0.26, t0: T, tones: ['#ffd89a', '#e8823c', '#92401c'] });
    const step = (key, T, x, y, R = 13, o = {}) => K.once(key, T, () => { Fx.kind('reOgPit', { x, y, S: [[T, R, 2]], t0: T, life: 7, floor: true, seed: Math.round(T * 31) % 53 }); reOgDust(x, y, R + 8, T, o); K.play('reOgStampS', T); if (!still()) V.shake = { t0: T, amp: 2 }; });
    const lands = (i, amp, name, more) => K.hit(i, (b, x, yH, out) => { K.play(name, b.L, out ? 0 : 1); if (amp) K.jolt('j' + i, b.L, out ? amp * 0.6 : amp, { dir }); if (more) more(b, (b.tgt || a.target).x, (b.tgt || a.target).y, out); });
    if (a.id === 'ogDrive') {
      const L = B.map(b => b.L), n = B.length, last = L[n - 1], freed = a.done && a.bi > 2 ? a.lastL + 1.5 : null;
      if (t > L[0] - 0.12 && (!a.done || t < a.lastL + 1.75)) av.ord = { t, y: ty - 1 };          // (what he's driving in stays in front of what he drives it with)
      snd('ms', T0 + 1.32, 'reOgTapS'); snd('hf', T0 + 1.5, 'reOgHeftS'); K.once('dk', T0 + 1.6, T => Fx.kind('ogDim', { t0: T, life: last - T + 1.0, k: 0.26 })); K.once('pb', T0 + 1.5, T => { a.reOgPb = Fx.kind('rePebbles', { x: tx + back * 20, y: ty + 4, w: 290, h: 40, n: 26, amp: 7, B: [], t0: T, life: last - T + 3, seed: 5, floor: true }); });
      B.forEach((b, i) => { if (K.live(i)) snd('w' + i, b.L - 0.12, 'reOgSwingS', i); });
      B.forEach((b, i) => { if (!K.live(i)) return; K.once('gr' + i, b.L, T => {          // the ground takes it whether they do or not
        const R = [25, 34, 45][i], D = [3, 6, 10][i], P = a.reOgPt; if (P && Fx.list.includes(P)) P.S.push([T, R, D]); else a.reOgPt = Fx.kind('reOgPit', { x: tx, y: ty + 1, S: [[T, R, D]], max: 45, t0: T, life: 11, floor: true, seed: 12 }); if (a.reOgPb) a.reOgPb.B.push(T); reOgDust(tx, ty + 2, [34, 48, 78][i], T, { behind: a.target, L: 0.7 + 0.15 * i });
        Fx.kind('reOgBits', { x: tx, y: ty + 2, n: [6, 9, 14][i], w: 30 + 12 * i, up: [90, 130, 190][i], sp: [40, 60, 90][i], s: [1.8, 2.3, 3][i], t0: T, life: 1.6 + 0.4 * i, seed: 40 + i, hitBehind: a.target }); if (i) Fx.kind('reOgBits', { x: tx + dir * 8, y: ty + 2, z: 24, n: [0, 3, 5][i], w: 16, up: 130, sp: 100, dir, s: 2.2, oak: 1, t0: T, life: 2, seed: 50 + i, hitBehind: a.target });
        if (i === 2) { step('ft', T, S.x + dir * 20, S.y + 1, 17); if (shrine() && !still()) { Fx.kind('reOgTiles', { x: 320, y: 112, f: 206, t0: T, life: 2.2, seed: 3, hitBehind: a.target }); for (let k = 0; k < 6; k++) Fx.kind('reRag', { x: 232 + 35 * k, y: 116 + 3 * (k % 2), dx: 3, dy: 40 + 9 * (k % 3), r: 6 + 2 * (k % 3), T: ['#2c2438', '#4c4056', '#6e5e70', '#8c7a86'], t0: T + 0.06 * (k % 4), life: 1.1, seed: k + 2, hitBehind: a.target }); } }
      }); lands(i, 0, ['reOgDrive1S', 'reOgDrive2S', 'reOgDrive3S'][i], (h, x, y, out) => { if (!out) { if (a.reOgLp) a.reOgLp.life = 0.001; a.reOgLp = Fx.kind('reOgLip', { x, y, n: i + 1, k: 0.8 + 0.25 * i, t0: h.L, life: 4, fall: null }); } }); K.once('jl' + i, b.L, T => { if (!still()) V.shake = { t0: T, amp: [4, 6, 10][i], down: true, len: [0.16, 0.2, 0.32][i] }; }); });
      if (a.done && a.bi <= 2) K.once('lpE', a.lastL + 0.4, T => { if (a.reOgLp) { a.reOgLp.fall = T; a.reOgLp.life = T - a.reOgLp.t0 + 0.3; } });
      if (freed) {
        snd('ln', freed - 1.02, 'reOgCreakS'); snd('t1', freed - 0.34, 'reOgCreakS', 1.3); snd('t2', freed - 0.1, 'reOgFreeS'); K.once('fr', freed, T => { for (const e of a.reOgUp || []) if (Fx.list.includes(e)) { e.fall = T + 0.02; e.life = T - e.t0 + 0.5; } if (a.reOgLp) { a.reOgLp.fall = T; a.reOgLp.life = T - a.reOgLp.t0 + 0.3; } if (a.reOgPt && Fx.list.includes(a.reOgPt)) a.reOgPt.S.push([T, 45, 8]); });
        K.once('fd', freed + 0.18, T => { K.play('reOgFlagsS', T); reOgDust(tx, ty, 60, T, { behind: a.target }); Fx.kind('reOgBits', { x: tx + back * 12, y: ty + 3, n: 7, w: 12, up: 110, sp: 80, dir: back, s: 2.4, t0: freed, life: 1.8, seed: 66 }); if (!still()) V.shake = { t0: T, amp: 3 }; }); snd('sh', freed + 0.42, 'reOgShoulderS');
      }
    }
    if (a.id === 'ogSweep') {
      const L = B.map(b => b.L), E = L[L.length - 1]; if (t > L[0] - 0.12 && t < E + 0.2) av.ord = { t, y: Math.min(...B.map(b => (b.tgt || a.target).y)) - 1 };
      K.trail('dg', T0 + 0.12, T0 + 1.3, { dx: back * 51, dy: 1, w: 3 }); for (let i = 0; i < 8; i++) { const T = T0 + 0.18 + 0.14 * i; K.once('sp' + i, T, () => { const c = club(T, 46, 6); sparks(c.x, u.y, T, 3 + i % 3, back, -0.8, 60); if (i % 2 === 0) K.play('reOgDragS', T); if (i % 3 === 0) reOgDust(c.x, u.y, 14, T, { dir: back }); }); }
      snd('ck', L[0] - 0.62, 'reOgHeftS'); step('st', L[0] - 0.12, S.x + dir * 20, S.y + 2, 17, { dir: back }); snd('sw', L[0] - 0.16, 'reOgSwingS', 2);
      K.once('tr', L[0] - 0.09, T => { const P = [[T, S.x + dir * 14, S.y + 7, 1.5], [L[0] - 0.05, S.x + dir * 24, S.y + 8, 5]]; B.forEach((b, i) => { const g = (b.tgt || a.target), w = [5, 6, 6][i]; P.push([b.L, g.x + back * 4, g.y + 3, w]); }); const g = B[B.length - 1].tgt || a.target; P.push([E + 0.07, g.x + dir * 26, g.y + 1, 3], [E + 0.11, g.x + dir * 40, g.y - 1, 1]); Fx.kind('reOgTrench', { x: (S.x + g.x) / 2, y: g.y, dir, P, t0: T, life: 8, floor: true, seed: 6 }); });
      B.forEach((b, i) => lands(i, 3 + i, 'reOgFlagS', (h, x, y) => { reOgDust(x, y, 34, h.L, { dir, behind: h.tgt || a.target }); Fx.kind('reOgBits', { x, y: y + 1, n: 7, w: 20, up: 110, sp: 110, dir, s: 2.2, t0: h.L, life: 1.7, seed: 70 + i, hitBehind: h.tgt || a.target }); }));
      if (a.done) { K.once('th', a.lastL + 0.42, T => { const x = av.x + back * 62; Fx.kind('reOgPit', { x, y: u.y + 1, S: [[T, 17, 3]], t0: T, life: 6, floor: true, seed: 9 }); reOgDust(x, u.y, 30, T); sparks(x, u.y - 2, T, 5, back, -1, 70); K.play('reOgThudS', T); if (!still()) V.shake = { t0: T, amp: 3 }; }); snd('sh', a.lastL + 1.28, 'reOgShoulderS'); }
    }
    if (a.id === 'ogBat') {
      const b1 = B[1], esc = typeof fightEscaped === 'function' && fightEscaped(a); if (t > B[0].L - 0.1 && t < (b1 ? b1.L : B[0].L) + 0.3) av.ord = { t, y: ty - 1 };
      lands(0, 1.6, 'reOgGrabS', (h, x, y) => { reOgDust(x + back * 3, y - 28, 9, h.L); }); dust('gd', B[0].L, S.x + dir * 24, S.y + 1, 18);
      if (b1 && K.live(1)) {
        const L = b1.L; if (!esc) { snd('li', L - 1.3, 'reOgHeftS'); snd('to', L - OG_TOSS, 'reOgTossS'); } step('st', L - 0.07, S.x + dir * 24, S.y + 2, 18); snd('sw', L - 0.12, 'reOgSwingS', 3);
        if (!esc) { lands(1, 8, 'reOgSwatS', (h, x, y) => { Fx.kind('reOgBits', { x: x + back * 2, y, z: 38, n: 7, w: 10, up: 120, sp: 150, dir, s: 2.4, oak: 1, t0: h.L, life: 2.2, seed: 80, hitBehind: a.target }); reOgDust(x, y, 40, h.L, { dir, behind: a.target }); });
          K.once('ld', L + 0.34, T => { K.play('reOgThudS', T); reOgDust(tx + dir * 36, ty + 1, 34, T, { dir }); Fx.kind('reOgPit', { x: tx + dir * 36, y: ty + 1, S: [[T, 19, 3]], t0: T, life: 7, floor: true, seed: 21 }); Fx.kind('reFurrow', { x: tx, y: ty, P: reTrack(T, T + 0.16, tx + dir * 26, tx + dir * 60, ty + 3, 4), t0: T, life: 5, floor: true, seed: 8 }); }); }
        else dust('ms', L + 0.02, S.x + dir * 40, S.y, 30, { dir });
      }
      if (a.done && a.bi > 1) snd('sh', a.lastL + 0.5, 'reOgShoulderS');
    }
    if (a.id === 'ogRang') {
      const R = ogRangPath(a), td = V.dispTime ? V.dispTime(a, t) : t, once = k => { if (!R || a.fired.has(k)) return false; a.fired.add(k); return true; };
      snd('ck', T0 + 0.1, 'reOgHeftS'); snd('sp', T0 + 0.46, 'reOgSwingS', 1); step('st', T0 + OG_REL - 0.03, u.x + dir * 27, u.y + 2, 17); K.once('hl', T0 + 0.6, T => Fx.kind('reFurrow', { x: u.x, y: u.y, P: reTrack(T, T + 0.2, u.x + back * 12, u.x + dir * 12, u.y + 3, 3), t0: T, life: 5, floor: true, seed: 3 }));
      if (R && td >= R.rel && once('rel')) { Fx.kind('reOgFly', { act: a, x: av.x, y: av.y, t0: t, life: R.tc - R.rel + 1.2 }); Fx.kind('ogRangShadow', { act: a, t0: t, life: R.tc - R.rel + 0.1 }); K.play('reOgLetS', t); for (let T = R.rel; T < R.tc - 0.06; T += 0.12) { const c = ogRangAt(R, T); Sfx.play('ogWhirr', T - R.rel, { pan: clamp((c.x - 320) / 300, -1, 1), k: (T - R.rel) / (R.tc - R.rel) }); } a.reOgWd = R.rel; }
      if (R && a.reOgWd != null && td > a.reOgWd && td < R.tc) { a.reOgWd += 0.07; const c = ogRangAt(R, td); if (u.y - c.y < 70 && c.y < ty + 40) Fx.kind('reRag', { x: Math.round(c.x), y: Math.max(ty, c.y + 20), dx: 10 * Math.sign(c.x - ogRangAt(R, td - 0.03).x), dy: -7, r: 4, sq: 0.6, T: RE_G().slice(0, 4), t0: t, life: 0.5, seed: Math.round(td * 40) % 60, hitBehind: a.target }); }
      B.forEach((b, i) => lands(i, 3.4, 'reOgThroughS', (h, x, y) => { const m = R ? Math.sign(ogRangAt(R, h.L + 0.03).x - ogRangAt(R, h.L - 0.03).x) || dir : dir; Fx.kind('reOgBits', { x, y, z: 22, n: 2, w: 10, up: 100, sp: 130, dir: m, s: 2.1, oak: 1, t0: h.L, life: 1.4, seed: 90 + i, hitBehind: h.tgt || a.target }); Fx.kind('reOgBits', { x: x + m * 14, y, z: 30, n: 6, w: 16, up: 90, sp: 120, dir: m, s: 2.8, t0: h.L, life: 1.8, seed: 94 + i, hitBehind: h.tgt || a.target }); Fx.kind('reOgPit', { x: x - m * 2, y: y + 1, S: [[h.L, 21, 2], [h.L + 0.46, 21, 3]], t0: h.L, life: 7, floor: true, seed: 44 + i }); if (!still()) K.once('bf' + i, h.L + 0.45, T => { reOgDust(x + m * 14, y - 2, 30, T, { behind: h.tgt || a.target }); K.play('reOgFlagsS', T); }); reOgDust(x, y, 30, h.L, { dir: m, behind: h.tgt || a.target }); }));
      snd('dk', B[1] ? B[1].L + 0.5 : T0 + 3.2, 'reOgSwingS', 0);
      if (R && td >= R.tc && once('catch')) { K.play('reOgCatchS', t); if (!still()) V.shake = { t0: t, amp: 4, dir: back, len: 0.2 }; }
      if (R && td >= R.tc + 0.14 && once('yank')) { Fx.kind('reOgPit', { x: u.x + dir * 25, y: u.y + 1, S: [[t, 15, 2]], t0: t, life: 6, floor: true, seed: 33 }); reOgDust(u.x + dir * 24, u.y, 32, t); Fx.kind('reFurrow', { x: u.x, y: u.y, P: reTrack(t - 0.05, t + 0.1, u.x + back * 16, u.x + back * 4, u.y + 1, 3), t0: t, life: 5, floor: true, seed: 5 }); K.play('reOgStampS', t); }
    }
    if (a.id === 'ogNail') {
      snd('pl', T0 + 0.6, 'reOgIronS'); K.once('pn', T0 + 1.16, T => { const c = club(T + 0.05, 46, 0); reOgDust(c.x, u.y, 16, T); K.play('reOgThudS', T); });
      [[1.56, 0], [1.86, 1], [2.3, 2]].forEach(([s, i]) => K.once('kn' + i, T0 + s, T => { const c = club(T, 40, -13 + 3 * i), g = club(T, 44, 6); K.play(i === 2 ? 'reOgNail3S' : 'reOgNailS', T, i); sparks(c.x, c.y, T, i === 2 ? 7 : 3, dir * 0.4, -1, i === 2 ? 110 : 70); K.light(c.x, c.y, i === 2 ? 30 : 16, [255, 170, 90], i === 2 ? 0.3 : 0.16, T, 0.14); if (!still()) V.shake = { t0: T, amp: 1.2 + 1.6 * i, down: true, len: 0.14 };
        const x = Math.round(g.x), y = u.y + 2, R = [12, 16, 25][i]; if (a.reOgPt) a.reOgPt.S.push([T, R, [1, 2, 3][i]]); else a.reOgPt = Fx.kind('reOgPit', { x, y, S: [[T, R, 1]], max: 25, t0: T, life: 9, floor: true, seed: 17 }); reOgDust(x, y, 14 + 12 * i, T); if (i) Fx.kind('reOgBits', { x: c.x, y: u.y + 2, z: 12, n: 1 + i, w: 14, up: 90 + 40 * i, sp: 60, s: 2, oak: 1, t0: T, life: 1, seed: 20 + i }); if (i === 2) Fx.kind('reOgBits', { x, y, n: 5, w: 34, up: 110, sp: 70, s: 2.6, t0: T, life: 1.9, seed: 26 }); }));
      snd('tg', T0 + 2.6, 'reOgCreakS', 1.2); K.once('rp', T0 + 2.8, T => { const c = club(T0 + 2.5, 44, 8); K.play('reOgFreeS', T); Fx.kind('reOgBits', { x: c.x, y: u.y + 1, n: 5, w: 18, up: 170, sp: 70, dir: back, s: 3.4, t0: T, life: 2, seed: 29 }); reOgDust(c.x, u.y, 28, T); if (a.reOgPt) a.reOgPt.S.push([T, 25, 4]); if (!still()) V.shake = { t0: T, amp: 2.4 }; });
      snd('sh', T0 + 3.44, 'reOgShoulderS');
    }
  };
  // ---- what of all this shows on him from one moment to the next
  A.state = function (v, p, t, a) {
    const own = a && a.actor === v.u, n = v.u.nails || 0; p.nails = n; p.ns = 0;
    if (own && a.id === 'ogNail') { const s = t - a.t0; p.nails = Math.max(0, n - (a.done ? 1 : 0)) + (s >= 2.3 ? 1 : 0); p.ns = s > 1.16 && s < 2.3 ? (s < 1.56 ? 11 : s < 1.86 ? 8 : 4.6) : 0; if (s > 1.16) p.nail = 0; }
    if (own && a.id === 'ogRang' && a._rang) { const td = View.dispTime ? View.dispTime(a, t) : t; p.held = td >= a._rang.rel && td < a._rang.tc ? 0 : 1; }
  };
  A.hurt = (h, p) => ({ lean: p.lean - 3, tip: p.tip - 8, drop: p.drop + 2 });
  A.hitFx = (v, t, dir, k, c) => { reOgDust(c.x, v.y, 14 + 10 * (k || 0), t, { dir }); };
  reHurt('ogre', OG_POSES, 'rxHt', 'rxHb', REHK.concat(['hip']), { hold: 0.16, out: 0.36 });
  // He stands there breathing, heavy as a cart. He rolls his neck; he shifts the club to where it doesn't hurt; the free fist opens and shuts
  A.idle = function (p, t, id, c) {
    const s = t + id * 2.9, b = Math.sin(s * 1.5), q = s % 11.6; p.drop += 0.8 * b; p.lean += 0.5 * b; p.rHy += 0.5 * b; p.lHy += 0.9 * Math.sin(s * 1.5 - 0.5); p.tip += 1.3 * Math.sin(s * 1.5 - 0.3); p.bel += 0.9 * b;
    if (q > 2 && q < 4.6) { const k = castBump(q, 2, 4.6, 0.45, 0.5), w = (q - 2) / 2.6 * TAU; p.tip += k * (13 * Math.sin(w) + 3); p.lean += k * 1.6 * Math.cos(w); p.hip += k * 1.4 * Math.sin(w); }
    else if (q > 6.6 && q < 8.6) { const k = castBump(q, 6.6, 8.6, 0.3, 0.3), up = Math.sin(clamp((q - 6.9) / 0.5, 0, 1) * Math.PI); p.rHy -= 5 * up; p.ca += 11 * k; p.drop += 2.4 * castBump(q, 7.3, 7.9, 0.08, 0.5) - 1.6 * up; p.lean += 2.4 * k; p.lHx += 2 * k; }
    if (c && c.aimed) { p.lean += 3; p.tip -= 7; p.drop += 1.5; p.lHx += 3; p.lHy -= 4; }
  };
  // ---- the pictures: far enough back to see the club at the top of its swing, close and low when it lands
  A.cineCam = function (V, a, t, c) {
    const s = t - a.t0, g = a.target, S = V.strikeAt(a), d = V.dirOf(a.actor); if (a.id === 'ogDrive') {
      if (s < 1.05 || !g) return null; const L = a.blows.map(b => b.L), lo = Math.min(g.x, S.x), hi = Math.max(g.x, S.x), x0 = lo - (d < 0 ? 66 : 44), x1 = hi + (d < 0 ? 44 : 66), o = { from: 1.05, y: g.y, min: 1.1, stay: 1.7 }, last = L[2] || L[L.length - 1];
      if (a.done && t > a.lastL + 0.34) return sfkFrame(V, a, t, c, x0, x1, Object.assign(o, { z: 2.1, up: 40, ease: 4 })); if (t < L[0] - 0.02) return sfkFrame(V, a, t, c, x0, x1, Object.assign(o, { z: 1.62, up: 72, ease: 3 })); if (t < last - 0.4) return sfkFrame(V, a, t, c, x0, x1, Object.assign(o, { z: 1.8, up: 58, ease: 6 })); return sfkFrame(V, a, t, c, x0 - 20, x1 + 20, Object.assign(o, { z: 1.45, up: 82, ease: 8 }));
    }
    if (a.id === 'ogNail') return s < 1.0 ? null : sfkFrame(V, a, t, c, a.actor.x - 80, a.actor.x + 60, { from: 1.0, z: s > 2.3 ? 2.1 : 2.3, up: 44, y: a.actor.y, ease: 3.6, min: 1.1, stay: 0.1 });
    return null;
  };
  // ---------------------------------------------------------------- how he comes on, and how he goes down
  const drag = (V, v, t, snd) => { const c = ogRig(v.p || OG_POSES.lfDrag).at(47), d = V.dirOf(v.u), x = v.x + d * c.x, y = v.u.y; if (snd) Sfx.play('reOgDragS'); Fx.sparks({ x, y: y - 1, dx: -d, dy: -0.8, n: 4, speed: 70, life: 0.28, t0: t, tones: ['#ffd89a', '#e8823c', '#92401c'] }); reOgDust(x, y, 15, t, { dir: -d }); };
  const stamp = (V, v, x, R, D, t, life = 6) => { Fx.kind('reOgPit', { x, y: v.u.y + 1, S: [[t, R, D]], t0: t, life, floor: true, seed: Math.round(x) % 40 }); reOgDust(x, v.u.y, R * 1.7, t); };
  ARRIVE.ogre.cues = [[0.06, (V, v, t) => { const y = v.u.y + 1, x1 = v.u.x + 52, x0 = Math.min(AW + 30, x1 + 190); Fx.kind('reFurrow', { x: v.u.x, y, P: reTrack(t, t + 0.94, x0, x1, y, 3, 16), t0: t, life: 5.5, floor: true, seed: 4 }); drag(V, v, t, 1); }], [0.24, (V, v, t) => drag(V, v, t, 0)], [0.42, (V, v, t) => drag(V, v, t, 1)], [0.6, (V, v, t) => drag(V, v, t, 0)], [0.78, (V, v, t) => drag(V, v, t, 1)], [0.94, (V, v, t) => drag(V, v, t, 0)], [1.2, () => Sfx.play('reOgHeftS')], [1.3, () => Sfx.play('reOgSwingS', 0, 0)],
    [1.64, (V, v, t) => { Sfx.play('reOgShoulderS'); stamp(V, v, v.u.x + V.dirOf(v.u) * 14, 18, 2, t, 4.5); LIFE.shake(V, t, 2.4, 0.2); }]];
  FALL.ogre.cues = [[0.44, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('reOgThudS'); stamp(V, v, v.u.x, 20, 3, t); stamp(V, v, v.u.x + d * 62, 14, 2, t); LIFE.shake(V, t, 3, 0.22); }],
    [1.12, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('reOgFallS'); stamp(V, v, v.u.x + d * 44, 38, 6, t); Fx.kind('reOgBits', { x: v.u.x + d * 46, y: v.u.y + 2, n: 12, w: 60, up: 130, sp: 70, s: 2.6, t0: t, life: 1.8, seed: 8 }); LIFE.shake(V, t, 6, 0.36); }], [1.42, () => Sfx.play('reOgTapS')]];
}
// ---------------------------------------------------------------- what it sounds like: old oak, iron, and stone giving way
Object.assign(SOUNDS, {
  reOgTapS(S, t) { S.thump(t, { f0: 190, f1: 110, dur: 0.07, gain: 0.16 }); S.burst(t, { dur: 0.025, f: 900, q: 2, gain: 0.1 }); },
  reOgHeftS(S, t) { S.scrape(t, { dur: 0.3, f0: 260, f1: 170, q: 1.6, gain: 0.07, flutter: 18, peak: 0.6 }); S.tone(t + 0.04, 0.36, { type: 'sawtooth', f0: 74, f1: 92, gain: 0.035, attack: 0.12 }); },
  reOgSwingS(S, t, k = 0) { S.swish(t, { dur: 0.3 + 0.03 * k, f0: 100, fp: 330 + 70 * k, f1: 160, q: 0.8, gain: 0.11 + 0.015 * k, peak: 0.6 }); },
  reOgStampS(S, t) { S.thump(t, { f0: 110, f1: 40, dur: 0.2, gain: 0.26 }); S.burst(t, { dur: 0.04, f: 620, f1: 240, type: 'lowpass', gain: 0.16 }); S.debris(t + 0.03, 4, 0.2, 700, 1900, 0.03); },
  reOgDrive1S(S, t, k = 1) { const g = k ? 1 : 0.7; S.thump(t, { f0: 128, f1: 42, dur: 0.26, gain: 0.36 * g }); S.burst(t, { dur: 0.03, f: 1050, q: 1.6, gain: 0.2 * g }); S.scrape(t + 0.02, { dur: 0.14, f0: 520, f1: 260, q: 1, gain: 0.12 * g, flutter: 44, peak: 0.3 }); S.debris(t + 0.06, 5, 0.3, 700, 2200, 0.034 * g); },
  reOgDrive2S(S, t, k = 1) { const g = k ? 1 : 0.7; S.thump(t, { f0: 112, f1: 34, dur: 0.36, gain: 0.42 * g }); S.burst(t, { dur: 0.035, f: 920, q: 1.4, gain: 0.24 * g }); for (let i = 0; i < 5; i++) S.burst(t + 0.02 + i * 0.022, { dur: 0.018, f: 1500 - 150 * i, q: 3.4, gain: 0.1 * g }); S.scrape(t + 0.03, { dur: 0.2, f0: 470, f1: 200, q: 1, gain: 0.15 * g, flutter: 40, peak: 0.3 }); S.debris(t + 0.08, 8, 0.45, 600, 2200, 0.036 * g); },
  reOgDrive3S(S, t, k = 1) { const g = k ? 1 : 0.7; S.thump(t, { f0: 92, f1: 24, dur: 0.62, gain: 0.5 * g }); S.thump(t + 0.012, { f0: 170, f1: 56, dur: 0.16, gain: 0.22 * g }); S.burst(t, { dur: 0.3, f: 820, f1: 120, type: 'lowpass', gain: 0.3 * g }); for (let i = 0; i < 9; i++) S.burst(t + 0.03 + i * 0.026, { dur: 0.02, f: 1700 - 130 * i, q: 3, gain: 0.11 * g }); S.scrape(t + 0.05, { dur: 0.32, f0: 420, f1: 150, q: 0.9, gain: 0.18 * g, flutter: 34, peak: 0.3 }); S.debris(t + 0.2, 13, 0.9, 500, 2300, 0.042 * g); },
  reOgCreakS(S, t, k = 1) { S.scrape(t, { dur: 0.26, f0: 300 * k, f1: 420 * k, q: 3, gain: 0.08, flutter: 26, peak: 0.7 }); },
  reOgFreeS(S, t) { S.scrape(t, { dur: 0.12, f0: 380, f1: 760, q: 1.2, gain: 0.16, flutter: 50, peak: 0.8 }); S.thump(t + 0.1, { f0: 150, f1: 62, dur: 0.16, gain: 0.26 }); S.burst(t + 0.1, { dur: 0.04, f: 780, q: 1.2, gain: 0.18 }); S.debris(t + 0.14, 6, 0.4, 700, 2200, 0.034); },
  reOgFlagsS(S, t) { for (let i = 0; i < 4; i++) { S.thump(t + i * 0.045, { f0: 150 - 12 * i, f1: 62, dur: 0.12, gain: 0.2 }); S.burst(t + i * 0.045, { dur: 0.024, f: 1250 + 130 * i, q: 2.4, gain: 0.12 }); } },
  reOgShoulderS(S, t) { S.thump(t, { f0: 140, f1: 74, dur: 0.12, gain: 0.18 }); S.burst(t, { dur: 0.03, f: 1500, q: 2.6, gain: 0.06 }); S.tone(t + 0.03, 0.2, { type: 'sawtooth', f0: 86, f1: 64, gain: 0.03, attack: 0.02 }); },
  reOgDragS(S, t) { S.scrape(t, { dur: 0.24, f0: 1300, f1: 820, q: 1.6, gain: 0.07, flutter: 40, peak: 0.4 }); S.scrape(t, { dur: 0.24, f0: 360, f1: 280, q: 1, gain: 0.06, flutter: 20, peak: 0.5 }); },
  reOgFlagS(S, t, k = 1) { const g = k ? 1 : 0.55; S.thump(t, { f0: 150, f1: 48, dur: 0.24, gain: 0.36 * g }); S.burst(t, { dur: 0.03, f: 1500, q: 1.8, gain: 0.24 * g }); S.scrape(t + 0.01, { dur: 0.12, f0: 700, f1: 380, q: 1, gain: 0.13 * g, flutter: 50, peak: 0.3 }); for (const [d, v] of [[0.3, 0.13], [0.46, 0.09], [0.6, 0.12]]) { S.thump(t + d, { f0: 170, f1: 90, dur: 0.08, gain: v * g }); S.burst(t + d, { dur: 0.018, f: 1300, q: 3, gain: v * 0.6 * g }); } },
  reOgThudS(S, t) { S.thump(t, { f0: 118, f1: 42, dur: 0.24, gain: 0.3 }); S.burst(t, { dur: 0.05, f: 700, f1: 240, type: 'lowpass', gain: 0.18 }); S.debris(t + 0.04, 4, 0.26, 700, 1900, 0.03); },
  reOgGrabS(S, t, k = 1) { const g = k ? 1 : 0.5; S.thump(t, { f0: 170, f1: 84, dur: 0.1, gain: 0.24 * g }); S.noise(t, 0.12, { filter: 'bandpass', f0: 1500, f1: 700, q: 0.8, gain: 0.12 * g }); },
  reOgTossS(S, t) { S.swish(t, { dur: 0.34, f0: 160, fp: 460, f1: 300, q: 0.9, gain: 0.08, peak: 0.5 }); },
  reOgSwatS(S, t, k = 1) { const g = k ? 1 : 0.6; S.thump(t, { f0: 170, f1: 44, dur: 0.3, gain: 0.44 * g }); S.burst(t, { dur: 0.03, f: 1150, q: 1.3, gain: 0.3 * g }); for (let i = 0; i < 4; i++) S.burst(t + 0.012 + i * 0.016, { dur: 0.016, f: 2100 - 260 * i, q: 2.6, gain: 0.13 * g }); S.tone(t, 0.2, { type: 'triangle', f0: 230, f1: 96, gain: 0.08 * g, attack: 0.003 }); S.thump(t + 0.28, { f0: 210, f1: 130, dur: 0.06, gain: 0.12 * g }); },
  reOgLetS(S, t) { S.swish(t, { dur: 0.36, f0: 140, fp: 560, f1: 260, q: 0.8, gain: 0.14, peak: 0.4 }); },
  reOgThroughS(S, t, k = 1) { const g = k ? 1 : 0.55; S.thump(t, { f0: 158, f1: 58, dur: 0.18, gain: 0.34 * g }); S.burst(t, { dur: 0.03, f: 1200, q: 1.5, gain: 0.2 * g }); for (let i = 1; i < 3; i++) S.thump(t + 0.055 * i, { f0: 190, f1: 90, dur: 0.06, gain: (0.16 - 0.04 * i) * g }); },
  reOgCatchS(S, t) { S.thump(t, { f0: 140, f1: 58, dur: 0.18, gain: 0.3 }); S.burst(t, { dur: 0.04, f: 880, q: 1, gain: 0.2 }); S.tone(t + 0.03, 0.22, { type: 'sawtooth', f0: 96, f1: 70, gain: 0.035, attack: 0.02 }); },
  reOgIronS(S, t) { for (const [f, g] of [[1420, 0.03], [2350, 0.016]]) S.tone(t, 0.3, { type: 'sine', f0: f, f1: f * 0.995, gain: g, attack: 0.002 }); S.burst(t, { dur: 0.02, f: 2400, q: 3, gain: 0.06 }); },
  reOgNailS(S, t, i = 0) { S.burst(t, { dur: 0.022, f: 2300 - 300 * i, q: 3, gain: 0.16 }); S.thump(t, { f0: 190 - 20 * i, f1: 80, dur: 0.12, gain: 0.24 }); S.tone(t, 0.26, { type: 'sine', f0: 1180 - 170 * i, f1: 1160 - 170 * i, gain: 0.05, attack: 0.002 }); },
  reOgNail3S(S, t) { S.thump(t, { f0: 128, f1: 38, dur: 0.34, gain: 0.38 }); S.burst(t, { dur: 0.03, f: 1700, q: 2, gain: 0.22 }); S.tone(t, 0.4, { type: 'sine', f0: 760, f1: 742, gain: 0.05, attack: 0.002 }); for (let i = 0; i < 5; i++) S.burst(t + 0.02 + i * 0.02, { dur: 0.016, f: 1300 - 110 * i, q: 3, gain: 0.1 }); S.debris(t + 0.08, 6, 0.4, 700, 2200, 0.034); },
  reOgFallS(S, t) { S.thump(t, { f0: 88, f1: 26, dur: 0.55, gain: 0.46 }); S.burst(t, { dur: 0.2, f: 700, f1: 130, type: 'lowpass', gain: 0.26 }); for (let i = 0; i < 6; i++) S.burst(t + 0.03 + i * 0.03, { dur: 0.018, f: 1400 - 120 * i, q: 3, gain: 0.09 }); S.debris(t + 0.12, 10, 0.7, 500, 2100, 0.04); },
});
