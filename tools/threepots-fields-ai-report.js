'use strict';
// node tools/threepots-fields-ai-report.js beforeLive afterLive beforePool afterPool beforeChallenge afterChallenge beforeDuels afterDuels [beforeSlots afterSlots [beforeTrials afterTrials]]
// Read audit and slot JSONL, including PowerShell BOMs. Only the report goes to stdout.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const F=require('./threepots-fields');
const {lists,pairs,pool}=require('./threepots-fields-audit');
const starters=Object.keys({...F.rosters,...F.featured});
const customs=Object.keys(lists).filter(k=>!starters.includes(k));
const sum=(rows,key)=>rows.reduce((s,r)=>s+(r[key]??0),0);
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const count=n=>n.toLocaleString('en-US');
const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
const win=x=>pct(x.wins,x.n);
const both=(runs,get)=>runs.map(get).join(' → ');
const signed=n=>n>0?'+'+n:String(n);
const delta=(a,b)=>signed(+(100*(b-a)).toFixed(1));
const title=s=>s.replace(/\b[a-z]/g,c=>c.toUpperCase()).replace(' And ',' and ');

function read(file) {
  const bytes=fs.readFileSync(file);
  const data=bytes.toString(bytes[0]===255&&bytes[1]===254?'utf16le':'utf8').trim();
  assert(data,file+' is empty');
  return data.split(/\r?\n/).filter(s=>s.trim()).map((line,i)=>{
    try { return JSON.parse(line); } catch { throw Error('Invalid JSON in '+file+' at line '+(i+1)); }
  });
}
function checkResult(r,n,label) {
  assert(r&&r.n===n&&integer(r.wins)&&integer(r.draws)&&r.wins+r.draws<=n,'Invalid result for '+label);
}
function audit(file,mode,trialSeed) {
  const rows=Array.isArray(file)?file:read(file);
  const matches=rows.filter(x=>x.mode===mode&&(trialSeed===undefined || trialSeed===x.seed));
  assert.equal(matches.length,1,'Expected one '+mode+' row for '+(trialSeed??file));
  const [x]=matches, {game,deck,card,deals,seed}=x;
  assert(integer(deals)&&deals>0&&Number.isSafeInteger(seed),'Invalid seed or deal count in '+file);
  const matchups=pairs(mode), expected=matchups.length*deals*2;
  checkResult(game,expected,mode);
  const names=new Set(matchups.flat()), seats=Object.values(deck);
  assert.deepEqual(new Set(Object.keys(deck)),names,'Wrong deck list for '+mode);
  for (const name of names) {
    const d=deck[name], vs=matchups.filter(p=>p.includes(name)).map(p=>p[0]===name?p[1]:p[0]);
    const perMatch=2*deals*(vs.includes(name)?2:1), n=perMatch*vs.length;
    checkResult(d,n,name);
    checkResult(d.first,n/2,name+' first');
    checkResult(d.second,n/2,name+' second');
    assert.deepEqual(new Set(Object.keys(d.vs)),new Set(vs),'Wrong opponents for '+name);
    for (const foe of vs) {
      const r=d.vs[foe];
      checkResult(r,perMatch,name+' against '+foe);
      assert.equal(r.draws,deck[foe].vs[name].draws);
      assert.equal(r.wins+r.draws+deck[foe].vs[name].wins,perMatch);
    }
    for (const key of ['wins','draws']) {
      assert.equal(d.first[key]+d.second[key],d[key]);
      assert.equal(sum(Object.values(d.vs),key),d[key]);
    }
    assert(integer(d.rounds)&&d.rounds>=n&&integer(d.spent)&&integer(d.mana)&&d.spent<=d.mana);
  }
  assert.equal(sum(seats,'wins')+game.draws,expected);
  assert.equal(sum(seats.map(d=>d.first),'wins'),game.wins);
  assert.equal(sum(seats,'rounds'),2*game.rounds);
  const all=Object.values(card);
  assert.equal(sum(all,'included'),2*F.SIZE*expected);
  assert.equal(sum(all,'includedScore'),F.SIZE*expected);
  assert.equal(sum(all,'opening'),10*expected);
  assert.equal(sum(all,'openingScore'),5*expected);
  assert.equal(sum(all,'played')+sum(seats,'replays'),game.play);
  if (mode==='pool') {
    assert.deepEqual(new Set(Object.keys(card)),new Set(pool),'Pool must cover every collectible');
    for (const [id,v] of Object.entries(card)) {
      const {included,seen=0,opening=0,legal=0,played=0}=v;
      assert([included,seen,opening,legal,played].every(integer)&&included>0&&
        included>=seen&&seen>=opening&&seen>=legal&&legal>=played,'Invalid exposures for '+id);
      for (const k of ['included','opening']) {
        const s=v[k+'Score']??(v[k]?NaN:0);
        assert(integer(2*s)&&s<=(v[k]??0),'Invalid '+k+' score for '+id);
      }
    }
  }
  return x;
}
function compare(mode,files,seed) {
  const [a,b]=files.map(file=>audit(file,mode,seed));
  assert(a.seed===b.seed&&a.deals===b.deals,'Mismatched seeds or deals for '+mode);
  for (const id of Object.keys(a.card)) {
    for (const key of ['included','initial']) assert.equal(a.card[id][key],b.card[id]?.[key],mode+' exposure changed for '+id);
  }
  return [a,b];
}
function slots(file) {
  const rows=new Map();
  for (const x of read(file)) {
    const {seed,pair,deals,scores,gap,margin}=x;
    assert(Number.isSafeInteger(seed)&&integer(deals)&&deals>=2&&pair.length===2&&pair.every(id=>pool.includes(id)));
    assert(pair[0]!==pair[1]&&F.cards[pair[0]].cost===F.cards[pair[1]].cost,'Invalid card pair');
    assert(scores.length===2&&scores.every(s=>integer(2*s)&&s<=2*deals));
    assert(Number.isFinite(margin)&&margin>=0&&Math.abs((scores[0]-scores[1])/(2*deals)-gap)<1e-9);
    const key=pair.join('/');
    assert(!rows.has(key),'Duplicate slot pair '+key);
    rows.set(key,x);
  }
  return rows;
}

function report(files) {
  assert([8,10,12].includes(files.length),'Supply v19 and v20 files for live, pool, challenge, duels and optionally slots and trials');
  const studies=['live','pool','challenge','duels'].map((m,i)=>compare(m,files.slice(2*i,2*i+2)));
  const [live,randomDecks,challenge,duels]=studies;
  const lines=[], add=(...text)=>lines.push(...text,'');
  function table(head,rows) {
    const line=cols=>'| '+cols.join(' | ')+' |';
    add(line(head),line(head.map((_,i)=>i?'---:':'---')),...rows.map(line));
  }
  add('# Three Fields · Dealer balance comparison',
      '', '[Dealer study and head-to-head results](threepots-fields-ai.md)',
      '', '**v19 → v20** in self-play. Each deal ran in both starting orders with the same initial shuffle per version. Later actions and draws can diverge. Win rates count outright wins. Changes are in percentage points unless labeled as counts.');
  const labels=['Starter league','Random pool','Custom vs starter','Custom league'];
  table(['Study','Seed','Deals per pair','Games per version','First-player win rate','Draws','Mean rounds'],
    studies.map((runs,i)=>[labels[i],runs[0].seed,count(runs[0].deals),count(runs[0].game.n),
      both(runs,x=>win(x.game)),both(runs,x=>count(x.game.draws)),both(runs,x=>(x.game.rounds/x.game.n).toFixed(2))]));
  add('## Starter decks','', 'Each deck starts half its games. Rounds and moves are per appearance. Mana use includes the Coin when spent.');
  const deckRates=runs=>[...runs.map(win),delta(...runs.map(d=>d.wins/d.n))];
  table(['Starter','Games each','v19 wins','v20 wins','Δ','Going first','Going second','Rounds','Moves','Mana used'],
    starters.map(name=>{
      const d=live.map(x=>x.deck[name]);
      return [title(name),count(d[0].n),...deckRates(d),both(d,x=>win(x.first)),both(d,x=>win(x.second)),
        both(d,x=>(x.rounds/x.n).toFixed(2)),both(d,x=>((x.move||0)/x.n).toFixed(2)),both(d,x=>pct(x.spent,x.mana))];
    }));
  const code=s=>s==='Crossroads'?'CR':title(s).split(' ').map(w=>w[0]).join('');
  add('### Starter matchups','', 'Row deck wins out of '+count(2*live[0].deals)+' games under v20. Parentheses show the change in wins from v19. Draws can leave opposite cells short of the total.');
  table(['Row deck',...starters.map(code)],starters.map(a=>[title(a),...starters.map(b=>{
    if (a===b) return '—';
    const [x,y]=live.map(v=>v.deck[a].vs[b].wins);
    return count(y)+' ('+signed(y-x)+')';
  })]));
  add('## Custom decks','', 'Each custom deck faces all seven starters and each of the six other custom decks. The two opponent groups have separate denominators.');
  table(['Deck','vs starters n','v19','v20','Δ','vs custom n','v19','v20','Δ'],customs.map(name=>
    [title(name),...[challenge,duels].flatMap(runs=>[count(runs[0].deck[name].n),...deckRates(runs.map(x=>x.deck[name]))])]));
  if (files.length>=10) {
    const [a,b]=files.slice(8,10).map(slots);
    assert.deepEqual(new Set(a.keys()),new Set(b.keys()),'Mismatched substitution pairs');
    add('## Matched substitutions','', 'A and B share 19 allies and an opponent. Each score gives half credit for a draw. The gap is A minus B in percentage points with an approximate 95% margin across deals. The margin applies within each version only.');
    const gap=x=>signed(+(100*x.gap).toFixed(2))+' ± '+(100*x.margin).toFixed(2);
    table(['Card A / Card B','Seed','Games per card','A score','B score','v19 gap','v20 gap'],
      [...a.keys()].sort().map(key=>{
        const d=[a.get(key),b.get(key)], [x,y]=d;
        assert(x.seed===y.seed&&x.deals===y.deals,'Mismatched slot deals for '+key);
        return [x.pair.map(id=>F.cards[id].name).join(' / '),x.seed,count(2*x.deals),
          ...[0,1].map(i=>both(d,v=>pct(v.scores[i],2*v.deals))),gap(x),gap(y)];
      }));
  }
  if (files.length===12) {
    const trials=files.slice(10).map(read);
    const batch=(modes,seed)=>modes.split(',').map(m=>compare(m,trials,seed));
    const mixed=batch('mixed,mixedSoft,mixedPlain',180977);
    const opening=batch('mirror,keep,fish',245711);
    const variants=batch('live,cut,support,soft,plain,delay,calm,coin2,coin3,late,noCoin',391127);
    const repeat=batch('live,soft,softDelay,delay,noCoin',180291);
    const row=d=>[d[0].mode,d[0].seed,count(d[0].game.n),both(d,x=>win(x.game)),
      both(d,x=>(x.game.rounds/x.game.n).toFixed(2))];
    const header=['Lab mode','Seed','Games each','First wins','Mean rounds'];
    add('## Lab comparisons','', 'Only the simulator changes rules in these tests. Each row compares the same treatment under v19 and v20. Compare treatments within a seed. [Mode definitions](threepots-fields-ai.md#lab-tests).',
      '', '### Blade and Cup against all 13 other decks');
    table([...header,'Deck wins','Deck first','Deck second'],mixed.map(d=>{
      const v=d.map(x=>x.deck['Blade and Cup']);
      return [...row(d),both(v,win),both(v,x=>win(x.first)),both(v,x=>win(x.second))];
    }));
    add('### Redraws in starter mirrors','', 'Only side zero changes its redraw. The last two columns count its outright wins and its wins in the half of the games that it starts.');
    table([...header,'First-turn misses','Side zero wins','When starting'],opening.map(d=>[
      ...row(d),both(d,x=>count(x.miss.n)),both(d,x=>count(x.side0.wins)),both(d,x=>count(x.side0Lead.wins))]));
    add('### Starter rules and second seed','', 'The last seven columns give deck win rates. Deck names follow the starter matchup table above.');
    table([...header,...starters.map(code)],[...variants,...repeat].map(d=>[
      ...row(d),...starters.map(k=>both(d,x=>win(x.deck[k])))]));
  }
  add('## Random deck results','', 'Deck score counts one point for a win and half for a draw in each deck containing the card. Final five uses only hands retaining or receiving it after redraw, before the extra draw. Play rate counts games with at least one play divided by games with a legal opportunity. Replays count once. A dash means no exposure.',
    '', 'Counts appear once when both versions have equal exposure. Suit and trait groups pool card appearances. Dual suits and multiple abilities overlap. Scores depend on teammates, curve and policy. Small differences across many comparisons can be sampling noise.');
  const cards=pool.map(id=>F.cards[id]).sort((a,b)=>a.cost-b.cost||a.name.localeCompare(b.name,'en'));
  function rates(group) {
    const d=randomDecks.map(x=>group.map(c=>x.card[c.id]));
    const ratio=(v,n,k)=>pct(sum(v,n),sum(v,k));
    const exposures=k=>d.map(v=>count(sum(v,k))).filter((v,i,t)=>t.indexOf(v)===i).join(' → ');
    return [exposures('included'),both(d,v=>ratio(v,'includedScore','included')),
      delta(...d.map(v=>sum(v,'includedScore')/sum(v,'included'))),
      exposures('opening'),both(d,v=>ratio(v,'openingScore','opening')),
      exposures('legal'),both(d,v=>ratio(v,'played','legal'))];
  }
  const head=['Decks','Deck score','Δ','Final five n','Final five score','Legal n','Play rate'];
  function groups(section,items) {
    add('### '+section);
    table(['Group','Cards',...head],items.map(([name,filter])=>{
      const group=cards.filter(filter);
      return [name,group.length,...rates(group)];
    }));
  }
  groups('Suits',['blade','cup','leaf','stone'].map(k=>[title(k),c=>c.suits.includes(k)]).concat([['Dual suit',c=>c.suits.length>1]]));
  groups('Mana cost',[...new Set(cards.map(c=>c.cost))].map(cost=>[cost+' mana',c=>c.cost===cost]));
  const traits=[...new Set(cards.flatMap(c=>c.traits))].sort();
  groups('Trigger families',[
    ['Arrival including suits',c=>c.arrival],
    ['Crossing',c=>c.rules.some(t=>t.startsWith('Crossing:'))],
    ['Farewell',c=>c.traits.some(k=>F.farewells.has(k))],
    ['Slay',c=>c.rules.some(t=>t.startsWith('Slay:'))]
  ]);
  groups('Keywords and effects',traits.map(k=>[F.effects[k],c=>c.traits.includes(k)]));
  function cardTable(section,group) {
    add('### '+section+' · '+group.length+' cards');
    table(['Card (mana)',...head],group.map(c=>[c.name+' ('+c.cost+')',...rates([c])]));
  }
  cardTable('Legendaries',cards.filter(c=>c.cost>=5));
  for (const cost of [1,2,3,4]) cardTable(cost+' mana',cards.filter(c=>c.cost===cost));
  return lines.join('\n');
}
if (require.main===module) {
  try { process.stdout.write(report(process.argv.slice(2))); }
  catch (err) { console.error(err.message); process.exitCode=1; }
}
