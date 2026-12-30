// Pause the road on its actual checkpoint. Loading the title from disk
// restores both the run and the matching town, discarding transient battle state.
'use strict';
const RoadPause = {
  available() {
    if (!Run.s || Run.s.result || Run.s.practice || Arena.on || Arena.own) return false;
    if (App.screen === 'fight') return !!App.runKind && App.runKind !== 'lesson' && !App.F.over;
    return App.screen === 'run' || App.screen === 'cutscene';
  },
  exactMap() {
    return App.screen === 'run' && RunUI.mode === 'map' && !RunUI.travel;
  },
  hint() {
    if (this.failed && UIA.now() < this.until) return this.failed;
    return 'Return to the title screen. The next message shows where Continue resumes.';
  },
  checkpoint() {
    const d = RunSave.read();
    if (!d || d.s.seed !== Run.s.seed || !d.bank.story?.intro || d.s.result || !d.s.map?.nodes) return null;
    const at = d.at, node = d.s.map.nodes[at?.node];
    if (at?.kind === 'map') return 'Continue returns to the map.';
    if (at?.kind === 'reward' && at.reward) return at.after ?
      'Continue replays the scene before the reward choice.' : 'Continue returns to the reward choice.';
    if (at?.kind !== 'enter' || !node) return null;
    if (['fight', 'elite', 'boss'].includes(node.type)) return 'Continue restarts this fight from the beginning.';
    return 'Continue restarts this stop. Choices and changes here will be undone.';
  },
  ask() {
    this.failed = '';
    if (!this.available()) return this.fail();
    // A map save can be retried after the player frees up storage. Never
    // replace a pre-fight snapshot with a partially played encounter.
    if (this.exactMap() && !RunSave.write({ kind: 'map' })) return this.fail();
    if (!Slots.ready()) return this.fail();
    const message = this.checkpoint();
    if (!message) return this.fail();
    Confirm.ask('Return to the title screen? ' + message, () => {
      if (!Slots.ready() || !this.available() || this.checkpoint() !== message) return this.fail();
      this.leave();
    });
  },
  leave() { location.reload(); },
  fail() { this.until = UIA.now() + 5; this.failed = 'Could not verify a save. Stay here and try again.'; Sfx.play('deny'); },
};

// A beat every 900 ms on the same real-time clock as key, pad and pointer
// timestamps. Raw error is the offset we want, regardless of the old one.
const TimingTest = {
  open: false, count: 8, period: 900, window: 315,
  start(now = performance.now()) {
    this.open = true;
    this.first = now + 1300;
    this.samples = [];
    this.lastBeat = -1;
    this.result = null;
    this.row = 0;
    this.lastTap = -Infinity;
  },
  close() { this.open = false; Sfx.play('uiBack'); },
  tap(ts) {
    const now = performance.now();
    if (!Number.isFinite(ts) || Math.abs(now - ts) > 2000) ts = now;
    const beat = Math.round((ts - this.first) / this.period);
    const delta = ts - this.first - beat * this.period;
    // Skipped beats are free. A double press cannot count for two samples.
    if (this.result || beat <= this.lastBeat || Math.abs(delta) > this.window || ts - this.lastTap < 360) return;
    this.lastBeat = beat;
    this.lastTap = ts;
    this.samples.push(delta);
    Sfx.play('uiMove');
    if (this.samples.length === this.count) {
      const sorted = this.samples.slice().sort((a, b) => a - b);
      const median = (sorted[3] + sorted[4]) / 2;
      const spread = sorted[5] - sorted[2];
      this.result = { offset: clamp(Math.round(median / 5) * 5, -150, 150), steady: spread <= 110 };
      this.row = this.result.steady ? 0 : 1;
    }
  },
  choose() {
    if (this.row === 2) return this.close();
    if (this.row === 1) return this.start();
    Settings.offset = this.result.offset;
    if (App.F) App.F.hold = Math.max(0, Settings.offset) / 1000;
    Store.save();
    this.open = false;
    Sfx.play('ui');
  },
  key(code, ts) {
    if (code === 'Escape' || code === 'Backspace' || DODGE_KEYS.has(code)) return this.close();
    if (ACT_KEYS.has(code)) {
      if (!this.result) return this.tap(ts);
      if (performance.now() - this.lastTap >= 350) this.choose();
      return;
    }
    if (!this.result) return;
    if (code === 'ArrowLeft' || code === 'ArrowUp') this.row = (this.row + 2) % 3;
    if (code === 'ArrowRight' || code === 'ArrowDown' || code === 'Tab') this.row = (this.row + 1) % 3;
  },
  hit(x, y) {
    if (!this.result || y < 234 || y >= 256 || x < 170 || x >= 470) return -1;
    return Math.floor((x - 170) / 100);
  },
  hover(x, y) {
    const i = this.hit(x, y);
    if (i >= 0) this.row = i;
  },
  click(x, y, button, ts) {
    if (button === 2 || (x >= 435 && x <= 488 && y >= 70 && y < 100)) return this.close();
    if (button !== 0) return;
    if (!this.result) return this.tap(ts);
    const i = this.hit(x, y);
    if (i >= 0 && performance.now() - this.lastTap >= 350) { this.row = i; this.choose(); }
  },
  ms(n) { return (n > 0 ? '+' : '') + n + ' ms'; },
  draw(now = performance.now()) {
    const center = (s, y, color = HY.body, track = 0) => uiText(s, 320, y, { color, track, align: 'center' });
    uiBox(0, 0, AW, AH, 'rgba(8,4,9,0.72)');
    uiPanel(142, 66, 356, 228, 'TIMING', { big: false });
    uiText(shownKey('ESC') + ' Back', 478, 86, { align: 'right', color: HY.dim });
    const n = this.samples.length;
    if (this.result) {
      const r = this.result;
      center('CURRENT   ' + this.ms(Settings.offset), 118, HY.dim, 1);
      center('SUGGESTED   ' + this.ms(r.offset), 144, HY.gold, 1);
      center(r.steady ? 'Based on the middle of the eight taps.' : 'The taps varied. Try again for a closer result.', 167);
      // Plot the eight raw taps, keeping the proposed new zero in gold.
      const x = ms => 320 + Math.round(ms * 0.42);
      uiBox(186, 195, 269, 1, HY.coal[3]);
      uiBox(x(r.offset) - 1, 186, 3, 19, HY.hot[1]);
      this.samples.forEach((v, i) => uiBox(x(v) - 1, 189 + i % 4 * 4, 3, 3, HY.cream));
      uiText('EARLY', 184, 216, { color: HY.dim });
      uiText('LATE', 456, 216, { align: 'right', color: HY.dim });
      ['Apply', 'Try again', 'Cancel'].forEach((s, i) => {
        uiRow(170 + 100 * i, 234, 98, 21, i === this.row, UIA.now());
        uiText(s, 218 + 100 * i, 248, { align: 'center', color: i === this.row ? '#ffffff' : HY.body });
      });
      center(shownKey('SPACE') + ' choose', 277, HY.dim);
      return;
    }
    center('Tap ' + shownKey('SPACE') + ' or click when the sparks meet.', 116);
    center(n + '  /  ' + this.count, 140, HY.gold, 1);
    const elapsed = now - this.first;
    const phase = elapsed < 0 ? elapsed : ((elapsed + 180) % this.period) - 180;
    const dist = Math.min(1, Math.abs(phase) / (this.period - 180));
    const bright = phase >= 0 && phase < 110;
    uiBox(189, 184, 263, 1, HY.coal[3]);
    for (const sign of [-1, 1]) {
      const px = 320 + sign * Math.round(130 * dist);
      for (let i = 0; i < 6; i++) uiBox(px + sign * i * 3 - 1, 183, 3, 3, HY.hot[Math.max(0, 2 - Math.floor(i / 2))]);
      for (let i = -4; i <= 4; i++) uiBox(px - 4 + Math.abs(i), 184 + i, 9 - 2 * Math.abs(i), 1, HY.gold);
      uiBox(px - 1, 183, 3, 3, '#ffffff');
      for (let i = 0; i < 4; i++) uiBox(316 + i, 184 + sign * (9 + i), 9 - 2 * i, 1, bright ? '#ffffff' : HY.hot[2]);
    }
    if (bright) uiBox(319, 179, 3, 11, '#ffffff');
    center(bright ? 'TAP' : elapsed < -750 ? 'GET READY' : '', 215, HY.cream, 1);
    for (let i = 0; i < this.count; i++) uiBox(241 + 20 * i, 232, 17, 3, i < n ? HY.gold : HY.coal[3]);
    const delta = Math.round(this.samples[n - 1] || 0);
    center(n ? !delta ? 'On time' : Math.abs(delta) + ' ms ' + (delta < 0 ? 'early' : 'late') : 'Tap with the rhythm. Skipped beats do not count.', 257, HY.body);
    center('Current offset   ' + this.ms(Settings.offset), 276, HY.dim);
  },
};
