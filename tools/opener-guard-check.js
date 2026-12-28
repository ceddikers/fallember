'use strict';
// node tools/opener-guard-check.js. Exercise the prepared hit and the guard
// resolver together, including the encounter and three-fighter multipliers.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..');
const ctx = vm.createContext({ assert: require('node:assert/strict'), console, ART: new Proxy({}, { get: () => ({}) }) });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const foes = Array.from(html.matchAll(/src="js\/(foes\/[^"]+-moves)\.js/g), m => m[1]);
for (const name of ['core', 'engine', 'moves', 'shellbeast-moves', ...foes, 'party-moves', 'arts',
                    'items', 'gear', 'weapons', 'levels', 'run', 'acts', 'area5', 'area6']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', name + '.js'), 'utf8'), ctx, { filename: name + '.js' });
}
vm.runInContext(`{
  let n = 0;
  for (const [act, kind, id] of [[13, 'walrus', 'wlrFlop'], [14, 'longshort', 'lshSalute'], [16, 'flock', 'murSpear']]) {
    const s = { act }, area = areaOf(s), lv = lvPar(actNo(s), area);
    // Ordinary armour at this act, as in tools/seabal.js. No defensive boons.
    const gear = 0.92 + 0.08 * (act - 13);
    const member = k => ({
      kind: k, hpMax: KITS[k].hp + lvAvgGain(k, 'hp', lv) + Math.round(290 * gear),
      stats: { def: KITS[k].stats.def + lvAvgGain(k, 'def', lv) + Math.round(24 * gear) }
    });
    for (const pool of ['early', 'late']) {
      const rows = actPool(s, pool).filter(e => e.kinds.includes(kind));
      assert.ok(rows.length, kind + ' in ' + pool);
      for (const enc of rows) for (const target of ['hero', 'mage', 'duelist', 'archer', 'healer']) {
        const label = enc.name + ' vs ' + target;
        for (const [grade, roll] of [['good', 1], ['clean', 1], ['miss', 0]]) {
          const enemies = placeEnemies(enc.kinds).map(e => runEnemy(e, enc, 'fight', s, enc.scale));
          const party = target === 'hero' || target === 'mage' ? ['mage', 'duelist'] : [target, 'mage'];
          const def = withParty({ area, act: actNo(s), heroes: [{ ...member('hero'), x: 232, y: FIGHT_Y }], enemies }, party.map(member), []);
          const F = makeFight(def, { seed: 3 }), u = F.units.find(q => q.kind === kind), h = F.units.find(q => q.kind === target);
          F.spreadRng = () => roll;
          assert.equal(KITS[kind].ai(F, u), id, label);
          fightStart(F, u, id, h);
          const a = F.act, b = a.blows[0];
          assert.equal(a.blows.length, 1);
          b.grade = grade;
          b.key = 'act';
          F.t = b.L;
          fightResolve(F, a, b);
          if (grade === 'clean') assert.equal(h.hp, h.hpMax, label);
          // A high-roll good block must leave health beyond the 1 HP safeguard.
          if (grade === 'good') assert.ok(h.hp > 0.05 * h.hpMax && h.hp < h.hpMax, label);
          if (grade === 'miss') assert.ok(h.hp < 0.3 * h.hpMax, label);
          n++;
        }
      }
    }
  }
  console.log(n + ' solo and paired opener checks passed.');
}`, ctx);
