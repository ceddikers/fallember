'use strict';
// THE JELLIES (area 5 act 1, plan 77): the bodies. The rules are in jellies-moves.js, effects in jellies-fx.js.
// Nine of them, each painted by itself and standing on its own floor line, so some hang behind us and some in front. The unit's own picture is only used small (the turn
// order). How one moves: the bell shuts and throws it forward (or up), and it glides, and the threads come after. js/foes/swarm.js does the same for its bats.

// how each of them looks: a ramp, from its darkest to its light. out: what's left of it when it has gone dark
const JLY_R = [['#1c1c6c', '#3c4cb4', '#6c94e4', '#a8d8fc', '#e8fcff', '#ffffff'], ['#341c6c', '#6440b0', '#9c80e8', '#d0c0fc', '#f8f0ff', '#ffffff'], ['#101848', '#243478', '#3c5ca8', '#6890cc', '#a0c8e8']].map(a5R);
const JLY_OUT = [['#0c1034', '#141c4c', '#1c2c64', '#28407c', '#3c5c98'], ['#140c34', '#20164c', '#302464', '#40347c', '#5c4c98'], ['#0a0e2c', '#101840', '#182454', '#20306a', '#304884']].map(a5R), JLY_HOT = [['#3c4cb4', '#6c94e4', '#a8d8fc', '#e8fcff', '#ffffff', '#ffffff'], ['#6440b0', '#9c80e8', '#d0c0fc', '#f8f0ff', '#ffffff', '#ffffff'], ['#243478', '#3c5ca8', '#6890cc', '#a0c8e8', '#e8fcff']].map(a5R);
const JLY_ARM = [a5R(['#a03c90', '#e070b8', '#ffa8d8', '#ffe0f4']), a5R(['#241040', '#381c58', '#502c70', '#6c4488']), a5R(['#e070b8', '#ffa8d8', '#ffe0f4', '#ffffff'])], JLY_PINK = [['#f060b0', '#ff9cd0', '#ffd8f0'], ['#3c1c58', '#4c2868', '#64387c'], ['#ff9cd0', '#ffd8f0', '#ffffff']].map(L => L.map(PK));
// x y: where it hangs, from the unit's feet (x toward us); r how big; a which way its top points; k which ramp; s its own numbers; g how far down the stage its floor is. In the order they go out, the last one last
const JLY_B = [[48, -86, 5, 20, 2, 9, -40], [44, -38, 6, 14, 2, 3, -26], [-38, -66, 7, -14, 2, 1, -34], [16, -82, 6.4, 10, 2, 2, -30], [-46, -38, 8.4, -20, 1, 6, 4], [-10, -78, 9, -6, 1, 4, -12], [36, -66, 10.4, 16, 0, 5, 10], [-19, -50, 13, -10, 0, 7, 16], [14, -46, 14.6, 8, 1, 8, 22]].map(([x, y, r, a, k, s, g]) => ({ x, y, r, a, k, s, g, z: g - y }));
// one of them. a: which way its top points; c: its bell, 1 shut tight, 0 easy, -1 wide open; b: which way its threads are being left behind (-3..3); lit: 0 out, 1 on, 2 flaring; ph: the threads' own wave
function jlyOne(x, y, r, a, k, s, c, b, lit, ph) {
  const R = (lit > 1 ? JLY_HOT : lit < 1 ? JLY_OUT : JLY_R)[k], pink = JLY_PINK[lit > 1 ? 2 : lit < 1 ? 1 : 0], arm = JLY_ARM[lit > 1 ? 2 : lit < 1 ? 1 : 0], f = clbFrame({ x, y }, a), sh = Math.max(0, c), op = Math.max(0, -c), w = r * (1 - 0.3 * sh + 0.24 * op), h = r * (0.86 + 0.24 * sh - 0.26 * op), B = z => b * r * 0.2 * z * z;
  const T = (P, col) => { const S = a5Sp(P, 5, true); prPart(); prNoRim(); for (let i = 1; i < S.length; i++) prLine(S[i - 1], S[i], col); };
  // the threads: together and straight when it has just shut, out to the sides when it's open
  const nt = r > 8 ? 9 : 7; for (let i = 0; i < nt; i++) { const v = (i - (nt - 1) / 2) / ((nt - 1) / 2), l = r * (1.3 + 0.9 * hash2(i, s, 3)) * (1 + 0.24 * sh - 0.12 * op), q = v * (1 - 0.34 * sh + 0.5 * op), wv = j => Math.sin(i * 1.7 + s + ph * 1.57 - j * 1.1) * r * 0.12 * (1 - 0.5 * sh); T([f(v * w * 0.94, 0), f(q * r * 1.06 + wv(1) + B(0.4), l * 0.4), f(q * r * (0.9 + 0.3 * op) + wv(2) + B(0.75), l * 0.72), f(q * r * (0.92 + 0.6 * op) + wv(3) + B(1.1), l)], R.t[i & 1 ? 2 : 3]); }
  if (r > 6) for (const v of [-0.42, 0, 0.42]) { const l = 1 + 0.2 * sh - 0.16 * op, q = v * (1 - 0.3 * sh + 0.4 * op); a5Ribbon([f(v * w, -1), f(q * r * 1.3 + 1 + B(0.4), r * 0.7 * l), f(q * r * 0.8 - 1.4 + B(0.75), r * 1.3 * l), f(q * r * 1.3 + B(1.1), r * (1.8 + 0.3 * hash2(s, v, 5)) * l)], r * 0.15, k === 2 ? R : arm, { twist: 7, ph: v * 3 + s + ph * 0.8 }); }
  // the bell, scalloped along its edge
  const P = []; for (let i = 0; i <= 14; i++) { const g = Math.PI + i / 14 * Math.PI; P.push(f(Math.cos(g) * w, Math.sin(g) * h)); } for (let i = 1; i < 8; i++) P.push(f(w - i * w / 4, (i & 1 ? 2.2 : 0.4) * r / 10 + 0.6 - op * r * 0.16)); a5Mass([['p', P, r * 0.8, 0.8]], R, { grain: 0.06, dir: a * D2R, amb: (k === 2 ? 0.16 : 0.24) + (lit > 1 ? 0.16 : 0), gain: 0.5 });
  if (r > 5) { if (k !== 2) for (const v of [-0.46, -0.05, 0.38]) { const e = f(v * w, -h * 0.49 + Math.abs(v) * r * 0.16), q = r * 0.17; for (let g = 0; g < 360; g += 20) if (g < 60 || g > 120) a5Dot(e.x + Math.cos(g * D2R) * q * 1.1, e.y + Math.sin(g * D2R) * q, pink[g > 180 ? 1 : 0]); } a5Ln([f(-w * 0.9, -1), f(0, r * 0.05 - op * r * 0.1), f(w * 0.9, -1)], R.t[R.t.length - 1]); }
  // the light round it, in specks
  if (lit && (k !== 2 || lit > 1)) for (let i = 0; i < r * (lit > 1 ? 9 : 5); i++) { const g = hash2(i, s, 1) * TAU, d = r * (1.15 + (lit > 1 ? 0.8 : 0.5) * hash2(i, s, 2)), q = f(Math.cos(g) * d, -r * 0.3 + Math.sin(g) * d); if ((Math.floor(q.x) + Math.floor(q.y)) & 1) a5Sm(q.x, q.y, R.t[d < r * 1.35 ? 2 : 1]); }
}
const JLY_POSES = {}; for (const n of ['idle', 'go', 'guard', 'hurt', 'daze']) JLY_POSES[n] = Object.assign({}, EDG_STAND, { lean: 0, tip: 0, drop: 0, op: n === 'guard' ? 1 : 0 });
function jlyDraw(p, st) {
  if (st.a5V) { prBegin(-2, -2, 2, 2); prDot({ x: 0, y: 0 }, PK('#ffffff')); return; }          // (on the stage each of them is painted by itself, further down)
  prBegin(-72, -112, 72, 10); for (const q of JLY_B) jlyOne(q.x, q.y, q.r, q.a, q.k, q.s, 0, 0, 1, q.s % 4);
}

// ---------------------------------------------------------------- where each of them is, and what it's doing
// where it hangs when nothing's going on
const JLY_IN = [[[34, 54], [-15, 90], [20, 104], [54, 82], [-36, 108]], [[-32, 52], [-58, 74], [-31, 96], [-62, 44], [-84, 62]]];
function jlySpot(v, i, t) {
  const u = v.u, F = View.F, H = JLY_B[i], pl = u.jlyPl || 0, bob = i * 1.9; if (jlyLast(u) && !u.down) return { x: u.x - 6 + 7 * Math.sin(t * 0.5), g: u.y + 6, z: 58 };
  // (the biggest one stays where the unit is, so there's somebody under their name)
  if (pl && i === JLY_N - 1) return { x: u.x + 5 * Math.sin(t * 0.43), g: u.y + 6, z: 58 + 4 * Math.sin(t * 0.61) };
  if (pl < 0) {
    // among us, three to each: never in front of anybody. (JLY_IN: how far to the side, how high)
    const L = F.units.filter(q => q.side === 'hero' && !q.down && !q.off); if (L.length > 1) { const o = L[i % L.length], j = Math.floor(i / L.length), S = JLY_IN[o.y > 306 ? 1 : 0][j % 5]; return { x: o.x + S[0] + 4 * Math.sin(t * 0.47 + bob), g: o.y - 3 - j * 0.3, z: S[1] + 3 * Math.sin(t * 0.7 + bob) }; }
  }
  if (pl) {
    const L = pl < 0 ? F.units.filter(q => q.side === 'hero' && !q.down && !q.off) : F.units.filter(q => q.side === 'enemy' && q !== u && !q.down && !q.off && !jlyIs(q)); if (L.length) {
      const o = L[i % L.length], j = Math.floor(i / L.length), m = Math.ceil(JLY_N / L.length), a = (j / m) * TAU + i % L.length * 0.9 + t * 0.12, w = pl < 0 ? 26 + 5 * m : 34 + 4 * m; const wv = View.of(o), tall = pl > 0 && wv ? Math.min(70, (wv.art.tall || 60) * 0.7) : 46;
      return { x: o.x + Math.cos(a) * w + (pl < 0 ? 8 : 0), g: o.y + Math.sin(a) * (pl < 0 ? 13 : 16) + (Math.sin(a) > 0 ? 3 : -3), z: (pl > 0 ? tall * 0.6 + 18 : 60) + 20 * hash2(i, 4, 6) + (H.r < 8 ? 14 : 0) + 3 * Math.sin(t * 0.7 + bob), k: pl > 0 && o.y < 230 ? 1 : 0 };
    }
    if (pl > 0) return { x: u.x + 22 - H.x * 0.9, g: u.y + H.g, z: H.z };
  }
  // now and then one of them goes off to look at something
  const c = (t + 3.1 * i) % 23, off = i % 2 ? smooth(clamp((c - 17) / 2, 0, 1)) * (1 - smooth(clamp((c - 20.4) / 2.2, 0, 1))) : 0; return { x: u.x - H.x + 5 * Math.sin(t * 0.43 + bob) - (H.x > 0 ? 24 : -20) * off, g: u.y + H.g, z: H.z + 3 * Math.sin(t * 0.61 + bob * 1.3) + 16 * off };
}
// the same, in the middle of a move. s: seconds into it. c: what its bell is told to do (nothing: it keeps its own time)
const jlyRamp = (s, a, b) => smooth(clamp((s - a) / Math.max(1e-6, b - a), 0, 1));
function jlyWant(v, i, t, a, n) {
  const u = v.u, S = a.sf, H = JLY_B[i], o = JLY_N - 1 - i, s = t - a.t0, home = () => Object.assign(jlySpot(v, i, t), { w: 2.6, rate: 1.1 }); void n;          // (o: 0 the one that's left last)
  const g = S.who != null && View.F.units.find(q => q.id === S.who), gx = g ? g.x : 0, gg = g ? g.y : FIGHT_Y;
  if (a.id === 'jlyDrift' && g) {
    // three clumps, in a line, one of the three big ones at the front of each
    const k = o % 3, m = Math.floor(o / 3), T = S.T, d = s - T[k], ox = [0, 17, -15][m] + (m ? 3 * Math.sin(i) : 0), oz = [0, 17, 25][m], og = [5, -7, -9][m];
    if (s < 0.24 + 0.05 * o) return home(); if (d > 0.36) return d < 0.95 ? { x: gx - 62 - ox * 0.5, g: gg - 30, z: 84 + oz, w: 5, rate: 2 } : home();
    const back = 0.52 + 0.1 * m, q = clamp((d + back) / (back - 0.2), 0, 1), queue = gx + 66 + 27 * (k - clamp((s - T[0]) / Math.max(0.1, T[2] - T[0]), 0, 1) * 1.4), x = d < -0.2 ? lerp(queue, gx + 7, smooth(q)) : d < 0.05 ? lerp(gx + 7, gx, (d + 0.2) / 0.25) : lerp(gx, gx - 46, easeOut((d - 0.05) / 0.31));
    const up = jlyRamp(d, -0.32, -0.12), dn = d < -0.1 ? 0 : clamp((d + 0.1) / 0.1, 0, 1), z = 62 + 11 * up - 27 * dn * dn + 34 * jlyRamp(d, 0.07, 0.34), c = d < -0.34 ? null : d < -0.1 ? -1 * up : lerp(-1, 1, clamp((d + 0.1) / 0.09, 0, 1)) - 1 * jlyRamp(d, 0.12, 0.34);
    return { x: x + ox, g: gg + og, z: z + oz, c, w: d > -0.5 && d < 0.2 ? 34 : 8, rate: 1.9, lit: d > -0.03 && d < 0.11 ? 2 : 1, a: d > -0.3 && d < 0.1 ? -14 * (1 - dn) : null };
  }
  if ((a.id === 'jlyClose' && g) || a.id === 'jlyAll') {
    // a ring of them with their tops out and their threads in. Easy, wide, SHUT, and open
    const L = g ? [g] : View.F.units.filter(q => q.side === 'hero' && !q.down && !q.off), hs = L[o % L.length] || { x: 264, y: FIGHT_Y }, m = Math.ceil(Math.max(1, n) / L.length), j = Math.floor(o / L.length), A = -90 + Math.ceil(j / 2) * (j % 2 ? 1 : -1) * (m > 4 ? 300 / m : 62), sh = S.shut, T = S.T; if (s < 0.2 + 0.03 * o) return home(); if (s > T + 0.42 + 0.03 * o) return home();
    const wide = jlyRamp(s, sh - 0.42, sh - 0.12), shut = clamp((s - sh + 0.09) / 0.09, 0, 1), hold = clamp((s - sh) / Math.max(0.1, T - sh), 0, 1), out = clamp((s - T + 0.05) / 0.06, 0, 1), rs = L.length > 1 ? 0.84 : 1, rx = (50 + 9 * wide - 17 * shut - 5 * hold + 15 * out) * rs, ry = (43 + 8 * wide - 14 * shut - 4 * hold + 13 * out) * rs, sk = shut * (1 - out) * (0.6 + 1.6 * hold) * (Math.floor(t * 24 + i) & 1 ? 1 : -1), tn = 6 * Math.sin(t * 1.2);
    const ca = Math.cos((A + tn) * D2R), sa = Math.sin((A + tn) * D2R); return { x: hs.x + ca * rx + sk, g: hs.y + (sa > 0.1 ? 8 : -5) + (i % 2), z: 27 - sa * ry, c: out ? lerp(1, -1, out) + 1 * jlyRamp(s, T + 0.1, T + 0.4) : shut ? shut : wide ? -0.75 * wide : null, w: s > sh - 0.2 ? 38 : 7, rate: 1.7, a: A + 90 + tn * 0.5, lit: out && s < T + 0.12 ? 2 : shut && s < T - 0.04 && hold > 0.12 ? 0 : 1, stiff: 1 };
  }
  if (a.id === 'jlyShow' && g) {
    const N = S.N, T = S.T, F = View.F, L = F.units.filter(q => q.side === 'hero'), x0 = Math.min(...L.map(q => q.x)) - 40, m = N.length, ord = m - 1 - o, me = o === 0, at = N[Math.max(0, ord)], z = (ord * 5 + 2) % Math.max(1, m - 1) / Math.max(1, m - 2); if (s < 0.16 + 0.03 * o) return home(); if (s > T + 0.3 + 0.05 * o) return home();
    const on = s >= at && (s < N[m - 1] + 0.12 || me), hot = s >= at && s < at + 0.1, wt = 18 * Math.sin(t * 0.7 + i); if (!me) return { x: lerp(x0, 398, z) + wt * 0.3, g: 236 + 30 * hash2(i, 3, 8), z: 84 + 14 * Math.sin(z * Math.PI) + 22 * (hash2(i, 5, 8) - 0.5), c: hot ? lerp(1, 0, (s - at) / 0.1) : null, w: 4.6, rate: 1.1, lit: s < 0.42 + 0.03 * o ? 1 : hot ? 2 : on ? 1 : 0 };
    const up = jlyRamp(s, T - 0.36, T - 0.12), dn = clamp((s - T + 0.1) / 0.1, 0, 1); return { x: gx + 4, g: gg + 6, z: 82 + 16 * up - 42 * dn * dn, c: s < at ? null : s < T - 0.1 ? -1 * up : lerp(-1, 1, dn) - jlyRamp(s, T + 0.08, T + 0.3), w: s > T - 0.4 ? 38 : 4.6, rate: 1, a: s > T - 0.4 ? 0 : null, lit: s < 0.42 ? 1 : hot || s > T - 0.04 && s < T + 0.12 ? 2 : on ? 1 : 0 };
  }
  if (a.id === 'jlyPretty' || a.id === 'jlyOff') { const q = home(), k = jlyRamp(s, 0.2, 0.7) * (a.id === 'jlyOff' ? 1 : 1 - jlyRamp(s, 1.7, 2.3)), A = s * 2.7; q.w = 5; q.x += 24 * Math.sin(A) * k; q.g += 7 * Math.cos(A) * k; q.z += (18 + 9 * Math.sin(A * 1.5)) * k; q.rate = 1.5; q.lit = k > 0.3 && s % 0.62 < 0.12 ? 2 : 1; return q; }
  const q = home(); if (a.id === 'jlyMess') { const d = s - 0.8 - 0.02 * o; q.w = 5; q.c = d < -0.3 || d > 0.4 ? null : d < 0 ? -1 * jlyRamp(d, -0.3, -0.05) : lerp(1, 0, clamp(d / 0.4, 0, 1)); q.lit = d > -0.02 && d < 0.14 ? 2 : 1; } return q;
}
// one frame of all nine
function jlyFly(v, t, a) {
  const u = v.u, F = View.F; let M = v.jlM; if (!M || v.jlF !== F || t < v.jlT - 0.5) { v.jlF = F; v.jlT = t; M = v.jlM = JLY_B.map((H, i) => { const q = jlySpot(v, i, t); return { x: q.x, g: q.g, z: q.z, vx: 0, vz: 0, vg: 0, a: H.a, c: 0, ph: hash2(i, 2, 9), lit: 1, tr: 0, st: {}, dead: null }; }); v.jlHt = v.hit ? v.hit.t0 : null; }
  let dt = clamp(t - v.jlT, 0, 0.12); v.jlT = t; const n = u.down && v.jlDn == null ? Math.max(1, v.jlN || 1) : jlyN(u), arr = v.jlAr != null && F.arrive && t < F.arrive[u.id] + (ARRIVE.jellies || { len: 0 }).len ? v.jlAr : null, dz = v.dazeT != null && t >= v.dazeT && !v.rise, red = typeof Settings !== 'undefined' && Settings.motion === 'reduced'; if (!u.down) v.jlN = n; v.jlDz = clamp((v.jlDz || 0) + (dz ? dt : -dt) / 0.4, 0, 1);
  // something has gone into them: they're thrown out from round it, all alight
  let kick = null; if (v.hit && v.hit.t0 !== v.jlHt && t >= v.hit.t0) { v.jlHt = v.hit.t0; kick = { x: v.x - 6, z: 46 }; v.jlFl = t; }
  const fish = a == null && F.act && F.act.id === 'swfJelly' ? View.of(F.act.actor) : null, fz = fish ? t - F.act.t0 - (F.act.sf || {}).go : -9; const steps = Math.max(1, Math.ceil(dt / 0.02)), aim = v.jlAim = clamp((v.jlAim || 0) + (v.p && v.jlOp > 0.4 ? dt : -dt) / 0.25, 0, 1);
  for (let i = 0; i < JLY_N; i++) {
    const b = M[i], H = JLY_B[i], gone = i < JLY_N - Math.max(1, n); if (gone && b.dead == null) { b.dead = t; b.vz += 26; } if (!gone) b.dead = null;
    let W = a ? jlyWant(v, i, t, a, n) : Object.assign(jlySpot(v, i, t), { w: 2.3 }); if (arr != null) W = jlyRise(v, i, arr, W) || W;
    if (u.down && v.jlDn != null) { const s = v.jlDn - 0.12 * (JLY_N - 1 - i) * (n > 1 ? 1 : 0); W = s < 0 ? { x: b.x, g: b.g, z: Math.max(40, b.z) + 4, w: 3 } : { x: b.x + 30 * Math.sin(i + 1), g: b.g - 14, z: b.z + 70, w: 2, rate: 1.4, lit: s < 0.14 ? 2 : 1 }; b.rail = 0; }
    if (b.dead != null) { const s = t - b.dead; W = { x: b.x + 8 * Math.sin(t * 2 + i), g: b.g, z: b.z + 40, w: 1.3, c: s < 0.12 ? 1 : 0.2, lit: s < 0.14 ? 2 : s < 0.5 ? 1 : 0 }; }
    if (v.jlDz > 0 && b.dead == null && !u.down) { const k = smooth(v.jlDz); W.z = lerp(W.z, 19 + 9 * hash2(i, 7, 4), k); W.x = lerp(W.x, u.x - H.x * 1.25, k); W.g = lerp(W.g, u.y + H.g * 0.7, k); W.c = -0.7 * k; W.lit = Math.floor(t * 1.6 + i * 0.37) % 3 ? 0 : 1; W.w = 3.4; }
    if (aim > 0 && !a) { W.x += 7 * aim; W.c = 0.55 * aim + 0.12 * Math.sin(t * 5 + i); }
    // its own time: shut, quick, and open, slow. It goes somewhere on the shut
    b.ph += dt * (W.rate || (0.46 + 0.16 * hash2(i, 1, 9))) * (red ? 0.6 : 1); const cy = b.ph % 1, own = cy < 0.2 ? smooth(cy / 0.2) : 1 - smooth((cy - 0.2) / 0.62), thr = cy > 0.06 && cy < 0.42 ? 1.7 : 0.62, w = (W.w || 2.3) + ((W.w || 2.3) < 3 && b.dead == null ? clamp((Math.hypot(W.x - b.x, W.z - b.z) - 24) / 26, 0, 2.6) : 0), k = w > 12 ? 1 : thr; b.c += ((W.c != null ? W.c : own * 0.95 - 0.1) - b.c) * Math.min(1, dt * (W.c != null ? 40 : 14));
    if (kick) { const dx = b.x - kick.x, dz2 = b.z - kick.z, d = Math.hypot(dx, dz2) || 1, p = (150 - 90 * v.jlDz) * clamp(1 - d / 110, 0.16, 1); b.vx += dx / d * p + 26; b.vz += dz2 / d * p * (dz2 < 0 ? 0.3 : 0.8); b.vg += (hash2(i, 9, 3) - 0.5) * 40; const m = Math.hypot(b.vx, b.vz); if (m > 190) { b.vx *= 190 / m; b.vz *= 190 / m; } }
    if (fish && fz > 0 && fz < 0.6 && b.dead == null) { const dx = b.x - fish.x, dz2 = b.z - 60, d = Math.hypot(dx, dz2); if (d < 58) { b.vx += (dx < 0 ? -1 : 1) * 700 * dt - 900 * dt; b.vz += (dz2 < 0 ? -1 : 1) * 900 * dt; b.hot = t; } }
    const h = dt / steps; for (let j = 0; j < steps; j++) { const dm = 2 * w * k * (w > 12 ? 1 : 0.8); b.vx += ((W.x - b.x) * w * w * k * k - b.vx * dm) * h; b.vg += ((W.g - b.g) * w * w * k * k - b.vg * dm) * h; b.vz += ((W.z + (w > 12 ? 0 : 4 * own) - b.z) * w * w * k * k - b.vz * dm) * h; b.x += b.vx * h; b.g += b.vg * h; b.z += b.vz * h; }
    // which way up: it leans into where it's going, and its threads are left behind
    const want = W.a != null ? W.a : clamp((H.a * -0.6) + b.vx * 0.3, -58, 58), da = ((want - b.a) % 360 + 540) % 360 - 180; b.a += da * Math.min(1, dt * (W.stiff ? 13 : W.a != null ? 16 : 5)); const side = b.vx * Math.cos(b.a * D2R) - b.vz * Math.sin(b.a * D2R) * -1; b.tr += (clamp(-side * 0.028, -3, 3) - b.tr) * Math.min(1, dt * 7);
    b.lit = b.hot != null && t - b.hot < 0.16 || v.jlFl != null && t - v.jlFl < 0.09 && b.dead == null ? 2 : W.lit != null ? W.lit : 1; b.rail = W.rail != null ? W.rail : b.rail && arr != null ? b.rail : 0;
    b.al = b.dead != null ? 1 - clamp((t - b.dead - 0.45) / 0.9, 0, 1) : u.down && v.jlDn != null ? 1 - clamp((v.jlDn - 1.3 - 0.1 * (JLY_N - 1 - i)) / 0.9, 0, 1) : 1; if (gone && b.al <= 0) b.al = 0; if (arr != null && W.al != null) b.al = W.al;
  }
}
// they come up out of the sea behind the rail, one after another, and over it. s: seconds since they were due
function jlyRise(v, i, s, W) { const o = (i * 4) % 9, q = s - 0.12 - 0.16 * o, x = 276 + ((i * 5) % 9) * 21; if (q < 0) return { x, g: 200, z: -34, w: 30, al: 0, rail: 1, lit: 1 }; if (q < 0.9) return { x, g: 200, z: 40 + 16 * hash2(i, 3, 3), w: 4.4, rate: 1.7, rail: 1, al: 1, lit: q < 0.12 ? 2 : 1 }; return Object.assign({}, W, { w: 4.2, rate: 1.5, rail: 0, al: 1 }); }

// the pictures, one each: painted again when something about it has changed, a few of them a frame
const JLY_POOL = new Map();
function jlyPool(r, k, lit) { const id = Math.round(r) + ',' + k + ',' + lit; let c = JLY_POOL.get(id); if (c) return c; const w = Math.round(r * 2.1), h = Math.max(3, Math.round(r * 0.5)), T = [['#4c74d0', '#3450a8'], ['#7858c4', '#503c98'], ['#304c94', '#243878']][k]; c = document.createElement('canvas'); c.width = w * 2 + 1; c.height = h * 2 + 1; const g = c.getContext('2d'); for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++) { const d = Math.hypot(x / w, y / h); if (d > 1 || (d > 0.5 ? (x + y * 2) & 3 : (x + y) & 1)) continue; g.fillStyle = T[d > 0.5 ? 1 : 0]; g.fillRect(x + w, y + h, 1, 1); } JLY_POOL.set(id, c); return c; }
function jlyPut(v, i, q, t) {
  const b = v.jlM && v.jlM[i], H = JLY_B[i]; if (!b || v.jlF !== View.F || !(b.al > 0)) return; const st = b.st, near = v.jlBusy, gap = near ? 0.03 : 0.07, c = Math.round(b.c * 5) / 5, A = Math.round(b.a / 9) * 9, tr = Math.round(b.tr * 1.5) / 1.5, ph = Math.floor(b.ph * 7 + i) % 4, key = [c, A, tr, b.lit, ph].join();
  if (st.jk !== key && (!st.c || t - st.jt > gap || t < st.jt || b.lit !== st.jl)) { const m = Math.ceil(H.r * 3.4) + 4; prBegin(-m, -m, m, m); jlyOne(0, 0, H.r, A, H.k, H.s, c, tr, b.lit, ph); sprKeep(st, true, null, '#e8fcff'); st.jk = key; st.jt = t; st.jl = b.lit; }
  const x = Math.round(b.x), y = Math.round(b.g - b.z), a0 = q.globalAlpha, red = b.al < 1; q.save(); if (b.rail) { const ry = swfRail(b.x); q.beginPath(); q.rect(-40, -200, AW + 80, 200 + ry); q.clip(); }
  if (!b.rail && b.lit && b.g > 206) { const P = jlyPool(H.r, H.k, 1); q.globalAlpha = a0 * b.al * (b.lit > 1 ? 0.46 : 0.34) * clamp(1.2 - b.z / 150, 0.15, 1); q.drawImage(P, x - (P.width >> 1), Math.round(b.g) - (P.height >> 1)); q.globalAlpha = a0; }
  sprDraw(q, st, x, y, { alpha: red ? b.al : H.k === 2 ? 0.9 : 1 }); q.restore();
}
a5Art('jellies', JLY_POSES, jlyDraw, { rim: '#e8fcff', dark: true, piv: 40, hitY: 60, stride: 60, smooth: { hold: { drop: 0.5 } },
  live() {},
  state(v, p, t, a) {
    for (let i = 0; i < JLY_N; i++) sfkProp(v, '!jly' + i, () => (v.jlM && v.jlM[i] ? v.jlM[i].g + (JLY_B[i].k === 2 ? -0.5 : 0.5) : 0), (q, T) => { jlyPut(v, i, q, T); });
    v.shK = 0; v.stir = null; v.jlOp = p.op || 0; v.jlBusy = a && !a.done ? 1 : 0;
    // (the unit goes from one end to the other; the picture of where it is follows)
    if (!a && !v.u.down) { v.jlX = v.jlX == null || v.jlXF !== View.F ? v.x : lerp(v.jlX, v.x, Math.min(1, clamp(t - (v.jlXT ?? t), 0, 0.1) * 3)); v.jlY = v.jlY == null || v.jlXF !== View.F ? v.y : lerp(v.jlY, v.y, Math.min(1, clamp(t - (v.jlXT ?? t), 0, 0.1) * 3)); if (Math.abs(v.jlX - v.x) > 1) v.x = Math.round(v.jlX); if (Math.abs(v.jlY - v.y) > 1) v.y = Math.round(v.jlY); } else { v.jlX = v.x; v.jlY = v.y; } v.jlXT = t; v.jlXF = View.F;
    if (!v.u.down) v.jlDn = null; const ar = View.F && View.F.arrive ? View.F.arrive[v.u.id] : null; v.jlAr = ar != null && !a && t < ar + 4 ? t - ar : null; jlyFly(v, t, a);
  },
  art: { tall: 96, wide: 96, front: 40, mass: 0.4, camTall: 118, face: { x: 14, y: -50 }, hitX: 0, hurt: (h, p) => p } });
{ const d0 = ART.jellies.draw; ART.jellies.draw = function (p, st, d) { const r = d0.call(this, p, st, d); if (st.a5V) st.w = 0; return r; }; }
