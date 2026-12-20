'use strict';
// THE OUTRIDER'S THREE BIG MOVES (plan 56, step 10): how they are drawn. The rope, and the fighter on the end of it; the ride to the horizon and
// back, and the leap; the lance as a pole. The rules: outrider-ride-moves.js. The effects and the sounds: outrider-ride-fx2.js.

// far off she is drawn small, about the place she stands on
{
  const small = f => function (g, st, x, y) { const k = st && st.ouS; if (!k || k === 1) return f.apply(this, arguments); const A = Array.prototype.slice.call(arguments), X = Math.round(x), Y = Math.round(y); g.save(); g.translate(X, Y); g.scale(k, k); A[2] = 0; A[3] = 0; const r = f.apply(this, A); g.restore(); return r; };
  sprDraw = small(sprDraw); sprShadow = small(sprShadow);
}
const ouEaseIO = (u, a, b) => smooth(clamp((u - a) / (b - a), 0, 1));
// a point of a fighter's own body, on the stage, however they are turned
function ouBody(v, lx, ly) {
  const p = v.p || {}, pv = p.roll ? (p.piv || 20) : 0, an = (p.roll || 0) * D2R, c = Math.cos(an), n = Math.sin(an), s = v.flip ? -1 : 1, Y = ly + pv;
  return { x: v.x + s * (c * lx - n * Y), y: v.y + (v.lift || 0) - pv + n * lx + c * Y };
}

// ---------------------------------------------------------------- the fighter on the rope
// Pulled along behind her, never further off than the rope is long. Off the floor at each end of the stage, and over the horse as she stops.
function ouTow(a) {
  const key = (a.done ? 'd' : 'n') + a.bi; if (a._ouT && a._ouT.key === key) return a._ouT;
  const B = a.blows, T = a.target, L1 = B[0].L, p = { x: T.x, y: T.y }, D = [], end = B[2] ? B[2].L : B[B.length - 1].L + 3;
  for (let t = L1; t < end; t += 1 / 60) {
    const W = ouWay(a, t), ax = W.x + (W.c > 0 ? 6 : -6), dx = ax - p.x, dy = (W.y - p.y) * 1.4, l = Math.hypot(dx, dy);
    if (l > OU_ROPE_R) { const k = 1 - OU_ROPE_R / l; p.x += dx * k; p.y += (W.y - p.y) * k; } D.push({ x: p.x, y: p.y });
  }
  return (a._ouT = { key, D, L1 });
}
const ouTowAt = (R, t) => { const s = clamp((t - R.L1) * 60, 0, R.D.length - 1), i = Math.floor(s), A = R.D[i], B = R.D[Math.min(R.D.length - 1, i + 1)]; return { x: lerp(A.x, B.x, s - i), y: lerp(A.y, B.y, s - i) }; };
// { x, y, up, flip, roll, down (how much they are lying on the floor) } or null when they stand where they always do
function ouDragOf(v, t) {
  const a = View.F && View.F.act; if (!a || a.id !== 'ouRope' || v.u !== a.target || !a.blows.length || a.ouSlip) return null;
  const T = View.dispTime(a, t), L1 = a.blows[0].L, u = v.u; if (T < L1) return null;
  const R = ouTow(a), O = { x: u.x, y: u.y, up: 0, flip: false, roll: 0, down: 0 }, last = a.done ? a.bi - 1 : 9, flat = -15;
  if (a.ouTaut) {          // heels in: upright, leaning back against it, and it doesn't move them
    const i = a.ouTaut.i, s = T - a.ouTaut.L, b = i === 1 ? ouTowAt(R, a.ouTaut.L) : { x: u.x, y: u.y }, d = i === 0 ? -1 : 1, sl = 17 * easeOut(clamp(s / 0.34, 0, 1));
    const far = Math.hypot(b.x + d * sl - u.x, b.y - u.y), h0 = 0.86, len = far > 60 ? 0.52 : 0.32, k = clamp((s - h0) / len, 0, 1); if (s > h0 + len) return null;
    O.x = lerp(b.x + d * sl, u.x, k); O.y = lerp(b.y, u.y, k); O.flip = i === 0 && k < 0.5; O.up = k > 0 ? ouArc(k, far > 60 ? 44 : 9) : 0;
    const a0 = i ? -90 * (1 - ouEaseIO(s, 0, 0.1)) : 0; O.roll = k > 0 ? (far > 60 ? -360 * smooth(k) : 0) : a0 - 17 * ouEaseIO(s, 0, 0.12) * (1 - ouEaseIO(s, 0.62, h0)); return O;
  }
  const w1 = a.blows[1] ? a.blows[1].L : 1e9, w2 = a.blows[2] ? a.blows[2].L : 1e9, wh = w1 + 1.36;
  if (last < 2 && T > a.blows[last].L) {          // they went down on the way: over and over, back to where they stood
    const s = T - a.blows[last].L, b = ouTowAt(R, a.blows[last].L), k = clamp(s / 0.62, 0, 1); if (k >= 1) return null;
    O.x = lerp(b.x, u.x, easeOut(k)); O.y = lerp(b.y, u.y, k); O.up = ouArc(k, 20) + flat * (last ? 1 - k : 0); O.roll = lerp(last ? -90 : 0, -360, easeOut(k)); return O;
  }
  if (T >= w2) {          // down where they came from: on their feet if they were ready for it, and on their back if not
    const s = T - w2, g = a.blows[2].grade, ok = g === 'clean' || g === 'good'; if (ok || s > 1.0) return null;
    const f = ouEaseIO(s, 0, 0.09) * (1 - ouEaseIO(s, 0.5, 0.95)); O.roll = -90 * f; O.up = flat * f + 9 * Math.abs(Math.sin(clamp((s - 0.09) / 0.24, 0, 1) * Math.PI)); O.down = f; return O;
  }
  const P = ouTowAt(R, T); O.x = P.x; O.y = P.y; O.flip = T > w1 - 0.18 && T < wh + 0.17; O.roll = -90; O.up = flat; O.down = 1;
  const air = (t0, t1, h, spin) => { const k = (T - t0) / (t1 - t0); if (k <= 0 || k >= 1) return; O.up = flat + h * 4 * k * (1 - k); O.roll = -90 + spin * smooth(k); O.down = 0; };
  if (T < L1 + 0.18) { const k = smooth((T - L1) / 0.18); O.roll = -90 * k; O.up = flat * k + 12 * Math.sin(Math.PI * k); O.down = 0; }
  air(w1 - 0.36, w1, 40, -360); air(wh, wh + 0.34, 22, -360);
  const sl = w2 - OU_RP.sling;
  if (T > sl) { const k = (T - sl) / OU_RP.sling, b = ouTowAt(R, sl); O.x = lerp(b.x, u.x, k); O.y = lerp(b.y, u.y, k); O.up = ouArc(k, 88) + flat * (1 - k); O.roll = lerp(-90, -360, smooth(k)); O.flip = false; O.down = 0; }
  if (O.down) { O.up += 2.2 * Math.abs(Math.sin(T * 17)); O.roll += 4 * Math.sin(T * 21); } return O;
}
{
  const hook = () => {
    if (View.posHook && View.posHook.our) return; const h0 = View.posHook;
    const h = function (v, t) { const r = h0 ? h0.call(this, v, t) : null; if (r) return r; const o = v.u.side === 'hero' ? ouDragOf(v, t) : null; return o ? { x: Math.round(o.x), y: Math.round(o.y), up: Math.round(o.up), flip: o.flip } : null; };
    if (h0) for (const k in h0) h[k] = h0[k]; h.our = true; View.posHook = h;
  };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
  const p0 = View.poseOf;
  View.poseOf = function (v, t) {
    const r = p0.apply(this, arguments), o = v.u.side === 'hero' ? ouDragOf(v, t) : null; if (!o) return r; r.dx = 0; r.dz = 0;
    const H = v.art.poses.hurt; r.p = Object.assign({}, r.p, H && !v.u.down && !v.react && (o.down || o.up > 4) ? H : null); r.p.roll = o.roll; r.p.piv = 22; r.p.adv = 0;
    const a = this.F.act, W = ouWay(a, this.dispTime(a, t)); v.ord = { t, y: Math.max(o.y, W.y + 1) }; return r;          // (in front of her and of the dust)
  };
  const c0 = View.contactAt;
  View.contactAt = function (a) {          // (where they come down at that blow: only the second one is away from their place)
    const c = c0.apply(this, arguments); if (!a || a.id !== 'ouRope' || !a.blows[1]) return c; const t = this.F.t, n = a.blows.reduce((m, b, i) => (Math.abs(b.L - t) < Math.abs(a.blows[m].L - t) ? i : m), 0); if (n !== 1) return c;
    const p = ouTowAt(ouTow(a), a.blows[1].L); return { x: c.x + p.x - a.target.x, y: c.y + p.y - a.target.y + 10 };
  };
}

// ---------------------------------------------------------------- the rope
const OU_TWINE = ['#f4e2b8', '#cfa870', '#8a6038', '#3a2418'];
// from A to B, hanging by sag, shaken by wob: two strands twisted, dark underneath
function ouTwine(q, A, B, sag, wob, t) {
  const l = Math.hypot(B.x - A.x, B.y - A.y) || 1, n = Math.max(2, Math.ceil(l * 1.2)), nx = -(B.y - A.y) / l, ny = (B.x - A.x) / l; let px = null, py = null;
  for (let i = 0; i <= n; i++) {
    const k = i / n, w = wob * Math.sin(Math.PI * k * 3) * Math.sin(t * 62), x = Math.round(lerp(A.x, B.x, k) + nx * w), y = Math.round(lerp(A.y, B.y, k) + sag * 4 * k * (1 - k) + ny * w); if (x === px && y === py) continue; px = x; py = y;
    ouPx(q, x, y + 1, OU_TWINE[3], 0.8); ouPx(q, x, y, OU_TWINE[i % 4 < 2 ? 0 : 1]);
  }
  q.globalAlpha = 1;
}
// a loop of it, lying over at an angle (half: only the near side)
function ouNoose(q, C, rx, ry, tilt, half) {
  const n = Math.ceil((rx + ry) * 4), c = Math.cos(tilt), s = Math.sin(tilt);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (half && Math.sin(a) < 0) continue; const X = Math.cos(a) * rx, Y = Math.sin(a) * ry, x = C.x + X * c - Y * s, y = C.y + X * s + Y * c; ouPx(q, x, y + 1, OU_TWINE[3], 0.8); ouPx(q, x, y, OU_TWINE[Math.sin(a) > -0.2 ? (i % 4 < 2 ? 0 : 1) : 2]); }
  q.globalAlpha = 1;
}
const ouSpinAt = s => { const k = clamp(s - OU_RP.swing, 0, 3); return 2 * Math.PI * (1.7 * k + 0.75 * k * k); };          // (faster and faster)
function ouRopeDraw(q, v, a, T, t) {
  const s = T - a.t0, P = OU_RP, hv = View.of(a.target); if (s < P.swing - 0.05 || !hv) return;
  const H = ouAt(v, ouRig(v.p).G.hand), L1 = a.blows[0].L - a.t0, f = v.flip ? -1 : 1, g = ouAt(v, { x: -3, y: -30 });
  const coils = n => { for (let i = 0; i < n; i++) ouNoose(q, { x: g.x - f * i, y: g.y + 5 + i }, 3, 5, 0.2 * f); };          // (what isn't paid out hangs at her saddle)
  if (s < P.toss) {
    const a1 = ouSpinAt(s), gr = ouEaseIO(s, P.swing - 0.05, P.swing + 0.3), C = { x: H.x - 3 * f + 3 * Math.cos(a1), y: H.y - 9 * gr }, rx = 20 * gr, ry = 5.5 * gr, k = ouEaseIO(s, P.toss - 0.2, P.toss); coils(2);
    for (let j = 1; j < 4; j++) for (let i = 0; i < 10; i++) { const e = a1 - j * 0.5 - i * 0.045; ouPx(q, C.x + Math.cos(e) * rx, C.y + Math.sin(e) * ry, OU_TWINE[0], (0.5 - j * 0.12) * gr); }          // (the blur of it going round)
    ouNoose(q, C, rx, ry, (0.1 * Math.sin(a1) - 0.35 * k) * f); ouTwine(q, H, { x: C.x + Math.cos(a1) * rx, y: C.y + Math.sin(a1) * ry }, 0, 0, t); return;
  }
  const TG = a.target, over = { x: TG.x, y: TG.y - 54 };
  if (s < L1 || a.ouSlip) {
    const u = clamp((s - P.toss) / (P.on - 0.1 - P.toss), 0, 1), dr = ouEaseIO(s, P.on - 0.1, P.on), S = { x: TG.x + 84, y: ouLaneY(TG.y - 5) - 76 }; let C = { x: lerp(S.x, over.x, u), y: lerp(S.y, over.y, u) - 64 * u * (1 - u) }, rx = lerp(20, 13, dr), ry = lerp(6, 4, dr); C.y = lerp(C.y, TG.y - 26, dr);
    if (a.ouSlip && s > L1) { const k = ouEaseIO(s, L1, L1 + 0.16), z = ouEaseIO(s, L1 + 0.2, L1 + 0.75); if (z >= 1) return coils(3); C = { x: lerp(TG.x, H.x, z), y: lerp(lerp(TG.y - 26, TG.y + 1, k), H.y, z * z) }; rx = lerp(13, 3, z); ry = lerp(4, 2, z); }          // (empty, and pulled back in along the floor)
    ouTwine(q, H, { x: C.x + Math.sign(H.x - C.x) * rx, y: C.y }, s < P.on ? 5 + 8 * u : 12 * (1 - ouEaseIO(s, P.on, L1)), 0, t); ouNoose(q, C, rx, ry, s < P.on ? 0.15 * f * Math.sin(s * 22) : 0); return;
  }
  const tt = a.ouTaut, z = tt ? tt.L - a.t0 : a.done ? a.blows[a.bi - 1].L - a.t0 : 1e9, off = ouEaseIO(s, z + (tt ? 0.78 : 0.24), z + (tt ? 1.1 : 0.6)); if (off >= 1) { if (s < z + 1.4) coils(3); return; }
  const C = ouBody(hv, 0, -25), hit = a.blows.filter(b => T >= b.L).pop(), since = hit ? T - hit.L : 9, E = { x: lerp(C.x, H.x, off), y: lerp(C.y, H.y, off) }, far = Math.hypot(E.x - H.x, E.y - H.y), slack = tt && !off ? 0 : clamp(OU_ROPE_R + 4 - far, 0, 40) * 0.3 + 56 * off * (1 - off);
  ouTwine(q, H, E, slack, tt ? 3.4 * Math.exp(-since * 2.4) : 2.4 * Math.exp(-since * 6), t);
  if (off <= 0) { const r = (hv.p.roll || 0) * D2R * (hv.flip ? -1 : 1); ouNoose(q, C, 7, 3, r); ouNoose(q, { x: C.x + Math.sin(r) * 1.5, y: C.y + 2 * Math.cos(r) }, 7, 3, r, true); }
}
FX_KINDS.ouRopeFx = (q, e, u, dt, t) => { const v = e.v, a = View.F && View.F.act; if (a === e.a && v.p && !v.u.down) ouRopeDraw(q, v, a, View.dispTime(a, t), t); };

// ---------------------------------------------------------------- her lance, wherever she has left it
const ouRopeGrab = a => { ouWay(a, a.t0); return a._ouW.grab; };
{
  const w0 = ouLanceWhere;
  ouLanceWhere = function (v, t) {
    const a = View.actOf(v, t), T = a ? View.dispTime(a, t) : t;
    if (a && a.id === 'ouRope' && a.blows.length) { const s = T - a.t0, A = OU_LANCE_AT, z = s - OU_RP.plant; return z >= 0 && s < ouRopeGrab(a) ? { x: A.x, y: A.y - 36, ang: A.wa + 7 * Math.exp(-5 * z) * Math.sin(z * 46), in: true } : null; }
    if (a && a.id === 'ouVault') {
      const s = T - a.t0, W = ouVaultWay(a, T), V = OU_VT; if (s >= V.take && s < V.off) return null;
      if (s >= V.off && s < W.L1 + 0.66) { const X0 = ouPoleAt(a), gy = ouLaneY(a.target.y + 3), z = s - V.off, ph = (lerp(-10, 3, ouEaseIO(z, 0, 0.3)) + 9 * Math.exp(-4 * z) * Math.sin(z * 30)) * D2R, l = OU_LANCE - 35; return { x: X0 + l * Math.sin(ph), y: gy - l * Math.cos(ph), ang: Math.atan2(Math.cos(ph), -Math.sin(ph)) / D2R, in: true, gx: X0, gy }; }
      if (s >= W.L1 && s < W.z) return null;
    }
    return w0(v, t);
  };
}

// ---------------------------------------------------------------- every frame
{
  const gw0 = ouGaitW;
  ouGaitW = function (a, T) {
    let w = gw0(a, T); const s = T - a.t0, L = i => a.blows[i].L - a.t0, dip = (t0, t1, i = 0.12, o = 0.18) => { w = Math.min(w, 1 - smooth(clamp((s - t0 + i) / i, 0, 1)) * (1 - smooth(clamp((s - t1) / o, 0, 1)))); };
    if (a.id === 'ouLong') {
      dip(0, OU_LG.salute - 0.05); const N = a.blows.length - 2; if (!a.done || a.bi > 1) dip(L(1) - 0.5, L(Math.min(N, a.done ? a.bi - 1 : N)) + 0.52); if (!a.done || a.bi > N + 1) dip(L(N + 1) - 1.05, L(N + 1) - 0.84);
    }
    if (a.id === 'ouRope') { if (a.ouTaut) { const z = a.ouTaut.L - a.t0; dip(z + 0.06, z + 0.8, 0.06); } else if (!a.done || a.bi > 2) dip(L(2) - 0.46, L(2) + 0.3); }
    return w;
  };
  // (big: the dust behind her as wide as the stage, coming back and on the last run)
  const way0 = ouWay; ouWay = function (a, T) { const W = way0(a, T); if (a.id === 'ouRope' && T > a.blows[0].L) W.big = 0.55; if (a.id === 'ouLong') { const s = T - a.t0, X = a.blows[a.blows.length - 1].L - a.t0; W.big = s > 3.9 && s < OU_LG.L1 + 1 ? 1.75 : s > X - 0.8 && s < X + 0.6 ? 1.5 : 1; } return W; };
  const st0 = ART.outrider.state;
  ART.outrider.state = function (v, p, t, a) {
    if (v.st) v.st.ouS = 1; v.ouZ = 1; if (v.ouShU) { v.shK = null; v.ouShU = false; } st0.call(this, v, p, t, a);
    const u = v.u; if (!a || u.down) return; const T = View.dispTime ? View.dispTime(a, t) : t, s = T - a.t0;
    if (a.id === 'ouRope' && a.blows.length) {
      p.ln = s < OU_RP.plant || s >= ouRopeGrab(a) ? 1 : 0;
      if (s > OU_RP.swing - 0.1 && s < OU_RP.toss) { const k = ouEaseIO(s, OU_RP.swing - 0.1, OU_RP.swing + 0.2), an = ouSpinAt(s); p.rHx -= 3.2 * Math.cos(an) * k; p.rHy += 1.4 * Math.sin(an) * k; p.tip += 2 * Math.sin(an) * k; }
      if (v.ouRpFx !== a) { v.ouRpFx = a; Fx.kind('ouRopeFx', { v, a, t0: t, life: 14 }); Fx.kind('ouFurrow', { a, t0: t, life: 14 }); } return;
    }
    if (a.id === 'ouLong' && !(a.ouThrown && T > a.ouThrown.L)) {
      const U = ouLongUp(a, T); if (U) { v.lift = (v.lift || 0) - Math.round(U.up); v.shK = clamp(1 - U.up / 90, 0.3, 1); v.ouShU = true; }
      const on = (k, i, o) => a.blows.some(b => b.def.ou === k && T > b.L - i && T < b.L + o && !(a.done && b.i >= a.bi)), O = v.ouO = ouRig(p);
      if (on('last', 0.34, 0.14)) ouMark(v, 'tip', t, ouAt(v, O.tip)); if (on('hop', 0.16, 0.06)) { ouMark(v, 'nf', t, ouAt(v, O.nf.P[4])); ouMark(v, 'ff', t, ouAt(v, O.ff.P[4])); } return;
    }
    if (a.id === 'ouVault') {
      const W = ouVaultWay(a, T), V = OU_VT; p.sb = 0; p.ln = s >= V.take && s < V.off || s >= W.L1 + 0.66 && s < W.z ? 1 : 0;
      // where she has to be for her hand to stay on the pole, leaning ph degrees, with her own body turned by roll
      const body = (ph, roll) => { const r = ph * D2R, HX = ouPoleAt(a) + V.d * Math.sin(r), HY = v.y - V.d * Math.cos(r) + 2, wa = Math.atan2(Math.cos(r), Math.sin(r)) / D2R - roll, h = ouRig(p).G.hand, an = roll * D2R, c = Math.cos(an), n = Math.sin(an), Y = h.y + 16; return { x: HX + (c * h.x - n * Y), l: HY - v.y + 16 - (n * h.x + c * Y), wa }; };
      if (W.pole != null) { const B = body(W.pole, Math.round(W.roll / 5) * 5), k = ouEaseIO(s, V.plant, V.plant + 0.05); p.lg = 16; p.wa = B.wa; v.x = Math.round(lerp(v.x, B.x, k)); v.lift = Math.round(lerp(v.lift || 0, B.l, k)); }
      else if (s >= V.off && s < W.L1) { const B = body(-10, -78), k = ouEaseIO(s, V.off, W.L1); v.x = Math.round(lerp(B.x, v.x, k)); v.lift = Math.round(lerp(B.l, v.lift, k)); }
      if (s > W.L1 + 0.62 && s < W.L1 + 0.8) p.wa = 90; const b = a.blows[1];
      if (p.ln && W.pole == null && p.wa > 25 && p.wa < 155) p.lg = Math.max(p.lg, OU_LANCE - (2 - ouRig(p).G.hand.y) / Math.sin(p.wa * D2R));          // (its point no lower than the floor)
      if (b && !(a.done && a.bi < 2) && T > b.L - 0.46 && T < b.L + 0.1) ouMark(v, T < b.L - 0.12 ? 'butt' : 'tip', t, ouAt(v, ouRig(p).tip));
    }
  };
}

// ---------------------------------------------------------------- the camera
Object.assign(OU_WIDE, { ouRope: 0.12, ouLong: 0.22, ouVault: 0.3 });
{
  const cc0 = ART.outrider.cineCam;
  ART.outrider.cineCam = function (V, a, t, c) {
    const C = cc0.call(this, V, a, t, c); if (a.id !== 'ouLong' || a.ouThrown || Settings.motion === 'reduced') return C; const B = a.blows, N = B.length - 2, X = B[N + 1].L; let k, z, x, y; if (a.done && a.bi <= N + 1) return C;
    if (t > B[1].L - 0.5 && t < B[N].L + 0.5) {          // (in on the leap)
      k = ouEaseIO(t, B[1].L - 0.5, B[1].L - 0.1) * (1 - ouEaseIO(t, B[N].L + 0.1, B[N].L + 0.5)); z = 1.34; const b = B.slice(1, N + 1).reduce((p, q) => (Math.abs(q.L - t) < Math.abs(p.L - t) ? q : p)); x = 284; y = lerp(b.tgt.y, 270, 0.6) - 46;
    } else if (t > X - 1.1 && t < X + 0.7) {          // (with her down the last run)
      const W = ouWay(a, t), G = B[N + 1].tgt || a.target; k = ouEaseIO(t, X - 1.1, X - 0.7) * (1 - ouEaseIO(t, X + 0.14, X + 0.7)); z = lerp(1.22, 1.5, ouEaseIO(t, X - 0.6, X)); x = lerp(W.x - 60, G.x + 24, ouEaseIO(t, X - 0.7, X)); y = G.y - 44;
    } else return C;
    x = clamp(x, AW / 2 / z, AW - AW / 2 / z); y = clamp(y, AH / 2 / z, AH - AH / 2 / z); return { x: lerp(C.x, x, k), y: lerp(C.y, y, k), z: lerp(C.z, z, k) };
  };
}
