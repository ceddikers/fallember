'use strict';
// Campaign decks must never use extra cards from a different save slot.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {TP}=require('./threepots-lab-core'),F=require('./threepots-fields');
const source=['unlocks','seats'].map(k=>fs.readFileSync(require.resolve('./threepots-fields-'+k),'utf8')).join('\n');
const presets={...F.rosters,...F.featured},catalog=Object.keys(F.cards).filter(k=>!TP.DEFS[k]?.from);
const store=new Map([['tp.fields.deck.2',JSON.stringify(F.featured['Last Call'])]]);
let saved=0;
const fresh=()=>({deck:TP.parts.START_DECK.slice(),coll:TP.parts.START.slice(),won:{}});
function load(save,host={area:1,met:[]}) {
  const [X,S]=vm.runInNewContext(source+';[TPFieldUnlocks,TPFieldSeats]',{
    TP:{...TP,save,host,parts:{...TP.parts,keep(){saved++;}}},TPFields:F,TPUI:{},TPFeel:{},
    TPFieldPixel:{},TPFieldTable:{},
    localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}
  });
  const ids=X.collection(),lib=S.library(ids);
  assert.equal(new Set(ids).size,ids.length);
  for(const [name,list] of Object.entries(lib.lists)){
    assert(F.valid(list),name);
    assert(list.every(k=>ids.includes(k)),name+' includes an unearned card');
  }
  return {X,ids,...lib};
}
const save=fresh(),preview=load(save),other=fresh();
assert.equal(catalog.length,127);
assert.equal(preview.ids.length,32);
assert.deepEqual(new Set(preview.ids),new Set([...TP.parts.START,'fKnife','fScribe','fFerry','fCrab']));
assert.equal(Object.keys(preview.lists).length,7);
assert.equal(preview.save('New Deck',F.featured['Last Call']),undefined);
assert.equal(saved,0);
const draft=preview.ids.slice(0,F.SIZE);
assert.equal(preview.save('New Deck',draft),'Custom');
assert.equal(saved,1);
assert.equal(load(other).lists.Custom,undefined);
assert.deepEqual([...load(save).lists.Custom],[...draft]);
assert.deepEqual(save.deck,TP.parts.START_DECK);
assert.equal(load(save,{area:6,met:catalog}).ids.length,32);
save.coll.push('xDealer');
const after=load(save);
assert.equal(after.ids.length,33);
const changed=['xDealer',...draft.slice(1)];
assert.equal(after.save('Custom',changed),'Custom');
assert.deepEqual([...load(save).lists.Custom],changed);
assert.equal(load(other).ids.includes('xDealer'),false);
assert.equal(JSON.stringify(F.featured['Last Call']),store.get('tp.fields.deck.2'));
const free=load(fresh(),null);
assert.equal(free.ids.length,127);
assert.deepEqual([...free.lists.Custom],F.featured['Last Call']);
const full=load({...fresh(),coll:catalog});
for(const [name,list] of Object.entries(presets))assert.deepEqual([...full.lists[name]],list);
for(const id of catalog) {
  const pool=preview.X.collection({host:{},save:{coll:[id]}});
  assert(pool.includes(id));
  for(const list of Object.values(presets)){
    const d=preview.X.playerDeck(list,pool);
    assert(F.valid(d)&&d.every(k=>pool.includes(k)));
    if(list.includes(id))assert(d.includes(id));
  }
}
console.log('32 starting cards, all 127 grants, seven adaptive presets, custom edits, isolated campaign slots and standalone free play passed.');
