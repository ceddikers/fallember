// node tools/audit.js tools/audit/skill-balance.js report.json 3 '{"levels":[1,15,30,50]}'
// One actual command at a time. Keep innate crits, disable random ones, weaknesses,
// incidental Burn and Break. Measure setup separately from the cost of getting it.
async (S, N, A) => {
  if (!window.__errs) throw Error('Run in disposable audit tabs');
  const out = [], jobs = [], kinds = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  const bag = 'tusker', hp = 1000000;
  KITS[bag] = { ...KITS[bag], weak: [], resist: [] };
  Bank.story.beatShell = true;
  Arena.won = () => 1;
  for (const k of kinds) {
    const T = ARTS[k], K = KITS[k], lore = k === 'archer' ? Object.keys(MOVES).filter(i => MOVES[i].lore) : [];
    for (const id of new Set([K.basic, ...T.skills, ...T.ults, ...lore])) {
      if (A.only && !A.only.includes(id)) continue;
      const lv = LEARN[k]?.[id]?.lv || 1;
      for (const level of A.levels || [50]) if (lv <= level) {
        for (const mode of A.modes || ['one', 'three', 'ready', 'miss'])
          for (let seed = 1; seed <= (A.n || 1); seed++) jobs.push({ k, id, lv, level, mode, seed });
      }
    }
  }
  for (let i = S; i < jobs.length; i += N) {
    const row = jobs[i], { k, id, level, mode, seed } = row, K = KITS[k], m = MOVES[id];
    const ready = mode === 'ready' || mode === 'groupReady', count = mode === 'three' || mode === 'groupReady' ? 3 : 1;
    const team = [k, ...kinds.filter(q => q !== k)].slice(0, 3);
    const heroes = team.map((kind, j) => {
      Bank.lv[kind] = AU.at(kind, level);
      const { st, hp } = fighterWith(kind, ['weapon', 'armor', 'charm'].map(slot => ({ id: 'base_' + kind + '_' + slot, lv: 0 })));
      return { kind, stats: { ...st, crit: 0 }, hpMax: hp, hp: Math.ceil(hp / 4), x: 160 - j * 45, y: 220 + j * 20 };
    });
    if (LEARN[k]?.[id]?.lv && !artsKnown(k, id)) throw Error('Locked at level ' + level + ' ' + id);
    const enemies = Array.from({ length: count }, (_, j) => ({ kind: bag, hpMax: hp, stagMax: hp,
      stats: { eva: 0, plate: 0, def: 20, res: 20 }, x: 400 + j * 70, y: 240 }));
    const F = App.F = makeFight({ heroes, enemies }, { seed, od: true }), allies = F.living('hero'), foes = F.living('enemy');
    const u = F.turn = allies[0], e = foes[0], target = m.ally ? allies[1] : e;
    F.phase = 'menu'; F.firstTry = null; F.spreadRng = () => 0.5; F.fxRng = () => 0.999;
    u.luck = u.burnLuck = -100; u.focus = id === K.basic ? 0 : FOCUS_MAX; u.od = OD_MAX;
    if (u.chimeMax) u.chime = ready ? u.chimeMax : m.resCost || 0;
    if (id === 'vigil' || id === 'daybreak') { allies[2].hp = 0; allies[2].down = true; }
    if (ready) {
      if (u.heatMax) u.heat = u.heatMax;
      if (u.steadyMax) u.steady = u.steadyMax;
      if (u.markMax) for (const f of foes) f.marks = u.markMax;
      if (u.echoMax) u.echoes = m.uses && m.uses !== 'all' ? [m.uses] : ['fire', 'frost', 'storm'].slice(0, u.echoMax);
      if (id === 'ventShot' || id === 'heartfire') e.fx.burn = { n: 3, k: 3, dmg: 30 };
      if (k === 'archer') e.studied = true;
    }
    const cmd = id === K.basic ? 'attack' : m.ult ? 'ult' : m.lore ? 'lore' : 'skill';
    if (cmd === 'ult') K.ult = id;
    if (cmd === 'lore') K.lore = [id];
    if (cmd === 'skill') K.skills = [id];
    const cost = F.costOf(m, u), res = F.resOf(m, u, target), delay = F.delayOf(m, u);
    const before = u.focus, start = allies.map(h => h.hp), forecast = m.ally ? null : foreseeDamage(F, u, e, m);
    if (!F.choose({ cmd, target: target.id, move: id }) || F.act?.id !== id) throw Error('Wrong move ' + id);
    const a = F.act, B = botMake(F, { seed, skill: A.skill ?? 1 });
    // A mage in Echo mode can start refilling the ring as soon as she spends her Echoes.
    if (before - u.focus !== cost || (m.ult && (cost || u.od >= OD_MAX))) throw Error('Payment ' + id);
    while (F.act === a && F.t < 60) {
      if (mode !== 'miss') botStep(B);
      F.step(); F.events.length = 0;
    }
    if (F.act === a) throw Error('Timeout ' + id);
    const dmg = hp - e.hp, total = foes.reduce((s, f) => s + hp - f.hp, 0);
    if (!Number.isFinite(total)) throw Error('Invalid damage ' + id);
    if ((A.skill ?? 1) === 1 && mode !== 'miss') {
      if (F.stats.good || F.stats.miss || F.stats.wrong) throw Error('Expected Clean ' + id);
      if (forecast != null && forecast !== dmg) throw Error([id, level, mode, forecast, dmg].join(' '));
    }
    out.push({ ...row, cost, res, delay, cmd, dmg, total, forecast, stagger: +e.stag.toFixed(1),
      heal: allies.map((h, j) => h.hp - start[j]), ward: allies.map(h => h.ward?.n || 0),
      net: u.focus - before, heat: u.heat, marks: e.marks, gold: e.gold, chime: u.chime, steady: u.steady, echoes: u.echoes,
      fx: Object.keys(e.fx), slow: e.slow, bleed: e.bleed?.dmg, party: allies.map(h => Object.keys(h.fx)), clean: F.stats.clean, good: F.stats.good,
      missed: F.stats.miss + F.stats.wrong, fin: a.blows.some(b => b.def.fin) });
  }
  return out;
}
