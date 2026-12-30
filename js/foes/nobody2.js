'use strict';
// THE SECRET BOSS, FORM 2 (plan 51, section 5): how it looks. Rules and blows: nobody2-moves.js. One hand is out; the other never leaves its pocket.
// What is new to the eye here is the black off his fingers, with the oil's colours along its edge. Everything else is still wind, dust and stones.

// ---------------------------------------------------------------- poses
{
  const P = NOB_POSES, H = { pk: 0, gl: 1, ey: 0 }, A = (...o) => Object.assign({}, NOB_BASE, H, ...o, { adv: 0 }), T = (...o) => Object.assign({}, NOB_BASE, H, ...o, { adv: 1 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o);
  // "You.": a lazy finger, and it crooks twice
  P.yoPt = A({ rHx: 12, rHy: -37, fk: 1, tip: 2, rt: -4, cl: 0.15 }); P.yoCr = A({ rHx: 10, rHy: -38, fk: 0.4, tip: 8, rt: -6, cl: 0.1 });
  // FLICK. Bent down a little to look at you; the hand comes out; a finger on your forehead; and then nothing, for as long as he likes
  P.fkBend = T({ pk: 1, gl: 0, rt: 12, tip: 6, drop: 2, ff: 7, fb: -6, ba: 0 }); P.fkOut = T({ rHx: 19, rHy: -35, fk: 0.3, rt: 14, hx: 3, lean: 1, tip: 2, drop: 2, ff: 7, fb: -6, cl: 0.1 });
  P.fkHold = T(P.fkOut, { tip: 8, rt: 15, cl: 0.3, ey: 1 }); P.fkSee = T(P.fkOut, { tip: 6, rt: 15, cl: 0.55, ey: 2 }); P.fkGo = T(P.fkOut, { rHx: 21, rHy: -36, fk: 1, rt: 11, tip: 0, cl: 1.5, ey: 2 });
  P.fkLook = T({ rHx: 8, rHy: -39, fk: 1, rt: -4, tip: 12, cl: 0.2 });
  // HANDFUL. By the collar; an elbow, the knuckles, the elbow; a palm under the chin
  P.hfOut = A({ rHx: 8, rHy: -30, rt: 4, cl: 0.3 }); P.hfGrab = A({ rHx: 16, rHy: -31, rt: 10, hx: 2, ff: 9, fb: -6, tip: 2, cl: 0.4 }); P.hfYank = A({ rHx: 8, rHy: -32, rt: -8, hx: -2, ff: 8, fb: -7, tip: 6, cl: 0.5 });
  P.hfElW = A({ rHx: 6, rHy: -27, rt: -14, hx: -4, ff: 6, fb: -8, drop: 2, tip: 6, cl: 0.2 }); P.hfEl = A({ rHx: 1, rHy: -38, rt: 24, hx: 5, ff: 13, fb: -7, drop: 4, tip: -14, cl: 1 }, W(150, 50, { wr: 19, wx: 4 }));
  P.hfBkW = A({ rHx: -7, rHy: -28, rt: 14, hx: 4, ff: 10, fb: -6, drop: 2, tip: -8, cl: 0.3 }); P.hfBk = A({ rHx: 18, rHy: -38, rt: -8, hx: 5, ff: 12, fb: -6, drop: 1, tip: 10, cl: 1 }, W(-120, -10, { wr: 17, wx: 4 }));
  P.hfSee = A({ rHx: 6, rHy: -24, rt: 2, tip: 8, ey: 2, cl: 0.2 }); P.hfUpW = A({ rHx: 3, rHy: -13, rt: 26, drop: 9, ff: 9, fb: -8, hx: -2, tip: -8, ey: 2, cl: 0.3 }); P.hfUp = A({ rHx: 10, rHy: -52, rt: -6, drop: 0, air: 4, hx: 5, ff: 8, fb: -3, fby: 4, tip: -18, ey: 2, cl: 1.3 }, W(80, -60, { wr: 27, wx: 2 }));
  P.hfCr = A({ rHx: 2, rHy: -18, rt: 22, drop: 10, ff: 8, fb: -7, tip: -20, cl: 0.3 }); P.hfJump = A({ rHx: -8, rHy: -20, rt: 8, ff: 4, ffy: 7, fb: -7, fby: 2, tip: -18, cl: 1.4 });
  P.hfKkW = A({ ff: 3, ffy: 16, fb: -5, fby: 8, rt: 16, tip: -10, rHx: 4, rHy: -25, ey: 2, cl: 0.9 }); P.hfKk = A({ ff: 15, ffy: 35, fb: -6, fby: 7, rt: -36, tip: 14, rHx: -10, rHy: -30, ey: 2, cl: 1.5 }, W(86, -40, { wr: 27 }));
  P.slStep.pk = P.slStep.pk; P.hfTuck = A({ ff: 7, ffy: 14, fb: 1, fby: 13, drop: 3, rt: 34, tip: 18, rHx: 6, rHy: -20, cl: 1.5 });
  P.hfAxW = A(P.olCw, H, { ey: 2, rHx: -9, rHy: -32, rt: -24 }); P.hfAx = A(P.olC, H, { ey: 2, rHx: -11, rHy: -28 });
  // the palm, held straight out ahead of him; he is turned over on to it (roll, below), so ahead is down
  P.hfPalmW = A({ rHx: 3, rHy: -30, rt: 6, ff: 6, ffy: 7, fb: -5, fby: 5, tip: 2, ey: 2, cl: 0.8 }); P.hfPalm = A({ rHx: 17, rHy: -32, rt: 10, hx: 2, ff: 1, ffy: 9, fb: -9, fby: 2, tip: -2, ey: 2, cl: 1.5 }); P.hfPalmD = A({ rHx: 16, rHy: -30, rt: 14, hx: 1, ff: 8, ffy: 8, fb: -3, fby: 2, tip: 8, ey: 0, cl: 0.3 });
  for (const k of ['fkSee', 'fkGo']) NOB_POSES[k].ey = 2;
}

// ---------------------------------------------------------------- where the two of them are in Handful (seconds into the move)
// [time, how high, turned how far]: whoever he has got hold of, from the throw to the road
const HF_UP = [[4.6, 0], [5.32, 98, easeOut], [5.75, 100], [6.12, 130, easeOut], [6.5, 108, k => k * k], [7.76, 98], [8.75, 94], [9.1, 72, easeOut], [9.5, 78, smooth], [9.95, -14, k => k * k * k]], HF_RO = [[4.6, 10], [5.32, 38], [5.75, 62], [6.45, 450, easeOut], [8.75, 450], [8.95, 474, easeOut], [9.4, 450, smooth], [9.95, 450]];
const hfBody = t => { let dip = 0, rock = 0; HF.b.slice(5, 9).forEach((b, i) => { const s = t - b; if (s > 0 && s < 0.4) { dip += 7 * Math.sin(Math.min(1, s / 0.36) * Math.PI); rock += (i < 2 ? 1 : -1) * 7 * Math.exp(-7 * s) * Math.sin(s * 14); } }); return { up: nobKeyed(HF_UP, t) - dip, roll: nobKeyed(HF_RO, t) + rock }; };
// (2026-12-23) and how far out over the open road, off the line of their own place: straight up from it, Simon was held right on top of Sophie
const hfX = t => 44 * smooth(clamp((t - 4.7) / 0.6, 0, 1)) * (1 - smooth(clamp((t - 9.4) / 0.5, 0, 1)));
NOB_WAY.nobHandful = function (a, T) {
  const u = a.hf.R[0], d = View.dirOf(a.actor), H = a.actor, t = T - a.t0, g = { x: u.x - d * 21, y: u.y + 1, up: 0 }, B = HF.b, at = (o, up, q = 7) => ({ x: u.x - d * (o + hfX(q)), y: u.y + 1, up }), mix = (p, q, k, h = 0) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), up: lerp(p.up, q.up, k) + h * 4 * k * (1 - k) });
  if (t < 1.9) return mix(Object.assign({ up: 0 }, { x: H.x, y: H.y }), g, clamp((t - 0.15) / 1.7, 0, 1)); if (t < 5.14) return g;
  const K1 = at(17, 78), on = (i, q) => at([15, 5, -5, -14][i], hfBody(q).up + 25);
  if (t < B[4]) return mix(g, K1, easeOut(clamp((t - 5.14) / (B[4] - 5.14), 0, 1))); if (t < 5.95) return K1;
  for (let i = 0; i < 4; i++) { const L = B[5 + i], s0 = i ? B[4 + i] + 0.14 : 5.95; if (t < L) { const p = i ? on(i - 1, t) : K1; return t < s0 ? p : mix(p, on(i, t), smooth((t - s0) / (L - s0)), i ? 7 : 22); } }
  // off your far end, back over himself, and round to this side again with the heel up
  const O = at(20, hfBody(B[9]).up + 19); if (t < 7.96) return on(3, t); if (t < B[9]) return mix(on(3, 7.96), O, smooth((t - 7.96) / (B[9] - 7.96)), 34); if (t < 8.96) return O;
  const pm = q => at(1, hfBody(q).up + 17, q); return t < 9.45 ? mix(O, pm(t), smooth((t - 8.96) / 0.49), 12) : pm(t);
};
const hfRoll = (a, T) => { const t = T - a.t0, S = HF.b, E = a.done ? T - a.lastL : -1; let r = 0; if (t > 7.98 && t < S[9]) r = -360 * smooth(clamp((t - 7.98) / 0.6, 0, 1)); if (t > 8.96) r = 78 * smooth(clamp((t - 8.96) / 0.5, 0, 1)); if (E > 0) r *= 1 - smooth(clamp((E - (a.nobBrk ? 0 : 0.75)) / 0.3, 0, 1)); return r % 360; };
NOB_TOSS.nobHandful = function (a, T0, u) {
  if (a.hf.R[0] !== u) return null; const T = View.dispTime(a, T0), t = T - a.t0, d = View.dirOf(a.actor), B = a.blows, K = a.nobBrk, last = a.done ? B[a.bi - 1] : null, at = q => { const b = hfBody(q); return { x: -d * hfX(q), up: b.up, roll: d * b.roll, pose: 'hurt' }; };
  if (!a.done && t < HF.b[0] && t > HF.grab - 0.04) { const k = smooth(clamp((t - HF.grab + 0.04) / 0.12, 0, 1)), y = smooth(clamp((t - 2.46) / 0.16, 0, 1)); return { x: -d * 5 * y, up: 6 * k, roll: -d * 5 * y, pose: 'hurt', w: k }; }
  if (K && T >= K.L) { const s = T - K.L, D = 0.42, p = at(K.L - a.t0), k = s / D; if (k >= 1 || K.def.k === 'up') return null; const full = Math.round(p.roll / 360) * 360; return { x: p.x * (1 - smooth(k)), up: Math.max(0, p.up * (1 - k * k)), roll: lerp(p.roll, full, smooth(k)), pose: k < 0.4 ? 'hurt' : null }; }
  if (!B[3] || t < HF.b[3] || B[3].nobT == null) return null;
  if (u.down && last) { const s = T - last.L, p = at(last.L - a.t0), D = 0.75; if (s < 0) return at(t); const k = s / D; return k >= 1 ? null : { x: p.x * (1 - smooth(k)), up: Math.max(0, p.up * (1 - k * k)), roll: lerp(p.roll, d * 720, smooth(k)), pose: 'hurt' }; }
  const E = HF.b[10]; if (t < E) return at(t); const s = t - E, j = 6 * Math.max(0, Math.sin(Math.min(1, s / 0.2) * Math.PI)); if (s < 1.5) return { x: 0, up: -14 + j, roll: d * 450, pose: 'hurt' };
  const k = (s - 1.5) / 0.46; return k >= 1 ? null : { x: 0, up: -14 * (1 - k) + 20 * Math.sin(k * Math.PI), roll: d * lerp(450, 360, smooth(Math.min(1, k * 1.4))), pose: k < 0.5 ? 'hurt' : null };
};
// FLICK: for a moment it looks like nothing happened. Then you have gone. (They run back in on their own feet: nobRun, in View.update below)
const FK = { hang: 0.4, out: 0.74, boom: 0.78, back: 1.7 };
NOB_TOSS.nobFlick = function (a, T, u) {
  const b = a.blows[0], d = View.dirOf(a.actor); if (!b || b.nobT == null || a.fk.R[0] !== u) return null; const s = T - b.nobT;
  if (nobSafe(b)) { const k = castBump(s, 0, 0.9, 0.08, 0.4); return k > 0.02 && b.key === 'act' ? { x: d * 11 * k, up: 0, roll: 0, pose: null } : null; }
  const h = clamp(s / FK.hang, 0, 1), P = { x: d * (4 + 13 * h), up: 2 + 7 * h, roll: d * (8 + 20 * h), pose: 'hurt' }; if (s < FK.hang) return P;
  if (u.down) { const k = (s - FK.hang) / 0.8; return k >= 1 ? null : { x: P.x * (1 - k), up: nobArc(k * 0.8, 0.8, 9, 0, 420), roll: lerp(P.roll, d * 720, smooth(k)), pose: 'hurt' }; }
  if (b.grade === 'good') { const z = s - FK.hang, o = easeOut(clamp(z / 0.3, 0, 1)), q = smooth(clamp((z - 0.6) / 0.5, 0, 1)); return q >= 1 ? null : { x: lerp(P.x, d * 74, o) * (1 - q), up: 9 * (1 - clamp(z / 0.12, 0, 1)), roll: P.roll * (1 - clamp(z / 0.16, 0, 1)), pose: z < 0.5 ? 'kneel' : null, w: 0.6 }; }
  if (s > FK.back) return null; const z = (s - FK.hang) / (FK.out - FK.hang), off = (d < 0 ? u.x : AW - u.x) + 70; return { x: lerp(P.x, d * off, Math.min(1, z)), up: 9 + 15 * Math.abs(Math.sin(z * Math.PI * 2)) * (1 - 0.5 * Math.min(1, z)), roll: d * (28 + 620 * z), pose: 'hurt' };
};

// ---------------------------------------------------------------- the camera
ART.nobody.cineCam = function (V, a, t, c) {
  if (Settings.motion === 'reduced' || !(a.fk || a.hf)) return null; const s = V.dispTime(a, t) - a.t0, f = (k, x, y, z) => (k <= 0.001 ? null : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }), d = V.dirOf(a.actor);
  if (a.fk) { const u = a.fk.R[0], L = a.fk.L - a.t0, k = smooth(clamp((s - 2.3) / 0.8, 0, 1)) * (1 - easeOut(clamp((s - L - 0.1) / 0.24, 0, 1))); return f(k, u.x - d * 11, u.y - 32, 1.9 + 0.35 * clamp((s - 3) / (L - 3), 0, 1)); }
  const u = a.hf.R[0], E = a.done ? a.lastL - a.t0 : HF.b[10], k = smooth(clamp((s - 2) / 0.6, 0, 1)) * (1 - smooth(clamp((s - E - 0.55) / 0.7, 0, 1))), h = s < 4.6 || a.done ? 0 : hfBody(Math.min(s, 9.95)).up; return f(k, u.x - d * (8 + 0.5 * (a.done ? 0 : hfX(s))), u.y - 44 - 0.72 * Math.max(0, h), 1.55 - 0.2 * clamp(h / 100, 0, 1));
};

// ---------------------------------------------------------------- his gesture, his turning over, and what comes off it
{
  const form2 = u => u && KITS[u.kind] && KITS[u.kind].form === 2, st0 = ART.nobody.state;
  ART.nobody.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); const me = a && a.actor === v.u; p.roll = me && a.hf ? hfRoll(a, View.dispTime(a, t)) * View.dirOf(v.u) : p.roll || 0; p.piv = 24; if (me && (a.hf || a.fk) && !a.done) v.ord = { t, y: a.target.y + (a.fk || View.dispTime(a, t) - a.t0 < 2.78 ? 1 : -1) };
    const g = v.nobPt; if (!g || me || v.u.down) return; const s = t - g.t0; if (s < 0 || s > 1.5) return; const w = smooth(clamp(s / 0.22, 0, 1)) * (1 - smooth(clamp((s - 1.15) / 0.35, 0, 1))), c = castBump(s, 0.5, 0.68, 0.07, 0.07) + castBump(s, 0.8, 0.98, 0.07, 0.07);
    p.ya = p.co = 0; nobEase(p, NOB_POSES.yoPt, w, NOB_KEEP); if (c > 0) nobEase(p, NOB_POSES.yoCr, w * Math.min(1, c), NOB_KEEP);
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), a = e.act, F = this.F;
    if (e.type === 'nobYou') { const v = this.of(e.unit), w = this.of(e.to), T = e.t + (e.swap ? 0.5 : 0.1); if (v && w) { v.nobPt = { t0: T }; Fx.kind('nobDrop', { v, w, t0: T + 0.5, life: 0.34 }); Fx.kind('nobRing', { b: e.unit, u: e.to, n: e.unit.mem.youT, t0: T + 0.82, life: 9999 }); Sfx.play('nobOil', T + 0.5 - e.t); Sfx.play('nobYou', T + 0.82 - e.t); this.num(e.to, null, 0, 'YOU', 'taken', T + 0.82, { by: e.unit }); } }
    if (!a || !a.actor) return r;
    // everybody he didn't ask for: half
    if (e.type === 'land' && !e.evaded && form2(a.target) && a.actor.side === 'hero' && e.dmg > 0 && !a.nobHalf && a.target.mem.you && !a.move.pair) { a.nobHalf = true; const y = a.target.mem.you === a.actor; this.num(a.target, null, 0, y ? '+50%' : 'HALF', y ? 'haste' : 'slow', e.t + 0.16, { by: a.actor }); }
    if (a.actor.side !== 'enemy' || !(a.fk || a.hf)) return r; const u = a.target, d = this.dirOf(a.actor), v = this.of(a.actor), uv = this.of(u);
    if (e.type === 'act') { if (a.fk) { Fx.kind('nobFloat', { a, u, d, t0: a.t0 + 2.95, life: 4 }); } a.nc = 0; }
    if (e.type !== 'land') return r; const k = e.blow.def.k, safe = nobSafe(e.blow), up = a.hf ? Math.max(0, hfBody(e.blow.L - a.t0).up) : 0, c = { x: u.x - d * (5 + (a.hf ? hfX(e.blow.L - a.t0) : 0)), y: u.y - 24 - up };
    if (k === 'flick') {
      const T = e.t; Sfx.play('nobFlickS'); for (const road of [0, 1]) Fx.kind('nobBlast', { x: u.x + d * 6, y: u.y, d, road, thin: safe, t0: T + 0.03, life: (safe ? 0.6 : 0.95) + 1.3 * road, hang: safe ? 0 : FK.hang }); this.shake = { t0: T, amp: safe ? 4 : 2.5, dir: d, len: 0.3 };
      for (let i = 0; i < 5; i++) Fx.dust({ x: u.x + d * (10 + 30 * i), y: u.y + (i % 2 ? 5 : -5), dir: d, n: 5, t0: T + (safe ? 0.03 * i : FK.hang + 0.05 * i) });
      if (!safe && e.grade !== 'good' && !u.down) { const x = d < 0 ? 2 : AW - 2, B = T + FK.boom; uv.nobRun = { t: T + FK.back - 0.12, d }; Sfx.play('nobAway', FK.hang); Sfx.play('nobQuake', FK.boom); Sfx.play('nobCrumble', FK.boom + 0.1); this.nobThud = null; this.nobBoom = { t: B }; for (let j = 0; j < 3; j++) Fx.dust({ x, y: u.y + 8 * j - 8, dir: -d, n: 10, t0: B + 0.03 * j }); for (const q of [0, 1, 2]) Fx.kind('nobShards', { x, y: u.y - 12 - 16 * q, floorY: u.y + 4 * q - 4, d: -d * 2.4, n: 5, seed: 11 + q * 7, t0: B + 0.04 * q, life: 1.3 }); }
      else if (!safe && e.grade === 'good') { Sfx.play('nobSkid', FK.hang); for (let i = 0; i < 4; i++) Fx.dust({ x: u.x + d * (20 + 16 * i), y: u.y, dir: -d, n: 4, t0: T + FK.hang + 0.06 * i }); }
      return r;
    }
    if (safe) return r; Sfx.play(k === 'step' ? 'nobStep' : 'nobKick'); if (k === 'el' || k === 'bk') Fx.kind('nobBurst', { x: c.x, y: c.y - 8, d, t0: e.t, life: 0.3, r: 26, seed: e.blow.i });
    if (k === 'air' || k === 'over') { Fx.kind('nobBurst', { x: u.x, y: c.y + (k === 'air' ? 6 : -2), d, t0: e.t, life: 0.42, r: 46, seed: e.blow.i, an: k === 'air' ? -90 : 90 }); Sfx.play('nobLift'); this.shake = { t0: e.t, amp: 4, down: k === 'over', len: 0.2 }; if (k === 'over') Fx.kind('nobFall', { a, u, t0: a.t0 + 9.5, life: 0.5 }); }
    if (k === 'palm') { Fx.kind('nobCrack', { x: u.x, y: u.y + 1, r: 96, n: 7, seed: 6, t0: e.t, life: 2.2 }); for (let j = 0; j < 4; j++) for (const q of [1, -1]) Fx.dust({ x: u.x + q * (8 + 18 * j), y: u.y + 3 * Math.sin(j * 2), dir: q, n: 7, t0: e.t + 0.03 * j }); for (const q of [-26, 24]) Fx.kind('nobShards', { x: u.x + q, y: u.y - 2, floorY: u.y + 4, d: q > 0 ? 1 : -1, n: 5, seed: q + 60, t0: e.t, life: 1 }); this.shake = { t0: e.t, amp: 11, down: true, len: 0.45 }; Sfx.play('nobQuake'); }
    return r;
  };
  const up0 = View.update; View.update = function (t) {
    const r = up0.call(this, t); if (this.nobBoom && t >= this.nobBoom.t) { this.shake = { t0: t, amp: 9, len: 0.4 }; this.nobBoom = null; }
    for (const v of this.vis) if (v.nobRun && t >= v.nobRun.t) { const d = v.nobRun.d; v.nobRun = null; if (!v.u.down) v.run = { t0: t + 0.06, dur: 0.95, from: d < 0 ? -(v.u.x + 60) : AW - v.u.x + 60, to: 0 }; } return r;
  };
  const ui0 = HeroFx.drawUI; HeroFx.drawUI = function (t) {
    const r = ui0.apply(this, arguments), F = View.F, u = F && F.units && nobOf(F), y = u && form2(u) && !F.over && nobYou(F, u), v = y && View.of(y); if (!v || App.noHud) return r; const q = View.toUI(v.x, v.y); Tips.add(q.x - 26, q.y - 8, 52, 18, 'Picked', 'He picked this fighter. They do 50% more damage to him, and he attacks them next. Everyone else does half. Swapping them out shuts one of his eyes.'); return r;
  };
}
const nobOilC = i => ['#58e8b4', '#f080c8', '#6a8cf8'][((i % 3) + 3) % 3];
Object.assign(FX_KINDS, {
  // what runs off his finger, through the air to your feet: one long drop, black, with the colours on its back
  nobDrop(q, e, u) { const f = e.v.flip ? -1 : 1, A = { x: e.v.x + f * 15, y: e.v.y - 37 }, B = { x: e.w.x, y: e.w.y }, at = k => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) - 34 * 4 * k * (1 - k) * 0.6 }); for (let i = 22; i >= 0; i--) { const k = u - i * 0.012; if (k < 0 || k > 1) continue; const p = at(k), w = Math.max(1, Math.round(4 * (1 - i / 24))); q.fillStyle = '#0a0a12'; q.fillRect(Math.round(p.x) - (w >> 1), Math.round(p.y) - (w >> 1), w + 1, w); if (i % 2 === 0) { q.fillStyle = nobOilC(Math.floor(i / 5)); q.fillRect(Math.round(p.x), Math.round(p.y) - (w >> 1), 1, 1); } } },
  // and it spreads into a ring on the road round whoever he picked, and stays there
  nobRing(q, e, u, dt) {
    const F = View.F; if (nobOf(F) !== e.b || e.b.mem.you !== e.u || e.b.mem.youT !== e.n || e.u.down || F.over) { if (e.off == null) e.off = dt; } const o = e.off == null ? 1 : 1 - (dt - e.off) / 0.3; if (o <= 0) { e.life = 0; return; } const v = View.of(e.u); if (!v) return;
    const g = easeOut(clamp(dt / 0.4, 0, 1)) * (0.6 + 0.4 * o), rx = 21 * g, ry = 6.5 * g, X = e.u.x, Y = e.u.y + 1, t = View.F.t; q.save(); q.globalAlpha = o;
    for (let i = 0; i < 84; i++) { const an = i / 84 * TAU, w = 1.5 + 1.1 * Math.sin(an * 3 + t * 1.7) + 0.7 * Math.sin(an * 5 - t * 2.3), x = X + Math.cos(an) * (rx + w * 0.8), y = Y + Math.sin(an) * (ry + w * 0.3); q.fillStyle = '#0a0a12'; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 2 + (w > 1.8 ? 1 : 0)); }
    for (let i = 0; i < 84; i++) { const z = (i + Math.floor(t * 14)) % 28; if (z > 19) continue; const an = i / 84 * TAU; q.fillStyle = nobOilC(Math.floor((i + t * 14) / 28)); q.fillRect(Math.round(X + Math.cos(an) * rx), Math.round(Y + Math.sin(an) * ry), 1, 1); } q.restore();
  },
  // (Flick) the stones on the road come up off it while he holds his finger there, and drop the moment before
  nobFloat(q, e, u, dt) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const s = View.F.t - a.t0 - 2.95, L = a.fk.L - a.t0 - 2.95 - 0.12; if (s < 0) return; for (let i = 0; i < 9; i++) { const h = k => hash2(i, 4, k), x = e.u.x + (i - 4) * 19 + 9 * h(1), y = e.u.y + 16 * ((i * 5) % 9) / 8 - 8, r = smooth(clamp((s - 0.5 * h(3)) / 1.1, 0, 1)) * (10 + 22 * h(4)) + 1.5 * Math.sin(s * 3 + i * 2), f = s > L ? (s - L) * (s - L) * 900 : 0, Y = Math.max(0, r - f); if (s > L + 0.5) return; q.fillStyle = 'rgba(8,4,16,0.35)'; q.fillRect(Math.round(x) - 2, Math.round(y), 4, 1); nobRock(q, x, y - 2 - Y, Math.floor(s * 2 + i) & 3, i % 3 ? 1 : 0); } },
  // the air behind you, torn from your back to the edge of the stage: long broken lines that spread, the road opened under them
  nobBlast(q, e, u, dt) {
    const L = e.d < 0 ? e.x + 20 : AW - e.x + 20, C = ['#ffffff', '#d8d4e0', '#a8a4b8', '#5e5a72'], s = dt, h = e.hang, g = h ? lerp(0.1, 1, easeOut(clamp((s - h) / 0.16, 0, 1))) : easeOut(clamp(s / 0.2, 0, 1)), o = clamp((1 - u) / 0.45, 0, 1), y0 = e.y - 30;
    if (e.road && (!h || s > h)) for (let x = 0; x < L * g; x += 2) { if (hash2(Math.floor(x / 5), 1, 4) > o * 1.6) continue; const w = 1 + Math.round(3 * hash2(Math.floor(x / 9), 2, 7)), y = e.y + 2 + Math.round(2 * Math.sin(x * 0.11) + 2 * hash2(Math.floor(x / 6), 5, 1)); q.fillStyle = '#0e0918'; q.fillRect(Math.round(e.x + e.d * x), y, 2, w); q.fillStyle = '#7d68a2'; q.fillRect(Math.round(e.x + e.d * x), y + w, 2, 1); }
    if (!e.road) for (let i = 0; i < 19; i++) { const c = (i - 9) / 9, r = hash2(i, 3, 2); if (e.thin && Math.abs(c) < 0.45) continue; const b = L * g * (0.75 + 0.5 * r), a0 = L * clamp((s - h - 0.1 - 0.2 * r) / 0.5, 0, 1) * 1.2; for (let x = a0 + 8 * r; x < b; x += 5) { const n = Math.floor(x / 13 + i * 7); if (hash2(n, i, 9) < 0.28 + 0.5 * u) continue; const y = y0 + c * (12 + x * 0.17); if (y > e.y + 8) continue; q.fillStyle = Math.abs(c) > 0.8 ? nobOilC(i + Math.floor(x / 70)) : C[Math.min(3, Math.floor(Math.abs(c) * 2.2 + x / L * 1.4 + u))]; q.fillRect(Math.round(e.x + e.d * x) - (e.d < 0 ? 5 : 0), Math.round(y), 5, Math.abs(c) < 0.25 && u < 0.6 ? 2 : 1); } }
  },
  // a blow: the wind knocked out from behind whoever took it. Uneven, broken, more of it the way the blow went
  nobBurst(q, e, u) { const C = ['#ffffff', '#c8c4d4', '#7a7690'], an0 = e.an == null ? (e.d < 0 ? 180 : 0) : e.an; for (let i = 0; i < 13; i++) { const r = hash2(i, e.seed, 4), an = (an0 + (i - 6) * 17 + 8 * r) * D2R, L = e.r * (0.55 + 0.7 * r) * (1 - Math.abs(i - 6) * 0.08), a = 9 + L * smooth(clamp((u - 0.15) / 0.85, 0, 1)), b = 9 + L * easeOut(clamp(u / 0.4, 0, 1)); for (let k = a; k < b; k++) { if (hash2(Math.floor(k / 4), i, e.seed) < 0.2 + 0.4 * u) continue; q.fillStyle = i === 2 || i === 9 ? nobOilC(i + e.seed) : C[Math.min(2, Math.floor(u * 2.2 + Math.abs(i - 6) * 0.2))]; q.fillRect(Math.round(e.x + Math.cos(an) * k), Math.round(e.y + Math.sin(an) * k * 0.8), i === 6 && u < 0.5 ? 2 : 1, i % 3 === 0 && u < 0.4 ? 2 : 1); } } },
  // (Handful) all the way down: the sky going up past the two of them
  nobFall(q, e, u, dt) { const a = e.a, s = View.dispTime(a, View.F.t) - a.t0; if (s < 9.5 || s > 9.97 || a.nobBrk || a.done && s < 9.94) return; const k = clamp((s - 9.5) / 0.45, 0, 1), b = hfBody(s), Y = e.u.y - b.up - 26; for (let i = 0; i < 15; i++) { const r = hash2(i, 8, 1), X = e.u.x - View.dirOf(a.actor) * hfX(s) + (i - 7) * 5.5 + 3 * r, L = (16 + 70 * r) * k * k * 1.3; for (let y = 10 * r; y < L; y++) { if (hash2(Math.floor(y / 7), i, 2) < 0.25) continue; q.fillStyle = i % 5 === 2 ? nobOilC(i) : y < L * 0.4 ? '#f4f2f6' : y < L * 0.7 ? '#a8a4b8' : '#5e5a72'; q.fillRect(Math.round(X), Math.round(Y - y), i % 4 === 0 ? 2 : 1, 1); } } },
});
for (const k of ['nobRing', 'nobBlast', 'nobBurst', 'nobFall']) FX_FLOOR.add(k);
Object.assign(SOUNDS, {
  nobYou(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 311, f1: 308, gain: 0.08, attack: 0.004 }); S.tone(t, 0.35, { type: 'triangle', f0: 466, f1: 462, gain: 0.04, attack: 0.004 }); S.thump(t, { f0: 120, f1: 60, dur: 0.16, gain: 0.2 }); },
  // a small tick. Then everything else
  nobFlickS(S, t) { S.burst(t, { dur: 0.02, f: 2600, q: 3, gain: 0.35 }); S.thump(t + 0.03, { f0: 140, f1: 30, dur: 0.5, gain: 0.5 }); S.swish(t + 0.03, { dur: 0.5, f0: 2400, fp: 900, f1: 160, q: 0.6, gain: 0.2, peak: 0.1, pan: -0.4 }); },
});
