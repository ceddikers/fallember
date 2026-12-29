// Matched All of Us casts. Compare the same fight with each reserve down and standing.
// node tools/audit.js tools/audit/team-floor.js out.json 2
async (S,N,A) => {
  if (!window.__errs || Store.canWrite) throw Error('Use disposable audit tabs');
  const rest=['mage','duelist','archer','healer'], rows=[], max=1e6;
  KITS.tusker={...KITS.tusker,weak:[],resist:[],immune:[]};
  Bank.story.bonds={lv:{},moves:Object.keys(PAIR_MOVES)};
  Bank.story.beatShell=true;
  let index=0;
  function cast(list,level,count,mode,reserve,low,down,grade,seed) {
    const random=mode==='seeded', varied=mode==='armor'||random;
    const heroes=list.map((kind,i)=>{
      Bank.lv[kind]=AU.at(kind,kind===reserve ? low : mode==='twoReserves' && i===3 ? 15 : level);
      const {hp,st}=fighterWith(kind,['weapon','armor','charm'].map(slot=>({id:'base_'+kind+'_'+slot,lv:0})));
      return {kind,stats:{...st,crit:random?25:0},hpMax:hp,hp:Math.ceil(hp/4),od:OD_MAX,x:160-i*45,y:220+i*20};
    });
    const enemies=Array.from({length:count},(_,i)=>({kind:'tusker',hpMax:max,stagMax:varied?55+i*10:max,
      stats:{eva:0,plate:varied?4+i*3:0,def:varied?72-i*13:20,res:varied?21+i*19:20},x:400+i*70,y:240}));
    const F=App.F=makeFight({heroes:heroes.slice(0,3),bench:heroes.slice(3),enemies},
      {seed,od:true,defK:100,windows:'normal',kindle:false});
    if(down){const h=F.bench.find(h=>h.kind===reserve);h.down=true;h.hp=0;}
    const lead=F.living('hero')[0], foes=F.living('enemy'), target=foes[varied?count-1:0];
    if (mode==='ko') foes[1].hp=foes[1].hpMax=2000;
    const hp=foes.map(e=>e.hp);
    if(!random){
      for(const h of F.living('hero').concat(F.bench))h.luck=h.burnLuck=-100;
      F.spreadRng=()=>0.5; F.fxRng=()=>0.999;
    }
    F.phase='menu'; F.turn=lead; F.firstTry=null;
    const forecast=grade==='clean'&&!random&&mode!=='ko'?foreseeDamage(F,lead,target,MOVES.allOfUs):null;
    if(!F.choose({cmd:'team',target:target.id}) || F.act?.id!=='allOfUs')throw Error('Invalid cast');
    const act=F.act, pc=act.pc, keys=grade==='clean'?pc.keys.length:grade==='good'?3:1;
    for(let i=0;i<keys;i++)F.press(pc.keys[i],pc.t0+0.45+0.28*i);
    while(F.act===act && F.t<150){F.step();F.events.length=0;}
    if(F.act===act || pcGrade(pc)!==grade || !F.teamUsed)throw Error('Bad timing '+[grade,pc.i]);
    const hits=foes.map((f,i)=>hp[i]-Math.max(0,f.hp));
    if (forecast!==null && forecast!==max-target.hp) throw Error('Preview drift '+[list,count,mode,forecast,max-target.hp]);
    return {hits,damage:hits.reduce((a,b)=>a+b,0),forecast,selected:max-target.hp,
      charge:lead.od,blows:act.blows.length,stagger:foes.map(f=>f.stag),rng:[F.critRng.state?.(),F.spreadRng.state?.()]};
  }
  for(let mask=0;mask<16;mask++){
    const crew=['hero',...rest.filter((_,i)=>mask&(1<<i))];
    if(crew.length<3)continue;
    for(const level of [30,50])for(const count of [1,2,3]){
      if(index++%N!==S)continue;
      const after=cast(crew,level,count,'equal',null,null,false,'clean',1);
      rows.push({crew:crew.join('+'),level,count,mode:'equal',after});
    }
    for(const reserve of rest.filter(k=>!crew.includes(k))) {
      const cases=[[29,1],[25,1],[15,1],[1,1],[15,2],[15,3],
        [1,3,'armor'],[15,2,'armor','good'],[15,1,'armor','miss'],
        [15,1,'seeded','clean',21],[15,3,'seeded','clean',52],[1,2,'seeded','good',111]];
      for(const [low,count,mode='plain',grade='clean',seed=1] of cases){
        if(index++%N!==S)continue;
        const sample=down=>cast([...crew,reserve],30,count,mode,reserve,low,down,grade,seed);
        const before=sample(true), after=sample(false);
        if(after.hits.some((h,i)=>h<before.hits[i])) throw Error('Damage drop '+JSON.stringify({crew,reserve,low,count,mode,grade,seed,before,after}));
        rows.push({crew:crew.join('+'),level:30,reserve,low,count,mode,grade,seed,before,after});
      }
    }
  }
  for(const reserve of rest) for(const fourth of rest.filter(k=>k!==reserve)) {
    const crew=['hero',...rest.filter(k=>k!==reserve&&k!==fourth),fourth];
    for (const mode of ['twoReserves','ko']) {
      if (index++%N!==S) continue;
      const sample=down=>cast([...crew,reserve],30,3,mode,reserve,1,down,'clean',1);
      const before=sample(true),after=sample(false);
      if(after.hits.some((h,i)=>h<before.hits[i]))throw Error('Damage drop '+JSON.stringify({crew,reserve,mode,before,after}));
      rows.push({crew:crew.join('+'),level:30,reserve,low:1,count:3,mode,before,after});
    }
  }
  return rows;
}
