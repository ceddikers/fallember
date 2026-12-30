'use strict';
// Single-attack practice. Recreate the encounter, including its RNG, for every attempt.
const YardDrill = {
  entry: { label: 'Attack practice', drill: true, act() { Sfx.play('ui'); Town.open('drillFoe'); } },
  moves(k) {
    // These kits require a partner, workshop or board. Offer a full fight on defeat.
    if (['spwork', 'admiralred', 'fair', 'foul', 'bwtallOld', 'lodger', 'outhorse'].includes(k) || KITS[k].ldgPiece) return [];
    return (KITS[k].moves || []).filter(id => MOVES[id] && MOVES[id].name && !MOVES[id].cwMove &&
      !['gblPull', 'trCharge', 'rmCharge'].includes(id) &&
      MOVES[id].blows.some(b => b.input === 'guard'));
  },
  rows(mode) {
    if (mode === 'drillFoe') return Array.from(new Set(['golem', ...bookKinds()])).filter(k => this.moves(k).length)
      .map(foe => ({ drill: true, label: foeLabel(foe), foe, act: () => {
        Sfx.play('ui'); this.foe = foe; Town.open('drillMove');
      }}));
    const foe = this.foe;
    return this.moves(foe).map(move => ({ drill: true, label: MOVES[move].name, foe, move,
      act: () => { Sfx.play('ui'); this.start(foe, move); } }));
  },
  definition(kind, move) {
    const def = { name: KITS[kind].name, field: 'yard', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
      enemies: [{ kind, x: 452, y: FIGHT_Y }] };
    // The shared sword and Yew's throw need all three partners on the stage.
    if (typeof YGT_ALL !== 'undefined' && YGT_ALL.includes(kind)) def.enemies = placeEnemies(ACTS[17].enc.boss[0].kinds);
    if (kind === 'strangerlast' && (move === 'slzHum' || SLZ_3P[move])) def.slzP = 3;
    return withParty(def, partyOf().slice(0, PARTY_MAX).map(kind => ({ kind })));
  },
  start(foe, move, afterLoss = false) {
    this.foe = foe; this.move = move; this.round = this.best = 0;
    this.saved = { run: Run.s, fight: App.fight, story: Bank.story, auto: App.auto, afterLoss };
    Run.s = null; Bank.story = JSON.parse(JSON.stringify(Bank.story));
    App.fight = 'drill'; App.runKind = null; App.auto = false;
    FIGHTS.drill = this.definition(foe, move);
    Stage.use('yard'); this.retry();
  },
  retry() {
    const F = App.F = makeFight(FIGHTS.drill, { seed: 73, windows: Settings.windows,
      hold: Math.max(0, Settings.offset) / 1000, readT: readTime() });
    F.drill = { round: ++this.round };
    F.pouch = pouchFill(F.mods);
    App.acc = App.overAt = 0; App.screen = 'fight'; LevelShow.on = false;
    View.reset(F); Fx.clear(); Menu.reset();
    F.turn = F.living('enemy').find(u => u.kind === this.foe);
    fightStart(F, F.turn, this.move, F.living('hero')[0]);
    F.drill.attack = F.act;
  },
  update(F, t) {
    const d = F.drill;
    if (!F.act || F.act !== d.attack || F.over) {
      if (!d.next) {
        d.next = F.t + 1.8;
        this.best = Math.max(this.best, F.stats.clean);
        F.phase = 'gap'; F.gapT = Infinity; F.over = null; F.act = null;
      }
      if (F.t >= d.next) return this.retry();
    }
    View.update(t); render(t);
  },
  draw(F) {
    const d = F.drill, s = F.stats, presses = fightPresses(d.attack), last = presses.filter(b => b.grade).pop();
    const timing = !last ? 'Space: block  ·  Shift: dodge' : last.d == null ? 'Missed' :
      Math.abs(last.d) < 0.0005 ? 'On time' : Math.round(Math.abs(last.d) * 1000) + (last.d < 0 ? ' ms early' : ' ms late');
    uiSlab(184, 3, 445, 21);
    uiText('TRY ' + d.round + '   ' + (d.next ? 'AGAIN IN ' + Math.ceil(d.next - F.t) : 'BEST ' + this.best), 195, 16, { color: HY.hot[2] });
    uiText(s.clean + ' clean / ' + s.good + ' good / ' + presses.length + ' total', 310, 16, { color: HY.cream });
    uiText(keyWords(timing), 611, 16, { align: 'right', color: last ? GRADE_COL[last.grade] : HY.dim });
  },
  exit() {
    Sfx.play('uiBack');
    if (this.saved?.afterLoss) { this.end(); return Town.home(); }
    Town.open('drillMove', true);
  },
  end() {
    if (!this.saved) return;
    Run.s = this.saved.run; Bank.story = this.saved.story; App.fight = this.saved.fight;
    App.auto = this.saved.auto; App.autoAt = null;
    delete FIGHTS.drill; this.saved = null;
  },
};
{
  const save = Bank.save;
  Bank.save = function () { if (!YardDrill.saved) return save.apply(this, arguments); };
  for (const screen of [Town, Title]) {
    const open = screen.open;
    screen.open = function () { YardDrill.end(); return open.apply(this, arguments); };
  }
}
