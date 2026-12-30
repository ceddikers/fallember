'use strict';
// WHAT CAUGHT THE HILLS (docs/plan/87-arena-stone-fire-sky.md 3.5, the last fight of Sky, new): moves, rule and mind (data and engine only). Place: js/fields-arena-web.js. Body: ar-spider.js, effects: ar-spider-fx.js, the scenes: ar-spider-up.js, tells and sounds: ar-spider-hooks.js. Names start with wv.
//
// The chains on the hanging hills all go up into one web, and there's an iron spider on it. You're on one of the hills it's caught.
//
// THE RULE: WATCH YOUR OWN CHAIN. It can't see you. It plucks a chain, and the shake runs down it as a bright bump to whoever stands at the end. That always takes WV_RUN seconds.
//  - every clean one runs back up and knocks one of its eight feet off the web. With WV_OFF of them off it falls to where you can reach it, and it's open;
//  - until then it's out of reach: swords only get to the leg it has on your hill, and do half;
//  - the first shake of the fight runs into the broken wall, where nobody stands.
//
//   wvPluck   Pluck               one of you, one heavy shake
//   wvChord   Chord               a shake for each of you, in the order it plucked them
//   wvFeel    Feeler              a leg comes down along somebody's chain, feels about, and stabs
//   wvHot     Hot Chain           a loop of glowing chain round one of you, and then it hauls it tight. Burns if it gets through
//   wvHill    Swung Hill          a small hill on its chain: through one end of the row, round, and back through the other
//   wvEight   All Eight           it lets go of everything and drops. Everybody, one press
//   wvUnder   From Underneath     (second half: you're standing on the web) the chain bends up under your feet, and WV_BEND later a leg comes through
//   wvRound   Round the Outside   (second half) five shakes, from wherever it is by then
//   wvCome    It Comes to You     (second half) down one chain from a long way off, and then both front legs
//   wvCut, wvUlt: it takes your hill off its chains, and it lets go of everything it's ever caught
//
// a.sf.wv says what the pictures need to know: { id, T, who, ... }. Its clock is the attack's own (jgClock), so a blocked hit's stop holds everything
const WV_X = 442, WV_RUN = 1.2, WV_OFF = 6, WV_BEND = 0.5, WV_WALL = 1.45;
const WV_BT = {
  wvPluck: [1.8, 2.15, 2.5], wvChord: [[1.7, 2.3, 2.8], [1.7, 2.2, 3.0], [2.0, 2.5, 3.1]], wvFeel: [1.25, 1.6, 1.95], wvHot: [[1.5, 2.1], [1.5, 2.45], [1.85, 2.4]], wvHill: [[2.0, 3.1], [2.0, 3.45], [2.35, 3.45]], wvEight: [2.2, 2.6],
  wvUnder: [[1.4, 2.0, 2.6], [1.4, 2.3, 2.85], [1.75, 2.3, 2.9]], wvRound: [[1.6, 2.1, 2.55, 3.3, 3.8], [1.6, 2.1, 2.9, 3.4, 3.85], [1.9, 2.35, 2.8, 3.3, 4.0]], wvCome: [[1.8, 2.25], [1.8, 2.6], [2.15, 2.6]],
};
// when things happen in its two scenes. cut: a chain comes off its ring, go: your hill starts to go up, web: it's in sight, hit: it breaks on it, land: you're on the chains
const WV_CUT = { down: 0.75, cut: [1.15, 1.7, 2.25], go: 2.45, web: 3.7, hit: 4.75, land: 5.35, end: 6.7 };
// far: hills cut loose a long way off, and when you hear them. T: whips (cut WV_RUN before), hills (a shake WV_RUN before), your three chains (the same), and it lands on you. up: the web's gone, catch: a chain has you, on: you're on another hill
const WV_ULT = { far: [[0.9, 2.1], [2.0, 2.7], [3.1, 3.3]], T: [5.2, 6.0, 7.1, 8.3, 8.9, 11.0, 11.6, 12.2, 13.8], gone: 9.3, fall: 12.35, catch: 14.35, on: 15.9 };
const wvOf = F => F && F.units.find(u => u.kind === 'arSpider');
const wvSet = (F, a, L, wv, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, wv: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt) }, wv) }, o));
const wvMix = (F, L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
// the first one of the fight: the chain on the broken wall goes first, and yours after it
function wvPluckPlan(F, a) { const u = a.actor, one = !u.mem.wvSeen, T = jgBeat(F, a, WV_BT.wvPluck) + (one ? WV_WALL : 0); u.mem.wvSeen = true; wvSet(F, a, [sfkB(a, T, sfkOne(a), { wt: 11, str: 1.06, big: true, ranged: true, wvK: true })], { id: 'pluck', wall: one ? T - WV_WALL : null }); }
function wvChordPlan(F, a) { const T = jgBeat(F, a, WV_BT.wvChord), W = wvMix(F, arLine(F)); wvSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: 9, str: 0.9, ranged: true, wvK: true })), { id: 'chord' }); }
function wvFeelPlan(F, a) { const T = jgBeat(F, a, WV_BT.wvFeel); wvSet(F, a, [sfkB(a, T, sfkOne(a), { wt: 10, str: 1.06, big: true, ranged: true })], { id: 'feel' }); }
function wvHotPlan(F, a) { const g = sfkOne(a), T = jgBeat(F, a, WV_BT.wvHot); wvSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 10, str: i ? 0.96 : 0.82, big: !!i, ranged: true, el: 'fire', inflict: { id: 'burn', n: 2 } })), { id: 'hot' }); }
function wvHillPlan(F, a) { const T = jgBeat(F, a, WV_BT.wvHill), Q = arLine(F), l = F.rng() < 0.5, W = l ? [Q[0], Q[Q.length - 1]] : [Q[Q.length - 1], Q[0]]; wvSet(F, a, (Q.length > 1 ? W : [Q[0]]).map((h, i) => sfkB(a, T[i], h, { wt: 13, str: 0.96, big: true, ranged: true })), { id: 'hill', first: l ? -1 : 1, T2: T[1] }); }
function wvEightPlan(F, a) { const T = jgBeat(F, a, WV_BT.wvEight); wvSet(F, a, rfeAll(F, a, T, { wt: 14, str: 1.06 }), { id: 'eight' }); }
function wvUnderPlan(F, a) { const T = jgBeat(F, a, WV_BT.wvUnder), W = jgWho(F, a, 3); wvSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: 10, str: i === 2 ? 0.94 : 0.84, big: i === 2, ranged: true })), { id: 'under' }); }
function wvRoundPlan(F, a) { const T = jgBeat(F, a, WV_BT.wvRound), W = jgWho(F, a, 5); wvSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: 8, str: i === 4 ? 0.86 : 0.7, big: i === 4, ranged: true, wvK: true })), { id: 'round' }); }
function wvComePlan(F, a) { const g = sfkOne(a), T = jgBeat(F, a, WV_BT.wvCome); wvSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 12, str: i ? 0.98 : 0.9, big: !!i, ranged: true })), { id: 'come' }); }
function wvUltPlan(F, a) {
  const T = WV_ULT.T, W = jgWho(F, a, 5), E = wvMix(F, arLine(F)), n = F.living('hero').length, B = W.map((h, i) => sfkB(a, T[i], h, { wt: 9 + (i > 1 ? 2 : 0), str: i > 1 ? 0.72 : 0.66, big: i === 4, ranged: true, wvU: i }));
  E.forEach((h, i) => B.push(sfkB(a, T[5 + i], h, { wt: 10, str: 0.78, ranged: true, wvU: 5 + i }))); void n;
  wvSet(F, a, B.concat(rfeAll(F, a, T[8], { wt: 18, str: 1.08, wvZ: true })), { id: 'ult', J: WV_ULT });
}
const wvM = (name, plan, o) => Object.assign({ name, who: 'arSpider', ranged: true, delay: 0.95, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.3 }, o);
// ---------------------------------------------------------------- its feet
// n more of them off the web (b: the block that did it). Told to the pictures, one at a time
function wvKnock(F, u, b) { const n = u.wvOff || 0; if (n >= WV_OFF || u.wvDown) return; u.wvOff = n + 1; fightEmit(F, 'wvFoot', { unit: u, n: u.wvOff, blow: b }); }
function wvFalls(F, u) { if (u.wvDown || (u.wvOff || 0) < WV_OFF || !arCan(u)) return; u.wvDown = true; u.arHigh = false; arOpen(F, u, 'fall'); fightEmit(F, 'wvFall', { unit: u }); }
function wvBack(F, u) { u.wvOff = 0; u.wvDown = false; u.arHigh = true; }
// which of the three places the fight's in: your hill, the web, and another hill
function wvPlace(F, u, n, quick) { if ((u.wvAt || 0) === n) return; u.wvAt = n; fightEmit(F, 'wvPlace', { unit: u, n, quick: !!quick }); }
{
  const load = () => {
    const bare = (name, end, id, o) => Object.assign({ name, who: 'arSpider', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, wv: { id, T: [], who: [] } }; }, lead: [], blows: [], tail: [], end }, o);
    Object.assign(MOVES, {
      wvCut: bare('IT CUTS YOU LOOSE', WV_CUT.end, 'cut'),
      wvPluck: wvM('Pluck', wvPluckPlan), wvChord: wvM('Chord', wvChordPlan, Object.assign({}, RFE_ROW, { end: 1.4 })), wvFeel: wvM('Feeler', wvFeelPlan), wvHot: wvM('Hot Chain', wvHotPlan, { end: 1.4 }), wvHill: wvM('Swung Hill', wvHillPlan, { spread: 'row', end: 1.5 }), wvEight: wvM('All Eight', wvEightPlan, { spread: 'row', end: 1.9 }),
      wvUnder: wvM('From Underneath', wvUnderPlan, Object.assign({}, RFE_ROW, { end: 1.5 })), wvRound: wvM('Round the Outside', wvRoundPlan, Object.assign({}, RFE_ROW, { end: 1.5 })), wvCome: wvM('It Comes to You', wvComePlan, { end: 1.6 }), wvUlt: wvM('ALL OF IT, LOOSE', wvUltPlan, Object.assign({}, RFE_ROW, { delay: 1.1, end: 3.6 })),
    });
    const HILL = [['wvPluck', 3], ['wvChord', 3.4], ['wvFeel', 2.2], ['wvHot', 2.6], ['wvHill', 2.8], ['wvEight', 2.2]], WEB = [['wvPluck', 1.2], ['wvChord', 2], ['wvHot', 1.4], ['wvUnder', 3.2], ['wvRound', 3.2], ['wvCome', 3]];
    const ALL = ['wvPluck', 'wvChord', 'wvFeel', 'wvHot', 'wvHill', 'wvEight', 'wvUnder', 'wvRound', 'wvCome', 'wvUlt'];
    arEnemy('arSpider', {
      name: 'What Caught the Hills', hp: 130000, str: 110, spd: 42, def: 26, res: 24, stagger: 100, weak: ['fire', 'storm'], resist: ['wind', 'dark'], x: WV_X, y: 0, row: true, half: 'wvCut', big: 'wvUlt', late: ['wvUnder', 'wvRound', 'wvCome'], moves: ALL, drill: ALL,
      say: 'Watch the target\'s chain, not the spider. A shake blocked or dodged clean knocks one of its feet off the web. With six off, it falls.',
      ai: (F, u) => (!u.mem.wvSeen && !u.wvAt ? sfkSay(u, 'wvPluck') : sfkPick(F, u, u.wvAt === 1 ? WEB : HILL)),
      setHalf: (F, u, quick) => { if (quick) { wvBack(F, u); wvPlace(F, u, 1, true); } },
      start: (F, u, a) => {
        if (u.wvDown || a.id === 'wvCut') { wvBack(F, u); fightEmit(F, 'wvClimb', { unit: u, half: a.id === 'wvCut' }); } if (!u.wvDown) u.arHigh = true;
        if (a.id === 'wvCut') se5Due(F, a.t0 + WV_CUT.hit, () => wvPlace(F, u, 1)); if (a.id === 'wvUlt') { const go = at => se5Due(F, at, () => { const T = a.t0 + WV_ULT.catch + (a.tailLate || 0); if (F.t < T - 1e-6) go(T); else wvPlace(F, u, 2); }); go(a.t0 + WV_ULT.catch); }          // (a counter holds everything up a moment)
      },
      hit: (F, u, a, b) => { if (arClean(b)) wvKnock(F, u, b); },
      end: (F, u) => wvFalls(F, u),
      stat: (F, u, add) => { if (!u.arOpen) add('wvFeet', 8 - (u.wvOff || 0)); },
      auto: (F, u, id, m) => (m && m.ult && u.arHigh && !u.arOpen && (u.wvOff || 0) >= 3 ? -5 : 0),
    });
    KITS.arSpider.arCard = 'low'; arFights('arSpider', 'arweb');
    sfkGloss([{ id: 'wvFeet', name: 'Feet', icon: 'wvFeet', short: 'How many feet it still has on the web. It falls when six of them are off.', full: 'How many feet it still has on the web. Every hit blocked or dodged clean knocks one foot off. With six feet off it falls, every fighter can reach it, and it is Open.' }]);
    const ms0 = makeFight; makeFight = function () { const F = ms0.apply(this, arguments), u = wvOf(F); if (u && !u.wvDown) u.arHigh = true; return F; };          // (up there from the start, before anybody has had a turn)
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
