// Additional resource and damage checks with the same Ash-led lineups.
async (S, N) => {
  if (!window.__errs || Store.canWrite) throw Error('Run via tools/audit.js');
  const rows = [], roster = ['mage', 'duelist', 'archer', 'healer'];
  const base = OFT.power, hpMax = 1e6;
  KITS.tusker = {...KITS.tusker, weak: [], resist: [], immune: []};
  Bank.story.bonds = { lv: {}, moves: Object.keys(PAIR_MOVES) };
  Bank.story.beatShell = true;
  function measure(crew, level, count, mode, pair, marks) {
    const heroes = crew.map((kind, i) => {
      Bank.lv[kind] = AU.at(kind, level);
      const {hp, st} = fighterWith(kind, ['weapon', 'armor', 'charm'].map(slot => ({id: 'base_' + kind + '_' + slot, lv: 0})));
      return {kind, stats: {...st, crit: 0}, hpMax: hp, hp: Math.ceil(hp / 4), od: OD_MAX, x: 160 - i * 45, y: 220 + i * 20};
    });
    const enemies = Array.from({length: count}, (_, j) => ({kind: 'tusker', hpMax, stagMax: hpMax,
      stats: {eva: 0, plate: 0, def: 20, res: 20}, x: 400 + j * 70, y: 240}));
    const F = App.F = makeFight({heroes: heroes.slice(0, 3), bench: heroes.slice(3), enemies},
      {seed: 1, od: true, defK: 100, windows: 'normal', kindle: false});
    const friends = F.living('hero'), foes = F.living('enemy');
    for (const h of [...friends, ...F.bench]) h.luck = h.burnLuck = -100;
    for (const f of foes) f.marks = marks || 0;
    F.phase = 'menu'; F.turn = friends[0]; F.firstTry = null; F.spreadRng = () => 0.5; F.fxRng = () => 0.999;
    const coefficients = {candidate: [1.95, 1.65, 1.53], revised: [1.89, 1.69, 1.53]}[mode];
    OFT.power = coefficients ? (n, foes) => coefficients[n - 3] * (foes >= 3 ? 0.58 : foes === 2 ? 0.74 : 1) : base;
    const id = pair || 'allOfUs';
    if (!F.choose({cmd: pair ? 'skill' : 'team', move: id, target: foes[0].id}) || F.act?.id !== id) throw Error(id);
    const act = F.act, bot = botMake(F, {skill: 1, seed: 1});
    while (F.act === act && F.t < 150) { botStep(bot); F.step(); F.events.length = 0; }
    if (F.act === act || F.stats.miss || F.stats.good || F.stats.wrong) throw Error('Timing ' + id);
    return {damage: foes.reduce((n, e) => n + hpMax - e.hp, 0), marks: foes[0].marks};
  }
  try {
    let i = 0;
    for (let mask = 0; mask < 16; mask++) {
      const crew = ['hero', ...roster.filter((_, j) => mask & (1 << j))];
      if (crew.length < 3) continue;
      for (const level of [30, 50]) for (const targets of [1, 3]) {
        if (i++ % N !== S) continue;
        const live = measure(crew, level, targets, 'live'), trial = measure(crew, level, targets, 'candidate');
        const revised = measure(crew, level, targets, 'revised');
        rows.push({id: 'allOfUs', crew: crew.join('+'), size: crew.length, level, targets, live: live.damage,
          trial: trial.damage, revised: revised.damage});
      }
    }
    for (const [duo, id] of Object.entries(PAIR_MOVES)) {
      if (i++ % N !== S) continue;
      const crew = [...new Set([...duo.split('+'), 'hero', 'mage', 'duelist'])].slice(0, 3);
      const live = measure(crew, 50, 1, 'live', id, 0);
      const marked = measure(crew, 50, 1, 'live', id, 5);
      rows.push({id, crew: duo, size: 2, level: 50, targets: 1, live: live.damage, after: live.marks, marked: marked.damage, markedAfter: marked.marks});
    }
  } finally { OFT.power = base; }
  return rows;
}
