'use strict';
// THE WHITE STAG IN WINTER (docs/plan/87-arena-stone-fire-sky.md 1.2, Stone, round 2): moves, rule and mind (data and engine only). Body: ar-stag.js, effects and scenes: ar-stag-fx.js, tells and sounds: ar-stag-hooks.js. Names start with sg3 (here) and wsa (the drawing).
//
// A white stag taller than the pines, with the northern lights hanging off its antlers.
//
// THE RULE: ONE LIT POINT, ONE HIT. As soon as an attack's over, the points for the next one are lit, so you can count them all through your own turns: two, three, four, five, and two again (three to five in the second half).
//  - every light you block clean falls in the snow (u.sgSnow). The next of you to attack picks them all up: a fifth more damage for each;
//  - break its stance, and it starts from the bottom again;
//  - every attack starts with its points flaring one after another, left to right (that's what SG3_PRE is for).
//
//   sg3Curtain   Curtains            each lit point drops its strip of light on somebody
//   sg3Hoof      Hooves              it walks over you
//   sg3Toss      Thrown              one of you, up in the antlers: a knock for each light but the last. The last one's the landing, always 1.0 after the last knock. Never with five lit
//   sg3Back      Back Legs           every point but one goes dark, it turns round, and kicks
//   sg3Trees     Between the Trees   (second half) it walks behind the pines. In every gap a light jumps off, and it always takes SG3_FLY to get to you
//   sg3First, sg3Half, sg3Herd       the first thing it does, going in among the trees, the big move
//
// a.sf.sg says what the pictures need to know: { id, n (lights), T (seconds), who }
const SG3_X = 486, SG3_PRE = 0.5, SG3_PRT = 0.9, SG3_FLY = 0.7, SG3_FALL = 1.0;
const SG3_BT = {
  sg3Curtain: [[1.5, 2.0, 2.5, 3.2, 3.7], [1.5, 2.3, 2.8, 3.3, 4.0], [1.8, 2.3, 3.05, 3.55, 4.05]], sg3Hoof: [[1.6, 2.15, 2.95, 3.5, 4.3], [1.6, 2.5, 3.05, 3.85, 4.4], [1.95, 2.5, 3.05, 3.9, 4.7]],
  sg3Toss: [[1.4, 1.9, 2.4], [1.4, 2.2, 2.7], [1.75, 2.25, 2.75]], sg3Back: [0, 0.35, 0.7], sg3Trees: [[1.4, 2.2, 2.7, 3.5, 4.0], [1.4, 1.9, 2.7, 3.2, 4.0], [1.7, 2.2, 3.0, 3.5, 4.3]],
};
// (when a light leaves its antlers, before the hit it's for)
const SG3_OUT = { sg3Curtain: 0.46, sg3Hoof: 0.55, sg3Trees: SG3_FLY }, SG3_ONE = { on: [0.35, 0.75], T: [1.9, 2.65], end: 4.2 };
// (behind the pines it goes from our left to our right: the gaps its lights jump out of)
const SG3_GAP = [122, 205, 289, 374, 460];
const SG3_HALF = { up: 0.5, snow: 1.0, back: 1.5, dark: 3.0, lit: 3.9, out: 4.3, end: 5.6 };
// THE HERD. rear: up on its hind legs, pull: the lights start to come down, rows: the trees that drop their snow, further off first, over: it's standing over you, down: the antlers go in the snow
const SG3_ULT = { rear: 0.7, up: 1.7, pull: 2.3, rows: [3.1, 3.9, 4.6, 5.2], T: [5.8, 6.3, 6.8, 7.5, 8.0, 11.0], step: 8.5, over: 9.5, down: 10.1, lit: 10.5 };
const sg3Of = F => F && F.units.find(u => u.kind === 'arStag'), sg3Lo = u => (u.arHalf ? 3 : 2), sg3N = u => (u.sgN == null ? 0 : u.sgN);
const sg3Set = (F, a, L, sg, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, sg }, o));
const SG3_K = [1, 1, 1, 0.94, 0.86, 0.8];          // (the more points are lit, the less each hit does)
function sg3Many(F, a, id, def, pre = SG3_PRE) { const n = Math.max(2, sg3N(a.actor)), T = jgBeat(F, a, SG3_BT[id]).slice(0, n).map(q => q + pre), W = jgWho(F, a, n); sg3Set(F, a, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ sgL: i, ranged: true }, def, { str: def.str * SG3_K[n] }))), { id, n, T, who: W, pre, out: T.map(t => t - SG3_OUT[id]) }); }
function sg3TossPlan(F, a) {
  const n = clamp(sg3N(a.actor), 2, 4), g = sfkOne(a), K = jgBeat(F, a, SG3_BT.sg3Toss).slice(0, n - 1).map(q => q + SG3_PRE), T = K.concat(K[n - 2] + SG3_FALL);
  sg3Set(F, a, T.map((t, i) => sfkB(a, t, g, i < n - 1 ? { sgL: i, wt: 7, str: n > 3 ? 0.8 : 0.94, ranged: true } : { sgL: i, wt: 11, str: 1.3, big: true, ranged: true })), { id: 'sg3Toss', n, T, who: T.map(() => g), pre: SG3_PRE, in: T[0] - 0.62, go: T[n - 1] - 0.66, out: K.map(q => q - 0.18).concat(T[n - 1] - 0.84) });
}
function sg3BackPlan(F, a) { const g = sfkOne(a), T = 1.9 + SG3_PRE + jgBeat(F, a, SG3_BT.sg3Back); sg3Set(F, a, [sfkB(a, T, g, { sgL: 0, wt: 13, str: 1.37, big: true, ranged: true })], { id: 'sg3Back', n: 1, was: sg3N(a.actor), T: [T], who: [g], pre: SG3_PRE, out: [T - 0.42] }); }
function sg3HerdPlan(F, a) {
  const T = SG3_ULT.T, W = jgWho(F, a, 5); sg3Set(F, a, W.map((h, i) => sfkB(a, T[i], h, { sgL: i, wt: 9, str: 0.9 + 0.02 * i, big: i > 2, ranged: true })).concat(rfeAll(F, a, T[5], { wt: 18, str: 1.4, sgZ: true })), { id: 'sg3Herd', n: 5, was0: sg3N(a.actor), T: T.slice(), who: W, pre: 0 });
}
const sg3Bare = (name, end, id, sg) => ({ name, who: 'arStag', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, sg: Object.assign({ id, n: 0, was0: sg3N(a.actor), T: [], who: [], pre: 0 }, sg) }; }, lead: [], blows: [], tail: [], end });
const sg3M = (name, plan, o) => Object.assign({ name, who: 'arStag', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.3 }, o);
{
  const load = () => {
    Object.assign(MOVES, {
      sg3First: sg3Bare('Over You', SG3_ONE.end, 'sg3First', { n: 2, T: SG3_ONE.T, on: SG3_ONE.on, out: SG3_ONE.T.map(t => t - SG3_OUT.sg3Hoof) }), sg3Half: sg3Bare('IT GOES IN AMONG THE TREES', SG3_HALF.end, 'sg3Half'),
      sg3Curtain: sg3M('Curtains', (F, a) => sg3Many(F, a, 'sg3Curtain', { wt: 8, str: 1.16 }), RFE_ROW), sg3Hoof: sg3M('Hooves', (F, a) => sg3Many(F, a, 'sg3Hoof', { wt: 9, str: 1.2, big: true }), Object.assign({}, RFE_ROW, { end: 1.5 })), sg3Toss: sg3M('Thrown', sg3TossPlan, { end: 1.5 }), sg3Back: sg3M('Back Legs', sg3BackPlan, { end: 1.7 }),
      sg3Trees: sg3M('Between the Trees', (F, a) => sg3Many(F, a, 'sg3Trees', { wt: 8, str: 1.12 }, SG3_PRT), Object.assign({}, RFE_ROW, { end: 2.0 })), sg3Herd: sg3M('THE HERD', sg3HerdPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: 3.0 })),
    });
    const FIRST = u => [['sg3Curtain', 3], ['sg3Hoof', 3], ['sg3Toss', sg3N(u) < 5 ? 2.6 : 0], ['sg3Back', sfkAgo(u, 'sg3Back') > 2 ? 1.7 : 0]], SECOND = u => [['sg3Trees', 3.4], ['sg3Curtain', 2], ['sg3Hoof', 2.4], ['sg3Toss', sg3N(u) < 5 ? 2 : 0], ['sg3Back', sfkAgo(u, 'sg3Back') > 2 ? 1.5 : 0]];
    arEnemy('arStag', {
      name: 'The White Stag in Winter', hp: 54000, str: 58, spd: 32, def: 12, res: 10, stagger: 84, weak: ['fire'], resist: ['frost'], x: SG3_X, y: 0, half: 'sg3Half', big: 'sg3Herd', late: ['sg3Trees'],
      moves: ['sg3Curtain', 'sg3Hoof', 'sg3Toss', 'sg3Back', 'sg3Trees', 'sg3Herd'], drill: ['sg3Curtain', 'sg3Hoof', 'sg3Toss', 'sg3Back', 'sg3Trees', 'sg3Herd'],
      say: "Count the lit points on its antlers: one point is one hit. Lights blocked clean fall in the snow, and the next attack picks them up for more damage.",
      ai: (F, u) => { const m = u.mem; if (!m.sgMet) { m.sgMet = true; if (!u.arHalf) return sfkSay(u, 'sg3First'); } if (u.arHalf && !m.sgIn) { m.sgIn = true; return sfkSay(u, 'sg3Trees'); } return sfkPick(F, u, (u.arHalf ? SECOND : FIRST)(u)); },
      set: (F, u, id) => { u.mem.sgMet = true; u.sgN = Math.max(sg3Lo(u), sg3N(u)); if (id === 'sg3Toss') u.sgN = Math.min(4, u.sgN); }, setHalf: (F, u) => { if (sg3N(u)) u.sgN = Math.max(3, u.sgN); },
      hit: (F, u, a, b) => { if (b.def.sgL != null && arBlock(b) && (u.sgSnow || 0) < 5) { u.sgSnow = (u.sgSnow || 0) + 1; fightEmit(F, 'sgDrop', { unit: u, to: b.tgt || a.target, n: u.sgSnow, i: b.def.sgL }); } },
      end: (F, u, a) => { const id = a.id; if (!/^sg3/.test(id)) return; if (u.broken) return; u.sgN = id === 'sg3First' ? 2 : id === 'sg3Half' || id === 'sg3Herd' ? 3 : sg3N(u) + 1 > 5 ? sg3Lo(u) : Math.max(sg3Lo(u), sg3N(u) + 1); fightEmit(F, 'sgLit', { unit: u, n: u.sgN }); },
      dmg: (F, u, a) => (a && a.sgPick && a.actor.side === 'hero' ? 1 + 0.2 * a.sgPick : 1), stat: (F, u, add) => { if (sg3N(u)) add('sgLit', sg3N(u)); if (u.sgSnow) add('sgSnow', u.sgSnow); },
      auto: (F, u, id, m, t) => { const c = (m && m.cost) || 0; return (t.sgSnow || 0) * (0.8 + 1.2 * c + (m && m.ult ? 5 : 0)) + (sg3N(t) > 3 && t.stag != null && t.stagMax && t.stag / t.stagMax > 0.6 ? 2 * c : 0); },
    });
    arFights('arStag', 'arwinter');
    sfkGloss([{ id: 'sgLit', name: 'Lit Points', icon: 'sgLit', short: 'How many times its next attack hits.', full: 'How many points of its antlers are lit. Its next attack hits that many times. Breaking the stag starts the count from the bottom again.' },
      { id: 'sgSnow', name: 'Lights in the Snow', icon: 'sgSnow', short: 'The next fighter to attack does 20% more damage for each light.', full: 'Lights that were blocked clean. The next fighter to attack picks up all of them, and that whole move does 20% more damage for each light.' }]);
    // its stance breaks: back to the bottom, there and then
    const ub0 = upBroke; upBroke = function (F, foe) { if (foe && foe.kind === 'arStag' && sg3N(foe)) { foe.sgN = sg3Lo(foe); fightEmit(F, 'sgLit', { unit: foe, n: foe.sgN, broke: true }); } return ub0.apply(this, arguments); };
    // whoever attacks next (on their own turn: a counter or a follow-up leaves them where they are) takes all of what's in the snow
    const fs0 = fightStart; fightStart = function (F, u) {
      const r = fs0.apply(this, arguments), a = F.act; if (!u || u.side !== 'hero' || !a || a.actor !== u || a.counter || a.sgPick || a.move.ally || !(a.move.blows || []).length || (F.turn && F.turn !== u)) return r;
      const s = sg3Of(F); if (s && !s.down && s.sgSnow) { a.sgPick = s.sgSnow; s.sgSnow = 0; fightEmit(F, 'sgPick', { unit: u, n: a.sgPick, from: s }); } return r;
    };
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
