// node tools/audit.js tools/audit/arena-practice.js practice.json 1
// Exercise every practice menu entry. With a completed arena-road save, check the
// actual unlocks. Otherwise prepare the board without needing 40 wins each time.
(async (S, N, A) => {
  if (N !== 1 || Store.canWrite || Slots.any() || Bank.runs || Bank.story.intro || Run.s || !window.__errs) throw Error('Needs one empty profile');
  const save = A.save;
  const out = { foes: 0, whole: 0, half: 0, big: 0, move: 0, hits: 0, calls: [], errors: [] };
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  const yes = () => { if (Confirm.open) { key('ArrowLeft'); key('Space'); } };
  Store.canWrite = true; Sfx.play = Sfx.wind = Music.update = () => {};
  if (save) {
    check(Slots.write(Bank.key, JSON.stringify(save.bank)) && Slots.write(ArenaBook.key(), JSON.stringify(save.arena)), 'Import');
    // Bank.load appends on boot. Drop the empty profile’s starter kit before importing.
    ArenaBook.d = null; Bank.gear = []; Bank.wornAll = {}; Bank.load();
    check(Bank.gear.length === save.bank.gear.length, 'Gear import');
  } else {
    Object.assign(Bank.story, { intro: true, tutorial: true, metMage: true, beatShell: true, strap: true });
    for (let i = 1; i <= 6; i++) Bank.story['cleared' + i] = true;
    for (const k of ['hero', ...ROSTER]) Bank.lv[k] = AU.at(k, 31);
    Bank.runs = Bank.wins = 6; baseGearGive();
    ArenaBook.put(d => { for (const T of ARENA) { d.won[T.id] = 1; d.reached[T.id] = arRounds(T).length; } });
    Bank.save();
  }
  applyArts();
  const home = () => JSON.stringify([Bank.arts, Bank.pouch, Bank.story.od?.pick, Bank.embers, Bank.lv, ArenaBook.get().won]);
  const original = home();
  const choose = (mode, test) => {
    check(Town.mode === mode, 'Expected ' + mode + ' got ' + Town.mode);
    Town.sel = Town.rows().findIndex(test);
    check(Town.sel >= 0, 'Missing ' + mode + ' row');
    key('Space');
  };
  try {
    Town.open('arena');
    const foes = Arena.known();
    check(foes.length === ARENA.reduce((sum, T) => sum + arRounds(T).length, 0), 'Missing practice opponents');
    const roundButton = name => {
      App.wall += 1;
      RunUI.sel = RunUI.rows().findIndex(r => r.k === name);
      check(RunUI.sel >= 0, 'Missing ' + name);
      key('Space');
    };
    if (Arena.runs().length > 1) {
      const id = Arena.runs()[0].id;
      choose('arena', r => r.runs); choose('arenaRuns', r => r.R.id === id);
      choose('arenaRunDo', r => r.k === 'RENAME');
      for (const ch of 'MyParty') Naming.add(ch);
      key('Enter'); check(Arena.run(id).name === 'MyParty', 'Rename');
      choose('arenaRunDo', r => r.k === 'LOCK'); choose('arenaRunDo', r => r.k === 'DELETE');
      check(!Confirm.open && Arena.run(id).lock, 'Protected run');
      choose('arenaRunDo', r => r.k === 'UNLOCK'); choose('arenaRunDo', r => r.k === 'DELETE');
      check(Confirm.open, 'Confirm discard'); key('Escape');
      check(Arena.run(id) && !Arena.run(id).lock, 'Cancel discard');
      key('ShiftLeft'); key('ShiftLeft');
      choose('arena', r => r.T?.id === 'stone'); choose('arenaRun', r => r.R.id === id);
      const bench = Run.s.party[PARTY_MAX].kind;
      roundButton('LINEUP'); key('Space'); key('Space'); key('ShiftLeft');
      check(Run.s.party[0].kind === bench && !RunUI.lineup, 'Lineup change');
      roundButton('GEAR'); App.wall += 1;
      const replacement = CampSkills.rows().find(r => r.piece && !CampGear.wearer(r.piece.uid));
      if (replacement) { CampSkills.sel = CampSkills.rows().findIndex(r => r.piece === replacement.piece); key('Space'); }
      key('ShiftLeft');
      roundButton('SKILLS'); App.wall += 1;
      const kind = Bank.who, ult = CampSkills.rows().find(r => r.ult);
      if (ult) { CampSkills.sel = CampSkills.rows().findIndex(r => r.id === ult.id); key('Space'); }
      key('ShiftLeft');
      roundButton('STOP FOR NOW'); check(home() === original, 'Borrowed loadout in town');
      // Browsing another party and backing out must not abandon the stopped run.
      choose('arena', r => r.T?.id === 'fire'); yes();
      check(Town.mode === 'arenaRun', 'Second tournament party screen');
      key('ShiftLeft'); ArenaBook.d = null;
      check(Arena.going()?.T === 'stone', 'Browsing cleared the checkpoint');
      choose('arena', r => r.T?.id === 'stone');
      check(Run.s.party[0].kind === bench, 'Restored lineup');
      if (replacement) check(CampGear.wornPiece('weapon', 'hero')?.uid === replacement.piece.uid, 'Restored weapon');
      if (ult) check(artsOf(kind).ult === ult.id, 'Restored skill');
      out.loadout = [id, bench, replacement?.piece.id, ult?.id];
      roundButton('GIVE UP'); yes();
      check(!Arena.going() && home() === original, 'Abandoned tournament');
    }
    for (const auto of [false, true]) {
      App.auto = auto;
      YardDrill.start('golem', YardDrill.moves('golem')[0]);
      check(!App.auto, 'Yard attack drill ran on Auto');
      key('KeyT');
      check(App.auto === auto, 'Yard drill changed Auto');
    }
    Town.open('arena');
    choose('arena', r => r.practice);
    for (const { T, R } of foes) {
      choose('arenaFoe', r => r.foe.R === R);
      const entries = Town.rows();
      if (Arena.runs().length) {
        const was = ArenaUI.practiceRun().id;
        key('KeyE'); check(ArenaUI.practiceRun().id !== was, 'Cycle party');
        key('KeyQ'); check(ArenaUI.practiceRun().id === was, 'Previous party');
      }
      out.foes++;
      for (const [i, r] of entries.entries()) {
        const part = r.part || 'move', name = R.id + '/' + (r.move?.id || part);
        Town.sel = i; key('Space');
        const F = App.F;
        check(App.screen === 'fight' && Arena.on?.kind === part && F.def.arena.practice, 'Start ' + name);
        if (r.move) {
          check(!App.auto, 'Arena attack drill ran on Auto');
          check(F.drill?.attack?.id === r.move.id, 'Wrong attack ' + name);
          const bot = botMake(F, { seed: 7, skill: 1, auto: true });
          for (let j = 0; F.act === F.drill.attack && !F.over && j < 4800; j++) { botStep(bot); F.step(); }
          check(F.act !== F.drill.attack || F.over, 'Stuck in ' + name);
          out.hits += F.stats.clean + F.stats.good;
        }
        key('KeyR'); yes();
        check(App.F !== F && App.F.def.arena.R === R.id && Arena.on.G.tries === 2, 'Retry ' + name);
        key('KeyT'); yes();
        check(Town.mode === 'arenaPart' && !Arena.own && !Run.s && App.screen === 'town', 'Exit ' + name);
        if (Town.sel !== i) out.errors.push('Wrong return row ' + name + ' ' + i + ' -> ' + Town.sel);
        check(App.auto, 'Auto lost after ' + name);
        if (home() !== original) throw Error('Practice leaked changes ' + name);
        out[part]++;
      }
      key('ShiftLeft');
    }
    for (const [id, c] of Object.entries(ArenaCalls.L)) {
      check(ArenaCalls.has(id) && artsKnown(c.who, c.move), 'Call missing ' + c.move);
      Bank.who = c.who; Town.open('kit'); App.wall += 1;
      for (let i = 0; Town.tab !== 'skills' && i < 10; i++) key('KeyE');
      key('ArrowLeft');
      choose('kit', r => r.id === c.move);
      check(artsOf(c.who).ult === c.move, 'Equip ' + c.move);
      check(JSON.parse(localStorage.getItem(Bank.key)).arts[c.who].ult === c.move, 'Save ' + c.move);
      out.calls.push(c.move);
    }
  } catch (e) { out.errors.push(e.stack); }
  out.errors.push(...window.__errs);
  if (out.errors.length && !A.observe) throw Error(out.errors.join('\n'));
  return [out];
})
