'use strict';
// THE THREE AT THE GATE (area 6 act 2's boss): what gets plugged into the rest of the game. Loaded last.
// Yew's as tall as the stage is deep, so while they're here the top of the picture stays nearly sharp (js/lens.js)
{ const c0 = typeof cqClearK === 'function' ? cqClearK : () => 0; cqClearK = function () { return Math.max(c0(), View.F && View.F.ygtOn ? 0.8 : 0); }; }
if (typeof FOE_WORD !== 'undefined') { Object.assign(FOE_WORD, { gateyew: 'He', gaterowan: 'She', gatethorn: 'They' }); if (typeof FOE_PROPER !== 'undefined') for (const k of YGT_ALL) FOE_PROPER.add(k); }
if (typeof sfkHook === 'function') {
  // (every hit's mark is put down with the hit itself, in gatethree-fx.js and gatethree2-fx.js: the cut the sword really made, the foot, the four fingers)
  const own = () => null, drops = ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'];
  sfkHook('gatethorn', {
    tones: ['#14142a', '#3c4060', '#a4a8c0', '#f4f0f4', '#e02c48'], drops, note: "Don't watch all three of them, watch the sword. When they throw it there's nobody holding on to it. Block it right then and it ends up in the sand, and they all take a third more until they've got it back.",
    tells: { ygtTho: '{N} comes up from under {T}', ygtPass: '{N} throws the sword past {T}', ygtFour: '{N} only needs two fingers', ygtShut: "They're shutting the gate", ygtThree: 'The sword never stops moving', ygtToday: 'They shut the gate on everyone' },
    shapes: { ygtTho: own, ygtPass: own, ygtFour: own, ygtThree: own, ygtToday: own }, snd: { ygtTho: 'fhBlade', ygtPass: 'fhBlade', ygtFour: ['fhWood', 'fhWood', 'fhWood', 'fhKick'], ygtThree: 'fhBlade', ygtToday: ['fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhStone'] },
    hits: { ygtTho: '1-3', ygtPass: 2, ygtFour: 4, ygtShut: 0, ygtThree: 6, ygtToday: 6 }, rhythm: { ygtTho: 2, ygtPass: 3, ygtFour: 2, ygtThree: 2, ygtToday: 3 },
  });
  sfkHook('gaterowan', {
    tones: ['#2a0814', '#7c1c2c', '#cc3c40', '#ff9c6c', '#fff0c8'], drops, note: "Hit whoever's got the sword and they'll only hand it to the next one, so don't bother chasing it. Pick one of the three and stay on them.",
    tells: { ygtRow: '{N} spins with the sword', ygtSlv: '{N} ties {T} up in her sleeves' }, shapes: { ygtRow: own, ygtSlv: own }, snd: { ygtRow: ['fhBlade', 'fhBlade', 'fhKick'], ygtSlv: ['fhGust', 'fhGust', 'fhKick'] }, hits: { ygtRow: '1-3', ygtSlv: 3 }, rhythm: { ygtRow: 2, ygtSlv: 2 },
  });
  sfkHook('gateyew', {
    tones: ['#1c1018', '#4c3428', '#8c6c4c', '#c0c0cc', '#ffd8b4'], drops, note: "He's slow, and he's got most of the health. If he picks you up your next turn comes later, so save a block for that one.",
    tells: { ygtYew: '{N} brings the sword down on {T}', ygtUp: '{N} throws Rowan into the air', ygtSit: '{N} brushes {T} aside' }, shapes: { ygtYew: own, ygtUp: own, ygtSit: own }, snd: { ygtYew: 'fhBlade', ygtUp: 'fhBlade', ygtSit: 'fhClub' }, hits: { ygtYew: '1-2', ygtUp: 1, ygtSit: 1 }, rhythm: { ygtYew: 2, ygtUp: 2, ygtSit: 2 },
  });
}
// which way each hit goes: down on you, up under you, from behind, back to her on the end of a sleeve, or in from both sides at once
if (typeof ART !== 'undefined') {
  const way = (a, b) => { const d = b.def; return d.ygDoor ? { x: 0, y: 0.9 } : d.ygSit || d.ygDn ? { x: -0.1, y: 1 } : d.ygUp ? { x: d.back ? 0.5 : -0.7, y: 0 } : d.ygC === 1 ? { x: 0.8, y: 0 } : d.ygC === 2 ? { x: -0.5, y: 0.9 } : d.ygBk || d.back ? { x: 1, y: 0 } : a.id === 'ygtYew' || (a.id === 'ygtTho' && !d.ygTh) ? { x: -0.45, y: 1 } : null; };
  for (const k of YGT_ALL) if (ART[k]) ART[k].hitWay = way;
}
if (typeof clbIcons === 'function') clbIcons(A => { const pal = { w: '#fff0e0', d: '#7c2038', g: '#f0b058', b: '#8c4440', s: '#c08c84' }; A.ygtHas = { pal, rows: ['.....ww', '....wdw', '...wdw.', 'g.wdw..', '.gdw...', '.bg....', 'b..g...'] }; A.ygtBare = { pal, rows: ['...g...', '...b...', '.ggggg.', '..wdw..', '..wdw..', 's.wdw.s', 'sssssss'] }; });
