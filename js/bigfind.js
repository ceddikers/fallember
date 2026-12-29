'use strict';
// Fight rewards show materials and blueprints on the boon page. Relics and the best find at the end of
// an area get a short skippable reveal. Standalone road gifts stay up to read.
// The treasure chest has its own sequence (js/chestopen.js) and shares the 'chest' screen.

const FIND = { pop: 0.42, name: 0.72, text: 0.98, end: 1.25, auto: 2.1 };
const BigFind = {
  on: false, L: [], i: 0, t0: 0, back: null, who: '', next: null,
  // what of these is worth it: [id, count] pairs in, the best first. all: a boss fell, so its best goes in even if it is only an epic
  worth(items, all) {
    const val = ([id]) => { const I = ITEMS[id]; return !I ? 0 : I.kind === 'relic' ? 20 + I.rar : I.rar >= 4 && I.kind !== 'print' ? 10 + I.rar : I.kind === 'print' ? 5 + I.rar : 0; };
    const L = items.filter(q => val(q) > 0).sort((a, b) => val(b) - val(a)); if (L.length) return L.slice(0, 3);
    return all ? items.filter(([id]) => ITEMS[id] && ITEMS[id].rar >= 3).sort((a, b) => ITEMS[b[0]].rar - ITEMS[a[0]].rar).slice(0, 1) : [];
  },
  // Keep the fight through any story scene. A road fight can add its own relic during the aftermath.
  note(items, foes, kind) {
    const u = foes && foes[0];
    this.next = { L: this.worth(items || [], kind === 'boss'), who: u && KITS[u.kind] ? KITS[u.kind].name : '' };
  },
  start(q, back) { this.L = q.L; this.who = q.who || ''; this.auto = !!q.auto; this.i = 0; this.back = back; this.on = true; this.begin(true); RunUI.open('chest'); },
  // App.wall stops while Options or the Glossary covers a timed reveal.
  clock() { return this.auto ? App.wall : UIA.now(); },
  begin(first) {
    const wait = first && UIA.wipeCard ? Math.max(0, uiWipeOpensAt() - UIA.now()) : 0;
    this.t0 = this.clock() + wait + (first ? 0.12 : 0) - (uiMotion() ? 0 : FIND.pop);
    this.cued = {};
  },
  now() { return this.clock() - this.t0; },
  advance(skip = false) {
    if (!skip && ++this.i < this.L.length) { this.begin(false); return; }
    this.on = false; const b = this.back; this.back = null; b();
  },
  press() {
    const t = this.now(); if (t < 0.1) return;
    if (this.auto) { Sfx.play('ui'); this.advance(true); return; }
    if (t < FIND.text) { this.t0 = UIA.now() - FIND.end; if (!this.cued.pop) { this.cued.pop = true; Sfx.play('bigFind', 0, this.rar()); } return; }
    Sfx.play('ui'); this.advance();
  },
  rar() { const I = ITEMS[this.L[this.i][0]], G = I.gear && GEAR[I.gear]; return (G || I).rar || 1; },
  // the light behind it: one shape, in four steps of the rarity's colour, its edge broken up; it turns slowly
  W: 340, H: 236,
  light(g, cx, cy, t, col) {
    const W = this.W, H = this.H; if (!this.A) { const n = W * H; this.A = new Float32Array(n); this.D = new Float32Array(n); this.N = new Float32Array(n); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const dx = x - W / 2 + 0.5, dy = y - H / 2 + 0.5; this.A[i] = Math.atan2(dy, dx); this.D[i] = Math.hypot(dx, dy * 1.12); this.N[i] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y % 4) * 4 + x % 4] / 16; } [this.c, this.q] = mk(W, H); this.im = this.q.createImageData(W, H); }
    const px = new Uint32Array(this.im.data.buffer), [r, gg, b] = cssRGB(col), mix = (k, a) => ((Math.round(a * 255) << 24) | (Math.round(b + (200 - b) * k) << 16) | (Math.round(gg + (236 - gg) * k) << 8) | Math.round(r + (255 - r) * k)) >>> 0;
    const C = [0, mix(0, 0.13), mix(0.05, 0.27), mix(0.25, 0.44), mix(0.6, 0.66), mix(1, 0.9)], u = t - FIND.pop, grow = uiEase(u, 0.3), R = (138 + 4 * Math.sin(t * 2)) * grow, flash = Math.max(0, 1 - u / 0.25), T2 = Math.PI * 2, r1 = t * 0.055, r2 = -t * 0.035;
    for (let i = 0; i < px.length; i++) {
      const d = this.D[i]; if (d > R) { px[i] = 0; continue; } const a = this.A[i] / T2, w1 = Math.abs((((a * 11 + r1 * 11) % 1) + 1) % 1 - 0.5), w2 = Math.abs((((a * 7 + r2 * 7 + 0.3) % 1) + 1) % 1 - 0.5), f = 1 - d / R;
      const k = (w1 < 0.17 ? f * 3.1 : 0) + (w2 < 0.11 ? f * 2.1 : 0) + f * f * 1.6 + Math.max(0, 1 - d / 52) * 2.2 + flash * 4 * Math.max(0, 1 - d / (110 * grow + 1));
      px[i] = C[Math.min(5, Math.floor(k + this.N[i]))];
    }
    this.q.putImageData(this.im, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(this.c, Math.round(cx - W / 2), Math.round(cy - H / 2)); g.restore();
  },
  white(im) { if (im.lit) return im.lit; const [c, q] = mk(im.width, im.height); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#ffffff'; q.fillRect(0, 0, c.width, c.height); return (im.lit = c); },
  draw() {
    const elapsed = this.now(); if (elapsed < 0) return;
    const g = UI.g, t = this.auto && !uiMotion() ? FIND.end + 0.5 : elapsed, cx = AW / 2, cy = 132, [id, n] = this.L[this.i], I = ITEMS[id], G = I.gear && GEAR[I.gear], rar = this.rar(), col = RARITY[rar].col;
    g.save(); g.fillStyle = `rgba(6,4,8,${0.62 * uiEase(t, 0.2)})`; g.fillRect(-60, -40, AW + 120, AH + 80); g.restore();
    // drawn in to one point, from all round, faster and faster
    if (t < FIND.pop) for (let i = 0; i < 34; i++) {
      const at = hash2(i, this.i, 3) * 0.16, k = clamp((t - at) / (FIND.pop - 0.03 - at), 0, 1); if (k <= 0 || k >= 1) continue; const an = hash2(i, this.i, 7) * Math.PI * 2, d = (90 + 90 * hash2(i, this.i, 9)) * (1 - k * k * k), l = 2 + 9 * k, c = Math.cos(an), s = Math.sin(an);
      for (let q = 0; q < l; q++) { g.fillStyle = q < 2 ? '#fff6dc' : col; g.fillRect(Math.round(cx + c * (d + q)), Math.round(cy + s * (d + q) * 0.8), 1 + (q < 2 ? 1 : 0), 1); }
    }
    if (t >= FIND.pop) {
      const u = t - FIND.pop; if (!this.cued.pop) { this.cued.pop = true; Sfx.play('bigFind', 0, rar); }
      this.light(g, cx, cy, t, col);
      // thrown off as it bursts, falling as they go out
      for (let i = 0; i < 40; i++) { const life = 0.5 + 0.7 * hash2(i, 2, 5); if (u > life) continue; const an = hash2(i, 4, 5) * Math.PI * 2, v = 70 + 150 * hash2(i, 6, 5), x = cx + Math.cos(an) * v * u * (1 - u * 0.3), y = cy + Math.sin(an) * v * u * 0.8 * (1 - u * 0.3) + 90 * u * u; g.fillStyle = u / life < 0.35 ? '#fff6dc' : u / life < 0.75 ? col : '#4a3030'; const z = u / life < 0.6 && i % 3 ? 2 : 1; g.fillRect(Math.round(x), Math.round(y), z, z); }
      // the thing itself: out large, back to its size with a small give, then hanging there
      const S = I.kind === 'print' ? 5 : 6, tile = I.kind === 'print', im = itemArt(id, tile, S), k = u < 0.1 ? 1.7 - 0.8 * (u / 0.1) : u < 0.2 ? 0.9 + 0.1 * ((u - 0.1) / 0.1) : 1, w = Math.round(im.width * k), h = Math.round(im.height * k), by = u > 0.3 ? Math.round(Math.sin((u - 0.3) * 2.2) * 2) : 0;
      g.imageSmoothingEnabled = false; if (tile) { g.fillStyle = 'rgba(5,3,7,0.75)'; g.fillRect(Math.round(cx - w / 2) + 4, Math.round(cy - h / 2) + 5 + by, w, h); } g.drawImage(im, Math.round(cx - w / 2), Math.round(cy - h / 2) + by, w, h);
      if (u < 0.12) { g.save(); g.globalAlpha = 1 - u / 0.12; if (!tile) g.drawImage(this.white(im), Math.round(cx - w / 2), Math.round(cy - h / 2) + by, w, h); else { g.fillStyle = '#ffffff'; g.fillRect(Math.round(cx - w / 2), Math.round(cy - h / 2) + by, w, h); } g.restore(); }
      else if (tile) { const s = (u % 2.6) / 0.35; if (s < 1) { g.save(); g.beginPath(); g.rect(Math.round(cx - w / 2) + S, Math.round(cy - h / 2) + S + by, w - 2 * S, h - 2 * S); g.clip(); g.globalAlpha = 0.5; g.fillStyle = '#ffffff'; const sx = cx - w / 2 - 20 + s * (w + 40); for (let q = 0; q < h; q += 2) g.fillRect(Math.round(sx - q * 0.4), Math.round(cy - h / 2) + q + by, 7, 2); g.restore(); } }          // (a light runs over it now and then)
    }
    // whose it was, over it; its name under it; what it is and does
    const kind = I.kind === 'print' ? 'BLUEPRINT' : I.kind === 'relic' ? RARITY[rar].name.toUpperCase() + ' ' + (G && G.slot === 'weapon' ? 'WEAPON' : 'RELIC') : RARITY[rar].name.toUpperCase() + ' MATERIAL';
    if (t > FIND.pop + 0.1) { const a = uiEase(t - FIND.pop - 0.1, 0.16); g.save(); g.globalAlpha = a; if (this.who) uiText((I.kind === 'print' ? 'Found on ' : 'From ') + this.who.replace(/^The /, 'the '), cx, 44 - Math.round((1 - a) * 5), { color: HY.body, edge: 'line', align: 'center' }); uiText(kind + (this.L.length > 1 ? `  ${this.i + 1} / ${this.L.length}` : ''), cx, 60 - Math.round((1 - a) * 5), { color: col, edge: 'line', align: 'center', track: 2 }); g.restore(); }
    if (t > FIND.name - 0.1) {
      const u = t - FIND.name + 0.1, name = (G ? G.name : I.name).toUpperCase() + (n > 1 ? ' x' + n : ''); let T = bigText(name, 3, '#fff2dc', { outline: '#140a08', ow: 2, shear: -0.02 }); if (T.tw > AW - 60) T = bigText(name, 2, '#fff2dc', { outline: '#140a08', ow: 2, shear: -0.02 });
      const k = clamp(u / 0.1, 0, 1), y = 196 - Math.round((1 - k * k) * 26), jolt = u > 0.1 && u < 0.2 ? 2 : 0; if (k >= 1 && !this.cued.name) { this.cued.name = true; Sfx.play('winSeal', 0, 0); }
      g.save(); g.globalAlpha = k; const w = T.tw + 56; slab(g, Math.round(cx - w / 2) + 4, y - 7 + 4 + jolt, w, T.th + 16, 9, 'rgba(5,3,7,0.7)'); slab(g, Math.round(cx - w / 2), y - 7 + jolt, w, T.th + 16, 9, 'rgba(18,11,14,0.94)'); g.fillStyle = col; g.fillRect(Math.round(cx - w / 2 + 2), y + T.th + 8 + jolt, w - 11, 2); drawT(g, T, cx - T.tw / 2, y + jolt); g.restore();
    }
    if (t > FIND.text) {
      const a = uiEase(t - FIND.text, 0.18); g.save(); g.globalAlpha = a; let y = 256; const who = itemFor(id).text, body = G ? (G.text || '') : '', info = !G || I.kind === 'print' ? itemInfo(id) : '';
      const fit = s => { for (const w of [420, 360, 300, 250]) { const L = uiWrapLines(s, w, {}); if (L.length < 2 || uiTextW(L[L.length - 1]) > w * 0.45) return L; } return uiWrapLines(s, 420, {}); };          // (no last line of a single word)
      const L1 = body ? fit(body) : [], L2 = info ? fit(info) : [];
      if (G) { uiText(who.replace(/^(Blueprint|Relic): /, ''), cx, y, { color: HY.dim, edge: 'line', align: 'center' }); y += 15; }
      for (const s of L1) { uiText(s, cx, y, { color: HY.gold, edge: 'line', align: 'center' }); y += 13; } if (L1.length && L2.length) y += 4;
      for (const s of L2) { uiText(s, cx, y, { color: HY.body, edge: 'line', align: 'center' }); y += 13; } g.restore();
    }
    r2Foot('', [['SPACE', this.auto ? 'skip ahead' : t < FIND.text ? 'skip' : 'next']]);
  },
};
Object.assign(SOUNDS, {
  // a hush drawn in, then the find: a deep hit, a bright chord that climbs higher the rarer it is
  bigFind(S, t, rar = 3) { S.thump(t, { f0: 150, f1: 48, dur: 0.4, gain: 0.3 }); S.burst(t, { dur: 0.16, f: 2600, q: 0.8, gain: 0.12 }); [0, 4, 7, 12, 16, 19, 24].slice(0, 3 + rar).forEach((n, i) => { S.pluck(t + 0.03 + i * 0.065, { f: sfxNote(523, n), gain: 0.065, dur: 1.1 }); if (i > 1) S.pluck(t + 0.05 + i * 0.065, { f: sfxNote(1046, n), gain: 0.022, dur: 0.9 }); }); },
});
{
  const op = RunUI.open, dr = RunUI.draw, ke = RunUI.key, cl = RunUI.click, ho = RunUI.hover, mine = () => RunUI.mode === 'chest' && BigFind.on;
  // A Burning Elite and the rival can append bonus loot just after open(). Check the finished list
  // once before drawing. Keep the original list intact for the reward page and Continue.
  let pending = null;
  const reveal = ({ reward, drops, who, back }) => {
    const seen = new Set(), L = [];
    for (const item of reward.drops) {
      const I = ITEMS[item[0]];
      if (I && I.kind === 'relic' && !seen.has(I.gear)) { seen.add(I.gear); L.push(item); }
    }
    // RunSave normally writes on opening the reward. Cover the time inside a reveal and any late additions.
    if ((L.length || drops !== reward.drops) && Run.s && !Run.s.result && typeof RunSave !== 'undefined') {
      try { RunSave.write({ kind: 'reward', reward: JSON.parse(JSON.stringify(reward)) }); } catch (e) { /* the save before it stands */ }
    }
    if (!L.length) return;
    if (mine()) BigFind.L = L;
    else BigFind.start({ L, who, auto: true }, back);
  };
  RunUI.open = function (mode, ...A) {
    pending = null;
    if (mode !== 'chest') BigFind.on = false;
    const q = BigFind.next;
    if (q && (mode === 'reward' || mode === 'over')) {
      BigFind.next = null;
      const back = () => RunUI.open(mode, ...A);
      if (mode === 'reward' && this.reward && Array.isArray(this.reward.drops)) {
        const p = { reward: this.reward, drops: this.reward.drops, who: q.who, back };
        reveal(p);
        pending = p;
        if (mine()) return;
      } else if (q.L.length) {
        if (mode === 'over' && Run.s?.result === 'won') {
          const relics = q.L.filter(([id]) => ITEMS[id].kind === 'relic');
          return BigFind.start({ ...q, L: relics.length ? relics : q.L.slice(0, 1), auto: true }, back);
        }
        return BigFind.start(q, back);
      }
    }
    return op.call(this, mode, ...A);
  };
  RunUI.draw = function () {
    const p = pending; pending = null;
    if (p && p.reward === this.reward && p.drops !== this.reward.drops) reveal(p);
    if (mine() && BigFind.auto && BigFind.now() >= FIND.auto) BigFind.advance();
    if (mine()) return BigFind.draw();
    // a road event's gifts, once its talk is over
    const E = typeof RoadEv !== 'undefined' && this.mode === 'event' && RoadEv.phase === 'done' && RoadEv.out;
    if (E && E.items && !E.found) { E.found = true; const L = BigFind.worth(E.items, false); if (L.length) { BigFind.start({ L, who: '' }, () => { RunUI.open('event'); }); return BigFind.draw(); } }
    return dr.apply(this, arguments);
  };
  RunUI.key = function (code) { if (mine()) { if (ACT_KEYS.has(code) || code === 'Enter') BigFind.press(); return true; } return ke.apply(this, arguments); };
  RunUI.click = function (x, y, b) { if (mine()) { if (b !== 2) BigFind.press(); return; } return cl.apply(this, arguments); };
  if (ho) RunUI.hover = function () { if (mine()) return; return ho.apply(this, arguments); };
}
