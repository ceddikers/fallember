// Inject the fixture sections via campaign.js. This job runs only inside audit.js.
async (S, N, A) => {
  // SETUP
  const sum = (xs, f) => xs.reduce((t,x) => t+f(x),0), add = (d,k,n=1) => d[k]=(d[k]||0)+n;
  const json = JSON.stringify, copy = x => JSON.parse(json(x));
  const rnd0 = Math.random, originalOptions = autoOptions;
  let row, log, test, ringSource;
  if (OD_GAIN.breakBy !== 15 || OD_GAIN.breakAll !== 8 || REST_HEAL !== .35) throw Error('Baseline constants changed');
  // Observe effective ring gains AFTER mode gates, modifiers and caps.
  const od = fightOd, any = fightOdAny, br = fightOdBreak, oh = sigOverheal;
  fightOd = function(F,u,mode) {
    const prev = ringSource; ringSource = mode;
    const a=F.act;
    if(test==='cap' && mode==='warrior' && a?.actor===u && (a.move.ult||a.move.pair||a.move.team)){
      const n=Math.min(arguments[3],24-(a.auditSpent||0)); a.auditSpent=(a.auditSpent||0)+n;
      arguments[3]=n;
    }
    try { return od.apply(this, arguments); } finally { ringSource = prev; }
  };
  fightOdAny = function(F,u,n) {
    const prev = ringSource; ringSource ||= n===OD_GAIN.block?'block':n===OD_GAIN.fall?'kill':'other';
    try { return any.apply(this, arguments); } finally { ringSource = prev; }
  };
  fightOdBreak = function(F,foe,by) {
    if (row && foe.side==='enemy') row.breaks++;
    const prev = ringSource; ringSource = 'break';
    try { return br.apply(this, arguments); } finally { ringSource = prev; }
  };
  sigOverheal = function(F,u,h,n,a) {
    if (row && h.side==='hero') add(row.over,a.id||a.move.name,n);
    return oh.apply(this, arguments);
  };
  autoOptions = function(F) {
    const choices = originalOptions.apply(this, arguments);
    if (!row || !choices.length) return choices;
    if (test==='noItems') return choices.filter(c=>c.cmd!=='item');
    if (test==='rescue' && fightPouch(F)?.potion>0 && !F.auditPotion) {
      // One early intervention per encounter. Keep all the game's filters
      // on item legality. If the choice fails, Auto tries its ordinary list.
      const hurt=F.living('hero').filter(h=>h.hp/h.hpMax<.45 && pouchFits('potion',h))
        .sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax);
      if(hurt.length && autoBefore(F,F.turn,F.delayOf(MOVES.useItem,F.turn)).length){
        F.auditPotion=true;
        return [{cmd:'item',item:'potion',target:hurt[0].id},...choices];
      }
    }
    if (test==='saveUlt' && row.kind==='fight') {
      const keep = choices.filter(c=>c.cmd!=='ult' && !MOVES[c.move]?.pair && c.cmd!=='team');
      if (keep.length) return keep;
    }
    return choices;
  };
  function watch(F,u) {
    const c = row.heroes[u.kind] = { hp:u.hp, max:u.hpMax, od:u.od, fp:u.focus, mode:u.odMode,
      fGain:0, fSpent:0, odGain:0, odSpent:0, hurt:0, heal:0, uses:{} };
    for (const k of ['focus','od','hp']) {
      let v = u[k];
      Object.defineProperty(u,k,{configurable:true,enumerable:true,get(){return v;},set(n) {
        const delta = k==='hp' ? Math.max(0,n)-Math.max(0,v) : n-v;
        v=n;
        if (!delta || !row) return;
        if (k==='focus') return delta>0 ? c.fGain+=delta : c.fSpent-=delta;
        if (k==='od') {
          if (delta<0) c.odSpent-=delta;
          else { c.odGain+=delta; add(row.odSources,ringSource||'other',delta); }
          return;
        }
        if (delta<0) { c.hurt-=delta; return; }
        c.heal+=delta;
        const a = F.act;
        const id = a?.id || a?.move?.name;
        const direct = a?.actor?.side==='hero' && a.move?.blows?.some(b=>b.healParty||b.heal||b.raise);
        const src = direct ? id : a?.item || a?.move?.item || /item/i.test(id) ? 'item' : !a ? 'between turns' : 'other in action';
        add(row.heals,src,delta);
      }});
    }
  }
  function play(F,bot) {
    const units = () => F.units.filter(u=>u.side==='hero').concat(F.bench||[]);
    const heroes=units();
    heroes.forEach(h=>watch(F,h));
    let last=null, seq=[], swaps=0, lastBench=(F.bench||[]).map(h=>h.kind).join();
    const before = {...fightPouch(F)};
    for(let frame=0; !F.over && frame<1800/STEP; frame++) {
      botStep(bot); F.step();
      if (F.act && last!==F.act) {
        const a=F.act, u=a.actor, id=a.id||a.move.name;
        last=a;
        if (u.side==='hero') {
          row.party++; add(row.heroes[u.kind].uses,id);
          if (a.move.ult || a.move.pair) row.ults++;
        } else row.enemy++;
        const bench=(F.bench||[]).map(h=>h.kind).join();
        if(bench!==lastBench) { swaps++; lastBench=bench; }
        seq.push(id);
      }
      for (const e of F.events) if(e.type==='boon') add(row.procs,e.key);
      F.events.length=0;
    }
    if(!F.over) throw Error('Timed out '+[test,log.area,log.seed,F.def.name,F.act?.id]);
    for (const h of heroes) {
      const c=row.heroes[h.kind]; c.odOut=h.od; c.fpOut=h.focus; c.end=Math.max(0,h.hp);
    }
    for(const k in before) if(before[k]>fightPouch(F)[k]) row.items[k]=before[k]-fightPouch(F)[k];
    Object.assign(row,{win:F.over==='won',t:Math.round(F.t),swaps,seq,
      down:heroes.filter(h=>h.down).length, damage:F.stats.taken, pouch:sum(Object.values(before),x=>x)});
  }
  const share=(list)=>Math.round(100*sum(list,p=>Math.max(0,p.hp))/sum(list,p=>p.hpMax));
  const baseDelays={};
  // Road generation spends most of its time optimizing adjacent tiles. Reuse
  // only a pristine layout from this seed, with exactly the same dice consumed.
  const maps=new Map(), generate=Run.makeMap;
  Run.makeMap=function(r,act=1) {
    const key=[r.state(),act].join('/');
    if(maps.has(key)) {
      const v=maps.get(key);
      for(let i=0;i<v.n;i++)r();
      if(r.state()!==v.state)throw Error('Map stream changed');
      return copy(v.map);
    }
    let n=0;
    const count=()=>{n++;return r();};
    count.state=r.state;
    const map=generate.call(this,count,act);
    maps.set(key,{map:copy(map),n,state:r.state()});
    return map;
  };
  function journey(area,seed,config,tape,record) {
    test=config; row=null;
    const skill=({easy:.4,expert:.85,perfect:1})[test]||.65;
    const locked=!record && !['easy','expert','perfect','shops','natural6','naturalCombo'].includes(test);
    const lowRest=['rest','pair','all','naturalCombo'].includes(test);
    OD_GAIN.breakAll=['break6','pair','all','natural6','naturalCombo'].includes(test)?6:8;
    for(const id in baseDelays) MOVES[id].delay=baseDelays[id];
    function adjust(id,k){
      if(!(MOVES[id]?.delay>0))throw Error('Missing move '+id);
      baseDelays[id]??=MOVES[id].delay;
      MOVES[id].delay=baseDelays[id]*k;
    }
    const groups=['spindle','fogfang','kite','miller','porter','coldblades','quiet','tiger','unseen'];
    const road=['open','pace','normals','all','naturalCombo'].includes(test);
    if(['whaler','all','naturalCombo'].includes(test)){
      for(const id of ['whlOld','whlBoom','whlWatch'])adjust(id,0.8);
    }
    Math.random=rng(seed+103);
    Bank.lore={archer:[]}; Bank.aff={}; Bank.prints={}; Bank.seen={};
    const first=3*area-2,last=first+2,level=[0,1,7,12,18,23,28][area];
    const route=rng(seed+101);
    let pick=rng(seed+71),spin=rng(seed+29);
    const s=start(area,level,area>=5?area+1:area-1,seed);
    log={area,seed,test,skill,locked,fights:[],stops:[],road:{},won:false,shopGold:0,smithGold:0,buys:0,smiths:0};
    function credit(source,used,waste=0) {
      const d=log.road[source]||={count:0,used:0,waste:0,empty:0};
      d.count++; d.used+=used; d.waste+=waste; if(!used)d.empty++;
    }
    const health=()=>sum(runParty(s),p=>p.hp);
    function recover(name,k) {
      let used=0,waste=0;
      for(const p of runParty(s)) {
        const n=Math.round(p.hpMax*k),real=Math.min(n,p.hpMax-p.hp);
        p.set(p.hp+real); used+=real; waste+=n-real;
      }
      credit(name,used,waste);
    }
    // REWARD
    function stop(n) {
      if(!['treasure','shop','smith'].includes(n.type)) {
        s.at=n.id;s.path.push(n.id);s.n++;
        if(n.type==='rest') recover('rest',restShare(s,(lowRest?.30:REST_HEAL)+(s.restMore||0)));
        if(n.type==='well') recover('well',WELL_HEAL);
        if(/^duelist(Back|Meet)$/.test(n.event)) Run.join('duelist');
        if(/^pair(Back|Meet)$/.test(n.event)) {Run.join('archer');Run.join('healer');}
        return;
      }
      Run.enter(n);
      if(n.type==='treasure') return reward();
      const gold=s.gold;
      if(n.type==='smith') {
        const o=RunUI.smith.find(o=>smithCost(o.p)<=s.gold);
        if(o){s.gold-=smithCost(o.p);Run.temper(o.kind,o.p);log.smiths++;}
        log.smithGold+=gold-s.gold;
      } else if(test==='shops') {
        const rows=RunUI.rawRows(), mend=rows.find(r=>r.label?.startsWith('Heal ')&&r.price);
        if(!mend)throw Error('Missing mend');
        if(share(runParty(s))<80 && mend.price<=s.gold) {
          const hp=health(); mend.act(); const got=health()-hp;
          credit('shop',got,runParty(s).length*MEND.hp-got);
        }
        const buy=rows.find(r=>r.boon&&boonWho(r.boon)!=='any'&&r.ok!==false&&r.price<=s.gold);
        if(buy) {const g=s.gold;buy.act();if(s.gold<g)log.buys++;}
        log.shopGold+=gold-s.gold;
      }
    }
    for(let act=first;act<=last;act++){
      if(s.act!==act) throw Error('Act '+s.act);
      if(act>first){recover('sleep',1);s.campNext=false;}
      while(s.path.length<mapRows(s.map)) {
        const nodes=Run.next(), n=nodes[Math.floor(route()*nodes.length)];
        const step=log.stops.length, ref=tape[step], here={};
        if(record)tape.push(here);
        // Lock the random stream at each stop. Keep consequences (HP, OD,
        // spent bottles) but give each variant the same front row and draft.
        if(locked && ref) {
          s.r=makeRng(ref.r); Math.random=makeRng(ref.random);
          s.party.sort((a,b)=>ref.party.indexOf(a.kind)-ref.party.indexOf(b.kind));
          // Bench XP, level bonuses and lore are endogenous too. Preserve
          // missing HP when reapplying the reference maximum and equipment.
          pick=makeRng(ref.pick);spin=makeRng(ref.spin);
          s.boons=copy(ref.boons); Bank.lv=copy(ref.lv); Bank.arts=copy(ref.arts);
          Bank.story.ups=copy(ref.ups);
          [s,...s.party].forEach((p,i)=>{
            const max=ref.max[i];p.hp=Math.max(1,Math.min(max,p.hp+max-p.hpMax));p.hpMax=max;
            p.gear=copy(ref.gear[i]);
          });
          Bank.lore=copy(ref.lore); applyArts();
        }
        if(record) Object.assign(here,{r:s.r.state(),random:Math.random.state(),pick:pick.state(),spin:spin.state(),
          lv:copy(Bank.lv),arts:copy(Bank.arts),ups:copy(Bank.story.ups||{}),
          max:[s,...s.party].map(p=>p.hpMax),gear:copy([s,...s.party].map(p=>p.gear)),
          party:s.party.map(p=>p.kind),boons:copy(s.boons),lore:copy(Bank.lore)});
        Run.reveal(n);
        const key=[act,n.id,n.type,n.event].join('/');
        if(record)here.key=key;
        if(locked&&ref&&key!==ref.key)throw Error('Route changed '+[key,ref.key,area,seed,test]);
        log.stops.push(key);
        if(!['fight','boss','elite'].includes(n.type)){stop(n);continue;}
        if(test==='refill')recover('refill',1);
        App.F=null;App.auto=true;Store.canWrite=true;
        s.s3Met=s.rv2Met=s.rv3Met=true;
        RunUI.reward=null;
        const build=json([s.boons,Bank.lore,Bank.lv,Bank.story.ups||{},Bank.arts,[s,...s.party].map(p=>[p.kind,p.gear,p.hpMax])]);
        Run.enter(n);
        if(!App.F&&(s.rv2Duel||s.rv3Duel)&&RunUI.mode==='event')RunUI.event.choices[1].act();
        const F=App.F;
        if(!F||!F.odOn)throw Error('No fight '+key);
        const bot=botMake(F,{seed:seed*13+s.n*37,skill,auto:true});
        const front=F.units.filter(h=>h.side==='hero'),party=front.concat(F.bench||[]);
        const inputs=json([build,F.def.name,F.seed,bot.r.state(),F.rng.state(),party.map(h=>[h.kind,h.st,h.odMode]),F.units.filter(h=>h.side==='enemy').map(h=>[h.kind,h.hp,h.st,h.stagMax])]);
        if(record)here.inputs=inputs;
        if(locked&&ref&&inputs!==ref.inputs){
          const i=Array.from(inputs).findIndex((c,j)=>ref.inputs[j]!==c);
          throw Error('Loadout or seed mismatch '+[area,act,seed,test,key,i,ref.inputs.slice(i-25,i+70),inputs.slice(i-25,i+70)]);
        }
        const mob=F.units.filter(h=>h.side==='enemy'&&!h.passive);
        const target=n.type==='fight' && act>=4 && mob.length>=2 && mob.find(h=>groups.includes(h.kind));
        const edits=[];
        if(road && target){
          if(test!=='pace') {
            // Schedule one member just after the first ready hero. Never
            // accelerate the entire group or move it ahead of the player.
            const ready=Math.min(...front.filter(h=>!h.down).map(h=>h.next));
            if(target.next>ready+.01)target.next=ready+.01;
          }
          if(test!=='open') for(const id of KITS[target.kind].moves||[]) {
            if(MOVES[id]?.delay>0){adjust(id,.85);edits.push(id);}
          }
        }
        row={act,kind:n.type,name:F.def.name,lv:Levels.level('hero'),draft:s.boons.slice(),matched:!!(locked&&ref),
          hp:share(party),front:share(front),gold:s.gold,heroes:{},odSources:{},heals:{},over:{},items:{},procs:{},breaks:0,party:0,enemy:0,ults:0};
        if(target)row.target=target.kind;
        play(F,bot);
        for(const id of edits)MOVES[id].delay=baseDelays[id];
        row.after=share(party);row.frontOut=share(F.units.filter(h=>h.side==='hero'));
        const won=row.win;
        log.fights.push(row); row=null;
        if(!won)return log;
        // LEVELS
        if(act===last&&n.type==='boss'){log.won=true;log.end=Levels.level('hero');return log;}
        const up=sum(party.filter(h=>h.hp<=0),h=>Math.ceil(h.hpMax*PARTY_UP));
        if(up)credit('stand',up);
        const hp0=sum(party,h=>Math.max(0,h.hp))+up, nominal=Run.runMod('healAfter')*party.length;
        Run.afterFight(F,n.type);
        if(nominal)credit('after',health()-hp0,nominal-(health()-hp0));
        const hp=health();lvRunHp(q);if(q.length)credit('level',health()-hp);
        reward();
        if(n.type==='boss')break;
      }
    }
    throw Error('Final boss missing');
  }
  let j=0;
  for(let i=A.seed0;i<A.seed0+A.n;i++)for(const area of A.areas){
    if(j++%N!==S)continue;
    const seed=(i+1)*797+987, tape=[];
    maps.clear();
    let original;
    for(const config of A.tests){
      if(!original&&!['base','easy','expert','perfect','shops','natural6','naturalCombo'].includes(config))
        throw Error('Run base before matched tests');
      const run=journey(area,seed,config,tape,config==='base');
      if(config==='base')original=run;
      if(config==='mirror'&&json(run.fights.map(f=>({...f,matched:false})))!==json(original.fights))
        throw Error('Identity failed at '+[seed,area]);
      result.push(run);
    }
  }
  Math.random=rnd0;
  return result;
}
