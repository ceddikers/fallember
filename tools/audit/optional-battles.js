// node tools/audit.js tools/audit/optional-battles.js out.json 1 '{"losses":true}'
// Start from prepared stops. Use the event choice or the scene's normal exit,
// play the combat and follow the reward through to a saved map or camp.
(async (S, N, A) => {
  if (N !== 1 || Bank.runs || Run.s || Bank.story.intro || !window.__errs) throw Error('Needs one fresh tab');
  Store.canWrite = App.live = true; App.auto = false;
  Settings.motion = 'reduced'; Sfx.play = Sfx.wind = Music.update = () => {};
  const plans = [], errors = [], results = [], shots = [];
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const tick = (dt = 0.7) => { App.wall += dt; App.uiT += dt; };
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  const draw = () => {
    uiClearTargets(); uikitFrameStart();
    if (App.screen === 'fight') render(App.F.t); else renderRun();
    uikitFrameEnd();
  };
  const skip = async () => {
    while (App.screen === 'cutscene') {
      const id = Cutscene.id, then = Cutscene.then;
      tick(); key('ShiftLeft');
      for (let j = 0; j < 48 && App.screen === 'cutscene' && Cutscene.then === then; j++) {
        tick(0.1); if (Cutscene.anim?.tick) Cutscene.anim.tick(); else draw();
      }
      check(App.screen !== 'cutscene' || Cutscene.then !== then, 'Stuck cutscene ' + id);
      await Promise.resolve();
    }
  };
  Object.assign(Bank.story, { intro: true, tutorial: true, beatShell: true, campFirst: true, campNight: true,
    campActNight: true, lessons86: true, metFx: { all: true }, metStranger: true, ashFirst: true, gateFive: true });
  for (let i = 1; i <= 6; ++i) Bank.story['cleared' + i] = true;
  for (const id in COACH) Bank.story['taught.' + id] = true;
  const gear = {};
  for (const k of ['hero', ...ROSTER]) {
    const weapon = Object.keys(A5_MADE).find(id => GEAR[id].slot === 'weapon' && fitsWho(GEAR[id], k));
    gear[k] = [weapon, 'medalJacket', 'tideTable'].map(id => ({ id, lv: 2 }));
  }
  const setup = (act, seed, lose, deep) => {
    App.area = Math.ceil(act / 3); App.seed = seed; App.runKind = App.F = null; App.screen = 'run';
    RunUI.reward = RoadEv.E = RoadEv.phase = BigFind.next = null;
    const s = AU.run({ area: App.area, act: 1 + (act - 1) % 3, lv: lose ? 1 : deep ? 14 : (A.lv || LV_MAX),
      party: ['duelist', 'archer'], bench: ['mage', 'healer'], gear: lose || deep ? {} : gear });
    s.r = makeRng(s.seed = seed); s.gold = 500; s.fights = 0; s.arrived = act;
    if (App.area === 5) Object.assign(Boat.S(), { sunk: act === 15, asked: { mid: true, raft: true } });
    s.map = actMap(s); s.at = Object.keys(s.map.nodes)[0]; s.path = [s.at];
    ActArrive.on = false; Bank.save(); RunUI.open('map'); tick();
    return s;
  };
  setup(6, 313);
  for (const [id, E] of Object.entries(ROAD_EVENTS)) {
    for (const [index, c] of E.choices.entries()) {
      if (!('fight' in c) && !(c.odds && c.lose && 'fight' in c.lose)) continue;
      const acts = id === 'nightman' ? [5, 6] : [E.act || E.acts?.[0] || (E.area - 1) * 3 + 1 || 2];
      for (const act of acts) plans.push({ id, index, act, go: c.go, secret: !!SECRET[id], canLose: !!c.lost });
    }
  }
  for (const id in SECRET) check(plans.some(p => p.id === id), 'Missing secret ' + id);
  for (const id of ['rivalDuel', 'rivalAgain']) plans.push({ id, act: 2, duel: true });
  for (const act of [4, 7]) for (const index of [0, 1]) plans.push({ id: 'rival' + act, index, act, boss: true });
  for (const [id, q] of Object.entries(QS_KINDS)) {
    const act = q.acts?.[0] || 3 * (q.area - 1) + 2;
    for (const mate of [false, true]) plans.push({ id, act, runaway: true, mate });
  }
  plans.push({ id: 'hunter', act: 2, hunter: true });
  const fights = plans.slice().sort((a, b) => a.act - b.act);
  fights.push(...fights.filter(p => p.id === 'nobody').map(p => ({ ...p, deep: true })));
  fights.push(...fights.filter(p => p.runaway && !p.mate).map(p => ({ ...p, escape: true })));
  if (A.losses) fights.push(...fights.filter(p => !p.deep && (p.canLose || p.duel || p.id === 'flatbit')).map(p => ({ ...p, lose: true })));
  const storm = fights.find(p => p.id === 'deadCalm'), storms = ['octopus', 'rocketeer', 'theeight'];
  storm.foe = storms[0];
  for (const foe of storms.slice(1)) fights.push({ ...storm, foe });
  for (const act of [1, 4, 7, 10, 13, 16]) fights.push({ id: 'burn', act });
  const outfits = k => {
    const was = Bank.who, wearing = Fits.now(k);
    Bank.who = k;
    try {
      check(G2.tabs(k).includes('outfit'), 'No outfit tab for ' + k);
      const options = G2.rows({ tab: 'outfit' });
      const expected = [false, ...(Fits.data().own[k] ? [true] : []), ...(Cloaks.owns(k) ? ['night'] : [])];
      check(JSON.stringify(options.map(r => r.on)) === JSON.stringify(expected), 'Missing outfit');
      for (const pick of [...expected, wearing]) {
        if (Fits.now(k) !== pick) options.find(r => r.on === pick).act();
        check(Fits.now(k) === pick, 'Outfit did not switch');
        const saved = bankRead(Bank.key).data.story;
        check(!!saved.cloaks?.on[k] === (pick === 'night') && !!saved.fits?.on[k] === (pick === true), 'Wrong saved outfit');
      }
    } finally { Bank.who = was; }
  };
  const enter = async (s, p) => {
    if (p.id === 'burn') {
      const elite = Object.values(s.map.nodes).find(n => n.burn) || Object.values(s.map.nodes).find(n => n.type === 'elite');
      check(elite, 'Map has no elites');
      elite.burn = true; Run.enter(elite);
    } else if (p.boss) {
      Run.enter(Object.values(s.map.nodes).find(n => n.type === 'boss'));
      await skip(); tick(); RunUI.sel = p.index; RunUI.key('Space');
    } else if (p.duel) EVENTS[p.id].choices[0].act(s);
    else if (p.runaway) {
      const kinds = [p.id];
      if (p.mate) kinds.push(actPool(s, 'late').find(e => e.kinds.length > 1).kinds[0]);
      Run.fight({ name: KITS[p.id].name, kinds, qs: true }, 'fight');
    } else if (p.hunter) {
      Bank.story.beenAct = { 2: 2 };
      for (let n = 1; ; n++) if (makeRng(n)() < HUNTER_CHANCE) { s.r = makeRng(n); break; }
      Run.fight(actPool(s, 'early')[0], 'fight'); delete Bank.story.beenAct;
    } else {
      if (p.id === 'twonight') s.twoMet = { him: 'won', her: 'won' };
      const c = ROAD_EVENTS[p.id].choices[p.index];
      RoadEv.begin(p.id);
      if (RoadEv.phase === 'scene') RoadEv.sceneDone(c.go);
      else {
        if (RoadEv.phase === 'talk') RoadEv.key('ShiftLeft');
        check(RoadEv.phase === 'choose', 'No choice');
        if (c.odds) {
          for (let n = 1; n < 1000; n++) {
            s.r = makeRng(n);
            if (s.r() >= c.odds && (!p.foe || c.lose.fight.kinds[0] === p.foe)) { s.r = makeRng(n); break; }
          }
        }
        RoadEv.rows()[p.index].act();
        if (RoadEv.phase === 'talk') RoadEv.key('ShiftLeft');
      }
    }
    await skip();
    check(App.screen === 'fight' && App.F, 'No fight');
  };
  const play = (p, row) => {
    const F = App.F, bot = botMake(F, { seed: App.seed * 31, skill: p.deep ? 1 : A.skill ?? 0.98, auto: true });
    row.foes = F.units.filter(u => u.side === 'enemy').map(u => u.kind); row.name = F.def.name;
    if (p.boss || p.duel) check(F.living('hero').length === (p.index ? 3 : 1), 'Wrong company');
    if (p.hunter) check(row.foes.includes('hunter'), 'Hunter failed to join');
    if (p.foe) check(row.foes.includes(p.foe), 'Wrong storm opponent');
    for (let i = 0; i < 9000 && (!F.over || F.nobFake); i++) {
      const start = F.t;
      for (let j = 0; j < 24 && (!F.over || F.nobFake); j++) {
        if (F.nobFake) { gamePress('act'); }
        else if (!p.lose && !p.escape) botStep(bot);
        else if (F.phase === 'menu') F.choose({ cmd: 'brace' });
        F.step();
      }
      tick(F.t - start); View.update(F.t);
      // Start with a painted pose for effects that launch from a hand or weapon.
      if (!i || (A.regular && i % 3 === 0)) draw();
      if (!i && p.runaway) {
        const v = View.vis.find(q => q.u.kind === p.id);
        check(Number.isFinite(v.tag?.x) && Number.isFinite(v.tag.y), 'Runaway tag position');
      }
      // Nobody's staged victory starts on the frame his fall hits the ground.
      if (F.nobFake && F.nobFake.go == null && !F.nobFake.two && !F.nobFake.three && !F.nobFake.fin) draw();
      if (i === 10 && A.shots) { draw(); shots.push(AU.shot('boss-' + row.key, 0, 0.6)); }
    }
    row.over = F.over; row.seconds = Math.round(F.t);
    check(F.over && !F.nobFake, 'Battle stalled');
    if (p.runaway) row.escaped = !!F.units.find(u => u.kind === p.id)?.fled;
    if (F.osp) row.spar = F.osp.win;
    if (F.nobFrom) row.forms = nobForms(F);
    App.overAt = App.wall; Bank.learn(F);
    for (let j = 0; j < 90 && App.screen === 'fight' && !App.lvGiven; j++) {
      tick(0.2); for (let k = 0; k < 12; ++k) F.step();
      View.update(F.t);
      if (j === 0 || j === 40) draw();
      gamePress('act');
    }
    check(App.screen !== 'fight', 'No aftermath');
  };
  for (const [i, p] of fights.entries()) {
    if (A.only && !A.only.includes(p.id) || A.lossOnly && !p.lose || A.extra && !(p.hunter || p.deep || p.escape || p.lose)) continue;
    const key = [p.act, p.id, p.index || 0, p.foe || '', p.mate ? 'pair' : '', p.lose ? 'loss' : p.deep ? 'deep' : p.escape ? 'escape' : ''].filter(v => v !== '').join('-');
    const row = { key, secret: !!p.secret }; results.push(row);
    try {
      const s = setup(p.act, 1900 + i, p.lose && p.id !== 'flatbit', p.deep), old = Bank.story.faced?.[p.id];
      const before = { won: old?.won || 0, lost: old?.lost || 0 };
      await enter(s, p); play(p, row);
      await Promise.resolve(); await skip();
      const result = row.spar === 's' ? 'lost' : row.over;
      if (p.secret) check(secFaced(p.id) && Bank.story.faced[p.id][result] === before[result] + 1, 'Discovery');
      check(!s.result && !s.roadAfter, 'Road did not resume');
      for (let j = 0; j < 50 && !['map', 'rest'].includes(RunUI.mode); j++) {
        tick(); draw();
        if (RunUI.mode === 'event' && RoadEv.phase === 'talk') RoadEv.key('ShiftLeft');
        else {
          if (RunUI.mode === 'reward' && !row.reward) {
            const R = RunUI.reward, d = RunSave.read();
            row.reward = R.title; row.drops = R.drops; row.gold = R.gold;
            check(d?.at.kind === 'reward' && d.s.gold === s.gold && d.at.reward.gold === R.gold, 'Wrong reward save');
          }
          RunUI.key('Space');
        }
        await skip();
      }
      check(App.screen === 'run' && RunUI.mode === (p.boss ? 'rest' : 'map'), 'Unfinished reward');
      if (!p.boss) check(RunSave.read()?.at.kind === 'map', 'No map save');
      check(s.hp > 0 && s.party.every(q => q.hp > 0), 'Down after recovery');
      if (!p.lose) check(row.over === 'won' && row.reward, 'Expected victory and reward');
      if (p.lose) check(p.id === 'flatbit' ? row.spar === 's' : row.over === 'lost', 'Expected defeat');
      if (p.runaway) check(row.escaped === !!p.escape && !!s.pack[QS_KINDS[p.id].part] === !row.escaped, 'Wrong runaway reward');
      if (p.id === 'burn') {
        check(s.newStops?.burnWon === 1 && row.gold >= 60 && !(row.gold % 2) && s.gold === 500 + row.gold, 'Burning elite gold');
        check(row.drops.some(([id]) => id.startsWith('relic_') && s.pack[id]), 'Missing elite relic');
      }
      if (p.id === 'flatbit') {
        const count = p.lose ? 0 : 1;
        check(row.spar === (p.lose ? 's' : 'h') && flbPast().how === result && ospHis(), 'Wrong spar outcome or missing lesson');
        check(s.fights === count && s.elites === count && (s.seen.lastsis?.felled || 0) === count, 'Wrong spar record');
        check(!!s.pack.heartstone === !p.lose, 'Wrong spar prize');
      }
      if (p.id === 'thread' && !p.lose) {
        row.cloaks = Object.keys(Cloaks.NAME);
        check(s.ltCloaks && row.cloaks.length === 5 && row.cloaks.every(k => Fits.now(k) === 'night'), 'Missing cloaks');
        check(!Cloaks.give(), 'Cloaks awarded twice');
        row.cloaks.forEach(outfits);
      }
      if (p.deep) {
        check(row.forms.beat === 4, 'Did not defeat all remaining forms');
        row.fit = s.nobGot?.fit;
        if (row.fit) {
          check(Fits.now(row.fit) === true, 'New outfit hidden by cloak');
          outfits(row.fit);
        }
      }
    } catch (e) {
      row.error = String(e.stack || e).slice(0, 550);
      row.at = [App.screen, RunUI.mode, RoadEv.phase, Cutscene.id, App.F?.phase, LevelShow.on, Coach.on?.id];
      errors.push(row);
    }
  }
  // Check each party member in both sets, including the order of acquisition.
  if (results.some(r => r.cloaks)) {
    for (const k in Cloaks.NAME) {
      if (!Fits.data().own[k]) check(fitGive(k) && Fits.now(k) === true, 'Coat hidden by cloak for ' + k);
      check(!fitGive(k), 'Coat awarded twice');
      outfits(k);
    }
  }
  if (errors.length && !A.observe) throw Error(JSON.stringify(errors));
  return [...results, ...shots];
})
