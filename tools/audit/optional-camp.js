// node tools/audit.js tools/audit/optional-camp.js "" 1
// Disposable browser only. Start at targeted party, progression and reward states.
// Use {"only":"bonds,talk,arrivals,ball,yard,prep,cards,dealer"} to limit sections,
// {"shots":true} for rendering samples, {"each":true} to render every conversation.
// The test advances dialogue clocks and selects legal card plays with the table's CPU.
async (S, N, A) => {
  if (N !== 1 || Store.canWrite || !window.__errs || Slots.any()) throw Error('Needs one fresh audit profile');
  const result = {}, shots = [];
  let at = App.last, stop = 0;
  const check = (ok, reason) => { if (!ok) throw Error(reason + ' ' + JSON.stringify([App.screen, RunUI.mode, RunUI.sel,
    CampTalk.kind, CampTalk.i, CampTalk.bond, App.F?.phase, Tutorial.L?.phase, Coach.on?.id, Cutscene.id, result])); };
  Store.canWrite = true;
  Settings.motion = 'reduced';
  Object.assign(Bank.story, { intro: true, tutorial: true, campNight: true, campFirst: true, campActRin: true,
    'taught.bonds': true, 'taught.lvUp': true, dealer: { won: 1 } });
  baseGearGive();
  const step = (dt = 100) => { frame(at += dt); check(!window.__errs.length, window.__errs[0]); };
  const key = (code = 'Space') => { padSend('keydown', code); padSend('keyup', code); };
  const shot = name => { if (A.shots) shots.push(AU.shot('camp-' + name, 0, 0.75)); };
  const run = (act = 4, party = ROSTER, boons = []) => {
    const s = AU.run({ act: (act - 1) % 3 + 1, area: Math.ceil(act / 3), lv: 42, party, boons });
    s.at = 'camp-' + ++stop; s.path = [s.at];
    s.map.nodes[s.at] = { id: s.at, type: 'rest', row: 3 };
    s.map.edges[s.at] = [];
    return s;
  };
  const hub = () => {
    RunUI.open('rest');
    App.wall += 0.7; App.uiT += 0.7;
  };
  const ids = () => RunUI.tiles().map(q => q.id);
  const choose = id => {
    const tiles = RunUI.tiles(), i = tiles.findIndex(t => t.id === id);
    check(i >= 0, 'Missing ' + id + ' among ' + ids());
    const boxes = RunUI.tileLayout(tiles).boxes;
    if (boxes[RunUI.sel].y !== boxes[i].y) key('ArrowDown');
    for (let j = 0; RunUI.sel !== i && j < tiles.length; j++) key('ArrowRight');
    check(RunUI.sel === i, 'Could not reach ' + id);
    key();
  };
  const s = run(4, ROSTER, ['kRedBall']);
  Bank.story.bonds = { begun: 1, 'hero+mage': 3 };
  hub(); step(); step();
  result.hub = ids();
  shot('full');
  const use = id => !A.only || A.only.split(',').includes(id);
  const advance = (dt = 8) => { App.wall += dt; App.uiT += dt; };
  const C = CampTalk;
  function finishTalk(answer = 0, draw = false) {
    check(C.on, 'Missing talk');
    let asked = 0;
    for (let i = 0; i < 80 && C.on; i++) {
      advance();
      if (C.beats?.advance) { talkTick(); continue; }
      const line = C.kind === 'talk' && C.lines[C.i];
      if (line) {
        check(line.text && !/\{(?:hero|sister)\}/i.test(line.text), 'Unresolved line ' + line.text);
        if (draw || line.ask || (i === 0 && A.each)) step();
        if (line.ask) {
          asked++;
          for (let j = 0; j < answer; j++) key('ArrowDown');
          check(C.askSel === answer, 'Wrong answer selected');
          const [x] = C.askRects(line)[answer];
          check((x < AW / 2) === C.bust?.right, 'Choices obscure speaker');
          if (draw) { step(); shot('ask'); }
        }
      } else { step(); continue; }
      key();
    }
    if (draw && App.screen === 'cutscene') { step(); shot('picture'); }
    for (let i = 0; i < 15 && App.screen === 'cutscene'; i++) { advance(); key(); }
    advance(0.6);
    check(!C.on && App.screen === 'run' && RunUI.mode === 'rest', 'Dialogue did not return to camp ' + [C.clock(), C.sc?.len, Away.blind()]);
    return asked;
  }
  if (use('bonds')) {
    check(!RunUI.rows().length, 'Camp tile has an orphan row');
    result.pairs = result.answers = result.pictures = 0;
    for (const pair of BOND_PAIRS) {
      const options = BOND_TALKS[pair][1].find(l => l.ask).ask;
      for (let a = 0; a < options.length; a++) {
        const B = Bank.story.bonds = { begun: 1 };
        for (let rank = 1; rank <= 5; rank++) {
          const up = bondGain(pair.split('+'), BOND_XP[rank - 1] - bondPts(pair));
          check(up[0]?.rank === rank && up[0]?.pair === pair, 'Bond rank ' + pair + ' ' + rank);
          const n = BOND_TALK_AT.indexOf(rank);
          s.at = 'bond-' + ++stop;
          hub();
          check(ids().includes('bond') === (n !== -1), 'Bond unlock ' + pair + ' ' + rank);
          if (n < 0) continue;
          choose('bond');
          check(C.bond === pair, 'Wrong bond ' + pair);
          if (n === 2) {
            for (const [i, l] of BOND_TALKS[pair][n].entries()) {
              if (l.recall?.[a]) check(nameIn(C.lines.concat(C.bondTail || [])[i]?.text) === nameIn(l.recall[a]), 'Lost reply ' + pair);
            }
            if (C.bondTail) result.pictures++;
          }
          const asked = finishTalk(a, !result.pairs && a === 0);
          check(bondSeen(pair) === n + 1 && !ids().includes('bond') && ids().includes('talk'), 'Bond not consumed');
          if (n === 1) {
            check(asked === 1 && B.answers[pair] === a, 'Lost answer');
            result.answers++;
          }
        }
        check(B.moves?.includes(pair), 'No pair move ' + pair);
      }
      result.pairs++;
    }
    Bank.story.bonds = { begun: 1, 'hero+mage': 25 };
    s.at = '3,1';
    hub(); choose('bond'); finishTalk(); choose('talk'); finishTalk();
    check(!ids().includes('talk') && !ids().includes('bond'), 'Second talk at same fire');
    actCleared(s);
    s.at = '3,1'; s.campNext = false;
    hub();
    check(ids().includes('talk') && ids().includes('bond'), 'New act inherited an old fire');
  }

  if (use('talk')) {
    const t = run(4, ROSTER, ['kRedBall', 'kRedBall', 'kRedBall', 'kRedBall']);
    const B = Bank.story;
    Bank.runs = 3;
    Object.assign(B, { metStranger: true, abbeyMet: false, rival3Met: false,
      bonds: { begun: 1, lv: Object.fromEntries(BOND_PAIRS.map(k => [k, 3])) } });
    t.gold = 61;
    t.hp = 1; t.party.forEach(p => { p.hp = 1; });
    for (const k of ['ashwalker', 'ram', 'whelp', 'duskwing', 'tusker', 'golem']) t.seen[k] = { felled: 4 };
    const road = v => {
      t.roadMet = []; B.picks = {}; t.at = 'talk-' + ++stop;
      if (!v.road) return;
      const [id, i] = v.road;
      B.picks[id] = 1 << i; t.roadMet = [id];
    };
    result.first = result.late = 0;
    for (const v of CAMP_CONVERSATIONS) {
      B.campConversations = CAMP_CONVERSATIONS.map(w => w.id).filter(id => id !== v.id);
      road(v);
      for (t.act = v.road ? ROAD_EVENTS[v.road[0]].act : 1; t.act <= 9; t.act++)
        if (!v.when || v.when(C.context(t))) break;
      hub(); choose('talk');
      check(C.on && C.lines[0]?.campId === v.id, 'Expected ' + v.id + ' got ' + C.lines[0]?.campId);
      finishTalk(0, !result.first);
      check(!ids().includes('talk'), 'Talk repeated at ' + v.id);
      result.first++;
    }
    const late = Object.values(CAMP4_TALKS).flat();
    for (const [n, list] of Object.entries(CAMP4_TALKS)) for (const v of list) {
      B.c4Heard = late.map(w => w.id).filter(id => id !== v.id);
      road(v);
      t.act = +n || 10;
      hub(); choose('talk');
      check(C.on && B.c4Heard.at(-1) === v.id, 'Expected ' + v.id + ' got ' + B.c4Heard.at(-1));
      finishTalk(0, !result.late);
      check(!ids().includes('talk'), 'Later talk repeated at ' + v.id);
      result.late++;
    }
  }

  if (use('arrivals')) {
    const B = Bank.story, t = run(1);
    delete B.campNight; delete B.campFirst; delete B.bonds;
    result.arrivals = [];
    const arrive = (s, id, flag) => {
      hub();
      if (!s.actCamp) C.arrive(s);
      check(C.on && (C.kind === 'scene' || C.script === id), 'Expected ' + id + ' got ' + C.script);
      finishTalk();
      check(B[flag], 'Scene not saved ' + id);
      result.arrivals.push(id);
    };
    arrive(t, 'Night', 'campNight');
    t.act = 3;
    arrive(t, 'Pair', 'campActPair');
    t.act = 4;
    arrive(t, 'First', 'campFirst');
    check(B.bonds, 'First full camp did not begin bonds');
    t.act = 6;
    t.map.nodes[t.at].row = mapRows(t.map) - 2;
    arrive(t, 'Night', 'campActNight');
    B.rival2Bowl = true;
    t.actCamp = true;
    for (const id of Object.keys(CAMP_SCENES)) {
      t.act = +id + 1;
      arrive(t, +id, 'campAct' + id);
    }
    for (const k of ['mage', 'archer', 'healer', 'duelist', 'none']) {
      delete B.campActRin;
      arrive(run(10, k === 'none' ? [] : [k]), 'Rin', 'campActRin');
    }
  }

  if (use('ball')) {
    const t = run(10, ROSTER, ['kRedBall']), R = RedBall;
    result.ball = [];
    const moveTo = time => { advance(time - App.wall); R.tick(App.wall); };
    for (const score of [0, 2, 50, 51]) {
      t.sisAway = score === 2;
      hub(); choose('redball');
      check(R.on && R.ring.includes('sister') !== t.sisAway, 'Ball party');
      for (let n = 0; n < score; n++) {
        moveTo(R.T); moveTo(R.L - 0.05);
        if (n === 0) { step(10); if (score === 50) shot('ball'); }
        key(); check(R.n === n + 1, 'Failed catch ' + n);
      }
      if (score === 0) {
        moveTo(R.T); moveTo(R.L - 0.25); key(); check(R.early, 'Early catch');
        moveTo(R.L + 0.02);
      } else if (score === 2) moveTo(R.L + 0.2);
      else key('ShiftLeft');
      check(R.over, 'Ball did not stop');
      moveTo(R.over + 2.3);
      check(!R.on && !C.on && rbBest() === score && t.boons.length === (score >= 50 ? 2 : 1), 'Ball score or boon ' + score);
      result.ball.push(score);
    }
  }

  if (use('yard')) {
    const tap = (code = 'Space') => {
      Object.defineProperty(performance, 'now', { configurable: true, value: () => at });
      try {
        for (const type of ['keydown', 'keyup']) {
          const event = new KeyboardEvent(type, { code, key: code === 'Space' ? ' ' : code, cancelable: true });
          Object.defineProperty(event, 'timeStamp', { value: at });
          window.dispatchEvent(event);
        }
      } finally { delete performance.now; }
    };
    const begin = course => {
      Town.open('yard');
      advance(0.8);
      for (let i = 0; i < 6 && Town.rows()[Town.sel]?.course !== course; i++) key('ArrowDown');
      check(Town.rows()[Town.sel].course === course, 'Cannot select ' + course.name);
      key();
      check(Tutorial.on() && Tutorial.from === 'yard', 'Lesson did not start');
      check(App.F.pouch !== Bank.pouch, 'Lesson shares inventory');
      return App.F;
    };
    const courses = LESSON_COURSES.filter(c => !c.required);
    Run.s = null;
    begin(courses[0]);
    step(); tap('Escape');
    for (let i = 0; i < 30 && Options.cur().label !== 'Stop the lesson'; i++) tap('ArrowDown');
    check(Options.open && Options.cur().label === 'Stop the lesson', 'No exit from the Yard');
    tap();
    check(!Tutorial.on() && App.screen === 'town' && Town.mode === 'yard' && !courseLearned(courses[0]), 'Could not leave early');
    result.yard = [];
    for (const c of [...courses, courses[0]]) {
      const seen = new Set(), repeat = courseLearned(c), before = Bank.embers, items = { ...Bank.items }, F = begin(c);
      let passed = false;
      for (let i = 0; i < 1400 && App.screen === 'fight'; i++) {
        const L = Tutorial.L, id = c.lessons[L.i];
        if (L.phase === 'end') {
          check(L.clean && L.log.length === 2 && L.log.every(l => !l.letGo), 'Unsuccessful lesson ' + c.id);
          passed = true;
        }
        if (F.over) { step(); if (App.screen === 'fight' && App.wall - App.overAt > 1.3) tap(); continue; }
        if (F.phase === 'gap' && F.t >= Tutorial.speakAt(F) && ['say', 'end'].includes(L.phase)) {
          advance();
          tap();
          if (App.screen !== 'fight') break;
        } else if (F.phase === 'menu') {
          if (Menu.mode === 'main') {
            const want = id === 'focus' ? 'skills' : 'attack';
            if (Menu.cur()?.id !== want) tap(want === 'attack' ? 'ArrowLeft' : 'ArrowRight');
            check(Menu.cur()?.id === want, 'Expected ' + want);
          }
          if (Menu.mode === 'skills') check(Menu.cur()?.id === 'quickSlash', 'Missing Quick Slash');
          tap();
        }
        const b = F.phase === 'act' && F.act.blows[F.act.bi];
        if (b && !b.grade && b.input !== 'auto' && !seen.has(b)) {
          const dt = (b.L - App.sync.fight) * 1000 / App.sync.rate;
          if (dt > 8) { step(Math.min(100, Math.max(6, dt * 0.85))); continue; }
          seen.add(b);
          tap(id === 'dodge' ? 'ShiftLeft' : 'Space');
        }
        step();
      }
      check(passed && courseLearned(c) && Town.mode === 'yard' && App.screen === 'town', 'Lesson did not finish ' + c.id);
      check(Bank.embers === before + (repeat ? 0 : c.reward.embers), 'Lesson ember reward');
      for (const [id, n] of Object.entries(c.reward.items))
        check(Bank.items[id] === (items[id] || 0) + (repeat ? 0 : n), 'Lesson item ' + id);
      result.yard.push([c.id, seen.size, Bank.embers - before]);
    }
  }
  if (use('prep')) {
    const t = run(), order = t.party.slice(), worn = JSON.stringify(Bank.wornAll);
    hub();
    choose('lineup');
    key(); key('ShiftLeft'); check(RunUI.lineup?.held === null, 'Cancel lineup');
    key(); key();
    check(t.party[0] === order[PARTY_MAX] && t.party[PARTY_MAX] === order[0], 'Bench swap');
    step(); shot('lineup');
    key('ShiftLeft');
    choose('gear'); advance(0.4); step();
    const g = CampSkills;
    check(g.on && g.tab === 'weapon', 'No gear menu');
    for (let i = 0; i < 6 && !g.rows()[g.sel]?.off; i++) key('ArrowDown');
    key();
    check(!CampGear.wornPiece('weapon'), 'Take off weapon');
    key();
    check(CampGear.wornPiece('weapon'), 'Equip weapon');
    key('Tab');
    check(Bank.who === t.party[0].kind, 'Gear fighter');
    key('ShiftLeft');
    check(worn === JSON.stringify(Bank.wornAll), 'Camp gear changed town');
    choose('skills'); advance(0.4); step();
    check(g.on && g.tab === 'skills', 'Skills menu');
    const who = Bank.who, first = g.rows()[g.sel]?.id;
    check(first && !g.col, 'No alternative skill for ' + who);
    key();
    if (g.hold) key();
    check(artsOf(who).skills.includes(first) || artsOf(who).ult === first, 'Equip ' + first);
    key('KeyE'); check(Bank.who !== who, 'Change skills fighter');
    key('ShiftLeft');
    choose('home'); check(Confirm.open, 'No confirmation');
    key('ShiftLeft'); check(!Confirm.open && !t.result, 'Cancel return');
    t.hp = 1;
    choose('rest'); check(t.hp > 1 && RunUI.mode === 'map', 'Rest did not heal');
    const u = run();
    hub(); choose('train');
    if (StopFX.on) { advance(4); key(); }
    check(u.boons.length === 1 && RunUI.mode === 'map', 'No training boon');
    const v = run(4);
    v.actCamp = true; v.hp = 1; v.party[0].hp = 1;
    hub(); choose('sleep');
    check(v.hp === v.hpMax && v.party[0].hp === v.party[0].hpMax && !v.actCamp && RunUI.mode === 'map', 'Sleep failed');
    result.prep = true;
  }

  if (use('cards')) {
    Cards.WAIT = 90;
    const pause = () => new Promise(r => setTimeout(r, 20));
    const wait = async (until, message) => {
      const end = performance.now() + 80000;
      while (!until() && performance.now() < end) await pause();
      check(until(), message);
    };
    const openTable = async at => {
      const k = Cards.on;
      check(k?.at === at, 'No ' + at + ' table');
      await wait(() => k.frame?.contentWindow?.location.href.endsWith('threepots.html') &&
        k.frame.contentDocument?.readyState === 'complete', 'Card page failed to load');
      const w = k.frame.contentWindow;
      check(!w.__errs?.length, 'Table exception ' + w.__errs);
      const { P, A, F, T, M } = w.eval('({ P: Proto, A: TPFieldArena, F: TPFields, T: TP, M: Mouse })');
      const show = () => { P.step(3); P.draw(); check(!w.__errs?.length, 'Card errors ' + w.__errs); };
      // The audit harness also disables the frame's own requestAnimationFrame.
      show();
      if (w.__auditRAF && !k.ready) T.host.ready();
      await wait(() => k.ready, 'Table did not become ready');
      const press = code => { P.key(code); P.step(1); };
      const click = id => {
        show();
        const hit = M.last.find(h => h.id === id);
        check(hit?.click, 'Missing ' + id + ' among ' + M.last.map(h => h.id));
        hit.click(); P.step(1);
      };
      const menu = id => {
        check(P.name === 'tpTitle', 'No card title ' + P.name);
        const rows = P.cur.ROWS();
        for (let i = 0; i < rows.length && rows[P.cur.sel].id !== id; i++) press('ArrowDown');
        check(rows[P.cur.sel].id === id, 'No card option ' + id);
        press('Enter');
      };
      const play = seed => {
        w.Math.random = makeRng(seed);
        if (!A.s?.opening) press('Enter');
        check(A.s?.opening && !A.watch, 'Expected starting hand ' + P.name);
        show();
        for (let i = 0; i < 30 && A.s.opening; i++) {
          if (at === 'town' && A.s.players[0].hand) {
            for (const j of F.redraw(A.s.players[0])) P.key('Digit' + (j + 1));
          }
          press('Enter');
        }
        check(!A.s.opening, 'Opening stuck');
        show();
        let actions = 0;
        // Use the table's own strategy to choose legal actions on the player's turn.
        for (let i = 0; i < 1400 && !A.s.over; i++) {
          P.step(3);
          if (A.mine) {
            const m = F.cpu(A.s);
            if (m.t === 'end') P.key('Enter');
            else A.act(m);
            actions++;
          }
        }
        check(A.s.over && actions, 'Stuck card game ' + [actions, A.busy, A.bot, A.s.turn]);
        P.step(4); show();
        result.hands.push([seed, A.s.winner, actions]);
        return A.s.winner;
      };
      return { P, A, F, T, M, show, press, click, menu, play };
    };
    const close = async () => { await wait(() => !Cards.on, 'Table stayed open'); at = App.last; };
    result.hands = [];
    result.payouts = [];
    const t = run();
    let table;
    for (const bonus of [1, 2]) {
      if (bonus === 2) Run.gain('goldTooth');
      for (const mode of ['one', 'three']) {
        const need = mode === 'one' ? 1 : 2;
        const before = t.gold;
        t.at = 'fire-' + ++stop;
        hub(); choose('cards');
        table = await openTable('fire');
        check(table.T.host.pay.one === 10 * bonus && table.T.host.pay.three === 30 * bonus, 'Wrong stakes');
        table.menu('rules'); table.show(); table.press('Escape');
        table.menu(mode);
        const wins = [0, 0];
        let i = 0;
        do {
          const winner = table.play((need === 1 ? 2 : 5) + i++);
          if (winner !== null) wins[winner]++;
          table.click('rematch');
          check(i <= 8, 'Too many draws');
        } while (!wins.includes(need));
        if (table.P.name === 'tpFound') { table.show(); table.press('Enter'); }
        await close();
        const gold = t.gold - before;
        check(gold === (wins[0] === need ? bonus * CARD_PAY[mode] : 0), 'Wrong payout ' + gold);
        check(Cards.sat() && !ids().includes('cards'), 'Second sitting');
        result.payouts.push(gold);
      }
    }
    check(Cards.beat(), 'No wins at the card table');
    for (const k of Object.keys(CARD_OF)) t.seen[k] = { met: 1, felled: 1 };
    const due = Cards.owed();
    check(due.length, 'No gifts due');
    RunUI.open('map');
    table = await openTable('cards');
    check(table.P.name === 'tpFound', 'No gifts screen');
    result.gifts = table.P.cur.L.length;
    table.press('Enter'); await close();
    check(!Cards.owed().length, 'Unawarded gifts ' + Cards.owed().map(q => q[0]));
    for (const [id] of due) check(Cards.save().coll.filter(k => k === id).length === 1, 'Duplicate gift ' + id);
    const r = run(1, ['mage']);
    r.arrived = 1; r.gold = 20;
    const n = r.map.nodes[r.at];
    Object.assign(n, { type: 'event', road: true, event: 'dealer' });
    r.roadMet = ['dealer'];
    Run.enter(n);
    advance();
    if (RoadEv.phase === 'talk') key('ShiftLeft');
    const scene = RoadEv.scene();
    check(scene === Table, 'No Dealer scene ' + RoadEv.phase);
    advance(scene.T.choice + 1); step(); advance(0.6);
    check(scene.phase === 'choose', 'Dealer choice ' + scene.phase);
    for (let i = 0; i < 5 && scene.CHOICES[scene.sel]?.go !== 'cards'; i++) key('ArrowDown');
    key();
    check(scene.go === 'cards', 'Wrong table action ' + scene.go);
    advance(scene.T.cards - scene.clock() + 1); step();
    table = await openTable('road');
    table.play(9);
    table.press('Escape');
    if (table.P.name === 'tpFound') { table.show(); table.press('Enter'); }
    if (table.P.name === 'tpFields') table.press('Escape');
    if (table.P.name === 'tpTitle') table.press('Escape');
    await close();
    advance(scene.T.back - scene.clock() + 1); step(); advance(0.6);
    check(scene.phase === 'choose' && scene.played && scene.CHOICES[0].go === 'fight' && r.gold === 20, 'Road return');
    for (let i = 0; i < 5 && scene.CHOICES[scene.sel]?.go !== 'walk'; i++) key('ArrowDown');
    key();
    check(scene.go === 'walk', 'Cannot leave the road table');
    result.road = true;
    Run.s = null;
    Bank.embers = 100;
    Bank.wins = 1; Bank.elites = 1; Bank.know('magistrate').met = 1;
    Town.open('cards');
    table = await openTable('town');
    table.press('Escape');
    const backToMenu = () => {
      for (let i = 0; i < 8 && table.P.name !== 'tpTitle'; i++)
        table.press(table.P.name === 'tpFound' ? 'Enter' : 'Escape');
      check(table.P.name === 'tpTitle', 'Stranded at ' + table.P.name);
    };
    if (A.town !== false) {
      table.menu('edit'); table.show(); backToMenu();
      const seated = table.T.host.here;
      check(seated.length === 7, 'Missing opponents');
      // Select Steel Rush and give the opponent the first turn.
      const seat = () => { table.press('KeyF'); table.press('KeyF'); };
      result.tables = [];
      for (let i = 0; i < seated.length; i++) {
        table.menu('play');
        for (let j = 0; j < i; j++) table.press('ArrowRight');
        table.press('Enter');
        if (!i) table.press('ArrowDown');
        seat();
        table.play(i ? 40 + i : 2);
        check(table.A.teams[0] === 'Steel rush' && table.A.s.first === 1, 'Wrong seat ' + table.A.teams);
        result.tables.push(table.A.opponent);
        backToMenu();
      }
      check(new Set(result.tables).size === seated.length, 'Duplicate opponents');
      const priorWins = { ...table.T.save.won };
      result.cups = [];
      for (let attempt = 0; attempt < 6; attempt++) {
        table.menu('emberCup');
        for (let round = 0; round < 3; round++) {
          seat();
          table.play(2 + attempt * 7 + round);
          check(table.A.teams[0] === 'Steel rush', 'Cup changed deck');
          table.click('rematch');
          if (table.P.name === 'tpFound') { table.show(); table.press('Enter'); }
          if (table.T.save.cup.done) break;
        }
        const cup = table.T.save.cup;
        check(cup.done && cup.rounds.length === 4, 'Cup unfinished');
        result.cups.push(cup.rounds.map(r => r.includes('you')));
        backToMenu();
        if (!cup.out) { check(table.T.save.coll.includes('xRival'), 'Missing Cup prize'); break; }
      }
      check(result.cups.some(rounds => rounds.at(-1)), 'No Cup win');
      // Replay losses with fresh deals. A town win against the Dealer after
      // all seven victories awards All In, independently of the Cup prize.
      const winAt = i => {
        for (const seed of [2, 9, 10, 11, 43, 45, 46, 27, 5, 70]) {
          table.menu('play');
          for (let j = 0; j < i; j++) table.press('ArrowRight');
          table.press('Enter'); seat();
          const winner = table.play(seed);
          backToMenu();
          if (winner === 0) return;
        }
        throw Error('Could not beat ' + seated[i]);
      };
      // The opponent menu orders rivals differently from both the roster and unlock list.
      const order = result.tables.map(name => table.T.FOES.find(f => f.name === name).id);
      for (const [i, id] of order.entries()) if (!priorWins[id]) winAt(i);
      check(seated.every(id => table.T.save.won[id]) && !table.T.save.won.boss, 'Town records before rematch ' + JSON.stringify(table.T.save.won));
      winAt(order.indexOf('dealer'));
      check(table.T.save.won.boss === 1 && table.T.save.coll.includes('xAllIn'), 'Dealer rematch prize');
      result.allIn = true;
    }
    table.menu('tpShop'); table.show();
    const item = table.P.cur.it().id;
    table.press('Enter'); table.press('Enter'); table.press('Escape'); table.press('Escape');
    await close();
    check(Bank.embers === 100 - CARD_SHOP[item] && Cards.save().coll.includes(item), 'Shop purchase ' + item);
    result.shop = item;
  }

  if (use('dealer')) {
    const B = Bank.story;
    B.dealer = {};
    const t = run(1, ['mage']);
    const rows = () => RunUI.rows();
    const pick = index => {
      advance(0.6);
      for (let i = 0; i < rows().length && RunUI.sel !== index; i++) key('ArrowDown');
      check(index >= 0 && RunUI.sel === index, 'Missing reward ' + index);
      key();
    };
    result.dealer = [];
    for (const id of DEALER_BOONS) {
      RunUI.reward = { gold: 1, drops: [], boons: Run.pick(true), title: 'VICTORY' };
      tableSpoils(t);
      RunUI.open('reward');
      check(Run.owns('kDeck') === 1 && !deckMay(RunUI.reward), 'Deck should not replace his own boons');
      pick(rows().findIndex(r => r.boon === id));
      check(Run.owns(id) && RunUI.mode === 'map', 'No ' + id);
      result.dealer.push(id);
    }
    check(t.pack.relic_ace === 1 && t.pack.heartstone === 5 && B.dealer.won === 3, 'Ace or repeat heartstone');
    Run.kind37 = 'boss';
    const boss = Run.pick(true);
    Run.kind37 = null;
    check(Run.pactPick, 'No boss pacts');
    RunUI.reward = { gold: 1, drops: [], boons: boss, title: 'VICTORY', pact: true };
    RunUI.open('reward');
    check(!RunUI.reward.dlHow && !deckMay(RunUI.reward), 'Deck replaced pact choices');
    // Older checkpoints could contain a deal even for a boss reward.
    RunUI.reward.dlHow = ['pick', true];
    check(!rows().some(r => r.label?.startsWith('Deal again')), 'Deck replaced a saved pact');
    const original = Run.pick(false);
    RunUI.reward = { gold: 1, drops: [], boons: original, title: 'VICTORY' };
    RunUI.open('reward');
    pick(rows().findIndex(r => r.label?.startsWith('Deal again')));
    const fresh = RunUI.reward.boons;
    check(t.deckUsed && fresh.length === 3 && fresh.some(id => !original.includes(id)), 'No redeal');
    check(!rows().some(r => r.label?.startsWith('Deal again')), 'Two redeals');
    pick(0);
    if (RunUI.reward?.whoFor) { advance(); key(); }
    check(RunUI.mode === 'map', 'Redeal return');
    hub(); choose('home');
    key('ArrowLeft'); key();
    check(t.result === 'home' && Bank.gear.some(p => p.id === 'ace'), 'Could not bank the Dealer rewards');
    const v = run(4, ROSTER, ['kDeck']);
    const first = Run.pick(false);
    RunUI.reward = { gold: 1, drops: [], boons: first, title: 'VICTORY' };
    RunUI.open('reward');
    advance(); step(); shot('redeal');
    pick(rows().findIndex(r => r.label?.startsWith('Deal again')));
    check(first.length === 4 && RunUI.reward.boons.length === 4 && v.deckUsed, 'Wrong full party redeal');
    result.large = [first.length, RunUI.reward.boons.length];
  }

  return [...shots, result];
}
