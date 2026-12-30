'use strict';
// (2026-12-15) Scenes are skipped by holding the key, not tapping it. The user, on skipping scenes: "make sure its hold a
// button". A tap of Shift used to end a scene at once, easy to hit by mistake in the middle of a story scene.
//
// Every scene that can be skipped shows the hint [SHIFT] skip, drawn by uiKeys (js/ui.js) or r2Keys (js/ui2-run.js). So
// this works in one place for all of them: while that hint is on screen, a press of the skip key goes nowhere; held for
// HOLD seconds, the scene gets the press it always got. The hint reads "hold to skip" and a line fills under it while the
// key is down. Let go early and nothing happens. A click on the hint still skips at once (a click is never an accident).

const HoldSkip = {
  HOLD: 0.8,
  shownAt: -1e9, downAt: null, code: null, passing: false,
  // Only the current screen's hint may intercept Back or Dodge.
  now: () => performance.now() / 1000,          // (real time, so the hold is the same length however the frames run)
  mark() { this.screen = App.screen; this.buttons = UI.keyHits; this.shownAt = this.now(); },
  shown() { return this.screen === App.screen && this.buttons === UI.keyHits && this.now() - this.shownAt < 0.5; },
  k() { return this.downAt == null ? 0 : clamp((this.now() - this.downAt) / this.HOLD, 0, 1); },
  // called each frame the hint is drawn: once held long enough, the press goes through
  tick() {
    if (typeof gameWindowOpen === 'function' && gameWindowOpen()) { this.downAt = null; return; }
    if (this.downAt == null || this.k() < 1) return;
    const code = this.code, controller = this.controller; this.downAt = null;
    // (after this frame is drawn: the scene ends between frames, as it would on a real press)
    setTimeout(() => {
      if (!this.shown() || gameWindowOpen()) return;
      this.passing = true;
      try {
        if (controller) padSend('keydown', code, true);
        else window.dispatchEvent(new KeyboardEvent('keydown', { code, key: 'Shift', bubbles: true }));
      }
      finally { this.passing = false; }
    }, 0);
  },
  // the fill under the words "hold to skip", which end at x = right
  drawFill(right, y, w) {
    if (this.downAt == null) return;
    const k = this.k(), x = Math.round(right - w);
    uiBox(x, y + 3, w, 1, '#3a2a20');
    uiBox(x, y + 3, Math.max(1, Math.round(w * k)), 1, '#ffd27a');
  },
};

{
  const LABEL = 'hold to skip';
  const isSkip = p => p && p[1] === 'skip' && String(p[0]).toUpperCase() === 'SHIFT';
  // the hints: the words changed, the scene noted as skippable, and the fill drawn
  const uk0 = uiKeys;
  uiKeys = function (pairs, x, y, align = 'center') {
    const last = pairs[pairs.length - 1];
    if (!isSkip(last)) return uk0.apply(this, arguments);
    HoldSkip.mark();
    const P = pairs.slice(0, -1).concat([[last[0], LABEL]]);
    uk0.call(this, P, x, y, align);
    // where the words end, as uiKeys lays them out
    const W = P.reduce((n, [k0, what]) => n + uiTextW(typeof shownKey === 'function' ? shownKey(k0) : k0) + 6 + uiTextW(what) + 18, 0) - 14;
    const X = Math.round(align === 'left' ? x : align === 'right' ? x - W : x - W / 2);
    HoldSkip.drawFill(X + W, y, uiTextW(LABEL));
    HoldSkip.tick();
  };
  if (typeof r2Keys === 'function') {
    const rk0 = r2Keys;
    r2Keys = function (keys, xr, y, measure = false) {
      const last = keys && keys[keys.length - 1];
      if (!isSkip(last)) return rk0.apply(this, arguments);
      const start = rk0.call(this, keys.slice(0, -1).concat([[last[0], LABEL]]), xr, y, measure);
      if (measure) return start;
      HoldSkip.mark();
      HoldSkip.drawFill(xr, y, uiTextW(LABEL));          // (the last words end at xr)
      HoldSkip.tick();
      return start;
    };
  }

  // the key: caught before the game hears it (capture listeners on window run first)
  // Controller buttons have already been mapped. Mouse clicks on the
  // shortcut send the same logical key, but should still skip in one click.
  const skipKey = e => (!e.pad || e.controller) && typeof DODGE_KEYS !== 'undefined' &&
    DODGE_KEYS.has(!e.pad && typeof keyFrom === 'function' ? keyFrom(e.code) : e.code);
  window.addEventListener('keydown', e0 => {
    if (HoldSkip.passing) return;
    if (HoldSkip.downAt != null && e0.code === HoldSkip.code) { e0.preventDefault(); e0.stopImmediatePropagation(); return; }          // held: its repeats
    if (e0.repeat || !skipKey(e0) || !HoldSkip.shown() || (typeof gameWindowOpen === 'function' && gameWindowOpen())) return;
    if (e0.metaKey || e0.ctrlKey || e0.altKey) return;
    e0.preventDefault(); e0.stopImmediatePropagation();
    HoldSkip.downAt = HoldSkip.now(); HoldSkip.code = e0.code; HoldSkip.controller = !!e0.controller;
  }, true);
  window.addEventListener('keyup', e0 => { if (e0.code === HoldSkip.code && !!e0.controller === HoldSkip.controller) HoldSkip.downAt = null; }, true);
  window.addEventListener('gamepaddisconnected', () => { if (HoldSkip.controller) HoldSkip.downAt = null; });
  window.addEventListener('blur', () => { HoldSkip.downAt = null; });
}
