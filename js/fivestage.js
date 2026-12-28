'use strict';
// All five on the stage (area 6's third act, plan 78 section 3.4, 2026-12-25). Three stand in front, in the usual places, and two half
// a step behind them. Everybody takes turns.
//
//   u.back            true for the two behind
//   F.reach(u,id,L)   which of L an enemy's move can pick: the ones in front. Everybody, if the move is one that can go over them
//                     (MOVES[id].far), or once somebody in front has fallen and nobody has stepped up
//   F.places(a, b)    Change Places: a from the front trades with b from behind. Free, once a turn, and nobody loses a turn
//
// A move that hits everyone still hits everyone. Nothing here runs unless the fight was made with withFive (def.five).
const FIVE_SLOTS = [{ dx: -41, dy: -22 }, { dx: -49, dy: 20 }];          // (from the hero's own x and y, as PARTY_SLOTS)
// hp, str, spd: what an enemy has over the same enemy against three. With 60% more health a fight took twice as long as it does with three; like
// this it takes about one and a half times as long, and hurts as much (FIVE=1 node tools/seabal.js)
const FIVE = { dx: 10, hp: 1.2, str: 1.1, spd: 1.5, od: 0.5, run: 0.62, on: false };          // on: the next fight the run makes is one of these

// party: the other four, the first two of them in front (or by name: back: ['mage', 'healer'])
function withFive(def, party, back) {
  let four = party.slice(0, 4), ash = false;
  if (back && back.length) { four = four.filter(p => !back.includes(p.kind)).concat(four.filter(p => back.includes(p.kind))); ash = back.includes('hero') && four.length > 2; }
  if (four.length < 3) return withParty(def, four, []);
  const h = def.heroes[0], out = withParty(def, four.slice(0, 2), []);
  out.heroes = out.heroes.concat(four.slice(2).map((p, i) => Object.assign({ x: h.x + FIVE_SLOTS[i].dx, y: h.y + FIVE_SLOTS[i].dy }, p, { back: true }))).map(q => Object.assign(q, { x: q.x + FIVE.dx }));          // (all five a little further in: the two behind would stand under the command list)
  if (ash) { const A = out.heroes[0], B = out.heroes[3], x = A.x, y = A.y; A.x = B.x; A.y = B.y; A.back = true; B.x = x; B.y = y; B.back = false; }
  out.bench = []; out.five = true;
  out.enemies = out.enemies.map(e => Object.assign({}, e, { hpMax: Math.round(e.hpMax * FIVE.hp), stats: Object.assign({}, e.stats, { str: Math.round(e.stats.str * FIVE.str), spd: Math.round(e.stats.spd * FIVE.spd) }) }));
  return out;
}

// the ones of L who can be picked, L being some of the party
function fiveFront(F, L) {
  if (!F || !F.five) return L;
  if (F.units.some(u => u.side === 'hero' && !u.back && u.down)) return L;          // (a gap in front: whoever is behind it can be got at)
  const front = L.filter(u => !u.back); return front.length ? front : L;
}
function fightPlaces(F, a, b) {
  if (!F.five || !a || !b || a.side !== 'hero' || b.side !== 'hero' || a.back || !b.back || b.down || F.over) return false;
  if (F.phase !== 'menu' || !F.turn || F.turn.side !== 'hero' || !F.canSwap() || a.off || b.off) return false;
  F.swapLock = F.stats.turns;
  const x = a.x, y = a.y; a.x = b.x; a.y = b.y; b.x = x; b.y = y; a.back = true; b.back = false;
  fightEmit(F, 'places', { a, b }); return true;
}

{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments); if (!def.five) return F;
    F.five = true; def.heroes.forEach((h, i) => { const u = F.units[i]; u.back = !!h.back; Object.defineProperty(u, 'F5', { value: F, enumerable: false }); });
    F.reach = (u, id, L) => (MOVES[id] && MOVES[id].far ? L : fiveFront(F, L));
    F.places = (a, b) => fightPlaces(F, a, b);
    return F;
  };
  // blows that wander from one to another at random (foeWild) stay among the ones who can be picked. The first of the row is the one it
  // chose, who is allowed whatever he is
  const fw0 = foeWild; foeWild = function (row, n, r) {
    const w = row[0]; if (!w || !row.some(u => u.back)) return fw0(row, n, r);
    const F = w.F5, L = F && !(F.act && F.act.move.far) ? fiveFront(F, row) : row; return fw0([w].concat(L.filter(u => u !== w)), n, r);
  };
  // the ones behind are out of the thick of it: their ultimates fill at half the rate
  const od0 = fightOd; fightOd = function (F, u, mode, n, count) { return od0(F, u, mode, F.five && u && u.back ? n * FIVE.od : n, count); };
  const oa0 = fightOdAny; fightOdAny = function (F, u, n) { return oa0(F, u, F.five && u && u.back ? n * FIVE.od : n); };
  // what a piece does for the bench it does for the two behind (Sleep It Off here, the Speaking Trumpet in js/area5-gear.js)
  const qt0 = qnTurn; qnTurn = function (F, u) { const r = qt0.apply(this, arguments); if (F.five && u.side === 'hero' && F.mods.benchNap) for (const h of fiveBack(F)) if (h.hp < h.hpMax) h.hp = Math.min(h.hpMax, h.hp + Math.ceil(h.hpMax * F.mods.benchNap)); return r; };
}
const fiveBack = F => (F && F.five ? F.units.filter(u => u.side === 'hero' && u.back && !u.down) : []);

// Auto-battle: somebody fresh steps up for one who has fallen, or who is nearly down
if (typeof autoSwap === 'function') {
  const sw0 = autoSwap; autoSwap = function (F) {
    if (!F.five) return sw0.apply(this, arguments);
    if (!F.canSwap()) return false;
    const k = h => h.hp / h.hpMax, up = fiveBack(F).filter(h => !h.off).sort((p, q) => k(q) - k(p))[0]; if (!up) return false;
    const front = F.units.filter(h => h.side === 'hero' && !h.back && !h.off), out = front.find(h => h.down) || front.slice().sort((p, q) => k(p) - k(q))[0];
    return out && (out.down ? k(up) > 0.2 : k(out) < 0.35 && k(up) > k(out) + 0.3) ? F.places(out, up) : false;
  };
}

// A run's fight is one of these in an act that says so (ACTS[n].five), or on a test page (FIVE.test, tools/playroad.html?five=1)
if (typeof Run !== 'undefined' && Run.fight) {
  const wp0 = withParty; withParty = function (def, party, bench) { return FIVE.on && party && party.length + (bench || []).length > 2 ? withFive(def, party.concat(bench || [])) : wp0.apply(this, arguments); };
  const rf0 = Run.fight; Run.fight = function (enc) { const A = typeof ACTS !== 'undefined' && this.s && ACTS[this.s.act]; FIVE.on = !enc.solo && !!(FIVE.test || A && A.five); try { return rf0.apply(this, arguments); } finally { FIVE.on = false; } };
}
