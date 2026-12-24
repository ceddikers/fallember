'use strict';
// Each row is [blow index, transient in the recording, slice start, slice end].
// Split double hits, the delayed thrust and the lantern answers so hit stops,
// variable rhythms, slower speeds and an interrupted chain keep their timing.
const AbilityAudio = {
  enabled: true, buffers: new Map(), voices: new Set(),
  cues: {
    quickSlash:  [[0, .12]],
    risingEmber: [[0, .14, 0, .48], [1, .64, .45]],
    frostLance:  [[-1, .42]],
    stormLattice:[[-1, .29]],
    feint:       [[0, .6, 0, .35], [0, .6, .42]],
    coup:        [[1, .04, 0, .96], [-1, 1.24, 1.06]],
    pinShot:     [[0, .19]],
    galeShot:    [[0, .84]],
    mendLight:   [[0, .065, 0, .27], [1, .315, .27, .52], [2, .565, .52, .77], [-1, 1.02, .77]],
    dazzle:      [[-1, .09]],
  },
  prepare(ac) {
    if (typeof ABILITY_CLIPS === 'undefined') return;
    this.ready = Promise.all(Object.entries(ABILITY_CLIPS).map(async ([id, encoded]) => {
      try {
        const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
        this.buffers.set(id, await ac.decodeAudioData(bytes.buffer));
      } catch (err) { console.warn('Using the original sounds for ' + id, err); }
    }));
  },
  stop() {
    for (const node of this.voices) node.stop();
    this.voices.clear();
  },
  update(a, t, due) {
    const rows = this.cues[a.id], buffer = this.buffers.get(a.id);
    if (!rows || !buffer || !Sfx.ac || !Settings.sound || !this.enabled) return;
    const pace = fightPace();
    rows.forEach(([index, hit, from = 0, to = buffer.duration], j) => {
      const i = index < 0 ? a.blows.length - 1 : index;
      const b = a.blows[i];
      if (!b || (a.done && i >= a.bi)) return;
      // The final lunge slows down separately from the preceding flurry.
      const rate = a.id === 'coup' && index < 0 ? View.rate(t) : pace;
      const at = b.L - (hit - from) * rate / pace;
      if (!due('clip' + j, at) || t > b.L + .1) return;
      this.play(buffer, Math.max(0, at - t) / rate, from, to, pace);
    });
  },
  play(buffer, delay, from, to, pace) {
    const ac = Sfx.ac, node = ac.createBufferSource(), level = ac.createGain();
    const start = ac.currentTime + delay, end = start + (to - from) / pace;
    node.buffer = buffer;
    node.playbackRate.value = pace;
    node.connect(level);
    level.connect(Sfx.out);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(1, start + .003);
    level.gain.setValueAtTime(1, end - .014);
    level.gain.linearRampToValueAtTime(0, end);
    node.onended = () => this.voices.delete(node);
    this.voices.add(node);
    node.start(start, from, to - from);
  },
};
