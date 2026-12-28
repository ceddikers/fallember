'use strict';
// ASH'S SISTER: how she looks between her blows (2026-12-28, "improve visuals across all of ash's sisters moves and animations").
// Nothing here changes a hit, a time or who is hit.
//   what she leaves behind   her afterimages are flame in her shape: gold, then amber, then rose, coming apart upward. They were violet smears
//   what she kicks up        in her night the bits of floor are embers, lit by her sword. They were white squares
//   being hit                she had no pose for it at all, she only slid. Now she is thrown back on her heels, driven down, or lifted, by the blow
//   standing about           the sword goes up on her shoulder and taps it; two hops on her toes; she tosses her hair
{
  const A = ART.sister, hn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), u), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), u), v); };
  // ================================================================ her afterimages
  const HOT = [null, ['#7a1f4c', '#e2553c', '#ffb14a', '#ffe9a8'], ['#4e1c58', '#b83a62', '#f07a3c', '#ffb14a'], ['#321a54', '#6c2a6c', '#c8446c', '#f0823a']].map(r => r && r.map(hexRGB)), COLD = [null, ['#2a2466', '#4a48a6', '#8a8ee0', '#d4d8ff'], ['#241f58', '#3c3a8c', '#6a6cc4', '#a4a8ee'], ['#1c1848', '#2e2c70', '#4c4a9c', '#7a7cd0']].map(r => r && r.map(hexRGB));
  function ghost(st, k, tick, cold) {
    const c = st.c, w = st.w, h = c.height, g = c.getContext('2d'), I = g.getImageData(0, 0, w, h), D = I.data, S = D.slice(), C = (cold ? COLD : HOT)[k], on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && S[(y * w + x) * 4 + 3] > 40, eat = [0, 0.2, 0.4, 0.56][k];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, up = Math.round(hn(x / 2.2, tick * 0.35, 5) * (2 + k * 2.2)), s = Math.round((hn(y / 4, tick * 0.3, 9) - 0.5) * k * 1.6), sx = x + s; D[i + 3] = 0; let sy = -1; if (on(sx, y)) sy = y; else if (on(sx, y + up)) sy = y + up; else if (on(sx, y + (up >> 1))) sy = y + (up >> 1); if (sy < 0) continue;
      let rim = 4; for (let r = 1; r <= 3 && rim === 4; r++) if (!on(sx - r, sy) || !on(sx + r, sy) || !on(sx, sy - r)) rim = r;
      const e = hn(x / 3.2, y / 2.6 + tick * 0.4, 13) * 0.75 + bayer(x, y) * 0.25; if (e < eat * (rim < 3 ? 0.7 : 1.15)) continue;
      const o = (sy * w + sx) * 4, L = (S[o] * 0.35 + S[o + 1] * 0.45 + S[o + 2] * 0.2) / 255, q = C[clamp(Math.round((rim === 1 ? 2.6 : rim === 2 ? 1.9 : rim === 3 ? 1.1 : 0.3) + (L - 0.45) * 1.1 + (sy !== y ? 0.5 : 0)), 0, 3)]; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255;
    }
    g.putImageData(I, 0, 0); if (c.width > w) g.clearRect(w, 0, c.width - w, h);          // (it gives light, it doesn't take any: none of her edges or shade kept with it)
  }
  const go = View.ghostsOf; View.ghostsOf = function (v, t) { const L = go.call(this, v, t); if (L.length && sisIs(v.u)) { const cold = v.u.kind === 'sister1' && typeof S1V !== 'undefined' && S1V.lit < 0.5 ? 1 : 0; for (const q of L) { q.p.gh = q.k; q.p.lit = -1; q.p.ghc = cold; q.p.ght = Math.floor(t * 15) % 64; } } return L; };
  const dr = A.draw; A.draw = function (p, st, o) { const r = dr.apply(this, arguments); if (p && p.gh && o && o.tint && !o.live) ghost(st, p.gh, p.ght || 0, p.ghc); return r; };

  // ================================================================ embers for grit
  const EMB = { h: ['#1a0c2a', '#7c3f78', '#ffab4e'], w: ['#1c0c2a', '#b8485c', '#ffd27a'] }; let nth = 0, wrapped = false;
  const rs = View.reset; View.reset = function () {          // (js/stir.js loads after this file)
    for (const k in SIS_POSES) if (SIS_POSES[k].shut == null) SIS_POSES[k].shut = 0;          // (every pose has to have it, or a mix of two is not a number)
    if (!wrapped && typeof Stir !== 'undefined') { wrapped = true; const at = Stir.at; Stir.at = function (x, y) { const C = at.call(this, x, y); if (!C || slDark() < 0.3) return C; const a = View.F && View.F.act; if (a && a.move && a.move.sis === 'light' && typeof dyOn === 'function' && dyOn(a, View.dispTime(a, View.F.t))) return C; return nth++ % 3 ? EMB.h : EMB.w; }; }
    return rs.apply(this, arguments);
  };

  // ================================================================ puffs under her feet
  FX_KINDS.sisDust = (q, e, u, dt) => {
    const k = easeOut(u), n = slDark(), P = n > 0.35 ? ['#4a2a62', '#8a4a7c', '#e08a6c'] : ['#7e7092', '#b4a2b4', '#e2cec8'], D = 1 - smooth(clamp((u - 0.35) / 0.65, 0, 1));
    for (let i = 0; i < Math.min(e.n, 7); i++) {
      const H = j => hash2(i, j, e.seed), R = Math.min(4.6, e.r * (0.32 + 0.3 * H(1))) * (0.55 + 0.6 * Math.min(1, u * 5)) * (1 - 0.55 * u), x = e.x + (e.d || (H(6) < 0.5 ? -1 : 1) * 0.7) * k * e.r * (0.7 + 2.2 * H(2)) + (H(3) - 0.5) * e.r * 1.1, y = e.y - R * 0.45 - k * e.r * 0.75 * H(4); if (R < 0.9) continue;
      // (three small rounds to each, lit from over it, and it goes out in holes)
      for (let j = Math.floor(-R * 1.1); j <= R; j++) for (let m = Math.floor(-R * 1.7); m <= R * 1.7; m++) { const b = Math.min(Math.hypot(m, j * 1.15) / R, Math.hypot(m + R * 0.95, j * 1.2 - R * 0.3) / (R * 0.66), Math.hypot(m - R * 0.95, j * 1.2 - R * 0.34) / (R * 0.62)); if (b > 1) continue; const X = Math.round(x + m), Y = Math.round(y + j); if (bayer(X, Y) > D * 1.1 - b * 0.12) continue; sfxPx(q, X, Y, 1, 1, P[j < -R * 0.45 ? 2 : j < R * 0.25 ? 1 : 0]); }
    }
  };

  // ================================================================ being hit
  {
    const P = SIS_POSES, sk = (n, a, x) => { P[n] = gcFlat(ashPose(...a), Object.assign({ adv: 0, fl: 1, jy: 0, roll: 0, hd: 0, ns: 0, hx: 0, lit: 1, face: 1 }, x || {})); };
    sk('hurt', [[-8, 11, -11], [11, -9, 5, 0], [5, 17, 58], [-1.15, -0.42], 0.6, [15, -15, 82]], { shut: 1, wince: 1 });          // thrown back on her heels, both arms out and a foot off the floor
    sk('hurtUp', [[-6, 15, -13], [7, -4, 9, 5], [3, 18, 66], [-1.35, -0.2], 0.5, [12, -16, 92]], { jy: 5, shut: 1, wince: 1 });          // off the floor
    sk('hurtDn', [[-3, 9.5, 9], [10, -10], [9, 13, 44], [-0.9, -0.7], 0.2, [13, -9, 48]], { shut: 1, wince: 1, nodd: 1 });          // driven down over her own knees
    sk('shake', [[-2, 13, 4], [6, -6], [-5, 10, 46], [-2.6, -0.5], 0.1, [7, -9, 58]]);          // (and gathers herself)
    // standing about: leaning in at them with her hands behind her back, her head on one side and then the other; and the sword twice round in her hand and the point at them, feet apart (TW: two times round)
    const TW = Math.PI * 4; sk('gLean', [[-1, 14.5, 6], [4, -4], [-12, 5, 46], [-2.6, -0.8], 0, [-10, -5, 46]], { tilt: 2 }); sk('gLean2', [[-1, 15.5, 6], [4, -4, 2, 2], [-12, 5, 47], [-2.6, -0.8], 0, [-10, -5, 47]], { tilt: -2 });
    sk('gTw', [[-1, 13, -2], [6, -6], [13, 11, 62], [0.15, -0.3], 0.2, [-6, -11, 50]], { face: 0.7 }); sk('gTw2', [[0, 14, -3], [6, -6], [12, 11, 70], [0.15, -0.3 - TW], 0.05, [-8, -12, 56]], { face: 0.7 });
    sk('gPtB', [[-2, 12, -4], [6, -9, 4], [2, 12, 82], [0.05, 0.3 - TW], -0.1, [6, -12, 66]], { face: 0.3 }); sk('gPt', [[3, 11.5, 3], [11, -11], [25, 3, 78], [0, 0.12 - TW], 0.5, [-10, -13, 62]], { face: 0.1 }); sk('gPt0', [[3, 11.5, 3], [11, -11], [25, 3, 78], [0, 0.12], 0.5, [-10, -13, 62]], { face: 0.1 });
    A.hurt = () => ({});          // (the mixing is done here: standing she is not on the rig, and there is nothing to mix with)
    const po = View.poseOf; View.poseOf = function (v, t) {
      const r = po.apply(this, arguments); if (!r || !r.p || !v.u || !sisIs(v.u) || v.react) return r; const f = this.flinchOf(v, t); if (f <= 0) return r;
      const h = v.hit, to = SIS_POSES[h.up ? 'hurtUp' : h.down ? 'hurtDn' : 'hurt'], own = r.p.stOn > 0.5, F = clamp(f, 0, 1), s = t - h.t0, from = own ? r.p : F < 0.36 && s > 0.1 ? poseMix(r.p, SIS_POSES.shake, F / 0.36) : SIS_POSES.shake, p = poseMix(from, to, own ? F * 0.8 : F); for (const c of ['adv', 'fl', 'hd', 'ns', 'lit', 'flip', 'sway']) if (c in r.p) p[c] = r.p[c]; if (own) { p.roll = r.p.roll || 0; p.jy = (r.p.jy || 0) + (to.jy || 0) * F; }
      if (s > 0.16 && F < 0.8) p.leanS = (p.leanS || 0) + Math.sin(s * 34) * 0.07 * F; r.p = p; return r;
    };
  }

  // ================================================================ standing about
  // every so often one of three things, never two the same in a row. sho: how far up on her shoulder the sword is, tap: how far it is off it
  const doing = L => L.map(([t, pose, n, ease]) => ({ t, pose, in: n || 0, ease })), SIS_DOES = { 3: doing([[0.24, 'up', 0.24], [0.62, 'gLean', 0.34], [1.2, 'gLean'], [1.44, 'gLean2', 0.24], [2.0, 'gLean2'], [2.24, 'gLean', 0.24], [2.6, 'gLean'], [2.9, 'up', 0.28], [3.2, 'idle', 0.28]]), 4: doing([[0.24, 'gTw', 0.24], [0.8, 'gTw2', 0.52], [0.96, 'gPtB', 0.16], [1.08, 'gPt', 0.11, 'in'], [1.08, 'gPt0'], [2.3, 'gPt0'], [2.64, 'up', 0.3], [2.94, 'idle', 0.28]]) };
  const since = {}; A.idle = function (p, t, id, c) {          // (since: when she last came to a stop)
    if (p.stOn > 0.5) { const b = Math.sin((t + id) * TAU / 2.2); p.crouch = (p.crouch || 0) + 0.4 + 0.5 * b; return; }          // (on guard she only breathes)
    if (!c || c.braced) return; const M = since[id]; if (!M || t < M.t || t - M.t > 0.3) since[id] = { a: t, t }; else M.t = t; const T = t - since[id].a - 1.1, N = 6.4; if (T < 0) return; const n = Math.floor(T / N), s = T - n * N, k = [0, 3, 1, 4, 2][(n + (hash2(id, 3, 71) * 5 | 0)) % 5], D = SIS_DOES[k];
    if (s > 4.1 && s < 5.6 && hash2(n, id, 5) < 0.7) p.tilt = hash2(n, id, 9) < 0.6 ? (s < 4.2 || s > 5.5 ? 1 : 2) : -1;          // (and she puts her head on one side to look at them)
    if (D && s < D[D.length - 1].t) { const q = poseAt(D, SIS_POSES, 'idle', s), lead = p.adv || 0; if (q.stOn > 0.5) { for (const m in q) p[m] = q[m]; p.adv = lead; } return; }
    if (k === 0 && s < 3.4) { const up = smooth(clamp(s / 0.34, 0, 1)) * (1 - smooth(clamp((s - 3.0) / 0.36, 0, 1))), tap = q => (s > q && s < q + 0.26 ? Math.sin(Math.PI * (s - q) / 0.26) : 0); p.sho = up + (s < 0.6 ? 0.12 * Math.sin(Math.PI * clamp((s - 0.24) / 0.3, 0, 1)) : 0); p.shoT = tap(0.95) + tap(1.27) + 0.8 * tap(2.35); }
    else if (k === 1 && s < 1.5) {          // two hops, the second a little higher
      const J = [[0.3, 0.3, 4], [0.76, 0.36, 7]], p0 = Object.assign({}, p), up = SIS_POSES.up, dn = SIS_POSES.bounce, hi = SIS_POSES.hopA; let q = null; for (const [a, d, h] of J) { if (s >= a && s < a + d) { const m = (s - a) / d; q = poseMix(up, hi, Math.sin(Math.PI * m)); q.jy = h * 4 * m * (1 - m); } else if (h === 4 && s < a) q = s < 0.18 ? poseMix(p0, up, smooth(s / 0.18)) : poseMix(up, dn, smooth((s - 0.18) / (a - 0.18))); else if (h === 7 && s >= a - 0.16 && s < a) q = dn; else if (h === 7 && s >= a + d && s < a + d + 0.36) { const m = s - a - d; q = m < 0.14 ? poseMix(dn, up, smooth(m / 0.14)) : poseMix(up, p0, smooth((m - 0.14) / 0.22)); } }
      if (q) { const lead = p.adv || 0; for (const m in q) p[m] = q[m]; p.adv = lead; }
    } else if (k === 2 && s < 1.2) p.toss = s < 0.5 ? Math.sin(Math.PI * s / 0.5) : 0;
  };

  // ================================================================ on she comes, and when she has had enough (the spar with all seven: she was just there, and then she wasn't)
  const dust = (V, v, t, x, d, n, r, seed) => Fx.kind('sisDust', { sis: true, x: v.u.x + x, y: v.u.y + 1, d, n, r, seed, t0: t, life: 0.5 });
  const steps = []; for (let i = 0; i < 6; i++) steps.push([i * 0.125, i % 2 ? 'runB' : 'runA', i ? 0.125 : 0]);
  ARRIVE.sister = {
    len: 1.75, keys: steps.concat([[0.8, 'skid', 0.12, 'out'], [0.98, 'skid', 0], [1.16, 'up', 0.18, 'out'], [1.26, 'bounce', 0.1, 'in'], [1.42, 'up', 0.14], [1.75, 'idle', 0.26]]),
    at(v, s) { const k = clamp(s / 0.98, 0, 1); return { dx: 260 * Math.pow(1 - k, 1.7), dy: s < 0.7 ? -2.4 * Math.abs(Math.sin(s / 0.125 * Math.PI / 2)) : 0 }; },
    cues: [[0.2, () => Sfx.play('sisStep')], [0.45, () => Sfx.play('sisStep')], [0.74, (V, v, t) => { Sfx.play('sisStep'); dust(V, v, t, 8, -1, 6, 9, 3); dust(V, v, t + 0.06, 0, -1, 4, 6, 4); }], [1.26, () => Sfx.play('sisHop', 0, { i: 1 })]],
  };
  FALL.sister = {
    len: 3.4, lie: 1e9, keys: [[0, 'hurt'], [0.22, 's1Wa', 0.18, 'out'], [0.5, 's1Wb', 0.24], [0.66, 's1Wa', 0.16], [0.95, 's1Sa', 0.24, 'in'], [1.25, 's1Sa'], [1.42, 's1Sb', 0.17], [1.54, 's1Sa', 0.12], [1.66, 's1Sb', 0.12], [1.78, 's1Sa', 0.12], [1.9, 's1Sb', 0.12], [2.06, 's1Sa', 0.16], [2.3, 's1Sc', 0.24], [2.8, 's1Sc'], [3.1, 's1Sa', 0.3], [3.4, 's1Sa']],
    at(v, s) { return { dx: 12 * smooth(clamp(s / 0.66, 0, 1)), alpha: 1 }; },
    cues: [[0.22, (V, v, t) => { Sfx.play('sisStep'); dust(V, v, t, 0, 1, 4, 6, 1); }], [0.5, () => Sfx.play('sisStep')], [0.95, (V, v, t) => { Sfx.play('s1Plop'); dust(V, v, t, 6, -1, 5, 8, 2); dust(V, v, t, 14, 1, 5, 8, 4); Fx.kind('sisMotes', { sis: true, x: v.u.x + 12, y: v.u.y, r: 18, n: 18, up: 60, h: 10, seed: 9, t0: t, life: 1.4 }); if (Settings.motion !== 'reduced') V.shake = { t0: t, amp: 2, len: 0.16 }; }], [1.4, () => Sfx.play('s1Laugh', 0, { long: 1 })]],
  };
}

// ---------------------------------------------------------------- her legs under her when she covers ground (2026-12-28, the user: "it can feel like shes stretching instead of moving")
// a dash was one pose held while she slid across the floor. Her feet pass each other now, about ten steps a second, from the pose she sets off in back to the same one: nothing but her legs moves, and never inside a cut
const SisLegs = {
  fast(a, T, K) {
    for (const b of a.blows) if (T > b.L - 0.14 && T < b.L + 0.05) return false; const d = 1 / 60, P = sisPathAt(a, T), Q = P && sisPathAt(a, T + d); if (!Q || Math.abs(Q.x - P.x) < 3.4 || P.up > 9 || Q.up > 9) return false;
    const p = poseAt(K, SIS_POSES, 'idle', T), q = poseAt(K, SIS_POSES, 'idle', T + d); return p.stOn > 0.5 && q.stOn > 0.5 && (p.jy || 0) < 8 && Math.abs((p.roll || 0) % 360) < 20 && Math.min(p.sLu, p.sRu) < 5 && Math.abs(p.sLf - q.sLf) < 1.5 && Math.abs(p.sRf - q.sRf) < 1.5;
  },
  // the stretch of floor T is in, from when she sets off to when she plants
  span(a, T) {
    const key = a.blows.map(b => b.L).join() + (a.done ? '|' + (a.tailLate || 0) + '|' + (a.lastL || 0) : ''); let M = a.sisLegs; if (!M || M.key !== key) M = a.sisLegs = { key, S: [] };
    const i = Math.floor(T * 60), hit = M.S.find(s => i >= s[0] && i <= s[1]); if (hit) return hit; const K = actionKeys(a), on = j => this.fast(a, (j + 0.5) / 60, K); let s = [i, i, false];
    if (on(i)) { let g = i, h = i; while (i - g < 60 && on(g - 1)) g--; while (h - i < 60 && on(h + 1)) h++; s = [g, h, h - g >= 5]; } M.S.push(s); return s;
  },
  legs(a, T, p) {
    if (!(p.stOn > 0.5)) return p; const s = this.span(a, T); if (!s[2]) return p; const t0 = s[0] / 60, t1 = (s[1] + 1) / 60, n = 2 * Math.max(1, Math.round((t1 - t0) / 0.2)), A = Math.PI * n * clamp((T - t0) / (t1 - t0), 0, 1), w = (1 - Math.cos(A)) / 2, up = Math.sin(A), q = Object.assign({}, p), k = Math.abs(Math.cos(A)), sg = p.sLf >= p.sRf ? 1 : -1;
    q.sLf = lerp(p.sLf, p.sRf, w); q.sRf = lerp(p.sRf, p.sLf, w); q.sLu = p.sLu * k + 6 * Math.max(0, -up * sg); q.sRu = p.sRu * k + 6 * Math.max(0, up * sg); return q;
  },
};
{
  const po = View.poseOf; View.poseOf = function (v, t) { const r = po.call(this, v, t), a = this.F && this.F.act; if (r && r.p && a && a.actor === v.u && sisIs(v.u) && a.move && a.blows && SIS_PATH[a.move.sis] && t >= a.t0) r.p = SisLegs.legs(a, this.dispTime(a, t), r.p); return r; };
  // an afterimage right against her back made one long body of the two: only the ones clear of her
  const go = View.ghostsOf; View.ghostsOf = function (v, t) { const L = go.call(this, v, t); if (!L.length || !sisIs(v.u) || !this.posHook) return L; const P = this.posHook(v, t); return P ? L.filter(q => Math.hypot(q.x - P.x, q.y - P.y + P.up) > 34) : L; };
}
