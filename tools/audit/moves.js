// Every move of the party: what it costs, what it does in numbers at a level (all clean, against a plain enemy), and how long it takes. A: { lv }
async (S, N, A) => {
  const LV = A.lv || 8, out = [];
  AU.run({ act: 1, area: 2, lv: LV, party: ['mage', 'duelist'], bench: ['archer', 'healer'] });
  for (const k of ['hero', 'mage', 'duelist', 'archer', 'healer']) {
    const st = k === 'hero' ? Run.stats() : Run.statsOf(k), U = { kind: k, side: 'hero', st, hp: 500, hpMax: 700, fx: {}, mods: {} }, E = { kind: 'golem', side: 'enemy', st: Object.assign({}, STATS0, { def: 20, res: 20 }), hp: 9999, hpMax: 9999, fx: {} };
    const A2 = ARTS[k] || { skills: KITS[k].skills, ults: [KITS[k].ult] }, L = [...new Set([KITS[k].basic, ...A2.skills, ...(A2.ults || []), ...((typeof LORE !== 'undefined' && k === 'archer' && Object.keys(LORE).map(q => LORE[q].move || LORE[q])) || [])])].filter(id => typeof id === 'string' && MOVES[id]);
    out.push('--- ' + k + ' ' + JSON.stringify(st));
    for (const id of L) { const m = MOVES[id]; let d = 0, last = 0, n = 0; for (const b of m.blows) { if (b.at != null) last = Math.max(last, b.at); if (b.t != null) last = Math.max(last, b.t); if (b.str || b.mag) { n++; try { d += fightDamage(U, E, b, m, 1.5); } catch (e) { d = NaN; } } }
      const learn = LEARN[k] && LEARN[k][id]; out.push([id, m.name, 'cost ' + (m.cost || 0) + (m.resCost ? '+' + m.resCost + 'res' : ''), 'delay ' + (m.delay || 1), 'dmg ' + Math.round(d) + (m.all ? ' ALL' : ''), n + ' hits', m.dur ? 'dur ' + m.dur : 'last ' + last.toFixed(1), m.el || '', learn ? 'learn ' + JSON.stringify(learn) : '', (A2.ults || []).includes(id) ? 'ULT' : '', '| ' + (m.text || m.desc || '') + ' | ' + (m.extra || m.gold || m.note || '')].join('  ')); }
  }
  return out;
}
