// node tools/audit.js tools/audit/road-reloads.js "" 1
// Load through the real save, bank and title hooks. One throwaway browser tab.
// Pass '{"browser":true}' as the final argument to include full page restarts.
async (S, N, A) => {
  if (N !== 1 || Store.canWrite || !window.__auditRAF || Slots.any()) throw Error('Disposable profile only');
  const results = {}, errors = [];
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const test = (name, task) => {
    try { task(); results[name] = (results[name] || 0) + 1; }
    catch (e) { errors.push([Run.s?.act, name, e.message, e.stack.split('\n')[1]]); }
  };
  const empty = JSON.stringify(Object.fromEntries(Object.entries(Bank)
    .filter(([k]) => Object.getOwnPropertyDescriptor(Bank, k).writable)));
  const reload = () => {
    SlotBackup.decode(SlotBackup.encode(Slots.cur()));
    App.screen = 'title'; App.runKind = null;
    BigFind.next = App.F = Run.s = RunUI.reward = RunSave.endingRun = null;
    RunUI.mode = RunUI.shop = RunUI.smith = RunUI.event = RoadEv.id = null;
    Object.assign(Bank, JSON.parse(empty), { gear: [], uid: 1, wornAll: { hero: {} } });
    Bank.load(); applyArts(); Title.start();
    check(Run.s && !Slots.stale && Slots.ready(), 'Continue blocked');
    return Run.s;
  };
  const setup = act => {
    App.area = Math.ceil(act / 3); App.runKind = App.F = null; App.screen = 'run';
    Bank.story = { intro: true, tutorial: true, beatShell: true, campFirst: true, campNight: true, campActNight: true,
      metFx: { all: true }, metStranger: true, lessons86: true, ashFirst: true, gateFive: true };
    for (let i = 1; i <= 6; i++) Bank.story['cleared' + i] = true;
    for (const id of Object.keys(CUTSCENES)) Bank.story['cut.' + id] = true;
    const s = AU.run({ area: App.area, act: 1 + (act - 1) % 3, lv: LV_MAX,
      party: ['mage', 'duelist'], bench: ['archer', 'healer'] });
    s.gold = 500; s.r = makeRng(s.seed = App.seed = 795 + act); s.arrived = act;
    if (App.area === 5) Object.assign(Boat.S(), { sunk: act === 15, asked: { mid: true, raft: true } });
    s.map = actMap(s); ActArrive.on = false; Bank.save();
    RunUI.open('map');
    return s;
  };
  const snapshot = () => {
    const s = Run.s, screen = App.screen, mode = screen === 'run' && RunUI.mode;
    return JSON.stringify([s.seed, s.r.state(), s.at, s.path, s.n, s.hp, s.gold, s.boons, s.pack, Bank.embers,
      screen, mode, screen === 'fight' && App.F.units.map(u => [u.kind, u.hp]),
      screen === 'cutscene' && Cutscene.id, s.map.nodes[s.at]?.event,
      mode === 'shop' && RunUI.shop, mode === 'smith' && RunUI.smith.map(e => [e.kind, e.p.id]),
      mode === 'event' && RunUI.event?.title, mode === 'reward' && RunUI.reward.boons]);
  };
  const compare = () => {
    const old = snapshot();
    Run.s.hp = Bank.embers = 1; Bank.save();
    reload(); check(snapshot() === old, old + ' > ' + snapshot());
  };
  const restarts = async () => {
    const s = setup(16);
    Run.gain('tlrSeams');
    Run.enter(Object.values(s.map.nodes).find(n => n.type === 'rest'));
    const first = snapshot();
    Store.canWrite = false;
    const pane = document.createElement('iframe');
    const play = code => pane.contentWindow.eval(code);
    const snap = () => play('(' + snapshot + ')()');
    const restart = async (type, previous = snap()) => {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Timeout on ' + type)), 120000);
        pane.onload = () => { clearTimeout(timer); resolve(); };
        if (pane.isConnected) play('location.reload()');
        else { pane.src = location.href; document.body.appendChild(pane); }
      });
      play("Settings.sound = Settings.music = false; App.hold = true; Title.start()");
      check(previous === snap(), type + ' ' + previous + ' > ' + snap());
      check(play('!__errs.length && Slots.ready()'), 'Browser error on ' + type);
      results.restarts.push(type);
    };
    const enter = type => play("RunUI.open('map'); Run.enter(Object.values(Run.s.map.nodes).find(n => n.type === '" + type + "'))");
    results.restarts = [];
    try {
      await restart('camp', first);
      enter('event'); await restart('event');
      enter('shop'); const shop = snap();
      play("svcOpen('swap')");
      check(play("RunUI.reward?.svc?.kind === 'swap'"), 'Service failed to open');
      await restart('shop', shop);
      enter('fight'); await restart('fight');
      play("App.F.over = 'won'; for (const u of App.F.units) if (u.side === 'enemy') { u.down = true; u.hp = 0; } Run.afterFight(App.F, App.runKind)");
      await Promise.resolve();
      check(play("RunUI.mode === 'reward' && RunUI.reward.again"), 'Missing post-fight reward');
      await restart('reward');
      play("RunUI.rows().find(r => r.boon && boonWho(r.boon) !== 'any').act()");
      check(play("RunUI.mode === 'reward' && Run.s.seamUsed && !RunUI.reward.again"), 'Missing second pick');
      await restart('second pick');
    } finally { pane.remove(); }
  };
  Coach.start = Coach.file = Coach.runUpdate = () => false;
  App.live = false; Store.canWrite = true; Settings.motion = 'reduced';
  try {
    for (const act of A.acts || Array.from({ length: 18 }, (_, i) => i + 1)) {
      const s = setup(act);
      test('map', compare);
      const seen = new Set();
      for (const n of Object.values(s.map.nodes)) {
        const type = n.secret ? 'secret' : n.type;
        if (type === 'boss' || seen.has(type)) continue;
        seen.add(type);
        test(type, () => {
          const q = setup(act).map.nodes[n.id];
          Run.enter(q);
          compare();
        });
      }
    }
    test('shop services', () => {
      const s = setup(16), n = Object.values(s.map.nodes).find(n => n.type === 'shop');
      check(n, 'Missing shop'); Run.gain('nbMine'); Run.enter(n);
      const original = RunUI.shop.join();
      svcOpen('swap'); check(RunSave.read().at.kind === 'enter', 'Service replaced the shop checkpoint'); reload();
      if (RunUI.mode === 'reward') RunUI.rows().at(-1).act();
      check(RunUI.mode === 'shop' && RunUI.shop.join() === original, 'Shop lost ' + JSON.stringify([original, RunUI.mode, RunUI.shop]));
      check(RunUI.tiles().some(t => t.id === 'boons'), 'No boon tile');
      // Older saves made at the service menu have no original inventory.
      svcOpen('remove'); RunSave.write({ kind: 'reward', reward: RunUI.reward });
      reload(); RunUI.rows().at(-1).act();
      check(RunUI.mode === 'shop' && RunUI.rawRows().some(r => r.label === 'Leave'), 'Cannot leave older shop save');
    });
    for (const source of ['nobody', 'tailor']) test(source, () => {
      const s = setup(12);
      const R = RunUI.reward = { title: 'VICTORY', gold: 0, drops: [], embers: 0, boons: NOB_BOONS.slice() };
      if (source === 'nobody') nobPicks(s.nobGot = { boons: 2 }, R);
      else Run.gain('tlrSeams');
      RunUI.open('reward');
      check(R.again, 'No initial bonus pick');
      reload();
      RunUI.rows().find(r => r.boon).act();
      check(RunUI.mode === 'reward' && RunUI.reward.boons.join() === NOB_BOONS.slice(1).join(), 'No second pick');
      reload(); RunUI.rows().find(r => r.boon).act();
      check(RunUI.mode === 'map' && Run.owns(NOB_BOONS[0]) && Run.owns(NOB_BOONS[1]), 'Lost or duplicated bonus pick');
      if (source === 'tailor') check(Run.s.seamUsed, 'Tailor bonus not consumed');
    });
    test('recipient', () => {
      setup(14); Run.gain('tlrSeams');
      RunUI.reward = { title: 'VICTORY', gold: 0, drops: [], embers: 0, boons: ['luckyCharm@any', 'nbElse'] };
      RunUI.open('reward');
      RunUI.rows()[0].act(); RunUI.rows().find(r => r.ok).act();
      check(RunUI.reward.boons.join() === 'nbElse' && Run.s.seamUsed, 'General card still offered');
      reload(); RunUI.rows()[0].act();
      check(RunUI.mode === 'map' && Run.owns('nbElse') && Run.owns('luckyCharm@hero'), 'Lost recipient');
    });
    for (const type of ['fight', 'elite']) {
      const s = setup(16);
      const n = Object.values(s.map.nodes).find(n => n.type === type);
      Run.gain('climbRule'); Run.enter(n);
      App.F.over = 'won'; App.F.overGold = 250;
      for (const u of App.F.units) if (u.side === 'enemy') { u.down = true; u.hp = 0; }
      Run.afterFight(App.F, type);
      await Promise.resolve();
      test('victory extras', () => {
        const payout = () => JSON.stringify([Run.s.gold, RunUI.reward.gold, RunUI.reward.trade, RunUI.reward.drops, Run.s.pack]);
        const before = payout();
        reload(); check(payout() === before, before + ' > ' + payout());
      });
    }
    if (errors.length) throw Error(JSON.stringify({ results, count: errors.length, errors: errors.slice(0, 12), last: errors.slice(-3) }));
    if (A.browser) await restarts();
    return [results];
  } finally { Store.canWrite = false; }
}
