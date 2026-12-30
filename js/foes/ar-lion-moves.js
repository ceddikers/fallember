'use strict';
// THE LION AND THE MAN (docs/plan/87-arena-stone-fire-sky.md 2.5, Fire's last round): moves, rule and mind (data and engine only). The place: js/fields-arena-grass.js. The two of them: ar-lion.js, what they do: ar-lion-fx.js, the second half: ar-lion-up.js, tells and sounds: ar-lion-hooks.js. Names start with lmn.
//
// A black lion as big as a house. Its mane is one long braid, and the end of it is tied round the wrist of a small barefoot man.
//
// THE RULE: LOOK HOW LONG IT IS. SHORT IS QUICK, LONG IS LATE. First it's the braid he lets out, later it's the flame in his hand.
//  - from the moment the braid hits the ground (or his hand shuts on the flame) it's always LMN_GO: 0.9 s for a short one, 1.4 for a middle one, 2.1 for a long one. How long the lion looks at him first changes from one time to the next, and so do the gaps between hits. LMN_GO never does;
//  - the first thing it does is walk round you with all of it out, once, and nobody gets hurt;
//  - a whole attack clean, and one of the bronze rings comes off the braid (u.lmRings). With two off, the loose hair gets round its legs, and it's open. The rings go back on when it gets up;
//  - its second half: he was the one on the leash. He fights, it lies behind him. A whole attack of his clean, and it gets a paw on him: open.
//
// One health bar for both of them, so there's one enemy (arLion).
//
//   lmnWalk   Round You Once          once round you, all of it out
//   lmnPaw    Paw                     short: a swat, another and another, for anybody
//   lmnHalf   Half Out                middle: it lands on one of you, and its back half comes round into another
//   lmnOver   Over His Shoulder       long: he walks up with his back to it. It comes over his head in one jump
//   lmnRing   The Ring                long: it runs round behind you, and the braid comes through all of you
//   lmnBoth   Short, Then Long        a swat, and 1.0 s after the first drop comes the second one
//   lmnKnot   the half · lmnKnife short, lmnSword middle, lmnFar long, lmnMix short and then middle · lmnOne his big move
//
// a.sf.lm says what the pictures need to know: { id, pre (getting up first), go [when it drops or his hand shuts], ln [how long: 's', 'm', 'l'], T each hit, who }
const LMN_X = 424, LMN_GO = { s: 0.9, m: 1.4, l: 2.1 }, LMN_UP = 1.1;
// [how long it looks at him (or he at you) before the first one, then from hit to hit]
const LMN_BT = {
  lmnPaw: [[0.7, 0.6, 0.6], [1.1, 0.6, 0.9], [0.7, 0.9, 0.6]], lmnHalf: [[0.7, 0.65], [1.1, 0.65], [0.7, 1.0]], lmnOver: [1.5, 1.85, 2.2], lmnRing: [[0.7, 0.5, 0.5], [1.1, 0.5, 0.5], [0.7, 0.5, 0.85]], lmnBoth: [[0.7, 1.0], [1.1, 1.0], [0.7, 1.35]],
  lmnKnife: [[0.8, 0.42, 0.42, 0.42, 0.55], [1.2, 0.42, 0.42, 0.42, 0.85], [0.8, 0.42, 0.75, 0.42, 0.55]], lmnSword: [[0.9, 0.65, 0.7], [1.3, 0.65, 1.0], [0.9, 1.0, 0.7]], lmnFar: [1.3, 1.65, 2.0], lmnMix: [[0.8, 1.6, 0.65], [1.2, 1.6, 0.95], [0.8, 1.95, 0.65]],
};
// the first thing it does: drop (all of it), on (it sets off), round (it's back), end
const LMN_ONE = { drop: 0.8, on: 1.15, round: 6.05, end: 6.7 };
// THE KNOT. off the rings go, down it's on its side, look he looks at his wrist, slip the cord comes off, land it's on the ground, paw it puts one over him, out he walks out from under it, end
const LMN_KNOT = { off: 0.7, down: 1.55, look: 2.3, slip: 3.3, land: 4.1, paw: 5.0, out: 5.7, end: 8.0 };
// ONE FLAME. out every fire on the plain goes out, walk, match a flame between two fingers, go his hand shuts, T the hits, bend he bends down, lit it's on the ground, leap the lion jumps, there it's in front of you
const LMN_ULT = { out: 0.9, walk: 1.5, match: 3.7, go: [4.7, 6.7, 9.6], T: [5.6, 6.05, 6.55, 8.1, 8.75, 11.7, 15.7], bend: 12.7, lit: 13.3, leap: 14.75, there: 15.35 };
const lmnIs = u => !!u && u.kind === 'arLion', lmnOf = F => F && F.units.find(lmnIs), lmnTo = F => F.living('hero').slice().sort((p, q) => p.y - q.y || q.x - p.x);
// how hard each blow is. At the level this is meant for, 1 takes about 86% of the weakest of you (tools/arena-dmg.js each=1). One that's missed never kills from full health, two do
const LMN_STR = { paw: [0.85, 0.85, 0.85], half: [0.85, 0.85], over: [0.97], ring: [0.89, 0.91, 0.87], both: [0.85, 0.85], knife: [0.67, 0.67, 0.67, 0.67, 0.69], sword: [0.85, 0.85, 0.85], far: [0.97], mix: [0.76, 0.76, 0.77, 0.77], one: [0.62, 0.62, 0.62, 0.64, 0.64, 0.66, 1] };
// two different ones of you (the rest of its attacks pick anybody, so a second hit can be for the same one)
function lmnTwo(F, a) { const W = jgWho(F, a, 2); if (W[1] === W[0]) { const o = arLine(F).filter(h => h !== W[0]); if (o.length) W[1] = o[Math.floor(F.rng() * o.length)]; } return W; }
const lmnSet = (F, a, L, lm, o) => { L = L.filter(Boolean); sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, lm: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt) }, lm) }, o)); };
// (it was tied up in its own braid, or he was under its paw: getting out of that comes first, on the same clock every time)
const lmnPre = a => (a.actor.lmTie ? LMN_UP : 0);
function lmnPawPlan(F, a) { const [w, g, h] = jgBeat(F, a, LMN_BT.lmnPaw), pre = lmnPre(a), go = pre + w, W = jgWho(F, a, 3); lmnSet(F, a, [0, g, g + h].map((d, i) => sfkB(a, go + LMN_GO.s + d, W[i], { wt: 10, str: LMN_STR.paw[i], big: true, ranged: true, lm: i })), { id: 'paw', pre, go: [go], ln: ['s'] }); }
function lmnHalfPlan(F, a) { const [w, g] = jgBeat(F, a, LMN_BT.lmnHalf), pre = lmnPre(a), go = pre + w, W = lmnTwo(F, a); lmnSet(F, a, [0, g].map((d, i) => sfkB(a, go + LMN_GO.m + d, W[i], { wt: 12, str: LMN_STR.half[i], big: true, ranged: true, lm: i })), { id: 'half', pre, go: [go], ln: ['m'] }); }
function lmnOverPlan(F, a) { const pre = lmnPre(a), go = pre + jgBeat(F, a, LMN_BT.lmnOver); lmnSet(F, a, [sfkB(a, go + LMN_GO.l, sfkOne(a), { wt: 16, str: LMN_STR.over[0], big: true, ranged: true, lm: 0 })], { id: 'over', pre, go: [go], ln: ['l'] }); }
function lmnRingPlan(F, a) { const [w, g, h] = jgBeat(F, a, LMN_BT.lmnRing), pre = lmnPre(a), go = pre + w, T = [0, g, g + h]; lmnSet(F, a, lmnTo(F).map((q, i) => sfkB(a, go + LMN_GO.l + T[Math.min(i, 2)], q, { wt: 9, str: LMN_STR.ring[Math.min(i, 2)], ranged: true, lm: i })), { id: 'ring', pre, go: [go], ln: ['l'] }); }
function lmnBothPlan(F, a) { const [w, d] = jgBeat(F, a, LMN_BT.lmnBoth), pre = lmnPre(a), go = pre + w, W = jgWho(F, a, 2); lmnSet(F, a, [sfkB(a, go + LMN_GO.s, W[0], { wt: 10, str: LMN_STR.both[0], big: true, ranged: true, lm: 0 }), sfkB(a, go + d + LMN_GO.l, W[1], { wt: 15, str: LMN_STR.both[1], big: true, ranged: true, lm: 1 })], { id: 'both', pre, go: [go, go + d], ln: ['s', 'l'] }); }
function lmnKnifePlan(F, a) { const [w, ...G] = jgBeat(F, a, LMN_BT.lmnKnife), pre = lmnPre(a), go = pre + w, g1 = sfkOne(a); let e = 0; lmnSet(F, a, [0].concat(G.map(q => (e += q))).map((d, i) => sfkB(a, go + LMN_GO.s + d, g1, { wt: 7, str: LMN_STR.knife[i], ranged: true, lm: i })), { id: 'knife', pre, go: [go], ln: ['s'] }); }
function lmnSwordPlan(F, a) { const [w, g, h] = jgBeat(F, a, LMN_BT.lmnSword), pre = lmnPre(a), go = pre + w, W = jgWho(F, a, 3); lmnSet(F, a, [0, g, g + h].map((d, i) => sfkB(a, go + LMN_GO.m + d, W[i], { wt: 11, str: LMN_STR.sword[i], big: true, ranged: true, lm: i })), { id: 'sword', pre, go: [go], ln: ['m'] }); }
function lmnFarPlan(F, a) { const pre = lmnPre(a), go = pre + jgBeat(F, a, LMN_BT.lmnFar); lmnSet(F, a, [sfkB(a, go + LMN_GO.l, sfkOne(a), { wt: 16, str: LMN_STR.far[0], big: true, ranged: true, lm: 0 })], { id: 'far', pre, go: [go], ln: ['l'] }); }
function lmnMixPlan(F, a) { const [w, d, g] = jgBeat(F, a, LMN_BT.lmnMix), pre = lmnPre(a), go = pre + w, W = jgWho(F, a, 4); if (W[1] !== W[0]) W[1] = W[0]; lmnSet(F, a, [0, 0.45].map((q, i) => sfkB(a, go + LMN_GO.s + q, W[i], { wt: 7, str: LMN_STR.mix[i], ranged: true, lm: i })).concat([0, g].map((q, i) => sfkB(a, go + d + LMN_GO.m + q, W[2 + i], { wt: 11, str: LMN_STR.mix[2 + i], big: true, ranged: true, lm: 2 + i }))), { id: 'mix', pre, go: [go, go + d], ln: ['s', 'm'] }); }
function lmnOnePlan(F, a) {
  const T = LMN_ULT.T, W = lmnTwo(F, a), one = W[0], row = lmnTo(F), far = row.find(h => h !== W[1] && h !== W[0]) || W[1];
  lmnSet(F, a, [0, 1, 2].map(i => sfkB(a, T[i], one, { wt: 7, str: LMN_STR.one[i], ranged: true, lm: i })).concat([sfkB(a, T[3], W[1], { wt: 10, str: LMN_STR.one[3], big: true, ranged: true, lm: 3 }), sfkB(a, T[4], W[0], { wt: 10, str: LMN_STR.one[4], big: true, ranged: true, lm: 4 }), sfkB(a, T[5], far, { wt: 15, str: LMN_STR.one[5], big: true, ranged: true, lm: 5 })], rfeAll(F, a, T[6], { wt: 18, str: LMN_STR.one[6], lm: 6, lmZ: true })), { id: 'one', pre: 0, go: LMN_ULT.go.slice(), ln: ['s', 'm', 'l'] });
}
const lmnBare = (name, end, id, lm) => ({ name, who: 'arLion', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, lm: Object.assign({ id, pre: 0, go: [], ln: [], T: [], who: [] }, lm) }; }, lead: [], blows: [], tail: [], end });
const lmnM = (name, plan, o) => Object.assign({ name, who: 'arLion', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.5 }, o);
// the first three of each half come in order, short, middle, long: that's how you learn what each one looks like. After that anything goes
const LMN_LEARN = [['lmnPaw', 'lmnHalf', 'lmnOver'], ['lmnKnife', 'lmnSword', 'lmnFar']];
function lmnNext(F, u) {
  const m = u.mem, h = u.arHalf ? 1 : 0; if (!h && !m.lmMet) { m.lmMet = true; return sfkSay(u, 'lmnWalk'); }
  const n = m['lmN' + h] = (m['lmN' + h] || 0) + 1; if (n <= 3 && !m.lmFree) return sfkSay(u, LMN_LEARN[h][n - 1]);
  return sfkPick(F, u, h ? [['lmnKnife', 3.8], ['lmnSword', 3], ['lmnFar', 1.6], ['lmnMix', 4]] : [['lmnPaw', 4], ['lmnHalf', 2.4], ['lmnOver', 1.3], ['lmnRing', sfkAgo(u, 'lmnRing') > 1 ? 4.5 : 0], ['lmnBoth', 2.8]]);
}
{
  const load = () => {
    Object.assign(MOVES, {
      lmnWalk: lmnBare('Round You Once', LMN_ONE.end, 'walk', { go: [LMN_ONE.drop], ln: ['l'] }), lmnKnot: lmnBare('THE KNOT', LMN_KNOT.end, 'knot'),
      lmnPaw: lmnM('Paw', lmnPawPlan, RFE_ROW), lmnHalf: lmnM('Half Out', lmnHalfPlan, Object.assign({}, RFE_ROW, { end: 1.7 })), lmnOver: lmnM('Over His Shoulder', lmnOverPlan, { end: 1.9 }), lmnRing: lmnM('The Ring', lmnRingPlan, Object.assign({}, RFE_ROW, { wild: false, end: 2.0 })), lmnBoth: lmnM('Short, Then Long', lmnBothPlan, Object.assign({}, RFE_ROW, { end: 1.9 })),
      lmnKnife: lmnM('Knife', lmnKnifePlan, { end: 1.4 }), lmnSword: lmnM('Sword', lmnSwordPlan, RFE_ROW), lmnFar: lmnM('As Far as You Can See', lmnFarPlan, { end: 2.2 }), lmnMix: lmnM('Knife, Then Sword', lmnMixPlan, Object.assign({}, RFE_ROW, { end: 1.6 })), lmnOne: lmnM('ONE FLAME', lmnOnePlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: 4.7 })),
    });
    arEnemy('arLion', {
      name: 'The Lion and the Man', hp: 115000, str: 120, spd: 36, pace: [1, 1, 2.2, 3.4], def: 23, res: 20, stagger: 120, weak: ['frost'], resist: ['fire'], x: LMN_X, y: 0, half: 'lmnKnot', big: 'lmnOne', bigAt: 0.2, ai: lmnNext,
      moves: ['lmnPaw', 'lmnHalf', 'lmnOver', 'lmnRing', 'lmnBoth', 'lmnKnife', 'lmnSword', 'lmnFar', 'lmnMix', 'lmnOne'], late: ['lmnKnife', 'lmnSword', 'lmnFar', 'lmnMix', 'lmnOne'],
      say: 'Watch the length of the braid, and later of the flame. A short one hits soon and a long one hits late.',
      set: (F, u) => { u.mem.lmMet = true; }, setHalf: (F, u) => { u.lmRings = 0; u.lmTie = null; },
      start: (F, u) => { if (!u.lmTie) return; const why = u.lmTie; u.lmTie = null; u.lmRings = 0; fightEmit(F, 'lmUp', { unit: u, why }); },
      end: (F, u, a, r) => {
        if (!r.all || !/^lmn/.test(a.id)) return; if (u.arHalf) { if (arOpen(F, u, 'paw')) u.lmTie = 'paw'; return; }
        if (u.lmTie || !arCan(u)) return; u.lmRings = (u.lmRings || 0) + 1; fightEmit(F, 'lmRing', { unit: u, n: u.lmRings }); if (u.lmRings >= 2 && arOpen(F, u, 'braid')) u.lmTie = 'braid';
      },
      stat: (F, u, add) => { if (u.lmRings && !u.arHalf && !u.arOpen) add('lmRing', u.lmRings); },
      auto: (F, u, id, m, t) => { const c = (m && m.cost) || 0; return !t.arOpen && !t.arHalf && t.lmRings === 1 ? -0.8 * c : 0; },
    });
    arFights('arLion', 'argrass');
    sfkGloss([{ id: 'lmRing', name: 'Rings Off', icon: 'lmRing', short: 'Bronze rings off its braid. With two off, it trips over the loose hair.', full: "Block a whole attack clean and a ring comes off the lion's braid. With two off, it trips over the loose hair and is Open. The rings go back on after that." }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
