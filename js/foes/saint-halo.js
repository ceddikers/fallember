'use strict';
// THE SAINT'S HALO (its rules: saint-moves.js): how she lends it, how it looks behind a fighter's head, and Give It Back.
//
// It is the light off her own blade: while it is out, the blade is a dark thing with a thin edge (saiDark). Behind a head it is a moon in its
// phases, new, thin, half, nearly full, full; a full one has rays. Drawn behind whoever wears it, so it never covers them (drawBack).

// ---------------------------------------------------------------- her poses
Object.assign(SAI_POSES, (() => {
  const A = (...o) => Object.assign({}, SAI_BASE, ...o), P = {};
  // a hand back to the top of the rim; down the edge with one finger; then the other hand up with what came off it, and gone
  P.haT = A({ rHx: -23, rHy: -74, ra: -120, rf: 0.5, tip: -6, lean: -3, cl: 1, gl: 0.02 }); P.haP = A({ rHx: -29, rHy: -44, ra: 160, rf: 0.5, tip: 8, lean: -4, drop: 2, cl: 2 });
  P.haH = A({ lHx: 17, lHy: -58, la: -70, lf: 0, rHx: -16, rHy: -40, ra: 120, tip: 10, lean: -1, drop: 1, cl: 1 }); P.haG = A({ lHx: 25, lHy: -63, la: -18, lf: 0, ls: -1, rHx: -14, rHy: -40, ra: 130, tip: -4, lean: 3, cl: -3, ff: 10 });
  // a hand held out, palm up, as you would to a child. It starts to close. It is shut; and the whole arm brings it home
  P.gvO = A({ lHx: 25, lHy: -54, la: -8, lf: 0, tip: 12, lean: 2, ff: 12, fb: -6, cl: 1 }); P.gvW = A({ lHx: 26, lHy: -60, la: -20, lf: 0.45, tip: -8, lean: 5, ff: 15, fb: -9, drop: 2, cl: -4 });
  P.gvS = A({ lHx: 24, lHy: -62, la: -30, lf: 1, tip: -14, lean: 2, ff: 15, fb: -9, drop: 3, cl: 3 }); P.gvP = A({ lHx: -2, lHy: -72, la: -110, lf: 1, rHx: -18, rHy: -44, ra: 140, tip: -12, lean: -8, ff: 17, fb: -10, drop: 5, cl: 11 });
  P.gvR = A({ lHx: 10, lHy: -62, la: -60, lf: 0.3, tip: 8, lean: -1, cl: 2, gl: 0.5 }); return P;
})());

// ---------------------------------------------------------------- where a fighter's head is, in the pose they are drawn in
let SAI_HD = null;
{
  const p0 = prArtRot; prArtRot = function (rows, pal, x, y, ang, px, py) { if (px === x + 8 && py === y + 16) { const a = (ang || 0) * D2R; SAI_HD = { x: px + 7 * Math.sin(a), y: py - 7 * Math.cos(a) }; } return p0.apply(this, arguments); };
}
function saiHeadOf(v) {
  const s = v.flip ? -1 : 1, f = v.art.face || { x: 0, y: -31 }, J = v.gc && v.gc.out && v.gc.out.J && v.gc.out.J.head, h = v.st && v.st.saiHd; let x = f.x, y = f.y;
  if (J) { x = clamp(J.x * GC.ART_S - v.x, -26, 26) * 1; if (saiHeadOf.u0 == null) saiHeadOf.u0 = gcSolve(GCH.poses.idle).head.u; y = clamp(f.y - (J.u - saiHeadOf.u0) * GC.ART_S * 0.8, -54, -8); return { x: v.x + x + s * 2, y: v.y + (v.lift || 0) + y + 5 }; }
  if (h) { x = h.x; y = h.y; } return { x: v.x + s * x, y: v.y + (v.lift || 0) + y };
}

// ---------------------------------------------------------------- a moon: lit from the left as it fills. k 0 (only its ring) .. 1; sx how far it is turned away
function saiMoonDisc(q, x, y, r, k, o = {}) {
  x = Math.round(x); y = Math.round(y); const sx = Math.max(0.03, o.sx == null ? 1 : o.sx), al = o.al == null ? 1 : o.al; if (al <= 0 || r < 2) return; q.globalAlpha = al;
  const big = r > 30, N = Math.ceil(r); for (let j = -N; j <= N; j++) {
    const w = Math.sqrt(Math.max(0, r * r - j * j)), W = w * sx; if (w <= 0.5) continue; const t = w * (2 * k - 1) * sx, xa = -W, xb = t;          // (lit from its left edge to the line between day and night)
    if (k > 0.01) {
      let run = Math.round(xa), c0 = null; for (let i = Math.round(xa); i <= Math.round(xb); i++) {
        let c = null; if (i < Math.round(xb)) { const nx = i / Math.max(1, r * sx), ny = j / r, e = 1 - Math.hypot(nx, ny), dth = (i + j) & 1; let z = e < 0.1 ? 0.6 : e < 0.3 ? 1.5 : 2.1; z += (nx + ny) * 0.35; if (big) { const m = Math.sin(nx * 5 + 1.3) * Math.cos(ny * 4.2 - 0.5) + 0.6 * Math.sin(nx * 9 - ny * 7); if (m > 0.55) z += 0.9; } c = SAI_MP[clamp(Math.floor(z + (dth ? 0.5 : 0)), 0, 4)]; }
        if (c !== c0) { if (c0) { q.fillStyle = c0; q.fillRect(x + run, y + j, i - run, 1); } run = i; c0 = c; }
      }
    }
  }
  const n = Math.ceil(r * 6.3), w = o.w || 1; for (let i = 0; i < n; i++) { const a = i / n * TAU, lit = k > 0.02 && Math.cos(a) < 2 * k - 1 + 1e-6; if (o.broken && hash2(i, 3, 5) < o.broken) continue; saiPx(q, x + Math.cos(a) * r * sx, y + Math.sin(a) * r, lit || k > 0.97 ? SAX[0] : SAX[o.dim || 2], w, w); } q.globalAlpha = 1;
}
const SAI_MP = ['#e4ccb4', '#c4a692', '#a48678', '#866a66', '#6a5058'];          // (deeper than her other light: a surface this big glows by itself)
const saiHaloR = n => 13 + 0.9 * n;
// round a full one: rays, long and short by turns, going slowly round
function saiRays(q, x, y, r, t, k) { if (k <= 0) return; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 0.22, l = (i % 2 ? 3 : 6) * k * (0.85 + 0.15 * Math.sin(t * 5 + i * 2)), g = r + 2.5; for (let j = 0; j < l; j++) saiPx(q, x + Math.cos(a) * (g + j), y + Math.sin(a) * (g + j), saiHex(0.6 + 3 * j / l)); } }

// ---------------------------------------------------------------- who has it on the screen: V.saiH = { v, n, t (last change), how, from, path }
const saiDark = () => { const V = View, F = V.F, a = F && F.act; if (!F) return false; if (a && saiIs(a.actor)) { const T = V.dispTime(a, F.t); if (a.id === 'saiLend') return T > a.t0 + 0.96; if (a.id === 'saiGive' && a.blows[0]) return !a.saiEnd && T < a.blows[0].L + SAG_HOME; } return !!F.saiHalo; };
const SAG_HOME = 0.42, SAI_LENDS = { off: 0.5, ring: 1, go: 1.8, on: 2.62 };          // (she peels it; it is a ring over her palm; she lets it go; it is behind their head)
const saiArc = (A, B, k, h) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) - h * 4 * k * (1 - k) });
// from one to another, over everything: e.A(T) e.B(T) ends, e.n how full
// (for the first and last part of it, behind the two of them: saiWorn draws it then)
FX_KINDS.saiPassing = (q, e, u, dt) => { const k = smooth(clamp(dt / e.dur, 0, 1)); if (k >= 1 || (e.v0 && k < 0.3) || (e.v1 && k > 0.62)) return; saiPassDraw(q, e, k); };
const saiPassDraw = (q, e, k) => { const at = z => saiArc(e.A(), e.B(), clamp(z, 0, 1), e.h || 26), p = at(k), r = saiHaloR(e.n); for (let i = 6; i >= 1; i--) { const o = at(k - i * 0.035); if (Math.hypot(o.x - p.x, o.y - p.y) > 3 * i) { q.globalAlpha = 0.5 - i * 0.06; saiRimPx(q, { x: o.x, y: o.y, r: r * (1 - i * 0.05), open: 0, mt: 0.02, mq: 0.99, sx: 1, sy: 1 }, saiHex(1.6 + i * 0.6), 0.8); q.globalAlpha = 1; } } saiMoonDisc(q, p.x, p.y, r, e.n / SAI_FULL, { sx: Math.abs(Math.cos(k * Math.PI)) }); };
function saiWorn(q, v, t) {
  const V = View, F = V.F; if (!F || v.alpha < 0.4) return; const G = V.saiP; if (G && G.F === F && t < G.t0 + G.dur) { const k = smooth(clamp((t - G.t0) / G.dur, 0, 1)); if ((v === G.v0 && k < 0.3) || (v === G.v1 && k > 0.62)) saiPassDraw(q, G, k); } const a = F.act, T = a ? V.dispTime(a, t) : t, H = F.saiHalo, S = V.saiH; let n = -1, pop = 1, al = 1, p = saiHeadOf(v);
  if (a && a.id === 'saiLend' && a.target === v.u && saiIs(a.actor) && T > a.t0 + SAI_LENDS.on) { n = 0; pop = saiU(T, a.t0 + SAI_LENDS.on, a.t0 + SAI_LENDS.on + 0.3); }
  else if (a && a.id === 'saiGive' && a.target === v.u && a.blows[0]) { saiTakeBack(q, v, a, T, p); return; }
  else if (H && H.w === v.u) { n = H.n; if (S && S.u === v.u) { if (S.until && t < S.until) return; pop = saiU(t, S.t, S.t + 0.45); if (S.how === 'fill') n = lerp(H.n - 1, H.n, smooth(pop)); } }
  if (n < 0) return; const r = saiHaloR(n) + 4 * Math.sin(Math.PI * pop) * (pop < 1 ? 1 : 0), y = p.y + Math.sin(t * 1.7) * 0.6, f = clamp(n - (SAI_FULL - 1), 0, 1); saiRays(q, p.x, y, r, t, f); saiMoonDisc(q, p.x, y, r, n / SAI_FULL, { al, w: 2 });
}
// GIVE IT BACK, behind them: it comes off their head and grows till it is the only light there is, and they are a dark shape in front of it.
// Her fingers shut: it turns edge on
const saiGT = a => { const L = a.blows[0].L, t0 = a.t0; return { t0, L, up: t0 + 0.5, full: t0 + 1.7, turn: L - 0.32, home: L + SAG_HOME }; };
function saiTakeBack(q, v, a, T, hd) {
  const C = saiGT(a); if (T > C.L + 0.05 || a.saiEnd) return; const k = saiS(T, C.up, C.full), z = saiU(T, C.turn, C.L), x = lerp(hd.x, v.x - 2, k), y = lerp(hd.y, v.y - 30, k), r = lerp(saiHaloR(SAI_FULL), 64, k) * (1 + 0.012 * Math.sin(T * 9)) * (1 - 0.1 * Math.sin(saiU(T, C.full, C.turn) * Math.PI) * 0.4);
  saiRays(q, x, y, r, T, 1 - saiU(T, C.up, C.up + 0.5)); saiMoonDisc(q, x, y, r, 1, { sx: 1 - 0.96 * z * z, w: 2 }); v.lit.shade = Math.max(v.lit.shade || 0, 0.94 * k * (1 - saiU(T, C.L - 0.02, C.L + 0.02)));
  for (const h of View.F.living('hero')) { const o = View.of(h); if (o && o !== v && o.lit && o.y >= v.y && Math.abs(o.x - x) < r) o.lit.shade = Math.max(o.lit.shade || 0, 0.7 * k * (1 - z)); }          // (and so is anyone standing in front of it)
}
// through them and home: a tall thin light, its old shapes behind it
function saiHomeAt(a, T) { const C = saiGT(a), w = a.target, u = a.actor, d = View.dirOf(u), k = saiU(T, C.L - 0.02, C.home), K = k * k * (2 - k); return { x: lerp(w.x - 2, u.x + d * 2, K), y: lerp(w.y - 30, u.y - 45, K), r: lerp(64, SAI_R, smooth(k)), k, open: lerp(saiWA(d, -180), saiWA(d, -24), smooth(k)) }; }
FX_KINDS.saiComing = (q, e, u, dt) => {
  const T = saiDT(e, dt), a = e.a, C = saiGT(a), one = (M, c, al, w) => { q.globalAlpha = al; const sx = 0.06 + 0.22 * M.k, n = Math.ceil(M.r * 4); for (let i = 0; i <= n; i++) { const b = lerp(-1, 1, i / n) * Math.PI / 2, x = M.x + Math.cos(b) * M.r * sx * -e.d, y = M.y + Math.sin(b) * M.r, z = Math.max(1, Math.round(w * Math.cos(b))); saiPx(q, x - z / 2, y, c, z, 2); } q.globalAlpha = 1; };
  if (T < C.home) { for (let i = 9; i >= 1; i--) { const M = saiHomeAt(a, T - i * 0.018); if (T - i * 0.018 > C.L - 0.02) one(M, saiHex(1.2 + i * 0.45), 0.9 - i * 0.08, 5 - i * 0.4); } const M = saiHomeAt(a, T); one(M, SAX[1], 1, 13); one(M, SAX[0], 1, 8); }
  // (the line it tore along the floor)
  const A = { x: a.target.x, y: a.target.y + 1 }, B = { x: a.actor.x, y: a.actor.y + 1 }, n = Math.ceil(Math.abs(B.x - A.x)), h = saiU(T, C.L, C.home); for (let i = 0; i < n * h; i++) { const z = (T - lerp(C.L, C.home, i / n)) / 0.9; if (z > 1 || hash2(i, 4, 9) < z) continue; saiPx(q, lerp(A.x, B.x, i / n), lerp(A.y, B.y, i / n) + 2 * hash2(i >> 2, 6, 9), saiHex(0.4 + z * 4.8), 2, z < 0.3 ? 2 : 1); }
};
// her blade as the light comes home: the whole moon for a moment, then waning to what it always is
FX_KINDS.saiFlare = (q, e, u, dt) => { dt = saiDT(e, dt) - e.L; if (dt < 0) return; const k = clamp(dt / 0.7, 0, 1), r = SAI_R + 9 * (1 - Math.exp(-dt * 9)); if (k < 0.16) saiMoonDisc(q, e.x, e.y, r, 1, { w: 2 }); else saiRimPx(q, { x: e.x, y: e.y, r: r + 10 * k, open: 0, mt: 0.02, mq: 0.99, sx: 1, sy: 1 }, saiHex(0.4 + k * 5), 1 - k); }; FX_FLOOR.add('saiFlare');
// the light coming off the edge of her blade, behind her finger, and drawing itself into a ring over her hand; then off it goes
FX_KINDS.saiPeel = (q, e, u, dt) => {
  const a = e.a, T = saiDT(e, dt), t0 = a.t0, v = View.of(a.actor), w = View.of(a.target); if (!v || !v.p || !w || T > t0 + SAI_LENDS.on) return; const d = View.dirOf(a.actor), M = { x: a.actor.x + d * 2, y: a.actor.y - 45, r: SAI_R, mt: 0.26, mq: 0.96, sx: 1, sy: 1, open: saiWA(d, -24) }, P = { x: a.actor.x + d * 20, y: a.actor.y - 78 };
  const k = saiU(T, t0 + SAI_LENDS.off, t0 + 1.02), z = saiS(T, t0 + SAI_LENDS.ring, t0 + 1.36), g = saiS(T, t0 + SAI_LENDS.go, t0 + SAI_LENDS.on), n = 190, hd = saiHeadOf(w);
  if (g > 0) { const at = s => saiArc(P, hd, s, 34), c = at(g); for (let i = 7; i >= 1; i--) { const o = at(clamp(g - i * 0.03, 0, 1)); if (Math.hypot(o.x - c.x, o.y - c.y) < 2 * i) continue; q.globalAlpha = 0.55 - i * 0.06; saiMoonDisc(q, o.x, o.y, 11, 0, { broken: 0.12 * i }); q.globalAlpha = 1; } saiMoonDisc(q, c.x, c.y, lerp(10, saiHaloR(0), g), 0, { sx: Math.max(0.2, Math.abs(Math.cos(g * Math.PI * 2))), w: 2 }); return; }
  const gp = 74, C0 = { x: lerp(M.x, P.x, z), y: lerp(M.y, P.y, z) - 10 * Math.sin(Math.PI * z), r: lerp(M.r + 1.5, 10, z) };
  for (let i = 0; i < n; i++) { const f = i / n; if (f > k) break; const a0 = lerp(saiWA(d, -24 - gp), saiWA(d, -24 - 360 + gp), f), a1 = saiWA(d, -90) + d * -360 * f + T * 90, b = lerp(a0, a1, z) * D2R, l = k - f < 0.06 && z <= 0 ? 3 : 2; saiPx(q, C0.x + Math.cos(b) * C0.r, C0.y + Math.sin(b) * C0.r, saiHex(z > 0.6 ? i % 3 ? 0 : 1 : (k - f) * 1.4), l, l); }
};

// ---------------------------------------------------------------- what happens when
{
  const af = ART.saint.actFx; ART.saint.actFx = function (V, a, t, due, dir) {
    af.apply(this, arguments); const id = a.id, T0 = a.t0, u = a.actor, w = V.of(a.target); if (!w || (id !== 'saiLend' && id !== 'saiGive')) return;
    const play = (n, T, o) => Sfx.play(n, T - t, o), light = (x, y, r, t1, life, al) => V.lights.push({ x, y, r: r * 0.62, col: SAI_LT, a: al * 0.42, t0: t1, life }), sd = k => Math.floor(T0 * 31 + k * 13) & 127;
    if (id === 'saiLend') {
      const K = SAI_LENDS; if (due('pl', T0 + K.off)) { Fx.kind('saiPeel', { a, t0: T0 + K.off, life: K.on - K.off + 0.1 }); play('saiPeelS', T0 + K.off); } if (due('mt', T0 + 1)) Fx.kind('saiMotes', { x: u.x - dir * 34, y: u.y - 40, w: 24, h: 80, n: 30, sp: 40, up: -20, t0: T0 + 1, life: 1, seed: sd(1) });
      if (due('rg', T0 + 1.34)) { play('saiBell', T0 + 1.34, { i: 2 }); light(u.x + dir * 20, u.y - 78, 70, T0 + 1.34, 0.5, 0.5); } if (due('go', T0 + K.go)) play('saiLift', T0 + K.go);
      if (due('on', T0 + K.on)) { const h = saiHeadOf(w); play('saiBell', T0 + K.on, { i: 4 }); Fx.kind('saiMotes', { x: h.x, y: h.y, w: 24, h: 24, n: 22, sp: 60, up: 20, t0: T0 + K.on, life: 0.8, seed: sd(2) }); light(h.x, h.y, 90, T0 + K.on, 0.5, 0.5); }
    } else if (a.blows[0]) {
      const C = saiGT(a), b = a.blows[0], live = !(a.done && 0 >= a.bi), x = w.u.x, y = w.u.y - 36; if (due('dm', C.up)) { Fx.kind('saiDim', { k: 0.72, in: 1, out: C.L + 0.2, off: 0.7, t0: C.up, life: C.L + 1 - C.up }); play('saiHush', C.up, { dur: C.L - C.up - 0.3 }); play('saiCome', C.up); }
      for (let i = 0; i < 8; i++) { const T = C.up + 0.3 + i * 0.27; if (T < C.L && due('lt' + i, T)) light(x, y, 130, T, 0.6, 0.1); } for (let i = 0; i < 3; i++) { const T = C.up + 0.12 + i * 0.42; if (due('bl' + i, T)) play('saiBell', T, { i: i + 1, soft: true }); }
      if (due('cl', C.turn - 0.1)) play('saiClose', C.turn - 0.1);
      if (live && due('hh', C.L)) {
        Fx.kind('saiComing', { a, d: dir, t0: C.L - 0.02, life: 1.6 }); Fx.kind('saiCut', { x: x + dir * 4, y: w.u.y - 26, R: 78, w: 0.2, open: saiWA(dir, 180), an: dir > 0 ? 0 : Math.PI, n: 60, t0: C.L, life: 0.6, seed: sd(3), ground: w.u.y + 3 });
        Fx.kind('saiMotes', { x, y, w: 80, h: 90, n: 90, sp: 160, up: 40, t0: C.L, life: 1.5, seed: sd(4) }); light(x, y, 220, C.L, 0.4, 0.8); V.shake = { t0: C.L, amp: 9, dir, len: 0.5 }; play('saiCutS', C.L, { big: true, up: true }); play('saiShutS', C.L + 0.02);
      }
      if (live && due('hm', C.home)) { const h = { x: u.x + dir * 2, y: u.y - 45 }; Fx.kind('saiFlare', { a, L: C.home, x: h.x, y: h.y, t0: C.home, life: 1.4 }); light(h.x, h.y, 150, C.home, 0.5, 0.7); play('saiBell', C.home, { i: 4 }); play('saiWax', C.home + 0.05); V.shake = { t0: C.home, amp: 3, dir: -dir, len: 0.2 }; }
    }
  };
  const cc = ART.saint.cineCam; ART.saint.cineCam = function (V, a, t, c) {
    if (a.id !== 'saiGive' && a.id !== 'saiLend') return cc.apply(this, arguments); if (Settings.motion === 'reduced') return null; const s = t - a.t0, v = V.of(a.actor), w = V.of(a.target); if (!v || !w) return null; const mix = (k, x, y, z) => (k <= 0 ? null : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }), win = (p, b, i, o) => smooth(clamp((s - p) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
    if (a.id === 'saiLend') { const k = win(0.2, 2.7, 0.5, 0.5), m = smooth(clamp((s - 1.7) / 0.8, 0, 1)); return mix(k, lerp(v.u.x - 10, w.u.x + 20, m), lerp(v.u.y - 52, w.u.y - 40, m), 1.45); }
    const L = a.blows[0].L - a.t0, m = smooth(clamp((s - L + 0.02) / 0.4, 0, 1)); return mix(win(0.3, L + 0.7, 0.8, 0.6), (v.u.x + w.u.x) / 2, lerp(w.u.y - 44, 186, m), lerp(1.32 + 0.1 * clamp((s - 1.2) / 1.4, 0, 1), 1.12, m));
  };
  // her blade without its light: dark, with a thin edge
  const st0 = ART.saint.state; ART.saint.state = function (v, p, t, a) { st0.apply(this, arguments); p.dk = saiDark() ? 1 : 0; if (p.dk) p.gl = 0; };
  const gl0 = ART.saint.glowOf; ART.saint.glowOf = function (v, t, out) { if (!(v.p && v.p.dk)) gl0.apply(this, arguments); };
  // behind every fighter who might wear it
  for (const k of ['hero', 'mage', 'duelist', 'archer', 'healer']) for (const A of new Set([ART[KITS[k].art], ART[KITS[k].art + 'GC']])) { if (!A || A.saiHalo) continue; A.saiHalo = true; const b0 = A.drawBack, d0 = A.draw; A.drawBack = function (q, v, t) { if (b0) b0.apply(this, arguments); saiWorn(q, v, t); }; A.draw = function (p, st) { SAI_HD = null; const r = d0.apply(this, arguments); if (st) st.saiHd = SAI_HD; return r; }; }
  // it fills, it goes from one to another, or home
  const on0 = View.on; View.on = function (e) {
    const V = this, r = on0.call(V, e); if (e.type !== 'saiHalo') return r; const t = V.F.t, to = e.unit && V.of(e.unit), fr = e.from && V.of(e.from), S = V.saiH = { u: e.unit, t, how: e.how, until: 0 };
    if (e.how === 'fill') { const h = to && saiHeadOf(to); Sfx.play('saiBell', 0, { i: e.n, soft: e.n < SAI_FULL }); if (h) { Fx.kind('saiMotes', { x: h.x, y: h.y, w: 26, h: 26, n: e.n >= SAI_FULL ? 34 : 12, sp: 50, up: 16, t0: t, life: 0.9, seed: 5 + e.n }); V.lights.push({ x: h.x, y: h.y, r: 40, col: SAI_LT, a: 0.2, t0: t, life: 0.5 }); } }
    const s = V.F.units.find(saiIs), sv = s && V.of(s), A = fr ? saiHeadOf(fr) : null;
    if ((e.how === 'pass' || e.how === 'swap') && to && A) { S.until = t + 0.6; S.t = S.until; V.saiP = { F: V.F, v0: e.how === 'pass' ? fr : null, v1: to, A: () => A, B: () => saiHeadOf(to), n: e.n, dur: 0.6, t0: t, life: 0.62 }; Fx.kind('saiPassing', V.saiP); Sfx.play('saiLift', 0); }
    if ((e.how === 'fell' || e.how === 'end') && sv && A) { Fx.kind('saiPassing', { A: () => A, B: () => ({ x: sv.x, y: sv.y - 45 }), n: e.n, dur: 0.8, h: 40, t0: t, life: 0.82 }); Sfx.play('saiWax', 0.4); }
    return r;
  };
}
Object.assign(SOUNDS, {
  saiPeelS(S, t) { S.scrape(t, { dur: 0.55, f0: 1800, f1: 3800, q: 5, gain: 0.05, flutter: 60 }); S.tone(t, 0.9, { type: 'sine', f0: 587, f1: 1174, gain: 0.05, attack: 0.3 }); S.tone(t + 0.1, 0.9, { type: 'sine', f0: 880, f1: 1760, gain: 0.02, attack: 0.4 }); },
});
(function saiIcons() {
  if (typeof STATUS_ART === 'undefined') { if (typeof document !== 'undefined' && !saiIcons.n) { saiIcons.n = 1; document.addEventListener('DOMContentLoaded', saiIcons); } return; }
  const pal = { a: '#fffbea', b: '#ffe4b4', c: '#e0a860', d: '#5c3430' };
  STATUS_ART.saiHalo = { pal, rows: ['..abb...', '.ac..c..', 'ab....c.', 'ab....c.', 'ab....c.', '.ac..c..', '..abb...', '........'] };
  STATUS_ART.saiHaloF = { pal, rows: ['c..a..c.', '..aab...', '.aaabb..', 'aaabbbc.', '.aabbc..', '..bbc...', 'c..c..c.', '........'] };
})();
