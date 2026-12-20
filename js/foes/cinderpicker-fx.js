'use strict';
// THE CINDER PICKER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: cinderpicker-moves.js; body: cinderpicker.js).
//
// What is hers: the streak the pan leaves behind it (pale iron when it's empty, fire when it isn't); the embers she throws, each one a
// lump of coal turning over with its fire torn out behind; and the crown of fire it breaks into on whoever it reaches.

const CDRF_IRON = ['#ffffff', '#c8ccd8', '#787c8c', '#3c3e4a'], CDRF_AIR = ['#8c90a4', '#666a7e', '#484a5c', '#343644'], CDRF_GLOW = ['#f07818', '#c8500c', '#8c2c08', '#4c1206'], CDRF_FIRE = ['#fff2b8', '#ffc450', '#f07818', '#a83408'];
// the streak behind the pan: e.v whose, from where it has just been
FX_KINDS.cdrStreak = (q, e, u, dt, t) => {
  const L = e.v.cdrTr; if (!L || L.length < 2) return; 
  for (let i = 1; i < L.length; i++) {
    const a = L[i - 1], b = L[i], age = (t - b.t) / 0.13, far = Math.hypot(b.b.x - a.b.x, b.b.y - a.b.y); if (age > 1 || age < 0 || b.t < e.t0 || far < 2.5) continue;
    const T = a.hot ? CDRF_GLOW : CDRF_AIR, H = a.hot ? '#ffc450' : '#c8ccd8', n = Math.ceil(far / 2); for (let j = 0; j < n; j++) { const k = j / n, A = clbMix(a.a, b.a, k), B = clbMix(a.b, b.b, k), m = clbMix(B, A, 0.6 * (1 - age) * (0.5 + 0.25 * hash2(i, j, 3))); A1FX.ln(q, B.x, B.y, m.x, m.y, T[Math.min(3, Math.floor(age * 4))], 0.75 - 0.5 * age, 2); if (age < 0.7) A1FX.px(q, B.x, B.y, H); }
  }
};
// a thrown ember. e.P(t), e.r
FX_KINDS.cdrCoal = (q, e, u, dt, t) => {
  const p = e.P(t), S = []; for (let i = 0; i < 22; i++) { const T = t - i * 0.0055; if (T < e.t0) break; const b = e.P(T), w = Math.sin(i * 0.8 - t * 40) * i * 0.09; S.push([b.x, b.y + w, (e.r + 3) * (1 - i / 24), 1.08 - i * 0.034]); }
  bzBlaze(q, S, { t, lick: 6, seed: e.seed, wind: -e.dir * 0.5 }); emfCoal(q, p.x, p.y, e.r, 1, t * 17 * e.dir);
};
// it breaks on them: a low crown of fire thrown out round where it hit, lumps of coal hopping off across the boards
FX_KINDS.cdrCrown = (q, e, u, dt, t) => {
  const k = easeOut(Math.min(1, u * 1.5)), S = [[e.x, e.y, e.r * (0.9 - 0.4 * u), 1.1 - 0.7 * u]]; for (let i = 0; i < 7; i++) { const an = (-170 + i * 27) * D2R, r = e.r * 1.25 * k * (0.8 + 0.4 * hash2(i, 2, e.seed)); S.push([e.x + Math.cos(an) * r * 1.2, e.y + Math.sin(an) * r * 0.9 + 16 * u * u, e.r * (0.5 - 0.26 * u), 1 - 0.55 * u]); }
  bzBlaze(q, S, { t, lick: 9, seed: e.seed, cut: smooth(clamp(u * 1.5 - 0.5, 0, 1)) });
  for (let i = 0; i < 6; i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y, (H(1) - 0.35) * 150 * e.dir, 60 + 90 * H(2), 420, dt, e.fy); if (H(3) < u * 1.2 - 0.3) continue; emfCoal(q, f.x, f.y, 1.2, 0.9 - u, i); }
};
// the clang: a hard bright ring with gaps in it
FX_KINDS.cdrClang = (q, e, u) => { const r = lerp(8, e.r, easeOut(u)); for (let i = 0; i < 40; i++) { if (i % 8 > 5) continue; const a = i / 40 * TAU + 0.2, w = 3.4 * (1 - u); A1FX.ln(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.86, e.x + Math.cos(a) * (r + w), e.y + Math.sin(a) * (r + w) * 0.86, u < 0.35 ? '#ffffff' : u < 0.7 ? '#c8ccd8' : '#787c8c', 1, 2); } };
// the lip of the pan along the boards: a bright scrape, going dark
FX_KINDS.cdrScrape = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.14, 0, 1)); for (let i = 0; i < 34 * k; i++) { if (hash2(i, 1, 3) < u * 1.3 - 0.3) continue; A1FX.px(q, e.x + e.dir * (i - 8), e.y + (i % 3 ? 0 : 1), u < 0.12 ? '#ffd890' : u < 0.3 ? '#a83408' : '#120c0e'); } };
// the pan on its own, coming down and spinning to rest like a coin
FX_KINDS.cdrPanDrop = (q, e, u, dt, t) => {
  const s = dt, fl = clamp(s / 0.42, 0, 1), x = e.x + e.dx * easeOut(Math.min(1, s / 0.9)), y = lerp(e.y, e.fy, fl * fl) - 80 * fl * (1 - fl), wob = s < 0.42 ? 0 : Math.max(0, 1 - (s - 0.42) / 1.5), an = s < 0.42 ? s * 13 : 0.1 + Math.sin(s * (14 + 22 * (1 - wob))) * 0.3 * wob; if (u > 0.85 && hash2(Math.floor(t * 30), 1, 1) < (u - 0.85) * 6) return;
  const c = Math.cos(an), n = Math.sin(an), P = (i, j) => ({ x: x + i * c - j * n, y: y - 3 - 5 * wob * Math.abs(Math.sin(s * 17)) + i * n + j * c }); let a = P(-26, 0), b = P(8, 0); A1FX.ln(q, a.x, a.y, b.x, b.y, '#1c0e08', 1, 3); A1FX.ln(q, a.x, a.y, b.x, b.y, '#7a4a28', 1, 1);
  for (let j = -2; j <= 3; j++) { const w = 7.4 - Math.max(0, j) * 1.4; a = P(15 - w, j); b = P(15 + w, j); A1FX.ln(q, a.x, a.y, b.x, b.y, j === -2 ? '#a4a8ba' : j < 1 ? '#4a4c5c' : '#24252f', 1, 1); }
};

ART.cinderpicker.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, u = a.actor, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; }, sd = i => (Math.floor(T0 * 17) + i) & 63, tv = b => V.of(b.tgt || a.target), out = b => b.key === 'dodge' && b.grade && b.grade !== 'miss';
  const streak = (T, life) => { if (due('st' + T.toFixed(2), T)) { Fx.kind('cdrStreak', { v: av, t0: T, life }); play('cdrWhoosh', T); } };
  const clang = (b, i, k) => {
    const v = b && tv(b); if (!v || !live(i) || !b.grade || !due('h' + i, b.L) || out(b)) return; const x = v.u.x - dir * 8, y = v.u.y - (b.def.big ? 34 : 24);
    Fx.kind('cdrClang', { x, y, r: 26 * k, t0: b.L, life: 0.24 }); Fx.star({ x, y, t0: b.L, size: 7 * k }); Fx.sparks({ x, y, dx: dir, dy: -0.5, n: Math.round(9 * k), speed: 160, t0: b.L, tones: u.pan > 0 ? CDRF_FIRE : CDRF_IRON }); play('cdrClang', b.L, { k, i }); shake(b.L, 2.4 * k, 0.16);
  };
  // a thrown one: out of A at S, on them as the blow lands
  const coalTo = (b, i, S, A, r, h) => {
    const v = tv(b); if (!v || !live(i)) return;
    if (due('go' + i, S)) {
      const p = { x: A.x, y: A.y }, B = { x: v.u.x - dir * 4, y: v.u.y - 22 }; play('cdrThrow', S, { i }); V.lights.push({ x: lerp(p.x, B.x, 0.6), y: B.y - 10, r: 110, col: [255, 160, 70], a: 0.28, t0: S, life: b.L - S + 0.1 });
      Fx.kind('cdrCoal', { P: s => { const k = clamp((s - S) / (b.L - S), 0, 1); return { x: lerp(p.x, B.x, k), y: lerp(p.y, B.y, k) - h * 4 * k * (1 - k) }; }, r, dir, t0: S, life: b.L - S, seed: sd(i) });
    }
    if (b.grade && due('h' + i, b.L + 0.01)) {
      const o = out(b), x = v.u.x + (o ? dir * 36 : -dir * 4), y = o ? v.u.y - 5 : v.u.y - 22; Fx.kind('cdrCrown', { x, y, fy: v.u.y + 2, r: r * (b.grade === 'clean' ? 2.8 : 4.2), dir, t0: b.L, life: 0.6, seed: sd(i + 3) });
      play('cdrBreak', b.L, { i }); V.lights.push({ x, y, r: 90, col: [255, 170, 80], a: 0.45, t0: b.L, life: 0.35 }); shake(b.L, 1.1 * r, 0.2);
    }
  };
  const run = () => { if (due('run', T0 + 0.14)) Fx.dust({ x: u.x - dir * 8, y: u.y, dir: -dir, n: 6, t0: T0 + 0.14 }); };
  if (id === 'cdrScoop') {
    run();
    if (a.emf && due('dip', T0 + 0.83)) { const e = a.emf; Fx.kind('cdrScrape', { x: e.x, y: e.y, dir, t0: T0 + 0.83, life: 2.4, floor: true }); play('cdrScrape', T0 + 0.83); Fx.sparks({ x: e.x, y: e.y - 3, dx: dir, dy: -0.7, n: 12, speed: 130, t0: T0 + 0.85, tones: CDRF_FIRE }); shake(T0 + 0.85, 1.4); }
    streak(T0 + 0.6, 0.3); streak(a.blows[0].L - 0.14, 0.36); clang(a.blows[0], 0, 1.15);
  }
  if (id === 'cdrFling') {
    if (due('sz', T0 + 0.1)) play('cdrSizzle', T0 + 0.12);
    a.blows.forEach((b, i) => { const S = b.L - 0.37; if (live(i)) streak(S - 0.14, 0.34); if (t >= S - 0.02) coalTo(b, i, S, av.cdrDish || { x: u.x, y: u.y - 40 }, 4.2, 26); });
  }
  if (id === 'cdrFlat') { run(); streak(a.blows[0].L - 0.14, 0.3); if (live(1)) streak(a.blows[1].L - 0.15, 0.3); clang(a.blows[0], 0, 0.85); clang(a.blows[1], 1, 1.3); }
  if (id === 'cdrHand') {
    if (due('dip', T0 + 0.3)) play('cdrBucket', T0 + 0.3);
    [0.5, 0.8, 1.1, 1.4].forEach((s, i) => { if (due('j' + i, T0 + s)) { play('cdrHot', T0 + s, { i }); const p = av.cdrPalm; if (p) Fx.sparks({ x: p.x, y: p.y - 4, dx: 0, dy: -1, n: 3, speed: 60, t0: T0 + s, tones: CDRF_FIRE }); } });
    const b = a.blows[0], S = b.L - 0.29; if (t >= S - 0.02) coalTo(b, 0, S, av.cdrPalm || { x: u.x, y: u.y - 30 }, 2.8, 12);
    if (due('bl', b.L + 0.36)) { play('cdrBlow', b.L + 0.36); const p = av.cdrPalm; if (p) for (let i = 0; i < 2; i++) Fx.kind('krSmoke', { x: p.x + dir * 4, y: p.y - 4, r: 3, t0: b.L + 0.4 + 0.12 * i, life: 0.6, seed: i }); }
  }
};
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), V = this;
    if (e.type === 'cdrGot') { const v = V.of(e.unit); if (v) { const p = v.cdrDish || { x: v.x, y: v.y - 20 }; Fx.star({ x: p.x, y: p.y, t0: e.t, size: 5 }); V.lights.push({ x: p.x, y: p.y, r: 60, col: [255, 170, 80], a: 0.35, t0: e.t, life: 0.4 }); Sfx.play('cdrPlink'); } }
    if (e.type === 'cdrSpill') Sfx.play('cdrSpill');
    return r;
  };
}

// ---------------------------------------------------------------- in at a run, a long skid, the pan spun once round and over her shoulder; and down: it's knocked out of
// her hand, she lands on her backside, and it comes down after her, ringing
ARRIVE.cinderpicker = {
  len: 2.1, keys: [[0, 'arRun', 0], [0.95, 'arRun', 0], [1.1, 'arSkid', 0.15, 'out'], [1.36, 'arSkid', 0], [1.52, 'arSpin', 0.16], [1.8, 'arSpinB', 0.28], [2.08, 'idle', 0.26]],
  at(v, s) { const d = LIFE.edge(v, 50); return { dx: s < 0.98 ? lerp(d, 34, s / 0.98) : 34 * (1 - easeOut(clamp((s - 0.98) / 0.4, 0, 1))), dy: 0 }; },
  cues: [[1.0, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('cdrSkid'); for (let i = 0; i < 3; i++) Fx.dust({ x: v.u.x - d * (26 - 12 * i), y: v.u.y, dir: d, n: 5, t0: t + 0.06 * i }); }], [1.5, (V, v, t) => { Fx.kind('cdrStreak', { v, t0: t, life: 0.45 }); Sfx.play('cdrWhoosh'); }], [2.0, () => Sfx.play('cdrPlink')]],
};
FALL.cinderpicker = {
  len: 2.7, lie: 0.25, keys: [[0, 'flHit', 0.1, 'out'], [0.2, 'flHit', 0], [0.46, 'flSit', 0.26, 'in'], [0.98, 'flSit', 0], [1.06, 'flClang', 0.08], [1.5, 'flClang', 0], [2.0, 'flDone', 0.5], [2.7, 'flDone', 0]],
  cues: [[0, (V, v, t) => { const p = v.cdrDish || { x: v.u.x, y: v.u.y - 40 }, d = V.dirOf(v.u); Fx.kind('cdrPanDrop', { x: p.x, y: p.y, fy: v.u.y + 3, dx: d * 14, t0: t, life: 2.7 }); Sfx.play('cdrWhoosh'); }],
    [0.42, () => Sfx.play('cdrSpin')], [0.46, (V, v, t) => { Sfx.play('krSit'); for (const s of [1, -1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: s, n: 5, t0: t }); }]],
};
Object.assign(SOUNDS, {
  cdrStep(S, t) { S.burst(t, { dur: 0.02, f: 800, q: 2, gain: 0.05 }); S.thump(t, { f0: 170, f1: 90, dur: 0.05, gain: 0.08 }); S.ring(t + 0.01, { f: 2300 + 300 * Math.random(), dur: 0.06, gain: 0.008, parts: [1] }); },
  cdrWhoosh(S, t) { S.swish(t, { dur: 0.24, f0: 420, fp: 1900, f1: 700, q: 0.9, gain: 0.16, peak: 0.6 }); },
  cdrScrape(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 2400, f1: 5200, q: 3, gain: 0.14, attack: 0.01 }); S.ring(t, { f: 1370, dur: 0.22, gain: 0.05, parts: [1, 2.7, 4.3] }); },
  cdrPlink(S, t) { S.ring(t, { f: 990, dur: 0.4, gain: 0.07, parts: [1, 2.76, 5.4] }); S.burst(t, { dur: 0.02, f: 1800, q: 2, gain: 0.08 }); },
  cdrClang(S, t, o = {}) { const k = o.k || 1, f = 520 / k; S.thump(t, { f0: 210 / k, f1: 60, dur: 0.14, gain: 0.3 * k }); S.burst(t, { dur: 0.03, f: 1600, q: 0.8, gain: 0.26 }); S.ring(t, { f, dur: 0.75 * k, gain: 0.13, parts: [1, 2.32, 2.41, 4.25, 6.63] }); },
  cdrSizzle(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 5200, f1: 3800, gain: 0.04, attack: 0.1 }); for (let i = 0; i < 7; i++) S.burst(t + i * 0.11 + Math.random() * 0.06, { dur: 0.014, f: 2600 + 1800 * Math.random(), q: 3, gain: 0.07 }); },
  cdrThrow(S, t) { S.swish(t, { dur: 0.34, f0: 260, fp: 1200, f1: 600, q: 0.8, gain: 0.18, peak: 0.3 }); S.noise(t, 0.34, { filter: 'bandpass', f0: 700, f1: 1500, q: 0.8, gain: 0.07, attack: 0.03 }); },
  cdrBreak(S, t) { S.thump(t, { f0: 150, f1: 44, dur: 0.2, gain: 0.32 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 2600, f1: 500, gain: 0.17, attack: 0.004 }); for (let i = 0; i < 6; i++) S.burst(t + 0.06 + Math.random() * 0.3, { dur: 0.016, f: 1900 + 1800 * Math.random(), q: 3, gain: 0.07 }); },
  cdrBucket(S, t) { for (let i = 0; i < 3; i++) S.burst(t + i * 0.05, { dur: 0.022, f: 1200 + 500 * i, q: 3, gain: 0.08 }); S.ring(t, { f: 740, dur: 0.14, gain: 0.03, parts: [1, 2.5] }); },
  cdrHot(S, t, o = {}) { S.burst(t, { dur: 0.025, f: 1100 + 180 * (o.i || 0), q: 2, gain: 0.13 }); S.noise(t, 0.12, { filter: 'highpass', f0: 5200, f1: 3600, gain: 0.05, attack: 0.004 }); },
  cdrBlow(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 900, f1: 1500, q: 1, gain: 0.06, attack: 0.08 }); },
  cdrSpill(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.06, { dur: 0.02, f: 1500 + 400 * Math.random(), q: 2, gain: 0.1 }); S.ring(t, { f: 880, dur: 0.3, gain: 0.05, parts: [1, 2.76] }); },
  cdrSkid(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 1500, f1: 600, q: 1.2, gain: 0.11, attack: 0.02 }); },
  cdrSpin(S, t) { let T = 0, g = 0.15; S.ring(t, { f: 560, dur: 0.6, gain: 0.1, parts: [1, 2.32, 4.25] }); while (T < 1.5 && g > 0.015) { S.burst(t + T, { dur: 0.018, f: 1700, q: 3, gain: 0.1 * (1 - T / 1.7) }); T += g; g *= 0.88; } },
});
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof STATUS_ART !== 'undefined') STATUS_ART.cdrPan = { pal: { a: '#fff2b8', b: '#ffb040', c: '#d84a18', d: '#a4a8ba', e: '#4a4c5c', f: '#7a4a28' }, rows: ['..a.a..', '.abcab.', 'ddddddd', '.eeeee.', '..eee..', '...f...', '...f...'] }; });
