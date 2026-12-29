// Browser job body, appended to the setup in audit/fights.js by run.js.
async () => {
  if (!window.__errs) throw Error('Disposable audit tabs only');
  introSnap = () => null;
  introStart = Stage.use = Run.endRun = CampTalk.arrive = Arena.save = () => {};
  // Repeated timing profiles reuse an identical unused road. Advance the
  // seeded generator by the exact draw count, preserving the boon draft.
  const originalMap=Run.makeMap;
  if (A.cache) {
    const maps=new Map(), generate=Run.makeMap;
    Run.makeMap=function(r,act=1) {
      const key=[r.state(),act].join('/');
      if(maps.has(key)) {
        const v=maps.get(key);
        for(let i=0;i<v.n;i++)r();
        if(r.state()!==v.state)throw Error('Map stream changed');
        return structuredClone(v.map);
      }
      let n=0;
      const count=()=>{n++;return r();};
      count.state=r.state;
      const map=generate.call(this,count,act);
      maps.set(key,{map:structuredClone(map),n,state:r.state()});
      return map;
    };
  }
  const round = n => +n.toFixed(4), add = (o,k,n=1) => o[k] = (o[k] || 0) + n;
  const rows = [], kits = {}, moves = {};
  let active;
  if(A.diagnoseJuggler) {
    // Diagnostic only. Do not pool these altered trials with the baseline.
    const original=KITS.juggler.onLand, down=jgDown;
    KITS.juggler.onLand=function(F,a,b) {
      if (active && b.def.jg==='hero' && !b.jgO) {
        const p=a.ju?.downs?.[b.def.juD]?.p;
        (active.r.missing ||= []).push({move:a.id,slot:b.def.juD,target:a.target?.kind,
          queued:b.tgt?.kind,assigned:p?.h?.kind,down:p?.h?.down,hasObject:!!p?.o,
          damage:b.dmg,air:a.actor.jgAir.filter(o=>o.k==='hero').map(o=>[o.who,o.how]),
          heroes:F.units.filter(o=>o.side==='hero').map(o=>[o.id,o.kind,+!!o.down,+!!o.jgUp])});
      }
      return original.apply(this,arguments);
    };
    jgDown=function(F,u,o) { if(o)return down.apply(this,arguments); };
  }
  // These hooks observe successful effects, including silent refreshes, and
  // admitted delay. They do not consume dice or change a combat decision.
  const push = fightPush, afflict = fightAfflict, odBreak = fightOdBreak;
  fightPush = function(F,u,p) {
    const v = push.apply(this, arguments), d = active?.enemies.get(u);
    if (d) { d.push += v.n; d.pushRequested += p; }
    return v;
  };
  fightAfflict = function(F,u,id,o) {
    const v = afflict.apply(this, arguments), d = active?.enemies.get(o?.by || F.act?.actor);
    if (v && active && FX[id].bad) {
      if (u.side === 'hero') {
        if (d) add(d.status,id);
        add(active.r.status,id);
      } else if (active.enemies.has(u)) add(active.enemies.get(u).received,id);
    }
    return v;
  };
  fightOdBreak = function(F,u) {
    const d = active?.enemies.get(u);
    if (d) d.breaks++;
    return odBreak.apply(this,arguments);
  };
  function describe(id) {
    const m = MOVES[id];
    if (m && !moves[id]) moves[id] = { name:m.name, who:m.who, delay:m.delay || 1,
      major:!!(m.ult || m.signature || m.banner || id === 'fgThaw'), ult:!!m.ult,
      inputs:(m.blows || []).filter(b => b.input === 'guard').length };
  }
  function setup(R,LV,seed) {
    const gear = A.gear ?? R.set[1];
    party(R.act, LV, gear, Math.round(R.set[2]*A.boons), Math.round(R.set[3]*A.boons), seed*13 + R.act*1000);
    const s = Run.s;
    s.rv2Met = s.rv3Met = s.s3Met = true;
    App.F = null; App.auto = true;
    if (R.st === 'arena') {
      odSaved(); // Seed a complete story.od before Arena.wear reads the picks.
      const {T,i,arenaRound} = R, run = ArenaReady[T.id].make();
      const G = { T:T.id, round:i, seed, run:run.id, s:Arena.seat(run,T,seed), arts:arCopy(run.arts)||{},
        lore:arCopy(run.lore)||[], odPick:arCopy(run.odPick)||null, pouch:{...POUCH_START} };
      Arena.wear(G);
      Arena.on = {kind:'row',T,G,i,R:arenaRound}; Arena.fight();
    } else {
      const e = {...R.e};
      if (R.st === 'opt' && e.kinds[0] === 'collector') {
        const P = COLLECT_EIGHT.slice(), q = rng(seed*5);
        e.cqPicks = [0,1,2].map(() => P.splice(Math.floor(q()*P.length),1)[0]);
      }
      if (R.duel1) Run.duel(e);
      else Run.fight(e, R.kind || (R.st === 'early' || R.st === 'late' ? 'fight' : R.st === 'opt' ? 'elite' : R.st));
      if (!App.F && R.solo != null) RunUI.event.choices[R.solo ? 0 : 1].act();
    }
    if (!App.F || !App.F.odOn) throw Error('Fight or charge mode missing');
    return App.F;
  }
  function play(R,skill,seed) {
    Math.random = rng(seed*37 + R.act);
    const lv = A.lvAt?.[R.name] || R.set[0] + A.lv;
    const F = setup(R,lv,seed), bot = botMake(F,{seed:seed*31+7,skill,auto:true});
    const enemies = new Map(), heroes = new Set(), actions = new Set();
    const r = { id:R.id,name:R.name,act:R.act,st:R.st,solo:R.solo,duel:!!R.duel1,skill,seed,lv,gear:R.set[1],
      party:0,enemy:0,regular:0,foeRegular:0,pMax:0,eMax:0,pRegMax:0,eRegMax:0,partyLost:0,
      damage:0,received:0,healed:0,healUses:0,healTurns:0,injuredTurns:0,mendTurns:0,
      first:null,firstHit:0,phases:[],resets:0,correct:0,forms:[],status:{},actions:[],denied:[],downs:0,
      worst:0,ult:0,foes:[],spent:0,slow:0 };
    active = { enemies,r };
    let p=0,e=0,pReg=0,eReg=0,follow=null,t0=null;
    function observe(u,initial) {
      if (enemies.has(u) || heroes.has(u)) return;
      const enemy = u.side === 'enemy';
      let d;
      if (enemy) {
        const kind = u.kind, kit = KITS[kind], name = kit.name;
        const list = kit.moves || [];
        list.forEach(describe);
        d = {kind,name,initial,hp:u.hpMax,def:u.st.def,res:u.st.res,spd:u.spd,bar:u.stagMax || 0,
          tier:enemyTurnTier(u),bossy:fightBossy(u),pushLimit:pushShare(u,1,0),pushRate:pushRes(u),
          recovery:breakWait({...u,broken:true,spd:100},1),actions:0,regular:0,first:null,firstHit:0,
          incoming:0,outgoing:0,status:{},received:{},hits:0,lost:{},breaks:0,push:u.pushed || 0,pushRequested:0,
          moves:[],down:null,disabled:0,brokenTime:0,slowTime:0,paraTime:0,stunTime:0,wait:0,slowWait:0};
        enemies.set(u,d); r.foes.push(d);
      } else heroes.add(u);
      // Observe clamped HP loss, including scripted changes, direct writes and
      // simultaneous damage and healing. The game's stats include overkill.
      let hp = u.hp;
      Object.defineProperty(u,'hp',{configurable:true,enumerable:true,get(){return hp;},set(next) {
        const diff = Math.max(0,hp) - Math.max(0,next); hp = next;
        if (diff > 0) {
          if (d) {
            d.incoming += diff; r.received += diff;
            if (next<=0 && d.down == null) d.down = r.party;
          } else {
            r.damage += diff;
            const a = F.act, source = enemies.get(a?.actor);
            if (source) {
              source.outgoing += diff;
              if (source.actions === 1) source.firstHit += diff;
              if (r.enemy === 1) r.firstHit += diff;
            }
          }
        } else if (diff < 0 && !enemy) r.healed -= diff;
      }});
    }
    for (const u of F.units.concat(F.bench || [])) observe(u,true);
    let unitN = F.units.length;
    function start(a) {
      if (!a || actions.has(a)) return;
      actions.add(a);
      const u = a.actor;
      observe(u,false);
      if (!a.free && follow) { if (u === follow && !a.phaseOpener) r.correct++; follow=null; }
      if (u.side === 'hero') {
        r.party++; r.pMax=Math.max(r.pMax,++p); e=0;
        if (!a.free) {
          eReg=0; r.regular++; r.pRegMax=Math.max(r.pRegMax,++pReg);
          if (F.units.some(h => h.side==='hero' && !h.down && h.hp < h.hpMax*.75)) {
            r.injuredTurns++;
            if (u.kind === 'healer') r.healTurns++;
          }
        }
        if (a.move.ult) r.ult++;
        if (a.move.blows?.some(b => b.heal || b.healParty || b.raise) || a.id==='useItem' && a.item?.heal) r.healUses++;
        if (a.id==='mendLight' || a.id==='benediction') r.mendTurns++;
        return;
      }
      const d = enemies.get(u); describe(a.id);
      if (d.first==null) d.first=r.party;
      if (r.first==null) r.first=r.party;
      d.actions++; d.moves.push(a.id); r.enemy++; r.eMax=Math.max(r.eMax,++e); p=0;
      if (!a.free) { pReg=0; d.regular++; r.foeRegular++; r.eRegMax=Math.max(r.eRegMax,++eReg); }
      if (a.phaseOpener) r.phases.push(a.id);
      r.actions.push([a.id,r.party,r.healUses,r.healed,r.damage,Number(!!a.free)]);
      if (!a.free && u.slow>0 && !(u.haste>0) && !a.phaseOpener) d.slowWait += (TEMPO.slow-1)*fightDelay(F,a);
    }
    const down = new Set();
    while (!F.over && F.t < A.cap) {
      const before=F.t;
      botStep(bot); F.step();
      if (unitN !== F.units.length) { unitN=F.units.length; for (const u of F.units) observe(u,false); }
      if (F.stats.turns && t0==null) t0=F.t;
      for (const v of F.events) {
        const u = v.unit;
        if (v.type === 'act') start(v.act);
        if (v.type === 'phaseReset') { r.resets++; follow=u; }
        if (v.type === 'nobForm') r.forms.push(v.n);
        if (v.type === 'lost' && u?.side==='hero') r.partyLost++;
        if (v.type === 'lost' && enemies.has(u)) {
          const d=enemies.get(u); add(d.lost,v.why || (u.broken?'break':'skip'));
          d.wait+=Math.max(0,u.next-F.now)*u.spd/100;
        }
        if (v.type === 'land' && v.act.actor.side==='enemy') {
          const d=enemies.get(v.act.actor); if (d) d.hits++;
          if (v.tempo?.kind==='slow' && d && v.tempo.unit.side==='hero') { add(d.status,'slow'); add(r.status,'slow'); }
        }
      }
      if (F.act && !actions.has(F.act)) start(F.act);
      // Track simulated seconds with the effect present. Overlapping
      // windows count once in disabled, Paralysis is probabilistic.
      if (t0!=null) {
        const dt=Math.max(0,F.t-before);
        for (const [u,d] of enemies) if (!u.down) {
          if (u.broken) d.brokenTime+=dt;
          if (u.slow>0) d.slowTime+=dt;
          if (u.fx?.paralyze) d.paraTime+=dt;
          if (u.fx?.stun || u.fx?.frozen) d.stunTime+=dt;
          if (u.broken || fxHelpless(u) || u.skip) d.disabled+=dt;
        }
      }
      for (const h of heroes) if (h.down) down.add(h);
      F.events.length=0;
    }
    for (const a of actions) {
      if (a.actor.side==='enemy' && (a.cut || a.bi < a.blows.length && a.blows.some(b => b.input==='guard' && !b.grade))) r.denied.push(a.id);
    }
    for (const [u,d] of enemies) {
      d.fled=!!u.fled;
      for (const k of Object.keys(d)) if (typeof d[k]==='number') d[k]=round(d[k]);
    }
    r.timeout=!F.over; r.won=Number(F.over==='won'); r.downs=down.size;
    if(F.osp) r.sparWinner=F.osp.win;
    r.time=round(F.t-(t0 || 0)); r.clock=round(F.now); r.bored=!!F.nobBored;
    return r;
  }
  for (const [id,road] of Object.entries(ROAD_EVENTS)) {
    const act=road.act, e=road.choices?.find(c=>c.fight?.kinds)?.fight;
    if (!SET[act] || !e || ROWS.some(q=>q.st==='opt' && q.e.kinds[0]===e.kinds[0])) continue;
    ROWS.push({st:id==='flatbit'?'spar':'event',act,e,kind:e.kind || 'fight',name:e.name,set:SET[act][1]});
  }
  for (const [k,q] of Object.entries(QS_KINDS)) {
    const act=q.area*3-1, e={name:KITS[k].name,kinds:[k],qs:true};
    ROWS.push({st:'hunt',act,e,kind:'fight',name:e.name,set:SET[act][1]});
  }
  for (const act of [2,5,8,11,14,17]) {
    const enc=actPool({act},'early')[0], name=enc.name+' and the Hunter';
    ROWS.push({st:'hunt',act,e:{name,kinds:[enc.kinds[0],'hunter'],hunter:true},kind:'fight',name,set:SET[act][0]});
  }
  if (A.stages.includes('arena')) for (const T of ARENA) for (const [i,arenaRound] of arRounds(T).entries()) {
    const e=Arena.enc(arenaRound);
    ROWS.push({st:'arena',act:T.area*3,name:T.name+' '+(i+1)+' · '+e.name,
      T,i,arenaRound,e,set:[T.lv,0,0,0]});
  }
  const originalRandom = Math.random;
  const want=ROWS.map((R,id)=>({...R,id})).filter(R=>(A.stages.includes(R.st) || (R.duel1 && A.stages.includes('duel'))) && (!A.only ||
    [].concat(A.only).some(o=>R.name.toLowerCase().includes(o.toLowerCase()))));
  let j=0;
  for (const R of want) for (const skill of A.skills) for (let i=0;i<(A.ns?.[R.st]??A.n);i++) {
    if (j++%N!==S) continue;
    const seed=A.seed0+i+1;
    try { rows.push(play(R,skill,seed)); }
    catch(x) { rows.push({name:R.name,st:R.st,seed,skill,error:String(x.stack||x).slice(0,550)}); }
    finally { active=null; if(R.st==='arena') Arena.off(); }
  }
  fightPush=push; fightAfflict=afflict; fightOdBreak=odBreak; Math.random=originalRandom; Run.makeMap=originalMap;
  if(!S) {
    for (const [kind,k] of Object.entries(KITS)) {
      if(!k.ai) continue;
      kits[kind]={name:k.name,boss:!!(k.boss || k.bossy),moves:k.moves||[],immune:k.immune||[],weak:k.weak||[],resist:k.resist||[],thing:k.thing};
      (k.moves || []).forEach(describe);
    }
    rows.push({kits,events:Object.entries(ROAD_EVENTS).flatMap(([id,q])=>(q.choices||[]).filter(c=>c.fight?.kinds).map(c=>[id,q.act,c.fight.name,c.fight.kinds]))});
    for (const [key,test] of Object.entries(checks)) {
      const options=key==='stockJuggler'
        ? {areas:[4],stages:['opt'],only:'Juggler',seed0:1370,n:4,skills:[.65],gifts:true}
        : {n:4};
      try { rows.push({check:key,result:await test(0,1,options)}); }
      catch(x) { rows.push({check:key,error:String(x.stack||x)}); }
    }
  }
  rows.push({moves});
  return rows;
}
