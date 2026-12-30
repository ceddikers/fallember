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
  // One follow-up a move, and they take turns: the longest wait goes first. Tess draws early only when the arrow is hers.
  function turns(mods, moves, each) {
    const { F, ash, simon, sophie, tess, target } = setup();
    F.fuFirst = false; Object.assign(F.mods, { fuTwice: 0 }, mods); target.hp = target.hpMax = 1e6; target.marks = 3;
    ash.mods.fuFan = 1.5; simon.mods.fuBlade = 2; target.fx = { burn: { n: 3 } };
    const went = [];
    for (let i = 0; i < moves; i++) {
      F.events.length = 0; target.fx.burn.n = 3;
      const a = F.lastAct = { actor: sophie, target, move: {}, upHit: new Set([target]), upCrit: new Set([target]) };
      if (each) each(F, a, { ash, simon, tess, target, i });
      const shot = fuShotAt(F, a), waits = u => u.fuAt || 0, before = [ash, simon, tess].map(waits); upActEnd(F);
      const L = hits(F).map(e => e.from), arrow = hits(F).find(e => e.from === tess);
      assert.equal(!!shot, !!arrow); if (shot) assert.equal(arrow.at, shot.at);
      assert.equal(new Set(L).size, L.length);
      const least = Math.min(...before); assert(L.some(u => before[[ash, simon, tess].indexOf(u)] === least));
      went.push(L.map(u => u.kind).sort().join('+'));
    }
    return { F, went };
  }
  const three = ['archer', 'duelist', 'hero'], all = three.join('+');
  const one = turns({}, 9).went;
  assert(one.every(w => three.includes(w)));
  for (let i = 0; i < 9; i += 3) assert.equal(one.slice(i, i + 3).sort().join('+'), all);
  // Pile On makes room for two, and nobody waits more than one move.
  const two = turns({ fuPile: 2 }, 9).went;
  assert(two.every(w => w.split('+').length === 2));
  for (const k of three) for (let i = 1; i < 9; i++) assert(two[i - 1].includes(k) || two[i].includes(k));
  // A break: everyone who is ready. Stopwatch's attack: everyone on the field (Tess is on the bench). One a move again right after it.
  const big = turns({}, 6, (F, a, q) => { if (q.i === 4) q.tess.fuAt = 99; if (q.i === 2) { q.target.broken = true; upBroke(F, q.target, a.actor); } if (q.i === 4) a.upFree = 'fuWatch'; }).went;
  assert.equal(big[2], all); assert.equal(big[4], 'duelist+hero');
  for (const i of [0, 1, 3, 5]) assert(three.includes(big[i]));
  // Everyone In still calls everyone on the field, with a follow-up of their own or without.
  const every = turns({ fuAll: 1 }, 2, (F, a, q) => { q.ash.mods.fuFan = 0; if (q.i === 1) { q.target.broken = true; upBroke(F, q.target, a.actor); } }).went;
  assert.equal(every[1], all);
  // Whoever can't go doesn't hold the others up.
  const down = turns({}, 4, (F, a, q) => { q.ash.down = true; q.ash.fuAt = 99; }).went;
  assert.deepEqual(down.slice(0, 2).sort(), ['archer', 'duelist']); assert.deepEqual(down.slice(2).sort(), ['archer', 'duelist']);

  // Hitting back at an enemy's attack (Far Light, Sentry's Coat) isn't a turn.
  { const { F, tess, target } = setup(), was = tess.fuAt; followHit(F, 'openShot', tess, target, { str: 0.1 }, 0, { back: true }); assert.equal(tess.fuAt, was); followHit(F, 'openShot', tess, target, { str: 0.1 }, 0); assert(tess.fuAt > (was || 0)); }
  // An enemy opened by its own rules during an ally's attack is a break as well. One that was open before it isn't.
  const own = turns({}, 3, (F, a, q) => { a.upWere = F.units.filter(o => o.broken); if (q.i === 1) q.target.broken = true; }).went;
  assert.equal(own[1], all); for (const i of [0, 2]) assert(three.includes(own[i]));
  // Tess's own CRIT called her and it was someone else's turn: her luck is as it was.
  for (const mine of [true, false]) {
    const { F, ash, sophie, tess, target } = setup(); F.fuFirst = false; ash.mods.fuFan = 1.5; target.hp = target.hpMax = 1e6; target.fx = { burn: { n: 3 } };
    F.fuGone = 5; tess.fuAt = mine ? 1 : 5; ash.fuAt = mine ? 5 : 1; tess.eyeLuck = -0.4; F.events.length = 0;
    F.lastAct = { actor: sophie, target, move: {}, upHit: new Set([target]), fuEye: true }; upActEnd(F);
    assert.equal(hits(F).length, 1); assert.equal(hits(F)[0].from, mine ? tess : ash); assert(Math.abs(tess.eyeLuck - (mine ? -0.4 : 0.6)) < 1e-9);
  }

  console.log('Swap and fallen entries, Double Up, Cut In paths, lethal hits, bench shots, one follow-up a move, turns, hitting back, Pile On and breaks passed.');
}
