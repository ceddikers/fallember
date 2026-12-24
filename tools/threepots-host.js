'use strict';
// THREE POTS, INSIDE FALLEMBER (2026-12-24, the user: "can we connect this to the main game now"). The game opens this page over itself in a frame (js/cards.js) and says, in the
// frame's name, where you are sitting and what you have:
//   at      'town' his table in town, everyone who is there · 'road' his table on the cliff road · 'fire' a campfire, for gold · 'cards' nothing to play: only the cards you just won
//   save    your cards, kept in the game's own save slot. Nothing is read from or written to this browser's own copy of the card game
//   here    who is in town by now · met: the special cards of foes you have met, the only ones a cup can pay
//   owed    cards from fights you have won and not been given yet: [card, who it was]
//   shop    in town, once he has been beaten: what he sells and for how many embers · embers: how many you have
//   opt     how loud the game is set · calm: less movement · pay: what a win at the fire is worth · sat: you have already played at this fire
// On its own (tools/threepots.html, and the phone page) there is no such name, TPHost is null, and nothing here does anything.
const TPHost = (() => {
  let J = null; try { if (window.parent !== window && /^threepots:/.test(window.name)) J = JSON.parse(window.name.slice(10)); } catch (e) { J = null; }
  if (!J || !J.at) return null;
  const tell = (what, o) => window.parent.postMessage(Object.assign({ threepots: what }, o), '*');
  return Object.assign(J, {
    owed: J.owed || [], here: J.here || [], met: J.met || [], gone: 0, res: null,
    BACK: { town: 'BACK TO TOWN', road: 'BACK TO THE ROAD', fire: 'BACK TO THE FIRE', cards: 'GO ON' }[J.at],
    keep(save) { tell('save', { save: JSON.parse(JSON.stringify(save)) }); },
    ready() { tell('ready'); },
    // the first card is down at the fire: that was your one sitting here
    sit() { if (!this.sat) { this.sat = true; tell('sat'); } },
    paid(n) { tell('pay', { n }); },
    // bought: the game takes the embers and keeps the save, both at once
    buy(id, save) { this.embers -= this.shop[id]; tell('buy', { id, save: JSON.parse(JSON.stringify(save)) }); },
    // up from the table. The song goes down with it (threepots-menus.js)
    leave() { if (this.gone) return; this.gone = performance.now(); tell('leave', { res: this.res }); },
  });
})();
