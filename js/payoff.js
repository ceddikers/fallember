'use strict';
// (plan 58, docs/plan/58-clean-payoffs.md) A moment of their own for the party when every press of a move is clean. The
// user (2026-12-16): "does every character have some sort of satisfying moment? they dont have to be slow mo but stuff
// like simon swiping his sword to pop the procs etc", then "yeah id like them to get those satisfying moments".
// The hero has his finishing hits (js/herofin.js). For the rest, as a move's last blow lands with every press of it clean,
// Payoff.on[kind](V, e) plays: something in the fight, not just over the keys. Nothing here changes a number.
// Each fighter's own is in its own file (payoff-duelist.js, payoff-mage.js, payoff-archer.js, payoff-healer.js).
const Payoff = {
  on: {},
  // is this landing the end of a move played all clean? (a: the action, e: its 'land' event)
  due(e) {
    const a = e.act;
    if (!a || !a.actor || a.actor.side !== 'hero' || a.actor.kind === 'hero' || e.item || e.finale) return false;
    const m = a.move;
    if (!m || m.ult || m.pair) return false;
    if (e.blow !== a.blows[a.blows.length - 1]) return false;
    const P = fightPresses(a);
    return P.length > 0 && P.every(q => q.grade === 'clean');
  },
};
if (typeof document !== 'undefined') (function payoffHook() {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'land' && Payoff.due(e)) {
      const f = Payoff.on[e.act.actor.kind];
      if (f && !(e.act.payoffDone)) { e.act.payoffDone = true; f(this, e); }
    }
    return r;
  };
})();
