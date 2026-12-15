'use strict';
// (2026-12-15) A run is saved as it goes. The user: "can we make it so that if you close the game during the map area it
// saves your progress, and if you quit mid fight it restarts you at that fight from where you quit?"
//
// Until now only the town was saved: closing the game on the road lost the whole run. Now the run is saved at every stop:
//   map     on the map, choosing where to go
//   enter   stepping onto a stop, before anything there happens. Opened again on this, the same stop starts over: a fight
//           from its first turn (the same foes: the run's dice are saved too), a shop with the same wares, an event from
//           its start
//   reward  the spoils of a fight won, so a fight already won is never fought twice
// Each save keeps the town's save as it was at that moment beside it, and opening the game on a run puts that back first.
// Whatever happened after the last save (a bottle drunk in the fight, a level gained) is undone with the rest, so a stop
// can't be played twice for twice the spoils. A save in the middle of a fight's turns isn't kept: the fight engine holds far
// too much at any instant, and starting the fight over is what the user asked for.
// When the run ends (won, fallen or gone home) its save is removed. One run save per slot (js/slots.js).

const RunSave = {
  keyOf: n => (typeof Slots !== 'undefined' ? Slots.keyOf(n) : 'hyuugame.bank') + '.run',
  key() { return this.keyOf(typeof Slots !== 'undefined' ? Slots.cur() : 1); },
  read(n) { try { const d = JSON.parse(localStorage.getItem(n != null ? this.keyOf(n) : this.key()) || 'null'); return d && d.s && d.bank ? d : null; } catch (e) { return null; } },
  has() { return !!this.read(); },
  clear(n) { if (!Store.canWrite) return; try { localStorage.removeItem(n != null ? this.keyOf(n) : this.key()); } catch (e) { /* none */ } },

  // the run as it is now, with where it stands (at: { kind, node, reward })
  write(at) {
    const s = Run.s;
    if (!Store.canWrite || !s || s.result || App.runKind === 'lesson') return;
    try {
      const run = Object.assign({}, s, { r: s.r && s.r.state ? s.r.state() : 0 });
      localStorage.setItem(this.key(), JSON.stringify({ v: VERSION, when: Date.now(), area: App.area || 1, seed: App.seed, at, s: run, bank: Bank.data() }));
      this.shownAt = App.wall;
    } catch (e) { /* no storage */ }
  },

  // (2026-12-15) The user picked "a small ember that glows in a corner for a moment whenever the run saves". It lights in the
  // top right of the run's screens a moment after a save (once the screen has settled), holds, and fades.
  shownAt: -1e9,
  MARK: { wait: 0.45, in: 0.25, hold: 1.5, out: 0.6 },
  drawMark(g) {
    const M = this.MARK, age = App.wall - this.shownAt - M.wait, end = M.in + M.hold + M.out;
    if (age < 0 || age > end || App.screen !== 'run') return;
    const a = age < M.in ? age / M.in : age > M.in + M.hold ? 1 - (age - M.in - M.hold) / M.out : 1;
    const x = AW - 16, y = 7, sway = Math.round(Math.sin(App.wall * 9) * 0.8), lick = Math.sin(App.wall * 13) > 0.3 ? 1 : 0;
    g.save(); g.globalAlpha = clamp(a, 0, 1);
    // the ember: a deep red edge, orange body, yellow heart and a white core; the tip sways
    const px = (dx, dy, w, h, c) => uiBox(x + dx, y + dy, w, h, c);
    // a soft round glow round it while it is lit (three overlapping bands, so its corners fall away)
    g.globalAlpha = clamp(a, 0, 1) * (0.07 + 0.025 * Math.sin(App.wall * 7));
    px(-2, 4, 11, 5, '#ff9a3a'); px(-1, 2, 9, 9, '#ff9a3a'); px(1, 0, 5, 12, '#ff9a3a'); px(0, 1, 7, 10, '#ff9a3a');
    g.globalAlpha = clamp(a, 0, 1);
    px(1, 3, 5, 7, '#7a1e0c'); px(0, 5, 7, 4, '#7a1e0c'); px(2 + sway, 1 - lick, 3, 3, '#7a1e0c');
    px(2, 4, 3, 5, '#ff8a2a'); px(1, 6, 5, 2, '#ff8a2a'); px(3 + sway, 2 - lick, 1, 3, '#ff8a2a');
    px(2, 6, 3, 2, '#ffd27a'); px(3, 5, 1, 1, '#ffd27a');
    px(3, 7, 1, 1, '#fff3d6');
    uiText('SAVED', x - 4, y + 8, { color: '#ffd27a', align: 'right', track: 1 });
    g.restore();
  },

  // before the town's save is read: the one kept with the run is the one that matches it
  bankBack() {
    const d = this.read();
    if (!d || !Store.canWrite) return;
    try { localStorage.setItem(Bank.key, JSON.stringify(d.bank)); } catch (e) { /* none */ }
  },

  // back onto the road where it was left
  resume() {
    const d = this.read(); if (!d) return false;
    const s = d.s; s.r = makeRng(s.r >>> 0);
    Run.s = s; App.area = d.area || 1; App.seed = d.seed; App.runKind = null;
    const at = d.at || { kind: 'map' }, n = at.node && s.map.nodes[at.node];
    if (at.kind === 'reward' && at.reward) { RunUI.reward = at.reward; RunUI.open('reward'); return true; }
    RunUI.open('map');
    if (at.kind === 'enter' && n) Run.enter(n);
    return true;
  },
};

// the saves themselves
{
  const enter0 = Run.enter;
  Run.enter = function (n) { RunSave.write({ kind: 'enter', node: n.id }); return enter0.apply(this, arguments); };
  const end0 = Run.endRun;
  Run.endRun = function () { const r = end0.apply(this, arguments); RunSave.clear(); return r; };
  const open0 = RunUI.open;
  RunUI.open = function (mode) {
    const r = open0.apply(this, arguments);
    if (Run.s && !Run.s.result) {
      if (this.mode === 'map') RunSave.write({ kind: 'map' });
      else if (this.mode === 'reward' && this.reward) { try { RunSave.write({ kind: 'reward', reward: JSON.parse(JSON.stringify(this.reward)) }); } catch (e) { /* a reward that can't be written keeps the save before it */ } }
    }
    return r;
  };
  // the save marker, drawn last on the interface's sheet
  const uiEnd0 = uiEnd;
  uiEnd = function (ctx) { if (ctx === App.ctx && UI.g) RunSave.drawMark(UI.g); return uiEnd0.apply(this, arguments); };
  // the town's save, put back to match the run before it is read
  const load0 = Bank.load;
  Bank.load = function () { RunSave.bankBack(); return load0.apply(this, arguments); };
  // Continue (or a slot just chosen) goes back onto the road
  const start0 = Title.start;
  Title.start = function () { if (RunSave.has() && Bank.story.intro) { Sfx.play('ui'); if (RunSave.resume()) return; } return start0.apply(this, arguments); };
  // a slot wiped or deleted takes its run with it; a slot's card says it is on the road
  if (typeof Slots !== 'undefined') {
    const use0 = Slots.use, rm0 = Slots.remove, info0 = Slots.info;
    Slots.use = function (n, fresh) { if (fresh) RunSave.clear(n); return use0.apply(this, arguments); };
    Slots.remove = function (n) { RunSave.clear(n); return rm0.apply(this, arguments); };
    Slots.info = function (n) {
      const I = info0.apply(this, arguments), d = I && RunSave.read(n);
      if (d && typeof actLabel === 'function') I.where = 'On the road · ' + actLabel(d.s).replace('AREA', 'Area').replace('ACT', 'Act');
      return I;
    };
  }
}
