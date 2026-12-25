'use strict';
// Cinder Beetle (area 2 act 1): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// A heavy beetle of the Ashfall Steppe, bigger than the hero and low, built like a rhinoceros beetle:
//  - a great domed shell (the two wing cases), near-black and charred, split down the middle by a seam that glows
//    like a coal, with cracks across it that glow too: its one accent, ember orange;
//  - a thick shield over its front with one long horn sweeping up and forward (its clear feature), and a short
//    horn under it on the head, the two like a pair of tongs;
//  - six thick legs, spined along the shins, carrying the body low;
//  - while its shell is hot, a low sheet of fire burns along the top of it (skBlaze, one body, wispy at the top);
//    when it has let its heat out (Cinder Burst) the shell goes dull and only smoke rises off it.
//
// Its skeleton: the body is one rigid piece (a beetle doesn't bend) that pitches about its hind hips and slides
// forward and back over its six planted feet; each leg is two bones found between hip and foot. The wing cases
// hinge at the front of the shell and lift and spread to open; under them the inside glows. A bombardier's tail
// tip curls forward under the belly to spray.
//
// Pose channels:
//   adv     0 at home, 1 at the place it strikes from          fwd   the body slid forward over its feet
//   lift    how high the legs hold the body                    pitch nose up (degrees), about the hind hips
//   horn    the horn and head tipped up (degrees)              mand  the mandibles open 0..1
//   open    the wing cases lifted open 0..1                    curl  the tail tip curled forward under it 0..1
//   heat    how hot the shell glows 0..1 (its state shows here too: ART.beetle.state)
//   fold    the legs drawn in (beaten)                         splay the legs thrown out (struck)
//   gait    set by the view: the distance walked                flick the fire's own clock (idle)
// (plan 27, its remake: js/foes/beetle2-*.js)
//   yaw     turned about the upright (degrees: 0 faces the party, 90 faces the viewer, 180 its back to the party)
//   swell   the shell swollen with a breath 0..1                vents the holes down its sides opened 0..1
//   pvx     where the body pitches about (x: -14 the hind hips, 15 the front legs: a handstand)
//   hl hk   the hind legs lifted onto the ball behind it 0..1, and pushed back (kicked) by hk
//   hh      the horn's heat in steps (0 cold, 1-3 its thirds lit from the base, 4 white)
//   sink    how far it is under the floor (what is under is cut away)     step  a stride of its own (the gait added)
//   drain   the cold running from the horn back to the tail as it dies 0..1

const CB = {
  tilt: 0.5,
  pal: {
    shell: [['#020101', '#070404', '#0e0807', '#170d0b', '#231512', '#36201a', '#5a3428'], 'body', 6],
    plate: [['#030202', '#080505', '#110a09', '#1c110e', '#2c1a15', '#42281f', '#66402e'], 'body', 6],
    belly: [['#060404', '#110a08', '#1e130e', '#2e1d15', '#42291c'], 'body', 2],
    leg: [['#030202', '#0b0706', '#160e0b', '#241712', '#38241b', '#52362a'], 'body', 6],
    horn: [['#050303', '#120b08', '#22150f', '#3a2418', '#5a3a26', '#86573a', '#b47c52'], 'bone', 6],
    core: [['#2a0604', '#6a1406', '#b8300a', '#f06a14', '#ffaa3a', '#ffde8a', '#fff6d8'], 'body', 9],
  },
  light: { eye: '#ffb050', glow: '#ff7a20' },
  ember: ['#3a0a06', '#7a1a0a', '#c43a10', '#f07a22', '#ffc05a', '#fff0c0'].map(PK),
  ash: ['#0e0c0c', '#2a2422', '#4a403c', '#6e625a'].map(PK), lip: PK('#6a4434'),
};
const CB_BASE = { adv: 0, fwd: 0, lift: 10, pitch: 0, horn: 0, mand: 0.2, open: 0, curl: 0, heat: 0.75, fold: 0, splay: 0, gait: 0, flick: 0,
  yaw: 0, swell: 0, vents: 0, pvx: -14, hl: 0, hk: 0, hh: 0, sink: 0, step: 0, drain: 0 };
const cbPose = o => Object.assign({}, CB_BASE, o);

// ---------------------------------------------------------------- the skeleton
const cbV = (x, h, d) => ({ x, h, d });
const cbAdd = (a, b, k = 1) => ({ x: a.x + b.x * k, h: a.h + b.h * k, d: a.d + b.d * k });
const cbSub = (a, b) => ({ x: a.x - b.x, h: a.h - b.h, d: a.d - b.d });
const cbLen = a => Math.hypot(a.x, a.h, a.d);
const cbNorm = a => { const l = cbLen(a) || 1; return { x: a.x / l, h: a.h / l, d: a.d / l }; };
const cbMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), h: lerp(a.h, b.h, k), d: lerp(a.d, b.d, k) });
const CB_PIV = { x: -14, h: 4 };          // the hind hips, in the body's own frame (h from the underside of the shell)
// A point of the body (its own frame: x forward, h up from the underside, d toward the viewer) where it is now.
function cbBody(p) {
  const a = (p.pitch || 0) * D2R, c = Math.cos(a), s = Math.sin(a), px = p.pvx == null ? CB_PIV.x : p.pvx, sk = p.sink || 0;
  return (x, h, d) => { const dx = x - px, dh = h - CB_PIV.h; return cbV(px + dx * c - dh * s + (p.fwd || 0), CB_PIV.h + dx * s + dh * c + (p.lift || 0) - sk, d); };
}
// a direction in the body's frame, turned with it
function cbDir(p, x, h, d) { const a = (p.pitch || 0) * D2R; return cbNorm(cbV(x * Math.cos(a) - h * Math.sin(a), x * Math.sin(a) + h * Math.cos(a), d)); }
// the shell's thickness along its length (x from -32 at the tail end to 8 at the front)
// (plan 27) CB_SW: how swollen it is now (set while it is drawn or measured: its breath in Bellows)
let CB_SW = 1;
const cbShellR = x => { const k = clamp((x + 32) / 40, 0, 1); return (7 + 9.5 * Math.sin(Math.PI * Math.min(1, k * 0.82 + 0.1))) * CB_SW; };
// A point on one wing case (sg: -1 far, 1 near), opened: it swings up about the hinge at its front and out to its side
function cbCase(p, sg) {
  const B = cbBody(p), o = clamp(p.open || 0, 0, 1.2), up = o * 22 * D2R, out = o * 62 * D2R;
  return (x, h, d) => {
    // up about the hinge (x 6, h 10): the rear end rises
    const hx = 6, hh = 10, dx = x - hx, dh = h - hh;
    let X = hx + dx * Math.cos(up) - dh * Math.sin(up), H = hh + dx * Math.sin(up) + dh * Math.cos(up), Dd = d;
    // and out to its side about the seam
    const r = H - 4, dd = Dd * sg;
    H = 4 + r * Math.cos(out) - dd * Math.sin(out); Dd = sg * (dd * Math.cos(out) + r * Math.sin(out));
    return B(X, H, Dd);
  };
}
// the six legs: hip in the body's frame, foot on the floor (forward, out), each a pair of bones
const CB_LEGS = [
  { hx: 15, fx: 28, fd: 15, grp: 0 },          // front
  { hx: 3, fx: 6, fd: 17, grp: 1 },            // middle
  { hx: -11, fx: -22, fd: 15, grp: 0 },        // hind
];
// (plan 27, Slag Ball) the ball under its hind feet: on the floor behind its tail end, rolled back and forth by hk
function cbBallC(p) { const B = cbBody(p), te = B(-32, 5, 0); return cbV(te.x - 12 - (p.hk || 0) * 7, 7 - (p.sink || 0), 0); }
function cbLegs(p) {
  const B = cbBody(p), out = [], fold = clamp(p.fold || 0, 0, 1), spl = p.splay || 0;
  for (const sg of [-1, 1]) CB_LEGS.forEach((L, i) => {
    const grp = (L.grp + (sg > 0 ? 1 : 0)) % 2;
    // a tripod gait: half the feet planted while the other half swing through
    const f = (((p.gait || 0) + (p.step || 0) + grp * 0.5) % 1 + 1) % 1, S = 3.8;
    const fx = f < 0.5 ? lerp(S, -S, f / 0.5) : lerp(-S, S, (f - 0.5) / 0.5), lf = f < 0.5 ? 0 : Math.sin(Math.PI * (f - 0.5) / 0.5) * 3;
    const hip = B(L.hx, 3, sg * 9);
    let foot = cbV(L.fx + fx + spl * (i - 1) * 4, lf + spl * 4 - (p.sink || 0), sg * (L.fd + spl * 5));
    // beaten: the legs drawn in under the body
    foot = cbMix(foot, B(L.hx + (i - 1) * 3, -2, sg * 13), fold);
    // (plan 27, Slag Ball) the hind feet up on the ball behind it, pushed back by hk
    if (i === 2 && p.hl) { const bc = cbBallC(p); foot = cbMix(foot, cbV(bc.x + 3.5 - (p.hk || 0) * 5, bc.h + 5.5 + (p.hk || 0) * 1.5, sg * 4.5), clamp(p.hl, 0, 1)); }
    const D = cbLen(cbSub(foot, hip)), rest = Math.hypot(L.fx - L.hx, 13, L.fd - 9), Lg = Math.max(rest * 0.56, D / 2 + 0.6);
    const mid = cbMix(hip, foot, 0.5), ax = cbNorm(cbSub(foot, hip));
    // the knee bends up and out
    let n = cbV(0, 1, sg * 0.7); const dt = n.x * ax.x + n.h * ax.h + n.d * ax.d; n = cbNorm(cbAdd(n, ax, -dt));
    const knee = cbAdd(mid, n, Math.sqrt(Math.max(0, Lg * Lg - D * D / 4)));
    out.push({ sg, i, hip, knee, foot });
  });
  return out;
}
// Where things are, as offsets on the screen from its feet (for effects): the ridge of the shell, the spray's nozzle,
// the horn's tip, the middle of its back (open)
// (plan 27) yaw: turned about the upright, so the far side comes round (90: it faces the viewer)
const cbYaw = (q, yaw) => { if (!yaw) return q; const a = yaw * D2R, c = Math.cos(a), s = Math.sin(a); return { x: q.x * c - q.d * s, h: q.h, d: q.x * s + q.d * c }; };
const cbScr = (q, yaw = 0) => { const r = cbYaw(q, yaw); return { x: -r.x, y: -r.h + r.d * CB.tilt }; };
function cbPts(p) {
  CB_SW = 1 + 0.16 * (p.swell || 0);
  const B = cbBody(p), ridge = [], Y = p.yaw || 0, S = q => cbScr(q, Y);
  for (let x = -26; x <= 4; x += 6) { const C = cbCase(p, 1); ridge.push(S(C(x, 4 + cbShellR(x) * 0.98 + 4, 0))); }
  const H = cbHorn(p), out = { ridge, ridgeX: [-26, -20, -14, -8, -2, 4], nozzle: S(cbTail(p).tip), horn: S(H.tip), hornBase: S(H.base), back: S(B(-10, 12, 0)), front: S(B(24, 6, 0)),
    mouth: S(B(30, 5, 0)), ball: S(cbBallC(p)), tailEnd: S(B(-32, 5, 0)),
    vents: [-21, -12, -3].map(x => S(cbCase(p, 1)(x, 4 + cbShellR(x) * 0.3, cbShellR(x) * 0.95))) };
  CB_SW = 1;
  return out;
}
// the tail end: the last plates of the belly, and its tip, which curls forward under the body
function cbTail(p) {
  const B = cbBody(p), c = clamp(p.curl || 0, 0, 1);
  const pts = [];
  for (let i = 0; i <= 5; i++) {
    const k = i / 5, a = (180 + c * 200 * k) * D2R;          // along a curl that turns forward under the belly
    const r = 6 + 4 * (1 - c * 0.4);
    pts.push(B(-28 + c * 6 + Math.cos(a) * r * k * 1.4 + (1 - c) * -4 * k, 3 + Math.sin(a) * r * k * 1.2 * (c > 0 ? 1 : 0.2) - c * 4 * k, 0));
  }
  return { pts, tip: pts[pts.length - 1] };
}
function cbHorn(p) {
  const B = cbBody(p), ha = (34 + (p.horn || 0)) * D2R, base = B(19, 21, 0);
  const pa = (p.pitch || 0) * D2R, dir = cbV(Math.cos(ha + pa), Math.sin(ha + pa), 0), to = cbV(Math.cos(ha + pa + 1.1), Math.sin(ha + pa + 1.1), 0);
  return { base, dir, to, tip: cbAdd(cbAdd(base, dir, 22), to, 8) };
}

// (plan 27, its arrival) cut away whatever is under the floor: each pixel of the depth buffer knows its own height
// (from where it is on screen and how near it is), so the cut follows the body's real shape (as the Rockjaw's)
function cbCut(cut) {
  const S = GC.SC, T = GC.MO.T, Bx = S.b, SW = PR.SW, kk = 1 / T + T;
  for (let y = Math.max(0, Bx[1]); y <= Bx[3]; y++) {
    const ys = y + PR.oy + 0.5;
    for (let x = Math.max(0, Bx[0]); x <= Bx[2]; x++) {
      const i = y * SW + x;
      if (!S.m[i]) continue;
      if ((S.z[i] / 0.9 - ys / T) / kk < cut) { S.m[i] = 0; S.z[i] = -1e6; }
    }
  }
}

// ---------------------------------------------------------------- drawing
function cbDraw(p, st, o = {}) {
  const M = GC.M, R = CB, B = cbBody(p), Y = p.yaw || 0;
  CB_SW = 1 + 0.16 * (p.swell || 0);
  const W = q => { const r = cbYaw(q, Y); return { x: -r.x, y: r.d, u: r.h }; }, Wd = v => { const r = cbYaw(v, Y); return { x: -r.x, y: r.d, u: r.h }; };
  const K = scStart(st, CB, [-68, -104, 66, 30], Math.floor((p.flick || 0) * 10), 0);
  const heat = clamp(p.heat || 0, 0, 1), o1 = clamp(p.open || 0, 0, 1.2);

  // the legs: thigh and shin, the shin spined along its back edge, a hooked claw at the foot
  const legs = cbLegs(p), spines = [];
  const leg = q => {
    M.mass(W(q.hip), W(q.knee), 3.6, 2.8, 'leg', 1.5);
    M.mass(W(q.knee), W(q.foot), 2.8, 1.4, 'leg', 1.5);
    M.ball(W(q.knee), 2.9, 'leg', 1.6);
    const sh = cbNorm(cbSub(q.foot, q.knee));
    for (const k of [0.3, 0.6]) { const at = cbMix(q.knee, q.foot, k); spines.push(M.horn(W(at), Wd(cbNorm(cbAdd(cbV(0, 1, 0), sh, -0.4))), Wd(cbV(-sh.x, 0, 0)), 3, 0.7, 'leg', 2, 1)); }
    M.horn(W(q.foot), Wd(cbNorm(cbAdd(sh, cbV(0, -1, 0), 0.5))), Wd(cbV(sh.x, 0, 0)), 3, 0.8, 'leg', 2, 1.2);
  };
  legs.filter(q => q.sg < 0).forEach(leg);

  // the belly under the shell, and the tail end (curled forward under it to spray)
  M.mass(W(B(-22, 3, 0)), W(B(12, 3, 0)), 7, 8, 'belly', 0.6);
  const T = cbTail(p);
  for (let i = 0; i < T.pts.length - 1; i++) M.mass(W(T.pts[i]), W(T.pts[i + 1]), 5 - i * 0.6, 4.4 - i * 0.6, 'belly', 0.8);

  // opened, the inside glows: a body of coals under the lifted cases
  if (o1 > 0.04) for (let x = -24; x <= 4; x += 7) M.ball(W(B(x, 6, 0)), 6 + 2 * Math.sin((x + 24) / 28 * Math.PI), 'core', 0.2);

  // the two wing cases: one great dome, split down the middle
  const cases = [];
  for (const sg of [-1, 1]) {
    const C = cbCase(p, sg);
    cases.push(C);
    for (let x = -30; x <= 6; x += 3) { const r = cbShellR(x); M.mass(W(C(x, 4 + r * 0.42, sg * r * 0.36)), W(C(x + 3, 4 + cbShellR(x + 3) * 0.42, sg * cbShellR(x + 3) * 0.36)), r * 0.86, cbShellR(x + 3) * 0.86, 'shell', 1.7); }
  }
  // the shield over its front: thick, rounded, its rim rolled
  M.mass(W(B(5, 10, 0)), W(B(17, 12, 0)), 12.5, 10.5, 'plate', 1.9);
  for (const sg of [-1, 1]) M.mass(W(B(7, 9, sg * 5)), W(B(19, 8, sg * 6)), 8.5, 6.5, 'plate', 1.8);
  // the head under it, the short horn, the mandibles
  const hh = (p.horn || 0) * 0.5;
  const HD = (x, h, d) => B(22 + x * Math.cos(hh * D2R) - h * Math.sin(hh * D2R), 6 + x * Math.sin(hh * D2R) + h * Math.cos(hh * D2R), d);
  M.mass(W(HD(0, 0, 0)), W(HD(5, -0.5, 0)), 5.6, 4.6, 'plate', 1.6);
  M.horn(W(HD(5, 1.5, 0)), Wd(cbDir(p, 1, 0.25 + hh * 0.01, 0)), Wd(cbDir(p, 0.3, 1, 0)), 11, 2.2, 'horn', 3, 1.4);
  const md = clamp(p.mand || 0, 0, 1);
  for (const sg of [-1, 1]) M.horn(W(HD(6, -3, sg * 2.4)), Wd(cbDir(p, 1, -0.2, sg * (0.25 + md * 0.6))), Wd(cbDir(p, 0, 0, -sg)), 6, 1.4, 'horn', 2, 1.4);
  // the great horn, from the top of the shield, up and forward, curling back at the tip
  const H = cbHorn(p);
  M.mass(W(cbAdd(H.base, H.dir, -4)), W(H.base), 5, 4.4, 'plate', 1.8);
  const tip = M.horn(W(H.base), Wd(H.dir), Wd(H.to), 30, 4.2, 'horn', 5, 1.5);
  legs.filter(q => q.sg > 0).forEach(leg);
  // (plan 27, its arrival) under the floor: cut away what is below it
  const sunk = (p.sink || 0) > 0.3;
  if (sunk) cbCut(0.4);
  M.flush(1.05);
  if (sunk) st.glow = st.glow.filter(g => g.y < 2);
  if ((p.sink || 0) > 16) { CB_SW = 1; sprKeep(st, true, o.tint, '#ffd8b0'); return; }

  // ---- after the flush: the seam and the cracks glowing like coals, brighter the hotter it is
  const E = R.ember, lv = k => E[clamp(Math.round(k), 0, E.length - 1)];
  // (plan 27, its fall) the cold runs from the horn back to the tail: the heat at a place along it
  const dr = clamp(p.drain || 0, 0, 1), heatAt = x => (dr > 0 ? heat * clamp((44 - dr * 90 - x) / 10, 0, 1) : heat);
  // a point on a case's surface: along its length (x), round from the seam (th radians, 0 the top of its half)
  const surf = (sg, x, th, k = 0.97) => { const r = cbShellR(x); return cases[sg > 0 ? 1 : 0](x, 4 + r * 0.42 + r * k * Math.cos(th), sg * (r * 0.36 + r * k * Math.sin(th))); };
  // the grooves along each case: dark furrows from front to back, a lit edge beside each where the light falls
  for (const sg of [1, -1]) for (const th of [0.5, 0.95, 1.4]) for (let x = -28; x < 4; x += 2) {
    M.line(W(surf(sg, x, th)), W(surf(sg, x + 2, th)), R.ash[0], 1.6, true);
    if (sg > 0 && th < 1) M.line(W(surf(sg, x, th - 0.16)), W(surf(sg, x + 2, th - 0.16)), CB.lip, 1.6, true);
  }
  // the seam down the middle, glowing like a coal
  for (let x = -29; x < 5; x += 1) M.line(W(surf(1, x, -0.42)), W(surf(1, x + 1, -0.42)), lv(heatAt(x) * 4 + 0.6 + (hash2(x, 2, 5) > 0.7 ? 0.7 : 0)), 2.2, true);
  // cracks: broken lines running back and down across each case from the seam, glowing, the hotter the brighter
  const crack = (sg, x, th, dx, dth, len, seed, hot) => {
    for (let s = 0; s < len; s++) {
      const x2 = x + dx + (hash2(seed, s, 9) - 0.5) * 1.6, th2 = th + dth + (hash2(seed, s, 8) - 0.5) * 0.14;
      M.line(W(surf(sg, x, th)), W(surf(sg, x2, th2)), lv(heatAt(x) * hot + 0.3 - s * 0.3), 2, true);
      if (s === 1 && hash2(seed, 5, 2) < 0.6) crack(sg, x2, th2, -dx * 0.8 + 0.6, dth * 0.8, len - 3, seed + 17, hot - 0.6);
      x = x2; th = th2;
    }
  };
  for (const [sg, n] of [[1, 3], [-1, 2]]) for (let i = 0; i < n; i++) {
    const sd = i * 7 + (sg > 0 ? 0 : 50);
    crack(sg, -25 + i * (28 / n) + hash2(sd, 1, 3) * 4, 0.05 + hash2(sd, 2, 3) * 0.35, (hash2(sd, 3, 3) - 0.5) * 2.2, 0.2 + hash2(sd, 4, 3) * 0.1, 2 + Math.floor(hash2(sd, 5, 3) * 3), sd, 3);
  }
  // its eyes: two small ember points under the shield
  M.eye(W(HD(2, 2, 3.8)), Wd(cbDir(p, 0.6, 0, 1)), 1, 2, 0.3 + 0.4 * heatAt(30));
  // the feelers: short, clubbed, from under the shield
  for (const sg of [1, -1]) M.hair(W(HD(3, 3, sg * 3)), Wd(cbDir(p, 1, 0.8, sg * 0.5)), 7, R.ash, 0.5, 1, 0.04, 2);
  // the horn's tip and the seam's front catch the heat
  M.dot(tip, E[heatAt(40) > 0.5 ? 3 : 2], 2.4);
  if (heatAt(-8) > 0.3) { M.glow(W(cases[1](-8, 4 + cbShellR(-8), 0)), 6 + 6 * heatAt(-8), 0.08 + 0.12 * heatAt(-8), R.light.glow); }
  if (o1 > 0.2) M.glow(W(B(-10, 10, 0)), 10 + 6 * o1, 0.25 * o1, '#ffb050');
  // (plan 27, Steam Whistle) the holes down its side, opened: dark mouths in the shell, their rims hot white
  const vo = clamp(p.vents || 0, 0, 1);
  if (vo > 0.05) {
    const sg = Math.cos(Y * D2R) >= 0 ? 1 : -1;
    for (const x of [-21, -12, -3]) {
      const r = cbShellR(x), c = cases[sg > 0 ? 1 : 0](x, 4 + r * 0.3, sg * r * 0.95), ax = W(c), rr = 0.8 + 1.7 * vo;
      for (let a = 0; a < 16; a++) { const an = a / 16 * TAU, e = { x: ax.x + Math.cos(an) * (rr + 0.9), y: ax.y + 0.4, u: ax.u + Math.sin(an) * (rr + 0.9) * 0.8 }; M.dot(e, a % 3 ? E[4] : E[5], 3); }
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j * 1.4 <= rr * rr) M.dot({ x: ax.x + i, y: ax.y + 0.6, u: ax.u + j * 0.8 }, Math.abs(i) + Math.abs(j) < rr - 0.6 ? '#120a08' : E[2], 3);
      M.glow(ax, 3 + 3 * vo, 0.25 * vo, '#ffe8c0');
    }
  }
  // (plan 27, Brand Toss) the horn heating, a third at a time from its base, then white from end to end
  const hht = clamp(p.hh || 0, 0, 4);
  if (hht > 0.05) {
    const n = 14, P = s => cbAdd(cbAdd(H.base, H.dir, 23 * s), H.to, 8 * s * s);
    for (let i = 0; i < n; i++) {
      const s = i / n, lit = clamp(hht - s * 3, 0, 1), white = clamp(hht - 3, 0, 1);
      if (lit <= 0.02 && white <= 0) continue;
      const k = white > 0 ? 4 + white * 1.2 : 2 + lit * 2.3 - s * 0.6;
      M.line(W(P(s)), W(P(s + 1 / n)), lv(k), 3, true);
      if (s < 0.7) M.line(W(cbAdd(P(s), cbV(0, 1.2, 0))), W(cbAdd(P(s + 1 / n), cbV(0, 1.2, 0))), lv(k - 1), 3, true);
    }
    const tp = W(P(Math.min(1, hht / 3)));
    M.glow(tp, 5 + 4 * clamp(hht - 2, 0, 2), 0.12 + 0.1 * hht, hht >= 3.5 ? '#fff4d0' : '#ff9a40');
  }
  CB_SW = 1;
  sprKeep(st, true, o.tint, '#ffd8b0');
}

// ---------------------------------------------------------------- poses
const CB_POSES = {
  idle: cbPose({}),
  home: cbPose({}),
  // ---- walking in: heavy, low, its weight rolling over its legs
  walk0: cbPose({ adv: 0.04, lift: 9, pitch: -2, fwd: 1 }),
  walk1: cbPose({ adv: 0.55, lift: 9, pitch: -3, fwd: 2, horn: -4 }),
  walk2: cbPose({ adv: 1, lift: 10, pitch: 0, fwd: 0 }),
  back: cbPose({ adv: 0.08, lift: 10, pitch: 1, fwd: -1 }),
  // ---- Horn Heave: horn lowered, it rocks back on its legs and forward and back again, drives in low under him,
  // and heaves the horn up through him
  hvLow: cbPose({ adv: 1, lift: 8, pitch: -8, fwd: -1, horn: -14, heat: 0.85 }),
  // (more moves, Cinder Beetle) a first, shallower rock back and forward before the deep one
  hvRock1a: cbPose({ adv: 1, lift: 8, pitch: -4, fwd: -7, horn: -15, heat: 0.88, mand: 0.4 }),
  hvRock2a: cbPose({ adv: 1, lift: 6, pitch: -11, fwd: 1, horn: -20, heat: 0.95, mand: 0.6 }),
  hvRock1: cbPose({ adv: 1, lift: 7, pitch: -3, fwd: -11, horn: -18, heat: 0.9, mand: 0.6 }),
  hvRock2: cbPose({ adv: 1, lift: 4, pitch: -14, fwd: -1, horn: -24, heat: 1, mand: 0.8 }),
  hvDrive: cbPose({ adv: 1, lift: 5, pitch: -15, fwd: 9, horn: -20, heat: 1 }),
  hvHeave: cbPose({ adv: 1, lift: 12, pitch: 18, fwd: 11, horn: 26, heat: 1, mand: 0.2 }),
  hvHeaveF: cbPose({ adv: 1, lift: 13, pitch: 22, fwd: 10, horn: 32, heat: 0.9 }),
  hvSettle: cbPose({ adv: 1, lift: 10, pitch: 3, fwd: 3, horn: 4 }),
  // ---- Shield Shove: back on its legs, then its whole front driven into him, four times
  shBack1: cbPose({ adv: 1, lift: 9, pitch: -3, fwd: -6, horn: -6 }),
  shPush1: cbPose({ adv: 1, lift: 8, pitch: -7, fwd: 8, horn: -10 }),
  shFol1: cbPose({ adv: 1, lift: 9, pitch: -4, fwd: 6, horn: -6 }),
  shBack2: cbPose({ adv: 1, lift: 9, pitch: -2, fwd: -4, horn: -4 }),
  shPush2: cbPose({ adv: 1, lift: 8, pitch: -6, fwd: 7, horn: -8 }),
  shFol2: cbPose({ adv: 1, lift: 9, pitch: -4, fwd: 5, horn: -6 }),
  shBack3: cbPose({ adv: 1, lift: 9, pitch: -3, fwd: 0, horn: -5 }),
  shPush3: cbPose({ adv: 1, lift: 8, pitch: -7, fwd: 8, horn: -9 }),
  shFol3: cbPose({ adv: 1, lift: 9, pitch: -4, fwd: 6, horn: -6 }),
  shBack4: cbPose({ adv: 1, lift: 12, pitch: 6, fwd: -7, horn: 8, heat: 1 }),
  shBack4b: cbPose({ adv: 1, lift: 13, pitch: 10, fwd: -10, horn: 12, heat: 1, mand: 0.7 }),
  shPush4: cbPose({ adv: 1, lift: 7, pitch: -10, fwd: 11, horn: -12, heat: 1 }),
  shFol4: cbPose({ adv: 1, lift: 8, pitch: -8, fwd: 10, horn: -10 }),
  shSettle: cbPose({ adv: 1, lift: 10, pitch: -1, fwd: 2 }),
  // ---- Scald Spray: it rears on its hind legs, curls its tail end forward under its belly, and blasts
  spRise: cbPose({ lift: 13, pitch: 12, horn: 6, curl: 0.2 }),
  spCurl: cbPose({ lift: 15, pitch: 18, horn: 8, curl: 0.75, heat: 0.9 }),
  spAim: cbPose({ lift: 16, pitch: 22, horn: 10, curl: 1, heat: 1, mand: 0.6 }),
  spBlast1: cbPose({ lift: 15, pitch: 17, fwd: -4, horn: 4, curl: 1, heat: 1 }),
  spHold1: cbPose({ lift: 15, pitch: 19, fwd: -3, horn: 6, curl: 1, heat: 0.9 }),
  spAim2: cbPose({ lift: 16, pitch: 24, fwd: 0, horn: 12, curl: 1, heat: 1, mand: 0.7 }),
  spBlast2: cbPose({ lift: 15, pitch: 16, fwd: -6, horn: 2, curl: 1, heat: 1 }),
  spHold2: cbPose({ lift: 15, pitch: 17, fwd: -5, horn: 4, curl: 1, heat: 0.9 }),
  spDown: cbPose({ lift: 11, pitch: 4, fwd: -2, curl: 0.2 }),
  // ---- Cinder Burst: it rears, the cases split and lift, the fire inside roars up; it slams down and the fire
  // runs along the floor; it heaves up again as the fire bursts under him; the cases close on a cooled shell
  buRear: cbPose({ lift: 13, pitch: 12, horn: 10, heat: 1 }),
  buSplit: cbPose({ lift: 15, pitch: 18, horn: 14, open: 0.35, heat: 1, mand: 0.5 }),
  buOpen: cbPose({ lift: 16, pitch: 24, horn: 18, open: 1, heat: 1, mand: 0.8 }),
  buHigh: cbPose({ lift: 18, pitch: 30, horn: 22, open: 1.1, heat: 1, mand: 1 }),
  buSlam: cbPose({ lift: 6, pitch: -12, fwd: 4, horn: -10, open: 0.9, heat: 1 }),
  buSlamF: cbPose({ lift: 5, pitch: -14, fwd: 5, horn: -12, open: 0.85, heat: 1 }),
  buPress1: cbPose({ lift: 9, pitch: -5, fwd: 2, horn: -4, open: 0.75, heat: 1 }),
  buPress2: cbPose({ lift: 5, pitch: -15, fwd: 6, horn: -12, open: 0.9, heat: 1 }),
  buGather: cbPose({ lift: 9, pitch: -4, fwd: 2, horn: 4, open: 1, heat: 1 }),
  buHeave: cbPose({ lift: 13, pitch: 14, fwd: 4, horn: 20, open: 1.05, heat: 1, mand: 0.8 }),
  buHeaveF: cbPose({ lift: 13, pitch: 12, fwd: 3, horn: 16, open: 0.9, heat: 0.8 }),
  buClose: cbPose({ lift: 9, pitch: 0, fwd: 0, horn: -2, open: 0, heat: 0.12 }),
  // ---- Cinder Flick (more moves, Cinder Beetle): it settles its weight forward, digs its horn and front into the
  // burning grit under it, and heaves the whole front up to fling a clod; then digs and hurls again, flatter and harder
  fkSet: cbPose({ lift: 9, pitch: -3, fwd: 2, horn: -6, heat: 0.85 }),
  fkDig: cbPose({ lift: 6, pitch: -13, fwd: 7, horn: -26, heat: 0.95, mand: 0.7 }),
  fkFling: cbPose({ lift: 13, pitch: 14, fwd: -3, horn: 28, heat: 1, mand: 0.3 }),
  fkFol: cbPose({ lift: 12, pitch: 9, fwd: -2, horn: 18, heat: 0.95, mand: 0.4 }),
  fkDig2: cbPose({ lift: 6, pitch: -14, fwd: 8, horn: -24, heat: 1, mand: 0.8 }),
  fkFling2: cbPose({ lift: 11, pitch: 7, fwd: 4, horn: 12, heat: 1, mand: 0.2 }),
  fkFol2: cbPose({ lift: 11, pitch: 4, fwd: 5, horn: 8, heat: 0.95, mand: 0.3 }),
  fkSettle: cbPose({ lift: 10, pitch: 1, fwd: 1, horn: 0, heat: 0.8 }),
  // ---- beaten: sunk on its belly, legs drawn in, the shell cracked ajar and dark
  down: cbPose({ lift: 1, pitch: -5, fwd: 0, horn: -10, open: 0.22, heat: 0.05, fold: 1, mand: 0.6 }),
};

ART.beetle = {
  rest: 'idle',
  facing: 'left',
  poses: CB_POSES,
  stepSfx: 'cbStep',
  hitY: 22, hitX: 16, front: 32, wide: 110, mass: 1.7,
  face: { x: -27, y: -27, size: 30 },
  shoulder: p => ({ x: -22, y: -Math.round(18 + (p.lift || 10)) }),
  // struck: the front thrown up, horn back, legs splayed
  hurt: h => (h.down ? { pitch: -9, lift: 4, horn: -14, splay: 0.6 } : { pitch: 13, lift: 13, fwd: -4, horn: 18, splay: 1, mand: 1 }),
  // Standing by: heavy and nearly still, the legs shifting its weight one pair at a time; every few seconds the
  // wing cases lift a crack to let a breath of heat out and settle again; the feelers twitch. Aimed at, it lowers
  // its horn at the cursor and its cracks flare.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.7, cyc = P => q % P;
    p.flick = Math.floor(t * 30) / 30;
    p.lift += Math.sin(q * 1.1) * 0.6;
    p.fwd += Math.sin(q * 0.55) * 1.2;
    p.pitch += Math.sin(q * 0.8 + 1) * 1.2;
    p.horn += Math.sin(q * 0.6) * 4;
    p.mand += Math.max(0, Math.sin(q * 3.1)) * 0.4;
    const br = cyc(5.3);
    if (br < 1.6) { const k = smooth(clamp(br / 0.35, 0, 1)) * (1 - smooth(clamp((br - 0.9) / 0.7, 0, 1))); p.open = Math.max(p.open, 0.16 * k); p.heat = Math.min(1, p.heat + 0.25 * k); p.pitch -= 1.5 * k; }
    if (c.aimed) { p.horn -= 12; p.pitch -= 3; p.heat = 1; p.mand = 0.8; }
  },
  // its state on its body: a cooled shell is dull
  state(v, p) { if (v.u.shellCool && !v.u.down) p.heat = Math.min(p.heat, 0.1); },
  idleFx(v, t) { cbFireOn(v, t); },
  // struck: flakes of char; and if the shell is hot and the blow came in close, it flares over the striker
  hitFx(tv, t, dir, k, c) {
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: Math.round(4 + 4 * k), speed: 80, t0: t, life: 0.32, tones: ['#463024', '#201410', '#f07a22'] });
    const F = View.F, a = F && F.act;
    if (a && a.target === tv.u && !tv.u.shellCool && !a.move.ranged && a.move.kind !== 'cast' && a.scorched && !a.flared) {
      a.flared = true;
      Fx.kind('cbFlare', { x: c.x - dir * 4, y: tv.y, dir: -dir, t0: t, life: 0.45, seed: 5 + Math.floor(t * 10) % 7 });
      View.lights.push({ x: c.x, y: c.y, r: 40, col: [255, 140, 60], a: 0.3, t0: t, life: 0.22 });
      Sfx.play('cbFlare');
    }
  },
  draw: cbDraw,
};

// ---------------------------------------------------------------- the shell's fire, and its smoke when cool
// One low sheet of fire burning along the ridge of the shell (skBlaze: one body, wispy at its top, leaning back on
// the steppe wind), following the beetle wherever it goes. Cooled, it goes out and a few threads of smoke rise.
const CB_SMOKE = ['#141012', '#2c2628', '#48403e', '#6a625c'];
function cbFireOn(v, t) {
  if (v.cbF && Fx.list.includes(v.cbF)) return;
  v.cbF = Fx.kind('cbShellFire', { v, t0: t, life: 1e9 });
}
FX_KINDS.cbShellFire = (q, e, u, dt, t) => {
  const v = e.v;
  if (!v || !v.p || v.alpha <= 0) return;
  const p = v.p, P = cbPts(p), heat = clamp(p.heat || 0, 0, 1), fl = v.flip ? -1 : 1;
  const L = P.ridge.map(s => [v.x + s.x * fl, v.y + v.lift + s.y]);
  if (v.u.down && t - (v.fallT || t) > (typeof FALL !== 'undefined' && FALL.beetle ? FALL.beetle.len : 0.6)) return;
  if ((p.sink || 0) > 4) return;          // (plan 27) still under the floor
  // (plan 27, its fall) the cold running from the horn back: the fire goes out from the front of the ridge
  const dr = clamp(p.drain || 0, 0, 1), segHot = s => (dr > 0 ? clamp((44 - dr * 90 - lerp(-26, 4, s)) / 10, 0, 1) : 1);
  if (heat > 0.3 && segHot(0) > 0.05) {
    const xs = L.map(a => a[0]), ys = L.map(a => a[1]), x0 = Math.round(Math.min(...xs) - 8), x1 = Math.round(Math.max(...xs) + 14), y1 = Math.round(Math.max(...ys) + 3), y0 = y1 - 36;
    const I = clamp((heat - 0.3) / 0.6, 0, 1);
    skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
      let best = 0;
      for (let i = 0; i < L.length - 1; i++) {
        const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const d = Math.hypot(x - a[0] - dx * k, (y - a[1] - dy * k) * 1.4), s = (i + k) / (L.length - 1);
        // thickest over the middle of the dome, thin at the ends
        const w = 4 * Math.sin(Math.PI * clamp(s * 0.9 + 0.05, 0, 1));
        if (d < w) best = Math.max(best, I * segHot(s) * Math.min(1, 1.8 * (1 - d / w)) * (0.8 + 0.25 * Math.sin(s * 7 + 1)));
      }
      return best;
    }, { len: 6 + 10 * I, wind: 0.18, seed: 3 + (v.u.id || 0), t });
  } else {
    // three threads of smoke off the shell, curling and drifting back
    const tq = Math.floor(t * 20) / 20;
    for (let s = 0; s < 3; s++) {
      const src = L[1 + s];
      let px = null, py = null;
      for (let j = 0; j < 24; j++) {
        const a = j / 24, x = Math.round(src[0] + a * 10 + Math.sin(tq * 3 + j * 0.4 + s * 2) * a * 4), y = Math.round(src[1] - 2 - a * 30);
        if (hash2(Math.floor(tq * 4 + j * 0.2), s, 33) < 0.2) { px = null; continue; }
        if (px !== null) { q.globalAlpha = (1 - a) * 0.7; q.fillStyle = CB_SMOKE[a < 0.3 ? 2 : a < 0.6 ? 1 : 0]; q.fillRect(x, y, 1, Math.max(1, py - y)); }
        px = x; py = y;
      }
    }
    q.globalAlpha = 1;
  }
};
// The burn back: the shell flares where it was struck, one tongue of fire thrown back over the striker.
FX_KINDS.cbFlare = (q, e, u, dt, t) => {
  const I = (1 - u) * Math.min(1, dt / 0.05), x0 = Math.round(e.x - 20), y1 = Math.round(e.y + 2);
  skBlaze(q, x0, y1 - 50, 40, 52, (x, y) => {
    const dx = (x - e.x) * e.dir, d = Math.hypot(dx * 0.6, (y - (e.y - 22)) * 1.1);
    return d < 9 ? I * (1 - d / 9) : 0;
  }, { len: 14 + 10 * (1 - u), wind: 0.4 * e.dir, seed: e.seed, t });
};
// Scald Spray's jet: one burning stream from the tail tip to him, blooming where it strikes.
// e: x0 y0 (the nozzle) x1 y1 (him), dur (seconds it pours), seed
const CB_JET_FLIGHT = 0.08;
FX_KINDS.cbJet = (q, e, u, dt, t) => {
  const on = clamp(dt / 0.05, 0, 1) * (1 - clamp((dt - e.dur) / 0.2, 0, 1));
  if (on <= 0) return;
  const head = (e.ks || 0) + (1 - (e.ks || 0)) * clamp(dt / CB_JET_FLIGHT, 0, 1), xa = Math.min(e.x0, e.x1) - 14, xb = Math.max(e.x0, e.x1) + 14, ya = Math.min(e.y0, e.y1) - 40, yb = Math.max(e.y0, e.y1) + 12;
  const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L2 = dx * dx + dy * dy || 1;
  skBlaze(q, Math.round(xa), Math.round(ya), Math.round(xb - xa), Math.round(yb - ya), (x, y) => {
    const k = ((x - e.x0) * dx + (y - e.y0) * dy) / L2;
    const ks = e.ks || 0;                                   // the stream shows from where it leaves the shadow of its belly
    if (k < ks || k > Math.max(ks, head)) return 0;
    const d = Math.hypot(x - e.x0 - dx * k, y - e.y0 - dy * k), w = 2 + 3.2 * k + (k > 0.85 ? (k - 0.85) * 40 : 0);
    return d < w ? on * (0.75 + 0.25 * k) * (1 - d / w) : 0;
  }, { len: 10 + 8 * on, wind: 0.15 * (e.dir || 1), seed: e.seed, t });
};
// Cinder Burst. The column: the fire inside roaring up out of its open back (follows the beetle). The sheet: fire
// run along the floor from its front to him (between tA and tB on the fight clock), burning under him until it
// bursts up tall at tC, then dying back. Drawn under the fighters (floor), so it burns behind them.
FX_KINDS.cbColumn = (q, e, u, dt, t) => {
  const v = e.v;
  if (!v || !v.p) return;
  const P = cbPts(v.p), o1 = clamp(v.p.open || 0, 0, 1), I = o1 * clamp(dt / 0.15, 0, 1) * (1 - clamp((dt - e.life + 0.25) / 0.25, 0, 1));
  if (I <= 0.02) return;
  const cx = v.x + P.back.x, cy = v.y + v.lift + P.back.y;
  skBlaze(q, Math.round(cx - 30), Math.round(cy - 100), 60, 106, (x, y) => {
    const d = Math.hypot((x - cx) / 15, (y - cy + 2) / 7);
    return d < 1 ? I * Math.min(1, 1.8 * (1 - d)) : 0;
  }, { len: 40 + 40 * I, wind: 0.12, seed: e.seed, t });
};
// The sheet: a wave of fire rolling along the floor from its front to him (tA to tB), its crest tallest, dying down
// behind it; then a pool burning round his feet that flares at each lick (e.licks, fight clock) until tC.
FX_KINDS.cbSheet = (q, e, u, dt, t) => {
  const k = clamp((t - e.tA) / (e.tB - e.tA), 0, 1), front = lerp(e.x0, e.x1, easeOut(k)), fy = e.y + 2, sgn = Math.sign(e.x1 - e.x0) || -1;
  const pool = t >= e.tB ? 1 - clamp((t - e.tC - 0.1) / 0.3, 0, 1) : 0;
  let lick = 0;
  for (const L of e.licks || []) if (t >= L) lick = Math.max(lick, 1 - (t - L) / 0.3);
  skBlaze(q, Math.round(Math.min(e.x0, e.x1) - 24), fy - 60, Math.round(Math.abs(e.x1 - e.x0) + 48), 62, (x, y) => {
    const dy = fy - y, behind = (front - x) * sgn;          // how far behind the crest (positive: where it has passed)
    let h = 0;
    if (k < 1 && behind > -4 && behind < 46) { const c = behind < 0 ? 1 + behind / 4 : 1 - behind / 46, top = 5 + 12 * c; if (dy >= 0 && dy < top) h = Math.min(1, 1.5 * c) * Math.min(1, 1.6 * (1 - dy / top)) * (0.8 + 0.2 * hash2(Math.floor(x / 4), 1, e.seed)); }
    if (pool > 0) { const dd = Math.abs(x - e.x1) / 20, top = 7 + 16 * lick; if (dd < 1 && dy >= 0 && dy < top) h = Math.max(h, pool * Math.min(1, 1.8 * (1 - dd)) * Math.min(1, 1.6 * (1 - dy / top))); }
    return h;
  }, { len: 14, wind: 0.1 * e.dir, seed: e.seed, t });
};
// the burst under him: one tall body of fire bursting up from the floor and tearing into wisps
FX_KINDS.cbPyre = (q, e, u, dt, t) => {
  // a tall body: its top shoots up at once; as it dies the fire leaves the floor first and thins, tearing upward
  const rise = Math.min(1, dt / 0.08), fade = clamp((dt - 0.16) / (e.life - 0.16), 0, 1), fy = e.y + 2;
  if (fade >= 1) return;
  const top = fy - 8 - 46 * rise - 20 * fade, bot = fy - 2 - 40 * fade, half = 13 * (1 - 0.5 * fade), I = 1 - fade * fade;
  skBlaze(q, Math.round(e.x - 32), fy - 140, 64, 142, (x, y) => {
    if (y > bot || y < top) return 0;
    const k = (bot - y) / Math.max(1, bot - top), w = half * (1 - 0.45 * k), dx = Math.abs(x - e.x);
    return dx < w ? I * Math.min(1, 2 * (1 - dx / w)) * Math.min(1, (bot - y) / 6 + 0.3) : 0;
  }, { len: 46 + 30 * rise, wind: 0.06 * e.dir, seed: e.seed, t });
};

// Cinder Flick's clod (more moves, Cinder Beetle): a lump of burning grit on an arc (x0 y0 to x1 y1 over fly seconds),
// dark with a glowing heart, its fire streaming back along its path as one body; on him it bursts into one ragged
// body of flame that rises and tears into wisps. e: x0 y0 x1 y1 fly arc size dir seed
const CB_CLOD = ['#0c0605', '#24120c', '#4a2214', '#c4401a', '#ff8a2a', '#ffd070'];
FX_KINDS.cbClod = (q, e, u, dt, t) => {
  const fly = e.fly, sz = e.size || 1, at = k => [lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) - e.arc * 4 * k * (1 - k)];
  if (dt < fly) {
    const k = dt / fly, [x, y] = at(k), kb = Math.max(0, k - 0.3);
    // the fire behind it: a tapering body along the last stretch of its path
    const pts = []; for (let i = 0; i <= 8; i++) pts.push(at(lerp(kb, k, i / 8)));
    const xs = pts.map(a => a[0]), ys = pts.map(a => a[1]), bx0 = Math.round(Math.min(...xs) - 8), by0 = Math.round(Math.min(...ys) - 22);
    skBlaze(q, bx0, by0, Math.round(Math.max(...xs) - bx0 + 8), Math.round(Math.max(...ys) - by0 + 6), (px, py) => {
      let best = 0;
      for (let i = 0; i < 8; i++) {
        const [ax, ay] = pts[i], [cx, cy] = pts[i + 1], dx = cx - ax, dy = cy - ay, kk = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const d = Math.hypot(px - ax - dx * kk, py - ay - dy * kk), s = (i + kk) / 8, w = (1 + 3.2 * s) * sz;
        if (d < w) best = Math.max(best, Math.min(1, 1.6 * (1 - d / w)) * (0.35 + 0.65 * s));
      }
      return best;
    }, { len: 8, wind: 0.2 * (e.dir || 1), seed: e.seed, t });
    // the clod: a dark rounded lump, glowing through its cracks, the lit side toward the way it flies
    const R = 2.6 * sz, X = Math.round(x), Y = Math.round(y), sp = Math.floor(dt * 18);
    for (let yy = -3; yy <= 3; yy++) for (let xx = -4; xx <= 4; xx++) {
      const d = (xx * xx + yy * yy * 1.3) / (R * R);
      if (d > 1) continue;
      const crack = hash2(xx + sp, yy, e.seed) > 0.7, fwd = xx * (e.dir || 1) < 0;
      fxPx(q, X + xx, Y + yy, crack ? CB_CLOD[d < 0.5 ? 5 : 4] : d > 0.65 ? CB_CLOD[0] : fwd && yy < 0 ? CB_CLOD[3] : CB_CLOD[d < 0.3 ? 2 : 1]);
    }
    return;
  }
  // the burst: one body of fire flattened against him, rising and tearing up into wisps
  const a = dt - fly, L = e.life - fly, rise = Math.min(1, a / 0.06), fade = clamp((a - 0.08) / (L - 0.08), 0, 1);
  if (fade >= 1) return;
  const cx = e.x1, cy = e.y1, W = (7 + 4 * rise) * sz * (1 - 0.3 * fade), H = (6 + 3 * rise) * sz;
  skBlaze(q, Math.round(cx - 24), Math.round(cy - 60), 48, 74, (px, py) => {
    const d = Math.hypot((px - cx) / W, (py - cy - 2 + 10 * fade) / H);
    return d < 1 ? (1 - fade * fade) * Math.min(1, 1.8 * (1 - d)) : 0;
  }, { len: 16 + 12 * rise, wind: 0.25 * (e.dir || 1), seed: e.seed + 3, t });
};

// ---------------------------------------------------------------- set off as its moves play
ART.beetle.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), P = CB_POSES, floorY = a.actor.y;
  cbFireOn(av, t);
  // the heavy feet: dust as it lands each blow with its whole body
  if (a.id === 'cbHeave' || a.id === 'cbShove') a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    const W = b.def.wt;
    if (due('d' + i, b.L)) {
      const st = V.strikeAt(a);
      Fx.dust({ x: st.x + dir * 6, y: floorY, dir: -dir, n: W > 6 ? 7 : 3, t0: b.L });
      if (W > 6) { V.shake = { t0: b.L, amp: 3.5, dir, len: 0.28 }; Fx.dust({ x: a.target.x, y: floorY, dir, n: 5, t0: b.L }); }
    }
  });
  // (more moves, Cinder Beetle) grit pushed back off its feet at each rock back, and a grind as it goes deeper
  if (a.id === 'cbHeave') for (const [k, w, n] of [['rock0', 1.16, 3], ['rock', 0.58, 4]]) {
    const T = a.blows[0].L - w;
    if (due(k, T)) { Fx.dust({ x: V.strikeAt(a).x - dir * 14, y: floorY, dir: -dir, n, t0: T }); Sfx.play('cbScrape', T - t); }
  }
  // Cinder Flick (more moves, Cinder Beetle): grit sprays off its horn as it digs; a burning clod flies from the
  // horn's tip to him (lobbed, then flat) and bursts on him in one body of fire
  if (a.id === 'cbFlick') a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    const fly = b.def.clod || 0.3, T = b.L - fly, keys = b.def.keys, dig = keys[0], fling = keys[1][1];
    if (due('dig' + i, b.L + dig[0])) Fx.dust({ x: av.x + cbPts(P[dig[1]]).horn.x * (av.flip ? -1 : 1), y: floorY, dir, n: 4, t0: b.L + dig[0] });
    if (due('clod' + i, T)) {
      const h = cbPts(P[fling]).horn, fl = av.flip ? -1 : 1;
      Fx.kind('cbClod', { x0: av.x + h.x * fl, y0: av.y + h.y, x1: tv.x + dir * 2, y1: tv.y - 20, fly, arc: i ? 4 : 16, size: i ? 1.2 : 1, dir, t0: T, life: fly + 0.5, seed: 31 + i * 5 });
      Sfx.play('cbWhoosh', T - t);
    }
    if (due('burst' + i, b.L)) {
      V.lights.push({ x: tv.x, y: tv.y - 20, r: 36 + 10 * i, col: [255, 140, 60], a: 0.3 + 0.1 * i, t0: b.L, life: 0.22 });
      if (i) V.shake = { t0: b.L, amp: 2, dir, len: 0.2 };
      Sfx.play('cbBurstHit', b.L - t);
    }
  });
  // Scald Spray: a pop under its belly and a jet of burning spray to him, twice
  if (a.id === 'cbSpray') a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    const T = b.L - CB_JET_FLIGHT;
    if (due('jet' + i, T)) {
      const key = b.def.keys.find(k => k[0] === 0)[1], pt = cbPts(P[key]), n = pt.nozzle, x0 = av.x + n.x, x1 = tv.x + dir * 2;
      const ks = clamp((pt.front.x - n.x) / ((x1 - x0) || 1), 0, 0.5);
      Fx.kind('cbJet', { x0, y0: av.y + (av.lift || 0) + n.y, x1, y1: tv.y - 18, ks, dur: b.def.jet || 0.25, dir, t0: T, life: (b.def.jet || 0.25) + 0.25, seed: 21 + i });
      V.lights.push({ x: tv.x, y: tv.y - 18, r: 40, col: [255, 150, 60], a: 0.3, t0: b.L, life: (b.def.jet || 0.25) + 0.1 });
      Sfx.play('cbPop', T - t);
    }
  });
  // Cinder Burst
  if (a.id === 'cbBurst') {
    const [b0, b1, b2] = a.blows, slam = b0.L - 0.36;
    if (due('col', a.t0 + 0.55)) { Fx.kind('cbColumn', { v: av, t0: a.t0 + 0.55, life: slam - (a.t0 + 0.55) + 0.2, seed: 9 }); Sfx.play('cbRoar', a.t0 + 0.55 - t); V.lights.push({ follow: av, x: av.x, y: av.y - 40, r: 70, col: [255, 130, 50], a: 0.35, t0: a.t0 + 0.6, life: slam - a.t0 - 0.4 }); }
    if (due('slam', slam)) {
      const xf = av.x + cbPts(P.buSlam).front.x;
      Fx.kind('cbSheet', { x0: xf, x1: a.target.x, y: floorY, tA: slam, tB: b0.L, tC: b2 ? b2.L : b0.L + 0.6, licks: [b0.L, b1 ? b1.L : b0.L], dir, floor: true, t0: slam, life: (b2 ? b2.L : b0.L) - slam + 0.8, seed: 13 });
      for (const dd of [-1, 1]) Fx.dust({ x: xf, y: floorY, dir: dd, n: 6, t0: slam });
      V.shake = { t0: slam, amp: 4, dir: 0, down: true, len: 0.3 };
      Sfx.play('thud', slam - t);
    }
    if (b2 && !(a.done && a.bi < 3) && due('burst', b2.L)) {
      Fx.kind('cbPyre', { x: tv.x, y: floorY, dir, floor: true, t0: b2.L - 0.03, life: 0.55, seed: 19 });
      V.shake = { t0: b2.L, amp: 5, dir: 0, down: true, len: 0.34 };
      V.lights.push({ x: a.target.x, y: floorY - 20, r: 80, col: [255, 150, 70], a: 0.5, t0: b2.L, life: 0.35 });
      Sfx.play('cbRoar', b2.L - t, { detonation: true });
    }
    // the cases close on a cooled shell: a hiss of steam
    if (b2 && due('cool', b2.L + 0.3)) Sfx.play('cbHiss', b2.L + 0.3 - t);
  }
};

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a heavy foot
  cbStep(S, t) {
    S.burst(t, { dur: 0.05, f: 600, f1: 160, type: 'lowpass', gain: 0.12, air: 0.1 });
    S.thump(t, { f0: 92, f1: 55, dur: 0.08, gain: 0.15 });
    S.burst(t + 0.005, { dur: 0.02, f: 1800, q: 4, gain: 0.03, air: 0 });
  },
  // its plates grinding as it braces
  cbGrind(S, t) {
    S.scrape(t, { dur: 0.5, f0: 300, f1: 520, q: 3, gain: 0.13, flutter: 28, peak: 0.7 });
    S.noise(t, 0.5, { filter: 'bandpass', f0: 300, f1: 520, q: 2.5, gain: 0.08, attack: 0.12 });
    S.tone(t, 0.45, { type: 'sawtooth', f0: 70, f1: 95, gain: 0.04, attack: 0.1 });
  },
  cbScrape(S, t) {
    S.burst(t, { dur: 0.02, f: 1200, q: 1.5, gain: 0.1 });
    S.scrape(t, { dur: 0.2, f0: 900, f1: 500, q: 2.5, gain: 0.1, flutter: 50, peak: 0.15 });
  },
  // the spray: a pop and a seething hiss
  cbFizz(S, t) {
    S.noise(t, 0.5, { filter: 'highpass', f0: 1800, f1: 3600, gain: 0.04, attack: 0.3 });
    S.scrape(t, { dur: 0.5, f0: 2400, f1: 4200, q: 1.5, gain: 0.035, flutter: 110, peak: 0.9 });
  },
  cbPop(S, t) {
    S.burst(t, { dur: 0.04, f: 1500, q: 1.2, gain: 0.2 });
    S.thump(t, { f0: 260, f1: 90, dur: 0.08, gain: 0.22 });
    S.noise(t, 0.3, { filter: 'bandpass', f0: 2200, f1: 900, q: 1, gain: 0.13 });
  },
  // fire roaring up
  cbRoar(S, t) { S.fire(t, { dur: 0.8, f0: 250, fp: 1800, f1: 600, gain: 0.22, attack: 0.15, peak: 0.5, hold: 0.4, lick: 5 }); },
  // the burn back: a sharp whoosh of flame
  cbFlare(S, t) {
    S.burst(t, { dur: 0.04, f: 1400, q: 0.8, gain: 0.1 });
    S.fire(t, { dur: 0.32, f0: 700, fp: 3000, f1: 900, gain: 0.16, attack: 0.01, peak: 0.2, lick: 10 });
  },
  // (more moves, Cinder Beetle) Cinder Flick: the horn digging into grit with a breath of embers; the clod's
  // burning whoosh; the clod bursting on him
  cbScoop(S, t) {
    S.burst(t, { dur: 0.03, f: 1000, q: 1.2, gain: 0.12 });
    S.scrape(t, { dur: 0.16, f0: 700, f1: 1300, q: 2, gain: 0.1, flutter: 50, peak: 0.2 });
    S.debris(t + 0.03, 3, 0.1, 1500, 3000, 0.03);
    S.fire(t + 0.04, { dur: 0.25, f0: 600, fp: 2200, f1: 900, gain: 0.05, attack: 0.03, lick: 9 });
  },
  cbWhoosh(S, t) {
    S.swish(t, { dur: 0.32, f0: 400, fp: 1500, f1: 500, q: 1.3, gain: 0.12, peak: 0.45, pan: 0.5 });
    S.fire(t, { dur: 0.32, f0: 400, fp: 1400, f1: 500, gain: 0.06, attack: 0.04, lick: 8 });
  },
  cbBurstHit(S, t) {
    S.burst(t, { dur: 0.04, f: 1500, q: 1, gain: 0.2 });
    S.thump(t, { f0: 160, f1: 60, dur: 0.12, gain: 0.26 });
    S.burst(t, { dur: 0.3, f: 2200, f1: 500, type: 'lowpass', gain: 0.16 });
    S.fire(t, { dur: 0.4, f0: 800, fp: 2800, f1: 500, gain: 0.12, attack: 0.01, peak: 0.1, lick: 8 });
    S.debris(t + 0.02, 4, 0.2, 1200, 2600, 0.03);
  },
  // steam off a cooling shell
  cbHiss(S, t) {
    S.noise(t, 0.9, { filter: 'highpass', f0: 4000, f1: 2400, gain: 0.06, attack: 0.05 });
    S.scrape(t, { dur: 0.8, f0: 5000, f1: 3000, q: 1.5, gain: 0.025, flutter: 120, peak: 0.1 });
  },
});

// its numbers: coal on char, heavy and upright
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.beetle = {
  slant: 0, line: '#120604', drop: '#3a1208',
  fill: ['#fff4d8', '#ffc864', '#ff8a2a', '#c4401a', '#4a1408'],
};

// (smoothing pass, 2026-12-06) keys run on, holds settle (the jets come from its tail end, so nothing lags)
smoothArt(ART.beetle, { hold: { pitch: 1.5, fwd: 1 } });
