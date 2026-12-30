// node tools/audit.js tools/audit/ending-road.js result.json 1
// A returning party at the Gate after five clears. Play the whole last area,
// including the boss transitions, results and trip back through town. With
// again:true, return for the epilogue. With lose:true, miss the last fight's
// blocks and use a controller to practice from the defeat screen.
(async (S, N, A) => {
  if (N !== 1 || Bank.runs || Bank.story.intro || Run.s || !window.__errs) throw Error('Needs one empty profile');
  Store.canWrite = true;
  const seed = A.seed || 17, result = { seed, fights: [], scenes: [], steps: [], pages: [] }, shots = [];
  Sfx.play = Sfx.wind = Music.update = () => {};
  App.live = true; App.auto = false; Math.random = makeRng(seed);
  Settings.motion = A.reduced ? 'reduced' : 'full';
  const story = Bank.story;
  Object.assign(story, { intro: true, tutorial: true, metMage: true, metDuelist: true, metArcher: true, metHealer: true,
    kindle: true, nestWon: true, bearerSword: true, metStranger: true, beatShell: true, ashFirst: true, campNight: true,
    campFirst: true, campActNight: true, lessons86: true, metFx: { all: true }, gateFive: true, gateTop: true });
  for (let i = 1; i <= 5; ++i) { story['cleared' + i] = true; story['reach' + i] = 3; }
  for (const k in COACH) story['taught.' + k] = true;
  Object.assign(Bank, { runs: seed - 1, wins: 5, elites: 9, embers: 640, party: ['duelist', 'archer', 'mage', 'healer'] });
  Object.assign(Bank.told, { arena: true, mage: true, join_duelist: true, join_archer: true, join_healer: true });
  for (const k of ['hero', ...ROSTER]) Bank.lv[k] = AU.at(k, A.lv || LV_MAX);
  applyArts(); baseGearGive();
  for (const k of ['hero', ...ROSTER]) for (const slot of SLOTS) {
    const id = slot === 'weapon' ? Object.keys(A5_MADE).find(id => GEAR[id].slot === slot && fitsWho(GEAR[id], k))
      : slot === 'armor' ? 'medalJacket' : 'tideTable';
    const uid = Bank.uid++;
    Bank.gear.push({ uid, id, lv: 2 }); Bank.wornOf(k)[slot] = uid;
  }
  Bank.save();
  let now = App.last = 1000, last = 0, here, since, current, bot, row, visitedResults = false, repeat = false;
  const advance = ms => frame(now += ms);
  const key = code => { padSend('keydown', code); padSend('keyup', code); last = now; };
  const press = (code = 'Space') => { if (now - last >= 450) key(code); };
  const shot = name => {
    if (repeat) name = 'again-' + name;
    if (A.shots && !shots.some(s => s.shot === name)) shots.push(AU.shot(name, 0, 0.7));
  };
  const location = () => [App.screen, Run.s?.act, Run.s?.n, App.screen === 'run' ? RunUI.mode :
    App.screen === 'cutscene' ? Cutscene.id : App.screen === 'town' ? Town.mode : App.runKind].join('/');
  const check = (ok, why) => { if (!ok) throw Error(why + ' ' + location()); };
  const paint = render;
  // Nobody times his entrance from the frame he hits the ground.
  render = t => { if (App.F?.nobFake) return paint(t); if (LevelShow.on) LevelShow.update(); Coach.draw(t); };
  const ending = ['a6Cuff', 'a6Apple', 'a6Path', 'a6Light', 'a6Jump', 'a6Home', 'a6Check'];
  const start = () => {
    Town.open('gate');
    check(PadFeel.code(2) == null && PadFeel.code(3) === 'Tab', 'Gate bindings');
    Town.rows().find(r => r.go && !r.dest).act();
    check(App.area === 6, 'Wrong destination');
  };
  try {
    start();
    for (let i = 0; i < 50000; i++) {
      const place = location();
      if (here !== place) { here = place; since = now; result.steps.push(here); }
      if (now - since > 400000) throw Error('Stalled ' + here);
      if (App.screen === 'fight') {
        const F = App.F;
        if (current !== F) {
          current = F; bot = botMake(F, { seed: seed * 31 + result.fights.length, skill: A.skill ?? 0.97, auto: true });
          row = { act: Run.s.act, kind: App.runKind, name: F.def.name, party: F.living('hero').map(u => u.kind) };
          result.fights.push(row);
        }
        const miss = A.lose && F.slzP;
        if (Coach.on || LevelShow.on || F.over || F.nobFake) {
          if (F.over && !F.nobFake && !row.over) {
            row.over = F.over; row.seconds = Math.round(F.t);
            row.hp = F.units.filter(u => u.side === 'hero').map(u => u.hp);
          }
          advance(180); press();
          await Promise.resolve();
        } else if (F.phase === 'menu') {
          advance(150);
          if (F.phase === 'menu' && !Coach.on) {
            if (miss) F.choose({ cmd: 'attack', target: F.living('enemy')[0].id });
            else botStep(bot);
          }
        } else {
          const before = F.t;
          for (let j = 0; j < 12 && !F.over && F.phase !== 'menu'; j++) { if (!miss) botStep(bot); F.step(); }
          App.wall += F.t - before; advance(1);
        }
        if (F.slzP && row.phase !== F.slzP) {
          row.phase = F.slzP;
          if (A.shots) { paint(F.t); shot('last-phase-' + F.slzP); }
        }
        continue;
      }
      if (App.screen === 'cutscene') {
        const id = Cutscene.id, a = Cutscene.anim, done = Cutscene.then;
        result.scenes.push(id);
        await Promise.resolve();
        if (ending.includes(id)) check(RunSave.read()?.at?.after === id, 'Missing chapter');
        const watch = a?.tick && id.startsWith('a6') && (!A.skip || id === 'a6Bench');
        for (let j = 0; j < (watch ? 4800 : 160) && App.screen === 'cutscene' && Cutscene.then === done; j++) {
          if (j === 47 && a?.tick) { advance(99); shot('chapter-' + id); }
          else if (a?.tick) { now = App.last = now + 99; App.wall += 0.099; App.uiT += 0.099; a.tick(); }
          else advance(99);
          if (!watch && App.screen === 'cutscene' && Cutscene.then === done && j > 7) press('ShiftLeft');
        }
        check(Cutscene.then !== done || App.screen !== 'cutscene', 'Stalled chapter');
        continue;
      }
      advance(220);
      if (location() !== here) continue;
      if (App.screen === 'town') {
        if (Town.mode === 'home') {
          if (HomeFall.busy() || UIA.since('town.screen', Town.n) < 3) continue;
          if (repeat) check(!Town.news.news.some(n => n.open === 'arena'), 'Duplicate announcement');
          else result.news ||= Town.news.news.map(n => n.text || n.gear || n.archive);
          const page = Town.news.page || 0;
          if (!result.pages.includes(page)) { result.pages.push(page); shot('home-' + page); }
        } else if (Town.mode === 'street') {
          if (HomeFall.busy() || now - since < 2000) continue;
          result.street = true; shot('street');
          if (!A.again || repeat) break;
          repeat = true; visitedResults = result.street = false; start(); continue;
        }
      }
      if (App.screen === 'run' && Run.s) {
        if (RunUI.mode === 'over') {
          if (Run.s.home.pick) { press(); continue; }
          if (now - since < 5000) continue;
          if (!visitedResults) {
            PadFeel.use({ id: 'Xbox' });
            result.outcome = Run.s.result; shot('result');
            if (Run.s.result === 'lost' && A.lose) {
              check(row.phase && RunEnd.practice(), 'No practice offered');
              advance(160); shot('practice');
              check(PadFeel.code(2) === 'KeyR' && shownKey('R') === 'X', 'Missing practice button');
              key('Escape'); check(Options.open && PadFeel.code(2) == null, 'Options binding'); key('Escape');
              key(PadFeel.code(2)); check(App.screen === 'fight' && !App.runKind, 'Practice did not start');
              result.practice = App.fight;
              return [result, ...shots];
            }
            check(Run.s.result === 'won' && PadFeel.code(2) == null, 'Unexpected loss or practice');
            key(PadFeel.code(4)); for (let j = 0; j < 15; ++j) advance(160);
            check(RunEnd.reporting(), 'Missing report'); shot('report'); key(PadFeel.code(1));
            key(PadFeel.code(3)); for (let j = 0; j < 15; ++j) advance(160);
            check(RunLoot.active() && PadFeel.code(2) == null, 'Missing loot'); shot('loot'); key(PadFeel.code(1));
            App.padUsed = false;
            visitedResults = true;
          }
        }
        if (RunUI.mode === 'map' && !RunUI.travel) {
          check(PadFeel.code(2) === 'KeyH', 'Map binding');
          const next = Run.next(), prefer = A.battles ? ['fight', 'elite', 'treasure', 'rest'] : ['rest', 'treasure', 'fight', 'elite'];
          RunUI.sel = prefer.map(t => next.findIndex(n => n.type === t)).find(j => j >= 0) ?? 0;
          if (now - since < 2600) continue;
          shot('map-' + Run.s.act);
        }
        if (RunUI.mode === 'shop') RunUI.sel = RunUI.hubOn() && !RunUI.sub ? RunUI.tiles().findIndex(q => q.id === 'leave') : RunUI.rows().length - 1;
        if (RunUI.mode === 'smith') RunUI.sel = RunUI.rows().length - 1;
        if (CampSkills.on) { CampSkills.back(); continue; }
      }
      press();
    }
    check(!A.lose && result.street && result.outcome === 'won' && Bank.wins === 6 + Number(repeat) &&
      Bank.runs === seed + Number(repeat), 'Wrong outcome');
    check(result.scenes.filter(id => id === 'a6Bench').length === Number(repeat), 'Unexpected epilogue');
    check(ending.join() === result.scenes.filter(id => ending.includes(id)).join(), 'Unexpected chapter order');
    check(Bank.story.cleared6 && !RunSave.read() && Bank.told.arenaLast && result.news?.includes('The Last is open at the Arena'), 'Incomplete homecoming');
  } catch (e) {
    result.error = String(e.stack || e);
    result.state = [location(), RunUI.sel, App.F?.phase, Coach.on?.id, LevelShow.phase, Confirm.open, Naming.open, row,
      App.lvGiven, App.overAt, App.wall, Run.s?.roadAfter?.id, App.F?.nobFake?.go, window.__errs];
    shot('error');
    if (!A.observe) throw Error(result.error + ' ' + JSON.stringify(result));
  }
  return [result, ...shots];
})
