'use strict';
// hyuugame's own interface (concept, 2026-12-04). The user: "can we make the ui inherently diff from
// gravecaller?", then, shown three looks: "make it its own thing".
//
// Gravecaller's interface is cold: deep blue windows, a layered frame all the way round, bright corner
// brackets, letters cast in pale blue metal. This one is built from what only this game has:
//   - The cut. A panel is a dark slab with one edge cut on a slant, as by the hero's sword; nothing has
//     a frame. The cut edge is hot, in the colours of the sword's fire trail, and sheds a few embers.
//     The other edges just fade into the dark.
//   - The hero's colours only: charcoal, ember, his crimson scarf, and cream. No blue anywhere.
//   - Its own letters for titles: tall capitals with corners cut off instead of curves, thick uprights
//     and thin crossbars, warm from below; a title is sliced through, its lower half knocked aside.
//   - The sword trail marks what is chosen: a tapered arc of fire sweeping under the row.
//   - Bars are blades: they taper to a point. Focus is a row of embers.

// ---------------------------------------------------------------- the letters

const FONT_E = makeFont(10, 4, {
  A: '.####./##..##*4/######/##..##*4', B: '#####./##..##*3/#####./##..##*4/#####.', C: '.#####/##....*8/.#####',
  D: '####../##.##./##..##*6/##.##./####..', E: '######/##....*3/#####./##....*4/######', F: '######/##....*3/#####./##....*5',
  G: '.#####/##....*3/##.###/##..##*4/.####.', H: '##..##*4/######/##..##*5', I: '####/.##.*8/####',
  J: '..####/...##.*6/##.##.*2/.###..', K: '##..##/##.##.*2/####../###.../####../##.##.*2/##..##*2', L: '##....*9/######',
  M: '##....##/###..###/########/##.##.##*2/##....##*5', N: '##...##/###..##*2/####.##/##.####/##..###*2/##...##*3',
  O: '.####./##..##*8/.####.', P: '#####./##..##*3/#####./##....*5', Q: '.####./##..##*6/##.###/##..##/.#####',
  R: '#####./##..##*3/#####./##.##./##..##*4', S: '.#####/##....*3/.####./....##*4/#####.', T: '######/..##..*9',
  U: '##..##*9/.####.', V: '##....##*3/.##..##.*3/..####..*2/...##...*2', W: '##....##*6/##.##.##/########/.##..##.',
  X: '##..##*2/.####.*2/..##..*2/.####.*2/##..##*2', Y: '##..##*3/.####./..##..*6', Z: '######/....##/...##.*2/..##..*2/.##...*2/##..../######',
  0: '.####./##..##*8/.####.', 1: '.##/###/.##*7/###', 2: '.####./##..##/....##*2/...##./..##../.##.../##..../##..../######',
  3: '#####./....##*3/.####./....##*4/#####.', 4: '##..##*4/######/....##*5', 5: '######/##....*3/#####./....##*4/#####.',
  6: '.####./##....*3/#####./##..##*4/.####.', 7: '######/....##/...##.*2/..##..*6', 8: '.####./##..##*3/.####./##..##*4/.####.',
  9: '.####./##..##*4/.#####/....##*3/.####.', '!': '##*7/../##*2', '+': '0:....../....../..##..*2/######/..##..*2', '/': '....##*2/...##.*2/..##..*2/.##...*2/##....*2',
});

// A title in the game's own letters: warm from below, a dark rim, and sliced through on a slant with
// the lower half knocked one pixel aside (n: times its size).
function hyuTitle(s, x, y, o = {}) {
  const n = o.n || 1, L = lettersOf(s, FONT_E, o.track || 2), cap = FONT_E.cap;
  let p = { w: L.w + 2, h: cap + 2 };
  p.m = new Uint8Array(p.w * p.h);
  for (const [g, gx] of L.out) g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') p.m[(1 + g.y + j) * p.w + 1 + gx + i] = 1; });
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; p = scaleMask(p, f); q /= f; }
  const X0 = Math.round(x - (o.align === 'center' ? p.w / 2 : 0)), Y0 = Math.round(y - p.h);
  const slope = o.slope === undefined ? -0.12 : o.slope, mid = p.h * 0.56, cutY = i => mid + (i - p.w / 2) * slope * (n > 1 ? 1 : 0.5);
  const on = (i, j) => i >= 0 && j >= 0 && i < p.w && j < p.h && p.m[j * p.w + i] === 1;
  // below the cut, letters are shifted by sh pixels
  const sh = o.cut === false ? 0 : n, src = (i, j) => (j > cutY(i) ? on(i - sh, j) : on(i, j));
  const R = ['#fff6e2', '#ffe6bc', '#ffd08a', '#ffac5a', '#f07a36'];
  for (let j = -2; j < p.h + 3; j++) for (let i = -2; i < p.w + sh + 3; i++) {
    const X = X0 + i, Y = Y0 + j;
    if (src(i, j)) {
      const t = clamp(j / p.h, 0, 0.999), k = Math.min(4, Math.floor(t * 4.2 + bayer(i, j) * 0.8));
      ulP(X, Y, !src(i, j - 1) ? R[0] : R[k]);
    } else if (src(i - 1, j) || src(i + 1, j) || src(i, j - 1) || src(i, j + 1) || src(i - 1, j - 1) || src(i + 1, j - 1)) ulP(X, Y, '#140708');
    else if (src(i - 1, j - 2) || src(i, j - 2)) ulP(X, Y, 'rgba(20,7,8,0.7)');
  }
  // the cut itself: a hot hairline running past both ends of the word
  if (o.cut !== false) for (let i = -10 * n; i < p.w + 10 * n; i++) {
    const j = Math.round(cutY(i)), end = Math.min(i + 10 * n, p.w + 10 * n - i) / (10 * n);
    if (end < 1 && hash2(i, 3, 7) > end) continue;
    if (!src(i, j)) ulP(X0 + i, Y0 + j, end < 1 ? '#ff8a3a' : '#ffd08a');
  }
  return p.w;
}

// ---------------------------------------------------------------- shapes

const HY = { coal: ['#0b0809', '#120d0e', '#181213', '#201819'], hot: ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c', '#6a1c10'], cream: '#f4e6cc', dim: '#a8988a', scarf: '#c8283a' };

// A slab of charcoal, its edge on side `cut` sliced on a slant (by `lean` pixels over its height) and
// hot; the opposite edge fades out. a: how solid it is.
function cutSlab(x, y, w, h, o = {}) {
  const lean = o.lean === undefined ? Math.round(h * 0.3) : o.lean, right = o.cut !== 'left', fade = o.fade === undefined ? 24 : o.fade, a = o.a || 0.92;
  const g = UI.g;
  for (let j = 0; j < h; j++) {
    const edge = right ? x + w - Math.round(lean * j / h) : x + Math.round(lean * (1 - j / h));
    const x0 = right ? x : edge, x1 = right ? edge : x + w;
    for (let i = x0; i < x1; i++) {
      const d = right ? i - x0 : x1 - 1 - i;                                    // distance from the fading side
      if (d < fade && bayer(i, j) * fade > d) continue;
      const tone = HY.coal[Math.min(3, Math.floor((1 - j / h) * 1.6 + hash2(i >> 2, j >> 1, 5) * 0.5 + (o.lift || 0)))];
      g.globalAlpha = a; g.fillStyle = tone; g.fillRect(i, y + j, 1, 1);
    }
    g.globalAlpha = 1;
    if (o.hot !== false) {
      // the cut edge: white-hot core, then ember, then a dull red rim outside
      const c = o.hot === 'dull' ? [HY.hot[2], HY.hot[3], HY.hot[4]] : [HY.hot[0], HY.hot[1], HY.hot[3]];
      const s = right ? 1 : -1;
      ulP(edge - (right ? 1 : 0), y + j, c[0]); ulP(edge + s - (right ? 1 : 0), y + j, c[1]); if (j % 3) ulP(edge + s * 2 - (right ? 1 : 0), y + j, c[2]);
    }
  }
  // a faint light along the top, and embers lifting off the cut
  for (let i = 0; i < w - lean; i++) if (hash2(i, y, 2) > 0.3) ulP(right ? x + i + fade * 0.2 : x + lean + i, y, '#2c2224');
  if (o.hot !== false && o.hot !== 'dull') for (let k = 0; k < (o.embers || 5); k++) {
    const j = Math.floor(hash2(k, x, 9) * h), ex = (right ? x + w - lean * j / h : x + lean * (1 - j / h)) + (right ? 1 : -1) * (2 + hash2(k, y, 3) * 8);
    ulP(ex, y + j - hash2(k, 1, 4) * 6, k % 2 ? HY.hot[1] : HY.hot[2]);
  }
}

// The sword trail under a chosen row: a thin arc that swells, then tapers to nothing.
function trailMark(x, y, w) {
  for (let i = 0; i < w; i++) {
    const k = i / w, th = Math.sin(Math.PI * Math.pow(k, 0.6)) * 3.2, yy = y + Math.round(Math.sin(k * Math.PI) * -2);
    for (let t = 0; t < th; t++) {
      if (k > 0.7 && hash2(i, t, 11) < (k - 0.7) * 2.6) continue;
      ulP(x + i, yy + t, t < 1 ? HY.hot[0] : t < 2 ? HY.hot[1] : HY.hot[2]);
    }
  }
}

// A bar shaped like a blade: square at the hilt, a point at the end.
function bladeBar(x, y, w, h, k, col, o = {}) {
  const tip = h + 2, fill = Math.round((w - tip) * clamp(k, 0, 1));
  for (let j = -1; j <= h; j++) {
    const inset = j < 0 || j === h ? 1 : 0;
    ulR(x - 1, y + j, w - tip + 1 + inset, 1, '#0a0607');
  }
  for (let j = 0; j < h; j++) {
    ulR(x, y + j, w - tip, 1, j === 0 ? '#2a1e20' : '#1a1214');
    ulR(x, y + j, fill, 1, j === 0 ? o.hi || '#ffffff' : j === h - 1 ? o.lo || col : col);
    const t = Math.round(tip * (1 - Math.abs(j - (h - 1) / 2) / ((h + 1) / 2)));
    ulR(x + w - tip, y + j, t, 1, k >= 1 ? col : '#1a1214');
    ulP(x + w - tip + t, y + j, '#0a0607');
  }
}

// One ember of Focus: a small flame, lit or cold.
function focusEmber(x, y, lit, hot) {
  const F = [[2, 0], [1, 1], [2, 1], [1, 2], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3], [0, 4], [1, 4], [2, 4], [3, 4], [1, 5], [2, 5]];
  for (const [i, j] of F) ulP(x + i - 1, y + j, '#0a0607');
  for (const [i, j] of F) ulP(x + i, y + j, '#0a0607');
  for (const [i, j] of F) {
    const c = !lit ? (j < 3 ? '#2a1e20' : '#3a2a2a') : hot ? (j < 2 ? '#ffffff' : j < 4 ? '#fff2cc' : '#ffc062') : (j < 2 ? '#fff2cc' : j < 4 ? '#ffc062' : '#ff7a2a');
    ulP(x + i, y + j - 1, c);
  }
}

// ---------------------------------------------------------------- the reward screen

function hyuReward() {
  // the run, on a slab cut down its right side
  cutSlab(0, 18, 150, 300, { lean: 26, fade: 10 });
  hyuTitle('THE RUN', 16, 46, { cut: false, track: 2 });
  ulR(16, 52, 100, 1, HY.hot[3]); ulR(16, 53, 60, 1, HY.hot[4]);
  uiText('HP', 16, 72, { color: HY.dim }); uiText('44 / 60', 118, 72, { color: HY.cream, align: 'right' });
  bladeBar(16, 76, 104, 4, 44 / 60, '#e8c070', { hi: '#fff2cc', lo: '#b88a40' });
  uiText('GOLD', 16, 98, { color: HY.dim }); uiText('48', 112, 98, { color: '#ffc062', align: 'right' });
  uiText('FIGHTS WON', 16, 112, { color: HY.dim }); uiText('3', 108, 112, { color: HY.cream, align: 'right' });
  uiText('BOONS', 16, 136, { color: HY.hot[2] });
  uiText('Whetstone', 16, 150, { color: HY.cream }); uiText('Steady Stance', 16, 162, { color: HY.cream });
  // the title, sliced, over a long slab cut on its left
  cutSlab(176, 30, 464, 48, { cut: 'left', lean: 18, fade: 40, embers: 7 });
  hyuTitle('VICTORY', 410, 68, { n: 2, align: 'center', track: 3 });
  uiText('+15 gold', 410, 92, { color: '#ffc062', edge: 'line', align: 'center' });
  uiText('Choose a boon', 410, 106, { color: HY.cream, edge: 'line', align: 'center' });
  UL.boons.forEach(([name, text, tier], i) => {
    const y = 116 + i * 38, on = i === UL.sel, x = 206 - i * 6;
    cutSlab(x, y, 420, 30, { cut: 'left', lean: 9, fade: 30, hot: on ? true : 'dull', lift: on ? 0.6 : 0, embers: on ? 4 : 0 });
    if (on) trailMark(x - 6, y + 31, 330);
    uiText(name, x + 20, y + 13, { color: tier === 2 ? '#ff9a4a' : on ? '#ffffff' : HY.cream });
    uiText(tier === 2 ? 'RARE' : 'BOON', x + 392, y + 13, { color: tier === 2 ? '#ff9a4a' : '#6a5a54', align: 'right' });
    uiText(text, x + 18, y + 25, { color: on ? '#d8c8b4' : HY.dim });
  });
  cutSlab(186, 234, 150, 18, { cut: 'left', lean: 5, fade: 20, hot: 'dull' });
  uiText('Take nothing', 202, 247, { color: HY.dim });
}

// ---------------------------------------------------------------- the fight's HUD

function hyuFight(F) {
  const hero = F.units.find(u => u.side === 'hero'), foes = F.units.filter(u => u.side === 'enemy');
  // where we are, top left: small, no plate
  uiText('AREA 1', 10, 16, { color: HY.hot[1], edge: 'line', track: 1 }); uiText('THE SPARRING GOLEM', 48, 16, { color: HY.cream, edge: 'line', track: 1 });
  // the turns: slanted cards along the top, the one acting now bigger, with a hot top edge
  const order = [hero, foes[0], hero, foes[0], hero, hero, foes[0], hero];
  let x = 214;
  order.forEach((u, i) => {
    const big = i === 0, s = big ? 26 : 18, y = big ? 8 : 12, lean = big ? 6 : 4;
    for (let j = -1; j <= s; j++) ulR(x + Math.round(lean * (1 - j / s)) - 1, y + j, s + 2, 1, '#0a0607');
    UI.g.save(); UI.g.beginPath();
    UI.g.moveTo(x + lean, y); UI.g.lineTo(x + lean + s, y); UI.g.lineTo(x + s, y + s); UI.g.lineTo(x, y + s); UI.g.closePath(); UI.g.clip();
    ulR(x, y, s + lean, s, u.side === 'hero' ? '#2a1418' : '#181213');
    Portraits.draw(u, x + lean / 2, y, s);
    UI.g.restore();
    ulR(x + lean, y - 1, s, 1, big ? HY.hot[0] : u.side === 'hero' ? HY.scarf : '#4a3a36');
    if (big) { ulR(x + lean, y - 2, s, 1, HY.hot[2]); ulR(x, y + s, s, 1, HY.hot[3]); }
    x += s + (big ? 8 : 4);
  });
  // each foe: its name and two blades over it
  for (const u of foes) {
    const top = Math.max(52, u.y + Portraits.of(u).oy - 8), bx = u.x - 28;
    uiText(u.name, u.x, top - 6, { color: HY.cream, edge: 'line', align: 'center' });
    bladeBar(bx, top - 1, 58, 3, 0.72, HY.scarf, { hi: '#ff8a8a', lo: '#8a1424' });
    bladeBar(bx, top + 5, 44, 2, 0.4, HY.hot[2], { hi: HY.hot[1] });
  }
  // the hero: a slab cut up its right side, rising out of the bottom-left corner
  cutSlab(0, AH - 60, 172, 44, { lean: 14, fade: 8 });
  uiText('HP', 12, AH - 45, { color: HY.dim }); uiText(hero.hp + ' / ' + hero.hpMax, 140, AH - 45, { color: HY.cream, align: 'right' });
  bladeBar(12, AH - 40, 132, 4, hero.hp / hero.hpMax, '#e8c070', { hi: '#fff2cc', lo: '#b88a40' });
  uiText('FOCUS', 12, AH - 24, { color: HY.dim });
  for (let i = 0; i < FOCUS_MAX; i++) focusEmber(50 + i * 10, AH - 31, i < 5, i >= 3 && i < 5);
  // what to press, low in the middle
  uiText('Space: block  ·  block every blow perfectly to counter  ·  Shift: dodge', AW / 2, AH - 8, { color: HY.cream, edge: 'line', align: 'center' });
}
