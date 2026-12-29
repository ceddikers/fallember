// node tools/balance/patch/juggler.js — one disposable audit tab. Never enable the old jgDown diagnostic guard.
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const assert = require('node:assert/strict'), {gunzipSync} = require('node:zlib'), {execFileSync} = require('node:child_process');
const docs = path.resolve(__dirname,'../../../docs/balance'), read = f => fs.readFileSync(path.resolve(__dirname,f),'utf8');
const opts = {gifts:true, seed0:1363, n:24, skills:[.65], only:'The Juggler', areas:[1,2,3,4,5,6],
  stages:['early','late','elite','boss','opt','arena','event','hunt','spar']};

function probe() {
  const check = (ok, why) => { if (!ok) throw Error(why); };
  // With the first throw still flying, a bad second release must leave its target and later blows alone.
  for (const state of ['unassigned','no object','KO','valid']) {
    const h = {down:state==='KO'}, p = state==='unassigned' ? null : {h,o:state==='no object'?null:{}};
    const first = {def:{juD:0},i:0,tgt:{}}, next = {def:{juD:1},i:1}, end = {def:{crash:true},i:2};
    const a = {blows:[first,next,end],bi:0,ju:{downs:[{},{p}]}};
    juRelease(a,1);
    check(a.target===first.tgt && a.blows[0]===first && a.blows[end.i]===end,state);
    if(state==='valid')check(p.gone && next.jgO===p.o && next.tgt===h && end.i===2,state);
    else check(!p?.gone && !a.blows.includes(next) && end.i===1,state);
  }
  const onLand = KITS.juggler.onLand, log = [];
  KITS.juggler.onLand = function(F,a,b) {
    if(!juIs(a) || b.def.juD==null) return onLand.apply(this,arguments);
    const d = a.ju.downs[b.def.juD], t = a.target;
    check(d.p?.gone && d.p.h===t && b.tgt===t && b.jgO===d.p.o && b.jgO.who===t.id,'Wrong release');
    check(b.L===a.t0+d.L && b.jgR===a.t0+d.r,'Shifted timing');
    const value = onLand.apply(this,arguments);
    check(!t.jgUp && !a.actor.jgAir.includes(b.jgO),'Stuck in ring');
    check(a.blows.every((q,i)=>q.i===i),'Bad queue index');
    log.push({seed:currentSeed,slot:b.def.juD,hero:t.kind,ko:!!t.down,damage:b.dmg});
    return value;
  };
  return log;
}

const fights = read('../../audit/fights.js'), boundary = fights.indexOf('  const want = ROWS.filter(');
const recorder = read('../foes/record.js'), start = 'function play(R,skill,seed) {';
assert(boundary>0 && recorder.includes(start));
const job = fights.slice(0,boundary)+`
  const [stock] = await (${fights})(0,1,A);
  let currentSeed;
  const checks = {}, log = (${probe})();
  const rows = await (${recorder.replace(start,start+' currentSeed=seed;')})();
  return [{stock,log}, ...rows.filter(r=>r.seed!=null)];
}`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'hyuu-juggler-')), file = path.join(tmp,'job.js'), out = path.join(tmp,'out.json');
try {
  fs.writeFileSync(file,job);
  execFileSync(process.execPath,[path.resolve(__dirname,'../../audit.js'),file,out,'1',JSON.stringify(opts)],{stdio:'inherit',env:{...process.env,SHOW:'0'}});
  const [{stock,log},...rows] = JSON.parse(fs.readFileSync(out));
  assert.deepEqual(stock.err,[]); assert.equal(stock.long,0);
  assert.deepEqual(rows.filter(r=>r.error || r.timeout),[]);
  assert.equal(rows.length,24); assert.deepEqual(stock.won,rows.map(r=>r.won));
  const archive = JSON.parse(gunzipSync(fs.readFileSync(path.join(docs,'foes/trials.json.gz'))));
  const old = archive.filter(r=>r.name===opts.only && r.skill===.65), completed = old.filter(r=>!r.error);
  assert.equal(completed.length,22);
  for (const r of completed) assert.deepEqual(rows.find(q=>q.seed===r.seed),r,'Changed seed '+r.seed);
  const recovered = old.filter(r=>r.error).map(({seed})=>{
    const {won,downs,time} = rows.find(r=>r.seed===seed), landings = log.filter(q=>q.seed===seed);
    assert(landings.some(q=>q.slot===2));
    return {seed,won,downs,time,landings};
  });
  assert.equal(recovered.length,2);
  const summary = {options:opts, before:{completed:completed.length,wins:completed.filter(r=>r.won).length,errors:2},
    after:{completed:rows.length,wins:rows.filter(r=>r.won).length,errors:0},exactMatches:completed.length,
    verifiedLandings:log.length,landingKOs:log.filter(r=>r.ko).length,recovered};
  console.log(JSON.stringify(summary));
  fs.mkdirSync(path.join(docs,'patch'),{recursive:true});
  fs.writeFileSync(path.join(docs,'patch/juggler.json'),JSON.stringify(summary,null,2)+'\n');
} finally {
  for(const f of [file,out])if(fs.existsSync(f))fs.unlinkSync(f);
  fs.rmdirSync(tmp);
}
