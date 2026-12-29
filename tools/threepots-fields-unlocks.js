'use strict';
// Fields opponents take their available cards from the current save, never
// from a player's custom decks. The original lists stay intact for editing.
const TPFieldUnlocks=(()=>{
  const node=typeof module!=='undefined' && module.exports;
  const T=node?require('./threepots-lab-core').TP:TP;
  const F=node?require('./threepots-fields'):TPFields;
  const {cards}=F, {AREA,START}=T.parts;
  const key='tp.fields.wins.1', foes=T.FOES.map(f=>f.id);
  const fieldCards=['fKnife','fScribe','fFerry','fCrab'];
  // The existing area table also includes elites. Use the actual boss
  // identities here, including the two dual-suit secret bosses, the recurring
  // Hunter, and legacy fights still supported in old saves.
  const bosses=new Set((
    'xMason xBearer xStranger xInk xSable xHunter '+
    'xSun xSix xShroud xCollector xSaint xNobody xAsOne xReaper xDrummer xOutrider '+
    'xHands xMagistrate xHaru xClimber xJuggler xPilot xHost xHarbour xTailor '+
    'xWhaler xAdmirals xKeeper xWeather xModel xLodger'
  ).split(' '));
  // Only non-boss signatures may appear ahead of their ordinary area.
  // The last table's four Fields originals are always part of the base pool.
  const signatures={
    dealer:['xDealer'], smith:['xGrinder'], gate:['xRoped'],
    scholar:['xPilgrim','xSurveyor'], spar:['xFell'], charm:['xTamer'], judge:['fKnife']
  };
  // Some archetypes don't have enough cards in the first few areas.
  // Reserve substitutes for their jobs before matching the remaining slots
  // by suit, mana and keywords. Original cards always take priority.
  const standIns={
    spar:{xPilot:'c1',xDrummer:'cFire',xSurveyor:'fScribe',xNobody:'s3',
      xOutrider:'bCold',xShadow:'lToad',xGull:'fFerry',xWeather:'xLamp',xPost:'b1',xAllIn:'c2',xKite:'c3'},
    smith:{xBarber:'lSwarm',xRocket:'cLamp',xCaptain:'bCrawl'},
    scholar:{xFigure:'sCairn',xSkiff:'fFerry',xBand:'cFire',xCook:'xLamp',xClimber:'lSwarm'},
    gate:{xModel:'xRoof',xHarbour:'xKeg',xHands:'l3',xDiver:'bCrawl',xRocket:'xSack',xMason:'xOx'},
    charm:{xFigure:'l3',xAllIn:'c1',xWright:'bCrawl',xDealer:'c3'},
    judge:{xModel:'xRoof',xSun:'b3',xTamer:'xSawyers',xGull:'lRam'}
  };
  const available=Object.keys(cards).filter(id=>!T.DEFS[id]?.from);
  const base=new Set([...START,...fieldCards]);
  const list=a=>Array.isArray(a)?a:[];
  // If the campaign iframe's payload was unreadable, avoid accidentally
  // borrowing a standalone player's collection/progress from this browser.
  const missingHost=!T.host&&typeof window!=='undefined'&&window.parent!==window&&/^threepots:/.test(window.name);
  const wins=new Set();
  if (!T.host&&!missingHost) {
    try {
      for (const id of list(JSON.parse(localStorage.getItem(key)))) if (foes.includes(id)) wins.add(id);
    } catch {} // A private browser can still remember victories this session.
  }
  function recordWin(id) {
    if (T.host||missingHost||!foes.includes(id)||wins.has(id)) return false;
    wins.add(id);
    try {localStorage.setItem(key,JSON.stringify([...wins]));} catch {}
    return true;
  }
  const current=()=>missingHost?{host:{}}:{host:T.host,save:T.save,wins:[...wins]};
  // The campaign owns its collection. The standalone table is free play.
  // Keep the four Fields originals available without adding unknown ids
  // to old save files. Meeting a boss alone never awards its card.
  function collection(context=current()) {
    if (!context?.host) return available.slice();
    const owned=new Set(list(context.save?.coll));
    return available.filter(id=>base.has(id)||owned.has(id));
  }
  function stage(context=current()) {
    const {host,save}=context||{};
    // Inside Fallember there may be no Classic save on the very first visit.
    // Never use this browser's standalone wins or Classic's hosted stage (5).
    if (host) return Number.isInteger(host.area)?Math.max(1,Math.min(6,host.area)):1;
    const victories=new Set(list(context?.wins).filter(id=>foes.includes(id)));
    const classic=T.FOES.filter(f=>save?.won?.[f.id]>0);
    // Without a campaign the seven distinct Fields wins cover the five
    // card areas. Clearing the final table opens the last area's bosses.
    return Math.max(1+Math.floor(5*victories.size/foes.length),
      classic.length===foes.length?6:1,...classic.map(f=>f.lvl));
  }
  function allowed(id,foeId,context=current()) {
    if (!Object.hasOwn(cards,id)||T.DEFS[id]?.from) return false;
    const {host,save}=context||{};
    // The Ember Cup reveal is a player-only card, even after earning it.
    if (id==='xRival') return false;
    if (id==='xAllIn') return list(save?.coll).includes(id)||save?.won?.boss>0||
      (!host&&foes.every(f=>list(context?.wins).includes(f)));
    if (id==='xDealer') return foeId==='dealer'||list(save?.coll).includes(id)||save?.won?.dealer>0||
      (!host&&list(context?.wins).includes('dealer'));
    if (base.has(id)||list(save?.coll).includes(id)||list(host?.met).includes(id)||
        list(host?.owed).some(entry=>entry?.[0]===id)) return true;
    // The host knows exactly which bosses have been encountered, including
    // secret fights skipped on earlier runs. No area or role bypasses this.
    const area=id==='xHaru'?3:AREA[id]; // Upper Gate is act 7.
    if (!area) return false;
    if (bosses.has(id)) return !host&&stage(context)>area;
    return list(signatures[foeId]).includes(id)||area<=stage(context);
  }
  function name(foeId,context=current()) {
    if (foeId==='judge'&&!allowed('xMagistrate',foeId,context)) return 'THE HOUSE';
    return T.FOES.find(f=>f.id===foeId)?.name||'THE HOUSE';
  }
  function portrait(id,foeId,context=current()) {
    if (allowed(id,foeId,context)) return id;
    return list(signatures[foeId]).find(k=>allowed(k,foeId,context))||
      ({blade:'b3',stone:'s5',leaf:'l2',cup:'c3'})[cards[id]?.suit]||'s5';
  }
  function distance(id,k) {
    const d=cards[id], other=cards[k];
    return Math.abs(other.cost-d.cost)*6+
      (d.suits.some(s=>other.suits.includes(s))?0:8)+
      Math.abs(other.attack-d.attack)+Math.abs(other.hp-d.hp)-
      other.traits.filter(t=>d.traits.includes(t)).length*3;
  }
  function playerDeck(ids,pool=collection()) {
    if (!F.valid(ids)) throw Error('Expected a valid Fields deck');
    const owned=new Set(pool);
    return fill(ids,id=>owned.has(id));
  }
  function deck(ids,foeId,context=current()) {
    if (!F.valid(ids)) throw Error('Expected a valid Fields deck');
    const legal=id=>allowed(id,foeId,context);
    const special=list(signatures[foeId]);
    const slots=ids.slice();
    // Reserve the same slot for a character's own card at every stage.
    // This applies to the rival sitting across from you, never your list.
    if (special.length&&!special.some(k=>slots.includes(k))) {
      const id=special.find(legal);
      if (id) {
        const plain=slots.filter(k=>!bosses.has(k)&&!T.DEFS[k]?.only&&k!=='xDealer');
        const replace=slots.includes('xRival')?'xRival':
          (plain.length?plain:slots).reduce((a,b)=>distance(id,b)<distance(id,a)?b:a);
        slots[slots.indexOf(replace)]=id;
      }
    }
    // Reserve a stable slot for the Judge's prize. The normal boss filter
    // below fills it with a stand-in until the encounter.
    if (foeId==='judge' && !slots.includes('xSun')) {
      const plain=slots.filter(k=>!fieldCards.includes(k)&&!bosses.has(k)&&!T.DEFS[k]?.only);
      if (plain.length) {
        const replace=plain.reduce((a,b)=>distance('xSun',b)<distance('xSun',a)?b:a);
        slots[slots.indexOf(replace)]='xSun';
      }
    }
    return fill(slots,legal,foeId,true);
  }
  function fill(slots,legal,foeId,opponent=false) {
    const result=slots.map(id=>legal(id)?id:null);
    if (!result.includes(null)) return result;
    // Reserve every eligible original before filling any gaps. Never pull
    // an unrelated boss or a unique prize into a list as a substitute.
    const free=available.filter(k=>!result.includes(k)&&legal(k)&&
      (!opponent||!T.DEFS[k]?.only&&!bosses.has(k)&&k!=='xDealer'));
    for (const [original,sub] of Object.entries(standIns[foeId]||{})) {
      const slot=slots.indexOf(original), idx=free.indexOf(sub);
      if (slot<0||result[slot]||idx<0) continue;
      result[slot]=sub;
      free.splice(idx,1);
    }
    const missing=slots.map((id,i)=>({id,i})).filter(x=>!result[x.i]);
    // High-cost cards have the fewest substitutes in a small collection.
    missing.sort((x,y)=>cards[y.id].cost-cards[x.id].cost);
    for (const {id,i} of missing) {
      const best=free.reduce((a,b)=>distance(id,b)<distance(id,a)?b:a);
      result[i]=best;
      free.splice(free.indexOf(best),1);
    }
    return result;
  }
  return {stage,recordWin,allowed,deck,portrait,name,collection,playerDeck};
})();
if (typeof module!=='undefined'&&module.exports) module.exports=TPFieldUnlocks;
