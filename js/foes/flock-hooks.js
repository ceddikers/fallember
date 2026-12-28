'use strict';
// THE FLOCK (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with mur.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { flock: 'It' });
if (typeof sfkHook === 'function') {
  const bird = (V, o) => { if (o.b && o.b.def.murF) return o.put('murRip', { R: 66, a: 2.35, life: 0.8 }); return o.put('murPlume', { R: 52, a: o.i % 2 ? 0.35 : 0.95, life: 0.6 }); };
  sfkHook('flock', { tones: MUR_T, drops: ['netCork', 'raceRibbon', 'holedStone', 'starterBell'], note: "When it's spread out you're only hitting air. Wait for it to come at you. It has to turn into one thing to do that, and it stays that way for a bit. That's when you use everything. And block. It takes your blessings.",
    tells: { murSpear: '{N} makes a spear', murHand: '{N} forms a hand to grab {T}', murWall: '{N} makes a wall', murBird: '{N} becomes one bird over everyone', murLoose: '{N} comes apart' },
    shapes: { murSpear: (V, o) => { const S = ((V.F && (V.F.act || V.shownLast(V.F.t))) || {}).sf, P = S && S.pth, j = P ? (S.sA / P.step) | 0 : 0; return o.put('murRip', { R: 62, a: P ? Math.atan2(P.TY[j], P.TX[j]) : 2.78, life: 0.65 }); }, murHand: [['murGrab', { R: 36, life: 0.55 }], ['murStamp', { R: 46, life: 0.75 }]], murWall: ['murDrop', { R: 46, life: 0.65 }], murBird: bird },
    snd: { murSpear: 'fhBlade', murHand: ['fhTalon', 'fhClub'], murWall: 'fhWing', murBird: 'fhWing' }, hits: { murHand: 2, murWall: 3, murBird: 5 } });
}
if (typeof clbIcons === 'function') clbIcons(A => { const P = { k: '#8c94c8', d: '#5c64a0', o: '#f0a878', w: '#fff0d0' }; A.murOpen = { pal: P, rows: ['k...d.k', '..k....', 'd...k.d', '.k.d...', '....k.k', 'k.d....', '...k.d.'] }; A.murOne = { pal: P, rows: ['k.....k', 'kk...kk', 'dkkkkko', '.dkwko.', '..kko..', '..dko..', '...o...'] }; });
if (typeof ART !== 'undefined' && ART.flock) {
  ART.flock.blurK = () => 0;          // (it's thousands of small things: out of focus it'd be mud)
  // which way each one's going when it gets to them
  ART.flock.hitWay = (a, b) => { const d = b.def; if (d.murG) return { x: 0, y: 0.3 }; if (d.murD) return { x: 0, y: 1 }; if (d.murW != null) return { x: -0.6, y: 0.85 }; if (d.murB != null) return { x: d.murB % 2 ? 0.7 : 0.5, y: 0.6 }; if (d.murF) return { x: -0.8, y: 0.7 }; return null; };
}
// every one of its blows turned aside: what comes back at it goes where the birds are just then, at the end of whatever they were doing (and there's a hole in them there: murHoles)
if (typeof View !== 'undefined' && View.counterOf && !View.counterOf.mur) {
  const c0 = View.counterOf; View.counterOf = function (e, hv, av, c, dir) {
    const a = e.act, S = a && murIs(a.actor) && a.sf, M = S && MUR_SEEN.get(av); if (M && M.off) { const [dx, dy] = { spear: [64, 24], hand: [10, 6], wall: [56, 40], bird: [26, 0] }[S.m] || [0, 0], h = e.blow && (e.blow.struckU || e.blow.tgt) || a.target, x = h.x + dx, y = h.y + dy; M.off = { x: x - av.u.x, y: y - av.u.y }; av.x = Math.round(x); av.y = Math.round(clamp(y, 215, 345)); av.lift = Math.round(y) - av.y; }
    return c0.apply(this, arguments); }; View.counterOf.mur = true;
}
