'use strict';
// (plan 62, step 9) the meter's leading point and hips for the beasts of js/anim62-beasts-b.js (see tools/lead62.js)
// Only where the default is wrong for the art: the leading point stays the drawn pixel furthest forward unless named here.
if (typeof LEAD62_ARTS !== 'undefined') Object.assign(LEAD62_ARTS, {
  // the Storm Kite: it hangs hov build units up (js/foes/kite.js); the middle of its drawing swings with every bank and
  // beat of the fins, so the body's height is read from hov itself
  kite: { hips: p => ({ x: 0, y: -(p.hov || 0) * KT_S }) },
  // the Thunder Ram: the front of its horn's curl, where it strikes (js/foes/ram.js trHornFront; the drawing's front edge
  // flicked between the horn and the muzzle as the head swung); its hips are its haunches (rearing lifts the drawing's middle)
  ram: { what: 'horn front', lead: (A, p) => trHornFront(p), hips: p => { const R = trRig(p); return R.T(R.B(-12, -19)); } },
  // the Ember Whelp: its hips are its haunches (js/foes/whelp.js ewRig; rearing up to rake lifts the drawing's middle)
  // and it leads with its snout (js/foes/whelp2-fx.js WH_NOSE): the bite, the breath and the rakes are all thrown from the
  // head down; the drawing's front edge flicked between a forefoot and the head as it reared back to draw breath
  whelp: { what: 'snout', lead: (A, p) => { const R = ewRig(p); return ewScreen(R.T, R.H(10.6, 0.4), 0, p.yaw || 0); },
    hips: p => { const R = ewRig(p); return R.T(R.B(-9, -14)); } },
  // the Thing on the Roof: whichever of its two claws and its snout is furthest toward him (js/foes/roof.js rfJoints). The
  // drawing's front edge was mostly a hooked foot up in the roof, so the meter read no strike at all
  roof: { what: 'claws or snout', lead: (A, p) => {
    const J = rfJoints(p), q = [J.arms[0].hand, J.arms[1].hand, J.snout].reduce((a, b) => (b.x > a.x ? b : a)), c = Math.cos((p.yaw || 0) * D2R);
    return { x: -q.x * RF.k * c, y: -q.y * RF.k };
  } },
  // the Drake: its jaws (js/foes/drake.js dkSpot 'mouth'; the drawing's front edge flicked between the snout and a
  // forefoot as it landed); its hips are its haunches (dkRig), not the middle of a drawing its wings and neck swing
  // the Coal Toad: its lips (js/foes/coaltoad.js toadRig). The drawing's front edge flicked from a foot to the throat as it flew
  coaltoad: { what: 'lips', lead: (A, p) => { const G = toadRig(p); return { x: G.lips.x, y: G.lips.y }; } },
  // the Strider: turned away, the back hoof furthest out (it kicks with them); otherwise its nose. The drawing's front edge
  // flicked from a front hoof to the head as the neck came round, and from the near back leg to the far one in the kick
  strider: { what: 'nose or back hooves', lead: (A, p) => { const G = strdRig(p); if (Math.cos(p.th * D2R) >= 0) return G.nose;
    return G.legs.filter(L => L.back).map(L => L.P[3]).reduce((a, b) => (b.x > a.x ? b : a)); } },
  drake: { what: 'jaws', lead: (A, p) => dkSpot(p, 'mouth'), hips: p => { const R = dkRig(p); return R.T(R.B(R.D.hip[0], R.D.hip[1])); } },
});
