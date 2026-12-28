// Run with node tools/drop-check.js. No browser, local storage or live save.
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const ctx = vm.createContext({
  console, assert: require('node:assert/strict'), ART: new Proxy({}, { get: () => ({}) }),
  D2R: Math.PI / 180, clbIcons() {}, cqClearK() {}, sfkGloss() {}, SFK_STAT: {}, R4_ST: [],
});
const scripts = [...read('index.html').matchAll(/src="js\/([^"?]+)\.js/g)].map(m => m[1]);
const names = new Set(['core', 'engine', 'moves', 'items', 'gear', 'weapons', 'weapons-ash',
  'run', 'acts', 'shellbeast-moves', 'party-moves', 'arts', 'area2', 'area3', 'area4', 'area5', 'area6',
  'comein', 'burnplace', 'itemicons', 'gear-ash', 'gear-trophies', 'area4-gear', 'area5-gear', 'hours-gear', 'area6-gear']);
const firstHook = scripts.indexOf('foes/shore-hooks');
for (const [index, name] of scripts.entries()) {
  const hook = index >= firstHook && name.endsWith('-hooks') && !name.startsWith('foes/ar-');
  if (!names.has(name) && !/^foes\/(?!ar-).*?-moves$/.test(name) && !hook) continue;
  const filename = 'js/' + name + '.js', source = read(filename);
  // The live enemy hooks also refer to palettes in drawing-only scripts.
  if (hook) {
    if (!/\b(?:DROPS_OF|sfkHook)\b/.test(source)) continue;
    for (const color of source.match(/\b[A-Z0-9]{3}_[A-Z0-9]+\b/g) || []) {
      if (!/^(FOE|SFK|TWN|BND|YGT)_/.test(color)) ctx[color] ??= [];
    }
  }
  vm.runInContext(source, ctx, { filename });
}
vm.runInContext('(' + check.toString() + ')()', ctx);

function check() {
  Bank.save = () => {};
  Bank.story = { cleared1: true, metMage: true };
  Run.s = { act: 10, party: ROSTER.map(kind => ({ kind })), pack: {} };
  const material = (kind, tier, dice, opts = {}) => {
    let i = 0;
    const result = dropRoll(() => dice[i++] ?? 0.999, kind, tier, { again: true, ...opts });
    assert.equal(i, 9, kind + ' changed seeded draw count');
    return Object.fromEntries(result);
  };

  // Earlier areas keep their own positional tables and bonus rules.
  assert.deepEqual(material('tusker', 'normal', [0.69, 0.15, 0.02]), { bristleHide: 1 });
  assert.deepEqual(material('jackal', 'normal', [0.89, 0.39, 0.14]), { singedPelt: 2, coalTooth: 1, emberEye: 1 });
  assert.deepEqual(material('lamptail', 'normal', [0.69, 0.24, 0.07]), { wireTail: 1, kiteSkin: 1, glassEye: 1 });
  assert.deepEqual(material('lampcrab', 'normal', [0.69, 0.25, 0.08]), { driftglass: 1 });
  assert.deepEqual(material('figurehead', 'elite', [0.99, 0.59, 0.2]), { driftglass: 2, saltIron: 1 });
  assert.deepEqual(material('pendulum', 'normal', [0.69, 0.54, 0.159], { broken: true, counters: 1 }),
    { raceRibbon: 1, holedStone: 1, starterBell: 1 });
  assert.equal(dropChance('tickman', 'weatherGlass'), 0.125);
  assert.equal(dropChance('pendulum', 'netCork'), 0.35);
  assert.equal(dropChance('pendulum', 'raceRibbon'), 0.35);
  assert.equal(dropChance('sundogs', 'morningSand'), 0.08);
  assert.equal(dropChance('gaterowan', 'beachAmber'), 0.08);
  assert.equal(dropChance('gatethorn', 'beachAmber'), 0.5);

  const foes = new Set(), parts = new Set();
  for (let act = 10; act <= 18; act++) {
    for (const group of ['early', 'late', 'elite', 'boss']) {
      const pool = ACTS[act].enc[group];
      assert.ok(pool.length, act + ' ' + group);
      for (const enc of pool) for (const kind of enc.kinds) {
        assert.ok(DROPS_OF[kind]?.length, kind + ' has no parts');
        if (foes.has(kind)) continue;
        foes.add(kind);
        const tier = dropTier(kind), counts = {};
        // A uniform grid for each marginal chance, including half-percentage
        // odds. Count hits, not quantities, for elites that drop two parts.
        for (let i = 0; i < 400; i++) {
          const x = (i + 0.5) / 400;
          const drops = material(kind, tier, [x, x, x]);
          for (const id of Object.keys(drops)) counts[id] = (counts[id] || 0) + 1;
        }
        assert.deepEqual(Object.keys(counts).sort(), dropsOfFoe(kind).sort(), kind);
        for (const id of DROPS_OF[kind]) {
          assert.ok(ITEMS[id], kind + ' unknown drop ' + id);
          assert.equal((counts[id] || 0) / 400, dropChance(kind, id), kind + ' ' + id);
          if (tier !== 'boss' || ITEMS[id].rar !== 1) assert.ok(counts[id], kind + ' missing ' + id);
          if (act >= 16 && counts[id]) parts.add(id);
        }
      }
    }
  }
  // A boss can drop its old extra part, a Rare and an Epic together. A
  // flawless kill doubles materials but still awards each relic just once.
  for (const [act, bonus, rare, epic, gifts] of [
    [13, 'whaleRope', 'seaSilver', 'oldHarpoon', ['ninthHarpoon', 'oldDoor']],
    [14, 'lanternPaper', 'tinMedal', 'hullOak', ['brittle', 'theCup']],
    [15, 'weatherGlass', 'clockSpring', 'lampBrass', ['theCrank']],
  ]) {
    Run.s.act = act;
    const kind = ACTS[act].enc.boss[0].kinds[0];
    let n = 0;
    const D = dropsFor(() => { n++; return 0.49; }, [{ kind }], 'boss', true, {});
    const pile = Object.fromEntries(D.items);
    assert.equal(n, 19);
    assert.equal(D.embers, 40);
    assert.equal(pile.bossTrophy, 1);
    for (const id of [bonus, rare, epic]) assert.equal(pile[id], 2, id);
    for (const id of gifts) assert.equal(pile['relic_' + id], 1, id);
    assert.equal(dropChance(kind, epic), 0.5);
    assert.equal(material(kind, 'boss', [0.99, 0.99, 0.5])[epic], undefined);
  }

  // Leave a shared Legendary and Rare, plus a higher-tier print restricted
  // to another area. Bosses must exhaust both shared prints, in that order.
  for (let area = 1; area <= 6; area++) {
    Run.s.act = area * 3;
    const away = area === 5 ? 'herdersEdge' : 'whalebone';
    const have = Object.fromEntries(Object.keys(GEAR).map(id => [id, true]));
    for (const id of ['heartbrand', 'tuskblade', away]) delete have[id];
    const prints = (again = false) => Object.keys(material('hester', 'boss', [], { have, again }))
      .filter(id => id.startsWith('bp_'));
    assert.deepEqual(prints(), ['bp_heartbrand'], 'Area ' + area + ' boss priority');
    assert.deepEqual(prints(true), [], 'No additional print on a flawless roll');
    assert.deepEqual(prints(), ['bp_tuskblade'], 'Area ' + area + ' Rare fallback');
    assert.deepEqual(prints(), [], 'Area ' + area + ' exhausted');
    assert.ok(!have[away]);
  }

  const inventory = {};
  for (const [common, second, rare, epic] of [
    ['netCork', 'raceRibbon', 'holedStone', 'starterBell'],
    ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    ['marramGrass', 'larkFeather', 'lightningGlass', 'morningSand'],
  ]) {
    for (const [id, to] of [[common, rare], [second, rare], [rare, epic], [epic, 'heartstone']]) {
      assert.ok(parts.has(id), id + ' never reaches the pack');
      inventory[id] = 3;
      assert.ok(IT_ART[IT_OWN[id][0]], id + ' icon');
      assert.equal(tradeOf(id), to);
      assert.equal(ITEMS[id].rar + 1, ITEMS[to].rar);
      assert.equal(fallKeepsAll(id), to === rare);
      assert.ok(itemInfo(id).includes(ITEMS[to].name));
      Bank.items = { [id]: 2 };
      assert.ok(Forge.trade(id));
      Bank.add(id);
      assert.equal(Forge.trade(id), null);
      assert.deepEqual(Bank.items, { [to]: 1 });
    }
  }
  for (const id of ['boarIvory', 'skyPiece', 'roomKey', 'lampBrass', 'heartstone']) assert.equal(tradeOf(id), null);
  // Load the serialized inventory in the isolated VM, without a save slot.
  Bank.items = inventory;
  const snapshot = JSON.stringify(Bank.data());
  globalThis.localStorage = { getItem: () => snapshot };
  Store.canWrite = false;
  Bank.items = {};
  Bank.load();
  assert.deepEqual(Bank.items, inventory);
  console.log('Drops verified for ' + foes.size + ' campaign foes in Acts 10–18, 12 trades, 5 boss relics, boss blueprints in all 6 areas and earlier drop tables.');
}
