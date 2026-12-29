'use strict';
// node tools/lineup-check.js
// Exercise the actual party order, reward filters and timed swap hits without a browser.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = vm.createContext({
  assert: require('node:assert/strict'), console,
  actNo: () => 2, actOf: () => ({ name: 'Test' }),
  UIA: { now: () => 1 }, Sfx: { play() {} },
  App: { wall: 5 }, ACT_KEYS: new Set(['Space']), DODGE_KEYS: new Set(['ShiftLeft']),
});
for (const f of ['core', 'engine', 'moves', 'party-moves', 'arts', 'items', 'gear', 'run', 'stophub', 'comein']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
}
vm.runInContext(`{
  const roster = ROSTER.map((kind, i) => ({ kind, gear: [], hp: 50 + i, hpMax: 100, od: 20 + i }));
  const s = Run.s = { hp: 100, hpMax: 100, gear: [], party: [], boons: [], pack: {}, r: makeRng(7) };
  RunUI.mode = 'rest'; RunUI.t0 = 0;
  for (let n = 0; n <= roster.length; n++) {
    s.party = roster.slice(0, n);
    const hasBench = n > PARTY_MAX;
    for (const between of [false, true]) {
      s.actCamp = between;
      const tiles = RunUI.tiles(), i = tiles.findIndex(t => t.id === 'lineup');
      assert.equal(i >= 0, hasBench);
      if (!hasBench) continue;
      RunUI.sel = i;
      RunUI.key('Space');
      RunUI.key('Space');
      RunUI.key('ShiftLeft');
      assert.deepEqual(s.party, roster.slice(0, n));
      RunUI.key('Space');
      RunUI.key('Space');
      assert.equal(s.party[0], roster[2]);
      assert.equal(s.party[2], roster[0]);
      assert.equal(Run.field()[1], roster[2].kind);
      RunUI.key('ShiftLeft');
      assert.equal(RunUI.lineup, null);
      s.party = roster.slice(0, n);
    }
    for (const id of ['safeLanding', 'openSeam', 'passingTorch']) {
      const taken = Object.keys(BOONS).filter(k => k !== id);
      assert.equal(Run.draw(null, BOONS[id].tier === 2, taken), hasBench ? id : null);
    }
    for (const id of ['rallyCoat', 'dawnChime', 'tempoDial', 'partingMantle']) {
      const have = Object.fromEntries(Object.keys(GEAR).filter(k => k !== id).map(k => [k, true]));
      assert.equal(relicPick(0, have), hasBench ? id : null);
    }
  }
  const pool = ['rallyCoat', 'tempoDial', 'partingMantle'];
  for (const run of [null, ['hero']]) {
    const rolls = [0.125, 0.375, 0.625, 0.875].map(x => relicRoll(x, pool, run));
    assert.deepEqual(rolls, ['rallyCoat', 'rallyCoat', 'tempoDial', 'partingMantle']);
  }
  s.boons = ['safeLanding', 'openSeam'];
  let cases = 0;
  const baseFocus = {};
  for (const rare of [false, true]) for (const lv of [0, TEMPER_MAX]) {
    roster[3].gear = rare ? [{ id: 'tempoDial', lv }, { id: 'partingMantle', lv }] : [];
    s.gear = [{ id: 'rallyCoat', lv }, { id: 'dawnChime', lv }];
    for (const kind of ROSTER) for (const acting of [true, false]) {
      const partner = kind === 'mage' ? 'archer' : 'mage';
      const def = withParty(FIGHTS.golem, [{ kind: partner }], [{ kind }]);
      const F = makeFight({ ...def, swapHit: true }, { seed: 1, mods: Run.mods(), od: true });
      const [hero, out] = F.units, inn = F.bench[0];
      F.phase = 'menu'; F.turn = acting ? out : hero; hero.focus = 1;
      assert.ok(F.swap(out, inn));
      const a = F.act;
      assert.equal(fightPresses(a).length, 0);          // (2026-12-29: swap attacks need no press, and always count as clean)
      while (F.t < 8 && F.phase !== 'menu' && !F.over) F.step();
      const clean = true;
      assert.ok(a.blows.every(b => b.grade === 'clean'));
      assert.equal(F.turn, acting ? inn : hero);
      assert.equal(F.canSwap(), false);
      assert.equal(ciReady(F), false);
      assert.equal(ciLeft(F), rare && clean ? 2 : 3);
      const key = [lv, kind, acting].join('/');
      if (!rare) baseFocus[key] = inn.focus;
      else assert.equal(inn.focus, baseFocus[key] + (lv && clean ? 1 : 0));
      assert.equal(hero.ward?.n || 0, rare ? Math.ceil(out.hpMax * (lv ? 0.09 : 0.06)) : 0);
      assert.equal(inn.ward?.n || 0, clean ? Math.ceil(inn.hpMax * 0.1) : 0);
      assert.equal(a.target.fx?.vuln?.n || 0, clean ? 1 : 0);
      assert.equal(hero.focus, 1 + (clean ? lv ? 2 : 1 : 0));
      assert.equal(inn.od, clean ? lv ? 25 : 15 : 0);
      const pops = F.events.filter(e => e.type === 'boon' && e.key.startsWith('entry'));
      assert.equal(pops.length, clean ? (rare ? 5 : 4) : 0);
      cases++;
    }
  }
  // Play an entry, a plain swap while recharging and another entry in the same fight.
  const def = withParty(FIGHTS.golem, [{ kind: 'archer' }, { kind: 'mage' }], [{ kind: 'duelist' }]);
  const F = makeFight({ ...def, swapHit: true }, { seed: 1, mods: Run.mods() });
  const [hero, out, other] = F.units, inn = F.bench[0];
  const menu = () => {
    const until = F.t + 12;
    while (F.t < until && F.phase !== 'menu' && !F.over) F.step();
    assert.equal(F.phase, 'menu');
  };
  const next = () => { assert.ok(F.choose({ cmd: 'brace' })); menu(); };
  F.phase = 'menu'; F.turn = hero;
  F.living('enemy')[0].next = 999;
  other.ward = { n: 999, max: 999, by: -9 };
  assert.ok(!F.swap(hero, inn));
  assert.ok(!hero.ward);
  assert.ok(F.swap(out, inn));
  assert.equal(other.ward.n, 999);
  assert.ok(hero.ward && !inn.ward);
  menu();
  assert.equal(ciLeft(F), 2);
  next();
  assert.equal(ciLeft(F), 1);
  hero.ward = other.ward = null;
  assert.ok(F.swap(inn, out));
  assert.ok(hero.ward && other.ward);
  menu();
  assert.equal(ciLeft(F), 1);
  next();
  assert.ok(ciReady(F));
  hero.ward = other.ward = null;
  assert.ok(F.swap(out, inn));
  assert.equal(F.act.comeIn, 'swap');
  assert.ok(!hero.ward && !other.ward);
  menu();
  assert.equal(ciLeft(F), 2);
  for (const left of [1, 0]) { next(); assert.equal(ciLeft(F), left); }
  assert.ok(ciReady(F));
  // A second menu on Sophie's turn must not speed up the swap attack.
  const G = makeFight({ ...def, swapHit: true }, { seed: 4 });
  const [ash, tess, sophie, foe] = G.units;
  ash.next = 0; sophie.next = 0.1; tess.next = 1; foe.next = 999;
  sophie.mods.upDouble = 1; sophie.focus = 9;
  const reachMenu = () => {
    while (!G.over && G.t < 30 && G.phase !== 'menu') G.step();
    assert.equal(G.phase, 'menu');
  };
  reachMenu();
  assert.ok(G.swap(tess, G.bench[0]));
  reachMenu();
  assert.ok(G.choose({ cmd: 'brace' }));
  reachMenu();
  assert.equal(G.turn, sophie);
  assert.equal(ciLeft(G), 2);
  const turn = G.stats.turns;
  assert.ok(G.choose({ cmd: 'skill', move: 'frostLance', target: foe.id }));
  reachMenu();
  assert.equal(G.turn, sophie);
  assert.equal(G.stats.turns, turn);
  assert.equal(ciLeft(G), 2);
  assert.ok(G.choose({ cmd: 'brace' }));
  reachMenu();
  assert.equal(ciLeft(G), 1);
  console.log('Camp lineup, reward filters and ' + cases + ' entry attacks passed.');
}`, ctx);
