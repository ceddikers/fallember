'use strict';
// The first hero: a young swordsman, the party's fast frontline striker. Look approved 2026-12-04.
// (Third look. It follows the reference picture the user sent: docs/look/reference-1.png.)
//
// His head, torso and cape are hand-drawn pixel maps in a three-quarter view facing right. The legs,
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
  // at rest: a heavy cloth lifted behind him, torn along its lower edge
  cape: [
    '...................kKJJK',
    '..................kKJJKk',
    '...............kKKJJJKkk',
    '........kkKKKKKKKJJJKkkz',
    '......kKJJJJJJJKKJJKkkzz',
    '....kKJJJJJJJJJJKKkkkzzz',
    '...kJJJKJJJJKKkkkzkkkzzz',
    '...kKKKKJJKkkzzzKKKkkzzz',
    '..kKJJJJJKkzzzzKKKkkKKkz',
    '..KJJJJJKkzzzzKKKkKKKkzz',
    '.kKJJJKkzzzkzKKKKKKKKkzz',
    '..KJJkk..zkkKKKKKKKKkzzz',
    '.kJJk.....kKKKJKKKKkkKzz',
    '.KJk.....kkKKJJKKKKkKkzz',
    '.kK.......kKKJkKKKkKKk..',
    '.Kk.......kKKkkKKJKKKk..',
    '.k.........KK.KKK.KKkk..',
    '............kKKKk..kk...',
    '.............kk.........',
  ],
  // where each map's top-left pixel goes, from the point on the ground between his feet
  headX: -11, headY: -54, torsoX: -7, torsoY: -40, capeX: -29, capeY: -36,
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

// A length of cloth streaming from S at angle ang (screen radians): half-width w0 at the root and
// w1 at the end, a torn end, and folds that run along it. bend lifts the end; wave ripples it.
function prCloth(S, ang, L, w0, w1, R, o = {}) {
  const ux = Math.cos(ang), uy = Math.sin(ang), vx = uy, vy = -ux, bend = o.bend || 0, wave = o.wave || 0, ph = o.phase || 0;
  const m = L + w1 + Math.abs(bend) + 3, [x0, y0, x1, y1] = prBox(S.x - m, S.y - m, S.x + m, S.y + m);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 + PR.ox - S.x, dy = y + 0.5 + PR.oy - S.y, u = dx * ux + dy * uy;
      if (u < -0.5 || u > L) continue;
      const k = u / L, hw = w0 + (w1 - w0) * Math.pow(Math.max(0, k), 0.75);
      const v = (dx * vx + dy * vy - bend * k * k - wave * Math.sin(k * 5 + ph) * k) / hw;
      if (v < -1 || v > 1) continue;
      if (k > 0.7 + 0.3 * (0.5 + 0.5 * Math.cos(v * Math.PI * 2.3 + 0.7 + ph))) continue;        // the torn end
      const s = v + 0.16 * Math.sin(k * 6 + ph);
      const b = s > 0.66 ? 2 : s > 0.22 ? 1 : s > -0.04 ? 0 : s > -0.44 ? 1 : s > -0.62 ? 2 : s > -0.86 ? 1 : 0;
      prPut(y * PR.SW + x, R, v > 0.72 && k > 0.12 && k < 0.6 ? 3 : b);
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
//   cape    0 hanging (the drawn cape) .. 1 streaming straight back       sway  set by the view, for flutter
const HERO_BASE = { adv: 0, lean: 0, crouch: 0, fx: 9, fy: 0, bx: -12, by: 0, arm: -26.6, reach: 1, blade: 26.6, far: -49, grip: 0, cape: 0, sway: 0 };
const heroPose = o => Object.assign({}, HERO_BASE, o);
const HERO_POSES = {
  idle: heroPose({}),
  home: heroPose({}),
  // the basic chain
  ready: heroPose({ lean: -1, crouch: 2, arm: -10, blade: 38, cape: 0.2 }),
  dash: heroPose({ adv: 1, lean: 4, crouch: 1, fx: 14, fy: 3, bx: -15, by: 2, arm: -150, reach: 0.7, blade: 196, far: -20, cape: 1 }),
  gatherA: heroPose({ adv: 1, lean: -2, crouch: 0, fx: 11, bx: -13, arm: 112, reach: 0.8, blade: 150, far: -70, cape: 0.7 }),
  cutA: heroPose({ adv: 1, lean: 4, crouch: 3, fx: 14, bx: -14, arm: -18, reach: 1, blade: -34, far: -110, cape: 0.9 }),
  followA: heroPose({ adv: 1, lean: 5, crouch: 4, fx: 14, bx: -14, arm: -38, reach: 1, blade: -54, far: -120, cape: 0.8 }),
  gatherB: heroPose({ adv: 1, lean: 1, crouch: 4, fx: 12, bx: -13, arm: -140, reach: 0.8, blade: -168, far: -30, cape: 0.6 }),
  cutB: heroPose({ adv: 1, lean: 4, crouch: 1, fx: 14, bx: -13, arm: 18, reach: 1, blade: 42, far: -100, cape: 0.9 }),
  followB: heroPose({ adv: 1, lean: 2, crouch: -1, fx: 13, bx: -12, arm: 50, reach: 1, blade: 96, far: -90, cape: 0.8 }),
  // the heavy cut: both hands, the blade drawn back behind his shoulders, sinking onto the back foot
  gatherC: heroPose({ adv: 1, lean: -4, crouch: 3, fx: 12, bx: -15, arm: 150, reach: 0.75, blade: 196, grip: 1, cape: 0.6 }),
  coilC: heroPose({ adv: 1, lean: -5, crouch: 5, fx: 13, bx: -16, arm: 158, reach: 0.7, blade: 208, grip: 1, cape: 0.5 }),
  cutC: heroPose({ adv: 1, lean: 7, crouch: 5, fx: 17, bx: -16, arm: -14, reach: 1, blade: -26, grip: 1, cape: 1 }),
  followC: heroPose({ adv: 1, lean: 8, crouch: 6, fx: 17, bx: -16, arm: -38, reach: 1, blade: -54, grip: 1, cape: 0.9 }),
  settle: heroPose({ adv: 1, lean: 2, crouch: 2, fx: 11, bx: -13, arm: -30, blade: 22, cape: 0.4 }),
  slip: heroPose({ adv: 1, lean: 9, crouch: 6, fx: 17, bx: -15, arm: -48, reach: 0.9, blade: -56, far: -130, cape: 0.9 }),
  // answers to an enemy's attack
  guard: heroPose({ lean: -1, crouch: 3, fx: 10, bx: -13, arm: 2, reach: 1, blade: 82, grip: 1, cape: 0.3 }),
  braced: heroPose({ lean: -3, crouch: 4, fx: 9, bx: -14, arm: 8, reach: 0.9, blade: 88, grip: 1, cape: 0.6 }),
  hop: heroPose({ lean: -2, crouch: 2, fx: 6, fy: 6, bx: -7, by: 8, arm: -60, reach: 0.8, blade: 12, far: -20, cape: 1 }),
  hurt: heroPose({ lean: -4, crouch: 3, fx: 9, bx: -13, arm: -64, reach: 0.8, blade: -12, far: -10, cape: 0.7 }),
  counter: heroPose({ lean: 5, crouch: 3, fx: 15, bx: -14, arm: -16, reach: 1, blade: -30, far: -110, cape: 1 }),
  kneel: heroPose({ lean: 3, crouch: 9, fx: 9, bx: -9, arm: -50, reach: 0.9, blade: -78, far: -60, cape: 0.2 }),
};

ART.hero = {
  rest: 'idle',
  poses: HERO_POSES,
  ghosts: true,
  hitY: 30,
  // where his sword shoulder is, from his feet (slashes are centred on it)
  shoulder: p => ({ x: -2 + Math.round(p.lean), y: -35 + Math.round(p.crouch) }),
  draw(p, st, o = {}) {
    const C = HERO_COL, pal = heroPal(), k = C.jacket;
    const R = HERO.R = HERO.R || {
      sleeve: heroRamp(k[1], k[2], k[3], k[4], k[0]), far: heroRamp(k[0], k[1], k[2], k[3], k[0]),
      cape: heroRamp(...C.cape), steel: heroRamp(...C.steel), gold: heroRamp(C.gold[0], '#c89a40', C.gold[1], '#fff0b0', '#4a2c14'),
      iron: heroRamp('#0a0a10', '#2a2a36', '#6a6e84', '#c8ccdc'), skin: heroRamp(C.skin[0], C.skin[1], C.skin[2], C.skin[2], '#5a2c28'),
      skinF: heroRamp('#7a4438', '#b47c62', '#d89c78', '#d89c78', '#4a2420'), grip: heroRamp('#1c1014', '#3c2428', '#5a3a3c', '#5a3a3c'),
    };
    const P = (x, y) => ({ x, y }), mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const at = (o, deg, len) => ({ x: o.x + Math.cos(deg * D2R) * len, y: o.y - Math.sin(deg * D2R) * len });
    // the whole body moves by whole pixels, together: hips a little, chest and head the full amount
    const lean = Math.round(p.lean), cr = Math.round(p.crouch), hx = Math.round(p.lean * 0.5);
    prBegin(-64, -90, 72, 10);

    // behind him: the cape, hanging as drawn or streaming back
    const sh = P(-2 + lean, -35 + cr);
    if (p.cape < 0.5) {
      prPart(); prArt(HERO.cape, pal, HERO.capeX + lean, HERO.capeY + cr);
      prPart(); prCloth(P(-4 + hx, -24 + cr), 112 * D2R, 9, 2.2, 2.8, R.cape, { phase: 2 + p.sway * 1.6 });
    } else {
      const ang = lerp(150, 176, (p.cape - 0.5) * 2) * D2R;
      prPart(); prCloth(P(sh.x + 1, sh.y - 1), ang, 27, 3.6, 8.5, R.cape, { bend: -2.5, wave: 1.4, phase: p.sway * 1.3 });
      prPart(); prCloth(P(sh.x, sh.y + 2), ang + 0.22, 19, 2.6, 5, R.cape, { bend: 1, wave: 1, phase: 1.7 + p.sway });
    }

    // the sword hand, and the other hand: free, or on the hilt below it
    const hand = at(sh, p.arm, 5.5 + 7 * p.reach);
    const bladeDir = { x: Math.cos(p.blade * D2R), y: -Math.sin(p.blade * D2R) };
    const shF = P(3 + lean, -31 + cr);
    const handF = mix(at(shF, p.far, 10.5), { x: hand.x - bladeDir.x * 3, y: hand.y - bladeDir.y * 3 }, p.grip);
    const elbow = (s, h, out) => { const m = mix(s, h, 0.5), d = Math.hypot(h.x - s.x, h.y - s.y), b = Math.max(0, (13 - d) * 0.55); return { x: m.x - out * b * 0.4, y: m.y + b }; };

    // far arm
    const elF = elbow(shF, handF, 1);
    prPart(); prCap(shF, elF, 1.8, 1.6, R.far); prCap(elF, mix(elF, handF, 0.7), 1.6, 1.5, R.far);
    prPart(); prCap(mix(elF, handF, 0.7), mix(elF, handF, 0.84), 1.6, 1.6, R.gold, 0);
    prPart(); prEll(handF, 1.6, 1.5, R.skinF);

    // legs: the back one first
    prPart(); heroLeg(P(-3 + hx, -22 + cr), P(p.bx, -3 - p.by), P(p.bx + 4, -1 - p.by + (p.by > 1 ? 1.5 : 0)), pal);
    prPart(); heroLeg(P(5 + hx, -22 + cr), P(p.fx, -3 - p.fy), P(p.fx + 5, -1 - p.fy + (p.fy > 1 ? 1.5 : 0)), pal);

    prPart(); prArt(HERO.torso, pal, HERO.torsoX + lean, HERO.torsoY + cr);
    prPart(); prArt(HERO.head, pal, HERO.headX + lean + Math.round(p.lean * 0.2), HERO.headY + cr);

    // the sword, then the arm that holds it: black sleeve, gold cuff, bare fist
    const el = elbow(sh, hand, -1);
    heroSword(hand, p.blade, 33, R);
    prPart(); prCap(sh, el, 2.2, 1.9, R.sleeve); prCap(el, mix(el, hand, 0.62), 1.9, 1.7, R.sleeve);
    prPart(); prCap(mix(el, hand, 0.62), mix(el, hand, 0.75), 1.8, 1.8, R.gold, 0);
    prPart(); prEll(hand, 1.9, 1.8, R.skin);
    // the cape's knot over the sword shoulder
    if (p.cape >= 0.5) { prPart(); prEll(P(sh.x - 1, sh.y - 1), 2.6, 2.1, R.cape); }

    // a fast swing: the path the blade swept, white-hot at the front, ember, then crimson and torn
    if (o.smear) prSweep(s => ART.hero.edge(poseMix(o.smear.from, p, s)), o.smear.tail, o.smear.tones || HERO_SMEAR, o.smear.seed);

    sprKeep(st, true, o.tint, '#ffd6a8');
  },
  // the blade's edge from guard to tip, for a pose (the same sums as draw, without rounding the hand)
  edge(p) {
    const sh = { x: -2 + p.lean, y: -35 + p.crouch }, r = 5.5 + 7 * p.reach;
    const h = { x: sh.x + Math.cos(p.arm * D2R) * r, y: sh.y - Math.sin(p.arm * D2R) * r }, u = { x: Math.cos(p.blade * D2R), y: -Math.sin(p.blade * D2R) };
    return [{ x: h.x + u.x * 3, y: h.y + u.y * 3 }, { x: h.x + u.x * 34, y: h.y + u.y * 34 }];
  },
};
const HERO_SMEAR = ['#fff4e2', '#ffac6a', '#dc4a36', '#6e1424'];
// two poses mixed channel by channel (as poses blend in a move)
function poseMix(a, b, s) { const o = {}; for (const c in b) o[c] = a[c] === undefined ? b[c] : a[c] + (b[c] - a[c]) * s; return o; }
