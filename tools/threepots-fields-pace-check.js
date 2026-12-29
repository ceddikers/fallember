'use strict';
// node tools/threepots-fields-pace-check.js
// Drive the production clock and cue scheduler without a display or speakers.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const script=name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8');
const sources=['proto/kit','threepots-feel','threepots-fields-ui'].map(script).join('\n');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const noop=()=>{};
for(const calm of [false,true]){
  let cue;
  const {clock,feel}=vm.runInNewContext(sources+'\n({clock:Proto,feel:TPFeel})',{
    AW:720,AH:405,HY:{},TP:{DEFS:{},host:{calm}},TPUI:{},TPFields:{cards:{}},
    TPFieldArena:{},TPFieldCards:{},Sfx:{real:(name,t,arg)=>{cue=arg;}},
    window:{addEventListener:noop},location:{search:''},URLSearchParams,
    clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),
    document:{createElement:()=>({getContext:()=>({})})}
  });
  clock.cur=clock.screens.tpFields;
  const rate=calm?1:.85;
  assert.equal(clock.animationRate,rate);
  if(calm)assert.equal(clock.cur.speeds,null);
  else {
    const s=clock.cur.speeds;
    assert.equal(s.base,rate);
    assert.ok(s.strike>s.base && s.play>s.base && s.move>s.base);
    assert.ok(s.fall<s.overkill && s.overkill<s.base);
    assert.ok(s.summons.xSix<s.summon && s.summons.xReaper>s.summon);
  }
  for(const fps of [24,60,120]){
    const start=clock.t;
    let contact=null;
    feel.later(.31,()=>contact=clock.t-start);
    for(let i=0;i<fps;i++){
      clock.step(1/fps);
      feel.frame();
    }
    near(clock.t-start,rate);
    assert.ok(contact>=.31-1e-9 && contact<=.31+rate/fps+1e-9);
  }
  const input=Object.freeze({span:.57,windup:.45,back:.4,lead:.21,lockAt:.1,power:6,pan:-.54});
  feel.say('tpClashReady',input);
  for(const k of ['span','windup','back','lead','lockAt'])near(cue[k],input[k]/rate);
  assert.equal(cue.power,6);
  assert.equal(cue.pan,-.54);
  feel.say('tpReveal',{beat:3,span:1.2});
  near(cue.span,1.2/rate);
  assert.equal(cue.beat,3);
  clock.cur={};
  const start=clock.t;
  clock.step(.05);
  near(clock.t-start,.05);
  feel.say('tpClashReady',input);
  assert.equal(cue,input);
}
console.log('Three Fields clock, cue spacing, reduced motion and unscaled screens passed at 24, 60 and 120 Hz.');
