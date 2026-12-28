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
  const { DEFS, save: SAVE } = TP, { worthOf, priceOf, DECK_N, is } = TP.parts, { pair } = TPCosts, both = (a, b) => (pair[a] && pair[a][b]) || 0;
  // two cards go together if having both is worth this much more than having each: STAR points, a point being one more on a card's number
  const STAR = 0.14, goes = (a, b) => a !== b && both(a, b) >= STAR;

  const PLANS = [
    { id: 'blade', name: 'CUT THEM DOWN', say: "Lots of Blades. Cut your opponent's best cards down to nothing.", card: 'bCold' },
    { id: 'cup', name: 'BUILD THEM UP', say: 'Lots of Cups. Each one makes your other cards bigger.', card: 'cFire' },
    { id: 'leaf', name: 'KEEP MOVING', say: 'Lots of Leaves. Move to the pots where your opponent is weak.', card: 'lRam' },
    { id: 'stone', name: 'STAND FIRM', say: "Lots of Stones. They can't be cut, and they help each other.", card: 'sCairn' },
    { id: 'mix', name: 'A BIT OF EVERYTHING', say: 'Good cards from every suit.', card: 'c4' },
  ];
  // The lab measures power, so expensive cards tend to lead its table. Compare
  // value for mana, then reward the same combinations shown by the deck stars.
  const rating = c => worthOf(c) - 0.5 * priceOf(c) + 0.12 * Math.min(4, TP.parts.baseOf(c));
  // Suit payoffs scale with the number of partners, even when the lab has
  // too few games with a specific pair to mark it with a star.
  const feedsOn = {
    bCold: 'blade', b2: 'blade', xGrinder: 'blade', xPlanter: 'blade', cLamp: 'cup',
    lRam: 'leaf', xDancer: 'leaf', xDrummer: 'leaf', xTamer: 'leaf',
    sCairn: 'stone', xMason: 'stone', xChain: 'stone',
  };
  const support = (a, b) => feedsOn[a] && is(b, feedsOn[a]) ? 0.1 : 0;
  const link = (a, b) => 1.6 * both(a, b) + support(a, b) + support(b, a);
  const suits = ['blade', 'cup', 'leaf', 'stone'];
  // Score only the change from adding one card. These counts are shared by all
  // candidates for the same slot, including when the collection is complete.
  function gain(D, id) {
    const ones = D.filter(c => priceOf(c) === 1).length, early = D.filter(c => priceOf(c) <= 2).length;
    const late = D.filter(c => priceOf(c) >= 6).length, theme = D.filter(c => is(c, id)).length;
    const missing = id === 'mix' ? suits.filter(s => D.filter(c => is(c, s)).length < 2) : null;
    return c => {
      const cost = priceOf(c);
      let score = rating(c);
      for (const other of D) score += link(c, other);
      // Aim for two turn-one plays, five early cards and one or two finishers.
      // These are preferences, so a small collection can still fill every slot.
      if (cost === 1 && ones < 2) score += 2;
      if (cost <= 2 && early < 5) score += 2;
      if (cost >= 6) score += late === 0 ? 0.8 : late >= 2 ? -1.5 : 0;
      if (missing) {
        for (const suit of missing) if (is(c, suit)) score += 1.5;
      } else if (is(c, id)) {
        if (theme < 8) score += 0.55;
        if (cost <= 2) score += 0.25;
      }
      return score;
    };
  }
  const value = (D, id = 'mix') => D.reduce((v, c, i) => v + gain(D.slice(0, i), id)(c), 0);
  function build(id, own = SAVE.coll) {
    const pool = [...new Set(own)].filter(c => DEFS[c] && !DEFS[c].from).sort();
    if (pool.length < DECK_N) return null;
    const suit = c => is(c, id), need = id === 'mix' ? 0 : Math.min(6, pool.filter(suit).length);
    const plan = PLANS.find(p => p.id === id);
    // Seed each themed plan with its payoff if owned. Draft the rest, leaving
    // enough slots for at least six matching cards, including dual suits.
    const seed = need && plan && pool.includes(plan.card) ? plan.card : null;
    const D = seed ? [seed] : [];
    function pick(mustMatch) {
      const increase = gain(D, id);
      let best = null, high = -Infinity;
      for (const c of pool) {
        if ((mustMatch && !suit(c)) || D.includes(c)) continue;
        const score = increase(c);
        if (score > high) { high = score; best = c; }
      }
      return best;
    }
    while (D.length < DECK_N) D.push(pick(need - D.filter(suit).length === DECK_N - D.length));
    // One refinement pass lets later picks improve earlier choices. The old
    // card is always an option, including when the player owns exactly twelve.
    for (let i = seed ? 1 : 0; i < DECK_N; i++) {
      D.splice(i, 1);
      D.splice(i, 0, pick(D.filter(suit).length < need));
    }
    return D;
  }
  function keyOf(id, D) {
    if (!D || !D.length) return null;
    const plan = PLANS.find(p => p.id === id);
    if (plan && id !== 'mix' && D.includes(plan.card)) return plan.card;
    const candidates = D.filter(c => id === 'mix' || is(c, id));
    const score = a => rating(a) + D.reduce((s, b) => s + (a === b ? 0 : link(a, b)), 0);
    return candidates.sort((a, b) => score(b) - score(a))[0] || D[0];
  }
  return { PLANS, keyOf, STAR, both, goes, value, build };
})();
TP.plans = TPPlans;
