'use strict';
// THE LAUNDRESS (area 4 act 2, plan 75). Sleeves rolled, a basket on her hip, a cane beater nearly as big as she is, and a washing line right across the
// square. Data and rules only.
//
// HER RULE: BEHIND THE SHEET.
//  - She runs three sheets out along the line (F.lnd). Everyone on her side is a shadow on them, and takes 20% less.
//  - Block the last hit of an attack that comes through them clean and down they come, round whoever threw it (u.lndTan): most of a turn lost getting out.
//  - Or set fire to them. Any fire that lands on her side will do it.
//
//   lndHang   Fresh Sheets      shakes one out at you like she's making the bed; and then the line squeaks (1, sheets up)
//   lndWring  Wring             wrings one into a rope, and cracks it at two of you (2)
//   lndBeat   Beat              forehand, backhand, over the top. You were filthy (3)
//   lndSnap   Long Johns        three little kicks, and one with both feet (4)
//   lndDry    Hang Out to Dry   by the collar, up on the line, and pegged. No dodging till your next turn (1)
const LND_HIDE = 0.8, LND_LOST = 0.8, lndIs = u => !!u && u.kind === 'laundress';
const LND_BT = { lndHang: [1.4, 1.65, 1.95], lndWring: [[2.0, 2.85], [2.2, 2.72], [1.8, 2.9]], lndBeat: [[1.25, 1.65, 2.5], [1.4, 2.15, 2.6], [1.15, 1.75, 2.2]], lndSnap: [[1.15, 1.45, 1.75, 2.7], [1.3, 1.56, 1.82, 2.42], [1.2, 1.54, 1.88, 3.0]], lndDry: [1.3, 1.55, 1.12] };
const LND_LT = { wt: 4, str: 0.3 }, LND_MD = { wt: 7, str: 0.7 }, LND_HV = { wt: 12, str: 1.2, big: true };
const lndUp = F => !!(F.lnd && F.lnd.up);
function lndDown(F, why, u) { if (!lndUp(F)) return; F.lnd.up = false; F.lnd.off = F.t; if (why === 'pull' && u && !u.down) { u.lndTan = 1; fightPush(F, u, LND_LOST); } fightEmit(F, 'lndDown', { unit: u || F.units.find(lndIs), why }); }
function lndFree(F, h) { if (!h.lndPeg) return; h.lndPeg = 0; fightEmit(F, 'lndUnpeg', { unit: h }); }

function lndHangPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, LND_BT.lndHang), y = twnGy(a, g, 3), X = g.x + 74, K = [[0.12, 'wkSh', 0.12], [0.8, 'wkSh', 0], [1.0, 'shOut', 0.18], [T - 0.08, 'shLow', Math.max(0.12, T - 1.09)], [T + 0.05, 'shUp', 0.1, 'in'], [T + 0.19, 'shUpF', 0.13, 'out']], pulls = []; for (let i = 0; i < 4; i++) { const t = T + 0.52 + i * 0.27; K.push([t, 'puA', 0.16], [t + 0.11, 'puB', 0.1, 'in']); pulls.push(t + 0.05); }
  a.ldP = { T, g, pulls }; twnSet(F, a, { P: [[0.12, u.x, 0], [0.8, X + 4, y, 'walk'], [T - 0.13, X + 10, y], [T, X - 6, y, 'in'], [T + 0.4, X, y, 'out']], home: { at: 1.68, dur: 0.72, face: 0 } }, K, [twnB(a, T, g, Object.assign({ ld: 'sheet', far: true }, LND_MD, { str: 0.6 }))]);
}
function lndWringPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, LND_BT.lndWring), W = jgWho(F, a, 2), y = i => twnGy(a, W[i], 3), x = i => W[i].x + 86, K = [[0.12, 'wkGo', 0.12], [0.76, 'wkGo', 0], [0.94, 'wrA', 0.16]], tw = []; let t = 0.94, i = 0; while (t < T[0] - 0.62) { t += 0.2; K.push([t, i++ % 2 ? 'wrA' : 'wrB', 0.17]); tw.push(t); } a.ldP = { T, W, tw };
  K.push([T[0] - 0.34, 'wpUp', 0.2], [T[0] - 0.12, 'wp1A', 0.18], [T[0], 'wp1', 0.09, 'in'], [T[0] + 0.13, 'wp1F', 0.12, 'out'], [T[1] - 0.13, 'wp2A', Math.min(0.32, T[1] - T[0] - 0.28)], [T[1], 'wp2', 0.09, 'in'], [T[1] + 0.13, 'wp2F', 0.12, 'out'], [T[1] + 0.5, 'wpDone', 0.24]);
  twnSet(F, a, { P: [[0.12, u.x, 0], [0.76, x(0) + 6, y(0), 'walk'], [T[0] - 0.12, x(0) + 12, y(0)], [T[0], x(0) - 4, y(0), 'in'], [T[0] + 0.14, x(0), y(0)], [T[1] - 0.13, x(1) + 10, y(1), 'walk'], [T[1], x(1) - 5, y(1), 'in'], [T[1] + 0.3, x(1), y(1)]], home: { at: 0.72, dur: 0.74, face: 0 } }, K, [twnB(a, T[0], W[0], Object.assign({ ld: 'side', far: true }, LND_MD)), twnB(a, T[1], W[1], Object.assign({ ld: 'crack', far: true }, LND_HV, { str: 1.05 }))]);
}
function lndBeatPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, LND_BT.lndBeat), y = twnGy(a, g, 3), X = g.x + 42; a.ldP = { T, g };
  twnSet(F, a, { P: [[0.12, u.x, 0], [0.8, X + 8, y, 'walk'], [T[0] - 0.12, X + 11, y], [T[0], X - 2, y, 'in'], [T[1] - 0.12, X + 8, y], [T[1], X - 4, y, 'in'], [T[2] - 0.26, X + 13, y], [T[2] - 0.12, X + 11, y, 'out', 0, 0], [T[2], X - 7, y, 'in'], [T[2] + 0.3, X - 3, y]], home: { at: 0.86, dur: 0.72, face: 0 } },
    [[0.12, 'wkBt', 0.12], [0.76, 'wkBt', 0], [T[0] - 0.12, 'btA1', 0.24], [T[0], 'bt1', 0.08, 'in'], [T[0] + 0.12, 'bt1F', 0.11, 'out'], [T[1] - 0.12, 'btA2', Math.min(0.26, T[1] - T[0] - 0.26)], [T[1], 'bt2', 0.08, 'in'], [T[1] + 0.12, 'bt2F', 0.11, 'out'], [T[2] - 0.24, 'btA3', Math.min(0.3, T[2] - T[1] - 0.38)], [T[2] - 0.09, 'btA3b', 0.14], [T[2], 'bt3', 0.085, 'in'], [T[2] + 0.13, 'bt3F', 0.12, 'out'], [T[2] + 0.56, 'btWave', 0.24]],
    T.map((q, i) => twnB(a, q, g, Object.assign({ ld: 'beat' + (i + 1) }, i === 2 ? LND_HV : LND_MD, { str: [0.42, 0.42, 1.1][i] }))));
}
function lndSnapPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, LND_BT.lndSnap), y = twnGy(a, g, 3), X = g.x + 66, K = [[0.12, 'wkLj', 0.12], [0.78, 'wkLj', 0], [T[0] - 0.1, 'ljA1', 0.22]]; T.slice(0, 3).forEach((t, i) => { K.push([t, 'lj' + (i + 1), 0.07, 'in']); if (i < 2) K.push([T[i + 1] - 0.09, 'ljA' + (i + 2), T[i + 1] - t - 0.12]); }); const z = T[3];
  K.push([T[2] + 0.13, 'lj3F', 0.12, 'out'], [T[2] + 0.42, 'ljUp', 0.24], [z - 0.12, 'ljUpB', Math.max(0.05, z - T[2] - 0.56)], [z, 'ljBig', 0.09, 'in'], [z + 0.14, 'ljBigF', 0.13, 'out'], [z + 0.54, 'ljDone', 0.24]); a.ldP = { T, g };
  twnSet(F, a, { P: [[0.12, u.x, 0], [0.8, X + 5, y, 'walk'], [T[0] - 0.1, X + 6, y], [T[0], X - 2, y, 'in'], [T[1] - 0.09, X + 4, y], [T[1], X - 3, y, 'in'], [T[2] - 0.09, X + 4, y], [T[2], X - 4, y, 'in'], [z - 0.3, X + 20, y, 'out'], [z - 0.12, X + 22, y], [z, X - 8, y, 'in'], [z + 0.3, X - 2, y]], home: { at: 0.86, dur: 0.72, face: 0 } }, K,
    T.map((q, i) => twnB(a, q, g, Object.assign({ ld: i === 3 ? 'boots' : 'boot', far: true }, i === 3 ? LND_HV : LND_LT, { str: i === 3 ? 1.0 : 0.26 }))));
}
function lndDryPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, LND_BT.lndDry), y = twnGy(a, g, 3), X = g.x + 29; a.ldP = { T, g };
  twnSet(F, a, { P: [[0.12, u.x, 0], [0.74, X + 12, y, 'walk'], [T - 0.13, X + 17, y], [T, X - 1, y, 'in'], [T + 0.5, X, y]], home: { at: 1.28, dur: 0.74, face: 0 } }, [[0.12, 'wkGo', 0.12], [0.7, 'wkGo', 0], [0.92, 'gbRub', 0.16], [T - 0.13, 'gbA', Math.min(0.3, T - 1.0)], [T, 'gb', 0.09, 'in'], [T + 0.12, 'gb', 0], [T + 0.36, 'gbUp', 0.2], [T + 0.52, 'gbPeg', 0.1, 'in'], [T + 0.7, 'gbPeg', 0], [T + 0.86, 'gbClapA', 0.14], [T + 0.94, 'gbClap', 0.06, 'in'], [T + 1.04, 'gbClapA', 0.09], [T + 1.12, 'gbClap', 0.06, 'in'], [T + 1.26, 'gbClap', 0]], [twnB(a, T, g, Object.assign({ ld: 'grab' }, LND_MD, { str: 0.72 }))]);
}
const lndBare = n => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.4, input: 'guard', keys: [] }, i === n - 1 ? LND_HV : LND_LT)), lndHome = (p, t, d = 0.72) => [[t, p, 0], [t + 0.2, 'homeW', 0.2], [t + d + 0.06, 'homeW', 0], [t + d + 0.3, 'idle', 0.24]];
Object.assign(MOVES, {
  lndHang: { name: 'Fresh Sheets', who: 'laundress', ranged: true, delay: 0.9, prep: lndHangPlan, lead: [], blows: [Object.assign({ at: 1.6, input: 'guard', keys: [] }, LND_MD, { str: 0.6 })], tail: lndHome('puB', 1.64), end: 2.66, camTall: 112 },
  lndWring: { name: 'Wring', who: 'laundress', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.05, prep: lndWringPlan, lead: [], blows: lndBare(2), tail: lndHome('wpDone', 0.68, 0.74), end: 1.74, camTall: 110 },
  lndBeat: { name: 'Beat', who: 'laundress', ranged: true, delay: 1.05, prep: lndBeatPlan, lead: [], blows: lndBare(3), tail: lndHome('btWave', 0.8), end: 1.84 },
  lndSnap: { name: 'Long Johns', who: 'laundress', ranged: true, delay: 1.05, prep: lndSnapPlan, lead: [], blows: lndBare(4), tail: lndHome('ljDone', 0.8), end: 1.84 },
  lndDry: { name: 'Hang Out to Dry', who: 'laundress', ranged: true, delay: 1.0, prep: lndDryPlan, lead: [], blows: [Object.assign({ at: 1.4, input: 'guard', keys: [] }, LND_MD, { str: 0.72 })], tail: lndHome('gbClap', 1.26, 0.74), end: 2.32, camTall: 112 },
});
KITS.laundress = { name: 'The Laundress', art: 'laundress', hp: 1320, stats: { str: 62, mag: 26, def: 20, res: 17, spd: 28 }, stagger: 48, weak: ['fire'], resist: ['water'], ofrFav: 'biscuit', moves: ['lndHang', 'lndWring', 'lndBeat', 'lndSnap', 'lndDry'],
  ai: (F, u) => { const L = F.lnd || {}, up = lndUp(F), ago = L.off != null ? F.t - L.off : 99; if (!up && !F.twTry && u.mem.twLast !== 'lndHang' && (L.off == null ? F.rng() < 0.8 : ago > 14 && F.rng() < 0.6)) return twnDid(u, 'lndHang'); const p = F.living('hero').filter(h => h.lndPeg).length, n = F.living('hero').length; return twnPick(F, u, [['lndWring', n > 1 ? 1.2 : 0.5], ['lndBeat', 1.1], ['lndSnap', 1.1], ['lndDry', p ? 0 : 1.2]]); } };
{
  FIGHTS.laundress = { name: 'The Laundress', field: 'harbourtown', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'laundress', x: 462, y: FIGHT_Y }] }; if (typeof withParty === 'function') FIGHTS.laundressAct = withParty(FIGHTS.laundress, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  FIGHTS.laundressSheet = Object.assign({}, FIGHTS.laundressAct || FIGHTS.laundress, { lndStart: true, enemies: [{ kind: 'laundress', x: 478, y: 262 }, { kind: 'barber', x: 432, y: 312 }] });          // (the sheets already up: for filming)
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) { h.lndPeg = 0; h.lndTan = 0; } F.lnd = F.units.some(lndIs) ? { up: !!def.lndStart, off: null, pre: !!def.lndStart } : null; return F; };
  const lndNext = F => { const a = F.act; return a && a.actor.side === 'enemy' ? a.blows.find(b => !b.grade && b.input === 'guard') : null; };
  const fp0 = fightPress; fightPress = function (F, p) { if (p && p.key === 'dodge' && F.lnd) { const b = lndNext(F), h = b && (b.struckU || b.tgt || F.act.target); if (h && h.lndPeg) { fightEmit(F, 'lndKick', { unit: h }); return; } } return fp0.apply(this, arguments); };          // (no dodging up there: the press isn't used up)
  const fs0 = fightStart; fightStart = function (F, actor) { if (F.lnd && actor && actor.lndTan) { actor.lndTan = 0; fightEmit(F, 'lndFree', { unit: actor }); } return fs0.apply(this, arguments); };
  const fd0 = fightDamage; fightDamage = function (from, to, d) { const r = fd0.apply(this, arguments); return to && to.lndHid && typeof r === 'number' ? Math.max(1, Math.round(r * LND_HIDE)) : r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    if (!F.lnd) return fr0(F, a, b); const seen = b.lndSeen, up = lndUp(F), foe = a.actor.side === 'enemy'; if (up && !foe) for (const e of F.units) if (e.side === 'enemy') e.lndHid = 1; let r; try { r = fr0(F, a, b); } finally { for (const e of F.units) e.lndHid = 0; } b.lndSeen = !!b.grade; if (seen || !b.grade) return r; const h = b.struckU || b.tgt || a.target;
    if (foe) { const real = a.blows.filter(q => q.input === 'guard'), last = b === real[real.length - 1]; if (a.id === 'lndHang') { if (last) { F.lnd.up = true; F.lnd.t = F.t; fightEmit(F, 'lndUp', { unit: a.actor, L: b.L }); } } else if (up && last && b.grade === 'clean' && b.key !== 'dodge') lndDown(F, 'pull', a.actor); if (a.id === 'lndDry' && h && h.side === 'hero' && !h.down && b.grade !== 'clean' && b.grade !== 'good') { h.lndPeg = a.actor.id + 1; fightEmit(F, 'lndPeg', { unit: h, by: a.actor }); } }
    else if (up && ((b.def && b.def.el === 'fire') || (a.move && a.move.el === 'fire')) && b.grade !== 'miss') lndDown(F, 'fire', h && h.side === 'enemy' ? h : null); return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); if (F.lnd) { if (lndUp(F) && !F.units.some(u => lndIs(u) && !u.down)) lndDown(F, 'gone'); for (const h of F.units) if (h.lndPeg) { const w = F.units[h.lndPeg - 1]; if (h.down || !w || w.down || F.phase === 'menu' && F.turn === h) lndFree(F, h); } } return r; };
  const sw0 = fightSwap; fightSwap = function (F, out) { const r = sw0.apply(this, arguments); if (r && out) out.lndPeg = 0; return r; };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'lndSheet', name: 'Behind the Sheet', icon: 'lndSheet', short: "Takes 20% less damage. Block the last hit of an attack clean, or use fire, to bring the sheets down.", full: "While the Laundress has her sheets on the line, her whole side is behind them and takes 20% less damage. Block the last hit of any attack clean and the sheets come down on whoever threw it, who loses most of a turn getting out. Fire burns them away." },
  { id: 'lndPeg', name: 'Pegged Up', icon: 'lndPeg', short: "Hanging on the washing line. Can block but can't dodge, until their next turn.", full: "The Laundress has pegged this fighter to her washing line by the collar. They can block but they can't dodge. They get down when their next turn starts." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function lndStatuses(F, u, add) { if (u.down) return; if (u.side === 'enemy' && lndUp(F)) add('lndSheet', 1); if (u.side === 'hero' && u.lndPeg) add('lndPeg', 1); }
