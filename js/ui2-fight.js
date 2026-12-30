'use strict';
// (plan 40) the new interface is on: main.js asks this before drawing a part the new one replaces
var UI2 = true;
// Plan 40: the new interface for the fight screens (docs/ui-kit.md). Built on js/uikit.js.

// ---------------------------------------------------------------- press cues (the timing rule: drawing only)
// Every cue here is drawn at times its caller decides (qteDraw, the party's own key layers, the blow ring). Nothing
// here keeps a clock. Where a cue lights for "now", that is the judge's own clean window (pressWin, engine.js).

// is t inside the clean window of blow b? (for the cue's flash)
function cueNow(a, b, t) { const F = App.F; if (!F || !b || b.grade) return false; return Math.abs(b.L - t) <= pressWin(F, a, b).clean; }

// the letter a key shows
function cueLetter(k) {
  if (!k) return '';
  if (SPELL_KEYS.includes(k)) return typeof keyLabel === 'function' ? keyLabel(k) : k.toUpperCase();
  return typeof keyLabel === 'function' ? keyLabel(k === 'hold' || k === 'guard' || k === 'release' ? 'act' : k) : k.toUpperCase();
}

// A key: a tilted coal slab, its letter large. o: { letter, grade, now, next, pd (time since pressed), deck }
function cueKey(x, y, S, o) {
  plateSeen(x, y, S);          // (2026-12-15: the party's plates fade from over any key, ui2-fight.js plateBusy)
  const g = UI.g, w = S + 3, h = S, lean = 4, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  const gr = o.grade, ok = gr === 'clean' || gr === 'good';
  const face = gr && o.pd < 0.05 ? (ok ? '#ffffff' : '#ff6a5a') : gr ? (gr === 'clean' ? HOT[1] : ok ? CREAM : '#3a3236') : o.pd < 0.06 ? '#ffffff' : o.now ? CREAM : o.deck ? '#141011' : COAL[0];
  slab(g, x0 + 2, y0 + 2, w, h, lean, HOT[4]);
  slab(g, x0 - 1, y0 - 1, w + 2, h + 2, lean, gr || o.now ? INK : o.next ? CREAM : '#5a4a46');
  slab(g, x0, y0, w, h, lean, face);
  if (!gr && !o.now) { g.fillStyle = o.next ? HOT[3] : '#2a1c1a'; g.fillRect(x0 + 1, y0 + h - 2, w - 2, 2); }
  const L = cueLetter(o.letter), dark = gr || o.now || o.pd < 0.06;
  if (L) {
    if (L.length === 1) txt(g, L, x + 2, y0 + Math.round((h - 10) / 2) - 1, 1, dark ? INK : o.deck ? '#8a7a70' : CREAM, { align: 'center', outline: dark ? null : INK });
    else small(g, L, x + 2, y0 + Math.round(h / 2) + 3, { color: dark ? INK : CREAM, align: 'center' });
  }
  // judged out of time: a red cross over it; in time: a white cut slash runs across as it lands
  if (gr && !ok) for (let k = 2; k < h - 2; k++) { g.fillStyle = '#c02a30'; g.fillRect(x0 + 2 + k, y0 + k, 1, 1); g.fillRect(x0 + w - 3 - k + 2, y0 + k, 1, 1); }
  if (gr && ok && o.pd < 0.2) { const e = o.pd / 0.2; g.fillStyle = '#ffffff'; for (let i = -6; i < w + 6; i++) { if ((i + 6) / (w + 12) > e * 1.6) break; g.fillRect(x0 + i, Math.round(y0 + h - (i + 6) * (h / (w + 12)) - 1), 2, 1); } }
}

// the two blades closing on a key: off = how far each still is from the key's edge (0 at its moment)
function cueBlades(x, y, S, off, o) {
  const g = UI.g, w = S + 3, h = S + 6, x0 = Math.round(x - w / 2), y0 = Math.round(y - S / 2) - 3;
  const col = o.now ? HOT[0] : o.next ? HOT[2] : o.deck ? '#4a2416' : HOT[3];
  const L = x0 - 2 - off - 4, Rr = x0 + w + 2 + off;
  for (const bx of [L, Rr]) { slab(g, bx - 1, y0 - 1, 6, h + 2, 4, INK); slab(g, bx, y0, 4, h, 4, col); }
  if (o.next && !o.deck) { g.fillStyle = HOT[0]; g.fillRect(L + 3, y0 + 1, 1, h - 2); g.fillRect(Rr + 1, y0 + 1, 1, h - 2); }
}

// (2026-12-13, the user: "i also want the mage qte to be more clear, its a bit cluddered with where the telegraphs are",
// then, of a bar rising to each key: "make the telegraph different") The mage's cue: one ball of her magic, in the spell's
// element, drops onto the first key and hops along the row, landing on each key at that key's moment. It is the only thing
// that moves, so there is one thing to watch, and a higher hop is a longer wait. (The blades above, two to a key, hid behind
// the neighbouring keys.) L: the keys' moments. at: each key's middle. lead: how long the first drop takes.
const HOP_FIRE = ['#3a0c10', '#b0402c', '#ff8a5a', '#ffd8a0', '#ffffff'];
// (2026-12-13, the user, after playing: "the timing on the new mage and ulti qtes feel a little off") One path for every shape
// that goes along the keys (hers, the hero's ember, the duelist's mask, the healer's sun). It is ON the key at the key's
// moment and rests there CUE_REST, so the moment can be seen, then hops on. h: how far it is off the key (0: touching).
// CUE_AHEAD: what moves is drawn a frame early, the time a drawn frame takes to reach the screen. tools/keytiming.js checks it.
const CUE_AHEAD = 1 / 60, CUE_REST = 0.06;
function keyPath(t, L, at, lead) {
  const n = L.length;
  if (t < L[0]) { const p = (t - L[0] + lead) / lead; return p < 0 ? null : { x: at[0].x - 24 * (1 - p), k: 0, h: 38 * (1 - p * p), p }; }
  for (let k = 0; k < n; k++) if (k === n - 1 || t < L[k + 1]) {
    const w = k === n - 1 ? 9 : L[k + 1] - L[k], r = Math.min(CUE_REST, w * 0.2), d = t - L[k];
    if (d < r) return { x: at[k].x, k, h: 0, p: 0, land: d };
    if (k === n - 1) { const o = (d - r) / 0.16; return o > 1 ? null : { x: at[k].x + 4 * o, k, h: 12 * o, land: d, out: o }; }          // (the last one: up, and it is gone)
    const p = (d - r) / (w - r); return { x: lerp(at[k].x, at[k + 1].x, p), k, h: 4 * clamp(w * 62, 16, 28) * p * (1 - p), p, land: d };
  }
}
function hopAt(t, L, at, S, lead) {
  const b = keyPath(t, L, at, lead); if (!b) return null;
  b.y = at[b.k].y - Math.round(S / 2) - 4 - b.h; return b;
}
// (2026-12-13, the user: "can we stylize each of hers that way?") What hops is the spell's own: the same hops and the same
// press on every spell, but its own small shape, tail and landing. The ultimate's changes with the element of each key.
const HOP_LOOK = { wispBolts: 'wisp', frostLance: 'shard', hailbloom: 'flake', mend: 'drop', riptide: 'fish', stoneWard: 'stone', tailwind: 'leaf', stormLattice: 'spark', chainSpark: 'bolt', fireLark: 'lark' };
const HOP_EL = { frost: 'flake', storm: 'spark', water: 'drop', earth: 'stone', wind: 'leaf', fire: 'lark' };
// a small shape drawn a pixel at a time, then edged in ink all round, so it reads on any ground
function hopPix(g, X, Y, paint) {
  const M = new Map(), put = (x, y, c) => M.set((Math.round(y) + 40) * 100 + Math.round(x) + 40, c);
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let k = 0; k <= n; k++) put(lerp(x0, x1, k / n), lerp(y0, y1, k / n), c); };
  paint(put, line);
  g.fillStyle = INK; for (const k of M.keys()) for (const d of [-1, 1, -100, 100]) if (!M.has(k + d)) g.fillRect(X + (k + d) % 100 - 40, Y + Math.floor((k + d) / 100) - 40, 1, 1);
  for (const [k, c] of M) { g.fillStyle = c; g.fillRect(X + k % 100 - 40, Y + Math.floor(k / 100) - 40, 1, 1); }
}
// every pixel within r of the middle for which f(u, v) gives a colour: u runs along the way it faces (a), v across it
function hopTurned(put, r, a, f) { const c = Math.cos(a), s = Math.sin(a); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = f(x * c + y * s, y * c - x * s); if (q) put(x, y, q); } }
// the shapes. T: the element's colours; a: the way it is going; t: the clock; b: hopAt (p: how far through this hop)
const HOP_DRAW = {
  // a little cold flame with two eyes, its tip streaming behind it
  wisp(put, line, T, a, t) {
    hopTurned(put, 8, a, (u, v) => { const w = u > 0 ? Math.sqrt(Math.max(0, 16 - u * u)) : 3.9 * (1 + u / 8) + Math.sin(t * 22 + u) * 0.35; return u > -8 && Math.abs(v) <= w ? (u < -4 ? T[1] : Math.abs(v) < w - 1.6 && u > -2 ? T[3] : T[2]) : 0; });
    for (const x of [-2, 2]) for (const y of [-1, 0]) put(x, y, INK);
    for (const x of [-3, 3]) put(x, 1, '#ff9ab8');
  },
  // a splinter of ice, point first, lit along one side
  shard(put, line, T, a) { hopTurned(put, 8, a, (u, v) => { const w = u > 1 ? 2.9 * (1 - (u - 1) / 7) : 2.9 * (1 + (u - 1) / 6.5); return w > 0.2 && Math.abs(v) <= w ? (u > 5 || Math.abs(v) < 0.6 ? '#ffffff' : v < 0 ? T[3] : T[2]) : 0; }); },
  // a snowflake, turning
  flake(put, line, T, a, t) {
    for (let k = 0; k < 6; k++) { const an = t * 2 + k * Math.PI / 3, c = Math.cos(an), s = Math.sin(an); line(0, 0, c * 5.5, s * 5.5, T[3]); for (const d of [-0.42, 0.42]) put(Math.cos(an + d) * 5, Math.sin(an + d) * 5, T[2]); put(c * 6.4, s * 6.4, '#ffffff'); }
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) put(x, y, '#ffffff');
  },
  // a drop of water, round in front, drawn out behind
  drop(put, line, T, a) { hopTurned(put, 8, a, (u, v) => { const w = u > 0 ? Math.sqrt(Math.max(0, 15 - u * u)) : 3.9 * Math.pow(Math.max(0, 1 + u / 8), 1.3); return w > 0.3 && Math.abs(v) <= w ? (v < -1 && u > -1 ? T[3] : v > 1.6 ? T[1] : T[2]) : 0; }); put(-1, -2, '#ffffff'); put(0, -2, '#ffffff'); put(-1, -1, '#ffffff'); },
  // a small fish of water, leaping
  fish(put, line, T, a, t) {
    const wag = Math.sin(t * 26) * 0.9;
    hopTurned(put, 9, a, (u, v) => {
      if (u > -4 && u <= 6) { const w = 3.2 * Math.sqrt(Math.max(0, 1 - ((u - 1) / 5.2) * ((u - 1) / 5.2))); if (Math.abs(v) <= w) return v > 0.8 ? T[3] : v < -1.6 ? T[1] : T[2]; if (u > -1 && u < 2 && v < 0 && v > -w - 2 + Math.abs(u - 0.5)) return T[1]; }
      return u <= -3 && u > -8 && Math.abs(v - wag * (-u - 3) / 4) <= (-u - 2.4) * 0.8 && Math.abs(v - wag) > (-u - 5) * 0.6 ? T[1] : 0;
    });
    const e = [Math.cos(a) * 4 + Math.sin(a), Math.sin(a) * 4 - Math.cos(a)]; put(e[0], e[1], '#ffffff');
  },
  // a block of stone with a rune cut in it, tumbling a quarter turn each hop
  stone(put, line, T, a, t, b) {
    const r = (b.p || 0) * Math.PI / 2;
    hopTurned(put, 8, r, (u, v) => { if (Math.abs(u) > 4.6 || Math.abs(v) > 4.6) return 0; const d = Math.abs(u) + Math.abs(v); if (d > 1.4 && d < 3.1) return MFX.light[2]; return v < -3.2 || u < -3.4 ? T[4] : v > 3 || u > 3.4 ? T[1] : T[2]; });
  },
  // a leaf on the wind, tipping from side to side as it goes
  leaf(put, line, T, a, t) { hopTurned(put, 8, a * 0.5 + Math.sin(t * 9) * 0.55, (u, v) => { const w = 3.4 * (1 - (u / 7) * (u / 7)); return u > -9 && u < -6 && Math.abs(v) < 0.6 ? T[1] : Math.abs(u) < 7 && Math.abs(v) <= w ? (Math.abs(v) < 0.6 ? T[1] : v < 0 ? T[3] : T[2]) : 0; }); },
  // a ball of static: a white heart, with short bolts jumping off it
  spark(put, line, T, a, t) {
    const f = Math.floor(t * 18);
    for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + hash2(f, k, 61) * 1.4, r = 4.5 + hash2(f, k, 62) * 2.5, m = an + (hash2(f, k, 63) - 0.5) * 1.3; line(0, 0, Math.cos(m) * 3.4, Math.sin(m) * 3.4, T[3]); line(Math.cos(m) * 3.4, Math.sin(m) * 3.4, Math.cos(an) * r, Math.sin(an) * r, T[2]); }
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y < 6) put(x, y, x * x + y * y < 3 ? '#ffffff' : T[3]);
  },
  // a bolt of lightning, the way it is drawn on a sign, point first
  bolt(put, line, T, a) {
    const P = [[9, -1], [-1.5, 3.6], [-0.5, 0.8], [-9, 1.6], [1.5, -3.6], [0.5, -0.8]];
    const inside = (x, y) => { let r = false; for (let i = 0, j = 5; i < 6; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
    hopTurned(put, 10, a, (u, v) => (inside(u, v) ? (inside(u, v - 1) && inside(u, v + 1) ? '#ffffff' : v > 0 ? T[2] : T[3]) : 0));
  },
  // a small bird of flame, wings beating, its tail a lick of fire
  lark(put, line, T, a, t) {
    const up = Math.sin(t * 30), tl = Math.sin(a) * 2.5;
    line(-8, -tl * 1.2, -3, 0, T[1]); line(-7, 1 - tl, -3, 1, T[2]);
    for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) if (x * x / 11 + y * y / 5 <= 1) put(x, y, y < 0 ? T[2] : T[3]);
    for (let y = -1; y <= 1; y++) for (let x = 3; x <= 5; x++) if ((x - 4) * (x - 4) + y * y < 2.2) put(x, y - 2, T[2]);
    put(6, -2, '#ffe08c'); put(4, -2, INK);
    for (let k = 0; k < 5; k++) { const y = -1 - up * (5 - k * 0.3); line(-2 + k * 0.6 - 1, -1, -3 + k * 0.5, y, k < 2 ? T[1] : k < 4 ? T[2] : T[3]); }
  },
};
// how it lands on a key: d seconds after, on the middle of the key's top edge (x, y); w: half the key's width. Over in a moment
// and always above or beside the letter, never on it
const HOP_LAND = 0.26;
function hopLand(g, look, T, x, y, w, d, seed) {
  const e = d / HOP_LAND, q = easeOut(e), px = (a, b, c, s = 1) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), s, s); };
  g.save(); g.globalAlpha = e < 0.5 ? 1 : 2 - e * 2;
  if (look === 'shard') for (let k = -3; k <= 3; k++) {          // ice stands up along the key's edge
    const h = Math.round((k % 2 ? 5 : 9 - Math.abs(k)) * Math.min(1, e * 5)), bx = Math.round(x + k * w / 3.4);
    for (let j = 0; j < h; j++) { const ww = j < h * 0.5 ? 1 : 0; g.fillStyle = T[2]; g.fillRect(bx - ww + Math.round(k * j * 0.12), y - 1 - j, 1 + ww * 2, 1); g.fillStyle = j > h - 3 ? '#ffffff' : T[3]; g.fillRect(bx + Math.round(k * j * 0.12), y - 1 - j, 1, 1); }
  } else if (look === 'flake') for (let k = 0; k < 5; k++) {          // a flower of ice opens over it
    const an = -Math.PI * (0.1 + 0.2 * k), r = 4 + 7 * q; for (let j = 2; j < r; j++) px(x + Math.cos(an) * j * 1.3, y - 1 + Math.sin(an) * j, j > r - 2 ? '#ffffff' : j % 3 ? T[3] : T[2], j > r * 0.35 && j < r * 0.75 ? 2 : 1);
  } else if (look === 'drop' || look === 'fish') {          // a splash: a crown of drops, and a ripple along the edge
    const n = look === 'fish' ? 9 : 7; for (let k = 0; k < n; k++) { const s = (k - (n - 1) / 2) / ((n - 1) / 2), up = 70 - 24 * Math.abs(s); px(x + s * (4 + 46 * d * 2), y - 2 - up * d + 260 * d * d, k % 2 ? T[3] : T[2], e < 0.6 ? 2 : 1); }
    g.fillStyle = T[3]; const r = Math.round(w * q); g.fillRect(Math.round(x - r), y - 2, 3, 1); g.fillRect(Math.round(x + r) - 3, y - 2, 3, 1);
  } else if (look === 'stone') {          // a thud: dust rolls out both ways, chips jump
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const r = 3 - k * 0.7 - e, cx = Math.round(x + s * (5 + (w - 1 + k * 4) * q)), cy = y - 2 - k % 2; g.fillStyle = k ? T[3] : T[2]; for (let j = -2; j <= 2; j++) { const ww = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); if (Math.abs(j) <= r) g.fillRect(cx - ww, cy + j, ww * 2 + 1, 1); } }
    for (let k = 0; k < 4; k++) px(x + (k - 1.5) * (5 + 60 * d), y - 3 - 60 * d + 300 * d * d, T[k % 2 ? 4 : 1], 2);
  } else if (look === 'leaf') for (let k = 0; k < 22; k++) {          // a curl of wind unwinds from it
    const u = k / 22, an = Math.PI + u * 4.4 + q * 2.6, r = 3 + (w + 2) * u * (0.4 + 0.6 * q); px(x + Math.cos(an) * r * 1.2, y - 4 + Math.sin(an) * r * 0.42, u > 0.75 ? '#ffffff' : u > 0.35 ? T[3] : T[2], u > 0.5 ? 2 : 1);
  } else if (look === 'spark' || look === 'bolt') {          // it earths: crooked bolts run out along the edge and down the sides
    const f = Math.floor(d * 30); for (const s of [-1, 1]) { let ax = x, ay = y - 1; for (let k = 1; k <= 5; k++) { const bx = x + s * k * (w + 2) / 4 * Math.min(1, 0.45 + e * 2.2), by = y - 1 + (k > 4 && e > 0.25 ? 7 : (hash2(f, k * s + 9, seed) - 0.6) * 7), n = 6; for (let j = 0; j <= n; j++) px(lerp(ax, bx, j / n), lerp(ay, by, j / n), k < 3 ? '#ffffff' : T[3], k < 3 && look === 'bolt' ? 2 : 1); ax = bx; ay = by; } }
  } else if (look === 'lark') for (let k = -w; k <= w; k++) {          // fire runs along the edge in one sheet
    const h = (9 - Math.abs(k) * 0.35) * (0.55 + 0.45 * Math.sin(k * 0.9 + d * 34)) * Math.sin(Math.PI * Math.min(1, e * 0.9 + 0.1)) + 1; for (let j = 0; j < h; j++) px(x + k, y - 1 - j, j < h * 0.3 ? T[4] : j < h * 0.6 ? T[3] : j < h - 1 ? T[2] : T[1]);
  } else for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + 0.4, r = 4 + 12 * q; px(x + Math.cos(an) * r, y - 3 + Math.sin(an) * r * 0.45, k % 2 ? T[3] : T[2], e < 0.5 ? 2 : 1); }          // (wisp) a ring of dew
  g.restore();
}
// el: its element; look: its shape; B: the blows of the row (Storm Lattice strings its net along the keys that were in time)
function cueHop(t, L, at, S, lead, el, look, B) {
  t += CUE_AHEAD;
  const g = UI.g, T = el === 'fire' ? HOP_FIRE : look === 'wisp' ? MFX.wisp : mfxTones(el), edge = k => at[k].y - Math.round(S / 2) - 1;
  if (look === 'spark' && B) for (let k = 1; k < B.length; k++) if ([B[k - 1], B[k]].every(q => q.grade === 'clean' || q.grade === 'good')) {
    const f = Math.floor(t * 14); let ax = at[k - 1].x, ay = edge(k - 1);
    for (let j = 1; j <= 6; j++) { const bx = lerp(at[k - 1].x, at[k].x, j / 6), by = edge(k) - (j < 6 ? 2 + hash2(f, j + k * 9, 71) * 4 : 0); for (let i = 0; i <= 5; i++) { g.fillStyle = i % 5 ? T[2] : T[3]; g.fillRect(Math.round(lerp(ax, bx, i / 5)), Math.round(lerp(ay, by, i / 5)), 1, 1); } ax = bx; ay = by; }
  }
  for (let k = 0; k < L.length; k++) { const d = t - L[k]; if (d >= 0 && d < HOP_LAND) { const E = B && B[k] && B[k].def.el, K = E && HOP_EL[E]; hopLand(g, K || look, K ? mfxTones(E) : T, at[k].x, edge(k), Math.round(S / 2) + 1, d, k); } }
  if (B) B.forEach((q, k) => { if (q.grade && q.grade !== 'clean' && q.grade !== 'good' && q.at != null) { const K = q.def.el && HOP_EL[q.def.el]; hopMiss(K || look, at[k].x, edge(k), t - q.at, t); } });
  const b = hopAt(t, L, at, S, lead); if (!b) return;
  const b0 = hopAt(t - 0.012, L, at, S, lead) || b, ang = b === b0 || b.land < CUE_REST * 0.9 ? 1.1 : Math.atan2(b.y - b0.y, b.x - b0.x), X = Math.round(b.x), Y = Math.round(b.y) - 2, al = 1 - (b.out || 0);
  g.save();
  // its tail: the way it came. Lightning's is crooked, the leaf's curls, the stone drops grit; the rest is one tapering streak
  if (look !== 'stone') for (let k = 12; k > 2; k--) {
    const q = hopAt(t - k * 0.009, L, at, S, lead); if (!q) continue;
    const z = look === 'bolt' || look === 'spark', off = z ? (hash2(k >> 1, Math.floor(t * 20), 5) - 0.5) * 6 : look === 'leaf' ? Math.sin(k * 0.8 + t * 12) * 3 : 0, r = z ? 1 : k > 8 ? 1 : 3;
    g.globalAlpha = (1 - k / 13) * 0.8 * al; g.fillStyle = z ? T[3] : k > 6 ? T[1] : T[2]; g.fillRect(Math.round(q.x - r / 2 - Math.sin(ang) * off), Math.round(q.y - 2 - r / 2 + Math.cos(ang) * off), r, r);
  } else for (let k = 1; k < 4; k++) { const q = hopAt(t - k * 0.04, L, at, S, lead); if (q) { g.globalAlpha = (1 - k / 5) * al; g.fillStyle = T[k % 2 ? 3 : 2]; g.fillRect(Math.round(q.x), Math.round(q.y + k * 2), 2, 2); } }
  g.globalAlpha = al;
  hopPix(g, X, Y, (put, line) => (HOP_DRAW[look] || HOP_DRAW.wisp)(put, line, T, ang, t, b));
  g.restore();
}

// ---------------------------------------------------------------- the archer's, healer's and duelist's presses, a look a move
// (2026-12-13, the user, of the mage's hoppers: "yeah amazing and future moves will have that given to it. can i see the
// healer archer and duelist ones now") Each keeps their own way of pressing and its timing; every move of theirs has its own
// shape in it. The archer: what she shoots rides the fill and fits into its own outline on the notch. The healer: each song
// has its own notes. The duelist: each move has its own blade, and its own cut where it lands. A new move needs a line here.
const PRESS_COL = { w: '#ffffff', c: '#f4ecdc', y: '#ffe08c', o: '#ffb040', r: '#e8503a', R: '#8a1a22', n: '#9a6238', N: '#5a3420', e: '#dcb070', E: '#a87838', g: '#9ae06a', G: '#4e9a30',
  i: '#dffaff', I: '#7ce0e8', t: '#2a9aa8', s: '#d4d8e4', S: '#8088a4', k: '#3c4054', p: '#e2ccff', P: '#a060ff', Q: '#5a2cb0', u: '#e89a5c', U: '#a0552a', h: '#ffd8e0', H: '#ff8aa6' };
const PRESS_ART = {
  arrow: 'gG........../.gG.....GG../..gG....GgG./nnnnnnnnGggw/..gG....GgG./.gG.....GG../gG..........',
  nail: 'Ss........./SSk......../Sssssss..../Sssssssssww/SSSSSSS..../SSk......../Ss.........',
  gale: '.....ggg.../....g...g../........g../wwwwwwwg.../.........../gggggggggg./..........g/.......g..g/........gg.',
  heart: '.HHH.HHH./HhhHHHHHr/HhHHHHHHr/HHHHHHHHr/.HHHHHHr./..HHHHr../...HHr.../....r....',
  rain: '....g..../...gsg.../.g..s..g./gsg.s.gsg/.s..s..s./.s..s..s./.s.GwG.s./GwG.w.GwG/.w.....w.',
  eye: '....GGG..../..GGcccGG../.GccgggccG./GccggkggccG/GccgkwkgccG/.GccgggccG./..GGcccGG../....GGG....',
  tusk: 'nc........./ncc......../nccc......./nnccccc..../.nccccccccw/..nnccccc../....nnn....',
  wing: '......PPP../....PPPPPP./..PPPpPPPQ./.PPPpPPpPQ./PPPpPPpPPQ./PPpPPpPPpQp/PpPQ.pPQ.pp/pQ...p....p/p....p.....',
  stone: '..eeeee../.eeeeeEE./eeeEeeEEN/eeEEeEEEN/eeeeEEENN/.EEEENNN./..NNNNN..',
  shell: '...IiI.../.IiIiIiI./IiIiIiIiI/IiIiIiIiI/.IiIiIiI./..tIiIt../...tit.../..ttttt..',
  star: '....y..../....y..../...yyy.../yyyywyyyy/.yywwwyo./..ywwwo../..yyyoo../.yyo.oyo./.o.....o.',
  spear: '........G..../........ggG../ssssssssgggGw/SSSSSSSSgggG./........ggG../........G....',
  hawk: '.nn......../..nnn....../..nnnn.nn../NNnnnnnnkno/.Nnnnnnnnn./..ccnnnn.../...cccc..../.....c.....',
  dart: 'g..g....../.gG.gG..../..gG.gwww./...ssssssw/..gG.gwww./.gG.gG..../g..g......',
  harpoon: '........s../.E......ss./E.E.....sss/..EsssssssS/E.E.....SSS/.E......SS./........S..',
  drill: 'ss......../SSss....../ssSSss..../SSssSSss../ssSSssSSsw/SSssSSss../ssSSss..../SSss....../ss........',
  ball: '..ccccc../.cccccrc./ccrccccrc/crccccccr/ccrccccrS/.cccccrS./..cccSS..',
  mist: '...www...../..wwwwsww../.wwwwwsswww/wwwwsswwwws/swwwwwwwwss/.ssSsssSss./..s.s..s.../.s..s..s...',
  deer: 'I..I.I..I/I.II.II.I/.II...II./..II.II../.IIiiiII./..ikiki../..iiiii../...iii.../...iki...',
  crystal: '....w..../...wiI.../...wiI.../I..wiI..t/wI.wiI.It/wiIwiIIIt/.wiwiIIt./..wwiIt../...wIt...',
  bola: 'E......ss../.E....swsS./..E..sssssS/...EEsssssS/..E..sssssS/.E....sSSS./E......SS..',
  bell: '....y..../...yyo.../..ywyyo../..ywyyo../..ywyyo../.yywyyoo./yyyyyyyoo/........./....o....',
  lantern: '...EEE.../..E...E../...EEE.../..eeeee../.EyywyyE./.EywwwyE./.EywwwyE./.EyywyyE./..eeeee../...EEE...',
  glass: 'EeeeeeE/.iyyyi./.iyyyi./..iyi../...y.../..i.i../.i.y.i./.iyyyi./EeeeeeE',
  thunder: '...sss...../.sssssss.../sssssssssS./SSSSSSSSSSS/....yyw..../...yyw...../..wwyy...../....yw...../...yw....../...y.......',
  flame: '....r....../.r.roo...../rrooyyoo.../rooyywwyyo./rrooyyoo.../.r.roo...../....r......',
  rod: 'p...u...p/.p..u..p./p..uuu..p/....u..../...uuU.../...uuU.../...uuU.../...uuU.../....U....',
  hook: '......ss.../.......ss../E.E.....ss./.EsssssssS./E.E.....SS./.......SS../......SS...',
  horn: '.........c/........cc/.......cce/.....ccce./Nn.cccce../NNnccce.../NNnnee..../.NN.......',
  bud: '....H..../...HhH.../...HhH.../..HHhHH../..HHhHH../...GHG.../....G..../....G....',
  flower: '...hhh.../.hhHhHhh./.hHHhHHh./hHhyyyhHh/hhHywyHhh/hHhyyyhHh/.hHHhHHh./.hhHhHhh./...hhh...',
  dove: '.....sc..../....sccc.../s...sccc.cc/cc..ccccckco/.cccccccccc./..scccccc.../....sss.....',
  sword: '....w..../...wsS.../...wsS.../...wsS.../...wsS.../...wsS.../.oyyyyyo./....E..../....E..../...oyo...',
  flare: '....y..../.y..y..y./..yywyy../..ywwwy../yywwwwwyy/..ywwwy../..yywyy../.y..y..y./....y....',
  candle: '....y..../...yyo.../...ywo.../....w..../....N..../...cce.../...cce.../...cce.../...cce.../.EeeeeeE.',
  moon: '...yyy.../.yyyo..../.yyo...../yyy....../yyy....../yyy....../.yyy...y./.oyyyyyo./...ooo...',
  dome: '....y..../..yyyyy../.yycwcyy./.ycwwwcy./yccwwwccy/yccwwwccy/yccwwwccy/ooooooooo',
  comet: '.......yy../....ooyywy./.rrooyywwwy/r..ooyywwwy/.rrooyywwy./.......yy..',
  sun: '....o..../.o.yyy.o./..yyyyy../.yywwwyy./oyywwwyyo/.yywwwyy./..yyyyy../.o.yyy.o./....o....',
  foil: '....Q..../....P..../.yyyyyyy./y..yyy..y/....w..../....ws.../....ws.../....ws.../....ws.../....s..../....s....',
  twin: 'Q.......Q/yy.....yy/.yyy.yyy./..ws.sw../..ws.sw../..ws.sw../..ws.sw../...w.w.../...w.w...',
  sabre: '...Q...../...P...../.yyyyy.../...wsy.../....ws.../....wsS../....wsS../...wsS.../..wsS..../.ws......',
  skate: '..PPP..../..PpP..../..PpPP.../..PppPPP./..PPPPPPP/...Q..Q../ssssssss./.wwwwwwww',
  dartR: 'P.......P/pP..Q..Pp/.pPPyPPp./..pyyyp../....w..../...wws.../...wws.../....w..../....w..../....w....',
  mask: '.ppppppp./ppppppppp/pkkpppkkp/pkwkpkwkp/ppkpppkpP/.ppppppP./.pppRppP./..pppPP../...pPP...',
};
const PRESS_PICS = {};
// a shape as a small picture, edged in ink. how: undefined as drawn, 'slot' its outline alone (the place it has to fit),
// 'dim' not yet rung, 'grey' lost, or a colour to fill it with (a flash)
function pressGlyph(id, how, rim) {
  const key = id + '|' + (how || '') + '|' + (rim || ''); if (PRESS_PICS[key]) return PRESS_PICS[key];
  const R = PRESS_ART[id].split('/'), w = Math.max(...R.map(r => r.length)), h = R.length, at = (x, y) => y >= 0 && y < h && R[y][x] && R[y][x] !== '.' ? R[y][x] : null;
  const c = document.createElement('canvas'); c.width = w + 4; c.height = h + 4; const g = c.getContext('2d'), put = (x, y, q) => { g.fillStyle = q; g.fillRect(x + 2, y + 2, 1, 1); };
  for (let y = -2; y < h + 2; y++) for (let x = -2; x < w + 2; x++) {
    const a = at(x, y), n1 = at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
    if (a) put(x, y, how === 'slot' ? '#17101a' : how === 'dim' ? ('wcyihs'.includes(a) ? '#57506a' : '#3a3448') : how === 'grey' ? ('wcyihs'.includes(a) ? '#a09cac' : '#686474') : how || PRESS_COL[a] || '#ffffff');
    else if (n1) put(x, y, how === 'slot' ? '#fff4dc' : rim || (how === 'dim' ? '#8a7e9a' : INK));
    else if (how === 'slot' || rim || how === 'dim') { if ([[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]].some(([p, q]) => at(x + p, y + q))) put(x, y, INK); }
  }
  return (PRESS_PICS[key] = c);
}
function pressPut(id, x, y, o = {}) {
  const c = pressGlyph(id, o.how, o.rim), g = UI.g, w = Math.round(c.width * (o.sx === undefined ? 1 : Math.abs(o.sx))); if (w < 1) return;
  g.save(); if (o.al !== undefined) g.globalAlpha *= o.al; g.imageSmoothingEnabled = false;
  if (o.half) { const m = Math.ceil(c.width / 2), l = o.half < 0; g.drawImage(c, l ? 0 : m, 0, l ? m : c.width - m, c.height, Math.round(x - c.width / 2) + (l ? 0 : m), Math.round(y - c.height / 2), l ? m : c.width - m, c.height); }
  else if (o.flip) { g.translate(Math.round(x), 0); g.scale(-1, 1); g.drawImage(c, Math.round(-w / 2), Math.round(y - c.height / 2), w, c.height); }
  else g.drawImage(c, Math.round(x - w / 2), Math.round(y - c.height / 2), w, c.height);
  g.restore();
}
function pressLine(x0, y0, x1, y1, c, w = 1) { const g = UI.g, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); g.fillStyle = c; for (let k = 0; k <= n; k++) g.fillRect(Math.round(lerp(x0, x1, k / n) - (w - 1) / 2), Math.round(lerp(y0, y1, k / n) - (w - 1) / 2), w, w); }
// a ring, flattened by ry, only the part from a0 to a1
function pressArc(x, y, r, ry, a0, a1, c, w = 1) { const g = UI.g, n = Math.max(6, Math.ceil(r * Math.abs(a1 - a0) * 1.2)); g.fillStyle = c; for (let k = 0; k <= n; k++) { const a = lerp(a0, a1, k / n); g.fillRect(Math.round(x + Math.cos(a) * r - (w - 1) / 2), Math.round(y + Math.sin(a) * r * ry - (w - 1) / 2), w, w); } }

// ---- the duelist's cuts: one for each move, on the place his press landed (d: seconds since; i: which press of the move)
const PRESS_CUT = 0.3;
function pressCut(kind, x, y, d, i = 0, gold = false) {
  if (d < 0 || d >= PRESS_CUT) return;
  const g = UI.g, T = gold ? ['#5a3410', '#c07a24', '#ffd27a', '#fff4c8', '#ffffff'] : PFX.duelist, e = d / PRESS_CUT, q = easeOut(Math.min(1, e * 2.2)), z = Math.max(0, e * 1.6 - 0.6), s = i % 2 ? -1 : 1;
  // a cut: thick in the middle and thin at its ends; it runs from one end to the other, then goes out from where it began
  const cut = (ax, ay, bx, by, w = 3, C = T) => {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay));
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k <= n; k++) {
      const u = k / n; if (u > q || u < z) continue;
      const m = Math.sin(Math.PI * u), r = Math.max(1, Math.round(w * m * (1 - e * 0.5))) + (pass ? 0 : 2);
      g.fillStyle = pass ? (m > 0.4 ? C[4] : C[3]) : C[2]; g.fillRect(Math.round(lerp(ax, bx, u) - r / 2), Math.round(lerp(ay, by, u) - r / 2), r, r);
    }
  };
  if (kind === 'slash') cut(x - 17 * s, y + 13, x + 17 * s, y - 13);
  else if (kind === 'twin') { cut(x - 15, y + 8, x + 9, y - 14, 2); cut(x - 8, y + 13, x + 16, y - 9, 2); }
  else if (kind === 'cross') {
    const C = ['#2a0408', '#8a1a22', '#e8503a', '#ffb0a0', '#ffffff']; cut(x - 13, y - 13, x + 13, y + 13, 3, C); if (d > 0.04) cut(x + 13, y - 13, x - 13, y + 13, 3, C);
    for (const k of [-6, 1, 8]) { const L = Math.round(14 * e * (1 - Math.abs(k) / 20)); g.fillStyle = C[2]; g.fillRect(Math.round(x + k), Math.round(y + 7), 2, L); g.fillStyle = C[3]; g.fillRect(Math.round(x + k), Math.round(y + 6 + L), 2, 2); }
  } else if (kind === 'crack') {
    const r = 6 + 9 * q, C = ['', '#c07a24', '#ffd27a', '#fff4c8', '#ffffff'];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pressLine(x + sx * r, y + sy * 2, x + sx * 2, y + sy * r, e < 0.3 ? C[4] : C[2], e < 0.5 ? 2 : 1);
    pressLine(x - 3, y - r - 4, x + 1, y - r, C[3]); pressLine(x + 3, y + r + 4, x - 1, y + r, C[3]);
  } else if (kind === 'spiral') {
    // one arm winding out from the middle, thick at its head, over a dark edge so it shows on the gold key
    const a0 = i * 1.3 + d * 14; g.globalAlpha = 1 - e * e;
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < 70; k++) { const u = k / 70, a = a0 + u * 8, r = 2 + 17 * u * q, w = (u > 0.55 ? 3 : 2) + (pass ? 0 : 2); g.fillStyle = pass ? (u > 0.6 ? T[4] : u > 0.25 ? T[3] : T[2]) : T[1]; g.fillRect(Math.round(x + Math.cos(a) * r - w / 2), Math.round(y + Math.sin(a) * r * 0.8 - w / 2), w, w); }
    g.globalAlpha = 1;
  } else if (kind === 'fan') for (const k of [-1, 0, 1]) cut(x, y + 9, x + k * 13, y - 15 + Math.abs(k) * 4, 2);
  else if (kind === 'curl') { pressArc(x, y + 6, 5 + 15 * q, 0.36, -0.6 + z * 5, -0.6 + 5.6 * q, T[2], 2); pressArc(x, y + 5, 5 + 15 * q, 0.36, -0.6 + z * 5, -0.6 + 5.6 * q, T[4]); }
  else if (kind === 'lunge') cut(x - 46, y, x + 30, y, 4);
  else if (kind === 'thrust') { cut(x - 34, y, x + 12, y, 3); pressArc(x + 4, y, 4 + 9 * q, 1.2, 0, TAU, e < 0.4 ? T[4] : T[2]); }
  else if (kind === 'petals') {
    cut(x - 13 * s, y + 10, x + 13 * s, y - 10, 2);
    // a flower of five curved cuts opens round it
    g.globalAlpha = 1 - e * e;
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < 5; k++) for (let h = 0; h <= 12; h++) { const u = h / 12, a = k * TAU / 5 + i * 0.6 + u * 0.9 + q * 0.5, r = 6 + 5 * q + 11 * u * q, w = Math.max(1, Math.round(3.4 * Math.sin(Math.PI * (0.15 + u * 0.85)))) + (pass ? 0 : 2); g.fillStyle = pass ? (u > 0.6 ? T[4] : T[3]) : T[1]; g.fillRect(Math.round(x + Math.cos(a) * r - w / 2), Math.round(y + Math.sin(a) * r * 0.85 - w / 2), w, w); }
    g.globalAlpha = 1;
  } else if (kind === 'crescent') for (let k = 0; k < 3; k++) pressArc(x - s * 5 + s * k, y + 4, 16 - k, 0.8, (s > 0 ? -1.4 : Math.PI + 1.4) + s * z * 2.6, (s > 0 ? -1.4 : Math.PI + 1.4) + s * 2.6 * q, [T[2], T[3], T[4]][k], 2);
  else if (kind === 'horn') for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.2, r = 6 + 14 * q; pressLine(x + Math.cos(a) * r * (0.4 + z * 0.6), y + Math.sin(a) * r * (0.4 + z * 0.6), x + Math.cos(a) * r, y + Math.sin(a) * r, k % 2 ? '#ffffff' : '#ffd27a', 2); }
}
// g: the blade on his bar; cut: the cut it makes (or each key of a string makes); ring: the blades that close on a plain blow
const DUEL_LOOK = {
  duelString: { g: 'foil', cut: 'slash' }, duelChainBare: { g: 'foil', cut: 'slash' }, remise: { g: 'twin', cut: 'twin' }, tierce: { g: 'sabre', cut: 'fan' }, arabesque: { g: 'skate', cut: 'curl' }, fleche: { g: 'dartR', cut: 'lunge' },
  coup: { cut: 'slash' }, rend: { cut: 'cross' }, expose: { cut: 'crack' }, deathSpiral: { cut: 'spiral' }, rmLock_duelist: { cut: 'horn' },
  duelChain: { ring: 'cross', cut: 'slash' }, feint: { ring: 'ghost', cut: 'thrust' }, estoc: { ring: 'spikes', cut: 'lunge' }, waltz: { ring: 'petals', cut: 'petals' }, veil: { ring: 'moons', cut: 'crescent' },
  lastCurtain: { g: 'mask', cut: 'petals' }, tripleAxel: { g: 'skate', cut: 'spiral' }, blackIce: { g: 'skate', cut: 'curl' }, partyOfOne: { g: 'twin', cut: 'twin' },
};
// his plain blows: blades close on the point of contact at the old ring's rate (r: how far off they still are, null: not yet)
function cueDuelRing(look, x, y, r, now) {
  const g = UI.g, X = Math.round(x), Y = Math.round(y), T = PFX.duelist, k = look.ring;
  for (const [s, c] of [[5, INK], [4, now ? '#ffffff' : T[2]], [2, now ? T[3] : T[4]]]) { g.fillStyle = c; for (let j = -s; j <= s; j++) { const w = s - Math.abs(j); g.fillRect(X - w, Y + j, w * 2 + 1, 1); } }
  if (r === null) return;
  const R = r - 1, col = now ? '#ffffff' : T[3];
  // a blade pointing at the mark from angle a, its point R from it, L long
  const blade = (a, L, al = 1, tw = 0) => {
    g.save(); g.globalAlpha *= al; const cx = Math.cos(a), cy = Math.sin(a), nx = -cy, ny = cx;
    for (let pass = 0; pass < 2; pass++) for (let j = 0; j <= L; j++) {
      const u = j / L, w = Math.max(1, Math.round((pass ? 0.4 : 2.4) + 2.6 * Math.sin(Math.PI * Math.min(1, u * 0.75 + 0.1)))), px = X + cx * (R + j) + nx * tw * u * u * 6, py = Y + cy * (R + j) + ny * tw * u * u * 6;
      g.fillStyle = pass ? (u < 0.35 ? '#ffffff' : u < 0.75 ? col : T[2]) : INK; g.fillRect(Math.round(px - w / 2), Math.round(py - w / 2), w, w);
    }
    g.restore();
  };
  if (k === 'cross') for (const a of [0.8, 2.34, 3.94, 5.48]) blade(a, 13);
  else if (k === 'spikes') for (const a of [0, Math.PI]) blade(a, 24);
  else if (k === 'ghost') { for (const a of [-0.5, Math.PI + 0.5]) blade(a, 15); for (const a of [0.5, Math.PI - 0.5]) blade(a, 15, 0.3); }          // (the false pair, faint, and the real one)
  else if (k === 'petals') for (let j = 0; j < 5; j++) blade(j * TAU / 5 - Math.PI / 2 + r * 0.045, 11, 1, 1);
  else for (const s of [-1, 1]) for (const [dr, c, w] of [[2, INK, 4], [1, T[2], 3], [0, col, 2]]) pressArc(X + s * (R - 8), Y, 13 + (dr ? 0.5 : 0), 1.1, (s > 0 ? 0 : Math.PI) - 1.1, (s > 0 ? 0 : Math.PI) + 1.1, c, w);
}

// Last Curtain's and Daybreak's keys stand in one row like the mage's, each with one thing that moves along it.
// His mask glides along the top of the row and leaves a line behind it; her little sun hangs under the row and swings from key to key
function cueGlide(t, L, at, S, lead, a, B) {
  const g = UI.g, n = L.length, duel = a.actor.kind === 'duelist', T = PFX[duel ? 'duelist' : 'healer'], edge = duel ? at[0].y - S / 2 - 4 : at[0].y + S / 2 + 4;
  // (the mask comes down onto each key; the sun swings up under it: both touch it at its moment)
  const where = q => { const b = keyPath(q, L, at, lead); if (b) b.y = edge + (duel ? -b.h : b.h); return b; };
  // what each key in time leaves: his cut across it; her light opening under it
  for (let k = 0; k < n; k++) {
    const b = B[k], ok = b.grade === 'clean' || b.grade === 'good', d = b.pressT != null ? t - b.pressT : 9; if (!ok || d < 0 || d >= PRESS_CUT) continue;
    if (duel) pressCut(n === 1 ? 'slash' : 'petals', at[k].x, at[k].y, d, k); else pressRay(at[k].x, edge - 4, d, T);
  }
  // a key missed: his mask cracks in two over it; her sun goes out under it
  B.forEach((q, k) => { if (q.grade && q.grade !== 'clean' && q.grade !== 'good' && q.at != null) { if (duel) pressBreak('mask', at[k].x, edge, t - q.at, null); else { pressBreak('sun', at[k].x, edge, t - q.at); pressSmoke(at[k].x, edge, t - q.at); } } });
  t += CUE_AHEAD; const b = where(t); if (!b) return; const al = 1 - (b.out || 0);
  g.save();
  if (duel) for (let k = 14; k > 0; k--) { const q = where(t - k * 0.012); if (!q) continue; g.globalAlpha = (1 - k / 15) * al; g.fillStyle = k > 7 ? T[2] : T[3]; g.fillRect(Math.round(q.x) - 2, Math.round(q.y) + 3, 4, k > 7 ? 1 : 2); }
  else for (let k = 10; k > 2; k--) { const q = where(t - k * 0.01); if (!q) continue; g.globalAlpha = (1 - k / 11) * 0.6 * al; g.fillStyle = T[2]; g.fillRect(Math.round(q.x) - 2, Math.round(q.y) - 2, 4, 4); }
  g.globalAlpha = al; pressPut(duel ? 'mask' : 'sun', b.x, b.y, duel && b.p && b.land !== undefined && L[b.k + 1] - L[b.k] > 0.24 ? { sx: Math.max(0.2, Math.abs(Math.cos(b.p * Math.PI * 2))) } : {});
  g.restore();
}

// ---- the healer's notes: the shape of each song, what it does as it rings, and its shape before (if it is another)
const SONG_LOOK = { lanternToll: ['lantern', 'ray'], mendLight: ['flower', 'petal', 'bud'], benediction: ['dove', 'feather'], blessing: ['sword', 'glint'], dazzle: ['flare', 'ray'], vigil: ['candle', 'glow'], lullaby: ['moon', 'zzz'], sanctuary: ['dome', 'rings'], lanternComet: ['comet', 'streak'], rmLock_healer: ['horn', 'ray'] };
function pressRay(x, y, d, T) {
  const e = d / PRESS_CUT; if (e >= 1) return; const g = UI.g; g.save(); g.globalAlpha = 1 - e * e;
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + 0.16, r = 7 + 9 * easeOut(e), l = 5 * (1 - e) + 1; pressLine(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l), k % 2 ? T[3] : T[2]); }
  g.restore();
}
function pressNote(kind, x, y, d) {
  const LIFE = kind === 'zzz' ? 0.7 : 0.42, e = d / LIFE; if (d < 0 || e >= 1) return;
  const g = UI.g, T = PFX.healer, q = easeOut(e), px = (a, b, c, w = 1, h = w) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), w, h); };
  g.save(); g.globalAlpha = 1 - e * e;
  if (kind === 'ray') pressRay(x, y, d * PRESS_CUT / LIFE, T);
  else if (kind === 'petal') for (const [k, s] of [[0, -1], [1, 1], [2, -1]]) { const a = x + s * (5 + 7 * q) + Math.sin(d * 12 + k) * 2, b = y - 6 - k * 3 + 13 * e * e; px(a - 1, b - 1, INK, 5, 4); px(a, b, PRESS_COL.H, 3, 2); px(a, b, PRESS_COL.h); }
  else if (kind === 'feather') for (const s of [-1, 1]) { const a = x + s * (4 + 6 * q), b = y - 8 - 9 * q; for (let k = 0; k < 6; k++) px(a + s * k * 0.8, b + k, k % 2 ? '#ffffff' : PRESS_COL.s, 2, 1); }
  else if (kind === 'glint') { const h = Math.round(y + 6 - 15 * Math.min(1, e * 1.7)); px(x - 1, h, '#ffffff', 2, 3); if (e > 0.5) { const r = Math.round(6 * Math.sin((e - 0.5) * 2 * Math.PI)); px(x - r, y - 8, T[4], 2 * r + 1, 1); px(x, y - 8 - r, T[4], 1, 2 * r + 1); } }
  else if (kind === 'glow') { pressArc(x, y - 4, 5 + 7 * q, 1, 0, TAU, T[2]); pressArc(x, y - 4, 3 + 5 * q, 1, 0, TAU, T[3]); }
  else if (kind === 'zzz') for (const [k, s] of [[0, 4], [1, 3]]) { const u = clamp(e * 1.5 - k * 0.4, 0, 1); if (!u) continue; const a = x + 3 + k * 4 + Math.sin(u * 5) * 2, b = y - 5 - 13 * u, c = '#ffffff'; pressLine(a, b, a + s, b, c); pressLine(a + s, b, a, b + s, c); pressLine(a, b + s, a + s, b + s, c); }
  else if (kind === 'rings') for (const k of [0, 1]) { const u = clamp(e * 1.4 - k * 0.3, 0, 1); if (u) pressArc(x, y + 4, 5 + 9 * u, 1, Math.PI, TAU, k ? T[2] : T[3]); }
  else for (let k = 0; k < 3; k++) { const b = y - 3 + k * 3, l = 13 * (1 - e); pressLine(x - 5 - 10 * q - l, b + 3, x - 5 - 10 * q, b, k === 1 ? '#ffffff' : T[2]); }
  g.restore();
}

// ---- the archer's shots: [shape, its colours, how it goes when let go, the mark it leaves, how the draw looks on the track]
const SHOT_LOOK = {
  bowShot: ['arrow', null, 'fly'], pinShot: ['nail', 'ash', 'stick', 'stone'], galeShot: ['gale', 'wind', 'fly', 'leaf', 'wind'], heartseeker: ['heart', 'rose', 'split', 'ring'], arrowRain: ['rain', null, 'up'], study: ['eye', null, 'stay', 'ring'],
  goreShot: ['tusk', 'earth', 'fly', 'stone'], wingbeat: ['wing', 'storm', 'up', 'leaf', 'wind'], stoneskin: ['stone', 'earth', 'stick', 'stone'], shellWard: ['shell', 'frost', 'up', 'ring'], fallingStar: ['star', 'light', 'up', 'star'],
  piercingShot: ['spear', 'ash', 'fly', 'ring'], hawkDive: ['hawk', 'earth', 'up', 'leaf', 'wind'], quickdraw: ['dart', null, 'fly'], tetherShot: ['harpoon', 'ash', 'fly', null, 'rope'], burrowShot: ['drill', 'earth', 'down', 'stone', 'dig'],
  popFly: ['ball', 'light', 'up', 'ring'], mistVeil: ['mist', 'ash', 'fade', null, 'wind'], ghostHerd: ['deer', 'wisp', 'fly', 'wisp'], rimeCoffin: ['crystal', 'frost', 'stick', 'shard', 'frost'], snareLine: ['bola', 'ash', 'fly', null, 'rope'],
  knell: ['bell', 'light', 'stay', 'ring'], keptLight: ['lantern', 'light', 'stay', 'star'], stillSecond: ['glass', 'light', 'stay', 'ring'], thunderhead: ['thunder', 'storm', 'up', 'bolt', 'bolt'], ventShot: ['flame', 'fire', 'fly', 'lark'],
  rodArrow: ['rod', 'storm', 'stick', 'spark', 'bolt'], snatch: ['hook', 'ash', 'back', null, 'rope'], rmLock_archer: ['horn', 'earth', 'fly', 'stone'],
};
const SHOT_ROSE = ['#2a0814', '#8a2444', '#ff6a90', '#ffd0dc', '#ffffff'];
const shotLook = a => { const L = SHOT_LOOK[a.id] || SHOT_LOOK.bowShot; return { g: L[0], T: !L[1] ? PFX.archer : L[1] === 'rose' ? SHOT_ROSE : L[1] === 'fire' ? HOP_FIRE : mfxTones(L[1]), out: L[2], land: L[3], track: L[4] }; };
// the drawn part of the bar in the shot's own stuff, over the plain fill (x0..x1 at height y)
function shotTrack(kind, T, x0, x1, y, t) {
  const g = UI.g, px = (x, b, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, b, w, h); };
  for (let x = x0; x < x1 - 2; x++) {
    const k = x - x0;
    if (kind === 'rope') { px(x, y - 1, (k >> 1) % 3 ? PRESS_COL.e : PRESS_COL.N); px(x, y, ((k >> 1) + 1) % 3 ? PRESS_COL.E : PRESS_COL.N); px(x, y + 1, PRESS_COL.N); }
    else if (kind === 'wind') px(x, Math.round(y + Math.sin(k * 0.45 - t * 16) * 1.6), '#ffffff');
    else if (kind === 'frost') { const h = k % 5 < 2 ? 2 : 1; px(x, y - 2 - h, '#ffffff', 1, h); }
    else if (kind === 'dig') { if (k % 7 < 4) px(x, y - 3, T[2]); px(x, y + (k % 3) - 1, T[1]); }
    else if (kind === 'bolt') px(x, y + Math.round((hash2(k >> 1, Math.floor(t * 18), 3) - 0.5) * 4), '#ffffff');
  }
}
// the mark a shot leaves where it was let go in time
function shotLand(kind, T, x, y, d) {
  const e = d / 0.36; if (!kind || e >= 1) return; const g = UI.g, q = easeOut(e);
  if (kind === 'ring') { g.save(); g.globalAlpha = 1 - e * e; pressArc(x, y, 8 + 13 * q, 0.8, 0, TAU, T[3], e < 0.4 ? 2 : 1); if (d > 0.07) pressArc(x, y, 4 + 10 * q, 0.8, 0, TAU, T[2]); g.restore(); }
  else if (kind === 'star') { g.save(); g.globalAlpha = 1 - e * e; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5, r = 8 + 10 * q; pressLine(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, x + Math.cos(a) * r, y + Math.sin(a) * r, k % 2 ? T[3] : T[4], 2); } g.restore(); }
  else if (d < HOP_LAND) hopLand(g, kind, T, x, y + 8, 12, d, 3);
}
// what she shoots, over the bar: riding the fill (x) to its outline on the notch (nx); let go, it leaves in its own way
function shotRide(L, x, nx, y, t, o) {
  if (!o.gone) {
    pressPut(L.g, nx, y, { how: 'slot' });
    const k = clamp(o.f / o.n, 0, 1), p = o.held ? shotPose(L.g, t, k) : {}, gx = x + (p.dx || 0), gy = y + (p.dy || 0);
    // (a rope runs back from it to her hand)
    if (o.held && L.track === 'rope') for (let j = 0; j < x - o.x0 - 6; j++) { const u = j / Math.max(1, x - o.x0 - 6), b = lerp(y + 8, gy, u) + Math.sin(Math.PI * u) * 4 * (1 - k); UI.g.fillStyle = (j >> 1) % 3 ? PRESS_COL.e : PRESS_COL.N; UI.g.fillRect(Math.round(o.x0 + j), Math.round(b), 1, 2); }
    if (o.f > 0.02) pressPose(p.g || L.g, gx, gy, o.held ? p : { how: 'grey' });
    return;
  }
  if (!o.ok) return shotMiss(L, x, y, o.d);
  const d = o.d, e = clamp(d / 0.36, 0, 1), q = easeOut(e), al = 1 - e * e; if (e >= 1) return;
  if (o.ok && o.all > 1) shotVolley(L, x, y, d, o.all);
  if (o.clean) shotLand(L.land, L.T, x, y, d);
  const how = d < 0.05 ? '#ffffff' : undefined, P = (dx, dy, p = {}) => pressPut(L.g, x + dx, y + dy, Object.assign({ how, al }, p));
  if (L.out === 'fly') { const dx = 74 * e * e + 4 * e; for (const k of [-2, 0, 2]) pressLine(x + dx - 12 - 22 * e, y + k, x + dx - 7, y + k, k ? L.T[2] : L.T[3]); P(dx, 0); }
  else if (L.out === 'back') { pressLine(x - 40 * q - 6, y, x - 58, y, PRESS_COL.e); P(-40 * q, 0); }
  else if (L.out === 'up') { pressLine(x, y + 6, x, y + 6 - 18 * q, L.T[2], 2); P(0, -26 * q); }
  else if (L.out === 'down') P(0, 12 * e * e, { al: al * (1 - e * 0.5) });
  else if (L.out === 'stick') P(0, d < 0.06 ? -4 : d < 0.12 ? 3 : 2);
  else if (L.out === 'split') { for (const s of [-1, 1]) pressPut(L.g, x + s * 7 * q, y + 7 * e * e, { how, al, half: s }); pressLine(x - 20 + 40 * q, y, x - 8 + 40 * q, y, '#ffffff', 2); }
  else if (L.out === 'fade') { P(-8 * q, -2 * q, { al: al * 0.8 }); pressPut(L.g, x + 8 * q, y + q, { al: al * 0.8, flip: true }); }
  else P(0, -3 * Math.sin(Math.PI * Math.min(1, e * 2)));
}

// ---- (2026-12-13, the user: "anything you'd do to spice them up?", then "Yes, all three") the archer's shapes come alive as
// she draws; a run with every press clean ends with the whole row doing one last thing together; a miss goes wrong in its own way
Object.assign(PRESS_ART, {
  hawk2: '.........../.........../....nn..nn./NNnnnnnnkno/.Nnnnnnnnn./..nnnnnn.../..nnncc..../.nnn.......',
  drill2: PRESS_ART.drill.replace(/[sS]/g, c => (c === 's' ? 'S' : 's')),
  eye0: '.........../.........../.........../GG.......GG/.GGGGGGGGG./...G.G.G...', eye1: '.........../...GGGGG.../.GGGGGGGGG./GccggkggccG/.GGcgggcGG./...GGGGG...',
  glass1: 'EeeeeeE/.yyyyy./.yyyyy./..yyy../...y.../..i.i../.i...i./.i.y.i./EeeeeeE', glass3: 'EeeeeeE/.i...i./.i...i./..i.i../...y.../..iyi../.iyyyi./.yyyyy./EeeeeeE',
  heart2: '..HHH.HHH../.HhhHHHHHr./HhhHHHHHHHr/HhHHHHHHHHr/HHHHHHHHHHr/.HHHHHHHHr./..HHHHHHr../...HHHHr.../....HHr..../.....r.....',
  thunder2: '...sss...../.sssssss.../sssssssssS./SSSSSSSSSSS/..wyy....../...wyy...../...yywww.../.....yw..../......yw.../.......y...',
  flame2: '...r......./..r.roo..../r.rooyyoo../.rooyywwyyo/r.rooyyoo../..r.roo..../...r.......', rod2: '..p.u.p../p...u...p/..puuup../....u..../...uuU.../...uuU.../...uuU.../...uuU.../....U....',
  wilt: '..NNN..../.NHHnN.../.NHHHN.../.NnHHN.../..NNN.G../......G../.....G.../.....G...', mask2: PRESS_ART.mask,
});
// a shape drawn bent, turned, stretched or only partly there. rot: quarter turns; sx, sy: size; lean: how far its top leans; grow:
// how much of it has come up so far (from the foot); half: one side of it
function pressPose(id, x, y, o = {}) {
  const c = pressGlyph(id, o.how, o.rim), g = UI.g, w = c.width, h = c.height, lean = o.lean || 0, sx = o.sx === undefined ? 1 : o.sx, sy = o.sy === undefined ? 1 : o.sy;
  g.save(); if (o.al !== undefined) g.globalAlpha *= Math.max(0, o.al); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (o.rot) g.rotate(Math.PI / 2 * (Math.round(o.rot) % 4)); if (sx < 0) g.scale(-1, 1);
  const W = Math.max(1, Math.round(w * Math.abs(sx))), H = Math.max(1, Math.round(h * sy)), x0 = -Math.round(W / 2), y0 = Math.round(h / 2) - H - Math.round((h % 2) / 2), m = Math.ceil(w / 2), l = o.half < 0;
  for (let r = 0; r < H; r++) {
    if (o.grow !== undefined && (H - r) / H > o.grow) continue;
    const s = Math.min(h - 1, Math.floor(r / H * h)), dx = Math.round(lean * (1 - r / H));
    if (o.half) g.drawImage(c, l ? 0 : m, s, l ? m : w - m, 1, x0 + dx + (l ? 0 : m), y0 + r, l ? m : w - m, 1); else g.drawImage(c, 0, s, w, 1, x0 + dx, y0 + r, W, 1);
  }
  g.restore();
}
// how each shot lives while she draws: k, 0 to 1, is how near it is to its outline
function shotPose(g, t, k) {
  const b = f => Math.floor(t * f) % 2, q = k > 0.55 ? (b(34) ? 1 : -1) * (k > 0.8 ? 1 : 0) : 0;
  switch (g) {
    case 'hawk': return { g: b(9 + k * 5) ? 'hawk' : 'hawk2', dy: b(9 + k * 5) ? 0 : -1 };
    case 'wing': return { sy: 0.65 + 0.35 * Math.sin(t * (14 + k * 12)), dy: 1 };
    case 'drill': return { g: b(12 + k * 22) ? 'drill' : 'drill2', dx: q };
    case 'heart': { const p = (t * (1.6 + k * 3.2)) % 1; return { g: p < 0.16 || (p > 0.28 && p < 0.4) ? 'heart2' : 'heart' }; }
    case 'eye': return { g: k < 0.3 ? 'eye0' : k < 0.65 ? 'eye1' : 'eye' };
    case 'glass': return { g: k < 0.4 ? 'glass1' : k < 0.8 ? 'glass' : 'glass3' };
    case 'bell': return { lean: Math.sin(t * 13) * (1.5 + k * 3) };
    case 'lantern': return { lean: -Math.sin(t * 7) * 2, dy: 0 };
    case 'flame': return { g: b(14) ? 'flame' : 'flame2', sx: 0.75 + k * 0.4 };
    case 'mist': return { sx: 0.7 + k * 0.4, lean: Math.sin(t * 6) * 3 };
    case 'deer': return { dy: -Math.abs(Math.sin(t * 13)) * 4, lean: Math.sin(t * 13) * 2 };
    case 'ball': return { rot: Math.floor(t * 12) };
    case 'stone': return { rot: Math.floor(k * 5) };
    case 'star': return { sx: Math.cos(t * (5 + k * 6)) };
    case 'crystal': return { grow: 0.3 + 0.75 * k };
    case 'shell': return { sx: 0.45 + 0.55 * k, dy: 0 };
    case 'thunder': return { g: b(10 + k * 8) ? 'thunder' : 'thunder2' };
    case 'rod': return { g: b(11 + k * 8) ? 'rod' : 'rod2' };
    case 'bola': return { dy: Math.sin(t * 17) * 3, dx: Math.cos(t * 17) * 2 };
    case 'rain': return { dy: Math.sin(t * 16) * 1.4 };
    case 'tusk': case 'horn': return { dx: -Math.abs(Math.sin(t * 9)) * 3, lean: Math.sin(t * 9) };
    default: return { dy: q };          // (an arrow, a dart, a spear: it quivers on the string as it nears)
  }
}

// ---- gone wrong
// (a soft dark body that rises and thins, never loose dots)
function pressSmoke(x, y, d, life = 0.6) {
  const e = d / life; if (d < 0 || e >= 1) return; const g = UI.g; g.save(); g.globalAlpha = (1 - e) * 0.9;
  for (const [c, s] of [[INK, 1], ['#7a7688', 0], ['#a8a4b4', -1.6]]) for (const [dx, dy, r0] of [[0, 0, 2.6], [1, 4, 2], [-1, 7, 1.4]]) { const r = r0 * (0.7 + e) + s; if (r < 0.6) continue; const X = x + dx + Math.sin(d * 8 + dy * 0.5) * 2, Y = y - 16 * easeOut(e) + dy * (1 + e * 0.5); g.fillStyle = c; for (let j = -Math.ceil(r); j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); g.fillRect(Math.round(X - w), Math.round(Y + j), w * 2 + 1, 1); } }
  g.restore();
}
// it snaps in two, and the halves fall
function pressBreak(id, x, y, d, how = 'grey') {
  const e = d / 0.5; if (d < 0 || e >= 1) return;
  if (d < 0.05) return pressPose(id, x, y, { how: '#ffffff' });
  for (const s of [-1, 1]) pressPose(id, x + s * (2 + 20 * d), y - 26 * d + 150 * d * d + (s > 0 ? 2 : 0), { how, half: s, lean: s * -5 * e, al: 1 - e * e });
}
const pressDrop = (id, x, y, d, how = 'grey') => { const e = d / 0.5; if (d >= 0 && e < 1) pressPose(id, x - 16 * d, y - 34 * d + 170 * d * d, { how, rot: Math.floor(d * 12), al: 1 - e * e }); };
const SHOT_MISS = { hawk: 'flee', deer: 'flee', wing: 'flee', flame: 'smoke', lantern: 'smoke', mist: 'smoke', thunder: 'smoke', eye: 'shut', harpoon: 'drop', hook: 'drop', bola: 'drop', bell: 'drop', ball: 'drop', tusk: 'drop', horn: 'drop', shell: 'drop' };
function shotMiss(L, x, y, d) {
  const k = SHOT_MISS[L.g], e = d / 0.5; if (e >= 1) return; const al = 1 - e * e;
  if (k === 'flee') { const p = shotPose(L.g, d, 1); pressPose(p.g || L.g, x - 120 * d * d - 14 * d, y - 20 * d + (p.dy || 0), Object.assign({}, p, { sx: -1, al })); }          // (it turns round and goes the other way)
  else if (k === 'smoke') { pressPose(L.g, x, y + 3 * e, { how: 'grey', al, sx: 1 - 0.4 * e, sy: 1 - 0.5 * e }); pressSmoke(x, y - 2, d, 0.5); }
  else if (k === 'shut') pressPose(d < 0.1 ? 'eye1' : 'eye0', x, y + 3 * e, { how: d < 0.1 ? undefined : 'grey', al });
  else if (k === 'drop') { if (L.track === 'rope') { const r = Math.round(26 * easeOut(Math.min(1, e * 2))); for (let j = 0; j < 12; j++) { UI.g.fillStyle = j % 3 ? PRESS_COL.e : PRESS_COL.N; UI.g.fillRect(Math.round(x - 10 - r - j), Math.round(y + Math.sin(j * 0.8 + d * 20) * 3 + 8 * e), 2, 2); } } pressDrop(L.g, x, y, d); }
  else pressBreak(L.g, x, y, d, L.g === 'heart' ? null : 'grey');
}
// every arrow of hers clean: they all go again together, side by side
function shotVolley(L, x, y, d, n) {
  const N = Math.min(5, n);
  // (a shot that goes up: they go up beside it, spreading)
  if (L.out === 'up') { for (const s of [-1, 1]) { const q = d - 0.05, e = q / 0.42; if (q < 0 || e >= 1) continue; const X = x + s * (9 + 22 * e), Y = y - 44 * easeOut(e); UI.g.save(); UI.g.globalAlpha *= 1 - e * e * e; pressLine(x + s * 7, y + 2, X - s * 2, Y + 7, L.T[2], 2); pressPose(L.g, X, Y, {}); UI.g.restore(); } return; }
  for (let i = 0; i < N; i++) { const q = d - 0.07 - Math.abs(i - (N - 1) / 2) * 0.025, e = q / 0.4; if (q < 0 || e >= 1) continue; const yy = y + (i - (N - 1) / 2) * 8, dx = 96 * e * e + 10 * e; UI.g.save(); UI.g.globalAlpha *= 1 - e * e * e; pressLine(x + dx - 16 - 34 * e, yy, x + dx - 6, yy, L.T[2], 3); pressLine(x + dx - 12 - 24 * e, yy, x + dx - 6, yy, '#ffffff'); pressPose(L.g, x + dx, yy, {}); UI.g.restore(); }
}

// ---- the healer: a note missed, and a song with every note clean
const SONG_MISS = { candle: 'smoke', lantern: 'smoke', flare: 'smoke', comet: 'fall', flower: 'wilt', dove: 'flee', sword: 'break', moon: 'break', dome: 'break', horn: 'break' };
function songMiss(g, x, y, d) {
  const k = SONG_MISS[g] || 'break', e = d / 0.5;
  if (k === 'wilt') pressPose('wilt', x, y + (e < 1 ? -2 * (1 - e) : 0), { lean: e < 1 ? -4 * (1 - e) : 0, how: d < 0.05 ? '#ffffff' : undefined });
  else if (k === 'smoke') { pressPose(g, x, y, { how: 'grey' }); pressSmoke(x, y - 6, d); }
  else if (k === 'flee') { if (e < 1) pressPose('dove', x - 26 * d - 60 * d * d, y - 60 * d * d, { sx: -1, sy: 0.7 + 0.3 * Math.sin(d * 40), how: 'grey', al: 1 - e * e }); }
  else if (k === 'fall') { if (e < 1) { pressPose('comet', x - 10 * d, y + 60 * d * d, { how: 'grey', rot: 1, al: 1 - e * e }); pressSmoke(x - 4, y, d, 0.5); } }
  else if (e < 1) pressBreak(g, x, y, d, null);          // (it stays gone: the red stroke marks its place)
  if (d > 0.06 && !(k === 'break' && e < 1)) for (let j = -5; j <= 5; j++) { UI.g.fillStyle = '#c02a30'; UI.g.fillRect(x + j, y + Math.round(j / 2), 1, 1); }
}
const SONG_END = 0.75;
// P: where each note stands; returns true where it draws the notes itself
function songEnd(g, P, d) {
  const G = UI.g, T = PFX.healer, e = clamp(d / SONG_END, 0, 1), q = easeOut(Math.min(1, e * 2)), out = 1 - Math.max(0, e - 0.6) / 0.4, A = P[0], Z = P[P.length - 1], mx = (A.x + Z.x) / 2, n = P.length, go = i => clamp(d - i * 0.05, 0, 9);
  G.save();
  if (g === 'dove' || g === 'comet') {
    P.forEach((p, i) => { const u = go(i), k = u / 0.6; if (k >= 1) return; const dove = g === 'dove', dx = dove ? 34 * u + 60 * u * u : 260 * u * u, dy = dove ? -40 * u - 60 * u * u : -70 * u * u; G.globalAlpha = 1 - k * k; if (!dove) { pressLine(p.x + dx - 8 - 60 * u, p.y + dy + 14 * u, p.x + dx - 4, p.y + dy, T[2], 3); pressLine(p.x + dx - 6 - 40 * u, p.y + dy + 9 * u, p.x + dx - 4, p.y + dy, '#ffffff'); } pressPose(g, p.x + dx, p.y + dy, { rim: '#ffd27a', sy: dove ? 0.75 + 0.35 * Math.sin(u * 34) : 1 }); });
    G.restore(); return;
  }
  G.globalAlpha = out;
  if (g === 'dome') { for (const [c, w, r] of [[INK, 4, 0], [T[2], 2, 0], [T[4], 1, -2]]) pressArc(mx, Z.y + 12, (Z.x - A.x) / 2 + 22 + r, 0.62, Math.PI + (1 - q) * 1.5, TAU - (1 - q) * 1.5, c, w); }
  else if (g === 'flower') { for (let x = A.x - 8; x < A.x - 8 + (Z.x - A.x + 16) * q; x++) { const y = A.y + 8 + Math.sin(x * 0.28) * 2; G.fillStyle = INK; G.fillRect(x, Math.round(y) - 1, 1, 4); G.fillStyle = PRESS_COL.G; G.fillRect(x, Math.round(y), 1, 2); if ((x | 0) % 9 === 0) { G.fillStyle = PRESS_COL.g; G.fillRect(x, Math.round(y) - 2, 3, 2); } } P.forEach((p, i) => pressNote('petal', p.x, p.y, go(i) * 0.7)); }
  else if (g === 'sword') { pressStroke(A.x - 30, Z.x + 30, A.y - 10, d * 0.6, PRESS_GOLD); P.forEach(p => pressNote('glint', p.x, p.y - 4, d * 0.6)); }
  else if (g === 'moon') P.forEach((p, i) => { pressNote('zzz', p.x, p.y - 5 * q, go(i)); pressNote('zzz', p.x - 9, p.y - 8 * q, go(i) - 0.16); });
  else { const y = A.y - (g === 'candle' ? 5 : 0), x1 = A.x + (Z.x - A.x) * q; for (const [c, w] of [[T[1], 3], [T[3], 1]]) for (let i = 1; i < n; i++) { const a = P[i - 1].x, b = P[i].x; for (let x = a; x < Math.min(b, x1); x++) { G.fillStyle = c; G.fillRect(Math.round(x), Math.round(y + 5 * Math.sin(Math.PI * (x - a) / (b - a)) - w / 2), 1, w); } } P.forEach(p => { if (p.x <= x1 + 1) pressRay(p.x, y, Math.max(0, d - 0.02) * 0.5, T); }); }          // (lights: a string of light hangs from each to the next)
  const s = Math.sin(Math.PI * Math.min(1, e * 2.2));
  P.forEach(p => pressPose(g, p.x, p.y - (g === 'moon' ? 5 * q : g === 'sword' ? 4 * s : 2 * s), { rim: '#ffd27a', sx: g === 'flower' ? 1 + 0.35 * s : 1, sy: g === 'flower' || g === 'candle' ? 1 + 0.35 * s : 1, al: 1 }));
  G.restore();
}

// ---- the duelist: every press clean, and all his cuts go off at once under one long stroke
function pressStroke(x0, x1, y, d, T) {
  const e = d / 0.34; if (d < 0 || e >= 1) return; const q = easeOut(Math.min(1, e * 2)), z = Math.max(0, e * 2 - 1), g = UI.g;
  for (const [c, w] of [[T[1], 6], [T[2], 4], [T[4], 2]]) { const n = Math.round(x1 - x0); g.fillStyle = c; for (let k = Math.round(n * z); k < n * q; k++) { const u = k / n, h = Math.max(1, Math.round(w * Math.sin(Math.PI * clamp(u, 0.04, 0.96)) * (1 - e * 0.4))); g.fillRect(Math.round(x0 + k), Math.round(y + (0.5 - u) * 12 - h / 2), 1, h); } }
}
const PRESS_GOLD = ['#5a3410', '#c07a24', '#ffd27a', '#fff4c8', '#ffffff'];
function duelEnd(cut, X, y, d) { if (d < 0 || d > 0.4) return; X.forEach((x, i) => pressCut(cut, x, y, d, i, true)); pressStroke(Math.min(...X) - 34, Math.max(...X) + 34, y, d - 0.06, PRESS_GOLD); }

// ---- the mage: a key missed (her shape loses its light and tumbles off it), and a spell with every key clean
const HOP_ASH = ['#1a1620', '#4a4652', '#7a7688', '#a8a4b4', '#c8c4d0'];
function hopMiss(look, x, y, d, t) {
  const e = d / 0.55; if (d < 0 || e >= 1) return; const g = UI.g; let dx = 22 * d, dy = -50 * d + 260 * d * d, a = 0.6 + d * 9;
  if (look === 'fish') { dx = 12 * d; dy = -Math.abs(Math.sin(d * 17)) * 5 + (e > 0.6 ? 60 * (d - 0.33) : 0); a = Math.sin(d * 34) * 0.7 + (Math.floor(d * 11) % 2 ? Math.PI : 0); }          // (flops on the key)
  else if (look === 'leaf') { dx = Math.sin(d * 11) * 9; dy = 46 * d; a = Math.cos(d * 11) * 0.9; }          // (no wind: it sways down)
  else if (look === 'lark' || look === 'wisp') { dx = 0; dy = 8 * d; a = 0; pressSmoke(x, y - 3, d, 0.55); }          // (goes out)
  else if (look === 'drop') { const w = Math.round(3 + 12 * easeOut(Math.min(1, e * 3))); g.save(); g.globalAlpha = 1 - e * e; g.fillStyle = INK; g.fillRect(x - w - 1, y - 3, w * 2 + 3, 4); g.fillStyle = HOP_ASH[2]; g.fillRect(x - w, y - 2, w * 2 + 1, 2); g.fillStyle = HOP_ASH[3]; g.fillRect(x - w + 2, y - 2, w, 1); g.restore(); return; }          // (splats)
  g.save(); g.globalAlpha = 1 - e * e; hopPix(g, Math.round(x + dx), Math.round(y - 3 + dy), (put, line) => HOP_DRAW[look](put, line, HOP_ASH, a, look === 'lark' ? 0 : d * 3, { p: d * 4 })); g.restore();
}
const HOP_END = 0.7;
function hopEnd(K, d, t) {
  // K: for each key { x, y (its top edge), look, T }
  if (d < 0 || d >= HOP_END) return; const g = UI.g, n = K.length;
  const put1 = (k, x, y, a, q, b = { p: 0 }) => { g.save(); g.globalAlpha = 1 - q * q * q; hopPix(g, Math.round(x), Math.round(y), (put, line) => HOP_DRAW[k.look](put, line, k.T, a, t, b)); g.restore(); };
  if (K.some(k => k.look === 'spark' || k.look === 'bolt') && d < 0.34) {          // one great bolt runs the whole row
    const s = K.filter(k => k.look === 'spark' || k.look === 'bolt'), T = s[0].T, f = Math.floor(d * 24), xa = s.length > 1 ? s[0].x - 26 : s[0].x - 46, xb = s.length > 1 ? s[s.length - 1].x + 26 : s[0].x + 46, y = s[0].y - 6, N = 9, Q = Math.min(1, d * 14), pt = j => [lerp(xa, xb, j / N), y + (j % N ? (hash2(f, j, 91) - 0.5) * 17 : 0)];
    g.save(); g.globalAlpha = 1 - Math.max(0, d - 0.2) / 0.14; for (const [c, w] of [[T[1], 5], [T[2], 3], ['#ffffff', 1]]) for (let j = 0; j < Math.floor(N * Q); j++) pressLine(...pt(j), ...pt(j + 1), c, w); g.restore();
  }
  K.forEach((k, i) => {
    const u = Math.max(0, d - i * 0.03), q = Math.min(1, u / 0.6), L = k.look; if (q >= 1) return;
    if (L === 'lark') { const vx = 70 + 150 * u, x = k.x + 60 * u + 100 * u * u, y = k.y - 4 - 70 * u - 10 * Math.sin(u * 12 + i); put1(k, x, y, Math.atan2(-80, vx), q); }
    else if (L === 'wisp') { const a = u * 7 + i * TAU / n, r = 12 * Math.sin(Math.PI * q); put1(k, lerp(k.x, (K[0].x + K[n - 1].x) / 2, easeOut(q)) + Math.cos(a) * r, k.y - 5 - 34 * q + Math.sin(a) * r * 0.5, -Math.PI / 2, q); }
    else if (L === 'leaf') put1(k, k.x + 150 * u * u + 20 * u, k.y - 5 - 30 * u + Math.sin(u * 14 + i) * 5, Math.sin(u * 14 + i), q);
    else if (L === 'fish' || L === 'drop') { const vy = -130 + 520 * u, vx = L === 'fish' ? 40 : 0, y = k.y - 3 - 130 * u + 260 * u * u; if (u < 0.5) put1(k, k.x + vx * u, y, Math.atan2(vy, vx || 1), 0); else hopLand(g, L, k.T, k.x + vx * 0.5, k.y, 12, Math.min(u - 0.5, 0.2) * 1.3, i); }
    else if (L === 'stone') { const f = 0.13; if (u < f) put1(k, k.x, k.y - 4 - 40 * (1 - (u / f) * (u / f)), 0, 0); else { if (u - f < HOP_LAND) hopLand(g, 'stone', k.T, k.x, k.y, 12, u - f, i); put1(k, k.x, k.y - 4 + (u - f < 0.05 ? 1 : 0), 0, clamp((u - f) / 0.4, 0, 1)); } }
    else if (L === 'flake' || L === 'shard') for (let s = 0; s < 4; s++) { const a = -Math.PI * (0.14 + 0.24 * s) + (i % 2 ? 0.1 : -0.1), v = 78 * easeOut(Math.min(1, u * 2.2)); if (q < 0.1) continue; g.save(); g.globalAlpha = 1 - q * q; hopPix(g, Math.round(k.x + Math.cos(a) * v * 0.45), Math.round(k.y - 3 + Math.sin(a) * v * 0.45 + 60 * u * u), (put, line) => hopTurned(put, 6, a, (p, w) => { const W = p > 0 ? 2 * (1 - p / 5.5) : 2 * (1 + p / 3.5); return W > 0.2 && Math.abs(w) <= W ? (w < 0 ? k.T[3] : w < 0.6 ? '#ffffff' : k.T[2]) : 0; })); g.restore(); }          // (the ice bursts)
    else if (u < HOP_LAND) hopLand(g, L, k.T, k.x, k.y, 12, u, i);
  });
}

// (2026-12-13, the user: "it should have more of an impact/feedback on getting miss/clean/good") How a press went, on the
// key itself. Clean: a gold frame bursts off it, long rays. Good: one plain cream frame. Out of time: it breaks, red pieces fall.
function cueBurst(x, y, S, pd, grade) {
  const g = UI.g, cl = grade === 'clean', ok = cl || grade === 'good', LIFE = cl ? 0.24 : ok ? 0.18 : 0.4, e = pd / LIFE; if (e >= 1) return;
  g.save();
  if (!ok) {
    g.globalAlpha = 1 - e * e;
    for (let k = 0; k < 8; k++) { const s = k % 2 ? 1 : -1, vx = s * (14 + 9 * (k >> 1)), px = Math.round(x + s * (3 + (k >> 1) * 2) + vx * pd), py = Math.round(y - 4 + (k % 3) * 5 - (50 - k * 3) * pd + 420 * pd * pd), w = 2 + k % 3; g.fillStyle = INK; g.fillRect(px - 1, py - 1, w + 2, 5); g.fillStyle = k % 3 ? '#e0403c' : '#ff8a7a'; g.fillRect(px, py, w, 3); }
    return g.restore();
  }
  const q = easeOut(e), r = Math.round((cl ? 9 : 5) * q), w = S + 3 + r * 2, h = S + r * 2, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2), T = cl && e < 0.6 ? 2 : 1;
  const frame = (o, c, th) => { g.fillStyle = c; for (let j = -o; j < h + o; j++) { const dx = Math.round(4 * (1 - j / h)); if (j < th - o || j >= h + o - th) g.fillRect(x0 + dx - o, y0 + j, w + o * 2, 1); else { g.fillRect(x0 + dx - o, y0 + j, th, 1); g.fillRect(x0 + dx + w + o - th, y0 + j, th, 1); } } };
  g.globalAlpha = 1 - e * e; frame(1, INK, T + 2); frame(0, cl ? (e < 0.3 ? '#ffffff' : HOT[0]) : CREAM, T);
  if (cl) for (let k = 0; k < 10; k++) {          // rays, every other one long
    const an = k * Math.PI / 5 + 0.31, r0 = S / 2 + 8 + 18 * q, l = (k % 2 ? 5 : 10) * (1 - e); for (let j = 0; j <= l; j++) { g.fillStyle = j < l / 2 ? '#ffffff' : HOT[1]; g.fillRect(Math.round(x + Math.cos(an) * (r0 + j) * 1.15), Math.round(y + Math.sin(an) * (r0 + j) * 0.85), 2, 2); }
  }
  g.restore();
}

// how a press was judged, beside it. It slams in large and settles: CLEAN big and gold on a hot streak, GOOD plain and cream,
// MISS big and red, shaking, and it drops away
const CUE_WORD = 0.55;
function cueWord(word, x, y, grade, age) {
  const g = UI.g, cl = grade === 'clean', ok = cl || grade === 'good'; if (age < 0 || age >= CUE_WORD) return;
  const n = (cl || !ok ? 2 : 1) + (age < 0.045 ? 1 : 0), T = bigText(word, n, age < 0.045 ? '#ffffff' : cl ? HOT[0] : ok ? CREAM : '#ff6a5a', { outline: cl ? HOT[4] : INK, ow: n > 1 ? 2 : 1 });
  const out = Math.max(0, (age - 0.4) / (CUE_WORD - 0.4)), sh = !ok && age < 0.24 ? (Math.floor(age * 40) % 2 ? 2 : -2) : 0, cy = y + 5 + (ok ? 0 : 14 * out * out);
  g.save(); g.globalAlpha *= 1 - out;
  if (cl) { const W = Math.round((T.tw + 22) * ease(age, 0.09)); for (let i = 0; i < W; i++) { const th = Math.max(1, Math.round(5 * (1 - i / (T.tw + 22)))); g.fillStyle = HOT[3]; g.fillRect(Math.round(x - 10 + i), Math.round(cy + T.th / 2 - 3 - i * 0.07), 1, th); g.fillStyle = HOT[1]; g.fillRect(Math.round(x - 10 + i), Math.round(cy + T.th / 2 - 3 - i * 0.07), 1, 1); } }
  drawT(g, T, Math.round(x + sh), Math.round(cy - T.th / 2)); g.restore();
}

// The ring on a plain blow (main.js): an ember mark on the point of contact, and four hot corners closing on it over
// the old ring's size r (null: not closing yet). It flashes cream inside the judge's clean window.
function cueRing(x, y, r, input, now, a) {
  plateSeen(x, y, Math.max(18, (r || 0) + 6));          // (2026-12-15: and from over the ring on an enemy standing high)
  { const H = input !== 'dodge' && typeof heroPress === 'function' && heroPress(a); if (H) return cueHeroRing(H, a, x, y, r, now); }          // (2026-12-13: the hero's own shapes, js/heropress.js)
  { const D = a && a.actor.kind === 'duelist' && DUEL_LOOK[a.id]; if (D && D.ring && input !== 'dodge') return cueDuelRing(D, x, y, r, now); }          // (2026-12-13: his own blades)
  const g = UI.g, X = Math.round(x), Y = Math.round(y);
  const col = input === 'dodge' ? '#ff6a5a' : input === 'hold' ? HOT[2] : HOT[1];
  // the mark: a small diamond, ink-edged so it reads on any field
  const dm = (s, c) => { g.fillStyle = c; for (let j = -s; j <= s; j++) { const w = s - Math.abs(j); g.fillRect(X - w, Y + j, w * 2 + 1, 1); } };
  dm(5, INK); dm(4, now ? CREAM : HOT[3]); dm(2, now ? '#ffffff' : col);
  if (r === null) return;
  const d = Math.round(r * 0.72), L = Math.max(3, Math.round(4 + r * 0.08));
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = X + sx * d, cy = Y + sy * d;
    g.fillStyle = INK; g.fillRect(cx - (sx > 0 ? L : 0) - 1, cy - 1, L + 2, 4); g.fillRect(cx - 1, cy - (sy > 0 ? L : 0) - 1, 4, L + 2);
    g.fillStyle = now ? CREAM : col; g.fillRect(cx - (sx > 0 ? L - 1 : 0), cy, L, 2); g.fillRect(cx, cy - (sy > 0 ? L - 1 : 0), 2, L);
  }
}
// a press on the ring answered at once: sparks off the mark (clean: more, further), or a grey shake out of time
function cueRingHit(x, y, d, grade, a, i) {
  { const D = a && a.actor.kind === 'duelist' && DUEL_LOOK[a.id]; if (D && D.ring && (grade === 'clean' || grade === 'good')) { UI.g.globalAlpha = 1; if (a.blows.length > 1 && i === a.blows[a.blows.length - 1].i && a.blows.every(q => q.grade === 'clean')) pressStroke(x - 52, x + 52, y, d * 1.5, PRESS_GOLD); return pressCut(D.cut, x, y, d * PRESS_CUT / 0.22, i, grade === 'clean'); }          // (every thrust clean: one long stroke through them)
    if (D && D.ring) { UI.g.globalAlpha = 1; return pressBreak('foil', x, y - 8, d * 1.4, null); } }          // (out of time: the blade snaps)
  const g = UI.g, k = d / 0.22, cl = grade === 'clean', ok = cl || grade === 'good';
  g.save(); g.globalAlpha = 1 - k;
  if (ok) { const n = cl ? 10 : 6, r = 7 + k * (cl ? 24 : 14); for (let j = 0; j < n; j++) { const an = j * Math.PI * 2 / n + 0.39; g.fillStyle = j % 2 ? '#ffffff' : HOT[1]; g.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r), 2, 2); } }
  else { const sx = Math.round(x + (Math.floor(d * 40) % 2 ? 2 : -2) * (1 - k)); g.fillStyle = '#8a7a76'; g.fillRect(sx - 4, Math.round(y) - 4, 9, 1); g.fillRect(sx - 4, Math.round(y) + 4, 9, 1); }
  g.restore();
}

// ---------------------------------------------------------------- panels
// a panel: a coal slab leaning like the rest, a near-black shadow, a hot hairline along its top
function kitPanel(x, y, w, h, o = {}) {
  const g = UI.g, lean = o.lean === undefined ? 8 : o.lean;
  slab(g, x + 4, y + 4, w, h, lean, 'rgba(5,4,10,0.85)');
  slab(g, x, y, w, h, lean, o.fill || 'rgba(14,10,11,0.94)');
  g.fillStyle = o.edge || HOT[3]; g.fillRect(Math.round(x + lean), Math.round(y), Math.round(w - 2), 1);
  g.fillStyle = o.edge || HOT[3]; g.fillRect(Math.round(x + lean * (1 - 6 / h)) + 4, Math.round(y) + 6, 2, Math.max(2, Math.round(h) - 12));
}

// ---------------------------------------------------------------- the party's plates (top right)
// One plate a fighter, stacked down the right of the sky: face with the ultimate's ring, name and effects, health,
// Kindle, Focus and their own gauge. The one choosing is heated steel and pushed out. Everything the old panel showed is
// here, with its hover notes. PLATE is also what the lessons point at (coach.js, coachRect).
const PLATE = { x: AW - 214, y: 42, w: 206, h: 25, step: 27 };
function plateAt(i) { return { x: PLATE.x + Math.min(i * 4, 4), y: PLATE.y + i * PLATE.step, w: PLATE.w, h: PLATE.h }; }
function plateGaugeX(p) { return p.x + 36 + FOCUS_MAX * 8 + 6; }

// A fighter's own gauge (Heat, Echoes, Steady, Resonance, Marks) from (gx, y), with its hover note: on their plate and by
// the menu (menuFocus).
function ownGauge(F, u, gx, y, t, off) {
  const gy = y + 3;
  if (u.heatMax) heatPips(u, gx, y, 9, t);
  if (u.echoMax) echoPips(u, gx, gy, 9, t);
  if (u.steadyMax) for (let q = 0; q < u.steadyMax; q++) gaugeDiamond(gx + q * 9, gy, q < u.steady ? PFX.archer : null, upSteadyFull(u) && Math.floor(t * 6) % 3 === 0);
  if (u.chimeMax) for (let q = 0; q < u.chimeMax; q++) gaugeDiamond(gx + q * 9, gy, q < u.chime ? PFX.healer : null, u.chime >= u.chimeMax && Math.floor(t * 6) % 3 === 0);
  const gt = (n, max, id, left) => Tips.add(gx - 4, y - 2 + off, max * 9, 10, GLOSS[id].name + ' ' + n + '/' + max, GLOSS[id].short, id, left);
  if (u.heatMax) gt(Math.floor((u.heat || 0) / 2), u.heatMax / 2, 'heat', burnChance(u) ? Math.round(burnChance(u) * 100) + '% Burn chance per hit' : '');
  if (u.echoMax) gt((u.echoes || []).length, u.echoMax, 'echoes');
  if (u.steadyMax) gt(u.steady || 0, u.steadyMax, 'steady');
  if (u.chimeMax) gt(u.chime || 0, u.chimeMax, 'resonance');
  if (u.markMax) {
    const mt = F.living('enemy').reduce((b, e) => (e.marks || 0) > (b ? b.marks || 0 : 0) ? e : b, null), mk = mt ? mt.marks : 0, gd = mt ? Math.min(mk, mt.gold || 0) : 0;
    for (let q = 0; q < u.markMax; q++) gaugeDiamond(gx + q * 9, gy, q < mk ? (q < gd ? GOLD_TONES : PFX.duelist) : null, mk >= u.markMax && Math.floor(t * 6) % 3 === 0);
    Tips.add(gx - 4, y - 1 + off, u.markMax * 9, 9, mt ? marksTitle(mt) : 'Marks', mt ? marksNote(F, mt) : 'No enemy has Marks.', 'marks');
  }
}
// (2026-12-13, the user: "on the skill menu, maybe you could have a little ui that shows your focus closer to that side of
// the screen? its a bit looking left right consistently") The chooser's Focus on a small slab from (x, y), beside their name over
// the list, and the healer's Resonance after it, since her moves are paid in it. As on the plate, what the chosen move spends blinks; what it is short of is a flat red one.
// need, res: the Focus and the Resonance it costs. Returns where the slab ends.
function menuFocus(F, u, x, y, t, need, res) {
  const g = UI.g, n = u.chimeMax || 0, w = 12 + FOCUS_MAX * 8 + (n ? 8 + n * 9 : 0) + 6, blink = Math.floor(t * 5) % 2, cost = Math.min(need, u.focus), short = need > u.focus;
  slab(g, x + 2, y + 2, w, 13, 5, 'rgba(5,4,10,0.85)'); slab(g, x, y, w, 13, 5, 'rgba(14,10,11,0.92)');
  g.fillStyle = HOT[3]; g.fillRect(x, y + 12, w - 5, 1);
  for (let q = 0; q < FOCUS_MAX; q++) {
    const have = q < u.focus, spend = have && !short && q >= u.focus - cost;
    focusPip(x + 9 + q * 8, y + 3, have ? (spend ? (blink ? '#fff6dc' : '#ff9a4a') : '#ffd27a') : null);
    if (!have && short && q < need) for (const [i, j] of EMBER) uiPx(x + 10 + q * 8 + i, y + 3 + j, blink ? '#c8283a' : '#7a1a24');          // (flat, no bright tip: not one they have)
  }
  Tips.add(x + 6, y, FOCUS_MAX * 8, 13, 'Focus ' + u.focus + '/' + FOCUS_MAX, GLOSS.focus ? GLOSS.focus.short : 'Skills cost Focus.', 'focus');
  if (n) {
    const gx = x + 9 + FOCUS_MAX * 8 + 8;
    ownGauge(F, u, gx, y + 3, t, 0);
    if (res && res <= u.chime && blink) for (let q = u.chime - res; q < u.chime; q++) gaugeDiamond(gx + q * 9, y + 6, PFX.healer, true);
  }
  return x + w;
}

// The same little insignia travels with each fighter from their commands to
// their plate. Four tones, indexed into the fighter's existing menu palette.
const TURN_MARKS = {
  hero: [  // a tongue of flame
    '      2', '     12', '    112  3', ' 2  012  2', ' 12201122',
    ' 21101112', ' 21000112', ' 12001012', '  1000112', '  310012', '    22',
  ],
  mage: [  // frost crystal
    '     1', '   2 0 2', ' 1  101  1', '  01 0 10', ' 2  101  2',
    '10000000001', ' 2  101  2', '  01 0 10', ' 1  101  1', '   2 0 2', '     1',
  ],
  duelist: [  // rapier and glint
    '          0', '   1     01', '  101   01', '   1   02', '      02',
    ' 2   02', '  1 02', '  201', '  0221', ' 1   2', '2',
  ],
  archer: [  // a fletched arrow
    '      00001', '        001', '       01 2', '      01  2', '     01   2',
    '    01', ' 2 01', ' 201', '20222', '02', '2',
  ],
  healer: [  // handbell
    '    111', '    1 2', '   10012', '  1011222', '  1011222',
    '  1011222', '  1112222', ' 012222223', '10000000001', '    12', '    22',
  ],
};
function turnMark(kind, x, y, colors) {
  const rows = TURN_MARKS[kind];
  if (!rows) return;
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) if (row[i] !== ' ') uiBox(x + i, y + j, 1, 1, colors[row[i]]);
  }
}
function fightFace(u) {
  return pic(`face.${u.kind}.${faceState(u)}.20`, 1) || pic(`face.${u.kind}.normal.20`, 1);
}
const fightName = u => (u.kind === 'hero' ? KITS.hero.name : u.name).toUpperCase();
const FRIEND_AIM = '#85f5cc', FOE_AIM = '#ffe08c';

// Keep the portrait, name and personal mark together when the list collapses
// to one action. The face is cropped vertically to keep its native pixel grid.
function turnBadge(u, x, y) {
  const g = UI.g, name = fightName(u), face = fightFace(u);
  const label = bigText(name, 1, HOT[0], { outline: INK }), nx = x + (face ? 27 : 8);
  const edge = nx + label.tw + 4, end = edge + 18;
  slab(g, x, y, end - x, 16, 5, INK);
  slab(g, x + 1, y + 1, end - x - 2, 14, 5, HOT[4]);
  uiBox(x, y + 15, end - x, 1, HOT[2]);
  if (face) {
    uiBox(x + 3, y - 2, 22, 20, INK);
    g.drawImage(face, 0, 1, 20, 18, x + 4, y - 1, 20, 18);
    uiBox(x + 4, y + 17, 20, 1, HOT[1]);
  }
  drawT(g, label, nx, y + 2);
  slab(g, edge - 2, y + 1, 19, 14, 5, INK);
  turnMark(u.kind, edge + 3, y + 2, HOT);
  return end + 3;
}

// A small upward point at the actor's feet. Targets use open corners instead.
// Leave the bottom key prompts and the action itself completely clear.
function turnPoint(u) {
  const v = View.of(u);
  if (!v || v.alpha <= 0 || u.down) return;
  const p = View.toUI(v.x, v.y), x = Math.round(p.x), y = Math.round(p.y) + 3;
  if (y > AH - 39) {
    // On the lowest rank the prompt is directly under their boots.
    const ax = x - 27, ay = y - 16;
    for (let i = -4; i <= 4; i++) {
      const tip = ax - Math.abs(i);
      uiBox(tip - 2, ay + i, 7, 1, INK);
      uiBox(tip, ay + i, 3, 1, Math.abs(i) <= 2 ? HOT[0] : HOT[2]);
    }
    return;
  }
  for (let i = 0; i < 5; i++) uiBox(x - i - 1, y + i - 1, i * 2 + 3, 3, INK);
  for (let i = 0; i < 5; i++) {
    uiBox(x - i, y + i, i * 2 + 1, 1, i < 3 ? HOT[0] : HOT[2]);
  }
  for (const dx of [-14, 6]) {
    uiBox(x + dx - 1, y + 3, 10, 3, INK);
    uiBox(x + dx, y + 4, 8, 1, HOT[2]);
  }
}

// the ring as it is when nothing is running round it: kept, one picture for each length and colour (2026-12-30: 40 squares for each fighter in every picture)
const RING_ART = new Map();
function ringArt(ring, col) {
  let n = 0; while (n < 40 && n / 40 <= ring) n++; const key = n + col; let c = RING_ART.get(key); if (c) return c; if (RING_ART.size > 200) RING_ART.clear();
  c = document.createElement('canvas'); c.width = c.height = 30; const g = c.getContext('2d'); for (let q = 0; q < 40; q++) { const an = -Math.PI / 2 + q / 40 * Math.PI * 2; g.fillStyle = q < n ? col : '#2a1e1c'; g.fillRect(Math.round(14 + Math.cos(an) * 12), Math.round(14 + Math.sin(an) * 12), 2, 2); }
  RING_ART.set(key, c); return c;
}
drawParty = function (t, off) {
  const F = App.F, hs = F.units.filter(q => q.side === 'hero'), g = UI.g, AIM = View.aimOf(F), aimed = AIM && !(View.slowK(t) > 0) ? AIM.units : [];
  const inK = uiEase(UIA.since('fight', F) - 0.3, 0.18), blink = Math.floor(t * 5) % 2, cost = Menu.previewCost();
  const lost = F.over === 'lost' && App.overAt ? clamp((App.wall - App.overAt - overWait(F)) / 0.3, 0, 1) : 0;          // (2026-12-23: with three of them it showed through behind the DEFEATED banner's words)
  const sc = Math.max(View.sceneHide ? View.sceneHide(F, t) : 0, clamp((off || 0) / 76, 0, 1), lost); off = 0;          // (a scene has the screen: out to the right, not down across it. 2026-12-23: a finisher and a counter too: it slid down through the enemies and their numbers, from when it stood at the bottom)
  const slide = Math.round(Math.max(1 - inK, sc) * 240);
  g.save(); g.translate(slide, off || 0);
  const busy = plateBusy(F, t, off || 0);
  hs.forEach((u, i) => {
    const P = plateAt(i), mine = F.turn === u && F.phase === 'menu' && !!Menu.mode && !F.over;
    const age = UIA.since('plate.' + u.id, mine, UIA.now()), k = mine ? uiBack(age, 0.24) : 0;
    const fa = plateFade(u, busy(P), t); if (fa < 1) g.globalAlpha = fa;
    const x = Math.round(P.x - k * 10), y = P.y, w = P.w, h = P.h, v = View.of(u), name = fightName(u);
    const picked = Menu.mode === 'target' && Menu.aims(u);
    const colors = mine && THEMES[u.kind] ? THEMES[u.kind].hot : HOT;
    Menu.nameHits.push([u, x + slide, y, w + (mine ? 10 : 8), h]);
    slab(g, x + 3, y + 3, w, h, 8, 'rgba(5,4,10,0.85)');
    if (mine) {
      withTheme(u.kind, () => blade(g, x, y - 1, w, h + 2, 8, 0, steel));
      slab(g, x + w - 8, y + 4, 16, 17, 4, INK);
      turnMark(u.kind, x + w - 4, y + 7, colors);
    } else slab(g, x, y, w, h, 8, 'rgba(14,10,11,0.92)');
    if (picked) {
      // The friendly target and the actor can be two different fighters.
      slab(g, x, y, w, h, 8, 'rgba(68,230,174,0.12)');
      slab(g, x, y + 2, 3, h - 4, 6, FRIEND_AIM);
      uiBox(x + 35, y, w - 31, 1, FRIEND_AIM);
    }
    if (aimed.includes(u)) {
      slab(g, x, y, w, h, 8, 'rgba(215,52,33,0.24)');
      slab(g, x - 7, y + 3, 4, h - 6, 3, blink ? '#ff5a4a' : '#c8283a');
      uiBox(x + 8, y, w - 8, 1, '#ff8266');
    }          // an enemy goes for them
    // the face, and the ultimate's ring round it (FFX's gauge)
    const fx = x + 10, fy = y + 2;
    if (F.odOn && KITS[u.kind].ult && !u.down) {
      // (2026-12-23) what it gains runs round the ring, white-hot, and cools: a break fills everyone's at once and it was a jump nobody saw
      const RG = ringGain(v, clamp((u.od || 0) / OD_MAX, 0, 1)), ring = RG.at, full = ring >= 1, hot = full && Math.floor(t * 6) % 2 === 0;
      if (!(RG.heat > 0) && g.globalAlpha === 1) g.drawImage(ringArt(ring, hot ? '#ffffff' : full ? HOT[0] : HOT[2]), fx - 4, fy - 4); else
      for (let q = 0; q < 40; q++) { const f = q / 40, an = -Math.PI / 2 + f * Math.PI * 2, nw = f <= ring && f > RG.from && RG.heat > 0; if (nw && RG.heat > 0.5) { g.fillStyle = HOT[1]; g.fillRect(Math.round(fx + 10 + Math.cos(an) * 13), Math.round(fy + 10 + Math.sin(an) * 13), 2, 2); } g.fillStyle = f <= ring ? (hot || (nw && RG.heat > 0.4) ? '#ffffff' : full || nw ? HOT[0] : HOT[2]) : '#2a1e1c'; g.fillRect(Math.round(fx + 10 + Math.cos(an) * 12), Math.round(fy + 10 + Math.sin(an) * 12), 2, 2); }
      Tips.add(fx - 3, fy - 3, 26, 26, 'ULTIMATE ' + (full ? 'READY' : Math.floor(u.od) + '%'), OD_MODES[u.odMode].name + ': ' + OD_MODES[u.odMode].short, 'ultimate');
    }
    g.fillStyle = '#05040a'; g.fillRect(fx, fy, 20, 20);
    const fc = fightFace(u);
    if (fc) { g.save(); if (u.down) g.globalAlpha = 0.4; g.drawImage(fc, fx, fy); g.restore(); }
    // name; effects after it; health on the right
    const low = !u.down && u.hp < u.hpMax * 0.25, pulse = low && Math.floor(t * 3) % 2 === 0;
    const nw = uiText(name, x + 36, y + 9, { color: u.down ? HY.faint : pulse ? '#ff5a4a' : picked ? FRIEND_AIM : mine ? colors[1] : low ? '#ff9a8a' : CREAM, track: 1 });
    if (u.down) uiText(u.ofrBed ? 'ASLEEP' : 'DOWN', x + 42 + (nw || uiTextW(name, { track: 1 })), y + 9, { color: u.ofrBed ? '#9ab4e8' : '#e8503a' });
    else statusRow(F, u, x + 42 + (nw || uiTextW(name, { track: 1 })), y + 6, off || 0, 58);
    const hpNow = shownHp(u, v, t); uiText(hpNow + ' / ' + u.hpMax, x + w - 12, y + 9, { color: u.down ? HY.faint : u.hp / u.hpMax < 0.3 ? '#ff8a6e' : HOT[0], align: 'right' });
    uiBar(x + 36, y + 12, w - 50, 3, hpNow / u.hpMax, low ? '#ff6a5a' : HY.hp, v ? (hpNow < u.hp ? hpNow : v.hpLag) / u.hpMax : u.hp / u.hpMax);
    lowHpPulse(u, x + 36, y + 12, w - 50, 3, t);
    // Kindle: a thin line under their health in their colour
    if (F.kindle && !u.down && KINDLE[u.kind]) {
      const T = KINDLE[u.kind].tones, kk = clamp((u.kin || 0) / KINDLE_MAX, 0, 1), hot = u.kindled || kk >= 1, KW = w - 50;
      uiBox(x + 36, y + 16, KW, 1, '#2a2030'); if (kk > 0) uiBox(x + 36, y + 16, Math.round(KW * kk), 1, hot && Math.floor(t * 6) % 2 ? T[0] : T[2]);
      Tips.add(x + 36, y + 14 + (off || 0), KW, 4, u.kindled ? 'Kindled: ' + u.kindled + ' turns left' : 'Kindle ' + Math.floor(kk * 100) + '%', kindleSays(u.kind));
    }
    // Focus (what the chosen move would spend blinks), then their own gauge
    for (let q = 0; q < FOCUS_MAX; q++) {
      const have = q < u.focus, spend = mine && have && q >= u.focus - cost;
      focusPip(x + 36 + q * 8, y + 18, have ? (spend ? (blink ? '#fff6dc' : '#ff9a4a') : '#ffd27a') : null);
      focusPop(u, q, x + 36 + q * 8, y + 18);
    }
    ownGauge(F, u, plateGaugeX({ x }), y + 18, t, off || 0);
    if (u.brace) uiText('BRACED', x + w - 12, y + 23, { color: HOT[1], align: 'right' });
    g.globalAlpha = 1;
  });
  g.restore();
};
// (2026-12-15, the user: the plates "get in the way of qtes sometimes") while a move plays out, a plate with press keys
// under it (QTE_SEEN, skillfx.js), or the head of anyone in the move, fades to a ghost of itself and comes back after
// Every key cap and blow ring says where it stood (cueKey, cueRing; qteDraw too, skillfx.js QTE_SEEN). The HUD draws
// the plates before the cues, so a frame's plates go by the frame before's keys; a stamp older than 0.2 s (the plates
// were hidden a while) is dropped.
// (2026-12-23) a thrown bottle heals when it breaks on them, not as it leaves the hand: until then their HP is shown as it was (partyfx.js item)
const shownHp = (u, v, t) => (v && v.hpHold && t < v.hpHold.until && t > v.hpHold.t0 - 0.1 ? Math.min(u.hp, v.hpHold.hp) : u.hp);
// a ring's gain as it is shown: from (where it stood), at (how far it has run), heat (1 as it gains, 0 once it has cooled)
function ringGain(v, od) {
  if (!v) return { from: 1, at: od, heat: 0 }; const now = UIA.now(); let R = v.ringG;
  if (!R || od < R.to) R = v.ringG = { from: od, to: od, t0: -9 };
  else if (od > R.to + 0.001) { const s = clamp((now - R.t0) / 0.4, 0, 1); v.ringG = R = { from: s < 1 ? R.from : R.to, at0: R.from + (R.to - R.from) * s, to: od, t0: now }; }
  const s = clamp((now - R.t0) / 0.4, 0, 1), a0 = R.at0 != null ? R.at0 : R.from; return { from: R.from, at: a0 + (R.to - a0) * (1 - (1 - s) * (1 - s)), heat: clamp(1 - (now - R.t0 - 0.45) / 0.5, 0, 1) * (R.t0 > 0 ? 1 : 0) };
}
const PLATE_SEEN = [];
const plateClock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
function plateSeen(x, y, r) { if (PLATE_SEEN.length < 200) PLATE_SEEN.push({ x, y, r: r || 16, w: plateClock() }); }
function plateBusy(F, t, off) {
  const now = plateClock(), pts = [];
  if (F.phase !== 'menu') {          // (on the menu turn the plates always stand whole)
    for (const e of PLATE_SEEN) if (now - e.w < 0.2) pts.push({ x: e.x, y: e.y, r: e.r * 0.6 + 6 });
    if (typeof QTE_SEEN !== 'undefined') for (const e of QTE_SEEN) if (Math.abs(e.t - t) < 0.12) pts.push({ x: e.x, y: e.y, r: 16 });
    const a = F.act;
    if (a) {
      // the heads of everyone in the move, and an enemy's name tag over it
      const who = [a.actor, a.target, ...(a.blows || []).map(b => b.tgt)].filter(Boolean);
      for (const u of new Set(who)) {
        const v = View.of(u); if (!v) continue;
        const p = View.toUI(v.x, v.y + (v.lift || 0) - ((v.art && v.art.tall) || 40));
        pts.push({ x: p.x, y: p.y, r: 22 });
      }
      // (2026-12-23) the whole body of an enemy that is attacking, not its head alone: a wing or a leap from the top right
      // went behind the plates, and that is the thing being watched
      const A = a.actor.side !== 'hero' && !a.done && View.of(a.actor);
      if (A && A.art) {
        const hov = A.art.floats && A.p && A.p.hov ? A.p.hov * 1.25 : 0, PP = typeof Portraits !== 'undefined' ? Portraits.of(A.u) : null, h = hov ? (A.art.tagUp || 46) : clamp(A.art.tall || (PP ? -PP.oy : 40), 24, 130);
        const w = clamp(A.art.wide || (PP ? PP.w * 0.4 : h * 0.5), 14, 90), y = A.y + Math.min(0, A.lift || 0) - (A.p && A.p.jy || 0) - hov, T = View.toUI(A.x, y - h), C = View.toUI(A.x + w, y), rw = Math.abs(C.x - T.x);
        for (let i = 0; i <= 3; i++) for (const k of [-0.7, 0, 0.7]) pts.push({ x: T.x + rw * k, y: lerp(T.y, C.y, i / 3), r: Math.max(8, rw * 0.3) });
      }
    }
  }
  PLATE_SEEN.length = 0;
  if (typeof QTE_SEEN !== 'undefined') QTE_SEEN.length = 0;
  return P => pts.some(q => q.x + q.r > P.x && q.x - q.r < P.x + P.w && q.y + q.r > P.y + off && q.y - q.r < P.y + P.h + off);
}
const FOE_CARD = { x: 0, y: 0, w: 0, h: 0, t: -9 };
// (2026-12-24) a spoken line that would be printed across that card goes under it (x: its middle, hw: half as wide as it is, y: where it's written)
const offCard = (x, hw, y) => { const C = FOE_CARD, n = plateClock() - C.t; return n >= 0 && n < 0.1 && y > C.y && y - 9 < C.y + C.h && x + hw > C.x && x - hw < C.x + C.w ? C.y + C.h + 12 : y; };
// where the press cue is drawn (the bar, the bells, the keys): on a tall enemy its name lay right under it, and neither could be read
const CUE_BOX = { x0: 0, x1: 0, y0: 0, y1: 0, t: -9 };
function cueBox(x0, x1, y0, y1) { Object.assign(CUE_BOX, { x0, x1, y0, y1, t: plateClock() }); }
// Occupied rectangles in HUD pixels, shared by names, hover descriptions and quiet notices.
const TAG_ROW = [];
function fightObstacles(F) {
  const blocks = [], party = F.units.filter(u => u.side === 'hero').length;
  const now = plateClock(), Q = CUE_BOX, C = FOE_CARD;
  if (party) blocks.push([PLATE.x - 14, PLATE.y - 3, AW, party * PLATE.step + 6]);
  if (now - C.t < 0.1 && now >= C.t) blocks.push([C.x, C.y, C.w, C.h]);
  if (now - Q.t < 0.1 && now >= Q.t) blocks.push([Q.x0, Q.y0, Q.x1 - Q.x0, Q.y1 - Q.y0]);
  if (Tutorial.on()) blocks.push([6, 35, 316, 55]);
  if (F.act && !Menu.mode) blocks.push([252, 124, 136, 36]); // the central timing grade
  if (Menu.mode === 'target') blocks.push([6, 108, 214, 138], [106, 34, 306, 70]);
  else if (Menu.mode === 'analyze') blocks.push([0, 88, 214, 232]);
  else if (Menu.mode) blocks.push([4, 91, 356, 85], [6, 174, 208, 148]);
  if (App.fightBoonHits?.length) blocks.push([6, 18, 102, 56]);
  for (const v of View.vis) {
    if (v.alpha <= 0 || v.u.down) continue;
    const u = v.u, art = v.art || {}, h = art.tall || 44, width = art.wide || (u.side === 'hero' ? 16 : 24);
    if (u.side === 'enemy' && (KITS[u.kind].boss || KITS[u.kind].topBar || u.aso)) blocks.push([110, 35, 300, 55]);
    const p = View.toUI(v.x - width, v.y + (v.lift || 0) - h), b = View.toUI(v.x + width, v.y + 4);
    // A flier's painted head can be well above its standing height.
    const tag = u.side === 'enemy' && v.tag && !art.tagFoot && !u.tagFoot ? View.toUI(v.tag.x, v.tag.y) : null;
    const top = tag ? Math.min(p.y, tag.y + (art.floats ? -6 : 7)) : p.y;
    blocks.push([p.x, top, b.x - p.x, b.y - top]);
    // Reserve the damage stack for the entire hit sequence. A tall target can fit
    // either its name or the hit results under the party plates, rarely both.
    const a = F.act;
    if (tag && ((a && (a.target === u || a.blows?.some(q => q.tgt === u))) ||
      View.nums.some(e => e.u === u && F.t >= e.t0 && F.t < e.t0 + e.life))) {
      const floor = tag.x > PLATE.x - 38 ? PLATE.y + party * PLATE.step + 3 : 36;
      const end = Math.max(floor + 30, tag.y - 17);
      blocks.push([tag.x - 40, Math.max(floor, end - 56), 80, Math.min(56, end - floor)]);
    }
  }
  return blocks.concat(TAG_ROW);
}

// Prefer a free spot near the hovered item. On a crowded stage, place the
// temporary note over other information before letting it cover a character.
function fightTipAt(item, w, h) {
  const obstacles = fightObstacles(App.F);
  const options = [[item.x, item.y - h - 9], [item.x, item.y + item.h + 8],
    [118, 40], [12, 40], [AW - w - 10, AH - h - 40], [12, 100], [216, 104]];
  const players = View.vis.filter(v => v.alpha > 0).map(v => {
    const p = View.toUI(v.x, v.y + (v.lift || 0));
    return [p.x - 24, p.y - 60, 48, 66];
  });
  let best, cost = Infinity;
  for (const [a, b] of options) {
    const x = clamp(Math.round(a), 10, AW - w - 10), y = clamp(Math.round(b), 38, AH - h - 38);
    const area = ([l, t, W, H]) => Math.max(0, Math.min(l + W, x + w + 4) - Math.max(l, x - 4)) * Math.max(0, Math.min(t + H, y + h + 3) - Math.max(t, y));
    const n = obstacles.reduce((n, r) => n + area(r), 0) + players.reduce((n, r) => n + 100 * area(r), 0) + 100 * area([item.x, item.y, item.w, item.h]);
    if (n < cost) { best = [x, y]; cost = n; }
    if (!n) break;
  }
  return best;
}

// Try the natural anchor first, then the edges of nearby obstacles and the space under
// this foe's feet. Reserve the *drawn* bounds, including optional numbers and effects.
function placeFoeTag(F, v, cx, top, aimed) {
  const u = v.u, half = Math.ceil(Math.max(74, uiTextW(u.name.toUpperCase()) + 18) / 2) + 3;
  const effects = !u.down && unitStatuses(F, u).length;
  const right = Math.max(half, u.cyl ? 80 : 0, Settings.foeHp ? 34 + uiTextW(String(Math.ceil(v.hpLag))) : 0,
    (u.marks || 0) * 7 - 24 + Math.min(72, effects * 15));
  // Hold the cursor's space open while aiming so a label cannot move out
  // from under the mouse as it becomes the target.
  const cursor = aimed || Menu.mode === 'target' || Menu.mode === 'analyze';
  const up = 14 + (u.broken ? 10 : 0) + (cursor ? 10 : 0), down = (u.marks || effects ? 20 : u.platesMax ? 17 : u.stagMax ? 11 : 7) + (u.platesMax ? 7 : 0);
  const w = half + right, h = up + down, blocks = fightObstacles(F);
  const x = clamp(Math.round(cx) - half, 4, AW - w - 4), y = clamp(Math.round(top) - up, 38, AH - h - 38);
  const feet = Math.round(View.toUI(v.x, v.y).y) + 7;
  // At the boundary of two free spaces, keep the same side through idle bobbing.
  const last = v.tagSlot;
  let best, score = Infinity;
  // A crowded fight tries a grid of obstacle edges. The width overlapping
  // each obstacle is the same for every row in a column.
  const active = [], widths = [], xs = [], ys = [];
  function tryColumn(raw) {
    if (Math.abs(raw - x) >= score) return;
    const a = clamp(Math.round(raw), 4, AW - w - 4);
    if (xs.includes(a)) return;
    xs.push(a);
    const cost = Math.abs(a - x), shift = last ? Math.abs(last.x - a) : 0;
    let n = 0;
    for (let i = 0; i < blocks.length; i++) {
      const r = blocks[i], dx = Math.min(r[0] + r[2] + 2, a + w) - Math.max(r[0] - 2, a);
      if (dx <= 0) continue;
      active[n] = r; widths[n++] = dx;
    }
    for (let j = 0; j < ys.length; j++) {
      const b = ys[j];
      let s = cost + Math.min(Math.abs(b - y), 42 + Math.abs(b - feet));
      if (last && shift + Math.abs(last.y - b) > 12) s += 8;
      if (s >= score) continue;
      for (let i = 0; i < n; i++) {
        const r = active[i], dy = Math.min(r[1] + r[3] + 2, b + h) - Math.max(r[1] - 2, b);
        if (dy > 0) { s += 500 + widths[i] * dy; if (s >= score) break; }
      }
      if (s < score) { score = s; best = [a, b, w, h]; if (!s) return; }
    }
  }
  // Keep the first occurrence of each rounded edge, so ties still favour
  // the same position. Duplicate obstacles still carry their full weight.
  function row(raw) {
    const b = clamp(Math.round(raw), 38, AH - h - 38);
    if (!ys.includes(b)) ys.push(b);
  }
  row(y); row(feet);
  for (const r of blocks) { row(r[1] - h - 3); row(r[1] + r[3] + 3); }
  tryColumn(x);
  if (score) for (const r of blocks) {
    tryColumn(r[0] - w - 3);
    tryColumn(r[0] + r[2] + 3);
  }
  v.tagSlot = { x: best[0], y: best[1] };
  TAG_ROW.push(best);
  const px = best[0] + half, py = best[1] + up;
  TAG_AT[u.id] = { x: px, y: py, box: best };
  return [px, py];
}
// Use this frame's reserved space, including statuses, even if the renderer was
// slow between the name pass and the number pass.
const TAG_AT = {};
function tagFloor(u, x, top, bottom) {
  const tag = TAG_AT[u.id];
  if (!tag || !TAG_ROW.includes(tag.box)) return 0;
  const [l, y, w, h] = tag.box;
  return x + 24 > l && x - 24 < l + w && top < y + h + 4 && bottom > y - 4 ? y + h + 8 : 0;
}
// how far down the numbers over an enemy must start so they don't cover the party's plates: under them, and under its own name if that is there too
function plateFloor(F, x, top, bottom, tagY) {
  const n = F ? F.units.filter(q => q.side === 'hero').length : 0; if (n < 2 || x + 38 < PLATE.x) return 0;
  const y1 = PLATE.y + (n - 1) * PLATE.step + PLATE.h + (F.five ? 11 : 0) + 3; if (top >= y1) return 0;
  return tagY - 12 >= y1 - 8 && tagY < y1 + 40 ? tagY + 14 : y1;
}
const PLATE_FADE = {};
function plateFade(u, hid, t) {
  const S = PLATE_FADE[u.id] || (PLATE_FADE[u.id] = { k: 1, t });
  const dt = clamp(t - S.t, 0, 0.1); S.t = t;
  S.k = hid ? Math.max(0.22, S.k - dt * 8) : Math.min(1, S.k + dt * 4);
  return S.k;
}

// the party's plates went up to the top right, so nothing at the bottom left lifts the menu any more
Menu.lift = function () { return 0; };

// ---------------------------------------------------------------- the command menu
// The concept's list: a column of leaning blades at the bottom left, the chosen one long, heated steel with its name big;
// the rest coal with a hot stripe. Same rows, keys and mouse as before (Menu.rows / confirm / back); only the look and
// where each row sits changed. Up / Down (and Left / Right) walk the list.
const MENU2 = {
  count: 6,
  first(i) { return Math.floor(i / this.count) * this.count; },
  at(mode, n) {
    const main = mode === 'main', step = main ? 19 : 18;
    // One origin across commands, skills, items and swaps, including the last short page.
    const at = { x: 12, y: 189, step, stag: main ? 5 : 2, slope: main ? -0.08 : -0.06, side: 1, n: 1, n2: 2, minW: main ? 112 : 148 };
    Object.assign(at, { punch: 6, pad: 36, selTag: main || mode === 'items' || mode === 'swap' || mode === 'swapOut' });
    // A long name uses smaller type, but the selected row keeps the same
    // height. It must cover the row the pointer just entered from either side.
    at.selH = 30;
    at.extra = at.selH - 14 - 3;
    return at;
  },
  // (2026-12-12) how far right a blade between y0 and y1 may reach before it covers one of the party, where the menu's
  // own camera puts them (View.menuCam); AW when no one is in its way
  clear(y0, y1) {
    const c = View.menuCam || View.camNow, F = App.F; if (!c || !F) return 214;
    let lim = 218;
    for (const u of F.units) {
      if (u.side !== 'hero' || (F.bench || []).includes(u)) continue;
      const v = View.of(u); if (!v) continue;
      const x = (v.u.x - c.x) * c.z + AW / 2, y = (v.u.y - c.y) * c.z + AH / 2;
      if (y1 > y - 46 && y0 < y + 2) lim = Math.min(lim, x - 22);
      const here = View.toUI(v.x, v.y);
      if (y1 > here.y - 50 && y0 < here.y + 3) lim = Math.min(lim, here.x - 22);
    }
    return lim;
  },
  // the chosen row's letters: big when the whole blade clears the party, else the list's own size
  size(at, m, i) {
    const y = at.y + i * at.step - 3, right = at.x + i * at.stag + at.punch + bigText(m.k, 2, INK, {}).tw + at.pad + 10 + (at.selTag && m.tag ? uiTextW(m.tag) + 14 : 0) + (m.pip ? 12 : 0);
    return right <= this.clear(y - 12, y + 22) ? 2 : 1;
  },
  // the key that picks row i straight away: its number, or on a pad the main list's four spare buttons
  num(mode, r, i) {
    if (r.id === 'back' || i > 8) return '';
    if (!App.padUsed) return String(i + 1);
    return mode === 'main' ? { skills: PAD_NAME.KeyQ, items: PAD_NAME.KeyW, more: PAD_NAME.KeyE, ult: PAD_NAME.KeyR }[r.id] || '' : '';
  },
  // a row of Menu.rows() in the kit's words: k (its name), tag (the right-hand note), dim (can't be chosen now)
  row(r) {
    const F = App.F, u = F.turn, ok = Menu.can(r), rc = r.move ? F.costOf(r.move) : 0;
    let tag = r.note || '';
    if (r.ult) tag = F.odOn && u ? (ok ? 'READY' : Math.floor(u.od) + '%') : rc + ' FOCUS';
    else if (r.move && typeof cqLocked === 'function' && cqLocked(u, r.id)) tag = 'TAKEN';          // (plan 45) the Collector has it
    else if (rc) tag = ok ? rc + ' FOCUS' : 'NEED ' + rc;
    else if (r.move && r.move.resCost) { const n = F.resOf(r.move); tag = !ok ? 'NEED ' + n : u && u.chime < n ? 'LOW HP: FREE' : n ? n + ' RESONANCE' : 'FREE'; }          // (plan 70, Emergency Song: only on an ally low enough)
    else if (r.move && r.move.cost && ok && !tag) {
      const heat = modsOf(F, u).heatPay * F.costOf(r.move, u, false, false, true);
      tag = heat ? heat + ' HEAT' : 'FREE';
    }
    // (2026-12-15, the user: "i think these should have something denoting whether is adds or procs marks") Simon's moves
    // say whether they lay Marks, spend them, or both
    // (2026-12-16, the user: "it seems so busy with his menu", then "could we color the words instead, purple being mark
    // builder orange being mark spender") the move's name is drawn in its role's colour; the words are on the card above
    const ro = r.move && r.move.who === 'duelist' && !r.ult && tag !== 'TAKEN' ? markRole(r.move) : '';
    if (r.move && upNoMarks(u, r.move)) tag = 'UNMASKED';
    const ill = ok && typeof mjRowLaw === 'function' && !!mjRowLaw(r); if (ill) tag = 'AGAINST THE LAW';          // (plan 56, the Magistrate) it can still be chosen
    const k = (r.ult ? 'Ultimate' : r.label).toUpperCase();
    // Lore sources are in the description. Only shorten a cost when the full
    // label would extend beyond the command column.
    if (r.move && !r.ult && tag && bigText(k, 1, CREAM, {}).tw + 48 + uiTextW(tag) > 186) {
      tag = tag.replace(' FOCUS', ' F').replace(' RESONANCE', ' R').replace('AGAINST THE LAW', 'ILLEGAL');
    }
    const showSwap = (r.id === 'more' || r.id === 'swap') && typeof Coach !== 'undefined' &&
      Coach.tip?.id === 'swap' && Coach.tip.turn === F.turn && Coach.tipLive();
    const ready = ok && !ill && u && (showSwap || (typeof FirstFeedback !== 'undefined' && FirstFeedback.active(F) && FirstFeedback.ready(F, u, r)));
    if (ready && r.id === 'skills' && !tag) tag = 'READY';
    return { k, tag, pip: ready ? HY.gold : null, col: ro ? MARK_ROLE_COL[ro] : '', dim: !ok || ill, ult: r.ult, ok };
  },
  // where each row is once it has settled (the mouse and the lessons' pointers use these): [x, y, w, h] before the lean
  rects(mode, rows, sel) {
    const at = this.at(mode, rows.length), first = this.first(sel), tagW = m => (m.tag ? uiTextW(m.tag) + 14 : 0) + (m.pip ? 12 : 0);
    return rows.map((r, index) => {
      const i = index - first;
      if (i < 0 || i >= this.count) return null;
      const m = this.row(r), x = at.x + i * at.stag, y = at.y + i * at.step + (index > sel ? at.extra : 0) - (index < sel ? 3 : 0);
      if (index !== sel) return [x, y, Math.max(at.minW, bigText(m.k, 1, CREAM, {}).tw + 34 + tagW(m)), 14];
      const n2 = this.size(at, m, i);
      return [x + at.punch, y - 3, Math.max(at.minSel || at.minW, bigText(m.k, n2, INK, {}).tw + at.pad + (at.selTag ? tagW(m) : m.pip ? 12 : 0)) + 10, at.selH];
    });
  },
  lean(mode, rows, x) { return Math.round((x - 12) * this.at(mode, rows.length).slope); },
};
// a duelist move and Marks: BUILDS MARKS (it lays them), SPENDS MARKS (a finisher uses them up), or both. (plan 58, the
// user 2026-12-16: "make simon's skill menu easier to understand what is a builder and spender": it said +MARK / USES)
// (the Skills screen colours them: the purple of his Marks for builders, a warm red for spenders)
const MARK_ROLE_COL = { build: '#b080ff', spend: '#ff9a62', both: '#ffd08a' };
function markRole(m) {
  const adds = (m.blows || []).some(q => q.mark), uses = (m.blows || []).some(q => q.reap || q.rend || q.expose);
  return adds && uses ? 'both' : adds ? 'build' : uses ? 'spend' : '';
}
function markWord(m) { return { both: 'BUILDS + SPENDS', build: 'BUILDS MARKS', spend: 'SPENDS MARKS' }[markRole(m)] || ''; }
Menu.cells = function () {
  const rows = this.rows(), sel = this.curRow(), R = MENU2.rects(this.mode, rows, sel);
  return R.map(r => { if (!r) return null; const [x, y, w, h] = r; return [x, y + MENU2.lean(this.mode, rows, x + w / 2), w, h]; });          // (for the lessons' spotlight: placed with the lean at its middle)
};
Menu.box = function () {
  const C = this.cells().filter(Boolean), x = Math.min(...C.map(c => c[0])), y = Math.min(...C.map(c => c[1])), r = Math.max(...C.map(c => c[0] + c[2])), b = Math.max(...C.map(c => c[1] + c[3]));
  return { x, y, w: r - x, h: b - y, n: C.length };
};
Menu.cellOf = function (id) { const i = this.rows().findIndex(r => r.id === id); return i < 0 ? null : this.cells()[i]; };
Menu.rowAt = function (x, y) {
  const rows = this.rows(), R = MENU2.rects(this.mode, rows, this.curRow()), yy = y - MENU2.lean(this.mode, rows, x);
  return R.findIndex(r => { if (!r) return false; const [rx, ry, rw, rh] = r; return x >= rx - 4 && x < rx + rw + 4 && yy >= ry - 2 && yy < ry + rh + 2; });
};
{
  const click0 = Menu.click;
  Menu.click = function (x, y, button) {
    if (!button && this.mode !== 'analyze' && this.mode !== 'target' && y >= 310 && y < 328 && x >= 10 && x < 174) {
      const n = this.rows().length;
      if (n > MENU2.count) {
        const pages = Math.ceil(n / MENU2.count), page = Math.floor(this.curRow() / MENU2.count);
        this.setRow(((page + (x < 92 ? -1 : 1) + pages) % pages) * MENU2.count);
        Sfx.play('uiMove'); return;
      }
    }
    return click0.apply(this, arguments);
  };
  const key0 = Menu.key;
  // (2026-12-12, the user, from Persona's commands: one press each) the row with that number, picked at once
  const pick = (M, i) => {
    const R = M.rows(), r = R[i]; if (!r || r.id === 'back') return false;
    const f = { main: 'row', skills: 'skillRow', lore: 'loreRow', items: 'itemRow', more: 'moreRow', swap: 'subRow', swapOut: 'subRow' }[M.mode];
    if (!f) return false;
    M[f] = i; M.selRect = M.cells()[i]; M.confirm(); return true;
  };
  Menu.key = function (code) {
    const d = /^(?:Digit|Numpad)([1-9])$/.exec(code);
    // Press the same shortcut again to commit the highlighted target.
    if (this.mode === 'target' && (d || (App.padUsed && code === 'KeyR'))) {
      if (d ? this.sel(this.pick.from) === +d[1] - 1 : this.pick.choice.cmd === 'ult') this.confirm();
      return true;
    }
    if (d) { pick(this, d[1] - 1); return true; }
    const pad = App.padUsed && this.mode === 'main' && { KeyQ: 'skills', KeyW: 'items', KeyE: 'more', KeyR: 'ult' }[code];
    if (pad) { const i = this.rows().findIndex(r => r.id === pad); if (i >= 0) pick(this, i); return true; }
    if (this.mode === 'main') {
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') { this.move(-1); return true; }
      if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') { this.move(1); return true; }
    }
    return key0.call(this, code);
  };
}
{
  const draw0 = Menu.draw;
  Menu.draw = function (t) {
    if (this.mode === 'analyze') return draw0.call(this, t);
    const w = UIA.now(), open = uiMotion() ? UIA.since('menu.mode', this.mode, w) : 1, g = UI.g, F = App.F, u = this.hero();
    MENU2.sparks(w);
    if (F.phase === 'menu' && !F.over && u?.side === 'hero') turnPoint(u);
    if (this.mode === 'target') {
      // what is being aimed, on a blade where the list was; the enemy's card top left
      const m = this.pick.move, k = back(open, 0.24), word = m.name.toUpperCase(), ly = 208, n = 12 + bigText(word, 2, HOT[0], { outline: HOT[4] }).tw + 38 <= MENU2.clear(ly, ly + 30) ? 2 : 1, T = bigText(word, n, HOT[0], { outline: HOT[4] });
      const bx = 12 - Math.round((1 - k) * 120), bw = T.tw + 38;
      // Every move can be confirmed on its name, including during the slide in.
      this.pick.button = [bx, ly, bw + 5, 30];
      const hot = App.mouse && this.onMoveButton(...App.mouse);
      slab(g, bx + 4, ly + 4, bw, 30, 10, '#05040a');
      blade(g, bx, ly, bw, 30, 10, 10, hot ? (j, h) => j === 0 || j === h - 1 ? HOT[0] : steel(j, h) : steel);
      popWord(g, word, bx + 18, ly + (n > 1 ? 5 : 10), n, open, hot ? '#ffffff' : HOT[0], null, { outline: HOT[4] });
      const scope = this.targetScope(), targets = F.units.filter(q => this.aims(q));
      if (scope === 'fallen' && !targets.length) {
        // The engine still allows the song. Don't show a healthy party
        // member's stats as if they were about to be revived.
        turnBadge(u, bx, ly - 20);
        uiCut(12, 135, 204, 25, { cut: 'left', lean: 8 });
        uiText(foreseeGift(m, u), 26, 151, { color: HY.gold });
        return;
      }
      const targetId = this.targetId();
      const tu = targets.find(q => q.id === targetId) || targets[0];
      if (tu) {
        // The card inspects one unit, even when the command covers a group.
        this.drawTarget(tu, m, t);
        const y = ly - 20, x = turnBadge(u, bx, y);
        const color = tu.side === 'hero' ? FRIEND_AIM : FOE_AIM;
        const group = { self: 'SELF', party: 'WHOLE PARTY', all: 'ALL ENEMIES', fallen: 'FALLEN ALLIES' };
        const limit = MENU2.clear(y, ly) - (x - bx + 12) - 26;
        let label = group[scope] || fightName(tu);
        if (uiTextW(label) > limit) label = label.replace(/^THE /, '');
        // Keep the distinguishing letter for groups of the same enemy.
        if (uiTextW(label) > limit) {
          const suffix = label.match(/ [A-Z]$/)?.[0] || '';
          while (label.length && uiTextW(label + '...' + suffix) > limit) label = label.slice(0, -1);
          label += '...' + suffix;
        }
        const track = uiTextW(label, { track: 1 }) <= limit ? 1 : 0;
        slab(g, x, y + 1, uiTextW(label, { track }) + 22, 14, 4, INK);
        for (let j = -3; j <= 3; j++) uiBox(x + 9 - Math.abs(j), y + 8 + j, 3, 1, color);
        uiText(label, x + 16, y + 11, { track, color });
        for (const q of targets) MENU2.corners(q, w);
      }
      return;
    }
    const rows = this.rows(), sel = this.sel(), K = rows.map((r, i) => Object.assign(MENU2.row(r), { num: MENU2.num(this.mode, r, i) })), at = MENU2.at(this.mode, rows.length);
    const first = MENU2.first(sel);
    if (K[sel]) at.n2 = MENU2.size(at, K[sel], sel - first);
    const ps = uiMotion() ? UIA.since('menu.sel', this.mode + ':' + sel, w) : 1, deny = uiDeny(w - (this.denyT === undefined ? -9 : this.denyT));
    const y = at.y - 29, pm = rows[sel]?.move;
    const edge = u ? turnBadge(u, 12 + deny, y) : 12;
    const fx = u ? menuFocus(F, u, edge, y + 1, t, pm?.cost ? F.costOf(pm) : 0, (pm?.resCost && F.resOf(pm)) || 0) : edge;
    const limit = MENU2.clear(y, y + 16);
    if (this.mode === 'lore') {
      uiText('LORE ' + this.lore().length, fx + 4, y + 11, { color: '#b8f08a', edge: 'line' });
    } else if (!at.selTag && K[sel]?.tag && fx + 4 + uiTextW(K[sel].tag) <= limit) {
      uiText(K[sel].tag, fx + 4, y + 11, { color: K[sel].dim ? '#ff8a7a' : HY.gold, edge: 'line' });
    }
    const tip = cmdList(K.slice(first, first + MENU2.count), at, sel - first, UIK.t - ps, open);
    if (rows.length > MENU2.count) {
      uiSlab(12, 311, 158, 16, { lean: 5 });
      uiText('< PREV', 22, 322, { color: HY.gold });
      uiText((first / MENU2.count + 1) + ' / ' + Math.ceil(rows.length / MENU2.count), 91, 322, { color: HY.cream, align: 'center' });
      uiText('NEXT >', 158, 322, { color: HY.gold, align: 'right' });
    }
    if (tip && deny) { /* the refused buzz moves the whole list a little */ }
    // the chosen row's card: what it does, just above the list
    const sr = rows[sel], C = this.cells()[sel];
    if (sr && open > 0.1) this.drawCard(sr.move, 12, at.y - 31, 338, keyWords(this.prompt()));
    if (C) this.selRect = C;
    // The move description is already visible above the selection. Preserve its
    // glossary shortcut without opening a second, identical card on the fighter.
    if (C && sr && sr.move && !sr.ult) Tips.add(C[0], C[1], C[2], C[3], sr.label.toUpperCase(), '', 'speed');
  };
}
MENU2.sparks = function () {
  const w = UIK.t;
  // (one step a frame for the whole game: the town's TK.sparks keeps the same clock, Sparks._t)
  if (Sparks._t === undefined || w < Sparks._t) Sparks._t = w;
  const dt = Math.min(0.1, w - Sparks._t); if (dt > 0) { Sparks.step(dt); Sparks._t = w; }
  Sparks.draw(UI.g);
};
// Special foes can reposition this frame. Keep that hook per unit, but only
// start the single-target close-in once. Group marks sit still at each base.
MENU2.corners = function (u, w) {
  const v = View.of(u); if (!v) return;
  const scope = Menu.targetScope(), group = scope === 'all' || scope === 'party' || scope === 'fallen';
  const p = View.toUI(v.x, v.y), hd = v.tag ? View.toUI(v.tag.x, v.tag.y) : View.toUI(v.x, v.y - 48);
  const friendly = u.side === 'hero', color = friendly ? FRIEND_AIM : FOE_AIM;
  // A flier's wing tips can reach above the anchor for its head.
  const top = Math.min(p.y - (friendly ? 47 : 32), hd.y + (v.art?.floats ? -12 : 2)), bot = p.y + 5;
  const half = group ? 22 : friendly ? 23 : Math.round(clamp((bot - top) * 0.46, 23, 56));
  const off = group || !uiMotion() ? 0 : Math.round((1 - back(UIA.since('menu.aim', u.id, w), 0.2)) * 12);
  const L = Math.max(3, p.x - half - off), R = Math.min(AW - 4, p.x + half + off);
  const T = Math.max(36, top - off), B = Math.min(AH - 34, bot + off);
  const n = group ? 7 : friendly ? 8 : 11;
  const corner = (x, y, dx, dy) => {
    for (const o of [1, 0]) {
      const c = o ? INK : color;
      uiBox(Math.min(x, x + dx * n) - o, y - o - (dy < 0 ? 1 : 0), n + 1 + o * 2, 2 + o * 2, c);
      uiBox(x - o - (dx < 0 ? 1 : 0), Math.min(y, y + dy * n) - o, 2 + o * 2, n + 1 + o * 2, c);
    }
    uiBox(x - (dx < 0 ? 1 : 0), y - (dy < 0 ? 1 : 0), 2, 2, '#ffffff');
  };
  if (!group) { corner(L, T, 1, 1); corner(R, T, -1, 1); }
  corner(L, B, 1, -1); corner(R, B, -1, -1);
};

// ---------------------------------------------------------------- the cue log (tools/cuecheck.js)
// &cuelog=1 on a page: every cue drawn is written down with the judge's own landing time and window, so a check can
// prove the new look keeps the old times (the blades meet the key at the landing, the flash is the clean window).
if (typeof location !== 'undefined' && /[?&]cuelog=1/.test(location.search)) {
  window.CUELOG = [];
  let last = null;
  const now0 = cueNow, bl0 = cueBlades, ring0 = cueRing;
  cueNow = function (a, b, t) { const r = now0(a, b, t); last = b ? { t, L: b.L == null ? null : b.L, d: b.L == null ? null : b.L - t, win: pressWin(App.F, a, b).clean, judge: b.L == null ? null : fightGrade(App.F, b.L - t, pressK(App.F, a, b)), now: r, graded: !!b.grade, mv: a.id, input: b.input } : null; return r; };
  cueBlades = function (x, y, S, off, o) { if (last) CUELOG.push(Object.assign({ kind: 'blades', off, flash: !!(o && o.now) }, last)); return bl0(x, y, S, off, o); };
  cueRing = function (x, y, r, input, now) { if (last) CUELOG.push(Object.assign({ kind: 'ring', r, flash: !!now }, last)); return ring0(x, y, r, input, now); };
}

// the party's own key caps (the duelist's Q and Coup string, the healer's answer): the same tilted coal keys as every cue
if (typeof PartyFx !== 'undefined') PartyFx.keyCap = function (x, y, k, how) {
  cueKey(x, y, 15, { letter: k, now: how === 'now', next: how === 'next', grade: how === 'done' ? 'clean' : how === 'bad' || how === 'lost' ? 'miss' : null, pd: 1 });
};

// ---------------------------------------------------------------- the calmer camera while choosing (plan 40, rule 4)
// The game's camera closes in on whoever chooses, which felt squeezed. While the menu is open (and only then: the fight's
// clock stands still in that phase) it eases to a wider shot of everyone at 1.18x instead; when a move plays, the game's
// own camera has it again. Blended by wall time, so nothing moves on the fight clock.
{
  const cam0 = View.camera;
  let fw = 0, wl = null;
  View.camera = function (t) {
    const c = cam0.call(this, t), F = this.F, now = UIA.now(), dt = wl == null ? 0 : clamp(now - wl, 0, 0.1); wl = now;
    const want = F && F.phase === 'menu' && !F.over && Settings.motion !== 'reduced' ? 1 : 0;
    fw += (want - fw) * Math.min(1, dt * 5);
    if (fw < 0.002 || !F) return c;
    const us = F.units.filter(u => (u.side === 'hero' || u.hp > 0) && !(F.bench || []).includes(u)).map(u => this.of(u)).filter(Boolean);
    if (!us.length) return c;
    const x0 = Math.min(...us.map(v => v.x)), x1 = Math.max(...us.map(v => v.x)), y1 = Math.max(...us.map(v => v.y));
    // (2026-12-12) the party stands further right, clear of the command list, as far as the enemies on the right edge
    // allow; when the enemies reach far across, it stands a little further back instead
    const hx = Math.min(...us.filter(v => v.u.side === 'hero').map(v => v.x)), far = x1 + 46, z = clamp(386 / Math.max(1, far - hx), 1.02, 1.12);
    const g = c || { x: AW / 2, y: AH / 2, z: 1 }, M = (Stage.M || 8) - 2, hw = AW / 2 / z, hh = AH / 2 / z;
    const mid = (x0 + x1) / 2 - 62, aim = Math.max(Math.min(mid, hx + 58), Math.min(mid, far - (AW / 2 - 4) / z));
    const cx = clamp(aim, hw - M, AW - hw + M), cy = clamp(y1 - 118, hh - M, AH - hh + M);          // (left of their middle: the fighters stand clear of the list)
    this.menuCam = { x: cx, y: cy, z };
    return { x: g.x + (cx - g.x) * fw, y: g.y + (cy - g.y) * fw, z: g.z + (z - g.z) * fw };
  };
}

// ---------------------------------------------------------------- the shared pieces, in the new look
// Every older screen (Options, Confirm, Controls, the glossary, tips, cards, the town's and run's older panels) is built
// from uiPanel, uiSlab and uiRow. They keep their sizes and arguments, so every click area and lesson pointer stays put;
// only the look changes to the kit's: leaning coal slabs with a shadow and a hot hairline, the chosen row heated steel.
{
  const lean0 = (h, o) => (o && o.lean !== undefined ? Math.min(o.lean, 14) : Math.min(12, Math.max(4, Math.round(h * 0.3))));
  uiSlab = function (x, y, W, H, o = {}) {
    const g = UI.g, lean = lean0(H, o);
    slab(g, x + 3, y + 3, W, H, lean, 'rgba(5,4,10,0.7)');
    slab(g, x, y, W, H, lean, o.fill || 'rgba(16,11,12,0.93)');
    g.fillStyle = o.edge ? o.edge[1] : o.hot === 'dull' ? HOT[3] : HOT[2]; g.fillRect(Math.round(x + lean), Math.round(y), Math.round(W - 2), 1);
  };
  uiPanel = function (x, y, W, H, title, o = {}) {
    const g = UI.g, lean = Math.min(18, Math.round(H * 0.06));
    slab(g, x + 5, y + 5, W, H, lean, 'rgba(5,4,10,0.8)');
    slab(g, x, y, W, H, lean, 'rgba(16,11,12,0.95)');
    g.fillStyle = o.edge ? o.edge[1] : HOT[2]; g.fillRect(Math.round(x + lean), Math.round(y), Math.round(W - 2), 1);
    g.fillStyle = o.edge ? o.edge[2] : HOT[4]; g.fillRect(Math.round(x + lean), Math.round(y) + 1, Math.round(W - 2), 1);
    // the hot stripe down the leading edge
    for (let j = 6; j < H - 6; j++) { g.fillStyle = j % 3 ? HOT[3] : HOT[4]; g.fillRect(Math.round(x + lean * (1 - j / H)) + 4, Math.round(y) + j, 2, 1); }
    if (!title) return;
    const big = o.big === undefined ? H >= 250 : o.big, c = Math.round(x + W / 2), n = big ? 3 : 2, T = bigText(title, n, CREAM, { outline: INK });
    // the title: struck in big letters on a steel blade across the top
    const bw = T.tw + 40, bx = c - bw / 2, by = y - (big ? 8 : 6), bh = T.th + 8;
    slab(g, bx + 4, by + 4, bw, bh, 8, '#05040a'); blade(g, bx, by, bw, bh, 8, 0, steel);
    drawT(g, T, Math.round(c - T.tw / 2) + 3, by + 3);
  };
  uiRow = function (x, y, w, h, on, t = 0, o = {}) {
    const g = UI.g, lean = Math.max(4, Math.round(h * 0.3));
    if (!on) {
      slab(g, x, y, w, h, lean, o.dim ? 'rgba(18,13,14,0.55)' : 'rgba(25,18,19,0.86)');
      g.fillStyle = o.dim ? '#3a2a26' : HOT[3]; g.fillRect(Math.round(x + lean * 0.5) + 3, Math.round(y) + 3, 2, Math.max(1, Math.round(h) - 6));
      return;
    }
    slab(g, x + 3, y + 3, w, h, lean, '#05040a');
    blade(g, x, y, w, h, lean, 0, steel);
    // the quench running along the hot edge
    const qx = x + ((t * 220) % (w + 60)) - 30;
    g.fillStyle = HOT[0]; g.fillRect(Math.round(Math.max(x + 2, qx)), Math.round(y + h) - 1, Math.max(0, Math.round(Math.min(16, x + w - 4 - qx))), 1);
    // (no sword trail under it: in a tight list it ran over the row below)
    const sw = o.sweep === undefined ? 1 : o.sweep;
    if (sw > 0) { g.fillStyle = HOT[1]; g.fillRect(Math.round(x + 4), Math.round(y + h), Math.round((w - 8) * sw), 1); }
  };
}

// ---------------------------------------------------------------- words (plan 40, stage 5)
// the speaker's name on a small steel blade over the talk box
globalThis.uiNameTag = function (s, x, y) {          // (globalThis: never throws, even beside an old cached ui.js)
  const g = UI.g, w = uiTextW(s, { track: 1 });
  slab(g, x - 6, y - 7, w + 22, 13, 5, '#05040a'); blade(g, x - 9, y - 10, w + 22, 13, 5, 0, steel);
  return uiText(s, x, y, { color: HOT[0], track: 1 });
};
// the portrait: a shadow under it and a heated edge, as the kit's pictures have
{
  const port0 = uiPortrait;
  uiPortrait = function (who, mood, x, y, size, o = {}) {
    const s = size === 32 ? 32 : 64;
    if (PORTRAIT_LAYOUT[who]) { const g = UI.g; slab(g, Math.round(x) + 3, Math.round(y) + 3, s, s, 0, 'rgba(5,4,10,0.8)'); }
    port0(who, mood, x, y, size, o);
  };
}

// (plan 41) each fighter's command list in their own colours (js/ui2-gear.js THEMES); the timing cues keep one look
{
  const draw1 = Menu.draw;
  Menu.draw = function (t) {
    const u = App.F && this.hero ? this.hero() : null;
    return u && typeof withTheme === 'function' ? withTheme(u.kind, () => draw1.call(this, t)) : draw1.call(this, t);
  };
}
