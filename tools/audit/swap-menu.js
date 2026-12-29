// node tools/audit.js tools/audit/swap-menu.js "" 1
// Exercise the loaded menu, including its Back row and the game's key labels.
async () => {
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  const start = bench => {
    const def = withParty(FIGHTS.golem, [{ kind: 'mage' }, { kind: 'duelist' }], bench.map(kind => ({ kind })));
    const F = App.F = makeFight({ ...def, swapHit: true }, { seed: 4 });
    F.phase = 'menu'; F.turn = F.units[2];
    Menu.mode = 'more'; Menu.moreRow = Menu.rows().findIndex(r => r.id === 'swap');
    return F;
  };
  for (const bench of [['archer'], ['archer', 'healer']]) {
    const F = start(bench), slot = bench.length - 1;
    Menu.confirm();
    Menu.setRow(slot); Menu.confirm();
    check(Menu.mode === 'swapOut' && Menu.cur().u === F.turn, 'Expected to hand over this turn');
    check(Menu.prompt().includes(F.bench[slot].name + ' takes'), 'Wrong turn handoff');
    Menu.setRow(0);
    check(Menu.prompt().includes(F.turn.name + ' keeps'), 'Swapping someone else should keep the turn');
    Menu.setRow(Menu.rows().findIndex(r => r.id === 'back')); Menu.confirm();
    check(Menu.mode === 'swap' && Menu.cur()?.u === F.bench[slot] && !Menu.swapIn, 'Back lost the selected reserve');
    check(Menu.prompt().includes(MOVES[COMEIN.IDS[bench[slot]]].note), 'Missing what the entry gives');
    Menu.confirm(); Menu.back();
    check(Menu.cur()?.u === F.bench[slot] && !F.stats.swaps, 'Cancel changed the lineup');
    Menu.back();
    F.swapLock = F.stats.turns;
    check(!Menu.can(Menu.cur()) && Menu.prompt().includes('already swapped'), 'Swap lock hidden');
    F.swapLock = null; F.ciAt = F.ciN;
    check(Menu.can(Menu.cur()) && Menu.prompt().includes('3 party turns'), 'Cooldown incorrectly blocks swapping');
    for (const u of F.bench) u.down = true;
    check(!Menu.can(Menu.cur()) && Menu.prompt().includes('bench is down'), 'No active reserve');
  }
  for (const kind of ROSTER) {          // (2026-12-29: swap attacks need no press)
    const move = MOVES[COMEIN.IDS[kind]];
    check(move.blows.every(b => b.input === 'auto'), 'A press left in the swap attack of ' + kind);
    check(uiTextW(move.name) < 209 && uiTextW(move.note) < 209, 'Camp label too long for ' + kind);
  }
  return ['Swap menu, Back, handoffs, cooldown, disabled reasons and labels passed.'];
}
