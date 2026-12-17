'use strict';
// (plan 62, step 8) the meter's leading point and hips for four secret bosses: the Shrouded Man, the Saint, the One Wing
// (the two fused) and Nobody (see tools/lead62.js). All four stand on castRig's hips (Nobody on his own copy of the rule:
// js/foes/nobody.js nobRig, hips at -hip + drop - air), so raising drop lowers them.
if (typeof LEAD62_ARTS !== 'undefined') (() => {
  const hips = p => (typeof p.drop === 'number' ? { x: p.hx || 0, y: p.drop - (p.air || 0) } : null);
  Object.assign(LEAD62_ARTS, {
    // the far end of his five-piece sword (js/foes/shroud.js shrRig: G.tip)
    shroud: { lead: (A, p) => shrRig(p).tip, what: 'sword point', hips },
    // the moonblade moves when she moves a hand, so the hand that moves it leads (js/foes/saint.js saiRig)
    saint: { lead: (A, p) => saiRig(p).hand, what: 'blade hand', hips },
    // the fused body's near hand (her hand, js/foes/asone.js asoRig): its sword is mostly in pieces round it, not in a hand
    asone: { lead: (A, p) => asoRig(p).hand, what: 'blade hand', hips },
    // Nobody keeps his hands in his pockets: what he hits with is his drawn shape's front (the meter's own fallback)
    nobody: { hips },
  });
})();
