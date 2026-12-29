// node tools/audit.js tools/audit/enemy-buffs.js "" 1
// Drive the real actions without defensive input, except for the Arena opening.
async (S, N) => {
  if (!window.__errs) throw Error('Use disposable audit tabs');
  const rows = [], check = (ok, msg) => { if (!ok) throw Error(msg); };
  const ids = Object.keys(MOVES).filter(id => MOVES[id].enemyBuff);
  check(ids.length === 25, 'Expected 25 buff moves, got ' + ids.length);
  const turns = (u, id) => id === 'haste' ? u.haste || 0 : u.fx[id]?.n || 0;

  function battle(kind, count = 1) {
    const def = {
      heroes: ['archer', 'hero', 'mage'].map((kind, i) => ({
        kind, x: 192 - 40 * i, y: FIGHT_Y + 17 * i, hpMax: 500000,
      })),
      enemies: Array.from({ length: count }, (_, i) => ({
        kind, x: 420 + 75 * i, y: FIGHT_Y, stagMax: 1e6, stats: { eva: 0 },
      })),
    };
    const F = App.F = makeFight(def, { seed: 31, od: true });
    F.firstTry = F.intro = null;
    F.spreadRng = () => 0.5;
    const e = F.living('enemy')[0], tess = F.living('hero')[0];
    function play(id, u = e, clean = u === tess) {
      F.turn = u;
      if (u !== tess) KITS[kind].arSet?.(F, u, id);
      fightStart(F, u, id, u === tess ? e : tess);
      const a = F.act, end = F.t + 60, bot = clean && botMake(F, { seed: 5, skill: 1 });
      while (F.act === a && F.t < end) {
        if (bot) botStep(bot);
        F.step();
        F.events.length = 0;
      }
      check(F.lastAct === a && F.act !== a, id + ' did not finish');
      return a;
    }
    return { F, e, tess, play };
  }

  for (const [i, id] of ids.entries()) {
    if (i % N !== S) continue;
    const m = MOVES[id], buff = m.enemyBuff, kind = m.who, key = buff.id;
    check(KITS[kind].moves.includes(id), kind + ' lacks ' + id);
    const { F, e, play } = battle(kind);
    check(!turns(e, key), id + ' starts buffed');
    const a = play(id);
    check(turns(e, key) === buff.n, id + ' missing ' + key);
    const wait = e.next - F.now;
    // Test native start-of-turn expiry without letting the enemy AI pick its next move.
    if (key !== 'haste') {
      if (key === 'regen') e.hp = Math.floor(e.hpMax * 0.7);
      for (let n = buff.n; n > 0; n--) {
        const before = e.hp;
        fxTurnStart(F, e);
        check(turns(e, key) === n - 1, id + ' incorrect duration');
        if (key === 'regen') check(e.hp - before === Math.max(1, Math.round(FX.regen.tick * e.hpMax)), id + ' incorrect heal');
      }
    }
    // Haste expires at the end of the next action, including a repeat of the granting move.
    play(id);
    check(!turns(e, key), id + ' reapplied on second use');
    if (id === 'lmtCircle') {
      check(Math.abs(wait - 100 / e.spd * m.delay) < 1e-6, 'Haste applied too soon');
      check(Math.abs(e.next - F.now - wait * TEMPO.haste) < 1e-6, 'Haste missed the following action');
    }
    rows.push({ kind, id, key, duration: buff.n });

    if (id !== 'awCurtain') continue;
    for (const flag of ['down', 'broken', 'arOpen', 'cut', 'wrongOwner', 'hero']) {
      const u = { ...e, fx: {}, buffMoves: new Set() };
      if (flag === 'wrongOwner') u.kind = 'tusker';
      else if (flag === 'hero') u.side = 'hero';
      else if (flag !== 'cut') u[flag] = true;
      fightEnemyBuff(F, { ...a, actor: u, cut: flag === 'cut' });
      check(!turns(u, key) && !u.buffMoves.size, 'Granted or spent buff while ' + flag);
    }
  }

  if (S === 0) {
    {
      const { F, e, play } = battle('ashwalker', 2), twin = F.living('enemy')[1];
      play('awCurtain');
      check(e.fx.shell && !twin.fx.shell, 'Self-buff affected an ally');
      play('awCurtain', twin);
      check(twin.fx.shell, 'First use was shared by two enemies');
    }
    {
      const { e, play } = battle('arEel');
      play('aelShed', e, true);
      check(e.arOpen && !e.fx.regen, 'Clean defense should open the Eel and prevent Regen');
      play('aelShed');
      check(e.fx.regen, 'Opening consumed the first eligible grant');
    }
    for (const id of ['awCurtain', 'bdcKneel', 'strdGraze', 'lmtCircle', 'fgFall', 'pltLight']) {
      const m = MOVES[id], key = m.enemyBuff.id;
      for (const response of ['snatch', 'sunderShot']) {
        if (response === 'sunderShot' && !['shell', 'protect'].includes(key)) continue;
        const { e, tess, play } = battle(m.who);
        play(id);
        check(turns(e, key), id + ' missing before ' + response);
        play(response, tess);
        check(!e.down && !turns(e, key), id + ' failed removal by ' + response);
        check(!!turns(tess, key) === (response === 'snatch'), response + ' transfer of ' + key);
        play(id);
        check(!turns(e, key), id + ' reapplied after ' + response);
        rows.push({ id, key, response });
      }
    }
  }
  return rows;
}
