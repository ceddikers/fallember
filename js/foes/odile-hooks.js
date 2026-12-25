'use strict';
// ODILE, ONE O'CLOCK in the rest of the game (area 5 act 2's secret boss, docs/plan/82): the line under each move's name, the shape that's left where a hit lands and what it sounds like, the colors of
// the two of them, Tess's notes and what she drops. Loads after everything of hers: js/foes/odile*.js
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { odile: 'She', odlpup: 'It' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('odile');
if (typeof sfkHook === 'function') {
  const jaw = (R, a) => ['odlJaw', { R, a }], side = (V, o) => { const w = o.b && o.b.odSide; if (w != null) return w; const v = odlVis('odile'), d = v && v.x > o.u.x ? -1 : 1; if (o.b) o.b.odSide = d; return d; }, swing = (V, o, R) => (o.b.def.odlF === 'down' ? o.put('odlDrv', { R: R * 0.9 }) : o.put('odlSwp', { R, d: side(V, o) }));
  sfkHook('odlpup', {
    tones: ODL_C, drops: ['patchedSail', 'lanternPaper', 'tinMedal'],
    note: "It isn't alive. Watch the hands of the one on the bar, because they move first. If you've got something that reaches her up there, use it.",
    tells: { odlPlaces: '{N} goes from one of you to the next and closes all four hands', odlBack: '{N} bends over backward and kicks from there, starting with {T}', odlDrop: 'She let go of it. When the threads pull tight again, it comes up at {T}', odlScene: 'The scenery is coming down on you. A mountain falls, a wave slides in, and the moon swings', odlLine: '{T} has 3 threads. She makes that fighter attack a friend, and the friend can block' },
    shapes: { odlPlaces: (V, o) => o.put(...jaw([40, 44, 48, 62][Math.min(3, o.i)], [0.15, -0.5, 0.6, 0][Math.min(3, o.i)])), odlBack: [['odlHeel', { R: 56 }], ['odlHeel', { R: 70 }]], odlDrop: ['odlRise', { R: 50, life: 0.6 }], odlScene: (V, o) => (o.b.def.odlC === 'mount' ? o.put('odlSlab', { R: 56, y: 'floor' }) : o.b.def.odlC === 'sea' ? o.put('odlSwp', { R: 58, d: -1, T: ['#0c2c4c', '#1c5c8c', '#58b0d0', '#c0f0f8', '#ffffff'] }) : o.put('odlSwp', { R: 66, d: -1 })), odlLine: (V, o) => o.put(...(o.b.def.odlY ? jaw(58, 0) : ['enCut', { R: o.last ? 48 : 36, a: o.i & 1 ? -0.5 : 0.5, T: ODL_T }])) },
    snd: { odlPlaces: 'fhWood', odlBack: 'fhKick', odlDrop: 'fhWood', odlScene: 'fhWood', odlLine: 'fhBlade' }, hits: { odlPlaces: 4, odlBack: 2, odlScene: 3, odlLine: '2-4' }, rhythm: { odlPlaces: 3, odlBack: 3, odlDrop: 3, odlScene: 3 },
  });
  sfkHook('odile', {
    tones: ODL_T, drops: ['patchedSail', 'lanternPaper', 'tinMedal'],
    note: "Every hit you don't block clean ties a thread to you. At three she can make you attack one of us. Hit her, and she loses all of them. She hates being hit.",
    tells: { odlCut: 'The Understudy is broken. She looks at it for a while', odlCradle: '{N} pulls a net tight between her hands and closes it on you', odlFlown: '{N} swings through on a long thread. Once, she drops from straight above', odlEncore: '{N} makes a copy do the last attack one of you did', odlTrap: 'A square lights up under {T}. When the floor opens, she comes up through it', odlLine2: '{T} has 3 threads. {N} makes that fighter attack a friend, and the friend can block', odlUlt: 'She has the whole town on her threads. The giant hits one of us at a time, the houses swing through all of us and back, and then she lets go' },
    shapes: { odlCradle: (V, o) => o.put('odlNet', { R: o.last ? 58 : 46, life: 0.55 }), odlFlown: (V, o) => swing(V, o, o.last ? 66 : 54), odlEncore: (V, o) => o.put('enCut', { R: o.last ? 58 : 42, a: [0.5, -0.5, 0.2, -0.8][o.i & 3], T: ODL_T }), odlTrap: ['odlRse', { R: 58, life: 0.6 }], odlLine2: (V, o) => o.put(...(o.b.def.odlY ? ['odlNet', { R: 54 }] : ['enCut', { R: o.last ? 48 : 36, a: o.i & 1 ? -0.5 : 0.5, T: ODL_T }])),
      odlUlt: (V, o) => { const d = o.b.def; return d.odlZ ? o.put('odlSlab', { R: 60, y: 'floor', T: ODL_T, life: 0.7 }) : d.odlC ? o.put('odlSwp', { R: 66, d: d.odlC, T: ODL_C }) : d.odlH ? o.put('odlSlab', { R: 50, y: 'floor', T: ODL_T, life: 0.5 }) : d.odlT ? o.put('enGust', { R: 42 }) : d.odlG === 1 ? o.put('odlSwp', { R: 74, d: 1, T: ODL_C }) : d.odlG != null ? o.put(...(d.odlG ? jaw(64, Math.PI / 2) : ['odlSlab', { R: 78, y: 'floor', life: 0.6 }])) : swing(V, o, 60); } },
    snd: { odlCradle: 'fhBolt', odlFlown: 'fhBlade', odlEncore: 'fhBlade', odlTrap: 'fhBlade', odlLine2: 'fhBlade', odlUlt: ['fhClub', 'fhWood', 'fhClub', 'fhWood', 'fhWood', 'fhWood', 'fhBlade', 'fhBlade', 'fhWood', 'fhWood', 'fhWood', 'fhWood', 'fhWood', 'fhWood', 'fhClub', 'fhClub', 'fhClub', 'fhClub', 'fhClub', 'fhClub'] }, hits: { odlCradle: 3, odlFlown: 4, odlEncore: '1-4', odlLine2: '2-4', odlUlt: 10 }, rhythm: { odlCradle: 3, odlFlown: 3, odlTrap: 3, odlUlt: 3 },
  });
  ART.odile.blurK = v => (v.odP && v.odP.up > 60 ? 0 : 1);
}
