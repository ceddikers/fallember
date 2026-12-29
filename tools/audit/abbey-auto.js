// node tools/audit.js tools/audit/abbey-auto.js "" 1
// Exercise the Abbey's real phase checks and Auto decisions. The hero who is
// alone in this setup is Celestia from the warning-route endurance fight.
async (S, N) => {
  if (N !== 1 || !window.__errs) throw Error('Needs one disposable audit tab');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  function start(bench) {
    AU.run({ act: 3, lv: 7, party: ['healer', 'duelist'], bench });
    const F = AU.start(ACTS[3].enc.boss[0], 'boss');
    const [ash, celestia, simon] = F.living('hero'), boss = vgBoss(F);
    F.intro = null; F.turn = celestia; F.phase = 'menu';
    return { F, ash, celestia, simon, boss };
  }
  const fell = (F, u) => {
    fightHurt(F, u, 50); // At full HP a single hit can leave the fighter at one.
    fightHurt(F, u, u.hp);
    check(u.down && u.vgKept != null, 'Expected a lantern for ' + u.kind);
  };
  const expire = (F, boss) => {
    for (let i = 0; i < VG_DIM; i++) fightStrangerEnd(F, { actor: boss, move: MOVES.vgCenser });
  };
  {
    const { F, ash, celestia, simon, boss } = start(['archer', 'mage']);
    check(F.swapOnly && F.canSwap(), 'Expected the campaign swap rules');
    fell(F, ash);
    expire(F, boss);
    check(ash.vgLost && !autoSwap(F), 'Ash must keep his slot');
    fell(F, simon);
    check(simon.vgKept != null && !autoSwap(F), 'Do not swap away an ally who can be rescued');
    expire(F, boss);
    check(simon.vgLost && F.turn === celestia, 'Both allies should be lost');
    const [a, b] = F.bench;
    a.hp = 1;
    check(autoSwap(F) && F.bench.includes(simon) && F.units.includes(b), 'Bring in the healthier reserve');
    check(F.units.includes(ash) && !F.canSwap(), 'Respect the swap limit');
  }
  {
    const { F, ash, celestia, simon, boss } = start([]);
    const forecast = () => vgAutoBlow(F, boss);
    const phase = (fraction, id) => {
      boss.hp = Math.floor(boss.hpMax * fraction);
      const mem = JSON.stringify(boss.mem), rng = F.rng.state();
      const p = forecast();
      check(JSON.stringify(boss.mem) === mem && F.rng.state() === rng, 'Forecast consumed state');
      check(vgForced(boss) === id && vgAi(F, boss) === id, 'Wrong phase ' + id);
      check(vgForced(boss) !== id, 'Repeated phase ' + id);
      return p;
    };
    const full = forecast();
    check(vgAi(F, boss) === 'vgCenser', 'Changed opener');
    phase(0.6, 'vgVigil');
    for (const u of [ash, simon]) fell(F, u);
    expire(F, boss);
    boss.vgVerse = 0;
    const solo = forecast();
    check(solo.mag > 0 && solo.str > 0 && solo.mag < full.mag && solo.str < full.str, 'Per-target physical and magic damage');
    check(F.living('hero').length === 1 && !autoSwap(F), 'No rescue from an empty bench');
    celestia.focus = FOCUS_MAX; celestia.chime = celestia.chimeMax;
    boss.vgVerse = VG_VERSES;
    const hymn = forecast();
    check(hymn.str === 0 && hymn.mag === MOVES.vgHymn.blows[0].mag, 'One hymn beat per standing hero');
    check(MOVES[autoOptions(F)[0].move]?.song, 'Celestia should answer the Hymn with a song');
    boss.vgVerse = 0;
    const ult = phase(0.3, 'vgUlt');
    check(ult.mag > solo.mag && forecast().mag === solo.mag, 'Ultimate entered the ordinary pool');
    boss.hp = 1;
    check(vgForced(boss) === 'vgDesp' && forecast().mag > ult.mag, 'Recognize All Souls at 1 HP');
    check(vgAi(F, boss) === 'vgDesp' && !vgForced(boss), 'Final move must fire once');
  }
  return ['Abbey Auto passed lantern rescue priority, reserve use, solo songs, timing and forced phases'];
}
