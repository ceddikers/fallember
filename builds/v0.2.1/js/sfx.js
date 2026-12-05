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
  play(name, delay = 0) {
    if (!this.ac || !Settings.sound || !SOUNDS[name]) return;
    SOUNDS[name](this, this.ac.currentTime + Math.max(0, delay));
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
  whoosh(S, t) { S.noise(t, 0.11, { f0: 700, f1: 2600, q: 1.4, gain: 0.22, attack: 0.02 }); },
  dash(S, t) { S.noise(t, 0.16, { f0: 300, f1: 1100, q: 0.8, gain: 0.12, attack: 0.04 }); },
  // landings, by how the press was timed
  hitClean(S, t) {
    S.noise(t, 0.11, { filter: 'lowpass', f0: 5200, f1: 500, gain: 0.5 });
    S.tone(t, 0.14, { f0: 190, f1: 60, gain: 0.5 });
    S.tone(t, 0.26, { type: 'triangle', f0: 1568, gain: 0.13 });
    S.tone(t + 0.02, 0.3, { type: 'triangle', f0: 2349, gain: 0.09 });
  },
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
  hurt(S, t) {
    S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 150, gain: 0.55 });
    S.tone(t, 0.2, { f0: 95, f1: 40, gain: 0.5 });
  },
  hop(S, t) { S.noise(t, 0.12, { f0: 900, f1: 2200, q: 1.2, gain: 0.12, attack: 0.02 }); },
  counter(S, t) {
    S.noise(t, 0.12, { filter: 'lowpass', f0: 6000, f1: 600, gain: 0.5 });
    S.tone(t, 0.3, { type: 'triangle', f0: 1760, gain: 0.14 });
    S.tone(t + 0.03, 0.34, { type: 'triangle', f0: 2637, gain: 0.1 });
    S.tone(t, 0.16, { f0: 200, f1: 60, gain: 0.5 });
  },
  win(S, t) { [523, 659, 784, 1046].forEach((f, i) => S.tone(t + i * 0.09, 0.4, { type: 'triangle', f0: f, gain: 0.12 })); },
  lose(S, t) { [392, 330, 262].forEach((f, i) => S.tone(t + i * 0.16, 0.5, { type: 'triangle', f0: f, gain: 0.1 })); },
  ui(S, t) { S.tone(t, 0.04, { type: 'square', f0: 880, gain: 0.06 }); },
  uiMove(S, t) { S.tone(t, 0.03, { type: 'square', f0: 660, gain: 0.05 }); },
};
