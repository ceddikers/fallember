'use strict';
// THREE POTS, how the people in town think (2026-12-22, the user: "Smarter, think moves ahead and react").
// Before this they looked one move ahead, and a player who played moves out beat them nine times in ten.
//
// 1. IT THINKS AHEAD. It takes a move, then your likely answers, then its answers to those, and plays the rest out to the end; and again, hundreds of times.
//    What goes well is tried more often, so it looks furthest down the lines that matter. (The usual name is Monte Carlo tree search.)
// 2. IT NEVER LOOKS AT YOUR HAND. Each time, it deals you a hand you might be holding: the cards it has watched you pick back up after a fold, and for the rest a guess.
//    Your face-down cards (the house rule SEALED POT) are guessed the same way. HINT thinks for you with this code, and does not look at theirs.
//    Decks (2026-12-24): what is in your deck is part of the same guess. They know what is in their own, but not its order, so each time it is shuffled again.
// 3. IT REACTS. The guess follows what you show: play Stones and it expects more Stones. Someone who has played you before remembers the cards you brought (who.met).
// 4. EVERYONE IS SOMEONE. How far each looks (`think`), how often they settle for a move that is only nearly the best (`slip`), and how they feel about folding (`fold`) are in
//    FOES in threepots.js.
// It works a little at a time (start, then step(ms) until it says true), so the table keeps moving while they think. The lab uses the same code.
const TPBrain = (() => {
  const { DEFS } = TP, { clone, apply, advance, legal, instIn } = TP.core, { judge, choose, is, suitsOf, worthOf, HELD, shuffle } = TP.parts;
  const IDS = Object.keys(DEFS).filter(i => !DEFS[i].from), SUITS = ['blade', 'cup', 'leaf', 'stone'];
  // a move's name: by the card and not by its place in the hand, since the hand is another one each time
  const nameOf = (S, w, a) => (a.t === 'attack' ? 'a' + a.p + a.i + a.j : a.t === 'play' ? 'p' + a.p + S.hands[w][a.i].id + '/' + (a.swap ?? '') : a.t === 'move' ? 'm' + a.p + a.to + S.pots[a.p].sides[w][a.i].id : a.t === 'fold' ? 'f' + a.p : a.t === 'raise' ? 'r' + a.p : a.t === 'stay' ? 'y' + a.p : 's');
  const taste = a => (a.t === 'fold' ? 0.3 : a.t === 'move' ? 0.25 : a.t === 'raise' ? HELD : 0);          // (a fold or a move has to earn its turn, as in choose)
  // the moves worth telling apart: empty pots with as many chips are one choice, not three. who.fold === false: never folds
  function moves(S, w, noFold) {
    const L = legal(S, w), P = S.pots, same = [0, 1, 2].map(p => { for (let q = 0; q < p; q++) if ([p, q].every(k => P[k].open && !P[k].sealed && !P[k].sides[0].length && !P[k].sides[1].length && !P[k].beacon[w]) && P[p].chips === P[q].chips && P[p].swapped === P[q].swapped && P[p].reply === P[q].reply) return true; return false; });
    return L.filter(a => !(a.t === 'play' && same[a.p]) && !(noFold && a.t === 'fold'));
  }

  // ---------------------------------------------------------------- what you might be holding
  // (SEEN: for each game going on, every card of yours that has lain on the table. One that goes back to your hand is a card they know you have)
  const SEEN = new WeakMap();
  function watch(S, me) { let W = SEEN.get(S); if (!W) SEEN.set(S, W = {}); const M = W[me] || (W[me] = { uids: new Set(), ids: new Set() }); for (const P of S.pots) if (!P.sealed || (S.over && P.folded == null)) for (const c of P.sides[1 - me]) { M.uids.add(c.uid); M.ids.add(DEFS[c.id].from || c.id); } return M; }
  function guess(S, me, who) {
    const M = who.blind ? { uids: new Set(), ids: new Set() } : watch(S, me), seen = c => M.uids.has(c.uid) && !c.mix, sp0 = S.pots.findIndex(P => P.sealed && P.open), down = sp0 < 0 ? [] : S.pots[sp0].sides[1 - me], foe = S.hands[1 - me], known = foe.filter(seen), met = who.met || {};
    // (rest: the places nobody but you can see, in your hand and then in your deck. back: cards of yours they know are in one of the two, since they saw them shuffled in, but not in which)
    const deck = (S.decks && S.decks[1 - me]) || [], rest = foe.filter(c => !seen(c)).concat(deck), back = who.blind ? [] : rest.filter(c => c.mix && (M.uids.has(c.uid) || M.ids.has(c.id))).map(c => c.id), n = rest.length + down.length - down.filter(seen).length - back.length;
    // (a card of theirs can be in your deck too, so only the cards of yours they have seen are ruled out. blind: takes no notice of anything, for the tests)
    const shown = [...M.ids], N = shown.length, suit = Object.fromEntries(SUITS.map(s => [s, (shown.filter(i => is(i, s)).length + 1) / (N + 4) * 4])), sp = (shown.filter(i => DEFS[i].sig).length + 0.7) / (N + 2);
    const pool = IDS.filter(i => !M.ids.has(i)), wt = pool.map(i => (DEFS[i].sig ? sp / 35 : (1 - sp) / 24) * Math.max(...suitsOf(i).map(s => suit[s])) * (met[i] ? 4 : 1)), sum = wt.reduce((a, b) => a + b, 0);
    const deal1 = () => { const got = []; let guard = 0; while (got.length < n && guard++ < 400) { let r = Math.random() * sum, i = 0; while (i < pool.length - 1 && (r -= wt[i]) >= 0) i++; if (!got.includes(pool[i])) got.push(pool[i]); } return got; };
    // (someone who raises a pot has something to raise it with, more often than not: of two guesses, the better hand)
    const good = L => L.reduce((s, i) => s + worthOf(i), 0), deal = S.ask && S.ask.by !== me && !who.blind ? () => { const a = deal1(), b = deal1(); return good(a) >= good(b) ? a : b; } : deal1;
    // puts a guess where your hidden cards are, on a copy of the table. (up: a card that went back in the fire is worth more, and they saw it go)
    // (a card is laid face down because of its number, so of two guesses the bigger one is the likelier to be lying there)
    return T => { const got = deal(); if (down.length) T.pots[sp0].sides[1 - me] = down.map(c => { if (seen(c)) return Object.assign({}, c); const a = Math.random() * got.length | 0, b = Math.random() * got.length | 0, k = DEFS[got[a]].val >= DEFS[got[b]].val ? a : b; return instIn(S, got.splice(k, 1)[0]); });
      // (up: that every card in your deck went up by 1, or came back from a fold with more, is something they saw)
      const all = back.concat(got); if (S.decks) { for (let i = all.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, x = all[i]; all[i] = all[j]; all[j] = x; } T.decks[me] = shuffle(S.decks[me]); }
      const L = rest.map((c, i) => { const x = instIn(S, all[i], c.up); x.got = c.got; return x; }), h = foe.length - known.length; T.hands[1 - me] = known.map(c => { const x = instIn(S, c.id, c.up); x.got = c.got; return x; }).concat(L.slice(0, h)); if (S.decks) T.decks[1 - me] = L.slice(h); return T; };
  }
  // the table as one side sees it, with a guess in place of all it can't see
  const seenBy = (S, me, who = {}) => guess(S, me, who)(clone(S));

  // ---------------------------------------------------------------- the rest of a game, played quickly
  // Each side looks at a few of its moves, picked at random, and takes the best of them: nearly as good as looking at all, and three times as many games in the same time
  function some(S, pl, m) {
    const L = legal(S, pl), last = L.length - 1; let best = L[last], bs = -1e9;
    for (let k = 0; k <= m && k <= last; k++) {
      let a = L[last]; if (k) { const j = k - 1 + (Math.random() * (last - k + 1) | 0); a = L[j]; L[j] = L[k - 1]; L[k - 1] = a; }          // (ending the turn is always one of them)
      const T = clone(S); apply(T, pl, a); const e = judge(T, pl) + (Math.random() - 0.5) * 0.6 - taste(a); if (e > bs) { bs = e; best = a; }
    }
    return best;
  }
  const worth = S => { const d = TP.core.result(S); return (d > 0 ? 1 : d < 0 ? 0 : 0.5) + 0.01 * d; };          // (for side 0. Winning is what counts; by how much, hardly)

  // ---------------------------------------------------------------- the search
  // A place in the tree is a line of moves. kids: for each move from there, how often it was tried (n), could have been (av), and how it went for whoever made it (w)
  const node = () => ({ n: 0, kids: new Map() });
  function start(S, me, who = {}) {
    // (bluff: how often they feel like raising a pot whatever they hold. scare: how much they like to fold when they are raised)
    const cheek = Math.random() < (who.bluff || 0) ? 0.16 : 0, ask = !!S.ask;
    const root = node(), deal = guess(S, me, who), max = who.think || 600, C = who.c || 0.7, wide = who.wide || 1.1, noFold = who.fold === false; let n = 0, over = false;
    // (rash: how often they don't think at all and play what looks best this moment)
    const hasty = Math.random() < (who.rash || 0), only = hasty ? [choose(S.pots.some(P => P.sealed) ? deal(clone(S)) : S, me, { fold: noFold ? -99 : 0, scare: who.scare, noise: who.noise || 0.6 })] : moves(S, me, noFold); if (only.length === 1) over = true;
    function once() {
      const T = deal(clone(S)); let at = root; const path = []; let guard = 0;
      while (!T.over && guard++ < 60) {
        const w = T.turn, L = moves(T, w, noFold && w === me), K = [];
        for (const a of L) { const nm = nameOf(T, w, a); let k = at.kids.get(nm); if (!k) { const Q = clone(T); apply(Q, w, a); at.kids.set(nm, k = { n: 0, av: 0, w: 0, q: judge(Q, w) - taste(a), node: null }); } K.push([k, a]); }
        // (at first only the few that look best; more of them the more often this place is reached)
        K.sort((x, y) => y[0].q - x[0].q); const m = Math.min(K.length, Math.ceil(2 + wide * Math.sqrt(at.n))); let best = null, bs = -1e9;
        for (let i = 0; i < K.length; i++) { const [k, a] = K[i]; if (i >= m && a.t !== 'end') continue; k.av++; const u = k.n ? k.w / k.n + C * Math.sqrt(Math.log(k.av + 1) / k.n) : 10 - i * 0.1; if (u > bs) { bs = u; best = K[i]; } }
        const [k, a] = best; at.n++; path.push([k, w]); apply(T, w, a); advance(T); if (!k.node) { k.node = node(); break; } at = k.node;
      }
      while (!T.over && guard++ < 260) { const w = T.turn; apply(T, w, some(T, w, 6)); advance(T); }
      const r = worth(T); for (const [k, w] of path) { k.n++; k.w += w ? 1 - r : r; } n++;
    }
    const J = {
      get n() { return n; }, get over() { return over; }, root,
      // how hard the choice was: 0 one move is plainly best (or they are not thinking), 1 two look as good
      close() { if (only.length === 1) return hasty ? 0.15 : 0; const V = [...root.kids.values()].map(k => k.n).sort((a, b) => b - a); return V[1] ? V[1] / V[0] : 0; },
      // think for so many thousandths of a second (or to the end). true: made up their mind
      step(ms = 1e9) {
        const t0 = performance.now(); while (!over) {
          once(); if (n >= max) over = true;
          else if (n % 16 === 0 && n > max * 0.3) { const V = [...root.kids.values()].map(k => k.n).sort((a, b) => b - a); if (V[0] - (V[1] || 0) > max - n) over = true; }          // (nothing can catch the best one any more)
          if (performance.now() - t0 >= ms) break;
        }
        return over;
      },
      stop() { over = true; },
      // what they do. slip: how far below the best a move may look and still be played now and then
      pick() {
        if (only.length === 1) return only[0];
        const L = only.map(a => [a, root.kids.get(nameOf(S, me, a))]).filter(x => x[1] && x[1].n), feel = (a, k) => k.w / k.n + (a.t === 'fold' ? (ask ? who.scare : who.fold) || 0 : a.t === 'move' ? who.roam || 0 : a.t === 'raise' ? cheek : 0), top = Math.max(...L.map(x => x[1].n));
        if (!who.slip && !who.fold && !who.roam && !(ask && who.scare) && !cheek) return L.reduce((x, y) => (y[1].n > x[1].n ? y : x))[0];
        let best = null, bs = -1e9; for (const [a, k] of L) { if (k.n < top * 0.08) continue; const e = feel(a, k) - 0.35 / Math.sqrt(k.n) - (who.slip || 0) * Math.log(-Math.log(Math.random() || 1e-9) || 1e-9); if (e > bs) { bs = e; best = a; } }
        return best;
      },
      // what they expect: their best moves and how each looks, for the notes and the tests
      look() { return [...root.kids].filter(x => x[1].n).sort((a, b) => b[1].n - a[1].n).slice(0, 5).map(([nm, k]) => [nm, k.n, +(k.w / k.n).toFixed(2)]); },
    };
    return J;
  }
  const think = (S, me, who) => { const J = start(S, me, who); J.step(); return J.pick(); };
  return { start, think, watch, seenBy };
})();
TP.brain = TPBrain;
