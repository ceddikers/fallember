'use strict';
// node tools/threepots-fields-finishers-check.js
// Drive the real action, presentation clock and pixel dispatch. Only the
// canvas, input, shared particle effects and sound output are stand-ins.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./threepots-fields'),{TP}=require('./threepots-lab-core');
const clock={t:0},jobs=[],sounds=[],noop=()=>{};
const feel={
  later:(delay,fn)=>jobs.push({t:clock.t+delay,fn}),
  say:(key,arg)=>{if(key==='tpFieldDeath')sounds.push(arg);},
  of:noop,kick:noop,shake:noop,buzz:noop
};
let pixels=0;
const g={globalAlpha:1,scale:noop,drawImage:noop,save:noop,restore:noop,
  beginPath:noop,rect:noop,clip:noop,createRadialGradient:()=>({addColorStop:noop}),
  fillRect(x,y,w,h){
    assert.ok(Number.isFinite(x+y+w+h) && this.fillStyle,'bad finisher pixel');
    pixels++;
  }};
const script=name=>fs.readFileSync(__dirname+'/threepots-'+name+'.js','utf8');
const scripts=['pixel','summons','finish-blades','finish-house','finish-tide','fall-blades','fall-house','fall-tide','death','sequence','arena'];
const {arena,seq,death,show}=vm.runInNewContext([script('brush'),...scripts.map(n=>script('fields-'+n)),
  'TPBrush.use(UI.g);({arena:TPFieldArena,seq:TPFieldSequence,death:TPFieldDeath,show:TPFieldSummons})'
].join('\n'),{
  TP,TPFields:F,TPFeel:feel,Proto:clock,structuredClone,UI:{g},
  document:{createElement:()=>({getContext:()=>g})},hash2:()=>.43,
  TPUI:{card:noop,GOOD:'green',BAD:'red'},TPFieldCards:{view:c=>c},
  TPFieldFX:{flare:noop,sparks:noop,scatter:noop},TPFieldBlades:{latch:.29},
  TPFieldSpells:{},TPFieldImpact:{},TPFieldTide:{},TPFieldRitual:{},
  TPDeck:{},TPGems:{},TPFieldFinish:{},TPFieldTable:{}
});
const heroes=Object.keys(F.cards).filter(id=>F.cards[id].cost>=5).sort();
assert.equal(heroes.length,28);
assert.deepEqual(Object.keys(F.cards).filter(death.signature).sort(),heroes);

function card(id,key,extra={}){
  const d=F.cards[id];
  return {id,key,hp:d.hp,max:d.hp,atk:d.attack,shield:d.traits.includes('shield'),boost:0,
    used:false,fresh:false,played:true,visited:0,moved:0,...extra};
}
function run(w,type,unit,foes,allies=[]){
  clock.t=0;sounds.length=0;
  const s=F.newGame(F.featured['Last Call'],F.rosters['Wild leaves'],w,()=>.32);
  F.open(s,[],()=>.52);
  const p=s.pots[1];
  p.rows[w]=type==='play'?allies:[unit,...allies];
  p.rows[1-w]=foes;
  s.players[w].mana=7;
  s.players[w].hand=type==='play'?[unit]:[];
  const a=F.options(s).find(a=>a.t===type && a.p===1);
  assert.ok(a,'legal '+type+' by '+unit.id);
  const A={s,deaths:[],pops:[],breaks:[],changes:arena.changes,L:{m0:100,m1:190},
    at:(p,w,i)=>({x:150+i*48,y:w?60:230,s:1}),pot:()=>({x:200,y:145}),
    target(a,w){return this.at(a.p,1-w,a.j);}};
  const old=structuredClone(s),source=structuredClone(unit);
  const frames=seq.resolve(s,a),resolved=structuredClone(s);
  seq.stage(A,old,a,source,frames,0,[]);
  // Death sounds are scheduled by a contact callback, so drain in time order.
  while(jobs.length){
    jobs.sort((a,b)=>a.t-b.t);
    const j=jobs.shift();clock.t=j.t;j.fn();
  }
  for(const d of A.deaths){
    if(feel.calm||d.eaten){
      assert.ok(!d.hero && !d.sheet && !d.shards);
      continue;
    }
    if(!death.signature(d.killer)){
      assert.ok(!d.hero && d.shards.length);
      continue;
    }
    assert.equal(d.hero,show.plan({id:d.killer},false).hero,d.killer);
    pixels=0;
    for(const k of [.04,.17,.32,.51,.75,.91])
      death.ashes(d,d.crack+(d.life-d.crack)*k);
    assert.ok(pixels>0,'empty '+d.killer+' finisher');
  }
  if(feel.calm)assert.equal(sounds.length,0);
  assert.deepEqual(s,resolved,'presentation altered gameplay');
  return A.deaths;
}

for(const w of [0,1])for(const calm of [false,true]){
  feel.calm=calm;
  const foe=(hp,key=70)=>card('b1',key,{hp,max:hp});
  for(const id of heroes)for(const excess of [0,2]){
    // Full health avoids Ravage changing the intended margin of victory.
    const d=run(w,'attack',card(id,60),[foe(F.cards[id].attack-excess)]);
    assert.equal(d.length,1,id);
    assert.equal(d[0].w,1-w);
    assert.equal(d[0].killer,id);
    assert.equal(d[0].over,excess);
    if(!calm){
      assert.equal(sounds.length,1);
      assert.equal(sounds[0].id,id);
      assert.equal(sounds[0].over,excess);
    }
  }
  const play=(id,foes,allies=[])=>run(w,'play',card(id,60,{played:false,fresh:true}),foes,allies);
  const credits=ds=>ds.map(d=>[d.c.key,d.killer,d.over]).sort((a,b)=>a[0]-b[0]);
  assert.deepEqual(credits(run(w,'attack',card('xSix',60),[foe(1),foe(1,71)])),
    [[70,'xSix',5],[71,'xSix',0]]);
  // The second victim is still alive in the first snapshot. Neither
  // death should slide into the other's seat as the Chain resolves.
  const chain=run(w,'attack',card('xSix',60),[
    card('xGlass',70,{shield:false}),card('xTailor',71,{hp:1})]);
  assert.equal(chain.length,2);
  assert.ok(chain.every(d=>!d.vacancy));
  assert.notEqual(chain[0].x,chain[1].x);
  assert.deepEqual(credits(run(w,'attack',card('xSix',60),[card('xKnight',70)])),
    [[60,'xKnight',1],[70,'xSix',0]]);
  // The attacker survives contact but dies on Rocket's separate Farewell.
  assert.deepEqual(credits(run(w,'attack',card('xKnight',60,{hp:2}),[card('xRocket',70)])),
    [[60,'xRocket',0],[70,'xKnight',5]]);
  assert.deepEqual(credits(play('xTailor',[card('xKite',70)])),[[70,'xTailor',0]]);
  assert.deepEqual(credits(play('xTailor',[card('b2',70)])),[[70,'xTailor',1]]);
  assert.deepEqual(credits(run(w,'shatter',card('xGlass',60),[foe(1)])),[[70,'xGlass',1]]);
  const reaper=play('xReaper',[foe(2)],[card('b2',61)]);
  assert.deepEqual(credits(reaper.filter(d=>!d.eaten)),[]);
  assert.ok(!reaper.some(d=>d.c.key===61 && (!d.eaten||d.killer)),'no kill on Sacrifice');
  assert.deepEqual(credits(play('b1',[foe(1)])),[[70,'b1',0]]);
  assert.deepEqual(credits(play('b1',[{...foe(1),max:2}])),[]);
  assert.deepEqual(credits(play('b1',[{...foe(1),shield:true}])),[]);
  assert.equal(run(w,'attack',card('xKnight',60),[card('sMail',70)]).length,0);
  assert.equal(run(w,'attack',card('xKnight',60),[foe(7)]).length,0);
}
console.log('All 28 finishers passed for exact kills, overkills, both seats and reduced motion. Checked Blade, Arrival, Sacrifice, Shatter, Chain, counters, Farewell, ordinary kills, Shield and nonlethal hits.');
