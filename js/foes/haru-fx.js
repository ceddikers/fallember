'use strict';
// LORD HARU, moving (plan 74, step 3): where he is in each attack, the sword bouncing off a block, the trail behind the blade, petals, the
// flower on the ground, what a counter does to him, and the sounds. The timing: haru-moves.js. The body: haru.js.
const HR_C = ['#ffffff', '#ffd4e0', '#ec7ca4', '#b83c70', '#6a1840'];
const hrVis = () => { const F = View.F, u = F && F.units && F.units.find(hrIs); return u ? View.of(u) : null; };
const hrPt = (P, s) => {
  let i = P.findIndex(q => s < q[0]); if (i === 0) return { x: P[0][1], gy: P[0][2] }; if (i < 0) { const e = P[P.length - 1]; return { x: e[1], gy: e[2] }; }
  const A = P[i - 1], B = P[i], k = (s - A[0]) / Math.max(1e-6, B[0] - A[0]), e = B[3], m = e === 'in' ? Math.pow(k, 1.9) : e === 'out' ? 1 - Math.pow(1 - k, 2.4) : e === 'walk' ? lerp(k, smooth(k), 0.4) : smooth(k); return { x: lerp(A[1], B[1], m), gy: lerp(A[2], B[2], m) + (B[4] || 0) * Math.sin(Math.PI * m), z: lerp(A[5] || 0, B[5] || 0, m), walk: e === 'walk' };
};
// somebody went down partway, so what's left is for somebody else: how far off the plan he (or whatever's doing the hitting) has to be to reach them
const HR_OWN = b => !b.def.cp && /^(hi|lo|rt|lf|bg|draw|p[012]|tap2?)$/.test(b.def.hr);
function hrShift(a, s, of = HR_OWN) {
  const L = a.blows.filter(of), d = b => (b.hrFor && b.tgt && b.tgt !== b.hrFor ? { x: b.tgt.x - b.hrFor.x, y: b.tgt.y - b.hrFor.y } : { x: 0, y: 0 }); if (!L.some(b => b.hrFor && b.tgt !== b.hrFor)) return { x: 0, y: 0 };
  let was = { x: 0, y: 0 }, t0 = L[0].L - a.t0 - 0.75; for (const b of L) { const T = b.L - a.t0, n = d(b); if (s < T - 0.1) { const k = smooth(clamp((s - t0) / Math.max(0.05, T - 0.1 - t0), 0, 1)); return { x: lerp(was.x, n.x, k), y: lerp(was.y, n.y, k) }; } was = n; t0 = T + 0.1; } return was;
}
function hrWhere(v, a, s, w) {
  const H = v.u, z = w >= 0 ? a.lastL - a.t0 : s, E = hrPt(a.hr.P, z), M = hrShift(a, z); E.x += M.x; E.gy += M.y; if (w < 0 || v.hrSl && v.hrSl.a === a && View.F.t < v.hrSl.t1 + v.hrSl.st) return E; const k = clamp((w - HR_HOME.at) / HR_HOME.dur, 0, 1), m = 1 - Math.pow(1 - k, 2.4); return { x: lerp(E.x, H.x, m), gy: E.gy * (1 - m), z: (E.z || 0) * (1 - m) };
}
ART.haru.liftOf = function (p, v, t, a) {
  if (!a || a.actor !== v.u || !a.hr) return null; const C = jgClock(v, a, t), W = hrWhere(v, a, C.s, C.w); p.dz = (p.dz || 0) - W.gy; let f = 1; for (const q of a.hr.fl) if (C.s >= q[0]) f = q[1]; if (C.w >= 0 && C.w > HR_HOME.at) f = 1; p.fl = f; p.run = W.walk ? 1 : 0; return { x: W.x - v.u.x, y: -(W.z || 0) };
};
// how high off the ground somebody is being kept (Don't Get Up: haru2-fx.js)
let hrUpOf = () => 0;
// (which side of the one being hit he's on: 1 in front, -1 behind them)
const hrSide = (a, b) => (b && b.def && b.def.hrS < 0 ? -1 : 1);

// ---------------------------------------------------------------- each frame: the bounce, his walk, the trail, being countered
const HR_LOOSE = { riv: 1, fly: 1, wave: 1, wood: 1 };          // (blows that aren't his own blade: it doesn't bounce)
const HR_THR = { hi: 'hiT', lo: 'loT', rt: 'rtT', lf: 'lfT', bg: 'bgT', draw: 'drT' }, HR_KEYS = ['ff', 'ffy', 'fb', 'fby', 'drop', 'lean', 'tip', 'ht', 'wa', 'rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'];
const hrTo = (p, q, k) => { if (k <= 0) return; for (const c of HR_KEYS) p[c] = lerp(p[c], q[c], k); if (k > 0.5) { p.sw = q.sw; p.sh = q.sh; p.op = q.op; p.shut = q.shut; } };
{
  const s0 = ART.haru.state; ART.haru.state = function (v, p, t, a) {
    const C = a && a.hr ? jgClock(v, a, t) : null; hrProps(v);
    if (C) {
      // what the block did to his sword: clean knocks it back up the way it came, in time drags it, a miss lets it through
      const n = a.done ? a.bi : a.blows.findIndex(b => !b.grade), B = a.blows[(n < 0 ? a.blows.length : n) - 1], q = B ? C.s - (B.L - a.t0) : -1;
      if (q >= 0 && q < 0.34 && !B.def.cp && !HR_LOOSE[B.def.hr]) {
        const clean = B.grade === 'clean' && B.key !== 'dodge', T = HR_THR[B.def.hr], k = castBump(q, 0, a.done ? 0.34 : 0.26, 0.05, 0.14);
        if (clean) { const e = Math.exp(-q * 13) * Math.min(1, q * 60), s = HR_THR[B.def.hr] ? Math.sign(HR_POSES[B.def.hr === 'draw' ? 'drL' : B.def.hr + 'A'].wa) : 1; p.wa += s * 40 * e; p.rHx -= 6 * e; p.rHy -= 4 * e; p.rEx -= 4 * e; p.lean -= 5 * e; p.tip -= 4 * e; } else if (B.grade === 'good' && B.key !== 'dodge') { p.rHx += 2 * k; p.rHy += 3 * k; p.wa += 9 * k; } else if (T) hrTo(p, HR_POSES[T], k);
      }
    } else { p.run = 0; }
    // walking: one foot, then the other, by how far he's gone
    const D = v.hrD || (v.hrD = { x: v.x, d: 0, n: 0 }), st = Math.abs(v.x - D.x); D.x = v.x; if (st < 40) D.d += st;
    if (p.run > 0.5) { const c = D.d / 40, f = ph => { const z = ((ph % 1) + 1) % 1; return z < 0.55 ? { x: lerp(9, -9, z / 0.55), up: 0 } : { x: lerp(-9, 9, smooth((z - 0.55) / 0.45)), up: 4 * Math.sin(Math.PI * (z - 0.55) / 0.45) }; }, l = f(c), r = f(c + 0.5); p.ff = l.x; p.ffy = l.up; p.fb = r.x; p.fby = r.up; p.drop += 1 + 1.2 * Math.abs(l.x) / 9; const n = Math.floor(D.d / 20); if (n !== D.n) { D.n = n; Sfx.play('hrStep', 0, { i: n % 2 }); } }
    // countered: he stays at the end of his own swing until it reaches him (the user: his hit "looks early"); only then is he hit, and backwards on his heels the length of the stage
    const S = v.hrSl; if (S && S.F === View.F && t >= S.t0 && t < S.t1 + 1.5 && !v.u.down) { const go = S.t1 + S.st; if (t < S.t1) { const T = S.a.move.tail || []; if (T.length) hrTo(p, HR_POSES[T[0][1]], smooth(clamp((t - S.t0 - 0.16) / 0.1, 0, 1))); p.cup = p.lt = 0; } else if (t < go) hrTo(p, HR_POSES.hurt, smooth(clamp((t - S.t1) / 0.03, 0, 1))); else hrTo(p, HR_POSES.slid, 1 - smooth(clamp((t - go - 0.7) / 0.25, 0, 1))); p.run = 0; if (t >= S.t1 && t < go + 0.8) p.sw = 1; if (t > go + 0.9) p.tip += 13 * castBump(t - go - 0.9, 0, 0.5, 0.15, 0.2); }
    const r = s0.call(this, v, p, t, a);
    // where the blade has just been, for the trail
    const held = (p.sw > 0.5 && p.sw < 1.5 && p.bl > 20 && p.ns < 0.5) || p.sh > 0.5, L = v.hrTr || (v.hrTr = []); while (L.length && (t - L[0].t > 0.14 || t < L[0].t)) L.shift();
    if (held && a) { const G = castRig(HRB, p), w = p.wa * D2R, len = p.sh > 0.5 ? 40 : p.bl + 4, h = jgWorld(v, p, G.hand), e = jgWorld(v, p, { x: G.hand.x + Math.cos(w) * len, y: G.hand.y + Math.sin(w) * len }); L.push({ t, x: h.x, y: h.y, a: Math.atan2(e.y - h.y, e.x - h.x), len, sh: p.sh > 0.5 }); } else L.length = 0;
    return r;
  };
}
function hrTrail(q, v, t) {
  const L = v.hrTr; if (!L || L.length < 2) return; for (let i = 1; i < L.length; i++) {
    const A = L[i - 1], B = L[i]; let d = B.a - A.a; d = Math.atan2(Math.sin(d), Math.cos(d)); const move = Math.abs(d) * B.len + Math.hypot(B.x - A.x, B.y - A.y); if (move < 4 || move > 190) continue; const n = Math.ceil(move * 0.8);
    for (let j = 0; j < n; j++) { const k = j / n, age = clamp((t - lerp(A.t, B.t, k)) / 0.14, 0, 1), x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), an = A.a + d * k, c = Math.cos(an), s = Math.sin(an), from = B.len * lerp(0.5, 0.94, age); for (let r = from; r <= B.len; r += 1.4) { const z = (r - from) / (B.len - from + 0.01); jgPx(q, x + c * r, y + s * r, B.sh ? '#94607c' : HR_C[z > 0.86 ? 0 : z > 0.6 ? 1 : z > 0.25 ? 2 : 3], (1 - age) * (B.sh ? 0.5 : 0.35 + 0.6 * z)); } }
  } q.globalAlpha = 1;
}

// ---------------------------------------------------------------- petals. Every one of them stops in the air with him, from his foot sliding until he cuts
const hrPet = (q, x, y, i, al = 1) => { x = Math.round(x); y = Math.round(y); i = ((Math.floor(i) % 4) + 4) % 4; jgPx(q, x, y, HR_C[2], al); jgPx(q, x + 1, y + (i > 1 ? 1 : 0), HR_C[1], al); if (i !== 1) jgPx(q, x, y + 1, HR_C[3], al); if (i === 3) jgPx(q, x + 1, y, HR_C[2], al); if (i === 2) jgPx(q, x + 2, y + 1, HR_C[3], al); };
function hrProps(v) {
  const F = View.F; if (F.hrPropped) return; F.hrPropped = true; const P = View.props = View.props || [], far = 1e7, S = { T: 0, c: 0, g: 0 };
  P.push({ F, t0: -1, t1: far, y: () => v.y + 2, draw: (q, t) => hrTrail(q, v, t) });
  P.push({ F, t0: -1, t1: far, y: () => -1e6, draw: (q, t) => {
    const a = F.act, d = clamp(t - S.T, 0, 0.1), D = a && a.hr && a.hr.cut && !a.done ? t - a.t0 - (a.hr.cut2 && t - a.t0 > a.hr.cut ? a.hr.cut2 : a.hr.cut) : 9, still = false; S.T = t; S.c += d * (still ? 0 : 1); if (a && a.hr && a.hr.cut && a.done && S.a !== a) { S.a = a; S.g = 1; } S.g *= Math.exp(-d * 3); S.w = (S.w || 0) + S.g * d * 210;
    for (let i = 0; i < 18; i++) { const h = k => jgH(i, 7, k), T = 5 + 4 * h(1), k = (S.c / T + h(2)) % 1, x = 90 + ((h(3) * 460 + S.w * (0.5 + h(5)) + 26 * Math.sin(S.c * (0.7 + h(4)) + i)) % 460), y = lerp(FIGHT_Y - 190, FIGHT_Y + 26 * h(6), k); hrPet(q, x, y, S.c * 5 + i, 0.9 * Math.min(1, k * 8, (1 - k) * 8)); }
  } });
  // (2026-12-23) the view draws these in the order they were added, not by y: his darkening went on over his own petals. Furthest back first
  const at = o => { try { return o.F === F ? Math.min(0, o.y(0)) : 0; } catch (e) { return 0; } }; P.sort((a, b) => at(a) - at(b));
}
// thrown out of one point: ang which way, wide how far round; heavy enough to fall
FX_KINDS.hrFly = function (q, e, u, dt) { for (let i = 0; i < e.n; i++) { const h = k => jgH(i, e.seed || 1, k), a = e.ang + (h(1) - 0.5) * e.wide, sp = e.sp * (0.35 + 0.8 * h(2)), s = (1 - Math.exp(-dt * 4.2)) / 4.2, x = e.x + Math.cos(a) * sp * s + 5 * Math.sin(dt * 5 + i) * u, y = Math.min((e.fy || 999), e.y + Math.sin(a) * sp * s + 26 * dt * dt * (0.6 + h(3))); if (u > 0.55 + 0.45 * h(4)) continue; hrPet(q, x, y, dt * 11 + i, 1); } q.globalAlpha = 1; };
// one petal cut in half
FX_KINDS.hrHalf = function (q, e, u, dt) { for (const s of [-1, 1]) { const x = Math.round(e.x + s * (2 + 26 * dt)), y = Math.round(e.y + s * 3 * dt + 24 * dt * dt); jgPx(q, x, y, HR_C[1], 1 - u * 0.7, 2); jgPx(q, x + s, y + 1, HR_C[3], 1 - u * 0.7); } if (u < 0.2) for (let i = -9; i < 10; i++) jgPx(q, e.x + i, e.y, HR_C[0], 1 - u * 5); q.globalAlpha = 1; };
// the line of a draw: opens all at once, thins from the ends in. x0 the end by him, x1 the far end
FX_KINDS.hrLine = function (q, e, u) { const o = 1 - Math.pow(1 - clamp(u / 0.16, 0, 1), 2), c = clamp((u - 0.3) / 0.7, 0, 1), L = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0); for (let i = 0; i < L * o; i++) { const k = i / L, z = Math.sin(Math.PI * clamp(k, 0.02, 0.98)); if (z < c) continue; const w = Math.max(1, Math.round((e.w || 3) * z * (1 - c))), y = e.y + e.sl * i; for (let j = -w; j <= w; j++) jgPx(q, e.x0 + d * i, y + j, Math.abs(j) < w * 0.45 ? HR_C[0] : Math.abs(j) < w * 0.8 ? HR_C[1] : HR_C[2], 1); } q.globalAlpha = 1; };
// petals on the ground pushed apart along where he ran
FX_KINDS.hrWake = function (q, e, u, dt) { const n = Math.ceil(Math.abs(e.x1 - e.x0) / 9); for (let i = 0; i < n; i++) { const k = i / n, s = dt - k * e.run; if (s < 0) continue; const h = b => jgH(i, e.seed || 3, b), o = i % 2 ? 1 : -1, r = 1 - Math.exp(-s * 7); hrPet(q, lerp(e.x0, e.x1, k) + (e.x1 > e.x0 ? 10 : -10) * r * h(1), lerp(e.y0, e.y1, k) + o * (2 + 9 * r * (0.4 + h(2))) - 11 * Math.sin(Math.PI * clamp(s / 0.4, 0, 1)) * h(3), s * 12 + i, clamp((1 - u) * 2.4, 0, 1)); } q.globalAlpha = 1; };
// MIND THE GRAVEL: a petal of the flower for each run, raked in three lines; all of it lights on the last cut
FX_KINDS.hrFlower = function (q, e, u, dt, t) {
  const lit = e.lit != null && t >= e.lit, g = lit ? Math.exp(-(t - e.lit) * 2.2) : 0, al = e.gone != null ? clamp(1 - (t - e.gone) / 0.8, 0, 1) : 1; if (al <= 0) return;
  for (let i = 0; i < 5; i++) { const k = clamp((dt + e.t0 - e.at[i] + 0.15) / 0.28, 0, 1); if (k <= 0) continue; for (let j = 0; j < 3; j++) { const R = e.R * (1 - j * 0.13), wd = (0.6 - j * 0.12); for (let z = 0; z < 150 * k; z++) { const f = z / 150, r = R * Math.pow(Math.sin(Math.PI * f), 0.7), an = -Math.PI / 2 + i * TAU / 5 + wd * Math.cos(Math.PI * f), x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.36; jgPx(q, x, y + 1, '#1c1026', al * 0.6); jgPx(q, x, y, lit ? HR_C[g > 0.6 ? 0 : g > 0.25 ? 1 : 2] : j ? '#b088b0' : '#ecd0e0', al * (lit ? 1 : 0.8)); } } }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- each move's sounds and marks
const HR_HUSH = { F: null, t0: 0, t1: 0 };
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const H = HR_HUSH, F = App.F; return d0.call(this) * (H.F && F === H.F && F.t >= H.t0 && F.t < H.t1 && !F.over ? 0.06 : 1); }; }          // (the music drops away on the tick, until he cuts)
ART.haru.actFx = function (V, a, t, due) {
  const v = V.of(a.actor), R = a.hr; if (!v || !R) return; const T0 = a.t0, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), live = i => a.blows[i] && !(a.done && i >= a.bi);
  if (a.id !== 'hrTaps' && due('dw', T0 + 0.1)) play('hrOut', T0 + 0.1);
  a.blows.forEach((b, i) => {
    if (!live(i)) return; const T = b.L, k = b.def.hr, g = b.tgt;
    if (k === 'draw') { if (due('cut', T - 0.07)) play('hrCutS', T - 0.07); return; } if (due('sw' + i, T - 0.1)) play(k === 'tap' || k === 'tap2' ? 'hrTapW' : 'hrSwing', T - 0.1, { i, big: k === 'bg' });
    if (k[0] === 'p' && due('rn' + i, T - 0.15)) { const A = hrPt(R.P, T - T0 - 0.15), B = hrPt(R.P, T - T0 + 0.13), y = v.u.y; play('hrDash', T - 0.15, { i }); if (!R.air) Fx.dust({ x: A.x, y: y + A.gy, dir: Math.sign(A.x - B.x) || 1, n: 5, t0: T - 0.15 }); if (!R.air) Fx.kind('hrWake', { x0: A.x, x1: B.x, y0: y + A.gy, y1: y + B.gy, run: 0.26, seed: i + 2, t0: T - 0.14, life: 0.95 }); }
    if (k[0] === 'p' && due('st' + i, T + 0.13)) { const B = hrPt(R.P, T - T0 + 0.13); play('hrStop', T + 0.13); if (!R.air) Fx.dust({ x: B.x, y: v.u.y + B.gy, dir: hrSide(a, b), n: 4, t0: T + 0.13 }); } void g;
  });
  if (R.tick != null && live(a.blows.length - 1)) {
    if (due('sh', T0 + R.tick - 0.16)) play('hrHomeS', T0 + R.tick - 0.16); if (due('tk', T0 + R.tick)) { play('hrTick', T0 + R.tick); }
    if (due('go', T0 + R.cut - HR_GO)) { play('hrFoot', T0 + R.cut - HR_GO); Fx.dust({ x: hrPt(R.P, R.cut - HR_GO).x - 18, y: v.u.y + hrPt(R.P, R.cut).gy, dir: 1, n: 5, t0: T0 + R.cut - HR_GO + 0.08 }); }
  }
  if (a.id === 'hrRake') { if (due('fl', T0 + R.B[0] - 0.2)) a.hrFl = Fx.kind('hrFlower', { floor: true, x: R.C.x, y: R.C.y, R: 104, at: R.B.map(T => T0 + T), t0: T0 + R.B[0] - 0.2, life: 9 }); if (a.hrFl && a.done) { if (a.hrFl.gone == null) { a.hrFl.gone = a.lastL + 0.95; if (a.bi >= 5) a.hrFl.lit = a.lastL; } } }
  if (a.done && !(v.hrSl && v.hrSl.a === a)) { if (due('put', a.lastL + 0.56)) play('hrHomeS', a.lastL + 0.56); if (due('bk', a.lastL + HR_HOME.at)) { play('hrDash', a.lastL + HR_HOME.at, { i: 1 }); } if (due('bs', a.lastL + 1.1)) play('hrStep', a.lastL + 1.1); }
};

// ---------------------------------------------------------------- how a hit went, and the counter
{
  const ca0 = View.contactAt; View.contactAt = function (a) { const c = ca0.call(this, a); if (a && a.hr && hrIs(a.actor) && this.hrBack) c.x = 2 * a.target.x - c.x - 12; return c; };
  const el0 = View.enemyLands; View.enemyLands = function (e) {
    const a = e.act, b = e.blow; if (!a || !a.hr || !hrIs(a.actor)) return el0.call(this, e); const s = hrSide(a, b), v = this.of(a.actor), g = a.target, dodge = b.key === 'dodge' && b.grade !== 'miss', clean = e.grade === 'clean' && !dodge, good = e.grade === 'good' && !dodge, draw = b.def.hrD, tap = b.def.hr === 'tap' || b.def.hr === 'tap2' || b.def.hr === 'cup'; let P = null;
    if (e.counter && !e.party) { P = e.slowP = Object.assign({}, SLOW, { stopT: 0.024 }); }
    this.hrBack = s < 0; const r = el0.call(this, e); this.hrBack = false; const c = { x: g.x + s * 8, y: g.y - 27 - hrUpOf(g, e.t) }, t = e.t;
    if (s < 0 && v.hit && v.hit.t0 === t) v.hit = Object.assign({}, v.hit, { dir: -v.hit.dir });
    if (clean) { Sfx.play(tap ? 'hrKnock' : 'hrRing', 0, { i: b.i, big: draw || b.def.big }); if (!tap) Fx.kind('hrFly', { x: c.x, y: c.y, ang: s > 0 ? -0.5 : Math.PI + 0.5, wide: 1.5, sp: draw ? 300 : 210, n: draw ? 22 : 9, seed: b.i + 3, fy: g.y + 3, t0: t, life: draw ? 1.1 : 0.7 }); }
    else if (good) { Sfx.play(tap ? 'hrKnock' : 'hrScrape', 0); if (!tap) Fx.kind('hrFly', { x: c.x, y: c.y, ang: s > 0 ? -0.9 : Math.PI + 0.9, wide: 1.2, sp: 110, n: 4, seed: b.i + 5, fy: g.y + 3, t0: t, life: 0.6 }); }
    else if (dodge) { Sfx.play('hrMiss', 0); Fx.kind('hrHalf', { x: g.x - s * 28, y: g.y - 40, t0: t + 0.03, life: 0.7 }); }
    else { Sfx.play(tap ? 'hrKnock' : 'hrThru', 0); if (!tap) Fx.kind('hrFly', { x: g.x - s * 6, y: c.y, ang: s > 0 ? Math.PI : 0, wide: 0.6, sp: 330, n: draw ? 20 : 8, seed: b.i + 8, fy: g.y + 3, t0: t, life: 0.7 }); }
    if (draw && !dodge) { const y = c.y - 4; Fx.kind('hrLine', { x0: g.x + s * 96, x1: clean ? g.x + s * 6 : g.x - s * 120, y, sl: 0.03, w: 3, t0: t, life: 0.34 }); this.shake = { t0: t, amp: 5, len: 0.28 }; }
    if (e.counter) {
      a.actor.hrRips = Math.min(6, (a.actor.hrRips || 0) + 1); const t1 = v.hit && v.hit.t0 > t ? v.hit.t0 : t + (P || SLOW).hit, E = hrWhere({ u: v.u }, a, a.lastL - a.t0, -1);
      if (!P) v.hrSl = { F: this.F, a, t0: t, t1, st: SLOW.stopT, x: E.x + 17, gy: E.gy };          // (all of you together: the same, without the extra petals)
      if (P) { v.hrSl = { F: this.F, a, t0: t, t1, st: P.stopT, x: E.x + 17, gy: E.gy }; const y = v.u.y + E.gy;
        Fx.kind('hrLine', { x0: E.x - 90, x1: E.x + 150, y: y - 30, sl: -0.05, w: 4, t0: t1, life: 0.3 }); Fx.kind('hrFly', { x: E.x + 24, y: y - 30, ang: -0.25, wide: 1.5, sp: 460, n: 46, seed: 21, fy: y + 4, t0: t1 + P.stopT, life: 1.5 }); const R = q => this.realAfter(q); Sfx.play('hrBurst', R(P.hit + P.stopT)); Sfx.play('hrSkid', R(P.hit + P.stopT + 0.04)); for (let i = 0; i < 5; i++) Fx.dust({ x: E.x + 30 + i * 26, y, dir: -1, n: 5, t0: t1 + P.stopT + 0.03 + i * 0.05 }); } }
    return r;
  };
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const R = po0.apply(this, arguments), F = this.F; if (!F || !F.hrOn || !R || !R.p) return R; const a = F.act;
    if (hrIs(v.u)) { const S = v.hrSl; if (S && S.F === F && !v.u.down) { const s = t - S.t1 - S.st; if (s >= 0 && s < 1.15) { const k = clamp(s / 0.62, 0, 1), b = smooth(clamp((s - 0.75) / 0.4, 0, 1)), H = v.u.x; R.dx = Math.round(lerp(lerp(S.x, H + 20, 1 - Math.pow(1 - k, 2.6)), H, b)); R.dx -= H; R.p.dz = -S.gy * (1 - k); R.p.fl = 1; } } return R; }
    // (whoever he's behind turns to meet him)
    if (a && a.hr && v.u.side === 'hero' && !v.u.down && !a.actor.down) { const n = a.done ? -1 : a.blows.findIndex(b => !b.grade), B = a.blows[n], W = a.blows[(n < 0 ? a.blows.length : n) - 1]; const near = (B && B.tgt === v.u && hrSide(a, B) < 0 && t > B.L - 0.3) || (W && W.tgt === v.u && hrSide(a, W) < 0 && t < W.L + 0.2 && !(B && B.tgt === v.u && t > B.L - 0.3)); if (near) { R.p.fl = 1; R.dx = -R.dx; } }
    return R;
  };
}
ART.haru.cineCam = function (V, a, t, c) {          // (in close while he waits)
  if (!a.hr || a.hr.tick == null || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) return null; const s = t - a.t0, k = smooth(clamp((s - a.hr.tick + 0.1) / 0.6, 0, 1)) * (1 - smooth(clamp((s - a.hr.cut - 0.1) / 0.4, 0, 1))); if (k <= 0) return null; const g = a.blows[a.blows.length - 1].tgt; return { z: lerp(c.z, Math.max(c.z, 1.28), k), x: lerp(c.x, g.x + 28, k), y: lerp(c.y, g.y - 38 - 0.6 * hrUpOf(g, t), k) };
};

Object.assign(SOUNDS, {
  hrOut(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 2600, f1: 5600, q: 5, gain: 0.1, attack: 0.05 }); S.ring(t + 0.16, { f: 2640, dur: 0.4, gain: 0.018, parts: [1, 1.5, 2.7] }); },
  hrHomeS(S, t) { S.noise(t, 0.13, { filter: 'bandpass', f0: 4600, f1: 1900, q: 4, gain: 0.09, attack: 0.02 }); S.burst(t + 0.13, { dur: 0.014, f: 1300, q: 4, gain: 0.2 }); },
  hrSwing(S, t, o = {}) { const k = 1 + 0.08 * ((o.i || 0) % 3); S.swish(t, { dur: o.big ? 0.2 : 0.13, f0: 1200 * k, fp: (o.big ? 3000 : 4200) * k, f1: 1500, q: 1.6, gain: o.big ? 0.2 : 0.13, peak: 0.6 }); }, hrTapW(S, t) { S.swish(t, { dur: 0.12, f0: 500, fp: 1300, f1: 600, q: 1.2, gain: 0.12, peak: 0.6 }); },
  hrDash(S, t, o = {}) { S.swish(t, { dur: 0.26, f0: 500, fp: o.i % 2 ? 1900 : 2300, f1: 700, q: 0.9, gain: 0.16, peak: 0.5 }); }, hrStop(S, t) { S.thump(t, { f0: 150, f1: 60, dur: 0.08, gain: 0.2 }); S.noise(t, 0.1, { filter: 'bandpass', f0: 1800, f1: 800, q: 1, gain: 0.07, attack: 0.004 }); },
  hrFoot(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 700, f1: 1500, q: 1, gain: 0.13, attack: 0.05 }); S.thump(t + 0.13, { f0: 130, f1: 52, dur: 0.1, gain: 0.26 }); },
  hrCutS(S, t) { S.swish(t, { dur: 0.14, f0: 2400, fp: 7200, f1: 3000, q: 2, gain: 0.24, peak: 0.5 }); },
  hrRing(S, t, o = {}) { const f = (o.big ? 1760 : 2093) * [1, 1.122, 1.189, 1.335][(o.i || 0) % 4]; S.burst(t, { dur: 0.012, f: 5200, q: 2, gain: 0.26 }); S.ring(t, { f, dur: o.big ? 1.3 : 0.6, gain: o.big ? 0.06 : 0.04, parts: [1, 1.503, 2.76, 4.1] }); if (o.big) S.thump(t, { f0: 180, f1: 60, dur: 0.18, gain: 0.3 }); },
  hrScrape(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 4800, f1: 2400, q: 6, gain: 0.16, attack: 0.004 }); S.ring(t, { f: 1480, dur: 0.18, gain: 0.02, parts: [1, 1.41, 2.3] }); }, hrThru(S, t) { S.burst(t, { dur: 0.05, f: 4600, f1: 1800, type: 'highpass', gain: 0.16 }); S.thump(t, { f0: 190, f1: 60, dur: 0.12, gain: 0.26 }); },
  hrKnock(S, t, o = {}) { const k = o.i ? 1.22 : 1; S.burst(t, { dur: 0.03, f: 820 * k, q: 5, gain: 0.34 }); S.burst(t + 0.01, { dur: 0.04, f: 430 * k, q: 4, gain: 0.2 }); S.thump(t, { f0: 190 * k, f1: 85, dur: 0.08, gain: 0.2 }); },
  hrBurst(S, t) { S.noise(t, 0.7, { filter: 'bandpass', f0: 1400, f1: 5200, q: 0.7, gain: 0.2, attack: 0.02 }); S.thump(t, { f0: 120, f1: 36, dur: 0.4, gain: 0.4 }); [0, 0.05, 0.1].forEach((d, i) => S.ring(t + d, { f: 1568 * [1, 1.26, 1.5][i], dur: 0.7, gain: 0.02, parts: [1, 2] })); }, hrSkid(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 1500, f1: 420, q: 1, gain: 0.14, attack: 0.02 }); },
});
