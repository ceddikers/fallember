'use strict';
// THE SECRET BOSS, FORM 4: what his own combos share (plan 51, section 7). Loads after nobody4-turn.js. Blows: nobody4-moves.js.
// A combo here says, besides what N3.move asks for: where he is (N4.way: x, y, up, roll, face), and what each sword is doing (N4.blades: for each of the three, null while it
// is going round him, or { k: 0 in the ring .. 1 all the combo's, x, y, a, row, sc, lx, half, draw }). Where a sword is between the two is worked out here, so it always
// leaves its place in the ring and goes back to it, and never just turns up.
const N4 = (function () {
  const U = (s, a, b) => clamp((s - a) / (b - a), 0, 1), BL = {}, OIL = ['#58e8b4', '#f080c8', '#6a8cf8'];
  // through all the places at their times, in one curve. K: [t, a, b, ..]; still at both ends
  function path(K) {
    const n = K[0].length, T = K.map((p, i) => { const a = K[i - 1], b = K[i + 1]; return a && b ? p.map((z, j) => (b[j] - a[j]) / (b[0] - a[0])) : p.map(() => 0); });
    return t => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), o = [], v = 1 - u; for (let j = 1; j < n; j++) o.push((1 + 2 * u) * v * v * a[j] + u * v * v * h * T[i][j] + u * u * (3 - 2 * u) * b[j] - u * u * v * h * T[i + 1][j]); return o; };
  }
  // fn(a, t) gives { x, y, up, roll, face (1 the way he always faces) }; stopped early, he is thrown back off whatever he was on, the rest of the turn taken out of him, and goes home
  const WAY = {};
  function at(a, t) {
    const fn = WAY[a.id], q = N3.how(a), e = a.lastL - a.t0, H = a.actor, d = View.dirOf(H); if (!q || q === 'end') { const p = fn(a, t); return Object.assign({ roll: 0, face: 1, up: 0 }, p); }
    const P = Object.assign({ roll: 0, face: 1, up: 0 }, fn(a, e)), s = (t - e) * ((a.nb && a.nb.quick) || 1), D = 0.2 + Math.sqrt(Math.max(0, P.up)) * 0.036, k = U(s, 0, D), b = q === 'early' ? 26 : 62, X = clamp(P.x - d * b, 40, 600), kx = lerp(smooth(k), 1 - (1 - k) ** 2, 0.5), h = smooth(U(s, 1.15, 2.0)), r = ((P.roll % 360) + 540) % 360 - 180, spin = q === 'early' ? 0 : -360 * d * (P.up > 30 ? -1 : 0);
    return { x: lerp(lerp(P.x, X, kx), H.x, h), y: lerp(P.y, H.y, smooth(U(s, 0.1, 1.4))), up: P.up * (1 - k * k) + (P.up > 4 ? 22 : 7) * Math.sin(k * Math.PI), roll: lerp(r, spin, k) % 360, face: k > 0.25 ? 1 : P.face };
  }
  // how wide of himself he is: 1, but going narrow and out again as he turns round, so that he is seen to turn. Never as he hits something
  function turnW(a, t) { const f = at(a, t).face, W = 0.06; let n = W; for (const z of [0.015, 0.03, 0.045]) if (at(a, t + z).face !== f || t > z && at(a, t - z).face !== f) { n = z - 0.0075; break; } if (n >= W) return 1; let k = 0.14 + 0.86 * Math.sin(n / W * Math.PI / 2); for (const b of a.blows) k = Math.max(k, 1 - Math.abs(t + a.t0 - b.L) / 0.045); return k; }
  // his hands, in the pose he is in at t. z 0: the near one, 1: the far one
  function hands(a, t, o) {
    o = o || at(a, t); const p = poseAt(actionKeys(a), ART.nobody.poses, ART.nobody.rest, a.t0 + t), W = turnW(a, t), G = nobRig(W < 1 ? Object.assign({}, p, { tn: W }) : p), f = View.dirOf(a.actor) * o.face, r = (o.roll || 0) * D2R, c = Math.cos(r), s = Math.sin(r), go = h => { const x = f * h.x, y = h.y + 24; return { x: o.x + x * c - y * s, y: o.y - o.up - 24 + x * s + y * c }; };
    return { f, W, roll: o.roll || 0, h: [go(G.hand), go(G.handL)], foot: [go(G.front.F), go(G.back.F)], mid: go({ x: G.x, y: G.y - 6 }), sh: go({ x: G.sR.x + 2.4, y: G.sR.y + 1.6 }) };
  }
  // an angle the way he sees it (0 in front of him, 90 up) as one on the stage
  const face = (H, an) => { if (H.W < 1) { const b = Math.atan2(Math.sin(an * D2R), Math.cos(an * D2R) * H.W) / D2R; an += ((b - an) % 360 + 540) % 360 - 180; } return (H.f > 0 ? -an : 180 + an) + H.roll; };
  function add(id, o) { WAY[id] = o.way; BL[id] = o.blades; NOB_WAY[id] = (a, T) => { const p = at(a, T - a.t0), d = View.dirOf(a.actor); return { x: p.x, y: p.y, up: p.up, flip: p.face > 0 ? d < 0 : d > 0 }; }; NOB_TOSS[id] = o.toss; const st = o.state; o.state = (v, p, s, a, t) => { const P = at(a, s), W = turnW(a, s); if (W < 1) p.tn = W; if (P.roll) { p.roll = P.roll; p.piv = 24; } if (st) st(v, p, s, a, t, P); }; N3.move(id, o); }

  const mine = F => { const a = F && F.act; return a && a.nb && a.blows.length && a.actor.side === 'enemy' && KITS[a.actor.kind].four && BL[a.id] ? a : null; };
  let C = { t: null };
  NobWing.TK.f = (v, t) => { const F = View.F; if (C.t === t && C.F === F) return C.o; const a = mine(F); C = { t, F, o: a && a.actor === v.u ? BL[a.id](a, View.dispTime(a, t) - a.t0, v) : F && F.act && F.act.actor === v.u && OWN[F.act.id] ? OWN[F.act.id](F.act, View.dispTime(F.act, t) - F.act.t0, v) : null }; return C.o; };          // (OWN: for a move that is not one of N4.add's)
  // (how wide they go round him just now, 1 the usual: a combo in close has the others stand off and give it room. N4.WIDE[id](a, s))
  const WIDE = {}, OWN = {}; NobWing.TK.w = (v, t) => { const a = mine(View.F); return a && a.actor === v.u && WIDE[a.id] ? WIDE[a.id](a, View.dispTime(a, t) - a.t0) : 1; };
  const prop = (F, i) => ({ F, t0: -1, t1: 1e9, y(t) { const u = nobOf(F), v = u && View.of(u), O = v && NobWing.TK.f(v, t), o = O && O[i]; return o && o.k > 0 ? (o.row != null ? o.row : v.y + 0.5) : -1e9; }, draw(q, t) {
    const u = nobOf(F), v = u && View.of(u), O = v && v.nw && NobWing.TK.f(v, t), o = O && O[i]; if (!o || !(o.k > 0) || v.alpha <= 0) return; const S = NobWing.spots(v, t); if (!S) return; const b = S[i], k = o.k >= 1 ? 1 : o.ease ? o.k : smooth(o.k);
    const R = v.nw, D = (R.da = R.da || [])[i], near = ((o.a - b.a) % 360 + 540) % 360 - 180, da = D && t >= D.t && t - D.t < 0.06 ? near + 360 * Math.round((D.da - near) / 360) : near; R.da[i] = { t, da }; const x = lerp(b.x, o.x, k)          // (the same way round all the way out: the ring goes on turning under it)
    , y = lerp(b.y, o.y, k) - (o.arc || 0) * 4 * k * (1 - k), an = b.a + da * k + (o.spin || 0) * 360 * k; if (o.draw && k >= 1) return o.draw(q, t, o);
    const sc = lerp(1, o.sc || 1, k), wk = lerp(b.w, o.wk || 1, k); if (o.half && k >= 1) NobWing.blade(q, i, x, y, an, t, o.floor, wk, 0, sc, o.lx || 1, o.half, o.side); else NobWing.blade(q, i, x, y, an, t, o.floor, wk, b.dim * (1 - k), sc, lerp(1, o.lx == null ? 1 : o.lx, k), 0, o.side == null ? null : lerp(Math.cos(an * D2R) < 0 ? -1 : 1, o.side, N4.U(k, 0.4, 1))); if (o.also) o.also(q, t, o);
  } });
  const up0 = View.update; View.update = function (t) { const r = up0.call(this, t), F = this.F, u = F && F.units && nobOf(F); if (u && KITS[u.kind].four && F.n4Prop !== true) { F.n4Prop = true; this.props = this.props || []; for (let i = 0; i < 3; i++) this.props.push(prop(F, i)); } if (F && F.nobSky) { const a = mine(F); F.nobSky.tip = a && TIP[a.id] ? TIP[a.id](a, this.dispTime(a, t) - a.t0) : 0; const o = a && OFF[a.id] ? OFF[a.id](a, this.dispTime(a, t) - a.t0) : null, fl = !!(o && (Math.abs(o[0]) > 0.5 || Math.abs(o[1]) > 0.5)); F.nobSky.off = fl ? o : null; } return r; };
  const TIP = {}, WING = {}, OFF = {};
  // the wing as an arm. WING[id](a, s) -> { an: which way it points the way he sees it (180 behind him, 270 up, 360 in front), sc, m, sp: how far the feathers are spread }. It bends back as it goes
  const wingAt = (a, s) => { const o = WING[a.id](a, s), p = WING[a.id](a, s - 0.04); return Object.assign({ sp: 0.6, m: 1 }, o, { bend: clamp((p.an - o.an) * 0.9, -40, 40) * (o.st == null ? 1 : o.st) }); };
  NobWing.TK.g = (v, t) => { const a = mine(View.F) || (View.F && View.F.act && View.F.act.all ? View.F.act : null); if (!a || a.actor !== v.u || !WING[a.id]) return null; const s = View.dispTime(a, t) - a.t0, o = wingAt(a, s); if (o.m < 0.01 && o.sc < 1.01) return null; o.an += nobRig(v.p).rt * 0.5 * o.m; return wingShape(o); };
  const wingShape = o => { const arm = [[0, 0]], R = [26, 9, -8, -24], L = [16, 18, 17, 14]; for (let i = 0; i < 4; i++) { const r = (o.an + R[i] * 0.7 * o.sp + o.bend * (i + 1) / 4) * D2R, q = arm[i]; arm.push([q[0] + Math.cos(r) * L[i] * o.sc, q[1] + Math.sin(r) * L[i] * o.sc]); }
    const e = o.an + o.bend, D = [128, 98, 70, 26]; return { arm, dir: [0, 0.4, 0.75, 1].map((u, i) => [u, e - D[i] * o.sp + o.bend * 0.4 * u]), len: [[0, 17], [0.4, 26], [0.72, 36], [1, 38]].map(z => [z[0], z[1] * o.sc]), sc: o.sc, m: o.m, w: o.w }; };
  { const k0 = ART.nobody.blurK; ART.nobody.blurK = function () { const z = k0 ? k0.apply(this, arguments) : 1; return mine(View.F) ? Math.min(z, 0.2) : z; }; }          // (he is all over the picture: nothing of it out of focus)

  // where a blade has just been: from r0 to r1 along it, over the last `span` seconds. f(t): { x, y, a } (degrees on the stage). White where it is, then steel, then black with
  // the colours running along the outside of it, and it frays off behind (2026-12-23: inside the edge it is streaks with the stage showing between
  // them. The big sword's was solid white from hilt to point, a slab that hid whoever it was hitting)
  function smear(q, f, t, r0, r1, span, o = {}) {
    const P = []; for (let i = 0; i <= 14; i++) { const z = f(t - span * i / 14); if (!z) break; P.push(z); } const hu = Math.floor(o.hue || 0);
    for (let i = P.length - 2; i >= 0; i--) { const A = P[i], B = P[i + 1], ta = p => ({ x: p.x + Math.cos(p.a * D2R) * r1 * (p.s || 1), y: p.y + Math.sin(p.a * D2R) * r1 * (p.s || 1) }), a = ta(A), b = ta(B), n = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 1.6)); if (n > 160) continue;
      for (let j = 0; j < n; j++) { const u = (i + j / n) / 14, w = j / n, x = lerp(A.x, B.x, w), y = lerp(A.y, B.y, w), an = lerp(A.a, B.a, w) * D2R, sc = lerp(A.s || 1, B.s || 1, w), c = Math.cos(an), s = Math.sin(an), in0 = lerp(r0, r1 * 0.9, Math.pow(u, 0.8)) * sc, R = r1 * sc; for (let r = R; r > in0; r -= 1.5) { const z = (R - r) / Math.max(1, R - in0), X = Math.round(x + c * r), Y = Math.round(y + s * r); if (o.floor != null && Y > o.floor) continue; if (z + u > 0.9 && (X + Y) & 1 || z + u > 1.25) continue; if (o.pale && z + u * 0.5 > 0.3 && ((X >> 1) + (Y >> 1)) & 1) continue; if (!o.pale && z > 0.2 && hash2(Math.floor(r / 3), hu, 9) < 0.5 + 0.35 * z + 0.4 * u) continue; q.fillStyle = o.pale ? (z < 0.05 ? '#ffffff' : z < 0.12 ? OIL[((Math.floor(u * 5 + hu) % 3) + 3) % 3] : u < 0.1 ? '#dcdaf0' : u < 0.35 ? '#a8a5c6' : '#6c6a92') : z < 0.07 && u < 0.7 ? '#ffffff' : z < 0.16 ? OIL[((Math.floor(u * 5 + hu) % 3) + 3) % 3] : u < 0.1 && z < 0.4 ? '#e8ebf8' : u < 0.24 ? '#6a7090' : z < 0.3 ? '#1c1e2b' : '#0b0b14'; q.fillRect(X, Y, 2, 2); } } }
  }
  // you, after a hit: off your feet for D seconds (o: x how far, h how high at the top, r how many times over), flat on the road, and up again. s: since it. from: where you were already
  function fly(s, o) {
    const D = o.D || 0.62, sg = Math.sign(o.r || 1), R = sg * (270 + 360 * (Math.abs(o.r || 1) - 1)), f = o.from || { x: 0, up: 0, r: 0 }, lie = o.dead ? 0 : o.lie == null ? 0.34 : o.lie, y0 = f.up || 0, end = o.dead ? 0 : -14, H = Math.max(o.h || 30, y0 + 4), g = 2 * ((Math.sqrt(H - y0) + Math.sqrt(H - end)) / D) ** 2;
    if (s < D) return { x: lerp(f.x || 0, o.x, s / D), up: nobArc(s, D, y0, end, g), roll: lerp(f.r || 0, o.dead ? sg * 360 : R, easeOut(s / D) * 0.4 + 0.6 * s / D), pose: 'hurt' }; if (o.dead) return null;
    const z = s - D; if (z < lie) return { x: o.x, up: end + 5 * Math.max(0, Math.sin(Math.min(1, z / 0.18) * Math.PI)), roll: R, pose: 'hurt' }; const w = (z - lie) / 0.42; return w >= 1 ? null : { x: o.x * (1 - smooth(w)), up: end * (1 - w) + 20 * Math.sin(w * Math.PI), roll: lerp(R, sg * 360 * Math.abs(o.r || 1), smooth(Math.min(1, w * 1.4))), pose: w < 0.5 ? 'hurt' : null };
  }
  const held = s => (s < 0.5 ? { x: 0, up: 0, roll: 0, pose: 'guard', w: 1 - smooth(U(s, 0.3, 0.5)) } : null);
  // whether they are down yet, going by the picture (it is held just short of a blow while the blow is landing)
  const out = (a, u, T) => u.down && !a.blows.some(b => b.tgt === u && b.nobT != null && b.nobT > T);
  // a broken piece of the road: one flat stone, as thick as the road is, turning over end for end (n: how far, 24 to a turn), lit on its face and dark underneath
  const SL = {}, RK = { F: ['#d0b4cc', '#9c7ca8', '#765a8a'], U: ['#4a3a62', '#382a4e', '#2c2040'], E: '#1c1430', L: '#0e0918' };
  function slab(k, sd, n) {
    const id = k * 1000 + sd * 100 + n; if (SL[id]) return SL[id]; const c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d'), h = i => hash2(i, sd, 17 + k), R = [5, 9, 14][k], th = [2, 4, 6][k], m = 5 + (sd & 1), V = []; for (let i = 0; i < m; i++) { const a = (i + 0.7 * (h(i) - 0.5)) / m * TAU, r = R * (0.72 + 0.4 * h(i + 9)); V.push([Math.cos(a) * r, Math.sin(a) * r * 0.8]); }
    const f = n / 24 * TAU + sd, cf = Math.cos(f), sf = Math.sin(f), sp = sd * 1.3 + 0.5 * Math.sin(f), cs = Math.cos(sp), ss = Math.sin(sp), P = V.map(([x, y]) => [x * cs - y * ss, (x * ss + y * cs) * cf]), up = cf > 0, off = th * Math.abs(sf) + 1, inn = (X, Y) => { let o = false; for (let i = 0, j = m - 1; i < m; j = i++) { const A = P[i], B = P[j]; if (A[1] > Y !== B[1] > Y && X < (B[0] - A[0]) * (Y - A[1]) / (B[1] - A[1]) + A[0]) o = !o; } return o; }, G = new Int8Array(1600);
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const X = x - 19.5, Y = y - 19.5; if (inn(X, Y + off / 2)) { G[y * 40 + x] = 2; continue; } for (let z = 0; z <= off; z++) if (inn(X, Y + off / 2 - z)) { G[y * 40 + x] = 1; break; } }
    const T = up ? RK.F : RK.U; for (let y = 1; y < 39; y++) for (let x = 1; x < 39; x++) { const z = G[y * 40 + x]; if (!z) { if (G[y * 40 + x - 1] || G[y * 40 + x + 1] || G[y * 40 + x - 40] || G[y * 40 + x + 40]) { g.fillStyle = RK.L; g.fillRect(x, y, 1, 1); } continue; } const rim = z === 2 && G[(y - 1) * 40 + x] !== 2, r = hash2(x >> 1, y >> 1, sd + 3); g.fillStyle = z === 1 ? (r > 0.72 ? T[2] : RK.E) : rim ? T[0] : r > 0.8 ? T[2] : (x + y) & 1 && y > 20 ? T[2] : T[1]; g.fillRect(x, y, 1, 1); } return (SL[id] = c);
  }
  return { U, slab, out, path, at, hands, face, add, smear, fly, held, WIDE, OWN, WING, wingAt, wingShape, TIP, OFF, OIL, mine, oil: i => OIL[((Math.floor(i) % 3) + 3) % 3] };
})();
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 });
  P.n4Fly = A({ ff: 7, ffy: 8, fb: -4, fby: 3, rt: 8, tip: -4, cl: 0.9 });
}
Object.assign(FX_KINDS, {
  // pieces of the road, thrown up, turning over: e.n of them from (x, y), e.v how hard, e.d which way most of them go
  n4Rocks(q, e, u, dt) { for (let i = 0; i < e.n; i++) { const h = k => hash2(i, e.sd || 1, k), vx = ((h(1) - 0.5) * 1.3 + (e.d || 0)) * e.v, vy = -e.v * (0.8 + 1.1 * h(2)), x = e.x + (h(3) - 0.5) * (e.w || 20) + vx * dt, y = e.y + vy * dt + 330 * dt * dt, fl = e.y + 4 + 8 * h(4); if (y > fl && vy + 660 * dt > 0) continue; const k = Math.min(2, Math.floor(h(5) * 2.2 + (e.big ? 0.7 : 0))), n = Math.floor(h(6) * 24 + dt * (16 + 20 * h(7)) * (vx < 0 ? -1 : 1)); q.drawImage(N4.slab(k, i % 4, ((n % 24) + 24) % 24), Math.round(x) - 20, Math.round(y) - 20); } },
  // the air, cut: long thin lines straight through, one after another, black with a white edge and one of the colours, and they come apart along their length. Behind whoever it was
  n4Cut(q, e, u, dt) {
    const c = Math.cos(e.a * D2R), s = Math.sin(e.a * D2R), N = e.n || 5; for (let i = 0; i < N; i++) { const h = k => hash2(i, e.sd || 1, k), z = dt - 0.012 * i; if (z < 0) continue; const o = (i - (N - 1) / 2) * (e.gap || 7) + 3 * (h(1) - 0.5), L = (e.L || 70) * (0.5 + 0.5 * h(2)) * (i === N >> 1 ? 1.25 : 1), g = easeOut(clamp(z / 0.07, 0, 1)), k0 = clamp((z - 0.07) / (e.life - 0.07), 0, 1), w = (e.w || 4) * (i === N >> 1 ? 1 : 0.55) * (1 - k0);
      for (let l = -L * 0.8; l < L * (2 * g - 1); l += 1) { const m = 1 - Math.abs(l) / L, W = w * Math.sqrt(Math.max(0, m)); if (W < 0.3 || k0 > 0.25 && hash2(Math.floor(l / 6), i, e.sd || 1) < k0 * 1.1) continue; const sh = l * (1 + 0.35 * k0), X = e.x + c * sh - s * o, Y = e.y + s * sh + c * o; for (let j = -W; j <= W; j += 1) { q.fillStyle = Math.abs(j) > W - 1 ? (j < 0 ? '#ffffff' : N4.oil(i + l / 16 + dt * 10)) : '#08080e'; q.fillRect(Math.round(X - s * j), Math.round(Y + c * j), 1, 1); } } }
  },
});
Object.assign(SOUNDS, {
  n4Leave(S, t) { S.tone(t, 0.7, { type: 'triangle', f0: 620, f1: 930, gain: 0.05, attack: 0.02 }); S.swish(t, { dur: 0.4, f0: 600, fp: 2600, f1: 1100, q: 1.4, gain: 0.14, peak: 0.4, pan: 0.2 }); },
  n4Back(S, t) { S.swish(t, { dur: 0.5, f0: 900, fp: 2200, f1: 700, q: 1.2, gain: 0.1, peak: 0.6, pan: 0.2 }); S.tone(t + 0.4, 0.8, { type: 'sine', f0: 880, f1: 876, gain: 0.035, attack: 0.004 }); },
  n4Slice(S, t) { S.burst(t, { dur: 0.04, f: 5600, f1: 2600, q: 1.1, gain: 0.36 }); S.swish(t, { dur: 0.18, f0: 4200, fp: 2200, f1: 500, q: 0.9, gain: 0.3, peak: 0.1 }); S.thump(t, { f0: 180, f1: 46, dur: 0.22, gain: 0.5 }); S.tone(t, 0.6, { type: 'sine', f0: 1320, f1: 1312, gain: 0.035, attack: 0.001 }); },
  n4Break(S, t) { S.thump(t, { f0: 96, f1: 24, dur: 1.0, gain: 0.8 }); S.burst(t, { dur: 0.7, f: 520, f1: 70, type: 'lowpass', gain: 0.5 }); for (let i = 0; i < 9; i++) S.burst(t + 0.05 + i * 0.06, { dur: 0.06, f: 500 + 220 * ((i * 5) % 4), q: 1.4, gain: 0.16 * (1 - i / 12) }); },
});
