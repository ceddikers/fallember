'use strict';
// THE FLOCK (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its effects, sounds and cameras. Names of its own start with mur.
const MUR_T = ['#05060f', '#1c1a38', '#5c4468', '#dc9474', '#ffe0b4'], MUR_DU = ['#14142c', '#343450', '#6c6478', '#b0a098', '#f4dcbc'], MUR_WD = ['#1c1420', '#4c3438', '#84604c', '#c49468', '#ffdca4'], MUR_SEA = ['#0c1838', '#1c3860', '#48709c', '#a8c0d4', '#f8f0e0'];
Object.assign(SOUNDS, {
  // wings: a great many of them. L: how long, k how close, up: 1 it's rising, -1 it's going away
  murWings(S, t, o = {}) { const L = o.L || 0.9, k = o.k || 1, g = o.g || 1, n = Math.round(L * 26); for (let i = 0; i < n; i++) { const e = i / n, a = Math.sin(Math.PI * Math.min(1, (e + 0.06))) * (o.up > 0 ? 0.3 + 0.7 * e : o.up < 0 ? 1 - 0.7 * e : 1); S.noise(t + L * e, 0.05, { filter: 'bandpass', f0: (700 + 900 * ((i * 7) % 5) / 5 + 500 * e) * k, f1: 420 * k, q: 0.9, gain: 0.12 * a * g, attack: 0.012 }); } S.noise(t, L, { filter: 'lowpass', f0: 320 * k, f1: 520 * k, gain: 0.16 * g, attack: L * 0.4 }); },
  // what they say to each other, all at once
  murChat(S, t, o = {}) { const n = o.n || 14, L = o.L || 0.6, k = o.k || 1, g = o.g || 1; for (let i = 0; i < n; i++) { const e = (i + 0.7 * ((i * 13) % 7) / 7) / n, f = (2300 + 1500 * ((i * 5) % 7) / 7) * k; S.tone(t + L * e, 0.035 + 0.02 * (i % 3), { type: 'triangle', f0: f, f1: f * (i % 2 ? 1.35 : 0.72), gain: 0.085 * g, attack: 0.005 }); } },
  // it goes past, low
  murPass(S, t, o = {}) { const L = o.L || 1, g = o.g || 1; S.swish(t, { dur: L, f0: 260, fp: 1500, f1: 300, q: 0.7, gain: 0.34 * g, peak: 0.5 }); SOUNDS.murWings(S, t, { L, g: 0.8 * g }); SOUNDS.murChat(S, t + L * 0.2, { L: L * 0.7, n: 20, g }); },
  // it all turns at once
  murTurn(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t, { dur: 0.3 / k, f0: 420 * k, fp: 2400 * k, f1: 800, q: 1, gain: 0.26 * g, peak: 0.4 }); S.thump(t + 0.09 / k, { f0: 90 * k, f1: 46, dur: 0.16, gain: 0.16 * g }); },
  // drawn back: it hums, higher and higher
  murDraw(S, t, o = {}) { const L = o.L || 0.5, g = o.g || 1; S.tone(t, L, { type: 'sawtooth', f0: 70, f1: 150, gain: 0.035 * g, attack: L * 0.6 }); S.noise(t, L, { filter: 'bandpass', f0: 520, f1: 2300, q: 2.4, gain: 0.15 * g, attack: L * 0.7 }); },
  murThru(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.02, f: 2600, q: 1.2, gain: 0.5 * g }); S.swish(t - 0.02 < 0 ? 0 : t, { dur: 0.42, f0: 3600, fp: 1900, f1: 240, q: 0.8, gain: 0.5 * g, peak: 0.12 }); S.thump(t, { f0: 150, f1: 42, dur: 0.22, gain: 0.6 * g }); SOUNDS.murWings(S, t + 0.03, { L: 0.5, up: -1, k: 1.3, g: 1.2 * g }); },
  murGrip(S, t, o = {}) { const g = o.g || 1; for (let i = 0; i < 5; i++) S.burst(t + 0.011 * i, { dur: 0.02, f: 1500 - 190 * i, q: 1.2, gain: 0.3 * g }); S.thump(t + 0.02, { f0: 130, f1: 56, dur: 0.16, gain: 0.5 * g }); S.noise(t + 0.04, 0.4, { filter: 'bandpass', f0: 620, f1: 330, q: 1.8, gain: 0.2 * g, attack: 0.03 }); },
  murSlam(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t, { f0: 116 * k, f1: 32, dur: 0.4, gain: 0.8 * g }); S.burst(t, { dur: 0.05, f: 620 * k, q: 0.7, gain: 0.5 * g }); S.burst(t + 0.02, { dur: 0.03, f: 1300 * k, q: 2, gain: 0.24 * g }); SOUNDS.murWings(S, t + 0.05, { L: 0.55, up: -1, g: 1.1 * g }); },
  // the wall: it creaks like a sail would, and then it comes down like water
  murLean(S, t, o = {}) { const L = o.L || 0.7, g = o.g || 1; S.noise(t, L, { filter: 'bandpass', f0: 180, f1: 420, q: 3, gain: 0.3 * g, attack: L * 0.5 }); S.tone(t, L, { type: 'triangle', f0: 84, f1: 58, gain: 0.08 * g, attack: L * 0.4 }); },
  murCrash(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t, { f0: 100 * k, f1: 34, dur: 0.34, gain: 0.7 * g }); S.noise(t, 0.6, { filter: 'lowpass', f0: 3400 * k, f1: 320, gain: 0.42 * g, attack: 0.004 }); S.noise(t + 0.3, 0.6, { filter: 'bandpass', f0: 700, f1: 1500, q: 0.8, gain: 0.12 * g, attack: 0.3 }); },
  // one bird
  murRise(S, t, o = {}) { const L = o.L || 2.2, g = o.g || 1; SOUNDS.murWings(S, t, { L, up: 1, g: 1.1 * g }); S.tone(t, L, { type: 'sawtooth', f0: 41, f1: 82, gain: 0.05 * g, attack: L * 0.8 }); S.tone(t + L * 0.3, L * 0.7, { type: 'triangle', f0: 123, f1: 164, gain: 0.06 * g, attack: L * 0.6 }); },
  murCry(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; for (const [d, f, a] of [[0, 1, 0.1], [0.012, 1.012, 0.08], [0.02, 1.5, 0.05], [0.03, 0.5, 0.09]]) { S.tone(t + d, 0.2, { type: 'sawtooth', f0: 520 * f * k, f1: 980 * f * k, gain: a * g, attack: 0.03 }); S.tone(t + d + 0.19, 0.62, { type: 'sawtooth', f0: 980 * f * k, f1: 430 * f * k, gain: a * g, attack: 0.01 }); } S.noise(t, 0.8, { filter: 'bandpass', f0: 1500 * k, f1: 1100 * k, q: 2, gain: 0.2 * g, attack: 0.05 }); },
  murBeat(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t - 0.2 < 0 ? 0 : t - 0.2, { dur: 0.5, f0: 90 * k, fp: 700 * k, f1: 110, q: 0.7, gain: 0.8 * g, peak: 0.46 }); S.thump(t, { f0: 84 * k, f1: 26, dur: 0.5, gain: 0.8 * g }); S.noise(t + 0.02, 0.7, { filter: 'lowpass', f0: 1500 * k, f1: 200, gain: 0.34 * g, attack: 0.02 }); },
  murLamp(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.noise(t, 0.12, { filter: 'bandpass', f0: 1500 * k, f1: 500 * k, q: 1.2, gain: 0.12 * g, attack: 0.006 }); S.pluck(t, { f: 420 * k, gain: 0.05 * g, dur: 0.12 }); },
  murStoop(S, t, o = {}) { const L = o.L || 0.6, g = o.g || 1; S.swish(t, { dur: L, f0: 500, fp: 3400, f1: 2600, q: 1.6, gain: 0.44 * g, peak: 0.94 }); S.tone(t, L, { type: 'sine', f0: 900, f1: 240, gain: 0.08 * g, attack: L * 0.6 }); },
  murFall(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 120, f1: 24, dur: 0.7, gain: 1 * g }); S.burst(t, { dur: 0.08, f: 500, q: 0.6, gain: 0.7 * g }); S.noise(t, 0.9, { filter: 'lowpass', f0: 4200, f1: 180, gain: 0.5 * g, attack: 0.003 }); SOUNDS.murWings(S, t + 0.08, { L: 1.2, up: -1, k: 1.2, g: 1.5 * g }); },
  // it's got something of yours
  murTook(S, t) { [1318, 988, 740].forEach((f, i) => S.pluck(t + 0.06 * i, { f, gain: 0.07, dur: 0.16 })); S.noise(t, 0.2, { filter: 'bandpass', f0: 2400, f1: 900, q: 2, gain: 0.08, attack: 0.02 }); },
  murShut(S, t) { S.swish(t, { dur: 0.3, f0: 1900, fp: 900, f1: 260, q: 1, gain: 0.3, peak: 0.6 }); S.thump(t + 0.2, { f0: 120, f1: 50, dur: 0.18, gain: 0.36 }); },
  murOpen(S, t) { SOUNDS.murWings(S, t, { L: 0.8, up: -1, k: 1.15, g: 1.2 }); SOUNDS.murChat(S, t + 0.1, { L: 0.6, n: 16 }); },
  murBreak(S, t) { SOUNDS.murChat(S, t, { L: 0.5, n: 24, g: 1.4, k: 1.1 }); S.thump(t, { f0: 110, f1: 40, dur: 0.24, gain: 0.4 }); },
  murGo(S, t) { SOUNDS.murWings(S, t, { L: 2, up: -1, g: 1.3 }); SOUNDS.murChat(S, t + 0.2, { L: 1.5, n: 26, g: 0.8 }); },
});

// ---------------------------------------------------------------- what's left where it hit
// torn right through: one long rip with a barb or two off it
FX_KINDS.murRip = (q, e, u, dt) => { const T = e.T || MUR_T, o = bxPop(dt, 0.06), f = bxFade(u, 0.42), a = e.a, R = e.R, c = Math.cos(a), s = Math.sin(a), at = (k, d) => [e.x + c * R * k * o - s * d, e.y + s * R * k * o + c * d]; const L = (k0, k1, d0, d1, w, n) => { const P = []; for (let i = 0; i <= 12; i++) { const z = i / 12; P.push([...at(lerp(k0, k1, z), d0 + (d1 - d0) * z * z), w * Math.pow(Math.sin(Math.PI * Math.pow(z, 0.7)), 0.8) * (1 - 0.6 * u)]); } hrStroke(q, P, T, f, e.seed + n, 1); }; L(-0.9, 1.35, 0, 0, R * 0.16, 0); L(-0.3, 0.95, -3, -R * 0.42, R * 0.08, 3); L(-0.4, 0.8, 3, R * 0.4, R * 0.075, 7); };
// four fingers and a thumb, shut on them
FX_KINDS.murGrab = (q, e, u, dt) => { const T = e.T || MUR_T, o = bxPop(dt, 0.07), f = bxFade(u, 0.4), R = e.R; for (let j = 0; j < 5; j++) { const sd = j < 2 ? -1 : 1, k = j < 2 ? j : j - 2, y0 = -0.62 + k * 0.32, P = []; for (let i = 0; i <= 10; i++) { const z = i / 10, x = sd * R * (1.02 - 0.86 * Math.pow(z, 1.5) * o) * (1 - 0.08 * k), y = R * (y0 + 0.5 * z - 0.24 * Math.sin(Math.PI * z)); P.push([e.x + x, e.y + y, (R * 0.1 * Math.sin(Math.PI * (0.16 + 0.8 * z)) + 0.4) * (1 - 0.5 * u)]); } hrStroke(q, P, T, f, e.seed + j * 5, 1); } };
// put down hard: it goes out low both ways along the boards, and up in the middle
FX_KINDS.murStamp = (q, e, u, dt) => { const T = e.T || MUR_T, o = bxPop(dt, 0.06), f = bxFade(u, 0.36), R = e.R, Y = (e.fy != null ? e.fy : e.y + 20) - 1, g = 1 - Math.exp(-dt * 7); for (const [s, l, h, w] of [[-1, 1.5, 0.34, 0.13], [1, 1.5, 0.34, 0.13], [-1, 0.95, 0.86, 0.11], [1, 0.95, 0.86, 0.11], [-1, 0.34, 1.24, 0.09]]) { const P = []; for (let i = 0; i <= 10; i++) { const z = i / 10; P.push([e.x + s * R * l * z * o * (0.7 + 0.4 * g), Y - R * h * Math.pow(z, 1.35) * o * (0.8 + 0.3 * g), R * w * Math.pow(1 - z, 0.6) * (1 - 0.5 * u) + 0.4]); } hrStroke(q, P, T, f, e.seed + l * 9 + s, 1); } };
// a wall came down there: a few long ones, straight down, each its own length
FX_KINDS.murDrop = (q, e, u, dt) => { const T = e.T || MUR_T, o = clamp(dt / 0.05, 0, 1), f = bxFade(u, 0.4), R = e.R, Y = e.fy != null ? e.fy : e.y + 20; for (let j = 0; j < 5; j++) { const h = hash2(j, e.seed, 7101), x = e.x + (j - 2) * R * 0.36 + 5 * h, top = Y - R * (0.9 + 0.9 * hash2(j, e.seed, 7103)), P = []; for (let i = 0; i <= 8; i++) { const z = i / 8; P.push([x + (1 - z) * R * 0.5, lerp(top, Y - 2, z * o), R * (j === 2 ? 0.12 : 0.075) * Math.pow(z, 0.7) * (1 - 0.6 * u) + 0.3]); } hrStroke(q, P, T, f, e.seed + j * 3, 1); } };
// the end of a wing went through them: two great feathers of it
FX_KINDS.murPlume = (q, e, u, dt) => { const T = e.T || MUR_T, o = bxPop(dt, 0.07), f = bxFade(u, 0.42), R = e.R; for (const [d, l, w, n] of [[0, 1.25, 0.2, 0], [0.42, 0.9, 0.14, 4], [-0.36, 0.78, 0.12, 9]]) { const a = e.a + d, L = R * 1.5 * l * o, P = []; for (let i = 0; i <= 12; i++) { const z = i / 12, b = a + 0.5 * (z - 0.5); P.push([e.x + Math.cos(b) * L * (z - 0.5), e.y + Math.sin(b) * L * (z - 0.5), R * w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + z * 0.92)), 0.7) * (1 - 0.5 * u)]); } hrStroke(q, P, T, f, e.seed + n, 1); } };

// ---------------------------------------------------------------- the dawn behind the one bird, and the lamps. Painted a bit at a time before it's wanted: murWarm
const MUR_JB = {}, murJob = (k, G, all = true) => { const j = MUR_JB[k] || (MUR_JB[k] = { g: G(), v: null }); while (!j.v) { const e = j.g.next(); if (e.done) j.v = e.value; if (!all) break; } return j.v; };
function* murSkyG() {
  const P = 48, W = AW + 2 * P, H = 150 + P, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), m = g.createImageData(W, H), b = new Uint32Array(m.data.buffer), K = ['#0c1838', '#142450', '#1f3468', '#34487c', '#58608c', '#8c7494', '#c08c90', '#eca888', '#fcce94', '#ffeab8'].map(PK);
  for (let y = 0; y < H; y++) { if (y % 5 === 4) yield; const Y = y - P, k = clamp(Y / 150, 0, 1); for (let x = 0; x < W; x++) { const X = x - P, n = Math.exp(-Math.pow((X - 545) / 300, 2)), q = flbNoise(X / 112, Y / 11, 501) * 0.6 + flbNoise(X / 35, Y / 5.4, 502) * 0.36, v = 1.5 + 3.6 * Math.pow(k, 1.2) + 5 * n * Math.pow(k, 1.9) + (q > 0.55 ? (q - 0.55) * 9 * (0.4 + k) : 0), i = Math.floor(v), f = v - i; b[y * W + x] = K[clamp(i + (f > bayer(x, y) ? 1 : 0), 0, 9)]; } }
  // (their own mast and what's tied to it are in front of the sky: wherever there's wood or rope in the picture of the place, there's none of this)
  const S = Stage.cache && Stage.cache.fleet, bg = S && S.bg, M = Stage.M, out = document.createElement('canvas'); out.width = AW; out.height = 240; yield;
  if (bg) {
    const N = 340, d = bg.getContext('2d').getImageData(M, M, AW, 240).data, at = (x, y) => (y * AW + x) * 4, warm = (x, y, k) => { const i = at(x, y); return d[i] > d[i + 2] * k; }; yield; for (let y = 0; y < 150; y++) for (let x = 0; x < N; x++) if (warm(x, y, 0.8)) b[(y + P) * W + x + P] = 0; for (let x = 28; x < 62; x++) if (warm(x, 0, 0.8)) for (let y = 0; y < P; y++) b[y * W + x + P] = 0; yield;
    // and what the sea looks like with the far lamps out: each one's light, and what the water shows of it, gone over with the water beside it
    const q = out.getContext('2d'), o = q.createImageData(AW, 240), e = new Uint32Array(o.data.buffer); for (const [x0, y0, s] of FIELDS.fleet.lampsAt || []) { const X = Math.round(x0), Y = Math.round(y0); for (let y = Math.max(0, Y - 3); y < Math.min(240, Y + 6 + 18 * s); y++) for (let x = Math.max(0, X - 4); x <= Math.min(AW - 1, X + 4); x++) { if (!warm(x, y, 0.72) || d[at(x, y)] < 40) continue; let c = 0; for (let j = 3; j < 22 && !c; j++) for (const g of [-1, 1]) { const u = x + g * j; if (u > 0 && u < AW && !warm(u, y, 0.62)) { const i = at(u, y); c = packRGB(d[i], d[i + 1], d[i + 2]); break; } } e[y * AW + x] = c || packRGB(16, 24, 58); } } q.putImageData(o, 0, 0);
  }
  g.putImageData(m, 0, 0); return { c, P, out };
}
function murWarm() { if (!MUR_SL) { murSlots(); return; } if (!MUR_FS) { murFold(); for (const k of ['sp', 'ha', 'wa', 'bi', 'bf', 'r']) murOrd(k); murSt(); return; } if (!MUR_JB.sky || !MUR_JB.sky.v) murJob('sky', murSkyG, false); }
// how dark it's got at this height on the picture (its shadow comes from the back to the front), and when it's light again
const murShade = (S, z, y) => murK(z, 0.7 + 1.5 * clamp((y - 150) / 150, 0, 1), 1.1 + 1.5 * clamp((y - 150) / 150, 0, 1)) * (1 - murK(z, S.D + 0.35 + 0.5 * clamp((240 - y) / 90, 0, 1), S.D + 1.2 + 0.5 * clamp((240 - y) / 90, 0, 1)));
function murNightfall(S, z, C) {
  const g = C.g, F = typeof FIELDS !== 'undefined' ? FIELDS[Stage.field] : null, t = C.t, on = Stage.field === 'fleet' || Stage.field === 'fleetlate'; a6On(C);
  const k = murK(z, 0.2, 1.9) * (1 - murK(z, S.D + 0.3, S.D + 1.7)); if (on && k > 0) { const s = murJob('sky', murSkyG); g.globalAlpha = Math.round(k * 24) / 24; g.drawImage(s.c, 0, 0, s.c.width, s.P + 150, -s.P, -s.P, s.c.width, s.P + 150); g.globalAlpha = 1; }
  const lamps = () => {
    // the lamps
  { const o = murJob('sky', murSkyG).out; for (let y = 120; y < 236; y += 4) if (murShade(S, z, y + 6) > 0.5) g.drawImage(o, 0, y, AW, 4, 0, y, AW, 4); }
  if (F.pass) F.pass.forEach((b, i) => { const L = AW + 160, x = ((b.sd * 97 + t * b.v) % L) - 90, y = b.y + 1.4 * Math.sin(t * 0.9 + i * 2), a = murShade(S, z, b.y + 8), X = Math.round(x) + b.lamp[0], Y = Math.round(y - b.Y) + b.lamp[1]; if (x > AW + 20 || a < 0.5) return; g.fillStyle = '#141a3c'; g.fillRect(X - 1, Y - 1, 4, 4); for (let j = 0; j < 24; j++) for (let i = -4; i < 5; i++) if (bayer(X + i, j) < 0.8 - j * 0.02) { g.fillStyle = j & 2 ? '#16234e' : '#101a40'; g.fillRect(X + i, Math.round(y) + 2 + j, 1, 1); } });
  };
  // the water, and then the boards, go dark under it
  if (on && F) lamps(); g.save(); g.globalCompositeOperation = 'multiply'; for (let y = 151; y < AH + LPAD; y += 3) { const a = murShade(S, z, y); if (a <= 0.01) continue; g.globalAlpha = 0.86 * Math.round(a * 12) / 12; g.fillStyle = '#3c4478'; g.fillRect(-LPAD, y, AW + 2 * LPAD, 3); } g.restore(); g.globalAlpha = 1; if (!on || !F) return;
  // theirs is the last. The first beat puts it out
  if (z > S.T[0] + 0.04 && z < S.D + 0.95) { const a = 0.1 * Math.sin(t * 1.1), [X, Y] = FLEET.lamp, x = Math.round(X + Math.sin(a) * 18), y = Math.round(Y - 18 + Math.cos(a) * 18); g.fillStyle = '#1c1a2c'; g.fillRect(x - 3, y - 2, 7, 9); g.fillStyle = '#2c2838'; g.fillRect(x - 2, y - 1, 5, 7); if (z < S.T[0] + 0.7) { g.fillStyle = '#c86830'; g.fillRect(x, y + 3, 1, 2); } }
}
// ---------------------------------------------------------------- its eye. The one light there is in it
function murEye(M, v, t) {
  const a = M.a, S = a && a.sf; if (!S || S.m !== 'bird' || !S.FP) return; const z = M.z, op = murK(z, S.up - 0.1, S.up + 0.14) * (z > S.D ? 0 : 1); if (op <= 0) return; const c = murBirdC(S, z), fo = murK(z, S.T[3] + 0.42, S.T[3] + 0.86); let x = c.x + (170.5 - MUR_CX) * MUR_G, y = c.y + (98 - MUR_CY) * MUR_G + c.hd, dx = 1, dy = 0; if (fo > 0) { const P = S.FP, j = clamp((murFoldS(S, z) - 27) / P.step, 0, P.n - 1) | 0; x = lerp(x, P.X[j], fo); y = lerp(y, P.Y[j], fo); dx = lerp(1, P.TX[j], fo); dy = lerp(0, P.TY[j], fo); }
  if (M.sh) { x += M.sh.x; y += M.sh.y; }          // (whoever it was going for has gone down, and it's all gone over to somebody else)
  const b = M.fr.b, W = MUR_W, set = (X, Y, k) => { X = Math.round(X - MUR_X0); Y = Math.round(Y - MUR_Y0); if (X > 1 && Y > 1 && X < W - 2 && Y < MUR_H - 2) b[Y * W + X] = k; }, h = 1.6 * op, D = PK('#04050c'); for (let i = -9; i <= 9; i++) for (let j = -4; j <= 4; j++) if ((i * i) / 81 + (j * j) / 16 < 1) set(x + i * dx - j * dy, y + i * dy + j * dx, D); for (let i = -5.5; i <= 5.5; i += 0.5) for (let j = -h; j <= h; j += 0.5) if (Math.abs(j) < h * (1 - Math.abs(i) / 7)) set(x + i * dx - j * dy, y + i * dy + j * dx, Math.abs(i) < 2.6 && Math.abs(j) < 1 ? 0xffd0f4ff : 0xff58a8ff);
}

// ---------------------------------------------------------------- everything a move does
const murCalm = () => Settings.motion === 'reduced';
ART.flock.actFx = function (V, a, t, due, dir) {
  const S = a.sf; if (!S || !MUR_DO[S.m]) return; const X = clbDo(V, a, t, due, dir), { u, T0, at, play, shake } = X, F = V.F, B = a.blows, calm = murCalm();
  if (S.m === 'loose') { at('o', T0 + 0.02, q => play('murOpen', q)); return; }
  if (S.m === 'spear') {
    at('a', T0 + 0.05, q => { play('murTurn', q); play('murWings', q, { L: 0.7, g: 0.8 }); }); if (S.p === 2) at('p1', T0 + 0.72, q => play('murDraw', q, { L: 0.42, g: 0.8 })); at('p2', T0 + S.T - 0.74, q => { play('murDraw', q, { L: 0.6 }); play('murChat', q + 0.1, { L: 0.4, n: 9, g: 0.6 }); });
    at('g', T0 + S.T - 0.1, q => { play('murThru', q + 0.06); });
    at('h', T0 + S.T, q => { shake(q, 9, 0.26); const P = S.pth; if (!P) return; const F0 = V.F; // what it's done to the air, on both sides of where it went
      sfkStand(q - 0.02, 0.42, 5e5, (c, s) => { if (View.F !== F0) return; const f = clamp((s - 0.1) / 0.3, 0, 1); for (const [e, w, l0, l1] of [[-15, 2.4, 170, -90], [13, 3, 120, -140], [22, 1.5, 60, -150]]) { const L = [], h = Math.min(1, s / 0.07); for (let i = 0; i <= 14; i++) { const j = clamp((S.sA - l0 + (l0 - l1) * h * i / 14) / P.step, 0, P.n - 1) | 0; L.push([P.X[j] - P.TY[j] * e * (1 + 0.5 * s), P.Y[j] + P.TX[j] * e * (1 + 0.5 * s), w * Math.sin(Math.PI * i / 14) * (1 - 0.5 * f) + 0.2]); } hrStroke(c, L, MUR_DU, f, 3 + e, 1); } });
      a6Toss(S.gx - 4, S.gy - 20, q, 26, MUR_T, { a: 172, fan: 60, sp: 330, g: 120, w: 8, h: 20, len: 9, life: 0.6, hot: 4.6, seed: 5 }); a6Toss(S.gx - 40, S.gy + 2, q + 0.05, 16, MUR_WD, { a: 200, fan: 60, sp: 190, g: 420, w: 90, len: 6, life: 0.7, floor: S.gy + 8, seed: 8 }); });
    at('r', T0 + S.T + 0.5, q => play('murPass', q, { L: 0.8, g: 0.7 })); at('e', T0 + S.T + 1.3, q => play('murTurn', q, { k: 0.8, g: 0.7 }));
  }
  if (S.m === 'hand') {
    at('a', T0 + 0.04, q => { play('murTurn', q, { k: 0.8 }); play('murWings', q, { L: 0.9, up: 1 }); }); at('o', T0 + S.T - 0.46, q => play('murDraw', q, { L: 0.3, g: 0.6 }));
    at('g', T0 + S.T, q => { play('murGrip', q); shake(q, 6, 0.2); a6Toss(S.gx, S.gy - 22, q, 16, MUR_T, { a: -90, fan: 200, sp: 170, g: 200, w: 26, h: 24, len: 6, life: 0.5, seed: 3 }); }); at('u', T0 + S.T + 0.3, q => play('murLean', q, { L: S.U - S.T - 0.42, g: 0.9 })); at('c', T0 + S.U - 0.18, q => play('murTurn', q, { k: 1.4, g: 1.2 }));
    at('d', T0 + S.U, q => { play('murSlam', q); shake(q, 13, 0.36); a6Toss(S.gx, S.gy - 1, q, 30, MUR_WD, { a: -90, fan: 150, sp: 260, g: 560, w: 40, len: 8, life: 0.8, floor: S.gy + 10, hot: 4.8, seed: 6 }); a6Toss(S.gx, S.gy - 3, q, 22, MUR_DU, { a: -90, fan: 176, sp: 200, g: 60, w: 60, len: 7, life: 0.6, seed: 9 }); }); at('w', T0 + S.U + 0.5, q => play('murPass', q, { L: 0.9, g: 0.6 }));
  }
  if (S.m === 'wall') {
    at('a', T0 + 0.04, q => { play('murTurn', q, { k: 0.7 }); play('murWings', q, { L: 1.1, up: 1, g: 1.1 }); play('murLean', q + 0.2, { L: 0.9, g: 0.7 }); }); at('s', T0 + 0.35, q => sfkDark(q, S.end - 0.8, 0.24, { in: 0.8, out: 0.8, y: -3e5, c: '#05081c' })); at('l', T0 + 1.0, q => play('murLean', q, { L: 0.5 }));
    // it comes up out of the water, and some of the water comes with it
    for (let i = 0; i < 6; i++) at('v' + i, T0 + 0.3 + 0.09 * i, q => a6Toss(376 - 11 * i, 232 + 22 * i, q, 10, MUR_SEA, { a: -90, fan: 50, sp: 170, g: 420, w: 26, len: 6, life: 0.7, hot: 4.4, y: 232 + 22 * i, seed: 20 + i }));
    S.L.forEach(e => { at('f' + e.i, T0 + e.T - 0.3, q => play('murLean', q, { L: 0.3, g: 0.8 })); at('d' + e.i, T0 + e.T, q => { play('murCrash', q, { k: 1 + 0.08 * e.i }); shake(q, 8 + 2 * e.i, 0.24); a6Toss(e.gx - 14, e.gy + 1, q + 0.03, 24, MUR_WD, { a: -96, fan: 120, sp: 210, g: 520, w: 110, h: 14, len: 7, life: 0.75, floor: e.gy + 12, hot: 4.7, seed: 30 + e.i }); a6Toss(e.gx - 30, e.gy - 6, q + 0.03, 18, MUR_T, { a: 200, fan: 90, sp: 220, g: 180, w: 90, h: 20, len: 7, life: 0.55, seed: 34 + e.i }); }); at('b' + e.i, T0 + e.T + 0.62, q => a6Toss(360, e.gy + 4, q, 14, MUR_SEA, { a: -70, fan: 70, sp: 170, g: 420, w: 30, len: 6, life: 0.7, hot: 4.6, y: e.gy + 6, seed: 40 + e.i })); });
    at('w', T0 + S.end - 1.0, q => play('murWings', q, { L: 0.8, g: 0.7 }));
  }
  if (S.m === 'bird') murBirdFx(X, V, a, t, S, calm);
};
function murBirdFx(X, V, a, t, S, calm) {
  const { T0, at, play, shake } = X, F = V.F, T = S.T, D = S.D;
  at('sk', T0 + 0.05, q => a6Pic(q, S.end - 0.1, 'back', C => murNightfall(S, murZNow(V, a, C.t), C), { z: -4 }));
  at('a', T0 + 0.05, q => { play('murTurn', q, { k: 0.7 }); play('murRise', q + 0.1, { L: 2.2 }); play('murChat', q + 0.4, { L: 1.4, n: 26, g: 0.7 }); }); for (let i = 0; i < 9; i++) at('l' + i, T0 + 0.98 + 0.135 * i, q => play('murLamp', q, { k: 0.8 + 0.07 * ((i * 5) % 7), g: 0.7 + 0.05 * i }));
  at('y', T0 + S.up + 0.02, q => { play('murCry', q, { g: 1.1 }); shake(q + 0.05, 3, 0.4); });
  // each beat: the air it moves lies the sea down flat, and takes whatever's loose along the boards
  [0, 2].forEach((i, n) => {
    at('w' + n, T0 + T[i] - 0.3, q => play('murBeat', q + 0.28, { k: 1 - 0.08 * n, g: 1.1 })); at('b' + n, T0 + T[i], q => { shake(q, 10 + 3 * n, 0.34); const F0 = V.F; if (!n) play('murLamp', q + 0.05, { k: 0.5, g: 1.6 });
      sfkStand(q, 0.75, -2.4e5, (c, s) => { if (View.F !== F0) return; for (let j = 0; j < 34; j++) { const h = k => hash2(j, k, 7201 + n), y = 164 + 190 * Math.pow(h(1), 1.2), sg = h(2) > 0.4 ? 1 : -1, w = s - 0.16 * h(3); if (w < 0 || w > 0.5) continue; const x = 355 + sg * (40 + 620 * w * (0.6 + 0.6 * h(4))), l = (18 + 50 * h(5)) * (1 - w * 1.6) * (0.5 + (y - 150) / 160); if (l < 2) continue; const wt = x > FLEET.edge(y) + 6; c.fillStyle = wt ? (h(6) > 0.6 ? '#e8d8c8' : '#7c94b4') : h(6) > 0.6 ? '#c49c74' : '#6c5454'; c.fillRect(Math.round(x), Math.round(y), Math.round(l), 1); if (h(7) > 0.6) c.fillRect(Math.round(x + l * 0.3), Math.round(y) + 1, Math.round(l * 0.4), 1); } });
      for (let j = 0; j < 5; j++) a6Toss(395 + 52 * j, 222 + 24 * ((j * 3) % 5), q + 0.03 * j, 12, MUR_SEA, { a: -50, fan: 60, sp: 230, g: 420, w: 40, len: 9, life: 0.8, hot: 4.7, y: 222 + 24 * ((j * 3) % 5), seed: 50 + j + 7 * n }); });
    at('k' + n, T0 + T[i + 1] - 0.16, q => play('murTurn', q, { k: 0.8, g: 1.4 })); at('j' + n, T0 + T[i + 1], q => { shake(q, 7 + 2 * n, 0.24); play('murBeat', q + 0.02, { k: 1.3, g: 0.6 }); }); });
  [0, 1, 2, 3].forEach(i => at('t' + i, T0 + T[i], q => { const g = S.W[i]; a6Toss(g.x, g.y - 18, q, 20, MUR_T, { a: 40, fan: 90, sp: 260, g: 160, w: 14, h: 24, len: 9, life: 0.55, hot: 4.7, seed: 60 + i }); a6Toss(g.x, g.y + 1, q, 12, MUR_WD, { a: -30, fan: 60, sp: 170, g: 420, w: 40, len: 6, life: 0.6, floor: g.y + 8, seed: 64 + i }); }));
  // it folds, and there's a moment with no sound in it at all
  at('f', T0 + T[3] + 0.42, q => { play('murTurn', q, { k: 0.6, g: 1.2 }); play('murWings', q, { L: 0.7, up: -1, g: 0.8 }); }); at('hs', T0 + D - 0.62, q => { if (typeof sfkHush === 'function') sfkHush(F, q, T0 + D, 0.12); }); at('cr', T0 + D - 0.66, q => play('murCry', q, { k: 1.25, g: 0.7 })); at('st', T0 + D - 0.44, q => play('murStoop', q, { L: 0.44 }));
  at('d', T0 + D, q => {
    play('murFall', q); play('murSlam', q, { k: 0.8, g: 0.9 }); shake(q, 18, 0.55); const F0 = V.F, P = S.FP, c = { x: S.cx, y: S.cy };
    // it's ploughed right through the place: a long tear along the boards, and what was in it
    sfkStand(q, 0.8, -2.3e5, (g, s) => { if (View.F !== F0) return; const f = clamp((s - 0.3) / 0.5, 0, 1); for (const [e, w, n] of [[-34, 2.6, 1], [-12, 1.6, 4], [6, 4.4, 2], [27, 1.8, 5], [40, 2.8, 3]]) { const L = [], h = Math.min(1, s / 0.12); for (let i = 0; i <= 16; i++) { const z = i / 16; L.push([c.x + 92 - e * 0.5 - 260 * z * h + 3 * (hash2(i, n, 77) - 0.5), c.y - 26 + e + 66 * z * h + 4 * (hash2(i, n, 78) - 0.5), w * h * (0.55 + 0.9 * hash2(i, n, 79)) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + z)), 0.7) + 0.3]); } hrStroke(g, L, MUR_WD, f, 11 + n, 1); } });
    for (const h of sfkRow(F).H) { a6Toss(h.x, h.y - 4, q, 30, MUR_WD, { a: 214, fan: 120, sp: 330, g: 520, w: 40, len: 10, life: 0.9, floor: h.y + 10, hot: 4.8, seed: h.x & 31 }); a6Toss(h.x - 10, h.y - 20, q, 30, MUR_T, { a: 190, fan: 130, sp: 300, g: 40, w: 40, h: 30, len: 9, life: 0.8, hot: 4.8, seed: h.y & 31 }); } });
  at('o', T0 + D + 0.3, q => { play('murChat', q, { L: 1.4, n: 34 }); play('murPass', q + 0.35, { L: 1.3 }); });
}
const murZNow = (V, a, t) => { const v = V.of(a.actor); return v ? murClock(v, a, t) : t - a.t0; };

// ---------------------------------------------------------------- where it's looked at from. The big one's the whole picture, all the way through
ART.flock.cineCam = (V, a, t, c) => {
  const S = a.sf; if (!S || murCalm() || !MUR_DO[S.m] || S.m === 'loose') return null; const u = a.actor, z = murZNow(V, a, t), g = B => B && B.x != null ? B : S.g;
  if (S.m === 'spear') { const w = z - S.T; return w < 0 ? se5Frame(V, a, t, c, S.gx - 60, u.x + 138, { z: 1.32, up: 82, ease: 5, stay: 1.1 }) : se5Frame(V, a, t, c, 0, w > 0.9 ? u.x + 130 : 560, { z: 1.12, up: 92, ease: 3.4, stay: 1.1 }); }
  if (S.m === 'hand') return se5Frame(V, a, t, c, S.gx - 190, S.gx + 290, { z: 1.24, up: 112, ease: 4.4, stay: 0.7 });
  if (S.m === 'wall') return se5Frame(V, a, t, c, 50, 600, { z: 1.12, up: 98, ease: 4, stay: 0.8 });
  const w = z - S.D, k = murK(w, -0.28, -0.02) * (1 - murK(w, 0.3, 0.9)); return se5Frame(V, a, t, c, 60 * k, AW - 60 * k, { z: 1 + 0.16 * k, up: 108 - 34 * k, ease: k > 0 ? 12 : 3, stay: 1.7 });
};
// ---------------------------------------------------------------- whoever's in its hand goes where it goes. If the first one was blocked clean it's got nobody, and it comes down on them all the same
SE5_POS.push((v, t, o) => {
  const F = View.F, a = F && (F.act || View.shownLast(t)); if (!a || a.id !== 'murHand' || !a.sf || a.sf.m !== 'hand') return null; const b = a.blows[0], S = a.sf; if (!b || !b.grade || b.grade === 'clean' || b.key === 'dodge' || (b.tgt || a.target) !== v.u) return null;
  const z = murZNow(View, a, t); if (z < S.T || z > S.U + 0.5) return null; const h = murHandZ(S, z, a.actor), k = clamp((z - S.U) / 0.3, 0, 1), up = z < S.U ? h.up : 9 * 4 * k * (1 - k); if (up <= 0 && Math.abs(h.dx) < 0.2) return null; return { x: (o && o.x != null ? o.x : v.x) + h.dx, y: o && o.y != null ? o.y : v.y, up: ((o && o.up) || 0) + up };
});
// ---------------------------------------------------------------- what it has to have on the stage all the time: those of them that are behind somebody, and what the water shows
function murState(v, p, t, a) { const M0 = MUR_SEEN.get(v); if (M0 && M0.F === View.F && M0.off && (Math.abs(M0.off.x) > 0.5 || Math.abs(M0.off.y) > 0.5) && !v.u.down) { v.x = Math.round(v.u.x + M0.off.x); const y = v.u.y + M0.off.y; v.y = Math.round(clamp(y, 215, 345)); v.lift = Math.round(y) - v.y; }
  sfkProp(v, '!murBk', () => -2e5, q => { const M = MUR_SEEN.get(v); if (!M || !M.bk || v.alpha <= 0 || v.u.off) return; const b = M.bk; if (b.x1 <= b.x0 || b.y1 <= b.y0) return; const a0 = q.globalAlpha; q.globalAlpha = a0 * v.alpha; q.drawImage(b.c, 0, 0, b.x1 - b.x0, b.y1 - b.y0, MUR_X0 + b.x0, MUR_Y0 + b.y0, b.x1 - b.x0, b.y1 - b.y0); q.globalAlpha = a0; }); if (!v.u.down) try { murWarm(); } catch (e) { if (!murWarm.no) { murWarm.no = 1; console.error(e); } } }
// (the water draws everybody it has standing in it upside down, a line at a time. This one's done its own)
if (typeof a6WetDraw === 'function') { const w0 = a6WetDraw; a6WetDraw = function () { const V = typeof View === 'undefined' ? null : View, L = V && V.vis ? V.vis.filter(v => murIs(v.u)) : []; if (!L.length) return w0.apply(this, arguments); const X = L.map(v => v.x); L.forEach(v => { v.x = null; }); try { return w0.apply(this, arguments); } finally { L.forEach((v, i) => { v.x = X[i]; }); } }; }
// it takes something of theirs: you can see it go
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e && e.type === 'murTook' && e.unit && e.by) { const h = this.of(e.unit), v = this.of(e.by), t = this.F.t, C = MUR_FC[e.id] || '#ffffff', F0 = this.F; Sfx.play('murTook', 0.05); if (h && v) { const x0 = h.x, y0 = h.y - 26, x1 = v.x, y1 = v.y - 84; sfkStand(t, 0.95, 6e5, (q, s) => { if (View.F !== F0) return; for (let i = 0; i < 9; i++) { const k = clamp((s - 0.035 * i) / 0.62, 0, 1); if (k <= 0 || k >= 1) continue; const m = k * k * (3 - 2 * k), x = lerp(x0, x1, m) + 13 * Math.sin(i * 2.1 + s * 7) * Math.sin(Math.PI * m), y = lerp(y0, y1, m) - 52 * Math.sin(Math.PI * m) + 9 * Math.cos(i * 1.7 + s * 6) * Math.sin(Math.PI * m); q.fillStyle = '#05060f'; q.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 2); q.fillStyle = C; q.fillRect(Math.round(x), Math.round(y) - 1, 2, 2); } }); } } if (e && e.type === 'murShut' && e.unit && e.lump) Sfx.play('murShut', 0.02); return r; }; for (const k in on0) View.on[k] = on0[k]; }
