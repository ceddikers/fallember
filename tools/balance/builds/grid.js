// Browser job. See run.js for the campaign fixture import and sharding.
async (S,N,A) => {
  if (!window.__errs) throw Error('Use the audit harness with a disposable browser');
  Store.canWrite = true;
  Bank.save = Sfx.play = Sfx.wind = () => {};
  Settings.windows = 'normal';
  Cutscene.play = (id,next) => next?.();
  Cutscene.playAnim = (id,ev,next) => next?.(0);
  Ember.start = next => next?.();
  hunterJoins = qsRoll = (s,e) => e;
  RunUI.open = function (m) { this.mode = m; };
  Coach.holds = () => false;
  NobRise.step = NobBoth.step = NobYours.step = null;
  // Only the boss definition is used. The party helper starts an area to
  // populate equipment and story flags. Reuse that area's map within a tab,
  // then reseed both draft and combat below, independently of map generation.
  const createMap = actMap, maps = new Map();
  actMap = s => {
    if (!maps.has(s.act)) maps.set(s.act, createMap(s));
    return structuredClone(maps.get(s.act));
  };
  // LOAD_FIXTURES

  // Every comparison starts with the same battle, ring values by hero,
  // draft, upgrades, wheel sector quantiles, timing and combat stream seeds.
  // Only a draft policy requests new cards. The legal pool can then differ.
  const preferences = {
    'Attack draft': 'jumpSpark tenthBlade gambit glassEdge loadedDice rhythm barbs crushing thirdSpell executioner changingTides repeatPerformance firstLight',
    'Guard draft': 'secondWind steady tightSpot stoneGuard safeLanding safeTogether shellWill',
    'Healing draft': 'phoenix warmLantern longSong bloodPrice evensong afterglow tagOut pitch deepBreath reapersDue',
    'Break draft': 'breaker rattle shatter everyoneIn headStart primer slipstream',
    'Follow-up draft': 'openShot looseMagic secondBlade fanFlames answerLight doubleUp teamSpirit safeTogether chargeUp everyoneIn standingBy cheapShot pileOn'
  };
  const order = {
    'Sophie + Tess': [1,3,2,4], 'Sophie + Celestia': [1,4,2,3],
    'Simon + Tess': [2,3,1,4], 'Simon + Celestia': [2,4,1,3], 'Tess + Celestia': [3,4,1,2]
  };
  const plans = { 'Speed spins': ['spd'], 'Guard spins': ['hp','def','res'], 'Crit spins': ['crit'] };
  function grow(k, lv, seed, build) {
    const roll = rng(seed+1), spin = rng(seed+2), plan = plans[build] || [LV_MAIN[k]];
    Bank.lv[k] = { lv:1, xp:0, gain:{} };
    for (let l=2; l<=lv; l++) {
      const e = Levels.roll(k,roll);
      const add = (stat, q) => Levels.bonus(e, stat, lvStone(lvWheel(k,stat) === LV_WHEEL_HIGH, false).find(w=>w.a1>q).n);
      add(plan[(l-2)%plan.length],spin());
      const second = spin();
      if (e.tier>=3) { e.first=e.bonus; e.bonus=null; add('hp',second); }
    }
  }
  function draft(s, n, build, seed, prior) {
    const list = preferences[build]?.split(' ') || [];
    const fixed = prior && !list.length;
    let preferred = 0;
    for (let i=0; i<n; i++) {
      // Anchor by pick number. Prevent e.g. follow-up eligibility from
      // advancing the random stream used to select later rewards.
      s.r = rng(seed*41 + i);
      const pick = rng(seed*53 + i);
      let e;
      if (fixed) e = prior[i];
      else {
        const options = Run.pick(i%5 < 2).filter(e => e && boonId(e)!=='blueprint');
        e = options[Math.floor(pick()*options.length)];
        for (const want of list) {
          const choice = options.find(c => boonId(c)===want);
          if (choice) { e=choice; break; }
        }
        if (!e) throw Error('Empty draft');
        if (boonWho(e)==='any') {
          const targets=anyFree(s,boonId(e));
          e = boonId(e)+'@'+targets[Math.floor(pick()*targets.length)];
        }
      }
      if (!e || e.endsWith('@undefined') || !boonOf(e)) throw Error('Bad card '+e);
      preferred += +list.includes(boonId(e));
      Run.gain(e);
    }
    if (s.boons.length!==n || (fixed && s.boons.join('|')!==prior.join('|'))) throw Error('Draft diverged');
    return preferred;
  }
  function fight(a, seed, build, prior, timing) {
    const area=Math.ceil(a/3), act=(a-1)%3+1;
    const level = build==='Level 40' ? 40 : build==='Level 50' ? 50 :
      Math.max(1,A.levels[a-1]+(build==='Level -2' ? -2 : build==='Level +2' ? 2 : 0));
    const ref = [0,0,1,2,2,6,7][area];
    const tier = build==='Earlier gear' ? [0,0,0,1,1,2,2][area] : build==='Crafted +2' ? [0,1,2,3,3,4,5][area] : ref;
    const temper = {'Base temper':0, 'Temper +2':2, 'Temper +5':5, 'Crafted +2':2, 'Ascended':5}[build];
    Math.random = rng(seed+101);
    const s = party(a,level,tier,0,0,seed);
    const team = [s,...s.party];
    const rings=rng(seed+211);
    let bill = 0;
    for (const [i,p] of team.entries()) {
      const k=p.kind || 'hero';
      if (k!==ALL[i]) throw Error('Roster drift');
      grow(k,Levels.level(k), seed*13 + i*71,build);
      for (const g of p.gear) {
        const x = GEAR[g.id];
        if (!x || !fitsWho(x,k)) throw Error('Bad gear '+g.id+' '+k);
        if (temper!=null) g.lv = temper;
        if (build==='Ascended' && x.slot!=='charm') g.lv+=Math.min(4,area-1);
        if (g.lv>gearLimit(x)) throw Error('Illegal upgrade');
        for (let j=0;j<Math.min(5,g.lv);j++) bill+=temperCost(x,j).embers;
        for (let j=5;j<g.lv;j++) bill+=ASCEND[j-5].embers;
      }
      p.hp=p.hpMax=fighterWith(k,p.gear).hp;
      p.od=Math.floor(rings()*OD_MAX);
    }
    applyArts();
    const n = [0,4,9,14][act];
    const preferred = draft(s,n,build,seed,prior);
    const boons = s.boons.slice();
    if (order[build]) s.party=order[build].map(i=>team[i]);
    for (const p of runParty(s)) p.set(Math.round(p.hpMax*0.85));
    App.F=null; App.auto=true; s.s3Met=s.rv2Met=s.rv3Met=true;
    const enc = (ACTS[a].enc?.boss || ENCOUNTERS.boss)[0];
    Math.random=rng(seed+113); s.r=rng(seed+127);
    Run.fight({...enc},'boss');
    if (!App.F && enc.kinds.includes('rival')) RunUI.event.choices[1].act();
    const F=App.F;
    if (!F?.odOn) throw Error('Missing fight '+a);
    const bot=botMake(F,{seed:seed*31+7,skill:timing/100,auto:true});
    const members=F.living('hero').concat(F.bench||[]);
    const enemies=F.living('enemy').reduce((v,h)=>v+h.hpMax,0);
    if (members.length!==team.length || members.slice(1).some((p,i)=>p.kind!==s.party[i].kind)) throw Error('Lineup mismatch '+a);
    const maxHp=members.reduce((v,h)=>v+h.hpMax,0);
    const down=new Set();
    let partyActions=0,enemyActions=0,last=null,follow=0,healTurns=0;
    while (!F.over && F.t<1800) {
      botStep(bot); F.step();
      for (const e of F.events) if (e.type==='follow') follow++;
      F.events.length=0;
      for (const h of members) if (h.down) down.add(h.kind);
      if (F.act && F.act!==last) {
        last=F.act;
        if (last.actor.side==='hero') { partyActions++; if (last.actor.kind==='healer') healTurns++; }
        else enemyActions++;
      }
    }
    const hp = members.reduce((v,h)=>v+Math.max(0,h.hp),0)/maxHp;
    if (!Number.isFinite(hp)||!['won','lost'].includes(F.over)) throw Error('Stalled '+[a,seed,build,F.over]);
    return {area,act,boss:enc.name,level,seed,build,timing,won:+(F.over==='won'),seconds:+F.t.toFixed(2),
      ko:+!!down.size,hp,partyActions,enemyActions,follow,preferred,healTurns,boons,bill,enemies,maxHp};
  }
  const rows=[];
  let j=0;
  for (let i=0;i<A.n;i++) for (let a=1;a<=18;a++) {
    if (A.extra && ![3,9,17,18].includes(a)) continue;
    if (j++%N!==S) continue;
    const seed=34771*a+17*(i+1);
    const profiles=['Reference','Level -2','Level +2','Base temper','Temper +2','Temper +5','Crafted +2'];
    if (a>=4) profiles.push('Earlier gear','Ascended');
    profiles.push(...Object.keys(plans),...Object.keys(preferences));
    if (a>=3) profiles.push(...Object.keys(order));
    if (a>=16) profiles.push('Level 40','Level 50');
    let prior;
    for (const build of profiles) {
      if (A.smoke && a!==3 && !['Reference','Ascended'].includes(build)) continue;
      if (a<=3 && build==='Base temper') continue; // reference is already untempered
      const row=fight(a,seed,build,prior,A.extra?50:65);
      if (!prior) prior=row.boons;
      rows.push(row);
    }
    if (i===0) {
      const replay=fight(a,seed,'Reference',null,A.extra?50:65);
      const saved=rows.find(r=>r.seed===seed && r.build==='Reference');
      if (JSON.stringify(replay)!==JSON.stringify(saved)) throw Error('Reference changed on replay at act '+a);
    }
  }
  return rows;
}
