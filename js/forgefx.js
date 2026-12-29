'use strict';
// Making a piece at the Forge (polish, 2026-12-23). It used to be a line of text over the list. Now the piece lies glowing on the anvil, the
// hammer comes down on it (twice; three times for a rare one), sparks fly in the colour of its rarity, and it lifts off finished with
// its name and what it does. Space during the blows goes to the finished piece. Equip it or store it, even with reduced motion. Tempering is one
// blow and never holds the list up: press again and the next blow starts.

const ForgeShow = {
  on: null, sparks: [],
  canShow(temper) { return App.live && (!temper || uiMotion()) && (App.screen === 'town' || (temper && App.screen === 'run')); },
  start(o) {
    const G = GEAR[o.id]; if (!this.canShow(o.temper)) return false;
    if (typeof StopFX !== 'undefined' && StopFX.on && !StopFX.on.then) StopFX.on = null;          // (one at a time)
    const n = o.temper ? 1 : G.rar >= 4 ? 3 : 2, at = Array.from({ length: n }, (_, i) => (o.temper ? 0.2 : 0.42 + i * 0.36));
    const still = !uiMotion();
    this.on = Object.assign({ G, at, last: at[n - 1], still, hit: still ? n : 0, t0: UIA.now(), col: (RARITY[G.rar] || RARITY[1]).col }, o); this.sparks = []; this.lastW = UIA.now();
    return true;
  },
  t() { return this.on.still ? this.on.last + 1.2 : UIA.now() - this.on.t0; },
  shown() { return this.on ? this.t() - this.on.last - (this.on.temper ? 0.06 : 0.2) : -1; },
  wearer() { const o = this.on; return o && !o.temper && o.uid && !Bank.wearer(o.uid) ? CraftTabs.recipient(o.id) : null; },
  key(code) {
    const o = this.on; if (!o) return false;
    const go = ACT_KEYS.has(code), back = DODGE_KEYS.has(code) || code === 'Backspace';
    if (o.temper) { if (this.t() > o.last + 0.06) { this.on = null; return false; } return true; }          // (after the blow the list has the keys again)
    if (this.shown() >= 0 && ['Tab', 'ArrowLeft', 'ArrowRight', 'KeyQ', 'KeyE'].includes(code)) {
      CraftTabs.cycle(o.id, code === 'ArrowLeft' || code === 'KeyQ' ? -1 : 1);
      return true;
    }
    if (!go && !back) return true;
    if (this.shown() < 0) { for (; o.hit < o.at.length; o.hit++); o.t0 = UIA.now() - o.last - 0.2; this.blow(o.at.length - 1); return true; }
    if (this.shown() < 0.25) return true;
    const k = this.wearer();
    if (go && k) {
      const was = Bank.who;
      try { Bank.who = k; Forge.wear(o.G.slot, o.uid); } finally { Bank.who = was; }
      Sfx.play('equip'); Town.say(KITS[k].name + ' equipped ' + o.G.name + '.');
    } else {
      Sfx.play('uiBack');
      if (!Bank.wearer(o.uid)) Town.say(o.G.name + ' stored.');
    }
    this.on = null; return true;
  },
  PX: 320, PY: 226,
  blow(i) {
    const o = this.on, big = i === o.at.length - 1; Sfx.play(big && !o.temper ? 'temper' : 'temper'); if (big && !o.temper) Sfx.play(o.G.rar >= 4 ? 'lvJackpot' : 'lvBright', 0.2);
    const n = (big ? 34 : 20) + o.G.rar * 5; for (let j = 0; j < n; j++) { const a = -Math.PI * (0.06 + 0.88 * Math.random()), v = 90 + Math.random() * (big ? 260 : 180); this.sparks.push({ x: this.PX + (Math.random() - 0.5) * 34, y: this.PY - 8, vx: Math.cos(a) * v * 1.25, vy: Math.sin(a) * v, a: 0, l: 0.35 + Math.random() * 0.5, c: Math.random() < 0.35 ? o.col : null }); }
  },
  // the hammer's angle: up, a held breath with a shake in it, down fast, and a bounce off the metal
  swing(t) {
    const o = this.on; let i = o.at.findIndex(a => t < a + 0.1); if (i < 0) i = o.at.length; const c = o.at[i];
    if (c === undefined) return { a: -2.1, y: -40, gone: true };
    const q = t - c; if (q < -0.24) { const k = clamp((q + 0.24 + 0.2) / 0.2, 0, 1); return { a: lerp(i ? -0.5 : -1.2, -1.75, smooth(k)), y: 0 }; }
    if (q < -0.06) return { a: -1.75 + Math.sin(q * 90) * 0.035, y: 0 }; if (q < 0) return { a: lerp(-1.75, 0.02, Math.pow((q + 0.06) / 0.06, 2)), y: 0 };
    return { a: q < 0.04 ? 0.02 : lerp(0.02, -0.5, smooth((q - 0.04) / 0.06)), y: 0 };
  },
  art() {
    if (this.im) return this.im; const [c, g] = mk(52, 24), P = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    P(13, 9, 38, 6, '#22100e'); P(14, 10, 36, 4, '#7c4a26'); P(14, 10, 36, 1, '#dcac6a'); P(14, 13, 36, 1, '#4a2818'); P(40, 9, 11, 6, '#22100e'); P(41, 10, 9, 4, '#6c1428'); P(41, 10, 9, 1, '#e8584a');
    P(2, 0, 14, 24, '#221a30'); P(3, 1, 12, 22, '#86848f'); P(3, 1, 12, 2, '#c6c3c8'); P(3, 1, 3, 22, '#c6c3c8'); P(12, 3, 3, 20, '#4a4658'); P(3, 19, 12, 4, '#4a4658'); P(3, 19, 12, 1, '#f6f1e6');
    return (this.im = c);
  },
  anvil(g, x, y, heat) {
    const R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h); };
    for (let i = 0; i < 12; i++) { const w = i < 3 ? 122 : 122 - (i - 2) * 5, o = i < 3 ? -68 + i : -65 + (i - 2) * 5; R(o - 1, i, w + 2, 1, '#120d16'); R(o, i, w, 1, i === 0 ? '#c6c3c8' : i < 3 ? '#86848f' : i < 8 ? '#4a4658' : '#322c40'); }
    for (let i = 0; i < 16; i++) { const w = 38 - Math.round(Math.sin(i / 15 * Math.PI) * 8); R(-w / 2 - 1, 12 + i, w + 2, 1, '#120d16'); R(-w / 2, 12 + i, w, 1, '#322c40'); R(-w / 2, 12 + i, 3, 1, '#4a4658'); }
    R(-39, 28, 78, 12, '#120d16'); R(-38, 28, 76, 11, '#322c40'); R(-38, 28, 76, 2, '#86848f'); R(-38, 30, 3, 9, '#4a4658');
    if (heat > 0) { g.save(); g.globalAlpha *= heat; R(-30, 0, 60, 1, '#ffd27a'); R(-24, 1, 48, 2, '#f06a1c'); g.restore(); }
  },
  piece(g, x, y, s, heat, squash) {
    const im = itemArt(this.on.id, false, s), [c, h] = mk(im.width, im.height); h.drawImage(im, 0, 0); if (heat > 0) { h.globalCompositeOperation = 'source-atop'; h.globalAlpha = heat; h.fillStyle = heat > 0.75 ? '#ffe9a8' : '#ff9a3a'; h.fillRect(0, 0, c.width, c.height); }
    g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(1 + squash * 0.18, 1 - squash * 0.3); g.drawImage(c, -Math.round(c.width / 2), -c.height); g.restore();
  },
  draw() {
    const o = this.on; if (!o) return;
    if (!TK.live()) { o.t0 += UIA.now() - this.lastW; this.lastW = UIA.now(); }
    if (!o.temper) UI.keyHits.length = 0; // The buttons behind the reveal are not active.
    if (!uiMotion()) { o.still = true; o.hit = o.at.length; this.sparks = []; }
    const g = UI.g, t = this.t(), w = UIA.now(), dt = clamp(w - this.lastW, 0, 0.05), S = this.shown(); this.lastW = w;
    while (o.hit < o.at.length && t >= o.at[o.hit]) this.blow(o.hit++);
    if (o.temper && t > o.last + 0.9) { this.on = null; return; }
    const inn = uiEase(t, 0.16), out = o.temper ? clamp((t - o.last - 0.6) / 0.3, 0, 1) : 0, since = Math.min(...o.at.map(a => (t >= a ? t - a : 9))), kick = since < 0.16 ? Math.round(Math.sin(since * 70) * 3 * (1 - since / 0.16)) : 0;
    g.save(); g.globalAlpha = inn * (1 - out); g.fillStyle = `rgba(8,5,7,${o.temper ? 0.6 : 0.9})`; g.fillRect(0, 0, UW, UH);
    const up = S > 0 && !o.temper ? uiBack(S, 0.32) : 0, heat = S > 0 ? Math.max(0, 0.9 - S * 1.6) : clamp(1 - o.hit * (0.35 / o.at.length), 0.55, 1), px = this.PX, py = this.PY;
    // the fire's light on everything, stronger as the hammer lands
    { const G = g.createRadialGradient(px, py - 10, 6, px, py - 10, 190); const L = 0.32 + (since < 0.2 ? 0.45 * (1 - since / 0.2) : 0); G.addColorStop(0, `rgba(255,170,80,${L})`); G.addColorStop(0.5, `rgba(200,70,24,${L * 0.45})`); G.addColorStop(1, 'rgba(120,30,10,0)'); g.fillStyle = G; g.fillRect(0, 0, UW, UH); }
    if (!o.still && up > 0 && o.G.rar >= 3) { g.save(); const n = o.G.rar >= 4 ? 14 : 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * 0.35, R0 = (o.G.rar >= 4 ? 170 : 120) * Math.min(1, up), d = 0.05 + 0.02 * Math.sin(t * 1.3 + i * 2); g.globalAlpha = 0.16 * inn; g.fillStyle = o.col; g.beginPath(); g.moveTo(px, 118); g.lineTo(px + Math.cos(a - d) * R0, 118 + Math.sin(a - d) * R0); g.lineTo(px + Math.cos(a + d) * R0, 118 + Math.sin(a + d) * R0); g.fill(); } g.restore(); }
    this.anvil(g, px, py + kick, S > 0 ? Math.max(0, 1 - S * 2) : 1);
    this.piece(g, px, lerp(py + 2 + kick, 150, up), 4, heat, since < 0.1 ? 1 - since / 0.1 : 0);
    const H = this.swing(t); if (!H.gone && !(S > 0)) { g.save(); g.imageSmoothingEnabled = false; g.translate(px + 50, py - 34 + kick); g.rotate(-H.a); g.drawImage(this.art(), -52, -6); g.restore(); }
    if (since < 0.09) { const k = 1 - since / 0.09; g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createRadialGradient(px, py - 6, 2, px, py - 6, 120); G.addColorStop(0, `rgba(255,236,190,${0.95 * k})`); G.addColorStop(0.35, `rgba(255,150,60,${0.4 * k})`); G.addColorStop(1, 'rgba(160,50,10,0)'); g.fillStyle = G; g.fillRect(0, 0, UW, UH); g.restore(); }          // (light off the metal, not a white screen)
    for (const p of this.sparks) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; if (p.y > py + 40 && p.vy > 0) { p.vy *= -0.35; p.y = py + 40; } const k = p.a / p.l; if (k >= 1) continue; g.fillStyle = k < 0.25 ? '#ffffff' : p.c || (k < 0.6 ? '#ffd27a' : '#f06a1c'); const s = k < 0.5 ? 2 : 1; g.fillRect(Math.round(p.x), Math.round(p.y), s, s); g.fillRect(Math.round(p.x - p.vx * 0.012), Math.round(p.y - p.vy * 0.012), s, s); }
    this.sparks = this.sparks.filter(p => p.a < p.l);
    if (S > 0) {
      const k = uiEase(S - 0.1, 0.2), nm = o.G.name + gearSuffix(o.lv);
      if (o.temper) { const y = 168 - Math.round(uiBack(S, 0.2) * 14); uiText(nm, px, y, { color: '#ffffff', edge: 'line', align: 'center' }); for (let i = 0; i < TEMPER_MAX; i++) uiBox(px - TEMPER_MAX * 6 + i * 12, y + 6, 9, 4, i < o.lv ? (i === o.lv - 1 && S < 0.25 ? '#ffffff' : HY.gold) : '#3a2a26'); }
      else if (k > 0) {
        g.save(); g.globalAlpha *= k; const T = bigText(nm.toUpperCase(), uiTextW(nm) > 130 ? 2 : 3, '#fff4dc', { outline: INK, ow: 2, shear: -0.05 }); drawT(g, T, Math.round(px - T.tw / 2), 30 - Math.round((1 - k) * 10)); uiGems(px + (o.G.rar - 1) * 2.5, 76 + (T.extra || 0), o.G.rar); const who = this.wearer();
        const txt2 = [Object.entries(gearStat(o.G, o.lv || 0)).map(e => statText(e[0], e[1])).join('   '), gearText(o.G) || ''].filter(Boolean).join('. '), L = uiWrapLines(txt2, 400, {}); if (txt2) { r2Panel(g, 110, 158, 420, 10 + L.length * 11, { lean: 8 }); L.forEach((l, i) => uiText(l, px, 170 + i * 11, { color: CREAM, align: 'center' })); }
        if (who) {
          const many = CraftTabs.recipients(o.id).length > 1;
          r2Panel(g, 110, 245, 420, 75, { lean: 8 });
          CraftTabs.compare(o.id, 0, 130, 256, 380, 310);
          TK.foot('Ready to equip.', (many ? [['TAB', 'fighter']] : []).concat([['SPACE', 'equip on ' + KITS[who].name], ['SHIFT', 'store']]));
        } else TK.foot('Finished.', [['SPACE', 'done']]);
        g.restore();
      }
    } else if (!o.temper) TK.foot('', [['SPACE', 'skip']]);
    g.restore();
  },
};
{
  const cr = Town.craft, te = Town.temper, ky = Town.key, dr = Town.draw, ck = Town.click, hv = Town.hover;
  Town.craft = function (id) { const n = Bank.gear.length, r = cr.apply(this, arguments); if (Bank.gear.length > n && ForgeShow.start({ id, uid: Bank.gear[Bank.gear.length - 1].uid })) this.msg = null; return r; };
  Town.temper = function (p) { const lv = p.lv, r = te.apply(this, arguments); if (p.lv > lv && ForgeShow.start({ id: p.id, lv: p.lv, temper: true })) { if (!(p.lv >= TEMPER_MAX && GEAR[p.id].fx5)) this.msg = null; } return r; };
  Town.key = function (code) { if (ForgeShow.on && this.mode !== 'street' && code !== 'Escape' && ForgeShow.key(code)) return true; return ky.apply(this, arguments); };
  Town.hover = function (x, y) { if (!ForgeShow.on || ForgeShow.on.temper) return hv.apply(this, arguments); };
  Town.click = function (x, y, button) {
    const o = ForgeShow.on;
    if (o) {
      const ready = ForgeShow.shown() >= 0 && ForgeShow.wearer();
      if (ready && button === 0) {
        const kind = CraftTabs.faceAt(o.id, x, y);
        if (kind) return CraftTabs.choose(o.id, kind);
        if (x >= 110 && x < 530 && y >= 245 && y < 320) return;
      }
      // The actual equip/store buttons are handled by uiKeyAt. Outside them
      // only the finished item equips, so dismissing the reveal is safe.
      const on = Math.abs(x - ForgeShow.PX) < 90 && y > 40 && y < 158;
      if (ForgeShow.key(button === 2 || (ready && !on) ? 'ShiftLeft' : 'Space')) return;
    }
    return ck.apply(this, arguments);
  };
  Town.draw = function () { const r = dr.apply(this, arguments); if (ForgeShow.on && (App.screen !== 'town' || this.mode === 'street')) ForgeShow.on = null; ForgeShow.draw(); return r; };
}
