'use strict';
// THE WRESTLER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves and rule: wrestler-moves.js; body: wrestler.js). Plan 52.
//
// What's his own: the ground. A chalk mark where each fighter stands, loose stones behind it, and the lip of a crack behind that.
// Pushed back, feet skid and leave two grooves; over the lip, down they go into the crack (v.clipY) and climb out again. Chalk
// comes off his hands in puffs and leaves a pale print where he shoved. His claps crack like thunder and the crack runs along
// the ground to whoever it's for.

const WRF_DUST = ['#8a8ea0', '#5a5e70', '#33364a'], WRF_CHALK = ['#f8f6f0', '#d6d2ca', '#9e9a94'], WRF_ROCK = ['#05060a', '#11141e', '#1e2330', '#2e3446', '#454e66', '#68748e'];
const wrfHome = u => (u.wrsHome == null ? u.x : u.wrsHome), wrfAt = (u, k) => wrfHome(u) - View.dirOf(u) * WRS_STEP * k;
// a cloud of dust: n puffs about (x, y), going out wide and up
const wrfDust = (x, y, T, n, r, o = {}) => { for (let i = 0; i < n; i++) { const H = j => hash2(i, j, 9 + (Math.round(x) & 31)), w = n > 1 ? i / (n - 1) * 2 - 1 : 0; Fx.kind('wrfPuff', { x: x + w * r * 0.4, y: y - r * 0.2 * H(1), dx: (o.dx || 0) * r * (0.6 + 0.8 * H(6)) + w * r * (o.wide || 1.4), dy: (o.dy == null ? -r * 0.5 : o.dy) * (0.5 + H(2)), r: r * (0.38 + 0.25 * H(3)), t0: T + (o.lag || 0.03) * H(4), life: (o.life || 0.7) * (0.8 + 0.4 * H(5)), seed: i + 3, T: o.T || WRF_DUST, floor: o.floor !== false }); } };
FX_KINDS.wrfPuff = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, e.x + e.dx * k, e.y + e.dy * k, e.r * (0.55 + 0.75 * k), smooth(clamp(u * 1.3 - 0.3, 0, 1)) * 0.98, e.T, e.seed, dt); };
const wrfChalk = (x, y, T, n, r, o = {}) => wrfDust(x, y, T, n, r, Object.assign({ T: WRF_CHALK, floor: false, life: 0.8 }, o));

// ---------------------------------------------------------------- the ground: a mark, loose stones, a crack
// laid once per fighter for the whole fight. x0: the lip, d: which way is back
FX_KINDS.wrfRift = (q, e) => {
  const d = e.d, y0 = e.y; for (let j = -16; j <= 13; j++) {
    const z = (j + 16) / 29, taper = Math.sin(Math.PI * clamp(z * 1.1 - 0.05, 0, 1)), w = (7 + 4 * hash2(j >> 1, 1, e.seed)) * taper, xc = e.x + d * (w + 1) - j * 0.35 * d + (hash2(j >> 2, 2, e.seed) - 0.5) * 3; if (w < 1) continue;
    for (let i = -Math.ceil(w) - 2; i <= Math.ceil(w) + 2; i++) {
      const x = Math.round(xc + i), a = Math.abs(i), side = i * d;          // (side < 0: the lip toward where they stand)
      let c = null; if (a <= w) c = side < 0 && a > w - 1.6 ? WRF_ROCK[3] : j < -9 + 3 * hash2(i, 4, e.seed) ? WRF_ROCK[2] : j < -4 ? WRF_ROCK[1] : WRF_ROCK[0]; else if (a <= w + 1.4) c = side < 0 ? (hash2(i, j, e.seed) > 0.5 ? WRF_ROCK[4] : WRF_ROCK[5]) : WRF_ROCK[2];
      if (c) { q.fillStyle = c; q.fillRect(x, y0 + j, 1, 1); }
    }
  }
  // the loose stones between the edge and the lip, and the hairline cracks running back from it
  for (let i = 0; i < 16; i++) { const H = k => hash2(i, k, e.seed + 7), x = Math.round(e.x - d * (2 + 26 * H(1) * H(1))), y = Math.round(y0 - 12 + 24 * H(2)), s = H(3) > 0.7 ? 2 : 1; q.fillStyle = WRF_ROCK[0]; q.fillRect(x, y + 1, s + 1, 1); q.fillStyle = H(4) > 0.5 ? WRF_ROCK[5] : WRF_ROCK[4]; q.fillRect(x, y, s, s); }
  for (let c = 0; c < 3; c++) { let x = e.x - d * 1, y = y0 - 9 + c * 9; q.fillStyle = WRF_ROCK[1]; for (let s = 0; s < 9; s++) { x -= d * (1 + hash2(c, s, e.seed)); y += Math.round((hash2(c, s, e.seed + 1) - 0.5) * 2); q.fillRect(Math.round(x), y, 1, 1); } }
  // the mark he chalked for them: a short pale line where they began
  const m = e.mark; for (let j = -7; j <= 7; j++) { if (hash2(j, 3, e.seed) > 0.82) continue; q.fillStyle = Math.abs(j) > 5 ? '#7a8090' : hash2(j, 5, e.seed) > 0.5 ? '#c8ccd6' : '#a4aab8'; q.fillRect(Math.round(m - j * 0.3), y0 + j, 2, 1); }
};
// two grooves where their heels went back
FX_KINDS.wrfGroove = (q, e, u) => { const a = 1 - smooth(clamp(u * 1.4 - 0.4, 0, 1)); if (a <= 0.05) return; q.globalAlpha = a; for (const o of [-3, 3]) { const n = Math.abs(e.x1 - e.x0); for (let i = 0; i <= n; i++) { const x = Math.round(lerp(e.x0, e.x1, i / n)), y = e.y + o + (i % 7 === 3 ? 1 : 0); q.fillStyle = WRF_ROCK[1]; q.fillRect(x, y, 1, 1); if (i % 3 === 0) { q.fillStyle = WRF_ROCK[4]; q.fillRect(x, y - 1, 1, 1); } } q.fillStyle = WRF_ROCK[4]; q.fillRect(Math.round(e.x1) - 1, e.y + o - 1, 3, 2); } q.globalAlpha = 1; };
// a pale print of his hand where he shoved: in the air in front of them, and gone in a moment
FX_KINDS.wrfPrint = (q, e, u) => { if (u > 0.9) return; const R = ['..XX.XX..', '.XXXXXXX.', '.XXXXXXXX', 'XXXXXXXX.', '.XXXXXX..', '..XXXX...', '..XXX....']; q.globalAlpha = 0.85 * (1 - u); q.fillStyle = '#eceae2'; R.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[e.d > 0 ? i : r.length - 1 - i] === 'X' && hash2(i, j, e.seed) > u * 0.9) q.fillRect(Math.round(e.x) + i - 4, Math.round(e.y) + j - 3, 1, 1); }); q.globalAlpha = 1; };
// stones and grit off the lip, falling into the crack and gone
FX_KINDS.wrfGrit = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const H = j => hash2(i, j, e.seed), s = dt - 0.12 * H(1); if (s < 0) continue; const x = e.x + e.d * (2 + 8 * H(2)) + e.d * 30 * s * H(3), y = e.y - 6 + 12 * H(4) - 50 * s * H(5) + 420 * s * s; if (y > e.y + 22) continue; q.fillStyle = H(6) > 0.5 ? WRF_ROCK[5] : WRF_ROCK[3]; const z = H(7) > 0.75 ? 2 : 1; q.fillRect(Math.round(x), Math.round(y), z, z); } };
// a thunderclap: the air between his hands goes white, and a ring goes out
FX_KINDS.wrfClap = (q, e, u) => {
  const k = easeOut(u), R = 4 + e.r * k; for (let a = 0; a < 360; a += 4) { const A = a * D2R, n = hash2(a, 3, e.seed); if (n < u * 1.2 - 0.15) continue; const x = e.x + Math.cos(A) * R, y = e.y + Math.sin(A) * R * 0.8; q.fillStyle = u < 0.25 ? '#ffffff' : n > 0.6 ? '#dff2ff' : '#8cc4ff'; q.fillRect(Math.round(x), Math.round(y), u < 0.3 ? 2 : 1, 1); }
  if (u < 0.22) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(e.x) - 2, Math.round(e.y) - 4, 4, 8); q.fillStyle = '#cfe8ff'; q.fillRect(Math.round(e.x) - 4, Math.round(e.y) - 1, 8, 2); }
};
// the crack of it running along the ground to them: a bright jag on the floor, and a burst of grit where it gets there
FX_KINDS.wrfRun = (q, e, u, dt) => {
  const L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0), D = e.dur, f = clamp(dt / D, 0, 1), n = Math.ceil(L / 3), fade = clamp(1 - (dt - D) / 0.45, 0, 1); if (fade <= 0) return;
  for (let i = 0; i <= n * f; i++) { const z = i / n, x = lerp(e.x0, e.x1, z), y = lerp(e.y0, e.y1, z) + (hash2(i >> 1, 1, e.seed) - 0.5) * 3, hot = (f - z) * L / 30; q.globalAlpha = fade; q.fillStyle = WRF_ROCK[0]; q.fillRect(Math.round(x), Math.round(y), 3, 1); q.fillStyle = hot < 0.4 ? '#ffffff' : hot < 1 ? '#8cc4ff' : '#2e78d8'; q.fillRect(Math.round(x), Math.round(y) - 1, 2, 1); }
  q.globalAlpha = 1;
};
for (const k of ['wrfRift', 'wrfGroove', 'wrfRun']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- his moves
ART.wrestler.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return; const id = a.id, T0 = a.t0, B = a.blows, live = i => !(a.done && i >= a.bi), play = (k, T, o) => Sfx.play(k, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14, d = 0) => { V.shake = { t0, amp, dir: d, len }; }, tv = b => V.of(b.tgt || a.target), hand = () => { const p = v.wrsP, G = p && wrsRig(p); return G ? { x: v.x + dir * G.NH.x, y: v.y + (v.lift || 0) + G.NH.y } : { x: v.x + dir * 20, y: v.y - 50 }; };
  if (id === 'wrsRoom') {
    for (const [i, s] of [[0, 0.26], [1, 0.6]]) if (due('cl' + i, T0 + s)) { play('wrsClapSoft', T0 + s, { i }); const h = { x: v.x + dir * 24, y: v.y - 56 }; wrfChalk(h.x, h.y, T0 + s, 4, 8, { dy: -8, wide: 1.6 }); }
    B.forEach((b, i) => { const L = b.L, h = tv(b); if (!h) return; if (due('w' + i, L - 0.14)) play('wrsHuff', L - 0.14, { i }); if (live(i) && due('h' + i, L)) { const x = h.x - dir * 6, y = h.y - 30; play('wrsSlap', L, { big: b.def.big ? 1 : 0, i }); Fx.kind('wrfPrint', { x, y, d: dir, seed: 4 + i, t0: L + 0.02, life: 0.5 }); wrfChalk(x, y, L, b.def.big ? 6 : 3, b.def.big ? 12 : 8, { dx: dir * 0.8, dy: -4 }); shake(L, b.def.big ? 6 : 3, b.def.big ? 0.26 : 0.14, dir); if (b.def.big) V.lights.push({ x, y, r: 70, col: [255, 236, 200], a: 0.14, t0: L, life: 0.2 }); } });
  }
  if (id === 'wrsHip' && B[0]) {
    const L = B[0].L, h = tv(B[0]); if (due('st', T0 + 0.3)) play('wrsGrunt', T0 + 0.3, { low: 1 }); if (due('w', T0 + 0.7)) play('wrsHuff', T0 + 0.7, { i: 2 });
    if (due('go', T0 + 1.05)) { play('wrsSkid', T0 + 1.05, { d: 0.25 }); wrfDust(v.x, v.y, T0 + 1.05, 4, 10, { dx: -dir, dy: -4 }); }
    if (h && live(0)) { if (due('gr', L - 0.5)) { play('wrsGrab', L - 0.5); } if (due('hv', L - 0.04)) play('wrsHeave', L - 0.04); if (due('h', L)) { play('wrsGrunt', L, { big: 1 }); shake(L, 4, 0.2, dir); } }
  }
  if (id === 'wrsClap') {
    if (due('in', T0 + 0.05)) play('wrsBreath', T0 + 0.05, { d: 1.1 });
    B.forEach((b, i) => { const L = b.L, h = tv(b), C = L - 0.24, big = !!b.def.big; if (due('c' + i, C)) { const p = { x: v.x + dir * 50, y: v.y - 64 }; play('wrsThunder', C, { i, big: big ? 1 : 0 }); Fx.kind('wrfClap', { x: p.x, y: p.y, r: big ? 26 : 18, seed: 3 + i, t0: C, life: 0.3 }); wrfChalk(p.x, p.y, C, big ? 6 : 4, big ? 11 : 8, { dy: -2, wide: 2.2, lag: 0.01 }); V.lights.push({ x: p.x, y: p.y, r: big ? 140 : 100, col: [200, 230, 255], a: big ? 0.3 : 0.2, t0: C, life: 0.18 }); shake(C, big ? 5 : 3, 0.16, 0); if (h) Fx.kind('wrfRun', { x0: v.x + dir * 30, y0: v.y, x1: h.x - dir * 4, y1: h.y, dur: 0.24, seed: 7 + i, t0: C, life: 0.8 }); }
      if (h && live(i) && due('h' + i, L)) { play('wrsCrack', L, { i }); Fx.kind('cnrChips', { x: h.x, y: h.y - 4, fy: h.y, n: big ? 12 : 7, an: -90, v: 150, sp: 140, t0: L, life: 0.9, seed: 11 + i }); wrfDust(h.x, h.y, L, big ? 6 : 4, big ? 14 : 10, { dy: -8 }); } });
  }
  if (id === 'wrsDig') {
    if (due('po', T0 + 0.3)) { play('wrsChalk', T0 + 0.3); const p = hand(); wrfChalk(p.x, p.y, T0 + 0.34, 2, 6, { dy: -4 }); } if (due('sp', T0 + 0.66)) play('wrsSpit', T0 + 0.66);
    for (let i = 0; i < 4; i++) { const T = T0 + 0.9 + i * 0.14; if (due('rb' + i, T)) { play('wrsRub', T, { i }); wrfChalk(v.x + dir * 30, v.y - 52, T, 2, 6, { dy: -6, wide: 2 }); } }
    for (let i = 0; i < 3; i++) { const T = T0 + 1.6 + i * 0.22; if (due('dg' + i, T)) { play('wrsGrind', T, { i }); wrfDust(v.x - dir * (6 + 10 * i), v.y, T, 3, 9, { dx: -dir * 1.4, dy: -3 }); Fx.kind('cnrChips', { x: v.x - dir * 14, y: v.y - 2, fy: v.y, n: 5, an: dir > 0 ? -150 : -30, v: 110, sp: 60, t0: T, life: 0.7, seed: 20 + i }); } }
    if (due('set', T0 + 2.3)) { play('wrsStamp', T0 + 2.3); shake(T0 + 2.3, 2, 0.12); }
  }
  if (id === 'wrsClimb') {
    if (due('g0', T0 + 0.35)) play('wrsGrunt', T0 + 0.35, { low: 1 }); if (due('g1', T0 + 0.9)) { play('wrsGrunt', T0 + 0.9); Fx.kind('wrfGrit', { x: v.x + dir * 12, y: v.y, d: -dir, n: 9, seed: 14, t0: T0 + 0.9, life: 0.7 }); }
    if (due('kn', T0 + 1.3)) { play('wrsStamp', T0 + 1.3, { g: 0.6 }); wrfDust(v.x + dir * 20, v.y, T0 + 1.3, 3, 9); } if (due('up', T0 + 1.75)) play('wrsHuff', T0 + 1.75, { i: 1 });
  }
};

// ---------------------------------------------------------------- the rule, as it happens: on the ground and on them
{
  const pos0 = View.posHook, hook = function (v, t) {
    const r = pos0 ? pos0.call(this, v, t) : null; if (r) return r; const D = v.wrsDrop, A = v.wrsArc;
    if (A && t >= A.t0 && t < A.t0 + A.d) { const k = (t - A.t0) / A.d; return { x: v.x, y: v.y, up: Math.round(A.h * Math.sin(Math.PI * k)) }; }
    if (D && t >= D.t0 && t < D.t0 + WRS_OV.walk + 0.05) { const s = t - D.t0, down = s < WRS_OV.drop ? 0 : s < WRS_OV.hurt + 0.1 ? easeIn(clamp((s - WRS_OV.drop) / 0.16, 0, 1)) : s < 0.95 ? 1 : 1 - smooth(clamp((s - 0.95) / 0.32, 0, 1)); if (down <= 0) return null; v.clipY = v.u.y + 1; return { x: v.x, y: v.y, up: -Math.round(52 * down) }; }
    return null;
  };
  if (pos0) for (const k in pos0) hook[k] = pos0[k]; View.posHook = hook;
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, T = e.t;
    if (e.type === 'start' || (this.F && this.F.wrs && !this.F.wrsLaid)) wrfLay(this);
    if (!u || !String(e.type).startsWith('wrs')) return r; const v = this.of(u); if (!v) return r; const d = this.dirOf(u), him = wrsIs(u);
    if (e.type === 'wrsPush') {
      const x0 = u.x, x1 = wrsAt(u); Fx.kind('wrfGroove', { x0, x1, y: u.y, t0: T, life: 14, floor: true }); Sfx.play('wrsSkid', 0, { d: e.d }); wrfDust(x1, u.y, T + e.d * 0.5, 4, 9, { dx: -d * 1.2, dy: -3 }); Fx.kind('wrfGrit', { x: x1 - d * 6, y: u.y, d: -d, n: 4, seed: 3 + e.n, t0: T + e.d, life: 0.6 });
      if (e.thrown) { v.wrsArc = { t0: T, d: e.d, h: 22 }; Sfx.play('wrsThud', e.d); this.shake = { t0: T + e.d, amp: 5, dir: -d, len: 0.24 }; wrfDust(x1, u.y, T + e.d, 7, 14, { dy: -6 }); }
      this.num(u, null, 0, e.n >= WRS_EDGE ? 'ON THE EDGE' : 'PUSHED BACK', him ? 'weak' : 'earth', T + 0.1);
    }
    if (e.type === 'wrsGain') { Sfx.play('wrsStamp', 0.25, { g: 0.6 }); wrfDust(u.x, u.y, T + 0.25, 3, 8); this.num(u, null, 0, 'A STEP WON', 'earth', T + 0.05); }
    if (e.type === 'wrsRebuff') { v.wrsRb = T; Sfx.play('wrsSlap', 0, { big: 1, held: 1 }); Sfx.play('wrsLaugh', 0.4); }
    if (e.type === 'wrsHeld' || e.type === 'wrsDug') { if (e.type === 'wrsDug') Sfx.play('wrsStamp', 0); this.num(u, null, 0, 'DUG IN', 'resist', T + 0.05); }
    if (e.type === 'wrsOver') {
      if (him) v.wrsOverT = T; else v.wrsDrop = { t0: T }; Sfx.play('wrsSkid', 0, { d: 0.2 }); Sfx.play('wrsCrumble', WRS_OV.drop - 0.05); Sfx.play('wrsYell', 0.05, { him: him ? 1 : 0 });
      Fx.kind('wrfGrit', { x: wrfAt(u, WRS_EDGE + 0.6), y: u.y, d: -d, n: 16, seed: 8, t0: T + WRS_OV.drop - 0.05, life: 0.8 }); wrfDust(wrfAt(u, WRS_EDGE + 1.3), u.y, T + WRS_OV.drop + 0.05, 8, 16, { dy: -14, life: 1.1 });
      this.shake = { t0: T + WRS_OV.hurt, amp: 4, dir: 0, len: 0.2 }; this.num(u, null, 0, 'OVER THE EDGE', him ? 'weak' : 'earth', T + 0.1);
    }
    if (e.type === 'wrsFell') { Sfx.play('wrsThud', 0, { deep: 1 }); if (e.dmg) this.num(u, null, 0, e.dmg, 'taken', T + 0.05); }
    if (e.type === 'wrsHangs') { Sfx.play('wrsThud', 0, { deep: 1, g: 0.7 }); this.num(u, null, 0, 'HANGING ON', 'weak', T + 0.2); }
    if (e.type === 'wrsClimbed') v.wrsOverT = null;
    if (e.type === 'wrsUp' || e.type === 'wrsClimbed') { wrfDust(wrfAt(u, WRS_EDGE + 0.9), u.y, T, 4, 10, { dy: -6 }); Sfx.play('wrsStamp', 0.05, { g: 0.5 }); }
    return r;
  };
  // the ground, laid when the fight starts: one rift behind each of them
  function wrfLay(V) {
    const F = V.F; if (!F || !F.wrs || F.wrsLaid) return; F.wrsLaid = true;
    for (const u of F.units) { if (u.off && u.side !== 'hero') continue; const d = V.dirOf(u); Fx.kind('wrfRift', { x: wrfAt(u, WRS_EDGE + 0.6), y: u.y, d: -d, mark: wrfHome(u), seed: (u.id * 13 + 5) & 255, t0: 0, life: 1e7, floor: true }); }
  }
  const up0 = View.update;
  View.update = function (t) { const r = up0.call(this, t); if (this.F && this.F.wrs && !this.F.wrsLaid) wrfLay(this); return r; };
}
// (his own steps, when he walks: as each foot comes down)
{
  const st0 = ART.wrestler.state;
  ART.wrestler.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); const W = v.wrsW, n = W ? Math.floor(W.d / 20 + 0.5) : 0;
    if (W && (p.go || 0) > 0.4 && v.wrsN != null && n !== v.wrsN && t - (v.wrsSt || -9) > 0.12) { v.wrsSt = t; Sfx.play('wrsStep', 0); wrfDust(v.x, v.y, t, 2, 6, { dy: -2, wide: 2.4, life: 0.5 }); }
    v.wrsN = n;
  };
}

// ---------------------------------------------------------------- his entrance and his fall
// He's on his mark already, arms folded. Two slaps on his chest, a foot up, down it comes, and he's in his crouch.
ARRIVE.wrestler = {
  len: 2.7, there: true, keys: [[0, 'enFold', 0], [0.7, 'enFold', 0], [0.92, 'enSlap', 0.18, 'in'], [1.04, 'enSlapB', 0.1, 'out'], [1.18, 'enSlap', 0.12, 'in'], [1.3, 'enSlapB', 0.1, 'out'], [1.72, 'enStamp', 0.36], [1.86, 'enDown', 0.12, 'in'], [2.7, 'idle', 0.6]],
  cues: [[0.3, () => Sfx.play('wrsBreath', 0, { d: 0.6 })], [0.92, () => Sfx.play('wrsSlap', 0, { chest: 1 })], [1.18, () => Sfx.play('wrsSlap', 0, { chest: 1, i: 1 })], [1.86, (V, v, t) => { Sfx.play('wrsStamp', 0, { g: 1.3 }); wrfDust(v.x - V.dirOf(v.u) * 12, v.y, t, 7, 14, { dy: -5 }); V.shake = { t0: t, amp: 4, dir: 0, len: 0.2 }; }], [2.1, () => Sfx.play('wrsLaugh', 0)]],
};
// Beaten: rocked back, down on a knee, and he sits, and laughs, and puts his head down. You can cross.
FALL.wrestler = {
  len: 3.4, lie: 0.7, keys: [[0, 'flHit', 0.1, 'out'], [0.36, 'flHit', 0], [0.86, 'flKnee', 0.42, 'in'], [1.6, 'flSit', 0.58], [2.5, 'flSit', 0], [3.0, 'flBow', 0.5], [3.4, 'flBow', 0]],
  cues: [[0.02, () => Sfx.play('wrsYell', 0, { him: 1 })], [0.86, (V, v, t) => { Sfx.play('wrsStamp', 0, { g: 1.1 }); wrfDust(v.x, v.y, t, 5, 12); }], [1.6, (V, v, t) => { Sfx.play('wrsThud', 0, { deep: 1 }); wrfDust(v.x - V.dirOf(v.u) * 8, v.y, t, 7, 14, { dy: -5 }); V.shake = { t0: t, amp: 3, dir: 0, len: 0.2 }; }], [2.0, () => Sfx.play('wrsLaugh', 0, { tired: 1 })]],
};

// ---------------------------------------------------------------- sounds: skin, chalk, gravel, and the thunder in his hands
Object.assign(SOUNDS, {
  wrsStep(S, t) { S.thump(t, { f0: 110, f1: 40, dur: 0.14, gain: 0.32 }); S.noise(t, 0.1, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.08, attack: 0.004 }); },
  wrsStamp(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 120, f1: 30, dur: 0.26, gain: 0.55 * g }); S.noise(t, 0.22, { filter: 'lowpass', f0: 1200, f1: 200, gain: 0.18 * g, attack: 0.003 }); },
  // a palm on a body: the flat crack of skin, and the weight behind it
  wrsSlap(S, t, o = {}) { const g = o.big ? 1.2 : o.chest ? 0.8 : 0.95, k = 1 + 0.07 * (o.i || 0); S.noise(t, 0.05, { filter: 'bandpass', f0: 2400 * k, f1: 1500 * k, q: 0.8, gain: 0.5 * g, attack: 0.001 }); S.thump(t, { f0: (o.chest ? 140 : 180) * k, f1: 60, dur: o.big ? 0.22 : 0.14, gain: 0.5 * g }); if (o.big) S.noise(t + 0.02, 0.2, { filter: 'lowpass', f0: 700, f1: 200, gain: 0.16, attack: 0.004 }); },
  wrsClapSoft(S, t, o = {}) { S.noise(t, 0.04, { filter: 'bandpass', f0: 1800 + 200 * (o.i || 0), f1: 1400, q: 1, gain: 0.22, attack: 0.001 }); S.noise(t + 0.02, 0.3, { filter: 'highpass', f0: 3000, f1: 1800, gain: 0.05, attack: 0.02 }); },
  // the clap: a sharp crack, and thunder after it, a long way off
  wrsThunder(S, t, o = {}) { const g = o.big ? 1.2 : 1, k = 1 - 0.06 * (o.i || 0); S.noise(t, 0.05, { filter: 'bandpass', f0: 2600 * k, f1: 1600 * k, q: 0.6, gain: 0.6 * g, attack: 0.001 }); S.thump(t, { f0: 160 * k, f1: 50, dur: 0.18, gain: 0.45 * g }); S.noise(t + 0.06, o.big ? 1.3 : 0.9, { filter: 'lowpass', f0: 600, f1: 70, gain: 0.32 * g, attack: 0.08 }); for (let i = 0; i < 4; i++) S.burst(t + 0.1 + i * 0.09, { dur: 0.03, f: 260 - i * 30, q: 1, gain: 0.08 * g }); },
  wrsCrack(S, t, o = {}) { S.burst(t, { dur: 0.03, f: 1300 + 100 * (o.i || 0), q: 1.2, gain: 0.3 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1500, f1: 300, gain: 0.2, attack: 0.002 }); },
  wrsSkid(S, t, o = {}) { const d = o.d || 0.3; for (let i = 0; i < d / 0.05; i++) S.noise(t + i * 0.05, 0.06, { filter: 'bandpass', f0: 700 + 200 * ((i * 5) % 3), f1: 500, q: 1.6, gain: 0.12 * (1 - i * 0.05 / d * 0.6), attack: 0.005 }); S.noise(t, d, { filter: 'lowpass', f0: 500, f1: 220, gain: 0.12, attack: 0.02 }); },
  wrsCrumble(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.05 + 0.015 * ((i * 7) % 3), { dur: 0.02, f: 900 - 50 * i, q: 2, gain: 0.14 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 800, f1: 120, gain: 0.2, attack: 0.05 }); },
  wrsThud(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: o.deep ? 90 : 130, f1: 28, dur: 0.34, gain: 0.7 * g }); S.noise(t, 0.3, { filter: 'lowpass', f0: 900, f1: 150, gain: 0.24 * g, attack: 0.003 }); },
  wrsGrab(S, t) { S.noise(t, 0.12, { filter: 'bandpass', f0: 900, f1: 600, q: 0.8, gain: 0.22, attack: 0.01 }); S.thump(t, { f0: 150, f1: 80, dur: 0.1, gain: 0.3 }); },
  wrsHeave(S, t) { S.noise(t, 0.36, { filter: 'bandpass', f0: 300, f1: 1400, q: 0.7, gain: 0.26, attack: 0.12 }); },
  wrsChalk(S, t) { S.noise(t, 0.26, { filter: 'highpass', f0: 2400, f1: 1500, gain: 0.08, attack: 0.04 }); },
  wrsRub(S, t, o = {}) { S.noise(t, 0.12, { filter: 'bandpass', f0: 1500 + 300 * ((o.i || 0) % 2), f1: 1100, q: 1.3, gain: 0.08, attack: 0.03 }); },
  wrsSpit(S, t) { S.noise(t, 0.08, { filter: 'bandpass', f0: 3200, f1: 2200, q: 1.2, gain: 0.12, attack: 0.004 }); S.noise(t + 0.18, 0.05, { filter: 'bandpass', f0: 1400, f1: 900, q: 1.6, gain: 0.06, attack: 0.002 }); },
  wrsGrind(S, t, o = {}) { for (let i = 0; i < 4; i++) S.noise(t + i * 0.045, 0.05, { filter: 'bandpass', f0: 600 + 90 * ((i + (o.i || 0)) % 3), f1: 420, q: 1.8, gain: 0.12, attack: 0.004 }); S.thump(t, { f0: 90, f1: 45, dur: 0.16, gain: 0.18 }); },
  // his voice: a breath in, a huff, a grunt, a laugh. Low tones under a breathy noise, no words
  wrsBreath(S, t, o = {}) { const d = o.d || 0.8; S.noise(t, d, { filter: 'bandpass', f0: 700, f1: 1100, q: 0.8, gain: 0.1, attack: d * 0.7 }); },
  wrsHuff(S, t, o = {}) { const k = 1 + 0.05 * (o.i || 0); S.noise(t, 0.14, { filter: 'bandpass', f0: 900 * k, f1: 500 * k, q: 0.9, gain: 0.16, attack: 0.01 }); S.tone(t, 0.12, { type: 'sawtooth', f0: 96 * k, f1: 80 * k, gain: 0.04, attack: 0.01 }); },
  wrsGrunt(S, t, o = {}) { const f = o.low ? 78 : 92, g = o.big ? 1.3 : 1; S.tone(t, 0.22, { type: 'sawtooth', f0: f, f1: f * 0.8, gain: 0.06 * g, attack: 0.02 }); S.tone(t, 0.22, { type: 'triangle', f0: f * 2.02, f1: f * 1.6, gain: 0.05 * g, attack: 0.02 }); S.noise(t, 0.2, { filter: 'bandpass', f0: 600, f1: 400, q: 1, gain: 0.08 * g, attack: 0.02 }); },
  wrsYell(S, t, o = {}) { const f = o.him ? 110 : 220; S.tone(t, 0.42, { type: 'sawtooth', f0: f * 1.2, f1: f * 0.8, gain: 0.05, attack: 0.02 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 1100, f1: 700, q: 1, gain: 0.07, attack: 0.03 }); },
  wrsLaugh(S, t, o = {}) { const n = o.tired ? 3 : 4, f = o.tired ? 84 : 98; for (let i = 0; i < n; i++) { S.tone(t + i * 0.13, 0.09, { type: 'sawtooth', f0: f * (1 - i * 0.04), f1: f * 0.86, gain: 0.05, attack: 0.008 }); S.noise(t + i * 0.13, 0.08, { filter: 'bandpass', f0: 800, f1: 600, q: 1, gain: 0.06, attack: 0.008 }); } },
});
