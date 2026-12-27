'use strict';
// THE BLACK SUN AT NOON (docs/plan/87-arena-stone-fire-sky.md 2.4, Fire, round 4): moves, rule and mind (data and engine only). The place: js/fields-arena-noon.js. Him: ar-blacksun.js, the seven people: ar-blacksun-up.js, effects: ar-blacksun-fx.js, tells and sounds: ar-blacksun-hooks.js. Names start with blx.
//
// White desert, no shade anywhere, and a black dragon coiled round the sun. The seven swords he used to wear stand in the sand in a ring.
//
// THE RULE: SEVEN PEOPLE CARRIED THOSE SWORDS, AND EACH OF THEM HAS ONE CUT. When he calls a sword, whoever carried it stands up out of the sand and makes it, always with the same timing (BLX_MAN).
//  - block or dodge every hit of somebody's cut clean and they're free (u.blxFree). After each of his turns one of them goes and cuts him, two once there are four;
//  - he calls one at a time, two from his fourth turn on, three in his second half. They stand up together and go one at a time: the next one starts when the one before has landed;
//  - nobody left to call: two of his own moves, one straight after the other (blxPair).
//
//   blxRun .. blxOld   one of the seven · blxTwo, blxThree   more of them
//   blxShade   Shade              he goes over, low, and then the tail
//   blxFire    White Fire         the sand turns to black glass on its way to you. The edge of the black is the hit
//   blxUnder   Under the Sand     his back comes up under one of you after another (only on the ground)
//   blxLie     ROUND THE SUN      the half: he goes up and closes himself round it (u.blxUp, u.arHigh: swords do half). Break him and he falls: open, and on the sand till his next turn
//   blxLight   Light, Straight Down   a thin line, and the whole column follows it 0.9 later, always · blxFlare   Flares
//   blxNoon    NOON               the ring of swords is a sundial and his shadow is the hand of it. After it he's on the sand again for good
//
// a.sf.bx says what the pictures need to know: { id, up (he starts it from the sun), rise (seconds he needs to get back up there first), S: [{ id: a person or one of his moves, man, at: when it starts, T: its hits, who }], T, who, free }. Its clock is the attack's own (arS)
const BLX_X = 486, BLX_CALL = 0.85, BLX_RISE = 1.3, BLX_LINE = 0.9;
// NOON's clock: the shadow turns BLX_W degrees a second from `turn` on and gets to the seven swords at T. The ring of swords stands where that says, so the gaps in it aren't even
const BLX_NOON = { up: 1.2, stand: [1.0, 2.6], neck: 3.0, grow: [4.0, 4.9], turn: 4.95, T: [6.0, 6.7, 7.5, 8.2, 9.1, 9.7, 10.5], short: 10.62, under: 11.75, rim: 11.85, all: 13.0, back: 0.45, end: 1.5 }, BLX_W = 62, BLX_A0 = 40.5;
const BLX_C = { x: 300, y: 268, rx: 208, ry: 60 }, blxDeg = T => BLX_A0 + BLX_W * (T - BLX_NOON.T[0]);
// in the order the shadow gets to them. T: the hits, from the moment they start to move
const BLX_IDS = ['drag', 'old', 'left', 'run', 'spin', 'jump', 'big'];
const BLX_MAN = {
  run: { name: 'The One Who Runs', T: [1.0, 1.5], str: 0.98, wt: 9 }, big: { name: 'The Big One', T: [1.8], str: 1.02, wt: 14, big: true }, jump: { name: 'The One Who Jumps', T: [2.2], str: 1.02, wt: 13, big: true }, drag: { name: 'The One Who Drags It', T: [1.5, 2.1], str: 0.97, wt: 9 },
  left: { name: 'The Left-Handed One', T: [1.3], str: 1, wt: 9 }, spin: { name: 'The One Who Spins', T: [1.2, 1.7, 2.2], str: 0.96, wt: 8 }, old: { name: 'The Old One', T: [2.5], str: 1.05, wt: 15, big: true },
};
const BLX_MV = { run: 'blxRun', big: 'blxBig', jump: 'blxJump', drag: 'blxDrag', left: 'blxLeft', spin: 'blxSpin', old: 'blxOld' };
// where each sword stands
const BLX_RING = {}; BLX_IDS.forEach((k, i) => { const a = blxDeg(BLX_NOON.T[i]); BLX_RING[k] = { i, a, x: Math.round(BLX_C.x + BLX_C.rx * Math.cos(a * Math.PI / 180)), y: Math.round(BLX_C.y + BLX_C.ry * Math.sin(a * Math.PI / 180)) }; });
const BLX_BT = {
  blxShade: [[1.5, 2.1, 2.6], [1.5, 2.0, 2.8], [1.85, 2.35, 2.95]], blxFire: [[1.6, 2.1, 2.7], [1.6, 2.4, 2.9], [1.95, 2.45, 3.05]], blxUnder: [[1.4, 1.9, 2.6], [1.4, 2.2, 2.7], [1.75, 2.25, 2.95]],
  blxLight: [[1.7, 2.2, 2.9], [1.7, 2.5, 3.0], [2.05, 2.55, 3.25]], blxFlare: [[1.3, 1.8, 2.5, 3.0], [1.3, 2.0, 2.5, 3.2], [1.65, 2.15, 2.65, 3.35]],
};
// ROUND THE SUN. low: he gathers, go: off the ground, on: his head's at the sun, dark: the sky closes in, shut: he's all the way round it
const BLX_LIE = { low: 0.35, go: 0.75, on: 1.75, dark: [1.7, 3.3], shut: 3.3, end: 4.6 };
// the first thing he does: the big one gets up and cuts at nothing
const BLX_ONE = { man: 'big', x: 338, y: 296, end: 4.7 };
const BLX_HELP = { go: 1.05, hit: 0.5 };          // (somebody free: how long before his turn's over they set off, and how long after that they cut him)
const blxIs = u => !!u && u.kind === 'arBlacksun', blxOf = F => F && F.units.find(blxIs), blxFreeOf = u => u.blxFree || (u.blxFree = []), blxLeftOf = u => BLX_IDS.filter(k => !blxFreeOf(u).includes(k));
const blxHits = n => (n < 2 ? 1.22 : n < 4 ? 1.04 : 0.81);          // (how hard each one is, by how many there are in the turn)
// ---------------------------------------------------------------- the parts of an attack: one of the seven, or one of his own moves. at: when it starts · back come its blows, not yet made: [T, who, def]
function blxMan(F, a, k, at, W) {
  const m = BLX_MAN[k], row = arLine(F), g = W.shift() || sfkOne(a); let T = m.T, who = T.map(() => g);
  if (k === 'run') { const o = row.filter(h => h !== g); if (o.length) { const q = o[Math.floor(F.rng() * o.length)]; who = [g, q].sort((p, r) => p.x - r.x || p.y - r.y); } else { T = [T[0]]; who = [g]; } }          // (from our left to our right, through both of them)
  if (k === 'spin') who = [g].concat(jgWho(F, a, 3).slice(1));
  return { id: k, man: true, at, T: T.map(t => t + at), who, def: { wt: m.wt, str: m.str, big: !!m.big } };
}
const blxNear = F => F.living('hero').slice().sort((p, q) => q.x - p.x || p.y - q.y);
function blxOwn(F, a, id, at) {
  const T = jgBeat(F, a, BLX_BT[id]), n = T.length; let who = jgWho(F, a, n); if (id === 'blxFire') who = blxNear(F); const L = T.slice(0, who.length);
  return { id, at, T: L.map(t => t + at), who, def: { blxShade: { wt: 10, str: 1, big: true }, blxFire: { wt: 9, str: 1, mag: 0 }, blxUnder: { wt: 11, str: 1, big: true }, blxLight: { wt: 9, str: 1 }, blxFlare: { wt: 9, str: 1.02 } }[id] };
}
// where he is, for everything that's aimed at him: on the sand at the right, or up round the sun
const BLX_SUNX = 352, BLX_SUNY = 262; function blxSit(u, up) { if (u.blxY == null) u.blxY = u.y; u.blxUp = u.arHigh = up; u.x = up ? BLX_SUNX : BLX_X; u.y = up ? BLX_SUNY : u.blxY; }
// back up to the sun before anything else, if he was knocked off it
function blxClimb(u) { if (!u.arHalf || u.arBig || u.blxUp) return 0; blxSit(u, true); return BLX_RISE; }
function blxSet(F, a, id, S, rise, o) {
  const u = a.actor, L = [], n = S.reduce((s, p) => s + p.T.length, 0), was = !!u.blxUp && !rise; S.forEach((p, i) => p.T.forEach((t, j) => L.push(sfkB(a, t, p.who[j], Object.assign({ ranged: true, bxP: i, bxJ: j }, p.def, { str: p.def.str * blxHits(n) })))));
  sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, bx: { id, up: !!u.blxUp, was, rise: rise || 0, S, T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), free: blxFreeOf(u).slice() } }, o));
}
// n of the ones he can still call, nobody from his last call
function blxWho(F, u, n) { const L = blxLeftOf(u).filter(k => !(u.mem.blLast || []).includes(k)), out = []; while (out.length < n && L.length) out.push(L.splice(Math.floor(F.rng() * L.length), 1)[0]); return out; }
function blxCallPlan(F, a, K) {
  const u = a.actor, rise = blxClimb(u), W = jgWho(F, a, K.length), S = []; u.mem.blLast = K.slice(); let at = BLX_CALL + rise;
  for (const k of K) { const p = blxMan(F, a, k, at, W); S.push(p); at = p.T[p.T.length - 1] + 0.1; } blxSet(F, a, a.id, S, rise);
}
const blxOnePlan = k => (F, a) => { const u = a.actor; u.blxFree = blxFreeOf(u).filter(q => q !== k); blxCallPlan(F, a, [k]); };
const blxMorePlan = n => (F, a) => { const u = a.actor, m = u.mem; let K = (m.blCall || []).filter(k => !blxFreeOf(u).includes(k)); m.blCall = null; if (K.length < 2) K = blxWho(F, u, n); if (K.length < 2) { u.blxFree = []; m.blLast = []; K = blxWho(F, u, n); } blxCallPlan(F, a, K); };
const blxOwnPlan = id => (F, a) => { const rise = blxClimb(a.actor); blxSet(F, a, id, [blxOwn(F, a, id, rise)], rise); };
const BLX_NAME = { blxShade: 'Shade', blxFire: 'White Fire', blxUnder: 'Under the Sand', blxLight: 'Light, Straight Down', blxFlare: 'Flares' };
const blxMine = u => (u.blxUp || (u.arHalf && !u.arBig) ? ['blxLight', 'blxFlare', 'blxShade', 'blxFire'] : ['blxShade', 'blxFire', 'blxUnder']);
const BLX_PAIRS = [[['blxShade', 'blxFire'], ['blxShade', 'blxUnder'], ['blxFire', 'blxShade'], ['blxFire', 'blxUnder'], ['blxUnder', 'blxFire']], [['blxLight', 'blxFlare'], ['blxFlare', 'blxLight'], ['blxLight', 'blxFire'], ['blxFire', 'blxFlare'], ['blxFlare', 'blxShade'], ['blxFire', 'blxLight']]];
function blxPairPlan(F, a) {
  const u = a.actor, rise = blxClimb(u), up = !!u.blxUp, all = BLX_PAIRS[up ? 1 : 0], L = all.filter(p => p !== u.mem.blPr), K = L[Math.floor(F.rng() * L.length)]; u.mem.blPr = K;
  const A = blxOwn(F, a, K[0], rise), B = blxOwn(F, a, K[1], A.T[A.T.length - 1] + (up ? (K[0] === 'blxShade' ? 0.9 : 0.3) : K[0] === 'blxShade' ? 0.7 : K[0] === 'blxUnder' ? 0.6 : 0.35)); a.move = Object.assign({}, a.move, { name: BLX_NAME[K[0]] + ', Then ' + BLX_NAME[K[1]] }); blxSet(F, a, 'blxPair', [A, B], rise);
}
// NOON. Seven swords, one hit each as the shadow gets to where they stood. If somebody's free there's only light in that place, and it's his tail that comes down, half as hard. Then everybody, a tenth weaker for each of the free
function blxNoonPlan(F, a) {
  const u = a.actor, N = BLX_NOON, free = blxFreeOf(u).slice(), W = jgWho(F, a, 7), rise = blxClimb(u); const S = BLX_IDS.map((k, i) => ({ id: k, noon: true, man: !free.includes(k), tail: free.includes(k), at: N.T[i] - 0.6, T: [N.T[i]], who: [W[i]] }));
  const L = S.map((p, i) => sfkB(a, p.T[0], W[i], { wt: p.tail ? 7 : 9, str: p.tail ? 0.4 : 0.8, ranged: true, bxN: i })).concat(rfeAll(F, a, N.all, { wt: 18, str: 1.29 * (1 - 0.1 * free.length), bxZ: true }));
  sfkSet(F, a, [[0.4, 'guard', 0.3]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, bx: { id: 'noon', up: true, was: !rise, rise, S, T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), free } });
}
const blxBare = (name, end, id, S) => ({ name, who: 'arBlacksun', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, bx: { id, up: !!u.blxUp, was: !!u.blxUp, rise: 0, S: S ? S() : [], T: [], who: [], free: blxFreeOf(u).slice() } }; if (id === 'lie') { blxSit(u, true); a.sf.P = [[0, u.x, 0]]; } }, lead: [], blows: [], tail: [], end });
const blxM = (name, plan, o) => Object.assign({ name, who: 'arBlacksun', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.7 }, o);
// ---------------------------------------------------------------- the ones who are free
function blxCut(F, u, who) {
  if (u.down || F.over) return; const by = F.living('hero').slice().sort((p, q) => q.st.str - p.st.str || p.id - q.id)[0]; if (!by) return; let n = 0; for (const k of who) { const d = Math.max(1, Math.round(fightDamage(by, u, { str: 0.55, wt: 6 }, { kind: 'attack' }, 1, F.K))), h0 = u.hp; fightHurt(F, u, d); F.stats.dealt += Math.max(0, h0 - u.hp); n += d; }
  fightEmit(F, 'blxCut', { unit: u, dmg: n, who }); arFell(F, u);
}
function blxHelp(F, u, a) {
  const free = blxFreeOf(u), out = a.sf && a.sf.bx ? a.sf.bx.S.map(p => p.id) : [], who = [], n = free.length > 3 ? 2 : 1; if (a.bxHelp || !free.length || a.id === 'blxNoon') return; a.bxHelp = true;
  for (let i = 0; i < free.length && who.length < n; i++) { u.blxN = ((u.blxN ?? -1) + 1) % free.length; if (!out.includes(free[u.blxN])) who.push(free[u.blxN]); } if (!who.length) return;          // (not somebody who's still on their way back)
  const go = () => { if (F.act !== a || u.down) return; if (!isFinite(a.endT) || F.t < a.endT - BLX_HELP.go) { se5Due(F, F.t + 0.02, go); return; } fightEmit(F, 'blxGo', { unit: u, who, at: F.t, hit: F.t + BLX_HELP.hit }); se5Due(F, F.t + BLX_HELP.hit, () => blxCut(F, u, who)); }; se5Due(F, F.t + 0.05, go);
}
// ---------------------------------------------------------------- his mind
function blxNext(F, u) {
  const m = u.mem, half = !!u.arHalf && !u.arBig, left = blxLeftOf(u), own = (skip) => { const L = blxMine(u).filter(k => k !== m.blOwn && k !== skip); const id = sfkPick(F, u, L.map(k => [k, k === 'blxLight' || k === 'blxFlare' || k === 'blxUnder' ? 3 : 2.2])); m.blOwn = id; m.blRun = 0; return id; };
  if (!u.arHalf && !m.blMet) { m.blMet = true; m.blShow = true; return sfkSay(u, 'blxFirst'); }
  const call = K => { m.blRun = (m.blRun || 0) + 1; m.blCall = K; return sfkSay(u, K.length > 2 ? 'blxThree' : K.length > 1 ? 'blxTwo' : BLX_MV[K[0]]); };
  if (m.blShow && !half) { m.blShow = false; if (left.includes(BLX_ONE.man)) return call([BLX_ONE.man]); }          // (the one you've just seen)
  if (half && !m.blNew) { m.blNew = 1; m.blOwn = 'blxLight'; m.blRun = 0; return sfkSay(u, 'blxLight'); }
  if (!left.length) { m.blRun = 0; return sfkSay(u, 'blxPair'); }
  const run = m.blRun || 0, most = half ? 1 : 2, yes = run < most && F.rng() < (run ? 0.55 : 0.82); if (!yes) return own();
  const K = blxWho(F, u, half ? 3 : (u.arTurn || 0) + 1 >= 4 ? 2 : 1); return K.length ? call(K) : own();
}
{
  const load = () => {
    const row = o => Object.assign({}, RFE_ROW, o); Object.assign(MOVES, {
      blxFirst: blxBare('One of the Seven', BLX_ONE.end, 'first', () => [{ id: BLX_ONE.man, man: true, at: BLX_CALL, T: BLX_MAN[BLX_ONE.man].T.map(t => t + BLX_CALL), who: [null], miss: { x: BLX_ONE.x, y: BLX_ONE.y } }]), blxLie: blxBare('ROUND THE SUN', BLX_LIE.end, 'lie'),
      blxRun: blxM(BLX_MAN.run.name, blxOnePlan('run'), RFE_ROW), blxBig: blxM(BLX_MAN.big.name, blxOnePlan('big')), blxJump: blxM(BLX_MAN.jump.name, blxOnePlan('jump')), blxDrag: blxM(BLX_MAN.drag.name, blxOnePlan('drag')), blxLeft: blxM(BLX_MAN.left.name, blxOnePlan('left')), blxSpin: blxM(BLX_MAN.spin.name, blxOnePlan('spin'), RFE_ROW), blxOld: blxM(BLX_MAN.old.name, blxOnePlan('old')),
      blxTwo: blxM('Two of Them', blxMorePlan(2), RFE_ROW), blxThree: blxM('Three of Them', blxMorePlan(3), RFE_ROW), blxPair: blxM('Shade, Then White Fire', blxPairPlan, row({ end: 1.9 })),
      blxShade: blxM('Shade', blxOwnPlan('blxShade'), row({ end: 1.9 })), blxFire: blxM('White Fire', blxOwnPlan('blxFire'), RFE_ROW), blxUnder: blxM('Under the Sand', blxOwnPlan('blxUnder'), row({ end: 1.9 })), blxLight: blxM('Light, Straight Down', blxOwnPlan('blxLight'), RFE_ROW), blxFlare: blxM('Flares', blxOwnPlan('blxFlare'), RFE_ROW),
      blxNoon: blxM('NOON', blxNoonPlan, row({ delay: 1.2, end: BLX_NOON.end })),
    });
    const all = BLX_IDS.map(k => BLX_MV[k]).concat(['blxTwo', 'blxThree', 'blxShade', 'blxFire', 'blxUnder', 'blxLight', 'blxFlare', 'blxPair', 'blxNoon']);
    arEnemy('arBlacksun', {
      name: 'The Black Sun at Noon', hp: 62000, str: 91, spd: 34, def: 22, res: 20, stagger: 76, weak: ['water', 'frost'], resist: ['fire'], x: BLX_X, y: 0, half: 'blxLie', big: 'blxNoon', bigAt: 0.2, late: ['blxThree', 'blxLight', 'blxFlare', 'blxNoon'], kit: { arCard: 'low' }, moves: all, drill: all.filter(k => k !== 'blxPair'),
      say: 'Each of the seven swords has one cut, always with the same timing. Block all of it clean, and whoever carried that sword fights for you.',
      ai: blxNext, set: (F, u) => { u.mem.blMet = true; u.mem.blNew = 1; }, setHalf: (F, u, quick) => { u.mem.blRun = 0; if (quick) blxSit(u, true); },
      hit: (F, u, a, b) => {
        const M = a.sf && a.sf.bx, i = b.def.bxP; if (M && i != null && M.S[i] && M.S[i].man) { const L = a.blows.filter(q => q.def.bxP === i), k = M.S[i].id; if (L.every(q => q.grade && arClean(q)) && !blxFreeOf(u).includes(k)) { u.blxFree.push(k); fightEmit(F, 'blxFree', { unit: u, who: k, i, n: u.blxFree.length }); } }
        if (a.blows.every(q => q.grade)) blxHelp(F, u, a);
      },
      end: (F, u, a, r) => { if (a.id !== 'blxNoon') return; blxSit(u, false); fightEmit(F, 'blxDown', { unit: u, how: r.all ? 'pulled' : 'noon' }); if (r.all) arOpen(F, u, 'pulled'); },
      stat: (F, u, add) => { const n = blxFreeOf(u).length; if (n < 7) add('blxLeft', 7 - n); if (n) add('blxFree', n); },
      auto: (F, u, id, m, t) => { const c = (m && m.cost) || 0, up = t.blxUp && t.stagMax ? t.stag / t.stagMax : 0; return up > 0.55 ? 2 * c : 0; },
    });
    arFights('arBlacksun', 'arnoon');
    sfkGloss([{ id: 'blxLeft', name: 'The Seven', icon: 'blxLeft', short: 'How many of the seven he can still call.', full: 'How many of the seven he can still call. When there\'s nobody left, he does two of his own moves in one turn.' },
      { id: 'blxFree', name: 'Freed', icon: 'blxFree', short: 'They fight for you. One of them cuts him after each of his turns.', full: 'The ones you\'ve freed. One of them cuts him after each of his turns, and two of them do once there are four. When he does NOON, each of them takes a tenth of the last hit.' }]);
    // knocked off the sun: he falls, he's open, and he's on the sand until his next turn
    const ub0 = upBroke; upBroke = function (F, foe) { const r = ub0.apply(this, arguments); if (blxIs(foe) && foe.blxUp && !foe.down) { blxSit(foe, false); fightEmit(F, 'blxDown', { unit: foe, how: 'fell' }); arOpen(F, foe, 'fell'); } return r; };
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
