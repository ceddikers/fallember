// node tools/audit.js tools/audit/shared-preview.js out.json 1
// Compare the selected target's Clean card with real damage, not total party damage across all enemies.
async (S, N) => {
  if (!window.__errs || Store.canWrite) throw Error('Run via tools/audit.js');
  Bank.story.bonds = {lv: {}, moves: Object.keys(PAIR_MOVES)};
  Bank.story.beatShell = true;
  KITS.tusker = {...KITS.tusker, weak: [], resist: [], immune: []};
  const roster = ['hero','mage','duelist','archer','healer'], hpMax = 1e6, rows = [];
  let i = 0;
  function check(id, party, count, mode) {
    if (i++ % N !== S) return;
    const pair = id !== 'allOfUs', m = MOVES[id], bench = mode === 'tag';
    const list = bench ? [party[0], ...roster.filter(k => !party.includes(k)).slice(0,2), party[1]] : party;
    const heroes = list.map((kind,j) => {
      Bank.lv[kind] = AU.at(kind, mode === 'plain' ? 50 : 30 - 4 * j);
      const {hp,st} = fighterWith(kind, ['weapon','armor','charm'].map(slot => ({id:'base_'+kind+'_'+slot,lv:0})));
      return {kind,stats:{...st,crit:0},hpMax:hp,hp:Math.ceil(hp/4),od:OD_MAX,x:160-j*45,y:220+j*20};
    });
    const enemies = Array.from({length:count}, (_,j) => ({kind:'tusker',hpMax,stagMax:mode==='break'?52:hpMax,
      stats:{eva:0,plate:j*3,def:20+j*17,res:20+j*9},x:400+j*70,y:240}));
    const F = App.F = makeFight({heroes:heroes.slice(0,3),bench:heroes.slice(3),enemies,comeIn:bench},
      {seed:1,od:true,defK:100,windows:'normal',kindle:false});
    const lead = F.living('hero')[0], target = F.living('enemy')[count-1], units = F.units.concat(F.bench);
    F.phase='menu'; F.turn=lead; F.firstTry=null; F.spreadRng=()=>0.5; F.fxRng=()=>0.999;
    for (const h of units) if (h.side==='hero') h.luck=h.burnLuck=-100;
    if (mode==='mixed') {
      target.marks=5; target.gold=1;
      if (lead.heatMax) lead.heat=2;
      if (lead.steadyMax) lead.steady=2;
    }
    if (mode==='down') { F.bench[0].down=true; F.bench[0].hp=0; }
    if (mode==='status') {
      // Make the collaborators' effective stats differ even further from the leader's.
      for (const h of units) if (h.side==='hero') {
        h.kindled=3;
        if (h!==lead) h.fx.weak={n:2};
      }
    }
    if (mode==='boons') {
      F.streak=2; F.mods.followThru=0.04;
      Object.assign(modsOf(F,lead),{streakMul:0.02,streakCap:6});
      const duelist = units.find(h=>h.kind==='duelist');
      if (duelist) Object.assign(modsOf(F,duelist),{upGold1:1,upShared:0.03});
    }
    const state = () => JSON.stringify([F.rng.state(),F.phase,F.teamUsed,F.events.length,OFT.key,OFT.fresh,m.power,
      units.map(h=>[h.hp,h.st,h.od,h.heat,h.steady,h.marks,h.gold,h.next,h.down,h.stag,h.broken,h.fx])]);
    const before = state(), blows = m.blows, scene = m.scene, team = m.team;
    if (count>1) Menu.predict(m,F.living('enemy')[0]);
    const estimate = foreseeDamage(F, lead, target, m), range = Menu.predict(m, target);
    if (before!==state() || blows!==m.blows || scene!==m.scene || team!==m.team || F.act) throw Error('Preview mutated '+id);
    if (!F.choose({cmd:pair?'skill':'team',move:id,target:target.id}) || F.act?.id!==id) throw Error('Cannot cast '+[id,mode]);
    const act = F.act, bot = botMake(F,{skill:1,seed:1});
    if (bench && act.partner?.kind!==party[1]) throw Error('Missing tag partner');
    while (F.act===act && F.t<150) { botStep(bot); F.step(); F.events.length=0; }
    if (F.act===act || F.stats.miss || F.stats.good || F.stats.wrong) throw Error('Timing '+id);
    const damage = hpMax-target.hp;
    const match = damage===estimate && range[0]===Math.round(damage*(1-SPREAD)) && range[1]===Math.round(damage*(1+SPREAD));
    if (!match) throw Error(JSON.stringify({id,party:list,count,mode,estimate,range,damage}));
    rows.push({id,party:list.join('+'),count,mode,estimate,range,damage,match});
  }
  for (const [duo,id] of Object.entries(PAIR_MOVES)) {
    const pair = duo.split('+'), heroes = [...new Set([...pair,...roster])].slice(0,3);
    for (const count of [1,2,3]) for (const mode of ['plain','mixed','break']) check(id,heroes,count,mode);
    check(id,pair,1,'tag');
    check(id,heroes,3,'status');
    check(id,heroes,3,'boons');
  }
  for (let mask=0;mask<16;mask++) {
    const crew = [roster[0],...roster.slice(1).filter((_,j)=>mask&(1<<j))];
    if (crew.length<3) continue;
    for (const count of [1,2,3]) for (const mode of ['plain','mixed','break']) check('allOfUs',crew,count,mode);
    if (crew.length>3) check('allOfUs',crew,2,'down');
    check('allOfUs',crew,3,'status');
    check('allOfUs',crew,3,'boons');
  }
  return rows;
}
