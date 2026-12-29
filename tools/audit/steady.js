// node tools/audit.js tools/audit/steady.js "" 1
// Play Tess's delayed shots and automatic volleys with no random crits or damage spread.
async (S) => {
  if (S) return [];
  const out = [];
  function check(id, start, expected, mods = {}, broken = false, repeat = false) {
    const F = App.F = makeFight({
      heroes: [{ kind: 'archer', x: 130, y: 180, mods: { ...mods, dawnShare: 1 } }, { kind: 'hero', x: 100, y: 210 }],
      enemies: [{ kind: 'tusker', x: 440, y: 210, hpMax: 1000000, stagMax: 100000, stats: { def: 60, plate: 15, eva: 0 } }],
    }, { seed: 7, od: true });
    const [u, ally, e] = F.units;
    F.firstTry = null; F.spreadRng = () => 0.5;
    u.steady = start; u.luck = -100; ally.focus = 0; e.broken = broken;
    function play([crits, left, share]) {
      F.turn = u;
      const initial = u.steady;
      const said = foreseeDamage(F, u, e, MOVES[id]), before = e.hp, end = F.t + 60;
      fightStart(F, u, id, e);
      const a = F.act, bot = botMake(F, { seed: 5, skill: 1 });
      while (F.act === a && F.t < end) { botStep(bot); F.step(); F.events.length = 0; }
      const hits = a.blows.filter(b => b.def.str || b.def.mag);
      const got = hits.map(b => b.crit ? '+' : '-').join('');
      if (F.act === a || got !== crits || u.steady !== left || ally.focus !== share || before - e.hp !== said)
        throw Error(JSON.stringify({ id, start, mods, broken, crits, got, left, steady: u.steady, share, focus: ally.focus, said, actual: before - e.hp }));
      out.push([id, initial, got, u.steady, ally.focus, said]);
      return hits.map(b => b.dmg);
    }
    const hits = play(expected);
    if (repeat) play(['--', 0, 1]);
    return hits;
  }
  check('longShot', 4, ['+-', 0, 1], {}, false, true);
  check('longShot', 4, ['+-', 2, 1], { upHold: 0.5, upPierce: 1, steadyPierce: 0.2 });
  check('longShot', 4, ['++', 4, 0], { upSeason: 1 }, true);
  check('longShot', 6, ['+-', 3, 1], { upSteadyMax: 2, upHold: 0.5 });
  check('bowShot', 4, ['+++', 0, 1], { upSteadyMax: 2 });
  check('bowShot', 0, ['---', 2, 0]);
  check('arrowRain', 4, ['+---', 0, 1]);
  const ride = check('joyride', 4, ['+---', 2, 1]);
  const plain = check('joyride', 0, ['----', 2, 0]);
  if (ride.slice(1).some((d, i) => d !== plain[i + 1])) throw Error('Joyride kept the damage bonus into the next release');
  check('timber', 3, ['--+-', 0, 1], { upPierce: 1 });
  check('quickdraw', 4, ['+----+', 0, 1]);
  const full = check('runWild', 4, ['+-----------', 0, 1]);
  const near = check('runWild', 3, ['------------', 3, 0]);
  if (full.some((d, i) => d <= near[i])) throw Error('Run Wild lost the Steady damage bonus during the volley');
  return out;
}
