'use strict';
// THE ELITES OF THE OPEN SEA IN THE REST OF THE GAME (area 5 act 1, plan 77): the line under each move's name, the shape that's left where a hit lands and what it sounds
// like, their colors, Tess's notes, what they drop. Loads after all of them: js/foes/{octopus,rocketeer,theeight}*.js
if (typeof sfkHook === 'function') {
// ---------------------------------------------------------------- the Octopus
const OCT_WD = ['#1c0c08', '#5c301a', '#a86838', '#e8a860', '#ffe4a8'], OCT_LP = ['#6c2408', '#d0601c', '#ffa83c', '#ffe07c', '#fffbe4'];
// what each thing leaves behind. R: how big
const octLeaves = (o, k, R) => ({ pan: () => o.put('octBong', { R, T: OCT_IRN, life: 0.7 }), mop: () => o.put('octMopS', { R: R * 0.86, dy: 8, T: OCT_WET, life: 0.62 }), sabre: () => o.put('enCut', { R, a: 0.72, T: ['#141c34', '#4c6cac', '#a4ccf0', '#e8f8ff', '#ffffff'] }), chair: () => o.put('octLegs', { R, T: OCT_WD, life: 0.7 }), brolly: () => o.put('octRibs', { R, life: 0.66 }), lamp: () => o.put('enFire', { R: R * 0.9, n: 5, T: OCT_LP }), bucket: () => o.put('enSplash', { R, T: OCT_WET }), hat: () => o.put('enGust', { R: R * 0.8, T: ['#1c1030', '#4c3470', '#8c6cb4', '#ccb4e4', '#ffffff'] }), slap: () => o.put('octSuckS', { R, T: OCT_SK, life: 0.62 }) }[k] || (() => o.put('octSuckS', { R, T: OCT_SK })))();
const octThings = R => (V, o) => octLeaves(o, o.b.def.octT, o.last ? R : R * 0.8);
sfkHook('octopus', {
  elite: true, tones: ['#2c0610', '#8c1c28', '#dc4838', '#ffa060', '#ffe4b8'], drops: ['whaleRope', 'seaSilver', 'starScale'],
  note: "Every arm's got something in it, and most of it's ours. Block the hit clean and that arm lets go. It'll pick it up again, so don't leave the pan lying there.",
  tells: { octPan: '{N} swings the frying pan at {T}', octMop: '{N} mops the deck, and then mops it back again', octSabre: '{N} cuts at {T} with a sword. It is quick with it', octChair: '{N} bounces a chair off the deck at {T}', octBrolly: '{N} pokes at {T} with a closed umbrella, and then opens it', octSlap: '{N} slaps {T} with two bare arms', octRum: '{N} uses everything it can find', octHide: '{N} turns into the deck and comes up behind {T}', octShake: '{N} wants to shake hands with {T}, and does not let go', octDown: '{N} puts {T} down hard', octInk: '{N} throws a bucket of ink at {T}', octFin: '{N} takes the boat apart. The last three hit all of you' },
  shapes: { octPan: octThings(50), octMop: octThings(50), octSabre: octThings(50), octChair: octThings(50), octBrolly: octThings(50), octSlap: octThings(48), octRum: octThings(46), octHide: ['octSuckS', { R: 56, T: OCT_SK, life: 0.7 }], octShake: (V, o) => o.put(o.b.def.octD ? 'enSlab' : 'octSuckS', o.b.def.octD ? { R: 54, own: true, T: OCT_WD } : { R: 36, T: OCT_SK, life: 0.5 }), octDown: ['enSlab', { R: 56, own: true, T: OCT_WD }], octInk: ['octInkS', { R: 50, T: OCT_INK, life: 0.9 }],
    octFin: (V, o) => { const d = o.b.def; if (d.octM || d.octE) return null; if (d.octS) return o.put('enGust', { R: 40, T: ['#4c4050', '#887870', '#c0ac90', '#e8d8b4', '#fff8e0'] }); const w = o.a && o.a.sf ? o.a.sf.W[d.octF] : ['bell', 'barrel', 'hatch', 'wheel', 'anchor'][d.octF]; return w === 'bell' ? o.put('enToll', { R: 48, T: ['#3a2006', '#7c4c10', '#bc8024', '#f0bc4c', '#fff4bc'] }) : w === 'anchor' ? o.put('enAnchor', { R: 48, T: OCT_IRN }) : w === 'barrel' ? o.put('stvStaves', { R: 44 }) : o.put('octLegs', { R: 48, T: OCT_WD }); } },
  snd: { octPan: 'fhClub', octMop: 'fhWater', octSabre: 'fhBlade', octChair: 'fhWood', octBrolly: 'fhWood', octSlap: 'fhClub', octRum: 'fhClub', octHide: 'fhClub', octShake: 'fhClub', octDown: 'fhWood', octInk: 'fhWater', octFin: 'fhWood' }, hits: { octMop: 2, octRum: '2-4', octFin: 8 }, rhythm: { octPan: 3, octMop: 3, octSabre: 3, octChair: 3, octBrolly: 3, octSlap: 3, octRum: 3, octHide: 3, octShake: 3, octDown: 3, octInk: 3, octFin: 3 },
});
// its ink is over the line under a move's name: you can see there was a line there
if (typeof drawAimMarks === 'function') {
  const d0 = drawAimMarks; drawAimMarks = function () {
    const r = d0.apply(this, arguments), F = App.F, a = F && F.act, u = a && a.actor; if (!u || u.side !== 'enemy' || typeof FOE_CARD === 'undefined' || !F.units.some(o => o.kind === 'octopus' && !o.down && o.octInk > 0 && F.t > (o.octInkT || 0) + 0.3) || (u.kind === 'octopus' && a.id === 'octInk' && !u.octInk) || plateClock() - FOE_CARD.t > 0.1 || plateClock() < FOE_CARD.t) return r;
    const C = FOE_CARD, x0 = Math.round(C.x + 6), w = Math.round(C.w - 14), y0 = Math.round(C.y + 17), h = Math.round(C.h - 17); if (h < 6) return r; const s = F.t - a.t0, n = Math.ceil(w / 3);
    for (let i = 0; i < n; i++) { const z = i / n, e = Math.min(1, Math.min(z, 1 - z) * 9), k = hash2(i >> 1, 3, 11), up = Math.round(e * (1 + 3 * hash2(i >> 2, 5, 11))), dn = Math.round(h * (0.55 + 0.45 * e) + (k > 0.72 ? (4 + 13 * hash2(i >> 1, 7, 11)) * Math.min(1, 0.4 + s * 0.5) : 2 * k)); uiBox(x0 + i * 3, y0 - up, 3, up + dn, '#07040f'); if (k > 0.72) uiBox(x0 + i * 3, y0 + dn - 1, 2, 1, '#3c2c84'); if (hash2(i, 9, 11) > 0.6) uiBox(x0 + i * 3, y0 - up + 1, 2, 1, '#2c1c5c'); }
    for (let i = 0; i < 9; i++) uiBox(Math.round(x0 - 8 + (w + 14) * hash2(i, 1, 13)), Math.round(y0 - 8 + (h + 22) * hash2(i, 2, 13)), 1 + (i % 3), 1 + (i % 2), '#07040f'); return r;
  };
}
// ---------------------------------------------------------------- the Rocketeer
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { rocketeer: 'She', theeight: 'They' });
const rktLit = o => Math.max(0, o.a ? (o.a.actor && View.of(o.a.actor) && View.of(o.a.actor).rktCol) ?? 0 : 0);
sfkHook('rocketeer', {
  elite: true, tones: ['#4c1404', '#94300a', '#dc5c10', '#ff8c28', '#fff0b8'], drops: ['whaleRope', 'seaSilver', 'starScale'],
  note: "Look up before you do anything. Whatever color's up there counts for you too. Hit hard under red. Save the healing for green.",
  tells: { rktEyes: '{N} aims the mortar at {T}\'s feet. The fuse is short or long', rktWheel: '{N} kicks a burning wheel at you. It could hit any of you', rktJack: '{N} throws a jumping cracker at {T}. It bangs three times', rktUp: '{N} goes up on a rocket and lands on {T}', rktDamp: '{N} aims a rocket at {T} and it fizzles out. Then it goes off', rktFin: '{N} lights the whole crate. The last hit, and one before it, hit all of you' },
  shapes: { rktEyes: (V, o) => o.put('rktMine', { R: 52, T: rktUp6(rktLit(o)), life: 0.75 }), rktWheel: (V, o) => o.put('rktSpin', { R: o.last ? 52 : 42, dir: o.i % 2 ? 1 : -1, T: rktUp6(2), T2: rktUp6(0), life: 0.62 }), rktJack: (V, o) => o.put('rktBang', { R: o.last ? 50 : 36, seed: 3 + o.i, life: 0.55 }), rktUp: ['a4Crown', { R: 60, y: 'floor', life: 0.8, T: OCT_WD }], rktDamp: (V, o) => o.put('rktChrys', { R: 52, T: rktUp6(rktLit(o)), life: 0.8 }),
    rktFin: (V, o) => { const d = o.b.def; if (d.rktF) return null; if (d.rktP) return o.put('rktChrys', { R: 56, n: 19, T: rktUp6(d.rktP - 1), seed: 6 + d.rktP, life: 0.8 }); if (d.rktG) return o.put('rktMine', { R: 44, T: rktUp6(2), life: 0.7 }); return o.put('rktChrys', { R: 48, T: rktUp6(RKT_HC[d.rktH]), seed: 3 + d.rktH, life: 0.75 }); } },
  snd: { rktEyes: 'fhClub', rktWheel: 'fhClub', rktJack: 'fhClub', rktUp: 'fhClub', rktDamp: 'fhClub', rktFin: 'fhClub' }, hits: { rktWheel: '4-5', rktJack: 3, rktFin: 8 }, rhythm: { rktEyes: 3, rktWheel: 3, rktJack: 3, rktUp: 3, rktDamp: 3, rktFin: 3 },
});
// ---------------------------------------------------------------- the Eight
sfkHook('theeight', {
  elite: true, tones: ['#2c0c38', '#5c2060', '#983c8c', '#e08cd0', '#fffcec'], drops: ['whaleRope', 'seaSilver', 'starScale'],
  note: "They hit harder every turn because the little one keeps counting faster. Get every press right in one attack and she loses her place. Then they all fall over.",
  tells: { egtPull: '{N} bring eight oars down on {T} at once', egtFeather: '{N} swing the oars low at {T}, and then back again high', egtEasy: '{N} stop rowing. The boat keeps going, right through all of you', egtPair: 'Two of them get out of the boat', egtOver: '{N} pick up the boat, put it over {T} and sit on it', egtFin: '{N} race your boat. Then the boat lands on its nose, and falls on all of you' },
  shapes: { egtPull: ['egtFan', { R: 54, life: 0.8 }], egtFeather: (V, o) => o.put('egtFlat', o.last ? { R: 52, h: 0.5, up: true, life: 0.62 } : { R: 44, h: 0.34, dy: 14, life: 0.55 }), egtEasy: (V, o) => o.put('egtBow', { R: o.last ? 50 : 42, seed: 4 + o.i, life: 0.62 }), egtPair: (V, o) => o.put('egtPrint', o.last ? { R: 30, a: 1.9, life: 0.7 } : { R: 25, a: Math.PI + 0.12, life: 0.6 }), egtOver: ['egtLid', { R: 58, y: 'floor', dy: -8, hitBehind: null, life: 0.8 }],
    egtFin: (V, o) => { const d = o.b.def; if (d.egtF || d.egtN) return null; return o.put('egtPrint', { R: 27, a: [2.2, 1.2, 0.8, 2.3, 0.7][d.egtO], life: 0.62 }); } },
  snd: { egtPull: 'fhWood', egtFeather: 'fhWood', egtEasy: 'fhWood', egtPair: 'fhWood', egtOver: 'fhWood', egtFin: 'fhWood' }, hits: { egtFeather: 2, egtEasy: '2-3', egtPair: 2, egtFin: 7 }, rhythm: { egtPull: 3, egtFeather: 3, egtEasy: 3, egtPair: 3, egtOver: 3, egtFin: 3 },
});
// ---------------------------------------------------------------- what they hold up stays sharp while it's their turn (the picture is soft above the fighters)
for (const k of ['octopus', 'rocketeer', 'theeight']) if (typeof ART !== 'undefined' && ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = (a && a.actor === v.u) || (t0 != null && t < t0 + ((ARRIVE[k] || {}).len || 2)) ? 0.25 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
}
