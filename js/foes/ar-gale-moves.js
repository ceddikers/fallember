'use strict';
// GALE, IN IRON BOOTS (Glass, round 1): moves, rule and mind (data and engine only). Body: ar-gale.js, what he does in the first half: ar-gale-fx.js, the boots off, the big move and after it: ar-gale-up.js, tells, shapes and sounds: ar-gale-hooks.js, portrait: ar-gale-face.js. The place: js/fields-arena-wind.js. Names start with gwk.
//
// THE RULE: WHAT HE KICKS STAYS IN THE AIR, over whoever it's for. When his heel comes down they come at you in the order and with the gaps he kicked them. The first one always lands GWK_GO after the heel.
//  - Block one clean and it goes back and cuts him (gwkHome). Send back every one of an attack and he's open (arOpen). A dodge is just as safe, but it only goes into the floor.
//  - Every other attack of his has the same idea in it: he comes down for as long as he went up, the boot hits on the third round, the big one lands after the gap between his two kicks.
//
//   gwkThree   Three Steps         three kicks, three crescents
//   gwkStairs  Up the Stairs       two low ones, he runs up them and comes down on one of you. That's the heel
//   gwkIron    Iron Down           the wind takes him up, the boots pull him down
//   gwkRound   All the Way Round   one long low kick, near to far
//   gwkHalf    THE BOOTS COME OFF  the half. From here on he never touches the floor: he stamps on the crescent he's standing on, and that's the sign
//   gwkNever   Never Lands         five
//   gwkBoot    Boot on a Chain     one of his boots by its chain, twice round and then it hits
//   gwkAll     One for All of You  a crescent as tall as the sky, kicked twice
//   gwkUp      ALL THE WAY UP      the big move
//
// a.sf.st says what the pictures need to know: { id, K: when he kicks, H: when the heel (or the stamp) comes down, T: when they hit, who, p: which part of the fight }. Its clock is the attack's own (arS)
// u.gwP: 0 in his boots, 1 out of them, 2 in them again, in the bowl
const GWK_GO = 0.8, GWK_SHIVER = 0.35, GWK_HOME = 0.36, GWK_X = 452;
const GWK_BT = {
  gwkThree: [[0.35, 0.8, 1.35], [0.35, 0.95, 1.4], [0.35, 0.8, 1.6]], gwkStairs: [[0.35, 0.85, 1.9], [0.35, 1.05, 2.05], [0.35, 0.8, 1.8]], gwkIron: [0.75, 0.95, 0.6], gwkRound: [[1.3, 1.8, 2.3], [1.3, 1.9, 2.4], [1.45, 1.9, 2.5]],
  gwkNever: [[0.35, 0.8, 1.25, 1.95, 2.4], [0.35, 0.8, 1.5, 1.95, 2.4], [0.35, 1.05, 1.5, 1.95, 2.65]], gwkBoot: [0.7, 0.9, 0.8], gwkAll: [0.85, 1.05, 0.95],
  gwkUp: [{ K: [1.4, 1.85, 2.3, 3.1, 3.55, 4.35, 4.8], g: 1.4 }, { K: [1.4, 1.85, 2.65, 3.1, 3.9, 4.35, 4.8], g: 1.5 }, { K: [1.4, 2.2, 2.65, 3.1, 3.55, 4.35, 4.8], g: 1.6 }],
};
// he leaves the floor at GWK_OFF, and comes down exactly as long as he went up
const GWK_OFF = 0.4, GWK_SPIN = 0.3, GWK_KICK = 0.7;
// THE BOOTS COME OFF. bend: down to the first buckle, b1 b2: the buckles, d1 d2: a boot hits the glass, go: the wind has him, open: the hole in the clouds, stand: on a crescent of his own, end
const GWK_HALF = { bend: 0.45, b1: 0.95, d1: 1.75, b2: 2.2, go: 2.75, d2: 2.95, open: 3.9, step: 5.0, stand: 5.35, end: 6.4 };
// ALL THE WAY UP. pull: everything loose goes up, stamp: up in the hole, chain: the chains go tight, tear: the boots come out of the floor, on: the first one's on his foot (the second one GWK_BT.gwkUp g later, and the hit comes g after that), end: from the last hit
const GWK_ULT = { pull: 0.3, stamp: 5.3, chain: 10.0, tear: 10.5, on: 11.4, end: 4.4 };
const gwkIs = u => !!u && u.kind === 'arGale', gwkOf = F => F && F.units.find(gwkIs);
// how hard: one for the whole turn, each of two or three, each of a quick row, the small ones of the big move, its last
const GWK_STR = { one: 1.19, few: 1.02, row: 0.81, up: 0.76, last: 1.24 };
// ---------------------------------------------------------------- the plans
const gwkSet = (F, a, L, st) => { L = L.filter(Boolean); const u = a.actor; sfkSet(F, a, [[0.4, 'idle', 0.3]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), p: u.gwP || 0 }, st) }); };
// the same gaps again, the first one GWK_GO after the heel
const gwkEcho = (K, H) => K.map(k => H + GWK_GO + k - K[0]), gwkC = (a, T, who, i, o) => sfkB(a, T, who, Object.assign({ wt: 10, str: GWK_STR.few, ranged: true, el: 'wind', gwC: i }, o));
function gwkThreePlan(F, a) { const K = jgBeat(F, a, GWK_BT.gwkThree), H = K[2] + 0.45, T = gwkEcho(K, H), W = jgWho(F, a, 3); gwkSet(F, a, T.map((t, i) => gwkC(a, t, W[i], i, { big: i > 1 })), { id: 'three', K, H }); }
function gwkStairsPlan(F, a) {
  const [k0, k1, H] = jgBeat(F, a, GWK_BT.gwkStairs), K = [k0, k1], T = gwkEcho(K, H), g = sfkOne(a), row = arLine(F).filter(h => h !== g), W = [0, 1].map(i => (row.length ? row[(i + (F.rng() < 0.5 ? 1 : 0)) % row.length] : g)); if (row.length > 1 && W[0] === W[1]) W[1] = row.find(h => h !== W[0]);
  gwkSet(F, a, [sfkB(a, H, g, { wt: 12, str: GWK_STR.few, ranged: true, big: true, gwB: 'heel' })].concat(T.map((t, i) => gwkC(a, t, W[i], i))), { id: 'stairs', K, H, g });
}
function gwkIronPlan(F, a) { const up = jgBeat(F, a, GWK_BT.gwkIron), g = sfkOne(a), T = GWK_OFF + 2 * up; gwkSet(F, a, [sfkB(a, T, g, { wt: 15, str: GWK_STR.one, ranged: true, big: true, gwB: 'iron' })], { id: 'iron', K: [], H: T, up, g }); }
function gwkRoundPlan(F, a) { const T = jgBeat(F, a, GWK_BT.gwkRound); gwkSet(F, a, arEach(F, a, T, true, i => ({ wt: 11, str: GWK_STR.few, ranged: true, el: 'wind', big: i > 1, gwB: 'round' })), { id: 'round', K: [], H: T[0], B: T }); }
function gwkNeverPlan(F, a) { const K = jgBeat(F, a, GWK_BT.gwkNever), H = K[4] + 0.45, T = gwkEcho(K, H), W = jgWho(F, a, 5); gwkSet(F, a, T.map((t, i) => gwkC(a, t, W[i], i, { wt: 8, str: GWK_STR.row, big: i > 3 })), { id: 'never', K, H }); }
function gwkBootPlan(F, a) { const r = jgBeat(F, a, GWK_BT.gwkBoot), g = sfkOne(a), T = GWK_SPIN + 3 * r; gwkSet(F, a, [sfkB(a, T, g, { wt: 17, str: GWK_STR.one, ranged: true, big: true, gwB: 'boot' })], { id: 'boot', K: [], H: T, r, g }); }
function gwkAllPlan(F, a) { const g = jgBeat(F, a, GWK_BT.gwkAll), K = [GWK_KICK, GWK_KICK + g]; gwkSet(F, a, rfeAll(F, a, K[1] + g, { wt: 13, str: GWK_STR.one * 0.98, el: 'wind', gwC: 0, gwA: true }), { id: 'all', K, H: K[1], g }); }
function gwkUpPlan(F, a) {
  const R = jgBeat(F, a, GWK_BT.gwkUp), U = GWK_ULT, T = gwkEcho(R.K, U.stamp), W = jgWho(F, a, 7), on2 = U.on + R.g, last = on2 + R.g;
  gwkSet(F, a, T.map((t, i) => gwkC(a, t, W[i], i, { wt: 8, str: GWK_STR.up })).concat(rfeAll(F, a, last, { wt: 18, str: GWK_STR.last, el: 'wind', gwB: 'last' })), { id: 'up', K: R.K, H: U.stamp, g: R.g, on2, last });
}
const gwkM = (name, plan, o) => Object.assign({ name, who: 'arGale', ranged: true, delay: 0.9, camTall: 270, holdPc: true, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
const gwkBare = (name, end, id) => ({ name, who: 'arGale', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: { id, K: [], T: [], who: [], p: u.gwP || 0 } }; }, lead: [], blows: [], tail: [], end });
// ---------------------------------------------------------------- one that's been blocked clean goes back the way it came
function gwkHome(F, u, a, b) {
  const h = b.tgt || a.target; if (!h || b.def.gwC == null) return; const D = b.def, all = !!D.gwA; if (all) { if (a.gwSent || !a.blows.every(q => !q.grade || arBlock(q))) return; if (a.blows.some(q => !q.grade)) return; a.gwSent = true; }
  fightEmit(F, 'gwkBack', { unit: u, i: D.gwC, at: b.L, d: GWK_HOME, from: h, id: a.id, all });
  se5Due(F, F.t + GWK_HOME, () => { if (u.down || F.over) return; const dmg = Math.max(1, Math.round(fightDamage(h, u, { str: all ? 1.3 : 0.55, wt: 6 }, { kind: 'attack' }, 1, F.K))), hp0 = u.hp; fightHurt(F, u, dmg); F.stats.dealt += Math.max(0, hp0 - u.hp); fightEmit(F, 'gwkCut', { unit: u, dmg, from: h, all }); if (!u.down) return; fightEmit(F, 'fell', { unit: u }); const A = F.act; if (A && A.actor === u && !F.over) { if (A.endT != null) A.endT = Math.min(A.endT, F.t + 0.35); } else if (!F.living('enemy').length) turnFell(F, u); });          // (his attack ends first, then he falls)
}
// ---------------------------------------------------------------- which part of the fight it is
function gwkPlace(F, u, p, quick) { if ((u.gwP || 0) === p) return; u.gwP = p; fightEmit(F, 'gwkPlace', { unit: u, p, quick: !!quick }); }
// ---------------------------------------------------------------- his mind: the rule first, by itself, and then with him in the middle of it
function gwkNext(F, u) {
  const m = u.mem, p = u.gwP || 0;
  if (!p) { m.gwN = (m.gwN || 0) + 1; if (m.gwN === 1) return sfkSay(u, 'gwkThree'); if (m.gwN === 2) return sfkSay(u, 'gwkStairs'); return sfkPick(F, u, [['gwkThree', 3], ['gwkStairs', 2.8], ['gwkIron', 2.4], ['gwkRound', 2.2]]); }
  if (p === 1) { if (!m.gwUp) { m.gwUp = true; return sfkSay(u, 'gwkNever'); } return sfkPick(F, u, [['gwkNever', 3], ['gwkBoot', 2.6], ['gwkAll', 2.6], ['gwkThree', 1.8]]); }
  return sfkPick(F, u, [['gwkNever', 2.6], ['gwkStairs', 2.4], ['gwkIron', 2.2], ['gwkAll', 2.2], ['gwkThree', 1.8]]);
}
{
  const load = () => {
    Object.assign(MOVES, {
      gwkThree: gwkM('Three Steps', gwkThreePlan, RFE_ROW), gwkStairs: gwkM('Up the Stairs', gwkStairsPlan, RFE_ROW), gwkIron: gwkM('Iron Down', gwkIronPlan, { end: 1.7 }), gwkRound: gwkM('All the Way Round', gwkRoundPlan, { spread: 'row', end: 1.3 }),
      gwkHalf: gwkBare('THE BOOTS COME OFF', GWK_HALF.end, 'half'), gwkNever: gwkM('Never Lands', gwkNeverPlan, RFE_ROW), gwkBoot: gwkM('Boot on a Chain', gwkBootPlan, { end: 1.9 }), gwkAll: gwkM('One for All of You', gwkAllPlan, Object.assign({}, RFE_ROW, { end: 1.6 })),
      gwkUp: gwkM('ALL THE WAY UP', gwkUpPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: GWK_ULT.end })),
    });
    const ALL = ['gwkThree', 'gwkStairs', 'gwkIron', 'gwkRound', 'gwkNever', 'gwkBoot', 'gwkAll', 'gwkUp'];
    arEnemy('arGale', {
      name: 'Gale, in Iron Boots', hp: 76000, str: 150, spd: 44, def: 26, res: 22, stagger: 92, weak: ['earth'], resist: ['wind'], x: GWK_X, half: 'gwkHalf', big: 'gwkUp', bigAt: 0.2, late: ['gwkNever', 'gwkBoot', 'gwkAll', 'gwkUp'],
      moves: ALL, drill: ALL, say: 'What he kicks stays in the air. When his heel comes down, they all come at you with the same gaps he kicked them. Block one clean and it goes back and cuts him.',
      ai: gwkNext, set: (F, u) => { u.mem.gwN = 2; u.mem.gwUp = true; }, setHalf: (F, u, quick) => { if (quick) gwkPlace(F, u, 1, true); },
      hit: (F, u, a, b) => {
        if (arBlock(b)) gwkHome(F, u, a, b);
        // (nobody left standing before his heel came down: he stays up there, and it's over)
        if (a.id === 'gwkUp' && b.def.gwB !== 'last' && !F.living('hero').length) se5Due(F, F.t + 0.05, () => { if (F.act === a && a.endT != null) a.endT = Math.min(a.endT, F.t + 1.3); });
      },
      end: (F, u, a) => { if (!/^gwk/.test(a.id)) return; if (a.id === 'gwkHalf') gwkPlace(F, u, 1); if (a.id === 'gwkUp' && a.blows.some(b => b.def.gwB === 'last' && b.grade)) gwkPlace(F, u, 2); const C = a.blows.filter(b => b.def.gwC != null); if (C.length && !u.broken && C.every(arBlock)) arOpen(F, u, 'back'); },
      stat: (F, u, add) => { if (u.gwP === 1) add('gwkBare'); },
      // (what they send back can't end it while there's more on its way: only the last one can)
      floor: (F, u) => { const a = F.act; return a && a.actor === u && a.blows && a.blows.some(b => !b.grade) ? 1 : null; },
      auto: (F, u, id, m, t) => { const f = u ? Math.max(0, t.hp - arFloor(F, t)) / t.hpMax : 1; return m && m.ult && f < 0.05 ? -30 : 0; },
      kit: { pickY: 40, bossy: true },
    });
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = gwkOf(F); if (u) u.gwP = 0; return F; };
    KITS.arGale.arCard = 'low';
    arFights('arGale', 'arwind');
    sfkGloss([{ id: 'gwkBare', name: 'Boots Off', icon: 'gwkBare', short: 'He doesn\'t land any more. When he stamps on the wind, they come.', full: 'Without his iron boots he never touches the floor, so there\'s no heel to wait for. He stands on a crescent. When he stamps on it and it breaks, everything he kicked comes at you, with the same gaps as always.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
