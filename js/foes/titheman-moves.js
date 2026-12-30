'use strict';
// THE TITHE MAN (area 3 act 2, plan 54 section 4): his moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/titheman.js. Every name
// of its own starts with tth.
//
// A gold mask under a tall red hood, with a pair of scales across his shoulders. He weighs what people are carrying and takes it.
//
// HIS RULE: HE TAKES YOUR FOCUS.
//  - he goes for whoever has the most Focus, with one blow for each point they have (four at most). Each one you miss costs you a point, and it goes in his pans;
//  - the more he's holding, the harder his scales hit (Weigh);
//  - and he'll throw it at you (Short Change). Once it's thrown it's gone. Daze him before that, or beat him, and it all goes back to whoever it came from.
//
//   tthPay      Pay Up        A pan comes off the beam on its cords, scoops at you and goes back: 1.0, 1.38, 1.76, 2.14, as many as your Focus.
//   tthWeigh    Weigh         He turns on his heel and the beam comes round with him: one pan (1.1), then the other (1.6).
//   tthShort    Short Change  Two or more in the pans: he tips them up and flicks an ember at each of you (1.2, 1.6, 2.0).
//   tthReceipt  Receipt       He swings a pan up over his head and stamps you with it (1.4): Weak.

const TTH_MAX = 8, TTH_HEAVY = 0.07;
Object.assign(MOVES, {
  tthPay: {
    name: 'Pay Up', who: 'titheman', ranged: true, delay: 1,
    lead: [[0.36, 'ttPoint', 0.34], [0.74, 'ttLoad', 0.34]],
    blows: [1.0, 1.38, 1.76, 2.14].map((at, i) => ({ at, input: 'guard', wt: 3, str: 0.42, takes: true, keys: [[-0.2, i % 2 ? 'ttLoadB' : 'ttLoad', 0.14], [0, i % 2 ? 'ttFlickB' : 'ttFlick', 0.18, 'in']] })),
    tail: [[0.26, 'ttLoad', 0.22], [0.5, 'ttCount', 0.22], [1.0, 'ttCount', 0], [1.4, 'idle', 0.38]], end: 1.1,
  },
  tthWeigh: {
    name: 'Weigh', who: 'titheman', reach: 46, delay: 1,
    lead: [[0.34, 'ttLow', 0.32], [0.66, 'ttWind', 0.3], [0.92, 'ttWind', 0]],
    blows: [{ at: 1.1, input: 'guard', wt: 5, str: 0.66, keys: [[0, 'ttRound', 0.18, 'in'], [0.14, 'ttRoundF', 0.14, 'out']] }, { at: 1.6, input: 'guard', wt: 6, str: 0.8, keys: [[-0.24, 'ttTurn', 0.2, 'lin'], [0, 'ttRoundB', 0.22, 'in'], [0.14, 'ttRoundBF', 0.14, 'out']] }],
    tail: [[0.4, 'ttRoundBF', 0], [0.9, 'ttBack', 0.46, 'lin'], [1.26, 'idle', 0.34]], end: 1.28,
  },
  tthShort: {
    name: 'Short Change', who: 'titheman', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1,
    lead: [[0.4, 'ttCount', 0.36], [0.82, 'ttTip', 0.4]],
    blows: [1.2, 1.6, 2.0].map((at, i) => ({ at, input: 'guard', wt: 5, mag: 0.95, el: 'fire', keys: [[-0.28, i % 2 ? 'ttTipB' : 'ttTip', 0.1], [-0.14, i % 2 ? 'ttThumbB' : 'ttThumb', 0.1, 'in']] })),
    tail: [[0.34, 'ttTip', 0.3], [0.8, 'ttShrug', 0.3], [1.1, 'ttShrug', 0], [1.5, 'idle', 0.38]], end: 1.2,
  },
  tthReceipt: {
    name: 'Receipt', who: 'titheman', reach: 40, delay: 1,
    lead: [[0.36, 'ttLow', 0.34], [0.84, 'ttHigh', 0.44, 'out'], [1.16, 'ttHighB', 0.3]],
    blows: [{ at: 1.4, input: 'guard', wt: 7, str: 0.95, big: true, inflict: { id: 'weak', n: 2 }, keys: [[-0.1, 'ttHighB', 0], [0, 'ttStamp', 0.12, 'in'], [0.14, 'ttStamp', 0]] }],
    tail: [[0.36, 'ttStamp', 0], [0.84, 'ttBack', 0.44, 'lin'], [1.22, 'idle', 0.36]], end: 1.24,
  },
});
const tthIs = u => !!u && u.kind === 'titheman', tthN = u => (u && u.tthC) || 0;
KITS.titheman = { name: 'The Tithe Man', art: 'titheman', hp: 1400, stats: { str: 58, mag: 120, def: 16, res: 20, spd: 30 }, stagger: 38, weak: ['water'], resist: ['fire'],
  pulls: true, moves: ['tthPay', 'tthWeigh', 'tthShort', 'tthReceipt'],
  ai: (F, u) => {
    const m = u.mem, n = tthN(u), H = F.living('hero'), top = Math.max(0, ...H.map(h => h.focus || 0)); if (n >= 2 && m.last !== 'tthShort' && F.rng() < 0.3 + 0.12 * n) return (m.last = 'tthShort');
    const L = (top >= 1 && n < TTH_MAX ? ['tthPay', 'tthPay'] : []).concat(['tthReceipt'], n ? ['tthWeigh', 'tthWeigh'] : ['tthWeigh']).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.titheman = { name: 'The Tithe Man', field: 'tornedge', heroes: H(), enemies: [{ kind: 'titheman', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.tithemanAct = withParty(FIGHTS.titheman, two, []); FIGHTS.tithemanRich = Object.assign({}, FIGHTS.tithemanAct, { tthStart: 5 }); }
}
// everything he's holding goes back to whoever it came from
function tthBack(F, u, why) { const n = tthN(u); if (!n) return; const L = []; for (const [id, k] of Object.entries(u.tthFrom || {})) { const h = F.units.concat(F.bench || []).find(q => String(q.id) === id || q.kind === id); if (h && !h.down) { h.focus = Math.min(FOCUS_MAX, (h.focus || 0) + k); L.push({ hero: h, n: k }); } } u.tthC = 0; u.tthFrom = {}; fightEmit(F, 'tthBack', { unit: u, to: L, why }); }
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); if (def.tthStart) { const u = F.units.find(tthIs); if (u) { u.tthC = def.tthStart; u.tthFrom = { hero: def.tthStart }; } } return F; };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (moveId === 'tthPay' && tthIs(actor)) { const H = F.living('hero').slice().sort((a, b) => (b.focus || 0) - (a.focus || 0)); if (H[0]) target = H[0]; }
    const r = fs0(F, actor, moveId, target), a = F.act; if (a && a.actor === actor && a.id === 'tthPay') a.blows.length = clamp(Math.round((a.target.focus || 0)), 1, Math.min(4, a.blows.length)); return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.tthSeen, r = fr0(F, a, b); b.tthSeen = !!b.grade; if (seen || !b.grade) return r; const h = b.tgt || a.target, u = a.actor;
    if (tthIs(u)) {
      if (b.def.takes && h && (b.grade === 'miss' || b.grade === 'early' || b.grade === 'late') && (h.focus || 0) >= 1 && tthN(u) < TTH_MAX) { h.focus--; u.tthC = tthN(u) + 1; u.tthFrom = u.tthFrom || {}; u.tthFrom[h.kind] = (u.tthFrom[h.kind] || 0) + 1; fightEmit(F, 'tthTook', { unit: u, hero: h }); }
      if (a.id === 'tthShort' && b.i === a.blows.length - 1) { u.tthC = 0; u.tthFrom = {}; fightEmit(F, 'tthSpent', { unit: u }); }
    }
    for (const q of F.units) if (tthIs(q) && tthN(q) && (q.broken || q.down)) tthBack(F, q, q.down ? 'down' : 'daze');
    return r;
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, tthIs(from) && m === MOVES.tthWeigh ? mul * (1 + TTH_HEAVY * tthN(from)) : mul, K); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'tthHas', name: 'Collected', icon: 'tthHas', short: 'Focus he has taken. Fill his stagger bar or beat him to get it back.', full: 'The Tithe Man is holding Focus he took from the party. The more he has, the harder his scales hit. Fill his stagger bar or beat him, and it goes back to whoever he took it from. If he throws it at the party first, it is gone.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function tthStatuses(F, u, add) { if (tthIs(u) && !u.down && tthN(u)) add('tthHas', tthN(u)); }
function tthAuto(F, u, id, m, t) { return tthIs(t) && !m.ally ? Math.min(40, tthN(t) * 8) : 0; }
