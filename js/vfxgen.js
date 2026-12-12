'use strict';
// The VFX generator (plan 33, 2026-12-09). The user: "Id like if could get a vfx generator made so that you feed info into
// it (it also feeds from the tons of references we have) so we always have fresh vfx for new things (we can reuse when it
// makes sense)". The study behind it is docs/plan/done/32-move-study.md.
//
// Three parts:
//   1. PARTS: effect pieces drawn the sprite-library way (whole pixels, short ramps, dark outlines, see-through in quarter
//      steps, hashed noise, never Math.random). Each is an Fx kind named vg*, so the game draws them like any other.
//   2. VfxGen.make(spec): a move described in a few words (who, element, how heavy, what happens when) becomes a recipe: a
//      timed list of parts, lights, shakes, flashes and hit-stops, picked in that fighter's handwriting and that element's
//      colours, varied by a seed. A new seed gives a fresh take; a beat can name any existing Fx kind to reuse it.
//   3. VfxGen.play(recipe, at, T0): puts the recipe on the stage from fight time T0. VfxGen.update(t) fires the shakes.
//
// A spec:
//   { name, who: 'hero'|'mage'|'duelist'|'archer'|'healer', el: 'fire'|'frost'|..., size: 'skill'|'ult', seed,
//     beats: [ { at, do: <verb>, on: 'self'|'target'|'all'|'party'|'allies', w: weight 0..1.6, ...options } ] }
// Verbs: gather, strike, shot, impact, burst, floor, status, aura, heal, dash, screen, break, and part (any Fx kind by name).
// The tools page is tools/vfxgen.html (try it live, reroll, film it); the references it draws on are js/vfxgen-refs.js.

// ---------------------------------------------------------------- colours
// Ramps, outline to brightest (5 tones). Taken from the game's own effects so the generator matches them.
const VG_PAL = {
  fire:    ['#2a0810', '#7a1620', '#d8402c', '#ff9a3a', '#ffe6a0'],          // the hero's embers (skillfx.js EMB)
  mfire:   ['#5c1440', '#d23c78', '#ff7894', '#ffd8a0', '#ffffff'],          // the mage's rose fire (plus/mage.js)
  frost:   ['#08222c', '#14606e', '#3cb8c0', '#a8f4ee', '#ffffff'],          // magefx.js MFX
  storm:   ['#140a30', '#4a2c9a', '#9a7cf4', '#e4dcff', '#ffffff'],
  water:   ['#06183a', '#1a4aa0', '#3a8ae8', '#a8d8ff', '#ffffff'],
  earth:   ['#24160a', '#5e3c1c', '#a0703a', '#e0bc84', '#fff2d8'],
  wind:    ['#0a2a1c', '#2a7a4a', '#6ad890', '#d0ffe0', '#ffffff'],
  steel:   ['#1a0c30', '#5a2ca0', '#a060ff', '#e2ccff', '#ffffff'],          // the duelist's violet (party-moves.js tones)
  gold:    ['#3e1c14', '#7a4418', '#c07a24', '#ffd27a', '#fff4c8'],          // golden Marks (partyfx.js GOLD_TONES)
  leaf:    ['#0e2410', '#2e6a24', '#7ac84a', '#d8f8c0', '#ffffff'],          // the archer's green
  lantern: ['#3e1c14', '#9a5a18', '#f0a830', '#ffe9a8', '#ffffff'],          // the healer's lantern gold
  thorn:   ['#1a0e1c', '#4a2440', '#8a4a6a', '#c8e08a', '#f4ffd8'],          // poison briar: plum wood, sick green-white bloom
  ice:     ['#10142c', '#3a4a8a', '#8aa8e8', '#d8e8ff', '#ffffff'],          // the duelist's rink (cold violet-blue)
};
const vxRGB = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
// the colour of a palette's light (its middle-bright tone)
const vxLit = P => vxRGB(P[3]).map((v, i) => Math.round((v + vxRGB(P[2])[i]) / 2));

// Each fighter's handwriting (study §7): the shapes their effects are made of, so an effect names the fighter.
// strike: how a blow is drawn; bits: what flies off; floor: what it leaves on the floor; gather: how power comes in;
// burst: the big moment; trail: what a dash leaves. Each slot lists alternates; the seed picks among them.
const VG_HAND = {
  hero:    { pal: 'fire', strike: ['heavy', 'smear'], bits: ['ember', 'shard'], floor: ['crack', 'scorch'], gather: ['heat'],
             burst: ['star+ring', 'pillar'], trail: ['embers'], shake: 1.2, notes: 'heavy crescents with a burning edge, embers that drift up, one body of flame' },
  mage:    { pal: 'frost', strike: ['rune'], bits: ['mote', 'crystal', 'chip'], floor: ['sigil'], gather: ['rune', 'wisp'],
             burst: ['bloom', 'ring'], trail: ['ribbon'], shake: 0.7, notes: 'runes and rings round her book, soft round shapes, ribbon trails; light and cute' },
  duelist: { pal: 'steel', strike: ['needle', 'thin'], bits: ['glint', 'shard'], floor: ['skate'], gather: ['glint'],
             burst: ['star+lines', 'shatter'], trail: ['after'], shake: 0.8, notes: 'thin precise lines, skate arcs on the floor, blink afterimages, violet glints' },
  archer:  { pal: 'leaf', strike: ['streak'], bits: ['leaf', 'feather'], floor: ['ripple'], gather: ['tension'],
             burst: ['star+ring', 'bloom'], trail: ['feathers'], shake: 0.8, notes: 'long straight streaks, leaves and feathers, an arrowhead flare, wind spirals' },
  healer:  { pal: 'lantern', strike: ['chime'], bits: ['note', 'mote'], floor: ['ripple'], gather: ['chime'],
             burst: ['ring', 'bloom'], trail: ['notes'], shake: 0.5, notes: 'sound rings off the bell, warm notes of light, motes that rise' },
};
// the element's own bits, when a beat is in an element other than the fighter's own
const VG_EL_BITS = { fire: 'ember', mfire: 'ember', frost: 'crystal', storm: 'spark', water: 'bubble', earth: 'chip', wind: 'leaf',
  steel: 'glint', gold: 'glint', leaf: 'leaf', lantern: 'mote', thorn: 'petal', ice: 'crystal' };

// ---------------------------------------------------------------- drawing helpers
const vxQ = a => Math.round(clamp(a, 0, 1) * 4) / 4;          // see-through in quarter steps
function vxPx(q, x, y, c, a = 1) { const A = vxQ(a); if (A <= 0) return; q.globalAlpha = A; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
function vxRect(q, x, y, w, h, c, a = 1) { const A = vxQ(a); if (A <= 0) return; q.globalAlpha = A; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); }
function vxLine(q, x0, y0, x1, y1, c, a = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) vxPx(q, lerp(x0, x1, i / n), lerp(y0, y1, i / n), c, a);
}
// a soft glow (light is the one soft thing)
function vxGlow(q, x, y, r, col, a) {
  if (a <= 0.01 || r < 1) return;
  q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 1;
  const g = q.createRadialGradient(x, y, 0, x, y, r), [R, G, B] = vxRGB(col);
  g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`);
  q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); q.restore();
}
const vxP = e => VG_PAL[e.pal] || e.pal || VG_PAL.fire;
// a tone that cools through the ramp as k goes 0 -> 1 (steps, never a smooth fade)
const vxCool = (P, k, top = 4) => P[clamp(top - Math.floor(k * (top + 0.999)), 0, 4)];

// Little stamps for bits, as rows (1 outline, 2 body, 3 light). Drawn turned to the nearest of 4 headings.
const VG_STAMP = {
  shard:   [[0, 1, 0], [1, 3, 1], [1, 2, 1], [0, 1, 0]],
  chip:    [[1, 1], [1, 2]],
  crystal: [[0, 1, 0], [1, 3, 1], [1, 2, 1], [1, 2, 1], [0, 1, 0]],
  leaf:    [[0, 0, 1, 1], [0, 1, 3, 1], [1, 2, 2, 1], [1, 1, 0, 0]],
  feather: [[0, 0, 0, 1], [0, 1, 3, 1], [1, 2, 1, 0], [1, 0, 0, 0]],
  petal:   [[0, 1, 1, 0], [1, 3, 2, 1], [0, 1, 1, 0]],
  note:    [[0, 0, 1, 1], [0, 0, 1, 0], [0, 0, 1, 0], [1, 1, 1, 0], [1, 2, 1, 0]],
  bubble:  [[0, 1, 1, 0], [1, 3, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0]],
  glint:   [[0, 3, 0], [3, 3, 3], [0, 3, 0]],
};
function vxStamp(q, rows, x, y, P, turn, a, cool) {
  const h = rows.length, w = rows[0].length, ox = Math.round(x - w / 2), oy = Math.round(y - h / 2);
  const tone = v => v === 1 ? P[cool ? 0 : 1] : v === 2 ? P[cool ? 1 : 2] : P[cool ? 3 : 4];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = rows[j][i]; if (!v) continue;
    const [X, Y] = turn === 1 ? [h - 1 - j, i] : turn === 2 ? [w - 1 - i, h - 1 - j] : turn === 3 ? [j, w - 1 - i] : [i, j];
    vxPx(q, ox + X, oy + Y, tone(v), a);
  }
}

// ---------------------------------------------------------------- the parts
// Every part: (q, e, u: 0..1 through its life, dt: its age in seconds, t: the clock). Positions in art pixels.
const VG_PARTS = {
  // A crescent cut round (x, y): a band from a0 to a1 (degrees, 0 = forward, 90 = up, dir flips it), r outer radius, w thick
  // at the leading end. Drawn out over `sweep`, then burned away from its tail; ragged on the inside edge, a white leading
  // edge, light, deep, then a half see-through outline. smear: flat and thick (one solid band, hard edges), as a heavy blow.
  // lines: speed lines inside the arc (a big blow).
  vgArc(q, e, u, dt) {
    const P = vxP(e), sweep = e.sweep || 0.05, head = clamp(dt / sweep, 0, 1), tail = clamp((dt - sweep * 0.6) / (e.life - sweep * 0.6), 0, 1);
    const a0 = e.a0, a1 = e.a1, span = a1 - a0, R = e.r, W = Math.min(e.w || 8, R * (e.smear ? 0.3 : 0.26)), ry = e.ry || 0.92, dir = e.dir || 1;
    const hd = a0 + span * easeOut(head), tl = a0 + span * tail * tail;
    for (let j = -R - 2; j <= R + 2; j++) for (let i = -R - 2; i <= R + 2; i++) {
      const d = Math.hypot(i, j / ry); if (d > R + 0.5 || d < R - W - 2) continue;
      let ang = Math.atan2(-j / ry, i * dir) * 180 / Math.PI;
      // the angle along the sweep, as a share s from the tail (0) to the head (1)
      let s = (ang - a0) / span; if (s < 0 || s > 1) { ang += span > 0 ? 360 : -360; s = (ang - a0) / span; }
      if (s < 0 || s > 1) { ang -= span > 0 ? 720 : -720; s = (ang - a0) / span; }
      if (s < 0 || s > 1) continue;
      const along = a0 + span * s;
      if ((span > 0 && (along > hd || along < tl)) || (span < 0 && (along < hd || along > tl))) continue;
      const near = (along - tl) / (hd - tl || 1);          // 0 at the burning tail, 1 at the head
      const thick = W * (e.smear ? 0.55 + 0.45 * near : 0.15 + 0.85 * Math.pow(near, 0.7)) * (1 - 0.35 * tail);
      const rag = e.smear ? 0 : hash2(Math.round(along), e.seed, 7) * 2.2;
      const depth = R - d;          // 0 on the outer edge
      if (depth > thick - rag) continue;
      const k = depth / Math.max(1, thick);
      let col, a = 1;
      if (depth < 0) { col = P[0]; a = 0.5; }
      else if (e.smear) col = k < 0.22 ? P[4] : k < 0.7 ? P[3] : k < 0.92 ? P[2] : P[1];
      else col = k < 0.18 && near > 0.55 ? P[4] : k < 0.45 ? P[3] : k < 0.78 ? P[2] : P[1];
      if (k > 0.9) { col = P[0]; a = 0.5; }
      vxPx(q, e.x + i, e.y + j, col, a * (tail > 0.85 ? 0.5 : 1));
    }
    if (e.lines && head >= 1 && u < 0.7) for (let n = 0; n < 3; n++) {
      const an = (a0 + span * (0.3 + 0.25 * n)) * Math.PI / 180, r0 = R * (0.35 + 0.1 * n), r1 = R - W - 1;
      vxLine(q, e.x + Math.cos(an) * r0 * dir, e.y - Math.sin(an) * r0 * ry, e.x + Math.cos(an) * r1 * dir, e.y - Math.sin(an) * r1 * ry, P[3], 0.75);
    }
    q.globalAlpha = 1;
  },
  // A straight thrust or a thin cut: a long needle of light along ang through (x, y), drawn out from its root.
  vgNeedle(q, e, u, dt) {
    // hang: the cut stays in the air as a hairline until fight time hang, then flares and closes (the duelist's hanging cuts)
    const P = vxP(e), out = clamp(dt / (e.sweep || 0.04), 0, 1), L = e.len * easeOut(out), a = (e.ang || 0) * Math.PI / 180;
    const hung = e.hang != null, burst = hung ? clamp((dt - e.hang) / 0.18, 0, 1) : 0;
    const fade = hung ? (dt < e.hang ? (dt < 0.12 ? 1 - dt / 0.24 : 0.32) : 1.4 * (1 - burst)) : 1 - u;
    if (hung && burst >= 1) return;
    const ca = Math.cos(a), sa = Math.sin(a), x0 = e.x - ca * e.len / 2, y0 = e.y - sa * e.len / 2;
    for (let d = 0; d <= L; d += 0.5) {
      const k = d / e.len, th = (e.w || 2) * Math.sin(Math.PI * Math.min(1, k * 1.05)) * fade;
      const px = x0 + ca * d, py = y0 + sa * d;
      vxPx(q, px - sa * (th + 1), py + ca * (th + 1), P[0], 0.5);
      for (let s = -th; s <= th; s += 0.7) vxPx(q, px - sa * s, py + ca * s, Math.abs(s) < th * 0.4 ? P[4] : P[2]);
    }
    q.globalAlpha = 1;
  },
  // An impact star: four points, the long one along the cut (ang), shrinking over five whole frames, then thrown streaks.
  vgStar(q, e, u) {
    const P = vxP(e), f = Math.min(4, Math.floor(u * 5)), a0 = (e.ang || 0) * Math.PI / 180, R = e.r * [0.7, 1, 0.85, 0.55, 0.3][f];
    if (f < 3) {
      const w = [3, 2.4, 1.6][f];
      for (const [m, col] of [[1.7, P[1]], [1.15, P[3]], [0.6, P[4]]]) for (const [an, k] of [[a0, 1], [a0 + Math.PI / 2, 0.5]]) skNeedle(q, e.x, e.y, an, R * k * (0.75 + m * 0.12), Math.max(0.6, w * m), col);
    }
    if (f >= 1) for (let i = 0; i < 7; i++) {
      const an = a0 + i * TAU / 7 + hash2(i, e.seed, 3) * 0.5, r0 = R * 0.5 + u * e.r * 1.1, r1 = r0 + 3 + 3 * hash2(i, e.seed, 4);
      vxLine(q, e.x + Math.cos(an) * r0, e.y + Math.sin(an) * r0, e.x + Math.cos(an) * r1, e.y + Math.sin(an) * r1, f < 3 ? P[3] : P[2], 1 - u);
    }
    q.globalAlpha = 1;
  },
  // Bits thrown from (x, y): n of a stamp shape (shard, chip, crystal, leaf, feather, petal, note, bubble, glint, or the
  // pixel kinds ember, spark, mote), mostly along (dx, dy) with spread, under grav (minus floats up). They cool through the
  // ramp. Uneven on purpose: sizes, speeds and lean from hashes.
  vgBits(q, e, u, dt, t) {
    const P = vxP(e), n = e.n || 8, sp = e.speed || 90, g = e.grav == null ? 160 : e.grav, base = Math.atan2(e.dy == null ? -0.5 : e.dy, e.dx == null ? 1 : e.dx), spread = e.spread == null ? 1.2 : e.spread;
    for (let i = 0; i < n; i++) {
      const late = hash2(i, e.seed, 9) * (e.stagger || 0.08), a = dt - late; if (a <= 0) continue;
      const L = e.life * (0.55 + 0.45 * hash2(i, e.seed, 8)), k = a / L; if (k >= 1) continue;
      const an = base + (hash2(i, e.seed, 1) - 0.5) * spread, v = sp * (0.45 + 0.75 * hash2(i, e.seed, 2)), drag = 1 - Math.min(0.85, a * (e.drag || 1.2));
      const sway = e.sway ? Math.sin(a * 7 + i) * e.sway : 0;
      const x = e.x + (hash2(i, e.seed, 5) - 0.5) * (e.w || 4) + Math.cos(an) * v * a * drag + sway, y = e.y + (hash2(i, e.seed, 6) - 0.5) * (e.h || 4) + Math.sin(an) * v * a * drag + 0.5 * g * a * a;
      const shape = e.shape || 'shard', fade = k > 0.8 ? 0.5 : 1;
      if (shape === 'ember') { const fl = Math.floor(t * 12 + i) % 3; vxPx(q, x, y, vxCool(P, k), fade); if (fl && k < 0.5) vxPx(q, x, y - 1, P[2], 0.5); }
      else if (shape === 'spark') { vxPx(q, x, y, vxCool(P, k), fade); if (k < 0.4) { vxPx(q, x - 1, y, P[3], 0.5); vxPx(q, x + 1, y, P[3], 0.5); } }
      else if (shape === 'mote') { const tw = Math.floor(t * 10 + i * 3) % 4 === 0; vxPx(q, x, y, tw ? P[4] : P[3], fade); if (tw && k < 0.7) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) vxPx(q, x + ox, y + oy, P[2], 0.5); }
      else { const turn = e.spin ? (Math.floor(a * e.spin + i) & 3) : (Math.round((an + Math.PI) / (Math.PI / 2)) & 3); vxStamp(q, VG_STAMP[shape] || VG_STAMP.shard, x, y, P, turn, fade, k > 0.55); }
    }
    q.globalAlpha = 1;
  },
  // A ring: flat on the floor (ry small) or upright (upright: true, r across, rv tall). A bright leading edge, a ragged deeper
  // back, growing r0 -> r1 (or closing, if r1 < r0), breaking into arcs after 40% of its life and darkening in steps.
  vgRing(q, e, u) {
    const P = vxP(e), k = easeOut(u), r = lerp(e.r0, e.r1, k), ry = e.upright ? (e.rv || 1) : (e.ry || 0.36), W = Math.max(1, (e.w || 3) * (1 - u * 0.6));
    const steps = Math.max(24, Math.round(r * 5)), broken = u > 0.4, closing = e.r1 < e.r0;
    for (let i = 0; i < steps; i++) {
      const an = i / steps * TAU;
      if (broken && hash2(Math.floor(i / 5), e.seed, 2) < (u - 0.4) * 1.6) continue;
      const cx = Math.cos(an), cy = Math.sin(an);
      for (let s = 0; s < W; s += 0.6) {
        const lead = closing ? W - s : s, rr = r - lead * (closing ? -1 : 1);
        const col = lead < 1 ? (u < 0.5 ? P[4] : P[3]) : lead < W * 0.55 ? P[3 - (u > 0.65 ? 1 : 0)] : P[1];
        vxPx(q, e.x + cx * rr, e.y + cy * rr * ry, col, lead > W - 1 ? 0.5 : 1);
      }
    }
    q.globalAlpha = 1;
  },
  // A crack across the floor from (x, y): seams that tear outward along ang (and forks), white-hot at first, then cooling in
  // four steps from the root out. The path is fixed by the seed (worked out once).
  vgCrack(q, e, u, dt) {
    const P = vxP(e), n = e.n || 3, L = e.len || 30;
    const open = clamp(dt / (e.open || 0.12), 0, 1);
    for (let b = 0; b < n; b++) {
      let x = e.x, y = e.y, an = (e.ang == null ? hash2(b, e.seed, 1) * TAU : (e.ang + (b - (n - 1) / 2) * (e.fan || 40)) * Math.PI / 180);
      const len = L * (0.6 + 0.5 * hash2(b, e.seed, 2)), seg = 4;
      for (let s = 0; s * seg < len * open; s++) {
        an += (hash2(b * 31 + s, e.seed, 3) - 0.5) * 0.9;
        const nx = x + Math.cos(an) * seg, ny = y + Math.sin(an) * seg * 0.4, far = s * seg / len;
        const heat = clamp(u * 1.6 - (1 - far) * 0.3, 0, 1), col = vxCool(P, heat);
        vxLine(q, x, y, nx, ny, col, 1);
        vxLine(q, x, y + 1, nx, ny + 1, P[0], 0.75);
        if (heat < 0.4) vxLine(q, x, y - 1, nx, ny - 1, P[3], 0.25);
        if (hash2(b * 17 + s, e.seed, 4) < 0.18) { const fa = an + (hash2(s, b, e.seed) < 0.5 ? 0.9 : -0.9); vxLine(q, nx, ny, nx + Math.cos(fa) * 5, ny + Math.sin(fa) * 2, col, 0.75); }
        x = nx; y = ny;
      }
    }
    q.globalAlpha = 1;
  },
  // Shafts of light (or fire columns) rising from the floor at (x, y): n of them across w, h tall, hard edges, a bright core,
  // faint middles, dithered off at the top. They rise fast, hold, then narrow away.
  vgShaft(q, e, u, dt) {
    const P = vxP(e), n = e.n || 1, H = e.h || 70, up = easeOut(clamp(dt / (e.rise || 0.12), 0, 1)), narrow = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
    for (let s = 0; s < n; s++) {
      const late = s * (e.gap || 0.05), k = clamp((dt - late) / (e.rise || 0.12), 0, 1); if (k <= 0) continue;
      const x0 = e.x + (n > 1 ? (s / (n - 1) - 0.5) * (e.w || 40) + (hash2(s, e.seed, 1) - 0.5) * 6 : 0), W = Math.max(1, Math.round((e.sw || 6) * narrow * (0.7 + 0.5 * hash2(s, e.seed, 2))));
      const h = H * easeOut(k) * (0.75 + 0.35 * hash2(s, e.seed, 3));
      for (let y = 0; y < h; y++) {
        const top = y / h, dith = top > 0.7 && ((y + s) & 1) && top > 0.7 + hash2(y, s, e.seed) * 0.3;
        if (dith) continue;
        for (let x = -W; x <= W; x++) {
          const ed = Math.abs(x) / W, col = ed > 0.85 ? P[1] : ed > 0.5 ? P[2] : ed > 0.2 ? P[3] : P[4];
          vxPx(q, x0 + x, e.y - y, col, ed > 0.85 ? 0.5 : ed > 0.2 ? 0.75 : 1);
        }
      }
    }
    q.globalAlpha = 1; void up;
  },
  // Lightning from (x0, y0) to (x1, y1): a jagged path re-cut every 3 frames (it shivers, it doesn't strobe), forks, a white
  // core with the ramp's light round it, and an afterglow of the last path as it dies.
  vgBolt(q, e, u, dt, t) {
    const P = vxP(e), f = Math.floor(dt * 10), segs = e.segs || 9, jag = e.jag || 7;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const k = i / segs, off = i === 0 || i === segs ? 0 : (hash2(i, f, e.seed) - 0.5) * 2 * jag;
      const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1;
      pts.push([lerp(e.x0, e.x1, k) - dy / L * off, lerp(e.y0, e.y1, k) + dx / L * off]);
    }
    const a = u < 0.3 ? 1 : u < 0.7 ? 0.75 : 0.5;
    for (let i = 0; i < segs; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      vxLine(q, ax + 1, ay, bx + 1, by, P[1], a * 0.75); vxLine(q, ax - 1, ay, bx - 1, by, P[2], a * 0.75);
      vxLine(q, ax, ay, bx, by, u < 0.5 ? P[4] : P[3], a);
      if (hash2(i, f, e.seed + 3) < (e.forks || 0.25)) { const fa = Math.atan2(by - ay, bx - ax) + (hash2(i, f, 5) < 0.5 ? 0.8 : -0.8), fl = 4 + 6 * hash2(i, f, 6); vxLine(q, bx, by, bx + Math.cos(fa) * fl, by + Math.sin(fa) * fl, P[3], a * 0.75); }
    }
    q.globalAlpha = 1; void t;
  },
  // A rising spiral (wind, water, vines): `strands` ribbons wound round a column at (x, y) up to h, r wide, turning as they
  // climb; the front half drawn bright, the back half dim. vine: thorny knots along it.
  vgSpiral(q, e, u, dt) {
    const P = vxP(e), H = e.h || 50, R = e.r || 12, turns = e.turns || 2.5, st = e.strands || 2, grow = easeOut(clamp(dt / (e.grow || 0.25), 0, 1)), spin = dt * (e.spin == null ? 6 : e.spin), fade = u > 0.7 ? 0.5 : 1;
    for (let s = 0; s < st; s++) for (let i = 0; i < 90 * grow; i++) {
      const k = i / 90, an = k * turns * TAU + spin + s * TAU / st, rr = R * (e.taper ? 1 - 0.6 * k : 0.6 + 0.4 * k);
      const x = e.x + Math.cos(an) * rr, y = e.y - k * H + Math.sin(an) * rr * 0.3, front = Math.sin(an) > 0;
      vxPx(q, x, y, front ? (k > 0.85 ? P[4] : P[3]) : P[1], (front ? 1 : 0.5) * fade);
      if (front) vxPx(q, x, y + 1, P[2], 0.75 * fade);
      if (e.vine && i % 11 === 5) { vxPx(q, x + 1, y - 1, P[0], fade); vxPx(q, x + 2, y - 2, P[1], fade); }
    }
    q.globalAlpha = 1;
  },
  // A rune circle on the floor (a floor part): an outer ring drawn round as it appears, an inner ring, ticks, and `glyphs`
  // small marks on the band, turning slowly. It flares at the end (flareAt, a share of its life) and cools away.
  vgSigil(q, e, u, dt) {
    const P = vxP(e), R = e.r || 22, ry = e.ry || 0.34, draw = clamp(dt / (e.draw || 0.3), 0, 1), turn = dt * (e.spin == null ? 0.6 : e.spin), fl = e.flareAt != null && u > e.flareAt;
    const out = u > 0.82 ? 0.5 : 1, hot = fl ? P[4] : P[3];
    for (let i = 0; i < 120 * draw; i++) {
      const an = i / 120 * TAU + turn; vxPx(q, e.x + Math.cos(an) * R, e.y + Math.sin(an) * R * ry, hot, out);
      if (i % 2 === 0) vxPx(q, e.x + Math.cos(an) * (R - 5), e.y + Math.sin(an) * (R - 5) * ry, P[2], out * 0.75);
    }
    const g = e.glyphs || 6;
    for (let i = 0; i < g * draw; i++) {
      const an = i / g * TAU - turn * 1.5, cx = e.x + Math.cos(an) * (R - 2.5), cy = e.y + Math.sin(an) * (R - 2.5) * ry, kind = Math.floor(hash2(i, e.seed, 1) * 3);
      vxPx(q, cx, cy, P[4], out); if (kind === 0) vxPx(q, cx + 1, cy, hot, out); else if (kind === 1) { vxPx(q, cx, cy - 1, hot, out); vxPx(q, cx, cy + 1, P[2], out); } else { vxPx(q, cx - 1, cy, hot, out); vxPx(q, cx + 1, cy, hot, out); }
    }
    q.globalAlpha = 1;
  },
  // Power gathering in to (x, y): n wisps that start out at r and wind inward, no outline, dithered at the tail; they speed
  // up as they arrive (the build-up reads as a pull).
  vgWisp(q, e, u, dt) {
    const P = vxP(e), n = e.n || 10, R = e.r || 36;
    for (let i = 0; i < n; i++) {
      const late = hash2(i, e.seed, 1) * 0.4 * e.life, a = dt - late, L = e.life - late; if (a <= 0 || a >= L) continue;
      const k = easeIn(a / L), an0 = hash2(i, e.seed, 2) * TAU, curl = (hash2(i, e.seed, 3) - 0.5) * 3;
      for (let s = 0; s < 6; s++) {
        const kk = Math.max(0, k - s * 0.035), r = R * (1 - kk), an = an0 + curl * kk;
        vxPx(q, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * (e.ry || 0.7), s === 0 ? P[4] : s < 3 ? P[3] : P[2], s < 3 ? 1 : (s & 1 ? 0.5 : 0));
      }
    }
    q.globalAlpha = 1;
  },
  // A bloom out of (x, y): n spikes or petals that strain and push out (crystal: hard faceted spikes, each in its own time,
  // leaning; petal: round petals opening; bell: the flared mouth of a bell of light), then break or fall away.
  vgBloom(q, e, u, dt) {
    const P = vxP(e), n = e.n || 7, kind = e.kind || 'crystal';
    for (let i = 0; i < n; i++) {
      const late = hash2(i, e.seed, 1) * (e.stagger || 0.12), a = dt - late; if (a <= 0) continue;
      const grow = easeOut(clamp(a / (e.grow || 0.14), 0, 1)), an = (e.ang0 == null ? -Math.PI / 2 : e.ang0 * Math.PI / 180) + (i / n - 0.5) * (e.fan == null ? Math.PI * 1.6 : e.fan * Math.PI / 180) + (hash2(i, e.seed, 2) - 0.5) * 0.3;
      const L = (e.len || 18) * (0.6 + 0.6 * hash2(i, e.seed, 3)) * grow, out = u > 0.75 ? 0.5 : 1;
      if (kind === 'petal') {
        const cx = e.x + Math.cos(an) * L * 0.6, cy = e.y + Math.sin(an) * L * 0.6 * (e.ry || 0.8), rr = Math.max(1, L * 0.32);
        for (let j = -rr; j <= rr; j++) for (let k = -rr; k <= rr; k++) { const d = Math.hypot(k, j); if (d > rr) continue; vxPx(q, cx + k, cy + j, d > rr - 1 ? P[1] : d < rr * 0.4 ? P[4] : P[3], out); }
      } else {
        const W = Math.max(1, (e.w || 3) * (1 - 0.3 * u));
        for (let d = 0; d < L; d += 0.6) {
          const k = d / L, half = W * (kind === 'bell' ? 0.4 + k * 0.8 : 1 - k);
          const x = e.x + Math.cos(an) * d, y = e.y + Math.sin(an) * d * (e.ry || 0.8), nx = -Math.sin(an), ny = Math.cos(an);
          for (let s = -half; s <= half; s += 0.7) vxPx(q, x + nx * s, y + ny * s, Math.abs(s) > half - 0.8 ? P[1] : s < 0 ? P[4] : P[2], out);
        }
      }
    }
    q.globalAlpha = 1;
  },
  // A beam from (x0, y0) to (x1, y1): w thick, white core, light, deep, outline; it hits full width at once and thins away.
  vgBeam(q, e, u) {
    const P = vxP(e), W = (e.w || 4) * (u < 0.15 ? 1 : 1 - (u - 0.15) / 0.85), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    for (let d = 0; d <= L; d += 0.6) {
      const x = e.x0 + dx * d / L, y = e.y0 + dy * d / L;
      for (let s = -W - 1; s <= W + 1; s += 0.6) { const k = Math.abs(s) / (W || 1); vxPx(q, x + nx * s, y + ny * s, k > 1 ? P[0] : k > 0.7 ? P[1] : k > 0.35 ? P[3] : P[4], k > 1 ? 0.5 : 1); }
    }
    q.globalAlpha = 1;
  },
  // A shot flying from (x0, y0) to (x1, y1) in `fly` s, on an arc `arc` high: an arrow (a shaft, a bright head, a streak),
  // an orb, a note or a shard; it leaves a trail of the ramp behind it. Gone once it lands.
  vgShot(q, e, u, dt) {
    const P = vxP(e), fly = e.fly || 0.25, k = clamp(dt / fly, 0, 1); if (dt > fly) return;
    const pos = s => [lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s) - Math.sin(Math.PI * s) * (e.arc || 0)];
    const [x, y] = pos(k), [px, py] = pos(Math.max(0, k - 0.02)), an = Math.atan2(y - py, x - px);
    for (let i = 1; i < 14; i++) { const [tx, ty] = pos(Math.max(0, k - i * 0.012)); vxPx(q, tx, ty, i < 4 ? P[3] : i < 9 ? P[2] : P[1], i < 9 ? 1 : 0.5); }
    const kind = e.kind || 'arrow';
    if (kind === 'arrow') { for (let d = -9; d <= 0; d++) vxPx(q, x + Math.cos(an) * d, y + Math.sin(an) * d, d > -2 ? P[4] : '#5a3a22'); skNeedle(q, x + Math.cos(an) * 2, y + Math.sin(an) * 2, an, 3, 1.4, P[4]); }
    else if (kind === 'orb') { const r = e.r || 3; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d <= r) vxPx(q, x + i, y + j, d > r - 1 ? P[1] : d < r * 0.5 ? P[4] : P[3]); } }
    else vxStamp(q, VG_STAMP[kind] || VG_STAMP.shard, x, y, P, 0, 1, false);
    q.globalAlpha = 1;
  },
  // Speed lines rushing in on a focus (x, y), from r0 out to r1 in: short bars that slide inward (a big moment's frame).
  vgLines(q, e, u, dt) {
    const P = vxP(e), n = e.n || 18;
    for (let i = 0; i < n; i++) {
      const an = hash2(i, e.seed, 1) * TAU, sp = (dt * 3 + hash2(i, e.seed, 2)) % 1, r = lerp(e.r1 || 160, e.r0 || 40, sp), l = 10 + 14 * hash2(i, e.seed, 3);
      const ca = Math.cos(an), sa = Math.sin(an) * (e.ry || 0.6);
      vxLine(q, e.x + ca * r, e.y + sa * r, e.x + ca * (r + l), e.y + sa * (r + l), i % 3 ? P[3] : P[4], u > 0.7 ? 0.25 : 0.5);
    }
    q.globalAlpha = 1;
  },
  // The stage going dark for a big move (a floor part, so it sits over the stage and under the fighters): deepest at the top,
  // a glow of the move's colour along the floor line. In, held, out.
  vgDusk(q, e, u, dt) {
    const P = vxP(e), inn = clamp(dt / 0.25, 0, 1), out = clamp((e.life - dt) / 0.35, 0, 1), k = Math.min(inn, out) * (e.a || 0.78);
    for (let i = 0; i < 6; i++) { q.globalAlpha = k * (1 - i * 0.08); q.fillStyle = '#06040a'; q.fillRect(-LPAD, -LPAD + i * (AH + LPAD * 2) / 6, AW + LPAD * 2, (AH + LPAD * 2) / 6 + 1); }
    q.globalAlpha = k * 0.6; q.fillStyle = P[1]; q.fillRect(-LPAD, FIGHT_Y + 2, AW + LPAD * 2, 3);
    q.globalAlpha = k * 0.3; q.fillRect(-LPAD, FIGHT_Y - 6, AW + LPAD * 2, 8);
    q.globalAlpha = 1; void u;
  },
  // The break (study rule 13): a guard shattering like glass round (x, y). A cracked pane flashes first (lines from a point),
  // then flat angular pieces fly out, turning, catching the light on one edge, and fall.
  vgShatter(q, e, u, dt) {
    const P = vxP(e), R = e.r || 20, crackT = 0.08;
    if (dt < crackT) {
      for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + hash2(i, e.seed, 1) * 0.6, l = R * (0.6 + 0.5 * hash2(i, e.seed, 2)); vxLine(q, e.x, e.y, e.x + Math.cos(an) * l, e.y + Math.sin(an) * l, P[4], 1); }
      q.globalAlpha = 1; return;
    }
    const a = dt - crackT;
    for (let i = 0; i < (e.n || 12); i++) {
      const an = i / (e.n || 12) * TAU + hash2(i, e.seed, 3) * 0.5, v = 60 + 90 * hash2(i, e.seed, 4), s = 2 + Math.round(3 * hash2(i, e.seed, 5));
      const x = e.x + Math.cos(an) * (R * 0.4 + v * a), y = e.y + Math.sin(an) * (R * 0.4 + v * a * 0.7) + 120 * a * a, rot = a * (6 + 6 * hash2(i, e.seed, 6)) + i;
      const fade = u > 0.75 ? 0.5 : 1;
      for (let j = 0; j < s; j++) for (let k = 0; k < s - j; k++) {
        const ca = Math.cos(rot), sa = Math.sin(rot), px = x + k * ca - j * sa, py = y + k * sa + j * ca;
        vxPx(q, px, py, j === 0 ? P[4] : k === s - j - 1 ? P[1] : P[3], fade);
      }
    }
    q.globalAlpha = 1;
  },
  // Skate arcs on the floor (the duelist's rink): grooves cut along an arc from (x, y), len long, curving `bend`, bright where
  // the blade has just passed, cooling to a pale scratch, with ice spray thrown off the outside of the curve.
  vgSkate(q, e, u, dt) {
    const P = vxP(e), L = e.len || 60, cut = clamp(dt / (e.cut || 0.2), 0, 1), dir = e.dir || 1, bend = e.bend == null ? 0.5 : e.bend;
    for (let d = 0; d < L * cut; d += 0.7) {
      const k = d / L, x = e.x + dir * d, y = e.y + Math.sin(k * Math.PI) * bend * 10, age = cut - k;
      const col = age < 0.1 ? P[4] : age < 0.35 ? P[3] : P[2];
      vxPx(q, x, y, col, u > 0.7 ? 0.5 : 1); vxPx(q, x, y + 2, P[1], 0.5);
      if (age < 0.15 && hash2(Math.round(d), e.seed, 1) < 0.3) vxPx(q, x - dir * 2, y - 2 - hash2(Math.round(d), e.seed, 2) * 4, P[4], 0.75);
    }
    q.globalAlpha = 1;
  },
  // An aura while a buff lasts (or a status lands): around a body at (x, y, its feet), h tall, of a kind:
  // motes rising (regen, blessing), a slow hex shell (protect, shell), wind lines (haste), a heavy drip (weak, poison),
  // spinning stars (stun, confused), a closed eye of z's (sleep).
  vgAura(q, e, u, dt, t) {
    const P = vxP(e), H = e.h || 40, W = e.w || 14, kind = e.kind || 'motes', fade = Math.min(1, dt / 0.15) * (u > 0.8 ? 0.5 : 1);
    if (kind === 'motes') for (let i = 0; i < 8; i++) { const k = ((dt * 0.8 + hash2(i, e.seed, 1)) % 1), x = e.x + (hash2(i, e.seed, 2) - 0.5) * W * 2 + Math.sin(dt * 3 + i) * 2, y = e.y - k * H; vxPx(q, x, y, k < 0.5 ? P[4] : P[3], fade * (k > 0.8 ? 0.5 : 1)); }
    else if (kind === 'hex') { for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU + dt * 0.4, a1 = a0 + TAU / 6; vxLine(q, e.x + Math.cos(a0) * W, e.y - H / 2 + Math.sin(a0) * H / 2, e.x + Math.cos(a1) * W, e.y - H / 2 + Math.sin(a1) * H / 2, Math.floor(t * 4 + i) % 6 === 0 ? P[4] : P[2], fade * 0.75); } }
    else if (kind === 'wind') for (let i = 0; i < 5; i++) { const k = ((dt * 2.2 + i * 0.21) % 1), y = e.y - 6 - i * (H / 5), x = e.x + W - k * W * 3; vxLine(q, x, y, x + 6, y, k < 0.3 ? P[4] : P[3], fade * (1 - k)); }
    else if (kind === 'drip') for (let i = 0; i < 5; i++) { const k = ((dt * 1.3 + hash2(i, e.seed, 1)) % 1), x = e.x + (hash2(i, e.seed, 2) - 0.5) * W * 1.6, y = e.y - H * 0.8 + k * H * 0.8; vxPx(q, x, y, P[3], fade); vxPx(q, x, y - 1, P[2], fade * 0.5); }
    else if (kind === 'stars') for (let i = 0; i < 3; i++) { const an = dt * 5 + i * TAU / 3, x = e.x + Math.cos(an) * 9, y = e.y - H - 4 + Math.sin(an) * 3; vxStamp(q, VG_STAMP.glint, x, y, P, 0, fade, false); }
    else if (kind === 'zzz') for (let i = 0; i < 3; i++) { const k = ((dt * 0.6 + i / 3) % 1), x = e.x + 6 + k * 8, y = e.y - H - k * 12, s = 2 + Math.round(k * 2); vxLine(q, x, y, x + s, y, P[4], fade * (1 - k)); vxLine(q, x + s, y, x, y + s, P[4], fade * (1 - k)); vxLine(q, x, y + s, x + s, y + s, P[4], fade * (1 - k)); }
    q.globalAlpha = 1;
  },
  // A dash's afterimage line (ZZZ's flat speed band, our pixel way): bars of the ramp along the path from (x0, y0) to (x1, y1),
  // drawn the moment it passes, then pulled in toward the far end.
  vgDash(q, e, u) {
    const P = vxP(e), k = easeOut(u), n = 5;
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 3, x0 = lerp(e.x0, e.x1, k * (0.6 + 0.08 * i)), y0 = e.y0 + off, x1 = e.x1, y1 = e.y1 + off;
      if (Math.abs(x1 - x0) < 2) continue;
      vxLine(q, x0, y0, x1, y1, i === 2 ? P[4] : i % 2 ? P[3] : P[2], i === 2 ? 1 : 0.5);
    }
    q.globalAlpha = 1;
  },
  // A dome of glass coming down over (x, y) (feet): r across, rv tall. It drops in from above, its rim lands on the floor
  // (a ring there), then holds: a thin bright outline, a faint dithered skin, a curved highlight on the upper left.
  // crackAt (a share of its life): cracks run over it from the top; after that it is gone (a burst takes over).
  vgDome(q, e, u, dt) {
    const P = vxP(e), R = e.r || 60, RV = R * (e.rv || 0.85), drop = easeOut(clamp(dt / 0.25, 0, 1)), y0 = e.y - (1 - drop) * 40, cr = e.crackAt != null && u >= e.crackAt;
    if (cr && u > e.crackAt + 0.04) return;
    for (let i = 0; i <= 180; i++) {
      const an = Math.PI * i / 180, x = e.x - Math.cos(an) * R, y = y0 - Math.sin(an) * RV;
      vxPx(q, x, y, i > 30 && i < 75 ? P[4] : P[3], 1); vxPx(q, x, y + 1, P[2], 0.5);
    }
    for (let i = 0; i < 96; i++) { const an = i / 96 * TAU; vxPx(q, e.x + Math.cos(an) * R, y0 + Math.sin(an) * R * 0.22, Math.sin(an) > 0 ? P[3] : P[1], drop < 1 ? 0.5 : 0.75); }
    for (let yy = Math.round(y0 - RV); yy < y0; yy += 2) for (let xx = Math.round(e.x - R); xx < e.x + R; xx += 2) {
      const nx = (xx - e.x) / R, ny = (y0 - yy) / RV; if (nx * nx + ny * ny > 0.92) continue;
      if (((xx + yy) >> 1) & 1) vxPx(q, xx, yy, P[2], 0.25);
    }
    for (let i = 0; i < 26; i++) { const an = Math.PI * (0.62 + i * 0.008), r2 = 0.8; vxPx(q, e.x - Math.cos(an) * R * r2, y0 - Math.sin(an) * RV * r2, P[4], 1); }
    if (cr) for (let b = 0; b < 6; b++) { let x = e.x + (hash2(b, e.seed, 1) - 0.5) * R * 0.6, y = y0 - RV; for (let s = 0; s < 8; s++) { const nx = x + (hash2(b * 9 + s, e.seed, 2) - 0.5) * 10, ny = y + RV / 8; vxLine(q, x, y, nx, ny, P[4], 1); x = nx; y = ny; } }
    q.globalAlpha = 1;
  },
  // Fire as one coherent body (memory: Yamamoto-style heat field, skBlaze; never specks): heat laid in a shape, and the
  // flames rise off it as one field, wispy at the top. shape:
  //   'blade'  along the fighter's real blade (follow: his drawing), streaming up off it: the sword wreathed in fire;
  //   'column' a band from the floor up h, w wide: a pillar of fire (grow: it climbs to h over the first 40%);
  //   'wall'   along the floor, w out to each side of (x, y), rolling out from the middle at v px/s: a wall of fire;
  //   'ring'   an ellipse rx by ry on the floor round (x, y).
  // a: how hot (0..1+). In 0.08 s, out over the last 35% of its life. len: how far the flames rise off the heat.
  vgBlaze(q, e, u, dt, t) {
    if (typeof skBlaze === 'undefined') return;
    const I = (e.a || 1) * Math.min(1, dt / 0.08) * Math.min(1, (1 - u) / 0.35), sh = e.shape || 'column', len = (e.len || 30) * (e.grow ? 0.5 + 0.5 * Math.min(1, u / 0.4) : 1);
    if (I <= 0.02) return;
    let x0, y0, x1, y1, src;
    if (sh === 'blade') {
      const v = e.follow; if (!v || !v.art || !v.art.edge || !v.p) return;
      const [A, B] = v.art.edge(v.p), f = v.flip ? -1 : 1, ax = v.x + A.x * f, ay = v.y + (v.lift || 0) + A.y, bx = v.x + B.x * f, by = v.y + (v.lift || 0) + B.y;
      const r = e.r || 4, L2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
      x0 = Math.min(ax, bx) - r - 20; x1 = Math.max(ax, bx) + r + 20; y0 = Math.min(ay, by) - r - len * 2.2; y1 = Math.max(ay, by) + r + 2;
      src = (x, y) => { const k = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L2, 0, 1), d = Math.hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay)); return d < r ? I * (0.5 + 0.6 * k) * (1 - d / r) * 1.3 : 0; };
    } else if (sh === 'column') {
      const w = e.w || 8, H = (e.h || 50) * (e.grow ? easeOut(Math.min(1, u / 0.4)) : 1);
      x0 = e.x - w - 24; x1 = e.x + w + 24; y0 = e.y - H - len * 2.2; y1 = e.y + 4;
      // (hot at its foot and up a thin swaying core, so it climbs as flame, not a lit block)
      const tk = Math.floor(t * 10);
      src = (x, y) => {
        if (y > e.y || y < e.y - H) return 0;
        const up = (e.y - y) / Math.max(1, H), sway = Math.sin(up * 5 + t * 7 + (e.seed || 1)) * w * 0.35, d = Math.abs(x - e.x - sway) / (w * (1 - 0.45 * up));
        if (d >= 1) return 0;
        const foot = up < 0.12 ? 1 : 0.42 + 0.3 * hash2(x >> 2, (y >> 3) + tk, e.seed || 1);
        return I * (1 - d * d) * foot;
      };
    } else if (sh === 'wall') {
      const w = e.w || 120, front = Math.min(w, (e.v || 500) * dt);
      x0 = e.x - front - 20; x1 = e.x + front + 20; y0 = e.y - len * 2.4; y1 = e.y + 5;
      src = (x, y) => { const d = Math.abs(x - e.x), edge = front - d; if (edge < 0 || Math.abs(y - e.y) > 2) return 0; const r = hash2(x >> 2, Math.floor(t * 5), e.seed || 1); return I * (edge < 30 ? 0.95 : r < 0.35 ? 0.85 : 0.45 + 0.15 * r); };          // (streamers here and there, the rest a lower bed: no white line along the floor)
    } else {
      const rx = e.rx || 30, ry = e.ry || 7;
      x0 = e.x - rx - 20; x1 = e.x + rx + 20; y0 = e.y - ry - len * 2.2; y1 = e.y + ry + 4;
      src = (x, y) => { const d = Math.hypot((x - e.x) / rx, (y - e.y) / ry), off = Math.abs(d - 1) * rx; return off < 3 ? I * (1 - off / 3) : 0; };
    }
    x0 = Math.round(x0); y0 = Math.round(y0);
    skBlaze(q, x0, y0, Math.round(x1 - x0), Math.round(y1 - y0), src, { len, wind: e.wind || 0, seed: e.seed || 1, t, wisp: e.wisp == null ? 0.85 : e.wisp });
  },
  // A floating lantern (the healer's): a small lit box with a flame-dot that bobs and rises; lit: its glow.
  vgLantern(q, e, u, dt, t) {
    const P = vxP(e), rise = (e.rise || 30) * easeOut(clamp(dt / (e.life * 0.8), 0, 1)), x = Math.round(e.x + Math.sin(dt * 2 + e.seed) * 2), y = Math.round(e.y - rise), fade = u > 0.85 ? 0.5 : 1;
    vxGlow(q, x, y, 9, P[3], 0.22 * fade);
    vxRect(q, x - 2, y - 3, 5, 6, P[1], fade); vxRect(q, x - 1, y - 2, 3, 4, Math.floor(t * 8 + e.seed) % 4 ? P[3] : P[4], fade); vxPx(q, x, y - 1, P[4], fade);
    vxRect(q, x - 1, y - 4, 3, 1, P[0], fade); vxRect(q, x - 1, y + 3, 3, 1, P[0], fade);
    q.globalAlpha = 1;
  },
};
// parts drawn on the floor layer (under the fighters)
const VG_FLOOR = ['vgCrack', 'vgSigil', 'vgDusk', 'vgSkate'];

// ---------------------------------------------------------------- the composer
const VG_SIZE = { skill: 1, ult: 1.35 };
function vxRng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const VfxGen = {
  parts: VG_PARTS, pal: VG_PAL, hand: VG_HAND,

  // A spec in, a recipe out: { name, who, el, seed, cues: [{ t, part, o }], lights, shakes, flashes, stops, lines: plain words,
  // refs }. Positions in cues are names ('self', 'target', 'all:i', ...) with offsets; play() turns them into pixels.
  make(spec, seedOver) {
    const seed = seedOver != null ? seedOver : spec.seed || 1, R = vxRng(seed * 7919 + 13), pick = L => L[Math.floor(R() * L.length) % L.length];
    const H = VG_HAND[spec.who] || VG_HAND.hero, pal = spec.el ? (VG_PAL[spec.el] ? spec.el : H.pal) : H.pal, S = VG_SIZE[spec.size] || 1;
    const out = { name: spec.name, who: spec.who, el: pal, seed, cues: [], lights: [], shakes: [], flashes: [], stops: [], lines: [], parts: new Set() };
    const jit = (v, k = 0.2) => v * (1 + (R() - 0.5) * 2 * k);
    const cue = (t, part, o) => { out.cues.push({ t, part, o }); out.parts.add(part); };
    const light = (t, on, r, a, life, P, grow) => out.lights.push({ t, on, r, a, life, col: vxLit(VG_PAL[P] || VG_PAL[pal]), grow });
    const hand = (slot, beat) => beat.style || pick(H[slot]);
    // where a beat happens, as a list of places (one for each enemy with on: 'all')
    const where = b => (b.on === 'all' ? ['all'] : b.on === 'party' ? ['party'] : [b.on || 'target']);
    for (const [bi, b] of (spec.beats || []).entries()) {
      const P = b.el && VG_PAL[b.el] ? b.el : pal, w = (b.w == null ? 0.6 : b.w) * S, at = b.at || 0;
      const bitsOf = () => b.bits || (P === H.pal ? hand('bits', b) : VG_EL_BITS[P] || hand('bits', b));
      const dy = b.dy == null ? -20 : b.dy, dx = b.dx || 0;
      const say = s => out.lines.push(`${at.toFixed(2)} s  ${b.do}: ${s}`);
      for (const on of where(b)) {
        const O = (x = dx, y = dy) => ({ on, dx: x, dy: y });
        switch (b.do) {
          case 'gather': {
            const kind = hand('gather', b), dur = b.dur || 0.5;
            if (kind === 'heat' || kind === 'wisp' || kind === 'tension') cue(at, 'vgWisp', Object.assign(O(), { life: dur, n: Math.round(jit(8 + 6 * w)), r: jit(26 + 14 * w), pal: P, seed: bi * 11 + 3 }));
            if (kind === 'heat') cue(at + dur * 0.3, 'tongues', Object.assign(O(0, 0), { w: 10, n: 5, h: 8 + 6 * w, life: dur * 0.8, spread: 0.5 }));
            if (kind === 'rune') { cue(at, 'vgSigil', Object.assign(O(0, 0), { life: dur + 0.25, r: jit(18 + 8 * w), glyphs: 5 + Math.round(R() * 4), pal: P, flareAt: dur / (dur + 0.25), seed: bi * 5 + 1 })); cue(at, 'vgWisp', Object.assign(O(), { life: dur, n: 7, r: 26, pal: P, seed: bi * 3 })); }
            if (kind === 'glint') cue(at + dur - 0.06, 'vgStar', Object.assign(O(dx + 8, dy - 6), { life: 0.16, r: 7, ang: -35, pal: P }));
            if (kind === 'chime') for (let i = 0; i < 3; i++) cue(at + i * dur / 3, 'vgRing', Object.assign(O(), { life: dur / 2, r0: 30 - i * 4, r1: 6, upright: true, rv: 0.9, w: 2, pal: P, seed: bi + i }));
            if (kind === 'tension') cue(at + dur - 0.05, 'vgStar', Object.assign(O(dx + 10, dy), { life: 0.14, r: 6, ang: 0, pal: P }));
            light(at, O(), 26 + 10 * w, 0.22, dur, P, true);
            say(`${kind} gathers ${on === 'self' ? 'on them' : 'on ' + on} over ${dur} s`);
            break;
          }
          case 'strike': {
            const kind = hand('strike', b), arc = b.arc || [150 - R() * 30, -40 - R() * 40], r = jit(30 + 10 * w, 0.12);
            if (kind === 'heavy' || kind === 'smear' || kind === 'thin') cue(at - 0.045, 'vgArc', Object.assign(O(b.adx == null ? -8 : b.adx, dy + 2), { life: 0.24 + 0.06 * w, a0: arc[0], a1: arc[1], r, w: kind === 'thin' ? 3 : jit(6 + 5 * w), smear: kind === 'smear', lines: w > 0.9, pal: P, seed: bi * 7 + 1 }));
            if (kind === 'needle') cue(at - 0.03, 'vgNeedle', Object.assign(O(), { life: b.hang != null ? b.hang - at + 0.2 : 0.16, hang: b.hang != null ? b.hang - at + 0.03 : undefined, len: jit(34 + 16 * w), ang: b.ang == null ? -10 + R() * 20 : b.ang, w: 1.5 + w, pal: P }));
            if (kind === 'streak') cue(at - 0.03, 'vgBeam', Object.assign({ from: 'self', to: on, dy, w: 1 + w }, { life: 0.14, pal: P }));
            if (kind === 'rune') cue(at - 0.03, 'vgBloom', Object.assign(O(), { life: 0.3, n: 5 + Math.round(R() * 3), len: 10 + 8 * w, kind: 'crystal', fan: 360, pal: P, seed: bi * 9 }));
            if (kind === 'chime') cue(at - 0.02, 'vgRing', Object.assign(O(), { life: 0.3, r0: 3, r1: 16 + 10 * w, upright: true, rv: 0.9, w: 2, pal: P, seed: bi }));
            this.impact(cue, light, out, R, at, O, P, w, H, bitsOf(), bi);
            say(`${kind} blow, weight ${w.toFixed(2)}`);
            break;
          }
          case 'impact': this.impact(cue, light, out, R, at, O, P, w, H, bitsOf(), bi); say(`impact, weight ${w.toFixed(2)}`); break;
          case 'shot': {
            const fly = b.fly || 0.22;
            cue(at, 'vgShot', { from: b.from || 'self', fdx: b.fdx, fdy: b.fdy, to: on, dx, dy, life: fly + 0.02, fly, arc: b.arc || 0, kind: b.kind || (spec.who === 'archer' ? 'arrow' : spec.who === 'healer' ? 'note' : 'orb'), pal: P, r: 2 + Math.round(w * 2) });
            if (b.hit !== false) this.impact(cue, light, out, R, at + fly, O, P, w, H, bitsOf(), bi);
            say(`shot (${b.kind || 'own'}), ${fly} s in the air`);
            break;
          }
          case 'burst': {
            const kind = b.style || pick(H.burst), r = (b.r || 30) * (0.9 + 0.2 * R());
            cue(at, 'vgStar', Object.assign(O(), { life: 0.2, r: r * 0.7, ang: R() * 40 - 20, pal: P }));
            if (kind.includes('ring') || kind === 'ring') cue(at, 'vgRing', Object.assign(O(0, 0), { life: 0.5, r0: 6, r1: r * 1.6, ry: 0.32, w: 4, pal: P, seed: bi }));
            if (kind === 'pillar') cue(at, 'vgShaft', Object.assign(O(0, 2), { life: 0.6, n: 3, w: 18, h: 60 + 30 * w, sw: 5, pal: P, seed: bi }));
            if (kind === 'bloom') cue(at, 'vgBloom', Object.assign(O(), { life: 0.6, n: 8 + Math.round(R() * 4), len: r * 0.8, kind: P === 'thorn' || P === 'leaf' ? 'petal' : 'crystal', fan: 360, pal: P, seed: bi }));
            if (kind.includes('lines')) cue(at, 'vgLines', Object.assign(O(), { life: 0.4, r0: r, r1: r * 4, pal: P }));
            if (kind === 'shatter') cue(at, 'vgShatter', Object.assign(O(), { life: 0.7, r, pal: P, seed: bi }));
            // flare: a light in the sky, no ring and no shake; sparks fall from it and it lights everything under it
            if (kind === 'flare') { cue(at, 'vgBits', Object.assign(O(), { life: 1.4, n: 22, shape: 'spark', speed: 50, spread: TAU, grav: 60, w: 10, pal: P, seed: bi * 3 })); light(at, O(), 150, 0.55, 1.2, P); say('flare in the sky, lighting the field'); break; }
            cue(at, 'vgBits', Object.assign(O(), { life: 0.8, n: Math.round(14 + 10 * w), shape: bitsOf(), speed: 140 + 60 * w, spread: TAU, dy: -0.3, grav: 120, pal: P, seed: bi * 13 }));
            light(at, O(), 60 + 40 * w, 0.5, 0.4, P);
            out.shakes.push({ t: at, amp: Math.round((3 + 4 * w) * H.shake) });
            if (w >= 1.1 && on !== 'all') out.flashes.push({ t: at, life: 0.1, a: 0.2, col: VG_PAL[P][4] });
            out.stops.push({ t: at, dur: +(0.06 + 0.05 * w).toFixed(3) });
            say(`${kind} burst, ${Math.round(r)} px`);
            break;
          }
          case 'floor': {
            const kind = b.style || pick(H.floor);
            if (kind === 'crack' || kind === 'scorch') cue(at, 'vgCrack', Object.assign(O(0, 0), { life: 0.9, n: 3 + Math.round(R() * 2), len: jit(26 + 14 * w), pal: P, seed: bi * 5 + 2 }));
            if (kind === 'scorch') cue(at + 0.05, 'tongues', Object.assign(O(0, 0), { w: 14, n: 6, h: 10, life: 0.8, spread: 0.4 }));
            if (kind === 'sigil') cue(at, 'vgSigil', Object.assign(O(0, 0), { life: 0.8, r: 20 + 8 * w, pal: P, seed: bi }));
            if (kind === 'skate') cue(at, 'vgSkate', Object.assign(O(-30, 2), { life: 0.9, len: 70, dir: 1, bend: R() - 0.5, pal: P === 'steel' ? 'ice' : P, seed: bi }));
            if (kind === 'ripple') for (let i = 0; i < 3; i++) cue(at + i * 0.08, 'vgRing', Object.assign(O(0, 0), { life: 0.6, r0: 4, r1: 30 + 10 * i, ry: 0.3, w: 2, pal: P, seed: bi + i }));
            say(`${kind} on the floor`);
            break;
          }
          case 'status': {
            const id = b.id, kind = { burn: 'motes', regen: 'motes', bless: 'motes', protect: 'hex', shell: 'hex', revive: 'motes', haste: 'wind', weak: 'drip', poison: 'drip', vuln: 'drip', stun: 'stars', confused: 'stars', sleep: 'zzz', blind: 'drip', frozen: 'hex', slow: 'drip' }[id] || 'motes';
            const sp = { poison: 'thorn', burn: 'fire', frozen: 'frost', sleep: 'water', blind: 'earth', confused: 'storm', stun: 'gold', vuln: P, weak: P }[id] || P;
            cue(at, 'vgAura', Object.assign(O(0, 0), { life: b.dur || 1.4, kind, h: 40, w: 12, pal: sp, seed: bi }));
            if (id === 'frozen') cue(at, 'vgBloom', Object.assign(O(0, 0), { life: 1.2, n: 9, len: 16, kind: 'crystal', fan: 140, pal: 'frost', seed: bi }));
            if (id === 'vuln' || id === 'stun' || id === 'break') cue(at, 'vgShatter', Object.assign(O(), { life: 0.6, r: 16, pal: sp, seed: bi }));
            say(`${id} shown (${kind})`);
            break;
          }
          case 'aura': cue(at, 'vgAura', Object.assign(O(0, 0), { life: b.dur || 1.2, kind: b.kind || 'motes', h: 40, w: 12, pal: P, seed: bi })); say(`${b.kind || 'motes'} aura`); break;
          case 'heal': {
            cue(at, 'vgRing', Object.assign(O(0, 0), { life: 0.5, r0: 20, r1: 4, ry: 0.32, w: 2, pal: P, seed: bi }));
            cue(at + 0.1, 'vgBits', Object.assign(O(0, -6), { life: 1, n: 12, shape: spec.who === 'healer' ? 'note' : 'mote', speed: 30, dx: 0, dy: -1, spread: 0.8, grav: -30, w: 20, pal: P, seed: bi }));
            light(at, O(), 40, 0.35, 0.6, P);
            say('heal: ring closes, motes rise');
            break;
          }
          case 'dash': cue(at, 'vgDash', { from: b.from || 'self', to: b.to || on, dy, life: 0.2, pal: P }); say('dash afterimage'); break;
          case 'screen': {
            if ((b.kind || 'dusk') === 'dusk') cue(at, 'vgDusk', { life: b.dur || 1.5, a: b.a || 0.62, pal: P });
            if (b.kind === 'lines') cue(at, 'vgLines', Object.assign(O(), { life: b.dur || 0.5, pal: P }));
            if (b.kind === 'flash') out.flashes.push({ t: at, life: b.dur || 0.12, a: b.a || 0.4, col: VG_PAL[P][4] });
            say(`screen: ${b.kind || 'dusk'}`);
            break;
          }
          case 'break': {
            cue(at, 'vgShatter', Object.assign(O(), { life: 0.9, r: 26, n: 16, pal: P, seed: bi }));
            cue(at, 'vgRing', Object.assign(O(0, 0), { life: 0.4, r0: 4, r1: 50, ry: 0.32, w: 3, pal: P, seed: bi }));
            out.stops.push({ t: at, dur: 0.14 }); out.shakes.push({ t: at, amp: 6 }); out.flashes.push({ t: at, life: 0.08, a: 0.18, col: VG_PAL[P][4] });
            light(at, O(), 70, 0.4, 0.4, P);
            say('BREAK: the guard shatters, the fight holds 0.14 s');
            break;
          }
          case 'blaze': {
            const sh = b.shape || 'column', o = Object.assign(O(0, b.dy || 0), { life: b.dur || 0.8, shape: sh, a: b.a || 1, len: (b.len || 30) * (sh === 'blade' ? 1 : S), w: b.width, h: b.h ? b.h * S : undefined, r: b.r, rx: b.rx, ry: b.ry, v: b.v, grow: b.grow, wind: b.wind, seed: bi * 13 + 5 });
            if (sh === 'blade') o.follow = on;
            cue(at, 'vgBlaze', o);
            if (sh !== 'blade') light(at, O(0, -20), sh === 'wall' ? 160 : 60 + 30 * w, sh === 'wall' ? 0.5 : 0.35, (b.dur || 0.8) * 0.8, P);
            say(`${sh} of fire for ${b.dur || 0.8} s`);
            break;
          }
          case 'part': cue(at, b.part, Object.assign(O(), b.o || {})); say(`${b.part} (reused as is)`); break;
          default: if (b.do) say('(unknown verb, skipped)');
        }
      }
      // (each thing made carries the beat it came from: the animation generator plays a move's beats as its blows land)
      for (const L of [out.cues, out.lights, out.shakes, out.flashes, out.stops]) for (const x of L) if (x.b == null) x.b = bi;
    }
    out.parts = [...out.parts];
    out.refs = typeof VG_REFS !== 'undefined' ? this.refsFor(out) : [];
    return out;
  },

  // An impact, by weight: a star along the cut, the fighter's bits, a light, and (heavier) a ring, a shake and a hit-stop.
  impact(cue, light, out, R, at, O, P, w, H, bits, bi) {
    cue(at, 'vgStar', Object.assign(O(), { life: 0.1 + 0.05 * w, r: 8 + 10 * w, ang: -30 + R() * 60, pal: P }));
    cue(at, 'vgBits', Object.assign(O(), { life: 0.45 + 0.2 * w, n: Math.round(5 + 8 * w + R() * 4), shape: bits, speed: 80 + 70 * w, dx: 1, dy: -0.5, spread: 1.4, grav: bits === 'ember' || bits === 'mote' || bits === 'note' ? -40 : 170, pal: P, seed: bi * 17 + Math.floor(R() * 99) }));
    if (w >= 0.8) cue(at, 'vgRing', Object.assign(O(0, 0), { life: 0.3, r0: 3, r1: 18 + 12 * w, ry: 0.34, w: 3, pal: P, seed: bi }));
    light(at, O(), 30 + 20 * w, 0.3 + 0.15 * w, 0.18 + 0.1 * w, P);
    if (w >= 0.5) out.shakes.push({ t: at, amp: Math.max(1, Math.round((1 + 3 * w) * H.shake)) });
    out.stops.push({ t: at, dur: +(0.03 + 0.05 * Math.min(1.4, w)).toFixed(3) });
  },

  // The references this recipe draws on: for each part used, the reference entries tagged with it, then by element and fighter.
  refsFor(r) {
    const want = new Set([...r.parts, r.el, r.who]), scored = [];
    for (const ref of VG_REFS) { let s = 0; for (const tg of ref.tags) if (want.has(tg)) s += tg.startsWith('vg') ? 2 : 1; if (s) scored.push([s, ref]); }
    return scored.sort((a, b) => b[0] - a[0]).slice(0, 10).map(x => x[1]);
  },

  // The clock with the hit-stops in it: how much fight time has passed d seconds of display after T0 (the stops hold it).
  clock(r, d) {
    let t = d;
    for (const s of r.stops) { if (d <= s.t) continue; t -= Math.min(s.dur, d - s.t); }
    return t;
  },

  // Plays a recipe from fight time T0. at(name, i) gives a place { x, y } (feet) for 'self', 'target', 'all' (i: each enemy),
  // 'party' (i: each ally); n(name) how many places a name has. dir: which way the fighter faces.
  play(r, at, n, T0, dir = 1) {
    const place = (on, i, dx, dy) => { const p = at(on, i); return { x: p.x + dx * dir, y: p.y + dy }; };
    for (const c of r.cues) {
      const o = c.o, many = o.on === 'all' || o.on === 'party' || o.to === 'all' ? n(o.on === 'party' ? 'party' : 'all') : 1;
      for (let i = 0; i < many; i++) {
        const e = Object.assign({}, o, { t0: T0 + c.t + (many > 1 ? i * 0.05 : 0), dir, seed: (o.seed || 1) + i * 7 });
        if (o.on) Object.assign(e, place(o.on, i, o.dx || 0, o.dy || 0));
        if (o.follow) { const p = at(o.follow, i); e.follow = p.vis || p; }          // (a fire that rides a fighter's blade: their drawing)
        if (o.from) { const a = place(o.from, 0, o.fdx == null ? 10 : o.fdx, o.fdy == null ? -20 : o.fdy), b = place(o.to === 'all' ? 'all' : o.to, i, o.dx || 0, o.dy == null ? -20 : o.dy); Object.assign(e, { x0: a.x, y0: a.y, x1: b.x, y1: b.y }); }
        if (c.part === 'vgArc' || c.part === 'vgSkate') e.dir = dir;
        if (c.part === 'tongues' && typeof FX_KINDS !== 'undefined' && !FX_KINDS.tongues) continue;
        Fx.kind(c.part, e);
      }
    }
    for (const l of r.lights) {
      const many = l.on.on === 'all' ? n('all') : 1;
      // (one light for each of many places would add up to a white-out: each is dimmer the more there are)
      for (let i = 0; i < many; i++) { const p = place(l.on.on, i, l.on.dx || 0, l.on.dy || 0); View.lights.push({ x: p.x, y: p.y, r: l.r, col: l.col, a: l.a / Math.sqrt(many), t0: T0 + l.t, life: l.life, grow: l.grow }); }
    }
    for (const f of r.flashes) HeroFx.flashes.push({ t0: T0 + f.t, life: f.life, a: f.a, col: f.col });
    this.queue = this.queue.concat(r.shakes.map(s => ({ t: T0 + s.t, amp: s.amp }))).sort((a, b) => a.t - b.t);
  },
  queue: [],
  // The part of a recipe that came from the beats `which` (a set of beat numbers), to play on its own.
  only(r, which) { const f = L => L.filter(x => which.has(x.b)); return { cues: f(r.cues), lights: f(r.lights), shakes: f(r.shakes), flashes: f(r.flashes), stops: f(r.stops) }; },
  // Called each frame: the shakes whose time has come.
  update(t) { while (this.queue.length && this.queue[0].t <= t) { const s = this.queue.shift(); if (!View.shake || View.shake.t0 + 0.22 < t || View.shake.amp <= s.amp) View.shake = { t0: s.t, amp: s.amp }; } },
};

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, VG_PARTS);
if (typeof FX_FLOOR !== 'undefined') for (const k of VG_FLOOR) FX_FLOOR.add(k);
