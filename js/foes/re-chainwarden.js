'use strict';
// AREAS 1 TO 3, AGAIN: the Chain Warden (docs/plan/90-areas-1-to-3-again.md). Loaded last. Rules: chainwarden-moves.js, body: chainwarden.js, the chain across the stage and the sounds: chainwarden-fx.js.
//
// A gatekeeper who has decided that one of you isn't leaving. He's slow and never angry: he hangs his weight on the chain and lets that do it. Everything he does
// happens in the chain. It lies across the whole stage, and what hits you is what it does at the far end: it whips round you, stands up behind you, lifts the flags as it runs.
// Rail Slam is his moment: the chain goes up in one loop, stands there, and comes down along its whole length, link after link, from him to you.

for (const id of ['cwdLock', 'cwdYank', 'cwdSlack', 'cwdRail', 'cwdDrop']) FOE_SHAPES[id] = () => {};
const RECW_IRON = clbRamp(['#07060c', '#23212e', '#4c4a5c', '#a8a6bc']);

// ================================================================ the body: a hood you can see the edge of, three folds down the gown
CWDK.ramps = Object.assign({}, CWDK.ramps, { cloth: ['#0c0918', '#231c40', '#43376e', '#9488c8'], clothF: ['#080612', '#171230', '#2c2450', '#5a4e90'] }); Object.assign(CWDK.pal, { c: '#0c0918', C: '#2a2248', d: '#4a3e78', D: '#8a7ec0', r: '#a0701c' }); CWDK.ch = null;
{ const b0 = clbBody; clbBody = function (C, p, R, G, ch, o) { if (C !== CWDK) return b0(C, p, R, G, ch, o); const m = o.mid; return b0(C, p, R, G, ch, Object.assign({}, o, { mid() { const h = { x: (G.front.H.x + G.back.H.x) / 2, y: G.hipY }, a = Math.min(G.front.F.x, G.back.F.x) - 3, b = Math.max(G.front.F.x, G.back.F.x) + 3; for (const k of [0.16, 0.42, 0.8]) { const x0 = h.x - 4 + 8 * k, x1 = lerp(a, b, k) - (p.sw || 0) * 0.7; prLine({ x: x0, y: h.y + 3 }, { x: x1, y: -4 }, R.cloth.d, true); prLine({ x: x0 + 1, y: h.y + 4 }, { x: x1 + 1, y: -5 }, R.cloth.h, true); } if (m) m(); } })); }; }
{
  const P = CWD_POSES, on = (n, from, o) => { P[n] = Object.assign({}, P[from], o); };
  // Lock On: hammer thrower. Feet wide, all of it from the hips; he falls a step after it
  on('reCwUp', 'lkUp', { drop: 4, ff: 14, fb: -13, lean: -6, rHx: -2, rHy: -52 }); on('reCwRound', 'lkRound', { drop: 7, ff: 15, fb: -14, lean: 4, rHx: 6, rHy: -52, ll: 32 }); on('reCwRoundB', 'lkRoundB', { drop: 10, ff: 17, fb: -15, lean: -10, rHx: -9, rHy: -46, ll: 34, ffy: 5, tip: -10 });
  on('reCwThrow', 'lkThrow', { drop: 6, lean: 16, ff: 22, fb: -15, rHx: 26, rHy: -40, lHx: -13, lHy: -28 }); on('reCwThru', 'lkThru', { drop: 10, lean: 20, tip: 12, ff: 25, fb: -11, fby: 6, rHx: 27, rHy: -24, lHx: -14, lHy: -30 });
  // Yank: his back to them, the chain over his shoulder, a man walking uphill
  on('reCwTug', 'yaTug', { lean: -9, drop: 6, tip: -8, rHx: 4, lHx: 10 });
  on('reCwTurn', 'yaSink', { fl: 0, drop: 5, lean: 3, ff: 10, fb: -9, rHx: 5, rHy: -40, lHx: 10, lHy: -36, sl: 0.1, tip: 2 }); on('reCwHaul', 'yaSink', { fl: 0, drop: 11, lean: 20, ff: 22, fb: -17, fby: 2, rHx: 11, rHy: -39, lHx: 17, lHy: -34, sl: 0, tip: 20 }); on('reCwHaulF', 'reCwHaul', { drop: 13, lean: 23, ff: 26, rHx: 14, rHy: -36, lHx: 20, tip: 26 });
  // Slack and Snap: one lazy arm; then both, from far over his head
  on('reCwFlick', 'slFlick', { drop: 2, lean: -3, rHx: 16, rHy: -47, tip: -4 }); on('reCwHigh', 'slHigh', { drop: -1, lean: -15, tip: -16, ff: 14, fb: -14, ffy: 7, rHx: -9, rHy: -56, lHx: -1, lHy: -57 }); on('reCwCrack', 'slCrack', { drop: 13, lean: 21, tip: 18, ff: 24, fb: -16, rHx: 27, rHy: -17, lHx: 22, lHy: -19 }); on('reCwCrackF', 'slCrackF', { drop: 14, lean: 20, tip: 22, ff: 24, fb: -16, rHx: 26, rHy: -13, lHx: 21, lHy: -15 });
  on('raSink', 'raSink', { drop: 15, lean: 17, tip: 20, ff: 16, fb: -14, rHy: -13, lHy: -14 }); on('raTop', 'raTop', { lean: -14, tip: -18, ff: 11, fb: -13, ffy: 6 }); on('raDown', 'raDown', { drop: 16, lean: 21, tip: 20, ff: 22, fb: -16 }); on('raDownF', 'raDownF', { drop: 18, lean: 22, tip: 26, ff: 22, fb: -16 });
  // Lock and Drop
  on('drBack', 'drBack', { lean: -9, drop: 9, ff: 14, fb: -14, rHx: -17, rHy: -25, la: 166 }); on('drLow', 'drLow', { lean: 14, drop: 11, ff: 22, fb: -15, rHx: 23, rHy: -21, la: 26 }); on('drTop', 'drTop', { lean: -15, tip: -16, ff: 14, fb: -14, ffy: 7, rHx: -9, lHx: -3 }); on('drOver', 'drOver', { drop: 15, lean: 20, tip: 22, ff: 21, fb: -13 }); on('drOverF', 'drOverF', { drop: 17, lean: 21, tip: 30, ff: 21, fb: -13, rHy: -19 });
  // hit: the lock swings out and takes him round with it
  on('reCwHurt', 'idle', { lean: -13, tip: -22, drop: 4, ff: 15, fb: -10, ffy: 3, rHx: 22, rHy: -40, la: 12, ll: 26, lHx: -10, lHy: -34 }); on('reCwSway', 'idle', { lean: 6, tip: 10, drop: 5, ff: 12, fb: -11, rHx: 6, rHy: -28, la: 142, ll: 24, lHx: 12, lHy: -28 }); on('reCwHurtB', 'hold', { lean: -17, tip: -24, drop: 7, ff: 17, fb: -11, ffy: 4, rHx: 12, rHy: -34, lHx: 2, lHy: -36, sl: 0.1 });
  reKeys('cwdLock', { lead: [[0.24, 'lkSet', 0.24], [0.56, 'reCwUp', 0.3], [0.86, 'reCwRound', 0.3, 'lin'], [1.12, 'reCwRoundB', 0.26, 'lin']], blows: [[[-0.3, 'reCwThrow', 0.18, 'in'], [-0.04, 'reCwThru', 0.24, 'out']]], tail: [[0.36, 'lkWatch', 0.32], [0.88, 'idle', 0.4]] });
  reKeys('cwdYank', { blows: [[[0, 'reCwTug', 0.14, 'in'], [0.16, 'yaTugF', 0.15, 'out']], [[-0.5, 'yaReachB', 0.22], [-0.24, 'reCwTurn', 0.24], [0, 'reCwHaul', 0.2, 'in'], [0.2, 'reCwHaulF', 0.2, 'out']]], tail: [[0.34, 'reCwHaulF', 0], [0.62, 'yaEase', 0.28], [0.98, 'idle', 0.36]] });
  reKeys('cwdSlack', { lead: [[0.3, 'slLoose', 0.3], [0.62, 'slDip', 0.28], [0.84, 'reCwFlick', 0.18, 'in']], blows: [[[-0.12, 'slFlickF', 0.2, 'out']], [[-0.44, 'slLoose', 0.2], [-0.18, 'reCwHigh', 0.26, 'out'], [0, 'reCwCrack', 0.16, 'in'], [0.18, 'reCwCrackF', 0.18, 'out']]] });
  MOVES.cwdRail.camTall = 158; MOVES.cwdLock.camTall = 104; MOVES.cwdDrop.camTall = 100;
}

// ================================================================ the chain
{
  // two ripples you can follow all the way; pulled straight it stands off the ground and sings
  const l0 = cwdLine; cwdLine = function (v, t, a) {
    const C = l0(v, t, a); if (!C || !a) return C; const P = C.P, n = P.length - 1, u = v.u, dir = View.dirOf(u);
    if (a.id === 'cwdSlack') for (const [s, e, h, w] of [[a.blows[0].L - 0.36, a.blows[0].L, 30, 0.1], [a.blows[1].L - 0.17, a.blows[1].L, 26, 0.09]]) if (t > s && t < e + 0.03) for (let i = 0; i <= n; i++) { const z = (i / n - (t - s) / (e - s)) / w; P[i].y -= h * Math.exp(-z * z); P[i].x += dir * 7 * z * Math.exp(-z * z); }
    if (a.id === 'cwdYank') for (const b of a.blows) { const s = t - b.L; if (s < -0.05 || s > 0.5) continue; const k = clamp((s + 0.05) / 0.05, 0, 1) * (1 - smooth(clamp((s - 0.22) / 0.26, 0, 1))), A = P[0], E = P[n]; for (let i = 1; i < n; i++) { const f = i / n; P[i].y = lerp(P[i].y, lerp(A.y, E.y - 14, f) + Math.sin(f * 30 + t * 110) * 3 * Math.max(0, 1 - s * 5) * Math.sin(Math.PI * f), k); P[i].x = lerp(P[i].x, lerp(A.x, E.x, f), k); } }
    return C;
  };
}
const reCwLay = (q, st, P, s, rim) => clbLine(q, st, clbSmooth(P, 3), L => clbChain(L, RECW_IRON, s), rim || '#b8a8ff');
// behind them: the chain going once and a half round them, in from the side it was thrown from, then it slackens and drops      { x, y: the floor, dir, life }
FX_KINDS.reCwWrap = (q, e, u, dt) => { const g = clamp((dt + 0.03) / 0.13, 0, 1), dn = clamp((dt - 0.2) / 0.26, 0, 1), S = e.S || (e.S = [{}, {}]); [[-13, 21, 7, 1], [-31, 17, 6, 0.86]].forEach(([y, rx, ry, w], n) => { const k = clamp(g * 1.7 - n * 0.5, 0, 1); if (k <= 0.05 || u > 0.94) return; const P = [], m = 9; for (let i = 0; i <= m * k; i++) { const a = Math.PI * (1.04 + 0.92 * i / m), f = dn * dn; P.push({ x: e.x - e.dir * Math.cos(a) * -(rx + 9 * f), y: Math.min(e.y - 1, e.y + y + Math.sin(a) * ry + f * (Math.abs(y) + 4) + 3 * Math.sin(i * 1.9) * f) }); } if (P.length > 2) reCwLay(q, S[n], P, 1.15 * w); }); };
// behind them: the loose end of it thrown up by the pull. kind 0: a bow, over and down. 1: standing up like a snake, and the last links burst open       { x, y, dir, H, W, k, life }
FX_KINDS.reCwBight = (q, e, u, dt) => { const g = easeOut(clamp((dt + 0.03) / 0.12, 0, 1)), dn = clamp((dt - 0.18) / 0.3, 0, 1), st = e.S || (e.S = {}), H = e.H * g * (1 - dn * dn), P = [], d = e.dir, n = 10; if (u > 0.95) return;
  for (let i = 0; i <= n; i++) { const z = i / n; if (!e.k) P.push({ x: e.x + d * (e.W * (z + 0.12 * Math.sin(z * TAU)) - 4), y: Math.min(e.y + 1, e.y - H * Math.pow(Math.sin(Math.PI * Math.min(1, z * 1.02)), 0.75) + 2 * Math.sin(i * 2) * dn) }); else P.push({ x: e.x + d * (6 + 15 * Math.sin(z * 4.7 + 0.4 - dt * 7) * (0.35 + z) + e.W * z * z * (0.6 + 0.9 * dn)), y: Math.min(e.y + 1, e.y - H * (z < 0.86 ? z * 1.12 : 0.963 - (z - 0.86) * 1.3) + 2 * Math.sin(i * 2) * dn) }); }
  reCwLay(q, st, P, e.s || 1.35); if (e.k && dt > 0) for (let i = 0; i < 2; i++) { const f = A1FX.fly(P[n].x, e.y - e.H, d * (50 + 60 * i), 90 - 50 * i, 430, dt, e.y), a = dt * (13 - 5 * i) + i; for (let k = 0; k < 13; k++) { const b = a + 0.5 + k / 13 * 5.1; fxPx(q, Math.round(f.x + Math.cos(b) * 4.4), Math.round(f.y + Math.sin(b) * 2.8), k < 7 ? '#a8a6bc' : '#4c4a5c'); fxPx(q, Math.round(f.x + Math.cos(b) * 3.4), Math.round(f.y + Math.sin(b) * 1.9), '#07060c'); } } };
// the flags under it knocked up one after another as it goes over them, with dust out of the joints      { A, E: from him to them, t1: how long it takes to get there, h, stay: they stay cracked, life }
FX_FLOOR.add('reCwRow'); FX_KINDS.reCwRow = (q, e, u, dt) => { const { A, E } = e, M = Stage.M, L = Math.hypot(E.x - A.x, E.y - A.y), n = Math.max(2, Math.floor(L / 9)), T = e.T || (e.T = RE_G()); for (let i = 0; i <= n; i++) { const k = i / n, s = dt - e.t1 * k, x = Math.round(lerp(A.x, E.x, k)), y = Math.round(lerp(A.y, E.y, k)) - 6; if (s <= 0) continue; const h = Math.round(e.h * (0.6 + 0.7 * hash2(i, 1, 3)) * (0.5 + 0.7 * k) * Math.max(0, Math.sin(Math.PI * Math.min(1, s / 0.24)))), gone = clamp((s - 0.25) / 0.45, 0, 1); if (h > 0) { try { q.drawImage(Stage.bg, x + M - 4, y + M, 9, 11, x - 4, y - h, 9, 11); } catch (er) { return; } q.fillStyle = '#0b0716'; q.fillRect(x - 4, y + 11 - h, 9, h); q.fillStyle = T[4]; q.fillRect(x - 4, y - h, 9, 1); }
  if (e.stay && u < 0.9) { q.fillStyle = T[0]; q.fillRect(x - 4, y + 6 + Math.round(3 * (hash2(i, 5, 3) - 0.5)), 6, 1); if (hash2(i, 6, 3) > 0.5) q.fillRect(x + Math.round(5 * hash2(i, 7, 3)) - 3, y + 2, 1, 7); }
  if (gone < 1) { const H = (5 + 10 * hash2(i, 2, 3)) * (0.5 + 0.6 * k) * easeOut(clamp(s / 0.16, 0, 1)); for (let j = 0; j < H; j++) { const w = 3 - 2.4 * j / H; for (let a = -Math.ceil(w); a <= w; a++) if (hash2(x + a, j, 7) > gone + 0.3 * j / H) fxPx(q, x + a + Math.round(2 * Math.sin(j * 0.4 + i)), y + 6 - j - Math.round(4 * gone), T[j > H * 0.6 ? 3 : a < 0 ? 4 : 2]); } } } };
// Rail Slam: the last links of it driven into the floor behind them, standing up out of a broken flag, black, one gold edge      { x, y, dir, life }
FX_KINDS.reCwLinks = (q, e, u, dt) => { const g = easeOut(clamp((dt + 0.03) / 0.1, 0, 1)) * (1 + 0.06 * Math.sin(dt * 46) * Math.exp(-dt * 9)), dn = smooth(clamp((dt - 0.5) / 0.4, 0, 1)), d = e.dir, st = e.S || (e.S = {}), a = Math.round((58 + 34 * dn) / 4) * 4, key = a + '|' + d, big = 5; if (g <= 0) return;
  q.save(); q.beginPath(); q.rect(e.x - 90, e.y - 130, 180, 132); q.clip(); clbStamp(q, st, key, [-74, -92, 74, 22], () => { const P = [{ x: -d * 4, y: 16 }]; let x = -d * 4, y = 16; [0, 14, 34].forEach(b => { const r = (a - b * 0.9) * D2R; x += d * Math.cos(r) * 22; y -= Math.sin(r) * 22; P.push({ x, y }); }); clbChain(P, RECW_IRON, big); }, e.x, e.y + 40 * (1 - g) + 34 * dn, { rim: '#ffd268' }); q.restore(); };
// shut: the light comes out of the keyhole, once
FX_KINDS.cwdShut = (q, e, u) => { const k = clamp((u - 0.26) / 0.1, 0, 1) * (1 - clamp((u - 0.4) / 0.5, 0, 1)); if (k <= 0) return; for (let y = -5; y <= 7; y++) { const w = (y < 0 ? Math.sqrt(Math.max(0, 11 - (y + 2) * (y + 2))) : 1.4 + y * 0.26) * k; q.fillStyle = CWDF_G[k > 0.7 ? 0 : 1]; q.fillRect(Math.round(e.x - w), Math.round(e.y + y), Math.max(1, Math.round(w * 2)), 1); } };
FX_KINDS.cwdOpen = (q, e, u, dt) => { const S = e.S || (e.S = [{}, {}]); if (u > 0.92) return; [-1, 1].forEach((s, n) => { const k = easeOut(clamp(dt / 0.2, 0, 1)), f = clamp((dt - 0.12) / 0.3, 0, 1), P = []; for (let i = 0; i <= 5; i++) { const z = i / 5; P.push({ x: e.x + s * (7 + (13 + 10 * z) * k + 10 * z), y: Math.min(e.fy, e.y - (18 * Math.sin(z * 2.4) + 6) * k * (1 - f * f) + f * f * (e.fy - e.y)) }); } reCwLay(q, S[n], P, 1.05, '#ffe69c'); }); };

{
  const A = ART.chainwarden, act0 = A.actFx, st0 = A.state, hf0 = A.hitFx, HK = ['lean', 'tip', 'drop', 'ff', 'fb', 'ffy', 'rHx', 'rHy', 'lHx', 'lHy', 'la', 'll'];
  A.actFx = function (V, a, t, due, dir) {
    const id = a.id, B = a.blows || [], av = V.of(a.actor); if (!av || !/^cwd/.test(id)) return act0.apply(this, arguments);
    reOld(act0, this, arguments, V, k => (k === 'cwdCrack' || k === 'krFloorRing' || k === 'cwdBoards' ? null : undefined), { lamp: 0.3, sparks: true });
    const K = reDo(V, a, t, due, dir), u = a.actor, T0 = a.t0, ply = (n, T, o) => { try { Sfx.play(n, Math.max(0, T - t), o); } catch (e) { /* no sound */ } }, foot = { x: u.x + dir * 24, y: u.y + 3 };
    const bight = (T, v, o) => Fx.kind('reCwBight', Object.assign({ x: v.u.x + dir * 4, y: v.u.y + 1, dir, H: 40, W: 34, k: 0, t0: T, life: 0.5, hitBehind: v.u }, o)), row = (T, v, o) => Fx.kind('reCwRow', Object.assign({ x: (foot.x + v.u.x) / 2, y: u.y, A: foot, E: { x: v.u.x, y: v.u.y + 3 }, t1: 0.12, h: 5, t0: T, life: 1.2, floor: true }, o));
    if (id === 'cwdLock') {
      for (const [s, r] of [[0.58, 15], [0.86, 18], [1.1, 24]]) K.once('sp' + s, T0 + s, T => K.dust('sd' + s, T, av.x - dir * 6, u.y + 3, r, { life: 0.5 }));
      K.hit(0, (b, x, y, out, v) => { const T = b.L; if (out) return; Fx.kind('reCwWrap', { x: v.u.x, y: v.u.y, dir, t0: T, life: 0.5, hitBehind: v.u }); K.jolt('lj', T, 3.6, { dir, len: 0.18 }); K.dust('ld', T, v.u.x, v.u.y + 3, 14, { life: 0.5 }); });
    }
    if (id === 'cwdYank') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L; row(T, v, { t1: 0.01, h: i ? 5 : 2, life: 0.8 }); if (!out) { bight(T, v, i ? { H: 66, W: 56, s: 1.5, life: 0.56 } : { H: 34, W: 30 }); K.furrow('yf' + i, T, [[T, v.u.x + dir * 6, v.u.y + 1, 1], [T + 0.16, v.u.x - dir * (12 + 16 * i), v.u.y + 2, 1.8 + i]], { life: 3 }); K.furrow('yg' + i, T, [[T, v.u.x + dir * 9, v.u.y + 5, 1], [T + 0.16, v.u.x - dir * (9 + 16 * i), v.u.y + 6, 1.8 + i]], { life: 3 }); } K.jolt('yj' + i, T, 2.6 + 3 * i, { dir: -dir, len: 0.16 + 0.06 * i }); K.dust('yd' + i, T, u.x - dir * 4, u.y + 3, 12 + 10 * i, { life: 0.5 }); }));
    if (id === 'cwdSlack') {
      if (K.live(0)) K.once('r0', B[0].L - 0.34, T => { const v = K.tv(B[0]); if (v) { row(T, v, { t1: 0.34, h: 6 }); for (let i = 0; i < 6; i++) ply('edgTap', T + 0.05 * i, { k: 0.6 + 0.06 * i }); } });
      if (K.live(1)) K.once('r1', B[1].L - 0.16, T => { const v = K.tv(B[1]); if (v) row(T, v, { t1: 0.15, h: 7 }); });
      K.hit(0, (b, x, y, out, v) => { const T = b.L; bight(T, v, { x: v.u.x - dir * 12, H: 44, W: 52, s: 1.3 }); K.dust('s0', T, v.u.x + dir * 10, v.u.y + 3, 18, { life: 0.6 }); K.jolt('sj0', T, 2.6, { up: true, len: 0.15 }); });
      K.hit(1, (b, x, y, out, v) => { const T = b.L; bight(T, v, { x: v.u.x + (out ? dir * 12 : dir * 4), H: 86, W: 30, k: 1, s: 1.6, life: 0.6 }); K.brk('sb', T, v.u.x + dir * 10, v.u.y + 3, 20, { life: 2.6 }); K.jolt('sj1', T, 5, { dir, len: 0.18 }); });
    }
    if (id === 'cwdRail') {
      if (K.live(0)) K.once('zip', B[0].L - 0.13, T => { const v = K.tv(B[0]); if (!v) return; row(T, v, { t1: 0.13, h: 9, stay: true, life: 2.6 }); for (let i = 0; i < 8; i++) ply('cwdClank', T + 0.016 * i, { k: 0.25 + 0.05 * i }); });
      K.hit(0, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? -dir * 4 : dir * 6), Y = v.u.y; Fx.kind('reCwLinks', { x: X + dir * 6, y: Y + 3, dir, t0: T, life: 0.95, hitBehind: v.u }); K.brk('rb', T, X + dir * 2, Y + 5, 42, { life: 3.4 }); K.spray('rs', T, X + dir * 12, Y + 3, { w: 13, h: 46, lean: 18, n: 26, hitBehind: v.u }); K.dust('rd', T, X, Y + 5, 34, { life: 0.8 }); K.jolt('rj', T, 7.4, { down: true, len: 0.32 }); });
    }
    if (id === 'cwdDrop') {
      K.hit(0, (b, x, y, out, v) => { const T = b.L, X = v.u.x, Y = v.u.y; if (!out) bight(T, v, { x: X - dir * 16, y: Y + 1, H: 19, W: 74, s: 1.2, life: 0.42 }); K.dust('dd0', T, X, Y + 4, 20, { life: 0.5 }); K.jolt('dj0', T, 3, { dir, len: 0.15 }); });
      K.hit(1, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? -dir * 16 : dir * 8), Y = v.u.y; Fx.kind('reGtFlags', { x: X, y: Y + 2, L: [[X - dir * 15, Y + 3, 27, 21, -dir * 13], [X + dir * 21, Y + 1, 36, 38, dir * 19, 0.02]], warm: 0, seed: 4, t0: T, life: 1.2, stand: 0.4, hitBehind: v.u }); K.brk('db', T, X, Y + 5, 32, { life: 3.4 }); K.spray('ds', T, X + dir * 6, Y + 3, { w: 12, h: 34, lean: 12, n: 20, hitBehind: v.u }); K.dust('dd1', T, X, Y + 5, 26, { life: 0.7 }); K.jolt('dj1', T, 5.6, { down: true, len: 0.24 }); });
    }
  };
  A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); v.reCw = { t, k: 0.7 + 0.4 * clamp(k || 0, 0, 1) }; };
  A.state = function (v, p, t, a) {
    const h = v.reCw, q = h ? t - h.t : 9, mine = a && a.actor === v.u; if (h && q >= 0 && q < 1.2 && !v.u.down && !mine) { const on = !!v.u.cwdOn, D1 = CWD_POSES[on ? 'reCwHurtB' : 'reCwHurt'], k = Math.min(1, easeOut(clamp(q / 0.09, 0, 1)) * (1 - smooth(clamp((q - 0.18) / 0.3, 0, 1))) * h.k), m = on ? 0 : castBump(q, 0.36, 0.72, 0.24, 0.42) * Math.min(1, h.k); for (const n of HK) { p[n] = lerp(p[n], D1[n], k); if (m > 0) p[n] = lerp(p[n], CWD_POSES.reCwSway[n], m); } }
    // his weight against the lock's while it goes round
    if (mine && a.id === 'cwdLock') { const s = t - a.t0, k = castBump(s, 0.5, 1.26, 0.14, 0.12); if (k > 0) { p.lean -= 6 * Math.cos(p.la * D2R) * k; p.rHx += 5 * Math.cos(p.la * D2R) * k; p.sw = -7 * Math.cos((p.la - 50) * D2R) * k; } }
    const sw = p.sw; st0.call(this, v, p, t, a); if (mine && a.id === 'cwdLock' && t - a.t0 > 0.5 && t - a.t0 < 1.26) p.sw = clamp(p.sw + sw, -9, 9);
  };
  A.cineDark = function (V, a, t) { if (a.id !== 'cwdRail' || !a.blows[0]) return 0; return 0.34 * smooth(clamp((t - a.t0 - 0.6) / 0.5, 0, 1)) * (1 - smooth(clamp((t - a.blows[0].L + 0.1) / 0.14, 0, 1))); };
}
