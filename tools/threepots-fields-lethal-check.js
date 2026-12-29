'use strict';
// node tools/threepots-fields-lethal-check.js
// The renderer gets the excess on the frame that removes each print. It
// should never see it again on a later Chain bounce, Slay or Farewell.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./threepots-fields'),{TP}=require('./threepots-lab-core');
const feel={later(){},calm:false};
const seq=vm.runInNewContext(fs.readFileSync(__dirname+'/threepots-fields-sequence.js','utf8')+
  '\nTPFieldSequence',{TP,TPFields:F,TPFeel:feel,TPDeck:{},TPFieldBlades:{latch:.29},
  Proto:{t:0},structuredClone});
const card=(id,key,extra={})=>{
  const d=F.cards[id];
  return {id,key,hp:d.hp,max:d.hp,atk:d.attack,shield:d.traits.includes('shield'),boost:0,
    used:false,fresh:false,played:true,visited:0,moved:0,...extra};
};
const keys=view=>new Set(view.pots.flatMap(p=>p.rows.flat().map(c=>c.key)));
for(const w of [0,1])for(const calm of [false,true]){
  feel.calm=calm;
  function run(type,unit,foes,expected,allies=[]) {
    const s=F.newGame(F.featured['Last Call'],F.rosters['Wild leaves'],w,()=>.32);
    F.open(s,[],()=>.52);
    const p=s.pots[1], player=s.players[w];
    p.hp[w]=6;
    p.rows[w]=type==='play'?allies:[unit,...allies];
    p.rows[1-w]=foes;
    player.mana=7;
    player.hand=type==='play'?[unit]:[];
    const a=F.options(s).find(a=>a.t===type && a.p===1);
    assert.ok(a,'legal '+type);
    const old=structuredClone(s), control=structuredClone(s);
    assert.ok(F.act(control,a));
    const frames=seq.resolve(s,a),fallen={},deaths=[];
    assert.deepEqual(s,control,'observed and ordinary actions agree');
    const arena={s,changes(prev,a,eaten,next) {
      const remaining=keys(next),removed=new Set([...keys(prev)].filter(k=>!remaining.has(k)));
      for(const key of Object.keys(next.overkill||{}))assert.ok(removed.has(+key),'wrong death frame');
      for(const key of removed){
        assert.ok(!Object.hasOwn(fallen,key),'no repeated death');
        if(key===eaten)assert.equal(next.overkill?.[key],undefined);
        fallen[key]=next.overkill?.[key]??0;
        deaths.push([key,next.event]);
      }
      return ()=>{};
    }};
    if(frames.length)seq.stage(arena,old,a,unit,frames,0,[]);
    else assert.equal(type,'fold');
    assert.deepEqual(fallen,expected,type+' by '+unit.id);
    assert.deepEqual(s,control,'presentation leaves game state intact');
    return deaths;
  }
  run('attack',card('b2',60),[card('b2',70)],{60:1,70:1});
  run('attack',card('xKnight',60),[card('sMail',70)],{});
  run('attack',card('xReaper',60),[card('c4',70,{hp:2})],{70:5});
  run('attack',card('xSix',60),[card('b1',70),card('xNetter',71)],{70:5,71:0});
  run('attack',card('b2',60),[card('xRocket',70)],{70:2,60:0});
  run('shatter',card('xGlass',60),[card('b1',70)],{70:1});
  // Blade can kill a healthy 1/1. A Farewell can then remove the arriving
  // Blade on its own frame. Wounded cards and Stone do not take suit damage.
  run('play',card('b1',60),[card('b1',70)],{70:0});
  const retaliation=run('play',card('b1',60),[card('xRocket',70)],{70:0,60:0});
  assert.deepEqual(retaliation,[[70,'blade'],[60,'farewell']]);
  run('play',card('b1',60),[card('bCold',70)],{});
  run('play',card('b1',60),[card('b2',70,{hp:1}),card('s3',71)],{});
  run('play',card('b1',60),[card('b2',70)],{});
  run('play',card('xTailor',60),[card('xKite',70)],{70:0});
  run('play',card('xTailor',60),[card('b2',70)],{70:1});
  const offering=run('play',card('xReaper',60),[card('b1',70)],{70:0,61:0},[card('b2',61)]);
  assert.deepEqual(offering,[[70,'blade'],[61,'sacrifice']]);
  run('fold',card('b1',60),[],{});
}
console.log('Overkill, counters, Shield, Chain, Slay, Farewell, Shatter, Blade, Arrival, Sacrifice and folds passed for both seats and motion settings.');
