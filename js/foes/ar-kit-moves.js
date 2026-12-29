'use strict';
// THE ARENA'S FIGHTS: WHAT THEY ALL SHARE (docs/plan/86-arena.md sections 5 and 6, 2026-12-26). Rules only, nothing drawn (tools/check.js reads this in Node). What it looks like: ar-draw.js.
//
//   arEnemy(kind, o)     a new enemy for the Arena: puts it in KITS and looks after everything below
//     o.name, o.hp, o.str, o.spd, o.def, o.res, o.stagger, o.weak, o.resist   its numbers, for the level its tournament opens at (alone against one of you: withParty does the rest)
//     o.x, o.y           where it stands (js/arena.js). o.row: this fight has the party side by side
//     o.moves            its moves' ids · o.ai(F, u) which one next. It's never asked when its half or its big move is due
//     o.half, o.big      the move that starts its second half, and its big move (an id, or a function (F, u) that gives one). o.halfAt 0.5, o.bigAt 0.25
//     o.late             ids that belong to its second half, so practicing one of them sets that up first. o.setHalf(F, u, quick) puts the fight in its second half (called when o.half starts, and by practice)
//     o.say              its rule in one sentence (the break, the loss and the practice screens) · o.drill ids that can be practiced by themselves (all of o.moves without this)
//     o.start(F, u, a)   as one of its moves starts · o.hit(F, u, a, b) after each of its hits is settled · o.end(F, u, a, r) as one ends, r from arTally
//     o.struck(F, u, n, a)   it lost n health · o.dmg(F, u, a) how much more or less it takes · o.stat(F, u, add) its own icons · o.auto(F, u, id, m, t) what auto-battle should think
//     o.kit              anything else for KITS[kind]
//
// ITS STOPS: its health stops at half until the second half has started, and where the big move comes until that has. As soon as it's there, it's its turn. (A stagger ends right there too: there's nothing to be had from it any more)
// The big move also waits until it has had two normal turns in its second half, so nobody can skip that half by hitting hard. Until then its health just stays at the stop.
// OPEN (arOpen): everything does half as much again to it until its next turn. It doesn't lose that turn, and it can't be opened again until the turn after that one.
// OUT OF REACH (u.arHigh = true): swords do half, unless nobody but Ash or Simon is standing.
const AR_KIT = {}, AR_MORE = 1.5, AR_REACH = 0.5, AR_WAIT = 2, arIs = u => !!u && !!AR_KIT[u.kind];
const arClean = b => b.grade === 'clean', arThrough = b => b.grade === 'miss' || b.grade === 'wrong', arBlock = b => b.grade === 'clean' && b.key !== 'dodge';
// how a whole move of its went: n hits settled, how many clean, how many got through; all: every one clean, none: nothing got through
const arTally = a => { const L = (a.blows || []).filter(b => b.grade && b.input === 'guard'), n = L.length, clean = L.filter(arClean).length, through = L.filter(arThrough).length; return { n, clean, through, all: n > 0 && clean === n, none: n > 0 && !through }; };
const arCan = u => !u.arOpen && (u.arTurn || 0) >= (u.arLast == null ? -9 : u.arLast) + 2;
function arOpen(F, u, why) { if (!u || u.down || !arCan(u)) return false; u.arOpen = true; u.arLast = u.arTurn || 0; fightEmit(F, 'arOpen', { unit: u, why }); return true; }
function arShut(F, u) { if (!u.arOpen) return; u.arOpen = false; fightEmit(F, 'arShut', { unit: u }); const K = AR_KIT[u.kind]; if (K && K.shut) K.shut(F, u); }
const arNear = m => !!m && !m.ranged && !m.ally && m.kind !== 'cast', arAlone = F => F.living('hero').every(h => h.kind === 'hero' || h.kind === 'duelist');
// which of its two big moments is waiting for it (null: neither)
function arDue(F, u) { const K = AR_KIT[u.kind]; if (!K || u.down) return null; if (K.half && !u.arHalf) return u.hp <= Math.ceil(u.hpMax * K.halfAt) ? 'half' : null; return K.big && !u.arBig && u.hp <= Math.ceil(u.hpMax * K.bigAt) && (u.arLate || 0) >= AR_WAIT ? 'big' : null; }
function arFloor(F, u) { const K = AR_KIT[u.kind], H = u.hpMax; if (K.floor) { const f = K.floor(F, u); if (f != null) return f; } if (K.half && !u.arHalf) return Math.ceil(H * K.halfAt); return K.big && !u.arBig ? Math.ceil(H * K.bigAt) : 0; }
function arSecond(F, u, quick) { if (u.arHalf) return; u.arHalf = true; u.arNew = (u.arTurn || 0) + 1; const K = AR_KIT[u.kind]; fightEmit(F, 'arHalf', { unit: u, quick: !!quick }); if (K.setHalf) K.setHalf(F, u, quick); }
// How much faster than its own speed one is, with none, one, two and three of you standing. With all three it gets about one turn for every two of yours (at its own speed it was beaten before you'd seen half of what it does), and against the last one standing it's back to its own
const AR_PACE = [1, 1, 1.6, 2.3];
// The user (2026-12-26): "a lot of health and more strict can't be delayed past this much restrictions". Pushes: a tenth of its wait at most between two of its turns, and each counts a tenth of what it says. A stagger: its turn comes a quarter of its wait later, it doesn't lose it. Slow, Stun and Frozen: never (AR_FIRM)
const AR_PUSH = 0.1, AR_REEL = 0.25, AR_FIRM = ['slow', 'stun', 'frozen'];
function arPace(F) { const n = Math.min(3, F.living('hero').length); for (const u of F.units) if (u.side === 'enemy' && arIs(u) && !u.down) u.spd = u.st.spd * (AR_KIT[u.kind].pace || AR_PACE)[n]; }
// It never goes twice in a row: its next turn comes after at least one of yours. nx: everyone and when their turn comes (the strip works it out ahead with the same rule, F.forecast)
function arFloorTurn(u, nx) { if (!arIs(u) || !nx.has(u)) return; let m = Infinity; for (const [h, t] of nx) if (h.side === 'hero' && !h.down && t < m) m = t; if (m < Infinity && nx.get(u) <= m) nx.set(u, m + 0.001); }
function arWaits(F, u) { if (!F.turnFloor || u.down) return; const nx = new Map(F.units.filter(q => !q.down && !q.passive).map(q => [q, q.next])); F.turnFloor(u, nx); u.next = nx.get(u); }
// the party's row, left to right (the ones standing), and the same from the other end
const arLine = F => F.living('hero').slice().sort((p, q) => p.x - q.x), arFrom = (F, right) => (right ? arLine(F).reverse() : arLine(F));
// L for each of them, from one end: with two or one left, the first hits stay where they are and the rest don't come
const arEach = (F, a, T, right, def) => arFrom(F, right).map((h, i) => sfkB(a, T[Math.min(i, T.length - 1)], h, typeof def === 'function' ? def(i, h) : Object.assign({}, def)));
function arEnemy(kind, o) {
  const K = AR_KIT[kind] = Object.assign({ halfAt: 0.5, bigAt: 0.25 }, o), ask = (f, F, u) => (typeof f === 'function' ? f(F, u) : f), str = o.str || 100;
  KITS[kind] = Object.assign({ name: o.name, art: kind, boss: true, topBar: true /* (its icons only under its bar: they're too big for a tag over the head) */, arena: true, hp: o.hp || 20000, stats: { str, mag: o.mag || str, def: o.def ?? 24, res: o.res ?? 24, spd: o.spd || 32, eva: o.eva || 0 }, stagger: o.stagger || 90, weak: o.weak || [], resist: o.resist || [], immune: AR_FIRM.concat(o.immune || []), pulNo: true, trNo: true, hvNo: true, moves: o.moves,
    ai: (F, u) => { const d = arDue(F, u); if (d === 'half') { arSecond(F, u); const id = ask(K.half, F, u); if (id) return sfkSay(u, id); } if (d === 'big') { u.arBig = true; const id = ask(K.big, F, u); if (id) return sfkSay(u, id); } return o.ai(F, u); },
    bar2: (bx, by, BW, u, v, t) => { if (typeof arBar === 'function') arBar(bx, by, BW, u, v, t, K); }, arSay: o.say, arX: o.x, arY: o.y, arRow: !!o.row, arDrill: o.drill,
    arSet: (F, u, id) => { if ((K.late || []).includes(id)) arSecond(F, u, true); if (K.set) K.set(F, u, id); } }, o.kit);
  if (typeof RFE_KINDS !== 'undefined') RFE_KINDS.add(kind);          // (one press for everybody: rfeAll)
  if (K.half) KITS[kind].arHalf = (F, u) => { u.hp = Math.min(u.hp, Math.ceil(u.hpMax * K.halfAt)); u.next = F.now - 1; };
  if (K.big) KITS[kind].arBig = (F, u) => { arSecond(F, u, true); u.arLate = AR_WAIT; u.hp = Math.min(u.hp, Math.ceil(u.hpMax * K.bigAt)); u.next = F.now - 1; };
  return KITS[kind];
}
// one of its own things has come back and finished it. If that's in the middle of its attack, the attack ends first (turnFell alone would stop the fight with the attack still on, and then it goes on standing there and never falls). True if it's down
function arFell(F, u) {
  if (!u.down) return false; fightEmit(F, 'fell', { unit: u }); const a = F.act;
  if (a && a.actor === u && !F.over) { a.done = true; a.endT = Math.min(a.endT, F.t + 0.35); if (!a.move.calm) a.move = Object.assign({}, a.move, { calm: true }); } else if (!F.living('enemy').length) turnFell(F, u);
  return true;
}
// fights with it alone, for the checking tools: kind (you alone), kindAct (three of you), kindLow (just over its half), kindOne
function arFights(kind, field, o = {}) {
  const K = KITS[kind], y = FIGHT_Y + (K.arY || 0); sfkFights(kind, K.name, { low: (AR_KIT[kind].halfAt || 0.5) + 0.02, enemies: o.enemies || [{ kind, x: K.arX || 460, y }] });
  for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS[kind + e]) { const D = FIGHTS[kind + e] = Object.assign({}, FIGHTS[kind + e], { field, arena: { kind, lab: true }, encounterTier: 'boss' }); if (K.arRow) { D.heroes = D.heroes.map(h => Object.assign({}, h)); D.heroes.forEach((h, i) => { h.x = D.heroes.length === 1 ? 262 : [262, 314, 210][i]; h.y = FIGHT_Y; }); } }
}
{ const load = () => {          // (tools/check.js reads the files in the order of their names, so this waits for the ones it needs)
  const fs0 = fightStart; fightStart = function (F, u, id) {
    const K = u && u.side === 'enemy' ? AR_KIT[u.kind] : null; if (K) { u.arTurn = (u.arTurn || 0) + 1; if ((u.arHalf || !K.half) && u.arNew !== u.arTurn) u.arLate = (u.arLate || 0) + 1; arShut(F, u); }
    const r = fs0.apply(this, arguments), a = F.act;
    if (K && a && a.actor === u) {
      if (K.start) K.start(F, u, a);
      // Some Arena moves pick each target in prep. Follow those choices without enabling spread counters.
      if (!a.move.spread && !a.move.plan && a.blows.every(b => b.tgt) && a.blows.some(b => b.tgt !== a.target)) a.useBlowTargets = true;
    }
    return r;
  };
  const fh0 = fightHurt; fightHurt = function (F, u) {
    const K = u && u.side === 'enemy' ? AR_KIT[u.kind] : null; if (!K) return fh0.apply(this, arguments);
    const h0 = u.hp; u.minHp = Math.min(u.hp, arFloor(F, u)); const r = fh0.apply(this, arguments); if (K.struck && u.hp < h0) K.struck(F, u, h0 - u.hp, F.act); return r;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, K = u && u.side === 'enemy' ? AR_KIT[u.kind] : null, r = fr0.apply(this, arguments); if (K && K.hit && b.grade && !b.arSeen && b.input === 'guard') { b.arSeen = true; K.hit(F, u, a, b); } if (K && a.done && !a.move.calm) a.move = Object.assign({}, a.move, { calm: true }); return r;          // (calm: nothing more to press, so the line that says who it goes for is gone)
  };
  const pl0 = pushLimit; pushLimit = u => (arIs(u) ? AR_PUSH : pl0(u)); const pr0 = pushRes; pushRes = u => (arIs(u) ? AR_PUSH : pr0(u)); const bw0 = breakWait; breakWait = (u, n) => (arIs(u) ? (100 / u.spd) * (n > 1 ? 0.01 : AR_REEL) : bw0(u, n));
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); if (F.units.some(u => u.side === 'enemy' && arIs(u))) { for (const u of F.units) u.arS0 = u.spd; arPace(F); for (const u of F.units) { if (u.spd !== u.arS0 && u.next > 0) u.next *= u.arS0 / u.spd; delete u.arS0; } F.turnFloor = arFloorTurn; } return F; };
  const fn0 = fightNextTurn; fightNextTurn = function (F) { const r = fn0.apply(this, arguments), u = F.turn; if (F.turnFloor && u && arIs(u) && !F.act && F.phase === 'gap') arWaits(F, u); return r; };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    if (F.act && F.act.actor.side === 'enemy') arPace(F);
    const a = F.act, u = a && a.actor, K = u && u.side === 'enemy' ? AR_KIT[u.kind] : null; if (K && K.end && !a.arEnd) { a.arEnd = true; if (!u.down) K.end(F, u, a, arTally(a)); }
    const r = fe0.apply(this, arguments); if (K && !F.over && !a.free) arWaits(F, u); if (!F.over) for (const q of F.units) if (q.side === 'enemy' && arIs(q) && !q.off && arDue(F, q)) { q.next = F.now; if (q.broken) q.skip = false; } return r;
  };
  SFK_DMG.push((F, u) => { const K = AR_KIT[u.kind]; if (!K) return 1; const a = F.act; let m = u.arOpen ? AR_MORE : 1; if (u.arHigh && a && a.actor.side === 'hero' && arNear(a.move) && !arAlone(F)) m *= AR_REACH; if (K.dmg) m *= K.dmg(F, u, a) || 1; return m; });
  SFK_STAT.push((F, u, add) => { const K = AR_KIT[u.kind]; if (!K) return; add('arFirm'); if (u.arOpen) add('arOpen'); if (u.arHigh && !arAlone(F)) add('arHigh'); if (K.stat) K.stat(F, u, add); });
  SFK_AUTO.push((F, u, id, m, t) => { const K = AR_KIT[t.kind]; if (!K) return 0; const c = (m && m.cost) || 0; return (t.arOpen ? 6 + 6 * c + (m.ult ? 26 : 0) : 0) - (t.arHigh && arNear(m) && !arAlone(F) ? 14 : 0) + (K.auto ? K.auto(F, u, id, m, t) || 0 : 0); });
  sfkGloss([{ id: 'arFirm', name: 'Hard to Delay', icon: 'arFirm', short: 'You can barely delay it. It can\'t be slowed, stunned or frozen.', full: 'Pushing its turn back moves it by a tenth of its wait at most. A stagger only makes its turn come a quarter later, but it still takes 50% more damage until then. It can\'t be slowed, stunned or frozen.' },
    { id: 'arOpen', name: 'Open', icon: 'arOpen', short: 'Everything does 50% more damage to it until its next turn.', full: 'Everything does 50% more damage to it until its next turn. After that turn it can be opened up again.' },
    { id: 'arHigh', name: 'Out of Reach', icon: 'arHigh', short: 'Swords do half as much to it. Arrows and spells do as much as ever.', full: 'Swords do half as much to it. Arrows and spells do as much as ever. Once only Ash or Simon is standing, swords do full damage.' }]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
