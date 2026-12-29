// node tools/audit.js tools/audit/whelp-timing.js "" 1 '{"shots":true}'
// Check the fully loaded move. The animation scripts run after the combat data.
async (S, N, A) => {
  if (N !== 1 || !window.__errs) throw Error('Run in one disposable audit tab');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  for (const [id, beats] of Object.entries({ ewBite: [0.62], ebBrand: [1.3, 2], ewFan: [1.5, 2.05, 2.6] })) {
    const problems = checkMove(id);
    check(!problems.length, id + ' ' + problems.join(', '));
    check(MOVES[id].blows.map(b => b.at).join() === beats.join(), id + ' guard beats moved');
  }
  const rows = [], growls = [];
  Sfx.wind = Sfx.play = id => { if (id === 'ewGrowl') growls.push(App.F.t); };
  function start(id, party = []) {
    AU.run({ area: 2, act: 3, lv: 12, party });
    const F = AU.start({ name: 'Ember Whelp', kinds: ['whelp'], calm: true }, 'fight');
    const ash = F.living('hero')[0], whelp = F.living('enemy')[0];
    F.intro = null; F.t = 2; F.n = Math.round(F.t / STEP);
    F.turn = whelp;
    View.reset(F); Fx.clear();
    fightStart(F, whelp, id, ash);
    return F;
  }
  // Short parties skip the middle flap and still get the tipping pose on the last hit.
  for (const party of [[], ['mage'], ['mage', 'duelist']]) {
    const a = start('ewFan', party).act, n = Math.max(2, party.length + 1);
    const land = actionKeys(a).filter(k => k.land);
    check(land.length === n && land[n - 1].pose === 'fnTip', 'Unexpected last flap');
    check(land.every((k, i) => k.t === a.blows[i].L), 'Wing Fan out of sync');
  }
  for (const guard of [true, false]) {
    const F = start('ewBite');
    const a = F.act, b = a.blows[0], keys = actionKeys(a);
    const land = keys.find(k => k.land);
    check(a.blows.length === 1 && b.input === 'guard' && Math.abs(b.L - a.t0 - 0.62) < 1e-8, 'Bite guard beat moved');
    check(land?.t === b.L && land.pose === 'ewBite', 'Jaws out of sync');
    check(keys.some(k => k.pose === 'reWhDrag' && k.t > b.L), 'Lost the follow-through');
    const marks = [0.1, 0.32, 0.62, 0.75, 0.92];
    growls.length = 0;
    if (guard) F.press('act', b.L);
    for (let i = 0; i < 180 && F.act === a; i++) {
      App.wall += STEP; App.uiT = App.wall;
      F.step(); View.update(F.t);
      if (A.shots && !guard && marks.length && F.t - a.t0 >= marks[0] - 1e-8) {
        uikitFrameStart(); render(F.t); uikitFrameEnd();
        rows.push(AU.shot('whelp-bite-' + Math.round(marks.shift() * 100), 0, 0.5));
      }
    }
    check(b.grade === (guard ? 'clean' : 'miss'), 'Unexpected bite grade ' + b.grade);
    check(growls.length === 1, 'Expected one growl, heard ' + growls.length);
    check(F.act !== a, 'Bite did not finish');
    rows.push({ at: MOVES.ewBite.blows[0].at, grade: b.grade, growls: growls.length });
  }
  return rows;
}
