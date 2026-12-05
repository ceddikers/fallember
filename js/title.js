// The title screen (2026-12-05). The user generated a picture of the whole roster on the cliff road at
// sunset, looking up at the wound in the sky (docs/look/portraits/title-scene.webp), and asked for all the
// generated art to go in "with natural integration". The game opened straight on the town's street; now
// it opens on that picture. It fades up from black, the light breathes, embers drift up past the party,
// and a slab with "PRESS SPACE" cuts in. Any key or click goes on to the street (the town's first screen,
// as before). (v0.22.0) The name is written across the sky; since v0.23.1 in the logo the user chose.

const Title = {
  t0: 0,
  open() { App.screen = 'title'; this.t0 = App.wall; },
  go() {
    if (App.wall - this.t0 < 0.4) return;            // (a key held from before does not skip it at once)
    Sfx.play('ui');
    // (v0.19.0) the very first time: the intro cutscene first (js/cutscene.js), then the street
    // (v0.20.0) and then the master's lessons in the Yard (js/lessons.js)
    if (!Bank.story.intro) { Cutscene.play('intro', () => { Bank.story.intro = true; Bank.save(); if (Bank.story.tutorial) Town.open('street'); else Tutorial.start('basics', 'street'); }); return; }
    Town.open('street');
  },
  key(code) { if (code !== 'KeyO' && code !== 'KeyM') this.go(); },
  draw(t) {
    const g = UI.g, q = t - this.t0;
    uiBox(0, 0, AW, AH, '#05040a');
    // the picture fades up, and the sky's light breathes slowly
    g.save(); g.globalAlpha = clamp(q / 1.2, 0, 1);
    uiPic('scene.title', 0, 0);
    g.globalAlpha = clamp(q / 1.2, 0, 1) * (0.06 + 0.04 * Math.sin(q * 0.9));
    uiBox(0, 0, AW, 150, '#ffb070');
    g.restore();
    // embers drifting up from the road (hashed, so they never flicker from frame to frame)
    for (let k = 0; k < 18; k++) {
      const life = 5 + hash2(k, 1, 3) * 4, f = ((q + hash2(k, 2, 3) * life) % life) / life;
      const x = Math.round(40 + hash2(k, 3, 3) * 560 + Math.sin(q * 0.8 + k) * 6), y = Math.round(AH - 30 - f * 230);
      if (q < 1 || f > 0.92) continue;
      uiPx(x, y, f < 0.5 ? HY.hot[1] : HY.hot[2]);
      if (k % 3 === 0) uiPx(x, y + 1, HY.hot[3]);
    }
    // (v0.23.1) the name, across the sky above the party, in the logo the user chose ("A · Crowned": engraved
    // gold capitals, a fine rule and an ember star; js/logo-data.js, made by tools/mklogo.py). It settles in as
    // the picture comes up, then breathes slowly. Its letters' top sits 12 pixels down, centred over the party.
    const nk = clamp((q - 0.9) / 0.7, 0, 1);
    if (nk > 0) {
      const drop = Math.round((1 - uiEase(nk, 1)) * 6), L = PORTRAIT_ART['logo.title'];
      g.save(); g.globalAlpha = uiEase(nk, 1) * (0.93 + 0.07 * Math.sin(q * 1.3));
      if (L) uiPic('logo.title', 292 - Math.round(L[0] / 2), 12 - L[3] - drop);
      else uiText(GAME_NAME, 268, 55 - drop, { font: 'M', n: 4, color: '#ffd890', edge: 'line', align: 'center', track: 4, cut: true });
      g.restore();
    }
    // the prompt: a slab cut in from the right after the fade, the words pulsing
    const s = clamp((q - 1.3) / 0.25, 0, 1);
    if (s > 0) {
      const w = 150, x = AW - Math.round(uiEase(s, 1) * w) + 8, y = AH - 46;
      uiCut(x, y, w + 30, 26, { cut: 'left', lean: 10, fade: 4, embers: 3 });
      const lit = 0.65 + 0.35 * Math.sin(q * 3);
      g.save(); g.globalAlpha = lit;
      uiText('PRESS SPACE', x + 30, y + 16, { color: HY.cream, track: 2 });
      g.restore();
    }
    uiText(VERSION, 6, AH - 6, { color: HY.faint, edge: 'line' });
  },
};
