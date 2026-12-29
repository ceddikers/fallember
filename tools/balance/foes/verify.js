// Verify internal consistency and compare the optional diagnostic with stock.
'use strict';
const fs=require('node:fs'), path=require('node:path'), os=require('node:os'), zlib=require('node:zlib');
const assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../../docs/balance/foes');
const file=f=>path.join(dir,f);
const source=JSON.parse(zlib.gunzipSync(fs.readFileSync(file('trials.json.gz'))));
const dashboard=JSON.parse(fs.readFileSync(file('foes.json'),'utf8'));
const fights=source.filter(x=>x.foes);
const cases=Object.groupBy(fights,x=>[x.id,x.skill*100].join('/'));
let resets=0, openers=0;
for(const x of fights) {
  assert.equal(x.resets,x.correct,'Phase follow-up '+x.name+' '+x.seed);
  assert.ok(x.foes.every(d=>typeof d.actions==='number'&&d.disabled<=x.time+.025));
  assert.equal(x.enemy,x.foes.reduce((s,d)=>s+d.actions,0));
  assert.ok(x.time>=0&&x.damage>=0&&x.received>=0&&!x.timeout);
  openers+=x.phases.length;
  resets+=x.resets;
}
for(const d of dashboard){
  const rows=cases[d.id+'/'+d.timing];
  assert.equal(d.n,rows.length);
  assert.equal(d.wins,rows.filter(x=>x.won).length);
  assert.ok(rows.every(x=>x.name===d.encounter && x.act===d.act));
  const units=rows.flatMap(x=>x.foes.filter(u=>u.initial && u.kind===d.kind));
  assert.equal(units.length,d.appearances);
  assert.ok(units.every(u=>u.hp===d.hp&&u.def===d.def&&u.res===d.res&&u.bar===d.stagger),
    'Varying initial values for '+d.kind+' in '+d.encounter);
}
console.log(fights.length,'resolved trials,',dashboard.length,'rows,',openers,'phase openers,',resets,'resets');
if(process.argv[2]){
  const input=process.argv[2]==='juggler'?path.join(os.tmpdir(),'hyuu-foes-juggler.json'):process.argv[2];
  const test=JSON.parse(fs.readFileSync(input,'utf8')).filter(x=>x.foes);
  const main=fights.filter(x=>x.name==='The Juggler'&&x.skill===.65);
  const excluded=source.filter(x=>x.name==='The Juggler'&&x.error);
  const row=source.find(x=>x.check==='stockJuggler')?.result[0];
  assert.equal(test.length,main.length+excluded.length);
  for(const x of main)assert.deepEqual(test.find(t=>t.seed===x.seed),x);
  const missing=test.filter(x=>x.missing);
  assert.deepEqual(missing.map(x=>x.seed).sort(),excluded.map(x=>x.seed).sort());
  const result={stockRetestErrors:row?.err,matchingRecords:main.length,
    diagnostic:missing.map(({seed,won,missing})=>({seed,won,missing}))};
  fs.writeFileSync(file('juggler.json'),JSON.stringify(result,null,2)+'\n');
  console.log(main.length,'unchanged records,',missing.length,'missing landing records');
}
