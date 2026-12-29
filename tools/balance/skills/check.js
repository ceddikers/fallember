'use strict';
// Recompute the comparisons in docs/balance/skills/README.md from compact results.
const assert = require('node:assert/strict');
const skills = require('../../../docs/balance/skills/skills.json');
const crew = require('../../../docs/balance/skills/crew.json');
const pairs = require('../../../docs/balance/skills/warrior.json');
const catalog = Object.fromEntries(skills.map(s => [s.id, s]));
assert.equal(skills.length, new Set(skills.map(s => s.id)).size);
for (const s of skills) {
  assert(s.tests >= s.n40 + s.n85 + 2 * s.n65 + 10);
  assert(s.recovery > 0 && s.focus >= 0 && s.resonance >= 0 && s.rings >= 0);
  assert(s.charge >= 0 && s.charge <= 100 && s.bossPush <= 0.3 && s.preparedBossPush <= 0.3);
  assert(s.effects && s.clean >= 0 && s.id && s.character && s.skill);
}
for (const x of crew.filter(x => x.size === 2)) assert.equal(x.live, catalog[x.id].clean);
const totals = (rows, field, arm) => rows.reduce((n,r) => n + (arm ? r[arm][field] : r[field]), 0);
console.log(skills.length, 'commands,', totals(skills,'tests'), 'actions,', totals(skills,'forecasts'), 'matched forecasts');
const profiles = [];
for (const level of [30,50]) for (const targets of [1,3]) {
  const group = crew.filter(x => x.level === level && x.targets === targets && x.size >= 3);
  assert.equal(group.length, 11);
  const five = group.find(x => x.size === 5);
  if (level === 50) assert.equal(five.live, targets === 1 ? catalog.allOfUs.clean : catalog.allOfUs.three);
  for (const size of [3,4]) {
    const from = group.filter(x => x.size === size);
    const edges = from.flatMap(a => group.filter(b => b.size === size + 1 &&
      a.crew.split('+').every(k => b.crew.split('+').includes(k))).map(b => [a,b]));
    assert.equal(edges.length, size === 3 ? 12 : 4);
    for (const key of ['live','trial','revised']) {
      const gaps = edges.map(([a,b]) => 100 * (b[key]/a[key]-1));
      profiles.push({level, targets, size, key, mean: Math.round(totals(from,key) / from.length),
        losses: gaps.filter(d => d < 0).length, worst: +Math.min(...gaps).toFixed(2), five: five[key]});
    }
  }
}
console.table(profiles);
const ids = new Set(), observations = [];
for (const row of pairs) {
  const id = [row.act,row.skill,row.seed].join('/');
  assert(!ids.has(id)); ids.add(id);
  for (const arm of ['live','cap']) {
    const s = row[arm];
    assert(s.chains <= s.cast && s.capped <= s.cast && s.gain >= 0);
    assert([0,1].includes(s.won) && s.turns > 0 && s.seconds > 0);
  }
}
for (const skill of [0.65, 1, 'all']) for (const act of [12,15,17,18,'all']) {
  const subset = pairs.filter(x => (act === 'all' || act === x.act) && (skill === 'all' || skill === x.skill));
  assert(subset.length > 0);
  const row = {skill, act, n: subset.length,
    lost: subset.filter(x => x.live.won > x.cap.won).length, gained: subset.filter(x => x.live.won < x.cap.won).length};
  for (const k of ['won','cast','chains','turns','foe','down','seconds'])
    row[k] = ['live','cap'].map(arm => totals(subset,k,arm)).join(' / ');
  observations.push(row);
}
console.table(observations);
