// The secret boss's second heal (plan 51, section 5): whatever lands the last hit, he catches it. Every attack in every fighter's kit, the lore moves,
// and a blow struck during each of his own moves must end in form 3, with no error. New moves are picked up by themselves. (Pair moves need the
// browser: tools/film.html?fight=nobody2&ehp=0.00008&eyes=5&bonds=1&...)
// node tools/catchcheck.js   (exit 1 if anything gets past him)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'area2']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
ctx.N = +process.argv[2] || 20; ctx.ONLY = process.argv[3] || ''; ctx.SKILLS = (process.env.SKILLS || '0.4,0.6,0.8').split(',').map(Number);
ctx.TWEAK = process.env.TWEAK || ''; ctx.KINDLE = process.env.KINDLE === '1';          // KINDLE=1: the gauge is open, as after the first loss at the nest
{ const R = fs.readFileSync(path.join(root, 'js', 'run.js'), 'utf8'), i = R.indexOf('function placeEnemies'); vm.runInContext(R.slice(i, R.indexOf('const ENCOUNTERS', i)), ctx); }
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const at = (kind, LV) => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; }
  return { kind, hp, hpMax: hp, stats: st }; };
const HK=['hero','mage','duelist','archer','healer'], LV=14, own={};
for (const k of HK) { const add=id=>{ if (typeof id==='string' && MOVES[id] && (MOVES[id].blows||[]).length && !MOVES[id].ally && !MOVES[id].blows.some(b=>b.input==='guard')) (own[k]=own[k]||new Set()).add(id); };
  const walk=(v,d)=>{ if (d>4||!v) return; if (typeof v==='string') add(v); else if (Array.isArray(v)) v.forEach(x=>walk(x,d+1)); else if (typeof v==='object') for (const q in v) { add(q); walk(v[q],d+1); } };
  walk(KITS[k],0); if (typeof LEVEL_MOVES!=='undefined') walk(LEVEL_MOVES[k],0); if (typeof LEARN!=='undefined') walk(LEARN[k],0); }
const all=Object.keys(MOVES).filter(id=>!(MOVES[id].blows||[]).some(b=>b.input==='guard')), seen=new Set(HK.flatMap(k=>[...(own[k]||[])]));
for (const k in LORE) { const id=LORE[k].move; if (MOVES[id]&&!MOVES[id].ally&&(MOVES[id].blows||[]).length) own.archer.add(id); } own.duelist.add('duelChain'); for (const id in MOVES) { const m=MOVES[id], k=m.who; if (own[k] && !m.ally && !m.pair && (m.blows||[]).length && !m.blows.some(b=>b.input==='guard')) own[k].add(id); }
for (const [KND, NEXT] of [['nobody2',3],['nobody3',4]]) { console.log('  ' + (NEXT === 3 ? 'the second heal (he catches it):' : 'the third heal (he goes down on one knee, and everyone comes back full):'));
const bad=[]; let n=0, nohit=[];
for (const k of HK) for (const id of own[k]||[]) for (const when of ['first','mid','last']) for (const how of ['alone','party']) {
  const H=at('hero',LV), foes=placeEnemies([KND]), d0={name:'x',heroes:[{kind:'hero',x:232,y:FIGHT_Y,hp:H.hp,hpMax:H.hp,stats:H.stats}],enemies:foes};
  const on = k==='hero' ? (how==='party'?['mage','duelist']:[]) : how==='party' ? [k, HK.slice(1).find(q=>q!==k)] : [k];
  const def = on.length ? withParty(d0,on.map(q=>at(q,LV)),[]) : d0; def.act=3; def.area=2;
  const run=hp=>{ const F=makeFight(def,{seed:3,windows:'normal'}), B=botMake(F,{seed:3,skill:1,auto:true}); const u=F.units.find(q=>q.kind===k), e=F.units.find(q=>q.side==='enemy');
    F.step(); F.events.length=0; F.act=null; F.turn=u; F.phase='act'; nobMind(F).v=5; u.focus=99; u.od=1e9; u.chime=9; u.bare=false; e.marks=5; e.hp=hp===null?e.hpMax:hp; if (hp===null) {}
    let dm=[], err=null, grabAct=null, form3=0, over=0; fightStart(F,u,id,e); const a0=F.act;
    try { while (!F.over && F.t<60) { if (F.phase!=='menu'||F.turn!==u||true) { if (F.phase==='menu') { if (hp===null || F.nobGrab==null && !F.nobKneel) break; } botStep(B); } const g0=F.nobGrab; F.step(); if (F.nobGrab&&!g0) grabAct=F.nobGrab.a&&F.nobGrab.a.id;
      for (const ev of F.events) { if (ev.type==='land'&&ev.dmg>0&&ev.act.actor.side==='hero') dm.push(ev.dmg); if (ev.type==='nobForm') { form3=ev.n||1; if (NEXT===4 && nobAll(F).some(h=>h.down||h.hp<h.hpMax||KITS[h.kind].ult&&h.od<OD_MAX)) err='somebody is not full'; } } F.events.length=0; if (form3) break; } } catch(x) { err=x.message; }
    return {dm,err,grabAct,form3,over:F.over,hp:e.hp,t:F.t,down:e.down,phase:F.phase,kind:e.kind}; };
  const p=run(null); const tot=p.dm.reduce((a,b)=>a+b,0); if (!p.dm.length) { nohit.push(id); continue; }
  const want = when==='first'?1: when==='last'? Math.max(1,tot-Math.min(...p.dm.slice(-1))+1) : Math.max(1,Math.round(tot/2)); const r=run(want); n++;
  if (r.err || r.form3!==NEXT || r.down) bad.push(k+' '+id+' '+when+' '+how+' '+JSON.stringify(r)+' want '+want+' of '+tot);
}
{ // struck during his own move (counters, thorns, sparks, Mine's give-back)
 let ok=0,tot=0; for (const mv of KITS[KND].moves||Object.keys(MOVES).filter(i=>i.startsWith('nob')&&(MOVES[i].blows||[]).some(b=>b.input==='guard'))) for (const fr of [0.3,0.6,0.9]) { const H=at('hero',LV),d0={name:'x',heroes:[{kind:'hero',x:232,y:FIGHT_Y,hp:H.hp*9,hpMax:H.hp*9,stats:H.stats}],enemies:placeEnemies([KND])}; const def=withParty(d0,['mage','duelist'].map(q=>{const z=at(q,LV);z.hp*=9;z.hpMax*=9;return z;}),[]); def.act=3;def.area=2;
  const F=makeFight(def,{seed:3,windows:'normal'}),B=botMake(F,{seed:3,skill:1,auto:true}); const e=F.units.find(q=>q.side==='enemy'); F.step(); F.phase='act'; F.turn=e; nobMind(F).v=5; tot++; let f3=0,hit=false,er='';
  try { fightStart(F,e,mv,F.living('hero')[0]); const L=MOVES[mv].blows.map(b=>b.at), T=F.t+Math.max(...L)*fr; while(!F.over&&F.t<60&&!f3){ if(!hit&&F.t>=T){hit=true;fightHurt(F,e,1e6);} botStep(B);F.step(); for(const v of F.events) if(v.type==='nobForm') f3=v.n; F.events.length=0; } } catch(x){er=x.message;} if(f3===NEXT)ok++; else console.log('COUNTER BAD',mv,fr,f3,er,F.phase,F.t,F.act&&F.act.id); }
 if (ok<tot) bad.push('struck in his own move: '+ok+'/'+tot); console.log('  struck in his own move: '+ok+'/'+tot); }
console.log('  '+HK.reduce((x,k)=>x+own[k].size,0)+' moves, '+n+' last hits, '+bad.length+' got past him'+(nohit.length?' (no damage, so nothing to catch: '+[...new Set(nohit)].join(' ')+')':'')); for (const x of bad.slice(0,20)) console.log('  '+x); if (bad.length || n < 200) process.exitCode = 1; }
`, ctx);
