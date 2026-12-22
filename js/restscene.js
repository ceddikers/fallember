'use strict';
// (2026-12-15) A REST AT THE FIRE, PLAYED. The user: "resting at the campfire should play an animation for resting then
// move back to map - things shouldnt suddenly change". Choosing Rest (or Sleep at the camp between acts) used to heal
// and cut straight to the map. Now the camp the stop already shows (js/camp.js) plays it out:
//   the tiles fade off; the party settles (heads drop, shoulders sag, hands fall loose); the fire burns down
//   (Camp.low: shorter flames, less light on them); the HP bars on the left fill to what the rest gave back, with
//   the +HP beside each; the camp dims for a moment; then it melts into the map (a slow uiSettleStart), no cut.
// Sleep runs longer and goes darker (a whole night). Holding Shift skips it (the hint goes through HoldSkip,
// js/holdskip.js); either way the healing lands in full. With no motion (the checking tools, reduced motion) it
// heals and moves on at once, as before.

const RestScene = {
  on: null,
  // when each part plays, in seconds from the choice
  T: {
    rest:  { settle: [0.15, 1.5], low: [0.3, 2.6], fill: [0.8, 2.0], dim: [2.3, 1.0], darkMax: 0.55, leave: 3.7 },
    sleep: { settle: [0.15, 1.7], low: [0.3, 3.0], fill: [1.0, 2.6], dim: [2.4, 1.3], darkMax: 0.8, leave: 4.5 },
  },
  // Rest or Sleep chosen: rk is the share of max HP each heals (1: in full); then() runs as the scene ends, before the map
  start(kind, rk, then) {
    const P = runParty(Run.s), to = P.map(p => Math.min(p.hpMax, p.hp + Math.round(p.hpMax * rk)));
    const done = () => { P.forEach((p, i) => p.set(to[i])); if (then) then(); };
    Sfx.play('rest');
    if (!uiMotion() || !App.live) { done(); RunUI.open('map'); return; }
    uiSettleStart(FADE);          // the tiles and the title fade off the held frame
    this.on = { kind, t0: App.wall, P, from: P.map(p => p.hp), to, done, T: this.T[kind], ding: false };
  },
  clock() { return this.on ? App.wall - this.on.t0 : 0; },
  part(a) { return smooth(clamp((this.clock() - a[0]) / a[1], 0, 1)); },
  settleK() { return this.on ? this.part(this.on.T.settle) : 0; },
  // each frame: the fire's state, the bars, and the way out when it is over
  tick() {
    const R = this.on; if (!R) return;
    Camp.low = this.part(R.T.low);
    const k = this.part(R.T.fill);
    if (k <= 0) return this.clock() >= R.T.leave && this.finish();
    // the healing lands at once (a save or a quit mid-scene keeps it); the bars and numbers on the left are walked up to
    // it at the scene's pace by holding the side panel's HP tween where the fill has got to (UIA.tween, js/ui.js)
    if (!R.ding) { R.ding = true; Sfx.play('campFire'); R.P.forEach((p, i) => p.set(R.to[i])); }
    RunUI.fighters().forEach((kind, i) => { const v = lerp(R.from[i], R.to[i], k); UIA.tw['run.hp.' + kind] = { from: v, to: R.to[i], t0: UIA.now() }; });
    if (this.clock() >= R.T.leave) this.finish();
  },
  // over (or skipped): everyone gets the full amount, and the camp melts into the map
  finish(go = true) {
    const R = this.on; if (!R) return;
    this.on = null; Camp.low = 0;
    R.done();
    if (!go) return;
    uiSettleStart({ dim: 0.18, fade: 0.75, push: 0.012, dark: 0.55 });
    RunUI.open('map');
  },
  // over the camp (UI layer): the dim, then the party panel, then the foot with the skip hint
  draw() {
    const R = this.on, g = UI.g, T = R.T, t = this.clock();
    const up = smooth(clamp((t - T.dim[0]) / 0.5, 0, 1)) * (1 - 0.35 * smooth(clamp((t - T.dim[0] - T.dim[1]) / 0.6, 0, 1)));
    g.fillStyle = 'rgba(11,8,9,0.35)'; g.fillRect(0, 0, 180, UH);          // (the band under the party panel, as on the stop)
    if (up > 0) { g.fillStyle = `rgba(6,5,12,${(T.darkMax * up).toFixed(3)})`; g.fillRect(0, 0, UW, UH); }
    RunUI.drawSide(App.wall);
    // the HP each one got back, beside their bar, once it starts filling
    const k = this.part(T.fill), a = smooth(clamp((t - T.fill[0]) / 0.3, 0, 1)) * (1 - smooth(clamp((t - T.leave + 0.5) / 0.5, 0, 1)));
    if (a > 0) R.P.forEach((p, i) => {
      const gain = R.to[i] - R.from[i]; if (gain <= 0) return;
      g.save(); g.globalAlpha = a;
      uiText('+' + Math.round(gain * k), 176, 79 + i * 24 + 16 - Math.round(2 * a), { color: '#9af08a', edge: 'line' });
      g.restore();
    });
    const say = R.kind === 'sleep' ? 'Everyone sleeps through the night.' : 'Everyone rests by the fire.';
    r2Foot(say, [['SPACE', 'next']]);
  },
};

(function () {
  // the party settles: heads drop, shoulders sag, hands fall loose; the hero leans further over his knees
  const pose0 = Camp.pose;
  Camp.pose = function (kind, t) {
    const p = pose0.apply(this, arguments), k = RestScene.settleK();
    if (!p || k <= 0) return p;
    if (kind === 'hero') { p.leanF += 0.12 * k; p.hRu -= 4 * k; p.hLu -= 4 * k; return p; }
    if (kind === 'mage') { p.tip = lerp(p.tip, 16, k); p.look = 0; p.drop += Math.round(1 * k); return p; }
    p.drop += Math.round(2 * k); p.tip = (p.tip || 0) + 6 * k;
    for (const n of ['rHy', 'lHy']) if (typeof p[n] === 'number') p[n] += 3 * k;
    return p;
  };

  const R = RunUI, b = { draw: R.draw, key: R.key, click: R.click, hover: R.hover, healShown: R.healShown, open: R.open };
  R.draw = function (t) { if (RestScene.on) { RestScene.tick(); if (RestScene.on) return RestScene.draw(); } return b.draw.apply(this, arguments); };
  // while it plays only the skip key does anything (a held Shift, through HoldSkip; a click on the hint)
  R.key = function (code) { if (RestScene.on) { if (DODGE_KEYS.has(code) || (ACT_KEYS.has(code) && RestScene.clock() > 0.7)) RestScene.finish(); return true; } return b.key.apply(this, arguments); };
  R.click = function () { if (RestScene.on) { if (RestScene.clock() > 0.7) RestScene.finish(); return; } return b.click.apply(this, arguments); };
  if (b.hover) R.hover = function () { if (RestScene.on) return; return b.hover.apply(this, arguments); };
  R.healShown = function () { return RestScene.on ? 0 : b.healShown.apply(this, arguments); };
  // anything else that moves the screen on ends it first, so it never hangs over another screen
  R.open = function (mode) { if (RestScene.on && mode !== 'map') RestScene.finish(false); return b.open.apply(this, arguments); };
})();
