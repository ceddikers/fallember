'use strict';
// THE GOLEM, AWAKE in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 1.1): the line under each move's name, the shape that's left where a hit lands and what it sounds like, its status icon, Tess's note.
// Loads after everything else of its: js/fields-arena-quarry.js, js/foes/ar-golem-moves.js, ar-golem.js, ar-golem-fx.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arGolem = 'It'; if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('arGolem');
if (typeof clbIcons === 'function') clbIcons(A => { A.gmAOff = { pal: { k: '#0c0a0e', a: '#605850', b: '#a29886', c: '#e8e0cc', o: '#ff9a2c', y: '#ffe0a0' }, rows: ['.bcc...', 'bbbck..', 'abbk.o.', '.ak.oyo', '....bo.', '.k.bcc.', '..kabbk'] }; });
if (typeof sfkGloss === 'function') sfkGloss([{ id: 'gmAOff', name: 'Stones Off', icon: 'gmAOff', short: 'When three are off, it has to stop and pull new ones out.', full: 'Block a whole attack clean and the stone that hit you drops off it. When three are off, it has to stop and pull new ones out, and everything does 50% more damage to it until its next turn.' }]);
if (typeof sfkHook === 'function') {
  const w = o => (o.b.tgt && gmAV() && gmAV().u.arHalf ? GMA_W5 : GMA_T5);
  sfkHook('arGolem', {
    tones: GMA_T5, drops: [],
    note: "The first time it does something, it does it to one of those blocks. Count it there. The second time, it's you. And block the whole thing clean. The stone that hit you comes off.",
    tells: { gmAPunch: 'It throws its whole fist at {T}', gmAOver: 'Four stones fall on {T}, one by one', gmAEye: 'The beam goes from one of you to the next', gmASlide: 'It rolls through you, then hits from behind', gmAPound: 'Its fists come up out of the floor', gmARune: 'The light in its chest shoots at {T}', gmATwo: 'It chains its attacks without a pause', gmAHalf: 'It shows you everything it has left', gmAUlt: 'The whole quarry gets up and hits you' },
    shapes: {
      gmAPunch: (V, o) => o.put('gmaKnuck', { R: 62, T: GMA_R5, L: w(o), life: 0.62 }), gmAOver: (V, o) => o.put('gmaDrop', { R: o.b.def.gmH === 3 ? 66 : 48, T: GMA_R5, L: w(o), n: o.b.def.gmH, life: o.b.def.gmH === 3 ? 0.7 : 0.5 }), gmAEye: (V, o) => o.put('gmaBeam', { R: 50, T: w(o), life: 0.5 }), gmASlide: (V, o) => (o.b.def.gmH === 3 ? o.put('gmaKnuck', { R: 58, T: GMA_R5, L: w(o), way: 1, life: 0.62 }) : o.put('gmaRoll', { R: 52, T: GMA_R5, L: w(o), life: 0.56 })),
      gmAPound: (V, o) => o.put('gmaUp', { R: 58, T: GMA_R5, L: w(o), y: 'floor', life: 0.7 }), gmARune: (V, o) => o.put('gmaRune', { R: 60, T: w(o), life: 0.8 }), gmATwo: (V, o) => { const m = { punch: 'gmAPunch', over: 'gmAOver', eye: 'gmAEye', slide: 'gmASlide', pound: 'gmAPound', rune: 'gmARune' }[o.b.def.gmK]; return m ? FOE_SHAPES[m](V, o) : null; }, gmAUlt: (V, o) => (o.b.def.gmZ ? null : o.b.def.gmU < 3 ? o.put('gmaKnuck', { R: 84, T: GMA_R5, L: w(o), life: 0.8 }) : o.put('gmaBeam', { R: 56, T: w(o), life: 0.5 })),
    },
    snd: { gmAPunch: 'fhStone', gmAOver: 'fhStone', gmAEye: 'fhBolt', gmASlide: 'fhStone', gmAPound: 'fhStone', gmARune: 'fhBurn', gmATwo: 'fhStone', gmAUlt: ['fhStone', 'fhStone', 'fhStone', 'fhBolt', 'fhBolt', 'fhBolt', 'fhStone', ''] }, hits: { gmAOver: 4, gmAEye: 3, gmASlide: 4, gmAPound: 2, gmAUlt: 7 }, rhythm: { gmAPunch: 3, gmAOver: 3, gmAEye: 3, gmASlide: 3, gmAPound: 3, gmARune: 3 },
  });
  // two in a row: each hit sounds like what it is
  if (typeof FOE_HIT_SND !== 'undefined') Object.defineProperty(FOE_HIT_SND, 'gmATwo', { configurable: true, enumerable: true, set() {}, get() { const F = typeof View !== 'undefined' && View.F, a = F && F.act; return a && a.sf && a.sf.gm ? a.blows.map(b => ({ eye: 'fhBolt', rune: 'fhBurn' }[b.def.gmK] || 'fhStone')) : 'fhStone'; } });
  // the first time, the line says what's about to happen instead
  if (typeof foeTell === 'function') { const f0 = foeTell; foeTell = function (a, id) { const G = a && a.sf && a.sf.gm; return G && G.parts && G.parts.length === 2 && G.parts[0].demo && (id == null || id === a.id) ? "It shows you on a block. Then it's you" : f0.apply(this, arguments); }; }
}
