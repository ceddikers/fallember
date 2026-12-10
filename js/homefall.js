'use strict';
// THE WAY HOME (2026-12-10). The user: "when the hero comes back to town at the start of runs, i kinda want it to be like him
// being summoned from fire from the sky back into town". The ember in his sword carries him home (plan 02, plan 12): so he
// comes back as fire. Coming home from a run (Town.home), the street by the Gate is empty for a moment; a ball of fire falls
// out of the sky onto it, trailing flame; it strikes the street and stands up as a column of fire, and he takes shape inside
// it from his feet up as it burns down; the last of it goes out round his boots and the light on the stones fades. Then
// the homecoming (what is new) is shown. The fire is the game's own (skBlaze): one body of heat, wispy at the top.
const HomeFall = {
  on: null,                       // { t0 } while he is coming home
  // the times, from the start: a light kindles in the sky (SKY), falls (to LAND), the column stands; he takes shape in it
  // (FORM0 .. FORM1), it burns down round him (to OUT), the glow on the stones goes (DONE)
  SKY: 0.6, LAND: 1.35, FORM0: 1.6, FORM1: 2.7, OUT: 3.25, DONE: 3.8,
  start() { this.on = { t0: App.wall + 0.5 }; this.sfx = 0; },
  k() { return this.on ? App.wall - this.on.t0 : 1e9; },
  busy() { return !!this.on && this.k() < this.DONE; },
  // where he will stand, on the screen (as Walker.draw places him)
  spot() { const W = Walker; if (W.rx === undefined) W.blend(1, true); return { x: Math.round(W.rx - Street.cam), y: Math.round(STREET.Y + W.rd - W.rgy) }; },
};
{
  const home0 = Town.home;
  Town.home = function () { HomeFall.start(); return home0.apply(this, arguments); };
  // nothing is pressed while he arrives, and the homecoming's slab waits for him
  const key0 = Town.key, click0 = Town.click, draw0 = Town.draw;
  Town.key = function (code) { if (HomeFall.busy() && code !== 'Escape') return; return key0.apply(this, arguments); };
  Town.click = function () { if (HomeFall.busy()) return; return click0.apply(this, arguments); };
  Town.draw = function () { if (HomeFall.busy() && this.mode === 'home') return; return draw0.apply(this, arguments); };
  // his light on the street while the fire burns
  const lt0 = Street.lights;
  Street.lights = function (t, cam) {
    const L = lt0.call(this, t, cam), k = HomeFall.k(); if (!HomeFall.on || k > HomeFall.DONE || k < 0) return L;
    const S = HomeFall.spot(), H = HomeFall;
    if (k < H.LAND) { const f = k < H.SKY ? 0.08 * (k / H.SKY) ** 2 : 0.08 + 0.92 * (k - H.SKY) / (H.LAND - H.SKY), p = hfPath(S, f); L.push({ x: p.x, y: p.y + STREET.DY, r: k < H.SKY ? 40 * k / H.SKY : 110, col: [255, 150, 70], a: 0.55 }); }
    else { const a = k < H.OUT ? 1 : 1 - (k - H.OUT) / (H.DONE - H.OUT), b = k < H.LAND + 0.15 ? 1.8 : 1; L.push({ x: S.x, y: S.y - 20 + STREET.DY, r: 150 * b, col: [255, 140, 60], a: 0.6 * a }); L.push({ x: S.x, y: S.y + STREET.DY, r: 110, ry: 0.35, col: [255, 170, 90], a: 0.55 * a }); }
    return L;
  };
  // he is drawn only as he takes shape: from his feet up, inside the fire
  const wd0 = Walker.draw;
  Walker.draw = function (g, cam, t) {
    const H = HomeFall, k = H.k();
    if (!H.on || k > H.DONE) { H.on = null; return wd0.call(this, g, cam, t); }
    const S = H.spot();
    if (k >= H.LAND + 0.2) wd0.call(this, g, cam, t); else this.frame(t);          // (inside the column; it burns down off him, head first)
    hfDraw(g, S, k, t);
  };
}
// the fire itself, the strike on the street, and the glow left on the stones
const HF_TONE = ['#fff6dc', '#ffe08c', '#ffb050', '#ff7a2e', '#d8401e', '#8a2414'];
// the way down: from high in the sky over the Gate's side, a long curve onto the spot
function hfPath(S, f) { const e = f * f; return { x: S.x + 130 * (1 - e) + 18 * Math.sin(e * Math.PI), y: lerp(S.y - 200, S.y - 14, e) }; }
function hfDraw(g, S, k, t) {
  const H = HomeFall;
  if (k < 0) return;
  if (k < H.LAND) {
    const top = hfPath(S, 0);
    if (k < H.SKY) {
      // a light kindles high up: a point that swells and starts to burn
      const f = k / H.SKY, r = 1 + 3 * f, p = hfPath(S, 0.08 * f * f);
      if (!H.sfx) { H.sfx = 1; Sfx.play('hfKindle'); }
      g.save(); g.globalAlpha = 0.35 * f; hfDisc(g, p.x, p.y, r * 3.5, '#ff9a3a'); g.restore();
      hfDisc(g, p.x, p.y, r, f > 0.5 ? '#fff6dc' : '#ffe08c');
      return;
    }
    // falling: a ball of fire with a long tail behind it, its flame streaming up off it
    const f = (k - H.SKY) / (H.LAND - H.SKY), fe = 0.08 + 0.92 * f, p = hfPath(S, fe);
    if (H.sfx < 2) { H.sfx = 2; Sfx.play('hfFall'); }
    for (let i = 90; i >= 0; i--) {
      const u = i / 90, q = hfPath(S, Math.max(0, fe - u * 0.5)), w = Math.round((1 - u) * 7 + 1);
      g.fillStyle = HF_TONE[Math.min(5, Math.floor(u * 6.2))];
      g.fillRect(Math.round(q.x - w / 2), Math.round(q.y - w / 2), w, w);
    }
    skBlaze(g, Math.round(p.x - 26), Math.round(p.y - 70), 52, 80, (px, py) => { const d = Math.hypot(px - p.x, (py - p.y) * 1.1); return d < 10 ? 1 - d / 12 : 0; }, { len: 40, wind: 0.35, seed: 3, t, wisp: 0.7 });
    hfDisc(g, p.x, p.y, 6, '#fff6dc');
    return;
  }
  if (H.sfx < 3) { H.sfx = 3; Sfx.play('hfLand'); }
  const q = k - H.LAND;
  // the strike: a white flash, and a flat ring of light running out over the stones
  if (q < 0.6) {
    const r = 8 + 96 * easeOut(q / 0.6), n = Math.round(r * 4), a = 1 - q / 0.6;
    g.save();
    for (let i = 0; i < n; i++) { const an = i / n * TAU; g.globalAlpha = Math.round(a * 4) / 4; g.fillStyle = i % 3 ? '#ffb060' : '#fff0c8'; g.fillRect(Math.round(S.x + Math.cos(an) * r), Math.round(S.y + Math.sin(an) * r * 0.3), 2, 1); }
    g.restore();
    if (q < 0.12) { g.save(); g.globalAlpha = 0.55 * (1 - q / 0.12); g.fillStyle = '#fff4d8'; g.fillRect(-20, -80, AW + 40, AH + 160); g.restore(); }
  }
  // the column: tall and wide at the strike, burning down and in as he takes shape, out round his boots
  const tall = k < H.FORM0 + 0.3 ? 1 : Math.max(0, 1 - (k - H.FORM0 - 0.3) / (H.OUT - H.FORM0 - 0.3));
  const wide = 21 * (q < 0.15 ? 0.5 + q / 0.3 : 1) * (0.55 + 0.45 * tall);
  if (k < H.OUT + 0.1) {
    skBlaze(g, S.x - 40, S.y - 140, 80, 144, (px, py) => {
      const dy = S.y + 1 - py; if (dy < 0 || dy > 5) return 0;
      const dx = (px - S.x) / wide; return Math.abs(dx) < 1 ? (1 - dx * dx) * (0.85 + 0.15 * hash2(px >> 1, Math.floor(t * 6), 61)) : 0;
    }, { len: 14 + 280 * tall, wind: 0.02 * Math.sin(t * 3), seed: 9, t, wisp: 0.5, minCool: tall < 0.35 ? 1 : 0 });
  }
  // a few sparks lifting off it and going out
  for (let i = 0; i < 10; i++) {
    const st = H.LAND + 0.1 + hash2(i, 1, 63) * 1.6, ph = (k - st) / 1.1;
    if (ph < 0 || ph > 1) continue;
    const x = S.x + (hash2(i, 2, 63) - 0.5) * 34 + Math.sin(ph * 5 + i) * 4, y = S.y - 20 - ph * (70 + 50 * hash2(i, 3, 63));
    g.fillStyle = ph < 0.5 ? '#ffe08c' : '#ff7a2e'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  // the glow left on the stones, going out
  if (k > H.OUT - 0.4) {
    const a = 1 - clamp((k - H.OUT + 0.4) / (H.DONE - H.OUT + 0.4), 0, 1);
    g.save(); g.globalAlpha = Math.round(a * 0.75 * 4) / 4; g.fillStyle = '#ff9a3a';
    for (let j = -3; j <= 3; j++) { const w = Math.round(22 * Math.sqrt(1 - (j / 3.5) ** 2)); g.fillRect(S.x - w, S.y + j, w * 2, 1); }
    g.restore();
  }
}
function hfDisc(g, x, y, r, c) { g.fillStyle = c; for (let j = -Math.ceil(r); j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } }
Object.assign(SOUNDS, {
  hfKindle(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 880, f1: 1320, gain: 0.03, attack: 0.4 }); },
  hfFall(S, t) { S.noise(t, 0.85, { filter: 'bandpass', f0: 500, f1: 1800, q: 0.8, gain: 0.07 }); S.tone(t, 0.85, { type: 'sine', f0: 300, f1: 120, gain: 0.04, attack: 0.3 }); },
  hfLand(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 90, f1: 40, gain: 0.18, attack: 0.003 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 2400, f1: 300, q: 0.7, gain: 0.12 }); S.noise(t + 0.1, 1.4, { filter: 'bandpass', f0: 700, f1: 400, q: 0.6, gain: 0.05 }); },
});
