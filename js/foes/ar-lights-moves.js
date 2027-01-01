'use strict';
// THE FOUR LIGHTS (The Last, round 5, the last fight of all; docs/plan/88-arena-salt-glass-last.md 6.5): moves, rule and mind (data and engine only). The place and the hull: js/fields-arena-beach.js, the machine: ar-lights.js, what it does on its legs: ar-lights-fx.js,
// the half and the sword: ar-lights-up.js, IT STANDS UP, how it comes and how it falls: ar-lights-big.js, tells, shapes and sounds: ar-lights-hooks.js, portrait: ar-lights-face.js. Names start with lux/LUX_.
//
// THE RULE: every leg of light can be put out.
//  - on its legs: block (or dodge) every hit of an attack clean and the last leg that attacked goes dark (u.luxDk[which]). One a turn at most, and a dark one can't attack. The Knee is only iron, so it puts nothing out;
//  - two dark: it can't stand up, and the hull comes down next to you, open (arOpen). Its next turn goes into lighting all four, getting up and taking a step (luxStep);
//  - with the sword (u.luxSw) it's the same with the four strands of the blade. Two out: no sword, and the arm comes down next to you, open. Then it lights them again (luxTwist).
// WHEN TO PRESS: a leg takes its whole way down. The light always comes on LUX_LIT before it's down on you, and it falls for the last LUX_FALL of that. A line on the ground goes off LUX_LINE after the light went by.
//
//   luxNew New Leg · luxTwo Two New Legs · luxDrag Dragged Leg (each) · luxLine The Ground After · luxScis Scissors · luxOver Over You (one hit for every leg that's lit) · luxKnee Knee
//   luxHalf THE LEGS GO OUT · luxLong Long Swing · luxDua Down, Up, Across · luxUnder Out of the Ground · luxLoose One Loose Leg · luxUlt IT STANDS UP
//
// a.sf.lux says what the pictures need to know: { id, T: when they hit, who, legs: which hip (or strand) for each, dir: 1 from in front, -1 from behind, dk: which were dark, .. }, on the attack's own clock
const LUX_X = 470, LUX_LIT = 0.5, LUX_FALL = 0.34, LUX_LINE = 1.1;
const LUX_BT = {
  luxNew: [1.3, 1.65, 2.0], luxTwo: [[1.3, 1.8], [1.3, 2.3], [1.7, 2.2]], luxDrag: [[1.5, 2.05, 2.6], [1.5, 2.05, 2.95], [1.9, 2.45, 3.0]], luxLine: [[1.9, 2.5], [1.9, 2.85], [2.25, 2.85]],
  luxScis: [[1.4, 1.9], [1.4, 2.25], [1.75, 2.25]], luxOver: [[1.3, 1.85, 2.6, 3.1], [1.3, 2.05, 2.6, 3.1], [1.65, 2.2, 2.75, 3.5]], luxKnee: [1.7, 2.05, 2.4],
  luxLong: [1.7, 2.05, 2.4], luxDua: [[1.4, 1.95, 2.5], [1.4, 1.95, 2.85], [1.4, 2.3, 2.85]], luxUnder: [[1.6, 2.2], [1.6, 2.55], [1.95, 2.55]], luxLoose: [[1.7, 2.65], [1.7, 3.0], [2.05, 3.0]],
};
// THE LEGS GO OUT. out: all four at once · hit: the hull's down (two whole seconds later) · see: your eyes get used to it, till seen · arm: it comes up out of the hull · on: the strands, one after the other · twist: into one · end
const LUX_HALF = { flick: 0.3, out: 0.8, hit: 2.85, see: 4.0, seen: 6.2, arm: 6.9, up: 8.1, on: [8.3, 8.52, 8.74, 8.96], twist: 9.1, sword: 9.9, end: 10.9 };
// IT STANDS UP. off: the sword goes out · fold: the arm folds up · on: a leg on the left, on the right, behind the hull, and the fourth tears itself loose · dark: it has covered the sun · T the hits · line: when the light goes by the two of you it'll go off under
// outs: the legs go out, one two three four · light: all four over your heads · thin: the last one gets thin · gone: and goes out · ash: it all comes down again · back: the four of them come back on · end: how long it goes on after the last hit
const LUX_ULT = { off: 0.5, fold: 1.7, on: [2.3, 2.9, 3.5, 4.1], dark: 5.4, T: [6.2, 6.9, 7.9, 8.4, 9.9, 10.4, 13.6], line: [8.8, 9.3], outs: [10.9, 11.1, 11.3, 11.5], light: 12.6, thin: 14.3, gone: 15.2, ash: 17.0, back: 17.9, end: 5.6 };
const luxIs = u => !!u && u.kind === 'arLights', luxOf = F => F && F.units.find(luxIs), luxLitN = u => 4 - (u.luxDk || []).filter(Boolean).length, luxLit = u => [0, 1, 2, 3].filter(i => !(u.luxDk && u.luxDk[i]));
// how hard, as a share of the weakest fighter's full health (measured with tools/arena-dmg.js). LUX_K turns it into a blow's str
const LUX_K = 1.19, LUX_PCT = { one: 0.9, few: 0.78, row: 0.62, ult: 0.58, all: 0.9 };
function luxTune(a) {
  const n = new Set(a.blows.map(b => Math.round((b.L - a.t0) * 100))).size, P = LUX_PCT, c = luxLitN(a.actor) < 4 && a.id === 'luxOver' ? 1.06 : 1;
  for (const b of a.blows) { const d = b.def = Object.assign({}, b.def); delete d.mag; d.str = LUX_K * (a.id === 'luxUlt' ? (d.luxZ ? P.all : P.ult) : n === 1 ? P.one : n <= 3 && a.id !== 'luxOver' ? P.few : P.row * c); }
}
// ---------------------------------------------------------------- the plans
const luxSet = (F, a, L, lux, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, lux: Object.assign({ dk: (a.actor.luxDk || [0, 0, 0, 0]).slice(), sw: !!a.actor.luxSw, dir: 1 }, lux) }, o));
const luxB = (a, T, who, i, o) => sfkB(a, T, who, Object.assign({ wt: 12, str: 0.8, ranged: true, luxI: i, el: 'light' }, o));
function luxMany(F, a, id, T, W, legs, def, o) { T = T.slice(0, W.length); luxSet(F, a, T.map((t, i) => luxB(a, t, W[i], i, typeof def === 'function' ? def(i, T.length) : def)), Object.assign({ id, T, who: W, legs: legs.slice(0, T.length), n: T.length }, o)); }
const luxMix = (F, L) => { L = L.slice(); const o = []; while (L.length) o.push(L.splice(Math.floor(F.rng() * L.length), 1)[0]); return o; };
// two different ones of you, if there are two
const luxPair = (F, a) => { const g = sfkOne(a), L = F.living('hero').filter(h => h !== g); return L.length ? [g, L[Math.floor(F.rng() * L.length)]] : [g, g]; };
// n legs that are lit: one from the front first, then one from the back, then what's left
const luxHips = (F, u, n) => { const L = luxLit(u), f = luxMix(F, L.filter(i => i > 1)), b = luxMix(F, L.filter(i => i < 2)), o = []; while (f.length || b.length) { if (f.length) o.push(f.shift()); if (b.length) o.push(b.shift()); } const r = []; for (let i = 0; i < n; i++) r.push(o[i % o.length]); return r; };
const luxPlans = {
  luxNew: (F, a) => { const g = sfkOne(a), L = luxLit(a.actor); luxMany(F, a, 'luxNew', [jgBeat(F, a, LUX_BT.luxNew)], [g], [L[Math.floor(F.rng() * L.length)]], { wt: 17, big: true }); },
  luxTwo: (F, a) => { const T = jgBeat(F, a, LUX_BT.luxTwo); luxMany(F, a, 'luxTwo', T, jgWho(F, a, 2), luxHips(F, a.actor, 2), { wt: 13, big: true }); },
  // from in front it's the front leg that slides, from behind the back one
  luxDrag: (F, a) => { const T = jgBeat(F, a, LUX_BT.luxDrag), L = luxLit(a.actor), dir = L.includes(2) && (!L.includes(1) || F.rng() < 0.55) ? 1 : -1, k = dir > 0 ? 2 : 1, W = arFrom(F, dir > 0); luxMany(F, a, 'luxDrag', T, W, W.map(() => k), { wt: 12, big: true }, { dir }); },
  luxLine: (F, a) => { const T = jgBeat(F, a, LUX_BT.luxLine), W = luxPair(F, a), k = luxHips(F, a.actor, 1)[0]; luxMany(F, a, 'luxLine', T, W, [k, k], { wt: 13, el: 'fire', big: true }, { by: T.map(t => t - LUX_LINE) }); },
  luxScis: (F, a) => { const T = jgBeat(F, a, LUX_BT.luxScis), g = sfkOne(a), [f, b] = luxHips(F, a.actor, 2), L = F.rng() < 0.5 ? [b, f] : [f, b]; luxMany(F, a, 'luxScis', T, [g, g], L, i => (i ? { wt: 14, big: true } : { wt: 10 }), { dir: L[0] === f ? 1 : -1 }); },
  luxOver: (F, a) => { const T = jgBeat(F, a, LUX_BT.luxOver), L = luxHips(F, a.actor, luxLitN(a.actor)); luxMany(F, a, 'luxOver', T.slice(0, L.length), jgWho(F, a, L.length), L, { wt: 10 }, { dir: (a.actor.luxAt || 0) < 0 ? -1 : 1 }); },
  luxKnee: (F, a) => { const g = sfkOne(a); luxMany(F, a, 'luxKnee', [jgBeat(F, a, LUX_BT.luxKnee)], [g], [2], { wt: 20, big: true, el: 'earth' }); },
  luxLong: (F, a) => luxMany(F, a, 'luxLong', [jgBeat(F, a, LUX_BT.luxLong)], [sfkOne(a)], [luxLit(a.actor)[0]], { wt: 20, big: true }),
  luxDua: (F, a) => { const T = jgBeat(F, a, LUX_BT.luxDua); luxMany(F, a, 'luxDua', T, jgWho(F, a, 3), Array(3).fill(luxLit(a.actor)[0]), i => ({ wt: 12 + i, big: i > 1 })); },
  luxUnder: (F, a) => { const T = jgBeat(F, a, LUX_BT.luxUnder); luxMany(F, a, 'luxUnder', T, luxPair(F, a), Array(2).fill(luxLit(a.actor)[0]), { wt: 14, big: true }); },
  luxLoose: (F, a) => { const T = jgBeat(F, a, LUX_BT.luxLoose), L = luxLit(a.actor), k = L[Math.floor(F.rng() * L.length)]; luxMany(F, a, 'luxLoose', T, luxPair(F, a), [L[0], k], { wt: 15, big: true }); },
  luxUlt: (F, a) => {
    const U = LUX_ULT, T = U.T, two = jgWho(F, a, 2), g = sfkOne(a), pr = luxPair(F, a), W = [two[0], two[1] || two[0], g, g, pr[0], pr[1]], legs = [2, 1, 3, 0, 1, 1, 3];
    luxSet(F, a, W.map((h, i) => luxB(a, T[i], h, i, { wt: 10, el: i === 4 || i === 5 ? 'fire' : 'light', big: i > 3 })).concat(rfeAll(F, a, T[6], { wt: 24, luxZ: true, luxI: 6, el: 'light' })), { id: 'luxUlt', T: T.slice(), who: W, legs, n: 7, by: U.line });
  },
};
const luxM = (id, name, o) => Object.assign({ name, who: 'arLights', ranged: true, delay: 1, camTall: 270, holdPc: true, prep: (F, a) => { luxPlans[id](F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.5 }, o);
const luxBare = (id, name, end, o) => Object.assign({ name, who: 'arLights', ranged: true, delay: 0.8, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, lux: { id, T: [], who: [], legs: [], n: 0, dk: (u.luxDk || [0, 0, 0, 0]).slice(), sw: !!u.luxSw, dir: 1 } }; }, lead: [], blows: [], tail: [], end }, o);
// ---------------------------------------------------------------- the lights
function luxAll(F, u, why) { const was = luxLitN(u); u.luxDk = [false, false, false, false]; u.luxLow = false; if (was < 4 || why) fightEmit(F, 'luxLit', { unit: u, why }); }
function luxPut(F, u, k, a) { if (u.luxDk[k]) return; u.luxDk[k] = true; fightEmit(F, 'luxOut', { unit: u, k, n: luxLitN(u), sword: !!u.luxSw, move: a && a.id }); }
{
  const load = () => {
    Object.assign(MOVES, {
      luxNew: luxM('luxNew', 'New Leg'), luxTwo: luxM('luxTwo', 'Two New Legs', RFE_ROW), luxDrag: luxM('luxDrag', 'Dragged Leg', Object.assign({}, RFE_ROW, { end: 1.7 })), luxLine: luxM('luxLine', 'The Ground After', Object.assign({}, RFE_ROW, { end: 1.7 })),
      luxScis: luxM('luxScis', 'Scissors', { end: 1.6 }), luxOver: luxM('luxOver', 'Over You', Object.assign({}, RFE_ROW, { end: 1.8 })), luxKnee: luxM('luxKnee', 'Knee', { end: 1.8 }),
      luxLong: luxM('luxLong', 'Long Swing', { end: 1.7 }), luxDua: luxM('luxDua', 'Down, Up, Across', Object.assign({}, RFE_ROW, { end: 1.6 })), luxUnder: luxM('luxUnder', 'Out of the Ground', Object.assign({}, RFE_ROW, { end: 1.8 })), luxLoose: luxM('luxLoose', 'One Loose Leg', Object.assign({}, RFE_ROW, { end: 1.8 })),
      luxStep: Object.assign(luxBare('luxStep', 'On Its Feet Again', 3.0), { delay: 0.5 }), luxTwist: Object.assign(luxBare('luxTwist', 'All Four Again', 2.4), { delay: 0.5 }), luxHalf: luxBare('luxHalf', 'THE LEGS GO OUT', LUX_HALF.end),
      luxUlt: luxM('luxUlt', 'IT STANDS UP', Object.assign({}, RFE_ROW, { delay: 1.2, end: LUX_ULT.end })),
    });
    const LEGS = ['luxNew', 'luxTwo', 'luxDrag', 'luxLine', 'luxScis', 'luxOver', 'luxKnee'], SWORD = ['luxLong', 'luxDua', 'luxUnder', 'luxLoose'];
    const W1 = [['luxNew', 1], ['luxTwo', 2], ['luxDrag', 3.2], ['luxLine', 1.8], ['luxScis', 1.8], ['luxOver', 3.4], ['luxKnee', 1]], W2 = [['luxLong', 1.2], ['luxDua', 3.4], ['luxUnder', 2], ['luxLoose', 2.2]], OPENERS = ['luxNew', 'luxOver', 'luxLine'];
    arEnemy('arLights', {
      name: 'The Four Lights', hp: 118000, str: 190, spd: 77, def: 30, res: 28, stagger: 100, weak: [], resist: ['light'], x: LUX_X, half: 'luxHalf', big: 'luxUlt', bigAt: 0.2, late: SWORD,
      moves: LEGS.concat(['luxStep', 'luxHalf'], SWORD, ['luxTwist', 'luxUlt']), drill: LEGS.concat(SWORD, ['luxUlt']),
      say: "Press when the leg reaches the target, not when it lights up. A whole attack blocked or dodged clean puts that leg out. With two out it falls and is Open.",
      ai: (F, u) => {
        const m = u.mem; if (u.luxLow) return sfkSay(u, u.luxSw ? 'luxTwist' : 'luxStep'); m.luxN = (m.luxN || 0) + 1;
        if (u.luxSw) { m.luxS = (m.luxS || 0) + 1; return m.luxS === 1 ? sfkSay(u, 'luxLong') : m.luxS === 2 ? sfkSay(u, 'luxLoose') : sfkPick(F, u, W2); }
        return m.luxN <= OPENERS.length && !u.arHalf ? sfkSay(u, OPENERS[m.luxN - 1]) : sfkPick(F, u, W1);
      },
      set: (F, u, id) => { u.mem.luxN = 9; if (id && LEGS.includes(id) && u.luxSw) { u.luxSw = false; fightEmit(F, 'luxPlace', { unit: u, sw: false, quick: true }); } },
      setHalf: (F, u, quick) => { if (quick) { u.luxSw = true; luxAll(F, u, 'quick'); fightEmit(F, 'luxPlace', { unit: u, sw: true, quick: true }); } },
      start: (F, u, a) => { if (!u.luxDk) u.luxDk = [false, false, false, false]; luxTune(a); if (a.id === 'luxStep' || a.id === 'luxTwist') luxAll(F, u, 'up'); if (a.id === 'luxHalf' || a.id === 'luxUlt') u.luxLow = false; },
      hit: (F, u, a, b) => {
        const M = a.sf && a.sf.lux; if (!M) return;
        // the last one's settled, and all of them clean: that leg goes dark (in the last form of it too: after IT STANDS UP it's on its legs again)
        if (a.id !== 'luxUlt') { if (a.id !== 'luxKnee' && !M.put && a.blows.every(q => q.grade) && arTally(a).all) { M.put = true; const L = luxLit(u); if (L.length) luxPut(F, u, u.luxDk[M.legs[M.n - 1]] ? L[0] : M.legs[M.n - 1], a); } return; }
        if (b.def.luxZ && !M.down) { M.down = true; se5Due(F, F.t + 2.6, () => { if (F.act === a && u.down && a.endT != null) a.endT = Math.min(a.endT, F.t + 0.2); }); }
        // (nobody left before the last one is: then it doesn't come, and it's over)
        if (!b.def.luxZ && !F.living('hero').length && M.stop == null) { M.stop = b.L - a.t0; se5Due(F, F.t + 0.05, () => { if (F.act === a && a.endT != null) a.endT = Math.min(a.endT, F.t + 1.6); }); }
      },
      end: (F, u, a) => {
        if (a.id === 'luxHalf') { u.luxSw = true; u.mem.luxS = 0; luxAll(F, u, 'half'); return; } if (a.id === 'luxUlt') { u.luxSw = false; luxAll(F, u, 'ult'); return; }
        if (a.id === 'luxOver') u.luxAt = a.sf.lux.dir > 0 ? -1 : 1; if (a.id === 'luxStep') u.luxFwd = !u.luxFwd;
        if (luxLitN(u) <= 2 && !u.luxLow) { u.luxLow = true; arOpen(F, u, u.luxSw ? 'sword' : 'legs'); }
      },
      stat: (F, u, add) => { if (!u.down) add((u.luxSw ? 'luxS' : 'luxL') + clamp(luxLitN(u), 2, 4)); },
      auto: (F, u, id, m, t) => { let v = 0; const left = Math.max(0, t.hp - arFloor(F, t)) / t.hpMax; if (m && m.ult) { if (left < 0.05) v -= 30; else if (!t.arOpen && luxLitN(t) === 3 && left > 0.12) v -= 8; } return v; },
      kit: { pickY: 48, bossy: true, arCard: 'low' },
    });
    arFights('arLights', 'arbeach');
    const legs = "Block or dodge every hit of an attack clean and the last leg that attacked goes dark, except after the attack Knee. A dark leg can't attack. With two dark it can't stand up, and it comes down next to you, open. Then it lights all four and gets up again.", sword = 'Block or dodge a whole attack clean and one of the four lights in the sword goes out. With two out there is no sword, and the arm comes down next to you, open. Then it lights all four again.';
    sfkGloss([[4, 'Four'], [3, 'Three'], [2, 'Two']].map(([n, w]) => ({ id: 'luxL' + n, name: w + ' Legs Lit', icon: 'luxL' + n, short: n > 2 ? 'Block or dodge a whole attack clean and the leg that hit last goes dark. Two dark and it comes down, open.' : "It can't stand on two. On its next turn it lights all four again.", full: legs })).concat([[4, 'Four'], [3, 'Three'], [2, 'Two']].map(([n, w]) => ({ id: 'luxS' + n, name: w + ' Lights in the Sword', icon: 'luxS' + n, short: n > 2 ? 'Block or dodge a whole attack clean and one of them goes out. Two out and the arm comes down, open.' : 'No sword. On its next turn it lights all four again.', full: sword }))));
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = luxOf(F); if (u) u.luxDk = [false, false, false, false]; return F; };
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
