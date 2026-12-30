// Full browser restarts, always in a throwaway profile. The outer audit page
// stays alive while the inner game's actual location.reload() runs.
async (S, N) => {
  if (N !== 1 || Store.canWrite || !window.__auditRAF || Slots.any()) throw Error('Needs one disposable audit tab');
  const pane = document.createElement('iframe');
  pane.width = 1000; pane.height = 600;
  const loaded = () => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Game frame did not load')), 120000);
    pane.onload = () => { clearTimeout(timer); resolve(); };
  });
  const enter = loaded();
  pane.src = location.href;
  document.body.appendChild(pane);
  const play = code => pane.contentWindow.eval(code);
  const check = (s, why) => { if (!play(s)) throw Error(why); };
  const boot = () => {
    check("App.screen === 'title' && !!App.canvas && !Slots.stale", 'Game did not reach title');
    play("Settings.sound = Settings.music = false; App.hold = true");
  };
  const stop = async expected => {
    play("Options.open = true; RoadPause.ask()");
    check("Confirm.open && Confirm.text.includes(" + JSON.stringify(expected) + ")", 'No confirmation for ' + expected + ' / ' + play('Confirm.text + RoadPause.failed'));
    const next = loaded();
    play("Confirm.close(true)");
    await next;
    boot();
    play("Title.start()");
  };
  try {
    await enter;
    boot();
    play("Bank.story.intro = Bank.story.tutorial = Bank.story.metMage = true; Bank.embers = 123; Bank.save(); Controls.set('act','KeyQ'); Settings.offset = 35; Store.save(); Run.start(44271); RunUI.open('map')");
    await stop('map');
    check("App.screen === 'run' && RunUI.mode === 'map' && Run.s.seed === 44271 && Bank.embers === 123", 'Map did not resume');
    check("Settings.offset === 35 && keyFrom('Space') === 'KeyQ' && keyFrom('KeyQ') === 'Space'", 'Lost settings');
    play("Run.enter(Object.values(Run.s.map.nodes).find(q => q.type === 'fight' && !q.enc?.beforeCut))");
    check("App.screen === 'fight' && !!App.runKind", 'Setup fight did not open');
    const snapshot = "JSON.stringify([Run.s.seed,Run.s.at,Run.s.n, App.F.units.map(u=>[u.kind,u.hp]), Bank.embers])";
    const prior = play(snapshot);
    play("App.F.units[0].hp = 1; Bank.embers = 1; Bank.save()");
    await stop('fight');
    if (play(snapshot) !== prior) throw Error('Fight changed on resume ' + prior + ' to ' + play(snapshot));
    play("Bank.story.a5Draw = ['hero', 'sister', 'rival', 'mage']; RunSave.clear(); Bank.save(); Run.s=null; App.runKind=null; Arena.win({T:arT('stone'),G:{name:'Saved prize'}})");
    const gifts = play("JSON.stringify(Arena.last.gifts)");
    const restart = async () => { const p = loaded(); play('location.reload()'); await p; boot(); play('Title.start()'); };
    await restart();
    check("Array.isArray(Bank.story.a5Draw) && Bank.story.a5Draw.join() === 'hero,sister,rival,mage'", 'Portrait lost');
    if (play("JSON.stringify(Arena.last?.gifts)") !== gifts) throw Error('Prize choice missing');
    check("RunUI.mode === 'arenaWon' && Arena.won(arT('stone')) === 1", 'Arena win was lost');
    play("RunUI.rows()[0].act()");
    await restart();
    check("!ArenaBook.get().pendingPrize && Arena.won(arT('stone')) === 1 && Bank.gear.filter(p=>p.id==='roadbreaker').length === 1", 'Prize was lost or repeated');
    return [{ restarts: 4, map: true, fight: true, settings: true, portrait: true, prize: JSON.parse(gifts) }];
  } finally { pane.remove(); }
}
