// Matched encounters, using the same presets as the enemy census.
// node tools/balance/focus.js [tabs] [normal seeds] [boss seeds]
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),z=require('node:zlib');
const {execFileSync}=require('node:child_process');
const [tabs='1',n='10',b='96',profile='main']=process.argv.slice(2);
const follow=profile==='follow';
const base=fs.readFileSync(path.join(__dirname,'../audit/fights.js'),'utf8');
const ix=base.indexOf('  const want = ROWS.filter(');
if(ix<0)throw Error('Recheck setup in fights.js');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hyuu-focus-')),job=path.join(dir,'job.js'),out=path.join(dir,'result.json');
const dest=path.resolve(__dirname,'../../docs/balance');
fs.writeFileSync(job,base.slice(0,ix)+'\nreturn ('+simulate.toString()+')();\n}');
try{
  execFileSync(process.execPath,[path.resolve(__dirname,'../audit.js'),job,out,tabs,
    JSON.stringify({areas:[1,2,3,4,5,6],gifts:true,n:+n,b:+b,follow})],{stdio:'inherit',env:{...process.env,SHOW:'0'}});
  const rows=JSON.parse(fs.readFileSync(out));
  fs.mkdirSync(dest,{recursive:true});
  if(follow && rows.length!==4*3*n)throw Error('Recheck affected formations');
  fs.writeFileSync(path.join(dest,follow?'openers.json.gz':'focus.json.gz'),z.gzipSync(JSON.stringify(rows)));
  fs.unlinkSync(out);
}finally{
  fs.unlinkSync(job);
  if(!fs.existsSync(out))fs.rmdirSync(dir);
}

function simulate(){
  introSnap=()=>null;
  introStart=Stage.use=Run.endRun=CampTalk.arrive=()=>{};
  const original=Run.makeMap, maps=new Map();
  Run.makeMap=function(r,act=1){
    // No node is visited in an isolated probe. Copy the inert layout,
    // then make the draft independent of map generation as well.
    if(!maps.has(act))maps.set(act,original.call(this,makeRng(721+act),act));
    return structuredClone(maps.get(act));
  };
  const startRun=Run.start;
  Run.start=function(seed){
    const res=startRun.apply(this,arguments);Run.s.r=makeRng(seed*53+7);return res;
  };
  const groups=['spindle','fogfang','kite','miller','porter','coldblades','quiet','tiger','unseen'];
  if(A.follow)groups.push('oilman');
  const output=[],oldAI=KITS.whaler.ai;
  let j=0;
  for(const R of ROWS){
    if(A.follow&&!['Two Storm Kites','Gleaner and Kite','The Rank and the Spindle','The Oil Man and the Line Walker'].includes(R.name))continue;
    const boss=R.st==='boss'&&R.e.kinds.includes('whaler');
    if(!boss && !(R.act>=4 && ['early','late'].includes(R.st)&&R.e.kinds.length>=2&&R.e.kinds.some(k=>groups.includes(k))))continue;
    for(let i=0;i<(boss?A.b:A.n);i++){
      if(j++%N!==S)continue;
      const seed=(A.follow?6173:4099)+i;
      let inputs;
      for(const test of (A.follow?['base','partial','open']:boss?['base','whaler','rotate']:['base','open','pace','normals'])){
        const backup={};
        function edit(id,k){
          if(MOVES[id]?.delay>0){backup[id]=MOVES[id].delay;MOVES[id].delay*=k;}
        }
        if(test==='whaler')for(const id of ['whlOld','whlBoom','whlWatch'])edit(id,.8);
        if(test==='rotate')KITS.whaler.ai=function(F,u){
          const id=oldAI.apply(this,arguments);
          if(id!=='whlWatch')return id;
          // Keep the original cooldown on the Watching slot. Trade the tell
          // and its damage buff for a standard single hit in this slot.
          u.mem.t_whlMorning=u.mem.n;
          return u.mem.last='whlMorning';
        };
        Math.random=rng(seed*37+R.act);
        Bank.lore={archer:[]};Bank.aff={};Bank.seen={};
        const s=party(R.act,...R.set,seed*13+R.act*1000);
        s.rv2Met=s.rv3Met=s.s3Met=true;
        App.F=null;App.auto=true;
        Run.fight({...R.e},boss?'boss':'fight');
        const F=App.F,bot=botMake(F,{seed:seed*31+7,skill:.65,auto:true});
        const team=F.units.concat(F.bench||[]).filter(h=>h.side==='hero');
        const signature=JSON.stringify([F.seed,F.rng.state(),bot.r.state(),Bank.lv,Bank.story.ups,Bank.arts,s.boons,
          [s,...s.party].map(p=>p.gear),team.map(h=>[h.kind,h.hp,h.od,h.focus,h.st])]);
        if(inputs&&inputs!==signature)throw Error('Unmatched '+R.name+' '+seed);
        inputs=signature;
        const mob=F.units.filter(u=>u.side==='enemy'&&!u.passive);
        const target=boss?mob.find(h=>h.kind==='whaler'):mob.find(h=>groups.includes(h.kind));
        if(!target)throw Error('No target '+R.name);
        const before=target.next,ready=Math.min(...F.living('hero').map(h=>h.next));
        if(['open','normals'].includes(test)&&!F.mods.foeLate)target.next=Math.min(before,ready+.01);
        if(test==='partial'&&!F.mods.foeLate)
          target.next=Math.min(before,Math.max(ready+.01,F.now+.85*(before-F.now)));
        if(['pace','normals'].includes(test))for(const id of KITS[target.kind].moves||[])edit(id,.85);
        const row={test,act:R.act,area:Math.ceil(R.act/3),name:R.name,stage:R.st,kind:target.kind,seed,earlier:target.next<before,
          enemy:0,own:0,party:0,streak:0,chain:0,tell:0,old:0,big:0,mend:0,heal:0,ben:0,after:0};
        for(const h of team){
          let hp=h.hp;
          Object.defineProperty(h,'hp',{enumerable:true,configurable:true,get(){return hp;},set(v){
            if(v>hp){row.heal+=v-hp;if(F.act?.id==='benediction')row.ben+=v-hp;}hp=v;
          }});
        }
        let prev,p=0,e=0,healGap=0;
        for(let frame=0;!F.over&&frame<1500/STEP;frame++){
          botStep(bot);F.step();
          const a=F.act;
          if(a&&a!==prev){
            prev=a;
            if(a.actor.side==='hero'){
              row.party++;e=0;row.streak=Math.max(row.streak,++p);
              if(a.id==='benediction'){row.mend++;row.after=Math.max(row.after,++healGap);}
            }else{
              row.enemy++;p=0;healGap=0;row.chain=Math.max(row.chain,++e);
              if(a.actor===target){
                row.own++;
                if(A.follow && row.own===1)row.opener=a.id;
              }
              if(a.id==='whlWatch')row.tell++;
              if(a.id==='whlOld')row.old++;
              if(a.id==='whlBig')row.big++;
            }
          }
          F.events.length=0;
        }
        if(!F.over)throw Error('Timeout '+R.name);
        Object.assign(row,{win:F.over==='won',damage:F.stats.taken,seconds:Math.round(F.t),ko:team.some(h=>h.down)});
        output.push(row);
        KITS.whaler.ai=oldAI;
        for(const id in backup)MOVES[id].delay=backup[id];
      }
    }
  }
  return output;
}
