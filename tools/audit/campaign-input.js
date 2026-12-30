// Exercise rapid advances at the end of a road scene and when the town news appears.
// node tools/audit.js tools/audit/campaign-input.js out.json 1
(async (S, N, A) => {
  if (N !== 1 || Bank.runs) throw Error('Needs one fresh profile');
  const failures = [], shots = [], check = (ok, message) => { if (!ok) failures.push(message); };
  const s = AU.run({ act: 3, party: ROSTER });
  // These fixture fighters are already above level five.
  Bank.story['taught.lvUp'] = true;
  App.live = true;
  let now = App.last = 1000;
  const step = (n = 1) => { while (n--) frame(now += 100); };
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  // Both choices at the Crossroads have a short fade after the last line.
  for (const choice of [0, 1]) {
    const C = Crossroads, exits = [];
    C.start(s, go => exits.push(go));
    C.key('ShiftLeft');
    App.wall += 0.1;
    C.draw(App.ctx);
    check(C.phase === 'choose', 'Skipped the choice');
    App.wall += 0.5;
    C.pick(choice);
    C.key('ShiftLeft');
    App.wall += 0.75;
    const before = C.clock();
    C.click(0, 0, 2);
    check(C.clock() >= before - 1e-6, 'Skip rewound ' + C.go);
    App.wall += 0.5;
    C.draw(App.ctx);
    check(exits.length === 1 && exits[0] === C.CHOICES[choice].go, 'Late exit from ' + C.go);
  }
  s.result = 'won'; s.elites = 1;
  Run.endRun();
  RunUI.open('over');
  const pair = bondKey('hero', 'mage');
  bondTell([{ pair, rank: 4 }]);
  step(23);
  if (A.shots) shots.push(AU.shot('town-bond', 0, 0.75));
  check(RunUI.bondUps[0]?.pair === pair, 'No bond to display');
  Town.home();
  const notices = () => Town.news.news.filter(r => r.join).map(r => r.open);
  const first = notices();
  check(first.includes('mage') && first.includes('gate'), 'Missing first unlock');
  step(44);
  step(2);
  check(Town.news.pages > 1, 'Need more than one page');
  key('Space'); step(6);
  check(Town.mode === 'home' && Town.news.page === 0 && !Town.news.revealing, 'First advance skipped discoveries');
  if (A.shots) shots.push(AU.shot('town-first-unlocks', 0, 0.75));
  key('Space'); step();
  check(Town.mode === 'home' && Town.news.page === 1, 'Did not advance to second page');
  key('ArrowLeft'); step();
  check(Town.news.page === 0, 'Could not go back to first page');
  key('ShiftLeft'); step();
  check(Town.mode === 'street', 'Cannot return to street');
  const again = AU.run({ act: 1, area: 2, party: ROSTER });
  again.result = 'home'; Run.endRun(); Town.home();
  const second = notices();
  check(!second.some(k => ROSTER.includes(k)), 'Repeated recruitment announcement');
  step(44);
  step(2);
  Town.click(380, 180, 0); step(6);
  check(Town.mode === 'home' && !Town.news.revealing, 'Click dismissed unfinished page');
  Town.click(380, 180, 0); step();
  check(Town.mode === 'street', 'Click did not dismiss finished page');
  Settings.motion = 'reduced';
  Town.news.browsing = false;
  Town.open('home'); step(9);
  check(!Town.news.revealing, 'Reduced motion did not reveal the page');
  check(!Coach.on && !screenInputCovered(), 'Another window is holding input');
  key('Space'); step();
  check(Town.mode === 'street', 'Extra advance with reduced motion');
  // The event receives logical keys. Only the labels and actual keyboard presses use bindings.
  Settings.motion = 'full';
  AU.run({ act: 1 });
  for (const mode of ['keyboard', 'swapped', 'pad']) {
    Settings.keys = mode === 'keyboard' ? {} : { q: 'KeyE', e: 'KeyQ', w: 'KeyV', r: 'Numpad4' };
    App.padUsed = mode === 'pad';
    RoadEv.begin('candles');
    step(70); // Let the entrance animation finish before starting the sequence.
    check(!screenInputCovered(), 'Candles still covered');
    RoadEv.choose(RoadEv.E.choices[0]);
    step(36);
    const game = RoadEv.game;
    if (A.shots) shots.push(AU.shot('candles-' + mode, 0, 0.65));
    for (const i of game.seq) {
      const action = RoadEv.KEYS[i];
      if (mode === 'pad') key('Key' + action.toUpperCase());
      else for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code: keyOf(action), bubbles: true }));
    }
    check(game.won, mode + ' could not light all four candles');
  }
  Settings.keys = { act: 'KeyV' };
  App.padUsed = false;
  for (const id of ['bookOver', 'ropeSkip', 'theSteps']) {
    const event = ROAD_EVENTS[id], choice = event.choices.find(c => c.beat);
    AU.run({ area: 5, act: event.act - 12, party: ROSTER });
    RoadEv.begin(id);
    step(70);
    check(!screenInputCovered(), id + ' still covered');
    RoadEv.choose(choice);
    const game = RoadEv.game;
    for (let j = 0; j < 100 && !game.end; j++) {
      step();
      const t = App.wall - game.t0;
      if (A.shots && j === 12) shots.push(AU.shot('timing-' + game.beat, 0, 0.65));
      if (game.B.times.some((b, k) => !game.hit[k] && Math.abs(t - b) < 0.055)) {
        for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code: 'KeyV', bubbles: true }));
      }
    }
    check(game.end && game.hit.every(h => h === 1), id + ' missed a timed input ' + game.hit);
  }
  // The duel handles its own rewards, including a rematch. Only wins count.
  for (const over of ['lost', 'won']) {
    const duel = AU.run({ act: 2, party: ['mage', 'duelist'] });
    const before = duel.fights;
    duel.duel = duel.rematch = true;
    Run.afterFight({ over, units: [{ side: 'hero', kind: 'hero', hp: over === 'won' ? 50 : 0 }] }, 'fight');
    check(duel.fights === before + Number(over === 'won'), 'Wrong rematch tally after ' + over);
  }
  // A clean second defence can finish before a frame has painted the reaching hand.
  // Compare the burst with a draw at impact for every arm size.
  AU.run({ area: 6, act: 2, party: ROSTER });
  const F = AU.start(ACTS[17].enc.elite.find(e => e.kinds.includes('duneshand')), 'elite');
  const actor = F.units.find(u => u.kind === 'duneshand'), target = F.units.find(u => u.kind === 'hero');
  for (const size of [0, 1, 2]) {
    const sf = { k: 'reach', size, g: target, T: [2, 3], o: 0, run: 0.5, there: 1.12 };
    const a = { sf, actor, target, t0: 0, blows: [{ L: 2 }, { L: 3, grade: 'clean' }] };
    F.dnhLie = null;
    dnhPlay(View, a, 3, mark => mark === 'x1', 1);
    check(View.punch?.t0 === 3, 'Missed Reach impact without a prior draw');
    DNH_DO.reach(sf, 3, a, View.of(actor), 3, {});
    const points = H => JSON.stringify(dnhPts(H, 90, 3, { noArm: true }));
    const grip = dnhGrip(target.x, target.y, DNH_S[size] * 1.06 + 5);
    check(points(grip) === points(sf.grip), 'Mismatched sand burst at size ' + size);
  }
  if (failures.length && !A.observe) throw Error(failures.join(', '));
  return [{ first, second, failures }, ...shots];
})
