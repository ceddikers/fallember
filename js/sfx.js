'use strict';
// Sound, synthesised in the browser. Sound carries half the timing, so every sound can be scheduled
// ahead on the audio clock to land on its exact moment, and each wind-up has its own sound.
//
// (v0.56.0) The sounds were made again with the methods of Gravecaller's newer generator: each sound built from
// shaped parts (an air cut, a body thump, a noise transient, struck metal, a plucked string, one body of fire), every
// part a little different on each play, and a short open-air echo (outdoors, not Gravecaller's stone room). Heard old
// against new in tools/sfx-lab.html. A press's answer always starts on its moment: the parts that answer a press
// start at full level on t; only wind-ups and swells fade in.

const Sfx = {
  ac: null, out: null, buf: null, air: null,

  // Browsers only allow sound after a key or click, so this is called from the first one.
  start() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.attach(new AC());
  },
  // builds the chain on a context (the game's, or an OfflineAudioContext for the level checks)
  attach(ac, dest) {
    this.ac = ac;
    const comp = ac.createDynamicsCompressor();
    this.out = ac.createGain(); this.out.gain.value = 0.55;
    this.out.connect(comp); comp.connect(dest || ac.destination);
    if (typeof AbilityAudio !== 'undefined') AbilityAudio.prepare(ac);
    if (typeof CombatAccents !== 'undefined') CombatAccents.prepare(ac);
    if (typeof EffectAudio !== 'undefined') EffectAudio.prepare(ac);
    // two seconds of noise from a fixed sequence, shared by every noisy sound (each play starts it somewhere new)
    this.buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = this.buf.getChannelData(0), r = makeRng(1234);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    // the open air: a short bright tail, half a second, with no boom in it
    const len = Math.floor(ac.sampleRate * 0.5), ir = ac.createBuffer(2, len, ac.sampleRate), q = makeRng(77);
    for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < len; i++) x[i] = (q() * 2 - 1) * Math.pow(1 - i / len, 4) * (i < 300 ? i / 300 : 1); }
    this.air = ac.createConvolver(); this.air.buffer = ir;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 380;
    const wet = ac.createGain(); wet.gain.value = 0.18;
    this.air.connect(hp); hp.connect(wet); wet.connect(this.out);
  },

  // Add detail only once at the public cue boundary. Some original effects
  // reuse other SOUNDS internally to build several parts of one sound.
  emit(name, t, arg, source = this) {
    SOUNDS[name](source, t, arg);
    if (typeof CombatAccents !== 'undefined') CombatAccents.detail(source, name, t, arg);
  },

  // Plays a sound `delay` seconds from now.
  play(name, delay = 0, arg) {
    if (!this.ac || !Settings.sound || !SOUNDS[name]) return;
    // (v0.56.0) in a fight, a delay is fight time: at a slower battle speed it lasts longer in real time
    if (delay > 0 && typeof App !== 'undefined' && App.screen === 'fight' && typeof fightPace === 'function') delay /= fightPace();
    this.emit(name, this.ac.currentTime + Math.max(0, delay), arg);
  },
  // (v0.56.1) Plays a sound `delay` REAL seconds from now: for times already worked out against the fight clock's rate
  // (a counter's slow motion, View.realAfter, which has the battle speed in it). play() would slow them a second time.
  real(name, delay = 0, arg) {
    if (!this.ac || !Settings.sound || !SOUNDS[name]) return;
    this.emit(name, this.ac.currentTime + Math.max(0, delay), arg);
  },
  // (v0.56.1) A wind-up's sound (a move's blow sfx, played `wind` before its landing). At a slower battle speed the
  // wind-up it goes with is drawn out, so the sound is too: every part of it starts and lasts 1/pace as long (the
  // pitch stays). A swell still peaks on the landing and a snort still starts with its pose, at every speed.
  wind(name, delay = 0, arg) {
    const k = typeof App !== 'undefined' && App.screen === 'fight' && typeof fightPace === 'function' ? 1 / fightPace() : 1;
    if (k < 1.01) return this.play(name, delay, arg);
    if (!this.ac || !Settings.sound || !SOUNDS[name]) return;
    const t0 = this.ac.currentTime + Math.max(0, delay * k);
    this.emit(name, t0, arg, this.stretched(t0, k));
  },
  // (2026-12-16) A sound with a length (a charge that lasts until a spell's release): `dur` is fight time, and at a slower
  // battle speed it lasts longer in real time, as the delay does.
  span(name, delay, dur) {
    const p = typeof App !== 'undefined' && App.screen === 'fight' && typeof fightPace === 'function' ? fightPace() : 1;
    this.play(name, delay, dur / p);
  },
  // the helpers with time drawn out k times from t0 (only the lowest parts: pluck, drop and debris are made of them)
  stretched(t0, k) {
    const S = Object.create(this), at = t => t0 + (t - t0) * k, base = this;
    const sc = (o, key, def) => Object.assign({}, o, { [key]: (o[key] ?? def) * k });
    S.k = k;
    S.tone = (t, dur, o) => base.tone.call(S, at(t), dur * k, o.attack ? sc(o, 'attack') : o);
    S.noise = (t, dur, o) => base.noise.call(S, at(t), dur * k, o.attack ? sc(o, 'attack') : o);
    S.swish = (t, o = {}) => base.swish.call(S, at(t), sc(o, 'dur', 0.2));
    S.ring = (t, o = {}) => base.ring.call(S, at(t), sc(o, 'dur', 0.8));
    S.burst = (t, o = {}) => base.burst.call(S, at(t), sc(o, 'dur', 0.05));
    S.thump = (t, o = {}) => base.thump.call(S, at(t), sc(o, 'dur', 0.16));
    S.scrape = (t, o = {}) => base.scrape.call(S, at(t), sc(o, 'dur', 0.3));
    S.fire = (t, o = {}) => base.fire.call(S, at(t), sc(sc(o, 'dur', 0.6), 'attack', 0.05));
    return S;
  },

  // ---- plumbing
  vary(a = 0.08) { return 1 + (Math.random() * 2 - 1) * a; },
  _noise(t, rate = 1) { const s = this.ac.createBufferSource(); s.buffer = this.buf; s.loop = true; s.playbackRate.value = rate; return s; },
  // a part's way out: panned, into the mix, and some of it into the open air
  _to(node, pan = 0, air = 0) {
    let n = node;
    if (pan && this.ac.createStereoPanner) { const p = this.ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); node.connect(p); n = p; }
    n.connect(this.out);
    if (air && this.air) { const g = this.ac.createGain(); g.gain.value = air; n.connect(g); g.connect(this.air); }
  },

  // (v0.56.0) every part's gain starts shut (value 0): a gain's default is 1, and a source can start a sample before
  // the gain's first event, which let one sample of raw noise through at full level (a random click)
  // ---- the first two parts (every sound before v0.56.0 was made of these alone)
  env(t, dur, gain, attack = 0.004, pan = 0, air = 0) {
    const g = this.ac.createGain(); g.gain.value = 0;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    this._to(g, pan, air);
    return g;
  },
  // o: type, f0, f1 (pitch at the start and end), gain, attack, pan, air
  tone(t, dur, o) {
    const s = this.ac.createOscillator();
    s.type = o.type || 'sine';
    s.frequency.setValueAtTime(o.f0, t);
    if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    if (o.detune) s.detune.value = o.detune;
    s.connect(this.env(t, dur, o.gain || 0.2, o.attack, o.pan, o.air));
    s.start(t); s.stop(t + dur + 0.02);
  },
  // o: filter ('lowpass' | 'bandpass' | 'highpass'), f0, f1, q, gain, attack, pan, air
  noise(t, dur, o) {
    const s = this._noise(t), f = this.ac.createBiquadFilter();
    f.type = o.filter || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f0, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    s.connect(f); f.connect(this.env(t, dur, o.gain || 0.2, o.attack, o.pan, o.air));
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  },

  // ---- the shaped parts (after Gravecaller's generator, js/core/audio.js there). Each varies a little per play.
  // the air cut: noise through a band-pass whose centre rises to a peak and falls (the blade passing), the level shaped
  // the same way, panned across so the cut travels. o: dur, f0, fp, f1, q, gain, pan, peak (where in it the peak is)
  swish(t, o = {}) {
    const ac = this.ac, k = this.vary(o.vary ?? 0.08), d = (o.dur || 0.2) * this.vary(0.1), tp = t + d * (o.peak ?? 0.45);
    const s = this._noise(t, k), hp = ac.createBiquadFilter(), bp = ac.createBiquadFilter(), g = ac.createGain(); g.gain.value = 0;
    hp.type = 'highpass'; hp.frequency.value = 180; bp.type = 'bandpass'; bp.Q.value = o.q || 1.6;
    bp.frequency.setValueAtTime((o.f0 || 700) * k, t); bp.frequency.exponentialRampToValueAtTime((o.fp || 3200) * k, tp); bp.frequency.exponentialRampToValueAtTime((o.f1 || 900) * k, t + d);
    const v = (o.gain ?? 0.3) * 2.2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, tp); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(hp); hp.connect(bp); bp.connect(g);
    const pan = o.pan ?? 0.4;
    if (pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner(), sd = Math.random() < 0.5 ? 1 : -1;
      p.pan.setValueAtTime(-pan * sd, t); p.pan.linearRampToValueAtTime(pan * sd, t + d);
      g.connect(p); this._to(p, 0, o.air ?? 0.5);
    } else this._to(g, 0, o.air ?? 0.5);
    s.start(t, Math.random() * 1.5); s.stop(t + d + 0.05);
  },
  // struck or ringing metal, glass or a bell: partials, each with its own decay. o: f, dur, gain, parts, bend, type
  ring(t, o = {}) {
    const ac = this.ac, k = this.vary(o.vary ?? 0.02), dur = o.dur || 0.8, parts = o.parts || [1, 2.76, 5.4, 8.9], bend = o.bend || 0.997;
    parts.forEach((m, i) => {
      const s = ac.createOscillator(), g = ac.createGain(), dd = dur / (1 + i * 0.7), f = (o.f || 2000) * m * k; g.gain.value = 0;
      s.type = i ? 'sine' : (o.type || 'sine');
      s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f * bend, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((o.gain ?? 0.08) / (1 + i * 0.8), t + (o.attack || 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + dd);
      s.connect(g); this._to(g, o.pan || 0, o.air ?? 0.6); s.start(t); s.stop(t + dd + 0.02);
    });
  },
  // a burst of filtered noise at full level from its first sample (the transients and grit). o: dur, f, f1, type, q, gain
  burst(t, o = {}) {
    const ac = this.ac, k = this.vary(o.vary ?? 0.06), d = (o.dur || 0.05) * this.vary(0.08), s = this._noise(t), fl = ac.createBiquadFilter(), g = ac.createGain(); g.gain.value = 0;
    fl.type = o.type || 'bandpass'; fl.Q.value = o.q || 1; fl.frequency.setValueAtTime((o.f || 2000) * k, t);
    if (o.f1) fl.frequency.exponentialRampToValueAtTime(o.f1 * k, t + d);
    g.gain.setValueAtTime(o.gain ?? 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); this._to(g, o.pan || 0, o.air ?? 0.3); s.start(t, Math.random() * 1.5); s.stop(t + d + 0.02);
  },
  // a body: a falling sine at full level from t. o: f0, f1, dur, gain
  thump(t, o = {}) {
    const ac = this.ac, k = this.vary(o.vary ?? 0.06), d = (o.dur || 0.16) * this.vary(0.08), s = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0;
    s.frequency.setValueAtTime((o.f0 || 160) * k, t); s.frequency.exponentialRampToValueAtTime((o.f1 || 45) * k, t + d);
    g.gain.setValueAtTime(o.gain ?? 0.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(g); this._to(g, o.pan || 0, o.air ?? 0.15); s.start(t); s.stop(t + d + 0.02);
  },
  // rough noise with a fast flutter for grain (a blade on ice, a bow creaking, stone grinding). o: dur, f0, f1, q, gain, flutter
  scrape(t, o = {}) {
    const ac = this.ac, k = this.vary(0.06), d = (o.dur || 0.3) * this.vary(0.1), s = this._noise(t), bp = ac.createBiquadFilter(), g = ac.createGain(), v = o.gain ?? 0.15; g.gain.value = 0;
    bp.type = 'bandpass'; bp.Q.value = o.q || 6;
    bp.frequency.setValueAtTime((o.f0 || 1800) * k, t); bp.frequency.exponentialRampToValueAtTime((o.f1 || 5200) * k, t + d);
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = (o.flutter || 55) * this.vary(0.15); lg.gain.value = v * 0.5; lfo.connect(lg); lg.connect(g.gain);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * (o.peak ?? 0.3)); g.gain.linearRampToValueAtTime(0.0001, t + d);
    s.connect(bp); bp.connect(g); this._to(g, o.pan || 0, o.air ?? 0.3);
    s.start(t, Math.random() * 1.5); s.stop(t + d + 0.02); lfo.start(t); lfo.stop(t + d + 0.02);
  },
  // a plucked string (a harp or lute: the menus, levels and rewards). o: f, gain, dur
  pluck(t, o = {}) {
    const f = o.f || 440, v = o.gain ?? 0.08, d = o.dur || 0.9, air = o.air ?? 0.4, pan = o.pan || 0;
    this.tone(t, d, { type: 'triangle', f0: f, f1: f * 0.997, gain: v, attack: 0.002, pan, air });
    this.tone(t, d * 0.5, { type: 'sine', f0: f * 2, f1: f * 1.994, gain: v * 0.4, attack: 0.002, pan, air });
    this.tone(t, 0.12, { type: 'triangle', f0: f * 3.01, gain: v * 0.2, attack: 0.002, pan });
    this.burst(t, { dur: 0.015, f: Math.min(9000, f * 6), q: 3, gain: v * 0.6, air: 0, pan });
  },
  // one body of fire (the user's rule: a coherent roar or whoosh, never crackle specks): noise through a low-pass that
  // opens to its brightest and closes again, a breath band under it, and a slow wobble on the brightness so the roar
  // licks as one body. o: dur, f0, fp, f1, gain, attack, hold, peak, lick (Hz)
  fire(t, o = {}) {
    const ac = this.ac, k = this.vary(0.06), d = (o.dur || 0.6) * this.vary(0.1), a = o.attack ?? 0.05, v = o.gain ?? 0.3;
    const f0 = (o.f0 || 300) * k, fp = (o.fp || 2400) * k, f1 = (o.f1 || 400) * k, tp = t + Math.max(a, d * (o.peak ?? 0.3));
    const s = this._noise(t, this.vary(0.05)), lp = ac.createBiquadFilter(), bp = ac.createBiquadFilter(), bg = ac.createGain(), g = ac.createGain(); g.gain.value = 0;
    lp.type = 'lowpass'; lp.Q.value = o.q || 0.9;
    lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(fp, tp); lp.frequency.exponentialRampToValueAtTime(f1, t + d);
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = (o.lick || 6) * this.vary(0.25); lg.gain.value = Math.min(f0, fp, f1) * 0.45; lfo.connect(lg); lg.connect(lp.frequency);
    bp.type = 'bandpass'; bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(Math.max(90, f0 * 0.7), t); bp.frequency.exponentialRampToValueAtTime(Math.max(90, fp * 0.3), tp); bp.frequency.exponentialRampToValueAtTime(Math.max(70, f1 * 0.5), t + d);
    bg.gain.value = 0.7;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.setValueAtTime(v, t + Math.max(a, d * (o.hold ?? 0.2))); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(lp); lp.connect(g); s.connect(bp); bp.connect(bg); bg.connect(g);
    this._to(g, o.pan || 0, o.air ?? 0.35);
    s.start(t, Math.random() * 1.5); s.stop(t + d + 0.05); lfo.start(t); lfo.stop(t + d + 0.05);
  },
  // a water drop: a sine that leaps up an octave in a few hundredths of a second
  drop(t, f, gain = 0.05) { this.tone(t, 0.07 * this.vary(0.2), { type: 'sine', f0: f * this.vary(0.03), f1: f * 1.9, gain, attack: 0.002, air: 0.6 }); },
  // small bits falling after a blow (stone, ice, dirt)
  // (v0.57.3) a swell drawn in toward a hit (a slowed-down breath in): noise through a low-pass opening from f0 to f1
  // and growing from nothing to its loudest at t + dur, then cut. o: f0, f1, gain, q, air
  swell(t, dur, o = {}) {
    const ac = this.ac, s = this._noise(t, 0.7), lp = ac.createBiquadFilter(), g = ac.createGain(), d = Math.max(0.05, dur), v = o.gain ?? 0.2; g.gain.value = 0;
    lp.type = o.type || 'lowpass'; lp.Q.value = o.q || 1.2;
    lp.frequency.setValueAtTime(o.f0 || 200, t); lp.frequency.exponentialRampToValueAtTime(o.f1 || 3000, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.04);
    s.connect(lp); lp.connect(g); this._to(g, o.pan || 0, o.air ?? 0.5); s.start(t, Math.random() * 1.5); s.stop(t + d + 0.08);
  },
  // (v0.57.3, the user: "a special slow mo attack sound that matches everyone's animation and timing") each fighter's
  // counter in its slow motion: [fight time after the counter starts, sound, length of the part (fight time)]. The
  // riposte keys are shared: the draw from 0.17, the coil at 0.31, the strike at 0.345 (SLOW.hit), the follow at 0.46.
  // A part with a length is told its length in real seconds (the slow motion stretches it). View.enemyLands plays them.
  COUNTER_VOICE: {
    hero:    [[0.17, 'cxSwellFire', 0.175], [0.345, 'cxHitHero'], [0.46, 'cxTailHero']],
    duelist: [[0.17, 'cxSwellSteel', 0.175], [0.345, 'cxHitDuelist'], [0.46, 'cxTailDuelist']],
    archer:  [[0.17, 'cxDrawBow', 0.14], [0.31, 'cxSwellAir', 0.035], [0.345, 'cxHitArcher'], [0.46, 'cxTailArcher']],
    healer:  [[0.17, 'cxSwellChoir', 0.175], [0.345, 'cxHitHealer'], [0.46, 'cxTailHealer']],
    mage:    [[0.17, 'cxSwellRune', 0.115], [0.345, 'cxHitMage'], [0.46, 'cxTailMage']],
  },
  counterVoice(kind, R) {
    for (const [q, name, len] of this.COUNTER_VOICE[kind] || []) this.real(name, R(q), len ? R(q + len) - R(q) : undefined);
  },
  debris(t, n, spread, lo, hi, gain) { for (let i = 0; i < n; i++) this.burst(t + Math.random() * spread, { dur: 0.02 + Math.random() * 0.03, f: lo + Math.random() * (hi - lo), q: 3, gain: gain * (0.5 + Math.random() * 0.5) }); },
};

// A note n semitones from a root
const sfxNote = (root, n) => root * Math.pow(2, n / 12);
// the pentatonic steps the presses climb (a string of right keys reads as a tune)
const SFX_PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
// (plan 41 step 5) each fighter's colour in the menus: one short note in their own material, laid over the shared
// menu sounds (equip, tab, fighter, pickup). The same family: all small, all under a quarter of a second.
//   hero: struck iron with an ember breath; mage: a glass bell; duelist: a thin steel ting; archer: a plucked string
//   on wood; healer: a soft chime that swells in. Anything else (no fighter given) takes the hero's.
const MENU_TINT = {
  hero:    { f: 1319, parts: [1, 2.41, 3.87] },          // E6, iron
  mage:    { f: 2093, parts: [1, 2.76, 5.4] },           // C7, glass
  duelist: { f: 2637, parts: [1, 2.41] },                // E7, thin steel
  archer:  { f: 659 },                                    // E5, a string
  healer:  { f: 1568, parts: [1, 2.01, 3] },             // G6, a chime
};
function sfxTint(S, t, who, gain, dur, step = 0) {
  const k = MENU_TINT[who] ? who : 'hero', T = MENU_TINT[k], f = sfxNote(T.f, step) * S.vary(0.006);
  if (k === 'archer') {
    S.pluck(t, { f, gain: gain * 1.5, dur, air: 0.3 });
    S.burst(t, { dur: 0.012, f: 900, q: 4, gain: gain * 1.4, air: 0 });          // the bow's wood
    return;
  }
  S.ring(t, { f, dur, gain, parts: T.parts, vary: 0.004, attack: k === 'healer' ? 0.014 : 0.002, air: k === 'mage' || k === 'healer' ? 0.7 : 0.45 });
  if (k === 'hero') S.fire(t, { dur: Math.min(0.2, dur), f0: 300, fp: 1300, f1: 450, gain: gain * 0.7, attack: 0.02, peak: 0.3, hold: 0.1, lick: 9, air: 0.2 });
  else if (k === 'mage') S.noise(t, Math.min(0.14, dur), { filter: 'highpass', f0: 7000, f1: 9500, gain: gain * 0.35, attack: 0.01, air: 0.6 });          // frost on the glass
  else if (k === 'duelist') S.burst(t, { dur: 0.008, f: 7500, type: 'highpass', gain: gain * 1.6, air: 0 });          // the edge's tick
}

const SOUNDS = {
  // ---------------------------------------------------------------- wind-ups: each cut of the chain has its own
  // the blade drawn back: a short air cut rising to its peak at the end, and the edge's glint (A high, B lower)
  windA(S, t) { S.swish(t, { dur: 0.09, f0: 900, fp: 4200, f1: 3400, q: 2, gain: 0.07, peak: 0.85, pan: 0.2 }); S.ring(t + 0.05, { f: 1245, dur: 0.22, gain: 0.03, parts: [1, 2.76, 5.4] }); },
  windB(S, t) { S.swish(t, { dur: 0.1, f0: 700, fp: 3200, f1: 2600, q: 2, gain: 0.075, peak: 0.85, pan: 0.2 }); S.ring(t + 0.06, { f: 932, dur: 0.24, gain: 0.032, parts: [1, 2.76, 5.4] }); },
  // the big one: the blade brought all the way back, a rising draw and a held glint
  windC(S, t) {
    S.swish(t, { dur: 0.24, f0: 400, fp: 3600, f1: 3000, q: 1.4, gain: 0.08, peak: 0.9, pan: 0.3 });
    S.tone(t, 0.22, { type: 'triangle', f0: 330, f1: 990, gain: 0.06, attack: 0.08 });
    S.ring(t + 0.16, { f: 1661, dur: 0.4, gain: 0.035, parts: [1, 2.76, 5.4] });
  },
  // ---------------------------------------------------------------- the duelist: ice and a fine blade
  // a skate's hiss along the ice, with the blade singing in it
  skate(S, t) {
    S.noise(t, 0.3 * S.vary(0.1), { filter: 'highpass', f0: 6200, f1: 3000, gain: 0.1, attack: 0.015, air: 0.3 });
    S.noise(t, 0.26, { filter: 'bandpass', f0: 4400 * S.vary(0.05), f1: 3500, q: 9, gain: 0.07, attack: 0.02 });
    S.scrape(t, { dur: 0.22, f0: 2400, f1: 1500, gain: 0.04, flutter: 70, peak: 0.15 });
  },
  // a bright glint off his blade, like a struck icicle
  ting(S, t) { S.ring(t, { f: 2637, dur: 0.7, gain: 0.06, parts: [1, 2.76, 5.4, 8.93] }); S.burst(t, { dur: 0.02, f: 8000, type: 'highpass', gain: 0.06 }); S.noise(t, 0.4, { filter: 'highpass', f0: 7000, f1: 9000, gain: 0.015, attack: 0.05 }); },
  // (Fleche) the launch: a hard dig of the skate and a low drive off the back leg
  dPush(S, t) { S.scrape(t, { dur: 0.26, f0: 5600, f1: 2200, gain: 0.12, flutter: 80, peak: 0.08 }); S.burst(t, { dur: 0.04, f: 3000, q: 1.5, gain: 0.14 }); S.thump(t, { f0: 150, f1: 70, dur: 0.12, gain: 0.2 }); },
  // the stop: the blade turned sideways, a spray of ice that settles
  dStop(S, t) {
    S.scrape(t, { dur: 0.4, f0: 6400, f1: 2000, q: 3, gain: 0.12, flutter: 90, peak: 0.1 });
    S.noise(t, 0.45, { filter: 'highpass', f0: 7000, f1: 3000, gain: 0.08, attack: 0.02 });
    S.debris(t + 0.08, 4, 0.25, 5000, 8000, 0.03);
  },
  // (Death Spiral) the cuts closing in: a rising crystal whine
  dClose(S, t) {
    S.swish(t, { dur: 0.32, f0: 1500, fp: 6000, f1: 5600, q: 4, gain: 0.05, peak: 0.95, pan: 0.6 });
    [0, 4, 7, 12].forEach((n, i) => S.ring(t + i * 0.06, { f: sfxNote(1319, n), dur: 0.22, gain: 0.025, parts: [1, 2.76] }));
  },
  // (v0.28.1) a right key in the duelist's string: an icy tick, one step up a pentatonic run for each key
  keyOk(S, t, k = 0) {
    const f = sfxNote(660, SFX_PENTA[Math.min(8, k)]);
    S.ring(t, { f, dur: 0.22, gain: 0.07, parts: [1, 2, 2.76], vary: 0.004, air: 0.4 });
    S.burst(t, { dur: 0.015, f: 6000, type: 'highpass', gain: 0.07 });
  },

  // ---------------------------------------------------------------- shared moves
  // the hero's swing, and anything thrown or swung: an air cut
  whoosh(S, t) { S.swish(t, { dur: 0.15, f0: 500, fp: 2600, f1: 700, q: 1.3, gain: 0.2, peak: 0.55, pan: 0.35 }); },
  dash(S, t) {
    S.swish(t, { dur: 0.22, f0: 300, fp: 1500, f1: 400, q: 0.9, gain: 0.15, pan: 0.5 });
    S.burst(t + 0.01, { dur: 0.07, f: 700, f1: 260, type: 'lowpass', gain: 0.1 });
  },
  // a dodge: a quick hop of air and cloth
  hop(S, t) { S.swish(t, { dur: 0.13, f0: 800, fp: 2400, f1: 1200, q: 1.2, gain: 0.14, peak: 0.4, pan: 0.3 }); S.burst(t, { dur: 0.03, f: 1400, q: 2, gain: 0.05 }); },
  // a boot on earth (the street, the fights)
  step(S, t) {
    const k = S.vary(0.12);
    S.burst(t, { dur: 0.07, f: 460 * k, f1: 140, type: 'lowpass', gain: 0.22, air: 0.1 });
    S.thump(t, { f0: 95 * k, f1: 50, dur: 0.06, gain: 0.12 });
    S.burst(t + 0.006, { dur: 0.03, f: 2600 * k, q: 1.5, gain: 0.03, air: 0 });
  },

  // ---------------------------------------------------------------- landings, by how the press was timed
  // clean: a hard bright crack on the moment, a deep body, and a ring that says "perfect"
  hitClean(S, t) {
    S.burst(t, { dur: 0.022, f: 6500, type: 'highpass', gain: 0.36 });
    S.burst(t, { dur: 0.12, f: 3800, f1: 420, type: 'lowpass', gain: 0.4 });
    S.thump(t, { f0: 185, f1: 52, dur: 0.16, gain: 0.48 });
    S.ring(t + 0.004, { f: 1568, dur: 0.5, gain: 0.07, parts: [1, 1.5, 2.01, 3], vary: 0.005 });
  },
  // good: solid, duller, no ring
  hitGood(S, t) {
    S.burst(t, { dur: 0.016, f: 4500, type: 'highpass', gain: 0.2 });
    S.burst(t, { dur: 0.1, f: 2400, f1: 380, type: 'lowpass', gain: 0.36 });
    S.thump(t, { f0: 150, f1: 60, dur: 0.12, gain: 0.36 });
  },
  // A second edge catches the first. Keep its bright tail clear of the hit.
  firstFollow(S, t) {
    S.swish(t, { dur: 0.15, f0: 800, fp: 4600, f1: 2300, peak: 0.37, gain: 0.095, pan: 0.15 });
    S.burst(t + 0.055, { dur: 0.025, f: 5200, q: 1.6, gain: 0.11 });
    S.ring(t + 0.058, { f: 1840, dur: 0.45, parts: [1, 1.62, 2.38, 3.47], bend: 1.045, gain: 0.074, vary: 0.004 });
  },
  // a miss or a wrong key: a dull pat
  hitMiss(S, t) {
    S.burst(t, { dur: 0.06, f: 700, f1: 260, type: 'lowpass', gain: 0.2, air: 0.1 });
    S.thump(t, { f0: 115, f1: 75, dur: 0.06, gain: 0.12 });
  },
  // a critical hit, over the hit's own sound: a cutting edge, a hard bright ring, a rising zing
  crit(S, t) {
    S.burst(t, { dur: 0.03, f: 7000, type: 'highpass', gain: 0.28 });
    S.ring(t, { f: 2637, dur: 0.5, gain: 0.07, parts: [1, 1.5, 2.01, 2.99], vary: 0.005 });
    S.swish(t, { dur: 0.12, f0: 3000, fp: 7500, f1: 4000, q: 2, gain: 0.1, peak: 0.2, pan: 0.2 });
    S.tone(t, 0.12, { type: 'triangle', f0: 1760, f1: 3520, gain: 0.04 });
  },
  // Haste: a quick rising run. Slowed (or a turn pushed back): a falling one, darker.
  haste(S, t) { [0, 4, 7, 12].forEach((n, i) => S.pluck(t + i * 0.035, { f: sfxNote(784, n), gain: 0.05, dur: 0.3 })); S.swish(t, { dur: 0.2, f0: 1500, fp: 5000, f1: 6000, q: 1, gain: 0.04, peak: 0.8 }); },
  slowed(S, t) { [0, -3, -7].forEach((n, i) => S.pluck(t + i * 0.07, { f: sfxNote(392, n), gain: 0.06, dur: 0.4 })); S.noise(t, 0.4, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.06, attack: 0.05 }); },
  // a fighter going down: the body, and a second bump as it settles
  down(S, t) {
    S.burst(t, { dur: 0.3, f: 800, f1: 110, type: 'lowpass', gain: 0.34 });
    S.thump(t, { f0: 115, f1: 38, dur: 0.3, gain: 0.4 });
    S.burst(t + 0.13, { dur: 0.16, f: 600, f1: 120, type: 'lowpass', gain: 0.16 });
    S.debris(t + 0.02, 3, 0.15, 1200, 2400, 0.03);
  },
  // a heavy body taking a blow: a low thump under the hit
  thud(S, t) {
    S.thump(t, { f0: 125, f1: 36, dur: 0.22, gain: 0.38 });
    S.burst(t, { dur: 0.16, f: 520, f1: 100, type: 'lowpass', gain: 0.28 });
    S.debris(t + 0.02, 3, 0.1, 1400, 2600, 0.025);
  },

  // ---------------------------------------------------------------- guarding the enemy's blows
  // clean: steel meets steel and rings, and the blade slides off
  // (v0.86.1) n: how many clean blocks in a row; each one rings a whole step higher (up to four steps)
  guardClean(S, t, n = 1) {
    const k = Math.pow(2, Math.min(4, Math.max(0, n - 1)) * 2 / 12);
    S.burst(t, { dur: 0.02, f: 7000, type: 'highpass', gain: 0.38 });
    S.ring(t, { f: 1320 * k, dur: 0.75, gain: 0.1, parts: [1, 2.41, 3.87, 5.95], vary: 0.01 });
    S.thump(t, { f0: 240, f1: 100, dur: 0.07, gain: 0.24 });
    S.scrape(t + 0.02, { dur: 0.14, f0: 5200, f1: 2600, gain: 0.05, flutter: 90, peak: 0.1 });
  },
  // (v0.86.1) every blow of a move blocked clean: a deep bell under the ring, and a bright shimmer over it
  guardFull(S, t) {
    S.ring(t, { f: 330, dur: 1.2, gain: 0.08, parts: [1, 2.0, 3.01, 4.2], vary: 0.005 });
    S.ring(t + 0.05, { f: 1980, dur: 0.9, gain: 0.05, parts: [1, 1.5, 2.0], vary: 0.01 });
    S.thump(t, { f0: 160, f1: 60, dur: 0.18, gain: 0.3 });
  },
  // (plan 42) each fighter's own note on a clean block, laid over guardClean and climbing with it (n: blocks in a row).
  // The same materials as their counters and menu notes: the mage's book turns it with a glassy ice ring, the
  // duelist's rapier with a thin high ting, the archer's bow with a wooden knock and a string's hum, the healer's
  // lantern with a small bell. The hero's is guardClean itself (struck iron), with an ember breath.
  guardVoiceHero(S, t, n = 1) {
    S.fire(t + 0.01, { dur: 0.3, f0: 600, fp: 2200, f1: 400, gain: 0.06, peak: 0.1, attack: 0.01 });
  },
  guardVoiceMage(S, t, n = 1) {
    const k = Math.pow(2, Math.min(4, Math.max(0, n - 1)) * 2 / 12);
    S.ring(t + 0.005, { f: 2637 * k, dur: 0.6, gain: 0.06, parts: [1, 1.5, 2.76], vary: 0.004 });
    S.debris(t + 0.02, 3, 0.12, 4000, 8000, 0.02);
  },
  guardVoiceDuelist(S, t, n = 1) {
    const k = Math.pow(2, Math.min(4, Math.max(0, n - 1)) * 2 / 12);
    S.ring(t, { f: 3520 * k, dur: 0.45, gain: 0.05, parts: [1, 2.76, 5.4], vary: 0.003 });
    S.swish(t + 0.01, { dur: 0.12, f0: 3000, fp: 7000, f1: 4000, q: 2, gain: 0.05, peak: 0.2, pan: 0.5 });
  },
  guardVoiceArcher(S, t, n = 1) {
    const k = Math.pow(2, Math.min(4, Math.max(0, n - 1)) * 2 / 12);
    S.burst(t, { dur: 0.05, f: 900, q: 2.5, gain: 0.16 });
    S.pluck(t + 0.01, { f: 196 * k, gain: 0.08, dur: 0.6 });
  },
  guardVoiceHealer(S, t, n = 1) {
    const k = Math.pow(2, Math.min(4, Math.max(0, n - 1)) * 2 / 12);
    S.ring(t + 0.01, { f: 1568 * k, dur: 0.9, gain: 0.06, parts: [1, 2.01, 2.76, 4.07], vary: 0.002 });
  },
  // good: stopped, but it jars: a dull clank and a shove
  guardGood(S, t) {
    S.burst(t, { dur: 0.02, f: 4000, type: 'highpass', gain: 0.18 });
    S.ring(t, { f: 740, dur: 0.3, gain: 0.06, parts: [1, 2.41, 3.87] });
    S.burst(t, { dur: 0.12, f: 1800, f1: 300, type: 'lowpass', gain: 0.32 });
    S.thump(t, { f0: 130, f1: 55, dur: 0.14, gain: 0.34 });
  },
  // a fighter taking a blow: the body, and a slap
  hurt(S, t) {
    S.thump(t, { f0: 190, f1: 62, dur: 0.16, gain: 0.42 });
    S.burst(t, { dur: 0.16, f: 1100, f1: 180, type: 'lowpass', gain: 0.4 });
    S.burst(t, { dur: 0.05, f: 1700, q: 1.2, gain: 0.1 });
  },
  // the counter's slow motion: time sagging (a ring that bends down), a low swell, the air drawn out
  slowmo(S, t) {
    S.tone(t, 0.9, { type: 'sine', f0: 200, f1: 55, gain: 0.18 });
    S.noise(t, 0.8, { filter: 'lowpass', f0: 1800, f1: 150, gain: 0.13, attack: 0.04 });
    S.ring(t, { f: 880, dur: 0.9, gain: 0.04, parts: [1, 1.5, 2.01], bend: 0.5 });
    S.swish(t, { dur: 0.5, f0: 4000, fp: 900, f1: 300, q: 0.8, gain: 0.06, peak: 0.1, pan: 0.2 });
  },
  // ---- (v0.57.3) the counters' slow-motion strikes, one voice each (Sfx.COUNTER_VOICE). Slowed sound: pitches low and
  // bent down, long tails, a breath drawn in before the hit.
  // the hero: the fire drawn in along the blade, a deep heavy cut through it, the fire roaring after
  cxSwellFire(S, t, d = 0.4) {
    S.swell(t, d, { f0: 180, f1: 2600, gain: 0.2 });
    S.tone(t, d, { type: 'sine', f0: 55, f1: 110, gain: 0.12, attack: d * 0.9 });
  },
  cxHitHero(S, t) {
    S.swish(t - 0.02, { dur: 0.5, f0: 200, fp: 900, f1: 220, q: 1, gain: 0.26, peak: 0.12, pan: 0.6 });
    S.thump(t, { f0: 90, f1: 26, dur: 0.9, gain: 0.42 });
    S.ring(t, { f: 440, dur: 1.6, gain: 0.07, parts: [1, 2.41, 3.87], bend: 0.9 });
    S.fire(t + 0.02, { dur: 1.4, f0: 300, fp: 1800, f1: 200, gain: 0.22, peak: 0.12, attack: 0.02 });
  },
  cxTailHero(S, t) { S.tone(t, 1.2, { type: 'sine', f0: 110, f1: 55, gain: 0.06, attack: 0.05 }); },
  // the duelist: a thin high whistle drawn in, a ringing "shing" of the thrust, a glassy shimmer hanging on
  cxSwellSteel(S, t, d = 0.4) {
    S.swell(t, d, { f0: 2000, f1: 7000, gain: 0.12, type: 'bandpass', q: 2 });
    S.tone(t, d, { type: 'sine', f0: 1320, f1: 2640, gain: 0.03, attack: d * 0.9 });
  },
  cxHitDuelist(S, t) {
    S.burst(t, { dur: 0.03, f: 7000, type: 'highpass', gain: 0.3 });
    S.ring(t, { f: 2637, dur: 1.8, gain: 0.09, parts: [1, 2.76, 5.4], bend: 0.94, vary: 0.004 });
    S.ring(t + 0.01, { f: 1760, dur: 1.2, gain: 0.05, parts: [1, 1.5], bend: 0.94 });
    S.swish(t - 0.03, { dur: 0.36, f0: 1200, fp: 5000, f1: 1800, q: 2.2, gain: 0.18, peak: 0.1, pan: 0.7 });
    S.thump(t, { f0: 140, f1: 50, dur: 0.4, gain: 0.22 });
  },
  cxTailDuelist(S, t) { S.ring(t, { f: 5274, dur: 1.0, gain: 0.02, parts: [1, 1.5, 2.01], bend: 0.97 }); },
  // the archer: the bow creaking as it bends (slowed, a groan of wood), a breath of air, the string's deep twang as the
  // arrow goes, the arrow whistling off and striking
  cxDrawBow(S, t, d = 0.4) {
    S.scrape(t, { dur: d + 0.06, f0: 500, f1: 900, q: 5, gain: 0.12, flutter: 22, peak: 0.85 });
    S.tone(t, d, { type: 'triangle', f0: 70, f1: 95, gain: 0.05, attack: d * 0.8 });
  },
  cxSwellAir(S, t, d = 0.4) { S.swell(t, d + 0.02, { f0: 900, f1: 5000, gain: 0.1 }); },
  cxHitArcher(S, t) {
    S.pluck(t, { f: 98, gain: 0.2, dur: 1.4 });
    S.tone(t, 0.9, { type: 'triangle', f0: 196, f1: 147, gain: 0.06 });
    S.swish(t, { dur: 0.4, f0: 1400, fp: 4200, f1: 1800, q: 2.4, gain: 0.14, peak: 0.3, pan: 0.8 });
    S.burst(t + 0.05, { dur: 0.04, f: 2500, q: 1.2, gain: 0.2 });
    S.thump(t + 0.05, { f0: 160, f1: 55, dur: 0.4, gain: 0.28 });
  },
  cxTailArcher(S, t) { S.tone(t, 0.8, { type: 'sine', f0: 1760, f1: 1320, gain: 0.015, attack: 0.05 }); },
  // the healer: a chord of voices rising as the lantern is tolled up, a great low bell as it flares, its hum after
  cxSwellChoir(S, t, d = 0.4) {
    for (const f of [262, 330, 392]) S.tone(t, d + 0.03, { type: 'sine', f0: f, f1: f * 1.004, gain: 0.03, attack: d * 0.9 });
    S.swell(t, d, { f0: 600, f1: 4000, gain: 0.07, type: 'bandpass', q: 1.5 });
  },
  cxHitHealer(S, t) {
    S.ring(t, { f: 196, dur: 2.6, gain: 0.16, parts: [1, 2.01, 2.76, 4.07, 5.4], bend: 0.99, vary: 0.002 });
    S.ring(t, { f: 784, dur: 1.6, gain: 0.05, parts: [1, 1.5, 2.01] });
    S.burst(t, { dur: 0.3, f: 2000, f1: 400, type: 'lowpass', gain: 0.16 });
    S.thump(t, { f0: 120, f1: 40, dur: 0.5, gain: 0.26 });
  },
  cxTailHealer(S, t) { for (const f of [392, 494, 587]) S.tone(t, 1.4, { type: 'sine', f0: f, f1: f, gain: 0.018, attack: 0.1 }); },
  // the mage: a rune humming up through her book, the cold burst of the lance, the ice ringing after
  cxSwellRune(S, t, d = 0.4) {
    S.tone(t, d + 0.03, { type: 'sine', f0: 330, f1: 660, gain: 0.05, attack: d * 0.85 });
    S.tone(t, d + 0.03, { type: 'triangle', f0: 495, f1: 990, gain: 0.025, attack: d * 0.85 });
    S.swell(t, d, { f0: 1500, f1: 8000, gain: 0.1, type: 'highpass', q: 0.8 });
  },
  cxHitMage(S, t) {
    S.burst(t, { dur: 0.05, f: 6000, type: 'highpass', gain: 0.26 });
    S.ring(t, { f: 2093, dur: 1.6, gain: 0.08, parts: [1, 1.5, 2.76, 4.2], bend: 0.95, vary: 0.004 });
    S.swish(t - 0.02, { dur: 0.3, f0: 2000, fp: 6000, f1: 2500, q: 1.8, gain: 0.12, peak: 0.15, pan: 0.7 });
    S.thump(t + 0.06, { f0: 130, f1: 45, dur: 0.5, gain: 0.26 });
  },
  cxTailMage(S, t) { S.ring(t, { f: 4186, dur: 1.2, gain: 0.02, parts: [1, 1.33, 2.01], bend: 0.98 }); S.debris(t, 5, 0.6, 3000, 7000, 0.02); },
  // the counter landing: a ringing clash and the answering cut
  counter(S, t) {
    S.burst(t, { dur: 0.03, f: 7000, type: 'highpass', gain: 0.38 });
    S.ring(t, { f: 1760, dur: 1.0, gain: 0.1, parts: [1, 1.48, 2.76, 4.07], vary: 0.01 });
    S.swish(t + 0.05, { dur: 0.26, f0: 300, fp: 1800, f1: 400, q: 1.1, gain: 0.3, pan: 0.7 });
    S.thump(t + 0.06, { f0: 100, f1: 36, dur: 0.36, gain: 0.36 });
  },

  // ---------------------------------------------------------------- the hero: his sword and his fire
  tick(S, t) { S.ring(t, { f: 1760, dur: 0.07, gain: 0.05, parts: [1, 2.76] }); S.burst(t, { dur: 0.012, f: 5000, type: 'highpass', gain: 0.06, air: 0 }); },
  // a rising, building charge through the whole of it (about a second): a filtered buzz opening up, a riser, and a
  // shimmer arriving at the top
  charge(S, t) {
    // (v0.56.1: S.k, drawn out with a slower battle speed, Sfx.wind)
    const ac = S.ac, d = 1.12 * (S.k || 1), s = ac.createOscillator(), s2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(); g.gain.value = 0;
    s.type = 'sawtooth'; s2.type = 'sawtooth'; s2.detune.value = 9;
    s.frequency.setValueAtTime(110, t); s.frequency.exponentialRampToValueAtTime(330, t + d); s2.frequency.setValueAtTime(110, t); s2.frequency.exponentialRampToValueAtTime(330, t + d);
    lp.type = 'lowpass'; lp.Q.value = 4; lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(3200, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + d * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.08);
    s.connect(lp); s2.connect(lp); lp.connect(g); S._to(g, 0, 0.3);
    s.start(t); s2.start(t); s.stop(t + d + 0.1); s2.stop(t + d + 0.1);
    S.noise(t, 1.12, { filter: 'bandpass', f0: 600, f1: 4200, q: 1.6, gain: 0.07, attack: 1.12 * 0.9 });          // (the helpers draw these out themselves)
    S.noise(t + 1.12 * 0.6, 0.5, { filter: 'highpass', f0: 6000, f1: 9000, gain: 0.03, attack: 0.4 });
  },
  // the blade catching fire: one whump, and a roar that swells and settles
  ignite(S, t) {
    S.burst(t, { dur: 0.06, f: 900, q: 0.8, gain: 0.16 });
    S.fire(t, { dur: 0.8, f0: 300, fp: 2800, f1: 700, gain: 0.3, attack: 0.07, peak: 0.25, lick: 7 });
    S.thump(t, { f0: 120, f1: 60, dur: 0.2, gain: 0.18 });
    S.tone(t + 0.04, 0.7, { type: 'triangle', f0: 196, f1: 392, gain: 0.04, attack: 0.1 });
  },
  // a flash: a bright struck chime and a glitter of air
  // (2026-12-13) the map burning away into a fight: paper catching, then one long swell of fire that thins out as it goes
  introBurn(S, t) { S.fire(t, { dur: 1.25, f0: 260, fp: 2100, f1: 700, gain: 0.15, attack: 0.5, peak: 0.6 }); S.swish(t + 0.2, { dur: 0.85, f0: 180, fp: 900, f1: 260, q: 0.8, gain: 0.12, peak: 0.65, pan: 0 }); },
  flare(S, t) {
    S.ring(t, { f: 1760, dur: 0.5, gain: 0.08, parts: [1, 1.5, 2.01, 3], vary: 0.01 });
    S.burst(t, { dur: 0.06, f: 5500, type: 'highpass', gain: 0.1 });
    S.noise(t, 0.35, { filter: 'highpass', f0: 6000, f1: 9000, gain: 0.025, attack: 0.03, air: 0.5 });
  },
  // a seam cracking open in the floor
  crack(S, t) {
    S.burst(t, { dur: 0.03, f: 5000, type: 'highpass', gain: 0.32 });
    S.burst(t, { dur: 0.22, f: 2200, f1: 500, q: 0.9, gain: 0.26 });
    S.thump(t, { f0: 110, f1: 42, dur: 0.2, gain: 0.3 });
    S.debris(t + 0.03, 5, 0.18, 1200, 3200, 0.04);
  },
  // the fall that splits the floor: a deep blow, the floor going, and the fire roaring up out of it
  ultBoom(S, t) {
    S.burst(t, { dur: 0.06, f: 5000, type: 'highpass', gain: 0.3 });
    S.thump(t, { f0: 95, f1: 26, dur: 0.85, gain: 0.55 });
    S.burst(t, { dur: 0.6, f: 2600, f1: 80, type: 'lowpass', gain: 0.4 });
    S.fire(t + 0.04, { dur: 1.3, f0: 600, fp: 3200, f1: 400, gain: 0.26, attack: 0.08, peak: 0.2, lick: 5 });
    S.debris(t + 0.08, 8, 0.5, 900, 2800, 0.05);
  },
  // the stance set: leather drawn tight, a buckle's clink, a low rise
  brace(S, t) {
    S.scrape(t, { dur: 0.16, f0: 500, f1: 900, q: 3, gain: 0.07, flutter: 35 });
    S.ring(t + 0.06, { f: 2200, dur: 0.12, gain: 0.03, parts: [1, 2.41] });
    S.tone(t, 0.32, { type: 'triangle', f0: 392, f1: 523, gain: 0.07, attack: 0.03 });
    S.tone(t + 0.07, 0.34, { type: 'triangle', f0: 784, gain: 0.04 });
  },
  // (v0.53.0 Breakthrough) a blink: a short tearing rush of air, gone at the top
  brBlink(S, t) { S.swish(t, { dur: 0.14, f0: 500, fp: 3600, f1: 5000, q: 0.8, gain: 0.2, peak: 0.7, pan: 0.6 }); S.burst(t + 0.12, { dur: 0.04, f: 1800, q: 1, gain: 0.1 }); },
  // the skid: grit dragged under his heels
  brSkid(S, t) { S.scrape(t, { dur: 0.3, f0: 1400, f1: 300, q: 1.5, gain: 0.18, flutter: 40, peak: 0.1 }); S.burst(t, { dur: 0.2, f: 1400, f1: 200, type: 'lowpass', gain: 0.2 }); S.debris(t + 0.05, 4, 0.2, 1500, 3000, 0.03); },
  // the X bursting: a deep whump under one roar of fire
  brBurst(S, t) {
    S.burst(t, { dur: 0.05, f: 1200, q: 0.7, gain: 0.25 });
    S.thump(t, { f0: 100, f1: 34, dur: 0.5, gain: 0.45 });
    S.fire(t, { dur: 0.75, f0: 500, fp: 3000, f1: 300, gain: 0.32, attack: 0.03, peak: 0.15, lick: 6 });
  },
  // (Phoenix Spiral) the hang: fire gathering round him, rising
  psHum(S, t) {
    S.fire(t, { dur: 0.85, f0: 200, fp: 2200, f1: 1800, gain: 0.16, attack: 0.55, peak: 0.85, hold: 0.8, lick: 9 });
    S.tone(t, 0.8, { type: 'sawtooth', f0: 140, f1: 420, gain: 0.025, attack: 0.6 });
  },
  // (Searing Bastion) the plant: stone breaking under the point
  sbPlant(S, t) { S.burst(t, { dur: 0.03, f: 4000, type: 'highpass', gain: 0.25 }); S.burst(t, { dur: 0.4, f: 900, f1: 70, type: 'lowpass', gain: 0.45 }); S.thump(t, { f0: 85, f1: 32, dur: 0.36, gain: 0.45 }); S.debris(t + 0.03, 6, 0.3, 900, 2600, 0.05); },
  // the wall of fire rolling out: a long low roar that swells (was named sbRoar, the shell beast's roar, and replaced it)
  sbWall(S, t) {
    S.fire(t, { dur: 1.1, f0: 200, fp: 1800, f1: 500, gain: 0.34, attack: 0.25, peak: 0.45, hold: 0.5, lick: 4 });
    S.thump(t, { f0: 60, f1: 40, dur: 0.9, gain: 0.2 });
  },

  // ---------------------------------------------------------------- the archer: her bow
  // the stave bending: a creak, and the string drawn tight
  draw(S, t) {
    S.scrape(t, { dur: 0.32, f0: 360, f1: 640, q: 5, gain: 0.08, flutter: 26, peak: 0.6 });
    S.tone(t, 0.3, { type: 'triangle', f0: 150, f1: 240, gain: 0.03, attack: 0.1 });
  },
  // the string let go: a thwack, the string's note, the arrow leaving
  twang(S, t) {
    S.burst(t, { dur: 0.025, f: 2200, q: 1.5, gain: 0.18 });
    S.tone(t, 0.18, { type: 'triangle', f0: 330 * S.vary(0.03), f1: 190, gain: 0.13, attack: 0.002 });
    S.tone(t, 0.12, { type: 'sine', f0: 660, f1: 380, gain: 0.04, attack: 0.002 });
    S.swish(t + 0.015, { dur: 0.14, f0: 2000, fp: 5200, f1: 3000, q: 3, gain: 0.06, peak: 0.3, pan: 0.5 });
  },
  // (Piercing Shot) the long arrow ripping the air; each it goes through; the thunk as it sticks, quivering
  pcRip(S, t) { S.swish(t, { dur: 0.24, f0: 5000, fp: 3600, f1: 1200, q: 2, gain: 0.14, peak: 0.15, pan: 0.8 }); S.tone(t, 0.2, { type: 'sine', f0: 1900, f1: 600, gain: 0.03 }); },
  pcHit(S, t, k = 1) { S.burst(t, { dur: 0.05, f: 900 + k * 300, q: 2, gain: 0.16 }); S.thump(t, { f0: 270 - k * 30, f1: 110, dur: 0.08, gain: 0.16 }); },
  pcPin(S, t) {
    S.thump(t, { f0: 190, f1: 70, dur: 0.1, gain: 0.22 }); S.burst(t, { dur: 0.05, f: 1100, f1: 300, type: 'lowpass', gain: 0.18 });
    S.tone(t + 0.01, 0.35, { type: 'triangle', f0: 330, f1: 326, gain: 0.03 }); S.tone(t + 0.01, 0.35, { type: 'triangle', f0: 337, f1: 333, gain: 0.03 });
  },
  // (Hawk Dive) the wind rising round her as she hangs; the dive
  hdHang(S, t) { S.noise(t, 0.85, { filter: 'bandpass', f0: 500, f1: 2400, q: 2.2, gain: 0.08, attack: 0.3 }); S.tone(t, 0.8, { type: 'sine', f0: 700, f1: 1400, gain: 0.02, attack: 0.35 }); },
  hdDive(S, t) { S.swish(t, { dur: 0.18, f0: 3200, fp: 2400, f1: 700, q: 1.4, gain: 0.14, peak: 0.2, pan: 0.5 }); S.tone(t, 0.16, { type: 'sine', f0: 2300, f1: 700, gain: 0.05 }); },
  // a bow drawn too far: the stave groaning
  overdraw(S, t) { S.scrape(t, { dur: 0.3, f0: 260, f1: 200, q: 6, gain: 0.12, flutter: 18, peak: 0.5 }); S.tone(t, 0.26, { type: 'sawtooth', f0: 92, f1: 70, gain: 0.03 }); S.burst(t + 0.22, { dur: 0.03, f: 1500, q: 3, gain: 0.08 }); },

  // ---------------------------------------------------------------- the healer: her lantern bell
  // the lantern bell's toll: low bronze, the hum under it and the clapper's knock
  bell(S, t) {
    S.ring(t, { f: 392, dur: 1.2, gain: 0.08, parts: [1, 0.5, 1.19, 1.5, 2, 2.52], vary: 0.004, air: 0.8 });
    S.burst(t, { dur: 0.02, f: 2600, q: 2, gain: 0.08 });
  },
  // the bright ring over it when a key was in time, pitched by the toll (a move's tolls climb)
  bellHit(S, t, k = 1) {
    const f = [0, 784, 988, 1175, 1568][k] || 784;
    S.ring(t, { f, dur: 0.8, gain: 0.08, parts: [1, 2.01, 3, 4.2], vary: 0.003, air: 0.7 });
    S.burst(t, { dur: 0.015, f: f * 4, q: 3, gain: 0.04, air: 0 });
  },
  // the lullaby settling: three music-box notes stepping down, a hush of air under them
  hpLull(S, t) {
    [784, 659, 523].forEach((f, i) => S.ring(t + i * 0.15, { f, dur: 0.8, gain: 0.05, parts: [1, 3.01, 5.2], vary: 0.003, air: 0.8 }));
    S.noise(t, 0.7, { filter: 'lowpass', f0: 1200, f1: 400, gain: 0.05, attack: 0.15 });
  },
  // the lantern swung round on its chain: a low rush of air rising, the chain's small jingle
  hpSwing(S, t) {
    S.swish(t, { dur: 0.32, f0: 260, fp: 1100, f1: 500, q: 1.1, gain: 0.13, peak: 0.6, pan: 0.5 });
    for (let i = 0; i < 3; i++) S.ring(t + 0.05 + i * 0.05 + Math.random() * 0.02, { f: 3300 + Math.random() * 900, dur: 0.06, gain: 0.012, parts: [1, 2.3] });
  },
  // the comet let go: a bright rush that falls away as it flies, a bell shimmer trailing it
  hpComet(S, t) {
    S.swish(t, { dur: 0.45, f0: 5000, fp: 3200, f1: 1000, q: 1.2, gain: 0.08, peak: 0.1, pan: 0.6 });
    S.tone(t, 0.42, { type: 'sine', f0: 1700, f1: 640, gain: 0.05 });
    S.ring(t, { f: 1568, dur: 0.5, gain: 0.03, parts: [1, 2.01, 3] });
  },
  // the dome: a swell of bells
  hpDome(S, t) {
    S.noise(t, 0.9, { filter: 'bandpass', f0: 3000, f1: 5200, q: 0.7, gain: 0.04, attack: 0.3 });
    [392, 494, 587, 784].forEach((f, i) => S.ring(t + i * 0.08, { f, dur: 1.1, gain: 0.03, parts: [1, 2.01, 3], attack: 0.05 }));
  },
  // a ring of the dome rising: a soft shimmer
  hpRing(S, t) { S.noise(t, 0.35, { filter: 'bandpass', f0: 4200, f1: 6500, q: 1, gain: 0.025, attack: 0.08, air: 0.6 }); S.ring(t, { f: 2349, dur: 0.3, gain: 0.012, parts: [1, 2.01] }); },
  // (v0.14.1, water; also her healing) Tidemend: a run of drops plinking down, under a hush of rain
  mend(S, t) {
    [1568, 1319, 1175, 988, 1175].forEach((f, i) => S.drop(t + i * 0.07 + Math.random() * 0.015, f * 0.7, 0.05));
    S.noise(t, 0.6, { filter: 'bandpass', f0: 5000, q: 0.6, gain: 0.04, attack: 0.1 });
    S.ring(t + 0.1, { f: 1175, dur: 0.6, gain: 0.025, parts: [1, 2.01], attack: 0.04 });
  },

  // ---------------------------------------------------------------- the mage: her grimoire and the elements
  // a soft tick before each key of a spell; a clear chime for a key in time (pitched by the key, so a spell's
  // sequence is a little tune you can learn by ear), a dull knock and a fizzle for a slip
  rune(S, t) { S.ring(t, { f: 1320, dur: 0.06, gain: 0.03, parts: [1, 2.01] }); },
  runeHit(S, t, k = 0) {
    const f = [523, 587, 659, 784, 880, 988, 1047, 1175][k] || 659;
    S.ring(t, { f: f * 2, dur: 0.5, gain: 0.08, parts: [1, 2.01, 3.01], vary: 0.003, air: 0.6 });
    S.burst(t, { dur: 0.03, f: 4000, q: 1.5, gain: 0.05, air: 0 });
  },
  runeBad(S, t) { S.thump(t, { f0: 220, f1: 150, dur: 0.12, gain: 0.12 }); S.burst(t, { dur: 0.09, f: 900, type: 'lowpass', gain: 0.1 }); S.noise(t + 0.03, 0.18, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.03 }); },
  // Wisp Bolts: a bright wisp of wind spat off the page
  wisp(S, t) { S.swish(t, { dur: 0.14, f0: 2400, fp: 4800, f1: 1600, q: 2, gain: 0.08, peak: 0.25, pan: 0.5 }); S.tone(t, 0.14, { type: 'sine', f0: 1800, f1: 900, gain: 0.06 }); },
  wispBig(S, t) { S.swish(t, { dur: 0.22, f0: 1800, fp: 4200, f1: 900, q: 1.6, gain: 0.12, peak: 0.25, pan: 0.6 }); S.tone(t, 0.22, { type: 'sine', f0: 1400, f1: 500, gain: 0.09 }); S.ring(t, { f: 2093, dur: 0.3, gain: 0.025, parts: [1, 2.01] }); },
  // a mote of Wisp Bolts forming: a soft rising chime, higher for each (arg: which, 1-3)
  mote(S, t, k = 1) { const f = [880, 1047, 1319][k - 1] || 880; S.tone(t, 0.24, { type: 'sine', f0: f * 0.8, f1: f, gain: 0.05, attack: 0.02, air: 0.5 }); S.noise(t, 0.06, { filter: 'highpass', f0: 6000, gain: 0.02 }); },
  // frost: an icicle flung (a thin cut and a glassy ring), and the frost landing (ice crystallising over a low thump)
  lance(S, t) { S.swish(t, { dur: 0.12, f0: 3000, fp: 7000, f1: 5000, q: 3, gain: 0.08, peak: 0.3, pan: 0.6 }); S.ring(t + 0.02, { f: 2960, dur: 0.3, gain: 0.03, parts: [1, 2.76, 5.4] }); },
  frost(S, t) {
    S.burst(t, { dur: 0.025, f: 6500, type: 'highpass', gain: 0.2 });
    S.noise(t, 0.35, { filter: 'highpass', f0: 4000, f1: 1800, gain: 0.14 });
    [0, 3, 7, 10].forEach((n, i) => S.ring(t + i * 0.03 + Math.random() * 0.01, { f: sfxNote(2349, n), dur: 0.3, gain: 0.025, parts: [1, 2.76, 5.4] }));
    S.thump(t, { f0: 150, f1: 60, dur: 0.2, gain: 0.24 });
  },
  // storm: the bolt's crack, its electric buzz, and the thunder rolling off
  storm(S, t) {
    S.burst(t, { dur: 0.05, f: 6000, type: 'highpass', gain: 0.32 });
    S.scrape(t, { dur: 0.22, f0: 5000, f1: 2200, q: 1.5, gain: 0.14, flutter: 110, peak: 0.05 });
    S.burst(t + 0.02, { dur: 0.9, f: 1400, f1: 70, type: 'lowpass', gain: 0.34 });
    S.thump(t + 0.02, { f0: 80, f1: 30, dur: 0.6, gain: 0.34 });
  },
  zap(S, t) { S.burst(t, { dur: 0.03, f: 5000, type: 'highpass', gain: 0.18 }); S.scrape(t, { dur: 0.14, f0: 4200, f1: 2000, q: 1.5, gain: 0.1, flutter: 120, peak: 0.05 }); S.tone(t, 0.12, { type: 'sawtooth', f0: 240, f1: 90, gain: 0.04 }); },
  // water: a splash falling away, and a drop or two
  splash(S, t) { S.burst(t, { dur: 0.26, f: 2400, f1: 800, q: 0.7, gain: 0.2 }); S.drop(t + 0.04, 900, 0.05); S.drop(t + 0.1, 1300, 0.035); },
  // earth: a stone striking, and grit
  rock(S, t) { S.burst(t, { dur: 0.02, f: 3000, q: 1, gain: 0.18 }); S.burst(t, { dur: 0.22, f: 900, f1: 180, type: 'lowpass', gain: 0.3 }); S.thump(t, { f0: 115, f1: 50, dur: 0.18, gain: 0.3 }); S.debris(t + 0.03, 4, 0.12, 1000, 2400, 0.04); },
  // wind: a gust rising and passing, with a thin whistle in it
  gust(S, t) { S.swish(t, { dur: 0.32, f0: 900, fp: 3200, f1: 1400, q: 0.8, gain: 0.12, peak: 0.45, pan: 0.6 }); S.tone(t, 0.3, { type: 'sine', f0: 1600, f1: 2400, gain: 0.015, attack: 0.1 }); },
  // Ward: a pane of frost-glass set before them, rising
  ward(S, t) { [0, 7, 12].forEach((n, i) => S.ring(t + i * 0.04, { f: sfxNote(1320, n), dur: 0.4, gain: 0.04, parts: [1, 2.76, 5.4] })); S.noise(t, 0.3, { filter: 'highpass', f0: 4500, f1: 7000, gain: 0.04, attack: 0.05 }); },
  // (v0.14.1) Stone Ward: stone grinding up out of the floor, and a low knock as it sets
  shell(S, t) { S.scrape(t, { dur: 0.36, f0: 300, f1: 700, q: 2, gain: 0.2, flutter: 30, peak: 0.6 }); S.burst(t, { dur: 0.35, f: 600, f1: 200, type: 'lowpass', gain: 0.2 }); S.thump(t + 0.3, { f0: 110, f1: 50, dur: 0.18, gain: 0.3 }); S.debris(t + 0.3, 3, 0.08, 1200, 2200, 0.04); },
  // Tailwind: a rising rush of air at their backs
  quick(S, t) { S.swish(t, { dur: 0.36, f0: 600, fp: 3800, f1: 4200, q: 0.8, gain: 0.12, peak: 0.75, pan: 0.6 }); S.tone(t, 0.25, { type: 'sine', f0: 600, f1: 1500, gain: 0.025, attack: 0.05 }); },
  // (v0.53.0 Hailbloom) a bud of ice forming (a glassy swell), each ring of petals opening (a chime, higher each ring),
  // the flowers bursting, and the hail rattling down
  hbBud(S, t) { S.tone(t, 0.4, { type: 'sine', f0: 1760, f1: 2349, gain: 0.04, attack: 0.15, air: 0.5 }); S.noise(t, 0.3, { filter: 'highpass', f0: 6000, gain: 0.03, attack: 0.1 }); },
  hbPetal(S, t, k = 0) { const f = [1319, 1568, 1760, 2093][k] || 1319; S.ring(t, { f, dur: 0.6, gain: 0.06, parts: [1, 1.5, 2.76], vary: 0.003 }); S.burst(t, { dur: 0.03, f: 7000, type: 'highpass', gain: 0.05 }); },
  hbShatter(S, t) { S.burst(t, { dur: 0.04, f: 6000, type: 'highpass', gain: 0.25 }); S.burst(t, { dur: 0.22, f: 4000, f1: 2000, q: 1, gain: 0.14 }); for (let i = 0; i < 6; i++) S.ring(t + Math.random() * 0.1, { f: 2000 + Math.random() * 2000, dur: 0.2, gain: 0.02, parts: [1, 2.76] }); },
  hbHail(S, t) { S.debris(t, 10, 0.32, 1800, 3400, 0.09); for (let i = 0; i < 5; i++) S.ring(t + Math.random() * 0.3, { f: 1400 + Math.random() * 1200, dur: 0.07, gain: 0.02, parts: [1, 2.76] }); S.thump(t, { f0: 120, f1: 55, dur: 0.25, gain: 0.22 }); },
  // (Riptide) water sloshing up as each key builds the swell, the swell rearing, the rush of the ride, the crash
  rtRise(S, t, k = 0) { S.swish(t, { dur: 0.3, f0: 400 + k * 120, fp: 1400 + k * 200, f1: 900, q: 0.8, gain: 0.1, peak: 0.5, pan: 0.2 }); S.drop(t + 0.05, 700 + k * 120, 0.03); },
  rtSwell(S, t) { S.noise(t, 0.55, { filter: 'lowpass', f0: 400, f1: 2200, gain: 0.2, attack: 0.3 }); S.tone(t, 0.5, { type: 'sine', f0: 70, f1: 120, gain: 0.12, attack: 0.3 }); },
  rtRush(S, t) { S.noise(t, 1.0, { filter: 'bandpass', f0: 700, f1: 1600, q: 0.6, gain: 0.12, attack: 0.25 }); S.noise(t + 0.2, 0.8, { filter: 'highpass', f0: 3000, f1: 5000, gain: 0.04, attack: 0.3 }); },
  rtCrash(S, t) { S.burst(t, { dur: 0.7, f: 3000, f1: 300, type: 'lowpass', gain: 0.42 }); S.thump(t, { f0: 85, f1: 34, dur: 0.4, gain: 0.36 }); S.noise(t + 0.05, 0.6, { filter: 'highpass', f0: 3000, f1: 6000, gain: 0.07, attack: 0.1 }); for (let i = 0; i < 4; i++) S.drop(t + 0.15 + Math.random() * 0.35, 800 + Math.random() * 900, 0.03); },
  // (Chain Spark) the spark running ahead, a node locking on (a snap), each jump's crack
  csLead(S, t) { S.scrape(t, { dur: 0.2, f0: 5000, f1: 6500, q: 3, gain: 0.05, flutter: 60, peak: 0.2 }); },
  csLock(S, t) { S.burst(t, { dur: 0.04, f: 3000, type: 'highpass', gain: 0.14 }); S.tone(t, 0.1, { type: 'square', f0: 880, f1: 1320, gain: 0.025 }); },
  csBolt(S, t) { S.burst(t, { dur: 0.04, f: 5500, type: 'highpass', gain: 0.26 }); S.scrape(t, { dur: 0.16, f0: 4800, f1: 2400, q: 1.5, gain: 0.12, flutter: 120, peak: 0.05 }); S.burst(t + 0.02, { dur: 0.22, f: 1800, f1: 200, type: 'lowpass', gain: 0.18 }); },
  // (Fire Lark, her one fire spell, unlike the hero's) each piece catching (a soft breathy whoomp and a bright note),
  // the lark's call as it leaves the book (a rising chirp), its wings of fire round the enemy, and the burst (one
  // whoomp of light fire and a bright chord): airy and high, where his is low and roaring
  flCatch(S, t, k = 0) { S.fire(t, { dur: 0.28, f0: 900, fp: 3800, f1: 2400, gain: 0.07, attack: 0.04, peak: 0.4, lick: 11 }); S.ring(t, { f: [784, 988, 1175, 1568][k] || 784, dur: 0.35, gain: 0.04, parts: [1, 2.01, 3] }); },
  flCall(S, t) { S.tone(t, 0.12, { type: 'sine', f0: 1800, f1: 2900, gain: 0.06 }); S.tone(t + 0.13, 0.16, { type: 'sine', f0: 2200, f1: 3400, gain: 0.05 }); S.fire(t, { dur: 0.42, f0: 1200, fp: 4400, f1: 2000, gain: 0.08, attack: 0.06, lick: 12 }); },
  flRing(S, t) { S.fire(t, { dur: 0.5, f0: 900, fp: 3600, f1: 1600, gain: 0.14, attack: 0.1, peak: 0.5, hold: 0.5, lick: 10 }); S.swish(t, { dur: 0.45, f0: 1200, fp: 3000, f1: 1500, q: 1, gain: 0.05, pan: 0.8 }); },
  flBurst(S, t) {
    S.burst(t, { dur: 0.05, f: 2000, q: 0.7, gain: 0.2 });
    S.fire(t, { dur: 0.7, f0: 1200, fp: 5000, f1: 900, gain: 0.24, attack: 0.02, peak: 0.12, lick: 9 });
    S.thump(t, { f0: 140, f1: 55, dur: 0.3, gain: 0.26 });
    [1047, 1319, 1568].forEach(f => S.ring(t + 0.03, { f, dur: 0.6, gain: 0.025, parts: [1, 2.01] }));
  },

  // ---------------------------------------------------------------- (2026-12-16) Sophie's spells, in stages
  // The user: "i want sound effects created for sophie's abilities, dmging or even buffing like ice for the frost lance".
  // Each of her first spells gets the stages its pictures have: a charge (a bed of her element under the keys, played
  // with Sfx.span so it lasts until the release), each key building its piece (a layer of the element over the rune's
  // chime, a step higher each key), the release, and the impact or the buff landing, sized by how well the charge went.
  // Arguments: on a charge, its length in seconds; on a key, which key (0, 1, 2 ...); on a release or a landing, its
  // size k from 0 (fizzled) to 1 (every key clean).

  // -- frost: Frost Lance, and the frost of Wisp Bolts
  // the charge: cold wind circling the open book, frost thickening, a thin glassy whistle climbing through it
  mgFrostCharge(S, t, d = 1.2) {
    S.swell(t, d, { type: 'highpass', f0: 2600, f1: 6500, q: 0.8, gain: 0.055, air: 0.6 });
    S.tone(t, d, { type: 'sine', f0: 1760, f1: 3520, gain: 0.01, attack: d * 0.85, air: 0.7 });
    const n = Math.max(2, Math.round(d * 3));
    for (let i = 0; i < n; i++) S.swish(t + i * d / n, { dur: d / n * 1.5, f0: 3000, fp: 7600, f1: 4200, q: 2.6, gain: 0.016 + 0.02 * i / n, peak: 0.5, pan: 0.7, air: 0.7 });
  },
  // a key: ice crystallising onto the lance, a step bigger (a crackle of freezing, a struck icicle a step higher)
  mgFrostKey(S, t, k = 0) {
    S.scrape(t, { dur: 0.16, f0: 6000, f1: 9000, q: 4, gain: 0.05, flutter: 140, peak: 0.05, air: 0.5 });
    S.ring(t, { f: sfxNote(1760, [0, 5, 7, 12, 14][k] ?? 12), dur: 0.5, gain: 0.04, parts: [1, 2.76, 5.4, 8.9], vary: 0.004, air: 0.7 });
    S.debris(t + 0.01, 3, 0.07, 5000, 8500, 0.022);
    S.tone(t, 0.12, { type: 'triangle', f0: 420 + k * 70, f1: 300, gain: 0.02 });
  },
  // the throw: a spear of ice hurled across the stage (a heavy cut through the air, its edge whining as it goes)
  mgLanceThrow(S, t, g = 1) {
    S.burst(t, { dur: 0.02, f: 7000, type: 'highpass', gain: 0.07 + 0.05 * g });
    S.swish(t, { dur: 0.26, f0: 1100, fp: 5000, f1: 1700, q: 1.5, gain: 0.08 + 0.07 * g, peak: 0.4, pan: 0.7 });
    S.tone(t, 0.26, { type: 'sine', f0: 3400, f1: 2100, gain: 0.012 + 0.016 * g, attack: 0.03 });
    S.ring(t, { f: 2960, dur: 0.35, gain: 0.025, parts: [1, 2.76, 5.4] });
  },
  // the impact: the spear shatters through it, ice spikes burst up out of the floor one after another, and freezing
  // mist settles with the crystals still singing
  mgLanceHit(S, t, k = 1) {
    S.burst(t, { dur: 0.03, f: 7000, type: 'highpass', gain: 0.24 + 0.08 * k });
    S.burst(t, { dur: 0.2, f: 4500, f1: 1400, q: 0.8, gain: 0.14 + 0.08 * k });
    S.thump(t, { f0: 170, f1: 46, dur: 0.22 + 0.1 * k, gain: 0.26 + 0.14 * k });
    const n = 2 + Math.round(5 * k);
    let T = t + 0.03;
    for (let i = 0; i < n; i++) {
      T += 0.035 + Math.random() * 0.03;
      S.burst(T, { dur: 0.06, f: 2000 + Math.random() * 1600, f1: 900, q: 1.2, gain: 0.05 + 0.05 * k });
      S.thump(T, { f0: 240, f1: 110, dur: 0.06, gain: 0.06 });
      S.ring(T, { f: 1800 + Math.random() * 1500, dur: 0.25, gain: 0.014, parts: [1, 2.76, 5.4] });
    }
    S.noise(t + 0.08, 1.0 + 0.4 * k, { filter: 'highpass', f0: 6000, f1: 2600, gain: 0.025 + 0.035 * k, attack: 0.15, air: 0.6 });
    [0, 3, 7, 10].forEach((m, i) => S.ring(t + 0.02 + i * 0.025, { f: sfxNote(2349, m), dur: 0.6 + 0.4 * k, gain: 0.015 + 0.015 * k, parts: [1, 2.76, 5.4] }));
  },
  // the water Echo's chill: ice locking over the enemy, creaking as it sets
  mgFreeze(S, t) {
    S.scrape(t, { dur: 0.45, f0: 3200, f1: 900, q: 5, gain: 0.08, flutter: 35, peak: 0.2 });
    S.noise(t, 0.35, { filter: 'highpass', f0: 5000, f1: 8000, gain: 0.04, attack: 0.03 });
    S.ring(t + 0.05, { f: 1175, dur: 0.8, gain: 0.035, parts: [1, 1.5, 2.76], bend: 0.985 });
    S.tone(t, 0.5, { type: 'triangle', f0: 220, f1: 165, gain: 0.035, attack: 0.05 });
    S.debris(t + 0.1, 4, 0.25, 4500, 8000, 0.025);
  },
  // Wisp Bolts: each bit of frost leaving (a thin bright cut), and striking (a small pop of frost; the last, bigger)
  mgWispFly(S, t, big = 0) {
    S.swish(t, { dur: 0.13, f0: 2600, fp: 6000, f1: 3200, q: 2.2, gain: big ? 0.09 : 0.06, peak: 0.6, pan: 0.6 });
    S.tone(t, 0.13, { type: 'sine', f0: 1400, f1: 2600, gain: big ? 0.03 : 0.02 });
  },
  mgWispHit(S, t, big = 0) {
    S.burst(t, { dur: 0.02, f: 7000, type: 'highpass', gain: big ? 0.22 : 0.14 });
    S.burst(t, { dur: 0.08, f: 3800, f1: 1400, q: 1, gain: big ? 0.14 : 0.08 });
    S.thump(t, { f0: 210, f1: 80, dur: 0.1, gain: big ? 0.24 : 0.13 });
    S.ring(t, { f: big ? 1976 : 2637, dur: big ? 0.5 : 0.28, gain: big ? 0.04 : 0.028, parts: [1, 2.76, 5.4] });
    if (big) { S.noise(t + 0.04, 0.7, { filter: 'highpass', f0: 6000, f1: 3000, gain: 0.03, attack: 0.08, air: 0.6 }); S.debris(t + 0.02, 4, 0.12, 4500, 8000, 0.03); }
  },

  // -- water: Tidemend
  // the charge: water drawn up into the book, bubbling higher as it fills
  mgWaterCharge(S, t, d = 1) {
    S.swell(t, d, { f0: 200, f1: 1500, gain: 0.05 });
    const n = Math.max(3, Math.round(d * 7));
    for (let i = 0; i < n; i++) S.drop(t + i * d / n + Math.random() * 0.03, 500 + 900 * i / n, 0.018);
  },
  // a key: 0, the pool welling up round their feet; 1, the rain cloud gathering over them
  mgWaterKey(S, t, k = 0) {
    if (k % 2 === 0) {
      S.noise(t, 0.35, { filter: 'lowpass', f0: 500, f1: 1800, gain: 0.1, attack: 0.05 });
      S.drop(t + 0.04, 700, 0.04); S.drop(t + 0.11, 1050, 0.03);
      S.ring(t, { f: 1047, dur: 0.4, gain: 0.025, parts: [1, 2.01] });
    } else {
      S.noise(t, 0.55, { filter: 'bandpass', f0: 600, f1: 300, q: 0.7, gain: 0.07, attack: 0.1 });
      S.tone(t, 0.55, { type: 'sine', f0: 90, f1: 70, gain: 0.05, attack: 0.1 });
      S.drop(t + 0.1, 1200, 0.03);
    }
  },
  // the rain falling out of the cloud over them: a hush and a patter, thicker the more was built
  mgRain(S, t, k = 1) {
    S.noise(t, 1.0, { filter: 'highpass', f0: 3000, f1: 4500, gain: 0.03 + 0.04 * k, attack: 0.15 });
    S.noise(t, 0.9, { filter: 'bandpass', f0: 1400, q: 0.7, gain: 0.02 + 0.03 * k, attack: 0.2 });
    const n = Math.round(8 + 18 * k);
    for (let i = 0; i < n; i++) S.drop(t + Math.random() * 0.9, 900 + Math.random() * 1500, 0.012 + Math.random() * 0.018);
  },
  // the pool rising in a crown round them
  mgCrown(S, t, k = 1) {
    S.burst(t, { dur: 0.3, f: 2200, f1: 700, q: 0.7, gain: 0.1 + 0.06 * k });
    S.thump(t, { f0: 120, f1: 60, dur: 0.15, gain: 0.1 });
    S.drop(t + 0.06, 800, 0.04); S.drop(t + 0.14, 1250, 0.03); S.drop(t + 0.22, 950, 0.025);
  },
  // the healing taking hold: a warm glassy run climbing, more notes the better the cast
  mgHeal(S, t, k = 1) {
    const steps = [0, 4, 7, 12, 16].slice(0, 2 + Math.round(3 * k));
    steps.forEach((m, i) => S.ring(t + i * 0.06, { f: sfxNote(1047, m), dur: 0.8, gain: 0.03, parts: [1, 2.01, 3], vary: 0.003, attack: 0.008, air: 0.7 }));
    S.tone(t, 0.9, { type: 'sine', f0: 523, f1: 523, gain: 0.025, attack: 0.15 });
    S.noise(t, 0.7, { filter: 'highpass', f0: 6000, f1: 9000, gain: 0.02, attack: 0.25, air: 0.7 });
  },

  // -- storm: Storm Lattice
  // the charge: an electric hum gathering over the enemy while the net is drawn, with small crackles in it
  mgStormCharge(S, t, d = 3) {
    S.noise(t, d, { filter: 'lowpass', f0: 110, f1: 320, gain: 0.07, attack: d * 0.6 });
    S.tone(t, d, { type: 'sawtooth', f0: 55, f1: 82, gain: 0.012, attack: d * 0.7 });
    const n = Math.round(d * 4);
    for (let i = 0; i < n; i++) S.scrape(t + 0.2 + Math.random() * (d - 0.3), { dur: 0.08, f0: 4000, f1: 6500, q: 2, gain: 0.02 + 0.02 * i / n, flutter: 140, peak: 0.05, pan: Math.random() - 0.5 });
  },
  // a key: a node of the net lit (a snap and a buzzing note, a step higher each)
  mgStormKey(S, t, k = 0) {
    const f = sfxNote(440, [0, 3, 7, 10, 12][k] ?? 12);
    S.burst(t, { dur: 0.025, f: 6000, type: 'highpass', gain: 0.1 });
    S.scrape(t, { dur: 0.13, f0: 3500 + k * 500, f1: 6500, q: 2, gain: 0.06, flutter: 130, peak: 0.05 });
    S.tone(t, 0.16, { type: 'square', f0: f, f1: f * 1.02, gain: 0.014 });
  },
  // the net pulling in on itself just before it drops
  mgNetPull(S, t) {
    S.tone(t, 0.12, { type: 'sawtooth', f0: 180, f1: 900, gain: 0.03 });
    S.noise(t, 0.12, { filter: 'bandpass', f0: 1800, f1: 6000, q: 2, gain: 0.08, attack: 0.08 });
  },
  // the impact: lightning straight down through it, the thunder rolling off, and sparks crawling on the floor after
  mgLatticeHit(S, t, k = 1) {
    S.burst(t, { dur: 0.05, f: 6000, type: 'highpass', gain: 0.26 + 0.08 * k });
    S.scrape(t, { dur: 0.28, f0: 5200, f1: 2000, q: 1.5, gain: 0.12 + 0.04 * k, flutter: 110, peak: 0.05 });
    S.burst(t + 0.02, { dur: 0.9 + 0.5 * k, f: 1400, f1: 60, type: 'lowpass', gain: 0.26 + 0.1 * k });
    S.thump(t + 0.02, { f0: 80, f1: 28, dur: 0.5 + 0.3 * k, gain: 0.28 + 0.08 * k });
    const n = Math.round(3 + 7 * k);
    for (let i = 0; i < n; i++) S.scrape(t + 0.2 + Math.random() * 1.2, { dur: 0.06, f0: 3500, f1: 6000, q: 2, gain: 0.03, flutter: 160, peak: 0.05, pan: Math.random() - 0.5 });
  },

  // -- earth: Stone Ward
  // the charge: the ground cracking open under her, slowly
  mgEarthCharge(S, t, d = 1.4) {
    S.noise(t, d, { filter: 'lowpass', f0: 90, f1: 260, gain: 0.13, attack: d * 0.5 });
    const n = Math.max(2, Math.round(d * 3));
    for (let i = 0; i < n; i++) S.scrape(t + i * d / n + Math.random() * 0.1, { dur: 0.18, f0: 500, f1: 260, q: 2, gain: 0.05, flutter: 28, peak: 0.2 });
  },
  // a key: 0, rock bursting up round each of the party and crumbling; 1, dust rolling out; 2, the gold ring (a stone gong)
  mgEarthKey(S, t, k = 0) {
    if (k === 0) {
      S.burst(t, { dur: 0.025, f: 3000, q: 1, gain: 0.18 });
      S.thump(t, { f0: 125, f1: 48, dur: 0.2, gain: 0.3 });
      S.scrape(t, { dur: 0.22, f0: 420, f1: 900, q: 2, gain: 0.12, flutter: 32, peak: 0.15 });
      S.debris(t + 0.18, 5, 0.25, 900, 2400, 0.04);
    } else if (k === 1) {
      S.noise(t, 0.5, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.08, attack: 0.05 });
      S.debris(t + 0.02, 4, 0.2, 1400, 2800, 0.025);
    } else {
      S.ring(t, { f: 392, dur: 1.0, gain: 0.06, parts: [1, 2.01, 3.0, 4.2], vary: 0.003, attack: 0.006 });
      S.noise(t, 0.5, { filter: 'highpass', f0: 5000, f1: 8000, gain: 0.02, attack: 0.1 });
    }
  },
  // the ward set: the stones lifting and starting to circle them, a heavy knock as it binds, and a low warm chord
  mgStoneSet(S, t, k = 1) {
    S.scrape(t, { dur: 0.36, f0: 300, f1: 700, q: 2, gain: 0.16, flutter: 30, peak: 0.6 });
    for (let i = 0; i < 3; i++) S.swish(t + 0.1 + i * 0.13, { dur: 0.22, f0: 200, fp: 900, f1: 300, q: 0.9, gain: 0.07 + 0.04 * k, peak: 0.5, pan: 0.8, air: 0.2 });
    S.thump(t + 0.3, { f0: 110, f1: 44, dur: 0.22, gain: 0.26 + 0.1 * k });
    S.debris(t + 0.3, 3, 0.08, 1200, 2200, 0.04);
    if (k > 0) [196, 294, 392].forEach((f, i) => S.ring(t + 0.32 + i * 0.03, { f, dur: 1.0, gain: 0.02 + 0.02 * k, parts: [1, 2.01, 3], attack: 0.02 }));
  },
  // an enemy blow meeting the stones: a chip knocked off; and when the ward is used up, the stones toppling apart
  mgWardChip(S, t) {
    S.burst(t, { dur: 0.02, f: 2800, q: 1, gain: 0.2 });
    S.thump(t, { f0: 300, f1: 140, dur: 0.07, gain: 0.15 });
    S.debris(t + 0.01, 3, 0.08, 1600, 3200, 0.05);
  },
  mgWardBreak(S, t) {
    S.burst(t, { dur: 0.03, f: 2400, q: 1, gain: 0.24 });
    S.burst(t, { dur: 0.3, f: 900, f1: 180, type: 'lowpass', gain: 0.24 });
    S.debris(t + 0.04, 8, 0.4, 700, 2600, 0.06);
    S.thump(t + 0.22, { f0: 95, f1: 40, dur: 0.22, gain: 0.24 });
    S.thump(t + 0.36, { f0: 120, f1: 50, dur: 0.16, gain: 0.16 });
    S.noise(t + 0.2, 0.6, { filter: 'lowpass', f0: 700, f1: 250, gain: 0.06, attack: 0.05 });
  },

  // -- wind: Tailwind
  // the charge: leaves pulled round the book in a spiral, with a rustle in it
  mgWindCharge(S, t, d = 1) {
    const n = Math.max(2, Math.round(d * 4));
    for (let i = 0; i < n; i++) S.swish(t + i * d / n, { dur: d / n * 1.6, f0: 500 + 300 * i / n, fp: 2000 + 1600 * i / n, f1: 900, q: 0.9, gain: 0.03 + 0.03 * i / n, peak: 0.5, pan: 0.8 });
    S.scrape(t, { dur: d, f0: 2400, f1: 3600, q: 1.5, gain: 0.025, flutter: 22, peak: 0.7 });
  },
  // a key: 0, a ring of wind round their feet; 1, the curl winding up them
  mgWindKey(S, t, k = 0) {
    S.swish(t, { dur: 0.3, f0: 500 + k * 300, fp: 2400 + k * 900, f1: 900, q: 0.9, gain: 0.1, peak: 0.45, pan: 0.8 });
    if (k) S.scrape(t, { dur: 0.25, f0: 2600, f1: 3800, q: 1.5, gain: 0.04, flutter: 26, peak: 0.3 });
  },
  // the flick off her fingers
  mgFlick(S, t) {
    S.swish(t, { dur: 0.12, f0: 1500, fp: 5000, f1: 2500, q: 1.5, gain: 0.08, peak: 0.5, pan: 0.6 });
    S.tone(t, 0.1, { type: 'sine', f0: 1200, f1: 2400, gain: 0.025 });
  },
  // landing: a whirlwind winding up round them and unwinding upward, leaves and all, with a bright whistle at its top
  mgTornado(S, t, k = 1) {
    const n = 3 + Math.round(3 * k);
    for (let i = 0; i < n; i++) S.swish(t + i * 0.1, { dur: 0.22, f0: 400 + i * 120, fp: 1800 + i * 450, f1: 900 + i * 150, q: 1, gain: 0.05 + 0.05 * k, peak: 0.5, pan: 0.9 });
    S.scrape(t, { dur: 0.3 + 0.5 * k, f0: 400, f1: 2500, q: 1.2, gain: 0.05 + 0.04 * k, flutter: 12, peak: 0.6 });
    S.scrape(t + 0.1, { dur: 0.6, f0: 2600, f1: 4200, q: 1.5, gain: 0.03, flutter: 24, peak: 0.4 });
    if (k > 0) S.tone(t + 0.1, 0.5 + 0.3 * k, { type: 'sine', f0: 900, f1: 2600, gain: 0.015 + 0.015 * k, attack: 0.3 });
  },

  // -- Spiral Weave: the five strands loosed as one beam, each striking in its element, and the knot of all five
  mgBeam(S, t) {
    S.swish(t, { dur: 0.6, f0: 600, fp: 4200, f1: 1600, q: 1.1, gain: 0.12, peak: 0.25, pan: 0.6 });
    [0, 4, 7, 11, 14].forEach((m, i) => S.tone(t + i * 0.03, 0.7, { type: 'sine', f0: sfxNote(523, m), f1: sfxNote(523, m), gain: 0.012, attack: 0.05, air: 0.6 }));
  },
  // a strand (arg: 0 frost, 1 storm, 2 water, 3 earth, 4 wind)
  mgStrand(S, t, i = 0) {
    if (i === 0) { S.burst(t, { dur: 0.025, f: 7000, type: 'highpass', gain: 0.16 }); S.ring(t, { f: 2349, dur: 0.4, gain: 0.03, parts: [1, 2.76, 5.4] }); S.thump(t, { f0: 180, f1: 70, dur: 0.12, gain: 0.14 }); }
    else if (i === 1) { S.burst(t, { dur: 0.03, f: 5500, type: 'highpass', gain: 0.16 }); S.scrape(t, { dur: 0.14, f0: 4200, f1: 2000, q: 1.5, gain: 0.08, flutter: 120, peak: 0.05 }); S.burst(t + 0.02, { dur: 0.3, f: 1200, f1: 120, type: 'lowpass', gain: 0.12 }); }
    else if (i === 2) { S.burst(t, { dur: 0.24, f: 2400, f1: 800, q: 0.7, gain: 0.15 }); S.drop(t + 0.04, 900, 0.035); S.drop(t + 0.1, 1300, 0.025); }
    else if (i === 3) { S.burst(t, { dur: 0.02, f: 3000, q: 1, gain: 0.15 }); S.thump(t, { f0: 120, f1: 50, dur: 0.16, gain: 0.22 }); S.debris(t + 0.03, 3, 0.1, 1000, 2400, 0.035); }
    else { S.swish(t, { dur: 0.16, f0: 900, fp: 4000, f1: 1400, q: 1.2, gain: 0.12, peak: 0.12, pan: 0.6 }); S.burst(t, { dur: 0.015, f: 5000, type: 'highpass', gain: 0.08 }); }
  },
  mgKnot(S, t, k = 1) {
    S.burst(t, { dur: 0.04, f: 5000, type: 'highpass', gain: 0.22 * (0.5 + 0.5 * k) });
    S.thump(t, { f0: 150, f1: 40, dur: 0.35, gain: 0.22 + 0.14 * k });
    S.burst(t, { dur: 0.5, f: 2400, f1: 200, type: 'lowpass', gain: 0.14 + 0.1 * k });
    for (let i = 0; i < 4; i++) S.swish(t + 0.03 + i * 0.09, { dur: 0.2, f0: 900, fp: 3600, f1: 1200, q: 1.2, gain: 0.04 + 0.04 * k, peak: 0.4, pan: 0.9 });
    [0, 4, 7, 11, 14].forEach((m, i) => S.ring(t + 0.02 + i * 0.03, { f: sfxNote(1047, m), dur: 0.7 + 0.5 * k, gain: 0.015 + 0.015 * k, parts: [1, 2.01, 3] }));
  },

  // ---------------------------------------------------------------- items
  // the bottle leaving the hand, spinning
  itemToss(S, t) { S.swish(t, { dur: 0.2, f0: 900, fp: 2600, f1: 1200, q: 2.2, gain: 0.08, peak: 0.4, pan: 0.5 }); S.burst(t, { dur: 0.015, f: 3000, q: 2, gain: 0.05, air: 0 }); },
  // the bottle bursting on them: glass, then what was in it. Potion: warm rising notes; Focus Draught: a bright
  // fizz rising; Clearwater: drops and a clear ring; Rising Ash: an ember breath and a bell
  itemHeal(S, t) { S.burst(t, { dur: 0.03, f: 5500, type: 'highpass', gain: 0.12 }); [0, 4, 7].forEach((n, i) => S.ring(t + 0.02 + i * 0.06, { f: sfxNote(784, n), dur: 0.5, gain: 0.035, parts: [1, 2.01, 3] })); S.noise(t, 0.4, { filter: 'bandpass', f0: 1800, f1: 3600, q: 0.8, gain: 0.04, attack: 0.05 }); },
  itemFocus(S, t) { S.burst(t, { dur: 0.03, f: 5500, type: 'highpass', gain: 0.12 }); S.noise(t, 0.45, { filter: 'highpass', f0: 3000, f1: 8000, gain: 0.06, attack: 0.03 }); [0, 7, 12, 19].forEach((n, i) => S.ring(t + 0.03 + i * 0.04, { f: sfxNote(988, n), dur: 0.3, gain: 0.03, parts: [1, 2.01] })); },
  itemClear(S, t) { S.burst(t, { dur: 0.03, f: 5500, type: 'highpass', gain: 0.12 }); [1, 1.25, 1.5, 1.12].forEach((m, i) => S.drop(t + 0.03 + i * 0.06, 900 * m, 0.045)); S.ring(t + 0.08, { f: 1568, dur: 0.6, gain: 0.03, parts: [1, 2.76, 5.4] }); },
  itemRise(S, t) {
    S.burst(t, { dur: 0.03, f: 5500, type: 'highpass', gain: 0.12 });
    S.fire(t, { dur: 0.7, f0: 250, fp: 2000, f1: 1600, gain: 0.14, attack: 0.25, peak: 0.6, hold: 0.5, lick: 5 });
    S.ring(t + 0.3, { f: 784, dur: 1.0, gain: 0.05, parts: [1, 2.01, 3, 4.2], air: 0.8 }); S.ring(t + 0.36, { f: 1175, dur: 0.8, gain: 0.03, parts: [1, 2.01] });
  },

  // ---------------------------------------------------------------- statuses
  // a hurt status taking hold: a low sour knock; a good one: a small bright lift
  afflict(S, t) { S.thump(t, { f0: 160, f1: 70, dur: 0.14, gain: 0.18 }); S.tone(t, 0.22, { type: 'triangle', f0: 311, f1: 277, gain: 0.05 }); S.tone(t, 0.22, { type: 'triangle', f0: 330, f1: 294, gain: 0.04 }); },
  blessed(S, t) { S.ring(t, { f: 1175, dur: 0.35, gain: 0.04, parts: [1, 2.01, 3] }); S.ring(t + 0.05, { f: 1568, dur: 0.35, gain: 0.03, parts: [1, 2.01] }); },

  // ---------------------------------------------------------------- menus: a fine blade's tick, warm and short
  // (plan 40) the menu's voice is a blade: choosing draws it (a bright steel slide and a small ring), moving ticks it,
  // back sheathes it (the slide falling), no is a dull clank of iron on iron
  ui(S, t) { S.swish(t, { dur: 0.09, f0: 2400, fp: 6200, f1: 3000, q: 2.2, gain: 0.09, peak: 0.25, pan: 0.2 }); S.ring(t + 0.03, { f: 1760 * S.vary(0.01), dur: 0.35, gain: 0.035, parts: [1, 2.76, 5.4], vary: 0.01 }); },
  // (v0.85.1) raising the guard on a press: a light tick of steel, before the blow decides how it went
  guardTap(S, t) { S.burst(t, { dur: 0.012, f: 5200, type: 'highpass', gain: 0.12, vary: 0.1 }); S.tone(t, 0.05, { type: 'triangle', f0: 1760 * S.vary(0.02), gain: 0.025, attack: 0.002 }); },
  // (v0.85.1) an enemy winding up: a low swish rising toward the blow
  foeTell(S, t) { S.burst(t, { dur: 0.22, f: 380, f1: 1400, type: 'bandpass', q: 1.2, gain: 0.07, vary: 0.1 }); },
  // (v0.85.1) a party member's turn begins: two soft rising notes
  turnUp(S, t) { S.tone(t, 0.08, { type: 'triangle', f0: 660 * S.vary(0.01), gain: 0.035, attack: 0.004 }); S.tone(t + 0.06, 0.12, { type: 'triangle', f0: 990 * S.vary(0.01), gain: 0.035, attack: 0.004 }); },
  // (v0.85.1) a Focus pip lights
  focusUp(S, t) { S.tone(t, 0.06, { type: 'sine', f0: 1320 * S.vary(0.02), gain: 0.03, attack: 0.002 }); },
  // A soft glass chime as the ember changes seats in the save list.
  // During a fast sweep keep the touch, but let only the first note ring out.
  slotChime(S, t) {
    const gap = t - (S.lastSlotTone ?? -Infinity);
    if (gap >= 0 && gap < 0.055) return;
    S.lastSlotTone = t;
    const quick = gap >= 0 && gap < 0.21;
    S.tone(t, quick ? 0.13 : 0.32, { f0: 784, f1: 781, gain: quick ? 0.036 : 0.062, attack: 0.006, air: 0.12 });
    if (!quick) S.tone(t + 0.021, 0.22, { f0: 1175, gain: 0.025, attack: 0.009, air: 0.19 });
  },
  uiMove(S, t) { S.burst(t, { dur: 0.008, f: 4200, q: 3, gain: 0.07, air: 0, vary: 0.08 }); S.ring(t, { f: 2637 * S.vary(0.02), dur: 0.09, gain: 0.018, parts: [1, 2.76], vary: 0.02 }); },
  // back is lower and falls; a refusal is two dull knocks
  uiBack(S, t) { S.swish(t, { dur: 0.12, f0: 3600, fp: 2600, f1: 1100, q: 2, gain: 0.08, peak: 0.2, pan: -0.2 }); S.burst(t + 0.1, { dur: 0.015, f: 1400, q: 2, gain: 0.07, air: 0 }); },
  deny(S, t) { S.burst(t, { dur: 0.04, f: 700, q: 3, gain: 0.15, air: 0 }); S.ring(t, { f: 330, dur: 0.18, gain: 0.05, parts: [1, 2.3, 3.9], vary: 0.01 }); S.burst(t + 0.09, { dur: 0.04, f: 560, q: 3, gain: 0.12, air: 0 }); S.ring(t + 0.09, { f: 262, dur: 0.2, gain: 0.04, parts: [1, 2.3], vary: 0.01 }); },
  // gold: two coins struck
  coin(S, t) { S.ring(t, { f: 2400, dur: 0.3, gain: 0.05, parts: [1, 2.76, 5.1], vary: 0.03 }); S.ring(t + 0.06, { f: 3100, dur: 0.26, gain: 0.04, parts: [1, 2.76], vary: 0.03 }); },
  // the cut between the map and a fight: a blade across the screen, an ember breath behind it
  // (v0.86.1) a stop's name struck onto its card: a soft low bell and a short swish
  cardIn(S, t) { S.swish(t, { dur: 0.16, f0: 600, fp: 2000, f1: 500, q: 1.2, gain: 0.1, peak: 0.4, pan: 0.2 }); S.ring(t + 0.04, { f: 520, dur: 0.7, gain: 0.05, parts: [1, 2.0, 3.01], vary: 0.01 }); },
  wipe(S, t) { S.swish(t, { dur: 0.24, f0: 800, fp: 4200, f1: 900, q: 1.1, gain: 0.17, peak: 0.35, pan: 0.85 }); S.fire(t + 0.03, { dur: 0.3, f0: 300, fp: 1400, f1: 400, gain: 0.05, attack: 0.05 }); },
  // won: a quick bright run up and a held chord; lost: a falling one
  win(S, t) { [0, 4, 7, 12].forEach((n, i) => S.pluck(t + i * 0.08, { f: sfxNote(523, n), gain: 0.07, dur: 0.6 })); [12, 16, 19].forEach(n => S.ring(t + 0.32, { f: sfxNote(523, n), dur: 0.9, gain: 0.025, parts: [1, 2.01], attack: 0.03 })); S.noise(t + 0.3, 0.6, { filter: 'highpass', f0: 6000, f1: 9000, gain: 0.02, attack: 0.05 }); },
  lose(S, t) { [0, -5, -9].forEach((n, i) => S.pluck(t + i * 0.18, { f: sfxNote(392, n), gain: 0.07, dur: 0.7 })); S.tone(t + 0.36, 0.9, { type: 'sine', f0: 131, f1: 120, gain: 0.08, attack: 0.05 }); },

  // ---------------------------------------------------------------- (v0.41.0) a level: the slab opening, a rising
  // pluck per stat, the word's chord for each tier, and the bonus wheel (a tick for each slot, a stop)
  lvOpen(S, t) { S.swish(t, { dur: 0.24, f0: 500, fp: 2400, f1: 1400, q: 1.2, gain: 0.08, peak: 0.6, pan: 0.3 }); S.ring(t + 0.06, { f: 784, dur: 0.6, gain: 0.04, parts: [1, 1.5, 2.01], attack: 0.02 }); },
  lvTick(S, t, k = 0) { S.pluck(t, { f: sfxNote(784, [0, 2, 4, 7, 9, 12, 14][Math.min(6, k)]), gain: 0.08, dur: 0.4 }); },
  lvPlain(S, t) { [0, 4, 7].forEach((n, i) => S.pluck(t + i * 0.05, { f: sfxNote(523, n), gain: 0.06, dur: 0.6 })); },
  lvGood(S, t) { [0, 4, 7, 12].forEach((n, i) => S.pluck(t + i * 0.05, { f: sfxNote(523, n), gain: 0.065, dur: 0.8 })); S.ring(t + 0.2, { f: 2093, dur: 0.6, gain: 0.025, parts: [1, 2.01] }); },
  lvGreat(S, t) {
    [-5, 0, 4, 7, 12].forEach((n, i) => S.pluck(t + i * 0.045, { f: sfxNote(523, n), gain: 0.065, dur: 1 }));
    [1568, 2093].forEach((f, i) => S.ring(t + 0.25 + i * 0.08, { f, dur: 0.7, gain: 0.03, parts: [1, 2.01] }));
    S.noise(t, 0.4, { filter: 'highpass', f0: 4000, f1: 9000, gain: 0.03, attack: 0.05 });
  },
  lvPerfect(S, t) {
    // a short fanfare: a low hit, a run up, and a held bright chord
    S.burst(t, { dur: 0.3, f: 900, f1: 120, type: 'lowpass', gain: 0.2 }); S.thump(t, { f0: 98, f1: 55, dur: 0.5, gain: 0.2 });
    [0, 4, 7, 12, 16, 19].forEach((n, i) => S.pluck(t + 0.04 + i * 0.05, { f: sfxNote(523, n), gain: 0.06, dur: 0.4 }));
    [12, 16, 19, 24].forEach(n => S.ring(t + 0.36, { f: sfxNote(523, n), dur: 1.4, gain: 0.03, parts: [1, 2.01, 3], attack: 0.02 }));
    S.noise(t + 0.36, 0.9, { filter: 'highpass', f0: 5000, f1: 9000, gain: 0.04 });
  },
  // a slot passing under the marker (k 1: the bright slot), scheduled to the slot's exact start
  lvSlot(S, t, k = 0) { S.burst(t, { dur: 0.008, f: k ? 4200 : 2400, q: 3, gain: k ? 0.07 : 0.05, air: 0 }); if (k) S.ring(t, { f: 2093, dur: 0.06, gain: 0.015, parts: [1, 2.01] }); },
  lvStop(S, t) { S.burst(t, { dur: 0.03, f: 1600, q: 2, gain: 0.14, air: 0 }); S.tone(t, 0.14, { type: 'triangle', f0: 660, f1: 520, gain: 0.08 }); },
  lvBright(S, t) { S.burst(t, { dur: 0.02, f: 5000, type: 'highpass', gain: 0.1 }); [0, 4, 7, 12].forEach((n, i) => S.pluck(t + i * 0.04, { f: sfxNote(1047, n), gain: 0.06, dur: 0.6 })); S.ring(t, { f: 2637, dur: 0.6, gain: 0.03, parts: [1, 2.01] }); },

  // ---------------------------------------------------------------- the road, the town and the camp
  // setting out to the next place on the map: a boot on the road and the map's paper
  mapGo(S, t) { SOUNDS.ui(S, t); SOUNDS.step(S, t + 0.05); S.noise(t, 0.12, { filter: 'bandpass', f0: 3200, f1: 2000, q: 1.2, gain: 0.04 }); },
  // a chest: the lid knocked up, gold sliding, a bright glint
  chest(S, t) {
    S.thump(t, { f0: 140, f1: 80, dur: 0.1, gain: 0.2 }); S.burst(t, { dur: 0.06, f: 700, q: 1.5, gain: 0.16 });
    S.scrape(t + 0.02, { dur: 0.18, f0: 600, f1: 400, q: 4, gain: 0.05, flutter: 30 });
    for (let i = 0; i < 6; i++) S.ring(t + 0.14 + i * 0.035 + Math.random() * 0.02, { f: 2200 + Math.random() * 1400, dur: 0.18, gain: 0.025, parts: [1, 2.76], vary: 0.05 });
    S.ring(t + 0.36, { f: 1568, dur: 0.6, gain: 0.04, parts: [1, 1.5, 2.01] });
  },
  // a boon taken: a warm swell of ember and a chime
  boon(S, t) { S.fire(t, { dur: 0.45, f0: 300, fp: 1600, f1: 1000, gain: 0.06, attack: 0.15, peak: 0.5 }); [0, 7, 12].forEach((n, i) => S.ring(t + 0.06 + i * 0.05, { f: sfxNote(988, n), dur: 0.6, gain: 0.035, parts: [1, 2.01, 3] })); },
  // the reward slab opening after a fight
  reward(S, t) { S.swish(t, { dur: 0.22, f0: 600, fp: 2600, f1: 1500, q: 1.2, gain: 0.07, peak: 0.6 }); [0, 4, 7].forEach((n, i) => S.ring(t + 0.1 + i * 0.05, { f: sfxNote(1175, n), dur: 0.5, gain: 0.03, parts: [1, 2.01] })); },
  // ---------------------------------------------------------------- (plan 41 step 5) the gear and skills menus
  // The third argument is whose page it is ('hero', 'mage', 'duelist', 'archer', 'healer'): equip, tab, fighter and
  // pickup carry that fighter's colour (sfxTint, above). All short and quiet: the menu music sits under them.
  // equip: a piece or a skill goes on. A metal click, a small body settling, a second lighter click as it seats, and
  // the fighter's note with its fifth above (a small "done").
  equip(S, t, who) {
    S.burst(t, { dur: 0.012, f: 5200, type: 'highpass', gain: 0.055, air: 0 });
    S.thump(t, { f0: 230, f1: 120, dur: 0.06, gain: 0.07, air: 0 });
    S.burst(t + 0.045, { dur: 0.018, f: 2600, q: 3, gain: 0.045, air: 0 });
    sfxTint(S, t + 0.008, who, 0.032, 0.22);
    sfxTint(S, t + 0.06, who, 0.018, 0.18, 7);
  },
  // unequip: it comes off. Lighter and falling: a short slide down and a soft knock as it lands, the ring bending flat
  unequip(S, t) {
    S.swish(t, { dur: 0.12, f0: 3000, fp: 2300, f1: 900, q: 2, gain: 0.045, peak: 0.15, pan: -0.2, air: 0.3 });
    S.ring(t + 0.02, { f: 1568, dur: 0.16, gain: 0.018, parts: [1, 2.41], bend: 0.94, vary: 0.01 });
    S.burst(t + 0.1, { dur: 0.014, f: 1700, q: 2, gain: 0.045, air: 0 });
  },
  // tab: a crisp page turned. A dry tick, a breath of paper, and the fighter's note very quietly. Under ui.
  tab(S, t, who) {
    S.burst(t, { dur: 0.006, f: 6000, type: 'highpass', gain: 0.05, air: 0, vary: 0.1 });
    S.noise(t, 0.05, { filter: 'bandpass', f0: 3800, f1: 2200, q: 1.5, gain: 0.022, attack: 0.004, air: 0.1 });
    sfxTint(S, t + 0.004, who, 0.013, 0.1);
  },
  // fighter: another fighter's page comes up. A short sweep across, then their note and its fifth
  fighter(S, t, who) {
    S.swish(t, { dur: 0.14, f0: 900, fp: 3600, f1: 1800, q: 1.6, gain: 0.045, peak: 0.4, pan: 0.4, air: 0.3 });
    sfxTint(S, t + 0.04, who, 0.028, 0.2);
    sfxTint(S, t + 0.09, who, 0.02, 0.16, 7);
  },
  // pickup: a skill lifted to drag. A small rising lift and the fighter's note a fourth up, lightly
  pickup(S, t, who) {
    S.swish(t, { dur: 0.08, f0: 1200, fp: 3000, f1: 3400, q: 2, gain: 0.032, peak: 0.7, pan: 0.1, air: 0.2 });
    sfxTint(S, t + 0.02, who, 0.016, 0.12, 5);
  },
  // ---------------------------------------------------------------- (plan 41 step 5) shops and the forge
  // buy: coins paid out and the thing tucked away: two coins (a third apart, quieter than coin) and a soft pouch
  buy(S, t) {
    S.ring(t, { f: 2349, dur: 0.22, gain: 0.04, parts: [1, 2.76, 5.1], vary: 0.03 });
    S.ring(t + 0.045, { f: 2960, dur: 0.2, gain: 0.032, parts: [1, 2.76], vary: 0.03 });
    S.thump(t + 0.08, { f0: 190, f1: 95, dur: 0.07, gain: 0.08, air: 0 });
    S.burst(t + 0.08, { dur: 0.05, f: 900, q: 1, gain: 0.045, air: 0.1 });
  },
  // temper: one blow of the hammer, the piece glowing, and a brighter ring as it takes the step (forge is the two blows
  // of making something new)
  temper(S, t) {
    S.burst(t, { dur: 0.03, f: 5000, type: 'highpass', gain: 0.14 });
    S.ring(t, { f: 1568, dur: 0.45, gain: 0.045, parts: [1, 2.41, 3.9] });
    S.thump(t, { f0: 180, f1: 90, dur: 0.06, gain: 0.12 });
    S.fire(t + 0.06, { dur: 0.35, f0: 400, fp: 1600, f1: 800, gain: 0.045, attack: 0.08 });
    S.ring(t + 0.14, { f: 2093, dur: 0.4, gain: 0.025, parts: [1, 1.5, 2.01] });
  },
  // the forge: the hammer on the anvil twice, and the piece glowing
  forge(S, t) {
    for (const [d, f] of [[0, 1480], [0.16, 1520]]) { S.burst(t + d, { dur: 0.03, f: 5000, type: 'highpass', gain: 0.16 }); S.ring(t + d, { f, dur: 0.5, gain: 0.05, parts: [1, 2.41, 3.9] }); S.thump(t + d, { f0: 180, f1: 90, dur: 0.06, gain: 0.14 }); }
    S.fire(t + 0.2, { dur: 0.45, f0: 400, fp: 1800, f1: 900, gain: 0.06, attack: 0.1 });
    S.ring(t + 0.3, { f: 1568, dur: 0.6, gain: 0.035, parts: [1, 1.5, 2.01] });
  },
  // a piece broken down for its parts
  salvage(S, t) { S.burst(t, { dur: 0.03, f: 4000, type: 'highpass', gain: 0.2 }); S.ring(t, { f: 900, dur: 0.3, gain: 0.04, parts: [1, 2.41, 3.87] }); S.debris(t + 0.03, 6, 0.2, 1500, 4000, 0.05); S.thump(t, { f0: 140, f1: 60, dur: 0.12, gain: 0.16 }); },
  // resting at the fire: a log settling (one breath of flame) and a warm low chord
  rest(S, t) {
    S.burst(t, { dur: 0.05, f: 500, q: 1, gain: 0.08 });
    S.fire(t, { dur: 1.2, f0: 200, fp: 1200, f1: 400, gain: 0.1, attack: 0.25, peak: 0.35, hold: 0.4, lick: 3 });
    [-12, -5, 0, 4].forEach((n, i) => S.pluck(t + 0.1 + i * 0.09, { f: sfxNote(392, n), gain: 0.05, dur: 1.2 }));
  },
  // the campfire on its own: a slow breath of flame, one body
  campFire(S, t) { S.fire(t, { dur: 1.6, f0: 180, fp: 900, f1: 300, gain: 0.08, attack: 0.5, peak: 0.45, hold: 0.55, lick: 2.5 }); },
  // the smith's sledge on the anvil, out in the street: a bright ring and a click, quiet
  anvil(S, t) { S.burst(t, { dur: 0.02, f: 5000, type: 'highpass', gain: 0.05 }); S.ring(t, { f: 1480, dur: 0.5, gain: 0.03, parts: [1, 2.41, 3.9], vary: 0.01 }); },

  // ---------------------------------------------------------------- not heard at present (kept as they were)
  pages(S, t) { for (let i = 0; i < 6; i++) S.noise(t + i * 0.05, 0.06, { filter: 'bandpass', f0: 2400 + i * 300, gain: 0.07 }); S.tone(t, 0.5, { type: 'sine', f0: 1568, f1: 2093, gain: 0.04, attack: 0.1 }); },
  star(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 2093, f1: 1568, gain: 0.06 }); S.noise(t, 0.14, { filter: 'highpass', f0: 5000, f1: 2500, gain: 0.07 }); },
  wishFall(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 110, f1: 55, gain: 0.35 }); for (const [i, f] of [[0, 784], [1, 1047], [2, 1319], [3, 1568]]) S.tone(t + i * 0.03, 1.1, { type: 'sine', f0: f, gain: 0.06 }); S.noise(t, 1.2, { filter: 'highpass', f0: 4000, f1: 9000, gain: 0.08, attack: 0.05 }); },

  // ---------------------------------------------------------------- monsters (v0.56.0 monster pass)
  // Each monster's sounds are made of the shaped parts too: a blow lands as a burst transient and a thump body at
  // full level on t (with debris for stone and ice), a wing beat is an air cut, a bite or claw is a burst and a short
  // scrape, ice rings in shards, and a roar keeps its low sawtooth and noise voice over a body. Wind-ups still fade
  // in. The beasts kept here are the first ones; the rest define their own in their files (js/foes, js/golem.js,
  // js/shellbeast.js, js/act2.js). No monster's blow is louder than the party's biggest (sbPlant, storm, rtCrash).
  // the golem: each wind-up its own, all low and stony
  gWind(S, t) {
    S.scrape(t, { dur: 0.42, f0: 200, f1: 520, q: 2.5, gain: 0.16, flutter: 22, peak: 0.85 });
    S.noise(t, 0.4, { filter: 'lowpass', f0: 240, f1: 900, gain: 0.24, attack: 0.25 });
    S.tone(t, 0.42, { type: 'sawtooth', f0: 55, f1: 82, gain: 0.07, attack: 0.3 });
  },
  gFlash(S, t) {
    S.scrape(t, { dur: 0.3, f0: 260, f1: 600, q: 2, gain: 0.1, flutter: 26, peak: 0.85 });
    S.noise(t, 0.3, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.2, attack: 0.18 });
    // the chime of the blue flash, on the flash itself
    S.ring(t + 0.32, { f: 1320, dur: 0.6, gain: 0.07, parts: [1, 1.5, 2.01, 3], vary: 0.005 });
    S.burst(t + 0.32, { dur: 0.02, f: 6000, type: 'highpass', gain: 0.06, air: 0 });
  },
  gRumble(S, t) {
    S.noise(t, 0.6, { filter: 'lowpass', f0: 120, f1: 320, gain: 0.36, attack: 0.3 });
    S.tone(t, 0.6, { type: 'sine', f0: 48, f1: 36, gain: 0.22, attack: 0.3 });
    S.scrape(t, { dur: 0.6, f0: 160, f1: 300, q: 2, gain: 0.12, flutter: 16, peak: 0.7 });
    S.debris(t + 0.3, 3, 0.3, 900, 1800, 0.025);
  },
  gWhoosh(S, t) { S.swish(t, { dur: 0.2, f0: 200, fp: 900, f1: 300, q: 0.9, gain: 0.24, peak: 0.6, pan: 0.3, air: 0.3 }); },
  gPound(S, t) {
    S.burst(t, { dur: 0.03, f: 3500, type: 'highpass', gain: 0.2 });
    S.burst(t, { dur: 0.4, f: 900, f1: 80, type: 'lowpass', gain: 0.42 });
    S.thump(t, { f0: 75, f1: 28, dur: 0.4, gain: 0.48 });
    S.debris(t + 0.03, 6, 0.3, 800, 2400, 0.05);
  },
  // the Tusker: snorts, hooves, a squeal before the charge
  hoof(S, t) {
    S.burst(t, { dur: 0.07, f: 900, f1: 200, type: 'lowpass', gain: 0.22, air: 0.1 });
    S.thump(t, { f0: 140, f1: 70, dur: 0.07, gain: 0.16 });
    S.debris(t + 0.01, 2, 0.04, 1500, 2800, 0.025);
  },
  // (v0.25.0) the shell beast's own voice: a deep roar with a wet rattle in it; its jaws clapping shut;
  // its plates grinding and locking; its weight coming down
  sbRoar(S, t) {
    S.thump(t, { f0: 110, f1: 45, dur: 0.45, gain: 0.24 });
    S.tone(t, 0.9, { type: 'sawtooth', f0: 92, f1: 54, gain: 0.18, attack: 0.06 });
    S.tone(t + 0.05, 0.8, { type: 'square', f0: 61, f1: 38, gain: 0.1, attack: 0.1 });
    S.noise(t, 0.9, { filter: 'bandpass', f0: 380, f1: 160, q: 2.5, gain: 0.26, attack: 0.08 });
    S.scrape(t + 0.25, { dur: 0.55, f0: 1400, f1: 600, q: 3, gain: 0.07, flutter: 34, peak: 0.3 });
  },
  sbHiss(S, t) {
    S.burst(t, { dur: 0.05, f: 900, q: 1.2, gain: 0.12 });
    S.noise(t, 0.4, { filter: 'bandpass', f0: 700, f1: 300, q: 2.5, gain: 0.26, attack: 0.03 });
    S.tone(t, 0.35, { type: 'sawtooth', f0: 110, f1: 70, gain: 0.09, attack: 0.04 });
    S.scrape(t, { dur: 0.36, f0: 2600, f1: 1400, q: 2, gain: 0.04, flutter: 60, peak: 0.2 });
  },
  sbSnap(S, t) {
    S.burst(t, { dur: 0.03, f: 2400, type: 'highpass', gain: 0.22 });
    S.burst(t, { dur: 0.05, f: 1100, q: 2, gain: 0.16 });
    S.tone(t, 0.08, { type: 'square', f0: 240, f1: 80, gain: 0.1, attack: 0.002 });
    S.thump(t, { f0: 130, f1: 48, dur: 0.18, gain: 0.36 });
  },
  sbPlates(S, t) {
    for (let i = 0; i < 4; i++) {
      S.burst(t + i * 0.07, { dur: 0.06, f: 900 - i * 120, f1: 500, q: 4, gain: 0.14 });
      S.thump(t + i * 0.07, { f0: 160 - i * 14, f1: 90, dur: 0.08, gain: 0.14 });
      S.scrape(t + i * 0.07, { dur: 0.07, f0: 700 - i * 80, f1: 400, q: 3, gain: 0.05, flutter: 40, peak: 0.1 });
    }
    S.burst(t + 0.3, { dur: 0.04, f: 1800, q: 1.5, gain: 0.16 });
    S.thump(t + 0.3, { f0: 100, f1: 40, dur: 0.3, gain: 0.32 });
    S.debris(t + 0.32, 3, 0.1, 1000, 2000, 0.03);
  },
  sbSlam(S, t) {
    S.burst(t, { dur: 0.04, f: 3000, type: 'highpass', gain: 0.22 });
    S.thump(t, { f0: 95, f1: 24, dur: 0.6, gain: 0.5 });
    S.burst(t, { dur: 0.4, f: 700, f1: 90, type: 'lowpass', gain: 0.42 });
    S.burst(t + 0.02, { dur: 0.3, f: 1800, f1: 500, q: 1, gain: 0.12 });
    S.debris(t + 0.04, 7, 0.4, 800, 2400, 0.05);
  },
  tSnort(S, t) {
    S.burst(t, { dur: 0.03, f: 700, q: 1.5, gain: 0.16 });
    S.noise(t, 0.22, { filter: 'bandpass', f0: 500, f1: 260, q: 3, gain: 0.3, attack: 0.01 });
    S.scrape(t, { dur: 0.2, f0: 600, f1: 300, q: 3, gain: 0.06, flutter: 40, peak: 0.1 });
    S.burst(t + 0.24, { dur: 0.03, f: 600, q: 1.5, gain: 0.12 });
    S.noise(t + 0.24, 0.16, { filter: 'bandpass', f0: 420, f1: 220, q: 3, gain: 0.26, attack: 0.01 });
  },
  tSquealC(S, t) {
    S.tone(t, 0.3, { type: 'sawtooth', f0: 600, f1: 900, gain: 0.07, attack: 0.05 });
    S.scrape(t, { dur: 0.3, f0: 1200, f1: 1800, q: 4, gain: 0.04, flutter: 50, peak: 0.6 });
    S.noise(t + 0.3, 0.32, { filter: 'lowpass', f0: 300, f1: 700, gain: 0.22, attack: 0.1 });
    for (let i = 0; i < 4; i++) {
      S.burst(t + 0.32 + i * 0.075, { dur: 0.05, f: 700, f1: 200, type: 'lowpass', gain: 0.22, air: 0.1 });
      S.thump(t + 0.32 + i * 0.075, { f0: 120, f1: 60, dur: 0.06, gain: 0.14 });
    }
  },
  tFlash(S, t) {
    S.tone(t, 0.36, { type: 'sawtooth', f0: 300, f1: 760, gain: 0.07, attack: 0.1 });
    S.ring(t + 0.36, { f: 1320, dur: 0.6, gain: 0.08, parts: [1, 1.5, 2.01, 3], vary: 0.005 });
    S.burst(t + 0.36, { dur: 0.02, f: 6000, type: 'highpass', gain: 0.06, air: 0 });
  },
  // the Duskwing: wing beats, a rasping screech, a falling whistle on the dive
  dFlap(S, t) {
    S.swish(t, { dur: 0.16, f0: 180, fp: 650, f1: 170, q: 0.7, gain: 0.22, peak: 0.35, pan: 0.2, air: 0.2 });
    S.thump(t + 0.04, { f0: 90, f1: 50, dur: 0.1, gain: 0.1 });
  },
  dScreech(S, t) {
    S.tone(t, 0.26, { type: 'sawtooth', f0: 1400, f1: 900, gain: 0.055, air: 0.4 });
    S.noise(t, 0.26, { filter: 'bandpass', f0: 2600, f1: 1800, q: 4, gain: 0.1, air: 0.4 });
    S.scrape(t, { dur: 0.26, f0: 2200, f1: 1500, q: 3, gain: 0.06, flutter: 90, peak: 0.15 });
  },
  dDive(S, t) {
    S.swish(t, { dur: 0.2, f0: 200, fp: 600, f1: 180, q: 0.7, gain: 0.2, peak: 0.35, pan: 0.2 });
    S.tone(t + 0.22, 0.4, { type: 'sine', f0: 2200, f1: 600, gain: 0.07, attack: 0.05 });
    S.swish(t + 0.22, { dur: 0.4, f0: 3000, fp: 2200, f1: 700, q: 1.8, gain: 0.1, peak: 0.3, pan: 0.6 });
  },
};
