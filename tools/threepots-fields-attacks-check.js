'use strict';
// node tools/threepots-fields-attacks-check.js
// Run the real pull, rush and contact passes. Record which weapon drew
// on the pixel canvas, excluding shared sparks, labels and impact rims.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./threepots-fields');
const heroes=Object.keys(F.cards).filter(id=>F.cards[id].cost>=5).sort();
const noop=()=>{},feel={calm:false},calls=[],registered=[];
let active=null,draws=0;
const g={
  globalAlpha:1,clearRect:noop,save:noop,restore:noop,
  createRadialGradient:()=>({addColorStop:noop}),
  drawImage(img,...args){assert.ok(args.every(Number.isFinite));},
  fillRect(x,y,w,h){
    assert.ok(this.fillStyle && Number.isFinite(x+y+w+h+this.globalAlpha),'invalid pixel');
    draws++;
    if(!active)return;
    // Compare geometry only, relative to the moving print. A palette
    // swap should not pass for a separate attack.
    const dx=x-Math.round(active.x),dy=y-Math.round(active.y);
    active.shape=Math.imul(active.shape,31)+dx*65536+dy*256+w*16+h|0;
    active.pixels++;
  }
};
function observe(group){
  for(const [id,weapon] of Object.entries(group)){
    registered.push(id);
    for(const phase of [1,2]){
      const draw=weapon[phase];
      weapon[phase]=f=>{
        const {x,y,s,u,flight,fade,dir}=f;
        assert.ok(Number.isFinite(x+y+s) && s>0 && Math.abs(dir)===1,id);
        assert.ok([u,flight,fade].every(k=>k>=0 && k<=1),id);
        active={id,phase,x,y,u,flight,dir,pixels:0,shape:0};
        calls.push(active);
        try{draw(f);}finally{active=null;}
      };
    }
  }
}
const script=n=>fs.readFileSync(__dirname+'/threepots-'+n+'.js','utf8');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const fx=vm.runInNewContext([
  script('brush'),script('fields-pixel'),
  ...['blades','house','tide'].map(n=>script('fields-attack-'+n)),
  'observe(TPFieldAttackBlades);observe(TPFieldAttackHouse);observe(TPFieldAttackTide);',
  script('fields-fx'),'TPFieldFX'
].join('\n'),{
  observe,TPFields:F,TPFeel:feel,UI:{g},W:720,H:405,
  document:{createElement:()=>({getContext:()=>g})},
  clamp,hash2:()=>.37,easeOut:t=>1-(1-clamp(t,0,1))**3,
  smooth:t=>t*t*(3-2*t),lerp:(a,b,t)=>a+t*(b-a)
});
assert.equal(heroes.length,28);
assert.deepEqual(registered.sort(),heroes);
const frame=paint=>{
  calls.length=draws=0;
  fx.pixels(paint);
  assert.ok(calls.length<=1,'only one weapon per frame');
  return calls[0];
};
for(const bot of [false,true]){
  const from={x:190,y:bot?74:262,s:1},to={x:222,y:bot?262:74,s:1};
  const action={t:'attack',p:1,i:0,j:1},dir=bot?-1:1;
  const launches=new Set(),contacts=new Set();
  for(const id of heroes){
    const c={id,atk:F.cards[id].attack,boost:0},before={...c};
    const hit={strike:F.power(c),counter:1},event={id,from,to,hit};
    const check=(call,phase)=>{
      assert.equal(call.id,id);
      assert.equal(call.phase,phase);
      assert.equal(call.dir,dir);
    };
    const modes=bot?['dealer']:['tap','flick','drag'];
    for(const mode of modes){
      const grip=mode==='tap'||bot?null:fx.grasp(c,from,from,0);
      if(mode==='drag'){
        const bounds={left:126,right:294,top:30,bottom:305};
        for(let i=1;i<=12;i++)fx.dragAttack(grip,from,to,to,i/24,false,bounds);
        assert.ok(grip.load>.99);
      }
      const w=fx.launch(action,c,from,to,hit.strike,grip,.5,bot);
      if(mode==='flick')assert.ok(w.lead>0);
      let pull=false,travel=false;
      for(let i=0;i/24<w.span;i++){
        const call=frame(()=>fx.rush(w,i/24));
        if(!call)continue;
        check(call,1);
        if(call.pixels && call.u>0 && call.u<1)pull=true;
        if(call.pixels && call.flight>0)travel=true;
      }
      assert.ok(pull && travel,id+' missing a beat at 24 Hz ('+mode+')');
      assert.equal(frame(()=>fx.rush(w,w.span)),undefined);
    }
    // Standardize power and footprint, then compare the two phases
    // independently. Sample several frames to cover delayed bursts.
    const fixed=fx.launch(action,c,from,to,4,null,0,bot);
    const signatures=[[],[]];
    for(const u of [.22,.48,.82]){
      const t=(fixed.lead||0)*(1-u)+fixed.windup*u;
      const prep=frame(()=>fx.rush(fixed,t));
      const impact=frame(()=>{fx.pound(event,u*.275);fx.impact(event,u*.275);});
      check(prep,1);check(impact,2);
      assert.equal(impact.x,to.x);assert.equal(impact.y,to.y);
      signatures[0].push(prep.shape);signatures[1].push(impact.shape);
    }
    for(const [i,set] of [launches,contacts].entries()){
      const marks=signatures[i];
      assert.ok(marks.some(Boolean),id+' empty phase '+i);
      assert.ok(!set.has(marks.join()),id+' duplicated phase '+i);
      set.add(marks.join());
    }
    // Contact must yield to the lethal print, ward, pot or Shatter.
    for(const change of [{finisher:true},{hit:{...hit,blocked:true}},{direct:true},{word:'SHATTER'}]){
      const e={...event,...change};
      for(const t of [0,.065,.19])assert.equal(frame(()=>fx.impact(e,t)),undefined,id);
    }
    assert.equal(frame(()=>fx.impact(event,.28)),undefined);
    const pot=fx.launch({...action,t:'hit'},c,from,to,hit.strike,null,0,bot);
    check(frame(()=>fx.rush(pot,pot.windup)),1);
    feel.calm=true;
    frame(()=>{fx.rush(fixed,fixed.windup);fx.impact(event,.1);});
    assert.equal(draws,0);
    feel.calm=false;
    assert.deepEqual(c,before);
  }
}
console.log('28 distinct legendary windups and contacts passed for both seats, 24 Hz taps, flicks, drags, dealer attacks, lethal hits, Shield, Shatter, open pots and reduced motion.');
