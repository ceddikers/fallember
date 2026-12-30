'use strict';
// NADIR, WHO CHAINED THE MOON (Glass, round 4): moves, rule and mind (data and engine only). Body: ar-nadir.js, the first half: ar-nadir-fx.js, the second half: ar-nadir-up.js, the big move: ar-nadir-big.js, tells, shapes and sounds: ar-nadir-hooks.js, portrait: ar-nadir-face.js. The place: js/fields-arena-moon.js. Names start with nad.
//
// THE RULE: DOWN IS WHEREVER THE WEIGHT HANGS. When it swings, everything falls that way NAD_FALL seconds later, and so do you. Press when you land.
//  - Every one of you has a piece of floor overhead, and how far it is says how soon you land (NAD_T: the fall itself, by level). It's there to see all the time, before the weight swings too.
//  - Any clean press counts (arClean): it means you came down on your feet.
//  - A whole attack clean breaks a link (u.nadL, 4 to begin with). When the last one's gone the moon pulls Nadir off the floor: open (arOpen). Then there are four again.
//
//   nadUp      Upside Down         the weight goes straight up, and you all fall up, the closest first
//   nadAt      Falls at You        Nadir's own down goes sideways: feet first at one of you, from close up or from the far piece
//   nadStones  Loose Stones        pieces go up. The weight drops, and they come down, the lowest first
//   nadSwing   Swings the Weight   round and round, near to far, and everything loose behind it
//   nadHeavy   Heavy               the weight comes down on your shadow. Then it's lifted, and you go up and come down
//   nadHalf    NO MORE FLOOR       the half
//   nadSide    Sideways            the weight swings left, and you land on pieces standing on edge
//   nadDrop    Drops You           out of the bottom of the picture and in at the top
//   nadTwo     Two Downs           one of you falls up, one falls sideways
//   nadMoon    THE MOON            the big move
//
// a.sf.st says what the pictures need to know: { id, T: when they hit, who, p: which part of the fight, S: when the weight swings, D: when everything falls, lv: how far for each, .. }. Its clock is the attack's own (arS)
// u.nadP: 0 the floor, 1 the floor in pieces under a moon as big as the sky, 2 no moon · u.nadL links left · u.nadUp, u.nadSd: how far the piece overhead and the piece on the left are, one for every place in the row
const NAD_FALL = 0.9, NAD_T = [0.6, 1.1, 1.6, 1.9], NAD_TS = [0.5, 1.1, 1.7, 2.0], NAD_X = 456;
// how far somebody's come after t seconds of falling, in pixels. The same for everybody and every way down
const nadG = t => (t <= 0 ? 0 : 80 * Math.pow(t, 1.25));
const NAD_BT = {
  nadAt: [1.3, 1.8], nadStones: [[1.5, 1.95, 2.4, 2.85], [1.5, 1.95, 2.7, 3.15], [1.5, 2.25, 2.7, 3.15]], nadSwing: [[1.3, 1.8, 2.3], [1.3, 1.8, 2.6]], nadHeavy: [2.0, 2.4], nadDrop: [2.4, 2.9], nadTwo: [2.3, 2.6],
  nadMoon: [[5.2, 5.8, 6.25], [5.2, 5.65, 6.25]],
};
// (when the weight swings, counted from the start of the attack. For the ones that make somebody fall, the times in the plan are counted from here)
const NAD_S = { up: 0.35, at: 0.35, far: 0.55, stones: 0.6, side: 0.35, drop: 0.25, two: 0.35 };
// NO MORE FLOOR. grab: both hands on the chain, pull, come: the moon's on its way, crack: the floor goes, fill: it's as big as the sky, eye: the feather, end
const NAD_HALF = { grab: 0.5, pull: 1.15, come: 1.5, crack: 2.5, fill: 3.5, eye: 4.1, end: 6.2 };
// THE MOON. wind: the chain goes round one fist, burn: its underside's on fire, S: the weight points straight up, D: you leave the floor, L: you land on it (one after the other), quiet, open: the fist, home: you're falling home, feet: all three on their feet, look: up, last: it's here, end: from there on
const NAD_ULT = { wind: 0.9, burn: 3.4, S: 6.6, D: 7.5, L: [8.0, 8.5, 9.3], quiet: 9.8, open: 10.7, home: 11.5, feet: 12.6, look: 12.9, last: 14.2, end: 4.4 };
const nadIs = u => !!u && u.kind === 'arNadir', nadOf = F => F && F.units.find(nadIs);
// which place in the row (0 on the left): what's overhead belongs to the place and not to who's in it
const nadLane = h => (h.x < 236 ? 0 : h.x < 288 ? 1 : 2);
// how hard: one for the whole turn, each of two or three, each of a quick row, the small ones of the big move, its last
const NAD_STR = { one: 1.35, few: 1.12, row: 0.91, up: 0.87, last: 1.42 };
// ---------------------------------------------------------------- the plans
const nadSet = (F, a, L, st) => { L = L.filter(Boolean); const u = a.actor; sfkSet(F, a, [[0.4, 'idle', 0.3]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), p: u.nadP || 0, S: null, D: null, up: (u.nadUp || []).slice(), sd: (u.nadSd || []).slice() }, st) }); };
const nadB = (a, T, who, i, o) => sfkB(a, T, who, Object.assign({ wt: 11, str: NAD_STR.few, ranged: true, naI: i }, o));
// (the far one is one of two distances. A test can ask for one of them: F.jgBeat)
const nadFar = (F, L) => (F.jgBeat == null ? L : L.map(k => (k > 1 ? 2 + (F.jgBeat % 2) : k)));
function nadUpPlan(F, a) {
  const u = a.actor, S = NAD_S.up, D = S + NAD_FALL, L = u.nadUp = nadFar(F, u.nadUp), H = F.living('hero').slice().sort((p, q) => L[nadLane(p)] - L[nadLane(q)]);
  nadSet(F, a, H.map((h, i) => nadB(a, D + NAD_T[L[nadLane(h)]], h, i, { big: i === H.length - 1, naL: true })), { id: 'up', S, D });
}
function nadAtPlan(F, a) { const T = jgBeat(F, a, NAD_BT.nadAt), far = T > 1.5, S = far ? NAD_S.far : NAD_S.at, g = sfkOne(a); nadSet(F, a, [nadB(a, S + T, g, 0, { wt: 16, str: NAD_STR.one, big: true })], { id: 'at', g, far, S, D: S + NAD_FALL }); }
function nadStonesPlan(F, a) { const T = jgBeat(F, a, NAD_BT.nadStones), S = NAD_S.stones, W = jgWho(F, a, 4); nadSet(F, a, T.map((t, i) => nadB(a, S + t, W[i], i, { wt: 9, str: NAD_STR.row, big: i > 2, el: 'earth' })), { id: 'stones', S, D: S + NAD_FALL }); }
function nadSwingPlan(F, a) { const T = jgBeat(F, a, NAD_BT.nadSwing); nadSet(F, a, arEach(F, a, T, true, i => ({ wt: 13, str: NAD_STR.few, ranged: true, naI: i, big: i > 1 })), { id: 'swing', B: T }); }
function nadHeavyPlan(F, a) { const t = jgBeat(F, a, NAD_BT.nadHeavy), g = sfkOne(a); nadSet(F, a, [nadB(a, 1.1, g, 0, { wt: 16 }), nadB(a, t, g, 1, { big: true, naL: true })], { id: 'heavy', g, S: 0.2, D: 1.1, high: t > 2.2, go: 1.36 }); }
function nadSidePlan(F, a) {
  const u = a.actor, S = NAD_S.side, D = S + NAD_FALL, L = u.nadSd = nadFar(F, u.nadSd), H = F.living('hero').slice().sort((p, q) => L[nadLane(p)] - L[nadLane(q)]);
  nadSet(F, a, H.map((h, i) => nadB(a, D + NAD_TS[L[nadLane(h)]], h, i, { big: i === H.length - 1, naL: true })), { id: 'side', S, D });
}
function nadDropPlan(F, a) { const T = jgBeat(F, a, NAD_BT.nadDrop), S = NAD_S.drop, g = sfkOne(a); nadSet(F, a, [nadB(a, S + T, g, 0, { wt: 18, str: NAD_STR.one * 1.02, big: true, naL: true })], { id: 'drop', g, S, D: S + NAD_FALL }); }
function nadTwoPlan(F, a) {
  const T = jgBeat(F, a, NAD_BT.nadTwo), S = NAD_S.two, D = S + NAD_FALL, W = jgWho(F, a, 2); if (W[0] === W[1]) { const o = F.living('hero').find(h => h !== W[0]); if (o) W[1] = o; }
  // (somebody alone falls up, and then sideways)
  nadSet(F, a, [nadB(a, S + 1.6, W[0], 0, { wt: 13, naL: true }), nadB(a, S + T, W[1], 1, { wt: 13, big: true, naL: true })], { id: 'two', S, D, one: W[0] === W[1] });
}
function nadMoonPlan(F, a) {
  const T = jgBeat(F, a, NAD_BT.nadMoon), W = jgWho(F, a, 3), U = NAD_ULT; if (W[0] === W[1] && W[1] === W[2]) { const o = F.living('hero').filter(h => h !== W[0]); if (o.length) W[1] = o[Math.floor(F.rng() * o.length)]; } const H = foeWild(F.living('hero').slice(), 0, F.rng), R = F.living('hero').slice(), P = []; void H; while (R.length) P.push(R.splice(Math.floor(F.rng() * R.length), 1)[0]);
  const at = P.length > 2 ? U.L : P.length > 1 ? [U.L[0], U.L[2]] : [U.L[1]];
  nadSet(F, a, T.map((t, i) => nadB(a, t, W[i], i, { wt: 9, str: NAD_STR.up, el: 'earth' })).concat(P.map((h, i) => nadB(a, at[i], h, 3 + i, { wt: 9, str: NAD_STR.up, naL: true }))).concat(rfeAll(F, a, U.last, { wt: 20, str: NAD_STR.last, naZ: true })), { id: 'moon', S: U.S, D: U.D, land: P, at });
}
const nadM = (name, plan, o) => Object.assign({ name, who: 'arNadir', ranged: true, delay: 0.9, camTall: 270, holdPc: true, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.7 }, o);
const nadBare = (name, end, id) => ({ name, who: 'arNadir', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: { id, T: [], who: [], p: u.nadP || 0, S: null, D: null, up: (u.nadUp || []).slice(), sd: (u.nadSd || []).slice() } }; }, lead: [], blows: [], tail: [], end });
// ---------------------------------------------------------------- the pieces: new distances, never the same ones twice running. k: 'nadUp' (overhead) or 'nadSd' (on the left)
function nadDeal(F, u, k) { const old = (u[k] || []).join(); let L; for (let n = 0; n < 12; n++) { const f = F.rng() < 0.5 ? 2 : 3, R = [0, 1, f]; L = []; while (R.length) L.push(R.splice(Math.floor(F.rng() * R.length), 1)[0]); if (L.join() !== old) break; } u[k] = L; fightEmit(F, 'nadDeal', { unit: u, k }); }
function nadPlace(F, u, p, quick) { if ((u.nadP || 0) === p) return; u.nadP = p; u.nadL = 4; fightEmit(F, 'nadPlace', { unit: u, p, quick: !!quick }); }
// a link goes. At the last one the moon jerks up, and Nadir with it
function nadLink(F, u, a) { if (!arCan(u) || u.broken) return; u.nadL = Math.max(0, (u.nadL ?? 4) - 1); fightEmit(F, 'nadLink', { unit: u, left: u.nadL, id: a.id }); if (!u.nadL) arOpen(F, u, 'link'); }
// ---------------------------------------------------------------- the mind: the rule first, by itself
function nadNext(F, u) {
  const m = u.mem, p = u.nadP || 0;
  if (p === 1) { m.naU = (m.naU || 0) + 1; if (m.naU === 1) return sfkSay(u, 'nadSide'); if (m.naU === 2) return sfkSay(u, 'nadDrop'); return sfkPick(F, u, [['nadSide', 2.7], ['nadDrop', 2.4], ['nadTwo', 2.8], ['nadStones', 1.5], ['nadAt', 1.2]]); }
  m.naN = (m.naN || 0) + 1; if (m.naN === 1) return sfkSay(u, 'nadUp'); if (m.naN === 2) return sfkSay(u, 'nadAt');
  return sfkPick(F, u, [['nadUp', 3], ['nadAt', 2.3], ['nadStones', 2.4], ['nadSwing', 2.2], ['nadHeavy', 2.4]]);
}
{
  const load = () => {
    Object.assign(MOVES, {
      nadUp: nadM('Upside Down', nadUpPlan, Object.assign({}, RFE_ROW, { end: 2.1 })), nadAt: nadM('Falls at You', nadAtPlan, { end: 1.9 }), nadStones: nadM('Loose Stones', nadStonesPlan, Object.assign({}, RFE_ROW, { end: 1.3 })), nadSwing: nadM('Swings the Weight', nadSwingPlan, { spread: 'row', end: 1.6 }), nadHeavy: nadM('Heavy', nadHeavyPlan, { end: 1.6 }),
      nadHalf: nadBare('NO MORE FLOOR', NAD_HALF.end, 'half'), nadSide: nadM('Sideways', nadSidePlan, Object.assign({}, RFE_ROW, { end: 2.1 })), nadDrop: nadM('Drops You', nadDropPlan, { end: 1.6 }), nadTwo: nadM('Two Downs', nadTwoPlan, Object.assign({}, RFE_ROW, { end: 2.1 })),
      nadMoon: nadM('THE MOON', nadMoonPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: NAD_ULT.end })),
    });
    const ALL = ['nadUp', 'nadAt', 'nadStones', 'nadSwing', 'nadHeavy', 'nadSide', 'nadDrop', 'nadTwo', 'nadMoon'];
    arEnemy('arNadir', {
      name: 'Nadir, Who Chained the Moon', hp: 88000, str: 130, spd: 40, def: 26, res: 28, stagger: 92, weak: ['light'], resist: ['earth'], x: NAD_X, row: true, half: 'nadHalf', big: 'nadMoon', bigAt: 0.2, late: ['nadSide', 'nadDrop', 'nadTwo', 'nadMoon'],
      moves: ALL, drill: ALL, say: 'The weight shows which way is down. When it swings, everything falls that way 0.9 seconds later, the fighters too. Press when the fighter lands. The closer the floor, the sooner the landing. Each whole attack blocked or dodged clean breaks a link of the chain. With all four broken, Nadir is Open.',
      ai: nadNext, set: (F, u) => { u.mem.naN = 2; }, setHalf: (F, u, quick) => { if (quick) nadPlace(F, u, 1, true); },
      hit: (F, u, a, b) => {
        // (the moon's in pieces, whoever's still standing. If it's Nadir who isn't, nothing's called at the end of the move)
        if (b.def.naZ && !a.sf.st.broke) { a.sf.st.broke = true; se5Due(F, b.L + 2.3, () => { a.sf.st.was = u.nadL; nadPlace(F, u, 2); }); }
        // (nobody left standing before the moon's down: it doesn't come, and it's over)
        if (a.id === 'nadMoon' && !b.def.naZ && !F.living('hero').length) a.sf.st.stop = b.L - a.t0 < NAD_ULT.S ? NAD_ULT.S - 0.06 : NAD_ULT.quiet - 0.2; if (a.id === 'nadMoon' && !b.def.naZ && !F.living('hero').length) se5Due(F, F.t + 0.05, () => { if (F.act === a && a.endT != null) a.endT = Math.min(a.endT, F.t + 1.4); });
      },
      end: (F, u, a, r) => {
        if (!/^nad/.test(a.id)) return; if (a.id === 'nadHalf') { nadPlace(F, u, 1); return; } const all = r.n && r.all && !u.down;
        // (with the moon gone there are four new links. If the whole of it was clean, one of those is broken already. If there was only one left, that was the last)
        if (a.id === 'nadMoon' && a.blows.some(b => b.def.naZ && b.grade)) { const was = a.sf.st.was ?? u.nadL; nadPlace(F, u, 2); if (all && was === 1) u.nadL = 1; }
        if (all) nadLink(F, u, a); if (a.id === 'nadMoon') return;
        if (a.id === 'nadUp' || a.id === 'nadTwo') nadDeal(F, u, 'nadUp'); if (a.id === 'nadSide' || a.id === 'nadTwo') nadDeal(F, u, 'nadSd');
      },
      shut: (F, u) => { u.nadL = 4; fightEmit(F, 'nadChain', { unit: u }); },
      stat: (F, u, add) => add('nadLinks', u.nadL ?? 4),
      auto: (F, u, id, m, t) => { const f = u ? Math.max(0, t.hp - arFloor(F, t)) / t.hpMax : 1; if (m && m.ult && f < 0.05) return -30; return m && m.ult && u && !u.arOpen && u.nadL === 1 ? -6 : 0; },
      kit: { pickY: 44, bossy: true },
    });
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = nadOf(F); if (u) { u.nadP = 0; u.nadL = 4; u.nadUp = [2, 0, 1]; u.nadSd = [0, 2, 1]; } return F; };
    KITS.arNadir.arCard = 'low'; KITS.arNadir.arDef = def => { def.arRow = true; };
    arFights('arNadir', 'armoon');
    sfkGloss([
      { id: 'nadLinks', name: 'The Chain', icon: 'nadLinks', short: 'Links left in the chain. Block or dodge a whole attack clean to break one.', full: 'How many links are left between Nadir and the moon. Blocking or dodging every hit of an attack clean breaks a link. When the last link breaks, Nadir is Open, and then there are four again.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
