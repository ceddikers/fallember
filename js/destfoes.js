'use strict';
// (2026-12-10) The Gate's Choose destination: each act's foes and what they drop. The user: "show the enemies and
// their drops (only once encountered) ... blanks with a ? on it to show there are more enemies/more drops if we
// havent gotten them all. maybe show just the upper part of each enemy so players know exactly what they wanna find".
//
// A card for every foe of the act: its head and shoulders once met, a blank with a ? until then. Under each card,
// one pip per thing it drops: lit in the drop's colour once found, dark until then. Pointing at a card names the foe
// and its drops (? ? ? for the ones not found yet).

// foes an act has beyond its pools: the rare runaway, the event fights and the ambusher
const DEST_EXTRA = { 1: ['quickscale'], 2: ['hunter', 'rival', 'quickscale'], 3: ['hunter', 'sable', 'quickscale'] };
// (plan 44) what a road boss hands over when beaten, instead of materials: all of it is found with the first win
const ROAD_GIVES = { inkmaster: ['relic_longBrush', 'heartstone'], sixshot: ['relic_sixer', 'heartstone'], shroud: ['relic_fivePiece', 'heartstone'], saint: ['relic_nightLamp', 'heartstone'], asone: ['relic_halfMoon', 'heartstone'] };
const ROAD_BOSS = { inkmaster: true, sixshot: true, shroud: true, saint: true, asone: true, sable: true, nobody: true, collector: true, drummer: true };
const giftsOf = k => ROAD_GIVES[k] || (typeof A4_GIVES !== 'undefined' && A4_GIVES[k]) || [];          // (area 4's act bosses give a weapon too, js/area4-gear.js)
const destDrops = k => dropsOfFoe(k).concat(giftsOf(k));
const destGot = (k, i) => { const s = Bank.seen[k]; return !!(s && ((s.drops && s.drops[i]) || (giftsOf(k).includes(i) && s.felled))); };
const destItem = i => (ITEMS[i].gear ? GEAR[ITEMS[i].gear].name : ITEMS[i].name);
const DEST_SKIP = { slamp: true };          // (the Stranger's lamps: part of his fight)

function destKinds(id) {
  const A = ACTS[id]; if (!A) return [];
  const E = A.enc || ENCOUNTERS, out = [];
  const add = k => { if (k && KITS[k] && !DEST_SKIP[k] && !out.includes(k)) out.push(k); };
  for (const t of ['early', 'late', 'elite', 'boss']) for (const f of E[t] || []) for (const k of f.kinds || []) add(k);
  if (id === 1 && typeof STORY_STOPS !== 'undefined') for (const st of STORY_STOPS) for (const k of (st[3] && st[3].kinds) || []) add(k);
  for (const k of DEST_EXTRA[id] || []) add(k);
  if (typeof RW_KINDS !== 'undefined' && typeof areaOf === 'function') for (const k in RW_KINDS) if (RW_KINDS[k].area === Math.ceil(id / 3) && (!RW_KINDS[k].acts || RW_KINDS[k].acts.includes(id))) add(k);          // (plan 103) areas 2 to 6 have a rare runaway of their own
  return out;
}

// a foe's head and shoulders: its standing pose drawn once, cropped to the top of the body round its head
// (a foe holding something long out to one side: the part of its picture to fit the card to, [left, right, top])
const DEST_BUST = { inkmaster: [4, 29, 14], collector: [35, 81, 25], shroud: [62, 112, 0], saint: [18, 62, 8] };
const destBusts = {};
function destBust(kind, W, H) {
  const key = kind + ',' + W + ',' + H;
  if (key in destBusts) return destBusts[key];
  let c = null;
  try {
    const A = ART[artOf(kind)], st = {};
    A.draw(Object.assign({}, A.poses[A.rest]), st, {});
    const w = st.w, h = st.h, d = st.c.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => d[(y * w + x) * 4 + 3] > 40;
    let top = h, bot = -1, l = w, r = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { if (y < top) top = y; if (y > bot) bot = y; if (x < l) l = x; if (x > r) r = x; }
    const B = DEST_BUST[kind]; if (B) { l = B[0]; r = B[1]; top = B[2]; }
    if (bot >= 0) {
      // fit to the card's width (never more than twice size), and show the top of the body: at least its upper
      // half, its head near the card's top edge
      const bw = r - l + 1, bh = bot - top + 1, s = Math.min(2, (W - 4) / bw, (H * 1.7) / bh);
      c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      const dw = Math.round(bw * s), dh = Math.round(bh * s), dx = Math.round((W - dw) / 2), dy = Math.max(3, Math.min(H - dh, 4));
      g.drawImage(st.c, l, top, bw, bh, dx, dy, dw, dh);
      // fade out toward the bottom of the card
      g.globalCompositeOperation = 'destination-out';
      const fd = g.createLinearGradient(0, H * 0.6, 0, H); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = fd; g.fillRect(0, 0, W, H);
    }
  } catch (e) { c = null; }
  return (destBusts[key] = c);
}

Object.assign(Town, {
  drawDest(id, x, y, tw, open) {
    // (2026-12-23) only those met so far: the rest were a row of question marks. The count says how many there are
    const all = destKinds(id), kinds = all.filter(k => metKind(k)), g = UI.g, m = App.mouse, byKey = this.look != null && this.lookFor === id; this.lookN = kinds.length; if (this.lookFor !== id) { this.look = null; this.lookFor = id; }
    const met = kinds, drops = all.flatMap(k => destDrops(k).map(i => [k, i]));
    const found = drops.filter(([k, i]) => destGot(k, i)).length;
    uiText('ENEMIES HERE', x, y, { color: HY.hot[2], track: 2 });
    uiText('met ' + met.length + ' of ' + all.length + '  ·  drops found ' + found + ' of ' + drops.length, x + tw, y, { color: HY.dim, align: 'right' });
    y += 8;
    const cols = kinds.length > 10 ? 6 : 5, gap = 5,          // (a third row would push what it drops off the panel)
       cw = Math.floor((tw - gap * (cols - 1)) / cols), bh = 38, ch = bh + 11;
    let lit = null;
    kinds.forEach((k, i) => {
      const cx = x + (i % cols) * (cw + gap), cy = y + Math.floor(i / cols) * (ch + 4), seen = metKind(k);
      const k0 = uiEase(open - 0.08 - i * 0.025, 0.18);
      if (k0 <= 0) return;
      const over = byKey ? i === this.look : m && m[0] >= cx && m[0] < cx + cw && m[1] >= cy && m[1] < cy + ch;
      if (over) lit = k;
      g.save(); g.globalAlpha = k0;
      uiBox(cx - 1, cy - 1, cw + 2, bh + 2, over ? HY.hot[2] : '#0a0607');
      uiBox(cx, cy, cw, bh, seen ? '#3a2c2c' : '#150f11');
      if (seen) {
        const gl = g.createRadialGradient(cx + cw / 2, cy + bh * 0.4, 2, cx + cw / 2, cy + bh * 0.4, cw * 0.7);
        gl.addColorStop(0, over ? 'rgba(255,190,120,0.5)' : 'rgba(255,170,100,0.3)'); gl.addColorStop(1, 'rgba(255,154,74,0)');
        g.fillStyle = gl; g.fillRect(cx, cy, cw, bh);
        const b = destBust(k, cw, bh);
        if (b) g.drawImage(b, cx, cy);
      }
      const boss = KITS[k].boss || ROAD_BOSS[k];
      if (seen && (ELITE_KIND[k] || boss)) uiText(boss ? 'BOSS' : 'ELITE', cx + 3, cy + 8, { color: boss ? '#ff9a6a' : HY.gold, edge: 'line' });
      // one pip per drop: its colour once found
      const D = seen ? destDrops(k) : [];
      D.forEach((id2, j) => {
        const px = cx + cw / 2 - (D.length * 8 - 2) / 2 + j * 8, py = cy + bh + 4;
        uiBox(px - 1, py - 1, 8, 8, '#0a0607');
        uiBox(px, py, 6, 6, destGot(k, id2) ? RARITY[ITEMS[id2].rar].col : '#2a2226');
      });
      g.restore();
    });
    // what the card pointed at holds
    let fy = y + Math.ceil(kinds.length / cols) * (ch + 4) + 10;
    uiBox(x, fy - 4, tw, 1, HY.hot[4]); fy += 9;
    if (!lit) { uiWrap(met.length ? 'Point at an enemy to see what it drops, or walk to one with left and right.' : 'Everyone you meet here gets a picture, with what they drop.', x, fy, tw, { color: HY.dim }); return; }
    uiText(KITS[lit].name.toUpperCase(), x, fy, { color: HY.hot[2], track: 1 });
    const D = destDrops(lit);
    fy += 13;
    if (ROAD_GIVES[lit]) fy = uiWrap('Met at a road event. ' + (lit === 'asone' ? 'They give these when you beat them.' : lit === 'inkmaster' || (typeof SECRET !== 'undefined' && Object.values(SECRET).some(q => q.kind === lit && q.her)) ? 'She gives these when you beat her.' : 'He gives these when you beat him.'), x, fy, tw, { color: HY.dim }) + 2;
    if (!D.length) { uiText('Drops no materials.', x, fy, { color: HY.dim }); return; }
    for (const id2 of D) {
      const I = ITEMS[id2], s = destGot(lit, id2);
      if (s) itemLabel(id2, x, fy, { text: destItem(id2) }); else { uiGems(x + (I.rar - 1) * 5, fy - 6, I.rar); uiText(RARITY[I.rar].name || 'A material', x + I.rar * 5 + 4, fy, { color: HY.faint }); }
      uiText(s ? (I.gear ? 'yours' : 'have ' + (Bank.items[id2] || 0)) : 'not found yet', x + tw, fy, { color: s ? HY.dim : HY.faint, align: 'right' });
      fy += s ? 13 : 11;
    }
  },
});
