'use strict';
// node tools/threepots-fields-album-check.js
// Exercise the actual builder and case renderer at the boundaries of edits.
// Simulate a clock and collect the printed faces instead of saving screenshots.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('./threepots-fields'),{TP}=require('./threepots-lab-core');
const ids=Object.keys(F.cards).filter(id=>!TP.DEFS[id]?.from)
  .sort((a,b)=>F.cards[a].cost-F.cards[b].cost || F.cards[a].name.localeCompare(F.cards[b].name));
const noop=()=>{}, ctx={
  save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,transform:noop,
  drawImage:noop,fillRect:noop,createLinearGradient:()=>({addColorStop:noop}),beginPath:noop,rect:noop,clip:noop
};
const code=['album','carry','builder'].map(name=>fs.readFileSync(__dirname+'/threepots-fields-'+name+'.js','utf8')).join('\n');
function test(W,H,calm){
  const hits=new Map(), sounds=[], printed=[], clock={t:0}, handles=new Map();
  const mouse={x:0,y:0};let carrying=false;
  const input={style:{},value:'',focus:noop,blur:noop,setAttribute:noop,remove:noop};
  const scope={
    W,H,Mouse:mouse,Proto:clock,TPFields:F,TPFeel:{calm,say:k=>sounds.push(k),buzz:noop},
    UI:{g:ctx},App:{canvas:{addEventListener:noop,removeEventListener:noop}},
    document:{body:{appendChild:noop},createElement:k=>k==='canvas'?{getContext:()=>ctx}:input},
    uiText:noop,uiTextW:s=>s.length*5,uiWrapLines:s=>[s],TPGems:{label:noop},
    clamp:(a,b,c)=>Math.max(b,Math.min(a,c)),smooth:u=>u*u*(3-2*u),
    TPFieldTable:{inset:noop},TPFieldPixel:{rect:noop,line:noop,oval:noop,dot:noop,polygon:noop},
    CardFace:{pic:()=>({}),lit:noop},
    TPUI:{CW:44,CH:56,mark:noop,over:()=>false,verb:()=>'Click',Stage:{wide:true},
      SUITCOL:{},list:(k,x,y,w,h,total)=>({y:0,v:0,max:Math.max(0,total-h),done:noop}),
      tap:(x,y,w,h,id,cb,o={})=>{
        hits.set(id,cb);handles.set(id,{x:x+w/2,y:y+h/2,drag:o.drag});
      },
      btn:(x,y,w,h,s,b)=>{if(!b.off)hits.set(b.id,b.click);}},
    TPFieldCards:{inspect:noop,tooltip:noop,words:()=>[],
      small:({id},x,y,z)=>{if(!carrying)assert.equal(z,scale);printed.push(id);}}
  };
  const [album,builder]=vm.runInNewContext(code+'\n;[TPFieldAlbum,TPFieldBuilder]',scope);
  const {slots}=album.layout(), scale=slots[0].z;
  assert.equal(slots.length,8);
  let saved, returned=false;
  const editor=builder.open({ids,name:'Crossroads',original:F.rosters.Crossroads,
    save:d=>{saved=d;return true;},lobby:()=>{returned=true;},veil:noop,giltHeading:noop,feltBox:noop});
  function draw(dt){
    clock.t+=dt;hits.clear();handles.clear();printed.length=0;editor.draw();
  }
  function click(id){
    assert.ok(hits.has(id),'missing '+id);
    hits.get(id)();
  }
  draw(0);draw(.12);draw(.15);
  const roster=()=>[...hits.keys()].filter(k=>k.startsWith('list-')).map(k=>k.slice(5));
  const visible=roster(), original=F.rosters.Crossroads;
  assert.deepEqual(visible,ids.filter(id=>original.includes(id)).slice(0,visible.length));
  assert.ok(visible.length>=9);
  assert.ok(!hits.has('tab-deck'));
  const collect=()=>{
    const collected=printed.slice();
    while(hits.has('next')){
      click('next');draw(.21);collected.push(...printed);
    }
    return collected;
  };
  // All cards keep their addresses. Only the Available tab omits the draft.
  assert.deepEqual(collect(),ids);
  click('tab-available');draw(.3);
  assert.deepEqual(collect(),ids.filter(id=>!original.includes(id)));
  const later=visible[8],outgoing=visible[0],replacement=ids.find(id=>!original.includes(id));
  click('list-'+later);draw(.3);assert(printed.includes(later));
  const spread=printed.slice();
  click('edit'+later);draw(.25);
  assert.deepEqual(roster(),visible);assert(!hits.has('undo'));
  click('cut-'+later);draw(.4);assert.ok(!roster().includes(later)&&hits.has('add'));
  assert.deepEqual(printed,spread);
  click('edit'+later);draw(.45);
  assert.deepEqual(printed,spread);assert.deepEqual(roster(),visible);
  click('undo');draw(.25);click('add');draw(.22);
  assert.deepEqual(collect(),ids.filter(id=>!original.includes(id)||id===later));
  click('undo');draw(.3);assert.deepEqual(roster(),visible);
  click('tab-all');draw(.3);
  assert.deepEqual(printed,ids.slice(0,8));
  input.value=F.cards[replacement].name;input.oninput();draw(.05);
  assert.deepEqual(printed,[replacement]);
  click('edit'+replacement);draw(.09);
  if(!calm)assert.ok(!hits.has('edit'+replacement));
  draw(.14);
  assert.deepEqual(printed,[replacement]);assert.ok(hits.has('keep'));
  editor.key('Escape');draw(.22);
  assert.deepEqual(printed,[replacement]);assert.deepEqual(roster(),visible);
  function pull(id,dest,abort=false){
    const from=handles.get(id),to=typeof dest==='string'?handles.get(dest):dest;
    assert.ok(from?.drag && to,id);
    const u=scope.TPUI;
    u.Press={x:from.x,y:from.y,t:clock.t,h:{id},moved:true};
    mouse.x=to.x;mouse.y=to.y;
    u.Drag=from.drag;carrying=true;from.drag.start();draw(.115);
    u.Drag=u.Press=null;
    from.drag.drop(abort?-999:to.x,abort?-999:to.y);
    carrying=false;draw(.55);
  }
  const row='list-'+later,book='edit'+replacement;
  const center={x:W*.39,y:H*.47};
  pull(book,row,true);pull(row,center,true);pull(row,row);
  assert.deepEqual(roster(),visible);
  assert(!hits.has('undo'));
  pull(row,center);
  assert(!roster().includes(later)&&!hits.has('save'));
  // Drop over an occupied row with space left. This must add, never replace.
  pull(book,'list-'+outgoing);
  assert(hits.has('save') && roster().includes(outgoing) && roster().includes(replacement));
  editor.key('KeyZ');draw(.32);editor.key('KeyZ');draw(.32);
  assert.deepEqual(roster(),visible);
  editor.key('KeyY');draw(.32);assert(!roster().includes(later));
  editor.key('KeyZ');draw(.32);
  pull(book,row);
  assert(hits.has('save') && roster().includes(replacement) && !roster().includes(later));
  click('undo');draw(.24);assert.deepEqual(roster(),visible);
  // Choosing a swap never turns the collection into a second deck list.
  click('edit'+replacement);draw(.28);
  assert.deepEqual(printed,[replacement]);assert(!hits.has('next'));
  click('list-'+later);
  for(const dt of [.083,.05,.072,.11,.083,.1])draw(dt);
  assert.ok(roster().includes(outgoing)&&!roster().includes(later));
  assert.deepEqual(printed,[replacement]);assert.equal(saved,undefined);
  click('save');draw(.08);
  if(!calm){draw(.06);draw(.09);draw(.25);}
  assert.ok(returned && F.valid(saved) && saved.includes(replacement) && saved.includes(outgoing) && !saved.includes(later));
  for(const cue of ['Page','Remove','Add','Lift','Swap','Close'])assert.ok(sounds.includes('tpAlbum'+cue),cue);
  editor.close();
}
for(const size of [[560,300],[720,405],[1024,576]])for(const calm of [false,true])test(...size,calm);
console.log('Case, drag and drop, cancel, redo, decklist, cross-page swaps, constant print size, collection order, edit timing, audio cues, undo and save passed with and without motion.');
