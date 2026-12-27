'use strict';
// THE BLACK SUN AT NOON in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 2.4): the line under each move's name, the shape that's left where a hit lands and what it sounds like, his icons, Tess's note. Loads after everything else of his: js/foes/ar-blacksun*.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arBlacksun = 'He'; if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('arBlacksun');
if (typeof clbIcons === 'function') clbIcons(A => {
  A.blxLeft = { pal: { k: '#140e06', g: '#f0c458', w: '#fff4cc', b: '#a8701c', s: '#d2ccba', d: '#8ea0ba' }, rows: ['...b...', '..bwb..', '.bgggb.', '...w...', '...g...', 'ssdgdss', '.dsssd.'] };
  A.blxFree = { pal: { l: '#d8f0ff', b: '#6cb8f0', d: '#2c5c90', w: '#ffffff', s: '#d2ccba' }, rows: ['..ww...', '..lb..w', '.dbbd.l', '.bbbbbl', '.dbb..b', '..b.b..', '.ss.ss.'] };
});
if (typeof sfkHook === 'function') {
  // which part of the attack a hit belongs to: one of the seven, or one of his own moves
  const part = b => { const F = typeof View !== 'undefined' && View.F, a = F && F.act, M = a && a.sf && a.sf.bx; return M && b.def.bxZ ? 'all' : M ? M.S[b.def.bxP ?? b.def.bxN] : null; };
  const SHAPE = {
    run: ['blxSlit', { R: 58, life: 0.5 }], big: ['blxCleft', { R: 54, life: 0.65 }], jump: ['blxPin', { R: 48, life: 0.62 }], drag: ['blxScoop', { R: 48, life: 0.55 }], left: ['blxFlat', { R: 56, life: 0.52 }], spin: ['blxWhirl', { R: 52, life: 0.5 }], old: ['blxRule', { R: 56, life: 0.8 }],
    blxShade: ['blxHook', { R: 42, life: 0.62 }], blxFire: ['blxShatter', { R: 44, life: 0.66 }], blxUnder: ['blxThorn', { R: 40, life: 0.6 }], blxLight: ['blxPour', { R: 46, life: 0.55 }], blxFlare: ['blxCurl', { R: 46, life: 0.55 }],
  };
  const put = (V, o) => { const p = part(o.b); if (!p) return o.put('blxSlit', { R: 50, T: BLX_T, life: 0.5 }); if (p === 'all') return o.put('blxCrown', { R: 62, T: BLX_GS, life: 0.95 }); const S = p.tail ? ['blxHook', { R: 34, life: 0.5 }] : SHAPE[p.id], j = o.b.def.bxJ || 0; return S && o.put(S[0], Object.assign({ T: BLX_T, way: j % 2 ? -1 : 1 }, S[1])); };
  const ids = BLX_IDS.map(k => BLX_MV[k]).concat(['blxTwo', 'blxThree', 'blxPair', 'blxShade', 'blxFire', 'blxUnder', 'blxLight', 'blxFlare', 'blxNoon']), SND = { blxShade: 'fhTalon', blxFire: 'fhBurn', blxUnder: 'fhHorn', blxLight: 'fhBolt', blxFlare: 'fhBurn' }, snd = {}; for (const k of BLX_IDS) snd[BLX_MV[k]] = 'fhBlade'; Object.assign(snd, SND);
  sfkHook('arBlacksun', {
    tones: BLX_T, drops: [], note: "Every one of them has one cut, and it's the same every time. Don't try and learn all seven at once. Learn one, and then he's only got six.",
    tells: { blxFirst: 'Somebody gets up and cuts at nothing', blxLie: 'Swords can hardly reach him up there', blxRun: 'The blades cut both ways', blxBig: 'Three steps, and then the sword comes down', blxJump: 'His shadow slides toward {T}', blxDrag: 'The sword comes up first, and then down', blxLeft: 'A left-handed cut comes from behind {T}', blxSpin: 'There\'s a cut in every turn', blxOld: 'The old one swings slowly and hits hard',
      blxTwo: 'The next sword moves as the first lands', blxThree: 'Each rises as the previous blade lands', blxPair: 'Alone now, he attacks in succession', blxShade: 'It gets cool, and then his tail comes down', blxFire: "You can't see the fire, so watch the sand", blxUnder: 'The sand lifts before he comes up', blxLight: 'A shaft of light widens overhead', blxFlare: 'Each arm goes up before it comes down', blxNoon: 'Each sword cuts when his shadow gets to it' },
    shapes: Object.fromEntries(ids.map(k => [k, put])), snd, hits: { blxRun: '1-2', blxDrag: 2, blxSpin: 3, blxTwo: '2-5', blxThree: '3-7', blxPair: '5-7', blxShade: 3, blxFire: 3, blxUnder: 3, blxLight: 3, blxFlare: 4, blxNoon: 8 }, rhythm: { blxShade: 3, blxFire: 3, blxUnder: 3, blxLight: 3, blxFlare: 3 },
  });
  // more than one of them in a turn, and NOON: each hit sounds like what it is
  if (typeof FOE_HIT_SND !== 'undefined') for (const id of ['blxTwo', 'blxThree', 'blxPair', 'blxNoon']) Object.defineProperty(FOE_HIT_SND, id, { configurable: true, enumerable: true, set() {}, get() { const F = typeof View !== 'undefined' && View.F, a = F && F.act; return a && a.sf && a.sf.bx ? a.blows.map(b => { const p = part(b); return !p ? 'fhBlade' : p === 'all' ? 'fhBurn' : p.tail ? 'fhTalon' : SND[p.id] || 'fhBlade'; }) : 'fhBlade'; } });
}
