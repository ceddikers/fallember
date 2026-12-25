'use strict';
// node tools/skill-boons-check.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = vm.createContext({ assert: require('node:assert/strict'), console });
for (const f of ['core', 'engine', 'moves', 'party-moves', 'arts', 'items', 'gear', 'run', 'comein']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
}
vm.runInContext(`{
  Run.s = { gear: [], party: [], boons: ['changingTides', 'improvisation', 'repeatPerformance', 'passingTorch'] };
  const all = Run.mods(), quick = 'quickSlash', rise = 'risingEmber', fire = 'heartfire';
  const solo = mods => {
    const F = makeFight(FIGHTS.golem, { seed: 11, mods });
    F.phase = 'menu'; F.turn = F.units[0];
    const t = F.living('enemy')[0]; t.hpMax = t.hp = 100000; t.next = 999;
    return F;
  };
  function menu(F) {
    const until = F.t + 12;
    while (F.t < until && F.phase !== 'menu' && !F.over) F.step();
    assert.equal(F.phase, 'menu');
  }
  function play(F, move, refill = true, skip = -1) {
    const u = F.turn;
    if (refill) u.focus = 6;
    assert.ok(F.choose({ cmd: 'skill', move, target: F.living('enemy')[0].id }));
    const a = F.act;
    for (const b of a.blows) if (b.input !== 'auto' && b.i !== skip) F.press(fightWants(b), b.L);
    menu(F);
    return a;
  }
  const F = solo(all), H = F.turn;
  const control = solo({});
  for (const [id, pct] of [[quick,0],[quick,10],[quick,20],[quick,30],[quick,30],[rise,15],[quick,15],[fire,15]]) {
    const before = F.stats.dealt, base = control.stats.dealt;
    const a = play(F, id); play(control, id);
    assert.equal(Math.round((a.skillBonus || 0) * 100), pct);
    assert.ok(Math.abs((F.stats.dealt - before) - (control.stats.dealt - base) * (1 + pct / 100)) <= a.blows.length + 1);
  }
  assert.equal(H.focus, 5);
  assert.equal(F.events.filter(e => e.key === 'improvFocus').length, 1);
  play(F, quick); play(F, rise);
  assert.equal(H.focus, 4); // no overlapping sets
  assert.ok(F.choose({ cmd: 'brace' })); menu(F);
  assert.equal(play(F, rise).skillBonus, undefined);
  assert.ok(F.choose({ cmd: 'attack', target: 1 })); menu(F);
  assert.equal(play(F, quick).skillBonus, undefined);
  for (const lv of [0, TEMPER_MAX]) {
    const D = solo(gearFx(GEAR.gamblersDie, lv));
    play(D, rise, false);
    assert.equal(D.turn.focus, 1);
    assert.equal(D.choose({ cmd: 'skill', move: rise, target: 1 }), false);
    play(D, quick, false);
    assert.equal(D.turn.focus, 1);
    play(D, rise, true, 0); // missing the opener cuts the second hit
    assert.equal(D.turn.focus, lv ? 4 : 3);
    play(D, rise, true, 1);
    assert.equal(D.turn.focus, lv ? 5 : 4);
  }
  const def = withParty(FIGHTS.golem, [{ kind: 'mage' }], [{ kind: 'duelist' }]);
  const S = makeFight({ ...def, swapHit: true }, { seed: 2, mods: all });
  const out = S.units[1], inn = S.bench[0];
  S.phase = 'menu'; S.turn = out;
  S.living('enemy')[0].next = 999;
  assert.ok(!S.swap(S.units[0], inn)); assert.ok(!inn.torchReady);
  assert.ok(S.swap(out, inn)); menu(S);
  assert.equal(S.turn, inn);
  assert.equal(inn.skillRun, undefined);
  const one = KITS.duelist.skills.find(id => MOVES[id].cost === 1 && MOVES[id].markBuild);
  const cmd = { cmd: 'skill', move: one, target: S.living('enemy')[0].id };
  inn.focus = 0;
  inn.mods.freeSkill = 1;
  assert.equal(S.costOf(MOVES[one], inn, false, true), 0);
  assert.equal(S.costOf(MOVES[one]), 0);
  inn.mods.freeSkill = 0;
  assert.equal(S.costOf(MOVES[one]), 0);
  assert.equal(S.costOf(MOVES[one], inn, false, true), 1);
  assert.equal(S.costOf(MOVES[KITS.duelist.ult]), S.costOf(MOVES[KITS.duelist.ult], inn, false, true));
  assert.equal(S.costOf(MOVES[one], inn, true), 1);
  assert.ok(!S.choose({ ...cmd, target: 0 }));
  assert.equal(inn.torchReady, 1);
  assert.ok(S.choose(cmd));
  assert.equal(inn.torchReady, 0);
  assert.equal(S.costOf(MOVES[one], inn), 1);
  assert.ok(!out.skillRun && !S.units[0].skillRun);
  console.log('Skill bonuses, resets, damage, Focus refunds and swap discount passed.');
}`, ctx);

