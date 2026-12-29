// node tools/audit.js tools/audit/phase-priority.js report.json 1
// Only disposable tabs. Real boss clocks, phase moves and start-of-turn effects.
async S => {
  if (S) return [];
  if (!window.__errs) throw Error('Use disposable audit tabs');
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const rows = [];
  function battle(kind = 'bearer', phase = 1) {
    const heroes = ['hero', 'mage', 'duelist'].map((kind, i) => ({ kind, hpMax: 50000, x: 195 - 55 * i, y: FIGHT_Y }));
    const enemies = [{ kind, hpMax: 100000, stagMax: 100000, stats: { eva: 0 }, x: 465, y: FIGHT_Y }];
    const F = App.F = makeFight({ heroes, enemies }, { seed: 31, od: true });
    const u = F.units.find(q => q.kind === kind);
    if (kind === 'bearer') u.mem.phase = phase;
    F.phase = 'gap'; F.now = 5; F.firstTry = F.intro = null;
    F.living('hero').forEach((h, i) => { h.next = F.now + 1 + i; });
    u.next = F.now + 5; u.hp = u.hpMax * 0.55;
    return { F, u };
  }

  for (const [kind, percent, move] of [
    ['bearer', 60, 'fgGive'], ['bearer', 25, 'fgWake'], ['blackSun', 65, 'blkSky'], ['brack', 65, 'brcTide'],
    ['pilot', 58, 'pltFogIn'], ['host', 58, 'hstBall'], ['harbourmaster', 58, 'hbmLook'],
    ['whaler', 62, 'whlMine'], ['nell', 62, 'nllIn'], ['hester', 50, 'hesOther'],
    ['reaper', 50, 'mrpMoon'], ['modeller', 50, 'mdlBottle'], ['otto', 50, 'ottTurn'],
    ['asone', 50, 'asoOpen'], ['inkmaster', 50, 'ikScroll'], ['smuggler', 50, 'smgMoon'],
  ]) {
    const { F, u } = battle(kind, move === 'fgWake' ? 2 : 1);
    const clocks = F.units.map(q => q.next), mem = JSON.stringify(u.mem);
    u.hp = Math.floor(u.hpMax * percent / 100) + 1;
    fightPhasePriority(F);
    check(u.next === 10 && !u.phasePriority, move + ' early');
    u.hp--;
    fightPhasePriority(F);
    check(u.phasePriority === move && u.next >= F.now && u.next < 6, move + ' missed threshold');
    check(F.units.every((q, i) => q === u || q.next === clocks[i]), move + ' moved another clock');
    check(mem === JSON.stringify(u.mem), move + ' AI ran early');
    check(F.forecast(2)[0] === u, move + ' forecast');
    fightNextTurn(F);
    check(F.act?.actor === u && F.act.id === move, move + ' got ' + F.act?.id);
    const action = F.act, turns = F.stats.turns;
    check(action.phaseOpener && F.forecast(2).every(t => t === u), move + ' opener preview');
    while (F.act === action && F.t < 90) { F.step(); F.events.length = 0; }
    check(F.phaseFollow === u && F.forecast(1)[0] === u, move + ' missing reset');
    // Resolve the gap through the standard turn pipeline.
    while (!F.act && F.phase === 'gap' && F.t < 100) F.step();
    check(F.act?.actor === u && !F.act.phaseOpener && !F.phaseFollow, move + ' follow-up');
    check(F.stats.turns === turns + 1, move + ' did not take a normal turn');
    rows.push({ kind, percent, move, next: F.act.id });
  }

  // Cross the threshold with a real multi-hit skill. No interruption between blows.
  {
    const { F, u } = battle(), h = F.turn = F.living('hero')[0];
    F.phase = 'menu'; h.next = F.now; u.hp = Math.floor(u.hpMax * 0.6) + 1;
    check(F.choose({ cmd: 'attack', target: u.id }), 'Attack unavailable');
    const a = F.act, B = botMake(F, { seed: 3, skill: 1 });
    while (F.act === a && F.t < 60) {
      check(!u.phasePriority, 'Interrupted an action');
      botStep(B); F.step();
    }
    check(F.lastAct === a && u.phasePriority === 'fgGive' && F.forecast(2)[0] === u, 'No transition after attack');
    check(F.events.filter(ev => ev.type === 'phasePriority').length === 1, 'Expected one cue');
    fightNextTurn(F);
    check(F.act?.id === 'fgGive', 'Wrong opener');
    const start = F.now, action = F.act;
    // A counter during the phase can add a new effect. The reset also clears it.
    u.fx.weak = { n: 3 }; u.slow = 2;
    while (F.act === action && F.t < 120) F.step();
    check(!u.fx.weak && !u.slow, 'Missed late debuff');
    check(u.mem.phase === 2 && u.next === start && F.forecast(1)[0] === u, 'Missing extra turn');
    fightNextTurn(F);
    const extra = F.act;
    check(extra?.actor === u && !extra.phaseOpener, 'No ordinary attack');
    while (F.act === extra && F.t < 180) F.step();
    check(u.next > start && !F.phaseFollow && F.forecast(1)[0] !== u, 'No normal recovery');
    rows.push({ test: 'finish action, transition and normal attack, recovery' });
  }
  {
    const { F, u } = battle();
    u.next = F.now + 0.1;    // already first
    u.broken = true; u.skip = 2; u.slow = 2; u.slowAt = 5; u.exposed = 2; u.static = 2;
    u.bleed = { n: 2, dmg: 450 }; u.agLose = true; u.pushed = 0.2;
    u.rodArrow = 2; u.chill = { k: 0.4 }; u.pinned = { by: 0 }; u.ground = { n: 2, by: 0 };
    u.shock = { n: 1, sum: 100, k: 1 }; u.sticky = { dmg: 200 };
    u.hgCut = { dmg: 10, by: 0 }; u.agBolt = [F.units[0]];
    u.glassMark = { k: 1 }; u.upOpen = u.upLit = F.units[0];
    u.marks = 3; u.gold = 1; u.studied = true; u.hgN = 2;
    for (const id in FX) if (FX[id].bad) u.fx[id] = { n: 2, dmg: 100 };
    u.fx.shell = { n: 3 };
    const before = u.hp;
    fightPhasePriority(F);
    check(!Object.keys(u.fx).some(id => FX[id].bad), 'Missed harmful effect');
    check(!u.skip && !u.agLose && !u.slow && !u.bleed && !u.static && !u.exposed && !u.rodArrow &&
      !u.ground && !u.pinned && !u.chill && !u.shock && !u.sticky, 'Missed secondary status');
    check(!u.hgCut && !u.agBolt && !u.glassMark && !u.upOpen && !u.upLit, 'Missed a delayed hit or vulnerability');
    check(u.fx.shell.n === 3 && u.marks === 3 && u.gold === 1 && u.studied && u.hgN === 2, 'Stripped buffs or resources');
    check(F.forecast(2).every(t => t === u), 'Phase forecast');
    fightNextTurn(F);
    check(F.act?.id === 'fgGive' && !u.broken && !u.pushed && u.dazes === 1 && u.hp === before, 'Break or tick blocked opener');
    rows.push({ test: 'full cleanse including Heavy Fall, One Favor, DOT and Slow' });
  }
  {
    const { F, u } = battle();
    F.fxRng = () => 0;
    u.hp = u.hpMax;
    u.next = F.now + 0.1;
    fightAfflict(F, u, 'paralyze', { n: 2 });
    check(u.fx.paralyze.n === 1, 'Paralysis duration');
    fightPhasePriority(F); fightNextTurn(F);
    check(!F.act && F.events.some(e => e.type === 'lost' && e.why === 'paralyze'), 'Lost normal Paralysis');
    rows.push({ test: 'ordinary Paralysis outside transition' });
  }
  {
    const { F, u } = battle();
    u.hp = u.hpMax * 0.61; u.next = F.now + 0.1;
    u.fx.poison = { n: 2, dmg: u.hpMax * 0.025 };
    u.fx.stun = { n: 1 };
    fightNextTurn(F);
    check(F.act?.id === 'fgGive' && !u.fx.poison && !u.fx.stun, 'DOT threshold');
    rows.push({ test: 'turn-start damage crosses threshold' });
  }
  {
    const { F, u } = battle('brack');
    u.brcOut = true; u.next = F.now + 0.1; u.slow = 1;
    fightPhasePriority(F);
    check(!u.phasePriority && u.slow, 'Stole a special opening');
    fightNextTurn(F);
    check(F.act?.id === 'brcTide' && F.act.phaseOpener && !u.slow, 'Natural transition');
    rows.push({ test: 'normal clock after blade opening' });
  }
  {
    const { F, u } = battle('blackSun');
    u.mem.st = 2; u.mem.crash = 2; u.next = F.now + 0.1;
    u.fx.weak = { n: 2 };
    fightNextTurn(F);
    check(F.act?.id === 'blkSky' && !F.act.phaseOpener && u.fx.weak, 'Repeat takeoff');
    rows.push({ test: 'no reset on a repeat takeoff' });
  }
  {
    const { F, u } = battle();
    u.hp = 0.20 * u.hpMax;
    fightPhasePriority(F); fightNextTurn(F);
    check(F.act?.id === 'fgGive', 'First threshold');
    const first = F.act;
    while (F.act === first && F.t < 60) F.step();
    fightNextTurn(F);
    check(F.act?.id === 'fgWake' && !F.act.phaseOpener, 'Multiple thresholds chained');
    const second = F.act;
    while (F.act === second && F.t < 120) F.step();
    check(!F.phaseFollow && u.next > F.now, 'Third action');
    rows.push({ test: 'crossing both thresholds' });
  }
  {
    const { F, u } = battle();
    fightPhasePriority(F); fightNextTurn(F);
    F.act.done = true; F.act.cut = true;
    fightEndAction(F);
    check(!F.phaseFollow && u.next > F.now, 'Granted an interrupted opener another turn');
    rows.push({ test: 'interrupted opener' });
  }
  {
    const { F, u } = battle(), h = F.living('hero')[0];
    h.next = F.now + 0.0001;
    fightPhasePriority(F);
    const order = F.forecast(3);
    check(order[0] === h && order[1] === u, 'Interrupted bonus action');
    rows.push({ test: 'extra turn' });
  }
  for (const [kind, guard] of [
    ['bearer', F => { F.script = {}; }], ['bearer', F => { F.turnFloor = () => {}; }],
    ['bearer', (F, u) => { u.down = true; }],
    ['brack', (F, u) => { u.brcOut = true; }], ['blackSun', (F, u) => { u.mem.st = 2; u.mem.dead = 1; }],
    ['blackSun', (F, u) => { u.mem.st = 3; u.hp = 1; }],
    ['harbourmaster', F => { F.hbmOrder = {}; }], ['inkmaster', (F, u) => { u.stance = 'ikSealUp'; }],
    ['otto', (F, u) => { u.ottOut = true; }], ['smuggler', F => { F.smg.lit = true; }],
  ]) {
    const { F, u } = battle(kind);
    u.hp = Math.round(u.hpMax * 0.4);
    guard(F, u);
    fightPhasePriority(F);
    check(u.next === 10, 'Ignored protected window ' + kind);
    rows.push({ kind, test: 'protected window' });
  }
  return rows;
}
