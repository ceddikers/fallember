'use strict';
// The three roughs by themselves, to look at: tools/area6looks.html?ids=place1,place2,place3
for (const [i, f] of [[1, g => { a6Sea(g); a6Deck(g); a6Put(g, a6Hero(), 76, 206, { right: true }); }], [2, g => { a6Beach(g); a6Shadow(g, a6Hero(), 90, 196, { right: true }); a6Put(g, a6Hero(), 90, 196, { right: true }); }], [3, g => { a6Dune(g); a6Shadow(g, a6Hero(), 90, 200, { right: true }); a6Put(g, a6Hero(), 90, 200, { right: true }); a6Tuft(g, 74, 108, 202, { h: 8 }); }]]) A6['place' + i] = { act: i, tier: 'place', name: 'Place ' + i, draw: S => f(S.g) };
