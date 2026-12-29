'use strict';
// THE OTHER FIVE RUNAWAYS, drawn: what their bodies share (docs/plan/103-runaways.md). Their rules: js/foes/runaways-moves.js. One file each: flintfoot.js, winterstoat.js, huefin.js, stormpatter.js, glasscrab.js.
//
// Real animals, a bit too quick for their own good: bones and joints with the muscles run together over them (a6Sculpt, js/foes/a6-kit.js), and everything painted from joints, so nothing gets longer when it moves. Drawn facing right.
//   RW_FACE[move]   which way it's looking while it does: [[seconds, 1 for away from the party], …]
//   RW_PATH[move]   where it goes while it does it: [[seconds, across (minus is toward the party), up or down the floor, how it gets there, how high, a hop on the way], …]. It ends where it starts next turn (the stoat: a step nearer)
const RW_PATH = {}, RW_FACE = {};
const rwT = (x, y, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return { x: x * c - y * s, y: x * s + y * c }; }, rwAdd = (a, b) => ({ x: a.x + b.x, y: a.y + b.y }), rwMid = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
// from p, l along the way ang points: 0 ahead of it, 90 up
const rwGo = (p, ang, l) => ({ x: p.x + Math.cos(ang * D2R) * l, y: p.y - Math.sin(ang * D2R) * l });
// the joint between A and B, l1 and l2 from them, on the sg side. Out of reach, and B comes nearer: a leg never gets longer
function rwBend(A, B, l1, l2, sg) { const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01, D = clamp(d, Math.abs(l1 - l2) + 0.5, (l1 + l2) * 0.995), ux = dx / d, uy = dy / d, a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * sg; return { J: { x: A.x + ux * a - uy * h, y: A.y + uy * a + ux * h }, B: { x: A.x + ux * D, y: A.y + uy * D } }; }
// a tail, or anything that hangs on by one end: from p, first the way a0 points, turning b0 a piece at first and b1 further out. fl: the floor, it lies along that
function rwTail(p, a0, b0, b1, n, l, fl = 1e9) { const T = [p]; let a = a0; for (let i = 0; i < n; i++) { const L = typeof l === 'function' ? l(i) : l; let q = rwGo(T[i], a, L); if (q.y > fl) { const h = Math.max(-L, Math.min(L, fl - T[i].y)), dx = Math.sqrt(Math.max(0, L * L - h * h)) * (Math.cos(a * D2R) < 0 ? -1 : 1); q = { x: T[i].x + dx, y: T[i].y + h }; } T.push(q); a += lerp(b0, b1, i / (n - 1)); } return T; }
// a small picture drawn by hand, its middle at p: eyes, mostly
function rwStamp(p, rows, K, flip) { const w = rows[0].length, h = rows.length, x = Math.round(p.x - w / 2), y = Math.round(p.y - h / 2); prPart(); prNoRim(); rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const c = K[r[flip ? w - 1 - i : i]]; if (c) prDot({ x: x + i, y: y + j }, c); } }); }
const rwRamp = L => L.map(PK);

function rwArt(kind, POSES, paint, o) {
  const A = a5Art(kind, POSES, (p, st, d) => { paint(p, st, d); if (o.light !== null) a5Light(Object.assign({ k: 0.55 }, o.light)); }, Object.assign({ dark: true, hz: 40 }, o));
  // before it's drawn: out of the way of whatever just missed it, gone once it has got away, and down even when no hit did it (a burn, say)
  { const s0 = A.state; A.state = function (v, p, t, a) {
    v.rwZ = 0; if (typeof rwDodging === 'function') rwDodging(v, p, t); const u = v.u; if (u.fled && !(a && a.actor === u)) v.alpha = 0; if (u.down && !u.fled && v.fallT === null) { if (v.qsDownT == null) v.qsDownT = t; else if (t - v.qsDownT > 0.5) { v.fallT = t; Sfx.play('down'); } } return s0.apply(this, arguments);
  }; }
  // where it is, mid-move
  A.liftOf = function (p, v, t, a) {
    if (!a || a.actor !== v.u) return null; let P = RW_PATH[a.id]; if (typeof P === 'function') P = P(v, a); if (!P) return null; const s = clamp(t - a.t0, 0, 9), W = sfkPt(P, s); p.dz = (p.dz || 0) - W.gy; let away = 0; for (const q of RW_FACE[a.id] || []) if (s >= q[0]) away = q[1]; p.fl = away ? 0 : 1; v.rwZ = W.z; return { x: W.x, y: -W.z };
  };
  return A;
}
const rwAt = (a, s) => { let P = RW_PATH[a.id]; if (typeof P === 'function') P = P(View.of(a.actor), a); const W = P ? sfkPt(P, s) : { x: 0, gy: 0, z: 0 }; return { x: a.actor.x + W.x, y: a.actor.y + W.gy, z: W.z }; };
// how far through its strides something is, and everything that trails behind it: a spring each for up and down, and for across
function rwLag(v, t, key = 'rwL') {
  const F = View.F, S = v[key] && v[key].F === F ? v[key] : (v[key] = { F, t, l: v.lift || 0, x: v.x, vy: 0, vx: 0, a: 0, b: 0, c: 0, d: 0, sp: 0 }), dt = clamp(t - S.t, 0, 0.06); S.t = t; if (!(dt > 0)) return S;
  const y = v.lift || 0, vy = clamp((y - S.l) / dt, -420, 420), vx = clamp((v.x - S.x) / dt, -520, 520), k = 1 - Math.exp(-dt * 11); if (Math.abs(v.x - S.x) < 60) S.d += Math.abs(v.x - S.x); S.l = y; S.x = v.x; S.vy += (vy - S.vy) * k; S.vx += (vx - S.vx) * k; S.sp = Math.abs(S.vx); S.a += (clamp(-S.vy * 0.12, -40, 40) - S.a) * k; S.b += (S.a - S.b) * k; S.c += (S.b - S.c) * k; if (Math.abs(S.vy) + S.sp > 40) v.st.a5T = -9; return S;
}
