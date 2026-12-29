// node tools/follow-up-check.js. Run in memory, without loading a player save.
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const ctx = vm.createContext({ FX_KINDS: {}, assert: require('node:assert/strict'), console });
for (const name of ['core', 'engine', 'moves', 'items', 'gear', 'party-moves', 'arts', 'levels', 'upgrades', 'comein']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', name + '.js'), 'utf8'), ctx, { filename: name });
}
vm.runInContext('(' + check.toString() + ')()', ctx);

function check() {
  function setup(fallen = false, count = 1) {
    const party = withParty(FIGHTS.golem, [{ kind: 'duelist' }, { kind: 'mage' }], [{ kind: 'healer' }, { kind: 'archer' }]);
    const enemies = Array.from({ length: count }, (_, i) => ({ ...party.enemies[0], x: 430 + i * 68, hpMax: 8000, stagMax: 1 }));
    const F = makeFight({ ...party, enemies, comeIn: fallen, swapHit: !fallen }, { seed: 7, mods: { fuTwice: 1 } });
    const [ash, simon, sophie] = F.living('hero'), [celestia, tess] = F.bench, [target, other] = F.living('enemy');
    tess.mods.fuOpen = tess.mods.fuEye = 1;
    tess.st.crit = 75;
    F.lastAct = { actor: target, target: ash, move: {} };
    upActEnd(F);
    assert.equal(F.fuFirst, true);
    return { F, ash, simon, sophie, celestia, tess, target, other };
  }
  const hits = F => F.events.filter(e => e.type === 'follow');

  // Real timed entry hits. Even breaking a foe cannot spend a follow-up or
  // make Tess draw early, including when a fallen companion is replaced.
  for (const fallen of [false, true]) {
    const { F, ash, simon, sophie, celestia, tess, target } = setup(fallen);
    F.mods.fuAll = 1;
    simon.mods.upCut = 6;
    F.turn = ash; F.phase = 'menu';
    if (fallen) {
      sophie.hp = 0; sophie.down = true;
      tess.hp = 10;
      ciFallen(F);
      assert(fightTurnFx(F));
    } else assert(fightSwap(F, sophie, celestia));
    const a = F.act, bot = botMake(F, { seed: 17, skill: 1, only: { cmd: 'attack' } });
    assert.equal(a.actor, celestia);
    assert.equal(a.comeIn, fallen ? 'fell' : 'swap');
    while (F.act === a && !a.done && F.t < 10) { botStep(bot); F.step(); }
    assert(a.done && F.act === a && target.hp < target.hpMax && target.broken);
    assert.equal(tess.eyeLuck, undefined);
    // Even a guaranteed critical-hit trigger must not prepare an arrow.
    a.upCrit = new Set([target]);
    assert.equal(fuShotAt(F, a), null);
    while (F.act === a && F.t < 12) F.step();
    assert(F.act !== a);
    assert.equal(F.upBroken, null);
    assert.equal(hits(F).length, 0);
    assert.equal(F.fuFirst, true);
  }

  // Stage the end of an ordinary attack. The first follow-up owns Double Up,
  // even when Simon has several targets or another fighter is waiting.
  for (const mode of ['blade', 'cut', 'two', 'kill', 'split', 'finish']) {
    const { F, ash, simon, tess, target, other } = setup(false, ['two', 'kill', 'split'].includes(mode) ? 2 : 1);
    const cut = mode !== 'blade';
    simon.mods.fuBlade = 2;
    if (cut) simon.mods.upCut = 6;
    target.marks = cut ? 0 : 3;
    const foes = F.living('enemy');
    if (mode === 'kill' || mode === 'split') target.hp = 1;
    if (mode === 'finish') target.hp = 700;
    const a = F.lastAct = { actor: ash, target, move: {}, upHit: new Set(foes), upCrit: new Set([other || target]) };
    // In a split attack only the first foe breaks. The other draws Tess.
    for (const t of mode === 'split' ? [target] : foes) { t.broken = true; upBroke(F, t, ash); }
    const shot = fuShotAt(F, a);
    const next = simon.next, focus = simon.focus;
    upActEnd(F);
    const events = hits(F), first = events[0], extra = events.filter(e => e.again);
    assert.equal(first.id, cut ? 'cutIn' : 'secondBlade');
    assert.equal(first.unit, target);
    assert.equal(F.fuFirst, false);
    assert.equal(extra.length, first.killed ? 0 : 1);
    if (extra.length) {
      assert.equal(extra[0].from, simon);
      assert.equal(extra[0].unit, target);
      assert.equal(extra[0].id, first.id);
      assert(extra[0].at > first.at);
    }
    if (cut && !first.killed) assert.equal(target.gold, 1);
    if (other && mode !== 'split') {
      assert.deepEqual(first.path, foes);
      assert.equal(other.gold, 1);
      const hop = events.find(e => e.unit === other && e.from === simon);
      assert.equal(hop.link, 1);
      assert.equal(hop.at, FOLLOW.cutIn.link);
    }
    const arrows = events.filter(e => e.from === tess);
    if (mode === 'finish') {
      assert(extra[0].finale && target.down);
      assert.equal(F.fuWon, extra[0].at + FOLLOW.cutIn.hit);
      assert.equal(arrows.length, 0);
    } else {
      assert.equal(arrows.length, 1);
      assert.equal(arrows[0].at, shot.at);
      assert(arrows[0].bench);
    }
    assert.equal(simon.next, next);
    assert.equal(simon.focus, focus);
  }
  console.log('Swap and fallen entries, Double Up, Cut In paths, lethal hits and bench shots passed.');
}
