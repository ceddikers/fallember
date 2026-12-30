// node tools/audit.js tools/audit/optional-events.js "" 1
// Select each road choice in a fresh fixture, including both sides of a gamble.
// Scenes enter through their real exit callback. Combat stops at Run.fight.
// Pass '{"cards":true}' as the final argument to include the Three Pots iframe.
async (S, N, A) => {
  if (N !== 1 || Store.canWrite || !window.__auditRAF || Slots.any()) throw Error('One disposable tab only');
  const check = (v, msg) => { if (!v) throw Error(msg); };
  const out = {}, errors = [], skipped = [], scenes = [], needs = [];
  const count = k => { out[k] = (out[k] || 0) + 1; };
  const test = (id, fn) => {
    try { fn(); }
    catch (e) { errors.push([id, e.message, e.stack.split('\n')[1]?.trim()]); }
  };
  const wait = (t = 1) => { App.wall += t; App.uiT += t; };
  const key = code => { wait(); RunUI.key(code); };
  const draw = () => { uiClearTargets(); uikitFrameStart(); renderRun(); uikitFrameEnd(); };
  App.live = App.auto = false; Settings.motion = 'reduced';
  Sfx.play = Sfx.wind = Coach.start = Coach.file = Coach.runUpdate = () => false;
  const initial = JSON.stringify(Object.fromEntries(Object.entries(Bank)
    .filter(([k]) => Object.getOwnPropertyDescriptor(Bank, k).writable)));
  const cuts = Object.keys(CUTSCENES).map(k => 'cut.' + k);
  let fight;
  Run.fight = (e, type) => {
    check(e?.kinds?.length && e.kinds.every(k => Object.hasOwn(KITS, k)), 'Unknown foe ' + JSON.stringify(e));
    check(!fight, 'Two fights started');
    fight = { e, type };
  };
  const setup = (act, id, party = ['mage', 'duelist', 'archer', 'healer']) => {
    wait(); App.area = Math.ceil(act / 3); App.screen = 'run'; App.runKind = null;
    Object.assign(Bank, JSON.parse(initial));
    Bank.story = { intro: true, tutorial: true, beatShell: true, campNight: true, bonds: {}, metStranger: true, lessons86: true };
    for (const k of cuts) Bank.story[k] = true;
    for (let i = 1; i <= 6; i++) Bank.story['cleared' + i] = true;
    Bank.pouch = { potion: 2, honey: 1 }; Bank.embers = 200;
    const s = AU.run({ area: App.area, act: 1 + (act - 1) % 3, lv: LV_MAX,
      party: party.slice(0, 2), bench: party.slice(2) });
    s.gold = 500; s.r = makeRng(s.seed = App.seed = 795 + act); s.arrived = act;
    for (const m of [s, ...s.party]) m.hp = Math.round(m.hpMax * 0.5);
    if (App.area === 5) {
      Object.assign(Boat.S(), { sunk: act === 15, asked: { mid: true, raft: true },
        parts: [], lost: Object.keys(BOAT_PARTS).slice(0, 2) });
      s.pack.starScale = 4;
    }
    s.map = actMap(s); ActArrive.on = false; BigFind.next = RunUI.reward = fight = null;
    RunUI.open('map');
    if (id) {
      const n = Object.values(s.map.nodes).find(n => n.type === 'event' && n.road && !n.secret)
        || Object.values(s.map.nodes).find(n => n.type === 'fight');
      Object.assign(n, { type: 'event', road: true, event: id });
      s.roadMet = [id]; Run.enter(n);
      check(RoadEv.id === id && App.screen === 'run' && RunUI.mode === 'event', 'Entry ' + [App.screen, RunUI.mode, RoadEv.id]);
      if (RoadEv.phase === 'talk') key('ShiftLeft');
      if (id === 'stormGlass' || ROAD_EVENTS[id].choices.some(c => c.needSay?.includes('? stops'))) {
        // An eligible fork straight ahead and a second one on a closed road.
        const L = Object.values(s.map.nodes).filter(q => q.row > n.row).sort((a, b) => a.row - b.row);
        check(L.length >= 3, 'No future nodes');
        L[0].type = 'elite'; L[0].burn = false;
        L[1].type = 'unknown';
        L[2].type = 'elite'; L[2].burn = false;
        s.map.edges[n.id] = [L[1].id]; s.map.edges[L[1].id] = [L[2].id]; s.map.edges[L[2].id] = [];
      }
    }
    return s;
  };
  const playGame = won => {
    const G = RoadEv.game;
    check(G && RoadEv.phase === 'game', 'Minigame did not start');
    wait(); draw();
    if (G.beat) {
      for (const t of G.B.times) {
        App.wall = G.t0 + t;
        if (won) RunUI.key('Space');
        RoadEv.gameStep();
      }
      wait(); RoadEv.gameStep();
      check(G.hit.filter(v => v > 0).length === (won ? G.B.times.length : 0), 'Timing input');
    } else {
      wait(4);
      const seq = won ? G.seq : [(G.seq[0] + 1) % 4];
      for (const i of seq) key('Key' + RoadEv.KEYS[i].toUpperCase());
      check(G.won === won, 'Memory input');
    }
    wait(2); RoadEv.gameStep();
    check(!RoadEv.game, 'Minigame still open');
    count(G.beat || 'candles');
  };
  const finish = s => {
    if (RoadEv.phase === 'talk') key('ShiftLeft');
    if (fight) {
      check(s.roadAfter?.id === RoadEv.id, 'Fight without return route');
      count('fight'); return;
    }
    if (RoadEv.phase === 'done') key('Space');
    if (RunUI.mode === 'reward') {
      const choice = RunUI.rows().find(r => r.boon && boonWho(r.boon) !== 'any');
      check(choice, 'No boon to take'); choice.act(); count('boons');
    }
    check(RunUI.mode === 'map', 'Stuck at ' + [RunUI.mode, RoadEv.phase]);
    check([s, ...s.party].every(m => Number.isFinite(m.hp) && m.hp > 0 && m.hp <= m.hpMax), 'Invalid HP');
    check([s.gold, ...Object.values(s.pack), ...Object.values(Bank.pouch)].every(x => Number.isSafeInteger(x) && x >= 0), 'Invalid inventory');
    check(Object.keys(s.pack).every(k => Object.hasOwn(ITEMS, k)), 'Unknown item ' + JSON.stringify(s.pack));
    check(s.boons.every(b => !!boonOf(b)), 'Unknown boon ' + s.boons);
  };
  for (const [id, E] of Object.entries(ROAD_EVENTS)) {
    if (A.ids && !A.ids.includes(id)) continue;
    if (['offTheTop', 'puffinPost'].includes(id)) { skipped.push(id); continue; }
    const act = E.act || E.acts?.[0] || (E.area ? 3 * E.area - 1 : 6);
    const party = E.when?.toString().includes("!RE.has(s, 'duelist')") ? ['mage'] : undefined;
    test(id, () => {
      const s = setup(act, null, party);
      if (!roadFits(s, id)) needs.push(id);
      if (E.scene) scenes.push([id, ...E.choices.map(c => c.go)]);
      count('events'); count('area' + App.area);
    });
    for (const [i, c] of E.choices.entries()) {
      const label = id + '/' + i;
      if (c.blocked || c.need) test(label + ' locked', () => {
        const s = setup(act, id, party);
        if (c.blocked) {
          for (const m of [s, ...s.party]) { m.hp = m.hpMax; m.od = OD_MAX; }
          for (const k of Object.keys(POUCH)) Bank.pouch[k] = pouchMax();
        } else {
          s.gold = 0; s.pack = {}; Bank.pouch = {};
          if (id === 'sap' || id === 'oldMiner') Bank.pouch = { honey: pouchMax(), potion: pouchMax() };
          if (id === 'glassField') Run.gain('kStormGlass');
          if (id === 'warmEgg') Run.gain('kWhelpScale');
          if (s.boat) s.boat.lost = [];
          s.map.edges[s.at] = [];
        }
        Bank.story.picks = { [id]: 1 << (i + 1) };
        const row = RunUI.rows()[i];
        check(row?.dim, 'Lock not displayed');
        row.act(); check(RoadEv.phase === 'choose' && picked(id, i + 1), 'Blocked choice recorded');
        count('locks');
      });
      for (const won of c.odds || c.game || c.beat ? [true, false] : [true]) test(label + (won ? '' : ' lose'), () => {
        const s = setup(act, id, party);
        let rolls = 0;
        const r = s.r;
        if (c.odds) s.r = Object.assign(() => ++rolls === 1 ? (won ? 0 : 0.999) : r(), { state: r.state });
        if (E.scene) {
          check(RoadEv.phase === 'scene' && c.go != null, 'Scene exit missing');
          RoadEv.sceneDone(c.go); count('sceneExits');
        } else {
          check(RoadEv.phase === 'choose', 'Choice missing ' + RoadEv.phase);
          if (A.draw || c.beat || c.game) { wait(); draw(); }
          const row = RunUI.rows()[i];
          check(row && !row.dim, row?.lockedReason || 'Not selectable');
          RunUI.sel = i; key('Space');
          check(picked(id, i), 'Choice not recorded');
          if (id === 'stormGlass' && i === 1) check(RE.ahead(s).some(n => n.burn), 'Inaccessible burning elite');
          if (c.game || c.beat) playGame(won);
          if (c.odds) count('gamble');
        }
        finish(s);
        if (c.odds && fight) check(rolls <= 2, 'Too many dice rolls: ' + rolls);
        count('branches');
      });
    }
  }
  const enterStop = (act, type, gold = 500) => {
    const s = setup(act);
    const n = Object.values(s.map.nodes).find(n => n.type === type) || Object.values(s.map.nodes).find(n => n.type === 'fight');
    n.type = type; s.gold = gold; Run.enter(n);
    check(RunUI.mode === (['altar', 'trader'].includes(type) ? 'event' : type), 'Stop not opened');
    return s;
  };
  if (!A.ids) for (const act of [2, 5, 8, 11, 14, 17]) {
    const row = pattern => {
      const r = RunUI.rows().find(r => pattern.test(r.label));
      check(r, 'No ' + pattern + ' in ' + RunUI.rows().map(r => r.label)); return r;
    };
    const take = () => {
      const r = RunUI.rows().find(r => r.boon && boonWho(r.boon) !== 'any');
      check(RunUI.mode === 'reward' && r, 'No boon choices');
      r.act(); check(RunUI.mode === 'map', 'No return after reward');
    };
    test('shrine ' + act, () => {
      const s = enterStop(act, 'altar'), hp = [s, ...s.party].map(m => m.hpMax);
      row(/Give blood/).act(); take();
      check([s, ...s.party].every((m, i) => m.hpMax === hp[i] - Math.round(hp[i] * ALTAR.hp)), 'Wrong shrine cost');
      const p = enterStop(act, 'altar', ALTAR.gold);
      row(/Leave gold/).act(); take(); check(!p.gold, 'Gold not paid');
      enterStop(act, 'altar', ALTAR.gold - 1);
      check(RunUI.rows().length === 2, 'Offered unaffordable payment');
      row(/Walk on/).act(); check(RunUI.mode === 'map', 'Cannot leave shrine'); count('shrines');
    });
    test('trader ' + act, () => {
      const s = enterStop(act, 'trader', 0);
      const stock = s.trader.wares.slice();
      check(stock.length === 3, 'Stock unavailable');
      for (const w of stock) rowFor(w).act();
      function rowFor(w) { return RunUI.rows().find(r => r.label === w.label); }
      check(stock.every(w => !w.sold), 'Bought with no money');
      s.gold = stock.reduce((tot, w) => tot + w.price, 0);
      for (const w of stock) {
        const before = s.pack[w.item] || 0;
        rowFor(w).act(); check(w.sold, 'Purchase failed');
        if (w.item) check(!rowFor(w) && s.pack[w.item] === before + (w.n || 1), 'Bad purchase ' + w.item);
        else take();
      }
      check(!s.gold && !s.trader, 'Trade incomplete');
      enterStop(act, 'trader'); row(/Leave/).act(); check(RunUI.mode === 'map', 'Trader exit'); count('traders');
    });
    test('smith ' + act, () => {
      const s = enterStop(act, 'smith', 0), p = RunUI.smith[0].p;
      row(/^Temper /).act(); check(!p.lv, 'Unpaid temper');
      s.gold = smithCost(p); row(/^Temper /).act(); check(!s.gold && p.lv === 1, 'Temper');
      row(/^Sharpen/).act(); check(s.nextFx.all.skillMul === 1.15, 'Free edge');
      check(!RunUI.rows().some(r => /^Sharpen/.test(r.label)), 'Duplicate edge');
      row(/Leave/).act(); check(RunUI.mode === 'map' && !RunUI.smithEdge, 'Smith exit'); count('smiths');
    });
    test('well ' + act, () => {
      enterStop(act, 'well'); const rows = RunUI.rows();
      for (const [i, r] of rows.entries()) {
        const s = enterStop(act, 'well'), before = s.hp;
        RunUI.rows()[i].act();
        check(RunUI.mode === 'map', 'Well exit');
        if (/^Fill/.test(r.label)) check([s, ...s.party].some(m => m.od === OD_MAX), 'Ring');
        if (/^Drink/.test(r.label)) check(s.hp > before, 'Heal');
        if (/^Draw/.test(r.label)) check(s.embers === WELL_EMBERS[actNo(s)], 'Embers');
        count('wellChoices');
      }
    });
  }
  if (!A.ids) {
    // Check links in later events and the Area 6 fleet after visiting the actual
    // choices. Keep the same Bank between the choice and its consequence.
    const choose = (id, i) => {
      const s = setup(ROAD_EVENTS[id].act, id);
      RunUI.rows()[i].act(); finish(s); return s;
    };
    test('note', () => {
      setup(15);
      const before = ROAD_EVENTS.notLit.talk.length;
      choose('backMinute', ROAD_EVENTS.backMinute.choices.findIndex(c => c.label === 'Take the note'));
      check(Bank.story.a5Note && ROAD_EVENTS.notLit.talk.length > before, 'Missing note in log');
      count('links');
    });
    for (const [id, i, boat, onboard] of [['bestMan', 0, 'wedding', true], ['catsBoat', 1, 'cats', true],
      ['catsBoat', 2, 'cats', false], ['wrongBoat', 0, 'marigold', true], ['wrongBoat', 1, 'marigold', false]]) {
      test(boat + '/' + i, () => {
        choose(id, i);
        check(companyOf().some(b => b.id === boat) === onboard, 'Wrong fleet member'); count('links');
      });
    }
    test('Gunnar', () => {
      choose('fiveoclock', 1); check(smgMetHim(), 'Smuggler still locked'); count('links');
    });
    // Advance the scripted clock over dialogue, then let the scene's own
    // input, scoring and settlement routines drive the playable section.
    const activity = (id, go, run) => test(id + ' ' + go, () => {
      const s = setup(ROAD_EVENTS[id].act, id), scene = RoadEv.scene();
      const original = scene.clock;
      let t = scene.T.choice + 1;
      scene.clock = () => t;
      try {
        scene.branch(go);
        run(scene, s, at => { t = at; });
        scene.end(); finish(s); count('activities');
      } finally { scene.clock = original; }
    });
    for (const n of [0, 4, 5]) activity('gunman', 'cups', (c, s, at) => {
      c.phase = 'cups';
      const g = c.game;
      for (let i = 0; i < 5; i++) {
        at(g.at + 0.2); c.key('Space');
        const q = g.shots[i];
        at(q.a + (i < n ? q.D : 0.01)); c.letGo(); at(g.next + 0.1); c.step();
      }
      check(s.gunCups === n && g.st === 'over', 'Cup score ' + s.gunCups);
    });
    for (const n of [0, 15]) activity('juggler', 'lesson', (c, s, at) => {
      at(c.T.play); c.startGame(); c.herNow(c.T.play);
      for (let t = c.T.play; !c.G.over && t < c.T.play + 90; t += 0.06) {
        at(t); c.runGame(t);
        if (c.G.caught < n && c.G.Q.some(q => q.out && !q.how && Math.abs(t - q.L) < 0.04)) c.key('Space');
      }
      check(s.squareN === n, 'Catch score ' + s.squareN);
    });
    for (const i of [0, 1, 2]) activity('dealer', 'hand', (c, s, at) => {
      at(c.T.bet); c.phase = 'bet'; c.betT = App.wall - 1;
      if (i !== 1) c.key(i ? 'ArrowRight' : 'ArrowLeft');
      c.key('Space'); check(s.tableCard === c.hand.order[i], 'Wrong card');
    });
  }
  // Same random rolls, with and without the pact. Fixed awards and the amount
  // reported by the results screen must agree. Negative changes are costs.
  for (const factor of [1, 2]) test('gold x' + factor, () => {
    const s = setup(2);
    s.boons = factor === 2 ? ['goldTooth'] : [];
    check(RE.costText('+13 gold or -7 gold', s) === '+' + 13 * factor + ' gold or -7 gold', 'Choice stake');
    RE.gold(s, 13); RE.gold(s, -7);
    check(s.gold === 500 + 13 * factor - 7, 'Event gain or fee');
    let before = s.gold;
    s.rematch = s.duel = true; s.r = makeRng(22);
    duelOver({ over: 'won', units: [{ side: 'hero', hp: s.hp }] });
    const duel = (30 + Math.floor(makeRng(22)() * 9)) * factor;
    check(s.gold === before + duel && RunUI.reward.gold === duel, 'Rematch gold');
    before = s.gold;
    const G = nobSpoils(s, { over: 'won', units: [{ side: 'enemy', kind: 'nobody' }] });
    check(G.gold === NOB_PAY.gold * factor && s.gold === before + G.gold, 'First form gold');
    before = s.gold;
    s.roadAfter = { id: 'stormGlass', won: { gold: 19 } };
    const R = RunUI.reward = { gold: 20, boons: [] };
    RoadEv.afterFight(s);
    check(s.gold === before + 19 * factor && R.gold === 20 + 19 * factor, 'Road bonus recap');
    count('goldChecks');
  });
  if (A.cards) {
    // Use the real Three Pots iframe, a legal bot match, the session's own
    // result handler and postMessage bridge back to the campfire.
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const until = async (ok, err) => {
      const start = performance.now();
      while (!ok()) { check(performance.now() - start < 85000, err); await delay(60); }
    };
    try {
      Store.canWrite = true;
      const s = setup(16); Bank.story.dealer = { won: 1 }; Bank.save();
      RunUI.open('rest'); const cash = s.gold;
      const cue = RunUI.rawRows().find(r => r.label === 'Cards');
      check(cue, 'No card table at camp');
      Cards.WAIT = 90; cue.act();
      const inside = code => Cards.on.frame.contentWindow.eval(code);
      await until(() => Cards.on?.frame && inside("typeof TPFieldSession !== 'undefined' && typeof TPFieldsUI !== 'undefined'"), 'Card game did not load');
      // audit.js holds requestAnimationFrame in every frame.
      if (!Cards.on.ready) inside('TPHost.ready()');
      await until(() => Cards.on.ready, 'No ready message');
      const result = inside(`(() => {
        const F = TPFields, session = TPFieldSession.create(TP);
        const decks = Object.values(F.rosters);
        const matches = [];
        let seed = 353;
        const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
        do {
          const i = matches.length;
          if (i > 6 || !session.begin('dealer', false, 3)) throw Error('No game at camp');
          const g = F.newGame(decks[(i * 2) % decks.length], decks[(i * 2 + 1) % decks.length], i % 2, r);
          F.open(g, F.redraw(g.players[0]), r);
          session.dealt();
          let steps = 0;
          while (!g.over) if (++steps > 500 || !F.act(g, F.cpu(g, r), r)) throw Error('Invalid card move');
          if (!session.finish(g.winner)) throw Error('Card match unrecorded');
          matches.push({ steps, winner: g.winner });
        } while (session.next);
        return { matches, result: TPHost.res, score: session.score, games: TP.save.games };
      })()`);
      await until(() => Cards.sat() && Cards.save()?.games === result.games, 'No table save');
      check(RunSave.read()?.bank.story.cards?.games === result.games, 'No card progress in checkpoint');
      check(s.gold === cash + (result.result === 'win' ? CARD_PAY.three : 0), 'Incorrect card payout');
      inside('TPHost.leave()');
      await until(() => !Cards.on, 'No return to camp');
      check(RunUI.mode === 'rest' && !RunUI.rawRows().some(r => r.label === 'Cards'), 'Extra sitting offered');
      out.cards = result;
    } finally { Store.canWrite = false; }
  }
  const report = { ...out, skipped, needs, scenes, nErrors: errors.length, errors: errors.slice(0, 55) };
  if (errors.length && !A.report) throw Error(JSON.stringify(report));
  return [report];
}
