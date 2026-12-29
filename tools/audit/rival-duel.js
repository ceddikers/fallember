// node tools/audit.js tools/audit/rival-duel.js "" 1
// Force the end of a real Mistpine duel at known HP, then exercise the normal
// victory, level, story callback, reward and continue paths. Disposable profiles only.
async (S, N) => {
  if (N !== 1 || !window.__errs || Bank.runs || Bank.story.intro || RunSave.has()) throw Error('Needs one empty profile');
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  Store.canWrite = true;
  Sfx.play = Sfx.wind = () => {};
  let scene, finish, gained;
  Cutscene.play = (id, next) => { scene = id; finish = next; };
  LevelShow.start = (q, done) => {
    // Take an HP bonus so the save must include a nonzero level gain.
    Levels.bonus(q[0], 'hp', 1);
    const before = Run.s.hpMax;
    done(q);
    gained = Run.s.hpMax - before;
  };
  function setup(again, potions, dressing) {
    scene = finish = null; gained = 0;
    Bank.story = { intro: true, tutorial: true, rivalScore: { you: 2, him: 3 } };
    if (again) Bank.story.rival1 = 'won';
    Bank.pouch = { potion: potions };
    const s = AU.run({ act: 2, lv: 4, party: ['mage', 'duelist'], boons: Array(dressing).fill('dressing') });
    s.hp = s.hpMax = 595; s.gold = 35;
    s.party[0].hp -= 120;
    RunUI.reward = null;
    return s;
  }
  function test(hp, { again = false, pots = 2, dressing = 0, level = false } = {}) {
    const s = setup(again, pots, dressing), won = hp > 0, partyHP = s.party[0].hp;
    if (level) Bank.lv.hero.xp = lvNeed(4) - 1;
    const event = again ? EVENTS.rivalAgain : EVENTS.rivalDuel;
    event.choices[0].act(s);
    const F = App.F, ash = F.living('hero')[0];
    check(F.living('hero').length === 1 && s.duel, 'Expected a solo duel');
    ash.hp = hp; ash.od = 43; ash.down = !won;
    const foe = F.living('enemy')[0]; foe.down = won; if (won) foe.hp = 0;
    F.over = won ? 'won' : 'lost'; F.phase = 'over';
    App.wall += 60; App.overAt = App.wall - 30;
    gamePress('act', 0);
    check(scene === (again ? null : won ? 'rivalWon' : 'rivalLost'), 'Unexpected story branch');
    if (finish) finish();
    const label = [again ? 'rematch' : 'story', hp, pots, dressing, level].join('/');
    check(!level || gained > 0, 'Missing HP gain ' + label);
    const healed = Math.min(595, Math.max(208, hp) + (won ? 50 * dressing : 0));
    check(s.hp === healed + gained && s.hpMax === 595 + gained, 'Wrong recovery ' + label + ' ' + s.hp);
    check(s.party[0].hp === partyHP + (won ? 50 * dressing : 0) && s.party[1].hp === s.party[1].hpMax, 'Party heal ' + label);
    check(s.od === 43 && !s.duel && !s.rematch && !s.result, 'Run state ' + label);
    check(Bank.story.rival1 === F.over && rivalTally().you === 2 + Number(won) && rivalTally().him === 3 + Number(!won), 'Rival score ' + label);
    check(Bank.pouch.potion === Math.min(POUCH_MAX, pots + Number(!won && !again)), 'Bottle count ' + label);
    const mode = won ? 'reward' : 'map';
    check(RunUI.mode === mode && (won ? s.gold >= 65 && s.gold <= 73 : s.gold === 35), 'Payout ' + label);
    if (won) {
      const R = RunUI.reward;
      check(R.gold === s.gold - 35 && R.boons.length && R.duelHeal === healed - hp, 'Reward ' + label);
      check((healed > hp) === RunUI.rule().includes('Recovered'), 'Unexpected heal message ' + label);
    }
    const at = RunSave.read();
    check(at?.at.kind === mode && at.s.hp === s.hp && at.s.hpMax === s.hpMax, 'Saved HP ' + label + ' ' + at?.s?.hp + '/' + s.hp);
    check(RunSave.resume() && Run.s.hp === s.hp && Run.s.gold === s.gold && Run.s.r.state() === s.r.state(), 'Continue ' + label);
    if (won) check(RunUI.reward.duelHeal === healed - hp && RunUI.reward.title === (again ? 'ONE MORE FOR YOU' : 'YOU LASTED'), 'Restored reward ' + label);
  }
  for (const again of [false, true]) {
    for (const hp of [1, 25, 207, 208, 209, 520, 595]) test(hp, { again });
    test(0, { again }); test(0, { again, pots: POUCH_MAX }); test(0, { again, dressing: 1 });
    test(1, { again, dressing: 1 }); test(25, { again, dressing: 2 }); test(560, { again, dressing: 2 });
    test(25, { again, level: true }); test(580, { again, level: true, dressing: 1 });
  }
  const s = setup(true, 2, 0); s.hp = 25;
  EVENTS.rivalAgain.choices[1].act(s);
  check(s.hp === 25 && Bank.pouch.potion === 3 && s.gold === 35 && rivalTally().you === 2, 'Declining a rematch');
  // Ordinary wins still get just the boon. The duel minimum is local to Mistpine.
  const normal = setup(false, 1, 1); normal.hp = 15;
  Run.healAfterWin();
  check(normal.hp === 65, 'A normal win got the duel minimum');
  return ['Mistpine duel recovery passed'];
}
