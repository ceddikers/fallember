// node tools/early-encounter-check.js [map count]. Pure in-memory runs.
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const ctx = vm.createContext({
  assert: require('node:assert/strict'), console, ART: new Proxy({}, { get: () => ({}) }),
  App: { area: 1 }, count: Number(process.argv[2]) || 8, uiStopCard() {},
  RoadEv: { begin() {} }, ROAD_EVENTS: { test: { title: 'Event' } }, roadPick: () => 'test',
  Cutscene: { play: (id, next) => next() },
});
const files = new Set(['core', 'engine', 'moves', 'items', 'gear', 'weapons', 'run', 'acts',
  'shellbeast-moves', 'party-moves', 'arts', 'act2', 'foes/stalker-moves',
  'foes/volley-moves', 'foes/ogre-moves', 'foes/acts-foes']);
for (const [, name] of read('index.html').matchAll(/src="js\/([^"?]+)\.js/g)) {
  if (files.has(name)) vm.runInContext(read('js/' + name + '.js'), ctx, { filename: name });
}
vm.runInContext('(' + check.toString() + ')()', ctx);

function check() {
  Bank.story = {};
  RunUI.open = () => {};
  const fights = [];
  Run.fight = enc => fights.push(enc.kinds.join());
  Run.join = kind => Run.s.party.push({ kind, hp: 100, hpMax: 100 });
  const first = Run.storyMap();
  assert.equal(first.nodes['1,2'].enc.kinds.join(), 'duskwing,duskwing');
  // Even a perfect opening attack leaves them time for the call and answer.
  for (const [index, id] of [[0, 'gore'], [1, 'dwFeathers']]) {
    Run.s = { act: 1, fights: index, party: [], boons: [] };
    const enemies = placeEnemies(first.nodes[index + ',2'].enc.kinds);
    const F = makeFight({ act: 1, area: 1, loneSoon: true, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies }, { seed: 17 });
    const bot = botMake(F, { seed: 17, skill: 1, only: { cmd: 'attack' } });
    while (!F.over && F.t < 30 && F.act?.actor.side !== 'enemy') { botStep(bot); F.step(); }
    assert.equal(F.act?.id, id);
    if (!index) assert.equal(F.act.blows.length, 1);
    else {
      const a = F.act;
      assert.ok(a.blows.length >= 3);
      for (const [i, b] of a.blows.entries()) {
        assert.equal(b.input, 'guard');
        assert.ok(Math.abs((b.L - a.blows[0].L) - (a.vol.sets[i] - a.vol.sets[0])) < 1e-6);
      }
    }
  }
  assert.equal(KITS.duskwing.ai({ living: () => Array(2) }, { mem: {} }), 'dwStorm');
  for (const choice of ['3,1', '3,3']) {
    const map = Run.storyMap();
    Run.s = { act: 1, map, n: 3, path: [] };
    Run.enter(map.nodes[choice]);
    const mixed = choice === '3,1' ? map.nodes[choice] : map.nodes['5,3'];
    assert.equal(RunUI.mayMeet(mixed).join(), 'tusker,duskwing');
    if (choice === '3,3') Run.enter(mixed);
    else assert.ok(!map.nodes['5,3'].enc);
    assert.equal(fights.pop(), 'tusker,duskwing');
    assert.equal(map.nodes['5,1'].type, 'elite');
    assert.equal(map.edges['4,2'].length, 2);
  }
  for (let seed = 1; seed <= count; seed++) {
    const s = Run.s = { act: 2, r: makeRng(seed), seed, party: [{ kind: 'mage' }] };
    const M = s.map = JSON.parse(JSON.stringify(actMap(s)));
    const reachable = new Set(Object.values(M.nodes).filter(n => n.row === 0).map(n => n.id));
    for (const id of reachable) {
      const n = M.nodes[id];
      if (n.type === 'boss') { assert.equal(n.row, M.rows - 1); continue; }
      assert.ok(M.edges[id].length);
      for (const to of M.edges[id]) {
        assert.equal(M.nodes[to].row, n.row + 1);
        reachable.add(to);
      }
    }
    assert.equal(reachable.size, Object.keys(M.nodes).length);
    assert.equal(M.nodes['1,2'].event, 'duelistMeet');
    assert.equal(M.nodes['2,2'].event, 'rivalDuel');
    const fork = M.edges['2,2'].map(id => M.nodes[id]);
    assert.ok(fork.length <= 4 && fork.length >= 2, seed);
    const fight = fork.find(n => n.enc?.kinds[0] === 'stalker');
    assert.ok(fight && fight.type === 'fight', seed);
    assert.equal(RunUI.mayMeet(fight).join(), 'stalker');
    assert.ok(KITS.stalker.stats.eva >= EVA_HIGH);
    for (const a of fork) for (const x of M.edges[a.id]) {
      assert.equal(M.nodes[x].row, a.row + 1);
      assert.ok(Math.abs(a.c - M.nodes[x].c) <= 1);
      for (const b of fork) for (const y of M.edges[b.id]) assert.ok((a.c - b.c) * (M.nodes[x].c - M.nodes[y].c) >= 0);
    }
    for (const choice of EVENTS.duelistMeet.choices) {
      s.party = [{ kind: 'mage' }]; s.path = []; s.n = 3;
      choice.act(s);
      assert.ok(s.party.some(p => p.kind === 'duelist'));
      Run.enter(fight);
      assert.equal(fights.pop(), 'stalker');
    }
  }
  Bank.story.metDuelist = true;
  const again = actMap({ act: 2, seed: 1, r: makeRng(1), party: [] });
  assert.equal(again.nodes['1,2'].event, 'duelistBack');
  assert.ok(!Object.values(again.nodes).some(n => n.enc));
  console.log('First Road, Duskwing volleys, both Simon choices and ' + count + ' Mistpine forks passed.');
}
