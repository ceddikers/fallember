// Force the shared move once, then play the rest with the standard Auto policy.
async (S,N,A,build,arm)=>{
  if(!window.__errs||Store.canWrite)throw Error('Run via tools/audit.js');
  const rows=[],setup=AU.run,start=Run.fight,choose=autoChoose,step=botStep;
  let size,log;
  AU.run=function(opts){
    return setup.call(this,{...opts,bench:opts.bench.slice(0,size-3)});
  };
  Run.fight=function(...args){
    Bank.story.bonds={lv:{},moves:Object.keys(PAIR_MOVES)};
    for(const p of [Run.s,...Run.s.party.slice(0,2)])p.od=OD_MAX;
    const result=start.apply(this,args),F=App.F,ash=F.living('hero').find(u=>u.kind==='hero');
    ash.next=Math.min(...F.units.map(u=>u.next))-.01;
    if(Object.keys(OFT.crew(F)).length!==size||ash.odMode!=='warrior')throw Error('Bad team setup');
    const init=JSON.stringify([F.rng.state(),F.units.concat(F.bench).map(h=>[h.kind,h.st,h.hp,h.hpMax,h.od,h.mods,h.focus,h.next])]);
    log={F,ash,init,counts:{},cast:null,foes:F.living('enemy')};
    return result;
  };
  autoChoose=function(F){
    if(!log.cast){
      const cmd={cmd:'team',target:F.living('enemy')[0].id};
      if(!OFT.ready(F)||!F.choose(cmd)||F.act?.id!=='allOfUs')throw Error('Could not open with team '+[F.turn?.kind,OFT.why(F)]);
      log.cast=F.act;
      log.hp=log.foes.map(h=>h.hp);
      return cmd;
    }
    return choose(F);
  };
  function measure(){
    if(log.cast&&log.F.act!==log.cast&&log.damage==null){
      log.damage=log.foes.reduce((sum,h,i)=>sum+log.hp[i]-Math.max(0,h.hp),0);
      log.charge=+log.ash.od.toFixed(2);
    }
  }
  botStep=function(bot){
    measure();
    const a=bot.F.act;
    if(a&&log.last!==a){
      log.last=a;
      const key=a.actor.side+'/'+a.actor.kind+'/'+a.id;
      log.counts[key]=(log.counts[key]||0)+1;
      let input=bot.o.seed;
      for(const c of key+'/'+log.counts[key])input=Math.imul(input^c.charCodeAt(0),16777619)>>>0;
      bot.r=makeRng(input);
    }
    return step(bot);
  };
  try{
    let j=0;
    for(const [act,lv] of [[12,25],[15,28],[17,30],[18,30]])for(size of [3,4,5])for(let i=0;i<A.n;i++){
      if(j++%N!==S)continue;
      const row={act,lv,size};
      let ref;
      for(const key of ['before','after']){
        arm(key==='before');
        const [r]=await build(0,1,{cases:[[act,lv]],modes:['main'],skill:.65,n:1,seed0:i});
        measure();
        const start=log.init+JSON.stringify([r.seed,r.boons]);
        if(ref&&start!==ref)throw Error('Mismatched initial conditions');
        ref=start;
        if(!log.cast||!(log.damage>0)||!log.F.over)throw Error('Incomplete team cast '+[act,i,size]);
        const {won,turns,foe,seconds,down}=r;
        row.boss=r.boss;row.seed=r.seed;
        row[key]={won,turns,foe,seconds,down,damage:log.damage,charge:log.charge};
      }
      if(size===5&&row.before.damage!==row.after.damage)throw Error('Five-member damage mismatch');
      rows.push(row);
    }
  }finally{
    arm(false); AU.run=setup;Run.fight=start;autoChoose=choose;botStep=step;
  }
  return rows;
}
