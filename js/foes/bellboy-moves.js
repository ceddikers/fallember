'use strict';
// THE BELL BOY (area 4 act 2, plan 75). Thirteen, the only one here who hurries, brass buttons down to his knees and a hat like a drum. Data and rules only.
//
// HIS RULE: FRONT!
//  - He puts a desk bell on your head and rings it. If it rings, somebody else on his side comes straight away, for whoever has the bell on (F.blb.call).
//    Block it clean and it only goes "tk", and nobody comes.
//  - Aim at him and he runs behind a friend, who gets hit instead. Once a turn: after that he's got to catch his breath till his next one (u.blbPuff).
//  - On his own he rings for himself: twice as many turns (u.blbSolo), and after three of them he's got no puff left and he's Dazed.
//
//   blbFront   Front!            the bell, on your head (1)
//   blbRight   Right Away        straight through all of you and back and through again, with a tray (3)
//   blbRoom    Room Service      a silver lid. A bow. A seagull (3)
//   blbDoor    Revolving Door    round and round and round you, and then his foot (4, and 1)
const BLB_SOLO = 1.8, BLB_RUN = 3, blbIs = u => !!u && u.kind === 'bellboy', blbPals = (F, u) => F.living('enemy').filter(e => e !== u && !e.passive);
const BLB_BT = { blbFront: [1.1, 1.3, 1.45], blbRight: [[0.95, 1.55, 2.15], [1.05, 1.6, 2.35], [0.95, 1.7, 2.2]], blbRoom: [[1.55, 2.15, 2.7], [1.75, 2.2, 2.95], [1.5, 2.2, 2.85]], blbDoor: [[1.1, 1.32, 1.54, 1.76, 2.45], [1.2, 1.4, 1.6, 1.8, 2.3], [1.1, 1.34, 1.58, 1.82, 2.65]] };
const BLB_LT = { wt: 4, str: 0.26 }, BLB_MD = { wt: 8, str: 0.62 }, BLB_HV = { wt: 13, str: 1.0, big: true };

function blbFrontPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BLB_BT.blbFront), y = twnGy(a, g, 3), X = g.x + 19, L = blbPals(F, u).filter(e => !e.skip && !e.broken); a.blP = { T, g }; a.blCall = L.length ? L[Math.floor(F.rng() * L.length)].id : null;
  twnSet(F, a, { P: [[0.26, u.x, 0], [T - 0.4, X + 40, y, 'walk'], [T - 0.24, X + 28, y, 'out'], [T - 0.08, X + 5, y, 'out', 21], [T, X, y, 'in', 15], [T + 0.18, X + 7, y, 'in', 0], [T + 0.5, X + 14, y]], fl: [[0, 1], [T + 0.46, 0]], after: true, home: { at: 1.0, dur: 0.46, face: 0 } },
    [[0.16, 'frUp', 0.12], [0.3, 'rnBl', 0.12], [T - 0.4, 'rnBl', 0], [T - 0.24, 'frA', 0.12], [T - 0.08, 'frHop', 0.13, 'out'], [T, 'frDing', 0.07, 'in'], [T + 0.13, 'frDingF', 0.12, 'out'], [T + 0.36, 'frLand', 0.12], [T + 0.52, 'frPt', 0.1, 'in']],
    [twnB(a, T, g, Object.assign({ bl: 'ding' }, BLB_MD, { str: 0.6 }))]);
}
function blbRightPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, BLB_BT.blbRight), W = jgWho(F, a, 3), P = [[0.16, u.x, 0]], K = [[0.14, 'trSet', 0.12], [0.24, 'rnTr', 0.1]], fl = [[0, 1]]; a.blP = { T, W };
  T.forEach((t, i) => { const h = W[i], s = i % 2 ? -1 : 1, y = twnGy(a, h, 4), z = i === 2; P.push([t - 0.17, h.x + s * 40, y, 'walk'], [t, h.x + s * (i === 1 ? 16 : 19), y, 'in', z ? 9 : 0, z ? 14 : 0], [t + 0.15, h.x - s * (z ? 8 : 34), y, 'out', 0]); if (i) fl.push([T[i - 1] + 0.3, s > 0 ? 1 : 0]); K.push([t - 0.17, 'rnTr', 0.1], [t - 0.07, 'trA' + (i + 1), 0.1], [t, 'tr' + (i + 1), 0.065, 'in'], [t + 0.13, 'tr' + (i + 1) + 'F', 0.11, 'out']); if (!z) K.push([t + 0.3, 'rnTr', 0.12]); });
  P.push([T[2] + 0.42, W[2].x - 12, twnGy(a, W[2], 4), 'out']); twnSet(F, a, { P, fl, after: true, home: { at: 0.76, dur: 0.56, face: 0 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ bl: 'tray' + (i + 1) }, i === 2 ? BLB_HV : BLB_MD, { str: [0.5, 0.5, 0.85][i] }))));
}
function blbRoomPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BLB_BT.blbRoom), y = twnGy(a, g, 3), X = g.x + 40; a.blP = { T, g };
  twnSet(F, a, { P: [[0.16, u.x, 0], [T[0] - 0.62, X, y, 'walk'], [T[0], X, y], [T[0] + 0.2, X + 16, y, 'out'], [T[2] + 0.4, X + 18, y]], home: { at: 0.96, dur: 0.56, face: 0 } },
    [[0.12, 'wkDm', 0.12], [T[0] - 0.62, 'wkDm', 0], [T[0] - 0.44, 'rsBow', 0.16], [T[0] - 0.2, 'rsBowB', 0.22], [T[0] - 0.11, 'rsLift', 0.07, 'in'], [T[0] + 0.04, 'rsLiftF', 0.12, 'out'], [T[0] + 0.32, 'rsHide', 0.14], [T[1] - 0.1, 'rsPeek', 0.16], [T[1] + 0.06, 'rsHide', 0.08, 'in'], [T[2] - 0.16, 'rsPeek', 0.2], [T[2] + 0.06, 'rsHide', 0.08, 'in'], [T[2] + 0.4, 'rsPeek', 0.2]],
    [twnB(a, T[0], g, Object.assign({ bl: 'gull', far: true }, BLB_MD)), twnB(a, T[1], g, Object.assign({ bl: 'peck', far: true }, BLB_LT, { str: 0.36 })), twnB(a, T[2], g, Object.assign({ bl: 'dive', far: true }, BLB_HV, { str: 0.86 }))]);
}
function blbDoorPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BLB_BT.blbDoor), y = twnGy(a, g, 3), S = i => (i % 2 ? -1 : 1), P = [[0.14, u.x, 0], [T[0] - 0.34, g.x + 52, y, 'walk'], [T[0] - 0.12, g.x + 34, y]], K = [[0.12, 'rnGo', 0.1], [T[0] - 0.34, 'rnGo', 0], [T[0] - 0.12, 'dvA', 0.18], [T[0], 'dvSp', 0.08, 'in']]; a.blP = { T, g };
  // round you: at your right side for one tap and your left for the next, in front of you one way and behind you the other
  T.slice(0, 4).forEach((t, i) => { P.push([t, g.x + S(i) * 19, y, 'lin']); const n = T[i + 1], m = i < 3 ? (t + n) / 2 : t + 0.11; P.push([m, g.x + (i < 3 ? 0 : 6), y + (i % 2 ? 9 : -9), 'lin']); }); const Z = T[4]; P.push([T[3] + 0.24, g.x + 27, y, 'out'], [Z - 0.14, g.x + 35, y, 'out'], [Z, g.x + 23, y, 'in'], [Z + 0.3, g.x + 25, y]);
  K.push([T[3] + 0.12, 'dvSp', 0], [T[3] + 0.26, 'dvDiz', 0.12, 'out'], [Z - 0.34, 'dvDizB', 0.12], [Z - 0.12, 'dvTrA', 0.14], [Z, 'dvTr', 0.07, 'in'], [Z + 0.13, 'dvTrF', 0.12, 'out'], [Z + 0.5, 'dvOk', 0.16]);
  twnSet(F, a, { P, home: { at: 0.84, dur: 0.54, face: 0 } }, K, T.map((t, i) => twnB(a, t, g, Object.assign({ bl: i === 4 ? 'trip' : 'tap' }, i === 4 ? BLB_HV : BLB_LT))));
}
const blbBare = (n, D) => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.3 + i * 0.4, input: 'guard', keys: [] }, i === n - 1 ? BLB_HV : BLB_LT, D)), blbHome = (p, t, d, o = {}) => [[t, p, 0], [t + 0.12, 'homeW', 0.12], [t + d + 0.02, 'homeW', 0], [t + d + 0.16, 'salA', 0.12], [t + d + 0.24, 'sal', 0.07, 'in'], [t + d + 0.5, 'sal', 0], [t + d + 0.68, 'idle', 0.16]];
Object.assign(MOVES, {
  blbFront: { name: 'Front!', who: 'bellboy', ranged: true, delay: 1.0, prep: blbFrontPlan, lead: [], blows: blbBare(1), tail: blbHome('frPt', 0.96, 0.5), end: 1.86, camTall: 104 },
  blbRight: { name: 'Right Away', who: 'bellboy', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.0, prep: blbRightPlan, lead: [], blows: blbBare(3), tail: blbHome('tr3F', 0.6, 0.72), end: 1.9 },
  blbRoom: { name: 'Room Service', who: 'bellboy', ranged: true, delay: 1.05, prep: blbRoomPlan, lead: [], blows: blbBare(3), tail: blbHome('rsPeek', 0.9, 0.62), end: 2.1, camTall: 118 },
  blbDoor: { name: 'Revolving Door', who: 'bellboy', ranged: true, delay: 1.05, prep: blbDoorPlan, lead: [], blows: blbBare(5), tail: blbHome('dvOk', 0.78, 0.6), end: 2.0 },
});
KITS.bellboy = { name: 'The Bell Boy', art: 'bellboy', hp: 1080, stats: { str: 58, mag: 36, def: 14, res: 16, spd: 39 }, stagger: 40, weak: ['storm'], resist: ['wind'], ofrFav: 'biscuit', moves: ['blbFront', 'blbRight', 'blbRoom', 'blbDoor'],
  ai: (F, u) => { const n = F.living('hero').length, p = blbPals(F, u).filter(e => !e.skip && !e.broken).length; return twnPick(F, u, [['blbFront', p ? 2.2 : 0], ['blbRight', n > 1 ? 1.2 : 0.7], ['blbRoom', 1.1], ['blbDoor', 1.1]]); } };
{
  FIGHTS.bellboy = { name: 'The Bell Boy', field: 'harbourtown', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'bellboy', x: 460, y: FIGHT_Y }] }; if (typeof withParty === 'function') FIGHTS.bellboyAct = withParty(FIGHTS.bellboy, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  FIGHTS.bellboyPal = Object.assign({}, FIGHTS.bellboyAct || FIGHTS.bellboy, { enemies: [{ kind: 'bellboy', x: 446, y: 318 }, { kind: 'barber', x: 482, y: 262 }] });
  const alone = F => { const L = F.living('enemy').filter(e => !e.passive); return L.length === 1 && blbIs(L[0]) ? L[0] : null; }, blocked = b => b.grade === 'clean' || (b.key === 'dodge' && b.grade !== 'miss');
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); F.blb = F.units.some(blbIs) ? { call: null, who: null } : null; for (const u of F.units) if (blbIs(u)) { u.blbPuff = 0; u.blbSolo = 0; u.blbRun = 0; } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, id, tgt) {
    if (!F.blb || !actor) return fs0.apply(this, arguments); const m = MOVES[id];
    if (blbIs(actor)) { actor.blbPuff = 0; if (actor.blbSolo) actor.blbRun++; }
    if (actor.side === 'enemy' && F.blb.who && actor.id === F.blb.now) { const w = F.blb.who; F.blb.who = null; F.blb.now = null; if (!w.down && F.units.includes(w)) return fs0.call(this, F, actor, id, w); }
    if (actor.side === 'hero' && blbIs(tgt) && !tgt.blbPuff && !tgt.broken && !tgt.down && m && !m.all && !m.ally && !m.spread && id !== 'useItem') { const L = blbPals(F, tgt); if (L.length) { const p = L.reduce((b, e) => (Math.abs(e.y - tgt.y) < Math.abs(b.y - tgt.y) ? e : b)); tgt.blbPuff = 1; fightEmit(F, 'blbHide', { unit: tgt, behind: p }); return fs0.call(this, F, actor, id, p); } } return fs0.apply(this, arguments);
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const seen = b.blSeen, r = fr0(F, a, b); b.blSeen = !!b.grade; if (!F.blb || seen || !b.grade || a.id !== 'blbFront') return r; const h = b.struckU || b.tgt || a.target; if (blocked(b)) fightEmit(F, 'blbTk', { unit: a.actor, on: h }); else if (a.blCall != null && !h.down) { F.blb.call = a.blCall; F.blb.who = h; fightEmit(F, 'blbRing', { unit: a.actor, on: h, who: F.units.find(e => e.id === a.blCall) }); } return r; };
  const fn0 = fightNextTurn; fightNextTurn = function (F) {
    if (F.blb && F.blb.call != null) { const e = F.units.find(q => q.id === F.blb.call); F.blb.call = null; if (e && !e.down && !e.broken && !e.skip) { e.next = Math.min(e.next, (F.now || 0) + 1e-6); F.blb.now = e.id; } else F.blb.who = null; }
    if (F.blb) for (const u of F.units) if (blbIs(u) && u.blbSolo && u.blbRun >= BLB_RUN && !u.broken && !u.down) { u.blbRun = 0; u.spd = u.blbSpd; u.broken = true; u.skip = true; u.stance = null; u.stag = u.stagMax; fightEmit(F, 'blbSpent', { unit: u }); } return fn0.apply(this, arguments);
  };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); if (!F.blb || F.act) return r; const u = alone(F); if (u && !u.blbSolo && F.t > 0.5 && F.living('hero').length) { u.blbSolo = 1; u.blbSpd = u.spd; if (!u.broken) { u.spd *= BLB_SOLO; u.next = Math.min(u.next, (F.now || 0) + 100 / u.spd); } fightEmit(F, 'blbAlone', { unit: u }); } if (u && u.blbSolo && !u.broken && u.spd === u.blbSpd) { u.spd *= BLB_SOLO; } return r; };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'blbHide', name: 'Hides', icon: 'blbHide', short: "Aim at him and he runs behind a friend, who gets hit instead. Once a turn.", full: "The first time you aim at the Bell Boy he runs behind somebody else on his side, and they get hit instead. After that he's out of breath until his next turn, and you can hit him. Moves that hit every enemy still catch him." },
  { id: 'blbSolo', name: 'On His Own', icon: 'blbSolo', short: "Takes turns almost twice as fast. After 3 of them he's out of breath and Dazed.", full: "With nobody left to ring for, the Bell Boy does it all himself: his turns come almost twice as fast. The number is how many he has left before he's out of breath and Dazed." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function blbStatuses(F, u, add) { if (!F.blb || !blbIs(u) || u.down) return; if (u.blbSolo) { if (!u.broken) add('blbSolo', Math.max(1, BLB_RUN - u.blbRun)); } else if (!u.blbPuff && blbPals(F, u).length) add('blbHide', 1); }
