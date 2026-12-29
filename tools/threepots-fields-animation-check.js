'use strict';
// node tools/threepots-fields-animation-check.js
// Run the actual action sequencer against the rules. The clock advances only
// when the test asks for a frame, so we can check both sides of a contact.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./threepots-fields'),{TP}=require('./threepots-lab-core');
const script=name=>fs.readFileSync(__dirname+'/threepots-fields-'+name+'.js','utf8');
const clock={t:0}, jobs=[],sounds=[],takes=[];
const feel={
  later:(delay,fn)=>jobs.push({t:clock.t+delay,fn}),
  say:(key,arg)=>sounds.push({key,arg,t:clock.t}),shake(){},buzz(){}
};
const deck={take:(w,uid,from,t)=>{takes.push({w,uid,from,t});return t+.38;}};
const seq=vm.runInNewContext(script('sequence')+'\nTPFieldSequence',{
  TP,Proto:clock,TPFields:F,TPFeel:feel,TPDeck:deck,TPFieldBlades:{latch:.29},structuredClone
});
function card(id,key,o={}) {
  const d=F.cards[id];
  return {id,key,atk:d.attack,hp:d.hp,max:d.hp,boost:0,shield:d.traits.includes('shield'),
    played:true,fresh:false,used:false,moved:0,visited:0,...o};
}
function table(w,id,own=[],foes=[]) {
  const s=F.newGame(F.featured['Last Call'],F.rosters['Wild leaves'],w,()=>.37);
  F.open(s,[],()=>.53);
  const player=s.players[w];
  player.mana=7;player.hand=[card(id,92,{fresh:true,played:false})];
  player.deck=[card('xKite',93)];
  s.pots[1].rows[w]=own;s.pots[1].rows[1-w]=foes;
  return s;
}
function run(s,a,source) {
  clock.t=0; jobs.length=sounds.length=takes.length=0;
  const old=structuredClone(s), w=s.turn;
  const unit=source || (a.t==='play'?old.players[w].hand[a.i]:old.pots[a.p].rows[w][a.i]);
  const frames=seq.resolve(s,a);
  assert.ok(frames,'legal '+a.t);
  const arena={s,changes:()=>()=>{}};
  const before=JSON.stringify(s);
  const drawn=s.players.flatMap((pl,k)=>pl.hand.filter(u=>old.players[k].deck.some(d=>d.key===u.key))
    .map(u=>({uid:u.key+1,w:k,from:k})));
  const d=seq.stage(arena,old,a,unit,frames,a.t==='play'?.32:a.t==='move'?.36:0,drawn);
  const {sequence}=arena;
  for(const j of jobs)assert.ok(j.t>=0 && j.t<=d+.00001,'scheduled within action');
  jobs.sort((a,b)=>a.t-b.t);
  const at=t=>{
    assert.ok(t>=clock.t);
    while(jobs.length && jobs[0].t<=t){
      const j=jobs.shift();clock.t=j.t;j.fn();
    }
    clock.t=t;
    return sequence.view.pots[1].rows[w];
  };
  return {
    at,sequence,cast:kind=>sequence.casts.find(e=>e.kind===kind),
    finish(){
      at(d);
      assert.equal(JSON.stringify(s),before,'presentation mutated a resolved game');
      assert.equal(jobs.length,0);
    }
  };
}
const play={t:'play',p:1,i:0}, fight={t:'attack',p:1,i:0,j:0};
const casters=Object.values(F.cards).filter(d=>d.traits.includes('offer'));
for(const w of [0,1]){
  for(const {id} of casters){
    for(const choice of [0,1]){
      const s=table(w,id,[card('xGull',60),card('s3',61)]);
      const entry=run(s,play);entry.finish();
      assert.equal(s.choice.type,'offer');
      assert.ok(!entry.cast('sacrifice'));
      const n=run(s,{t:'choose',i:choice},s.pots[1].rows[w][2]);
      const e=n.cast('sacrifice'),when=k=>e.t+e.d*k;
      assert.equal(e.to.i,choice);
      assert.equal(n.sequence.hooked.key,60+choice);
      assert.equal(n.at(when(.64)).length,3);
      const remaining=n.at(when(.66));
      assert.equal(remaining.length,2);
      assert.equal(remaining[0].key,61-choice);
      const prior=n.at(when(.93))[1], final=n.at(when(.95))[1];
      assert.equal(final.hp-prior.hp,1);
      assert.equal(final.atk-prior.atk,F.offering);
      n.finish();
      assert.equal(takes.length,choice===0?1:0);
      if(!choice){
        assert.equal(takes[0].w,w);
        assert.ok(n.cast('draw').t>=when(.94));
      }
    }
    const none=run(table(w,id),play);none.finish();
    assert.ok(!none.cast('sacrifice'));
    const auto=run(table(w,id,[card('s3',63)]),play);auto.finish();
    assert.equal(auto.cast('sacrifice').to.i,0);
  }
  const cup=run(table(w,'xGlass',[card('s4',60,{hp:2}),card('xOx',61,{hp:1})]),play);
  const chime=cup.cast('cup'),contact=chime.t+chime.d*.65;
  assert.equal(chime.to.i,1);
  const row=cup.at(contact-.001).map(c=>c.hp);
  cup.at(contact+.001).forEach((c,i)=>assert.equal(c.hp,row[i]+Number(i===1)));
  cup.finish();
  assert.equal(sounds.filter(e=>e.key==='tpChime').length,1);
  const healthy=run(table(w,'xGlass',[card('s4',60),card('xOx',61)]),play);
  assert.ok(!healthy.cast('cup'));healthy.finish();
  assert.ok(!sounds.some(e=>e.key==='tpChime'));
  // A wounded card with more HP and a healthy Stone both lose priority
  // to the unhurt 1/1. Keep its print until the actual blade contact.
  const cut=run(table(w,'b1',[],[card('c4',70,{hp:4}),card('s3',71),card('b1',72)]),play);
  const blade=cut.cast('blade'),strike=blade.t+blade.d*.65;
  assert.equal(blade.to.i,2);
  assert.ok(!cut.cast('stone'));
  const foes=()=>cut.sequence.view.pots[1].rows[1-w];
  cut.at(strike-.001);
  assert.deepEqual(foes().map(c=>c.key),[70,71,72]);
  cut.at(strike+.001);
  assert.deepEqual(foes().map(c=>c.key),[70,71]);
  assert.equal(foes()[0].hp,4);
  assert.equal(sounds.filter(e=>e.key==='tpBladeStrike').length,1);
  cut.finish();
  const blocked=run(table(w,'b1',[],[card('bCold',70)]),play);
  const hit=blocked.cast('blade'),crack=hit.t+hit.d*.65;
  const defender=()=>blocked.sequence.view.pots[1].rows[1-w][0];
  blocked.at(crack-.001);assert.equal(defender().shield,true);
  blocked.at(crack+.001);assert.equal(defender().shield,false);assert.equal(defender().hp,1);
  assert.ok(sounds.find(e=>e.key==='tpBladeStrike').arg.shield);
  blocked.finish();
  const parry=run(table(w,'b1',[],[card('s4',70,{hp:5}),card('s3',71)]),play);
  assert.equal(parry.cast('stone').to.i,1);
  assert.ok(!parry.cast('blade'));parry.finish();
  assert.equal(sounds.filter(e=>e.key==='tpStoneParry').length,1);
  for(const hp of [1,3]) {
    const wounded=run(table(w,'b1',[],[card('s3',70,{hp}),card('c4',71,{hp})]),play);
    assert.ok(!wounded.cast('stone')&&!wounded.cast('blade'));wounded.finish();
    assert.ok(!sounds.some(e=>e.key==='tpStoneParry'||e.key==='tpBladeStrike'));
  }
  const chain=run(table(w,'l2',[card('xSix',60)],[card('xHeron',70),card('xEel',71)]),fight);
  const extra=()=>chain.sequence.view.pots[1].rows[1-w].find(x=>x.key===71);
  chain.at(.1);assert.equal(extra().hp,4);chain.at(.12);assert.equal(extra().hp,3);chain.finish();
  const s=table(w,'l2',[card('xReaper',60)],[card('xKite',70)]);
  s.pots[1].hp[w]=6;
  const slay=run(s,fight);
  slay.at(.37);assert.equal(slay.sequence.view.pots[1].hp[w],6);
  slay.at(.39);assert.equal(slay.sequence.view.pots[1].hp[w],7);slay.finish();
  const ember=sounds.find(e=>e.key==='tpClashReward' && e.arg.kind==='slay');
  assert.ok(ember && Math.abs(ember.t+ember.arg.span-.38)<1e-6,'Slay sound ends at heal');
  const ferry=table(w,'l2',[card('fFerry',60)]);
  ferry.pots[2].rows[w]=[card('xReaper',61,{hp:1})];
  const ride=run(ferry,{t:'move',i:0,p:1,to:2});
  const leaf=ride.cast('passenger');
  assert.ok(leaf && leaf.t>=ride.cast('leaf').d && leaf.to.i===0);
  const arrival=leaf.t+leaf.d*.65;
  ride.at(arrival-.001);assert.equal(ride.sequence.view.pots[2].rows[w][0].hp,1);
  ride.at(arrival+.001);assert.equal(ride.sequence.view.pots[2].rows[w][0].hp,3);
  ride.finish();
  const shard=run(table(w,'l2',[card('xModel',60)],[card('s6',71)]),{...fight,t:'shatter'});
  const cast=shard.cast('shatter'),detonate=cast.t+cast.d*.65;
  assert.equal(shard.at(detonate-.001)[0].shield,true);
  assert.equal(shard.at(detonate+.001)[0].shield,false);shard.finish();
  const hatch=run(table(w,'l2',[card('l5',60)]),{t:'move',i:0,p:1,to:2});
  const shell=hatch.cast('hatch');
  assert.ok(shell.t>=hatch.cast('leaf').d);
  const drake=()=>hatch.sequence.view.pots[2].rows[w][0].id;
  hatch.at(shell.t+shell.d*.64);assert.equal(drake(),'l5');
  hatch.at(shell.t+shell.d*.66);assert.equal(drake(),'l5x');hatch.finish();
  feel.calm=true;
  const fast=run(table(w,'xGlutton',[card('xGull',60)]),play);
  fast.finish();assert.equal(fast.sequence.casts.length,0);assert.equal(takes.length,1);
  feel.calm=false;
}
console.log('Both seats passed. Checked '+casters.length+' Sacrifices, choices, draws, Blade, Shield, Stone parry, Cup, Chain, Slay, Hatch and reduced motion.');

// Verify that every five-to-seven-mana first play has one illustration and
// all of its timed contacts. Renderers share the table clock with the mixer.
const printLayer={
  depth:0,points:0,
  save(){this.depth++;},restore(){this.depth--;},
  beginPath(){this.points=0;},closePath(){},
  lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));this.points++;},
  clip(){assert.ok(this.points>=3);}
};
const entrance=vm.runInNewContext(
  ['spells','impact','tide','ritual','summons'].map(script).join('\n')+
  '\n({show:TPFieldSummons, art:{...TPFieldSpells,...TPFieldImpact,...TPFieldTide,...TPFieldRitual}})',
  {TPFields:F, TPFieldPixel:{}, TPFieldFX:{}, TPFeel:feel,
   UI:{g:printLayer},lerp:(a,b,t)=>a+(b-a)*t,smooth:t=>t*t*(3-2*t),
   TPBrush:{C:{},seg:(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)))}}
);
const heroes=Object.keys(F.cards).filter(id=>F.cards[id].cost>=5).sort();
assert.equal(heroes.length,28);
assert.deepEqual(Object.keys(entrance.art).sort(),heroes);
const {show}=entrance;
for(const id of heroes) {
  assert.equal(typeof entrance.art[id],'function',id);
  assert.ok(!show.plan({id,played:true},false).hero && !show.plan({id},true).hero,'replay '+id);
  for(const fps of [24,60]) {
    const e=show.plan({id},false), {duration,hero}=e;
    assert.ok(hero && duration>1 && duration<1.5,id);
    sounds.length=0;
    for(let frame=0;frame<=Math.ceil(duration*fps);frame++) {
      const t=frame/fps-duration;
      show.sound(e,t);
      show.sound(e,t); // A repeat draw must not play a contact twice.
    }
    show.land(e,{});
    assert.deepEqual(sounds.map(s=>s.key),
      ['tpUnfold',...hero.beats.map(()=>'tpReveal'),'tpLand','tpSettle'],id);
    assert.deepEqual(sounds.filter(s=>s.key==='tpReveal').map(s=>s.arg.beat),
      Array.from(hero.beats.keys()),id);
  }
}
const skipped=show.plan({id:'xSix'},false);
sounds.length=0;
show.sound(skipped,-.19);
assert.equal(sounds.length,1);
assert.equal(sounds[0].arg.beat,5);
feel.calm=true;
sounds.length=0;
show.sound(show.plan({id:'xSix'},false),-.19);
assert.equal(sounds.length,0);
feel.calm=false;
console.log(heroes.length+' unique summons passed at 24 and 60 fps, including skipped frames and replays.');

// Follow the visible print, including its height above the felt. Compare
// paths in the same seat so different starting positions cannot masquerade
// as different entrances. A wide sweep may cross a neighbouring pot.
for(const z of [.92,1])for(const w of [0,1]) {
  const pw=Math.round(156*z),th=z===1?244:210;
  const L={z,tx:43,ty:28,tw:3*pw+24,th,pw,px:p=>50+p*(pw+5),
    mid:28+th/2,gapMid:th-30-112*z};
  const f=w?{x:144,y:12,s:.32,r:0,flip:true}:{x:257,y:354,s:1.5,r:-.04,flip:false};
  const y=L.mid+(w?-1:1)*(L.gapMid/2+28*z);
  for(const p of [0,1,2])for(const slot of [0,1,2]){
    const x=L.px(p)+pw/2+(slot-1)*50*z;
    const traces=new Set();
    for(const id of heroes) {
      const e={...show.plan({id},false),w,p,slot};
      const where=id+' seat '+w+' pot '+p+' slot '+slot+' scale '+z;
      const trace=[];
      let turn=0;
      for(let i=0;i<=60;i++){
        const b={};
        show.flight(e,b,i/60,f,x,y,z,L);
        const screenY=b.y-b.h;
        assert.ok([b.x,b.y,b.h,b.r,b.s,b.turn].every(Number.isFinite),where);
        assert.ok(b.s>0 && b.x>=0 && b.x<=720 && screenY>=0 && screenY<=405,where);
        assert.ok(b.turn>=turn && b.turn<=1 && (w || b.turn===1),where);
        turn=b.turn;
        if(i===0 || i===60){
          const goal=i===0?f:{x,y,s:z,r:0};
          for(const k of ['x','y','s','r'])assert.ok(Math.abs(b[k]-goal[k])<1e-6,where+' '+k);
          assert.ok(Math.abs(b.h)<1e-6,where+' lift');
          assert.equal(b.turn,i===0 && f.flip?0:1,where+' turn');
        }
        // Sample only the middle of the flight, excluding pickup and drop.
        if(i>=18 && i<=45 && i%3===0)
          trace.push([b.x,screenY,44*b.s,28*b.r].map(Math.round).join(','));
      }
      assert.ok(new Set(trace).size>1,where+' stationary mid-flight');
      traces.add(trace.join('/'));
    }
    assert.equal(traces.size,heroes.length,'distinct mid-flight poses for seat '+w+' pot '+p+' slot '+slot);
  }
}
// A fully closed seam hides the print, a partial one clips it once,
// and the next card is always drawn outside that clip.
const masked=['xReaper','xNobody','xTailor','xGlass','xSaint','xTwo','xGlutton','xBearer','s5'];
for(const id of heroes) {
  const e={...show.plan({id},false),w:1,p:2,slot:2};
  const f={x:145,y:12,s:.32,r:0,flip:true}, seen=new Set();
  for(let i=0;i<=60;i++){
    const b={};
    show.flight(e,b,i/60,f,475,70,1);
    let printed='hidden';
    show.print(e,b,()=>{
      assert.equal(printed,'hidden');
      printed=printLayer.depth?'partial':'full';
    });
    assert.equal(printLayer.depth,0,id+' left the canvas clipped');
    if(!i || i>=54)assert.equal(printed,'full',id+' pickup or landing');
    seen.add(printed);
  }
  assert.deepEqual([...seen],masked.includes(id)?['full','hidden','partial']:['full'],id);
}
console.log('Legendary flights and reveal masks passed for both seats, all pots and slots, and two board scales.');

// Exercise the scene handoff from the actual flight paths. Record
// raster operations without a browser; a broken slot transform or an
// unbalanced canvas save would affect every card painted afterwards.
{
  let stamps=0,body;
  const finite=(...numbers)=>assert.ok(numbers.every(Number.isFinite),'invalid effect geometry');
  const layer={
    ...printLayer,globalAlpha:1,
    scale:finite,translate:finite,rotate:finite,rect:finite,
    clip(){},createRadialGradient(){return {addColorStop(){}};},
    fillRect(x,y,w,h){
      if(!Number.isFinite(x+y+w+h))assert.fail('invalid pixel stamp');
      stamps++;
    }
  };
  const brush=fs.readFileSync(__dirname+'/threepots-brush.js','utf8');
  const render=vm.runInNewContext([
    brush,
    'TPBrush.use(UI.g);TPBrush.glow=TPBrush.body=()=>{};',
    ...['pixel','attack-blades','attack-house','attack-tide','fx','spells','impact','tide','ritual','summons'].map(script),
    'TPFieldSummons'
  ].join('\n'),{
    TPFields:F,TPFeel:{of:()=>body},UI:{g:layer},
    hash2:(x,y,z=0)=>Math.abs(Math.sin(37*x+29*y+59*z))%1,
    lerp:(a,b,t)=>a+(b-a)*t,
    smooth:t=>t<=0?0:t>=1?1:t*t*(3-2*t),
    easeOut:t=>1-(1-Math.min(1,Math.max(0,t)))**2
  });
  const table={tx:43,ty:28,tw:492,th:244};
  for(const w of [0,1])for(const slot of [0,2])for(const id of heroes) {
    const e={...render.plan({id},false),p:slot,w,slot};
    const f={x:177,y:w?13:351,s:w?.32:1.5,r:0,flip:!!w};
    for(const u of [.28,.52,.73,.89]){
      body={};stamps=0;
      render.flight(e,body,u,f,slot?500:78,w?69:231,1);
      render.reveal(e,table,(u-1)*e.duration);
      assert.ok(stamps>2,id+' empty effect');
      assert.equal(layer.depth,0,id+' leaked transform');
    }
  }
  console.log('Rendered 28 legendary scenes in both seats and both outer slots.');
}

const finish=vm.runInNewContext(script('finish')+'\nTPFieldFinish',{
  Proto:clock,TPFields:F,TPFeel:feel,TPUI:{},TPFieldPixel:{},TPBrush:{},TPFieldFX:{}
});
function capture(s,a,duration) {
  clock.t=10;
  jobs.length=sounds.length=0;
  const old=structuredClone(s);
  assert.ok(F.act(s,a));
  const arena={s,captures:[],showResult:true};
  const final=JSON.stringify(s);
  const after=finish.schedule(arena,old,a,duration);
  const times=jobs.slice().sort((a,b)=>a.t-b.t);
  for(const job of times){clock.t=job.t;job.fn();}
  assert.equal(JSON.stringify(s),final,'presentation changed the result');
  assert.ok(after>=duration);
  for(const w of [0,1])assert.equal(finish.tally(arena,w),F.wins(s,w));
  const count=key=>sounds.filter(q=>q.key===key).length;
  assert.equal(count('tpLock'),arena.captures.length?1:0);
  assert.equal(count('tpVerdict'),+s.over);
  assert.equal(count('tpLaurels'),+(s.winner===0 && !feel.calm));
  if(feel.calm)assert.ok(!count('tpLatch') && !count('tpGather'));
  if(s.over && !feel.calm) {
    for(const t of arena.captures)if(t!=null)assert.ok(arena.doneAt>=t+1);
  }
  return arena;
}
for(const calm of [false,true]){
  feel.calm=calm;
  for(const w of [0,1]){
    for(const final of [false,true]){
      const s=table(w,'xGlass',[card('xReaper',77)]);
      if(final)s.pots[0].owner=w;
      s.pots[1].hp[1-w]=4;
      const arena=capture(s,{t:'hit',i:0,p:1},.36);
      assert.equal(s.pots[1].owner,w);
      assert.equal(s.over,final);
      if(!calm) {
        clock.t=arena.captures[1]+.359;
        assert.equal(finish.tally(arena,w),+final);
        clock.t+=.002;
        assert.equal(finish.tally(arena,w),1+final);
      }
    }
    const s=table(w,'fKnife',[card('xGlass',72),card('xOx',73)]);
    s.pots[0].owner=1-w;
    const folded=capture(s,{t:'fold',p:1},.326);
    assert.deepEqual(s.players[w].hand.slice(-2).map(c=>c.key),[72,73]);
    assert.equal(s.winner,1-w);
    if(!calm)assert.ok(folded.captures[1]+.36>10.326);
  }
  for(const counts of [[1,-1,0],[0,0,0],[1,1,-1],[-1,-1,-1],[0,1,0]]) {
    const s=table(0,'xReaper');
    for(const pl of s.players){pl.turn=F.CAP;pl.deck=[];}
    s.acted=false;s.passed=true;
    s.pots.forEach((p,i)=>p.hp=[5+counts[i],5]);
    const end=capture(s,{t:'end'},.35);
    assert.deepEqual(s.pots.map(p=>p.owner),counts.map(c=>c===0?null:+(c<0)));
    assert.ok(s.over && Number.isFinite(end.doneAt));
  }
}
feel.calm=false;
console.log('Captures, closing strikes, folds, empty-deck settlements and ties passed on the results clock.');

// Sample actual drag and release poses independent of the renderer. A very
// quick release can happen before the first draw, including on touch.
{
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const attackScripts=['attack-blades','attack-house','attack-tide','fx'];
  const fx=vm.runInNewContext(attackScripts.map(script).join('\n')+'\nTPFieldFX',{
    TPFields:F,TPFeel:feel,TPFieldPixel:{},clamp,
    TPBrush:{C:{},seg:(x,a,b)=>clamp((x-a)/(b-a),0,1)},
    smooth:t=>t*t*(3-2*t),lerp:(a,b,t)=>a+t*(b-a)
  });
  function same(actual,expected) {
    for(const k of ['x','y','s','r'])assert.ok(Math.abs(actual[k]-expected[k])<1e-6,k);
  }
  // The centre slot has defenders one step to either side.
  for(const z of [.75,1,1.35])for(const dx of [-48,0,48])for(const power of [1,4,7]) {
    const c=card('xReaper',71), before=structuredClone(c);
    const a={t:'attack',p:1,i:1,j:1+Math.sign(dx)};
    const from={x:200,y:230,s:z},to={x:200+dx*z,y:65,s:z};
    const grip=fx.grasp(c,from,from,0);
    const flick=fx.launch(a,c,from,to,power,grip,0);
    same(fx.wind(flick,0),{...from,r:0});
    const limits={left:200-78*z,right:200+78*z,top:65-35*z,bottom:230+44*z};
    const slowed=fx.grasp(c,from,from,0);
    for(let i=1;i<=24;i++){
      const mark=i<8?null:to,pointer=i<8?{x:200,y:276}:to;
      fx.dragAttack(grip,from,mark,pointer,i/60,false,limits);
      fx.dragAttack(slowed,from,mark,pointer,.75*i/60,false,limits,.75);
      same(grip.pose,slowed.pose);
    }
    assert.ok(grip.load>.99 && grip.pose.s>z);
    assert.ok(grip.pose.y<to.y+44*z && grip.pose.y>to.y,'drag reaches defender');
    const half=grip.pose.s*(22+28*Math.abs(grip.pose.r));
    assert.ok(grip.pose.x-half>=limits.left && grip.pose.x+half<=limits.right,'in pot');
    const w=fx.launch(a,c,from,to,power,grip,.4);
    assert.ok(w.span<flick.span && w.span>.29 && w.span<.37);
    assert.ok(w.lead===0 && flick.lead>0 && flick.span<.46);
    assert.ok(fx.wind(flick,flick.lead).y<to.y+45*z,'flick reaches defender');
    assert.ok(w.back>0 && w.windup-w.back>=.03 && w.travel<.13,'distinct beats');
    same(fx.wind(w,0),grip.pose);
    same(fx.wind(w,w.span),w.end);
    for(const dodge of [false,true]){
      const ret=fx.recover(w,dodge),b={};
      assert.ok(ret.d<.36);
      ret.path(b,0,w.end,from.x,from.y,z);same(b,w.end);
      ret.path(b,1,w.end,from.x,from.y,z);same(b,{...from,r:0});
    }
    const tap=fx.launch(a,c,from,to,power,null,0);
    assert.ok(!tap.back && tap.span<w.span,'tap stays short');
    same(tap.end,w.end);
    const pot=fx.launch({t:'hit',p:1,i:1},c,from,{x:200,y:150},power,grip,.4);
    assert.equal(pot.back,0,'no enemy to bound away from');
    assert.deepEqual(c,before);
  }
  console.log('Attack grip, flick, tap, contact and recovery passed.');
  // The dealer approaches from above without a pointer. On a diagonal the
  // approach and the blow must both point to the chosen defender.
  for(const z of [.75,1,1.35])for(const i of [0,1,2])for(const j of [0,1,2]) {
    const from={x:200+(i-1)*48*z,y:65,s:z},to={x:200+(j-1)*48*z,y:65+165*z,s:z};
    const a={t:'attack',p:1,i,j}, c=card('xKnight',71);
    let lastPull=0;
    for(const atk of [1,4,9]) {
      const w=fx.launch(a,c,from,to,atk,null,3,true);
      w.limits={left:200-78*z,right:200+78*z,top:from.y-35*z,bottom:to.y+44*z};
      assert.ok(w.lockAt>0 && w.lockAt<w.lead && w.lead<w.back && w.back<w.windup && w.span<.75);
      assert.equal(w.impact,3+w.span);
      same(fx.wind(w,0),{...from,r:0});
      const mark=fx.wind(w,w.lead),peak=fx.wind(w,w.back);
      assert.ok(Math.abs(mark.x-to.x)<16*z && mark.y>to.y-50*z && mark.y<to.y,'approaches defender');
      assert.ok(peak.y>from.y && peak.y<from.y+.4*(mark.y-from.y),'bounds toward dealer');
      assert.ok(mark.y-peak.y>lastPull,'stronger dealer attacks pull farther');
      lastPull=mark.y-peak.y;
      for(const hz of [24,60,120]) {
        const frames=Array.from({length:Math.ceil(w.span*hz)},(_,n)=>fx.wind(w,n/hz));
        for(const b of frames)assert.ok(Math.abs(b.x-200)+b.s*(22+28*Math.abs(b.r))<=78*z,'inside pot');
        const aimed=frames.findIndex(b=>Math.abs(b.x-to.x)<16*z && b.y>to.y-50*z);
        const bound=frames.findIndex((b,n)=>n>aimed && b.y<=peak.y+5*z);
        assert.ok(aimed>0 && bound>aimed,'visible target then rebound at '+hz+'fps');
      }
      assert.ok(fx.wind(w,w.windup+.9*w.travel).y>peak.y+70*z,'slams down');
      same(fx.wind(w,w.span),w.end);
      assert.ok(w.end.y>mark.y && w.end.y<to.y && Math.abs(w.end.x-to.x)<16*z,'hits chosen defender');
    }
    const open=fx.launch({t:'hit',p:1,i},c,from,{x:200,y:150},4,null,3,true);
    assert.ok(!open.back && open.span<.35,'dealer hits an open pot directly');
    feel.calm=true;
    const calm=fx.launch(a,c,from,to,4,null,3,true);
    assert.ok(!calm.back && calm.span===.04,'dealer respects reduced motion');
    feel.calm=false;
  }
  // Also run the arena dispatch. Passing a flag only in a pose test would
  // miss a dealer accidentally taking the tap path during a real match.
  const arena=vm.runInNewContext(script('arena')+'\nTPFieldArena',{
    Proto:clock,TPFields:F,TPFeel:feel,TPFieldFX:fx,TPUI:{Stage:{wide:true}},
    TPFieldCards:{},TPDeck:deck,TPGems:{},TPBrush:{},TPFieldSummons:show,
    TPFieldSequence:seq,TPFieldFinish:finish,TPFieldTable:{},TPFieldDeath:{}
  });
  // A short strike must move the contact and its cue together, while the
  // windup stays readable. Summon overrides must never mutate the templates.
  const speeds={base:.85,play:.95,move:.92,summon:.80,strike:.95,summons:{xSix:.78,xReaper:.85}};
  clock.cur={speeds};
  feel.fly=(_,o)=>o.d;
  for(const [id,rate] of [['b1',.95],['xKnight',.80],['xSix',.78],['xReaper',.85],['l5',.92]]){
    const moving=id==='l5',a={t:moving?'move':'play',p:1,to:2};
    const c=card(id,66,{played:moving}),raw=show.plan(c,moving).duration;
    arena.arrivals=[];
    const d=arena.deliver(c,a,0,{rows:[[],[]]});
    assert.ok(Math.abs(d/speeds.base-raw/rate)<1e-8);
    assert.equal(show.plan(c,moving).duration,raw);
    if(!moving)assert.equal(arena.arrivals[0].t,clock.t+d);
  }
  delete feel.fly;
  for(const [seat,watch] of [[1,false],[0,true],[0,false]]) {
    const s=table(seat,'l2',[card('xKnight',60)],[card('xKite',70),card('xGlass',71)]);
    const a=F.options(s).find(q=>q.t==='attack' && q.j===1);
    assert.ok(a);
    const contacts=[];
    Object.assign(arena,{s,watch,arrivals:[],legal:F.options(s),next:Infinity,
      L:{px:()=>122,pw:156,py:30,say:{y:276}},
      at:(p,w,i)=>({x:152+48*i,y:w?65:230,s:1}),resolve:hit=>contacts.push(hit)});
    clock.t=1;
    arena.act(a);
    const w=arena.wind;
    const ref=fx.launch(a,w.c,w.from,w.to,w.power,null,w.t,watch || !!seat);
    assert.equal(w.windup,ref.windup);
    assert.ok(Math.abs(w.travel/speeds.base-ref.travel/speeds.strike)<1e-8);
    assert.equal(w.impact,w.t+w.span);
    assert.equal(!!w.back,watch || !!seat,'dealer rebounds, human tap stays short');
    assert.equal(w.defender,s.pots[a.p].rows[1-seat][a.j]);
    assert.equal(w.to.x,200,'second defender');
    assert.equal(w.to.y,seat?230:65,'opposite row');
    clock.t=w.impact-.001;arena.step();
    assert.ok(arena.busy && !contacts.length,'waits until contact');
    clock.t=w.impact;arena.step();arena.step();
    assert.deepEqual(contacts,[a],'resolves chosen attack exactly once');
  }
  delete clock.cur;
  console.log('Dealer targeting, rebound and slam passed for all slot pairs at 24, 60 and 120 fps.');
  for(const w of [0,1]) {
    const s=table(1-w,'l2');
    s.players[w].turn=F.CAP-1;
    for(const p of s.pots)for(let i=0;i<3;i++)p.rows[w].push(card('b1',p.i*3+i));
    const before=structuredClone(s),end={t:'end'};
    assert.ok(F.act(s,end));
    const state=JSON.stringify(s),wave=fx.stakeWave(s,0);
    assert.equal(wave.w,w);
    assert.equal(wave.pins.length,9);
    let last=0;
    for(const {key} of wave.pins){
      assert.ok(wave.times.get(key)>last);
      last=wave.times.get(key);
    }
    assert.ok(last<.25 && Math.abs(last-wave.span)<1e-6,'badges catch before input resumes');
    sounds.length=0;
    const changes={s,pops:[],pot:()=>({x:4,y:5}),at:()=>({x:0,y:0,s:1})};
    arena.changes.call(changes,before,end)();
    assert.equal(changes.pops.length,0,'no individual ATK labels');
    assert.equal(sounds.length,0,'no individual boost sounds');
    assert.equal(JSON.stringify(s),state);
    s.pots[1].owner=1-w;
    assert.equal(fx.stakeWave(s,0).pins.length,6);
    for(const p of s.pots)p.rows[w]=[];
    assert.equal(fx.stakeWave(s,0),null);
  }
  console.log('High Stakes, Shatter, Leaf healing and Slay timing passed for both seats.');
  // Press at the same spot and make the same sweep with four ATK values.
  // A heavy print trails the hand briefly, catches up, then stays down
  // longer at contact. Recovery still fits inside the action clock.
  for(const hz of [24,60,120]) {
    let lastY=0,lastHold=0,lastPull=0;
    for(const atk of [1,3,5,9]) {
      const c=card('xKnight',71,{atk}),from={x:200,y:225,s:1},to={x:200,y:65,s:1};
      const grip=fx.grasp(c,from,from,0);
      const limits={left:120,right:280,top:35,bottom:270};
      for(let i=1;i<=hz/2;i++){
        fx.dragAttack(grip,from,to,to,i/hz,false,limits);
        if(i===Math.round(hz*.083)) {
          assert.ok(grip.pose.y>lastY,'heavier print resists pickup at '+hz+'fps');
          lastY=grip.pose.y;
        }
      }
      assert.ok(Math.abs(grip.pose.y-102)<.5,'settles on target');
      const w=fx.launch({t:'attack',i:0,j:0},c,from,to,atk,grip,.5),ret=fx.recover(w,false);
      assert.ok(w.peak.y-w.start.y>lastPull);
      assert.ok(w.peak.y-w.start.y>.65*(from.y-w.start.y),'springs toward source row');
      assert.ok(w.peak.y<from.y,'stops before reaching the seat');
      assert.ok(fx.wind(w,w.windup).y-fx.wind(w,w.windup+.9*w.travel).y>75,'slams forward');
      const poses=Array.from({length:Math.ceil(w.span*hz)},(_,i)=>fx.wind(w,i/hz));
      for(const b of poses){
        const half=b.s*(22+28*Math.abs(b.r));
        assert.ok(b.x-half>=limits.left && b.x+half<=limits.right,'stays in lane');
      }
      assert.ok(poses.filter(b=>b.y>=w.peak.y-4).length>=1,'readable crest');
      lastPull=w.peak.y-w.start.y;
      const b={};let n=0;
      while(n<360) {
        ret.path(b,n/1000/ret.d,w.end,from.x,from.y,1);
        if(Math.abs(b.y-w.end.y)>.01)break;
        n++;
      }
      assert.ok(n>lastHold && n<130 && ret.d<.36);
      lastHold=n;
    }
  }
  console.log('Weighted attacks passed at 24, 60 and 120 fps.');
}
