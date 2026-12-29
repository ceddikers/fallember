'use strict';
// node tools/skill-curve-check.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = vm.createContext({ FX_KINDS: {}, assert: require('node:assert/strict'), console });
for (const name of ['core', 'engine', 'moves', 'items', 'gear', 'party-moves', 'arts', 'levels',
  'upgrades', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/healer', 'vfxgen', 'animgen', 'plus/hero2', 'plus/techniques',
  'comein', 'foes/quickscale-moves']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', name + '.js'), 'utf8'), ctx, { filename: name + '.js' });
}
vm.runInContext(`{
  Bank.save = () => {};
  // The cap is 50 while the areas are still made for 30: 1 to 30 cost what they always did, and every level past it costs what 30 does.
  assert.equal(LV_MAX, 50);
  assert.deepEqual(UP_LEVELS, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
  for (let lv = 1; lv <= 30; lv++) assert.equal(lvNeed(lv), Math.round(90 + 35 * (lv - 1) + 4 * (lv - 1) ** 2));
  for (let lv = 30; lv < 50; lv++) assert.equal(lvNeed(lv + 1) - lvNeed(lv), LV_LATE);
  assert.deepEqual([1, 2, 3].map(n => lvPar(n, 6)), [29, 30, 30]);
  for (const lv of [31, 40, 49]) {
    for (const par of [29, 30]) assert.equal(lvXpK(lv, par), 1);
    for (const par of [7, 19, 25, 28]) assert.equal(lvXpK(lv, par), Math.max(0.1, 1 - 0.3 * (lv - par - 1)));
  }
  assert.equal(lvCatch('hp', 30), 1);
  assert(lvCatch('hp', 50) > lvCatch('hp', 40) && lvCatch('str', 50) > 1);
  // A swap changes the field, not who earned XP. Only reserves who never
  // came in get half, and only while they're within two levels of Ash.
  {
    const record = lv => ({ lv, xp: 0, gain: {} });
    Bank.lv = { hero: record(40), mage: record(40), duelist: record(39), healer: record(38), archer: record(37) };
    const F = makeFight(withParty(FIGHTS.golem, [{kind:'mage'}], [{kind:'duelist'}, {kind:'healer'}, {kind:'archer'}]), {seed:7});
    const xp = () => Levels.xpOf(F, 'boss');
    // Use the last area's par with the unit test's default XP multiplier.
    F.def = {...F.def, act: 3, area: 6};
    const full = xp().hero;
    assert(full > 0);
    assert.deepEqual(xp(), { hero: full, mage: full, duelist: full/2, healer: full/2, archer: full });
    F.phase = 'menu';
    F.turn = F.units[1];
    assert(fightSwap(F, F.turn, F.bench[0]));
    assert.deepEqual(xp(), { hero: full, mage: full, duelist: full, healer: full/2, archer: full });
    Bank.lv.healer.xp = lvNeed(38) - full/2;
    const earned = Levels.award(F, 'boss', makeRng(7));
    assert.equal(Bank.lv.mage.xp, full);
    assert.equal(Bank.lv.archer.xp, full);
    assert.equal(Bank.lv.healer.lv, 39);
    assert.equal(earned.length, 1);
    assert.equal(earned[0].bench, true);
    F.def = {...F.def, area: 1};
    assert.equal(xp().archer, Math.round(LV_XP.boss * 0.1));
    // A caught Quickscale pays its full bonus even in a low-level area.
    F.units.push({ kind: 'quickscale', side: 'enemy', down: true });
    assert.equal(xp().mage, xp().hero);
    assert.equal(xp().archer, xp().hero);
    assert.equal(xp().healer, xp().hero / 2);
    F.units.at(-1).fled = true;
    assert.equal(xp().mage, Math.round(LV_XP.boss * 0.1));
    const G = makeFight({...withParty(FIGHTS.golem, [{kind:'mage'}], [{kind:'archer'}]), comeIn: true, act: 3, area: 6}, {seed:7});
    G.units[1].down = true;
    G.units[1].hp = 0;
    ciFallen(G);
    assert.equal(G.bench[0].kind, 'mage');
    assert.equal(Levels.xpOf(G, 'boss').mage, full);
    const ally = {kind:'duelist', side:'hero'};
    fightEmit(G, 'blkCame', {out:ally});
    assert.equal(Levels.benchShare(ally), 1);
    Bank.lv = {};
  }
  // Two cards for every fighter at every upgrade level, each with an effect of its own that the engine knows.
  const effects = new Set();
  for (const k in UPS) for (const lv of UP_LEVELS) {
    assert.equal(UPS[k][lv].length, 2, k + ' ' + lv);
    for (const id of UPS[k][lv]) {
      const U = UPGRADES[id], keys = Object.keys(U.mod);
      assert(U.name && U.text && keys.length, id);
      for (const key of keys) { assert(key in FIGHT_MODS, id + ': ' + key); assert(!effects.has(key), id + ': ' + key + ' is taken'); effects.add(key); }
    }
  }
  assert.equal(Object.keys(UPGRADES).length, 100);
  Bank.lv = { hero: { lv: 29, xp: 0, gain: {} } }; Bank.story = {};
  assert.deepEqual(Ups.owed('hero'), [5, 10, 15, 20, 25]);
  Bank.lv.hero.lv = 50;
  assert.equal(Ups.owed('hero').length, 10);
  Bank.lv = {};
  for (const k in ARTS) {
    const levels = Levels.order(k).map(id => LEARN[k][id].lv);
    assert.equal(levels.length, new Set(levels).size);
    assert(levels.every(lv => lv <= LV_MAX && !UP_LEVELS.includes(lv)));
    for (const lv of UP_LEVELS) for (const id of UPS[k][lv]) {
      const need = UPGRADES[id].need;
      if (need && need !== 'lore') assert((LEARN[k][need]?.lv || 1) < lv, id);
    }
    for (let lv = 1; lv <= LV_MAX; lv++) {
      Bank.lv[k] = { lv, xp: 0, gain: {} };
      Levels.migrateSkills();
      for (const [id, r] of Object.entries(LEARN[k])) if (r.lv) {
        assert.equal(Levels.knows(k, id), lv >= (r.was || r.lv), k + ' at ' + lv + ': ' + id);
        if (lv >= r.was && lv < r.lv) assert(!Levels.learnedAt(k, r.lv).includes(id));
      }
    }
  }
  Bank.story = {}; Bank.lv = { hero: { lv: 16, xp: 0, gain: {} } };
  const k = 'duelist';
  Levels.recruit(k);
  const win = (bench = false, fought = false) => {
    const unit = { side: 'hero', kind: k, fought };
    return Levels.award({ over: 'won', def: { area: 1, act: 1 },
      units: [{ side: 'enemy', kind: 'tusker' }].concat(bench ? [] : [unit]), bench: bench ? [unit] : [] }, 'fight');
  };
  assert.equal(Levels.level(k), 15);
  assert.deepEqual(artsOf(k).skills, ['remise', 'tierce', 'coup']);
  assert(artsChoice(k));
  win(true);
  assert.equal(Levels.intro(k).wins, 0);
  win(true, true);
  assert.equal(Levels.intro(k).wins, 1);
  const [E] = win();
  assert(E.introOnly);
  assert.deepEqual(E.learned, ['rend']);
  assert(artsOf(k).skills.includes('rend'));
  assert(artsToggle(k, 'estoc'));
  assert.deepEqual(Levels.intro(k).pending, ['expose', 'feint']);
  assert(!win().length && !win().length);
  assert.deepEqual(win()[0].learned, ['expose']);
  assert(artsSwap(k, 'tierce', 'expose'));
  assert(!win().length && !win().length);
  assert.deepEqual(win()[0].learned, ['feint']);
  assert(!Levels.intro(k));
  Levels.recruit(k);
  assert(!Levels.intro(k));
  assert(artsOf(k).skills.includes('expose'));
  assert(MOVES.cinderWheel.delay < MOVES.sunbreaker.delay);
  assert(MOVES.feint.blows[0].push && !MOVES.fleche.blows[0].push);
  assert(MOVES.tierce.perfectK > MOVES.arabesque.perfectK);
  assert.equal(MOVES.backdraft.cost, 3);
  assert.equal(MOVES.piercingShot.blows[0].plateCut, 0.25);
  assert(MOVES.arrowRain.blows.slice(1).every(b => b.shaft));
  // Play out the actual presses. Compare identical seeds with and without setup.
  function cast(id, setup, grade = 'clean', group = false) {
    const m = MOVES[id];
    const heroes = [{ kind: m.who, x: 160, y: 240 }];
    const enemies = [{ kind: 'golem', x: 440, y: 240, hpMax: 50000 }];
    if (group && m.ally) heroes.push({ kind: 'hero', x: 100, y: 230 });
    if (group && !m.ally) enemies.push({ ...enemies[0], x: 520 });
    const F = makeFight({ heroes, enemies }, { seed: 101 });
    const h = F.turn = F.units[0], e = F.units[heroes.length];
    setup(h, e, F);
    fightStart(F, h, id, m.ally ? h : e);
    const a = F.act;
    for (const b of fightPresses(a)) {
      if (grade === 'miss') continue;
      if (b.input === 'string') {
        a.str.keys.forEach((key, i) => F.press(key, a.str.t0 + 0.15 + i * 0.18));
        continue;
      }
      if (b.input === 'hold') F.press('act', b.L - 0.8);
      F.press(b.input === 'hold' ? 'release' : fightWants(b), b.L + (grade === 'good' ? -pressWin(F, a, b).clean - 0.01 : 0));
    }
    while (F.act === a && F.t < 12) F.step();
    assert.equal(fightPresses(a)[0].grade, grade, id);
    return { F, h, e, extra: F.units[m.ally ? 1 : 2], dmg: e.hpMax - e.hp };
  }
  const none = () => {}, burn = (h, e) => { e.fx.burn = { n: 2, dmg: 20 }; };
  const bleed = (h, e) => { e.bleed = { n: 2, dmg: 20 }; };
  assert.equal(cast('heartfire', burn).h.heat - cast('heartfire', none).h.heat, 2);
  assert.equal(cast('heartfire', burn, 'good').h.heat, 0);
  assert.equal(cast('heartfire', (h, e) => { burn(h, e); h.heat = h.heatMax - 1; }).h.heat, KITS.hero.heat);
  assert.equal(cast('estoc', none).e.marks, 1);
  assert.equal(cast('estoc', bleed).e.marks, 2);
  assert.equal(cast('estoc', bleed, 'good').e.marks, 0);
  assert.equal(cast('estoc', (h, e) => { bleed(h, e); e.marks = h.markMax - 1; }).e.marks, KITS.duelist.marks);
  const shot = studied => cast('heartseeker', (h, e) => { e.studied = studied; e.st.plate = 60; });
  assert.equal(shot(true).dmg - shot(false).dmg, 30);
  function heal(bless, grade, kindled = 0) {
    return cast('mendLight', h => {
      h.hp = 10; h.bless = bless; h.kindled = kindled;
      h.fx = { burn: { n: 2, at: 1 }, poison: { n: 2, at: 2 }, doom: { n: 2 } };
    }, grade).h;
  }
  assert.deepEqual(Object.keys(heal(0, 'clean').fx), ['burn', 'doom']);
  assert.deepEqual(Object.keys(heal(1, 'clean').fx), ['doom']);
  assert.deepEqual(Object.keys(heal(1, 'good').fx), ['burn', 'doom']);
  assert.deepEqual(Object.keys(heal(1, 'miss').fx), ['burn', 'poison', 'doom']);
  assert.deepEqual(Object.keys(heal(1, 'clean', 2).fx), ['doom']);
  assert.deepEqual(Object.keys(heal(0, 'clean', 2).fx), ['burn', 'doom']);
  assert.equal(MOVES.firebreak.cost, 1);
  const ward = cast('firebreak', h => { h.heat = 4; });
  assert.equal(ward.h.ward.n, Math.ceil(ward.h.hpMax * 0.12));
  assert.equal(ward.h.heat, 2); // two clean hits also build one ember
  assert(!cast('firebreak', h => { h.heat = 3; }).h.ward);
  assert(!cast('firebreak', h => { h.heat = 4; }, 'good').h.ward);
  const shielded = cast('firebreak', h => { h.heat = 4; h.ward = { n: 10, max: 10 }; }).h;
  assert.equal(shielded.heat, 6);
  assert.equal(shielded.ward.n, 10);
  const echo = h => { h.echoes = ['fire']; };
  const kiln = cast('kilnfall', echo, 'clean', true);
  assert.equal(kiln.e.fx.burn.n, 2);
  assert.equal(kiln.extra.fx.burn.n, 2);
  assert.deepEqual(kiln.h.echoes, ['earth']);
  assert(!cast('kilnfall', none).e.fx.burn);
  assert(!cast('kilnfall', echo, 'miss').e.fx.burn);
  const finish = (n, gold) => cast('halfMeasure', (h, e) => { e.marks = n; e.gold = gold; });
  const banked = finish(5, 2), two = finish(2, 0), mixed = finish(3, 2);
  assert.deepEqual([banked.e.marks, banked.e.gold], [3, 2]);
  assert.deepEqual([mixed.e.marks, mixed.e.gold], [1, 1]);
  assert.equal(banked.dmg, two.dmg);
  assert(mixed.dmg > two.dmg && two.dmg > finish(0, 0).dmg);
  const sunder = (studied, grade) => cast('sunderShot', (h, e) => {
    e.studied = studied;
    e.fx = { protect: { n: 2 }, shell: { n: 2 }, haste: { n: 2 } };
  }, grade).e.fx;
  assert.deepEqual(Object.keys(sunder(false)), ['haste']);
  assert.equal(sunder(true).weak.n, 2);
  assert.deepEqual(Object.keys(sunder(true, 'good')), ['protect', 'shell', 'haste']);
  const song = cast('vespers', h => { h.bless = 1; }, 'clean', true);
  assert.equal(song.h.fx.shell.n, 3);
  assert.equal(song.extra.fx.shell.n, 2);
  assert(!cast('vespers', none, 'miss').h.fx.shell);
  const foil = marks => cast('halfMeasure', (h, e) => { e.marks = marks; h.mods.markStay = 1; });
  assert.equal(foil(5).e.marks, 3);
  assert.equal(foil(2).e.marks, 1);
  const freeEcho = cast('kilnfall', h => { echo(h); h.mods.upFreeEcho = 2; });
  assert(freeEcho.h.echoes.includes('fire') && freeEcho.h.echoes.includes('earth'));
  for (const id of ['firebreak', 'kilnfall', 'halfMeasure', 'sunderShot', 'vespers']) {
    const m = MOVES[id], who = m.who, lv = LEARN[who][id].lv;
    Bank.lv[who] = { lv: lv - 1, xp: 0, gain: {} };
    assert(!artsKnown(who, id));
    const prev = artsOf(who).skills;
    Bank.lv[who].lv++;
    assert(Levels.learnedAt(who, lv).includes(id));
    assert.deepEqual(artsOf(who).skills, prev);
    assert(artsSwap(who, prev[0], id));
    assert(KITS[who].skills.includes(id));
    const F = makeFight({ heroes: [{ kind: who, x: 160, y: 240 }],
      enemies: [{ kind: 'golem', x: 440, y: 240, hpMax: 50000 }] }, { seed: 101 });
    const h = F.turn = F.units[0], e = F.units[1];
    F.phase = 'menu';
    h.focus = 0;
    if (m.resCost) { h.mods.upBreath = 1; h.chime = 1; }
    const choose = () => F.choose({ cmd: 'skill', move: id, target: m.ally ? h.id : e.id });
    assert(!choose());
    if (m.resCost) h.chime = 2;
    else h.focus = m.cost;
    assert(choose(), id);
    assert.equal(m.resCost ? h.chime : h.focus, 0);
  }
  // Upgrade effects run through the same choice, input and damage paths as combat.
  const strike = (F, e, h, key, offset = 0) => {
    F.turn = e;
    fightStart(F, e, 'slam', h);
    const a = F.act;
    for (const b of fightPresses(a)) if (key) F.press(key, b.L + offset);
    const start = F.t;
    while (F.act === a && F.t - start < 12) F.step();
    assert.notEqual(F.act, a);
  };
  const testFight = kind => makeFight({
    heroes: [{ kind, x: 155, y: 240 }, { kind: 'hero', x: 110, y: 240 }],
    enemies: [{ kind: 'golem', x: 440, y: 240, hpMax: 50000 }]
  }, { seed: 101 });
  {
    const { F, h, e } = cast('halfMeasure', (h, e) => {
      h.mods.upFree1 = 1; e.marks = 4;
    });
    KITS.duelist.skills = ['remise', 'tierce', 'coup', 'halfMeasure'];
    assert(h.upBuilder);
    assert.equal(F.costOf(MOVES.remise, h), 0);
    assert.equal(F.costOf(MOVES.tierce, h), 1);
    assert.equal(F.costOf(MOVES.coup, h), MOVES.coup.cost);
    F.turn = h; F.phase = 'menu'; h.focus = 0;
    assert(!F.choose({ cmd: 'skill', move: 'tierce', target: e.id }));
    assert(h.upBuilder);
    h.mods.upMask = 1; h.bare = true;
    assert(F.choose({ cmd: 'brace' }));
    assert(!h.bare && h.upBuilder);
    assert.equal(e.marks, 2);
    while (F.act && F.t < 20) F.step();
    F.turn = h; F.phase = 'menu'; h.focus = 0; h.breathFree = true;
    assert(F.choose({ cmd: 'skill', move: 'remise', target: e.id }));
    assert(h.breathFree && !h.upBuilder);
    h.breathFree = false;
    assert.equal(F.costOf(MOVES.remise, h), 1);
    assert(!cast('halfMeasure', h => { h.mods.upFree1 = 1; }).h.upBuilder);
  }
  {
    const F = testFight('archer'), [t, h, e] = F.units;
    t.mods.upLow = 1;
    strike(F, e, t, 'act');
    assert(!e.studied);
    strike(F, e, t, 'dodge', -0.09);
    assert(!e.studied);
    strike(F, e, t, 'dodge');
    assert(e.studied);
  }
  {
    const { F, h, e } = cast('kilnfall', h => { h.mods.upSafe = 1; echo(h); });
    h.ward = { n: 1, max: 1, by: h.id };
    strike(F, e, h);
    assert.deepEqual(h.echoes, ['earth', 'fire']);
    h.ward = { n: 1, max: 1, by: h.id };
    strike(F, e, h);
    assert.deepEqual(h.echoes, ['earth', 'fire']);
    const free = cast('kilnfall', h => { h.mods.upSafe = h.mods.upFreeEcho = 1; echo(h); });
    assert(!free.h.upSpentEcho);
  }
  {
    const bless = h => { h.bless = 2; h.mods.upFull = 1; };
    const { F, h } = cast('mendLight', bless);
    assert.equal(h.bless, 3);
    upFullHeal(F, h, h, true);
    assert.equal(h.bless, 3);
    assert.equal(cast('mendLight', bless, 'miss').h.bless, 2);
    assert.equal(cast('mendLight', h => { bless(h); h.hp--; }).h.bless, 2);
    const party = cast('benediction', (h, e, F) => {
      bless(h); F.units[1].bless = 2;
    }, 'clean', true);
    assert.equal(party.extra.bless, 3);
    assert.equal(upTeam(F, h), 1);
  }
  // The upgrades past 30 keep to the same rule as every other effect: one missed key and the move only deals its damage.
  {
    const said = (id, prep, key, grade) => {
      const seen = [], emit = fightEmit;
      fightEmit = (F, type, d) => { if (type === 'boon') seen.push(d.key); return emit(F, type, d); };
      try { cast(id, prep, grade); } finally { fightEmit = emit; }
      return seen.includes(key);
    };
    const all = h => { h.mods.upAll = 1; h.echoes = ['water', 'fire', 'wind']; };
    const twin = (h, e) => { h.mods.upTwin = 5; e.marks = 5; };
    const far = h => { h.mods.upPierce = 1; h.steady = h.steadyMax; };
    for (const [id, prep, key] of [['frostLance', all, 'upAll'], ['coup', twin, 'upTwin'], ['heartseeker', far, 'upPierce']]) {
      assert(said(id, prep, key, 'clean'), key);
      assert(!said(id, prep, key, 'miss'), key + ' after a miss');
    }
  }
  // Double Cast: her turn goes on. It isn't a new turn, and nobody gets in between.
  {
    // (she stands second: at the same moment the one before her in the list would go first)
    const F = makeFight({ heroes: [{ kind: 'hero', x: 155, y: 240 }, { kind: 'mage', x: 110, y: 240 }],
      enemies: [{ kind: 'golem', x: 440, y: 240, hpMax: 50000 }] }, { seed: 101 });
    const h = F.units[1], e = F.units[2];
    h.mods.upDouble = 1; h.focus = 9; h.turnN = 3; h.exposed = 2;
    for (const u of F.units) u.next = F.now;
    F.turn = h; F.phase = 'menu';
    const turns = F.stats.turns, spell = KITS.mage.skills.find(id => MOVES[id].kind === 'cast' && MOVES[id].cost > 0 && !MOVES[id].ally);
    assert(F.choose({ cmd: 'skill', move: spell, target: e.id }));
    while (F.phase !== 'menu' && F.t < 20) F.step();
    assert.equal(F.turn, h);
    assert.deepEqual([h.turnN, h.exposed, F.stats.turns], [3, 2, turns]);
  }
  for (const mode of ['ready', 'noBless', 'tooLittle', 'caster', 'secondWind', 'bench']) {
    const F = testFight('healer'), [c, ally, e] = F.units;
    c.mods.upNotYet = 2; c.chime = mode === 'tooLittle' ? 1 : 3;
    const h = mode === 'caster' ? c : ally;
    h.hp = 10; h.bless = mode === 'noBless' ? 0 : 2;
    if (mode === 'secondWind') F.mods.lastStand = 1;
    if (mode === 'bench') c.off = true;
    fightStart(F, e, 'slam', h);
    fightHurt(F, h, 20);
    if (mode === 'ready') {
      assert.equal(c.chime, 1);
      fightHurt(F, h, 20);
      assert.equal(h.hp, 1);
      c.chime = 3;
      fightStart(F, e, 'slam', h);
      fightHurt(F, h, 20);
      assert(h.down);
    } else {
      assert.equal(c.chime, mode === 'tooLittle' ? 1 : 3);
      assert(mode === 'secondWind' ? h.hp === 1 : h.down, mode);
    }
  }
  // A new spin on a character with older, larger CRIT bonuses. Rerolling or
  // changing the stat must undo only the current spin, even above the chance cap.
  {
    Bank.lv = { hero: { lv: 45, xp: 0, gain: { crit: 87, cdmg: 116 } } };
    const e = { kind: 'hero' }, g = Bank.lv.hero.gain;
    for (const n of [1, 4, 2, 0]) {
      Levels.bonus(e, 'crit', n);
      assert.equal(g.crit, 87 + 2 * n);
      assert.equal(g.cdmg, 116 + 2 * n);
      assert.equal(critChance({ st: g }, true), CRIT_CAP / 100);
    }
    assert.equal(lvBonusLabel('crit', 2), '+4% CRIT and +4% CRIT DMG');
    Levels.bonus(e, 'crit', 2);
    Levels.bonus(e, 'str', 3);
    assert.deepEqual(g, { crit: 87, cdmg: 116, str: 3 });
  }
  // Round-trip through the real decoder, isolated from the player's storage.
  {
    const record = (lv, xp = 0) => ({ lv, xp, gain: { hp: 790, crit: 87, cdmg: 116 } });
    Bank.lv = { hero: record(50), mage: record(49, lvNeed(49) - 1), duelist: record(41, 200), healer: record(40), archer: record(12, 17) };
    for (const lv of UP_LEVELS) Ups.set('hero', lv, UPS.hero[lv][0]);
    const original = Bank.data(), saved = JSON.stringify(original);
    globalThis.localStorage = { getItem: k => k === Bank.key ? saved : null };
    Bank.lv = {};
    Bank.story = {};
    Bank.load();
    assert.deepEqual(Bank.lv, original.lv);
    assert.equal(Ups.mine('hero').length, UP_LEVELS.length);
    assert.equal(lvNeed(49) - Levels.rec('mage').xp, 1);
    delete globalThis.localStorage;
  }
  console.log('Levels to 50, XP shares, save round trip, 100 upgrades, skill pacing, legacy saves, recruit introductions, equipment, move tradeoffs and six upgrade interactions passed.');
}`, ctx);
