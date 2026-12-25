'use strict';
// THE WRONG LIGHT (area 5 act 3, docs/plan/82 section 4 number 8, 2026-12-25): its moves, its rule, its mind (data and engine only). Drawn in wronglight.js, effects in wronglight-fx.js. Names start with wrl.
//
// Something tall in the dark, holding up a kind yellow light, like somebody waiting up for you. It's been putting ships on these rocks for nine years.
//
// ITS RULE: TWO LIGHTS. The lighthouse's own goes round as well (BM_KINDS, beam-moves.js), so there are two lit places in the turn order, and one of them is its. F.wrl.at: how many turns from now (0: it's this turn).
// Attack while you're in its one, and it's there first: one hit before yours (WRL_HIT of your health, it never beats you). Its light's a deeper yellow, and it goes round the wrong way.
//
//   wrlWay   This Way  you're looking at the light. The arm comes from beside it (1)
//   wrlSwing Swing     the light goes round behind you on its chain, and all the shadows come round with it (2, wild)
//   wrlWood  Timbers   half a dead ship comes down the rocks (3, wild)
const WRL_HIT = 0.08, WRL_FIRST = 0.46, WRL_FAR = 7, WRL_ROW = { spread: 'row', mix: true, wild: true }, wrlIs = u => !!u && u.kind === 'wronglight', wrlOf = F => F.units.find(u => wrlIs(u) && !u.down && !u.off), wrlLit = (F, u) => !!(F && F.wrl && u && F.wrl.who === u && wrlOf(F));
const WRL_BT = { wrlWay: [0.9, 1.5, 1.18], wrlSwing: [[1.0, 1.5], [1.0, 1.9], [1.0, 1.68]], wrlWood: [[1.1, 1.7, 2.3], [1.1, 1.6, 2.5], [1.1, 1.92, 2.42]] };
if (typeof BM_KINDS !== 'undefined') for (const k of ['wronglight', 'tickman']) BM_KINDS.add(k);
const wrlWho = F => { const W = F.wrl; if (!W || !W.on || !wrlOf(F)) return null; if (W.who) return W.who; const L = F.forecast(8); return L[W.at + (F.phase === 'gap' || !F.turn ? -1 : 0)] || null; };
function wrlRoll(F) { const W = F.wrl, n = Math.max(2, F.units.filter(u => !u.down && !u.passive && !u.off).length), b = F.bm && F.bm.on ? F.bm.at : -1; let v, i = 0; do v = 1 + Math.floor(W.rng() * Math.min(WRL_FAR - 1, n + 1)); while ((v === b || v === W.last) && ++i < 9); if (v === b) v = v >= WRL_FAR ? v - 1 : v + 1; W.last = v; W.at = v; }
function wrlWayPlan(F, a) {
  const u = a.actor, g = sfkOne(a), gy = sfkGy(a, g, -3), T = 0.98 + jgBeat(F, a, WRL_BT.wrlWay), X = g.x + 98, w = Math.min(1.2, T - 0.5);
  sfkSet(F, a, [[0.3, 'wyA', 0.24], [T - 0.52, 'wyA', 0], [T - 0.26, 'wyB', 0.22], [T - 0.06, 'wyC', 0.16], [T, 'wyD', 0.055, 'in']], [sfkB(a, T, g, { wt: 13, str: 1.44, big: true, wrl: 'arm' })], { P: [[0, u.x, 0], [0.12, u.x, 0], [w, X, gy, 'walk'], [T, X, gy], [T + 0.5, X, gy], [T + 1.3, u.x, 0, 'walk']], T, X, gy, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.2, 'wyD', 0], [0.42, 'wyE', 0.18], [0.56, 'wyE', 0], [1.36, 'idle', 0.34]], 1.42);
}
function wrlSwingPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = towWild(F, a, 2), T = jgBeat(F, a, WRL_BT.wrlSwing).map(x => x + 0.62), X = Math.min(u.x, R.x1 + 172), gy = R.cy - u.y, e = T[1];
  sfkSet(F, a, [[0.3, 'swA', 0.24], [T[0] - 0.62, 'swA', 0], [T[0] - 0.46, 'swA2', 0.14], [T[0] - 0.36, 'swB', 0.09, 'in'], [T[0] + 0.16, 'swB', 0], [T[1] - 0.24, 'swC', Math.max(0.12, T[1] - T[0] - 0.46)], [T[1], 'swD', 0.14]], T.map((t, i) => sfkB(a, t, W[i], { wt: i ? 11 : 9, str: i ? 1.06 : 0.86, big: i === 1, wrl: 'lamp' })), { P: [[0, u.x, 0], [0.12, u.x, 0], [0.78, X, gy, 'walk'], [e + 0.6, X, gy], [e + 1.2, u.x, 0, 'walk']], T: e, TT: T, go: T[0] - 0.42, back: e + 0.52, who: W.map(h => h.id), X, gy, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.36, 'swD', 0], [0.54, 'swA', 0.16], [0.68, 'swA', 0], [1.2, 'idle', 0.3]], 1.3);
}
function wrlWoodPlan(F, a) {
  const u = a.actor, W = towWild(F, a, 3), T = jgBeat(F, a, WRL_BT.wrlWood).map(x => x + 0.76), e = T[2], K = [[0.3, 'tmA', 0.26], [0.52, 'tmA', 0]]; T.forEach((t, i) => { K.push([t - 0.24, 'tmB', 0.14], [t - 0.06, 'tmB', 0], [t, i % 2 ? 'tmD' : 'tmC', 0.07, 'in']); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i === 2 ? 11 : 8, str: i === 2 ? 0.98 : 0.74, big: i === 2, wrl: 'wood' })), { P: [[0, u.x, 0]], T: e, TT: T, who: W.map(h => h.id), fl: [[0, 1]], home: { at: 0.6, dur: 0.3 } }); a.move = Object.assign({}, a.move, { tail: [[0.4, 'tmC', 0], [0.9, 'tmA', 0.3], [1.3, 'idle', 0.34]], end: 1.4 });
}
const wrlM = (name, prep, o) => Object.assign({ name, who: 'wronglight', ranged: true, delay: 1.05, camTall: 200, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.3 }, o);
Object.assign(MOVES, { wrlWay: wrlM('This Way', wrlWayPlan), wrlSwing: wrlM('Swing', wrlSwingPlan, WRL_ROW), wrlWood: wrlM('Timbers', wrlWoodPlan, Object.assign({ delay: 1.15 }, WRL_ROW)) });
KITS.wronglight = { name: 'The Wrong Light', art: 'wronglight', hp: 1640, stats: { str: 74, mag: 34, def: 16, res: 22, spd: 36, eva: 0 }, stagger: 40, weak: ['fire'], resist: ['frost'], pickY: 78, moves: ['wrlWay', 'wrlSwing', 'wrlWood'],
  ai: (F, u) => { const m = u.mem; if (!m.n) return sfkSay(u, 'wrlWay'); return sfkPick(F, u, [['wrlWay', 1.1], ['wrlSwing', 1.1], ['wrlWood', 1]]); } };
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); if (F.units.some(wrlIs)) F.wrl = { on: true, at: def && def.wrlAt || 2 + Math.floor(((F.seed || 1) * 7919 % 97) / 97 * 2), last: 0, who: null, rng: makeRng((Math.imul((F.seed || 1) + 811, 2654435761)) >>> 0) }; if (F.wrl && F.bm && F.bm.on && F.bm.at === F.wrl.at) F.wrl.at++; return F; };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const W = F.wrl; if (!W || !W.on || F.over || !wrlOf(F)) { if (W) W.who = null; return nt0.apply(this, arguments); } if (W.who) { W.who = null; wrlRoll(F); } if (W.at < 1) wrlRoll(F);
    if (--W.at > 0) { const r = nt0.apply(this, arguments); if (F.bm && F.bm.on && !F.bm.who && F.bm.at === W.at) W.at++; return r; }
    const u = typeof turnPick === 'function' ? turnPick(F) : null; if (F.bm && F.bm.on && F.bm.at === 1) { W.at = 1; return nt0.apply(this, arguments); }          // (the real one's come up here this very turn: the other waits one)
    if (u) W.who = u; const r = nt0.apply(this, arguments); if (W.who && F.turn !== W.who && F.phase !== 'gap') W.who = F.turn; if (W.who) fightEmit(F, 'wrlLit', { unit: W.who }); return r;
  };
  // in its light, and going for somebody: it gets there first
  const fs0 = fightStart; fightStart = function (F, u, id, t) {
    const r = fs0.apply(this, arguments), a = F.act; if (!a || a.wrlDid || a.actor !== u || !u || u.side !== 'hero' || !wrlLit(F, u) || !a.move || a.move.ally || a.move.bare || !(a.blows || []).length || !(a.move.all || a.target && a.target.side === 'enemy')) return r;
    const w = wrlOf(F); a.wrlDid = true; if (w.broken) return r; if (!a.pc) { a.t0 += WRL_FIRST; a.lastL = a.t0; for (const b of a.blows) { b.L += WRL_FIRST; if (b.open) b.open += WRL_FIRST; } }          // (and theirs waits for it)
     const d = Math.min(u.hp - 1, Math.round(u.hpMax * WRL_HIT)); if (d > 0) fightHurt(F, u, d); fightEmit(F, 'wrlFirst', { unit: w, on: u, dmg: Math.max(0, d) }); return r;
  };
}
{ const load = () => {
  sfkFights('wronglight', 'The Wrong Light'); for (const e of ['', 'Act']) if (FIGHTS['wronglight' + e]) FIGHTS['wronglight' + e] = Object.assign({}, FIGHTS['wronglight' + e], { field: 'lightrock' }); if (FIGHTS.wronglightAct) FIGHTS.wronglightSoon = Object.assign({}, FIGHTS.wronglightAct, { wrlAt: 1 });
  mntTwo('mryWrong', 'The Morays and the Wrong Light', 'morays', 'wronglight', 'lightrock'); mntTwo('tckWrong', 'The Clockwork and the Wrong Light', 'tickman', 'wronglight', 'lightrock'); mntTwo('wrlMoth', 'The Wrong Light and the Lamp Moths', 'wronglight', 'lampmoths', 'lamproom'); mntTwo('tckMoth', 'The Clockwork and the Lamp Moths', 'tickman', 'lampmoths', 'lamproom');
  SFK_STAT.push((F, u, add) => { if (wrlIs(u)) add('wrlTwo'); else if (u.side === 'hero' && wrlLit(F, u)) add('wrlIn'); });
  SFK_AUTO.push((F, u, id, m, t) => (F.wrl && wrlLit(F, u) && m && !m.ally && t && t.side === 'enemy' ? -4 : 0));
  sfkGloss([
    { id: 'wrlTwo', name: 'Two Lights', icon: 'wrlTwo', short: 'Two places in the turn order are lit. One is the lighthouse. The deep yellow one is this thing, and if you attack there, it hits you first.', full: 'While it is here there are two lit places in the turn order. The pale one is the lighthouse, and whoever acts there does 50% more. The deep yellow one with the spark going round it backwards is the Wrong Light. If one of you attacks on that turn, it hits them first for 8% of their health. Healing, items and Brace are safe there. After that it moves to another place.' },
    { id: 'wrlIn', name: 'In the Wrong Light', icon: 'wrlIn', short: 'If this fighter attacks this turn, the Wrong Light hits them first.', full: 'This fighter is in the light that is not the lighthouse. If they attack this turn, they get hit first for 8% of their health. Healing, items and Brace are safe.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
