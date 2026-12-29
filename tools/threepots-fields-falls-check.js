'use strict';
// node tools/threepots-fields-falls-check.js
// A defeated legend owns a scene even when another legend made the kill.
// Check the two clocks and their sounds independently, on the real layers.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./threepots-fields');
const clock={t:10,animationRate:.85,cur:{speeds:{overkill:.8,fall:.75}}};
const jobs=[],sounds=[],alpha=[],noop=()=>{};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const feel={
  later:(delay,fn)=>jobs.push({t:clock.t+delay,fn}),
  say:(key,arg)=>sounds.push({key,...arg,t:clock.t}),shake:noop,buzz:noop
};
let prints=0,pixels=0,shape=0;
const finite=(...coords)=>assert.ok(coords.every(Number.isFinite),'invalid drawing coordinates');
const g={
  globalAlpha:1,save(){alpha.push(this.globalAlpha);},restore(){this.globalAlpha=alpha.pop();},
  beginPath:noop,closePath:noop,stroke:noop,clip:noop,clearRect:noop,
  scale:finite,translate:finite,rotate:finite,moveTo:finite,lineTo:finite,rect:finite,
  createRadialGradient:()=>({addColorStop:noop}),drawImage:(img,...args)=>finite(...args),
  fillRect(x,y,w,h){
    assert.ok(this.fillStyle && Number.isFinite(x+y+w+h+this.globalAlpha),'bad pixel');
    // Geometry only. Swapping two palettes should not count as a new scene.
    shape=(Math.imul(shape,31)+x*65536+y*256+w*16+h)|0;
    pixels++;
  }
};
const script=name=>fs.readFileSync(__dirname+'/threepots-'+name+'.js','utf8');
const scripts=['pixel','fx','summons','finish-blades','finish-house','finish-tide',
  'fall-blades','fall-house','fall-tide','death'];
const {death,fx,show,falls}=vm.runInNewContext([
  script('brush'),...scripts.map(n=>script('fields-'+n)),
  'TPBrush.use(UI.g);({death:TPFieldDeath,fx:TPFieldFX,show:TPFieldSummons,'+
    'falls:{...TPFieldFallBlades,...TPFieldFallHouse,...TPFieldFallTide}})'
].join('\n'),{
  TPFields:F,TPFeel:feel,Proto:clock,UI:{g},W:720,H:405,hash2:()=>.43,
  document:{createElement:()=>({getContext:()=>g})},
  TPUI:{card:()=>prints++},TPFieldCards:{view:c=>c},
  TPFieldAttackBlades:{},TPFieldAttackHouse:{},TPFieldAttackTide:{},
  TPFieldSpells:{},TPFieldImpact:{},TPFieldTide:{},TPFieldRitual:{},
  easeOut:t=>1-(1-Math.min(1,Math.max(0,t)))**3,smooth:t=>t*t*(3-2*t)
});
const heroes=Object.keys(F.cards).filter(id=>F.cards[id].cost>=5).sort();
assert.equal(heroes.length,28);
assert.deepEqual(Object.keys(falls).sort(),heroes);

function casualty(id,killer,w,over){
  return {c:{id,key:60+w},killer,w,p:1,x:240,y:w?70:235,s:1,dx:0,dy:w?-5:5,over,eaten:false};
}
function begin(...group){
  prints=sounds.length=0;
  clock.t=10;
  const A={deaths:[],until:clock.t+.55};
  death.begin(A,group);
  assert.deepEqual(A.deaths,group);
  jobs.sort((a,b)=>a.t-b.t);
  while(jobs.length){
    const j=jobs.shift();clock.t=j.t;j.fn();
  }
}
function frame(d,t){
  death.paper(d,t);
  pixels=shape=0;
  fx.pixels(()=>{death.scorch(d,t);death.ashes(d,t);});
  const hit=shape;
  pixels=shape=0;
  fx.pixels(()=>death.farewell(d,t));
  assert.equal(alpha.length,0);
  assert.equal(g.globalAlpha,1);
  return {hit,scene:shape,pixels};
}
const cues=key=>sounds.filter(s=>s.key===key);
for(const w of [0,1])for(const over of [0,3])for(const killer of ['b1','xReaper']){
  const legend=death.signature(killer),scenes=new Set();
  const control=casualty('b2',killer,w,over);
  begin(control);
  assert.ok(!control.fall);
  assert.equal(cues('tpFieldFall').length,0);
  const contact=control.crack+.12,normal=frame(control,contact);
  assert.equal(normal.pixels,0);
  for(const id of heroes){
    const d=casualty(id,killer,w,over);
    begin(d);
    assert.equal(d.fall,falls[id]);
    assert.equal(d.crack,control.crack);
    assert.equal(d.tearEnd,control.tearEnd);
    // Compare wall time. The weapon and the fallen card have different rates.
    near((d.life-d.fallAt)/clock.animationRate,.58/.75);
    const killRate=over?.80:.85;
    near((d.tearEnd-d.crack)/clock.animationRate,(legend&&!over?.34:.46)/killRate);
    if(!legend)assert.ok(d.shards.every(q=>q.flight*.75/.85>.24*.78 && q.flight*.75/.85<=.29*1.11));
    assert.ok(legend?d.fallAt>d.crack:d.fallAt===d.crack);
    assert.equal(d.hero,legend?show.plan({id:killer},false).hero:undefined);
    const kills=cues('tpFieldDeath'),victims=cues('tpFieldFall');
    assert.equal(kills.length,1);
    assert.equal(kills[0].id,legend?killer:undefined);
    assert.equal(kills[0].t,d.t+d.crack);
    assert.equal(kills[0].rate,killRate);
    assert.equal(victims.length,1);
    assert.equal(victims[0].id,id);
    assert.equal(victims[0].over,!!over);
    assert.equal(victims[0].t,d.t+d.fallAt);
    assert.equal(victims[0].rate,.75);
    assert.equal(victims[0].soft,legend);
    assert.equal(frame(d,d.crack/2).pixels,0);
    if(legend)assert.equal(frame(d,contact).hit,normal.hit,'killer timing changed for '+id);
    assert.equal(frame(d,d.fallAt-.001).pixels,0);
    const marks=[.13,.31,.48,.68,.87].map(u=>frame(d,d.fallAt+(d.life-d.fallAt)*u).scene);
    assert.ok(new Set(marks.filter(Boolean)).size>1,'no motion for '+id);
    assert.ok(!scenes.has(marks.join()),'repeated scene for '+id);
    scenes.add(marks.join());
    assert.deepEqual(frame(d,d.life),{hit:0,scene:0,pixels:0});
    assert.equal(prints,1,'no duplicate print');
    assert.equal(sounds.length,2,'drawing must not replay cues');

    feel.calm=true;
    const quiet=casualty(id,killer,w,over);
    begin(quiet);
    assert.ok(!quiet.fall && !quiet.sheet && !quiet.shards && !quiet.hero);
    assert.deepEqual(frame(quiet,.08),{hit:0,scene:0,pixels:0});
    assert.equal(sounds.length,0);
    feel.calm=false;
  }
}
// The active Sacrifice has already consumed this print. Only the
// departing legend's delayed vignette should appear after the offering.
const meal={...casualty('xKnight',undefined,0,0),eaten:true,offerDelay:.4};
begin(meal);
assert.equal(meal.fallAt,.4);
near((meal.life-.4)/clock.animationRate,.58/.75);
assert.equal(frame(meal,.1).pixels,0);
assert.ok(frame(meal,.63).pixels>0);
assert.equal(prints,0);
assert.deepEqual(sounds.map(s=>s.id),['xKnight']);
assert.equal(sounds[0].key,'tpFieldFall');
// If another print is moving into this seat, cue the figure as it clears.
const closing={...casualty('xHoard',undefined,0,0),eaten:true,offerDelay:.4,vacancy:{x:292,y:235}};
begin(closing);
assert.ok(Math.abs(closing.fallAt-closing.closeAt)<1e-9);
assert.equal(sounds[0].t,closing.t+closing.fallAt);
assert.equal(frame(closing,.48).pixels,0);
assert.ok(frame(closing,.88).pixels>0);
assert.equal(prints,0);
// One collision in a trade, but one quiet departure per defeated legend.
begin(casualty('xGlass','xSix',0,2),casualty('xSix','xGlass',1,0));
assert.equal(cues('tpFieldDeath').length,1);
assert.deepEqual(cues('tpFieldFall').map(s=>s.id).sort(),['xGlass','xSix']);
assert.ok(cues('tpFieldFall').every(s=>s.soft));
console.log('28 distinct legend deaths passed with both seats, killer types, damage margins, motion settings, Sacrifice and a simultaneous trade.');
