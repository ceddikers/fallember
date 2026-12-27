'use strict';
// THE CLOUD EEL in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 3.2): the line under each move's name, the shape that's left where a light gets to somebody and what it sounds like, what you'd say after losing. Loads after ar-eel-moves.js, ar-eel.js, ar-eel-fx.js, ar-eel-up.js and ar-eel-feel.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arEel = 'It';
if (typeof sfkHook === 'function') {
  // (some of the time you're a bit up in the air)
  const up = o => (typeof View !== 'undefined' && o.u && View.of(o.u) ? View.of(o.u).lift || 0 : 0), one = (k, R, life = 0.55) => (V, o) => o.put(k, { R, dy: up(o), life }), M = o => (o.a.sf && o.a.sf.ae) || {};
  sfkHook('arEel', {
    tones: AEL_Z5, drops: [], note: "I pressed when it lit up, and it hadn't got to me yet.",
    tells: { aelFirst: 'It goes past you, and a light runs along it', aelBreak: 'It squeezes the rock until it falls apart', aelLoops: 'The light goes from one loop to the next', aelHead: 'It hits {T} when the light gets there', aelTight: 'The light goes round {T} three times', aelSails: 'Its biggest sail comes down on two of you', aelWire: 'The light goes under all of you in turn', aelBoth: 'Two lights meet right under {T}', aelCloud: 'Watch for the lights under your feet', aelRoll: 'It turns over with all of you on it', aelShed: 'Its old skin comes off with {T} on it', aelMile: 'Every light it has comes down its back' },
    shapes: { aelLoops: one('aelForkK', 44), aelTight: one('aelClampK', 38), aelHead: one('aelJawK', 66, 0.6), aelSails: one('aelRibK', 48), aelWire: (V, o) => o.put('aelCrestK', { R: 48, way: M(o).dir || 1, dy: up(o), life: 0.55 }), aelBoth: one('aelMeetK', 62, 0.65), aelCloud: one('aelTreeK', 54, 0.5), aelRoll: (V, o) => (o.i ? null : o.put('aelCurtK', { R: 96, x: 262, life: 0.7 })), aelShed: (V, o) => o.put('aelTearK', { R: 46, way: o.i ? 1 : -1, dy: up(o), life: 0.55 }), aelMile: (V, o) => { const n = (M(o).n || 3) + 5; if (o.b.def.aeZ) { if (o.i <= n) o.put('aelSpoutK', { R: 74, x: 262, life: 0.95 }); } else o.put('aelCometK', { R: 46, life: 0.5 }); } },
    snd: { aelLoops: 'aelCrackS', aelTight: 'aelCoilS', aelHead: 'aelJawS', aelSails: 'aelRibS', aelWire: 'aelCrackS', aelBoth: 'aelBoomS', aelCloud: 'aelCrackS', aelRoll: 'aelBoomS', aelShed: 'aelCrackS', aelMile: ['aelCrackS', 'aelCrackS', 'aelCrackS', 'aelCrackS', 'aelCrackS', 'aelCrackS', 'aelCrackS', 'aelCrackS', 'aelBoomS'] },
    hits: { aelLoops: 3, aelHead: 1, aelTight: 3, aelSails: 2, aelWire: 3, aelBoth: 1, aelCloud: 3, aelRoll: 1, aelShed: 2, aelMile: 9 }, rhythm: { aelLoops: 3, aelHead: 3, aelTight: 3, aelSails: 3, aelWire: 3, aelBoth: 3, aelCloud: 3, aelRoll: 2, aelShed: 3 },
  });
}
