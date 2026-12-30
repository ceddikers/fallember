'use strict';
// (v0.27.0) The healer's bell on real instruments: tubular bells from the music library (music/packs, played by
// js/score.js), so her songs sound like a rhythm game and not a beep (the user: "can you create the bell sounds
// using the music library so its like an actual rhythm game?"). Each note of a call, and each answer as it is
// pressed, rings the bell at its own pitch; a soft glockenspiel doubles a clean answer an octave up. Until the
// samples are in (or if they can't load) the synthesised bell in js/sfx.js stands in.

SONGS.healBells = {
  title: 'BELLS', name: "Celestia's bell", bpm: 120, barLen: 16, loop: 0, once: true, whole: true,
  sections: [{ name: 'B', bars: 1, build: () => [
    { t: 0, inst: 'gmtubes', m: 74, len: 4, v: 0.5, swell: 0, o: {} },
    { t: 4, inst: 'glock', m: 86, len: 4, v: 0.3, swell: 0, o: {} },
  ] }],
};

const Chimes = {
  H: null, P: null, loading: false, ok: false,
  // load the bells (once a fight with her in it begins)
  want() {
    if (this.ok || this.loading || typeof Score === 'undefined' || Score.failed || !Sfx.ac) return;
    this.loading = true;
    Score.need('healBells').then(() => { this.ok = true; }).catch(() => {}).finally(() => { this.loading = false; });
  },
  bus() {
    const ac = Sfx.ac;
    // (v0.32.0) through its own volume, so the Sound level turns her chimes down too
    if (!this.H || this.H.ac !== ac) { this.vol = ac.createGain(); this.vol.connect(ac.destination); this.H = Score.makeHall(ac, this.vol); this.P = Score.makeBus(this.H, 2.6); }
    this.vol.gain.value = Settings.sfxVol / 10;
    return this.P;
  },
  // ring a note (MIDI) after delay seconds; clean adds the glockenspiel's sparkle
  ring(m, delay = 0, clean = false) {
    if (!Sfx.ac || !Settings.sound) return;
    if (!this.ok) { this.want(); Sfx.play('bellHit', delay, 1 + ((m || 74) % 4)); return; }
    const P = this.bus(), t = Sfx.ac.currentTime + Math.max(0, delay);
    Score.note(P, { inst: 'gmtubes', m, len: 6, v: 0.85, swell: 0, o: { release: 1.6 } }, t, 0.25, 1);
    if (clean) Score.note(P, { inst: 'glock', m: m + 12, len: 3, v: 0.45, swell: 0, o: {} }, t + 0.01, 0.25, 1);
  },
};
