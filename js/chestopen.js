'use strict';
// (2026-12-15) The treasure stop opens a chest. The user: "when you do a treasure node, it should tell you what you get, have
// an animation idk it doesnt say currently". It went straight to the boon list, the gold and items one small line over it.
//
// Now a chest comes first: it drops onto the road and lands, rattles twice with light leaking from under the lid, and the lid
// bursts open in a flash, rays and a fountain of sparks. Then what was inside rises out one at a time to a row above it, each
// with its picture and its name in big letters: the gold first (counting up), then each material, and a relic last, bigger,
// with its own rays. Space hurries it to the end; the next press goes on to the boon choice (the reward screen as before).
// Seen once per chest: the reward screen it leads to is what the run save keeps (js/runsave.js).

const CHEST = { land: 0.38, rattle: [[0.6, 0.78], [0.9, 1.1]], open: 1.2, first: 1.55, gap: 0.5, rise: 0.45 };

const Chest = {
  on: false, t0: 0, R: null, items: [], cued: {},
  now() { return UIA.now() - this.t0; },
  start(R) {
    this.R = R; this.on = true; this.cued = {}; this.lent = null;
    const opens = UIA.wipeCard && UIA.now() < uiWipeOpensAt() ? uiWipeOpensAt() : UIA.now();
    this.t0 = opens + 0.1 - (uiMotion() ? 0 : CHEST.open);          // (reduced motion: no drop and no rattle)
    // what came out: the gold, then the materials, a relic last
    const L = [], rel = id => /^relic_/.test(id);
    if (R.gold) L.push({ gold: R.gold });
    for (const [id, n] of (R.drops || []).slice().sort((a, b) => rel(a[0]) - rel(b[0]))) if (ITEMS[id]) L.push({ id, n, relic: rel(id) });
    this.items = L;
  },
  // (2026-12-15) the user: "taking a relic from the campfire should SHOW you what relic you get before going back to the map".
  // The run-start pick Borrow a relic (js/startpick.js): no chest, only the burst of light it opens with, and the relic rising
  // out of it with its picture, its name, what it does and who wears it. The next press goes to the map
  lend(id, who) {
    this.start({ gold: 0, drops: [['relic_' + id, 1]], title: 'BORROWED' });
    this.lent = { id, who }; this.t0 = UIA.now() + 0.1 - (CHEST.open - 0.15);
    RunUI.open('chest');
  },
  at(i) { return CHEST.first + i * CHEST.gap; },
  end() { return this.at(Math.max(0, this.items.length - 1)) + CHEST.rise + 0.3; },
  press() {
    const t = this.now(), E = this.end();
    if (t < -0.05) return;
    if (t < E) { if (!this.cued.open) { this.cued.open = true; Sfx.play('chest'); } for (const k in this.cue0) this.cued[k] = true; this.t0 = UIA.now() - E; return; }
    this.on = false; Sfx.play('ui'); RunUI.open(this.lent ? 'map' : 'reward');
  },
  // a sound on its beat (not when the beat was hurried past)
  cue0: {},
  cue(key, at, name) { this.cue0[key] = 1; const t = this.now(); if (t >= at && !this.cued[key]) { this.cued[key] = true; if (t - at < 0.3) Sfx.play(name); } },

  draw() {
    const g = UI.g, t = this.now(), cx = AW / 2, by = 296, C = CHEST;
    if (t < -0.05) return;
    titleSlab(this.lent ? 'BORROWED' : 'TREASURE', t + 0.4);
    // the chest's place: dropped in, a small bounce on landing, then two rattles
    let oy = 0, ox = 0;
    if (t < C.land) { const k = clamp(t / C.land, 0, 1); oy = -270 * (1 - k * k); }
    else if (t < C.land + 0.22) oy = -Math.round(5 * Math.sin(Math.PI * (t - C.land) / 0.22));
    const rat = C.rattle.find(([a, b]) => t >= a && t < b);
    if (rat) { ox = Math.round(Math.sin(t * 70) * 2); oy -= Math.sin(t * 55) > 0.4 ? 1 : 0; }
    const leak = t < C.rattle[0][0] ? 0 : t < C.open ? clamp((t - C.rattle[0][0]) / (C.open - C.rattle[0][0]), 0, 1) : 1;
    const lid = t < C.open ? (rat ? 0.5 : 0) : t < C.open + 0.07 ? 1 : 2;
    if (this.lent) this.cue('open', C.open, 'flare');
    else { this.cue('land', C.land, 'thud'); C.rattle.forEach(([a], i) => this.cue('rat' + i, a, 'uiMove')); this.cue('open', C.open, 'chest'); }
    // the floor's shadow (not for a lent relic: no chest)
    if (!this.lent) {
    g.save(); g.globalAlpha = 0.45 * clamp(1 + oy / 200, 0.2, 1); g.fillStyle = '#05020a'; g.fillRect(cx - 58, by + 1, 116, 4); g.fillRect(cx - 50, by + 5, 100, 2); g.restore();
    // dust where it lands
    if (t >= C.land && t < C.land + 0.6) {
      const u = t - C.land; g.save(); g.globalAlpha = 0.55 * (1 - u / 0.6);
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = cx + s * (52 + u * (40 + i * 12)), y = by - 1 - u * (8 + i * 3) + i % 2; g.fillStyle = i % 3 ? '#8a7868' : '#b8a690'; g.fillRect(Math.round(x), Math.round(y), 2, 1 + (i % 2)); }
      g.restore();
    }
    }
    const mouth = by - 48;
    // light from inside: rays fanning up, and a flash as the lid goes
    if (t >= C.open) {
      const u = t - C.open, a = Math.min(1, u / 0.15) * (0.75 + 0.25 * Math.sin(t * 3));
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const ang = -Math.PI / 2 + (i - 4) * 0.2 + Math.sin(t * 0.9 + i) * 0.03, len = 150 + (i % 3) * 40, w = 0.045 + (i % 2) * 0.02;
        g.fillStyle = `rgba(255,214,130,${0.07 * a})`; g.beginPath(); g.moveTo(cx, mouth);
        g.lineTo(cx + Math.cos(ang - w) * len, mouth + Math.sin(ang - w) * len); g.lineTo(cx + Math.cos(ang + w) * len, mouth + Math.sin(ang + w) * len); g.closePath(); g.fill();
      }
      // (2026-12-23: it was a flat disc) warm light out of the box: a burst as the lid goes, then a steady glow standing over it
      { const k = clamp(u / 0.5, 0, 1), R = 70 + 150 * easeOut(k), A = 0.34 + 0.66 * (1 - k), G = g.createRadialGradient(cx, mouth, 2, cx, mouth, R); G.addColorStop(0, `rgba(255,238,180,${0.85 * A})`); G.addColorStop(0.35, `rgba(255,180,80,${0.36 * A})`); G.addColorStop(1, 'rgba(160,70,20,0)'); g.fillStyle = G; g.fillRect(cx - R, mouth - R, R * 2, R * 2); }
      { const k = clamp(u / 0.12, 0, 1), S = g.createLinearGradient(0, mouth, 0, mouth - 210); S.addColorStop(0, `rgba(255,220,140,${0.3 * k * (u < 0.5 ? 1.5 - u : 1)})`); S.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = S; g.beginPath(); g.moveTo(cx - 44, mouth); g.lineTo(cx - 84, mouth - 210); g.lineTo(cx + 84, mouth - 210); g.lineTo(cx + 44, mouth); g.closePath(); g.fill(); }
      g.restore();
    }
    // the light leaking under the lid while it rattles
    if (leak > 0 && t < C.open) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,200,110,${0.18 * leak})`; g.beginPath(); g.ellipse(cx + ox, mouth + oy, 64, 12 + 10 * leak, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    if (!this.lent) chestBig(g, cx + ox, by + oy, lid, leak);
    // sparks thrown up as it opens
    if (t >= C.open) {
      const u = t - C.open, r = makeRng(4242);
      for (let i = 0; i < 46; i++) {
        const vx = (r() - 0.5) * 170, vy = -90 - r() * 170, life = 0.7 + r() * 0.8, d = r() * 0.12;
        const q = u - d; if (q < 0 || q > life) continue;
        const x = cx + (r() - 0.5) * 70 + vx * q, y = mouth + vy * q + 190 * q * q;
        g.globalAlpha = 1 - q / life; g.fillStyle = ['#fff2b0', '#ffd27a', '#ff9a3a'][i % 3]; g.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
      }
      g.globalAlpha = 1;
    }
    // and coins, which come down on the road and bounce
    if (t >= C.open && this.items.some(it => it.gold)) {
      const u = t - C.open, r = makeRng(77);
      for (let i = 0; i < 18; i++) {
        const vx = (r() < 0.5 ? -1 : 1) * (46 + r() * 110), vy = -120 - r() * 120, d = r() * 0.1, G0 = 420, y0 = mouth - 4, yf = by - 2 + r() * 14; let q = u - d; if (q < 0) continue;
        const T1 = (-vy + Math.sqrt(vy * vy + 2 * G0 * (yf - y0))) / G0, T2 = 0.26, T3 = 0.14; let x = cx + (r() - 0.5) * 60 + vx * Math.min(q, T1) + (q > T1 ? vx * 0.4 * Math.min(q - T1, T2 + T3) : 0), y = q < T1 ? y0 + vy * q + G0 / 2 * q * q : q < T1 + T2 ? yf - 13 * Math.sin((q - T1) / T2 * Math.PI) : q < T1 + T2 + T3 ? yf - 4 * Math.sin((q - T1 - T2) / T3 * Math.PI) : yf, air = q < T1 + T2 + T3, w = air ? 1 + Math.round(1.5 + 1.5 * Math.cos(q * 22 + i)) : 4;
        if (q >= T1 && !(this.rang || (this.rang = {}))[i] && i % 4 === 0) { this.rang[i] = true; if (q - T1 < 0.1) Sfx.play('coin'); }
        x = Math.round(x); y = Math.round(y); g.fillStyle = '#5a3c0c'; g.fillRect(x - (w >> 1) - 1, y - (air ? 3 : 1), w + 2, air ? 6 : 4); g.fillStyle = '#f4c44c'; g.fillRect(x - (w >> 1), y - (air ? 2 : 0), w, air ? 4 : 2); g.fillStyle = '#fff2b8'; g.fillRect(x - (w >> 1), y - (air ? 2 : 0), Math.max(1, w - 2), 1);
      }
    }
    // what was inside
    const n = this.items.length, gap = n > 3 ? 112 : 136, y0 = 118;
    this.items.forEach((it, i) => {
      const a = this.at(i), u = t - a; if (u < 0) return;
      this.cue('it' + i, a, it.gold ? 'coin' : it.relic ? 'flare' : 'ting');
      const k = clamp(u / C.rise, 0, 1), e = back(u, C.rise), tx = cx + (i - (n - 1) / 2) * gap;
      const x = cx + (tx - cx) * e, y = mouth - 6 + (y0 - mouth + 6) * e - Math.sin(Math.PI * k) * 24;
      chestItem(g, it, x, y, u, t);
      // its name and what it is, once it is up
      if (k > 0.75) {
        const f = clamp((k - 0.75) / 0.25, 0, 1); g.save(); g.globalAlpha = f;
        const amt = it.gold ? Math.round(it.gold * clamp((u - 0.1) / 0.5, 0, 1)) : 0;
        const name = it.gold ? '+' + amt + ' GOLD' : (ITEMS[it.id].name.replace(/^Relic: /, '') + (it.n > 1 ? ' x' + it.n : '')).toUpperCase();
        const col = it.gold ? '#ffd27a' : RARITY[ITEMS[it.id].rar] ? RARITY[ITEMS[it.id].rar].col : '#e8dcc8';
        let T = bigText(name, 2, col, { outline: '#140a08' }); if (T.tw > gap - 10) T = bigText(name, 1, col, { outline: '#140a08' });
        const gr = it.relic && GEAR[ITEMS[it.id].gear], sub = it.gold ? 'For the shops on the road' : gr && gr.text ? gr.text : itemFor(it.id).text || 'Material';          // (a relic: what it does)
        { const w = Math.max(T.tw, uiTextW(sub)) + 22, yt = y0 + (it.relic ? 44 : 34) - 5; slab(g, Math.round(tx - w / 2), yt, w, T.th + 24, 7, 'rgba(12,7,9,0.8)'); g.fillStyle = col; g.fillRect(Math.round(tx - w / 2 + 7), yt, w - 7, 1); }          // (its words on a dark slab: they lay on the fence and the lake)
        drawT(g, T, Math.round(tx - T.tw / 2), y0 + (it.relic ? 44 : 34));
        uiText(sub, tx, y0 + (it.relic ? 44 : 34) + T.th + 12, { color: it.relic ? '#ffd27a' : HY.body, align: 'center' });
        if (it.relic) uiText(this.lent ? 'RELIC' : 'EQUIP AT CAMP', tx, y0 - 40, { color: '#ffe08c', align: 'center', track: 2 });
        if (this.lent) uiText(KITS[this.lent.who].name + ' has it equipped.', tx, y0 + 44 + T.th + 30, { color: HY.dim, align: 'center' });
        g.restore();
      }
    });
    const done = t >= this.end();
    r2Foot(this.lent ? 'Lent for this run only.' : done ? (this.R.boons && this.R.boons.length ? 'Then choose a boon.' : 'Then on to the map.') : 'A chest by the road.', [['SPACE', done ? 'next' : 'skip']]);
  },
};

// one thing from the chest at (x, y), its centre. u: how long it has been out
function chestItem(g, it, x, y, u, t) {
  // a glow under it, and a relic's own rays
  g.save(); g.globalCompositeOperation = 'lighter';
  if (it.relic) for (let i = 0; i < 8; i++) { const ang = t * 0.6 + i * Math.PI / 4, w = 0.12; g.fillStyle = 'rgba(255,214,120,0.09)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang - w) * 62, y + Math.sin(ang - w) * 62); g.lineTo(x + Math.cos(ang + w) * 62, y + Math.sin(ang + w) * 62); g.closePath(); g.fill(); }
  g.fillStyle = `rgba(255,200,110,${0.16 + 0.05 * Math.sin(t * 4 + x)})`; g.beginPath(); g.arc(x, y, it.relic ? 36 : 26, 0, Math.PI * 2); g.fill();
  g.restore();
  const bob = Math.round(Math.sin(t * 2.4 + x * 0.05) * 1.5);
  if (it.gold) coinBig(g, Math.round(x), Math.round(y) + bob);
  else { const A = itemArt(it.id, true, it.relic ? 4 : 3); g.drawImage(A, Math.round(x - A.width / 2), Math.round(y - A.height / 2) + bob); }
  // a glint on arrival
  if (u < 0.3) { const k = u / 0.3, s = Math.round(4 + 10 * k); g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#fff6dc'; g.fillRect(Math.round(x - s), Math.round(y) - 1, s * 2, 2); g.fillRect(Math.round(x) - 1, Math.round(y - s), 2, s * 2); g.restore(); }
}

// the chest and the coins are drawn at their own size on a small sheet, then shown at twice that, crisp
const CHEST_SHEET = mk(64, 58), COIN_SHEET = mk(32, 28);
function chestBig(g, cx, by, lid, leak) {
  const [c, q] = CHEST_SHEET; q.clearRect(0, 0, 64, 58); chestPx(q, 32, 56, lid, leak);
  g.drawImage(c, Math.round(cx - 64), Math.round(by - 112), 128, 116);
}
function coinBig(g, cx, cy) { const [c, q] = COIN_SHEET; q.clearRect(0, 0, 32, 28); coinPx(q, 16, 13); g.drawImage(c, Math.round(cx - 32), Math.round(cy - 26), 64, 56); }
// three gold coins, two lying and one standing in front
function coinPx(g, cx, cy) {
  const disc = (x0, y0, r, ry) => { for (let y = -ry - 1; y <= ry + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const d = Math.hypot(x / (r + 0.5), y / (ry + 0.5)); if (d > 1.12) continue;
    g.fillStyle = d > 0.94 ? '#5a3c0c' : d > 0.72 ? (x + y < 0 ? '#ffdc6a' : '#c8962c') : x + y < -r * 0.5 ? '#fff2b8' : '#f4c44c'; g.fillRect(x0 + x, y0 + y, 1, 1); } };
  disc(cx - 7, cy + 6, 7, 3); disc(cx + 6, cy + 8, 7, 3);
  disc(cx, cy - 1, 9, 9);
  g.fillStyle = '#c8962c'; g.fillRect(cx - 1, cy - 5, 2, 9); g.fillStyle = '#fff2b8'; g.fillRect(cx - 4, cy - 6, 2, 1);
}

// the chest, standing on by, centred on cx. lid: 0 shut, 0.5 lifting a hair (rattling), 1 popped up, 2 standing open.
// leak: light from under the lid (0..1)
function chestPx(g, cx, by, lid, leak) {
  const B = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const OUT = '#1c0e08', L = Math.round(cx - 25), T = by - 24;
  const bands = [L + 8, L + 38];
  // open: the lid tipped back behind the box, its dark inside towards us, narrower at the top (it leans away)
  if (lid === 2) {
    const top = T - 19;
    for (let j = 0; j < 19; j++) { const k = Math.round((18 - j) * 0.22); B(L - 2 + k, top + j, 54 - 2 * k, 1, OUT); }
    for (let j = 1; j < 19; j++) { const k = Math.round((18 - j) * 0.22); B(L - 1 + k, top + j, 52 - 2 * k, 1, j < 3 ? '#c88a4e' : '#a8693a'); B(L + 2 + k, top + j + 1, 46 - 2 * k, 1, j < 4 ? '#1e0e06' : j < 10 ? '#2c160a' : '#3c200e'); }
    for (const bx of bands) { const k = 2; B(bx + (bx < cx ? k : -k), top + 2, 3, 17, '#6a4812'); B(bx + (bx < cx ? k : -k), top + 2, 1, 17, '#a07a28'); }
  }
  // the box
  B(L - 1, T - 1, 52, 26, OUT); B(L, T, 50, 24, '#8a5028');
  B(L, T, 50, 2, '#b8783e'); B(L, T, 2, 24, '#a8693a'); B(L + 48, T, 2, 24, '#6a3c1e'); B(L, by - 3, 50, 3, '#54301a');
  B(L + 2, T + 9, 46, 1, '#6a3c1e'); B(L + 2, T + 16, 46, 1, '#6a3c1e');
  for (const bx of bands) { B(bx, T, 4, 24, '#c08828'); B(bx, T, 1, 24, '#ffd46a'); B(bx + 3, T, 1, 24, '#7a5014'); B(bx + 1, T + 3, 2, 2, '#fff0b0'); B(bx + 1, T + 19, 2, 2, '#fff0b0'); }
  if (lid === 2) {
    // the open mouth: dark inside, and gold heaped up past the rim, lit from within
    B(L + 1, T - 1, 48, 4, '#24120a');
    const heap = [3, 4, 5, 5, 6, 6, 7, 7, 7, 6, 6, 5, 5, 4, 3];
    for (let i = 0; i < 46; i++) { const h = heap[Math.floor(i / 46 * heap.length)] - (i % 3 === 0 ? 1 : 0); B(L + 2 + i, T + 1 - h, 1, h + 1, i % 4 === 1 ? '#ffe08a' : i % 5 === 3 ? '#c8962c' : '#f4c44c'); B(L + 2 + i, T + 1 - h, 1, 1, i % 2 ? '#fff2b8' : '#ffdc6a'); }
    for (const [x, y] of [[12, -6], [22, -7], [31, -5], [39, -4]]) { B(L + x, T + y, 1, 1, '#ffffff'); B(L + x - 1, T + y + 1, 3, 1, '#fff2b8'); }
  }
  // the lock plate
  if (lid !== 2) { B(cx - 5, T - 2, 10, 12, OUT); B(cx - 4, T - 1, 8, 10, '#e0a030'); B(cx - 4, T - 1, 8, 1, '#fff0b0'); B(cx - 4, T - 1, 1, 10, '#ffe08a'); B(cx - 1, T + 3, 2, 3, '#3a1e0a'); B(cx, T + 6, 1, 1, '#3a1e0a'); }
  else { B(cx - 4, T + 1, 8, 8, '#e0a030'); B(cx - 4, T + 1, 8, 1, '#fff0b0'); B(cx - 1, T + 4, 2, 3, '#3a1e0a'); }
  if (lid === 2) return;
  // the lid, shut or lifting: rounded on top
  const lift = lid === 1 ? 6 : lid === 0.5 ? 1 : 0, Lt = T - 15 - lift;
  if (lift) { B(L, T - lift - 1, 50, lift + 1, '#fff2b0'); B(L + 2, T - 1, 46, 1, '#ffc84a'); }
  const inset = j => [5, 3, 2, 1][j] || 0;
  for (let j = -1; j <= 15; j++) { const k = inset(clamp(j, 0, 15)); B(L - 2 + k, Lt + j, 54 - 2 * k, 1, OUT); }
  for (let j = 0; j < 14; j++) { const k = inset(j); B(L - 1 + k, Lt + j, 52 - 2 * k, 1, j < 2 ? '#e0a468' : j < 5 ? '#b8783e' : j > 11 ? '#7a4522' : '#a8693a'); }
  for (const bx of bands) { B(bx, Lt + 1, 4, 13, '#e0a030'); B(bx, Lt + 1, 1, 13, '#ffe08a'); B(bx + 3, Lt + 1, 1, 13, '#8a6018'); }
  B(L - 1, Lt + 13, 52, 1, '#54301a');
  if (leak > 0) { g.save(); g.globalAlpha = leak; B(L + 1, T - 1, 48, 1, '#ffe7a0'); g.restore(); }
}

// the run's screens: a treasure's reward opens on the chest first
{
  const open0 = RunUI.open;
  RunUI.open = function (mode, ...A) {
    const R = this.reward;
    if (mode === 'reward' && R && R.title === 'TREASURE' && !R.opened && ((R.drops && R.drops.length) || R.gold)) { R.opened = true; Chest.start(R); return open0.call(this, 'chest', ...A); }
    if (mode !== 'chest') Chest.on = false;
    return open0.call(this, mode, ...A);
  };
  const draw0 = RunUI.draw, key0 = RunUI.key, click0 = RunUI.click, hover0 = RunUI.hover;
  RunUI.draw = function (t) { if (this.mode === 'chest' && Chest.on) return Chest.draw(); return draw0.apply(this, arguments); };
  RunUI.key = function (code) { if (this.mode === 'chest' && Chest.on) { if (ACT_KEYS.has(code) || code === 'Enter') Chest.press(); return true; } return key0.apply(this, arguments); };
  RunUI.click = function (x, y, button) { if (this.mode === 'chest' && Chest.on) { if (button !== 2) Chest.press(); return; } return click0.apply(this, arguments); };
  if (hover0) RunUI.hover = function () { if (this.mode === 'chest' && Chest.on) return; return hover0.apply(this, arguments); };
}
