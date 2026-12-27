'use strict';
// THE OUTRIDER, AT FULL GALLOP (docs/plan/87-arena-stone-fire-sky.md 2.1, Fire, round 1): moves, rule and mind (data and engine only). The place: js/fields-arena-wagon.js. Her, the horse and the wagon: ar-outrider.js, what she does: ar-outrider-fx.js, the half, the big move, coming and going: ar-outrider-up.js, tells and sounds: ar-outrider-hooks.js. Names start with gal.
//
// You're on a wagon going flat out through burning grass, and she's riding along beside it.
//
// THE RULE: AS LONG AS SHE'S ON THE HORSE, EVERY BLOW LANDS ON A HOOFBEAT. The beat never stops, not in your own turns either, and an attack starts on one (that's what galLead is for), so what you've been hearing all along is when it hits.
//  - a walk is 0.9 s from beat to beat, a canter 0.7, a gallop 0.5 (GAL_B). An attack's times are counted in beats, so at a gallop it's the same attack, only faster;
//  - she pulls the lance back exactly one beat before every hit;
//  - a whole attack clean, and she goes up a step. A whole gallop clean, and she comes off onto the wagon with you: open till she's back on the horse;
//  - on the wagon it's her saber, once, and that has its own times. Then she whistles, and starts again from a walk (from a canter in the second half).
//
//   galFirst   Three Paces           the first thing she does: along the wagon and back, knocking on every post of it, on the beat. Nobody gets hurt
//   galLevel   Level                 the lance: 1 hit at a walk, 2 at a canter, 3 at a gallop
//   galOver    Over the Wagon        the horse jumps it. Its front feet are one hit, its back feet the other
//   galBrand   Firebrand             fire off the point of the lance
//   galRope    Rope                  the loop, and then the pull. Both through, and you're towed behind the wagon until your turn (galTow)
//   galWheel   Back Wheel            one press for all of you
//   galDraw, galCanvas               on the wagon: Drawn Cut, Through the Canvas
//   galHalf, galUlt                  the wind turns, and the gap
//
// a.sf.gal says what the pictures need to know: { id, p (1 walk, 2 canter, 3 gallop), s (seconds from beat to beat), pre (the beat it starts on), up (getting on the horse first), B (beats), T (seconds), who }
const GAL_X = 455, GAL_ON = 376, GAL_B = [0, 0.9, 0.7, 0.5], GAL_UP = 1.0, GAL_POST = [388, 340, 288, 236, 184];
const GAL_BT = {
  galLevel: [null, [[2], [3]], [[2, 3], [3, 4], [2, 4]], [[2, 3, 4], [2, 3, 5], [2, 4, 5]]], galOver: [[2, 3], [3, 4]], galBrand: [[2, 3, 4], [2, 3, 5], [2, 4, 5]], galRope: [[2, 3], [2, 4], [3, 4]], galWheel: [[3], [4]],
  galDraw: [[1.1, 1.6], [1.1, 1.95], [1.45, 1.95]], galCanvas: [[1.2, 1.7, 2.4], [1.2, 1.9, 2.4], [1.55, 2.25, 2.75]],
};
// the first thing she does, in beats: how many knocks at a walk, at a canter, and at a gallop on the way back
const GAL_ONE = { n: [2, 3, 4], post: [0, 1, 2, 3, 4, 3, 2, 1, 0], end: 1.5 };
const GAL_HALF = { see: 0.9, in: 2.3, turn: 2.75, out: 3.3, her: 3.6, end: 5.2 };
const GAL_GAP = { line: 0.7, edge: 5.5, T: [6.0, 6.5, 7.5, 8.0, 9.0, 11.0], step: 11.75, on: 12.5, end: 3.4 };
// after a saber move: she's back at the end of the wagon, whistles, the horse is there, she's on it (from its last hit)
const GAL_BACK = { back: 0.5, call: 0.75, foot: 1.35, on: 1.95, end: 2.5 };
const galOf = F => F && F.units.find(u => u.kind === 'arOutrider'), galSec = u => GAL_B[u.galP || 1], galPh = (u, t) => (u.galH || 0) + (t - (u.galHT || 0)) / galSec(u);
function galPace(F, u, p, at = F.t) { u.galH = galPh(u, at); u.galHT = at; u.galP = p; fightEmit(F, 'galPace', { unit: u, p }); }
// from t to the next beat that's at least so far away
const galLead = (u, t, least = 0.04) => { const s = galSec(u), h = galPh(u, t); return (Math.ceil(h + least / s - 1e-6) - h) * s; };
// whoever's on the wagon (somebody being towed behind it isn't, unless there's nobody else)
const galRow = F => { const L = F.living('hero').filter(h => !h.galTow); return L.length ? L : F.living('hero'); };
const galOne = (F, a) => { const R = galRow(F); return R.includes(a.want) ? a.want : R.includes(a.target) ? a.target : R[Math.floor(F.rng() * R.length)]; };
const galWho = (F, a, n) => { const R = galRow(F), w = galOne(F, a); return foeWild([w].concat(R.filter(h => h !== w)), n, F.rng); };
function galLoose(F, h) { if (!h || !h.galTow) return; h.galTow = false; fightEmit(F, 'galLoose', { unit: h }); }
// back on the horse, there and then
function galSeat(F, u, p) { u.galOn = false; u.x = GAL_X; if (p) galPace(F, u, p); arShut(F, u); }
// off it, at the end of the wagon with you
function galLand(F, u, why) { u.galOn = true; u.x = GAL_ON; if (why === 'gap') u.arLast = -9; galPace(F, u, 2); arOpen(F, u, why); fightEmit(F, 'galOff', { unit: u, why }); }
const galSet = (F, a, L, gal, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, gal }, o));
// an attack from the horse: when its beats are. least: how long it needs before the first one can start
function galGo(F, a, id, L) { const u = a.actor, up = u.galOn ? GAL_UP : 0, was = u.galOn; if (was) galSeat(F, u, u.arHalf ? 2 : 1); const p = u.galP || 1, s = galSec(u), pre = galLead(u, a.t0, up || 0.04), B = jgBeat(F, a, L || GAL_BT[id]); return { id, p, s, pre, up, B, T: B.map(n => pre + n * s) }; }
function galLevelPlan(F, a) { const u = a.actor, g = galGo(F, a, 'galLevel', GAL_BT.galLevel[u.galOn ? (u.arHalf ? 2 : 1) : u.galP || 1]), n = g.T.length, W = n === 1 ? [galOne(F, a)] : galWho(F, a, n), str = [0, 1.05, 0.915, 0.91][g.p]; galSet(F, a, g.T.map((T, i) => sfkB(a, T, W[i], { galN: i, wt: n === 1 ? 13 : 9, str, big: n === 1, ranged: true })), Object.assign(g, { who: W })); }
// (over all of you from right to left. The back feet can come down where the front ones did, or one to the right of that, never two)
function galOverPlan(F, a) { const g = galGo(F, a, 'galOver'), A = galOne(F, a), L = galRow(F).filter(h => h.x <= A.x + 60), B = L[Math.floor(F.rng() * L.length)] || A; galSet(F, a, [A, B].map((h, i) => sfkB(a, g.T[i], h, { galN: i, wt: 13, str: 0.91, big: true, ranged: true })), Object.assign(g, { who: [A, B] })); }
function galBrandPlan(F, a) { const g = galGo(F, a, 'galBrand'), W = galWho(F, a, 3); galSet(F, a, g.T.map((T, i) => sfkB(a, T, W[i], { galN: i, wt: 8, mag: 2.25, el: 'fire', ranged: true, inflict: { id: 'burn', n: 1 } })), Object.assign(g, { who: W })); }
function galRopePlan(F, a) { const g = galGo(F, a, 'galRope'), h = galOne(F, a); galSet(F, a, g.T.map((T, i) => sfkB(a, T, h, { galN: i, galR: i + 1, wt: i ? 12 : 6, str: i ? 0.9 : 0.52, big: !!i, ranged: true })), Object.assign(g, { who: [h, h] })); }
function galWheelPlan(F, a) { const g = galGo(F, a, 'galWheel'); galSet(F, a, rfeAll(F, a, g.T[0], { galN: 0, wt: 16, str: 1.06 }), Object.assign(g, { who: F.living('hero').slice() })); }
function galDrawPlan(F, a) { const T = jgBeat(F, a, GAL_BT.galDraw), h = galOne(F, a); galSet(F, a, T.map((q, i) => sfkB(a, q, h, { galN: i, wt: i ? 13 : 9, str: 0.91, big: !!i, ranged: true })), { id: 'galDraw', T, who: [h, h], pre: 0, up: 0, p: a.actor.galP }); }
function galCanvasPlan(F, a) { const T = jgBeat(F, a, GAL_BT.galCanvas), W = galWho(F, a, 3); galSet(F, a, T.map((q, i) => sfkB(a, q, W[i], { galN: i, wt: 9, str: 0.91, ranged: true })), { id: 'galCanvas', T, who: W, pre: 0, up: 0, p: a.actor.galP }); }
function galUltPlan(F, a) {
  const u = a.actor, was = u.galOn; for (const h of F.living('hero')) galLoose(F, h); if (was) galSeat(F, u); galPace(F, u, 3, a.t0); const pre = galLead(u, a.t0), T = GAL_GAP.T.map(q => q + pre), W = galWho(F, a, 5);
  galSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { galN: i, wt: 9, str: 0.655 + 0.005 * i, big: i > 2, ranged: true })).concat(rfeAll(F, a, T[5], { wt: 18, str: 1.07, galZ: true })), { id: 'galUlt', p: 3, s: GAL_B[3], pre, up: was ? GAL_UP : 0, T, who: W, edge: GAL_GAP.edge + pre });
}
const galM = (name, plan, o) => Object.assign({ name, who: 'arOutrider', ranged: true, delay: 0.95, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o);
const galBare = (name, plan) => ({ name, who: 'arOutrider', ranged: true, delay: 0.95, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const [gal, end] = plan(F, a); a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, gal }; a.move = Object.assign({}, a.move, { end }); }, lead: [], blows: [], tail: [], end: 6 });
{
  const load = () => {
    Object.assign(MOVES, {
      // two knocks at a walk, three at a canter, four at a gallop. The pace changes on a beat, so it never skips one
      galFirst: galBare('Three Paces', (F, a) => { const u = a.actor, pre = galLead(u, a.t0), [n1, n2, n3] = GAL_ONE.n, t1 = pre + n1 * GAL_B[1], t2 = t1 + n2 * GAL_B[2], t3 = t2 + n3 * GAL_B[3], T = []; for (let i = 1; i <= n1; i++) T.push(pre + i * GAL_B[1]); for (let i = 1; i <= n2; i++) T.push(t1 + i * GAL_B[2]); for (let i = 1; i <= n3; i++) T.push(t2 + i * GAL_B[3]); for (const [t, p] of [[t1, 2], [t2, 3], [t3 + 0.5, 1]]) se5Due(F, a.t0 + t, () => { if (!u.down) galPace(F, u, p, a.t0 + t); }); return [{ id: 'galFirst', p: 1, s: GAL_B[1], pre, up: 0, T, who: [], turn: [t1, t2, t3] }, t3 + GAL_ONE.end]; }),
      galHalf: galBare('THE WIND TURNS', (F, a) => { const u = a.actor, was = u.galOn; for (const h of F.living('hero')) galLoose(F, h); if (was) galSeat(F, u); galPace(F, u, 3, a.t0); return [{ id: 'galHalf', p: 3, s: GAL_B[3], pre: 0, up: was ? GAL_UP : 0, T: [], who: [] }, GAL_HALF.end]; }),
      galLevel: galM('Level', galLevelPlan, RFE_ROW), galOver: galM('Over the Wagon', galOverPlan, Object.assign({}, RFE_ROW, { end: 2.0 })), galBrand: galM('Firebrand', galBrandPlan, RFE_ROW), galRope: galM('Rope', galRopePlan, { end: 1.6 }), galWheel: galM('Back Wheel', galWheelPlan, Object.assign({}, RFE_ROW, { end: 1.7 })),
      galDraw: galM('Drawn Cut', galDrawPlan, { end: GAL_BACK.end }), galCanvas: galM('Through the Canvas', galCanvasPlan, Object.assign({}, RFE_ROW, { end: GAL_BACK.end + 0.3 })), galUlt: galM('THE GAP', galUltPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: GAL_GAP.end })),
    });
    const RIDE = [null, [['galLevel', 3], ['galRope', 2.4], ['galBrand', 2.4], ['galOver', 1.6], ['galWheel', 1.5]], [['galOver', 3], ['galBrand', 2.6], ['galRope', 2.6], ['galLevel', 2.4], ['galWheel', 1.7]], [['galLevel', 4], ['galBrand', 2.6], ['galOver', 2.6], ['galRope', 1.6], ['galWheel', 1.1]]];
    arEnemy('arOutrider', {
      name: 'The Outrider, at Full Gallop', hp: 54000, str: 112, spd: 38, def: 20, res: 17, stagger: 92, weak: ['frost'], resist: ['fire'], x: GAL_X, y: 0, row: true, half: 'galHalf', big: 'galUlt',
      moves: ['galLevel', 'galOver', 'galBrand', 'galRope', 'galWheel', 'galDraw', 'galCanvas', 'galUlt'], drill: ['galLevel', 'galOver', 'galBrand', 'galRope', 'galWheel', 'galDraw', 'galCanvas', 'galUlt'],
      say: 'Every blow lands on a hoofbeat, so listen to how fast she\'s riding. Block a whole attack clean and she speeds up. Do it at a gallop and she comes off onto the wagon with you.',
      ai: (F, u) => { const m = u.mem; if (!m.galMet) { m.galMet = true; if (!u.arHalf) return sfkSay(u, 'galFirst'); } if (u.galOn) { const id = m.galSb === 'galDraw' ? 'galCanvas' : m.galSb ? 'galDraw' : F.rng() < 0.5 ? 'galDraw' : 'galCanvas'; m.galSb = id; return sfkSay(u, id); } return sfkPick(F, u, RIDE[u.galP || 1]); },
      set: (F, u, id) => { u.mem.galMet = true; if (id === 'galDraw' || id === 'galCanvas') { if (!u.galOn) { u.galOn = true; u.x = GAL_ON; u.arOpen = true; galPace(F, u, 2); fightEmit(F, 'galOff', { unit: u, quick: true }); } } }, setHalf: (F, u, quick) => { if (quick && (u.galP || 1) < 2) galPace(F, u, 2); },
      hit: (F, u, a, b) => { if (b.def.galR === 1 && arThrough(b)) { const z = a.blows.find(q => q.def.galR === 2); if (z) z.def.str = 0.5; } if (b.def.galR !== 2 || !arThrough(b)) return; const one = a.blows.find(q => q.def.galR === 1), h = b.tgt || a.target; if (one && arThrough(one) && h && !h.down) { h.galTow = true; h.slow = Math.max(h.slow || 0, 1); fightEmit(F, 'galTow', { unit: h, from: u }); } },
      // (open the whole time she's on the wagon: her own turn there doesn't close her up again)
      shut: (F, u) => { if (u.galOn) u.arOpen = true; },
      end: (F, u, a, R) => {
        const id = a.id, on = u.arHalf ? 2 : 1; if (!/^gal/.test(id)) return; if (id === 'galFirst') { if (u.galP !== 1) galPace(F, u, 1); return; } if (id === 'galHalf') return galPace(F, u, 2); if (id === 'galUlt') return galLand(F, u, 'gap');
        if (id === 'galDraw' || id === 'galCanvas') { if (!u.broken) galSeat(F, u, on); return; }
        if (!R.all || u.broken) return; if ((u.galP || 1) < 3) { galPace(F, u, u.galP + 1 || 2); fightEmit(F, 'galFaster', { unit: u, p: u.galP }); } else if (arCan(u)) galLand(F, u, 'gallop');
      },
      stat: (F, u, add) => { if (!u.galOn) add(['', 'galWalk', 'galCanter', 'galGallop'][u.galP || 1]); },
      // (one more clean gallop and she's down here with you: the big ones keep till then)
      auto: (F, u, id, m, t) => { const c = (m && m.cost) || 0; return !t.galOn && !t.arBig && (t.galP || 1) === 3 ? -(m && m.ult ? 12 : c > 1 ? 2.5 * c : 0) : 0; },
    });
    arFights('arOutrider', 'arwagon');
    sfkGloss([{ id: 'galWalk', name: 'Walk', icon: 'galWalk', short: 'Her horse is walking. Her blows land on slow hoofbeats.', full: 'Her horse is walking, and every blow of hers lands on a hoofbeat. Block a whole attack clean and she goes up to a canter.' },
      { id: 'galCanter', name: 'Canter', icon: 'galCanter', short: 'Her horse is cantering. The hoofbeats come a little quicker.', full: 'Her horse is cantering, and every blow of hers lands on a hoofbeat. Block a whole attack clean and she goes up to a gallop.' },
      { id: 'galGallop', name: 'Gallop', icon: 'galGallop', short: 'Flat out. Block a whole attack clean and she comes off the horse.', full: 'Her horse is going flat out, and every blow of hers lands on a hoofbeat. Block a whole attack clean and she comes off onto the wagon with you, open.' },
      { id: 'galTow', name: 'Towed', icon: 'galTow', short: 'Dragged along behind the wagon until their next turn, which comes later.', full: 'Dragged along behind the wagon on a rope. It ends on their next turn, and that comes later than it would have.' }]);
    SFK_STAT.push((F, u, add) => { if (u.galTow) add('galTow'); });
    // their turn's come: back up the rope and onto the wagon
    const fn0 = fightNextTurn; fightNextTurn = function (F) { const r = fn0.apply(this, arguments), u = F.turn; if (u && u.galTow) galLoose(F, u); return r; };
    const fh0 = fightHurt; fightHurt = function (F, u) { const r = fh0.apply(this, arguments); if (u && u.galTow && u.down) galLoose(F, u); if (u && u.down && u.kind === 'arOutrider') for (const h of F.units) galLoose(F, h); return r; };
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
