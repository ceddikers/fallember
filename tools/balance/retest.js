// Keep fresh seed validation separate from the exploratory campaign.
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../docs/balance'),raw=path.join(root,'retest.json.gz');
const args=process.argv.slice(2);
const data=args.length?args.flatMap(f=>JSON.parse(fs.readFileSync(f))):JSON.parse(z.gunzipSync(fs.readFileSync(raw)));
const original=JSON.parse(z.gunzipSync(fs.readFileSync(path.join(root,'attempts.json.gz'))));
const key=r=>r.area+'-'+r.seed;
const reference=new Map(original.filter(r=>r.test==='base').map(r=>[key(r),r]));
const baseline=new Map();
for(const r of data.filter(r=>r.test==='base')){
  if(baseline.has(key(r)))assert.deepStrictEqual(baseline.get(key(r)),r);
  baseline.set(key(r),r);
  if(reference.has(key(r)))assert.deepStrictEqual(reference.get(key(r)),r);
}
const roll=[];
for(const [test,rows] of Object.entries(Object.groupBy(data.filter(x=>x.test!=='base'),x=>x.test))){
  const vs=r=>baseline.get(key(r));
  for(const r of rows){
    if(test==='break6')assert(!reference.has(key(r)),'Fresh seed overlaps main batch');
    assert(r.locked);
    for(const [i,f] of r.fights.slice(0,vs(r).fights.length).entries()){
      const b=vs(r).fights[i];assert(f.matched&&b.name===f.name);
      assert.deepStrictEqual(f.draft,b.draft);
      assert.deepStrictEqual(Object.keys(f.heroes),Object.keys(b.heroes));
    }
  }
  for(const [area,a] of [['All',rows],...Object.entries(Object.groupBy(rows,r=>r.area))]){
    const n=fn=>a.filter(fn).length;
    const aWin=n(r=>r.won),bWin=n(r=>vs(r).won);
    const paired=a.flatMap(r=>r.fights.slice(0,vs(r).fights.length).map((f,i)=>[vs(r).fights[i],f]));
    const potions=i=>paired.reduce((s,p)=>s+(p[i].items.potion||0),0);
    const whaler=paired.filter(p=>p[0].name==='The Whaler');
    const w=i=>whaler.filter(p=>p[i].win).length;
    roll.push({test,area,attempts:a.length,baseWins:bWin,wins:aWin,gained:n(r=>!vs(r).won&&r.won),lost:n(r=>vs(r).won&&!r.won),
      matched:paired.length,basePotions:potions(0),potions:potions(1),whalers:whaler.length,baseWhalerWins:w(0),whalerWins:w(1)});
  }
}
if(args.length)fs.writeFileSync(raw,z.gzipSync(JSON.stringify(data),{level:9}));
fs.writeFileSync(path.join(root,'retest.json'),JSON.stringify(roll));
console.table(roll);
const trace=data.find(r=>r.seed===6566&&r.test==='whaler')?.fights.find(f=>f.name==='The Whaler');
if(trace)console.log('6566',trace.front,trace.win,trace.damage,trace.heals,trace.seq);
