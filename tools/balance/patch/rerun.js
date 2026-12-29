// Controlled replay of the two party edits. The Juggler is isolated from these routes.
// node tools/balance/patch/rerun.js [roads|warrior|crew|team] [tabs]
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const assert = require('node:assert/strict'), zip = require('node:zlib');
const {execFileSync} = require('node:child_process');
const docs = path.resolve(__dirname, '../../../docs/balance'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hyuu-patch-'));
const script = file => fs.readFileSync(path.resolve(__dirname, file + '.js'), 'utf8').replace(/\r/g,'');
const results = file => JSON.parse(zip.gunzipSync(fs.readFileSync(path.join(docs, file+'.json.gz'))));
const save = (name,rows) => {
  fs.mkdirSync(path.join(docs,'patch'), {recursive:true});
  fs.writeFileSync(path.join(docs,'patch',name+'.json'), JSON.stringify(rows)+'\n');
};
function replace(src,from,to) {
  if(src.split(from).length!==2)throw Error('Recheck job boundary '+from);
  return src.replace(from,()=>to);
}
function section(src,from,to) {
  const start=src.indexOf(from), end=src.indexOf(to,start+1);
  assert(start>=0 && end>start, 'Check fixture '+from);
  return src.slice(start,end);
}
const [suite='roads',tabs='2'] = process.argv.slice(2);
function run(src,args={}){
  const job=path.join(tmp,'job.js'), dest=path.join(tmp,'results.json');
  fs.writeFileSync(job,src);
  execFileSync(process.execPath,[path.resolve(__dirname,'../../audit.js'),job,dest,tabs,JSON.stringify(args)],
    {env:{...process.env,SHOW:'0'},stdio:'inherit'});
  return JSON.parse(fs.readFileSync(dest));
}
// Only the before arm uses overrides. Leave the implementation under test intact.
function rules() {
  const cap = OD_GAIN.warriorUltCap, power = OFT.power;
  if(cap!==24 || power(3,1)!==1.89 || power(4,1)!==1.69 || power(5,1)!==1.53)throw Error('Check live settings');
  return before=>{
    OD_GAIN.warriorUltCap = before ? Infinity : cap;
    OFT.power = before ? (n,f)=>({3:2.15,4:1.34}[n]||1.53)*(f>=3?.58:f===2?.74:1) : power;
  };
}
function roads(){
  const attr=script('../../audit/attrition');
  let src=script('../road');
  for(const [key,from,to] of [
    ['SETUP','  if (!window.__errs)','  function journey('],
    ['REWARD','    function reward()','    function stop('],
    ['LEVELS','        const q = Levels.award','        if (act === last']
  ]) src=replace(src,'// '+key,section(attr,from,to));
  src=replace(src,'  function journey(', '  const arm=('+rules+')();\n  function journey(');
  src=replace(src,'test=config; row=null;', 'arm(record); test=config; row=null;');
  const rows=run(src,{tests:['base','patched'],areas:[1,2,3,4,5,6],n:32,seed0:0});
  const key=r=>r.area+'/'+r.seed;
  const by=(list,test)=>new Map(list.filter(r=>r.test===test).map(r=>[key(r),r]));
  const archive=by([...results('attempts'),...results('retest')],'base');
  const pre=by(rows,'base'), post=by(rows,'patched');
  assert.equal(pre.size,192);assert.equal(post.size,192);
  const summary=[];
  for(const [id,a] of pre){
    assert.deepStrictEqual(a,archive.get(id),'Different starting replay '+id);
    const b=post.get(id);
    let identical=0, matched=0, firstChange=null;
    const changed=[];
    for(const [i,f] of b.fights.entries()){
      const g=a.fights[i];
      if(!g)continue;
      assert(f.matched && g.name===f.name);
      matched++;
      const normalized={...f,matched:false};
      if(JSON.stringify(g)===JSON.stringify(normalized))identical++;
      else { firstChange??=g.name;changed.push({i,before:g,after:normalized}); }
    }
    summary.push({area:a.area,seed:a.seed,before:a.won,after:b.won,matched,identical,firstChange,
      fightsBefore:a.fights.length,fightsAfter:b.fights.length,changed});
  }
  save('roads',summary.sort((a,b)=>a.area-b.area||a.seed-b.seed));
  console.log('Clears, before and after',...['before','after'].map(k=>summary.filter(r=>r[k]).length));
  console.log('Matching and identical fights',...['matched','identical'].map(k=>summary.reduce((n,r)=>n+r[k],0)));
}
function warrior(){
  let driver=script('../skills/warrior');
  // The old probe applied a cap at the logging hook. Remove that intervention.
  driver=replace(driver,"if (mode === 'cap') n -= over;",'');
  driver=replace(driver,"for (mode of ['live', 'cap']) {","for (mode of ['live', 'cap']) { arm(mode==='live');");
  const rows=run('async (S,N,A)=>{const arm=('+rules+')();const build='+script('../../audit/build-stress')+
    '\n;const paired='+driver+'\n;return paired(S,N,A,build);}');
  const sort=(a,b)=>a.act-b.act||a.skill-b.skill||a.seed-b.seed;
  rows.sort(sort);
  const archive=JSON.parse(fs.readFileSync(path.join(docs,'skills/warrior.json'))).sort(sort);
  assert.equal(rows.length,192);
  assert.deepStrictEqual(rows,archive,'Previously measured trial and live patch differ');
  const stats=[];
  for(const act of [12,15,17,18])for(const timing of [.65,1]){
    const pool=rows.filter(x=>x.act===act&&x.skill===timing);
    const tally=key=>Object.fromEntries(['won','foe','turns','cast','chains','seconds'].map(k=>[k,pool.reduce((n,r)=>n+r[key][k],0)]));
    stats.push({act,timing,n:pool.length,before:tally('live'),after:tally('cap')});
  }
  console.log('Matched all saved Furnace trials and live baselines');
  save('warrior',stats);
}
function crew(){
  // Reuse the audit's exact no-crit, no-spread, full-input combat fixture.
  let src=script('../skills/crew');
  src=src.slice(0,src.indexOf('  try {'));
  src=replace(src,'const base = OFT.power,','const arm=('+rules+')(),');
  src=replace(src,'mode, pair, marks) {','mode, pair, marks, reserve) {');
  src=replace(src,'AU.at(kind, level)','AU.at(kind, reserve?.kind===kind ? reserve.level : level)');
  src=replace(src,'    const friends =','    if(reserve?.down){const h=F.bench.find(u=>u.kind===reserve.kind); h.down=true; h.hp=0;}\n    const friends =');
  src=replace(src,section(src,'    const coefficients =','    const id = pair'),"    arm(mode==='before');\n");
  src=replace(src,"cmd: pair ? 'skill' : 'team'","cmd: pair===KITS.hero.ult ? 'ult' : pair ? 'skill' : 'team'");
  src=replace(src,'return {damage:', 'return {charge: friends[0].od, damage:');
  const rows=run(src+'return ('+script('casts')+'\n)(S,N,measure,roster,arm);\n}');
  const old=JSON.parse(fs.readFileSync(path.join(docs,'skills/crew.json')));
  const teams=rows.filter(r=>r.size>2&&!r.reserve),pairs=rows.filter(r=>r.size===2);
  const uneven=rows.filter(r=>r.reserve);
  assert.equal(uneven.length,48);
  for(const r of uneven){
    const ref=teams.find(t=>t.level===30&&t.targets===1&&t.crew===r.crew);
    for(const k of ['before','after'])assert.equal(r[k].down,ref[k].damage);
  }
  const solo=rows.filter(r=>r.size===1);
  assert.equal(teams.length,66); assert.equal(pairs.length,20); assert.equal(solo.length,3);
  for(const r of solo){
    assert.equal(r.before.damage,r.after.damage);
    assert.equal(r.after.charge,Math.min(24,r.before.charge));
    if(r.id==='furnace')assert.equal(r.before.charge,76);
    if(r.id==='lastEmber')assert.equal(r.before.charge,24);
  }
  for(const r of teams){
    if(r.targets!==2){
      const saved=old.find(x=>x.crew===r.crew && x.level===r.level && x.targets===r.targets);
      assert.equal(r.before.damage,saved.live);
      assert.equal(r.after.damage,saved.revised);
    }
    assert.equal(r.after.charge,24);
    if(r.size===5)assert.equal(r.before.damage,r.after.damage);
  }
  for(const r of pairs){
    const saved=old.find(x=>x.id===r.id);
    assert.equal(r.before.damage,r.marks?saved.marked:saved.live);
    assert.equal(r.before.marks,r.marks?saved.markedAfter:saved.after);
    assert.equal(r.after.damage,r.before.damage);
    assert.equal(r.after.marks,r.before.marks);
    if(r.crew.startsWith('hero+'))assert.equal(r.after.charge,24);
  }
  for(const n of [3,4]){
    const adds=teams.filter(x=>x.size===n).flatMap(x=>teams.filter(y=>y.size===n+1 && y.level===x.level &&
      y.targets===x.targets && x.crew.split('+').every(k=>y.crew.includes(k))).map(y=>[x,y]));
    console.log(n+' to '+(n+1),adds.length,'cases, drops',...['before','after'].map(k=>adds.filter(([a,b])=>b[k].damage<a[k].damage).length));
    assert(adds.every(([a,b])=>b.after.damage>a.after.damage));
  }
  save('casts',rows.sort((a,b)=>a.size-b.size||a.crew.localeCompare(b.crew)||a.level-b.level||a.targets-b.targets||a.marks-b.marks||
    (a.reserve||'').localeCompare(b.reserve||'')||b.reserveLevel-a.reserveLevel));
}
function team(){
  const rows=run('async (S,N,A)=>{const arm=('+rules+')();const build='+script('../../audit/build-stress')+
    '\n;const paired='+script('team')+'\n;return paired(S,N,A,build,arm);}',{n:8});
  assert.equal(rows.length,96);
  save('team',rows.sort((a,b)=>a.act-b.act||a.size-b.size||a.seed-b.seed));
}
try{
  if(suite==='roads')roads();
  else if(suite==='warrior')warrior();
  else if(suite==='crew')crew();
  else if(suite==='team')team();
  else throw Error('Unknown suite '+suite);
}finally{
  for(const file of ['job.js','results.json'])if(fs.existsSync(path.join(tmp,file)))fs.unlinkSync(path.join(tmp,file));
  fs.rmdirSync(tmp);
}
