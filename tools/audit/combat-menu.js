// node tools/audit.js tools/audit/combat-menu.js "" 1
// Exercise the loaded HUD and canvas handlers, including clicks while the move slides in.
async (S, N, A) => {
  if (Store.canWrite || N !== 1) throw Error('Use tools/audit.js with one fresh tab');
  const shots = [], check = (ok, why) => { if (!ok) throw Error(why); };
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  const pointer = (x, y, button = 0) => {
    const r = App.canvas.getBoundingClientRect(), scale = window.devicePixelRatio || 1;
    const init = { clientX: r.left + (x * view.s * APX + view.ox) / scale,
      clientY: r.top + (y * view.s * APX + view.oy) / scale, button, bubbles: true, movementX: 1 };
    for (const type of ['mousemove', 'mousedown', 'mouseup']) App.canvas.dispatchEvent(new MouseEvent(type, init));
  };
  const center = ([x, y, w, h]) => [x + w / 2, y + h / 2];
  const draw = dt => {
    App.wall += dt; App.uiT += dt;
    uiBegin(); Tips.begin();
    Menu.draw(App.F.t);
  };
  const row = id => {
    const i = Menu.rows().findIndex(q => q.id === id);
    check(i >= 0, 'Missing row ' + id);
    return i;
  };
  const open = id => { Menu.setRow(row(id)); Menu.confirm(); };
  Coach.start = () => false;
  AU.run({ lv: 40, party: ['mage', 'healer'] });
  KITS.mage.skills = ['mend', 'stoneWard', 'frostLance', 'hailbloom'];
  KITS.healer.skills = ['vigil'];
  function start(kind = 'hero') {
    const F = AU.start({ name: 'Menu', kinds: ['tusker', 'tusker'] }, 'fight');
    F.intro = null; F.phase = 'menu'; F.turn = F.living('hero').find(h => h.kind === kind);
    F.turn.focus = FOCUS_MAX; F.turn.od = OD_MAX;
    if (kind === 'healer') F.turn.chime = 8;
    F.pouch = { ...POUCH_START }; F.firstTry = null;
    App.live = true; App.padUsed = false;
    Menu.reset(); Menu.update(); Menu.setRow(0);
    draw(0.5);
    return F;
  }

  // Every transition between rows should leave the original click on that row,
  // including a small-font selection after a large one and the reverse.
  let hovers = 0;
  start('mage');
  for (const mode of ['main', 'skills', 'items', 'more']) {
    Menu.mode = mode;
    const n = Menu.rows().length;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (MENU2.first(i) !== MENU2.first(j)) continue;
      for (const dy of [-5, 0, 5]) {
        Menu.setRow(i);
        const [x, y] = center(Menu.cells()[j]);
        Menu.hover(x, y + dy);
        check(Menu.curRow() === j && Menu.rowAt(x, y + dy) === j, mode + ' hover/click ' + [i, j, dy]);
        hovers++;
      }
    }
  }

  let clicks = 0;
  const cases = [['hero','attack','one'], ['mage','mend','one'], ['mage','frostLance','one'],
    ['mage','stoneWard','party'], ['healer','ult','all'], ['healer','vigil','fallen']];
  for (const motion of ['full','reduced']) for (const [kind,id,scope] of cases) {
    Settings.motion = motion;
    const F = start(kind);
    if (!['attack','ult'].includes(id)) open('skills');
    open(id);
    check(Menu.targetScope() === scope, id + ' scope: ' + Menu.targetScope());
    Menu.move(1);
    const target = Menu.targetId(), other = Menu.foes().find(u => u.id !== target);
    draw(0);
    if (motion === 'reduced') check(Menu.pick.button[0] === 12, 'Still sliding in reduced motion');
    else draw(0.06);
    const [x,y] = center(Menu.pick.button);
    if (other) Menu.nameHits.push([other, x-10, y-10, 20, 20]);
    pointer(x,y);
    // An all-enemy move records the clicked target but approaches the nearest foe.
    const choices = F.inputs.filter(e => e[1] === 'choose');
    check(!Menu.mode && F.act && choices.length === 1 && choices[0][3] === target, id + ' failed to confirm target ' + target + ' (' + motion + ')');
    clicks++;
  }
  Settings.motion = 'full';
  let F = start();
  const reps = A.reps || 300;
  for (let i = 0; i < reps; i++) {
    Menu.click(...center(Menu.cellOf('attack')), 0);
    check(Menu.mode === 'target', 'Attack did not open ' + i);
    draw(0); draw((i % 16 + 4) / 60);
    Menu.move(1);
    Menu.click(...center(Menu.pick.button), 2);
    check(Menu.mode === 'main' && !F.act && !F.inputs.length, 'Cancelled attack fired ' + i);
    draw(0);
  }
  open('more'); open('analyze'); key('ShiftLeft');
  check(Menu.mode === 'more' && Menu.cur()?.id === 'analyze', 'Analyze lost its parent');
  Menu.back();
  key('Digit1'); key('Digit3');
  check(Menu.mode === 'target', 'Unrelated shortcut fired');
  key('Numpad1');
  check(F.act && !Menu.mode, 'Repeated shortcut did not confirm');
  key('Digit2');
  check(Menu.ahead?.length, 'No queued command');
  F = start();
  check(!Menu.ahead && Menu.mode === 'main', 'Queued key crossed fight boundary');
  App.padUsed = true;
  key('KeyR'); key('KeyR');
  check(F.act?.move.ult && !Confirm.open, 'Controller Ultimate failed');
  F = start();
  const hurt = F.living('hero')[1];
  hurt.hp--;
  open('items'); Menu.setRow(0); Menu.confirm();
  const n = F.pouch.potion;
  draw(0); draw(0.3);
  Menu.tIndex = Menu.foes().findIndex(h => h.hp === h.hpMax);
  pointer(...center(Menu.pick.button));
  check(Menu.mode === 'target' && F.pouch.potion === n && !F.act, 'Wasted a potion');
  Menu.tIndex = Menu.foes().indexOf(hurt);
  pointer(...center(Menu.pick.button));
  check(F.act?.target === hurt && F.pouch.potion === n - 1, 'Potion not used exactly once');

  for (const kind of ['mage','healer']) {
    F = start(kind);
    F.turn.fx = { silence: { n: 1 } };
    open('skills');
    check(!Menu.can(Menu.rows()[0]), 'Silence allowed a spell or song');
    Menu.back(); open('attack'); key('Space');
    check(F.act?.id === kitBasic(F.turn), 'Silence blocked the basic attack for ' + kind);
  }
  AU.run({ lv: 40, party: ['archer'] });
  KITS.archer.lore = ['mistVeil'];
  F = start('archer');
  open('skills'); open('lore'); open('mistVeil');
  check(Menu.targetScope() === 'self', 'Mist Veil lost its self target');
  draw(0); draw(0.3);
  pointer(...center(Menu.pick.button));
  check(F.act?.target === F.turn && F.act.id === 'mistVeil', 'Self-targeted lore failed');
  clicks++;
  if (A.shots) {
    F = start();
    const capture = name => {
      draw(0); draw(0.7);
      View.update(F.t); render(F.t);
      shots.push(AU.shot(name, 0));
    };
    capture('combat-ready');
    const point = center(Menu.cellOf('ult'));
    Menu.hover(...point); capture('combat-hover');
    pointer(...point);
    check(Menu.mode === 'target', 'Ultimate lost the click after hover');
    App.mouse = [56, 220];
    capture('combat-target');
    pointer(...center(Menu.pick.button));
    check(F.act?.move.ult, 'Ultimate did not launch');
  }
  YardDrill.start('golem', YardDrill.moves('golem')[0]);
  const footer = code => {
    AU.frames(0.05);
    const h = UI.keyHits.find(q => q.code === code);
    check(h, 'Missing footer button ' + code);
    pointer(h.x + h.w / 2, h.y + h.h / 2);
  };
  const practice = Settings.practice, round = YardDrill.round;
  footer('KeyP'); check(Settings.practice !== practice, 'Timings was ignored');
  footer('KeyR'); check(YardDrill.round === round + 1, 'Retry was ignored');
  footer('Escape'); check(Options.open, 'Options was ignored'); key('Escape');
  footer('KeyT'); check(App.screen === 'town' && Town.mode === 'drillMove', 'Attacks was ignored');
  return [{ hovers, clicks, cancellations: reps, shortcuts: 'passed', potion: 'passed', drill: 'passed' }, ...shots];
}
