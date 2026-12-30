// node tools/audit.js tools/audit/opening-keys.js "" 1
// Optional arguments {"remap":true,"shots":true} or {"pad":"xbox","retry":true,"hold":true}.
// Use the game's ordinary frames and key listeners, including the combat clock.
async (S, N, A) => {
  if (N !== 1 || Store.canWrite || !window.__errs || Slots.any() || App.screen !== 'title') throw Error('Use a fresh disposable audit profile');
  Store.canWrite = true;
  const result = { screens: [], tips: [], keys: 0, hits: 0 }, shots = [];
  const check = (ok, msg) => {
    if (!ok) throw Error(msg + ' ' + JSON.stringify([App.screen, App.runKind, Naming.open, Cutscene.id, Town.mode, RunUI.mode,
      Tutorial.L?.phase, Tutorial.L?.i, Tutorial.L?.tries, App.F?.phase, App.F?.act?.id, App.F?.over, Menu.mode, Coach.on?.id, Coach.tip?.id, App.wall,
      gameWindowOpen(), Options.open, Glossary.open, Confirm.open, App.hold, App.uiT, Away.holds(), Cutscene.anim?.tc, Cutscene.anim?.phase]));
  };
  const capture = name => {
    if (result.screens.includes(name)) return;
    result.screens.push(name);
    if (A.shots) shots.push(AU.shot('opening-' + name, 0, 0.75));
  };
  // The headless runner supplies the frame interval. Synchronize key events
  // with the frame just drawn, even on a slow machine.
  let now = App.last;
  HoldSkip.now = () => now / 1000;
  function tick(ms = 100) {
    frame(now += ms);
    check(!window.__errs.length, window.__errs[0]);
    check(!App.auto, 'Auto unexpectedly enabled');
  }
  const wait = n => { for (let i = 0; i < n; i++) tick(); };
  const pad = { id: A.pad || '', mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
  if (A.pad) Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] });
  function tap(code = keyOf('act'), key) {
    Object.defineProperty(performance, 'now', { configurable: true, value: () => now });
    try {
      if (A.pad) {
        const button = pad.buttons.find((_, i) => PadFeel.code(i) === code);
        check(button, 'No controller shortcut ' + code);
        button.pressed = true; padPoll(); button.pressed = false; padPoll();
      } else for (const type of ['keydown', 'keyup']) {
        const event = new KeyboardEvent(type, { code, key: key ?? (code === 'Space' ? ' ' : code), cancelable: true });
        Object.defineProperty(event, 'timeStamp', { value: now });
        window.dispatchEvent(event);
      }
    } finally { delete performance.now; }
    result.keys++;
  }
  for (let i = 0; !Title.shown() && i < 300; i++) tick();
  check(Title.shown() && Title.rows()[Title.sel].id === 'new', 'Missing New Game');
  wait(6); capture('title');
  if (A.remap) {
    tap('Escape');
    for (let i = 0; Options.tab !== 'help' && i < 8; i++) tap('Tab');
    for (let i = 0; Options.cur().label !== 'Controls' && i < 20; i++) tap('ArrowDown');
    tap('Space'); wait(3);
    check(Controls.open, 'Missing controls');
    tap('Enter'); tap('KeyV');
    tap('ArrowDown'); tap('Enter'); tap('Space');
    tap('ArrowDown'); tap('Enter'); tap('KeyU');
    wait(3); capture('controls');
    tap('Escape'); tap('Escape');
    check(keyOf('act') === 'KeyV' && keyOf('dodge') === 'Space' && !Options.open, 'Binding failed');
    wait(5);
  }
  tap(); wait(5);
  check(Naming.open, 'Missing naming screen');
  if (A.remap) {
    const clickHint = code => {
      const h = UI.keyHits.find(h => h.code === code), r = App.canvas.getBoundingClientRect();
      check(h, 'Missing naming shortcut ' + code);
      App.canvas.dispatchEvent(new MouseEvent('mousedown', { button: 0, cancelable: true,
        clientX: r.left + (view.ox + (h.x + 4) * view.s * APX) / devicePixelRatio,
        clientY: r.top + (view.oy + (h.y + 4) * view.s * APX) / devicePixelRatio }));
    };
    tap('KeyV', 'v'); tick(); check(Naming.v === 'V', 'Action binding swallowed a name');
    clickHint('Escape'); check(!Naming.open, 'Naming shortcut failed');
    tap(); wait(5);
    check(Glossary.pages(GLOSS['lesson.duelist']).some(p => p.say.includes('press U')), 'Stale Sweep binding');
  }
  if (A.pad) {
    tap('ArrowDown'); for (let i = 0; i < 4; i++) tap('ArrowRight'); tap();
    for (let i = 0; i < 3; i++) tap('ArrowRight'); tap();
    tap('ShiftLeft'); check(Naming.v === 'A', 'Erase');
    tap(); for (let i = 0; i < 3; i++) tap('ArrowLeft'); tap();
    tick(); capture('name'); tap('ArrowDown'); tap('ArrowDown'); tap('ArrowRight'); tap();
  } else {
    for (const ch of 'Adx') tap('Key' + ch.toUpperCase(), ch);
    tap('Backspace'); tap('KeyA', 'a'); tick(); capture('name');
    tap('Enter');
  }
  check(heroName() === 'Ada' && App.screen === 'cutscene' && Cutscene.id === 'intro', 'Name or intro skipped');
  if (A.pad) {
    wait(30); capture('intro');
    const intro = Cutscene.anim, before = intro.tc;
    check(HoldSkip.shown(), 'Missing hold prompt');
    tap('ShiftLeft');
    check(intro.tc === before, 'A controller tap skipped the intro');
    if (A.hold) {
      pad.buttons[1].pressed = true; padPoll(); wait(5);
      check(intro.tc < intro.out, 'The scene skipped early');
      wait(4);
      await new Promise(resolve => setTimeout(resolve, 0));
      pad.buttons[1].pressed = false; padPoll();
      check(intro.tc >= intro.out && App.padUsed, 'A controller hold failed to skip');
      result.held = true;
    }
  }
  const scene = () => {
    for (let i = 0; App.screen === 'cutscene' && i < 1200; i++) {
      tick();
      if (i === 30) capture(Cutscene.id);
      if (i % 7 === 6 && App.screen === 'cutscene') tap();
    }
    check(App.screen !== 'cutscene', 'Stuck in scene');
  };
  scene();
  check(Tutorial.first && Bank.story.intro && Bank.story.firstLessonPending, 'No first lesson');
  const seen = new Set();
  function fight(lesson) {
    const F = App.F;
    for (let i = 0; i < 2400 && App.screen === 'fight'; i++) {
      const L = Tutorial.L;
      if (L && F.t >= Tutorial.speakAt(F) && F.phase === 'gap' && ['say', 'end'].includes(L.phase)) {
        if (Tutorial.typed() < Tutorial.words().length || App.wall - Tutorial.lt0 < 2) { tick(); continue; }
        if (L.phase === 'say') check(Tutorial.words().toUpperCase().includes('TAP ' + shownKey('SPACE')), 'Wrong action in instruction');
        capture(L.phase === 'end' ? 'passed' : 'instruction-' + L.i);
        if (L.phase === 'end') result.lessons = L.log;
        tap(); tick(); continue;
      }
      if (LevelShow.on || F.over) {
        check(F.over === 'won', 'First fight lost');
        if (LevelShow.on || App.wall - App.overAt > 1.3) capture(LevelShow.on ? 'level' : 'victory');
        tick(); if (i % 6 === 0 && App.screen === 'fight') tap();
        continue;
      }
      if (F.phase === 'menu') {
        wait(8);
        if (Coach.tipLive()) {
          const id = Coach.tip.id;
          result.tips.push(id); capture('tip-' + id);
          tap(keyOf('glossary'));
          check(Coach.on?.id === id, 'Cannot open tip');
          for (let j = 0; Coach.on && j < 20; j++) { wait(30); capture('help-' + id + '-' + Coach.on.i); tap(); }
          check(!Coach.on && F.phase === 'menu', 'Help did not restore turn');
        }
        if (Menu.mode === 'main') capture(lesson ? 'lesson-menu' : 'battle-menu');
        tap(); tick(); continue;
      }
      const b = F.phase === 'act' && F.act.blows[F.act.bi];
      if (b && !b.grade && b.input !== 'auto' && !seen.has(b)) {
        const dt = (b.L - App.sync.fight) * 1000 / App.sync.rate;
        if (dt > 8) { tick(Math.min(90, Math.max(6, dt * 0.8))); continue; }
        seen.add(b);
        // On retry, miss the first cut, dodge the first block, then miss
        // both sides on the road until the game offers a timing reminder.
        const miss = lesson ? A.retry && !L.tries : !F.coached && (A.retry || F.act.actor.side === 'enemy');
        if (miss && lesson && L.i === 1) tap(keyOf('dodge'));
        if (!miss) {
          tap(); result.hits++;
          capture(lesson ? 'practice-' + L.i : 'attack');
        }
      }
      tick(70);
    }
    check(App.screen !== 'fight', 'Stuck in combat');
    if (lesson && A.retry) check(F.stats.dodges === 1, 'Dodge should work on a tap');
    if (lesson) check(result.lessons?.length === 2 && result.lessons.every(l => l.tries === (A.retry ? 2 : 1) && !l.letGo), 'Basic inputs failed');
    else result.battle = [F.def.name, F.over, F.stats.clean];
  }
  fight(true);
  const grades = Glossary.pages(GLOSS['lesson.grades'])[0].say;
  check(nameIn(grades).toUpperCase().includes('PRESS ' + shownKey('SPACE')), 'Wrong timing key ' + nameIn(grades));
  check(Bank.story.tutorial && !Bank.story.firstLessonPending && Cutscene.id === 'lessonsDone', 'Basics unfinished');
  scene();
  wait(14); capture('street');
  check(App.screen === 'town' && Town.mode === 'street', 'Missing street');
  tap('Tab'); wait(7);
  check(Town.rows()[Town.sel]?.place?.id === 'gate', 'Missing gate');
  tap(keyOf('dodge')); wait(7);
  check(Town.mode === 'street', 'Back should work on a tap');
  tap('Tab'); wait(7);
  tap(); wait(7);
  check(Town.mode === 'gate', 'Gate entry failed');
  if (!Town.rows()[Town.sel].go) tap('ArrowDown');
  wait(4); capture('gate');
  check(Town.rows()[Town.sel].go, 'No Set out');
  tap(); wait(7);
  for (let i = 0; i < 500 && App.screen !== 'fight'; i++) {
    tick();
    if (App.screen === 'run' && RunUI.mode === 'map' && !RunUI.travel) {
      wait(16); capture(ActArrive.on ? 'arrival' : 'map');
      if (Coach.tipLive()) {
        const id = Coach.tip.id;
        tap(keyOf('glossary')); wait(16); capture('help-' + id);
        check(Coach.on?.id === id, 'No map help');
        tap('Escape'); wait(5);
      }
      tap();
    } else if (i % 6 === 0) tap();
  }
  check(App.screen === 'fight' && App.runKind === 'fight', 'Did not enter the first battle');
  fight(false);
  check(result.tips.join() === (A.retry ? 'grades' : 'skills'), 'Wrong timing reminder ' + result.tips);
  wait(12); capture('reward');
  check(result.battle[1] === 'won' && Run.s.fights === 1 && RunUI.mode === 'reward', 'Missing first reward');
  tap(); wait(12);
  check(App.screen === 'run' && RunUI.mode === 'map', 'Could not take reward');
  capture('next-route');
  return [...shots, result];
}
