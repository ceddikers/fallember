'use strict';
// Which song plays where (v0.22.0; every screen has its song since v0.23.0, docs/plan/09-music.md). The songs are
// composed note by note in js/songs/*.js and played on recorded instruments by js/score.js, Gravecaller's engine.
// Music has its own switch (Settings.music, Options and the N key), apart from the sound effects. Nothing sounds
// before the first key or click, as with every sound (Sfx.start).
SCORE.level = 0.32;  // under the sound effects, which carry the timing
SCORE.bust = '?v=' + VERSION;   // (v0.24.0) retuned samples reach players who have the old packs cached

const Music = {
  out: null, ac: null, preloading: false,

  // The song for what is on screen now, or null for quiet.
  pick() {
    const s = App.screen;
    if (s === 'title' || s === 'cutscene') return 'title';          // the opening rides on the main theme
    if (s === 'town') return 'street';
    if (s === 'run') return this.stop();
    if (s !== 'fight' || !App.F) return null;
    const F = App.F;
    if (F.over === 'won') return 'won';
    if (F.over === 'lost') return 'fallen';
    // (v0.25.0) the shell beast has its own theme, and its second from half health (when Deepwake comes)
    if (F.units.some(u => u.kind === 'shellbeast')) return this.turned(F) ? 'boss-shell-2' : 'boss-shell';
    if (App.runKind === 'boss') return this.turned(F) ? 'boss-2' : 'boss';
    return 'fight';
  },
  // (v0.24.0) the run's map plays the road; each stop on it has its own song, and an opened chest its jingle
  stop() {
    const m = RunUI.mode;
    if (m === 'over') return null;
    if (m === 'shop' || m === 'rest' || m === 'event') return m;
    if (m === 'reward' && RunUI.reward && RunUI.reward.title === 'TREASURE') return 'treasure';
    return 'road';
  },
  // A boss fight has turned (FFXIV's phase change) once an enemy has fallen or the enemies are down to half
  turned(F) {
    const foes = F.units.filter(u => u.side === 'enemy');
    let hp = 0, max = 0; for (const u of foes) { hp += Math.max(0, u.hp); max += u.hpMax; }
    return foes.some(u => u.down) || hp <= max / 2;
  },
  // What may come next from each song, loaded ahead so a fight never starts in silence
  NEXT: { title: ['street'], street: ['road', 'fight'], road: ['fight', 'won', 'fallen', 'boss', 'boss-shell', 'shop', 'rest', 'event', 'treasure'], fight: ['won', 'fallen', 'road'], boss: ['boss-2', 'won', 'fallen'], 'boss-2': ['won', 'fallen'], 'boss-shell': ['boss-shell-2', 'won', 'fallen'], 'boss-shell-2': ['won', 'fallen'],
    shop: ['road'], rest: ['road'], event: ['road', 'fight'], treasure: ['road'] },

  // Each frame: what should play, then lay the next notes
  update() {
    const ac = Sfx.ac; if (!ac) return;
    if (this.ac !== ac) { this.ac = ac; this.out = ac.createGain(); this.out.connect(ac.destination); }
    this.out.gain.setTargetAtTime(Settings.music ? Settings.musicVol / 10 : 0, ac.currentTime, 0.15);          // (v0.32.0: volume)
    if (Sfx.out) Sfx.out.gain.setTargetAtTime(0.55 * Settings.sfxVol / 10, ac.currentTime, 0.05);
    const id = Settings.music && !Score.failed ? this.pick() : null;
    Score.want(SONGS[id] ? id : null, ac, this.out);
    Score.update();
    if (id && Score.ready(id) && !Score.loading && !this.preloading) {
      const more = (this.NEXT[id] || []).filter(k => SONGS[k] && !Score.ready(k));
      if (more.length) { this.preloading = true; Score.need(more[0]).catch(() => {}).finally(() => { this.preloading = false; }); }
    }
  },
};
