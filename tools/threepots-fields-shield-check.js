'use strict';
// node tools/threepots-fields-shield-check.js
// Run the real board renderer and pixel primitives against a recording canvas.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./threepots-fields');
const ops=[],clock={t:0},noop=()=>{};
const g={
  fillRect(x,y,w,h) {
    assert([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);
    ops.push([this.fillStyle,x,y,w,h]);
  }
};
for(const op of ['save','restore','translate','rotate','scale'])g[op]=(...args)=>ops.push([op,...args]);
const feel={
  calm:false,of:noop,
  body:(key,x,y,s)=>({x,y,s,...feel.pose}),
  put:b=>{if(!b.hide)ops.push(['print']);}
};
const context=vm.createContext({
  TPFields:F,UI:{g},Proto:clock,TPFeel:feel,TPBrush:{},HOT:['gold','white'],
  TPUI:{CW:44,CH:56,Stage:{touch:true,wide:true},tap:noop,over:()=>false},
  TPDeck:{},TPGems:{},TPFieldSummons:{},TPFieldSequence:{},TPFieldFinish:{},
  TPFieldFX:{},TPFieldDeath:{}
});
function load(name) {
  const file=require.resolve('./threepots-fields-'+name);
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
for(const name of ['pixel','table','cards','arena'])load(name);
const [table,A]=vm.runInContext('[TPFieldTable,TPFieldArena]',context);
// Capture the draw order without replacing the behavior under test.
for(const name of ['barrier','status','readyAt']) {
  const paint=table[name];
  table[name]=(...args)=>{
    ops.push([name,...args.slice(1)]);
    paint(...args);
    ops.push(['end',name]);
  };
}
const center=100;
function render(c,s,{w=0,hand=false,pose={},ready=false,attack=null,plan=null}={}) {
  const before=structuredClone(c),box={x:center-22*s,y:center-28*s,w:44*s,h:56*s};
  const q={c,p:0,w,i:0,hand};
  Object.assign(A,{
    s:attack?.game||{turn:0,players:[{mana:7}]},late:[],arrivals:[],targetBox:()=>box,
    sel:attack?{c:attack.game.pots[0].rows[0][0],p:0,i:0}:null,
    tag:word=>ops.push(['label',word]),
    legal:attack?[attack.action]:ready?[{t:'attack',p:0,i:0,j:0}]:[]
  });
  ops.length=0;
  feel.pose=pose;
  A.piece(q,box,s,{plan});
  for(const draw of A.late)draw();
  assert.deepEqual(c,before);
  return ops.slice();
}
const unit=(id,shield=F.cards[id].traits.includes('shield'))=>({
  id,key:1,shield,hp:F.cards[id].hp,max:F.cards[id].hp,atk:F.cards[id].attack,boost:0
});
const count=(draw,name)=>draw.filter(op=>op[0]===name).length;
function barrier(draw) {
  const begin=draw.findIndex(op=>op[0]==='barrier');
  const end=draw.findIndex(op=>op[0]==='end'&&op[1]==='barrier');
  assert.equal(count(draw,'barrier'),1);
  assert(begin>draw.findIndex(op=>op[0]==='print')&&count(draw,'print')===1);
  assert(end>begin);
  return draw.slice(begin+1,end);
}
// The narrow layout is about 32 pixels wide. Test both sides of the
// stacked ward badge and compact shoulder transitions.
const scales=[106/144,.88,.89,.9,1,1.2];
for(const s of scales)for(const w of [0,1]) {
  const active=unit('bCold'),granted=unit('b1',true);
  const draw=render(active,s,{w}),rim=barrier(draw);
  assert.deepEqual(barrier(render(granted,s,{w})),rim);
  for(const c of [unit('bCold',false),unit('sMail',false),unit('s3'),unit('b1')])
    assert.equal(count(render(c,s,{w}),'barrier'),0);
  assert.deepEqual(render(active,s,{w,pose:{hide:true}}),[]);
  for(const pose of [{fly:{flip:true},turn:0},{fly:{},turn:1}])
    assert.equal(count(render(active,s,{w,pose}),'barrier'),0);
  assert.equal(count(render(active,s,{w,hand:true}),'barrier'),0);
  const both=render(unit('sMail'),s,{w,ready:!w});
  assert.deepEqual(barrier(both),rim);
  assert.deepEqual(both.find(op=>op[0]==='status'),['status',true,true]);
  assert(both.findIndex(op=>op[0]==='status')>both.findIndex(op=>op[1]==='barrier'));
  if(!w)assert.deepEqual(both.find(op=>op[0]==='readyAt'),['readyAt','attack',true]);
  // A visible perimeter in every quadrant with the center open for the
  // portrait. No paint may spill into the neighboring card.
  const quadrants=new Set();
  for(const [,x,y,width,height] of rim) {
    const dx=x-center,dy=y-center;
    assert(dx>=-22*s-1&&dx+width<=22*s+1&&dy>=-28*s-1&&dy+height<=28*s+1);
    assert(dx>=6*s||dx+width<=-6*s||dy>=6*s||dy+height<=-6*s);
    if(Math.abs(dx)>9*s&&Math.abs(dy)>5*s)quadrants.add(Math.sign(dx)+','+Math.sign(dy));
  }
  assert.equal(quadrants.size,4);
}
// Blade previews use the same targeting as the move or play, including
// 1/1s that can block or die and wounded survivors that get no label.
for(const s of scales) {
  const victim=unit('bCold'),source={...unit('b1'),key:2,visited:0};
  const preview=()=>{
    const plan=F.entryPreview(source,{i:0,rows:[[],[victim]]},0);
    return render(victim,s,{w:1,plan}).find(op=>op[0]==='label')?.[1];
  };
  assert.equal(preview(),'BLOCK');
  victim.shield=false;
  assert.equal(preview(),'DIES');
  victim.max=2;
  assert.equal(preview(),undefined);
  victim.hp=2;
  assert.equal(preview(),'-1 HP');
}
// The gold target highlight must not replace an active Shield. A real
// blocked attack consumes the Shield without taking away any health.
{
  const rng=()=>.3,game=F.newGame(F.rosters.Crossroads,F.featured['Last Call'],0,rng);
  assert(F.open(game,[],rng));
  const victim=unit('sMail'),hp=victim.hp;
  game.pots[0].rows=[[{...unit('s3'),key:92}],[victim]];
  const action=F.options(game).find(a=>a.t==='attack'&&a.p===0);
  assert(action);
  const aim=render(victim,.9,{w:1,attack:{game,action}});
  barrier(aim);
  assert.deepEqual(aim.at(-1),['label','BLOCK']);
  assert(F.act(game,action,rng));
  assert(game.combat.blocked&&!victim.shield&&victim.hp===hp);
  const after=render(victim,.9,{w:1});
  assert.equal(count(after,'barrier'),0);
  assert.deepEqual(after.find(op=>op[0]==='status'),['status',true,false]);
}
const c=unit('xGlass'),at=t=>{clock.t=t;return barrier(render(c,1));};
const regular=at(0);
assert.notDeepEqual(at(.5),regular,'live glint advances');
feel.calm=true;
const still=at(0);
assert(still.length>0);
assert.deepEqual(at(.5),still,'reduced motion freezes the shield');
const pose={r:.08,h:4,q:-.05};
const tilted=barrier(render(c,1,{pose}));
assert.deepEqual(tilted.slice(0,3),[['save'],['translate',center,center-pose.h],['rotate',pose.r]]);
assert.deepEqual(tilted.at(-1),['restore']);
console.log('Shield rim, granted and spent shields, Guard, hand, hidden cards, flight and calm mode passed for both seats and six scales.');
