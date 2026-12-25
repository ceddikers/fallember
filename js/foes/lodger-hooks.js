'use strict';
// THE LODGER in the rest of the game (area 5 act 3, plan 77 section 6.3): the line under each move's name, the shape that's left where a hit lands and what it sounds like, her colors, Tess's
// note, what she drops, and the four icons. Her set goes under her name: no page of their own in the Archive, and nothing dropped. Loads after everything of hers: js/foes/lodger*.js
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { lodger: 'She' });
if (typeof sfkHook === 'function') {
  sfkHook('lodger', {
    tones: LDG_GR, drops: ['lampBrass', 'weatherGlass', 'clockSpring'],
    note: "She won't get up till there's two of them left, so take them off her. Pawns first, if one's getting close. If it comes down where you're not, hit it then.",
    tells: { ldgTouch: '{N} flicks a pawn at {T}, and it goes like a bullet', ldgGambit: '{N} is giving you a pawn. If you take it, the rest of them come for you', ldgCastling: '{N} changes places with the castle. You have to get through that first', ldgRise: "{N} is getting up. She's the queen now, and the queen goes any way she likes",
      ldgTour: "{N} goes the way the knight does, five times. She can't hit you if you're off the chalk", ldgFile: '{N} is coming straight down one row. Stepping out of it is no good', ldgSlant: '{N} goes in and out between you, and turns round at the end', ldgPin: "{N} has a hairpin. It'll keep somebody where they are",
      ldgOpen: '{N} swings the gown across. The set was behind it', ldgBlind: "{N} plays the next three with her eyes covered. There's no chalk", ldgMate: '{N} tells you every move before she makes it. The twelfth hits all of you' },
    shapes: { ldgTouch: ['ldgTick', { R: 34 }], ldgTour: (V, o) => o.put('ldgSwirl', { R: o.last ? 54 : 42, a: o.i % 2 ? -2.6 : -2.0, L: o.last ? 4.2 : 3 }), ldgFile: ['ldgFlag', { R: 52, life: 0.6 }], ldgSlant: (V, o) => (o.b.def.ldgS === 3 ? o.put('ldgSwirl', { R: 58, a: -2.4, L: 4.6 }) : o.put('ldgCross', { R: 42, up: o.i % 2 === 1 })), ldgPin: ['ldgNeedle', { R: 50, life: 0.6 }],
      ldgOpen: (V, o) => ldgShapeOf(o, o.b.def.ldgO.slice(3), 1), ldgMate: (V, o) => (o.b.def.ldgZ ? (o.b.def.ldgWin ? null : o.put('ldgFlat', { R: 60, y: 6, life: 0.7 })) : ldgShapeOf(o, o.b.def.ldgO, 0.9)) },
    snd: { ldgTouch: 'fhWood', ldgTour: 'fhKick', ldgFile: 'fhClub', ldgSlant: ['fhKick', 'fhKick', 'fhKick', 'fhClub'], ldgPin: 'fhBlade', ldgOpen: 'fhWood', ldgMate: 'fhWood' }, hits: { ldgTour: 5, ldgSlant: '2-4', ldgOpen: 4, ldgMate: 12 },
    rhythm: { ldgTouch: 3, ldgTour: 3, ldgFile: 3, ldgSlant: 3, ldgPin: 3, ldgOpen: 3, ldgMate: 3 },
  });
  const set = (k, id, line, o) => sfkHook(k, Object.assign({ tones: LDG_DW, drops: [], note: '', tells: Object.assign({ [id]: line }, o && o.tells), shapes: { [id]: (V, q) => ldgShapeOf(q, k.slice(3), 1) }, snd: { [id]: 'fhWood' }, hits: {}, rhythm: { [id]: 3 } }, o && o.more));
  set('ldgknight', 'ldgKnight', '{N} goes up, over, and down on the chalk'); set('ldgcastle', 'ldgCastle', '{N} comes straight down a row. Stepping out of it is no good'); set('ldgbishop', 'ldgBishop', '{N} goes in and out between you, on the chalk', { more: { hits: { ldgBishop: '2-3' } } });
  set('ldgpawn', 'ldgPawn', '{N} comes one square nearer', { tells: { ldgPass: "{N} was waiting for {T} to move", ldgPromo: "{N} has walked right past you. It's going to be a queen", ldgQueen: '{N} goes everywhere, and hits five times' }, more: { shapes: { ldgPawn: ['ldgShove', { R: 36 }], ldgPass: ['ldgShove', { R: 34 }], ldgQueen: (V, q) => ldgShapeOf(q, 'queen', q.last ? 1.2 : 0.86) }, snd: { ldgPawn: 'fhWood', ldgPass: 'fhWood', ldgQueen: 'fhWood' }, hits: { ldgQueen: 5 }, rhythm: { ldgPawn: 3, ldgPass: 3, ldgQueen: 3 } } });
}
// each of them leaves the way it moves
function ldgShapeOf(o, k, z) { const S = { knight: ['ldgEl', { R: 48 }], castle: ['ldgBar', { R: 46 }], bishop: ['ldgCross', { R: 44, up: o.i % 2 === 1 }], pawn: ['ldgShove', { R: 36 }], queen: ['ldgCrownK', { R: 42 }] }[k]; if (S) o.put(S[0], Object.assign({}, S[1], { R: Math.round(S[1].R * z), life: 0.55 })); }
if (typeof clbIcons === 'function') clbIcons(A => {
  A.ldgDown = { pal: { a: '#f8f4e0', b: '#b8b8a4', c: '#50585c', d: '#ffd060' }, rows: ['d..d...', '.d...d.', '.......', '.....cc', 'aab.bac', 'aabbbac', '.b..bcc'] };
  A.ldgPin = { pal: { a: '#ffffff', b: '#24a870', c: '#0a4c38', d: '#d04848' }, rows: ['....bb.', '....bbc', '...a.c.', '...a...', 'dddaddd', 'dddaddd', '..a....'] };
  A.ldgBait = { pal: { a: '#f8f4e0', b: '#b8b8a4', c: '#50585c', d: '#ffd060' }, rows: ['..aa..d', '.aabb.d', '..ab..d', '..ab...', '.aabb.d', 'aaabbb.', 'ccccccc'] };
  A.ldgBlind = { pal: { a: '#24a870', b: '#ece8cc', c: '#0a4c38', d: '#fcc8a4' }, rows: ['.ddddd.', 'ddddddd', 'ababab.', 'bababac', 'ddddd.a', '.ddd..c', '.......'] };
});
