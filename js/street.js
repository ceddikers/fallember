'use strict';
// The street (v0.10.0, laid out on levels in v0.10.1; docs/plan/done/04 section 8): "one side-view street at sunset, in the fight stage's
// style. The hero walks left and right between the buildings, using the fight's own sprites, and Space
// enters one."
//
// It is painted once, like the stage, but wider than the screen (three layers that slide at different
// speeds), then lit by the same light map. Eight places stand along it, as the plan lists them. Four are
// open (the Yard, the Storehouse, the Forge, the Gate) and lit. Four have no keeper yet (the Archive, the
// Hearth, the Tannery, the Charm-maker's stall): "a building is a dark doorway until its keeper arrives,
// then it lights up".
//
// The hero is the fight's own sprite on a rig of his own. Gravecaller's rig has a real gait (feet planted
// on the ground and swung, hips turning with the stride), which the fights never use; here it carries him
// along the street. Nothing in this file is read by a fight.

// Heights below are counted as they were first drawn; the whole scene then sits DY lower on the screen.
const STREET = { W: 1540, B: 226, Y: 286, M: 8, DY: 24, FAR: 0.15, FRONT: 1.35, MINX: 34, MAXX: 1506 };
// x: the middle of its door. label: where its name is shown. open: it can be entered (v0.11.0: by what
// has been done, items.js townOpen; a place that opens is painted lit, so the street is painted again).
const STREET_PLACES = [
  { id: 'yard', name: 'The Yard', x: 122, label: 104 },
  { id: 'archive', name: 'The Archive', x: 300, label: 36 },
  { id: 'store', name: 'The Storehouse', x: 480, label: 56 },
  { id: 'hearth', name: 'The Hearth', x: 690, label: 52 },
  { id: 'forge', name: 'The Forge', x: 905, label: 80 },
  // (v0.86.0, plan 34) the Tannery's door is gone until armour crafting has a plan; its house stands unlit
  { id: 'stall', name: "The Charm-maker's Stall", x: 1235, label: 122 },
  { id: 'gate', name: 'The Gate', x: 1420, label: 30 },
];
for (const P of STREET_PLACES) Object.defineProperty(P, 'open', { get: () => townOpen(P.id) });
const STREET_KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };

// (v0.10.1) The user: "add more variety to the layout so its not a straight line". So the ground is not
// level, the fronts do not stand in a row, and he is not on a rail:
//  - four terraces joined by three flights of steps: [from x, to x, level before, level after, step width];
const STREET_STEPS = [[358, 400, 0, 18, 7], [796, 824, 18, 6, 7], [1279, 1339, 6, 36, 6]];
// how high the ground is at x, in art pixels above the lowest terrace
function streetG(x) {
  let g = STREET_STEPS[0][2];
  for (const [x0, x1, a, b, w] of STREET_STEPS) {
    if (x < x0) return g;
    if (x < x1) return a + Math.round((b - a) * (Math.floor((x - x0) / w) + 1) / Math.round((x1 - x0) / w));
    g = b;
  }
  return g;
}
//  - some buildings stand forward of the rest, out into the street: [from x, to x, how far];
const STREET_FWD = [[245, 355, 8], [825, 985, 12], [1195, 1275, 18]];
// how far forward the house fronts stand at x (it eases off past a building's corner, so he slides round it)
function streetF(x) { let f = 0; for (const [x0, x1, d] of STREET_FWD) f = Math.max(f, d * clamp(1 - Math.max(x0 - x, x - x1, 0) / 14, 0, 1)); return f; }
//  - he walks toward and away from the camera as well as along: from `back` behind his line (less where a
//    building stands forward) to `front` before it;
const STREET_DEPTH = { back: -44, front: 34 };
//  - a plaza with a well before the Hearth: he walks round the well, and behind it.
const STREET_WELL = { x: 640, d: -20, rx: 25, rd: 9 };

const Street = {
  far: null, mid: null, front: null, lamps: [], smokes: [], coals: null, state: '',
  cam: 480, last: 0, keys: { left: false, right: false, up: false, down: false }, well: null, sun: { x: 430, y: 176 },

  // ---------------------------------------------------------------- painting

  // which doors are open, as one word: the street is painted again when it changes
  doors() { return STREET_PLACES.map(P => (P.open ? 1 : 0)).join(''); },
  build() {
    const S = STREET, M = S.M, DY = S.DY, H = AH + M * 2 + DY, B = S.B, lamps = this.lamps = [], smokes = this.smokes = [];
    const lit = { archive: townOpen('archive'), hearth: townOpen('hearth'), stall: townOpen('stall') };
    this.state = this.doors();
    const mk = w => { const img = new ImageData(w, H); return { img, P: new Uint32Array(img.data.buffer), w }; };
    const done = L => { const c = document.createElement('canvas'); c.width = L.w; c.height = H; c.getContext('2d').putImageData(L.img, 0, 0); return c; };
    let L = null, clip = null, LIFT = 0;      // LIFT: how far up what is painted next sits (its terrace, less how far forward it stands)
    const CC = {}, C = h => CC[h] || (CC[h] = PK(h));
    const at = (x, y) => (y - LIFT + M + DY) * L.w + x + M, inL = (x, y) => x + M >= 0 && y - LIFT + M + DY >= 0 && x + M < L.w && y - LIFT + M + DY < H;
    const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (inL(x, y) && (!clip || clip(x, y))) L.P[at(x, y)] = c; };
    const fill = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
    const tone = (rgb, k) => packRGB(...rgb.map(v => Math.round(clamp(v * k, 0, 255))));
    const mixHex = (a, b, k) => packRGB(...mixRGB(hexRGB(a), hexRGB(b), k).map(Math.round));
    // darkens what is already painted (a shadow lying on it)
    const shade = (x, y, k) => { if (!inL(x, y)) return; const v = L.P[at(x, y)]; if (!(v >>> 24)) return; L.P[at(x, y)] = packRGB(Math.min(255, Math.round((v & 255) * k)), Math.min(255, Math.round(((v >> 8) & 255) * k)), Math.min(255, Math.round(((v >> 16) & 255) * (k + (1 - k) * 0.25)))); };
    const within = (fn, body) => { const old = clip; clip = old ? (x, y) => old(x, y) && fn(x, y) : fn; body(); clip = old; };
    // a small hand-typed picture: rows of letters, each a colour
    const art = (rows, pal, x, y) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) put(x + i, y + j, C(pal[ch])); }));
    const artB = (rows, pal, cx, base) => art(rows, pal, Math.round(cx - rows[0].length / 2), base - rows.length);
    // the dark where something stands on the floor
    const contact = (cx, y, w) => { for (let i = -Math.ceil(w / 2) - 1; i <= Math.ceil(w / 2) + 1; i++) { shade(cx + i, y, 0.6); if (bayer(cx + i, y) < 0.6) shade(cx + i, y + 1, 0.72); } };

    // ================================================================ far away: sky, sun, mountains, sea
    const FW = AW + Math.ceil((S.W - AW) * S.FAR), OY = 24, sun = this.sun;
    L = mk(FW + M * 2);
    const SKY = [[0, '#1c2a56'], [0.3, '#2f4a86'], [0.55, '#6a65a2'], [0.74, '#c07f84'], [0.9, '#eaa878'], [1, '#f2c088']];
    const skyAt = t => { for (let i = 1; i < SKY.length; i++) if (t <= SKY[i][0]) return mixHex(SKY[i - 1][1], SKY[i][1], (t - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0])); return C(SKY[SKY.length - 1][1]); };
    const BANDS = 20, band = []; for (let i = 0; i < BANDS; i++) band.push(skyAt(i / (BANDS - 1)));
    for (let y = -M - DY; y < 170 + OY; y++) for (let x = -M; x < FW + M; x++) {
      const t = clamp((y + M + DY) / (168 + OY + M + DY), 0, 1);
      put(x, y, band[clamp(Math.floor(t * (BANDS - 1) + bayer(x, y) * 0.9), 0, BANDS - 1)]);
    }
    for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) {
      const d = Math.hypot(x, y);
      if (d <= 12.5) put(sun.x + x, sun.y + y, C(d < 9 ? '#eccf92' : '#e6b880'));
      else if (d <= 17 && bayer(x, y) < (17 - d) / 6) put(sun.x + x, sun.y + y, C('#e2ac80'));
    }
    for (const [cx, cy, w, h, s] of [[70, 50, 120, 9, 1], [250, 34, 90, 7, 2], [470, 66, 150, 11, 3], [180, 96, 100, 7, 4], [360, 118, 130, 8, 5], [20, 126, 70, 6, 6], [580, 104, 90, 6, 7], [660, 44, 120, 9, 8], [740, 130, 100, 7, 9], [540, 20, 80, 6, 10]]) {
      for (let x = -w / 2; x < w / 2; x++) {
        const u = (x + w / 2) / w, lump = 0.55 + 0.45 * Math.sin(u * 19 + s) * Math.sin(u * 7 + s * 2);
        const top = Math.round(h * Math.sin(Math.PI * u) * (0.5 + 0.5 * lump)), low = Math.round(2 * Math.sin(Math.PI * u));
        for (let j = -top; j <= low; j++) {
          const k = (j + top) / (top + low + 1);
          put(Math.round(cx + x), cy + j, C(k > 0.72 ? '#f0b488' : k > 0.4 ? (bayer(x, j) < 0.5 ? '#d2909a' : '#c2849a') : cy < 80 ? '#7d76aa' : '#9a7fa6'));
        }
      }
    }
    const ridge = (base, amp, s, top, low) => {
      for (let x = -M; x < FW + M; x++) {
        const y0 = Math.round(base - amp * (0.55 * Math.sin(x * 0.021 + s) + 0.3 * Math.sin(x * 0.057 + s * 3) + 0.15 * Math.sin(x * 0.13 + s * 5)) - (hash2(x >> 2, s, 3) < 0.5 ? 1 : 0));
        for (let y = y0; y < 164 + OY; y++) put(x, y, bayer(x, y) < (y - y0) / 26 ? C(low) : C(top));
      }
    };
    ridge(140 + OY, 13, 1.7, '#62669c', '#9080a8');
    ridge(153 + OY, 8, 4.1, '#454a7a', '#6a6492');
    for (let y = 162 + OY; y < 180 + OY; y++) for (let x = -M; x < FW + M; x++) {
      let c = C(y < 165 + OY ? '#4a639a' : y < 170 + OY ? '#3a5288' : '#2e4274');
      const dx = Math.abs(x - sun.x), reach = 10 + (y - 162 - OY) * 2.2;
      if (dx < reach && hash2(x >> 1, y, 7) < 0.62 - dx / reach * 0.5) c = C(hash2(x >> 1, y, 9) < 0.4 ? '#f6dca0' : '#e8a47c');
      else if (hash2(x >> 2, y, 11) < 0.06) c = C('#6f86b8');
      put(x, y, c);
    }
    fill(-M, 180 + OY, FW + M * 2, AH - 180 - OY + M, C('#2b2540'));
    this.far = done(L);

    // ================================================================ the street itself
    L = mk(S.W + M * 2);
    const IRON = C('#231d30');
    const STONE = ['#8d86a2', '#837c98', '#978fab', '#7a738f'];
    // one stone, lit on its own: a bright top, dark under and to the right
    const WALL = ['#6f6a88', '#68627e', '#787290', '#605a76'];
    let PAL = STONE;
    const stone = (x, y, w, h, s, lift = 0) => {
      const base = hexRGB(PAL[Math.floor(hash2(x, y, s) * PAL.length)]).map(v => v + lift);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        let k = 1;
        if (j === 0) k = 1.22; else if (j === h - 1 || i === w - 1) k = 0.62; else if (i === 0) k = 0.84;
        else if (hash2(x + i, y + j, s + 3) < 0.07) k = 0.84;
        put(x + i, y + j, tone(base, k));
      }
    };
    // a wall of them, in courses from the foot up
    const stones = (x0, y0, w, h, s, lift = 0, ch = 7) => {
      PAL = WALL;
      for (let y = y0 + h - ch, r = 0; y > y0 - ch; y -= ch, r++) {
        const top = Math.max(y, y0), hh = y + ch - top;
        let x = x0 - Math.floor(hash2(r, s, 5) * 10) - (r % 2 ? 9 : 0);
        while (x < x0 + w) {
          const sw = 14 + Math.floor(hash2(x, r, s) * 10), a = Math.max(x, x0), b = Math.min(x + sw, x0 + w);
          if (b - a >= 2 && hh >= 2) stone(a, top, b - a, hh, s + r, lift);
          x += sw;
        }
      }
      PAL = STONE;
    };
    // the low sun catches a wall's right edge
    const sunEdge = (x, y0, y1) => { for (let y = y0; y < y1; y++) put(x, y, C(hash2(x, y, 63) < 0.7 ? '#f0b890' : '#c89a8c')); };
    // battlements along a wall's top
    const merlons = (x0, x1, y, s, lift) => { for (let x = x0; x + 8 <= x1; x += 14) stone(x, y - 7, 8, 7, s, lift + 10); };
    const plaster = (x0, y0, w, h, s, base = '#d8b99e') => {
      const b = hexRGB(base);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j, n = hash2(x, y, s);
        let k = 1;
        if (j < 7 && bayer(x, y) < (7 - j) / 8) k = 0.72;                                   // under the eave
        else if (n < 0.06) k = 0.9; else if (n > 0.975) k = 1.07;
        if (hash2(x >> 1, s, 7) < 0.1 && j > 4 && j < 10 + hash2(x >> 1, 1, s) * 18) k *= 0.9;   // a stain run down from the roof
        if (j > h - 6 && bayer(x, y) < (j - (h - 6)) / 7) k *= 0.8;                         // damp at the foot
        put(x, y, tone(b, k));
      }
    };
    const TIMBER = hexRGB('#3c2a34');
    const beam = (x, y, w, h) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const k = w >= h ? (j === 0 ? 1.5 : j === h - 1 ? 0.6 : 1) : (i === 0 ? 1.5 : i === w - 1 ? 0.6 : 1);
        put(x + i, y + j, tone(TIMBER, k * (hash2(x + i, y + j, 5) < 0.1 ? 0.85 : 1)));
      }
    };
    const brace = (x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)); put(x, y, tone(TIMBER, 1.4)); put(x + 1, y, tone(TIMBER, 1)); put(x + 2, y, tone(TIMBER, 0.6)); } };
    const WOOD = ['#74523c', '#684835', '#7e5a40', '#5e4032'];
    const planks = (x0, y0, w, h, s, pw = 5, dim = 1) => {
      for (let i = 0; i < w; i++) {
        const pi = Math.floor(i / pw), base = hexRGB(WOOD[Math.floor(hash2(pi, s, 3) * WOOD.length)]);
        for (let j = 0; j < h; j++) {
          let k = i % pw === pw - 1 ? 0.55 : i % pw === 0 ? 1.12 : 1;
          if (j === 0) k *= 1.15;
          if (hash2(x0 + i, (y0 + j) >> 1, s) < 0.03) k *= 0.8;
          put(x0 + i, y0 + j, tone(base, k * dim));
        }
      }
    };
    const ROOF = { slate: ['#474e7c', '#3e4570', '#515a8a', '#383e66'], tile: ['#9a554c', '#8c4c48', '#a65f52', '#804644'] };
    // A roof seen from the street: rows of tiles, each lit along its top with a shadow under its lip, the
    // rows narrower toward the ridge.
    const roof = (x0, y0, w, h, kind, s, inset = 0.5) => {
      const T = ROOF[kind];
      for (let j = 0; j < h; j++) {
        const up = h - 1 - j, r = Math.floor(up / 4), jr = up % 4, ins = Math.round(up * inset), off = r % 2 ? 3 : 0;
        for (let i = ins; i < w - ins; i++) {
          const ti = Math.floor((i + off) / 6), base = hexRGB(T[Math.floor(hash2(ti, r, s) * T.length)]);
          let k = jr === 0 ? 0.6 : jr === 3 ? 1.22 : 1;
          if ((i + off) % 6 === 5) k *= 0.72;
          if (hash2(ti, r, s + 9) < 0.08) k *= 0.8;
          if (i === ins) k *= 0.7;
          put(x0 + i, y0 + j, i >= w - ins - 1 ? C('#e8ac84') : hash2(ti, r, s + 11) < 0.035 && jr ? C('#4f7f4c') : tone(base, k));
        }
      }
      const top = Math.round((h - 1) * inset);
      for (let i = top; i < w - top; i++) put(x0 + i, y0 - 1, C(hash2(i >> 2, s, 13) < 0.75 ? '#eab48c' : '#b08a8c'));       // the ridge, in the last of the sun
      fill(x0, y0 + h, w, 1, C('#241c2c'));
    };

    // An opening with a round or a flat head. kind: 'lit' (open, warm inside), 'shut' (a plank door),
    // 'through' (a hole in the wall: o.through paints what is seen through it, or leaves it clear).
    const opening = (cx, base, w, h, flat) => (x, y) => {
      if (x < cx - w / 2 || x >= cx + w / 2 || y >= base || y < base - h) return false;
      if (flat) return true;
      const r = w / 2, cy = base - h + r;
      return y + 0.5 >= cy || Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r;
    };
    const GLOW = ['#f6dca0', '#f0c078', '#e09a4c', '#b86c34', '#7c4428', '#4a2a22', '#2c1c1e'];
    const door = (cx, base, w, h, o = {}) => {
      const fw = o.fw === undefined ? 3 : o.fw, inn = opening(cx, base, w, h, o.flat), out = opening(cx, base, w + fw * 2, h + fw, o.flat), r = w / 2 + fw, cy = base - h + w / 2;
      for (let y = base - h - fw; y < base; y++) for (let x = cx - w / 2 - fw; x < cx + w / 2 + fw; x++) {
        if (inn(x, y)) {
          if (o.kind === 'through') { const c = o.through ? o.through(x, y) : 0; if (inL(x, y)) L.P[at(x, y)] = c || 0; continue; }
          if (o.kind === 'lit') {
            const d = Math.hypot((x + 0.5 - cx) / (w * 0.6), (base - y) / (h * 0.95));
            put(x, y, (o.inside && o.inside(x, y)) || C(GLOW[clamp(Math.floor(d * 6.4 + bayer(x, y) * 0.9 - 0.3) + (o.dark || 0), 0, 6)]));
            continue;
          }
          // shut: planks, two iron bands and a ring; a dark line where it meets the frame
          const pi = Math.floor((x - cx + 64) / 4), wd = hexRGB(WOOD[Math.floor(hash2(pi, cx, 3) * WOOD.length)]);
          let k = (x - cx + 64) % 4 === 3 ? 0.5 : 0.82;
          if (!inn(x - 1, y) || !inn(x + 1, y) || !inn(x, y - 1)) k = 0.3;
          if (w >= 30 && (x === cx || x === cx - 1)) k = 0.3;
          const b1 = base - Math.round(h * 0.28), b2 = base - Math.round(h * 0.66);
          if (y === b1 || y === b2) put(x, y, C('#4a4458')); else if (y === b1 + 1 || y === b2 + 1) put(x, y, C('#231d30'));
          else put(x, y, tone(wd, k));
        } else if (out(x, y)) {
          if (o.frame === 'timber') { put(x, y, tone(TIMBER, !out(x - 1, y) || !out(x, y - 1) ? 1.5 : !out(x + 1, y) ? 0.6 : 1)); continue; }
          // a stone surround: voussoirs round the head, blocks down the sides
          const round = !o.flat && y + 0.5 < cy, a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), seg = round ? Math.floor(a * r / 7) : Math.floor((base - y) / 7);
          const joint = round ? Math.floor((a + 0.9 / r) * r / 7) !== seg : (base - y) % 7 === 0;
          const b = hexRGB('#a8a1ba'), k = (0.94 + hash2(seg, cx, round ? 3 : x < cx ? 5 : 7) * 0.16) * (joint ? 0.62 : !out(x, y - 1) ? 1.2 : !inn(x + 1, y) && out(x + 1, y) ? 1 : 1);
          put(x, y, tone(b, k));
        }
      }
      if (o.kind === 'shut') { const rx = w >= 30 ? cx + 3 : cx + Math.round(w / 4), ry = base - Math.round(h * 0.45); fill(rx, ry, 2, 3, C('#8c8aa8')); put(rx, ry + 3, IRON); put(rx + 1, ry + 3, IRON); }
      if (o.step !== false) { stone(cx - w / 2 - fw - 3, base, w + fw * 2 + 6, 3, 5, 26); }
      return inn;
    };
    const win = (x, y, w, h, kind) => {
      fill(x - 1, y - 1, w + 2, h + 2, C('#32232c')); fill(x - 1, y - 1, w + 2, 1, C('#5c4148'));
      if (kind === 'shut') {
        planks(x, y, w, h, x, 4, 0.78);
        fill(x + Math.floor(w / 2), y, 1, h, C('#231a22'));
        for (const hy of [y + 3, y + h - 5]) { fill(x, hy, 3, 1, IRON); fill(x + w - 3, hy, 3, 1, IRON); }
      } else {
        const LIT = ['#f8e0a8', '#f0c078', '#e2a650', '#c97c34'];
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          if (kind === 'lit') put(x + i, y + j, C(LIT[clamp(Math.floor(Math.hypot((i + 0.5 - w / 2) / w, (j - h * 0.62) / h) * 5.4 + bayer(i, j) * 0.8), 0, 3)]));
          else { const d = i + j * 0.6; put(x + i, y + j, C(d > w * 0.45 && d < w * 0.45 + 3 ? '#3a4068' : j > h * 0.7 ? '#1c1e36' : '#252946')); }
        }
        if (kind !== 'lit') { put(x + 1, y + 1, C('#6a74a4')); put(x + 2, y + 1, C('#4a5484')); }
        const mc = C(kind === 'lit' ? '#5a3020' : '#32232c');
        if (w >= 9) fill(x + Math.floor(w / 2), y, 1, h, mc);
        fill(x, y + Math.round(h * 0.4), w, 1, mc);
      }
      fill(x - 2, y + h + 1, w + 4, 1, C('#b4acc4')); fill(x - 2, y + h + 2, w + 4, 1, C('#5e5874'));
    };
    const LANT = ['..iii..', '.iiiii.', '.igGgi.', 'igGWGgi', 'igGWGgi', 'igGGGgi', '.igGgi.', '.iiiii.', '..iii..', '...i...'];
    const lantern = (lx, y, lit) => {
      art(LANT, lit ? { i: '#231d30', g: '#c97c34', G: '#e2a650', W: '#f0cc88' } : { i: '#231d30', g: '#343048', G: '#423e5a', W: '#56526e' }, lx - 3, y);
      lamps.push({ x: lx, y: y + 4 - LIFT, gy: B - LIFT, lit });
    };
    // on an iron arm out of the wall (side: which way the wall is)
    const wallLantern = (lx, y, side, lit) => {
      for (let i = 0; i <= 5; i++) put(lx + side * i, y - 3, IRON);
      for (let i = 3; i <= 5; i++) put(lx + side * i, y - 3 + (i - 2), IRON);
      put(lx, y - 2, IRON); put(lx, y - 1, IRON);
      lantern(lx, y, lit);
    };
    const lampPost = (x, lit) => {
      fill(x, B - 62, 2, 67, C('#2a2434')); fill(x, B - 62, 1, 67, C('#4a4458')); fill(x - 1, B + 3, 4, 3, C('#2a2434')); fill(x - 2, B + 5, 6, 1, IRON);
      fill(x, B - 62, 10, 1, IRON); for (let i = 1; i < 5; i++) put(x + 1 + i, B - 62 + 5 - i, IRON);
      put(x + 9, B - 61, IRON); put(x + 9, B - 60, C('#3a3248'));
      lantern(x + 9, B - 59, lit);
      contact(x + 1, B + 6, 5);
    };
    const ICON = {
      anvil: ['........', '########', '.######.', '...##...', '...##...', '..####..', '.######.'],
      crate: ['########', '#.#..#.#', '#..##..#', '#..##..#', '#.#..#.#', '########', '........'],
      swords: ['#......#', '.#....#.', '..#..#..', '...##...', '..#..#..', '##....##', '.#....#.'],
      book: ['........', '###..###', '#..##..#', '#..##..#', '#..##..#', '########', '........'],
      flame: ['...#....', '...##...', '..###.#.', '.####.#.', '.######.', '.######.', '..####..'],
      hide: ['#.####.#', '########', '.######.', '.######.', '.######.', '########', '#.#..#.#'],
    };
    // a board hung from an iron arm; x: where the arm leaves the wall, side: which way it reaches
    const sign = (x, y, icon, side = 1, dull = false) => {
      for (let i = 0; i <= 14; i++) put(x + side * i, y, IRON);
      for (let i = 1; i <= 4; i++) put(x + side * i, y + 5 - i, IRON);
      const bx = side > 0 ? x + 3 : x - 14;
      for (const cx of [bx + 1, bx + 10]) { put(cx, y + 1, C('#3a3248')); put(cx, y + 2, IRON); }
      fill(bx, y + 3, 12, 11, C('#5e4032')); fill(bx, y + 3, 12, 1, C('#8a6244')); fill(bx, y + 13, 12, 1, C('#32222a')); fill(bx + 11, y + 3, 1, 11, C('#32222a')); fill(bx, y + 4, 1, 9, C('#74523c'));
      art(ICON[icon], { '#': dull ? '#a08a6c' : '#e8c070' }, bx + 2, y + 5);
    };
    const banner = (x, y) => {
      fill(x - 1, y - 1, 14, 1, IRON);
      for (let j = 0; j < 34; j++) for (let i = 0; i < 12; i++) {
        if (j > 28 && Math.abs(i - 5.5) < (j - 28)) continue;
        const fold = (i + (j >> 3)) % 5 === 0;
        put(x + i, y + j, C(i === 0 || i === 11 ? '#d9b25c' : j === 0 ? '#9c7a3c' : fold ? '#1d4a5c' : (j % 9 === 4 ? '#d9b25c' : '#2a6478')));
      }
    };
    // a tree behind the wall: clumps of leaves, lit from the low sun on its right
    const tree = (cx, cy, r, trunkTo) => {
      fill(cx - 2, cy, 5, trunkTo - cy, C('#32242e')); fill(cx - 2, cy, 1, trunkTo - cy, C('#4a3640')); fill(cx + 2, cy, 1, trunkTo - cy, C('#b07a6c'));
      const blobs = [[0, 0, r], [-r * 0.62, r * 0.28, r * 0.6], [r * 0.62, r * 0.22, r * 0.62], [-r * 0.28, -r * 0.5, r * 0.6], [r * 0.32, -r * 0.46, r * 0.55]];
      for (let y = Math.floor(cy - r * 1.3); y < cy + r * 1.1; y++) for (let x = Math.floor(cx - r * 1.4); x < cx + r * 1.4; x++) {
        let d = 1e9;
        for (const [bx, by, br] of blobs) d = Math.min(d, Math.hypot(x - cx - bx, (y - cy - by) * 1.15) - br);
        d += (hash2(x >> 1, y >> 1, 41) - 0.5) * 5;
        if (d > 0) continue;
        const lx = (x - cx) / r, ly = (y - cy) / r, lit = lx * 0.6 - ly * 0.55 + (hash2(x >> 1, y >> 1, 43) - 0.5) * 0.8;
        put(x, y, C(d > -2 && lx > 0.15 && hash2(x >> 1, y >> 1, 45) < 0.7 ? '#dca478' : lit > 0.5 ? '#5a8a54' : lit > 0.05 ? '#3f6a48' : lit > -0.45 ? '#2f5240' : '#223c36'));
      }
    };

    // ---- behind everything: trees, then the low wall along the cliff's edge (the buildings cover most of it)
    for (const [tx, ty, tr, tt] of [[44, 126, 30, B - 60], [380, 160, 22, B - 18], [1312, 148, 30, B - 18], [1014, 170, 17, B - 18]]) { LIFT = streetG(tx); tree(tx, ty, tr, tt); }
    // the wall climbs with the ground, a stretch at a time
    for (let x0 = -M; x0 < S.W + M;) {
      const g0 = streetG(x0);
      let x1 = x0 + 1;
      while (x1 < S.W + M && streetG(x1) === g0) x1++;
      LIFT = g0;
      within(x => x >= x0 && x < x1, () => {
        for (let r = 0; r < 3; r++) {
          const y = B - 21 + r * 7, off = r % 2 ? -12 : 0;
          for (let x = -24 + off; x < S.W + 24; x += 24) if (x + 24 > x0 && x < x1) stone(x, y, 24, 7, 40 + r, r === 0 ? 14 : 0);
        }
        for (let x = x0; x < x1; x++) {
          const n = hash2(x >> 3, 2, 31);
          if (n < 0.45) continue;
          const len = Math.round((n - 0.45) * 22 * hash2(x, 4, 33));
          for (let j = 0; j < len; j++) put(x, B - 22 + j, C(j === 0 ? '#74a860' : hash2(x, j, 35) < 0.5 ? '#4f7f4c' : '#3a6444'));
        }
      });
      x0 = x1;
    }
    LIFT = 0;

    // ---- the floor: flagstones, worn pale along the way people walk. Each column of it sits at the height
    // of its terrace; down a flight of steps every tread is a little lighter or darker than the last.
    const FLAG = ['#a0949a', '#958990', '#a99da2', '#8b8088', '#9a8f96'].map(hexRGB), SW = 32, SD = 20;
    const floorAt = (x, yy, tread) => {           // yy: the height as it would be on the lowest terrace
      const v = yy - B - 2;
      if (v < 0) return C('#3a3350');
      const r = Math.floor(v / SD), j = v - r * SD, off = (r % 2 ? -SW / 2 : 0) + Math.round((hash2(r, 0, 71) - 0.5) * 8);
      const sx = Math.floor((x - off) / SW), i = x - off - sx * SW, x0 = sx * SW + off, y0 = B + 2 + r * SD;
      const base = FLAG[Math.floor(hash2(x0, r, 73) * FLAG.length)];
      const mid = 1 - clamp(Math.abs(y0 + SD / 2 - S.Y) / 64, 0, 1), lift = mid * 12 + (hash2(x0 >> 7, r, 87) - 0.5) * 6;
      if (mid < 0.55 && j >= SD - 2 && hash2(x, r, 81) < 0.5 - mid) { if (j === SD - 1) return C(hash2(x, r, 83) < 0.5 ? '#4f7f4c' : '#3a6444'); if (hash2(x, r, 85) < 0.3) return C('#74a860'); }
      let k = 1;
      if (j === 0) k = 1.14; else if (j === SD - 1 || i === SW - 1) k = 0.62; else if (i === 0 || j === 1 && hash2(x, y0, 75) < 0.3) k = 0.88;
      else if (hash2(x, yy, 77) < 0.05) k = 0.86;
      else if (hash2(x, yy, 79) < 0.018) k = 1.12;
      return packRGB(...base.map(c => Math.round(clamp((c + lift) * k * tread, 0, 255))));
    };
    // a tread of a flight of steps: one long slab of stone running back from the camera, jointed now and then
    const STEP = ['#b0a4a8', '#a69a9f', '#b6aaac'].map(hexRGB);
    const stepAt = (x, yy, st) => {
      const v = yy - B - 2;
      if (v < 0) return C('#3a3350');
      const n = Math.floor((x - st[0]) / st[4]), LEN = 44, off = Math.floor(hash2(n, st[0], 61) * LEN), r = Math.floor((v + off) / LEN), j = v + off - r * LEN;
      const base = STEP[Math.floor(hash2(n, r + st[0], 63) * STEP.length)], lift = (1 - clamp(Math.abs(yy - S.Y) / 64, 0, 1)) * 10;
      let k = 1;
      if (j === 0) k = 0.64; else if (j === 1) k = 1.1; else if (hash2(x, yy, 77) < 0.05) k = 0.88; else if (hash2(x, yy, 79) < 0.018) k = 1.1;
      return packRGB(...base.map(c => Math.round(clamp((c + lift) * k, 0, 255))));
    };
    for (let x = -M; x < S.W + M; x++) {
      const g = streetG(x), st = STREET_STEPS.find(q => x >= q[0] && x < q[1]);
      for (let y = B - g; y < AH + M; y++) put(x, y, st ? stepAt(x, y + g, st) : floorAt(x, y + g, 1));
    }
    // a step: its edge catches the light, and the corner under it lies in its shade
    for (let x = -M + 1; x < S.W + M; x++) {
      const g = streetG(x), gl = streetG(x - 1);
      if (gl === g) continue;
      const up = g > gl, hi = Math.max(g, gl), lo = Math.min(g, gl);
      for (let y = B - hi + 2; y < AH + M; y++) {
        shade(up ? x : x - 1, y, 1.2);
        if (y >= B - lo + 2) { shade(up ? x - 1 : x, y, 0.5); shade(up ? x - 2 : x + 1, y, 0.8); }
      }
      // (the riser's top corner, seen end on at the back)
      for (let y = B - hi; y < B - lo + 2; y++) put(up ? x - 1 : x, y, C(y < B - hi + 2 ? '#3a3350' : '#5a5068'));
    }
    for (const [cx, cy, s] of [[210, 262, 1], [560, 318, 2], [770, 250, 3], [1130, 330, 4], [1230, 300, 5], [990, 300, 6]]) {
      let x = cx, y = cy;
      LIFT = streetG(cx);
      for (let i = 0; i < 26; i++) { put(x, y, C('#4a4050')); put(x, y - 1, C('#b0a4a8')); x += hash2(i, s, 95) < 0.72 ? 1 : 0; y += hash2(i, s, 97) < 0.4 ? 1 : hash2(i, s, 99) < 0.2 ? -1 : 0; }
    }
    LIFT = 0;
    // the buildings stand between the street and the sun: their shade lies along their feet
    const foot = (x0, x1, deep = 11) => { for (let x = x0; x < x1; x++) for (let j = 0; j < deep; j++) if (bayer(x, j) < 1 - j / deep) shade(x, B + 2 + j, 0.7); };

    // ---- props
    const BARREL = ['..TTTTTT..', '.wWWwWWWd.', 'iiiiiiiiii', 'wWWwWWwWWd', 'wWWwWWwWWd', 'wWWwWWwWWd', 'iiiiiiiiii', 'wWWwWWwWWd', 'wWWwWWwWWd', 'wWWwWWwWWd', 'iiiiiiiiii', '.wWwWWwWd.', '..dddddd..'];
    const CRATE = ['TTTTTTTTTTTT', 'WwwwwwwwwwDW', 'WDwwwwwwwDwW', 'WwDwwwwwDwwW', 'WwwDwwwDwwwW', 'WwwwDwDwwwwW', 'WwwwwDwwwwwW', 'WwwwDwDwwwwW', 'WwwDwwwDwwwW', 'WwDwwwwwDwwW', 'dddddddddddd'];
    const SACK = ['...ss....', '..sSSs...', '.sSSSSs..', 'sSSSSSSs.', 'sSSsSSSSs', 'sSSSSsSSs', 'dsSSSSSsd', '.ddddddd.'];
    const ANVIL = ['......hhhhhhhhhhhhhh..', 'hhhAAAAAAAAAAAAAAAAAAa', '.aaAAAAAAAAAAAAAAAAAa.', '...aaaAAAAAAAAAAAaa...', '.......aAAAAAAa.......', '.......aAAAAAAa.......', '......aAAAAAAAAa......', '.....aAAAAAAAAAAa.....', '....aaaaaaaaaaaaaa....', '.....TTTTTTTTTTTT.....', '.....wWWwWWwWWwWd.....', '.....wWWwWWwWWwWd.....', '.....wWWwWWwWWwWd.....', '.....wWWwWWwWWwWd.....', '......dddddddddd......'];
    const DUMMY = ['....sSSs.....', '...sSSSSs....', '...sSSSSd....', '...sSSSSd....', '....sSSd.....', '.....pp......', 'ppppyYYypppp.', '..yYYYYYYy...', '..yYYyYYYy...', '..yYYYYyYy...', '..rrrrrrrr...', '..yYYYYYYy...', '..yYyYYYYy...', '...yYYYYy....', '...yYYYyy....', '....yYYy.....', '.....pp......', '.....pp......', '.....pp......', '.....pp......', '.....pp......', '.....pp......', '.....pp......', '....pppp.....', '...pppppp....'];
    const WOODP = { T: '#a87c54', W: '#8a6244', w: '#74523c', D: '#5a3e30', d: '#4a3028', i: '#2a2434', S: '#bca480', s: '#96805e', A: '#4c4a64', a: '#2e2c40', h: '#9a98b4', Y: '#d8b868', y: '#a88844', p: '#5a3e34', r: '#2a6478' };
    const WELL = ['.........RRRRRRRR.........', '.......rRRRRRRRRRRr.......', '.....rrRRrRRRRrRRRrr......', '...rrRRRrRRRRRRrRRRRrr....', '..rRRRrRRRRrRRRRRrRRRRr...', '..dddddddddddddddddddddd..',
      '....pP..............pP....', '....pP......o.......pP....', '....pP......o.......pP....', '....pP......o.......pP....', '....pP.....bBb......pP....', '....pP.....bBb......pP....', '....pP..............pP....',
      '...sSSSSSSSSSSSSSSSSSSs...', '..sSwwwwwgwwwwwwwwwwwwSs..', '..sSSwwwwwwwwwwwwwwwwSSs..', '..mSSSSSSSSSSSSSSSSSSSSm..', '..mMmMMMmMMMmMMMmMMMmMMm..', '..mMMMmMMMmMMMmMMMmMMMmm..', '..mMmMMMmMMMmMMMmMMMmMMm..', '..mMMMmMMMmMMMmMMMmMMMmm..', '..dMmMMMmMMMmMMMmMMMmMMd..', '...dddddddddddddddddddd...'];
    const WELLP = { R: '#9a554c', r: '#804644', d: '#2a2236', p: '#4a3028', P: '#74523c', o: '#b8a07c', b: '#5e4032', B: '#8a6244', S: '#b4acc4', s: '#8d86a2', w: '#1c2238', g: '#6f86b8', M: '#837c98', m: '#605a76' };
    const prop = (rows, cx, base) => { artB(rows, WOODP, cx, base); contact(cx, base, rows[rows.length - 1].length - 2); };

    // ================================ the Yard: the town wall, an arch through it, the court beyond
    LIFT = streetG(122) - streetF(122);
    stones(-M, 152, 245 + M, 74, 11, 2); for (let x = -M; x < 245; x += 26) stone(x, 148, Math.min(26, 245 - x), 5, 12, 20);
    const yardIn = door(122, B, 46, 58, { kind: 'through', through: (x, y) => (x < 102 ? C(y % 7 === 0 ? '#484260' : '#5a546e') : y < B - 24 ? 0 : y < B - 18 ? C(y === B - 24 ? '#aaa4c0' : '#6e6888') : C((y - B + 18) % 6 === 0 || hash2(x >> 4, y, 3) < 0.04 ? '#8a7e86' : y < B - 12 ? '#b4a8aa' : '#a69a9e')), step: false });
    within(yardIn, () => { art(DUMMY, WOODP, 124, B - 28); for (let i = 0; i < 8; i++) shade(124 + i + 2, B - 3, 0.7); });
    wallLantern(88, 178, 1, true); wallLantern(156, 178, -1, true);
    banner(186, 162);
    sign(60, 170, 'swords', -1);
    foot(-M, 99); foot(145, 245);
    prop(DUMMY, 30, B + 8); prop(BARREL, 212, B + 4);

    // ================================ the Archive: tall dark stone, a narrow door. Dark until the scholar
    // comes; then the door stands open on the shelves, and the windows are lit.
    LIFT = streetG(300) - streetF(300);
    stones(245, 104, 110, 122, 21, -12);
    roof(240, 80, 120, 24, 'slate', 22);
    sunEdge(354, 105, B);
    const SPINE = ['#7c4428', '#8a3a30', '#3e5a4a', '#5a4a6a', '#a8682a', '#6a3e28'];
    door(300, B, 22, 46, lit.archive ? { kind: 'lit', dark: 1, inside: (x, y) => {
      // shelves at the back of the room: a board every nine rows, the books' spines between
      const j = B - 3 - y, row = Math.floor(j / 9), k = j - row * 9;
      if (j < 0 || row > 3 || Math.abs(x - 300) > 8) return 0;
      if (k === 0) return C('#3a2420');
      const b = Math.floor((x - 292 + row * 3) / 2), tall = 4 + Math.floor(hash2(b, row, 47) * 4);
      return k <= tall ? C(k === tall ? '#c88048' : SPINE[Math.floor(hash2(b, row, 49) * SPINE.length)]) : 0;
    } } : { kind: 'shut' });
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x + 0.5, y + 0.5); if (d < 9.5) put(300 + x, 134 + y, d > 7 ? tone(hexRGB('#a8a1ba'), y < -4 ? 1.15 : y > 4 ? 0.7 : 0.95) : x === 0 || x === -1 || y === 0 || y === -1 ? C(lit.archive ? '#5a3020' : '#5e5874') : lit.archive ? C(d < 3.5 + bayer(x, y) ? '#f8e0a8' : d < 5.5 + bayer(x, y) ? '#f0c078' : '#e2a650') : C(x + y < -3 ? '#343a60' : '#22253e')); }
    win(263, 150, 8, 28, lit.archive ? 'lit' : 'dark'); win(329, 150, 8, 28, 'dark');
    wallLantern(279, 182, 1, lit.archive);
    sign(338, 190, 'book', 1, !lit.archive);
    for (let x = 245; x < 262; x++) { const len = Math.round((1 - (x - 245) / 17) * (40 + hash2(x, 3, 37) * 60)); for (let j = 0; j < len; j++) if (hash2(x, j, 39) < 0.8) put(x, 104 + j, C(hash2(x, j, 35) < 0.2 ? '#74a860' : hash2(x, j, 36) < 0.5 ? '#4f7f4c' : '#3a6444')); }
    foot(245, 355);

    // ================================ the Storehouse: a timber barn, its doors thrown open
    LIFT = streetG(480) - streetF(480);
    planks(405, 150, 150, 76, 31, 6);
    within((x, y) => y < 150 && Math.abs(x + 0.5 - 480) <= (y - 100) * 1.62, () => {
      planks(401, 100, 158, 50, 32, 6, 0.92);
      for (let y = 100; y < 150; y++) { const hw = Math.floor((y - 100) * 1.62); for (let i = 0; i < 5; i++) { put(480 - hw + i, y, tone(hexRGB(ROOF.tile[i % 4]), i === 0 ? 0.6 : 0.95)); put(479 + hw - i, y, i === 0 ? C('#e8ac84') : tone(hexRGB(ROOF.tile[i % 4]), 1.1)); } }
    });
    beam(403, 148, 154, 4); beam(405, 150, 4, 76); beam(551, 150, 4, 76); sunEdge(555, 150, B);
    // the loft hatch and the hoist over it
    fill(471, 118, 18, 22, C('#32232c')); planks(472, 119, 16, 20, 33, 4, 0.8); fill(472, 128, 16, 1, IRON);
    beam(477, 108, 6, 4); for (let i = 0; i < 12; i++) put(480, 112 + i, i % 2 ? C('#b8a07c') : C('#8a7458')); put(479, 124, IRON); put(481, 124, IRON); put(480, 125, IRON);
    door(480, B, 48, 54, { kind: 'lit', flat: true, frame: 'timber', fw: 3, inside: (x, y) => {
      const c1 = x < 470 && y >= B - 24 && x >= 458, c2 = x >= 492 && y >= B - 34;
      if (!c1 && !c2) return 0;
      const top = y === (c1 ? B - 24 : B - 34) || (c2 && y === B - 17), seam = c1 ? x === 469 || x === 463 : x === 492 || x === 498;
      return C(top ? '#b87440' : seam ? '#3c2420' : '#6a3e28');
    } });
    // the two leaves of the door, open against the wall
    for (const lx of [441, 507]) { planks(lx, B - 54, 12, 54, 34 + lx, 4, 0.86); fill(lx, B - 54, 12, 1, C('#8a6244')); for (const by of [B - 42, B - 16]) { fill(lx, by, 12, 1, C('#4a4458')); fill(lx, by + 1, 12, 1, IRON); } fill(lx + (lx < 480 ? 0 : 11), B - 54, 1, 54, C('#2a1c22')); }
    wallLantern(431, 176, 1, true); wallLantern(529, 176, -1, true);
    sign(420, 160, 'crate', -1);
    foot(405, 456); foot(504, 555);
    prop(CRATE, 536, B + 3); prop(CRATE, 548, B + 9); artB(CRATE, WOODP, 540, B - 8); prop(SACK, 522, B + 8); prop(BARREL, 418, B + 5); prop(SACK, 430, B + 9);

    // ================================ the Hearth: the inn. Its fire is lit from the start (v0.11.0): the
    // door open, the shutters off the lower windows, smoke from the chimney. Most rooms upstairs are dark:
    // the town is nearly empty.
    LIFT = streetG(690) - streetF(690);
    stones(598, 178, 184, 48, 41, -4);
    plaster(595, 128, 190, 48, 42, '#a98f8a');
    beam(595, 128, 190, 3); beam(595, 174, 190, 4);
    for (const px of [595, 626, 657, 688, 720, 751, 782]) beam(px, 128, 3, 48);
    brace(598, 172, 624, 132); brace(779, 172, 753, 132);
    roof(589, 96, 202, 32, 'tile', 43, 0.45);
    stones(742, 70, 18, 34, 44, -6); stone(740, 66, 22, 5, 45, 16); sunEdge(759, 71, 100);
    sunEdge(784, 128, 174); sunEdge(781, 179, B);
    for (const wx of [634, 665, 697, 728]) win(wx, 140, 14, 20, lit.hearth && wx === 665 ? 'lit' : 'dark');
    door(690, B, 26, 44, lit.hearth ? { kind: 'lit', inside: (x, y) => {
      // inside: the end of a long table and a bench, dark against the fire
      if (y >= B - 13 && y < B - 11 && x >= 686) return C('#3a2420');
      if (y >= B - 11 && (x === 688 || x === 700)) return C('#2c1c1e');
      if (y >= B - 7 && y < B - 6 && x < 686) return C('#3a2420');
      return 0;
    } } : { kind: 'shut' });
    for (const wx of [612, 640, 726, 754]) win(wx, 190, 16, 20, lit.hearth ? 'lit' : 'shut');
    wallLantern(668, 186, 1, lit.hearth);
    sign(712, 168, 'flame', 1, !lit.hearth);
    if (lit.hearth) smokes.push({ x: 751, y: 66 - LIFT });
    foot(598, 782);
    // a bench under the windows
    fill(608, B + 2, 26, 2, C('#8a6244')); fill(608, B + 4, 26, 1, C('#4a3028')); fill(610, B + 5, 2, 5, C('#5e4032')); fill(630, B + 5, 2, 5, C('#5e4032')); contact(621, B + 10, 24);

    // the plaza before it: a ring of pale stone set into the paving, and the well in its middle
    {
      const W = STREET_WELL, wy = S.Y + W.d;
      // two rings of small setts, laid end to end round the well
      const SETT = ['#c6bab6', '#b8acac', '#d0c4bc', '#aea2a6'].map(hexRGB);
      for (const [RX, RY, wid, n] of [[70, 23, 0.1, 46], [33, 11, 0.2, 22]]) {
        for (let y = Math.floor(wy - 2 - RY); y <= wy - 2 + RY + 1; y++) for (let x = W.x - RX - 1; x <= W.x + RX + 1; x++) {
          const ex = (x - W.x) / RX, ey = (y - (wy - 2)) / RY, e = Math.hypot(ex, ey);
          if (e > 1 || e < 1 - wid || y <= B + 3) continue;
          const a = (Math.atan2(ey, ex) / TAU + 1) % 1 * n, s = Math.floor(a), f = a - s;
          const edge = Math.hypot((x - W.x) / RX, (y + 1 - (wy - 2)) / RY) > 1 && ey > 0, joint = f < 0.13 || e < 1 - wid + 0.02;
          const k = edge ? 0.5 : joint ? 0.66 : hash2(x, y, 93) < 0.07 ? 0.9 : 1;
          put(x, y, packRGB(...SETT[Math.floor(hash2(s, n, 91) * SETT.length)].map(c => Math.round(c * k))));
        }
      }
      // the well: a stone drum with a rim, two posts, a windlass and a little tiled roof over it
      {
        const P = WELLP, cx = W.x, ry0 = wy - 15, RX = 19.5, RY = 5;
        const bow = i => Math.sqrt(Math.max(0, 1 - (i / RX) * (i / RX)));
        for (let i = -19; i <= 19; i++) {
          const bot = Math.round(wy - 6 + bow(i) * RY);
          for (let y = ry0; y <= bot; y++) {
            const row = Math.floor((y - ry0) / 4), jx = (i + 40 + (row % 2) * 4) % 8;
            let c = (y - ry0) % 4 === 3 || jx === 0 ? P.m : P.M;
            if (y === bot) c = P.d; else if (i <= -17) c = P.S; else if (i >= 15) c = (y - ry0) % 4 === 3 || jx === 0 ? P.d : P.m;
            put(cx + i, y, C(c));
          }
        }
        for (let y = ry0 - 6; y <= ry0 + 6; y++) for (let i = -20; i <= 20; i++) {
          const e = Math.hypot(i / (RX + 0.5), (y - ry0) / (RY + 0.5)), e2 = Math.hypot(i / (RX - 4), (y - ry0 + 0.5) / (RY - 1.5));
          if (e > 1) continue;
          put(cx + i, y, C(e2 <= 1 ? (y - ry0 < -1 ? P.d : hash2(i, y, 95) < 0.16 ? P.g : P.w) : y - ry0 > 0 && e > 0.86 ? P.s : (i + 60) % 7 === 0 ? P.s : P.S));
        }
        // posts, the windlass and its rope and bucket
        for (const px of [-18, 16]) { fill(cx + px, ry0 - 25, 3, 26, C(P.P)); fill(cx + px, ry0 - 25, 1, 26, C(P.p)); }
        fill(cx - 15, ry0 - 19, 31, 2, C(P.B)); fill(cx - 15, ry0 - 17, 31, 1, C(P.p)); fill(cx + 19, ry0 - 20, 3, 1, C(P.p)); fill(cx + 21, ry0 - 20, 1, 5, C(P.p));
        fill(cx - 4, ry0 - 20, 7, 4, C(P.o)); fill(cx - 4, ry0 - 17, 7, 1, C(P.b));
        fill(cx - 1, ry0 - 16, 1, 7, C(P.o)); fill(cx - 3, ry0 - 9, 5, 5, C(P.B)); fill(cx - 3, ry0 - 9, 5, 1, C(P.b)); fill(cx - 3, ry0 - 6, 5, 1, C(P.p)); fill(cx + 1, ry0 - 8, 1, 4, C(P.b));
        // the roof
        for (let j = 0; j < 12; j++) {
          const half = 13 + j, y = ry0 - 37 + j;
          for (let i = -half; i <= half; i++) put(cx + i, y, C(j === 11 ? P.d : j === 0 ? '#b46a5a' : (j % 3 === 2 || (i + 60 + (Math.floor(j / 3) % 2) * 3) % 6 === 0) ? P.r : Math.abs(i) > half - 2 ? P.r : P.R));
        }
        for (let i = -22; i <= 22; i++) if (bayer(cx + i, 0) < 0.6) shade(cx + i, ry0 - 25, 0.7);
        contact(cx, wy - 1, 30);
        for (let i = -22; i <= 26; i++) for (let j = 0; j < 4; j++) if (bayer(cx + i, j) < 0.7 - j * 0.16 && Math.abs(i - 2) < 24 * bow((i - 2) * 0.8) + 4) shade(cx + i, wy + j, 0.74);
      }
      // (where it stands on the screen, and the parts of it that hide him when he walks behind it)
      this.well = { x: W.x, y: wy - LIFT, cover: [[-25, -53, 51, 12], [-18, -41, 3, 22], [16, -41, 3, 22], [-15, -35, 31, 3], [-4, -36, 7, 15], [-20, -22, 41, 22]] };
    }

    // ================================ the Forge: stone, a wide open front, the fire lit
    LIFT = streetG(905) - streetF(905);
    stones(830, 150, 150, 76, 51, -2);
    stones(944, 82, 24, 46, 52, -8); stone(941, 78, 30, 5, 53, 14); sunEdge(967, 83, 126);
    roof(825, 124, 160, 26, 'slate', 54);
    sunEdge(979, 151, B);
    const fcx = 905;
    door(fcx, B, 60, 52, { kind: 'lit', dark: 2, inside: (x, y) => {
      // the hearth at the back: a block of stone with the fire on it (drawn live, see drawFire); tools hung to the left
      const dx = x - (fcx + 8), top = B - 17;
      if (Math.abs(dx) <= 13 && y >= top && y < B - 1) return C(y === top ? '#c88048' : Math.abs(dx) === 13 ? '#2c1c1e' : (y - top) % 6 === 0 || (x + ((y - top) / 6 | 0) * 5) % 10 === 0 ? '#3a2420' : '#5a3426');
      for (const [tx, len] of [[fcx - 22, 12], [fcx - 17, 8], [fcx - 12, 14]]) { if (x === tx && y >= B - 44 && y < B - 44 + len) return C('#2c1c1e'); if (Math.abs(x - tx) <= 1 && y >= B - 44 + len && y < B - 41 + len) return C('#2c1c1e'); }
      if (y === B - 45 && x >= fcx - 25 && x <= fcx - 9) return C('#3a2420');
      return 0;
    } });
    this.coals = { x: fcx + 8, y: B - 18 - LIFT };
    smokes.push({ x: 956, y: 78 - LIFT });
    wallLantern(864, 174, 1, true); wallLantern(946, 174, -1, true);
    sign(968, 160, 'anvil', -1);
    foot(830, 872); foot(938, 980);
    prop(ANVIL, 850, B + 9);
    // the quench trough
    planks(948, B, 26, 9, 55, 5, 0.9); fill(948, B - 1, 26, 1, C('#a87c54')); fill(949, B, 24, 3, C('#2a3a5a')); fill(949, B, 24, 1, C('#3e5488')); fill(953, B + 1, 4, 1, C('#8fa4d0')); fill(963, B + 1, 2, 1, C('#6f86b8')); fill(948, B + 4, 26, 1, IRON); contact(961, B + 9, 26);
    lamps.push({ x: fcx, y: B - 20 - LIFT, gy: B - LIFT, lit: true, door: 46, k: 1.3 });

    // ================================ the Tannery: plaster and timber, shut, its frames standing empty
    LIFT = streetG(1085) - streetF(1085);
    plaster(1025, 162, 120, 64, 61, '#a68c88');
    beam(1025, 162, 120, 3); beam(1025, 223, 120, 3); for (const px of [1025, 1062, 1106, 1142]) beam(px, 162, 3, 64);
    brace(1028, 220, 1060, 166); brace(1139, 220, 1110, 166);
    roof(1020, 140, 130, 22, 'tile', 62);
    sunEdge(1144, 162, B);
    door(1085, B, 22, 42, { kind: 'shut', flat: true, frame: 'timber' });
    win(1038, 186, 16, 18, 'shut'); win(1118, 186, 16, 18, 'shut');
    wallLantern(1070, 180, 1, false);
    sign(1109, 166, 'hide', 1, true);
    foot(1025, 1145);
    // two drying frames in the gap; one hide left stretched on the nearer
    const frame = (x, base, hide) => {
      fill(x, base - 28, 2, 28, C('#5e4032')); fill(x + 20, base - 28, 2, 28, C('#4a3028')); fill(x - 1, base - 28, 24, 2, C('#74523c')); fill(x, base - 8, 22, 1, C('#5e4032'));
      if (hide) for (let j = 0; j < 16; j++) for (let i = 0; i < 14; i++) {
        const e = Math.min(i, 13 - i) + Math.min(j, 15 - j) * 0.9 + hash2(i, j, 65) * 1.2;
        if (e < 1.4) { if ((i + j) % 4 === 0) put(x + 4 + i, base - 25 + j, C('#cdbfa8')); continue; }
        put(x + 4 + i, base - 25 + j, C(e < 2.6 ? '#8a6a52' : hash2(i >> 1, j >> 1, 67) < 0.3 ? '#a4826a' : '#b8947a'));
      }
      contact(x + 1, base, 2); contact(x + 21, base, 2);
    };
    frame(1171, B + 1, false); frame(1156, B + 9, true);

    // ================================ the Charm-maker's stall: posts, an awning, a counter. Dark: the awning
    // faded and the counter covered over. Open: the cloth off, charms laid out and hung on a line, the lantern lit.
    LIFT = streetG(1235) - streetF(1235);
    fill(1203, 172, 3, 56, C('#5e4032')); fill(1203, 172, 1, 56, C('#8a6244')); fill(1264, 172, 3, 56, C('#4a3028')); fill(1264, 172, 1, 56, C('#74523c'));
    for (let i = 0; i < 80; i++) {
      const x = 1195 + i, sag = Math.round(Math.sin(i / 79 * Math.PI) * 3), red = Math.floor(i / 7) % 2 === 0, len = 13 + (i % 7 === 3 ? 2 : i % 7 === 2 || i % 7 === 4 ? 1 : 0);
      for (let j = 0; j < len; j++) put(x, 166 + sag + j, C(lit.stall ? (j === 0 ? (red ? '#e08468' : '#fff0d0') : j >= len - 2 ? (red ? '#8a3a38' : '#c0a888') : red ? '#c0524a' : '#ecdcb8') : j === 0 ? (red ? '#b46a5c' : '#e4d2b4') : j >= len - 2 ? (red ? '#6a3838' : '#a08c78') : red ? '#8e4c48' : '#cbb89c'));
      put(x, 166 + sag + len, C('#241c2c'));
    }
    planks(1208, 206, 54, 22, 71, 6, 0.9);
    if (!lit.stall) {
      for (let i = 0; i < 60; i++) {
        const x = 1205 + i, drop = 10 + Math.round(Math.sin(i * 0.5) * 1.5 + hash2(i >> 2, 1, 73) * 3);
        for (let j = 0; j < drop; j++) put(x, 200 + j, C(j === 0 ? '#d8c8a8' : (i + (j >> 1)) % 9 === 0 ? '#8c7a62' : j === drop - 1 ? '#7a6a56' : hash2(x, j, 75) < 0.08 ? '#a4927a' : '#b8a688'));
      }
      for (let i = 0; i < 60; i += 2) put(1205 + i, 204, C('#6a5644'));
      for (let j = 0; j < 5; j++) put(1235, 180 + j, C('#6a5644')); art(['.#.', '#.#', '.#.'], { '#': '#c8a45c' }, 1234, 185);
    } else {
      // the counter's top board, a dark cloth laid along it, and the charms on the cloth
      fill(1205, 203, 60, 3, C('#a87c54')); fill(1205, 203, 60, 1, C('#c89c6c')); fill(1205, 206, 60, 1, C('#4a3028'));
      fill(1211, 202, 48, 2, C('#3a2a4a')); fill(1211, 202, 48, 1, C('#54406a'));
      const GEM = [['#ffd27a', '#c8943c'], ['#7ad0c8', '#3a8a8c'], ['#ff8a6a', '#b8483c'], ['#e8e0ff', '#9a8cc8'], ['#ffd27a', '#c8943c'], ['#a8e08a', '#4f8a54']];
      GEM.forEach(([a, b], i) => { const x = 1215 + i * 8; put(x, 200, C(a)); put(x - 1, 201, C(b)); put(x, 201, C(a)); put(x + 1, 201, C(b)); });
      // a line strung under the awning, charms hanging from it on threads of different lengths
      for (let i = 0; i < 56; i++) put(1207 + i, 181 + Math.round(Math.sin(i / 55 * Math.PI) * 2), C('#6a5644'));
      [[1213, 4, 0], [1221, 7, 1], [1229, 5, 3], [1238, 8, 2], [1246, 5, 5], [1254, 7, 1]].forEach(([x, len, c]) => {
        const y0 = 182 + Math.round(Math.sin((x - 1207) / 55 * Math.PI) * 2);
        for (let j = 0; j < len; j++) put(x, y0 + j, C('#8a7458'));
        art(['.a.', 'aAa', '.b.'], { a: GEM[c][0], A: '#fff6dc', b: GEM[c][1] }, x - 1, y0 + len);
      });
    }
    put(1262, 182, IRON); put(1262, 183, IRON); lantern(1262, 184, lit.stall);
    contact(1204, B + 2, 3); contact(1265, B + 2, 3); foot(1208, 1262, 6);

    // ================================ the Gate: two towers, the arch between them, the road out
    LIFT = streetG(1420) - streetF(1420);
    stones(1345, 80, 46, 146, 81, -6); stones(1449, 80, 46, 146, 82, -6); stones(1391, 118, 58, 108, 83, -2);
    merlons(1345, 1391, 80, 84, -6); merlons(1449, 1495, 80, 85, -6); merlons(1393, 1449, 118, 86, -2);
    sunEdge(1390, 81, 118); sunEdge(1494, 81, B);
    stones(1495, 152, 60, 74, 87, 2); for (let x = 1495; x < S.W + M; x += 26) stone(x, 148, 26, 5, 88, 20);
    const gcx = 1420, gateIn = door(gcx, B, 50, 74, { kind: 'through', fw: 4, through: (x, y) => {
      if (x < gcx - 21) return C((B - y) % 7 === 0 ? '#3e3856' : '#524c68');
      if (y < B - 18) return 0;
      const hw = 5 + (y - (B - 18)) * 1.2, dx = Math.abs(x + 0.5 - gcx - 2);
      if (y < B - 15) return C(dx < hw ? '#c4b09c' : y === B - 18 ? '#5a8a54' : '#3f6a48');
      return C(dx < hw ? ((y + (x >> 3)) % 5 === 0 ? '#a08a7c' : hash2(x, y, 89) < 0.08 ? '#8e7a70' : '#b8a290') : hash2(x, y, 91) < 0.3 ? '#3f6a48' : '#2f5240');
    }, step: false });
    // the portcullis, drawn up: its teeth hang in the head of the arch
    within(gateIn, () => {
      for (let bx = gcx - 20; bx <= gcx + 20; bx += 7) { fill(bx, B - 78, 2, 30, C('#2a2434')); fill(bx, B - 78, 1, 30, C('#4a4458')); put(bx, B - 48, IRON); put(bx + 1, B - 48, IRON); put(bx, B - 47, IRON); }
      fill(gcx - 25, B - 60, 50, 2, C('#2a2434')); fill(gcx - 25, B - 60, 50, 1, C('#4a4458'));
    });
    for (const tx of [1368, 1472]) { fill(tx - 1, 100, 2, 11, C('#1c1a2c')); banner(tx - 6, 124); }
    wallLantern(1382, 176, -1, true); wallLantern(1458, 176, 1, true);
    foot(1345, 1395); foot(1445, S.W + M);
    LIFT = streetG(574); lampPost(574, true);
    LIFT = streetG(1002); lampPost(1002, true);
    LIFT = streetG(1508);
    prop(BARREL, 1508, B + 5); prop(CRATE, 1522, B + 8);
    LIFT = 0;
    this.mid = done(L);

    // ================================================================ in front of the camera: grass, which the lens blurs
    const GW = AW + Math.ceil((S.W - AW) * S.FRONT);
    L = mk(GW + M * 2);
    for (let x = -M; x < GW + M; x++) {
      const clump = Math.max(0, Math.sin(x * 0.011 + 1) * Math.sin(x * 0.027 + 2)), n = hash2(x >> 1, 0, 111);
      const tall = Math.round(clump * clump * 40 * (0.35 + n) + 2 + n * 4 + (hash2(x, 1, 113) < 0.1 ? 6 : 0)), lean = Math.round((hash2(x >> 2, 2, 115) - 0.5) * 6);
      for (let j = 0; j < tall; j++) put(x + Math.round(lean * j / Math.max(1, tall)), AH - DY + M - 1 - j, j > tall - 3 ? C('#3d5c4a') : C(hash2(x, j, 117) < 0.5 ? '#16232a' : '#1d2f30'));
    }
    this.front = done(L);
  },

  // ---------------------------------------------------------------- light

  // the light map's pools for what the camera sees (Light.apply then multiplies them onto the scene)
  lights(t, cam) {
    const S = STREET, L = [], fl = s => 0.9 + 0.1 * Math.sin(t * 9 + s) * Math.sin(t * 5.3 + s * 2);
    for (const [i, l] of this.lamps.entries()) {
      const x = l.x - cam;
      if (!l.lit || x < -220 || x > AW + 220) continue;
      if (l.door) {
        const f = 0.86 + 0.14 * Math.sin(t * 11 + i) * Math.sin(t * 6.1 + i);
        L.push({ x, y: l.y, r: 96 * f, col: [255, 170, 96], a: 0.6 * f });
        L.push({ x, y: l.gy + 30, r: 140, ry: 0.5, col: [255, 160, 90], a: 0.5 * f });
      } else {
        L.push({ x, y: l.y + 2, r: 84 * fl(i), col: [255, 190, 110], a: 0.5 * fl(i) });
        L.push({ x, y: l.gy + 26, r: 120, ry: 0.42, col: [255, 180, 110], a: 0.3 * fl(i) });
      }
    }
    const sx = this.sun.x - Math.round(cam * S.FAR);
    L.push({ x: sx, y: this.sun.y, r: 240, col: [255, 200, 150], a: 0.22 });
    L.push({ x: AW / 2, y: S.Y - 6 - Walker.gy, r: 430, ry: 0.26, col: [255, 226, 200], a: 0.36 });      // the last daylight along the street
    for (const l of L) l.y += S.DY;
    return L;
  },
  glow(g, cam) {
    g.save();
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    const blob = (x, y, r, col, a) => { g.globalAlpha = a; g.drawImage(Light.grad(col), x - r, y - r, r * 2, r * 2); };
    for (const l of this.lamps) {
      const x = l.x - cam;
      if (!l.lit || x < -60 || x > AW + 60) continue;
      if (l.door) blob(x, l.y, l.door, [255, 160, 80], 0.26);
      else { blob(x, l.y + 4, 24, [255, 170, 80], 0.32); blob(x, l.y + 4, 8, [255, 210, 140], 0.3); }
    }
    blob(this.sun.x - Math.round(cam * STREET.FAR), this.sun.y, 60, [255, 180, 120], 0.16);
    Keepers.glow(g, cam, blob);
    g.restore();
  },
  // how a sprite standing at street x is lit (as Light.at does for the stage)
  litAt(x, cam) {
    let v = 0.46, L = 0.14, R = 0.16;
    for (const l of this.lamps) {
      if (!l.lit) continue;
      const dx = l.x - x, k = clamp(1 - Math.abs(dx) / 190, 0, 1) * (l.k || 1);
      v += k * 0.28;
      if (dx < 0) L += k * 0.42; else R += k * 0.42;
    }
    return { shade: clamp((1 - v) * 0.7, 0, 0.6), rimL: Math.min(0.5, L), rimR: Math.min(0.55, R), sx: clamp((x - cam - (this.sun.x - cam * STREET.FAR)) / 320, -1, 1) * 0.5, sy: 0.34, sh: 0.34 };
  },

  // ---------------------------------------------------------------- each frame

  camGoal() { return clamp((Walker.rx === undefined ? Walker.x : Walker.rx) - AW / 2 + Walker.dir * 36, 0, STREET.W - AW); },
  walking() { return App.screen === 'town' && Town.mode === 'street' && !Options.open; },

  update() {
    const dt = clamp(App.wall - this.last, 0, 0.1), W = Walker;
    this.last = App.wall;
    if (!W.rig) { W.wake(); this.cam = this.camGoal(); }
    const on = this.walking(), K = this.keys, wx = on ? (K.right ? 1 : 0) - (K.left ? 1 : 0) : 0, wy = on ? (K.down ? 1 : 0) - (K.up ? 1 : 0) : 0;
    if (wx || wy || !on) W.goal = null;
    W.acc += dt;
    while (W.acc >= 1 / 60) { W.step(wx, wy); W.acc -= 1 / 60; }
    W.blend(W.acc * 60);
    this.cam += (this.camGoal() - this.cam) * (1 - Math.exp(-(Settings.townRun === false ? 5 : 8) * dt));          // (v0.85.0: keeps up when he runs)
  },

  // The whole scene, in place of the fight's stage, while the game is in town.
  render() {
    if (!this.mid || this.state !== this.doors()) this.build();
    this.update();
    const S = STREET, t = App.wall, cam = Math.round(this.cam), g = Lens.begin();
    g.imageSmoothingEnabled = false;
    g.translate(0, S.DY);
    g.drawImage(this.far, -S.M - Math.round(cam * S.FAR), -S.M - S.DY);
    g.drawImage(this.mid, -S.M - cam, -S.M - S.DY);
    this.drawSmoke(g, t, cam);
    Light.list = this.lights(t, cam);
    Light.apply(g);
    this.drawCoals(g, t, cam);
    Keepers.draw(g, cam, t, true);
    Walker.draw(g, cam, t);
    Keepers.draw(g, cam, t, false);
    this.glow(g, cam);
    g.drawImage(this.front, -S.M - Math.round(cam * S.FRONT), -S.M - S.DY);
    const focus = Lens.focus;
    Lens.focus = 500;                         // the lens rests a little higher than in a fight: on the doors
    Lens.end(App.ctx, { tilt: 0.7 });
    Lens.focus = focus;
  },

  // The forge's chimney: a few soft puffs, each one body, rising and thinning (12 pictures a second).
  drawSmoke(g, t, cam) { this.smokes.forEach((s, n) => this.drawPuffs(g, t + n * 2.7, s, cam)); },
  // (2026-12-30) the smoke and the forge's fire change 12 times a second and were put down dot by dot (600 of them) in every picture: kept as pictures until
  // they change. o: what it is of, key: what it is like now, (x, y): its corner; draw paints it from that corner
  kept(g, o, key, x, y, w, h, draw) {
    const K = o.kept || (o.kept = { c: document.createElement('canvas'), key: null });
    if (K.key !== key) { K.key = key; if (K.c.width !== w || K.c.height !== h) { K.c.width = w; K.c.height = h; } const q = K.c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, h); q.translate(-x, -y); draw.call(this, q); }
    g.drawImage(K.c, x, y);
  },
  drawPuffs(g, t, s, cam) {
    const x0 = s.x - cam;
    if (x0 < -40 || x0 > AW + 40) return;
    // (the dots thin out in a pattern of four by four, so it's another picture for each place of the four)
    if (Number.isInteger(x0)) this.kept(g, s, Math.floor(t * 12) * 4 + (x0 & 3), x0 - 12, Math.floor(s.y) - 62, 58, 74, q => this.paintPuffs(q, t, s, x0)); else this.paintPuffs(g, t, s, x0);
  },
  paintPuffs(g, t, s, x0) {
    const ft = Math.floor(t * 12) / 12;
    for (let i = 0; i < 6; i++) {
      const ph = (ft * 0.16 + i / 6) % 1, cx = Math.round(x0 + ph * ph * 26 + Math.sin(ph * 6 + i * 2) * 2), cy = Math.round(s.y - ph * 52), r = 2.2 + ph * 5;
      for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) {
        const d = Math.hypot(x, y * 1.2) / r;
        if (d > 1 || (ph > 0.55 && bayer(cx + x, cy + y) < (ph - 0.55) * 2.2) || (d > 0.75 && bayer(cx + x, cy + y) < 0.4)) continue;
        g.fillStyle = x - y > r * 0.5 ? '#b89aa0' : d < 0.5 ? '#77708e' : '#5c5674';
        g.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  },
  // The forge's fire: one body on the hearth, white at its foot, then gold, orange and red, its top
  // rising and leaning a little as it burns (12 pictures a second). Never loose sparks.
  drawCoals(g, t, cam) {
    const c = this.coals, x0 = c.x - cam, k = Math.floor(t * 12);
    if (x0 < -30 || x0 > AW + 30) return;
    if (Number.isInteger(x0) && Number.isInteger(c.y)) this.kept(g, c, k, x0 - 13, c.y - 24, 27, 26, q => this.paintCoals(q, k, c, x0)); else this.paintCoals(g, k, c, x0);
  },
  paintCoals(g, k, c, x0) {
    const TONE = ['#fff6dc', '#ffd27a', '#ff9a3a', '#e8502a', '#a8281a'];
    for (let dx = -10; dx <= 10; dx++) {
      const u = dx / 10.5, body = Math.pow(1 - u * u, 0.8), n = 0.5 + 0.5 * Math.sin(dx * 0.9 + k * 1.9) * Math.sin(dx * 0.37 - k * 0.8 + 2);
      const h = Math.round(body * (9 + 6 * n) + (Math.abs(dx) < 4 ? 3 * Math.max(0, Math.sin(k * 0.7 + dx)) : 0));
      for (let j = 0; j < h; j++) {
        const v = j / Math.max(1, h), core = v + Math.abs(u) * 0.55;
        g.fillStyle = TONE[core < 0.3 ? 0 : core < 0.55 ? 1 : core < 0.8 ? 2 : core < 0.97 ? 3 : 4];
        g.fillRect(x0 + dx + (j > h * 0.6 ? Math.round(Math.sin(k * 0.6 + j * 0.5) * 1) : 0), c.y - j, 1, 1);
      }
    }
  },

  // ---------------------------------------------------------------- places

  near() { let best = null; for (const P of STREET_PLACES) if (Math.abs(Walker.x - P.x) <= 28 && (!best || Math.abs(Walker.x - P.x) < Math.abs(Walker.x - best.x))) best = P; return best; },
  enter(P) {
    if (!P.open) { Town.no(TOWN_WAITS[P.id] || 'No one keeps ' + P.name.replace('The', 'the') + ' yet'); return; }
    Sfx.play('ui'); Town.open(P.id);
  },
  // stands him at a place (when its screen is opened from the list, or he comes home through the Gate)
  put(id, dx = 0, dir) {
    const P = STREET_PLACES.find(p => p.id === id);
    if (!P || Math.abs(Walker.x - (P.x + dx)) <= 30) return;
    Walker.place(P.x + dx, dir || (dx < 0 ? -1 : 1), streetF(P.x + dx) + STREET_DEPTH.back + 8);      // (on its doorstep)
    this.cam = this.camGoal();
  },

  key(code) {
    if (code === 'Escape') { Options.open = true; Sfx.play('ui'); return true; }
    if (code === 'Tab') { Sfx.play('ui'); Town.open('town'); return true; }
    // (v0.85.0) the user: "add a run toggle/make movement in hub town faster". Shift: run or walk (kept in Settings)
    if (DODGE_KEYS.has(code)) { Settings.townRun = Settings.townRun === false; Store.save(); Sfx.play('uiMove'); return true; }
    if (ACT_KEYS.has(code)) { const P = this.near(); if (P) this.enter(P); return true; }
    return false;
  },
  // a click runs him there; a click on a building runs him to its door and in
  // the building under a point on the screen, or null
  placeAt(x, y) {
    const S = STREET, wx = clamp(x + Math.round(this.cam), S.MINX, S.MAXX), dy = y - S.DY + streetG(wx);      // (the height clicked, as on the lowest terrace)
    return dy < S.B + streetF(wx) + 4 ? STREET_PLACES.find(p => Math.abs(wx - p.x) < 36) || null : null;
  },
  click(x, y, button) {
    if (button !== 0) return;
    const S = STREET, D = STREET_DEPTH, wx = clamp(x + Math.round(this.cam), S.MINX, S.MAXX), dy = y - S.DY + streetG(wx);
    const P = this.placeAt(x, y), gx = P ? P.x : wx;
    Walker.goal = { x: gx, d: clamp(P ? -99 : dy - S.Y, streetF(gx) + D.back, D.front), enter: P || null, t: 0 };
  },

  // over the street: the name of the place he stands at, the embers, the keys. (plan 40) In the new interface's look
  // (js/uikit.js, js/ui2-town.js): the name on a coal tag, a steel blade when he stands at its door; the footer says
  // what the door is and gives the keys.
  drawHud(t) {
    // (v0.57.6) the cursor over a building shows its name too, as standing at its door does
    const cam = Math.round(this.cam), g = UI.g, near = this.near();
    let P = (App.mouse && this.placeAt(...App.mouse)) || near, label = null;
    TK.embers();
    // (2026-12-10) walking away, the name fades out as it faded in, instead of blinking off
    if (P) { this.hudLast = P; this.hudGone = null; this.hudAt = P === near; } else if (this.hudLast && this.hudGone == null) this.hudGone = UIA.now();
    const out = P ? 0 : this.hudLast && App.live ? (UIA.now() - this.hudGone) / 0.15 : 1;
    if (!P && out < 1) P = this.hudLast; else if (!P) this.hudLast = null;
    if (P) {
      const age = UIA.since('street.at', P.id), k = out > 0 ? 1 - out : ease(age, 0.14), name = P.name.toUpperCase(), at = out > 0 ? this.hudAt : P === near;
      if (out > 0) UIA.since('street.at', '');
      const T = bigText(name, 1, at ? HOT[0] : P.open ? HOT[1] : HY.dim, at ? { outline: HOT[4] } : { outline: INK }), w = Math.max(T.tw + 40, 96), h = 20;
      const half = Math.max(w, P.open ? 0 : uiTextW(TOWN_WAITS[P.id] || 'Closed for now')) / 2;
      const x = Math.round(clamp(P.x - cam + (at ? 4 * back(age, 0.22) : 0), half + 6, AW - half - 6) - w / 2);
      let y = P.label - streetG(P.x) + Math.round(streetF(P.x)) + STREET.DY + Math.round((1 - k) * 6);
      if (x + w > AW - 150 && y < 46) y = 46;          // (clear of the embers, top right)
      label = { left: x + w / 2 - half, right: x + w / 2 + half, y };
      g.save(); g.globalAlpha = clamp(k * 1.2, 0, 1);
      if (at && P.open) { slab(g, x + 4, y + 4, w, h, 8, '#05040a', 8); blade(g, x, y, w, h, 8, 8, steel); }
      else { slab(g, x + 3, y + 3, w, h, 8, '#05040a'); slab(g, x, y, w, h, 8, '#191213'); g.fillStyle = P.open ? HOT[3] : '#3a2a26'; g.fillRect(x + 7, y + 4, 2, h - 8); g.fillStyle = '#3a1a16'; g.fillRect(x, y + h, w - 8, 1); }
      drawT(g, T, Math.round(x + w / 2 - T.tw / 2 + 3), y + Math.round((h - T.th) / 2));
      if (P.open && at) uiKeys([['SPACE', 'enter']], Math.round(x + w / 2), y + h + 14);
      else if (P.open) uiText('click to go in', Math.round(x + w / 2), y + h + 12, { color: HY.body, align: 'center', edge: 'line' });
      else uiText(TOWN_WAITS[P.id] || 'Closed for now', Math.round(x + w / 2), y + h + 12, { color: HY.dim, align: 'center', edge: 'line' });          // (2026-12-10: says when it opens)
      g.restore();
    } else UIA.since('street.at', '');
    // (2026-12-10) before the first run: where to go. A new player was left on the street with no idea where the road starts.
    const ups = !!Bank.runs && typeof Ups !== 'undefined' && Ups.waiting().length > 0;          // (plan 70) and when someone has an upgrade to pick
    if ((!Bank.runs || ups) && !(P && P.id === 'gate')) {
      const G = STREET_PLACES.find(q => q.id === 'gate'), right = G && G.x > Walker.x, k = Math.sin(App.wall * 3);
      const T = bigText(ups ? 'PICK YOUR UPGRADES AT THE GATE' : 'THE ROAD STARTS AT THE GATE', 1, HOT[0], { outline: HOT[4] }), w = T.tw + 50, x = (right ? AW - w - 10 : 10) + Math.round(k * 2) * (right ? 1 : -1);
      const y = label && label.right + 8 > x && label.left < x + w + 8 && label.y < 96 && label.y + 44 > 68 ? label.y + 44 : 68;
      slab(g, x + 4, y + 4, w, 20, 8, '#05040a', 8); blade(g, x, y, w, 20, 8, 8, steel);
      drawT(g, T, x + (right ? 16 : 30), y + Math.round((20 - T.th) / 2));
      // an arrow pointing the way
      const ax = right ? x + w - 16 : x + 14, d = right ? 1 : -1;
      g.fillStyle = HOT[0];
      for (let j = 0; j < 4; j++) g.fillRect(ax + d * j, y + 6 + j, 1, 8 - j * 2);
      g.fillRect(right ? ax - 6 : ax + 1, y + 9, 6, 2);
    }
    // the footer: the door he stands at in plain words, and the keys
    const PL = near && typeof PLACES !== 'undefined' ? PLACES.find(q => q.id === near.id) : null;
    const say = near ? (near.open ? (typeof TownReady !== 'undefined' && TownReady.says(near.id) ? near.name + ': ' + TownReady.says(near.id) : PL ? near.name + ': ' + PL.text : near.name) : near.name + ': ' + (TOWN_WAITS[near.id] || 'closed for now') + '.') : 'Walk to a door, or click a building to go there.';
    TK.foot(say, [['ARROWS', Settings.townRun === false ? 'walk' : 'run'], ['SHIFT', Settings.townRun === false ? 'run' : 'walk']].concat(near && near.open ? [['SPACE', 'enter']] : [], [['TAB', 'list'], ['ESC', 'options']]), Town.denyT, Town.msg);
    TK.version();
  },
};

// ---------------------------------------------------------------- the hero on the street

// He runs on Gravecaller's gait: each foot planted, then swung to where it will land; the hips turn with
// the stride and the chest against them. The free arm swings against its own leg. Standing, he is at
// ease, turned a step toward the camera. (v0.20.1: his sword is sheathed at his hip in town, the user:
// "it can honestly be sheathed while hes still or moving not in combat"; it used to go up onto his shoulder.)
// He is only ever drawn from the five sides his own head and jacket are drawn for (E, SE and their
// mirrors): turning round, he passes through the two that face the camera.
const Walker = {
  x: 760, d: 0, dir: 1, vx: 0, vd: 0, gy: 0, ang: Math.PI / 4, rig: null, st: {}, acc: 0, idle: 9, goal: null, key: '', SPEED: 128, RUN: 250,          // (v0.85.0: RUN, his pace with running on)
  // x: along the street. d: toward the camera (+) or the houses (-) from the middle of the street, in art
  // pixels on the screen. gy: the height of the ground under him, eased so a step is climbed, not jumped.

  place(x, dir = this.dir, d = 0) { this.x = x; this.d = d; this.dir = dir; this.vx = this.vd = 0; this.gy = streetG(x); this.ang = dir > 0 ? Math.PI / 4 : Math.PI * 0.75; this.rig = null; this.idle = 9; this.goal = null; this.blend(1, true); },
  // (2026-12-10) where he is drawn: between his last two steps (they come 60 times a second; the screen may draw
  // more often). Drawn at the step itself, he jerked against the camera, which moves every frame, and looked blurry.
  blend(k, jump) {
    if (jump || this.px === undefined) { this.px = this.x; this.pd = this.d; this.pgy = this.gy; }
    k = clamp(k, 0, 1);
    this.rx = this.px + (this.x - this.px) * k; this.rd = this.pd + (this.d - this.pd) * k; this.rgy = this.pgy + (this.gy - this.pgy) * k;
  },
  wake() {
    const r = this.rig = new GC.Biped(this.x / GC.ART_S, this.d / (GC.ART_S * GC.TILT), this.ang);
    r.snap = true; r.t = GC.basePose(); r.update(1 / 60); r.snap = false;
    r.onStep = () => { if (Street.walking() && Math.hypot(this.vx, this.vd) > 40) Sfx.play('step'); };
    this.gy = streetG(this.x); this.key = '';
  },
  pose(moving) {
    if (!moving) return GC.basePose();
    const q = GC.clonePose(GC.PP.run), c = Math.cos(TAU * this.rig.phase);
    q.leanF = 0.3; q.crouch = 6;
    q.hL.f = 4 - 8 * c; q.hL.u = 53 + 2 * Math.abs(c); q.hR.f = -4 + 2.5 * c;      // the left arm back as the left foot lands
    return q;
  },
  // wx, wy: the way he is told to go (-1, 0, 1 each): along the street, and toward the camera
  step(wx, wy = 0) {
    const dt = 1 / 60, S = STREET, D = STREET_DEPTH, r = this.rig, T = GC.TILT;
    this.px = this.x; this.pd = this.d; this.pgy = this.gy;
    if (this.goal) {
      const G = this.goal, dx = G.x - this.x, dd = G.d === undefined ? 0 : G.d - this.d;
      G.t = (G.t || 0) + dt;
      if ((Math.abs(dx) < 3 && Math.abs(dd) < 3) || G.t > 8) { this.goal = null; wx = wy = 0; if (G.enter && G.t <= 8) Street.enter(G.enter); }
      else { wx = Math.abs(dx) < 3 ? 0 : Math.sign(dx); wy = Math.abs(dd) < 3 ? 0 : Math.sign(dd); }
    }
    // (depth is squashed on the screen by the camera's tilt, so the same pace covers fewer pixels that way)
    const sp = Settings.townRun === false ? this.SPEED : this.RUN, n = Math.hypot(wx, wy) || 1, tvx = wx / n * sp, tvd = wy / n * sp * T;
    const ax = (tvx * this.vx < 0 ? 2200 : 900) * dt, ad = (tvd * this.vd < 0 ? 2200 : 900) * T * dt;
    this.vx += clamp(tvx - this.vx, -ax, ax); this.vd += clamp(tvd - this.vd, -ad, ad);
    this.x += this.vx * dt; this.d += this.vd * dt;
    if (this.x < S.MINX) { this.x = S.MINX; this.vx = Math.max(0, this.vx); }
    if (this.x > S.MAXX) { this.x = S.MAXX; this.vx = Math.min(0, this.vx); }
    // he cannot walk into a house front, nor off the front of the picture
    const lo = streetF(this.x) + D.back;
    if (this.d < lo) { this.d = lo; this.vd = Math.max(0, this.vd); }
    if (this.d > D.front) { this.d = D.front; this.vd = Math.min(0, this.vd); }
    // nor through the well: he is put back at its edge, and slides round it if he is running along
    const W = STREET_WELL, ex = (this.x - W.x) / W.rx, ed = (this.d - W.d) / W.rd, e = Math.hypot(ex, ed);
    if (e < 1) {
      if (e < 0.01) this.d = W.d + W.rd; else { this.x = W.x + ex / e * W.rx; this.d = W.d + ed / e * W.rd; }
      if (wx && !wy) this.d += (ed >= 0 ? 1 : -1) * 50 * dt;
    }
    Keepers.block(this);      // (and round the keepers at their doors)
    if (wx) this.dir = wx;
    // running toward the camera he turns a step toward it; away from it he stays side-on (his back is not drawn)
    const moving = Math.hypot(this.vx, this.vd / T) > 30, side = this.dir > 0 ? 0 : Math.PI, quarter = this.dir > 0 ? Math.PI / 4 : Math.PI * 0.75;
    const to = moving ? (this.vd > 20 ? quarter : side) : quarter;
    this.ang += clamp(to - this.ang, -14 * dt, 14 * dt);
    this.idle = moving ? 0 : this.idle + dt;
    this.gy += (streetG(this.x) - this.gy) * (1 - Math.exp(-28 * dt));
    r.x = this.x / GC.ART_S; r.y = this.d / (GC.ART_S * T); r.vx = this.vx / GC.ART_S; r.vy = this.vd / (GC.ART_S * T); r.thU = r.thL = this.ang;
    r.t = this.pose(r.gaitOn);
    r.update(dt);
  },
  frame(t) {
    const r = this.rig, moving = r.gaitOn, a = this.ang, PI = Math.PI;
    const d = a < PI * 0.125 ? 0 : a < PI / 2 ? 1 : a < PI * 0.875 ? 3 : 4;
    const rest = moving ? 0 : clamp(Math.ceil((this.idle - 1.8) / 0.045), 0, 12) / 12;
    const beat = Math.floor(t * 10), still = rest >= 1, look = still && beat % 90 > 68 ? 1 : 0;
    const gait = moving ? Math.floor(r.phase * 8) % 8 : 0, tick = Math.floor(t * (moving || (rest > 0 && rest < 1) ? 20 : 10)), blink = t % 4.3 < 0.12;
    const key = [d, moving, gait, rest, tick, blink, look, Looks.key('hero')].join();
    if (key === this.key) return;
    this.key = key;
    GC.hunterFrame(this.st, r.J, heroSwordPal(), { dS: d, dB: d, dH: (d + look) % 8, swing: [0, 0], dL: d, look, stance: moving ? 'run' : 'stand', gait, back: false, rest, tap: still ? [0.14, 0.26, 0.12][beat % 47] || 0 : 0, hot: false, tick: beat, blink, dead: false, sheathed: true }, { tint: null, rim: '#ffd6a8' });
  },
  draw(g, cam, t) {
    this.frame(t);
    // (2026-12-10) placed on the screen from where the camera really is, so he holds still on it while it follows him
    if (this.rx === undefined) this.blend(1, true);
    const W = Street.well, sx = Math.round(this.rx - Street.cam), sy = Math.round(STREET.Y + this.rd - this.rgy), L = Street.litAt(this.rx, cam);
    // behind the well, the well hides him
    const behind = W && this.d < STREET_WELL.d && Math.abs(this.x - W.x) < 44;
    if (behind) {
      g.save(); g.beginPath(); g.rect(-20, -80, AW + 40, AH + 160);
      for (const [rx, ry, rw, rh] of W.cover) g.rect(W.x - cam + rx, W.y + ry, rw, rh);
      g.clip('evenodd');
    }
    sprShadow(g, this.st, sx, sy, L.sx, L.sy, L.sh);
    sprDraw(g, this.st, sx, sy, { shade: L.shade, rimL: L.rimL, rimR: L.rimR });
    if (behind) g.restore();
  },
};

window.addEventListener('keydown', e => { const k = STREET_KEY[e.code]; if (k) Street.keys[k] = true; });
window.addEventListener('keyup', e => { const k = STREET_KEY[e.code]; if (k) Street.keys[k] = false; });
window.addEventListener('blur', () => { for (const k in Street.keys) Street.keys[k] = false; });
