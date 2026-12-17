'use strict';
// (plan 62, step 8) the meter's leading point and hips for five secret bosses: Sable, the Ink Master, Six-Shot, the Dealer and the Collector (see tools/lead62.js)
// (The Dealer has no moves yet: KITS.dealer is passive, so he is not here.) The four others stand on castRig (js/cast.js), so their hips are drop below their rest height, less air (Six-Shot's hx is his hat, so
// the hips' x is the lean for everyone here). Sable leads with her near blade's point (her own edge(), as before); the Ink
// Master with the tip of her brush's hair; Six-Shot with his gun's muzzle; the Collector with the far end of whatever is in his hands (the head of the halberd, the spear, the axe, the fork, the staff,
// the hook's point), or the hand on the rope (the far hand for the hammer, the near one for the whip) and when the thing is on the rack or out in the world.
if (typeof LEAD62_ARTS !== 'undefined') Object.assign(LEAD62_ARTS, {
  sableGC: { lead: (A, p) => { const e = A.edge(p); return e[e.length - 1]; }, what: 'near blade point' },
  inkmaster: { lead: (A, p) => ikTip(p), what: 'brush tip' },
  sixshot: { lead: (A, p) => sixMuzzle(p), what: 'gun muzzle' },
  collector: { lead: (A, p) => {
    const G = cqRig(p), w = cqHeld(p);
    if (w === 2) return G.handL;          // (the meteor hammer: the far hand works the rope, the near one holds the coil)
    if (!w || p.sl > 0.5 || p.wl > 0.5 || p.out > 0.5 || w === 9) return G.hand;
    if (w === 5) return castAt(G.H, G.wa)(28, 4 * (p.ws || 0));
    if (w === 7 && p.s3 > 0.5 && typeof cqPieces === 'function') { const P = cqPieces(G, p); return P[2][1]; }
    return cqHold(G, w)(CQ_SLOT[w].L);
  }, what: 'weapon head' },
});
if (typeof LEAD62_ARTS !== 'undefined') for (const k of ['sableGC', 'inkmaster', 'sixshot', 'collector'])
  LEAD62_ARTS[k].hips = p => (typeof p.drop === 'number' ? { x: p.lean || 0, y: p.drop - (p.air || 0) } : null);
