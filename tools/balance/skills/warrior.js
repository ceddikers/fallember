// Paired runs around tools/audit/build-stress.js. The runner binds the original job to build.
async (S, N, A, build) => {
  if (!window.__errs || Store.canWrite) throw Error('Run via tools/audit.js');
  const rows = [], od = fightOd, step = botStep, start = Run.fight, setup = AU.run;
  let log, mode;
  AU.run = function (opts) {
    return setup.call(this, {...opts, arts: {hero: {skills: [], ult: 'furnace'}}});
  };
  Run.fight = function (...args) {
    if (KITS.hero.ult !== 'furnace') throw Error('Furnace unavailable');
    Run.s.od = OD_MAX;
    const ret = start.apply(this, args);
    const F = App.F;
    const units = [...F.units, ...F.bench];
    const ash = units.find(u => u.kind === 'hero');
    if (ash.od !== OD_MAX || ash.odMode !== 'warrior') throw Error('Missing Warrior start');
    log = {F, ash, hits: 0, cast: 0, capped: 0, chains: 0, gain: 0, moves: [], prev: false,
      init: JSON.stringify(units.map(h => [h.kind, h.st, h.hp, h.hpMax, h.od, h.mods, h.focus]))};
    return ret;
  };
  fightOd = function (F, u, key, n, count = 1) {
    const a = F.act;
    if (key === 'warrior' && a?.actor === u && (a.move.ult || a.move.pair || a.move.team)) {
      if (u === log.ash) {
        const over = Math.max(0, n + (a.auditGranted || 0) - 24);
        log.hits++;
        if (over && !a.auditOver) { log.capped++; a.auditOver = true; }
        if (mode === 'cap') n -= over;
        a.auditGranted = (a.auditGranted || 0) + n;
        const prev = u.od;
        od(F, u, key, n, count);
        log.gain += u.od - prev;
        return;
      }
    }
    return od(F, u, key, n, count);
  };
  // A different choice can change an input string. Restore the same draw sequence
  // for the next occurrence of each actor's move in both arms.
  botStep = function (bot) {
    const F = bot.F, a = F.act;
    if (F === log.F && a && log.last !== a) {
      log.last = a;
      const key = a.actor.side + '/' + a.actor.kind + '/' + a.id;
      const counts = log.counts ||= {};
      counts[key] = (counts[key] || 0) + 1;
      let input = bot.o.seed;
      for (const c of key + '/' + counts[key]) input = Math.imul(input ^ c.charCodeAt(0), 16777619) >>> 0;
      bot.r = makeRng(input);
      if (a.actor === log.ash && !a.free) {
        const f = a.id === 'furnace';
        log.cast += +f;
        log.chains += +(f && log.prev);
        log.prev = f;
        log.moves.push(a.id);
      }
    }
    return step(bot);
  };
  try {
    let j = 0;
    for (const [act, lv] of (A.cases || [[12,25], [15,28], [17,30], [18,30]]))
      for (const skill of (A.skills || [0.65, 1])) for (let i = 0; i < (A.n || 24); i++) {
        if (j++ % N !== S) continue;
        const row = {act, lv, skill};
        let base;
        for (mode of ['live', 'cap']) {
          const [r] = await build(0, 1, {cases: [[act, lv]], modes: ['main'], skill, n: 1, seed0: i});
          const profile = log.init + JSON.stringify(r.boons);
          if (base && base !== profile) throw Error('Different input builds at ' + [act, i]);
          base = profile;
          row.seed = r.seed; row.boss = r.boss;
          const {won, turns, foe, down, seconds, left} = r;
          const {cast, chains, gain, capped, hits} = log;
          row[mode] = {won, turns, foe, down, seconds, left, cast, chains, gain: +gain.toFixed(2), capped, hits};
          if (hits && !cast) throw Error('Other Warrior spend');
        }
        rows.push(row);
      }
  } finally {
    fightOd = od; botStep = step; Run.fight = start; AU.run = setup;
  }
  return rows;
}
