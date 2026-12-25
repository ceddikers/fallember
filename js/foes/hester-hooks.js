'use strict';
// HESTER in the rest of the game (area 6 act 1, docs/plan/83, section 5): the line under each move's name, the shape that's left where a hit lands and what it sounds like, her colors, Tess's
// note, what she drops. Loads after everything of hers: js/foes/hester*.js
if (typeof FOE_WORD !== 'undefined') { FOE_WORD.hester = 'She'; FOE_PROPER.add('hester'); }
if (typeof sfkHook === 'function') {
  const palm = (R, a, o) => ['hesPalm', Object.assign({ R, a: a == null ? Math.PI : a }, o || {})], day = (V, o) => o.put('hesLine', { R: o.last ? 58 : 42, a: o.b.hesA == null ? -0.08 : o.b.hesA }), or = (R, a) => (V, o) => (o.b.def.hesLt ? day(V, o) : o.put('hesPalm', { R, a: typeof a === 'function' ? a(o.i | 0, o) : a == null ? Math.PI : a }));
  sfkHook('hester', {
    tones: ['#0e1a48', '#2f4f9e', '#c0cae2', '#ffffff', '#ffe8b8'], drops: ['lensChip', 'weatherGlass', 'frostBloom', 'lampBrass'],
    note: "She remembers the last five moves you've used on her. Those are the gold marks round her head. Do one of them again and she steps out of the way and hits back, so keep changing. At half she forgets the lot. After that, everything her white hand does hits you twice.",
    tells: { hesThere: '{N} walks up and puts her palm on {T}. One hit, and it is a hard one', hesSit: 'Wrist, elbow, shoulder. Three hits on {T}', hesBack: '{N} is not coming near you. Watch your own shadow', hesTurn: 'She goes along the row with her back to you. Then one more, from behind',
      hesWay: 'She takes {T} by the wrist, and lets go. Then a hand in the back', hesKnow: '{T} did the same thing twice. She is already there', hesOther: '{N} is taking her other hand out', hesSix: 'Three times with her hand, and three times with the light it leaves', hesEyes: '{N} covers {T}\'s eyes. You will have to listen for it',
      hesDay: 'One long cut of daylight. When it shuts, it hits everyone', hesSaw: 'Five hits, then two on everyone: her whole hand, and the page. Block one of the five clean and you get your color back, and those two hurt a lot less' },
    shapes: { hesThere: or(84), hesSit: (V, o) => (o.b.def.hesLt ? day(V, o) : o.put('hesPalm', { R: [34, 40, 58][o.b.def.hesK] || 40, a: [Math.PI, -2.3, 1.9][o.b.def.hesK] ?? Math.PI })), hesBack: palm(52, 0, { T: ['#04040e', '#26265c', '#7474c4', '#dcdcff'] }), hesTurn: (V, o) => o.put('hesPalm', { R: o.last ? 66 : 40, a: o.last ? 0 : Math.PI }), hesWay: (V, o) => o.put('hesPalm', { R: o.last ? 74 : 26, a: o.last ? 0 : 0.6 }), hesKnow: palm(48, Math.PI),
      hesSix: (V, o) => (o.b.def.hesLt ? day(V, o) : o.put('hesPalm', { R: 38, a: [Math.PI, -2.0, 2.2][(o.b.def.hesK >> 1) % 3] })), hesEyes: (V, o) => (o.b.def.hesLt ? day(V, o) : o.put('hesPalm', { R: 74, a: Math.PI * 0.9 })), hesDay: (V, o) => (o.b.def.hesAll ? o.put('hesLine', { R: 46, a: -0.06 }) : o.put('hesPalm', { R: 44, a: Math.PI })), hesSaw: (V, o) => (o.b.def.hesPage ? null : o.b.def.hesHand ? o.put('hesInk', { R: 40, a: -1.57 }) : o.put('hesInk', { R: 54 + 5 * o.b.def.hesK, a: [0, Math.PI + 0.9, 0.8, Math.PI - 2.6, 0.3][o.b.def.hesK] })) },
    snd: { hesThere: 'fhClub', hesSit: ['fhKick', 'fhKick', 'fhClub'], hesBack: 'fhClub', hesTurn: ['fhKick', 'fhKick', 'fhClub'], hesWay: ['fhKick', 'fhClub'], hesKnow: 'fhKick', hesSix: 'fhKick', hesEyes: 'fhClub', hesDay: 'fhKick', hesSaw: 'fhClub' },
    hits: { hesSit: 3, hesBack: 2, hesTurn: 3, hesWay: 2, hesSix: 6, hesEyes: 2, hesDay: 2, hesSaw: 7 }, rhythm: { hesThere: 3, hesSit: 3, hesBack: 3, hesTurn: 3, hesWay: 3, hesKnow: 3, hesSix: 3, hesEyes: 3, hesDay: 3, hesSaw: 3 },
  });
}
// no music at all while she shows them the sum: only what the move itself sounds like. It comes back with everybody in it once it's over
if (typeof Music !== 'undefined') { const pk0 = Music.pick; Music.pick = function () { const F = typeof App !== 'undefined' && App.screen === 'fight' && App.F, a = F && F.act; return a && a.id === 'hesSaw' && !a.done ? null : pk0.apply(this, arguments); }; }
