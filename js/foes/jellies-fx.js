'use strict';
// THE JELLIES (area 5 act 1, plan 77), their effects and sounds.
const JLY_SC = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66], JLY_ST = ['#341c6c', '#9c80e8', '#ff9cd0', '#d8f4ff', '#ffffff'], JLY_BL = ['#1c1c6c', '#3c4cb4', '#6cb4f4', '#c8f0ff', '#ffffff'];
Object.assign(SOUNDS, {
  // a bell shutting under the water
  jlyPulse(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.tone(t, 0.26, { type: 'sine', f0: 190 * k, f1: 330 * k, gain: 0.16 * g, attack: 0.05 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 420 * k, f1: 900 * k, q: 1.4, gain: 0.1 * g, attack: 0.09 }); },
  // one light. n: which note
  jlyNote(S, t, o = {}) { const f = JLY_SC[clamp(o.n || 0, 0, 8)] * (o.k || 1), g = o.g || 1; S.tone(t, 0.9, { type: 'sine', f0: f, f1: f, gain: 0.15 * g, attack: 0.006 }); S.ring(t, { f: f * 2, dur: 0.8, gain: 0.05 * g, parts: [1, 2.01] }); S.tone(t + 0.02, 0.4, { type: 'triangle', f0: f * 1.5, f1: f * 1.5, gain: 0.03 * g, attack: 0.03 }); },
  jlyHush(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 640, f1: 150, gain: 0.15, attack: 0.02 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 1600, f1: 200, gain: 0.12, attack: 0.04 }); },
  jlyWide(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.36, { filter: 'bandpass', f0: 500, f1: 1900, q: 1.2, gain: 0.15 * g, attack: 0.26 }); S.tone(t, 0.36, { type: 'sine', f0: 240, f1: 420, gain: 0.09 * g, attack: 0.24 }); },
  jlyShut(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.008, { dur: 0.016, f: 460 + 90 * (i % 4), q: 2.4, gain: 0.13 }); S.thump(t, { f0: 210, f1: 74, dur: 0.14, gain: 0.4 }); S.tone(t, 0.13, { type: 'sine', f0: 700, f1: 170, gain: 0.16, attack: 0.002 }); },
  jlyHum(S, t, o = {}) { const L = o.L || 0.5; for (const [f, a] of [[196, 0.09], [233, 0.07], [294, 0.05]]) S.tone(t, L, { type: 'triangle', f0: f, f1: f * 1.18, gain: a, attack: L * 0.7 }); },
  // it stings: wet, thin and electric
  jlyZap(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.burst(t, { dur: 0.01, f: 3600 * k, q: 1.4, gain: 0.34 * g }); S.noise(t, 0.15, { filter: 'highpass', f0: 2600 * k, f1: 5600, gain: 0.2 * g, attack: 0.002 }); for (let i = 0; i < 6; i++) S.burst(t + 0.02 + i * 0.022, { dur: 0.007, f: (2200 + 900 * ((i * 5) % 3)) * k, q: 6, gain: 0.17 * g * (1 - i * 0.12) }); S.tone(t, 0.12, { type: 'sawtooth', f0: 150 * k, f1: 82, gain: 0.09 * g, attack: 0.002 }); S.thump(t, { f0: 170 * k, f1: 66, dur: 0.12, gain: 0.32 * g }); },
  jlyBloom(S, t) { for (const [f, d] of [[261.6, 0], [392, 0.012], [523.25, 0.026], [659.25, 0.04], [987.8, 0.055]]) S.tone(t + d, 0.8, { type: 'sine', f0: f, f1: f, gain: 0.09, attack: 0.004 }); S.thump(t, { f0: 150, f1: 40, dur: 0.34, gain: 0.55 }); },
  jlyGone(S, t, o = {}) { const f = JLY_SC[clamp(o.n || 0, 0, 8)]; S.tone(t, 0.7, { type: 'sine', f0: f, f1: f * 0.62, gain: 0.12, attack: 0.006 }); S.noise(t, 0.2, { filter: 'highpass', f0: 3200, f1: 1800, gain: 0.05, attack: 0.02 }); },
  jlyDrip(S, t) { for (let i = 0; i < 4; i++) S.pluck(t + i * 0.09 + 0.02 * (i & 1), { f: 900 + 190 * ((i * 3) % 4), gain: 0.05, dur: 0.05 }); },
});

// ---------------------------------------------------------------- their own shapes: threads, and nothing solid
// one thread from a to b, waving, thick where it starts
const jlyThread = (q, x0, y0, x1, y1, w, T, f, seed, dt, amp = 5) => { const pts = [], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (let i = 0; i <= 12; i++) { const z = i / 12, s = Math.sin(z * 7 + seed * 2.1 - dt * 16) * amp * z; pts.push([lerp(x0, x1, z) + nx * s, lerp(y0, y1, z) + ny * s, Math.max(0.4, w * (1 - 0.86 * z))]); } bxStroke(q, pts, T, f, seed, 1); };
// a bell over them and five long threads down past them, whipping out to the sides
FX_KINDS.jlyBell = (q, e, u, dt) => {
  const T = e.T || JLY_ST, o = bxPop(dt, 0.045), f = bxFade(u, 0.4), R = e.R, g = 1 - Math.exp(-dt * 10), y0 = e.y - R * 0.42, pts = []; for (let i = 0; i <= 14; i++) { const z = i / 14 * 2 - 1; pts.push([e.x + z * R * (0.5 + 0.24 * g) * o, y0 + z * z * R * 0.42 - R * 0.14 * g, Math.max(0.5, R * 0.13 * (1 - z * z * 0.8) * (1 - 0.5 * u))]); } bxStroke(q, pts, T, f, e.seed, 1);
  for (let i = 0; i < 5; i++) { const z = (i - 2) / 2, x = e.x + z * R * (0.44 + 0.16 * g) * o; if (!i || i === 4 || i === 2) jlyThread(q, x, y0 + z * z * R * 0.36, x + z * R * (0.2 + 0.66 * g), y0 + R * (0.7 + 0.42 * g) * o, R * 0.062 * (1 - 0.5 * u), T, f, e.seed + i, dt, R * 0.09); else jlyThread(q, x, y0 + R * 0.12, x + z * R * 0.36 * g, y0 + R * (0.94 + 0.3 * g) * o, R * 0.045 * (1 - 0.5 * u), T, f, e.seed + i, dt, R * 0.12); }
};
// they all open at once: nine thin petals flying out, each one split at the end, and nothing in the middle
FX_KINDS.jlyFlower = (q, e, u, dt) => {
  const T = e.T || JLY_BL, o = bxPop(dt, 0.05), f = bxFade(u, 0.38), R = e.R, g = 1 - Math.exp(-dt * 9), n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2 + 0.12 * (hash2(i, 2, e.seed) - 0.5), l = R * (0.92 + 0.2 * hash2(i, 1, e.seed)), r0 = R * (0.3 + 0.26 * g), P = (r, b) => [e.x + Math.cos(a + b) * r, e.y + Math.sin(a + b) * r * 0.82]; for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 9; k++) { const z = k / 9; pts.push([...P(lerp(r0, l * o, z) + R * 0.12 * g * z, s * 0.2 * Math.sin(Math.PI * Math.pow(z, 0.8)) + s * 0.07 * z * z), Math.max(0.4, R * 0.052 * Math.sin(Math.PI * clamp(0.2 + z * 0.75, 0, 1)) * (1 - 0.5 * u))]); } bxStroke(q, pts, T, f, e.seed + i * 2 + s, 1); } }
};
// straight down out of the last light: three threads wound round each other that open out along the floor
FX_KINDS.jlyRod = (q, e, u, dt) => {
  const T = e.T || JLY_ST, o = bxPop(dt, 0.04), f = bxFade(u, 0.36), R = e.R, g = 1 - Math.exp(-dt * 10), Y = e.fy != null ? e.fy : e.y + 24, top = Y - R * 1.9; for (let j = 0; j < 3; j++) { const pts = [], out = (j - 1) * R * (0.5 + 0.34 * g); for (let i = 0; i <= 20; i++) { const z = i / 20; if (z < 0.6 * smooth((u - 0.3) / 0.6)) continue; const c = clamp((z - 0.8) / 0.2, 0, 1), w = Math.sin(z * 9 + j * 2.1 - dt * 14) * R * 0.17 * (1 - c) * (1 - 0.3 * z); pts.push([e.x + w + out * c * c, lerp(top, Y - 1 + (j === 1 ? 4 : -2), Math.min(1, z * 1.12) * o) - (j === 1 ? 0 : R * 0.1 * Math.sin(Math.PI * c)), Math.max(0.5, R * (0.075 - 0.02 * z) * (1 - 0.55 * u))]); } if (pts.length > 1) bxStroke(q, pts, T, f, e.seed + j, 1); }
};
if (typeof EnPaint !== 'undefined') for (const k of ['jlyBell', 'jlyFlower', 'jlyRod']) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);
// specks of light coming off something and going up
const jlyMotes = (x, y, t0, n = 8, T = JLY_ST, fy = null) => sfkStand(t0, 0.9, () => (fy ?? y) + 8, (q, s) => { for (let i = 0; i < n; i++) { const h = k => hash2(i, k, Math.round(x)), z = s / (0.5 + 0.4 * h(1)); if (z > 1) continue; const e = 1 - Math.exp(-s * 5); se5Px(q, x + (h(2) - 0.5) * 60 * e + 4 * Math.sin(s * 6 + i), y + (h(3) - 0.5) * 34 * e - 30 * s * h(4), T[z < 0.3 ? 4 : z < 0.7 ? 3 : 2], h(5) > 0.75 && z < 0.5 ? 2 : 1, 1); } });

// ---------------------------------------------------------------- the moves
ART.jellies.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, T0, play, shake, light, at } = X, S = a.sf, B = a.blows, id = a.id; if (!av || !S) return; const n = jlyN(a.actor);
  at('p0', T0 + 0.2, q => play('jlyPulse', q)); at('p1', T0 + 0.62, q => play('jlyPulse', q, { k: 1.2 }));
  if (id === 'jlyDrift') { S.T.forEach((s, i) => at('w' + i, T0 + s - 0.32, q => play('jlyWide', q, { g: 0.9 }))); for (let i = 0; i < 3; i++) X.hit(i, (b, x, y, o, v) => { play('jlyZap', b.L, { g: i === 2 ? 1 : 0.75, k: 1 + 0.12 * i }); play('jlyNote', b.L, { n: 3 + i * 2, g: 0.6 }); shake(t, i === 2 ? 5 : 3, 0.12); if (!o) light(x, y, 44, t, 0.24, 0.18, [180, 160, 255]); jlyMotes(x, y, b.L, 8, JLY_ST, v.y); }); }
  if (id === 'jlyClose' || id === 'jlyAll') {
    at('wd', T0 + S.shut - 0.42, q => play('jlyWide', q, { g: 1.4 })); at('sh', T0 + S.shut - 0.03, q => { play('jlyShut', q); shake(q, 3, 0.1); }); at('hm', T0 + S.shut + 0.08, q => play('jlyHum', q, { L: S.T - S.shut - 0.06 }));
    X.hit(0, (b, x, y) => { play('jlyBloom', b.L); play('jlyZap', b.L + 0.01, { g: 0.9, k: 0.9 }); shake(t, 9, 0.3); V.punch = { t0: t, amp: 0.05, x, y }; for (const h of id === 'jlyAll' ? V.F.living('hero') : [X.tv(b).u]) { light(h.x, h.y - 24, 74, t, 0.28, 0.26, [150, 190, 255]); jlyMotes(h.x, h.y - 26, b.L, 12, JLY_BL, h.y); } });
  }
  if (id === 'jlyShow') {
    at('hs', T0 + 0.4, q => play('jlyHush', q)); const m = S.N.length; S.N.forEach((s, i) => at('n' + i, T0 + s, q => { const last = i === m - 1; play('jlyNote', q, { n: last ? 8 : Math.min(7, i + (9 - m)), g: last ? 1.5 : 0.9 }); const b = av.jlM && av.jlM[JLY_N - 1 - (last ? 0 : m - 1 - i)]; if (b && b.al > 0) { light(b.x, b.g - b.z, last ? 60 : 34, q, last ? 0.3 : 0.2, 0.3, [190, 200, 255]); jlyMotes(b.x, b.g - b.z, q, last ? 12 : 6, JLY_BL, b.g); } }));
    at('wd', T0 + S.T - 0.36, q => play('jlyWide', q, { g: 1.3 })); X.hit(0, (b, x, y, o, v) => { play('jlyZap', b.L, { g: 1.2, k: 0.8 }); play('jlyBloom', b.L); shake(t, 9, 0.28); V.punch = { t0: t, amp: 0.06, x, y }; if (!o) light(x, y, 80, t, 0.3, 0.24, [210, 180, 255]); jlyMotes(x, y, b.L, 12, JLY_ST, v.y); });
  }
  if (id === 'jlyMess') at('wd', T0 + 0.46, q => play('jlyWide', q)); if (id === 'jlyPretty' || id === 'jlyOff') for (let i = 0; i < 4; i++) at('n' + i, T0 + 0.42 + i * 0.34, q => play('jlyNote', q, { n: id === 'jlyOff' ? 7 - i * 2 : [2, 4, 7, 5][i], g: 0.7 })); void n; void B;
};
ART.jellies.cineCam = function (V, a, t, c) {
  const S = a.sf, u = a.actor, H = V.F.living('hero'); if (!S || !H.length) return null; if (!a.blows.length) return se5Bare(V, a, t, c, a.id === 'jlyMess' ? u.x - 250 : u.x - 170, u.x + (a.id === 'jlyMess' ? 130 : 110), a.id === 'jlyMess' ? 1.4 : 1.9, { z: a.id === 'jlyMess' ? 1.35 : 1.6, up: 70 });
  const b = a.blows[a.done ? a.blows.length - 1 : Math.min(a.bi, a.blows.length - 1)], g = b.tgt || a.target, x0 = Math.min(...H.map(h => h.x)), x1 = Math.max(...H.map(h => h.x)); if (a.id === 'jlyAll') return se5Frame(V, a, t, c, x0 - 110, x1 + 120, { z: 1.45, up: 62, y: FIGHT_Y, ease: 4 }); if (a.id === 'jlyShow') return se5Frame(V, a, t, c, x0 - 74, 440, { z: 1.34, up: 92, y: g.y, ease: 4 });
  return se5Frame(V, a, t, c, g.x - 120, g.x + 170, { z: 1.6, up: 62, y: g.y, ease: 4 });
};
{
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments); if (!e.type || !e.type.startsWith('jly') || !e.unit) return r; const V = this, u = e.unit, v = V.of(u), t = e.t != null ? e.t : V.F.t; if (!v) return r;
    if (e.type === 'jlyStung') { V.num(u, null, 0, e.dmg, 'taken', t + 0.05); V.num(u, null, 0, 'STUNG', 'slow', t + 0.16); v.hit = { t0: t, amp: 5, dir: -1, fl: 0.8, hold: 0.04 }; Sfx.play('jlyZap', 0, { g: 0.7, k: 1.3 }); const y = v.y - 26; Fx.kind('jlyBell', { x: v.x + 4, y, fy: v.y, R: 26, T: JLY_ST, seed: 5, t0: t, life: 0.42, dir: 1, hitBehind: u }); jlyMotes(v.x, y, t, 6, JLY_ST, v.y); }
    if (e.type === 'jlyOut') for (let n = e.was; n > Math.max(1, e.n); n--) Sfx.play('jlyGone', 0.05 + 0.07 * (e.was - n), { n: n - 1 });
    if (e.type === 'jlySide') { Sfx.play('jlyZap', 0, { g: 0.9 }); Sfx.play('jlyBloom', 0.01); for (const d of e.list) { const o = V.of(d.u); if (!o) continue; V.num(d.u, null, 0, d.n, 'good', t); o.hit = { t0: t, amp: 5, dir: 1, fl: 0.8, hold: 0.05 }; o.flashT = t; const y = o.y - (o.lift || 0) * -1 - (o.art.hitY || 30); Fx.kind('jlyBell', { x: o.x, y: Math.min(y, o.y - 24), fy: o.y, R: 40, T: JLY_ST, seed: 3 + d.u.id, t0: t, life: 0.55, dir: 1 }); jlyMotes(o.x, o.y - 34, t, 9, JLY_ST, o.y); } }
    return r;
  };
}
if (typeof clbIcons === 'function') clbIcons(A => { A.jlySting = { pal: { a: '#f8f0ff', b: '#d0c0fc', c: '#9c80e8', d: '#6440b0', p: '#ff9cd0' }, rows: ['..aab..', '.abbbc.', 'abpbpcd', 'cccccdd', '.p.c.p.', '.c.p.c.', 'p..c..p'] }; });

// ---------------------------------------------------------------- how they come, and how they go
// lights in the water behind the boat, and then they're over the rail, one after another
ARRIVE.jellies = { len: 2.9, there: true, keys: [[0, 'idle', 0], [2.9, 'idle', 0]], at: () => ({ dx: 0, dy: 0 }), cues: Array.from({ length: 9 }, (_, i) => [0.14 + 0.16 * i, (V, v, t) => { Sfx.play('jlyNote', 0, { n: [0, 2, 1, 4, 3, 5, 4, 7, 6][i], g: 0.6 }); if (!(i % 3)) Sfx.play('jlyDrip', 0.1); const k = (i * 7) % 9, x = 276 + ((k * 5) % 9) * 21, y = swfRail(x); sfkStand(t, 0.5, () => 203, (q, s) => { for (let j = 0; j < 7; j++) { const h = n => hash2(j, n, i + 2), Y = y - 90 * s * (0.4 + h(1)) + 260 * s * s; if (Y < y) se5Px(q, x + (h(2) - 0.5) * 70 * s + (h(3) - 0.5) * 8, Y, h(4) > 0.5 ? '#c8f0ec' : '#78b8c4'); } }); }]) };
// they let go. Up, one at a time, and out
FALL.jellies = { len: 2.8, lie: 0, at: (v, s) => { v.jlDn = s; return { dx: 0, dy: 0 }; }, keys: [[0, 'idle', 0], [2.8, 'idle', 0]], cues: Array.from({ length: 9 }, (_, i) => [0.06 + 0.12 * i, (V, v) => { const n = v.jlN || 1; if (i >= n) return; Sfx.play('jlyGone', 0, { n: 8 - i }); }]) };
