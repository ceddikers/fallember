'use strict';
// THE COMMON ENEMIES OF THE OPEN SEA IN THE REST OF THE GAME (area 5 act 1, plan 77): the line under each move's name, the shape that's left where a hit lands and what it
// sounds like, their colors, Tess's notes, what they drop, and what two of them do together. Loads after all of them: js/foes/{swordfish,walrus,loosecannon,boarder,jellies}*.js
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { walrus: 'He', boarder: 'He', jellies: 'They' });
if (typeof sfkHook === 'function') {
// ---------------------------------------------------------------- the Swordfish
sfkHook('swordfish', {
  tones: ['#101c50', '#3464c0', '#6ca4ec', '#c0e4ff', '#ffffff'], drops: ['starScale', 'whaleRope', 'seaSilver'],
  note: "It thinks the boat is another swordfish. Block it clean and the nose goes in the deck, and then it's just a tail. Hit the tail.",
  tells: { swfOver: '{N} jumps the rail and goes right over the deck', swfThrough: 'A plank lifts. {N} is coming up under {T}', swfFence: '{N} stands on its tail and fences', swfJelly: '{N} goes through the jellies first' },
  shapes: { swfOver: ['swfBow', { R: 50, a: 0.24, T: SE5_WAT }], swfThrough: (V, o) => o.put('swfDeck', { R: 46, T: SE5_WD, life: 0.75 }), swfFence: [['swfTouch', { R: 28, a: 0.05, T: SWF_ST }], ['enCut', { R: 34, a: 0.9, T: SWF_ST }], ['enCut', { R: 50, a: 1.15, T: SWF_ST }]], swfJelly: ['swfBow', { R: 50, a: 0.24, T: ['#341c6c', '#9c80e8', '#ff9cd0', '#d8f4ff', '#ffffff'] }] },
  snd: { swfOver: 'fhBeak', swfThrough: 'fhWood', swfFence: 'fhBlade', swfJelly: 'fhBeak' }, hits: { swfFence: 3 }, rhythm: { swfOver: 3, swfThrough: 3, swfFence: 3 },
});
// ---------------------------------------------------------------- the Walrus
sfkHook('walrus', {
  tones: ['#582c2a', '#8c5040', '#c89478', '#ffdcb4', '#fffcec'], drops: ['starScale', 'whaleRope', 'seaSilver'],
  note: "He's only looking for somewhere to lie down. While he's at the far end, the deck runs down to him and so do you. Stop him when he slides.",
  tells: { wlrFlop: '{N} gets both flippers up. Both of them come down', wlrTusks: '{N} rears up twice. Sometimes he only means it once', wlrBelch: '{N} has something coming up. It goes for whoever is in front', wlrBudge: '{N} is sliding down to your end, over {T}. Block it clean and he goes back', wlrBack: '{N} has had enough of this end' },
  shapes: { wlrFlop: ['wlrSlap', { R: 52, T: ['#3c2018', '#94602f', '#e4ac84', '#ffecd0', '#ffffff'] }], wlrTusks: [['wlrBite', { R: 46, a: 1.35 }], ['wlrBite', { R: 52, a: 1.2 }]], wlrBelch: ['wlrPuff', { R: 40 }], wlrBudge: ['wlrShove', { R: 50 }] },
  snd: { wlrFlop: 'fhWing', wlrTusks: 'fhTalon', wlrBelch: 'fhGust', wlrBudge: 'fhClub' }, hits: { wlrTusks: 2 }, rhythm: { wlrFlop: 3, wlrTusks: 3, wlrBelch: 3, wlrBudge: 3 },
});
// ---------------------------------------------------------------- the Loose Cannon
sfkHook('loosecannon', {
  tones: LCN_PL, drops: ['starScale', 'whaleRope', 'oldHarpoon'],
  note: "Nobody's firing it and nobody's steering it. It goes where the deck goes. If it's lit, hit it hard enough to turn it round, then leave it alone.",
  tells: { lcnRoll: '{N} is rolling down the deck at {T}. It starts slow', lcnBack: '{N} rolls down to your rail, and comes back', lcnLit: "A spark's got into the fuse. {N} goes off when the deck moves", lcnBang: 'The fuse is nearly gone. {N} is pointing at {T}', lcnBangF: '{N} is pointing the other way', lcnDown: '{N} is rolling down its own end' },
  shapes: { lcnRoll: ['lcnPlough', { R: 56, T: LCN_PL }], lcnBack: [['lcnPlough', { R: 50, T: LCN_PL }], ['lcnPlough', { R: 54, T: LCN_PL }]], lcnBang: ['lcnBoom', { R: 50, T: LCN_FIRE }] },
  snd: { lcnRoll: 'fhWood', lcnBack: 'fhWood', lcnBang: 'fhIron' }, hits: { lcnBack: 2 }, rhythm: { lcnRoll: 3, lcnBack: 3, lcnBang: 3 },
});
// ---------------------------------------------------------------- the Boarder
sfkHook('boarder', {
  tones: ['#48060c', '#941018', '#e02c28', '#ffa078', '#ffffff'], drops: ['starScale', 'whaleRope', 'seaSilver'],
  note: "He won't come down, so bring him down. Once he's swung in, an arrow or a bit of lightning does for the rope. So does a clean block. Then he's in the sea and it's a long climb.",
  tells: { brdIn: '{N} swings in at {T}. It takes longer when your end is down', brdTwice: '{N} cuts on the way in, and again on the way back', brdBehind: '{N} lets go at the top. Watch behind you', brdHat: '{N} is after the charm {T} is wearing', brdUp: '{N} has to climb all the way back up', brdRide: '{N} lets go of the rope, over a swordfish', brdSwap: 'They both let go of the rail. Two ropes, three cuts' },
  shapes: { brdIn: ['brdSmile', { R: 54, a: 0.16, T: BRD_ST }], brdHat: ['brdNick', { R: 40, T: ['#5c1050', '#e03c94', '#ff9cd0', '#ffe8f4', '#ffffff'] }], brdTwice: [['brdSmile', { R: 46, a: 0.34, T: BRD_SV }], ['brdSmile', { R: 54, up: true, T: BRD_ST }]], brdBehind: [['brdThru', { R: 44, T: BRD_SV }], ['brdChop', { R: 54, T: BRD_RD }]], brdRide: [['swfBow', { R: 46, a: 0.24, T: SE5_WAT }], ['brdSmile', { R: 54, a: 0.4, T: BRD_ST }]], brdSwap: [['brdSmile', { R: 44, a: 0.2, T: BRD_ST }], ['brdSmile', { R: 46, a: 0.5, T: BRD_SV }], ['brdSmile', { R: 54, up: true, T: BRD_RD }]] },
  snd: { brdIn: 'fhBlade', brdHat: 'fhBlade', brdTwice: 'fhBlade', brdBehind: 'fhBlade', brdRide: 'fhBlade', brdSwap: 'fhBlade' }, hits: { brdTwice: 2, brdBehind: 2, brdRide: 2, brdSwap: 3 }, rhythm: { brdIn: 3, brdTwice: 3, brdBehind: 3, brdHat: 3, brdRide: 3, brdSwap: 3 },
});
// ---------------------------------------------------------------- the Jellies
sfkHook('jellies', {
  tones: JLY_ST, drops: ['starScale', 'seaSilver', 'whaleRope'],
  note: "Don't run into them. Shoot them, or throw something. When the deck runs down to their end they sting their own side, so let them.",
  tells: { jlyDrift: '{N} go over {T} in three lots, trailing', jlyClose: '{N} shut all at once. The sting comes when they open', jlyAll: '{N} are all round you. They shut, then open, and it hits everyone', jlyShow: '{N} go dark and come on one by one. The last one stings', jlyMess: '{N} have drifted in among their own side', jlyPretty: 'There is one left. This is all it does', jlyOff: 'The last one is going home' },
  shapes: { jlyDrift: [['jlyBell', { R: 38, T: JLY_ST }], ['jlyBell', { R: 38, T: JLY_BL }], ['jlyBell', { R: 48, T: JLY_ST }]], jlyClose: ['jlyFlower', { R: 56, T: JLY_BL }], jlyAll: ['jlyFlower', { R: 40, T: JLY_BL }], jlyShow: ['jlyRod', { R: 44, T: JLY_ST }] },
  snd: { jlyDrift: 'fhWater', jlyClose: 'fhWater', jlyAll: 'fhWater', jlyShow: 'fhWater' }, hits: { jlyDrift: 3 }, rhythm: { jlyDrift: 3, jlyClose: 3, jlyAll: 3, jlyShow: 3 },
});
// ---------------------------------------------------------------- two of them at once (for the test pages: the road has its own list, js/area5.js)
{
  const P = (n, name, list) => { for (const act of [0, 1]) { const f = { name, field: 'opensea', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: list.map(([kind, x]) => ({ kind, x, y: FIGHT_Y })) }; FIGHTS[n + (act ? 'Act' : '')] = act && typeof withParty === 'function' ? withParty(f, [{ kind: 'mage' }, { kind: 'duelist' }], []) : f; } };
  P('seaRamp', 'The Walrus and the Loose Cannon', [['walrus', 432], ['loosecannon', 492]]); P('seaJelly', 'A Swordfish and the Jellies', [['swordfish', 490], ['jellies', 436]]); P('seaRide', 'A Boarder on a Swordfish', [['boarder', 432], ['swordfish', 490]]); P('seaHats', 'Two Boarders', [['boarder', 432], ['boarder', 490]]);
}
}
// ---------------------------------------------------------------- the picture stays sharp behind them while it's their turn, or they're on their way in, or on their way out (it's soft above the fighters, and these are tall or high up or both)
for (const k of ['swordfish', 'walrus', 'loosecannon', 'boarder', 'jellies']) if (typeof ART !== 'undefined' && ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = k === 'swordfish' || k === 'jellies' || v.u.down || (a && a.actor === v.u) || (t0 != null && t < t0 + ((ARRIVE[k] || {}).len || 2)) ? 0.2 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3.4, d * 1.6); return v.sfBl; };
