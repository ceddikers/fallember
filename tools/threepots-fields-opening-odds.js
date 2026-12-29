'use strict';
// node tools/threepots-fields-opening-odds.js
// Exact chance of no affordable play on the first turn, as a percentage.
// Every opening five has equal weight. The CPU redraws by cost, so order
// within a five (including how ties are broken) cannot affect affordability.
const F = require('./threepots-fields');
const decks = {...F.rosters, ...F.featured};
const firstMana = F.startMana({first:0}, 0, 1);
const secondMana = F.startMana({first:0}, 1, 1);
const budgets = {first:firstMana, second:secondMana, secondWithCoin:Math.min(F.CAP, secondMana+1)};

function miss(affordable, available, draws) {
  if (draws > available-affordable) return 0;
  let chance = 1;
  for (let i = 0; i < draws; i++) {
    chance *= (available-affordable-i)/(available-i);
  }
  return chance;
}

function odds(ids) {
  if (!F.valid(ids)) throw Error('Invalid Fields deck');
  const remaining = ids.length-5;
  const hand = [];
  const rows = Object.entries(budgets).map(([seat, mana]) => {
    const affordable = ids.filter(id => F.cards[id].cost <= mana).length;
    // Replacements come from the remaining deck, then the discards go
    // back before the second player's extra draw. On a miss, every
    // affordable card is still in that reshuffled deck.
    const extra = seat === 'first' ? 1 : miss(affordable,remaining,1);
    return {seat, mana, affordable, extra, misses:[0,0,0]};
  });
  let hands = 0;
  function visit(start) {
    if (hand.length < 5) {
      for (let i = start; i <= ids.length-(5-hand.length); i++) {
        hand.push({id:ids[i]});
        visit(i+1);
        hand.pop();
      }
      return;
    }
    hands++;
    const redraws = F.redraw({hand}).length;
    for (const row of rows) {
      if (hand.every(c => F.cards[c.id].cost > row.mana)) row.misses[redraws]++;
    }
  }
  visit(0);
  const result = {hands};
  for (const {seat, affordable, extra, misses} of rows) {
    const raw = misses.reduce((sum,n) => sum+n,0)/hands;
    const after = misses.reduce((sum,n,k) => sum+n*miss(affordable,remaining,k),0)/hands;
    result[seat] = {
      affordable,
      initialFive:raw*100,
      cpuFinalFive:after*100,
      cpuTurnOne:after*extra*100,
      // A lower bound on misses, without valuing cards kept for later.
      redrawTwoOnMissTurnOne:raw*miss(affordable,remaining,2)*extra*100
    };
  }
  return result;
}

const results = Object.fromEntries(Object.entries(decks).map(([name,ids]) => [name,odds(ids)]));
const rows = Object.values(results);
const mean = {};
for (const seat of Object.keys(budgets)) {
  mean[seat] = {};
  for (const key of Object.keys(rows[0][seat])) {
    mean[seat][key] = rows.reduce((sum,row) => sum+row[seat][key],0)/rows.length;
  }
}
console.log(JSON.stringify({budgets,results,mean}, (_,v) => typeof v === 'number' ? +v.toFixed(6) : v, 2));
