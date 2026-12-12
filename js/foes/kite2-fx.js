'use strict';
// THE STORM KITE: THE GLIDE LINE, how it looks (plan 30; the rule is js/foes/kite2-moves.js). Loaded after js/foes/kite.js.
//  - as its turn ends it flicks a spark from its body down to the floor, and from there a line of static creeps out
//    across the floor along the path it will take: faint, broken, crackling, with a spark now and then running along
//    it. It stays until the Kite's next turn, then brightens as it goes, and is gone once the Kite has passed.
//  - one swapped in steps in beside it: OFF THE LINE.

const KG_TONES = ['#f2f8ff', '#a8d4ff', '#5a92d8', '#26406e'];

Object.assign(FX_KINDS, {
  // The line: from (x0, y0) to (x1, y1) on the floor, drawn out from the end nearest the Kite over half a second
  kgLine(q, e, u, dt) {
    const K = e.u, F = View.F, L = e.L, T = e.t0 + dt;
    const A = F && F.act && F.act.actor === K ? F.act : null, past = A && (A.blows.length ? T > A.blows[A.blows.length - 1].L + 0.12 : T > A.t0 + (A.move.kgPass || 1));
    if (!F || K.down || K.mem.kg !== L || past) {
      // gone: when the Kite has gone through it, it fades out quickly
      if (e.goneT == null) e.goneT = T;
      if (T - e.goneT > 0.25) { e.life = 0; return; }
    }
    const fade = e.goneT != null ? 1 - (T - e.goneT) / 0.25 : 1;
    const a = F && F.act && F.act.actor === K ? F.act : null;
    // it brightens as the Kite's move comes
    const hot = a ? clamp((T - a.t0) / 0.5, 0, 1) : 0;
    const near = Math.hypot(L.x0 - K.x, L.y0 - K.y) <= Math.hypot(L.x1 - K.x, L.y1 - K.y);
    const sx = near ? L.x0 : L.x1, sy = near ? L.y0 : L.y1, ex = near ? L.x1 : L.x0, ey = near ? L.y1 : L.y0;
    const len = Math.hypot(ex - sx, ey - sy), ux = (ex - sx) / len, uy = (ey - sy) / len, grow = easeOut(clamp(dt / 0.5, 0, 1)) * len;
    const tick = Math.floor(T * 15), n = Math.floor(grow);
    for (let i = 0; i < n; i++) {
      // dashes of 5 with gaps of 3, the gaps shifting slowly along it (the static crawls)
      const ph = (i + Math.floor(T * 8)) % 8;
      if (ph >= 5 && hot < 0.6) continue;
      const j = hash2(i, tick, 41), x = Math.round(sx + ux * i + -uy * (j - 0.5) * 1.6), y = Math.round(sy + uy * i + ux * (j - 0.5) * 1.6);
      // faint: most pixels drop out until its turn; the head of the drawing is bright
      const head = n - i < 6 && dt < 0.6;
      if (!head && hash2(i, tick >> 1, 43) > (0.6 + 0.4 * hot) * fade) continue;
      fxPx(q, x, y, head || j < 0.08 + 0.2 * hot ? KG_TONES[0] : j < 0.5 ? KG_TONES[1] : KG_TONES[2]);
      if (hot > 0.3 && j > 0.8) fxPx(q, x, y + 1, KG_TONES[3]);
    }
    // a spark running along it now and then, and little forks off it
    if (dt > 0.5 && fade > 0.5) {
      const r = (T * (0.9 + hot * 1.5)) % 1.6;
      if (r < 1) {
        const k = r * len, x = sx + ux * k, y = sy + uy * k;
        fxPx(q, Math.round(x), Math.round(y) - 1, KG_TONES[0]); fxPx(q, Math.round(x - ux), Math.round(y - uy) - 1, KG_TONES[1]);
        if (hash2(tick, 3, 47) < 0.5) { fxPx(q, Math.round(x + 1), Math.round(y) - 2, KG_TONES[1]); fxPx(q, Math.round(x + 2), Math.round(y) - 3, KG_TONES[2]); }
      }
      for (let f = 0; f < 2; f++) {
        if (hash2(tick, f, 49) > 0.35 + hot * 0.4) continue;
        const k = hash2(tick, f, 51) * len, x = sx + ux * k, y = sy + uy * k, s = hash2(tick, f, 53) < 0.5 ? -1 : 1;
        for (let m = 1; m < 4; m++) fxPx(q, Math.round(x + m * 0.6 * s), Math.round(y - m), m === 1 ? KG_TONES[1] : KG_TONES[2]);
      }
    }
  },
});

Object.assign(SOUNDS, {
  // the line drawn: a dry crackle running away across the floor
  kgDraw(S, t) {
    S.noise(t, 0.5, { filter: 'bandpass', f0: 3000, f1: 1600, q: 3, gain: 0.04, attack: 0.02 });
    for (let i = 0; i < 5; i++) S.burst(t + i * 0.09 + (i % 2) * 0.02, { dur: 0.012, f: 3600 - i * 300, q: 2, gain: 0.05 - i * 0.006 });
  },
});

{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'kgLine') {
      const K = e.unit, kv = this.of(K), L = e.line, T = e.t + 0.15;
      if (kv) {
        const near = Math.hypot(L.x0 - K.x, L.y0 - K.y) <= Math.hypot(L.x1 - K.x, L.y1 - K.y), fx = near ? L.x0 : L.x1, fy = near ? L.y0 : L.y1;
        const hov = (kv.p && kv.p.hov != null ? kv.p.hov : 30) * (typeof KT_S !== 'undefined' ? KT_S : 1);
        Fx.kind('ktBolt', { x0: kv.x, y0: kv.y - hov, x1: fx, y1: fy, t0: e.t, life: 0.24, k: 0.35, seed: 400 + (L.n || 0) });
        this.lights.push({ x: fx, y: fy, r: 26, col: [120, 180, 255], a: 0.22, t0: e.t + 0.1, life: 0.3 });
      }
      Sfx.play('kgDraw', T - e.t);
    }
    if (e.type === 'kgAside') this.num(e.unit, null, 0, 'OFF THE LINE', 'haste', e.t + 0.6);
    return r;
  };
}
// the line itself is kept by the Kite as it stands by (so one drawn as the fight is made is there from the start)
{
  const ifx0 = ART.kite.idleFx;
  ART.kite.idleFx = function (v, t) {
    if (ifx0) ifx0.call(this, v, t);
    const L = v.u.mem && v.u.mem.kg;
    if (L && v.kgL !== L) { v.kgL = L; Fx.kind('kgLine', { u: v.u, L, t0: Math.max(0, t), life: 600, floor: true }); }
  };
}

// ---------------------------------------------------------------- (v0.89.1, plan 43) THE STORM KITE'S RENEWAL
// Its signature: wind drawn as strands that curl over at their heads, and static that snaps off it in forks.
if (A1FX.on) {
  const WIND = ['#e6f2fb', '#aecae2', '#7596bd', '#3d5a7c'], EL = KT_FX.bolt, DUST = ['#bcc4d2', '#8d97ac', '#646d86', '#434b63', '#1e2438'];
  const blast = o => Fx.kind('a2Blast', Object.assign({ floor: true, life: 0.75, seed: 1, T: DUST, hot: 0 }, o));
  // one strand of wind along P (its head first): full in the middle, drawn out thin at both ends, shaded underneath;
  // gone 0..1: it draws out thinner and shorter from its tail until nothing is left
  const strand = (q, P, w, gone = 0) => {
    const n = Math.max(3, Math.ceil(P.length * (1 - gone * 0.6))); if (P.length < 3 || gone >= 1) return; const A = P.slice(0, n), N = [];
    for (let i = 0; i < A.length; i++) { const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; N.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l, w * (1 - gone * 0.75) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + i / (A.length - 1) * 0.94)), 0.8) / 2 + 0.3]); }
    const lay = (f, dy, c) => A1FX.poly(q, A.map((p, i) => [p[0] + N[i][0] * N[i][2] * f, p[1] + N[i][1] * N[i][2] * f + dy]).concat(A.map((p, i) => [p[0] - N[i][0] * N[i][2] * f, p[1] - N[i][1] * N[i][2] * f + dy]).reverse()), c);
    lay(1.25, 0.8, WIND[3]); lay(1, 0.2, WIND[2]); lay(0.8, -0.3, WIND[1]); lay(0.42, -0.6, WIND[0]);
  };
  // It banks in the air where it hangs. The view also turned the whole picture by the same angle about the floor
  // under it, which swung it sideways off its place (and off its own bolt): now the bank is only its own.
  const rig0 = ktRig;
  ktRig = function (p, mem) { return rig0(p.bank != null ? Object.assign({}, p, { roll: p.bank }) : p, mem); };
  ART.kite.state = (v, p) => { p.bank = p.roll || 0; p.roll = 0; };
  // what a part of it leaves in the air as it passes: e.pick, the part; only while e.t0 to e.t1, gone 0.14 s after
  FX_KINDS.ktRibbon = (q, e, u, dt) => {
    const T = e.t0 + dt, end = Math.min(T, e.t1), R = [], P = [], win = e.win || 0.14, lag = Math.max(0, T - e.t1), max = e.max || 30; if (win <= lag) return;
    for (let i = 0; i <= 12; i++) { const tt = end - (win - lag) * i / 12; if (tt < e.t0) break; R.push(ktPointAt(View, e.a, tt, e.pick)); }
    // (a curl of air off the tip, never a long bar: only the last e.max px of where it has been)
    for (let i = 0, far = 0; i + 1 < R.length && far < max; i++) { const a = R[i], b = R[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(l / 3)); for (let j = 0; j < n && far < max; j++) { const g = far / max; P.push([lerp(a.x, b.x, j / n), lerp(a.y, b.y, j / n) + Math.sin(g * 5 - T * 18 + e.seed) * 6 * g]); far += l / n; } }
    strand(q, curve(P, 24), e.w || 4, clamp(lag / 0.14, 0, 1) * 0.8);
  };
  // wind cuts: long blades of air thrown through them, one after another, all the way it was going
  FX_KINDS.ktCuts = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) {
      const s = dt - i * 0.035, z = j => hash2(i, j, e.seed); if (s < 0 || s > 0.26) continue;
      const k = easeOut(clamp(s / 0.11, 0, 1)), old = clamp((s - 0.1) / 0.16, 0, 1), L = (34 + 20 * z(1)) * (e.s || 1), y = e.y + (i / (e.n - 1 || 1) - 0.5) * 30 * (e.s || 1), x = e.x + e.dir * (-L * 0.55 + L * 0.25 * old) + e.dir * (z(2) - 0.5) * 12, P = [], bow = (i % 2 ? 1 : -1) * (5 + 5 * z(3));
      for (let j = 0; j <= 10; j++) { const f = k * (1 - j / 10) + old * 0 ; P.push([x + e.dir * L * f, y + Math.sin(f * Math.PI) * bow - f * 4]); }
      strand(q, P, 4, old);
    }
  };
  FX_FLOOR.add('ktCuts');          // (they pass behind the one they cut, so nobody is lost in white)
  // air wound up round them after: two turns of it, opening out along the floor
  FX_KINDS.ktWhorl = (q, e, u) => { const back = e.half === 'b'; for (let i = 0; i < 3; i++) { const R = (e.r || 15) * (0.6 + 0.8 * easeOut(u) + i * 0.2), a0 = u * 420 + i * 130; for (let z = 0; z < 2; z++) { const b = (a0 + z * 180) % 360, mid = (b + 55) % 360; if ((mid < 180) === back) continue; A1FX.band(q, e.x, e.y - 2 - i * 9 * (1 - u * 0.4), R, 4 * (1 - u * 0.6), b, b + 110, 0.32, 1, WIND, clamp((u - 0.35) / 0.65, 0, 1), i + 2); } } };
  // a snap of static: forks jumping out from a point, each drawn twice, white on blue, and gone
  FX_KINDS.ktSnapFx = (q, e, u, dt) => {
    const fr = Math.floor(dt / 0.045), s = e.s || 1; if (u > 0.75 && fr & 1) return;
    for (const pass of [0, 1]) for (let i = 0; i < e.n; i++) {
      let an = i / e.n * TAU + (hash2(i, fr, e.seed) - 0.5) * 0.7, x = e.x, y = e.y; const m = 3 + Math.round(hash2(i, fr, e.seed + 1) * 2); if (hash2(i, fr, e.seed + 4) < u * 0.8) continue;
      for (let j = 0; j < m; j++) { const a = an + (j % 2 ? 0.75 : -0.75) * (0.5 + hash2(i * 9 + j, fr, e.seed + 2)), l = (5 + 5 * hash2(i * 7 + j, fr, e.seed + 3)) * s * (1 - u * 0.3), nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; A1FX.ln(q, x, y, nx, ny, pass ? (j < 2 ? EL[4] : EL[3]) : EL[1], 1, pass ? (j ? 1 : 1.6) : 3.4 - j * 0.5); if (j === 1 && i % 2) A1FX.ln(q, nx, ny, nx + Math.cos(an + 1.1) * 6 * s, ny + Math.sin(an + 1.1) * 6 * s, pass ? EL[3] : EL[1], 1, pass ? 1 : 2.4); x = nx; y = ny; }
    }
    if (dt < 0.06) { A1FX.ln(q, e.x - 5 * s, e.y, e.x + 5 * s, e.y, '#ffffff', 1, 2.6); A1FX.ln(q, e.x, e.y - 5 * s, e.x, e.y + 5 * s, '#ffffff', 1, 2.6); }
  };
  // a smooth curve through points [x, y, x2, y2...], the ones that repeat left out
  const curve = (P, n) => {
    const Q = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.8); if (Q.length < 3) return Q; const O = [];
    for (let i = 0; i <= n; i++) { const s = i / n * (Q.length - 1), j = Math.min(Q.length - 2, Math.floor(s)), f = s - j, a = Q[Math.max(0, j - 1)], b = Q[j], c = Q[j + 1], d = Q[Math.min(Q.length - 1, j + 2)]; O.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * f + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * f * f + (3 * v - a[k] - 3 * c[k] + d[k]) * f * f * f))); }
    return O;
  };
  // Tail Lash: the whole end of the tail cuts a crescent
  FX_KINDS.ktLashArc = (q, e, u, dt) => {
    const T = e.t0 + dt, end = Math.min(T, e.t1), lag = clamp((T - e.t1) / 0.12, 0, 1), S = []; if (lag >= 1) return;
    for (let i = 0; i <= 10; i++) { const tt = end - 0.13 * i / 10; if (tt < e.t0) break; let r; ktPointAt(View, e.a, tt, R => { r = R; return R.tail[8]; }); const p = ktPoseAt(View, e.a, tt), at = ktPlace(View, e.a, p), A = ktStage(at.x, at.y, r.tail[12], p.yaw || 0), C = ktStage(at.x, at.y, r.tail[7], p.yaw || 0); S.push([A.x, A.y, C.x, C.y]); }
    const O = curve(S, 40); let pr = null; if (O.length < 4) return;
    O.forEach((o, i) => {
      if (pr) { const st = Math.max(1, Math.ceil(Math.hypot(o[0] - pr[0], o[1] - pr[1]) * 1.2)); for (let z = 0; z < st; z++) { const f = z / st, kk = (i - 1 + f) / 40, g = pr.map((v, k) => lerp(v, o[k], f)), L = Math.hypot(g[0] - g[2], g[1] - g[3]) || 1; for (let r = L * lerp(0.4, 0.99, Math.pow(kk, 0.6)); r <= L; r++) { const w = r / L; if (A2FX.vn(kk * 12, w * 4, e.seed) < kk * 0.5 + lag * 0.9 - 0.15) continue; q.fillStyle = w > 0.92 ? WIND[0] : w > 0.78 ? WIND[1] : w > 0.6 ? WIND[2] : WIND[3]; q.fillRect(Math.round(lerp(g[2], g[0], w)), Math.round(lerp(g[3], g[1], w)), 1, 1); } } }
      pr = o;
    });
  };
  // Lightning Drop, filling: wind winds up off the floor under it into a funnel, and static jumps between its fins
  FX_KINDS.ktFunnel = (q, e, u, dt) => {
    const v = e.v, hov = (v.p && v.p.hov || 50) * KT_S, on = Math.min(1, dt / 0.3) * clamp((1 - u) / 0.12, 0, 1), H = hov - 8; if (on <= 0) return;
    for (let i = 0; i < 9; i++) { const f = ((i / 9 + dt * 0.75) % 1), y = v.y - 1 - f * H, R = (7 + 15 * Math.abs(f - 0.35) * 2) * (0.6 + 0.4 * u), a0 = (dt * 640 + i * 97) % 360; A1FX.band(q, v.x + Math.sin(dt * 5 + f * 5) * 4, y, R, 3 * on * (1 - f * 0.4), a0, a0 + 150, 0.28, 1, WIND, f < 0.15 || f > 0.82 ? 0.45 : 0.12, i + 1); }
  };
  FX_KINDS.ktFinArcs = (q, e, u, dt) => {
    const T = e.t0 + dt, fr = Math.floor(dt / 0.07), n = 1 + Math.floor(u * 3.5);
    for (let i = 0; i < n; i++) {
      if (hash2(i, fr, 5) < 0.35) continue; const a = ktPointAt(View, e.a, T, R => R.surf(i % 2 ? -1 : 1, 0.95, 0.2 + 0.6 * hash2(i, fr, 6))), b = ktPointAt(View, e.a, T, R => i % 3 === 2 ? R.surf(i % 2 ? 1 : -1, 0.9, 0.5) : R.B(2 - 8 * hash2(i, fr, 7), 0, -3)), m = 5; let x = a.x, y = a.y;
      for (let j = 1; j <= m; j++) { const nx = lerp(a.x, b.x, j / m) + (j < m ? (hash2(j, fr, i + 8) - 0.5) * 11 : 0), ny = lerp(a.y, b.y, j / m) + (j < m ? (hash2(j, fr, i + 9) - 0.5) * 11 : 0); A1FX.ln(q, x, y, nx, ny, EL[1], 0.9, 2.6); A1FX.ln(q, x, y, nx, ny, EL[4], 1, 1); x = nx; y = ny; }
    }
  };
  // Gale, drawn again: strands of wind abreast, each curling over at its head, rolling low dust before them
  FX_KINDS.ktGust = (q, e, u, dt) => {
    const k = clamp(dt / e.fly, 0, 1), over = clamp((dt - e.fly) / (e.life - e.fly), 0, 1), d = Math.sign(e.x1 - e.x0) || -1, b = e.big ? 1.3 : 1, hx = lerp(e.x0, e.x1, k) + (e.x1 - e.x0) * 0.35 * easeOut(over), hy = lerp(e.y0, e.y1, k), H = (30 + 24 * k) * b, run = Math.min(84, 14 + 110 * k) * b;
    for (let i = 0; i < 5; i++) {
      const z = j => hash2(i, j, e.seed), v = (i + 0.5) / 5 - 0.5, lead = (1 - 4 * v * v) * 14 + (z(1) - 0.5) * 30, x = hx + d * lead, y = hy + v * H, P = [], cu = i % 2 ? 1 : -1, rc = (6 + 4 * z(2)) * b, turn = 5 * Math.min(1, 0.35 + k * 0.8);
      for (let j = 12; j >= 1; j--) { const a = j / 12 * turn, r = rc * (1 - j / 12 * 0.62); P.push([x + d * Math.sin(a) * r, y + cu * (rc - Math.cos(a) * r) ]); }
      const L = run * (0.7 + 0.5 * z(3)) * (1 - over * 0.4); for (let j = 0; j <= 14; j++) { const f = j / 14; P.push([x - d * L * f, y + Math.sin(f * 5.5 + i * 2 + dt * 14) * 6 * f - v * f * H * 0.35]); }
      strand(q, P, (4.5 + 3 * z(4)) * b, over);
    }
    for (let i = 0; i < 12; i++) { const z = j => hash2(i, j, e.seed + 5), x = hx - d * z(1) * run, y = hy + (z(2) - 0.5) * H + Math.sin(dt * 18 + i) * 2; if (z(3) < over) continue; q.fillStyle = i % 3 ? '#5e5854' : '#b8b0a4'; q.fillRect(Math.round(x), Math.round(y), 2 + (i & 1), 1); }
  };

  // ---- its body: it hung still at the top of Lightning Drop for a second and a quarter. It sinks, rolls the other
  // way, and is heaved up as the charge fills; the drop throws it down further, and it bounces back.
  const PZ = { bSpread: { hov: 45, lean: 9, roll: -16, fin: -0.5, flap: 0.9, tailA: -0.5, yaw: 14 }, bArch: { hov: 56, lean: -14, roll: 22, fin: 0.7, flap: 0.6 }, bCup: { hov: 63, lean: -27, roll: 33, cup: 1.3, tailA: 1.1 }, bSnap: { hov: 64, lean: -8 }, bDrop: { hov: 50, lean: 17, fin: -1.2, tailA: -0.7 }, bDropF: { hov: 57, lean: 0, roll: 2, flap: 0.9, fin: -0.1 }, bArch2: { hov: 53, roll: 26, fin: 0.7 }, bDrop2: { hov: 50, lean: 14, fin: -1.1 }, bDrop2F: { hov: 55, flap: 0.9 } };
  for (const k in PZ) Object.assign(KT_POSES[k], PZ[k]);

  const ax43 = ART.kite.actFx;
  ART.kite.actFx = function (V, a, t, due, dir) {
    ax43.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), T0 = a.t0, U = a.actor; if (!av) return;
    const wings = (t0, t1, n) => { if (due('43w' + n, t0)) for (const s of [1, -1]) Fx.kind('ktRibbon', { a, pick: R => R.surf(s, 1, 0.55), t0, t1, w: 3.2, win: 0.12, life: t1 - t0 + 0.2, seed: 3 + s }); };
    if (a.id === 'kgGlideEmpty') wings(T0 + a.move.kgPass - 0.3, T0 + a.move.kgPass + 0.06, 'e');
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return; const d = b.def, L = b.L, c = A1FX.hit(V, a, b, dir, 22, 0); if (!c) return;
      if (d.glide) {
        if (due('43gs', L - 0.4)) Fx.kind('a2Bank', { x: av.x, y: U.y, w: 24, r: 6, T: DUST, t0: L - 0.4, life: 0.8, seed: 2, dir: -dir });
        wings(L - 0.22, L + 0.13, 'g');
        if (due('43gh', L)) { Fx.kind('ktCuts', { x: c.x, y: c.y - 2, n: 5, dir, s: 1.25, t0: L - 0.02, life: 0.45, seed: 4 }); for (const half of ['b', 'f']) Fx.kind('ktWhorl', { x: c.fx, y: c.fy, half, floor: half === 'b', r: 17, t0: L + 0.06, life: 0.6 }); Fx.kind('ktSnapFx', { x: c.x, y: c.y, n: 5, s: 0.9, t0: L, life: 0.2, seed: 8 }); blast({ x: c.fx, y: c.fy, R: 30, sq: 0.5, n: 11, t0: L + 0.02, seed: 2, life: 0.8 }); }
        if (due('43ga', L + 0.4)) Fx.kind('a2Bank', { x: c.fx + dir * 8, y: c.fy + 1, w: 30, r: 5, T: DUST, t0: L + 0.4, life: 1.1, seed: 3, dir });
      }
      if (d.lash) {
        if (due('43la' + i, L - 0.12)) Fx.kind('ktLashArc', { a, t0: L - 0.12, t1: L + 0.05, life: 0.3, seed: 4 + i });
        if (due('43lh' + i, L)) { const p = ktPointAt(V, a, L, R => R.tail[8]), big = d.lash === 3, x = lerp(p.x, c.x, 0.6), y = lerp(p.y, c.y, 0.6); Fx.kind('ktSnapFx', { x, y, n: big ? 8 : 5, s: big ? 1.5 : 0.95, t0: L, life: big ? 0.3 : 0.2, seed: 20 + i }); if (big) { Fx.kind('ktCuts', { x, y, n: 4, dir, s: 1.1, t0: L, life: 0.4, seed: 9 }); blast({ x: c.fx, y: c.fy, R: 25, sq: 0.6, t0: L + 0.02, seed: 3 }); Fx.kind('ktScorch', { x: c.fx, y: c.fy + 1, n: 5, k: 0.7, t0: L, life: 1.1, seed: 31, floor: true }); } }
        if (d.lash === 3 && due('43lc', L - 0.42)) Fx.kind('ktTailStatic', { a, t0: L - 0.42, life: 0.38 });
      }
      if (d.bolt) {
        const big = d.bolt === 1;
        if (due('43bf' + i, L + d.wind)) { Fx.kind('ktFunnel', { v: av, t0: L + d.wind, life: -d.wind }); Fx.kind('ktFinArcs', { a, t0: L + d.wind * 0.75, life: -d.wind * 0.75 }); }
        if (due('43bh' + i, L)) { blast({ x: c.fx, y: c.fy, R: big ? 42 : 30, n: 13, t0: L, seed: big ? 2 : 1, life: 0.95 }); Fx.kind('ktSnapFx', { x: c.fx, y: c.fy - 4, n: big ? 9 : 6, s: big ? 1.7 : 1.1, t0: L, life: big ? 0.34 : 0.22, seed: 40 + i }); Fx.kind('ktCrackl', { x: c.fx, y: c.fy, n: big ? 5 : 3, t0: L + 0.3, life: big ? 1 : 0.6, seed: 44 + i }); }
      }
      if (d.gust) {
        const T = L - (d.gust === 3 ? 0.26 : 0.22);
        wings(T - 0.1, T + 0.1, 'b' + i);
        if (due('43gr' + i, T)) { Fx.kind('a2Bank', { x: av.x + dir * 14, y: U.y, w: 28, r: 6, T: DUST, t0: T, life: 0.8, seed: 2 + i, dir }); }
        if (due('43gx' + i, L)) { Fx.kind('ktCuts', { x: c.x, y: c.y, n: 4 + (d.gust === 3 ? 2 : 0), dir, s: d.gust === 3 ? 1.2 : 1, t0: L, life: 0.45, seed: 60 + i }); blast({ x: c.fx, y: c.fy, R: 22 + d.gust * 3, sq: 0.55, a0: dir < 0 ? -178 : -110, a1: dir < 0 ? -70 : -2, n: 8, t0: L, seed: 1 + i % 3 }); }
      }
    });
  };
  // the last of the charge running about the floor in short jumps
  FX_KINDS.ktCrackl = (q, e, u, dt) => { const fr = Math.floor(dt / 0.08); for (let i = 0; i < e.n; i++) { if (hash2(i, fr, e.seed) < 0.3 + u * 0.6) continue; let an = hash2(i, fr >> 1, e.seed + 1) * TAU, r = 6 + 20 * hash2(i, fr >> 1, e.seed + 2), x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.32; for (let j = 0; j < 3; j++) { const nx = x + Math.cos(an) * 4, ny = y + Math.sin(an) * 1.4 + (j % 2 ? 2 : -3); A1FX.ln(q, x, y, nx, ny, EL[1], 1, 2.2); A1FX.ln(q, x, y, nx, ny, EL[3], 1, 1); x = nx; y = ny; } } };
  // the coiled tail filling before the last crack: static climbing it link by link
  FX_KINDS.ktTailStatic = (q, e, u, dt) => { const T = e.t0 + dt, top = 4 + u * 8, fr = Math.floor(dt / 0.05); for (let i = Math.max(1, Math.floor(top) - 4); i < top; i++) { const a = ktPointAt(View, e.a, T, R => R.tail[i]), b = ktPointAt(View, e.a, T, R => R.tail[Math.min(12, i + 1)]), o = (hash2(i, fr, 3) - 0.5) * 7; A1FX.ln(q, a.x, a.y, (a.x + b.x) / 2 + o, (a.y + b.y) / 2 - o, EL[2], 1, 2.2); A1FX.ln(q, (a.x + b.x) / 2 + o, (a.y + b.y) / 2 - o, b.x, b.y, EL[4], 1, 1); } };
}
