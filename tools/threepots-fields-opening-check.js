'use strict';
// node tools/threepots-fields-opening-check.js
// Advance the actual opening controller at a fixed clock. The player must
// receive exactly the cards shown, including non-sequential replacements.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./threepots-fields'),{TP}=require('./threepots-lab-core');
const code=['unlocks','seats','opening'].map(k=>fs.readFileSync(__dirname+'/threepots-fields-'+k+'.js','utf8')).join('\n');
const noop=()=>{};
function run(calm,first,manual){
  const store=new Map(),hits=new Map(),shown=[],sounds=[],clock={t:0};
  const stick=(x,y,w,h,id,click,opt)=>hits.set(id,{x:x+w/2,y:y+h/2,click,...opt});
  const g={save:noop,restore:noop,translate:noop,scale:noop,rotate:noop,fillRect:noop,createRadialGradient:()=>({addColorStop:noop})};
  const U={Stage:{wide:true},Press:{x:600,y:160},over:()=>false,tap:stick};
  const scope={
    TP,TPUI:U,TPFields:F,TPFeel:{calm,say:k=>sounds.push(k)},UI:{g},Proto:clock,W:720,H:405,Mouse:{},
    TPFieldCards:{tooltip:noop,small:noop,big:c=>shown.push(c.key)},
    TPFieldEntrance:{draw:noop},TPDeck:{draw:noop,at:()=>({x:615,y:351,s:1})},
    TPFieldPixel:{rect:noop,oval:noop,line:noop,polygon:noop},TPFieldTable:{inset:noop},
    localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
    CardFace:{back:noop,put:noop},uiText:noop,uiTextW:s=>s.length*5,snd:noop,
    clamp:(u,a,b)=>Math.max(a,Math.min(b,u)),smooth:u=>u*u*(3-2*u)
  };
  const [seats,opening]=vm.runInNewContext(code+'\n;[TPFieldSeats,TPFieldOpening]',scope);
  const ids=Object.keys(F.cards),a=F.rosters.Crossroads,b=F.featured['Last Call'];
  store.set('tp.fields.deck.2',JSON.stringify(a));
  const shelf=seats.library(ids);
  assert.equal(shelf.save('New Deck',b),'Custom 2');
  const saved=structuredClone(seats.library(ids).lists);
  assert.deepEqual(saved.Custom,a);assert.deepEqual(saved['Custom 2'],b);
  const s=F.newGame(saved.Custom,b,first),self=s.players[0];
  const initial=structuredClone(s);
  let placed=0;
  const spots=Array.from({length:5},(_,i)=>({x:135+80*i,y:364,z:1.3}));
  const A={s,backOf:()=>1,L:{pw:100},handLayout:()=>({slots:()=>spots}),
    pot:i=>({x:175+150*i,y:180}),openingTable:(drawn,sent,landed)=>{
      assert(drawn>=0&&drawn<=5&&sent<=5&&landed<=sent);
    },open(indices,slots){
    assert.equal(slots,spots);
    assert.equal(slots.length,5);
    assert.ok(F.open(s,indices));placed++;
  }};
  const ui={feltBox:noop,giltHeading:noop,button:(id,title,x,y,w,h,cb,o={})=>{if(!o.off)hits.set(id,{click:cb});}};
  const deal=opening.begin(A,{mine:'Custom',manual},ui);
  function tick(dt){
    clock.t+=dt;hits.clear();shown.length=0;deal.step();
    if(s.opening)deal.draw();
  }
  const tap=id=>{assert(hits.has(id),id);hits.get(id).click();};
  const keys=()=>self.hand.map(c=>c.key);
  if(!calm){
    tick(.1);assert(hits.has('skip')&&!shown.length);
    if(manual)tap('skip');
    else {tick(.54);tick(.41);tick(.9);assert.equal(sounds.filter(k=>k==='tpFieldClash').length,3);}
  }
  tick(.01);
  if(manual){
    assert.ok(!hits.has('keep')&&!shown.length);
    const pull=hits.get('draw').drag;
    pull.start();pull.drop(-999,-999);tick(.4);
    assert.equal(shown.length,0);
    pull.start();pull.drop(120,160);tick(.36);
    assert.deepEqual(shown,keys().slice(0,1));
    tap('draw');tick(.49);deal.key('Space');tick(.49);
    assert.deepEqual(shown,keys().slice(0,3));
    assert(!hits.has('open0'));assert.deepEqual(s,initial);
    tap('drawAll');tick(.7);
  }else if(!calm){
    assert(hits.has('fast')&&!hits.has('open0'));
    tick(.52);assert(!hits.has('keep'));assert.deepEqual(s,initial);
    if(first)tap('fast');
    tick(.68);
  }
  assert.deepEqual(shown,keys());
  assert(hits.has('open4') && !deal.locked);
  function dragCard(i,x,y,cancel=false){
    const spot=hits.get('open'+i);
    U.Press={x:spot.x,y:spot.y,moved:true};spot.drag.start();
    Object.assign(scope.Mouse,{x,y});tick(.08);
    assert.equal(shown.length,5);assert.equal(shown.at(-1),keys()[i]);
    assert(!hits.has('redraw')&&!hits.has('keep'));
    deal.key('Enter');assert(s.opening);
    U.Press=null;spot.drag.drop(cancel?-999:x,cancel?-999:y);
    tick(.07);tick(.14);assert.deepEqual(shown,keys());assert.deepEqual(s,initial);
  }
  const markCount=()=>sounds.filter(k=>k==='tpFieldTrade').length;
  dragCard(2,615,330,true);dragCard(0,-5,342);
  dragCard(2,366,212);assert.equal(markCount(),0);
  dragCard(0,615,330);assert(hits.has('redraw'));
  dragCard(0,80,104);assert(!hits.has('redraw'));
  dragCard(4,630,305);assert(hits.has('redraw'));
  dragCard(4,307,358);assert(!hits.has('redraw'));
  assert.equal(markCount(),4);
  if(first){
    tap('open0');tap('keep');
    if(!calm){assert.ok(deal.locked);tick(.8);}
    assert.deepEqual(keys(),initial.players[0].hand.map(c=>c.key));
  }else{
    const expect=keys();
    expect[4]=self.deck.at(-1).key;expect[1]=self.deck.at(-2).key;
    if(manual)deal.key('Digit5');else dragCard(4,420,355);
    dragCard(1,615,330);dragCard(3,615,330);
    tap('open3');tick(.02);assert.equal(markCount(),6);tap('redraw');
    if(!calm){
      tick(.24);assert.deepEqual(s,initial);assert.ok(deal.locked&&!hits.has('keep'));
      tick(.69);assert.deepEqual(shown,expect);assert.deepEqual(s,initial);
      tick(.32);deal.key('Enter');tick(.45);assert.deepEqual(s,initial);
      tick(.3);
    }
    assert.deepEqual(keys(),expect);
  }
  tick(.4);assert.equal(placed,1);assert.equal(self.deck.length,15);assert.equal(s.turn,first);
  assert(!s.opening);assert.equal(new Set([...self.deck,...self.hand].map(c=>c.key)).size,20);
  if(!calm){
    assert.equal(sounds.filter(k=>k==='tpFieldCommit').length,1);
    if(manual||!first)assert.equal(sounds.filter(k=>k==='tpCatch').length,first?5:7);
  }
}
for(const calm of [true,false])for(const seat of [0,1])for(const manual of [false,true])run(calm,seat,manual);
console.log('Saved decks, automatic and manual deals, drag, cancellation, two-card limit, keep and redraw passed for both seats and motion settings.');
