// node tools/audit.js tools/audit/first-feedback.js "" 1
// Pass {"shots":true} as the last argument to inspect the settled HUD as well.
async (S, N, A) => {
  if (S) return [];
  const out = [], hud = FirstFeedback;
  const check = (ok, what) => { if (!ok) throw new Error(what); };
  function show(name, dt = 0.35) {
    if (!A.shots) return;
    for (let i = 0; i < 3; i++) {
      App.uiT += dt; App.wall += dt; App.F.t += dt;
      uikitFrameStart(); View.update(App.F.t); render(App.F.t); uikitFrameEnd();
    }
    out.push(AU.shot('first-' + name, 0, 0.5));
  }
  function start(act, kinds, party, kind = 'fight', boons = []) {
    AU.run({ act, lv: act === 2 ? 5 : 3, party, boons });
    const F = AU.start({ name: 'The Road', kinds }, kind);
    F.intro = null; F.t = 40; F.phase = 'menu'; F.turn = F.living('hero')[0];
    F.units.forEach((u, i) => { u.next = i; });
    Menu.mode = 'main'; Menu.row = Menu.skillRow = Menu.tIndex = 0;
    return F;
  }
  function aim(id, u) {
    Menu.mode = 'target'; Menu.pick = { move: MOVES[id], id, choice: { cmd: 'skill', id } };
    Menu.tIndex = Menu.foes().indexOf(u);
    check(Menu.tIndex >= 0 && Menu.targetId() === u.id, 'Cannot aim at ' + u.name);
  }
  let F = start(1, ['tusker'], []), me = F.turn, t = F.living('enemy')[0];
  const observe = () => focusPop(me, 0, 0, 0);
  const marked = id => MENU2.row(Menu.rows().find(r => r.id === id)).pip;
  observe();
  check(!marked('skills'), 'No highlight for starting Focus');
  Menu.mode = null; F.phase = 'act'; observe();
  me.focus++; observe(); F.phase = 'menu'; Menu.mode = 'main'; observe();
  check(marked('skills'), 'Skills should light up on crossing the cost');
  show('focus');
  Menu.mode = 'skills';
  check(marked('cinderWheel') && !marked('quickSlash'), 'Only newly affordable skills');
  check(Menu.previewDelay() === undefined, 'The strip must stay still before targeting');
  show('skills');
  aim('quickSlash', t);
  check(Menu.previewDelay() != null, 'Aimed skill previews the next turn');
  t.broken = true; t.skip = true; t.stag = t.stagMax;
  const order = [me, t, me, t];
  check(hud.skipped(F, order, 1) && !hud.skipped(F, order, 3), 'Strike out only the skipped turn');
  check(hud.broken(F) === 'BROKEN +50%', 'Default break bonus');
  show('break');
  t.skip = false;
  check(!hud.skipped(F, order, 1), 'The enemy can still be broken after its lost turn');
  F.phase = 'act'; Menu.mode = null; observe();
  F.phase = 'menu'; Menu.mode = 'main'; observe();
  check(!marked('skills'), 'Unused highlight clears after one decision');
  for (const act of [3, 4, 7]) { Run.s.act = act; check(!hud.active(F), 'Outside the opening acts'); }

  F = start(2, ['fogfang', 'stalker'], ['mage', 'duelist']);
  t = F.living('enemy').find(u => u.kind === 'fogfang');
  t.marks = 2; t.gold = 1; F.aff = { 'fogfang:fire': 'weak' };
  aim('risingEmber', t);
  check(hud.marks(F, t).includes('40% > 16%'), 'Golden Mark counts twice');
  show('marks');
  t.marks = 4;
  check(hud.marks(F, t).includes('PINNED'), 'Zero EVA');
  show('pinned');
  F = start(2, ['bearer'], ['mage', 'duelist'], 'boss');
  t = F.living('enemy')[0]; t.mem.phase = 3;
  F.aff = { 'bearer:fire': 'weak', 'bearer:frost': 'resist' };
  check(hud.affinity(F, t, 'fire') === 'resist' && hud.affinity(F, t, 'frost') === 'weak', 'Use the current phase');
  check(!hud.affinity(F, t, 'water'), 'Leave undiscovered affinities hidden');
  aim('risingEmber', t); show('phase');
  const h = F.units.find(q => q.kind === 'mage'), ice = fb2Encase(F, h);
  h.fx.encased = { n: 99 };
  check(hud.rescue(F, t).includes(h.name) && hud.captive(F, ice) === h, 'Show the ally inside the ice');
  aim('risingEmber', t); show('rescue');
  aim('risingEmber', ice); show('melt');
  aim('heroChain', ice); show('cut');
  // Help follows the input or a setback, never a second automatic pause.
  F = start(1, ['shellbeast'], ['mage'], 'boss');
  const mage = F.living('hero').find(u => u.kind === 'mage'), shell = F.living('enemy')[0];
  F.turn = mage; View.plateHit = 'shellbeast';
  Coach.file('mage');
  shell.mem.tide = 1;
  check(hud.plate(shell, MOVES.risingEmber).includes('Lowers'), 'Fire lowers mid tide');
  shell.mem.tide = 0;
  check(hud.plate(shell, MOVES.frostLance).includes('1 more'), 'Low tide increases Sunder');
  check(!hud.plate(shell, MOVES.risingEmber).includes('Lowers'), 'Tide cannot drop below low');
  shell.plates--; fightPlates(shell); Coach.update(F);
  check(!Coach.on && !Coach.tip, 'No interruption after solving the plates');
  shell.plates++; fightPlates(shell); Coach.update(F);
  check(!Coach.on && Coach.tip?.id === 'plates', 'Sophie speaks without pausing after a weapon hit');
  show('shell');
  check(Coach.takeTip() && Coach.on.pages.length === COACH.plates.pages.length, 'Full lesson by request');
  Coach.finish();
  aim('frostLance', shell); show('dry');
  F = start(1, ['duskwing'], []);
  const enemy = F.living('enemy')[0];
  const flurry = () => ({ type: 'actEnd', act: { actor: enemy, blows: Array.from({ length: 3 }, () => ({ input: 'guard', grade: 'miss' })) } });
  F.events = [flurry()]; Coach.update(F);
  check(!Coach.tip, 'One flurry is one mistake');
  F.events = [flurry()]; Coach.update(F);
  check(Coach.tip?.id === 'grades', 'Two missed attacks earn one reminder'); show('guard');
  F.phase = 'act'; Coach.drawTip();
  check(!Coach.tip && !Coach.on, 'Never carry a hint into an action');
  F = start(1, ['tusker'], []);
  F.events = [{ type: 'act', act: { actor: F.turn, move: MOVES.quickSlash, id: 'quickSlash' } }];
  Coach.update(F);
  check(coachTaught('skills') && !Coach.tip, 'Already spending Focus');
  F = start(2, ['stalker'], ['mage', 'duelist']);
  App.auto = true;
  check(!Coach.owed(F), 'No automatic hold for Simon');
  App.auto = false;
  Coach.update(F);
  check(!Coach.tip, 'Leave room for a new fighter');
  F.turn = F.living('hero').find(u => u.kind === 'duelist');
  Coach.update(F);
  check(Coach.tip?.id === 'duelist' && !Coach.on, 'Optional sweep help at Simon’s first live turn');
  show('sweep');
  Coach.takeTip(); show('reference'); Coach.finish();
  // Wait through the solo duel and through any number of offers the player passed.
  Bank.story.rival1 = 'lost';
  F = start(2, ['rival'], []);
  Coach.update(F);
  check(!Coach.on && !Coach.tip, 'No absent speakers in the duel');
  const help = (id, speakers) => {
    Coach.update(F);
    check(!Coach.on && Coach.tip?.id === id, 'Optional ' + id);
    const turn = F.turn;
    show(id);
    check(Coach.takeTip() && Coach.on?.id === id, 'Open ' + id);
    for (const [i, who] of speakers.entries()) {
      const page = Coach.page();
      check((page.who || COACH[id].who) === who, 'Expected ' + who);
      Coach.on.t0 = App.wall - 10;
      show(id + '-' + i);
      Coach.key('Space');
    }
    check(!Coach.on && F.turn === turn && F.phase === 'menu', 'Return to the same turn');
    check(GLOSS['lesson.' + id].when(), 'Can revisit ' + id);
  };
  for (const cards of [[], ['teamSpirit']]) {
    F = start(2, ['stalker'], ['mage', 'duelist'], 'fight', cards);
    Coach.update(F);
    check(!Coach.tip && !coachTaught('followUp') && !fuOpenIn(Run.s), 'No trigger, no follow-up lesson');
  }
  F = start(2, ['stalker'], ['mage', 'duelist'], 'fight', ['secondBlade@duelist']);
  const simon = F.living('hero').find(u => u.kind === 'duelist');
  simon.down = true;
  Coach.update(F);
  check(!Coach.tip && !coachTaught('followUp'), 'Wait for Simon to rejoin the fight');
  simon.down = false;
  help('followUp', ['duelist', 'mage']);
  check(GLOSS.followUp.when(), 'Follow-up rules available');
  F = start(2, ['stalker'], ['mage', 'duelist']);
  Coach.update(F);
  check(!Coach.tip && !fuOpenIn(Run.s), 'No repeat or granted attack');
  for (const [boon, prefix] of [['secondBlade@duelist', '3 Marks'], ['looseMagic@mage', 'Echo'], ['fanFlames@hero', 'Burn'], ['everyoneIn', 'Break']]) {
    F = start(2, ['stalker'], ['mage', 'duelist'], 'fight', [boon]);
    delete Bank.story['taught.followUp'];
    Coach.update(F);
    check(Coach.tip?.hint.startsWith(prefix), 'Use the trigger the player took');
    show(boonId(boon));
    F.phase = 'act'; Coach.drawTip();
  }
  delete Bank.story['taught.followUp'];
  F = start(3, ['tusker', 'tusker'], ['mage', 'duelist', 'archer', 'healer'], 'fight', ['openShot@archer']);
  App.auto = true;
  Coach.update(F);
  check(!Coach.tip && !Coach.owed(F), 'No automatic interruption');
  App.auto = false;
  help('swap', ['archer', 'healer']);
  check(!coachTaught('followUp'), 'A real swap takes priority over a late trigger');
  F = start(3, ['tusker'], ['mage', 'duelist', 'archer', 'healer'], 'fight', ['answerLight@healer']);
  Coach.update(F);
  check(!Coach.tip && !coachTaught('followUp'), 'Celestia cannot follow from the bench');
  F = start(3, ['tusker'], ['mage', 'duelist', 'archer', 'healer'], 'fight', ['openShot@archer']);
  Coach.update(F);
  check(Coach.tip?.id === 'followUp' && Coach.tip.hint.includes('Tess'), 'Tess can fire from reserve');
  F.phase = 'act'; Coach.drawTip();
  for (const kind of ['archer', 'healer']) {
    F = start(3, ['tusker'], [kind, 'mage', 'duelist']);
    F.turn = F.living('hero').find(u => u.kind === kind);
    Coach.update(F);
    check(!Coach.on && Coach.tip?.id === kind, 'Optional first turn for ' + kind);
    show(kind);
    F.phase = 'act'; Coach.drawTip();
    check(!Coach.tip && !Coach.on, 'Clears with the decision');
  }
  // The first offer explains the price before committing to the boon. A real hit
  // from reserve names the source, even when the shot is also a critical hit.
  F = start(3, ['tusker'], ['mage', 'duelist', 'archer', 'healer']);
  const tess = F.bench.find(u => u.kind === 'archer'), tusker = F.living('enemy')[0];
  F.mods.fuSure = 1;
  tess.st.crit = 0;
  for (const crit of [false, true]) {
    tusker.broken = crit;
    const shot = followHit(F, 'openShot', tess, tusker, { str: 1 }, 0);
    check(shot.dmg > 0, 'A bench shot must deal damage');
    View.update(F.t);
    check(View.nums.some(q => q.spec.tag === (crit ? 'BENCH CRIT' : 'BENCH FOLLOW-UP')), 'Show that Tess fired from reserve');
    show(crit ? 'bench-crit' : 'bench', 0.13);
  }
  const boon = 'secondBlade@duelist';
  check(RunUI.boonRow({ boon }, 380).text.includes('No turn or Focus'), 'Explain a follow-up before taking it');
  Run.gain(boon);
  check(!RunUI.boonRow({ boon: 'openShot@archer' }, 380).text.includes('No turn or Focus'), 'No repeated explanation once equipped');
  out.push('Opening combat feedback passed');
  return out;
}
