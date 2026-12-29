'use strict';
// THE FOLLOW-UPS (2026-12-29, the user: "spruce up the ... follow up attacks to look sicknasty", "followups can be cool but quick, neither require presses"). What they do and when they
// land is in js/engine.js (FOLLOW, fuJobs) and hasn't changed. js/followfx.js still does the counting, the numbers, the bench, the freeze on the last blow. This is what's seen of them.
// Each is one move and one shape:
//   Cut In (Simon)         a somersault up over them, and straight down: one line from the sky to the floor, that opens
//   Second Blade (Simon)   he's already behind them, putting his sword away. The cut goes all the way round them, late
//   Fan the Flames (Ash)   in low, and the swing pulls the fire on them up into an open fan. He backflips home
//   Cover Fire, Open Shot (Tess)   she comes out to where the fight is. Three shots in turn: head down over everybody, and all the leaves come round after it; straight up, and a plant opens where it
//                          lands; along the floor on one knee, and the grass gets up behind it. From the bench: straight through, in a twist of green
//   Loose Magic (Sophie)   she kicks the Echo at them, and it turns into what it's made of: ice, lightning, water, rock, wind
//   Answering Light (Celestia)   the small light goes up and opens into three, and their beams swing in and meet on them
// ?simon=old, ?ash=old, ?tess=old, ?sophie=old, ?celestia=old show the ones from before.
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  fkUp(S, t) { S.swish(t, { dur: 0.3, f0: 700, fp: 5200, f1: 2600, q: 1, gain: 0.17, peak: 0.55 }); S.ring(t + 0.24, { f: 1760, dur: 0.5, gain: 0.03, parts: [1, 2.76, 5.4], air: 0.8 }); },
  fkDrop(S, t) { S.swish(t, { dur: 0.13, f0: 7800, fp: 5200, f1: 700, q: 0.9, gain: 0.26, peak: 0.6 }); },
  fkSlit(S, t) { S.burst(t, { dur: 0.03, f: 6200, type: 'highpass', gain: 0.24 }); S.thump(t, { f0: 210, f1: 36, dur: 0.32, gain: 0.5 }); S.scrape(t, { dur: 0.16, f0: 2600, f1: 900, q: 8, gain: 0.08, flutter: 60, peak: 0.1 }); [0, 7, 12].forEach((m, i) => S.ring(t + 0.02 * i, { f: sfxNote(988, m), dur: 0.8, gain: 0.034, parts: [1, 2.76, 5.4], air: 0.8 })); },
  fkMark(S, t) { S.burst(t, { dur: 0.018, f: 3400, q: 2, gain: 0.24 }); S.tone(t, 0.09, { type: 'triangle', f0: 1568, f1: 1568, gain: 0.07, attack: 0.002 }); S.ring(t + 0.05, { f: 2093, dur: 0.9, gain: 0.05, parts: [1, 2.01, 3], air: 0.8 }); },
  fkGone(S, t) { S.swish(t, { dur: 0.17, f0: 2400, fp: 8400, f1: 5200, q: 1.4, gain: 0.19, peak: 0.3, pan: 0.6 }); },
  fkSheath(S, t) { S.scrape(t, { dur: 0.2, f0: 1500, f1: 3600, q: 9, gain: 0.07, flutter: 70, peak: 0.8 }); S.burst(t + 0.2, { dur: 0.016, f: 2900, q: 1.6, gain: 0.3 }); S.ring(t + 0.2, { f: 2637, dur: 0.3, gain: 0.022, parts: [1, 2.76], air: 0.6 }); },
  fkRound(S, t) { S.swish(t, { dur: 0.32, f0: 3000, fp: 9000, f1: 1400, q: 1.2, gain: 0.26, peak: 0.12 }); S.thump(t + 0.01, { f0: 180, f1: 42, dur: 0.28, gain: 0.44 }); [0, 3, 10].forEach((m, i) => S.ring(t + 0.03 * i, { f: sfxNote(740, m), dur: 1, gain: 0.036, parts: [1, 2.76, 5.4], air: 0.8 })); },
  fkFan(S, t) { S.swish(t, { dur: 0.34, f0: 240, fp: 1500, f1: 700, q: 0.6, gain: 0.34, peak: 0.35 }); S.noise(t + 0.04, 0.62, { filter: 'bandpass', f0: 380, f1: 1700, q: 0.5, gain: 0.3, attack: 0.04 }); S.thump(t + 0.06, { f0: 130, f1: 34, dur: 0.4, gain: 0.52 }); for (let i = 0; i < 7; i++) S.burst(t + 0.14 + 0.055 * i, { dur: 0.012, f: 2100 + 700 * (i % 3), q: 2, gain: 0.08 }); },
  // -- her three shots: it bends, it drops, it skims
  fkBend(S, t) { S.pluck ? S.burst(t, { dur: 0.02, f: 700, q: 2, gain: 0.3 }) : S.burst(t, { dur: 0.02, f: 700, q: 2, gain: 0.3 }); S.swish(t, { dur: 0.2, f0: 1200, fp: 5400, f1: 1900, q: 1.3, gain: 0.22, peak: 0.7, pan: 0.7 }); S.tone(t, 0.12, { type: 'triangle', f0: 330, f1: 150, gain: 0.08, attack: 0.002 }); },
  fkFall(S, t) { S.burst(t, { dur: 0.02, f: 900, q: 2, gain: 0.3 }); S.tone(t, 0.16, { type: 'sine', f0: 2300, f1: 700, gain: 0.05, attack: 0.01 }); S.swish(t, { dur: 0.17, f0: 5600, fp: 3000, f1: 800, q: 1.1, gain: 0.22, peak: 0.8 }); },
  fkSkim(S, t) { S.burst(t, { dur: 0.02, f: 560, q: 2, gain: 0.3 }); S.scrape(t, { dur: 0.17, f0: 300, f1: 1300, q: 3, gain: 0.16, flutter: 90, peak: 0.8 }); S.noise(t, 0.2, { filter: 'bandpass', f0: 900, f1: 2600, q: 0.7, gain: 0.14, attack: 0.02 }); },
  fkThrough(S, t, big) { S.burst(t, { dur: 0.024, f: 1700, q: 0.8, gain: 0.36 }); S.thump(t, { f0: 240, f1: 52, dur: big ? 0.36 : 0.22, gain: big ? 0.56 : 0.4 }); S.swish(t + 0.01, { dur: big ? 0.5 : 0.34, f0: 2800, fp: 4600, f1: 500, q: 0.6, gain: big ? 0.27 : 0.2, peak: 0.08 }); if (big) S.ring(t, { f: 1318, dur: 0.6, gain: 0.05, parts: [1, 2.4, 4.1], air: 0.7 }); },
  fkLeaves(S, t) { S.noise(t, 0.46, { filter: 'bandpass', f0: 2400, f1: 5200, q: 0.8, gain: 0.17, attack: 0.02 }); for (let i = 0; i < 6; i++) S.burst(t + 0.03 + 0.05 * i, { dur: 0.016, f: 3000 + 900 * (i % 3), q: 1.6, gain: 0.07 }); },
  // -- her foot meeting it, and what it turns into
  fkKick(S, t) { S.burst(t, { dur: 0.022, f: 1100, q: 1, gain: 0.34 }); S.tone(t, 0.12, { type: 'sine', f0: 420, f1: 1250, gain: 0.12, attack: 0.003 }); S.thump(t, { f0: 260, f1: 110, dur: 0.09, gain: 0.26 }); S.swish(t + 0.01, { dur: 0.22, f0: 900, fp: 4200, f1: 2800, q: 1, gain: 0.16, peak: 0.6, pan: 0.5 }); },
  fkFrost(S, t) { S.burst(t, { dur: 0.03, f: 5200, type: 'highpass', gain: 0.24 }); S.thump(t, { f0: 180, f1: 60, dur: 0.16, gain: 0.36 }); for (let i = 0; i < 6; i++) S.ring(t + 0.018 * i, { f: sfxNote(1568, [0, 7, 3, 12, 10, 19][i]), dur: 0.5, gain: 0.03, parts: [1, 2.9, 6.1], air: 0.9 }); },
  fkStorm(S, t) { S.burst(t, { dur: 0.05, f: 3200, q: 0.4, gain: 0.44 }); S.scrape(t, { dur: 0.28, f0: 1900, f1: 260, q: 2, gain: 0.24, flutter: 120, peak: 0.05 }); S.thump(t + 0.02, { f0: 110, f1: 30, dur: 0.5, gain: 0.5 }); },
  fkWater(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 500, f1: 2300, q: 0.7, gain: 0.3, attack: 0.02 }); S.thump(t, { f0: 150, f1: 60, dur: 0.2, gain: 0.34 }); for (let i = 0; i < 6; i++) S.tone(t + 0.08 + 0.05 * i, 0.06, { type: 'sine', f0: 380 + 120 * (i % 4), f1: 900 + 160 * (i % 3), gain: 0.045, attack: 0.004 }); },
  fkEarth(S, t) { S.thump(t, { f0: 120, f1: 28, dur: 0.46, gain: 0.62 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 900, f1: 240, gain: 0.34, attack: 0.005 }); for (let i = 0; i < 6; i++) S.burst(t + 0.03 + 0.05 * i, { dur: 0.026, f: 380 + 190 * (i % 3), q: 1.6, gain: 0.18 }); },
  fkWind(S, t) { S.swish(t, { dur: 0.6, f0: 500, fp: 2600, f1: 900, q: 1.6, gain: 0.26, peak: 0.3, pan: -0.6 }); S.swish(t + 0.12, { dur: 0.5, f0: 700, fp: 3400, f1: 1100, q: 1.6, gain: 0.2, peak: 0.4, pan: 0.6 }); S.thump(t, { f0: 170, f1: 70, dur: 0.18, gain: 0.3 }); },
  fkWisp(S, t) { S.thump(t, { f0: 200, f1: 64, dur: 0.2, gain: 0.36 }); [0, 5, 9, 14].forEach((m, i) => S.ring(t + 0.03 * i, { f: sfxNote(1047, m), dur: 0.7, gain: 0.034, parts: [1, 2.01, 3.4], air: 0.9 })); },
  // -- the small light opening into three, and the three of them meeting
  fkStars(S, t) { [0, 4, 7].forEach((m, i) => S.ring(t + 0.045 * i, { f: sfxNote(1318, m), dur: 0.7, gain: 0.04, parts: [1, 2.01, 3.02], air: 0.9 })); S.swish(t, { dur: 0.3, f0: 1200, fp: 3400, f1: 2400, q: 0.8, gain: 0.07, peak: 0.8 }); },
  fkMeet(S, t) { S.thump(t, { f0: 150, f1: 44, dur: 0.34, gain: 0.42 }); S.burst(t, { dur: 0.03, f: 2400, q: 0.6, gain: 0.18 }); [0, 7, 12, 16, 19].forEach((m, i) => S.ring(t + 0.012 * i, { f: sfxNote(659, m), dur: 1.3, gain: 0.04, parts: [1, 2.01, 3.02, 4.2], air: 0.9 })); },
});

if (typeof document !== 'undefined' && typeof FollowFx !== 'undefined' && typeof PtK !== 'undefined' && typeof CeL !== 'undefined') (function followUps() {
  const { s01, out } = SiL, VIO = SiL.V, off = k => (k === 'mage' ? typeof So === 'undefined' || So.OLD : k === 'hero' ? /[?&]ash=old\b/.test(location.search) : PtK.old(k)), calm = () => Settings.motion === 'reduced', in2 = u => clamp(u, 0, 1) ** 2;
  // the layers of one: floor, back (behind them), front (over everybody). f(q, seconds since t0)
  FX_KINDS.fkKit = (q, e, u, dt) => e.f(q, dt); FX_KINDS.fkFloor = (q, e, u, dt) => e.f(q, dt); FX_FLOOR.add('fkFloor');
  const play = (V, t0, life, o) => { if (o.floor) Fx.kind('fkFloor', { f: o.floor, t0, life }); if (o.back) Fx.kind('fkKit', { f: o.back, hitBehind: o.u, t0, life }); if (o.front) Fx.kind('fkKit', { f: o.front, t0, life }); };
  const say = (V, n, T, ...a) => Sfx.play(n, Math.max(0, T - V.F.t), ...a), lit = (V, x, y, r, col, a, t0, life) => V.lights.push({ x, y, r, col, a, t0, life });
  const jolt = (V, T, amp, dir, len = 0.24, o = {}) => { if (!calm()) V.shake = Object.assign({ t0: T, amp, dir, len }, o); }, zoom = (V, T, amp, x, y) => { if (!calm()) V.punch = { t0: T, amp, x, y }; };
  // where somebody is and how big: the middle of the body, the height, a size to draw by (1: about as tall as one of the party)
  const about = (V, u) => { const v = V.of(u), c = SigFx.body(V, u), h = clamp(v && v.art && v.art.tall || 50, 36, 150); return { v, x: c.x, y: c.y, fy: v ? v.y : u.y, h, k: clamp(h / 50, 1, 1.9), w: clamp((v && v.art && v.art.hitX || 6) + 30, 32, 60) }; };
  // THE CAMERA comes in for each of them (there was none before: whoever followed up was forty pixels tall, and up at the back of the stage the lens had them blurred). In by the wind-up, on the two of
  // them, past them as it lands, and gently out. x: where the one who does it will be. The enemy stands a little past the middle, clear of the names and HP. Not while an enemy is acting
  FollowFx.shots = []; const look = (V, t0, t1, u, x, o = {}) => { const dir = V.dirOf(o.from || { side: 'hero' }) || 1, A = about(V, u), d = Math.max(40, Math.abs(A.x - x)), xs = o.xs || [A.x], far = Math.max(...xs.map(q => (q - A.x) * dir), 0), z = clamp(Math.min(AW * 0.5 / (d + far), 250 / (A.h + (o.over || 46))), 1.2, o.max || 2); FollowFx.shots = FollowFx.shots.filter(q => q.F === V.F && V.F.t < q.t1 + 0.5).concat({ F: V.F, t0, t1, z, x: A.x + dir * far * 0.5 - dir * 0.11 * AW / z, y: A.fy - (o.feet || 88) / z }); };
  const shotK = (V, t) => { let m = 0; const L = FollowFx.shots, a = V.F && V.F.act, foe = a && a.actor && a.actor.side === 'enemy'; for (const S of L) { if (S.F !== V.F || t < S.t0 || t > S.t1 + 0.34) { S.k = 0; continue; } if (foe && S.let == null) S.let = t; S.k = s01((t - S.t0) / 0.2) * (1 - s01((t - S.t1) / 0.34)) * (S.let == null ? 1 : 1 - s01((t - S.let) / 0.18)); m = Math.max(m, S.k); } return m; };
  const cam0 = View.camera; View.camera = function (t) { let c = cam0.apply(this, arguments); if (!FollowFx.shots.length || calm() || !shotK(this, t)) return c; for (const S of FollowFx.shots) if (S.k > 0) { const pn = this.punch, p = pn && t >= pn.t0 && t < pn.t0 + 0.6 ? pn.amp * Math.exp(-(t - pn.t0) * 7) : 0; c = { x: lerp(c.x, S.x, S.k), y: lerp(c.y, S.y, S.k), z: lerp(c.z, S.z * (1 + p), S.k) }; } const hw = AW / 2 / c.z, hh = AH / 2 / c.z, m = LPAD / APX; return { z: c.z, x: clamp(c.x, hw - m, AW - hw + m), y: clamp(c.y, hh - m, AH - hh + m) }; };
  const sh0 = View.sharpK; View.sharpK = function (t) { return sh0.apply(this, arguments) * (1 - 0.92 * shotK(this, t)); };
  // a body turned over: a reaction can have roll(u, r) (degrees) and air (how far up its poses were drawn)
  const ra0 = View.reactAt; View.reactAt = function (v, t) { const r = ra0.apply(this, arguments), R = v.react && this.reactOf(v, v.react.kind); if (R && R.fk && r && r.p) { const u = clamp((t - v.react.t0) / R.life, 0, 1); if (r.p.air) r.dy += r.p.air; r.p = Object.assign({}, r.p); if (R.roll) { r.p.roll = R.roll(u, v.react) % 360; r.p.piv = R.piv || 24; } if (R.spin) r.p.tn = R.spin(u, v.react) % 360; } return r; };
  const TINT = { duelist: () => VIO, hero: () => AF.pal(), archer: () => TeL.L, mage: e => (e.el && typeof MFX_LIT !== 'undefined' && MFX_LIT[e.el] && FollowFx.ramp ? FollowFx.ramp(e.el) : CeL.G), healer: () => CeL.G }, land0 = FollowFx.land;
  FollowFx.land = function (V, e, at, dir, kind, amp) {
    const k = e.from && e.from.kind, had = new Set(Fx.list), r = land0.call(this, V, e, at, dir, k && !off(k) ? 'clean' : kind, k && !off(k) ? Math.max(7, amp || 0) : amp); if (!e.crit || !TINT[k] || off(k)) return r; Fx.list = Fx.list.filter(q => had.has(q) || q.type !== 'star'); const c = SigFx.body(V, e.unit), R = TINT[k](e);
    play(V, at, 0.26, { front: (q, T) => CeL.sheet(q, B => { const u = 1 - T / 0.26; B.star(c.x, c.y, 46, u, R, { a: 50 * T, tall: 1.4 }); B.star(c.x, c.y, 22, u, R, { a: 45 - 80 * T }); }) }); zoom(V, at, 0.13, c.x, c.y); return r;
  };
  const bez = (a, b, c, u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]];

  // ---------------------------------------------------------------- SIMON
  if (!off('duelist') && typeof SiM !== 'undefined') {
    const CI = FOLLOW.cutIn, SB = FOLLOW.secondBlade, H2 = { off: 0.13, top: 0.36, drop: 0.43 }, UP = 0.13, TOP = 0.36, DROP = 0.43, OFF = 0.72, HOME = 1.0, HI = 40, tidy = (R, roll) => Object.assign(R, { fk: true, roll });
    // the jumps he had, turned right over: up in a somersault, and home in another
    for (let n = 1; n <= 5; n++) for (const m of ['', 'M']) {
      const R = ART.duelist.react['fuCut' + m + n]; if (!R || R.fk) continue; const life = R.life, d = q => { let r = 360 * SiL.s01((q - UP - 0.01) / (TOP - UP - 0.02)); for (let i = 0; i < n - 1; i++) { const s = q - CI.hit - i * CI.link; r += 360 * SiL.s01((s - H2.off) / (H2.top - H2.off)); } const s = q - CI.hit - (n - 1) * CI.link; return r - 360 * SiL.s01((s - (OFF - CI.hit)) / (HOME - OFF)); };
      ART.duelist.react['fuCut' + m + n] = Object.assign({}, R, { roll: u => { const r = d(u * life) % 360; return r; }, piv: 24, fkRoll: true });
    }
    // (js/followfx.js already sets these down by their air, so only the turn is added here)
    const ra = View.reactAt; View.reactAt = function (v, t) { const r = ra.apply(this, arguments), R = v.react && this.reactOf(v, v.react.kind); if (R && R.fkRoll && r && r.p) { r.p = Object.assign({}, r.p); r.p.roll = R.roll(clamp((t - v.react.t0) / R.life, 0, 1), v.react); r.p.piv = R.piv; } return r; };
    SiM.P({
      fkSi1: { from: 'gl', adv: 0, ff: 12, fb: -15, fby: 6, drop: 10, lean: 10, tip: 4, rEx: -7, rEy: -17, rHx: -15, rHy: -14, wa: 178, lEx: 7, lEy: -18, lHx: 13, lHy: -16, wk: 0 },
      fkSi2: { from: 'tgSiL', ff: 13, fb: -9, drop: 11, lean: 4, tip: 8, rEx: 7, rEy: -17, rHx: 15, rHy: -16, wa: -4, lEx: -6, lEy: -17, lHx: -12, lHy: -14 },
      fkSi3: { from: 'idle', adv: 0, ff: 3, fb: -4, drop: 0, lean: -1, tip: 7, rEx: 5, rEy: -18, rHx: 10, rHy: -17, wa: 30, lEx: 4, lEy: -17, lHx: 6, lHy: -15, wk: 0 },
      fkSi4: { from: 'fkSi3', rHx: 5, rHy: -14, rEx: 4, wa: 64, lHx: 1, lHy: -12, tip: 11 },
    });
    // where he is over them as he goes: what the line he leaves in the air is made of
    const trail = (s, R, r, t0, T, len = 0.12) => { const P = []; for (let i = 0; i <= 14; i++) { const q = T - len * (1 - i / 14); if (q < 0) continue; const u = clamp(q / R.life, 0, 1); P.push([s.u.x + R.dx(u, r), s.u.y - R.dz(u, r) + R.dy(u, r) - 24, 1]); } return P; };
    FollowFx.cutIn = function (V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return; const i = e.link || 0, dir = V.dirOf(e.from), A = about(V, e.unit), up = Math.max(8, tv.y - A.y + 5), X = A.x - dir * 6, at = t0 + CI.hit, G = e.gold ? SiL.G : VIO;
      if (e.again) { slit(V, A, at, 24 * dir, 0.8, VIO, dir); say(V, 'fkSlit', at); this.land(V, e, at, dir, 'clean', 7); return; }
      if (!i) {
        const P = (e.path || [e.unit]).slice(0, 5).map(u => { const v = V.of(u) || tv, b = SigFx.body(V, u); return { dist: b.x - dir * 6 - s.x, up: Math.max(8, v.y - b.y + 5), z: s.y - (v.y + 2) }; }), end = (P.length - 1) * CI.link; s.react = { kind: 'fuCut' + P.length, t0, P, n: P.length };
        look(V, t0 + 0.08, t0 + CI.hit + end + 0.3, e.unit, A.x - dir * 50, { xs: (e.path || [e.unit]).map(u => SigFx.body(V, u).x), over: 84 }); const R = V.reactOf(s, s.react.kind), r = s.react; say(V, 'skate', t0 + 0.05); say(V, 'step', t0 + end + HOME);
        play(V, t0, end + HOME + 0.12, { front: (q, T) => { const H = CI.hit + end, fly = T < CI.hit ? T > UP : T < H ? (T - CI.hit) % CI.link > H2.off : T > OFF + end; if (!fly && !(T > HOME + end)) return; const P2 = trail(s, R, r, t0, Math.min(T, HOME + end), 0.15); if (P2.length > 4) CeL.sheet(q, B => B.band(P2, 3.2, VIO, { flat: true, sheer: 0.1, peak: 0.9, k: T > HOME + end ? 1 - (T - HOME - end) / 0.12 : 0.9 })); },
          floor: (q, T) => CeL.sheet(q, B => { B.spray(s.u.x, s.u.y + 1, -dir, T - UP, 8, VIO, { life: 0.34, far: 70, up: 34 }); B.spray(s.u.x, s.u.y + 1, -dir, T - end - HOME, 6, VIO, { life: 0.3, far: 50, up: 26, seed: 3 }); }) });
      }
      const end = t0 + (e.end || 0) - (e.at || 0), last = !e.path || i === e.path.length - 1, hy = tv.y + 2 - up - 34, tp = at - (CI.hit - TOP), top = tv.y + Math.min(0, tv.lift || 0) - A.h - 6; if (e.unmask && s.react && s.react.n) s.react.kind = 'fuCutM' + s.react.n;
      tv.tagOff = [at - 0.3, at + 0.22]; say(V, 'fkUp', i ? at - CI.link + H2.off : t0 + UP); say(V, 'fkDrop', at - (CI.hit - DROP)); say(V, 'fkSlit', at); if (last) say(V, 'whoosh', at + OFF - CI.hit);
      // up there: the point of it catches the light. Then he's the line
      play(V, tp - 0.03, CI.hit - TOP + 0.03, { front: (q, T) => CeL.sheet(q, B => { const u = T / 0.17; B.star(X + dir * 3, hy - 32, 24, Math.sin(Math.PI * clamp(u * 1.25, 0, 1)), VIO, { a: 45 * (1 - u), tall: 1.5 }); if (T > 0.06) B.needle(X + dir * 5, hy - 40 - 50 * u, X + dir * 5, tv.y + 2, 0.7 + 0.7 * u, VIO, { v: 0.4 + 0.5 * u, dark: 0 }); }) });
      slit(V, A, at, 0, 1, VIO, dir); lit(V, A.x, A.y, 60, [180, 130, 255], 0.3, at, 0.26); zoom(V, at, 0.12, A.x, A.y); jolt(V, at, 5, 0, 0.3, { down: true }); this.land(V, e, at, dir, 'clean', 7);
      if (e.gold) { mark(V, tv.x, top - 16, at + 0.08); V.num(e.unit, null, 0, 'PERFECT', 'word', at + 0.25); say(V, 'fkMark', at + 0.22, i); }
      if (e.unmask) this.maskOff(V, s, dir, end + CI.mask, Math.max(0, end + CI.mask - V.F.t));
    };
    // THE LINE, OPENING: from way up over them to the floor. A hair of light, then an eye, dark in the middle, and shut again; the floor splits along with it, and pieces of it come up
    const slit = (V, A, at, a, k, R, dir) => {
      const H = A.h * 1.15 + 62, L = SiL.thru(A.x, A.fy - H * 0.42, 90 + a, [H * 0.62, H * 0.48], 1, 2, R), L2 = { x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1, R }, dk = Duo.ramp(['#0a0416', '#140826', '#24103e', '#3a1c64', '#5a34a0', '#8a66d8', '#d8c8ff']);
      play(V, at - 0.02, 0.62, { u: null, floor: (q, T) => { const z = T - 0.02; if (z < 0) return; Duo.pool(q, A.x, A.fy + 2, 62 * A.k * out(z / 0.12), R === SiL.G ? ['#3a2408', '#7a5210', '#c89020', '#ffd86a'] : ['#1c0c3a', '#38207a', '#6a48c8', '#a88cf0'], 0.5 * (1 - z / 0.6), 0.24); CeL.sheet(q, B => { const g = out(z / 0.09), f = 1 - s01((z - 0.18) / 0.36); for (const s of [-1, 1]) { const P = [[A.x, A.fy + 3, 1]]; for (let i = 1; i <= 5; i++) P.push([A.x + s * i * 17 * A.k * g, A.fy + 3 + (hash2(i, s + 2, 5) - 0.5) * 7, 1]); for (let i = 0; i < 5; i++) B.needle(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], (2.2 - 0.36 * i) * f, R, { v: f, dark: 0 }); } }); },
        front: (q, T) => CeL.sheet(q, B => {
          const o = T < 0.05 ? 0 : T < 0.13 ? out((T - 0.05) / 0.08) : 1 - s01((T - 0.18) / 0.26), w = 8.5 * k * A.k * o; if (T < 0.5) { B.slit(L2, Math.max(w, T < 0.07 ? 1 : 0.6), { v: T < 0.4 ? 1 : 1 - (T - 0.4) / 0.1 }); if (w > 3.4) { const m = (L.x0 + L.x1) / 2, my = (L.y0 + L.y1) / 2, hl = Math.hypot(L.x1 - L.x0, L.y1 - L.y0) / 2; B.dia(m, my, hl * 0.66, w * 0.42, (90 + a) * D2R, dk, 0.16); } }
          const z = T - 0.02; for (let i = 0; i < 22; i++) { const h = hash2(i, 3, 61), h2 = hash2(i, 3, 62), h3 = hash2(i, 3, 63), t = z - 0.05 * h3; if (t < 0) continue; const s = i % 2 ? 1 : -1, x = A.x + s * (4 + (34 + 90 * h) * out(t / 0.42)) * A.k, y = A.fy - (h2 * 0.75) * A.h - 150 * h3 * t + 330 * t * t, r = (2 + 4.2 * h2) * (1 - s01((t - 0.22) / 0.34)); if (r > 0.6 && y < A.fy + 6) B.dia(x, y, r * 1.7, r * 0.75, s * (0.5 + h) + t * 5 * s, R, 0.95 - 0.35 * h3); }
        }) });
    };
    // THE GOLD MARK: four strokes come in from outside, lock into a diamond, and it's stamped
    const mark = (V, x, y, t0) => play(V, t0, 0.62, { front: (q, T) => CeL.sheet(q, B => { const G = SiL.G, u = clamp(T / 0.14, 0, 1), r = lerp(38, 9, in2(u)), a0 = (1 - u) * 1.3, f = T < 0.14 ? 0 : (T - 0.14) / 0.48; if (f > 0.72 && Math.floor(T * 30) % 2) return; for (let i = 0; i < 4; i++) { const p = a0 + i * Math.PI / 2 - Math.PI / 2, n = p + Math.PI / 2; B.needle(x + Math.cos(p) * r, y + Math.sin(p) * r * 1.2, x + Math.cos(n) * r, y + Math.sin(n) * r * 1.2, T < 0.14 ? 1.5 : 1.2, G, { ex: 0.2 }); } if (T >= 0.14) { B.dia(x, y, 7.5, 6, Math.PI / 2, G, f < 0.16 ? 1 : 0.78); B.dia(x - 1, y - 2, 3.4, 2.6, Math.PI / 2, G, 1); if (f < 0.5) B.star(x, y, 26, 1 - f * 2, G, { tall: 1.3 }); } }) });

    // ---- Second Blade
    const GO = 0.1, BACK = 0.62;
    ART.duelist.react.fkBlade = { fk: true, life: 0.94, keys: [[0, 'idle'], [0.05, 'fkSi1'], [GO - 0.001, 'fkSi1'], [GO, 'fkSi2'], [0.17, 'fkSi2'], [0.26, 'fkSi3'], [SB.hit - 0.03, 'fkSi4'], [BACK - 0.05, 'fkSi4'], [BACK - 0.001, 'fkSi1'], [BACK, 'tgSiL'], [0.74, 'tgSiL'], [0.94, 'idle']],
      dx: (u, r) => { const q = u * 0.94; return q < GO || q >= BACK ? (q < GO ? 0 : -r.dir * 14 * (1 - out((q - BACK) / 0.16))) : r.dist - r.dir * 26 * (1 - out((q - GO) / 0.15)); }, dz: (u, r) => { const q = u * 0.94; return q < GO || q >= BACK ? 0 : r.z; } };
    FollowFx.secondBlade = function (V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return; const dir = V.dirOf(e.from), A = about(V, e.unit), at = t0 + SB.hit, row = (e.pierce || []).filter(u => V.of(u)), end = row.reduce((m, u) => ((V.of(u).x - V.of(m).x) * dir > 0 ? u : m), e.unit), Z = about(V, end), X = clamp(V.of(end).x + dir * (58 * Z.k + (Z.w - 36) * 0.7 + 14), 26, AW - 26), hx = s.u.x, hy = s.u.y, ty = V.of(end).y + 3, ov = e.over || { x: 0, y: 0 }, ox = hx + ov.x, oy = hy + ov.y;          // (row, over: js/plus/followup-gear-fx.js)
      if (!e.again && !e.row) {
        look(V, t0 + 0.04, at + 0.3, e.unit, A.x - dir * 60, { xs: [...[e.unit, ...row].map(u => SigFx.body(V, u).x), X - dir * (row.length ? 0 : 24)], max: row.length ? 1.6 : 2 }); s.react = { kind: 'fkBlade', t0, dir, dist: X - hx, z: hy - ty }; say(V, 'fkGone', t0 + GO); say(V, 'fkSheath', at - 0.21); say(V, 'fkGone', t0 + BACK);
        const st = (q, T, x, y, pose, d, seed) => { if (T < 0 || T > 0.26) return; SiL.ghost(q, { v: s, a: { actor: e.from } }, pose, x + d * 16 * out(T / 0.2), y, 0.75 * (1 - T / 0.26), { flip: s.flip }); void seed; };
        play(V, t0 + GO - 0.01, 0.9, { front: (q, T) => { st(q, T, ox, oy, 'fkSi1', dir); st(q, T - 0.05, lerp(ox, X, 0.34), lerp(oy, ty, 0.34), 'fkSi1', dir); st(q, T - 0.09, lerp(ox, X, 0.66), lerp(oy, ty, 0.66), 'fkSi1', dir); st(q, T - (BACK - GO), X, ty, 'fkSi1', -dir); CeL.sheet(q, B => { const go = (T0, x0, y0, x1, y1) => { const u = T - T0; if (u < 0 || u > 0.3) return; B.needle(x0, y0, x1, y1, 1.7 * (1 - u / 0.3) + 0.3, VIO, { from: s01((u - 0.05) / 0.25) * 0.95, dark: 0, peak: 0.8 }); }; go(0, ox, oy - 17, X + dir * 8, ty - 17); go(0.02, ox - dir * 10, oy - 5, X, ty - 5); go(BACK - GO, X, ty - 14, hx, hy - 14); }); } });
      }
      // his Marks on them catch, one, two, three, and it goes all the way round
      const tl = (e.again ? -0.42 : 0.3) * dir, rx = 58 * A.k + (A.w - 36) * 0.7, y = A.y + 2; say(V, 'fkRound', at);
      const cut = (q, T, side) => CeL.sheet(q, B => { const z = T - 0.24; if (side > 0 && z < 0.06 && !e.again) for (let i = 0; i < 3; i++) { const u = T - 0.05 * i; if (u < 0) continue; const x = A.x + (i - 1) * 15 * A.k, yy = A.y - 4 + (i - 1) * 15 * A.k * tl; B.star(x, yy, 13, Math.sin(Math.PI * clamp(u / 0.2, 0, 1)), VIO, { a: 0, tall: 1.3 }); B.dia(x, yy, 4, 3, Math.PI / 2, VIO, 0.9); }
        if (z < -0.03) return; const g = out((z + 0.03) / 0.09), o = z < 0.03 ? 0.12 : z < 0.12 ? out((z - 0.03) / 0.09) : 1 - s01((z - 0.16) / 0.3); if (o <= 0.02 && z > 0.1) return; const a0 = -100 * dir, P = SiL.round(A.x, y, rx, rx * 0.26, a0, a0 + dir * 360 * g, { n: 84, tilt: tl }); B.band(P, 13 * A.k * Math.max(0.1, o), VIO, { side, flat: g >= 1, sheer: 0.2, edge: 1, peak: 0.6, k: z > 0.3 ? 1 - (z - 0.3) / 0.2 : 1 }); });
      play(V, at - 0.24, 0.78, { u: e.unit, back: (q, T) => cut(q, T, -1), front: (q, T) => { cut(q, T, 1); const z = T - 0.24; if (z > 0) CeL.sheet(q, B => { for (let i = 0; i < 20; i++) { const h = hash2(i, 5, 71), h2 = hash2(i, 5, 72), a = i / 20 * TAU, t = z - 0.04 * h; if (t < 0) continue; const c = Math.cos(a), r = rx * (0.95 + 0.75 * out(t / 0.4) * (0.4 + h)), px = A.x + c * r, py = y + Math.sin(a) * r * 0.26 + c * rx * tl - 40 * t * h2 + 150 * t * t, sz = (2 + 3 * h2) * (1 - s01((t - 0.16) / 0.3)); if (sz > 0.6) B.dia(px, py, sz * 1.8, sz * 0.7, a + t * 6, VIO, 0.95 - 0.3 * h); } }); } });
      lit(V, A.x, A.y, 56, [180, 130, 255], 0.3, at, 0.22); jolt(V, at, 3.4, dir); zoom(V, at, 0.09, A.x, A.y); this.land(V, e, at, dir, 'clean', 6);
    };
  }

  // ---------------------------------------------------------------- ASH: the fan
  if (!off('hero') && typeof AF !== 'undefined') {
    const FF = FOLLOW.fanFlames, IN = 0.21, OUT = 0.62, BK = 0.86, L = ART.heroGC.react.fuFan.life;
    ART.heroGC.react.fuFan = Object.assign({}, ART.heroGC.react.fuFan, { fk: true, piv: 26, roll: u => { const q = u * L; return -360 * s01((q - OUT - 0.02) / (BK - OUT - 0.03)); }, dy: u => { const q = u * L; return q > OUT && q < BK ? -34 * Math.sin(Math.PI * (q - OUT) / (BK - OUT)) : 0; } });
    // THE FAN: a sheet of fire between the floor in front of him and the air behind them, held at his hand. It opens with the blade (k 0 .. 1), ribs in it, its edge in tongues, and burns away from the side it began on
    const fan = (q, T, o, side) => {
      const C = Duo.ramp(AF.pal()), k = out(T / 0.12), eat = clamp((T - 0.16) / 0.42, 0, 1), R = o.R * (0.55 + 0.45 * out(T / 0.16)) * (1 + 0.1 * eat), A0 = 0.62, A1 = -2.15, d = o.d, sd = o.seed; if (eat >= 1) return;
      Duo.cel(q, 'fkFan' + o.id + side, T, 30, o.x - R * 1.35, o.y - R * 1.4, R * 2.7, R * 1.4 + 44, (x, y) => {
        const dx = (x + 0.5 - o.x) * d, dy = (y + 0.5 - o.y) * (side > 0 ? 1 : 1.04), r = Math.hypot(dx, dy); if (r < 9 || y > o.fl + 2) return 0; let a = Math.atan2(dy, dx); if (a > 1.7) a -= TAU; let s = (a - A0) / (A1 - A0); if (o.fl2) s = 1 - s; if (s < 0 || s > k) return 0;
        const rib = Math.abs(((s * 7 + 0.5) % 1) - 0.5) * 2, edge = R * (0.8 + 0.2 * (1 - rib) + 0.24 * (Duo.nz(s * 9 + sd, T * 5) - 0.4)), f = r / edge; if (f > 1.02) return 0; const n = Duo.nz(s * 13 + sd, r * 0.045 - T * 7), n2 = Duo.nz(s * 30 + sd, r * 0.1 - T * 10), lead = clamp(1 - (k - s) * 5, 0, 1) * (1 - s01((T - 0.12) / 0.1));
        let z = 0.4 + 0.36 * (1 - Math.abs(f - 0.62) * 1.7) + 0.2 * (0.5 - rib) + (n - 0.5) * 0.62 + (n2 - 0.5) * 0.3 + 0.2 * lead - 0.34 * f ** 6; if (side > 0) z -= 0.06; z -= eat * 0.5; if (Duo.nz(s * 6 + sd + 4, r * 0.05 - T * 2) * 0.75 + (o.fl2 ? 1 - s : s) * 0.3 < eat * 1.25 - 0.2) return 0; if (side > 0 && f < 0.9 && bayer(x, y) > 0.34 + 0.5 * z) return 0; return z < 0.12 ? 0 : AF.tone(C, clamp(z * (f < 0.75 ? 1 : 0.94), 0, 0.86), x, y);
      });
    };
    FollowFx.fanFlames = function (V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return; const dir = V.dirOf(e.from), A = about(V, e.unit), at = t0 + FF.hit, w = A.w, hx = tv.x - dir * w, R = AF.pal();
      if (!e.again) {
        look(V, t0 + 0.03, at + 0.36, e.unit, A.x - dir * 90, { over: 60 }); s.react = { kind: 'fuFan', t0, dist: hx - s.u.x, z: s.u.y - (tv.y + 1) }; say(V, 'dash', t0 + 0.04); say(V, 'step', t0 + BK);
        // the way in: one low line of fire behind him, and it burns out from the back
        const ov = e.over || { x: 0, y: 0 }, ox = s.u.x + ov.x, oy = s.u.y + ov.y, P = [[ox, oy - 7, 1], [lerp(ox, hx, 0.5), lerp(oy, tv.y, 0.5) - 9, 1], [hx, tv.y - 8, 1]]; play(V, t0 + 0.05, 0.5, { floor: (q, T) => { AF.swipe(q, 'fkIn' + e.from.id, T, SiL.curve(P, 20), 5, { to: clamp(easeOut(T / (IN - 0.05)), 0.03, 1), from: s01((T - 0.12) / 0.3) * 0.9, age: Math.max(0, T - 0.1), life: 0.4, licks: 12, seed: 4, peak: 0.9 }); } });
      }
      const o = { x: tv.x - dir * (w * 0.42), y: tv.y - 14, R: 66 + 26 * A.k, d: dir, seed: Math.round(t0 * 53) & 63, fl: tv.y + 3, fl2: !!e.again, id: (e.again ? 'b' : 'a') + e.unit.id }; say(V, 'fkFan', at - 0.05);
      play(V, at - 0.04, 0.62, { u: e.unit, back: (q, T) => fan(q, T, o, -1), front: (q, T) => { const k = 1 - s01((T - 0.04) / 0.2), v = V.of(e.unit); if (v && k > 0) AF.wound(q, v, 0, A.y - tv.y, -0.9 * dir, k, 8); CeL.sheet(q, B => { const z = T - 0.04; if (z < 0) return; for (let i = 0; i < 26; i++) { const h = hash2(i, 7, 81), h2 = hash2(i, 7, 82), h3 = hash2(i, 7, 83), t = z - 0.1 * h3; if (t < 0 || t > 0.5) continue; const a = lerp(0.5, -2.1, h), r = o.R * (0.7 + 0.6 * out(t / 0.4) * (0.5 + h2)), x = o.x + Math.cos(a) * r * dir, y = o.y + Math.sin(a) * r - 40 * t; if (y < tv.y + 4) B.dia(x + Math.sin(t * 9 + i) * 3, y, (1.2 + 2 * h2) * (1 - t / 0.5) + 0.5, 1.1, a, R, 0.95 - t); } }); }, floor: (q, T) => AF.pool(q, tv.x, tv.y + 2, 78 * A.k * out(T / 0.12), 0.75 * (1 - T / 0.62)) });
      AF.put(V, { t0: at - 0.02, life: 0.5, u: e.unit, light: { x: A.x, y: A.y, r: 90, a: T => 0.4 * (1 - T / 0.5) }, heat: T => 0.45 * (1 - T / 0.5) }); jolt(V, at, 4, dir); zoom(V, at, 0.09, A.x, A.y); this.land(V, e, at, dir, 'clean', 7);
    };
  }

  // ---------------------------------------------------------------- TESS: she comes out to where the fight is, and shoots from there
  if (!off('archer') && typeof TeL !== 'undefined') {
    const FLY = FOLLOW.coverFire.hit, LO = 0.3, AP = ARCH_POSES, RA = ART.archer.react, LF = 0.94;
    // out by LO, a moment there, and home. r.go: how far (0 while an enemy is coming at them: she stays where she is)
    const there = (q, up, from, to) => (q < 0.05 ? 0 : q < up ? easeOut((q - 0.05) / (up - 0.05)) : q < from ? 1 : 1 - s01((q - from) / (to - from))), hop = (q, a, b, h, p = 0.9) => (q < a || q > b ? 0 : -h * Math.sin(Math.PI * ((q - a) / (b - a)) ** p));
    // the first: a cartwheel over everybody, and she shoots at the top of it, head down. The second: straight up. The third: along the floor on one knee
    RA.fuShA = Object.assign({}, RA.fuShA, { fk: true, piv: 22, life: LF, keys: [[0, 'idle'], [0.05, 'fuHp'], [0.1, 'fuHd'], [0.2, 'fuHd'], [0.27, 'fuHf'], [LO, 'fuHl'], [0.44, 'wingLooseF'], [0.6, 'fuHp'], [0.74, 'settle'], [LF, 'idle']],
      roll: u => { const q = u * LF, k = clamp((q - 0.07) / (LO - 0.07), 0, 1); return q < LO ? -205 * easeOut(k) : -205 - 155 * s01((q - LO - 0.05) / 0.22); }, dx: (u, r) => (r.go || 0) * 0.5 * there(u * LF, LO, 0.46, 0.8), dz: (u, r) => (r.z || 0) * there(u * LF, LO, 0.46, 0.8), dy: u => hop(u * LF, 0.06, 0.62, 42) });
    RA.fuShB = Object.assign({}, RA.fuShB, { life: LF, dx: (u, r) => (r.go || 0) * 0.42 * there(u * LF, LO, 0.46, 0.8), dz: (u, r) => (r.z || 0) * there(u * LF, LO, 0.46, 0.8), dy: u => hop(u * LF, 0.06, 0.62, 50, 0.85) });
    RA.fuShC = Object.assign({}, RA.fuShC, { life: LF, dx: (u, r) => (r.go || 0) * 0.55 * there(u * LF, 0.34, 0.54, 0.86), dz: (u, r) => (r.z || 0) * there(u * LF, 0.34, 0.54, 0.86) });
    // the fourth is from the bench: in from the edge head over heels, shoots, and out the way she came
    RA.fuBench = Object.assign({}, RA.fuBench, { fk: true, piv: 22, roll: u => { const q = u * RA.fuBench.life; return 360 * s01(q / 0.23) - 360 * s01((q - LO - 0.12) / 0.34); } });
    const dr = FollowFx.draw; FollowFx.draw = function (V, w, rel) {
      const r = dr.apply(this, arguments); if (!r) return r; const F = V.F, a = F.act || F.lastAct, foe = a && a.actor.side === 'enemy', u = a && !foe && a.target && a.target.side === 'enemy' && !a.target.down ? a.target : F.living('enemy')[0], dir = V.dirOf(w); if (r.dir == null) r.dir = dir; if (r.set) return r; r.set = true;
      const X = V.of(w) && r.kind !== 'fuBench' ? V.of(w).u.x : r.X; r.go = foe || !u ? 0 : dir * clamp((u.x - X) * dir, 0, 300); if (r.kind !== 'fuBench') r.z = r.go ? (V.of(w).u.y - u.y) * 0.7 : 0;
      if (r.kind === 'fuBench' && r.go) { const m = r.go * 0.5, dn = (u.y - r.Y) * 0.7; r.Y += dn; r.z -= dn; r.X += m; r.dist += m; r.out += Math.abs(m); }
      if (!foe && u) { const X2 = r.kind === 'fuBench' ? r.X : X + r.go * 0.46; lit(V, X2, (r.kind === 'fuBench' ? r.Y : V.of(w).u.y - r.z) - 44, 62, [190, 225, 130], 0.4, r.t0 + 0.08, 0.7); const at = r.kind === 'fuBench' ? r.X : X + r.go * (r.kind === 'fuShC' ? 0.55 : r.kind === 'fuShB' ? 0.42 : 0.5); look(V, r.t0 + 0.02, rel + FLY + 0.34, u, at); }
      return r;
    };
    const way = (kind, a, b, d, fl) => (kind === 'A' ? u => bez(a, [lerp(a[0], b[0], 0.6), Math.min(a[1], b[1]) - 62], b, u) : kind === 'B' ? u => bez(a, [b[0] - d * 10, a[1] - 120], b, u) : kind === 'C' ? u => bez(a, [lerp(a[0], b[0], 0.7), fl - 3], b, u) : u => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]);
    // WHAT COMES ALONG WITH IT, one thing for each. z: seconds since it hit, side: -1 behind them, 1 in front
    const WILD = {
      // every leaf there is comes round after it, once and a half round them, and then lets go
      A(B, z, A, K, side, d) {
        const N = 34, g = out(z / 0.17), go = Math.max(0, z - 0.27), rx = 50 * K, P = SiL.round(A.x, A.y + A.h * 0.34, rx, rx * 0.3, -90 * d, 450 * d, { n: 70, y1: A.y - A.h * 0.42 }); if (go < 0.2) B.band(P, 7 * K * (1 - go / 0.2), TeL.L, { side, to: g, from: s01((z - 0.08) / 0.34) * 0.9, sheer: 0.1, edge: 1, peak: 0.7 });
        for (let i = 0; i < N; i++) { const s = i / (N - 1); if (s > g) continue; const an = lerp(-90, 450, s) * D2R * d + z * 5 * d, c = Math.cos(an); if ((c > 0 ? 1 : -1) !== side) continue; const h = hash2(i, 3, 11), h2 = hash2(i, 3, 12), r = rx * (1 + 0.16 * (h - 0.5)) + 150 * out(go / 0.45) * (0.4 + h2) * (go > 0 ? 1 : 0), sz = (8 + 5 * h2) * K * (1 - s01((go - 0.16) / 0.26)); if (sz < 1.4) continue; B.leaf(A.x + Math.sin(an) * r, lerp(A.y + A.h * 0.34, A.y - A.h * 0.42, s) + c * r * 0.3 + (h - 0.5) * 12 + 90 * go * go, sz, an * -1 + (d > 0 ? 0 : Math.PI) + (h - 0.5) * 0.7 + go * 8, 0.55 + 0.45 * Math.sin(z * 12 + i * 2), i % 6 === 5 ? TeL.B : TeL.L); }
      },
      // where it goes into the floor a bramble comes up, all round the shaft, and curls over outward
      B(B, z, A, K, side, d) {
        const dn = s01((z - 0.32) / 0.3); if (dn >= 1) return; for (let i = 0; i < 9; i++) {
          const near = i % 3 === 1 ? 1 : -1; if (near !== side) continue; const c = i - 4, h = hash2(i, 5, 41), H = (A.h * (near > 0 ? (c ? 0.42 : 0.12) : 1.12) + 22 + 18 * h) * K / A.k, w = c * 17 * K, sg = c < 0 ? -1 : 1, x = A.x + 6 * d + c * 4, y = A.fy + (near > 0 ? 5 : -3), sw = Math.sin(z * 17 + i) * 5 * Math.max(0, 1 - z * 2.4);
          const P = SiL.curve([[x, y, 1], [x + w * 0.34 + sw * 0.4, y - H * 0.55, 1], [x + w + sw, y - H, 1], [x + w + sg * 20 * K + sw, y - H * 0.86, 1], [x + w + sg * 23 * K + sw, y - H * 0.62, 1], [x + w + sg * 11 * K + sw, y - H * 0.58, 1]], 44); B.branch(P, (near > 0 ? 4.4 : 5.4) * K, 1.1, { k: out((z - 0.012 * Math.abs(c)) / 0.17) * (1 - 0.5 * dn), eat: dn, thorn: 5.5, space: 11, leaf: 5.5, each: 17, t: z * 3, seed: i + 2, R: ['#0e1808', '#22380f', '#3d5e1a', '#5f8a28', '#8db83e', '#c8e07c', '#fffff0'] });
        }
      },
      // the grass gets up where it went by, knee high, then higher than they are
      C(B, z, A, K, side, d, a) {
        const N = 46, x0 = a[0] + 10 * d, x1 = A.x + d * 78 * K, T = z + FLY; for (let i = 0; i < N; i++) { const near = i % 2 ? 1 : -1; if (near !== side) continue; const s = i / (N - 1), h = hash2(i, 4, 31), h2 = hash2(i, 4, 32), x = lerp(x0, x1, s) + (h - 0.5) * 9, q = (x - A.x) * d / (60 * K), H = lerp(12, A.h * 1.3 + 30, Math.exp(-q * q * 1.7)) * (0.7 + 0.5 * h) * (near > 0 ? 0.56 : 1), k = CeM.pop((T - FLY * Math.min(1.25, Math.sqrt(s) * 1.1)) / 0.12) * (1 - s01((z - 0.26 - 0.1 * h) / 0.2)); if (k * H < 3) continue;
          const y = A.fy + (near > 0 ? 5 : -4) + (h2 - 0.5) * 5, ln = d * H * (0.3 + 0.35 * h2) + Math.sin(z * 15 - s * 5) * H * 0.16 * Math.max(0, 1 - z * 1.8), h3 = H * k; B.branch(SiL.curve([[x, y, 1], [x + ln * 0.18 * k, y - h3 * 0.42, 1], [x + ln * 0.52 * k, y - h3 * 0.8, 1], [x + ln * k, y - h3, 1]], 14), (1.8 + H * 0.022) * (near > 0 ? 1 : 1.15), 0.4, { seed: i, R: i % 3 ? TeL.L : ['#0c1c08', '#17340f', '#2c5a1a', '#4f8a26', '#86bc3c', '#c4e474', '#fffff0'] }); }
      },
      // straight through, and two long bands of leaf green turn round the way it went
      D(B, z, A, K, side, d, a) { const b = [A.x + d * 130 * K, A.y + (A.y - a[1]) * 0.5], T = z + FLY; for (let j = 0; j < 2; j++) B.band(TeL.helix(a[0], a[1], b[0], b[1], 5, 34 * K, 2.4, j * Math.PI + T * 11, 90), (9 - 2 * j) * K, TeL.L, { side, to: clamp(T / (FLY + 0.07), 0.03, 1), from: s01((T - 0.14) / 0.36) * 0.97, sheer: 0.08, edge: j ? 1 : -1, peak: 0.75 }); },
    };
    FollowFx.arrow = function (V, w, tg, rel, wait, crit) {
      const v = V.of(w), c = SigFx.body(V, tg); if (!v) return c; const A = about(V, tg), dir = V.dirOf(w), rr = v.react && v.react.rel != null ? v.react : null, R = rr && V.reactOf(v, rr.kind), bench = rr && rr.kind === 'fuBench', ago = rr ? Math.max(0, rel - rr.rel) : 0, two = ago > 0.1, kind = rr && !bench && !two ? rr.kind.slice(-1) : 'D', u0 = R ? Math.min(1, (LO + ago) / R.life) : 0;          // (two: the second of Double Up, straight at it, from where she is by then)
      const bx = bench ? rr.X : v.u.x + (R && R.dx ? R.dx(u0, rr) : 0), by = bench ? rr.Y - 46 : v.u.y + (R && R.dy ? R.dy(u0, rr) : 0) - (R && R.dz ? R.dz(u0, rr) || 0 : 0), a = [bx + dir * (kind === 'A' ? 14 : 12), by - (kind === 'C' ? 14 : kind === 'A' ? 26 : 22)], b = [c.x, c.y], fl = A.fy + 1, P = way(kind, a, b, dir, fl), g = in2, sd = Math.round(rel * 47) & 63, sz = crit ? 2.6 : 2.1, K = A.k * (crit ? 1.22 : 1);
      say(V, kind === 'A' ? 'fkBend' : kind === 'B' ? 'fkFall' : kind === 'C' ? 'fkSkim' : 'fkBend', rel); say(V, 'fkThrough', rel + FLY, true); say(V, 'fkLeaves', rel + FLY + 0.02); lit(V, a[0], a[1], 34, [170, 230, 110], 0.32, rel, 0.16); lit(V, b[0], b[1], 66, [150, 220, 110], 0.34, rel + FLY, 0.32); jolt(V, rel + FLY, crit ? 6 : 4.4, dir, 0.26, kind === 'B' ? { down: true } : {}); zoom(V, rel + FLY, crit ? 0.14 : 0.1, b[0], b[1]);
      const wild = (q, T, side) => { const z = T - FLY; if (z < 0 && kind !== 'C' && kind !== 'D') return; TeL.sheet(q, B => WILD[kind](B, z, A, K, side, dir, a)); };
      play(V, rel, FLY + 0.78, { u: tg, back: (q, T) => wild(q, T, -1), floor: (q, T) => { const z = T - FLY; if (z > 0) Duo.pool(q, A.x, A.fy + 2, 62 * K * out(z / 0.12), ['#14260c', '#2c5a18', '#5c9a2c', '#b4dc5c'], 0.5 * (1 - z / 0.78), 0.26); }, front: (q, T) => {
        wild(q, T, 1); TeL.sheet(q, B => {
          const u = clamp(T / FLY, 0, 1), p = P(g(u)), p0 = P(Math.max(0, g(u) - 0.05)), z = T - FLY, f0 = s01((T - 0.09) / 0.22) * 0.98, Q = []; for (let i = 0; i <= 22; i++) { const o = P(lerp(f0, 1, i / 22) * g(u)); Q.push([o[0], o[1], 1]); }
          if (f0 < 0.95 && kind !== 'D') B.band(Q, 5.5 * (crit ? 1.3 : 1), TeL.L, { sheer: 0.05, peak: 0.88, edge: -1 });
          if (T < 0.13) B.star(a[0], a[1], 24, 1 - T / 0.13, TeL.L, { a: 20, tall: 1.2 });
          if (u < 1) B.arrow(p[0], p[1], Math.atan2(p[1] - p0[1], p[0] - p0[0] || dir * 0.01), { sc: sz }); if (z < 0) return;
          if (z < 0.13) B.star(b[0], b[1], 44 * K, 1 - z / 0.13, TeL.L, { a: 45 * z / 0.13, tall: 1.2 });
          // it goes on through them. The one from above stays in the floor, shaking
          if (kind === 'B') { if (z < 0.46 || Math.floor(z * 30) % 2) B.arrow(b[0] + 9 * dir, fl + 3, Math.PI / 2 - 0.2 * dir, { sc: sz, bend: Math.sin(z * 75) * 7 * Math.max(0, 1 - z / 0.34) }); }
          else if (z < 0.16) { const an = kind === 'C' ? -0.95 : kind === 'A' ? 0.12 : Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0])), l = 26 + 190 * z / 0.16; B.arrow(b[0] + Math.cos(an) * l * dir, b[1] + Math.sin(an) * l, Math.atan2(Math.sin(an), Math.cos(an) * dir), { sc: sz }); }
          B.fling(b[0], b[1], z, crit ? 18 : 12, { a: kind === 'B' ? -90 : dir > 0 ? -30 : -150, fan: kind === 'B' ? 170 : 110, v: 300, s: 6, life: 0.72, floor: fl, seed: sd + 1, R2: TeL.B });
          B.chips(b[0], b[1], z, 8, { a: dir > 0 ? -20 : -160, fan: 100, v: 260, s: 3.4, life: 0.5, floor: fl, seed: sd + 2 });
        });
      } });
      return c;
    };
    // (Open Shot) three leaves close in on where it's going to go
    FX_KINDS.fuAim = (q, e, u, dt) => { const k = in2(dt / e.shut), r = lerp(52, 7, k); if (dt > e.shut) return; TeL.sheet(q, B => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 3.4 * k; B.leaf(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 10, a + Math.PI, 1); } }); };
  }

  // ---------------------------------------------------------------- SOPHIE: she kicks it
  if (!off('mage')) {
    const LM = Object.assign(FOLLOW.looseMagic, { hit: 0.42, wait: 0.46, len: 0.34 }), KICK = 0.2, FLYM = LM.hit - KICK, full = p => Object.assign({}, So.full(p), { adv: 0, bk: 0 }), MP = MAGE_POSES;
    for (const [n, p] of [['fkA', 'tossB'], ['fkB', 'kickB'], ['fkC', 'kick'], ['fkD', 'land'], ['fkI', {}]]) if (typeof p !== 'string' || So.P[p] || MP[p]) MP[n] = full(p);
    MP.fkC2 = full(Object.assign({}, So.P.kick, { lean: -8, tip: -8, fRy: -21, fRx: 13 }));
    for (const [n, p] of [['fkU', 'upB'], ['fkP', 'point'], ['fkS', 'spin'], ['fkT', 'toss'], ['fkQ', 'crouch']]) if (So.P[p]) MP[n] = full(p); else MP[n] = MP.fkC;
    // each of them is sent off another way. keys: [pose, when] as far as the moment it goes; ft: where on her it goes from; mid: which way round it goes; up: how high she jumps
    const LS = 0.94, ACT = {
      frost: { keys: [[0.08, 'fkA'], [0.15, 'fkB'], [KICK - 0.01, 'fkC'], [0.28, 'fkC2'], [0.42, 'fkC2']], turn: [360, KICK + 0.03, 0.3], up: 15, ft: [17, 25] },          // a kick, and the turn that comes of it
      storm: { keys: [[0.07, 'fkQ'], [0.14, 'fkU'], [KICK - 0.02, 'fkU'], [0.28, 'fkU'], [0.36, 'fkP'], [0.52, 'fkP']], up: 30, ft: [-2, 52], mid: A => [A.x - 6, A.fy - A.h - 190] },          // thrown straight up, and she brings it down on them with a finger
      water: { keys: [[0.06, 'fkQ'], [0.12, 'fkS'], [KICK + 0.02, 'fkS'], [0.3, 'fkT'], [0.52, 'fkT']], turn: [720, 0.05, 0.27], up: 9, ft: [16, 20], mid: (A, f) => [lerp(f[0], A.x, 0.5), A.fy - 6] },          // twice round with it, and let go
      earth: { keys: [[0.06, 'fkQ'], [0.12, 'fkU'], [KICK - 0.03, 'fkU'], [KICK, 'fkQ'], [0.34, 'fkQ'], [0.5, 'fkD']], up: 34, land: KICK, ft: [10, 4], mid: (A, f) => [lerp(f[0], A.x, 0.5), A.fy + 1], low: 1 },          // both feet on it
      wind: { keys: [[0.06, 'fkQ'], [0.12, 'fkS'], [0.46, 'fkS']], turn: [1080, 0.05, 0.42], up: 30, ft: [14, 26], mid: (A, f) => [lerp(f[0], A.x, 0.4), Math.min(f[1], A.y) - 80] },          // up on the point of one foot, round and round
      wisp: { keys: [[0.08, 'fkA'], [KICK - 0.01, 'fkT'], [0.44, 'fkT']], up: 14, ft: [17, 20] } }; ACT.light = ACT.wisp;
    for (const el in ACT) { const C = ACT[el], w = C.turn, d = C.land || 0.54; ART.mage.react['fkMagic_' + el] = { fk: true, life: LS, keys: [[0, 'fkI']].concat(C.keys, [[0.6, 'fkD'], [0.7, 'fkD'], [0.84, 'fkI'], [LS, 'fkI']]), spin: u => (w ? w[0] * s01((u * LS - w[1]) / w[2]) : 0), dy: u => { const q = u * LS; return q < 0.06 || q > d ? 0 : -C.up * Math.sin(Math.PI * ((q - 0.06) / (d - 0.06)) ** (C.land ? 1.5 : 0.8)); },
      dx: (u, r) => { const q = u * LS; return (r.go || 0) * (q < 0.04 ? 0 : q < KICK ? easeOut((q - 0.04) / (KICK - 0.04)) : q < 0.56 ? 1 : 1 - s01((q - 0.56) / 0.3)); }, dz: (u, r) => { const q = u * LS; return (r.z || 0) * (q < 0.04 ? 0 : q < KICK ? easeOut((q - 0.04) / (KICK - 0.04)) : q < 0.56 ? 1 : 1 - s01((q - 0.56) / 0.3)); } }; }
    const HIT = {
      // ice, up out of the floor and through where they stand
      frost(B, z, A, T, side, dir) { for (let i = 0; i < 9; i++) { const h = hash2(i, 3, 5), x = A.x + (i - 4) * 12 * A.k + dir * 4, sd = Math.abs(i - 4), near = i % 2 ? 1 : -1; if (near !== side) continue; const u = z - 0.012 * sd; B.crystal(x, A.fy + (near > 0 ? 5 : -4), (A.h * 1.12 + 34 - sd * 14) * (0.75 + 0.45 * h), (8 - sd * 0.8) * A.k, (i - 4) * 0.1 + dir * 0.05, T, { k: CeM.pop(u / 0.12), seed: i + 2, eat: s01((z - 0.3) / 0.3) }); } if (side > 0) B.spray(A.x, A.fy, 1, z, 10, T, { life: 0.5, far: 90, up: 170, s: 3 }), B.spray(A.x, A.fy, -1, z, 10, T, { life: 0.5, far: 90, up: 170, s: 3, seed: 4 }); },
      // one bolt down through them, and the forks of it over the floor
      storm(B, z, A, T, side) { const f = Math.floor(z * 24), on = z < 0.09 || (z > 0.13 && z < 0.24) || (z > 0.28 && z < 0.34), path = (x0, y0, x1, y1, n, j, s) => { const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([lerp(x0, x1, u) + (i && i < n ? (hash2(i, s, f) - 0.5) * j : 0), lerp(y0, y1, u) + (i && i < n ? (hash2(i, s, f + 3) - 0.5) * j * 0.4 : 0)]); } return P; }, zig = (P, w) => { for (let i = 0; i < P.length - 1; i++) B.needle(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w, T, { ex: 0.12, dark: 0 }); }; if (!on || side < 0) return; const w = (z < 0.09 ? 4.4 : 2.6) * A.k; zig(path(A.x - 26, A.fy - A.h - 150, A.x, A.y, 6, 34, 1), w); zig(path(A.x, A.y, A.x + 3, A.fy, 3, 16, 2), w); for (let i = 0; i < 6; i++) { const a = (i / 6 * 360 + 20) * D2R; zig(path(A.x, A.fy, A.x + Math.cos(a) * 74 * A.k, A.fy + Math.sin(a) * 17, 4, 14, 5 + i), 1.4); } for (let i = 0; i < 3; i++) zig(path(A.x, A.y - 10, A.x + (i - 1) * 46, A.y - 30 + 20 * i, 3, 16, 12 + i), 1.2); },
      // it winds up round them and falls back down
      water(B, z, A, T, side, dir) { for (let j = 0; j < 2; j++) { const up = out(z / 0.2), H = (A.h * 1.2 + 22) * up, P = TeL.helix(A.x, A.fy + 2, A.x + dir * 8, A.fy + 2 - H, 34 * A.k, 15 * A.k, 1.7, j * Math.PI + z * 9 * dir, 70); B.band(P, (8 - 2 * j) * A.k * (1 - s01((z - 0.24) / 0.3)), T, { side, sheer: 0.12, edge: j ? 1 : -1, peak: 0.55, from: s01((z - 0.2) / 0.32) * 0.9 }); } if (side > 0 && z > 0.1) for (let i = 0; i < 18; i++) { const h = hash2(i, 4, 7), h2 = hash2(i, 4, 8), t = z - 0.1 - 0.06 * h; if (t < 0) continue; const x = A.x + (h - 0.5) * 2 * (20 + 190 * t) * A.k, y = A.fy - A.h * (0.6 + 0.6 * h2) - 150 * h2 * t + 520 * t * t; if (y < A.fy) B.dia(x, y, 3.4 * (1 - t / 0.6), 1.8, Math.PI / 2, T, 0.9); } },
      // slabs of the ground, up and leaning in on them
      earth(B, z, A, T, side, dir) { for (let i = 0; i < 7; i++) { const near = i % 2 ? 1 : -1; if (near !== side) continue; const s = i - 3, k = CeM.pop((z - 0.014 * Math.abs(s)) / 0.13), dn = s01((z - 0.34) / 0.24), h = (A.h * 0.9 + 22 - Math.abs(s) * 13) * k * (1 - dn), w = (11 - Math.abs(s)) * A.k, x = A.x + s * 15 * A.k, y = A.fy + (near > 0 ? 6 : -4), ln = -s * 5 + dir * 3; if (h < 3) continue; const C = Duo.ramp(T); B.poly([[x - w, y], [x - w * 0.7 + ln * 0.6, y - h * 0.72], [x + ln, y - h], [x + w * 0.75 + ln * 0.6, y - h * 0.6], [x + w, y]], (X, Y) => { const u = (X - x - ln * (y - Y) / h) / w, n = Duo.nz(X * 0.2 + i * 9, Y * 0.12), i2 = 2.4 - u * 1.4 + (n - 0.5) * 2 + (u < -0.55 ? 1 : 0); return C[clamp(Math.round(i2), 0, 5)]; }, near > 0 ? 0.6 : 0.3); } if (side > 0) { B.chips(A.x, A.fy - 6, z, 18, { v: 260, fan: 150, R: T, life: 0.6 }); } },
      // a small twister: rings of it one over the other, each wider and later
      wind(B, z, A, T, side, dir) { for (let i = 0; i < 6; i++) { const u = i / 5, g = out((z - 0.02 * i) / 0.14), f = 1 - s01((z - 0.28 - 0.03 * i) / 0.22), r = (14 + 38 * u) * A.k * g; if (g <= 0 || f <= 0) continue; const a = -(z * 1100 + i * 70) * dir; B.band(SiL.round(A.x + Math.sin(z * 14 + i) * 4, A.fy - 4 - u * (A.h + 20) * g, r, r * 0.26, a, a + 290 * dir, { n: 40 }), (3.4 + 3.6 * u) * f, T, { side, sheer: 0.2, edge: 1, peak: 0.8 }); } if (side > 0) for (let i = 0; i < 12; i++) { const h = hash2(i, 6, 7), a = z * 13 + i * 2.1, r = (18 + 34 * h) * A.k; if (z < 0.5) B.leaf(A.x + Math.cos(a) * r, A.fy - 6 - h * A.h - 60 * z, 4, a * 2, Math.sin(a * 2), T); } },
      light(B, z, A, T, side) { if (side < 0) return; B.star(A.x, A.y, 70 * A.k, 1 - z / 0.36 > 0 ? 1 - z / 0.36 : 0, T, { a: 22, tall: 1.3 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = (10 + 60 * out(z / 0.4)) * A.k, s = 6 * (1 - z / 0.5); if (s > 0.6) B.dia(A.x + Math.cos(a) * r, A.y + Math.sin(a) * r * 0.9 + 60 * z * z, s, s * 0.4, a, T, 0.95); } },
    };
    HIT.wisp = HIT.light;
    FollowFx.ramp = el => ramp(el); const SND = { frost: 'fkFrost', storm: 'fkStorm', water: 'fkWater', earth: 'fkEarth', wind: 'fkWind' }, RAMP = {}, ramp = el => { if (RAMP[el]) return RAMP[el]; const m = mfxTones(el), mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A2 = p(a), B2 = p(b); return '#' + A2.map((x, i) => Math.round(lerp(x, B2[i], k)).toString(16).padStart(2, '0')).join(''); }; return (RAMP[el] = [mix(m[0], '#000000', 0.35), m[0], m[1], mix(m[1], m[2], 0.5), m[2], m[3], m[4]]); };
    FollowFx.looseMagic = function (V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return; const A = about(V, e.unit), dir = V.dirOf(e.from), at = t0 + LM.hit, el = e.el && HIT[e.el] ? e.el : 'wisp', T5 = ramp(el), G = MFX_LIT[el] || MFX_LIT.wisp, O = typeof EchoFx !== 'undefined' && (EchoFx.orbs(V, e.from, s, V.F.t) || []).find(o => o.el === el), from = e.page || O || { x: s.x + 8, y: s.y - 34 }, C = ACT[el] || ACT.wisp, go = dir * clamp((A.x - s.u.x) * dir * 0.4, 0, 110), gz = (s.u.y - A.fy) * 0.5, ft = [s.u.x + go + dir * C.ft[0], s.u.y - gz - C.ft[1]], kt = at - FLYM;
      if (!e.again) { s.react = { kind: 'fkMagic_' + el, t0, go, z: gz }; look(V, t0 + 0.02, at + 0.36, e.unit, s.u.x + go, { over: 54 }); say(V, 'fkKick', kt); lit(V, s.u.x + go, s.u.y - gz - 26, 50, G, 0.24, t0 + 0.06, 0.6); lit(V, ft[0], ft[1], 30, G, 0.3, kt, 0.14); }
      const mid = C.mid && !e.again ? C.mid(A, ft) : [lerp(ft[0], A.x, 0.45), Math.min(ft[1], A.y) - (e.again ? 78 : 46)], end = [A.x, C.low ? A.fy - 6 : A.y], pos = T => (T < KICK ? bez([from.x, from.y], [lerp(from.x, ft[0], 0.5) - dir * 6, Math.min(from.y, ft[1]) - 20], ft, s01(T / KICK)) : bez(ft, mid, end, ((T - KICK) / FLYM) ** 1.25));
      const orb = (B, T) => { const p = pos(T), p0 = pos(Math.max(0, T - 0.02)), fl = T > KICK, a = Math.atan2(p[1] - p0[1], p[0] - p0[0] || 0.01), r = (fl ? 11 : lerp(4, 10, T / KICK)), st = fl ? 1.5 : 1, C = Duo.ramp(T5); if (fl) { const Q = []; for (let i = 0; i <= 16; i++) { const o = pos(Math.max(KICK, T - 0.13 * (1 - i / 16))); Q.push([o[0], o[1], 1]); } B.band(Q, 9, T5, { sheer: 0.1, peak: 0.94, flat: false }); } B.blob(p[0], p[1], r * st, r / Math.sqrt(st), a, (u, v, e2) => { const q2 = Math.sqrt(e2), th = Math.atan2(v, u) - T * 22 + q2 * 3; return C[clamp(Math.round(6.4 - 3.8 * q2 + 0.9 * Math.sin(th * 3) * q2), 1, 6)]; }, 0.7); };
      say(V, SND[el] || 'fkWisp', at); lit(V, A.x, A.y, 60, G, 0.34, at, 0.3); jolt(V, at, 3.8, dir); zoom(V, at, 0.08, A.x, A.y); this.land(V, e, at, dir, 'good', 6);
      play(V, e.again ? kt : t0, (e.again ? FLYM : LM.hit) + 0.7, { u: e.unit, back: (q, T0) => { const z = T0 - (e.again ? FLYM : LM.hit); if (z >= 0) CeL.sheet(q, B => HIT[el](B, z, A, T5, -1, dir)); }, front: (q, T0) => { const T = e.again ? T0 + KICK : T0, z = T - LM.hit; CeL.sheet(q, B => { if (z < 0) { orb(B, T); const k = T - KICK; if (k >= 0 && k < 0.12) B.star(ft[0], ft[1], 22, 1 - k / 0.12, T5, { a: 20 }); } else HIT[el](B, z, A, T5, 1, dir); }); }, floor: (q, T0) => { const z = T0 - (e.again ? FLYM : LM.hit); if (z >= 0) Duo.pool(q, A.x, A.fy + 2, 60 * A.k * out(z / 0.12), [T5[1], T5[2], T5[3], T5[4]], 0.5 * (1 - z / 0.7), 0.26); } });
    };
  }

  // ---------------------------------------------------------------- CELESTIA: three lights
  if (!off('healer')) {
    const AL = FOLLOW.answerLight, OPEN = 0.17, LC = 1.0;
    CeM.P({
      fkCq: { from: 'settle', ff: 6, fb: -5, drop: 5, lean: 5, tip: 14, rHx: 2, rHy: -11, rEx: 4, rEy: -17, wa: -40, lHx: -11, lHy: -15, lEx: -7, lEy: -18 },
      fkCu: { from: 'settle', ff: 9, ffy: 7, fb: -8, fby: 9, drop: -2, lean: -2, tip: -14, rHx: 9, rHy: -34, rEx: 4, rEy: -26, wa: -66, lHx: -12, lHy: -30, lEx: -7, lEy: -24, glow: 1 },
      fkCt: { from: 'settle', ff: 4, ffy: 9, fb: -5, fby: 11, drop: -1, lean: -5, tip: -16, rHx: -5, rHy: -35, rEx: -5, rEy: -27, wa: -122, lHx: 13, lHy: -27, lEx: 8, lEy: -23, glow: 1 },
      fkCd: { from: 'settle', ff: 9, fb: -8, fby: 1, drop: 4, lean: 9, tip: 12, rHx: 17, rHy: -15, rEx: 10, rEy: -18, wa: -14, lHx: -12, lHy: -24, lEx: -7, lEy: -21, glow: 1 },
      fkCh: { from: 'settle', ff: 8, fb: -7, drop: 3, lean: 6, tip: 4, rHx: 16, rHy: -18, rEx: 9, rEy: -19, wa: -24, lHx: -13, lHy: -21, lEx: -7, lEy: -20, glow: 0.7 },
    });
    // she sends it up with a jump, goes once round under it with the lantern as high as it goes, and brings it down: that's when they meet
    ART.healer.react.fkSong = { fk: true, life: LC, keys: [[0, 'idle'], [0.06, 'fkCq'], [0.13, 'fkCu'], [0.22, 'fkCu'], [0.29, 'fkCt'], [AL.hit - 0.05, 'fkCt'], [AL.hit, 'fkCd'], [0.46, 'fkCd'], [0.62, 'fkCh'], [0.86, 'settle'], [LC, 'idle']],
      dy: u => { const q = u * LC; return q < 0.07 || q > AL.hit ? 0 : -30 * Math.sin(Math.PI * ((q - 0.07) / (AL.hit - 0.07)) ** 0.8); }, dx: (u, r) => { const q = u * LC; return (r.go || 0) * (q < 0.05 ? 0 : q < 0.3 ? easeOut((q - 0.05) / 0.25) : q < 0.6 ? 1 : 1 - s01((q - 0.6) / 0.32)); }, dz: (u, r) => { const q = u * LC; return (r.z || 0) * (q < 0.05 ? 0 : q < 0.3 ? easeOut((q - 0.05) / 0.25) : q < 0.6 ? 1 : 1 - s01((q - 0.6) / 0.32)); } };
    FollowFx.answerLight = function (V, e, t0) {
      const s = V.of(e.from), tv = V.of(e.unit); if (!s || !tv) return; const A = about(V, e.unit), at = t0 + AL.hit, a = V.F.lastAct, by = a && a.actor.side === 'hero' ? V.of(a.actor) : s, dir = V.dirOf(e.from), W = AL.hit, top = [A.x - dir * 34, Math.max(26, A.fy - A.h - 132)], from = by ? [by.u.x, by.u.y - (by.art.tall || 46) - 8] : [s.x, s.y - 60], sd = e.again ? 1 : 0;
      if (!e.again) { const go = dir * clamp((A.x - s.u.x) * dir * 0.4, 0, 110), z = (s.u.y - A.fy) * 0.5; s.react = { kind: 'fkSong', t0, go, z }; look(V, t0 + 0.02, at + 0.4, e.unit, s.u.x + go, { over: 74 }); lit(V, s.u.x + go, s.u.y - z - 34, 60, [255, 214, 130], 0.34, t0 + 0.06, 0.6); say(V, 'bellHit', t0 + 0.03, 4); say(V, 'fkStars', t0 + OPEN - 0.03); } say(V, 'fkMeet', at);
      // the three, and where each beam comes down before they meet
      const st = i => [A.x + (i - 1) * 74 * A.k + (e.again ? dir * 16 : 0) - dir * 8, top[1] + (i === 1 ? -12 : 8)], foot = (i, T) => { const u = s01((T - OPEN) / (W - OPEN)); return [lerp(A.x + (i - 1) * 118 * A.k * (i === 1 ? 0 : 1) + (i === 1 ? dir * 60 * (1 - u) : 0), A.x, u), A.fy + 2]; };
      play(V, t0 + (e.again ? OPEN : 0), W + 0.85 - (e.again ? OPEN : 0), { u: e.unit,
        back: (q, T0) => { const T = T0 + (e.again ? OPEN : 0), z = T - W; if (T < OPEN) return; const k = z < 0 ? 0.72 * s01((T - OPEN) / 0.06) : z < 0.06 ? 1 : 1 - s01((z - 0.1) / 0.42); const L = []; for (let i = 0; i < 3; i++) { const p = st(i), f = foot(i, T), an = Math.atan2(f[1] - p[1], f[0] - p[0]), len = Math.hypot(f[0] - p[0], f[1] - p[1]) + 4, hit = z < 0 ? 0 : out(z / 0.08) * (1 - s01((z - 0.1) / 0.4)); CeL.shaft(q, p[0], p[1], an, 0.05 + 0.07 * hit, len, [255, 206, 110], k * (0.42 + 0.4 * hit), 2 + 15 * hit); L.push([p, f, hit]); } CeL.sheet(q, B => { for (const [p, f, hit] of L) if (k > 0.05) B.needle(p[0], p[1], f[0], f[1], (1.4 + 5 * hit) * Math.sqrt(k), CeL.G, { peak: 0.9, ex: 0.4, dark: 0, v: 0.5 + 0.5 * k }); }); if (z > 0) CeL.glow(q, A.x, A.y, 84 * A.k, [255, 214, 130], 0.42 * (1 - s01(z / 0.55))); },
        floor: (q, T0) => { const T = T0 + (e.again ? OPEN : 0), z = T - W; if (T < OPEN) return; const C = ['#4a2608', '#94560e', '#e0a02c', '#ffe08a']; if (z < 0) for (let i = 0; i < 3; i++) { const f = foot(i, T); Duo.pool(q, f[0], f[1], 20 * A.k, C, 0.7 * s01((T - OPEN) / 0.06), 0.27); } else Duo.pool(q, A.x, A.fy + 2, (30 + 46 * out(z / 0.12)) * A.k, C, 0.85 * (1 - s01((z - 0.1) / 0.6)), 0.27); },
        front: (q, T0) => { const T = T0 + (e.again ? OPEN : 0), z = T - W; CeL.sheet(q, B => {
          if (T < OPEN) { const u = T / OPEN, g = in2(u), pt = k => bez(from, [from[0], top[1]], top, k), Q = []; for (let i = 0; i <= 12; i++) { const p = pt(Math.max(0, g - 0.45 * (1 - i / 12))); Q.push([p[0], p[1], 1]); } B.band(Q, 2.4, CeL.G, { flat: true, sheer: 0, peak: 0.95 }); const p = pt(g); B.star(p[0], p[1], 11, 1, CeL.G, { tall: 1.3 }); }
          else { const o = CeM.pop((T - OPEN) / 0.09), f = 1 - s01((z - 0.2) / 0.3); if (f > 0) for (let i = 0; i < 3; i++) { const p = st(i); B.star(lerp(top[0], p[0], out((T - OPEN) / 0.09)), lerp(top[1], p[1], out((T - OPEN) / 0.09)), (z > 0 && z < 0.12 ? 22 : 14) * f, clamp(o, 0, 1.2) * (0.85 + 0.15 * Math.sin(T * 30 + i)), CeL.G, { tall: 1.45, a: 0 }); } }
          // where they meet it opens like a flower, a petal at a time, round them on the floor
          if (z >= 0 && z < 0.62) for (let i = 0; i < 9; i++) { const an = (180 - i * 22.5) * D2R, g = CeM.pop((z - 0.008 * Math.abs(i - 4)) / 0.12) * (1 - s01((z - 0.3) / 0.3)), l = (34 + 20 * Math.abs(Math.cos(an))) * A.k * g; if (l > 4) B.petal(A.x + Math.cos(an) * 10, A.fy + 2 + Math.sin(an) * 3, Math.atan2(Math.sin(an) * 0.42, Math.cos(an)), l, 9 * A.k * g, CeL.G); }
          if (z >= 0) { if (z < 0.24) B.star(A.x, A.y, 62 * A.k, 1 - z / 0.24, CeL.G, { a: 0, tall: 1.6 }); for (let i = 0; i < 24; i++) { const h = hash2(i, 5 + sd, 91), h2 = hash2(i, 5 + sd, 92), h3 = hash2(i, 5 + sd, 93), t = z - 0.12 * h3; if (t < 0 || t > 0.66) continue; const x = A.x + (h - 0.5) * 96 * A.k * (0.5 + out(t / 0.5)) + Math.sin(t * 8 + i) * 4, y = A.fy - h2 * A.h * 0.8 - 66 * out(t / 0.66) * (0.5 + h3), r = (1.4 + 2.6 * h2) * (1 - s01((t - 0.34) / 0.32)); if (r > 0.5) B.dia(x, y, r * 1.5, r, Math.PI / 2, CeL.G, 0.95 - 0.3 * h); } }
        }); } });
      lit(V, A.x, A.y, 74, [255, 214, 130], 0.34, at, 0.4); jolt(V, at, 3.4, 0, 0.24, { down: true }); zoom(V, at, 0.08, A.x, A.y); this.land(V, e, at, dir, 'good', 6);
    };
  }
  // A move of Simon's, Tess's or Celestia's wipes these two layers as it draws its own (js/plus/party-kit.js), and its last leaves and sparks are still going when somebody follows up on it: most of the
  // follow-up couldn't be seen. What belongs to the follow-up is marked, and goes on once more after the wipe
  let mine = 0; const ad = Fx.add; Fx.add = function () { const o = ad.apply(this, arguments); if (mine > 0 && o) o.fuOwn = true; return o; };
  for (const [n, d] of [['on', 1], ['tick', 1], ['party', -1]]) { const f = FollowFx[n]; FollowFx[n] = function () { const was = mine; mine = d > 0 ? 1 : 0; try { return f.apply(this, arguments); } finally { mine = was; } }; }
  const wiped = l => View.F && PtK.L.some(S => S.F === View.F && S.K[l]), again = (q, t, floor) => { for (const e of Fx.list) if (e.fuOwn && !!e.floor === floor && !e.over && !e.hitBehind && t >= e.t0 && t < e.t0 + e.life) { q.save(); try { Fx.drawOne(q, e, t); } finally { q.restore(); } } };
  const fl0 = Fx.drawFloor; Fx.drawFloor = function (q, t) { const r = fl0.apply(this, arguments); if (wiped('floor')) again(q, t, true); return r; };
  const fr0 = View.drawFx; View.drawFx = function (q, t) { const r = fr0.apply(this, arguments); if (wiped('front')) { again(q, t, false); try { FollowFx.drawParty(this, q, t, false); } catch (e) { console.error(e); } } return r; };
  // the freeze on the one that wins the fight keeps its dark and its streaks; the ring that used to go out from it is gone
  const fz = FollowFx.freeze; FollowFx.freeze = function () { const n = new Set(Fx.list), r = fz.apply(this, arguments); Fx.list = Fx.list.filter(q => n.has(q) || q.type !== 'ring'); return r; };
})();
