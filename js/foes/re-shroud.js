'use strict';
// AREAS 1 TO 3, AGAIN: the Shrouded Man (docs/plan/90-areas-1-to-3-again.md). Loaded last. He was right already; what is here is small.
// Close the Hand: each finger opens one slit of night, on the line its piece of the sword came in by, and they all stay open; when the fist shuts they tear into one.
// Night Falls: fewer feathers, long ones, and they are left standing in the ground. Star in the Hand: it goes out through the back and nowhere else. Long Reach: he is in the picture.

// a slit: half its width at f (-1 .. 1 along it)
const reSrdW = (S, f, w) => w * Math.pow(Math.max(0, 1 - f * f), 0.75) * (0.8 + 0.4 * bzNoise(f * 4 + 9, S.seed, 5)) + (w > 8 ? 5 * (bzNoise(f * 13 + 40, S.seed, 6) - 0.5) * (1 - f * f) : 0);
// CLOSE THE HAND      { S: [{ x, y, an, L, w, t0, seed }], z: when the fist shuts (0: not yet), off: when it is all let go }
FX_KINDS.reSrdOpen = (q, e, u, dt, t) => {
  const T = e.t0 + dt, tear = e.z && T > e.z ? T - e.z : -1, pull = tear < 0 ? 0 : easeOut(clamp(tear / 0.1, 0, 1)), shut = tear >= 0 ? smooth(clamp((tear - 0.26) / 0.3, 0, 1)) : e.off && T > e.off ? smooth(clamp((T - e.off) / 0.25, 0, 1)) : 0, P = [];
  for (const S of e.S) { const s = T - S.t0; if (s < 0) continue; const g = easeOut(clamp(s / 0.05, 0, 1)), W = (S.w * smooth(clamp((s - 0.02) / 0.1, 0, 1)) * (1 + 0.14 * Math.sin(t * 5 + S.seed)) * (1 - pull) + 34 * pull) * (1 - shut); if (g <= 0 || shut >= 1) continue; const c = Math.cos(S.an), n = Math.sin(S.an), x = lerp(S.x, e.x, 0.75 * pull), y = lerp(S.y, e.y, 0.75 * pull), L = S.L * g * (1 + 0.04 * pull) * (1 - 0.3 * shut); P.push({ S, x, y, c, n, L, W, s }); } if (!P.length) return;
  const edge = (p, i, d, m = 0) => { const f = i / 26, w = reSrdW(p.S, f, p.W) + m; return { x: p.x + p.c * f * p.L - p.n * w * d, y: p.y + p.n * f * p.L + p.c * w * d }; };
  q.save(); q.beginPath(); for (const p of P) { for (let i = -26; i <= 26; i++) { const a = edge(p, i, 1); q[i === -26 ? 'moveTo' : 'lineTo'](a.x, a.y); } for (let i = 26; i >= -26; i--) { const a = edge(p, i, -1); q.lineTo(a.x, a.y); } q.closePath(); } q.clip('nonzero'); q.imageSmoothingEnabled = false; q.drawImage(shrSkyC(), -120 - Math.round((t * 6) % 60), -60); if (tear >= 0) for (let i = 0; i < 9; i++) { const X = e.x + (hash2(i, 1, 6) - 0.5) * 100, Y = e.y + (hash2(i, 2, 6) - 0.5) * 60, l = 1 + 2 * hash2(i, 3, 6); for (let k = -l; k <= l; k++) { shrPx(q, X + k, Y, SHX[k ? 3 : 0]); shrPx(q, X, Y + k, SHX[k ? 3 : 0]); } } q.restore();
  // its edge: cream above, rose below; not where one runs into another
  for (const p of P) { const N = Math.ceil(p.L * 2), hot = clamp(1 - p.s / 0.12, 0, 1); for (let i = 0; i <= N; i++) for (const d of [-1, 1]) { const f = (i / N * 2 - 1), w = reSrdW(p.S, f, p.W) + 0.5, x = p.x + p.c * f * p.L - p.n * w * d, y = p.y + p.n * f * p.L + p.c * w * d; let inn = false; for (const o of P) if (o !== p && !inn) { const X = x - o.x, Y = y - o.y, a = (X * o.c + Y * o.n) / o.L, b = Math.abs(-X * o.n + Y * o.c); inn = Math.abs(a) < 1 && b < reSrdW(o.S, a, o.W) - 0.5; } if (inn) continue; const up = p.c * d < 0; shrPx(q, x, y, shrHex((up ? 1.6 : 3.2) - hot * 1.2 + shut * 2)); if (Math.abs(f) < 0.8 && !up) shrPx(q, x, y + 1, SHX[4]); } }
  // a few crumbs of the edge
  for (const p of P) for (let i = 0; i < 7; i++) { const z = j => hash2(i, j, p.S.seed), s = p.s, l = 0.25 + 0.25 * z(1); if (s > l) continue; const f = z(2) * 2 - 1, v = 40 + 60 * z(3), d = i % 2 ? 1 : -1; shrPx(q, p.x + p.c * (f * p.L * 0.8 + v * s) - p.n * d * v * 0.4 * s, p.y + p.n * (f * p.L * 0.8 + v * s) + p.c * d * v * 0.4 * s + 120 * s * s, shrHex(1.4 + s / l * 3.6)); }
};

// NIGHT FALLS: seven to each of them, long, and they stay where they struck, going out one at a time; and some that fall on nobody
FX_KINDS.shrHang = (q, e, u, dt, t) => {
  const T = e.t0 + dt, nB = e.B.length, PER = 7, N = PER * nB + 12; for (let i = 0; i < N; i++) {
    const r = j => hash2(i, j, 77), g = i < PER * nB ? i % nB : -1, m = Math.floor(i / nB), B = g < 0 ? null : e.B[g], out = smooth(clamp((dt - r(1) * 0.12) / 0.42, 0, 1)), hx = g < 0 ? -10 + 660 * r(2) : B.x + (m - 3) * 27 + 12 * (r(8) - 0.5), hy = 34 + 70 * r(3) + (g < 0 ? -10 : 0), L = g < 0 ? e.B[Math.floor(r(4) * nB)].L + 0.1 + 0.3 * r(5) : B.L + [0, 0.05, -0.03, -0.05, 0.02, -0.02, 0.07][m], bob = 2.5 * Math.sin(T * 2.2 + i);
    const gx = g < 0 ? hx + (r(6) - 0.5) * 20 : B.x + [-34, -23, -13, 3, 14, 25, 37][m] + 5 * (r(6) - 0.5), gy = g < 0 ? 226 + 104 * r(7) : B.y + [-3, 2, -6, -8, -5, 3, -2][m], dr = 0.17; let x = lerp(e.root.x, hx, out), y = lerp(e.root.y, hy, out) + bob * out - 30 * Math.sin(out * Math.PI), an = 90 + (1 - out) * 420 * (r(4) < 0.5 ? 1 : -1); const len = g < 0 ? 22 + 8 * r(9) : 38 + 13 * r(9);
    const aim = Math.atan2(gy - hy, gx - hx) / D2R, tn = smooth(clamp((T - L + 0.62) / 0.3, 0, 1)); an = lerp(an, aim, tn); const pl = smooth(clamp((T - L + 0.36) / 0.16, 0, 1)); x -= Math.cos(aim * D2R) * 11 * pl; y -= Math.sin(aim * D2R) * 11 * pl;
    const f = clamp((T - L + dr) / dr, 0, 1); if (f > 0) { const X = lerp(x, gx, f), Y = lerp(y, gy, f); if (f < 1 || T < L + 0.05) { const o = { x: lerp(x, gx, Math.max(0, f - 0.5)), y: lerp(y, gy, Math.max(0, f - 0.5)) }; shrTail(q, { x: X, y: Y }, o, 60, 2); } x = X; y = Y; an = aim; }
    const s = T - L; if (s > 0 && s < 0.4) an += 9 * Math.sin(s * 46) * Math.exp(-s * 9) * (i % 2 ? 1 : -1);          // (it shivers where it stuck)
    const dead = clamp((s - (g < 0 ? 0.35 + 0.3 * r(5) : 0.42 + 0.085 * ((m * 3) % 7))) / 0.34, 0, 1); if (dead >= 1) continue;
    if (dead <= 0) { if (s > 0 && g >= 0) for (let k = -4; k <= 4; k++) shrPx(q, gx + k, gy + 1 + (Math.abs(k) < 2 ? 1 : 0), '#120a18'); reSrdQuill(q, x, y, an, len, out < 0.1 ? 0.5 : 1, s > 0 ? clamp(s / 0.12, 0, 1) : 0); } else for (let j = 0; j < 14; j++) if (hash2(i, j, 5) > dead) { const b = j / 14 * len; shrPx(q, x - Math.cos(an * D2R) * b + (hash2(i, j, 6) - 0.5) * 12 * dead, y - Math.sin(an * D2R) * b - 18 * dead * hash2(i, j, 7), SHX[clamp(Math.round(2 + dead * 3), 0, 5)]); }
  }
};
// one of them: a bare lit shaft, then the vane, bent a little and split here and there, night with rose down one side; once it is in the ground its point goes dark (cold 1)
function reSrdQuill(q, x, y, an, L, al, cold) {
  const c = Math.cos(an * D2R), s = Math.sin(an * D2R), W = L / 9.5, sd = Math.round(L * 7); q.globalAlpha = al; for (let i = 0; i <= L; i += 0.7) { const f = i / L, bend = L * 0.07 * Math.sin(f * Math.PI * 0.9), w = f < 0.2 ? 0 : W * Math.pow(Math.sin(Math.PI * clamp((f - 0.2) / 0.8, 0, 1) * 0.86 + 0.1), 0.6) * (f > 0.92 ? (1 - f) / 0.08 : 1), X = x - c * i, Y = y - s * i; for (let j = -w; j <= w; j += 0.8) { const b = i + Math.abs(j) * 1.5, gap = hash2(Math.floor(b / 2.2), j < 0 ? 1 : 2, sd) < 0.2 && Math.abs(j) > w * 0.35; if (gap) continue; shrPx(q, X - s * (j + bend), Y + c * (j + bend), Math.abs(j) > w - 0.9 ? (j < 0 ? SHX[f > 0.7 ? 2 : 3] : SHR_V[3]) : SHR_V[(Math.floor(b / 1.6) & 1) + (j < 0 ? 3 : 1)]); } shrPx(q, X - s * bend, Y + c * bend, f < 0.2 ? SHX[clamp(Math.round(f * 5 + cold * 2), 0, 4)] : SHX[f < 0.75 ? 3 : 4]); } q.globalAlpha = 1;
}

{ const A = ART.shroud, act0 = A.actFx; A.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'shrHand' && a.id !== 'shrStar' && a.id !== 'shrNight') return act0.apply(this, arguments); const k0 = Fx.kind, none = o => ({ t0: o.t0 }), av = V.of(a.actor);
    Fx.kind = function (n, o) {
      if (n === 'shrOpen' && a.id === 'shrNight') return none(o);          // (the feathers are the hit)
      if (n === 'shrOpen') {
        const i = a.blows.findIndex(b => Math.abs(b.L - o.t0) < 0.02), w = V.of(a.blows[Math.max(0, i)].tgt || a.target), an = Math.atan2(Math.sin(o.an) * 2.1, Math.cos(o.an)), H0 = a._reH; if (H0 && H0.w !== w && !H0.off) { H0.off = o.t0; H0.life = o.t0 - H0.t0 + 0.3; } const H = a._reH && a._reH.w === w ? a._reH : (a._reH = k0.call(Fx, 'reSrdOpen', { w, x: o.x, y: o.y - 2, S: [], z: 0, off: 0, t0: o.t0, life: 9, hitBehind: w && w.u }));
        const off = [[4, -13], [-6, 9], [9, 2], [-9, -5], [0, 0]][Math.max(0, i)]; H.S.push({ x: o.x + off[0], y: o.y - 2 + off[1], an, L: i === 4 ? 56 : 45 + 4 * (i % 2), w: 2.1, t0: o.t0, seed: 3 + i * 7 }); if (i === 4) { H.z = o.t0 + 0.03; H.life = H.z - H.t0 + 0.62; } return none(o);
      }
      if (n === 'shrNova') { const L = o.go < 0; o.arms = [{ a: L ? Math.PI : 0, l: 3.4, w: 1.9 }, { a: L ? 0 : Math.PI, l: 0.55, w: 1 }].map(z => Object.assign(z, { c: Math.cos(z.a), s: Math.sin(z.a) })); }
      return k0.apply(Fx, arguments); };
    try { act0.apply(this, arguments); } finally { Fx.kind = k0; }
    const H = a._reH; if (H && !H.z && !H.off && a.done && a.bi < 5) { H.off = t; H.life = t - H.t0 + 0.3; } };
  // LONG REACH: the whole stage, till it has gone through them
  const cam0 = A.cineCam; A.cineCam = function (V, a, t, c) { if (a.id === 'shrReach' && Settings.motion !== 'reduced' && a.blows.length) { const k = 1 - smooth(clamp((t - a.blows[0].L - 0.05) / 0.4, 0, 1)); if (k > 0) return { x: lerp(c.x, 322, k), y: lerp(c.y, 196, k), z: lerp(c.z, 1.06, k) }; } return cam0.apply(this, arguments); };
  // hurt: he is bent over it at once, and it is the cloak that comes after
  A.hurt = (h, p) => ({ lean: p.lean + 9, tip: p.tip + 15, drop: p.drop + 4, cl: p.cl - 4, pa: p.pa + 9, hk: p.hk + 2, eye: p.eye * 0.4 });
  const st0 = A.state; A.state = function (v, p, t, a) { const h = v.hit; if (h && !h.parry && !(a && a.actor === v.u)) { const s = t - h.t0 - (h.hold || 0); if (s > 0 && s < 1) p.cl += 13 * castBump(s, 0.16, 0.36, 0.12, 0.5); } return st0.apply(this, arguments); }; }
