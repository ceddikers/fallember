'use strict';
// (plan 62, step 9) the meter's leading point and hips for the beasts of js/anim62-beasts-a.js (see tools/lead62.js)
// Only where the meter's own guess is wrong for the art. Its guess for the lead is the drawn pixel furthest forward: on
// the stag, the stalker, the moth and the beetle that pixel hops between two parts from one sixtieth to the next (the
// antler tips and the muzzle, the beak and a kicking foot, a wing tip and the body, the horn and the front legs), so the
// meter read jumps that aren't in the drawing. Its guess for the hips is the middle of the drawn shape: on the fliers the
// great wings beating up and down move that middle, so the body is read instead.
// A point of a flat skeleton T(q) is put on the screen as the sculptor turns it (scAt: yaw about the upright, d toward us).
const lead62BA = (s, d, yaw, tilt) => { const c = Math.cos((yaw || 0) * D2R), n = Math.sin((yaw || 0) * D2R); return { x: s.x * c + d * n, y: (-s.x * n + d * c) * tilt + s.y - d * tilt }; };
if (typeof LEAD62_ARTS !== 'undefined') Object.assign(LEAD62_ARTS, {
  // the White Stag: the brow tine of its antlers (what it rakes and rams with); its hips are its hip joint (the middle of
  // its shape rides up and down with the antlers)
  stagGC: { what: 'brow tine', lead: (A, p) => { const J = sgJoints(p); return lead62BA(J.T(J.H(9, -3.4)), 0, p.yaw, SG.tilt); },
    hips: p => { const J = sgJoints(p); return lead62BA(J.T(J.hip), 0, p.yaw, SG.tilt); } },
  // the Mire Stalker: the point of its spear of a beak; its hips are where its body turns on its legs (its long neck
  // moves the middle of its shape)
  stalker: { what: 'beak', lead: (A, p) => { const J = msJoints(p); return lead62BA(J.T(msBeakTip(J)), 0, p.yaw, MS.tilt); },
    hips: p => { const J = msJoints(p); return lead62BA(J.T(J.B(-2, -47)), 0, p.yaw, MS.tilt); } },
  // the Cinder Beetle: the tip of its long horn (its own points, already turned; the drawn horn ends three quarters of
  // the way to cbPts' tip, which the effects aim past); its hips are its hind hips, where its body pitches
  beetle: { what: 'horn', lead: (A, p) => { const P = cbPts(p), b = P.hornBase, t = P.horn; return { x: b.x + (t.x - b.x) * 0.75, y: b.y + (t.y - b.y) * 0.75 }; },
    hips: p => cbScr(cbBody(p)(p.pvx == null ? CB_PIV.x : p.pvx, CB_PIV.h, 0), p.yaw || 0) },
  // the Rockjaw: the chisel edge of its plated snout (its own rjTip; it butts, bites and smashes with it). The shape's
  // front column is the two jaws, and its middle hopped from one to the other as the mouth opened
  rockjaw: { what: 'snout', lead: (A, p) => rjTip(p) },
  // the Mine Crawler: its fang tips (its own mcHeadPts), or the ore club at its tail end while that is swung up over its
  // back (Ore Whip). The shape's front hopped between the feelers, the fangs and the legs
  crawler: { what: 'fangs', lead: (A, p) => {
    if ((p.whip || 0) > 50) { const J = mcJoints(p), c = J.segs[J.segs.length - 1].c; return { x: -c.x, y: -c.h + c.d * MC.tilt }; }
    return mcHeadPts(p).tip;
  } },
  // the Ash Jackal: the shape's front is right (its muzzle); its hips are its near hip joint (its big ears and tail move
  // the middle of its shape)
  jackal: { hips: p => { const R = ajRig(p); return lead62BA(R.T(R.hN.hp), 0, p.yaw, AJ_KIT.tilt); } },
  // the Lantern Moth: its head, or the bead on its feeler while the feeler is out (Lamp Swing); its hips are the thorax
  moth: {
    what: 'head',
    lead: (A, p) => { const J = lmJoints(p), q = J.lure.length ? J.lure[J.lure.length - 1] : J.head; return lead62BA(J.T(q), 0, p.yaw, LM.tilt); },
    hips: p => { const J = lmJoints(p); return lead62BA(J.T(J.B(0, 0)), 0, p.yaw, LM.tilt); },
  },
  // the Duskwing and the Hunter: the striking foot (their own edge, as before); hips are the body under the wings
  duskwingGC: { hips: p => { const J = ART.duskwingGC3.joints3(p); return lead62BA(J.T(J.B(0, 0)), 0, p.yaw, DUSK5.tilt); } },
  hunterGC: { hips: p => { const J = huJoints(p); return lead62BA(J.T(J.B(0, 0)), 0, p.yaw, HU.tilt); } },
});
