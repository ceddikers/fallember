'use strict';
// THE COAL TOAD'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: coaltoad-moves.js; body: coaltoad.js).
//
// Two things are its own: the tongue, one thick wet band right across the stage that sticks, stretches and hauls; and what comes
// out of its mouth, which is whatever went in: a long roll of fire, a rock with the heat still in its cracks, lumps of ash that
// burst grey, a friend.

const TDF_T = ['#2a080a', '#8e2a26', '#cc5440', '#ffa88a'], TDF_ASH = ['#968a86', '#665c5c', '#3c3436'], TDF_SMOKE = ['#6a5c58', '#463a3a', '#2a2226'], TDF_ROCK = ['#0a0808', '#241b1d', '#4a3a38', '#8a7066'], TDF_COAL = ['#1a0c0a', '#6a2010', '#c84a12', '#ff9a38'], TDF_HOT = ['#ffffff', '#ffc450', '#f07818'];

// ---------------------------------------------------------------- where it is
// the body as it stands on the screen now (the pose last drawn), and a point of it
const toadNow = v => { const p = v.toadP || TOAD_POSES.idle, d = View.dirOf(v.u), G = toadRig(p); return { G, p, d, at: q => ({ x: v.x + d * q.x, y: v.y + q.y }) }; };
const toadMouth = v => { const N = toadNow(v); return N.at(ntOff(N.G.lips, -5, -1)); };
// a point of it at T in this move, from the key poses
function toadAt(a, T, pick) {
  const p = poseAt(actionKeys(a), TOAD_POSES, 'idle', T), P = pick(toadRig(p)), S = View.strikeAt(a), d = View.dirOf(a.actor), fy = lerp(a.actor.y, S.y, p.adv || 0);
  return { x: lerp(a.actor.x, S.x, p.adv || 0) + d * P.x, y: fy + P.y, fy };
}

// ---------------------------------------------------------------- the friend, on their way somewhere
// K: their own art's poses on the action's clock. P(t) -> { x, y, fy, an, s, flip }. Drawn in the row with everybody else
const TOAD_PAL = {
  whelp: { air: 'ewAir', lunge: 'ewLunge', bite: 'ewBite', biteF: 'ewBiteF', shake: 'ewShake', turn: 'ewTurn', trot: 'ewTrotHome' },
  jackal: { air: 'ajDart1', lunge: 'ajDart2', bite: 'ajNip', biteF: 'ajNipF', shake: 'ajTrA', turn: 'ajTurn', trot: 'ajLopeHome' },
};
function toadPalProp(V, kind, K, P, t0, t1, dir) {
  const A = ART[KITS[kind].art], st = {}; K = K.map(k => ({ t: k[0], pose: A.poses[k[1]] ? k[1] : A.rest, in: k[2] || 0, ease: k[3] })); (V.props || (V.props = [])).push({ F: V.F, t0, t1, y: t => (P(t) || { fy: 0 }).fy, draw(q, t) {
    const o = P(t); if (!o) return; const p = Object.assign({ q: t, breath: 0 }, poseAt(K, A.poses, A.rest, t)); p.adv = p.bx = p.rise = 0; p.q = t;
    if (o.run) p.gal = (t * 3.2) % 1; A.draw(p, st, {}); const h = clamp((o.fy - o.y) / 70, 0, 1);
    A1FX.al(q, 0.42 - 0.25 * h); q.fillStyle = '#08060a'; q.fillRect(Math.round(o.x - 15 + 6 * h), Math.round(o.fy), Math.round(30 - 12 * h), 2); q.globalAlpha = 1;
    q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(o.x), Math.round(o.y)); q.scale((o.flip ? -1 : 1) * (dir < 0 ? 1 : -1) * (o.s || 1), o.s || 1); if (o.an) { q.translate(0, -24); q.rotate(o.an * D2R); q.translate(0, 24); } q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore();
  } });
}

// ---------------------------------------------------------------- the pieces
// THE TONGUE: from A to B with a sag in it, thickest at the root, a broad wet pad at the end. e.P(t) -> { A, B, sag, pad, w } or null
FX_KINDS.toadTongue = (q, e, u, dt, t) => {
  const o = e.P(t); if (!o) return; const { A, B } = o, L = Math.max(4, Math.hypot(B.x - A.x, B.y - A.y)), n = Math.ceil(L / 1.5), w = o.w == null ? 1 : o.w, hum = o.hum ? Math.sin(t * 90) * o.hum : 0, pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n; pts.push({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) + Math.sin(Math.PI * k) * ((o.sag || 0) + hum) + (o.wave || 0) * Math.sin(k * 9 - t * 30) * k * (1 - k) * 4, r: (lerp(4.4, 2.5, Math.min(1, k * 1.6)) + (k > 0.9 ? (o.pad == null ? 2.6 : o.pad) * smooth((k - 0.9) / 0.07) : 0)) * w }); }
  const pass = (g, c, dy) => { q.fillStyle = c; for (const p of pts) { const r = p.r + g; if (r < 0.5) continue; q.fillRect(Math.round(p.x - 1), Math.round(p.y - r + dy), 2, Math.max(1, Math.round(r * 2))); } };
  pass(1, TDF_T[0], 0); pass(0, TDF_T[1], 0); pass(-1, TDF_T[2], -0.6); q.fillStyle = TDF_T[3]; for (let i = 0; i < pts.length; i++) { const p = pts[i]; if ((Math.floor(i / 5) + Math.floor(t * 20)) % 4) q.fillRect(Math.round(p.x), Math.round(p.y - p.r + 1.4), 2, 1); }
  const b = pts[n], R = b.r + 1; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x * 0.9, y) / R; if (d <= 1) { q.fillStyle = d > 0.82 ? TDF_T[0] : y < -R * 0.3 ? TDF_T[3] : d > 0.55 ? TDF_T[1] : TDF_T[2]; q.fillRect(Math.round(b.x + x), Math.round(b.y + y), 1, 1); } }
};
// THE BELCH: one long body of fire that comes out narrow, rolls, and opens on whoever it reaches. e.A() its root now, e.B() where it's going
FX_KINDS.toadBreath = (q, e, u, dt, t) => {
  const A = e.A(), B = e.B(), f = easeOut(clamp(dt / e.D, 0, 1)), b = smooth(clamp((dt - e.hold) / 0.3, 0, 1)), S = [], L = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(6, Math.ceil(L / 8));
  for (let i = 0; i <= n; i++) { const k = i / n; if (k > f || k < b) continue; const roll = Math.sin(k * 11 - t * 26), r = (lerp(6, 20, Math.pow(k, 0.7)) + 2.6 * roll) * (k > f - 0.12 ? 1.15 : 1); S.push([lerp(A.x, B.x, k), lerp(A.y, B.y, k) - 6 * Math.sin(Math.PI * k) + 4 * Math.sin(k * 8 - t * 21) * k, r, 0.98 - 0.2 * k + 0.12 * roll - 0.3 * b]); }
  if (f > 0.9) for (let i = 0; i < 5; i++) { const g = (dt - e.D * 0.9) * (70 + 40 * hash2(i, 1, e.seed)), an = -0.3 - i * 0.62; S.push([B.x - e.dir * Math.cos(an) * g * 0.8, B.y + Math.sin(an) * g * 0.8, 15 - 10 * u, 0.85 - 0.5 * u]); }
  bzBlaze(q, S, { t, lick: 13, seed: e.seed, cut: clamp((dt - e.hold) / 0.42, 0, 1) * 0.75, wind: -e.dir * 0.35, big: true });
};
// a burst of fire where it lands, opening out and going up
FX_KINDS.toadBlast = (q, e, u, dt, t) => { const k = easeOut(u), S = [[e.x, e.y - 18 * u * u, e.r * (0.8 + 0.5 * k), 0.95 - 0.5 * u]]; for (let i = 0; i < 5; i++) { const an = i / 5 * TAU + e.seed, r = e.r * 0.62 * k; S.push([e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.7 - 20 * u * u, e.r * (0.75 - 0.1 * u), 0.82 - 0.4 * u]); } bzBlaze(q, S, { t, lick: 12, seed: e.seed, cut: smooth(clamp(u * 1.5 - 0.5, 0, 1)) * 0.9, big: true }); };
// a rock: turned by an, its cracks still hot
function toadRockAt(q, x, y, r, an, hot, s = 3) {
  const R = Math.ceil(r * 1.25), c = Math.cos(an), n = Math.sin(an);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const u = i * c + j * n, v = j * c - i * n, a = Math.atan2(v, u), e = Math.hypot(u, v) / (r * (0.84 + 0.3 * hash2(Math.floor((a + 3.2) * 1.45), 2, s))); if (e > 1) continue;
    const cr = Math.min(Math.abs(v - u * 0.5 + Math.sin(u * 0.7) * 1.5), Math.abs(u + v * 0.35 - r * 0.2 + Math.sin(v * 0.8))); let C;
    if (e > 0.86) C = TDF_ROCK[0]; else if (cr < 0.8 && hot > 0.05) C = hot > 0.66 ? '#ffc450' : hot > 0.33 ? '#f07818' : '#a83408'; else { const l = -(i * 0.5 + j) / r; C = TDF_ROCK[l > 0.35 ? 3 : l > -0.25 ? 2 : 1]; }
    q.fillStyle = C; q.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
  }
}
// a rock on its way. e.P(t) -> { x, y, an, hot, fy } or null; fast ones pull the air out behind them
FX_KINDS.toadRockFly = (q, e, u, dt, t) => {
  const p = e.P(t); if (!p) return;
  if (e.fast) for (let i = 9; i >= 1; i--) { const g = e.P(t - i * 0.012); if (!g) continue; const k = 1 - i / 10, r = 9 * k; A1FX.puff(q, g.x, g.y, r, 1 - k, i < 4 ? ['#fff2b8', '#ffc450', '#f07818'] : ['#f07818', '#a83408', '#4c1206'], i, 0.9); }
  if (p.fy != null) { A1FX.al(q, 0.4); q.fillStyle = '#08060a'; q.fillRect(Math.round(p.x - 8), Math.round(p.fy), 16, 2); q.globalAlpha = 1; }
  toadRockAt(q, p.x, p.y, e.r || 9, p.an || 0, p.hot == null ? 0.8 : p.hot);
};
// a lump of ash: a torn grey ball with an ember in it, and what it sheds. e.P(t)
FX_KINDS.toadLump = (q, e, u, dt, t) => {
  for (let i = 18; i >= 0; i--) { const T = t - i * 0.011; if (T < e.t0) continue; const p = e.P(T); if (!p || p.y < -40) continue; krCloud(q, p.x + (i ? (hash2(i, Math.floor(T * 20), 4) - 0.5) * 5 : 0), p.y, (e.r || 11) * (i ? 0.95 - i * 0.028 : 1), i / 20 * 0.9, i < 1 ? ['#b8aca8', '#746a68', '#3c3436'] : TDF_ASH, e.seed + (i >> 1), T); }
  const p = e.P(t); if (p && p.y > -40) for (let i = 0; i < 5; i++) A1FX.px(q, p.x + (hash2(i, 1, e.seed) - 0.5) * 11, p.y + (hash2(i, 2, e.seed) - 0.5) * 9, i & 1 ? '#f07818' : '#ffc450');
};
// ash coming down all round after one has burst
FX_KINDS.toadSift = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const H = j => hash2(i, j, e.seed), an = H(1) * TAU, r = e.r * easeOut(Math.min(1, dt / 0.4)) * Math.sqrt(H(2)), x = e.x + Math.cos(an) * r * 1.5 + Math.sin(dt * 3 + i) * 3, y = e.y + Math.sin(an) * r * 0.7 - 10 * Math.min(1, dt * 4) + (14 + 22 * H(3)) * dt * dt * 1.4; if (y > e.fy + 4 * H(5) || H(4) < u * 1.2 - 0.2) continue; A1FX.px(q, x, y, TDF_ASH[i % 3]); if (H(6) < 0.4) A1FX.px(q, x + 1, y, TDF_ASH[1]); } };
// all the ash in the air, drawn in to its mouth: long thin grey threads that curl round and go in together
FX_KINDS.toadDraw = (q, e, u, dt, t) => {
  const M = e.M(); for (let i = 0; i < 84; i++) {
    const H = j => hash2(i, j, 8), T = 0.42 + 0.3 * H(1), s = (dt - H(2) * (e.life - T)) / T; if (s <= 0 || s >= 1) continue; const an = (-150 + 210 * H(3)) * D2R, R = 70 + 110 * H(4), at = k => { const g = 1 - Math.pow(clamp(k, 0, 1), 1.8), w = an + (1 - g) * 1.1 * (H(5) < 0.5 ? 1 : -1); return { x: M.x + e.dir * Math.cos(w) * R * g, y: M.y + Math.sin(w) * R * 0.62 * g }; };
    let a = at(s); for (let j = 1; j < 9; j++) { const b = at(s - j * 0.022); A1FX.ln(q, a.x, a.y, b.x, b.y, j < 3 ? '#8f8480' : j < 6 ? '#645a5a' : '#423a3c', clamp(s * 5, 0, 1) * (1 - j / 11), s > 0.4 && j < 5 ? 2 : 1); a = b; }
    // (every fourth is a whole puff of it)
    if (i % 4 === 0) { const c = at(s); krCloud(q, c.x, c.y, 10 - 5 * s, 0.75 - 0.6 * Math.min(1, s * 1.6), TDF_ASH, i + 2, dt); }
  }
};
// a ring of smoke: thick, turning through itself. e.P(dt) -> { x, y, r, sq, k }
FX_KINDS.toadRing = (q, e, u, dt, t) => {
  const p = e.P(dt); if (!p || p.r < 1) return; const n = Math.max(14, Math.round(p.r * 4)); for (let i = 0; i < n; i++) { const a = i / n * TAU, x = p.x + Math.cos(a) * p.r * p.sq, y = p.y + Math.sin(a) * p.r, w = 1.4 + p.r * 0.16 + 0.7 * Math.sin(a * 3 + t * 5); for (let j = -2; j <= 2; j++) { if (Math.abs(j) > w || hash2(i, j + 3, e.seed) < p.k * 1.3 - 0.2) continue; A1FX.px(q, x + Math.cos(a) * j * 0.7, y + Math.sin(a) * j, j < 0 ? '#8a7e7c' : j ? '#544a4c' : '#b8aca8'); } }
};
// the bite out of the ground: a pit, its rim broken, the heat of the hill showing in it until it cools
FX_KINDS.toadPit = (q, e, u, dt) => { const R = e.r, hot = 1 - clamp(dt / 2.2, 0, 1), end = clamp(u * 5 - 4, 0, 1); for (let y = -R * 0.4; y <= R * 0.4; y++) for (let x = -R; x <= R; x++) { const an = Math.atan2(y / 0.4, x), d = Math.hypot(x, y / 0.4) / (R * (0.75 + 0.3 * hash2(Math.floor(an * 2.4 + 9), 1, e.seed))), n = hash2(Math.round(x), Math.round(y), 5); if (d > 1 || n < end) continue; q.fillStyle = d > 0.82 ? (y > 0 ? '#6c5850' : '#130e10') : hot > 0.06 && n < hot * 0.9 - d * 0.4 ? (hot > 0.6 ? '#f07818' : '#a83408') : '#0a0708'; q.fillRect(Math.round(e.x + x), Math.round(e.y + y), 1, 1); } };
// the floor broken under its weight: cracks running out, lit from below, going dark from their ends in
FX_KINDS.toadCrack = (q, e, u, dt) => {
  if (!e.L) { e.L = []; for (let i = 0; i < 11; i++) { let a = i / 11 * TAU + (hash2(i, 1, e.seed) - 0.5) * 0.5, x = Math.cos(a) * e.r * 0.28, y = Math.sin(a) * e.r * 0.1, d = 0.28; for (let j = 0; j < 5; j++) { a += (hash2(i, j + 4, e.seed) - 0.5) * 0.9; const l = e.r * (0.1 + 0.12 * hash2(i, j, e.seed + 2)), X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l * 0.36; e.L.push([x, y, X, Y, d, j]); x = X; y = Y; d += l / e.r; } } }
  const g = clamp(dt / 0.09, 0, 1) * 1.4, hot = 1 - clamp(dt / 1.7, 0, 1), end = clamp(u * 4 - 3, 0, 1); for (const [x, y, X, Y, d, j] of e.L) { if (d > g || hash2(Math.round(x), Math.round(y), 7) < end) continue; const h = hot - d * 0.45; A1FX.ln(q, e.x + x, e.y + y + 1, e.x + X, e.y + Y + 1, '#070506', 1, j < 2 ? 2 : 1); A1FX.ln(q, e.x + x, e.y + y, e.x + X, e.y + Y, h > 0.5 ? '#ffc450' : h > 0.25 ? '#f07818' : h > 0.02 ? '#a83408' : '#130e10', 1, 1); }
};
// its shadow, with it somewhere above: soft at the edge while it's high, hard and black as it comes
FX_KINDS.toadShadow = (q, e, u, dt, t) => { const p = e.P(t); if (!p) return; const W = Math.round(p.w), H = Math.max(2, Math.round(p.w * 0.2)); q.fillStyle = '#050307'; for (let y = -H; y <= H; y++) { const hw = W * Math.sqrt(1 - (y / H) ** 2); for (let x = -Math.round(hw); x <= hw; x++) { const d = Math.hypot(x / W, y / H); if (d > p.k && (Math.round(p.x + x) + Math.round(p.y + y)) & 1) continue; q.globalAlpha = p.a; q.fillRect(Math.round(p.x + x), Math.round(p.y + y), 1, 1); } } q.globalAlpha = 1; };
// the light of its throat on the ground in front of it
FX_KINDS.toadGlow = (q, e, u, dt, t) => {
  const v = e.v, p = v.toadP; if (!p || v.u.down || !v.p || p.air > 60 || p.bur > 0.5) return; const N = toadNow(v), c = N.at(N.G.T), k = clamp(0.3 + 0.7 * p.bag, 0, 1) * (p.wh === 3 ? 0.35 : p.wh === 2 ? 0.6 : 1) * (v.alpha == null ? 1 : v.alpha) / (1 + p.air * 0.06), W = 34 + 26 * k, H = 7 + 4 * k;
  for (let y = -H; y <= H; y++) for (let x = -W; x <= W; x++) { const d = Math.hypot(x / W, y / H); if (d > 1 || (d > 0.62 && (Math.round(x) + Math.round(y)) & 1)) continue; q.globalAlpha = (d < 0.35 ? 0.3 : d < 0.62 ? 0.2 : 0.15) * k; q.fillStyle = d < 0.35 ? '#ffc450' : '#f07818'; q.fillRect(Math.round(c.x + N.d * 12 + x), Math.round(v.u.y + 3 + y), 1, 1); } q.globalAlpha = 1;
};
// grooves its feet leave when it's thrown back
FX_KINDS.toadSkid = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.2, 0, 1)), end = clamp(u * 3 - 2, 0, 1); for (const [o, y] of [[0, 1], [-24, 0], [46, -3]]) for (let i = 0; i < 26 * k; i++) { if (hash2(i, o + 30, 3) < end) continue; A1FX.px(q, e.x + e.dir * (o - i), e.y + y, '#0a0708'); A1FX.px(q, e.x + e.dir * (o - i), e.y + y + 1, i < 8 && dt < 0.5 ? '#a83408' : '#241b1d'); } };

// ---------------------------------------------------------------- its moves
ART.coaltoad.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, u = a.actor, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14, d = 0) => { V.shake = { t0, amp, dir: d, len }; }, light = (x, y, r, T, A, life, col = [255, 150, 70]) => V.lights.push({ x, y, r, col, a: A, t0: T, life });
  const tv = b => V.of(b.tgt || a.target), mid = v => ({ x: v.u.x, y: v.u.y - 28 }), mouth = () => toadMouth(av), sd = i => (Math.floor(T0 * 17) + i) & 63, dodged = b => b.key === 'dodge' && b.grade && b.grade !== 'miss';
  // the tongue, out along K: [time, how far 0..1], to wherever to(t) says
  const tongue = (K, to, o = {}) => Fx.kind('toadTongue', { P: s => { if (s < K[0][0] || s > K[K.length - 1][0]) return null; let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const k = lerp(K[i][1], K[i + 1][1], smooth((s - K[i][0]) / (K[i + 1][0] - K[i][0]))), A = mouth(), B = to(s); return { A, B: { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) }, sag: (o.sag ? o.sag(s) : 10) * k, pad: 2.8, hum: o.hum ? o.hum(s) : 0, wave: o.wave ? o.wave(s) : 0 }; }, t0: K[0][0], life: K[K.length - 1][0] - K[0][0] + 0.02 });
  const gulp = T => { if (due('gu' + T, T0 + T)) { play('toadGulp', T0 + T); light(av.x + dir * 30, u.y - 18, 80, T0 + T, 0.35, 0.5); } };
  const slam = (x, y, T, k) => { Fx.kind('toadCrack', { x, y: y + 2, r: 46 * k, t0: T, life: 7, floor: true, seed: sd(3) }); Fx.kind('krFloorRing', { x, y: y + 1, r: 34 * k, t0: T, life: 0.42, floor: true, seed: 5 }); for (const s of [1, -1]) Fx.dust({ x: x + s * 14, y, dir: s, n: Math.round(8 * k), t0: T }); Fx.kind('syChips', { x, y: y - 4, fy: y, n: Math.round(12 * k), sp: 150 * k, up: 170 * k, T: TDF_ROCK, t0: T, life: 1.5, big: 1.2, w: 50 * k, seed: sd(4) }); for (const s of [1, -1]) Fx.kind('krSmoke', { x: x + s * 34 * k, y: y - 7, r: 10 * k, t0: T + 0.03, life: 0.8, seed: sd(s + 9) }); light(x, y - 8, 120 * k, T, 0.4, 0.4); shake(T, 4.4 * k, 0.3); };

  if (id === 'toadLick') {
    const h = a.toadFire, P = h ? { x: h.x, y: h.y } : { x: u.x + dir * 90, y: u.y };
    if (due('ou', T0 + 0.58)) {
      play('toadLash', T0 + 0.6); const sw = s => -dir * 20 * smooth(clamp((s - T0 - 0.74) / 0.22, 0, 1)), B = s => ({ x: P.x + dir * 12 + sw(s), y: P.y - 2 + 2 * Math.sin((s - T0) * 22) });
      tongue([[T0 + 0.58, 0], [T0 + 0.74, 1], [T0 + 0.98, 1], [T0 + 1.18, 0]], B, { sag: s => s < T0 + 0.74 ? -8 : 10 });
      // (the fire goes home on the end of it)
      const t1 = T0 + 0.8, t2 = T0 + 1.18; Fx.kind('toadCarry', { P: s => { const k = smooth(clamp((s - T0 - 0.98) / 0.2, 0, 1)), A = mouth(), b = B(s); return { x: lerp(b.x, A.x, k), y: lerp(b.y, A.y, k) - 5 * (1 - k), r: lerp(5, 13, clamp((s - t1) / 0.15, 0, 1)) * (1 - 0.35 * k) }; }, t0: t1, life: t2 - t1, seed: sd(1) });
    }
    if (due('wi', T0 + 0.78)) { play('toadWipe', T0 + 0.78); Fx.sparks({ x: P.x, y: P.y - 4, dx: dir, dy: -0.8, n: 10, speed: 110, t0: T0 + 0.82, tones: TDF_HOT }); } gulp(1.2);
  }
  if (id === 'toadRock') {
    const X = toadAt(a, T0 + 0.66, G => G.lips), px = X.x + dir * 2;
    if (due('ch', T0 + 0.64)) { play('toadCrunch', T0 + 0.64); Fx.kind('syChips', { x: px, y: u.y - 3, fy: u.y, n: 9, sp: 90, up: 120, T: TDF_ROCK, t0: T0 + 0.64, life: 1.2, seed: sd(1) }); Fx.dust({ x: px, y: u.y, dir, n: 5, t0: T0 + 0.64 }); Fx.kind('toadCrack', { x: px, y: u.y + 2, r: 26, t0: T0 + 0.64, life: 5, floor: true, seed: sd(2) }); shake(T0 + 0.64, 2.2); }
    if (due('tu', T0 + 0.92)) play('toadGrind', T0 + 0.84);
    if (due('te', T0 + 1.1)) {
      play('toadCrunch', T0 + 1.12, { i: 1 }); Fx.kind('toadPit', { x: px, y: u.y + 2, r: 17, t0: T0 + 1.12, life: 8, floor: true, seed: sd(3) }); Fx.kind('syChips', { x: px, y: u.y - 4, fy: u.y, n: 14, sp: 130, up: 180, T: TDF_ROCK, t0: T0 + 1.12, life: 1.4, big: 1.2, seed: sd(4) }); light(px, u.y - 4, 70, T0 + 1.12, 0.4, 0.6); shake(T0 + 1.12, 2.6);
      Fx.kind('toadRockFly', { P: s => { const k = s - T0, m = mouth(); if (k < 1.32) return { x: m.x + dir * 3, y: m.y, an: 0.3, hot: 0.9 }; if (k > 1.52) return null; const z = (k - 1.32) / 0.2; return { x: m.x + dir * 3 * (1 - z), y: m.y - 44 * z * (1 - z) * 2 + 2 * z, an: 0.3 + 4.4 * z, hot: 0.85 }; }, r: 10, t0: T0 + 1.1, life: 0.44 });
    }
    gulp(1.54);
  }
  if (id === 'toadAsh') {
    if (due('bl', T0 + 0.24)) { play('toadPuff', T0 + 0.24); const p = toadAt(a, T0 + 0.35, G => G.lips); for (let i = 0; i < 3; i++) Fx.kind('krSmoke', { x: p.x + dir * (6 + 8 * i), y: p.y + 2, r: 4 + i, t0: T0 + 0.24 + 0.05 * i, life: 0.6, seed: sd(i) }); }
    if (due('dr', T0 + 0.6)) { play('toadSuck', T0 + 0.6, { d: 0.95 }); Fx.kind('toadDraw', { M: mouth, dir, t0: T0 + 0.6, life: 0.98 }); }
    gulp(1.62);
  }
  if (id === 'toadGulp' && a.toadPal) {
    const o = a.toadPal, ov = V.of(o), R = TOAD_PAL[o.kind] || TOAD_PAL.whelp; av.toadPalKind = o.kind;
    if (due('ou', T0 + 0.74)) {
      play('toadLash', T0 + 0.74); const M = { x: o.x, y: o.y - 24 }, t1 = T0 + 0.92, t2 = T0 + 1.2, k = s => Math.pow(clamp((s - t1) / (t2 - t1), 0, 1), 1.5), at = s => { const A = mouth(), z = k(s); return { x: lerp(M.x, A.x, z), y: lerp(M.y, A.y, z) - 16 * Math.sin(Math.PI * z) }; };
      tongue([[T0 + 0.74, 0], [T0 + 0.84, 1], [T0 + 0.92, 1], [t2, 1]], at, { sag: s => -6 + 10 * k(s), hum: s => s > T0 + 0.84 && s < t1 ? 2 : 0 });
      toadPalProp(V, o.kind, [[0, 'idle', 0], [t1 + 0.06, R.air, 0.06], [t2, R.air, 0]], s => { if (s < t1) return null; const z = k(s), q = at(s); return { x: q.x, y: q.y + 24 * (1 - 0.5 * z), fy: lerp(o.y, u.y + 2, z), s: 1 - 0.55 * smooth(clamp(z * 1.8 - 0.8, 0, 1)), an: dir * 26 * z }; }, t1, t2, V.dirOf(o));
      play('toadStick', T0 + 0.84); if (ov) ov.hit = { t0: T0 + 0.84, amp: 2, dir: -dir, fl: 0.2, hold: 0.02 };
    }
    if (due('gl', T0 + 1.2)) { shake(T0 + 1.2, 1.8); Fx.star({ x: mouth().x, y: mouth().y, t0: T0 + 1.2, size: 6 }); } gulp(1.2);
  }
  if (id === 'toadBelch') {
    if (due('sw', T0 + 0.2)) play('toadSwell', T0 + 0.2, { d: 0.9 });
    a.blows.forEach((b, i) => {
      const v = tv(b), L = b.L, S = L - 0.13; if (!v || !live(i)) return; if (i && due('sw' + i, S - 0.3)) play('toadSwell', S - 0.3, { d: 0.25 });
      if (due('be' + i, S)) {
        play('toadBelch', S, { i }); Fx.kind('toadBreath', { A: mouth, B: () => ({ x: v.u.x - dir * 4, y: v.u.y - 22 }), D: 0.14, hold: 0.4, dir, t0: S, life: 0.84, seed: sd(i + 1) }); light(lerp(av.x, v.u.x, 0.6), u.y - 20, 190, S, 0.3, 0.6); shake(S, 2.4, 0.4, dir);
        for (let j = 0; j < 4; j++) Fx.kind('krSmoke', { x: lerp(av.x + dir * 50, v.u.x, j / 3), y: u.y - 34 - 5 * j, r: 8 + 2 * j, t0: S + 0.36 + 0.05 * j, life: 0.9, seed: sd(j + 7) });
      }
      if (due('h' + i, L + 0.02)) { const out = dodged(b), x = v.u.x + (out ? dir * 34 : 0); Fx.kind('toadBlast', { x, y: v.u.y - 22, r: b.grade === 'clean' || out ? 17 : 25, t0: L, life: 0.6, seed: sd(i + 5) }); Fx.kind('krFloorRing', { x, y: v.u.y + 1, r: 22, t0: L, life: 0.36, floor: true, seed: 3 }); shake(L, 4, 0.26); }
    });
    const E = a.blows[a.blows.length - 1]; if (E && due('bu', E.L + 0.7)) { play('toadBurp', E.L + 0.7); toadPuffRing(V, av, E.L + 0.8, false); }
  }
  if (id === 'toadCannon' && a.blows[0]) {
    const b = a.blows[0], v = tv(b), L = b.L, S = L - 0.13; for (const [k, T] of [['f1', 0.22], ['f2', 0.7]]) if (due(k, T0 + T)) { play('toadStep', T0 + T); Fx.dust({ x: u.x + dir * (k === 'f1' ? 8 : 54), y: u.y, dir, n: 3, t0: T0 + T }); } if (due('sq', T0 + 0.9)) play('toadStrain', T0 + 0.9);
    if (v && live(0) && due('fi', S)) {
      const A = toadAt(a, S + 0.03, G => G.lips); play('toadCannon', S); Fx.kind('krRing', { x: A.x + dir * 6, y: A.y, r: 20, t0: S, life: 0.22, seed: 2 }); Fx.kind('toadBlast', { x: A.x + dir * 12, y: A.y, r: 13, t0: S, life: 0.36, seed: sd(1) }); Fx.kind('toadSkid', { x: u.x, y: u.y, dir, t0: S + 0.04, life: 5, floor: true }); for (let i = 0; i < 4; i++) Fx.kind('krSmoke', { x: A.x + dir * (4 + 11 * i), y: A.y - 2 * i, r: 9 - i, t0: S + 0.02 * i, life: 0.8, seed: sd(i + 3) });
      for (const x of [-30, 40]) Fx.dust({ x: u.x + dir * x, y: u.y, dir, n: 7, t0: S + 0.06 }); light(A.x, A.y, 110, S, 0.5, 0.3); shake(S, 3.4, 0.16, dir);
      Fx.kind('toadRockFly', { P: s => { if (s >= L && !dodged(b)) return null; const B = mid(v), k = (s - S) / (L - S), o = Math.max(0, k - 1), y = lerp(A.y, B.y, Math.min(1, k)) + 26 * o * o; return y > v.u.y - 4 ? null : { x: lerp(A.x, B.x - dir * 6, k), y, an: k * 5, hot: 0.95, fy: v.u.y }; }, fast: true, r: 10, t0: S, life: 0.5 });
    }
    if (v && live(0) && due('hi', L + 0.02)) {
      const out = dodged(b), T = out ? L + 0.13 : L, p = out ? { x: v.u.x + dir * 120, y: v.u.y - 8 } : mid(v); play('toadShatter', T); Fx.star({ x: p.x - dir * 6, y: p.y, t0: T, size: 13 }); Fx.kind('krRing', { x: p.x - dir * 6, y: p.y, r: 26, t0: T, life: 0.28, seed: 4 }); for (const s of [0, 1]) Fx.kind('syChips', { x: p.x, y: p.y, fy: v.u.y, n: 13, sp: s ? 90 : 200, up: s ? 210 : 110, dir: s ? 0 : dir, T: TDF_ROCK, t0: T, life: 1.8, big: s ? 1 : 1.9, seed: sd(s + 8) });
      for (let i = 0; i < 4; i++) Fx.kind('krSmoke', { x: p.x + (hash2(i, 1, 3) - 0.5) * 34, y: p.y + (hash2(i, 2, 3) - 0.5) * 20, r: 10, t0: T, life: 0.7, seed: sd(i) }); Fx.sparks({ x: p.x, y: p.y, dx: dir, dy: -0.5, n: 18, speed: 210, t0: T, tones: TDF_HOT }); shake(T, b.grade === 'clean' ? 4.5 : 7, 0.3, dir);
    }
    if (due('pe', L + 0.5)) play('toadHm', L + 0.6);
  }
  if (id === 'toadStack') {
    const C = [0.88, 1.48, 2.08]; if (due('up', T0 + 0.1)) play('toadSwell', T0 + 0.1, { d: 0.6 });
    a.blows.forEach((b, i) => {
      const v = tv(b), L = b.L, S = T0 + C[i], n = b.def.ash; if (!v || !live(i)) return;
      if (due('co' + n, S)) {
        play('toadCoughUp', S, { i }); const A = toadAt(a, S + 0.02, G => G.lips), B = () => ({ x: v.u.x, y: v.u.y - 34 }), top = -70; for (let j = 0; j < 5; j++) Fx.kind('krSmoke', { x: A.x + (hash2(j, 1, i) - 0.5) * 12, y: A.y - 9 * j, r: 8 - j * 0.6, t0: S + 0.02 * j, life: 0.7, seed: sd(j + i) }); Fx.sparks({ x: A.x, y: A.y, dx: 0, dy: -1, n: 8, speed: 150, t0: S, tones: TDF_HOT }); shake(S, 1.8);
        // (up off the top of the screen, and down on them)
        Fx.kind('toadLump', { P: s => { if (s > L) return null; const z = B(); if (s < S + 0.3) { const k = (s - S) / 0.3; return { x: lerp(A.x, lerp(A.x, z.x, 0.2), k), y: lerp(A.y, top, 1 - (1 - k) * (1 - k)) }; } if (s < L - 0.34) return { x: 0, y: -99 }; const k = (s - L + 0.34) / 0.34; return { x: lerp(lerp(A.x, z.x, 0.82), z.x, k), y: lerp(top, z.y, k * (0.55 + 0.45 * k)) }; }, r: 11, t0: S, life: L - S, seed: sd(i * 7) });
        Fx.kind('toadShadow', { P: s => { const k = clamp((s - L + 0.5) / 0.5, 0, 1); return k <= 0 ? null : { x: v.u.x, y: v.u.y + 1, w: 7 + 10 * k, k: k * 0.9, a: 0.7 * k }; }, t0: L - 0.5, life: 0.5, floor: true }); play('toadDrop', L - 0.34);
      }
      if (due('h' + i, L + 0.02)) {
        const x = v.u.x + (dodged(b) ? dir * 18 : 0), y = v.u.y - 32; play('toadAshHit', L, { i }); for (let j = 0; j < 7; j++) { const an = j / 7 * TAU; Fx.kind('toadBurst', { x, y, dx: Math.cos(an) * 25, dy: Math.sin(an) * 15, r: 11 + 4 * hash2(j, 1, i), t0: L + 0.01 * j, life: 0.75 + 0.3 * hash2(j, 2, i), seed: sd(j + i * 9) }); }
        Fx.kind('toadSift', { x, y, fy: v.u.y + 3, r: 34, n: 70, t0: L, life: 1.7, seed: sd(i) }); Fx.sparks({ x, y, dx: 0, dy: -0.4, n: 9, speed: 120, t0: L, tones: TDF_HOT }); shake(L, 3);
      }
    });
    const E = a.blows[a.blows.length - 1]; if (E && due('cg', E.L + 0.48)) { play('toadBurp', E.L + 0.48); const p = toadAt(a, E.L + 0.55, G => G.lips); for (let i = 0; i < 3; i++) Fx.kind('krSmoke', { x: p.x + dir * 6 * i, y: p.y, r: 5 + i, t0: E.L + 0.5 + 0.04 * i, life: 0.7, seed: sd(i) }); }
  }
  if (id === 'toadExpress' && a.blows[0]) {
    const b = a.blows[0], b2 = a.blows[1], v = tv(b), L = b.L, S = L - 0.2, g = a.toadG, o = g && g.pal != null ? V.F.units.find(q => q.id === g.pal) : null, kind = o ? o.kind : av.toadPalKind || 'whelp', R = TOAD_PAL[kind] || TOAD_PAL.whelp; av.toadPalKind = kind;
    if (due('sw', T0 + 0.2)) play('toadSwell', T0 + 0.2, { d: 0.8 });
    if (v && live(0) && due('fi', S)) {
      const A = toadAt(a, S + 0.04, G => G.lips), H = o ? { x: o.x, y: o.y } : { x: u.x, y: u.y }, L2 = b2 ? b2.L : L + 0.7, E = L2 + 1.2, D = () => ({ x: v.u.x - dir * 34, y: v.u.y + 2 }); play('toadSpit', S, { kind }); Fx.kind('krRing', { x: A.x + dir * 6, y: A.y, r: 18, t0: S, life: 0.22, seed: 2 }); Fx.kind('toadBlast', { x: A.x + dir * 10, y: A.y, r: 12, t0: S, life: 0.36, seed: sd(1) }); Fx.kind('toadSkid', { x: u.x, y: u.y, dir, t0: S + 0.04, life: 5, floor: true }); for (let i = 0; i < 5; i++) Fx.kind('krSmoke', { x: lerp(A.x, v.u.x, i / 6), y: A.y - 4, r: 8, t0: S + 0.03 * i, life: 0.6, seed: sd(i + 3) }); shake(S, 3, 0.16, dir);
      const K = [[0, R.air, 0], [L, R.air, 0], [L + 0.2, R.shake, 0.18], [L2 - 0.2, R.shake, 0], [L2 - 0.08, R.lunge, 0.12, 'in'], [L2, R.bite, 0.06], [L2 + 0.18, R.biteF, 0.16, 'out'], [L2 + 0.38, R.turn, 0.2], [L2 + 0.5, R.trot, 0.12], [E - 0.16, R.trot, 0], [E - 0.08, R.turn, 0.08], [E, 'idle', 0.08]];
      toadPalProp(V, kind, K, s => {
        const d = D(); if (s < L) { const k = (s - S) / (L - S), X = v.u.x - dir * 20; return { x: lerp(A.x, X, k), y: lerp(A.y + 18, v.u.y - 10, k) - 10 * Math.sin(Math.PI * k), fy: lerp(u.y, v.u.y + 2, k), an: -dir * 10 * k, s: 0.5 + 0.5 * Math.min(1, k * 3) }; }
        if (s < L + 0.24) { const k = (s - L) / 0.24, X = v.u.x - dir * 20; return { x: lerp(X, d.x, easeOut(k)), y: lerp(v.u.y - 10, d.y, k * k) - 22 * k * (1 - k) * 2, fy: d.y, an: dir * (10 + 350 * k) }; }
        if (s < L2 + 0.4) { const k = castBump(s, L2 - 0.16, L2 + 0.14, 0.13, 0.2); return { x: d.x + dir * 13 * k, y: d.y - 9 * castBump(s, L2 - 0.18, L2, 0.12, 0.06), fy: d.y }; }
        const k = clamp((s - L2 - 0.4) / (E - 0.1 - L2 - 0.4), 0, 1); return { x: lerp(d.x, H.x, smooth(k)), y: lerp(d.y, H.y, k) - 4 * Math.abs(Math.sin(k * Math.PI * 4)), fy: lerp(d.y, H.y, k), run: true };
      }, S, E, V.dirOf(u));
    }
    if (v && live(0) && due('h0', L + 0.02)) { const p = mid(v); play('toadBonk', L); Fx.star({ x: p.x - dir * 6, y: p.y, t0: L, size: 11 }); Fx.kind('krRing', { x: p.x - dir * 8, y: p.y, r: 22, t0: L, life: 0.24, seed: 4 }); Fx.sparks({ x: p.x, y: p.y, dx: dir, dy: -0.6, n: 16, speed: 190, t0: L, tones: TDF_HOT }); for (let i = 0; i < 3; i++) Fx.kind('krSmoke', { x: p.x - dir * 8 * i, y: p.y - 5, r: 8, t0: L, life: 0.6, seed: sd(i) }); shake(L, 5, 0.26, dir); }
    if (v && due('ld', L + 0.24)) { play('toadStep', L + 0.24); Fx.dust({ x: v.u.x - dir * 34, y: v.u.y + 2, dir: -dir, n: 5, t0: L + 0.24 }); }
    if (b2 && live(1) && due('h1', b2.L)) { const w = tv(b2), p = mid(w); play('toadNip', b2.L); Fx.kind('toadTeeth', { x: p.x - dir * 5, y: p.y + 6, dir, t0: b2.L - 0.05, life: 0.3 }); Fx.sparks({ x: p.x, y: p.y + 6, dx: dir, dy: -0.3, n: 9, speed: 140, t0: b2.L, tones: TDF_HOT }); shake(b2.L, 2.2, 0.12, dir); }
  }
  if (id === 'toadTongue' && a.blows[1]) {
    const [b, c] = a.blows, v = tv(b), L = b.L, M = c.L; if (!v) return; const hold = s => { const w = V.of(a.target) || v; return { x: w.x - dir * 4, y: w.u.y - 31 }; };
    if (due('ou', L - 0.14)) { play('toadLash', L - 0.14); tongue([[L - 0.14, 0], [L, 1], [M - 0.04, 1], [M, 1]], hold, { sag: s => s < L ? -7 : lerp(9, 0, clamp((s - L) / 0.16, 0, 1)), hum: s => s > L + 0.14 && s < M - 0.36 ? 1.6 : 0, wave: s => castBump(s, L - 0.02, L + 0.14, 0.02, 0.12) * 3 }); }
    if (live(0) && due('h0', L)) { const p = hold(L); play('toadStick', L); Fx.star({ x: p.x, y: p.y, t0: L, size: 6 }); Fx.kind('toadDrops', { x: p.x, y: p.y, fy: v.u.y, n: 9, t0: L, life: 0.6, seed: sd(1) }); shake(L, 1.6, 0.1, dir); }
    if (due('ta', L + 0.2)) play('toadStrain', L + 0.2);
    if (due('go', M - 0.36)) { play('toadLeap', M - 0.36); for (const s of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: s, n: 6, t0: M - 0.36 }); }
    if (live(1) && due('h1', M)) { const S = V.strikeAt(a); play('toadSlam', M); slam(S.x + dir * 22, S.y, M, 0.95); Fx.star({ x: S.x + dir * 46, y: S.y - 20, t0: M, size: 10 }); }
    for (const T of [0.62, 1.08]) if (due('hp' + T, M + T - 0.12)) play('toadHop', M + T - 0.12); for (const T of [0.78, 1.24]) if (due('hl' + T, M + T)) { play('toadStep', M + T); const p = toadAt(a, M + T, G => ({ x: 0, y: 0 })); for (const s of [1, -1]) Fx.dust({ x: p.x, y: p.fy, dir: s, n: 3, t0: M + T }); }
  }
  if (id === 'toadFlop' && a.blows[0]) {
    const b = a.blows[0], L = b.L, up = T0 + 0.66; if (due('sq', T0 + 0.1)) play('toadStrain', T0 + 0.2);
    if (due('up', up)) { play('toadLeap', up, { big: 1 }); for (const s of [1, -1]) { Fx.dust({ x: u.x, y: u.y, dir: s, n: 9, t0: up }); Fx.kind('krSmoke', { x: u.x + s * 20, y: u.y - 4, r: 8, t0: up, life: 0.7, seed: sd(s + 4) }); } Fx.kind('krFloorRing', { x: u.x, y: u.y, r: 26, t0: up, life: 0.34, floor: true, seed: 2 }); shake(up, 2.6); }
    if (due('sh', T0 + 0.74)) {
      const S = V.strikeAt(a); Fx.kind('toadShadow', { P: s => { const p = poseAt(actionKeys(a), TOAD_POSES, 'idle', s); if (p.air < 3) return null; const near = clamp(1 - p.air / 330, 0, 1), gone = clamp((s - T0 - 0.74) / 0.25, 0, 1); return { x: lerp(u.x, S.x, p.adv) + dir * 6, y: lerp(u.y, S.y, p.adv) + 2, w: s < T0 + 1.1 ? lerp(58, 42, gone) : lerp(42, 64, near), k: 0.62 + 0.33 * near, a: s < T0 + 1.1 ? 0.85 - 0.1 * gone : 0.75 + 0.17 * near }; }, t0: T0 + 0.72, life: L - T0 - 0.72, floor: true });
      for (const T of [1.12, 1.52, 1.88]) play('toadTread', T0 + T);
    }
    if (due('fa', L - 0.24)) play('toadFalling', L - 0.24);
    if (live(0) && due('h0', L)) { const S = V.strikeAt(a), x = S.x + dir * 14; play('toadSlam', L, { big: 1 }); slam(x, S.y, L, 1.5); Fx.star({ x: x + dir * 30, y: S.y - 16, t0: L, size: 14 }); for (const s of [1, -1]) Fx.kind('toadGush', { x: x + s * 26, y: S.y - 2, dir: s, t0: L, life: 0.6, seed: sd(s + 2) }); }
    for (const T of [0.78, 1.24]) if (due('hp' + T, L + T - 0.14)) play('toadHop', L + T - 0.14); for (const T of [0.94, 1.4]) if (due('hl' + T, L + T)) { play('toadStep', L + T); const p = toadAt(a, L + T, G => ({ x: 0, y: 0 })); for (const s of [1, -1]) Fx.dust({ x: p.x, y: p.fy, dir: s, n: 3, t0: L + T }); }
  }
};
// the fire on the end of its tongue
FX_KINDS.toadCarry = (q, e, u, dt, t) => { const p = e.P(t); bzBlaze(q, [[p.x, p.y, p.r, 1.2], [p.x, p.y - p.r * 0.6, p.r * 0.7, 1]], { t, lick: 9, seed: e.seed }); };
// a puff of ash going out from where a lump burst
FX_KINDS.toadBurst = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, e.x + e.dx * k, e.y + e.dy * k + 10 * u * u, e.r * (0.6 + 0.6 * k), smooth(clamp(u * 1.3 - 0.3, 0, 1)) * 0.95, dt < 0.07 ? ['#ffffff', '#ffc450', '#f07818'] : TDF_ASH, e.seed, dt); };
// wet: a few drops off the tongue
FX_KINDS.toadDrops = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y, (H(1) - 0.5) * 130, 60 + 90 * H(2), 420, dt, e.fy); if (f.landed) continue; A1FX.px(q, f.x, f.y, H(3) < 0.5 ? '#ffd8c8' : '#ffa88a'); A1FX.px(q, f.x, f.y - 1, '#ffffff'); } };
// the flop drives the fire in its belly out along the floor on both sides
FX_KINDS.toadGush = (q, e, u, dt, t) => { const k = easeOut(u), S = []; for (let i = 0; i < 6; i++) { const z = i / 5; S.push([e.x + e.dir * 58 * k * z, e.y - 3 - 4 * z, 6 + 7 * z * (1 - u * 0.6), 1.1 - 0.3 * z]); } bzBlaze(q, S, { t, lick: 10, seed: e.seed, cut: smooth(clamp(u * 1.6 - 0.6, 0, 1)), wind: -e.dir * 0.4 }); };
// the friend's bite: two rows of teeth, shut
FX_KINDS.toadTeeth = (q, e, u) => { const k = smooth(clamp(u * 4, 0, 1)), a = 1 - clamp(u * 2 - 1, 0, 1); for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { const x = e.x + i * 4, y = e.y + s * (11 * (1 - k) + 1 + Math.abs(i)); for (let j = 0; j < 5; j++) { A1FX.al(q, a); q.fillStyle = j < 2 ? '#ffc450' : '#ffffff'; q.fillRect(Math.round(x - (4 - j) / 2), Math.round(y + s * (4 - j)), Math.max(1, 4 - j), 1); } } q.globalAlpha = 1; };
// a smoke ring out of its mouth: up and away from it, widening; if eat, it hangs there a moment and goes back in
function toadPuffRing(V, v, T, eat) {
  const D = eat ? 1.55 : 1.7, d = V.dirOf(v.u); let M0 = null; Fx.kind('toadRing', { seed: 5, t0: T, life: D, P: dt => {
    M0 = M0 || toadMouth(v); const up = easeOut(clamp(dt / 1.15, 0, 1)), q = { x: M0.x + d * (6 + 17 * up), y: M0.y - 4 - 26 * up }; if (!eat) return { x: q.x, y: q.y - 10 * up, r: 3 + 9 * up, sq: 0.75, k: smooth(clamp(dt / D, 0, 1)) };
    const act = V.F.act && V.F.act.actor === v.u, k = act ? 0 : Math.pow(clamp((dt - 1.2) / 0.3, 0, 1), 1.6), m = toadMouth(v); return { x: lerp(q.x, m.x, k), y: lerp(q.y, m.y, k), r: (3 + 5.5 * up) * (1 - 0.8 * k), sq: 0.75, k: act ? clamp((dt - 0.6) / 0.6, 0, 1) : 0.05 }; } });
}

// ---------------------------------------------------------------- what happens outside its own moves
{
  const on0 = View.on;
  View.on = function (e) {
    const mine = e.type === 'bzStoke' && toadIs(e.unit); if (mine) e.spent = true;          // (fed, it isn't "stoked": the coal is in its mouth)
    const r = on0.call(this, e), u = e.unit, v = u ? this.of(u) : null, T = e.t;
    if (e.type === 'toadAte' && v) { if (e.fed) { const m = toadMouth(v); Sfx.play('toadGulp', 0); Fx.star({ x: m.x, y: m.y, t0: T, size: 6 }); v.hit = { t0: T, amp: 2, dir: 1, fl: 0.3, hold: 0.02 }; } this.num(u, null, 0, e.n > 1 ? 'TWO COALS' : 'MOUTH FULL', 'weak', T + 0.25); }
    if (e.type === 'toadHic' && v) { Sfx.play('toadHic', 0); this.num(u, null, 0, 'HICCUP', 'weak', T + 0.05); }
    if (e.type === 'toadOut' && v && e.how !== 'spat') {          // coughed up: out of its mouth, over, and back to where they stand
      const b = this.of(e.by), d = this.dirOf(e.by), A = b ? toadMouth(b) : { x: e.by.x, y: e.by.y - 20 }, R = TOAD_PAL[u.kind] || TOAD_PAL.whelp, D = 0.62; v.toadBack = T + D; Sfx.play('toadSpit', 0, { kind: u.kind });
      toadPalProp(this, u.kind, [[0, R.air, 0], [T + 0.36, R.air, 0], [T + D, 'idle', 0.24]], s => { const k = clamp((s - T) / (D - 0.08), 0, 1); return { x: lerp(A.x, u.x, smooth(k)), y: lerp(A.y + 14, u.y, k) - 46 * Math.sin(Math.PI * k), fy: lerp(e.by.y, u.y, k), an: -d * 360 * smooth(k), s: 0.55 + 0.45 * Math.min(1, k * 3) }; }, T, T + D, this.dirOf(u));
    }
    if (e.type === 'toadChoke' && v) {
      const N = toadNow(v), c = N.at(N.G.T), m = N.at(N.G.lips), d = N.d, S = this; Sfx.play('toadChoke', 0, { what: e.what }); v.hit = { t0: T, amp: 7, dir: -d, fl: 1, hold: 0.05 }; v.flashT = T; this.shake = { t0: T, amp: 5, dir: 0, len: 0.4 }; this.lights.push({ x: c.x, y: c.y, r: 130, col: [255, 170, 80], a: 0.55, t0: T, life: 0.5 });
      Fx.kind('krRing', { x: c.x, y: c.y, r: 26, t0: T, life: 0.3, seed: 3 }); if (e.what !== 'ash') Fx.kind('toadBlast', { x: m.x + d * 8, y: m.y, r: 20, t0: T, life: 0.7, seed: 7 }); if (e.what === 'rock') Fx.kind('syChips', { x: m.x, y: m.y, fy: u.y, n: 16, sp: 170, up: 160, dir: d, T: TDF_ROCK, t0: T, life: 1.5, big: 1.5, seed: 4 });
      for (let i = 0; i < 7; i++) Fx.kind('toadBurst', { x: m.x, y: m.y, dx: d * (10 + 30 * hash2(i, 1, 3)), dy: -26 * hash2(i, 2, 3), r: 10 + 3 * hash2(i, 3, 3), t0: T + 0.05 + 0.03 * i, life: 1, seed: i + 3 });
      if (e.dmg) S.num(u, null, 0, e.dmg, 'counter', T + 0.06); S.num(u, null, 0, 'CHOKED', 'weak', T + 0.3); this.breaks(u, T + 0.35);
    }
    return r;
  };
  // Sitting there: the light of its throat on the ground, the smoke ring it burps and eats, smoke off it while it's dazed
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t); if (this.F) for (const u of this.F.units) if (u.kind === 'coaltoad') {
      const v = this.of(u); if (!v || !v.p) continue; if (!v.toadGlow || !Fx.list.includes(v.toadGlow)) v.toadGlow = Fx.kind('toadGlow', { v, t0: t, life: 1e6, floor: true }); if (u.down) continue;
      const act = this.F.act && this.F.act.actor === u, q = t + u.id * 2.1, n = Math.floor((q - 4.62) / 9); if (v.toadN == null) v.toadN = n; if (n !== v.toadN) { v.toadN = n; if (!act && !u.gob && !u.broken && !this.rising) { toadPuffRing(this, v, t, true); Sfx.play('toadBurp', 0, { soft: 1 }); } }
      if (u.broken && t > (v.toadSmk || 0)) { v.toadSmk = t + 0.5; const m = toadMouth(v); Fx.kind('krSmoke', { x: m.x, y: m.y - 2, r: 4, t0: t, life: 1, seed: Math.floor(t * 7) & 63 }); }
    } return r;
  };
}

// ---------------------------------------------------------------- its entrance and its fall
// A heap of embers, as there are all over this hill. One eye opens in it. Then the other. It gathers itself, and it's up out of
// there in a hop, and the coals go everywhere.
ARRIVE.coaltoad = {
  there: true, len: 2.8, keys: [[0, 'arHeap', 0], [0.5, 'arHeap', 0], [0.6, 'arBlinkB', 0.09], [0.86, 'arBlinkB', 0], [0.95, 'arBlink', 0.08], [1.1, 'arBlink', 0], [1.17, 'arHeap', 0.06], [1.24, 'arBlink', 0.07], [1.5, 'arDown', 0.22], [1.62, 'arUp', 0.11, 'in'], [1.74, 'arUp', 0], [1.88, 'arSit', 0.13, 'in'], [2.15, 'tdPeer', 0.24], [2.4, 'tdPeer', 0], [2.75, 'idle', 0.32]],
  at() { return { dx: 0, dy: 0, alpha: 1 }; },
  cues: [
    [0.0, () => Sfx.play('toadEmbers')], [0.55, () => Sfx.play('toadBlink')], [0.9, () => Sfx.play('toadBlink', 0, { i: 1 })],
    [1.56, (V, v, t) => {
      Sfx.play('toadLeap', 0, { big: 1 }); for (const i of [0, 1, 2]) Fx.kind('syChips', { x: v.u.x, y: v.u.y - 14 - 6 * i, fy: v.u.y, w: 84 - 16 * i, n: 13, sp: 120, up: 110 + 40 * i, T: i === 1 ? TDF_COAL : TDF_ROCK, t0: t, life: 1.6, big: 1.5 - 0.2 * i, seed: i + 5 }); for (const s of [1, -1, 0]) Fx.kind('krSmoke', { x: v.u.x + s * 34, y: v.u.y - 8, r: 11, t0: t + 0.02, life: 0.9, seed: s + 6 });
      for (let i = 0; i < 8; i++) Fx.kind('toadBurst', { x: v.u.x + (hash2(i, 5, 4) - 0.5) * 80, y: v.u.y - 12, dx: (hash2(i, 5, 4) - 0.5) * 50, dy: -22 * hash2(i, 6, 4), r: 12, t0: t + 0.02 * i, life: 0.9, seed: i + 9 }); V.lights.push({ x: v.u.x, y: v.u.y - 10, r: 120, col: [255, 150, 70], a: 0.5, t0: t, life: 0.5 }); }],
    [1.88, (V, v, t) => { Sfx.play('toadSlam', 0, { soft: 1 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 20, y: v.u.y, dir: s, n: 6, t0: t }); V.shake = { t0: t, amp: 2.4, dir: 0, len: 0.18 }; }],
    [2.3, () => Sfx.play('toadHm')]],
};
// Over on its back with its legs in the air, and its belly lit up with everything it ever ate. One last smoke ring. Then the
// light in it goes out, from the edges in.
FALL.coaltoad = {
  len: 3.9, lie: 0.2, keys: [[0, 'flHit', 0.12, 'out'], [0.22, 'flHit', 0], [0.46, 'flOver', 0.24, 'lin'], [0.66, 'flBack', 0.2, 'in'], [0.76, 'flBackB', 0.08], [0.95, 'flBack', 0.18], [2.1, 'flBack', 0], [2.7, 'flStill', 0.55], [3.9, 'flStill', 0]],
  cues: [[0.0, () => Sfx.play('toadBelch', 0, { i: 2 })],
    [0.66, (V, v, t) => { Sfx.play('toadSlam', 0); const d = V.dirOf(v.u); for (const s of [1, -1]) { Fx.dust({ x: v.u.x, y: v.u.y, dir: s, n: 8, t0: t }); Fx.kind('krSmoke', { x: v.u.x + s * 40, y: v.u.y - 5, r: 9, t0: t, life: 0.8, seed: s + 5 }); } Fx.kind('toadCrack', { x: v.u.x - d * 10, y: v.u.y + 2, r: 44, t0: t, life: 6, floor: true, seed: 8 }); V.shake = { t0: t, amp: 4.5, dir: 0, len: 0.3 }; }],
    [1.45, (V, v, t) => { Sfx.play('toadBurp', 0, { soft: 1 }); const d = V.dirOf(v.u), x = v.u.x - d * 62, y = v.u.y - 22; Fx.kind('toadRing', { seed: 5, t0: t, life: 2, P: dt => { const k = easeOut(clamp(dt / 1.6, 0, 1)); return { x: x - d * 8 * k, y: y - 46 * k, r: 3 + 9 * k, sq: 0.75, k: smooth(clamp((dt - 0.7) / 1.3, 0, 1)) }; } }); }],
    [2.0, (V, v, t) => { v.toadGone = t; Sfx.play('toadOut'); }]],
};

// ---------------------------------------------------------------- sounds: a big wet throat, coals, rock
Object.assign(SOUNDS, {
  toadStep(S, t) { S.thump(t, { f0: 110, f1: 40, dur: 0.14, gain: 0.26 }); S.burst(t + 0.01, { dur: 0.04, f: 420, q: 1, gain: 0.07 }); S.debris(t + 0.03, 3, 0.12, 500, 1300, 0.02); },
  toadHop(S, t) { S.swish(t, { dur: 0.16, f0: 200, fp: 520, f1: 240, q: 1, gain: 0.09, peak: 0.4 }); },
  toadLash(S, t) { S.swish(t, { dur: 0.18, f0: 500, fp: 2400, f1: 900, q: 1.6, gain: 0.2, peak: 0.6 }); S.tone(t, 0.12, { type: 'sine', f0: 190, f1: 620, gain: 0.1, attack: 0.01 }); },
  toadStick(S, t) { S.burst(t, { dur: 0.045, f: 900, q: 0.8, gain: 0.3 }); S.tone(t + 0.01, 0.09, { type: 'sine', f0: 480, f1: 160, gain: 0.14, attack: 0.002 }); S.thump(t, { f0: 180, f1: 70, dur: 0.08, gain: 0.2 }); },
  toadWipe(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 1200, f1: 480, q: 1.1, gain: 0.14, attack: 0.03 }); S.noise(t + 0.06, 0.4, { filter: 'highpass', f0: 3800, f1: 5200, gain: 0.07, attack: 0.02 }); },
  toadGulp(S, t) { S.tone(t, 0.12, { type: 'sine', f0: 150, f1: 300, gain: 0.16, attack: 0.01 }); S.tone(t + 0.1, 0.22, { type: 'sine', f0: 280, f1: 64, gain: 0.24, attack: 0.01 }); S.thump(t + 0.12, { f0: 130, f1: 38, dur: 0.22, gain: 0.34 }); S.burst(t, { dur: 0.04, f: 600, q: 1, gain: 0.14 }); },
  toadCrunch(S, t, o = {}) { const k = o.i ? 1.2 : 1; for (let i = 0; i < 6; i++) S.burst(t + i * 0.022, { dur: 0.04, f: (320 + 600 * Math.random()) * k, q: 1.6, gain: 0.2 }); S.thump(t, { f0: 180 * k, f1: 44, dur: 0.2, gain: 0.4 }); S.debris(t + 0.08, 10, 0.4, 400, 1500, 0.05); },
  toadGrind(S, t) { S.noise(t, 0.28, { filter: 'bandpass', f0: 260, f1: 420, q: 2, gain: 0.2, attack: 0.04 }); for (let i = 0; i < 7; i++) S.burst(t + i * 0.04, { dur: 0.025, f: 500 + 300 * Math.random(), q: 3, gain: 0.07 }); },
  toadPuff(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 700, f1: 300, q: 0.8, gain: 0.12, attack: 0.03 }); },
  toadSuck(S, t, o = {}) { const d = o.d || 0.9; S.noise(t, d, { filter: 'bandpass', f0: 380, f1: 2300, q: 0.9, gain: 0.2, attack: d * 0.6 }); S.tone(t, d, { type: 'triangle', f0: 70, f1: 190, gain: 0.08, attack: d * 0.5 }); },
  toadSwell(S, t, o = {}) { const d = o.d || 0.8; S.tone(t, d, { type: 'sawtooth', f0: 46, f1: 92, gain: 0.07, attack: d * 0.6 }); S.noise(t, d, { filter: 'lowpass', f0: 200, f1: 900, gain: 0.12, attack: d * 0.7 }); S.tone(t, d, { type: 'sine', f0: 92, f1: 178, gain: 0.08, attack: d * 0.6 }); },
  toadBelch(S, t, o = {}) { const k = 1 + 0.08 * (o.i || 0); S.tone(t, 0.62, { type: 'sawtooth', f0: 112 * k, f1: 48, gain: 0.15, attack: 0.01 }); S.tone(t + 0.02, 0.5, { type: 'square', f0: 74 * k, f1: 38, gain: 0.07, attack: 0.01 }); S.noise(t, 0.85, { filter: 'lowpass', f0: 2800, f1: 220, gain: 0.4, attack: 0.02 }); S.thump(t, { f0: 150, f1: 30, dur: 0.4, gain: 0.4 }); for (let i = 0; i < 8; i++) S.burst(t + 0.1 + i * 0.06, { dur: 0.02, f: 2400 + 1800 * Math.random(), q: 2, gain: 0.05 }); },
  toadBurp(S, t, o = {}) { const g = o.soft ? 0.4 : 1; S.tone(t, 0.2, { type: 'sawtooth', f0: 104, f1: 62, gain: 0.09 * g, attack: 0.01 }); S.noise(t, 0.18, { filter: 'bandpass', f0: 520, f1: 260, q: 1.4, gain: 0.12 * g, attack: 0.01 }); },
  toadStrain(S, t) { S.tone(t, 0.4, { type: 'sawtooth', f0: 62, f1: 98, gain: 0.07, attack: 0.18 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 300, f1: 620, q: 2.4, gain: 0.09, attack: 0.2 }); },
  toadCannon(S, t) { S.burst(t, { dur: 0.04, f: 1500, q: 0.6, gain: 0.36 }); S.thump(t, { f0: 210, f1: 28, dur: 0.4, gain: 0.62 }); S.tone(t, 0.1, { type: 'sine', f0: 700, f1: 180, gain: 0.16, attack: 0.002 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 2400, f1: 200, gain: 0.26, attack: 0.002 }); S.noise(t + 0.08, 0.34, { filter: 'bandpass', f0: 420, f1: 260, q: 1.2, gain: 0.16, attack: 0.02 }); },
  toadShatter(S, t) { S.thump(t, { f0: 190, f1: 34, dur: 0.34, gain: 0.6 }); for (let i = 0; i < 5; i++) S.burst(t + i * 0.014, { dur: 0.05, f: 700 + 1300 * Math.random(), q: 1, gain: 0.24 }); S.debris(t + 0.05, 22, 0.8, 450, 2100, 0.07); },
  toadHm(S, t) { S.tone(t, 0.12, { type: 'triangle', f0: 120, f1: 170, gain: 0.07, attack: 0.02 }); S.tone(t + 0.13, 0.12, { type: 'triangle', f0: 165, f1: 118, gain: 0.06, attack: 0.02 }); },
  toadCoughUp(S, t, o = {}) { const k = 1 + 0.06 * (o.i || 0); S.noise(t, 0.2, { filter: 'bandpass', f0: 900 * k, f1: 300, q: 1, gain: 0.3, attack: 0.004 }); S.tone(t, 0.16, { type: 'sawtooth', f0: 150 * k, f1: 70, gain: 0.1, attack: 0.004 }); S.thump(t, { f0: 160, f1: 50, dur: 0.16, gain: 0.34 }); S.swish(t + 0.04, { dur: 0.3, f0: 400, fp: 1300, f1: 1900, q: 1, gain: 0.1, peak: 0.6 }); },
  toadDrop(S, t) { S.swish(t, { dur: 0.36, f0: 1900, fp: 1200, f1: 300, q: 1.3, gain: 0.14, peak: 0.6 }); },
  toadAshHit(S, t, o = {}) { const k = 1 - 0.05 * (o.i || 0); S.thump(t, { f0: 150 * k, f1: 40, dur: 0.24, gain: 0.42 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 1900, f1: 260, gain: 0.24, attack: 0.004 }); S.noise(t + 0.1, 0.8, { filter: 'highpass', f0: 3000, f1: 4200, gain: 0.035, attack: 0.1 }); },
  toadSpit(S, t, o = {}) { const w = o.kind === 'jackal'; S.tone(t, 0.09, { type: 'sine', f0: 240, f1: 760, gain: 0.2, attack: 0.002 }); S.thump(t, { f0: 200, f1: 40, dur: 0.26, gain: 0.46 }); S.burst(t, { dur: 0.04, f: 1200, q: 0.8, gain: 0.26 }); S.tone(t + 0.06, 0.28, { type: 'sawtooth', f0: w ? 620 : 480, f1: w ? 900 : 720, gain: 0.06, attack: 0.02 }); },
  toadBonk(S, t) { S.thump(t, { f0: 230, f1: 46, dur: 0.26, gain: 0.56 }); S.burst(t, { dur: 0.05, f: 1100, q: 0.8, gain: 0.3 }); S.tone(t + 0.02, 0.16, { type: 'sawtooth', f0: 620, f1: 340, gain: 0.07, attack: 0.004 }); },
  toadNip(S, t) { S.burst(t, { dur: 0.03, f: 2300, q: 1.4, gain: 0.26 }); S.burst(t + 0.03, { dur: 0.03, f: 1500, q: 1.4, gain: 0.2 }); S.thump(t, { f0: 210, f1: 80, dur: 0.1, gain: 0.26 }); },
  toadLeap(S, t, o = {}) { const g = o.big ? 1 : 0.75; S.thump(t, { f0: 150, f1: 36, dur: 0.26, gain: 0.44 * g }); S.tone(t, 0.24, { type: 'sine', f0: 90, f1: 330, gain: 0.14 * g, attack: 0.01 }); S.swish(t + 0.02, { dur: 0.4, f0: 260, fp: 1200, f1: 1600, q: 1, gain: 0.2 * g, peak: 0.5 }); },
  toadTread(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 58, f1: 48, gain: 0.16, attack: 0.1 }); },
  toadFalling(S, t) { S.swish(t, { dur: 0.26, f0: 1700, fp: 1100, f1: 180, q: 1, gain: 0.26, peak: 0.7 }); S.tone(t, 0.24, { type: 'triangle', f0: 420, f1: 90, gain: 0.07, attack: 0.02 }); },
  toadSlam(S, t, o = {}) { const g = o.soft ? 0.5 : o.big ? 1.15 : 0.9; S.thump(t, { f0: 160, f1: 24, dur: 0.5, gain: 0.6 * g }); S.burst(t, { dur: 0.07, f: 500, q: 0.6, gain: 0.34 * g }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1400, f1: 120, gain: 0.26 * g, attack: 0.003 }); S.debris(t + 0.06, o.big ? 22 : 12, 0.7, 350, 1500, 0.06 * g); if (o.big) S.tone(t + 0.02, 0.5, { type: 'sine', f0: 60, f1: 30, gain: 0.3, attack: 0.005 }); },
  toadChoke(S, t, o = {}) { S.thump(t, { f0: 170, f1: 30, dur: 0.36, gain: 0.55 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 2200, f1: 180, gain: 0.3, attack: 0.003 }); for (let i = 0; i < 3; i++) { S.noise(t + 0.22 + i * 0.19, 0.12, { filter: 'bandpass', f0: 800, f1: 360, q: 1.5, gain: 0.2, attack: 0.004 }); S.tone(t + 0.22 + i * 0.19, 0.1, { type: 'sawtooth', f0: 130 - 12 * i, f1: 78, gain: 0.08, attack: 0.004 }); } },
  toadHic(S, t) { S.tone(t, 0.08, { type: 'sine', f0: 210, f1: 520, gain: 0.2, attack: 0.004 }); S.burst(t + 0.07, { dur: 0.02, f: 1300, q: 2, gain: 0.12 }); },
  toadEmbers(S, t) { for (let i = 0; i < 12; i++) S.burst(t + i * 0.1 + 0.08 * Math.random(), { dur: 0.015, f: 1800 + 2400 * Math.random(), q: 3, gain: 0.05 }); },
  toadBlink(S, t, o = {}) { S.burst(t, { dur: 0.02, f: 1600 + 300 * (o.i || 0), q: 3, gain: 0.12 }); S.tone(t, 0.05, { type: 'sine', f0: 500 + 110 * (o.i || 0), f1: 380, gain: 0.05, attack: 0.002 }); },
  toadOut(S, t) { S.noise(t, 1.2, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.14, attack: 0.1 }); S.tone(t, 1.1, { type: 'sine', f0: 110, f1: 42, gain: 0.12, attack: 0.05 }); },
});
