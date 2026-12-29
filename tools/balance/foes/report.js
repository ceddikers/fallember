'use strict';
// node tools/balance/foes/report.js [one or more JSON files from run.js or the archived .gz]
const fs=require('node:fs'), path=require('node:path'), os=require('node:os'), zlib=require('node:zlib');
const dir=path.resolve(__dirname,'../../../docs/balance/foes');
const args=process.argv.slice(2);
if(!args.length) args.push(...['main','focus'].map(k=>path.join(os.tmpdir(),'hyuu-foes-'+k+'.json')));
const log=args.flatMap(f=>{
  const b=fs.readFileSync(f);
  return JSON.parse(f.endsWith('.gz')?zlib.gunzipSync(b):b);
});
const tests=log.filter(x=>x.check);
const invalid=log.filter(x=>x.error||x.timeout);
// Keep the observed Juggler exceptions in the archive and exclude them from
// outcome denominators. Other exceptions should stop report generation.
const failures=invalid.filter(x=>!(x.name==='The Juggler' && [1372,1373].includes(x.seed)
  && x.skill===.65 && x.error?.includes('jgDown')));
if(invalid.length) console.warn('Excluded trials',invalid.map(x=>[x.name,x.seed,x.error?.split('\n')[0]]));
if(failures.length) throw Error(failures.length+' failed. First error '+JSON.stringify(failures[0]).slice(0,400));
const kits=Object.assign({},...log.map(x=>x.kits).filter(Boolean));
const moves=Object.assign({},...log.map(x=>x.moves).filter(Boolean));
const rs=log.filter(x=>x.foes).sort((a,b)=>a.id-b.id||a.skill-b.skill||a.seed-b.seed);
const groups=(L,f)=>{
  const by=new Map();
  for(const o of L){const k=f(o);if(!by.has(k))by.set(k,[]);by.get(k).push(o);}
  return by;
};
function invariant(v,s){if(!v)throw Error(s);}
const sum=(L,f)=>L.reduce((s,o)=>s+Number(typeof f==='function'?f(o):o[f]),0);
const round=(n,d=2)=>+n.toFixed(d);
const mean=(L,f,d=2)=>L.length?round(sum(L,f)/L.length,d):null;
const pct=(L,f)=>L.length?round(100*sum(L,f)/L.length,1):null;
const med=(L,k)=>{const a=L.map(o=>o[k]).sort((a,b)=>a-b);return round((a[(a.length-1)>>1]+a[a.length>>1])/2,1);};
const max=(L,k)=>Math.max(...L.map(o=>o[k]));
const inc=(a,k,n=1)=>a[k]=(a[k]||0)+n;
const count=L=>{const a={};for(const k of L)inc(a,k);return a;};
const merge=(L,k)=>{const a={};for(const x of L)for(const [i,n] of Object.entries(x[k]))inc(a,i,n);return a;};
const pretty=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([k,v])=>k+' ×'+v).join(', ');
const freq=L=>pretty(count(L));
const tags={early:'Normal',late:'Normal',elite:'Elite',boss:'Boss',opt:'Optional',arena:'Arena',event:'Event',hunt:'Hunt',spar:'Spar'};
function type(x){return x.duel || x.solo===true?'Duel':tags[x.st];}
const unique=new Set();
for(const x of rs){
  const k=[x.id,x.skill,x.seed].join('/');
  invariant(!unique.has(k),'Duplicate '+k);unique.add(k);
  invariant(x.enemy===x.actions.length&&x.foes.length>0,'Counter mismatch '+k);
  invariant(x.foes.every(d=>d.actions===d.moves.length&&d.down<=x.party),'Death or action count '+k);
}
const rows=[],encs=[],g=groups(rs,x=>x.id+'|'+x.skill);
for(const L of g.values()){
  const x=L[0], n=L.length, all=L.flatMap(o=>o.foes), timing=Math.round(x.skill*100);
  const encounter={area:Math.ceil(x.act/3),act:x.act,type:type(x),timing,encounter:x.name,stage:x.st,id:x.id,n,wins:sum(L,'won'),winPct:pct(L,'won'),lv:x.lv,
    meanSec:mean(L,'time',1),medianSec:med(L,'time'),partyActions:mean(L,'party'),enemyActions:mean(L,'enemy'),
    maxParty:max(L,'pMax'),maxEnemy:max(L,'eMax'),maxRegularParty:max(L,'pRegMax'),maxRegularEnemy:max(L,'eRegMax'),
    enemyZeroPct:pct(L,o=>!o.enemy),damageToParty:mean(L,'damage',1),damageReceived:mean(L,'received',1),firstDamage:mean(L,'firstHit',1),
    openingParty:mean(L.filter(o=>o.first!=null),'first'),noDamagePct:pct(L,o=>!o.damage),koPct:pct(L,o=>o.downs>0),
    partyLost:mean(L,'partyLost'),healing:mean(L,'healed',1),healUses:mean(L,'healUses'),injuredTurns:mean(L,'injuredTurns'),healerWindows:mean(L,'healTurns'),
    phases:freq(L.flatMap(o=>o.phases)),resets:sum(L,'resets'),nextTurns:sum(L,'correct'),partyUlts:mean(L,'ult'),
    disabledAll:round(sum(all,'disabled')/n),enemyBreaks:round(sum(all,'breaks')/n),allStatus:pretty(merge(L,'status'))};
  const acts=L.flatMap(o=>o.actions.map(t=>t[0]));
  const major=L.filter(o=>o.actions.some(t=>moves[t[0]]?.major));
  const cut=L.flatMap(o=>o.denied.filter(id=>moves[id]?.major));
  Object.assign(encounter,{majorSeen:major.length,majorStarts:acts.filter(id=>moves[id]?.major).length,majorCuts:cut.length,majorMoves:freq(acts.filter(id=>moves[id]?.major))});
  encs.push(encounter);
  const initial=groups(all.filter(d=>d.initial),d=>d.kind);
  for(const [kind,D] of initial){
    const d=D[0], kit=kits[kind]||{}, observed=D.flatMap(y=>y.moves), appearances=D.length;
    invariant(L.every(x=>x.name===encounter.encounter && x.act===encounter.act),'Scenario changed within profile');
    const list=[...new Set([...(kit.moves||[]),...observed])].filter(id=>moves[id]);
    const delays=list.map(id=>id+' '+moves[id].delay).join(', ');
    const killed=D.filter(y=>y.down!=null);
    const lost=merge(D,'lost');
    const immune=[...new Set([...(d.bossy?['doom','sleep','confused']:[]),...(kit.immune||[])])].join(', ');
    rows.push({enemy:d.name||kind,...encounter,kind,appearances,hp:d.hp,def:d.def,res:d.res,spd:d.spd,stagger:d.bar,
      foeActions:mean(D,'actions'),zeroPct:pct(D,y=>!y.actions),firstParty:mean(D.filter(y=>y.first!=null),'first'),firstHit:mean(D,'firstHit',1),
      killed:killed.length,actionsToKO:mean(killed,'down'),ownDamage:mean(D,'outgoing',1),ownTaken:mean(D,'incoming',1),fledPct:pct(D,'fled'),
      breaks:mean(D,'breaks'),lost:round(Object.values(lost).reduce((a,b)=>a+b,0)/appearances),lostBy:pretty(lost),lostWait:mean(D,'wait'),
      pushWait:mean(D,'push'),slowWait:mean(D,'slowWait'),disabledSec:mean(D,'disabled'),brokenSec:mean(D,'brokenTime'),paralyzedSec:mean(D,'paraTime'),slowSec:mean(D,'slowTime'),stunFreezeSec:mean(D,'stunTime'),
      tier:d.tier,ccBoss:d.bossy,pushRate:d.pushRate,pushCap:d.pushLimit,breakWait:d.recovery,immune,
      weak:(kit.weak||[]).join(', '),resist:(kit.resist||[]).join(', '),
      statuses:pretty(merge(D,'status')),receivedStatus:pretty(merge(D,'received')),moves:freq(observed),delays});
  }
}
const write=(f,v)=>fs.writeFileSync(path.join(dir,f),v);
write('foes.json',JSON.stringify(rows));
if(!args.some(f=>f.endsWith('.gz'))) {
  const clean=JSON.stringify(log,(k,v)=>typeof v==='string'?v.replace(/file:\/\/\/[^\s()]*?\/js\//g,'js/'):v);
  write('trials.json.gz',zlib.gzipSync(clean,{level:9}));
}
console.log({fights:rs.length,scenarios:new Set(rs.map(x=>x.id)).size,results:rows.length,tests:tests.map(x=>[x.check,x.result.length])});
const core=rs.filter(x=>x.skill===.65);
const esc=v=>String(v??'–').replace(/\|/g,'&#124;');
function table(titles,L){return '| '+titles.join(' | ')+' |\n|'+titles.map(t=>'---').join('|')+'|\n'+L.map(a=>'| '+a.map(esc).join(' | ')+' |').join('\n')+'\n\n';}
const general=['Normal','Elite','Duel','Boss','Optional','Event','Hunt','Spar','Arena'];
let text='# Enemy results\n\n'+rs.length.toLocaleString('en-US')+' isolated fights. The tables below use 65% timing unless a column specifies a different setting. [Method and interpretation](README.md) · [All enemy rows](foes.json) · [Individual trials, gzip JSON](trials.json.gz)\n\n';
text+='## Timing sensitivity\n\nThe unit is the fight. Each setting uses the same first seeds, then additional seeds where specified by the profile. Counts exclude the separate mechanics checks.\n\n';
if(invalid.length) text+='The Juggler raised '+invalid.length+' exceptions. These trials are excluded from all result denominators. The Last Spar returns a clear for either winner, so its result only indicates completion. Dashes represent untested combinations.\n\n';
const rates=(L,skills=[.4,.65,.85,1])=>skills.map(s=>{const q=L.filter(o=>o.skill===s);return q.length?sum(q,'won')+'/'+q.length+' ('+pct(q,'won')+'%)':'–';});
text+=table(['Pool','40%','65%','85%','100%'],general.map(t=>[t,...rates(rs.filter(o=>type(o)===t))]));
const title=x=>x.act+' · '+x.name;
for(const t of ['Boss','Duel','Optional','Arena','Spar']){
  const L=core.filter(x=>type(x)===t); if(!L.length)continue;
  const gs=[...groups(L,x=>x.id).values()];
  const summary=x=>encs.find(e=>e.id===x.id&&e.timing===65);
  text+='## '+t+' fights\n\n';
  text+=table(['Act · fight','Lv','40% wins','65% wins','85% wins','100% wins','Mean / median s','Party / enemy acts','Longest P / E','Regular P / E','HP lost P / E','Any KO %'],
    gs.map(Q=>{const d=summary(Q[0]);return [title(Q[0]),d.lv,...rates(rs.filter(x=>x.id===d.id)),d.meanSec+' / '+d.medianSec,d.partyActions+' / '+d.enemyActions,d.maxParty+' / '+d.maxEnemy,d.maxRegularParty+' / '+d.maxRegularEnemy,d.damageToParty+' / '+d.damageReceived,d.koPct];}));
  text+='### Control, phases and recovery\n\n';
  text+=table(['Fight','Breaks','Lost turns by cause, total','Push / Slow waits','Disabled / paralyzed s','Phase starts','Resets / followed','Major seen / fights','Cut / major starts','Hurt turns / Celestia','Heal actions / HP'],
    gs.map(Q=>{const d=summary(Q[0]),D=Q.flatMap(x=>x.foes);return [title(Q[0]),d.enemyBreaks,pretty(merge(D,'lost'))||'–',round(sum(D,'push')/Q.length)+' / '+round(sum(D,'slowWait')/Q.length),d.disabledAll+' / '+round(sum(D,'paraTime')/Q.length),d.phases||'–',d.resets+' / '+d.nextTurns,d.majorSeen+'/'+Q.length,d.majorCuts+'/'+d.majorStarts,d.injuredTurns+' / '+d.healerWindows,d.healUses+' / '+d.healing];}));
}
text+='## Starting enemies by formation\n\nEach row follows a single kind within that encounter. Party actions to KO exclude targets that never reached zero HP. First HP and direct HP are damage during that foe’s first action and all its actions, respectively, averaged over all appearances. See the full results for side totals, healing, status details and movement of the turn clock.\n\n';
for(const t of general){
  const L=rows.filter(x=>x.type===t&&x.timing===65); if(!L.length)continue;
  text+='### '+t+'\n\n';
  text+=table(['Act · fight','Enemy','HP / DEF / RES / Break','Count','Party to KO','Own acts','Idle %','Party before first','First HP','Direct HP','Breaks','Status totals'],L.map(d=>[d.act+' · '+d.encounter,d.enemy,[d.hp,d.def,d.res,d.stagger].join(' / '),d.appearances,d.actionsToKO,d.foeActions,d.zeroPct,d.firstParty,d.firstHit,d.ownDamage,d.breaks,d.statuses||'–']));
}
text+='## Recovery and resistance reference\n\nThe move column pairs each engine ID with its authored recovery multiplier. Observed uses pool every setting and formation for this tier. A star marks an ultimate, signature or banner. Some moves exist only under specific conditions.\n\n';
const refs=[...groups(rows,x=>x.kind+'|'+x.tier+'|'+x.ccBoss).values()];
text+=table(['Enemy · tier','Weak / resist','Immune','Push rate / cap','Break wait','ID · delay · uses'],refs.map(D=>{
  const d=D[0], met=rs.flatMap(x=>x.foes.filter(y=>y.kind===d.kind && y.tier===d.tier && y.bossy===d.ccBoss).flatMap(y=>y.moves));
  const uses=count(met), ids=[...new Set([...(kits[d.kind]?.moves||[]),...met])];
  return [d.enemy+' · '+d.tier,(d.weak||'–')+' / '+(d.resist||'–'),d.immune||'–',d.pushRate+' / '+d.pushCap,d.breakWait,ids.map(id=>id+(moves[id]?.major?'★':'')+' '+(moves[id]?.delay??'?')+' ×'+(uses[id]||0)).join(', ')];
}));
write('tables.md',text);
