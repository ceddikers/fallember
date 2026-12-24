'use strict';
// AREA 5'S STORY SOUNDS (2026-12-24): the sea, the ropes, the lamp and the lighthouse. Played by js/area5-story.js, js/area5-events.js and js/bothofus.js.
Object.assign(SOUNDS, {
  // the sea against the side of the boat
  a5Lap(S, t) { for (const [d, g, f] of [[0, 0.1, 520], [0.9, 0.07, 640], [2.1, 0.09, 460]]) { S.noise(t + d, 0.9, { filter: 'lowpass', f0: f, f1: 210, q: 0.6, gain: g, attack: 0.3 }); S.noise(t + d + 0.36, 0.4, { filter: 'bandpass', f0: 1500, f1: 700, q: 0.8, gain: g * 0.24, attack: 0.14 }); } },
  a5Under(S, t) { S.tone(t, 2.6, { f0: 48, f1: 38, gain: 0.3, attack: 0.9 }); S.tone(t + 0.3, 2.1, { f0: 72, f1: 56, gain: 0.12, attack: 0.8 }); S.noise(t, 2.2, { filter: 'lowpass', f0: 180, f1: 90, q: 0.8, gain: 0.22, attack: 0.9 }); for (let i = 0; i < 6; i++) S.tone(t + 0.7 + i * 0.21, 0.09, { f0: 260 + 60 * (i % 3), f1: 520 + 90 * (i % 3), gain: 0.03 }); },
  a5Whale(S, t) { S.tone(t, 1.7, { f0: 150, f1: 236, gain: 0.17, attack: 0.35, air: 0.7 }); S.tone(t + 1.2, 1.9, { f0: 236, f1: 118, gain: 0.17, attack: 0.3, air: 0.7 }); S.tone(t, 1.7, { f0: 301, f1: 474, gain: 0.05, attack: 0.4, air: 0.7 }); S.tone(t + 1.2, 1.9, { f0: 474, f1: 234, gain: 0.05, attack: 0.3, air: 0.7 }); },
  a5Skim(S, t) { S.thump(t, { f0: 120, f1: 40, dur: 0.3, gain: 0.6 }); S.swish(t, { dur: 0.9, f0: 500, fp: 3600, f1: 700, gain: 0.34, peak: 0.25 }); S.noise(t + 0.03, 1.0, { filter: 'highpass', f0: 1800, f1: 900, q: 0.6, gain: 0.2, attack: 0.03 }); },
  a5Storm(S, t) { S.noise(t, 4.6, { filter: 'bandpass', f0: 320, f1: 560, q: 0.7, gain: 0.2, attack: 1.5 }); S.noise(t + 1.6, 4.2, { filter: 'bandpass', f0: 620, f1: 300, q: 1.1, gain: 0.12, attack: 1.3 }); S.noise(t, 5, { filter: 'highpass', f0: 3400, f1: 3000, q: 0.5, gain: 0.05, attack: 0.8 }); },
  a5Thunder(S, t) { S.burst(t, { dur: 0.05, f: 1400, q: 0.8, gain: 0.3 }); S.noise(t, 2.4, { filter: 'lowpass', f0: 420, f1: 60, q: 0.7, gain: 0.5, attack: 0.02 }); S.thump(t + 0.05, { f0: 70, f1: 24, dur: 1.2, gain: 0.5 }); S.noise(t + 0.7, 1.9, { filter: 'lowpass', f0: 200, f1: 60, q: 0.8, gain: 0.26, attack: 0.4 }); },
  a5Wreck(S, t) { S.thump(t, { f0: 90, f1: 24, dur: 0.8, gain: 0.8 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 1400, f1: 160, q: 0.8, gain: 0.5 }); for (let i = 0; i < 14; i++) S.burst(t + 0.03 + i * 0.05 * (1 + 0.4 * (i % 3)), { dur: 0.05, f: 500 + 260 * ((i * 7) % 5), q: 4, gain: 0.24 * (1 - i / 18) }); S.noise(t + 0.5, 1.6, { filter: 'highpass', f0: 2200, f1: 900, q: 0.6, gain: 0.16, attack: 0.3 }); },
  // wood, rope and brass
  a5Piano(S, t) { [98, 116.5, 130.8, 155.6, 196, 233].forEach((f, i) => S.ring(t + i * 0.011, { f, dur: 1.8, gain: 0.11, parts: [1, 2, 3.01, 4.02] })); S.thump(t, { f0: 130, f1: 46, dur: 0.22, gain: 0.5 }); },
  a5Wheel(S, t) { for (let i = 0; i < 7; i++) { S.burst(t + i * 0.1 * (1 + i * 0.06), { dur: 0.02, f: 900 + 60 * (i % 2), q: 5, gain: 0.13 }); S.noise(t + i * 0.1 * (1 + i * 0.06), 0.06, { filter: 'bandpass', f0: 380, f1: 460, q: 10, gain: 0.08 }); } },
  a5Clack(S, t) { S.burst(t, { dur: 0.018, f: 1250, q: 4, gain: 0.5 }); S.thump(t, { f0: 330, f1: 190, dur: 0.07, gain: 0.45 }); S.ring(t, { f: 640, dur: 0.12, gain: 0.1, parts: [1, 2.6] }); },
  a5Snap(S, t) { S.burst(t, { dur: 0.02, f: 2100, q: 2, gain: 0.36 }); S.tone(t, 0.16, { f0: 460, f1: 120, gain: 0.16 }); S.swish(t + 0.02, { dur: 0.2, f0: 900, fp: 2600, f1: 700, gain: 0.12 }); },
  a5Whip(S, t) { S.swish(t, { dur: 0.2, f0: 700, fp: 2600, f1: 1000, gain: 0.16, peak: 0.5 }); },
  a5Crank(S, t) { for (let i = 0; i < 5; i++) { S.burst(t + i * 0.085, { dur: 0.016, f: 1700 + 120 * (i % 2), q: 6, gain: 0.2 }); S.thump(t + i * 0.085, { f0: 210, f1: 140, dur: 0.04, gain: 0.14 }); } S.noise(t, 0.5, { filter: 'bandpass', f0: 240, f1: 340, q: 7, gain: 0.08, attack: 0.1 }); },
  // every bottle on every shelf, all at once
  a5Tink(S, t) { for (let i = 0; i < 14; i++) S.ring(t + 0.05 * i * (0.6 + 0.5 * ((i * 7) % 5) / 5), { f: 1500 + 210 * ((i * 5) % 9), dur: 0.22, gain: 0.045 * (1 - i / 18), parts: [1, 2.7] }); },
  // people
  a5Cheer(S, t) { for (let i = 0; i < 16; i++) { const f = 210 + 47 * ((i * 5) % 9), d = 0.05 * ((i * 3) % 8); for (const [m, q, g] of [[2.6, 6, 0.05], [4.2, 8, 0.03]]) S.noise(t + d, 0.75 + 0.05 * (i % 5), { filter: 'bandpass', f0: f * m, f1: f * m * 1.24, q, gain: g, attack: 0.14, pan: ((i % 7) - 3) / 4 }); } S.noise(t, 1.3, { filter: 'bandpass', f0: 1100, f1: 1500, q: 0.7, gain: 0.06, attack: 0.3 }); },
  a5Clap(S, t) { for (let i = 0; i < 7; i++) S.burst(t + 0.034 * i * (0.6 + 0.2 * (i % 3)), { dur: 0.014, f: 1300 + 210 * ((i * 3) % 5), q: 1.6, gain: 0.07 }); },
  a5Scratch(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.085, 0.07, { filter: 'bandpass', f0: 2600 - 300 * i, f1: 3300, q: 1.4, gain: 0.07, attack: 0.02 }); },
  // the lighthouse: his bell, the clock, the cloth, the kettle, and the big glass
  a5Bell(S, t) { S.ring(t, { f: 1318, dur: 0.9, gain: 0.13, parts: [1, 2.02, 3.1] }); S.ring(t + 0.16, { f: 1318, dur: 0.9, gain: 0.09, parts: [1, 2.02, 3.1] }); },
  a5Buoy(S, t) { S.ring(t, { f: 392, dur: 2.6, gain: 0.15, parts: [1, 2.01, 2.74, 4.1] }); S.ring(t + 0.02, { f: 196, dur: 2.2, gain: 0.07, parts: [1, 2] }); },
  a5Tick(S, t) { S.burst(t, { dur: 0.01, f: 2300, q: 7, gain: 0.14 }); S.burst(t + 0.9, { dur: 0.01, f: 1800, q: 7, gain: 0.12 }); },
  a5Wipe(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 1500, f1: 2500, q: 1.6, gain: 0.09, attack: 0.06 }); S.noise(t + 0.18, 0.16, { filter: 'bandpass', f0: 2500, f1: 1500, q: 1.6, gain: 0.08, attack: 0.06 }); },
  a5Kettle(S, t) { S.tone(t, 1.6, { f0: 900, f1: 1760, gain: 0.045, attack: 0.9 }); S.noise(t, 1.6, { filter: 'bandpass', f0: 2600, f1: 4200, q: 1.4, gain: 0.05, attack: 0.9 }); },
  a5Glass(S, t) { [523.3, 659.3, 784, 1046.5].forEach((f, i) => S.tone(t + i * 0.09, 1.7 - i * 0.1, { f0: f, f1: f * 1.002, gain: 0.055, attack: 0.25, air: 0.6 })); S.tone(t, 1.9, { f0: 130.8, f1: 131.4, gain: 0.12, attack: 0.4 }); },
  // the lantern's hum: down, and up again
  a5HumA(S, t) { S.tone(t, 0.95, { f0: 196, f1: 165, gain: 0.15, attack: 0.12, air: 0.5 }); S.tone(t, 0.95, { f0: 392, f1: 330, gain: 0.04, attack: 0.14, air: 0.5 }); },
  a5HumB(S, t) { S.tone(t, 1.5, { f0: 165, f1: 220, gain: 0.15, attack: 0.12, air: 0.5 }); S.tone(t, 1.5, { f0: 330, f1: 440, gain: 0.04, attack: 0.14, air: 0.5 }); },
  a5HumLong(S, t) { for (const [f, g] of [[98, 0.14], [147, 0.09], [196, 0.07], [294, 0.035]]) S.tone(t, 9, { f0: f, f1: f * 1.004, gain: g, attack: 2.2, air: 0.5 }); S.noise(t, 9, { filter: 'bandpass', f0: 500, f1: 640, q: 3, gain: 0.05, attack: 2.5 }); },
});
