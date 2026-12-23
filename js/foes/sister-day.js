'use strict';
// ASH'S SISTER (plan 69): First Light, what she does once the sun is up. The user, 2026-12-23: "it looks so good but i still feel like the climax could be
// more epic after the sun comes out, like one more/few more cool hits?" So the morning isn't the end of it any more. It's hers, and she plays with it:
//   over it       a hand over her eyes, to see how far it is. She jumps onto it, runs right over the top, and goes once round the outside of it, upside
//                 down, through one of them
//   the hoop      the ring of fire that leaves is still there. She takes it on the end of her sword, spins under it, and throws it at another
//   the day       she stands on the very top and holds the sword up, and the whole sun goes into it. It is black, and she has all the light there is, taller
//                 than the sky. One swing, over everybody: wherever it has been it is day. All of them are hit at once, on one press
// Then the yawn, as before. The first ten blows, and everything these stand on, are in sister-dawn.js. Keys: sister-moves.js.

const DY_R = 104, DY_C = { x: 320, y: 186 }, DY_FOOT = -172 * D2R, DY_OFF = -60 * D2R;          // (the sun while she is on it: a half of one, sitting on the sea)
// her moments. o: round it; h: the hoop; f: the day. (2026-12-23, the user: "the new part should be a bit easier to understand when or who the hit is", and of a light on
// whoever it was for: "i didnt mean she needs to be a lighthouse on them, just make sure the animation is accurate with where it is going and what its hitting!") So everyone is in
// the picture from before she goes till it lands, each one goes where it looks like it's going, and touches the one it hits and nobody else. Any wait is before she goes; from
// then on it is always the same time till it lands: perch, crouch, off, o. stop, throw, h. tug (n of them), leap, swing, f
const DY_TUG = 0.36;
const DY = a => { if (a._dy && a._dy.o === a.blows[dnZi(a) + 1].L && a._dy.fL === a.blows[a.blows.length - 1].L) return a._dy; const b = a.blows, i = dnZi(a), o = b[i + 1].L, h = b[i + 2].L, f = b[b.length - 1].L; return (a._dy = { D: slDawnAt(a), i, o, h, f, fL: f, n: Math.max(1, Math.round((f - h - 2.6) / DY_TUG)), jump: slDawnAt(a) + 1.15, foot: slDawnAt(a) + 1.53, perch: slDawnAt(a) + 2.13, crouch: o - 0.84, off: o - 0.5, back: o + 0.46, top: o + 0.8, grab: o + 0.9, stop: o + 1.5, throw: h - 0.42, drain: h + 0.42, full: h + 1.25, tip: h + 1.39, tug: h + 1.92, leap: f - 0.6, swing: f - 0.26 }); };
const dyHas = a => dnZi(a) < a.blows.length - 1;
const dyOn = (a, t) => dyHas(a) && (slWhole(a) || a.lastL > slDawnAt(a)) && t > slDawnAt(a);          // (stopped part of the way through it: it stays as it is while it fades)
const dyA = a => a.blows[dnZi(a) + 1].tgt, dyB = a => a.blows[dnZi(a) + 2].tgt, dyX1 = a => dnMid(a).x0 - 74;

// ---------------------------------------------------------------- where she is. All of it by the middle of her, 20 above her feet, since she is every way up
const dyRim = (A, r = DY_R + 19) => ({ x: DY_C.x + Math.cos(A) * r, y: DY_C.y + Math.sin(A) * r });
const dyBez = (P, k) => { const w = 1 - k, n = P.length - 1, c = n === 2 ? [w * w, 2 * w * k, k * k] : [w * w * w, 3 * w * w * k, 3 * w * k * k, k * k * k]; return { x: P.reduce((s, p, i) => s + p.x * c[i], 0), y: P.reduce((s, p, i) => s + p.y * c[i], 0) }; };
const dyHit = a => { const g = dyA(a); return { x: g.x + 34, y: g.y - 17 }; };          // (the middle of her as it lands: her blade is out in front of her, in the middle of them)
const dyOut = a => { const p = dyRim(DY_OFF), h = dyHit(a); return [p, { x: p.x + 176, y: p.y - 2 }, { x: h.x + 216, y: h.y + 5 }, h]; };          // (off it, out, and under)
const dyIn = a => { const p = dyRim(DY_FOOT), h = dyHit(a); return [h, { x: h.x - 190, y: h.y - 4 }, { x: p.x - 128, y: p.y + 62 }, p]; };
function dyMid(a, T) {          // { x, y, row: who she is in front of, roll }
  const q = DY(a), M = dnMid(a), Y1 = M.y + 6, x1 = dyX1(a), deg = 180 / Math.PI, way = (P, k) => { const p = dyBez(P, Math.max(0, k - 0.01)), n = dyBez(P, Math.min(1, k + 0.01)); return Math.atan2(n.y - p.y, n.x - p.x) * deg; };
  if (T < q.foot) { const k = clamp((T - q.jump) / (q.foot - q.jump), 0, 1), p = dyBez([{ x: x1, y: Y1 - 20 }, { x: x1 + 14, y: 84 }, dyRim(DY_FOOT)], k); return Object.assign(p, { row: lerp(Y1, 201, k), roll: lerp(0, 360 + DY_FOOT * deg + 90, smooth(clamp((k - 0.12) / 0.8, 0, 1))) }); }
  if (T < q.perch) { const k = (T - q.foot) / (q.perch - q.foot), A = lerp(DY_FOOT, DY_OFF, k * (1.15 - 0.15 * k)); return Object.assign(dyRim(A), { row: 201, roll: A * deg + 90, A }); }
  if (T < q.off) { const r0 = DY_OFF * deg + 90, r = r0 * (1 - slK(T, q.perch, 0.2) * (1 - slK(T, q.crouch, 0.3))), F = dyRim(DY_OFF, DY_R - 1), z = T > q.crouch + 0.14 ? 0.6 * Math.sin(T * 90) : 0; return { x: F.x + 20 * Math.sin(r / deg) + z, y: F.y - 20 * Math.cos(r / deg), row: 201, roll: r, A: DY_OFF, P: dyRim(DY_OFF) }; }
  if (T < q.o) { const k = (T - q.off) / (q.o - q.off), e = k * (0.8 + 0.2 * k), P = dyOut(a), r = way(P, e); return Object.assign(dyBez(P, e), { row: lerp(201, dyA(a).y + 2, smooth(clamp(e * 1.6, 0, 1))), roll: lerp(DY_OFF * deg + 90, r, smooth(clamp(k / 0.2, 0, 1))) }); }
  if (T < q.back) { const k = (T - q.o) / (q.back - q.o), P = dyIn(a); let r = way(P, k); if (r < 0) r += 360; return Object.assign(dyBez(P, k), { row: lerp(dyA(a).y + 2, 201, smooth(clamp((k - 0.4) / 0.6, 0, 1))), roll: lerp(r, 360 + DY_FOOT * deg + 90, smooth(clamp((k - 0.8) / 0.2, 0, 1))) }); }
  if (T < q.leap) { const k = clamp((T - q.back) / (q.top - q.back), 0, 1), A = lerp(DY_FOOT, -Math.PI / 2, 1 - (1 - k) * (1 - k)); return Object.assign(dyRim(A), { row: 201, roll: k >= 1 ? 0 : A * deg + 90, A }); }
  const k = clamp((T - q.leap) / (q.f - q.leap), 0, 1), e = k < 0.62 ? 0.62 * easeOut(k / 0.62) * 0.86 : lerp(0.533, 1, Math.pow((k - 0.62) / 0.38, 1.25)); return Object.assign(dyBez([dyRim(-Math.PI / 2), { x: lerp(x1, 320, 0.36), y: 6 }, { x: x1, y: Y1 - 20 }], e), { row: lerp(201, Y1, smooth(k)), roll: 0 });
}
const dyAt = (a, T) => { if (!dyHas(a)) return null; const q = DY(a); if (T < q.jump || T >= q.f) return null; const m = dyMid(a, T); return { x: m.x, y: m.row, up: m.row - m.y - 20 }; };
const dyFar = (a, T) => { const q = DY(a); return T > q.jump + 0.1 && T < q.f - 0.08 && !(T > q.off + 0.2 && T < q.o + 0.2); };          // (off the floor: her shadow isn't on it. While she comes along it, it is: that's how far back she is)
// her own sword, however she is turned, along the big one (the rig turns her in eighths, so it is turned back by the eighth she is on)
function dyTurn(a, T, p) {
  const r = dyTurn0(a, T, p), q = DY(a); if (!r || T > q.f + 0.02) return r;
  if (T > q.perch + 0.1 && T < q.off) { const k = slK(T, q.perch + 0.12, 0.16) * (1 - slK(T, q.crouch - 0.02, 0.12)); return k > 0 ? dyPoint(r, dyWay(a, T, dyA(a)), k) : r; } if (T < q.drain) return r;
  return dyPoint(r, dyAng(a, Math.min(T, q.f)), slK(T, q.drain, 0.12));
}
const dyWay = (a, T, u) => { const m = dyMid(a, T); return Math.atan2(u.y - 26 - m.y, u.x - m.x); };
function dyPoint(r, A, k) {
  const o = Object.assign({}, r), s = o.fl > 0.5 ? -1 : 1, e = Math.PI / 4, y = (Math.cos(A) * s >= -1e-6 ? 0 : Math.PI) - Math.round(sisAng(o) / e) * e - o.twist, w = Math.asin(clamp(-Math.sin(A), -1, 1)); o.bYaw = lerp(o.bYaw, y, k); o.bPitch = lerp(o.bPitch, w, k); return o;
}
function dyTurn0(a, T, p) {
  const q = DY(a), H = Math.PI / 2, set = (fl, hd, o) => Object.assign({}, p, { fl, hd }, o), over = (k, from) => (k < 0.5 ? set(from, H * smooth(k / 0.5)) : set(1 - from, H * (1 - smooth((k - 0.5) / 0.5))));
  if (T < q.D + 0.62) return p; if (T < q.D + 0.9) return over((T - q.D - 0.62) / 0.28, 1); if (T < q.jump) return set(0, 0);
  if (T > q.perch && T < q.off) { const R = o => { o.roll = (o.fl > 0.5 ? -1 : 1) * dyMid(a, T).roll; return o; }, c = q.crouch; return R(T < q.perch + 0.06 ? set(0, 0) : T < q.perch + 0.24 ? over((T - q.perch - 0.06) / 0.18, 0) : T < c ? set(1, 0) : T < c + 0.18 ? over((T - c) / 0.18, 1) : set(0, 0)); }
  const sp = q.grab - 0.1, e = q.stop; if (T < sp) return set(0, 0, { roll: dyMid(a, T).roll });
  if (T < e) { const n = Math.max(1, Math.round((e - sp) / 0.42)), z = smooth(clamp((T - sp) / (e - sp), 0, 1)) * (n + 0.5) * TAU; return set(0, z % TAU); }          // (round and round under it, and she comes out of it facing them)
  if (T < q.leap + 0.1) return set(1, 0); if (T < q.leap + 0.3) return over((T - q.leap - 0.1) / 0.2, 1); if (T < q.f + 0.9) return set(0, 0); return null;
}
const dyLit = (a, T) => { const q = DY(a), f = q.f; return { len: slK(T, q.D + 1.0, 0.25) * (1 - slK(T, f + 0.5, 0.35)), tip: 0, still: T < q.jump || (T > q.perch && T < q.off) || (T > q.back + 0.1 && T < q.grab) || (T > q.stop && T < q.throw - 0.12) || T > q.h - 0.05 }; };
SIS_CAM.day = a => {
  const q = DY(a), g = dyA(a), b = dyB(a), M = dnMid(a), x1 = dyX1(a), y1 = M.y + 6, u = a.actor, E = slAfterAt(a), X = (T, x, y, z, w = 1) => [T, 'x', x, y, z, w], h = (T, x, y, z, w = 1) => [T, 'h', x, y, z, w], ALL = [320, 173, 1.09];
  return [X(q.D + 0.36, 318, 186, 1.02), X(q.D + 0.66, 300, 188, 1.06), h(q.D + 1.04, 40, -50, 2.05), h(Math.max(q.D + 1.05, q.jump - 0.1), 44, -52, 2.2), X(q.jump + 0.2, 210, 170, 1.3), X(q.foot + 0.06, 262, 134, 1.62), X(q.perch - 0.12, 334, 112, 1.6), X(q.perch + 0.2, ...ALL), X(q.off, 324, 176, 1.11), X(q.o - 0.07, 316, 184, 1.16), X(q.o + 0.03, g.x + 8, g.y - 46, 1.66), X(q.o + 0.2, g.x - 20, g.y - 60, 1.4), X(q.back, 262, 164, 1.16), X(q.top + 0.08, 320, 78, 1.75), X(q.stop - 0.1, 320, 66, 1.95), X(q.stop + 0.2, ...ALL), X(q.throw, 318, 175, 1.11), X(q.h - 0.07, 312, 184, 1.16), X(q.h + 0.03, b.x + 14, b.y - 40, 1.6), X(q.h + 0.26, b.x + 24, b.y - 58, 1.42), X(q.drain, 320, 92, 1.5), X(q.drain + 0.3, 320, 86, 1.62), X(q.full - 0.1, 320, 110, 1.5), X(q.tip + 0.06, 314, 118, 1.42), X(q.tip + 0.4, ...ALL), X(q.leap - 0.02, 316, 174, 1.11),
    X(q.leap + 0.24, 306, 168, 1.07), X(q.f - 0.04, 306, 184, 1.1), X(q.f + 0.05, 300, 196, 1.16), X(q.f + 0.24, 306, 188, 1.04), X(E - 0.04, 300, 190, 1.06), X(E + 0.5, x1 + 90, y1 - 70, 1.4), h(E + 1.45, 42, -48, 2.0), h(E + 2.45, 38, -48, 2.15), X(E + 2.95, 320, 184, 1.12), X(E + 3.4, 340, 182, 1.08), h(E + 3.95, -10, -28, 1.7), X(E + 4.5, u.x - 6, u.y - 26, 1.7), X(E + 4.95, 320, 180, 1.02, 0)];
};

// ---------------------------------------------------------------- the sun, and what she has left of it
const dyEcl = (a, t) => { if (!dyOn(a, t)) return 0; const q = DY(a); return t >= q.f ? 0 : slK(t, q.drain + 0.05, q.full - q.drain - 0.05); };          // (how much of the sun is in her sword)
const dySun = (a, t) => { const s = t - slDawnAt(a), y = 188 - 34 * easeOut(clamp(s / 2.6, 0, 1)); if (!dyOn(a, t)) return { x: 320, y, R: 52 }; const q = DY(a); if (t >= q.f) return { x: 320, y: 146, R: 58 }; const k = slK(t, q.jump - 0.3, 0.6), b = Math.sin(Math.PI * clamp((t - q.jump + 0.3) / 0.9, 0, 1)); return { x: 320, y: lerp(y, DY_C.y, k), R: lerp(52, DY_R, k) + 5 * b * (k > 0.6 ? 1 : 0) }; };
// how long each of its rays is: they lie down for her to run through, and stand up behind her
function dyRay(a, t, A, long) {
  const s = t - slDawnAt(a), gr = easeOut(clamp((s - 0.1) / 0.8, 0, 1)), l = (long ? 118 : 56) * gr; if (!dyOn(a, t)) return l; const q = DY(a); if (t >= q.f) return (long ? 150 : 74);
  const low = slK(t, q.jump - 0.25, 0.4), d = Math.atan2(Math.sin(A), Math.cos(A)), k = clamp((d - DY_FOOT) / (DY_OFF - DY_FOOT), -0.1, 1.1), at = q.foot + (q.perch - q.foot) * Math.pow(Math.max(0, k), 0.9), up = t < at ? 0 : clamp((t - at) / 0.2, 0, 1), over = up <= 0 ? 0 : easeOut(up) + 0.35 * Math.sin(Math.PI * clamp((t - at) / 0.5, 0, 1));
  const k2 = clamp((d - DY_FOOT) / (-Math.PI / 2 - DY_FOOT), -0.2, 1.2), at2 = q.back + (q.top - q.back) * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, Math.max(0, k2))))), dip = k2 > 1.15 ? 1 : 1 - 0.85 * slK(t, at2 - 0.16, 0.12) * (1 - slK(t, at2 + 0.06, 0.2)), top = 1 - 0.8 * slK(t, q.top - 0.2, 0.2) * clamp(1 - Math.abs(d + Math.PI / 2) / 0.4, 0, 1);
  return l * lerp(1, 0.14 + 1.0 * over, low) * dip * top * (1 - dyEcl(a, t));
}
// where the big sword is, and how much of it there is
const dyLen = (a, t) => { const q = DY(a); return t < q.drain ? 0 : lerp(26, 470, Math.pow(clamp((t - q.drain - 0.08) / (q.full - q.drain - 0.08), 0, 1), 1.6)); };
// (she pulls at it: up it comes, not far enough, and down again. A little more each time)
const dyTug = (a, t) => { const q = DY(a), s = (t - q.tug) / DY_TUG, j = Math.floor(s), u = s - j; return s < 0 || j >= q.n ? 0 : (0.13 + 0.06 * j) * (u < 0.55 ? easeOut(u / 0.55) : u < 0.86 ? 1 - Math.pow((u - 0.55) / 0.31, 2) : 0); };
// which way it points: straight up; then it is heavier than she thought, and goes over to the left until it lies right across the sky; and then all the way back over
function dyAng(a, t) { const q = DY(a), U = -Math.PI / 2, D = -174 * D2R, s = clamp((t - q.tip) / 0.34, 0, 1), sag = t < q.tip ? 0 : s < 1 ? s * s * 1.04 : 1 + 0.04 * Math.cos((t - q.tip - 0.34) * 16) * Math.exp(-(t - q.tip - 0.34) * 6), b = lerp(U + 0.05 * Math.sin((t - q.full) * 9) * clamp((t - q.drain) / 0.5, 0, 1), D, sag) + dyTug(a, t); if (t < q.leap) return b; if (t < q.swing) return lerp(b, D - 0.06, smooth((t - q.leap) / (q.swing - q.leap))); const k = clamp((t - q.swing) / (q.f - q.swing), 0, 1); return lerp(D - 0.06, 0.015, k * k * (1.6 - 0.6 * k)); }
const dyFan = (a, t) => { const q = DY(a); return t < q.swing || t >= q.f ? null : { P: slBlade(a, t).b, A0: -174 * D2R - 0.06, A1: dyAng(a, t) }; };

// one picture of it all: the sky, the sun, the sea, its light on the floor. o.e: how black the sun is; o.day: it is day
function dyPaint(V, g, a, t, o) {
  const m = o.m, k = m.k, e = o.e, M = slMorn(o.day), C = o.C, R = C.R, X0 = -LPAD - 60, Y0 = -LPAD - 60, W = AW + 200, Hh = AH + 200, sea = 191; g.save(); g.globalAlpha = k; g.imageSmoothingEnabled = false;
  g.drawImage(M.a, -M.M, -M.M);
  if (e > 0) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = k * 0.95 * e; g.fillStyle = '#1c1650'; g.fillRect(X0, Y0, W, sea - Y0 + 4); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 90; i++) { const h = j => hash2(i, j, 501), s = 0.5 + 0.5 * Math.sin(t * (2 + 3 * h(1)) + i); g.globalAlpha = k * e * (0.25 + 0.7 * s) * (1 - h(3) * 0.6); g.fillStyle = h(4) < 0.4 ? '#ffe0b8' : '#e0d8ff'; const b = h(5) < 0.12; g.fillRect(Math.round(h(2) * AW), Math.round(-6 + 178 * h(3)), b ? 2 : 1, b ? 2 : 1); } g.globalAlpha = k; }
  const Gr = 200 + R * 1.15, G = g.createRadialGradient(C.x, C.y, 0, C.x, C.y, Gr), q0 = 1 - 0.55 * e; G.addColorStop(0, `rgba(255,${o.day ? 230 : 200},${o.day ? 170 : 120},${(o.day ? 0.2 : 0.4) * q0})`); G.addColorStop(0.35, `rgba(255,${o.day ? 214 : 170},${o.day ? 150 : 110},${(o.day ? 0.08 : 0.18) * q0})`); G.addColorStop(1, 'rgba(255,140,120,0)'); g.fillStyle = G; g.fillRect(C.x - Gr, C.y - Gr, Gr * 2, Gr * 1.8);
  // what is left round a black sun: a few long thin veils of it, never still
  if (e > 0.02) for (let i = 0; i < 15; i++) { const h = j => hash2(i, j, 503), A = Math.PI * (1.02 + 0.96 * (i + 0.5) / 15) + 0.05 * Math.sin(t * 1.7 + i), L = (46 + 70 * h(1)) * e * (0.9 + 0.1 * Math.sin(t * 5 + i * 2)), w = (0.05 + 0.05 * h(2)), at = (r, d) => ({ x: C.x + Math.cos(A + d) * r, y: C.y + Math.sin(A + d) * r }); g.globalAlpha = k * 0.3 * e; sfxPoly(g, [at(R - 2, -w), at(R + L * 0.5, -w * 0.5), at(R + L, 0.02), at(R + L * 0.5, w * 0.5), at(R - 2, w)], '#e0708a'); g.globalAlpha = k * 0.5 * e; sfxPoly(g, [at(R - 2, -w * 0.5), at(R + L * 0.7, 0.01), at(R - 2, w * 0.5)], '#ffc878'); } g.globalAlpha = k;
  const rb = R + 8; for (let i = 0; i < 24; i++) { const long = i % 2 === 0, A = i / 24 * TAU + m.s * 0.07, br = 1 + 0.08 * Math.sin(t * 3 + i * 1.7), l = dyRay(a, o.day ? 1e6 : t, A, long) * br; if (Math.sin(A) * rb > 0.42 * 60 || l < (long ? 3 : 14)) continue; slRay(g, C, A, rb, rb + l, (long ? 9 : 7) * Math.min(1.5, R / 52) * Math.min(1, l / 40), long ? 0 : 1, 0, i, t * 4 + i, { big: true }); }
  // the round of it. When she takes it, it goes dark from the bottom up, and the last of it is right under her feet
  const lv = lerp(sea + 2, C.y - R - 2, e), R1 = R * 47 / 52, R2 = R * 41 / 52, R3 = R * 33 / 52; for (let y = -Math.round(R); y <= R; y++) {
    const Y = C.y + y; if (Y > sea) break; const half = r => Math.sqrt(Math.max(0, r * r - y * y)), r = (w, c) => { if (w > 0.5) { g.fillStyle = c; g.fillRect(Math.round(C.x - w), Math.round(Y), Math.round(w * 2), 1); } }, w = half(R), edge = e > 0 ? Y - lv - 3 * Math.sin(y * 0.4 + t * 9) : -9;
    if (edge > 0) { r(w + 1.5, SLT[2]); r(w + 0.6, SLT[3]); r(w - 0.8, '#fff6d8'); r(w - 2.4, edge < 4 ? SLT[3] : edge < 7 ? SLT[2] : edge < 10 ? SLT[1] : '#0c0622'); continue; }
    const big = clamp((R - 60) / 40, 0, 1), J = (c, d) => (big > 0 ? dnMix(c, d, big) : c); r(w, J(SLT[2], '#d8602c')); r(half(R1), J(SLT[3], '#e87c34')); r(half(R2), o.day ? '#f6c060' : J('#f6b850', '#ee9038')); const c3 = Math.sqrt(Math.max(0, R3 * R3 - (y - 2) * (y - 2))); r(c3, o.day ? (y < -R * 0.15 ? '#ffe8a8' : '#fcd888') : y < -8 * R / 52 ? J('#ffe2a0', '#f6a848') : y < 12 * R / 52 ? J('#ffd888', '#f49c40') : J('#ffcb74', '#f09038'));
    if (big > 0.3) for (let i = 0; i < 3; i++) { const h = hash2(y, i, 507); if (h > 0.62) continue; const x = (((h * 9 + t * (0.02 + 0.03 * hash2(y, i, 508)) * (i % 2 ? 1 : -1)) % 1) + 1) % 1, l = 5 + 20 * hash2(y >> 1, i, 509), X = C.x - w * 0.9 + x * w * 1.8, z = Math.min(l, C.x + w * 0.92 - X); if (z > 2) { g.globalAlpha = k * big * 0.8; g.fillStyle = h < 0.3 ? '#ffc468' : '#d0582c'; g.fillRect(Math.round(X), Math.round(Y), Math.round(z), 1); g.globalAlpha = k; } }
  }
  g.drawImage(M.b, -M.M, -M.M); if (e > 0) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = k * 0.86 * e; g.fillStyle = '#2a2268'; g.fillRect(X0, sea, W, Hh); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; }
  // its road on the water, and its light on the floor
  for (let y = 192; y < 203; y++) for (let i = 0; i < 7; i++) { const h = hash2(i, y, Math.floor(t * 7)); if (h < 0.4) continue; const w = (5 + 14 * hash2(i, y, 3)) * (1 - 0.6 * e), x = C.x + (hash2(i, y, Math.floor(t * 3) + 9) - 0.5) * (70 + (y - 190) * 9) * lerp(R / 52, 0.35, e); g.fillStyle = h > 0.75 ? '#fff6cc' : SLT[3]; g.fillRect(Math.round(x), y, Math.round(w), 1); }
  g.beginPath(); g.moveTo(-60, AH + 60); for (let x = -60; x <= AW + 60; x += 10) g.lineTo(x, slRim(x) + 1); g.lineTo(AW + 60, AH + 60); g.closePath(); g.clip(); g.globalCompositeOperation = 'multiply'; g.fillStyle = o.day ? '#f4dcc4' : dnMix('#e8a898', '#4a3c8c', e); g.fillRect(X0, 180, W, Hh); g.globalCompositeOperation = 'lighter'; const F = g.createLinearGradient(0, 195, 0, 345), c = 1 - 0.75 * e; F.addColorStop(0, o.day ? 'rgba(255,190,110,0.27)' : `rgba(255,140,70,${0.36 * c})`); F.addColorStop(0.45, o.day ? 'rgba(255,176,120,0.16)' : `rgba(230,90,80,${0.13 * c})`); F.addColorStop(1, o.day ? 'rgba(220,150,140,0.1)' : `rgba(90,30,110,${0.05 * c})`); g.fillStyle = F; g.fillRect(X0, 180, W, Hh); g.globalCompositeOperation = 'source-over';
  // long shadows, all of them pointing away from it
  const long = o.long, sh = (x, y, w, l, al) => { const dx = (x - C.x) * 0.0042, L = l * long; g.globalAlpha = k * al * (o.day ? 0.8 : 1); g.fillStyle = o.day ? '#5a3c74' : '#3a1c58'; for (let j = 0; j < L; j++) { const u = j / L, ww = w * (1 + u * 0.7); if (u > 0.7 && (j + Math.round(x)) % 2) continue; g.fillRect(Math.round(x + dx * j - ww / 2), Math.round(y + j), Math.round(ww), 1); } };
  for (const [x, , y1, w] of slPosts) sh(x, y1, w, 58, 0.34); for (const v of V.vis) { if (o.off && v.u === a.actor) continue; const up = -Math.min(0, v.lift || 0); sh(v.x, v.y + up * 0.55, 13 - up * 0.04, 46, 0.42 * (1 - clamp(up / 190, 0, 0.7))); }
  g.restore();
}
// (called with the sky already cut to how far it has opened)
function dyScene(V, g, a, t, m) {
  const on = dyOn(a, t), q = on ? DY(a) : null, day = on && t >= q.f, rise = easeOut(clamp(m.s / 2.6, 0, 1)), o = { m, e: dyEcl(a, t), C: dySun(a, t), day, long: day ? 0.8 : lerp(1.7, 1, rise), off: on && dyFar(a, t) };
  dyPaint(V, g, a, t, o); if (!on) return; const fan = dyFan(a, t);
  if (fan) {          // wherever the sword has been, it is day
    const N = 14, r = 900; g.save(); g.beginPath(); g.moveTo(fan.P.x, fan.P.y); for (let i = 0; i <= N; i++) { const A = lerp(fan.A0, fan.A1, i / N); g.lineTo(fan.P.x + Math.cos(A) * r, fan.P.y + Math.sin(A) * r); } g.closePath(); g.clip(); dyPaint(V, g, a, t, Object.assign({}, o, { e: 0, day: true, C: { x: 320, y: 146, R: 58 }, long: 0.8 })); g.restore();
  }
  if (day && t < q.f + 0.05 && Settings.motion !== 'reduced') { g.save(); g.globalAlpha = 0.94; g.fillStyle = '#ffe9b4'; g.fillRect(-LPAD - 60, -LPAD - 60, AW + 200, AH + 200); g.restore(); }
}
const dyWhite = (a, t) => dyOn(a, t) && Settings.motion !== 'reduced' && t >= DY(a).f && t < DY(a).f + 0.05;          // (the instant it lands they stand dark against it)
// the clock: it hangs with her at the top of the last jump
{ const r0 = View.rate0; View.rate0 = function (t) { const r = r0.call(this, t), a = this.F && this.F.act; if (!a || !a.move || a.move.sis !== 'light' || Settings.motion === 'reduced' || !dyHas(a) || a.done) return r; const q = DY(a), s = t - q.leap; return s < 0.12 || t > q.f ? r : r * (1 - 0.62 * slK(t, q.leap + 0.12, 0.06) * (1 - slK(t, q.swing + 0.06, 0.06))); }; }

// ---------------------------------------------------------------- the ring she leaves, the hoop she makes of it, the sword
// a point of the ring: k from 0 (where she got on) all the way round to 1 (where she gets on again); T: by then, how far it has been drawn
function dyLoop(a) {
  if (a._lp && a._lp.o === DY(a).o) return a._lp; const q = DY(a), L = [], n = 1400; for (let i = 0; i <= n; i++) { const T = lerp(q.foot, q.back, i / n), m0 = dyMid(a, T), m = m0.P || m0, on = m0.A != null, w = on ? 1 : 1 - Math.min(clamp((T - q.off) / 0.1, 0, 1), clamp((q.back - T) / 0.1, 0, 1)), r = Math.hypot(m.x - DY_C.x, m.y - DY_C.y) || 1, c = 16 * w; L.push({ T, x: m.x - (m.x - DY_C.x) / r * c, y: m.y - (m.y - DY_C.y) / r * c, A: Math.atan2(m.y - DY_C.y, m.x - DY_C.x) }); } const R = []; let P = null; for (const p of L) if (!P || Math.hypot(p.x - P.x, p.y - P.y) >= 1.3) { R.push(p); P = p; } R.o = q.o; return (a._lp = R);          // (evenly spaced, so it has no holes and nothing is drawn twice)
}
// part 0: the half of it further off. part 1: the nearer half (only once it is a hoop)
FX_KINDS.dyRing = (q, e, u, dt, t) => {
  const a = e.a, T = e.t0 + dt, Q = DY(a), L = dyLoop(a), n = L.length, b = dyB(a), mo = slWhole(a) ? slK(T, Q.grab, 0.36) : a.lastL > Q.grab ? 1 : 0, fly = clamp((T - Q.throw) / (Q.h - Q.throw), 0, 1), cut = slWhole(a) ? 0 : clamp((T - a.lastL) / 0.45, 0, 1), aft = T - Q.h; if (aft > 0.6 || cut >= 1) return; if (e.part === 0) e.hitBehind = fly > 0 ? b : dyA(a); let H = { x: 320, y: 40 };
  if (mo > 0 && fly <= 0) { const E = slNow(e.v, a, View.dispTime(a, T)); H = { x: lerp(E.b.x, E.e.x, 0.9), y: lerp(E.b.y, E.e.y, 0.9) }; e.H = H; } else if (e.H) H = e.H;
  const C = { x: b.x + 1, y: b.y - 19 }, g = aft > 0 ? easeOut(clamp(aft / 0.45, 0, 1)) : 0, br = Math.max(cut, clamp((aft - 0.1) / 0.46, 0, 1)), over = smooth(clamp(fly / 0.86, 0, 1)), P = fly > 0 ? { x: lerp(H.x, C.x, lerp(fly, over, 0.6)), y: lerp(H.y, C.y, Math.pow(fly, 1.5)) } : H, rx = fly > 0 ? lerp(46, 19, Math.pow(fly, 1.4)) + 11 * g : 46 + 3 * Math.sin(t * 12), ry = fly > 0 ? lerp(13, 7, fly) + 4 * g : 12 + 2 * Math.sin(t * 9), tl = fly > 0 ? 0.42 * Math.sin(Math.PI * clamp(fly / 0.8, 0, 1)) : 0.16 * Math.sin(t * 11), up = aft > -0.02 ? easeOut(clamp((aft + 0.02) / 0.09, 0, 1)) : 0, ct = Math.cos(tl), st = Math.sin(tl), spin = -(T - Q.grab) * 9;
  const pc = dyRim(DY_OFF, DY_R + 3), low = slK(T, Q.perch - 0.12, 0.14) * (1 - slK(T, Q.off + 0.06, 0.2));          // (it burns low where she is standing in it)
  const by = mo > 0.6 ? 3 : 1; for (let i = 0; i < n; i += by) {
    const p = L[i]; if (p.T > T) break; const age = T - p.T, th = i / n * TAU + spin, front = Math.sin(th) > 0; if (mo > 0.5 ? front !== (e.part === 1) : e.part === 1) continue;
    const hx = Math.cos(th) * rx, hy = Math.sin(th) * ry, x = lerp(p.x, P.x + hx * ct - hy * st, mo), y = lerp(p.y, P.y + hx * st + hy * ct, mo), sg = Math.abs(((i / n * 7 + 0.3) % 1) - 0.5) * 2; if (br > 0 && sg > 1 - br) continue;
    const ox = lerp(Math.cos(p.A), Math.cos(th), mo) * (1 - up), oy = lerp(lerp(Math.sin(p.A), Math.sin(th) * 0.7 - 0.5, mo), -1, up), grow = easeOut(clamp(age / 0.16, 0, 1)), life = 1 - 0.35 * slK(age, 0.3, 0.8) * (1 - mo), fl = (6 + 13 * Math.pow(0.5 + 0.5 * Math.sin(i * 0.13 - t * 11 + 2 * Math.sin(i * 0.031)), 1.4) * (0.6 + 0.4 * hash2(i >> 3, 1, 511)) + 3 * hash2(i, Math.floor(t * 20), 512)) * grow * life * lerp(1.15, 0.6, mo) * (1 - 0.5 * br) * (1 + up * (e.part === 1 ? -0.35 : 3.2) * Math.pow(1 - clamp(aft / 0.6, 0, 1), 0.7)) * (low > 0 ? 1 - low * 0.9 * clamp(1.5 - Math.hypot(p.x - pc.x, p.y - pc.y) / 26, 0, 1) : 1);
    const w = mo > 0.6 ? 4 : 2; for (let j = Math.ceil(fly > 0 ? fl + 3 : fl); j >= (fly > 0 ? -4 : -2); j--) { const f = j / fl, c = fly > 0 && up < 0.5 ? (j < -2 ? SLT[0] : j < 0 ? SLT[2] : j < 2 ? SLT[4] : f < 0.4 ? SLT[3] : f < 0.62 ? SLT[2] : f < 0.82 ? SLT[1] : SLT[0]) : j < 0 ? SLT[3] : j < 2 ? SLT[4] : f < 0.36 ? SLT[3] : f < 0.66 ? SLT[2] : f < 0.9 ? SLT[1] : '#7a3690'; sfxPx(q, x + ox * j, y + oy * j - (j > 3 ? (j - 3) * 0.3 : 0), j < 3 || mo > 0.6 ? w : 2, j < 3 || mo > 0.6 ? 2 : 1, c); }
  }
  if (fly > 0 && fly < 1) for (let i = 0; i < 18; i++) { const h = j => hash2(i, j, 513), s = clamp(fly - 0.06 - 0.34 * h(1), 0, 1), k = fly; sfxPx(q, lerp(H.x, C.x, lerp(s, smooth(clamp(s / 0.86, 0, 1)), 0.6)) + (h(2) - 0.5) * lerp(80, 36, s), lerp(H.y, C.y, Math.pow(s, 1.5)) + (h(3) - 0.5) * 14, 2, 2, k - s < 0.25 ? SLT[3] : SLT[1]); }
};
{
  // (with Reduced Motion there is no camera of hers: one steady shot instead, wide enough for her and all of them, or she'd be off the top of it)
  const cc = ART.sister.cineCam; ART.sister.cineCam = function (V, a, t, c) { if (Settings.motion !== 'reduced' || a.move.sis !== 'light' || !a.blows[0] || !dyHas(a) || !slWhole(a)) return cc.call(this, V, a, t, c); const q = DY(a), k = slK(t, q.jump - 0.5, 0.6) * (1 - slK(t, q.f + 1.2, 0.8)); return k > 0 ? { x: lerp(c.x, 320, k), y: lerp(c.y, 173, k), z: lerp(c.z, 1.09, k) } : null; };
  // her own bar is put away while she is up there, in front of it
  const nt = ART.sister.noTag; ART.sister.noTag = function (v, t) { const F = View.F, a = F && F.act; if (a && a.actor === v.u && a.move.sis === 'light' && dyOn(a, t)) { const q = DY(a); if (t > q.jump + 0.16 && t < q.f + 0.3) return true; } return nt ? nt.call(this, v, t) : false; };
}
// all of the sun, going up into it. Off the edge of it on both sides, over the top, and round the sword
FX_KINDS.dyDrain = (q, e, u, dt, t) => {
  const a = e.a, T = e.t0 + dt, Q = DY(a), E = slNow(e.v, a, View.dispTime(a, T)), L = dyLen(a, T), A9 = dyAng(a, T), ux = Math.cos(A9), uy = Math.sin(A9); for (let i = 0; i < 130; i++) {
    const h = j => hash2(i, j, 521), s = (dt - (Q.full - Q.drain - 0.35) * h(1)) / 0.5; if (s < 0 || s > 1) continue; const m = i % 2 ? 1 : -1, r0 = DY_R * (0.55 + 0.5 * h(2)), A0 = Math.PI / 2 * (0.25 + 0.8 * h(3)), at = k => { if (k < 0.62) { const z = k / 0.62, r = lerp(r0, DY_R + 5 + 7 * h(4), z), A = -Math.PI / 2 + m * A0 * (1 - z * z); return { x: DY_C.x + Math.cos(A) * r, y: DY_C.y + Math.sin(A) * r }; } const z = (k - 0.62) / 0.38, d = z * z * Math.max(30, L), w = 9 * Math.sin(z * 14 + i) * (1 - z * 0.5); return { x: E.b.x + ux * d - uy * w, y: E.b.y + uy * d + ux * w - 4 * (1 - z) }; };
    const P = at(Math.max(0, s - 0.1)), M = at(Math.max(0, s - 0.05)), N = at(s), c = h(5) < 0.25 ? SLT[2] : h(5) < 0.7 ? SLT[3] : SLT[4], w = h(6) < 0.35 ? 2 : 1; sfxLine(q, P, M, 1, h(5) < 0.7 ? SLT[1] : SLT[2]); sfxLine(q, M, N, w, c);
  } void t;
};
// (it comes down over everybody: by the time it lands it is as wide as the row of them, and then it goes thin again)
function dyWide(a, T) { const q = DY(a), H = a.blows.slice(q.i + 3).map(b => b.tgt.y), w = ((Math.max(...H) - Math.min(...H)) / 2 + 20) / 11.5, k = clamp((T - q.swing) / (q.f - q.swing), 0, 1); return T < q.f ? lerp(1, w * 0.8, k * k * k) : lerp(1, w, Math.pow(1 - clamp((T - q.f - 0.05) / 0.2, 0, 1), 1.6)); }
// (and it lies along the middle of them, from the top of the one at the back to the feet of the one in front, not along where her hand is)
function dyOver(a, T, y) { const q = DY(a), H = a.blows.slice(q.i + 3).map(b => b.tgt.y), k = clamp((dyWide(a, T) - 1) / Math.max(0.1, dyWide(a, q.f) - 1), 0, 1); return ((Math.max(...H) + Math.min(...H)) / 2 - 22 - y) * k; }
// the sword with the day in it. part 0: held up, behind her; part 1: coming down, in front of everyone
FX_KINDS.dySword = (q, e, u, dt, t) => {
  const a = e.a, T = e.t0 + dt, Q = DY(a), late = T - Q.f, f = clamp((late - 0.16) / 0.42, 0, 1); if (e.part === 0 && T >= Q.leap) return; if (e.part === 1 && T < Q.leap) return; if (f >= 1) return;
  const L = dyLen(a, Math.min(T, Q.f)) + (late > 0 ? 120 : 0), E = late > -0.02 ? slBlade(a, Q.f + 0.01) : slNow(e.v, a, View.dispTime(a, T)); if (L < 28) return;
  const A = dyAng(a, Math.min(T, Q.f)), ca = Math.cos(A), sa = Math.sin(A), W = (5 + 6.5 * clamp(L / 470, 0, 1)) * dyWide(a, T) * (1 - f * f), ov = dyOver(a, T, E.b.y), at = (s, o) => { const n = o + ov * smooth(clamp(s / 70, 0, 1)); return { x: E.b.x + ca * s - sa * n, y: E.b.y + sa * s + ca * n }; }, N = Math.max(8, Math.round(L / 9));
  q.save(); q.globalCompositeOperation = 'lighter'; const gl = at(L * 0.45, 0), GW = W * 5; { const n = Math.ceil(L / 46); for (let i = 0; i < n; i++) { const c = at((i + 0.5) * 46, 0); if (c.x < -80 || c.x > AW + 80 || c.y < -80 || c.y > AH + 80) continue; const G = q.createRadialGradient(c.x, c.y, 0, c.x, c.y, GW); G.addColorStop(0, `rgba(255,180,90,${0.16 * (1 - f)})`); G.addColorStop(1, 'rgba(255,140,90,0)'); q.fillStyle = G; q.fillRect(c.x - GW, c.y - GW, GW * 2, GW * 2); } } q.restore(); void gl;
  const body = (k, c, lick) => { const l = [], r = []; for (let i = 0; i <= N; i++) { const s = L * i / N, z = i / N, w = W * k * Math.min(1, 0.35 + z * 9) * Math.pow(Math.max(0, 1 - Math.pow(z, 5)), 0.6), a1 = lick ? lick * (0.5 + 0.5 * Math.sin(s * 0.11 - t * 34)) * (0.4 + 0.6 * hash2(i, Math.floor(t * 18), 531)) : 0, b1 = lick ? lick * (0.5 + 0.5 * Math.sin(s * 0.13 - t * 29 + 2)) * (0.4 + 0.6 * hash2(i, Math.floor(t * 18), 532)) : 0; l.push(at(s, -w - a1)); r.push(at(s, w + b1)); } sfxPoly(q, l.concat(r.reverse()), c); };
  body(1, SLT[1], 5 * (1 - f)); body(0.86, SLT[2], 2.6 * (1 - f)); body(0.66, SLT[3], 0); body(0.36, '#fffbe8', 0);
  // sparks, running up it
  for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 533), s = ((h(1) + t * (0.9 + h(2))) % 1) * L, o = (h(3) < 0.5 ? -1 : 1) * (W + 3 + 9 * h(4) * ((t * 3 + h(5)) % 1)), p = at(s, o); sfxPx(q, p.x, p.y, h(6) < 0.4 ? 2 : 1, h(6) < 0.4 ? 2 : 1, h(7) < 0.5 ? SLT[3] : SLT[2]); }
};
// what it leaves standing in the air as it comes over: one ray after another, out of her hand to the edge of the picture. They go thin, not faint
FX_KINDS.dySpokes = (q, e, u, dt, t) => {
  const a = e.a, T = e.t0 + dt, Q = DY(a), B = slBlade(a, Math.min(T, Q.f)), P = B.b, A1 = dyAng(a, Math.min(T, Q.f)), n = 11, f = clamp((T - Q.f - 0.1) / 0.75, 0, 1); if (T < Q.swing) return; const A0 = -174 * D2R;
  for (let i = 0; i < n; i++) { const A = lerp(-2.75, -0.24, i / (n - 1)) + 0.07 * f; if (A > A1 + 0.02 || A < A0 - 0.05) continue; const long = i % 2 === 0, own = clamp(f * 1.3 - 0.3 * hash2(i, 1, 541), 0, 1), w = (long ? 0.052 : 0.032) * (1 - own * own), r0 = 30 + 120 * own, r1 = long ? 760 : 420; if (w < 0.002) continue; const p = (r, d) => ({ x: P.x + Math.cos(A + d) * r, y: P.y + Math.sin(A + d) * r }), mid = lerp(r0, r1, 0.42); sfxPoly(q, [p(r0, 0), p(mid, -w), p(r1, 0), p(mid, w)], SLT[2]); sfxPoly(q, [p(r0 + 6, 0), p(mid, -w * 0.72), p(r1 * 0.94, 0), p(mid, w * 0.72)], SLT[3]); sfxPoly(q, [p(r0 + 14, 0), p(mid, -w * 0.3), p(r1 * 0.8, 0), p(mid, w * 0.3)], SLT[4]); } void t;
};
// and along the floor, under all of them: the light goes out over the stone in a low wave, away from her
FX_KINDS.dyFlood = (q, e, u, dt, t) => { const g = easeOut(clamp(dt / 0.42, 0, 1)), f = clamp((dt - 0.14) / 0.5, 0, 1), R = 60 + 560 * g; for (let i = 0; i < 520; i++) { const A = lerp(-0.62, 0.62, i / 519), x = e.x + Math.cos(A) * R, y = e.y + Math.sin(A) * R * 0.34; if (x > AW + 10 || y < 203 || y > AH + 10) continue; const H = (6 + 22 * (0.5 + 0.5 * Math.sin(i * 0.23 - t * 16)) * hash2(i >> 3, 1, 551) + 8 * hash2(i, Math.floor(t * 20), 552)) * (1 - f * f) * (0.4 + 0.6 * Math.cos(A * 2)); if (H < 1) continue; for (const [k0, k1, c] of [[0.72, 1, SLT[1]], [0.42, 0.72, SLT[2]], [0.14, 0.42, SLT[3]], [0, 0.14, SLT[4]]]) sfxPx(q, x - g * k1 * 6, y - H * k1, 3, Math.ceil(H * (k1 - k0)), c); } };
// what comes down after: bits of the day, slowly, like something off a tree
FX_KINDS.dyFall = (q, e, u, dt, t) => { for (let i = 0; i < 96; i++) { const h = j => hash2(i, j, 561), s = (dt - 0.5 * h(1)) / (1.6 + 1.5 * h(2)); if (s < 0 || s > 1) continue; const x = 640 * h(3) + 24 * Math.sin(s * 5 + i) + 30 * s, y = lerp(-20 + 150 * h(4), 170 + 170 * h(5), s), z = Math.sin(t * (4 + 4 * h(6)) + i), al = Math.min(1, s * 6) * (1 - Math.pow(s, 4)); q.globalAlpha = al; const c = h(7) < 0.45 ? '#ffe9a8' : h(7) < 0.8 ? '#ffc87a' : '#ffb0a0'; if (Math.abs(z) > 0.5) { sfxPx(q, x - 1, y, 3, 1, c); sfxPx(q, x, y - 1, 1, 3, c); } else sfxPx(q, x, y, 2, 1, c); } q.globalAlpha = 1; };
// where her feet are on it: each step a spark of its own, thrown back
FX_KINDS.dyStep = (q, e, u) => { const g = easeOut(u), ca = Math.cos(e.A), sa = Math.sin(e.A); for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed + 571), r = 3 + 17 * h(1) * g, b = (h(2) - 0.7) * 16 * g; sfxPx(q, e.x + ca * r + sa * b, e.y + sa * r - ca * b, h(3) < 0.5 ? 2 : 1, h(3) < 0.5 ? 2 : 1, u < 0.4 ? SLT[4] : u < 0.7 ? SLT[3] : SLT[1]); } };

// ---------------------------------------------------------------- the moments
function dyAct({ V, a, v, S, K, dust, cue, shake, late }) {
  if (!dyHas(a)) return; const q = DY(a), ok = T => slWhole(a) || T <= a.lastL, C = (id, T) => ok(T) && cue(id, T), A = dyA(a), B = dyB(a), i = q.i, x1 = dyX1(a), y1 = dnMid(a).y + 6; void V;
  if (C('y0', q.D + 0.95)) S('sisHm', q.D + 0.95); if (C('y1', q.D + 1.0)) S('sisLight', q.D + 0.95);
  if (C('yj', q.jump)) { S('sisLeap', q.jump); dust(v.x, v.y, q.jump, -1, 8, 12); S('dySwell', q.jump - 0.1); }
  const st = 10; for (let j = 0; j < st; j++) { const T = q.foot + (q.perch - q.foot) * j / (st - 1); if (C('ys' + j, T)) { S('dyNote', T, { i: j }); const m = dyMid(a, T), p = dyRim(m.A == null ? DY_FOOT : m.A, DY_R + 1); K('dyStep', { hitBehind: a.actor, x: p.x, y: p.y, A: (m.A || DY_FOOT), seed: j, t0: T, life: 0.3 }); } }
  if (C('yr', q.foot)) for (const part of [0, 1]) K('dyRing', { part, hitBehind: part ? null : A, t0: q.foot, life: q.h - q.foot + 0.62 });
  // and she's off: the same bright spark on her sword before every one of them
  const go = (id, T, r) => { if (C(id, T)) { S('dyGo', T); K('sisGlint', { at: () => { const E = slNow(v, a, View.dispTime(a, View.F.t)); return { x: lerp(E.b.x, E.e.x, 0.8), y: lerp(E.b.y, E.e.y, 0.8) }; }, r, t0: T, life: 0.24 }); } };
  go('yg1', q.off - 0.2, 17); go('yg2', q.throw - 0.24, 17); go('yg3', q.swing - 0.17, 26);
  if (C('ysk', q.perch)) { S('sisSkid', q.perch, { short: 1 }); for (let j = 0; j < 3; j++) { const p = dyRim(DY_OFF, DY_R + 1); K('dyStep', { hitBehind: a.actor, x: p.x, y: p.y, A: DY_OFF, seed: 20 + j, t0: q.perch + j * 0.05, life: 0.34 }); } }
  for (let j = 0; j < q.n; j++) { const T = q.tug + j * DY_TUG; if (C('yu' + j, T)) S('dyTug', T, { i: j }); if (C('yv' + j, T + DY_TUG * 0.86)) { S('sisLand', T + DY_TUG * 0.86, { big: 1 }); shake(T + DY_TUG * 0.86, 2.6 + j, 0.16); } }
  if (C('yo', q.off)) { S('dyRound', q.off, { d: q.back - q.off }); S('sisLeap', q.off); }
  if (dnOn(a, i + 1) && cue('yc', q.o - 0.05)) { S('sisCut', q.o - 0.05, { i: 2, big: 1 }); S('sisSplash', q.o - 0.02); K('sisMotes', { x: A.x, y: A.y, r: 30, n: 22, up: 90, h: 36, t0: q.o, life: 1.1 }); shake(q.o, 6, 0.28); }
  for (let j = 0; j < 4; j++) { const T = q.back + (q.top - q.back) * j / 3; if (C('yt' + j, T)) S('dyNote', T, { i: 6 + j * 2 }); }
  if (C('yg', q.grab)) S('dyHoop', q.grab, { d: q.stop - q.grab }); if (C('yw', q.throw - 0.04)) { S('sisSpin', q.throw - 0.06); S('dyFly', q.throw, { d: q.h - q.throw }); }
  if (dnOn(a, i + 2) && cue('yh', q.h - 0.04)) { S('sisSplash', q.h - 0.02); S('sisCut', q.h - 0.05, { i: 3, big: 1 }); K('sisMotes', { x: B.x, y: B.y, r: 34, n: 26, up: 100, h: 36, t0: q.h, life: 1.1 }); shake(q.h, 6.6, 0.3); }
  if (C('yd', q.drain)) { S('dyTake', q.drain, { d: q.full - q.drain }); K('dyDrain', { hitBehind: a.actor, t0: q.drain, life: q.full - q.drain + 0.2 }); K('dySword', { part: 0, hitBehind: a.actor, t0: q.drain + 0.06, life: q.leap - q.drain }); shake(q.drain + 0.2, 1.6, q.full - q.drain); }
  if (C('yf', q.full)) { S('dyFull', q.full); K('sisGlint', { at: () => { const E = slNow(v, a, View.dispTime(a, View.F.t)); return { x: E.b.x, y: E.b.y - 34 }; }, r: 22, t0: q.full, life: 0.34 }); shake(q.full, 4, 0.2); }
  if (C('yl', q.leap)) { S('sisLeap', q.leap); K('dySword', { part: 1, t0: q.leap, life: 1.2 }); }
  if (C('yq', q.swing - 0.03)) { S('dySwing', q.swing - 0.02); K('dySpokes', { hitBehind: v.u, t0: q.swing - 0.03, life: 1.0 }); }
  if (dnOn(a, i + 3) && cue('yz', q.f)) { S('sisSun', q.f, { huge: 1 }); S('dyDay', q.f); S('sisCrash', q.f); K('dyFlood', { x: x1 + 10, y: y1 - 6, t0: q.f, life: 0.7 }); K('sisDay', { t0: q.f + 0.2, life: 4 }); K('dyFall', { t0: q.f + 0.15, life: 3.4 }); shake(q.f, 13, 0.6); for (const m of [-1, 1]) dust(x1 + 12 * m, y1, q.f, m, 8, 12); }
  if (C('yp', q.tip + 0.06)) S('dyTip', q.tip + 0.04); if (C('yk', q.tip + 0.34)) { S('sisLand', q.tip + 0.34, { big: 1 }); shake(q.tip + 0.34, 4.4, 0.24); }
  void late;
}

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // it gets bigger: a warm chord, opening
  dySwell(S, t) { [147, 220, 294, 440].forEach((f, i) => S.tone(t + i * 0.05, 1.8, { type: 'sine', f0: f * 0.94, f1: f, gain: 0.05, attack: 0.5 })); S.noise(t, 0.9, { filter: 'lowpass', f0: 300, f1: 1400, gain: 0.2, attack: 0.5 }); },
  // each step she takes on it is a note, and they go up
  dyNote(S, t, o = {}) { const f = 587 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][Math.min(12, o.i || 0)] / 12); S.tone(t, 0.5, { type: 'sine', f0: f, f1: f, gain: 0.05, attack: 0.002 }); S.tone(t, 0.2, { type: 'triangle', f0: f * 2, f1: f * 2, gain: 0.02, attack: 0.001 }); S.burst(t, { dur: 0.01, f: 3600, q: 2, gain: 0.1 }); },
  dyRound(S, t, o = {}) { const d = o.d || 1; S.noise(t, d, { filter: 'bandpass', f0: 420, f1: 2600, q: 0.8, gain: 0.34, attack: d * 0.45 }); S.noise(t, d, { filter: 'lowpass', f0: 240, f1: 700, gain: 0.26, attack: d * 0.4 }); },
  dyHoop(S, t, o = {}) { const d = o.d || 0.8, n = Math.round(d / 0.13); for (let i = 0; i < n; i++) S.noise(t + i * 0.13, 0.13, { filter: 'bandpass', f0: 700 + 60 * i, f1: 1500 + 120 * i, q: 1.3, gain: 0.16 + 0.012 * i, attack: 0.06 }); S.tone(t, d, { type: 'sine', f0: 587, f1: 1175, gain: 0.03, attack: d * 0.7 }); },
  // everything it has, going up; and what is left when it has gone
  dyTake(S, t, o = {}) { const d = o.d || 0.9; S.noise(t, d, { filter: 'bandpass', f0: 200, f1: 5200, q: 0.7, gain: 0.34, attack: d * 0.92 }); [147, 294, 440, 587].forEach((f, i) => S.tone(t, d, { type: i ? 'sine' : 'sawtooth', f0: f * 0.5, f1: f * 2, gain: i ? 0.045 : 0.02, attack: d * 0.85 })); },
  dyFull(S, t) { S.thump(t, { f0: 90, f1: 30, dur: 0.6, gain: 0.8 }); [587, 880, 1175, 1760, 2349].forEach((f, i) => S.tone(t + i * 0.012, 1.6, { type: 'sine', f0: f, f1: f, gain: 0.03, attack: 0.004 })); S.tone(t, 1.6, { type: 'sine', f0: 73, f1: 73, gain: 0.12, attack: 0.05 }); },
  // now: the same one every time
  dyGo(S, t) { S.tone(t, 0.42, { type: 'sine', f0: 3136, f1: 3136, gain: 0.05, attack: 0.001 }); S.tone(t, 0.3, { type: 'triangle', f0: 4699, f1: 4699, gain: 0.022, attack: 0.001 }); S.burst(t, { dur: 0.012, f: 5200, q: 3, gain: 0.14 }); },
  dyFly(S, t, o = {}) { const d = o.d || 0.4; S.noise(t, d, { filter: 'bandpass', f0: 500, f1: 3000, q: 0.9, gain: 0.42, attack: d * 0.94 }); S.tone(t, d, { type: 'sine', f0: 330, f1: 660, gain: 0.04, attack: d * 0.9 }); },
  // (she pulls)
  dyTug(S, t, o = {}) { const k = 1 + 0.12 * (o.i || 0); S.noise(t, 0.2, { filter: 'bandpass', f0: 180 * k, f1: 620 * k, q: 1, gain: 0.3, attack: 0.14 }); S.tone(t, 0.2, { type: 'sine', f0: 110 * k, f1: 185 * k, gain: 0.06, attack: 0.1 }); },
  // and over it goes
  dyTip(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 160, f1: 900, q: 0.7, gain: 0.44, attack: 0.28 }); S.tone(t, 0.34, { type: 'sine', f0: 220, f1: 110, gain: 0.05, attack: 0.1 }); },
  dySwing(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 180, f1: 2600, q: 0.6, gain: 0.6, attack: 0.16 }); S.thump(t, { f0: 70, f1: 150, dur: 0.18, gain: 0.5 }); },
  dyDay(S, t) { S.thump(t, { f0: 120, f1: 22, dur: 1.3, gain: 1 }); [294, 370, 440, 587, 740, 880, 1175, 1480].forEach((f, i) => S.tone(t + i * 0.022, 3.4, { type: i < 3 ? 'triangle' : 'sine', f0: f, f1: f, gain: i < 3 ? 0.05 : 0.04, attack: 0.006 })); S.noise(t + 0.05, 2.2, { filter: 'bandpass', f0: 3200, f1: 900, q: 0.5, gain: 0.16, attack: 0.05 }); },
});
