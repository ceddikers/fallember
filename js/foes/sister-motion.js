// HOW ASH'S SISTER MOVES (2026-12-28, the user: "improve visuals and naturalness of all of her movements to make them cute but powerful"). Looks only: every pose a blow lands on is exactly the one in her tables,
// at exactly its time (js/foes/sister-moves.js). What is here is what happens between them. Loads after js/foes/sister-look.js. Prefix SisGo
const SisGo = {
  BODY: ['stt', 'stf', 'sth', 'twist', 'leanF', 'hRf', 'hRs', 'hRu', 'hLf', 'hLs', 'hLu', 'bYaw', 'bPitch'], CAP: { stt: 2, stf: 1.2, sth: 1.4, twist: 0.16, leanF: 0.1, hRf: 4, hRs: 3, hRu: 4, hLf: 6, hLs: 4, hLu: 7, bYaw: 0.16, bPitch: 0.2 }, MUCH: { in: 0.13, out: 0.2, lin: 0.1 },
  // two slopes met without stopping, and without going past the pose: 0 where she turns back
  meet(a, b) { return a * b <= 0 ? 0 : 2 * a * b / (a + b); },
  // a hand goes round her shoulder and not through it
  arc(p, a, b, x) {
    for (const [h, side] of [['hR', 9], ['hL', -9]]) {
      const f0 = (p.leanF || 0) * 30, u0 = 78 - (p.crouch || 0), r = q => Math.hypot(q[h + 'f'] - (q.leanF || 0) * 30, q[h + 's'] - side, q[h + 'u'] - (78 - (q.crouch || 0))), want = lerp(r(a), r(b), x), now = r(p); if (now >= want || now < 1) continue;
      const k = Math.min(1.7, want / now); p[h + 'f'] = f0 + (p[h + 'f'] - f0) * k; p[h + 's'] = side + (p[h + 's'] - side) * k; p[h + 'u'] = u0 + (p[h + 'u'] - u0) * k;
    }
    return p;
  },
  // where she is between her poses at t: K the keys, P her table (js/moves.js poseAt, which stopped her dead at every pose and held her there like a statue)
  at(K, P, base, t) {
    let i = 0, z = P[base], cur = z, T0 = -1e9, d0 = 0.2, e0 = '', last = -1e9, prev = null;          // (z: the pose before this one. T0: when she got here)
    for (; i < K.length && t >= K[i].t; i++) { const k = K[i], q = P[k.pose]; if (q && q !== cur) { if (k.in > 0.01) { z = cur; T0 = k.t; d0 = Math.max(0.05, k.in); e0 = k.ease || ''; prev = k; } else if (cur.stOn !== q.stOn) { z = q; T0 = k.t; } cur = q; } else prev = null; last = k.t; }
    const N = K[i], to = N && P[N.pose], s0 = N ? Math.max(N.t - N.in, last) : 1e9, u = N && t > s0 ? (t - s0) / (N.t - s0) : 0, x = N && u > 0; let p = null;
    if (!x || !to) p = Object.assign({}, cur);
    else if (N.ease === 'in' && to.stOn > 0.5) p = sisStroke(cur, to, u);
    else {
      const e = N.ease, soft = e !== 'out' && e !== 'in', w = soft ? smooth(u) : e === 'out' ? u * (2 - u) : u * u, D = N.t - s0; p = {};
      if (soft && to !== cur) {          // through the pose and on to the next, without stopping
        const M = K[i + 1], B = M && P[M.pose], go = B && B !== to && M.in > 0.01 && M.ease !== 'in' && M.t - N.t > 0.03 && M.t - M.in <= N.t + 2e-3 ? M : null, was = prev && prev.ease !== 'in' && s0 - last < 2e-3 ? z : null, D1 = go ? go.t - N.t : 1, u2 = u * u, u3 = u2 * u, h1 = u3 - 2 * u2 + u, h2 = u3 - u2, h3 = 3 * u2 - 2 * u3;
        for (const c in to) { const a = cur[c] === undefined ? to[c] : cur[c], b = to[c], g = (b - a) / D, v0 = was ? this.meet((a - (was[c] === undefined ? a : was[c])) / d0, g) : 0, v1 = go ? this.meet(g, ((B[c] === undefined ? b : B[c]) - b) / D1) : 0; p[c] = a + (b - a) * h3 + h1 * D * v0 + h2 * D * v1; }
      } else p = poseMix(cur, to, w);
      this.arc(p, cur, to, w); const lift = 4 * w * (1 - w);
      if (N.pose === 'home' && cur.adv > 0) { p.air += 13 * lift; p.sLu += 5 * lift; p.sRu += 2 * lift; p.stt += 3 * lift; } else if (cur.stOn > 0.5 && to.stOn > 0.5) { const l = Math.abs(to.sLf - cur.sLf), r = Math.abs(to.sRf - cur.sRf); if (Math.max(l, r) > 4 && !(p.runs > 0.9)) p[l > r ? 'sLu' : 'sRu'] += lift * 3; }          // (she steps, she doesn't slide)
    }
    if (!(cur.stOn > 0.5) || !(z.stOn > 0.5)) return p;
    const s = t - T0, off = x ? (1 - u) * (1 - u) : 1; if (off < 0.01 || s < 0) return p;
    // she goes a little past where she was going, and comes back to it
    const A = off * (this.MUCH[e0] || 0.13) * Math.min(1.2, 0.17 / d0) * 1.7 * Math.sin(12.5 * s) * Math.exp(-6 * s); if (Math.abs(A) > 0.004) for (const c of this.BODY) { const m = this.CAP[c]; p[c] += clamp((cur[c] - z[c]) * A, -m, m); }
    // and she is alive while she waits: she breathes, her chest first and her hands a little after
    const b = off * smooth(clamp((s - 0.12) / 0.3, 0, 1)), W = TAU * 0.95 * s; if (b > 0.01) { p.sth += 0.7 * b * Math.sin(W); p.stt += 0.6 * b * Math.sin(W - 0.5); p.hRu += 1.6 * b * Math.sin(W - 0.8); p.hLu += 2.6 * b * Math.sin(W - 1.1); p.hLf += 1.4 * b * Math.sin(W - 1.6); p.bPitch += 0.035 * b * Math.sin(W - 1.2); }
    // drawn right back, the last moment before she lets go: her arms shake with it
    if (N && !x && N.ease === 'in' && to !== cur && s0 - t < 0.24) { const k = (1 - (s0 - t) / 0.24) * (Math.floor(t * 34) % 2 ? 1 : -1); p.hRf += 1.7 * k; p.hRu += 1.2 * k; p.hLu -= 1.2 * k; p.stt += 0.5 * k; }
    return p;
  },
  // a run is two poses mixed, wherever she runs: which foot is on the ground and which comes through under a high knee is in here, and she rises between two steps
  run(v, p) {
    if (!(p.runs > 0.6) || !(p.stOn > 0.5)) { v.sisRun = null; return p; } const M = v.sisRun || (v.sisRun = { r: p.run, d: 1 }), dr = p.run - M.r; if (Math.abs(dr) > 0.004) { M.d = Math.sign(dr); M.r = p.run; }
    const q = (1 - Math.min(1, Math.abs(p.run))) * p.runs, o = Object.assign({}, p), on = M.d < 0 ? 'sL' : 'sR', by = M.d < 0 ? 'sR' : 'sL'; o[on + 'u'] = p[on + 'u'] * (1 - q); o[by + 'u'] = Math.max(p[by + 'u'], 8.5 * q); o[by + 'f'] += 4 * q; o.sth = p.sth + 1.8 * q; o.hLu = p.hLu + 5 * q; o.stt = p.stt - 0.8 * q; return o;
  },
  // turned right at us, or right away: a leg stretched toward us was a long peg under her skirt. It is shorter the way we see it, and her feet are apart instead, so she stands on two
  front(p) {
    if (!(p.stOn > 0.5)) return p; const k = smooth(clamp((Math.abs(Math.sin(sisAng(p))) - 0.76) / 0.2, 0, 1)); if (k < 0.01) return p; const m = (p.sLf + p.sRf) / 2, far = clamp(Math.abs(p.sLf - p.sRf) / 24, 0, 1), o = Object.assign({}, p), q = 1 - 0.72 * k * Math.min(1, far * 1.6);
    o.sLf = lerp(p.sLf, m * 0.4 + (p.sLf - m) * q, k); o.sRf = lerp(p.sRf, m * 0.4 + (p.sRf - m) * q, k); const w = 3.4 * k * far, sL = p.sLs <= p.sRs ? -1 : 1; o.sLs = p.sLs + sL * w; o.sRs = p.sRs - sL * w; return o;
  },
  // her weight: down into her knees before a jump and as she comes down from one, and her chest late when she sets off or pulls up. Never within a blow
  weight(a, T, p) {
    if (!(p.stOn > 0.5)) return p; let g = 1; for (const b of a.blows) g = Math.min(g, clamp((Math.abs(T - b.L) - 0.05) / 0.08, 0, 1)); if (g <= 0) return p; const P = sisPathAt(a, T); if (!P) return p; const d = 1 / 60; let dip = 0;
    if (P.up < 2.5) {
      for (let j = 1; j <= 15; j++) { const Q = sisPathAt(a, T - j * d); if (Q && Q.up > 7) { const s = (j - 1) * d; dip = Math.max(dip, s < 0.05 ? 0.5 + s * 10 : 1 - smooth((s - 0.05) / 0.19)); break; } }
      for (let j = 1; j <= 7; j++) { const Q = sisPathAt(a, T + j * d); if (Q && Q.up > 7) { dip = Math.max(dip, 0.8 * smooth(1 - (j - 1) / 7)); break; } }
    }
    const Q1 = sisPathAt(a, T - 0.05), Q2 = sisPathAt(a, T - 0.1), way = (p.fl || 0) > 0.5 ? -1 : 1, acc = Q1 && Q2 ? clamp((P.x - 2 * Q1.x + Q2.x) * way, -30, 30) : 0, o = Object.assign({}, p);
    if (dip) { o.sth = Math.max(4.5, p.sth - 4 * dip * g); o.stt = p.stt + 2 * dip * g; o.hRu = p.hRu - 6 * dip * g; o.hLu = p.hLu + 6 * dip * g; o.hLs = p.hLs - 4 * dip * g; if (dip > 0.6 && g > 0.6) o.nodd = 1; }
    if (Math.abs(acc) > 3) { o.stt = clamp(o.stt - acc * 0.12 * g, -9, 9.5); o.hLf = o.hLf - acc * 0.35 * g; }
    return o;
  },
};
{
  const all = () => { for (const k in SIS_POSES) { const q = SIS_POSES[k]; for (const c of ['run', 'runs', 'tilt', 'nodd', 'wince']) if (q[c] === undefined) q[c] = 0; } };          // (tilt: her head on one side, nodd: down or up, wince: her eyes squeezed shut)
  all(); Object.assign(SIS_POSES.runA, { run: 1, runs: 1 }); Object.assign(SIS_POSES.runB, { run: -1, runs: 1 });
  const rs = View.reset; View.reset = function () { all(); return rs.apply(this, arguments); };          // (poses made after this file)
  const pa = poseAt; poseAt = function (K, P, base, t) { return P === SIS_POSES && K && !K.partnerBlend ? SisGo.at(K, P, base, t) : pa(K, P, base, t); };
  const A = ART.sister, lv = A.live; A.live = function (v, p) { const a = [...arguments]; let q = SisGo.front(SisGo.run(v, p)); if (q.stOn > 0.5) q = sisKnees(q === p ? Object.assign({}, q) : q); a[1] = q; return lv.apply(this, a); };
  const dr = A.draw; A.draw = function (p, st, o) { return dr.call(this, o && o.live ? p : SisGo.front(p), st, o); };
  const po = View.poseOf; View.poseOf = function (v, t) { const r = po.call(this, v, t), a = this.F && this.F.act; if (r && r.p && a && a.actor === v.u && sisIs(v.u) && a.move && a.blows && SIS_PATH[a.move.sis] && t >= a.t0) r.p = SisGo.weight(a, this.dispTime(a, t), r.p); return r; };
}
