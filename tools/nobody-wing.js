'use strict';
// THE SECRET BOSS's last form, round five (plan 51). The user on nrE: "I like the three blades floating around him - I want there to be a transition
// where he also gets an angel wing or something too? Can we have him grow the wing and levitate with the swords around him? draw some examples".
// One wing of real feathers (the Shrouded Man's is steel and light, and is his sword in pieces: keep the two apart). Same hair, hands in pockets.
//  nwA · BLACK WING, wide open; the blades hang round him, points down.       nwB · WHITE WING, an angel's, on a man all in black; the blades in a ring.
//  nwC · BLACK AND WHITE: black at the shoulder, white by the tips; the blades level, aimed at you.    nwD · HALF SHUT: the wing hangs close behind him like a cape; the blades stand low, close by.
//  nw0 .. nw5 · how it grows, for the strip.        Needs nobody-quiet2.js first.
const NW_T = { black: ['#05050a', '#12121d', '#262a3e', '#7c86ac'], white: ['#5a5878', '#a09eba', '#d8d6e6', '#ffffff'] };
for (const k in NW_T) NW_T[k] = NW_T[k].map(PK);
// one feather: from q along d (degrees), l long, w wide, bent by b on its way. t its tones, t2 the tones past the middle, sh how much shine on its lit edge
function nwFeather(q, d, l, w, b, t, o = {}) {
  if (l < 2) return; const n = Math.ceil(l * 1.6), P = []; let x = q.x, y = q.y; for (let i = 0; i <= n; i++) { P.push([x, y, (d + b * i / n) * D2R]); const a = (d + b * i / n) * D2R; x += Math.cos(a) * l / n; y += Math.sin(a) * l / n; }
  const up = o.side || 1; prPart(); prNoRim();
  P.forEach(([X, Y, a], i) => { const u = i / n, h = w * Math.min(1, 0.55 + u * 1.6) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 5))), T = o.t2 && u + 0.1 * ((i >> 1) % 2) > (o.mid || 0.5) ? o.t2 : t;
    for (let k = -h; k <= h; k += 0.4) { const i2 = nrOff(X - Math.sin(a) * k * up, Y + Math.cos(a) * k * up); if (i2 < 0 || i2 >= PR.col.length) continue; const v = k / Math.max(0.6, h), e = v < -0.62 && u > 0.12;
      PR.col[i2] = e ? (o.sh && T !== NW_T.white ? NR_HUE[Math.floor(((o.ph || 0) + u * 1.5) % 6)][u > 0.62 && u < 0.95 ? 2 : u > 0.45 ? 1 : 0] : T[3]) : v > 0.5 ? T[0] : Math.abs(v) < 0.18 && u < 0.85 ? T[1] : u > 0.1 ? T[w > 1.7 ? 2 : 1] : T[1]; PR.id[i2] = PR.cur; } });
}
// The wing, out of S (his back). g how grown (0 .. 1), f how far it is folded (0 wide open, 1 hanging), z its size
function nwWing(S, g, f, z, c, o = {}) {
  if (g < 0.02) return; const K = smooth(clamp(g * 1.5, 0, 1)) * z, A = NW_T[c], mix = c === 'mix', t = mix ? NW_T.black : A, t2 = mix ? NW_T.white : null;
  const pt = (a, l, q) => ({ x: q.x + Math.cos(a * D2R) * l * K, y: q.y + Math.sin(a * D2R) * l * K }), el = pt(lerp(238, 250, f), lerp(17, 12, f), S), wr = pt(lerp(206, 160, f), lerp(21, 9, f), el), hd = pt(lerp(224, 118, f), lerp(12, 9, f), wr);
  const arm = u => u < 0.34 ? saiMix(S, el, u / 0.34) : u < 0.74 ? saiMix(el, wr, (u - 0.34) / 0.4) : saiMix(wr, hd, (u - 0.74) / 0.26), open = u => lerp(lerp(96, 112, u), lerp(96, 196, Math.pow(u, 1.5)), 1 - f * 0.94);
  const row = (n, u0, u1, L, w, b, k0, q, big) => { for (let i = 0; i < n; i++) { const u = lerp(u1, u0, i / (n - 1)), gk = smooth(clamp((g - k0 - 0.25 * u) / 0.4, 0, 1)); nwFeather(arm(u), open(u) + (q || 0), L(u) * K * gk, w * Math.min(1.1, 0.5 + K * 0.5), b, t, { t2: big ? t2 : null, mid: lerp(0.86, 0.42, u), sh: o.sh && big && u > 0.3, ph: u * 3.4 }); } };
  row(16, 0.1, 1, u => (u > 0.72 ? lerp(40, 45, (u - 0.72) / 0.28) : lerp(19, 37, u / 0.72)) * (1 - 0.1 * f), 2.5, 14, 0.2, 0, true);
  row(13, 0.08, 0.96, u => lerp(11, 20, u), 2.1, 10, 0.12, 2); row(12, 0.06, 0.96, u => lerp(6, 9, u), 1.7, 8, 0.05, 4);
  // the arm itself, under short close feathers
  prPart(); prNoRim(); const R0 = { d: t[0], m: t[1], l: t[2], h: t[3], sep: t[0] }; prChain([S, el, wr, hd], [2.2 * Math.min(1, K + 0.2), 2.3 * K, 1.9 * K, 0.9 * K], R0); for (let i = 0; i < 30; i++) { const q = arm(i / 30), r = arm(Math.min(1, i / 30 + 0.03)); prLine(saiOff(q, 0, -1.6 * K), saiOff(r, 0, -1.6 * K), t[3], true); }
}
// everything behind him goes in under what is already drawn
function nwUnder(fn) { const C = new Uint32Array(PR.col), I = PR.id.slice(), cur = PR.cur; fn(); for (let i = 0; i < C.length; i++) if (C[i]) { PR.col[i] = C[i]; PR.id[i] = I[i]; } }
const NW_B = [[{ butt: 9 }, 42, 2.8], [{ style: 1, butt: 8 }, 40, 4], [{ style: 2, butt: 9 }, 36, 5]];
const nwBlades = L => L.forEach(([i, x, y, a]) => nbBlade({ x, y }, a, NW_B[i][1], NW_B[i][2], NBW.R, NW_B[i][0]));
const NW_AIR = { air: 15, ff: 3, ffy: 2, fb: -3, fby: -2, tip: 4, cl: 0.12, lean: -1 }, nwS = G => ({ x: G.sR.x + 2, y: G.sR.y + 2 });

nrLook('nwA', 'Black wing', NW_AIR, G => { nwUnder(() => { nwWing(nwS(G), 1, 0, 1, 'black', { sh: 1 }); nwBlades([[2, -27, -38, 98]]); }); nwBlades([[0, 24, -66, 87], [1, 41, -56, 82]]); });
nrLook('nwB', 'White wing', NW_AIR, G => { nwUnder(() => { nwWing(nwS(G), 1, 0, 1, 'white'); nwBlades([[2, 14, -88, 20]]); }); nwBlades([[0, 37, -58, 100], [1, 22, -10, 186]]); });
nrLook('nwC', 'Black and white', NW_AIR, G => { nwUnder(() => { nwWing(nwS(G), 1, 0.08, 0.96, 'mix', { sh: 1 }); nwBlades([[1, 10, -74, 6]]); }); nwBlades([[0, 20, -40, 2], [2, 13, -13, -2]]); });
nrLook('nwD', 'Half shut', { ...NW_AIR, air: 10 }, G => { nwUnder(() => nwWing(nwS(G), 1, 0.86, 1.02, 'black', { sh: 1 })); nwBlades([[0, 21, -52, 90], [1, 33, -48, 88], [2, 46, -44, 86]]); });
// how it grows: the blades come loose first, then his feet leave the road, then the wing
[[0, 0, 0], [0, 0, 0.5], [0.12, 2, 1], [0.42, 6, 1], [0.7, 11, 1], [1, 15, 1]].forEach(([g, air, b], n) => nrLook('nw' + n, 'Grows ' + n, { ...NW_AIR, air, ff: lerp(5, 3, air / 15), fb: lerp(-4, -3, air / 15), ffy: air > 8 ? 2 : 0, fby: air > 8 ? -2 : 0, tip: [4, 8, 20, 16, 2, 4][n], ey: n === 2 || n === 3 ? 1 : n ? 2 : 0, bo: n ? 1 : 0, rt: [0, 0, 10, 8, -4, 0][n], cl: [0, 0.05, 0.1, 0.2, 0.3, 0.12][n] }, G => {
  nwUnder(() => { nwWing(nwS(G), g, lerp(0.9, 0, smooth(clamp((g - 0.35) / 0.65, 0, 1))), 1, 'white'); if (b) nwBlades([[2, lerp(-12, -27, b), lerp(-34, -42, b) + (n < 2 ? 4 : 0), lerp(120, 98, b)]]); }); if (b) nwBlades([[0, lerp(12, 24, b), lerp(-50, -66, b), lerp(70, 87, b)], [1, lerp(18, 41, b), lerp(-36, -56, b), lerp(60, 82, b)]]);
}));
