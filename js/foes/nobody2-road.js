'use strict';
// THE SECRET BOSS, FORM 2: DOWN THE ROAD (plan 51, section 5). Times: DR in nobody2-moves.js. Loads after nobody2.js.
// He strolls past you, hooks a finger in your collar on the way, and then he runs. It is the fight's own road: the picture of the field is drawn again and
// again, every second time the other way round, so it has no end and comes back to where it began. X how far along it the camera has gone, Z how far up.
//
//   four things standing in the road (he jumps them; you don't) | the foot of a cliff || up it, two ledges | the top of it || a look round | and down

const DR_END = 1680, DR_LAP = 1280, DR_VX = 300, DR_WX = 196, DR_UP = 620;          // (where the road stops; once round; where you are on the screen; the cliff's face; how fast he climbs)
// how far along, with nothing stopping it: standing start, then flat out
function drX0(t) { const g = DR.go, a = 0.75, v = DR_END / (DR.b[4] - g - a / 2); return t < g ? 0 : t < g + a ? v * (t - g) * (t - g) / (2 * a) : Math.min(DR_END, v * (t - g - a / 2)); }
const DR_UP0 = DR.b[4] + 0.3, DR_TOP = DR_UP * (DR.b[7] - DR_UP0 - 0.15);
function drZ0(t) { const L = DR.b[7], E = DR.b[8], T = DR.thr; if (t < DR_UP0) return 0; if (t < L) { const s = t - DR_UP0; return s < 0.3 ? DR_UP * s * s / 0.6 : DR_UP * (s - 0.15); } if (t < T + 0.1) return DR_TOP + 150 * easeOut(clamp((t - L) / 1.1, 0, 1)); const k = clamp((t - T - 0.1) / (E - T - 0.1), 0, 1); return (DR_TOP + 150) * (1 - k * k); }
// T: the time as the view shows it. out: stopped, or knocked out, partway; end: all of it landed
function drNow(a, T) {
  const t = T - a.t0; if (!a.done || T <= a.lastL) return { t, X: drX0(t), Z: drZ0(t), bx: 0.12 * drX0(t) };
  const l = a.lastL - a.t0, s = T - a.lastL, full = !a.nobBrk && a.bi >= 9, x = drX0(l), z = drZ0(l), hm = Math.floor(x / DR_LAP) * DR_LAP, k = full ? smooth(clamp((s - DR.sling) / 0.85, 0, 1)) : smooth(clamp((s - 0.1) / 0.85, 0, 1)), f = clamp(s / 0.55, 0, 1);
  return { t, s, full, l, X: lerp(x, hm, k), Z: z * (1 - f * f), bx: 0.12 * x * (1 - k), k };
}
const drAct = () => { const a = View.F && View.F.act; return a && a.dr ? a : null; };

// ---------------------------------------------------------------- his poses, and his legs
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, gl: 1, ey: 0 }, ...o, { adv: 0 });
  P.drHook = A({ gt: 1, rHx: -13, rHy: -31, tip: -10, lean: 0, cl: 0.15 }); P.drRun = A({ rHx: -15, rHy: -12, rt: 26, hx: 2, tip: -18, cl: 1.2, ba: -6 }); P.drHop = A({ rHx: -15, rHy: -12, rt: 20, ff: 12, ffy: 14, fb: -10, fby: 10, tip: -16, cl: 1.4, ba: -6 });
  // (up the wall: the arm straight out behind him, which is down; over a ledge, the knees up)
  P.drUp = A({ rHx: -22, rHy: -20, rt: 20, hx: 2, tip: -18, cl: 1.2, ba: -6 }); P.drUpH = A({ rHx: -22, rHy: -20, rt: 14, ff: 12, ffy: 14, fb: -10, fby: 10, tip: -16, cl: 1.4, ba: -6 }); P.drSwM = A({ rHx: 1, rHy: -50, rt: 6, ff: 12, ffy: 7, fb: -8, fby: 5, tip: 4, ey: 2, cl: 1.1 });
  P.drSwW = A({ rHx: -14, rHy: -24, rt: -16, hx: -2, ff: 12, ffy: 5, fb: -8, tip: 8, ey: 2, cl: 0.8 }); P.drSw = A({ rHx: 14, rHy: -24, rt: 40, hx: 5, ff: 12, ffy: 8, fb: -9, fby: 8, tip: -14, ey: 2, cl: 1.5 });
  P.drAir = A({ rHx: 12, rHy: -24, rt: 4, ff: 6, ffy: 8, fb: -5, fby: 4, tip: -4, cl: 1 }); P.drView = A({ rHx: 12, rHy: -26, rt: -8, ff: 4, ffy: 2, fb: -3, tip: -24, cl: 0.8 }); P.drSee = A({ rHx: 12, rHy: -26, rt: 2, ff: 4, ffy: 3, fb: -3, tip: 14, ey: 2, cl: 0.8 });
  // (out of the hole by the collar; round, so you are behind him; and away with you, low to high. Then after you, over your head, and down)
  P.drPick = A({ rHx: 16, rHy: -16, rt: 36, hx: 5, drop: 8, ff: 13, fb: -8, tip: -6, cl: 0.2 }); P.drLift = A({ rHx: 12, rHy: -32, rt: -2, hx: 0, ff: 7, fb: -6, tip: 8, cl: 0.5 });
  P.drWb = A({ fl: 0, ba: 23, rHx: -12, rHy: -30, rt: -2, ff: 6, fb: -7, tip: 2, cl: 0.4 }); P.drWb2 = A({ fl: 0, ba: 23, rHx: -15, rHy: -20, rt: -12, hx: -4, drop: 5, ff: 7, fb: -9, tip: 6, ey: 2, cl: 0.5 }); P.drFl = A({ fl: 0, ba: 23, rHx: 16, rHy: -36, rt: 22, hx: 6, drop: 3, ff: 14, fb: -10, fby: 3, tip: -8, ey: 2, cl: 1.4 }, { wd: 1, w0: 120, w1: -20, wr: 26, wx: 3 });
  P.drJp = A({ fl: 0, ba: 10, pk: 1, gl: 0, ff: 6, ffy: 9, fb: -7, fby: 6, rt: 4, tip: -2, cl: 1.3 }); P.drLnd = A({ fl: 0, ba: 23, pk: 1, gl: 0, ff: 8, fb: -7, drop: 6, rt: 10, tip: -2, cl: 0.8 });
  P.drThW = A({ rHx: -7, rHy: -46, rt: -24, ff: 8, ffy: 8, fb: -6, fby: 8, tip: 10, ey: 2, cl: 1 }); P.drTh = A({ rHx: 12, rHy: -14, rt: 44, ff: 6, ffy: 12, fb: -9, fby: 14, tip: -16, ey: 2, cl: 1.6 }); P.drPk = A({ pk: 1, gl: 0, ff: 3, ffy: 2, fb: -3, rt: 2, tip: 16, cl: 1.5 });
}
// flat out: m how far he has gone
function drLegs(p, m, w) { const f = h => { const c = ((m / 62 + h) % 1 + 1) % 1, s = c * TAU; return { x: 13 * Math.cos(s), up: Math.max(0, -13 * Math.sin(s)) + (c > 0.5 ? 2 : 0) }; }, A = f(0), B = f(0.5); p.ff = lerp(p.ff, A.x + 2, w); p.ffy = lerp(p.ffy, A.up, w); p.fb = lerp(p.fb, B.x - 1, w); p.fby = lerp(p.fby, B.up, w); p.drop += w * (2 + 1.5 * Math.cos(m / 31 * TAU)); p.tip += 2 * w * Math.sin(m / 31 * TAU); }

// ---------------------------------------------------------------- where the two of them are (the screen; up off their own row of the road)
// him: rl how far he is turned over backward (the cliff: 90, his boots on it)
function drHim(a, T) {
  const N = drNow(a, T), t = N.t, H = a.actor, u = a.dr.R[0], y = u.y + 2, B = DR.b, q = (x, up, rl = 0) => ({ x, y, up, rl }), mix = (p, r, k, h = 0) => ({ x: lerp(p.x, r.x, k), y: lerp(p.y, r.y, k), up: lerp(p.up, r.up, k) + 4 * h * k * (1 - k), rl: lerp(p.rl, r.rl, k) });
  const free = t => {
    const R = q(DR_VX - 38, 0), W = q(DR_WX + 25, y - 158, 90), J = q(DR_WX + 45, 30, 20); let o;
    if (t < DR.hook) return { x: lerp(H.x, u.x - 22, clamp((t - 0.15) / (DR.hook - 0.15), 0, 1)), y: lerp(H.y, y, clamp((t - 0.15) / 1.1, 0, 1)), up: 0, rl: 0 };
    if (t < DR.go) return q(u.x - 22 - 22 * (t - DR.hook), 0); if (t < DR.go + 0.9) return mix(q(u.x - 31, 0), R, smooth((t - DR.go) / 0.9));
    if (t < 5.94) { o = R; for (const b of B.slice(0, 4)) if (Math.abs(t - b + 0.04) < 0.17) o = q(R.x, 15 * Math.cos((t - b + 0.04) / 0.17 * Math.PI / 2)); return o; }
    if (t < B[4]) return mix(R, J, easeOut((t - 5.94) / (B[4] - 5.94)), 8); if (t < B[4] + 0.34) return mix(J, W, smooth((t - B[4]) / 0.34), 6);
    const ju = [5, 6].reduce((m, i) => m + (Math.abs(t - B[i] + 0.07) < 0.19 ? 24 * Math.cos((t - B[i] + 0.07) / 0.19 * Math.PI / 2) : 0), 0); if (t < B[7] - 0.1) return Object.assign({}, W, { x: W.x + ju });
    const S = q(308, y - 190, 360), s = t - B[7] + 0.1; if (s < 0.8) return mix(W, S, smooth(s / 0.8), 10); const V = { x: S.x, y, up: S.up + 3 * Math.sin((s - 0.8) * 3), rl: 360 }; if (t < DR.thr) return V;
    return { x: S.x, y, up: V.up + (drZ0(DR.thr + 0.1) - drZ0(t)) * (t > DR.thr + 0.1 ? 1 : 0), rl: 360 };
  };
  if (N.s == null) return free(t); const o = free(N.l), s = N.s;
  if (N.full) { if (s < 0.5) return { x: DR_LX, y, up: 420, rl: 0 }; const k = clamp((s - 0.5) / 0.36, 0, 1), J = clamp((s - 2.32) / 0.72, 0, 1); return { x: Math.round(lerp(DR_LX - (DR_END - DR_LAP), H.x, J) + N.X - DR_LAP), y: lerp(y, H.y, J), up: J > 0 && J < 1 ? nobArc(J * 0.72, 0.72, 0, 0, 1500) : 420 * (1 - k * k), rl: 0 }; }
  const rl = o.rl > 180 ? 360 : 0, k = clamp(s / 0.5, 0, 1), h = smooth(clamp(s / 1.2, 0, 1)), f = s < 0.5 ? o.up + (drZ0(N.l) > 200 ? 10 * Math.sin(k * Math.PI) : 0) : 0; return { x: lerp(o.x, H.x, h), y: lerp(o.y, H.y, h), up: N.l > B[7] + 1 ? Math.min(o.up, 120) * (1 - k * k) : f * (1 - k * k), rl: lerp(o.rl, rl, smooth(k)) };
}
function drGait(p, N, o) { const q = N.t; if (q > DR.go && q < 5.94) drLegs(p, N.X, smooth(clamp((q - DR.go) / 0.5, 0, 1)) * (o.up > 2 ? 0 : 1)); else if (q > DR.b[4] + 0.3 && q < DR.b[7] - 0.1) drLegs(p, N.Z, o.x > DR_WX + 27 ? 0 : 1); }
// where his hand is on the screen at t, from the pose he is in at t, however far over he is
function drHand(a, t, end) {
  const T = a.t0 + t, N = { t, X: drX0(t), Z: drZ0(t) }, o = drHim(end ? a : Object.assign({}, a, { done: false }), T), p = Object.assign({}, poseAt(actionKeys(a), ART.nobody.poses, ART.nobody.rest, T)); if (!end) drGait(p, N, o);
  const G = nobRig(p), fl = p.fl > 0.5 ? 1 : -1, c = Math.cos(o.rl * D2R), n = Math.sin(o.rl * D2R), at = h => { const x = View.dirOf(a.actor) * fl * h.x, y = h.y + 24; return { x: o.x + x * c - y * n, y: o.y - o.up - 24 + x * n + y * c }; }; return Object.assign(at(G.hand), { el: at(G.elR) });
}
// and you, hanging by the collar from that hand for as long as he has you: r degrees (head the way he is going below 0). Your collar is DR_NECK up from your feet; you turn about 22
const DR_NECK = 32, DR_LX = 317;          // (DR_LX: where he comes down beside you)
function drYou(a, T) {
  const N = drNow(a, T), u = a.dr.R[0], B = DR.b, q = (x, up, r) => ({ x, up, r }), K = (P, t) => { let i = 0; while (i < P.length - 1 && t > P[i + 1][0]) i++; const p = P[i], n = P[i + 1]; return n ? lerp(p[1], n[1], smooth(clamp((t - p[0]) / (n[0] - p[0]), 0, 1))) : p[1]; };
  const held = t => {
    const jolt = (i, f, d = 0.36) => { const s = t - B[i]; return s > 0 && s < d ? f * Math.sin(s / d * Math.PI) : 0; }, L = B[7], Z = DR.thr;
    let r = K([[DR.hook, -4], [DR.hook + 0.2, -16], [DR.go, -16], [DR.go + 0.8, -63], [5.93, -63], [6.07, -165], [B[4], -228], [B[4] + 0.06, -228], [B[4] + 0.42, -346], [L, -346], [L + 0.4, -390], [L + 0.95, -346], [Z - 0.34, -352], [Z - 0.13, -470], [Z, -440]], t);
    for (let i = 0; i < 4; i++) r -= jolt(i, 34); r += jolt(5, 30) + jolt(6, 30); if (t > DR.go + 0.8 && t < 5.9) r += 3 * Math.sin(t * 17); if (t > B[4] + 0.42 && t < L) r += 4 * Math.sin(t * 19); if (t > L + 0.95 && t < Z - 0.4) r += 4 * Math.sin((t - L) * 4);
    const h = drHand(a, t), w = DR_NECK - 22, R = r * D2R, g = smooth(clamp((t - DR.hook + 0.02) / 0.16, 0, 1)); return q(lerp(u.x, h.x - Math.sin(R) * w, g), lerp(0, u.y - (h.y + Math.cos(R) * w + 22), g), r);
  };
  const free = t => {
    if (t < DR.hook - 0.02) return null; if (t < DR.thr) return held(t); const o = a.dr.off || (a.dr.off = held(DR.thr - 0.001)), k = clamp((t - DR.thr) / (B[8] - DR.thr), 0, 1), e = clamp((k - 0.55) / 0.45, 0, 1);
    return q(lerp(o.x, DR_VX - 6, easeOut(Math.min(1, k * 2))), lerp(lerp(o.up, u.y - 250, easeOut(Math.min(1, k * 1.6))), -14, e * e), lerp(o.r, -630, k));
  };
  if (N.s == null) return free(N.t); const s = N.s, o = free(N.l) || q(u.x, 0, 0);
  if (N.full) {
    const hole = q(DR_VX - 6, -14 + 7 * Math.max(0, Math.sin(Math.min(1, s / 0.22) * Math.PI)), 450), P = DR.pick, R = DR.sling, L = DR.home; if (s < P) return hole;
    const grip = z => { const r = K([[P, 450], [1.76, 366], [1.9, 366], [2.03, 384], [R, 432]], z), R0 = r * D2R, w = DR_NECK - 22, h = drHand(a, a.lastL - a.t0 + z, true), g = smooth(clamp((z - P) / 0.14, 0, 1)); return q(lerp(hole.x, h.x - Math.sin(R0) * w, g), lerp(hole.up, u.y - (h.y + Math.cos(R0) * w + 22), g), r); };
    if (s < R) return grip(s); const o = a.dr.off2 || (a.dr.off2 = grip(R - 0.001)), D = L - R, f = clamp((s - R) / D, 0, 1), X = N.X - DR_LAP, x0 = o.x - (DR_END - DR_LAP), E = u.down ? 810 : 720; if (f < 1) return q(Math.round(lerp(x0, u.x - 20, f) + X), nobArc(f * D, D, o.up, u.down ? -14 : 0, 620), lerp(o.r, E, f));
    const z = s - L; if (u.down) return z > 0.75 ? null : q(u.x - 20 * (1 - easeOut(clamp(z / 0.4, 0, 1))), (-14 + 6 * Math.max(0, Math.sin(Math.min(1, z / 0.2) * Math.PI))) * (1 - smooth(clamp((z - 0.35) / 0.4, 0, 1))), 810 - 90 * smooth(clamp((z - 0.35) / 0.4, 0, 1)));
    return z > 0.8 ? null : Object.assign(q(u.x - 20 * (1 - easeOut(clamp(z / 0.5, 0, 1))), 0, 0), { knee: 1 - smooth(clamp((z - 0.45) / 0.35, 0, 1)) });
  }
  const k = clamp(s / 0.5, 0, 1), full = Math.round(o.r / 360) * 360, h = smooth(clamp(s / 0.85, 0, 1)); return s > 0.9 ? null : q(lerp(o.x, u.x, h), Math.max(0, o.up) * (1 - k * k) + (o.up < 0 ? o.up * (1 - k) + 12 * Math.sin(k * Math.PI) : 0), lerp(o.r, full, smooth(k)));
}
NOB_WAY.nobRoad = (a, T) => drHim(a, T);
NOB_TOSS.nobRoad = function (a, T0, u) {
  const T = View.dispTime(a, T0), N = drNow(a, T), me = a.dr.R[0] === u; if (!me) { const X = N.s != null && N.k > 0 && N.X >= DR_LAP ? N.X - DR_LAP : N.X, x = Math.round(Math.min(900, X)), up = -Math.round(N.Z); return x || up ? { x, up, roll: 0, pose: null } : null; }
  const o = drYou(a, T); if (!o) return null;
  return { x: o.x - u.x, up: o.up, roll: o.r, pose: o.knee != null ? 'kneel' : N.s != null && !N.full && N.s > 0.3 ? null : 'hurt', w: o.knee == null ? 1 : o.knee };
};

// ---------------------------------------------------------------- the road going by, the cliff, the things that were in the way
const DRP = {
  // the cliff: a sheet of rock painted once, its colours taken from the road it stands in
  cliff() {
    const id = Stage.field; if (this.c && this.id === id) return this.c; this.id = id; const b = Stage.bg.getContext('2d').getImageData(Stage.M, Stage.M + FLOOR_TOP + 20, AW, 90).data, L = []; for (let i = 0; i < b.length; i += 4 * 97) L.push([b[i], b[i + 1], b[i + 2]]); L.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2]); const C = f => [0, 1, 2].map(i => { const k = Math.floor(f * (L.length - 1)), W = L.slice(Math.max(0, k - 40), k + 41); return W.reduce((m, q) => m + (i === 1 ? Math.min(q[1], q[0] * 0.8) : q[i]), 0) / W.length; }).map((v, i) => Math.round(v * 0.82 + [10, 8, 22][i] * 0.2)), T = [C(0.04).map(v => v * 0.5), C(0.12).map(v => v * 0.75), C(0.35), C(0.6), C(0.9), C(0.98).map(v => Math.min(255, v * 1.15))].map(v => `rgb(${v.map(Math.round).join()})`);
    const w = 330, h = 512, c = document.createElement('canvas'); c.width = w + 30; c.height = h; const g = c.getContext('2d'), n = (x, y, k) => hash2(((x % 64) + 64) % 64, ((y % 64) + 64) % 64, k);
    // slabs, stacked: each a run of rock with its own slant, dark under the lip of the one above
    const edge = y => { const i = Math.floor(y / 32) % 16, f = (y % 32) / 32; return Math.round(w - 7 + 6 * hash2(i, 1, 8) + 5 * f * (hash2(i, 2, 8) - 0.3) + (hash2(y >> 2, 3, 8) > 0.7 ? 2 : 0)); };
    for (let y = 0; y < h; y++) for (let x = 0, E = edge(y); x < E; x++) { const sx = x + Math.round(9 * Math.sin(y * TAU / 512 * 3)), row = Math.floor((y + 5 * Math.sin(sx * 0.045)) / 32), ry = ((y + 5 * Math.sin(sx * 0.045)) % 32 + 32) % 32, col = Math.floor((sx + (row & 1 ? 26 : 0) + 11 * hash2((row + 16) % 16, 5, 3)) / 52), rx = ((sx + (row & 1 ? 26 : 0) + 11 * hash2((row + 16) % 16, 5, 3)) % 52 + 52) % 52, v = hash2(col, (row + 16) % 16, 7); let z = ry < 2 || rx < 1.5 ? 0 : ry < 5 ? 4 : ry > 27 ? 1 : v > 0.6 ? 3 : 2; if (z > 1 && hash2(sx >> 2, y >> 1, 12) > 0.86) z--; if (z > 1 && x > E - 12) z = x > E - 3 ? 5 : 4; if (z > 0 && Math.abs(rx - 20 - ry * 0.6) < 0.8 && v < 0.35) z = 0; g.fillStyle = T[z]; g.fillRect(x, y, 1, 1); }
    this.T = T; return (this.c = c);
  },
  mist() { const id = Stage.field; if (this.m && this.mi === id) return this.m; this.mi = id; const b = Stage.bg.getContext('2d').getImageData(Stage.M, Stage.M + FLOOR_TOP - 30, AW, 24).data, c = [0, 0, 0]; let n = 0; for (let i = 0; i < b.length; i += 44) { n++; c[0] += b[i]; c[1] += Math.min(b[i + 1], b[i] * 0.78); c[2] += Math.max(b[i + 2], b[i] * 0.95); } return (this.m = [0.62, 0.8, 0.66, 0.46, 0.3].map(f => `rgb(${c.map(v => Math.round(v / n * f)).join()})`)); },
  W: { o: '#1a0f12', d: '#3a241e', m: '#6a4632', l: '#94684a', h: '#c09468' }, S: { o: '#14101c', d: '#3a3448', m: '#6c667c', l: '#a09aac', h: '#d8d2de' },
  // the four: a signpost, a milestone, a woodpile, a bit of wall. Each from its feet up, on the row you are on
  thing(g, i, x, y) {
    const r = (X, Y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + X), Math.round(y + Y), w, h); }, W = this.W, S = this.S; g.fillStyle = 'rgba(8,4,16,0.4)'; g.fillRect(Math.round(x - 14), Math.round(y - 1), 32, 3);
    if (i === 0) { r(-3, -50, 7, 50, W.o); r(-2, -49, 5, 49, W.m); r(1, -49, 2, 49, W.l); r(-2, -49, 1, 49, W.d); for (const [Y, d] of [[-46, -1], [-33, 1]]) { r(d < 0 ? -20 : -8, Y, 29, 11, W.o); r(d < 0 ? -19 : -7, Y + 1, 27, 9, W.m); r(d < 0 ? -19 : -7, Y + 1, 27, 2, W.h); r(d < 0 ? -19 : -7, Y + 8, 27, 2, W.d); r(d < 0 ? -22 : 20, Y + 3, 3, 5, W.o); for (let k = 0; k < 4; k++) r((d < 0 ? -15 : -3) + k * 5, Y + 4, 3, 2, W.o); } }
    else if (i === 1) { r(-11, -32, 23, 32, S.o); r(-9, -35, 19, 4, S.o); r(-10, -31, 21, 30, S.m); r(-8, -34, 17, 4, S.l); r(6, -31, 5, 30, S.l); r(-10, -31, 4, 30, S.d); r(-8, -34, 15, 1, S.h); for (const [X, Y, w, h] of [[-3, -25, 6, 1], [0, -25, 1, 8], [-3, -14, 7, 1], [-3, -10, 5, 1]]) r(X, Y, w, h, S.o); }
    else if (i === 2) { for (const [X, Y] of [[-14, -11], [0, -11], [14, -11], [-7, -22], [7, -22], [0, -33]]) { r(X - 7, Y, 14, 11, W.o); r(X - 6, Y + 1, 12, 9, W.m); r(X - 4, Y + 2, 8, 7, W.l); r(X - 2, Y + 4, 4, 3, W.h); r(X - 6, Y + 8, 12, 2, W.d); } }
    else { for (const [X, Y, w] of [[-17, -11, 17], [1, -11, 17], [-17, -21, 10], [-6, -21, 15], [10, -21, 9], [-14, -31, 15], [2, -31, 14], [-6, -39, 13]]) { r(X - 1, Y - 1, w + 2, 12, S.o); r(X, Y, w, 10, S.m); r(X, Y, w, 2, S.h); r(X, Y + 8, w, 2, S.d); r(X + w - 2, Y + 2, 2, 6, S.l); } }
  },
  // all of it, in place of the field, while he is at it
  draw(g, a) {
    const T = View.dispTime(a, View.F.t), N = drNow(a, T), B = Stage.bg, M = Stage.M, u = a.dr.R[0], y0 = u.y + 1; g.imageSmoothingEnabled = false; Stage.shrOff = true;
    const tile = (sx, sy, sh, off, dy, al = 1) => { if (dy > AH + 20) return; g.globalAlpha = al; for (let n = Math.floor((-40 - off) / AW); n * AW + off < AW + 40; n++) { const X = Math.round(n * AW + off); if (n & 1) { g.save(); g.translate(X + AW, 0); g.scale(-1, 1); g.drawImage(B, M + sx, sy, AW, sh, 0, dy, AW, sh); g.restore(); } else g.drawImage(B, M + sx, sy, AW, sh, X, dy, AW, sh); } g.globalAlpha = 1; };
    // the sky and what stands behind the road, going by slowly; above the top of the picture, the last of its colour goes on up
    const yb = Math.round(150 * (1 - Math.exp(-N.Z / 560))), hz = M + FLOOR_TOP; if (yb > 0) { g.save(); for (let n = -1; n < 2; n++) g.drawImage(B, M, 0, AW, 1, Math.round(((N.bx % AW) + n * AW)), -60, AW, yb + 60); g.restore(); } tile(0, 0, hz, N.bx, yb - M);
    const fy = Math.round(N.Z) + FLOOR_TOP; if (N.Z > 0) {          // (between the two, from up here: the valley, and the mist lying in it)
      const V = this.mist(), H0 = FLOOR_TOP + yb, H1 = Math.min(AH + 40, fy); for (let y = H0; y < H1; y++) { const d = (y - H0) / 92, k = Math.min(3.99, d * 4), i = Math.floor(k), o = k - i; g.fillStyle = V[i]; g.fillRect(-40, y, AW + 80, 1); if (o > 0.12) { g.fillStyle = V[i + 1]; for (let x = -40 - ((y * 37) % 48); x < AW + 40; x += 48) { const w = Math.round(48 * o * (0.6 + 0.7 * hash2(x + 500, y >> 1, 6))); g.fillRect(x + ((N.bx | 0) % 48), y, Math.min(48, w), 1); } } } }
    const v = N.s == null ? (drX0(N.t) - drX0(N.t - 0.02)) / 0.02 : 0; tile(0, hz, AH + M - FLOOR_TOP, N.X, fy); if (v > 120) { tile(0, hz, AH + M - FLOOR_TOP, N.X + v * 0.013, fy, 0.4); tile(0, hz, AH + M - FLOOR_TOP, N.X + v * 0.026, fy, 0.22); }
    // the road opened up behind you, all the way back
    const t0 = DR.go + 0.45, x0 = DR_VX + 8 + N.X - drX0(t0), on = N.t > t0 ? Math.min(N.X, drX0(Math.min(5.96, N.s == null ? N.t : N.l))) - drX0(t0) : 0; if (on > 0) { const X1 = x0, X0 = x0 - (drX0(Math.min(5.96, N.s == null ? N.t : N.l)) - drX0(t0)); for (let x = Math.max(-30, Math.round(X0)); x < Math.min(AW + 30, X1); x += 2) { const w = Math.round(x - N.X), h = 2 + Math.round(5 * hash2(Math.floor(w / 9), 2, 7)), Y = Math.round(y0 - 1 + N.Z + 2 * Math.sin(w * 0.09) + 2 * hash2(Math.floor(w / 6), 5, 1)); g.fillStyle = '#0e0918'; g.fillRect(x, Y, 2, h); g.fillStyle = '#8a74ae'; g.fillRect(x, Y + h, 2, 1); if (hash2(Math.floor(w / 5), 9, 2) > 0.6) { g.fillStyle = '#5a4a78'; g.fillRect(x, Y - 2, 2, 2); } } }
    for (let i = 0; i < 4; i++) { const X = DR_VX - 16 + N.X - drX0(DR.b[i]); if (N.t < DR.b[i] && X > -60 && (N.s == null || N.l < DR.b[i])) this.thing(g, i, X, y0 + N.Z); }
    // the cliff
    const wx = DR_WX - (DR_END - N.X), top = N.Z - DR_TOP - 8; if (wx > -40 && N.X > 900) {
      const c = this.cliff(), W = 330, gy = Math.min(AH + 30, y0 + 12 + N.Z), ty = Math.max(-30, 116 + top); g.save(); g.beginPath(); g.rect(-40, ty, AW, gy - ty); g.clip(); const o = ((N.Z % 512) + 512) % 512; for (let y = -512 + Math.round(o); y < AH + 40; y += 512) g.drawImage(c, Math.round(wx - W + 4), y); g.restore();
      if (gy < AH + 20) { g.fillStyle = '#0e0918'; for (let x = -40; x < wx + 4; x++) g.fillRect(x, Math.round(gy - 2 + 2 * hash2(x >> 2, 4, 4)), 1, 3); }
      // two ledges, and the lip of it, sticking out where you are going to be
      for (const [i, w] of [[5, 34], [6, 40], [7, 62]]) { const Y = 116 + N.Z - drZ0(DR.b[i]); if (Y < -40 || Y > AH + 30 || N.t > DR.b[i] && i < 7) continue; const broke = N.t > DR.b[i], T2 = this.T, l = broke ? 8 : w; for (let k = 0; k < 24; k++) { const e = l * (1 - Math.pow(k / 24, 1.7)) - 5 * hash2(k >> 1, i, 5); if (e < 1) continue; g.fillStyle = k < 2 ? T2[5] : k < 5 ? T2[4] : k < 13 ? T2[2] : T2[1]; g.fillRect(Math.round(wx - 6), Math.round(Y + k), Math.round(e + 6), 1); g.fillStyle = T2[0]; g.fillRect(Math.round(wx + e), Math.round(Y + k), 1, 1); } g.fillStyle = T2[0]; g.fillRect(Math.round(wx - 6), Math.round(Y - 1), Math.round(l), 1); }
    }
  },
};
{
  const sd = Stage.draw; Stage.draw = function (g) { const a = drAct(); if (!a || !this.bg) return sd.call(this, g); const N = drNow(a, View.dispTime(a, View.F.t)); if (N.t < DR.go || N.s != null && (N.full ? N.s > 3.1 : N.s > 1)) return sd.call(this, g); DRP.draw(g, a); };
  const st0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) {
    const dr = a && a.dr && a.actor === v.u, N = dr ? drNow(a, View.dispTime(a, t)) : null; if (N) { if (N.full && v.drX != null) v.nobX = (v.nobX == null ? v.x : v.nobX) + (N.X - v.drX); v.drX = N.X; } else v.drX = null;
    st0.call(this, v, p, t, a); if (!N) { if (v.drS) { v.drS = false; v.shK = null; } return; } const o = drHim(a, View.dispTime(a, t)), q = N.t; v.drS = true; v.shK = N.Z > 30 || o.up > 60 ? 0 : 1; v.ord = { t, y: a.target.y + (N.s == null ? q > DR.hook : N.full && N.s > DR.pick && N.s < DR.sling + 0.2) ? -1 : 1 }; v.ord.y = N.s != null && N.full && N.s > 2.5 ? a.actor.y : a.target.y + v.ord.y;
    p.roll = -o.rl % 360 * -View.dirOf(v.u); p.piv = 24; if (N.s == null) { drGait(p, N, o); }
  };
  const cam0 = ART.nobody.cineCam; ART.nobody.cineCam = function (V, a, t, c) {
    if (!a.dr) return cam0.call(this, V, a, t, c); const N = drNow(a, V.dispTime(a, t)), e = N.s == null ? smooth(clamp((N.t - 2.2) / 0.8, 0, 1)) : N.full ? 1 - smooth(clamp((N.s - 2.2) / 0.85, 0, 1)) : 1 - smooth(clamp((N.s - 0.5) / 0.6, 0, 1)); if (e <= 0.001) return null; const up = smooth(clamp((N.t - 5.7) / 0.6, 0, 1)) * (N.full ? 1 - smooth(clamp(N.s / 0.8, 0, 1)) : 1) * (N.t > DR.thr + 0.1 ? 1 - smooth(clamp((N.t - DR.thr - 0.1) / 0.5, 0, 1)) : 1);
    return { x: lerp(c.x, lerp(290, 300, up), e), y: lerp(c.y, lerp(226, 184, up), e), z: lerp(c.z, lerp(1.42, 1.22, up), e) };
  };
  // (no mark on the floor for who is being hit once he has you by the collar: there is nobody else there)
  const af0 = View.drawAimFloor; View.drawAimFloor = function (q, t) { const a = drAct(); return a && this.dispTime(a, this.F.t) - a.t0 > DR.go ? undefined : af0.call(this, q, t); };
  const on0 = View.on; View.on = function (e) {
    const n0 = new Set(Fx.list), r = on0.call(this, e), a = e.act; if (!a || !a.dr) return r; if (e.type === 'land' && e.blow.i > 3 && e.blow.i < 8) Fx.list = Fx.list.filter(f => n0.has(f) || f.type !== 'dust');          // (no dust off a road that isn't there)
    const u = a.target, d = this.dirOf(a.actor), Sp = (id, at) => Sfx.play(id, at);
    if (e.type === 'act') { Fx.kind('drWind', { a, t0: a.t0 + DR.go, life: 16 }); Fx.kind('drBits', { a, t0: a.t0 + DR.go, life: 16 }); Fx.kind('drGrip', { a, t0: a.t0 + DR.hook, life: 9 }); Sp('nobCatch', DR.hook); Sp('drRoad', DR.go + 0.4); for (let t = DR.go + 0.3; t < 5.9; t += 0.115) Sp('nobStep', t); for (let t = DR_UP0 + 0.2; t < DR.b[7] - 0.1; t += 0.1) Sp('nobStep', t); Sp('nobRise', 8.4); Sp('nobCloth', 9.3); Sp('nobCloth', 10.06); Sp('drDown', DR.thr); return r; }
    if (e.type === 'nobStop') { this.shake = { t0: e.t, amp: 6, len: 0.3 }; Sp('nobLand', 0.5); for (const q of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: q, n: 7, t0: e.t + 0.5 }); return r; } if (e.type !== 'land') return r;
    const k = e.blow.def.k, i = e.blow.i, hit = !nobSafe(e.blow), o = drYou(a, e.blow.L) || { x: u.x, up: 0 }, big = k === 'wall' || k === 'lip' || k === 'down'; a.dr.bits = (a.dr.bits || []).concat({ i, k, t: e.blow.L - a.t0, x: o.x + (k === 'down' ? 0 : -12), y: u.y - o.up - 24 });
    Sp(i === 0 || i === 2 ? 'drWood' : 'nobRock'); Sp('nobKick'); if (big) { Sp('nobQuake'); Sp('nobCrumble', 0.05); }
    this.shake = { t0: e.t, amp: k === 'down' ? 16 : big ? 9 : 4, down: k === 'down', len: k === 'down' ? 0.6 : big ? 0.35 : 0.16 };
    if (k === 'down') { const x = DR_VX - 6; Fx.kind('drCrater', { a, x, y: u.y + 2, t0: e.t, life: 5 }); if (!a.nobBrk) { for (const q of [1, -1]) Fx.dust({ x: DR_LX, y: u.y, dir: q, n: 7, t0: e.t + 0.86 }); Sp('nobLand', 0.86); Sp('nobCatch', DR.pick); Sp('nobCloth', DR.pick + 0.1); Sp('drSling', DR.sling); Sp(u.down ? 'nobFlat' : 'nobSkid', DR.home); Sp('nobLand', 3.04); this.nobThud = { t: e.t + DR.home }; Fx.kind('drGrip', { a, end: true, t0: e.t + DR.pick, life: 3 }); Fx.kind('drSling', { a, u, t0: e.t + DR.sling, life: 0.95 });
      for (let i = 0; i < 4; i++) Fx.dust({ x: u.x - 16 + 5 * i, y: u.y, dir: -1, n: 5, t0: e.t + DR.home + 0.05 * i }); for (const q of [1, -1]) Fx.dust({ x: a.actor.x, y: a.actor.y, dir: q, n: 6, t0: e.t + 3.04 }); } }
    return r;
  };
}
Object.assign(FX_KINDS, {
  // the wind of it: long lines, thick where he is fast; along the road, then up and down with the cliff. And the dust you leave
  drWind(q, e, u, dt) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const T = View.dispTime(a, View.F.t), N = drNow(a, T), t = N.t; if (N.s != null && N.s > 0.5) return; const n = drNow(a, T - 0.02), vx = N.s == null ? (N.X - n.X) / 0.02 : 0, vz = (N.Z - n.Z) / 0.02, C = ['#f4f2f6', '#a8a4b8', '#5e5a72'], y0 = a.target.y;
    if (vx > 60) { const p = Math.min(1, vx / 500); for (let i = 0; i < 26 * p; i++) { const h = k => hash2(i, k, 61), L = (40 + 130 * h(1)) * p, x = ((h(2) * 900 + N.X * (1.5 + h(3))) % 900) - 160, y = 112 + 240 * h(4); for (let j = 0; j < L; j += 3) { if (hash2(Math.floor(j / 9), i, 3) < 0.2) continue; q.fillStyle = i % 7 === 3 ? nobOilC(i) : C[Math.min(2, Math.floor(j / L * 3))]; q.fillRect(Math.round(x + j), Math.round(y), 3, 1); } }
      // (the plume behind you: rounded, low, thinning as it goes)
      for (let i = 44; i >= 0; i--) { const s = i * 0.018, b = X => hash2(Math.floor((t - s) / 0.018), X, 7), x = DR_VX + 10 + drX0(t) - drX0(t - s) , r = (2.5 + 13 * Math.min(1, s * 2.2) * (0.6 + 0.6 * b(1))) * p, y = y0 - 2 - r * 0.7 - 9 * s * b(2); if (t - s < DR.go + 0.4 || x > AW + 20 || b(3) < s * 0.6) continue; q.fillStyle = s < 0.12 ? '#cfc6da' : s < 0.4 ? '#9a8eb0' : '#6a5e86'; const c0 = q.fillStyle; for (let j = -Math.round(r * 0.7); j <= r * 0.5; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j * 2))); q.fillStyle = j > r * 0.1 ? (s < 0.12 ? '#9a8eb0' : s < 0.4 ? '#6a5e86' : '#4c4068') : c0; q.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 1); } } }
    if (Math.abs(vz) > 90) { const p = Math.min(1, Math.abs(vz) / 700), s = Math.sign(vz); for (let i = 0; i < 30 * p; i++) { const h = k => hash2(i, k, 67), L = (30 + 110 * h(1)) * p, y = ((h(2) * 620 + N.Z * (1.4 + h(3))) % 620 + 620) % 620 - 130, x = t < DR.thr ? DR_WX + 14 + 420 * h(4) : 640 * h(4); for (let j = 0; j < L; j += 3) { if (hash2(Math.floor(j / 9), i, 3) < 0.2) continue; q.fillStyle = i % 7 === 3 ? nobOilC(i) : C[Math.min(2, Math.floor(j / L * 3))]; q.fillRect(Math.round(x), Math.round(y - s * j), 1, 3); } } }
    // up the cliff: the stone you are taking off it, falling away under you
    if (N.s == null && t > DR_UP0 + 0.1 && t < DR.b[7]) for (let i = 0; i < 12; i++) { const s = ((t * 2.4 + hash2(i, 1, 4)) % 1) * 0.42, v = 30 + 90 * hash2(i, 2, 4); nobRock(q, DR_WX + 4 + v * s, 188 + (DR_UP * 0.55 + 260 * s) * s, Math.floor(t * 12 + i) & 3, i % 3 ? 1 : 0); }
  },
  // his forearm and his fist, over your collar: he really has hold of it
  drGrip(q, e) {
    const a = e.a; if (View.F.act !== a || a.done && !e.end) { e.life = 0; return; } const t = View.dispTime(a, View.F.t) - a.t0, z = e.end ? t - (a.lastL - a.t0) : 0; if (e.end ? z < DR.pick + 0.06 || z > DR.sling : t < DR.hook + 0.1 || t > DR.thr) return; const h = drHand(a, t, e.end), E = h.el, n = Math.max(1, Math.ceil(Math.hypot(h.x - E.x, h.y - E.y))), dot = (x, y, r, c) => { q.fillStyle = c; for (let j = -r; j <= r; j++) { const w = r - (Math.abs(j) === r ? 1 : 0); q.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } };
    for (const [w, c] of [[2, '#08080d'], [1, '#272836']]) for (let i = Math.round(n * 0.25); i <= n - 2; i++) dot(lerp(E.x, h.x, i / n), lerp(E.y, h.y, i / n), w, c); for (let i = Math.round(n * 0.3); i <= n - 3; i++) { q.fillStyle = '#4a4868'; q.fillRect(Math.round(lerp(E.x, h.x, i / n)) - 1, Math.round(lerp(E.y, h.y, i / n)) - 1, 1, 1); } const C = { o: '#2a1820', d: '#5a3a38', m: '#a8786a', l: '#dcae94' }; ['.ooo.', 'ollmo', 'omdmo', '.ooo.'].forEach((w, j) => { for (let i = 0; i < 5; i++) if (w[i] !== '.') { q.fillStyle = C[w[i]]; q.fillRect(Math.round(h.x) - 2 + i, Math.round(h.y) - 2 + j, 1, 1); } });
  },
  // slung: the wind torn after you, all the way home
  drSling(q, e, u) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const T = View.dispTime(a, View.F.t), C = ['#f4f2f6', '#a8a4b8', '#5e5a72'], N = drNow(a, T); for (let i = 1; i < 34; i++) { const z = T - i * 0.011, n = drNow(a, z); if (n.s == null || n.s < DR.sling + 0.02 || n.s > DR.home) continue; const o = drYou(a, z); if (!o) continue; for (let j = -2; j <= 2; j++) { if (hash2(i >> 1, j + 5, 8) < 0.25 + i / 48) continue; const y = e.u.y - o.up - 24 + j * 6 + 2 * Math.sin(i * 0.4 + j); q.fillStyle = j === 2 ? nobOilC(i >> 3) : C[Math.min(2, Math.floor(i / 12))]; q.fillRect(Math.round(o.x - (n.X - N.X)) - 2, Math.round(y), 4, 1); } } },
  // what is left of each thing he put you through. It stays where it was on the road, so it goes by with it
  drBits(q, e) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const T = View.dispTime(a, View.F.t), N = drNow(a, T); for (const b of a.dr.bits || []) { const s = N.t - b.t, big = b.i >= 4, D = big ? 1.1 : 0.75; if (s < 0 || s > D) continue; const X = b.x + (N.X - drX0(b.t)), Y = b.y + (N.Z - drZ0(b.t)), wood = b.i === 0 || b.i === 2, n = big ? 20 : 13;
      if (s < 0.1) { const r = (big ? 34 : 20) * easeOut(s / 0.1); for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + b.i, l = r * (0.5 + 0.6 * hash2(i, b.i, 3)); for (let j = r * 0.25; j < l; j++) { q.fillStyle = j > l * 0.6 ? '#d8d4e0' : '#ffffff'; q.fillRect(Math.round(X + Math.cos(an) * j), Math.round(Y + Math.sin(an) * j), 1, i % 3 ? 1 : 2); } } }
      for (let i = 0; i < n; i++) { const h = k => hash2(i, k, b.i + 40), vx = b.k === 'ledge' || b.k === 'wall' || b.k === 'lip' ? 30 + 190 * h(1) : (h(1) - 0.5) * 300 - 50, vy = -40 - 190 * h(2), x = X + vx * s, y = Y + vy * s + 330 * s * s; if (b.i < 4 && y > a.target.y + 4) continue; if (wood) { const an = h(3) * TAU + s * (6 + 14 * h(4)), l = 4 + 7 * h(5), c = Math.cos(an), z = Math.sin(an); for (let j = -l; j <= l; j++) { q.fillStyle = DRP.W.o; q.fillRect(Math.round(x + c * j), Math.round(y + z * j), 2, 3); } for (let j = -l + 1; j < l; j++) { q.fillStyle = h(6) > 0.5 ? DRP.W.l : DRP.W.h; q.fillRect(Math.round(x + c * j), Math.round(y + z * j), 1, 1); } } else { nobRock(q, x, y, Math.floor(s * 12 + i) & 3, i % 3 === 0 ? 0 : 1); if (big && i % 4 === 0) nobRock(q, x + 4, y + 3, i & 3, 0); } } }
  },
  // where you came down. It belongs to the road, so it slides away as the two of you walk back
  drCrater(q, e, u, dt) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const N = drNow(a, View.dispTime(a, View.F.t)), X = e.x + N.X - DR_END, g = easeOut(clamp(dt / 0.12, 0, 1)); if (X < -180) return; if (!e.c) e.c = { n: 11, seed: 6, r: 150 }; Object.assign(e.c, { x: X, y: e.y }); FX_KINDS.nobCrack(q, e.c, 0, dt);
    for (let j = -13; j <= 13; j++) { const w = Math.round(46 * g * Math.sqrt(1 - (j / 14) ** 2) * (0.88 + 0.16 * hash2(j, 1, 5))); q.fillStyle = j < -8 ? '#0a0612' : j < 3 ? '#130c20' : '#1e1530'; q.fillRect(Math.round(X - w), Math.round(e.y + j * 0.8), w * 2, 1); q.fillStyle = '#8a74ae'; if (j > 4) { q.fillRect(Math.round(X - w), Math.round(e.y + j * 0.8), 3, 1); q.fillRect(Math.round(X + w - 3), Math.round(e.y + j * 0.8), 3, 1); } }
    // a column of the road goes up, and comes down again
    if (dt < 1.5) { for (let i = 0; i < 30; i++) { const h = k => hash2(i, k, 83), s = dt, x = X + (h(1) - 0.5) * 70 + (h(2) - 0.5) * 190 * s, y = e.y - (120 + 260 * h(3)) * s + 380 * s * s; if (y > e.y + 6 * h(4)) continue; nobRock(q, x, y, Math.floor(s * 11 + i) & 3, i % 3 ? 1 : 0); }
      for (let i = 0; i < 17; i++) { const s = dt - 0.012 * Math.abs(i - 8), H = 190 * (1 - Math.abs(i - 8) / 10), k = s / 0.8; if (s < 0 || k > 1) continue; const t1 = H * easeOut(clamp(s / 0.2, 0, 1)), b = H * smooth(clamp((s - 0.14) / 0.6, 0, 1)); for (let y = b; y < t1; y++) { if (hash2(Math.floor(y / 9), i, 4) < 0.15 + 0.6 * k) continue; q.fillStyle = y > t1 * 0.75 ? '#f4f2f6' : y > t1 * 0.4 ? '#c8bcd6' : '#8a7ea4'; q.fillRect(Math.round(X + (i - 8) * 5 + 2 * Math.sin(y * 0.1 + i)), Math.round(e.y - y), i % 2 ? 2 : 4, 1); } } }
  },
});
// (his ring stays back where you were standing, so it goes by too, and is there again when you get back)
{ const r0 = FX_KINDS.nobRing; FX_KINDS.nobRing = function (q, e, u, dt) { const a = drAct(); if (!a) return r0.call(this, q, e, u, dt); const N = drNow(a, View.dispTime(a, View.F.t)), x = N.s != null && N.k > 0 && N.X >= DR_LAP ? N.X - DR_LAP : N.X; if (x > 700 || N.Z > 250) return; q.save(); q.translate(Math.round(x), Math.round(N.Z)); r0.call(this, q, e, u, dt); q.restore(); }; }
for (const k of ['drCrater', 'drWind']) FX_FLOOR.add(k);
Object.assign(SOUNDS, {
  drRoad(S, t) { S.burst(t, { dur: 3.1, f: 500, f1: 900, type: 'lowpass', gain: 0.22 }); S.swish(t, { dur: 3.1, f0: 300, fp: 1500, f1: 1300, q: 0.7, gain: 0.16, peak: 0.6 }); },
  drWood(S, t) { S.burst(t, { dur: 0.06, f: 1300, q: 2, gain: 0.35 }); S.thump(t, { f0: 210, f1: 90, dur: 0.12, gain: 0.35 }); for (let i = 0; i < 4; i++) S.burst(t + 0.04 + i * 0.04, { dur: 0.03, f: 1700 - 200 * i, q: 3, gain: 0.12 }); },
  drSling(S, t) { S.swish(t - 0.06, { dur: 0.75, f0: 500, fp: 2600, f1: 700, q: 0.8, gain: 0.24, peak: 0.2, pan: -0.3 }); S.thump(t, { f0: 150, f1: 60, dur: 0.16, gain: 0.3 }); },
  drDown(S, t) { S.swish(t, { dur: 0.86, f0: 400, fp: 3400, f1: 1200, q: 0.9, gain: 0.26, peak: 0.95 }); S.tone(t, 0.85, { type: 'sine', f0: 520, f1: 90, gain: 0.07, attack: 0.1 }); },
});
