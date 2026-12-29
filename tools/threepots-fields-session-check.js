'use strict';
// node tools/threepots-fields-session-check.js
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {TP}=require('./threepots-lab-core'), Fields=require('./threepots-fields');
const sessions=require('./threepots-fields-session');
const read=file=>fs.readFileSync(require.resolve('./threepots-'+file),'utf8');
const initial={games:7,won:{gate:2},lost:{dealer:4},coll:['b1'],fresh:{b1:1},
  deck:['b1','b2'],decks:[[],['b3']],cup:{rounds:[1]},seen:{choice:1}};

// Use the actual iframe bridge. Each persisted snapshot should already
// contain the complete game record and any prize awarded with it.
function hosted(at,options={}) {
  const messages=[],job={at,save:initial,here:['dealer','gate'],pay:{one:10,three:30},...options};
  const host=vm.runInNewContext(read('host')+'\nTPHost;',{
    window:{name:'threepots:'+JSON.stringify(job),parent:{postMessage:m=>messages.push(structuredClone(m))}}
  });
  const save=host.save;
  const game={...TP,host,save,parts:{...TP.parts,keep:()=>host.keep(save)}};
  return {host,save,messages,game,s:sessions.create(game)};
}
function play(s,winner,id='dealer',series=1) {
  assert(s.begin(id,false,series));
  assert(!s.begin(id));
  assert(s.dealt());
  assert(s.dealt());
  assert(s.finish(winner));
  assert(!s.finish(0));
}
{
  const {s,host,save,messages}=hosted('road',{owed:[['xMason','Shell Beast']]});
  assert(!s.begin('gate'));
  assert(!s.begin('gate',true));
  play(s,1);
  assert.equal(host.res,'lose');
  assert.equal(save.lost.dealer,5);
  play(s,null);
  play(s,0);
  assert.equal(host.res,'win');
  assert.equal(save.won.dealer,1);
  assert.equal(save.games,10);
  assert.deepEqual(s.prizes,['xDealer']);
  assert.match(s.note,/The Old Hand/);
  assert.deepEqual(messages[2].save,{...initial,won:{gate:2,dealer:1},lost:{dealer:5},games:10,
    coll:['b1','xDealer'],fresh:{b1:1,xDealer:1}});
  delete save.fresh.xDealer;
  play(s,0);
  assert.equal(save.coll.length,2);
  assert(!save.fresh.xDealer);
  assert(!s.note);
  assert.deepEqual(s.prizes,[]);
  assert.equal(host.owed.length,1);
  assert.deepEqual(messages.map(m=>m.threepots),Array(4).fill('save'));
}
{
  const {s,host,save}=hosted('town',{area:6,here:['smith','gate','charm','judge'],
    met:['xMagistrate'],owed:[['xTamer','Tamer']]});
  assert(!s.begin('dealer'));
  assert(!s.begin('boss'));
  assert(!s.begin('scholar',true));
  play(s,0,'smith');
  assert.equal(save.fresh.xGrinder,1);
  play(s,0,'charm');
  assert(!save.coll.includes('xTamer'));
  assert.equal(host.owed.length,1);
  play(s,0,'judge');
  assert.equal(save.won.judge,1);
  assert(!save.coll.includes('xSun'));
  assert(!s.note);
  host.met.push('xSun');
  play(s,0,'judge');
  assert.equal(save.fresh.xSun,1);
  assert.match(s.note,/Black Sun/);
  assert(!hosted('cards').s.begin('dealer'));
}
{
  const {s,game,messages,host}=hosted('fire');
  assert(!s.begin('gate'));
  assert(s.begin('dealer',true));
  s.dealt();
  assert(!s.finish(0));
  assert(s.begin('dealer'));
  assert(!s.finish(0)); // Still looking at the opening hand.
  s.cancel();
  assert.equal(messages.length,0);
  assert.equal(host.res,null);
  play(s,null);
  assert(s.next);
  assert(!s.begin('dealer',true));
  play(s,0,'dealer',3); // A replay cannot change the wager.
  assert(!s.next);
  assert.equal(s.score,'');
  assert.match(s.note,/10 gold/);
  assert.deepEqual(messages.filter(m=>m.threepots==='pay').map(m=>m.n),[10]);
  assert.equal(messages.filter(m=>m.threepots==='sat').length,1);
  assert(!s.begin('dealer'));
  assert(!sessions.create(game).begin('dealer'));
}
for (const final of [0,1]) {
  const {s,host,messages,save}=hosted('fire');
  play(s,1,'dealer',3);
  assert(s.next);
  assert.equal(s.score,'0-1');
  play(s,null);
  assert.equal(s.score,'0-1');
  play(s,0);
  assert(s.next);
  assert.equal(s.score,'1-1');
  assert(!messages.some(m=>m.threepots==='pay'));
  play(s,final);
  assert.equal(s.score,final?'1-2':'2-1');
  assert.equal(host.res,final?'lose':'win');
  assert.equal(save.games,11);
  assert.equal(save.won.dealer,final?1:2);
  assert.equal(save.lost.dealer,final?6:5);
  assert.deepEqual(s.prizes,['xDealer']);
  assert.deepEqual(messages.filter(m=>m.threepots==='pay').map(m=>m.n),final?[]:[30]);
  assert.equal(messages.filter(m=>m.threepots==='sat').length,1);
  assert(!s.next);
  s.cancel();
  assert.deepEqual(s.prizes,['xDealer']);
  assert(!s.begin('dealer'));
}
{
  const {s}=hosted('fire');
  play(s,0,'dealer',3);
  assert.deepEqual(s.prizes,['xDealer']);
  play(s,0);
  assert.deepEqual(s.prizes,['xDealer']);
  assert.equal(s.note,'+30 gold');
}
{
  const {s,messages}=hosted('fire');
  assert(s.begin('dealer',false,3));
  s.dealt();
  s.cancel();
  assert(!s.finish(0));
  assert(!s.begin('dealer'));
  assert.deepEqual(messages,[{threepots:'sat'}]);
}
const town=TP.FOES.map(f=>f.id);
const won=Object.fromEntries(town.map(id=>[id,1]));
{
  // Dealer as the seventh win must not also be the rematch.
  const {s,save}=hosted('town',{here:town,save:{...initial,won:{...won,dealer:0}}});
  play(s,0);
  assert.deepEqual(s.prizes,['xDealer']);
  assert(!save.won.boss);
  play(s,1);
  assert(!save.won.boss);
  play(s,0);
  assert.equal(save.won.boss,1);
  assert.deepEqual(s.prizes,['xAllIn']);
  assert.match(s.note,/All In/);
  play(s,0);
  assert.equal(save.won.boss,1);
  assert.equal(save.coll.filter(k=>k==='xAllIn').length,1);
  assert.deepEqual(s.prizes,[]);
  for (const at of ['road','fire']) {
    const other=hosted(at,{save:{...initial,won}});
    play(other.s,0);
    assert(!other.save.won.boss);
    assert(!other.s.cupReady());
  }
}
const qualified={...initial,won:{dealer:1},cup:null};
for (const job of [{here:town},{save:qualified}]) {
  const {s,messages}=hosted('town',job);
  assert(!s.cupReady());
  assert.equal(s.cupStart(),null);
  assert(!messages.length);
}
for (const size of [3,6,7]) {
  const eligible=['xMason','xHunter','xBearer','xStranger','xInk','xSable'];
  const coll=TP.FOES.filter(f=>f.id!=='judge').map(f=>f.prize);
  const {s,save,game}=hosted('town',{here:town.slice(0,size),area:6,
    save:{...qualified,coll},owed:[['xSun','Black Sun']],
    met:[...eligible,...eligible,'xOx','xRival','xAllIn','xSun']});
  assert(s.cupReady());
  assert.equal(s.cupFoe,null);
  const first=s.cupStart(), cup=save.cup;
  assert.equal(s.cupFoe,first);
  assert.equal(cup.rounds[0].length,size===7?8:4);
  assert.equal(new Set(cup.rounds[0]).size,cup.rounds[0].length);
  assert(!s.begin(first,true));
  assert(!s.begin(town.find(id=>id!==first)));
  assert(s.begin(first));
  s.cancel();
  assert(!cup.done);
  assert.equal(s.cupStart(),first);
  play(s,0,first);
  assert.equal(s.prizes.length,1);
  assert.equal(cup.won[0],s.prizes[0]);
  const opponent=s.cupFoe;
  s.cancel();
  assert.equal(s.cupFoe,null);
  assert.deepEqual(s.prizes,[cup.won[0]]);
  const resumed=sessions.create(game);
  assert.equal(resumed.cupStart(),opponent);
  if (size===7) play(resumed,0,resumed.cupFoe);
  assert.equal(resumed.cupRound,'CUP FINAL');
  play(resumed,0,resumed.cupFoe);
  assert.equal(resumed.cupFoe,null);
  assert.equal(resumed.prizes.length,4);
  assert.equal(resumed.prizes.at(-1),'xRival');
  assert(!/Steven/i.test(resumed.note));
  assert.equal(save.cups,1);
  assert(cup.done && !cup.out);
  assert.equal(cup.rounds.at(-1)[0],'you');
  assert.equal(cup.won.length,size===7?5:4);
  assert(cup.won.every(id=>eligible.includes(id) && save.fresh[id]));
  assert.equal(new Set(save.coll).size,save.coll.length);
  assert(!save.coll.includes('xSun'));
  resumed.cupStart();
  for (let i=0;i<(size===7?3:2);i++) play(resumed,0,resumed.cupFoe);
  assert.equal(save.cups,2);
  assert(!resumed.prizes.includes('xRival'));
  assert.equal(save.coll.filter(id=>id==='xRival').length,1);
}
for (const result of [1,null,'quit']) {
  const {s,save}=hosted('town',{here:town,save:qualified});
  const first=s.cupStart();
  if (result==='quit') {
    assert(s.begin(first));
    s.dealt();
    s.cancel();
  } else play(s,result,first);
  assert.equal(s.cupFoe,null);
  assert(save.cup.out && save.cup.done);
  assert.deepEqual(Array.from(save.cup.rounds,r=>r.length),[8,4,2,1]);
  assert(!save.cups && !s.prizes.length);
}
{
  // Resume a legacy bracket with the player on the right. A Dealer final
  // pays the normal signature and Rival, but cannot replace a town rematch.
  const cup={rounds:[['gate','smith','dealer','you'],['dealer','you']],won:['xMason'],out:false,done:false};
  const {s,save}=hosted('town',{here:town,save:{...initial,won,cup,coll:['xMason']}});
  assert.equal(s.cupStart(),'dealer');
  play(s,0);
  assert.deepEqual(s.prizes,['xDealer','xRival']);
  assert(!save.won.boss);
  assert.equal(save.cup.won[0],'xMason');
}
// The standalone browser records only distinct free-play victories.
{
  const save=structuredClone(initial),writes=[];
  const game={...TP,host:null,save,parts:{...TP.parts,keep:()=>assert.fail('Classic save written')}};
  const s=vm.runInNewContext(read('fields-unlocks')+'\n'+read('fields-session')+'\nTPFieldSession.create(TP);',{
    TP:game,TPFields:Fields,localStorage:{getItem:()=>null,setItem:(k,v)=>writes.push([k,JSON.parse(v)])}
  });
  assert(!s.cupReady());
  assert.equal(s.cupStart(),null);
  assert(s.begin('smith',true));
  s.dealt();
  s.finish(0);
  play(s,1);
  play(s,null);
  play(s,0,'judge');
  play(s,0,'judge');
  assert.deepEqual(writes,[['tp.fields.wins.1',['judge']]]);
  assert.deepEqual(save,initial);
}
console.log('Fields sessions passed road, town, campfire, watch, Dealer rematch, Ember Cup and standalone reward checks.');
