'use strict';
// THE ASH KNIGHT (docs/plan/88-arena-salt-glass-last.md 6.3, The Last's third round): moves, rule and mind (data and engine only). The place: js/fields-arena-ash.js. Him: ar-knight.js, what his attacks do: ar-knight-fx.js, the half, his arrival and his fall: ar-knight-up.js, the big move: ar-knight-big.js, tells and sounds: ar-knight-hooks.js. Names start with akn.
//
// A black dragon who stands up and fights like a knight, with a sword as long as he is.
//
// THE RULE: WHERE HIS SWORD STOPS IS WHERE HIS NEXT ATTACK STARTS. High, low or behind him, and each of the three has its own two attacks.
//  - his first turn goes through all three, ten steps away from you;
//  - block the last hit of an attack clean (block, not dodge) and you knock the sword away: from high or low it ends up behind him, from behind it ends up low;
//  - three attacks in a row like that and it sticks in the ground. He's open until his next turn. It comes out with one more notch in it, over his head;
//  - at half it breaks where the notch is deepest. From then on it's two swords, each in a place of its own, and a turn of his is two attacks: one from where the right one is, then one from where the left one is. Knock both away in one turn and they lock together, and he's open;
//  - at a fifth he lets go of both, and goes down on all fours.
//
//   aknFirst  Three Places    one swing from each of them, and nobody's near enough
//   aknFell   Felling         high: straight down                    aknDown  Down Again   high: down one side of him, over his head, down the other
//   aknPlow   Plow            low: through the ground toward you     aknTear  Tear Up      low: out of the ground right in front of you
//   aknTurn   Full Turn       behind: all the way round him          aknIn    Close In     behind: in under it, and the end of the handle after it
//   aknWing   Torn Wing       from anywhere: one wing, and all the ash gets up
//   aknHalf   the sword breaks · aknTwo two of those in one turn (its name on the card is both of theirs) · aknFours his big move
//
// a.sf.akn says what the pictures need to know: { id, parts: [{ id, s which sword (A the whole one or the right half, B the left half), t0 when it starts, T each hit, who, from, to, kn when it was knocked away }], stick when it stuck, lock when they locked }
const AKN_X = 462, AKN_MOST = 3;
const AKN_AT = { aknFell: 'high', aknDown: 'high', aknPlow: 'low', aknTear: 'low', aknTurn: 'behind', aknIn: 'behind' }, AKN_TO = { aknFell: 'low', aknDown: 'low', aknPlow: 'high', aknTear: 'high', aknTurn: 'behind', aknIn: 'behind' }, AKN_OFF = { high: 'behind', low: 'behind', behind: 'low' };
const AKN_FROM = { high: ['aknFell', 'aknDown'], low: ['aknPlow', 'aknTear'], behind: ['aknTurn', 'aknIn'] };
const AKN_BT = {
  aknFell: [[1.9], [2.3], [2.7]], aknDown: [[1.7, 2.6], [1.7, 3.0], [2.1, 3.0]], aknPlow: [[1.3, 1.9, 2.5], [1.3, 1.9, 2.9], [1.3, 2.3, 2.9]], aknTear: [[1.6], [2.0], [2.4]],
  aknTurn: [[1.6, 2.1, 2.6], [2.0, 2.5, 3.0], [1.6, 2.1, 3.0]], aknIn: [[1.4, 2.0], [1.4, 2.4], [1.8, 2.4]], aknWing: [[1.3, 1.9, 2.4], [1.3, 1.9, 2.8], [1.3, 2.3, 2.8]],
};
// his first turn: when each swing goes through, and when he's done
const AKN_ONE = { T: [1.35, 2.75, 4.75], end: 5.9 };
// THE SWORD BREAKS. up he takes it over his head, down it comes down on the rock and breaks, land the front half stands in the ground, look he looks at what he's holding, walk he goes over, grip his claw's round the blade, pull it's out, end
const AKN_HALF = { up: 0.75, down: 1.45, land: 2.75, look: 2.1, walk: 3.35, grip: 4.45, pull: 5.2, end: 6.6 };
// ON ALL FOURS. in both halves are in the ground, go he's let go of them, bend his back bends, fours he's down on all four, open both wings are open, run he's on the wall, T the hits, up he's off the wall and in the air, dive he shuts his wings, sky the clouds are open, stand he's up again, out both halves are out of the ground
const AKN_BIG = { in: 0.9, go: 1.45, bend: 1.9, fours: 2.75, open: 3.7, run: 4.95, T: [5.8, 6.4, 7.3, 7.8, 9.2, 9.7, 10.5, 13.4], up: 8.25, high: 11.3, dive: 12.45, sky: 13.9, stand: 15.6, out: 16.6, end: 4.3 };
const aknIs = u => !!u && u.kind === 'arKnight', aknOf = F => F && F.units.find(aknIs);
// how hard each blow is. At the level this is meant for, 1 takes about 86% of the weakest of you (tools/arena-dmg.js each=1). One that's missed never kills from full health, two do
const AKN_STR = { aknFell: 0.98, aknDown: 0.86, aknPlow: 0.82, aknTear: 0.96, aknTurn: 0.88, aknIn: 0.84, aknWing: 0.8, two: 0.88, four: 0.62, last: 1.02 };
const AKN_WT = { aknFell: 20, aknDown: 14, aknPlow: 11, aknTear: 18, aknTurn: 15, aknIn: 11, aknWing: 9 };
const aknGet = (u, s) => (s === 'B' ? u.aknB || 'low' : u.aknA || 'high');
function aknPut(F, u, s, p) { u[s === 'B' ? 'aknB' : 'aknA'] = p; }
const aknRows = F => F.living('hero').slice().sort((p, q) => q.y - p.y || q.x - p.x);
// ONE ATTACK from t0 on, with the sword s, k as hard as when it's his whole turn. not: who the attack before it went for (this one's for somebody else, if there is somebody)
function aknPart(F, a, id, s, t0, k, n, not) {
  const u = a.actor, B = jgBeat(F, { actor: u, id }, AKN_BT[id]).map(t => t + t0), from = AKN_AT[id] || aknGet(u, s), to = AKN_TO[id] || from; aknPut(F, u, s, from);
  const O = F.living('hero').filter(h => h !== not), one = not && O.length ? O[Math.floor(F.rng() * O.length)] : sfkOne(a), def = i => ({ wt: AKN_WT[id], str: AKN_STR[id] * k, big: id !== 'aknWing' && id !== 'aknPlow', ranged: true, el: id === 'aknPlow' ? 'fire' : id === 'aknWing' ? 'wind' : undefined, akn: { id, s, p: n, i } });
  let L; if (id === 'aknTurn') { const R = aknRows(F); L = R.map((h, i) => sfkB(a, B[Math.min(i, 2)], h, def(i))); } else if (id === 'aknPlow' || id === 'aknWing') { const W = not ? foeWild(O.length ? O.slice().sort(() => F.rng() - 0.5).concat(not.down ? [] : [not]) : [one], 3, F.rng) : jgWho(F, a, 3); L = B.map((t, i) => sfkB(a, t, W[i], def(i))); } else L = B.map((t, i) => sfkB(a, t, one, def(i)));
  L[L.length - 1].def.akn.z = true; return { L, part: { id, s, t0, T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), from, to, kn: null } };
}
const aknSet = (F, a, L, akn, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, akn: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), notch: a.actor.aknK || 0, two: !!a.actor.aknTwo }, akn) }, o));
const aknPlan = (F, a) => { const q = aknPart(F, a, a.id, 'A', 0, 1, 0); aknSet(F, a, q.L, { id: a.id, parts: [q.part] }); };
function aknPair(F, u) {
  const m = u.mem, ago = m.aknAgo || (m.aknAgo = {}), pick = (p, no) => { const L = AKN_FROM[p].concat('aknWing').filter(id => id !== no).map(id => [id, id === 'aknWing' ? (no === 'aknWing' || (m.aknTurnN || 0) - (ago.aknWing ?? -2) < 3 ? 0 : 1) : 1.2 + Math.min(3, (m.aknTurnN || 0) - (ago[id] ?? -3))]); let r = F.rng() * L.reduce((s, q) => s + q[1], 0); for (const [id, w] of L) { r -= w; if (r <= 0) return id; } return L[0][0]; };
  m.aknTurnN = (m.aknTurnN || 0) + 1; const x = pick(aknGet(u, 'A')), y = pick(aknGet(u, 'B'), x); ago[x] = ago[y] = m.aknTurnN; return [x, y];
}
function aknTwoPlan(F, a) {
  const u = a.actor, [x, y] = aknPair(F, u), p = aknPart(F, a, x, 'A', 0, AKN_STR.two, 0), W = p.part.who, one = W.every(h => h === W[0]) ? W[0] : null, q = aknPart(F, a, y, 'B', p.part.T[p.part.T.length - 1], AKN_STR.two, 1, one);
  aknSet(F, a, p.L.concat(q.L), { id: 'aknTwo', parts: [p.part, q.part] }); a.move = Object.assign({}, a.move, { name: MOVES[x].name + ', ' + MOVES[y].name });
}
function aknFoursPlan(F, a) {
  const T = AKN_BIG.T, W = jgWho(F, a, 7); aknSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: i < 4 ? 11 : 8, str: AKN_STR.four, big: i < 4, ranged: true, el: i < 4 ? undefined : 'wind', akn: { id: 'four', i } })).concat(rfeAll(F, a, T[7], { wt: 24, str: AKN_STR.last, big: true, crash: true, akn: { id: 'four', i: 7, z: true } })), { id: 'aknFours', parts: [] }, { holdPc: true });
}
const aknBare = (name, end, id, akn) => ({ name, who: 'arKnight', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, akn: Object.assign({ id, T: [], who: [], parts: [], notch: a.actor.aknK || 0 }, akn) }; }, lead: [], blows: [], tail: [], end });
const aknMv = (name, plan, o) => Object.assign({ name, who: 'arKnight', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.7 }, o);
function aknNext(F, u) {
  const m = u.mem; if (!m.aknMet) { m.aknMet = true; return sfkSay(u, 'aknFirst'); } if (u.aknTwo) return sfkSay(u, 'aknTwo');
  return sfkPick(F, u, AKN_FROM[aknGet(u, 'A')].map(id => [id, 3]).concat([['aknWing', sfkAgo(u, 'aknWing') > 3 && (m.n || 0) > 2 ? 1.5 : 0]]));
}
// two swords from here on. quick: practice, it has already happened
const aknSplit = (F, u) => { u.aknTwo = true; u.aknRow = 0; u.aknStuck = false; u.aknA = 'low'; u.aknB = 'high'; };
const aknDay = (F, u, quick) => { if (u.aknDay) return; u.aknDay = true; u.aknA = u.aknB = 'high'; fightEmit(F, 'aknDay', { unit: u, quick: !!quick }); };
{
  const load = () => {
    Object.assign(MOVES, {
      aknFirst: aknBare('Three Places', AKN_ONE.end, 'aknFirst', { at: AKN_ONE.T }), aknHalf: aknBare('THE SWORD BREAKS', AKN_HALF.end, 'aknHalf'),
      aknFell: aknMv('Felling', aknPlan), aknDown: aknMv('Down Again', aknPlan), aknPlow: aknMv('Plow', aknPlan, RFE_ROW), aknTear: aknMv('Tear Up', aknPlan), aknTurn: aknMv('Full Turn', aknPlan, Object.assign({}, RFE_ROW, { wild: false, end: 1.9 })), aknIn: aknMv('Close In', aknPlan), aknWing: aknMv('Torn Wing', aknPlan, RFE_ROW),
      aknTwo: aknMv('Both Swords', aknTwoPlan, Object.assign({}, RFE_ROW, { end: 1.8 })), aknFours: aknMv('ON ALL FOURS', aknFoursPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: AKN_BIG.end })),
    });
    const N = ['aknFell', 'aknDown', 'aknPlow', 'aknTear', 'aknTurn', 'aknIn', 'aknWing', 'aknTwo', 'aknFours'];
    arEnemy('arKnight', {
      name: 'The Ash Knight', hp: 97000, str: 203, spd: 56, def: 30, res: 28, stagger: 100, weak: ['water'], resist: ['fire'], x: AKN_X, y: 0, half: 'aknHalf', big: 'aknFours', bigAt: 0.2, ai: aknNext, moves: N, drill: N, late: ['aknTwo', 'aknFours'],
      say: 'Where his sword stops is where his next attack starts: high, low or behind him. Block the last hit of an attack clean and you knock it away. Do that three attacks in a row and it sticks in the ground.',
      set: (F, u, id) => { u.mem.aknMet = true; if (AKN_AT[id]) u.aknA = AKN_AT[id]; }, setHalf: (F, u) => aknSplit(F, u),
      start: (F, u, a) => { if (a.id === 'aknFirst') [[AKN_ONE.T[0], 'low'], [AKN_ONE.T[1], 'high'], [AKN_ONE.T[1] + 1.1, 'behind']].forEach(([t, p]) => se5Due(F, a.t0 + t, () => { u.aknA = p; })); },
      hit: (F, u, a, b) => {
        const d = b.def.akn, K = a.sf && a.sf.akn; if (!d || !K) return;
        // (nobody left standing before the last of the big move: he doesn't come down again, and it's over)
        if (d.id === 'four') { if (!d.z && !F.living('hero').length) { K.stop = b.L - a.t0; se5Due(F, F.t + 0.05, () => { if (F.act === a && a.endT != null) a.endT = Math.min(a.endT, F.t + 1.6); }); }
          // (and if that was the end of him, he lands between his two swords and stays there)
          if (d.z) se5Due(F, F.t + 1.55, () => { if (F.act === a && u.down && a.done) a.endT = Math.min(a.endT, F.t + 0.1); }); return; }
        if (!d.z) return; const p = K.parts[d.p], t = b.L - a.t0, ok = arBlock(b); if (!p || p.done) return; p.done = true; if (ok) p.kn = t; aknPut(F, u, p.s, ok ? AKN_OFF[p.from] : p.to);
        if (u.aknTwo) { if (ok && K.parts.length > 1 && K.parts.every(q => q.kn != null) && arCan(u)) { K.lock = t; u.aknA = 'high'; u.aknB = 'low'; } }
        else { u.aknRow = ok ? (u.aknRow || 0) + 1 : 0; if (u.aknRow >= AKN_MOST && arCan(u)) { K.stick = t; u.aknRow = 0; u.aknStuck = true; u.aknK = (u.aknK || 0) + 1; u.aknA = 'high'; } }
        fightEmit(F, 'aknEdge', { unit: u, s: p.s, off: ok, n: u.aknRow || 0, by: b.struckU || b.tgt, lock: K.lock != null, stick: K.stick != null });
      },
      end: (F, u, a) => { const K = a.sf && a.sf.akn; if (!K) return; for (const p of K.parts) if (!p.done) aknPut(F, u, p.s, p.to); if (a.id === 'aknFours' && a.blows.some(b => b.def.akn.z && b.grade)) aknDay(F, u); if (K.stick != null) arOpen(F, u, 'stuck'); if (K.lock != null) { u.aknLock = true; arOpen(F, u, 'locked'); } },
      shut: (F, u) => { if (u.aknStuck || u.aknLock) fightEmit(F, 'aknOut', { unit: u, two: !!u.aknLock }); u.aknStuck = u.aknLock = false; },
      stat: (F, u, add) => { if (u.aknStuck) add('aknStuck'); else add({ high: 'aknHigh', low: 'aknLow', behind: 'aknBehind' }[aknGet(u, 'A')]); if (u.aknTwo) add({ high: 'aknHigh2', low: 'aknLow2', behind: 'aknBehind2' }[aknGet(u, 'B')]); else if (u.aknRow) add('aknRow', u.aknRow); },
      // (auto-battle: with two knocked away already he's about to be open, so an ultimate waits for that. And none of it just above where his health stops)
      auto: (F, u, id, m, t) => { if (!m || !m.ult) return 0; const f = Math.max(0, t.hp - arFloor(F, t)) / t.hpMax; if (f < 0.05) return -30; return !t.arOpen && !t.aknTwo && t.aknRow === 2 ? -6 : 0; },
      kit: { pickY: 78, bossy: true },
    });
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = aknOf(F); if (u && u.aknA == null) { u.aknA = 'high'; u.aknRow = 0; u.aknK = 0; } return F; };
    arFights('arKnight', 'arash');
    const two = ' Once there are two swords, he does one attack from where the right one is, then one from where the left one is. Knock both away in the same turn and they lock together, which leaves him open.', off = ' Block the last hit of an attack clean (a dodge doesn\'t count) and you knock it ', G = (id, name, short, full) => ({ id, name, icon: id, short, full });
    const P = [['High', 'High', 'over his head', 'Felling or Down Again', 'behind him'], ['Low', 'Low', 'down in front of him', 'Plow or Tear Up', 'behind him'], ['Behind', 'Behind Him', 'behind him', 'Full Turn or Close In', 'low']];
    sfkGloss(P.flatMap(([k, n, w, m, o]) => [G('akn' + k, 'Sword ' + n, `His sword is ${w}. From there he can do ${m}.`, `His next attack starts where his sword is. It's ${w}, so it'll be ${m}. The only other thing he can do is Torn Wing.${off}${o}.`), G('akn' + k + '2', 'Left Sword ' + n, `The left one is ${w}. From there he can do ${m}.`, `His second attack this turn starts where the left sword is. It's ${w}, so it'll be ${m}. The only other thing he can do is Torn Wing.${two}`)]).concat([
      G('aknRow', 'Knocked Away', 'How many attacks in a row you\'ve knocked his sword away.', 'How many attacks in a row you\'ve knocked his sword away. Block the last hit of an attack clean to do it (a dodge doesn\'t count). At three it sticks in the ground, and he\'s open until his next turn. If one gets by, the count starts again.'),
      G('aknStuck', 'Stuck in the Ground', 'His sword is stuck. When it comes out it\'ll be over his head.', 'His sword is stuck in the ground and he\'s open until he gets it out on his next turn. When it comes out it\'ll be over his head, so he\'ll do Felling or Down Again.')]));
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
