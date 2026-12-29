'use strict';
// Only loaded by the move guide. Playback and calculations use the same combat setup.
window.GuideModel = (() => {
  const kinds = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  const defaults = { level: 50, def: 20, res: 20, plate: 0, K: 100, targets: 1, prepared: false };
  const statsByLevel = new Map(), results = new Map();
  const trainingHP = 1e8;
  // This separate page does not boot the campaign, load a save or start its clock.
  Store.canWrite = false;
  KITS.tusker = { ...KITS.tusker, weak: [], resist: [] };

  function stats(kind, level) {
    const key = kind + level;
    if (!statsByLevel.has(key)) {
      const gain = {}, previous = Bank.lv[kind];
      for (const k of ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit', 'cdmg']) {
        const v = lvAvgGain(kind, k, level);
        if (v) gain[k] = v;
      }
      try {
        Bank.lv[kind] = { lv: level, xp: 0, gain };
        const pieces = ['weapon', 'armor', 'charm'].map(slot => ({ id: 'base_' + kind + '_' + slot, lv: 0 }));
        statsByLevel.set(key, fighterWith(kind, pieces));
      } finally {
        if (previous === undefined) delete Bank.lv[kind];
        else Bank.lv[kind] = previous;
      }
    }
    return statsByLevel.get(key);
  }

  function start(id, kind, opts = {}) {
    const o = { ...defaults, ...opts }, kit = KITS[kind], m = MOVES[id];
    const heroes = [kind, ...kinds.filter(q => q !== kind)].slice(0, 3).map((who, i) => {
      const { st, hp } = stats(who, o.level);
      const attributes = { ...st, crit: 0 };
      if (!i) Object.assign(attributes, { str: o.str ?? st.str, mag: o.mag ?? st.mag });
      return { kind: who, hpMax: hp, hp: Math.ceil(hp / 4), stats: attributes };
    });
    const enemies = Array.from({ length: o.targets }, (_, i) => ({
      kind: 'tusker', x: o.targets === 1 ? 450 : 405 + 76 * i, y: FIGHT_Y + [0, -20, 16][i],
      hpMax: trainingHP, stagMax: trainingHP, stats: { eva: 0, plate: o.plate, def: o.def, res: o.res }
    }));
    const def = withParty({ heroes: [{ ...heroes[0], x: 184, y: FIGHT_Y }], enemies }, heroes.slice(1), []);
    const F = App.F = makeFight(def, { seed: 1, od: true, defK: o.K, windows: 'normal' });
    const allies = F.living('hero'), foes = F.living('enemy'), u = F.turn = allies[0], e = foes[0];
    const cmd = id === kit.basic || id === kit.bareBasic ? 'attack' : m.ult ? 'ult' : m.lore ? 'lore' : 'skill';
    const target = m.ally ? (id === 'mistVeil' ? u : allies[1]) : e;
    F.phase = 'menu'; F.firstTry = null; F.spreadRng = () => 0.5; F.gapT = Infinity;
    u.luck = -100; u.focus = cmd === 'attack' ? 0 : FOCUS_MAX; u.od = OD_MAX;
    if (id === kit.bareBasic) { u.bare = true; u.bareTurns = 2; }
    if (u.chimeMax) u.chime = o.prepared ? u.chimeMax : m.resCost || 0;
    if (id === 'vigil' || id === 'daybreak') { allies[2].hp = 0; allies[2].down = true; }
    if (o.prepared) {
      if (u.heatMax) u.heat = u.heatMax;
      if (u.steadyMax) u.steady = u.steadyMax;
      if (u.markMax) for (const f of foes) f.marks = u.markMax;
      if (u.echoMax) u.echoes = m.uses && m.uses !== 'all' ? [m.uses] : ['fire', 'frost', 'storm'].slice(0, u.echoMax);
      if (id === 'ventShot' || id === 'heartfire') e.fx.burn = { n: 3, k: 3, dmg: 30, one: 10 };
      if (kind === 'archer') e.studied = true;
    }
    function choose() {
      const slot = { skill: 'skills', lore: 'lore', ult: 'ult' }[cmd], was = kit[slot];
      try {
        if (slot) kit[slot] = cmd === 'ult' ? id : [id];
        return F.choose({ cmd, target: target.id, move: id }) && F.act?.id === id;
      } finally {
        if (slot && was !== undefined) kit[slot] = was;
        else if (slot) delete kit[slot];
      }
    }
    return { F, u, allies, foes, target, m, cmd, choose };
  }

  // Run one command synchronously, with no drawing. Record the real impact factors
  // before rounding. An independent, deterministic trace keeps changing the preview
  // speed, pausing it or browsing another entry from affecting the comparison.
  function measure(id, kind, opts = {}, miss = false) {
    const key = JSON.stringify([id, kind, opts, miss]);
    if (results.has(key)) return results.get(key);
    const previous = App.F, normalDamage = fightDamage;
    try {
      const { F, u, allies, foes, choose, m } = start(id, kind, opts);
      const e = foes[0], hp0 = allies.map(h => h.hp), focus = u.focus, hits = [];
      const delay = F.delayOf(m, u), cost = F.costOf(m, u), basic = fightBasicMul(u, m);
      u.burnLuck = -100; F.fxRng = () => 0.999;
      if (!choose()) throw Error('Move unavailable in preview (' + id + ')');
      const a = F.act, bot = botMake(F, { seed: 1, skill: 1 });
      fightDamage = function (from, to, b, move, mul, K) {
        const dmg = normalDamage(from, to, b, move, mul, K);
        if (from === u && to === e && move === m) {
          const mult = DMG_K * fightElement(to, b, m) * mul * fightBasicMul(u, m) * (m.power || 1);
          const state = fxMul(from, to);
          hits.push({ str: b.str || 0, mag: b.mag || 0, el: b.el || m.el || '', wt: b.wt || 0,
            cut: b.studiedCut && to.studied ? b.studiedCut : b.plateCut || 0,
            phys: mult * state.phys, magic: mult * state.mag, dmg,
            fin: !!(a.blows[a.bi]?.fin || HERO_FIN[id]?.def === b), heat: u.heat || 0, burn: burnChance(u, b) });
        }
        return dmg;
      };
      while (F.act === a && F.t < 60) {
        if (!miss) botStep(bot);
        F.step(); F.events.length = 0;
      }
      if (F.act === a) throw Error('The preview did not finish (' + id + ')');
      const out = {
        dmg: e.hpMax - e.hp, total: foes.reduce((n, f) => n + f.hpMax - f.hp, 0), hits, delay, cost, basic,
        stagger: +e.stag.toFixed(1), net: u.focus - focus, heat: u.heat, steady: u.steady,
        marks: e.marks, gold: e.gold, echoes: u.echoes, chime: u.chime, slow: e.slow,
        statuses: Object.entries(e.fx || {}).map(([id, fx]) => ({ id, turns: fx.n, stacks: fx.k })),
        bleed: e.bleed?.dmg || 0,
        healing: allies.reduce((s, h, i) => s + h.hp - hp0[i], 0),
        ward: allies.reduce((s, h) => s + (h.ward?.n || 0), 0)
      };
      if (results.size > 700) results.clear();
      results.set(key, out);
      return out;
    } finally {
      fightDamage = normalDamage;
      App.F = previous;
    }
  }

  return { start, stats, measure, defaults, kinds };
})();
