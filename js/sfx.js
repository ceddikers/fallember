'use strict';
// Sound, synthesised in the browser. Sound carries half the timing, so every sound can be scheduled
// ahead on the audio clock to land on its exact moment, and each wind-up has its own sound.

const Sfx = {
  ac: null, out: null, buf: null,

  // Browsers only allow sound after a key or click, so this is called from the first one.
  start() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ac = new AC();
    const comp = this.ac.createDynamicsCompressor();
    this.out = this.ac.createGain(); this.out.gain.value = 0.55;
    this.out.connect(comp); comp.connect(this.ac.destination);
    // two seconds of noise from a fixed sequence, shared by every noisy sound
    this.buf = this.ac.createBuffer(1, this.ac.sampleRate * 2, this.ac.sampleRate);
    const d = this.buf.getChannelData(0), r = makeRng(1234);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  },

  // Plays a sound `delay` seconds from now.
  play(name, delay = 0, arg) {
    if (!this.ac || !Settings.sound || !SOUNDS[name]) return;
    SOUNDS[name](this, this.ac.currentTime + Math.max(0, delay), arg);
  },

  env(t, dur, gain, attack = 0.004) {
    const g = this.ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(this.out);
    return g;
  },
  // o: type, f0, f1 (pitch at the start and end), gain, attack
  tone(t, dur, o) {
    const s = this.ac.createOscillator();
    s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f0, t);
    if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    s.connect(this.env(t, dur, o.gain || 0.2, o.attack));
    s.start(t); s.stop(t + dur + 0.02);
  },
  // o: filter ('lowpass' | 'bandpass' | 'highpass'), f0, f1, q, gain, attack
  noise(t, dur, o) {
    const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter();
    s.buffer = this.buf; s.loop = true;
    f.type = o.filter || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f0, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    s.connect(f); f.connect(this.env(t, dur, o.gain || 0.2, o.attack));
    s.start(t, (t * 7.31) % 1.5); s.stop(t + dur + 0.02);
  },
};

const SOUNDS = {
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
