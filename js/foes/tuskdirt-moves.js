'use strict';
// THE TUSKER'S DIRT BALL (v0.62.0): its move (data only: tools/check.js loads this file). Drawn in js/foes/tuskdirt.js.
//
// The user (2026-12-07): "maybe tusker could like do an animation where it kicks up a dirt ball and then knocks it into
// the player". Its own move, not a volley: no rhythm, one ball, one block.
//
//   tkDirt  Dirt Ball  From where it stands: it scrapes the floor twice with a front hoof, packing the earth; the third
//                      scrape kicks a ball of it high into the air. It watches it go up, lowers its head and swings
//                      its tusks up through it as it comes down, like a club, and the ball flies straight at one of
//                      them and bursts. 1 hit. Block when it bursts on you, a breath after the tusk swing.
// TKD_KICK: when the ball leaves the hoof; TKD_FLY: from the swing to the landing.
const TKD_KICK = 1.24, TKD_FLY = 0.3;

Object.assign(MOVES, {
  tkDirt: {
    name: 'Dirt Ball', who: 'tusker', ranged: true, delay: 1.1,
    lead: [[0.28, 'paw', 0.28], [0.44, 'pawDown', 0.16, 'in'], [0.7, 'paw', 0.26], [0.86, 'pawDown', 0.16, 'in'],
      [1.1, 'dbPaw', 0.24, 'out'], [TKD_KICK, 'dbKick', 0.1, 'in'], [1.48, 'dbWatch', 0.24, 'out']],
    blows: [
      { at: 2.3, input: 'guard', wt: 7, str: 0.75, wind: -0.56, body: true, ball: true,
        keys: [[-0.56, 'dbCock', 0.24], [-TKD_FLY, 'dbBat', 0.08, 'in'], [-0.14, 'dbBatF', 0.16, 'out'], [0, 'dbBatF', 0.14]] },
    ],
    tail: [[0.4, 'dbProud', 0.4], [0.9, 'home', 0.5]], end: 0.92,
  },
});

// in its kit from act 1, about one turn in four (never twice running)
(function () {
  const K = KITS.tusker;
  if (!K) return;
  if (!K.moves.includes('tkDirt')) K.moves.push('tkDirt');
  const prev = K.ai;
  K.ai = (F, u) => {
    const m = u.mem, id = prev(F, u);
    m.dn = (m.dn || 0) + 1;
    if (m.dn === 2 || (m.dn > 2 && m.dlast !== 'tkDirt' && F.rng() < 0.25)) { m.dlast = 'tkDirt'; return 'tkDirt'; }
    m.dlast = id;
    return id;
  };
})();
