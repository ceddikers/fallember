'use strict';
// THE CHAMPION (area 6 act 2, secret boss; docs/plan/81 section 7.2, 84 and 85). What the rest of the game needs to know about her: words, pictures, the camera's blur, which way her cuts push you. Loaded last.
// Her stop on the road is in js/lastchair.js.

// ---------------------------------------------------------------- the top of the picture stays sharp: her head's up there, and so's the sword
{ const c0 = typeof cqClearK === 'function' ? cqClearK : () => 0; cqClearK = function () { const F = View.F; return Math.max(c0(), F && F.chm ? 0.86 : 0); }; }
if (typeof FOE_WORD !== 'undefined') FOE_WORD.champion = 'She';
if (typeof sfkHook === 'function') {
  const own = () => null, B = 'fhBlade', all = {}; for (const id of KITS.champion.moves) all[id] = own;          // (every cut's mark is put down with the cut itself, in champion-fx.js)
  sfkHook('champion', {
    tones: ['#1c1830', '#5c5478', '#b4b0cc', '#f4f0f8', '#f0b850'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: "She's only got five cuts. Learn them now, while she's ninety-one and slow, because it's the same five the whole way through and she doesn't stay ninety-one.",
    tells: { chmDoor: '{N} cuts straight across {T}', chmHay: '{N} cuts low, out and back', chmWell: '{N} brings the blade down on {T}', chmNeedle: '{N} only needs one small gap', chmHome: '{N} turns her back on {T}', chmTwo: '{N} cuts with a two-handed grip', chmThree: '{N} unleashes a flurry of cuts', chmShow: '{N} is showing off',
      chmYounger: '{N} gets thirty years younger', chmNinety: "She repeats the cut through the years" },
    shapes: all, snd: { chmDoor: B, chmHay: B, chmWell: B, chmNeedle: B, chmHome: B, chmTwo: B, chmThree: B, chmShow: B, chmYounger: B, chmNinety: B }, hits: { chmDoor: 1, chmHay: 2, chmWell: 1, chmNeedle: 1, chmHome: 1, chmTwo: '2-3', chmThree: '3-4', chmShow: '2-4', chmYounger: '2-6', chmNinety: 9 },
    rhythm: { chmDoor: 1, chmHay: 2, chmWell: 2, chmNeedle: 1, chmHome: 2, chmTwo: 2, chmThree: 3, chmShow: 3, chmYounger: 2, chmNinety: 3 },
  });
}
// ---------------------------------------------------------------- which way each cut pushes: across, low and up again on the way back, straight down, down over her shoulder
if (typeof ART !== 'undefined' && ART.champion) ART.champion.hitWay = (a, b) => { const d = b.def, C = a.sf && a.sf.kd && a.sf.kd.cuts && a.sf.kd.cuts[d.chC || 0], id = C ? C.id : 'door', s = d.back ? 1 : -1; return id === 'well' ? { x: 0.3 * s, y: 1 } : id === 'home' ? { x: 0.7 * s, y: 0.8 } : id === 'hay' ? { x: s, y: d.chD < 0 ? -0.35 : 0.2 } : { x: s, y: 0 }; };
// ---------------------------------------------------------------- her icons are how old she is, in the color of that time of day. And the sword, stood in the sand
if (typeof clbIcons === 'function') clbIcons(A => {
  const D = { 9: ['###', '#.#', '#.#', '###', '..#', '..#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'], 6: ['###', '#..', '#..', '###', '#.#', '#.#', '###'], 0: ['###', '#.#', '#.#', '#.#', '#.#', '#.#', '###'], 3: ['###', '..#', '..#', '###', '..#', '..#', '###'], 5: ['###', '#..', '#..', '###', '..#', '..#', '###'] };
  for (const [n, a, b] of [[91, '#f0e4ff', '#a890e0'], [60, '#fff0b8', '#f0a840'], [35, '#ffffff', '#6cc0f8'], [19, '#fff4e4', '#ff9c84']]) { const [p, q] = String(n).split(''); A['chm' + n] = { pal: { a, b }, rows: D[p].map((r, i) => (r + '.' + D[q][i]).replace(/#/g, i < 4 ? 'a' : 'b')) }; }
  A.chmOpen = { pal: { g: '#f0b850', b: '#8c5030', w: '#ffffff', d: '#a8a4c8', s: '#e0b080' }, rows: ['...b...', '...b...', '.ggggg.', '...w...', '...w...', '.s.w.s.', 'sssssss'] };
});
