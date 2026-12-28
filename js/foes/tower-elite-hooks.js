'use strict';
// THE ELITES OF THE LIGHTHOUSE STAIRS IN THE REST OF THE GAME (area 5 act 3, plan 77): the line under each move's name, the shape that's left where a hit lands and what it
// sounds like, their colors, Tess's notes, what they drop. Loads after all of them: js/foes/{postman,shadowplayer,glassblower}*.js
if (typeof sfkHook === 'function') {
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { postman: 'He', shadowplayer: 'She', glassblower: 'She' });
// ---------------------------------------------------------------- the Night Postman
const pstLast = (V, o, fn) => (o.b.def.pstD ? o.put('pstEnv', { R: 22, a: -0.2, life: 0.5 }) : fn(o.b.def));
sfkHook('postman', {
  elite: true, tones: ['#0c1c44', '#24489c', '#5c94e0', '#ffd860', '#fff4d8'], drops: ['lensChip', 'clockSpring', 'weatherGlass'],
  note: "Have a look at the letter before you block it. If it goes back he's got to open it, and most of them are horrible. The pink ones are birthday cards. I'd just let him have one of those through.",
  tells: { pstParcel: '{N} throws {T} a parcel', pstBox: '{N} posts letters down the row', pstAny: '{N} walks through all of you', pstDog: '{N} brought the dog', pstStamp: '{N} inks his stamp', pstFin: '{N} empties his bag on all of you' },
  shapes: { pstParcel: (V, o) => pstLast(V, o, () => o.put('pstFist', { R: 42, dir: -1, life: 0.75 })), pstBox: (V, o) => pstLast(V, o, d => o.put('pstSlot', { R: d.pstB > 4 ? 40 : 26, a: [0.1, -0.14, 0.05, -0.08, 0.16, -0.05][d.pstB] || 0, life: d.pstB > 4 ? 0.7 : 0.5 })), pstAny: (V, o) => pstLast(V, o, d => o.put('pstBuckle', { R: d.pstX ? 48 : 38, a: d.pstX ? 0.5 : 0.12, dir: d.pstX ? 1 : -1, life: d.pstX ? 0.8 : 0.65 })), pstDog: (V, o) => pstLast(V, o, () => o.put('pstBite', { R: 36, life: 0.65 })), pstStamp: (V, o) => pstLast(V, o, () => o.put('pstMark', { R: 44, life: 0.85 })),
    pstFin: (V, o) => { const d = o.b.def; return d.pstQ ? o.put('pstOctave', { R: 40, life: 0.8 }) : o.put('pstEnv', { R: 34, a: [0.24, -0.3, 0.1, -0.16, 0.36][d.pstF] || 0, life: 0.6 }); } },
  snd: { pstParcel: 'fhClub', pstBox: 'fhWood', pstAny: 'fhClub', pstDog: 'fhBeak', pstStamp: 'fhStone', pstFin: 'fhClub' }, hits: { pstParcel: 2, pstBox: 7, pstAny: '3-5', pstDog: 2, pstStamp: 2, pstFin: 6 }, rhythm: { pstParcel: 3, pstBox: 3, pstAny: 3, pstDog: 3, pstStamp: 3, pstFin: 3 },
});
// ---------------------------------------------------------------- the Shadow Player
const shpMark = (V, o) => { const d = o.b.def, z = d.shZ > 1 ? 1.4 : d.shZ < 1 ? 0.6 : 1, L = d.shJ === 2 || d.str > 0.8, P = (k, R, x) => o.put(k, Object.assign({ R: R * z, life: 0.62 }, x)); if (d.shW != null) return o.put('shpJaw', { R: 42, a: d.shW % 2 ? 0.3 : -0.3, dir: d.shW % 2 ? 1 : -1, life: 0.6 }); if (d.shP) return o.put('shpClaw', { R: 50, life: 0.75 }); if (d.shM) return o.put('shpJaw', { R: 46, a: -Math.PI / 2, life: 0.9 });
  return d.shK === 'rabbit' ? P('shpFeet', L ? 34 : 22) : d.shK === 'dog' ? P('shpJaw', 32, { dir: d.shJ % 2 ? -1 : 1, a: d.shJ % 2 ? 0.24 : -0.2 }) : d.shK === 'bird' ? P('shpClaw', 38) : d.shK === 'snail' ? P('shpJaw', 42, { a: 0.16, life: 0.8 }) : d.shK === 'duck' ? P('shpBill', 22, { life: 0.45 }) : P('shpHand', L ? 34 : 24, { a: L ? 0 : -1.3 * (d.shJ ? -1 : 1), dir: d.shJ === 1 ? 1 : -1 }); };
sfkHook('shadowplayer', {
  elite: true, tones: ['#0c0a1c', '#3c2c4c', '#e8963c', '#ffd878', '#fffbe0'], drops: ['clockSpring', 'lensChip', 'weatherGlass'],
  note: "Don't watch the wall, watch her hands. Two fingers up is a stag, thumb up is a dog. When the lamp's on our side of her, what she makes comes out small. So get hold of the lamp.",
  tells: { shpRabbit: "{N}'s stag jumps at {T}", shpDog: "{N}'s dog bites on the way past", shpBird: "{N}'s bird drops on {T}", shpSnail: "{N}'s snake is coming for {T}", shpGloves: '{N} boxes {T}, and so does her shadow', shpBoth: '{N} makes one animal with each hand', shpWolf: "{N}'s wolf runs round all of you" },
  shapes: { shpRabbit: shpMark, shpDog: shpMark, shpBird: shpMark, shpSnail: shpMark, shpGloves: shpMark, shpBoth: shpMark, shpWolf: shpMark },
  snd: { shpRabbit: 'fhKick', shpDog: 'fhBeak', shpBird: 'fhTalon', shpSnail: 'fhBeak', shpGloves: 'fhClub', shpBoth: 'fhBeak', shpWolf: 'fhBeak' }, hits: { shpRabbit: 3, shpDog: '2-3', shpBird: '1-2', shpSnail: 3, shpGloves: 3, shpBoth: 4, shpWolf: 6 }, rhythm: { shpRabbit: 3, shpDog: 3, shpBird: 3, shpSnail: 3, shpGloves: 3, shpBoth: 3, shpWolf: 3 },
});
// ---------------------------------------------------------------- the Glassblower
const gblMark = (V, o) => { const d = o.b.def, P = (k, R, x) => o.put(k, Object.assign({ R, life: 0.62 }, x)); if (d.gblM) return P('gblCrest', 46, { life: 0.85 }); if (d.gblZ != null) return P('gblFan', d.gblZ ? 46 : 32, { a: Math.PI / 2, life: d.gblZ ? 0.75 : 0.6 }); if (d.gblW != null) return P('gblSplat', 32, { a: Math.PI / 2 }); if (d.gblT != null) return P('gblFan', d.str > 0.9 ? 52 : 40); if (d.gblS) return P('gblCleave', 54, { life: 0.75 }); if (d.gblP != null) return P('gblLash', d.gblP === 2 ? 46 : 36, { a: d.gblP === 1 ? 0.5 : -0.24 }); if (d.gblH != null) return P('gblKick', 30); return P('gblSplat', d.gblB ? 48 : 42, { a: d.gblB ? Math.PI / 2 : 0.1, life: 0.7 }); };
sfkHook('glassblower', {
  elite: true, tones: ['#0c5c50', '#54d0a4', '#ff8c1c', '#ffc040', '#fff090'], drops: ['lensChip', 'lampBrass', 'weatherGlass'],
  note: "Orange glass burns you if you miss. Green glass goes back at her if you block clean, so get a good one in before she taps it. Anything icy turns it green early, and she really doesn't like that.",
  tells: { gblGather: '{N} spins with a ball of melted glass', gblBlow: '{N} blows a bubble over {T}', gblPull: '{N} stretches the molten glass', gblHorse: '{N} sends glass horses galloping', gblTap: '{N} taps the green glass', gblWave: '{N} makes a glass wave over all of you' },
  shapes: { gblGather: gblMark, gblBlow: gblMark, gblPull: gblMark, gblHorse: gblMark, gblTap: gblMark, gblWave: gblMark },
  snd: { gblGather: 'fhBurn', gblBlow: 'fhGust', gblPull: 'fhBlade', gblHorse: 'fhStone', gblTap: 'fhBolt', gblWave: 'fhStone' }, hits: { gblGather: 2, gblBlow: 1, gblPull: '1 or 3', gblHorse: 3, gblTap: '1-4', gblWave: 6 }, rhythm: { gblGather: 3, gblBlow: 3, gblPull: 3, gblHorse: 3, gblTap: 3, gblWave: 3 },
});
// ---------------------------------------------------------------- what they hold up stays sharp while it's their turn (the picture is soft above the fighters)
for (const k of ['postman', 'shadowplayer', 'glassblower']) if (typeof ART !== 'undefined' && ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = (a && a.actor === v.u) || (t0 != null && t < t0 + ((ARRIVE[k] || {}).len || 2)) ? 0.25 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
}
