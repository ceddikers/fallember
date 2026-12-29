'use strict';
// ASH AGAIN, ONE MORE HIT for his three older ultimates (2026-12-28, docs/plan/91-every-move-again-ash.md). The user: "make sure every move, if completed fully Clean,
// has a final extra hit", then "the ultimates dont have the extra hit i think, right? well, you can add those too". The blow itself is in js/herofin.js (HERO_FIN); this
// is what's seen of it. T is always seconds from the moment it lands.
//   Last Ember     the sword of light goes out and it's dark. One ember is left on the point of his blade. He flicks it into them and turns his back, and the sword comes up out of them, from the inside
//   Twin Embers    the Ash made of fire runs through them and into his blade. It stands up behind him five times his size, and the two of them make one cut
//   Furnace Heart  he drives his sword into the floor. Slabs of rock stand up all round them, lean in and shut: a furnace. It beats twice. He tears the sword out, and it bursts
if (typeof document !== 'undefined' && typeof GCH !== 'undefined' && typeof HERO_FIN !== 'undefined' && typeof AF !== 'undefined') (function ashAgainFin() {
  const IDS = ['lastEmber', 'twinEmbers', 'furnace']; if (/[?&]ash=old/.test(location.search)) { for (const id of IDS) delete HERO_FIN[id]; return; }
  const PI = Math.PI, P = GCH.poses, { s01, out, in2 } = AF, calm = () => Settings.motion === 'reduced', mine = a => !!(a && a.auFin), F2 = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
  const back1 = x => { x = clamp(x, 0, 1); const y = x - 1; return 1 + 2.4 * y * y * y + 1.4 * y * y; };
  const as = (n, from, x) => { P[n] = Object.assign({}, P[from], { bk: 0, adv: 1, air: 0, dz: 0, jy: 0, roll: 0, piv: 24, spin: 0, coil: 0 }, x); };
  // Last Ember: up off the floor with the blade upright before him; back over his shoulder; pointed at them; and his back to them
  as('leUp', 'brandHigh', { bk: 0.02 }); as('leG', 'fnHcF', { bk: -0.02, coil: 1 }); as('leFlick', 'cfWatch', { bk: 0.04 }); as('leTurn', 'fnQsSt', { bk: -0.05, spin: PI });
  // Twin Embers: face to face; it goes into his blade; wound up low; the cut; past it; and up
  as('teFace', 'brandHigh', { bk: -0.1 }); as('teCatch', 'fnHcE', { bk: -0.3 }); as('teG', 'auT2G', { bk: -0.24 }); as('teLoad', 'fnSuLoad', { bk: -0.3, coil: 1 }); as('teS', 'fnHcS', { bk: 0.06 }); as('teF', 'auT2F', { bk: 0.1 }); as('teE', 'fnHcE', { bk: 0.06 });
  // Furnace Heart: up, the sword into the floor, both hands on it, torn out, and up over his head
  as('fuUp', 'auF4', { adv: 0, air: 26 }); as('fuDown', 'auSlamF', { adv: 0 }); as('fuGrip', 'ulSlamF', { adv: 0, coil: 1 }); as('fuTear', 'fnHcF', { adv: 0 }); as('fuEnd', 'brandHigh', { adv: 0 });

  // ---------------------------------------------------------------- sounds: recordings the game has, laid over each other (the part after: for a page without them)
  const snd = (n, layers, f) => { SOUNDS[n] = (S, t, arg) => {
    const B = typeof CombatAccents !== 'undefined' && CombatAccents.buffers, k = arg && arg.k || 1, L = B && layers.map(([id, ...r]) => [B.get(id), ...r]); if (!L || L.some(q => !q[0])) return f(S, t, k);
    for (const [buf, g, rate = 1, late = 0] of L) { const v = S.ac.createBufferSource(), a = S.ac.createGain(); v.buffer = buf; v.playbackRate.value = rate * k; a.gain.value = g; v.connect(a); a.connect(S.out); v.start(t + late * (S.k || 1)); }
  }; };
  snd('afSpark', [['ting', 0.3, 0.9], ['embers', 0.3, 1.2]], (S, t) => { S.noise(t, 0.3, { filter: 'highpass', f0: 3600, f1: 1800, gain: 0.08 }); });
  snd('afFlick', [['slice', 0.34, 1.3], ['ting', 0.26, 1.25]], (S, t) => { S.swish(t, { dur: 0.16, f0: 1800, fp: 4200, f1: 1600, gain: 0.14 }); });
  snd('afSink', [['hiss', 0.3, 0.6], ['body', 0.4, 0.6]], (S, t) => { S.thump(t, { f0: 90, f1: 40, dur: 0.2, gain: 0.3 }); });
  snd('afSword', [['chop', 0.8, 0.5], ['blast', 0.95, 0.52], ['ting', 0.5, 0.5], ['fire', 0.8, 0.7, 0.03], ['impact', 0.7, 0.5]], (S, t) => { S.thump(t, { f0: 110, f1: 24, dur: 0.7, gain: 0.8 }); S.fire(t, { dur: 1, f0: 300, fp: 2200, f1: 260, gain: 0.3 }); });
  snd('afFall', [['embers', 0.6, 0.76], ['hiss', 0.16, 0.6, 0.1]], (S, t) => { S.noise(t, 0.8, { filter: 'highpass', f0: 2800, f1: 900, gain: 0.08 }); });
  snd('afJoin', [['fire', 0.8, 0.9], ['blast', 0.6, 0.72], ['ting', 0.34, 0.5]], (S, t) => { S.thump(t, { f0: 130, f1: 50, dur: 0.35, gain: 0.5 }); S.fire(t, { dur: 0.6, f0: 260, fp: 1700, f1: 400, gain: 0.26 }); });
  snd('afGiant', [['fire', 0.8, 0.48], ['wind', 0.5, 0.5], ['body', 0.6, 0.4, 0.06]], (S, t) => { S.thump(t, { f0: 60, f1: 34, dur: 0.6, gain: 0.5 }); S.fire(t, { dur: 0.9, f0: 120, fp: 900, f1: 300, gain: 0.3 }); });
  snd('afGiantCut', [['chop', 0.9, 0.42], ['slice', 0.6, 0.5], ['blast', 0.9, 0.46, 0.01], ['fire', 0.9, 0.55, 0.03], ['impact', 0.7, 0.46]], (S, t) => { S.thump(t, { f0: 96, f1: 22, dur: 0.8, gain: 0.8 }); S.fire(t, { dur: 1.1, f0: 200, fp: 1600, f1: 200, gain: 0.3 }); });
  snd('afPlant', [['chop', 0.7, 0.66], ['stone', 0.6, 0.7, 0.01]], (S, t) => { S.thump(t, { f0: 110, f1: 36, dur: 0.3, gain: 0.6 }); });
  snd('afSlab', [['stone', 0.6, 0.62], ['gravel', 0.4, 0.7]], (S, t, k) => { S.thump(t, { f0: 90 * k, f1: 34, dur: 0.22, gain: 0.5 }); });
  snd('afShut', [['stone', 0.9, 0.5], ['impact', 0.9, 0.44], ['body', 0.8, 0.4]], (S, t) => { S.thump(t, { f0: 84, f1: 22, dur: 0.7, gain: 0.9 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 1400, f1: 300, gain: 0.3 }); });
  snd('afBeat', [['body', 0.9, 0.42], ['impact', 0.24, 0.36]], (S, t) => { S.thump(t, { f0: 62, f1: 30, dur: 0.3, gain: 0.8 }); });
  snd('fuBurst', [['blast', 1, 0.44], ['stone', 0.9, 0.56, 0.02], ['impact', 0.8, 0.42], ['fire', 0.9, 0.5, 0.03], ['chop', 0.5, 0.5]], (S, t) => { S.thump(t, { f0: 100, f1: 20, dur: 1, gain: 0.9 }); S.fire(t, { dur: 1.3, f0: 180, fp: 1800, f1: 180, gain: 0.36 }); });

  // ---------------------------------------------------------------- standing it in the fight
  const START = {}, rearOf = V => V.F.units.filter(u => !u.down && V.of(u)).reduce((m, u) => (!m || V.of(u).y < V.of(m).y ? u : m), null);
  const kind = (n, L, a, b, o) => Fx.kind(n, Object.assign({ L, t0: L + a, life: b - a }, o)), shake = (V, amp, dir, len, down) => { V.shake = { t0: V.F.t, amp: amp * (calm() ? 0.5 : 1), dir, len, down: !!down }; };
  // what happens when: [seconds from the blow, what], done as the clock gets there (so it's right in slow motion too)
  const act0 = HeroFx.act; HeroFx.act = function (V, a, t) {
    const r = act0.apply(this, arguments); if (!a.fin || !START[a.id] || a.actor.kind !== 'hero' || (typeof AE !== 'undefined' && AE.of(a))) return r; const L = a.fin.blow.L;
    if (!a.auFin) { a.auFin = { L, dir: V.dirOf(a.actor), v: V.of(a.actor), say: [] }; START[a.id](V, a, a.auFin, L); a.auFin.say.sort((p, q) => p[0] - q[0]); }
    const S = a.auFin; while (S.say.length && t >= L + S.say[0][0]) { const f = S.say.shift()[1]; if (typeof f === 'string') Sfx.play(f); else f(); } return r;
  };
  const now = () => { const F = View.F, a = F && (F.act || F.lastAct); return mine(a) ? a.auFin : null; };
  { const c0 = HeroFx.cut; HeroFx.cut = function (t) { const U = this.ult, S = now(); if (!U || !S || S.film || U.a !== View.F.act && U.a !== View.F.lastAct || !U.a.done) return c0.apply(this, arguments); return 1 - s01(F2(t - S.L, S.hold || 0.95, (S.hold || 0.95) + 0.5)); }; }
  { const d0 = HeroFx.dark; HeroFx.dark = function (t) { const S = now(), k = S && !S.film && this.ult && t < S.L + (S.hold || 0.95) + 0.5 ? 0.68 * this.cut(t) : d0.apply(this, arguments); return S && S.dim ? Math.max(k, S.dim(t - S.L)) : k; }; }
  { const b0 = HeroFx.drawBack; HeroFx.drawBack = function (g, t) { const r = b0.apply(this, arguments), S = now(), k = S && S.black ? S.black(t - S.L) : 0; if (k > 0.01) { g.save(); g.globalAlpha = k; g.fillStyle = '#050208'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); } return r; }; }
  { const l0 = Light.at; Light.at = function () { const r = l0.apply(this, arguments), S = now(); if (S && S.shade) { const k = S.shade(View.F.t - S.L); if (k > 0.01) r.shade = Math.min(0.92, (r.shade || 0) * (1 - k) + 0.9 * k); } return r; }; }
  // the camera: S.cam is [T, x, y, zoom] and it eases from one to the next. S.on: how much it has of the picture
  { const c0 = HeroFx.camera; HeroFx.camera = function (t) {
    const r = c0.apply(this, arguments), S = now(); if (!r || !S || !S.cam || calm()) return r; const T = t - S.L, k = S.on(T), C = S.cam; if (k <= 0) return r; let i = 0; while (i < C.length - 1 && C[i + 1][0] <= T) i++; const A = C[i], B = C[Math.min(C.length - 1, i + 1)], u = B === A ? 1 : (B[4] || smooth)(F2(T, A[0], B[0])), m = [1, 2, 3].map(j => lerp(A[j], B[j], u)); return { x: lerp(r.x, m[0], k), y: lerp(r.y, m[1], k), z: lerp(r.z, m[2], k) };
  }; }
  // how long the picture holds still on it
  { const h0 = View.heroLands; View.heroLands = function (e) { const r = h0.apply(this, arguments), a = e.act; if (mine(a) && e.blow.fin && !e.evaded && this.warp && this.warp.act === a && !a.move.scene) { this.warp.hold = 0.2; const v = this.of(a.target); if (v && v.hit) v.hit.hold = 0.2; } return r; }; }
  // where his blade is in the picture just drawn: [guard x, y, point x, y]
  const bladeOf = v => { const st = v && v.st, p = v && v.p; if (!p) return null; let E = st && st.edge, up = E ? Math.round((p.air || 0) * 0.8) : 0; if (!E) { if (!v.art.edge) return null; E = v.art.edge(p); } const s = v.flip ? -1 : 1, a = E[0], b = E[E.length - 1], y = v.y + (v.lift || 0) - up; return [v.x + a.x * s, y + a.y, v.x + b.x * s, y + b.y]; };
  // the middle of somebody and how big they are, from the picture of them
  const dims = (V, u) => { const v = V.of(u), st = v && v.st, k = st && st.sc || 1; if (!st || !st.w) return { x: u.x, h: 50, w: 24 }; const s = v.flip ? -1 : 1; return { x: v.x + s * (st.ox + st.w * k / 2), h: clamp(-st.oy - 6, 34, 170), w: clamp(st.w * k * 0.36, 16, 110) }; };
  // embers coming down: n of them from a place w wide and h high over (x, y)
  FX_KINDS.afEmbers = function (q, e, u, dt) { const C = AF.pal(); for (let i = 0; i < e.n; i++) { const H = k => hash2(i, k, e.seed || 5), d = dt - H(1) * (e.late || 0.5), L = 0.7 + 1.1 * H(2); if (d < 0 || d > L) continue; const k = d / L, x = e.x + (H(3) - 0.5) * e.w + Math.sin(d * (2 + 3 * H(4)) + i) * 5 + (e.wind || 0) * d, y = Math.min(e.y + 3 * H(7), e.y - e.h * (0.1 + 0.9 * H(5)) + (16 + 26 * H(6)) * d * (0.5 + d)), s = H(8) < 0.25 && k < 0.6 ? 2 : 1; q.fillStyle = C[k < 0.25 ? 5 : k < 0.5 ? 4 : k < 0.78 ? 3 : 2]; q.fillRect(Math.round(x), Math.round(y), s, s); } };

  // ================================================================ LAST EMBER: THE LAST ONE
  const LE = { lit: -1.42, go: -0.44, in: -0.1 };
  START.lastEmber = (V, a, S, L) => {
    const u = a.target, D = dims(V, u), d = S.dir, hx = V.strikeAt(a).x, y = u.y, H = clamp(D.h + 116, 170, 214), G = S.G = { u, D, H, x: D.x, y, w: clamp(D.w * 0.4, 11, 17) };
    S.black = T => 0.8 * s01(F2(T, -1.8, -1.3)) * (1 - s01(F2(T, 0, 0.07))); S.shade = T => 0.72 * s01(F2(T, -1.75, -1.35)) * (1 - s01(F2(T, -0.01, 0.05)));
    S.on = T => s01(F2(T, -1.7, -1.3)) * (1 - s01(F2(T, 0.75, 1.15))); S.cam = [[-1.7, hx + d * 18, y - 34, 2.15], [LE.go, hx + d * 20, y - 36, 2.4], [LE.in, D.x - d * 8, y - D.h * 0.5, 2.1], [-0.01, D.x - d * 6, y - D.h * 0.5, 2.2], [0.1, (hx + D.x) / 2, y - 76, 1.3, k => out(k)], [1.2, (hx + D.x) / 2, y - 74, 1.36]];
    kind('leEmber', L, LE.lit, 0, { S, a }); kind('leSword', L, 0, 1.5, { S, hitBehind: u }); AF.put(V, { u, t0: L, life: 1.3, over: false,
      back: (q, T) => AF.ring(q, 'leR', T, -1, { x: G.x, y, rx: D.w + 12, h: 40, k: AF.life(T, 0.07, 0.3, 1), taper: 0.5, spin: 0.5, seed: 4 }), front: (q, T) => AF.ring(q, 'leR', T, 1, { x: G.x, y, rx: D.w + 12, h: 40, k: AF.life(T, 0.07, 0.3, 1), taper: 0.5, near: 0.42, gaps: 0.16, spin: 0.5, seed: 4 }), floor: (q, T) => { AF.scorch(q, G.x, y + 2, D.w + 22, T, 1.3, 3); AF.pool(q, G.x, y + 3, D.w + 60, 0.9 * AF.life(T, 0.05, 0.25, 1.1)); },
      heat: T => 0.4 * AF.life(T, 0.03, 0.35, 1.2), light: { x: G.x, y: y - 60, r: 150, a: T => 0.62 * AF.life(T, 0.04, 0.3, 1.1) } });
    AF.L.push({ x: 0, r: 60, t0: L + LE.lit, t1: L, a: T => 0.55 * s01(T / 0.2) }); const lamp = AF.L[AF.L.length - 1]; S.lamp = lamp;
    kind('leInside', L, LE.in, 1.05, { S, a, hitBehind: null }); kind('afEmbers', L, 0.5, 3, { x: G.x, y: y + 2, w: 60, h: H, n: 46, late: 0.8 });
    S.say = [[LE.lit, 'afSpark'], [LE.go - 0.02, 'afFlick'], [LE.in, 'afSink'], [0, () => { Sfx.play('afSword'); shake(V, 7, d, 0.55, true); V.punch = { t0: V.F.t, amp: 0.05, x: G.x, y: y - 40 }; }], [0.62, 'afFall']];
  };
  // where the last ember is: on the point of his blade, then on its way, a low curve that drops into the middle of them
  const emberAt = (S, T) => { const B = bladeOf(S.v), G = S.G; if (T < LE.go || !S.from) { if (B) S.from = [B[2], B[3] - 2]; return S.from || [S.v.x, S.v.y - 50]; } const k = F2(T, LE.go, LE.in), [x, y] = S.from, X = G.x - S.dir * G.D.w * 0.15, Y = G.y - G.D.h * 0.5; return [lerp(x, X, k), lerp(y, Y, k * k) - 15 * Math.sin(PI * k)]; };
  FX_KINDS.leEmber = function (q, e, u, dt, t) {
    const S = e.S, T = t - e.L; if (T > LE.in) { e.life = dt; return; } const [x, y] = emberAt(S, T), X = Math.round(x), Y = Math.round(y), k = s01(dt / 0.25), C = AF.pal(), fl = Duo.nz(t * 9, 3); if (S.lamp) S.lamp.x = x;
    // (its light: a few soft steps round it; its fire, small; and it is the one bright thing in the picture)
    Duo.raster(q, X - 15, Y - 15, 31, 31, (px, py) => { const d = Math.hypot(px - X, py - Y) / (11.5 + 2.5 * fl); return d < 1 && bayer(px, py) < (1 - d) * 0.85 * k ? Duo.hex(d < 0.5 ? C[3] : C[2], 150) : 0; });
    const P2 = []; for (let i = 0; i < 6; i++) { const [a, b] = T > LE.go ? emberAt(S, T - i * 0.022) : [x - (i ? 0.4 : 0), y - i * (1.3 + 0.5 * fl)]; P2.push([a, b]); } P2.forEach(([a, b], i) => { q.fillStyle = C[[6, 6, 5, 4, 3, 2][i]]; const r = [2, 2, 1.5, 1, 1, 0.5][i] * k; q.fillRect(Math.round(a - r + Math.sin(t * 21 + i) * i * 0.24), Math.round(b - r), Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(r * 2))); });
  };
  // it's in them: a point of light that spreads through their body in cracks, and then all of them from the middle out
  FX_KINDS.leInside = function (q, e, u, dt, t) {
    const S = e.S, G = S.G, v = View.of(G.u), T = t - e.L; if (!v || G.u.down && v.alpha === 0) return; const C = Duo.ramp(AF.pal()), cx = (G.x - v.x) * (v.flip ? -1 : 1), cy = -G.D.h * 0.5, k = T < 0 ? 0.36 * out((T - LE.in) / 0.1) : 0.36 + 0.9 * out(T / 0.06), die = s01(F2(T, 0.25, 1)), R = Math.hypot(G.D.w, G.D.h * 0.6) * k; if (die >= 1) return;
    AF.onBody(q, v, (x, y) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) / Math.max(4, R); if (d > 1.1) return 0; const c = Math.abs(Duo.nz(x * 0.1 + 3, y * 0.1 + 8) - 0.5) * 2, w = (T > 0 ? 0.17 - 0.08 * d : 0.3 - 0.16 * d) * (1 - die), up = Math.abs(dx) < (T > 0 ? G.w * 0.42 * (1 - die) : 0) ? 1 : 0; const z = up ? 1 - Math.abs(dx) / (G.w * 0.42) * 0.4 : c < w ? 1 - c / w * 0.5 - d * 0.3 : T < 0 && d < 0.3 ? 0.9 - d : 0; return z <= 0 ? 0 : C[clamp(2 + z * (T > 0 && !up ? 3.4 : 4.6) * (1 - 0.5 * die) | 0, 2, 6)]; });
  };
  // the sword of light, as tall as the picture: up out of the floor through them in one go. Dark down its middle and white along both edges, with fire coming off it. It goes out from the point down
  FX_KINDS.leSword = function (q, e, u, dt, t) {
    const G = e.S.G, T = t - e.L, C = Duo.ramp(typeof rsWorn === 'function' && rsWorn() ? AF.RED : ['#1e0712', '#4e1018', '#8e2216', '#cc4a16', '#f48a24', '#ffc050', '#fff0ba']), H = G.H * (T < 0.09 ? out(T / 0.09) : 1 + 0.03 * Math.exp(-(T - 0.09) * 9) * Math.sin(T * 40)), gone = F2(T, 0.5, 1.35), W = G.w * (T < 0.06 ? 0.5 + 0.9 * T / 0.06 : 1 + 0.4 * Math.exp(-(T - 0.06) * 8)) * (1 - 0.35 * gone), y0 = G.y + 4, lick = 15 + 9 * Math.exp(-T * 4); if (gone >= 1) return;
    Duo.cel(q, 'leSword', T, T < 0.16 ? 60 : 24, G.x - W - lick - 6, y0 - H - lick, (W + lick + 6) * 2, H + lick + 4, (x, y, s) => {
      const v = y0 - y, k = v / H, dx = x + 0.5 - G.x, X = Math.abs(dx); if (v < 0) return 0; const w = k > 1 ? 0 : W * (k < 0.09 ? 0.66 + 0.34 * k / 0.09 : k < 0.7 ? 1 - 0.16 * (k - 0.09) / 0.61 : 0.84 * (1 - ((k - 0.7) / 0.3) ** 1.7)), n = Duo.nz(x * 0.09 + 5, y * 0.05 + s * 5.5);
      if (gone > 0 && Duo.nz(x * 0.13 + 7, y * 0.11 + s * 2) * 0.62 + (1 - k) * 0.42 < gone * 1.12) return 0;
      if (X <= w) { const i = w - X; if (i < 1.1) return C[6]; if (i < 2.6) return C[5]; if (X < 1 && k < 0.84) return C[0]; const run = Duo.nz(dx * 0.4 + 9, y * 0.035 + s * 6.5); return C[i < 4.4 ? 4 : run > 0.62 ? 3 : X < w * 0.36 ? 1 : 2]; }
      const o = X - w, l = lick * (0.2 + 1.25 * Duo.nz(k * 9 + (dx > 0 ? 3 : 30), s * 3.4)) * (1.1 - 0.5 * k); if (o > l) return 0; const z = 0.7 - o / l * 0.75 + (n - 0.5) * 0.9; return z < 0.1 ? 0 : AF.tone(C, z * 0.9, x, y);
    });
  };

  // ================================================================ TWIN EMBERS: ONE CUT
  const TE = { run: -1.04, join: -0.78, up: -0.72, tall: -0.38, big: 2.9 };
  START.twinEmbers = (V, a, S, L) => {
    const u = a.target, D = dims(V, u), d = S.dir, hx = V.strikeAt(a).x, y = u.y, T1 = a.auS, far = T1 && T1.now ? T1.now.x : 2 * u.x - hx, G = S.G = { u, D, y, hx, far, st: document.createElement('canvas'), gx: hx - d * 30, gy: Math.min(y, a.actor.y) - 3 };
    if (T1) { T1.gone = 1e9; if (T1.fx) T1.fx.life = L + TE.run - T1.fx.t0; }          // (it doesn't blow away: it has one more thing to do)
    S.black = T => 0.62 * s01(F2(T, TE.join - 0.1, TE.tall)) * (1 - s01(F2(T, 0.4, 0.9))); S.dim = T => 0.84 * s01(F2(T, -1.2, -0.8)) * (1 - s01(F2(T, 0.5, 1))); S.on = T => s01(F2(T, -1.7, -1.3)) * (1 - s01(F2(T, 0.85, 1.25)));
    S.cam = [[-1.7, (hx + u.x) / 2, y - 44, 1.5], [TE.join, (hx * 2 + u.x) / 3, y - 40, 1.7], [TE.tall, (hx + u.x) / 2, y - 66, 1.42], [-0.1, (hx + u.x) / 2 + d * 4, y - 64, 1.5], [0.08, (hx + u.x) / 2 + d * 22, y - 58, 1.32, k => out(k)], [1.3, (hx + u.x) / 2 + d * 14, y - 60, 1.38]];
    kind('teRun', L, TE.run, TE.join + 0.24, { S, half: -1, hitBehind: u }); kind('teRun', L, TE.run, TE.join + 0.24, { S, half: 1 }); kind('teBlade', L, TE.join, 1.25, { S, a }); kind('teGiant', L, TE.up, 1.7, { S, a, hitBehind: rearOf(V) });
    const cx = G.gx + d * 12, rx = clamp((D.x - cx) * d + D.w + 26, 110, 236), cy = y - clamp(D.h * 0.44, 20, 58), K = G.disc = { cx, cy, rx, ry: clamp(rx * 0.25, (y - cy) + 7, 58), d };
    AF.put(V, { u, t0: L - 0.12, life: 1.1, over: true, back: (q, T) => { teDisc(q, K, T - 0.12, -1); AF.blast(q, 'teB', T, -1, { x: D.x + d * 10, y: cy, r: 58, dt: T - 0.12, a: d > 0 ? 0 : PI, wide: 1.4, floor: y + 5, life: 0.6, seed: 8 }); }, front: (q, T) => teDisc(q, K, T - 0.12, 1),
      floor: (q, T) => { const s = T - 0.12; if (s < 0) return; AF.scorch(q, D.x, y + 2, D.w + 26, s, 1, 5); AF.pool(q, D.x, y + 3, D.w + 70, 0.7 * AF.life(s, 0.05, 0.25, 0.95)); }, heat: T => (T < 0.12 ? 0 : 0.42 * AF.life(T - 0.12, 0.03, 0.3, 0.95)), light: { x: D.x, y: cy, r: 130, a: T => (T < 0.12 ? 0.1 : 0.6 * AF.life(T - 0.12, 0.03, 0.3, 0.95)) } });
    kind('teWound', L, 0, 0.95, { S, d }); AF.L.push({ x: G.gx, r: 170, t0: L + TE.up, t1: L + 1.2, a: T => 0.75 * s01(T / 0.3) * (1 - s01((T - 1.4) / 0.5)) });
    S.say = [[-1.6, 'auStand'], [TE.run - 0.02, 'auLeap'], [TE.join, () => { Sfx.play('afJoin'); shake(V, 3.4, -d, 0.24); }], [TE.up + 0.02, () => { Sfx.play('afGiant'); shake(V, 2.4, 0, 0.5, true); }], [0, () => { Sfx.play('afGiantCut'); shake(V, 8, d, 0.6); V.punch = { t0: V.F.t, amp: 0.06, x: D.x, y: cy }; }], [0.55, 'auGone']];
  };
  // it comes through them to him: a comet, its head the shape of a flame. half: -1 what's behind them, 1 in front
  FX_KINDS.teRun = function (q, e, u, dt, t) {
    const S = e.S, G = S.G, T = t - e.L, k = in2(F2(T, TE.run, TE.join)) * 0.5 + 0.5 * F2(T, TE.run, TE.join), B = bladeOf(S.v), ex = B ? (B[0] + B[2]) / 2 : G.hx, ey = B ? (B[1] + B[3]) / 2 : G.y - 34, y0 = G.y - 22, tail = Math.max(0, k - 0.74 * Math.min(1, k * 2) * (1 - F2(T, TE.join, TE.join + 0.22))), pts = []; if (k - tail < 0.03 || (T > TE.join + 0.2)) return;
    for (let i = 0; i <= 26; i++) { const s = lerp(tail, k, i / 26), x = lerp(G.far, ex, s), y = lerp(y0, ey, s ** 1.7) + 4 * Math.sin(s * 9), z = (x - G.D.x) * S.dir; pts.push([x, y, z > 0 ? -1 : 1]); } AF.swipe(q, 'teRun', T, pts, 17 * (1 - 0.7 * F2(T, TE.join, TE.join + 0.2)), { side: e.half, peak: 0.9, licks: 20, hot: -1, seed: 3 });
  };
  // his own blade, burning with the two of them in it
  FX_KINDS.teBlade = function (q, e, u, dt, t) { const B = bladeOf(e.S.v), T = t - e.L, k = out(dt / 0.1) * (1 - s01(F2(T, 0.5, 1.1))); if (!B || k < 0.05) return; const dx = B[2] - B[0], dy = B[3] - B[1]; bxBlaze(q, [[B[0] + dx * 0.1, B[1] + dy * 0.1, 3 * k + 1, B[0] + dx * 1.35, B[1] + dy * 1.35, 1.4, 0.95 * k]], Math.min(B[0], B[2]) - 26, Math.min(B[1], B[3]) - 40, Math.abs(dx) + 52, Math.abs(dy) + 60, 15 * k + 3, t, 9, { wisp: 0.7, c01: 0 }); };
  // the line it left in them
  FX_KINDS.teWound = function (q, e, u, dt) { const G = e.S.G, v = View.of(G.u); if (!v) return; AF.wound(q, v, (G.D.x - v.x) * (v.flip ? -1 : 1), -G.D.h * 0.44, 0, 0.8 * (1 - dt / 0.95), 4.5); };
  // the cut itself: one level blade of light, lying flat, that goes right round through them. dark inside, white along the edge that cuts, fire going up off it. side: -1 the far half of it, 1 the near half
  const teDisc = (q, K, T, side) => {
    const C = Duo.ramp(typeof rsWorn === 'function' && rsWorn() ? AF.RED : ['#1e0712', '#4e1018', '#8e2216', '#cc4a16', '#f48a24', '#ffc050', '#fff0ba']), to = T < 0 ? 0.6 * in2((T + 0.1) / 0.1) : 0.6 + 0.4 * out(T / 0.13), eat = F2(T, 0.2, 0.85), { cx, cy, rx, ry, d } = K; if (to < 0.03 || eat >= 1) return; const tall = 9 + 17 * out(T / 0.2), pop = 1 + 0.05 * out(T / 0.12);
    // how deep into the blade (X, Y) is: [pixels from the edge that cuts, how far across 0 .. 1, how far along 0 .. 1], or null
    const at = (x, y) => { const X = (x - cx) * d / (rx * pop), Y = (y - cy) / (ry * pop), r = Math.hypot(X, Y); if (r > 1 || r < 0.3) return null; const p = (172 - Math.atan2(Y, X) * 57.296) / 262; if (p < 0 || p > to) return null; const f = p / to, w = 0.58 * (f < 0.66 ? (f / 0.66) ** 0.85 : Math.pow(1 - (f - 0.66) / 0.34, 0.55 + 0.6 * s01(F2(T, 0.02, 0.14)))) * (1 - 0.5 * eat), i = 1 - r; return i > w ? null : [i * r / Math.hypot(X / rx, Y / ry), i / w, p]; };
    Duo.cel(q, 'teDisc' + side, T, T < 0.16 ? 60 : 24, cx - rx * 1.08, side < 0 ? cy - ry * 1.1 - tall : cy - 1, rx * 2.16, side < 0 ? ry * 1.1 + tall + 1 : ry * 1.1 + 3, (x, y, s) => {
      if (side < 0 ? y >= cy : y < cy) return 0; const e = at(x, y), nn = Duo.nz(x * 0.1 + 4, y * 0.13 + 9); if (eat > 0 && nn * 0.62 + 0.38 * F2((x - cx) * d, -rx, rx) < eat * 1.08) return 0;
      if (!e) { if (T < 0) return 0; const l = tall * (0.2 + 1.2 * Duo.nz(x * 0.07 + 8, s * 3)); for (let k = 3; k < l; k += 3) { const b = at(x, y + k); if (b && b[0] < 9) { if (k > l * Math.min(1, b[2] * 9, (to - b[2]) * 7)) return 0; const z = 0.66 - k / l * 0.6 + (Duo.nz(x * 0.14, y * 0.1 + s * 7) - 0.5) * 0.7; return z < 0.12 ? 0 : AF.tone(C, z * 0.86, x, y); } } return 0; }
      const [px, w, p] = e; if (px < 1.5) return C[6]; if (px < 3.2) return C[5]; if (w > 0.93) return C[3]; const st = Duo.nz(p * 26 - s * 3, w * 5 + 2), z = 0.62 - 0.62 * w + (st - 0.5) * 0.6 + (p > to - 0.1 ? 0.16 : 0); return C[clamp(1 + z * 4 | 0, 0, 4)];
    });
  };
  // HIM, MADE OF FIRE, eight times his size (in area), standing up behind him and doing what he does: his own drawing, looked up for each pixel through the wobble of a flame. His hair and his blade are the
  // brightest of it, his coat is nearly black, and fire goes up off everything he's made of
  FX_KINDS.teGiant = function (q, e, u, dt, t) {
    const S = e.S, G = S.G, a = e.a, V = View, v = S.v, T = t - e.L, A = v.art, gone = F2(T, 0.45, 1.3); if (gone >= 1) { e.life = dt; return; } const K = lerp(1, TE.big, back1(F2(T, TE.up, TE.tall)));          // (it swells out of him)
    const td = V.dispTime(a, t), p = Object.assign({}, poseAt(actionKeys(a), A.poses, A.rest, td)), tv = S.tv || (S.tv = { u: a.actor, art: A, x: 0, y: 0, lift: 0 }), st = S.gs || (S.gs = {}); tv.x = S.dir < 0 ? -G.gx : G.gx; const live = A.live ? A.live(tv, p, t, true, a) : null, key = live ? live.key : Object.values(p).map(n => Math.round(n * 6)).join();
    if (key !== S.key) {
      S.key = key; const keep = { x: v.x, y: v.y, lift: v.lift }; A.draw(p, st, { live }); Object.assign(v, keep);
      if (st.w) { const c = G.st; c.width = st.w; c.height = st.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); const I = g.getImageData(0, 0, st.w, st.h).data, N = S.N = new Float32Array(st.w * st.h), E = st.edge || (A.edge && A.edge(p)), k1 = st.sc || 1, up = st.edge ? Math.round((p.air || 0) * 0.8) : 0, ea = E && E[0], eb = E && E[E.length - 1], ex = E ? eb.x - ea.x : 0, ey = E ? eb.y - ea.y : 0, el = Math.max(1, Math.hypot(ex, ey)); const steel = i => { if (!E) return false; const X = (i % st.w) * k1 + st.ox - ea.x, Y = (i / st.w | 0) * k1 + st.oy + up - ea.y, m = (X * ex + Y * ey) / el; return m > 1 && m < el + 4 && Math.abs(X * ey - Y * ex) / el < 2.8 * Math.min(1, (el + 5 - m) / 8); }, tone = i => { const R = I[i * 4], g1 = I[i * 4 + 1], b = I[i * 4 + 2]; return [R, g1, b, (R * 0.4 + g1 * 0.42 + b * 0.18) / 255, I[i * 4 + 3] > 90]; }, skin = i => { const [R, g1, b, l, on] = tone(i); return on && l > 0.4 && R > g1 && g1 > b && R - b > 34 && R < g1 * 1.75; }; for (let i = 0; i < N.length; i++) if (I[i * 4 + 3] > 90) { const R = I[i * 4], g1 = I[i * 4 + 1], b = I[i * 4 + 2], l = (R * 0.4 + g1 * 0.42 + b * 0.18) / 255, sat = Math.max(R, g1, b) - Math.min(R, g1, b); N[i] = steel(i) ? 0.72 + 0.26 * l : R > 90 && R > g1 * 1.8 && R > b * 1.4 ? 0.34 + R / 255 * 0.2 : skin(i) ? 0.1 : l < 0.32 && i % st.w > 1 && (skin(i - 1) || skin(i - 2)) && (skin(i + 1) || skin(i + 2)) && i > st.w * 2 && (skin(i + st.w) || skin(i + 2 * st.w)) && !steel(i) ? 1 : sat < 80 && l > 0.42 ? 0.36 + ((l - 0.42) / 0.58) ** 1.5 * 0.5 : 0.13 + l * 0.6; } }
    }
    if (!S.N || !st.w) return; const N = S.N, w = st.w, h = st.h, sc = st.sc || 1, f = S.dir < 0 ? -1 : 1, bx = lerp(v.x, G.gx + (T > -0.1 ? 14 * out((T + 0.1) / 0.14) : 0) * f, F2(T, TE.up, TE.tall)), by = lerp(v.y, G.gy, F2(T, TE.up, TE.tall)), floor = G.gy + 3;
    const cell = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : N[j * w + i]), on = (x, y) => cell(((x - bx) * f / K - st.ox) / sc | 0, ((y - by) / K - st.oy) / sc | 0);
    const at = (x, y) => { const X = ((x - bx) * f / K - st.ox) / sc - 0.5, Y = ((y - by) / K - st.oy) / sc - 0.5, i = Math.floor(X), j = Math.floor(Y), a1 = X - i, b1 = Y - j, A0 = cell(i, j), B0 = cell(i + 1, j), C0 = cell(i, j + 1), D0 = cell(i + 1, j + 1), W = (A0 ? (1 - a1) * (1 - b1) : 0) + (B0 ? a1 * (1 - b1) : 0) + (C0 ? (1 - a1) * b1 : 0) + (D0 ? a1 * b1 : 0); return W < 0.5 ? 0 : (A0 * (1 - a1) * (1 - b1) + B0 * a1 * (1 - b1) + C0 * (1 - a1) * b1 + D0 * a1 * b1) / W; };
    const C = Duo.ramp(typeof rsWorn === 'function' && rsWorn() ? AF.RED : ['#22080c', '#54110f', '#8f240f', '#cc4a10', '#ee8420', '#ffbe4c', '#fff0ba']), HH = 190, x0 = G.gx - (f > 0 ? 150 : 200), y0 = floor - HH;
    Duo.cel(q, 'teGiant', T, Math.abs(T) < 0.14 || T < TE.tall ? 60 : 24, x0, y0, 350, HH, (x, y, s) => {
      const up = (floor - y) / 130, n1 = Duo.nz(x * 0.05 + 3, y * 0.05 + s * 2.4), n2 = Duo.nz(x * 0.13 + 40, y * 0.1 + s * 5), wx = x + (n1 - 0.5) * (2 + 6 * up) + (n2 - 0.5) * 2.5, wy = y + (n2 - 0.5) * 3;
      if (gone && n1 * 0.6 + 0.4 * F2((x - G.gx) * f, -70, 110) < gone * 1.12) return 0; const l = at(wx, wy);
      if (l) { const top = !at(wx, wy - 3), rim = !at(wx + 3 * f, wy), under = !at(wx, wy + 3), z = l + (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.1 + (l < 0.7 ? (top ? 0.24 : 0) + (rim ? 0.2 : 0) : 0) - (under ? 0.14 : 0); return AF.tone(C, clamp(z, 0.02, 0.97) * 0.95, x, y); }
      // the fire going up off it: look down for him, further where he's bright
      const len = (3 + 19 * Duo.nz(x * 0.09 + 9, s * 2.4 + y * 0.012)) * (1 + 0.8 * gone); for (let k = 3; k < len; k += 3) if (on(wx, wy + k)) { const z = 0.42 - k / len * 0.36 + (n2 - 0.5) * 0.36; return z < 0.12 ? 0 : AF.tone(C, z * 0.92, x, y); } return 0;
    });
  };

  // ================================================================ FURNACE HEART: IT SHUTS
  const FU = { plant: -1.28, slabs: -1.14, shut: -0.5, beats: [-0.36, -0.17], N: 9 }, ROCK = ['#0b070a', '#181015', '#291b1f', '#3e2a2a', '#5a3e38', '#7e5748', '#a87a62'];
  START.furnace = (V, a, S, L) => {
    const X = PairScene.S; if (!X || X.a !== a) return; const foes = V.F.living('enemy'), B = foes.map(u => [u, dims(V, u)]), x0 = Math.min(...B.map(([u, D]) => D.x - D.w)), x1 = Math.max(...B.map(([u, D]) => D.x + D.w)), ys = foes.map(u => u.y), d = S.dir, H0 = Math.max(...B.map(b => b[1].h)); const cx = (x0 + x1) / 2, R = clamp((x1 - x0) / 2 + 12, 56, 156), cy = (Math.min(...ys) + Math.max(...ys)) / 2 + 3, ry = Math.max(R * 0.2, (Math.max(...ys) - Math.min(...ys)) / 2 + 12), H = clamp(Math.max(R * 1.02, H0 + 34), 92, 176), D = a.fin.D.more, t0 = L - X.t0, c = V.F.t - X.t0 + 0.02;
    const G = S.G = { cx, cy, R, ry, H, at: Array.from({ length: FU.N }, (_, i) => FU.slabs + 0.05 * [4, 0, 6, 2, 8, 1, 5, 3, 7][i]) }, K = X.paths.actor, o = PairScene.posAt(a.actor, V.F.t), hy = o ? o.y : a.actor.y, hx = o ? o.x : a.actor.x, sx = d > 0 ? Math.max(46, Math.min(hx, cx - R - 44)) : Math.min(AW - 46, Math.max(hx, cx + R + 44)), home = K.filter(e => e[0] > FH.homeRun), z = Math.min(1.62, 600 / (2 * R + 190)), mid = (sx - d * 40 + cx + d * (R + 40)) / 2, P0 = X.P;
    // (the film goes on that much longer: his run home, the last shot and the end all come later)
    X.paths = Object.assign({}, X.paths, { actor: K.filter(e => e[0] < c).concat([[c, hx, hy, 'lin', 0, true], [t0 - 1.62, hx, hy, 'lin', 0, true], [t0 - 1.44, (hx + sx) / 2, hy, 'lin', hx === sx ? 8 : 24, true], [t0 + FU.plant, sx, hy, 'in', 0, true], [FH.homeRun + D, sx, hy, 'lin', 0, true]], home.map(e => [e[0] + D, ...e.slice(1)])) }); X.fin = null;
    X.P = Object.assign({}, P0, { finish: P0.finish + D, shots: P0.shots.filter(e => e[0] <= c).concat([[c + 0.05, () => [mid, cy - H * 0.42], z, 0.5, 0.01], [t0 + FU.shut - 0.04, () => [lerp(mid, cx, 0.4), cy - H * 0.4], z * 1.14, 0.3, 0.05], [t0 - 0.01, () => [lerp(mid, cx, 0.3), cy - H * 0.62], z * 0.84, 0.09, 0], [FH.homeRun + D, 'wide', 1.1, 0.5]]), slow: P0.slow.concat([[t0 - 0.06, 0.34, 0.34]]) });
    S.film = true; S.dim = T => 0.6 * s01(F2(T, -1.6, -1.1)) * (1 - s01(F2(T, 0.7, 1.2))) + 0.24 * s01(F2(T, FU.shut, FU.shut + 0.1)) * (1 - s01(F2(T, 0, 0.05)));
    const rear = rearOf(V), front = foes.reduce((m, u) => (!m || V.of(u).y > V.of(m).y ? u : m), null);
    kind('fuCol', L, 0, 1.2, { S, hitBehind: rear }); kind('fuShell', L, FU.slabs, 0.6, { S, side: -1, hitBehind: rear }); kind('fuShell', L, FU.slabs, 0.6, { S, side: 1 }); kind('fuBits', L, 0, 1.7, { S });
    if (FX_KINDS.auRift) Fx.kind('auRift', { x0: sx + d * 20, x1: cx - d * (R - 4), hx: sx + d * 20, y: hy + 3, W: 3, seed: 8, dir: d, t0: L + FU.plant, life: 2.1 });
    AF.put(V, { u: front, t0: L + FU.plant, life: 2.9, y: cy + ry, back: (q, T) => { const s = T + FU.plant, k = s < 0 ? 0.62 * s01(F2(s, FU.slabs, FU.slabs + 0.4)) * (1 - 0.7 * F2(s, FU.shut - 0.1, FU.shut)) : AF.life(s, 0.05, 0.35, 1.15); AF.ring(q, 'fuR', T, -1, { x: cx, y: cy, rx: R * 0.86, ry: ry * 0.86, h: s < 0 ? 44 : 78, k, taper: s < 0 ? 0.2 : -0.1, spin: 0.2, seed: 5 }); }, front: (q, T) => { const s = T + FU.plant; if (s < 0) return; AF.ring(q, 'fuR', T, 1, { x: cx, y: cy, rx: R * 0.92, ry, h: 62, k: AF.life(s, 0.05, 0.3, 1), near: 0.5, gaps: 0.2, taper: -0.1, spin: 0.2, seed: 5 }); },
      floor: (q, T) => { const s = T + FU.plant; AF.pool(q, cx, cy, R * 1.5, 0.8 * s01(F2(s, FU.slabs, FU.shut)) * (1 - s01(F2(s, 0.5, 1.3)))); if (s > 0) AF.scorch(q, cx, cy, R * 1.12, s, 1.6, 7, ry / R); }, light: { x: cx, y: cy - H * 0.4, r: R + 90, a: T => { const s = T + FU.plant; return s < 0 ? 0.4 * s01(F2(s, FU.slabs, FU.shut)) : AF.life(s, 0.03, 0.4, 1.2); } } });
    for (const [u] of B) AF.put(V, { u, t0: L, life: 1.3, heat: T => 1.05 * AF.life(T, 0.03, 0.4, 1.2) });
    S.say = [[-1.6, 'auLeap'], [FU.plant, () => { Sfx.play('afPlant'); shake(V, 3, d, 0.2, true); }], ...[0, 2, 4, 6, 8].map((i, j) => [FU.slabs + i * 0.05, () => { Sfx.play('afSlab', 0, { k: 0.86 + 0.07 * j }); shake(V, 1.5 + 0.2 * j, 0, 0.12, true); }]), [FU.shut, () => { Sfx.play('afShut'); shake(V, 6, 0, 0.3, true); }], ...FU.beats.map(b => [b, () => { Sfx.play('afBeat'); shake(V, 2, 0, 0.12, true); }]), [0, () => { Sfx.play('fuBurst'); shake(V, 11, 0, 0.75, true); }], [0.7, 'afFall']];
  };
  const beatOf = T => FU.beats.reduce((n, b) => Math.max(n, T < b ? 0 : Math.exp(-(T - b) * 13)), 0);
  // THE FURNACE: slabs of rock in a ring round them, one body of it seen as the ring it is. side: -1 the far half (its insides, lit), 1 the near half (its backs, black, with the fire showing between them)
  FX_KINDS.fuShell = function (q, e, u, dt, t) {
    const S = e.S, G = S.G, T = t - e.L, sd = e.side, N = FU.N, nr = sd > 0, go = T < 0 ? 0 : out(T / 0.42), burn = F2(T, 0.1, 0.5), C = Duo.ramp(AF.pal()), K = Duo.ramp(ROCK); if (T > 0.5) return;
    const op = T < FU.shut - 0.13 ? 1 - 0.18 * s01(F2(T, FU.slabs, FU.shut - 0.13)) : T < FU.shut ? 0.82 * (1 - in2(F2(T, FU.shut - 0.13, FU.shut))) : T < 0 ? 0 : 1.5 * out(T / 0.2), bt = beatOf(T), hot = T < FU.shut ? 0.5 : T < 0 ? 0.42 + 0.58 * bt + 0.3 * F2(T, -0.12, 0) : 1, swell = (1 + 0.045 * bt) * (1 + 0.42 * go), H = G.H * (1 + 0.03 * bt) * (1 + 0.2 * go), g = G.at.map(b => { const k = back1((T - b) / 0.2); return T < b ? 0 : k; });
    Duo.cel(q, 'fuShell' + sd, T, T > -0.66 ? 60 : 30, G.cx - G.R * 2.5, G.cy - H * 1.2 - G.ry - 4, G.R * 5, H * 1.2 + G.ry * 3.2 + 6, (x, y) => {
      const X = x + 0.5 - G.cx, V0 = G.cy - y; let v = V0, w = 1, u1 = 0, cs = 0; for (let k = 0; k < 2; k++) { const f = clamp(v / H, 0, 1.2), wc = G.R * Math.sqrt(Math.max(0, 1 - Math.pow(f, 2.3))), wo = G.R * (1 + 0.42 * f); w = (wc + (wo - wc) * op) * swell; if (w < 1) return 0; u1 = X / w; if (u1 <= -1 || u1 >= 1) return 0; cs = Math.sqrt(1 - u1 * u1); v = V0 + sd * G.ry * (w / G.R) * cs * 0.96; } if (v < 0) return 0;
      const f = v / H, A = nr ? Duo.asin(u1) : 3.1416 - Duo.asin(u1), aa = ((A / TAU + 1.03) % 1) * N, i = Math.min(N - 1, aa | 0), fr = aa - i - 0.5, gi = g[i]; if (gi <= 0) return 0; const top = gi * (0.88 + 0.12 * (op ? hash2(i, 3, 9) : 1)); if (f > top) return 0;
      const n1 = Duo.nz(aa * 3.1 + 5, v * 0.055), n2 = Duo.nz(x * 0.16 + i * 9, y * 0.16), taper = Math.sqrt(Math.max(0, 1 - Math.pow(f / top, 2.4))), o1 = Math.min(1, op), half = 0.5 * (o1 * taper + (1 - o1)) * (1 - 0.3 * go), sm = (half - Math.abs(fr)) * w * 6.283 / N * Math.max(0.35, cs) + (n1 - 0.5) * 3;          // (sm: how far from the slab's own edge, in pixels)
      if (burn > 0 && n2 * 0.36 + n1 * 0.64 < burn * 1.06) return 0;
      const gap = 1.1 + 2.6 * bt + (T < 0 && T > FU.shut ? 1.6 * F2(T, -0.12, 0) : 0); if (sm < 0) { if (op > 0.05) return 0; return C[clamp(3 + hot * 3.4 | 0, 3, 6)]; } if (op < 0.05 && sm < gap) return C[clamp(2 + hot * 4 | 0, 2, 6)];
      if (!nr) { const z = 0.16 + 0.5 * (1 - f) + (n1 - 0.5) * 0.5 + (n2 - 0.5) * 0.22 + (sm < 1.6 ? 0.16 : 0); return z < 0.22 ? K[z < 0.1 ? 0 : 1] : AF.tone(C, z * 0.78, x, y); }          // (the insides: rock with the fire on it)
      const cr = Math.abs(Duo.nz(aa * 2.6 + 30, v * 0.05 + i * 4) - 0.5) * 2; if (cr < (0.05 + 0.1 * bt) * hot * (1.15 - f * 0.5)) return C[clamp(1 + hot * 4.4 * (1 - cr * 5) | 0, 1, 6)];
      const lit = 0.3 - 0.34 * u1 + 0.24 * f + (Math.floor(n1 * 4) / 4 - 0.4) * 0.55 + (n2 - 0.5) * 0.2 - Math.abs(fr) * 0.24; if (T > 0 && sm < 2.6) return C[sm < 1.3 ? 5 : 4]; if (sm < 2.4 && fr < 0) return K[clamp(2 + lit * 7 | 0, 2, 6)]; if (sm < gap + 3 && hot > 0.6) return C[2]; return K[clamp(lit * 6.4 | 0, 0, 5)];
    }, { ph: nr ? 0 : 0.5 });
  };
  // the breath that comes out of it: one column of fire to the top of the picture, wide as the furnace, brightest in threads down its middle
  FX_KINDS.fuCol = function (q, e, u, dt) {
    const G = e.S.G, T = dt, C = Duo.ramp(AF.pal()), k = out(T / 0.07), die = F2(T, 0.34, 1.15), W = G.R * (0.4 + 0.42 * k) * (1 - 0.45 * die), y0 = G.cy + G.ry * 0.5; if (die >= 1) return; const top = (y0 + 12) * out(T / 0.1);
    Duo.cel(q, 'fuCol', T, T < 0.14 ? 60 : 24, G.cx - W * 1.7, y0 - top, W * 3.4, top, (x, y, s) => {
      const v = y0 - y, sw = (Duo.nz(v * 0.022 + 4, s * 2.2 - v * 0.004) - 0.5) * 22 * Math.min(1, v / 80), X = (x + 0.5 - G.cx - sw) / (W * (1 + 0.24 * Math.exp(-v / 22) + v * 0.0011)), a = Math.abs(X); if (a > 1.25) return 0; const n1 = Duo.nz(X * 3.2 + 8, v * 0.02 - s * 6.5), n2 = Duo.nz(X * 9 + 3, v * 0.045 - s * 11), z = 1.02 - 0.92 * a ** 1.7 + (n1 - 0.5) * 1.05 + (n2 - 0.5) * 0.6 - die * 0.8 - Math.max(0, v - top + 30) * 0.02; if (z < 0.1 || (die > 0 && n1 * 0.6 + n2 * 0.4 < die * 0.9 - 0.14)) return 0; return AF.tone(C, z * 0.84, x, y);
    });
  };
  FX_KINDS.fuBits = function (q, e, u, dt) { const G = e.S.G; Duo.debris(q, G.cx, G.cy, dt, ROCK.slice(0, 6), { n: 24, spread: G.R * 2.3, h: G.H * 1.3, size: 11, seed: 4, stay: 0.5 }); FX_KINDS.afEmbers(q, { x: G.cx, y: G.cy + 6, w: G.R * 2.6, h: 170, n: 60, late: 0.7, seed: 8 }, u, dt - 0.25); };

  // ================================================================ TWIN EMBERS, THE LEAP
  // The one made of fire leaps over all of them (js/ash-again-ult.js, TWT: 2.14 to 2.62 s). The camera goes with him, wide enough to hold the whole leap; it used to stay on Ash, and the leap was out of the picture
  const twins = a => !!(a && a.id === 'twinEmbers' && a.actor && a.actor.kind === 'hero');
  const pan0 = HeroFx.panAt; HeroFx.panAt = function (a) { const p = pan0.apply(this, arguments); return twins(a) ? Math.min(p, 2.12) : p; };
  const cam0 = HeroFx.camera; HeroFx.camera = function (t, V) { const r = cam0.apply(this, arguments), U = this.ult; if (!r || !U || !twins(U.a)) return r; const s = t - U.a.t0, w = s01((s - 2.1) / 0.16) * (1 - s01((s - 2.66) / 0.4)) * this.cut(t); r.z = lerp(r.z, Math.min(r.z, 1.22), w); r.y -= 26 * w; return r; };

  // ================================================================ HEARTHGUARD, WHERE THE RING IS
  // on him and his sword, where it happens: on the one he guards it covered her. (The extra hit then has the enemies' own place)
  const at0 = View.contactAt; View.contactAt = function (a) { if (a && a.id === 'hearthguard' && a.actor.kind === 'hero' && (!a.fin || a.turnAt)) { const v = this.of(a.actor), d = this.dirOf(a.actor); return { x: Math.round((v ? v.x : a.actor.x) + d * 9), y: a.actor.y - 27 }; } return at0.apply(this, arguments); };
})();
