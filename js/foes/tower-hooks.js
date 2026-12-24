'use strict';
// THE COMMON ENEMIES OF THE LIGHTHOUSE IN THE REST OF THE GAME (area 5 act 3, plan 77): the line under each move's name, the shape that's left where a hit lands and what it
// sounds like, their colors, Tess's notes, what they drop, and the fights with two of them in. Loads after all of them: js/foes/{puffins,lampmoths,tinsailor,castaway,hornblower}*.js
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { puffins: 'They', lampmoths: 'They', tinsailor: 'He', castaway: 'He', hornblower: 'He' });
if (typeof sfkHook === 'function') {
// ---------------------------------------------------------------- the Tin Sailor
sfkHook('tinsailor', {
  tones: ['#142054', '#3c60c4', '#f0bc4c', '#fffff4', '#ffffff'], drops: ['lensChip', 'clockSpring', 'weatherGlass'],
  note: "It's all in the key. Get every press clean and you'll catch it, and he loses half his spring. When he stops, that's when you use the big one. Don't let anybody wind him up again.",
  tells: { tnsPipe: '{N} dances along the row, kicking. He gets slower as he goes', tnsSalute: '{N} salutes {T}. The arm hits on the way up, and again on the way down', tnsTop: '{N} winds himself up and spins right through all of you', tnsWrong: '{N} has been turned round. He sets off the wrong way', tnsOver: '{N} has run down, and he is falling over' },
  shapes: { tnsPipe: (V, o) => { const d = o.b.def; o.put('tnsTap', { R: d.big ? 44 : 30, a: d.big ? 0.7 : d.tnsF === 'A' ? 0.3 : -0.1, life: d.big ? 0.7 : 0.5 }); }, tnsSalute: (V, o) => (o.b.def.tns === 'u' ? o.put('tnsChev', { R: 32, up: 1, life: 0.65 }) : o.put('tnsChev', { R: 42, up: -1, life: 0.8 })), tnsTop: ['tnsWhirl', { R: 42, life: 0.75 }] },
  snd: { tnsPipe: 'fhClub', tnsSalute: 'fhIron', tnsTop: 'fhIron' }, hits: { tnsPipe: '1-5', tnsSalute: 2 }, rhythm: { tnsPipe: 4, tnsSalute: 3, tnsTop: 3 },
});
// ---------------------------------------------------------------- the Castaway, and friend
sfkHook('castaway', {
  tones: ['#141624', '#64a0c0', '#f8f0d0', '#ffd4b0', '#ffffff'], drops: ['lensChip', 'clockSpring', 'weatherGlass'],
  note: "Don't hit the mop. Go for him on his own, with every press clean, and he'll mostly just talk to her. If you do hit her, wait for the light and attack then. He calms right down. Her name's Rosalind, by the way.",
  tells: { casFine: '{N} turns the mop round and pushes {T} away with the other end', casCoco: '{N} has three coconuts in that pocket. One flies flat, one goes high and one bounces', casDare: '{N} is crying, and swinging the bucket. Over the top, then all the way round', casHello: '{N} wants {T} to shake hands with the mop. Block it clean and he gives you something', casAsk: '{N} stops to ask the mop what she thinks', casReach: '{N} is trying to get the mop out of the hole', casWind: '{N} puts the mop down and winds up the Tin Sailor' },
  shapes: { casFine: ['casEnd', { R: 38, life: 0.7 }], casCoco: (V, o) => o.put('casSplit', { R: o.b.def.big ? 32 : 25, life: 0.55 }), casDare: (V, o) => { const d = o.b.def; o.put('casPail', { R: d.big ? 42 : d.cas === 'round' ? 34 : 32, round: d.cas === 'round', life: d.big ? 0.8 : 0.6 }); }, casHello: (V, o) => { if (o.b.grade !== 'clean' && o.b.grade !== 'good') o.put('casPail', { R: 28, life: 0.55 }); } },
  snd: { casFine: 'fhWood', casCoco: 'fhShell', casDare: 'fhClub', casHello: 'fhClub' }, hits: { casCoco: 3, casDare: 4 }, rhythm: { casFine: 4, casCoco: 4, casDare: 3, casHello: 4 },
});
// ---------------------------------------------------------------- the Horn Blower
sfkHook('hornblower', {
  tones: ['#182448', '#ac6c18', '#ffd860', '#ffffff', '#ffffff'], drops: ['lensChip', 'clockSpring', 'weatherGlass'],
  note: "Watch his buttons. He takes a breath every time one of us finishes a turn. Hit him with something that costs 2 Focus or more, before the third one, and it all goes off in his own face. Anything will do it if you're standing in the light.",
  tells: { hobNote: '{N} blows the horn. One breath hits one of you, two hits two, three hits three', hobMute: '{N} pushes a cushion into the horn, turns round a few times and hits {T} with the whole thing', hobScales: '{N} plays four notes going up. The last one is late', hobWind: '{N} winds up the Tin Sailor' },
  shapes: { hobNote: (V, o) => { const d = o.b.def; o.put('hobWave', { R: d.hob === 'all' ? 40 : d.big ? 38 : 32, n: d.hob === 'all' ? 1 : 2, life: d.big ? 0.75 : 0.6 }); }, hobMute: ['hobBell', { R: 36, life: 0.75 }], hobScales: (V, o) => o.put('hobWave', { R: o.b.def.big ? 32 : 23, n: o.b.def.big ? 2 : 1, life: o.b.def.big ? 0.65 : 0.45 }) },
  snd: { hobNote: 'fhGust', hobMute: 'fhShell', hobScales: 'fhGust' }, hits: { hobNote: '1-2', hobScales: 4 }, rhythm: { hobNote: 4, hobMute: 4, hobScales: 4 },
});
// ---------------------------------------------------------------- the Puffins
sfkHook('puffins', {
  tones: ['#10162a', '#d0501c', '#ffbc6c', '#ffffff', '#ffffff'], drops: ['lensChip', 'clockSpring', 'weatherGlass'],
  note: "See the loose earth? That's where one of them is. Attack when it's right in front of you and you'll have it. If it's in front of somebody else, do something else with your turn, or you'll get bitten. In the light you can see all of them.",
  tells: { pufPeck: 'Some of {N} dig their way over and come up biting. Watch the earth', pufSwap: '{N} all go down. Three come up under you, one after the other', pufFish: 'One of {N} lands in front of {T} and hits hard with a beak full of fish', pufTake: '{N} run and run and run. Up to four take off and fly into you', pufMop: 'Two of {N} want the Castaway\'s mop', pufWind: '{N} run on the Tin Sailor\'s key and wind him up' },
  shapes: { pufPeck: (V, o) => o.put('pufBeak', { R: o.b.def.big ? 34 : 27, tilt: -26, life: o.b.def.big ? 0.65 : 0.5 }), pufSwap: (V, o) => o.put('pufBeak', { R: o.b.def.big ? 40 : 32, tilt: -64, life: o.b.def.big ? 0.7 : 0.55 }), pufFish: ['pufFishy', { R: 40, life: 0.85 }], pufTake: (V, o) => o.put('pufWing', { R: o.b.def.big ? 40 : 30, life: o.b.def.big ? 0.65 : 0.5 }) },
  snd: { pufPeck: 'fhBeak', pufSwap: 'fhBeak', pufFish: 'fhWater', pufTake: 'fhWing' }, hits: { pufPeck: '1-3', pufSwap: '1-3', pufTake: '1-4' }, rhythm: { pufPeck: 4, pufSwap: 4, pufFish: 3, pufTake: 4 },
});
// ---------------------------------------------------------------- the Lamp Moths
sfkHook('lampmoths', {
  tones: ['#3c3440', '#c07c18', '#ffd870', '#fff4d8', '#ffffff'], drops: ['lensChip', 'weatherGlass', 'clockSpring'],
  note: "They always go for whoever was in the light last, and they don't check whose side that is. So put another enemy in the light if you can. If one of us takes it, that one had better be good at blocking.",
  tells: { lmoSettle: '{N} fly round {T} and drop on them one at a time', lmoDust: '{N} line up and beat a cloud of dust over all of you. It blinds anybody who does not block it clean', lmoDark: '{N} cover the great light. Nobody gets a turn in it for a while, and three of them come down out of the dark', lmoCloak: '{N} climb onto each other, walk up to {T} and shut the cloak around them', lmoBlown: 'The horn has blown {N} right at you', lmoRound: '{N} had the light, and now they fly round and round into each other', lmoMob: 'The light was on one of their own side. {N} go for that one' },
  shapes: { lmoSettle: (V, o) => o.put('lmoPrint', { R: o.b.def.big ? 40 : 25, tilt: o.b.def.big ? 0 : (o.i & 1 ? 26 : -26), life: o.b.def.big ? 0.75 : 0.5 }), lmoDust: ['lmoPuff', { R: 34, life: 0.6 }], lmoDark: (V, o) => o.put('lmoRake', { R: o.b.def.big ? 40 : 32, life: o.b.def.big ? 0.7 : 0.55 }), lmoCloak: ['lmoPrint', { R: 50, life: 0.85 }], lmoBlown: (V, o) => o.put('lmoPrint', { R: o.b.def.big ? 36 : 27, tilt: 40 + 50 * (o.i || 0), life: 0.55 }) },
  snd: { lmoSettle: 'fhWing', lmoDust: 'fhGust', lmoDark: 'fhWing', lmoCloak: 'fhWing', lmoBlown: 'fhWing' }, hits: { lmoSettle: '2 or 5', lmoDark: '3', lmoBlown: '3' }, rhythm: { lmoSettle: 4, lmoDust: 3, lmoDark: 4, lmoCloak: 3, lmoBlown: 3 },
});
{
  // the pairs of the lighthouse, standing where a run puts them
  const P = (n, name, list, o) => { if (typeof FIGHTS === 'undefined' || !list.every(k => KITS[k])) return; for (const act of [0, 1]) { const at = typeof placeEnemies === 'function' ? placeEnemies(list) : null, f = Object.assign({ name, field: 'towerstair', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: list.map((kind, i) => (at && at[i] ? Object.assign({}, at[i]) : { kind, x: i ? 522 : 440, y: FIGHT_Y + (i ? -14 : 14) })) }, o); FIGHTS[n + (act ? 'Act' : '')] = act && typeof withParty === 'function' ? withParty(f, [{ kind: 'mage' }, { kind: 'duelist' }], []) : f; } };
  P('towerMop', 'The Puffins and the Castaway', ['castaway', 'puffins']); P('towerHorn', 'The Lamp Moths and the Horn Blower', ['hornblower', 'lampmoths']); P('towerKey', 'The Tin Sailor and the Castaway', ['tinsailor', 'castaway']);
  P('towerTin', 'The Tin Sailor and the Horn Blower', ['tinsailor', 'hornblower']); P('towerBirds', 'The Puffins and the Lamp Moths', ['puffins', 'lampmoths']); P('towerWind', 'The Tin Sailor and the Puffins', ['tinsailor', 'puffins']);
}
}
