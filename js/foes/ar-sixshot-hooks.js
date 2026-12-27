'use strict';
// SIX-SHOT, UNDER THE STARS in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 2.2): the line under each move's name, the shape that's left where a hit lands and what it sounds like, Tess's note. Loads after ar-sixshot-moves.js, ar-sixshot.js and ar-sixshot-fx.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arSixshot = 'He';
if (typeof sfkHook === 'function') {
  // which way a bullet was going when it got there (and back the way it came if it was blocked)
  const way = o => { const M = o.a.sf && o.a.sf.st, i = o.b.def.stB, S = M && i != null ? M.S[i] : null, k = o.b.def.stU; let p = [262, 100]; if (S) p = S.drop ? (q => [q.x, q.y])(stcDropAt(S, S.T - STC_HOP)) : STC_SKY[S.path[S.path.length - 1]]; else if (k != null) { const D = STC_DRAW[k]; p = STC_GUN[D[D.length - 1]]; } return Math.atan2(o.y - p[1], o.x - p[0]) + (o.g === 'clean' ? Math.PI : 0); };
  const shot = (R, w) => (V, o) => { const M = o.a.sf && o.a.sf.st, S = M && M.S[o.b.def.stB]; o.put('stcNeedle', { R, w, a: way(o), T: S && S.lane ? STC_VI : STC_SV, life: 0.5 }); };
  sfkHook('arSixshot', {
    tones: STC_SV, drops: [], note: "I counted four stars once and pressed on three. Look up and count them before he shoots.",
    tells: { stcFirst: 'He fires a warning shot into the sky', stcOne: 'The last star fades as the shot nears {T}', stcTwo: 'One bullet goes high, the other goes low', stcWalk: 'He shoots the stars over your heads', stcShave: 'He comes at {T} out of the smoke', stcStars: 'He shoots stars out of the sky', stcRound: 'A shot curves in behind {T}', stcReload: 'His pistol clicks empty', stcMoon: 'He shoots the moon, and it turns over', stcUlt: 'Six shots go up and they all come back' },
    shapes: {
      stcOne: shot(78, 6), stcTwo: shot(64, 5), stcWalk: shot(58, 5), stcRound: shot(92, 7), stcStars: (V, o) => o.put('stcBroke', { R: 50, life: 0.6 }),
      stcShave: (V, o) => { const i = o.b.def.stC, d = o.side; if (i === 0) o.put('stcCurve', { R: 46, ox: -24, oy: 4, a0: 1.25, a1: -1.35, dir: d, life: 0.46 }); else if (i === 1) o.put('stcCurve', { R: 48, ox: -22, oy: -2, a0: -1.2, a1: 1.05, sq: 0.62, dir: d, life: 0.46 }); else o.put('stcBlunt', { R: 46, T: STC_GOLD, life: 0.5 }); },
      stcUlt: (V, o) => { if (o.b.def.stZ) { if (o.i < 6) o.put('stcCrater', { R: 104, x: 262, y: 'floor', life: 1.0 }); } else o.put('stcNeedle', { R: 62, w: 5, a: way(o), life: 0.5 }); },
    },
    snd: { stcOne: 'stcShotHit', stcTwo: 'stcShotHit', stcWalk: 'stcShotHit', stcRound: 'stcShotHit', stcStars: 'stcShotHit', stcShave: ['fhBlade', 'fhBlade', 'fhClub'], stcUlt: ['stcShotHit', 'stcShotHit', 'stcShotHit', 'stcShotHit', 'stcShotHit', 'stcMoonHit'] },
    hits: { stcOne: 1, stcTwo: 2, stcWalk: 3, stcShave: 3, stcStars: 4, stcRound: 1, stcUlt: 6 }, rhythm: { stcOne: 4, stcTwo: 4, stcWalk: 3, stcShave: 3, stcStars: 3, stcRound: 3 },
  });
}
