'use strict';
// node tools/save-check.js — no browser profile or real storage.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
function storage() {
  const m = new Map();
  return {
    getItem: k => m.get(k) ?? null, removeItem: k => m.delete(k),
    setItem(k, v) { if (this.fail === k) throw Error('Out of space'); m.set(k, String(v)); },
  };
}
const noop = () => {};
const canvas = () => ({ getContext() { return new Proxy({ canvas: this, getTransform: () => ({a:1,d:1,e:0,f:0}),
  measureText: () => ({ width: 0 }), createLinearGradient: () => ({addColorStop:noop}), createRadialGradient: () => ({addColorStop:noop}),
  createImageData: (w,h) => ({ data: new Uint8ClampedArray(w*h*4) }) }, { get: (t,k) => t[k] ?? noop }); },
  style: {}, addEventListener: noop, setAttribute: noop });
// No art or audio banks per tab. The browser audit slot-backups.js covers
// all 18 generated maps, rewards, UI and input using the entire live page.
const sources = ['core','engine','moves','party-moves','arts','items','slots','gear','run','title','runsave','camp5','ui2-gear','arena','backup'].map(name => {
  const file = 'js/' + name + '.js';
  let src = read(file);
  if (name === 'arena') src = src.slice(0,src.indexOf('const AR_ROW =')); // omit UI and lesson hooks
  return new vm.Script(src,{ filename:file });
});
function page(localStorage = storage(), sessionStorage = storage()) {
  const ctx = vm.createContext({ assert, console, performance, addEventListener:noop, removeEventListener:noop,
    setTimeout:noop, clearTimeout:noop, requestAnimationFrame:noop, Image:class{}, navigator:{},
    document:{createElement:canvas, getElementById:canvas, addEventListener:noop, currentScript:{src:'file:///game/js/cards.js'}, body:{appendChild:noop}},
    ART:{}, A5V:{}, Sfx:{play:noop}, App:{wall:1}, Strap:{has:()=>false}, uiEnd:noop, ACTS:{1:{}}, actLabel:()=> 'Area 1',
    location:{search:'',hash:'',protocol:'file:',href:'file:///game/index.html'}, localStorage, sessionStorage, URL, URLSearchParams, atob, btoa });
  ctx.window = ctx.self = ctx;
  for (const s of sources) s.runInContext(ctx);
  const test = s => vm.runInContext(s, ctx);
  test("Store.canWrite=true; Bank.load(); baseGearGive(); applyArts();");
  return test;
}

// Reload with the same tab, then with two tabs sharing a browser.
const db = storage(), tab1 = storage(), tab2 = storage();
let a = page(db, tab1);
a(`Bank.story.intro=true; Bank.story.a5Draw=['hero','sister','rival','mage'];
Bank.story.campConversations=['test']; Bank.embers=101; Bank.save();`);
a = page(db, tab1);
a(`assert(Array.isArray(Bank.story.a5Draw)); assert(Array.isArray(Bank.story.campConversations));
Bank.story.a5Draw=Object.assign({}, Bank.story.a5Draw); Bank.save();`);
a = page(db, tab1);
a(`assert.equal(Bank.story.a5Draw.join(), 'hero,sister,rival,mage');
A5V.drawing=()=>({width:160,height:200}); assert(Camp5.paper());`);
const save1 = db.getItem('hyuugame.bank');
db.setItem('hyuugame.bank.2', JSON.stringify({ ...JSON.parse(save1), embers:223 }));
tab2.setItem('hyuugame.slot','2');
let b = page(db, tab2);
b(`assert.equal(Bank.embers,223); Slots.use(2,false);`);
a(`assert.equal(Slots.cur(),1); assert.equal(ArenaBook.key(), 'hyuugame.bank.arena');
assert.equal(RunSave.key(), 'hyuugame.bank.run'); ArenaBook.put(d=>{d.won.stone=1});`);
const road = `Run.s={act:1,r:makeRng(91),gear:wornNowOf('hero'),party:[],pack:{},boons:[],map:Run.storyMap(),path:[],seed:91,hp:120,hpMax:120};`;
a(road+`assert(RunSave.write({kind:'map'}));`);
b=page(db,tab2);
b(`assert.equal(Bank.embers,223); assert.equal(Arena.won(arT('stone')),0); assert(!RunSave.has());`);
a=page(db,tab1);
a(`assert.equal(Bank.embers,101); assert.equal(Arena.won(arT('stone')),1); assert(RunSave.has());`);
const stale = page(db, tab1);
a(`RunSave.clear();Bank.embers=102;Bank.save();`);
stale(road+`Bank.embers=9; Bank.save(); assert.equal(RunSave.write({kind:'map'}),false);
assert(!Slots.ready());assert(Slots.stale);assert(!Slots.alert.hidden);assert.equal(ArenaBook.put(d=>{d.won.stone=999}),false);`);
assert.equal(JSON.parse(db.getItem('hyuugame.bank')).embers,102);
assert.equal(JSON.parse(db.getItem('hyuugame.bank.arena')).won.stone,1);
assert.equal(db.getItem('hyuugame.bank.run'),null);
db.setItem('hyuugame.bank.3.bak', save1);
a(`assert(Slots.used(3));assert.equal(Slots.info(3).embers,101);Title.refreshSlots();
Title.mode='new';Title.slot=3;Title.take(3);assert.equal(Title.arm,'new3');`);
assert.equal(db.getItem('hyuugame.bank.3.bak'),save1);
db.fail='hyuugame.bank';
a(`Bank.save();assert(!Slots.ready());assert(!Slots.alert.hidden);`);
db.fail=null;
a(`Bank.save();assert(Slots.ready());assert(Slots.alert.hidden);`);
console.log('Portrait, backup recovery, concurrent tabs and storage errors passed.');

// A missing serial number from dismantling used to duplicate the sabre on every load.
a(`for(const id of ['hideEdge','quillSabre','tuskblade']) Bank.gear.push({uid:Bank.uid++,id,lv:0});
assert.equal(Forge.breakDown(Bank.gear.find(p=>p.id==='hideEdge').uid), null);` + road + `
CampGear.prepare();assert(RunSave.write({kind:'map'}));`);
const assertInventory = `
RunUI.open=()=>{}; assert(RunSave.resume()); CampGear.prepare();
const copy=CampGear.owned('weapon').filter(p=>p.id==='quillSabre');
assert.equal(copy.length,1); assert.equal(Bank.piece(copy[0].uid).id,'quillSabre');
assert.equal(CampGear.all().length,Bank.gear.length);
assert.equal(CampGear.wear('weapon',copy[0]),undefined);`;
a = page(db,tab1); a(assertInventory);
const legacy = JSON.parse(db.getItem('hyuugame.bank.run'));
delete legacy.bank.uid;
legacy.bank.gear.forEach(p=>delete p.uid);
db.setItem('hyuugame.bank.run',JSON.stringify(legacy));
a = page(db,tab1); a(assertInventory);
a(`assert(RunSave.write({kind:'map'}));`);
console.log('Current and legacy camp gear passed.');
const packed = a('SlotBackup.encode(1)');
const file = JSON.parse(packed);
assert.equal(file.arena.won.stone,1);
const data = a(`SlotBackup.decode(${JSON.stringify(packed)})`);
assert.equal(data.info.embers,102);
const before = a('Slots.snapshot(2)');
const restore = `Slots.replace(2,${JSON.stringify(data.values)}, ${JSON.stringify(before)})`;
db.fail = 'hyuugame.bank.2.run';
assert.equal(a(restore), false);
for(const [k, v] of Object.entries(before)) assert.equal(db.getItem(k),v);
db.fail = null;
assert.equal(a(restore), true);
assert.equal(a(restore), false);
b = page(db,tab2);
b(`assert.equal(Bank.embers,102);assert(RunSave.has());assert.equal(Arena.won(arT('stone')),1);`);
for(const change of [
  d=>delete d.town, d=>{d.town.gear[0].id='no-such-gear'}, d=>{d.town.embers=-3},
  d=>{d.run.bank={}}, d=>{d.run.s.map=null}, d=>{d.run.s.map.edges['0,2']=['no-stop']},
  d=>{d.run.at={kind:'reward',reward:{}}}, d=>{d.run.at={kind:'reward',reward:{boons:['bad']}}},
  d=>{d.arena.runs=[{}]},d=>{d.arena.going={T:'no-such-tournament'}},d=>{d.town.story.constructor={}},
]) {
  const d=JSON.parse(packed); change(d);
  assert.throws(()=>a(`SlotBackup.decode(${JSON.stringify(JSON.stringify(d))})`));
}
console.log('Save transfer, rollback and bad file checks passed.');
