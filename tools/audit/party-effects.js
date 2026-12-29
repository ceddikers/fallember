// node tools/audit.js tools/audit/party-effects.js report.json 1
// Play the real moves against neutral targets, varying input, kit immunity,
// gear and splash. Check that the preview resolves the same immunity as combat.
async (S, N) => {
  if (!window.__errs) throw Error('Use disposable audit tabs');
  const rows = [], hpMax = 1000000;
  const cases = [
    ['heartseeker', 'poison', ['old', 'gear', 'spread']],
    ['stormLattice', 'paralyze', ['spread', 'bossLong']],
    ['holdOnTight', 'confused', []],
    ['deathSpiral', 'doom', ['old', 'long', 'immune', 'both']],
  ];
  Bank.story.beatShell = true;
  const bag = KITS.tusker;
  let i = 0;
  for (const [id, status, extra] of cases) {
    const m = MOVES[id], kind = m.who;
    for (const mode of ['clean', 'boss', 'miss', 'bossMiss', 'partial', ...extra]) {
      if (i++ % N !== S) continue;
      const check = (ok, reason) => { if (!ok) throw Error(id + ' ' + mode + ' ' + reason); };
      const boss = mode.startsWith('boss'), miss = mode.endsWith('Miss') || mode === 'miss';
      const immune = mode === 'both' ? ['doom', 'vuln'] : mode === 'immune' ? ['doom'] : [];
      KITS.tusker = { ...bag, weak: [], resist: [], immune };
      Bank.lv[kind] = AU.at(kind, 50);
      const { st, hp } = fighterWith(kind, ['weapon', 'armor', 'charm'].map(slot => ({ id: 'base_' + kind + '_' + slot, lv: 0 })));
      const heroes = [{ kind, stats: { ...st, crit: 0 }, hpMax: hp, hp, x: 160, y: 220 }];
      const enemies = Array.from({ length: 3 }, (_, j) => ({ kind: 'tusker', hpMax, stagMax: hpMax,
        stats: { eva: 0, plate: 0, def: 20, res: 20 }, x: 400 + j * 70, y: 240 }));
      const F = App.F = makeFight({ heroes, enemies }, { seed: 1, od: true });
      const [u] = F.living('hero'), [e, ...others] = F.living('enemy');
      F.turn = u; F.phase = 'menu'; F.firstTry = null; F.spreadRng = () => 0.5; F.fxRng = () => 0.999;
      u.focus = FOCUS_MAX; u.luck = u.burnLuck = -100; e.bossy = boss;
      u.mods = { ...modsOf(F, u) };
      if (mode === 'gear') u.mods.poisonClean = 3;
      if (mode === 'long' || mode === 'bossLong') u.mods.fxLonger = 1;
      if (mode === 'spread') {
        if (kind === 'mage') u.echoes = ['water'];
        else u.mods.upLine = 0.5;
      }
      if (mode === 'old') fightAfflict(F, e, status, { n: 1, by: u });
      const preview = foreseeDamage(F, u, e, m);
      KITS[kind].skills = [id];
      check(F.choose({ cmd: 'skill', target: e.id, move: id }) && F.act?.id === id, 'move unavailable');
      const a = F.act, B = botMake(F, { seed: 1, skill: 1 });
      if (mode === 'partial') {
        // One Good followed by perfect inputs, or a string missing only its last key.
        if (a.str) {
          B.planned = a.blows[0];
          a.str.keys.slice(0, -1).forEach((key, j) => F.press(key, B.planned.open + 0.4 + j * 0.2));
        } else {
          B.o.skill = 0; B.r = () => 0.4;
          botStep(B);
          B.o.skill = 1;
        }
      }
      while (F.act === a && F.t < 60) {
        if (!miss) botStep(B);
        F.step(); F.events.length = 0;
      }
      check(F.act !== a, 'timeout');
      if (mode === 'partial') check(a.str ? a.str.i === a.str.keys.length - 1 : F.stats.good === 1, 'timing');
      else if (!miss) check(preview === hpMax - e.hp, 'preview');
      const alt = status === 'doom' && (boss || immune.length);
      const fx = alt ? 'vuln' : status;
      const n = miss || mode === 'partial' || mode === 'both' || (boss && status === 'confused') ? 0
        : mode === 'old' || (mode === 'boss' && status === 'paralyze') ? 1
        : fx === 'doom' || mode === 'gear' ? 3 : 2;
      check((e.fx[fx]?.n || 0) === n, 'expected ' + fx + ' x' + n + ', got ' + JSON.stringify(e.fx));
      if (status === 'doom') check(!e.fx[alt ? 'doom' : 'vuln'], 'applied both statuses');
      if (mode === 'spread') check(others.some(t => t.hp < hpMax), 'missing splash damage');
      check(others.every(t => !t.fx[fx]), 'status spread');
      rows.push({ id, mode, fx, n, damage: hpMax - e.hp });
      if (fx === 'poison' && n) check(e.fx.poison.dmg === hpMax * (boss ? 0.025 : 0.05), 'poison tick');
      if (fx === 'doom' && n) {
        for (let turn = 1; turn <= n; turn++) check(fxTurnStart(F, e) === (turn === n ? 'down' : ''), 'doom turn ' + turn);
      }
    }
  }
  return rows;
}
