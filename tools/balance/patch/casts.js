// A/B checks using the clean timing fixture in ../skills/crew.js.
(S,N,measure,roster,arm)=>{
  const rows=[];
  let i=0;
  function cast(crew,level,targets,pair,marks=0) {
    if(i++%N!==S)return;
    const sample=mode=>measure(crew,level,targets,mode,pair,marks);
    const size=pair===KITS.hero.ult?1:pair?2:crew.length;
    rows.push({id:pair||'allOfUs',crew:crew.slice(0,size).join('+'),size,
      level,targets,marks,before:sample('before'),after:sample('after')});
  }
  for(let mask=0;mask<16;mask++){
    const crew=['hero',...roster.filter((_,j)=>mask&(1<<j))];
    if(crew.length>=3)for(const level of [30,50])for(const targets of [1,2,3])cast(crew,level,targets);
    // Isolate a defeated or underlevelled reserve. The front three and all their gear stay put.
    if(crew.length===3||crew.length===4)for(const kind of roster.filter(k=>!crew.includes(k)))for(const level of [29,25,15]){
      if(i++%N!==S)continue;
      function sample(mode){
        const hit=down=>measure([...crew,kind],30,1,mode,null,0,{kind,level,down}).damage;
        return {down:hit(true),alive:hit(false)};
      }
      rows.push({id:'allOfUs',crew:crew.join('+'),size:crew.length,level:30,targets:1,marks:0,reserve:kind,reserveLevel:level,
        before:sample('before'),after:sample('after')});
    }
  }
  for(const [duo,id] of Object.entries(PAIR_MOVES)){
    const crew=[...new Set([...duo.split('+'),'hero','mage','duelist'])].slice(0,3);
    for(const marks of [0,5])cast(crew,50,1,id,marks);
  }
  const original=KITS.hero.ult;
  try {
    for(const id of ['lastEmber','twinEmbers','furnace']){
      KITS.hero.ult=id;
      cast(['hero','mage','duelist'],50,1,id);
    }
  } finally { KITS.hero.ult=original; arm(false); }
  // Probe mixed timing, learning, rate bonuses, separate awards and action reset.
  const u={side:'hero',kind:'hero',od:0,odMode:'warrior',mods:{odRate:0.25}};
  const F={odCount:{},odOn:true,living:()=>[u],act:{actor:u,move:{ult:true}}};
  for(const n of [4,4,4,4,4,2.5,4,4])fightOd(F,u,'warrior',n);
  if(u.od!==30||F.odCount['hero:warrior']!==8)throw Error('Mixed grade cap or learning count');
  fightOdBreak(F,{side:'enemy'},u);
  fightOdAny(F,u,OD_GAIN.fall);
  if(u.od!==55)throw Error('Break/kill');
  F.act={actor:u,move:{ult:true}};
  fightOd(F,u,'warrior',4);
  if(u.od!==60)throw Error('New action');
  u.od=0; F.act={actor:u,move:{}};
  for(let j=0;j<8;j++)fightOd(F,u,'warrior',4);
  if(u.od!==40)throw Error('Ordinary action');
  u.od=0; u.odMode='marksman'; F.act={actor:u,move:{ult:true}};
  for(let j=0;j<3;j++)fightOd(F,u,'marksman',OD_GAIN.crit);
  if(u.od!==45)throw Error('Marksman');
  return rows;
}
