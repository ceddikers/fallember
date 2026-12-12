'use strict';
// The first hero: a young swordsman, the party's fast frontline striker. Look approved 2026-12-04.
// (Third look. It follows the reference picture the user sent: docs/look/reference-1.png.)
//
// His head and torso are hand-drawn pixel maps in a three-quarter view facing right; his cape, scarf tail
// and a lock of hair are simulated cloth (see clothStep). The legs,
// arms and sword are drawn around them from the pose, in the same pixel letters.
//
// The head is modelled the way Gravecaller's hunter is: hair as separate spikes that break the
// outline, a few lock lines inside it, bangs down to the eye, and a small face under them.
// From the reference: fluffy silver hair with long bangs; one dark eye under a hard brow; a red
// scarf round his neck that becomes a torn cape; a black jacket with gold trim and buttons, a brown
// belt, black trousers, black boots with red cuffs; a deep stance with both hands out in front; a
// dark blade with a red-hot core and a dark iron guard.
//
//   1-5  hair, dark to light        a s S  skin, dark to light   e i  eye and iris     m  mouth     w  the white of the eye
//   p q r t v  jacket, dark to light     k K J  red: scarf and boot cuffs    g G  gold trim
//   l L  belt      y  buckle        n N M  trousers              o O Q  boots

const HERO = {
  head: [
    '...4............4.......',
    '...344...45554.4........',
    '....3445555555544.......',
    '.....44555555555544.4...',
    '3445554455555555444.....',
    '.2344444555535555544....',
    '....2344455553555544....',
    '.....234444555355544....',
    '.3444423444345535544....',
    '3444432334434s553544....',
    '...2333244sS4S4SSS43....',
    '...2332243sSeeeSSS42....',
    '..2332..32SSweSSSS3.....',
    '..22....2sSSSSSSSS......',
    '..........sSSSSSs.......',
    '...........sSSSmS.......',
    '............asSSs.......',
  ],
  torso: [
    '.....qrG.....g..',
    'kKJJKqrtGsssGq..',
    'kKJJJKkqrtgkKgq.',
    'kKKJJKKkkKKJKk..',
    'kkKkqrtvtrkKKk..',
    '.kkqrtvvtrrGrq..',
    '..qrtvvtrrrgrq..',
    '..qrtvttrrrGrq..',
    '..qrttvtrrrgrq..',
    '...qrtvtrrrGrq..',
    '...qrttrrrrgrq..',
    '...pqrtrrrrGq...',
    '...pqrtrrrrgq...',
    '...lLLLLLLyyLl..',
    '...llLLLLLyyll..',
    '..qrtvtrrgqrtq..',
    '.qrtvttrg..qrtq.',
    '.qrtttrg....qrtq',
    '.gGGGGg.....gGGg',
  ],
  // where each map's top-left pixel goes, from the point on the ground between his feet
  headX: -11, headY: -54, torsoX: -7, torsoY: -40,
  waist: 13,                     // the torso map's belt row: rows above it bend with the spine
  neckX: 13, neckY: 16,          // the head map's pixel that sits on the neck (it turns about it)
};

const HERO_COL = {
  hair: ['#2e2c44', '#62607e', '#9c9ab4', '#d2d3df', '#ffffff'], brow: '#4a2c30',
  skin: ['#9a5c48', '#d89c78', '#f8d2a8'], eye: '#1c1824', iris: '#5a546c', mouth: '#c47c66', white: '#f4f0f0',
  jacket: ['#08080c', '#141418', '#222228', '#3c3c48', '#6c6c80'], red: ['#5a0e1a', '#a01c26', '#d2342c'], gold: ['#9c6c28', '#f4cc64'],
  belt: ['#4a2c1c', '#8a5a34'], buckle: '#d8dce8', legs: ['#0e0e14', '#20202a', '#3a3a4a'], boots: ['#0a0a0e', '#1c1c24', '#4a4a5c'],
  cape: ['#5a0e1a', '#9c1a24', '#c8302c', '#e8503c', '#30060e'], steel: ['#0c0c12', '#24242e', '#7c8098', '#f2f4ff'],
  ember: ['#e83c1c', '#ff9040'],
};

function heroPal() {
  if (HERO.pal) return HERO.pal;
  const C = HERO_COL, pal = HERO.pal = {};
  const set = (keys, cols) => [...keys].forEach((k, i) => { pal[k] = PK(cols[i]); });
  set('12345', C.hair); set('asS', C.skin); set('eimbw', [C.eye, C.iris, C.mouth, C.brow, C.white]);
  set('pqrtv', C.jacket); set('kKJ', C.red); set('z', ['#3a0a14']); set('gG', C.gold); set('lLy', [C.belt[0], C.belt[1], C.buckle]);
  set('nNM', C.legs); set('oOQ', C.boots);
  return pal;
}
const heroRamp = (d, m, l, h, sep = d) => ({ d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(sep), rgb: hexRGB(m) });

// A ribbon of cloth along the points pts (a chain from the cloth simulation): half-width w0 at the root
// growing to w1, folds along its length, lit on the side toward him, and a torn, forked end.
function prRibbon(pts, w0, w1, R, o = {}) {
  const n = pts.length, ph = o.phase || 0, segs = [];
  let tot = 0;
  for (let i = 0; i < n - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1e-6; segs.push({ a, b, L, t0: tot }); tot += L; }
  const m = w1 + 2;
  const xs = pts.map(q => q.x), ys = pts.map(q => q.y);
  const [x0, y0, x1, y1] = prBox(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 + PR.ox, py = y + 0.5 + PR.oy;
      let best = null;
      for (const s of segs) {
        const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y, t = clamp(((px - s.a.x) * dx + (py - s.a.y) * dy) / (s.L * s.L), 0, 1);
        const ex = px - (s.a.x + dx * t), ey = py - (s.a.y + dy * t), d = Math.hypot(ex, ey);
        if (!best || d < best.d) best = { d, k: (s.t0 + t * s.L) / tot, v: (ex * -dy + ey * dx) / s.L };
      }
      const hw = w0 + (w1 - w0) * Math.pow(best.k, 0.7);
      if (best.d > hw) continue;
      const v = -best.v / hw;                  // + toward the side facing him, as the old drawn cape was lit
      if (best.k > 0.72 + 0.28 * (0.5 + 0.5 * Math.cos(v * Math.PI * 2.3 + 0.7 + ph))) continue;      // the torn end
      const s = v + 0.18 * Math.sin(best.k * 7 + ph);
      const b = s > 0.62 ? 2 : s > 0.18 ? 1 : s > -0.08 ? 0 : s > -0.46 ? 1 : s > -0.66 ? 2 : s > -0.88 ? 1 : 0;
      prPut(y * PR.SW + x, R, v > 0.72 && best.k > 0.1 && best.k < 0.6 ? 3 : b);
    }
  }
}

// The hero's sword from the hand H: a black blade with bright edges and an ember core.
function heroSword(H, deg, len, R) {
  const a = deg * D2R, ux = Math.cos(a), uy = -Math.sin(a), em = HERO_COL.ember.map(PK);
  const at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w });
  prPart(); prCap(at(-4), at(1.5), 0.8, 0.8, R.grip, 0); prDot(at(-5), R.iron.l);
  const g0 = 2.5, B = len - g0, half = [[0, 0.9], [0.05, 1.8], [0.12, 1.5], [0.84, 1.5], [1, 0.2]];
  const hwAt = k => { for (let j = 1; j < half.length; j++) if (k <= half[j][0]) return lerp(half[j - 1][1], half[j][1], (k - half[j - 1][0]) / (half[j][0] - half[j - 1][0])); return 0; };
  const T = at(len), [x0, y0, x1, y1] = prBox(Math.min(H.x, T.x) - 4, Math.min(H.y, T.y) - 4, Math.max(H.x, T.x) + 4, Math.max(H.y, T.y) + 4);
  prPart();
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 + PR.ox - H.x, dy = y + 0.5 + PR.oy - H.y, k = (dx * ux + dy * uy - g0) / B, w = -uy * dx + ux * dy;
      if (k < 0 || k > 1) continue;
      const hw = hwAt(k);
      if (Math.abs(w) > hw) continue;
      const i = y * PR.SW + x;
      if (k > 0.84) prPut(i, R.steel, w < 0 ? 3 : 2);
      else if (w < -0.5) prPut(i, R.steel, 2);
      else if (w < 0.5 && k > 0.05) { PR.col[i] = em[k > 0.2 && k < 0.5 ? 1 : 0]; PR.id[i] = PR.cur; }
      else prPut(i, R.steel, 1);
    }
  }
  // a dark iron guard with flared ends and a red stone
  prPart(); prCap(at(g0, -3), at(g0, 3), 0.9, 0.9, R.iron);
  prDot(at(g0 + 0.9, -3.6), R.iron.l); prDot(at(g0 + 0.9, 3.6), R.iron.m);
  prDot(at(g0), em[0]);
}

// ---------------------------------------------------------------- legs
// Legs are drawn from the pose, pixel by pixel, in the same letters as the hand-drawn maps: a dark edge,
// a lit stripe left of centre, red cuffs over a gold rim, and tall boots. Knees always bend forward.

const LEG_T = 10.5, LEG_S = 11;              // thigh and shin, hip to ankle
function heroKnee(H, A) {
  const dx = A.x - H.x, dy = A.y - H.y, d = Math.hypot(dx, dy) || 1e-6;
  if (d >= LEG_T + LEG_S - 0.05) return { x: H.x + dx * LEG_T / (LEG_T + LEG_S), y: H.y + dy * LEG_T / (LEG_T + LEG_S) };
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((LEG_T * LEG_T + d * d - LEG_S * LEG_S) / (2 * LEG_T * d), -1, 1));
  const k1 = { x: H.x + Math.cos(th + al) * LEG_T, y: H.y + Math.sin(th + al) * LEG_T }, k2 = { x: H.x + Math.cos(th - al) * LEG_T, y: H.y + Math.sin(th - al) * LEG_T };
  return k1.x > k2.x ? k1 : k2;
}
function heroLeg(H, A, T, pal) {
  const K = heroKnee(H, A);
  const segs = [[H, K, 3.3, 2.8, 't'], [K, A, 2.8, 2.5, 's'], [A, T, 2.4, 1.7, 'f']];
  const m = 5, [x0, y0, x1, y1] = prBox(Math.min(H.x, K.x, A.x, T.x) - m, Math.min(H.y, K.y, A.y, T.y) - m, Math.max(H.x, K.x, A.x, T.x) + m, Math.max(H.y, K.y, A.y, T.y) + m);
  const shin = Math.hypot(A.x - K.x, A.y - K.y);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 + PR.ox, py = y + 0.5 + PR.oy;
      let best = null, bq = 1;
      for (const [a, b, ra, rb, kind] of segs) {
        const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1e-6, L = Math.sqrt(L2);
        let t = ((px - a.x) * dx + (py - a.y) * dy) / L2; t = clamp(t, 0, 1);
        const ex = px - (a.x + dx * t), ey = py - (a.y + dy * t), hw = ra + (rb - ra) * t, q = Math.hypot(ex, ey) / hw;
        if (q <= bq) { bq = q; best = { kind, t, L, v: (ex * -dy + ey * dx) / L / hw }; }
      }
      if (!best) continue;
      const v = best.v;
      let ch;
      if (best.kind === 'f') ch = v < -0.45 ? 'o' : v < 0.2 ? 'O' : 'Q';
      else {
        const rem = best.kind === 't' ? 99 : (1 - best.t) * shin;
        if (rem < 6.5) ch = v > 0.7 ? 'o' : v > 0.35 ? 'O' : v > -0.3 ? 'Q' : v > -0.7 ? 'O' : 'o';
        else if (rem < 7.5) ch = v > 0.7 || v < -0.6 ? 'g' : 'G';
        else if (rem < 9.5) ch = v > 0.75 ? 'k' : v > 0.45 ? 'K' : v > -0.3 ? 'J' : v > -0.7 ? 'K' : 'k';
        else ch = v > 0.75 ? 'n' : v > 0.45 ? 'N' : v > -0.2 ? 'M' : v > -0.65 ? 'N' : 'n';
      }
      prPut(y * PR.SW + x, { d: pal[ch], m: pal[ch], l: pal[ch], h: pal[ch] }, 1);
    }
  }
}

// ---------------------------------------------------------------- poses
// Every pose has every channel, so any two blend.
//   adv     0 at home, 1 at the place he strikes from        lean, crouch  whole pixels: the body as one
//   fx fy   front ankle: forward of his centre, and off the ground      bx by  the back ankle
//   arm     the sword arm's angle (degrees: 0 ahead, 90 up)  reach  0 bent .. 1 straight
//   blade   the sword's angle    far  the other arm's angle  grip  0 free .. 1 both hands on the hilt
//   cape    how hard the air pushes his cape, scarf and hair back: 0 hanging .. 1 streaming
//           (they are simulated cloth: see clothStep; this sets where they settle)    sway  unused
//   air     height off the ground: the whole body rises, the feet with it
//   spine   the chest bent forward (+) or back (-) about the hips, degrees   tip  the head's own tilt on top
//   plane   the sword's swing plane: 0 up and down in the picture, toward 90 flat round the body
//   twist   the sword shoulder driven forward (+) or drawn back (-), whole pixels
const HERO_BASE = { adv: 0, lean: 0, crouch: 0, fx: 9, fy: 0, bx: -12, by: 0, arm: -26.6, reach: 1, blade: 26.6, far: -49, grip: 0, cape: 0, sway: 0, air: 0,
  spine: 0, tip: 0, plane: 0, twist: 0 };
const heroPose = o => Object.assign({}, HERO_BASE, o);
const HERO_POSES = {
  idle: heroPose({}),
  home: heroPose({}),
  // the basic chain: a rising diagonal across his body, a flat backhand from his far side round to his
  // near side, and a heavy two-handed overhead with the back arched, crashing forward
  ready: heroPose({ lean: -1, crouch: 2, arm: -10, blade: 38, cape: 0.2, spine: 2 }),
  dash: heroPose({ adv: 1, lean: 4, crouch: 1, fx: 14, fy: 3, bx: -15, by: 2, arm: -150, reach: 0.7, blade: 196, far: -20, cape: 1, spine: 10 }),
  gatherA: heroPose({ adv: 1, lean: -2, crouch: 3, fx: 13, bx: -14, arm: -160, reach: 0.85, blade: 200, far: 30, plane: -50, spine: -8, tip: -8, twist: -3, cape: 0.7 }),
  cutA: heroPose({ adv: 1, lean: 4, crouch: 2, fx: 15, bx: -14, arm: 20, reach: 1, blade: 32, far: -120, plane: -50, spine: 8, tip: 8, twist: 3, cape: 0.9 }),
  followA: heroPose({ adv: 1, lean: 5, crouch: 2, fx: 15, bx: -14, arm: 4, reach: 1, blade: 6, far: -130, plane: -50, spine: 12, tip: 8, twist: 4, cape: 0.8 }),
  gatherB: heroPose({ adv: 1, lean: 2, crouch: 4, fx: 13, bx: -14, arm: -60, reach: 0.75, blade: -150, far: -20, plane: 80, spine: 8, tip: 8, twist: 4, cape: 0.6 }),
  cutB: heroPose({ adv: 1, lean: 3, crouch: 2, fx: 14, bx: -15, arm: 40, reach: 1, blade: 50, far: -150, plane: 80, spine: -6, tip: -8, twist: -3, cape: 0.9 }),
  followB: heroPose({ adv: 1, lean: 1, crouch: 1, fx: 13, bx: -15, arm: 80, reach: 0.9, blade: 115, far: -160, plane: 80, spine: -10, tip: -8, twist: -4, cape: 0.8 }),
  // the heavy cut: both hands, the blade drawn back behind his shoulders, sinking onto the back foot
  gatherC: heroPose({ adv: 1, lean: -4, crouch: 3, fx: 12, bx: -15, arm: 150, reach: 0.75, blade: 196, grip: 1, plane: 25, spine: -12, tip: -8, twist: -2, cape: 0.6 }),
  coilC: heroPose({ adv: 1, lean: -5, crouch: 5, fx: 13, bx: -16, arm: 158, reach: 0.7, blade: 208, grip: 1, plane: 25, spine: -16, tip: -8, twist: -3, cape: 0.5 }),
  cutC: heroPose({ adv: 1, lean: 7, crouch: 5, fx: 17, bx: -16, arm: -14, reach: 1, blade: -26, grip: 1, plane: 25, spine: 16, tip: 8, twist: 3, cape: 1 }),
  followC: heroPose({ adv: 1, lean: 8, crouch: 6, fx: 17, bx: -16, arm: -38, reach: 1, blade: -54, grip: 1, plane: 25, spine: 20, tip: 8, twist: 4, cape: 0.9 }),
  // (v0.15.0) Last Ember's own low crouch (was Rising Ember's)
  ulLow: heroPose({ adv: 1, lean: 3, crouch: 7, fx: 15, bx: -16, arm: -140, reach: 0.9, blade: -160, far: -40, cape: 0.8, plane: -30, spine: 10, tip: 8 }),
  // (v0.15.0) Quick Slash's own keys; this older drawing borrows the falling cut's
  qsG: heroPose({ adv: 1, lean: -2, crouch: 3, fx: 13, bx: -14, arm: -160, reach: 0.85, blade: 200, far: 30, plane: -50, spine: -8, tip: -8, twist: -3, cape: 0.7 }),
  qsCut: heroPose({ adv: 1, lean: 4, crouch: 2, fx: 15, bx: -14, arm: 20, reach: 1, blade: 32, far: -120, plane: -50, spine: 8, tip: 8, twist: 3, cape: 0.9 }),
  qsF: heroPose({ adv: 1, lean: 5, crouch: 2, fx: 15, bx: -14, arm: 4, reach: 1, blade: 6, far: -130, plane: -50, spine: 12, tip: 8, twist: 4, cape: 0.8 }),
  settle: heroPose({ adv: 1, lean: 2, crouch: 2, fx: 11, bx: -13, arm: -30, blade: 22, cape: 0.4, spine: 4 }),
  slip: heroPose({ adv: 1, lean: 9, crouch: 6, fx: 17, bx: -15, arm: -48, reach: 0.9, blade: -56, far: -130, cape: 0.9, spine: 16, tip: 8 }),
  // answers to an enemy's attack
  guard: heroPose({ lean: -1, crouch: 3, fx: 10, bx: -13, arm: 2, reach: 1, blade: 82, grip: 1, cape: 0.3, spine: -4 }),
  braced: heroPose({ lean: -3, crouch: 4, fx: 9, bx: -14, arm: 8, reach: 0.9, blade: 88, grip: 1, cape: 0.6, spine: -8, tip: -8 }),
  hop: heroPose({ lean: -2, crouch: 2, fx: 6, fy: 6, bx: -7, by: 8, arm: -60, reach: 0.8, blade: 12, far: -20, cape: 1, spine: -10, tip: 8 }),
  hurt: heroPose({ lean: -4, crouch: 3, fx: 9, bx: -13, arm: -64, reach: 0.8, blade: -12, far: -10, cape: 0.7, spine: -14, tip: -16 }),
  counter: heroPose({ lean: 5, crouch: 3, fx: 15, bx: -14, arm: -16, reach: 1, blade: -30, far: -110, cape: 1, plane: -40, spine: 12, tip: 8, twist: 4 }),
  kneel: heroPose({ lean: 3, crouch: 9, fx: 9, bx: -9, arm: -50, reach: 0.9, blade: -78, far: -60, cape: 0.2, spine: 18, tip: 16 }),
  bracing: heroPose({ lean: -2, crouch: 3, fx: 10, bx: -14, arm: 6, reach: 0.85, blade: 90, grip: 1, cape: 0.4, spine: 6, tip: 8 }),

  // Rising Ember: low, up into the air, and a plunging slam
  reLow: heroPose({ adv: 1, lean: 3, crouch: 7, fx: 15, bx: -16, arm: -140, reach: 0.9, blade: -160, far: -40, cape: 0.8, plane: -30, spine: 10, tip: 8 }),
  reRise: heroPose({ adv: 1, lean: -2, crouch: -2, air: 5, fx: 11, fy: 3, bx: -10, by: 6, arm: 70, reach: 1, blade: 80, far: -110, cape: 1, plane: -30, spine: -10, tip: -8 }),
  reUp: heroPose({ adv: 1, lean: -3, crouch: -1, air: 15, fx: 9, fy: 5, bx: -8, by: 7, arm: 96, reach: 0.95, blade: 112, far: -90, cape: 1, plane: -30, spine: -14, tip: -16 }),
  reApex: heroPose({ adv: 1, lean: -3, crouch: 0, air: 20, fx: 8, fy: 6, bx: -9, by: 8, arm: 140, reach: 0.8, blade: 172, grip: 1, cape: 0.9, plane: 20, spine: -18, tip: -8 }),
  reSlam: heroPose({ adv: 1, lean: 9, crouch: 8, fx: 17, bx: -15, arm: -30, reach: 1, blade: -72, grip: 1, cape: 1, plane: 20, spine: 20, tip: 8, twist: 3 }),
  reSlamF: heroPose({ adv: 1, lean: 9, crouch: 9, fx: 17, bx: -15, arm: -36, reach: 1, blade: -82, grip: 1, cape: 0.9, plane: 20, spine: 22, tip: 8, twist: 3 }),

  // Heartfire: the blade drawn back to the hip, point forward, then run through
  hfDraw: heroPose({ adv: 1, lean: -4, crouch: 4, fx: 14, bx: -17, arm: -164, reach: 0.45, blade: 5, far: 18, cape: 0.5, spine: -6, twist: -4 }),
  hfCoil: heroPose({ adv: 1, lean: -6, crouch: 6, fx: 15, bx: -18, arm: -174, reach: 0.6, blade: 6, far: 24, cape: 0.4, spine: -10, twist: -5 }),
  hfThrust: heroPose({ adv: 1.1, lean: 8, crouch: 3, fx: 21, bx: -18, arm: -2, reach: 1, blade: -2, far: -160, cape: 1, spine: 12, twist: 5 }),
  hfThrustF: heroPose({ adv: 1.12, lean: 9, crouch: 4, fx: 21, bx: -18, arm: -4, reach: 1, blade: -4, far: -165, cape: 0.9, spine: 14, twist: 5 }),

  // Ash Flurry: cuts that alternate down and up, each one's end the next one's start, then a finisher
  flG: heroPose({ adv: 1, lean: -2, crouch: 1, fx: 12, bx: -13, arm: 112, reach: 0.8, blade: 150, far: -70, cape: 0.8, plane: 40, spine: -8, tip: -8 }),
  fl1: heroPose({ adv: 1, lean: 5, crouch: 4, fx: 15, bx: -13, arm: -22, reach: 1, blade: -40, far: -110, cape: 0.9, plane: 40, spine: 10, tip: 8, twist: 3 }),
  fl2: heroPose({ adv: 1, lean: 2, crouch: 2, fx: 12, bx: -15, arm: 40, reach: 1, blade: 62, far: -100, cape: 1, plane: 75, spine: -6, tip: -8, twist: -3 }),
  fl3: heroPose({ adv: 1, lean: 6, crouch: 5, fx: 16, bx: -13, arm: -30, reach: 1, blade: -58, far: -120, cape: 0.9, plane: 35, spine: 12, tip: 8, twist: 3 }),
  fl4: heroPose({ adv: 1, lean: 3, crouch: 3, fx: 13, bx: -16, arm: 16, reach: 1, blade: 34, far: -90, cape: 1, plane: -70, spine: -8, tip: -8, twist: -3 }),
  fl5G: heroPose({ adv: 1, lean: -4, crouch: 2, fx: 11, bx: -14, arm: 150, reach: 0.8, blade: 200, grip: 1, cape: 0.7, plane: 15, spine: -14, tip: -16 }),
  fl5C: heroPose({ adv: 1, lean: -5, crouch: 3, fx: 11, bx: -15, arm: 156, reach: 0.75, blade: 208, grip: 1, cape: 0.6, plane: 15, spine: -16, tip: -16 }),
  fl5: heroPose({ adv: 1, lean: 8, crouch: 7, fx: 18, bx: -16, arm: -16, reach: 1, blade: -30, grip: 1, cape: 1, plane: 15, spine: 18, tip: 16, twist: 4 }),

  // Cinder Wheel (v0.14.0): wound round low, the blade swept flat and wide round him, and on round
  cwLow: heroPose({ adv: 1, lean: 3, crouch: 7, fx: 14, bx: -15, arm: -150, reach: 0.9, blade: -170, far: 20, plane: 85, spine: 8, tip: 8, twist: -5, cape: 0.6 }),
  cwCut: heroPose({ adv: 1, lean: 5, crouch: 6, fx: 16, bx: -15, arm: 10, reach: 1, blade: 12, far: -140, plane: 85, spine: 6, tip: 8, twist: 5, cape: 1 }),
  cwCutF: heroPose({ adv: 1, lean: 4, crouch: 6, fx: 15, bx: -16, arm: 70, reach: 1, blade: 100, far: -160, plane: 85, spine: 2, tip: 0, twist: 3, cape: 1 }),

  // Last Ember (the ultimate): the blade raised straight up like a torch, then the flurry, then up into
  // the air, hanging there with the blade over his head, and the fall
  ulCall: heroPose({ lean: -2, crouch: 1, fx: 10, bx: -12, arm: 100, reach: 0.9, blade: 92, grip: 1, cape: 0.3, spine: -6, tip: -8 }),
  ulCall2: heroPose({ lean: 1, crouch: 5, fx: 12, bx: -14, arm: 80, reach: 0.85, blade: 66, grip: 1, cape: 0.5, spine: 4 }),
  ulUp: heroPose({ adv: 1, lean: -3, crouch: -1, air: 30, fx: 9, fy: 5, bx: -8, by: 7, arm: 100, reach: 0.95, blade: 118, far: -90, cape: 1, plane: -30, spine: -14, tip: -16 }),
  ulHang: heroPose({ adv: 1.2, lean: -3, crouch: 0, air: 40, fx: 8, fy: 6, bx: -9, by: 8, arm: 140, reach: 0.8, blade: 172, grip: 1, cape: 0.9, plane: 20, spine: -18, tip: -8 }),
  ulCoil: heroPose({ adv: 1.25, lean: -4, crouch: 1, air: 44, fx: 8, fy: 7, bx: -9, by: 9, arm: 150, reach: 0.78, blade: 190, grip: 1, cape: 1, plane: 20, spine: -20, tip: -16 }),
  ulSlam: heroPose({ adv: 1.3, lean: 9, crouch: 9, fx: 18, bx: -16, arm: -36, reach: 1, blade: -80, grip: 1, cape: 1, plane: 0, spine: 22, tip: 8, twist: 3 }),
  ulSlamF: heroPose({ adv: 1.3, lean: 9, crouch: 10, fx: 18, bx: -16, arm: -40, reach: 1, blade: -86, grip: 1, cape: 0.9, plane: 0, spine: 24, tip: 8, twist: 3 }),
};
// each flurry cut carries on a little past where it lands, and holds there: the overshoot
for (const [n, d] of [['fl1', -1], ['fl2', 1], ['fl3', -1], ['fl4', 1], ['fl5', -1]]) {
  const P = HERO_POSES[n];
  HERO_POSES[n + 'h'] = heroPose(Object.assign({}, P, { blade: P.blade + 14 * d, arm: P.arm + 8 * d, lean: P.lean + 1 }));
}

ART.hero = {
  rest: 'idle',
  poses: HERO_POSES,
  ghosts: true,
  face: { x: -3, y: -45 },
  hitY: 30,
  // where his sword shoulder is, from his feet (slashes are centred on it)
  shoulder: p => heroRig(p).sh,
  draw(p, st, o = {}) {
    const C = HERO_COL, pal = heroPal(), k = C.jacket;
    const R = HERO.R = HERO.R || {
      sleeve: heroRamp(k[1], k[2], k[3], k[4], k[0]), far: heroRamp(k[0], k[1], k[2], k[3], k[0]),
      cape: heroRamp(...C.cape), capeF: heroRamp('#30060e', '#5a0e1a', '#8a1822', '#a8282a', '#1c0408'),
      hair: heroRamp(C.hair[0], C.hair[1], C.hair[2], C.hair[3], C.hair[0]),
      steel: heroRamp(...C.steel), gold: heroRamp(C.gold[0], '#c89a40', C.gold[1], '#fff0b0', '#4a2c14'),
      iron: heroRamp('#0a0a10', '#2a2a36', '#6a6e84', '#c8ccdc'), skin: heroRamp(C.skin[0], C.skin[1], C.skin[2], C.skin[2], '#5a2c28'),
      skinF: heroRamp('#7a4438', '#b47c62', '#d89c78', '#d89c78', '#4a2420'), grip: heroRamp('#1c1014', '#3c2428', '#5a3a3c', '#5a3a3c'),
    };
    const P = (x, y) => ({ x, y }), mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const at = (o, deg, len) => ({ x: o.x + Math.cos(deg * D2R) * len, y: o.y - Math.sin(deg * D2R) * len });
    const G = heroRig(p), { cr, hx, sh, shF, hand, bd } = G;
    const CL = o.cloth || clothRest(ART.hero.cloth(p, 0));
    prBegin(-72, -104, 84, 12);

    // behind him: the long cape, then the scarf's tail over it, both trailing on their own
    prPart(); prRibbon(CL.cape, 2.4, 7.5, R.cape, { phase: 0.4 });
    prPart(); prRibbon(CL.tail, 1.6, 4, R.capeF, { phase: 2.1 });

    // the other hand: free, or on the hilt below the sword hand
    const handF = mix(at(shF, p.far, 10.5), { x: hand.x - bd.x / Math.max(0.3, bd.len) * 3, y: hand.y - bd.y / Math.max(0.3, bd.len) * 3 }, p.grip);

    // far arm: upper arm and forearm the same length, the elbow found from the hand (it bends down)
    const elF = heroElbow(shF, handF, { x: 0.3, y: 1 });
    prPart(); prCap(shF, elF, 1.8, 1.6, R.far); prCap(elF, mix(elF, handF, 0.7), 1.6, 1.5, R.far);
    prPart(); prCap(mix(elF, handF, 0.7), mix(elF, handF, 0.84), 1.6, 1.6, R.gold, 0);
    prPart(); prEll(handF, 1.6, 1.5, R.skinF);

    // a blade swung round to his far side goes behind him
    const swordAt = () => heroSword(hand, bd.deg, 33 * bd.len, R);
    if (G.behind) swordAt();

    // legs: the back one first
    prPart(); heroLeg(P(-3 + hx, -22 + cr), P(p.bx, -3 - G.by), P(p.bx + 4, -1 - G.by + (G.by > 1 ? 1.5 : 0)), pal);
    prPart(); heroLeg(P(5 + hx, -22 + cr), P(p.fx, -3 - G.fy), P(p.fx + 5, -1 - G.fy + (G.fy > 1 ? 1.5 : 0)), pal);

    // the chest bends from the waist, row by row; a lock of hair trails from the back of his head,
    // which sits on the neck and tips (in 8-degree steps) with the spine
    prPart(); prArtBend(HERO.torso, pal, HERO.torsoX + G.lean, HERO.torsoY + cr, j => G.slide(HERO.torsoY + cr + j));
    prPart(); prRibbon(CL.hair, 1.5, 1.1, R.hair, { phase: 1 });
    prPart(); prArtRot(HERO.head, pal, G.neck.x - HERO.neckX, G.neck.y - HERO.neckY, G.tip, G.neck.x, G.neck.y);

    // the sword (in front), then the arm that holds it: black sleeve, gold cuff, bare fist
    const el = heroElbow(sh, hand, { x: -0.5, y: 1 });
    if (!G.behind) swordAt();
    prPart(); prCap(sh, el, 2.2, 1.9, R.sleeve); prCap(el, mix(el, hand, 0.62), 1.9, 1.7, R.sleeve);
    prPart(); prCap(mix(el, hand, 0.62), mix(el, hand, 0.75), 1.8, 1.8, R.gold, 0);
    prPart(); prEll(hand, 1.9, 1.8, R.skin);

    // a fast swing: the path the blade swept, white-hot at the front, ember, then crimson and torn
    if (o.smear) prSweep(s => ART.hero.edge(poseMix(o.smear.from, p, s)), o.smear.tail, o.smear.tones || HERO_SMEAR, o.smear.seed);

    sprKeep(st, true, o.tint, '#ffd6a8');
  },
  // His cloth and hair (simulated by the view; see clothStep). The cape is heavy and slow, the scarf's
  // tail lighter and quicker to flutter, the hair springy. The cape channel sets how far back they settle.
  cloth(p, t) {
    const G = heroRig(p), c = clamp(p.cape || 0, 0, 1);
    return {
      cape: { at: G.capeAt, dir: lerp(102, 168, c), n: 7, seg: 4.2, K: 6, Z: 0.4, droop: lerp(0.1, 0.4, c), wave: 2 + 6 * c, wf: 3 + 5 * c },
      tail: { at: G.tailAt, dir: lerp(98, 162, c), n: 5, seg: 3.4, K: 5, Z: 0.34, droop: 0.3, wave: 4 + 7 * c, wf: 4.5 + 5 * c },
      hair: { at: G.hairAt, dir: 166 + G.tip * 0.8 + 8 * c, n: 5, seg: 2.4, K: 16, Z: 0.6, droop: 0.2, wave: 3 + 4 * c, wf: 2.2 + 5 * c, front: 3 },
    };
  },
  // Standing by. Everything moves by whole pixels and together (the rules of moving as one body):
  // breathing drops chest, head and cape a pixel; his weight shifts from foot to foot; the blade's point
  // drifts and the free hand flexes; and every so often he spins the sword once in his hand and catches
  // it. On his turn he is poised instead: the point bobs, no tricks. Braced, he only breathes.
  idle(p, t, id, c) {
    const q = Math.floor(t * 10) / 10 + id * 3.1, breath = Math.floor(q * 10) % 24 < 12 ? 0 : 1;
    if (c.ready) { p.crouch += breath; p.blade += Math.round(Math.sin(q * 2.4) * 4); p.arm += Math.round(Math.sin(q * 2.4) * 2); return; }
    p.crouch += breath;
    if (c.braced) return;
    const w = Math.sin(q * 0.52);
    if (w > 0.55) { p.lean += 1; p.fx += 1; } else if (w < -0.55) { p.lean -= 1; p.bx -= 1; }
    p.blade += Math.sin(q * 0.8) * 6; p.arm += Math.sin(q * 0.8 + 0.5) * 3; p.far += Math.sin(q * 1.15) * 7;
    // the flourish: a full turn of the blade in his hand, at 30 frames a second, the arm lifting with it
    const T = (t + id * 2.3) % 7.4;
    if (T < 0.62) {
      const k = Math.floor(T * 30) / 30 / 0.62, e = smooth(k);
      p.blade += 360 * e; p.arm += 22 * Math.sin(Math.PI * k); p.reach -= 0.15 * Math.sin(Math.PI * k); p.cape = Math.max(p.cape, 0.25 * Math.sin(Math.PI * k));
    }
  },
  // the blade's edge from guard to tip, for a pose (the same sums as draw)
  edge(p) {
    const G = heroRig(p), u = { x: G.bd.x / Math.max(0.05, G.bd.len), y: G.bd.y / Math.max(0.05, G.bd.len) };
    return [{ x: G.hand.x + u.x * 3, y: G.hand.y + u.y * 3 }, { x: G.hand.x + G.bd.x * 34, y: G.hand.y + G.bd.y * 34 }];
  },
};
const HERO_SMEAR = ['#fff4e2', '#ffac6a', '#dc4a36', '#6e1424'];

// Where his body is for a pose. Shared by draw, the cloth, the smear and the slashes, so they agree.
// The chest bends from the waist the way Gravecaller's hunter does: the rows above the belt slide
// forward (spine +) or back (spine -), more the higher they are, so shoulders, neck and head ride
// along with it and nothing turns into broken pixels. The head tips on its neck by spine + tip in
// 8-degree steps. The sword arm and blade swing in a plane tilted by plane degrees from the picture:
// 0 is a cut up and down in the side view; toward 90 the cut runs flat, round the body, so the blade
// points at the camera (and shortens) or away behind him.
function heroRig(p) {
  const air = p.air || 0, lean = Math.round(p.lean), cr = Math.round(p.crouch - air), hx = Math.round(p.lean * 0.5);
  const spine = clamp(p.spine || 0, -35, 35), tip = Math.round((spine + (p.tip || 0)) / 8) * 8, tw = Math.round(p.twist || 0);
  const waistY = HERO.torsoY + HERO.waist + cr, bend = Math.tan(spine * D2R) * HERO.waist;
  const slide = y => Math.round(bend * clamp((waistY - y) / HERO.waist, 0, 1.1));
  const on = (x, y) => ({ x: x + slide(y), y });
  const hip = { x: 1 + lean, y: waistY };
  const sh = on(-2 + lean + tw, -35 + cr), shF = on(3 + lean - Math.round(tw * 0.6), -31 + cr);
  const neck = on(HERO.headX + HERO.neckX + lean + Math.round(p.lean * 0.2), HERO.headY + HERO.neckY + cr);
  // the cloth hangs from the scarf at the back of his neck; the hair lock from the back of his head
  const capeAt = on(-6 + lean, -38 + cr), tailAt = on(-4 + lean, -36 + cr);
  const ta = tip * D2R, hv = { x: -7, y: -10 };
  const hairAt = { x: neck.x + hv.x * Math.cos(ta) - hv.y * Math.sin(ta), y: neck.y + hv.x * Math.sin(ta) + hv.y * Math.cos(ta) };
  // a direction in the swing plane, on screen: x forward, y down (toward the camera reads a little lower)
  const ph = (p.plane || 0) * D2R;
  const dir = deg => { const a = deg * D2R, x = Math.cos(a), y = Math.sin(a) * Math.cos(ph), z = Math.sin(a) * Math.sin(ph); return { x, y: -y + z * 0.3, z }; };
  const ad = dir(p.arm), r = 5.5 + 7 * p.reach, hand = { x: sh.x + ad.x * r, y: sh.y + ad.y * r };
  const b = dir(p.blade), len = Math.hypot(b.x, b.y);
  const bd = { x: b.x, y: b.y, z: b.z, len, deg: Math.atan2(-b.y, b.x) / D2R };
  bd.len = Math.max(0.28, len);
  return { air, lean, cr, hx, fy: p.fy + air, by: p.by + air, tip, hip, slide, sh, shF, neck, capeAt, tailAt, hairAt, hand, bd, behind: b.z + ad.z * 0.5 < -0.35 };
}
// An elbow (or knee) between S and H, upper and lower limb 6.5 long, bent toward the pole direction.
function heroElbow(S, H, pole, l = 6.5) {
  const dx = H.x - S.x, dy = H.y - S.y, d = Math.hypot(dx, dy) || 1e-6, nx = dx / d, ny = dy / d;
  const dc = clamp(d, 0.5, 2 * l - 0.01), x = dc / 2, h = Math.sqrt(Math.max(0, l * l - x * x));
  let px = -ny, py = nx;
  if (px * pole.x + py * pole.y < 0) { px = -px; py = -py; }
  return { x: S.x + nx * x + px * h, y: S.y + ny * x + py * h };
}
// two poses mixed channel by channel (as poses blend in a move)
// (v0.57.4) turn: a whole-body turn in degrees (the rival's flips), blended the short way round, so a flip can end at 360
// and the next pose at 0 without it spinning back. Every other channel straight.
const turnD = d => ((d % 360) + 540) % 360 - 180;
// (a pole's angle, pa, goes the short way round too, as in poseAt: a lance planted at -86 and at 274 is the same lance)
function poseMix(a, b, s) { const o = {}; for (const c in b) o[c] = a[c] === undefined ? b[c] : c === 'turn' || c === 'pa' ? a[c] + turnD(b[c] - a[c]) * s : a[c] + (b[c] - a[c]) * s; return o; }
