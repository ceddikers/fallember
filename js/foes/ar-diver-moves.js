'use strict';
// THE DIVER, ALL THE WAY DOWN (docs/plan/88-arena-salt-glass-last.md 4.1, Salt, round 1): moves, rule and mind (data and engine only). The place: js/fields-arena-trench.js. Him: ar-diver.js, the hoses and what he does with them: ar-diver-fx.js, the second half and the trip up: ar-diver-up.js, tells and sounds: ar-diver-hooks.js. Names start with awd (dvr is the Diver of the Torn Edge).
//
// A trench with no bottom, a ship's mast standing up out of the dark, and an iron suit as big as a wagon going round it on the end of a hose.
//
// THE RULE: THE HOSE WINDS ROUND THE MAST, like a ball on a rope. However many turns are on it when he sets off, that's how long he takes to get to you: 2.4 s with none, 1.95 with one, 1.5 with two (AWD_T). That never changes.
//  - u.awW is how much is on it (minus: the other way round), u.awD which way he goes (1: he comes from behind you, -1: from in front). Only Swung and Twice Round wind it;
//  - when it's all wound up (the third turn) he hits the mast. One turn is knocked loose, he's open, and from then on he goes the other way. So it comes off again and he takes longer every time, and after that it winds up the other way round;
//  - his first turn: he goes right round and touches nobody, so there's one you can count along with;
//  - his second half: THERE'S NOBODY IN IT. Three hoses now, with two turns, one and none on the mast. The short one has an arm (1.5 s), the middle one the other arm (1.95), the long one the rest of the suit with the lights in it (2.4). Block a whole All Three clean and they tangle, and it's open.
//
//   awdFirst  Once Round            right round, at nobody
//   awdSwing  Swung                 out behind the mast, and round
//   awdTwice  Twice Round           and round again: a turn shorter while it winds up, a turn longer while it comes off
//   awdDrop   Dropped               hauled up out of sight, and all of that iron, feet first
//   awdDrag   Dragged               along the floor on his back, chains after him
//   awdLamps  Lamps                 three beams that close like scissors
//   awdPress  Pressure              a claw shuts round one of you
//   awdNobody THERE'S NOBODY IN IT  the half · awdThree All Three · awdAgain Round Again · awdHelm Helmet (second half) · awdReel REELED IN
//
// a.sf.aw says what the pictures need: { id, T: when each hit lands, who }, and for the swings S: [{ T, n: turns on the mast as he sets off, W, D }], bonk: he hits the mast after it. Its clock is the attack's own (arS)
const AWD_T = [2.4, 1.95, 1.5], AWD_X = 512, AWD_BONK = 0.62;
const AWD_BT = {
  awdDrop: [1.9, 2.3, 2.7], awdDrag: [[1.4, 1.9, 2.6], [1.4, 2.2, 2.7], [1.8, 2.3, 3.0]], awdLamps: [[1.6, 2.2, 3.0], [1.6, 2.5, 3.1], [2.0, 2.6, 3.4]], awdPress: [[1.1, 1.65, 2.3], [1.1, 1.8, 2.3], [1.5, 2.05, 2.7]],
  awdAgain: [0, 1], awdHelm: [[1.6, 2.1, 2.9, 3.4], [1.6, 2.1, 3.2, 3.7], [2.0, 2.5, 3.3, 3.8]],
};
// his first turn. T: when he goes by, in front of you all
const AWD_ONE = { T: AWD_T[0], end: 4.0 };
// THERE'S NOBODY IN IT. knock: something hits the front plate from the inside · off: it comes off · pour: the water runs out · hose: two more come down · arms: they take one each · up: it's hanging there · end
const AWD_HALF = { knock: 0.55, off: 1.25, pour: 1.3, hose: 2.5, arms: 3.35, up: 4.1, end: 5.3 };
// REELED IN. twist: three hoses into one · grab: they shut round you · tug: once, and again · go: off the floor · T: what sticks out of the wall gets to one of you · top: out of the water · let: it lets go · then the floor, everyone
const AWD_ULT = { twist: 0.5, grab: 2.3, tug: [3.1, 3.9], go: 4.4, T: [5.6, 6.5, 7.2, 7.8, 8.3], top: 8.75, let: 9.85, down: 10.6, end: 3.0 };
const awdIs = u => !!u && u.kind === 'arDiver', awdHim = F => F && F.units.find(awdIs), awdN = u => Math.abs(u.awW || 0), awdUp = u => !u.awW || Math.sign(u.awW) === u.awD;
// n swings from here on: when each gets to you, and what's on the mast as each sets off. It ends at the mast
function awdGo(u, n) { let W = u.awW || 0, t = 0; const D = u.awD || 1, S = []; for (let i = 0; i < n; i++) { const k = Math.abs(W); t += AWD_T[k]; S.push({ T: t, n: k, W, D }); W += D; if (Math.abs(W) > 2) break; } return { S, W, bonk: Math.abs(W) > 2 }; }
// ---------------------------------------------------------------- the moves
function awdSet(F, a, B, aw, o) { const u = a.actor; B = B.filter(Boolean); sfkSet(F, a, [[0.4, 'idle', 0.3]], B, Object.assign({ P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, aw: Object.assign({ T: B.map(b => b.L - a.t0), who: B.map(b => b.tgt), half: !!u.arHalf }, aw) }, o)); }
// n of you, nobody twice in a row while there's somebody else
const awdWho = (F, a, n) => { const W = jgWho(F, a, n), row = F.living('hero'); for (let i = 1; i < n; i++) if (W[i] === W[i - 1] && row.length > 1) { const o = row.filter(h => h !== W[i]); W[i] = o[Math.floor(F.rng() * o.length)]; } return W; };
const awdHit = (a, T, h, i, o) => sfkB(a, T, h, Object.assign({ wt: 11, str: 1, big: true, ranged: true, awI: i }, o));
function awdSwingPlan(F, a) { const G = awdGo(a.actor, 1), h = sfkOne(a); awdSet(F, a, G.S.map((s, i) => awdHit(a, s.T, h, i, { wt: 17, str: 1.2 })), { id: 'swing', S: G.S, W: G.W, bonk: G.bonk }); }
function awdTwicePlan(F, a) { const G = awdGo(a.actor, 2), W = awdWho(F, a, 2); awdSet(F, a, G.S.map((s, i) => awdHit(a, s.T, W[i], i, { wt: 14 })), { id: 'swing', S: G.S, W: G.W, bonk: G.bonk }); }
function awdDropPlan(F, a) { const T = jgBeat(F, a, AWD_BT.awdDrop); awdSet(F, a, [awdHit(a, T, sfkOne(a), 0, { wt: 18, str: 1.2 })], { id: 'drop' }); }
function awdDragPlan(F, a) { const T = jgBeat(F, a, AWD_BT.awdDrag), W = awdWho(F, a, 3); awdSet(F, a, T.map((t, i) => awdHit(a, t, W[i], i)), { id: 'drag' }); }
function awdLampsPlan(F, a) { const T = jgBeat(F, a, AWD_BT.awdLamps), W = awdWho(F, a, 3); awdSet(F, a, T.map((t, i) => awdHit(a, t, W[i], i, { wt: 9, el: 'light' })), { id: 'lamps' }); }
function awdPressPlan(F, a) { const T = jgBeat(F, a, AWD_BT.awdPress), h = sfkOne(a); awdSet(F, a, T.map((t, i) => awdHit(a, t, h, i, { wt: 9 + 2 * i, big: i > 1 })), { id: 'press' }); }
// ---- the second half
function awdThreePlan(F, a) { const W = awdWho(F, a, 3); awdSet(F, a, [2, 1, 0].map((n, i) => awdHit(a, AWD_T[n], W[i], i, { wt: 10 + 2 * i, big: i > 1 })), { id: 'three' }); }
function awdAgainPlan(F, a) { const k = jgBeat(F, a, AWD_BT.awdAgain), t = AWD_T[2 - k], h = sfkOne(a); awdSet(F, a, [t, 2 * t].map((T, i) => awdHit(a, T, h, i, { wt: 12 })), { id: 'again', arm: k }); }
function awdHelmPlan(F, a) { const T = jgBeat(F, a, AWD_BT.awdHelm), W = awdWho(F, a, 4); awdSet(F, a, T.map((t, i) => awdHit(a, t, W[i], i, { wt: 7, str: 0.84, big: false, el: 'light' })), { id: 'helm' }); }
function awdReelPlan(F, a) { const C = AWD_ULT, W = awdWho(F, a, 5); awdSet(F, a, C.T.map((t, i) => awdHit(a, t, W[i], i, { wt: 10, str: 0.8, big: false })).concat(rfeAll(F, a, C.down, { wt: 20, str: 1.26, awZ: true })), { id: 'reel' }); }
const awdBare = (name, end, aw) => ({ name, who: 'arDiver', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor, G = awdGo(u, 1); a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, aw: Object.assign({ T: [], who: [] }, aw, aw.id === 'first' ? { S: G.S, W: G.W, bonk: false } : null) }; }, lead: [], blows: [], tail: [], end });
const awdM = (name, plan, o) => Object.assign({ name, who: 'arDiver', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.6 }, o);
// ---------------------------------------------------------------- his mind: he winds it at least every other turn
function awdNext(F, u) {
  const m = u.mem, h = !!u.arHalf; if (!h && !m.awMet) { m.awMet = true; m.awOff = 0; return sfkSay(u, 'awdFirst'); } if (h && !m.awNew) { m.awNew = true; return sfkSay(u, 'awdThree'); }
  if (h) return sfkPick(F, u, [['awdThree', 4.4], ['awdAgain', 2.8], ['awdHelm', 3], ['awdDrop', 1.6], ['awdLamps', 1.8], ['awdPress', 1.8]]);
  const two = !(awdUp(u) && awdN(u) > 1), wind = (m.awOff || 0) >= 1, id = sfkPick(F, u, [['awdSwing', 4], ['awdTwice', two ? 3.4 : 0]].concat(wind ? [] : [['awdDrop', 2], ['awdDrag', 2.6], ['awdLamps', 2.6], ['awdPress', 2.2]])); m.awOff = id === 'awdSwing' || id === 'awdTwice' ? 0 : (m.awOff || 0) + 1; return id;
}
// what a swing leaves on the mast. (He hits it: a turn comes loose, and from now on he goes the other way)
function awdWound(F, u, M) { if (u.down || u.arHalf) return; if (M.bonk) { u.awW = M.W - u.awD; u.awD = -u.awD; fightEmit(F, 'awBonk', { unit: u, W: u.awW }); arOpen(F, u, 'mast'); } else { u.awW = M.W; fightEmit(F, 'awWind', { unit: u, W: u.awW }); } }
{
  const load = () => {
    Object.assign(MOVES, {
      awdFirst: awdBare('Once Round', AWD_ONE.end, { id: 'first' }), awdNobody: awdBare("THERE'S NOBODY IN IT", AWD_HALF.end, { id: 'nobody' }),
      awdSwing: awdM('Swung', awdSwingPlan), awdTwice: awdM('Twice Round', awdTwicePlan, RFE_ROW), awdDrop: awdM('Dropped', awdDropPlan, { end: 2, holdPc: true }), awdDrag: awdM('Dragged', awdDragPlan, Object.assign({}, RFE_ROW, { end: 1.8 })), awdLamps: awdM('Lamps', awdLampsPlan, RFE_ROW), awdPress: awdM('Pressure', awdPressPlan, { end: 1.9, holdPc: true }),
      awdThree: awdM('All Three', awdThreePlan, Object.assign({}, RFE_ROW, { end: 1.8 })), awdAgain: awdM('Round Again', awdAgainPlan), awdHelm: awdM('Helmet', awdHelmPlan, RFE_ROW), awdReel: awdM('REELED IN', awdReelPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: AWD_ULT.end, holdPc: true })),
    });
    const early = ['awdSwing', 'awdTwice', 'awdDrop', 'awdDrag', 'awdLamps', 'awdPress'], late = ['awdThree', 'awdAgain', 'awdHelm', 'awdReel'];
    arEnemy('arDiver', {
      name: 'The Diver', hp: 84000, str: 114, spd: 40, def: 26, res: 22, stagger: 92, weak: ['storm'], resist: ['water', 'frost'], x: AWD_X, half: 'awdNobody', big: 'awdReel', late, moves: early.concat(late), drill: early.concat(late),
      say: "The hose winds round the mast. With no turns of hose on it he arrives after 2.4 seconds, with one 1.95 and with two 1.5. At the third turn he hits the mast and is Open. Then the hose comes off, and he takes longer every time.",
      ai: awdNext, set: (F, u, id) => { u.mem.awMet = u.mem.awNew = true; if (id === 'awdTwice') u.awW = 0; }, setHalf: (F, u) => { u.awW = 0; u.awD = 1; u.awThree = true; },
      // (the hose is wound a moment after the last hit, when he gets there. A counter holds that up)
      hit: (F, u, a) => { const M = a.sf && a.sf.aw; if (!a.done || a.awSet || !M) return; if (M.S) { a.awSet = true; se5Due(F, F.t + (a.tailLate || 0) + AWD_BONK, () => awdWound(F, u, M)); } if (M.id === 'three' && arTally(a).all) { a.awSet = true; M.tangle = true; se5Due(F, F.t + (a.tailLate || 0) + AWD_BONK, () => { if (!u.down && arOpen(F, u, 'tangle')) fightEmit(F, 'awTangle', { unit: u }); }); } },
      end: (F, u, a) => { const M = a.sf && a.sf.aw; if (a.id === 'awdFirst') awdWound(F, u, M); },
      stat: (F, u, add) => { if (u.awThree) add('awThree'); else add((awdUp(u) ? 'awUp' : 'awOff') + awdN(u)); },
      // (auto-battle keeps its mana for the turn he hits the mast)
      auto: (F, u, id, m, t) => { const c = (m && m.cost) || 0; return !t.arOpen && !t.arHalf && awdUp(t) && awdN(t) > 1 ? -0.7 * c : 0; },
    });
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = awdHim(F); if (u) { u.awW = u.awW || 0; u.awD = u.awD || 1; } return F; };
    arFights('arDiver', 'artrench');
    const round = 'The turns of hose on the mast when he sets off decide how long he takes to arrive: 2.4 seconds with none, 1.95 with one, 1.5 with two. ';
    sfkGloss([
      { id: 'awUp0', name: 'No Turns', icon: 'awUp0', short: 'No hose is wound round the mast. He arrives after 2.4 seconds.', full: round + 'Only Swung and Twice Round wind it. At the third turn he hits the mast and he is Open.' },
      { id: 'awUp1', name: 'One Turn', icon: 'awUp1', short: 'One turn of hose on the mast. He arrives after 1.95 seconds.', full: round + 'The hose is winding up, so he is quicker every time. At the third turn he hits the mast and he is Open.' },
      { id: 'awUp2', name: 'Two Turns', icon: 'awUp2', short: 'Two turns of hose on the mast. He arrives after 1.5 seconds.', full: round + 'The hose is winding up. The next time he goes round, he hits the mast and he is Open.' },
      { id: 'awOff1', name: 'One Turn, Coming Off', icon: 'awOff1', short: 'One turn of hose on the mast. He arrives after 1.95 seconds.', full: round + 'The hose is coming off again, so he is slower every time, and he comes from the other side.' },
      { id: 'awOff2', name: 'Two Turns, Coming Off', icon: 'awOff2', short: 'Two turns of hose on the mast. He arrives after 1.5 seconds.', full: round + 'The hose is coming off again, so he is slower every time, and he comes from the other side.' },
      { id: 'awThree', name: 'Three Hoses', icon: 'awThree', short: 'The short hose takes 1.5 seconds, the middle one 1.95 and the long one 2.4.', full: 'One arm is on the short hose and arrives after 1.5 seconds. The other arm is on the middle hose and takes 1.95. The rest of the suit is on the long hose and takes 2.4. Blocking or dodging all of All Three clean tangles the hoses, and the suit is Open.' },
    ]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
