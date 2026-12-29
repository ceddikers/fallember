'use strict';
// THE SOUNDS OF SIMON'S LINES (2026-12-29, docs/plan/91-every-move-again-simon.md), next to the ones he had (js/sfx.js): thin steel, skates, silk, and small glass falling.
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // -- a line cut through the air, and it goes on ringing where it hangs. k: which one (each a little higher)
  siLine(S, t, k = 0) { S.swish(t, { dur: 0.09, f0: 3800, fp: 8200, f1: 5200, q: 2.2, gain: 0.12, peak: 0.3, pan: k % 2 ? 0.35 : -0.35 }); S.ring(t + 0.01, { f: sfxNote(1568, [0, 3, 7, 10, 12, 15, 19][k % 7]), dur: 0.8, gain: 0.026, parts: [1, 2.76, 5.4], air: 0.7 }); },
  // -- the lines letting go: they break up along their length and fall. k: how many (0 .. 1)
  siShed(S, t, k = 0.5) { S.burst(t, { dur: 0.03, f: 7600, type: 'highpass', gain: 0.07 + 0.06 * k }); const n = 7 + Math.round(9 * k); for (let i = 0; i < n; i++) S.ring(t + 0.02 + i * 0.028 + 0.02 * (i % 3), { f: sfxNote(3136, [0, -2, -5, -7, -10, -12, -14, -17][i % 8] + (i % 2 ? 0 : 5)), dur: 0.34, gain: 0.013 + 0.005 * k, parts: [1, 2.76], air: 0.8 }); },
  // -- the four-pointed star
  siStar(S, t) { [0, 7, 12, 19].forEach((m, i) => S.ring(t + i * 0.022, { f: sfxNote(1760, m), dur: 0.9, gain: 0.03 - 0.004 * i, parts: [1, 2.01, 5.4], air: 0.8 })); S.burst(t, { dur: 0.02, f: 9000, type: 'highpass', gain: 0.07 }); },
  // -- the flick of the sword with his back turned: dry, short, all wrist
  siFlick(S, t) { S.swish(t, { dur: 0.075, f0: 1500, fp: 7000, f1: 2600, q: 1.1, gain: 0.26, peak: 0.6 }); S.burst(t + 0.05, { dur: 0.016, f: 5200, q: 1.4, gain: 0.12 }); },
  // -- a heavy cut that goes right through: the blade, the body behind it
  siThrough(S, t) { S.swish(t, { dur: 0.16, f0: 900, fp: 5600, f1: 1400, q: 0.9, gain: 0.26, peak: 0.35 }); S.thump(t, { f0: 160, f1: 46, dur: 0.24, gain: 0.34 }); S.ring(t + 0.01, { f: 1175, dur: 0.9, gain: 0.04, parts: [1, 2.76, 5.4, 8.9], air: 0.6 }); },
  // -- every cut opening at once
  siOpen(S, t, k = 0.6) { S.burst(t, { dur: 0.04, f: 6400, type: 'highpass', gain: 0.2 + 0.1 * k }); S.thump(t, { f0: 150, f1: 34, dur: 0.36, gain: 0.36 + 0.16 * k }); for (let i = 0; i < 7; i++) S.swish(t + i * 0.012, { dur: 0.12, f0: 2400 + i * 500, fp: 6200 + i * 300, f1: 2000, q: 2, gain: 0.05, peak: 0.25, pan: i % 2 ? 0.7 : -0.7 }); [0, 7, 12, 16].forEach((m, i) => S.ring(t + 0.02 + i * 0.02, { f: sfxNote(1175, m), dur: 0.9, gain: 0.028, parts: [1, 2.76, 5.4], air: 0.8 })); },
  // -- light coming out of the back in a fan
  siFan(S, t, k = 0.5) { S.swish(t, { dur: 0.24 + 0.1 * k, f0: 2000, fp: 9000, f1: 5000, q: 1, gain: 0.12 + 0.06 * k, peak: 0.25, pan: 0.6 }); for (let i = 0; i < 5; i++) S.ring(t + i * 0.012, { f: sfxNote(1976, [0, 4, 7, 11, 14][i]), dur: 0.6, gain: 0.018 + 0.006 * k, parts: [1, 2.76], air: 0.8 }); },
  // -- a thread or a shape drawn tight
  siTight(S, t) { S.scrape(t, { dur: 0.22, f0: 1200, f1: 5200, q: 6, gain: 0.05, flutter: 60, peak: 0.9 }); S.ring(t + 0.2, { f: 2349, dur: 0.5, gain: 0.045, parts: [1, 2.01, 3.02], air: 0.6 }); S.burst(t + 0.2, { dur: 0.014, f: 3200, q: 1.6, gain: 0.12 }); },
  // -- something spinning as it goes in
  siDrill(S, t) { for (let i = 0; i < 6; i++) S.swish(t + i * 0.035, { dur: 0.06, f0: 2200 + i * 420, fp: 5200 + i * 520, f1: 2400, q: 2.4, gain: 0.06, peak: 0.5, pan: i % 2 ? 0.4 : -0.4 }); S.thump(t, { f0: 190, f1: 60, dur: 0.18, gain: 0.26 }); },
  // -- the red tear: cloth, ragged. k: how big
  siTear(S, t, k = 0.3) { S.noise(t, 0.12 + 0.16 * k, { filter: 'bandpass', f0: 900, f1: 2600, q: 0.8, gain: 0.12 + 0.14 * k, attack: 0.004 }); for (let i = 0; i < 4 + 6 * k; i++) S.burst(t + i * 0.018, { dur: 0.014, f: 1400 + 500 * ((i * 7) % 5), q: 1.2, gain: 0.07 + 0.05 * k }); if (k > 0.5) S.thump(t, { f0: 120, f1: 36, dur: 0.3, gain: 0.4 }); },
  // -- a pin of light set in the air
  siPin(S, t, k = 0) { S.burst(t, { dur: 0.012, f: 5400, q: 1.8, gain: 0.13 }); S.ring(t, { f: sfxNote(2093, [0, 2, 4, 7, 9, 12][k % 6]), dur: 0.3, gain: 0.052, parts: [1, 2.76], air: 0.5 }); },
  // -- a long ribbon pulled off
  siPeel(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 1200, f1: 4600, q: 0.9, gain: 0.13, attack: 0.05 }); S.swish(t, { dur: 0.5, f0: 700, fp: 3400, f1: 5200, q: 1.1, gain: 0.12, peak: 0.7, pan: -0.5 }); S.thump(t, { f0: 150, f1: 60, dur: 0.16, gain: 0.18 }); },
  siWhip(S, t) { S.swish(t, { dur: 0.13, f0: 700, fp: 5200, f1: 2200, q: 1, gain: 0.24, peak: 0.85 }); S.burst(t + 0.12, { dur: 0.02, f: 2800, q: 0.8, gain: 0.3 }); S.thump(t + 0.12, { f0: 170, f1: 60, dur: 0.14, gain: 0.24 }); },
  // -- a ribbon of light swung round somebody. k: which
  siRibbon(S, t, k = 0) { S.swish(t, { dur: 0.3, f0: 700 + 130 * k, fp: 2500 + 260 * k, f1: 900 + 120 * k, q: 1.1, gain: 0.12, peak: 0.45, pan: k % 2 ? 0.5 : -0.5 }); S.ring(t + 0.03, { f: sfxNote(1047, [0, 4, 7, 12, 16, 19][k % 6]), dur: 0.7, gain: 0.026, parts: [1, 2.01, 3.9], air: 0.8 }); },
  // -- the violet one that isn't him
  siSham(S, t) { S.swish(t, { dur: 0.2, f0: 1400, fp: 700, f1: 400, q: 1.6, gain: 0.08, peak: 0.3 }); S.tone(t, 0.32, { type: 'sine', f0: 880, f1: 420, gain: 0.03, attack: 0.02 }); S.ring(t + 0.02, { f: 740, dur: 0.6, gain: 0.02, parts: [1, 2.4], air: 1 }); },
  // -- drawing back for the one long line, and the line
  siDraw(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 740, f1: 1480, gain: 0.028, attack: 0.3 }); S.scrape(t, { dur: 0.46, f0: 2600, f1: 5400, q: 7, gain: 0.03, flutter: 40, peak: 0.95 }); },
  siLong(S, t) { S.burst(t, { dur: 0.03, f: 4200, q: 0.5, gain: 0.3 }); S.swish(t, { dur: 0.5, f0: 5200, fp: 9000, f1: 1200, q: 0.9, gain: 0.26, peak: 0.08, pan: 0.6 }); S.thump(t, { f0: 180, f1: 34, dur: 0.42, gain: 0.52 }); S.ring(t + 0.01, { f: 988, dur: 1.4, gain: 0.05, parts: [1, 2.76, 5.4, 8.9], air: 0.8 }); },
  // -- a wing opening, and coming down
  siWing(S, t, k = 0.5) { for (let i = 0; i < 5; i++) S.swish(t + i * 0.022, { dur: 0.16, f0: 900 + i * 200, fp: 2600 + i * 420, f1: 1300, q: 1.2, gain: 0.05 + 0.04 * k, peak: 0.5, pan: 0.3 - 0.2 * i }); },
  siWingDown(S, t) { S.swish(t, { dur: 0.3, f0: 2600, fp: 1500, f1: 300, q: 0.7, gain: 0.26, peak: 0.6 }); S.thump(t + 0.02, { f0: 130, f1: 34, dur: 0.36, gain: 0.44 }); for (let i = 0; i < 6; i++) S.ring(t + 0.03 + i * 0.018, { f: sfxNote(1175, [0, 3, 7, 10, 14, 17][i]), dur: 0.7, gain: 0.02, parts: [1, 2.76], air: 0.8 }); },
  // -- the whirlpool: turning, and standing up
  siWhirl(S, t) { S.noise(t, 0.7, { filter: 'bandpass', f0: 500, f1: 1900, q: 1.6, gain: 0.12, attack: 0.3 }); for (let i = 0; i < 6; i++) S.swish(t + i * 0.09, { dur: 0.16, f0: 800 + 160 * i, fp: 2200 + 420 * i, f1: 1000, q: 1.7, gain: 0.05 + 0.008 * i, peak: 0.5, pan: i % 2 ? 0.6 : -0.6 }); },
  siPoint(S, t) { S.swish(t, { dur: 0.34, f0: 4200, fp: 1800, f1: 300, q: 0.8, gain: 0.24, peak: 0.8 }); S.thump(t + 0.3, { f0: 140, f1: 30, dur: 0.4, gain: 0.5 }); },
  // -- the two halves of the light: each slides, and they meet
  siSlide(S, t, k = 0) { S.scrape(t, { dur: 0.3, f0: k ? 1500 : 3200, f1: k ? 3000 : 1600, q: 3, gain: 0.06, flutter: 24, peak: 0.3 }); S.swish(t, { dur: 0.28, f0: 700, fp: 2400, f1: 900, q: 0.9, gain: 0.13, peak: 0.4, pan: k ? 0.5 : -0.5 }); },
  siMeet(S, t) { S.thump(t, { f0: 130, f1: 40, dur: 0.3, gain: 0.44 }); S.ring(t, { f: 587, dur: 1.2, gain: 0.05, parts: [1, 2.01, 2.76, 5.4], air: 0.7 }); S.burst(t, { dur: 0.03, f: 3000, q: 0.8, gain: 0.2 }); },
  // -- heavy cloth
  siCloth(S, t, k = 0.5) { S.noise(t, 0.3 + 0.3 * k, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.16 + 0.1 * k, attack: 0.05 }); for (let i = 0; i < 3; i++) S.burst(t + 0.04 + i * 0.07, { dur: 0.06, f: 700 - i * 120, q: 0.7, gain: 0.05 + 0.04 * k }); },
  siRip(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 1600, f1: 3600, q: 0.7, gain: 0.26, attack: 0.004 }); for (let i = 0; i < 12; i++) S.burst(t + i * 0.022, { dur: 0.012, f: 1800 + 600 * ((i * 5) % 4), q: 1, gain: 0.1 }); S.thump(t, { f0: 150, f1: 44, dur: 0.24, gain: 0.34 }); },
  // -- wind, high up
  siHigh(S, t) { S.noise(t, 1.5, { filter: 'bandpass', f0: 420, f1: 760, q: 1.1, gain: 0.09, attack: 0.5 }); [0, 7, 14].forEach((m, i) => S.ring(t + 0.1 + i * 0.16, { f: sfxNote(1175, m), dur: 1.1, gain: 0.018, parts: [1, 2.01], air: 1 })); },
  siDive(S, t) { S.swish(t, { dur: 0.42, f0: 900, fp: 6400, f1: 4800, q: 1, gain: 0.26, peak: 0.95 }); S.tone(t, 0.4, { type: 'sine', f0: 1900, f1: 520, gain: 0.03, attack: 0.05 }); },
  siSlam(S, t) { S.burst(t, { dur: 0.05, f: 2600, q: 0.5, gain: 0.34 }); S.thump(t, { f0: 120, f1: 26, dur: 0.6, gain: 0.72 }); S.debris(t + 0.05, 10, 0.4, 500, 1900, 0.06); S.ring(t, { f: 740, dur: 1.5, gain: 0.05, parts: [1, 2.76, 5.4, 8.9], air: 0.8 }); },
  // -- the floor going to ice from under his toe, him on it, and the wave of it
  siToe(S, t) { S.burst(t, { dur: 0.014, f: 2600, q: 1.6, gain: 0.16 }); S.ring(t, { f: 1319, dur: 0.8, gain: 0.04, parts: [1, 2.76, 5.4], air: 0.8 }); },
  siFreeze(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 5200, f1: 2400, gain: 0.07, attack: 0.2 }); for (let i = 0; i < 14; i++) S.burst(t + 0.05 + i * 0.05 + 0.02 * (i % 3), { dur: 0.014, f: 2600 + 700 * ((i * 5) % 6), q: 3, gain: 0.05 }); S.tone(t, 0.9, { type: 'sine', f0: 220, f1: 110, gain: 0.05, attack: 0.3 }); },
  siEdge(S, t, k = 0) { S.noise(t, 0.5, { filter: 'highpass', f0: 6000, f1: 3200, gain: 0.12, attack: 0.03 }); S.scrape(t, { dur: 0.46, f0: 2800 + 300 * k, f1: 1600, gain: 0.06, flutter: 90, peak: 0.25 }); S.swish(t, { dur: 0.34, f0: 900, fp: 3400, f1: 800, q: 0.9, gain: 0.12, peak: 0.4, pan: k % 2 ? -0.6 : 0.6 }); },
  siWave(S, t) { S.scrape(t, { dur: 0.36, f0: 4600, f1: 1300, gain: 0.16, flutter: 60, peak: 0.12 }); S.noise(t + 0.02, 1.1, { filter: 'highpass', f0: 2400, f1: 5200, gain: 0.26, attack: 0.05 }); S.thump(t + 0.04, { f0: 110, f1: 28, dur: 0.6, gain: 0.6 }); S.debris(t + 0.3, 16, 0.8, 3000, 8000, 0.05); },
  // -- one more of him is standing there. k: which
  siAnother(S, t, k = 0) { S.ring(t, { f: sfxNote(880, [0, 3, 7, 10, 12, 15, 19, 22][k % 8]), dur: 0.9, gain: 0.045, parts: [1, 2.01, 5.4], air: 0.7 }); S.swish(t, { dur: 0.16, f0: 1300, fp: 3000, f1: 1800, q: 1.5, gain: 0.05, peak: 0.5, pan: (k % 3 - 1) * 0.6 }); },
  siAllDraw(S, t) { for (let i = 0; i < 6; i++) S.swish(t + i * 0.012, { dur: 0.2, f0: 1800 + 260 * i, fp: 4200 + 300 * i, f1: 3000, q: 3, gain: 0.045, peak: 0.7, pan: (i / 5 - 0.5) * 1.6 }); S.ring(t + 0.12, { f: 2349, dur: 0.8, gain: 0.04, parts: [1, 2.76, 5.4], air: 0.8 }); },
  siAllGo(S, t) { S.thump(t, { f0: 170, f1: 36, dur: 0.4, gain: 0.5 }); for (let i = 0; i < 8; i++) S.swish(t + i * 0.01, { dur: 0.14, f0: 1200 + 300 * i, fp: 5600 + 240 * i, f1: 1600, q: 1.4, gain: 0.07, peak: 0.3, pan: (i / 7 - 0.5) * 1.8 }); },
  // -- the stone: its edges drawn, a face filling, the tap, the crack, and all of it going
  siRule(S, t, k = 0) { S.scrape(t, { dur: 0.13, f0: 3000 + 260 * k, f1: 7200, q: 5, gain: 0.06, flutter: 110, peak: 0.7 }); S.ring(t + 0.02, { f: sfxNote(1319, [0, 5, 7, 12, 17, 19, 24, 12, 7][k % 9]), dur: 0.9, gain: 0.03, parts: [1, 2.76, 5.4], air: 0.7 }); },
  siFacet(S, t, k = 0) { S.ring(t, { f: sfxNote(988, [0, 4, 7, 11, 14, 16, 19, 23][k % 8]), dur: 1.1, gain: 0.044, parts: [1, 2.01, 2.76, 5.4], air: 0.8 }); S.burst(t, { dur: 0.012, f: 6200, q: 1.6, gain: 0.08 }); },
  siTap(S, t) { S.burst(t, { dur: 0.01, f: 3600, q: 2, gain: 0.28 }); S.ring(t, { f: 3136, dur: 1.6, gain: 0.085, parts: [1, 2.76], air: 1 }); },
  siCrack(S, t) { for (let i = 0; i < 9; i++) S.burst(t + 0.34 * (i / 9) ** 1.5, { dur: 0.012, f: 3200 + 900 * ((i * 5) % 4), q: 2.4, gain: 0.1 + 0.018 * i }); S.scrape(t, { dur: 0.34, f0: 2200, f1: 6800, q: 5, gain: 0.04, flutter: 50, peak: 0.9 }); },
  siShatter(S, t) { S.burst(t, { dur: 0.05, f: 6200, type: 'highpass', gain: 0.4 }); S.burst(t, { dur: 0.4, f: 3800, f1: 1100, q: 0.5, gain: 0.3 }); S.thump(t, { f0: 130, f1: 24, dur: 0.8, gain: 0.8 }); S.debris(t + 0.04, 26, 1.3, 2400, 8200, 0.07); for (let i = 0; i < 12; i++) S.ring(t + 0.02 + i * 0.05, { f: 1200 + 310 * ((i * 7) % 11), dur: 0.8, gain: 0.022, parts: [1, 2.76, 5.4], air: 0.8 }); },
  siRain(S, t) { for (let i = 0; i < 16; i++) S.ring(t + i * 0.09 + 0.05 * (i % 3), { f: sfxNote(2349, [0, 4, 7, 11, 14, 16, 19][(i * 3) % 7]), dur: 0.5, gain: 0.022, parts: [1, 2.76], air: 0.9 }); },
  siCatch(S, t) { S.burst(t, { dur: 0.02, f: 2200, q: 1.2, gain: 0.12 }); S.ring(t, { f: 2637, dur: 1.1, gain: 0.05, parts: [1, 2.76, 5.4], air: 0.8 }); },
  siBat(S, t) { S.burst(t, { dur: 0.02, f: 4800, q: 0.9, gain: 0.3 }); S.ring(t, { f: 1568, dur: 1, gain: 0.07, parts: [1, 2.76, 5.4, 8.9], air: 0.6 }); S.swish(t, { dur: 0.3, f0: 5200, fp: 9000, f1: 3000, q: 1.2, gain: 0.2, peak: 0.1, pan: 0.7 }); },
});
