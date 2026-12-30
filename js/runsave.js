'use strict';
// (2026-12-15) A run is saved as it goes. The user: "can we make it so that if you close the game during the map area it
// saves your progress, and if you quit mid fight it restarts you at that fight from where you quit?"
//
// Until now only the town was saved: closing the game on the road lost the whole run. Now the run is saved at every stop:
//   map     on the map, choosing where to go
//   enter   stepping onto a stop, before anything there happens. Opened again on this, the same stop starts over: a fight
//           from its first turn (the same foes: the run's dice are saved too), a shop with the same wares, an event from
//           its start
//   reward  the spoils of a fight won, plus any unfinished act boss scene
//   ending  the current chapter of a cleared area. The town has already been paid.
// Each save keeps the town's save as it was at that moment beside it, and opening the game on a run puts that back first.
// Whatever happened after the last save (a bottle drunk in the fight, a level gained) is undone with the rest, so a stop
// can't be played twice for twice the spoils. A save in the middle of a fight's turns isn't kept: the fight engine holds far
// too much at any instant, and starting the fight over is what the user asked for.
// A cleared area's last scene leaves only a replay checkpoint until the results open.
// One run save per slot (js/slots.js).

const RunSave = {
  keyOf: n => (typeof Slots !== 'undefined' ? Slots.keyOf(n) : 'hyuugame.bank') + '.run',
  key() { return this.keyOf(typeof Slots !== 'undefined' ? Slots.cur() : 1); },
  read(n) { try { const d = JSON.parse(localStorage.getItem(n != null ? this.keyOf(n) : this.key()) || 'null'); return d && d.s && d.bank ? d : null; } catch (e) { return null; } },
  has() { return !!this.read(); },
  store(d) {
    if (!Store.canWrite) return false;
    try { return Slots.write(this.key(), d == null ? null : JSON.stringify(d)); }
    catch (e) { return Slots.fail(this.key()); }
  },
  clear() { return this.store(null); },

  // A victory opens the reward page inside afterFight. Hooks can still add
  // gold, relics or a trade before the next frame, even during a chest reveal.
  // Keep the immediate save and refresh it only if that offer changed.
  finishReward(s, reward) {
    const slot = this.key();
    Promise.resolve().then(() => {
      if (Run.s !== s || RunUI.reward !== reward || this.key() !== slot || App.screen !== 'run' ||
          !['reward', 'chest'].includes(RunUI.mode)) return;
      const d = this.read();
      if (d?.at?.kind !== 'reward' || d.at.after || d.s.seed !== s.seed) return;
      if (d.s.gold !== s.gold || JSON.stringify(d.at.reward) !== JSON.stringify(reward))
        this.write({ kind: 'reward', reward });
    });
  },

  // An act boss can lead into a long scene before the reward page saves.
  // Let the other afterFight hooks finish adding gold and labelling the pact.
  bossAfter(id, reward) {
    const s = Run.s;
    if (!Store.canWrite || !s || s.result || !id || !reward) return;
    const slot = this.key();
    Promise.resolve().then(() => {
      if (Run.s !== s || RunUI.reward !== reward || App.screen !== 'cutscene' || this.key() !== slot) return;
      // The Deck normally attaches its deal when the reward page opens.
      const offer = Run.dlLast && Run.dlLast.out === reward.boons ? { ...reward, dlHow: Run.dlLast.how } : reward;
      const rival = id === 'rivalBowl' ? CUTSCENES.rivalBowl[0].rv2 : undefined;
      this.write({ kind: 'reward', reward: offer, after: id, rival, find: typeof BigFind !== 'undefined' && BigFind.next });
    });
  },

  // endRun has already committed the win. Only replay the unfinished scenes,
  // even when Continue starts partway through the last area's sequence.
  playEnding(id) {
    const s = this.endingRun = Run.s, slot = this.key();
    Cutscene.play(id, () => {
      if (this.endingRun !== s || Run.s !== s || this.key() !== slot) return;
      this.endingRun = null;
      this.clear();
      RunUI.open('over');
    });
  },
  chapter(id) {
    const s = this.endingRun;
    if (!Store.canWrite || !s || Run.s !== s || s.result !== 'won') return;
    const slot = this.key();
    Promise.resolve().then(() => {
      if (this.endingRun !== s || Run.s !== s || this.key() !== slot || Cutscene.id !== id) return;
      this.write({ kind: 'ending', after: id, find: typeof BigFind !== 'undefined' && BigFind.next });
    });
  },

  // the run as it is now, with where it stands (at: { kind, node, reward, after, find })
  write(at) {
    const s = Run.s;
    if (!Store.canWrite || !s || App.runKind === 'lesson') return;
    if (s.result && !(s.result === 'won' && at.kind === 'ending' && s === this.endingRun)) return;
    try {
      const run = Object.assign({}, s, { r: s.r && s.r.state ? s.r.state() : 0 });
      if (!this.store({ v: VERSION, when: Date.now(), area: App.area || 1, seed: App.seed, at, s: run, bank: Bank.data() })) return false;
      this.shownAt = App.wall;
      return true;
    } catch (e) { return Slots.fail(this.key()); }
  },

  // (2026-12-15) The user picked "a small ember that glows in a corner for a moment whenever the run saves". It lights in the
  // top right of the run's screens a moment after a save (once the screen has settled), holds, and fades.
  shownAt: -1e9,
  MARK: { wait: 0.45, in: 0.25, hold: 1.5, out: 0.6 },
  drawMark(g) {
    const M = this.MARK, age = App.wall - this.shownAt - M.wait, end = M.in + M.hold + M.out;
    if (age < 0 || age > end || App.screen !== 'run' || Slots.stale || Slots.errors.size) return;
    const a = age < M.in ? age / M.in : age > M.in + M.hold ? 1 - (age - M.in - M.hold) / M.out : 1;
    const x = AW - 16, y = 1, sway = Math.round(Math.sin(App.wall * 9) * 0.8), lick = Math.sin(App.wall * 13) > 0.3 ? 1 : 0;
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
    if (!d || !Store.canWrite || d.at?.kind === 'ending') return;
    Slots.write(Bank.key, JSON.stringify(d.bank));
  },

  // Older town saves didn't serialize gear numbers. Their camp copies did.
  // Match each copy to one piece, preferring the equipped ones and the same temper.
  // String IDs are temporary loans or newly found relics, never pieces from home.
  repairGear(s) {
    if (!Array.isArray(s.spareGear)) return;
    const party = [s, ...s.party], here = new Set(['hero', ...s.party.map(p => p.kind)]);
    const free = Bank.gear.filter(p => !Bank.wearer(p.uid) || here.has(Bank.wearer(p.uid)));
    function match(p) {
      if (!Number.isInteger(p.uid)) return true;
      const possible = free.filter(q => q.id === p.id);
      const piece = possible.find(q => q.uid === p.uid && q.lv === p.lv) ||
        possible.find(q => q.lv === p.lv) || possible.find(q => q.uid === p.uid) || possible[0];
      if (!piece) return false;
      p.uid = piece.uid; free.splice(free.indexOf(piece), 1);
      return true;
    }
    for (const member of party) member.gear = member.gear.filter(match);
    s.spareGear = s.spareGear.filter(match);
  },

  // back onto the road where it was left
  resume() {
    const d = this.read(); if (!d) return false;
    const s = d.s; s.r = makeRng(s.r >>> 0);
    if (!d.bank.uid) this.repairGear(s);
    Run.s = s; App.area = d.area || 1; App.seed = d.seed; App.runKind = null;
    const at = d.at || { kind: 'map' }, n = at.node && s.map.nodes[at.node];
    if (at.kind === 'ending' && at.after && s.result === 'won') {
      if (typeof BigFind !== 'undefined') BigFind.next = at.find || null;
      this.playEnding(at.after);
      return true;
    }
    if (at.kind === 'reward' && at.reward) {
      RunUI.reward = at.reward;
      // Older saves made inside a shop's swap screen did not include its
      // remaining stock. Keep supplies and the exit usable in those saves.
      if (at.reward.backTo === 'shop') RunUI.shop = [];
      if (at.after && typeof Cutscene !== 'undefined') {
        // Replay just the scene. The win, drops and next camp are already in s.
        if (typeof BigFind !== 'undefined') BigFind.next = at.find || null;
        if (at.after === 'rivalBowl' && at.rival) {
          CUTSCENES.rivalBowl = at.rival.scene === 'after' ? rv2AfterScene(true) : rv2BowlScene(s, true, at.rival.caught, at.rival.give);
        }
        if (at.after === 'rivalRest') CUTSCENES.rivalRest = rv3RestScene(s);
        Cutscene.play(at.after, () => { RunUI.open('reward'); Sfx.play('coin'); });
      } else RunUI.open('reward');
      return true;
    }
    RunUI.open('map');
    if (at.kind === 'enter' && n) Run.enter(n);
    return true;
  },
};

// the saves themselves
{
  const enter0 = Run.enter;
  Run.enter = function (n) { RunSave.write({ kind: 'enter', node: n.id }); return enter0.apply(this, arguments); };
  const after0 = Run.afterFight;
  Run.afterFight = function () {
    const previous = RunUI.reward, r = after0.apply(this, arguments);
    if (Store.canWrite && this.s && !this.s.result && RunUI.reward && RunUI.reward !== previous)
      RunSave.finishReward(this.s, RunUI.reward);
    return r;
  };
  const end0 = Run.endRun;
  Run.endRun = function () { const r = end0.apply(this, arguments); RunSave.clear(); return r; };
  const open0 = RunUI.open;
  RunUI.open = function (mode) {
    const r = open0.apply(this, arguments);
    if (Run.s && !Run.s.result) {
      if (this.mode === 'map') RunSave.write({ kind: 'map' });
      // Shop services reuse the reward UI. Keep the checkpoint at shop entry,
      // with the original wares, just as when buying a boon or a bottle.
      else if (this.mode === 'reward' && this.reward && this.reward.backTo !== 'shop') RunSave.write({ kind: 'reward', reward: this.reward });
    }
    return r;
  };
  // the save marker, drawn last on the interface's sheet
  const uiEnd0 = uiEnd;
  uiEnd = function (ctx) { if (ctx === App.ctx && UI.g) RunSave.drawMark(UI.g); return uiEnd0.apply(this, arguments); };
  // the town's save, put back to match the run before it is read
  const load0 = Bank.load;
  Bank.load = function () { Slots.watch(); RunSave.bankBack(); return load0.apply(this, arguments); };
  // Continue (or a slot just chosen) goes back onto the road
  const start0 = Title.start;
  Title.start = function () { if (Slots.stale) return Slots.reload(); if (RunSave.has() && Bank.story.intro) { Sfx.play('ui'); if (RunSave.resume()) return; } return start0.apply(this, arguments); };
  // A slot's card says it is on the road.
  if (typeof Slots !== 'undefined') {
    const info0 = Slots.info;
    Slots.info = function (n) {
      const I = info0.apply(this, arguments), d = I && RunSave.read(n);
      if (d?.at?.kind === 'ending') I.where = 'Area ' + d.area + ' cleared · Story';
      else if (d && typeof actLabel === 'function') I.where = 'On the road · ' + actLabel(d.s).replace('AREA', 'Area').replace('ACT', 'Act');
      return I;
    };
  }
}
