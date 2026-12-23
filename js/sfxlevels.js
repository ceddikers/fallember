'use strict';
// How loud a few sounds are (polish, 2026-12-23). All 2,470 were measured one by one (the loudest twentieth of a second of each, high notes
// counting for more, as they do to the ear). Most sit close together. These didn't: thirty-odd could not be heard at all under the
// music (rope creaks, some footsteps, a Quickstep's flick, the tick before an enemy's move), and eight were twice as loud as the
// cleanest hit. The sounds are as they were; only their level changes here. Loaded after everything that makes sounds.
const SFX_LEVEL = {
  // too quiet
  lvPeg: 4.9, ajDig: 2, glClick: 3.3, rvStep: 2.2, ntPat: 2.1, ancCreak: 6, svyReel: 2.3, ajShake: 2.1, dcShut: 2.7, sixClick: 2.1, qsStop: 3.8, toadEmbers: 2.5, swpStep: 6, rtgCreak: 6, foeTell: 2.2, cbTick: 2.8,
  rbUnspool: 3.4, rfTick: 4, nobBowUp: 3.6, qsFlick: 6, dlSquare: 2, esSpit: 3.3, rfScuttle: 2.2, vgStep: 6, ikStep: 3.2, hoTurn: 6, ouSnort: 2.1, dlRattle: 2.5, sgStep: 6, saSkip: 2.3, sixHat: 2.6, knAir: 4.1,
  dlStep: 5.1, rbCrackle: 3, tbTip: 2.9, kpKnuckle: 2.5, ntRattle: 2.3, rmpCreak: 6, dlLay: 2.4, dlSpringS: 2.6,
  // too loud
  ntBeat: 0.65, ntLaunch: 0.65, rwRise: 0.69, shrSky: 0.79, rwEarth: 0.85, nnEnd: 0.88, cqSplitAll: 0.89, cqSunrise: 0.9,
};
for (const name in SFX_LEVEL) {
  const f = SOUNDS[name]; if (!f) continue;
  SOUNDS[name] = function (S, t, arg) {
    const out = S.out, g = S.ac.createGain(); g.gain.value = SFX_LEVEL[name]; g.connect(out); S.out = g;
    try { return f.call(SOUNDS, S, t, arg); } finally { S.out = out; }
  };
}
