// Node 22+. Merge batches, rejecting duplicate runs that don't agree.
// node tools/balance/summarize.js hyuu-timing.tmp.json hyuu-controls.tmp.json ...
// Or rerun with no inputs to regenerate from the saved gzip.
'use strict';
const fs=require('node:fs'), path=require('node:path'), z=require('node:zlib'), assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../docs/balance');
fs.mkdirSync(dir,{recursive:true});
const file=name=>path.join(dir,name);
const sources=process.argv.slice(2);
const raw=file('attempts.json.gz');
const data=sources.length?sources.flatMap(f=>JSON.parse(fs.readFileSync(f))):JSON.parse(z.gunzipSync(fs.readFileSync(raw)));
const id=r=>r.area+'/'+r.seed;
const runs=new Map();
for(const r of data){
  const key=r.test+'/'+id(r);
  // Older snapshots omitted the derived target label. Require identical
  // inputs, actions, resource changes, outcomes and timings on every replay.
  if(runs.has(key)){
    const other=runs.get(key);
    for(const [i,f] of r.fights.entries()){
      const prior=other.fights[i];
      if(prior && (prior.target||f.target))prior.target=f.target=prior.target||f.target;
    }
    assert.deepStrictEqual(r,other,'Different results for '+key);
  }
  runs.set(key,r);
}
const rows=[...runs.values()].sort((a,b)=>a.test.localeCompare(b.test)||a.area-b.area||a.seed-b.seed);
const sum=(a,f=x=>x)=>a.reduce((t,x)=>t+f(x),0);
const round=x=>Math.round(x*100)/100;
const avg=(a,f)=>a.length?round(sum(a,f)/a.length):null;
const rate=(a,f)=>avg(a,x=>f(x)?100:0);
const count=(a,f)=>a.filter(f).length;
const groups=(a,key)=>Object.entries(Object.groupBy(a,key));
const aggregate=(a,f)=>{const out={};for(const x of a)for(const [k,v] of Object.entries(f(x)))out[k]=round((out[k]||0)+v);return out;};
const heroNames={hero:'Ash',mage:'Sophie',duelist:'Simon',archer:'Tess',healer:'Celestia'};
const vs=r=>runs.get('base/'+id(r));
const all=r=>r.flatMap(x=>x.fights), team=f=>Object.values(f.heroes);
const levels=r=>r.fights.at(-1);
function summary(rs){
  const wins=count(rs,r=>r.won),n=rs.length,p=wins/n,Z=1.96,d=1+Z*Z/n,center=(p+Z*Z/(2*n))/d,margin=Z*Math.sqrt((p*(1-p)+Z*Z/(4*n))/n)/d;
  return {attempts:n,wins,winPct:round(100*p),low:round(100*(center-margin)),high:round(100*(center+margin))};
}
const campaign=[],acts=[],characters=[],encounters=[],road=[],ring=[],casts=[],matched=[],pairs=[],changes=[];
function stats(fs){
  return {fights:fs.length,defeats:count(fs,x=>!x.win),inHP:avg(fs,f=>f.hp),outHP:avg(fs,f=>f.after),frontIn:avg(fs,f=>f.front),frontOut:avg(fs,f=>f.frontOut),
    full:count(fs,f=>f.hp===100),unhurt:count(fs,f=>!f.damage),silent:count(fs,f=>!f.enemy),
    damage:avg(fs,f=>f.damage),heal:avg(fs,f=>sum(team(f),h=>h.heal)),over:avg(fs,f=>sum(Object.values(f.over))),
    party:avg(fs,f=>f.party),enemy:avg(fs,f=>f.enemy),ults:avg(fs,f=>f.ults),breaks:avg(fs,f=>f.breaks),
    items:sum(fs,f=>sum(Object.values(f.items))),swaps:sum(fs,f=>f.swaps),seconds:avg(fs,f=>f.t),
    focusIn:avg(fs.flatMap(team),h=>h.fp),focusOut:avg(fs.flatMap(team),h=>h.fpOut),odIn:avg(fs.flatMap(team),h=>h.od),odOut:avg(fs.flatMap(team),h=>h.odOut)};
}
for(const [test,rr] of groups(rows,x=>x.test)){
  const timing=Math.round(rr[0].skill*100);
  const controlled=rr[0].locked;
  const descriptor={test,timing,controlled};
  const linked=rr.filter(vs);
  const links=linked.flatMap(r=>{
    const b=vs(r);
    return r.fights.slice(0,b.fights.length).map((f,i)=>({r,b,f,g:b.fights[i],i}));
  });
  if(controlled){
    assert.equal(linked.length,rr.length);
    for(const {f,g} of links){
      assert(f.matched&&f.name===g.name&&f.lv===g.lv);
      assert.deepStrictEqual(f.draft,g.draft);
      assert.deepStrictEqual(Object.keys(f.heroes),Object.keys(g.heroes));
    }
  }
  const different=(f,g)=>f.name!==g.name||f.act!==g.act;
  const diff=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
  for(const [area,rs] of [['All',rr],...groups(rr,r=>r.area)]){
    const pool=all(rs),paired=rs.filter(vs),w=paired.filter(r=>r.won&&!vs(r).won).length,l=paired.filter(r=>!r.won&&vs(r).won).length;
    const flips=w+l;
    let prob=0,pr=.5**flips;
    for(let j=0;j<=Math.min(w,l);j++){prob+=pr;pr*= (flips-j)/(j+1);}
    const divergent=(fn)=>count(paired,r=>r.fights.some((f,i)=>vs(r).fights[i]&&fn(f,vs(r).fights[i])));
    const c={...descriptor,area,...summary(rs),baseWins:count(paired,r=>vs(r).won),gained:w,lost:l,
      pairedP:Math.min(1,+((2*prob).toFixed(4))),
      differentFoes:divergent(different),differentDraft:divergent((f,g)=>diff(f.draft,g.draft)),differentTeam:divergent((f,g)=>diff(Object.keys(f.heroes),Object.keys(g.heroes))),
      fights:pool.length,finalLevel:avg(rs.filter(r=>r.won),r=>r.end),smithGold:avg(rs,r=>r.smithGold),shopGold:avg(rs,r=>r.shopGold),shopBoons:sum(rs,r=>r.buys)};
    campaign.push(c);
    for(const [kind,fs] of groups(pool,f=>f.kind))encounters.push({...descriptor,area,kind,...stats(fs)});
  }
  for (const [act,fs] of groups(all(rr),f=>f.act)){
    const inAct=rr.map(r=>r.fights.filter(f=>String(f.act)===act)).filter(a=>a.length);
    const bosses=fs.filter(f=>f.kind==='boss');
    acts.push({...descriptor,area:Math.ceil(act/3),act:+act,boss:bosses[0]?.name??'—',
      reached:inAct.length,lvStart:avg(inAct,a=>a[0].lv),lvBoss:avg(bosses,f=>f.lv),bossAttempts:bosses.length,
      bossHP:avg(bosses,f=>f.front),bossWins:count(bosses,f=>f.win),clearPct:rate(inAct,a=>a.at(-1).kind==='boss'&&a.at(-1).win),
      ...stats(fs)});
  }
  const fights=all(rr);
  for(const [k,character] of Object.entries(heroNames)){
    const H=fights.map(f=>f.heroes[k]).filter(Boolean),active=H.filter(h=>Object.keys(h.uses).length>0);
    const use=aggregate(H,h=>h.uses),actions=sum(Object.values(use));
    characters.push({...descriptor,character,roster:H.length,active:active.length,actions,mode:H[0]?.mode,full:count(H,h=>h.od>=100),
      inOD:avg(H,h=>h.od),outOD:avg(H,h=>h.odOut),gainOD:avg(H,h=>h.odGain),spentOD:avg(H,h=>h.odSpent),
      inFP:avg(H,h=>h.fp),outFP:avg(H,h=>h.fpOut),gainFP:avg(H,h=>h.fGain),spentFP:avg(H,h=>h.fSpent),
      endEmpty:rate(active,h=>h.fpOut===0),hurt:avg(H,h=>h.hurt),recovered:avg(H,h=>h.heal)});
    for (const [id,n] of Object.entries(use))casts.push({...descriptor,character,id,uses:n,share:round(n*100/actions)});
  }
  for(const [source,values] of groups(rr.flatMap(r=>Object.entries(r.road)),x=>x[0])){
    const {count,used,waste,empty}=aggregate(values,v=>v[1]);road.push({...descriptor,source,count,used,waste,empty});
  }
  const od=aggregate(fights,f=>f.odSources);
  for(const [source,gain] of Object.entries(od))ring.push({...descriptor,source,gain,share:round(gain*100/sum(Object.values(od)))});
  if(test==='base')continue;
  for(const [kind,ls] of groups(links.filter(x=>!different(x.f,x.g)),x=>x.f.kind)){
    const m={...descriptor,kind,n:ls.length,flips:count(ls,x=>x.f.win!==x.g.win),sequence:count(ls,x=>diff(x.f.seq,x.g.seq))};
    for(const k of ['front','frontOut','damage','enemy','party','ults','breaks','t'])m[k]=avg(ls,x=>x.f[k]-x.g[k]);
    matched.push(m);
  }
  for(const r of linked){
    const b=vs(r),last=levels(r),prev=levels(b);
    pairs.push({...descriptor,area:r.area,seed:r.seed,base:b.won,win:r.won,baselineEnd:prev.name,end:last.name,
      shared:Math.min(b.fights.length,r.fights.length),differentFoes:r.fights.some((f,i)=>b.fights[i]&&different(f,b.fights[i]))});
  }
  for(const [k,character] of Object.entries(heroNames)){
    const common=links.filter(x=>x.f.heroes[k]&&x.g.heroes[k]&&!different(x.f,x.g));
    const x={...descriptor,character,n:common.length};
    for(const key of ['od','odGain','odSpent','hp','hurt','heal','fSpent'])x[key]=avg(common,t=>t.f.heroes[k][key]-t.g.heroes[k][key]);
    changes.push(x);
  }
}
const metrics={campaign,acts,characters,encounters,road,ring,casts,matched,pairs,changes};
fs.writeFileSync(file('campaign.json'),JSON.stringify(metrics));
if(sources.length)fs.writeFileSync(raw,z.gzipSync(JSON.stringify(rows),{level:9}));
console.table(campaign.filter(r=>r.area==='All'));
console.log('Unique journeys',rows.length,'fights',all(rows).length);
