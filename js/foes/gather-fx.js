'use strict';
// A GREAT MOVE GATHERS FIRST (2026-12-24). The user: "a lot of the ultimates feel like they're insta hits without any sort of build up? do you know what i mean?"
// GATHER (js/engine.js) gives a move its build-up: B seconds before a.t0 in which its owner gets ready. This is what everybody's build-up has: the light goes down
// behind them, the ground starts to tremble and trembles harder, the sound of it climbs, the camera creeps in, and then a held breath before it goes.
// What each of them does with that time is its own: GATHER_FX[move] = fn(X, V, a, t), in the enemy's own -fx.js file, called every frame from the turn's start until
// half a second into the move. X is what clbDo gives (at, play, shake, light, live...) and X.s, the seconds since a.t0 (below 0 all through it), X.B, X.S (a.sf), X.F.
// Rules for one: something you can see GROW, that turns into the attack. Never still, never a pause to catch the player out. No rings, no plain dots.
const GATHER_FX = {};
Object.assign(SOUNDS, {
  // a climb: air and a low note going up together, L seconds, cut off dead at the top
  gaRise(S, t, o = {}) { const L = o.L || 2, g = o.g || 1, k = o.k || 1; S.noise(t, L, { filter: 'bandpass', f0: 180 * k, f1: 2400 * k, q: 1.1, gain: 0.16 * g, attack: L * 0.86 }); S.tone(t, L, { type: 'sawtooth', f0: 41 * k, f1: 82 * k, gain: 0.05 * g, attack: L * 0.8 }); S.tone(t, L, { type: 'sine', f0: 55 * k, f1: 165 * k, gain: 0.12 * g, attack: L * 0.8 }); },
  // under everything: the floor humming
  gaHum(S, t, o = {}) { const L = o.L || 2, g = o.g || 1; S.noise(t, L, { filter: 'lowpass', f0: 70, f1: 190, q: 1.2, gain: 0.3 * g, attack: L * 0.7 }); },
  // it goes: the air it was holding, let out
  gaGo(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.thump(t, { f0: 130 * k, f1: 30, dur: 0.42, gain: 0.55 * g }); S.noise(t, 0.4, { filter: 'lowpass', f0: 3200 * k, f1: 200, q: 0.7, gain: 0.34 * g, attack: 0.004 }); },
});
function gatherFx(V, a, t, due, dir) {
  if (t > a.t0 + 0.6) return; const G = GATHER[a.id] || {}, X = clbDo(V, a, t, due, dir), B = a.gB; if (!X.av) return; X.s = t - a.t0; X.B = B; X.S = a.sf || {}; X.F = V.F; X.G = G; X.k = clamp((t - a.up0) / B, 0, 1);
  X.at('gaA', a.up0 + 0.12, T => {
    if (G.dark !== 0) sfkDark(T, B + 0.25, G.dark || 0.42, { in: B * 0.7, out: 0.3, c: G.tint || '#080a18' });
    if (G.rise !== 0) X.play('gaRise', T, { L: B - 0.22, k: G.key || 1, g: G.rise || 1 }); if (G.hum !== 0) X.play('gaHum', T, { L: B - 0.12, g: G.hum || 1 });
  });
  if (G.tremble !== 0) for (let i = 0, n = Math.floor(B / 0.24); i < n; i++) X.at('gaT' + i, a.up0 + 0.3 + i * 0.24, T => { if (T < a.t0 - 0.2 && !(V.shake.t0 + (V.shake.len || 0.2) > T)) X.shake(T, (0.5 + 2.4 * Math.pow(i / n, 2)) * (G.tremble || 1), 0.24); });
  X.at('gaH', a.t0 - 0.3, T => { if (typeof sfkHush === 'function') sfkHush(X.F, T, a.t0 - 0.02, 0.12); });
  if (G.go !== 0) X.at('gaG', a.t0, T => X.play('gaGo', T, { g: G.go || 0.8, k: G.key || 1 }));
  // (its own names for things that happen once: a build-up and the move after it may both have an 'sh0', and the second of them used never to come)
  if (GATHER_FX[a.id]) { const at0 = X.at; X.at = (k, T, fn) => at0('g~' + k, T, fn); GATHER_FX[a.id](X, V, a, t); }
}
// the camera: everybody in the picture, creeping in for as long as it gathers; then back out in a third of a second as it goes. GATHER[move].cam: { z how close, up how high it looks, x0 x1 what it holds }, or 0 for none
function gatherCam(V, a, t, c) {
  const G = GATHER[a.id] || {}, s = t - a.t0, B = a.gB, v = V.of(a.actor); if (!v || s > 0.4 || G.cam === 0 || Settings.motion === 'reduced') return c; const C = G.cam || {}, k = smooth(clamp((s + B) / 0.7, 0, 1)) * (1 - smooth(clamp((s + 0.06) / 0.4, 0, 1))); if (k <= 0) return c;
  const H = V.F.living('hero').map(h => V.of(h).x), u = clamp((s + B) / B, 0, 1), x0 = C.x0 ?? Math.min(...H) - 40, x1 = C.x1 ?? Math.max(v.x, a.actor.x) + (C.pad || 76), z0 = AW / Math.max(120, x1 - x0), z = clamp(Math.min(z0, C.z || 1.5) * lerp(0.94, C.in || 1.08, smooth(u)), 1, 2.2), y = (C.y ?? FIGHT_Y) - (C.up ?? 62);
  return { z: lerp(c.z, z, k), x: lerp(c.x, lerp((x0 + x1) / 2, a.actor.x, (C.lean ?? 0.16) * u), k), y: lerp(c.y, y, k) };
}
// ---------------------------------------------------------------- things several of them use
// long strands of light or water or air bending in to one place, broken along their length, and each one swallowed as it arrives. More of them, and faster, the later it is.
// P(): where they go; k 0..1 how far on it is; o: { R from how far, n how many at the most, T tones dark to light, w, flat: how squashed, spin }
function gaIn(q, p, k, t, o = {}) {
  const T = o.T, n = Math.round((o.n || 14) * (0.3 + 0.7 * k)), R = o.R || 120, sp = (o.sp || 0.9) * (0.7 + 0.8 * k), fl = o.flat || 0.7; for (let i = 0; i < n; i++) {
    const c = t * sp + hash2(i, 1, o.seed || 3), j = Math.floor(c), u = c - j, H = m => hash2(i * 7 + j, m, (o.seed || 3) + 5), a0 = H(1) * TAU, L = 0.16 + 0.16 * H(2), turn = (o.spin ?? 1.1) * (0.6 + 0.8 * H(3)), r0 = R * (0.55 + 0.45 * H(4)), at = z => { const r = r0 * Math.pow(1 - z, 1.7), g = a0 + turn * z * z * 2; return [p.x + Math.cos(g) * r, p.y + Math.sin(g) * r * fl]; };
    const e = Math.min(1, u * 1.25), b = Math.max(0, e - L * Math.min(1, u * 4)), N = Math.max(4, Math.ceil(r0 * (e - b) * 1.7)), w = (o.w || 1.5) * (0.6 + 0.7 * H(5)); if (e - b < 0.01) continue;
    for (let m = 0; m < N; m++) { const z = lerp(b, e, m / N), f = m / N, [x, y] = at(z), h = w * Math.pow(f, 0.6); if (hash2(m >> 1, i, j) > 0.35 + 0.8 * f) continue; q.fillStyle = T[Math.min(T.length - 1, Math.floor(f * T.length))]; const d = Math.max(1, Math.round(h * 1.4)); q.fillRect(Math.round(x), Math.round(y - d / 2), 1 + (d > 1 ? 1 : 0), d); }
  }
}
// the times of n beats that come closer and closer together between s0 and s1 (both below 0). e: how much closer
const gaBeats = (s0, s1, n, e = 1.6) => Array.from({ length: n }, (_, i) => s0 + (s1 - s0) * (1 - Math.pow(1 - i / Math.max(1, n - 1), e)));
// All sixteen dust curls use the same pixel grid. Keep the original precision
// at colour boundaries, and mirror the lookup when the dust travels left.
const gaSkirtGrid = (() => {
  const half = Math.ceil(6.4 * 1.4 * 1.6 * 1.3), width = half * 2 + 1;  // largest possible n below
  const dist = new Float64Array(width * width), angle = new Float64Array(width * width);
  for (let b = -half; b <= half; b++) for (let c = -half; c <= half; c++) {
    const j = (b + half) * width + half + c, X = c / 1.35;
    dist[j] = Math.hypot(X, b); angle[j] = Math.atan2(b, X) * 3;
  }
  return { half, width, dist, angle };
})();
// dust driven out along the floor by something heavy: a low skirt of it, both ways, in curls that roll over and thin out from the back. e.R how far, e.T light to dark, e.dir more of it that way
FX_KINDS.gaSkirt = (q, e, u, dt) => {
  const T = e.T ? [e.T[1], e.T[2], e.T[3] || e.T[2]] : ['#a89880', '#6c5c4c', '#40342c'], S = e.seed || 4, go = 1 - Math.pow(1 - clamp(dt / 0.42, 0, 1), 2.6), f0 = clamp((u - 0.3) / 0.7, 0, 1);
  const { half, width, dist, angle } = gaSkirtGrid;
  for (let i = 0; i < 16; i++) {
    const H = j => hash2(i, j, S), d = i % 2 ? 1 : -1, lead = 0.35 + 0.65 * H(1), way = 1 + 0.35 * d * (e.dir || 0), x = e.x + d * e.R * go * lead * way, y = e.y + (H(2) - 0.5) * e.R * 0.26 * go, r = (2.4 + 4 * H(3)) * (0.5 + 0.9 * go) * Math.min(1.6, e.R / 40), up = r * 0.6 + 7 * u * H(4), n = Math.ceil(r * 1.3);
    const cut = 0.78 + 0.1 * H(5), outer = Math.ceil(1.02 * r);
    for (let b = -n; b <= n * 0.6; b++) {
      const py = Math.round(y - up + b), row = (b + half) * width + half;
      for (let c = -n; c <= n; c++) {
        const j = row + c * d;
        if (dist[j] > outer) continue;
        const X = c / 1.35 * d, px = Math.round(x + c);
        if (hash2(px >> 1, py, i) < f0 * 1.1 + Math.max(0, -X / r) * 0.6) continue;
        const k = dist[j] / (r * (0.9 + 0.12 * Math.sin(angle[j] + i * 2 + dt * 7)));
        if (k > 1) continue;
        const h = Math.hypot(X + 0.5 * r, b - 0.34 * r) / r;
        if (h < cut) continue;
        q.fillStyle = T[k > 0.8 && b < 0 ? 0 : h > 1.02 ? 1 : 2]; q.fillRect(px, py, 1, 1);
      }
    }
    for (let z = 0; z < r * 2.2; z++) { const px = Math.round(x - d * (r * 0.5 + z)), py = Math.round(y - up + r * 0.35 + Math.sin(z * 0.4 + i)); if (hash2(px, i, 3) < 0.25 + z / (r * 2.6) + f0) continue; q.fillStyle = T[z < r ? 1 : 2]; q.fillRect(px, py, 1, 1); }
  }
};
