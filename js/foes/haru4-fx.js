'use strict';
// LORD HARU: the sword by itself, the petals holding it, the cup he throws, and the flower that shuts (plan 74, step 5). The timing: haru4-moves.js.
HR_LOOSE.swd = HR_LOOSE.shut = HR_LOOSE.cup = 1; HR_MARK.shut = 1; HR_STEEL.swd = 0.2;

// where the loose sword is: the guard, and which way it points
function hrSwAt(V, s) {
  let i = V.findIndex(k => s < k[0]); if (i === 0) i = 1; if (i < 0) { const e = hrVLast(V); return { x: e[1], y: e[2], a: e[3] }; }
  const A = V[i - 1], B = V[i], k = clamp((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), e = B[4], m = e === 'in' ? Math.pow(k, 2.4) : e === 'out' ? 1 - Math.pow(1 - k, 2.2) : e === 'lin' ? k : smooth(k); return { x: lerp(A[1], B[1], m), y: lerp(A[2], B[2], m), a: lerp(A[3], B[3], m) };
}
// the same, with what your block did to it: knocked back round the way it came, or let through
function hrSwNow(a, s) {
  const E = hrSwAt(a.hr.V, s), M = hrShift(a, s, b => b.def.hr === 'swd' || b.def.hr === 'bg'); E.x += M.x; E.y += M.y; let W = null; for (const b of a.blows) if (b.def.hr === 'swd' && b.grade) W = b; if (!W) return E; const q = s - (W.L - a.t0); if (q < 0 || q > 0.4) return E;
  if (W.grade === 'clean' && W.key !== 'dodge') { const k = Math.exp(-q * 11) * Math.min(1, q * 60); E.a -= W.def.hrR * 1.3 * k; E.x += W.def.hrS * 15 * k; E.y -= 9 * k; } else if (W.grade === 'miss' || W.key === 'dodge') E.a += W.def.hrR * 1.1 * castBump(q, 0, 0.3, 0.06, 0.16); return E;
}
function hrSwDraw(q, E, al = 1) {
  const c = Math.cos(E.a), n = Math.sin(E.a), f = c < 0 ? -1 : 1, px = (k, o, col, w = 1) => jgPx(q, E.x + c * k - n * o * f, E.y + n * k + c * o * f, col, al, w), bow = k => -Math.pow(Math.max(0, k) / 38, 2) * 2.6;
  for (let k = -10; k <= 39; k += 0.8) for (const o of k > 36 ? [-1, 1] : [-2, 2]) px(k, o + bow(k), '#0e0c18', 1); for (let k = -9; k < 0; k += 0.7) for (const o of [-1, 0, 1]) px(k, o, Math.floor(k / 2) % 2 ? '#8a84a4' : '#4a4460'); for (let k = 2; k <= 38; k += 0.7) { if (k < 36) px(k, 1 + bow(k), '#8ea4cc'); px(k, bow(k), '#d4def2'); if (k < 34) px(k, -1 + bow(k), '#ffffff'); } for (let o = -4; o <= 4; o += 0.7) { px(0, o, '#e4bc60'); px(1, o, '#a87830'); } q.globalAlpha = 1;
}
const hrLive4 = v => { const a = View.F && View.F.act; return a && a.hr && a.actor === v.u ? a : null; };
const hrSwOn = (a, s) => a.hr.V && s >= a.hr.gone[0] && s < a.hr.gone[1] && !(a.done && a.bi < a.blows.length && s > a.lastL - a.t0 + 0.3);

// the arm of petals that has hold of it, from him to the end of the handle
function hrArm(q, v, t) {
  const a = hrLive4(v); if (!a || !a.hr.V) return; const R = a.hr, s = jgClock(v, a, t).s; if (!hrSwOn(a, s)) return; const E = hrSwNow(a, s), taut = R.arm === 'taut', H = taut ? (v.hrHand || v) : { x: v.x - 4, y: v.y - 26 }, G = { x: E.x - Math.cos(E.a) * 9, y: E.y - Math.sin(E.a) * 9 }, d = Math.hypot(G.x - H.x, G.y - H.y), up = taut ? 0.16 * d : 46 + 0.2 * d, in0 = hrK(s, R.gone[0], 0.2);
  const A = { x: lerp(H.x, G.x, 0.3), y: Math.min(H.y, G.y) - up }, B = { x: G.x - Math.cos(E.a) * (taut ? 16 : 30), y: G.y - Math.sin(E.a) * (taut ? 16 : 30) - up * 0.7 }, pull = R.pl != null ? hrK(s, R.pl, 0.12) : 0;
  hrBand(q, hrEven(k => { const i = 1 - k, x = i * i * i * H.x + 3 * i * i * k * A.x + 3 * i * k * k * B.x + k * k * k * G.x, y = i * i * i * H.y + 3 * i * i * k * A.y + 3 * i * k * k * B.y + k * k * k * G.y, w = (taut ? 5.5 : 8) * in0 * Math.pow(Math.sin(Math.PI * clamp(k, 0.06, 0.95)), 0.4); return { x: lerp(x, lerp(H.x, G.x, k), pull), y: lerp(y + 3 * Math.sin(k * 11 - s * 12) * i, lerp(H.y, G.y, k), pull), w }; }, 120), s * 150, 1, 41);
}
function hrSwShow(q, v, t) {
  const a = hrLive4(v); if (!a || !a.hr.V) return; const R = a.hr, s = jgClock(v, a, t).s; if (!hrSwOn(a, s)) return;
  // the edge's trail: the last tenth of a second of it, brightest at the point
  for (let j = 14; j > 0; j--) { const z = s - j * 0.007; if (z < R.gone[0]) continue; const A = hrSwNow(a, z), B = hrSwNow(a, z + 0.007), mv = Math.hypot(B.x + Math.cos(B.a) * 38 - A.x - Math.cos(A.a) * 38, B.y + Math.sin(B.a) * 38 - A.y - Math.sin(A.a) * 38); if (mv < 1.6) continue; const n = Math.min(24, Math.ceil(mv)), al = 1 - j / 15; for (let i = 0; i < n; i++) { const k = i / n, an = lerp(A.a, B.a, k), x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), from = 38 * (0.55 + 0.35 * (1 - al)); for (let r = from; r <= 39; r += 1.5) { const m = (r - from) / (39 - from); jgPx(q, x + Math.cos(an) * r, y + Math.sin(an) * r, HR_C[m > 0.85 ? 0 : m > 0.55 ? 1 : m > 0.25 ? 2 : 3], al * (0.3 + 0.6 * m)); } } }
  q.globalAlpha = 1; hrSwDraw(q, hrSwNow(a, s));
}
// the second him coming apart, and all of it going home into the scabbard while he looks in his cup
function hrBackIn(q, v, t) { const a = hrLive4(v); if (!a || !a.hr.mug || a.done) return; const R = a.hr, s = jgClock(v, a, t).s, k = clamp((s - R.two.to) / 0.65, 0, 1); if (k <= 0 || k >= 1) return; const p = hrPt(R.two.P, s), A = { x: p.x, y: v.u.y + p.gy - 30 }, E = { x: v.x + 8, y: v.y - 20 }; for (const h of [0, 1]) hrBand(q, hrEven(z => { const m = clamp(k * 1.7 - z * 0.7, 0, 1), i = 1 - m; return { x: i * i * A.x + 2 * i * m * (A.x + 80) + m * m * E.x, y: i * i * A.y + 2 * i * m * (A.y - 60 - 50 * h) + m * m * E.y, w: 8 * Math.sin(Math.PI * clamp(z, 0.05, 0.95)) * (1 - 0.5 * k) }; }, 90), s * 160, 1, 44 + h); }

// the cup on its way to your head, twice its size so you see it coming, slopping what's left of the tea
const HR_TEA = ['#eef8f0', '#b4d4c4', '#6c9488', '#c8d878'];
function hrCupFly(q, v, t) {
  const a = hrLive4(v); if (!a || !a.hr.mug) return; const m = a.hr.mug, s = jgClock(v, a, t).s; if (s < m.go || a.done && a.bi < a.blows.length) return; const b = a.blows[a.blows.length - 1], g = b.tgt || a.hr.g, B = { x: g.x + 13, y: g.y - 36 }, past = b.key === 'dodge' && b.grade !== 'miss', end = past ? 0.22 : 0; if (s >= m.T + end) return;
  const at = z => { const k = clamp((z - m.go) / HR_YEET, 0, 1), o = clamp((z - m.T) / 0.22, 0, 1); return { x: lerp(m.x0, B.x, k) - 120 * o, y: lerp(m.y0, B.y, k) - 4 * 20 * k * (1 - k) + 34 * o * o }; }, E = at(s), C = hrPic('cup');
  for (let i = 1; i < 9; i++) { const z = s - i * 0.013; if (z < m.go) break; const p = at(z); jgPx(q, p.x + 3 * Math.sin(i * 4), p.y + 2 * Math.cos(i * 5) + i * 0.6, HR_TEA[i % 3 ? 0 : 3], 0.9 - i * 0.1, i % 3 ? 2 : 3); }
  q.save(); q.globalAlpha = 1; q.imageSmoothingEnabled = false; q.translate(Math.round(E.x), Math.round(E.y)); q.rotate(-Math.round((s - m.go) * 3.2 * 8) / 8 * TAU); q.scale(2, 2); q.drawImage(C.c, C.ox, C.oy + 3); q.restore();
}
FX_KINDS.hrShard = function (q, e, u, dt) { for (let i = 0; i < 16; i++) { const h = k => jgH(i, e.seed || 5, k), an = e.ang + (h(1) - 0.5) * 2.6, sp = 60 + 150 * h(2), tea = i > 9, x = e.x + Math.cos(an) * sp * dt, y = Math.min(e.fy + 2 * h(3), e.y + Math.sin(an) * sp * dt + 210 * dt * dt), w = tea ? 2 : 2 + Math.round(2 * h(4)); jgPx(q, x, y, HR_TEA[tea ? 3 : i % 3], clamp((1 - u) * 3, 0, 1), w); } q.globalAlpha = 1; };
{
  const el0 = View.enemyLands; View.enemyLands = function (e) { const r = el0.call(this, e), a = e.act, b = e.blow; if (!a || !a.hr || !a.hr.mug || !b || b.def.hr !== 'cup') return r; const g = b.tgt || a.target, past = b.key === 'dodge' && b.grade !== 'miss', d = past ? 0.22 : 0; Fx.kind('hrShard', { x: g.x + (past ? -107 : 11), y: g.y - (past ? 4 : 37), ang: past ? -1.57 : e.grade === 'clean' ? -0.7 : -1.4, fy: g.y + 3, seed: 5 + b.i, t0: e.t + d, life: 0.95 }); Sfx.play('hrSmash', d); return r; };
}
Object.assign(SOUNDS, { hrSmash(S, t) { S.burst(t, { dur: 0.03, f: 3200, q: 2, gain: 0.34 }); S.thump(t, { f0: 320, f1: 140, dur: 0.06, gain: 0.24 }); [2350, 3140, 2790, 3720, 4190].forEach((f, i) => S.ring(t + 0.012 + i * 0.035, { f, dur: 0.16, gain: 0.03, parts: [1, 1.53, 2.4] })); }, hrYeet(S, t) { S.swish(t, { dur: 0.32, f0: 420, fp: 1700, f1: 900, q: 1.2, gain: 0.2, peak: 0.3 }); } });

// ---------------------------------------------------------------- the flower. k is how far a petal is shut: 0 flat on the ground, 1 closed on you
function hrLeafAt(g, L, k, z) { const [dx, dy] = L, m = Math.pow(k, 3), i = 1 - z, tx = dx * lerp(88, 6, Math.pow(k, 1.5)), ty = lerp(dy * 36, -76, smooth(k)), cx = dx * lerp(56, 12, m), cy = lerp(dy * 26 - 4, -24, k); return { x: g.x + 2 * i * z * cx + z * z * tx + i * i * dx * 8, y: g.y + 2 + 2 * i * z * cy + z * z * ty }; }
function hrFlowerShut(q, v, t) {
  const a = hrLive4(v); if (!a || !a.hr.leaf) return; const R = a.hr, g = R.g, s = jgClock(v, a, t).s, up = hrK(s, R.open + 0.06, 0.42), D = s - R.cut, e = D > 0 ? 1 - Math.pow(1 - clamp(D / 0.6, 0, 1), 2) : 0, quit = a.done && a.bi < a.blows.length ? hrK(s, a.lastL - a.t0 + 0.1, 0.4) : 0, al = (D > 0 ? 1 - clamp((D - 0.12) / 0.55, 0, 1) : 1) * (1 - quit); if (up <= 0 || al <= 0) return;
  // his petals running along the ground to where it'll be
  const run = clamp((s - R.open + 0.02) / 0.4, 0, 1); if (run < 1) hrBand(q, hrEven(z => { const m = clamp(run * 1.5 - z * 0.5, 0, 1); return { x: lerp(v.x - 20, g.x, m), y: lerp(v.y - 6, g.y, m), w: 8 * Math.sin(Math.PI * clamp(z, 0.05, 0.95)) }; }, 60), s * 200, 1, 46);
  hrBand(q, hrSpin(g.x, g.y + 2, 30 * up, 9 * up, 5, s * 3, s * 3 + 5.6), s * 70, al, 47); for (const [dx, dy] of [[0.55, 0.7], [-0.55, 0.7]]) hrBand(q, hrEven(z => ({ x: g.x + dx * 74 * z * up, y: g.y + 3 + dy * 24 * z * up, w: 9 * up * Math.pow(Math.sin(Math.PI * clamp(z, 0.08, 0.96)), 0.7) }), 40), s * 30, al, 48 + (dx > 0));
  R.leaf.forEach((n, i) => {
    const T = R.B[i], L = HR_LEAF[n], b = a.blows[i], ok = b && b.grade === 'clean' && b.key !== 'dodge', d = s - T, rest = ok ? 0.5 : 0.7; let k = 0.3 * hrK(s, T - 0.44, 0.28) - 0.07 * hrK(s, T - 0.17, 0.05); if (d > -0.11) k = lerp(k, 1, Math.pow(clamp((d + 0.11) / 0.11, 0, 1), 2.2)); if (d > 0) k = lerp(1, rest, 1 - Math.exp(-d * (ok ? 16 : 9))) + (d > 0.3 ? 0.02 * Math.sin(s * 5 + i) : 0); if (R.tick) k = lerp(k, 0.76, hrK(s, R.tick - 0.1, 0.4));
    const half = (z0, z1, ox, oy) => hrBand(q, hrEven(z => { const y = lerp(z0, z1, z), p = hrLeafAt(g, L, k, y * up); return { x: p.x + ox, y: p.y + oy, w: 13.5 * up * Math.pow(Math.sin(Math.PI * clamp(Math.pow(y, 0.85), 0.05, 0.97)), 0.7) }; }, 70), s * (40 + 120 * (d > -0.11 && d < 0.2)), al, i + 52);
    if (D <= 0) half(0, 1, 0, 0); else { half(0, 0.44, L[0] * 30 * e, 6 * e); half(0.47, 1, -26 * e + L[0] * 34 * e, -20 * e + 70 * e * e); }
  });
}

// ---------------------------------------------------------------- him
{
  const s0 = ART.haru.state; ART.haru.state = function (v, p, t, a) {
    const F = View.F; if (!F.hrPropped4) { F.hrPropped4 = true; const P = View.props = View.props || [], add = (y, draw) => P.push({ F, t0: -1, t1: 1e7, y, draw }); add(() => -9.5e4, (q, t) => hrFlowerShut(q, v, t)); add(() => -8.5e4, (q, t) => { hrArm(q, v, t); hrBackIn(q, v, t); }); add(() => 1e5, (q, t) => { hrSwShow(q, v, t); hrCupFly(q, v, t); }); }
    const R = a && a.hr, C = R ? jgClock(v, a, t) : null; if (R && R.arm === 'taut' && !a.done && C.s > 0.6 && C.s < R.pl - 0.2) { const E = hrSwAt(R.V, C.s), H = { x: v.x - 7, y: v.y - 57 }; if (Math.hypot(E.x - H.x, E.y - H.y) < 60) { p.rHx -= 3 * Math.cos(E.a); p.rHy += 3 * Math.sin(E.a); } }
    if (R && R.mug && a.done && a.bi < a.blows.length) { hrTo(p, HR_POSES.idle, smooth(clamp(C.w / 0.3, 0, 1))); p.cup = p.lt = 0; }          // (nobody left to throw it at: he just goes home)
    const r = s0.call(this, v, p, t, a); if (R && R.mug && C.s >= R.mug.go && !(a.done && a.bi < a.blows.length) && C.w < 0.73) v.hrCupOut = true; return r;
  };
  const f0 = ART.haru.actFx; ART.haru.actFx = function (V, a, t, due) {
    f0.call(this, V, a, t, due); const v = V.of(a.actor), R = a.hr; if (!v || !R || !R.dusk) return; const T0 = a.t0, u = a.actor, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), at = (k, s, f) => { if (due(k, T0 + s)) f(T0 + s); }, last = !(a.done && a.bi < a.blows.length), hit = v.hrSl && v.hrSl.a === a;
    if (R.V) at('lg', R.gone[0], T => { play('hrShed', T, { d: 0.35 }); Fx.kind('hrFly', { x: u.x - 14, y: u.y - 28, ang: -2.2, wide: 3, sp: 130, n: 16, seed: 9, fy: u.y + 4, t0: T, life: 0.8 }); }); if (!last) return;
    if (R.mug) { const m = R.mug; at('cr', m.seat + 0.2, T => play('hrCup', T)); at('sp', m.seat + 0.5, T => play('hrSip', T)); at('cp', R.two.to, T => { play('hrShed', T, { d: 0.6 }); const E = hrPt(R.two.P, R.two.to); Fx.kind('hrFly', { x: E.x, y: u.y + E.gy - 28, ang: -1.2, wide: 5, sp: 170, n: 30, seed: 17, fy: u.y + E.gy + 4, t0: T, life: 1.2 }); }); at('hm', R.gone[1], T => play('hrTick', T)); for (let i = 0; i < 2; i++) at('sk' + i, m.e + 0.54 + i * 0.18, T => play('hrTapW', T)); at('ye', m.go - 0.05, T => play('hrYeet', T)); if (a.done && !hit) { if (due('nw', a.lastL + 0.42)) play('hrCloth', a.lastL + 0.42); if (due('st', a.lastL + 0.73)) play('hrCup', a.lastL + 0.73); } }
    if (R.pl != null) { for (let i = 0; i < 9; i++) at('wh' + i, 0.66 + i * 0.38, T => { const E = hrSwAt(R.V, T - T0); if (Math.hypot(E.x - u.x + 7, E.y - u.y + 57) < 60) play('hrDash', T, { i }); }); at('pt', R.pl, T => { play('hrKnock', T, { i: 1 }); play('hrStop', T); V.shake = { t0: T, amp: 3, len: 0.2 }; const M = hrShift(a, R.pl, b => b.def.hr === 'swd' || b.def.hr === 'bg'); for (const d of [-1, 1]) Fx.dust({ x: R.plant.x + M.x, y: R.plant.y + M.y, dir: d, n: 5, t0: T }); }); at('zp', R.pl + 0.1, T => { play('hrDash', T, { i: 1 }); Fx.dust({ x: u.x, y: u.y, dir: 1, n: 6, t0: T }); }); at('gb', R.pl + 0.5, T => { play('hrTick', T); play('hrStop', T); }); }
    if (R.leaf) { at('fo', R.open, T => { play('hrShed', T, { d: 0.4 }); play('hrRush', T + 0.05, { i: 0 }); }); R.B.forEach((B, i) => at('lf' + i, B - 0.42, T => play('hrFlick', T, { i }))); if (a.done) at('bu', R.cut + 0.03, T => { play('hrBurst', T); Fx.kind('hrFly', { x: R.g.x, y: R.g.y - 46, ang: -1.57, wide: 5.5, sp: 260, n: 44, seed: 31, fy: R.g.y + 6, t0: T, life: 1.3 }); }); }
  };
  const c0 = ART.haru.cineCam; ART.haru.cineCam = function (V, a, t, c) {
    const R = a.hr; if (!R || !R.V && !R.mug || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) return c0.call(this, V, a, t, c); const s = t - a.t0, end = R.mug ? R.mug.T + 0.5 : R.gone[1] + 0.6, k = hrK(s, 0.3, 0.5) * (1 - hrK(s, end, 0.5)); if (k <= 0) return null; return { x: lerp(c.x, AW / 2 + 6, k), y: lerp(c.y, a.actor.y - 74, k), z: lerp(c.z, 1.14, k) };
  };
}
