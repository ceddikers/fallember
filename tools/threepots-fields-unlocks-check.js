'use strict';
// node tools/threepots-fields-unlocks-check.js
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const F=require('./threepots-fields'), {TP}=require('./threepots-lab-core');
const X=require('./threepots-fields-unlocks');
const lists={...F.rosters,...F.featured}, original=structuredClone(lists);
const roster=[
  ['dealer','Crossroads','xDealer'],['smith','Steel rush','xGrinder'],
  ['gate','Stone circle','xRoped'],['scholar','Second wind','xPilgrim'],
  ['spar','Wild leaves','xFell'],['charm','Lucky draw','xTamer'],['judge','Last Call','fKnife']
];
const foes=roster.map(r=>r[0]);
const protectedByArea=[
  'xMason xHunter xBearer xStranger xInk xSable',
  'xSun xSix xShroud xCollector xSaint xNobody xAsOne xReaper xDrummer xOutrider',
  'xHands xHaru xMagistrate',
  'xClimber xJuggler xPilot xHost xHarbour xTailor',
  'xWhaler xAdmirals xKeeper xWeather xModel xLodger'
].map(row=>row.split(' '));
const gated=protectedByArea.flat();
const won=Object.fromEntries(foes.map(f=>[f,1]));
const all={host:null,wins:foes};
const stages=[1,1,2,3,3,4,5,6];
assert.equal(X.stage({host:{},save:{won},wins:foes}),1);
assert.equal(X.stage({host:{area:3},save:{won},wins:foes}),3);
assert.equal(X.stage({host:null,save:{won}}),6);
assert.equal(X.stage({host:null,wins:['dealer','dealer','unknown']}),1);
assert.equal(X.stage({host:null,save:{won:{gate:2}}}),2);
assert(!X.allowed('l5x','judge',all));
assert(!X.allowed('not-a-card','dealer',all));
assert(!X.allowed('xGlass','smith',{host:{area:4}}));
assert(X.allowed('xGlass','smith',{host:{area:5}}));
assert(!X.allowed('xRoped','smith',{host:{area:1}}));
assert(X.allowed('xRoped','gate',{host:{area:1}}));
assert(!X.allowed('xDealer','charm',{host:{area:6},wins:foes}));
assert(X.allowed('xDealer','dealer',{host:{}}));
assert(X.allowed('xDealer','charm',{host:{},save:{coll:['xDealer']}}));
assert(!X.allowed('xDealer','charm',{host:null,wins:['spar']}));
assert(X.allowed('xDealer','charm',{host:null,wins:['dealer']}));
assert(!X.allowed('xAllIn','charm',{host:{area:1}}));
assert(!X.allowed('xAllIn','spar',{host:{area:6},wins:foes}));
assert(X.allowed('xAllIn','charm',{host:{},save:{won:{boss:1}}}));
assert(X.allowed('xAllIn','spar',all));
assert(!X.allowed('xRival','smith',{host:{met:['xRival']},save:{coll:['xRival']}}));
assert(!X.allowed('xRival',undefined,all));
assert.equal(X.name('judge',{host:{}}),'THE HOUSE');
assert(!gated.includes(X.portrait('xMagistrate','judge',{host:{}})));
assert.equal(X.name('judge',{host:{met:['xMagistrate']}}),'THE MAGISTRATE');
assert.equal(X.portrait('xMagistrate','judge',{host:{met:['xMagistrate']}}),'xMagistrate');

function safe(ids,foe,ctx) {
  const out=X.deck(ids,foe,ctx);
  assert(F.valid(out),foe);
  assert.deepEqual(out,X.deck(ids,foe,ctx));
  const final=X.deck(ids,foe,all);
  for(const [i,id] of out.entries()) {
    assert(X.allowed(id,foe,ctx),'Unexpected '+id+' against '+foe);
    if(ids[i]!=='xRival'&&X.allowed(final[i],foe,ctx)) assert.equal(id,final[i]);
  }
  return out;
}
for(const [foe,name,signature] of roster) {
  const ids=lists[name];
  const previous=new Set(),unlocked=safe(ids,foe,all);
  for(const [i,level] of stages.entries()) {
    const ctx={host:null,wins:foes.slice(0,i)};
    assert.equal(X.stage(ctx),level);
    const out=safe(ids,foe,ctx);
    for(const id of previous) assert(out.includes(id),'An original card disappeared');
    for(const [slot,id] of out.entries()) if(id===unlocked[slot]&&ids[slot]!=='xRival') previous.add(id);
    for(const [a,group] of protectedByArea.entries()) for(const id of group) {
      assert.equal(X.allowed(id,foe,ctx),level>a+1,id);
    }
    assert(out.includes(signature),foe+' signature');
  }
  const exclusive=Number(ids.includes('xRival'));
  assert.equal(unlocked.filter((id,i)=>id!==ids[i]).length,Math.max(exclusive,Number(!ids.includes(signature)))+Number(foe==='judge'));
  assert(unlocked.includes(TP.FOES.find(f=>f.id===foe).prize));
  assert.equal(safe(ids,undefined,all).filter((id,i)=>id!==ids[i]).length,exclusive);
  for(let area=1;area<=6;area++) {
    const ctx={host:{area},save:{won},wins:foes};
    const out=safe(ids,foe,ctx);
    assert(out.includes(signature),foe+' hosted signature');
    assert(!out.some(id=>gated.includes(id)));
    for(const id of gated) {
      assert(!X.allowed(id,foe,ctx));
      assert(X.allowed(id,foe,{host:{area,met:[id]}}));
      assert(X.allowed(id,foe,{host:{area,owed:[[id,'earned']]}}));
      assert(X.allowed(id,foe,{host:{area},save:{coll:[id]}}));
    }
  }
  assert.deepEqual(safe(ids,foe,{host:{area:6,met:gated},save:{coll:['xDealer','xAllIn']}}),unlocked);
}
// Cover the anonymous watch seat, including a custom deck made only of bosses.
const custom=gated.slice(0,20);
assert(!safe(custom,undefined,{host:{}}).some(id=>gated.includes(id)));
assert.deepEqual(safe(custom,undefined,all),custom);
assert.deepEqual(lists,original);

// Check every subset of defeated Fields opponents. The Dealer and finale
// rewards depend on who was beaten as well as the total number of wins.
for (let bits=0;bits<1<<foes.length;bits++) {
  const wins=foes.filter((_,i)=>bits&(1<<i)),ctx={host:null,wins};
  assert.equal(X.stage(ctx),stages[wins.length]);
  for (const [foe,name,signature] of roster) {
    const out=X.deck(lists[name],foe,ctx);
    assert(F.valid(out)&&out.includes(signature)&&!out.includes('xRival'));
    if (foe!=='dealer'&&!wins.includes('dealer')) assert(!out.includes('xDealer'));
    if (wins.length!==foes.length) assert(!out.includes('xAllIn'));
    for (const id of out) assert(X.allowed(id,foe,ctx));
  }
}

// Exercise the real campaign envelope without creating an iframe or running
// the host game's unrelated scene registrations.
const hostSource=fs.readFileSync(require.resolve('../js/cards'),'utf8').split("window.addEventListener('message'")[0];
for (const [story,act,expected] of [[{},1,1],[{cleared1:true},1,2],[{reach4:2},null,4],
    [{cleared1:true},13,5],[{cleared5:true},1,6]]) {
  const host=vm.runInNewContext(hostSource+'\nCards;',{
    URL,location:{href:'https://example.invalid/'},Bank:{story},Run:{s:act?{act}:null,bonusGold:n=>n},
    areaOf:s=>Math.ceil(s.act/3),Settings:{},uiMotion:()=>true,
    document:{createElement(){return {style:{},focus(){}};}}
  });
  Object.assign(host,{here:()=>[],met:()=>['xInk'],owed:()=>[],sat:()=>false,deal(){}});
  const frame={at:'fire',box:{appendChild(){}}};
  host.load(frame);
  const job=JSON.parse(frame.frame.name.slice('threepots:'.length));
  assert.equal(X.stage({host:job}),expected);
  assert(X.allowed('xInk','smith',{host:job}));
  assert(!X.allowed('xMagistrate','judge',{host:job}));
}

// Exercise the browser branch with inaccessible storage, corrupt state and
// unrelated standalone wins present on a hosted game.
const source=fs.readFileSync(require.resolve('./threepots-fields-unlocks'),'utf8');
const browser=(host,storage,extras={})=>vm.runInNewContext(source+'\nTPFieldUnlocks;',{
  TP:{...TP,host,save:null},TPFields:F,localStorage:storage,...extras
});
const denied={getItem(){throw Error('read');},setItem(){throw Error('write');}};
const ephemeral=browser(null,denied);
assert(!ephemeral.recordWin('unknown'));
for(const [i,foe] of foes.entries()) {
  assert(ephemeral.recordWin(foe));
  assert(!ephemeral.recordWin(foe));
  assert.equal(ephemeral.stage(),stages[i+1]);
}
let persisted='{';
const storage={
  getItem(k){assert.equal(k,'tp.fields.wins.1');return persisted;},
  setItem(k,v){assert.equal(k,'tp.fields.wins.1');persisted=v;}
};
const standalone=browser(null,storage);
assert.equal(standalone.stage(),1);
for(const foe of foes) standalone.recordWin(foe);
assert.deepEqual(JSON.parse(persisted),foes);
assert.equal(browser(null,storage).stage(),6);
const host=browser({},storage);
assert(!host.recordWin('judge'));
assert.equal(host.stage(),1);
assert(!host.allowed('xMason','dealer'));
assert(host.allowed('xDealer','dealer'));
assert(!host.deck(custom).some(id=>gated.includes(id)));
const malformed=browser(null,storage,{window:{parent:{},name:'threepots:{'},
  TP:{...TP,host:null,save:{coll:gated,won}}});
assert.equal(malformed.stage(),1);
assert(!malformed.recordWin('dealer'));
assert(!malformed.deck(custom).some(id=>gated.includes(id)));
console.log(foes.length+' Fields seats, '+gated.length+' protected cards, six campaign areas, standalone wins, watch, identities and private storage passed.');
