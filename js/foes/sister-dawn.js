'use strict';
// ASH'S SISTER (plan 69): First Light, her last move. The user, 2026-12-23: "lets make it more anime and more epic, add more set pieces to it, make it 10
// or so hits with different sections to it". So it is a whole night, from the dark to the morning, and every hour of it is another place:
//   the dark      her sun goes out. Three cuts nobody sees coming, and each of them leaves a crack in the night
//   the lake      she puts one finger to it and the night breaks like glass. Under it is a lake as flat as a mirror. She cuts it open as far as you can
//                 see; and while she sits down for a moment, the one in the water comes up and takes a turn
//   the fall      she goes through the mirror, and they all fall down the sky on the other side of it. Two more, on the way down
//   the line      she drinks up what light there is. One line in the world, and one slow step through all of them
//   the morning   it opens, and then what she does with the sun: js/foes/sister-day.js
// Where she is, how she is turned, the camera and the moments are here; the keys are in sister-moves.js; how any of it works: sister-light.js.

const SLW = ['#0c1444', '#23479a', '#4f8be0', '#a4dcff', '#f4fcff'];          // the lake's colours, as SLT is the fire's
const SL_LINE = a => { const p = SIS_POSES.fE, E = p._ln == null ? ART.sister.edge(p) : null; if (E) p._ln = Math.round((E[0].y + E[E.length - 1].y) / 2 - (p.jy || 0)); return a.actor.y + p._ln; };          // how high the line is: where her sword is
const dnZi = a => { let i = a.blows.length - 1; while (i > 0 && a.blows[i].def.day) i--; return i; };          // (the last of the line. After it the sun is up, and the rest is sister-day.js)
const slDawnAt = a => a.blows[dnZi(a)].L + 0.52;
const slAfterAt = a => a.blows[a.blows.length - 1].L + 0.52 + (a.done ? (a.tailLate || 0) * 0.5 : 0);          // (and when it is all over: the yawn)
const slMorning = (a, t) => { const D = slDawnAt(a); if (!slWhole(a) && a.lastL < D) return { op: 0, k: 0 }; return { op: clamp((t - D) / 0.5, 0, 1), k: slWhole(a) ? 1 - slK(t, slAfterAt(a) + 3.35, 0.6) : 1 - slK(t, a.lastL + 0.1, 0.5), s: t - D }; };
// the hours of it. b: the blows' own times
const DN = a => { const b = a.blows.map(q => q.L), n = b.length, L = i => b[Math.min(i, n - 1)]; const zi = dnZi(a); return { b, n, zi, z: b[zi], f: b[n - 1], crack: L(2) + 1.12, skate: L(3) - 0.78, up: L(3) + 0.42, thru: L(4) + 1.14, drink: L(6) + 0.55, land: L(6) + 1.2, line: L(6) + 1.75, last: L(7) }; };
const dnOn = (a, i) => a.blows[i] && !(a.done && i >= a.bi), dnT = (a, t) => (slWhole(a) ? t : Math.min(t, a.lastL));          // (stopped part-way: the hour stays what it was, and fades)
const dnG = (a, i) => a.blows[Math.min(i, a.blows.length - 1)].tgt, DN_POKE = { x: 392, y: 294 };
const dnMid = a => { const H = a.blows.slice(7, dnZi(a) + 1).map(b => b.tgt); return { x: H.reduce((s, h) => s + h.x, 0) / H.length, y: H.reduce((s, h) => s + h.y, 0) / H.length, x0: Math.min(...H.map(h => h.x)) }; };
// how dark it is: all of it, twice. Between the two there is the lake, and the sky under it
const dnDark = (a, t) => { const T = dnT(a, t), q = DN(a); return T < q.crack ? slK(T, a.t0 + 0.4, 0.9) : T < q.drink ? 0 : slK(T, q.drink, 0.42); };
// everybody falls when the mirror goes, and is down again before there is anything to see
const dnLift = (a, u, t) => { const q = DN(a), T = dnT(a, t), up = (60 + 11 * Math.sin(u.x * 0.7 + u.y)) * easeOut(clamp((T - q.thru - 0.12) / 0.5, 0, 1)) + 4 * Math.sin(T * 3.1 + u.x) * clamp((T - q.thru - 0.4) / 0.3, 0, 1), k = slWhole(a) ? clamp((T - q.drink - 0.25) / 0.36, 0, 1) : clamp((t - a.lastL - 0.1) / 0.3, 0, 1); return Math.max(0, up * (1 - k * k)); };

SIS_PATH.light = a => {
  const g = a.target, u = a.actor, q = DN(a), b = q.b, t0 = a.t0, H = i => dnG(a, i), [h0, h1, h2, h3, h4, h5, h6] = [0, 1, 2, 3, 4, 5, 6].map(H), M = dnMid(a), P = DN_POKE, z = q.z, l5 = dnLift(a, h5, b[5]), l6 = dnLift(a, h6, b[6]), far = { x: lerp(h3.x, 320, 0.2) + 14, y: 216 }, ln = a.blows.slice(7, q.zi + 1), x1 = M.x0 - 74, f = q.f;
  const K = [[t0 + 1.9, u.x, u.y, 0], [b[0] - 0.26, h0.x + 134, h0.y, 0, 'io'], [b[0] - 0.15, h0.x + 128, h0.y, 0], [b[0], h0.x + 26, h0.y - 1, 0, 'in'], [b[0] + 0.12, h0.x - 64, h0.y - 2, 0, 'lin'], [b[0] + 0.2, h0.x - 80, h0.y - 2, 0, 'out'],
    [b[1] - 0.2, h1.x - 86, h1.y, 76, 'io'], [b[1] - 0.13, h1.x - 80, h1.y, 94, 'out'], [b[1], h1.x - 24, h1.y + 1, 12, 'in'], [b[1] + 0.1, h1.x + 40, h1.y + 2, 0, 'lin'], [b[1] + 0.3, h1.x + 74, h1.y + 2, 0, 'out3'],
    [b[2] - 0.26, h2.x + 66, h2.y + 3, 0], [b[2] - 0.12, h2.x + 68, h2.y + 3, 0], [b[2], h2.x + 22, h2.y + 1, 12, 'in'], [b[2] + 0.12, h2.x - 20, h2.y, 84, 'lin'], [b[2] + 0.3, h2.x - 4, h2.y, 108, 'out'], [b[2] + 0.58, P.x, P.y, 0, 'arc', 18],
    [q.skate, P.x, P.y, 0], [b[3], h3.x + 3, h3.y + 9, 0, 'in'], [b[3] + 0.26, far.x, far.y, 0, 'out3'], [q.up, far.x, far.y, 0], [q.up + 0.4, h4.x + 60, h4.y - 3, 92, 'arc', 34], [b[4] + 0.3, h4.x + 60, h4.y - 3, 90], [b[4] + 0.54, h4.x + 27, h4.y - 2, 86, 'in'], [b[4] + 0.6, h4.x + 31, h4.y - 2, 86, 'out'], [b[4] + 0.82, h4.x + 32, h4.y - 2, 86], [q.thru - 0.14, M.x + 66, M.y + 6, 128, 'out'], [q.thru, M.x + 66, M.y + 6, 0, 'in'],
    [q.thru + 0.16, M.x + 66, M.y + 6, 0], [q.thru + 0.6, M.x + 70, M.y + 6, 66, 'out'], [b[5] - 0.36, h5.x + 98, h5.y - 2, 150, 'io'], [b[5] - 0.13, h5.x + 100, h5.y - 2, 152], [b[5], h5.x + 24, h5.y + 1, l5 + 10, 'in'], [b[5] + 0.12, h5.x - 44, h5.y + 2, l5 - 36, 'lin'], [b[5] + 0.32, h5.x - 64, h5.y + 2, l5 - 46, 'out'],
    [b[6] - 0.13, h6.x - 64, h6.y + 1, l6 - 40, 'io'], [b[6], h6.x - 22, h6.y + 1, l6 + 6, 'in'], [b[6] + 0.14, h6.x + 34, h6.y, l6 + 72, 'lin'], [b[6] + 0.44, h6.x + 82, h6.y, 158, 'out'], [q.drink + 0.3, h6.x + 84, h6.y, 160], [q.land, u.x, u.y, 0, 'arc', 12],
    [q.last - 0.3, u.x, u.y, 0], [q.last - 0.05, ln[0].tgt.x + 34, M.y + 8, 0, 'in']];
  ln.forEach((c, i) => K.push([c.L + 0.02, c.tgt.x + 14 - (i ? 10 : 0) - i * 6, M.y + 8, 0, 'lin'])); K.push([z + 0.1, ln[ln.length - 1].tgt.x - 14, M.y + 8, 0, 'lin'], [z + 0.36, x1, M.y + 6, 0, 'out3'], [f + 3.02, x1, M.y + 6, 0], [f + 3.96, u.x, u.y, 0, 'arc', 176]);
  return K.map(k => [k[0], k[1] - g.x, k[2] - g.y, k[3], k[4], k[5]]);
};
// round them on the water: from where she stood, towards us, along the front of them, and then straight away from us, through one of them
const dnSkate = (a, k) => { const h = dnG(a, 3), P = DN_POKE, A = [P, { x: 372, y: 356 }, { x: h.x - 66, y: 366 }, { x: h.x + 3, y: h.y + 9 }], w = 1 - k, c = [w * w * w, 3 * w * w * k, 3 * w * k * k, k * k * k]; return { x: A.reduce((s, p, i) => s + p.x * c[i], 0), y: Math.min(344, A.reduce((s, p, i) => s + p.y * c[i], 0)) }; };
const dnSk = (a, T) => { const q = DN(a); return Math.pow(clamp((T - q.skate) / (q.b[3] - q.skate), 0, 1), 1.35); };
SIS_AT.light = (a, T) => { const q = DN(a); if (T > q.z && slWhole(a)) return dyAt(a, T); if (T < q.skate || T >= q.b[3]) return null; return Object.assign(dnSkate(a, dnSk(a, T)), { up: 0 }); };
SIS_TURN.light = (a, T, p) => {
  const q = DN(a), b = q.b, z = q.z, H = Math.PI / 2, qq = 1.2, set = (fl, hd) => Object.assign({}, p, { fl, hd });
  if (T >= q.skate && T < b[3]) { const k = dnSk(a, T), P = dnSkate(a, k), Q = dnSkate(a, Math.min(1, k + 0.03)), dx = Q.x - P.x, dy = (Q.y - P.y) * 1.5; return set(dx > 0 ? 0 : 1, Math.atan2(dy, Math.abs(dx)) * slK(T, q.skate, 0.16)); }
  if (T >= b[3] && T < q.up) return set(0, -1.32); if (T >= q.up && T < q.up + 0.3) return set(0, -1.32 - (Math.PI - 1.32) * slK(T, q.up, 0.3));
  if (T >= b[6] && T < b[6] + 0.44) return set(0, -TAU * slK(T, b[6] + 0.02, 0.42)); if (T >= b[6] + 0.44 && T < q.drink + 0.4) return set(0, H * slK(T, b[6] + 0.44, 0.16));
  if (!slWhole(a) || T < z + 0.5) return p; if (dyHas(a)) { const r = dyTurn(a, T, p); if (r) return r; }
  const f = q.f; if (T < f + 0.9) return p; if (T < f + 3.12) return set(0, qq * slK(T, f + 0.9, 0.34) * (1 - slK(T, f + 2.8, 0.2)));
  if (T < f + 3.96) return set(0, -TAU * slK(T, f + 3.12, 0.72)); const k = (T - f - 3.96) / 0.26; return k < 0.5 ? set(0, H * smooth(k / 0.5)) : k < 1 ? set(1, H * (1 - smooth((k - 0.5) / 0.5))) : p;
};
SIS_NIGHT.light = (a, t) => slK(t, a.t0 + 0.4, 0.9) * (slWhole(a) ? 1 - slK(t, slAfterAt(a) + 3.35, 0.5) : 1 - slK(t, a.lastL + 0.1, 0.5));
SIS_LIT.light = (a, T) => {
  const q = DN(a), z = q.z, b = q.b, on = (t0, t1, f = 0.1) => slK(T, t0, f) * (1 - slK(T, t1, 0.16)); if (!slWhole(a)) return { len: 1 - slK(T, a.lastL, 0.3), tip: 0 };
  if (T < q.crack) return { len: Math.max(slK(T, a.t0 + 1.0, 0.7) * (1 - slK(T, a.t0 + 1.82, 0.12)), on(b[0] - 0.2, b[0] + 0.2), on(b[1] - 0.2, b[1] + 0.26), on(b[2] - 0.2, b[2] + 0.4)), tip: 0, still: T < b[0] - 0.2, pool: 0.5 * on(b[2] + 0.5, q.crack, 0.2) };
  if (T < q.land) return { len: Math.max(on(q.skate + 0.1, b[3] + 0.4, 0.3), on(b[4] + 0.4, q.thru + 0.3), on(b[5] - 0.4, q.drink + 0.5, 0.2)), tip: 0, pool: T < q.thru ? 0.55 : 0 };
  if (T > z + 0.62 && dyHas(a)) return dyLit(a, T);
  return { len: slK(T, q.land, 0.2) * (1 - slK(T, z + 0.6, 0.4)), tip: 0, still: T < q.last - 0.3 };
};
SIS_CAM.light = a => {
  const q = DN(a), b = q.b, z = q.z, D = slDawnAt(a), u = a.actor, [h0, h1, h2, h3, h4, h5, h6] = [0, 1, 2, 3, 4, 5, 6].map(i => dnG(a, i)), M = dnMid(a), cx = M.x, cy = M.y, t0 = a.t0, X = (T, x, y, zm, w = 1) => [T, 'x', x, y, zm, w], h = (T, x, y, zm, w = 1) => [T, 'h', x, y, zm, w];
  return [X(t0 + 0.3, 340, 200, 1.02, 0.9), h(t0 + 0.9, -4, -27, 2.3), h(t0 + 1.7, -4, -27, 2.9), X(t0 + 2.15, 320, 210, 1.12), X(Math.max(t0 + 2.16, b[0] - 0.4), 312, 214, 1.18), X(b[0] - 0.02, h0.x + 14, h0.y - 26, 1.62), X(b[0] + 0.2, h0.x - 6, h0.y - 28, 1.66), X(b[1] - 0.02, h1.x, h1.y - 32, 1.7), X(b[1] + 0.24, h1.x + 10, h1.y - 28, 1.72), X(b[1] + 0.5, h2.x + 20, h2.y - 30, 1.3), X(Math.max(b[1] + 0.51, b[2] - 0.2), h2.x + 14, h2.y - 30, 1.42), X(b[2] + 0.02, h2.x + 4, h2.y - 36, 1.8), X(b[2] + 0.3, h2.x + 14, h2.y - 60, 1.45),
    h(b[2] + 0.66, -8, -28, 2.3), h(b[2] + 1.0, -14, -31, 3.0), X(q.crack + 0.03, 350, 220, 1.5), X(q.crack + 0.42, 320, 184, 1.02), X(q.skate - 0.05, 324, 192, 1.06), X(q.skate + 0.34, 300, 236, 1.32), X(b[3] - 0.03, h3.x + 8, h3.y - 30, 1.6), X(b[3] + 0.22, lerp(h3.x, 320, 0.3), h3.y - 52, 1.18), X(q.up + 0.04, lerp(h3.x, 320, 0.25), h3.y - 52, 1.2),
    X(q.up + 0.46, h4.x + 34, h4.y - 46, 1.75), X(Math.max(q.up + 0.47, b[4] - 0.14), h4.x + 30, h4.y - 44, 1.85), X(b[4] + 0.05, h4.x + 6, h4.y - 40, 1.6), X(b[4] + 0.44, h4.x + 14, h4.y - 106, 2.5), X(b[4] + 0.8, h4.x + 11, h4.y - 107, 3.0), X(q.thru - 0.08, cx + 40, cy - 40, 1.3), X(q.thru + 0.06, cx + 50, cy - 16, 1.42), X(q.thru + 0.5, 320, 190, 1.04), X(q.thru + 0.8, 316, 186, 1.05),
    X(b[5] - 0.3, h5.x + 40, h5.y - 104, 1.42), X(b[5], h5.x, h5.y - 84, 1.62), X(b[5] + 0.26, h5.x - 14, h5.y - 80, 1.5), X(b[6] - 0.04, h6.x - 6, h6.y - 84, 1.6), X(b[6] + 0.24, h6.x + 40, h6.y - 84, 1.12), X(q.drink - 0.14, h6.x + 50, h6.y - 90, 1.14), h(q.drink + 0.26, 0, -30, 2.3), h(q.drink + 0.4, 0, -28, 2.5), h(q.land, -4, -26, 2.2), h(q.line - 0.12, -4, -24, 2.5), h(q.line + 0.02, -4, -22, 2.5), X(q.line + 0.4, 330, 196, 1.03), X(Math.max(q.line + 0.41, q.last - 0.36), 334, 200, 1.07),
    X(q.last - 0.04, cx + 24, cy - 24, 1.7), X(z + 0.06, cx - 6, cy - 24, 2.0), X(z + 0.4, cx - 40, cy - 28, 1.8), X(D - 0.04, cx - 44, cy - 28, 1.9)].concat(dyHas(a) ? SIS_CAM.day(a) : [X(D + 0.4, 318, 186, 1.02), X(D + 1.0, 310, 188, 1.06), h(D + 1.45, 42, -48, 2.0), h(D + 2.45, 38, -48, 2.15), X(D + 2.95, 320, 184, 1.12), X(D + 3.4, 340, 182, 1.08), h(D + 3.95, -10, -28, 1.7), X(D + 4.5, u.x - 6, u.y - 26, 1.7), X(D + 4.95, 320, 180, 1.02, 0)]);
};

// ================================================================ the places

const dnMix = (a, b, k) => { const p = hexRGB(a), q = hexRGB(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], k))).join()})`; };
const dnCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// (2026-12-26) These places are painted a dot at a time. The dots are put together in memory and laid down in one go: one by one on the canvas they took
// more than half a second in all, and the picture stood still for it the first time she stepped into a fight.
function dnDots(g, x, y, w, h, f) { const I = g.createImageData(w, h); f(new Uint32Array(I.data.buffer)); g.putImageData(I, x, y); }
const dnNum = (p, q, k) => packRGB(Math.round(lerp(p[0], q[0], k)), Math.round(lerp(p[1], q[1], k)), Math.round(lerp(p[2], q[2], k)));          // (dnMix's color, as a number)
const dnTones = S => { const C = S.map(s => hexRGB(s[1])), had = new Map(); return y => { let c = had.get(y); if (c === undefined) { let i = 0; while (i < S.length - 2 && y > S[i + 1][0]) i++; c = dnNum(C[i], C[i + 1], clamp((y - S[i][0]) / (S[i + 1][0] - S[i][0]), 0, 1)); had.set(y, c); } return c; }; };          // (a sky's color at each height, worked out once)
function dnGrad(g, W, y0, y1, M, S) { const at = dnTones(S); dnDots(g, 0, y0 + M, W, y1 - y0, P => { for (let y = y0, i = 0; y < y1; y++) { const a = at(Math.floor((y - 1.7) / 4) * 4), b = at(Math.floor((y + 1.7) / 4) * 4); for (let x = 0; x < W; x++, i++) P[i] = ((x >> 1) + y) & 1 ? b : a; } }); }
// the lake: the bluest part of the night, a band of stars across it, the first thin red at the very bottom; and all of it again, upside down
const DN_LAKE = {}, DN_HZ = 191;
function dnLake() {
  if (DN_LAKE.a) return DN_LAKE; const M = 30, W = AW + M * 2, A = dnCanvas(W, DN_HZ + M), g = A.getContext('2d'); dnGrad(g, W, -M, DN_HZ, M, [[-30, '#060824'], [50, '#0c1a50'], [110, '#1c3a86'], [150, '#3c5cae'], [174, '#7c7cc0'], [184, '#c08cb0'], [191, '#f0b0a0']]);
  for (let i = 0; i < 1500; i++) { const h = j => hash2(i, j, 301), u = h(1), r = (h(2) + h(3) + h(4) - 1.5) * 46, x = u * W + r * 0.4, y = 128 - u * 126 + r + M; if (y > 168 + M) continue; g.globalAlpha = 0.13 + 0.3 * h(5) * (1 - Math.abs(r) / 70); g.fillStyle = h(6) < 0.25 ? '#e8b8e8' : h(6) < 0.6 ? '#8fb4ff' : '#dfeaff'; g.fillRect(Math.round(x), Math.round(y), h(7) < 0.12 ? 2 : 1, 1); }
  for (let i = 0; i < 230; i++) { const h = j => hash2(i, j, 302), y = 166 * Math.pow(h(1), 1.2), x = Math.round(h(2) * W); g.globalAlpha = (0.5 + 0.5 * h(3)) * (1 - y / 190); g.fillStyle = h(4) < 0.25 ? '#ffe0c0' : '#ffffff'; const b = h(5) < 0.07; g.fillRect(x, Math.round(y) + M - 10, b ? 2 : 1, b ? 2 : 1); if (b) { g.globalAlpha *= 0.5; g.fillRect(x - 3, Math.round(y) + M - 10, 8, 1); g.fillRect(x, Math.round(y) + M - 13, 1, 8); } } g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, 303), cy = 168 + 17 * h(1), cx = h(2) * W, L = 40 + 80 * h(3); for (let y = -2; y <= 2; y++) { const n = L * Math.sqrt(1 - y * y / 6.5); g.fillStyle = y > 0 ? '#f0a8a8' : '#5a5aa4'; g.fillRect(Math.round(cx - n + Math.sin(y * 3 + i) * 6), Math.round(cy + y) + M, Math.round(n * 2), 1); } }
  for (let x = 0; x < W; x++) { const y = 3 + 3.5 * Math.sin(x * 0.021 + 1) + 2.6 * Math.sin(x * 0.053) + 1.2 * Math.sin(x * 0.17), h = Math.max(0, Math.round(y * (0.4 + 0.6 * Math.abs(x / W - 0.5) * 2))); g.fillStyle = '#1a2a68'; g.fillRect(x, DN_HZ + M - h, 1, h); }
  const Hh = AH - DN_HZ + M, B = dnCanvas(W, Hh), b = B.getContext('2d'); for (let y = 0; y < Hh; y++) { const sy = clamp(DN_HZ + M - 1 - Math.round(y * 1.12), 0, DN_HZ + M - 1), o = Math.round(Math.sin(y * 0.8) * (1 + y * 0.012) + Math.sin(y * 0.23) * 1.6); b.drawImage(A, 0, sy, W, 1, o, y, W, 1); if (o) b.drawImage(A, o > 0 ? 0 : W - 1, sy, 1, 1, o > 0 ? 0 : W + o, y, Math.abs(o), 1); }
  b.globalAlpha = 0.3; b.fillStyle = '#0a1240'; b.fillRect(0, 0, W, Hh); b.globalAlpha = 0.5; for (let i = 0; i < 150; i++) { const h = j => hash2(i, j, 304), y = Math.floor(Hh * Math.pow(h(1), 1.5)); b.fillStyle = h(2) < 0.5 ? '#0c1a54' : dnMix('#c890c0', '#3a5cb0', clamp(y / 60, 0, 1)); b.fillRect(Math.round(h(3) * W), y, Math.round(6 + 34 * h(4) * (0.4 + y / Hh)), 1); }
  return Object.assign(DN_LAKE, { a: A, b: B, M });
}
// the sky on the other side of it, and the clouds they fall past, lit from underneath by a sun that isn't up yet
const DN_FALL = {};
function dnFall() {
  if (DN_FALL.a) return DN_FALL; const M = 30, W = AW + M * 2, A = dnCanvas(W, AH + M * 2), g = A.getContext('2d'); dnGrad(g, W, -M, AH + M, M, [[-30, '#120a38'], [70, '#2a1a66'], [150, '#56307e'], [215, '#94448a'], [262, '#b8567c'], [300, '#c86c66'], [390, '#b05c5c']]);
  const T = ['#f8bc88', '#dc8478', '#b05c8c', '#6c3e8c', '#47307c'].map(c => packRGB(...hexRGB(c))), puff = (n, w, h) => { const c = dnCanvas(w, h), R = []; for (let i = 0; i < 9; i++) { const k = (i + 0.5) / 9, r = (0.24 + 0.2 * hash2(i, n, 311)) * h * (1 - Math.abs(k - 0.5) * 0.9); R.push([w * (0.12 + 0.76 * k), h * (0.54 + 0.16 * (hash2(i, n, 312) - 0.5)), r * 1.25]); } dnDots(c.getContext('2d'), 0, 0, w, h, D => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let e = 9, d = 0; for (let i = 0; i < 9; i++) { const c = R[i], X = (x - c[0]) * 0.8, Y = y - c[1], v = Math.sqrt(X * X + Y * Y) / c[2]; if (v < e) { e = v; d = Y / c[2]; } } if (e > 1) continue; const s = d * 0.8 + e * 0.12 + ((x + y) & 1 ? 0.05 : -0.05); D[y * w + x] = T[s > 0.6 ? 0 : s > 0.34 ? 1 : s > -0.02 ? 2 : s > -0.4 ? 3 : 4]; } }); return c; };
  const P = [puff(1, 120, 44), puff(2, 84, 36), puff(3, 150, 50), puff(4, 64, 26)];
  const S = dnCanvas(W, 150), s = S.getContext('2d'); for (let row = 0; row < 7; row++) { const lit = dnMix('#f09080', '#b0608c', row / 7), low = dnMix('#b0608c', '#54347e', row / 7); for (let i = 0; i < 26 - row * 2; i++) { const h = j => hash2(i, row * 9 + j, 313), r = 11 + row * 4.6 + 9 * h(1), cx = (i + 0.2 + 0.7 * h(2)) / (26 - row * 2) * (W + 40) - 20, cy = 16 + row * 17 + 5 * h(3); for (let y = -r; y <= r; y++) { const n = Math.sqrt(r * r - y * y) * 1.5, k = (y + r) / (2 * r); s.fillStyle = k < 0.09 ? '#ffd8a0' : k < 0.24 ? '#f0a478' : k < 0.5 ? lit : low; s.fillRect(Math.round(cx - n), Math.round(cy + y), Math.round(n * 2), 1); } } }
  return Object.assign(DN_FALL, { a: A, P, S, M });
}
// somebody's picture, upside down in the water under their feet
function dnMirror(g, st, x, y, flip, roll, al, t) {
  if (!st || !st.w || al <= 0.02) return; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(flip ? -1 : 1, -1); if (roll) { g.translate(0, -20); g.rotate(roll); g.translate(0, 20); } g.globalAlpha *= al; g.imageSmoothingEnabled = false; const N = roll ? st.h : 3; for (let sy = 0; sy < st.h; sy += N) { const d = -(st.oy + sy), o = roll ? 0 : Math.round(Math.sin(d * 0.42 + t * 5) * clamp(d / 14, 0.3, 1.6)); g.drawImage(st.c, 0, sy, st.w, Math.min(N, st.h - sy), st.ox + o, st.oy + sy, st.w, Math.min(N, st.h - sy)); } g.restore();
}
const dnRing = (q, x, y, r, al, c, sq = 0.3) => { q.globalAlpha = al; q.fillStyle = c; for (let i = 0, n = Math.ceil(TAU * r); i < n; i++) { const A = i / n * TAU; q.fillRect(Math.round(x + Math.cos(A) * r), Math.round(y + Math.sin(A) * r * sq), 1, 1); } q.globalAlpha = 1; };
// how far the water has gone by them as they go through it: above this it is the lake, below it the other sky
const dnWater = (a, t) => { const k = clamp((t - DN(a).thru - 0.1) / 0.42, 0, 1); return k <= 0 ? 1e4 : lerp(AH + 24, -60, k * k * (1.5 - 0.5 * k)); };

// the one in the water. She does what she's told until she is told to sit still
const DN_TW = b => [[-9, 'gS1', 0], [b - 0.5, 'gS1', 0], [b - 0.34, 'gS2', 0.16], [b - 0.2, 'gC0', 0.12], [b - 0.1, 'gC0', 0], [b, 'gC1', 0.1, 'in'], [b + 0.1, 'gC2', 0.1, 'out'], [b + 0.34, 'gHi0', 0.22], [b + 0.44, 'gHi0', 0], [b + 0.55, 'gHi', 0.11, 'in'], [b + 2, 'gHi', 0]].map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] }));
function dnTwin(a, T) {
  const q = DN(a), b = q.b[4], h = dnG(a, 4), f = { x: lerp(dnG(a, 3).x, 320, 0.2) + 14, y: 216 }; if (T < q.up || T > b + 0.84 || !dnOn(a, 4)) return null; const p = poseAt(DN_TW(b), SIS_POSES, 'idle', Math.floor(T * 30) / 30);
  if (T < b - 0.1) { const k = clamp((T - q.up) / (b - 0.24 - q.up), 0, 1), A = k * Math.PI * 1.5, w = Math.sin(k * Math.PI); return { under: true, p, x: lerp(f.x, h.x - 34, k) + 74 * w * Math.cos(A), y: lerp(f.y, h.y + 6, smooth(k)) + 26 * w, flip: k > 0.32 && k < 0.8 }; }
  const K = [[b - 0.1, -36, -26], [b, -22, 6], [b + 0.12, -6, 62], [b + 0.36, -11, 86], [b + 0.9, -11, 86]]; let i = 1; while (i < K.length - 1 && T > K[i][0]) i++; const c = K[i - 1], d = K[i], k = clamp((T - c[0]) / (d[0] - c[0]), 0, 1), e = i === 3 ? easeOut(k) : k; return { p, x: h.x + lerp(c[1], d[1], e), y: h.y + 3, up: lerp(c[2], d[2], e), flip: false };
}
function dnTwinSt(a, p) { const s = a._twin = a._twin || { st: {} }, key = Object.values(p).map(n => Math.round(n * 4)).join(); if (s.key !== key) { s.key = key; ART.sister.draw(p, s.st, { t: View.F.t, tint: { color: '#2c5cd0', a: 0.62 } }); } return s.st; }

// the morning, painted once: a sky, the sea under it, the old posts of the ring against it
const SL_MORN = {}, SL_DAY = {}, slPosts = [[18, 188, 253, 13], [67, 173, 232, 14], [138, 195, 216, 12], [225, 160, 204, 11], [319, 158, 200, 11], [415, 155, 204, 11], [502, 176, 216, 13], [573, 204, 232, 13], [622, 191, 253, 14]], slRim = x => 309.5 - 112 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 320) / 335, 2)));
// day: the same place an hour later, for when she has brought it (sister-day.js)
function slMorn(day) {
  const O = day ? SL_DAY : SL_MORN; if (O.a) return O; const M = 30, W = AW + M * 2, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = 330 + M; return c; }, mix = (a, b, k) => { const p = hexRGB(a), q = hexRGB(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], k))).join()})`; };
  const A = mk(), g = A.getContext('2d'), SKY = day ? [[-30, '#2c62b8'], [40, '#4a8cd4'], [92, '#6cace0'], [132, '#88bcd8'], [162, '#a8bcc0'], [184, '#c8ac8c'], [192, '#d0ac80']] : [[-30, '#2c2468'], [40, '#4c3288'], [92, '#8c4a96'], [132, '#c85878'], [162, '#de7864'], [184, '#e89a60'], [192, '#eeb070']],
    CL = day ? ['#e0bc88', '#e0c89c', '#ccd8e8', '#d4ccc0', '#7c9cd0', '#acacc0'] : ['#f0a068', '#f4c080', '#b85a94', '#f08070', '#4a3284', '#9c5090'], SEA = day ? ['#f0d09c', '#4c98c4', '#5cb0cc', '#2c5ca4'] : ['#e89a68', '#b4587a', '#a45a94', '#4a3280'], PO = day ? ['#5a5084', '#fff0c0', '#9a90b8'] : ['#3a2464', '#ffb070', '#8a4480'], at = dnTones(SKY);
  dnDots(g, 0, 0, W, 194 + M, D => { for (let y = -M, i = 0; y < 194; y++) for (let x = 0; x < W; x += 2, i += 2) { const d = ((x >> 1) + y) & 1 ? 1.6 : -1.6, s = Math.abs(x - M - 320) / 320; D[i] = D[i + 1] = at(Math.floor((y + d - s * s * 22) / 4) * 4); } });
  // clouds, in long flat rows, lit from under
  for (let i = 0; i < 22; i++) { const h = j => hash2(i, j, 91), cy = 20 + 148 * Math.pow((i + h(1)) / 22, 0.8), cx = h(2) * W, L = (40 + 90 * h(3)) * (0.5 + cy / 150), H = 3 + 6 * h(4) * (1.2 - cy / 190); for (let y = -H; y <= H * 0.6; y++) { const e = Math.sqrt(Math.max(0, 1 - Math.pow(y / (y < 0 ? H : H * 0.6), 2))), n = L * e * (0.75 + 0.25 * Math.sin(y * 1.9 + i)), k = (y + H) / (H * 1.6); g.fillStyle = k > 0.74 ? mix(CL[0], CL[1], cy / 190) : k > 0.4 ? mix(CL[2], CL[3], cy / 190) : mix(CL[4], CL[5], cy / 190); const off = Math.sin(y * 2.7 + i * 3) * 9; g.fillRect(Math.round(cx - n + off), Math.round(cy + y) + M, Math.round(n * 2), 1); } }
  const B = mk(), b = B.getContext('2d'), N = SEA.map(hexRGB); dnDots(b, 0, 191 + M, W, 139, D => { for (let x = 0; x < W; x++) { const y1 = Math.round(slRim(x - M)); for (let y = 191; y <= y1; y++) { const k = clamp((y - 191) / 70, 0, 1), s = Math.abs(x - M - 320) / 320, wave = Math.sin(y * 1.7 + Math.sin(x * 0.05 + y) * 1.5 + x * 0.02) > 0.45 - 0.3 * (1 - s); D[(y - 191) * W + x] = dnNum(N[wave ? 0 : 1], N[wave ? 2 : 3], clamp(k * 0.8 + s * 0.45, 0, 1)); } } });
  for (const [x, y0, y1, w] of slPosts) for (let y = y0; y <= y1; y++) { const chip = y < y0 + 5 ? Math.round(hash2(x, y >> 1, 4) * 3) : 0, side = x < 320 ? 1 : 0, w1 = Math.round(w * (0.86 + 0.14 * (y - y0) / (y1 - y0))), X = Math.round(x - w1 / 2) + M; b.fillStyle = PO[0]; b.fillRect(X + chip, y + M, w1 - chip, 1); b.fillStyle = PO[1]; b.fillRect(side ? X + w1 - 1 : X + chip, y + M, 1, 1); b.fillStyle = PO[2]; b.fillRect(side ? X + w1 - 3 : X + chip + 1, y + M, 2, 1); }
  return Object.assign(O, { a: A, b: B, M });
}
SIS_SKY.light = (V, g, a, t) => {
  const k = SIS_NIGHT.light(a, t), m = slMorning(a, t), T = dnT(a, t), dk = dnDark(a, t), H = DN(a), Y0 = -LPAD - 60, X0 = -LPAD - 60, W = AW + 200, Hh = AH + 200, yl = SL_LINE(a); if (k <= 0.01) return true;
  if (T >= H.crack && T < H.drink + 0.5) {
    const wl = dnWater(a, T); g.save(); g.globalAlpha = k; g.imageSmoothingEnabled = false;
    if (wl > Y0) { g.save(); if (wl < AH + 60) { g.beginPath(); g.rect(X0, Y0, W, wl - Y0); g.clip(); } dnDrawLake(V, g, a, t, T, H); g.restore(); }
    if (wl < AH + 60) { g.save(); if (wl > Y0) { g.beginPath(); g.rect(X0, wl, W, Hh); g.clip(); } dnDrawFall(V, g, a, t, T, H); g.restore(); }
    g.restore();
  }
  // dark: all of it, the stars last
  if (m.op < 1 && dk > 0) { g.save(); if (m.op > 0) { const e = easeOut(m.op), y0 = lerp(yl, Y0, e), y1 = lerp(yl, AH + 60, e); g.beginPath(); g.rect(X0, Y0, W, y0 - Y0); g.rect(X0, y1, W, Hh); g.clip(); } g.globalAlpha = (T < H.crack ? 0.97 : 1) * k * (T < H.crack ? 1 : dk); g.fillStyle = '#04020e'; g.fillRect(X0, Y0, W, Hh); if (T < H.crack) { const st = slK(t, a.t0 + 0.4, 0.5); for (let i = 0; i < 90; i++) { const h = j => hash2(i, j, 71), out = 1 - slK(t, a.t0 + 0.9 + h(6) * 0.9, 0.12); if (out <= 0) continue; g.globalAlpha = st * out * (0.35 + 0.6 * h(1)); g.fillStyle = h(3) < 0.4 ? '#ffd9b0' : '#cdbcff'; g.fillRect(Math.round(h(4) * AW), Math.round(4 + h(5) * 200), h(2) < 0.15 ? 2 : 1, h(2) < 0.15 ? 2 : 1); } } g.restore(); }
  if (m.op <= 0) return true;
  const e = easeOut(m.op), top = lerp(yl, Y0, e), bot = lerp(yl, AH + 60, e); g.save(); g.beginPath(); g.rect(X0, top, W, bot - top); g.clip(); dyScene(V, g, a, t, m); g.restore(); return true;          // (her sun, coming up out of the sea, and all she does with it: sister-day.js)
};
function dnDrawLake(V, g, a, t, T, H) {
  const L = dnLake(), al = g.globalAlpha; g.drawImage(L.a, -L.M, -L.M); g.drawImage(L.b, -L.M, DN_HZ);
  // a star going down, now and then; and the water moving, only just
  for (let i = 0; i < 3; i++) { const s = (t * 0.7 + i * 0.37) % 1.4; if (s > 0.35) continue; const n = Math.floor(t * 0.7 + i * 0.37), x = 60 + 520 * hash2(n, i, 5) - s * 150, y = 14 + 70 * hash2(n, i, 6) + s * 80; for (let j = 0; j < 22; j++) { g.globalAlpha = al * (1 - j / 22) * (1 - s / 0.35); g.fillStyle = '#eaf2ff'; g.fillRect(Math.round(x + j * 1.7), Math.round(y - j * 0.9), 2, 1); } }
  for (let i = 0; i < 74; i++) { const h = j => hash2(i, j, Math.floor(t * 5 + i * 0.13)), y = DN_HZ + 2 + 150 * Math.pow(hash2(i, 9, 3), 1.4); if (h(1) < 0.55) continue; g.globalAlpha = al * 0.5; g.fillStyle = y < 206 ? '#ffc0b0' : h(2) < 0.3 ? '#d8e8ff' : '#6a94e0'; g.fillRect(Math.round(h(3) * AW), Math.round(y), Math.round(3 + (y - 180) * 0.1 * h(4)), 1); }
  // everybody, and everybody again underneath
  const tw = dnTwin(a, T), me = V.of(a.actor); for (const v of V.vis) { if (v.alpha <= 0 || !v.st) continue; const up = -Math.min(0, v.lift || 0); if (v === me && tw) continue; g.globalAlpha = al; dnMirror(g, v.st, v.x, v.y + 1 + up, v.flip, v.p && v.p.roll ? v.p.roll * D2R : 0, 0.5 * (1 - clamp(up / 230, 0, 0.75)), t); if (up < 3) { const s = (t * 0.6 + v.u.id * 0.31) % 1; dnRing(g, v.x, v.y + 1, 8 + 20 * s, al * 0.5 * (1 - s), '#a4dcff'); } }
  if (tw && tw.under) { g.globalAlpha = al; dnMirror(g, dnTwinSt(a, tw.p), tw.x, tw.y, tw.flip, 0, 0.92, t); for (let i = 0; i < 7; i++) { const P = dnTwin(a, T - i * 0.06); if (P && P.under) dnRing(g, P.x, P.y, 4 + i * 3.4, al * 0.7 * (1 - i / 7), i < 2 ? '#f4fcff' : '#7ab4f4'); } }
}
function dnDrawFall(V, g, a, t, T, H) {
  const L = dnFall(), al = g.globalAlpha, s = T - H.thru; g.drawImage(L.a, -L.M, -L.M);
  for (let i = 0; i < 70; i++) { const h = j => hash2(i, j, 321), sp = 420 + 700 * h(1), l = 8 + sp * 0.035, y = AH + 60 - ((h(2) * 460 + sp * s) % 460); g.globalAlpha = al * (0.2 + 0.5 * h(3)) * (1 - clamp((y - 150) / 170, 0, 0.8)); g.fillStyle = h(4) < 0.4 ? '#ffd9c0' : '#d8ccff'; g.fillRect(Math.round(h(5) * 660 - 10), Math.round(y), 1, Math.round(l)); }
  const cl = (i, d, sp) => { const h = j => hash2(i, j, 322), y = AH + 70 - ((h(1) * 560 + sp * s) % 560), c = L.P[i % 4]; g.drawImage(c, Math.round(h(2) * 760 - 90 - c.width * d / 2), Math.round(y - c.height * d / 2), Math.round(c.width * d), Math.round(c.height * d)); };
  g.globalAlpha = al * 0.55; for (let i = 0; i < 7; i++) cl(i, 0.5, 190 + 20 * i); g.globalAlpha = al * 0.9; for (let i = 7; i < 13; i++) cl(i, 1, 430 + 30 * i);
  // and the top of the clouds, on its way up to them
  const y = lerp(AH + 40, 268, slK(T, H.thru + 0.25, H.drink - H.thru)); g.globalAlpha = al; const G = g.createLinearGradient(0, y - 70, 0, y + 14); G.addColorStop(0, 'rgba(255,200,130,0)'); G.addColorStop(1, 'rgba(255,190,120,0.4)'); g.fillStyle = G; g.fillRect(-60, y - 70, AW + 120, 84); g.drawImage(L.S, -L.M, Math.round(y));
}
// ---------------------------------------------------------------- the cracks each cut leaves in the dark, and the night coming down
const DN_ANG = [-0.09, 0.62, -1.12];
function dnCracks(a) {
  if (a._cr && a._cr.n === a.bi) return a._cr; const q = DN(a), out = []; for (let i = 0; i < 3; i++) if (a.blows[i]) { const g = dnG(a, i), A = DN_ANG[i], L = [430, 330, 300][i], pts = []; for (let s = -L; s <= L; s += 23) { const o = Math.abs(s) < 12 ? 0 : (hash2(Math.round(s), i, 331) - 0.5) * 9; pts.push({ x: g.x + Math.cos(A) * s - Math.sin(A) * o, y: g.y - 25 + Math.sin(A) * s + Math.cos(A) * o, s }); } const web = []; for (let j = 0; j < 7; j++) { const h = n => hash2(j, n, 332 + i), b = j / 7 * TAU + h(1) * 0.7, R = 26 + 44 * h(2); let p = { x: g.x, y: g.y - 25 }, c = b; const P = [p]; for (let r = 0; r < R; r += 13) { c += (h(r + 3) - 0.5) * 0.7; p = { x: p.x + Math.cos(c) * 13, y: p.y + Math.sin(c) * 13 }; P.push(p); } web.push(P); } out.push({ i, t0: q.b[i] - 0.03, L, pts, web, x: g.x, y: g.y - 25 }); }
  const P = DN_POKE, tip = { x: P.x - 20, y: P.y - 33 }, web = []; for (let j = 0; j < 15; j++) { const h = n => hash2(j, n, 340); let p = tip, c = j / 15 * TAU + h(1) * 0.3; const W = [p], R = 160 + 360 * h(2); for (let r = 0; r < R;) { const l = 16 + 26 * h(r + 5); r += l; c += (h(r + 3) - 0.5) * 0.5; p = { x: p.x + Math.cos(c) * l, y: p.y + Math.sin(c) * l }; W.push(p); } web.push(W); } out.push({ i: 3, t0: q.crack - 0.11, L: 0, pts: [], web, x: tip.x, y: tip.y, tip }); out.n = a.bi; return (a._cr = out);
}
// drawn into the light first (they are what there is to see by), then for themselves
function dnCrackLight(q, a, T, X) { for (const c of dnCracks(a)) { const s = T - c.t0; if (s < 0 || !dnOn(a, Math.min(2, c.i))) continue; const g = clamp(s / 0.08, 0, 1), hot = clamp(1 - s / 0.4, 0, 1); q.strokeStyle = '#ffffff'; for (const [w, al] of [[34 + 30 * hot, 0.1 + 0.12 * hot], [14 + 12 * hot, 0.22 + 0.2 * hot], [6, 0.8]]) { q.globalAlpha = al; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); c.pts.forEach((p, i) => { if (p.s > -c.L + 2 * c.L * g) return; i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y); }); if (w < 7) for (const W of c.web) { q.moveTo(W[0].x, W[0].y); for (const p of W.slice(1, 1 + Math.ceil(W.length * g))) q.lineTo(p.x, p.y); } q.stroke(); } } q.globalAlpha = 1; void X; }
FX_KINDS.dnCrack = (q, e, u, dt, t) => {
  const c = dnCracks(e.a)[e.i], a = e.a; if (!c) return; const s = t - c.t0, g = clamp(s / 0.08, 0, 1), hot = clamp(1 - s / 0.3, 0, 1), q1 = DN(a), end = smooth(clamp((t - q1.crack + 0.3) / 0.3, 0, 1)), jit = end > 0 ? (Math.floor(t * 30) % 2) * end : 0;
  const seg = (A, B, w) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(B.x - A.x), Math.abs(B.y - A.y)))), nx = Math.abs(B.x - A.x) > Math.abs(B.y - A.y); for (let i = 0; i < n; i++) { const x = lerp(A.x, B.x, i / n) + jit, y = lerp(A.y, B.y, i / n), r = Math.max(1, Math.round(w)); if (r > 1) { if (nx) { sfxPx(q, x, y - r / 2 - 1, 1, r + 2, SLT[3]); sfxPx(q, x, y - r / 2, 1, r, hot > 0.5 ? '#ffffff' : SLW[3]); if (r > 3) sfxPx(q, x, y - r / 2 + 1, 1, r - 2, hot > 0.3 ? '#ffffff' : SLW[2]); } else { sfxPx(q, x - r / 2 - 1, y, r + 2, 1, SLT[3]); sfxPx(q, x - r / 2, y, r, 1, hot > 0.5 ? '#ffffff' : SLW[3]); if (r > 3) sfxPx(q, x - r / 2 + 1, y, r - 2, 1, hot > 0.3 ? '#ffffff' : SLW[2]); } } else sfxPx(q, x, y, 1, 1, hot > 0.4 ? '#ffffff' : SLW[3]); } };
  for (const W of c.web) for (let i = 1; i < W.length && i <= Math.ceil(W.length * g); i++) seg(W[i - 1], W[i], 1);
  if (c.i === 3) for (const R of [15, 34, 62, 104]) for (let j = 0; j < c.web.length; j++) { const at = n => { const W = c.web[n % c.web.length]; let i = 1; while (i < W.length - 1 && Math.hypot(W[i].x - c.x, W[i].y - c.y) < R) i++; const d0 = Math.hypot(W[i - 1].x - c.x, W[i - 1].y - c.y), d1 = Math.hypot(W[i].x - c.x, W[i].y - c.y), k = clamp((R - d0) / Math.max(1, d1 - d0), 0, 1); return { x: lerp(W[i - 1].x, W[i].x, k), y: lerp(W[i - 1].y, W[i].y, k) }; }; if (hash2(j, R, 345) < 0.72 && g > R / 160) seg(at(j), at(j + 1), 1); }          // (and across, from one to the next, as glass goes)
  for (let i = 1; i < c.pts.length; i++) { const p = c.pts[i]; if (p.s > -c.L + 2 * c.L * g) break; seg(c.pts[i - 1], p, (2.2 + 4.5 * hot + 2 * end) * Math.pow(1 - Math.abs(p.s) / c.L, 0.7) + 0.4); }
};
let DN_PANES = null;
function dnPaneList() { if (DN_PANES) return DN_PANES; const NX = 11, NY = 7, P = (i, j) => ({ x: -36 + 712 * i / NX + (i > 0 && i < NX ? (hash2(i, j, 351) - 0.5) * 46 : 0), y: -36 + 432 * j / NY + (j > 0 && j < NY ? (hash2(i, j, 352) - 0.5) * 44 : 0) }), L = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); for (const T of hash2(i, j, 353) < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) { const x = (T[0].x + T[1].x + T[2].x) / 3, y = (T[0].y + T[1].y + T[2].y) / 3; L.push({ x, y, T: T.map(p => ({ x: p.x - x, y: p.y - y })) }); } } return (DN_PANES = L); }
function dnPanes(q, a, t) {
  const H = DN(a), s0 = t - H.crack, P = { x: DN_POKE.x - 20, y: DN_POKE.y - 33 }; if (s0 < 0 || s0 > 1.5) return; const L = dnPaneList(); L.forEach((p, i) => {
    const h = j => hash2(i, j, 354), dx = p.x - P.x, dy = p.y - P.y, d = Math.hypot(dx, dy) || 1, s = Math.max(0, s0 - d / 1500 - 0.05 * h(1)), v = 60 + 150 * h(2), x = p.x + dx / d * v * s, y = p.y + dy / d * v * 0.5 * s - 40 * s + 430 * s * s, w = (2.5 + 6 * h(3)) * (h(4) < 0.5 ? -1 : 1), c = Math.cos(w * s), r = (h(5) - 0.5) * 3 * s, k = 1 - 0.25 * s; if (y > AH + 70) return; const cr = Math.cos(r), sr = Math.sin(r), Q = p.T.map(o => ({ x: x + (o.x * c * cr - o.y * sr) * k, y: y + (o.x * c * sr + o.y * cr) * k })), face = s <= 0 ? 0 : Math.max(0, 1 - Math.abs(Math.abs(c) - 0.55) * 5);
    q.beginPath(); Q.forEach((o, j) => (j ? q.lineTo(o.x, o.y) : q.moveTo(o.x, o.y))); q.closePath(); q.fillStyle = c < 0 ? '#1c2f74' : face > 0.5 ? '#3a5cb0' : face > 0.15 ? '#18235c' : '#0a0722'; q.fill(); q.lineWidth = 1; q.strokeStyle = s0 < 0.1 || face > 0.3 ? '#f4fcff' : '#6a9ce8'; q.beginPath(); q.moveTo(Q[0].x, Q[0].y); q.lineTo(Q[1].x, Q[1].y); q.lineTo(Q[2].x, Q[2].y); if (s0 < 0.1) q.closePath(); q.stroke(); if (h(6) < 0.5 && c > 0) sfxPx(q, x, y, 1, 1, '#ffd9b0');
  });
}

// ================================================================ who is in the air, and which way up
const dnActNow = () => { const F = View.F, a = F && (F.act || F.lastAct); return a && a.move && a.move.sis === 'light' && F.t >= a.t0 ? a : null; };
// they rock as they fall; and whoever the cut got through to goes right over
const dnRoll = (a, u, t) => { const q = DN(a), T = dnT(a, t), k = slK(T, q.thru + 0.1, 0.5) * (1 - slK(T, q.drink + 0.2, 0.3)) * (slWhole(a) ? 1 : 1 - slK(t, a.lastL, 0.3)); if (k <= 0) return 0; let r = (0.26 * Math.sin(T * 2.3 + u.x * 0.3) + (hash2(u.x, 3, 1) - 0.5) * 0.5) * k; for (const i of [5, 6]) { const b = a.blows[i]; if (b && b.tgt === u && T > b.L && b.grade && b.grade !== 'clean') r += (i === 5 ? -1 : 1) * TAU * easeOut(clamp((T - b.L) / 0.6, 0, 1)) % TAU; } return r; };
{ const d0 = sprDraw; sprDraw = function (g, st, x, y, o) { return d0(g, st, x, y, st && st.dnR ? Object.assign({}, o, { roll: ((o && o.roll) || 0) + st.dnR }) : o); }; }
// the light they are in: the lake's from both sides, the fall's from under the edge of the world, the morning's from behind it
{
  const at0 = Light.at; Light.at = function (x) {
    const L = at0.call(this, x), a = dnActNow(); if (!a) return L; const t = View.F.t, m = slMorning(a, t), k = m.op * m.k, q = DN(a), T = dnT(a, t), n = SIS_NIGHT.light(a, t); if (n <= 0) return L;
    if (k > 0) { if (dyWhite(a, t)) return Object.assign({}, L, { shade: 1, rimL: 0, rimR: 0, sh: 0 }); const s = clamp((x - 320) / 120, -1, 1), near = 1 - Math.abs(s); { const e = dyEcl(a, t); if (e > 0) return Object.assign({}, L, { shade: lerp(0.18, 0.56, e), rimL: lerp(0.3, 0.12 + 0.5 * Math.max(0, s), e), rimR: lerp(0.3, 0.12 + 0.5 * Math.max(0, -s), e), sh: 0 }); if (dyOn(a, t) && t >= DY(a).f) return Object.assign({}, L, { shade: 0.1, rimL: 0.3, rimR: 0.3, sh: L.sh * (1 - k) }); }
      return Object.assign({}, L, { shade: lerp(L.shade, dyOn(a, t) ? lerp(0.3 + 0.25 * near, 0.18, slK(t, DY(a).jump - 0.3, 0.4)) : 0.3 + 0.25 * near, k), rimL: lerp(L.rimL, 0.3 + 0.25 * Math.max(0, s), k), rimR: lerp(L.rimR, 0.3 + 0.25 * Math.max(0, -s), k), sh: L.sh * (1 - k) }); }
    if (T >= q.crack && T < q.drink + 0.5) { const f = T >= q.thru + 0.3; return Object.assign({}, L, { shade: lerp(L.shade, f ? 0.2 : 0.16, n), rimL: lerp(L.rimL, f ? 0.42 : 0.3, n), rimR: lerp(L.rimR, f ? 0.42 : 0.3, n), sh: L.sh * (1 - n) }); }
    return L;
  };
}
// ================================================================ everyone in the dark but for what her sword shows; the one from the water; and when it is morning, all of them warm
{
  const d0 = View.draw; View.draw = function (g, t) {
    const a = dnActNow(); for (const v of this.vis) if (v.st) v.st.dnR = a && v.u !== a.actor ? dnRoll(a, v.u, t) : 0;
    const r = d0.call(this, g, t); if (!a) return r; const k = SIS_NIGHT.light(a, t), m = slMorning(a, t), v = this.of(a.actor), H = DN(a), dk = dnDark(a, t) * k; if (k <= 0.01 || !v) return r; const X0 = -LPAD - 60, W = AW + 200, yl = SL_LINE(a), e = easeOut(m.op), top = lerp(yl, -100, e), bot = lerp(yl, AH + 80, e), T = dnT(a, t);
    const tw = dnTwin(a, T); if (tw && !tw.under && k > 0.5) { sprDraw(g, dnTwinSt(a, tw.p), Math.round(tw.x), Math.round(tw.y - tw.up), { flip: tw.flip, alpha: 0.9, shade: 0.12, rimL: 0.5, rimR: 0.2 }); }
    if (m.op < 1 && dk > 0.01) {
      const l = SIS_LIT.light(a, sisT(a, t)), E = slNow(v, a, this.dispTime(a, t)), C = { x: lerp(E.b.x, E.e.x, 0.4), y: lerp(E.b.y, E.e.y, 0.4) }, R = 30 + 74 * l.len + 3 * Math.sin(t * 7), Q = 4, U = this._sisDk = this._sisDk || Object.assign(document.createElement('canvas'), { width: Math.ceil(W / 4), height: Math.ceil((AH + 200) / 4) }), q = U.getContext('2d');
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.fillStyle = '#0a0722'; q.fillRect(0, 0, U.width, U.height); q.globalCompositeOperation = 'lighter'; const lamp = (x, y, rr, k1, c0, c1) => { if (k1 <= 0.02) return; const X = (x - X0) / Q, Y = (y + 100) / Q, G = q.createRadialGradient(X, Y, 0, X, Y, rr / Q); G.addColorStop(0, `rgba(${c0},${k1})`); G.addColorStop(0.4, `rgba(${c1},${k1 * 0.7})`); G.addColorStop(1, `rgba(${c1},0)`); q.fillStyle = G; q.fillRect(X - rr / Q, Y - rr / Q, rr / Q * 2, rr / Q * 2); };
      const early = T < H.crack, up = -Math.min(0, v.lift || 0); lamp(C.x, C.y, R, l.len > 0.03 ? 1 : 0, '255,240,214', '200,140,120'); a.blows.forEach((b, i) => { if ((i < 3) !== early || (i > 2 && i < 7) || t <= b.L - 0.02 || !dnOn(a, i)) return; lamp(b.tgt.x, b.tgt.y - 20, early ? 74 : 62, (early ? 0.3 : 0.42) + 0.55 * Math.pow(1 - clamp((t - b.L) / 0.4, 0, 1), 1.5), early ? '226,240,255' : '255,226,190', early ? '110,150,220' : '210,130,110'); });
      if (early) { q.setTransform(1 / Q, 0, 0, 1 / Q, -X0 / Q, 100 / Q); dnCrackLight(q, a, t); q.setTransform(1, 0, 0, 1, 0, 0); lamp(v.x, v.y - 28 - up, 58, 0.85 * slK(T, a.blows[2].L + 0.5, 0.25), '226,240,255', '120,150,220'); }
      g.save(); g.beginPath(); if (m.op <= 0) g.rect(X0, -100, W, AH + 200); else { g.rect(X0, -100, W, top + 100); g.rect(X0, bot, W, AH + 200 - bot); } g.clip(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = dk; g.imageSmoothingEnabled = true; g.drawImage(U, X0, -100, U.width * Q, U.height * Q); g.restore();
    }
    if (a._lineAt && m.op < 0.12) { Lens.chunky(q => slLine(q, a, t)); const up = v.y + v.lift; if (t < H.last + 0.1 || t > H.z + 0.1) { g.save(); g.beginPath(); g.rect(v.x - 13, yl - 4, 21, 9); g.clip(); sprDraw(g, v.st, v.x, up, { flip: v.flip, alpha: v.alpha, shade: 0.42, rimL: 0.2, rimR: 0.2 }); g.restore(); } }
    if (m.op > 0) { g.save(); g.beginPath(); g.rect(X0, top, W, bot - top); g.clip(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = (dyOn(a, t) && t >= DY(a).f ? 0.06 : 0.18) * m.k; g.fillStyle = '#ffc8a4'; g.fillRect(X0, -100, W, AH + 200); g.restore(); }
    return r;
  };
}
// (while they fall there is no floor: the marks under them go up with them, the way they do on Nobody's road)
{ const da = View.drawAimFloor; View.drawAimFloor = function (q, t) { const a = dnActNow(), F = this.F; if (!a || !F.act || dnLift(a, a.target, F.t) < 3) return da.call(this, q, t); const s = F.nobSky; F.nobSky = { off: true }; try { return da.call(this, q, t); } finally { F.nobSky = s; } }; }
// (all of it is painted while the fight is being set up, so nothing waits for it later. Not when she steps into somebody else's fight: that's the moment she comes running, and it was painted long before, js/sisterstep.js. If it wasn't, each is painted as it's first seen)
{ const rs = View.reset; View.reset = function (F) { const r = rs.call(this, F); if (F && F.units && !F.sisStep && F.units.some(u => u.kind === 'sister')) { slMorn(); slMorn(true); dnLake(); dnFall(); dnPaneList(); } return r; }; }

// ================================================================ the moments
SIS_ACT.light = ({ V, a, t, v, B, T0, S, K, dust, cue, shake, late }) => {
  const q = DN(a), b = q.b, D = slDawnAt(a), yl = SL_LINE(a), C = (id, T) => (slWhole(a) || T <= a.lastL) && cue(id, T), g = i => dnG(a, i); void V; void t;
  if (C('hu', T0 + 0.4)) S('sisHush', T0 + 0.4); if (C('dn', T0 + 0.7)) { S('sisHushed', T0 + 0.7); K('sisDrain', { t0: T0 + 0.7, life: 1.2 }); } if (C('lg', T0 + 0.9)) S('sisLight', T0 + 1.0);
  // the dark
  for (let i = 0; i < 3; i++) if (dnOn(a, i) && cue('c' + i, b[i] - 0.05)) { S(i ? 'sisLeap' : 'sisGo', b[i] - 0.14); S('sisCut', b[i] - 0.05, { i, big: i === 2 }); S('dnCrack', b[i], { i }); K('dnCrack', { i, hitBehind: g(i), t0: b[i] - 0.03, life: Math.max(0.3, q.crack - b[i] + 0.06) }); shake(b[i], 3.4 + i * 0.6, 0.18); }
  if (C('ld', b[2] + 0.58)) { S('sisLand', b[2] + 0.58); S('sisHm', b[2] + 0.72); } if (C('pk', q.crack - 0.11)) { S('dnTing', q.crack - 0.11); K('dnCrack', { i: 3, t0: q.crack - 0.11, life: 0.17 }); }
  if (C('sh', q.crack)) { S('dnShatter', q.crack); K('dnShards', { t0: q.crack, life: 1.5 }); shake(q.crack, 6, 0.3); S('dnPad', q.crack + 0.1); }
  // the lake
  if (C('sk', q.skate)) { S('dnSkate', q.skate, { d: 0.8 }); for (const part of [0, 1]) K('dnWake', { part, floor: !part, t0: q.skate, life: 1.7 }); }
  if (dnOn(a, 3) && cue('c3', b[3] - 0.05)) { S('sisCut', b[3] - 0.05, { i: 1, big: 1 }); S('dnCleave', b[3]); K('dnCleave', { hitBehind: g(3), x: g(3).x + 1, y: g(3).y + 3, t0: b[3] - 0.02, life: 1.25 }); shake(b[3], 6, 0.3); }
  if (C('up', q.up)) { S('sisLeap', q.up); K('dnRipple', { floor: true, x: v.x, y: v.y + 1, r: 34, t0: q.up, life: 0.8 }); } if (C('mn', q.up + 0.14)) { S('sisTwinkle', q.up + 0.14, { up: 1 }); K('dnMoon', { hitBehind: a.actor, x: g(4).x + 60, y: g(4).y - 95, t0: q.up + 0.14, end: b[4] + 0.3, life: b[4] + 0.75 - q.up }); } if (C('yt', q.up + 0.6)) S('sisHm', q.up + 0.6);
  if (dnOn(a, 4) && cue('c4', b[4] - 0.06)) { S('sisCut', b[4] - 0.05, { i: 2, big: 1 }); S('dnSplash', b[4] - 0.03); K('dnRise', { hitBehind: g(4), x: g(4).x, y: g(4).y, t0: b[4] - 0.05, life: 0.78 }); K('dnRipple', { floor: true, x: g(4).x - 12, y: g(4).y + 2, r: 62, t0: b[4], life: 1 }); shake(b[4], 5.4, 0.26); }
  if (C('sl', b[4] + 0.56)) { S('dnClink', b[4] + 0.55); K('sisGlint', { x: g(4).x + 10, y: g(4).y - 116, r: 13, t0: b[4] + 0.55, life: 0.26 }); } if (C('dr', b[4] + 0.84)) { S('dnDrops', b[4] + 0.84); K('dnDrops', { x: g(4).x - 13, y: g(4).y - 109, fl: g(4).y + 3, t0: b[4] + 0.82, life: 1.1 }); }
  // the fall
  if (C('th', q.thru)) { const M = dnMid(a); S('dnDeep', q.thru); S('dnWind', q.thru + 0.3, { d: q.drink - q.thru }); K('dnBreak', { floor: true, x: M.x + 52, y: M.y + 7, t0: q.thru - 0.02, life: 0.4 }); K('dnSurface', { t0: q.thru + 0.1, life: 0.44 }); shake(q.thru, 8, 0.4); }
  if (C('g5', b[5] - 0.13)) S('sisDive', b[5] - 0.13); if (dnOn(a, 5) && cue('c5', b[5] - 0.05)) { S('sisCut', b[5] - 0.05, { i: 2, big: 1 }); S('dnVeil', b[5] - 0.02); K('dnVeil', { hitBehind: g(5), t0: b[5] - 0.1, life: 0.95 }); shake(b[5], 5.4, 0.24); }
  if (dnOn(a, 6) && cue('c6', b[6] - 0.06)) { S('sisSpin', b[6] - 0.13); S('sisCut', b[6] - 0.05, { i: 3, big: 1 }); S('dnUnzip', b[6] - 0.02); K('dnUnzip', { hitBehind: g(6), x: g(6).x - 4, y: g(6).y - 25 - dnLift(a, g(6), b[6]), t0: b[6] - 0.05, life: 0.95 }); shake(b[6], 6.4, 0.3); }
  if (C('dk', q.drink - 0.05)) { S('dnDrink', q.drink - 0.05); K('dnDrink', { t0: q.drink - 0.05, life: 0.75 }); } if (C('dl', q.land)) S('sisLand', q.land);
  // the line
  if (C('ln', q.line)) { S('sisGlint', q.line, { long: 1 }); a._lineAt = q.line; } if (C('br', q.line + 0.2)) S('sisBreath', q.line + 0.2, { d: Math.max(0.5, q.last - q.line - 0.4) });
  if (C('go', q.last - 0.3)) { S('sisGo', q.last - 0.3); dust(v.x + 8, v.y, q.last - 0.3, 1, 9, 12); }
  B.forEach((c, i) => { if (i > 6 && i <= q.zi && dnOn(a, i) && cue('c' + i, c.L - 0.03)) { const e = i === q.zi; S('sisCut', c.L - 0.04, { i: i - 7, big: e }); S('sisRay', c.L, { i: i - 7 }); K('sisNick', { hitBehind: c.tgt, x: c.tgt.x, y: yl, seed: i, t0: c.L - 0.02, end: D, life: D - c.L + 0.3 }); K('sisMotes', { x: c.tgt.x, y: c.tgt.y, r: 20, n: 16, up: 90, h: 34, t0: c.L, life: 1.2 }); shake(c.L, e ? 5.4 : 3.6, 0.2); } });
  // the morning
  if (!slWhole(a)) return; const z = q.z; if (cue('ks', z + 0.12)) S('sisSkid', z + 0.12); for (let i = 0; i < 5; i++) if (cue('sd' + i, z + 0.12 + i * 0.05)) dust(v.x + 6, v.y, z + 0.12 + i * 0.05, 1, 3, 8 - i);
  if (cue('op', D)) { S('sisSun', D, { huge: 1 }); S('sisDawn', D + 0.05); K('sisOpen', { y: yl, t0: D, life: 0.6 }); K('sisDay', { t0: D + 0.2, life: 3.6 }); shake(D, 8, 0.44); } dyAct({ V, a, v, S, K, dust, cue, shake, late });
  if (a.done) { if (cue('st', late + 1.7)) S('sisHm', late + 1.7); if (cue('lp', late + 3.02)) { S('sisLeap', late + 3.02); dust(v.x, v.y, late + 3.02, -1, 8, 11); } if (cue('lh', late + 3.96)) { S('sisLand', late + 3.96); S('sisTink', late + 3.98); dust(a.actor.x, a.actor.y, late + 3.96, 0, 8, 9); } }
};

// ================================================================ what each of them looks like
FX_KINDS.dnShards = (q, e, u, dt, t) => dnPanes(q, e.a, t);
FX_KINDS.dnRipple = (q, e, u) => { for (let i = 0; i < 3; i++) { const s = clamp(u * 1.5 - i * 0.2, 0, 1); if (s > 0 && s < 1) dnRing(q, e.x, e.y, 4 + e.r * easeOut(s), 1 - s, i ? SLW[3] : SLW[4]); } };
// where she skated: the lake stands up behind her in a wall, highest a moment after she has gone by, and is thrown outwards
FX_KINDS.dnWake = (q, e, u, dt, t) => {
  const a = e.a, H = DN(a), T = e.t0 + dt, D = H.b[3] - H.skate, hy = dnG(a, 3).y, N = 230; let P = null; for (let i = 0; i <= N; i++) {
    const s = i / N * D, Ts = H.skate + s, age = T - Ts; if (age < 0) break; const c = dnSkate(a, Math.pow(s / D, 1.35)); if (P && Math.abs(c.x - P.x) < 1 && Math.abs(c.y - P.y) < 1) continue; const front = c.y > hy + 2; P = c; if (front !== (e.part === 1)) continue; const up = Math.sin(Math.PI * clamp(age / 0.62, 0, 1)), h = (7 + 25 * Math.pow(s / D, 0.8)) * Math.pow(up, 0.8) * (0.82 + 0.18 * Math.sin(i * 0.5 - t * 13)) * (hash2(i >> 1, 1, 361) * 0.35 + 0.75), out = 9 * age, x = c.x, y = c.y + 2 + out * 0.4;
    if (h < 1) { if (age < 1.1) { q.globalAlpha = 1 - age / 1.1; sfxPx(q, x, y, 2, 1, SLW[3]); q.globalAlpha = 1; } continue; }
    const at = k => x + out * k * 0.5, band = (k0, k1, col) => sfxPx(q, at((k0 + k1) / 2), y - h * k1, 3, Math.max(1, Math.round(h * (k1 - k0))), col); band(0, 0.34, SLW[1]); band(0.34, 0.72, SLW[2]); band(0.72, 1, SLW[3]); sfxPx(q, at(1), y - h - 1, 2, 1, SLT[3]); if (hash2(i, 2, 361) < 0.2) sfxPx(q, at(1) + 2, y - h - 3 - 6 * hash2(i, 3, 361), 1, 2, SLW[4]);
  }
};
// the lake cut open, away from us, all the way to the edge of the sky: a wall of it on either side, and what is under it showing through
FX_KINDS.dnCleave = (q, e, u, dt, t) => {
  const Y1 = DN_HZ + 1, Y0 = e.y + 4, X1 = lerp(e.x, 320, 0.24), g = clamp(dt / 0.2, 0, 1), f = clamp((dt - 0.46) / 0.72, 0, 1), n = Y0 - Y1; for (let j = 0; j <= n; j++) {
    const y = Y1 + j, s = j / n, far = 1 - s; if (far > g) continue; const own = easeOut(clamp((dt - 0.2 * far) / 0.18, 0, 1)), fall = clamp(f * 1.5 - far * 0.5, 0, 1), x = lerp(X1, e.x, s), sc = 0.06 + 0.94 * s, w = (1 + 21 * sc) * own * (1 - fall * fall), h = 34 * sc * own * (1 - fall) * (1 - fall * 0.4), W = Math.max(1, Math.round(2.4 * sc));
    if (w < 1.2) { if (fall < 1) sfxPx(q, x, y, 1, 1, SLT[3]); else if (hash2(j, 1, 373) < 1.4 - f) sfxPx(q, x - 3 * sc, y, Math.round(6 * sc) + 1, 1, SLW[2]); continue; }
    sfxPx(q, x - w, y, Math.round(w * 2), 1, '#060a26'); { const l = Math.max(1, Math.round(5 * sc * (1 - fall))); sfxPx(q, x - l, y, l * 2, 1, SLT[1]); sfxPx(q, x - l * 0.6, y, Math.max(1, Math.round(l * 1.2)), 1, SLT[3]); if (l > 2) sfxPx(q, x - l * 0.2, y, Math.max(1, Math.round(l * 0.4)), 1, SLT[4]); }          // (what is under it: dark, and one line of her light a long way down)
    for (const m of [-1, 1]) { const hh = h * (0.72 + 0.28 * Math.sin(j * 0.37 + m * 2 + t * 7)) * (0.85 + 0.25 * hash2(j >> 1, m + 2, 371)); if (hh < 1) { sfxPx(q, x + m * w, y, W, 1, SLW[2]); continue; } const bx = k => x + m * (w + 15 * sc * k * k); for (const [k0, k1, c] of [[0, 0.4, SLW[0]], [0.4, 0.72, SLW[1]], [0.72, 0.93, SLW[2]], [0.93, 1, SLW[3]]]) sfxPx(q, bx((k0 + k1) / 2) - W / 2, y - hh * k1, W + 1, Math.max(1, Math.ceil(hh * (k1 - k0))), c); if (hash2(j, m, 372) < 0.12) sfxPx(q, bx(1.3), y - hh * 1.12 - 16 * dt, 1, 2, SLW[4]); }
  }
};
// the one in the water, coming out of it: a blade of the lake as tall as two of them, gold along its edge
FX_KINDS.dnRise = (q, e, u, dt, t) => {
  const g = easeOut(clamp(dt / 0.13, 0, 1)), f = smooth(clamp((dt - 0.26) / (e.life - 0.3), 0, 1)), N = 190, C = { x: e.x + 24, y: e.y - 54 }; for (let i = 0; i <= N; i++) { const k = i / N; if (k > g || k < f * 1.02 - 0.02) continue; const A = lerp(2.18, 4.75, k), ca = Math.cos(A), sa = Math.sin(A), R = 62 + 9 * f, w = 17 * Math.pow(Math.sin(Math.PI * clamp(k * 0.94 + 0.03, 0, 1)), 0.85) * (1 - 0.65 * f); for (let j = 0; j < w; j++) { const v = j / w; if (v > 0.66 && hash2(i >> 1, j, 381) < (v - 0.66) * 2.2 + f * 0.4) continue; sfxPx(q, C.x + ca * (R - j), C.y + sa * (R - j), 2, 2, j < 1 ? SLT[3] : v < 0.13 ? SLW[4] : v < 0.36 ? SLW[3] : v < 0.7 ? SLW[2] : SLW[1]); } }
  for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 382), A = i / 26 * TAU, s = dt / (0.4 + 0.25 * h(1)); if (s > 1) continue; const R = 10 + 34 * s, x = e.x - 14 + Math.cos(A) * R, y = e.y + 3 + Math.sin(A) * R * 0.3 - (46 + 40 * h(2)) * 4 * s * (1 - s) * 0.5; sfxPx(q, x, y, 2, h(3) < 0.5 ? 4 : 2, s < 0.4 ? SLW[4] : SLW[2]); } void t;
};
// she only sat down for a moment, and she likes to sit on something: the line her sword drew as she went up
FX_KINDS.dnMoon = (q, e, u, dt, t) => { const T = e.t0 + dt, g = easeOut(clamp(dt / 0.16, 0, 1)), f = clamp((T - e.end) / 0.4, 0, 1), C = { x: e.x, y: e.y - 19 + 1.2 * Math.sin(t * 3) }; if (f < 0.2) sfxGlow(q, C.x, C.y + 20, 40, SFX_G, 0.22 * g); for (let i = 0; i <= 90; i++) { const k = i / 90; if (k > g || hash2(i >> 1, 1, 391) < f * 1.2 - 0.1) continue; const A = lerp(Math.PI * 1.04, Math.PI * -0.04, k), w = 7 * Math.pow(Math.sin(Math.PI * clamp(k, 0.01, 0.99)), 0.9), R = 25; for (let j = 0; j < Math.max(1, w); j++) sfxPx(q, C.x + Math.cos(A) * (R - j), C.y + Math.sin(A) * (R - j * 0.9) - 12 * f * hash2(i, 3, 391), 1, 1, j < 1 ? SLT[2] : j > w - 2 ? SLT[4] : SLT[3]); } };
FX_KINDS.dnDrops = (q, e, u, dt) => { for (let i = 0; i < 70; i++) { const h = j => hash2(i, j, 401), hh = h(1) * 46, vx = (h(2) - 0.5) * 150, vy = -20 - 110 * h(3), y0 = e.y - 24 + hh, x = e.x + (h(4) - 0.5) * 16 + vx * dt * (1 - 0.3 * dt), y = y0 + vy * dt + 330 * dt * dt; if (y > e.fl + 14 * (h(5) - 0.3)) { const s = y - e.fl; if (i % 3 === 0 && s < 60) dnRing(q, x, e.fl + 14 * (h(5) - 0.3), 2 + s * 0.14, 1 - s / 60, SLW[3]); continue; } sfxPx(q, x, y, h(6) < 0.35 ? 2 : 1, h(6) < 0.35 ? 3 : 2, h(7) < 0.2 ? SLT[3] : h(7) < 0.6 ? SLW[3] : h(7) < 0.8 ? SLW[4] : SLW[2]); } };
// and the mirror goes
FX_KINDS.dnBreak = (q, e, u, dt, t) => {
  if (dnWater(e.a, t) < e.y) return;
  const g = easeOut(clamp(dt / 0.14, 0, 1)), W = []; for (let i = 0; i < 17; i++) { const h = j => hash2(i, j, 411), L = 110 + 200 * h(1), A0 = i / 17 * TAU + h(2) * 0.2, P = [{ x: e.x, y: e.y }]; let r = 0, n = 0; while (r < L) { const l = 12 + 24 * h(n + 5), A = A0 + (n % 2 ? 1 : -1) * (0.12 + 0.3 * h(n + 20)); r += l; n++; const p = P[P.length - 1]; P.push({ x: p.x + Math.cos(A) * l, y: p.y + Math.sin(A) * l * 0.34 }); } W.push(P); }
  for (const [d, a, b] of [[1, SLT[2], SLT[1]], [0, '#ffffff', SLT[4]]]) { for (const P of W) for (let i = 1; i < P.length * g; i++) sfxLine(q, { x: P[i - 1].x, y: P[i - 1].y + d }, { x: P[i].x, y: P[i].y + d }, i < 3 ? 2 : 1, i < 4 ? a : b); for (const n of [1, 2, 4, 6]) if (n < 8 * g) for (let j = 0; j < W.length; j++) { const A = W[j][n], B = W[(j + 1) % W.length][n]; if (A && B && hash2(j, n, 412) < 0.7) sfxLine(q, { x: A.x, y: A.y + d }, { x: B.x, y: B.y + d }, 1, n < 3 ? a : b); } }
  dnRing(q, e.x, e.y, 20 + 330 * dt, 1 - u, SLW[4], 0.34); dnRing(q, e.x, e.y, 12 + 250 * dt, 1 - u, SLW[3], 0.34);
};
// the top of the water, going up past everybody
FX_KINDS.dnSurface = (q, e, u, dt, t) => { const y = dnWater(e.a, t); if (y > AH + 30) return; for (let x = -20; x < AW + 20; x += 2) { const h = 10 + 6 * Math.sin(x * 0.05 + t * 9) + 5 * Math.sin(x * 0.13 - t * 14) + 5 * hash2(x >> 2, Math.floor(t * 20), 5); sfxPx(q, x, y - h, 2, 2, SLW[4]); sfxPx(q, x, y - h + 2, 2, Math.round(h * 0.5), SLW[3]); sfxPx(q, x, y - h * 0.5 + 2, 2, Math.round(h * 0.7), SLW[2]); if (hash2(x, 1, 421) < 0.22) sfxPx(q, x, y + 6 + 50 * hash2(x, 2, 421), 1, 2 + 9 * hash2(x, 3, 421), SLW[3]); if (hash2(x, 4, 421) < 0.16) sfxPx(q, x, y - h - 8 - 34 * hash2(x, 5, 421), 2, 3, SLW[4]); } };
// the first on the way down: the cut stays where it was made, and the wind they are falling through pulls all of it upwards
FX_KINDS.dnVeil = (q, e, u, dt, t) => {
  const a = e.a, L = DN(a).b[5], M = 120, f = smooth(clamp((dt - 0.38) / (e.life - 0.42), 0, 1)); for (let i = 0; i <= M; i++) {
    const s = i / M, Ts = L - 0.1 + 0.32 * s; if (e.t0 + dt < Ts) break; const P = sisPathRaw(a, Ts), age = e.t0 + dt - Ts, h0 = hash2(i >> 2, 1, 431), H = (9 + 62 * easeOut(clamp(age / 0.4, 0, 1))) * Math.pow(Math.sin(Math.PI * clamp(s * 0.94 + 0.03, 0, 1)), 0.7) * (0.45 + 0.55 * Math.abs(Math.sin(i * 0.16 + h0 * 1.6))), y0 = P.y - P.up - 22 - f * f * 74, eat = f * 0.9, n2 = sisPathRaw(a, Ts + 0.32 / M), wd = Math.max(2, Math.ceil(Math.abs(n2.x - P.x)) + 1), X = k => Math.min(P.x, n2.x) + Math.sin(k * 3 + i * 0.09 - t * 12) * 5 * k * (0.4 + age);
    for (let k = eat; k < 1; k += 0.09) { const c = k + f * 0.35; if (k > 0.72 && hash2(i, Math.floor(k * 11), 432) < 0.45) continue; sfxPx(q, X(k), y0 - H * (k + 0.09), wd, Math.max(1, Math.ceil(H * 0.09) + 1), c < 0.12 ? SLT[4] : c < 0.36 ? SLT[3] : c < 0.62 ? SLT[2] : c < 0.86 ? SLT[1] : '#8a3a9a'); } if (f < 0.4) sfxPx(q, Math.min(P.x, n2.x), y0, wd, Math.max(2, Math.ceil(Math.abs(n2.y - n2.up - P.y + P.up))), SLT[4]);
  }
};
// the second: straight up, and the sky comes undone along it
FX_KINDS.dnUnzip = (q, e, u, dt, t) => {
  const f = smooth(clamp((dt - 0.36) / (e.life - 0.4), 0, 1)); for (let y = AH + 30; y > -40; y--) {
    const s = dt - 0.13 * (AH + 30 - y) / (AH + 70); if (s < 0) break; const o = 1 - Math.min(1, Math.abs(y - e.y) / 260), op = easeOut(clamp(s / 0.2, 0, 1)) * (1 - f), x = e.x + (e.y - y) * 0.2 + (hash2(y >> 3, 7, 441) - 0.5) * 2.4, W = (1.4 + 11 * Math.pow(o, 0.8)) * op, r = (k, c) => { const l = Math.round(W * 2 * k); if (l > 0) sfxPx(q, x - l / 2, y, l, 1, c); };
    if (W < 0.6) continue;
    // the two torn edges, folding back: each tooth its own length
    for (const m of [-1, 1]) { const z = y * 0.085 + (m > 0 ? 0.5 : 0), n = Math.floor(z), T = Math.round((3 + (z - n < 0.7 ? (z - n) / 0.7 : (1 - z + n) / 0.3) * (6 + 12 * hash2(n, m + 2, 441)) * (0.35 + 0.65 * o)) * op); if (T < 1) continue; const x0 = x + m * W, put = (a, l, c) => { if (l > 0) sfxPx(q, m > 0 ? x0 + a : x0 - a - l, y, l, 1, c); }; put(0, T + 1, '#24124e'); put(1, T - 1, '#5a2f82'); put(1, Math.round(T * 0.45), '#a4508c'); put(0, Math.min(2, T), '#ffb888'); }
    r(1, SLT[1]); r(0.84, SLT[2]); r(0.56, SLT[3]); r(0.18, SLT[4]);
  }
  for (let i = 0; i < 40; i++) { const h = j => hash2(i, j, 442), s = (dt - 0.1 - 0.15 * h(1)) / (0.4 + 0.4 * h(2)); if (s < 0 || s > 1) continue; const y = e.y + (h(3) - 0.5) * 280, m = i % 2 ? 1 : -1; sfxPx(q, e.x + (e.y - y) * 0.2 + m * (10 + 60 * h(4) * easeOut(s)), y - 50 * s, h(5) < 0.4 ? 3 : 2, h(5) < 0.4 ? 2 : 1, s < 0.4 ? SLT[4] : s < 0.7 ? SLT[3] : SLT[1]); }
};
// every bit of light there is, going the same way
FX_KINDS.dnDrink = (q, e, u, dt) => { const E = slNow(e.v, e.a, View.dispTime(e.a, e.t0 + dt)), P = { x: lerp(E.b.x, E.e.x, 0.7), y: lerp(E.b.y, E.e.y, 0.7) }; for (let i = 0; i < 110; i++) { const h = j => hash2(i, j, 451), s = (dt - 0.34 * h(1)) / 0.36; if (s < 0 || s > 1) continue; const A = h(2) * TAU, R = 70 + 270 * h(3), at = k => { const r = R * (1 - k * k), b = A + 1.1 * k * k; return { x: P.x + Math.cos(b) * r, y: P.y + Math.sin(b) * r * 0.8 }; }; sfxLine(q, at(Math.max(0, s - 0.09)), at(s), h(4) < 0.25 ? 2 : 1, h(5) < 0.3 ? '#ff9ab0' : h(5) < 0.7 ? SLT[3] : SLT[4]); } };
// what was in her sun, on its way down into the sword
FX_KINDS.sisDrain = (q, e, u, dt) => { const v = e.v, E = slNow(v, e.a, View.dispTime(e.a, e.t0 + dt)), C = { x: v.x, y: v.y - 33 }; for (let i = 0; i < 46; i++) { const h = j => hash2(i, j, 63), s = (dt - h(1) * 0.7) / 0.42; if (s < 0 || s > 1) continue; const A = Math.PI * (1.05 + 0.9 * h(2)), k = s * s, r = 11 + 5 * Math.sin(s * Math.PI), to = lerp(0.1, 1, h(3)), x = lerp(C.x + Math.cos(A) * r, lerp(E.b.x, E.e.x, to), k), y = lerp(C.y + Math.sin(A) * r, lerp(E.b.y, E.e.y, to), k); sfxPx(q, x, y, h(4) < 0.35 ? 2 : 1, h(4) < 0.35 ? 2 : 1, s < 0.6 ? SLT[3] : SLT[4]); } };
// the only line in the world: from her hands out to both edges
function slLine(q, a, t) {
  const e = { y: SL_LINE(a) }, dt = t - a._lineAt, T = t, B = a.blows, L = DN(a).last, z = DN(a).z, D = slDawnAt(a), g = easeOut(clamp(dt / 0.42, 0, 1)), ux = a.actor.x, x0 = lerp(ux, -20, g), x1 = lerp(ux, AW + 20, g), hum = T < L ? 0 : clamp((T - z) / (D - z), 0, 1); if (T >= D + 0.06 || dt < 0) return; const wh = hum > 0 ? 1 + Math.round(2 * hum * hum) : 1;
  for (let x = Math.round(x0); x < x1; x++) { const n = Math.sin(x * 0.13 + t * 19) + Math.sin(x * 0.31 - t * 27), y = e.y + (hum > 0.3 ? Math.round(n * 0.7 * hum) : 0), edge = Math.min(1, Math.min(x - x0, x1 - x) / 40), c = edge < 0.4 ? SLT[2] : SLT[4]; sfxPx(q, x, y - wh, 1, 1, edge < 0.4 ? SLT[1] : SLT[2]); sfxPx(q, x, y, 1, wh, c); sfxPx(q, x, y + wh, 1, 1, edge < 0.4 ? SLT[1] : SLT[2]); if (hum > 0.15 && x % 5 === 0) { const h = hash2(x, Math.floor(t * 14), 6); if (h < 0.3 * hum) sfxPx(q, x, y - wh - 2 - h * 40, 1, 2, SLT[3]); } }
  q.save(); q.globalCompositeOperation = 'lighter'; const G = q.createLinearGradient(0, e.y - 16, 0, e.y + 16); G.addColorStop(0, 'rgba(240,120,70,0)'); G.addColorStop(0.5, `rgba(255,170,90,${0.3 + 0.3 * hum})`); G.addColorStop(1, 'rgba(240,120,70,0)'); q.fillStyle = G; q.fillRect(x0, e.y - 16, x1 - x0, 32); q.restore();
}
// each of them she has been through: the line stands open there by a finger, and waits
FX_KINDS.sisNick = (q, e, u, dt, t) => { const T = e.t0 + dt, g = easeOut(clamp(dt / 0.07, 0, 1)), f = clamp((T - e.end) / 0.12, 0, 1), hot = clamp(1 - dt / 0.3, 0, 1), R = 58 * g * (1 + f), C = { x: e.x, y: e.y }; if (f >= 1) return; for (const A of [0, Math.PI]) slRay(q, C, A, 1, R, (4 + 5 * hot) * (1 - f), 0, 0, 0, 0); for (const A of [-Math.PI / 2, Math.PI / 2]) slRay(q, C, A, 1, (22 + 26 * hot) * g * (1 - f), 2.4 + 2.6 * hot, 0, 0, 0, 0); void t; };
// and it opens. Two edges, one going up and one going down
FX_KINDS.sisOpen = (q, e, u, dt, t) => { const k = easeOut(clamp(dt / 0.5, 0, 1)); for (const m of [-1, 1]) { const Y = m < 0 ? lerp(e.y, -76, k) : lerp(e.y, AH + 60, k), al = 1 - clamp((dt - 0.3) / 0.2, 0, 1); if (al <= 0) continue; for (let x = -20; x < AW + 20; x += 2) { const h = (9 + 7 * Math.sin(x * 0.07 + t * 21) + 5 * Math.sin(x * 0.19 - t * 33)) * al; if (h < 1) continue; sfxPx(q, x, m < 0 ? Y : Y - h, 2, Math.round(h), SLT[2]); sfxPx(q, x, m < 0 ? Y : Y - h * 0.6, 2, Math.max(1, Math.round(h * 0.6)), SLT[3]); sfxPx(q, x, m < 0 ? Y : Y - 2, 2, 2, SLT[4]); } } };

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the night is glass: a crack in it, one finger on it, and then all of it
  dnCrack(S, t, o = {}) { const f = [2900, 3400, 2500][o.i || 0]; for (let i = 0; i < 6; i++) S.burst(t + i * 0.017 + 0.01 * (i % 2), { dur: 0.01, f: f + 420 * (i % 3), q: 3, gain: 0.3 * (1 - i / 8) }); S.tone(t, 1.1, { type: 'sine', f0: f * 0.62, f1: f * 0.62, gain: 0.03, attack: 0.001 }); S.thump(t, { f0: 130, f1: 40, dur: 0.3, gain: 0.55 }); },
  dnTing(S, t) { for (const [f, g] of [[2093, 0.07], [4186, 0.03], [5588, 0.02]]) S.tone(t, 0.7, { type: 'sine', f0: f, f1: f, gain: g, attack: 0.001 }); for (let i = 0; i < 5; i++) S.burst(t + 0.02 + i * 0.018, { dur: 0.008, f: 3600 + 300 * i, q: 3, gain: 0.16 }); },
  dnShatter(S, t) { S.thump(t, { f0: 150, f1: 34, dur: 0.6, gain: 0.8 }); S.noise(t, 0.5, { filter: 'highpass', f0: 3200, f1: 5200, gain: 0.3, attack: 0.002 }); for (let i = 0; i < 26; i++) { const w = 0.02 + i * 0.036 + 0.02 * (i % 3), f = 2300 + 370 * ((i * 7) % 9); S.tone(t + w, 0.22, { type: 'sine', f0: f, f1: f * 0.98, gain: 0.026 * (1 - i / 32), attack: 0.001 }); if (i % 2) S.burst(t + w, { dur: 0.01, f: f, q: 3, gain: 0.14 * (1 - i / 30) }); } },
  dnPad(S, t) { [220, 330, 440, 554, 659].forEach((f, i) => S.tone(t + i * 0.09, 3.6, { type: 'sine', f0: f, f1: f, gain: 0.024, attack: 0.5 })); },
  dnSkate(S, t, o = {}) { const d = o.d || 0.8; S.noise(t, d + 0.3, { filter: 'bandpass', f0: 1200, f1: 3800, q: 0.8, gain: 0.26, attack: d * 0.6 }); S.noise(t, d + 0.2, { filter: 'lowpass', f0: 300, f1: 900, gain: 0.2, attack: d * 0.7 }); },
  dnCleave(S, t) { S.thump(t, { f0: 120, f1: 30, dur: 0.6, gain: 0.95 }); S.noise(t, 1.1, { filter: 'bandpass', f0: 2600, f1: 420, q: 0.6, gain: 0.4, attack: 0.02 }); S.noise(t + 0.4, 0.8, { filter: 'highpass', f0: 2400, f1: 3600, gain: 0.08, attack: 0.1 }); },
  dnSplash(S, t) { S.thump(t, { f0: 170, f1: 48, dur: 0.34, gain: 0.8 }); S.noise(t, 0.7, { filter: 'bandpass', f0: 900, f1: 3400, q: 0.7, gain: 0.36, attack: 0.012 }); for (let i = 0; i < 7; i++) S.tone(t + 0.22 + i * 0.06, 0.09, { type: 'sine', f0: 900 + 210 * ((i * 5) % 4), f1: 1500 + 210 * ((i * 5) % 4), gain: 0.03 }); },
  dnClink(S, t) { S.burst(t, { dur: 0.012, f: 4200, q: 2, gain: 0.34 }); for (const [f, g, d] of [[1760, 0.05, 0.9], [2637, 0.04, 1.2], [3951, 0.022, 0.8]]) S.tone(t, d, { type: 'sine', f0: f, f1: f, gain: g, attack: 0.001 }); [1175, 1480].forEach((f, i) => S.tone(t + 0.14 + i * 0.08, 0.3, { type: 'triangle', f0: f, f1: f, gain: 0.026, attack: 0.003 })); },
  dnDrops(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 1600, f1: 700, q: 0.8, gain: 0.2, attack: 0.004 }); for (let i = 0; i < 12; i++) { const f = 700 + 190 * ((i * 5) % 7); S.tone(t + 0.12 + i * 0.05, 0.07, { type: 'sine', f0: f, f1: f * 1.6, gain: 0.026 * (1 - i / 15) }); } },
  dnDeep(S, t) { S.thump(t, { f0: 110, f1: 24, dur: 0.9, gain: 1 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 2600, f1: 160, gain: 0.5, attack: 0.004 }); for (let i = 0; i < 9; i++) S.tone(t + 0.14 + i * 0.05, 0.1, { type: 'sine', f0: 260 + 60 * (i % 4), f1: 520 + 90 * (i % 4), gain: 0.035 }); },
  dnWind(S, t, o = {}) { const d = o.d || 2; S.noise(t, d, { filter: 'bandpass', f0: 500, f1: 1100, q: 0.6, gain: 0.26, attack: 0.3 }); S.noise(t, d, { filter: 'bandpass', f0: 1800, f1: 2600, q: 1.6, gain: 0.07, attack: 0.6 }); },
  dnVeil(S, t) { S.noise(t, 0.8, { filter: 'bandpass', f0: 420, f1: 2400, q: 0.7, gain: 0.36, attack: 0.05 }); S.thump(t, { f0: 150, f1: 42, dur: 0.4, gain: 0.75 }); [587, 880].forEach((f, i) => S.tone(t + i * 0.04, 1.1, { type: 'triangle', f0: f, f1: f, gain: 0.03, attack: 0.01 })); },
  dnUnzip(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 600, f1: 6200, q: 1.1, gain: 0.36, attack: 0.05 }); S.thump(t, { f0: 160, f1: 36, dur: 0.5, gain: 0.85 }); [587, 740, 880, 1175, 1480].forEach((f, i) => S.tone(t + 0.05 + i * 0.035, 1.2, { type: 'sine', f0: f, f1: f, gain: 0.034, attack: 0.004 })); },
  dnDrink(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 400, f1: 4200, q: 1, gain: 0.26, attack: 0.54 }); S.tone(t, 0.6, { type: 'sine', f0: 294, f1: 1175, gain: 0.04, attack: 0.5 }); S.thump(t + 0.6, { f0: 90, f1: 36, dur: 0.25, gain: 0.4 }); },
});
