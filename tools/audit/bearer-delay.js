// node tools/audit.js tools/audit/bearer-delay.js "" 1
// Exercise the campaign encounter. Compare the Bearer's waits with a normal
// boss using the same party, enemy moves, combat seed and input seed.
async (S, N, A = {}) => {
  if (!window.__errs) throw Error('Use disposable audit tabs');
  if (S) return [];
  Store.canWrite = true;
  Bank.save = Sfx.play = Sfx.wind = () => {};
  Cutscene.play = (id, then) => then?.();
  if (Cutscene.playAnim) Cutscene.playAnim = (id, events, then) => then?.(0);
  Ember.start = then => then?.();
  hunterJoins = (s, encounter) => encounter;
  RunUI.open = function (mode) { this.mode = mode; };
  const rows = [], kit = KITS.bearer;
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const near = (x, y) => check(Math.abs(x - y) < 1e-7, 'Expected ' + y + ', got ' + x);
  function open(seed) {
    const s = AU.run({ area: 1, act: 2, lv: 5, party: ['mage', 'duelist'] });
    s.seed = seed;
    const F = AU.start(ACTS[2].enc.boss[0], 'boss');
    F.firstTry = null;
    return F;
  }

  // Stress the combined clock with a late skill that is not normally available
  // here. Slow affects the next real action and is untouched by lost turns.
  const F = open(1), boss = fb2Boss(F), wait = 100 / boss.spd, start = boss.next;
  const note = bossImmunityNote(boss);
  check(note.includes('Freeze') && note.includes('20%') && note.includes('50%'), 'Crown tooltip');
  // Brack has the same short recovery but retains standard boss pushes.
  const brack = { side: 'enemy', kind: 'brack', broken: true, spd: 100 };
  near(breakWait(brack, 1), 0.50);
  near(pushShare(brack, 1), 0.30);
  near(pushShare(brack, 0.20), 0.10);
  near(breakWait({ ...brack, kind: 'blackSun' }, 1), 0.70);
  const [ash, sophie] = F.living('hero');
  function cast(u, id) {
    const was = KITS[u.kind].skills;
    F.turn = u; F.phase = 'menu'; F.now = u.next; u.focus = FOCUS_MAX;
    try {
      KITS[u.kind].skills = [id];
      check(F.choose({ cmd: 'skill', move: id, target: boss.id }) && F.act?.id === id, id);
    } finally { KITS[u.kind].skills = was; }
    const action = F.act, bot = botMake(F, { seed: 7, skill: 1 }), end = F.t + 45;
    while (F.act === action && F.t < end) { botStep(bot); F.step(); F.events.length = 0; }
    check(F.act !== action, id + ' did not finish');
  }
  check(kit.coffins && fxBlocked(boss, 'frozen') === 'immune', 'Expected the rebuilt Bearer');
  near(pushShare(boss, 0.5), 0.10);
  near(pushShare(boss, 1.5), 0.20);
  near(pushShare({ kind: 'shellbeast', side: 'enemy' }, 1), 0.30);
  sophie.echoes = ['water'];
  cast(sophie, 'frostLance');
  near(boss.pushed, ECHO_FREEZE * 0.20);
  boss.stag = boss.stagMax - 1;
  cast(ash, 'risingEmber');
  near(boss.next, start + 0.20 * wait);
  check(boss.skip && boss.broken, 'Rising Ember should break the Bearer');
  sophie.echoes = ['water'];
  cast(sophie, 'thinIce');
  check(boss.slow === 1, 'Slow should last one action');
  // Place one hero between the old and new recovery times. The forecast
  // and the next two turns must agree. Heavy Fall's first skip is still full.
  near(breakWait(boss, 2), wait);
  for (const h of F.living('hero')) h.next = 1000;
  ash.next = boss.next + 0.60 * wait;
  const order = F.forecast(3);
  check(order[0] === boss && order[1] === boss && order[2] === ash, 'Break recovery forecast');
  fightNextTurn(F);
  near(boss.next - F.now, 0.50 * wait);
  near(fightPush(F, boss, 1).n, 0);
  check(boss.slow === 1, 'Lost turn consumed Slow');
  fightNextTurn(F);
  check(F.act?.actor === boss && !boss.broken, 'Boss should recover and act');
  near(boss.pushed, 0);
  // A push during its action (e.g. a counter) carries into its next wait.
  near(fightPush(F, boss, 0.5).n, 0.10);
  const delay = fightDelay(F, F.act);
  fightEndAction(F);
  near(boss.next - F.now, (delay * TEMPO.slow + 0.10) * wait);
  check(!boss.slow, 'Action did not consume Slow');

  // Matched fights use only the normal campaign loadout, no forced statuses.
  for (const skill of [1, 0.8, 0.55]) for (let seed = 1; seed <= (A.n ?? 4); seed++) {
    for (const normal of [true, false]) {
      try {
        if (normal) {
          KITS.bearer = { ...kit };
          delete KITS.bearer.pushRes;
          delete KITS.bearer.breakRecovery;
        }
        const game = open(seed), e = fb2Boss(game);
        const bot = botMake(game, { skill, seed: seed * 31 + 7, auto: true });
        const row = { normal, skill, seed, moves: [], skips: 0, party: 0, longest: 0 };
        let last, streak = 0;
        while (!game.over && game.t < 900) {
          botStep(bot); game.step();
          if (game.act && last !== game.act) {
            last = game.act;
            if (last.actor === e) { row.moves.push(last.id); streak = 0; }
            else if (last.actor.side === 'hero') { row.party++; row.longest = Math.max(row.longest, ++streak); }
          }
          for (const ev of game.events) if (ev.type === 'lost' && ev.unit === e) row.skips++;
          game.events.length = 0;
        }
        check(game.over, 'Timeout on seed ' + seed);
        rows.push({ ...row, won: game.over === 'won' });
      } finally { KITS.bearer = kit; }
    }
  }
  return rows;
}
