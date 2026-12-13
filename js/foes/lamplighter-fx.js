'use strict';
// THE LAMPLIGHTER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: lamplighter-moves.js; body: lamplighter.js).
//
// Small flames, each one clean body: gold for the house's, blue for the party's. One that goes out leaves a thread of smoke. The
// rest is brass: a glint, a thin ring, a note that hangs. One big thing: the ring of fire that stands up in Light the Way.

const WICKF_BR = ['#ffffff', '#fff0b8', '#ffd25c', '#c8943a'], WICKF_SM = ['#e4e0ea', '#a8a4b4', '#6a6678'];
const wickDraw = (q, x, y, s, lean, T) => { x = Math.round(x); y = Math.round(y); wickFlameAt((i, j, c) => { q.fillStyle = c; q.fillRect(x + i, y + j, 1, 1); }, s, lean, T); };
// a flame going from one place to another. e.A, e.B: where from and to (worked out as it goes); a tail of itself behind it
FX_KINDS.wickHop = (q, e, u, dt) => {
  const at = k => { const A = e.A(), B = e.B(), m = smooth(clamp(k, 0, 1)); return { x: lerp(A.x, B.x, m), y: lerp(A.y, B.y, m) - (e.h || 22) * 4 * m * (1 - m) }; }, T = e.T || WICK_COLD, P = at(u);
  for (let i = 9; i > 0; i--) { const a = at(u - i * 0.022), b = at(u - (i - 1) * 0.022), k = 1 - i / 9; A1FX.ln(q, a.x, a.y, b.x, b.y, k > 0.66 ? T[2] : k > 0.33 ? T[1] : T[0], 1, k > 0.5 ? 2 : 1); }
  const b = at(u - 0.03); wickDraw(q, P.x, P.y + 2, 8.5, clamp((b.x - P.x) * 0.8, -5, 5), T);
};
// a thread of smoke off something that has just gone out
FX_KINDS.wickSmoke = (q, e, u, dt) => {
  const n = e.n || 26; for (let i = 0; i < n; i++) {
    const s = dt * 34 - i * 0.9; if (s < 0) break; const k = i / n, a = (1 - u) * (1 - k * 0.5); if (a < 0.2 || (a < 0.55 && (i + Math.round(e.x)) % 2)) continue;
    const y = e.y - s * 0.9, x = e.x + Math.sin(s * 0.16 + (e.seed || 0)) * Math.min(5, s * 0.16) + s * 0.05; q.fillStyle = WICKF_SM[s < 9 ? 0 : s < 22 ? 1 : 2]; q.fillRect(Math.round(x), Math.round(y), s > 14 && s < 24 ? 2 : 1, 1);
  }
};
// a note off brass: thin broken rings going out from the bell, the second after the first
FX_KINDS.wickNote = (q, e, u) => {
  for (let j = 0; j < (e.n || 2); j++) {
    const k = clamp(u * 1.35 - j * 0.2, 0, 1); if (k <= 0 || k >= 1) continue; const r = e.r * (0.25 + 0.85 * easeOut(k)), N = Math.ceil(r * 5);
    for (let i = 0; i < N; i++) { const a = i / N * TAU; if (Math.sin(a * 3 + j * 1.7 + (e.seed || 0)) < k * 2.1 - 1.15) continue; q.fillStyle = WICKF_BR[k < 0.25 ? 0 : k < 0.5 ? 1 : k < 0.75 ? 2 : 3]; q.fillRect(Math.round(e.x + Math.cos(a) * r), Math.round(e.y + Math.sin(a) * r * 0.82), 1, 1); }
  }
};
// a glint on the brass: four long thin points
FX_KINDS.wickGlint = (q, e, u) => { const s = Math.sin(Math.PI * u) * (e.s || 7); for (const [x, y, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 0.7], [0, -1, 0.7]]) for (let i = 0; i < s * l; i++) { q.fillStyle = i < s * 0.4 ? '#ffffff' : '#ffe49a'; q.fillRect(Math.round(e.x + x * i), Math.round(e.y + y * i), 1, 1); } };
// the streaks the flames and the bell leave when the pole goes round. e.P: where they were, a frame at a time [t, [x, y], ...]
FX_KINDS.wickTrail = (q, e, u, dt, t) => {
  const P = e.P; for (let i = 1; i < P.length; i++) {
    const k = 1 - (t - P[i][0]) / 0.2; if (k <= 0 || P[i][0] > t) continue; const A = P[i - 1], B = P[i];
    for (let j = 1; j < B.length; j++) { if (!A[j] || !B[j]) continue; const bell = j === B.length - 1, C = bell ? ['#fff0b8', '#c8943a', '#6c4818'] : B[j][2] ? ['#ffffff', '#b4ecff', '#2c6cc8'] : ['#fffbe0', '#ffb838', '#c8500c']; A1FX.ln(q, A[j][0], A[j][1], B[j][0], B[j][1], C[k > 0.66 ? 0 : k > 0.33 ? 1 : 2], 1, k > 0.72 ? 3 : k > 0.4 ? 2 : 1); }
  }
};
// the length of the pole going through somebody: a flat bright wedge of air, and it's gone
FX_KINDS.wickCut = (q, e, u) => {
  const w = e.w * (1 - u), L = e.r; for (let i = -L; i <= L; i++) { const k = 1 - Math.abs(i / L), h = w * Math.pow(k, 0.7); if (h < 0.5) continue; const x = e.x + i * e.dx, y = e.y + i * e.dy; q.fillStyle = k > 0.45 && u < 0.5 ? '#ffffff' : u < 0.6 ? '#ffe49a' : '#c8943a'; q.fillRect(Math.round(x), Math.round(y - h / 2), 1, Math.max(1, Math.round(h))); }
};
// Light the Way: flames along the floor, each one lit by the one before it. e.F: [{ x, y, at, off }]
FX_KINDS.wickRow = (q, e, u, dt, t) => {
  for (let i = 0; i < e.F.length; i++) {
    const f = e.F[i], s = t - f.at; if (s < 0 || t > f.off) continue; const g = easeOut(clamp(s / 0.14, 0, 1)) * (1 + 0.5 * Math.max(0, 1 - s / 0.2)), o = clamp((f.off - t) / 0.12, 0, 1);
    A1FX.al(q, 0.5 * o); q.fillStyle = '#c86414'; q.fillRect(Math.round(f.x - 5), Math.round(f.y), 11, 1); q.fillStyle = '#f8a41c'; q.fillRect(Math.round(f.x - 3), Math.round(f.y), 7, 1); q.globalAlpha = 1;
    wickDraw(q, f.x, f.y - 1, 9 * g * o * (1 + 0.1 * Math.sin(t * 14 + i * 2)), 1.4 * Math.sin(t * 6 + i), WICK_GOLD);
  }
};
// and the ring of them round somebody, standing up. Half of it is behind them (e.back) and half in front; the flames run together
// into one wall as they go up, and it's gone off the top
const WICKF_WALL = ['#8c2c08', '#c8600c', '#f8a41c', '#ffdc5c', '#fffbe0'];
FX_KINDS.wickRing = (q, e, u, dt, t) => {
  const R = e.r || 19, up = t - e.up, N = 9; if (up < 0) {
    for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU - Math.PI / 2, s = Math.sin(a); if ((s < 0) !== !!e.back) continue; const k = t - e.t0 - 0.03 * i; if (k < 0) continue; wickDraw(q, e.x + Math.cos(a) * R, e.y + s * R * 0.34, 8 * easeOut(clamp(k / 0.14, 0, 1)) * (1 + 0.1 * Math.sin(t * 14 + i * 2)), 1.2 * Math.sin(t * 6 + i), WICK_GOLD); }
    return;
  }
  const k = clamp(up / 0.5, 0, 1), top = e.h * easeOut(clamp(up / 0.16, 0, 1)) * (1 + 0.25 * k), cut = smooth(clamp((up - 0.2) / 0.3, 0, 1));          // (cut: burnt away from the floor up)
  for (let x = -R - 3; x <= R + 3; x++) {
    const c = x / (R + 3.5), y0 = e.y + (e.back ? -1 : 1) * Math.sqrt(Math.max(0, 1 - c * c)) * R * 0.34, w = krVn((x + 40) / 5.5, t * 9 + (e.back ? 30 : 0), 5), H = top * (0.62 + 0.5 * w) * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - c * c)));
    for (let y = 0; y < H; y++) {
      const v = y / H, n = krVn((x + 40) / 4, (y * 0.55 + t * 120) / 5, 7), heat = 1.0 - v * 0.95 + (n - 0.5) * 0.75 - Math.abs(c) * 0.16 - k * 0.35; if (heat < 0.14 || v < cut + (n - 0.5) * 0.3) continue;
      q.fillStyle = WICKF_WALL[heat > 0.98 ? 4 : heat > 0.78 ? 3 : heat > 0.52 ? 2 : heat > 0.3 ? 1 : 0]; q.fillRect(Math.round(e.x + x), Math.round(y0 - y), 1, 1);
    }
  }
};
// a lantern he has lit: a real flame standing up out of it, and licking back the way it came from as it flies. e.at: where it is now
FX_KINDS.wickTorch = (q, e, u, dt, t) => { const p = e.at(); if (!p) return; const vx = e.lx === undefined || t - e.lt > 0.1 ? 0 : (p.x - e.lx) / Math.max(1 / 120, t - e.lt); e.lv = lerp(e.lv || 0, clamp(-vx * 0.05, -7, 7), 0.25); e.lx = p.x; e.lt = t; const g = easeOut(clamp(dt / 0.3, 0, 1)); for (const [x, s, k] of [[-3, 8, 1.3], [3, 9, 2.6], [0, 15, 0]]) wickDraw(q, p.x + x, p.y + 1, s * g * (1 + 0.09 * Math.sin(t * 13 + k) + 0.05 * Math.sin(t * 7 + k * 2)), e.lv + 1.2 * Math.sin(t * 5 + k), WICK_GOLD); };

// ---------------------------------------------------------------- the party's lights: a small blue flame over them for each good effect
const wickHead = v => ({ x: v.x, y: v.y + (v.lift || 0) - (v.u.kind === 'hero' ? 45 : 54) });          // (he stands low)
FX_KINDS.wickOver = (q, e, u, dt, t) => {
  const V = View, F = V.F; if (!F || e.F !== F) return; if (!F.units.some(x => wickIs(x) && !x.down)) return;
  for (const v of V.vis) {
    if (v.u.side !== 'hero' || v.u.down || v.alpha === 0) continue; const L = wickLightsOf(v.u), M = v.wickM || (v.wickM = new Map()); for (const id of L) if (!M.has(id)) M.set(id, t); for (const id of [...M.keys()]) if (!L.includes(id)) M.delete(id);
    const S = L.filter((id, i) => !(v.wickCover && t < v.wickCover && i === 0) && !(v.wickDue && v.wickDue[id] > t)), p = wickHead(v);
    S.forEach((id, i) => { const g = t - M.get(id), s = 6.5 * Math.min(1, easeOut(clamp(g / 0.25, 0, 1))) * (g < 0.5 ? 1 + 0.5 * Math.sin(Math.PI * clamp(g / 0.5, 0, 1)) : 1); wickDraw(q, p.x + (i - (S.length - 1) / 2) * 9, p.y + Math.abs(i - (S.length - 1) / 2) * 2 + Math.sin(t * 2.2 + i) * 1, s * (1 + 0.08 * Math.sin(t * 12 + i * 2)), Math.sin(t * 4 + i) * 0.8, WICK_COLD); });
  }
};

// ---------------------------------------------------------------- his moves
const wickPt = (v, p) => ({ x: v.x + View.dirOf(v.u) * p.x, y: v.y + (v.lift || 0) + p.y });
ART.lamplighter.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !av.wickG) return; const id = a.id, T0 = a.t0, G = av.wickG, at = p => wickPt(av, p), live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; };
  const tv = b => V.of(b.tgt || a.target), brass = (p, T, n = 12, dy = -0.5) => Fx.sparks({ x: p.x, y: p.y, dx: dir, dy, n, speed: 160, t0: T, tones: ['#ffffff', '#ffe49a', '#f8a41c'] });
  const now = T => t >= T && t < T + 0.2;          // (its place is read off his body as it is, so these wait till the moment itself)
  if (id === 'wickSnuff' || id === 'wickRules' || id === 'wickHook') for (const s of [0.1, 0.5]) if (due('ro' + s, T0 + s)) play('wickCoat', T0 + s);
  // the streaks: kept for the whirl and the waltz
  const q = t - T0, whirl = (id === 'wickSnuff' && q > 1.0 && q < 1.5) || (id === 'wickSnuff' && q > 2.1 && q < 2.4) || (id === 'wickRules' && q > 1.15 && (!a.done || t < a.lastL + 0.5)) || (id === 'wickWay' && q > 2.3 && q < 2.75);
  if (whirl) {
    const R = a.wickTr || (a.wickTr = []), P = [t]; if (!a.wickTrE) { a.wickTrE = Fx.kind('wickTrail', { P: R, t0: t, life: 6 }); }
    const c = [...G.cups.map((k, i) => [ntOff(k.c, 0, -7), av.wickP['f' + i]]), [ntOff(G.wick, 0, -4), av.wickP.tl]]; for (const [k, v] of c) P.push(v ? [at(k).x, at(k).y, v < 0] : null); const b = at(G.lip); P.push([b.x, b.y]); if (R.length && t - R[R.length - 1][0] > 0.1) R.length = 0; if (!R.length || t > R[R.length - 1][0]) R.push(P);
  }

  if (id === 'wickSnuff') {
    const b = a.blows[0], K = T0 + 1.75, v = tv(b); if (due('wh', T0 + 1.0)) play('wickWhirl', T0 + 1.0);
    if (now(T0 + 1.48) && due('gl', T0 + 1.48)) { const p = at(G.lip); Fx.kind('wickGlint', { x: p.x + dir * 3, y: p.y - 3, t0: t, life: 0.24, s: 9 }); }
    if (v && now(K) && due('ti', K)) {          // *tink*: it's on their head, and whatever was alight up there goes in
      const p = at(G.lip); av.wickTink = t; play('wickTink', K); Fx.kind('wickNote', { x: p.x, y: p.y - 5, r: 26, t0: t, life: 0.6 }); const L = wickLightsOf(v.u), h = wickHead(v); v.wickCover = b.L + 0.02; a.wickHad = L[0] || (v.u.focus >= 1 ? 'focus' : null);
      if (a.wickHad) Fx.kind('wickHop', { A: () => (L.length ? { x: h.x, y: h.y } : { x: v.x, y: v.u.y - 24 }), B: () => at(ntOff(av.wickG.lip, 0, -3)), h: L.length ? 4 : 2, t0: t, life: 0.16 });
      for (let i = 0; i < 2; i++) Fx.kind('wickSmoke', { x: p.x + (i ? 6 : -6), y: p.y, t0: t + 0.1 * i, life: 0.9, seed: i * 2 });
    }
    if (v && live(0) && now(b.L) && due('h0', b.L)) { const p = at(G.lip); av.wickTink = b.L; play('wickClang', b.L); Fx.kind('wickNote', { x: p.x, y: p.y - 4, r: 46, n: 3, t0: b.L, life: 0.55, seed: 2 }); Fx.star({ x: p.x, y: p.y + 1, t0: b.L, size: 11 }); brass(p, b.L, 20); shake(b.L, 3.2, 0.2); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 4, t0: b.L }); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 4, t0: b.L }); }
  }
  if (id === 'wickRules') {
    if (due('wz', T0 + 0.98)) play('wickWaltz', T0 + 0.98); for (const s of [1.1, 1.45, 1.8]) if (due('st' + s, T0 + s)) { play('wickStep', T0 + s); Fx.dust({ x: av.u.x && av.x, y: av.y, dir: s > 1.4 ? 1 : -1, n: 2, t0: T0 + s }); }
    a.blows.forEach((b, i) => {
      if (due('sw' + i, b.L - 0.2)) play('wickSweep', b.L - 0.2, { i }); const v = tv(b); if (!v || !live(i) || !now(b.L) || !due('h' + i, b.L)) return;
      const p = { x: v.x, y: v.y - 27 }, d = G.d, n = Math.hypot(d.x, d.y) || 1; play('wickCrack', b.L, { i }); Fx.kind('wickCut', { x: p.x, y: p.y, dx: dir * d.x / n, dy: d.y / n, r: 34, w: 9, t0: b.L, life: 0.2 }); Fx.star({ x: p.x, y: p.y, t0: b.L, size: 9 }); brass(p, b.L, 14, 0.2); shake(b.L, 2.4); for (const s of [1, -1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: s, n: 4, t0: b.L });
    });
  }
  if (id === 'wickHook') {
    const b = a.blows[0], v = tv(b); for (let i = 0; i < 5; i++) if (due('fe' + i, T0 + 1.36 + i * 0.12)) play('wickFeed', T0 + 1.36 + i * 0.12, { i });
    if (v && now(T0 + 2.03) && due('ho', T0 + 2.03)) { play('wickHitch', T0 + 2.03); const p = at(G.hook); Fx.kind('wickGlint', { x: p.x, y: p.y, t0: t, life: 0.18, s: 6 }); }
    if (v && live(0) && now(b.L) && due('h0', b.L)) { play('wickTug', b.L); const p = { x: v.x, y: v.y - 26 }; Fx.star({ x: p.x, y: p.y, t0: b.L, size: 8 }); brass(p, b.L, 10); shake(b.L, 2.4); Fx.kind('wickCut', { x: p.x - dir * 22, y: p.y + 2, dx: 1, dy: 0, r: 44, w: 5, t0: b.L, life: 0.2 }); }
    if (v && b.grade && b.grade !== 'clean' && due('sl', b.L + 0.37)) { const T = b.L + 0.37, x = v.x; play('wickSlam', T); Fx.kind('krFloorRing', { x, y: v.u.y + 1, r: 24, t0: T, life: 0.36, floor: true, seed: 4 }); for (const s of [1, -1]) Fx.dust({ x, y: v.u.y, dir: s, n: 8, t0: T }); shake(T, 3, 0.2); }
  }
  if (id === 'wickWay') {
    const b = a.blows[0], K = T0 + 0.9, v = tv(b);
    if (v && now(K) && due('ro', K)) {          // the row of them, from where the taper is to their feet
      const p = at(G.wick), x0 = p.x - dir * 1, y0 = av.y + 1, x1 = v.u.x - dir * 18, y1 = v.u.y + 1, n = Math.max(5, Math.round(Math.hypot(x1 - x0, y1 - y0) / 13)), F = [], go = b.L - 0.52 - K; a.wickN2 = n;
      for (let i = 0; i <= n; i++) { const k = i / n; F.push({ x: lerp(x0, x1, k), y: lerp(y0, y1, k) + Math.sin(k * 9) * 3 * Math.sin(Math.PI * k), at: K + go * Math.pow(k, 0.85), off: b.L + 0.1 + 0.04 * i }); }
      (V.props || (V.props = [])).push({ F: V.F, t0: t, t1: b.L + 1.2, y: () => Math.min(y0, y1) - 2, draw: (g, s) => FX_KINDS.wickRow(g, { F }, 0, 0, s) }); F.forEach((f, i) => play('wickCatch', f.at, { i }));
      const X = v.u.x, Y = v.u.y, ring = { x: X, y: Y, t0: b.L - 0.5, up: b.L, h: 78 }; for (const back of [1, 0]) V.props.push({ F: V.F, t0: b.L - 0.5, t1: b.L + 0.5, y: () => (back ? Y - 6 : Y + 8), draw: (g, s) => FX_KINDS.wickRing(g, Object.assign({ back }, ring), 0, 0, s) });
      V.lights.push({ x: lerp(x0, x1, 0.5), y: Y - 8, r: 90, col: [255, 170, 70], a: 0.22, t0: t + 0.2, life: b.L - t });
    }
    if (due('up', b.L - 0.16)) play('wickRise', b.L - 0.16);
    if (v && live(0) && due('h0', b.L)) { play('wickWall', b.L); V.lights.push({ x: v.u.x, y: v.u.y - 34, r: 150, col: [255, 180, 80], a: 0.6, t0: b.L, life: 0.5 }); shake(b.L, 3.4, 0.28); Fx.kind('krFloorRing', { x: v.u.x, y: v.u.y + 1, r: 26, t0: b.L, life: 0.4, floor: true, seed: 2 }); }
    if (v && due('sm', b.L + 0.36)) for (let i = 0; i < 4; i++) Fx.kind('wickSmoke', { x: v.u.x + (i - 1.5) * 11, y: v.u.y - 4 - 5 * (i % 2), t0: b.L + 0.36 + 0.05 * i, life: 1, seed: i * 1.4 });
  }
  if (id === 'wickLight') {
    if (now(T0 + 0.93) && due('ma', T0 + 0.93)) { const p = at(G.handL); play('wickMatch', T0 + 0.93); Fx.sparks({ x: p.x, y: p.y - 4, dx: dir, dy: -0.4, n: 16, speed: 110, t0: t, tones: ['#ffffff', '#ffe08a', '#ff8c28'] }); V.lights.push({ x: p.x, y: p.y, r: 34, col: [255, 190, 100], a: 0.35, t0: t, life: 0.5 }); }
    if (due('ou', T0 + 1.98)) play('wickPuff', T0 + 1.98);
  }
  if (id === 'wickMoth') { if (due('ha', T0 + 0.2)) play('wickCoat', T0 + 0.2); }
};

// ---------------------------------------------------------------- what's taken, what goes home
const wickWord = id => (id === 'focus' ? '1 FOCUS' : GLOSS[id] ? GLOSS[id].name.toUpperCase() : '');
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, v = u ? this.of(u) : null, T = e.t, V = this;
    if (e.type === 'wickTook' && v) {          // off the bell, along the pole and into a cup
      const w = this.of(e.by); this.num(u, null, 0, 'LOST ' + wickWord(e.id), 'slow', T + 0.2); if (!w || !w.wickG) return r; const H = w.wickHide || (w.wickHide = {}), L = 0.62; H[e.slot] = T + 0.12 + L; v.wickCover = 0;
      Fx.kind('wickHop', { A: () => wickPt(w, w.wickG.lip), B: () => wickPt(w, ntOff(w.wickG.cups[e.slot].c, 0, -4)), h: 12, t0: T + 0.12, life: L }); Sfx.play('wickCatch', 0.12 + L, { i: 6 });
      const g = () => { const p = wickPt(w, ntOff(w.wickG.cups[e.slot].c, 0, -6)); Fx.kind('wickGlint', { x: p.x, y: p.y, t0: T + 0.12 + L, life: 0.25, s: 7 }); }; (w.wickDo || (w.wickDo = [])).push([T + 0.12 + L, g]);
    }
    if ((e.type === 'wickHome' || e.type === 'wickOut') && v && v.wickG) {
      const c = v.wickCups && v.wickCups[e.slot] || wickPt(v, ntOff(v.wickG.cups[Math.min(2, e.slot)].c, 0, -4)); v.wickHide = null; if (e.left === 0) v.wickTl = u.down ? 1e9 : T;          // (beaten with his taper still alight: he puts that out himself, in his fall)
     
      if (e.type === 'wickOut') { for (let i = 0; i < 2; i++) Fx.kind('wickSmoke', { x: c.x + i * 2, y: c.y, t0: T + 0.08 * i, life: 1.2, n: 34, seed: i }); Sfx.play('wickHiss', 0); }
      else { const h = this.of(e.to); if (h) { const D = 0.6 + 0.12 * (e.slot || 0); (h.wickDue || (h.wickDue = {}))[e.id] = T + D; Fx.kind('wickHop', { A: () => c, B: () => (e.id === 'focus' ? { x: h.x, y: h.u.y - 26 } : wickHead(h)), h: 38, t0: T, life: D }); Sfx.play('wickHome', D - 0.08); this.num(e.to, null, 0, wickWord(e.id) + ' BACK', 'haste', T + D); (h.wickDo || (h.wickDo = [])).push([T + D, () => { const p = e.id === 'focus' ? { x: h.x, y: h.u.y - 26 } : wickHead(h); Fx.kind('wickGlint', { x: p.x, y: p.y - 3, t0: T + D, life: 0.28, s: 9 }); this.lights.push({ x: p.x, y: p.y, r: 36, col: [120, 200, 255], a: 0.4, t0: T + D, life: 0.4 }); }]); } }
      if (e.left === 0 && !u.down) { const p = wickPt(v, v.wickG.wick); Fx.kind('wickSmoke', { x: p.x, y: p.y, t0: T + 0.1, life: 1.6, n: 44, seed: 3 }); Sfx.play('wickHiss', 0.1); this.num(u, null, 0, 'OUT', 'weak', T + 0.15); }
    }
    if (e.type === 'wickLit' && v && v.wickG) {          // the taper catches, and he hands it on to two of the cups
      const p = wickPt(v, v.wickG.wick); Sfx.play('wickFlare', 0); Fx.kind('wickGlint', { x: p.x, y: p.y - 5, t0: T, life: 0.35, s: 13 }); this.lights.push({ x: p.x, y: p.y, r: 80, col: [255, 190, 90], a: 0.4, t0: T, life: 0.7 }); v.wickHide = {};
      for (let i = 0; i < 2; i++) { const T1 = T + 0.35 + 0.18 * i; v.wickHide[i] = T1 + 0.3; Fx.kind('wickHop', { A: () => wickPt(v, v.wickG.wick), B: () => wickPt(v, ntOff(v.wickG.cups[i].c, 0, -4)), h: 9, T: WICK_GOLD, t0: T1, life: 0.3 }); Sfx.play('wickCatch', T1 + 0.3 - T, { i: 3 + 2 * i }); }
    }
    if (e.type === 'wickMothLit' && v) {
      const p = wickMothLamp(v); Sfx.play('wickFlare', 0); Fx.kind('wickGlint', { x: p.x, y: p.y, t0: T, life: 0.4, s: 16 }); this.lights.push({ x: p.x, y: p.y, r: 110, col: [255, 200, 100], a: 0.5, t0: T, life: 0.8 }); this.num(u, null, 0, 'LIT', 'weak', T + 0.1); v.wickSpent = false;
      Fx.kind('wickTorch', { at: () => (u.wickLit && !u.down && !v.wickSpent ? wickMothLamp(v) : null), t0: T, life: 1e6 });
    }
    return r;
  };
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t), F = this.F; if (!F) return r;
    const L = F.units.find(wickIs); if (!L) return r;
    if (this.wickOverF !== F) { this.wickOverF = F; this.wickLamp = null; Fx.kind('wickOver', { F, t0: Math.max(0, t), life: 1e6 }); }
    for (const v of this.vis) {
      if (v.wickDo) v.wickDo = v.wickDo.filter(([T, f]) => (t >= T ? (f(), false) : true));
      if (v.u.kind === 'lamplighter' && v.wickG) v.wickCups = v.wickG.cups.map(c => wickPt(v, ntOff(c.c, 0, -4)));          // (where each cup was last, for what leaves it)
    }
    return r;
  };
}
// Good Evening: the lit moth hangs low, its lantern bright, and its Lantern Drop throws fire along the floor
if (typeof ART !== 'undefined' && ART.moth) {
  const st0 = ART.moth.state; ART.moth.state = function (v, p, t, a) { const k = v.wickK = clamp((v.wickK || 0) + (v.u.wickLit && !v.u.down ? 1 : -1) * clamp(t - (v.wickKt || t), 0, 0.1) / 0.6, 0, 1); v.wickKt = t; if (k > 0) { if (!(a && a.actor === v.u)) p.hov = (p.hov || 0) - 13 * smooth(k); p.glow = Math.max(p.glow || 0, 0.9 * k); } return st0 ? st0.call(this, v, p, t, a) : undefined; };
  const ax0 = ART.moth.actFx; ART.moth.actFx = function (V, a, t, due, dir) {
    if (a.wickBig && a.blows[0] && due('wickBig', a.blows[0].L)) { const b = a.blows[0], u = b.tgt || a.target, T = b.L, F = []; V.of(a.actor).wickSpent = true; for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, d = 12 + 9 * (i >> 1); F.push({ x: u.x + s * d, y: u.y + 1 + (i % 4 - 1.5) * 2, at: T + 0.035 * (i >> 1), off: T + 0.5 + 0.035 * (i >> 1) }); } (V.props || (V.props = [])).push({ F: V.F, t0: T, t1: T + 1, y: () => u.y - 3, draw: (g, s) => FX_KINDS.wickRow(g, { F }, 0, 0, s) }); const ring = { x: u.x, y: u.y, t0: T - 0.01, up: T, h: 52, r: 24 }; for (const back of [1, 0]) V.props.push({ F: V.F, t0: T, t1: T + 0.5, y: () => (back ? u.y - 6 : u.y + 8), draw: (g, s) => FX_KINDS.wickRing(g, Object.assign({ back }, ring), 0, 0, s) }); Sfx.play('wickWall', Math.max(0, T - t)); V.lights.push({ x: u.x, y: u.y - 20, r: 140, col: [255, 180, 80], a: 0.5, t0: T, life: 0.5 }); }
    return ax0.call(this, V, a, t, due, dir);
  };
}

// ---------------------------------------------------------------- his entrance and his fall
// the lamp he lights: it hangs on a chain from the roof till he's beaten. H: { x, y, lit (when), out (when) }
function wickDrawLamp(q, H, t) {
  const sw = 1.6 * Math.sin(t * 1.3) + (H.lit && t > H.lit ? 3 * Math.sin((t - H.lit) * 5) * Math.exp(-(t - H.lit) * 1.2) : 0), x = Math.round(H.x + sw), y = Math.round(H.y), on = H.lit && t >= H.lit && !(H.out && t >= H.out), r = (X, Y, w, h, c) => { q.fillStyle = c; q.fillRect(X, Y, w, h); };
  for (let i = 0; i < y - 17; i++) { const X = Math.round(H.x + sw * i / y); if (i % 4 < 3) r(X, i, 1, 1, i % 4 === 1 ? '#8c94a6' : '#3a3f4c'); else r(X - 1, i, 3, 1, '#23262f'); }
  r(x - 1, y - 18, 3, 3, '#84581c'); r(x - 3, y - 15, 7, 2, '#3a220a'); r(x - 4, y - 13, 9, 1, '#c8943a'); r(x - 5, y - 12, 11, 2, '#84581c'); r(x - 5, y - 12, 4, 1, '#ffe49a');
  r(x - 4, y - 10, 9, 12, on ? '#7a3c0c' : '#14161f'); if (on) { r(x - 3, y - 9, 7, 10, '#d8841c'); r(x - 2, y - 7, 5, 7, '#f8b43c'); wickDraw(q, x, y - 1, 7 + 0.5 * Math.sin(t * 11), 0.6 * Math.sin(t * 5), WICK_GOLD); }
  for (const X of [-4, 0, 4]) if (X || !on) r(x + X, y - 10, 1, 12, X < 0 ? '#c8943a' : '#5e3c14'); r(x - 5, y + 2, 11, 1, '#c8943a'); r(x - 4, y + 3, 9, 2, '#84581c'); r(x - 1, y + 5, 3, 1, '#3a220a');
}
function wickHang(V, v) {
  const H = V.wickLamp = { x: v.u.x + V.dirOf(v.u) * 24, y: Math.max(64, v.u.y - 140), lit: null, out: null };
  (V.props || (V.props = [])).push({ F: V.F, t0: -9, t1: 1e6, y: () => v.u.y - 60, draw: (q, t) => { if (!V.F || V.wickLamp !== H) return; wickDrawLamp(q, H, t); } }); return H;
}
// He comes in out of the dark with his pole, finds the lamp over the stage unlit, and lights it. It's a lighter place for it.
ARRIVE.lamplighter = {
  len: 3.6, keys: [[0, 'arWalk', 0], [1.25, 'arWalk', 0], [1.5, 'arSee', 0.24, 'out'], [1.75, 'arSee', 0], [2.05, 'arReach', 0.3], [2.3, 'arTouch', 0.24], [2.6, 'arTouch', 0], [2.9, 'arNod', 0.28], [3.12, 'arNod', 0], [3.5, 'idle', 0.36]],
  at(v, s) { return { dx: s < 1.3 ? lerp(LIFE.edge(v, 40), 0, 1 - Math.pow(1 - clamp(s / 1.3, 0, 1), 1.2)) : 0, dy: 0, alpha: smooth(clamp((s - 0.05) / 0.4, 0, 1)) }; },
  cues: [
    [0.0, (V, v, t) => { v.wickArr = t; wickHang(V, v); for (const s of [0.1, 0.5, 0.9]) Sfx.play('wickCoat', s); }],
    [2.34, (V, v, t) => { const H = V.wickLamp; if (!H) return; H.lit = t; Sfx.play('wickFlare'); Sfx.play('wickTink', 0.1); Fx.kind('wickGlint', { x: H.x, y: H.y - 3, t0: t, life: 0.4, s: 15 }); V.lights.push({ x: H.x, y: H.y, r: 150, col: [255, 190, 90], a: 0.5, t0: t, life: 0.7 }); H.L = [{ x: H.x, y: H.y + 10, r: 110, col: [255, 184, 92], a: 0.22, t0: t, life: 1e6 }, { x: H.x, y: v.u.y, r: 130, col: [255, 176, 84], a: 0.1, t0: t, life: 1e6 }]; V.lights.push(...H.L); }],
    [2.62, (V, v) => { v.wickArr = null; }]],
};
// Down on one knee by the pole. He looks up at it, brings it down, and puts his own taper out between two fingers. The lamp goes with it.
FALL.lamplighter = {
  len: 3.7, lie: 0.3, keys: [[0, 'flHit', 0.1, 'out'], [0.24, 'flHit', 0], [0.62, 'flKnee', 0.36, 'in'], [0.86, 'flLook', 0.22], [1.15, 'flLook', 0], [1.6, 'flDown', 0.42], [1.95, 'flPinch', 0.3], [2.2, 'flPinch', 0], [2.5, 'flOut', 0.28], [2.7, 'flOut', 0], [3.15, 'flDone', 0.42, 'in'], [3.7, 'flDone', 0]],
  cues: [[0.0, (V, v, t) => { v.wickFall = t; v.wickFallLit = !v.wickP || v.wickP.tl > 0; Sfx.play('wickCoat'); }],
    [0.6, (V, v, t) => { Sfx.play('wickKnee'); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 4, t0: t }); }],
    [2.12, (V, v, t) => { const p = v.wickG ? wickPt(v, v.wickG.wick) : { x: v.x, y: v.y - 30 }, H = V.wickLamp; if (v.wickFallLit) { Sfx.play('wickHiss'); Fx.kind('wickSmoke', { x: p.x, y: p.y, t0: t, life: 1.7, n: 52, seed: 1 }); } if (H && H.lit) { H.out = t + 0.22; if (H.L) for (const l of H.L) l.life = t + 0.22 - l.t0; Sfx.play('wickHiss', 0.22); for (let i = 0; i < 2; i++) Fx.kind('wickSmoke', { x: H.x + i * 3 - 1, y: H.y - 18, t0: t + 0.24 + 0.1 * i, life: 1.6, n: 40, seed: 4 + i }); } }],
    [3.1, () => Sfx.play('wickCoat')]],
};

// ---------------------------------------------------------------- sounds: brass, cloth, a small flame
Object.assign(SOUNDS, {
  wickStep(S, t) { S.burst(t, { dur: 0.025, f: 1500, q: 2, gain: 0.06 }); S.thump(t, { f0: 150, f1: 70, dur: 0.06, gain: 0.09 }); },
  wickCoat(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 900, f1: 500, q: 0.8, gain: 0.035, attack: 0.1 }); },
  wickWhirl(S, t) { for (let i = 0; i < 4; i++) S.swish(t + i * i * 0.012 + i * 0.1, { dur: 0.14, f0: 500, fp: 1900 - 220 * i, f1: 500, q: 1.2, gain: 0.12 - 0.015 * i, peak: 0.5 }); S.ring(t + 0.5, { f: 2080, dur: 0.5, gain: 0.03, parts: [1, 2.76] }); },
  // the bell set down on a head: one small clear note
  wickTink(S, t) { S.ring(t, { f: 1568, dur: 1.1, gain: 0.12, parts: [1, 2.76, 5.4] }); S.burst(t, { dur: 0.012, f: 5200, q: 2, gain: 0.08 }); },
  // and brought down on it
  wickClang(S, t) { S.burst(t, { dur: 0.04, f: 2400, q: 0.8, gain: 0.32 }); S.thump(t, { f0: 230, f1: 60, dur: 0.16, gain: 0.45 }); S.ring(t, { f: 784, dur: 1.5, gain: 0.2, parts: [1, 2.0, 2.76, 4.07, 5.4] }); S.ring(t + 0.01, { f: 787, dur: 1.3, gain: 0.1, parts: [1, 2.76] }); },
  wickWaltz(S, t) { S.swish(t, { dur: 1.1, f0: 240, fp: 900, f1: 420, q: 0.9, gain: 0.13, peak: 0.75 }); for (const [i, f] of [392, 523, 494].entries()) S.ring(t + 0.12 + i * 0.35, { f: f * 2, dur: 0.5, gain: 0.025, parts: [1, 2.76] }); },
  wickSweep(S, t, o = {}) { S.swish(t, { dur: 0.3, f0: 300, fp: 1300 - 150 * (o.i || 0), f1: 260, q: 0.9, gain: 0.24, peak: 0.65 }); },
  wickCrack(S, t, o = {}) { const k = 1 - 0.07 * (o.i || 0); S.burst(t, { dur: 0.05, f: 1700 * k, q: 0.8, gain: 0.32 }); S.thump(t, { f0: 210 * k, f1: 50, dur: 0.18, gain: 0.46 }); S.ring(t, { f: 620 * k, dur: 0.4, gain: 0.07, parts: [1, 2.4, 3.9] }); },
  wickFeed(S, t, o = {}) { S.noise(t, 0.09, { filter: 'bandpass', f0: 1200 + 130 * (o.i || 0), f1: 900, q: 1.5, gain: 0.07, attack: 0.02 }); S.burst(t + 0.08, { dur: 0.015, f: 900, q: 2, gain: 0.05 }); },
  wickHitch(S, t) { S.ring(t, { f: 1180, dur: 0.25, gain: 0.08, parts: [1, 2.4] }); S.burst(t, { dur: 0.02, f: 2600, q: 2, gain: 0.09 }); },
  wickTug(S, t) { S.swish(t - 0.02, { dur: 0.26, f0: 700, fp: 2000, f1: 300, q: 1, gain: 0.24, peak: 0.25 }); S.burst(t, { dur: 0.06, f: 800, q: 1, gain: 0.28 }); S.thump(t, { f0: 240, f1: 80, dur: 0.14, gain: 0.34 }); },
  wickSlam(S, t) { S.thump(t, { f0: 170, f1: 34, dur: 0.3, gain: 0.55 }); S.burst(t, { dur: 0.06, f: 1000, q: 0.8, gain: 0.24 }); S.debris(t + 0.05, 8, 0.4, 400, 1400, 0.045); },
  // one small flame lighting off another: each a step higher
  wickCatch(S, t, o = {}) { const i = o.i || 0, f = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093][Math.min(10, i)]; S.noise(t, 0.12, { filter: 'bandpass', f0: 1500, f1: 3200, q: 1, gain: 0.05, attack: 0.02 }); S.ring(t, { f, dur: 0.35, gain: 0.035, parts: [1, 2.76] }); },
  wickRise(S, t) { S.swish(t, { dur: 0.22, f0: 300, fp: 1600, f1: 2400, q: 0.9, gain: 0.2, peak: 0.8 }); },
  wickWall(S, t) { S.noise(t, 0.7, { filter: 'lowpass', f0: 700, f1: 5200, gain: 0.34, attack: 0.02 }); S.thump(t, { f0: 150, f1: 34, dur: 0.4, gain: 0.5 }); S.noise(t + 0.15, 0.6, { filter: 'bandpass', f0: 1400, f1: 400, q: 0.7, gain: 0.14, attack: 0.05 }); },
  wickMatch(S, t) { S.noise(t, 0.07, { filter: 'bandpass', f0: 3200, f1: 5200, q: 1, gain: 0.16, attack: 0.004 }); S.noise(t + 0.07, 0.4, { filter: 'bandpass', f0: 4200, f1: 1600, q: 0.8, gain: 0.12, attack: 0.02 }); },
  wickFlare(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 600, f1: 3600, gain: 0.16, attack: 0.04 }); for (const [i, f] of [784, 1047, 1319].entries()) S.ring(t + i * 0.05, { f, dur: 0.8, gain: 0.04, parts: [1, 2.76] }); },
  wickPuff(S, t) { S.noise(t, 0.12, { filter: 'bandpass', f0: 1800, f1: 700, q: 0.9, gain: 0.08, attack: 0.01 }); },
  wickHiss(S, t) { S.noise(t, 0.5, { filter: 'highpass', f0: 5200, f1: 2600, gain: 0.08, attack: 0.01 }); },
  wickHome(S, t) { for (const [i, f] of [1047, 1568].entries()) S.ring(t + i * 0.07, { f, dur: 0.7, gain: 0.07, parts: [1, 2.76] }); },
  wickKnee(S, t) { S.thump(t, { f0: 140, f1: 48, dur: 0.16, gain: 0.3 }); S.ring(t + 0.02, { f: 988, dur: 0.6, gain: 0.04, parts: [1, 2.76] }); },
});
