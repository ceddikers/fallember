'use strict';
// THE EEL-NETTER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: netter-moves.js; body: netter.js).
//
// Brown water and lead. A net that is really a net: it opens, tips over them, and draws up into the rope that ties them. The
// rope stays on the stage for as long as they're tied: slack when nothing is happening, tight and shedding water when a blow
// pulls on it. Mud keeps the mark of every stab. And one eel, long and black, that swims on dry land.

const NT_MUD = ['#120c08', '#38281a', '#6e5233', '#b39768', '#eaddb0'], NT_WET = ['#1c3a44', '#3a6a76', '#78b0b4', '#d0f0ec'], NT_ROPE = ['#1a140c', '#5f4f30', '#a48c58', '#ecdcaa'];
const NT_CORK = ['#3a1a06', '#b4560f', '#f08a2a', '#ffc676'], NT_LEADC = ['#101218', '#3f4554', '#7b8496', '#c8d2de'], NT_EELC = ['#04070a', '#13222a', '#2b4a52', '#84b8b2'];

// ---------------------------------------------------------------- small parts
const ntDot = (q, x, y, r, T) => {
  const X = Math.round(x), Y = Math.round(y), d = (c, o, w) => { q.fillStyle = c; for (let j = -w; j <= w; j++) { const k = Math.round(Math.sqrt(Math.max(0, w * w + w * 0.6 - j * j))); q.fillRect(X - k + o, Y + j + o, k * 2 + 1, 1); } };
  q.globalAlpha = 1; d(T[0], 0, r + 1); d(T[1], 0, r); if (r > 0) { d(T[2], 0, Math.max(0, r - 1)); q.fillStyle = T[3]; q.fillRect(X - Math.ceil(r / 2), Y - Math.ceil(r / 2), 1, 1); }
};
// a rope through points P [x, y]: a dark line round it, and the twist showing along it
function ntCord(q, P, a = 1) {
  for (let i = 1; i < P.length; i++) A1FX.ln(q, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], NT_ROPE[0], a, 3);
  let s = 0;
  for (let i = 1; i < P.length; i++) {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let j = 0; j < n; j++, s++) { const x = lerp(x0, x1, j / n), y = lerp(y0, y1, j / n), k = s % 4; A1FX.px(q, x, y, NT_ROPE[k === 0 ? 1 : k === 3 ? 2 : 3], a); if (k === 1) A1FX.px(q, x, y + 1, NT_ROPE[1], a); }
  }
}
const ntHang = (A, B, sag, n = 14, sh = 0) => { const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([lerp(A.x, B.x, u), lerp(A.y, B.y, u) + sag * 4 * u * (1 - u) + (sh ? Math.sin(u * Math.PI * 3 + sh) * 1.4 * Math.sin(u * Math.PI) : 0)]); } return P; };
// the rope round somebody: two turns at the waist and a cork
function ntTurns(q, v) {
  const x = v.x, y = v.y + (v.lift || 0) - 14;
  for (const [dy, w] of [[2, 7], [-1, 7]]) { const P = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; P.push([x - Math.cos(a) * w, y + dy + Math.sin(a) * 2.4]); } ntCord(q, P); }
  ntDot(q, x - 5, y + 4, 2, NT_CORK); return { x, y: y + 2 };
}
// mud and water thrown up: strands of it, torn off the floor and leaning outward, each falling back as a drop; brown at the root,
// the water lit at the tips. o: n, w (half its width), h (how high), dir
FX_KINDS.ntSplash = (q, e, u, dt) => {
  const w = e.w || 14, h = e.h || 26, G = 520, N = Math.round((e.n || 12) * 2.6);
  for (let i = 0; i < N; i++) {
    const H = j => hash2(i, j, e.seed), s = (i + 0.5 + (H(0) - 0.5) * 0.9) / N * 2 - 1, mid = 1 - 0.75 * s * s, top = h * mid * (0.45 + 0.75 * H(2)), vy = Math.sqrt(2 * G * top), vx = s * w * (1.4 + 1.6 * H(1)) + (e.dir || 0) * 34 * H(3), x0 = e.x + s * w * 0.62, y0 = e.y + Math.sqrt(Math.max(0, 1 - s * s)) * 3 * (H(4) < 0.5 ? -1 : 1), d0 = dt - 0.05 * H(5); if (d0 < 0) continue;
    const at = d => [x0 + vx * d, Math.min(y0, y0 - vy * d + G * d * d / 2)], T = 2 * vy / G; if (d0 > T + 0.16) continue;
    if (d0 > T) { const X = x0 + vx * T, r = 1 + 12 * (d0 - T); A1FX.ln(q, X - r, y0, X + r, y0, NT_WET[H(6) < 0.5 ? 1 : 2], 1 - (d0 - T) / 0.16); continue; }
    const big = H(7) < 0.4, len = (big ? 0.075 : 0.045) * (1 - 0.6 * d0 / T), P = [at(d0), at(Math.max(0, d0 - len * 0.5)), at(Math.max(0, d0 - len))], wet = H(8) < 0.45;
    A1FX.ln(q, P[2][0], P[2][1], P[1][0], P[1][1], NT_MUD[big ? 1 : 0], 1, big ? 3 : 2); A1FX.ln(q, P[1][0], P[1][1], P[0][0], P[0][1], wet ? NT_WET[0] : NT_MUD[1], 1, big ? 3 : 2);
    A1FX.ln(q, P[1][0], P[1][1], P[0][0], P[0][1], wet ? NT_WET[2] : NT_MUD[2], 1, 1); A1FX.px(q, P[0][0], P[0][1], wet ? NT_WET[3] : NT_MUD[3]); if (big) A1FX.px(q, P[0][0] + 1, P[0][1], wet ? NT_WET[2] : NT_MUD[2]);
  }
  // (the lip it leaves on the floor, broken and spreading)
  const k = clamp(dt / 0.35, 0, 1); if (k < 1) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = w * lerp(0.5, 1.25, easeOut(k)); if (hash2(i, 9, e.seed) < k * 0.9) continue; const X = e.x + Math.cos(a) * r, Y = e.y + Math.sin(a) * r * 0.28; A1FX.ln(q, X - 1, Y, X + 1, Y, Math.sin(a) < 0 ? NT_MUD[1] : NT_WET[2], 1 - k * 0.5); A1FX.ln(q, X - 1, Y + 1, X + 1, Y + 1, NT_MUD[0], 1 - k); }
};
// drops shaken off
FX_KINDS.ntDrops = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const H = j => hash2(i, j, e.seed), f = A1FX.fly(e.x + (H(1) - 0.5) * 12, e.y + (H(2) - 0.5) * 16, (e.dir || 0) * e.sp * H(3) + (H(4) - 0.5) * e.sp, 30 + 70 * H(5), 380, dt, e.fy + (H(6) - 0.4) * 8); if (f.landed > 0.25) continue;
    if (f.landed) A1FX.ln(q, f.x - 2 - 8 * f.landed, f.y, f.x + 2 + 8 * f.landed, f.y, NT_WET[2], 1 - f.landed * 4);
    else { A1FX.px(q, f.x, f.y, NT_WET[3]); A1FX.px(q, f.x, f.y - 1, NT_WET[2]); if (H(7) < 0.5) A1FX.px(q, f.x, f.y - 2, NT_WET[1]); }
  }
};
// rings running out over the wet floor, one inside the other
FX_KINDS.ntRings = (q, e, u, dt) => {
  for (let i = 0; i < (e.k || 3); i++) {
    const s = dt - i * 0.1; if (s < 0) continue; const v = s / (e.life - i * 0.1), r = lerp(3, e.r * (1 - i * 0.2), easeOut(clamp(v, 0, 1))), n = Math.ceil(r * 5);
    for (let j = 0; j < n; j++) { const a = j / n * TAU, sn = Math.sin(a); if (hash2(j >> 1, i, e.seed || 3) < v * 1.15 - 0.2) continue; const x = e.x + Math.cos(a) * r, y = e.y + sn * r * 0.3; A1FX.px(q, x, y, sn < 0 ? NT_WET[1] : NT_WET[v < 0.4 ? 3 : 2]); if (v < 0.4) A1FX.px(q, x, y + 1, NT_MUD[1]); }
  }
};
// the mark the spear leaves: a hole full of water with a lip of mud, and it stays a while
FX_KINDS.ntHole = (q, e, u, dt) => {
  const k = easeOut(clamp(dt / 0.08, 0, 1)), a = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25, rx = Math.max(1, (e.r || 9) * k), ry = Math.max(1, rx * 0.34);
  for (let y = -Math.ceil(ry) - 1; y <= ry + 1; y++) for (let x = -Math.ceil(rx) - 2; x <= rx + 2; x++) {
    const d = Math.hypot(x / rx, y / ry), n = hash2(x, y, e.seed) * 0.25;
    if (d < 0.78) A1FX.px(q, e.x + x, e.y + y, y < 0 ? NT_MUD[0] : (x + 60 + Math.floor(dt * 6)) % 5 ? NT_WET[0] : NT_WET[1], a);
    else if (d < 1.12 + n) A1FX.px(q, e.x + x, e.y + y, y < 0 ? NT_MUD[1] : hash2(x, y, 7) < 0.3 ? NT_MUD[3] : NT_MUD[2], a);
    else if (d < 1.45 + n && y > 0) A1FX.px(q, e.x + x, e.y + y, NT_MUD[1], a * 0.8);
  }
};
// something dragged over wet ground: a smear from where it was to where it is (e.at() -> { x, y })
FX_KINDS.ntWake = (q, e, u, dt) => {
  const L = e.L || (e.L = []), p = dt < e.run ? e.at() : null; if (p && (!L.length || Math.abs(p.x - L[L.length - 1].x) > 2)) L.push({ x: p.x, y: p.y, s: dt });
  L.forEach((o, i) => {
    const g = dt - o.s, a = 1 - clamp((g - 0.9) / 0.7, 0, 1); if (a <= 0 || g < 0) return;
    for (const s of [-1, 1]) { const Y = o.y + s * (e.w || 3) + (hash2(i, s + 2, 4) - 0.5); A1FX.ln(q, o.x - 1, Y, o.x + 2, Y, NT_MUD[s < 0 ? 1 : 3], a); }
    A1FX.ln(q, o.x - 1, o.y, o.x + 2, o.y, i % 3 ? NT_MUD[0] : NT_WET[1], a * 0.9);
  });
  if (p && L.length > 1) for (let i = 0; i < 4; i++) { const b = (dt * 9 + i * 0.25) % 1, d = Math.sign(p.x - L[L.length - 2].x) || 1, h = 0.5 + i * 0.2; A1FX.ln(q, p.x + d * (4 + 9 * b), p.y - 7 * Math.sin(Math.PI * b) * h, p.x + d * (3 + 8 * b), p.y - 5 * Math.sin(Math.PI * b) * h, NT_MUD[i % 2 ? 3 : 2]); }
};
// the spear's five teeth, each drawing its own line through the air: P [[x, y, angle], ...] oldest first
FX_KINDS.ntTines = (q, e, u) => {
  const n = e.P.length, from = Math.floor(n * clamp(u * 1.3 - 0.2, 0, 1)); if (n - from < 2) return;
  for (let s = -2; s <= 2; s++) {
    const at = i => { const [x, y, a] = e.P[i], A = a * D2R; return [x - Math.sin(A) * s * 4.2 - Math.cos(A) * Math.abs(s), y + Math.cos(A) * s * 4.2 - Math.sin(A) * Math.abs(s)]; };
    for (let i = from + 1; i < n; i++) { const k = (i - from) / (n - from), [x0, y0] = at(i - 1), [x1, y1] = at(i); A1FX.ln(q, x0, y0, x1, y1, '#101c20', k * 0.9, k > 0.5 ? 3 : 2); A1FX.ln(q, x0, y0, x1, y1, k > 0.75 ? '#f4fbf6' : k > 0.4 ? '#a8bac2' : '#566570', 0.3 + 0.7 * k, 1); }
  }
};
// five flat teeth, printed where they struck: short bars side by side, thrown open
FX_KINDS.ntFan = (q, e, u, dt) => {
  const k = easeOut(clamp(dt / 0.07, 0, 1)), a = u < 0.5 ? 1 : 1 - (u - 0.5) * 2;
  for (let s = -2; s <= 2; s++) { const an = e.an + s * 17, r = 4 + 9 * u, L = (21 - 3 * Math.abs(s)) * k * (1 - 0.35 * u); A1FX.shard(q, e.x + Math.cos(an * D2R) * r, e.y + Math.sin(an * D2R) * r, an, L, 4.6 * (1 - u * 0.6), ['#0c1216', '#566570', '#c8d8dc', '#ffffff'], a); }
};

// ---------------------------------------------------------------- the net in the air, over them, and drawn up into the rope
// the mesh of a round net: centre C, radii rx ry, tipped by k (one side lower), turned by sp
function ntDisc(q, C, rx, ry, k, sp) {
  const X0 = Math.ceil(rx * 1.12), tw = ry < 4 ? 0.3 : 0.13, RY = Math.max(1, ry), wob = a => 1 + 0.07 * Math.sin(a * 3 + 1 + sp) + 0.05 * Math.sin(a * 5 - sp);
  if (rx > 4) for (let y = -Math.ceil(RY * 1.15); y <= Math.ceil(RY * 1.15); y++) for (let x = -X0; x <= X0; x++) {
    const X = x / rx, Y = y / RY, a = Math.atan2(Y, X), r = Math.hypot(X, Y) / wob(a); if (r > 1) continue;
    const g = Math.pow(r, 0.72) * 5.6, b = a + sp + r * 0.25, U = Math.cos(b) * g, V = Math.sin(b) * g, m = v => Math.abs(v - Math.round(v)), p1 = m((U + V) * 0.72), p2 = m((U - V) * 0.72), w = tw + 0.03 * Math.abs(Y); if (p1 > w && p2 > w) continue;
    A1FX.px(q, C.x + x, C.y + y + x * k, p1 <= w && p2 <= w ? '#ece0b0' : Y < -0.15 ? '#6a6040' : p1 <= w ? '#b0a474' : '#857a52');
  }
  const E = a => [C.x + Math.cos(a) * rx * wob(a), C.y + Math.sin(a) * RY * wob(a) + Math.cos(a) * rx * wob(a) * k], R = []; for (let i = 0; i <= 40; i++) R.push(E(i / 40 * TAU)); ntCord(q, R);
  return E;
}
const ntWaist = v => ({ x: v.x, y: v.y + (v.lift || 0) - 12 });
// e: x y (the hand), A B (views; B null: a stone), T0 the release, L0 L1 the landings, T2 drawn tight
FX_KINDS.ntNet = (q, e, u, dt, t) => {
  const A = e.A, B = e.B, pa = { x: A.x, y: A.y }, pb = B ? { x: B.x, y: B.y } : e.stone, mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2, half = Math.abs(pa.x - pb.x) / 2, R = half + 25, side = Math.sign(pa.x - pb.x) || 1;
  const fly = clamp((t - e.T0) / (e.L0 - e.T0), 0, 1), dn = smooth(clamp((t - e.L0) / (e.L1 - e.L0), 0, 1)), tight = smooth(clamp((t - e.L1 - 0.06) / (e.T2 - e.L1 - 0.06), 0, 1)); if (tight >= 1) return;
  const open = easeOut(clamp(fly * 1.5, 0, 1)), kx = easeOut(fly) * 0.75 + fly * 0.25, x = lerp(e.x, mx, kx), tilt = side * 0.42 * smooth(clamp((fly - 0.55) / 0.45, 0, 1)) * (1 - dn);
  let y = lerp(e.y, my - 30, fly) - 46 * 4 * fly * (1 - fly) * 0.55, rx = lerp(5, R, open), ry = lerp(3, R * 0.42, open);
  if (t > e.L0) { y = lerp(my - 30, my - 12, dn); rx = lerp(R, half + 3, tight); ry = lerp(R * 0.42, 1, tight); }
  if (e.v && t > e.T0 + 0.05) { const h = ntHandNow(e.v), d = Math.sign(h.x - x) || 1; ntCord(q, ntHang(h, { x: x + d * rx * 0.97, y: y + d * rx * tilt }, 10 * (1 - fly) + 3 + 5 * Math.sin(Math.PI * dn), 16)); }          // (the cord she works it by)
  const E = ntDisc(q, { x, y }, rx, ry, tilt, (t - e.T0) * 5 * (1 - dn * 0.9)), n = 18;
  for (let i = 0; i < n; i++) { const a = i / n * TAU + (t - e.T0) * 1.2, [X, Y] = E(a); if (i % 2) ntDot(q, X, Y, 2, NT_CORK); else { const l = lerp(6, 3, tight); A1FX.ln(q, X, Y, X + 1, Y + l, NT_ROPE[1]); ntDot(q, X + 1, Y + l, 1, NT_LEADC); } }
  if (fly < 1) for (let i = 0; i < 14; i++) { const h = j => hash2(i, j, 5 + Math.floor(t * 12)), [X, Y] = E(h(1) * TAU); A1FX.px(q, X - 3 * h(2), Y + 3 + 9 * h(3), NT_WET[h(4) < 0.5 ? 3 : 2]); }
};
// the leads coming down round somebody, one after another, all the way round
FX_KINDS.ntLeads = (q, e, u, dt) => {
  for (let i = 0; i < 9; i++) { const s = dt - i * 0.014, a = i / 9 * TAU + 0.5, x = e.x + Math.cos(a) * 21, y = e.y + Math.sin(a) * 6.5; if (s < 0 || s > 0.34) continue; const k = s / 0.34, h = 12 * Math.sin(Math.PI * Math.sqrt(k)); for (const d of [-1, 0, 1]) A1FX.shard(q, x + d * 2, y, -90 + d * (24 + 20 * k), h * (d ? 0.75 : 1.1), 2.4, [NT_MUD[0], d ? NT_MUD[1] : NT_WET[1], d ? NT_MUD[2] : NT_WET[2], NT_WET[3]], 1 - k * 0.5); }
};
// the net taken in again: a wet heap of it sliding home over the floor
FX_KINDS.ntHeap = (q, e, u, dt, t) => {
  const k = smooth(u), h = ntHandNow(e.v), x = lerp(e.x, h.x, k), y = lerp(e.y, h.y + 10, clamp(k * 2.4 - 1.4, 0, 1)), r = lerp(13, 8, k);
  for (let j = -6; j <= 2; j++) {
    const w = Math.round(r * Math.sqrt(Math.max(0, 1 - Math.pow((j + 2) / 5, 2))) * (1 + 0.1 * Math.sin(j + t * 14))); if (w < 1) continue;
    q.globalAlpha = 1; q.fillStyle = '#0c1210'; q.fillRect(Math.round(x) - w - 1, Math.round(y) + j, w * 2 + 2, 1);
    for (let i = -w; i <= w; i++) { const a = ((i + j + 60) % 4) === 0, b = ((i - j + 60) % 4) === 0; if (a || b) A1FX.px(q, x + i, y + j, a && b ? '#ece0b0' : a ? '#857a52' : '#5c5436'); }
  }
  for (let i = 0; i < 5; i++) ntDot(q, x - r + i * r * 0.5, y + 1 - (i % 2) * 5 + Math.sin(t * 20 + i), i % 2 ? 2 : 1, i % 2 ? NT_CORK : NT_LEADC);
  ntCord(q, ntHang({ x: x + (e.v.flip ? 6 : -6), y: y - 3 }, h, 5 * (1 - k), 8));
};

// ---------------------------------------------------------------- the rope
const ntHandNow = v => { const p = v.p, G = p && ntRig(p), s = v.flip ? -1 : 1; return G ? { x: v.x + s * G.handL.x, y: v.y + (v.lift || 0) + G.handL.y } : { x: v.x, y: v.y - 24 }; };
FX_KINDS.ntRope = (q, e, u, dt, t) => {
  const v = e.v, U = v.u, F = View.F, R = F && ntTied(F, U); if (!R || View.vis.indexOf(v) < 0 || t < (v.ntRopeT || 0)) { e.ten = 0; e.sx = null; return; }
  const A = View.of(R.a), B = R.b && View.of(R.b); if (!A || (R.b && !B)) return;
  const dtS = clamp(t - (e.lt == null ? t : e.lt), 0, 0.1); e.lt = t;
  const p = v.p || {}, act = F.act && F.act.actor === U && F.act.id === 'ntHaul' ? F.act : null, hold = act ? clamp((p.hip || 0) * 1.6, 0, 1) : 0, grab = act ? smooth(clamp((t - act.t0 - 0.94) / 0.3, 0, 1)) * (act.done && t > act.lastL ? 0 : 1) : 0;
  const yk = t - (v.ntYankT || -9), jerk = yk >= 0 && yk < 0.5 ? 1 - yk / 0.5 : 0, want = Math.max(hold, jerk); e.ten = (e.ten || 0) + (want - (e.ten || 0)) * (1 - Math.exp(-dtS * 14));
  const a = ntTurns(q, A); let Pb;
  if (R.b) Pb = ntTurns(q, B);
  else {          // (alone: the other end is a net stone, dragged along behind him)
    if (e.sx == null) e.sx = A.u.x - View.dirOf(A.u) * 30; const far = A.x - e.sx; if (Math.abs(far) > 34) e.sx = A.x - Math.sign(far) * 34;
    const X = Math.round(e.sx), Y = Math.round(A.y + 5);
    for (let j = -9; j <= 2; j++) { const w = Math.round(9 * Math.sqrt(Math.max(0, 1 - Math.pow((j + 3) / 6.2, 2)))); q.globalAlpha = 1; q.fillStyle = NT_LEADC[0]; q.fillRect(X - w - 1, Y + j, w * 2 + 2, 1); if (w > 0) { q.fillStyle = NT_LEADC[j < -5 ? 2 : j < 0 ? 1 : 0]; q.fillRect(X - w, Y + j, w * 2, 1); if (j < -3) { q.fillStyle = NT_LEADC[3]; q.fillRect(X - w + 1, Y + j, Math.max(1, w - 4), 1); } } }
    Pb = { x: X, y: Y - 9 }; ntCord(q, [[X - 4, Y - 6], [X, Y - 9], [X + 4, Y - 6]]);
  }
  const sag = lerp(11 + 1.2 * Math.sin(t * 1.6), 0, e.ten), sh = jerk || (hold && Math.sin(t * 3) > 0.6) ? t * 70 : 0, mx = (a.x + Pb.x) / 2, my = (a.y + Pb.y) / 2 + sag;
  if (grab > 0) {
    // hauled on: the middle of it comes up off the floor and goes away to her, round her hips and into her hand
    const G = ntRig(p), s = v.flip ? -1 : 1, H = { x: v.x + s * (G.hips.x + 4), y: v.y + (v.lift || 0) + G.hips.y }, hd = ntHandNow(v), end = hold > 0.3 ? H : hd, f = (0.28 + 0.3 * e.ten) * grab, K = { x: lerp(mx, end.x, f), y: lerp(my, end.y, f) };
    ntCord(q, ntHang(a, K, sag * 0.4, 10, sh)); ntCord(q, ntHang(Pb, K, sag * 0.4, 10, sh + 2)); ntCord(q, ntHang(K, end, sag * 0.7, 10, sh + 1)); ntDot(q, K.x, K.y, 2, NT_ROPE);
    if (hold > 0.3) { const W = []; for (let i = 0; i <= 8; i++) { const an = Math.PI * i / 8; W.push([H.x - s * 4 - Math.cos(an) * 7, H.y + Math.sin(an) * 2.6]); } ntCord(q, W); ntCord(q, ntHang({ x: H.x - s * 2, y: H.y + 1 }, hd, 3, 6)); }
  } else ntCord(q, ntHang(a, Pb, sag, 16, sh));
  // (tight, it sheds water all along itself)
  if (e.ten > 0.45) for (let i = 0; i < 9; i++) { const ph = t * 2.6 + hash2(i, 1, 8), c = ph % 1, k = hash2(i, Math.floor(ph), 5), x = lerp(a.x, Pb.x, k), y = lerp(a.y, Pb.y, k) + 30 * c * c; if (y < Math.max(A.y, (B || A).y) + 2) { A1FX.px(q, x, y + 2, NT_WET[3], 1 - c * 0.4); A1FX.px(q, x, y + 1, NT_WET[2], 1 - c * 0.5); } }
};
// the rope cut: its two ends fly back, curl and drop, and the strands burst where the blade went through
FX_KINDS.ntSnap = (q, e, u, dt) => {
  const C = e.C, k = easeOut(clamp(dt / 0.16, 0, 1)), dr = clamp((dt - 0.14) / 0.34, 0, 1), a = 1 - clamp((u - 0.75) / 0.25, 0, 1);
  for (const [E0, s, v] of [[e.A, 1, e.va], [e.B, -1, e.vb]]) {          // (each end goes wherever its fighter goes)
    const E = v ? ntWaist(v) : E0, L = Math.min(60, Math.hypot(C.x - E0.x, C.y - E0.y)) * (1 - 0.35 * k), an0 = Math.atan2(C.y - E0.y, C.x - E0.x), P = [[E.x, E.y]]; let x = E.x, y = E.y;
    for (let i = 1; i <= 12; i++) { const f = i / 12, an = an0 + s * Math.sin(f * 3.4 + dt * 22) * 1.5 * f * k * (1 - dr); x += Math.cos(an) * L / 12 * (1 - 0.55 * dr); y = Math.min((v ? v.u.y : e.fy) + 2, y + lerp(Math.sin(an), 1, dr * dr) * L / 12); P.push([x, y]); }
    ntCord(q, P, a);
  }
  if (dt < 0.4) for (let i = 0; i < 12; i++) { const h = j => hash2(i, j, 6), an = h(1) * 360, d = (10 + 26 * h(2)) * easeOut(clamp(dt / 0.3, 0, 1)); A1FX.shard(q, C.x + Math.cos(an * D2R) * d, C.y + Math.sin(an * D2R) * d * 0.7 + 60 * dt * dt, an + 200 * dt, 5 + 4 * h(3), 2, [null, NT_ROPE[1], NT_ROPE[2], NT_ROPE[3]], 1 - dt / 0.4); }
  if (dt < 0.2) { const g = dt / 0.2, l = 30 * (1 - g * 0.5); A1FX.shard(q, C.x - l * 0.55, C.y + l * 0.75, -54, l * 1.9, 5 * (1 - g), ['#5a4420', '#ffd98a', '#fff6d8', '#ffffff'], 1); }
};

// ---------------------------------------------------------------- the eel
// where its head is at fight time t: hops between the places in W [[t, x, y, how high the hop that ends there goes], ...]
function ntEelAt(W, t) {
  if (t <= W[0][0]) return { x: W[0][1], y: W[0][2], up: 1 };
  for (let i = 1; i < W.length; i++) if (t <= W[i][0]) { const [a, x0, y0] = W[i - 1], [b, x1, y1, h] = W[i], k = (t - a) / Math.max(1e-3, b - a); return { x: lerp(x0, x1, k), y: lerp(y0, y1, k) - h * 4 * k * (1 - k) }; }
  const L = W[W.length - 1]; return { x: L[1], y: L[2] };
}
FX_KINDS.ntEel = (q, e, u, dt, t) => {
  const E = e.k || e, W = E.W, end = W[W.length - 1][0]; if (t < W[0][0] || t > end + 0.1) return;
  if (E.coil && t > E.coil.t0 && t < E.coil.t1) {          // (round their leg: three turns, pulling tight)
    const c = E.coil, v = c.v, g = clamp((t - c.t0) / 0.12, 0, 1), x = v.x + 1, y = v.y + (v.lift || 0) - 4, a = t * 9;
    for (let j = 0; j < 2; j++) { const Q = []; for (let i = 0; i <= 9; i++) { const b = Math.PI * i / 9, R = 8.5 - 3 * g - j; Q.push({ x: x - Math.cos(b) * R, y: y - j * 5 + Math.sin(b) * 3 - 3 * Math.cos(b) }); } ntEelBody(q, Q, 1.6); }
    ntEelBody(q, [9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(i => ({ x: x - c.dir * (5 + i * 2.1), y: y - 1 - i * 0.5 - 5 * Math.sin(i * 0.42) + Math.sin(a * 2.2 + i * 0.7) * 0.32 * i })), 1.8, true); return;
  }
  const P = [];
  for (let i = 0; i < 15; i++) { const s = t - i * 0.0155; if (s < W[0][0]) break; const o = ntEelAt(W, s), o2 = ntEelAt(W, s - 0.008), dx = o.x - o2.x, dy = o.y - o2.y, L = Math.hypot(dx, dy) || 1, w = Math.sin(t * 30 - i * 0.62) * 3.6 * Math.min(1, 0.3 + i / 6); P.push({ x: o.x - dy / L * w, y: o.y + dx / L * w - 2 }); }
  for (let n = 0; n < 5; n++) for (let i = 1; i < P.length - 1; i++) { P[i].x = (P[i - 1].x + 2 * P[i].x + P[i + 1].x) / 4; P[i].y = (P[i - 1].y + 2 * P[i].y + P[i + 1].y) / 4; }          // (it rolls through each flop; it has no corners)
  if (P.length > 2) ntEelBody(q, P, 2.4, true);
};
// P from its head back
function ntEelBody(q, P, r, head) {
  const S = []; for (let i = 0; i < P.length - 1; i++) { const n = Math.max(1, Math.ceil(Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y) / 1.2)); for (let j = 0; j < n; j++) { const f = (i + j / n) / (P.length - 1); S.push([lerp(P[i].x, P[i + 1].x, j / n), lerp(P[i].y, P[i + 1].y, j / n), head ? r * (f < 0.12 ? 1.1 : 1 - 0.75 * f * f) : r]); } }
  const disc = (x, y, w, c) => { q.fillStyle = c; for (let j = -Math.ceil(w); j <= Math.ceil(w); j++) { const k = Math.sqrt(Math.max(0, w * w - j * j)); if (k > 0.2 || !j) q.fillRect(Math.round(x - k), Math.round(y + j), Math.max(1, Math.round(k * 2)), 1); } }; q.globalAlpha = 1;
  for (const [x, y, w] of S) disc(x, y, w + 1.1, NT_EELC[0]); for (const [x, y, w] of S) disc(x, y, w, NT_EELC[1]); for (const [x, y, w] of S) disc(x - 0.4, y - 0.5, w * 0.55, NT_EELC[2]); for (const [x, y, w] of S) A1FX.px(q, x - 0.5, y - w * 0.7, NT_EELC[3]);
  if (head && S.length) { const [x, y] = S[0], [x1, y1] = S[Math.min(4, S.length - 1)], d = Math.atan2(y - y1, x - x1), c = Math.cos(d), s = Math.sin(d); disc(x + c * 2, y + s * 2, r * 0.9, NT_EELC[1]); A1FX.ln(q, x + c * 1.5 - s, y + s * 1.5 + c, x + c * 4.5, y + s * 4.5 + 1, NT_EELC[0]); A1FX.px(q, x - 0.5 * c + s * 0.6, y - 1, NT_CORK[3]); }
}
for (const k of ['ntRings', 'ntHole', 'ntWake']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- its moves
// a point on her at fight time T of her move: pick(G)
function ntAt(a, T, pick) {
  const p = poseAt(actionKeys(a), NT_POSES, 'idle', View.dispTime ? View.dispTime(a, T) : T), P = pick(ntRig(p)), S = View.strikeAt(a), d = View.dirOf(a.actor), fy = lerp(a.actor.y, S.y, p.adv || 0);
  return { x: lerp(a.actor.x, S.x, p.adv || 0) + d * P.x, y: fy + P.y, fy, an: d > 0 ? p.wa : 180 - p.wa };
}
ART.netter.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 63, play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; };
  const hit = (b, up = 20) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const splash = (x, y, T, o) => Fx.kind('ntSplash', Object.assign({ x, y, t0: T, life: 0.85, seed: sd(T * 10) }, o));
  const tines = (key, T1, len) => { if (due(key, T1 - len * 0.3)) { const P = []; for (let i = 0; i <= 12; i++) { const p = ntAt(a, T1 - len + len * i / 12, G => G.u(G.p.sf + 13)); P.push([p.x, p.y, p.an]); } Fx.kind('ntTines', { P, t0: T1 - 0.03, life: 0.28 }); } };
  const iron = (c, T) => Fx.sparks({ x: c.x, y: c.y, dx: dir * 0.4, dy: -1, n: 8, speed: 160, t0: T, tones: ['#ffffff', '#c8d8dc', '#566570'] });

  if (id === 'ntCast' && a.blows[0]) {
    const b0 = a.blows[0], b1 = a.blows[1], L0 = b0.L, L1 = b1 ? b1.L : L0 + 0.3;
    for (const [k, T] of [['s0', 0.5], ['s1', 0.86], ['s2', 1.2]]) if (due(k, T0 + T)) { const p = ntAt(a, T0 + T + 0.1, G => castAt(G.handL, 90 - G.p.bs)(22)); play('ntSwing', T0 + T); Fx.kind('ntDrops', { x: p.x, y: p.y, fy: p.fy, n: 7, sp: 90, dir: 0, t0: T0 + T + 0.08, life: 0.9, seed: sd(T * 9) }); }
    if (due('go', T0 + 1.66)) {
      const p = ntAt(a, T0 + 1.67, G => G.handL), A = V.of(b0.tgt || a.target), B = b1 && b1.tgt !== b0.tgt ? V.of(b1.tgt) : null; play('ntFling', T0 + 1.62);
      if (A) Fx.kind('ntNet', { x: p.x + dir * 12, y: p.y - 4, v: av, A, B, stone: { x: A.u.x + dir * 30, y: A.u.y + 5 }, T0: T0 + 1.66, L0, L1, T2: L1 + 0.5, t0: T0 + 1.66, life: L1 + 0.5 - T0 - 1.66 });
    }
    [b0, b1].forEach((b, i) => {
      const c = b && hit(b); if (!c || !live(i) || !due('l' + i, b.L)) return;
      play('ntLeads', b.L, { i }); Fx.kind('ntLeads', { x: c.x, y: c.fy + 1, t0: b.L, life: 0.5 }); Fx.kind('ntRings', { x: c.x, y: c.fy + 2, r: 34, t0: b.L, life: 0.7 }); Fx.kind('ntDrops', { x: c.x, y: c.y, fy: c.fy, n: 10, sp: 150, dir: 0, t0: b.L, life: 0.8, seed: sd(i + 4) }); shake(b.L, 1.8, 0.14);
    });
    if (due('pu', L1 + 0.2)) play('ntTaut', L1 + 0.2);
    if (due('he', L1 + 0.5)) { const A = hit(b0), B = b1 ? hit(b1) : null; if (A) { play('ntDrag', L1 + 0.5); Fx.kind('ntHeap', { v: av, x: B ? (A.x + B.x) / 2 : A.x + dir * 24, y: (B ? (A.fy + B.fy) / 2 : A.fy) + 3, t0: L1 + 0.5, life: 0.72 }); } }
  }
  if (id === 'ntHaul' && a.blows[0]) {
    const [b0, b1] = a.blows, vs = [b0, b1].filter(Boolean).map(b => V.of(b.tgt || a.target)).filter(Boolean);
    if (due('gr', T0 + 1.0)) { play('ntTaut', T0 + 1.02); av.ntYankT = T0 + 1.28; }
    NT_HEAVE.forEach(([s, d], i) => {
      if (!due('p' + i, T0 + s)) return; play('ntHeave', T0 + s, { i }); av.ntYankT = T0 + s; shake(T0 + s + 0.04, 1.1, 0.16);
      for (const v of vs) { Fx.kind('ntWake', { at: () => ({ x: v.x, y: v.y + 1 }), run: d, t0: T0 + s, life: d + 1.7, w: 3 }); splash(v.x - dir * 8, v.y + 1, T0 + s + 0.05, { w: 8, h: 11, n: 6, dir: -dir }); }
      const f = ntAt(a, T0 + s + 0.1, G => G.front.F); splash(f.x, f.fy, T0 + s + 0.02, { w: 8, h: 10, n: 5 });
    });
    tines('t0', b0.L, 0.16); if (due('w0', b0.L - 0.14)) play('ntSwing', b0.L - 0.14);
    const c0 = hit(b0); if (c0 && live(0) && due('h0', b0.L)) { play('ntIron', b0.L); Fx.kind('ntFan', { x: c0.x, y: c0.y + 4, an: -90 + dir * 18, t0: b0.L, life: 0.36 }); splash(c0.x - dir * 4, c0.fy, b0.L, { w: 11, h: 24, n: 10, dir: dir * 0.3 }); iron(c0, b0.L); shake(b0.L, 2.4, 0.16); }
    if (b1) {
      tines('t1', b1.L, 0.2); if (due('w1', b1.L - 0.18)) play('ntSwing', b1.L - 0.18);
      const c1 = hit(b1); if (c1 && live(1) && due('h1', b1.L)) { play('ntIron', b1.L, { i: 1 }); Fx.kind('ntFan', { x: c1.x, y: c1.y, an: dir > 0 ? 8 : 172, t0: b1.L, life: 0.36 }); iron(c1, b1.L); Fx.kind('ntDrops', { x: c1.x, y: c1.y, fy: c1.fy, n: 9, sp: 150, dir, t0: b1.L, life: 0.8, seed: sd(8) }); shake(b1.L, 2.2, 0.15); }
    }
    if (a.ntSat && due('si', b0.L + (a.tailLate || 0) + 0.42)) { const T = b0.L + (a.tailLate || 0) + 0.42; play('ntSit', T); splash(av.x, av.y + 2, T, { w: 20, h: 26, n: 18 }); Fx.kind('ntRings', { x: av.x, y: av.y + 2, r: 40, t0: T, life: 0.8 }); Fx.kind('ntWake', { at: () => ({ x: av.x - dir * 4, y: av.y + 1 }), run: 0.62, t0: T, life: 2.4, w: 5 }); shake(T, 2.2, 0.2); }
  }
  if (id === 'ntGig' && a.blows[0]) {
    const b = a.blows[0], L = b.L, c = hit(b);
    NT_STAB.forEach((s, i) => {
      if (!due('st' + i, T0 + s)) return; const p = ntAt(a, T0 + s + 0.02, G => G.u(G.p.sf + 8)); play('ntStab', T0 + s, { i });
      Fx.kind('ntHole', { x: p.x, y: p.fy + 1, r: 8 + i, t0: T0 + s, life: 2.8, seed: i + 2 }); Fx.kind('ntRings', { x: p.x, y: p.fy + 1, r: 22 + 5 * i, k: 2, t0: T0 + s, life: 0.6 }); splash(p.x, p.fy + 1, T0 + s, { w: 7 + i, h: 12 + 4 * i, n: 7 + 2 * i }); shake(T0 + s, 0.8 + 0.4 * i, 0.1);
    });
    if (due('su', T0 + 1.7)) { play('ntSuck', T0 + 1.7); if (c) for (const k of [0, 0.15, 0.3]) Fx.kind('ntRings', { x: c.x, y: c.fy + 1, r: 14, k: 1, t0: T0 + 1.72 + k, life: 0.3 }); }          // (it stirs under whoever it's for)
    tines('tk', L, 0.14);
    if (c && live(0) && due('up', L)) { play('ntBurst', L); Fx.kind('ntHole', { x: c.x - dir * 4, y: c.fy + 1, r: 14, t0: L, life: 2.4, seed: 9 }); Fx.kind('ntSplash', { x: c.x - dir * 3, y: c.fy + 1, w: 17, h: 46, n: 22, up: 0.5, t0: L, life: 1.1, seed: sd(3) }); Fx.kind('ntFan', { x: c.x, y: c.y + 2, an: -90 + dir * 8, t0: L, life: 0.42 }); Fx.kind('ntRings', { x: c.x, y: c.fy + 2, r: 44, t0: L, life: 0.8 }); iron(c, L); shake(L, 3.2, 0.24); }
  }
  if (id === 'ntEel' && a.blows[0]) {
    const b = a.blows[0], L = b.L, c = hit(b), G0 = T0 + 0.87, late = a.tailLate || 0;
    if (due('th', T0 + 0.86)) { play('ntThump', T0 + 0.86); const p = ntAt(a, G0, G => G.mouth); Fx.kind('ntDrops', { x: p.x, y: p.y, fy: p.fy, n: 9, sp: 110, dir, t0: G0, life: 0.8, seed: sd(2) }); }
    const M = ntAt(a, G0, G => G.mouth), X = c ? c.v.u.x : a.target.x, Y = c ? c.fy : a.target.y, f = k => [lerp(M.x, X, k), lerp(av.u.y, Y, k)], s1 = T0 + 1.28, s2 = T0 + 1.68;
    if (due('e0', G0)) { const [x1, y1] = f(0.42), [x2, y2] = f(0.8); a.ntE = { W: [[G0, M.x, M.y, 0], [s1, x1, y1, 26], [s2, x2, y2, 20], [L, X - dir * 6, Y - 7, 17]], }; Fx.kind('ntEel', { k: a.ntE, t0: G0, life: 4.5 }); play('ntEelGo', G0); }
    for (const [k, T, n] of [['f1', s1, 0.42], ['f2', s2, 0.8]]) if (due(k, T)) { const [x, y] = f(n); play('ntFlop', T); splash(x, y, T, { w: 9, h: 14, n: 9, dir: dir * 0.5 }); Fx.kind('ntRings', { x, y, r: 22, k: 2, t0: T, life: 0.5 }); }
    if (c && live(0) && due('wr', L)) {
      const clean = b.grade === 'clean'; play('ntWrap', L); splash(c.x, c.fy + 1, L + (clean ? 0 : 0.28), { w: 14, h: clean ? 14 : 22, n: 13 }); shake(L, 2, 0.14);
      if (!clean) { play('ntFlop', L + 0.28); shake(L + 0.28, 1.8, 0.16); } else Fx.sparks({ x: c.x, y: c.fy - 9, dx: -dir, dy: -0.4, n: 7, speed: 130, t0: L, tones: ['#ffffff', NT_EELC[3], NT_EELC[2]] });
      if (a.ntE) { const go = L + (clean ? 0.02 : 0.42), [x1, y1] = f(0.66), [x2, y2] = f(0.28), m = ntAt(a, L + late + 1.34, G => G.mouth); if (!clean) a.ntE.coil = { v: c.v, t0: L, t1: go, dir }; a.ntE.W = a.ntE.W.slice(0, 4).concat([[go, X - dir * 6, Y - 7, 0], [go + 0.34, x1, y1, clean ? 34 : 14], [go + 0.66, x2, y2, 14], [L + 1.36 + late, m.x, m.y + 4, 30]]); }
    }
    if (due('wh', L + late + 0.46)) play('ntWhistle', L + late + 0.46);
    if (due('ca', L + late + 1.36)) { const T = L + late + 1.36; play('ntThump', T, { i: 1 }); const p = ntAt(a, T, G => G.mouth); Fx.kind('ntDrops', { x: p.x, y: p.y, fy: p.fy, n: 8, sp: 70, dir: -dir, t0: T, life: 0.8, seed: sd(6) }); }
  }
};

// ---------------------------------------------------------------- what happens between her moves
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), v = e.unit && e.unit.kind === 'netter' ? this.of(e.unit) : null;
    if (e.type === 'ntTie' && v) { const a = this.F.act; v.ntRopeT = v.ntYankT = a && a.id === 'ntCast' ? a.blows[a.blows.length - 1].L + 0.48 : 0; }
    if (e.type === 'ntCut' && v) {
      const A = this.of(e.a), B = e.b ? this.of(e.b) : null, p = A ? ntWaist(A) : null, q = B ? ntWaist(B) : p ? { x: p.x + 28, y: p.y + 6 } : null;
      if (p && q && (v.ntRopeT || 0) <= e.t) {
        const by = e.how === 'blade' && e.by ? this.of(e.by) : null, o = by === A ? q : p, C = by ? { x: by.x * 0.75 + o.x * 0.25, y: by.y - 17 } : { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 + 6 };
        Fx.kind('ntSnap', { A: p, B: q, va: A, vb: B, C, fy: Math.max(A.y, (B || A).y), t0: e.t, life: 0.8 }); Sfx.play('ntSnap', 0); if (by) this.num(e.by, null, 0, 'ROPE CUT', 'weak', e.t + 0.12);
      }
    }
    if (e.type === 'ntYank') {
      const o = this.of(e.unit), h = e.rope && this.of(e.rope); if (h) h.ntYankT = e.t;
      if (o) {
        Sfx.play('ntYank', 0); Fx.kind('ntSplash', { x: o.x, y: o.y + 1, w: 12, h: 18, n: 11, t0: e.t + 0.08, life: 0.8, seed: Math.floor(e.t * 23) & 63 });
        if (e.late) this.num(e.unit, null, 0, 'LATER', 'weak', e.t + 0.1);
        else { o.react = { kind: 'hurt', t0: e.t + 0.03, w: 0.7, hold: 0.06 }; this.num(e.unit, null, 0, e.dmg, 'taken', e.t + 0.06); }
      }
    }
    if (e.type === 'actEnd' && e.act && e.act.actor.kind === 'netter' && !e.act.actor.down && e.act.blows.some(b => b.dmg > 0)) { const n = this.of(e.act.actor); if (n) { n.ntCheck = this.F.t + 0.1; Sfx.play('ntPat', 0.62); } }          // (is the trap still shut?)
    return r;
  };
  // (a blow on somebody she has dragged in shows where they are now)
  const ca0 = View.contactAt;
  View.contactAt = function (a, ...r) {
    const c = ca0.call(this, a, ...r), v = a.id === 'ntHaul' && this.F ? this.of(a.target) : null, d = v ? ntDragOf(v, this.F.t, a) : 0;
    return d && c ? Object.assign({}, c, { x: c.x + d }) : c;
  };
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t);
    for (const v of this.vis) if (v && v.u.kind === 'netter' && !v.ntRopeFx) v.ntRopeFx = Fx.kind('ntRope', { v, t0: t, life: 1e6 }) || true;
    return r;
  };
}

// ---------------------------------------------------------------- her entrance and her fall
// She wades in out of the mist, one long step at a time, and shakes the net out.
ARRIVE.netter = {
  len: 2.6, keys: [[0, 'arWade', 0], [1.4, 'arWade', 0], [1.72, 'arShake', 0.3, 'out'], [1.88, 'arSnap', 0.12, 'in'], [2.2, 'arUp', 0.28], [2.6, 'idle', 0.36]],
  at(v, s) { return { dx: s < 1.45 ? lerp(LIFE.edge(v, 50), 0, 1 - Math.pow(1 - clamp(s / 1.45, 0, 1), 1.2)) : 0, dy: 0, alpha: smooth(clamp((s - 0.1) / 0.9, 0, 1)) }; },
  cues: [
    [0.02, (V, v, t) => { Fx.kind('ntWake', { at: () => ({ x: v.x, y: v.u.y + 1 }), run: 1.4, t0: t, life: 3, w: 4 }); }],
    [1.86, (V, v, t) => { Sfx.play('ntFling'); const s = V.dirOf(v.u); Fx.kind('ntDrops', { x: v.u.x + s * 24, y: v.u.y - 22, fy: v.u.y, n: 22, sp: 150, dir: s * 0.6, t0: t, life: 0.9, seed: 11 }); Fx.kind('ntRings', { x: v.u.x + s * 22, y: v.u.y + 2, r: 28, t0: t + 0.12, life: 0.7 }); }]],
};
// She pulls the net round herself and lies down in the mud. The lid tips, the eel slides out and leaves.
FALL.netter = {
  len: 3.0, lie: 0.2, keys: [[0, 'flJolt', 0.1, 'out'], [0.24, 'flJolt', 0], [0.62, 'flKnee', 0.36, 'in'], [1.05, 'flWrap', 0.4], [1.5, 'flDown', 0.4, 'in'], [1.72, 'flStill', 0.2, 'out'], [2.0, 'flGone', 0.02], [3.0, 'flGone', 0]],
  cues: [[0.05, () => Sfx.play('ntRattle')],
    [0.6, (V, v, t) => { Sfx.play('ntStep'); Fx.kind('ntSplash', { x: v.u.x, y: v.u.y, w: 12, h: 11, n: 7, t0: t, life: 0.7, seed: 3 }); }],
    [1.46, (V, v, t) => { Sfx.play('ntSit'); Fx.kind('ntSplash', { x: v.u.x - 6, y: v.u.y + 1, w: 22, h: 15, n: 14, t0: t, life: 0.9, seed: 4 }); Fx.kind('ntRings', { x: v.u.x - 6, y: v.u.y + 2, r: 40, t0: t, life: 0.9 }); }],
    [2.0, (V, v, t) => {
      const G = ntRig(NT_POSES.flStill), s = V.dirOf(v.u), X = v.u.x, Y = v.u.y; Sfx.play('ntEelGo');
      Fx.kind('ntEel', { W: [[t, X + s * G.mouth.x, Y + G.mouth.y, 0], [t + 0.34, X - s * 22, Y + 1, 12], [t + 0.66, X - s * 52, Y + 3, 7], [t + 0.98, X - s * 84, Y + 1, 7], [t + 1.5, X - s * 170, Y - 2, 5]], t0: t, life: 1.5 });
      for (const [d, k] of [[0.34, 22], [0.66, 52], [0.98, 84]]) { Sfx.play('ntFlop', d, { soft: 1 }); Fx.kind('ntRings', { x: X - s * k, y: Y + 2, r: 18, k: 2, t0: t + d, life: 0.5 }); }
    }]],
};

// ---------------------------------------------------------------- sounds: wet ground, lead, cork, iron and rope
Object.assign(SOUNDS, {
  ntStep(S, t) { S.thump(t, { f0: 120, f1: 50, dur: 0.1, gain: 0.1 }); S.noise(t, 0.16, { filter: 'bandpass', f0: 700, f1: 1500, q: 1.2, gain: 0.06, attack: 0.03 }); S.drop(t + 0.1, 900, 0.02); },
  ntRattle(S, t) { for (let i = 0; i < 5; i++) S.burst(t + i * 0.032 + Math.random() * 0.012, { dur: 0.025, f: 1300 + 500 * Math.random(), q: 6, gain: 0.09 }); },
  ntPat(S, t) { for (const d of [0, 0.16]) { S.burst(t + d, { dur: 0.035, f: 700, q: 2, gain: 0.09 }); S.scrape(t + d, { dur: 0.06, f0: 1500, f1: 1100, q: 4, gain: 0.03, flutter: 70 }); } },
  ntSwing(S, t) { S.swish(t, { dur: 0.3, f0: 260, fp: 1300, f1: 340, q: 0.9, gain: 0.14, peak: 0.6 }); S.debris(t + 0.12, 4, 0.14, 1200, 2200, 0.03); },
  ntFling(S, t) { S.swish(t, { dur: 0.42, f0: 300, fp: 2100, f1: 500, q: 0.8, gain: 0.24, peak: 0.35 }); S.debris(t + 0.08, 9, 0.35, 1300, 2600, 0.05); },
  ntLeads(S, t, o = {}) { for (let i = 0; i < 9; i++) { S.thump(t + i * 0.016, { f0: 210 - 12 * (o.i || 0), f1: 70, dur: 0.07, gain: 0.12 }); S.burst(t + i * 0.016, { dur: 0.03, f: 900 + 260 * Math.random(), q: 1.5, gain: 0.07 }); } S.noise(t, 0.24, { filter: 'lowpass', f0: 2200, f1: 400, gain: 0.16, attack: 0.002 }); },
  ntTaut(S, t) { S.scrape(t, { dur: 0.3, f0: 340, f1: 720, q: 8, gain: 0.11, flutter: 34 }); S.tone(t + 0.24, 0.2, { type: 'triangle', f0: 150, f1: 138, gain: 0.07, attack: 0.004 }); },
  ntHeave(S, t, o = {}) { S.scrape(t, { dur: 0.36, f0: 260 + 60 * (o.i || 0), f1: 520 + 90 * (o.i || 0), q: 7, gain: 0.12, flutter: 28 }); S.noise(t + 0.02, 0.36, { filter: 'lowpass', f0: 500, f1: 1100, gain: 0.15, attack: 0.08 }); S.thump(t, { f0: 110, f1: 46, dur: 0.14, gain: 0.16 }); },
  ntDrag(S, t) { S.noise(t, 0.7, { filter: 'bandpass', f0: 420, f1: 900, q: 0.8, gain: 0.07, attack: 0.1 }); S.debris(t + 0.08, 9, 0.6, 1100, 2000, 0.025); },
  ntIron(S, t, o = {}) { const k = o.i ? 0.86 : 1; S.thump(t, { f0: 170, f1: 48, dur: 0.18, gain: 0.34 }); S.burst(t, { dur: 0.04, f: 2300 * k, q: 1, gain: 0.22 }); S.ring(t, { f: 620 * k, dur: 0.35, gain: 0.07, parts: [1, 2.63, 4.2] }); },
  ntStab(S, t, o = {}) { S.thump(t, { f0: 150 - 18 * (o.i || 0), f1: 44, dur: 0.12, gain: 0.2 + 0.05 * (o.i || 0) }); S.noise(t, 0.12, { filter: 'bandpass', f0: 1500, f1: 420, q: 1, gain: 0.16, attack: 0.002 }); S.noise(t + 0.09, 0.14, { filter: 'bandpass', f0: 420, f1: 1100, q: 3, gain: 0.07, attack: 0.04 }); },
  ntSuck(S, t) { S.noise(t, 0.42, { filter: 'bandpass', f0: 240, f1: 640, q: 4, gain: 0.14, attack: 0.16 }); for (let i = 0; i < 4; i++) S.drop(t + 0.06 + i * 0.09, 300 + 70 * i, 0.05); },
  ntBurst(S, t) { S.thump(t, { f0: 190, f1: 34, dur: 0.34, gain: 0.5 }); S.noise(t, 0.34, { filter: 'lowpass', f0: 3000, f1: 300, gain: 0.3, attack: 0.002 }); S.ring(t, { f: 540, dur: 0.4, gain: 0.07, parts: [1, 2.63, 4.2] }); S.debris(t + 0.12, 14, 0.5, 500, 1700, 0.05); },
  ntThump(S, t, o = {}) { S.thump(t, { f0: 240, f1: 90, dur: 0.1, gain: 0.22 }); S.burst(t, { dur: 0.05, f: o.i ? 800 : 1100, q: 2, gain: 0.18 }); S.scrape(t + 0.02, { dur: 0.12, f0: 1800, f1: 1200, q: 4, gain: 0.05, flutter: 60 }); },
  ntEelGo(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 600, f1: 1900, q: 2, gain: 0.13, attack: 0.02 }); S.tone(t, 0.14, { type: 'sine', f0: 240, f1: 620, gain: 0.05, attack: 0.02 }); },
  ntFlop(S, t, o = {}) { const k = o.soft ? 0.5 : 1; S.burst(t, { dur: 0.05, f: 800, q: 0.8, gain: 0.24 * k }); S.thump(t, { f0: 200, f1: 80, dur: 0.07, gain: 0.16 * k }); S.noise(t + 0.02, 0.14, { filter: 'bandpass', f0: 1800, f1: 700, gain: 0.08 * k, attack: 0.005 }); },
  ntWrap(S, t) { S.swish(t, { dur: 0.14, f0: 700, fp: 2600, f1: 700, q: 1.5, gain: 0.16, peak: 0.3 }); S.burst(t, { dur: 0.05, f: 1000, q: 0.9, gain: 0.26 }); S.thump(t, { f0: 180, f1: 60, dur: 0.14, gain: 0.26 }); },
  // two fingers: up, held, and down
  ntWhistle(S, t) { S.tone(t, 0.16, { type: 'sine', f0: 1250, f1: 2050, gain: 0.06, attack: 0.02 }); S.tone(t + 0.15, 0.2, { type: 'sine', f0: 2050, f1: 1980, gain: 0.07, attack: 0.01 }); S.tone(t + 0.34, 0.2, { type: 'sine', f0: 2000, f1: 1300, gain: 0.05, attack: 0.01 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 2000, f1: 2000, q: 8, gain: 0.015, attack: 0.04 }); },
  ntYank(S, t) { S.scrape(t, { dur: 0.12, f0: 500, f1: 900, q: 7, gain: 0.14, flutter: 40 }); S.thump(t + 0.08, { f0: 130, f1: 44, dur: 0.18, gain: 0.3 }); S.noise(t + 0.08, 0.18, { filter: 'lowpass', f0: 1600, f1: 400, gain: 0.16, attack: 0.003 }); },
  ntSnap(S, t) { S.burst(t, { dur: 0.03, f: 3200, q: 1.2, gain: 0.3 }); S.tone(t, 0.3, { type: 'triangle', f0: 420, f1: 110, gain: 0.12, attack: 0.002 }); S.swish(t + 0.02, { dur: 0.22, f0: 900, fp: 2400, f1: 600, q: 1.2, gain: 0.14, peak: 0.3 }); },
  ntSit(S, t) { S.thump(t, { f0: 140, f1: 36, dur: 0.28, gain: 0.44 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1700, f1: 260, gain: 0.28, attack: 0.003 }); for (let i = 0; i < 5; i++) S.burst(t + 0.05 + i * 0.04, { dur: 0.025, f: 1500, q: 6, gain: 0.07 }); S.noise(t + 0.16, 0.5, { filter: 'bandpass', f0: 800, f1: 400, gain: 0.07, attack: 0.04 }); },
});
