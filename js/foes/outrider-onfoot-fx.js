'use strict';
// THE OUTRIDER, KNOCKED OFF (plan 56, step 9): her poses on foot, how she and the loose horse are drawn each frame, the lance stood in the
// ground, the sabre's crescent, the effects and the sounds. The rules and the moves: outrider-onfoot-moves.js.

// ---------------------------------------------------------------- her poses on foot
// Heights are the saddle's, 14 px up, as in the rest of her poses; both feet are on the floor (ffy, fby 14) in all but the ones in the air
{
  const ON = Object.assign({}, OU_POSES.idle, { ft: 1, ln: 0, rn: 0, ffy: 14, fby: 14, wa: OU_SHEATH, wd: 0 }), S = (n, o) => ouPose(n, Object.assign({}, ON, o));
  const HILT = { rEx: 2, rEy: -34, rHx: 6.6, rHy: -31.6 }, HELD = { lEx: 5, lEy: -35, lHx: 4, lHy: -30 };
  S('sStand', Object.assign({ ff: 7, fb: -6, drop: 2, lean: 2, tip: 2 }, HILT, HELD));
  S('sCoil', Object.assign({ ff: 10, fb: -10, drop: 7, lean: 8, tip: 8 }, HILT, HELD, { rEx: -3, rEy: -34, rHx: 5.6, wd: 0.1 }));
  S('sRun', Object.assign({ ff: 6, fb: -6, drop: 3, lean: 9, tip: 8 }, HILT, HELD, { rHx: 5.4, wd: 0.9 }));
  S('sDrawB', Object.assign({ ff: 8, fb: -8, drop: 4, lean: 7, tip: 8 }, HELD, { rEx: 4, rEy: -38, rHx: 10, rHy: -34, wa: 156, sb: 1, wd: 0.9 }));
  S('sCut1', { ff: 12, fb: -9, drop: 5, lean: 9, tip: 10, rEx: 4, rEy: -39, rHx: 11, rHy: -38, wa: -6, sb: 1, lEx: -1, lEy: -36, lHx: -6, lHy: -32, wd: 0.9 });
  S('sCut1T', { ff: 7, fb: -8, drop: 2, lean: 3, tip: 0, rEx: 1, rEy: -47, rHx: 3, rHy: -54, wa: -112, sb: 1, lEx: -1, lEy: -36, lHx: -6, lHy: -33, wd: 0.8 });
  S('sTurn', { ff: 5, fb: -6, drop: 6, lean: -2, tip: -8, rEx: -5, rEy: -46, rHx: -5, rHy: -53, wa: -128, sb: 1, lEx: 6, lEy: -38, lHx: 10, lHy: -42, wd: 0.6 });
  S('sHigh', { ff: 9, fb: -7, drop: 3, lean: -5, tip: -8, rEx: -6, rEy: -47, rHx: -6, rHy: -55, wa: -156, sb: 1, lEx: 6, lEy: -40, lHx: 11, lHy: -45, wd: 0.3 });
  S('sCut2', { ff: 13, fb: -10, drop: 7, lean: 10, tip: 14, rEx: 4, rEy: -40, rHx: 11, rHy: -38, wa: 12, sb: 1, lEx: -2, lEy: -38, lHx: -7, lHy: -36, wd: 0.5 });
  S('sHop', { ff: 5, fb: -5, drop: 9, lean: 7, tip: 8, rEx: -4, rEy: -38, rHx: -4, rHy: -32, wa: 110, sb: 1, lEx: 1, lEy: -36, lHx: -2, lHy: -31, wd: 0.3 });
  const TUCK = { ff: 6, fb: 3, ffy: 21, fby: 20, drop: 4, lean: 9, tip: 24, lEx: 5, lEy: -36, lHx: 9, lHy: -33, wd: 0.5 };
  S('fTuck', Object.assign({}, TUCK, { rEx: -4, rEy: -38, rHx: -3, rHy: -32, wa: 140, sb: 1 })); S('tTuck', Object.assign({}, TUCK, { rEx: 3, rEy: -36, rHx: 8, rHy: -32, face: 1 }));
  S('tOff', { ff: 10, fb: 5, ffy: 19, fby: 17, lean: -5, tip: -16, face: 1, rEx: 4, rEy: -46, rHx: 9, rHy: -51, lEx: 8, lEy: -42, lHx: 13, lHy: -46, wd: 0.8 });
  S('tFlail', { ff: 11, fb: 2, ffy: 22, fby: 17, lean: -9, tip: -24, face: 1, rEx: -4, rEy: -48, rHx: 0, rHy: -56, lEx: 8, lEy: -46, lHx: 12, lHy: -52, wd: 0.7 });
  S('tVault', { ff: -3, fb: -8, ffy: 18, fby: 21, lean: 5, tip: 10, face: 1, rEx: 2, rEy: -48, rHx: 6, rHy: -55, lEx: 8, lEy: -46, lHx: 12, lHy: -51, wd: 0.8 });
  S('sLow', { ff: 12, fb: -9, drop: 10, lean: 10, tip: -2, rEx: 0, rEy: -34, rHx: 6, rHy: -32, lEx: 9, lEy: -33, lHx: 13, lHy: -26, wd: 0.2 });
  S('sLowS', { ff: 12, fb: -9, drop: 9, lean: 8, tip: 2, rEx: -7, rEy: -38, rHx: -12, rHy: -34, wa: 172, sb: 1, lEx: 8, lEy: -35, lHx: 12, lHy: -29, wd: 0.4 });
  S('sRunS', { ff: 6, fb: -6, drop: 3, lean: 8, tip: 6, rEx: -6, rEy: -37, rHx: -10, rHy: -32, wa: 164, sb: 1, lEx: 6, lEy: -36, lHx: 10, lHy: -38, wd: 0.8 });
  S('sPut', Object.assign({}, OU_POSES.sStand, { sb: 1, wa: OU_SHEATH })); S('sAim', { ff: 9, fb: -8, drop: 4, lean: 4, tip: 8, rEx: 3, rEy: -42, rHx: 9, rHy: -43, wa: -4, sb: 1, lEx: 4, lEy: -35, lHx: 3, lHy: -30 });
  S('sHurt', { ff: 3, fb: -10, drop: 3, lean: -8, tip: -20, face: 1, rEx: -6, rEy: -38, rHx: -2, rHy: -44, lEx: 3, lEy: -40, lHx: 8, lHy: -42 });
  S('sKneel', { ff: 10, fb: -6, drop: 10, lean: 8, tip: 22, face: 1, rEx: 2, rEy: -36, rHx: 7, rHy: -29, lEx: 8, lEy: -36, lHx: 11, lHy: -30 });
  S('sWh', { ff: 6, fb: -5, drop: 1, lean: 0, tip: -6, rEx: 5, rEy: -40, rHx: 8.5, rHy: -47, lEx: -3, lEy: -36, lHx: -6, lHy: -31 });
  S('sLook', { ff: 6, fb: -5, drop: 1, lean: -1, tip: -8, face: 2, rEx: 4, rEy: -35, rHx: 8, rHy: -34, lEx: -4, lEy: -36, lHx: -5, lHy: -31 });
  S('sRunO', { ff: 6, fb: -6, drop: 3, lean: 9, tip: 4, rEx: 5, rEy: -37, rHx: 9, rHy: -38, lEx: -4, lEy: -37, lHx: -7, lHy: -33, wd: 0.8 });
  S('sWon', Object.assign({}, OU_POSES.sStand, { sb: 1, rEx: 2, rEy: -35, rHx: 4, rHy: -40, wa: -128, face: 2, tip: -6, lean: 0 }));
  S('dSag', { ff: 10, fb: -7, drop: 11, lean: 9, tip: 24, face: 1, rEx: 3, rEy: -35, rHx: 8, rHy: -28, lEx: 9, lEy: -35, lHx: 13, lHy: -27 }); S('dUp', { ff: 8, fb: -5, drop: 8, lean: 3, tip: -4, face: 2, rEx: 1, rEy: -35, rHx: 5, rHy: -29, lEx: 8, lEy: -42, lHx: 13, lHy: -45 });
  // up into the saddle at a run: a hand on it, a spring, a leg over
  const R9 = Object.assign({}, OU_POSES.ride, { ln: 0, wd: 0.9 });
  ouPose('cGrab', Object.assign({}, R9, { ft: 1, rx: 8, ffy: 14, fby: 14, ff: 7, fb: -7, drop: 7, lean: 6, tip: 0, rEx: 4, rEy: -42, rHx: 2, rHy: -50, lEx: 8, lEy: -42, lHx: 12, lHy: -49 }));
  ouPose('cUp', Object.assign({}, R9, { ft: 0.22, rx: 5, ff: 4, fb: -8, ffy: 14, fby: 22, drop: -4, lean: 10, tip: 6, rEx: 4, rEy: -34, rHx: 5, rHy: -29, lEx: 9, lEy: -36, lHx: 14, lHy: -35 }));
  ouPose('cSit', Object.assign({}, R9, { ft: 0, rx: 0, drop: 2, hy: 3, lean: 5, tip: 6, rEx: -1, rEy: -35, rHx: 8, rHy: -36, lEx: 8, lEy: -36, lHx: 13, lHy: -34 }));
  ouPose('cTake', Object.assign({}, OU_POSES.ride, { lean: 2, rEx: -3, rEy: -39, rHx: 7, rHy: -39, wa: -62, wd: 0.9 }));
  // the horse alone
  const OH = (n, b, o) => ouPose(n, Object.assign({}, OU_POSES[b], o, { rn: 0 })); OH('oStand', 'idle', { nk: -2, hk: 10, wd: 0.06 }); OH('oGo', 'ride', { adv: 1, nk: 4, hk: 8, er: 0.5 });
  OH('oLeap0', 'ride', { adv: 1, hr: -14, hy: 3, nk: -4, hk: 14, er: 1, nfk: 0.25, ffk: 0.2, nhx: 5, fhx: 7 }); OH('oLeap', 'ride', { adv: 1, hr: -15, hy: -5, nk: 10, hk: 12, er: 1, nfk: 1, ffk: 0.8, nhx: -9, fhx: -7, nhu: 6, fhu: 4, nhc: 0.5, fhc: 0.4 });
}
const ouThrowKeys = fwd => (fwd ? [[0, 'tOff', 0], [0.2, 'tVault', 0.2, 'out'], [0.36, 'tTuck', 0.16], [0.6, 'tTuck', 0], [0.76, 'sLow', 0.14], [1.36, 'sLow', 0], [1.66, 'sStand', 0.3]] : [[0, 'tOff', 0], [0.16, 'tFlail', 0.16, 'out'], [0.4, 'tTuck', 0.22], [0.84, 'tTuck', 0], [1.0, 'sLow', 0.16], [1.56, 'sLow', 0], [1.88, 'sStand', 0.3]]);
// her own fall on foot: to one knee; the horse comes to her; she reaches up to it
const OU_DOWN = [[0, 'sHurt', 0], [0.5, 'dSag', 0.42, 'out'], [3.5, 'dSag', 0], [4.1, 'dUp', 0.6]];

// ---------------------------------------------------------------- on her feet: a run whose feet stay where they come down
const OU_STRIDE = { stride: 58, duty: 0.3, up: 9, over: 3 };
function ouFootAt(k) {
  const G = OU_STRIDE, S = G.duty * G.stride; if (k < G.duty) return { x: 1 + S * (0.5 - k / G.duty), u: 0 };
  const s = (k - G.duty) / (1 - G.duty); return { x: 1 + S * (smooth(s) - 0.5) + G.over * Math.sin(Math.PI * clamp((s - 0.4) / 0.6, 0, 1)), u: G.up * Math.pow(Math.sin(Math.PI * s), 0.9) };
}
function ouStride(v, p, d, w, t) {
  if (w <= 0) { v.ouFt = null; return; } const ph = d / OU_STRIDE.stride, A = ouFootAt(ouFrac(ph)), B = ouFootAt(ouFrac(ph + 0.5)), was = v.ouFt, dir = p.fl > 0.5 ? 1 : -1;
  p.ff = lerp(p.ff, A.x, w); p.ffy = lerp(p.ffy, 14 + A.u, w); p.fb = lerp(p.fb, B.x, w); p.fby = lerp(p.fby, 14 + B.u, w); p.drop -= 1.6 * Math.abs(Math.sin((ph * 2 + 0.2) * Math.PI)) * w;
  v.ouFt = ph; if (was == null || ph <= was || w < 0.5) return;
  for (const o of [0, 0.5]) if (Math.floor(ph + o) > Math.floor(was + o)) { Sfx.play('ouStep'); Fx.kind('ouDust', { x: v.x - dir * 8, y: v.y, d: dir, r: 3.4, n: 4, t0: t, life: 0.5, seed: Math.floor(ph * 2) % 11 + (o ? 5 : 0) }); }
}
const ouKeyed = (K, s, base) => { const L = K.map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] })); L.move = {}; return poseAt(L, OU_POSES, base, s); };
// standing: she breathes; looks round for the horse; beats the dust off her sleeve; pushes the hilt out an inch and clicks it home
function ouStand(v, p, t) {
  Object.assign(p, OU_POSES[View.F.over === 'lost' ? 'sWon' : v.u.broken ? 'sKneel' : 'sStand']); const br = Math.sin(t * 2.1); p.drop += 0.6 + 0.6 * br; p.rHy += 0.4 * br; p.tip += 0.8 * Math.sin(t * 0.9);
  if (v.u.broken || View.F.over) { p.lean += br; return; } const age = t - (v.ouStT || 0), q = age % 13, L = { face: 2, tip: -10, lean: 0 };
  ouPlay(p, q, [[1.8, null], [2.2, L], [3.4, Object.assign({}, L, { tip: -14 })], [3.8, null]]);
  const D = { lEx: 4, lEy: -40, lHx: 1, lHy: -38, tip: 14, face: 3 }, d2 = Object.assign({}, D, { lHx: -3, lHy: -33 }); ouPlay(p, q, [[5.6, null], [6.0, D], [6.16, d2, 'in'], [6.34, D], [6.5, d2, 'in'], [6.68, D], [6.84, d2, 'in'], [7.3, null]]);
  const out = { rHx: p.rHx + 2.6, rHy: p.rHy - 1 }; ouPlay(p, q, [[9.6, null], [9.9, out], [10.5, out], [10.58, null]]);
  const n = Math.floor((age + 13 - 10.56) / 13); if (v.ouClick !== n) { if (v.ouClick != null && n > v.ouClick && q < 11) Sfx.play('ouClick'); v.ouClick = n; }
}

// ---------------------------------------------------------------- the crescent the sabre leaves: where her hand was, and the blade's angle
const OU_DSTEEL = ['#ffffff', '#e8f2fa', '#a4c4dc', '#5a7a94'];
function ouSwung(v, p, t) { const O = ouRig(p), L = v.ouCut || (v.ouCut = []), q = L[L.length - 1]; if (q && t < q.t - 0.05) L.length = 0; else if (q && t <= q.t) return; L.push({ t, x: v.x, y: v.y + (v.lift || 0), hx: O.G.hand.x, hy: O.G.hand.y, wa: p.wa, f: v.flip ? -1 : 1 }); if (L.length > 30) L.shift(); }
function ouCrescent(q, v, t) {
  const L = v.ouCut; if (!L) return; const life = 0.17;
  for (let i = 1; i < L.length; i++) {
    const A = L[i - 1], B = L[i]; if (B.t - A.t > 0.07 || t - B.t > life || t < B.t - 0.02 || A.f !== B.f) continue; const n = Math.max(2, Math.ceil(Math.abs(B.wa - A.wa) / 1.5));
    for (let j = 0; j < n; j++) {
      const k = j / n, age = (t - lerp(A.t, B.t, k)) / life; if (age >= 1) continue; const an = lerp(A.wa, B.wa, k) * D2R, hx = lerp(A.x + A.f * A.hx, B.x + B.f * B.hx, k), hy = lerp(A.y + A.hy, B.y + B.hy, k), r0 = lerp(9, 25, Math.pow(Math.max(0, age), 0.7)), c = Math.cos(an) * A.f, s = Math.sin(an);
      for (let r = r0; r <= 29; r++) { const e = (r - r0) / (29.01 - r0); ouPx(q, hx + c * r, hy + s * r, OU_DSTEEL[e > 0.82 ? 0 : e > 0.5 ? (age < 0.35 ? 0 : 1) : e > 0.25 ? 2 : 3], (1 - age) * (0.35 + 0.8 * e)); }
    }
  }
  q.globalAlpha = 1;
}
{ const do0 = ART.outrider.drawOver; ART.outrider.drawOver = function (q, v, t) { do0.call(this, q, v, t); ouCrescent(q, v, t); }; }

// ---------------------------------------------------------------- her lance, out of her hand: end over end through the air, then stood in the ground
const OU_LN = { key: '', st: {} };
function ouLanceSprite(ang, hang, t) {
  const an = Math.round(ang / 5) * 5, f = Math.floor(t * 12), key = an + '|' + f + '|' + (hang ? 1 : 0); if (OU_LN.key === key) return OU_LN.st; OU_LN.key = key;
  castRamps(OU); const R = OU.R, at = castAt(ouV(0, 0), an), O = { lance: at, lg: OU_LANCE_AT.lg }, A = at(OU_LANCE - O.lg - 15), P = []; for (let i = 0; i < 8; i++) P.push(hang ? ouV(A.x + i * 0.5 + Math.sin(f * 0.5 + i * 0.7) * i * 0.35, A.y - 0.5 + i * 1.5) : ouV(A.x + Math.sin(an * D2R) * i * 2.4, A.y - Math.cos(an * D2R) * i * 2.4));
  prBegin(-60, -60, 60, 60); ouLance(O, {}, R, { pen: P }); sprKeep(OU_LN.st, true, null, '#e2e8f0'); return OU_LN.st;
}
// where it is: in her hand until the block, up and over, and point first into the ground; there until she rides by
function ouLanceWhere(v, t) {
  const a = View.actOf(v, t), T = a ? View.dispTime(a, t) : t, gx = OU_LANCE_AT.x, gy = OU_LANCE_AT.y - 36, A = OU_LANCE_AT.wa;
  if (a && a.ouThrown) {
    const s = T - a.ouThrown.L, W = ouThrowWay(a, a.ouThrown.L), k = clamp(s / 0.98, 0, 1); if (s <= 0) return null;
    if (k >= 1) return { x: gx, y: gy, ang: A + 8 * Math.exp(-5 * (s - 0.98)) * Math.sin((s - 0.98) * 46), in: true };
    return { x: lerp(W.x + (W.fwd ? 6 : -6), gx, k), y: lerp(W.y - 46, gy, k) - 320 * k * (1 - k), ang: lerp(W.fwd ? -14 : 194, A + (W.fwd ? 720 : 360), k), in: false };
  }
  if (a && a.move.ouCall && T - a.t0 >= OU_W.grab) return null; return v.u.foot ? { x: gx, y: gy, ang: A, in: true } : null;
}
function ouLanceProp(V, v) {
  const F = V.F; if (v.ouLn === F) return; v.ouLn = F;
  (V.props || (V.props = [])).push({ F, t0: 0, t1: 1e9, y: t => { const L = ouLanceWhere(v, t); return L && L.gy || OU_LANCE_AT.y; }, draw(q, t) {
    const L = ouLanceWhere(v, t); if (!L) return; const gx = L.gx || OU_LANCE_AT.x + 4, gy = L.gy || OU_LANCE_AT.y; q.save(); if (L.in) { q.beginPath(); q.rect(-200, -400, 1200, 401 + gy); q.clip(); } sprDraw(q, ouLanceSprite(L.ang, L.in, t), L.x, L.y, {}); q.restore();
    if (L.in) for (let i = -4; i <= 4; i++) { ouPx(q, gx + i, gy + (Math.abs(i) > 2 ? 1 : 0), OU_DUST[Math.abs(i) > 2 ? 0 : 1]); if (Math.abs(i) < 3) ouPx(q, gx + i, gy + 1, OU_DUST[0]); } q.globalAlpha = 1;
  } });
}

// ---------------------------------------------------------------- every frame: her
const ouAlone = (u, a, T) => (a && a.ouThrown ? T > a.ouThrown.L : a && a.move.ouCall ? T < a.t0 + OU_W.join : !!u.foot);
// a change of what they are doing eases in from the pose they were last drawn in
function ouEase(v, p, t, mode, k) {
  if (v.ouMd !== mode) { v.ouFrom = v.ouMd != null && v.ouP ? v.ouP : null; v.ouMd = mode; v.ouMt = t; } const u = clamp((t - v.ouMt) / k, 0, 1), A = v.ouFrom;
  if (A && u < 1) { const e = smooth(u); for (const c in p) if (typeof p[c] === 'number' && typeof A[c] === 'number' && c !== 'fl' && c !== 'sl' && c !== 'ln' && c !== 'roll' && c !== 'piv') p[c] = OU_SWITCH[c] ? (e > 0.5 ? p[c] : A[c]) : lerp(A[c], p[c], e); }
  v.ouP = Object.assign({}, p);
}
const OU_BIG = { hitY: 44, front: 28, tall: 92, mass: 2.2, tagDown: 0 }, OU_SMALL = { hitY: 22, front: 13, tall: 50, mass: 1.2, tagDown: 36 }, OU_HURTS = ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'];
{
  const st1 = ART.outrider.state;
  ART.outrider.state = function (v, p, t, a) {
    const u = v.u, T = a && View.dispTime ? View.dispTime(a, t) : t, on = v.ouSolo = ouAlone(u, a, T); Object.assign(this, on ? OU_SMALL : OU_BIG); ouLanceProp(View, v);
    if (!on) {
      v.ouMd = null; v.ouP = null; if (!(a && a.move.ouCall)) return st1.call(this, v, p, t, a);
      // running beside it, up, and the lance out of the ground as they go by
      const s = T - a.t0; ouCarry(v, p, t, ouOn(ouCallWay(a, ouHorseOf(View.F)), s), 1); if (p.ft > 0.5) ouStride(v, p, v.x - OU_HOME.x, 1 - smooth(clamp((s - OU_W.join - 0.06) / 0.1, 0, 1)), t);
      p.ln = s >= OU_W.grab ? 1 : 0; if (p.ln) { const k = smooth(clamp((s - OU_W.grab) / 0.44, 0, 1)); p.wa = lerp(OU_LANCE_AT.wa, p.wa, k); p.lg = lerp(OU_LANCE_AT.lg, p.lg, k); } v.ouPat = null; return;
    }
    const dt = clamp(t - (v.ouT == null ? t : v.ouT), 0, 0.1); if (v.ouT != null && t < v.ouT - 1e-6) { v.ouCut = null; v.ouMd = null; v.ouP = null; } v.ouT = t; v.ouPat = null; v.ouSee = v.ouSee || 0; let W = null, mode;
    if (u.down) { const s = v.ouDn = v.fallT != null && t >= v.fallT ? t - (v.ouBack ? v.fallT : Math.max(v.fallT, v.fallShownT || 0)) : 0; Object.assign(p, ouKeyed(OU_DOWN, s, 'sHurt')); if (s > 0.9) p.drop += 0.5 + 0.5 * Math.sin(s * 2.4); p.fl = s < 3.7 ? 1 : 0; mode = 'down'; }
    else if (a && a.ouThrown) { W = ouThrowWay(a, T); Object.assign(p, ouKeyed(ouThrowKeys(W.fwd), W.s, 'tOff')); if (W.s > 1.1 && W.s < 1.7) { p.face = 2; p.tip -= 10 * smooth(clamp((W.s - 1.1) / 0.2, 0, 1)); } mode = 'thrown'; }
    else if (a && a.move.ouFoot) { W = ouCutWay(a, T); mode = 'cut' + a.t0; }
    else if (a && a.move.ouCall) { const s = T - a.t0; W = ouCallFoot(a, s); mode = 'call'; if (s > OU_W.whistle && s < 0.86) p.tip += 1.2 * Math.sin(s * 40); }
    else {
      mode = u.broken ? 'dazed' : 'stand'; if (v.ouMd !== mode) { v.ouStT = t; v.ouClick = null; } ouStand(v, p, t);
      const aimed = !v.react && ((typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === u.id) || v.dlAimTest); v.ouSee = clamp(v.ouSee + (aimed ? dt : -dt) / 0.36, 0, 1);
      if (v.ouSee > 0 && !u.broken) { const k = v.ouSee, one = k < 0.4, A = one ? p : OU_POSES.sDrawB, B = OU_POSES[one ? 'sDrawB' : 'sAim'], e = smooth(one ? k / 0.4 : (k - 0.4) / 0.6); for (const c of OU_HURTS.concat('wa')) p[c] = lerp(A[c], B[c], e); p.sb = 1; p.face = 0; }
      const f = Math.min(1, View.flinchOf(v, t)); if (f > 0) { const H = OU_POSES.sHurt; for (const c of OU_HURTS) p[c] = lerp(p[c], H[c], f); if (f > 0.3) p.face = 1; }
    }
    p.sl = 1; p.ln = 0; p.rn = 0; p.tn = 1; p.ft = 1; p.rx = 0; if (W) { v.x = Math.round(W.x); v.y = Math.round(W.y); v.lift = -Math.round(W.up); p.fl = W.fl; ouStride(v, p, W.d, W.run, t); }
    ouEase(v, p, t, mode, mode === 'thrown' ? 0.001 : 0.18); v.flip = p.fl > 0.5; if (W && W.roll) { p.roll = Math.round(W.roll / 5) * 5; p.piv = 16; }
    if (a && a.move.ouFoot && p.sb > 0.5 && a.blows.some(b => T > b.L - 0.13 && T < b.L + (b.def.ou === 'cut' ? 0.2 : 0.07) && !(a.done && b.i >= a.bi))) ouSwung(v, p, t);
    // low and fast: a thin line of dust behind her
    if (W && W.sp > 130 && !W.air) { const L = v.ouCloud || (v.ouCloud = []), q = L[L.length - 1]; if (q && t < q.t) L.length = 0; if (!L.length || Math.abs(W.x - L[L.length - 1].x) > 7) L.push({ t, d: W.d, x: W.x, y: W.y, r: 0.34, s: p.fl > 0.5 ? 1 : -1, n: Math.round(W.d / 7) + 40 }); while (L.length > 120) L.shift(); }
    // her hand up to its nose
    if (u.down && v.ouDn > 4.1) { const hv = View.of(ouHorseOf(View.F)), N = hv && hv.ouNose; if (N) { const k = smooth(clamp((v.ouDn - 4.1) / 0.6, 0, 1)); p.lHx = lerp(p.lHx, Math.abs(N.x - v.x) - 0.6 * p.lean, k); p.lHy = lerp(p.lHy, N.y - v.y - 14 - p.drop, k); p.lEx = p.lHx * 0.55; p.lEy = p.lHy + 5; ouPats(p, v.ouDn - 5.55); } }
  };
}

// felled away from her own ground (a counter in the middle of a move): on foot the blow throws her clear across to it, in the saddle the horse
// carries her back; her fall starts when she is there
{
  const st2 = ART.outrider.state;
  ART.outrider.state = function (v, p, t, a) {
    const u = v.u; st2.call(this, v, p, t, a);
    if (!u.down) { v.ouLive = { x: v.x, y: v.y, l: v.lift || 0, p: Object.assign({}, p) }; v.ouBack = null; return; }
    const L = v.ouLive; if (!L || Math.abs(L.x - u.x) < 24) return; const dx = u.x - L.x;
    if (v.fallT != null && !v.ouBack) { v.ouBack = { t0: v.fallT - 0.1, len: u.foot ? 0.95 : 0.3 + clamp(Math.abs(dx) / 190, 0.6, 1.6) }; v.fallT = v.ouBack.t0 + v.ouBack.len; }
    const B = v.ouBack, s = B ? t - B.t0 : -1; if (u.foot && L.p.sb > 0.5 && B && s >= B.len - 0.2) { const h = ouRig(p).G.hand; p.sb = 1; p.wa = Math.asin(clamp(-h.y / OU_BLADE, 0.2, 1)) / D2R; }          // (it was out: she goes down leaning on it)
    if (B && s >= B.len) return;
    if (s <= 0) { Object.assign(p, L.p); v.x = L.x; v.y = L.y; v.lift = L.l; v.flip = p.fl > 0.5; return; }
    if (u.foot) {
      const air = 0.62, k = clamp(s / air, 0, 1), g = clamp((s - air) / 0.25, 0, 1), far = dx - Math.sign(dx) * 16; v.x = Math.round(L.x + far * k + Math.sign(dx) * 16 * easeOut(g)); v.y = Math.round(lerp(L.y, u.y, k)); v.lift = Math.round(lerp(L.l, 0, k) - 200 * k * (1 - k));
      const was = p.wa, sb = p.sb; Object.assign(p, ouKeyed([[0, 'tOff', 0], [0.16, 'tTuck', 0.14], [0.46, 'tTuck', 0], [0.62, 'sLowS', 0.16], [0.7, 'sLowS', 0], [0.95, 'sHurt', 0.25]], s, 'tOff')); p.sl = 1; p.ln = 0; p.rn = 0; p.tn = 1; p.ft = 1; p.rx = 0; p.fl = dx > 0 ? 1 : 0; v.flip = p.fl > 0.5;
      p.sb = L.p.sb > 0.5 ? 1 : 0; if (p.sb) p.wa = s > B.len - 0.2 && sb ? lerp(172, was, smooth((s - B.len + 0.2) / 0.2)) : 172; if (k < 1) { p.roll = Math.round(360 * smooth(clamp((s - 0.06) / 0.5, 0, 1)) / 5) * 5; p.piv = 16; }
      if (k >= 1 && !B.hit) { B.hit = true; Sfx.play('ouBody'); Sfx.play('ouSkid', 0.05); for (const d of [1, -1]) Fx.kind('ouDust', { x: v.x, y: v.y, d, r: 8, n: 6, t0: t, life: 0.8, seed: 81 + d }); Fx.kind('ouClods', { x: v.x, y: v.y, d: -Math.sign(dx), n: 7, t0: t, life: 0.55, seed: 83 }); View.shake = { t0: t, amp: 4, dir: 0, len: 0.22 }; }
      if (s > B.len - 0.02) v.ouP = Object.assign({}, p); return;
    }
    const run = B.len - 0.3, k = smooth(clamp(s / run, 0, 1)), dir = dx > 0 ? -1 : 1, c0 = L.p.fl > 0.5 ? 1 : -1, i = smooth(clamp(s / 0.25, 0, 1)), o = smooth(clamp((s - run) / 0.3, 0, 1)), turn = (A, C, q) => (A === C ? C : (q < 0.5 ? A : C) * Math.abs(Math.cos(Math.PI * q)));
    for (const c in OU_POSES.hurt) if (typeof p[c] === 'number' && typeof L.p[c] === 'number') p[c] = OU_SWITCH[c] ? OU_POSES.hurt[c] : lerp(L.p[c], OU_POSES.hurt[c], i);
    v.lift = Math.round(L.l * (1 - i)); ouCarry(v, p, t, { x: L.x + dx * k, y: lerp(L.y, u.y, k), d: Math.abs(dx) * k, sp: s < run ? 170 : 0, c: o > 0 ? turn(dir, 1, o) : turn(c0, dir, i) }, i * (1 - smooth(clamp((s - run + 0.2) / 0.3, 0, 1))));
  };
}

// ---------------------------------------------------------------- every frame: the horse on its own
{
  const AH = ART.outhorse, hs0 = AH.state, ALL = Object.keys(OU_POSES.oStand);
  AH.drawBack = ART.outrider.drawBack; AH.drawOver = (q, v, t) => { const R = v.ouTr; if (R) for (const k in R) if (R[k].length) ouBand(q, R[k], t, 0.17, 5, OU_EARTH); };
  AH.state = function (v, p, t, a) {
    const F = View.F, hu = ouOf(F), hv = hu && View.of(hu), ha = hv && View.actOf(hv, t), HT = ha ? View.dispTime(ha, t) : t; if (!hv || !hv.ouSolo) { v.ouMd = null; v.ouP = null; v.ouNose = null; v.ouDx = null; return hs0.call(this, v, p, t, a); }
    const T = a && View.dispTime ? View.dispTime(a, t) : t, gone = v.u.ouGone; v.shK = 1; v.alpha = hv.alpha; let W = null, w = 1, mode = 'stand'; if (!gone) v.ouGoT = null; const st = () => { for (const c of ALL) if (!(v.react && OU_MOVED.includes(c))) p[c] = OU_POSES.oStand[c]; };
    if (hu.down) {          // it walks over to her and puts its head down by her
      const s = hv.ouDn || 0; if (v.ouDx == null) v.ouDx = gone ? OU_AWAY : v.u.x; const x1 = hv.x + 47, far = v.ouDx - x1, k = smooth(clamp((s - 0.8) / 2.6, 0, 1)), go = k > 0 && k < 1; st(); W = { x: lerp(v.ouDx, x1, k), y: lerp(v.u.y, hv.y - 2, k), d: far * k, sp: go ? (far > 120 ? 170 : 62) : 0, c: 1 }; w = go ? 1 : 0; mode = 'down'; const n = smooth(clamp((s - 3.1) / 0.9, 0, 1)); p.nk += 26 * n; p.hk += 16 * n; p.er = 0;
    } else if (ha && ha.ouThrown) { W = ouWay(ha, HT); Object.assign(p, ouKeyed([[0, 'gThru', 0], [0.3, 'oGo', 0.3]], HT - ha.ouThrown.L, 'gThru')); mode = 'thrown'; }
    else if (ha && ha.move.ouCall) { const s = HT - ha.t0, s0 = gone ? 0.6 : OU_W.come; W = Object.assign({}, ouOn(ouCallWay(ha, v.u), s)); W.y -= 1; Object.assign(p, OU_POSES[s < s0 ? 'oStand' : 'oGo']); if (s < s0) w = 0; if (s > OU_W.whistle && s < s0) { const k = smooth(clamp((s - OU_W.whistle) / 0.16, 0, 1)); p.nk -= 16 * k; p.hk += 16 * k; p.er = 0; } mode = s < s0 ? 'heard' : 'comes'; }
    else if (a && a.move.ouRide) { W = ouWay(a, T); w = ouGaitW(a, T); mode = 'act' + a.t0; }
    else if (gone) {          // up, round on its hind legs, and off the stage
      if (v.ouGoT == null) v.ouGoT = t; const s = t - v.ouGoT, k = clamp((s - 0.5) / 0.85, 0, 1), x = lerp(v.u.x, OU_AWAY, k * k * (1.6 - 0.6 * k));
      if (s < 0.5) { Object.assign(p, ouKeyed([[0, 'oStand', 0], [0.26, 'rear', 0.26, 'out'], [0.5, 'rear', 0]], s, 'oStand')); p.tn = Math.max(0.34, Math.abs(Math.cos(Math.PI * smooth(clamp((s - 0.2) / 0.28, 0, 1))))); p.fl = s < 0.34 ? 1 : 0; p.pw = s * 14; v.flip = p.fl > 0.5; mode = 'shy'; }
      else { Object.assign(p, OU_POSES.oGo); W = { x, y: v.u.y, d: x - v.u.x, sp: 260, c: -1 }; mode = 'off'; if (k >= 1) v.alpha = 0; }
    } else {          // loose: it won't stand quite still. It paws, and throws its head up to see where she is
      st(); if (!v.react) {
        const q = (t + 3) % 8.4, br = Math.sin(t * 2.3), P = (u, c, x) => ({ nfu: u, nfc: c, nfx: x, nk: 12, hk: 4 }); p.hy += 0.5 + 0.5 * br; p.nk += 2 * Math.sin(t * 0.9); p.mw = t * 1.8; if (hash2(Math.floor(t * 2.5), 4, 9) < 0.14) p.er = 0.8;
        ouPlay(p, q, [[0.6, null], [0.82, P(8, 0.9, 5)], [0.96, P(0, 0, 4), 'in'], [1.12, P(0, 0, -3)], [1.34, P(9, 1, 5)], [1.48, P(0, 0, 4), 'in'], [1.64, P(0, 0, -3)], [2.1, null]]); ouPlay(p, q, [[4, null], [4.3, { nk: -22, hk: 20, hr: -4, er: 1 }], [4.6, { nk: 10, hk: -6, hr: 0 }], [4.9, { nk: -14, hk: 14, er: 0.8 }], [5.5, null]]);
        const n = q > 1.48 && q < 4 ? 2 : q > 0.96 && q < 1.48 ? 1 : 0; if (v.ouPw !== n) { if (v.ouPw != null && n) { Sfx.play('ouHoof'); Fx.kind('ouDust', { x: v.x - 18, y: v.y, d: 1, r: 3, n: 3, t0: t, life: 0.5, seed: n }); } v.ouPw = n; }
      }
    }
    p.rn = 0; p.ft = 0; if (W) ouCarry(v, p, t, W, w); ouEase(v, p, t, mode, mode === 'thrown' ? 0.001 : 0.2); p.sl = 2;
    if (a && a.move.ouRide) { ouMarks(v, p, t, a, T); if (a.blows.some(b => b.def.ou === 'tramp' && T > b.L - 0.12 && T < b.L + 0.05 && !(a.done && b.i >= a.bi))) { ouMark(v, 'nf', t, ouAt(v, v.ouO.nf.P[4])); ouMark(v, 'ff', t, ouAt(v, v.ouO.ff.P[4])); } }
    if (hu.down) v.ouNose = ouAt(v, ouRig(p).Th(ouV(31.5, -36))); else { v.ouDx = null; v.ouNose = null; }
  };
}

// ---------------------------------------------------------------- the camera: the whole field for the long ones, and after her when she is thrown
Object.assign(OU_WIDE, { ouDraw: 0.22, ouWhistle: 0.1, ohKick: 0.3, ohTrample: 0.14 });
{
  const cc0 = ART.outhorse.cineCam = ART.outrider.cineCam;
  ART.outrider.cineCam = function (V, a, t, c) {
    const C = cc0.call(this, V, a, t, c); if (!a.ouThrown || Settings.motion === 'reduced') return C; const s = t - a.ouThrown.L, k = smooth(clamp(s / 0.2, 0, 1)) * (1 - smooth(clamp((s - 1.35) / 0.6, 0, 1))); if (k <= 0) return C;
    const W = ouThrowWay(a, a.ouThrown.L + Math.max(0, s)), z = 1.42, x = clamp(W.x + 14, AW / 2 / z, AW - AW / 2 / z), y = clamp(W.y - 44 - W.up * 0.5, AH / 2 / z, AH - AH / 2 / z); return { x: lerp(C.x, x, k), y: lerp(C.y, y, k), z: lerp(C.z, z, k) };
  };
}

// ---------------------------------------------------------------- effects
// a cut: one long thin crescent across them, and the dust on the air parted along it
FX_KINDS.ouCutFx = function (q, e, u, dt) {
  const f = 1 - u, n = 60, R = e.r; for (let i = 0; i <= n; i++) { const s = i / n, an = (e.a0 + (e.a1 - e.a0) * s) * D2R, w = 4.6 * Math.sin(Math.PI * s) * (u < 0.25 ? 1 : f * f); if (s > Math.min(1, u * 6 + 0.25)) break; for (let j = 0; j < w; j++) ouPx(q, e.x + e.d * Math.cos(an) * (R - j) * 1.15, e.y + Math.sin(an) * (R - j) * 0.8, OU_DSTEEL[j < 1 ? 1 : j < w * 0.6 ? 0 : 2], f * 1.6); }
  for (let i = 0; i < 16; i++) { const h = hash2(i, 1, e.seed), g = hash2(i, 2, e.seed) - 0.5, up = i % 2 ? 1 : -1, a = e.tilt * D2R, al = (h - 0.4) * 46 + e.d * 60 * dt, x = e.x + Math.cos(a) * al, y = e.y + Math.sin(a) * al + up * (2 + 34 * dt * (0.5 + h)) + g * 4; ouPx(q, x, y, OU_DUST[i % 3 + 1], f * 1.3); if (h > 0.6) ouPx(q, x + 1, y, OU_DUST[2], f); } q.globalAlpha = 1;
};
// the lance stopped dead: a white burst off its point, and splinters thrown straight back along it
FX_KINDS.ouStopFx = function (q, e, u, dt) {
  const f = 1 - u, r = 30 * easeOut(Math.min(1, u * 3)); for (let i = 0; i < 9; i++) { const an = (i / 9 + 0.04 * hash2(i, 1, 3)) * Math.PI * 2, l = r * (0.55 + 0.6 * hash2(i, 2, 3)); for (let j = r * 0.25; j < l; j++) { const w = Math.max(1, Math.round(4.2 * f * (1 - j / l))); for (let m = 0; m < w; m++) ouPx(q, e.x + Math.cos(an) * j, e.y + Math.sin(an) * j * 0.8 + m - w / 2, OU_WHITE[j < l * 0.5 ? 0 : 1], f * 1.5); } }
  for (let i = 0; i < 22; i++) { const h = hash2(i, 5, 3), g = hash2(i, 6, 3) - 0.5, x = e.x + e.d * (50 + 150 * h) * dt, y = e.y + (g * 70 - 10 - 60 * h) * dt + 190 * dt * dt, l = Math.round(1 + 4 * h * f); for (let j = 0; j < l; j++) ouPx(q, x - e.d * j, y + g * j, i % 3 ? '#c49a72' : OU_WHITE[1], f * 1.5); } q.globalAlpha = 1;
};
// the whistle going out: thin curved lines from her hand, one after another
FX_KINDS.ouNote = function (q, e, u) { for (let k = 0; k < 3; k++) { const s = u * 1.5 - k * 0.2; if (s <= 0 || s >= 1) continue; const r = 5 + 30 * easeOut(s); for (let a = -38; a <= 38; a += 2) { const an = (a - 24) * D2R; ouPx(q, e.x + e.d * Math.cos(an) * r, e.y + Math.sin(an) * r, a % 8 ? '#a4d8f4' : '#ffffff', (1 - s) * Math.cos(a * D2R * 2) * 1.3); } } q.globalAlpha = 1; };

// ---------------------------------------------------------------- what goes with each of them
{
  const af0 = ART.outrider.actFx, dust = (x, y, d, r, t0, seed, life = 0.8) => Fx.kind('ouDust', { x, y, d, r, n: 6, t0, life, seed }), clods = (x, y, d, n, t0, seed) => Fx.kind('ouClods', { x, y, d, n, t0, life: 0.55, seed });
  ART.outrider.actFx = ART.outhorse.actFx = function (V, a, t, due) {
    const play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), T0 = a.t0, live = b => !(a.done && b.i >= a.bi), v = V.of(a.actor), LX = OU_LANCE_AT.x + 4, LY = OU_LANCE_AT.y; if (!v) return;
    if (a.ouThrown) {
      af0.call(this, V, a, t, (k, at) => k !== 'pats' && due(k, at)); const L = a.ouThrown.L, W = ouThrowWay(a, L), g = L + W.fly, d = W.fwd ? -1 : 1;
      if (due('th', L)) { play('ouThrow', L); play('ouNeigh', L + 0.25); play('ouSpin', L + 0.3); Fx.kind('ouStopFx', { x: W.x - d * 34, y: W.y - 26, d, t0: L, life: 0.5 }); V.shake = { t0: L, amp: 8, dir: -d, len: 0.36 }; }
      if (due('gd', g)) { const G = ouThrowWay(a, g); play('ouBody', g); play('ouSkid', g + 0.2); dust(G.x, G.y, 1, 9, g, 81); dust(G.x, G.y, -1, 7, g, 82); clods(G.x, G.y, 1, 8, g, 83); V.shake = { t0: g, amp: 5, dir: 0, len: 0.24 }; }
      for (const i of [0, 1, 2]) { const z = g + 0.14 + i * 0.1; if (due('sk' + i, z)) dust(ouThrowWay(a, z).x, ouThrowWay(a, z).y + 1, -1, 5, z, 84 + i, 0.7); }
      if (due('ln', L + 0.98)) { play('ouStick', L + 0.98); dust(LX, LY, 1, 6, L + 0.98, 90); dust(LX, LY, -1, 6, L + 0.98, 91); clods(LX, LY, -1, 6, L + 0.98, 92); } return;
    }
    if (a.move.ouCall) {
      const w = T0 + OU_W.whistle, g = T0 + OU_W.grab; if (due('wh', w)) { play('ouWhist', w); Fx.kind('ouNote', { x: v.x - 12, y: v.y - 36, d: -1, t0: w, life: 0.75 }); } if (due('ne', T0 + 0.8)) play('ouNeigh', T0 + 0.8);
      if (due('tn', T0 + 1.8)) { play('ouSkid', T0 + 1.8); dust(346, 250, 1, 8, T0 + 1.8, 61); } if (due('up', T0 + 2.68)) play('ouCloth', T0 + 2.68); if (due('sit', T0 + 3.04)) play('ouPat', T0 + 3.04);
      if (due('gr', g)) { play('ouPull', g); clods(LX, LY, 1, 8, g, 95); dust(LX, LY, -1, 6, g, 96); } if (due('ed', T0 + 3.22)) { play('ouSkid', T0 + 3.22); dust(600, 285, 1, 9, T0 + 3.22, 97); dust(608, 283, 1, 7, T0 + 3.28, 98); } return;
    }
    if (a.move.ouFoot) {
      const G = a.target; if (due('co', T0 + 0.2)) play('ouCloth', T0 + 0.2); if (due('ru', T0 + 0.64)) { play('ouRush', T0 + 0.64); dust(a.actor.x + 10, a.actor.y, 1, 7, T0 + 0.64, 100); }
      a.blows.forEach((b, i) => {
        if (!live(b)) return; if (due('dr' + i, b.L - 0.12)) play(i ? 'ouSabre2' : 'ouSabre', b.L - 0.12); if (!due('hit' + i, b.L)) return; play('ouSlice', b.L); const c = { y: G.y - 22, t0: b.L, life: 0.3, r: 22 };
        Fx.kind('ouCutFx', Object.assign(c, i ? { x: G.x - 6, d: 1, a0: -80, a1: 62, tilt: 40, seed: 102 } : { x: G.x + 6, d: -1, a0: 66, a1: -84, tilt: 34, seed: 101 })); if (i) { dust(G.x - 30, G.y + 3, -1, 8, b.L, 103); dust(G.x - 16, G.y + 4, 1, 6, b.L, 104); } V.shake = { t0: b.L, amp: i ? 6 : 4, dir: i ? 1 : -1, len: 0.22 };
      });
      if (live(a.blows[1]) && due('pv', T0 + OU_L1 + 0.34)) { play('ouSkid', T0 + OU_L1 + 0.34); dust(G.x - 44, G.y + 3, -1, 7, T0 + OU_L1 + 0.34, 105); }
      if (a.done) { const z = T0 + ouCutWay(a, T0).jump; if (due('jp', z)) { play('ouSpin', z); dust(G.x - 30, G.y + 3, 1, 6, z, 106); } if (due('ld', z + 0.52)) { play('ouStep', z + 0.52); dust(G.x + 88, G.y + 3, 1, 6, z + 0.52, 107); dust(G.x + 90, G.y + 3, -1, 5, z + 0.52, 108); } if (due('cl', z + 1.82)) play('ouClick', z + 1.82); } return;
    }
    if (a.id === 'ohTrample') {
      if (due('go', T0 + 0.1)) play('ouNeigh', T0 + 0.1); a.blows.forEach((b, i) => {
        if (!live(b)) return; if (due('gr' + i, b.L - 0.14)) play('ouKickUp', b.L - 0.14); if (!due('hit' + i, b.L)) return; const G = b.tgt || a.target, d = ouWay(a, b.L).c > 0 ? -1 : 1, nx = a.blows[i + 1];
        play('ouKnock', b.L); play('ouKnock', b.L + 0.05); for (const s of [0, 1]) Fx.kind('ouShoe', { x: G.x - d * (2 + s * 4), y: G.y - 24 + s * 8, d, r: 12, seed: 110 + i * 2 + s, t0: b.L + s * 0.05, life: 0.28 }); dust(G.x + d * 14, G.y + 2, d, 8, b.L, 120 + i); clods(G.x, G.y, -d, 7, b.L, 123 + i); V.shake = { t0: b.L, amp: 5, dir: d, len: 0.22 };
        if (nx && live(nx)) { const z = lerp(b.L, nx.L, 0.52), Z = ouWay(a, z); play('ouSkid', z); dust(Z.x, Z.y, d, 8, z, 126 + i); }
      }); return;
    }
    return af0.call(this, V, a, t, (k, at) => !(k === 'pats' && ouHorseIs(a.actor)) && due(k, at));
  };
  const on0 = View.on;
  View.on = function (e) {
    const A = e.act; if (e.type === 'land' && e.counter && A && (A.move.ouFoot || ouHorseIs(A.actor)) && this.of(A.actor)) { const W = A.move.ouFoot ? ouCutWay(A, e.blow.L) : ouWay(A, e.blow.L), q = this.of(A.actor); q.x = Math.round(W.x); q.y = Math.round(W.y); }
    const r = on0.call(this, e);
    if (e.type === 'ouThrown') { const W = ouThrowWay(e.act, e.act.ouThrown.L + 0.3); this.num(e.unit, W.x, W.y - 88, 'THROWN', 'word', e.t + 0.08); this.num(e.unit, W.x + 4, W.y - 60, e.dmg, 'clean', e.t + 0.1); }
    if (e.type === 'ouShied') { Sfx.play('ouNeigh', 0.05); this.num(e.unit, null, 0, 'RUNS OFF', 'word', e.t + 0.15); }
    if (e.type === 'ouMounted') { const v = this.of(e.unit); if (v) v.ouPat = e.t; this.num(e.unit, null, 0, 'CANTER', 'word', e.t); }
    return r;
  };
}

Object.assign(SOUNDS, {
  ouStep(S, t) { S.thump(t, { f0: 120, f1: 70, dur: 0.05, gain: 0.12 }); S.burst(t, { dur: 0.03, f: 1300, f1: 500, type: 'lowpass', gain: 0.07 }); },
  ouThrow(S, t) { S.burst(t, { dur: 0.06, f: 3200, f1: 1200, q: 1, gain: 0.34 }); S.thump(t, { f0: 220, f1: 40, dur: 0.3, gain: 0.55 }); for (const [f, g] of [[620, 0.09], [930, 0.07], [1480, 0.04]]) S.tone(t, 0.5, { type: 'triangle', f0: f, f1: f * 0.97, gain: g, attack: 0.002 }); },
  ouBody(S, t) { S.thump(t, { f0: 130, f1: 38, dur: 0.24, gain: 0.5 }); S.burst(t, { dur: 0.16, f: 700, f1: 160, type: 'lowpass', gain: 0.24 }); },
  ouSpin(S, t) { for (const k of [0, 0.17, 0.33]) S.swish(t + k, { dur: 0.16, f0: 340, fp: 900, f1: 400, q: 0.9, gain: 0.08, peak: 0.5, pan: 0.2 + k }); },
  ouStick(S, t) { S.thump(t, { f0: 170, f1: 60, dur: 0.14, gain: 0.36 }); S.burst(t, { dur: 0.05, f: 900, q: 1.4, gain: 0.18 }); for (let i = 0; i < 5; i++) S.tone(t + 0.02 + i * 0.06, 0.06, { type: 'triangle', f0: 190 - i * 4, f1: 180, gain: 0.07 * (1 - i / 6), attack: 0.004 }); },
  ouPull(S, t) { S.burst(t, { dur: 0.09, f: 500, f1: 1400, q: 1, gain: 0.14 }); S.swish(t + 0.04, { dur: 0.36, f0: 300, fp: 900, f1: 420, q: 0.8, gain: 0.12, peak: 0.5, pan: 0.5 }); },
  ouWhist(S, t) { S.tone(t, 0.16, { type: 'sine', f0: 1500, f1: 2500, gain: 0.1, attack: 0.02 }); S.tone(t + 0.17, 0.26, { type: 'sine', f0: 2500, f1: 1750, gain: 0.11, attack: 0.02 }); S.burst(t, { dur: 0.4, f: 2300, q: 6, gain: 0.02 }); },
  ouSabre(S, t) { S.swish(t, { dur: 0.2, f0: 900, fp: 4200, f1: 1800, q: 1.4, gain: 0.14, peak: 0.6, pan: -0.1 }); S.tone(t, 0.2, { type: 'triangle', f0: 2300, f1: 3100, gain: 0.03, attack: 0.01 }); },
  ouSabre2(S, t) { S.swish(t, { dur: 0.22, f0: 500, fp: 2600, f1: 700, q: 1, gain: 0.18, peak: 0.58, pan: -0.3 }); },
  ouSlice(S, t) { S.burst(t, { dur: 0.06, f: 3600, f1: 1400, q: 1.2, gain: 0.24 }); S.thump(t, { f0: 200, f1: 70, dur: 0.12, gain: 0.3 }); },
  ouClick(S, t) { S.burst(t, { dur: 0.018, f: 2600, q: 4, gain: 0.14 }); S.burst(t + 0.03, { dur: 0.02, f: 1500, q: 4, gain: 0.1 }); },
});
