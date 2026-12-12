'use strict';
// THE ROD BEARER, drawn: look C "the Catcher" (the user's pick, 2026-12-10; first drawn in tools/storm-concept.js).
// A rubber hood and mask with two round glass eyes and a filter; a frame on its back holds five copper rods fanned out
// above the shoulders like a crown, a wire strung between their tips; thick gauntlets, a rubber smock, waders; the rod
// in hand is a two-pronged fork. Dark body, one accent: copper (and the white-blue of what it catches).
// Moves and rules: js/foes/rodbearer-moves.js. Drawn the Herder's way: a pixel-letter head, the rest in code, facing
// +x (toward the party; mirrored by the view).
//
// Pose channels over cast.js's: ra the held rod's angle from the near hand (0 at the party, -90 up), rb how far it
// reaches behind the hand, rt how far past it; call 0..1 the bolt held in the rod; zap 0..1 the whole figure lit white;
// heat 0..3 the rod red, orange, white hot; lrod 0..1 a rod drawn from the crown, in the far hand, at la degrees;
// wire 0..1 a coil of wire in the far hand.

const RB_R = {
  coat: ['#0b0c0b', '#191b19', '#2a2d29', '#43473f'],
  rubber: ['#050508', '#101218', '#1e2129', '#465068'],
  copper: ['#240e06', '#55260e', '#93491e', '#d88a4a'],
  glass: ['#0a1018', '#1a2a3a', '#4a6a88', '#c8e4ff'],
  wood: ['#0e0a08', '#22170f', '#3a2818', '#56402a'],
  strap: ['#0a0808', '#1a1412', '#2c221c', '#44362c'],
  heat1: ['#3a0804', '#8a2006', '#d0501a', '#ff8a40'],
  heat2: ['#6a2206', '#c85a16', '#ffa848', '#ffe2a0'],
  heat3: ['#7aa0e0', '#c8e0ff', '#f0f8ff', '#ffffff'],
};
const RBK = { ramps: RB_R, pal: { r: '#050508', R: '#101218', u: '#1e2129', U: '#465068', o: '#7a3616', O: '#c4682c', e: '#1a2a3a', E: '#4a6a88', w: '#c8e4ff', i: '#0c0c10', I: '#363642' },
  hip: 25, sh: 16, headUp: 33, thigh: 12.5, shin: 12.5 };
RBK.head = [
  '................',
  '................',
  '......rrrrr.....',
  '....rrRRRRRrr...',
  '...rRRRRRRRRRr..',
  '...rRRRRRuuuuRr.',
  '...rRRRRuUUUUur.',
  '...rRRRuoOOuoOOo',
  '...rRRRuoEwuoEwo',
  '...rRRRuoeeuoeeo',
  '...rRRRuuooUUoou',
  '...rRRRRuuuIiIIi',
  '...rRRRRRuuiIIIi',
  '....rRRRRRuuiiii',
  '.....rrRRRRuuu..',
  '.......rrrrrr...',
];
// its lightning: white-blue (the Thunder Ram's is violet), for the act's storm (plan 25: "white-blue")
const RB_EL = ['#0c1830', '#24508a', '#5a96e0', '#c4e2ff', '#ffffff'];
const RB_SC = ['#0a1020', '#1a3058', '#3a6ab0', '#7ab4f0', '#d0ecff', '#ffffff'];
const RB_HOT = ['#ffffff', '#ffe2a0', '#ffa848', '#c85a16'];
const RB_FAN = [-150, -128, -108, -88, -68];          // the crown's rods, in degrees from its frame's top

// ---------------------------------------------------------------- drawing helpers
// a pixel on the sprite that ignores parts (for bolts held in the rod)
function rbFree(x, y, c, over) {
  const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy);
  if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return;
  const i = Y * PR.SW + X;
  if (PR.col[i] && !over) return;
  PR.col[i] = c; PR.id[i] = SMEAR;
}
// a copper (or hot) rod from a to b: one shine line along it
function rbRod(a, b, ramp, r = 0.9) {
  prPart(); prCap(a, b, r, r * 0.9, ramp);
  const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = { x: -(b.y - a.y) / L * 0.6, y: (b.x - a.x) / L * 0.6 };
  prLine({ x: a.x + n.x, y: a.y + n.y }, { x: b.x + n.x, y: b.y + n.y }, ramp.h, true);
}
function rbCoil(c, n, w, h, R) {
  for (let i = 0; i < n; i++) { prPart(); prNoRim(); prEll({ x: c.x + (i - (n - 1) / 2) * 1.2, y: c.y }, w / 2, h / 2, R.copper, 0.2); }
  prLine({ x: c.x - w / 2 + 1, y: c.y - h / 2 + 0.5 }, { x: c.x + w / 2 - 1, y: c.y - h / 2 + 0.5 }, R.copper.h, true);
}
// the bolt held in the rod: a jagged white line off the top, more of them the fuller it is
function rbHeld(top, k, seed) {
  if (k <= 0.05) return;
  const B = [PK('#ffffff'), PK('#e8f2ff'), PK('#a8c8ff')];
  for (let j = 0; j < 3 + 6 * k; j++) {
    let x = top.x, y = top.y; const a = -Math.PI / 2 + (hash2(j, 1, seed) - 0.5) * 2.4;
    for (let s = 0; s < 4 + 6 * k * hash2(j, 2, seed); s++) { x += Math.cos(a) * 1.5 + (hash2(j, s, seed + 3) - 0.5) * 2.4; y += Math.sin(a) * 1.5 + (hash2(j, s, seed + 5) - 0.5) * 1.6; rbFree(x, y, B[Math.min(2, s >> 2)], true); }
  }
}
function rbRig(p) {
  const G = castRig(RBK, p), ar = [RBK.thigh * 0.95, RBK.thigh * 0.95];
  G.elR = bwElbow(G.sR, G.hand, ar[0], ar[1]); G.elL = bwElbow(G.sL, G.handL, ar[0], ar[1]);
  G.rod = castAt(G.hand, p.ra);
  G.lr = castAt(G.handL, p.la);
  G.f1 = { x: G.lean - 11, y: G.hipY - 22 };          // the frame's top, where the crown's rods meet
  return G;
}
const rbHeatRamp = (R, h) => h >= 2.5 ? R.heat3 : h >= 1.5 ? R.heat2 : h >= 0.5 ? R.heat1 : R.copper;

// ---------------------------------------------------------------- poses (fl 1: x+ toward the party)
const RB_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 7, fb: -7, rHx: 11, rHy: -36, lHx: -5, lHy: -23, ra: -90, rb: 35, rt: 30, call: 0, zap: 0, heat: 0, lrod: 0, la: -90, wire: 0 });
const rbP = o => Object.assign({}, RB_BASE, o);
const RB_POSES = (function () {
  const P = {};
  // at rest: the fork rod upright like a staff, its butt on the ground, the free hand at the belt by the coil
  P.idle = rbP({});
  P.home = P.idle;
  P.walk1 = rbP({ adv: 0.45, go: 1, run: 1, lean: 3, rHy: -38 });
  P.walk2 = rbP({ adv: 0.9, go: 1, run: 1, lean: 3, rHy: -38 });
  P.back1 = rbP({ adv: 0.45, go: 1, run: 1, lean: 1 });

  // ---- Call Down: the rod lifted high, the bolt gathering in it; the far hand comes up and points; the strike comes
  // down the rod, the whole figure flashes white, and it leaves through the finger
  P.cdLift = rbP({ rHx: 13, rHy: -44, ra: -88, rb: 22, rt: 40, lHx: 2, lHy: -30, lean: -1, tip: -4, call: 0.2 });
  P.cdHigh = rbP({ rHx: 14, rHy: -50, ra: -86, rb: 16, rt: 46, lHx: 8, lHy: -38, lean: -3, tip: -10, call: 0.6, ff: 9, fb: -8 });
  P.cdAim = rbP({ rHx: 13, rHy: -50, ra: -86, rb: 16, rt: 46, lHx: 28, lHy: -42, lean: 1, tip: -4, call: 1, ff: 10, fb: -8 });
  P.cdZap = rbP({ rHx: 13, rHy: -49, ra: -86, rb: 16, rt: 46, lHx: 30, lHy: -42, lean: 3, tip: -2, call: 1, zap: 1, drop: 1, ff: 10, fb: -9 });
  P.cdZapF = rbP({ rHx: 13, rHy: -48, ra: -87, rb: 16, rt: 46, lHx: 27, lHy: -39, lean: 2, tip: -1, call: 0.25, drop: 2, ff: 10, fb: -9 });
  P.cdDown = rbP({ rHx: 12, rHy: -40, ra: -89, rb: 28, rt: 34, lHx: 6, lHy: -28, lean: 0, drop: 1 });

  // ---- Plant: the far hand reaches over its shoulder into the crown and draws a rod; spins it once in front of it;
  // draws it back like a javelin and throws it
  P.plReach = rbP({ lHx: -9, lHy: -56, lean: -2, tip: -8, ff: 8, fb: -7 });
  P.plDraw = rbP({ lHx: -2, lHy: -64, lrod: 1, la: -105, lean: -3, tip: -6 });
  P.plSpin1 = rbP({ lHx: 8, lHy: -52, lrod: 1, la: -10, lean: -1, tip: -2 });
  P.plSpin2 = rbP({ lHx: 9, lHy: -50, lrod: 1, la: 80, lean: -1, tip: -2 });
  P.plSpin3 = rbP({ lHx: 8, lHy: -52, lrod: 1, la: 170, lean: -1, tip: -2 });
  P.plCock = rbP({ lHx: -12, lHy: -52, lrod: 1, la: 165, lean: -6, tip: -4, ff: 11, fb: -9 });
  P.plThrow = rbP({ lHx: 22, lHy: -46, lrod: 1, la: 172, lean: 6, tip: 2, ff: 12, fb: -9, drop: 1 });
  P.plFollow = rbP({ lHx: 24, lHy: -30, lrod: 0, la: 172, lean: 7, tip: 6, drop: 2, ff: 12, fb: -10 });

  // ---- Wire Whip: wire unspooled off the belt into the far hand; the arm cocked up behind; cracked forward; held taut;
  // the rod's fork brought to the wire (the current runs); a yank, and the wire reeled back in
  P.wwUnspool = rbP({ adv: 1, lHx: -4, lHy: -26, wire: 1, lean: -1, tip: 4 });
  P.wwCock = rbP({ adv: 1, lHx: -13, lHy: -54, wire: 1, lean: -5, tip: -6, ff: 10, fb: -8 });
  P.wwCrack = rbP({ adv: 1, lHx: 4, lHy: -60, wire: 1, lean: 2, tip: -4, ff: 11, fb: -8 });
  P.wwSnap = rbP({ adv: 1, lHx: 26, lHy: -38, wire: 1, lean: 7, tip: 4, drop: 2, ff: 12, fb: -9 });
  P.wwTaut = rbP({ adv: 1, lHx: 20, lHy: -38, wire: 1, lean: 2, tip: 1, drop: 1, ff: 12, fb: -9 });
  P.wwBrace = rbP({ adv: 1, lHx: 16, lHy: -36, wire: 1, rHx: 16, rHy: -42, ra: -42, rb: 18, rt: 26, lean: -4, drop: 3, ff: 12, fb: -10 });
  P.wwJolt = rbP({ adv: 1, lHx: 16, lHy: -37, wire: 1, rHx: 17, rHy: -42, ra: -40, rb: 18, rt: 26, lean: -6, drop: 3, call: 0.8, ff: 12, fb: -10 });
  P.wwYank = rbP({ adv: 1, lHx: 2, lHy: -34, wire: 1, rHx: 14, rHy: -40, ra: -70, rb: 24, rt: 30, lean: -7, drop: 2, ff: 11, fb: -11 });
  P.wwReel = rbP({ adv: 1, lHx: -3, lHy: -28, wire: 1, lean: -1 });

  // ---- Ground Fault: the rod lifted point down in both hands; down on one knee and stabbed into the ground; head bowed
  // while the cracks crawl out; then pulled free
  P.gfLift = rbP({ rHx: 8, rHy: -56, ra: 92, rb: 12, rt: 34, lHx: 10, lHy: -58, lean: -3, tip: -8, ff: 9, fb: -8 });
  P.gfHigh = rbP({ rHx: 7, rHy: -62, ra: 92, rb: 12, rt: 34, lHx: 9, lHy: -64, lean: -4, tip: -12, ff: 10, fb: -9, call: 0.4 });
  P.gfStab = rbP({ rHx: 15, rHy: -22, ra: 92, rb: 12, rt: 34, lHx: 16, lHy: -25, lean: 8, tip: 16, drop: 9, ff: 13, fb: -12, call: 0.8 });
  P.gfBow = rbP({ rHx: 15, rHy: -22, ra: 92, rb: 12, rt: 34, lHx: 16, lHy: -25, lean: 8, tip: 22, drop: 10, ff: 13, fb: -12, call: 0.5 });
  P.gfBowB = rbP({ rHx: 15, rHy: -23, ra: 92, rb: 12, rt: 34, lHx: 16, lHy: -26, lean: 9, tip: 19, drop: 10, ff: 13, fb: -12, call: 0.9, zap: 0.35 });
  P.gfPull = rbP({ rHx: 12, rHy: -34, ra: 93, rb: 12, rt: 30, lHx: 13, lHy: -36, lean: 2, tip: 6, drop: 6, ff: 11, fb: -10 });
  P.gfRise = rbP({ rHx: 11, rHy: -36, ra: -90, rb: 35, rt: 30, lean: 0, drop: 1 });

  // ---- Overload: the rod held up in both hands; three strikes come down into it, the body jolting under each, the
  // rod hotter each time; it ends holding the white-hot rod low and forward (its stance)
  const ov = o => rbP(Object.assign({ rHx: -9, rHy: -66, ra: -84, rb: 14, rt: 44, lHx: -6, lHy: -70, lean: -4, tip: -12, ff: 9, fb: -9 }, o));
  P.ovUp = ov({});
  P.ovJolt1 = ov({ zap: 1, heat: 1, drop: 3, lean: -6, call: 1 });
  P.ovShake1 = ov({ heat: 1, drop: 1, lean: -3, call: 0.3 });
  P.ovJolt2 = ov({ zap: 1, heat: 2, drop: 4, lean: -7, call: 1, tip: -14 });
  P.ovShake2 = ov({ heat: 2, drop: 2, lean: -4, call: 0.5 });
  P.ovJolt3 = ov({ zap: 1, heat: 3, drop: 5, lean: -8, call: 1, tip: -16 });
  P.ovShake3 = ov({ heat: 3, drop: 3, lean: -3, call: 0.6 });
  P.rbHot = rbP({ rHx: 12, rHy: -40, ra: -58, rb: 16, rt: 40, lHx: 9, lHy: -38, heat: 3, call: 0.4, lean: 2, drop: 2, ff: 9, fb: -8 });

  // ---- the swing: in at a run with the white-hot rod; wound back over the far shoulder; swung round low and level
  // through them like a bat (the rod short where it points at us), on round behind, and it cools
  P.swRun = rbP({ adv: 0.6, go: 1, run: 1, rHx: 12, rHy: -40, ra: -58, rb: 16, rt: 40, lHx: 9, lHy: -38, heat: 3, call: 0.3, lean: 5 });
  P.swWind = rbP({ adv: 1, rHx: -8, rHy: -42, ra: 176, rb: 10, rt: 42, lHx: -6, lHy: -40, heat: 3, lean: -6, tip: -4, ff: 11, fb: -9 });
  P.swTurn = rbP({ adv: 1, rHx: 0, rHy: -36, ra: 120, rb: 6, rt: 16, lHx: 2, lHy: -35, heat: 3, lean: 2, tip: 0, drop: 2, ff: 12, fb: -9 });
  P.swHit = rbP({ adv: 1, rHx: 18, rHy: -36, ra: 2, rb: 8, rt: 44, lHx: 16, lHy: -35, heat: 3, lean: 9, tip: 4, drop: 3, ff: 13, fb: -10 });
  P.swThrough = rbP({ adv: 1, rHx: 14, rHy: -34, ra: -40, rb: 6, rt: 24, lHx: 12, lHy: -34, heat: 2.6, lean: 6, tip: 2, drop: 3, ff: 13, fb: -10 });
  P.swRound = rbP({ adv: 1, rHx: -4, rHy: -40, ra: -150, rb: 8, rt: 40, lHx: -2, lHy: -38, heat: 2, lean: -2, drop: 2, ff: 12, fb: -9 });
  P.swCool = rbP({ adv: 1, rHx: 11, rHy: -36, ra: -90, rb: 35, rt: 30, heat: 0.6, lean: 0, drop: 1 });

  // down: on one knee, leaning on the rod, the mask bowed
  P.kneel = rbP({ rHx: 14, rHy: -22, ra: -92, rb: 10, rt: 34, lHx: 10, lHy: -16, drop: 11, lean: 7, tip: 24, ff: 11, fb: -11 });
  // (the idle) a finger to the mask's filter, then held up to the wind
  return P;
})();

ART.rodbearer = {
  rest: 'idle', facing: 'left', poses: RB_POSES, mass: 1.3, stride: 20, stepSfx: 'rbStep', hitY: 34, hitX: 7, front: 6, tall: 78, face: { x: 5, y: -48 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10, drop: p.drop + 1 }),
  // Standing by: it touches a finger to its mask's filter and holds it up into the wind, head tipped back; now and then
  // the crown's wire hums and a spark runs along it. Aimed at, it lowers the fork at them.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const T = (t + id * 2.3) % 12;
    if (T > 2 && T < 6) {
      const lick = castBump(T, 2, 2.9, 0.3, 0.25), up = castBump(T, 2.8, 6, 0.4, 0.5);
      p.lHx += (6 + 5) * lick + (12 + 5) * up; p.lHy += (-50 + 23) * lick + (-72 + 23) * up; p.tip -= 6 * lick + 12 * up; p.lean -= 2 * up;
    }
    if (ctx && ctx.aimed) { p.ra += 10; p.rHx += 2; p.tip += 3; }
  },
  // the crown: fewer rods as it throws them (one gone from the moment it draws it); shaking while it holds the hot rod
  state(v, p, t, a) {
    const u = v.u;
    let gone = u.rbThrown || 0;
    if (a && a.actor === u && a.move.rbPlant && a.rbPlant && !a.rbPlant.done && t > a.t0 + 0.5) gone++;
    p.gone = gone;
    if (u.stance === 'rbHot' && !(a && a.actor === u)) {
      const q = Math.floor(t * 20);
      p.rHx += (hash2(q, 1, u.id) - 0.5) * 1.6; p.rHy += (hash2(q, 2, u.id) - 0.5) * 1.2; p.lHx += (hash2(q, 3, u.id) - 0.5) * 1.2;
      p.heat = 3; p.call = 0.3 + 0.3 * hash2(q, 4, u.id);
    }
  },
  carryOf(v, t, a) {
    // (Wire Whip) the one it wraps is jerked a step toward it as it yanks the wire
    if (a.id !== 'rbWhip' || a.blows.length < 2) return null;
    const s = t - a.blows[1].L; if (s < 0 || s > 0.7) return null;
    const k = s < 0.1 ? smooth(s / 0.1) : 1 - smooth((s - 0.1) / 0.6);
    return { x: -View.dirOf(a.actor) * 8 * k, y: 0 };
  },
  hitFx(v, t, dir, k, c) {
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 5, speed: 60, t0: t, tones: ['#465068', '#1e2129', '#c4682c'] });
  },
  glowOf(v, t, out) {
    const p = v.p, s = v.flip ? -1 : 1;
    if (!p || v.u.down) return;
    const G = rbRig(p), c = G.rod(p.rt);
    if (p.heat > 0.4) out.push({ x: v.x + s * c.x, y: v.y + c.y, r: 24 + 10 * p.heat, col: p.heat > 2.5 ? [220, 235, 255] : [255, 150, 70], a: 0.12 + 0.1 * p.heat });
    if (p.call > 0.1) out.push({ x: v.x + s * c.x, y: v.y + c.y, r: 20 + 30 * p.call, col: [200, 225, 255], a: 0.35 * p.call });
    if (p.zap > 0.3) out.push({ x: v.x + s * G.lean, y: v.y - 40, r: 70, col: [210, 230, 255], a: 0.4 * p.zap });
  },
  draw(p, st, o = {}) {
    const ch = castRamps(RBK), R = RBK.R, G = rbRig(p), ux = G.lean, y = G.hipY, t = st.t || 0;
    prBegin(-110, -170, 120, 16);
    // the frame on the back: a wooden upright, a crossbar, the rods fanned out above like a crown, a wire tip to tip
    { const f0 = { x: ux - 10, y: y + 2 }, f1 = G.f1;
      prPart(); prCap(f0, f1, 1.4, 1.4, R.wood);
      prPart(); prCap({ x: ux - 18, y: y - 18 }, { x: ux - 3, y: y - 20 }, 1.3, 1.3, R.wood);
      const n = Math.max(0, RB_FAN.length - (p.gone || 0)), T = RB_FAN.slice(0, n).map((d, i) => { const r = (d + (p.fan || 0) * (0.7 + 0.15 * i)) * D2R; return { x: f1.x + Math.cos(r) * 30, y: f1.y + Math.sin(r) * 30 }; });          // (v0.89.1, plan 43: the crown swings)
      for (const q of T) rbRod({ x: f1.x, y: f1.y + 2 }, q, R.copper, 0.75);
      for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 2.5 };
        for (let k = 0; k <= 10; k++) { const q = k / 10, x = lerp(lerp(a.x, m.x, q), lerp(m.x, b.x, q), q), yy = lerp(lerp(a.y, m.y, q), lerp(m.y, b.y, q), q); prDot({ x, y: yy }, R.copper.m); } }
      for (const q of T) { prPart(); prEll(q, 1.1, 1.1, R.copper); prDot({ x: q.x, y: q.y - 0.6 }, R.copper.h); }
      // (now and then a spark runs along the crown's wire)
      if (T.length > 1) { const ph = (t * 0.7 + 0.3) % 3; if (ph < 0.5) { const k = ph / 0.5 * (T.length - 1), i = Math.min(T.length - 2, Math.floor(k)), f = k - i; rbFree(lerp(T[i].x, T[i + 1].x, f), lerp(T[i].y, T[i + 1].y, f) + 2.5 * Math.sin(f * Math.PI), PK('#ffffff'), true); } }
      prPart(); prPoly([{ x: f1.x - 3, y: f1.y + 4 }, { x: f1.x + 3, y: f1.y + 4 }, { x: f1.x + 2.5, y: f1.y - 1 }, { x: f1.x - 2.5, y: f1.y - 1 }], R.glass, 0.4); }
    // the far arm, behind; a rod drawn from the crown in its hand; a coil of wire
    // (forward of the chest, the far arm is drawn over the body instead: pointing, spinning the rod, cracking the whip)
    const farFront = G.handL.x > ux + 5;
    const farArm = () => {
      castArm(G.sL, G.elL, G.handL, R.rubber, R.rubber, 2.6);
      prPart(); prEll(G.handL, 2.4, 2.2, R.rubber);
      if (p.lrod > 0.5) rbRod(G.lr(-12), G.lr(16), R.copper, 0.75);
      if (p.wire > 0.5) rbCoil({ x: G.handL.x, y: G.handL.y + 3 }, 2, 5, 4, R);
    };
    if (!farFront) farArm();
    // waders: rubber up to the hips
    for (const L of [G.back, G.front]) castLeg(L, R.rubber, R.rubber, { r: 2.6, boot: 0 });
    for (const L of [G.back, G.front]) prLine({ x: L.H.x + 1, y: L.H.y + 2 }, { x: L.F.x - 1, y: L.F.y - 2 }, R.rubber.h, true);
    // the coat under the smock, short; the rubber smock over the chest to the thighs
    prPart(); prPoly([{ x: ux - 8, y: y - 17 }, { x: ux + 7, y: y - 17 }, { x: ux + 9, y: y + 6 }, { x: ux - 10, y: y + 7 }], R.coat, 0.6);
    prStrokes(R.coat, Math.PI / 2, { len: 8, wid: 1, seed: 14 });
    prPart(); prPoly([{ x: ux - 2, y: y - 16 }, { x: ux + 7, y: y - 16 }, { x: ux + 9, y: y + 9 }, { x: ux + 1, y: y + 10 }, { x: ux - 3, y: y + 8 }], R.rubber, 0.6);
    prLine({ x: ux + 6, y: y - 14 }, { x: ux + 7, y: y + 6 }, R.rubber.h, true);
    prPart(); prCap({ x: ux - 9, y: y - 1 }, { x: ux + 9, y: y - 1 }, 1.3, 1.3, R.strap);
    if (!(p.wire > 0.5)) rbCoil({ x: ux - 6, y: y + 3 }, 3, 6, 5, R);
    // the hood's mantle over the shoulders
    prPart(); prPoly([{ x: ux - 10, y: y - 12 }, { x: ux - 6, y: y - 19 }, { x: ux + 6, y: y - 19 }, { x: ux + 9, y: y - 12 }, { x: ux + 3, y: y - 10 }, { x: ux - 4, y: y - 10 }], R.rubber, 0.5);
    castHead(RBK, G, RBK.head, ch, p.tip);
    // the fork rod: two prongs like a tuning fork, a glass knob at its waist; red, orange, white as it heats
    { const at = G.rod, H = rbHeatRamp(R, p.heat || 0);
      rbRod(at(-p.rb), at(p.rt - 9), H, 1);
      prPart(); prEll(at(p.rt - 10), 2, 2, R.glass); prDot(at(p.rt - 10.6, -0.8), R.glass.h);
      rbRod(at(p.rt - 8, -0.5), at(p.rt - 6, -3), H, 0.6); rbRod(at(p.rt - 8, 0.5), at(p.rt - 6, 3), H, 0.6);
      rbRod(at(p.rt - 6, -3), at(p.rt, -3), H, 0.7); rbRod(at(p.rt - 6, 3), at(p.rt, 3), H, 0.7);
      rbHeld(at(p.rt - 1), p.call, 7 + Math.floor(t * 15)); }
    // the near arm in a thick gauntlet
    { prPart(); prCap(G.sR, G.elR, 2.6, 2.4, R.coat); prPart(); prCap(G.elR, G.hand, 3, 3.2, R.rubber); prPart(); prEll(G.hand, 2.6, 2.4, R.rubber); prDot({ x: G.hand.x - 1, y: G.hand.y - 1.5 }, R.rubber.h); }
    if (farFront) farArm();
    // the strike through it: every pixel of the figure white-blue for a frame or two
    if (p.zap > 0.5) {
      const W = PK('#ffffff'), B = PK('#c4e2ff'), D = PK('#5a96e0');
      for (let i = 0; i < PR.col.length; i++) if (PR.col[i]) { const h = hash2(i, Math.floor(t * 30), 3); PR.col[i] = h < 0.55 ? W : h < 0.9 ? B : D; }
    }
    sprKeep(st, true, o.tint, '#c8dcff');
  },
};
smoothArt(ART.rodbearer, { lag: {}, hold: { lean: 0.5, drop: 0.4, tip: 1.5 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.rodbearer = { slant: 0.04, line: '#06080e', drop: '#1a2a3a', fill: ['#ffffff', '#e0f0ff', '#a8c8ff', '#4a6a88', '#101218'] };

// ---------------------------------------------------------------- a planted rod
// Stuck in the ground at a lean, quivering as it goes in; a thread of light runs up from its tip into the cloud and
// flickers. Felled: it tips over and is gone.
const RBROD_POSES = { idle: { q: 0, lean: 6, fall: 0 } };
ART.rbrod = {
  rest: 'idle', facing: 'left', poses: RBROD_POSES, mass: 0.5, ownFall: true, hitY: 18, hitX: 0, front: 2, wide: 6, tall: 38, face: { x: 0, y: -30 }, tagUp: 14,
  hurt: (h, p) => ({ q: 1 }),
  idle(p, t, id) {},
  state(v, p, t) {
    const u = v.u;
    if (!u.down) {
      if (v.rbIn !== u.rbT) { v.rbIn = u.rbT; v.rbInT = t; }
      const s = t - (v.rbInT == null ? -9 : v.rbInT);
      p.q = s < 0.7 ? Math.sin(s * 42) * 5 * (1 - s / 0.7) : 0;
      v.alpha = 1; v.rbOutT = null; p.fall = 0; v.fallT = null; v.rbSeen = true;
    } else {
      if (!v.rbSeen) { v.alpha = 0; return; }
      if (v.rbOutT == null) v.rbOutT = t;
      const k = clamp((t - v.rbOutT) / 0.55, 0, 1);
      p.fall = easeIn(k); v.alpha = k < 0.7 ? 1 : Math.round((1 - (k - 0.7) / 0.3) * 4) / 4;
      if (k >= 1) { v.rbSeen = false; v.alpha = 0; }
      v.fallT = null;
    }
  },
  draw(p, st, o = {}) {
    castRamps(RBK);
    const R = RBK.R, t = st.t || 0, a = (-90 + p.lean + p.q + p.fall * 80) * D2R, u = { x: Math.cos(a), y: Math.sin(a) };
    prBegin(-40, -60, 40, 6);
    const b = { x: 0, y: 0 }, top = { x: u.x * 34, y: u.y * 34 };
    rbRod(b, top, R.copper, 0.9);
    prPart(); prEll({ x: top.x, y: top.y }, 1.4, 1.4, R.copper); prDot({ x: top.x, y: top.y - 0.7 }, R.copper.h);
    prPart(); prEll({ x: u.x * 26, y: u.y * 26 }, 1.6, 1.6, R.glass);
    // the thread of light up into the cloud (only standing)
    if (p.fall < 0.05) for (let yy = top.y - 2; yy > -60; yy -= 1) { const k = Math.floor(t * 12); if (hash2(Math.round(yy), k, 5) < 0.55) rbFree(top.x + Math.round((hash2(Math.round(yy) >> 2, k, 6) - 0.5) * 2), yy, hash2(Math.round(yy), k, 7) < 0.3 ? PK('#ffffff') : PK('#7ab4f0'), true); }
    // (the earth heaped where it went in)
    prPart(); prNoRim(); prEll({ x: 0, y: 0.5 }, 3, 1.2, R.wood);
    sprKeep(st, true, o.tint, '#c8dcff');
  },
};
ART.rbrod.glowOf = function (v, t, out) {
  if (v.u.down || !(v.alpha > 0)) return;
  out.push({ x: v.x, y: v.y - 34, r: 22 + 4 * Math.sin(t * 9), col: [190, 220, 255], a: 0.18 });
};

// ---------------------------------------------------------------- effects
const rbPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
const rbQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
// a point on its rig (f(G, p) gives it) on the stage, at time T of its action, as it is drawn
function rbAt(a, T, f, raw) {
  const v = View.of(a.actor), dir = View.dirOf(a.actor), td = raw || !View.dispTime ? T : View.dispTime(a, T);
  const p = poseAt(actionKeys(a), RB_POSES, 'idle', td), q = f(rbRig(p), p);
  return { x: v.x + dir * q.x, y: v.y + q.y };
}
const rbTip = (G, p) => G.rod(p.rt);
const rbFinger = G => ({ x: G.handL.x + 2, y: G.handL.y });
const rbHandL = G => G.handL;
// the thrown rod in flight: a javelin's arc, its point leading
FX_KINDS.rbFlyRod = (q, e, u, dt) => {
  const k = clamp(dt / e.dur, 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - e.arc * 4 * k * (1 - k);
  const k2 = Math.min(1, k + 0.04), x2 = lerp(e.x0, e.x1, k2), y2 = lerp(e.y0, e.y1, k2) - e.arc * 4 * k2 * (1 - k2);
  const L = Math.hypot(x2 - x, y2 - y) || 1, ux = (x2 - x) / L, uy = (y2 - y) / L;
  if (k >= 1) return;
  // a faint streak behind it
  for (let i = 0; i < 16; i++) { rbQ(q, 0.5 - i * 0.03); rbPx(q, x - ux * (14 + i), y - uy * (14 + i), i < 6 ? '#d88a4a' : '#93491e'); }
  rbQ(q, 1);
  for (let i = -14; i <= 10; i++) rbPx(q, x + ux * i, y + uy * i, i > 7 ? '#ffffff' : i % 5 === 0 ? '#d88a4a' : '#93491e');
  for (let i = -14; i <= 8; i++) rbPx(q, x + ux * i - uy, y + uy * i + ux, '#55260e');
};
// the whip's wire: from its far hand out to their arm; cracked out on a curve, then taut with a little sag; a bead of
// white light runs down it before the current; slack and reeled in after
FX_KINDS.rbWire = (q, e, u, dt) => {
  const a = e.act, tv = View.of(e.tgt);
  if (!a || !tv || !View.of(a.actor)) return;
  const T = e.t0 + dt, h = rbAt(a, T, rbHandL), end = { x: tv.x - View.dirOf(a.actor) * 2, y: tv.y - 30 };
  const out = clamp((T - e.tOut) / (e.tSnap - e.tOut), 0, 1), back = clamp((T - e.tFree) / 0.35, 0, 1);
  if (T < e.tOut || back >= 1) return;
  const reach = (out < 1 ? easeOut(out) : 1) * (1 - back);
  const tx = lerp(h.x, end.x, reach), ty = lerp(h.y, end.y, reach);
  // the bend: a whip's loop on the way out, a small sag when taut, slack when let go
  const sag = out < 1 ? -18 * Math.sin(out * Math.PI) : 3 + 10 * back + (T > e.tCur && T < e.tCur + 0.15 ? Math.sin((T - e.tCur) * 120) * 2 : 0);
  const n = Math.max(8, Math.ceil(Math.hypot(tx - h.x, ty - h.y)));
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = lerp(h.x, tx, k), yy = lerp(h.y, ty, k) + sag * 4 * k * (1 - k);
    rbPx(q, x, yy, k > 0.97 && out < 1 ? '#ffffff' : i % 7 === 0 ? '#d88a4a' : '#93491e');
  }
  // wrapped round their arm
  if (out >= 1 && back < 0.3) for (let j = 0; j < 3; j++) { rbPx(q, end.x - 1, end.y - 2 + j * 2, '#d88a4a'); rbPx(q, end.x + 1, end.y - 1 + j * 2, '#93491e'); }
  // the bead: white, with a blue halo, running hand to arm in exactly e.tCur - e.tBead
  if (T >= e.tBead && T < e.tCur) {
    const k = (T - e.tBead) / (e.tCur - e.tBead), x = lerp(h.x, tx, k), yy = lerp(h.y, ty, k) + sag * 4 * k * (1 - k);
    rbQ(q, 0.5); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) rbPx(q, x + dx, yy + dy, '#5a96e0');
    rbQ(q, 1); for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) rbPx(q, x + dx, yy + dy, dx || dy ? '#c4e2ff' : '#ffffff');
  }
  // the current running the whole wire as it lands
  if (T >= e.tCur && T < e.tCur + 0.2) for (let i = 0; i <= n; i += 2) { const k = i / n; if (hash2(i, Math.floor(T * 30), 3) < 0.5) rbPx(q, lerp(h.x, tx, k) + (hash2(i, 4, Math.floor(T * 30)) - 0.5) * 3, lerp(h.y, ty, k) + sag * 4 * k * (1 - k) - 1, '#ffffff'); }
  rbQ(q, 1);
};
// the white-hot rod's trail: the sheet it sweeps over the last w seconds, white at the leading edge, cooling to orange
// and red behind
FX_KINDS.rbHotTrail = (q, e, u, dt) => {
  const a = e.act, T = e.t0 + dt;
  if (!a || !View.of(a.actor)) return;
  const N = 30, now = Math.min(View.dispTime ? View.dispTime(a, T) : T, e.t1), fade = 1 - clamp(((View.dispTime ? View.dispTime(a, T) : T) - e.t1) / 0.25, 0, 1);
  if (fade <= 0) return;
  let prev = null;
  for (let j = N; j >= 0; j--) {
    const tj = now - e.w * j / N, age = j / N;
    if (tj < e.t0) continue;
    const h = rbAt(a, tj, (G, p) => G.rod(p.rt), true), m = rbAt(a, tj, (G, p) => G.rod(p.rt * 0.35), true);
    if (prev) {
      const steps = Math.max(1, Math.ceil(Math.hypot(h.x - prev.h.x, h.y - prev.h.y)));
      for (let si = 0; si < steps; si++) {
        const f = si / steps, hx = lerp(prev.h.x, h.x, f), hy = lerp(prev.h.y, h.y, f), mx = lerp(prev.m.x, m.x, f), my = lerp(prev.m.y, m.y, f);
        const L = Math.ceil(Math.hypot(hx - mx, hy - my)), rag = 0.2 + 0.7 * age + 0.15 * hash2(j, si, e.seed);
        for (let r = 0; r <= L; r++) {
          const w = r / Math.max(1, L); if (w < rag) continue;
          const c = age < 0.15 ? RB_HOT[0] : age < 0.4 ? RB_HOT[1] : age < 0.7 ? RB_HOT[2] : RB_HOT[3];
          rbQ(q, (age < 0.4 ? 1 : age < 0.7 ? 0.75 : 0.5) * fade);
          rbPx(q, lerp(mx, hx, w), lerp(my, hy, w), c);
        }
      }
    }
    prev = { h, m };
  }
  rbQ(q, 1);
};
// a scorch where its lightning went into the ground: seams forking out from the spot in its own blues
FX_KINDS.rbScorch = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) skBranch(q, { seed: e.seed, cols: RB_SC }, e.x, e.y, i / e.n * TAU + hash2(i, e.seed, 1) * 0.7, (6 + 8 * hash2(i, e.seed, 2)) * (e.k || 1), i, dt, u, 0);
};
FX_FLOOR.add('rbScorch');
// the rod going off in its hands: a ball of white light that swells and breaks into bolts every way, then a ring
FX_KINDS.rbBlow = (q, e, u, dt) => {
  const k = clamp(dt / 0.18, 0, 1), r = 4 + 18 * easeOut(k), fade = 1 - clamp((dt - 0.12) / 0.3, 0, 1);
  if (fade <= 0) return;
  for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
    const d = Math.hypot(xx, yy) / r; if (d > 1) continue;
    if (hash2(xx + 99, yy + 99, Math.floor(dt * 30)) > fade * (1.2 - d)) continue;
    rbQ(q, fade * (d < 0.5 ? 1 : 0.75)); rbPx(q, e.x + xx, e.y + yy, d < 0.45 ? '#ffffff' : d < 0.75 ? '#c4e2ff' : '#5a96e0');
  }
  rbQ(q, 1);
};

ART.rodbearer.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const U = a.actor, live = i => !(a.done && i >= a.bi), id = a.id, fy = U.y, light = o => { if (V.lights) V.lights.push(o); }, blue = [190, 220, 255];
  const sky = T => { const p = rbAt(a, T, rbTip); return [[p.x + dir * 30 + (hash2(Math.floor(T * 10), 1, 3) - 0.5) * 40, 6, p.x, p.y - 1]]; };
  const strike = (T, big, seed) => {
    const p = rbAt(a, T, rbTip);
    Fx.kind('trBolt', { bolts: sky(T).concat(big ? [[p.x - dir * 50, 12, p.x, p.y - 1]] : []), seed, t0: T, life: 0.32, sp: 1.2, max: 3, forks: big ? 0.5 : 0.3, pal: RB_EL });
    Fx.sparks({ x: p.x, y: p.y, dx: 0, dy: -1, n: big ? 14 : 8, speed: big ? 130 : 90, life: 0.35, t0: T, tones: RB_EL.slice(2).reverse() });
    light({ x: p.x, y: p.y, r: big ? 90 : 60, col: blue, a: big ? 0.6 : 0.45, t0: T, life: 0.2 });
    V.shake = { t0: T, amp: big ? 3 : 1.5, dir: 0, down: true, len: 0.16 };
    Sfx.play(big ? 'trCrack' : 'trZap', T - t);
  };
  // Call Down: the hum rising as the bolt gathers; the strike into the rod top at the moment the main blow lands
  if (id === 'rbCall') {
    if (due('hum', a.t0 + 0.4)) Sfx.play('rbHum', a.t0 + 0.4 - t, { dur: 1.2 });
    if (a.blows[0] && due('st', a.blows[0].L - 0.05)) strike(a.blows[0].L - 0.05, true, 11);
  }
  // Plant: the clink of the rod drawn; the throw; it lands upright beside them, quivering, in a burst of earth
  if (id === 'rbPlant' && a.rbPlant) {
    if (due('draw', a.t0 + 0.5)) Sfx.play('rbClink', a.t0 + 0.5 - t);
    for (let i = 0; i < 3; i++) if (due('spin' + i, a.t0 + 0.72 + i * 0.11)) Sfx.play('rbWhirr', a.t0 + 0.72 + i * 0.11 - t, { k: i / 2 });
    const T0 = a.t0 + 1.36, T1 = a.rbPlant.at, h = a.rbPlant.h, hv = h && V.of(h);
    if (hv && due('throw', T0)) {
      const p = rbAt(a, T0, rbHandL), x1 = hv.x - dir * 17;
      Fx.kind('rbFlyRod', { x0: p.x, y0: p.y, x1, y1: h.y + 2 - 34, arc: 26, dur: T1 - T0, t0: T0, life: T1 - T0 + 0.05 });
      Sfx.play('rbThrow', T0 - t);
    }
    if (hv && due('land', T1)) {
      const x = hv.x - dir * 17;
      Fx.dust({ x, y: h.y + 2, dir: -dir, n: 5, t0: T1 }); Fx.dust({ x, y: h.y + 2, dir, n: 3, t0: T1 });
      Fx.sparks({ x, y: h.y - 30, dx: 0, dy: -1, n: 6, speed: 70, life: 0.3, t0: T1, tones: ['#ffffff', '#c4e2ff', '#5a96e0'] });
      Fx.kind('trBolt', { bolts: [[x + 10, 4, x, h.y - 32]], seed: 21, t0: T1 + 0.05, life: 0.2, sp: 1.6, max: 2, thin: true, pal: RB_EL });
      Fx.kind('rbScorch', { x, y: h.y + 2, n: 4, k: 0.7, seed: 22, t0: T1, life: 0.9 });
      light({ x, y: h.y - 30, r: 40, col: blue, a: 0.35, t0: T1, life: 0.25 });
      V.shake = { t0: T1, amp: 1.2, dir: 0, down: true, len: 0.1 };
      Sfx.play('rbStick', T1 - t);
    }
  }
  // Wire Whip: unspooled (the whir), the crack, the bead running, the current
  if (id === 'rbWhip' && a.blows.length >= 2) {
    const L0 = a.blows[0].L, L1 = a.blows[1].L, tgt = a.blows[0].tgt || a.target;
    if (due('spool', a.t0 + 0.6)) Sfx.play('rbUnspool', a.t0 + 0.6 - t);
    if (due('wire', L0 - 0.12)) Fx.kind('rbWire', { act: a, tgt, tOut: L0 - 0.12, tSnap: L0, tBead: L1 - 0.5, tCur: L1, tFree: L1 + 0.42, t0: L0 - 0.12, life: L1 - L0 + 0.95 });
    if (due('bead', L1 - 0.5)) Sfx.play('rbHum', L1 - 0.5 - t, { dur: 0.5, hi: true });
  }
  // Ground Fault: the stab into the ground (a burst at the rod's tip)
  if (id === 'rbFault' && due('stab', a.t0 + 1.12)) {
    const T = a.t0 + 1.12, p = rbAt(a, T, rbTip);
    Fx.kind('rbScorch', { x: p.x, y: fy + 1, n: 7, k: 1.2, seed: 31, t0: T, life: 1.6 });
    Fx.ring({ x: p.x, y: fy + 1, r0: 3, r1: 26, ry: 0.3, t0: T, life: 0.3, tones: ['#ffffff', '#5a96e0', '#0c1830'] });
    Fx.dust({ x: p.x, y: fy, dir: -1, n: 4, t0: T }); Fx.dust({ x: p.x, y: fy, dir: 1, n: 4, t0: T });
    Fx.sparks({ x: p.x, y: fy - 2, dx: 0, dy: -1, n: 10, speed: 100, life: 0.35, t0: T, tones: ['#ffffff', '#c4e2ff', '#5a96e0'] });
    light({ x: p.x, y: fy - 6, r: 50, col: blue, a: 0.45, t0: T, life: 0.25 });
    V.shake = { t0: T, amp: 2, dir: 0, down: true, len: 0.14 };
    Sfx.play('rbStab', T - t);
  }
  // Overload: the hum, and three strikes into the rod, each bigger; then it glows (glowOf) until it swings
  if (id === 'rbCharge') {
    if (due('hum', a.t0 + 0.4)) Sfx.play('rbHum', a.t0 + 0.4 - t, { dur: 2.4 });
    [1.0, 1.6, 2.2].forEach((s, i) => { if (due('ov' + i, a.t0 + s - 0.04)) { strike(a.t0 + s - 0.04, i === 2, 40 + i); if (i === 2) Sfx.play('rbSizzle', a.t0 + s - t); } });
  }
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L, d = b.def;
    if (!tv) return;
    const hitAt = (yy, n) => { Fx.sparks({ x: tv.x, y: tv.y - yy, dx: dir, dy: -0.4, n, speed: 100, life: 0.3, t0: L, tones: ['#ffffff', '#c4e2ff', '#5a96e0'] }); light({ x: tv.x, y: tv.y - yy, r: 40, col: blue, a: 0.4, t0: L, life: 0.18 }); };
    // Call Down: out of its finger into them
    if (d.rbBolt && due('cb' + i, L)) {
      const p = rbAt(a, L, rbFinger);
      Fx.kind('trBolt', { bolts: [[p.x, p.y, tv.x, tv.y - 24], [p.x, p.y, tv.x - dir * 4, tv.y - 36]], seed: 50 + i, t0: L, life: 0.3, sp: 1.2, max: 3, forks: 0.35, pal: RB_EL });
      hitAt(24, 10); Fx.star({ x: tv.x, y: tv.y - 24, t0: L, size: 6 });
      Fx.kind('rbScorch', { x: tv.x, y: tv.y + 1, n: 5, k: 0.9, seed: 52, t0: L, life: 1 });
    }
    // a fork off a planted rod, crawling along the ground to the one beside it, and up them
    if (d.rbFork != null && b.rod && due('fk' + i, L - 0.32)) {
      const rv = V.of(b.rod), T = L - 0.32;
      if (rv) {
        Fx.kind('trBolt', { bolts: [[rv.x + 4, 4, rv.x, b.rod.y - 34]], seed: 60 + i, t0: T, life: 0.22, sp: 1.5, max: 3, pal: RB_EL });
        Fx.kind('trCrawl', { x0: rv.x, x1: tv.x, y: tv.y + 1, dur: 0.32, seed: 62 + i, t0: T, life: 0.55, pal: RB_EL });
        light({ x: rv.x, y: b.rod.y - 30, r: 46, col: blue, a: 0.45, t0: T, life: 0.25 });
        Sfx.play('trZap', T - t);
      }
    }
    if (d.rbFork != null && due('fh' + i, L)) hitAt(14, 6);
    // Wire Whip: the crack at their arm; the current going in
    if (d.rbLash && due('wl' + i, L)) { Fx.sparks({ x: tv.x, y: tv.y - 30, dx: -dir, dy: -0.3, n: 5, speed: 70, life: 0.25, t0: L, tones: ['#ffffff', '#d88a4a', '#55260e'] }); V.shake = { t0: L, amp: 1, dir, len: 0.08 }; Sfx.play('rbCrack', L - t); }
    if (d.rbCurrent && due('wc' + i, L)) {
      Fx.kind('trBolt', { bolts: [[tv.x, tv.y - 30, tv.x - 6, tv.y - 6], [tv.x, tv.y - 30, tv.x + 5, tv.y - 46]], seed: 70 + i, t0: L, life: 0.28, sp: 1.4, max: 3, forks: 0.4, thin: true, pal: RB_EL });
      hitAt(30, 8); Sfx.play('trZap', L - t);
    }
    // Ground Fault: a crack crawls out under them (slow), and bursts up
    if (d.rbCrack != null) {
      const p0 = rbAt(a, a.t0 + 1.2, rbTip), T = L - 0.55;
      if (due('gc' + i, T)) { Fx.kind('trCrawl', { x0: p0.x, x1: tv.x, y: tv.y + 1, dur: 0.55, seed: 80 + i, t0: T, life: 0.8, pal: RB_EL, big: true }); Sfx.play('rbCrackle', T - t); }
      if (due('gb' + i, L)) {
        Fx.kind('trBolt', { bolts: [[tv.x, tv.y + 1, tv.x + 3, tv.y - 46], [tv.x - 6, tv.y + 1, tv.x - 8, tv.y - 30]], seed: 84 + i, t0: L, life: 0.3, sp: 1.2, max: 3, forks: 0.4, floorY: tv.y + 1, pal: RB_EL });
        Fx.kind('rbScorch', { x: tv.x, y: tv.y + 1, n: 6, k: 1, seed: 86 + i, t0: L, life: 1.1 });
        Fx.dust({ x: tv.x, y: tv.y, dir: -1, n: 3, t0: L }); Fx.dust({ x: tv.x, y: tv.y, dir: 1, n: 3, t0: L });
        hitAt(20, 8); V.shake = { t0: L, amp: 1.6, dir: 0, down: true, len: 0.12 }; Sfx.play('trCrack', L - t);
      }
    }
    // the swing: the white-hot rod's sweep, and the crack of it landing
    if (d.rbBat) {
      if (due('sw' + i, L - 0.36)) { Fx.kind('rbHotTrail', { act: a, t0: L - 0.36, t1: L + 0.4, w: 0.16, seed: 90, life: 1.0 }); Sfx.play('rbSwoosh', L - 0.14 - t); }
      if (due('sh' + i, L)) {
        Fx.star({ x: tv.x, y: tv.y - 30, t0: L, size: 9 });
        Fx.kind('trBolt', { bolts: [[tv.x, tv.y - 30, tv.x + dir * 40, tv.y - 50], [tv.x, tv.y - 30, tv.x + dir * 34, tv.y - 8], [tv.x, tv.y - 30, tv.x - dir * 10, tv.y - 60]], seed: 92, t0: L, life: 0.32, sp: 1.1, max: 3, forks: 0.5, pal: RB_EL });
        Fx.sparks({ x: tv.x, y: tv.y - 30, dx: dir, dy: -0.3, n: 18, speed: 150, life: 0.45, t0: L, tones: RB_HOT });
        Fx.ring({ x: tv.x, y: tv.y - 30, r0: 4, r1: 30, ry: 0.85, t0: L, life: 0.28, tones: ['#ffffff', '#ffa848', '#6a2206'] });
        light({ x: tv.x, y: tv.y - 30, r: 90, col: [255, 230, 200], a: 0.6, t0: L, life: 0.22 });
        V.shake = { t0: L, amp: 4, dir, len: 0.2 };
        Sfx.play('rbBat', L - t);
      }
    }
  });
};

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  rbStep(S, t) { S.thump(t, { f0: 110, f1: 60, dur: 0.08, gain: 0.07 }); S.noise(t, 0.06, { filter: 'bandpass', f0: 500, f1: 300, q: 1.2, gain: 0.03 }); },
  // a rising hum (o.dur long; o.hi: higher, for the bead on the wire)
  rbHum(S, t, o = {}) {
    const d = o.dur || 1, f = o.hi ? 220 : 70;
    S.tone(t, d, { type: 'sawtooth', f0: f, f1: f * 3.2, gain: 0.035, attack: d * 0.6 });
    S.tone(t, d, { type: 'sine', f0: f * 2, f1: f * 6, gain: 0.03, attack: d * 0.7 });
    S.noise(t + d * 0.5, d * 0.5, { filter: 'highpass', f0: 4000, f1: 7000, gain: 0.02, attack: d * 0.4 });
  },
  rbClink(S, t) { S.ring(t, { f: 2400, dur: 0.25, gain: 0.05 }); S.ring(t + 0.06, { f: 2900, dur: 0.2, gain: 0.04 }); },
  rbWhirr(S, t, o = {}) { S.swish(t, { dur: 0.1, f0: 500 + 300 * (o.k || 0), fp: 1400, f1: 800, q: 2, gain: 0.04, peak: 0.5 }); },
  rbThrow(S, t) { S.swish(t, { dur: 0.28, f0: 300, fp: 1300, f1: 500, q: 1.4, gain: 0.1, peak: 0.3 }); },
  rbStick(S, t) { S.thump(t, { f0: 140, f1: 60, dur: 0.14, gain: 0.18 }); S.ring(t, { f: 1700, dur: 0.5, gain: 0.05, bend: 0.98 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 1200, f1: 300, gain: 0.05 }); },
  // wire unspooling: a fast ratchet
  rbUnspool(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.035, { dur: 0.015, f: 3000 + i * 120, q: 4, gain: 0.035 }); },
  rbCrack(S, t) { S.burst(t, { dur: 0.03, f: 4200, q: 1.5, gain: 0.16 }); S.noise(t, 0.08, { filter: 'highpass', f0: 3000, f1: 1500, gain: 0.06 }); },
  rbStab(S, t) { S.thump(t, { f0: 120, f1: 45, dur: 0.2, gain: 0.22 }); S.burst(t, { dur: 0.05, f: 1600, q: 2, gain: 0.1 }); S.noise(t, 0.3, { filter: 'highpass', f0: 3500, f1: 2000, gain: 0.05 }); },
  rbCrackle(S, t) { for (let i = 0; i < 10; i++) S.burst(t + i * 0.05 + Math.random() * 0.02, { dur: 0.012, f: 2500 + Math.random() * 3000, q: 3, gain: 0.04 }); },
  rbSizzle(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 5000, f1: 3000, gain: 0.05, attack: 0.05 }); },
  rbSwoosh(S, t) { S.swish(t, { dur: 0.3, f0: 180, fp: 700, f1: 260, q: 1, gain: 0.14, peak: 0.45 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 2500, f1: 900, q: 0.8, gain: 0.06, attack: 0.05 }); },
  rbBat(S, t) { S.thump(t, { f0: 160, f1: 55, dur: 0.26, gain: 0.32 }); S.burst(t, { dur: 0.06, f: 3000, q: 1.5, gain: 0.18 }); S.noise(t + 0.02, 0.4, { filter: 'highpass', f0: 3000, f1: 1200, gain: 0.08 }); },
  rbBoom(S, t) { S.thump(t, { f0: 90, f1: 35, dur: 0.5, gain: 0.35 }); S.noise(t, 0.8, { filter: 'lowpass', f0: 3000, f1: 300, gain: 0.2, attack: 0.005 }); S.burst(t, { dur: 0.08, f: 5000, q: 1, gain: 0.2 }); },
  rbFell(S, t) { S.ring(t, { f: 1500, dur: 0.35, gain: 0.05, bend: 0.95 }); S.thump(t + 0.25, { f0: 160, f1: 80, dur: 0.08, gain: 0.08 }); },
});

// the rod felled, and the rod going off in its hands
if (typeof View !== 'undefined') {
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'rbFelled' && e.unit) {
      const v = this.of(e.unit);
      if (v) { Fx.sparks({ x: v.x, y: e.unit.y - 30, dx: 0, dy: -1, n: 6, speed: 60, life: 0.3, t0: e.t, tones: ['#ffffff', '#d88a4a', '#55260e'] }); Sfx.play('rbFell', 0); }
    }
    if (e.type === 'rbBlowup' && e.unit) {
      const v = this.of(e.unit);
      if (v) {
        const T = e.t, dir = View.dirOf(e.unit), x = v.x + dir * 16, y = e.unit.y - 50;
        Fx.kind('rbBlow', { x, y, t0: T, life: 0.5 });
        Fx.kind('trBolt', { bolts: [0, 1, 2, 3, 4, 5].map(i => { const an = i / 6 * TAU + 0.4; return [x, y, x + Math.cos(an) * 46, y + Math.sin(an) * 34]; }), seed: 97, t0: T, life: 0.35, sp: 1, max: 3, forks: 0.5, pal: RB_EL });
        Fx.sparks({ x, y, dx: 0, dy: -1, n: 24, speed: 160, life: 0.5, t0: T, tones: RB_HOT });
        Fx.ring({ x, y, r0: 6, r1: 44, ry: 0.9, t0: T, life: 0.32, tones: ['#ffffff', '#c4e2ff', '#24508a'] });
        Fx.kind('rbScorch', { x: v.x, y: e.unit.y + 1, n: 8, k: 1.4, seed: 98, t0: T, life: 1.4 });
        this.lights.push({ x, y, r: 140, col: [230, 240, 255], a: 0.8, t0: T, life: 0.3 });
        this.shake = { t0: T, amp: 5, dir: 0, len: 0.3 };
        Sfx.play('rbBoom', 0);
        this.num(e.unit, null, 0, 'OVERLOADED', 'slow', T + 0.15);
      }
    }
    return r;
  };
}

// ---------------------------------------------------------------- (v0.89.1, plan 43) THE ROD BEARER'S RENEWAL
// Its signature: where its lightning goes in, it leaves a fern burnt into the ground, the shape real lightning leaves;
// its fork rod rings like a tuning fork, in pairs of arcs either side of it; and the copper it works with runs and drips.
// The body: it used to stand like a post while one arm worked. Now it gets under the rod, leans on it, is driven down
// by each strike and thrown back by its own bolt, and the crown on its back swings after it.
if (A1FX.on) {
  const CU = ['#5a2a10', '#93491e', '#c4682c', '#f0b070'], CUHOT = ['#c85a16', '#ffa848', '#ffe2a0', '#ffffff'], P = RB_POSES, set = (n, o) => Object.assign(P[n], o), add = (n, from, o) => { P[n] = Object.assign({}, P[from], o); };
  // ---- the body
  set('walk1', { lean: 6, tip: 3 }); set('walk2', { lean: 6, tip: 3 });
  set('cdLift', { lean: 5, drop: 7, tip: 8, ff: 11, fb: -9, rHy: -36, rHx: 12 });          // (gets down under it)
  set('cdHigh', { lean: -7, drop: 0, tip: -15, rHy: -54, rHx: 10, ff: 8, fb: -10 });          // (and heaves it up, stretched)
  set('cdAim', { lean: 7, drop: 4, tip: 3, ff: 16, fb: -12, rHx: 8, rHy: -51, lHx: 33, lHy: -41 });
  set('cdZap', { lean: -5, drop: 7, tip: -12, ff: 17, fb: -14, rHx: 4, rHy: -47, lHx: 27, lHy: -45 });          // (it goes through the whole body)
  set('cdZapF', { lean: 9, drop: 8, tip: 12, ff: 17, fb: -13, rHx: 13, rHy: -41, lHx: 27, lHy: -32 });
  set('cdDown', { lean: 4, drop: 4, tip: 8, ff: 12, fb: -9 });
  set('plReach', { lean: -5, drop: 3, tip: -12, lHx: -12, lHy: -54, ff: 11, fb: -8 });
  set('plDraw', { lean: 3, drop: 0, tip: 2, lHx: 1, lHy: -64, ff: 11, fb: -8 });
  set('plSpin1', { lean: 5, drop: 3, tip: 4, lHx: 13, lHy: -50, ff: 12, fb: -8 }); set('plSpin2', { lean: 2, drop: 5, tip: 2, lHx: 11, lHy: -46, ff: 13, fb: -9 }); set('plSpin3', { lean: -4, drop: 4, tip: -2, lHx: 3, lHy: -50, ff: 14, fb: -11 });
  set('plCock', { lean: -12, drop: 8, tip: -8, lHx: -22, lHy: -50, la: 158, ff: 17, fb: -13, rHx: 15, rHy: -40, ra: -72, rb: 28 });
  set('plThrow', { lean: 11, drop: 4, tip: 4, lHx: 28, lHy: -50, ff: 19, fb: -13, rHx: 6, rHy: -36, ra: -96 });
  set('plFollow', { lean: 16, drop: 8, tip: 14, lHx: 27, lHy: -20, ff: 20, fb: -15, rHx: 4, rHy: -30, ra: -108 });
  add('plSettle', 'idle', { lean: 4, drop: 4, tip: 4, lHx: 8, lHy: -24, ff: 14, fb: -9, rHy: -33 });
  set('wwUnspool', { lean: 5, drop: 4, tip: 14, ff: 11, fb: -8, lHx: 4, lHy: -24 });
  set('wwCock', { lean: -12, drop: 6, tip: -6, lHx: -22, lHy: -50, ff: 16, fb: -12 });
  set('wwCrack', { lean: 5, drop: 2, lHx: 8, lHy: -62, ff: 17, fb: -12 });
  set('wwSnap', { lean: 14, drop: 7, tip: 8, lHx: 32, lHy: -34, ff: 19, fb: -14 });
  set('wwTaut', { lean: -3, drop: 5, tip: -2, lHx: 18, lHy: -36, ff: 18, fb: -13 });
  set('wwBrace', { lean: -9, drop: 8, lHx: 12, lHy: -34, rHx: 10, rHy: -40, ff: 18, fb: -14 });
  set('wwJolt', { lean: -5, drop: 10, tip: -10, lHx: 13, lHy: -36, rHx: 12, rHy: -39, ff: 18, fb: -14 });
  set('wwYank', { lean: -15, drop: 9, tip: -4, lHx: -9, lHy: -32, ff: 15, fb: -17 });
  set('wwReel', { lean: 3, drop: 2, tip: 8 });
  set('gfLift', { lean: 4, drop: 6, tip: 6 }); set('gfHigh', { lean: -9, drop: 0, tip: -16 }); set('gfBowB', { lean: 4, drop: 7, tip: 6, rHy: -26, lHy: -29 });
  set('ovUp', { lean: -5, tip: -16, ff: 11, fb: -11 });
  add('ovDip', 'ovUp', { rHx: 10, rHy: -36, lHx: 12, lHy: -40, ra: -80, lean: 7, drop: 9, tip: 10, ff: 13, fb: -11 });
  set('ovJolt1', { lean: 3, drop: 9, tip: 4, rHy: -58, lHy: -62, ff: 14, fb: -13 }); set('ovShake1', { lean: -7, drop: 1, tip: -14, ff: 14, fb: -13 });
  set('ovJolt2', { lean: -11, drop: 12, tip: -18, rHy: -54, lHy: -58, rHx: -11, ff: 16, fb: -15 }); set('ovShake2', { lean: 1, drop: 3, tip: -6, ff: 16, fb: -15 });
  set('ovJolt3', { lean: 6, drop: 16, tip: 12, rHy: -49, lHy: -53, rHx: -4, ff: 18, fb: -17 }); set('ovShake3', { lean: -6, drop: 6, tip: -16, ff: 18, fb: -17 });
  add('ovPull', 'rbHot', { lean: 13, drop: 10, tip: 12, rHx: 17, rHy: -28, lHx: 14, lHy: -27, ra: -26, ff: 18, fb: -13 });          // (too hot to hold up: it comes down with its whole weight)
  set('rbHot', { lean: 5, drop: 4, ff: 12, fb: -10 });
  set('swRun', { lean: 10, drop: 3 }); set('swWind', { lean: -13, drop: 8, tip: -2, ff: 16, fb: -13, rHx: -14, lHx: -12 }); set('swTurn', { lean: 3, drop: 7, ff: 18, fb: -13 });
  set('swHit', { lean: 15, drop: 8, tip: 8, rHx: 23, lHx: 21, ff: 21, fb: -15 }); set('swThrough', { lean: 12, drop: 7, ff: 21, fb: -15 }); set('swRound', { lean: -8, drop: 5, tip: -6, ff: 17, fb: -13 });
  const key = (id, k) => { const L = MOVES[id].lead, i = L.findIndex(q => q[0] > k[0]); L.splice(i < 0 ? L.length : i, 0, k); };
  key('rbPlant', [1.7, 'plSettle', 0.24, 'out']); key('rbCharge', [0.22, 'ovDip', 0.22, 'out']); key('rbCharge', [2.78, 'ovPull', 0.22, 'in']);
  smoothArt(ART.rodbearer, { lag: {}, hold: { lean: 0.5, drop: 0.4, tip: 1.5 } });
  // the crown swings after the body; and it shakes with what it holds
  const st43 = ART.rodbearer.state;
  ART.rodbearer.state = function (v, p, t, a) {
    st43.call(this, v, p, t, a);
    const s = v.rbFan = v.rbFan || { f: 0, w: 0, x: v.x, l: p.lean, d: p.drop, t }, dt = clamp(t - s.t, 0, 0.05), sg = v.flip ? -1 : 1;
    if (dt > 0) { s.w += ((v.x - s.x) * sg + (p.lean - s.l) - (p.drop - s.d) * 0.5) * -14; s.x = v.x; s.l = p.lean; s.d = p.drop; s.t = t; for (let i = 0; i < 3; i++) { s.w += (-s.f * 240 - s.w * 10) * dt / 3; s.f += s.w * dt / 3; } s.f = clamp(s.f, -16, 16); }
    p.fan = s.f;
    if (a && a.actor === v.u && (a.id === 'rbCharge' || a.id === 'rbCall')) { const k = a.id === 'rbCharge' ? 0.3 + p.heat * 0.5 : p.call * 0.6, q = Math.floor(t * 24); if (k > 0.2) { p.rHx += (hash2(q, 1, 3) - 0.5) * 2 * k; p.lHx += (hash2(q, 2, 3) - 0.5) * 2 * k; p.lean += (hash2(q, 3, 3) - 0.5) * 1.4 * k; p.fan += (hash2(q, 4, 3) - 0.5) * 5 * k; } }
  };
  const gl43 = ART.rodbearer.glowOf;
  ART.rodbearer.glowOf = function (v, t, out) { const n = out.length, a = View.F && View.F.act; gl43.call(this, v, t, out); if (a && a.actor === v.u && a.id === 'rbSwing') for (let i = n; i < out.length; i++) { out[i].a *= 0.4; out[i].r *= 0.75; } };          // (the hot rod is right on top of them as it lands)
  // ---- the effects
  // the fern: stems curling out from the spot, fronds off both sides of each, white hot at the growing end, then blue,
  // then only burnt ground
  FX_KINDS.rbFern = (q, e, u, dt) => {
    const go = easeOut(clamp(dt / (e.grow || 0.16), 0, 1)), old = clamp((dt - 0.2) / (e.life - 0.2), 0, 1), n = e.n || 5, R = e.r || 24, C = old < 0.05 ? [RB_SC[4], RB_SC[5]] : old < 0.2 ? [RB_SC[3], RB_SC[4]] : old < 0.38 ? [RB_SC[2], RB_SC[3]] : old < 0.6 ? [RB_SC[1], RB_SC[1]] : [RB_SC[0], RB_SC[0]];
    q.globalAlpha = old > 0.8 ? (1 - old) / 0.2 * 0.75 : old > 0.5 ? 0.75 : 1;
    const stem = (x, y, an, len, w, bend, d, sd) => {
      const m = Math.max(2, Math.round(len / (d > 1 ? 4.5 : 2.5))); let px = x, py = y, a = an;
      for (let i = 0; i < m; i++) {
        const k = i / m; a += bend / m + (hash2(i, sd, 3) - 0.5) * 0.35; const nx = px + Math.cos(a) * len / m, ny = py + Math.sin(a) * len / m * 0.5, gone = old > 0.3 && hash2(i, sd, 9) < (old - 0.3) * 0.7; if (!gone) A1FX.ln(q, px, py, nx, ny, w > 1.4 ? C[1] : C[0], q.globalAlpha, w > 1.4 && k < 0.5 ? 2 : 1);
        if (d > 0 && i > 0) for (const s of [-1, 1]) if ((i + (s > 0 ? 1 : 0)) % 2 && hash2(i, sd, 5 + s) < 0.9) stem(nx, ny, a + s * 0.9, len * (d > 1 ? 0.5 : 0.34) * (1 - k * 0.75), 1, s * -0.5, d - 1, sd * 7 + i * 3 + s + 2);
        px = nx; py = ny;
      }
    };
    for (let i = 0; i < n; i++) stem(e.x, e.y, (i + hash2(i, e.seed, 1) * 0.7) / n * TAU, R * (0.65 + 0.5 * hash2(i, e.seed, 2)) * go, 2, (hash2(i, e.seed, 4) - 0.5) * 1.6, 2, i * 13 + (e.seed || 1));
    q.globalAlpha = 1;
  };
  FX_FLOOR.add('rbFern');
  // the note: pairs of arcs either side of the fork; drawn in as it gathers (e.inn), thrown out as it rings
  FX_KINDS.rbNote = (q, e, u, dt) => {
    const p = e.v ? (() => { const G = rbRig(e.v.p), c = G.rod(e.v.p.rt - 2), s = e.v.flip ? -1 : 1; return { x: e.v.x + s * c.x, y: e.v.y + (e.v.lift || 0) + c.y }; })() : e, per = e.per || 0.3, n = e.inn ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const k = e.inn ? ((dt / per + i / n) % 1) : clamp((dt - i * 0.07) / (e.life - i * 0.07), 0, 1); if (k <= 0 || k >= 1) continue; const r = e.inn ? lerp(e.r, 10, easeOut(k)) : lerp(5, e.r * (1 - i * 0.2), easeOut(k)), w = e.inn ? 1 + k * 1.4 : 2.6 * (1 - k) + 0.6, ap = 0.75 * (e.inn ? 0.5 + 0.5 * k : 1 - k * 0.5);
      for (const s of [-1, 1]) for (let j = 0; j < 8; j++) { const a = -ap + 2 * ap * j / 8, b = a + 2 * ap / 8, f = 1 - Math.abs((j - 3.5) / 4) * 0.7; A1FX.ln(q, p.x + s * Math.cos(a) * r, p.y + Math.sin(a) * r, p.x + s * Math.cos(b) * r, p.y + Math.sin(b) * r, (e.inn ? k > 0.6 : k < 0.35) ? '#ffffff' : k < 0.65 ? RB_EL[3] : RB_EL[2], 1, Math.max(1, w * f)); }
    }
  };
  // copper running: drops off the rod that fall, splash flat and cool where they lie
  FX_KINDS.rbDrops = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) {
      const z = j => hash2(i, j, e.seed), s = dt - z(1) * (e.over || 0); if (s < 0) continue; const vx = ((e.dir || 0) * (0.5 + z(2)) + (z(3) - 0.5) * 1.3) * e.sp, vy = -(0.3 + z(4)) * e.sp * 0.9, g = 420, fy = e.fy + (z(5) - 0.5) * 7, tl = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(1, fy - e.y))) / g, c = k => k < 0.12 ? CUHOT[3] : k < 0.3 ? CUHOT[2] : k < 0.55 ? CUHOT[1] : k < 0.8 ? CUHOT[0] : CU[0];
      if (s < tl) { const x = e.x + vx * s, y = e.y + vy * s + g * s * s / 2, v2 = vy + g * s, l = Math.hypot(vx, v2), L = clamp(l * 0.022, 1.5, 6); A1FX.ln(q, x, y, x - vx / l * L, y - v2 / l * L, c(0.3 + s / tl * 0.3), 1, 1.8); A1FX.ln(q, x, y, x - vx / l, y - v2 / l, c(s / tl * 0.3), 1, 2); }
      else { const o = (s - tl) / Math.max(0.1, e.life - tl - z(1) * (e.over || 0)); if (o >= 1) continue; const x = e.x + vx * tl, w = 1.5 + 2 * z(6); q.fillStyle = c(0.3 + o); q.fillRect(Math.round(x - w), Math.round(fy), Math.round(w * 2), 1); if (o < 0.5) { q.fillStyle = c(o * 0.8); q.fillRect(Math.round(x - w / 2), Math.round(fy), Math.round(w), 1); } }
    }
  };
  // the current left in them: short arcs hopping over the body, fewer and fewer
  FX_KINDS.rbCling = (q, e, u, dt) => {
    const fr = Math.floor(dt / 0.05); for (let i = 0; i < 4; i++) { if (hash2(i, fr, e.seed) < 0.25 + u * 0.7) continue; const z = j => hash2(i * 7 + j, fr, e.seed + 1); let x = e.v.x + (z(1) - 0.5) * 22, y = e.v.y - 6 - z(2) * 36, a = z(3) * TAU; for (let j = 0; j < 4; j++) { const nx = x + Math.cos(a) * 5, ny = y + Math.sin(a) * 5; A1FX.ln(q, x, y, nx, ny, RB_EL[2], 1, 2); A1FX.ln(q, x, y, nx, ny, '#ffffff', 1, 1); a += (z(4 + j) - 0.5) * 2.6; x = nx; y = ny; } }
  };
  // the wire: copper, twisted, thick enough to see; thrown out with a loop running down it, then taut and singing
  FX_KINDS.rbWire = (q, e, u, dt) => {
    const a = e.act, tv = View.of(e.tgt), av = a && View.of(a.actor); if (!av || !tv || !av.p) return;
    const T = e.t0 + dt, G = rbRig(av.p), d = View.dirOf(a.actor), h = { x: av.x + d * G.handL.x, y: av.y + G.handL.y }, end = { x: tv.x - d * 2, y: tv.y - 30 }, out = clamp((T - e.tOut) / (e.tSnap - e.tOut), 0, 1), back = clamp((T - e.tFree) / 0.35, 0, 1); if (T < e.tOut || back >= 1) return;
    const reach = easeOut(out) * (1 - back), tx = lerp(h.x, end.x, reach), ty = lerp(h.y, end.y, reach) + back * back * 24, hum = T > e.tSnap && T < e.tFree ? Math.sin(T * 95) * (T > e.tCur ? 2.2 : 1.2) : 0, N = 36, Q = [];
    for (let i = 0; i <= N; i++) { const k = i / N, b = 4 * k * (1 - k), lp = out < 1 ? Math.exp(-Math.pow((k - out) / 0.2, 2)) * -22 * (1 - out * 0.6) : 0; Q.push([lerp(h.x, tx, k), lerp(h.y, ty, k) + (2 + 12 * back) * b + hum * Math.sin(k * Math.PI * 3) + lp + back * Math.sin(k * 9 - T * 22) * 5 * k]); }
    const taut = T > e.tCur && T < e.tCur + 0.22;
    for (let i = 0; i < N; i++) A1FX.ln(q, Q[i][0], Q[i][1], Q[i + 1][0], Q[i + 1][1], taut ? RB_EL[1] : CU[0], 1, taut ? 4 : 2.6);
    for (let i = 0; i < N; i++) A1FX.ln(q, Q[i][0], Q[i][1] - 0.4, Q[i + 1][0], Q[i + 1][1] - 0.4, taut ? (i % 2 ? '#ffffff' : RB_EL[3]) : i % 3 === Math.floor(T * 20) % 3 ? CU[3] : CU[2], 1, 1);
    if (out >= 1 && back < 0.25) for (let j = 0; j < 3; j++) { A1FX.ln(q, end.x - 3, end.y - 2 + j * 3, end.x + 3, end.y - 4 + j * 3, CU[0], 1, 2); A1FX.ln(q, end.x - 2, end.y - 3 + j * 3, end.x + 2, end.y - 4 + j * 3, CU[2 + j % 2], 1, 1); }
    if (T >= e.tBead && T < e.tCur) {          // (the bead: the tell, exactly as long as before)
      const k = (T - e.tBead) / (e.tCur - e.tBead), at = f => { const s = clamp(f, 0, 1) * N, i = Math.min(N - 1, Math.floor(s)); return [lerp(Q[i][0], Q[i + 1][0], s - i), lerp(Q[i][1], Q[i + 1][1], s - i)]; }, b = at(k), fr = Math.floor(T / 0.045);
      for (let j = 0; j < 8; j++) { const p = at(k - j * 0.018), o = at(k - j * 0.018 - 0.018); A1FX.ln(q, p[0], p[1], o[0], o[1], j < 2 ? '#ffffff' : j < 5 ? RB_EL[3] : RB_EL[2], 1, 4 - j * 0.4); }
      for (const [r, c] of [[4.4, RB_EL[1]], [3.4, RB_EL[2]], [2.4, RB_EL[3]], [1.6, '#ffffff']]) { q.fillStyle = c; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y <= r * r) q.fillRect(Math.round(b[0]) + x, Math.round(b[1]) + y, 1, 1); }
      for (let i = 0; i < 3; i++) { const an = hash2(i, fr, 4) * TAU; let x = b[0] + Math.cos(an) * 3, y = b[1] + Math.sin(an) * 3; for (let j = 0; j < 2; j++) { const nx = x + Math.cos(an + (hash2(i, fr, j) - 0.5) * 2) * 4, ny = y + Math.sin(an + (hash2(i, fr, j + 4) - 0.5) * 2) * 4; A1FX.ln(q, x, y, nx, ny, RB_EL[3], 1, 1); x = nx; y = ny; } }
    }
  };
  FX_FLOOR.add('rbHotTrail');          // (its white sheet passes behind them, not over them)
  // the thrown rod: heavier, a hot line of copper drawn out behind it
  const fly0 = FX_KINDS.rbFlyRod;
  FX_KINDS.rbFlyRod = (q, e, u, dt) => {
    const at = k => [lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) - e.arc * 4 * k * (1 - k)], k = clamp(dt / e.dur, 0, 1); if (k >= 1) return;
    for (let i = 0; i < 12; i++) { const a = at(Math.max(0, k - i * 0.022 - 0.05)), b = at(Math.max(0, k - i * 0.022 - 0.072)); A1FX.ln(q, a[0], a[1], b[0], b[1], i < 4 ? CU[3] : i < 8 ? CU[2] : CU[1], 1, 3 - i * 0.2); }
    fly0(q, e, u, dt); const a = at(k), b = at(Math.min(1, k + 0.04)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; A1FX.ln(q, a[0] - ux * 13, a[1] - uy * 13, a[0] + ux * 9, a[1] + uy * 9, CU[2], 1, 2.4); A1FX.ln(q, a[0] + ux * 6, a[1] + uy * 6, a[0] + ux * 11, a[1] + uy * 11, '#ffffff', 1, 2);
  };
  const ax43 = ART.rodbearer.actFx;
  ART.rodbearer.actFx = function (V, a, t, due, dir) {
    const n0 = V.lights ? V.lights.length : 0, star = Fx.star; if (a.id === 'rbSwing') Fx.star = function (o) { return star.call(this, Object.assign({}, o, { size: 5 })); };
    ax43.call(this, V, a, t, due, dir); Fx.star = star;
    const av = V.of(a.actor), T0 = a.t0, U = a.actor, id = a.id; if (!av) return;
    // (the swing's flash was so bright it hid them; the blow is drawn now, so the light can be less)
    if (id === 'rbSwing' && V.lights) for (let i = n0; i < V.lights.length; i++) if (V.lights[i].r === 90) { V.lights[i].a = 0.25; V.lights[i].r = 60; }
    const fern = (x, y, t0, r, n = 5, life = 1.8, grow) => Fx.kind('rbFern', { x, y: y + 1, r, n, t0, life, grow, seed: Math.floor(t0 * 37) & 127 }), cloud = (x, y, R, t0, o) => Fx.kind('a2Blast', Object.assign({ floor: true, x, y, R, sq: 0.75, n: 9, t0, life: 0.75, seed: Math.floor(t0 * 13) & 7, T: ['#9fb0c6', '#6c7c96', '#48546e', '#2c344a', '#141a2a'], hot: 0 }, o)), drops = (p, n, sp, t0, o) => Fx.kind('rbDrops', Object.assign({ x: p.x, y: p.y, fy: U.y, n, sp, t0, life: 1.1, seed: Math.floor(t0 * 29) & 255 }, o)), cling = (v, t0) => Fx.kind('rbCling', { v, t0, life: 0.45, seed: Math.floor(t0 * 17) & 63 });
    if (id === 'rbCall' && a.blows[0]) {
      const L = a.blows[0].L; if (due('43n', T0 + 0.45)) Fx.kind('rbNote', { v: av, inn: true, r: 26, per: 0.34, t0: T0 + 0.45, life: L - T0 - 0.5 });
      if (due('43s', L - 0.05)) { const p = rbAt(a, L - 0.05, rbTip); Fx.kind('rbNote', { x: p.x, y: p.y, r: 46, t0: L - 0.05, life: 0.34 }); drops(p, 12, 95, L - 0.03); fern(av.x, U.y, L, 30, 6); cloud(av.x, U.y, 24, L); }
    }
    if (id === 'rbPlant' && a.rbPlant) {
      if (due('43d', T0 + 0.5)) { const p = rbAt(a, T0 + 0.5, (G) => G.lr(14)); Fx.kind('rbNote', { x: p.x, y: p.y, r: 16, t0: T0 + 0.5, life: 0.24 }); }
      if (due('43f', T0 + 1.3)) cloud(av.x + dir * 14, U.y, 15, T0 + 1.3, { a0: dir < 0 ? -80 : -178, a1: dir < 0 ? -2 : -100, n: 6, life: 0.6 });
      const T1 = a.rbPlant.at, h = a.rbPlant.h, hv = h && V.of(h);
      if (hv && due('43l', T1)) { const x = hv.x - dir * 17, y = h.y + 2; fern(x, y, T1 + 0.04, 26, 5, 2); cloud(x, y, 20, T1); Fx.kind('rbNote', { x, y: y - 30, r: 30, t0: T1 + 0.02, life: 0.4 }); Fx.kind('rbSoil', { x, y: y - 2, fy: y, t0: T1, life: 1.1 }); }
    }
    if (id === 'rbWhip' && a.blows.length > 1) {
      const L0 = a.blows[0].L, L1 = a.blows[1].L, v = V.of(a.blows[0].tgt || a.target);
      if (due('43w', L0) && !(a.done && a.bi < 1)) { Fx.kind('rbNote', { x: v.x - dir * 2, y: v.y - 30, r: 18, t0: L0, life: 0.2 }); cloud(av.x + dir * 16, U.y, 13, L0 - 0.02, { n: 5, life: 0.5 }); }
      if (due('43c', L1) && !(a.done && a.bi < 2)) { const p = rbAt(a, L1, rbTip); Fx.kind('rbNote', { x: p.x, y: p.y, r: 28, t0: L1, life: 0.3 }); cling(v, L1 + 0.06); fern(v.x, v.y, L1 + 0.04, 22, 5); cloud(v.x, v.y, 20, L1); drops({ x: v.x, y: v.y - 30 }, 8, 80, L1, { fy: v.y, dir }); }
    }
    if (id === 'rbFault') {
      if (due('43n', T0 + 0.5)) Fx.kind('rbNote', { v: av, inn: true, r: 22, per: 0.3, t0: T0 + 0.5, life: 0.5 });
      if (due('43g', T0 + 1.12)) { const p = rbAt(a, T0 + 1.12, rbTip); fern(p.x, U.y, T0 + 1.12, 44, 7, 3.2, 0.5); cloud(p.x, U.y, 26, T0 + 1.12); Fx.kind('rbSoil', { x: p.x, y: U.y - 2, fy: U.y, t0: T0 + 1.12, life: 1.1 }); }
      a.blows.forEach((b, i) => {
        const v = V.of(b.tgt || a.target); if (!v || (a.done && i >= a.bi)) return;
        if (due('43p' + i, b.L - 0.55)) { const p = rbAt(a, b.L - 0.55, rbTip); Fx.kind('rbNote', { x: p.x, y: U.y - 8, r: 24, t0: b.L - 0.55, life: 0.3 }); }
        if (due('43b' + i, b.L)) { fern(v.x, v.y, b.L, 28, 6); cloud(v.x, v.y, 25, b.L, { seed: i + 1 }); Fx.kind('rbSoil', { x: v.x, y: v.y - 2, fy: v.y, t0: b.L, life: 1.1 }); cling(v, b.L + 0.06); }
      });
    }
    if (id === 'rbCharge') {
      if (due('43n', T0 + 0.5)) Fx.kind('rbNote', { v: av, inn: true, r: 24, per: 0.32, t0: T0 + 0.5, life: 1.65 });
      [1, 1.6, 2.2].forEach((s, i) => { if (due('43o' + i, T0 + s)) { const p = rbAt(a, T0 + s, rbTip); fern(av.x, U.y, T0 + s, 20 + i * 11, 5 + i, 1.6 + i * 0.3); cloud(av.x, U.y, 18 + i * 7, T0 + s, { seed: i + 2 }); Fx.kind('rbNote', { x: p.x, y: p.y, r: 30 + i * 12, t0: T0 + s, life: 0.34 }); drops(p, 8 + i * 6, 70 + i * 22, T0 + s); } });
      if (due('43r', T0 + 2.8)) { const p = rbAt(a, T0 + 2.8, rbTip); drops(p, 9, 45, T0 + 2.8, { over: 0.5, life: 1.5 }); }
    }
    if (id === 'rbSwing' && a.blows[0]) {
      const b = a.blows[0], L = b.L, v = V.of(b.tgt || a.target);
      if (due('43f', L - 0.14)) cloud(av.x + dir * 12, U.y, 18, L - 0.14, { n: 7, life: 0.6 });
      if (due('43h', L) && !(a.done && a.bi < 1)) { drops({ x: v.x - dir * 6, y: v.y - 30 }, 22, 135, L, { fy: v.y, dir, life: 1.4 }); fern(v.x, v.y, L + 0.03, 32, 6); cloud(v.x, v.y - 4, 32, L, { n: 11 }); Fx.kind('rbNote', { x: v.x, y: v.y - 30, r: 52, t0: L + 0.02, life: 0.4 }); cling(v, L + 0.1); }
    }
  };
  FX_KINDS.rbSoil = (q, e, u, dt) => A1FX.debris(q, { x: e.x, y: e.y, fy: e.fy, n: 8, sp: 75, up: 140, dir: 0, size: 4, w: 10, lie: 0.45, seed: Math.floor(e.t0 * 23) & 255 }, dt, ['#14100f', '#3c302c', '#6e5a50', '#a38d7e']);
}
