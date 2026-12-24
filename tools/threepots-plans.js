'use strict';
// THREE POTS, building a deck (2026-12-22). The user: "maybe add more plain cards and a way to increase deck limit? idk it feels like deck building is a bit
// disjointed". Measured first: a deck built round one suit won no more than the mixed one you start with, so nothing in a deck led to anything else. Three answers:
//   eight more plain cards (threepots.js)       two to a suit, one of them worth more the more of that suit you play
//   what goes with what (goes, below)           while you read a card on the deck screen, the ones it works with are marked with a star
//   five plans (PLANS, below)                   BUILD FOR ME makes a deck round one idea, from the cards you have. A place to start from, not the best there is
// What a card is worth, and what two are worth together, comes from the lab (threepots-costs.js, written by threepots-lab.js). Until it was
// built the stars were my reading of what is written on the cards, and the plans came from games played by the game's own brain, which plays badly.
// (Until 2026-12-24 a deck also had a limit on what its cards cost: see threepots.js)
const TPPlans = (() => {
  const { DEFS, save: SAVE } = TP, { worthOf, priceOf, DECK_N, is } = TP.parts, { pair, curve } = TPCosts, both = (a, b) => (pair[a] && pair[a][b]) || 0;
  // two cards go together if having both is worth this much more than having each: STAR points, a point being one more on a card's number
  const STAR = 0.25, goes = (a, b) => a !== b && both(a, b) >= STAR;

  const PLANS = [
    { id: 'blade', name: 'CUT THEM DOWN', say: "Lots of Blades. Cut your opponent's best cards down to nothing.", card: 'bCold' },
    { id: 'cup', name: 'BUILD THEM UP', say: 'Lots of Cups. Each one makes your other cards bigger.', card: 'cFire' },
    { id: 'leaf', name: 'KEEP MOVING', say: 'Lots of Leaves. Move to the pots where your opponent is weak.', card: 'lRam' },
    { id: 'stone', name: 'STAND FIRM', say: "Lots of Stones. They can't be cut, and they help each other.", card: 'sCairn' },
    { id: 'mix', name: 'A BIT OF EVERYTHING', say: 'Good cards from every suit.', card: 'c4' },
  ];
  // what a deck is worth: its cards, and every two of them that you will hold together (you hold 7 of 12, so the second is there 6 times in 11 that the first is)
  // (and what it loses if its cards cost too much, or too little, in all: threepots-costs.js, curve)
  const bent = D => (curve ? curve.off * (D.reduce((s, a) => s + priceOf(a), 0) * 7 / DECK_N - curve.all) ** 2 : 0);
  const value = D => -bent(D) + D.reduce((s, a, i) => s + worthOf(a) + D.slice(i + 1).reduce((t, b) => t + both(a, b), 0) * 6 / 11, 0);
  // a deck of twelve for a plan, from these cards: at least six of its own suit. It starts from any twelve and swaps one card at a time, taking a worse deck now and then early on so as not to stop at the first good one.
  // (The same cards always give the same deck: the dice here are its own.)
  function build(id, own = SAVE.coll) {
    const L = own.filter(c => DEFS[c] && !DEFS[c].from), suit = c => is(c, id); if (L.length < DECK_N) return null;
    let r = 7; const dice = () => (r = (r * 16807) % 2147483647) / 2147483647, need = id === 'mix' ? 0 : Math.min(6, L.filter(suit).length);
    // (short of the suit: how far off, at a price nothing is worth)
    const off = D => Math.max(0, need - D.filter(suit).length) * 4, legal = D => D.filter(suit).length >= need; let top = null, topV = -1e9;
    for (let go = 0; go < 4; go++) {
      let D = []; while (D.length < DECK_N) { const c = L[dice() * L.length | 0]; if (!D.includes(c)) D.push(c); }
      let v = value(D) - off(D); const steps = 900; for (let t = 0; t < steps; t++) {
        const heat = 1.5 * (1 - t / steps) ** 2 + 0.02, x = L[dice() * L.length | 0]; if (D.includes(x)) continue; const E = D.slice(); E[dice() * DECK_N | 0] = x; const w = value(E) - off(E);
        if (w > v || dice() < Math.exp((w - v) / heat)) { D = E; v = w; if (v > topV && legal(D)) { topV = v; top = D.slice(); } } }
    }
    return top;
  }
  // the card a deck is most about, for the screen: the one that is worth the most to it, by itself and with the rest (of the plan's own suit, if it has one)
  const keyOf = (id, D) => D && D.filter(c => id === 'mix' || is(c, id)).map(c => [c, worthOf(c) + D.reduce((t, b) => t + (b === c ? 0 : both(c, b)), 0)]).sort((a, b) => b[1] - a[1])[0][0];
  return { PLANS, keyOf, STAR, both, goes, value, build };
})();
TP.plans = TPPlans;
