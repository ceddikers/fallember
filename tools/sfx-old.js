'use strict';
// The game's sounds as they were before the v0.56 remake, kept only for tools/sfx-lab.html's OLD buttons.
// Each takes (S, t, arg) like SOUNDS, and uses only S.tone and S.noise, which the engine still has.
const SOUNDS_OLD = {
  // wind-ups: each cut of the chain has its own
  windA(S, t) { S.tone(t, 0.07, { type: 'triangle', f0: 620, f1: 930, gain: 0.1 }); },
  windB(S, t) { S.tone(t, 0.07, { type: 'triangle', f0: 470, f1: 700, gain: 0.1 }); },
  windC(S, t) {
    S.tone(t, 0.2, { type: 'triangle', f0: 330, f1: 990, gain: 0.11, attack: 0.03 });
    S.noise(t, 0.2, { filter: 'highpass', f0: 3000, f1: 7000, gain: 0.03, attack: 0.08 });
  },
  // (v0.29.2) the duelist: a skate's hiss along the floor, and a bright glint off his blade
  skate(S, t) { S.noise(t, 0.26, { filter: 'highpass', f0: 5200, f1: 2600, gain: 0.14, attack: 0.02 }); S.noise(t + 0.02, 0.18, { filter: 'bandpass', f0: 1800, f1: 900, q: 2, gain: 0.06 }); },
  ting(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 2637, gain: 0.07 }); S.tone(t, 0.35, { type: 'sine', f0: 3951, gain: 0.04 }); S.tone(t + 0.04, 0.3, { type: 'triangle', f0: 5274, gain: 0.02 }); },
  whoosh(S, t) { S.noise(t, 0.11, { f0: 700, f1: 2600, q: 1.4, gain: 0.22, attack: 0.02 }); },
  dash(S, t) { S.noise(t, 0.16, { f0: 300, f1: 1100, q: 0.8, gain: 0.12, attack: 0.04 }); },
  // landings, by how the press was timed
  hitClean(S, t) {
    S.noise(t, 0.11, { filter: 'lowpass', f0: 5200, f1: 500, gain: 0.5 });
    S.tone(t, 0.14, { f0: 190, f1: 60, gain: 0.5 });
    S.tone(t, 0.26, { type: 'triangle', f0: 1568, gain: 0.13 });
    S.tone(t + 0.02, 0.3, { type: 'triangle', f0: 2349, gain: 0.09 });
  },
  // a critical hit, over the hit's own sound: a hard bright ring and a high edge
  crit(S, t) {
    S.tone(t, 0.3, { type: 'triangle', f0: 3136, gain: 0.11 });
    S.tone(t + 0.015, 0.36, { type: 'sine', f0: 4186, gain: 0.07 });
    S.noise(t, 0.07, { filter: 'highpass', f0: 6000, gain: 0.22 });
    S.tone(t, 0.1, { type: 'square', f0: 1568, f1: 784, gain: 0.05 });
  },
  // Haste: a quick rising run. Slowed (or a turn pushed back): a falling one.
  haste(S, t) { [784, 1046, 1568].forEach((f, i) => S.tone(t + i * 0.04, 0.12, { type: 'triangle', f0: f, gain: 0.08 })); },
  slowed(S, t) { [392, 311, 233].forEach((f, i) => S.tone(t + i * 0.07, 0.2, { type: 'triangle', f0: f, gain: 0.08 })); },
  hitGood(S, t) {
    S.noise(t, 0.09, { filter: 'lowpass', f0: 2600, f1: 400, gain: 0.4 });
    S.tone(t, 0.11, { f0: 160, f1: 70, gain: 0.36 });
  },
  hitMiss(S, t) {
    S.noise(t, 0.05, { filter: 'lowpass', f0: 700, f1: 300, gain: 0.2 });
    S.tone(t, 0.06, { f0: 110, f1: 80, gain: 0.14 });
  },
  down(S, t) {
    S.noise(t, 0.3, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.4 });
    S.tone(t, 0.3, { f0: 120, f1: 40, gain: 0.4 });
  },
  // the golem: each wind-up its own, all low and stony
  gWind(S, t) {
    S.noise(t, 0.4, { filter: 'lowpass', f0: 240, f1: 900, gain: 0.32, attack: 0.25 });
    S.tone(t, 0.42, { type: 'sawtooth', f0: 55, f1: 82, gain: 0.08, attack: 0.3 });
  },
  gFlash(S, t) {
    S.noise(t, 0.3, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.26, attack: 0.18 });
    // the chime of the blue flash, on the flash itself
    S.tone(t + 0.32, 0.36, { type: 'sine', f0: 1320, gain: 0.16 });
    S.tone(t + 0.32, 0.4, { type: 'triangle', f0: 1980, f1: 2100, gain: 0.08 });
  },
  gRumble(S, t) {
    S.noise(t, 0.6, { filter: 'lowpass', f0: 120, f1: 320, gain: 0.4, attack: 0.3 });
    S.tone(t, 0.6, { type: 'sine', f0: 48, f1: 36, gain: 0.25, attack: 0.3 });
  },
  gWhoosh(S, t) { S.noise(t, 0.16, { f0: 260, f1: 900, q: 1, gain: 0.3, attack: 0.04 }); },
  gPound(S, t) {
    S.noise(t, 0.4, { filter: 'lowpass', f0: 700, f1: 80, gain: 0.55 });
    S.tone(t, 0.35, { f0: 70, f1: 30, gain: 0.5 });
  },
  step(S, t) { S.noise(t, 0.12, { filter: 'lowpass', f0: 260, f1: 90, gain: 0.3 }); S.tone(t, 0.1, { f0: 60, f1: 40, gain: 0.2 }); },
  // answers to the golem's blows
  guardClean(S, t) {
    S.tone(t, 0.32, { type: 'triangle', f0: 2093, gain: 0.16 });
    S.tone(t, 0.4, { type: 'triangle', f0: 3136, gain: 0.08 });
    S.noise(t, 0.06, { filter: 'highpass', f0: 3000, gain: 0.25 });
    S.tone(t, 0.1, { f0: 140, f1: 70, gain: 0.3 });
  },
  guardGood(S, t) {
    S.tone(t, 0.18, { type: 'triangle', f0: 1046, gain: 0.12 });
    S.noise(t, 0.1, { filter: 'lowpass', f0: 2200, f1: 400, gain: 0.35 });
    S.tone(t, 0.12, { f0: 120, f1: 60, gain: 0.35 });
  },
  // a heavy body taking a blow: a low thump under the hit
  // the smith's sledge on the anvil, out in the street: a bright ring and a click, quiet
  // the mage (v0.13.0): a soft tick before each key of a spell; a clear bell for a key in time (pitched by
  // the key, so a spell's sequence is a little tune you can learn by ear), a dull knock for a slip
  // (v0.26.0) the healer's lantern bell: a low bronze toll that tolls whether or not the key was in time, and
  // the bright ring over it when it was (pitched by the toll, so a move's tolls climb); the archer's bow: the
  // stave creaking as it bends, and the string let go
  bell(S, t) { S.tone(t, 0.7, { type: 'sine', f0: 392, gain: 0.12 }); S.tone(t, 0.5, { type: 'sine', f0: 392 * 2.76, gain: 0.04 }); S.tone(t, 0.3, { type: 'triangle', f0: 392 * 5.4, gain: 0.015 }); S.noise(t, 0.02, { filter: 'highpass', f0: 3000, gain: 0.06 }); },
  // (v0.41.0) a level: the slab opening, a rising tick per stat, the word's chord for each tier, and the bonus wheel
  lvOpen(S, t) { S.noise(t, 0.22, { f0: 500, f1: 2400, q: 1.2, gain: 0.1, attack: 0.05 }); S.tone(t + 0.05, 0.4, { type: 'sine', f0: 523, f1: 784, gain: 0.05 }); },
  lvTick(S, t, k = 0) { const f = 784 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14][Math.min(6, k)] / 12); S.tone(t, 0.16, { type: 'triangle', f0: f, gain: 0.1 }); S.tone(t, 0.1, { type: 'sine', f0: f * 2, gain: 0.04 }); },
  lvPlain(S, t) { [523, 659, 784].forEach((f, i) => S.tone(t + i * 0.05, 0.4, { type: 'triangle', f0: f, gain: 0.07 })); },
  lvGood(S, t) { [523, 659, 784, 1047].forEach((f, i) => S.tone(t + i * 0.05, 0.55, { type: 'triangle', f0: f, gain: 0.08 })); S.tone(t + 0.2, 0.6, { type: 'sine', f0: 2093, gain: 0.03 }); },
  lvGreat(S, t) { [392, 523, 659, 784, 1047].forEach((f, i) => S.tone(t + i * 0.045, 0.8, { type: 'triangle', f0: f, gain: 0.08 })); [1568, 2093].forEach((f, i) => S.tone(t + 0.25 + i * 0.08, 0.7, { type: 'sine', f0: f, gain: 0.035 })); S.noise(t, 0.4, { filter: 'highpass', f0: 4000, f1: 9000, gain: 0.04 }); },
  lvPerfect(S, t) {
    // a short fanfare: a low hit, a run up, and a held bright chord
    S.noise(t, 0.3, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.22 }); S.tone(t, 0.5, { type: 'sine', f0: 98, f1: 60, gain: 0.2 });
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => S.tone(t + 0.04 + i * 0.05, 0.25, { type: 'triangle', f0: f, gain: 0.07 }));
    [1047, 1319, 1568, 2093].forEach(f => S.tone(t + 0.36, 1.3, { type: 'triangle', f0: f, gain: 0.05 }));
    S.noise(t + 0.36, 0.9, { filter: 'highpass', f0: 5000, f1: 9000, gain: 0.05 });
  },
  lvStop(S, t) { S.tone(t, 0.12, { type: 'triangle', f0: 660, f1: 520, gain: 0.1 }); S.noise(t, 0.03, { filter: 'highpass', f0: 3000, gain: 0.05 }); },
  lvBright(S, t) { [1047, 1319, 1568, 2093].forEach((f, i) => S.tone(t + i * 0.04, 0.5, { type: 'triangle', f0: f, gain: 0.08 })); S.tone(t, 0.6, { type: 'sine', f0: 2637, gain: 0.04 }); },
  // (v0.28.1) a right key in the duelist's string: a bright tick, one step up a pentatonic run for each key
  keyOk(S, t, k = 0) { const f = 660 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(8, k)] / 12); S.tone(t, 0.14, { type: 'triangle', f0: f, gain: 0.12 }); S.tone(t, 0.08, { type: 'sine', f0: f * 2, gain: 0.05 }); S.noise(t, 0.03, { filter: 'highpass', f0: 3000, f1: 2000, gain: 0.08 }); },
  bellHit(S, t, k = 1) { const f = [0, 784, 988, 1175, 1568][k] || 784; S.tone(t, 0.6, { type: 'sine', f0: f, gain: 0.1 }); S.tone(t, 0.4, { type: 'sine', f0: f * 2.01, gain: 0.04 }); S.tone(t, 0.2, { type: 'triangle', f0: f * 3, gain: 0.02 }); },
  draw(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 150, f1: 240, gain: 0.05, attack: 0.08 }); S.noise(t, 0.28, { filter: 'bandpass', f0: 700, f1: 1400, q: 3, gain: 0.05, attack: 0.1 }); },
  twang(S, t) { S.tone(t, 0.16, { type: 'triangle', f0: 330, f1: 196, gain: 0.14 }); S.noise(t, 0.09, { filter: 'highpass', f0: 2500, f1: 5000, gain: 0.14 }); },
  rune(S, t) { S.tone(t, 0.05, { type: 'sine', f0: 1320, gain: 0.04 }); },
  runeHit(S, t, k = 0) { const f = [523, 587, 659, 784, 880, 988, 1047, 1175][k] || 659; S.tone(t, 0.42, { type: 'triangle', f0: f * 2, gain: 0.09 }); S.tone(t, 0.3, { type: 'sine', f0: f * 3, gain: 0.04 }); S.noise(t, 0.03, { filter: 'highpass', f0: 6000, gain: 0.04 }); },
  runeBad(S, t) { S.tone(t, 0.16, { type: 'triangle', f0: 220, f1: 160, gain: 0.1 }); S.noise(t, 0.08, { filter: 'lowpass', f0: 900, gain: 0.1 }); },
  wisp(S, t) { S.tone(t, 0.14, { type: 'sine', f0: 1800, f1: 900, gain: 0.08 }); S.noise(t, 0.06, { filter: 'highpass', f0: 4000, gain: 0.06 }); },
  wispBig(S, t) { S.tone(t, 0.22, { type: 'sine', f0: 1400, f1: 500, gain: 0.12 }); S.tone(t, 0.18, { type: 'triangle', f0: 2100, f1: 1000, gain: 0.05 }); S.noise(t, 0.1, { filter: 'highpass', f0: 3000, gain: 0.08 }); },
  lance(S, t) { S.noise(t, 0.1, { filter: 'highpass', f0: 2500, f1: 6000, gain: 0.12 }); S.tone(t, 0.1, { type: 'sine', f0: 2400, f1: 1200, gain: 0.05 }); },
  frost(S, t) { S.noise(t, 0.3, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.22 }); for (let i = 0; i < 4; i++) S.tone(t + i * 0.035, 0.12, { type: 'triangle', f0: 2600 + i * 420, gain: 0.05 }); S.tone(t, 0.2, { type: 'sine', f0: 140, f1: 60, gain: 0.25 }); },
  storm(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 4000, f1: 300, gain: 0.45 }); S.tone(t, 0.4, { type: 'sine', f0: 90, f1: 34, gain: 0.4 }); for (let i = 0; i < 5; i++) S.noise(t + i * 0.04, 0.03, { filter: 'highpass', f0: 5000, gain: 0.12 }); },
  // (v0.14.1, water) Tidemend: a soft run of drops plinking down, under a hush of rain
  mend(S, t) { for (const [i, f] of [[0, 1568], [1, 1319], [2, 1175], [3, 988], [4, 1175]]) S.tone(t + i * 0.07, 0.25, { type: 'sine', f0: f * 1.2, f1: f, gain: 0.06 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 5000, q: 0.6, gain: 0.05, attack: 0.1 }); },
  ward(S, t) { S.tone(t, 0.2, { type: 'triangle', f0: 1760, f1: 1320, gain: 0.08 }); S.noise(t, 0.06, { filter: 'highpass', f0: 4500, gain: 0.08 }); },
  // (v0.14.1, she is an elemental mage) Stone Ward: stone grinding up out of the floor, a low knock;
  // Tailwind: a rising rush of air; Confluence: pages tearing loose, each element's own sound as it is
  // loosed (frost the lance, then zap, splash, rock, gust), and all five coming down (a low swell under a
  // bright chord, then a long shimmer)
  shell(S, t) { S.noise(t, 0.35, { filter: 'lowpass', f0: 600, f1: 200, gain: 0.3 }); S.tone(t, 0.25, { type: 'sine', f0: 90, f1: 50, gain: 0.3 }); for (let i = 0; i < 4; i++) S.noise(t + 0.05 + i * 0.05, 0.03, { filter: 'bandpass', f0: 1200, gain: 0.08 }); },
  quick(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 800, f1: 3200, q: 0.8, gain: 0.14, attack: 0.05 }); S.tone(t, 0.2, { type: 'sine', f0: 600, f1: 1400, gain: 0.03 }); },
  // (v0.14.2) a mote of Wisp Bolts forming: a soft rising chime, higher for each (arg: which, 1-3)
  mote(S, t, k = 1) { const f = [880, 1047, 1319][k - 1] || 880; S.tone(t, 0.22, { type: 'sine', f0: f * 0.8, f1: f, gain: 0.05, attack: 0.02 }); S.noise(t, 0.05, { filter: 'highpass', f0: 6000, gain: 0.02 }); },
  zap(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.03, 0.04, { filter: 'highpass', f0: 4000, gain: 0.12 }); S.tone(t, 0.12, { type: 'sawtooth', f0: 220, f1: 90, gain: 0.05 }); },
  splash(S, t) { S.noise(t, 0.25, { filter: 'bandpass', f0: 2200, f1: 900, q: 0.7, gain: 0.16 }); S.tone(t, 0.12, { type: 'sine', f0: 900, f1: 1500, gain: 0.05 }); },
  rock(S, t) { S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.3 }); S.tone(t, 0.18, { type: 'sine', f0: 110, f1: 55, gain: 0.3 }); },
  gust(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 1200, f1: 3800, q: 0.8, gain: 0.14, attack: 0.04 }); },
  pages(S, t) { for (let i = 0; i < 6; i++) S.noise(t + i * 0.05, 0.06, { filter: 'bandpass', f0: 2400 + i * 300, gain: 0.07 }); S.tone(t, 0.5, { type: 'sine', f0: 1568, f1: 2093, gain: 0.04, attack: 0.1 }); },
  star(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 2093, f1: 1568, gain: 0.06 }); S.noise(t, 0.14, { filter: 'highpass', f0: 5000, f1: 2500, gain: 0.07 }); },
  wishFall(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 110, f1: 55, gain: 0.35 }); for (const [i, f] of [[0, 784], [1, 1047], [2, 1319], [3, 1568]]) S.tone(t + i * 0.03, 1.1, { type: 'sine', f0: f, gain: 0.06 }); S.noise(t, 1.2, { filter: 'highpass', f0: 4000, f1: 9000, gain: 0.08, attack: 0.05 }); },
  anvil(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 1480, gain: 0.035 }); S.tone(t, 0.32, { type: 'sine', f0: 2230, gain: 0.025 }); S.noise(t, 0.04, { filter: 'highpass', f0: 3000, gain: 0.05 }); },
  thud(S, t) { S.tone(t, 0.22, { type: 'sine', f0: 130, f1: 36, gain: 0.34 }); S.noise(t, 0.14, { filter: 'lowpass', f0: 460, f1: 110, gain: 0.3 }); },
  hurt(S, t) {
    S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 150, gain: 0.55 });
    S.tone(t, 0.2, { f0: 95, f1: 40, gain: 0.5 });
  },
  hop(S, t) { S.noise(t, 0.12, { f0: 900, f1: 2200, q: 1.2, gain: 0.12, attack: 0.02 }); },
  // the counter's slow motion: a low swell falling away, and air rushing out
  slowmo(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 180, f1: 55, gain: 0.2 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 1400, f1: 160, gain: 0.16, attack: 0.04 }); S.tone(t, 0.5, { type: 'triangle', f0: 880, f1: 440, gain: 0.05 }); },
  counter(S, t) {
    S.noise(t, 0.12, { filter: 'lowpass', f0: 6000, f1: 600, gain: 0.5 });
    S.tone(t, 0.3, { type: 'triangle', f0: 1760, gain: 0.14 });
    S.tone(t + 0.03, 0.34, { type: 'triangle', f0: 2637, gain: 0.1 });
    S.tone(t, 0.16, { f0: 200, f1: 60, gain: 0.5 });
  },
  // the hero's skills
  tick(S, t) { S.tone(t, 0.05, { type: 'triangle', f0: 880, f1: 1320, gain: 0.08 }); S.noise(t, 0.05, { filter: 'highpass', f0: 4000, gain: 0.05 }); },
  charge(S, t) {
    // a rising, building hum through the whole charge
    S.tone(t, 1.12, { type: 'sawtooth', f0: 110, f1: 440, gain: 0.05, attack: 0.9 });
    S.tone(t, 1.12, { type: 'triangle', f0: 220, f1: 880, gain: 0.06, attack: 0.9 });
    S.noise(t, 1.1, { filter: 'bandpass', f0: 600, f1: 3200, q: 2, gain: 0.06, attack: 0.95 });
  },
  // the ultimate: the blade catching fire; a seam cracking open in the floor; the fall that splits the floor
  ignite(S, t) {
    S.noise(t, 0.5, { filter: 'bandpass', f0: 300, f1: 2400, q: 0.8, gain: 0.3, attack: 0.08 });
    S.tone(t, 0.9, { type: 'triangle', f0: 196, f1: 392, gain: 0.12, attack: 0.05 });
    S.tone(t + 0.05, 0.8, { type: 'sine', f0: 1175, gain: 0.06, attack: 0.2 });
  },
  crack(S, t) { S.noise(t, 0.22, { filter: 'highpass', f0: 1800, f1: 600, gain: 0.25 }); S.tone(t, 0.18, { f0: 90, f1: 45, gain: 0.3 }); },
  ultBoom(S, t) {
    S.noise(t, 0.7, { filter: 'lowpass', f0: 3000, f1: 80, gain: 0.7 });
    S.tone(t, 0.8, { f0: 110, f1: 30, gain: 0.6 });
    S.tone(t, 1.2, { type: 'triangle', f0: 880, f1: 860, gain: 0.1 });
    S.noise(t + 0.08, 0.5, { filter: 'highpass', f0: 2500, f1: 900, gain: 0.2 });
  },
  flare(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 1760, gain: 0.16 }); S.tone(t, 0.34, { type: 'sine', f0: 2640, gain: 0.1 }); S.noise(t, 0.08, { filter: 'highpass', f0: 5000, gain: 0.12 }); },
  brace(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 392, f1: 523, gain: 0.1 }); S.tone(t + 0.06, 0.34, { type: 'triangle', f0: 784, gain: 0.07 }); S.noise(t, 0.12, { filter: 'lowpass', f0: 600, gain: 0.15 }); },
  // the Tusker: snorts, hooves, a squeal before the charge
  hoof(S, t) { S.noise(t, 0.07, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.22 }); S.tone(t, 0.06, { f0: 140, f1: 80, gain: 0.12 }); },
  // (v0.25.0) the shell beast's own voice: a deep roar with a wet rattle in it; its jaws clapping shut;
  // its plates grinding and locking; its weight coming down
  sbRoar(S, t) { S.tone(t, 0.9, { type: 'sawtooth', f0: 92, f1: 54, gain: 0.2, attack: 0.08 }); S.tone(t + 0.05, 0.8, { type: 'square', f0: 61, f1: 38, gain: 0.12, attack: 0.1 }); S.noise(t, 0.9, { filter: 'bandpass', f0: 380, f1: 160, q: 2.5, gain: 0.3, attack: 0.1 }); S.noise(t + 0.3, 0.5, { filter: 'bandpass', f0: 1400, f1: 700, q: 4, gain: 0.08, attack: 0.05 }); },
  sbHiss(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 700, f1: 300, q: 2.5, gain: 0.3, attack: 0.05 }); S.tone(t, 0.35, { type: 'sawtooth', f0: 110, f1: 70, gain: 0.1, attack: 0.04 }); },
  sbSnap(S, t) { S.noise(t, 0.07, { filter: 'highpass', f0: 2400, f1: 900, gain: 0.3 }); S.tone(t, 0.1, { type: 'square', f0: 240, f1: 80, gain: 0.2 }); S.tone(t, 0.16, { type: 'sine', f0: 110, f1: 50, gain: 0.3 }); },
  sbPlates(S, t) { for (let i = 0; i < 4; i++) { S.noise(t + i * 0.07, 0.09, { filter: 'bandpass', f0: 900 - i * 120, f1: 500, q: 5, gain: 0.22 }); S.tone(t + i * 0.07, 0.1, { type: 'square', f0: 150 - i * 14, f1: 90, gain: 0.12 }); } S.tone(t + 0.3, 0.3, { type: 'sine', f0: 100, f1: 40, gain: 0.3 }); },
  sbSlam(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 95, f1: 24, gain: 0.5 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 700, f1: 90, gain: 0.45 }); S.noise(t + 0.05, 0.5, { filter: 'bandpass', f0: 1800, f1: 500, q: 1, gain: 0.12 }); },
  tSnort(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 500, f1: 260, q: 3, gain: 0.35, attack: 0.03 }); S.noise(t + 0.24, 0.16, { filter: 'bandpass', f0: 420, f1: 220, q: 3, gain: 0.3 }); },
  tSquealC(S, t) {
    S.tone(t, 0.3, { type: 'sawtooth', f0: 600, f1: 900, gain: 0.07, attack: 0.05 });
    S.noise(t + 0.3, 0.32, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.3, attack: 0.1 });
    for (let i = 0; i < 4; i++) S.noise(t + 0.32 + i * 0.075, 0.05, { filter: 'lowpass', f0: 700, f1: 200, gain: 0.25 });
  },
  tFlash(S, t) {
    S.tone(t, 0.36, { type: 'sawtooth', f0: 300, f1: 760, gain: 0.07, attack: 0.1 });
    S.tone(t + 0.36, 0.36, { type: 'sine', f0: 1320, gain: 0.16 });
    S.tone(t + 0.36, 0.4, { type: 'triangle', f0: 1980, f1: 2100, gain: 0.08 });
  },
  // the Duskwing: wing beats, a rasping screech, a falling whistle on the dive
  dFlap(S, t) { S.noise(t, 0.12, { filter: 'lowpass', f0: 500, f1: 180, gain: 0.25, attack: 0.03 }); },
  dScreech(S, t) { S.tone(t, 0.26, { type: 'sawtooth', f0: 1400, f1: 900, gain: 0.06 }); S.noise(t, 0.26, { filter: 'bandpass', f0: 2600, f1: 1800, q: 4, gain: 0.12 }); },
  dDive(S, t) {
    S.noise(t, 0.2, { filter: 'lowpass', f0: 500, f1: 200, gain: 0.25 });
    S.tone(t + 0.22, 0.4, { type: 'sine', f0: 2200, f1: 600, gain: 0.08, attack: 0.05 });
    S.noise(t + 0.22, 0.4, { filter: 'bandpass', f0: 3000, f1: 900, q: 2, gain: 0.1, attack: 0.05 });
  },
  win(S, t) { [523, 659, 784, 1046].forEach((f, i) => S.tone(t + i * 0.09, 0.4, { type: 'triangle', f0: f, gain: 0.12 })); },
  lose(S, t) { [392, 330, 262].forEach((f, i) => S.tone(t + i * 0.16, 0.5, { type: 'triangle', f0: f, gain: 0.1 })); },
  ui(S, t) { S.tone(t, 0.04, { type: 'square', f0: 880, gain: 0.06 }); },
  uiMove(S, t) { S.tone(t, 0.03, { type: 'square', f0: 640 + Math.random() * 60, gain: 0.05 }); },
  // menus: back is lower than a move, a refusal is a dull buzz
  uiBack(S, t) { S.tone(t, 0.05, { type: 'square', f0: 520, f1: 400, gain: 0.05 }); },
  deny(S, t) { S.tone(t, 0.12, { type: 'sawtooth', f0: 130, f1: 110, gain: 0.08 }); S.tone(t + 0.06, 0.08, { type: 'square', f0: 98, gain: 0.05 }); },
  coin(S, t) { [1320, 1760].forEach((f, i) => S.tone(t + i * 0.06, 0.12, { type: 'triangle', f0: f, gain: 0.07 })); },
  // the cut between the map and a fight
  wipe(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 3200, f1: 900, q: 1.2, gain: 0.22, attack: 0.01 }); S.tone(t + 0.02, 0.2, { type: 'sine', f0: 900, f1: 300, gain: 0.05 }); },
};
// from js/plus/hero.js
Object.assign(SOUNDS_OLD, {
    // a blink: a short tearing rush of air
    brBlink(S, t) { S.noise(t, 0.14, { filter: 'bandpass', f0: 500, f1: 3200, q: 0.7, gain: 0.32, attack: 0.01 }); S.tone(t, 0.1, { type: 'triangle', f0: 300, f1: 900, gain: 0.05 }); },
    // the skid: grit dragged under his heels
    brSkid(S, t) { S.noise(t, 0.26, { filter: 'lowpass', f0: 1400, f1: 180, gain: 0.3 }); S.noise(t, 0.2, { filter: 'highpass', f0: 3000, f1: 1200, gain: 0.08 }); },
    // the X bursting: a deep whump under a roar of fire
    brBurst(S, t) {
      S.noise(t, 0.6, { filter: 'lowpass', f0: 2600, f1: 120, gain: 0.55 });
      S.tone(t, 0.5, { f0: 96, f1: 34, gain: 0.45 });
      S.noise(t + 0.04, 0.5, { filter: 'bandpass', f0: 400, f1: 1800, q: 0.8, gain: 0.25, attack: 0.05 });
    },
    // the hang: a rising hum of fire round him
    psHum(S, t) { S.tone(t, 0.8, { type: 'sawtooth', f0: 140, f1: 420, gain: 0.04, attack: 0.6 }); S.noise(t, 0.8, { filter: 'bandpass', f0: 500, f1: 2200, q: 1.2, gain: 0.12, attack: 0.5 }); },
    // the plant: stone breaking under the point
    sbPlant(S, t) { S.noise(t, 0.4, { filter: 'lowpass', f0: 900, f1: 70, gain: 0.6 }); S.tone(t, 0.36, { f0: 80, f1: 32, gain: 0.5 }); S.noise(t, 0.2, { filter: 'highpass', f0: 2200, f1: 700, gain: 0.22 }); },
    // the wall rolling out: a long low roar that swells
    sbWall(S, t) { S.noise(t, 1.0, { filter: 'lowpass', f0: 260, f1: 1600, gain: 0.5, attack: 0.2 }); S.tone(t, 0.9, { f0: 55, f1: 40, gain: 0.3, attack: 0.2 }); },
  });
// from js/plus/mage.js
Object.assign(SOUNDS_OLD, {
    // Hailbloom: a bud of ice forming (a soft glassy swell), each ring of petals opening (a chime, higher each ring),
    // the flowers bursting, and the hail rattling down
    hbBud(S, t) { S.tone(t, 0.4, { type: 'sine', f0: 1760, f1: 2349, gain: 0.04, attack: 0.15 }); S.noise(t, 0.3, { filter: 'highpass', f0: 6000, gain: 0.03, attack: 0.1 }); },
    hbPetal(S, t, k = 0) { const f = [1319, 1568, 1760, 2093][k] || 1319; S.tone(t, 0.5, { type: 'sine', f0: f, gain: 0.06 }); S.tone(t + 0.03, 0.4, { type: 'triangle', f0: f * 1.5, gain: 0.03 }); S.noise(t, 0.05, { filter: 'highpass', f0: 7000, gain: 0.05 }); },
    hbShatter(S, t) { S.noise(t, 0.22, { filter: 'highpass', f0: 4000, f1: 2000, gain: 0.2 }); for (let i = 0; i < 5; i++) S.tone(t + i * 0.025, 0.1, { type: 'triangle', f0: 3200 - i * 280, gain: 0.04 }); },
    hbHail(S, t) { for (let i = 0; i < 9; i++) { const d = i * 0.035 + (i % 3) * 0.012; S.noise(t + d, 0.05, { filter: 'bandpass', f0: 2600 - (i % 4) * 300, q: 2, gain: 0.12 }); S.tone(t + d, 0.05, { type: 'triangle', f0: 1400 + (i % 5) * 160, gain: 0.03 }); } S.tone(t, 0.25, { type: 'sine', f0: 120, f1: 55, gain: 0.25 }); },
    // Riptide: water sloshing up as each key builds the swell, the swell rearing up, the rush of the ride, the crash
    rtRise(S, t, k = 0) { S.noise(t, 0.3, { filter: 'bandpass', f0: 500 + k * 150, f1: 1400 + k * 200, q: 0.8, gain: 0.12, attack: 0.05 }); S.tone(t, 0.2, { type: 'sine', f0: 300 + k * 60, f1: 520 + k * 60, gain: 0.03 }); },
    rtSwell(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 400, f1: 2200, gain: 0.2, attack: 0.3 }); S.tone(t, 0.5, { type: 'sine', f0: 70, f1: 120, gain: 0.12, attack: 0.3 }); },
    rtRush(S, t) { S.noise(t, 1.0, { filter: 'bandpass', f0: 700, f1: 1600, q: 0.6, gain: 0.12, attack: 0.25 }); S.noise(t + 0.2, 0.8, { filter: 'highpass', f0: 3000, f1: 5000, gain: 0.04, attack: 0.3 }); },
    rtCrash(S, t) { S.noise(t, 0.7, { filter: 'lowpass', f0: 3000, f1: 300, gain: 0.45 }); S.tone(t, 0.4, { type: 'sine', f0: 80, f1: 34, gain: 0.4 }); S.noise(t + 0.05, 0.6, { filter: 'highpass', f0: 3000, f1: 6000, gain: 0.08, attack: 0.1 }); },
    // Chain Spark: the spark running ahead (a dry tick each step), a node locking on (a snap), and each jump's crack
    csLead(S, t) { for (let i = 0; i < 4; i++) S.noise(t + i * 0.05, 0.02, { filter: 'highpass', f0: 5000, gain: 0.05 }); },
    csLock(S, t) { S.noise(t, 0.05, { filter: 'highpass', f0: 3000, gain: 0.14 }); S.tone(t, 0.12, { type: 'square', f0: 880, f1: 1320, gain: 0.03 }); },
    csBolt(S, t) { S.noise(t, 0.12, { filter: 'highpass', f0: 2500, f1: 5000, gain: 0.25 }); S.tone(t, 0.18, { type: 'sawtooth', f0: 180, f1: 70, gain: 0.07 }); S.noise(t + 0.02, 0.2, { filter: 'lowpass', f0: 1800, f1: 200, gain: 0.18 }); },
    // Fire Lark: each piece catching (a soft whoomp and a bright note), the lark's call as it leaves the book (a
    // rising chirp), the rush of fire round the enemy, and the burst (a deep whoomp, a crackle and a bright chord)
    flCatch(S, t, k = 0) { S.noise(t, 0.25, { filter: 'lowpass', f0: 600, f1: 1800, gain: 0.12, attack: 0.04 }); S.tone(t, 0.3, { type: 'triangle', f0: [784, 988, 1175, 1568][k] || 784, gain: 0.04 }); },
    flCall(S, t) { S.tone(t, 0.12, { type: 'sine', f0: 1800, f1: 2900, gain: 0.07 }); S.tone(t + 0.13, 0.16, { type: 'sine', f0: 2200, f1: 3400, gain: 0.06 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 900, f1: 2000, q: 0.7, gain: 0.12, attack: 0.05 }); },
    flRing(S, t) { S.noise(t, 0.45, { filter: 'bandpass', f0: 500, f1: 1500, q: 0.6, gain: 0.2, attack: 0.08 }); },
    flBurst(S, t) { S.noise(t, 0.6, { filter: 'lowpass', f0: 1800, f1: 200, gain: 0.4 }); S.tone(t, 0.35, { type: 'sine', f0: 110, f1: 45, gain: 0.35 }); for (let i = 0; i < 6; i++) S.noise(t + 0.08 + i * 0.05, 0.03, { filter: 'highpass', f0: 3500, gain: 0.06 }); for (const f of [1047, 1319, 1568]) S.tone(t + 0.02, 0.5, { type: 'triangle', f0: f, gain: 0.025 }); },
  });
// from js/plus/duelist.js
Object.assign(SOUNDS_OLD, {
    // (Fleche) the launch: a hard scrape of the skate and a low thump as the back leg drives
    dPush(S, t) { S.noise(t, 0.3, { filter: 'highpass', f0: 4200, f1: 1800, gain: 0.18, attack: 0.01 }); S.tone(t, 0.12, { type: 'sine', f0: 140, f1: 70, gain: 0.22 }); },
    // the stop: a spray of ice
    dStop(S, t) { S.noise(t, 0.42, { filter: 'highpass', f0: 6000, f1: 2400, gain: 0.16, attack: 0.03 }); S.noise(t + 0.02, 0.3, { filter: 'bandpass', f0: 2600, f1: 1200, q: 2, gain: 0.07 }); },
    // (Death Spiral) the cuts closing in: a rising whine
    dClose(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 500, f1: 2000, gain: 0.08 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 1500, f1: 5000, q: 3, gain: 0.06, attack: 0.2 }); },
  });
// from js/plus/archer.js
Object.assign(SOUNDS_OLD, {
    pcRip(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 4200, f1: 1400, q: 1.2, gain: 0.16 }); S.tone(t, 0.18, { type: 'sine', f0: 1800, f1: 600, gain: 0.04 }); },
    pcHit(S, t, k = 1) { S.noise(t, 0.06, { filter: 'bandpass', f0: 900 + k * 300, q: 2, gain: 0.14 }); S.tone(t, 0.08, { type: 'triangle', f0: 260 - k * 30, f1: 120, gain: 0.08 }); },
    pcPin(S, t) { S.tone(t, 0.1, { type: 'sine', f0: 180, f1: 70, gain: 0.2 }); S.noise(t, 0.06, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.16 }); S.tone(t + 0.02, 0.3, { type: 'triangle', f0: 420, f1: 400, gain: 0.03 }); },
    hdHang(S, t) { S.noise(t, 0.8, { filter: 'bandpass', f0: 600, f1: 2400, q: 2, gain: 0.08, attack: 0.25 }); S.tone(t, 0.8, { type: 'sine', f0: 700, f1: 1400, gain: 0.025, attack: 0.3 }); },
    hdDive(S, t) { S.tone(t, 0.14, { type: 'sine', f0: 2200, f1: 700, gain: 0.06 }); S.noise(t, 0.12, { filter: 'bandpass', f0: 3000, f1: 900, q: 1.5, gain: 0.12 }); },
    overdraw(S, t) { S.tone(t, 0.26, { type: 'sawtooth', f0: 92, f1: 70, gain: 0.05 }); S.noise(t, 0.24, { filter: 'bandpass', f0: 420, f1: 260, q: 4, gain: 0.12 }); S.tone(t + 0.05, 0.12, { type: 'triangle', f0: 150, f1: 110, gain: 0.06 }); },
  });
// from js/plus/healer.js
Object.assign(SOUNDS_OLD, {
    // the lullaby settling: three soft notes stepping down, a hush of air under them
    hpLull(S, t) { [784, 659, 523].forEach((f, i) => S.tone(t + i * 0.14, 0.7, { type: 'sine', f0: f, gain: 0.05, attack: 0.05 })); S.noise(t, 0.6, { filter: 'lowpass', f0: 1200, f1: 400, gain: 0.05, attack: 0.15 }); },
    // the staff swung round: a low rush of air that rises as it comes over
    hpSwing(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 260, f1: 900, q: 1.2, gain: 0.15, attack: 0.1 }); },
    // the comet let go: a bright rush that falls away as it flies
    hpComet(S, t) { S.tone(t, 0.42, { type: 'sine', f0: 1700, f1: 640, gain: 0.07 }); S.noise(t, 0.4, { filter: 'highpass', f0: 3200, f1: 1200, gain: 0.09, attack: 0.03 }); },
    // the dome: a swell of bells under the chimes
    hpDome(S, t) { S.noise(t, 0.9, { filter: 'bandpass', f0: 3000, f1: 5200, q: 0.7, gain: 0.05, attack: 0.3 }); S.tone(t, 1.1, { type: 'sine', f0: 392, gain: 0.05, attack: 0.2 }); },
    // a ring of the dome rising: a soft shimmer
    hpRing(S, t) { S.noise(t, 0.35, { filter: 'bandpass', f0: 4200, f1: 6000, q: 1, gain: 0.025, attack: 0.08 }); },
  });

// ---- (v0.56.0) the monsters' sounds before the monster pass, copied from each file
// from js/sfx.js
Object.assign(SOUNDS_OLD, {
  // the golem: each wind-up its own, all low and stony
  gWind(S, t) {
    S.noise(t, 0.4, { filter: 'lowpass', f0: 240, f1: 900, gain: 0.32, attack: 0.25 });
    S.tone(t, 0.42, { type: 'sawtooth', f0: 55, f1: 82, gain: 0.08, attack: 0.3 });
  },
  gFlash(S, t) {
    S.noise(t, 0.3, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.26, attack: 0.18 });
    // the chime of the blue flash, on the flash itself
    S.tone(t + 0.32, 0.36, { type: 'sine', f0: 1320, gain: 0.16 });
    S.tone(t + 0.32, 0.4, { type: 'triangle', f0: 1980, f1: 2100, gain: 0.08 });
  },
  gRumble(S, t) {
    S.noise(t, 0.6, { filter: 'lowpass', f0: 120, f1: 320, gain: 0.4, attack: 0.3 });
    S.tone(t, 0.6, { type: 'sine', f0: 48, f1: 36, gain: 0.25, attack: 0.3 });
  },
  gWhoosh(S, t) { S.noise(t, 0.16, { f0: 260, f1: 900, q: 1, gain: 0.3, attack: 0.04 }); },
  gPound(S, t) {
    S.noise(t, 0.4, { filter: 'lowpass', f0: 700, f1: 80, gain: 0.55 });
    S.tone(t, 0.35, { f0: 70, f1: 30, gain: 0.5 });
  },
  // the Tusker: snorts, hooves, a squeal before the charge
  hoof(S, t) { S.noise(t, 0.07, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.22 }); S.tone(t, 0.06, { f0: 140, f1: 80, gain: 0.12 }); },
  // (v0.25.0) the shell beast's own voice: a deep roar with a wet rattle in it; its jaws clapping shut;
  // its plates grinding and locking; its weight coming down
  sbRoar(S, t) { S.tone(t, 0.9, { type: 'sawtooth', f0: 92, f1: 54, gain: 0.2, attack: 0.08 }); S.tone(t + 0.05, 0.8, { type: 'square', f0: 61, f1: 38, gain: 0.12, attack: 0.1 }); S.noise(t, 0.9, { filter: 'bandpass', f0: 380, f1: 160, q: 2.5, gain: 0.3, attack: 0.1 }); S.noise(t + 0.3, 0.5, { filter: 'bandpass', f0: 1400, f1: 700, q: 4, gain: 0.08, attack: 0.05 }); },
  sbHiss(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 700, f1: 300, q: 2.5, gain: 0.3, attack: 0.05 }); S.tone(t, 0.35, { type: 'sawtooth', f0: 110, f1: 70, gain: 0.1, attack: 0.04 }); },
  sbSnap(S, t) { S.noise(t, 0.07, { filter: 'highpass', f0: 2400, f1: 900, gain: 0.3 }); S.tone(t, 0.1, { type: 'square', f0: 240, f1: 80, gain: 0.2 }); S.tone(t, 0.16, { type: 'sine', f0: 110, f1: 50, gain: 0.3 }); },
  sbPlates(S, t) { for (let i = 0; i < 4; i++) { S.noise(t + i * 0.07, 0.09, { filter: 'bandpass', f0: 900 - i * 120, f1: 500, q: 5, gain: 0.22 }); S.tone(t + i * 0.07, 0.1, { type: 'square', f0: 150 - i * 14, f1: 90, gain: 0.12 }); } S.tone(t + 0.3, 0.3, { type: 'sine', f0: 100, f1: 40, gain: 0.3 }); },
  sbSlam(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 95, f1: 24, gain: 0.5 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 700, f1: 90, gain: 0.45 }); S.noise(t + 0.05, 0.5, { filter: 'bandpass', f0: 1800, f1: 500, q: 1, gain: 0.12 }); },
  tSnort(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 500, f1: 260, q: 3, gain: 0.35, attack: 0.03 }); S.noise(t + 0.24, 0.16, { filter: 'bandpass', f0: 420, f1: 220, q: 3, gain: 0.3 }); },
  tSquealC(S, t) {
    S.tone(t, 0.3, { type: 'sawtooth', f0: 600, f1: 900, gain: 0.07, attack: 0.05 });
    S.noise(t + 0.3, 0.32, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.3, attack: 0.1 });
    for (let i = 0; i < 4; i++) S.noise(t + 0.32 + i * 0.075, 0.05, { filter: 'lowpass', f0: 700, f1: 200, gain: 0.25 });
  },
  tFlash(S, t) {
    S.tone(t, 0.36, { type: 'sawtooth', f0: 300, f1: 760, gain: 0.07, attack: 0.1 });
    S.tone(t + 0.36, 0.36, { type: 'sine', f0: 1320, gain: 0.16 });
    S.tone(t + 0.36, 0.4, { type: 'triangle', f0: 1980, f1: 2100, gain: 0.08 });
  },
  // the Duskwing: wing beats, a rasping screech, a falling whistle on the dive
  dFlap(S, t) { S.noise(t, 0.12, { filter: 'lowpass', f0: 500, f1: 180, gain: 0.25, attack: 0.03 }); },
  dScreech(S, t) { S.tone(t, 0.26, { type: 'sawtooth', f0: 1400, f1: 900, gain: 0.06 }); S.noise(t, 0.26, { filter: 'bandpass', f0: 2600, f1: 1800, q: 4, gain: 0.12 }); },
  dDive(S, t) {
    S.noise(t, 0.2, { filter: 'lowpass', f0: 500, f1: 200, gain: 0.25 });
    S.tone(t + 0.22, 0.4, { type: 'sine', f0: 2200, f1: 600, gain: 0.08, attack: 0.05 });
    S.noise(t + 0.22, 0.4, { filter: 'bandpass', f0: 3000, f1: 900, q: 2, gain: 0.1, attack: 0.05 });
  },
});
// from js/act2.js
Object.assign(SOUNDS_OLD, {
  // the rival: a bright glint off his blade as he flashes in; his fall from the air; the floor taking it
  rvGlint(S, t) { S.noise(t, 0.12, { filter: 'highpass', f0: 4200, f1: 7000, gain: 0.08 }); S.tone(t + 0.04, 0.32, { type: 'sine', f0: 3136, gain: 0.06 }); S.tone(t + 0.06, 0.26, { type: 'triangle', f0: 4699, gain: 0.03 }); },
  rvDrop(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 900, f1: 3400, q: 2, gain: 0.1, attack: 0.2 }); S.tone(t, 0.3, { type: 'triangle', f0: 392, f1: 1175, gain: 0.08, attack: 0.22 }); },
  rvBoom(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.32 }); S.tone(t, 0.4, { type: 'sine', f0: 110, f1: 46, gain: 0.22 }); S.tone(t, 0.6, { type: 'triangle', f0: 1568, f1: 1046, gain: 0.05 }); },
  // the hunter: her cry, lower and longer than a Duskwing's; thunder (a crack, then the roll); the gale of her fall
  huCry(S, t) { S.tone(t, 0.5, { type: 'sawtooth', f0: 900, f1: 520, gain: 0.07, attack: 0.04 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 1800, f1: 1100, q: 4, gain: 0.13, attack: 0.04 }); },
  huThunder(S, t) { S.noise(t, 0.09, { filter: 'highpass', f0: 2500, gain: 0.3 }); S.noise(t + 0.03, 1.2, { filter: 'lowpass', f0: 700, f1: 90, gain: 0.3, attack: 0.05 }); S.tone(t, 0.7, { type: 'sine', f0: 70, f1: 38, gain: 0.18 }); },
  huGale(S, t) { S.noise(t, 0.62, { filter: 'bandpass', f0: 300, f1: 2200, q: 1.5, gain: 0.2, attack: 0.5 }); S.noise(t + 0.6, 0.5, { filter: 'lowpass', f0: 800, f1: 100, gain: 0.34 }); S.tone(t + 0.6, 0.4, { type: 'sine', f0: 90, f1: 40, gain: 0.2 }); },
});
// from js/golem.js
Object.assign(SOUNDS_OLD, {
  // the barge: stone grinding as it throws its weight forward, and the dull thud of a shoulder of rock landing
  gmGrind(S, t) { S.noise(t, 0.36, { filter: 'bandpass', f0: 180, f1: 420, q: 2, gain: 0.3, attack: 0.12 }); S.tone(t, 0.3, { type: 'sawtooth', f0: 50, f1: 70, gain: 0.06, attack: 0.2 }); },
  gmThud(S, t) { S.noise(t, 0.22, { filter: 'lowpass', f0: 600, f1: 90, gain: 0.5 }); S.tone(t, 0.22, { f0: 90, f1: 36, gain: 0.45 }); },
  // the rune heating: a low hum that rises and thickens; the blast: a deep boom with a hiss of hot air in it
  gmHum(S, t) { S.tone(t, 1.6, { type: 'sawtooth', f0: 46, f1: 92, gain: 0.07, attack: 1.0 }); S.tone(t, 1.6, { type: 'sine', f0: 92, f1: 184, gain: 0.06, attack: 1.1 }); },
  gmBlast(S, t) { S.tone(t, 0.5, { f0: 80, f1: 30, gain: 0.5 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1800, f1: 200, gain: 0.45 }); S.noise(t + 0.02, 0.4, { filter: 'bandpass', f0: 2400, f1: 900, q: 1, gain: 0.12 }); },
});
// from js/shellbeast.js
Object.assign(SOUNDS_OLD, {
  // the leap: hind claws raking the floor and a short grunt as the shell is thrown
  sbLeap(S, t) { S.noise(t, 0.18, { filter: 'bandpass', f0: 2200, f1: 700, q: 1.5, gain: 0.2 }); S.tone(t + 0.06, 0.22, { type: 'sawtooth', f0: 120, f1: 75, gain: 0.14, attack: 0.03 }); S.noise(t + 0.06, 0.25, { filter: 'bandpass', f0: 520, f1: 260, q: 3, gain: 0.22, attack: 0.03 }); },
  // shell on him: a hollow knock, the plates rattling after it
  sbShellHit(S, t) { S.tone(t, 0.3, { type: 'triangle', f0: 180, f1: 60, gain: 0.35 }); S.tone(t, 0.45, { type: 'sine', f0: 80, f1: 30, gain: 0.4 }); for (let i = 0; i < 3; i++) S.noise(t + 0.06 + i * 0.05, 0.06, { filter: 'bandpass', f0: 1100 - i * 150, f1: 600, q: 5, gain: 0.16 }); },
  // standing up: a straining groan from deep in the shell
  sbHeave(S, t) { S.tone(t, 0.55, { type: 'sawtooth', f0: 58, f1: 78, gain: 0.16, attack: 0.15 }); S.noise(t, 0.55, { filter: 'bandpass', f0: 240, f1: 420, q: 3, gain: 0.2, attack: 0.15 }); },
  // its chest coming down: a deep boom
  sbPound(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 70, f1: 22, gain: 0.55 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 500, f1: 70, gain: 0.45 }); S.tone(t, 0.12, { type: 'square', f0: 130, f1: 60, gain: 0.1 }); },
});
// from js/foes/bearer.js
Object.assign(SOUNDS_OLD, {
  // an armoured foot on ice: a dull knock, plate clinking, a little crunch
  fbStep(S, t) { S.tone(t, 0.12, { f0: 120, f1: 60, gain: 0.22 }); S.noise(t, 0.08, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.2 }); S.noise(t + 0.02, 0.05, { filter: 'bandpass', f0: 2400, q: 6, gain: 0.05 }); },
  // the long blade through the air: a low heavy rush
  fbWhoosh(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 380, f1: 1100, q: 1.2, gain: 0.2, attack: 0.08 }); },
  // a cut that rings on the hero's own pattern, a little higher each time (k)
  fbRing(S, t, k = 0) { S.noise(t, 0.18, { filter: 'bandpass', f0: 500, f1: 1200, q: 1.3, gain: 0.16, attack: 0.05 }); S.tone(t, 0.25, { type: 'triangle', f0: 880 + 110 * k, f1: 760 + 110 * k, gain: 0.04 }); },
  // the point dragged through ice: a grinding hiss
  fbScrape(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 2200, f1: 900, q: 1.5, gain: 0.16, attack: 0.04 }); S.noise(t + 0.3, 0.08, { filter: 'highpass', f0: 3000, gain: 0.08 }); },
  // a breath through a frozen visor: a hollow hiss
  fbBreath(S, t) { S.noise(t, 0.7, { filter: 'bandpass', f0: 380, f1: 260, q: 3, gain: 0.14, attack: 0.25 }); S.tone(t, 0.6, { type: 'sine', f0: 92, f1: 80, gain: 0.05, attack: 0.25 }); },
  // its war cry, hollow inside the helm: a low groan with an iron edge
  fbRoar(S, t) { S.tone(t, 0.5, { type: 'sawtooth', f0: 92, f1: 70, gain: 0.12, attack: 0.06 }); S.tone(t, 0.5, { type: 'square', f0: 138, f1: 104, gain: 0.04, attack: 0.08 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 500, f1: 300, q: 2, gain: 0.12, attack: 0.06 }); },
  fbGrunt(S, t) { S.tone(t, 0.18, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.1 }); S.noise(t, 0.16, { filter: 'bandpass', f0: 420, q: 2, gain: 0.1 }); },
  // the whole weight of it on the ice
  fbSlam(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 90, f1: 24, gain: 0.5 }); S.noise(t, 0.35, { filter: 'lowpass', f0: 800, f1: 90, gain: 0.42 }); S.noise(t + 0.02, 0.12, { filter: 'bandpass', f0: 1800, q: 4, gain: 0.1 }); },
  // ice splitting: a sharp crack and a falling chime
  fbIce(S, t) { S.noise(t, 0.16, { filter: 'highpass', f0: 3000, f1: 1300, gain: 0.22 }); for (let i = 0; i < 3; i++) S.tone(t + 0.02 + i * 0.04, 0.2, { type: 'triangle', f0: 2400 - i * 420, gain: 0.04 }); S.tone(t, 0.14, { f0: 200, f1: 90, gain: 0.14 }); },
  // the cold ember waking in the blade: a thin glassy chord
  fbChime(S, t) { for (const [f, d] of [[1320, 0], [1760, 0.06], [2640, 0.12]]) S.tone(t + d, 0.9, { type: 'sine', f0: f, f1: f * 0.98, gain: 0.04, attack: 0.08 }); },
  // the blade's fire bursting out of the floor
  fbFlare(S, t) { S.noise(t, 0.6, { filter: 'lowpass', f0: 1800, f1: 300, gain: 0.32, attack: 0.02 }); S.tone(t, 0.4, { type: 'sine', f0: 110, f1: 40, gain: 0.3 }); S.noise(t + 0.1, 0.5, { filter: 'bandpass', f0: 700, f1: 1400, q: 0.8, gain: 0.1 }); },
  // (more moves, Frozen Bearer) Ice Slide: armoured feet skidding across the ice, a long grinding hiss that dies away
  fbSkid(S, t) { S.noise(t, 0.55, { filter: 'bandpass', f0: 3200, f1: 1400, q: 2, gain: 0.16, attack: 0.03 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 500, f1: 160, gain: 0.14 }); S.tone(t, 0.3, { type: 'triangle', f0: 1900, f1: 1500, gain: 0.025 }); },
  // the turn: the long blade whirled right round, a rush that rises and falls
  fbSpin(S, t) { S.noise(t, 0.36, { filter: 'bandpass', f0: 300, f1: 900, q: 1.4, gain: 0.18, attack: 0.12 }); S.noise(t + 0.18, 0.22, { filter: 'bandpass', f0: 900, f1: 500, q: 1.4, gain: 0.14 }); },
  // Ice Hurl: the mere's ice groaning as it is levered up, creaks and a slow deep crack
  fbHeave(S, t) { for (let i = 0; i < 4; i++) S.tone(t + i * 0.16, 0.22, { type: 'sawtooth', f0: 70 + 14 * i, f1: 52 + 10 * i, gain: 0.06, attack: 0.04 }); S.noise(t, 0.8, { filter: 'lowpass', f0: 420, f1: 120, gain: 0.16, attack: 0.2 }); S.noise(t + 0.55, 0.14, { filter: 'highpass', f0: 2600, f1: 1200, gain: 0.12 }); },
  // the slab thrown: a great heavy rush through the air
  fbHurlGo(S, t) { S.noise(t, 0.45, { filter: 'bandpass', f0: 200, f1: 700, q: 1, gain: 0.24, attack: 0.1 }); S.tone(t, 0.3, { type: 'sine', f0: 70, f1: 50, gain: 0.12 }); },
  // the slab breaking on him: a deep thud and a burst of glass
  fbHurl(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 100, f1: 22, gain: 0.55 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1200, f1: 120, gain: 0.4 }); S.noise(t, 0.5, { filter: 'highpass', f0: 4200, f1: 1800, gain: 0.2 }); for (let i = 0; i < 6; i++) S.tone(t + 0.03 + i * 0.05, 0.25, { type: 'triangle', f0: 2800 - i * 300, gain: 0.04 }); },
  // a piece of it landing on him: a hard clink, lower each time (k)
  fbShard(S, t, k = 0) { S.noise(t, 0.08, { filter: 'highpass', f0: 3000, gain: 0.14 }); S.tone(t, 0.18, { type: 'triangle', f0: 2100 - 300 * k, f1: 1800 - 300 * k, gain: 0.05 }); S.tone(t, 0.1, { f0: 220, f1: 110, gain: 0.12 }); },
  // the dark blade catching the hero's fire
  fbLit(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 600, f1: 2400, q: 0.7, gain: 0.26, attack: 0.02 }); S.tone(t, 0.6, { type: 'sawtooth', f0: 70, f1: 140, gain: 0.08 }); S.noise(t + 0.05, 0.25, { filter: 'highpass', f0: 3500, f1: 1500, gain: 0.12 }); },
});
// from js/foes/beetle.js
Object.assign(SOUNDS_OLD, {
  // a heavy foot
  cbStep(S, t) { S.tone(t, 0.08, { type: 'sine', f0: 90, f1: 55, gain: 0.14 }); S.noise(t, 0.05, { filter: 'lowpass', f0: 600, gain: 0.08 }); },
  // its plates grinding as it braces
  cbGrind(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 300, f1: 520, q: 2.5, gain: 0.16, attack: 0.12 }); S.tone(t, 0.45, { type: 'sawtooth', f0: 70, f1: 95, gain: 0.04, attack: 0.1 }); },
  cbScrape(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 900, f1: 500, q: 2, gain: 0.13 }); },
  // the spray: a pop and a seething hiss
  cbFizz(S, t) { S.noise(t, 0.5, { filter: 'highpass', f0: 1800, f1: 3600, gain: 0.05, attack: 0.3 }); },
  cbPop(S, t) { S.tone(t, 0.06, { type: 'sine', f0: 260, f1: 90, gain: 0.2 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 2200, f1: 900, q: 1, gain: 0.16 }); },
  // fire roaring up
  cbRoar(S, t) { S.noise(t, 0.8, { filter: 'lowpass', f0: 300, f1: 1600, gain: 0.2, attack: 0.15 }); S.noise(t + 0.1, 0.6, { filter: 'bandpass', f0: 600, f1: 300, q: 1, gain: 0.08 }); },
  // the burn back: a sharp whoosh of flame
  cbFlare(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 700, f1: 2000, q: 1.2, gain: 0.14, attack: 0.02 }); },
  // (more moves, Cinder Beetle) Cinder Flick: the horn digging into grit with a crackle of embers; the clod's
  // burning whoosh; the clod bursting on him
  cbScoop(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 700, f1: 1300, q: 1.6, gain: 0.14 }); for (let i = 0; i < 4; i++) S.noise(t + 0.05 + i * 0.035, 0.02, { filter: 'highpass', f0: 3000 + i * 300, gain: 0.06 }); },
  cbWhoosh(S, t) { S.noise(t, 0.32, { filter: 'bandpass', f0: 400, f1: 1500, q: 1.4, gain: 0.12, attack: 0.04 }); },
  cbBurstHit(S, t) { S.tone(t, 0.1, { type: 'sine', f0: 160, f1: 60, gain: 0.18 }); S.noise(t, 0.34, { filter: 'lowpass', f0: 2200, f1: 500, gain: 0.16 }); },
  // steam off a cooling shell
  cbHiss(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 4000, f1: 2400, gain: 0.07, attack: 0.05 }); },
});
// from js/foes/crawler.js
Object.assign(SOUNDS_OLD, {
  // a dry hiss through the fangs
  mcHiss(S, t) { S.noise(t, 0.34, { filter: 'highpass', f0: 3200, f1: 1800, gain: 0.12, attack: 0.04 }); S.noise(t + 0.05, 0.25, { filter: 'bandpass', f0: 5200, f1: 3800, q: 2, gain: 0.05 }); },
  // its plates rattling as it winds up
  mcRattle(S, t) { for (let i = 0; i < 7; i++) S.noise(t + i * 0.045 + (i % 2) * 0.01, 0.025, { filter: 'bandpass', f0: 2400 - i * 120, q: 4, gain: 0.1 }); },
  // the fangs clicking shut
  mcClick(S, t) { S.noise(t, 0.03, { filter: 'highpass', f0: 3000, gain: 0.2 }); S.tone(t, 0.04, { type: 'square', f0: 1300, f1: 500, gain: 0.04 }); },
  // venom gathering in its throat
  mcGurgle(S, t) { for (let i = 0; i < 4; i++) S.tone(t + i * 0.09, 0.07, { type: 'sine', f0: 180 + i * 40, f1: 320 + i * 60, gain: 0.07 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 700, f1: 400, gain: 0.05, attack: 0.1 }); },
  // a wet slap
  mcSplat(S, t) { S.noise(t, 0.16, { filter: 'lowpass', f0: 1800, f1: 300, gain: 0.2 }); S.tone(t, 0.1, { type: 'sine', f0: 240, f1: 90, gain: 0.1 }); },
  // (more moves, Mine Crawler) Rush Bite: a fast rising rattle of feet as it pours in; the fangs crunching home;
  // the wrench, a twisting grind of plates and a thump
  mcRush(S, t) { for (let i = 0; i < 12; i++) S.noise(t + i * 0.022, 0.014, { filter: 'highpass', f0: 2200 + i * 160, gain: 0.05 + i * 0.004 }); },
  mcCrunch(S, t) { S.noise(t, 0.08, { filter: 'bandpass', f0: 1800, f1: 900, q: 2, gain: 0.18 }); S.noise(t + 0.04, 0.12, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.12 }); },
  mcWrench(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 500, f1: 1200, q: 3, gain: 0.12 }); S.tone(t, 0.12, { type: 'sine', f0: 120, f1: 55, gain: 0.16 }); },
  // many feet on stone
  mcSkitter(S, t) { for (let i = 0; i < 10; i++) S.noise(t + i * 0.028 + (i * 7 % 3) * 0.006, 0.014, { filter: 'highpass', f0: 2600 + (i % 3) * 500, gain: 0.07 }); },
});
// from js/foes/fogfang.js
Object.assign(SOUNDS_OLD, {
  // a paw on the floor: soft, with a scuff of claws
  ffPad(S, t) { S.noise(t, 0.05, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.14 }); S.noise(t, 0.02, { filter: 'highpass', f0: 4200, gain: 0.04 }); },
  // a low growl, rattling
  ffGrowl(S, t) { S.tone(t, 0.55, { type: 'sawtooth', f0: 92, f1: 78, gain: 0.08, attack: 0.08 }); S.noise(t, 0.55, { filter: 'bandpass', f0: 320, f1: 260, q: 3, gain: 0.14, attack: 0.08 }); },
  // jaws shutting: a hard clack, deeper for a big bite (k 3)
  ffSnap(S, t, k = 0) { const f = k >= 3 ? 900 : 1500 + 120 * (k % 3); S.noise(t, 0.04, { filter: 'bandpass', f0: f, q: 4, gain: 0.26 }); S.tone(t, 0.06, { type: 'square', f0: f * 0.2, f1: f * 0.12, gain: 0.07 }); if (k >= 3) S.tone(t, 0.14, { f0: 150, f1: 60, gain: 0.2 }); },
  // pushing off: a scrabble and a rush of air
  ffLeap(S, t) { S.noise(t, 0.12, { filter: 'bandpass', f0: 1800, f1: 800, q: 1.2, gain: 0.12 }); S.noise(t + 0.05, 0.3, { filter: 'bandpass', f0: 500, f1: 1400, q: 0.8, gain: 0.08, attack: 0.1 }); },
  // a body knocked down
  ffThud(S, t) { S.tone(t, 0.22, { type: 'sine', f0: 110, f1: 45, gain: 0.3 }); S.noise(t, 0.12, { filter: 'lowpass', f0: 600, f1: 120, gain: 0.22 }); },
  // the howl: rising from a low note to a long high one, wavering, and falling away at the end
  ffHowl(S, t) {
    S.tone(t, 0.35, { type: 'triangle', f0: 330, f1: 620, gain: 0.08, attack: 0.1 });
    S.tone(t + 0.3, 0.8, { type: 'triangle', f0: 620, f1: 560, gain: 0.09, attack: 0.05 });
    S.tone(t + 0.3, 0.8, { type: 'sine', f0: 1240, f1: 1120, gain: 0.025, attack: 0.1 });
    S.tone(t + 1.05, 0.35, { type: 'triangle', f0: 560, f1: 380, gain: 0.07 });
    S.noise(t, 1.4, { filter: 'bandpass', f0: 700, f1: 900, q: 6, gain: 0.04, attack: 0.2 });
  },
});
// from js/foes/jackal.js
Object.assign(SOUNDS_OLD, {
  // a low snarl through the teeth before it goes
  ajSnarl(S, t) { S.noise(t, 0.24, { filter: 'bandpass', f0: 520, f1: 260, q: 3.5, gain: 0.14, attack: 0.03 }); S.tone(t, 0.22, { type: 'sawtooth', f0: 150, f1: 120, gain: 0.035, attack: 0.03 }); },
  // the jaws clapping shut
  ajSnap(S, t) { S.noise(t, 0.04, { filter: 'highpass', f0: 2600, gain: 0.26 }); S.tone(t, 0.05, { type: 'square', f0: 820, f1: 260, gain: 0.05 }); S.tone(t + 0.005, 0.08, { f0: 160, f1: 70, gain: 0.18 }); },
  ajYip(S, t) { S.tone(t, 0.05, { type: 'triangle', f0: 880, f1: 1560, gain: 0.12 }); S.tone(t + 0.05, 0.08, { type: 'triangle', f0: 1560, f1: 760, gain: 0.1 }); },
  // the cackle: a run of yips falling away
  ajCackle(S, t) { for (let i = 0; i < 5; i++) { const f = 1500 - i * 140; S.tone(t + i * 0.065, 0.05, { type: 'triangle', f0: f * 0.7, f1: f, gain: 0.1 - i * 0.012 }); } },
  // ash kicked up in a whirl, swelling
  ajWhirl(S, t) { S.noise(t, 0.6, { filter: 'lowpass', f0: 260, f1: 1400, gain: 0.16, attack: 0.2 }); S.noise(t + 0.1, 0.4, { filter: 'bandpass', f0: 900, f1: 500, q: 1.2, gain: 0.05, attack: 0.1 }); },
  // (more moves, Ash Jackal) Sky Pounce: a quick rush of air as it springs; a sharp high yelp as it dives; its weight
  // landing on him with a snap of jaws
  ajLeapUp(S, t) { S.noise(t, 0.12, { filter: 'lowpass', f0: 600, f1: 200, gain: 0.08 }); S.noise(t + 0.08, 0.3, { filter: 'bandpass', f0: 600, f1: 1800, q: 1.2, gain: 0.07, attack: 0.08 }); },
  ajDiveYelp(S, t) { S.tone(t, 0.12, { type: 'triangle', f0: 1200, f1: 1900, gain: 0.11 }); S.tone(t + 0.1, 0.06, { type: 'triangle', f0: 1900, f1: 900, gain: 0.08 }); },
  ajSlam(S, t) { S.tone(t, 0.16, { f0: 110, f1: 50, gain: 0.22 }); S.noise(t, 0.16, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.14 }); S.noise(t + 0.02, 0.04, { filter: 'highpass', f0: 2600, gain: 0.18 }); },
  ajPuff(S, t) { S.noise(t, 0.3, { filter: 'lowpass', f0: 1200, f1: 240, gain: 0.14 }); },
  ajHaste(S, t) { S.tone(t, 0.32, { type: 'sine', f0: 420, f1: 1700, gain: 0.06, attack: 0.05 }); S.noise(t, 0.3, { filter: 'highpass', f0: 1800, f1: 6000, gain: 0.05, attack: 0.08 }); },
});
// from js/foes/kite.js
Object.assign(SOUNDS_OLD, {
  // a slow beat of the fins: a soft deep push of air
  ktFlap(S, t) { S.noise(t, 0.22, { filter: 'lowpass', f0: 700, f1: 220, gain: 0.12, attack: 0.05 }); },
  // the glide: air tearing past, rising then falling
  ktWhoosh(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 420, f1: 2600, q: 1.2, gain: 0.16, attack: 0.12 }); S.noise(t + 0.22, 0.26, { filter: 'bandpass', f0: 2400, f1: 500, q: 1, gain: 0.12 }); },
  // the tail drawn back: a thin whistle through the air
  ktSnap(S, t) { S.noise(t, 0.13, { filter: 'bandpass', f0: 1800, f1: 4400, q: 3, gain: 0.1, attack: 0.03 }); },
  // the tail coiled high while static climbs it: ticks and a hum rising
  ktCoil(S, t) { S.tone(t, 0.5, { type: 'sawtooth', f0: 70, f1: 140, gain: 0.04, attack: 0.15 }); for (let i = 0; i < 6; i++) S.noise(t + 0.06 + i * 0.07, 0.02, { filter: 'highpass', f0: 5200, gain: 0.08 }); S.noise(t + 0.45, 0.12, { filter: 'bandpass', f0: 1800, f1: 4400, q: 3, gain: 0.1 }); },
  // the whip's crack, with a spark in it
  ktCrack(S, t) { S.noise(t, 0.05, { filter: 'highpass', f0: 2600, gain: 0.3 }); S.tone(t, 0.04, { type: 'square', f0: 1400, f1: 500, gain: 0.05 }); S.noise(t + 0.03, 0.03, { filter: 'highpass', f0: 6000, gain: 0.1 }); },
  // the charge building along its fins: a hum climbing under crackles that come faster and faster
  ktCharge(S, t) { S.tone(t, 1.25, { type: 'sawtooth', f0: 55, f1: 190, gain: 0.05, attack: 0.5 }); S.tone(t, 1.25, { type: 'sine', f0: 110, f1: 380, gain: 0.05, attack: 0.6 }); for (let i = 0; i < 14; i++) S.noise(t + 1.2 * (1 - Math.pow(1 - i / 14, 1.6)), 0.025, { filter: 'highpass', f0: 4200, gain: 0.05 + i * 0.006 }); },
  ktCharge2(S, t) { S.tone(t, 0.3, { type: 'sawtooth', f0: 120, f1: 260, gain: 0.04, attack: 0.1 }); for (let i = 0; i < 4; i++) S.noise(t + i * 0.06, 0.02, { filter: 'highpass', f0: 4600, gain: 0.07 }); },
  // the strike: a crack splitting into a rolling boom
  ktThunder(S, t) { S.noise(t, 0.06, { filter: 'highpass', f0: 3000, gain: 0.4 }); S.noise(t + 0.02, 1.1, { filter: 'lowpass', f0: 2600, f1: 160, gain: 0.5, attack: 0.02 }); S.tone(t + 0.03, 0.9, { type: 'sine', f0: 80, f1: 28, gain: 0.45 }); for (let i = 0; i < 5; i++) S.noise(t + 0.12 + i * 0.13, 0.08, { filter: 'lowpass', f0: 600, gain: 0.18 }); },
  ktThunder2(S, t) { S.noise(t, 0.05, { filter: 'highpass', f0: 3000, gain: 0.3 }); S.noise(t + 0.02, 0.6, { filter: 'lowpass', f0: 2000, f1: 200, gain: 0.32 }); S.tone(t + 0.02, 0.5, { type: 'sine', f0: 90, f1: 36, gain: 0.3 }); },
  // rearing to beat: a deep draw of air
  ktRear(S, t) { S.noise(t, 0.55, { filter: 'bandpass', f0: 260, f1: 900, q: 1, gain: 0.14, attack: 0.3 }); },
  // the gust itself: a whump, and the rush of it going
  ktGust(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 120, f1: 48, gain: 0.3 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 900, f1: 260, q: 0.8, gain: 0.22, attack: 0.02 }); },
  // its voice: a thin keening through its spiracles
  ktKeen(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 1500, f1: 2300, gain: 0.04, attack: 0.15 }); S.tone(t + 0.05, 0.45, { type: 'sine', f0: 2250, f1: 1900, gain: 0.03, attack: 0.1 }); },
});
// from js/foes/learn.js
Object.assign(SOUNDS_OLD, {
  // a heavy hoof on the floor, deeper for the last of a string (k 3)
  lnStomp(S, t, k = 0) { S.tone(t, 0.14, { f0: k >= 3 ? 110 : 150, f1: 48, gain: 0.26 }); S.noise(t, 0.09, { filter: 'lowpass', f0: 1100, f1: 220, gain: 0.24 }); },
  // a body of air rushing past: wings, or a ball falling
  lnWhoosh(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 380, f1: 1300, q: 0.9, gain: 0.12, attack: 0.14 }); },
  // a shell ball landing: a hollow stone knock, heavier with k
  lnBonk(S, t, k = 0) { S.tone(t, 0.12 + k * 0.06, { type: 'triangle', f0: 260 - k * 50, f1: 90, gain: 0.2 + k * 0.05 }); S.noise(t, 0.05, { filter: 'bandpass', f0: 1500 - k * 300, q: 3, gain: 0.16 }); },
  // the Sleep Howl: low and soft, wavering down, a lullaby more than a call
  llCroon(S, t) {
    S.tone(t, 0.7, { type: 'sine', f0: 300, f1: 250, gain: 0.07, attack: 0.18 });
    S.tone(t, 0.7, { type: 'triangle', f0: 450, f1: 380, gain: 0.025, attack: 0.2 });
    S.noise(t, 0.7, { filter: 'bandpass', f0: 520, f1: 420, q: 6, gain: 0.03, attack: 0.2 });
  },
  llHowl(S, t) {
    S.tone(t, 0.5, { type: 'sine', f0: 280, f1: 380, gain: 0.07, attack: 0.15 });
    S.tone(t + 0.45, 0.9, { type: 'sine', f0: 380, f1: 240, gain: 0.08, attack: 0.06 });
    S.tone(t + 0.45, 0.9, { type: 'triangle', f0: 570, f1: 360, gain: 0.025, attack: 0.1 });
    S.noise(t, 1.3, { filter: 'bandpass', f0: 480, f1: 380, q: 6, gain: 0.03, attack: 0.25 });
  },
});
// from js/foes/more.js
Object.assign(SOUNDS_OLD, {
  // Tusk Rip: a short angry squeal as it springs, and a swish and click of tusk on the slash back
  tkSqueal(S, t) { S.tone(t, 0.2, { type: 'sawtooth', f0: 700, f1: 1100, gain: 0.05, attack: 0.03 }); S.noise(t, 0.18, { filter: 'bandpass', f0: 1400, f1: 900, q: 3, gain: 0.14 }); },
  tkSlash(S, t) { S.noise(t, 0.12, { filter: 'bandpass', f0: 900, f1: 2400, q: 1.2, gain: 0.16, attack: 0.04 }); S.tone(t + 0.1, 0.04, { type: 'triangle', f0: 1800, gain: 0.06 }); },
  // Uproot: a straining grunt on each heave (lower as it goes on), and the floor tearing: a crackle and a low groan
  tkHeave(S, t, k = 0) { S.noise(t, 0.26, { filter: 'bandpass', f0: 360 - k * 40, f1: 200, q: 4, gain: 0.3, attack: 0.05 }); S.tone(t, 0.24, { type: 'sawtooth', f0: 110 - k * 10, f1: 80, gain: 0.05 }); },
  tkTear(S, t, k = 0) { S.noise(t, 0.3 + k * 0.2, { filter: 'lowpass', f0: 1600, f1: 160, gain: 0.32 + k * 0.1 }); S.tone(t, 0.3 + k * 0.2, { f0: 70, f1: 34, gain: 0.3 }); },
  // Snap: the jaws shutting hard; Gale: a gust of wind, a great one for k 1
  dwSnapS(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 2200, f1: 1200, q: 3, gain: 0.1, attack: 0.08 }); S.noise(t + 0.3, 0.04, { filter: 'highpass', f0: 1800, gain: 0.3 }); S.tone(t + 0.3, 0.05, { f0: 400, f1: 180, gain: 0.18 }); },
  dwGust(S, t, k = 0) { S.noise(t, 0.4 + k * 0.3, { filter: 'bandpass', f0: 300, f1: 1100 - k * 300, q: 0.8, gain: 0.16 + k * 0.08, attack: 0.08 }); if (k) S.noise(t, 0.6, { filter: 'lowpass', f0: 400, f1: 120, gain: 0.2, attack: 0.1 }); },
});
// from js/foes/moth.js
Object.assign(SOUNDS_OLD, {
  // a great soft wing: a dusty whump, no snap in it
  lmFlap(S, t) { S.noise(t, 0.2, { filter: 'lowpass', f0: 520, f1: 120, gain: 0.18, attack: 0.04 }); S.noise(t + 0.02, 0.16, { filter: 'bandpass', f0: 1400, f1: 700, q: 0.8, gain: 0.03, attack: 0.05 }); },
  // the lantern swelling: a low hum rising, a fizz over it
  lmHum(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 110, f1: 165, gain: 0.12, attack: 0.2 }); S.tone(t, 0.6, { type: 'triangle', f0: 220, f1: 330, gain: 0.03, attack: 0.25 }); S.noise(t + 0.2, 0.4, { filter: 'highpass', f0: 3000, f1: 5000, gain: 0.03, attack: 0.15 }); },
  // dust poured off the wings: a soft hiss with glints in it
  lmDust(S, t) { S.noise(t, 0.6, { filter: 'highpass', f0: 2200, f1: 4200, gain: 0.06, attack: 0.15 }); for (let i = 0; i < 4; i++) S.tone(t + 0.08 + i * 0.09, 0.2, { type: 'sine', f0: 2093 + i * 260, gain: 0.025 }); },
  // (more moves, Lantern Moth) the dart: a fast papery whirr that rises as it comes
  lmDart(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 700, f1: 2600, q: 1.2, gain: 0.12, attack: 0.18 }); for (let i = 0; i < 5; i++) S.noise(t + i * 0.045, 0.03, { filter: 'lowpass', f0: 900, f1: 400, gain: 0.05 }); },
  // (more moves, Lantern Moth) the backhand beat landing: a dry papery slap
  lmClip(S, t) { S.noise(t, 0.09, { filter: 'bandpass', f0: 1300, f1: 600, q: 1.5, gain: 0.16 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 500, f1: 140, gain: 0.12 }); },
  // folding and falling: the air tearing past it
  lmFall(S, t) { S.noise(t, 0.36, { filter: 'bandpass', f0: 500, f1: 2400, q: 0.9, gain: 0.16, attack: 0.25 }); },
  // the lantern smashing down: a deep thud and the whoomp of fire
  lmDrop(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 120, f1: 40, gain: 0.34 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1600, f1: 200, gain: 0.28 }); S.noise(t + 0.03, 0.4, { filter: 'bandpass', f0: 700, f1: 300, q: 0.7, gain: 0.12, attack: 0.05 }); },
});
// from js/foes/ram.js
Object.assign(SOUNDS_OLD, {
  // a hard snort through the nose
  trSnort(S, t) { S.noise(t, 0.18, { filter: 'bandpass', f0: 900, f1: 380, q: 2, gain: 0.18, attack: 0.01 }); S.tone(t, 0.12, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.04 }); },
  trGrunt(S, t) { S.tone(t, 0.14, { type: 'sawtooth', f0: 120, f1: 90, gain: 0.07, attack: 0.02 }); S.noise(t, 0.1, { filter: 'lowpass', f0: 600, f1: 300, gain: 0.08 }); },
  // a deep bleat that breaks into a roar
  trBellow(S, t) { S.tone(t, 0.55, { type: 'sawtooth', f0: 150, f1: 95, gain: 0.08, attack: 0.05 }); S.tone(t + 0.02, 0.5, { type: 'square', f0: 76, f1: 60, gain: 0.04, attack: 0.05 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 700, f1: 300, q: 1.5, gain: 0.08, attack: 0.08 }); },
  // the horns filling: a rising electric buzz
  trHum(S, t) { S.tone(t, 0.7, { type: 'sawtooth', f0: 70, f1: 150, gain: 0.04, attack: 0.3 }); S.noise(t, 0.7, { filter: 'highpass', f0: 2400, f1: 5200, gain: 0.03, attack: 0.4 }); },
  // a short snap of static
  trZap(S, t) { S.noise(t, 0.07, { filter: 'highpass', f0: 3200, gain: 0.2 }); S.tone(t, 0.06, { type: 'square', f0: 1800, f1: 400, gain: 0.04 }); },
  // the thunder crack: a sharp tear, then the rumble under it
  trCrack(S, t) { S.noise(t, 0.09, { filter: 'highpass', f0: 2000, gain: 0.32 }); S.noise(t + 0.03, 0.7, { filter: 'lowpass', f0: 500, f1: 90, gain: 0.26, attack: 0.02 }); S.tone(t, 0.3, { f0: 70, f1: 40, gain: 0.16 }); },
  // its weight landing
  trThud(S, t) { S.tone(t, 0.18, { f0: 90, f1: 45, gain: 0.26 }); S.noise(t, 0.14, { filter: 'lowpass', f0: 500, f1: 120, gain: 0.16 }); },
  trScrape(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 1400, f1: 700, q: 1.2, gain: 0.09, attack: 0.02 }); },
});
// from js/foes/rockjaw.js
Object.assign(SOUNDS_OLD, {
  // its feet: a soft scuff with a claw click
  rjStep(S, t) { S.tone(t, 0.05, { f0: 140, f1: 70, gain: 0.1 }); S.noise(t, 0.025, { filter: 'bandpass', f0: 2600, q: 5, gain: 0.05 }); },
  // a low throaty growl
  rjGrowl(S, t) { S.tone(t, 0.34, { type: 'sawtooth', f0: 70, f1: 58, gain: 0.07, attack: 0.05 }); S.noise(t, 0.34, { filter: 'bandpass', f0: 500, f1: 380, q: 2, gain: 0.06, attack: 0.05 }); },
  // a snort through the nose as it braces to throw
  rjHuff(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 1400, f1: 900, q: 1.4, gain: 0.08, attack: 0.02 }); },
  // the stone head against him: a hard knock
  rjKnock(S, t) { S.tone(t, 0.1, { f0: 220, f1: 90, gain: 0.2 }); S.noise(t, 0.05, { filter: 'bandpass', f0: 1700, q: 3, gain: 0.16 }); },
  // the heavy butt, or the jaws: a crunch of stone and teeth
  rjCrunch(S, t) { S.tone(t, 0.16, { f0: 160, f1: 50, gain: 0.26 }); S.noise(t, 0.1, { filter: 'lowpass', f0: 1800, f1: 400, gain: 0.22 }); S.noise(t + 0.01, 0.04, { filter: 'highpass', f0: 3200, gain: 0.12 }); },
  // its plate rattling when it shakes
  rjClack(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.05, 0.03, { filter: 'bandpass', f0: 1300 + i * 200, q: 5, gain: 0.08 }); },
  // a spade hand ripping through the floor
  rjScoop(S, t) { S.noise(t, 0.09, { filter: 'bandpass', f0: 900, f1: 2400, q: 1.6, gain: 0.12 }); },
  // grit pattering on him
  rjPelt(S, t) { for (let i = 0; i < 4; i++) S.noise(t + i * 0.018, 0.015, { filter: 'highpass', f0: 3000 + i * 300, gain: 0.07 }); },
  // digging: a crunching scrape of earth
  rjDig(S, t) { S.noise(t, 0.12, { filter: 'bandpass', f0: 700, f1: 400, q: 1.4, gain: 0.13 }); S.noise(t + 0.03, 0.05, { filter: 'highpass', f0: 2400, gain: 0.05 }); },
  // under the floor: a deep rumble
  rjRumble(S, t) { S.noise(t, 0.7, { filter: 'lowpass', f0: 160, f1: 260, gain: 0.2, attack: 0.2 }); S.tone(t, 0.7, { type: 'sawtooth', f0: 38, f1: 46, gain: 0.05, attack: 0.25 }); },
  // the floor cracking: dry snaps, faster and faster
  rjCrackle(S, t) { for (let i = 0; i < 6; i++) { const k = 1 - Math.pow(1 - i / 6, 1.6); S.noise(t + k * 0.6, 0.02, { filter: 'highpass', f0: 2200 + i * 200, gain: 0.08 + i * 0.012 }); } },
  // bursting up through it: a crash of stone
  rjBurst(S, t) { S.tone(t, 0.3, { f0: 110, f1: 36, gain: 0.32 }); S.noise(t, 0.32, { filter: 'lowpass', f0: 2400, f1: 300, gain: 0.3 }); for (let i = 0; i < 4; i++) S.noise(t + 0.05 + i * 0.05, 0.03, { filter: 'bandpass', f0: 1200 + i * 300, q: 4, gain: 0.08 }); },
  // (more moves, Rockjaw) its claws scrabbling on stone as it darts: a fast patter
  rjScrabble(S, t) { for (let i = 0; i < 7; i++) S.noise(t + i * 0.04, 0.02, { filter: 'bandpass', f0: 2200 + (i % 3) * 400, q: 4, gain: 0.07 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 500, gain: 0.05, attack: 0.05 }); },
  // (more moves, Rockjaw) a dry hiss through the jaws as it comes
  rjHiss(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 2600, f1: 3400, q: 1.8, gain: 0.08, attack: 0.03 }); S.tone(t, 0.2, { type: 'sawtooth', f0: 90, f1: 120, gain: 0.03 }); },
  // (more moves, Rockjaw) the jaws slamming shut: a sharp stone clack with a wet thud
  rjSnap(S, t) { S.noise(t, 0.03, { filter: 'highpass', f0: 2800, gain: 0.26 }); S.tone(t, 0.05, { type: 'square', f0: 520, f1: 240, gain: 0.06 }); S.tone(t + 0.004, 0.1, { f0: 170, f1: 70, gain: 0.2 }); },
  // flopping onto its belly
  rjThud(S, t) { S.tone(t, 0.16, { f0: 120, f1: 45, gain: 0.24 }); S.noise(t, 0.1, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.16 }); },
});
// from js/foes/roof.js
Object.assign(SOUNDS_OLD, {
  // its claws ticking on rock as it creeps
  rfTick(S, t) { for (let i = 0; i < 3; i++) S.noise(t + i * 0.05, 0.03, { filter: 'bandpass', f0: 2600 - i * 300, f1: 1800, q: 4, gain: 0.05 }); },
  // a quick scuttle along the roof: a run of ticks
  rfScuttle(S, t) { for (let i = 0; i < 9; i++) S.noise(t + i * 0.045 + (i % 2) * 0.012, 0.025, { filter: 'bandpass', f0: 2800 - (i % 3) * 400, f1: 1900, q: 4, gain: 0.045 }); },
  // a long arm swung through the air
  rfSwish(S, t) { S.noise(t, 0.24, { filter: 'bandpass', f0: 600, f1: 1800, q: 1.2, gain: 0.12, attack: 0.16 }); },
  // a deep groan out of the dark, wet at the end
  rfGroan(S, t) { S.tone(t, 0.7, { type: 'sawtooth', f0: 70, f1: 52, gain: 0.07, attack: 0.25 }); S.tone(t + 0.05, 0.6, { type: 'sine', f0: 140, f1: 96, gain: 0.08, attack: 0.2 }); S.noise(t + 0.3, 0.3, { filter: 'lowpass', f0: 600, f1: 200, gain: 0.06, attack: 0.1 }); },
  // (more moves, Thing on the Roof) Spit: a throaty hack, the venom brought up fast
  rfHack(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 500, f1: 1100, q: 1.6, gain: 0.12, attack: 0.03 }); S.tone(t, 0.14, { type: 'sawtooth', f0: 120, f1: 170, gain: 0.05 }); S.noise(t + 0.14, 0.08, { filter: 'lowpass', f0: 900, f1: 400, gain: 0.08 }); },
  // a wet spit
  rfSpit(S, t) { S.noise(t, 0.12, { filter: 'bandpass', f0: 1400, f1: 500, q: 1.5, gain: 0.14, attack: 0.02 }); S.tone(t, 0.08, { type: 'sine', f0: 380, f1: 180, gain: 0.06 }); },
  // the venom welling: a gurgle in the throat
  rfGurgle(S, t) { for (let i = 0; i < 5; i++) S.tone(t + i * 0.1, 0.08, { type: 'sine', f0: 160 + (i % 2) * 70, f1: 110, gain: 0.06 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 500, f1: 300, gain: 0.05, attack: 0.2 }); },
  // a splash of venom landing
  rfSplat(S, t) { S.noise(t, 0.18, { filter: 'lowpass', f0: 1800, f1: 300, gain: 0.16 }); },
  // a hiss
  rfHiss(S, t) { S.noise(t, 0.4, { filter: 'highpass', f0: 2400, f1: 3800, gain: 0.07, attack: 0.08 }); },
  // its jaws snapping shut
  rfSnapJaw(S, t) { S.noise(t, 0.05, { filter: 'bandpass', f0: 2000, f1: 1200, q: 3, gain: 0.2 }); S.tone(t, 0.06, { f0: 220, f1: 120, gain: 0.1 }); },
  // both hands closing on someone: a grab and a grunt
  rfGrab(S, t) { S.noise(t, 0.07, { filter: 'bandpass', f0: 1500, f1: 700, q: 2, gain: 0.18 }); S.tone(t + 0.02, 0.16, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.06 }); },
  // (more moves, Thing on the Roof) its claws knocked aside: a hard bony clack
  rfClack(S, t) { S.noise(t, 0.05, { filter: 'bandpass', f0: 2600, f1: 1500, q: 4, gain: 0.22 }); S.tone(t, 0.07, { type: 'triangle', f0: 520, f1: 260, gain: 0.1 }); S.noise(t + 0.04, 0.04, { filter: 'bandpass', f0: 1900, f1: 1200, q: 4, gain: 0.1 }); },
  // (more moves, Thing on the Roof) the angry return: a rasping snarl that rises into a hiss
  rfSnarl(S, t) { S.tone(t, 0.36, { type: 'sawtooth', f0: 95, f1: 140, gain: 0.07, attack: 0.04 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 900, f1: 3200, q: 1.4, gain: 0.08, attack: 0.06 }); },
  // flung: the air past them
  rfThrow(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 500, f1: 1600, q: 1, gain: 0.12, attack: 0.18 }); },
  // a front leg stabbing down: a short hard tock
  rfStab(S, t) { S.noise(t, 0.04, { filter: 'bandpass', f0: 1800, f1: 900, q: 3, gain: 0.16 }); S.tone(t, 0.05, { type: 'triangle', f0: 300, f1: 160, gain: 0.08 }); },
  // its shriek: a thin scream that rises and rings, with a rasp under it, ringing back off the tunnel
  rfShriek(S, t) {
    S.tone(t, 0.9, { type: 'sawtooth', f0: 900, f1: 1700, gain: 0.05, attack: 0.08 }); S.tone(t, 0.9, { type: 'square', f0: 1340, f1: 2300, gain: 0.025, attack: 0.1 });
    S.noise(t, 0.8, { filter: 'bandpass', f0: 2600, f1: 3600, q: 2, gain: 0.06, attack: 0.1 });
    S.tone(t + 0.25, 0.7, { type: 'sine', f0: 1700, f1: 1500, gain: 0.025, attack: 0.05 }); S.tone(t + 0.5, 0.6, { type: 'sine', f0: 1600, f1: 1450, gain: 0.015, attack: 0.05 });
  },
  // one eye lighting: a small cold chime
  rfEye(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 1320, f1: 1290, gain: 0.03, attack: 0.02 }); },
  // letting go and falling: the air tearing past it
  rfFallS(S, t) { S.noise(t, 0.45, { filter: 'bandpass', f0: 400, f1: 2200, q: 0.9, gain: 0.16, attack: 0.35 }); },
  // the crash: a deep thud and the rock cracking
  rfCrash(S, t) { S.tone(t, 0.34, { type: 'sine', f0: 110, f1: 34, gain: 0.36 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1400, f1: 160, gain: 0.3 }); S.noise(t + 0.02, 0.2, { filter: 'highpass', f0: 1600, f1: 700, gain: 0.12 }); },
  // the tail snapping taut
  rfSnap(S, t) { S.noise(t, 0.08, { filter: 'bandpass', f0: 900, f1: 300, q: 2, gain: 0.18 }); S.tone(t, 0.12, { type: 'triangle', f0: 180, f1: 80, gain: 0.1 }); },
  // a rock coming down
  rfRock(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 300, f1: 1200, q: 0.8, gain: 0.06, attack: 0.3 }); },
});
// from js/foes/shellback.js
Object.assign(SOUNDS_OLD, {
  // its short feet: a soft thud and the shell's knock
  shStep(S, t) { S.tone(t, 0.06, { f0: 120, f1: 60, gain: 0.12 }); S.noise(t, 0.03, { filter: 'bandpass', f0: 1800, q: 4, gain: 0.05 }); },
  // the beak clapping shut: a hard click with a hollow knock under it
  shSnap(S, t) { S.noise(t, 0.03, { filter: 'highpass', f0: 3000, gain: 0.24 }); S.tone(t, 0.06, { type: 'square', f0: 700, f1: 300, gain: 0.05 }); S.tone(t + 0.005, 0.1, { f0: 190, f1: 90, gain: 0.16 }); },
  // a breathy hiss through the beak
  shHiss(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 3200, f1: 2200, q: 1.5, gain: 0.08, attack: 0.05 }); },
  // the plates knocking shut: a run of stone clacks
  shClack(S, t) { for (let i = 0; i < 4; i++) { S.noise(t + i * 0.035, 0.03, { filter: 'bandpass', f0: 1400 + i * 260, q: 5, gain: 0.13 - i * 0.02 }); S.tone(t + i * 0.035, 0.04, { f0: 380 - i * 30, f1: 200, gain: 0.05 }); } },
  // the long rattle down the bands (Shell Up)
  shRattle(S, t) { for (let i = 0; i < 9; i++) { const k = i / 8; S.noise(t + k * 0.6 + (i % 2) * 0.012, 0.03, { filter: 'bandpass', f0: 1100 + 900 * k, q: 6, gain: 0.1 }); } S.noise(t, 0.7, { filter: 'lowpass', f0: 300, f1: 500, gain: 0.04, attack: 0.2 }); },
  // rocked back on the stone floor
  shGrind(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 500, f1: 300, q: 2, gain: 0.08, attack: 0.04 }); },
  // rolling: a rough grinding rumble that rises as it comes
  shRoll(S, t) { S.noise(t, 0.46, { filter: 'bandpass', f0: 240, f1: 620, q: 1.4, gain: 0.18, attack: 0.08 }); S.noise(t, 0.46, { filter: 'highpass', f0: 2600, f1: 4200, gain: 0.04, attack: 0.15 }); S.tone(t, 0.46, { type: 'sawtooth', f0: 50, f1: 75, gain: 0.04, attack: 0.1 }); },
  // the ball striking: a deep stone thump
  shThud(S, t) { S.tone(t, 0.18, { f0: 140, f1: 45, gain: 0.3 }); S.noise(t, 0.12, { filter: 'lowpass', f0: 1200, f1: 200, gain: 0.22 }); },
  // (more moves, Shellback) heaving itself up: a creaking strain of stone that climbs
  shHeave(S, t) { for (let i = 0; i < 5; i++) S.noise(t + i * 0.2, 0.12, { filter: 'bandpass', f0: 380 + i * 90, q: 3, gain: 0.07 + i * 0.01, attack: 0.04 }); S.tone(t, 1.0, { type: 'sawtooth', f0: 48, f1: 70, gain: 0.03, attack: 0.3 }); },
  // (more moves, Shellback) the shelled front dropped on him: a heavy stone boom and a clatter of bands
  shSlam(S, t) { S.tone(t, 0.42, { type: 'sine', f0: 110, f1: 30, gain: 0.45 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1000, f1: 120, gain: 0.35 }); for (let i = 0; i < 4; i++) S.noise(t + 0.04 + i * 0.04, 0.03, { filter: 'bandpass', f0: 1300 + i * 240, q: 5, gain: 0.1 }); },
  // claws dragged through: a short scrape
  shScrape(S, t) { S.noise(t, 0.08, { filter: 'bandpass', f0: 2600, f1: 1200, q: 2.5, gain: 0.12 }); },
});
// from js/foes/stag.js
Object.assign(SOUNDS_OLD, {
  // a hoof on frozen ground: a short knock with a little crunch
  sgHoof(S, t) { S.noise(t, 0.06, { filter: 'lowpass', f0: 1100, f1: 240, gain: 0.22 }); S.tone(t, 0.06, { f0: 180, f1: 90, gain: 0.12 }); S.noise(t, 0.03, { filter: 'highpass', f0: 3800, gain: 0.04 }); },
  // a snort: two puffs through the nose
  sgSnort(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 900, f1: 420, q: 2.5, gain: 0.26, attack: 0.02 }); S.noise(t + 0.17, 0.12, { filter: 'bandpass', f0: 760, f1: 380, q: 2.5, gain: 0.2 }); },
  // a hoof dragged over frozen grit
  sgScrape(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 1600, f1: 700, q: 1.2, gain: 0.16, attack: 0.03 }); S.tone(t + 0.12, 0.06, { f0: 150, f1: 80, gain: 0.1 }); },
  // the bugle: a low groan that climbs into a high whistle and breaks
  sgBellow(S, t) {
    S.tone(t, 0.32, { type: 'sawtooth', f0: 140, f1: 420, gain: 0.12, attack: 0.06 });
    S.tone(t + 0.26, 0.55, { type: 'triangle', f0: 1350, f1: 760, gain: 0.08, attack: 0.04 });
    S.tone(t + 0.28, 0.5, { type: 'sine', f0: 2050, f1: 1300, gain: 0.04, attack: 0.05 });
    S.noise(t, 0.85, { filter: 'bandpass', f0: 900, f1: 1800, q: 3, gain: 0.08, attack: 0.08 });
  },
  // the antlers driven in: a deep thump with a clack of bone
  sgRam(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 120, f1: 40, gain: 0.4 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 700, f1: 120, gain: 0.35 }); S.noise(t, 0.05, { filter: 'bandpass', f0: 1500, q: 4, gain: 0.18 }); },
  // a hook: bone knocking, a little higher on each (k)
  sgClack(S, t, k = 0) { const f = 1100 + 160 * (k % 4); S.noise(t, 0.05, { filter: 'bandpass', f0: f, q: 5, gain: 0.22 }); S.tone(t, 0.07, { type: 'square', f0: f * 0.25, f1: f * 0.16, gain: 0.08 }); S.tone(t, 0.12, { f0: 160, f1: 70, gain: 0.18 }); },
  // (more moves, White Stag) forehooves striking: a hard double crack, the second higher (k)
  sgHoofCrack(S, t, k = 0) { for (let i = 0; i < 2; i++) { S.noise(t + i * 0.025, 0.04, { filter: 'bandpass', f0: 1700 + 300 * k + i * 200, q: 4, gain: 0.2 }); S.tone(t + i * 0.025, 0.08, { f0: 210 + 30 * k, f1: 90, gain: 0.16 }); } S.noise(t, 0.12, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.14 }); },
  // its whole weight on frozen ground, and the ice giving
  sgStamp(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 100, f1: 26, gain: 0.5 }); S.noise(t, 0.35, { filter: 'lowpass', f0: 800, f1: 90, gain: 0.42 }); S.noise(t + 0.03, 0.4, { filter: 'highpass', f0: 3200, f1: 1400, gain: 0.16 }); },
  sgStamp2(S, t) { S.tone(t, 0.22, { type: 'sine', f0: 130, f1: 50, gain: 0.3 }); S.noise(t, 0.12, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.25 }); },
  // ice pushing up through the floor: cracking and chiming
  sgIceUp(S, t) { S.noise(t, 0.14, { filter: 'highpass', f0: 2600, f1: 1200, gain: 0.2 }); for (let i = 0; i < 3; i++) S.tone(t + 0.02 + i * 0.03, 0.16, { type: 'triangle', f0: 2200 + i * 560, gain: 0.04 }); S.tone(t, 0.12, { f0: 220, f1: 110, gain: 0.15 }); },
  // the mist taking it, or giving it back: a long soft breath of air
  sgMist(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 500, f1: 1400, q: 0.7, gain: 0.12, attack: 0.25 }); S.tone(t, 0.6, { type: 'sine', f0: 330, f1: 247, gain: 0.03, attack: 0.3 }); },
});
// from js/foes/stalker.js
Object.assign(SOUNDS_OLD, {
  // a heron's harsh croak, two rough barks
  msCroak(S, t) { for (let i = 0; i < 2; i++) { S.tone(t + i * 0.11, 0.09, { type: 'sawtooth', f0: 260 - i * 40, f1: 170 - i * 30, gain: 0.07 }); S.noise(t + i * 0.11, 0.08, { filter: 'bandpass', f0: 1100, f1: 700, q: 3, gain: 0.08 }); } },
  // a big wing thrown down: a whump of air
  msFlap(S, t) { S.noise(t, 0.15, { filter: 'lowpass', f0: 700, f1: 160, gain: 0.2, attack: 0.02 }); S.tone(t, 0.1, { type: 'sine', f0: 95, f1: 55, gain: 0.12 }); },
  // the neck drawn into its coil: a dry rattle of the bill, quickening, under a rising hiss
  msCoil(S, t) { for (let i = 0; i < 7; i++) S.noise(t + 0.7 * (1 - Math.pow(1 - i / 7, 1.6)), 0.025, { filter: 'bandpass', f0: 2200, q: 4, gain: 0.08 + i * 0.01 }); S.noise(t, 0.85, { filter: 'highpass', f0: 2500, f1: 5000, gain: 0.04, attack: 0.6 }); },
  // a foot set down in shallow water
  msStep(S, t) { S.noise(t, 0.12, { filter: 'bandpass', f0: 1600, f1: 600, q: 1.2, gain: 0.08 }); },
  // the beak going in: a crack and the ring of ice
  msStab(S, t) { S.noise(t, 0.05, { filter: 'highpass', f0: 3000, gain: 0.25 }); S.tone(t, 0.06, { type: 'square', f0: 700, f1: 200, gain: 0.06 }); S.tone(t, 0.4, { type: 'sine', f0: 2800, gain: 0.04 }); S.tone(t, 0.15, { f0: 140, f1: 60, gain: 0.2 }); },
  // (more moves, Mire Stalker) both wings beaten down on him: a hard slap of feathers in a gust, the second deeper (k)
  msBuffet(S, t, k = 0) { S.noise(t, 0.1, { filter: 'lowpass', f0: 1100 - 200 * k, f1: 200, gain: 0.24 }); S.noise(t + 0.03, 0.05, { filter: 'bandpass', f0: 2400, q: 2, gain: 0.12 }); S.tone(t, 0.1, { f0: 120 - 20 * k, f1: 55, gain: 0.16 }); },
  // the mist rising round it
  msMist(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 2600, f1: 1400, gain: 0.07, attack: 0.35 }); S.tone(t, 0.8, { type: 'sine', f0: 520, f1: 380, gain: 0.02, attack: 0.3 }); },
});
// from js/foes/warden.js
Object.assign(SOUNDS_OLD, {
  bwStep(S, t) { S.noise(t, 0.08, { filter: 'lowpass', f0: 500, f1: 200, gain: 0.07 }); S.noise(t + 0.02, 0.12, { filter: 'bandpass', f0: 900, f1: 700, q: 1, gain: 0.03 }); },
  // the great bell swung through the air: a long whoosh, the chain clinking
  bwSwish(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 300, f1: 900, q: 1, gain: 0.12, attack: 0.25 }); for (let i = 0; i < 3; i++) S.noise(t + 0.1 + i * 0.07, 0.03, { filter: 'bandpass', f0: 3200, f1: 2800, q: 6, gain: 0.04 }); },
  bwHeave(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 220, f1: 700, q: 0.9, gain: 0.14, attack: 0.35 }); S.tone(t + 0.1, 0.3, { type: 'triangle', f0: 120, f1: 90, gain: 0.05, attack: 0.1 }); },
  // the great bell striking: deep, long
  bwToll(S, t) { bwBellOld(S, t, 196, 2.4, 0.16); S.tone(t, 0.2, { type: 'sine', f0: 90, f1: 50, gain: 0.25 }); },
  bwHumBell(S, t) { bwBellOld(S, t, 147, 2.0, 0.12); },
  bwHum(S, t) { S.tone(t, 0.7, { type: 'sine', f0: 73, f1: 74, gain: 0.1, attack: 0.3 }); },
  bwHumBig(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 73, f1: 74, gain: 0.13, attack: 0.4 }); S.tone(t, 0.9, { type: 'sine', f0: 110, f1: 111, gain: 0.05, attack: 0.5 }); },
  // the hand bells: bright, short
  bwClank(S, t) { bwBellOld(S, t, 880 + 60 * Math.round((t * 7) % 3), 0.5, 0.06); S.noise(t, 0.05, { filter: 'lowpass', f0: 1200, f1: 400, gain: 0.12 }); },
  bwClap(S, t) { bwBellOld(S, t, 784, 0.8, 0.07); bwBellOld(S, t + 0.01, 932, 0.8, 0.06, true); S.noise(t, 0.08, { filter: 'lowpass', f0: 1600, f1: 500, gain: 0.16 }); },
  bwNote1(S, t) { bwBellOld(S, t + 0.35, 659, 1.0, 0.05); },
  bwNote2(S, t) { bwBellOld(S, t + 0.25, 784, 1.0, 0.05); },
  bwNote3(S, t) { bwBellOld(S, t + 0.6, 988, 1.6, 0.07); },
  bwSour(S, t) { bwBellOld(S, t + 0.22, 740, 0.9, 0.06, true); bwBellOld(S, t + 0.24, 784, 0.9, 0.05, true); },
  bwChime(S, t) { bwBellOld(S, t, 523, 1.4, 0.09); bwBellOld(S, t + 0.01, 1047, 1.0, 0.05); },
  bwPeal(S, t) { bwBellOld(S, t, 131, 3.4, 0.2); bwBellOld(S, t + 0.02, 196, 2.6, 0.1); S.tone(t, 0.3, { type: 'sine', f0: 80, f1: 40, gain: 0.3 }); },
  // her song untying a harm: a soft rising pair of notes
  // (more moves, Bell Wardens) Sharp Ring: a hard bright clang, short, with a knock in it
  bwSharp(S, t) { bwBellOld(S, t, 392, 0.9, 0.12); S.noise(t, 0.04, { filter: 'bandpass', f0: 3000, f1: 1800, q: 3, gain: 0.16 }); },
  // (more moves, Bell Wardens) Falling Bells: both hand bells rung rising as she gathers
  bwGather(S, t) { bwBellOld(S, t, 659, 0.8, 0.05); bwBellOld(S, t + 0.16, 880, 0.9, 0.05); },
  // (more moves, Bell Wardens) Falling Bells landing: both bells clashing down, and the floor
  bwCrash(S, t) { bwBellOld(S, t, 523, 1.2, 0.09); bwBellOld(S, t + 0.01, 784, 1.0, 0.07); S.tone(t, 0.25, { type: 'sine', f0: 100, f1: 45, gain: 0.26 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1200, f1: 200, gain: 0.2 }); },
  bwUndo(S, t) { S.tone(t, 0.25, { type: 'sine', f0: 880, f1: 880, gain: 0.04, attack: 0.02 }); S.tone(t + 0.1, 0.35, { type: 'sine', f0: 1175, f1: 1175, gain: 0.04, attack: 0.02 }); },
});
// from js/foes/whelp.js
Object.assign(SOUNDS_OLD, {
  // a young growl: low, with a crackle in it like a fire settling
  ewGrowl(S, t) { S.tone(t, 0.3, { type: 'sawtooth', f0: 110, f1: 85, gain: 0.05, attack: 0.05 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 420, f1: 260, q: 3, gain: 0.12, attack: 0.04 }); for (let i = 0; i < 3; i++) S.noise(t + 0.06 + i * 0.07, 0.02, { filter: 'highpass', f0: 3800, gain: 0.06 }); },
  // the jaws clapping shut
  ewSnap(S, t) { S.noise(t, 0.05, { filter: 'highpass', f0: 2200, gain: 0.24 }); S.tone(t, 0.07, { f0: 180, f1: 70, gain: 0.22 }); },
  // its roar: not yet a dragon's, cracking at the top, with fire behind it
  ewRoar(S, t) { S.tone(t, 0.5, { type: 'sawtooth', f0: 300, f1: 140, gain: 0.07, attack: 0.04 }); S.tone(t + 0.02, 0.45, { type: 'square', f0: 610, f1: 290, gain: 0.025 }); S.noise(t, 0.55, { filter: 'bandpass', f0: 900, f1: 400, q: 1.2, gain: 0.14, attack: 0.05 }); },
  // a heave of its wings
  ewFlap(S, t) { S.noise(t, 0.2, { filter: 'lowpass', f0: 800, f1: 200, gain: 0.18, attack: 0.03 }); },
  // drawing breath: air sucked in, and the fire in its chest rising
  ewInhale(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 300, f1: 1400, q: 1.2, gain: 0.12, attack: 0.35 }); S.tone(t + 0.2, 0.4, { type: 'sine', f0: 60, f1: 110, gain: 0.12, attack: 0.2 }); },
  // the gout of fire: a roaring rush
  ewFire(S, t) { S.noise(t, 0.95, { filter: 'lowpass', f0: 1800, f1: 600, gain: 0.3, attack: 0.04 }); S.noise(t, 0.95, { filter: 'bandpass', f0: 260, f1: 180, q: 0.8, gain: 0.22, attack: 0.04 }); },
  // landing with its whole weight
  ewSlam(S, t) { S.tone(t, 0.4, { type: 'sine', f0: 110, f1: 30, gain: 0.5 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.4 }); },
  // the fire bursting out from under it
  ewBurst(S, t) { S.noise(t, 0.6, { filter: 'lowpass', f0: 2400, f1: 300, gain: 0.36, attack: 0.02 }); S.tone(t, 0.35, { type: 'sine', f0: 90, f1: 40, gain: 0.3 }); },
  // claws scraping
  ewRake(S, t) { S.noise(t, 0.09, { filter: 'bandpass', f0: 2600, f1: 1400, q: 2, gain: 0.16 }); },
  // a heavy foot coming down
  ewStep(S, t) { S.noise(t, 0.1, { filter: 'lowpass', f0: 300, f1: 90, gain: 0.2 }); },
});
// the Bell Wardens' old bell (js/foes/warden.js before v0.56.0)
function bwBellOld(S, t, f, dur, g, sour) {
  const P = sour ? [[0.5, 1, 0.5], [1, 0.8, 1], [1.13, 0.5, 0.7], [1.56, 0.4, 0.5], [2.07, 0.3, 0.35], [2.9, 0.2, 0.2]] : [[0.5, 1, 0.5], [1, 0.8, 1], [1.2, 0.5, 0.7], [1.5, 0.4, 0.5], [2, 0.3, 0.35], [2.74, 0.2, 0.2]];
  for (const [r, l, a] of P) S.tone(t, dur * l, { type: 'sine', f0: f * r, f1: f * r * (sour ? 0.985 : 0.998), gain: g * a, attack: 0.004 });
  S.noise(t, 0.04, { filter: 'bandpass', f0: f * 3, f1: f * 2, q: 3, gain: g * 0.4 });
}
