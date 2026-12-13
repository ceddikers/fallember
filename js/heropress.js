'use strict';
// (2026-12-13) The hero's presses. The first version had a closing shape, a hit mark and a finish for every move, all in fire
// colours over his fire. The user: "i think you may have cooked a bit too much cuase its hard to see", then "try a differnet
// more simple design". So it is one design for every move:
//   a small dark disc sits on the point he will strike, with the move's icon on it, and one plain ring closes on its edge.
//   In time: the disc bursts in one thin ring. Missed: the icon goes grey and drops. Nothing else is drawn.
// The timing and the ring's pace are the ones he always had. His ultimates are keys: one ember hops along them (cueEmber).
// A new move of his needs an icon in HERO_ICON, 19 pixels wide at most.

Object.assign(PRESS_ART, {
  phoenix: 'rr.............rr/.roo....w....oor./.rooo..www..ooor./..ooyy.oyo.yyoo../..royyyyyyyyyor../...rooyyyyyoor.../.....rooyoor...../......royor....../.......ryr......./......r.o.r....../.....r..r..r.....',
  guard: 'NNNNNNNNNNN/NyyyyoyyyyN/NyooorooooN/NyoorrroooN/NyorryrrooN/NyorywyrooN/NyorryrrooN/.NyorrrooN./.NyooooooN./..NyooooN../...NyooN.../....NNN....',
  ember: '....r..../...rr..../..roor.../.rooor.../.royoor../royyyor../royywyor./.rywwyr../.royyor../..rrrr...', ember2: '...r...../...rr..../...roor../..rooor../.roooyr../.royyyor./royywyor./.rywwyr../.royyor../..rrrr...',
  hSword: '.........ww/........wsw/.......wsw./......wsw../.....wsw.../.o..wsw..../.yowsw...../..yow....../..oyyo...../.E..oy...../E..........',
  hStreak: '..........ww/.......wwyy./....wwwyyo../..wwwyyyoo../.wyyyyoo..../yyyooo....../oorr........',
  hRise: '....w..../...www.../..wwyww../.wwyoyww./www.o.www/w..yoy..w/...yoy.../...ooo.../...oro.../....r....',
  hHeart: '..yyy.yyy../.yooyyyoooy./yooowwyooor/yoowwwyooor/yooowyyooor/.yooyyooor./..yooooor../...yooor.../....yor..../.....r.....',
  hWheel: '...ooooo.../..oy.w.yo../.oy..w..yo./oy...w...yo/o....y....o/owwwyryywwo/o....y....o/oy...w...yo/.oy..w..yo./..oy.w.yo../...ooooo...',
  hBrand: '.....y...../....ywy..../...yw.wy.../..yw.r.wy../.yw.ror.wy./yw.royor.wy/.yw.ror.wy./..yw.r.wy../...yw.wy.../....ywy..../.....y.....',
  hRush: 'ww...yy...oo.../.ww...yy...oo../..ww...yy...oo./...ww...yy...oo/..ww...yy...oo./.ww...yy...oo../ww...yy...oo...',
  hWalls: 'ww....r....ww/yw...rr....wy/yw...roor..wy/yw..rooor..wy/yw..royor..wy/yw.royyor..wy/yw.roywyor.wy/yw..rywyr..wy/ww..rrrrr..ww',
  hHorns: 'w...........w/cw.........wc/ccw.......wcc/cccw.....wccc/.cccc...cccc./..cccc.cccc../...eee.eee.../....ee.ee....',
});
const HERO_ICON = { heroChain: 'hSword', quickSlash: 'hStreak', risingEmber: 'hRise', heartfire: 'hHeart', cinderWheel: 'hWheel', searBrand: 'hBrand', blazingRush: 'hRush', phoenixSpiral: 'phoenix',
  sunbreaker: 'sun', backdraft: 'hWalls', wildfire: 'flame', hearthguard: 'guard', rmLock_hero: 'hHorns' };
const HERO_DISC = 12, HERO_HIT = 0.16, HERO_END = 0.34;          // the disc's size; how long a press in time and a miss show
// the icon of the move he is using; null for anyone else, and for a pair move
const heroPress = a => (a && a.actor.kind === 'hero' && !a.move.pair && (HERO_ICON[a.id] || HERO_ICON[Object.keys(HERO_ICON).find(k => MOVES[k] === a.move)] || 'hSword')) || null;
function heroDisc(x, y, r, c) {
  const g = UI.g; g.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, (r + 0.4) * (r + 0.4) - j * j))); g.fillRect(x - w, y + j, w * 2 + 1, 1); }
}
function cueHeroRing(id, a, x, y, r, now) {
  const b = a.blows[a.bi]; if (!b || b.input === 'auto') return;          // (a blow that lands by itself asks for nothing)
  x = Math.round(x); y = Math.round(y);
  heroDisc(x, y, HERO_DISC + 1, INK); heroDisc(x, y, HERO_DISC - 1, now ? '#fff3d6' : '#2a1a1c');
  pressArc(x, y, HERO_DISC, 1, 0, TAU, now ? '#ffffff' : '#ff9a30', 1); pressPose(id, x, y, now ? { how: '#b03010' } : {});
  if (r === null) return;
  const R = HERO_DISC + Math.max(0, r - 6); pressArc(x, y, R, 1, 0, TAU, INK, 6); pressArc(x, y, R, 1, 0, TAU, now ? '#ffffff' : '#ffe6b8', 3);
}
// what a press left (called while it lasts)
function cueHeroHit(id, a, b, x, y, d) {
  const g = UI.g, ok = b.grade === 'clean' || b.grade === 'good', L = ok ? HERO_HIT : HERO_END, e = d / L; if (e >= 1) return;
  x = Math.round(x); y = Math.round(y); g.save(); g.globalAlpha = 1 - e * e;
  if (ok && a.blows[a.bi] && !a.done && a.blows[a.bi] !== b && a.blows[a.bi].input !== 'auto') {}          // (the next ring is already coming: nothing between them)
  else if (ok) { const R = HERO_DISC + (b.grade === 'clean' ? 16 : 8) * easeOut(e); pressArc(x, y, R, 1, 0, TAU, INK, 4); pressArc(x, y, R, 1, 0, TAU, '#ffffff', 2); }
  else pressPose(id, x - 6 * e, y - 8 * e + 34 * e * e, { how: 'grey' });
  g.restore();
}

// ---- his ultimates' keys: one ember hops from key to key, and is on each as it is to be pressed. A key missed, and it smokes
function cueEmber(t, L, at, S, lead, a, B) {
  const g = UI.g, n = L.length, edge = Math.round(at[0].y - S / 2) - 1;
  const where = q => {
    if (q < L[0]) { const p = (q - L[0] + lead) / lead; return p < 0 ? null : { x: at[0].x - 40 * (1 - p), y: edge - 30 * (1 - p * p) }; }
    for (let k = 0; k < n - 1; k++) if (q < L[k + 1]) { const p = (q - L[k]) / (L[k + 1] - L[k]); return { x: lerp(at[k].x, at[k + 1].x, p), y: edge - 4 * Math.min(22, 60 * (L[k + 1] - L[k])) * p * (1 - p) }; }
    const o = (q - L[n - 1]) / 0.2; return o > 1 ? null : { x: at[n - 1].x, y: edge, out: o };
  };
  B.forEach((q, k) => { const d = q.pressT != null ? t - q.pressT : q.at != null ? t - q.at : -1; if ((q.grade === 'miss' || q.grade === 'wrong') && d >= 0 && d < 0.5) pressSmoke(at[k].x, edge - 5, d, 0.5); });
  const b = where(t); if (!b) return; g.save(); if (b.out) g.globalAlpha *= 1 - b.out;
  const id = Math.floor(t * 9) % 2 ? 'ember' : 'ember2'; for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pressPose(id, b.x + x, b.y - 6 + y, { how: INK }); pressPose(id, b.x, b.y - 6);
  g.restore();
}
