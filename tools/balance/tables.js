// Summarize focused trials and the three-act campaign. Does not run Chrome.
const path=require('node:path'),fs=require('node:fs'),z=require('node:zlib'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../docs/balance');
const read=f=>JSON.parse(z.gunzipSync(fs.readFileSync(path.join(root,f+'.json.gz'))));
const write=(f,d)=>fs.writeFileSync(path.join(root,f),d);
const runs=read('attempts'), base=runs.filter(r=>r.test==='base'), lookup=new Map(base.map(r=>[r.seed+'-'+r.area,r]));
const fixtures=read('focus');
const groups=(a,f)=>Object.entries(Object.groupBy(a,f));
const sum=(a,f=x=>x)=>a.reduce((s,x)=>s+f(x),0),mean=(a,f)=>+(sum(a,f)/a.length).toFixed(2),pct=(a,f)=>mean(a,x=>f(x)?100:0);
const max=(a,k)=>Math.max(...a.map(x=>x[k]));
const count=(a,f)=>a.filter(f).length;
const byTest=(rs,k)=>rs.filter(x=>x.test===k);
function summarize(rows,enemy){
  const base=byTest(rows,'base');
  return groups(rows,x=>x.test).map(([test,a])=>{
    assert.equal(a.length,base.length);
    for(let i=0;i<a.length;i++)assert.deepEqual([a[i].seed,a[i].name,a[i].act],[base[i].seed,base[i].name,base[i].act]);
    return {enemy,test,area:enemy==='All groups'?'All':a[0].area,n:a.length,wins:count(a,x=>x.win),
      gained:a.filter((x,i)=>x.win&&!base[i].win).length,lost:a.filter((x,i)=>!x.win&&base[i].win).length,
      earlier:count(a,x=>x.earlier),noActionPct:pct(a,x=>!x.own),silentPct:pct(a,x=>!x.enemy),enemyActions:mean(a,x=>x.enemy),
      own:mean(a,x=>x.own),party:mean(a,x=>x.party),damage:mean(a,x=>x.damage),unhurt:pct(a,x=>!x.damage),seconds:mean(a,x=>x.seconds),
      ko:count(a,x=>x.ko),partyPeak:max(a,'streak'),enemyPeak:max(a,'chain'),healed:mean(a,x=>x.heal),benedictions:sum(a,x=>x.mend),
      double:count(a,x=>x.after>=2),watching:sum(a,x=>x.tell),oldOnes:sum(a,x=>x.old),bigOne:sum(a,x=>x.big)};
  });
}
const focus=[...summarize(fixtures.filter(x=>x.kind!=='whaler'),'All groups'),...groups(fixtures,x=>x.act+' · '+x.name+' · '+x.stage).flatMap(([k,ls])=>summarize(ls,k))];
write('focus.json',JSON.stringify(focus));
const openers=groups(read('openers'),x=>x.name).flatMap(([k,ls])=>summarize(ls,k).map(r=>{
  const tries=byTest(ls,r.test);
  return {...r,empty:count(tries,x=>x.opener==='kgGlideEmpty'||x.opener==='kgGaleEmpty'),
    starts:groups(tries,x=>x.opener||'none').map(([id,a])=>id+' ×'+a.length).join(', ')};
}));
write('openers.json',JSON.stringify(openers));
const report=[];
const table=(ds,cols,labels=cols)=>{report.push('| '+labels.join(' | ')+' |','|'+cols.map(()=>'---').join('|')+'|',...ds.map(d=>'| '+cols.map(k=>d[k]??'—').join(' | ')+' |'),'');};
const d=JSON.parse(fs.readFileSync(path.join(root,'campaign.json')));
const primary=a=>byTest(a,'base'),all=a=>a.filter(x=>x.area==='All');
report.push('# Campaign tables','','All HP shares and win rates are percentages. A dash means no sample. All loss counts include failed runs. See [the interpretation and assumptions](README.md).','','## Area attempts','','Each cell is the number of clears. The last column gives the total denominator. Trials that use only some seeds have a smaller denominator.','');
table(all(d.campaign).map(x=>({...x,...Object.fromEntries(d.campaign.filter(c=>c.test===x.test).map(c=>[c.area,c.wins]))})),['test','1','2','3','4','5','6','wins','attempts','winPct','low','high','gained','lost','pairedP','differentFoes','differentDraft','differentTeam'],['Test','A1','A2','A3','A4','A5','A6','Clears','Runs','%','Low','High','Gained','Lost','Paired p','Foe drift','Boon drift','Lineup drift']);
report.push('## Independent checks','','The second Break test used 16 new seeds per area. Potion priority and Whaler recovery use original seeds with the same build. Count consumables and Whaler outcomes only in overlapping fights.','');
table(JSON.parse(fs.readFileSync(path.join(root,'retest.json'))),['test','area','attempts','baseWins','wins','gained','lost','matched','basePotions','potions','whalers','baseWhalerWins','whalerWins']);
report.push('## Act progression at 65%','','Reached counts parties entering the act, including those defeated before its boss. Levels are Ash’s. Boss entry is front-line HP. The last three columns count defeats.','');
const allF=base.flatMap(r=>r.fights);
table(primary(d.acts).map(x=>({...x,...Object.fromEntries(['fight','elite','boss'].map(k=>[k+'Lost',count(allF,t=>t.act===x.act&&t.kind===k&&!t.win)]))})),['area','act','boss','reached','lvStart','lvBoss','bossHP','bossAttempts','bossWins','clearPct','fightLost','eliteLost','bossLost'],['Area','Act','Boss','Reached','Start Lv','Boss Lv','Entry','Faced','Won','Act clear %','Normal L','Elite L','Boss L']);
report.push('## Sustained encounters at 65%','','Full uses rounded whole-party HP. Silent means no enemy move, untouched means no damage recorded by fight stats. HP and Focus include reserves. Averages include losses. Items and swaps are totals.','');
table(primary(d.encounters),['area','kind','fights','defeats','full','silent','unhurt','inHP','outHP','frontIn','frontOut','damage','heal','party','enemy','ults','breaks','seconds','items','swaps']);
report.push('## Heroes at 65%','','Roster counts all appearances including the bench. Active counts starts of at least one action. Full counts a full ultimate at entry. Focus and charge are measured per appearance. Empty is the percentage of active appearances ending with no Focus. Spending includes drains.','');
table(primary(d.characters),['character','roster','active','actions','full','inOD','outOD','gainOD','spentOD','inFP','outFP','gainFP','spentFP','endEmpty']);
report.push('## Recovery and ultimate generation at 65%','','Road amounts are HP. Empty counts stops that restored no HP. Level gains and automatic recovery are tracked separately.','');
table(primary(d.road),['source','count','used','waste','empty']);
table(primary(d.ring),['source','gain','share']);
report.push('## Isolated opener and Whaler tests','','All groups pools only the selected normal encounters. No action measures the targeted individual. Silent measures the entire enemy side. Peak streaks include free actions. KO counts fights ending with at least one party member down.','');
table(focus,['enemy','test','n','wins','gained','lost','earlier','noActionPct','silentPct','enemyActions','damage','seconds','ko','partyPeak','enemyPeak','healed','benedictions','double','watching','bigOne']);
report.push('## First moves on fresh seeds','','Partial shortens only the selected individual’s opening wait by 15% with a floor just after the first hero. Open uses that floor. Empty counts an untargeted glide or gale as the first action.','');
table(openers,['enemy','test','n','earlier','noActionPct','empty','damage','unhurt','ko','seconds','starts']);
report.push('## Paired effects by encounter type','','Variant minus baseline, limited to overlapping positions with matching encounter name and act. Only the locked comparisons also enforce the same party, equipment, levels, boons, skill loadout and random stream starts. Flips count changes in outcome, sequence counts different lists of action IDs. Front is starting front-line HP in percentage points.','');
table(d.matched.filter(x=>x.controlled),['test','kind','n','flips','sequence','front','frontOut','damage','enemy','party','ults','breaks','t']);
report.push('## Paired effects by hero','','Mean change per common roster appearance. OD is entry charge. HP, hurt and heal are raw HP. Party members can start on the bench.','');
table(d.changes.filter(x=>x.controlled),['test','character','n','od','odGain','odSpent','hp','hurt','heal','fSpent']);
report.push('## Seeds where a change reversed the area result','','The encounter at the end of each attempt may be much later than the first difference. Inspect the fight and action logs in attempts.json.gz.','');
table(d.pairs.filter(x=>x.timing===65&&x.base!==x.win),['test','area','seed','base','win','baselineEnd','end','shared','differentFoes']);
write('tables.md',report.join('\n'));
console.log(focus.filter(x=>x.enemy==='All groups'||x.enemy.includes('Whaler')));
