'use strict';
// node tools/balance-check.js. Isolated fight state, no saves or page.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = vm.createContext({ assert: require('node:assert/strict'), console });
for (const name of ['core', 'engine', 'moves', 'party-moves', 'arts', 'items', 'gear', 'weapons',
                    'run', 'comein', 'burnplace', 'weapons-ash', 'gear-ash', 'area4-gear', 'area5-gear', 'armory', 'acts']) {
  const file = path.join(__dirname, '../js', name + '.js');
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
}
vm.runInContext(`{
  // A reached act or a stale destination from an older session never skips
  // the first map. Reaching a new act inside the run still carries boons.
  globalThis.App = {};
  for (let area = 1; area <= 5; area++) {
    App.area = area; App.pickAct = area * 3;
    Bank.story['reach' + area] = 3;
    for (const cleared of [false, true]) {
      Bank.story['cleared' + area] = cleared;
      assert.equal(actStart(), area * 3 - 2);
    }
  }
  const oldMap = actMap, save = Bank.save;
  actMap = s => ({ act: s.act });
  Bank.save = () => {};
  const run = {act: 1, boons: ['kindling']};
  actCleared(run);
  actCleared(run);
  assert.equal(run.map.act, 3);
  assert.deepEqual(run.boons, ['kindling']);
  actMap = oldMap;
  Bank.save = save;
  delete globalThis.App;
  const scale = { hp: 1.2, str: 0.8, stag: 1.6 };
  const trialEnemy = runEnemy({kind:'golem'}, {scale}, 'fight', {act:14}, scale);
  assert.equal(trialEnemy.stagMax, Math.round(KITS.golem.stagger * 1.6));
  assert.equal(trialEnemy.hpMax, Math.round(KITS.golem.hp * 1.2));
  assert.equal(trialEnemy.stats.spd, undefined);
  assert.equal(runEnemy({kind:'golem'}, {}, 'fight', {act:14}, null).stagMax, undefined);
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b);
  // The first 4x stays intact. Above it, stronger builds always gain damage.
  {
    KITS.testBoss = { boss: true };
    const target = { kind: 'testBoss', side: 'enemy', fx: {} };
    const stack = (n, area = 4, ult = true, encounterTier = 'boss') =>
      ultimateStack({ def: { area, encounterTier } }, { ult }, target, n);
    close(stack(4), 4);
    close(stack(6), 5.4);
    close(stack(10, 5), 8.2);
    close(stack(6, 3), 6);
    close(stack(6, 5, false), 6);
    close(stack(6, 5, true, 'elite'), 6);
    target.fx.vuln = 1;
    close(stack(4) * FX.vuln.mul, 4.84);
    target.kind = 'golem';
    close(stack(6), 6);
    delete KITS.testBoss;
  }
  const party = (kind, ids, mods = {}) => {
    const g = gearTotals(ids.map(id => ({id, lv:5}))).mods;
    const F = makeFight(withParty(FIGHTS.golem, [{kind, mods:{...g, ...mods}}], []), {seed:1, od:true});
    const u = F.units[1], t = F.living('enemy')[0];
    t.hp = t.hpMax = 500000; t.next = 999; u.focus = 6;
    return {F,u,t};
  };
  const play = ({F,u,t}, id='frostLance', clean=true) => {
    F.phase = 'menu'; F.turn = u;
    const m = MOVES[id], cost = F.costOf(m, u), target = m.ally ? 0 : t.id;
    assert.equal(F.costOf(m, u), cost);
    assert.ok(F.choose({cmd:'skill',move:id,target}), id);
    const a = F.act;
    for (const b of a.blows) {
      if (a.done) break;
      b.grade = b.input === 'auto' ? fightAutoGrade(a,b) : clean ? 'clean' : 'good';
      F.t = b.L; fightResolve(F,a,b);
    }
    fightEndAction(F);
    return a;
  };
  // Give every cast a fresh enemy just short of a break to stress the loop.
  for (const stack of [false,true]) {
    const team = party('mage', stack ? ['starCanticle','gamblersDie'] : ['starCanticle'],
      stack ? {critFocus:1,thirdSpell:3,thrifty:3,freeSkill:1} : {});
    const {F,u,t}=team, payments=[];
    for (let i=0; i<10; i++) {
      if (F.costOf(MOVES.frostLance,u)>u.focus) break;
      t.broken=false; t.skip=false; t.stag=t.stagMax-0.01;
      const before=u.focus, a=play(team);
      assert.ok(t.broken);
      assert.equal(!!u.starFree, a.focusSpent>0);
      if (!a.focusSpent) { assert.equal(u.focus,before); assert.ok(!a.twice); }
      else assert.ok(u.focus<before);
      payments.push(a.focusSpent);
    }
    assert.equal(u.focus,stack?2:0);
    if (!stack) assert.deepEqual(payments,[2,0,2,0,2,0]);
    console.log(stack?'Starfall + refunds':'Starfall', payments.length, 'casts, 6 starting Focus,',u.focus,'left');
  }
  for (const clean of [false,true]) {
    const team=party('mage',['ashAtlas','gamblersDie'],{thirdSpell:2,thrifty:3,critFocus:2});
    const {F,u,t}=team; t.broken=true;
    play(team,'frostLance',clean);
    assert.equal(u.focus,6);
    assert.equal(F.costOf(MOVES.frostLance,u),clean?0:2);
    if (clean) {
      assert.equal(F.costOf(MOVES.mend,u),2);
      play(team); assert.equal(u.focus,6);
    }
    assert.ok(!u.cnt?.thirdSpell && !u.cnt?.thrifty);
    assert.ok(!play(team).twice); assert.equal(u.focus,5);
    assert.ok(play(team).twice); assert.equal(u.focus,4);
    assert.equal(play(team).focusSpent,0); assert.equal(u.focus,4);
    assert.equal(u.cnt.thirdSpell,0);
  }
  {
    const team=party('mage',['deadReckoning','tideTable']);
    const {u,F}=team;
    play(team); assert.equal(u.a5CourseN,3);
    u.turnN=3;
    assert.equal(F.costOf(MOVES.frostLance,u),1);
    play(team); assert.equal(u.a5CourseN,3); // Tide Table already paid the discount.
    u.turnN=4;
    assert.equal(F.costOf(MOVES.frostLance,u),1);
    play(team); assert.equal(u.a5CourseN,2);
    F.steadyFree=true; F.cnt={steadyHand:5}; u.breathFree=true;
    play(team); assert.ok(!u.breathFree && F.steadyFree);
    play(team); assert.ok(!F.steadyFree);
    assert.equal(u.a5CourseN,2);
  }
  const trial = (kind, tier, mods={}) => {
    const F = makeFight({...FIGHTS.golem, enemies:[{...FIGHTS.golem.enemies[0],kind}], encounterTier:tier},{mods,seed:1});
    return [F,F.units[0],F.units[1]];
  };
  for (const [kind,tier,cap] of [['tusker','fight',0.75],['golem','elite',0.5],['tusker','boss',0.3]]) {
    const [F,h,t]=trial(kind,tier), at=t.next, wait=100/t.spd;
    assert.equal(t.spd,KITS[kind].stats.spd);
    F.turn=h; F.phase='menu'; F.now=h.next;
    const strip=F.forecast(6,1,false,[[t,0.7],[t,0.8]]);
    fightPush(F,t,0.7); fightPush(F,t,0.8);
    close(t.next-at,wait*cap); close(t.pushed,cap);
    assert.deepEqual(F.forecast(6,1,false).map(q=>q.id),strip.map(q=>q.id));
    assert.ok(fightPush(F,t,0.25).capped);
    h.next=1000; t.broken=true; t.skip=true;
    fightNextTurn(F); assert.equal(F.events.at(-1).type,'lost');
    close(fightPush(F,t,1).n,0);
    fightNextTurn(F); assert.equal(F.act.actor,t); close(t.pushed,0);
    const delay = fightPush(F,t,0.25).n;
    assert.ok(delay>0);
    const due=F.now+wait*(fightDelay(F,F.act)+delay);
    fightEndAction(F); close(t.next,due);
    const [G,hero,enemy]=trial(kind,tier,{foeLate:0.6});
    fightPush(G,enemy,1); close(enemy.pushed,cap); close(enemy.next-at,cap*wait);
    close(fightPush(G,hero,1).n,1);
  }
  // The turn strip must show the same first action after Break as the engine.
  // Place the hero between an expedited recovery and a normal one.
  for (const [tier, fraction] of [['fight',1],['elite',0.85],['boss',0.70]]) {
    for (const skips of [1,2]) {
      const [F,h,t]=trial('tusker',tier), wait=100/t.spd;
      t.broken=true; t.skip=skips; t.next=0;
      h.next=(skips-1+0.92)*wait;
      const order=F.forecast(skips+1);
      assert.equal(order[skips],fraction===1 ? h : t);
      h.next=(skips-1+0.78)*wait;
      assert.equal(F.forecast(skips+1)[skips],tier==='boss' ? t : h);
      h.next=(skips-1+0.92)*wait;
      assert.equal(t.skip,skips);
      for (let i=0; i<skips; i++) {
        fightNextTurn(F);
        assert.equal(F.events.at(-1).type,'lost');
        assert(t.broken);
        close(t.next-F.now,wait*(i===skips-1 ? fraction : 1));
      }
      fightNextTurn(F);
      assert.equal(F.turn,order[skips]);
      if (F.turn===t) assert(!t.broken);
    }
  }
  {
    const [F,h,t]=trial('tusker','boss');
    h.next=1000; t.skip=true; // a scripted skip without Break
    fightNextTurn(F); close(t.next-F.now,100/t.spd);
    t.next=1000; h.next=F.now; h.broken=h.skip=true;
    fightNextTurn(F); close(h.next-F.now,100/h.spd);
  }
  for (const tier of ['fight','elite','boss']) for (const status of ['frozen','stun','sleep']) {
    const [F,h,t]=trial('tusker',tier);
    h.next=1000; t.fx[status]={n:1}; fightPush(F,t,1);
    fightNextTurn(F); assert.equal(F.events.at(-1).type,'lost'); close(fightPush(F,t,1).n,0);
    close(t.next-F.now,100/t.spd);
  }
  {
    const team=party('duelist',['marlinspike']), {F,u,t}=team;
    t.next=0.25; const at=t.next;
    fightPush(F,t,0.2);
    play(team,'coup');
    assert.ok(t.pushed>0.15); close(t.next-at,t.pushed*100/t.spd);
    assert.ok(t.pushed<=0.5 && u.a5Tied[t.id]===1);
  }
  console.log('Act starts, encounter scaling, spell costs, free casts, stacked refunds, Break recovery, skipped turns, pushes, counters and forecast passed.');
}`, ctx);
