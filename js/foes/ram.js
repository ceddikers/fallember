'use strict';
// Thunder Ram (area 2 act 2): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// The design: a storm-fed wild ram of the steppe, bigger than the hero and built like a battering ram:
//  - a deep heavy barrel and a high hump of wool over the shoulders, on short thick legs with pale stockings;
//  - its one clear feature: great curled horns, ridged, sweeping back and down round its ears and out beside its
//    cheeks. They hold a charge: violet-white lightning crawls along their ridges when it gathers (chg), and it is
//    the only bright colour on it (its eyes are the same pale violet);
//  - a dense coat of short curled wool, near-black slate with ash tips, and a long ragged ruff hanging from its throat
//    and chest (its broken outline);
//  - a long Roman-nosed face, dark, with slit eyes.
//
// Its own skeleton, built like the jackal's (js/foes/jackal.js) but for a heavy grazer: points are build units from
// the feet (x forward, y down), drawn mirrored (it faces left) at TR_S times their size.
//  - the body pitches about the hips (lean: nose down +, so a rear is lean -); bx carries it over planted feet;
//    rise lifts it off the floor (the gallop's flight), reach and push swing the legs out in the air;
//  - rearF folds the forelegs up under the chest (rearing); paw lifts the near forefoot (+) or scrapes it back (-);
//  - forelegs: shoulder, elbow (bent back), knee above the hoof; hind legs: hip, stifle (bent forward), hock;
//  - the neck rises from the withers (neck: degrees added); the head keeps its own angle (head: nose up +);
//  - the horns are a spiral about a point behind the eye, laid on the head (so they go wherever the head goes).
// Pose channels: adv bx bk crouch lean rise reach push rearF paw neck head hyaw jaw ear tail gait gal run yaw
//   chg (0..1 the horns' charge) breath q

const TR_S = 1.55;
const TR_KIT = {
  tilt: 0.5,
  pal: {
    wool: [['#050507', '#0b0b10', '#13131a', '#1d1d26', '#292934', '#393946', '#4e4e5e'], 'body', 1],
    ruff: [['#08080b', '#121218', '#1e1e27', '#2c2c38', '#3e3e4c', '#56566a'], 'body', 1],
    face: [['#0c0a0a', '#1a1615', '#2a2320', '#3b312c', '#51443c', '#6b5b50'], 'body', 1],
    leg: [['#141215', '#25222a', '#38343c', '#4e4952', '#68626a', '#878088'], 'body', 1],
    hoof: [['#040305', '#0a080b', '#151216', '#221e24', '#36303a'], 'iron', 6],
    horn: [['#1a1614', '#2e2924', '#463e36', '#61574b', '#7e7262', '#9e917e', '#c4b8a2'], 'bone', 2],
    nose: [['#020203', '#08070a', '#121014', '#1e1b20', '#2e2a30'], 'body', 5],
    mouth: [['#070306', '#12070c', '#1e0c14'], 'body', 9],
  },
  light: { eye: '#e4dcff', glow: '#9a70ff' },
};
// the wool's strands (slate, ash-tipped), the ruff's, and the lightning's ramp: dark violet to white
const TR_HAIR = {
  wool: ['#050507', '#0c0c11', '#15151c', '#202029', '#2d2d38', '#3f3f4c', '#5a5a6a', '#7a7a8a'].map(PK),
  ruff: ['#07070a', '#101016', '#1a1a22', '#262630', '#363642', '#4c4c5a', '#6a6a7a', '#8e8e9c'].map(PK),
  leg: ['#2a272d', '#3e3a40', '#565058', '#726a70', '#8e8588'].map(PK),
};
const TR_EL = ['#160a30', '#3e2290', '#7a56e8', '#c8b6ff', '#ffffff'];
const TR_ELP = TR_EL.map(PK);

const TR_BASE = { adv: 0, bx: 0, bk: 0, crouch: 0, lean: 0, rise: 0, reach: 0, push: 0, rearF: 0, paw: 0, neck: 0, head: 0, hyaw: 0, jaw: 0, ear: 0,
  tail: 0, gait: 0, gal: 0, run: 0, yaw: 0, chg: 0, breath: 0, q: 0 };
const trP = o => Object.assign({}, TR_BASE, o);
const TR_POSES = {
  // standing turned toward the camera like the game's other monsters; side-on to the hero when it attacks
  idle: trP({ yaw: 24 }),
  home: trP({ yaw: 24 }),
  // ---- the trot over, and home
  trTrot1: trP({ adv: 0.3, run: 1, lean: 2, neck: -6, head: -4, tail: 10 }),
  trTrot2: trP({ adv: 0.78, run: 1, lean: 3, neck: -10, head: -8, tail: 12 }),
  trBack: trP({ adv: 0.9, crouch: 1, neck: -4, head: -6 }),
  trTurn: trP({ adv: 0.82, yaw: 180, crouch: 1, run: 1, neck: -4, head: -4 }),
  trTrotHome: trP({ adv: 0.12, yaw: 180, run: 1, lean: 2, neck: -6, head: -6, tail: 8 }),
  // ---- Head Butt: up on its hind legs with its chin tucked (the horns' fronts toward him), and down through them:
  // its whole weight falls forward onto him and its head rebounds up as it lands
  trRear: trP({ adv: 0.9, bx: -3, lean: -20, rearF: 0.8, crouch: 1, neck: 10, head: -6, tail: 14 }),
  trRearTop: trP({ adv: 0.92, bx: -3, lean: -30, rearF: 1, neck: 16, head: -30, tail: 18 }),
  trButt: trP({ adv: 1, bx: 6, lean: 12, crouch: 3, neck: -22, head: -40, tail: 20 }),
  trButtF: trP({ adv: 1.02, bx: 4, lean: 5, crouch: 4, neck: -10, head: -12, tail: 10, jaw: 0.3 }),
  // ---- Horn Hooks: square to him, head low; it hooks with the near horn, then the far, its body twisting with each
  // (yaw), then a hook that comes up from under him and tosses
  trSquare: trP({ adv: 0.96, crouch: 2, lean: 4, neck: -14, head: -16, tail: 6 }),
  trHookCoil: trP({ adv: 0.94, bx: -3, yaw: -14, hyaw: -38, crouch: 3, lean: 1, neck: -10, head: -14, tail: 10 }),
  trHookA: trP({ adv: 1, bx: 4, yaw: 14, hyaw: 36, crouch: 2, lean: 8, neck: -20, head: -26, tail: 14 }),
  trHookAF: trP({ adv: 0.98, bx: 2, yaw: 18, hyaw: 44, crouch: 2, lean: 5, neck: -14, head: -16, tail: 10 }),
  trHookB: trP({ adv: 1, bx: 4, yaw: -16, hyaw: -36, crouch: 2, lean: 8, neck: -20, head: -26, tail: 14 }),
  trHookBF: trP({ adv: 0.98, bx: 1, yaw: -18, hyaw: -44, crouch: 3, lean: 4, neck: -14, head: -16, tail: 10 }),
  trTossCoil: trP({ adv: 0.95, bx: -2, crouch: 6, lean: 10, neck: -30, head: -42, tail: 16, chg: 0.3 }),
  trToss: trP({ adv: 1.02, bx: 6, lean: -10, rearF: 0.4, neck: 18, head: 20, tail: 24, chg: 0.5 }),
  trTossF: trP({ adv: 1, bx: 3, lean: -14, rearF: 0.6, neck: 24, head: 32, tail: 20, jaw: 0.4, chg: 0.2 }),
  // ---- Storm Stamp (from home): it rears and slams its forefeet down; the lightning in its horns runs down its legs
  // into the floor and along it to him. Twice quickly, then a long rear, bellowing, horns blazing, and the big one
  trSet: trP({ yaw: 8, crouch: 2, neck: -6, head: -10, chg: 0.3, tail: 6 }),
  trRearS: trP({ yaw: 6, lean: -26, rearF: 1, neck: 14, head: 4, chg: 0.55, tail: 16 }),
  trStamp: trP({ yaw: 6, lean: 6, crouch: 3, bx: 2, neck: -16, head: -20, chg: 0.7, tail: 14 }),
  trStampSet: trP({ yaw: 6, lean: 4, crouch: 4, bx: 2, neck: -12, head: -16, chg: 0.45, tail: 8 }),
  trStampF: trP({ yaw: 6, lean: -16, rearF: 0.75, crouch: 1, neck: 8, head: 2, chg: 0.6, tail: 14 }),
  trStamp2: trP({ yaw: 6, lean: 7, crouch: 4, bx: 3, neck: -18, head: -22, chg: 0.7, tail: 16 }),
  trStampSet2: trP({ yaw: 6, lean: 4, crouch: 4, bx: 3, neck: -12, head: -14, chg: 0.45, tail: 8 }),
  trStampF2: trP({ yaw: 6, lean: -4, crouch: 2, bx: 1, neck: -2, head: -4, chg: 0.55, tail: 8 }),
  trRearHigh: trP({ yaw: 4, lean: -40, rearF: 1, crouch: -1, bx: -2, neck: 24, head: 18, jaw: 0.6, chg: 0.9, tail: 22 }),
  trRearHold: trP({ yaw: 4, lean: -45, rearF: 1, crouch: -1, bx: -3, neck: 28, head: 26, jaw: 1, chg: 1, tail: 26 }),
  trStampBig: trP({ yaw: 4, lean: 10, crouch: 6, bx: 4, neck: -24, head: -30, chg: 1, tail: 24 }),
  trStampBigSet: trP({ yaw: 4, lean: 8, crouch: 7, bx: 4, neck: -22, head: -26, chg: 0.6, tail: 12 }),
  trStampBigF: trP({ yaw: 6, lean: 2, crouch: 3, bx: 1, neck: -8, head: -8, chg: 0.25, tail: 6 }),
  trStand: trP({ yaw: 14, crouch: 1, neck: -2, head: -2, chg: 0.1 }),
  // ---- Thunder Charge: it paws the floor twice as the lightning fills its horns, drops its head with the horns'
  // fronts square at him, and goes: a flat-out gallop the whole field long, the horns driven into him with its whole
  // weight behind them, and on through: it bowls on at full gallop right past him (bk carries it out beyond him, so
  // it never stands inside him), skids round in a long veering slide, and trots home
  trPaw1: trP({ yaw: 6, crouch: 2, lean: 3, neck: -12, head: -14, paw: 1, chg: 0.25, tail: 8 }),
  trPaw2: trP({ yaw: 6, crouch: 3, lean: 4, neck: -14, head: -16, paw: -1, chg: 0.45, tail: 10 }),
  trPaw1b: trP({ yaw: 4, crouch: 2, lean: 4, neck: -16, head: -20, paw: 1, chg: 0.65, tail: 12 }),
  trPaw2b: trP({ yaw: 4, crouch: 3, lean: 5, neck: -18, head: -22, paw: -1, chg: 0.8, tail: 14 }),
  // (more moves, Thunder Ram) a third pawing, and the lowered head settling deeper, haunches gathering, before it goes
  trPaw1c: trP({ yaw: 2, crouch: 3, lean: 5, neck: -20, head: -26, paw: 1, chg: 0.88, tail: 16 }),
  trPaw2c: trP({ yaw: 2, crouch: 4, lean: 6, neck: -22, head: -28, paw: -1, chg: 0.95, tail: 18 }),
  trLower: trP({ yaw: 0, crouch: 4, lean: 8, bx: -3, neck: -28, head: -36, chg: 1, tail: 22 }),
  trLowerB: trP({ yaw: 0, crouch: 5, lean: 9, bx: -5, neck: -30, head: -38, chg: 1, tail: 26 }),
  trBurst: trP({ adv: 0.08, gal: 1, run: 1, rise: 2, push: 1, lean: 5, neck: -26, head: -34, chg: 1, tail: 26 }),
  trGal1: trP({ adv: 0.4, gal: 1, run: 1, lean: 6, neck: -26, head: -34, chg: 1, tail: 28 }),
  trGal2: trP({ adv: 0.72, gal: 1, run: 1, lean: 7, neck: -27, head: -36, chg: 1, tail: 28 }),
  trGal3: trP({ adv: 0.93, gal: 1, run: 1, lean: 10, bx: 2, neck: -30, head: -40, chg: 1, tail: 30 }),
  trRam: trP({ adv: 1, gal: 1, run: 1, lean: 12, bx: 7, crouch: 2, neck: -32, head: -42, chg: 1, tail: 30 }),
  trThrough: trP({ adv: 1.02, bk: 0.55, gal: 1, run: 1, lean: -4, bx: 4, crouch: 1, neck: 4, head: 6, yaw: 8, chg: 0.3, tail: 30 }),
  trSkid: trP({ adv: 1.02, bk: 1.25, gal: 0.4, run: 1, lean: -10, bx: -1, crouch: 5, neck: -4, head: -2, yaw: 30, chg: 0.1, tail: 18 }),
  trSkid2: trP({ adv: 1.02, bk: 1.32, lean: -4, bx: -3, crouch: 3, neck: -6, head: -4, yaw: 48, tail: 8 }),
  trTurnB: trP({ adv: 1, bk: 1.3, yaw: 180, crouch: 1, run: 1, neck: -4, head: -4, tail: 10 }),
  // beaten: down on its folded legs, its head down on the floor beside it, the horns dark
  down: trP({ yaw: 22, crouch: 11, lean: 2, neck: -34, head: -26, hyaw: 12, jaw: 0.2, tail: -10 }),
};

// Two-bone reach: from a to b with bones L1 and L2; s = 1 bends the joint forward (+x), -1 back.
function trIK(a, b, L1, L2, s) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(0.5, Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05)), ang = Math.atan2(dy, dx);
  const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), k = ang - s * A;
  return { x: a.x + Math.cos(k) * L1, y: a.y + Math.sin(k) * L1 };
}

// Where its parts are for a pose, in build units (T maps them to art pixels).
function trRig(p) {
  const S = TR_S, T = q => ({ x: -q.x * S, y: q.y * S });
  const gl = p.gal || 0, run = p.run || 0, ph = (p.gait || 0) * (1 - 0.4 * gl) * Math.PI, rise = p.rise || 0, air = clamp(rise / 4, 0, 1);
  // a heavy beast: its trot hardly bobs it; its gallop rocks it fore and aft
  const bob = Math.round(Math.abs(Math.sin(ph * (1 + gl))) * (0.6 + 1.2 * gl) * run * (1 - air) * 2) / 2;
  const lean = (p.lean || 0) + Math.sin(ph * 2 * (1 + gl) + 0.6) * 3 * gl * run * (1 - air), rot = lean * D2R, c = Math.cos(rot), s = Math.sin(rot);
  const piv = { x: -11, y: -20 }, cr = (p.crouch || 0) + (p.breath || 0) * 0.15, bx = p.bx || 0, lift = rise + bob;
  const B = (x, y) => { const dx = x - piv.x, dy = y - piv.y; return { x: bx + piv.x + dx * c - dy * s, y: piv.y + dx * s + dy * c + cr - lift }; };
  // the neck: short and thick, from the withers; the head at its own angle to the world
  const N0 = B(9.5, -23.5), na = (42 + (p.neck || 0) - lean) * D2R, N1 = { x: N0.x + Math.cos(na) * 7, y: N0.y - Math.sin(na) * 7 };
  const hw = ((p.head || 0) - 26 - lean * 0.5) * D2R, hc = Math.cos(hw), hs = Math.sin(hw);
  const H = (x, y) => ({ x: N1.x + x * hc + y * hs, y: N1.y - x * hs + y * hc });
  // the feet: diagonal pairs at a trot, the pairs together at a gallop
  const A = 2.6 + 4 * gl, Hh = 1.6 + 2.6 * gl, mv = run ? 1 : 0;
  const step = (o, base) => ({ x: base + A * Math.sin(ph * (1 + gl) + o) * mv, y: -Math.max(0, Math.cos(ph * (1 + gl) + o)) * Hh * mv });
  const g = { hind: step(0, -13), hindF: step(Math.PI * (1 - gl) + 0.5 * gl, -10), front: step(Math.PI, 8), frontF: step(Math.PI * gl + 0.5 * gl, 10.5) };
  const rc = p.reach || 0, pu = p.push || 0, rf = clamp(p.rearF || 0, 0, 1);
  const airF = { front: B(13 + 7 * rc, -8 + 2 * rc), frontF: B(14.5 + 7 * rc, -8.5 + 2 * rc), hind: B(-17 - 6 * pu, -7 + 2 * pu), hindF: B(-15 - 6 * pu, -7.5 + 2 * pu) };
  const tuckF = { front: B(12, -9.5), frontF: B(13.5, -10.5) };
  const feet = {};
  for (const k in g) feet[k] = { x: lerp(g[k].x, airF[k].x, air), y: lerp(g[k].y, airF[k].y, air) };
  for (const k in tuckF) feet[k] = { x: lerp(feet[k].x, tuckF[k].x, rf), y: lerp(feet[k].y, tuckF[k].y, rf) };
  // pawing: the near forefoot lifted forward (+), or dragged back along the floor (-)
  const pw = p.paw || 0;
  if (pw > 0) { feet.front.x += 3 * pw; feet.front.y -= 4 * pw; } else feet.front.x += 5 * pw;
  // a foreleg: the point of the shoulder, the elbow (bent back), the knee over the hoof
  const fore = (foot, sx) => {
    const sh = B(9.5 + sx, -15), up = clamp(-foot.y, 0, 8), fl = Math.max(air, rf) * 0.6;
    const kn = { x: foot.x - 0.5 - up * 0.3 - fl * 2.5, y: foot.y - 4.2 + up * 0.1 + fl }, el = trIK(sh, kn, 5.4, 6.4, -1);
    return { sc: B(6 + sx, -21), sh, el, kn, toe: { x: foot.x + 1.2 + fl, y: foot.y - 0.4 + fl * 1.2 } };
  };
  // a hind leg: the hip, the stifle (bent forward), the hock behind the hoof
  const hindL = (foot, sx) => {
    const hp = B(-12 + sx, -19), fl = air * 0.5, hk = { x: foot.x - 2.6 - fl * 2, y: foot.y - 5.2 + fl }, sf = trIK(hp, hk, 7.4, 7.6, 1);
    return { hp, sf, hk, toe: { x: foot.x + 1.2, y: foot.y - 0.4 + fl } };
  };
  return { S, T, B, H, N0, N1, rot, hw, lean, feet,
    fN: fore(feet.front, 0), fF: fore(feet.frontF, 1.5), hN: hindL(feet.hind, 0), hF: hindL(feet.hindF, 1.5) };
}

// The horn: a spiral about a point behind the eye, from the top of the skull back, down round the ear and forward
// out beside the cheek. Returns points along it in head units, with their depth out from the head (art pixels)
// and their thickness (build units).
const TR_HN = 14;
function trHornPts(side) {
  const L = [];
  for (let i = 0; i <= TR_HN; i++) {
    const s = i / TR_HN, a = (-72 - 298 * s) * D2R;
    const r = (4.4 + 2.2 * Math.sin(Math.min(1, s / 0.5) * Math.PI / 2) - 5.2 * Math.max(0, s - 0.5)) * 1.3;
    L.push({ x: -2.8 + r * Math.cos(a), y: 0.8 + r * Math.sin(a), d: side * (4 + 8 * s * s + 2 * s), w: 2.9 - 2.0 * s, s });
  }
  return L;
}
const TR_HORN = { n: trHornPts(1), f: trHornPts(-1) };

// A build point as it lands on the screen (art pixels from the feet), turned by yaw like the sculptor turns it.
function trScreen(T, q, d, yaw, tilt = TR_KIT.tilt) {
  const s = T(q), c = Math.cos(yaw * D2R), n = Math.sin(yaw * D2R), rx = s.x * c + d * n, ry = -s.x * n + d * c;
  return { x: rx, y: ry * tilt + s.y - d * tilt };
}
// where the horns' fronts are (the curl's outer face, where it strikes), and its forefeet, on the screen
const trHornFront = p => { const R = trRig(p), h = TR_HORN.n[11]; return trScreen(R.T, R.H(h.x, h.y), h.d, p.yaw || 0); };
const trHornTop = p => { const R = trRig(p), h = TR_HORN.n[3]; return trScreen(R.T, R.H(h.x, h.y), h.d, p.yaw || 0); };
const trFore = p => { const R = trRig(p); return trScreen(R.T, R.fN.toe, 3, p.yaw || 0); };

ART.ram = {
  rest: 'idle', facing: 'left', stepSfx: 'step', poses: TR_POSES, mass: 1.6,
  hitY: 28, hitX: 16, front: 24, face: { x: -34, y: -58 },
  shoulder: p => ({ x: -18, y: -42 + Math.round(p.crouch || 0) }),
  // struck: its head knocked up and aside, rocked back onto its haunches; from above, driven down
  hurt: h => (h.down ? { lean: 10, crouch: 5, neck: -26, head: -18, jaw: 0.4 }
    : { lean: -10, crouch: 2, bx: -4, neck: 16, head: 18, hyaw: -22, jaw: 0.7, tail: 20 }),
  // Standing by: it chews, its ears flick, its breath heaves its wool. Every few seconds it shakes its head hard and a
  // crackle of static jumps along its horns. Aimed at, it drops its head and squares its horns, the charge rising.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.7, cyc = P => (q + 5) % P;
    p.q = q; p.breath = Math.sin(q * 2.4);
    p.jaw = 0.08 + 0.08 * Math.max(0, Math.sin(q * 6.5)) * (Math.sin(q * 0.5) > -0.3 ? 1 : 0);
    p.yaw += Math.sin(q * 0.33) * 6; p.hyaw = Math.sin(q * 0.6) * 10;
    p.neck += Math.sin(q * 0.5 + 1) * 3; p.head += Math.sin(q * 0.5) * 3;
    p.ear = bump(cyc(3.7), 1.2, 0.3);
    const sh = bump(cyc(6.3), 3.2, 0.9);
    if (sh > 0) { p.hyaw += Math.sin((cyc(6.3) - 2.75) * 30) * 34 * sh; p.neck -= 8 * sh; p.head -= 10 * sh; p.chg = Math.max(p.chg, 0.55 * sh); }
    if (c.aimed) { p.crouch += 2; p.neck -= 14; p.head -= 16; p.hyaw = -p.yaw * 0.8; p.chg = Math.max(p.chg, 0.4); }
  },
  hitFx(v, t, dir, k, c) {
    Fx.kind('trTuft', { x: c.x + dir * 3, y: c.y - 2, dir, n: Math.round(5 + 7 * k), floorY: v.y + 2, life: 1.0, t0: t });
  },

  draw(p, st, o = {}) {
    const R = trRig(p), { S, B, H } = R, yaw = p.yaw || 0;
    scStart(st, TR_KIT, [-130, -130, 130, 16], Math.floor((p.q || 0) * 12), yaw);
    const M = scM(), P = scPoint(R.T, TR_KIT.tilt), PH = scHead(R.T, TR_KIT.tilt, R.N1, p.hyaw || 0);
    const br = 1 + 0.03 * (p.breath || 0);

    // ---- legs: short and thick, wool to the elbow and stifle, pale stockings, black hooves; the far pair first
    const fore = (L, d) => {
      M.mass(P(L.sc, d), P(L.sh, d), 4.6 * S, 3.6 * S, 'wool');
      M.mass(P(L.sh, d), P(L.el, d), 3.2 * S, 2.3 * S, 'wool');
      M.mass(P(L.el, d), P(L.kn, d), 1.7 * S, 1.35 * S, 'leg');
      M.ball(P(L.kn, d), 1.45 * S, 'leg');
      M.mass(P(L.kn, d), P(L.toe, d), 1.25 * S, 1.3 * S, 'hoof', 1.3);
    };
    const hind = (L, d) => {
      M.mass(P(L.hp, d), P(L.sf, d), 5.4 * S, 3.4 * S, 'wool');
      M.mass(P(L.sf, d), P(L.hk, d), 2.4 * S, 1.5 * S, 'leg');
      M.ball(P(L.hk, d), 1.45 * S, 'leg');
      M.mass(P(L.hk, d), P(L.toe, d), 1.25 * S, 1.3 * S, 'hoof', 1.3);
    };
    hind(R.hF, -6); fore(R.fF, -6);
    hind(R.hN, 6); fore(R.fN, 6);

    // ---- the body: a deep barrel, the rump, the high hump of wool over the shoulders
    M.ball(P(B(7, -18)), 8.6 * S * br, 'wool');
    M.mass(P(B(4, -18.5)), P(B(-8, -19)), 8.8 * S * br, 8 * S, 'wool');
    M.ball(P(B(-12, -19.5)), 7.4 * S, 'wool');
    M.mass(P(B(-1, -24), 0), P(B(9, -25.5), 0), 5.6 * S, 6.4 * S, 'wool');
    M.ball(P(B(-17.5, -24)), 2.2 * S, 'wool');                                          // the stub of a tail
    // ---- the neck, thick with the ruff hanging under it
    M.mass(P(R.N0), P(R.N1), 6.2 * S, 4.6 * S, 'wool');
    M.mass(P(B(13, -16), 1), P({ x: lerp(R.N0.x, R.N1.x, 0.6) + 2, y: lerp(R.N0.y, R.N1.y, 0.6) + 3 }, 1), 4.4 * S, 3.4 * S, 'ruff');
    // ---- the head: the skull, the long Roman nose, the jaw
    M.ball(PH(H(0, 0)), 3.8 * S, 'face');
    M.mass(PH(H(0.8, 1.2)), PH(H(7, 3.4)), 3.1 * S, 1.9 * S, 'face');
    M.mass(PH(H(2.5, -0.6)), PH(H(6.6, 2.2)), 1.8 * S, 1.3 * S, 'face');                 // the ridge of the nose
    M.ball(PH(H(7.6, 3.6)), 1.55 * S, 'nose');
    const jo = clamp(p.jaw || 0, 0, 1), ja = jo * 0.5, jaw = k => H(1.8 + Math.cos(ja) * 5.8 * k, 4 + Math.sin(ja) * 5.8 * k);
    M.mass(PH(jaw(0)), PH(jaw(1)), 1.8 * S, 1.1 * S, 'face');
    if (jo > 0.25) M.poly([H(2.4, 3.6), H(7, 4.1), jaw(0.95), jaw(0.2)].map(q => PH(q, -0.3)), 'mouth', { self: true, b: [0.5, 0.3, 0.3, 0.5] });
    // the ears: small, out sideways under the horns, flicking
    const er = clamp(p.ear || 0, 0, 1);
    for (const sd of [-1, 1]) M.mass(PH(H(-1.2, 1.4), sd * 4.5), PH(H(-3.4 - er, 2.6 + er * 1.5), sd * (8 + er * 2)), 1.1 * S, 0.6 * S, 'face');
    // ---- the horns: thick at the root, ridged, curling round; the far one first
    for (const side of ['f', 'n']) {
      const L = TR_HORN[side];
      for (let i = 0; i < TR_HN; i++) M.mass(PH(H(L[i].x, L[i].y), L[i].d), PH(H(L[i + 1].x, L[i + 1].y), L[i + 1].d), L[i].w * S, L[i + 1].w * S, 'horn', 1.4);
    }
    M.flush();

    // ---- after the flush: the eyes, the horns' ridges and charge, the wool
    const chg = clamp(p.chg || 0, 0, 1);
    M.eye(PH(H(2, -0.9), 4.6), { x: -0.1, y: 1, u: 0.1 }, 2, 1.8 + chg * 1.2, 0.25 + 0.4 * chg);
    M.eye(PH(H(2, -0.9), -4.2), { x: 0.1, y: -1, u: 0.1 }, 1, 1.4, 0.15 + 0.2 * chg);
    // the ridges across the horns: a dark groove and a pale lip, every so often along the curl
    const HD = TR_HAIR.wool;
    for (const side of ['n', 'f']) {
      const L = TR_HORN[side];
      for (let i = 1; i < TR_HN - 1; i++) {
        const a = L[i], b = L[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = a.w * 0.95;
        for (let k = -1; k <= 1; k++) {
          M.dot(PH(H(a.x + nx * w * k * 0.7, a.y + ny * w * k * 0.7), a.d + 1.5), HD[1], 2.4);
          M.dot(PH(H(a.x + dx * 0.25 / l + nx * w * k * 0.7, a.y + dy * 0.25 / l + ny * w * k * 0.7), a.d + 1.5), PK('#8a8074'), 2.4);
        }
      }
    }
    // the charge: lightning crawling along the near horn's ridges, a few arcs at a time, each a jagged line that
    // jumps between the ridges and changes every frame; more arcs and whiter the fuller it is
    if (chg > 0.05) {
      const L = TR_HORN.n, tk = Math.floor((p.q || 0) * 12), nArc = 1 + Math.floor(chg * 3.2);
      for (let k = 0; k < nArc; k++) {
        if (chg < 0.5 && hash2(tk, k, 71) > 0.35 + chg) continue;             // a weak charge flickers
        const c0 = Math.floor(hash2(tk >> 1, k, 72) * (TR_HN - 3)) + 1, len = 2 + Math.floor(hash2(tk, k, 73) * 3);
        let prev = null;
        for (let i = c0; i <= Math.min(TR_HN - 1, c0 + len); i++) {
          const a = L[i], side = hash2(tk, i * 7 + k, 74) < 0.5 ? -1 : 1, off = a.w * (0.9 + hash2(tk, i, 75) * 0.5) * side;
          const b = L[Math.min(TR_HN, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
          const pt = PH(H(a.x - dy / l * off, a.y + dx / l * off), a.d + 2.5);
          if (prev) M.line(prev, pt, TR_ELP[chg > 0.7 && i === c0 + 1 ? 4 : 3], 4);
          prev = pt;
        }
        if (prev && chg > 0.4) M.glow(prev, 5 + 6 * chg, 0.18 + 0.25 * chg, '#8a60ff');
      }
      if (chg > 0.6) for (const side of ['n', 'f']) { const a = TR_HORN[side][TR_HN]; M.dot(PH(H(a.x, a.y), a.d + 1), TR_ELP[4], 3); }
    }
    // the wool: short curled strokes all over the body, the tips ash; laid back along the back and down the flanks
    for (let i = 0; i < 120; i++) {
      const x = -19 + hash2(i, 1, 41) * 31, y = -28.5 + hash2(i, 2, 41) * 17, cy = -19, rr = 8.6 * S, dy = (y - cy) * S;
      const d = Math.sqrt(Math.max(0, rr * rr - dy * dy)) * 0.92 + 1;
      const back = clamp((cy - y) / 9, 0, 1), curl = hash2(i, 3, 41) < 0.5 ? -1 : 1;
      M.hair(P(B(x, y), d), { x: 0.6 + back * 0.3, y: 0.15 * curl, u: -0.7 + back * 0.6 }, (1.6 + hash2(i, 4, 41) * 2) * S, TR_HAIR.wool, 0.25 + hash2(i, 5, 41) * 0.6, 1, 0.08, 2.5);
    }
    // the hump over the shoulders: longer wool laid back
    for (let i = 0; i < 30; i++) {
      const x = -2 + hash2(i, 1, 42) * 13, y = -31 + hash2(i, 2, 42) * 5;
      M.hair(P(B(x, y), 1 + hash2(i, 3, 42) * 6), { x: 0.9, y: 0.1, u: -0.15 - hash2(i, 4, 42) * 0.3 }, (1.8 + hash2(i, 5, 42) * 1.6) * S, TR_HAIR.wool, 0.35 + hash2(i, 6, 42) * 0.55, 1, 0.04, 2.5);
    }
    // the ruff: long ragged strands hanging from the throat and the brisket (they break its outline)
    for (let i = 0; i < 34; i++) {
      const k = hash2(i, 1, 43), q = { x: lerp(R.N1.x + 1.5, B(13, -13).x, k) + (hash2(i, 2, 43) - 0.5) * 2, y: lerp(R.N1.y + 3, B(13, -13).y, k) + (hash2(i, 3, 43) - 0.5) * 2 };
      M.hair(P(q, 1 + hash2(i, 4, 43) * 4), { x: 0.15, y: 0.2, u: -1 }, (3 + hash2(i, 5, 43) * 3.5) * S, TR_HAIR.ruff, 0.3 + hash2(i, 6, 43) * 0.6, 1, 0.02, 2.5);
    }
    // the wool's ragged edge at the elbows and stifles, over the stockings
    for (const L of [R.fN, R.hN]) for (let i = 0; i < 6; i++) {
      const a = L.el || L.sf;
      M.hair(P({ x: a.x + (hash2(i, 1, 44) - 0.5) * 3, y: a.y - 0.5 }, 6 + 4), { x: 0.2, y: 0.2, u: -1 }, (1.6 + hash2(i, 2, 44) * 1.6) * S, TR_HAIR.wool, 0.4 + hash2(i, 3, 44) * 0.4, 1, 0.02, 2.5);
    }

    sprKeep(st, true, o.tint, '#d8ccff');
  },
};

// ---------------------------------------------------------------- lightning
// A bolt is one jagged channel from end to end, walked out with hashed steps (never Math.random) and pinned at both
// ends, with forks splitting off it and splitting again. It is drawn as pixel lines: a white core in its first frames,
// a pale violet one after, a violet halo either side of the main channel while it is hot. It strikes, flickers off
// and on, and restrikes a little to the side, then is gone: it never fades smoothly.
function trPath(x0, y0, x1, y1, seed, rough = 1) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, n = Math.max(3, Math.round(len / 5)), px = -dy / len, py = dx / len, L = [[x0, y0]];
  let o = 0;
  for (let i = 1; i < n; i++) {
    o = (o + (hash2(i, seed, 1) - 0.5) * 7 * rough) * 0.8;
    const k = i / n, tp = Math.sin(Math.PI * k), al = (hash2(i, seed, 2) - 0.5) * 2;
    L.push([x0 + dx * k + px * o * tp + dx / len * al, y0 + dy * k + py * o * tp + dy / len * al]);
  }
  L.push([x1, y1]);
  return L;
}
function trSeg(q, a, b, col, halo) {
  const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(lerp(a[0], b[0], i / n)), y = Math.round(lerp(a[1], b[1], i / n));
    if (halo) { q.globalAlpha = 0.5; q.fillStyle = halo; q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3); q.globalAlpha = 1; }
    q.fillStyle = col; q.fillRect(x, y, 1, 1);
  }
}
// lvl: 3 white-hot, 2 hot, 1 cooling. depth: 0 the main channel.
function trBoltDraw(q, x0, y0, x1, y1, seed, lvl, depth = 0, o = {}) {
  if (lvl <= 0) return;
  const P = o.pal || TR_EL;          // (v0.57.3) o.pal: another colour of lightning (the rival's gold-white)
  const L = trPath(x0, y0, x1, y1, seed, o.rough || 1), core = P[lvl >= 3 ? 4 : lvl === 2 ? 3 : 2], halo = depth === 0 && lvl >= 2 && !o.thin ? P[2] : null;
  for (let i = 0; i < L.length - 1; i++) trSeg(q, L[i], L[i + 1], core, halo);
  if (depth >= 2) return;
  const fk = o.forks === undefined ? 0.4 : o.forks;
  for (let i = 1; i < L.length - 2; i++) {
    if (hash2(i, seed, 5 + depth) > fk) continue;
    const a = L[i], b = L[i + 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (hash2(i, seed, 6) < 0.5 ? -1 : 1) * (0.45 + hash2(i, seed, 7) * 0.6);
    const rem = Math.hypot(x1 - a[0], y1 - a[1]), l = rem * (0.25 + hash2(i, seed, 8) * 0.3) + 4;
    let ex = a[0] + Math.cos(ang) * l, ey = a[1] + Math.sin(ang) * l;
    if (o.floorY !== undefined) ey = Math.min(ey, o.floorY);
    trBoltDraw(q, a[0], a[1], ex, ey, seed * 3 + i, lvl - 1 + (depth === 0 && lvl === 3 ? 1 : 0) - (depth ? 1 : 0), depth + 1, { rough: 1.2, thin: true, forks: fk * 0.6, floorY: o.floorY, pal: o.pal });
  }
}
// how hot a bolt is, frame by frame: strike, flicker, restrike, gone (30 a second, in steps)
const TR_FLICK = [3, 3, 2, 3, 1, 2, 2, 1, 0, 1, 0, 0];
const trLvl = (dt, sp = 1) => TR_FLICK[Math.min(TR_FLICK.length - 1, Math.floor(dt * 30 * sp))] || 0;

// e: bolts: [[x0, y0, x1, y1], ...], seed, sp (flicker speed), floorY
FX_KINDS.trBolt = (q, e, u, dt) => {
  const lv = trLvl(dt, e.sp || 1), re = Math.floor(dt * 30 * (e.sp || 1)) >= 3 ? 1 : 0;
  e.bolts.forEach((b, i) => trBoltDraw(q, b[0], b[1], b[2], b[3], e.seed * 11 + i * 5 + re, Math.min(lv, e.max || 3), 0, { forks: e.forks, floorY: e.floorY, thin: e.thin, pal: e.pal }));
};

// Lightning run along the floor from (x0, y) to (x1, y): it crawls there in dur, hugging the floor with forks that
// splay along it and a few that leap up; where it reaches him it climbs him (bolts up his legs to his middle).
// e: x0, x1, y, dur, big, seed
// (the floor seen at a slant: the channel wanders far side to side across it, so its offsets are squashed upright)
function trFloorPath(e) { const y1 = e.y1 != null ? e.y1 : e.y; return trPath(e.x0, e.y, e.x1, e.y, e.seed, 1.5).map(([x, y]) => [x, lerp(e.y, y1, clamp((x - e.x0) / ((e.x1 - e.x0) || 1), 0, 1)) + (y - e.y) * 0.4]); }          // (y1: the floor at its far end)
FX_KINDS.trCrawl = (q, e, u, dt) => {
  const P = e.pal || TR_EL, head = clamp(dt / e.dur, 0, 1), L = trFloorPath(e), n = L.length - 1, reach = head * n, tq = Math.floor(dt * 30), keep = e.big ? 0.13 : 0.09;
  // the channel just behind its head, flickering; it is gone a moment after the head has passed (a running spark,
  // not a line left lying on the floor)
  for (let i = 0; i < n; i++) {
    if (i > reach) break;
    const age = (dt - (i / n) * e.dur);
    if (age > keep) continue;
    const lv = age < 0.035 ? 3 : (hash2(i, tq, e.seed) < 0.7 ? 2 : 1);
    const a = L[i], b = i + 1 > reach ? [lerp(L[i][0], L[i + 1][0], reach - i), lerp(L[i][1], L[i + 1][1], reach - i)] : L[i + 1];
    const j = (hash2(i, tq, e.seed + 1) - 0.5) * 2;
    trSeg(q, [a[0], a[1] + j], [b[0], b[1] - j], P[lv === 3 ? 4 : 3], lv >= 2 ? P[2] : null);
    if (e.big && lv >= 2) trSeg(q, [a[0], a[1] + j - 1], [b[0], b[1] - j - 1], P[3], null);
    // forks: half splayed along the floor, half leaping up off it
    if (hash2(i, e.seed, 9) < (e.big ? 0.6 : 0.45) && age < keep * 0.8) {
      const up = hash2(i, e.seed, 10) < 0.5, sd = hash2(i, tq >> 1, 11) < 0.5 ? -1 : 1, l = (8 + hash2(i, e.seed, 12) * 12) * (e.big ? 1.6 : 1);
      const ex = a[0] + sd * l * (up ? 0.35 : 0.7), ey = up ? a[1] - l : a[1] + sd * l * 0.2;
      trBoltDraw(q, a[0], a[1], ex, ey, e.seed + i * 7 + (tq >> 1), lv - (up ? 0 : 1), 1, { thin: true, forks: 0.3, pal: e.pal });
    }
  }
  // it climbs him
  const ta = dt - e.dur;
  if (ta >= 0 && ta < 0.2) {
    const lv = trLvl(ta, 1.3), m = e.big ? 4 : 2;
    for (let i = 0; i < m; i++) trBoltDraw(q, e.x1 + (i - (m - 1) / 2) * 4, e.y, e.x1 + (hash2(i, e.seed, 13) - 0.5) * 10, e.y - 16 - hash2(i, e.seed, 14) * (e.big ? 16 : 8), e.seed + 50 + i + (ta > 0.1 ? 1 : 0), lv, i ? 1 : 0, { thin: !!i, forks: 0.3, pal: e.pal });
  }
};
// a scorch where the lightning went into the floor: short seams forking out from the spot, violet-white, cooling in
// steps and gone in about a second (skBranch in js/skillfx.js, in its colours). e: x, y, n, k (size), seed
const TR_SC = ['#140c22', '#2a1850', '#4a2a9a', '#7a56e8', '#c8b6ff', '#ffffff'];
FX_KINDS.trScorch = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) skBranch(q, { seed: e.seed, cols: TR_SC }, e.x, e.y, i / e.n * TAU + hash2(i, e.seed, 1) * 0.7, (6 + 8 * hash2(i, e.seed, 2)) * (e.k || 1), i, dt, u, 0);
};
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('trScorch');

// ---------------------------------------------------------------- struck: tufts of dark wool
FX_KINDS.trTuft = (q, e, u, dt) => {
  const C = ['#08080b', '#1d1d26', '#393946', '#5a5a6a'];
  for (let i = 0; i < e.n; i++) {
    const a = dt - hash2(i, e.seed, 1) * 0.05;
    if (a < 0) continue;
    const vx = e.dir * (24 + hash2(i, e.seed, 2) * 50), vy = -24 - hash2(i, e.seed, 3) * 40;
    const k = (1 - Math.exp(-a * 5)) / 5, x = e.x + vx * k + Math.sin(a * 7 + i) * 2, y = Math.min(e.floorY, e.y + vy * k + 30 * a * a);
    if (a > e.life * 0.6 && hash2(i, Math.floor(a * 16), e.seed) < (a / e.life - 0.6) * 2.5) continue;
    const X = Math.round(x), Y = Math.round(y), f = Math.floor(a * 10 + i) % 3;
    fxPx(q, X, Y, C[1]); fxPx(q, X + (f === 0 ? 1 : 0), Y + (f === 1 ? 1 : 0), C[i % 2 ? 2 : 3]); if (f === 2) fxPx(q, X - 1, Y + 1, C[0]);
  }
};

// ---------------------------------------------------------------- set off as its moves play (view.js asks every enemy's art)
ART.ram.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), P = ART.ram.poses, fl = av.flip ? -1 : 1, st = V.strikeAt(a);
  const at = (pose, f) => { const s = f(P[pose]); return [st.x + s.x * fl, st.y + s.y]; };
  const glow = (T, x, y, r, al, life) => V.lights.push({ x, y, r, col: [150, 110, 255], a: al, t0: T, life });
  if (a.id === 'trButt') {
    const b = a.blows[0];
    if (due('land', b.L)) { Fx.dust({ x: st.x + dir * 10, y: tv.y, dir: -dir, n: 6, t0: b.L }); Sfx.play('trThud', b.L - t); V.shake = { t0: b.L, amp: 1.5 }; }
  }
  if (a.id === 'trHooks') a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    // a spit of static off the horn into him on each hook; the toss's is bigger
    if (due('h' + i, b.L)) {
      const pose = a.move.blows[i].keys.find(k => k[0] === 0)[1], [hx, hy] = at(pose, trHornFront), big = i === 4;
      Fx.kind('trBolt', { bolts: [[hx, hy, tv.x + 2, tv.y - 18 - (big ? 6 : 0)]].concat(big ? [[hx, hy, tv.x - 4, tv.y - 30]] : []), seed: 30 + i, t0: b.L, life: 0.3, sp: big ? 1 : 1.6, max: big ? 3 : 2, forks: 0.2, thin: !big });
      Sfx.play(big ? 'trCrack' : 'trZap', b.L - t);
      if (big) { glow(b.L, tv.x, tv.y - 22, 36, 0.3, 0.2); Fx.dust({ x: st.x + dir * 8, y: tv.y, dir: -dir, n: 5, t0: b.L }); }
    }
  });
  if (a.id === 'trStamp') a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    const big = i === 2, travel = big ? 0.16 : 0.14, T = b.L - travel, [fx] = at(a.move.blows[i].keys.find(k => k[0] < 0 && k[0] > -0.2)[1], trFore);
    if (due('s' + i, T)) {
      const e = { x0: av.x + (fx - st.x), x1: tv.x + 8, y: av.y + 1, y1: tv.u.y + 1, dur: travel, big, seed: 60 + i * 13, t0: T };
      Fx.dust({ x: e.x0, y: av.y, dir: 1, n: big ? 8 : 5, t0: T }); Fx.dust({ x: e.x0, y: av.y, dir: -1, n: big ? 6 : 3, t0: T });
      Fx.kind('trCrawl', Object.assign({ life: travel + 0.22 }, e));
      Fx.kind('trScorch', { x: e.x0, y: av.y + 1, n: big ? 6 : 4, k: big ? 1.4 : 1, seed: 70 + i, t0: T, life: big ? 1.1 : 0.8 });
      Fx.kind('trScorch', { x: e.x1, y: tv.y + 1, n: big ? 5 : 3, k: big ? 1.2 : 0.8, seed: 75 + i, t0: b.L, life: big ? 1.0 : 0.7 });
      Sfx.play('trThud', T - t); Sfx.play(big ? 'trCrack' : 'trZap', b.L - t);
      glow(T, e.x0, av.y - 10, big ? 40 : 26, big ? 0.35 : 0.22, 0.2);
      glow(b.L, tv.x, tv.y - 16, big ? 48 : 30, big ? 0.4 : 0.25, 0.22);
      if (big) V.shake = { t0: T, amp: 2.5 };
    }
    if (big && due('bellow', b.L - 0.6)) Sfx.play('trHum', b.L - 0.6 - t);
  });
  if (a.id === 'trCharge') {
    const b = a.blows[0], T0 = a.t0;
    // pawing: grit dragged back off the floor, a buzz as the horns fill
    [[0.38, 0], [0.78, 1], [1.18, 2]].forEach(([w, i]) => { if (due('paw' + i, T0 + w)) { Fx.dust({ x: av.x + dir * 8, y: av.y, dir: -dir, n: 4, t0: T0 + w }); Sfx.play('trScrape', T0 + w - t); } });
    if (due('hum', T0 + 0.3)) Sfx.play('trHum', T0 + 0.3 - t);
    if (due('hum2', T0 + 0.95)) Sfx.play('trHum', T0 + 0.95 - t);
    // (more moves, Thunder Ram) a hard snort as it drops its head
    if (due('snort', T0 + 1.3)) { Sfx.play('trSnort', T0 + 1.3 - t); Fx.dust({ x: av.x + dir * 16, y: av.y, dir, n: 3, t0: T0 + 1.3 }); }
    if (due('lit', T0 + 0.9)) V.lights.push({ follow: av, x: av.x, y: av.y - 40, r: 34, col: [150, 110, 255], a: 0.22, t0: T0 + 0.9, life: b.L - T0 - 0.9 });
    if (due('go', b.L - 0.5)) { Fx.dust({ x: av.x - dir * 10, y: av.y, dir: -dir, n: 7, t0: b.L - 0.5 }); Sfx.play('dash', b.L - 0.5 - t); }
    if (due('hit', b.L)) { Sfx.play('trThud', b.L - t); V.shake = { t0: b.L, amp: 3 }; Fx.dust({ x: tv.x + dir * -6, y: tv.y, dir: dir, n: 7, t0: b.L }); }
    if (due('skid', b.L + 0.2)) { Fx.dust({ x: tv.x + dir * 8, y: tv.y, dir: -dir, n: 8, t0: b.L + 0.2 }); Fx.dust({ x: tv.x + dir * 14, y: tv.y, dir: -dir, n: 6, t0: b.L + 0.36 }); }
    // the charge goes off: a perfect block (or a dodge in time) and it grounds itself harmlessly into the floor at its
    // feet; anything less and it goes into him (the Stun). A clean press can still come up to the clean window
    // after the landing, so the choice waits for that.
    if (t >= b.L - 0.03 && !a.fired.has('dis')) {
      const g = b.grade, safe = (g === 'clean' || (b.key === 'dodge' && (g === 'clean' || g === 'good')));
      const late = t >= b.L + V.F.win.clean + 0.01;
      if (safe || (g && g !== 'clean') || late) {
        a.fired.add('dis');
        // (from where its horns are now: the press may come a moment after the landing, when it is already driving on)
        const T = Math.max(t, b.L), P0 = av.p || ART.ram.poses.idle, hf = trHornFront(P0), ht = trHornTop(P0), hx = av.x + hf.x * fl, hy = av.y + av.lift + hf.y, tx = av.x + ht.x * fl, ty = av.y + av.lift + ht.y;
        if (safe) {
          Fx.kind('trBolt', { bolts: [[hx, hy, hx + dir * 6, av.y + 1], [tx, ty, hx - dir * 6, av.y + 1]], seed: 81, t0: T, life: 0.3, sp: 1.3, max: 2, forks: 0.3, floorY: av.y + 1 });
          Fx.kind('trScorch', { x: hx, y: av.y + 1, n: 5, k: 1.1, seed: 83, t0: T, life: 0.8 });
          Sfx.play('trZap', T - t); glow(T, hx, av.y - 6, 28, 0.25, 0.18);
        } else {
          Fx.kind('trBolt', { bolts: [[hx, hy, tv.x, tv.y - 22], [tx, ty, tv.x - 6, tv.y - 34], [hx, hy, tv.x + 4, tv.y - 8], [tx, ty, tv.x - 12, tv.y - 16]], seed: 91, t0: T, life: 0.27, sp: 1.25, forks: 0.45 });
          Fx.kind('trCrawl', { x0: tv.x, x1: tv.x - dir * 26, y: tv.y + 1, dur: 0.1, seed: 97, t0: T + 0.02, life: 0.3 });
          Sfx.play('trCrack', T - t); glow(T, tv.x, tv.y - 22, 60, 0.5, 0.3);
          V.shake = { t0: T, amp: 3.5 };
        }
      }
    }
  }
};

// ---------------------------------------------------------------- in and out (2026-12-22: it had neither)
Object.assign(TR_POSES, {
  // on at a gallop, brakes with its front feet, stands and shakes its horns till they spark
  inGal: trP({ gal: 1, run: 1, lean: 5, neck: -20, head: -26, chg: 0.35, tail: 26 }),
  inBrake: trP({ yaw: 10, lean: -13, crouch: 6, bx: -4, neck: 8, head: 6, jaw: 0.5, chg: 0.2, tail: 24 }),
  inStop: trP({ yaw: 16, lean: 5, crouch: 4, bx: 3, neck: -14, head: -14, tail: 4 }),
  inRear: trP({ yaw: 10, lean: -38, rearF: 1, crouch: -1, bx: -2, neck: 22, head: 16, jaw: 0.8, chg: 0.9, tail: 22 }),
  inLand: trP({ yaw: 14, lean: 9, crouch: 6, bx: 3, neck: -22, head: -26, chg: 1, tail: 16 }),
  // struck: thrown back on its haunches; it finds its feet, drops its horns for one more charge, takes two steps, and its front legs go
  flHit: trP({ yaw: 14, lean: -18, crouch: 3, bx: -6, rearF: 0.35, neck: 20, head: 22, hyaw: -24, jaw: 1, tail: 22 }),
  flUp: trP({ yaw: 12, lean: 3, crouch: 4, bx: -2, neck: -14, head: -16, jaw: 0.3, chg: 0.7, tail: 6 }),
  flStep: trP({ yaw: 10, run: 1, lean: 6, crouch: 5, bx: 2, neck: -22, head: -26, jaw: 0.3, chg: 0.35, tail: 2 }),
  flKnee: trP({ yaw: 16, lean: 17, crouch: 8, bx: 4, neck: -30, head: -30, jaw: 0.4, chg: 0.08, tail: -4 }),
});
ARRIVE.ram = {
  len: 2.5,
  keys: [[0, 'inGal', 0], [0.62, 'inGal', 0], [0.74, 'inBrake', 0.12, 'out'], [1.06, 'inBrake', 0], [1.2, 'inStop', 0.14, 'in'], [1.42, 'inStop', 0], [1.72, 'inRear', 0.28, 'out'], [1.86, 'inRear', 0], [1.98, 'inLand', 0.12, 'in'], [2.14, 'inLand', 0], [2.5, 'idle', 0.34]],
  at(v, s, p) {
    const run = 250, k = s < 0.66 ? 0.8 * s / 0.66 : 0.8 + 0.2 * easeOut(clamp((s - 0.66) / 0.44, 0, 1));
    if (s < 0.7) p.gait = s * 2.6;
    return { dx: Math.round(-View.dirOf(v.u) * run * (1 - k)), dy: 0 };
  },
  cues: [0.1, 0.29, 0.48].map((s, i) => [s, (V, v, t) => { Sfx.play('trThud'); Fx.dust({ x: v.x - View.dirOf(v.u) * 14, y: v.u.y, dir: -View.dirOf(v.u), n: 4, t0: t }); V.shake = { t0: t, amp: 0.8 + i * 0.4 }; }]).concat([
    [0.72, (V, v, t) => { Sfx.play('trScrape'); }],
    ...[0.76, 0.86, 0.97].map(s => [s, (V, v, t) => Fx.dust({ x: v.x + View.dirOf(v.u) * 16, y: v.u.y, dir: View.dirOf(v.u), n: 6, t0: t })]),
    [1.22, (V, v, t) => { Sfx.play('trSnort'); }],
    [1.5, (V, v, t) => { Sfx.play('trBellow'); }],
    [1.98, (V, v, t) => {
      const d = View.dirOf(v.u), x = v.x + d * 22, y = v.u.y + 1, h = trHornTop(TR_POSES.inLand), hx = v.x + h.x * (v.flip ? -1 : 1), hy = v.u.y + h.y;
      Sfx.play('trCrack'); V.shake = { t0: t, amp: 3.4 };
      for (const s of [1, -1]) { Fx.dust({ x, y, dir: s, n: 7, t0: t }); Fx.kind('trCrawl', { x0: x, x1: x + s * 46, y, dur: 0.14, seed: 41 + s, t0: t, life: 0.4 }); }
      Fx.kind('trBolt', { bolts: [[hx, hy, x + 7, y], [hx, hy, x - 9, y]], seed: 43, t0: t, life: 0.3, sp: 1.3, max: 2, forks: 0.3, floorY: y });
      Fx.kind('trScorch', { x, y, n: 6, k: 1.2, seed: 44, t0: t, life: 1 });
      V.lights.push({ x, y: y - 24, r: 80, col: [150, 110, 255], a: 0.45, t0: t, life: 0.35 });
    }]]),
};
FALL.ram = {
  len: 2.7, lie: 0.5,
  keys: [[0, 'flHit', 0.07, 'out'], [0.24, 'flHit', 0], [0.66, 'flUp', 0.36], [0.86, 'flUp', 0], [1.0, 'flStep', 0.14], [1.4, 'flStep', 0], [1.58, 'flKnee', 0.18, 'in'], [1.86, 'flKnee', 0], [2.2, 'down', 0.32, 'in'], [2.7, 'down', 0]],
  at(v, s, p) {
    const d = View.dirOf(v.u), g = clamp((s - 0.88) / 0.56, 0, 1); if (g > 0 && g < 1) p.gait = g * 1.1;
    const fz = clamp((s - 1.5) / 1.0, 0, 1); if (s > 1.4 && fz < 1) p.chg = Math.max(p.chg || 0, 0.5 * (1 - fz) * (hash2(Math.floor(s * 18), 3, 7) > 0.55 ? 1 : 0));          // (the horns fizzle out)
    return { dx: Math.round(-d * 7 * easeOut(clamp(s / 0.16, 0, 1)) + d * 17 * smooth(g)), dy: 0 };
  },
  cues: [[0.02, (V, v, t) => { Sfx.play('trGrunt'); Fx.kind('trTuft', { x: v.x, y: v.u.y - 40, dir: -View.dirOf(v.u), n: 14, floorY: v.u.y + 2, life: 1.3, seed: 6, t0: t }); }],
    [0.7, () => Sfx.play('trSnort')], [1.02, (V, v, t) => { Sfx.play('trThud'); Fx.dust({ x: v.x, y: v.u.y, dir: 1, n: 3, t0: t }); }], [1.26, (V, v, t) => { Sfx.play('trThud'); Fx.dust({ x: v.x, y: v.u.y, dir: 1, n: 3, t0: t }); }],
    [1.58, (V, v, t) => { const d = View.dirOf(v.u); Sfx.play('trGrunt'); Sfx.play('trThud'); Fx.dust({ x: v.x + d * 20, y: v.u.y, dir: d, n: 7, t0: t }); V.shake = { t0: t, amp: 1.8 }; }],
    [1.72, (V, v, t) => { const d = View.dirOf(v.u), x = v.x + d * 30; Sfx.play('trZap'); Fx.kind('trCrawl', { x0: x, x1: x + d * 34, y: v.u.y + 1, dur: 0.16, seed: 61, t0: t, life: 0.4 }); }],
    [2.2, (V, v, t) => { Sfx.play('trThud'); for (const s of [1, -1]) Fx.dust({ x: v.x + s * 20, y: v.u.y, dir: s, n: 8, t0: t }); V.shake = { t0: t, amp: 3 }; Fx.kind('trTuft', { x: v.x, y: v.u.y - 18, dir: 1, n: 8, floorY: v.u.y + 2, life: 1.2, seed: 8, t0: t }); }]],
};

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a hard snort through the nose
  trSnort(S, t) {
    S.burst(t, { dur: 0.03, f: 900, q: 1.5, gain: 0.12 });
    S.noise(t, 0.18, { filter: 'bandpass', f0: 900, f1: 380, q: 2, gain: 0.16, attack: 0.005 });
    S.scrape(t, { dur: 0.16, f0: 700, f1: 380, q: 3, gain: 0.04, flutter: 45, peak: 0.1 });
    S.tone(t, 0.12, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.035 });
  },
  trGrunt(S, t) {
    S.thump(t, { f0: 110, f1: 65, dur: 0.08, gain: 0.1 });
    S.tone(t, 0.14, { type: 'sawtooth', f0: 120, f1: 90, gain: 0.065, attack: 0.015 });
    S.noise(t, 0.1, { filter: 'lowpass', f0: 600, f1: 300, gain: 0.08 });
  },
  // a deep bleat that breaks into a roar
  trBellow(S, t) {
    S.thump(t, { f0: 100, f1: 50, dur: 0.3, gain: 0.16 });
    S.tone(t, 0.55, { type: 'sawtooth', f0: 150, f1: 95, gain: 0.075, attack: 0.04 });
    S.tone(t + 0.02, 0.5, { type: 'square', f0: 76, f1: 60, gain: 0.035, attack: 0.05 });
    S.noise(t, 0.5, { filter: 'bandpass', f0: 700, f1: 300, q: 1.5, gain: 0.07, attack: 0.06 });
    S.scrape(t + 0.15, { dur: 0.38, f0: 600, f1: 350, q: 3, gain: 0.05, flutter: 36, peak: 0.3 });
  },
  // the horns filling: a rising electric buzz
  trHum(S, t) {
    S.tone(t, 0.7, { type: 'sawtooth', f0: 70, f1: 150, gain: 0.04, attack: 0.3 });
    S.noise(t, 0.7, { filter: 'highpass', f0: 2400, f1: 5200, gain: 0.025, attack: 0.4 });
    S.scrape(t, { dur: 0.7, f0: 2000, f1: 4400, q: 2, gain: 0.03, flutter: 120, peak: 0.9 });
  },
  // a short snap of static
  trZap(S, t) {
    S.burst(t, { dur: 0.03, f: 3200, type: 'highpass', gain: 0.2 });
    S.scrape(t, { dur: 0.08, f0: 4000, f1: 2000, q: 1.5, gain: 0.07, flutter: 120, peak: 0.05 });
    S.tone(t, 0.06, { type: 'square', f0: 1800, f1: 400, gain: 0.035, attack: 0.002 });
  },
  // the thunder crack: a sharp tear, then the rumble under it
  trCrack(S, t) {
    S.burst(t, { dur: 0.05, f: 2500, type: 'highpass', gain: 0.32 });
    S.scrape(t, { dur: 0.15, f0: 4500, f1: 2000, q: 1.5, gain: 0.11, flutter: 110, peak: 0.05 });
    S.burst(t + 0.03, { dur: 0.7, f: 900, f1: 90, type: 'lowpass', gain: 0.28 });
    S.thump(t + 0.01, { f0: 75, f1: 32, dur: 0.4, gain: 0.3 });
  },
  // its weight landing
  trThud(S, t) {
    S.burst(t, { dur: 0.14, f: 500, f1: 120, type: 'lowpass', gain: 0.2 });
    S.thump(t, { f0: 90, f1: 42, dur: 0.2, gain: 0.32 });
    S.debris(t + 0.02, 2, 0.08, 1200, 2400, 0.025);
  },
  trScrape(S, t) {
    S.burst(t, { dur: 0.025, f: 1600, q: 1.5, gain: 0.07 });
    S.scrape(t, { dur: 0.22, f0: 1400, f1: 700, q: 2, gain: 0.08, flutter: 45, peak: 0.12 });
    S.debris(t + 0.05, 2, 0.12, 1500, 3000, 0.02);
  },
});

// its numbers: storm violet, white-hot at the top, heavy and upright
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.ram = {
  slant: 0.06, line: '#0c0620', drop: '#24124a',
  fill: ['#ffffff', '#e4dcff', '#a88aff', '#6a44d0', '#2a1660'],
};

// (smoothing pass, 2026-12-06) keys run on, holds settle, ears and tail drag
smoothArt(ART.ram, { lag: { ear: 0.05, tail: 0.07 }, hold: { crouch: 1, head: 3, lean: 1 } });
