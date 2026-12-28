'use strict';
// THE SIREN (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with srn.
//
// She stands still on the water and holds one note, and the sea stands up to it. All that moves is the water, her hair and one hand.
//
// HER RULE: YOU BLOCK FOR AS LONG AS SHE HOLDS IT. While she holds a note, lines keep coming out of her hand, and a piece of the sea stands up behind whoever they're going to. When she stops, every
//   line there is breaks at once, and SRN_LAG later the sea that was standing up comes down on them (b.L). Hold the block from when it starts and let go when the lines stop: that's a clean one.
//   A tap, letting go too soon, or holding on after it's come down: half. Nothing at all: all of it. One line by itself is an ordinary blow, blocked as it gets there.
//   In the engine they stay ordinary guard blows, with b.srnH = { t0, t1 } (when the note starts and stops) on them. fightPress is wrapped to follow the key, and hands the engine one press at a
//   time that comes out as what it was worth. So everything else that looks at a block (relics, boons, counters, the picture of it) sees a plain one.
//
//   srnOne     One Note        she holds it on one of you: 0.9, 1.5 or 2.3 s                       1 held
//   srnTwo     Two Voices      both hands, two of you, one short and one long                      2 held
//   srnCome    Come Here       somebody walks toward her, and the sea shoves whoever it likes       3. Every clean block turns them round a bit. The last is for the one walking
//   srnBreath  Breath          she stops. It's quiet. And then it isn't                             1 heavy
//   srnFin     HIGH WATER      (once, at 30%) the whole sea stands up to it                         held, short, short, held, and then every column at once on everyone
const SRN_LOW = 0.3, SRN_LAG = 0.34, SRN_HEAVY = 1.5, srnIs = u => !!u && u.kind === 'siren', srnHer = F => F && F.units.find(srnIs);
const SRN_BT = {
  srnOne: [0.9, 1.5, 2.3], srnTwo: [[0.65, 1.2], [1.05, 0.85], [0.6, 1.8]], srnCome: [[0.62, 0.66], [0.5, 1.06], [0.94, 0.5]], srnBreath: [0.6, 1.1, 1.7],
  // held, gap, gap, held, and how long all of it stays up there with no sound
  srnFin: [[1.4, 0.95, 0.55, 2.0, 1.15], [1.05, 0.6, 1.0, 2.35, 1.55], [1.75, 0.8, 0.5, 1.5, 0.85]],
};
const SRN_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
// a held one: from T0 to T1 (seconds into the move), down on them SRN_LAG after that
const srnHeld = (a, T0, T1, h, def, o) => Object.assign(sfkB(a, T1 + SRN_LAG, h, Object.assign({ wt: 10, str: 1, big: true, ranged: true }, def)), { srnH: { t0: a.t0 + T0, t1: a.t0 + T1 } }, o), srnTap = (a, T, h, def, o) => Object.assign(sfkB(a, T, h, Object.assign({ wt: 8, str: 0.6, big: true, ranged: true }, def)), o);
// after sfkSet: a held one is answered from a little before it starts, not only just before it lands
function srnOpen(F, a) { a.blows.forEach((b, i) => { b.sfkFor = null; if (b.srnH) b.open = Math.max(a.t0, i ? a.blows[i - 1].L + 0.02 : a.t0, b.srnH.t0 - 0.4); }); }
// what comes after the last hit is hung on the last hit
function srnAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }
const srnSf = (a, o) => Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: null }, o);

// ONE NOTE. Her hand comes up and opens, and it goes on until her hand shuts
function srnOnePlan(F, a) {
  const h = sfkOne(a), n = jgBeat(F, a, SRN_BT.srnOne), T0 = 0.8, T1 = T0 + n, L = T1 + SRN_LAG, K = [[0.34, 'nA', 0.34], [T0 - 0.08, 'nA', 0], [T0 + 0.06, 'nB', 0.14, 'out'], [T1 - 0.02, 'nC', Math.max(0.3, n - 0.1), 'lin'], [T1 + 0.06, 'nF', 0.08, 'in'], [L - 0.1, 'nF', 0], [L, 'nD', 0.1, 'in'], [L + 0.4, 'nD', 0], [L + 0.86, 'idle', 0.46]];
  sfkSet(F, a, K, [srnHeld(a, T0, T1, h, { str: 1.95, wt: 12 }, { srnV: 0 })], srnSf(a, { T: [L] })); srnOpen(F, a);
}
// TWO VOICES. The near hand and the far one. The short one's over first; the long one goes on
function srnTwoPlan(F, a) {
  const H = F.living('hero'), A = sfkOne(a), O = H.filter(h => h !== A), B = O.length ? O[Math.floor(F.rng() * O.length)] : A, [s, l] = jgBeat(F, a, SRN_BT.srnTwo), T0 = 0.86, T1 = T0 + s, LA = T1 + SRN_LAG, U1 = LA + l, LB = U1 + SRN_LAG;
  const K = [[0.4, 'tA', 0.4], [T0 - 0.08, 'tA', 0], [T0 + 0.06, 'tB', 0.14, 'out'], [T1, 'tB', 0], [T1 + 0.08, 'tC', 0.08, 'in'], [LA, 'tD', 0.1, 'in'], [U1, 'tE', Math.max(0.3, l - 0.2), 'lin'], [U1 + 0.06, 'tF', 0.08, 'in'], [LB - 0.1, 'tF', 0], [LB, 'nD', 0.1, 'in'], [LB + 0.4, 'nD', 0], [LB + 0.86, 'idle', 0.46]];
  sfkSet(F, a, K, [srnHeld(a, T0, T1, A, { str: 0.98 }, { srnV: 0 }), srnHeld(a, T0 + 0.12, U1, B, { str: 1.12 }, { srnV: 1 })], srnSf(a, { T: [LA, LB] })); srnOpen(F, a);
}
// COME HERE. Palm up, and her fingers shut one at a time. Somebody starts to walk. The sea comes along the deck behind them, on its way to her
const SRN_WALK = { on: 0.72, to: 74, back: 26 };          // (how far, and how much of it a clean block gets back)
function srnComePlan(F, a) {
  const w = sfkOne(a), O = F.living('hero').filter(h => h !== w), o = O.length ? O[Math.floor(F.rng() * O.length)] : w, q = foeWild([o].concat(O.filter(h => h !== o)), 2, F.rng), [g1, g2] = jgBeat(F, a, SRN_BT.srnCome), W = [q[0], O.length && F.rng() < 0.4 ? w : q[1], w], T = [1.5]; T.push(T[0] + g1 + (W[1] === W[0] ? 0 : 0.02), 0); T[2] = T[1] + g2 + (W[2] === W[1] ? 0 : 0.02);
  const K = [[0.36, 'cA', 0.36], [0.62, 'cB', 0.2]]; T.forEach((t, i) => K.push([t - 0.42, i & 1 ? 'cC' : 'cB', 0.16], [t - 0.26, i & 1 ? 'cC' : 'cB', 0], [t - 0.12, 'cD', 0.14, 'in'], [t + 0.06, 'cD', 0])); K.push([T[2] + 0.44, 'cD', 0], [T[2] + 0.9, 'idle', 0.4]);
  a.srnTurn = 0; sfkSet(F, a, K, W.map((h, i) => srnTap(a, T[i], h, { str: i === 2 ? 0.78 : 0.6, wt: i === 2 ? 10 : 8, srnC: i })), srnSf(a, { T, walk: { w, t0: SRN_WALK.on, t1: T[2] } })); srnOpen(F, a);
}
// BREATH. Everything stops but her hair. Then one line, from the bottom of the sea to the top of the sky
function srnBreathPlan(F, a) {
  const h = sfkOne(a), q = jgBeat(F, a, SRN_BT.srnBreath), hush = 1.05, go = hush + q, L = go + 0.36;
  const K = [[0.5, 'bA', 0.5], [hush, 'bB', 0.5], [go - 0.12, 'bB', 0], [go, 'bC', 0.12, 'in'], [L, 'bC', 0], [L + 0.12, 'bD', 0.12, 'out'], [L + 0.6, 'bD', 0], [L + 1.0, 'idle', 0.4]];
  sfkSet(F, a, K, [srnTap(a, L, h, { str: 2.15, wt: 14, srnZ: true })], srnSf(a, { T: [L], hush, go })); srnOpen(F, a);
}
// HIGH WATER. Everything here is a time in seconds from the start of it:
//   rise   when each of the three rows starts to come up, back to front, and when they're all there
//   note   the held ones [from, to], by blow; up: they all go on up to the top of the picture; shut: she closes her hand and there's no sound; drop: they go; TF: they're down
function srnFinPlan(F, a) {
  const [h1, g1, g2, h2, q] = jgBeat(F, a, SRN_BT.srnFin), W = jgWho(F, a, 4), R = sfkRow(F); for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  const rise = [0.95, 1.95, 3.0, 4.1], n0 = [4.2, 4.2 + h1], L0 = n0[1] + SRN_LAG, L1 = L0 + g1, L2 = L1 + g2, n3 = [L2 + 0.4, L2 + 0.4 + h2], L3 = n3[1] + SRN_LAG, up = L3 + 0.36, shut = up + 1.0, drop = shut + q, TF = drop + 0.7;
  const K = [[0.9, 'hA', 0.9, null], [rise[1], 'hB', 1.0], [rise[3] - 0.1, 'hC', 1.4], [n0[0] + 0.06, 'nB', 0.14, 'out'], [n0[1] - 0.02, 'nC', h1 - 0.1, 'lin'], [n0[1] + 0.06, 'nF', 0.08, 'in'], [L0, 'nD', 0.1, 'in'], [L1 - 0.5, 'nD', 0], [L1 - 0.38, 'pA', 0.12], [L1 - 0.3, 'pB', 0.07, 'in'], [L1, 'pB', 0], [L2 - 0.4, 'pC', 0.12], [L2 - 0.3, 'pD', 0.07, 'in'], [L2, 'pD', 0], [n3[0] - 0.06, 'nA', 0.3], [n3[0] + 0.08, 'nB', 0.14, 'out'], [n3[1] - 0.02, 'nC', h2 - 0.1, 'lin'], [n3[1] + 0.06, 'nF', 0.08, 'in'], [L3, 'nD', 0.1, 'in'], [up, 'hD', 0.3], [shut - 0.08, 'hU', 0.6], [shut, 'hF', 0.08, 'in'], [drop - 0.06, 'hF', 0], [drop + 0.14, 'hO', 0.16, 'in'], [TF, 'hO', 0], [TF + 1.1, 'hO', 0], [TF + 2.0, 'idle', 0.9]];
  const D = (i, str, wt) => ({ str, wt, srnF: i }); sfkSet(F, a, K, [srnHeld(a, n0[0], n0[1], W[0], D(0, 0.72, 10), { srnV: 0 }), srnTap(a, L1, W[1], D(1, 0.44, 8)), srnTap(a, L2, W[2], D(2, 0.44, 8)), srnHeld(a, n3[0], n3[1], W[3], D(3, 0.78, 11), { srnV: 0 })].concat(rfeAll(F, a, TF, { wt: 17, str: 1.5, srnAll: true })), srnSf(a, { T: [L0, L1, L2, L3], TF, rise, up, shut, drop, fin: true, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } })); srnOpen(F, a);
}
const srnM = (name, plan, o) => Object.assign({ name, who: 'siren', ranged: true, delay: 1, camTall: 186, prep: (F, a) => { plan(F, a); srnAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.0 }, o);
Object.assign(MOVES, {
  srnOne: srnM('One Note', srnOnePlan, { carryAll: true }), srnTwo: srnM('Two Voices', srnTwoPlan, SRN_ROW), srnCome: srnM('Come Here', srnComePlan, Object.assign({ end: 1.24 }, SRN_ROW)), srnBreath: srnM('Breath', srnBreathPlan, { end: 1.2, carryAll: true }),
  srnFin: srnM('HIGH WATER', srnFinPlan, Object.assign({ delay: 1.3, end: 2.7 }, SRN_ROW)),
});
KITS.siren = { name: 'The Siren', art: 'siren', elite: true, hp: 3300, stats: { str: 82, mag: 44, def: 21, res: 24, spd: 35, eva: 0 }, stagger: 62, weak: ['storm'], resist: ['water'], immune: ['sleep'], pickY: 62, pulNo: true, trNo: true, hvNo: true, moves: ['srnOne', 'srnTwo', 'srnCome', 'srnBreath', 'srnFin'],
  ai: (F, u) => { const m = u.mem; if (u.hp / u.hpMax <= SRN_LOW && !m.srnFin) { m.srnFin = true; return sfkSay(u, 'srnFin'); } if (!m.n) return sfkSay(u, 'srnOne'); return sfkPick(F, u, [['srnOne', 1.2], ['srnTwo', 1.1], ['srnCome', 1], ['srnBreath', 0.9]]); } };

// ---------------------------------------------------------------- the held block
const srnAct = F => (F && F.phase === 'act' && F.act && !F.act.done && srnIs(F.act.actor) && F.act.sf ? F.act : null), srnNow = a => { const b = a && a.blows[a.bi]; return b && b.srnH && !b.grade ? b : null; };
const srnFrom = (a, b) => Math.max(b.srnH.t0, b.i ? a.blows[b.i - 1].L : 0);          // (a note that's been going since before the last one landed is only theirs to answer from there)
{
  const fp0 = fightPress, as = (me, F, a, b, t) => fp0.call(me, F, { key: 'act', t });
  fightPress = function (F, p) {
    const a = F.over ? null : srnAct(F); if (!a) return fp0.apply(this, arguments); if (p.key === 'act') a.srnDn = p.t; const dn = a.srnDn; if (p.key === 'release') a.srnDn = null; const b = srnNow(a); if (!b) return fp0.apply(this, arguments);
    const h = b.tgt || a.target, W = pressWin(F, a, b), H = b.srnH; if (h && fxHelpless(h)) return;
    if (p.key === 'act') { b.srnGot = true; return; }          // (down: that's all. What it's worth is settled when it comes up, or when the sea lands)
    if (p.key !== 'release') { if (p.t >= b.L - Math.max(OPEN_MIN, W.good + 0.08)) return fp0.apply(this, arguments); return; }
    if (dn == null || p.t < H.t1 - Math.max(0.06, 1.2 * W.clean)) return;          // (let go too soon. They can still get it back up)
    const from = srnFrom(a, b), in_ = dn <= from + Math.max(0.5, 0.5 * (H.t1 - from)); as(this, F, a, b, in_ ? b.L + clamp((p.t - H.t1 - 0.22) * 0.15, -0.5 * W.clean, 0.5 * W.clean) : b.L - W.clean - 0.3 * (W.good - W.clean)); b.srnUp = p.t;
  };
  // it's down, and they're still holding, or they only had it up for some of it
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const a = srnAct(F), b = srnNow(a); if (b && F.t >= b.L && !(b.tgt && fxHelpless(b.tgt))) { const W = pressWin(F, a, b), on = a.srnDn != null; if (on || b.srnGot) b.touch = true; if (on ? F.t >= b.L + 0.7 * W.clean : b.srnGot) as(this, F, a, b, b.L - W.clean - 0.4 * (W.good - W.clean)); }
    return fu0.apply(this, arguments);
  };
  // the players in the tools: they hold it too. The good ones let go when it stops
  const plan = (F, a, b, r, sk) => {
    const from = srnFrom(a, b), H = b.srnH, dn = Math.max(F.t, from + 0.08 + 0.16 * r()); if (r() < sk) { F.press('act', dn); F.press('release', H.t1 + lerp(0.12, SRN_LAG - 0.02, r())); b.want = 'clean'; }
    else if (r() < 0.5) { b.want = 'good'; F.press('act', dn); F.press('release', r() < 0.5 ? Math.min(dn + 0.2, H.t1 - 0.12) : b.L + 0.3); } else b.want = 'miss';
  };
  const bs0 = botStep; botStep = function (B) { const F = B.F, a = srnAct(F), b = srnNow(a); if (!b || b === B.planned) return bs0.apply(this, arguments); if (F.t < srnFrom(a, b)) return; B.planned = b; plan(F, a, b, B.r, B.o.skill || 0); };
  const mf0 = makeFight; makeFight = function () {
    if (typeof humanStep === 'function' && !humanStep.srn) {
      const hs0 = humanStep; humanStep = function (B) { const F = B.F, a = srnAct(F), b = srnNow(a); if (!b) return hs0.apply(this, arguments); if (b === B.planned || F.t < srnFrom(a, b)) return; B.planned = b; const P = B.human || {}, r = B.r, rt = () => Math.max(0.14, (P.rt || 0.26) + (r() + r() - 1) * 1.6 * (P.rtSd || 0.05)); B.cur = null; if (r() < (P.lapse || 0)) return; F.press('act', Math.max(F.t, srnFrom(a, b) + rt())); F.press('release', b.srnH.t1 + rt()); };
      humanStep.srn = true;
    }
    return mf0.apply(this, arguments);
  };
  // COME HERE: a clean block, whoever's it is, turns the one who's walking round a bit
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const it = srnIs(a.actor) && b.def.srnC != null && b.grade && !b.srnSeen, w = it && a.sf && a.sf.walk; if (it) { b.srnSeen = true; if (b.def.srnC === 2 && w && !a.srnTurn) b.def = Object.assign({}, b.def, { str: b.def.str * SRN_HEAVY, srnFar: true }); }
    const r = fr0.apply(this, arguments); if (it && w && se5Clean(b)) { a.srnTurn = (a.srnTurn || 0) + 1; w.turns = (w.turns || []).concat([b.L - a.t0]); fightEmit(F, 'srnTurn', { unit: w.w, by: b.tgt || a.target }); } return r;
  };
}
{ const load = () => {
  RFE_KINDS.add('siren'); sfkFights('siren', 'The Siren', { low: 0.29, x: 500 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['siren' + e]) FIGHTS['siren' + e] = Object.assign({}, FIGHTS['siren' + e], { field: 'fleetlate' });
  SFK_STAT.push((F, u, add) => { if (srnIs(u)) add('srnNote'); });
  sfkGloss([{ id: 'srnNote', name: 'Hold the Note', icon: 'srnNote', short: 'While lines keep coming out of her hand, hold your block. Let go when they stop.', full: 'While lines keep coming out of her hand, hold your block, and let go when they stop. If you only tap it, or hold on after the sea has come down, half the damage gets through. One line on its own is an ordinary hit: block it as it reaches you.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
