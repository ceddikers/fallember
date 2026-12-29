// node tools/audit.js tools/audit/skill-chains.js "" 1
// Keep resources between commands and leave the enemy idle to isolate the exchange.
async S => {
  if (S) return [];
  const rows = [], check = (ok, why) => { if (!ok) throw Error(why); };
  function fight(kind, ids, mods = {}) {
    const F = App.F = makeFight({
      heroes: [{ kind, mods, x: 150, y: 200 }, { kind: 'hero', x: 90, y: 240, hp: 10, hpMax: 2000 }],
      enemies: [{ kind: 'tusker', x: 440, y: 200, hpMax: 1e6, stagMax: 1e6, stats: { eva: 0 } }]
    }, { seed: 31, od: true });
    F.firstTry = null; F.spreadRng = () => 0.5;
    const [u, ally, e] = F.units;
    u.focus = FOCUS_MAX; u.luck = u.burnLuck = -100;
    KITS[kind].skills = ids;
    function use(id, grade = 'clean') {
      F.turn = u; F.phase = 'menu';
      const m = MOVES[id], target = m.ally ? ally : e, hp0 = e.hp, heat0 = u.heat;
      const forecast = m.ally ? null : foreseeDamage(F, u, e, m);
      check(u.heat === heat0 && F.choose({ cmd: 'skill', move: id, target: target.id }), id + ' choice');
      const a = F.act, B = botMake(F, { seed: 9, skill: 1 }), end = F.t + 40;
      if (grade === 'good') {
        const b = fightPresses(a)[0];
        F.press(fightWants(b), b.L - pressWin(F, a, b).clean - 0.01);
      }
      while (F.act === a && F.t < end) {
        if (grade === 'clean') botStep(B);
        F.step(); F.events.length = 0;
      }
      check(F.act !== a && fightPresses(a)[0].grade === grade, id + ' input ' + grade);
      const damage = hp0 - e.hp;
      if (grade === 'clean' && !m.ally && !e.down) check(forecast === damage, id + ' forecast ' + forecast + ' vs ' + damage);
      rows.push([id, grade, heat0, u.heat, u.focus, damage]);
      return damage;
    }
    return { F, u, ally, e, use };
  }
  const slash = (heat, grade, left, mods = {}, lock = false) => {
    const { u, use } = fight('hero', ['splitSecond'], mods);
    u.heat = heat;
    if (lock) u.upLockN = 1;
    const dmg = use('splitSecond', grade);
    check(u.heat === left && u.focus === (mods.heatPay ? 8 : 3), 'Split Second budget ' + [heat, grade, u.heat, u.focus]);
    return dmg;
  };
  const cold = slash(0, 'clean', 0), warm = slash(3, 'clean', 3), hot = slash(4, 'clean', 0);
  check(hot > warm * 1.12 && warm > cold, 'Two ember payoff');
  slash(4, 'good', 4); slash(4, 'miss', 4); slash(10, 'clean', 10, {}, true);
  check(slash(10, 'clean', 0, { heatPay: 2 }) === cold, 'Weapon spent the same Heat twice');
  {
    const { u, use, ally } = fight('hero', ['phoenixSpiral', 'firebreak']);
    use('phoenixSpiral');
    check(u.heat === 6, 'Phoenix Spiral Heat');
    use('firebreak');
    check(u.heat === 4 && ally.ward?.n === 240, 'Firebreak ward');
  }
  {
    const { u, use } = fight('hero', ['phoenixSpiral', 'splitSecond']);
    use('phoenixSpiral');
    check(use('splitSecond') > hot && u.heat === 2 && u.focus === 0, 'Phoenix Spiral into Split Second');
  }
  for (const warded of [true, false]) {
    const { u, use, ally } = fight('hero', ['firebreak']);
    u.heat = warded ? 4 : 3;
    if (warded) for (const h of [u, ally]) h.ward = { n: 100, max: 100, by: ally.id };
    use('firebreak');
    check(warded ? u.heat === 6 && ally.ward.n === 100 : u.heat === 5 && !ally.ward, 'Firebreak spent without a ward');
  }
  {
    const { u, e, use } = fight('duelist', ['waltz', 'partyOfOne']);
    const build = use('waltz');
    check(e.marks === 5 && u.focus === 5, 'Blade Waltz setup');
    check(use('partyOfOne') > build && !u.focus && !e.marks, 'Party of One payoff');
  }
  for (const [setup, id, fx] of [['mend', 'thinIce', 'slow'], ['riptide', 'cloudNine', 'stun'], ['kilnfall', 'closedBook', 'silence']]) {
    const { u, e, use } = fight('mage', [setup, id]);
    use(setup);
    check(u.echoes.includes(MOVES[id].uses), setup + ' Echo');
    use(id);
    check(!u.echoes.includes(MOVES[id].uses) && (fx === 'slow' ? e.slow : e.fx[fx]), id + ' effect');
  }
  for (const hp of [1, 1e6]) {
    const { u, e, ally, use } = fight('healer', ['openTheDoor']);
    e.hp = hp;
    use('openTheDoor');
    check(ally.hp > 10 && u.focus === 3 && u.chime === 3 && e.down === (hp === 1), 'Open the Door heal ' + hp);
  }
  return rows;
}
