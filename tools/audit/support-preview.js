// node tools/audit.js tools/audit/support-preview.js out.json 1
// Read real HP and final ward strength before the caster's next turn can expire shields.
async (S, N) => {
  if (!window.__errs || Store.canWrite) throw Error('Run via tools/audit.js');
  Bank.story.beatShell = true;
  KITS.mage.skills = ['mend','stoneWard'];
  KITS.archer.lore = ['shellWard'];
  const rows = [], kinds = ['hero','mage','archer'];
  const check = (ok, why) => { if (!ok) throw Error(why); };
  function cast(id, mode, roll) {
    const m = MOVES[id], heal = id === 'mend', boosted = mode === 'boosted';
    const heroes = kinds.map((kind,i) => {
      Bank.lv[kind] = AU.at(kind,30);
      const {st} = fighterWith(kind,['weapon','armor','charm'].map(slot => ({id:'base_'+kind+'_'+slot,lv:0})));
      return {kind,stats:{...st,mag:mode==='rounding'?73:100},hpMax:10000,hp:1000,x:160-i*45,y:220+i*20};
    });
    const F = App.F = makeFight({heroes,enemies:[{kind:'tusker',x:440,y:240}]},
      {seed:15,od:true,defK:100,windows:'normal',kindle:false});
    const allies = F.living('hero'), me = allies.find(h=>h.kind===m.who), target = mode==='self'?me:allies[0];
    F.phase='menu'; F.turn=me; F.firstTry=null; me.focus=me.focusMax;
    F.spreadRng=()=>roll;
    const M = modsOf(F,me);
    if (mode==='steady'||boosted) me.steady=me.steadyMax;
    if (boosted) {
      me.bless=2; M.skillMul=1.21; M.wardMul=1.33; M.steadyMore=0.05;
    }
    if (mode==='echo') me.echoes=[m.uses];
    if (mode==='sheaf') { F.mods.sheaf=0.15; target.sheafN=3; }
    if (mode==='replace') for (const [i,h] of allies.entries()) h.ward={n:i?1:9000,max:9000,by:target.id};
    if (mode==='nearlyFull') target.hp=target.hpMax-10;
    if (mode==='partial') target.hp=target.hpMax-630;
    if (mode==='full') target.hp=target.hpMax;
    const state = () => JSON.stringify([F.rng.state(),F.phase,F.events.length,allies.map(h=>
      [h.hp,h.ward,h.focus,h.bless,h.sheafN,h.steady,h.echoes,h.od])]);
    const before = state(), prior = allies.map(h=>h.hp), range=Menu.predict(m,target);
    const expected = roll===0 ? range[0] : roll===1 ? range[1] : foreseeCleanSupport(F,me,target,id);
    if (!heal) for (const h of allies) check(String(Menu.predict(m,h))===String(range),'Different ward predictions');
    check(state()===before && !F.act,'Preview changed state');
    check(F.choose({cmd:m.lore?'lore':'skill',move:id,target:target.id}) && F.act?.id===id,'Cannot cast '+id);
    const act=F.act, bot=botMake(F,{skill:1,seed:1});
    while (F.act===act && F.t<90) { botStep(bot); F.step(); F.events.length=0; }
    check(F.act!==act && !F.stats.miss && !F.stats.good && !F.stats.wrong,'Timing '+id);
    const restored=allies.map((h,i)=>h.hp-prior[i]), shields=allies.map(h=>h.ward?.n||0);
    const actual=heal?restored[allies.indexOf(target)]:target.ward?.n;
    if (!heal) check(actual>0 && allies.every(h=>h.ward?.n===actual && h.ward.max===actual && h.ward.by===me.id),'Party shields '+id);
    if (mode==='plain' && roll===0.5) {
      check(actual===({mend:690,stoneWard:405,shellWard:780})[id],'Neutral result '+id);
      if (heal) check(restored.join(',')==='690,150,150','Party follow-up');
    }
    const match=actual===expected && range[0]<=actual && actual<=range[1];
    check(match,JSON.stringify({id,mode,roll,range,expected,actual}));
    rows.push({id,mode,roll,range,actual,restored,shields,match});
  }
  let i=0;
  for (const id of ['mend','stoneWard','shellWard']) {
    const extra={mend:['echo','sheaf','full','nearlyFull','partial'],stoneWard:['replace','echo','full'],shellWard:['replace','steady','full']};
    for (const mode of ['plain','rounding','self','boosted',...extra[id]]) {
      if (i++%N!==S) continue;
      for (const roll of [0,0.5,1]) cast(id,mode,roll);
    }
  }
  return rows;
}
