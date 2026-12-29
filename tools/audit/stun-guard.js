// node tools/audit.js tools/audit/stun-guard.js report.json 1
// Use the real status, turn and action paths in a disposable fight.
async S => {
  if (S) return [];
  if (!window.__errs) throw Error('Use disposable audit tabs');
  const rows = [];
  const check = (ok, msg) => { if (!ok) throw Error(msg); };
  function battle(extra = {}) {
    const heroes = ['hero', 'mage'].map((kind, i) => ({ kind, hpMax: 50000, x: 180 - i * 60, y: FIGHT_Y }));
    const enemies = [{ kind: 'tusker', hpMax: 50000, x: 460, y: FIGHT_Y }];
    const F = App.F = makeFight({ heroes, enemies, ...extra }, { seed: 31, od: true });
    const [ash, sophie] = F.living('hero'), [foe] = F.living('enemy');
    F.phase = 'gap'; F.firstTry = F.intro = null;
    return { F, ash, sophie, foe };
  }
  function next(F, u) {
    for (const q of F.units) q.next = F.now + (q === u ? 1 : 20);
    F.events.length = 0;
    fightNextTurn(F);
    check(F.turn === u, 'Wrong fighter');
  }
  function finish(F) {
    const a = F.act, end = F.t + 30;
    check(a, 'Missing action');
    while (F.act === a && F.t < end) F.step();
    check(F.act !== a, 'Action timed out');
  }
  {
    const { F, ash, sophie, foe } = battle();
    const stun = () => fightAfflict(F, ash, 'stun', { by: foe });
    const first = stun();
    check(first && !stun() && ash.fx.stun === first, 'Stun refreshed while active');
    check(!unitStatuses(F, ash).some(s => s.id === 'stunGuard'), 'Duplicate recovery icon');
    next(F, ash);
    check(F.events.some(e => e.type === 'lost' && e.why === 'stun'), 'Expected the first skip');
    check(!fxHas(ash, 'stun') && !fxHelpless(ash) && !stun(), 'Stun still disabling or refreshed after skip');
    check(F.events.some(e => e.type === 'fxBlocked' && e.why === 'guard'), 'No resist feedback');
    check(unitStatuses(F, ash).some(s => s.id === 'stunGuard' && s.desc), 'Missing recovery icon');
    check(!fxBlocked(ash, 'frozen') && !fxBlocked(ash, 'paralyze'), 'Other effects blocked');
    next(F, sophie);
    check(F.choose({ cmd: 'brace' }), 'Ally could not brace');
    finish(F);
    check(!stun() && !fxBlocked(sophie, 'stun'), 'Guard shared with an ally');
    fightAfflict(F, ash, 'paralyze', { n: 1, by: foe });
    F.fxRng = () => 0;
    next(F, ash);
    check(F.events.some(e => e.type === 'lost' && e.why === 'paralyze') && !stun(), 'Another skip spent protection');
    next(F, ash);
    check(F.phase === 'menu' && !stun(), 'Opening the menu spent protection');
    check(F.choose({ cmd: 'brace' }) && !stun(), 'Lost protection before finishing');
    finish(F);
    check(!unitStatuses(F, ash).some(s => s.id === 'stunGuard') && stun(), 'Still protected after Brace');
    rows.push({ test: 'Stun, ally turn, Paralysis, normal action, Stun' });
  }
  {
    const { F, ash, foe } = battle();
    F.mods.cleanPage = 1;
    check(!fightAfflict(F, ash, 'stun', { by: foe }) && !fxBlocked(ash, 'stun'), 'Prevented Stun gave protection');
    check(fightAfflict(F, ash, 'stun', { by: foe }), 'First actual Stun blocked');
    fightCleanse(ash);
    check(!fxHas(ash, 'stun') && fxBlocked(ash, 'stun') === 'guard', 'Cleanse spent protection');
    next(F, ash);
    check(F.choose({ cmd: 'brace' }), 'No action');
    F.act.free = true;
    finish(F);
    check(fxBlocked(ash, 'stun') === 'guard', 'Free move spent protection');
    rows.push({ test: 'prevention, cleansing and free actions' });
  }
  {
    const { F, sophie, foe } = battle({ bench: [{ kind: 'archer', hpMax: 50000 }] });
    const tess = F.bench[0];
    fightAfflict(F, sophie, 'stun', { by: foe });
    next(F, sophie);
    next(F, sophie);
    check(fightSwap(F, sophie, tess), 'Could not swap');
    check(fxBlocked(sophie, 'stun') === 'guard' && !fxBlocked(tess, 'stun'), 'Guard followed the slot');
    rows.push({ test: 'protection stays with the benched hero' });
  }
  {
    const { F, ash, foe } = battle({ offers: true, ofrId: 'chair' });
    fightAfflict(F, ash, 'stun', { by: foe });
    fightCleanse(ash);
    next(F, ash);
    check(ofrTake(F) && F.phase === 'gap' && !fxBlocked(ash, 'stun'), 'Taking the Chair should spend protection');
    rows.push({ test: 'Chair spends the turn without an attack' });
  }
  {
    const { F, ash, foe } = battle();
    next(F, ash);
    check(F.choose({ cmd: 'brace' }), 'Could not start action');
    check(fightAfflict(F, ash, 'stun', { by: foe }), 'Mid-action Stun failed');
    finish(F);
    next(F, ash);
    check(fxBlocked(ash, 'stun') === 'guard', 'Current action consumed a new guard');
    check(fightAfflict(F, foe, 'stun', { by: ash }) && !fxBlocked(foe, 'stun'), 'Ordinary enemy gained Stun Guard');
    foe.bossy = true;
    check(fightAfflict(F, foe, 'stun', { by: ash }) && foe.lockGuard === 3 &&
      fxBlocked(foe, 'frozen') === 'guard', 'Changed boss protection');
    rows.push({ test: 'mid-action Stun and enemy rules' });
  }
  return rows;
}
