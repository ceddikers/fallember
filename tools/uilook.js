'use strict';
// Three looks for the interface, so it stops being Gravecaller's (the user, 2026-12-04: "can we make
// the ui inherently diff from gravecaller?"). Gravecaller's windows are deep blue plates in a layered
// frame with bright corner brackets; ours were the same windows with gold for blue. Each look here
// changes the shapes, not only the colours. All are mocked on the same reward screen.
//   ink    Ink and ember: no windows. Text sits on torn brushstrokes of ink; the run's state is a paper
//          scroll; vermilion and ember mark what is chosen.
//   forge  Forged: slanted plates of dark iron with rivets, their lower edges glowing with heat; rows
//          step out when chosen.
//   stone  Court stone: carved sandstone tablets like the duelling court, letters cut into them, sea
//          glass set into the chosen row.

const UL = {
  boons: [['Iron Lungs', '+12 max health, and heal 12.', 1], ['Field Dressing', 'Heal 6 after every won fight.', 1], ['Riposte', 'Counters deal 8 more damage.', 2]],
  sel: 1,
};
const ulR = (x, y, w, h, c) => { if (w > 0 && h > 0) { UI.g.fillStyle = c; UI.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } };
const ulP = (x, y, c) => ulR(x, y, 1, 1, c);
// smooth noise along one line, 0..1
const ulN = (x, s) => { const i = Math.floor(x), f = x - i, a = hash2(i, s, 91), b = hash2(i + 1, s, 91); return a + (b - a) * f * f * (3 - 2 * f); };

// ---------------------------------------------------------------- ink and ember

// A brushstroke: ragged top and bottom, dry streaks breaking up toward both ends.
function inkStroke(x, y, w, h, tones, seed, slope = 0) {
  for (let i = 0; i < w; i++) {
    const k = i / w, end = Math.min(k, 1 - k), dry = end < 0.08 ? 1 - end / 0.08 : 0;
    const top = y + i * slope + (ulN(i / 9, seed) - 0.5) * 3 + dry * 2 * hash2(i, seed, 2), bot = y + i * slope + h + (ulN(i / 7, seed + 5) - 0.5) * 3 - dry * 3 * hash2(i, seed, 3);
    for (let j = Math.round(top); j < Math.round(bot); j++) {
      const row = j - Math.round(y + i * slope);
      if (dry > 0 && hash2(row, seed, 4) < dry * 0.85) continue;          // bristles leave gaps at the ends
      const streak = ulN(i / 18 + row * 7.3, seed + row);
      ulP(x + i, j, streak > 0.82 ? tones[1] : streak < 0.1 ? tones[2] : tones[0]);
    }
  }
}
function lookInk() {
  const INK = ['#0f0c10', '#2a2228', '#060507'], PAPER = '#e6d9bc', VERM = ['#c23a24', '#e8603a', '#7a1c12'];
  // the scroll: paper with rolled ends, ink on it
  ulR(16, 24, 128, 292, PAPER);
  for (let j = 0; j < 292; j++) for (let i = 0; i < 128; i++) { const n = hash2(i >> 1, j >> 1, 7); if (n > 0.92) ulP(16 + i, 24 + j, '#d4c6a4'); else if (n < 0.03) ulP(16 + i, 24 + j, '#f2e8d0'); }
  for (const y of [18, 312]) { ulR(10, y, 140, 8, '#3a2618'); ulR(10, y + 1, 140, 2, '#6a4a30'); ulR(8, y + 2, 2, 4, '#1a100a'); ulR(150, y + 2, 2, 4, '#1a100a'); }
  uiText('THE RUN', 80, 50, { font: 'M', color: '#1a1214', align: 'center', track: 2 });
  inkStroke(30, 56, 100, 2, ['#2a2228', '#4a4044', '#1a1214'], 3);
  uiText('HP', 26, 76, { color: '#1a1214' }); uiText('44 / 60', 134, 76, { color: '#1a1214', align: 'right' });
  inkStroke(26, 81, 108, 6, ['#d8c8a8', '#cbb894', '#d8c8a8'], 4);
  inkStroke(26, 81, 79, 6, VERM, 5);
  uiText('GOLD', 26, 104, { color: '#1a1214' }); uiText('48', 134, 104, { color: '#8a2a14', align: 'right' });
  uiText('FIGHTS WON', 26, 118, { color: '#1a1214' }); uiText('3', 134, 118, { color: '#1a1214', align: 'right' });
  uiText('BOONS', 26, 142, { color: '#8a2a14' });
  uiText('Whetstone', 26, 156, { color: '#3a2e2a' }); uiText('Steady Stance', 26, 168, { color: '#3a2e2a' });
  // the seal, stamped at the foot of the scroll
  ulR(110, 280, 22, 22, '#b8321e'); ulR(113, 283, 16, 16, '#d84a2c'); ulR(116, 286, 10, 2, PAPER); ulR(120, 286, 2, 12, PAPER); ulR(116, 296, 10, 2, PAPER);
  // the title on a great sweep of ink
  inkStroke(176, 34, 440, 34, INK, 11, -0.02);
  uiText('VICTORY', 396, 60, { font: 'M', n: 2, color: '#f0e4c8', align: 'center', track: 4, edge: '#c23a24' });
  uiText('+15 gold', 396, 82, { color: '#ffb060', edge: 'line', align: 'center' });
  uiText('Choose a boon', 396, 96, { color: '#e6d9bc', edge: 'line', align: 'center' });
  UL.boons.forEach(([name, text, tier], i) => {
    const y = 108 + i * 42, on = i === UL.sel;
    if (on) inkStroke(190, y + 8, 420, 30, VERM, 30 + i);
    inkStroke(on ? 196 : 200, y + 4, 404, 30, INK, 20 + i);
    if (on) { ulP(206, y + 14, '#ffd27a'); ulR(205, y + 15, 3, 3, '#ffb347'); ulR(206, y + 18, 1, 2, '#e8603a'); }
    uiText(name, on ? 216 : 214, y + 16, { color: tier === 2 ? '#ff8a5a' : '#f0e4c8' });
    uiText(tier === 2 ? 'RARE' : 'BOON', 590, y + 16, { color: tier === 2 ? '#ff8a5a' : '#8a8070', align: 'right' });
    uiText(text, on ? 216 : 214, y + 29, { color: '#b8ad98' });
  });
  inkStroke(200, 236, 160, 18, INK, 40);
  uiText('Take nothing', 214, 248, { color: '#b8ad98' });
}

// ---------------------------------------------------------------- forged

const FORGE = { metal: ['#18171c', '#1e1d23', '#24232a', '#2c2b33'], hi: '#5e5a66', lo: '#08070a', heat: ['#ffb347', '#ff7a2a', '#a8401a', '#5a1e0e'] };
// A plate slanted by s (its top shifted right by s), brushed metal, rivets, heat along the lower edge.
function forgePlate(x, y, w, h, s, o = {}) {
  const left = j => x + s * (1 - j / h), M = FORGE.metal;
  for (let j = 0; j < h; j++) {
    const x0 = Math.round(left(j)), streak = hash2(j, x, 3);
    for (let i = 0; i < w; i++) {
      const n = hash2((i + Math.floor(streak * 40)) >> 3, j, 5);
      ulP(x0 + i, y + j, M[Math.min(3, Math.floor(n * 2.2 + (j < h / 3 ? 1 : 0)))]);
    }
    ulP(x0 - 1, y + j, FORGE.lo); ulP(x0 + w, y + j, FORGE.lo); ulP(x0, y + j, FORGE.hi);
  }
  ulR(Math.round(left(0)), y - 1, w, 1, FORGE.lo); ulR(Math.round(left(0)) + 1, y, w - 2, 1, FORGE.hi);
  const xb = Math.round(left(h - 1));
  ulR(xb, y + h, w, 1, o.hot ? FORGE.heat[0] : FORGE.heat[2]); ulR(xb + 1, y + h + 1, w, 1, o.hot ? FORGE.heat[1] : FORGE.heat[3]);
  if (o.hot) { ulR(xb + 2, y + h + 2, w, 1, FORGE.heat[2]); for (let j = 0; j < h; j++) ulP(Math.round(left(j)) + w - 1, y + j, j > h / 2 ? FORGE.heat[1] : FORGE.heat[2]); }
  if (o.rivets !== false) for (const [rx, ry] of [[3, 3], [w - 6, 3], [w - 6, h - 6], [3, h - 6]]) {
    const X = Math.round(left(ry)) + rx; ulR(X, y + ry, 3, 3, '#3a3842'); ulP(X, y + ry, '#8a8694'); ulP(X + 2, y + ry + 2, FORGE.lo);
  }
}
function lookForge() {
  forgePlate(14, 22, 128, 292, 10);
  // the tab: a hot slanted stripe
  for (let j = 0; j < 16; j++) ulR(30 + (16 - j) * 0.6, 34 + j, 70, 1, j < 3 ? FORGE.heat[0] : j < 12 ? FORGE.heat[1] : FORGE.heat[2]);
  uiText('THE RUN', 40, 47, { font: 'M', color: '#1a0a04', track: 1 });
  uiText('HP', 28, 72, { color: '#c8c4d0' }); uiText('44 / 60', 136, 72, { color: '#ffffff', align: 'right' });
  for (let b = 0; b < 15; b++) { const on = b < 11; for (let j = 0; j < 6; j++) ulR(28 + b * 7 + (6 - j) * 0.5, 77 + j, 5, 1, on ? (j < 2 ? '#7ae06a' : '#3aa83a') : '#0e0d12'); }
  uiText('GOLD', 26, 100, { color: '#c8c4d0' }); uiText('48', 134, 100, { color: '#ffb347', align: 'right' });
  uiText('FIGHTS WON', 25, 114, { color: '#c8c4d0' }); uiText('3', 133, 114, { color: '#ffffff', align: 'right' });
  ulR(24, 126, 108, 1, FORGE.heat[2]);
  uiText('BOONS', 23, 142, { color: '#ff7a2a' });
  uiText('Whetstone', 22, 156, { color: '#e8e4ee' }); uiText('Steady Stance', 22, 168, { color: '#e8e4ee' });
  // the title on its own plate, hot along its foot
  forgePlate(176, 26, 440, 44, 14, { hot: true });
  uiText('VICTORY', 400, 60, { font: 'M', n: 2, color: '#d4c4b0', align: 'center', track: 6, edge: '#a8401a' });
  uiText('+15 gold', 400, 88, { color: '#ffb347', edge: 'line', align: 'center' });
  uiText('Choose a boon', 400, 102, { color: '#c8c4d0', edge: 'line', align: 'center' });
  UL.boons.forEach(([name, text, tier], i) => {
    const y = 112 + i * 40, on = i === UL.sel, x = 196 - i * 4 + (on ? 12 : 0);
    forgePlate(x, y, 400, 32, 8, { hot: on, rivets: false });
    if (on) for (let k = 0; k < 2; k++) for (let j = 0; j < 9; j++) ulP(x - 14 + k * 5 + (j < 5 ? j : 8 - j), y + 12 + j, FORGE.heat[k ? 1 : 0]);
    uiText(name, x + 18, y + 15, { color: tier === 2 ? '#ffb347' : '#ffffff' });
    uiText(tier === 2 ? 'RARE' : 'BOON', x + 388, y + 15, { color: tier === 2 ? '#ffb347' : '#7a7684', align: 'right' });
    uiText(text, x + 16, y + 27, { color: '#a8a4b4' });
  });
  forgePlate(184, 236, 150, 20, 6, { rivets: false });
  uiText('Take nothing', 200, 250, { color: '#a8a4b4' });
}

// ---------------------------------------------------------------- court stone

const STONE = ['#8e7a62', '#9c8870', '#a8947a', '#b4a086', '#bfac92'];
// A sandstone tablet: grained, chipped at its corners and edges, a crack or two, moss along the top.
function stoneTablet(x, y, w, h, seed) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const e = Math.min(i, j, w - 1 - i, h - 1 - j), chip = hash2((i >> 2) + seed, (j >> 2), 17);
    if (e < 2 && chip < 0.25) continue;
    if ((i < 5 || i > w - 6) && (j < 5 || j > h - 6) && hash2(i, j, seed) < 0.6) continue;
    const g = 0.45 + (ulN(i / 30 + j * 0.01, seed + (j >> 4)) - 0.5) * 0.35 + (hash2(i, j, seed + 3) - 0.5) * 0.3;
    let c = STONE[clamp(Math.floor(g * 5), 0, 4)];
    if (j < 2 || i < 1) c = '#d6c6aa'; else if (j > h - 3 || i > w - 2) c = '#5e4e3c';
    ulP(x + i, y + j, c);
  }
  // a crack, wandering down from the top edge
  let cx = x + w * (0.3 + hash2(seed, 1, 5) * 0.4), cy = y;
  for (let k = 0; k < h * 0.35; k++) { ulP(cx, cy, '#4a3c2c'); ulP(cx + 1, cy, '#c8b698'); cy++; if (hash2(k, seed, 6) < 0.35) cx += hash2(k, seed, 7) < 0.5 ? -1 : 1; }
  for (let i = 0; i < w; i += 1) if (hash2(i, seed, 8) < 0.3) { ulP(x + i, y - 1, '#4a6a2a'); if (hash2(i, seed, 9) < 0.4) ulP(x + i, y - 2, '#6a8a38'); }
}
// letters cut into stone: a dark stroke with light on its lower lip
function carve(s, x, y, o = {}) {
  if (o.font === 'M') uiText(s, x, y + 1, Object.assign({}, o, { color: '#dccaa8', edge: undefined }));
  return uiText(s, x, y, Object.assign({ color: '#24180e' }, o, { edge: undefined }));
}
function groove(x, y, w, h, on) {
  ulR(x, y, w, h, on ? '#c4b08e' : '#b29e80'); ulR(x, y, w, 2, '#5a4a38'); ulR(x, y, 2, h, '#5e4e3c');
  ulR(x, y + h - 1, w, 1, '#cdb998'); ulR(x + w - 1, y, 1, h, '#c4b090');
  if (on) { ulR(x - 4, y - 4, w + 8, 2, '#3ab0a8'); ulR(x - 4, y + h + 2, w + 8, 2, '#1e7a76'); ulR(x - 4, y - 4, 2, h + 8, '#2a9a94'); ulR(x + w + 2, y - 4, 2, h + 8, '#2a9a94');
    for (let k = 0; k < 4; k++) ulR(x - 3, y - 3 + k * (h + 5) / 3, 1, 1, '#9af0e4'); }
}
function lookStone() {
  stoneTablet(14, 22, 128, 292, 3);
  carve('THE RUN', 78, 48, { font: 'M', align: 'center', track: 2 });
  ulR(28, 54, 100, 1, '#6e5c46'); ulR(28, 55, 100, 1, '#d0bea0');
  carve('HP', 26, 74); carve('44 / 60', 132, 74, { align: 'right' });
  groove(26, 78, 106, 7); ulR(28, 80, 76, 4, '#b8402a'); ulR(28, 80, 76, 1, '#e8704a');
  carve('GOLD', 26, 102); carve('48', 132, 102, { align: 'right' });
  carve('FIGHTS WON', 26, 116); carve('3', 132, 116, { align: 'right' });
  carve('BOONS', 26, 140, { color: '#1e6a66' });
  carve('Whetstone', 26, 154); carve('Steady Stance', 26, 166);
  // the main tablet with a lintel over it
  stoneTablet(166, 40, 452, 230, 9);
  stoneTablet(156, 24, 472, 40, 12);
  carve('VICTORY', 392, 54, { font: 'M', n: 2, align: 'center', track: 4, color: '#1e5a58' });
  carve('+15 gold', 392, 80, { align: 'center', color: '#7a3a10' });
  carve('Choose a boon', 392, 94, { align: 'center' });
  UL.boons.forEach(([name, text, tier], i) => {
    const y = 104 + i * 38, on = i === UL.sel;
    groove(184, y, 416, 30, on);
    if (on) { for (let j = 0; j < 9; j++) ulR(170 + (j < 5 ? j : 8 - j), y + 11 + j, 3, 1, '#2a9a94'); }
    carve(name, 196, y + 13, { color: tier === 2 ? '#7a2a10' : '#2a1c10' });
    carve(tier === 2 ? 'RARE' : 'BOON', 590, y + 13, { align: 'right', color: tier === 2 ? '#7a2a10' : '#5a4a38' });
    carve(text, 196, y + 25, { color: '#3e2e20' });
  });
  groove(184, 222, 140, 18, false);
  carve('Take nothing', 196, 235, { color: '#4a3a2a' });
}

const LOOKS = { ink: lookInk, forge: lookForge, stone: lookStone };
