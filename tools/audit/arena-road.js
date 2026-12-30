// node tools/audit.js tools/audit/arena-road.js arena-road.json 1
// A.save can supply {bank, arena} from first-road. Otherwise use the supplied Arena parties.
// Never skip a round or set a fight result. Use the timing bot, including for the rematches.
(async (S, N, A) => {
  if (N !== 1 || Store.canWrite || Slots.any() || Bank.runs || Bank.story.intro || Run.s || !window.__errs) throw Error('Needs one empty profile');
  const save = A.save;
  const out = { fights: [], prizes: [], breaks: [], errors: [] }, shots = [];
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  let now = App.last = 1000, lastPress = 0, paint = false;
  const advance = (n = 180) => frame(now += n);
  const wait = () => { for (let i = 0; i < 9; i++) advance(); };
  const draw = render;
  render = t => {
    if (paint || App.F?.nobFake || Coach.on) draw(t);
    else { if (LevelShow.on) LevelShow.update(); Coach.draw(t); }
  };
  const snap = id => {
    paint = true; advance(1); paint = false;
    if (A.shots) shots.push(AU.shot('arena-road-' + id, 0, 0.6));
  };
  const select = (mode, test) => {
    wait();
    for (let i = 0; Coach.on && i < 24; i++) { key('Space'); wait(); }
    const U = App.screen === 'town' ? Town : RunUI;
    check(U.mode === mode, 'Expected ' + mode + ', got ' + App.screen + '/' + U.mode);
    const rows = U.rows();
    U.sel = rows.findIndex(test);
    check(U.sel >= 0, 'No matching row in ' + mode + ': ' + rows.map(q => q.k || q.R?.id));
    key('Space');
  };
  const fight = async (T, R) => {
    const F = App.F, G = Arena.on.G;
    check(App.screen === 'fight' && F.def.arena.R === R.id, 'Fight did not start ' + R.id);
    const bot = botMake(F, { seed: (A.seed || 17) * 31 + out.fights.length, skill: A.loss && !out.loss ? 0 : A.skill ?? 1, auto: true });
    const row = { cup: T.id, id: R.id, name: F.def.name, run: G.run, lv: Levels.level('hero'),
      team: F.units.filter(u => u.side === 'hero').map(u => u.kind) };
    out.fights.push(row);
    let shown = false;
    for (let i = 0; App.screen === 'fight'; i++) {
      check(i < 18000, 'Stuck in ' + R.id + '/' + F.phase + '/' + F.act?.id + '/' + F.over);
      if (i % 200 === 0) await new Promise(r => setTimeout(r, 0));
      if (Coach.on || LevelShow.on || F.over || F.nobFake) {
        advance();
        if (now - lastPress >= 450) { lastPress = now; key('Space'); }
      } else if (F.phase === 'menu') {
        advance();
        if (!shown) { snap(T.id + '-' + R.id); shown = true; }
        if (F.phase === 'menu' && !Coach.on) botStep(bot);
      } else {
        const before = F.t;
        for (let j = 0; j < 12 && !F.over && F.phase !== 'menu'; j++) {
          botStep(bot); F.step();
        }
        App.wall += F.t - before; advance(1);
      }
    }
    row.over = F.over; row.seconds = Math.round(F.t); row.counters = F.stats.counters;
    row.hp = F.units.filter(u => u.side === 'hero').map(u => u.hp + '/' + u.hpMax);
    if (A.observe) console.debug('playtest', JSON.stringify(row));
    check(['won', 'lost'].includes(F.over), 'Unexpected end to ' + R.id + ': ' + F.over);
    return F.over === 'won';
  };
  Store.canWrite = true; App.auto = false;
  Sfx.play = Sfx.wind = Music.update = () => {};
  try {
    if (save) {
      check(Slots.write(Bank.key, JSON.stringify(save.bank)) && Slots.write(ArenaBook.key(), JSON.stringify(save.arena)), 'Import');
      // Bank.load appends on boot. Drop the empty profile’s starter kit before importing.
      ArenaBook.d = null; Bank.gear = []; Bank.wornAll = {}; Bank.load();
      check(Bank.gear.length === save.bank.gear.length, 'Gear import');
    } else {
      Object.assign(Bank.story, { intro: true, tutorial: true, metMage: true, beatShell: true, strap: true });
      for (let i = 1; i <= 6; i++) Bank.story['cleared' + i] = true;
      for (const k of ['hero', ...ROSTER]) Bank.lv[k] = AU.at(k, 31);
      Bank.runs = Bank.wins = 6; baseGearGive(); Bank.save();
    }
    applyArts(); Title.start(); wait(); Town.open('arena');
    const home = () => JSON.stringify([Bank.arts, Bank.pouch, Bank.lore.archer || [], Bank.story.od?.pick]);
    const original = home();
    out.initial = Arena.list().map(T => T.id);
    out.runs = Arena.runs().map(r => [r.id, r.area]);
    for (const T of ARENA) {
      if (A.only && !A.only.includes(T.id)) continue;
      check(Arena.open(T), 'Locked ' + T.id);
      const prior = Arena.won(T), rounds = arRounds(T);
      select('arena', q => q.T === T);
      if (Town.mode === 'arenaRun' && App.screen === 'town') {
        const team = save && !A.ready ? Arena.runs().find(r => r.area === (A.match ? T.area : 6))?.id : T.id;
        select('arenaRun', q => q.R.id === team);
      }
      wait();
      check(App.screen === 'run' && RunUI.mode === 'arena', 'Start ' + T.id + ' ' + App.screen + '/' + Town.mode + '/' + RunUI.mode);
      let stopped = false, losses = 0;
      while (RunUI.mode === 'arena') {
        const i = Arena.on.i;
        check(Arena.going()?.round === i, 'Checkpoint ' + T.id);
        if (i === 2 && !stopped) {
          select('arena', q => q.k === 'STOP FOR NOW');
          check(!Arena.own && !Run.s && home() === original, 'Borrowed inventory leaked after stop');
          ArenaBook.d = null;
          select('arena', q => q.T === T);
          check(Arena.on.i === i, 'Bad resume ' + T.id);
          out.breaks.push(T.id); stopped = true;
        }
        wait(); if (!i) snap(T.id + '-break');
        select('arena', q => q.k === 'FIGHT');
        if (!await fight(T, rounds[i])) {
          check(++losses <= (A.retries ?? 2), 'Lost ' + T.id + ' ' + losses + ' times');
          check(!Arena.going() && Arena.won(T) === prior, 'Loss counted as a win');
          if (A.loss && !out.loss) {
            wait(); snap(T.id + '-lost');
            const L = Arena.last;
            out.loss = { id: L.R.id, move: L.by?.id };
            select('arenaLost', q => q.k.startsWith('PRACTICE'));
            check(Arena.on.R === L.R && App.screen === 'fight', 'Practice after loss');
            if (App.F.drill) check(App.F.drill.attack.id === L.by.id, 'Wrong finishing blow');
            key('KeyT');
            if (Confirm.open) { key('ArrowLeft'); key('Space'); }
            check(!Arena.own && Town.mode === 'arenaPart', 'Exit after loss');
            key('ShiftLeft'); key('ShiftLeft');
            select('arena', q => q.T === T);
            select('arenaRun', q => q.R.id === L.run);
          } else select('arenaLost', q => q.k === 'AGAIN');
          check(Arena.on.i === 0, 'Retry skipped first round');
        }
      }
      wait(); snap(T.id + '-won');
      check(RunUI.mode === 'arenaWon' && Arena.won(T) === prior + 1 && !Arena.going(), 'Win missing ' + T.id);
      const gift = RunUI.rows().find(q => q.gift)?.gift;
      if (gift) select('arenaWon', q => q.gift === gift);
      const call = ArenaCalls.has(T.id);
      check(!ArenaBook.read().pendingPrize && (!gift || ArenaGifts.has(gift)) && (!ArenaCalls.L[T.id] || call), 'Prize ' + T.id);
      out.prizes.push({ cup: T.id, gift, call, embers: Arena.last.embers });
      select('arenaWon', q => q.k === 'BACK TO TOWN');
      check(!Run.s && !Arena.own && home() === original, 'Borrowed inventory leaked after ' + T.id);
    }
    wait(); snap('board');
    if (A.loss) check(out.loss, 'Expected a defeat');
    out.status = Town.mode; out.known = Arena.known().length;
    check(App.screen === 'town' && Town.mode === 'arena', 'No return to the board');
  } catch (e) { out.errors.push(e.stack); }
  out.errors.push(...window.__errs);
  if (out.errors.length && !A.observe) throw Error(out.errors.join('\n'));
  if (A.export) out.save = { bank: JSON.parse(localStorage.getItem(Bank.key)), arena: ArenaBook.read() };
  return [out, ...shots];
})
