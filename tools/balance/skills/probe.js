// Invoke through tools/audit.js. Every action starts in a fresh fight, in a disposable tab.
async (S, N, A) => {
  if (!window.__errs || Store.canWrite) throw Error('Run via tools/audit.js');
  const roster = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  const names = {hero: 'Ash', mage: 'Sophie', duelist: 'Simon', archer: 'Tess', healer: 'Celestia'};
  const rows = [], jobs = [], hpMax = 1e6;
  const round = (n, p = 2) => +n.toFixed(p);
  const sum = (xs, fn) => xs.reduce((n, x, j) => n + fn(x, j), 0);
  const mean = (xs, key, p) => round(sum(xs, x => x[key]) / xs.length, p);
  const unique = list => [...new Set(list.filter(Boolean))];
  const cache = new Map();
  Bank.story.bonds = { lv: {}, moves: Object.keys(PAIR_MOVES) };
  Bank.story.beatShell = true;
  Arena.won = () => 1;
  KITS.tusker = {...KITS.tusker, weak: [], resist: [], immune: []};
  for (const k of roster) {
    const kit = KITS[k], arts = ARTS[k];
    const lore = k === 'archer' ? Object.keys(MOVES).filter(i => MOVES[i].lore) : [];
    for (const id of unique([kit.basic, kit.bareBasic, ...arts.skills, ...arts.ults, ...lore]))
      jobs.push({k, id});
  }
  for (const [duo, id] of Object.entries(PAIR_MOVES)) {
    const [k, partner] = duo.split('+');
    jobs.push({k, id, partner});
  }
  jobs.push({k: 'hero', id: 'allOfUs', team: true});

  function stats(kind, L) {
    Bank.lv[kind] = AU.at(kind, L);
    const key = kind + L;
    if (!cache.has(key)) {
      const gear = ['weapon', 'armor', 'charm'].map(slot => ({id: 'base_' + kind + '_' + slot, lv: 0}));
      cache.set(key, fighterWith(kind, gear));
    }
    return cache.get(key);
  }

  for (let index = S; index < jobs.length; index += N) {
    const {k, id, partner, team} = jobs[index], m = MOVES[id], kit = KITS[k];
    if (A.only && !A.only.includes(id)) continue;
    const bare = id === kit.bareBasic, basic = bare || id === kit.basic;
    const cmd = team ? 'team' : basic ? 'attack' : partner ? 'skill' : m.ult ? 'ult' : m.lore ? 'lore' : 'skill';
    const type = team ? 'Team' : partner ? 'Pair' : bare ? 'Unmasked' : basic ? 'Basic'
      : m.lore ? 'Lore' : id.startsWith('call') ? 'Arena call' : m.ult ? 'Ultimate' : 'Skill';
    const learn = LEARN[k]?.[id], level = learn?.lv || 1;
    const unlock = team ? '2 bonds' : partner ? 'Bond' : bare ? 'Unmasked' : learn?.says || (m.lore ? 'Study' : 'L' + level);
    const lineup = unique([k, partner, ...roster]), rings = team ? 3 : partner ? 2 : m.ult ? 1 : 0;
    const character = team ? 'All' : names[k] + (partner ? ' + ' + names[partner] : '');
    const meta = {index, character, skill: m.name, id, type, unlock, rings, level, owner: k, partner,
      desc: [m.hint, m.note].filter(Boolean).join(' '), baseUlt: ARTS_BASE[k].ult};
    let tests = 0, forecasts = 0;
    function measure({L = 50, seed = 1, skill = 1, count = 1, ready = false, boss = false,
                      str = 0, mag = 0, miss = false, plate = 0, size = team ? 5 : 3} = {}) {
      tests++;
      const heroes = lineup.slice(0, size).map((kind, i) => {
        const {st, hp} = stats(kind, L);
        return {kind, stats: {...st, crit: 0, str: st.str + str, mag: st.mag + mag}, hpMax: hp, hp: Math.ceil(hp / 4),
          od: i < rings ? OD_MAX : 0, x: 160 - i * 45, y: 220 + i * 20};
      });
      if (learn?.lv && !artsKnown(k, id)) throw Error('Unavailable ' + id + ' L' + L);
      const enemies = Array.from({length: count}, (_, j) => ({kind: 'tusker', hpMax, stagMax: hpMax,
        stats: {eva: 0, plate, def: 20, res: 20}, x: 400 + j * 70, y: 240}));
      const F = App.F = makeFight({heroes: heroes.slice(0, 3), bench: heroes.slice(3), enemies,
        encounterTier: boss ? 'boss' : 'normal'}, {seed, od: true, defK: 100, windows: 'normal', kindle: false});
      F.phase = 'menu'; F.firstTry = null; F.spreadRng = () => 0.5; F.fxRng = () => 0.999;
      const allies = F.living('hero'), foes = F.living('enemy'), u = F.turn = allies[0], e = foes[0];
      const target = m.ally ? (id === 'mistVeil' ? u : allies[1]) : e;
      for (const h of [...allies, ...F.bench]) h.luck = h.burnLuck = -100;
      for (const f of foes) f.bossy = boss;
      if (enemyTurnTier(e) !== (boss ? 'boss' : 'normal')) throw Error('Wrong delay tier');
      if (id === 'vigil' || id === 'daybreak') { allies[2].hp = 0; allies[2].down = true; }
      if (bare) { u.bare = true; u.bareTurns = 2; }
      if (u.chimeMax) u.chime = ready ? u.chimeMax : m.resCost || 0;
      if (ready) {
        if (u.heatMax) u.heat = u.heatMax;
        if (u.steadyMax) u.steady = u.steadyMax;
        if (u.markMax || partner === 'duelist') for (const f of foes) f.marks = KITS.duelist.marks;
        if (u.echoMax) u.echoes = m.uses && m.uses !== 'all' ? [m.uses] : ['fire', 'frost', 'storm'].slice(0, u.echoMax);
        if (id === 'ventShot' || id === 'heartfire') e.fx.burn = {n: 3, k: 3, dmg: 30, one: 10};
        if (k === 'archer') e.studied = true;
      }
      const slot = !partner && {skill: 'skills', lore: 'lore', ult: 'ult'}[cmd], old = kit[slot];
      if (slot) kit[slot] = cmd === 'ult' ? id : [id];
      const focus = u.focus = F.costOf(m, u), resonance = F.resOf(m, u, target), recovery = F.delayOf(m, u);
      const startHp = allies.map(h => h.hp), before = allies.map(h => h.next);
      const forecast = skill === 1 && !miss && !team && !partner && !m.ally ? foreseeDamage(F, u, e, m) : null;
      try {
        if (!F.choose({cmd, move: id, target: target.id}) || F.act?.id !== id) throw Error('Action ' + id);
      } finally {
        if (slot && old !== undefined) kit[slot] = old;
        else if (slot) delete kit[slot];
      }
      if (u.focus || allies.slice(0, rings).some(h => h.od >= OD_MAX)) throw Error('Payment ' + id);
      const act = F.act, bot = botMake(F, {skill, seed});
      // Control all random input draws across timing settings, before an input branches.
      bot.r = makeRng(Math.imul(seed, 2654435761) >>> 0);
      while (F.act === act && F.t < 150) {
        if (!miss) botStep(bot);
        F.step(); F.events.length = 0;
      }
      if (F.act === act) throw Error('Timeout ' + id);
      const dmg = hpMax - e.hp;
      if (forecast != null) {
        if (forecast !== dmg) throw Error([id, L, 'forecast', forecast, dmg, 'plate', plate, 'ready', ready].join(' '));
        forecasts++;
      }
      if (skill === 1 && !miss && (F.stats.miss || F.stats.good || F.stats.wrong)) throw Error('Timing ' + id);
      if (rings > 1 && allies.slice(1, rings).some((h, j) => Math.abs(h.next - before[j + 1] - 100 / h.spd) > 1e-6))
        throw Error('Partner recovery ' + id);
      const status = {};
      for (const [key, fx] of Object.entries(e.fx)) {
        if (ready && key === 'burn' && (id === 'heartfire' || id === 'ventShot')) continue;
        status[key] = fx.n;
      }
      if (e.slow) status.slow = e.slow;
      if (e.bleed) status.bleed = e.bleed.n;
      if (e.rodArrow) status.rod = e.rodArrow.n || e.rodArrow;
      const support = {};
      for (const h of allies) {
        for (const [key, fx] of Object.entries(h.fx)) support[key] = fx.n;
        if (h.haste) support.haste = h.haste;
        if (h.bless) support.bless = h.bless;
        if (h.veiled) support.veil = h.veiled;
      }
      return {dmg, total: sum(foes, f => hpMax - f.hp), stagger: round(e.stag, 1), push: round(e.pushed || 0, 3),
        focus, resonance, recovery, healing: sum(allies, (h, j) => h.hp - startHp[j]), ward: sum(allies, h => h.ward?.n || 0),
        netFocus: u.focus - focus, charge: round(u.od), heat: u.heat, steady: u.steady, marks: e.marks, gold: e.gold || 0,
        echoes: u.echoes.join('+'), chime: u.chime, status, support, dot: (e.bleed?.dmg || 0) + (e.fx.burn?.dmg || 0),
        finisher: +act.blows.some(b => b.def.fin), elapsed: round(F.t, 1)};
    }
    function mixed(n, skill, ready) {
      const xs = Array.from({length: n}, (_, j) => measure({seed: j + 1, skill, ready}));
      const r = {n};
      for (const key of ['dmg', 'healing', 'ward', 'push', 'stagger', 'charge', 'netFocus', 'finisher',
        'heat', 'steady', 'chime', 'marks', 'gold']) r[key] = mean(xs, key, 3);
      for (const key of ['status', 'support']) {
        r[key] = {};
        for (const tag of unique(xs.flatMap(x => Object.keys(x[key])))) r[key][tag] = xs.filter(x => tag in x[key]).length;
      }
      return r;
    }
    const one = measure(), ready = measure({ready: true}), three = measure({count: 3}), group = measure({count: 3, ready: true});
    const boss = measure({boss: true}), bossReady = measure({boss: true, ready: true});
    const plusStr = measure({str: 20}), plusMag = measure({mag: 20});
    const plated = measure({plate: 100}), miss = measure({miss: true});
    const growth = {};
    for (const L of [1, 6, 7, 12, 17, 25, 28, 30, 40, 50]) if (L >= level) {
      const r = measure({L});
      growth[L] = [r.dmg, r.healing, r.ward];
    }
    const crew = team ? [3, 4, 5].map(size => [size, measure({size}).dmg, measure({size, count: 3}).total]) : [];
    const n = A.n || 96, side = Math.ceil(n / 2);
    const medium = mixed(n, 0.65, false), full = mixed(n, 0.65, true);
    const low = mixed(side, 0.40, false), high = mixed(side, 0.85, false);
    rows.push({...meta, one, ready, three, group, boss, bossReady, plusStr, plusMag, plated, miss, growth, crew,
      low, medium, full, high, tests, forecasts});
  }
  return rows;
}
