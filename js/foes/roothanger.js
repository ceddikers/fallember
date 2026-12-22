'use strict';
// THE ROOT HANGER, drawn: its body, effects, sounds, entrance and fall (moves: roothanger-moves.js). The look picked 2026-12-19 (A, the Chandelier:
// docs/look/foes/area3act2/5-root-hanger.png). The hill it hangs from is drawn on the stage, behind it (drawBack).
//
// Pose channels (x+ toward the party, from its place on the floor):
//   cx cy  the knot in the middle     up  how much it has hold of the hill (1: hanging from it)     dr  the loose roots drawn up (+) or let hang (-)
//   lx ly, kx ky  the ends of the two near roots     fx fy  the end of one on the far side     bl  how full the bulbs are     ey  its eyes     tw  turned

const RTG_POSES = (function () {
  const b = edgPoser({ adv: 0, fl: 1, cx: 0, cy: -94, up: 1, dr: 0, lx: 11, ly: -34, kx: 28, ky: -50, fx: -35, fy: -72, bl: 1, ey: 1, tw: 0, sw: 0, tm: 0, lean: 0, tip: 0, drop: 0 }), P = { idle: b({}) }; P.home = P.idle;
  P.rtDraw = b({ cx: -6, cy: -98, dr: 0.4, lx: 2, ly: -70, kx: 34, ky: -84, tw: -10 });
  P.rtDrawB = b({ cx: -10, cy: -100, dr: 0.5, lx: -26, ly: -120, kx: 38, ky: -90, tw: -18, ey: 1.6 });
  P.rtLash = b({ cx: 8, cy: -90, dr: 0.2, lx: 212, ly: -14, kx: 40, ky: -70, tw: 14, ey: 1.6 });
  P.rtLashF = b({ lx: 214, ly: -12, cx: 10 }, P.rtLash);
  P.rtDrawC = b({ cx: -2, cy: -96, lx: 100, ly: -118, kx: 36, ky: -80, tw: -8, dr: 0.4, ey: 1.6 });
  P.rtLashB = b({ lx: 212, ly: -40, cy: -88 }, P.rtLash);
  P.rtLashBF = b({ lx: 200, ly: -14, cy: -87 }, P.rtLash);
  P.rtSwell = b({ cy: -100, dr: 0.55, bl: 1.8, ly: -48, ky: -62, fy: -84, ey: 0.6 });
  P.rtShake = b({ cy: -88, dr: -0.15, bl: 2.1, ly: -28, ky: -44, fy: -66, tw: 8, ey: 1.6 });
  P.rtDrop = b({ cx: 6, cy: -78, dr: 0.2, lx: 60, ly: -74, kx: 78, ky: -90, ey: 1.4 });
  P.rtOpen = b({ cx: 10, cy: -74, lx: 130, ly: -92, kx: 168, ky: -100, tw: 8, ey: 1.8 }, P.rtDrop);
  P.rtTake = b({ cx: 16, cy: -72, lx: 204, ly: -26, kx: 218, ky: -30, tw: 14, ey: 1.8 });
  P.rtLift = b({ cx: 4, cy: -100, lx: 196, ly: -112, kx: 210, ky: -114, tw: -10, dr: 0.4, ey: 1.8 });
  P.rtSlam = b({ cx: 18, cy: -66, lx: 206, ly: -20, kx: 218, ky: -20, tw: 18, ey: 1.8 });
  P.rtOverA = b({ adv: 0.6, cy: -118, up: 0.6, dr: 0.8, lx: 14, ly: -84, kx: 26, ky: -96, fy: -104, bl: 1.6 });
  P.rtOver = b({ adv: 1, cy: -150, up: 0.3, dr: 1, lx: 12, ly: -118, kx: 24, ky: -130, fx: -22, fy: -134, bl: 1.6, ey: 2 });
  P.rtLand = b({ adv: 1, cy: -15, up: 0, dr: -0.6, lx: 26, ly: -3, kx: 44, ky: -5, fx: -44, fy: -5, bl: 1, ey: 1.4 });
  P.rtLandF = b({ cy: -12, lx: 32, ly: -2, kx: 50, ky: -3, fx: -50, fy: -3 }, P.rtLand);
  P.rtCrawl = b({ adv: 0.1, cy: -22, up: 0, dr: -0.4, lx: 20, ly: -2, kx: 42, ky: -3, fx: -40, fy: -3, bl: 0.8 });
  P.rtLie = b({ cy: -17, up: 0, dr: -0.5, lx: 24, ly: -2, kx: 42, ky: -4, fx: -42, fy: -4, bl: 0.7, ey: 0.7 });
  P.guard = b({ cx: -4, cy: -102, dr: 0.5, lx: 8, ly: -62, kx: 24, ky: -74, fy: -86, ey: 1.5 });
  P.daze = b({ cx: 4, cy: -64, up: 0.5, dr: -0.3, lx: 16, ly: -10, kx: 34, ky: -20, fx: -36, fy: -34, bl: 0.5, ey: 0.2 });
  P.arUp = b({ cy: -190, dr: 1, lx: 12, ly: -160, kx: 24, ky: -170, fx: -20, fy: -176, ey: 0 });
  P.arDown = b({ cy: -84, dr: -0.1, lx: 10, ly: -26, kx: 28, ky: -42, fy: -60, bl: 0.4, ey: 0 });
  P.flHit = b({ cx: -10, cy: -102, dr: 0.8, lx: 22, ly: -90, kx: 40, ky: -110, fy: -110, ey: 2, tw: -20 });
  P.flDown = b({ cy: -12, up: 0, dr: -0.7, lx: 34, ly: -2, kx: 54, ky: -3, fx: -54, fy: -3, bl: 0.5, ey: 0.4 });
  P.flDead = b({ cy: -9, bl: 0, ey: 0 }, P.flDown);
  return P;
})();
// the ends of all six, far to near
const rtgEnds = p => { const d = p.dr * 26, s = p.sw * 0.6, w = p.cx; return [[p.fx + s, p.fy], [-25 + w * 0.5 + s * 1.2, Math.min(-3, -50 - d + (p.cy + 94) * 0.9)], [-8 + w * 0.5 + s * 1.4, Math.min(-2, -38 - d * 1.2 + (p.cy + 94) * 0.8)], [37 + w * 0.4 + s, Math.min(-4, -76 - d * 0.6 + (p.cy + 94) * 0.9)], [p.lx + s, p.ly], [p.kx + s, p.ky]]; };
edgArt('roothanger', RTG_POSES, (p, st) => {
  const E = rtgEnds(p), x1 = Math.ceil(Math.max(70, p.lx + 16, p.kx + 16)), y0 = Math.floor(Math.min(-164, p.cy - 60, p.ly - 34, p.ky - 34)); prBegin(-74, y0, x1, 14); const c = { x: p.cx, y: p.cy };
  if (p.up > 0.05) for (const [x, s] of [[-13, 1], [-4, 2], [6, 3], [14, 4]]) edgRoot([[x * 1.5 * p.up + c.x * (1 - p.up), lerp(c.y, Math.min(-156, c.y - 40), p.up)], [c.x * 0.6 + x * 0.6, c.y - 40 * p.up], [c.x + x * 1.1, c.y - 14]], 4.5 * p.up + 0.6, 4, s);
  E.forEach(([x, y], i) => { const far = Math.hypot(x - c.x, y - c.y) > 90, gy = y > -8 && p.cy > -40; edgRoot(far ? [[c.x + 6, c.y + 4], [lerp(c.x, x, 0.3), Math.min(c.y, y) - 14], [lerp(c.x, x, 0.72), lerp(c.y, y, 0.5) - 16], [x, y]] : gy ? [[c.x + (x - c.x) * 0.2, c.y + 2], [lerp(c.x, x, 0.5), Math.min(c.y, -18) - 6], [lerp(c.x, x, 0.85), -13], [x, y]] : [[c.x + (x - c.x) * 0.2, c.y + 2], [lerp(c.x, x, 0.85), c.y + 4], [lerp(c.x, x, 1.06), lerp(c.y, y, 0.5)], [x, y]], i > 3 ? 4.2 : 3.6, far ? 2 : 1.2, i + 5, 6); });
  const f = castAt(c, p.tw), u = (x, y) => clbOff(c, x * Math.cos(p.tw * D2R) - y * Math.sin(p.tw * D2R), y * Math.cos(p.tw * D2R) + x * Math.sin(p.tw * D2R)), q = p.cy > -30 ? 0.8 : 1;
  clbLimb([u(-13, -6 * q), u(0, 0), u(13, -6 * q)], [11, 15, 11].map(r => r * (p.cy > -30 ? 0.86 : 1)), clbFur(EDG_RT, (x, y) => Math.atan2(y, x - 13) + 1.5, 4, 10, 1.9));
  for (const [x, y] of [[-5, -3], [7, -3]]) { const e = u(x, y); prPart(); prNoRim(); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.hypot(i, j) <= 3.6) prDot(clbOff(e, i, j), CLB_HOLE); if (p.ey > 0.05) edgGlow(clbOff(e, 0.6, 0.4), p.ey > 1.2 ? 2 : p.ey > 0.5 ? 1 : 0.5); }
  E.forEach(([x, y], i) => { const r = 2.6 * Math.max(0, p.bl) + (i > 3 ? 0.5 : 0), q = { x, y: Math.min(-2, y + 4) }; if (p.bl < 0.1) { prPart(); prEll(q, 2.4, 2.8, { d: EDG_RT[0], m: EDG_RT[1], l: EDG_RT[2], h: EDG_RT[3], sep: EDG_RT[0] }); return; } for (let a = 0; a < 360; a += 14) if (hash2(a, i, p.tm >> 1) > 0.5) clbSpeck(castAt(q, a)(r + 4 + hash2(a, i, 3) * 3), EDG_GL[1]); edgGlow(q, r, 1.25); });
}, {
  hitY: 84, rim: '#c8ffe0', smooth: { hold: { cy: 0.6, cx: 0.5 }, lag: { lx: 0.02, ly: 0.02, kx: 0.03, ky: 0.03 } },
  art: { tall: 124, wide: 70, hitY: 84, face: { x: 4, y: -96 }, floats: false, noSwing: true, stride: 0, shoulder: p => ({ x: 0, y: p.cy }), hurt: (h, p) => ({ cx: p.cx - 8, cy: p.cy - 6, tw: p.tw - 16, dr: p.dr + 0.5, ey: 2 }) },
  // It turns a little on its stems and all its roots swing after it; the bulbs fill and dim one after the other. Now and then it lets one root down and feels along the floor
  live(p, q, still, v) { p.cx += 4 * Math.sin(q * 0.9); p.cy += 2.4 * Math.sin(q * 1.4); p.tw += 5 * Math.sin(q * 0.9 + 0.5); p.lx += 6 * Math.sin(q * 0.9 - 0.7); p.ly += 3 * Math.sin(q * 1.4 - 0.6); p.kx += 5 * Math.sin(q * 0.9 - 1); p.ky += 3 * Math.sin(q * 1.4 - 1.1); p.fx += 5 * Math.sin(q * 0.9 - 0.8); p.bl += 0.3 * Math.sin(q * 2); const k = castBump(q % 9, 4.5, 8, 0.7, 0.7) * still; if (p.cy < -60) { p.lx += (18 + 14 * Math.sin((q % 9) * 2.2)) * k; p.ly = lerp(p.ly, -6, k); } if (q % 5.3 < 0.12) p.ey = 0; },
  state(v, p, t, a, w) {
    // (the long roots end in the one they are for, wherever they stand: the poses are drawn for 212 px away)
    const b = a && (a.id === 'rtgWhip' || a.id === 'rtgReach') && a.blows[Math.min(View.goingBlow(a), a.blows.length - 1)], h = b && (b.tgt || a.target);
    if (h) { const dx = Math.abs(v.u.x - h.x) - 212, dy = h.y - v.u.y; for (const [x, y] of [['lx', 'ly'], ['kx', 'ky']]) { const k = smooth(clamp((p[x] - 90) / 100, 0, 1)); p[x] += dx * k; p[y] += dy * k; } }
    v.rtgHub = w({ x: p.cx, y: p.cy }); v.rtgBulbs = rtgEnds(p).map(([x, y]) => w({ x, y: y + 4 })); clbTrail(v, t, w({ x: p.lx - 18, y: p.ly - 6 }), w({ x: p.lx, y: p.ly })); },
});
// the hill over it, pulled out of the ground with its grass still on top, off the top of the picture
const RTG_E = ['#1c140c', '#382818', '#5c4426', '#84683c'].map(PK), RTG_M = ['#1c3424', '#34583c', '#5c8850'].map(PK);
ART.roothanger.drawBack = function (q, v, t) {
  if (!(v.alpha > 0)) return; const u = v.u, y = u.y - 152 + Math.round(2.5 * Math.sin(t * 0.8 + u.id)) - (v.rtgGone != null ? Math.round(Math.pow(Math.max(0, t - v.rtgGone), 2) * 90) : 0); if (y < -60) return;
  clbStamp(q, v.rtgH || (v.rtgH = {}), 'hill', [-72, -92, 72, 22], () => { const w = 46, bot = x => -6 - 46 * (x / w) * (x / w) * 0.9, B = []; for (let i = -5; i <= 5; i++) { const k = i / 5, x = k * w, b = bot(x); for (let j = 0; j < 4; j++) { const Y = lerp(b, -62, j / 3); B.push([x, Y, 14, 13 + 4 * hash2(i, j, 3), 10]); } } clbMass(clbFrame({ x: 0, y: 0 }), B, (x, Y, l) => Y < -70 + 4 * Math.sin(x * 0.2) ? RTG_M[clamp(Math.round(l * 2 + hash2(x, Y, 2)), 0, 2)] : RTG_E[clamp(Math.round(l * 2 + (clbNz(x / 4 + 40, Y / 3 + 40, 3) - 0.3) * 2.2), 0, 3)]);
    for (let i = 0; i < 34; i++) { const x = (i / 33 - 0.5) * w * 2.3, h = 2 + hash2(i, 5, 3) * 6; prLine({ x, y: -74 }, { x: x + (hash2(i, 6, 3) - 0.5) * 4, y: -74 - h }, RTG_M[i % 3], true); } for (let i = 0; i < 16; i++) { const x = (hash2(i, 2, 3) - 0.5) * w * 1.9, l = 5 + hash2(i, 3, 3) * 14, P = clbCurve({ x, y: bot(x) + 8 }, 80 + hash2(i, 4, 3) * 20, 5, l / 4, 0.2, 20, i); for (let j = 1; j < P.length; j++) prLine(P[j - 1], P[j], EDG_RT[2 + i % 3], true); } }, u.x, y, { rim: '#c8ffe0' });
  if (v.edgP && v.edgP.up < 0.9 && v.edgP.up > 0.05) { const H = v.rtgHub; if (H) clbLine(q, v.rtgR || (v.rtgR = {}), [{ x: u.x, y: y + 10 }, { x: (u.x + H.x) / 2, y: (y + H.y) / 2 - 10 }, H], P => edgRoot(P, 4, 2.4, 2, 6), '#c8ffe0'); }
};
ART.roothanger.glowOf = function (v, t, out) { if (!(v.alpha > 0) || !v.rtgBulbs || !v.edgP || v.edgP.bl < 0.3) return; for (const i of [0, 2, 4, 5]) out.push({ x: v.rtgBulbs[i].x, y: v.rtgBulbs[i].y, r: 14 + 9 * v.edgP.bl, col: [112, 240, 184], a: 0.1 }); };
NUM_STYLE.roothanger = { slant: -0.04, line: '#0a0608', drop: '#0c4c3c', fill: ['#ffffff', '#e8fff0', '#70f0b8', '#18a078', '#0c4c3c'] };

// ---------------------------------------------------------------- effects
const RTG_T = ['#ffffff', '#70f0b8', '#18a078', '#0c4c3c'];
// sap: one fat drop that stretches as it leaves and bursts flat
FX_KINDS.rtgSap = (q, e, u, dt) => { const k = dt / e.fall; if (k < 1) { const y = lerp(e.A.y, e.y - 24, k * k), x = lerp(e.A.x, e.x, smooth(Math.min(1, k * 1.2))), w = 5 + 9 * k; for (let j = -2; j <= 2; j++) { const c = w * Math.sqrt(1 - j * j / 6); A1FX.ln(q, e.x - c, e.y + j, e.x + c, e.y + j, '#0c2420', 0.3 + 0.25 * k, 1); } for (let i = -5; i <= 5; i++) { const r = (i < 0 ? 4 * (1 + i / 6) : 4 * Math.sqrt(Math.max(0, 1 - i * i / 27))) * (1 - 0.15 * k); A1FX.ln(q, x - r, y + i * (1 + k * 0.5), x + r, y + i * (1 + k * 0.5), RTG_T[i < -2 ? 2 : 1], 1, 1); } A1FX.px(q, x - 1, y - 1, RTG_T[0]); A1FX.px(q, x - 1, y, RTG_T[0]); return; }
  const o = (dt - e.fall) / (e.life - e.fall); for (let i = 0; i < 22; i++) { const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x, e.y - 22, (H(1) - 0.5) * 170, 30 + 110 * H(2), 430, dt - e.fall, e.y + (H(5) - 0.5) * 8); if (o > 0.5 + 0.5 * H(3)) continue; const r = f.landed ? 3 : 1; A1FX.ln(q, f.x - r, f.y, f.x + r, f.y, RTG_T[f.landed ? 2 : 1], 1, f.landed ? 1 : 2); if (!f.landed) A1FX.px(q, f.x, f.y - 1, RTG_T[0]); } };
ART.roothanger.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, at } = X; if (!av) return; const id = a.id, B = a.blows;
  if (id === 'rtgWhip') { at('c', T0 + 0.3, T => play('rtgCreak', T)); B.forEach((b, i) => { edgStreak(X, i, 0.16, 0.3, RTG_T, { wide: 1 }); X.pre(i, 0.18, 's', (q, T) => play('edgSwish', T, { k: 1.3 - i * 0.2 })); edgLand(X, i, { snd: 'rtgCrack', spray: RTG_T, amp: 2.6 + i }); }); }
  if (id === 'rtgDrip') B.forEach((b, i) => { X.pre(i, 0.4, 'd', (q, T, v) => { const L = av.rtgBulbs; if (!L || !v) return; Fx.kind('rtgSap', { A: L[[4, 5, 2][i % 3]], x: v.u.x, y: v.u.y, fall: 0.4, t0: T, life: 1.05, seed: i + 5 }); play('rtgDrop', T, { k: 1 + i * 0.12 }); }); edgLand(X, i, { snd: 'rtgSplat', amp: 2, star: 0, spray: RTG_T }); });
  if (id === 'rtgReach') {
    at('c', T0 + 0.2, T => play('rtgCreak', T, { k: 0.8 })); at('c2', T0 + 0.6, T => play('rtgCreak', T)); X.pre(0, 0.2, 's', (b, T) => play('edgSwish', T, { k: 0.9 })); edgLand(X, 0, { snd: 'rtgGrab', amp: 2, star: 0 });
    if (B[1]) { const v = X.tv(B[1]), S = B[1].L; if (v && X.live(1) && t > S - 0.5 && t < S + 0.02) { const k = t < S - 0.16 ? easeOut(clamp((t - S + 0.5) / 0.3, 0, 1)) : 1 - Math.pow(clamp((t - S + 0.16) / 0.16, 0, 1), 2); av.rtgUp = k; av.rtgWho = v; } else av.rtgWho = null; X.pre(1, 0.5, 'u', (b, T) => { play('rtgCreak', T, { k: 1.2 }); play('edgWind', T, { dur: 0.4 }); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 5, t0: T }); }); edgLand(X, 1, { snd: 'edgHeavy', amp: 5.5, then: (b, x, y, w) => Fx.kind('edgLumps', { x: w.u.x, y: w.u.y, n: 11, t0: b.L, life: 0.85, seed: 5 }) }); }
  }
  if (id === 'rtgFall') {
    at('s', T0 + 0.3, T => { for (let i = 0; i < 4; i++) play('rtgSnap', T + i * 0.13, { k: 1 - i * 0.08 }); }); X.pre(0, 0.2, 'w', (b, T) => play('edgWind', T, { dur: 0.24, k: 1.6 }));
    const b = B[0], v = X.tv(b); at('sh', T0 + 0.8, T => edgDo(T, b.L - T, (q, uu) => { const w = 12 + 24 * uu; for (let j = -5; j <= 5; j++) { const c = w * Math.sqrt(1 - j * j / 30); A1FX.ln(q, v.u.x - c, v.u.y + j, v.u.x + c, v.u.y + j, '#100c18', 0.3 + 0.35 * uu, 1); } }, { floor: true }));
    edgLand(X, 0, { snd: 'rtgBoom', amp: 7, any: (b, x, y, o, v) => { Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 18, w: 60, sp: 260, t0: b.L, life: 1, seed: 7 }); Fx.kind('edgLumps', { x: v.u.x, y: v.u.y - 6, n: 12, w: 50, sp: 200, t0: b.L, life: 0.8, seed: 9, T: RTG_T }); if (o) { play('rtgBoom', b.L); shake(b.L, 5); } } });
  }
};
// somebody it has hold of goes up with it
{ const po0 = View.poseOf; View.poseOf = function (v, t) { const r = po0.call(this, v, t), a = this.F && this.F.act; if (a && a.id === 'rtgReach' && v.u.side === 'hero') { const o = this.of(a.actor); if (o && o.rtgWho === v && o.rtgUp > 0) { r.dy = (r.dy || 0) - Math.round(66 * o.rtgUp); r.dx = (r.dx || 0) + Math.round(6 * o.rtgUp); } } return r; }; }
ARRIVE.roothanger = { len: 2.4, keys: [[0, 'arUp', 0], [0.3, 'arUp', 0], [1.2, 'arDown', 0.86, 'out'], [1.5, 'arDown', 0], [1.9, 'rtSwell', 0.34], [2.36, 'idle', 0.42]], cues: [[0.2, () => Sfx.play('rtgCreak', 0, { k: 0.7 })], [0.7, () => Sfx.play('rtgCreak')], [1.5, (V, v, t) => { Sfx.play('rtgLit'); if (v.rtgBulbs) v.rtgBulbs.forEach((b, i) => Fx.star({ x: b.x, y: b.y, t0: t + i * 0.06, size: 6 })); }]] };
FALL.roothanger = { len: 3.1, lie: 0.3, keys: [[0, 'flHit', 0.1, 'out'], [0.5, 'flHit', 0], [0.78, 'flDown', 0.26, 'in'], [1.3, 'flDown', 0], [2.0, 'flDead', 0.6], [3.1, 'flDead', 0]],
  cues: [[0.1, (V, v) => { for (let i = 0; i < 4; i++) Sfx.play('rtgSnap', i * 0.11); }], [0.76, (V, v, t) => { Sfx.play('rtgBoom'); V.shake = { t0: t, amp: 6, dir: 0, len: 0.3 }; Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 18, w: 60, sp: 240, t0: t, life: 1, seed: 3 }); v.rtgGone = t + 0.2; }], [1.6, () => Sfx.play('rtgCreak', 0, { k: 0.6 })]] };
Object.assign(SOUNDS, {
  rtgCreak(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 12; i++) S.burst(t + i * 0.034 * (1 + 0.05 * i), { dur: 0.02, f: (240 + i * 16 + 60 * Math.random()) * k, q: 7, gain: 0.15 }); },
  rtgSnap(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.026, f: 900 * k, q: 0.9, gain: 0.4 }); S.thump(t, { f0: 300 * k, f1: 110, dur: 0.07, gain: 0.26 }); },
  rtgCrack(S, t) { S.burst(t, { dur: 0.02, f: 2400, q: 0.8, gain: 0.42 }); S.thump(t, { f0: 240, f1: 70, dur: 0.1, gain: 0.34 }); },
  rtgDrop(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.36, f0: 900 * k, fp: 700 * k, f1: 320, q: 2, gain: 0.1, peak: 0.6 }); S.ring(t, { f: 880 * k, dur: 0.3, gain: 0.05, parts: [1, 2] }); },
  rtgSplat(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 1500, f1: 420, q: 0.8, gain: 0.34, attack: 0.003 }); S.thump(t, { f0: 180, f1: 70, dur: 0.1, gain: 0.24 }); S.noise(t + 0.06, 0.5, { filter: 'highpass', f0: 4200, f1: 2600, gain: 0.05, attack: 0.03 }); },
  rtgGrab(S, t) { for (const s of [0, 0.04]) S.burst(t + s, { dur: 0.03, f: 620, q: 0.9, gain: 0.32 }); S.thump(t, { f0: 190, f1: 70, dur: 0.12, gain: 0.32 }); },
  rtgBoom(S, t) { S.thump(t, { f0: 120, f1: 28, dur: 0.42, gain: 0.7 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 1900, f1: 220, q: 0.6, gain: 0.36, attack: 0.003 }); for (let i = 0; i < 9; i++) S.burst(t + 0.06 + i * 0.05, { dur: 0.018, f: 500 + 700 * Math.random(), q: 3, gain: 0.12 }); },
  rtgLit(S, t) { for (const [i, f] of [587, 740, 880, 1175, 1480].entries()) S.ring(t + i * 0.06, { f, dur: 0.8, gain: 0.05, parts: [1, 2.01] }); },
});
clbIcons(A => { A.rtgDown = { pal: { a: '#e8fff0', b: '#70f0b8', c: '#8c6c4e', d: '#5e4436' }, rows: ['.......', '.......', '...c...', '..ccd..', 'b.cdd.b', '.ccdcc.', 'c..d..c'] }; });
