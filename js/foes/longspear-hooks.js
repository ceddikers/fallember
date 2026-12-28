'use strict';
// THE LONG SPEAR (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with lgs.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { longspear: 'They' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('longspear');
if (typeof sfkHook === 'function') {
  // the way the point was going
  const mk = (V, o, R) => { const no = o.b && typeof rfeOut === 'function' && rfeOut(o.b), a = View.F && View.F.act, S = (a && a.sf) || {}, i = o.i || 0, v = a && View.of(a.actor), K = v && v.lgsK, tp = K && K.tip, an = S.m === 'under' ? 90 : tp ? Math.atan2(-tp.ty, tp.tx) / D2R : 180; return o.put('lgsMark', { R: R * (no ? 0.55 : 1), a: an, life: no ? 0.3 : 0.5, seed: 4 + i * 3 }); };
  sfkHook('longspear', { tones: ['#6c0e14', '#ac1e1c', '#e4a43c', '#ffe08c', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: 'They never move, but the spear reaches as far as it has to. After a move it stays out until their next turn. The first hit on them while it is out does half again as much.',
    tells: { lgsOne: 'The spear shoots straight at {T}', lgsPast: 'The spear goes past {T} and comes back', lgsUnder: 'The spear comes up out of the sand', lgsThread: 'The spear weaves along the line', lgsFar: 'The spear swings in a full circle' },
    shapes: { lgsOne: (V, o) => mk(V, o, 52), lgsPast: (V, o) => mk(V, o, 42), lgsUnder: (V, o) => mk(V, o, 42), lgsThread: (V, o) => mk(V, o, 40), lgsFar: (V, o) => (o.b && ((o.b.def || o.b).lgsI === 3 || o.b.lgsI === 3) ? o.put('lgsKnot', { R: 40, a: typeof rfeOut === 'function' && rfeOut(o.b) ? 1 : 0, life: 0.62, seed: 9 + (o.i || 0) * 5 }) : mk(V, o, 44)) },
    snd: {}, hits: { lgsPast: 2, lgsUnder: 2, lgsThread: 3, lgsFar: 4 }, rhythm: { lgsOne: 3, lgsPast: 4, lgsUnder: 3, lgsThread: 3, lgsFar: 3 } });
}
if (typeof ART !== 'undefined' && ART.longspear) ART.longspear.hitWay = (a, b) => { const S = a.sf || {}; return S.m === 'under' ? { x: 0, y: -1 } : S.m === 'past' ? { x: b.lgs === 'back' ? 1 : -1, y: 0 } : { x: S.m === 'thread' && a.blows.indexOf(b) === 1 ? 1 : -1, y: 0 }; };
// while you're out over the sea with it, there's nobody there to point at
if (typeof View !== 'undefined' && View.aimOf) { const m0 = View.aimOf; View.aimOf = function (F) { const a = F && F.act, S = a && a.id === 'lgsFar' && a.sf; if (S && S.flA && !lgsCalm() && F.t > a.t0 + S.flA + 0.05 && F.t < a.t0 + S.flE + 0.1) return null; return m0.apply(this, arguments); }; }
// they never take a step, so there's nothing to leave a print
if (typeof ftpGo === 'function') { const g0 = ftpGo; ftpGo = function (F, a) { if (a && lgsIs(a.actor)) return; return g0.apply(this, arguments); }; }
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'lgsFar' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < S.go || s > S.TF + 1 ? 0.85 : s < S.flA ? 0.3 : s < S.flE ? 0.16 : s < S.wr ? 0.3 : 0.1); }; }
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('longspear'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.lgsOut = { pal: { k: '#1a0810', r: '#ac1e1c', o: '#e44a2c', g: '#ffe08c', w: '#f0e8f4', s: '#948cb4' }, rows: ['............', '.........kk.', '........kork', '........krgk', '.kkkkkkkkork', 'kswwwwskorrk', 'kkssssgkrgk.', '.kkkkkkkork.', '......kkrk..', '....kkgrk...', '..kkrork....', '..krrkk.....'] };
});
