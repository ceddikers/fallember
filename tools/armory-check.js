'use strict';
// Run with node tools/armory-check.js. Bank storage stays inside this VM.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = vm.createContext({ assert: require('node:assert/strict'), console });
for (const f of ['core', 'engine', 'moves', 'party-moves', 'arts', 'items', 'gear', 'weapons', 'run', 'comein',
                 'burnplace', 'weapons-ash', 'gear-ash', 'armory']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
}
vm.runInContext(`{
  const p = { id: 'hideEdge', lv: 5, uid: 1 };
  let saved = 0;
  Bank.save = () => saved++;
  Bank.gear = [p, { id: 'gamblersDie', lv: 5, uid: 2 }];
  Bank.embers = 1400;
  assert.ok(Forge.ascend(1, 1));
  assert.ok(Forge.ascend(2, 1));
  assert.equal(Bank.embers, 1400);
  for (let i = 1; i <= ASCEND.length; i++) {
    Bank.story['cleared' + i] = true;
    const old = Bank.embers, lv = p.lv;
    Bank.embers = 0;
    assert.ok(Forge.ascend(1, i));
    assert.equal(lv, p.lv);
    Bank.embers = old;
    assert.equal(Forge.ascend(1, i), null);
    assert.ok(Forge.ascend(1, i));
    assert.equal(Bank.embers, old - ASCEND[i - 1].embers);
    assert.equal(Bank.data().gear[0].lv, 5 + i);
  }
  assert.equal(saved, ASCEND.length);
  assert.equal(nextAscension(p), null);
  for (const [id, G] of Object.entries(GEAR)) {
    if (G.slot === 'charm') continue;
    if (G.rar === 1) {
      for (let lv = 0; lv <= gearLimit(G); lv++) {
        assert.equal(gearFx(G, lv), null, id);
        assert.equal(gearText(G, lv), '', id);
      }
    } else {
      assert.ok(G.text && G.text5 && G.fx && G.fx5, id);
      assert.ok(Object.keys(G.fx5).some(k => !(k in G.fx)), id);
    }
    if (G.slot === 'weapon') assert.ok(WEAPON_LOOKS[id], id);
    for (let lv = 6; lv <= gearLimit(G); lv++) {
      const a = gearStat(G, lv - 1), b = gearStat(G, lv);
      assert.ok(Object.keys(a).some(k => b[k] > a[k]) && Object.keys(a).every(k => b[k] >= a[k]), id);
      assert.equal(gearFx(G, lv), gearFx(G, 5));
    }
  }
  const make = (id, lv = 0, reserve = false) => {
    const g = GEAR[id], fighter = { kind: g.who || 'hero', mods: gearFx(g, lv) };
    let D = withParty(FIGHTS.golem, [reserve ? {kind:'mage'} : fighter], reserve ? [fighter] : [{kind:'archer'},{kind:'duelist'}]);
    if (!g.who) D = {...FIGHTS.golem, heroes:[{...FIGHTS.golem.heroes[0], mods:fighter.mods}]};
    const F = makeFight({ ...D, swapHit:true }, { seed:1, od:true });
    F.phase = 'menu'; F.turn = F.units[g.who ? 1 : 0];
    const t = F.living('enemy')[0]; t.hpMax = t.hp = 50000; t.next = 999;
    return F;
  };
  const use = (F, id) => F.choose({ cmd:'skill', move:id, target:MOVES[id].ally ? 0 : F.living('enemy')[0].id });
  const finish = F => {
    const a = F.act;
    for (const b of fightPresses(a)) F.press(fightWants(b), b.L);
    const stop = F.t + 12;
    while (F.t < stop && F.phase !== 'menu' && !F.over) F.step();
    assert.equal(F.phase, 'menu');
  };
  const H = make('cinderfang',5), ash = H.turn;
  ash.focus = 0;
  assert.equal(H.costOf(MOVES.heartfire),3);
  assert.equal(use(H,'heartfire'), false);
  assert.equal(H.costOf(MOVES.risingEmber),0);
  assert.equal(ash.heat,4);
  assert.ok(use(H,'risingEmber'));
  assert.equal(ash.heat,0);
  ash.heat=10;
  assert.equal(H.costOf(MOVES.risingEmber,ash),2);
  const M = make('prismCodex'), mage = M.turn;
  for(const id of ['frostLance','frostLance','mend','stoneWard','frostLance']) {
    M.turn=mage; mage.focus=8;
    assert.ok(use(M,id));
    assert.equal(!!M.act.prism, M.t>0 && id==='frostLance' && mage.prismEls.length===0);
    finish(M);
  }
  assert.equal(mage.prismEls.length,0);
  assert.ok(M.events.some(e=>e.key==='prism'));
  for (const cooling of [true,false]) for (const id of ['curtainCall','returningWind']) {
    const F=make(id,0,true), u=F.bench[0];
    if(cooling) F.ciAt=F.ciN;
    assert.ok(F.swap(F.turn,u));
    if(id==='curtainCall') assert.equal(F.living('enemy')[0].marks,2);
    else assert.equal(u.steady,1);
  }
  const C=make('hearthsong'), [a,b]=C.bench;
  C.turn.chime=3; C.units[0].hp-=120; a.hp-=40; b.hp-=200;
  const prev=b.hp;
  assert.ok(use(C,'mendLight')); finish(C);
  assert.equal(b.hp-prev,Math.round((120+C.units[0].hp-C.units[0].hpMax)*0.4));
  assert.ok(b.hp>prev && a.hp===a.hpMax-40);
  // Previewing the price, a rejected choice and a non-matching spell must
  // leave the extra cast on the Atlas intact.
  const atlas = make('ashAtlas'), reader = atlas.turn;
  reader.focus = 0;
  assert.ok(use(atlas, 'frostLance'));
  finish(atlas); atlas.turn = reader; reader.focus = 0;
  assert.equal(atlas.costOf(MOVES.frostLance), 0);
  assert.ok(atlas.costOf(MOVES.mend) > 0);
  assert.equal(use(atlas, 'mend'), false);
  assert.equal(atlas.choose({ cmd:'skill', move:'frostLance', target:0 }), false);
  assert.ok(use(atlas, 'frostLance'));
  assert.ok(atlas.costOf(MOVES.frostLance, reader) > 0);

  // Resolve actual blows with deterministic grades, including bows, whose
  // timing normally requires holding and releasing the input.
  const strike = (F, id, grade = 'clean') => {
    const u = F.turn, target = F.living('enemy')[0];
    fightStart(F, u, id || kitBasic(u), target);
    const a = F.act;
    for (const b of a.blows) {
      if (b.fin || a.done) break;
      b.grade = b.input === 'auto' ? fightAutoGrade(a, b) : grade;
      F.t = b.L;
      fightResolve(F, a, b);
    }
    return a;
  };
  for (const [id, key] of [['runebreaker','breakHeat'], ['runeWarbow','breakAim'], ['emberfall','emberBreak'], ['starCanticle','starBreak']]) {
    const F = make(id), u = F.turn, t = F.living('enemy')[0];
    t.stag = t.stagMax - 0.01;
    if (id === 'starCanticle') { assert.ok(use(F, 'frostLance')); finish(F); }
    else strike(F);
    assert.ok(t.broken && F.events.some(e => e.key === key), id);
    if (id === 'runebreaker') assert.ok(u.heat >= 3);
    if (id === 'emberfall') assert.ok(fxHas(t, 'burn'));
    if (id === 'starCanticle') {
      assert.equal(F.costOf(MOVES.mend, u), 0);
      F.phase = 'menu'; F.turn = u;
      assert.ok(use(F, 'mend'));
      assert.ok(F.costOf(MOVES.mend, u) > 0);
    }
  }
  for (const [id, key] of [['heartbrand','critHeat'], ['heartstring','critAim'], ['heartsting','firstGold']]) {
    const F = make(id), u = F.turn;
    u.mods.critBroken = 1; F.living('enemy')[0].broken = true;
    const act = strike(F);
    assert.ok(act.blows.filter(b=>b.crit).length >= 2, id);
    assert.equal(F.events.filter(e => e.key === key).length, 1, id);
    if (id === 'heartsting') assert.ok(act.target.gold >= 1);
  }
  for (const id of ['ivoryColiche','lastLight']) {
    const F = make(id), t = F.living('enemy')[0];
    t.marks = 3; t.broken = true; t.hp = t.hpMax / 5;
    strike(F, 'coup');
    assert.equal(t.marks, 1, id);
    assert.equal(t.gold, id === 'lastLight' ? 1 : 0);
  }
  // Carving Knife, including an early Coup kill before the Mark-spending blow.
  for (const early of [true, false]) {
    const F = make('lastLight'), u = F.turn, t = F.living('enemy')[0];
    Object.assign(u.mods, { lastGold:0, carve:1 });
    const next = { ...t, id:F.units.length, hp:300, marks:0, gold:0 };
    F.units.push(next); t.marks = 3; t.gold = 1;
    fightStart(F, u, 'coup', t);
    const a = F.act;
    for (const b of a.blows) {
      if (early || b.def.reap) t.hp = 1;
      b.grade = b.input === 'auto' ? fightAutoGrade(a, b) : 'clean';
      F.t = b.L; fightResolve(F, a, b);
      if (t.down) break;
    }
    assert.equal(!!a.spent, !early);
    assert.equal(next.marks, 3);
    assert.equal(next.gold, 1);
  }
  const wing = make('dawnpiercer'), ally = wing.units[0];
  wing.turn.steady = wing.turn.steadyMax; ally.focus = 0;
  strike(wing);
  assert.equal(ally.focus, 1);
  const sky = make('crestGrimoire');
  strike(sky,'frostLance','good');
  assert.ok(!sky.turn.ward);
  strike(sky,'frostLance');
  assert.ok(sky.turn.ward.n > 0);
  for (const lv of [0, 5, 9]) {
    const F = make('daystar', lv), u = F.turn, h = F.units[0];
    u.chime = 2; u.hp = h.hp = 1;
    turnMends(F, u);
    const n = Math.round(GLOW_HEAL * u.st.mag * DMG_K * 2 * (lv ? 2.2 : 1.9));
    assert.equal(u.hp, 1+n); assert.equal(h.hp, 1+n);
  }
  const home = make('hearthLantern'), lamp = home.turn;
  lamp.chime = 3; assert.ok(use(home,'mendLight')); finish(home);
  assert.ok(fxHas(home.units[0],'regen') && !home.units[0].ward);
  home.turn = lamp; lamp.chime = 3;
  assert.ok(use(home,'mendLight')); finish(home);
  assert.ok(home.units[0].ward.n > 0);
  console.log('Ascension, weapon looks, skill costs, entry, break, crit, Mark, ward and healing passives passed.');
}`, ctx);
