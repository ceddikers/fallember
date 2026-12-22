'use strict';
// Arriving somewhere new (polish, 2026-12-23). A boss was beaten, the party slept, and the next act was a map with another name in its corner:
// nobody ever got to see the place they had fought their way to. Now the party walks into it. The camera is close on them, then pulls
// back until the whole place is in the picture, its name strikes on, and the map comes down over it. Three seconds, and Space goes on
// at once. Once for each act of a run, before anything else happens there. The walking and the drawing are the crossroads' own.

const ARR = { V: 42, NAME: 1.15, LEN: 3.5, Y: 74 };
const ActArrive = Object.assign(Object.create(Crossroads), {
  on: false, s: null, word: '', small: '',
  // is this run about to see an act for the first time?
  due(s, mode) { return !!s && !s.over && !s.result && App.live && Settings.motion !== 'reduced' && (mode === 'map' || mode === 'event' || mode === 'reward') && !(s.path || []).length && s.at == null && !s.campNext && s.arrived !== s.act; },
  begin(s) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = XR_ORDER.filter(k => here.includes(k)); this.here = k => this.kinds.includes(k);
    this.LINES = []; this.S = []; this.E = []; this.C = []; this.go = null; this.cues = {}; this.cutN = null; this.seats = {}; this.P = {}; this.step = {};
    this.T = { walk: 0, walkD: 9, arrive: 9, duck: Infinity, pan: Infinity, turn: Infinity, stop: Infinity, stance: Infinity, choice: Infinity };
    this.s = s; this.word = actOf(s).name.toUpperCase(); this.small = actLabel(s); this.on = true; this.struck = false;
    this.t0 = App.wall + Math.max(0, (UIA.wipeCard || UIA.wipeT) && UIA.now() < uiWipeOpensAt() ? uiWipeOpensAt() - UIA.now() : 0);
  },
  song() { return RunUI.song ? RunUI.song() : null; },
  practising() { return false; },
  // in from the left at one pace, the back of the line a little behind; still walking as the map comes down
  place(k, t) {
    const [x, y] = XRP.stop[k], lag = { archer: 0, hero: 0.08, duelist: 0.16, mage: 0.24, healer: 0.3 }[k] || 0;
    return Object.assign(this.walk(t + 0.5, lag, [[x - 118, y + 2], [x - 20, y - 2], [x + 60, y + 1], [x + 220, y]], ARR.V), { dir: 1 });
  },
  camera(t) {
    const L = this.P.hero || Object.values(this.P)[0], lx = (L ? L.x : 150) + 26, k = smooth(clamp((t - 0.35) / 1.5, 0, 1)), cr = 1 + 0.02 * clamp((t - 1.6) / 2, 0, 1);
    return { x: lerp(lx, AW / 2, k), y: lerp(258, AH / 2, k), z: lerp(2.1, 1, k) * cr };
  },
  draw(ctx) {
    const t = Math.max(0, App.wall - this.t0), SX = 640, SY = 324, f0 = Lens.focus; this.t = t;
    Stage.use(actField(this.s, 'fight'));
    for (const k of this.kinds) if (k !== 'hero') this.P[k] = this.place(k, t);
    const sp = {}; if (this.kinds.includes('hero')) sp.hero = this.sprite('hero', t);
    const c = this.camera(t); c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    const g = Lens.begin(); Stage.draw(g); Light.build(App.wall, []); Light.apply(g);
    for (const k of this.kinds) if (k !== 'hero') sp[k] = this.sprite(k, t);
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    for (const s of all) { const L = Light.at(s.at.x); sprDraw(g, s.st, s.at.x, s.at.y, { shade: L.shade, rimL: L.rimL, rimR: L.rimR }); }
    Stage.drawFront(g); Lens.end(ctx, { tilt: 0.7 }); Lens.focus = f0; Cam.ox = Cam.oy = 0; Cam.zoom = 1;
    for (const k of this.kinds) { const n = Math.floor((this.P[k].gone || 0) / 21); if (this.step[k] !== undefined && n > this.step[k] && (k === 'hero' || k === 'archer')) Sfx.play('step'); this.step[k] = n; }
    uiBegin(); this.ui(t); if (Options.open) Options.draw(); if (typeof Naming !== 'undefined' && Naming.open) Naming.draw(); uiWipeDraw(); uiEnd(ctx);
    if (t >= ARR.LEN && !Options.open) this.leave();
  },
  // the bars, and the act's name: struck on as the camera comes to rest
  ui(t) {
    const g = UI.g, B = XR.BAR, q = t - ARR.NAME, col = '#ff9a4a';
    uiBox(0, 0, AW, B, '#05040a'); uiBox(0, AH - B, AW, B, '#05040a');
    if (q > 0) {
      if (!this.struck) { this.struck = true; Sfx.play('actName'); }
      const n = [4, 3].find(k => popWord.w(this.word, k) < AW - 90) || 3, w = popWord.w(this.word, n), x = Math.round((AW - w) / 2), a = easeOut(clamp(q / 0.22, 0, 1)), y = ARR.Y;
      // a slash of light first, which stays as the line under the name
      g.save(); g.translate(AW / 2, y + 12 * n + 6); g.rotate(-0.022); const L = (w / 2 + 34) * a, th = 1 + 5 * (1 - easeOut(clamp(q / 0.4, 0, 1)));
      g.fillStyle = col; g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -th - 0.5); g.lineTo(L, 0); g.lineTo(0, th); g.closePath(); g.fill(); g.restore();
      popWord(g, this.word, x, y, n, q - 0.06, HY.cream, col, { outline: '#0a0709' });
      g.save(); g.globalAlpha *= clamp((q - 0.3) / 0.25, 0, 1); uiText(this.small, AW / 2, y - 15, { font: 'M', color: HY.cream, edge: 'line', align: 'center' }); g.restore();
    }
    if (t > 0.8) { g.save(); g.globalAlpha *= clamp((t - 0.8) / 0.4, 0, 1) * 0.8; uiText('Space: go on', AW - 14, AH - B + 7, { font: 'S', color: HY.dim || '#9a98ae', align: 'right' }); g.restore(); }
  },
  leave() { if (!this.on) return; this.on = false; this.s.arrived = this.s.act; if (RunUI.mode === 'map') RunSave.write({ kind: 'map' }); uiSettleStart(FADE); RunUI.t0 = App.wall; RunUI.n = (RunUI.n || 0) + 1; },
});
popWord.w = (s, n) => lettersOf(s, FONT_E, 1).w * n;
{
  const op0 = RunUI.open, k0 = RunUI.key, c0 = RunUI.click, h0 = RunUI.hover, r0 = renderRun, showing = () => ActArrive.on && App.screen === 'run' && Run.s === ActArrive.s;
  RunUI.open = function (mode) { const r = op0.apply(this, arguments), s = Run.s; if (ActArrive.on && ActArrive.s !== s) ActArrive.on = false; if (!ActArrive.on && ActArrive.due(s, this.mode)) ActArrive.begin(s); return r; };
  RunUI.key = function (code) { if (!showing()) return k0.apply(this, arguments); if ((code === 'Space' || code === 'Enter' || code === 'KeyZ') && App.wall > ActArrive.t0 + 0.15) { Sfx.play('ui'); ActArrive.leave(); } };
  RunUI.click = function (x, y, b) { if (!showing()) return c0.apply(this, arguments); if (App.wall > ActArrive.t0 + 0.15) { Sfx.play('ui'); ActArrive.leave(); } };
  RunUI.hover = function () { if (!showing()) return h0.apply(this, arguments); };
  renderRun = function () { if (showing()) return ActArrive.draw(App.ctx); return r0.apply(this, arguments); };
}
Object.assign(SOUNDS, {
  // the name struck on: a long drawn edge, then a low bell with the place's air behind it
  actName(S, t) { S.noise(t, 0.16, { filter: 'bandpass', f0: 1400, f1: 6200, gain: 0.07, attack: 0.05 }); S.thump(t + 0.1, { f0: 110, f1: 48, dur: 0.5, gain: 0.24 }); S.ring(t + 0.1, { f: 294, dur: 2.2, gain: 0.05, parts: [1, 2.01, 2.76, 4.1] }); [0, 7, 12].forEach((n, i) => S.pluck(t + 0.14 + i * 0.06, { f: sfxNote(294, n), gain: 0.05, dur: 1 })); },
});
