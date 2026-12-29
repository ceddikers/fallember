'use strict';
// node tools/threepots-fields-open-hand-check.js
// Two deals per opponent. Check legality, isolation and accounting, never a win target.
const assert=require('node:assert/strict');
const live=require('./threepots-fields');
const F=live.lab({archived:true});
const snapshot=structuredClone([live.cards,live.tactics,live.rosters,live.featured]);
assert.equal(F.tactics.scout,'Draw a card.');
const {decks}=require('./threepots-fields-suit-lab');
const {swaps,isolate,isolated,run}=require('./threepots-fields-open-hand');
const original=structuredClone(F.cards), base=decks['Open Hand'];
const count=(ids,trait)=>ids.filter(id=>F.cards[id].traits.includes(trait)).length;
for (const [name,subs] of Object.entries(swaps)) {
  const ids=base.map(id=>subs[id]??id);
  assert(F.valid(ids),name);
  assert.equal(ids.filter((id,i)=>id!==base[i]).length,Object.keys(subs).length);
  ids.forEach((id,i)=>{
    assert.equal(F.cards[id].cost,F.cards[base[i]].cost);
    assert.deepEqual(F.cards[id].suits,F.cards[base[i]].suits);
  });
  const lost={mobile:2,stationary:4,discover:6,choices:6};
  assert.equal(count(ids,'discover'),6-(lost[name]??0),name);
  assert.equal(count(ids,'deal'),['signal','choices'].includes(name)?0:1,name);
}

// Only the pilot's copies may change. Give the opponent the very same original
// list and check both hands and decks, including printed Shield at creation.
const changed={textDiscover:6,textMobile:2,textStationary:4,textSignal:1,textChoices:7,
  textShield:3,textDamage:3,textStrikes:2,textMovement:7,textSuits:15,textAll:15,
  textAllIn:1,textFair:1,textMobileLeaf:2};
for (const [name,muted] of Object.entries(isolate)) {
  const {G,ids}=isolated(name);
  assert(G.valid(ids));
  assert.equal(ids.filter((id,i)=>id!==base[i]).length,changed[name],name);
  const s=G.newGame(ids,base,0,()=>.99999);
  const units=s.players.map(p=>p.hand.concat(p.deck));
  for(const [i,id] of ids.entries()) {
    const d=G.cards[id], before=original[base[i]];
    assert.deepEqual(G.cards[base[i]],before);
    assert.equal(units[0][i].id,id);
    assert.equal(units[1][i].id,base[i]);
    assert.equal(units[0][i].shield,d.traits.includes('shield'));
    assert.equal(units[1][i].shield,before.traits.includes('shield'));
    assert.deepEqual([d.cost,d.attack,d.hp],[before.cost,before.attack,before.hp]);
    const mobile=before.leaf&&before.traits.includes('discover');
    const selected=name==='textAllIn'?base[i]==='xAllIn':name==='textFair'?base[i]==='xWeather':
      name==='textMobile'?mobile:name==='textStationary'?!before.leaf:true;
    assert.deepEqual(d.traits,before.traits.filter(t=>!selected||!muted.includes(t)));
    assert.equal(d.leaf,before.leaf&&name!=='textMovement'&&!(name==='textMobileLeaf'&&mobile));
    assert.deepEqual(d.suits,before.suits.filter(k=>name!=='textSuits'||!['blade','cup'].includes(k)));
    assert.equal(d.arrival,d.traits.some(t=>G.arrivalTraits.has(t))||d.suits.some(k=>['blade','cup'].includes(k)));
  }
}

async function check() {
  const params=[2,729183], groups=['once','onceAllIn','onceFair','skipBarrier','skipScout','skipBoth','textDiscover',
    'moveSkipBarrier','moveSkipScout','moveSkipBoth','playSkipBoth'];
  const result=await run(...params,1,groups);
  const repeat=await run(...params,3,[]);
  assert.deepEqual(repeat.treatments[0],result.treatments[0]);
  assert.deepEqual(result.treatments.map(t=>t.name),['base',...groups]);
  for(const t of result.treatments) {
    const c=t.counts, n=c.discover??0;
    const sum=prefix=>Object.keys(c).reduce((a,k)=>a+(k.startsWith(prefix)?c[k]:0),0);
    assert.equal(sum('source_'),n);
    assert.equal(sum('pick_'),n);
    assert.equal(sum('offer_'),3*n);
    assert.equal(sum('crossing_'),c.moveDiscover??0);
    assert.equal(sum('played_')+sum('crossing_'),n);
    for(const k of Object.keys(F.tactics)) assert((c['pick_'+k]??0)<=(c['offer_'+k]??0));
    assert.equal(t.matchups.length,14);
    assert.equal(t.starts+t.reply,t.wins);
    for(const k of ['games','wins','draws','starts','reply'])
      assert.equal(t[k],t.matchups.reduce((a,m)=>a+m[k],0));
    for(const m of t.matchups) {
      assert.match(m.scores,/^[012]{4}$/);
      const won=[...m.scores].map(v=>v==='0'?1:0);
      assert.equal(m.starts,won[0]+won[2]);
      assert.equal(m.reply,won[1]+won[3]);
      assert.equal(m.draws,m.scores.split('2').length-1);
    }
    if(t.name==='textDiscover') { assert.equal(n,0); continue; }
    assert(n>0&&c.offer_barrier>0&&c.offer_scout>0);
    if(t.name==='base') assert(c.moveDiscover>0&&c.pick_barrier>0&&c.pick_scout>0);
    if(t.name==='once') assert.equal(c.moveDiscover??0,0);
    if(['once','onceAllIn'].includes(t.name)) assert(c.source_xAllIn>0&&c.source_xAllIn<=t.games);
    if(['once','onceFair'].includes(t.name)) assert(c.source_xWeather>0&&c.source_xWeather<=t.games);
    if(['skipBarrier','skipBoth'].includes(t.name)) assert.equal(c.pick_barrier??0,0);
    if(['skipScout','skipBoth'].includes(t.name)) assert.equal(c.pick_scout??0,0);
    if(t.name.startsWith('moveSkip')) {
      assert(c.played_barrier>0 && c.played_scout>0 && c.moveDiscover>0);
      if(t.name!=='moveSkipScout') assert.equal(c.crossing_barrier??0,0);
      if(t.name!=='moveSkipBarrier') assert.equal(c.crossing_scout??0,0);
    }
    if(t.name==='playSkipBoth') {
      assert(c.crossing_barrier>0 && c.crossing_scout>0);
      assert.equal((c.played_barrier??0)+(c.played_scout??0),0);
    }
  }
  assert.deepEqual(F.cards,original);
  assert.deepEqual([live.cards,live.tactics,live.rosters,live.featured],snapshot);
  console.log('Open Hand passed '+(result.games+repeat.games)+' games. Swaps, private cards, Discover limits, excluded picks, counts and worker replay agree.');
}
check().catch(err=>{console.error(err);process.exitCode=1;});
