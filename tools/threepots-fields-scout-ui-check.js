'use strict';
// node tools/threepots-fields-scout-ui-check.js
// Let the actual Fields screen, arena, cards and sequencer handle the two
// decisions. Record what they expose instead of drawing the table underneath.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const F=require('./threepots-fields'),{TP}=require('./threepots-lab-core');
const code=['unlocks','session','cards','sequence','arena','seats','ui'].map(name=>
  fs.readFileSync(__dirname+'/threepots-fields-'+name+'.js','utf8')).join('\n');
const noop=()=>{},clear={clear:noop},fixed=()=>.99999;
const font=fs.readFileSync(__dirname+'/../js/ui.js','utf8');
const measure=vm.runInNewContext(font+'\nuiTextW=s=>lettersOf(s,FONT_S,0).w;({uiTextW,uiWrapLines})',{nameIn:s=>s});

function test(W,H,touch,w,watch,choice) {
  const hits=new Map(),cards=[],words=[],say={};
  let screen;
  const custom=['xMagistrate',...F.rosters.Crossroads.filter(id=>id!=='xMagistrate')].slice(0,F.SIZE);
  const store=new Map([['tp.fields.deck.2',JSON.stringify(custom)]]);
  const clock={t:0,add:(id,api)=>{screen=api;}};
  const gradient=()=>({addColorStop:noop});
  const g={save:noop,restore:noop,translate:noop,scale:noop,fillRect:noop,
    createLinearGradient:gradient,createRadialGradient:gradient};
  const U={BW:136,BH:192,Stage:{wide:true,touch},Pointer:{off:noop},over:()=>false,lists:[],
    layout:()=>({}),bigCard:(c,x,y)=>cards.push({id:c.id,x,y}),
    btn:(x,y,b,h,word,o)=>hits.set(o.id,{...o,word,b}),
    tap:(x,y,b,h,id,click,o)=>hits.set(id,{click,...o})};
  const scope={W,H,TP:{...TP,host:null,save:{}},TPFields:F,TPUI:U,Proto:clock,UI:{g},Mouse:{},...measure,
    localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
    TPFeel:{...clear,frame:noop,later:noop,say:noop},TPDeck:{...clear,catch_:noop,take:assert.fail,deal:()=>0},
    TPGems:{...clear,turn:noop},TPLegend:clear,TPSmall:clear,TPBrush:{},TPFieldFX:{},TPFieldDeath:{},
    TPFieldSummons:{},TPFieldTable:{},TPFieldFinish:{schedule:(A,s,a,d)=>d},
    TPFieldPixel:{rect:noop,line:noop,dot:noop,oval:noop,polygon:noop},
    TPFieldOpening:{begin:noop},CardFace:{fetch:noop},Image:class{},CARD_PICS:{dir:''},
    uiText:(s,x,y)=>words.push({s,y}),bigText:(s,n)=>({s,tw:7*n*s.length,th:12*n}),
    drawT:(g,t,x,y)=>words.push({s:t.s,y,h:t.th}),backdrop:noop,HOT:[],INK:'',CREAM:'',
    structuredClone,URLSearchParams,location:{search:''},window:{addEventListener:noop},
    document:{getElementById:()=>say}};
  const [A,C,X]=vm.runInNewContext(code+'\n;[TPFieldArena,TPFieldCards,TPFieldUnlocks]',scope);
  const calls=[],record=X.recordWin;
  X.recordWin=id=>{calls.push(id);return record(id);};
  screen.enter();
  // Choose the last rival and a custom deck containing an unmet boss.
  // The player may use that deck. Neither Watch seat may expose the boss.
  for(const key of ['ArrowLeft','ArrowLeft','Enter','ArrowLeft',watch?'KeyW':'Enter'])screen.key(key);
  const match=A.s;
  assert.equal(A.opponent,'THE HOUSE');
  assert.equal(A.watch,watch);
  const listOf=p=>[...p.hand,...p.deck].map(c=>c.id).sort();
  assert.deepEqual(listOf(match.players[1]),[...X.deck(F.featured['Last Call'],'judge')].sort());
  assert.deepEqual(listOf(match.players[0]),[...(watch?X.deck(custom):custom)].sort());
  if(match.opening)assert(F.open(match,[],fixed));
  A.draw=noop;
  if(!watch&&!choice&&!w) {
    screen.key('Escape');screen.draw();hits.get('yes').click();
    assert(!screen.deckView);
    screen.key('Enter');
  } else {
    // Let one side concede two pots. Polling the finished match twice must
    // credit a player win only once, never a defeat or a watched win.
    if(match.turn===w)assert(F.act(match,{t:'end'},fixed));
    for(const p of [0,1])assert(F.act(match,{t:'fold',p},fixed));
    assert.equal(match.winner,w);
    screen.step();screen.step();
  }
  const expected=!watch&&choice&&!w?['judge']:[];
  assert.deepEqual(calls,expected);
  assert.deepEqual(JSON.parse(store.get('tp.fields.wins.1')||'[]'),expected);
  assert.equal(store.get('tp.fields.deck.2'),JSON.stringify(custom));
  const list=['xAllIn',...F.rosters.Crossroads.filter(id=>id!=='xAllIn')].slice(0,F.SIZE);
  const s=F.newGame(list,list,w,fixed),pl=s.players[w];
  assert(F.open(s,[],fixed));pl.mana=F.CAP;
  assert(F.act(s,{t:'play',i:0,p:0},fixed));
  const src=s.pots[0].rows[w][0];
  A.start(s,watch,[]);A.chooser=src.key;
  const draw=()=>{hits.clear();cards.length=words.length=0;screen.draw();};
  const hidden=w||watch;
  draw();
  const i=s.choice.items.indexOf('scout');
  assert(i>=0);
  if(hidden) A.act({t:'choose',i});
  else {
    const scout=hits.get('pick'+i);
    assert.equal(scout.word,'SCOUT');assert.equal(scout.sub,F.tactics.scout);
    assert(measure.uiTextW(scout.sub)<=scout.b-88);
    scout.click();
  }
  assert.equal(s.choice.type,'scout');
  assert.equal(A.sequence.casts[0].kind,'discover');
  assert.equal(A.sequence.casts[0].to.deck,w);
  assert(!A.G.drew.length);
  const pair=pl.deck.slice(-2).reverse(),hand=pl.hand.slice();
  draw();assert.equal(cards.length,0);
  clock.t=A.until+.01;draw();
  if(hidden) {
    assert(!cards.length&&!hits.size&&!words.length);
    A.act({t:'choose',i:choice});
  } else {
    assert.deepEqual(cards.map(c=>c.id),pair.map(c=>c.id));
    const heading=words.find(t=>t.s==='SCOUT');
    const hint=words.find(t=>/next draw.*bottom/i.test(t.s));
    assert(hint&&measure.uiTextW(hint.s)<=370);
    assert(heading&&heading.y+heading.h<hint.y-6);
    for(const c of cards) assert(c.x>0&&c.x+U.BW<W&&c.y-43>hint.y&&c.y+U.BH+9<H);
    for(const hit of hits.values()) assert(!hit.drag);
    hits.get('pick'+choice).click();
  }
  assert.equal(s.choice,null);assert.deepEqual(pl.hand,hand);
  assert.equal(pl.deck.at(-1),pair[choice]);assert.equal(pl.deck[0],pair[1-choice]);
  assert(!A.G.drew.length&&A.hist[0].c.key===src.key);
  assert(say.textContent&&!A.sequence.casts.length);
  if(hidden)for(const c of pair) {
    assert(!say.textContent.includes(F.cards[c.id].name));
    assert(!A.hist.some(h=>h.notes.join(' ').includes(F.cards[c.id].name)));
  }
  if(!hidden) {
    // Top-three draw cards retain their pull-to-hand interaction.
    clock.t=A.until+.01;
    s.choice={type:'deal',p:0,items:pl.deck.slice(-3).map(c=>c.id)};
    draw();assert.equal(cards.length,3);
    for(const hit of hits.values())assert(hit.drag);
    for(const d of Object.values(F.cards))if(d.traits.includes('discover')) {
      const notes=C.notesFor({id:d.id},134);
      assert(notes.some(n=>n.name==='Discover'&&n.text.includes('Scout')));
      assert(notes.reduce((h,n)=>h+n.h,7)<=H-11,'tooltip fits '+d.id);
    }
  }
}
for(const [W,H,touch] of [[560,300,true],[720,405,false]])for(const i of [0,1]){
  test(W,H,touch,0,false,i);test(W,H,touch,1,false,i);test(W,H,touch,0,true,i);
}
console.log('Scout UI passed. Safe deals, standalone wins, Watch, both picks, card order, tooltip fit, history and effects.');
