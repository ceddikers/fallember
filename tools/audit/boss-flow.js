// node tools/audit.js tools/audit/boss-flow.js "" 1 '{"resume":true,"repeat":true}'
// Exercise the loaded encounter, scene, save and payout wrappers independently
// of balance. Force the outcome after entering each real fight. Use fights.js
// separately for full battles. Only run in audit.js's disposable profile.
async (S, N, A) => {
  if (Store.canWrite || !Array.isArray(window.__errs)) throw Error('Use tools/audit.js');
  if (N !== 1) throw Error('Use one audit tab per save slot');
  const results = [], shots = [];
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  const tick = dt => { App.wall += dt; App.uiT += dt; };
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  // Slots normally reload the whole page. Bank.load populates a fresh bank
  // and would append another copy of every relic to an already loaded one.
  const empty = JSON.stringify(Object.fromEntries(Object.entries(Bank)
    .filter(([k]) => Object.getOwnPropertyDescriptor(Bank, k).writable)));
  const reload = () => {
    const owned = () => JSON.stringify([Bank.wins, Bank.runs, Bank.embers,
      Object.entries(Bank.items).filter(([, n]) => n > 0).sort(), Bank.gear.map(g => g.id)]);
    const before = owned();
    App.screen = 'title'; BigFind.next = App.F = Run.s = RunUI.reward = RunSave.endingRun = null;
    // The booted test page has already equipped the starter set.
    Object.assign(Bank, JSON.parse(empty), { gear: [], uid: 1, wornAll: { hero: {} } });
    Bank.load();
    const after = owned();
    check(after === before, 'Bank changed on reload ' + before + ' > ' + after);
    return RunSave.resume();
  };
  const draw = name => {
    uiClearTargets(); uikitFrameStart(); renderRun(); uikitFrameEnd();
    if (A.shots && name) shots.push(AU.shot(name, 0, 0.7));
  };
  const drains = async (list, capture, ending) => {
    while (App.screen === 'cutscene') {
      const id = Cutscene.id;
      if (ending) {
        const save = RunSave.read();
        check(save?.at?.kind === 'ending' && save.at.after === id && save.s.result === 'won',
          'Missing ending checkpoint ' + id);
        if (A.resume) {
          check(reload() && App.screen === 'cutscene' && Cutscene.id === id,
            'Continue lost ending ' + id);
          await Promise.resolve();
          ending.resumed = true;
        }
      }
      const a = Cutscene.anim, done = Cutscene.then;
      list.push(id);
      check(list.length < 16, 'Scene loop ' + list);
      tick(0.6);
      if (capture) {
        for (let i = 0; i < 14 && a?.tick && Cutscene.then === done; i++) { tick(0.096); a.tick(); }
        if (Cutscene.then !== done) continue;
        draw('before-' + id);
      }
      const gate = a?.out;
      // Let long scenes reach their own end in the unskipped pass. Painted
      // panels still need a button to turn the page.
      const watch = A.watch && a?.tick;
      if (!watch) key('ShiftLeft');
      for (let i = 0; i < (watch ? 4800 : 36) && App.screen === 'cutscene' && Cutscene.then === done; i++) {
        tick(0.099);
        if (a?.tick && (!capture || watch)) a.tick(); else draw();
      }
      check(Cutscene.then !== done || App.screen !== 'cutscene',
        'Scene stuck ' + [id, gate, a?.out, a?.tc, a?.phase]);
      if (a) {
        const next = [App.screen, Cutscene.id, RunUI.n, App.F];
        done();
        check(next[0] === App.screen && next[1] === Cutscene.id && next[2] === RunUI.n && next[3] === App.F,
          'Stale scene callback ' + id);
      }
      await Promise.resolve();
    }
  };
  Coach.start = Coach.file = Coach.runUpdate = () => false;
  App.live = true; Store.canWrite = true;
  Settings.motion = A.reduced ? 'reduced' : 'full';
  try {
    for (const act of A.acts || Array.from({ length: 15 }, (_, i) => i + 4)) {
      const area = Math.ceil(act / 3), last = act % 3 === 0;
      Bank.story = { intro: true, campFirst: true, campNight: true, campActNight: true, lessons86: true,
        metFx: { all: true }, metStranger: true, bearerSword: true, ashFirst: true, gateFive: true };
      for (let i = 1; i < area; i++) Bank.story['cleared' + i] = true;
      for (const id of Object.keys(COACH)) Bank.story['taught.' + id] = true;
      for (let pass = 0; pass <= (A.repeat ? 1 : 0); pass++) {
        const row = { act, pass, before: [], after: [] }; results.push(row);
        try {
          const s = AU.run({ area, act: 1 + (act - 1) % 3, lv: LV_MAX,
            party: ['mage', 'duelist'], bench: ['archer', 'healer'] });
          s.r = makeRng(s.seed = 791 + act + pass);
          s.map = actMap(s); s.arrived = act; s.at = Object.keys(s.map.nodes)[0]; s.path = [s.at];
          const n = Object.values(s.map.nodes).find(n => n.type === 'boss');
          check(n, 'No boss on map');
          App.area = area; App.seed = s.seed; App.screen = 'run'; App.runKind = null;
          ActArrive.on = false; RunUI.open('map'); tick(2);
          const old = App.F, wins = Bank.wins;
          Run.enter(n);
          await drains(row.before, A.draw);
          // Rival duels offer solo or party. The voyage can also offer a boat part.
          for (let i = 0; i < 4 && App.screen === 'run' && RunUI.mode === 'event'; i++) {
            tick(1); draw();
            RunUI.sel = (act === 4 || act === 7) && pass ? 1 : 0;
            key('Space');
            await drains(row.before, A.draw);
          }
          check(App.screen === 'fight' && App.F !== old && App.runKind === 'boss',
            'Missing battle ' + [App.screen, RunUI.mode, RunUI.event?.title, Naming.open]);
          const F = App.F;
          row.foe = F.units.filter(u => u.side === 'enemy').map(u => u.kind);
          row.open = F.intro?.open;
          if (A.draw) {
            App.last = AU.now;
            for (let j = 0; j < 6; j++) frame(AU.now += 110);
            if (A.shots) shots.push(AU.shot('entry-' + act, 0, 0.7));
          }
          F.over = A.lose ? 'lost' : 'won';
          for (const u of F.units) if (u.side === (A.lose ? 'hero' : 'enemy')) { u.hp = 0; u.down = true; }
          const count = s.fights;
          Run.afterFight(F, 'boss'); await Promise.resolve();
          if (A.lose) {
            await drains(row.after, A.draw);
            check(s.result === 'lost' && Bank.wins === wins && !BigFind.next && App.screen === 'run' &&
              RunUI.mode === 'over', 'Defeat paid a reward or stalled');
            row.lost = true; continue;
          }
          check(s.fights === count + 1, 'Wrong fight total');
          const gold = s.gold, items = JSON.stringify(s.pack);
          if (!last && App.screen === 'cutscene') {
            const save = RunSave.read();
            check(save?.at?.after === Cutscene.id && save.s.act === act + 1 && save.s.campNext &&
              save.at.reward.gold === RunUI.reward.gold, 'Missing aftermath checkpoint ' + Cutscene.id);
            if (A.resume) {
              const saved = JSON.stringify([RunUI.reward.boons, RunUI.reward.drops]);
              const variant = act === 4 ? JSON.stringify(CUTSCENES.rivalBowl[0].rv2) : '';
              if (act === 4) CUTSCENES.rivalBowl = rv2AfterScene(false);
              check(reload() && App.screen === 'cutscene' && Cutscene.id === save.at.after &&
                JSON.stringify([RunUI.reward.boons, RunUI.reward.drops]) === saved, 'Continue lost the story or reward');
              if (variant) check(JSON.stringify(CUTSCENES.rivalBowl[0].rv2) === variant, 'Wrong rival variant');
              row.resumed = true;
            }
          }
          await drains(row.after, A.draw, last && row);
          if (act === 18 && row.after[0] === 'a6Cuff') check(row.after.join() ===
            'a6Cuff,a6Apple,a6Path,a6Light,a6Jump,a6Home,a6Check', 'Missing final chapter');
          check(App.screen === 'run', 'Story ended on ' + App.screen);
          if (row.after.length && UIA.setSnap && UIA.setO === STORY_FADE) {
            const page = RunUI.n;
            key('Space'); key('Space');
            check(RunUI.n === page && App.screen === 'run', 'Input crossed the story fade');
          }
          tick(0.7); draw();
          if (BigFind.on) {
            row.find = BigFind.L.map(q => q[0]);
            key('Space'); tick(0.7); draw();
          }
          check(Run.s.gold === gold && JSON.stringify(Run.s.pack) === items && Run.s.fights === count + 1,
            'Payout changed during scene or Continue');
          check(RunUI.mode === (last ? 'over' : 'reward') && !BigFind.on, 'Unexpected screen ' + RunUI.mode);
          check(Bank.wins === wins + (last ? 1 : 0), 'Wrong win total');
          tick(1); draw(A.draw && 'spoils-' + act);
          if (last) {
            check(!RunSave.read() && Run.s.result === 'won', 'Finished area retained a run save');
            if (Run.s.battleReport) {
              key('KeyB'); RunUI.click(40, 165, 0); draw();
              check(RunEnd.reportN === RunUI.n && !RunUI.fullLoot, 'Report opened hidden loot');
              key('Backspace'); draw();
              check(RunEnd.reportN !== RunUI.n, 'Back left the report open');
              key('KeyE'); draw(); key('KeyQ'); draw();
              check(RunEnd.reportN !== RunUI.n, 'Shoulder toggle failed');
            }
            key('Space'); tick(1);
            if (RunUI.mode === 'over' && App.screen === 'run') key('Space');
            check(App.screen === 'town' || App.screen === 'cutscene', 'No way home');
            row.home = App.screen;
          } else {
            check(!RunSave.read()?.at?.after && RunUI.reward.boons.length, 'Reward failed to supersede checkpoint');
            RunUI.sel = RunUI.rows().findIndex(r => r.boon && boonWho(r.boon) !== 'any');
            if (RunUI.sel < 0) RunUI.sel = 0;
            for (let i = 0; i < 5 && RunUI.mode === 'reward'; i++) { key('Space'); tick(0.6); }
            check(RunUI.mode === 'rest' && Run.s.act === act + 1 && !Run.s.campNext, 'Missing camp ' + RunUI.mode);
            row.camp = Run.s.act;
            CampTalk.on = false;
          }
        } catch (err) {
          row.error = String(err.stack || err).split('\n').slice(0, 3).join(' ');
          if (!A.collect) throw Error(JSON.stringify(row));
          break;
        }
      }
    }
  } finally { Store.canWrite = false; }
  return [...results, ...shots];
}
