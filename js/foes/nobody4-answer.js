'use strict';
// THE SECRET BOSS, FORM 4: HIS ANSWERS (plan 51, section 7, the rally). One short link, at once, on whoever has just hit him. Blows: nobody4c-moves.js (N4_AN).
//   nobKneeA  Right Back   a knee in the stomach, over your head, and another one under your chin from the far side
//   nobPalmA  Stay         the back of his hand, the front of it, and then the hand stops in front of your face. And pushes
//   nobHeelA  Behind You   he walks straight past you. A heel on your head over his own back; and, still not looking, both of it like a mule
//   nobHeadA  Hello        nose to nose. He leans a long way back (never the same time twice), and
//   nobWristA No           he has your wrist. He shakes his head, taps you on yours three times, and you go over his shoulder
// The last of each has a sword behind it: one leaves the ring while he is getting ready, lines itself up with you, and goes by you as he lands it. When it lines up, that's the one to block.
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 }), B = (...o) => A({ pk: 0, pl: 0 }, ...o), W = (a, b, r) => ({ wd: 1, w0: a, w1: b, wr: r || 25 });
  P.anSq = A({ ff: 8, fb: -9, drop: 9, rt: 22, hx: -2, tip: -8, ey: 2, cl: 0.3 }); P.anRun = A({ ff: -4, ffy: 5, fb: -15, fby: 10, rt: 52, hx: 2, tip: -34, ey: 2, cl: 2 }); P.anOff = A({ ff: 6, fb: -5, rt: 2, tip: 12, ey: 1, cl: 0.5 });
  P.anDown = A({ ff: 10, fb: -10, drop: 10, rt: 26, tip: -8, ey: 2, cl: 0.8 }); P.anDown2 = A({ ff: 5, ffy: 3, fb: -11, drop: 11, rt: 30, hx: 2, tip: -12, ey: 2, cl: 0.6 }); P.anUp = A({ ff: 13, ffy: 26, fb: -4, rt: -20, hx: 4, tip: 14, ey: 2, cl: 1.8 }, W(80, -30, 24));
  P.anSlapW = B({ pl: 1, rHx: -11, rHy: -36, rt: -12, hx: -2, ff: 8, fb: -7, tip: 8, cl: 0.4 }); P.anSlap = B({ pl: 1, rHx: 17, rHy: -36, rt: 12, hx: 3, ff: 13, fb: -9, drop: 2, tip: 4, cl: 1.2 }); P.anSlapF = B({ pl: 1, rHx: 9, rHy: -27, rt: 20, hx: 3, ff: 13, fb: -9, drop: 3, tip: 2, cl: 1 });
  P.anSlap2 = B({ pl: 1, rHx: 17, rHy: -39, rt: 2, hx: 3, ff: 13, fb: -8, drop: 1, tip: 8, cl: 1.2 }); P.anSlap2F = B({ pl: 1, rHx: -2, rHy: -46, rt: -10, hx: 1, ff: 11, fb: -7, tip: 14, cl: 1.1 });
  P.anStop = B({ pl: 1, rHx: 15, rHy: -36, rt: -3, ff: 9, fb: -7, tip: 14, ey: 2, cl: 0.2 }); P.anPushW = B({ pl: 1, rHx: 6, rHy: -30, rt: -14, hx: -4, ff: 10, fb: -10, drop: 5, tip: 8, ey: 2, cl: 0.4 }); P.anPush = B({ pl: 1, rHx: 22, rHy: -29, rt: 24, hx: 6, ff: 19, fb: -14, drop: 7, tip: -10, ey: 2, cl: 2 });
  P.anWalk = A({ gt: 1, rt: 4, tip: 10, ey: 1, cl: 0.7 }); P.anHeelW = A({ ff: 4, fb: -12, fby: 8, rt: 14, tip: 2, ey: 1, cl: 0.7 }); P.anHeel = A({ ff: 5, fb: -15, fby: 37, rt: 48, hx: 4, tip: -20, ey: 1, cl: 1.6 }); P.anBack = A({ ff: 4, fb: -4, rt: -4, tip: 14, ey: 1, cl: 0.3 });
  P.anMuleW = A({ ff: 5, fb: 6, fby: 15, rt: 20, drop: 5, tip: 2, ey: 2, cl: 0.3 }); P.anMule = A({ ff: 6, fb: -27, fby: 25, rt: 58, hx: 5, drop: 2, tip: -26, ey: 2, cl: 1.8 });
  P.anNose = A({ ff: 6, fb: -6, rt: 14, hx: 2, tip: 0, ey: 2, cl: 0.2 }); P.anLean = A({ ff: 11, fb: -6, drop: 3, rt: -42, hx: -3, tip: 16, ey: 2, cl: 0.4 }); P.anBonk = A({ ff: 14, fb: -11, drop: 3, rt: 36, hx: 6, tip: -24, ey: 2, cl: 1.8 });
  P.anCatch = B({ pl: 1, rHx: 14, rHy: -28, rt: 0, ff: 8, fb: -6, tip: 8, ey: 0, cl: 0.5 }); P.anNoL = B(P.anCatch, { pl: 1, tip: 22, rt: -4, ey: 1 }); P.anNoR = B(P.anCatch, { pl: 1, tip: -8, rt: 3, ey: 1 }); P.anTapW = B({ rHx: 14, rHy: -26, lHx: 7, lHy: -40, ff: 8, fb: -6, tip: 12, cl: 0.4 }); P.anTap = B({ rHx: 14, rHy: -26, lHx: 18, lHy: -40, rt: 5, hx: 1, ff: 9, fb: -6, tip: 4, cl: 0.6 });
  P.anTurn = B({ rHx: 4, rHy: -40, lHx: 8, lHy: -38, rt: 18, hx: -2, ff: 10, fb: -9, drop: 9, tip: -4, ey: 2, cl: 0.7 }); P.anThrow = B({ rHx: 17, rHy: -10, lHx: 19, lHy: -12, rt: 58, hx: 5, ff: 14, fb: -13, drop: 7, tip: -34, ey: 2, cl: 2 });
}
// where he is all through it, which way he is looking, and which way the last one goes (f)
function n4AnS(a) {
  const N = a.nb; if (N.X) return N.X; const H = a.actor, d = View.dirOf(H), u = N.R[0], e = N.e, id = a.id, y = u.y + (id === 'nobHeelA' || id === 'nobWristA' || id === 'nobHeadA' ? -1.4 : 1.2), K = [[0, H.x, H.y, 0], [0.26, H.x, H.y, 0]], at = (t, r, up = 0) => K.push([t, u.x - d * r, y, up]); let F = [[0, 1]], f = d;
  if (id === 'nobKneeA') { at(0.76, 40, 14); at(0.88, 20, 12); at(1.02, 8, 48); at(1.14, -8, 62); at(1.36, -27, 3); at(1.46, -28); at(e - 0.1, -26); at(e + 0.02, -18, 9); at(e + 0.2, -15, 46); F = [[0, 1], [1.16, -1]]; f = -d; }
  else if (id === 'nobPalmA') { at(0.72, 27, 4); at(0.84, 22); at(1.24, 21); at(1.5, 24); at(e - 0.1, 26); at(e + 0.02, 19); at(e + 0.4, 18); }
  else if (id === 'nobHeelA') { at(0.84, 22, 2); at(1.06, -12); at(1.2, -19); at(1.5, -21); at(e - 0.12, -25); at(e + 0.02, -23); at(e + 0.3, -25); f = -d; }
  else if (id === 'nobHeadA') { at(0.72, 22, 4); at(0.88, 16); at(1.06, 16); at(1.36, 20); at(e - 0.1, 21); at(e + 0.02, 14); at(e + 0.3, 16); }
  else { at(0.6, 22, 3); at(0.72, 20); at(e - 0.5, 20); at(e - 0.3, 14); at(e, 18); at(e + 0.3, 20); F = [[0, 1], [e - 0.44, -1]]; f = -d; }
  return (N.X = { d, u, y, e, f, F, at: N4.path(K), end: K[K.length - 1] });
}
const N4_ANB = { nobKneeA: 0, nobPalmA: 1, nobHeelA: 0, nobHeadA: 2, nobWristA: 2 };
for (const id of N4_ANS) {
  // (his back is to you for some of them: the wing goes straight up, out of the way, so that you can be seen)
  N4.WING[id] = (a, s) => { const X = n4AnS(a), e = X.e, q = N3.how(a), l = q ? a.lastL - a.t0 : 1e9, t0 = id === 'nobHeelA' ? 0.5 : id === 'nobWristA' ? e - 0.6 : 9e9, m = smooth(N4.U(s, t0, t0 + 0.36)) * (1 - smooth(N4.U(s, l + 0.45, l + 0.85))); return { an: lerp(236, 286, m) - 16 * m * castBump(s - e, 0, 0.5, 0.06, 0.3), sc: lerp(1, 0.9, m), m, sp: lerp(0.6, 0.66, m) }; };
  N4.add(id, {
    way(a, t) {
      const X = n4AnS(a), H = a.actor, E = N3.how(a) === 'end' || N3.how(a) === 'early' ? N3.end(a, t) : -1, p = X.at(t); let fc = 1; for (const [s, v] of X.F) if (t >= s) fc = v; const o = { x: p[0], y: p[1], up: Math.max(0, p[2]), face: fc }; if (E < 0.2) return o;
      const q = X.end, dn = N4.U(E, 0.2, 0.44), h = smooth(N4.U(E, 0.62, 1.34)); o.up = q[3] * (1 - dn * dn); o.x = lerp(q[1], H.x, h); o.y = lerp(q[2], H.y, h); o.up += 4 * 34 * h * (1 - h); if (E > 0.64) o.face = 1; return o;
    },
    // the three of them, up over his shoulder all the way through, pointing at you. One goes by you with the last of it
    blades(a, t) {
      const X = n4AnS(a), e = X.e, q = N3.how(a), E = q ? N3.end(a, t) : -1, brk = q && q !== 'end', me = N4_ANB[id], u = X.u, f = X.f, d = X.d, w = N4.U(t, 0.3, 0.8), P = N4.at(a, t), tl = brk ? Math.min(t, a.lastL - a.t0) : t; if (w <= 0) return null; const turn = smooth(N4.U(t, X.F.length > 1 ? X.F[1][0] - 0.1 : 1.16, X.F.length > 1 ? X.F[1][0] + 0.16 : 1.5)), g = lerp(d, f, turn), flat = d > 0 ? 180 * (1 - (g + 1) / 2) : 180 - 180 * (g * d < 0 ? (1 - g * d) / 2 : (1 - g * d) / 2);
      const head = id === 'nobHeadA' ? smooth(N4.U(t, 0.9, 1.4)) : 0, hb = head * (t < e ? -5 * smooth(N4.U(t, e - 0.4, e - 0.1)) : 18 * castBump(t - e, 0, 0.4, 0.05, 0.3)), lv = smooth(N4.U(tl, e - 0.5, e - 0.14));
      return [0, 1, 2].map(i => {
        const n = [0, 1, 2].filter(j => j !== me).indexOf(i), mine = i === me || !head && typeof n4Extra === 'function' && n < n4Extra(a), off = mine && i !== me ? n + 1 : 0, k = E > 0 ? 1 - N4.U(E, brk ? 0.05 : mine ? 0.34 : 0.2, brk ? 0.5 : mine ? 0.85 : 0.7) : w; if (k <= 0) return null; let x = P.x - g * (26 + 9 * (mine ? 1 : n * 2)), y = P.y - P.up - 58 - 8 * (mine ? 0 : 1 + n) + 2 * Math.sin(t * 4 + i * 2), an = flat - g * (mine ? 24 : 34 + 14 * n), sc = 1;
        if (head) { const r = [-38, -74, -110][i] * D2R; x = lerp(x, u.x - f * (64 - hb) * Math.cos(r), head); y = lerp(y, u.y - 34 + 46 * Math.sin(r), head); an = lerp(an, flat - f * [-38, -74, -110][i], head); }
        else if (mine && lv > 0) { sc = lerp(1, 1.25, lv); if (id === 'nobWristA') { const z = easeOut(N4.U(tl, e + 0.05 * off, e + 0.06 + 0.05 * off)); x = lerp(x, u.x - d * (92 + (off === 1 ? -26 : off ? 26 : 0)), lv); y = lerp(y, u.y - 92 + 52 * z, lv); an = lerp(an, 90 - f * 8, lv); } else { const z = tl < e - 0.02 ? -8 * smooth(N4.U(tl, e - 0.24, e - 0.06)) : 86 * easeOut(N4.U(tl, e - 0.02 + 0.05 * off, e + 0.08 + 0.05 * off)); x = lerp(x, u.x - f * (58 - z) - f * 10 * off, lv); y = lerp(y, u.y - 43 + (off === 1 ? -17 : off ? 15 : 0), lv); an = lerp(an, flat + f * (off === 1 ? -9 : off ? 15 : 4), lv); } }
        return { k, x, y, a: an, sc, row: Math.min(u.y, X.y) - 2 - i * 0.1, arc: 6, side: g >= 0 ? 1 : -1, floor: id === 'nobWristA' && mine && lv >= 1 ? u.y + 2 : undefined };
      });
    },
    toss(a, T, u) {
      const X = n4AnS(a), b = nmLast(a, u, T), d = X.d, t = T - a.t0, e = X.e, f = X.f; if (u !== X.u) return null; const dead = N4.out(a, u, T), k = b && b.def.k;
      // (in his hand from the moment he has their wrist; and over he goes)
      if (id === 'nobWristA' && t > e - 0.3 && !dead && !(b && b.def.last) && (!a.done || a.blows.some(q => q.def.last && q.nobT != null && T < q.nobT))) { const z = N4.U(t, e - 0.3, e); return { x: -d * 58 * z + 0.01, up: 54 * Math.sin(Math.min(1, z * 0.92) * Math.PI) * (1 - 0.1 * z), roll: -d * 250 * smooth(z), pose: 'hurt' }; }
      if (!b) return null; const s = T - b.nobT;
      if (k === 'throwA') { if (nobSafe(b)) { const z = N4.U(s, 0, 0.42); return { x: -d * 58 * (1 - smooth(N4.U(s, 0.5, 1))) + 0.01, up: s < 0.42 ? 6 + 20 * Math.sin(z * Math.PI) - 6 * z : 0, roll: -d * lerp(250, 360, easeOut(z)), pose: 'guard', w: 1 - smooth(N4.U(s, 0.7, 1)) }; } if (dead) return null; return N4.fly(s, { D: 0.3, x: -d * 66, h: 8, r: -d * 1, lie: 0.5, dead, from: { x: -d * 58, up: -8, r: -d * 270 } }); }
      if (nobSafe(b)) { if (k === 'palm') { const z = easeOut(N4.U(s, 0, 0.3)) * (1 - smooth(N4.U(s, 0.4, 0.8))); return s < 0.8 ? { x: d * 20 * z + 0.01, up: 0, roll: 0, pose: 'guard', w: 1 - smooth(N4.U(s, 0.5, 0.8)) } : null; } return N4.held(s); }
      if (dead) return N4.fly(s, { D: 0.6, x: f * 26, h: 34, r: f, dead: true });
      if (k === 'knee1' || k === 'heelA') { const w = castBump(s, 0, 0.8, 0.04, 0.5); return { x: (k === 'knee1' ? d * 9 : 0) * w + 0.01, up: (k === 'knee1' ? 5 : -3) * castBump(s, 0, 0.26, 0.04, 0.2), roll: (k === 'knee1' ? -d * 30 : -d * 26) * w, pose: 'hurt', w }; }
      if (k === 'slapA' || k === 'tapA') { const n = a.blows.indexOf(b) % 2 ? -1 : 1, g = k === 'tapA' ? 0.4 : 1, w = castBump(s, 0, 0.4, 0.03, 0.28); return { x: d * 6 * g * w + 0.01, up: 0, roll: d * n * 20 * g * w, pose: 'hurt', w }; }
      if (k === 'palm') { const S = Math.min(92, d < 0 ? u.x - 34 : 606 - u.x), z = easeOut(N4.U(s, 0, 0.62)), h = smooth(N4.U(s, 0.86, 1.4)); return h >= 1 ? null : { x: d * S * z * (1 - h) + 0.01, up: 8 * Math.sin(h * Math.PI), roll: d * 16 * (1 - smooth(N4.U(s, 0.5, 0.9))), pose: 'hurt', w: 1 - smooth(N4.U(s, 0.8, 1.1)) }; }
      if (k === 'bonk') return N4.fly(s, { D: 0.28, x: d * 16, h: 5, r: d * 0.999, lie: 0.62, dead }); return N4.fly(s, { D: 0.66, x: f * (k === 'mule' ? 70 : 24), h: k === 'mule' ? 34 : 72, r: f * (k === 'mule' ? 2 : 1), lie: 0.22, dead });
    },
    cam(a, s, c, E) {
      const X = n4AnS(a), u = X.u, e = a.done ? a.lastL - a.t0 : X.e, d = X.d, hd = id === 'nobHeadA', K = [[0.2, 0.7, { x: u.x - d * 16, y: u.y - 34, z: 1.75 }], [X.e - 0.55, X.e - 0.1, { x: u.x - d * (hd ? 6 : 10), y: u.y - 36, z: hd ? 2.5 : 2 }]]; if (!a.done) return K; if (N3.how(a) === 'end') return K.concat([[X.e, X.e + 0.12, { x: u.x + X.f * 22, y: u.y - 36, z: 1.6 }], [X.e + 0.6, X.e + 1.3, c]]); return K.filter(q => q[0] < e).concat([[e + 0.5, e + 1.1, c]]);
    },
    act(a, d, Sp) { const X = n4AnS(a), e = X.e; Sp('n4Leave', Math.max(0.1, e - 0.6)); if (id === 'nobHeelA') Sp('nobCloth', 0.3); else Sp('anCome', 0.3); Fx.kind('anBurst', { x: a.actor.x, y: a.actor.y, d, t0: a.t0 + 0.34, life: 0.5 }); if (id === 'nobKneeA') Sp('nobCloth', 1.0); if (id === 'nobHeadA') Sp('nlkStretch', 1.0); if (id === 'nobWristA') { Sp('nobGrip', 0.6); Sp('nobCloth', 0.9); Sp('nobCloth', 1.14); Sp('nlkStretch', e - 0.34); } if (id === 'nobPalmA') Sp('nobCloth', 1.5); },
    stop(a, d, Sp) { Sp('nmRing'); Sp('n4Back', 0.3); },
    land(a, u, k, hit, d, Sp, e) {
      const X = n4AnS(a), f = X.f, n = e.blow.i;
      if (k === 'tapA') { Sp('anTok'); return; } if (k === 'slapA') { Sp('nlkSmack'); N3.shake(3, n % 2 ? -d : d, 0.14); if (hit) Fx.kind('anSting', { hitBehind: u, x: u.x, y: u.y - 34, d: n % 2 ? -d : d, sd: n + 2, t0: e.t, life: 0.3 }); return; }
      if (k === 'knee1' || k === 'heelA') { Sp('nobKick'); N3.shake(5, k === 'heelA' ? 0 : d, 0.2); if (hit) { Fx.kind('anSting', { hitBehind: u, x: u.x, y: u.y - (k === 'heelA' ? 44 : 22), d, big: 1, sd: 7, t0: e.t, life: 0.34 }); N3.dust(u.x, u.y, 5); } return; }
      Sp(k === 'throwA' ? 'n4Break' : 'anThud'); N3.shake(k === 'throwA' || k === 'bonk' ? 11 : 9, k === 'throwA' || k === 'bonk' ? 0 : f, 0.32); if (k !== 'throwA' && k !== 'bonk') Sp('n4Slice', 0.02); if (!hit || a.nobBrk) return;
      if (k === 'palm') { Fx.kind('anPalm', { hitBehind: u, u, x: u.x, y: u.y - 28, d, t0: e.t, life: 0.6 }); Fx.kind('anTrench', { floor: true, x: u.x, y: u.y, d, L: Math.min(92, d < 0 ? u.x - 34 : 606 - u.x), t0: e.t, life: 1.9 }); for (let i = 0; i < 5; i++) Fx.dust({ x: u.x + d * 18 * i, y: u.y, dir: -d, n: 5, t0: e.t + 0.05 * i }); }
      else if (k === 'bonk') { Fx.kind('anCrack', { hitBehind: u, x: u.x - d * 5, y: u.y - 40, t0: e.t, life: 0.5 }); N3.dust(u.x + d * 14, u.y, 9, 0.26); Sp('nobFlat', 0.27); }
      else if (k === 'throwA') { const x = u.x - d * 60; Fx.kind('n4Rocks', { hitBehind: u, x, y: u.y, n: 10, v: 170, w: 70, sd: 23, t0: e.t, life: 1.2 }); N3.dust(x, u.y, 12); Fx.kind('anDent', { floor: true, x, y: u.y, t0: e.t, life: 2.2 }); Sp('n4Slice', 0.05); }
      else { Fx.kind('n4Cut', { hitBehind: u, x: u.x, y: u.y - 41, a: f > 0 ? 0 : 180, n: 4, L: 104, w: 4, gap: 5, sd: 12, t0: e.t, life: 0.4 }); for (let i = 0; i < (typeof n4Extra === 'function' ? n4Extra(a) : 0); i++) Fx.kind('n4Cut', { hitBehind: u, x: u.x, y: u.y - (i ? 26 : 58), a: (f > 0 ? 0 : 180) + (i ? 14 : -10) * (f > 0 ? 1 : -1), n: 4, L: 96, w: 4, gap: 5, sd: 31 + i, t0: e.t + 0.05 * (i + 1), life: 0.4 }); if (k === 'chin4') Fx.kind('nobLift', { x: u.x, y: u.y, t0: e.t, life: 0.5, h: 70, seed: 8 }); Sp('nobFlat', 0.66); N3.dust(u.x + f * (k === 'mule' ? 70 : 24), u.y, 8, 0.66); }
    },
  });
}
Object.assign(FX_KINDS, {
  // where he was standing: the air he left with, flat along the road behind him
  anBurst(q, e, u, dt) { for (let i = 0; i < 22; i++) { const h = k => hash2(i, 6, k), v = 90 + 170 * h(1), g = (1 - Math.exp(-5 * dt)) / 5, x = e.x - e.d * (4 + v * g), y = e.y - 2 - 30 * h(2) * h(2) - 10 * u, l = (10 + 26 * h(3)) * (1 - u); q.fillStyle = h(4) > 0.8 ? N4.oil(i) : h(4) > 0.4 ? '#ffffff' : '#a8a5c6'; q.fillRect(Math.round(e.d > 0 ? x - l : x), Math.round(y), Math.round(l), h(5) > 0.6 ? 2 : 1); } },
  // a slap: three short white marks off the far side of your head. big: five
  anSting(q, e, u, dt) { const n = e.big ? 5 : 3, g = easeOut(clamp(dt / 0.1, 0, 1)); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.5 + (hash2(i, e.sd, 1) - 0.5) * 0.2, r0 = 12 + 16 * u, L = (e.big ? 30 : 19) * g * (1 - u) + 1; for (let r = 0; r < L; r++) { const w = Math.max(1, Math.round(3 * (1 - r / L) * (1 - u))); q.fillStyle = r > L * 0.75 ? N4.oil(i) : '#ffffff'; q.fillRect(Math.round(e.x + e.d * Math.cos(a) * (r0 + r)), Math.round(e.y + Math.sin(a) * (r0 + r)), w, w); } } },
  // what came out of his hand: the air itself, squashed into the shape of it, going straight through you and opening out
  anPalm(q, e, u, dt) {
    const g = easeOut(clamp(dt / 0.34, 0, 1)), S = 0.6 + 1.5 * g, X = e.x + e.d * (4 + 92 * g), o = 1 - smooth(clamp((u - 0.35) / 0.65, 0, 1)), F = [[-13, -6, 15, 3.4], [-6, -13, 20, 3.6], [1, -14, 21, 3.6], [8, -11, 18, 3.4], [13, 5, 11, 3.8]], C = ['#ffffff', '#dcdaf0', '#8c8ab0'];
    const put = (x, y, c) => { if (hash2(Math.floor(x * 0.7), Math.floor(y * 0.7), 5) < u * 1.1) return; q.fillStyle = c; q.fillRect(Math.round(X + e.d * x * 0.5), Math.round(e.y + y), 2, 2); }; q.save(); q.globalAlpha = o; for (let a = 0; a < TAU; a += 0.05) for (const z of [0, 1.6]) put(Math.cos(a) * (11 + z) * S, 6 * S + Math.sin(a) * (10 + z) * S, z ? N4.oil(a * 3 + dt * 9) : C[0]);
    for (const [fx, fy, L, w] of F) for (let s = 0; s < L; s += 0.8) for (const z of [-1, 1]) { const t = fx > 12 ? 0.9 : fx * 0.02, x = fx + Math.sin(t) * s + z * w * Math.sqrt(Math.max(0, 1 - Math.max(0, (s - L + w) / w) ** 2)), y = fy - Math.cos(t) * s + 6; put(x * S, y * S, z * e.d > 0 ? C[0] : C[1]); } for (let i = 0; i < 26; i++) { const h = k => hash2(i, 9, k), y = e.y + (h(1) - 0.5) * 60 * S, L = (20 + 60 * h(2)) * (1 - u), x = e.x + e.d * (g * 110 * (0.5 + h(3)) - 10); q.fillStyle = h(4) > 0.8 ? N4.oil(i) : C[Math.floor(h(5) * 3)]; q.fillRect(Math.round(e.d > 0 ? x - L : x), Math.round(y), Math.round(L), 1); } q.restore();
  },
  // two lines your heels left
  anTrench(q, e, u, dt) { const n = e.L * easeOut(clamp(dt / 0.6, 0, 1)), al = 1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)); q.save(); q.globalAlpha = al; for (const z of [-3, 2]) for (let i = 0; i < n; i++) { const w = Math.round(1.4 + 1.6 * hash2(i >> 2, z + 5, 4)), x = Math.round(e.x + e.d * i), y = Math.round(e.y + z + (hash2(i >> 3, z + 9, 2) - 0.5) * 1.6); q.fillStyle = '#b094c0'; q.fillRect(x, y - 1, 1, 1); q.fillStyle = '#0c0816'; q.fillRect(x, y, 1, w); q.fillStyle = '#7c6490'; q.fillRect(x, y + w, 1, 1); } q.restore(); },
  // two foreheads: white, straight, uneven cracks in the air out from between them
  anCrack(q, e, u, dt) { const g = easeOut(clamp(dt / 0.07, 0, 1)); for (let i = 0; i < 9; i++) { const h = k => hash2(i, 13, k), a = (i + 0.6 * (h(1) - 0.5)) / 9 * TAU, L = (26 + 52 * h(2)) * g; let o = 0; for (let r = 8; r < L; r++) { if (r % 9 === 0) o += (h(r) - 0.5) * 7; if (r < L * u * 1.3) continue; const w = Math.max(1, Math.round(3.4 * (1 - r / L) * (1 - u))), x = e.x + Math.cos(a) * r - Math.sin(a) * o, y = e.y + Math.sin(a) * r + Math.cos(a) * o; q.fillStyle = '#0b0b14'; q.fillRect(Math.round(x), Math.round(y) + w, w, 1); q.fillStyle = r > L * 0.8 ? N4.oil(i) : '#ffffff'; q.fillRect(Math.round(x), Math.round(y), w, w); } } },
  // the shape of you, in the road
  anDent(q, e, u, dt) { const al = 1 - smooth(clamp((u - 0.75) / 0.25, 0, 1)); q.save(); q.globalAlpha = al; for (let i = 0; i < 13; i++) { const h = k => hash2(i, 31, k), a = (i + 0.5 * h(1)) / 13 * TAU, L = (26 + 30 * h(2)) * easeOut(clamp(dt / 0.12, 0, 1)); let o = 0; for (let r = 9; r < L; r++) { if (r % 7 === 0) o += (h(r) - 0.5) * 5; const w = Math.max(1, Math.round(2.6 * (1 - r / L))), x = Math.round(e.x + Math.cos(a) * r - Math.sin(a) * o), y = Math.round(e.y + (Math.sin(a) * r + Math.cos(a) * o) * 0.42); q.fillStyle = '#b094c0'; q.fillRect(x, y - 1, 1, 1); q.fillStyle = '#0c0816'; q.fillRect(x, y, w, w); } } for (let y = -6; y <= 6; y++) { const w = Math.round(19 * Math.sqrt(1 - (y / 6.5) ** 2)); q.fillStyle = y < -3 ? '#0e0818' : y < 2 ? '#221836' : '#36284c'; q.fillRect(Math.round(e.x - w), Math.round(e.y + y), w * 2, 1); } q.restore(); },
});
for (const k of ['anTrench', 'anDent']) FX_FLOOR.add(k);
Object.assign(SOUNDS, {
  anCome(S, t) { S.swish(t, { dur: 0.4, f0: 400, fp: 3400, f1: 900, q: 0.9, gain: 0.3, peak: 0.7, pan: 0.1 }); S.thump(t, { f0: 130, f1: 60, dur: 0.12, gain: 0.35 }); },
  anTok(S, t) { S.thump(t, { f0: 420, f1: 260, dur: 0.06, gain: 0.35 }); S.burst(t, { dur: 0.02, f: 1800, q: 3, gain: 0.2 }); },
  anThud(S, t) { S.thump(t, { f0: 150, f1: 34, dur: 0.4, gain: 0.8 }); S.burst(t, { dur: 0.06, f: 1600, f1: 500, q: 0.9, gain: 0.45 }); S.swish(t, { dur: 0.45, f0: 1600, fp: 600, f1: 160, q: 0.7, gain: 0.24, peak: 0.1 }); },
});
