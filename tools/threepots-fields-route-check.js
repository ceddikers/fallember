'use strict';
// node tools/threepots-fields-route-check.js
// Run the load handlers and menu callbacks in page order. Stub the browser,
// transitions and rendering while using the real engine, sessions and saves.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const files=[...source('threepots.html').matchAll(/<script src="([^"?]+)[^"]*"/g)].map(m=>m[1]);
const scripts=files.filter(f=>/^threepots(-host|-costs|-plans|-menus|-shop|-fields(-dealer|-unlocks|-session|-seats|-ui)?)?\.js$/.test(f))
  .map(filename=>new vm.Script(source(filename),{filename}));
const noop=()=>{},gradient=()=>({addColorStop:noop});
const screens=['tpFields','tpFound','tpOptions','tpShop','tpTitle'];
function boot(at,options={}) {
  const {search='',here=['dealer','smith'],sat=false,owed=[],won={}}=options;
  const loads=[],messages=[],buttons=new Map(),words=[],storage=new Map(),paths=[];
  const job={at,save:null,here,owed,met:[],area:1,pay:{one:10,three:30},sat,
    shop:at==='town'?{xOx:60,xSack:60}:null,embers:100,opt:{sound:0,music:0,on:false}};
  const listen=(name,fn)=>{if(name==='load')loads.push(fn);};
  const window={name:at?'threepots:'+JSON.stringify(job):'',addEventListener:listen};
  window.parent=at?{postMessage:m=>messages.push(structuredClone(m))}:window;
  const Proto={t:2,age:2,screens:{},add(id,screen){this.screens[id]=screen;},
    swap(id,args) {
      paths.push(id);
      assert(screens.includes(id),'Unexpected path '+paths.join(' -> '));
      this.name=id;this.cur=this.screens[id];this.cur.enter?.(args);
    },
    go(id,args){this.swap(id,args);},key(k){this.cur.key(k);},draw(){this.cur.draw();}};
  const g={save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,fillRect:noop,
    createRadialGradient:gradient,createLinearGradient:gradient};
  const canvas={addEventListener:noop,getContext:()=>g,focus:noop,style:{}};
  const uiText=s=>words.push(s),shown=[],showCard=card=>shown.push(card.id);
  let choices;
  const U={Stage:{wide:true,touch:true},Pointer:{off:noop},fit:noop,prime:noop,
    CW:68,CH:96,BW:136,BH:192,head:()=>34,foot:(label,entries)=>{
      for(const entry of entries)buttons.set(entry.id||entry.k,entry);
      return 370;
    },menu:(rows,x,y,w,h,screen,go)=>{
      choices=Array.from(rows,r=>r.id);
      rows.forEach((r,i)=>buttons.set(r.id,{title:r.k,click:()=>go(i)}));
    },
    over:()=>false,lists:[],SUITCOL:{},mark:noop,dealer:noop,lines:()=>1,panel:noop,verb:()=>'Tap',
    btn:(x,y,w,h,title,o)=>buttons.set(o.id,{title,...o}),
    tap:(x,y,w,h,id,click,o)=>buttons.set(id,{click,...o})};
  const A={
    start(s,watch,decks,foe){this.s=s;this.watch=watch;this.foe=foe;this.doneAt=0;this.showResult=true;},
    open(idx){assert(F.open(this.s,idx,()=>.5));},step:noop,draw:noop
  };
  const context=vm.createContext({
    window,document:{addEventListener:noop,getElementById:()=>canvas},addEventListener:listen,
    location:{search},URLSearchParams,structuredClone,performance:{now:()=>10},
    requestAnimationFrame:noop,cancelAnimationFrame:noop,localStorage:{
      getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    Proto,TPUI:U,App:{},UI:{g},W:720,H:405,Mouse:{},view:{},uiEnd:noop,
    Score:{},SCORE:{},Sfx:{start:noop},snd:noop,uiText,uiTextW:s=>s.length*5,uiWrapLines:s=>[s],
    HOT:[],INK:'',CREAM:'',HY:{},bigText:(s,n)=>({s,tw:s.length*n*6,th:n*10}),
    drawT:(g,t)=>words.push(t.s),backdrop:noop,smooth:v=>v,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    CardFace:{fetch:noop,pic:()=>({}),lit:()=>null,back:noop,put:noop},
    TPLook:{glow:noop},back:()=>1,ease:()=>1,slab:noop,blade:noop,steel:[],COAL:[],uiWrap:(s,x,y)=>y+12,
    TPFieldArena:A,TPFieldCards:{load:noop,tooltip:noop,big:showCard,small:showCard,inspect:noop},TPFieldOpening:{begin:()=>({})},
    TPFieldFinish:{result:(a,again,review,back,o)=>{
      buttons.set(o.play,{click:again});buttons.set(o.back,{click:back});
    }},
    TPFieldBuilder:{open:()=>({close:noop})},TPFieldTable:{inset:noop},
    TPFieldPixel:{rect:noop,line:noop,polygon:noop,dot:noop,oval:noop},
    TPLegend:{show:noop},TPHist:{arrow:noop},TPFeel:{calm:true,clear:noop,frame:noop,say:noop,buzz:noop},TPGems:{clear:noop},TPDeck:{clear:noop}
  });
  for(const script of scripts)script.runInContext(context);
  const TP=vm.runInContext('TP',context),F=vm.runInContext('TPFields',context);
  Object.assign(TP.shop,{table:()=>null,shelf:noop,purse:noop});
  Object.assign(TP.save.won,won);
  assert.deepEqual(Object.keys(Proto.screens).sort(),screens);
  for(const load of loads)load();
  assert.equal(paths.length,1,'Duplicate initial routing: '+paths.join(' -> '));
  const expect=id=>assert.equal(Proto.name,id,[at||'standalone',search,paths.join(' -> ')].join(' '));
  const draw=(id='tpFields')=>{expect(id);words.length=shown.length=0;buttons.clear();Proto.draw();};
  const click=id=>{const b=buttons.get(id);assert(b&&!b.off,'Missing '+id+' in '+[...buttons.keys()]);b.click();};
  function menu() {
    choices=null;draw('tpTitle');
    for(const id of choices)assert(['play','one','three','edit','tpShop','emberCup','rules'].includes(id),id);
    return choices;
  }
  function choose(id) {
    menu();click(id);
  }
  function win() {
    const s=A.s;
    if(s.opening)A.open([]);
    Proto.cur.step();
    // Two legal concessions produce a deterministic win through the live engine.
    if(s.turn===0)assert(F.act(s,{t:'end'},()=>.5));
    for(const p of [0,1])assert(F.act(s,{t:'fold',p},()=>.5));
    assert(s.over&&s.winner===0);
    Proto.cur.step();Proto.cur.step();
  }
  const events=name=>messages.filter(m=>m.threepots===name);
  return {TP,A,buttons,words,shown,events,expect,draw,click,menu,choose,win,key:k=>Proto.key(k)};
}

for(const search of ['', '?fields']) {
  const app=boot(null,{search});
  app.draw();
  assert(app.words.includes('CHOOSE YOUR OPPONENT'));
  assert.equal([...app.buttons.keys()].filter(id=>/^foe\d+$/.test(id)).length,8);
  app.key('Escape');
  assert(app.menu().includes('edit'));
  app.choose('play');app.draw();
  app.click('foe0');app.draw();
  assert(app.buttons.has('start'));
  app.click('start');
  assert(app.A.s.opening&&!app.A.watch);
}
{
  const app=boot('road',{owed:[['xMason','Mason']]});
  app.draw();
  assert(app.words.includes('THE DEALER'));
  assert(!app.buttons.has('foe0'));
  app.key('Escape');app.choose('play');app.draw();
  app.click('start');
  assert.equal(app.A.foe,'THE DEALER');
  assert(app.A.s.opening&&!app.A.watch);
  app.win();
  assert.equal(app.TP.save.won.dealer,1);
  assert(app.TP.save.coll.includes('xDealer'));
  assert(!app.TP.save.coll.includes('xMason'));
  app.key('Escape');
  app.draw('tpFound');assert.deepEqual(app.shown.sort(),['xDealer','xMason']);app.click('found');
  const saved=app.events('save').at(-1).save;
  for(const id of ['xDealer','xMason'])assert.equal(saved.coll.filter(c=>c===id).length,1);
  assert.deepEqual(app.events('leave').map(m=>m.res),['win']);
}
{
  const app=boot('town');
  app.key('Escape');
  assert(!app.menu().includes('tpShop'));
}
{
  const app=boot('town',{here:['dealer','smith'],won:{dealer:1}});
  app.draw();
  assert(app.words.includes('THE DEALER'));
  assert(app.words.includes('THE SMITH'));
  for(const name of ['THE GATEKEEPER','THE SCHOLAR','THE CHARM-MAKER','THE SPARRING MASTER','THE HOUSE'])
    assert(!app.words.includes(name),name);
  app.click('exit');
  assert(!app.menu().includes('emberCup'));
  app.choose('tpShop');app.draw('tpShop');app.click('take');
  assert.equal(app.events('buy').length,1);assert.equal(app.TP.host.embers,40);
  const purchase=app.events('buy')[0];
  assert(purchase.save.coll.includes(purchase.id));
  app.draw('tpShop');app.click('got');app.click('got');
  app.key('Escape');app.expect('tpTitle');
  app.key('KeyO');app.draw('tpOptions');app.click('speed2');assert.equal(app.TP.opt().speed,2);
  app.key('Escape');app.expect('tpTitle');
}
{
  const app=boot('town',{here:['dealer','smith','spar','gate'],won:{dealer:1}});
  app.key('Escape');app.choose('emberCup');
  app.draw();assert(app.words.includes('CUP SEMIFINAL'));app.click('start');
  const first=app.A.foe,before=app.TP.save.coll.length;
  app.win();app.draw();app.click('CONTINUE');
  if(app.TP.save.coll.length>before){
    app.draw('tpFound');assert.deepEqual(app.shown,Array.from(app.TP.save.coll.slice(before)));
    app.click('found');
  }
  app.draw();assert(app.words.includes('CUP FINAL'));app.click('start');
  assert.notEqual(app.A.foe,first);
  app.win();app.draw();app.click('FINISH');
  app.draw('tpFound');assert(app.shown.includes('xRival'));app.click('found');
  app.expect('tpTitle');
  assert(app.TP.save.cup.done&&!app.TP.save.cup.out);
  assert.equal(app.TP.save.coll.filter(c=>c==='xRival').length,1);
}
{
  const app=boot('fire');
  app.choose('one');app.draw();app.click('watch');assert(app.A.watch);
  app.win();app.key('Escape');app.draw();
  assert(!app.TP.host.sat&&!app.TP.save.won.dealer);
  assert(!app.TP.save.coll.includes('xDealer'));
  assert(!app.events('pay').length&&!app.events('sat').length);
  app.click('start');assert(!app.A.watch);
}
for(const id of ['one','three']) {
  const app=boot('fire');
  assert.deepEqual(app.menu(),['one','three','edit','rules']);
  app.choose(id);app.draw();
  assert(app.words.includes('THE DEALER'));
  assert(app.words.includes(id==='three'?'BEST OF 3':'QUICK GAME'));
  app.click('start');
  assert(app.A.s.opening&&!app.A.watch);
  app.win();app.draw();
  if(id==='three'){
    assert.equal(app.events('pay').length,0);
    assert(app.TP.save.coll.includes('xDealer'));
    app.click('NEXT GAME');app.win();app.draw();
  }
  assert.equal(app.events('sat').length,1);
  assert.deepEqual(app.events('pay').map(m=>m.n),[id==='three'?30:10]);
  app.click('RETURN');
  app.draw('tpFound');assert.deepEqual(app.shown,['xDealer']);app.click('found');
  assert.deepEqual(app.events('leave').map(m=>m.res),['win']);
}
{
  const app=boot('fire',{sat:true});
  assert.deepEqual(app.menu(),['rules']);
  app.choose('rules');app.draw();app.click('close');app.expect('tpTitle');
}
for(const search of ['', '?fields']) {
  const app=boot('cards',{search,owed:[['xMason','Mason']],won:{dealer:1}});
  app.draw('tpFound');
  assert(app.TP.save.coll.includes('xMason'));
  app.click('found');
  assert.equal(app.events('leave').length,1);
}
console.log('Fields entry, road, town, shop, options, Ember Cup, campfire and earned-card routes passed.');
