// node tools/audit.js tools/audit/yard.js "" 1
// Run in an isolated tab. The engine can exercise all fights without generating
// a field for each of them. Render the actual result cards for mouse checks.
async (S, N, A) => {
  if (Store.canWrite || !Array.isArray(window.__errs) || N !== 1) throw Error('Use one disposable audit tab');
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const shots = [];
  const capture = name => {
    uiClearTargets(); uikitFrameStart(); renderRun(); uikitFrameEnd();
    if (A.shots) shots.push(AU.shot('yard-' + name, 0, 0.75));
  };
  Store.canWrite = true;
  Settings.motion = 'reduced';
  App.live = App.auto = false;
  Coach.holds = () => false;
  // (a blank field: nothing has been painted this early, and the pages draw what is behind them)
  if (!Stage.bg) { Stage.bg = document.createElement('canvas'); Stage.bg.width = 720; Stage.bg.height = 400; Stage.front = Stage.front || Stage.bg; }
  Stage.use = () => {};
  const group = { party: ['mage', 'duelist'], bench: ['archer', 'healer'], lv: 42 };
  AU.run(group);
  for (let n = 1; n <= 6; n++) { Bank.story['cleared' + n] = true; Bank.story['reach' + n] = 3; }
  baseGearGive();
  Bank.seen = {};
  check(!YardBoss.list().length, 'unseen rematch');
  const won = () => ({ met: 1, felled: 1, drops: {} });
  for (const k of ['stranger', 'strangerII', 'strangerlast']) Bank.seen[k] = won();
  for (const [k, area] of [['stranger', 1], ['strangerII', 3], ['strangerlast', 6]]) {
    check(bookSorted().includes(k) && bookPlace(k).startsWith('Area ' + area), 'Archive ' + k);
    check(Trophies.list().find(t => t.k === k)?.n === 1, 'trophy ' + k);
    check(foeLabel(k).endsWith('area ' + area), 'label ' + k);
  }
  check(YardDrill.rows('drillFoe').some(r => r.foe === 'strangerlast'), 'final Stranger missing');
  check(YardDrill.moves('strangerlast').length >= 13, 'incomplete last encounter');
  Bank.seen = Object.fromEntries(Object.keys(KITS).map(k => [k, won()]));
  const list = YardBoss.list();
  for (const d of Town.reachedActs().filter(d => d.id > 9)) for (const kind of ['elite', 'boss']) {
    for (const enc of actPool({ act: d.id }, kind)) {
      check(list.some(q => q.act === d.id && q.kind === kind && q.enc.name === enc.name), 'missing ' + enc.name);
    }
  }
  const roads = list.filter(q => q.road);
  check(roads.length >= 27, 'optional bosses missing');
  Town.open('yard'); Town.sel = Town.rows().findIndex(r => r.rematch?.enc.kinds[0] === 'strangerlast');
  check(Town.sel >= 0, 'missing final rematch');
  capture('final');
  const held = Run.s;
  let battles = 0;
  for (const q of list) {
    YardBoss.start(q);
    const F = App.F, d = F.def, k = q.enc.kinds[0];
    check(F.pouch !== Bank.pouch && Run.s.practice && !App.runKind, 'live practice ' + k);
    check(!q.enc.solo || d.heroes.length === 1, 'solo ' + k);
    if (k === 'hester') check(d.companyAll && d.company, 'Company');
    if (q.act === 17) check(d.prints, 'footprints');
    if (q.act === 18 && !q.enc.solo) check(d.comeIn && F.comeIn && !F.swapOnly, 'entry attacks');
    if (A.battles) {
      const B = botMake(F, { seed: 173, skill: 0.45, auto: true });
      while (!F.over && F.t < 1200) { botStep(B); F.step(); F.events.length = 0; }
      check(F.over, 'stalled ' + k);
      battles++;
    } else F.step();
    YardBoss.end();
    check(Run.s === held && !App.yardKind && !YardBoss.on, 'return ' + k);
  }
  let drills = 0;
  for (const k of bookKinds()) {
    if (!A.all && !['strangerlast', 'gatethorn', 'gaterowan', 'gateyew'].includes(k)) continue;
    for (const id of YardDrill.moves(k)) {
      YardDrill.start(k, id);
      const F = App.F;
      check(F.act?.actor.kind === k && fightPresses(F.act).length, 'bad drill ' + k + '/' + id);
      while (F.act === F.drill.attack && F.t < 60 && !F.over) F.step();
      check(F.t < 60, 'stuck drill ' + id);
      YardDrill.end(); drills++;
    }
  }
  Ember.fall = done => done();
  const balance = () => JSON.stringify([Bank.embers, Bank.items, Bank.pouch, Bank.runs, Bank.wins]);
  for (const drill of [true, false]) {
    const s = AU.run({ ...group, area: 1, act: 1 });
    s.pack.hookedTusk = 1;
    const F = AU.start({ name: 'Test', kinds: ['tusker', 'duskwing'] }, 'fight');
    const move = YardDrill.moves('duskwing')[0];
    if (drill) Object.assign(F.stats, { hurtBy: [move, 'hero'], hurtFoe: 'duskwing', hurt: 20 });
    F.over = 'lost';
    Run.afterFight(F, 'fight');
    check(s.home.pick === 1 && !RunEnd.practice(), 'cannot bypass loot');
    RunUI.rows()[0].act();
    check(!!RunEnd.practice(), 'no training after loss');
    const before = balance();
    if (drill) {
      capture('practice');
      const button = Mouse.last.find(b => b.id === 'end.practice');
      check(button, 'missing practice button'); uikitMouse('click', button.x + 20, button.y + 10);
      check(YardDrill.saved?.afterLoss && YardDrill.move === move && App.F.turn.kind === 'duskwing', 'wrong attack');
    } else {
      RunUI.key('KeyR');
      check(YardBoss.on?.afterLoss && App.F.def.enemies.length === 2, 'lost formation');
    }
    newFight(); leavePractice();
    check(App.screen === 'town' && Run.s === s && !s.before, 'homecoming skipped');
    check(balance() === before, 'duplicate payout or charge');
  }
  Tutorial.start('break', 'yard');
  check(App.F.pouch && App.F.pouch !== Bank.pouch, 'live lesson pouch');
  Tutorial.done();
  Bank.story.intro = Bank.story.firstLessonPending = true;
  delete Bank.story.tutorial;
  Title.start();
  check(Tutorial.first && Tutorial.course.id === 'basics', 'interrupted tutorial skipped');
  Tutorial.L.phase = 'end'; Tutorial.update(App.F);
  check(Bank.story.tutorial && !Bank.story.firstLessonPending, 'tutorial flag not cleared');
  return [...shots, { rematches: list.length, optional: roads.length, late: list.filter(q => !q.road && q.act >= 10).length, drills, battles, returns: 2, tutorial: true }];
}
