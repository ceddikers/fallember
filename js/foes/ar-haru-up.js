'use strict';
// LORD HARU, "One of You, Please" (docs/plan/87, 3.3): the big one, how he comes and how he goes. Loads after ar-haru-fx.js.
//
// ONE OF YOU, PLEASE. Ten cuts, and he does them all to one of you: whoever has blocked best (ar-haru-moves.js, chyBest).
//   0 to 5 s        he gets his own sword out of the tree, bows, and holds out a hand. The petals carry them over to him, and a ring goes up round the two of them, as high as a house
//   5.6 to 7.3      four              8.2 to 9.45   they've changed sides: three
//   10.75, 11.85    only the draws    14.05         right round the tree first, and then one
// Every cut shows in the wall of petals (chySlits). Every clean block takes a tenth of the flowers off the tree (ar-haru-fx.js: chyKnock). After the last one the ring hangs there in two halves till his
// sword's away, or till the other two come in through it, and then all of it falls: the ring, and whatever the tree had left (a.chyEnd).
//
//   CHY_HOME        whoever the petals have carried over, and where they really stand. Their x and y are moved while it lasts, so everything that's aimed at them is right by itself, and put back after
//   chyTurn(s)      how far round the ring has gone: faster with every exchange
// the last cut, all the way across: it runs out to a point while it grows and closes from both edges, rose outside and white in the middle
FX_KINDS.chyLong = function (q, e, u) {
  const o = easeOut(clamp(u / 0.16, 0, 1)), c = clamp((u - 0.25) / 0.75, 0, 1), L = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0), n = Math.ceil(L * o / 2), C = [['#d0487c', 1], ['#ff9cc0', 0.72], ['#fff6f4', 0.4]]; q.globalAlpha = 1;
  for (let i = 0; i < n; i++) { const p = 2 * i, z = Math.sin(Math.PI * clamp(p / L, 0.01, 0.99)) * Math.min(1, (L * o - p) / 90) * (0.88 + 0.12 * Math.sin(i * 0.9)), w = e.w * z * (1 - c); if (w < 0.35) continue; const x = Math.round(e.x0 + d * p); for (const [col, k] of C) { const h = w * k; if (h < 0.35) continue; q.fillStyle = col; q.fillRect(x, Math.round(e.y - h), 2, Math.max(1, Math.round(2 * h))); } }
};
const CHY_RING = { x: CHY_AT.x, y: CHY_AT.y, rx: 109, ry: 34, H: 142, n: 186, cut: 262 }, CHY_SPIN = [[2.6, 1.0], [5.2, 1.6], [7.6, 2.3], [9.8, 3.0], [12.2, 3.7], [14.05, 4.5]], CHY_CLICK = 0.68;
const chyTurn = s => { let p = 0; for (let i = 1; i < CHY_SPIN.length; i++) { const [a, u] = CHY_SPIN[i - 1], [b, v] = CHY_SPIN[i], z = clamp(s - a, 0, b - a); p += z * (u + (v - u) * z / (b - a) / 2); } return p; };
const chyRate = s => { for (let i = 1; i < CHY_SPIN.length; i++) if (s < CHY_SPIN[i][0]) { const [a, u] = CHY_SPIN[i - 1], [b, v] = CHY_SPIN[i]; return lerp(u, v, clamp((s - a) / (b - a), 0, 1)); } return CHY_SPIN[CHY_SPIN.length - 1][1]; };
// (after his last cut it runs down and all but stops)
const chyTurnOf = (a, s) => { const S = a.done ? a.lastL - a.t0 : 1e9; if (s <= S) return chyTurn(s); const z = s - S; return chyTurn(S) + chyRate(S) * (1 - Math.exp(-z * 6)) / 6 + 0.25 * z; };
const chyOneOf = v => { const a = View.F && View.F.act; return a && a.id === 'chyOne' && a.actor === v.u && a.hr && a.hr.one ? a : null; };

// ---------------------------------------------------------------- carried over
let CHY_HOME = null;
// how far over they are, 0 at home .. 1 with him. w: seconds since the last cut
const chyCarry = (a, s, w) => { const [b0, b1] = CHY_TEN.step, early = a.done && a.bi < a.blows.length; let k = smooth((s - b0) / (b1 - b0)); if (w >= 0) k *= 1 - (early ? smooth((w - 0.42) / 0.95) : smooth((w - 1.5) / 1.35)); return k; };
{
  const up0 = View.update; View.update = function (t) {
    const F = this.F, a = F && F.act && F.act.id === 'chyOne' && F.act.hr && F.act.hr.one ? F.act : null; let H = CHY_HOME;
    if (H && (H.F !== F || !a || a.hr.g !== H.u)) { H.u.x = H.x; H.u.y = H.y; H = CHY_HOME = null; }
    if (a) { const v = this.of(a.actor), g = a.hr.g; if (!H) H = CHY_HOME = { F, u: g, x: g.x, y: g.y }; if (v) { const C = jgClock(v, a, t), k = chyCarry(a, C.s, C.w); g.x = Math.round(lerp(H.x, CHY_AT.x, k)); g.y = Math.round(lerp(H.y, CHY_AT.y, k)); } }
    return up0.apply(this, arguments);
  };
}
// off their feet while it carries them
AR_RIDE.push((h, t) => { const H = CHY_HOME; if (!H || h.u !== H.u || h.u.down) return 0; const v = CHYV(), a = v && chyOneOf(v); if (!a) return 0; const C = jgClock(v, a, t), k = chyCarry(a, C.s, C.w), m = Math.min(1, 4 * k * (1 - k)); return m <= 0 ? 0 : 12 * Math.sqrt(m) + 1.6 * m * Math.sin(C.s * 5); });
function chyRug(q, v, a, s, w) {
  const H = CHY_HOME; if (!H) return; const k = chyCarry(a, s, w), was = chyCarry(a, s - 0.5, w >= 0 ? w - 0.5 : w); if ((k <= 0.001 || k >= 0.999) && Math.abs(k - was) < 0.002) return;
  for (let i = 0; i < 74; i++) { const h = c => hash2(i, c, 131), lag = i < 30 ? 0.03 * h(1) : 0.62 * Math.pow(h(1), 1.2), z = s - lag, c = chyCarry(a, z, w >= 0 ? w - lag : w), m = Math.min(1, 5 * c * (1 - c)); if (m <= 0.02) continue; const an = TAU * h(2) + z * 4, r = i < 30 ? 1 : 0.5 + 0.5 * h(3), up = 12 * Math.sqrt(m), x = lerp(H.x, CHY_AT.x, c) + 25 * r * Math.sqrt(h(4)) * Math.cos(an) + 1.5, y = lerp(H.y, CHY_AT.y, c) + 2 - up * (i < 30 ? 1 : 1 - lag) + 6 * r * Math.sin(an) + 2.5 * Math.sin(z * 7 + i); q.globalAlpha = Math.min(1, m * 2) * (i < 30 ? 1 : 1 - lag); chyPet(q, x, y, z * 11 + i * 3, h(5) > 0.7 ? 2 : 1); } q.globalAlpha = 1;
}

// ---------------------------------------------------------------- the ring
// It's made of clumps, a dozen petals each, that go by along three long bands wound round the two of them from the ground up. 8 kinds of clump, 8 pictures of each as they tumble. The far side is deep rose, so
// that it stands out against the sky; the near side's lit
const CHY_CW = 46, CHY_CH = 30, CHY_CL = [null, null];
function chyClump(front) {
  const at = front ? 1 : 0; if (CHY_CL[at]) return CHY_CL[at]; const S = chySheet(), was = ['#fff6f4', '#ffe0e8', '#ffbccf', '#ef90b2', '#d0628e', '#aa467c', '#7e3269'].map(PK), to = (front ? ['#ffeaee', '#ffc4d4', '#f69cba', '#dc7098', '#b84c7c', '#8c3468', '#64264e'] : ['#ee90b2', '#d0608e', '#ac4074', '#882e60', '#6a224e', '#4e183e', '#361230']).map(PK);
  const one = hrCv(S.width, S.height), g1 = one.getContext('2d'); g1.drawImage(S, 0, 0); const I = g1.getImageData(0, 0, S.width, S.height), D = new Uint32Array(I.data.buffer); for (let i = 0; i < D.length; i++) { const k = was.indexOf(D[i]); if (k >= 0) D[i] = to[k]; } g1.putImageData(I, 0, 0);
  const c = CHY_CL[at] = hrCv(CHY_CW * 8, CHY_CH * 8), g = c.getContext('2d'); c.one = one;
  for (let v = 0; v < 8; v++) for (let i = 0; i < 17; i++) { const h = k => hash2(i, k, 161 + v), b = h(1) - 0.5, d = h(2) - 0.5, x = CHY_CW / 2 + 30 * b, y = CHY_CH / 2 + 15 * d * (0.5 + Math.abs(d)) - 2 * b, z = i < 3 ? 2 : h(3) > 0.4 ? 1 : 0; for (let f = 0; f < 8; f++) g.drawImage(one, ((Math.floor(16 * h(4)) + f * (h(5) > 0.5 ? 2 : -2) + 32) % 16) * CHY_PS, z * CHY_PS, CHY_PS, CHY_PS, Math.round(v * CHY_CW + x + 1.6 * Math.sin(f / 8 * TAU + 6 * h(6))) - 7, Math.round(f * CHY_CH + y + 1.4 * Math.cos(f / 8 * TAU + 6 * h(7))) - 7, CHY_PS, CHY_PS); }
  return c;
}
const CHY_RP = []; for (let i = 0; i < CHY_RING.n; i++) { const h = c => hash2(i, c, 141), b = i % 3, j = Math.floor(i / 3), n = CHY_RING.n / 3; CHY_RP.push({ a: b / 3 * TAU + 0.05 * (h(1) - 0.5), k: (j + 0.7 * h(2)) / n, dh: 7 * (h(3) - 0.5), r: 0.05 * (h(4) - 0.5), v: Math.floor(8 * h(5)), f: Math.floor(8 * h(6)), t: h(9), s: h(10) }); }
// the cuts there's still something to see of: each a line through the wall, and how far it's open
const CHY_LEAN = [-0.7, 0.62, -0.1, -0.05, -0.5, 0.66, 0.05, 0.34, -0.34, 0];
function chySlits(a, t) { const L = []; a.blows.forEach((b, i) => { if (!b.grade || i === 9) return; const z = t - b.L, D = i === 3 || i > 5 ? 1.1 : 0.62; if (z < 0 || z > D) return; const an = CHY_LEAN[i], w = (i === 3 || i > 5 ? 25 : 17) * Math.min(1, z / 0.04) * Math.pow(1 - z / D, 0.8); L.push({ x: CHY_RING.x, y: CHY_RING.cut, nx: -Math.sin(an), ny: Math.cos(an), w }); }); return L; }
function chyRingDraw(q, v, a, s, t, front) {
  const R = CHY_RING, E = a.chyEnd, S = E ? E.s : s, z = E ? t - E.t : 0, [b0, b1] = CHY_TEN.ring; if (s < b0 || z > 3.4) return; const T = chyTurnOf(a, S), L = E ? [] : chySlits(a, t), B = a.blows[9], cut = B.grade ? 1 - Math.pow(1 - clamp((E ? E.t : t) - B.L, 0, 0.3) / 0.3, 3) : 0, C = chyClump(front), o = (1 - Math.exp(-z * 2.6)) / 2.6, him = { x: v.x, y: v.y - 26 };
  for (let i = 0; i < R.n; i++) {
    const P = CHY_RP[i], p = smooth((s - b0 - (b1 - b0 - 0.6) * (0.75 * P.k + 0.25 * P.t)) / 0.62); if (p <= 0) continue; const k = (P.k + S * 0.045) % 1, th = T + P.a + k * 8.6, sn = Math.sin(th); if (sn > 0 !== front) continue;
    const top = Math.max(0, k - 0.86) / 0.14, ro = 1 + 0.07 * k + P.r + 0.3 * top * top, co = Math.cos(th); let x = R.x + R.rx * ro * co, y = R.y + R.ry * ro * sn - 1 - R.H * k - P.dh, al = Math.min(1, k * 16, (1 - k) * 8);
    if (p < 1) { const e = p * p; x = lerp(R.x + R.rx * 2.3 * Math.cos(th - 1.5), x, p); y = lerp(392 + 30 * P.s, y, 1 - (1 - p) * (1 - e * 0.4)); al *= Math.min(1, p * 5); }
    for (const c of L) { const d = (x - c.x) * c.nx + (y - c.y) * c.ny; if (Math.abs(d) < c.w) { const m = ((d < 0 ? -c.w : c.w) - d) * 0.92; x += c.nx * m; y += c.ny * m; } }
    if (cut) { const u = y < R.cut ? 1 : -1, d = Math.abs(y - R.cut), m = Math.max(0, 15 - d); x += u * 16 * cut; y -= u * (m + 3) * cut; }
    if (!z) { const dx = x - him.x, dy = (y - him.y) * 0.8, d = Math.hypot(dx, dy); if (d < 30 && d > 0.1) { const m = (30 - d) * 0.9; x += dx / d * m; y += dy / d * m; } }
    // (nothing of the near side hides his feet or theirs: a low hem of it, the two sides, and the rest over their heads)
    if (front) { const m = y > 306 ? Math.min(1, (y - 306) / 6) : y < 226 ? Math.min(1, (226 - y) / 10) : 0; al *= Math.max(m, clamp((Math.abs(x - R.x) - 92) / 12, 0, 1), clamp(z * 3, 0, 1)); } if (al <= 0.03) continue;
    // let go of: every clump comes apart, and what was in it comes down one by one
    if (z > 0) { for (let j = 0; j < 5; j++) { const h = c => hash2(i * 5 + j, c, 163), l = 0.14 * h(1), g = chyDown(i * 5 + j, 7, Math.max(0, z - l)), f = (E.hard ? 340 : 74) * (0.3 + h(2)), w = clamp((2.6 + 0.8 * h(3) - z) * 1.6, 0, 1) * al; if (w <= 0.03) continue; q.globalAlpha = w; q.drawImage(C.one, (Math.floor(16 * h(4) + z * (7 + 5 * h(5))) & 15) * CHY_PS, (h(6) > 0.66 ? 2 : 1) * CHY_PS, CHY_PS, CHY_PS, Math.round(x + 30 * (h(7) - 0.5) + co * f * o * 1.2 + g.x) - 7, Math.round(y + 14 * (h(8) - 0.5) + sn * f * o * 0.3 - (E.hard ? 80 : 14) * h(9) * o + g.y * (0.8 + 0.5 * h(10))) - 7, CHY_PS, CHY_PS); } continue; }
    q.globalAlpha = al; q.drawImage(C, P.v * CHY_CW, ((P.f + Math.floor(S * 12)) & 7) * CHY_CH, CHY_CW, CHY_CH, Math.round(x) - CHY_CW / 2, Math.round(y) - CHY_CH / 2, CHY_CW, CHY_CH);
  }
  // the wind that carries it: short thin lines, longer as it goes faster
  if (!z) { const w = chyRate(S) * (a.done ? Math.exp(-(s - (a.lastL - a.t0)) * 6) : 1), al = smooth((s - b0 - 0.9) / 0.8); if (al > 0) for (let i = 0; i < 18; i++) { const h = c => hash2(i, c, 151), k = h(1), n = Math.round((6 + 9 * h(2)) * w), t0 = T * (1.15 + 0.3 * h(3)) + TAU * h(4), y0 = R.y - 6 - R.H * k; q.fillStyle = front ? '#ffe4ea' : '#e08cb4'; for (let j = 0; j < n; j += 3) { const th = t0 - j * 0.022, sn = Math.sin(th); if (sn > 0 !== front) continue; const co = Math.cos(th), x = R.x + R.rx * 1.1 * co, y = y0 + R.ry * 1.06 * sn; if (front && y > 226 && y < 304 && Math.abs(x - R.x) < 96) continue; q.globalAlpha = al * 0.6 * (1 - j / n); q.fillRect(Math.round(x) - 3, Math.round(y), 3 + Math.round(5 * Math.abs(sn)), 1); } } }
  q.globalAlpha = 1;
}

// ---------------------------------------------------------------- the tree in front of him while he's round the back of it
function chyTrunk(q, a, s) { const P = chyParts(), [r0, r1] = CHY_TEN.round; if (!P || a.done || s < r0 - 0.4 || s > r1 + 0.03) return; const C = P.trunk, y0 = 190, d = y0 - C.y; q.globalAlpha = 1; q.drawImage(C.c, 0, d, C.c.width, C.c.height - d, C.x, y0, C.c.width, C.c.height - d); }

// ---------------------------------------------------------------- how he comes, how he goes
const CHY_IN = { len: 5.5, land: 1.42, turn: 2.24, give: 2.62, walk: [2.86, 3.84], dx: 48 }, CHY_END = { len: 7.4, home: 1.8, turn: 3.0, walk: [3.05, 4.0], face: 4.02, sit: 4.62, fall: [4.9, 6.35], dx: 69 };
const chyInS = (v, t) => { const F = View.F, T = F && F.arrive ? F.arrive[v.u.id] : null; return T == null || t > T + CHY_IN.len + 1.2 ? -1 : Math.max(0, t - T); }, chyFallS = (v, t) => (v.fallT == null || v.fallShownT == null || v.fallFromT !== v.fallT ? -1 : t - Math.max(v.fallT, v.fallShownT));
// one petal: down out of the tree into his hand, and off it again
function chyPalm(q, v, t) {
  const s = chyInS(v, t), f = chyFallS(v, t); if (s < 0 && f < 0) return; const T = f >= 0 ? CHY_END.fall : [0.3, CHY_IN.land], z = f >= 0 ? f : s, k = (z - T[0]) / (T[1] - T[0]); if (k <= 0) return; const G = castRig(CHB, v.p), H = jgWorld(v, v.p, jgAt(G.handL, 3, -3)); q.globalAlpha = 1; q.imageSmoothingEnabled = false;
  if (k < 1) { const w = (1 - k) * 15; chyPet(q, H.x + w * Math.sin(z * 4.2), lerp(100, H.y, 1 - Math.pow(1 - k, 1.25)) - 5 * Math.cos(z * 8.4) * (1 - k), z * 7, 2); return; }
  if (f >= 0) { if (f < 6.96) chyPet(q, H.x, H.y, 1, 2); return; } if (s < CHY_IN.give) { v.chyPm = { x: H.x, y: H.y }; chyPet(q, H.x, H.y, 1, 2); return; }
  const o = s - CHY_IN.give, P = v.chyPm || H; if (o > 2.4) return; q.globalAlpha = Math.min(1, (2.4 - o) * 2); chyPet(q, P.x - 74 * o + 6 * Math.sin(o * 5), P.y + 22 * o * o - 9 * o + 4 * Math.cos(o * 9), o * 11 + 1, 2); q.globalAlpha = 1;
}
{
  const step = i => () => Sfx.play('hrStep', 0, { i: i & 1 }), play = (n, o) => () => Sfx.play(n, 0, o), I = CHY_IN, E = CHY_END, wk = ([a, b], n) => { const L = []; for (let i = 0; i < n; i++) L.push([a + (b - a) * (i + 0.7) / n, i & 1 ? 'wkB' : 'wkA', (b - a) / n * 0.9]); return L; }, ws = ([a, b], n) => { const L = []; for (let i = 0; i < n; i++) L.push([a + (b - a) * (i + 0.6) / n, step(i)]); return L; }, order = L => L.sort((p, q) => p[0] - q[0]);
  ARRIVE.arHaru = { len: I.len, there: true, own: true, keys: [[0, 'lkU', 0], [I.land - 0.06, 'lkU', 0], [I.land + 0.2, 'lkP', 0.24], [2.06, 'lkP', 0], [I.turn + 0.12, 'giv', 0.2], [I.give, 'giv', 0], [I.walk[0], 'home', 0.2]].concat(wk(I.walk, 5), [[4.0, 'idle', 0.14], [4.3, 'bow', 0.24], [4.62, 'bow', 0], [4.86, 'idle', 0.22], [4.96, 'tick', 0.08, 'in'], [5.2, 'tick', 0], [5.34, 'tick2', 0.14], [I.len, 'idle', 0.16]]),
    at: (v, s, p) => { if (s < I.turn) p.fl = 0; if (s < I.land) p.tip += 2 * Math.sin(s * 2.4); return { dx: Math.round(I.dx * (1 - hrRun(s, I.walk[0], I.walk[1] - I.walk[0]))) }; },
    cues: order([[0.06, play('chyWindS', { g: 0.7, d: 1.4 })], [I.land, play('chyPalmS')], [I.turn - 0.05, play('hrCloth')], [I.give, play('chyPalmS', { k: 0.84 })], [4.14, play('hrCloth')], [4.94, play('hrTick')]].concat(ws(I.walk, 5))) };
  // he puts his sword away, and this time it goes in. He bows. He sits down against the tree and looks up into it, and there's one left
  FALL.arHaru = { len: E.len, lie: 99, keys: [[0, 'hurt', 0.1, 'out'], [0.46, 'hurt', 0], [0.86, 'up', 0.3], [1.16, 'up', 0], [1.5, 'put', 0.28], [1.64, 'put', 0], [E.home, 'home', 0.12, 'in'], [2.04, 'home', 0], [2.32, 'bow', 0.24], [2.72, 'bow', 0], [2.96, 'home', 0.2]].concat(wk(E.walk, 5), [[E.face + 0.08, 'home', 0.1], [E.sit - 0.26, 'siA', 0.24], [E.sit, 'siB', 0.24, 'in'], [E.sit + 0.24, 'siB', 0], [E.sit + 0.56, 'siU', 0.3], [E.fall[1] - 0.6, 'siU', 0], [E.fall[1] - 0.3, 'siP', 0.26], [E.fall[1] + 0.34, 'siP', 0], [E.fall[1] + 0.7, 'siC', 0.34]]),
    at: (v, s, p) => { if (s > E.turn && s < E.face) p.fl = 0; return { dx: Math.round(E.dx * hrRun(s, E.walk[0], E.walk[1] - E.walk[0])) }; },
    cues: order([[0.2, (V, v, t) => chyAll(V, v, t)], [1.2, play('hrCloth')], [E.home - 0.1, play('hrHomeS')], [2.14, play('hrCloth')], [E.sit - 0.12, (V, v, t) => { Sfx.play('hrCloth', 0); const x = v.u.x + E.dx; Fx.dust({ x: x + 8, y: v.u.y, dir: 1, n: 3, t0: t }); Fx.dust({ x: x - 10, y: v.u.y, dir: -1, n: 3, t0: t }); Fx.kind('chyFall', { x, y: v.u.y - 4, w: 26, h: 6, out: 60, up: 60, n: 26, seed: 171, fy: v.u.y + 3, t0: t, life: 2.2 }); }], [E.fall[1], play('chyPalmS', { k: 0.8, g: 1.2 })]].concat(ws(E.walk, 5))) };
  // in over the crown, down the trunk to him, and along with him. (The fight's own camera goes on top of this one, so it's taken back out: what's in K is what you see. At the end it's only the fight's.)
  if (typeof introCam === 'function') { const ic = introCam; introCam = function (F, t) {
    const J = F && F.intro, u = J && J.foe, t0 = u && u.kind === 'arHaru' && F.arrive ? F.arrive[u.id] : null; if (t0 == null || J.reduced || t >= J.end) return ic.apply(this, arguments);
    const s = t - t0, B = View.camera(t) || { x: AW / 2, y: AH / 2, z: 1 }, K = [[-2, 1.7, 410, 98], [0.2, 1.74, 438, 98], [1.5, 2.14, 488, 236], [2.3, 2.14, 484, 236], [I.walk[1], 1.86, 440, 238], [4.95, 1.74, 428, 236], [J.end - t0, B.z, B.x, B.y]]; let r = K[K.length - 1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const a = K[i - 1], b = K[i], k = smooth(clamp((s - a[0]) / Math.max(0.05, b[0] - a[0]), 0, 1)); r = [0, lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; break; }
    const z = r[1], hw = AW / 2 / z - 7, hh = AH / 2 / z - 7; return { z: z / B.z, x: AW / 2 + (clamp(r[2], hw, AW - hw) - B.x) * B.z, y: AH / 2 + (clamp(r[3], hh, AH - hh) - B.y) * B.z }; }; }
  // (nor is he out of focus up there)
  ART.arHaru.blurK = (v, t) => { const s = chyInS(v, t); return s < 0 ? 1 : 0.2 + 0.8 * smooth((s - 4.9) / 1.6); };
}
// everything that's still on the tree, all at once
function chyAll(V, v, t, soft) { const F = V.F, u = v.u, P = chyParts(); if (F.chyRest != null || !(u.chyUp || u.hrBloom) || u.hrBare) return; F.chyRest = t; Sfx.play('chyAllS', 0, { g: soft ? 0.7 : 1 }); if (!P) return; const K = F.chyKn || []; for (let i = 0; i < CHF.n; i++) { if (K[CHY_KN[i]] != null) continue; const B = P.fl[i]; Fx.kind('chyFall', { x: B.cx, y: B.cy, w: B.c[0].width * 0.42, h: B.c[0].height * 0.38, out: 46, up: 10, n: 30, seed: i + 181, spread: 0.7, slow: 1.12, t0: t + 0.02 * (CHF.n - i), life: 5 }); } }

// ---------------------------------------------------------------- him, just then
chyState2 = (v, p, t, a, s, C) => {
  const F = View.F, u = v.u;
  if (a && a.id === 'chyOne' && a.hr && a.hr.one.stuck) { const [p0, p1] = a.hr.one.pull, S = HR_TREE.x - HR_TREE.w * 0.6; if (!F.hrStuck) F.hrStuck = { x: S - 5, y: HR_TREE.y - 28 }; if (s < p0 - 0.02) { p.ns = 1; if (v.hrTr) v.hrTr.length = 0; } else if (s < p1) { const h = jgWorld(v, p, castRig(CHB, p).hand); p.bl = clamp(S - h.x, 0, 38); if (v.hrTr) v.hrTr.length = 0; } else p.ns = 0; }
  if (u.down) { p.ns = 0; p.pe = 0; if (p.gnd > 0.5) p.sy = Math.round(0.6 * Math.sin(t * 1.2)); } else if (s < 0 && chyInS(v, t) >= 0) p.pe = 0;
};
// the other two lean and step to see past the petals
{
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const R = po0.apply(this, arguments), F = this.F, a = F && F.act; if (!R || !R.p || !a || a.id !== 'chyOne' || !a.hr || !a.hr.one || v.u.side !== 'hero' || v.u === a.hr.g || v.u.down || v.react && t >= v.react.t0 && t < v.react.t0 + 2) return R;
    const b = this.of(a.actor); if (!b) return R; const C = jgClock(b, a, t), k = hrK(C.s, 4.4, 0.7) * (C.w >= 0 || a.done ? 1 - hrK(t, a.lastL + 0.1, 0.4) : 1); if (k <= 0) return R; const z = C.s + v.u.id * 2.3, w = Math.sin(z * 1.05) + 0.4 * Math.sin(z * 2.3 + 1); if ('lean' in R.p) R.p.lean += k * (4 + 2.4 * w); if ('tip' in R.p) R.p.tip -= k * 5 * w; R.dx = (R.dx || 0) + Math.round(k * (3 * w - 6)); return R;
  };
}

// ---------------------------------------------------------------- where all of it goes
function chyProps3(v, add) {
  const one = f => (q, t) => { const a = chyOneOf(v); if (!a) return; const C = jgClock(v, a, t); q.imageSmoothingEnabled = false; f(q, a, C.s, t, C.w); q.globalAlpha = 1; };
  add(-8.6e4, one((q, a, s, t) => chyRingDraw(q, v, a, s, t, false))); add(8.8e4, one((q, a, s, t) => chyRingDraw(q, v, a, s, t, true)));
  add(() => (CHY_HOME ? CHY_HOME.u.y - 0.4 : -1e6), one((q, a, s, t, w) => chyRug(q, v, a, s, w))); add(400, one((q, a, s) => chyTrunk(q, a, s)));
  // his tea, on the root behind him
  add(() => FIGHT_Y - 1, (q, t) => { if (v.hrCupOut || v.u.down) return; const C = hrPic('cup'), x = v.u.x + HR_BX + 13, y = v.u.y - 12; q.imageSmoothingEnabled = false; q.globalAlpha = 0.3; q.fillStyle = '#0a0418'; q.fillRect(x - 4, y, 9, 1); q.globalAlpha = 1; q.drawImage(C.c, x + C.ox, y + C.oy); });
  add(9.2e4, (q, t) => chyPalm(q, v, t));
}

// ---------------------------------------------------------------- the camera
function chyCam3(V, v, a, t, c) {
  if (a.id !== 'chyOne') return undefined; const C = jgClock(v, a, t), s = C.s, stuck = a.hr.one.stuck;
  const K = (stuck ? [[0, 1.1, 440, 200], [0.86, 1.46, 494, 230], [1.5, 1.46, 490, 230]] : [[0, 1, 420, 190], [0.9, 1.3, 440, 220], [1.5, 1.3, 440, 220]]).concat([[2.6, 1.16, 372, 204], [3.3, 1.22, 350, 212], [4.5, 1.08, 350, 192], [5.4, 1.27, 356, 214], [6.55, 1.27, 356, 214], [6.95, 1.4, 360, 226], [7.4, 1.4, 352, 226], [7.95, 1.29, 354, 214], [8.7, 1.29, 354, 214], [9.1, 1.42, 350, 226], [9.55, 1.42, 358, 226], [10, 1.3, 358, 216], [10.4, 1.44, 362, 228], [10.95, 1.44, 354, 228], [11.35, 1.46, 350, 228], [11.95, 1.46, 358, 228], [12.4, 1.2, 456, 204], [12.9, 1.2, 486, 204], [13.35, 1.24, 440, 212], [13.62, 1.34, 406, 220], [14, 1.56, 372, 234]]);
  let r = K[K.length - 1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const A = K[i - 1], B = K[i], k = smooth(clamp((s - A[0]) / (B[0] - A[0]), 0, 1)); r = [0, lerp(A[1], B[1], k), lerp(A[2], B[2], k), lerp(A[3], B[3], k)]; break; }
  const k = hrK(s, 0.1, 0.6) * (a.done ? 1 - hrK(C.w, 0.12, 0.62) : 1); return k <= 0 ? null : { z: lerp(c.z, r[1], k), x: lerp(c.x, r[2], k), y: lerp(c.y, r[3], k) };
}

// ---------------------------------------------------------------- as each thing happens
{
  const fx0 = chyActFx; chyActFx = function (V, a, t, due) {
    fx0(V, a, t, due); if (a.id !== 'chyOne' || !a.hr || !a.hr.one) return; const v = V.of(a.actor), F = V.F, T0 = a.t0, J = CHY_TEN, u = a.actor, O = a.hr.one, R = CHY_RING; if (!v) return; const play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), C = jgClock(v, a, t), on = !a.done;
    if (O.stuck) { const [p0, p1] = O.pull; if (due('gr', T0 + p0)) play('chyGrip', T0 + p0, { d: p1 - p0 }); if (due('rp', T0 + p1)) { play('hrRipS', T0 + p1); V.shake = { t0: T0 + p1, amp: 5, len: 0.5 }; const y = (F.hrStuck || { y: HR_TREE.y - 28 }).y; Fx.kind('chyFall', { x: HR_TREE.x - 16, y, w: 8, h: 10, out: 220, up: 40, n: 34, seed: 191, fy: u.y + 6, t0: T0 + p1, life: 1.8 }); Fx.dust({ x: HR_TREE.x - 20, y: HR_TREE.y, dir: -1, n: 6, t0: T0 + p1 }); } }
    if (due('bw', T0 + J.bow + 0.1)) play('hrCloth', T0 + J.bow + 0.1); if (due('cy', T0 + J.step[0])) play('chyCarryS', T0 + J.step[0], { d: J.step[1] - J.step[0] });
    if (due('up', T0 + J.ring[0])) { play('chyRingS', T0 + J.ring[0], { d: J.ring[1] - J.ring[0] }); if (typeof sfkHush === 'function') sfkHush(F, T0 + J.ring[0] + 0.2, T0 + J.T[9] + CHY_CLICK, 0.05); }
    // once round, a breath of wind. It comes sooner every time
    if (on && C.s > 4.4) { const n = Math.floor(chyTurn(C.s) / 3.6); if (due('w' + n, t)) play('chyWindS', t, { g: 0.5 + 0.09 * n, d: Math.max(0.6, 1.8 - 0.14 * n) }); }
    for (let n = 0; n < 24; n++) { const T = J.ring[0] + 0.5 + n * 0.5; if ((on || T < a.lastL - T0) && T < J.T[9] + 0.3 && due('lg' + n, T0 + T)) V.lights.push({ x: R.x, y: R.y - 34, r: 150, col: [255, 160, 198], a: 0.2, in: 0.5, t0: T0 + T, life: 1.05 }); }
    // right round the tree: you hear it before you see him
    if (on) { const [r0, r1] = J.round, st = [r0 - 0.34, r0 - 0.22, r0 - 0.1, r0 + 0.02, r0 + 0.14, r0 + 0.26, r1, r1 + 0.12, r1 + 0.24, r1 + 0.36, r1 + 0.48]; st.forEach((z, i) => { if (due('st' + i, T0 + z)) play('hrStep', T0 + z, { i: i & 1 }); }); if (due('rd', T0 + r0 - 0.36)) play('hrDash', T0 + r0 - 0.36, { i: 0 }); if (due('re', T0 + r1 - 0.06)) { play('hrDash', T0 + r1 - 0.06, { i: 1 }); Fx.kind('chyFall', { x: 610, y: 250, w: 40, h: 40, out: 260, up: 30, n: 46, seed: 193, fy: u.y + 16, t0: T0 + r1 - 0.04, life: 1.8 }); } }
    const L = a.blows[9]; if (L.grade && due('lc', L.L)) { play('chyLastS', L.L); V.shake = { t0: L.L, amp: 9, len: 0.6 }; Fx.kind('chyLong', { x0: R.x + 230, x1: R.x - 250, y: R.cut, w: 6, t0: L.L, life: 0.36 }); }
    // it hangs there till the sword's away, or till all of you come in through it
    if (a.done && !a.chyEnd) { const S = v.hrSl && v.hrSl.a === a ? v.hrSl : null; if (S ? t >= S.t1 : C.w >= CHY_CLICK) { a.chyEnd = { t, s: C.s, hard: !!S }; if (S) { play('hrBurst', t); V.lights.push({ x: R.x, y: R.y - 40, r: 260, col: [255, 190, 214], a: 0.5, t0: t, life: 0.8 }); } chyAll(V, v, t); } }
  };
}
Object.assign(SOUNDS, {
  chyGrip(S, t, o = {}) { const d = o.d || 0.44; for (let i = 0; i < 9; i++) S.burst(t + d * Math.pow(i / 9, 0.8), { dur: 0.02, f: 420 + 60 * (i % 3), q: 5, gain: 0.12 }); S.noise(t, d, { filter: 'bandpass', f0: 300, f1: 900, q: 3, gain: 0.1, attack: d * 0.7 }); },
  chyCarryS(S, t, o = {}) { const d = o.d || 1.4; S.noise(t, d, { filter: 'bandpass', f0: 900, f1: 2300, q: 0.8, gain: 0.12, attack: d * 0.5 }); [523, 587, 784, 880].forEach((f, i) => S.pluck(t + 0.1 + i * d * 0.2, { f, dur: 0.7, gain: 0.05 })); },
  chyRingS(S, t, o = {}) { const d = o.d || 2; S.noise(t, d + 0.8, { filter: 'bandpass', f0: 420, f1: 2600, q: 0.6, gain: 0.2, attack: d * 0.8 }); S.tone(t, d + 0.6, { type: 'sine', f0: 98, f1: 147, gain: 0.08, attack: d * 0.7 }); [587, 784, 880, 1175, 1319, 1568].forEach((f, i) => S.ring(t + 0.3 + i * d * 0.14, { f, dur: 1.2, gain: 0.012, parts: [1, 2.01] })); },
  chyWindS(S, t, o = {}) { const d = o.d || 1, g = o.g || 1; S.noise(t, d, { filter: 'bandpass', f0: 700, f1: 1900, q: 0.9, gain: 0.13 * g, attack: d * 0.55 }); },
  chyLastS(S, t) { S.swish(t, { dur: 0.3, f0: 1500, fp: 7600, f1: 1800, q: 1.4, gain: 0.3, peak: 0.24 }); S.thump(t, { f0: 150, f1: 34, dur: 0.4, gain: 0.5 }); S.ring(t, { f: 1319, dur: 2, gain: 0.04, parts: [1, 1.5, 2.76, 4.1] }); },
  chyAllS(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 80, f1: 34, dur: 0.6, gain: 0.3 * g }); S.noise(t, 3.2, { filter: 'bandpass', f0: 2400, f1: 700, q: 0.5, gain: 0.2 * g, attack: 0.3 }); [1568, 1319, 1175, 988, 880, 784, 659, 587].forEach((f, i) => S.ring(t + 0.1 + i * 0.2, { f, dur: 1.6, gain: 0.013 * g, parts: [1, 2.01] })); },
  chyPalmS(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.pluck(t, { f: 1175 * k, dur: 0.9, gain: 0.06 * g }); S.ring(t, { f: 2349 * k, dur: 0.5, gain: 0.01 * g, parts: [1, 2.01] }); },
});
