'use strict';
// MANTLE, IN THE LAST DRAGON'S SKIN (Iron, the last boss): moves, rule and mind (data and engine only). Body: ar-mantle.js, the breath, the light on the floor and the dragon: ar-mantle-fx.js, the half and the big move: ar-mantle-up.js, tells, shapes and sounds: ar-mantle-hooks.js, pictures: ar-mantle-art.js. The place: js/fields-arena-dragon.js. Names start with mtl.
//
// THE RULE: HOWEVER LONG SHE BREATHES IN, THAT'S HOW LONG IT TAKES TO COME OUT AGAIN. A breath goes in for d seconds, and d seconds after that it hits.
//  - A strip of blue light on the floor runs from your feet to hers while it goes in, and at the same speed back to you. When it's at your feet again, it hits.
//  - Her wings open while she breathes in and close while she breathes out. What you hear goes up for as long as it then goes down.
//  - A whole attack clean tears a strip off the skin (u.mtS, icon mtlSkin). After three it can't breathe, and she's open.
//
//   mtlOne    In and Out          one breath, up over everybody and down on one of you
//   mtlThree  One Breath Each     three of them: over the top, round from behind, along the floor
//   mtlClaw   Its Claws           she comes herself, and cuts when the breath's run out. Twice
//   mtlDive   Up and Down         she goes up while it goes in, and comes down while it goes out
//   mtlWing   Its Wings           both wings, on all of you
//   mtlHalf   IT OPENS ITS EYES   the half: the skin breathes by itself
//   mtlFour   Four Breaths        four in a row, and she's somewhere else every time
//   mtlTwo    Two Breaths In      two in, one after the other, and then the same two out
//   mtlJaws   Its Jaws            the dragon's own head. It closes as slowly as it opened
//   mtlBurn   Burn the Ground     one long breath over all of you
//   mtlLast   THE LAST BREATH     the big move: six breaths from the whole dragon, and then one that takes all the light with it
//
// a.sf.st: { id, D: [how long each breath is], I: [{ a: it starts going in, b: it's all in, c: it starts coming out, T: it hits }], H (that's every T), T, who, g }
// u.axP: 0 it's only a skin, 1 it's awake, 2 the breath's gone out of it
const MTL_X = 452;
const MTL_BT = {
  mtlOne: [[0.62], [0.86], [0.5], [1.05]], mtlThree: [[0.42, 0.62, 0.34], [0.64, 0.36, 0.46], [0.36, 0.42, 0.66]], mtlClaw: [[0.56, 0.36], [0.38, 0.6], [0.46, 0.46]], mtlDive: [[0.58, 0.38], [0.4, 0.56], [0.48, 0.32]], mtlWing: [[0.72], [0.52], [0.98]],
  mtlFour: [[0.52, 0.36, 0.3, 0.42], [0.32, 0.5, 0.3, 0.4], [0.4, 0.3, 0.54, 0.3]], mtlTwo: [[0.42, 0.74], [0.76, 0.46], [0.54, 0.54]], mtlJaws: [[0.7], [0.5], [0.96]], mtlBurn: [[0.66], [0.9], [0.5]],
};
// IT OPENS ITS EYES. a to b: the longest breath so far goes in, T: it's out again, and the whole head's standing round her, end
const MTL_HALF = { a: 0.5, b: 1.7, T: 2.9, end: 5.2 };
// THE LAST BREATH. D: how long each one goes in, T: when it's out, a, b: the last one goes in, last: as long again, end: from there on
const MTL_ULT = { D: [0.8, 0.7, 1.0, 0.6, 1.0, 0.6], T: [5.2, 6.6, 8.6, 9.8, 11.8, 13.0], a: 14.0, b: 16.2, last: 18.4, end: 5.4 };
const mtlIs = u => !!u && u.kind === 'arMantle', mtlOf = F => F && F.units.find(mtlIs);
// every breath of an attack, one right after another. The first one's never out sooner than 1.95
const mtlBreaths = D => { let t = Math.max(0.75, 1.95 - 2 * D[0]); return D.map(d => { const o = { a: t, b: t + d, c: t + d, T: t + 2 * d }; t += 2 * d; return o; }); };
// two in, and the same two out
const mtlBoth = D => { const a = 0.8, b = a + D[0], a2 = b + 0.1, b2 = a2 + D[1], T = b2 + D[0]; return [{ a, b, c: b2, T }, { a: a2, b: b2, c: T, T: T + D[1] }]; };
// ---------------------------------------------------------------- the plans
const mtlSt = (id, D, x, I) => { I = I || mtlBreaths(D); return Object.assign({ id, D, I, H: I.map(o => o.T) }, x); };
const mtlWay = (F, u, k) => axmWay(F, u, k, MTL_BT[k]);
function mtlHits(F, a, id, D, W, o, I) { const st = mtlSt(id, D, { g: W[0] }, I); axmSet(F, a, st.H.map((t, i) => axmB(a, t, W[i], i, typeof o === 'function' ? o(i) : o)), st); }
function mtlAll(F, a, id, D) { const st = mtlSt(id, D); axmSet(F, a, rfeAll(F, a, st.H[0], { wt: 18, str: AXM_STR.one * 0.97, ranged: true, big: true }), st); }
const mtlOnePlan = (F, a, u) => mtlHits(F, a, 'one', mtlWay(F, u, 'mtlOne'), [sfkOne(a)], { wt: 16, str: AXM_STR.one, big: true });
const mtlThreePlan = (F, a, u) => mtlHits(F, a, 'three', mtlWay(F, u, 'mtlThree'), axmEach(F, 3), i => ({ big: i === 2 }));
const mtlClawPlan = (F, a, u) => mtlHits(F, a, 'claw', mtlWay(F, u, 'mtlClaw'), axmWho(F, a, 2), i => ({ big: i === 1 }));
const mtlDivePlan = (F, a, u) => mtlHits(F, a, 'dive', mtlWay(F, u, 'mtlDive'), axmWho(F, a, 2), i => ({ big: i === 1 }));
const mtlFourPlan = (F, a, u) => mtlHits(F, a, 'four', mtlWay(F, u, 'mtlFour'), axmEach(F, 4), i => ({ wt: 10, str: AXM_STR.row, big: i === 3 }));
const mtlTwoPlan = (F, a, u) => { const D = mtlWay(F, u, 'mtlTwo'); mtlHits(F, a, 'two', D, axmWho(F, a, 2), i => ({ big: i === 1, str: AXM_STR.few * 1.03 }), mtlBoth(D)); };
const mtlJawsPlan = (F, a, u) => mtlHits(F, a, 'jaws', mtlWay(F, u, 'mtlJaws'), [sfkOne(a)], { wt: 18, str: AXM_STR.one * 1.02, big: true });
function mtlLastPlan(F, a) { const U = MTL_ULT, W = axmWho(F, a, 6), I = U.T.map((T, i) => ({ a: T - 2 * U.D[i], b: T - U.D[i], c: T - U.D[i], T })); axmSet(F, a, U.T.map((t, i) => axmB(a, t, W[i], i, { wt: 12, str: AXM_STR.up })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, mtZ: true })), { id: 'last', D: U.D, I, H: U.T }); }
// ---------------------------------------------------------------- the mind
function mtlNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.mtU = (m.mtU || 0) + 1; id = m.mtU === 1 ? 'mtlBurn' : m.mtU === 2 ? 'mtlTwo' : m.mtU === 3 ? 'mtlFour' : m.mtU === 4 ? 'mtlJaws' : sfkPick(F, u, [['mtlFour', 2.7], ['mtlTwo', 2.5], ['mtlJaws', 2.3], ['mtlBurn', 2.2], ['mtlDive', 1.5], ['mtlClaw', 1.5], ['mtlThree', 1.2]]); }
  else { m.mtN = (m.mtN || 0) + 1; id = m.mtN === 1 ? 'mtlOne' : m.mtN === 2 ? 'mtlThree' : sfkPick(F, u, [['mtlOne', 2.2], ['mtlThree', 2.4], ['mtlClaw', 2.3], ['mtlDive', 2.3], ['mtlWing', 2.0]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arMantle', {
    mtlOne: ['In and Out', mtlOnePlan, { end: 1.8 }], mtlThree: ['One Breath Each', mtlThreePlan, { row: true, end: 1.8 }], mtlClaw: ['Its Claws', mtlClawPlan, { end: 1.9 }], mtlDive: ['Up and Down', mtlDivePlan, { end: 1.9 }], mtlWing: ['Its Wings', (F, a, u) => mtlAll(F, a, 'wing', mtlWay(F, u, 'mtlWing')), { end: 1.9 }],
    mtlFour: ['Four Breaths', mtlFourPlan, { row: true, end: 1.9 }], mtlTwo: ['Two Breaths In', mtlTwoPlan, { end: 1.8 }], mtlJaws: ['Its Jaws', mtlJawsPlan, { end: 1.9 }], mtlBurn: ['Burn the Ground', (F, a, u) => mtlAll(F, a, 'burn', mtlWay(F, u, 'mtlBurn')), { end: 2.0 }], mtlLast: ['THE LAST BREATH', mtlLastPlan, { row: true, delay: 1.2, end: MTL_ULT.end }],
  });
  MOVES.mtlHalf = axmBare('arMantle', 'IT OPENS ITS EYES', MTL_HALF.end, 'half');
  arEnemy('arMantle', {
    name: 'Mantle, In the Last Dragon\'s Skin', hp: 90000, str: 140, spd: 90, def: 28, res: 28, stagger: 110, weak: ['frost'], resist: ['fire'], x: MTL_X, row: true, half: 'mtlHalf', big: 'mtlLast', bigAt: 0.22, late: ['mtlFour', 'mtlTwo', 'mtlJaws', 'mtlBurn', 'mtlLast'],
    moves: ALL, drill: ALL, say: 'Her breath takes as long to come out as to go in. Count while the blue light on the floor runs from the target to her, then count the same again while it runs back. It hits when it is back at the target\'s feet. Every whole attack blocked or dodged clean tears a strip off the skin. After three strips it cannot breathe, and she is Open.',
    ai: mtlNext, set: (F, u) => { u.mem.mtN = 2; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'mtlLast') axmLost(F, a, b, 'mtZ', MTL_ULT.T.map(t => t + 0.55)); if (b.def.mtZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^mtl/.test(a.id)) return; if (a.id === 'mtlHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) axmCount(F, u, 'mtS', 3, 'mtlTear', 'skin'); },
    shut: (F, u) => { u.mtS = 0; },
    stat: (F, u, add) => add('mtlSkin', u.mtS || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.mtS || 0) === 2 ? -6 : 0),
    kit: { pickY: 48, bossy: true, arLateM: ['mtlFour', 'mtlTwo', 'mtlJaws', 'mtlBurn', 'mtlLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = mtlOf(F); if (u) { u.axP = 0; u.mtS = 0; } return F; };
  KITS.arMantle.arCard = 'low'; KITS.arMantle.arDef = def => { def.arRow = true; };
  arFights('arMantle', 'ardragon');
  sfkGloss([{ id: 'mtlSkin', name: 'The Skin', icon: 'mtlSkin', short: 'Block or dodge a whole attack clean to tear off a strip of skin.', full: 'Blocking or dodging every hit of an attack clean tears off a strip of the dragon\'s skin. After three strips it cannot breathe, and she is Open until her next turn.' }]);
});
