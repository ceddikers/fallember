const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), url = require('url');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ROOT = path.resolve(__dirname, '..');
// node tools/contactfilm.js "inkmasterAct:ikCarp:guardMs=0&audit=1" bearer:fgFall rival:rvFlash
// Five frames per row, labelled in ms relative to each hit. Use :first=17
// to start at damage beat 17 (zero based). No guardMs means take the hit.
// "bearer:fgFall:atlas=0&limit=100" draws the first 100 moves on a plain
// stage. Each group shows the approach, last wind-up and contact.
function auditContacts(offset, atlas) {
  const report = { hits: 0, guards: 0, planned: 0, attacks: 0, skipped: [], failures: [] };
  const start = num('atlas',0), limit = num('limit',100);
  let index = 0, tile = 0, ctx;
  function begin(f) {
    if (!atlas) return;
    PairScene.S=null; App.F=f; App.wall=0; App.overAt=null; View.reset(f); Fx.clear(); Menu.reset();
    View.update(0);
  }
  function sample(f,a) {
    if(typeof HitSync!=='undefined') return HitSync.sample(f,a);          // (tools/hitsync.js measures instead)
    if(!atlas) return;
    const t=f.t;
    App.wall=t; View.update(t);
    const pending=[];
    for(const b of a.blows) {
      if(!(b.input==='guard'||b.def.str||b.def.mag))continue;
      const j=[-.1,-.034,0].findIndex(d=>t>=b.L+d-1e-7 && t<b.L+d+STEP-1e-7);
      if(j<0)continue;
      if(b.tile==null){
        b.tile=tile++;
        (report.names ||= []).push(a.id);
      }
      pending.push([b,j]);
    }
    if(!pending.length && t>STEP) return;
    const g=Lens.begin();
    g.fillStyle='#343045';g.fillRect(0,0,AW,AH);
    HeroFx.drawBack(g,t); Lens.chunky(q=>Fx.drawFloor(q,t));
    View.draw(g,t); Lens.chunky(q=>{Fx.draw(q,t);View.drawFx(q,t);});
    for(const [b,j] of pending) {
      const n=b.tile%100, page=Math.floor(b.tile/100);
      if(!atlas[page]) {
        const c=document.createElement('canvas');c.width=1050;c.height=1160;
        atlas[page]=c;
      }
      ctx=atlas[page].getContext('2d');
      const v=View.of(b.struckU||b.tgt||a.target);
      const x=n%5*210,y=Math.floor(n/5)*58;
      const cx=v.x+(a.actor.side==='hero'?-14:14),cy=v.y-(v.lift||0)-32;
      ctx.drawImage(Lens.c,LPAD+(cx-70)*APX,LPAD+(cy-46)*APX,140*APX,92*APX,x+j*69,y,68,46);
      if(!j){ctx.fillStyle='white';ctx.font='11px monospace';ctx.fillText(a.id+' '+b.i,x,y+56);}
    }
  }
  const setups = { clFeet: 'climberFeetAct', clRound: 'climberRoundAct', clOver: 'climberOverAct', clUlt: 'climberUltAct', clBackIn: 'climberBackInAct', clBackUp: 'climberBackInAct', clRise: 'climberRise',
    rmpSlack:'ropedmanTied', rmpBelay:'ropedmanTied', ancHaul:'anchormanUp',
    skfAboard:'skiffmanUp', skfBail:'skiffmanIn', dvrPend:'diverUp',
    snfCap:'snufferDown', ctrBack:'cantorDown', rgwReach:'ringwalkerFar',
    splPull:'swordplanterTwo', oflNot:'onefellLow',
    fpBankShot:'fpBankShot', fpWedge:'fpWedge', fpTickbird:'fpTickbird', dkFinale:'tamerLoose',
    awRide:'strdWalker', ohKick:'ouLoose', ohTrample:'ouLoose'
  };
  for (const [id, move] of Object.entries(MOVES)) {
    if(atlas){
      if(!move.blows.some(b=>b.input==='guard'||b.str||b.mag))continue;
      if(index++<start || index>start+limit)continue;
      if(Q.has('owners') && !Q.get('owners').split(',').includes(move.who))continue;
    }
    const blows = move.blows.map((def,i) => ({ def, i, L: def.at, input: def.input }));
    const a = { id, move, blows, t0: 0 };
    const keys = actionKeys(a);
    for (const [i,b] of blows.entries()) {
      if (!b.def.str && !b.def.mag) continue;
      report.hits++;
      const k = keys.findIndex(p => p.land && p.t === b.L);
      if (k >= 0 && keys.slice(0,k).some(p => p.t > b.L + 1e-6)) report.failures.push([id,i,'pose blocked']);
    }
    if (['hero','mage','archer','duelist','healer'].includes(move.who) && blows.some(b=>b.def.str || b.def.mag) && !move.ally) {
      try {
        const party = [...new Set([move.who,move.pair?.who])].filter(k=>k && k!=='hero');
        const f = makeFight(withParty(typeof HitSync!=='undefined' && HitSync.group && !move.pair ? FIGHTS.three : FIGHTS.golem,party.map(kind=>({kind})),[]),{seed:1});
        if(typeof HitSync!=='undefined') HitSync.setup(f,move);
      const u = f.units.find(q=>q.kind===move.who), target=f.living('enemy')[0];
        target.hp=target.hpMax=1000000;
        begin(f); f.turn=u; fightStart(f,u,id,target);
        const act=f.act, bot=botMake(f,{skill:1,seed:1});
        if (!act || act.id!==id) throw Error('script');
        for(let n=0; f.act===act && !act.done && n<7200; n++) { botStep(bot); f.step(); sample(f,act); }
        if(typeof HitSync!=='undefined') for(let n=0; f.act===act && n<9; n++) { f.step(); sample(f,act); }          // (what still arrives after the last blow)
        if(!act.done) throw Error('incomplete');
        report.attacks++;
        for(const b of act.blows.slice(0,act.bi)) if(b.want==='clean' && b.grade!=='clean') report.failures.push([id,b.i,b.grade]);
      } catch(e) { report.skipped.push([id,report.skipped.length ? e.message : e.stack]); }
    }
    if (!blows.some(b=>b.input==='guard')) continue;
    // Build the actual attack. Volley placeholders and shared party guards
    // have no independent input windows until the move's plan runs.
    try {
      let def = FIGHTS[setups[id]] || FIGHTS[move.who+'Act'] || FIGHTS[move.who] || { heroes:[{kind:'hero',x:232,y:FIGHT_Y}], enemies:[{kind:move.who,x:452,y:FIGHT_Y}] };
      if(id==='cwSwap')def=withParty(def,[{kind:'mage'},{kind:'duelist'}],[{kind:'archer'}]);
      const nobK=move.who==='nobody'&&['nobody','nobody2','nobody3','nobody4'].find(k=>KITS[k].moves.includes(id)||(k==='nobody4'&&NOB_WAY[id]&&typeof N4!=='undefined'));
      if(nobK)def=FIGHTS[nobK];
      if(move.who==='handL'||move.who==='handR')def=FIGHTS.hands;
      const nest = KITS.hunterNest.moves.includes(id);
      if(nest) def=FIGHTS.nest;
      if(move.who==='rival')def=FIGHTS[id.startsWith('rv3')?'rival3':id.startsWith('rv2')?'rival2':'rival'];
      if(typeof HitSync!=='undefined' && HitSync.group && def.heroes?.length===1) def=withParty(def,[{kind:'mage'},{kind:'archer'}],[]);
      const f = makeFight(def,{seed:1, windows:'normal'});
      const u = f.units.find(q=>q.kind===(nest?'hunterNest':nobK||move.who)), h = f.living('hero')[0];
      if (!u || !h) throw Error('formation');
      if(id!=='oflNot')u.hp=u.hpMax=1000000;
      if(move.who==='stiltwalker') stiltOf(u).n=STILT_SETS.findIndex(set=>set.includes(id));
      if(['cwdYank','cwdSlack','cwdRail'].includes(id))u.cwdOn=h;
      if(nobK==='nobody3'||nobK==='nobody4'){f.nobBare=true;u.mem.metal=u.mem.metal||{k:{nobBook:'mage',nobMay:'duelist',nobUp:'archer',nobHang:'healer'}[id]||'hero',was:null,t:0};}
      if(id==='rmPoint')u.mem.rmPointBy=h;
      if(['cdrScoop','glwGulp','gltSwallow'].includes(id)) {
        f.emf={on:true,n:0,L:[],rng:makeRng(2)};
        emfDrop(f).land=f.t;
      }
      begin(f); f.turn=u; fightStart(f,u,id,h);
      const act=f.act;
      if (!act || act.id!==id) throw Error('script');
      if(atlas && move.who==='duskwing'){
        const p=View.of(u).art.poses, missing=actionKeys(act).filter(k=>!p[k.pose]);
        if(missing.length)throw Error('missing poses '+missing.map(k=>k.pose));
      }
      const pressed=new Set();
      for(let n=0; f.act===act && !act.done && n<7200; n++) {
        const b=act.blows[act.bi];
        if(b?.input==='guard' && !b.grade && !pressed.has(b) && f.t+STEP>=b.L+offset-1e-9) {
          if(!(typeof HitSync!=='undefined' && HitSync.nopress)) f.press('act', b.L+offset);
          pressed.add(b);
        }
        f.step(); sample(f,act);
      }
      if(typeof HitSync!=='undefined') for(let n=0; f.act===act && n<9; n++) { f.step(); sample(f,act); }          // (what still arrives after the last blow)
      if(!act.done || !pressed.size) throw Error('no complete guard sequence');
      report.planned++; report.guards+=pressed.size;
      for(const b of act.blows.slice(0,act.bi)) if(b.input==='guard' && b.grade!=='clean') report.failures.push([id,b.i,b.grade]);
    } catch(e) { report.skipped.push([id,report.skipped.length ? e.message : e.stack]); }
  }
  return {...report,index,tile};
}
module.exports = { auditContacts };
if (require.main === module) for (const arg of process.argv.slice(2)) {
  const [fight,id,extra=''] = arg.split(':');
  if (!/^\w+$/.test(id)) throw Error('Invalid move');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'contact-')), page = path.join(dir,'page.html');
  const query = 'fight='+fight+'&'+(fight==='golem'?'skill=1&move=':'wait=all&bot=0&emove=')+id+'&every=0.016666667&to=32&cols=5&scale=0.22&crop=160,170,960,460&'+extra;
  const src = fs.readFileSync(path.join(ROOT,'tools/film.html'),'utf8')
    .replace("document.title = 'Film done';", '').replace('<head>', '<head><base href="'+url.pathToFileURL(path.join(ROOT,'tools'))+'/"><script>window.onerror=m=>document.title=m</script>')
    .replace('new URLSearchParams(location.search)', 'new URLSearchParams('+JSON.stringify(query)+')')
    .replace(/const NMAX = REAL .*?;/, 'const NMAX = 100;')
    .replace('for (const T of times) {', `let focus;
      if(Q.has('atlas')) {
        const pages=[], report=(${auditContacts})(.034,pages);
        document.title=JSON.stringify(report);
        for(const c of pages){const el=document.createElement('pre');el.textContent=c.toDataURL('image/jpeg',.9);document.body.appendChild(el);}
        return;
      }
      if(Q.has('audit'))document.body.dataset.audit=JSON.stringify((${auditContacts})(num('guardMs',0)/1000));
      if(Q.has('forceHero')) {
        const actor=F.units.find(u=>u.kind===MOVES[MV].who);
        F.turn=actor; fightStart(F,actor,MV,F.living('enemy')[0]);
      }
      for (const T of times.map((_,j)=>j/60)) {`)
    .replace('F.step(); App.wall', `if(Q.has('guardMs') && F.act?.id==='${id}') {
        const b=F.act.blows[F.act.bi], at=b && b.L+Number(Q.get('guardMs'))/1000;
        if(b?.input==='guard' && !b.grade && F.t<at && F.t+STEP+1e-9>=at) F.press('act',at);
      }
      F.step(); App.wall`)
    .replace('if (SCRUB) { scrubFrame', `if(!focus && F.act?.id==='${id}') focus=F.act;
      if(focus && F.act!==focus)break;
      const hit=focus?.blows.filter(b=>b.input==='guard'||b.def.str||b.def.mag).slice(num('first',0)).find(b=>F.t-b.L>=-.104 && F.t-b.L<.057);
      if(!hit || i>=100)continue;
      if (SCRUB) { scrubFrame`)
    .replace('T.toFixed(2)} s  ', 'Math.round((F.t-hit.L)*1000)} ms  ')
    .replace('if (REAL && !DUMP && i)', 'if(i)')
    .replace("pre.id = 'log';", "pre.id = 'log'; if(i){ document.title=sheet.toDataURL('image/jpeg',.92); document.body.dataset.results=focus.blows.map(b=>b.grade||'-').join(','); }");
  fs.writeFileSync(page, src);
  const run = spawnSync(CHROME, ['--headless=new', ...tidy.flags, '--allow-file-access-from-files', '--window-size=1280,807', '--mute-audio', '--user-data-dir=' + path.join(dir, 'p'), '--virtual-time-budget=20000', '--dump-dom', url.pathToFileURL(page).href], { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 580000 });
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {}
  const m=/<title>data:image\/jpeg;base64,([^<]+)/.exec(run.stdout||'');
  if(extra.includes('atlas=')){
    const {names=[],...report}=JSON.parse(run.stdout.match(/<title>([^<]*)/)[1].replaceAll('&quot;','"'));
    const stem='beats-'+Number(new URLSearchParams(extra).get('atlas'));
    fs.writeFileSync(path.join(tidy.keep,stem+'.json'),JSON.stringify(names));
    console.log(report,new Set(names).size,'rendered moves');
    let n=0;
    for(const p of (run.stdout||'').matchAll(/<pre>data:image\/jpeg;base64,([^<]+)/g)){
      const file=stem+'-'+(n++)+'.jpg';
      fs.writeFileSync(path.join(tidy.keep,file),Buffer.from(p[1],'base64'));
    }
    if(!n || report.skipped.length || n!==Math.ceil(names.length/100))process.exitCode=1;
    console.log(n,'sheets');continue;
  }
  if(extra.includes('audit')) {
    const report=JSON.parse(run.stdout.match(/data-audit="([^"]*)"/)[1].replaceAll('&quot;','"'));
    console.log(report); if(report.failures.length || report.skipped.length)process.exitCode=1;
  }
  if(m){const out=path.join(tidy.keep,id+'.jpg');fs.writeFileSync(out,Buffer.from(m[1],'base64'));console.log(out,run.stdout.match(/data-results="([^"]*)"/)?.[1]);}
  else {console.error(id,run.stdout?.match(/<title>[^<]*/)?.[0],run.stderr?.slice(-120));process.exitCode=1;}
}
