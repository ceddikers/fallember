// Three Pots, the lab: the game's own rules without the screens, and two players to test with. Used by threepots-lab.js; nothing in the game loads it.
const fs = require('fs'), path = require('path'), vm = require('vm'), rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
if (!global.localStorage || !global.localStorage.lab) global.localStorage = { lab: true, getItem: () => null, setItem() {} };
const src = rd('threepots.js');
// (the game's quick ways of copying and counting, each with the plain one it stands for. threepots-lab.js check plays the same games with both: TP_SLOW=1 is the plain ones)
const line = t => { const i = src.indexOf(t); if (i < 0) throw new Error('threepots.js has changed, and threepots-lab-core.js looks for: ' + t); return src.slice(i, src.indexOf('\n', i)); };
const PLAIN = [[line('const clone = S => '), 'const clone = S => JSON.parse(JSON.stringify(S));'], [line('const has = (c, k) => '), 'const has = (c, k) => { const F = fxOf(c.id); return !!F && F.k === k; };'],
  [line('const total = (P, pl) => '), 'const total = (P, pl) => P.sides[pl].reduce((s, c) => s + c.v, 0);']];
const swap = s => { if (process.env.TP_SLOW) for (const [a, b] of PLAIN) s = s.replace(a, () => b); return s; };
const has = f => fs.existsSync(path.join(__dirname, f));
const TP = vm.runInThisContext('(() => {' + (has('threepots-costs.js') ? rd('threepots-costs.js').replace("'use strict';", '') : 'const TPCosts = { cost: {}, worth: {}, pair: {} };') + '\n' + swap(src) + '\n' + rd('threepots-plans.js').replace("'use strict';", '') + '\n' + rd('threepots-brain.js').replace("'use strict';", '') + '\n;TP.costs = TPCosts; return TP; })()');
const { DEFS, FOES, core: C, parts: P, brain: B } = TP, CARDS = Object.keys(DEFS).filter(i => !DEFS[i].from);
// the yardstick: ten blank cards, 0 to 9, with no suit and nothing written on them, for 3 mana each. What one more on a blank card's number is worth: that is a point
P.SUIT.blank = { name: 'Blank', text: '' }; const BLANKS = [], blank = (id, val, mana, L) => { DEFS[id] = { id, suit: 'blank', val, name: `Blank ${val} for ${mana}` }; TP.costs.cost[id] = mana; L.push(id); };
for (let n = 0; n <= 9; n++) blank('n' + n, n, 3, BLANKS);
// which rules these are: a short name made from the mana, every card's suit, number and code (not its price: each game says what its cards cost), and the code that plays them (not the words on the cards, nor the notes). When it
// changes, games already played say nothing sure about the cards as they are now, so the lab keeps each set of rules' games apart
const part = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('threepots.js has changed, and the lab looks for: ' + a); return src.slice(i, j); };
const RULESET = require('crypto').createHash('md5').update(JSON.stringify([CARDS.map(i => [i, DEFS[i].suit2 ? DEFS[i].suit + DEFS[i].suit2 : DEFS[i].suit, DEFS[i].val, (TP.FX[i] || {}).k, (TP.FX[i] || {}).into]), TP.RULES, P.MANA]) + part('function newGame', '// ---------------------------------------------------------------- how they think').replace(/\/\/.*$/gm, '').replace(/\s+/g, '')).digest('hex').slice(0, 8);
const ALL = CARDS.concat(BLANKS), IX = Object.fromEntries(ALL.map((id, i) => [id, i]));

// a seeded Math.random, so a run can be done again exactly
const seed = n => { let a = n >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// QUICK: the game's own brain, one move ahead
const QUICK = { fold: 0, noise: 0.6 }, quick = (S, pl) => P.choose(S.house && S.house.id === 'sealed' ? B.seenBy(S, pl) : S, pl, QUICK);
// DEEP: takes the few moves that look best, and plays each of them out to the end many times against hands the other side might be holding. It never looks at their real hand
// (it beats the game's own brain 9 games in 10. DEEPER takes four times as long and beats it 6 in 10: used to check that a better player would not price the cards differently)
const NOTE = { k: 5, runs: [3, 5], keep: [5, 2], m: 2 }, DEEPER = { k: 7, runs: [6, 8, 14], keep: [7, 3, 2] };
// (in those play-outs each side looks at only some of its moves, picked at random: nearly as good, and three times as many play-outs in the same time)
function some(S, pl, m) {
  const L = C.legal(S, pl), last = L.length - 1; let best = L[last], bs = -1e9;
  for (let k = 0; k <= m && k <= last; k++) {
    let a = L[last]; if (k) { const j = k - 1 + (Math.random() * (last - k + 1) | 0); a = L[j]; L[j] = L[k - 1]; L[k - 1] = a; }          // (standing is always one of them)
    const T = C.clone(S); C.apply(T, pl, a); const e = P.judge(T, pl) + (Math.random() - 0.5) * 0.6 - (a.t === 'fold' ? 0.3 : a.t === 'move' ? 0.25 : 0); if (e > bs) { bs = e; best = a; }
  }
  return best;
}
function playOut(S, m) { let n = 0; while (!S.over && n++ < 200) { const w = S.turn; C.apply(S, w, m ? some(S, w, m) : P.choose(S, w, QUICK)); C.advance(S); } return S.won[0] - S.won[1]; }
function deep(S, pl, o = NOTE) {
  const L = C.legal(S, pl); if (L.length === 1) return L[0];
  const seen = new Set(), M = [];
  for (const a of L) {
    // (three empty pots are one choice, not three)
    if (a.t === 'play') { const Q = S.pots[a.p]; if (!Q.sides[0].length && !Q.sides[1].length) { const key = a.i + ':' + Q.chips; if (seen.has(key)) continue; seen.add(key); } }
    const T = C.clone(S); C.apply(T, pl, a); M.push({ a, q: P.judge(T, pl) - (a.t === 'fold' ? 0.3 : a.t === 'move' ? 0.25 : 0), s: 0, n: 0 });
  }
  M.sort((x, y) => y.q - x.q); let K = M.slice(0, o.k); const st = M.find(m => m.a.t === 'end'); if (st && !K.includes(st)) K.push(st);          // (answering a raise, there is no standing)
  const foe = 1 - pl, out = new Set([...S.hands[pl], ...S.pots.flatMap(Q => Q.sides[0].concat(Q.sides[1]))].map(c => c.id)), pool = CARDS.filter(i => !out.has(i)), n = S.hands[foe].length;
  for (let r = 0; r < o.runs.length && K.length > 1; r++) {
    for (let k = 0; k < o.runs[r]; k++) {
      const hand = []; while (hand.length < n) { const id = pool[Math.random() * pool.length | 0]; if (!hand.includes(id)) hand.push(id); }
      for (const m of K) { const T = C.clone(S); T.hands[foe] = hand.map(C.inst); C.apply(T, pl, m.a); C.advance(T); const d = playOut(T, o.m) * (pl ? -1 : 1); m.s += (d > 0 ? 1 : d < 0 ? 0 : 0.5) + 0.01 * d; m.n++; }
    }
    K.sort((x, y) => y.s / y.n - x.s / x.n); K = K.slice(0, o.keep[r + 1] || 1);
  }
  return K[0].a;
}
// one game between two hands of seven (you hold 7 of your 12 and draw no more, so the hand is all that counts). Returns side 0's chips less side 1's
// (house: the rule of the table it is played at, or none)
function game(h0, h1, first, b0 = quick, b1 = quick, house = null, log = null) {
  const hr = P.houseGame(house), S = C.manaOn({ pots: C.potsFor(hr), house: hr, hands: [h0, h1].map(h => h.map(id => C.instIn({ house: hr }, id))), won: [0, 0], stood: [false, false], turn: first, first, raise: [TP.RULES.raise, TP.RULES.raise], ask: null, next: null, over: false, hits: [], last: 0 });
  let n = 0; while (!S.over && n++ < 200) { const w = S.turn; for (const x of [0, 1]) B.watch(S, x); const a = w ? b1(S, 1) : b0(S, 0); if (log) log(S, w, a); C.apply(S, w, a); C.advance(S); } if (!S.over) throw new Error('a game did not end: ' + h0 + ' | ' + h1); return S.won[0] - S.won[1];
}
// n different things from a list, each with a weight
function draw(L, n, w) { const W = L.map(w), out = []; let sum = W.reduce((a, b) => a + b, 0); while (out.length < n) { let r = Math.random() * sum, i = 0; while (i < L.length - 1 && (r -= W[i]) >= 0) i++; if (!W[i]) continue; out.push(L[i]); sum -= W[i]; W[i] = 0; } return out; }
module.exports = { TP, DEFS, FOES, C, P, CARDS, BLANKS, ALL, IX, seed, quick, deep, B, game, draw, NOTE, DEEPER, RULESET };
