'use strict';
// THE ASH PAINTER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: ashpainter-moves.js; body: ashpainter.js).
//
// His signature is wet ember paint. Everything he does is one brush stroke: thick where the brush came down, dry and split into
// bristles where it left, white while it is wet, orange as it sets, black when it has burnt. It hangs where he put it, runs,
// and then it catches. Each move is another stroke: a thread thrown and pulled tight (Join), a fuse (Burning Line), a tall
// one that splits down its middle (Downstroke), dabs (Three Dots), a ring that isn't quite closed (Circle), a picture on a cloth
// (Thrown Cloth), two at once (Two Brushes), and portraits as big as houses (Crossed Out).

const AP_TRAIL = ['#fff2c0', '#ffc860', '#ff8a24', '#c8400c', '#6a1c08', '#2a1210'], AP_SPARK = ['#fff2c0', '#ffb040', '#d8480c'];
// the colour of paint v old (0 wet .. 1 burnt out), or -1 gone
const apTone = v => (v < 0.1 ? 5 : v < 0.24 ? 4 : v < 0.46 ? 3 : v < 0.68 ? 2 : v < 0.86 ? 1 : 0);
// One stroke along P [{x, y}] (k 0..1 along it is worked out), half as wide as w, shown from a to b of its length. o: age(k) how
// old it is there, seed, dry how much of its end is split into bristles, tap how it narrows [start, end], cut 0..1 eaten away
function apStroke(q, P, w, o) {
  if (P.length < 2) return; let L = 0; const D = [0]; for (let i = 1; i < P.length; i++) D.push(L += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y)); if (L < 1) return;
  const a = (o.a == null ? 0 : o.a) * L, b = (o.b == null ? 1 : o.b) * L, sd = o.seed || 1, dry = o.dry == null ? 0.5 : o.dry, tp = o.tap || [0.5, 0.25], cut = o.cut || 0; let j = 1, last = null;
  for (let s = a; s <= b; s += 0.8) {
    while (j < P.length - 1 && D[j] < s) j++;
    const A = P[j - 1], B = P[j], f = clamp((s - D[j - 1]) / (D[j] - D[j - 1] || 1), 0, 1), x = lerp(A.x, B.x, f), y = lerp(A.y, B.y, f), dl = D[j] - D[j - 1] || 1, nx = -(B.y - A.y) / dl, ny = (B.x - A.x) / dl, k = s / L;
    const W = w * (k < 0.12 ? lerp(tp[0], 1, Math.sqrt(k / 0.12)) : k > 0.55 ? lerp(1, tp[1], Math.pow((k - 0.55) / 0.45, 1.6)) : 1) * (0.9 + 0.2 * bzNoise(s / 14, 1, sd)), age = o.age ? o.age(k) : 0;
    for (let d = -W; d <= W; d += 0.8) {
      const lane = Math.round(d * 1.1), br = hash2(lane, 3, sd), n = bzNoise(s / 10, lane * 0.9, sd + 2); if (dry > 0 && k > 1 - dry && n < (k - 1 + dry) / dry * (0.45 + 0.5 * br)) continue; if (cut > 0 && bzNoise(s / 6, d / 2.5, sd + 5) < cut * 1.15) continue;
      const v = age + Math.abs(d) / Math.max(1, W) * 0.2 + (br - 0.5) * 0.22 + (n - 0.5) * 0.1; if (v >= 1.02) continue;
      q.fillStyle = AP_FIRE[apTone(v)]; q.fillRect(Math.round(x + nx * d), Math.round(y + ny * d), 1, 1);
    }
  }
}
const apArc = (x0, y0, x1, y1, bow, n = 14) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, P = []; for (let i = 0; i <= n; i++) { const k = i / n, b = bow * 4 * k * (1 - k); P.push({ x: lerp(x0, x1, k) + nx * b, y: lerp(y0, y1, k) + ny * b }); } return P; };
function apSmooth(P, n = 10) {          // a curve through the points
  const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, h = (p, q, r, s) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t); O.push({ x: h(a.x, b.x, c.x, d.x), y: h(a.y, b.y, c.y, d.y), i: i + t }); } }
  O.push(Object.assign({ i: P.length - 1 }, P[P.length - 1])); return O;
}
// where he, and his brush, are at fight time T
function apPt(a, T) {
  const p = poseAt(actionKeys(a), AP_POSES, 'idle', View.dispTime ? View.dispTime(a, T) : T); if (p.go > 0) p.gait = 0; p.half = a.actor.apHalf ? 1 : 0; const G = apRig(p), S = View.strikeAt(a), k = p.adv || 0, s = View.dirOf(a.actor), x = lerp(a.actor.x, S.x, k), y = lerp(a.actor.y, S.y, k);
  return { p, G, x, y, s, w: P => ({ x: x + s * P.x, y: y + P.y }) };
}

// ---------------------------------------------------------------- what paint does when it hits: thrown out in dabs, each running and burning
FX_KINDS.apSplat = (q, e, u, dt) => {
  const n = e.n || 9, go = easeOut(clamp(dt / 0.13, 0, 1)), old = clamp((dt - 0.06) / (e.life - 0.06), 0, 1);
  for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, e.seed), an = (e.a0 == null ? i / n * TAU : lerp(e.a0, e.a1, (i + 0.5) / n) * D2R) + (z(1) - 0.5) * 0.5, l = e.R * (0.5 + 0.6 * z(2)), r0 = e.R * 0.12 * (1 + old), c = Math.cos(an), s = Math.sin(an) * (e.sq || 1), fall = old * old * e.R * 0.5;
    const A = { x: e.x + c * r0, y: e.y + s * r0 + fall * 0.4 }, Z = { x: e.x + c * l * go, y: e.y + s * l * go + fall }; apStroke(q, apArc(A.x, A.y, Z.x, Z.y, (z(3) - 0.5) * 8, 6), (e.w || 4.4) * (0.6 + 0.6 * z(4)) * (1 - old * 0.55), { age: k => 0.16 + old * 0.9 + 0.1 * k, seed: e.seed + i, dry: 0.5, tap: [0.9, 0.3], cut: old * 0.5 });
  }
  for (let i = 0; i < n * 2; i++) {          // (drops)
    const z = j => hash2(i, j + 9, e.seed), an = z(1) * TAU, sp = e.R * (2.2 + 4 * z(2)), x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt * 0.8 + 190 * dt * dt - 18 * dt; if (dt > e.life * (0.5 + 0.5 * z(3)) || (e.fy && y > e.fy)) continue;
    q.fillStyle = AP_FIRE[apTone(u * 0.9 + 0.1 * z(4))]; const r = z(5) < 0.35 ? 2 : 1; q.fillRect(Math.round(x), Math.round(y), r, r + (z(6) < 0.4 ? 1 : 0));
  }
};
// it catches: flame up off the one it is on
FX_KINDS.apBlaze = (q, e, u, dt, t) => {
  const S = [], k = clamp(dt / e.life, 0, 1), g = easeOut(clamp(dt / 0.1, 0, 1)), h = e.h || 40;
  for (let i = 0; i < 9; i++) { const f = i / 8, z = hash2(i, 1, e.seed); S.push([e.x + (z - 0.5) * e.w * (1 - f * 0.4) + Math.sin(t * 9 + i) * 1.5, e.y - f * h * g - k * 12 * f, (e.r || 9) * (1 - f * 0.55) * (1 - k * 0.45), (1.02 - f * 0.3) * (1 - k * 0.5)]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 12, wind: e.wind || 0.1, cut: k * k * 0.85 });
};
// ---------------------------------------------------------------- Join: a gob of paint thrown off the brush, its thread running out behind it
const apGobAt = (e, k) => ({ x: lerp(e.x0, e.x1, k), y: lerp(e.y0, e.y1, k) - 4 * (e.up || 16) * k * (1 - k) });
FX_KINDS.apGob = (q, e, u, dt) => {
  const s = dt / e.D, k = Math.min(1, s), P = []; for (let i = 0; i <= 12; i++) { const f = k - i * 0.05 * (0.4 + k); if (f < 0) break; P.push(apGobAt(e, f)); } const off = clamp((s - 1) / 0.8, 0, 1); if (off >= 1) return;
  apStroke(q, P, 4.4 * (1 - off), { age: j => j * 0.75 + off * 0.6, seed: e.seed, dry: 0.75, tap: [1, 0.15] });
  if (s < 1) { const c = P[0]; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const r = Math.hypot(x, y) + (hash2(x + 9, y + 9, Math.floor(dt * 24)) - 0.5) * 1.4; if (r < 4.2) { q.fillStyle = AP_FIRE[r < 2 ? 5 : r < 3.2 ? 4 : 3]; q.fillRect(Math.round(c.x) + x, Math.round(c.y) + y, 1, 1); } } }
};
// the painted line itself, between those it joins. half 'b': the line and the far side of the loops round them; 'f': the near side
const apLineEnds = e => e.ids.map(id => e.V.F.units.find(u => u.id === id)).filter(Boolean).map(u => e.V.of(u)).filter(Boolean).map(v => ({ x: v.x, y: v.y + (v.lift || 0) - 13, id: v.u.id }));
FX_KINDS.apLine = (q, e, u, dt, t) => {
  if (e.end != null && t > e.end + 0.45) return; const E = apLineEnds(e).sort((a, b) => a.x - b.x || a.y - b.y); if (E.length < 2) return; const pull = 1 - easeOut(clamp(dt / 0.22, 0, 1)), off = e.end == null ? 0 : clamp((t - e.end) / 0.45, 0, 1), hot = Math.max(0, 1 - dt / 0.5);
  if (e.half === 'b') for (let i = 1; i < E.length; i++) {
    const A = E[i - 1], B = E[i], L = Math.hypot(B.x - A.x, B.y - A.y) || 1, sag = 5 + 20 * pull + 1.2 * Math.sin(t * 2 + i), wob = 5 * Math.exp(-Math.max(0, dt - 0.2) * 7) * Math.sin(dt * 46) * (dt > 0.2 ? 1 : 0), n = Math.ceil(L * 1.1);
    let pl = null; for (const p of e.pulse) if (t - p.t < 0.28 && t > p.t) { const f = (t - p.t) / 0.2; pl = p.from === A.id ? f : p.from === B.id ? 1 - f : pl; }
    for (let j = 0; j <= n; j++) {
      const k = j / n; if (off > 0 && Math.abs(k - 0.5) < off * 0.62) continue;          // (it parts in the middle, and each half springs back)
      const x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k) + 4 * k * (1 - k) * (sag - 14 * off) + Math.sin(k * Math.PI) * wob, th = 1.2 + 0.8 * bzNoise(j / 9, 2, i + 3) + (pl != null ? 2.6 * Math.max(0, 1 - Math.abs(k - pl) * 7) : 0) + hot, fl = bzNoise(j / 7 - t * 3, 4, i + 5);
      for (let d = -th; d <= th; d++) { q.fillStyle = AP_FIRE[clamp(Math.round(1.5 + fl * 1.8 + hot * 1.5 - Math.abs(d) * 0.5 + (pl != null ? 3.5 * Math.max(0, 1 - Math.abs(k - pl) * 6) : 0) - off * 2), 1, 5)]; q.fillRect(Math.round(x), Math.round(y + d), 1, 1); }
      if (hash2(j, 1, i + 8) < 0.035) { const dr = ((t * 0.6 + hash2(j, 2, 4)) % 1), yy = y + th + dr * 14; if (dr < 0.75) { q.fillStyle = AP_FIRE[dr < 0.3 ? 4 : dr < 0.5 ? 3 : 2]; q.fillRect(Math.round(x), Math.round(yy), 1, 2); } }          // (it drips)
    }
  }
  for (const A of E) for (let i = 0; i < 44; i++) {          // once round each of them
    const an = i / 44 * Math.PI + (e.half === 'b' ? Math.PI : 0), r = 10 + 6 * pull + off * 9, x = A.x + Math.cos(an) * r, y = A.y + Math.sin(an) * r * 0.34 + (i % 11 === 0 ? 1 : 0); if (off > 0 && hash2(i, 3, 2) < off) continue;
    q.fillStyle = AP_FIRE[clamp(Math.round(2.2 + bzNoise(i / 5 - t * 4, 1, A.id + 3) * 2 + hot * 1.5), 2, 5)]; q.fillRect(Math.round(x), Math.round(y), 1, 2);
  }
};
// ---------------------------------------------------------------- Burning Line
FX_KINDS.apFuse = (q, e, u, dt, t) => {
  const T = e.t0 + dt, P = e.P, show = clamp(dt / e.draw, 0, 1), sh = show < 1 ? 1 - Math.pow(1 - show, 1.7) : 1, N = P.length - 1, wob = (1 - clamp((dt - e.draw) / 0.2, 0, 1)) * 5;
  const front = e.front(T), n = N * sh, Q = []; for (let i = 0; i <= n; i++) { const k = i / N; Q.push({ x: P[i].x, y: P[i].y - Math.abs(Math.sin(k * 16 - dt * 24)) * wob * k * (1 - k * 0.5) }); } if (Q.length < 2) return;
  const bk = k => k * (Q.length - 1) / N; apStroke(q, Q, 3, { seed: 4, dry: 0.3, tap: [1, 0.6], age: k => { const b = bk(k) - front.k; return b < 0 ? 0.62 + Math.min(0.5, -b * 2.2) * (0.6 + 0.5 * clamp((T - front.end) / 1, 0, 1)) : clamp(0.1 + dt * 0.42 - k * 0.2, 0.06, 0.52); }, cut: clamp((T - front.end - 0.7) / 0.9, 0, 1) });
  if (front.k > 0 && T < front.end + 0.5) {          // the fire going down it
    const S = [], f = clamp(front.k, 0, 1) * N; let g = f, d = 0; for (let i = 0; i < 120 && g >= 1 && d < 46; i++, g--) { const p = P[Math.min(N, Math.floor(g))], o = P[Math.min(N, Math.floor(g)) - 1]; d += Math.hypot(p.x - o.x, p.y - o.y); const a = d / 46; S.push([p.x, p.y - 3 - a * 2, (6.5 - a * 4) * (1 - clamp((T - front.end) / 0.5, 0, 1)), 1.25 - a * 0.5]); }
    bzBlaze(q, S, { t, seed: 8, lick: 13, wind: 0.2 });
  }
};
// ---------------------------------------------------------------- Downstroke: from over his head to the ground; it hangs there, and splits down its middle
FX_KINDS.apTall = (q, e, u, dt, t) => {
  const go = clamp(dt / 0.1, 0, 1), sp = smooth(clamp((dt - 0.24) / 0.3, 0, 1)), old = clamp((dt - 0.2) / (e.life - 0.2), 0, 1), P = sd => apArc(e.x + sd * sp * 7, e.y0, e.x + sd * sp * 10 + e.dir * 5, e.y1, e.dir * 7 + sd * sp * 5, 16);
  if (sp > 0 && old < 0.8) { const S = []; for (let i = 0; i < 12; i++) { const k = i / 11; S.push([lerp(e.x, e.x + e.dir * 5, k) - e.dir * 28 * k * (1 - k), lerp(e.y0 + 14, e.y1 - 3, k), 2.5 + 7 * sp * Math.sin(Math.PI * (0.2 + 0.8 * k)) * (1 - old), 1.3 - old * 0.5]); } bzBlaze(q, S, { t, seed: 5, lick: 9, wind: 0, cut: old * 0.9 }); }
  for (const sd of sp > 0 ? [-1, 1] : [0]) apStroke(q, P(sd), sd ? 5.2 * (1 - old * 0.5) : 10, { b: easeIn(go), seed: 7 + sd, dry: 0.35, tap: [0.5, 0.75], age: k => old * 1.05 + 0.12 * (1 - k) * go, cut: old * 0.8 });
};
// ---------------------------------------------------------------- Three Dots: a fat dab left on them, throbbing, till he knocks
FX_KINDS.apDab = (q, e, u, dt, t) => {
  const v = e.V.of(e.tgt); if (!v) return; const x = v.x + e.ox, y = v.y + (v.lift || 0) + e.oy, near = clamp((dt - (e.life - 0.3)) / 0.3, 0, 1), r = 4.6 * easeOut(clamp(dt / 0.07, 0, 1)) + 0.5 * Math.sin(dt * 9) + near * 2.4;
  for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const a = Math.atan2(j, i), d = Math.hypot(i, j) + (bzNoise(a * 2 + 4, 1, e.seed) - 0.5) * 3; if (d > r) continue; q.fillStyle = AP_FIRE[clamp(Math.round(1.6 + (1 - d / r) * 2 + near * 2 + 0.6 * Math.sin(dt * 9 + d)), 1, 5)]; q.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); }
  for (const [o, l] of [[-2, 7], [1, 11], [3, 5]]) { const k = clamp(dt / 0.9, 0, 1) * l; for (let i = 0; i < k; i++) { q.fillStyle = AP_FIRE[i > k - 2 ? 4 : 2]; q.fillRect(Math.round(x + o), Math.round(y + r * 0.7 + i), 1, 1); } }          // (running down them)
};
// ---------------------------------------------------------------- Circle: drawn by the brush's own head, pushed off, over them, in
FX_KINDS.apHoop = (q, e, u, dt, t) => {
  const T = e.t0 + dt, H = e.T, back = e.half === 'b'; let C = e.C, rx = e.R, ry = e.R * 0.92, w = 3.2, age = 0.06, rot = 0, show = 1, all = true;
  if (T < H.push) { if (back) return; show = clamp((T - H.a) / (H.b - H.a), 0, 1); const k = clamp((T - H.push + 0.3) / 0.28, 0, 1); C = { x: C.x - e.dir * 6 * k, y: C.y }; rx = e.R * (0.55 + 0.1 * k); age = 0.04 + 0.1 * (1 - show); }
  else if (T < H.over) { if (back) return; const k = (T - H.push) / (H.over - H.push), f = 1 - Math.pow(1 - k, 1.6); C = { x: lerp(C.x, e.x, f), y: lerp(C.y, e.y - 66, f) - 18 * Math.sin(Math.PI * f) }; rx = lerp(e.R * 0.6, e.R * 1.15, f); ry = lerp(e.R * 0.92, e.R * 0.3, f); rot = f * 5; }
  else { all = false; const d = clamp((T - H.over) / (H.on - H.over), 0, 1), v = e.V.of(e.tgt), X = v ? v.x : e.x, c = clamp((T - H.in + 0.1) / 0.1, 0, 1), old = clamp((T - H.in) / 0.35, 0, 1); if (old >= 1) return;
    const wt = clamp((T - H.on) / (H.in - 0.1 - H.on), 0, 1); rx = lerp(e.R * 1.15, e.R * 0.95, wt); rx = lerp(rx, 7, c * c) + old * 8; ry = rx * 0.3; C = { x: X, y: lerp(e.y - 66, e.y - 18, easeIn(d)) + Math.sin(T * 9) * 1.2 }; rot = 5 + (T - H.over) * 9; w = 3.2 + c * 1.6 - old * 3; age = 0.1 + old * 0.8; }
  // (a ring that isn't quite closed: fat where he began it, dry where he left off)
  const P = [], N = 46; for (let i = 0; i <= N; i++) { const an = rot + i / N * TAU * 0.95; P.push({ x: C.x + e.dir * Math.cos(an) * rx, y: C.y + Math.sin(an) * ry, z: Math.sin(an) }); }
  if (all) { apStroke(q, P.slice(0, Math.max(2, Math.ceil(show * (N + 1)))), w, { seed: 6, dry: show < 1 ? 0.15 : 0.4, tap: [0.9, 0.5], age: () => age }); return; }
  let run = []; const put = () => { if (run.length > 1) apStroke(q, run, w, { seed: 6, dry: 0, tap: [0.9, 0.9], age: k => age + 0.12 * k }); run = []; }; for (const p of P) { if ((p.z < 0) === back) run.push(p); else put(); } put();
};
// ---------------------------------------------------------------- Thrown Cloth
const apClothC = {};
function apCloth(pic) {          // the cloth laid flat: 26 wide, 46 high, its picture on it
  if (apClothC[pic]) return apClothC[pic]; const c = document.createElement('canvas'); c.width = 26; c.height = 46; const g = c.getContext('2d'), R = ['#241812', '#47321f', '#6d5033', '#9a7850'];
  for (let y = 0; y < 46; y++) for (let x = 0; x < 26; x++) { if (y > 42 && hash2(x >> 2, 1, pic) < (y - 42) / 4) continue; const n = bzNoise(x / 1.4, y / 9, pic + 3); g.fillStyle = R[x < 1 || x > 24 || y < 1 ? 0 : n < 0.28 ? 1 : n < 0.78 ? 2 : 3]; g.fillRect(x, y, 1, 1); }
  const G = AP_PICS[pic], n = G.length, m = G[0].length; for (let y = 0; y < 24; y++) for (let x = 0; x < 22; x++) if (G[Math.min(n - 1, Math.floor(y / 24 * n))][Math.min(m - 1, Math.floor(x / 22 * m))] === '#') { g.fillStyle = AP_FIRE[2 + Math.round(bzNoise(x / 3, y / 3, 5) * 2)]; g.fillRect(x + 2, y + 9, 1, 1); }
  return (apClothC[pic] = c);
}
FX_KINDS.apRag = (q, e, u, dt, t) => {
  const T = e.t0 + dt, im = apCloth(e.pic), hand = s => { const P = apPt(e.a, s); return P.w(P.G.handL); };
  if (T < e.let) {          // in his hand, whirled round and streaming behind it
    const h = hand(T), o = hand(T - 0.07), o2 = hand(T - 0.16), an0 = Math.atan2(o.y - h.y + 2.5, o.x - h.x), an = Math.atan2(Math.sin(an0) + Math.sin(Math.atan2(o2.y - h.y + 2, o2.x - h.x)), Math.cos(an0) + Math.cos(Math.atan2(o2.y - h.y + 2, o2.x - h.x)));
    q.save(); q.translate(Math.round(h.x), Math.round(h.y)); q.rotate(an - Math.PI / 2); for (let y = 0; y < 46; y += 1) { const k = y / 46, w = 26 * (0.18 + 0.75 * Math.min(1, k * 1.7)); q.drawImage(im, 0, y, 26, 1, Math.round(-w / 2 + Math.sin(k * 6 - T * 16) * 4 * k), y, Math.round(w), 1.6); } q.restore(); return;
  }
  const L0 = e.L0, L1 = e.L1, v = e.V.of(e.tgt), X = v ? v.x : e.x, Y = v ? v.y + (v.lift || 0) : e.y;
  if (T < L0) {          // opening out on its way over
    const k = (T - e.let) / (L0 - e.let), h = e.H || (e.H = hand(e.let)), x = lerp(h.x, X, k), y = lerp(h.y, Y - 24, k) - 26 * Math.sin(Math.PI * k), op = 0.35 + 0.75 * smooth(k);
    q.save(); q.translate(Math.round(x), Math.round(y)); q.rotate(e.dir * (1 - k) * -1.5 + 0.25 * Math.sin(T * 20)); for (let i = 0; i < 26; i++) q.drawImage(im, i, 0, 1, 46, Math.round((i - 13) * op), Math.round(-23 + Math.sin(i / 4 + T * 22) * 4 * (1 - k * 0.5)), 2, 46); q.restore(); return;
  }
  // round them, tight, the picture getting brighter through the folds; then it goes up
  const g = clamp((T - L0) / (L1 - L0), 0, 1), gone = clamp((T - L1) / 0.4, 0, 1), sq = 1 - 0.12 * Math.sin(clamp((T - L0) / 0.14, 0, 1) * Math.PI); if (gone >= 1) return;
  const sh = g > 0.1 && g < 1 ? Math.round(Math.sin(T * 40) * g) : 0, wd = 25 * sq;
  if (gone < 0.35) for (let i = 0; i < 26; i++) { const a = (i + 0.5) / 26 * 2 - 1, x = Math.sin(a * Math.PI / 2) * wd / 2, hh = 40 + 2 * Math.sin(i * 1.3), top = Y - 41 + Math.abs(a) * 3; q.drawImage(im, i, 0, 1, 46, Math.round(X + x) + sh, Math.round(top), 2, hh); q.fillStyle = `rgba(14,8,8,${0.12 + 0.42 * a * a + (i % 5 === 0 ? 0.2 : 0)})`; q.fillRect(Math.round(X + x) + sh, Math.round(top), 1, Math.round(hh)); }
  const G = AP_PICS[e.pic], n = G.length, m = G[0].length, z = gone > 0 ? 1.1 + 2.3 * easeOut(gone) : 1, pw = 21 * z, ph = 23 * z, cy = Y - 21 - 22 * gone, k0 = gone > 0 ? gone * 0.9 : 0.6 - 0.55 * g;          // (the picture, up off it and as big as they are)
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { if (G[Math.min(n - 1, Math.floor(y / ph * n))][Math.min(m - 1, Math.floor(x / pw * m))] !== '#') continue; const nn = bzNoise(x / 3.4, (y + t * 40 * gone) / 3.4, 7); if (nn < gone * 1.1) continue; q.fillStyle = AP_FIRE[apTone(clamp(k0 + (nn - 0.5) * 0.5, 0, 1))]; q.fillRect(Math.round(X - pw / 2 + x) + sh, Math.round(cy - ph / 2 + y), 1, 1); }
};
// ---------------------------------------------------------------- Two Brushes: an X off both halves at once, over to them, and it stays on them
FX_KINDS.apX = (q, e, u, dt) => {
  const s = dt / e.D, k = Math.min(1, s), f = easeIn(k) * 0.4 + k * 0.6, old = clamp((dt - e.D - 0.05) / (e.life - e.D - 0.05), 0, 1), x = lerp(e.x0, e.x1, f), y = lerp(e.y0, e.y1, f), L = lerp(17, 30, f) * (1 + old * 0.15);
  const one = (ox, g, ag) => { for (const d of [-1, 1]) { const A = { x: x + ox - e.dir * L * 0.5, y: y - d * L * 0.95 * e.up }, B = { x: x + ox + e.dir * L * 0.62, y: y + d * L * 0.95 * e.up }; apStroke(q, apArc(A.x, A.y, B.x, B.y, d * 6, 10), (d > 0 ? 5 : 3.6) * g * (1 - old * 0.5), { seed: e.seed + d, dry: 0.55, tap: [0.6, 0.2], age: j => old * 1.05 + ag + j * 0.12, cut: old * 0.6 }); } };
  if (s < 1) { one(-e.dir * 14 * k, 0.5, 0.5); one(-e.dir * 7 * k, 0.7, 0.3); } one(0, 1, 0);
};
// ---------------------------------------------------------------- Crossed Out
const AP_SKY = { p0: 0.62, gap: 0.86, dur: 0.82 };          // (when he begins the first of them, from one to the next, and how long one takes)
const apPicC = {};
// one of the party, as big as a house, in ember paint: their own picture caught mid-fight. Their dark parts are left to the dark
// of the sky; the outline, the folds and whatever is pale on them are what the brush puts down
const AP_SIT = { hero: 'followB', mage: 'stormUp', duelist: 'cutF', archer: 'full', healer: 'raise' };
function apPortrait(kind, pose) {
  const key = kind + (pose || '') + (typeof Looks !== 'undefined' ? Looks.key(kind) : ''); if (apPicC[key]) return apPicC[key];
  let st; try { st = inkFigure(kind, pose || AP_SIT[kind] || 'stand'); } catch (er) { st = null; } if (!st || !st.c) return null;
  const W = st.w, H = st.h, D = st.c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, id = new Int32Array(W * H), raw = (x, y) => x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] > 100;
  let best = 0, bn = 0, n = 0; for (let k = 0; k < W * H; k++) { if (id[k] || !raw(k % W, Math.floor(k / W))) continue; const Q = [k]; id[k] = ++n; let m = 0; while (Q.length) { const p = Q.pop(), px = p % W, py = Math.floor(p / W); m++; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const o = (py + dy) * W + px + dx; if (raw(px + dx, py + dy) && !id[o]) { id[o] = n; Q.push(o); } } } if (m > bn) { bn = m; best = n; } }
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && id[y * W + x] === best, lum0 = (x, y) => { const i = (y * W + x) * 4; return 0.3 * D[i] + 0.59 * D[i + 1] + 0.11 * D[i + 2]; };
  let ls = 0, ln = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { ls += lum0(x, y); ln++; } const dk = Math.max(0, ls / ln - 84), lum = (x, y) => Math.max(0, lum0(x, y) - dk);          // (someone pale all over is painted no brighter than the rest)
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const Z = Math.min(3, 132 / (x1 - x0 + 1), 128 / (y1 - y0 + 1)), w = Math.ceil((x1 - x0 + 1) * Z) + 12, h = Math.ceil((y1 - y0 + 1) * Z) + 12, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const fx = (x - 6 + (bzNoise(x / 11, y / 9, 3) - 0.5) * 1.6) / Z, fy = (y - 6 + (bzNoise(x / 9, y / 12, 8) - 0.5) * 1.6) / Z, sx = Math.floor(fx) + x0, sy = Math.floor(fy) + y0; if (!on(sx, sy)) continue;
    const ux = fx - Math.floor(fx), uy = fy - Math.floor(fy), e = 1.7 / Z, edge = (ux < e && !on(sx - 1, sy)) || (ux > 1 - e && !on(sx + 1, sy)) || (uy < e && !on(sx, sy - 1)) || (uy > 1 - e && !on(sx, sy + 1)), l = lum(sx, sy), br = bzNoise(x / 13, y / 1.6, 5);
    const fold = !edge && ((ux > 1 - 1.1 / Z && on(sx + 1, sy) && Math.abs(l - lum(sx + 1, sy)) > 34) || (uy > 1 - 1.1 / Z && on(sx, sy + 1) && Math.abs(l - lum(sx, sy + 1)) > 34)); if (!edge && br < 0.13) continue;
    let v = edge ? 4 : l < 50 ? 0 : l < 92 ? 0.4 : l < 138 ? 0.9 : l < 184 ? 1.5 : l < 222 ? 2.3 : 3; if (fold && l < 172) v = Math.max(v, 2.2); v += (br - 0.5) * (edge ? 1.2 : 0.8); g.fillStyle = AP_FIRE[clamp(Math.round(v), 0, 5)]; g.fillRect(x, y, 1, 1);
  }
  return (apPicC[key] = { c, w, h });
}
const apSkyAt = (e, i) => { const n = e.who.length, m = e.mid; return { x: m + (i - (n - 1) / 2) * 132, y: 168 }; };          // (their feet, on the sky)
FX_KINDS.apSky = (q, e, u, dt, t) => {
  const s = e.V.F ? t - e.a.t0 : dt, fall = e.Lf - e.a.t0 - 1.5, gone = clamp((s - fall) / 0.85, 0, 1);
  e.who.forEach((k, i) => {
    const I = apPortrait(k); if (!I) return; const A = apSkyAt(e, i), f = clamp((s - AP_SKY.p0 - i * AP_SKY.gap) / AP_SKY.dur, 0, 1); if (f <= 0) return; const X = Math.round(A.x - I.w / 2), Y0 = Math.round(A.y - I.h), B = 6, bh = I.h / B, hurt = e.cuts.filter(c => c.i === i && t > c.L).length;
    for (let y = 0; y < I.h; y += 2) {          // laid on in broad strokes, this way and then that, the bristles not quite together
      const b = Math.floor(y / bh), g = clamp(f * (B + 0.25) - b + (hash2(y, 1, i) - 0.5) * 0.2, 0, 1); if (g <= 0) continue; const w = Math.round(I.w * g), sag = gone > 0 ? Math.round(gone * gone * 60 * (0.4 + hash2(y >> 2, 2, i))) : 0; if (gone > 0 && hash2(y, 5, i) < gone * 1.3 - 0.2) continue;
      const sx = b % 2 ? I.w - w : 0; q.globalAlpha = (1 - 0.28 * hurt) * (0.9 + 0.1 * Math.sin(t * 5 + y)); q.drawImage(I.c, sx, y, w, 2, X + sx, Y0 + y + sag, w, 2);
      if (g < 1) { q.globalAlpha = 1; q.fillStyle = AP_FIRE[5]; q.fillRect(X + (b % 2 ? sx - 2 : w - 1), Y0 + y, 4, 2); }
    }
    q.globalAlpha = 1;
    for (let j = 0; j < 5; j++) { const z = n => hash2(j, n, i + 3), d = clamp((s - AP_SKY.p0 - i * AP_SKY.gap - 0.7 - z(1) * 0.8) / 2.4, 0, 1) * (14 + 22 * z(2)) * (1 - gone); for (let y = 0; y < d; y++) { q.fillStyle = AP_FIRE[y > d - 2 ? 4 : 1]; q.fillRect(Math.round(A.x + (z(3) - 0.5) * I.w * 0.6), Math.round(A.y - 6 + y * 0.8), 1, 1); } }
  });
  // and each of them struck through, corner to corner, twice
  for (const c of e.cuts) { const d = t - c.L + 0.13; if (d < 0) continue; const A = apSkyAt(e, c.i), r = c.j ? -1 : 1, old = clamp((d - 0.15) / 1.6, 0, 1) * 0.5 + gone * 0.6; apStroke(q, apArc(A.x - r * 62, A.y - 124, A.x + r * 58, A.y - 4, r * 12, 20), 8.5 * (1 - gone), { b: easeOut(clamp(d / 0.13, 0, 1)), seed: 11 + c.i * 2 + c.j, dry: 0.45, tap: [0.6, 0.4], age: k => old + 0.05 * k, cut: gone }); }
};
// the paint going up off his brush to wherever on the sky he is
FX_KINDS.apSpray = (q, e, u, dt, t) => {
  const s = t - e.a.t0, k0 = (s - AP_SKY.p0) / AP_SKY.gap, i = Math.floor(k0), f = (k0 - i) * AP_SKY.gap / AP_SKY.dur; if (k0 < 0 || i >= e.who.length || f > 1) return; const I = apPortrait(e.who[i]); if (!I) return;
  const A = apSkyAt(e, i), b = Math.min(5, Math.floor(f * 6)), g = f * 6 - b, X = A.x - I.w / 2 + I.w * (b % 2 ? 1 - g : g), Y = A.y - I.h + (b + 0.5) * I.h / 6, P = apPt(e.a, t), p = P.w(P.G.tip);
  for (let j = 0; j < 46; j++) { const z = n => hash2(j, n, 5), h = (z(1) + t * (2.2 + z(2))) % 1, d = Math.sin(Math.PI * h) * (z(3) - 0.5) * 13, x = lerp(p.x, X, h) + d, y = lerp(p.y, Y, h) - 20 * Math.sin(Math.PI * h) + d; q.fillStyle = AP_FIRE[h < 0.3 ? 5 : h < 0.7 ? 4 : 3]; const r = z(4) < 0.4 ? 2 : 1; q.fillRect(Math.round(x), Math.round(y), r, r); }
};
// all of it coming together over one of them, and down
FX_KINDS.apFall = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = e.V.of(e.tgt), X = v ? v.x : e.x, Y = v ? v.y : e.y, g = clamp((T - e.t0) / (e.L - 0.42 - e.t0), 0, 1), dn = clamp((T - e.L + 0.17) / 0.17, 0, 1), S = [], N = 46, n = e.from.length; if (T > e.L) return;
  for (let i = 0; i < N; i++) {
    const z = j => hash2(i, j, 21), o = e.from[i % n], st = z(5) * 0.35, f = smooth(clamp((g - st) / (1 - st), 0, 1)), a = z(1) * TAU + T * 4 * f, R = 24 * Math.sqrt(z(2)), fx = X + Math.cos(a) * R * (1 - dn * 0.45), fy = 74 + Math.sin(a) * R * 0.8, x = lerp(o.x + (z(3) - 0.5) * 66, fx, f) + Math.sin(f * Math.PI) * 26 * (z(4) - 0.5), y = lerp(o.y - 8 - z(4) * 112 + g * 14, fy, f);
    S.push([x, lerp(y, Y - 16 - R * 0.5 + Math.sin(a) * R * 0.5 - (i % 5) * 16 * (1 - dn), dn * dn), lerp(5.5 + 4 * z(6), 11, f) * Math.min(1, dt / 0.25), lerp(0.75, 1.3, f)]);
  }
  bzBlaze(q, S, { t, seed: 12, lick: 14 + 22 * dn, wind: 0.05, big: true });
};
// the line he draws in the dust in front of him, at the end
FX_KINDS.apLastLine = (q, e, u, dt) => apStroke(q, apArc(e.x0, e.y, e.x1, e.y + 1, 1, 8), 2, { b: easeOut(clamp(dt / 0.55, 0, 1)), seed: 3, dry: 0.4, tap: [0.8, 0.3], age: k => clamp(dt / e.life + 0.15 * (1 - k), 0.05, 1) });
for (const k of ['apFuse', 'apSky', 'apLastLine']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- the moves
ART.ashpainter.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return; const id = a.id, T0 = a.t0, B = a.blows, E = B[B.length - 1], live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, T - t, o), sd = k => Math.floor(T0 * 37 + k * 17) & 127;
  const light = (x, y, r, t0, life, al = 0.4) => V.lights.push({ x, y, r, col: [255, 140, 60], a: al * 0.65, t0, life }), shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; };
  const hit = (b, up = 20) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; }, splat = (c, L, R, o) => Fx.kind('apSplat', Object.assign({ x: c.x, y: c.y, fy: c.fy + 3, R, t0: L, life: 0.6, seed: sd(L * 10) }, o)), blaze = (c, L, o) => Fx.kind('apBlaze', Object.assign({ x: c.x, y: c.fy - 3, w: 18, h: 40, t0: L, life: 0.6, seed: sd(L * 7) }, o));
  const sparks = (x, y, L, n, sp = 150, dy = -0.5) => Fx.sparks({ x, y, dx: dir, dy, n, speed: sp, t0: L, tones: AP_SPARK });
  const trail = (k, t0, T1, o = {}) => { if (due('tr' + k, t0)) Fx.kind('pgTrail', Object.assign({ at: T => { const P = apPt(a, T), G = P.G; return [P.w(G.at(G.f + 2)), P.w(G.tip), P.w(G.hand)]; }, t0, T1, tail: 0.24, life: T1 - t0 + (o.tail || 0.24), seed: sd(k), tones: AP_TRAIL }, o)); };
  const stick = (k, t0, T1) => { if (due('st' + k, t0)) Fx.kind('pgTrail', { at: T => { const P = apPt(a, T), G = P.G; return [P.w(G.atL(17)), P.w(G.atL(31)), P.w(G.handL)]; }, t0, T1, tail: 0.2, life: T1 - t0 + 0.2, seed: sd(k), tones: AP_TRAIL }); };
  const drip = (t0, k) => { if (due('dp' + k, t0)) { const P = apPt(a, t0), p = P.w(P.G.mid); Fx.kind('apSplat', { x: p.x, y: p.y + 4, R: 5, w: 1.2, n: 3, a0: 60, a1: 120, fy: av.u.y + 2, t0, life: 0.5, seed: sd(k) }); } };

  if (id === 'apJoin') {
    B.forEach((b, i) => {
      const L = b.L, D = 0.18, c = hit(b); trail(i, L - 0.32, L + 0.02);
      if (due('sw' + i, L - 0.3)) play('apWet', L - 0.3, { i });
      if (c && due('g' + i, L - D)) { const P = apPt(a, L - D), p = P.w(P.G.tip); play('apFling', L - D); Fx.kind('apGob', { x0: p.x, y0: p.y, x1: c.x, y1: c.y, up: i % 2 ? -8 : 20, D, hit: L, t0: L - D, life: D + 0.2, seed: sd(i + 4) }); }
      if (c && live(i) && due('h' + i, L)) { play('apSplash', L, { i }); splat(c, L, 17, { n: 8 }); light(c.x, c.y, 60, L, 0.3); shake(L, 0.8); }
    });
    if (E && due('pl', E.L + 0.28)) play('apTaut', E.L + 0.28);
  }
  if (id === 'apFuse' && B.length) {
    const L0 = T0 + 0.6, touch = T0 + 1.68; trail(0, T0 + 0.5, T0 + 0.8); drip(T0 + 0.2, 1);
    if (due('lash', T0 + 0.5)) { play('apWet', T0 + 0.5, { long: true }); play('apFling', T0 + 0.6); }
    if (due('ln', L0)) {          // the way it goes: from under his brush, through each of them in turn
      const s = apPt(a, touch), p = s.w(s.G.tip), P = [{ x: p.x, y: av.u.y + 1 }]; B.forEach(b => { const c = hit(b); if (c) P.push({ x: c.x, y: c.fy + 3 }); }); const l = P[P.length - 1]; P.push({ x: l.x + dir * 26, y: l.y + 4 });
      for (let i = P.length - 1; i > 0; i--) { const A = P[i - 1], Z = P[i], L = Math.hypot(Z.x - A.x, Z.y - A.y) || 1, w = Math.min(9, L * 0.09); P.splice(i, 0, { x: lerp(A.x, Z.x, 0.33) - (Z.y - A.y) / L * w, y: lerp(A.y, Z.y, 0.33) + (Z.x - A.x) / L * w * 0.6 }, { x: lerp(A.x, Z.x, 0.67) + (Z.y - A.y) / L * w, y: lerp(A.y, Z.y, 0.67) - (Z.x - A.x) / L * w * 0.6 }); }          // (it wanders, as paint does)
      const C = apSmooth(P, 24), N = (P.length - 1) / 3, K = [[touch, 0]].concat(B.map((b, i) => [b.L, (i + 1) / N])); K.push([E.L + 0.14, 1]);
      const front = T => { let k = 0; for (let i = 1; i < K.length; i++) if (T >= K[i - 1][0]) k = lerp(K[i - 1][1], K[i][1], clamp((T - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), 0, 1)); return { k: T < touch ? 0 : Math.max(0.004, k), end: K[K.length - 1][0] }; };
      Fx.kind('apFuse', { P: C, draw: 0.75, front, t0: L0, life: E.L - L0 + 1.9 });
    }
    if (due('tc', touch)) { const P = apPt(a, touch), p = P.w(P.G.tip); play('apCatch', touch); play('apFuseS', touch, { dur: E.L - touch }); blaze({ x: p.x, fy: av.u.y + 2 }, touch, { w: 10, h: 16, r: 6, life: 0.4 }); light(p.x, p.y, 80, touch, 0.4); sparks(p.x, p.y, touch, 9, 120, -1); }
    B.forEach((b, i) => { const L = b.L, c = hit(b); if (c && live(i) && due('h' + i, L)) { play('apBurst', L, { i }); blaze(c, L, { h: 52, r: 11, w: 20 }); splat({ x: c.x, y: c.fy - 3, fy: c.fy }, L, 20, { a0: -170, a1: -10, n: 8 }); light(c.x, c.y, 100, L, 0.45, 0.5); shake(L, 1.8, 0.15); } });
  }
  if (id === 'apDown' && B[0]) {
    const L = B[0].L, c = hit(B[0]); trail(0, L - 0.4, L + 0.03, { tail: 0.3 }); drip(T0 + 0.5, 1); drip(L - 0.3, 2);
    if (due('sw', L - 0.16)) play('apWet', L - 0.16, { big: true });
    if (due('hit', L - 0.09)) { const P = apPt(a, L), p = P.w(P.G.mid), x = c ? c.x + dir * 2 : p.x; Fx.kind('apTall', { x, y0: av.u.y - 168, y1: (c ? c.fy : av.u.y) + 2, dir, t0: L - 0.09, life: 1.15 }); }
    if (c && live(0) && due('h', L)) { play('apSlap', L); splat({ x: c.x, y: c.fy - 2, fy: c.fy + 3 }, L, 34, { a0: -178, a1: -2, n: 12, w: 5.5, sq: 0.7, life: 0.8 }); sparks(c.x, c.fy - 4, L, 12, 190, -0.9); light(c.x, c.y, 120, L, 0.6, 0.5); shake(L, 3.4, 0.24); }
    if (due('sp', L + 0.16)) { play('apCatch', L + 0.16, { big: true }); }
  }
  if (id === 'apDots') {
    const O = [[-4, -30], [5, -15], [0, -40]]; B.forEach((b, i) => {
      const L = b.L, c = hit(b); if (!c) return;
      if (b.def.dot != null) {
        const k = b.def.dot; trail(i, L - 0.13, L + 0.03, { tail: 0.16 }); if (due('sw' + i, L - 0.12)) play('apJab', L - 0.12, { i });
        if (live(i) && due('h' + i, L)) { play('apSplash', L, { i, dry: true }); splat({ x: c.x - dir * O[k][0], y: c.fy + O[k][1], fy: c.fy }, L, 13, { n: 7, a0: dir < 0 ? 110 : -70, a1: dir < 0 ? 250 : 70, life: 0.45 }); shake(L, 1 + k * 0.5); light(c.x, c.y, 50, L, 0.2);
          if (b.grade !== 'clean' || L > t) Fx.kind('apDab', { V, tgt: b.tgt || a.target, ox: -dir * O[k][0], oy: O[k][1], t0: L + 0.02, life: E.L - L, seed: k + 2, dot: b }); }
      } else {
        if (due('tp', L)) { play('apKnock', L); const p = apPt(a, L); Fx.dust({ x: p.x + dir * 14, y: p.y, dir, n: 4, t0: L }); Fx.dust({ x: p.x + dir * 14, y: p.y, dir: -dir, n: 4, t0: L }); shake(L, 1.4); }
        if (live(i) && due('pop', L)) { const D = B.filter(x => x.def.dot != null && x.grade !== 'clean'); D.forEach((x, j) => { const k = x.def.dot, q = { x: c.x - dir * O[k][0], y: c.fy + O[k][1], fy: c.fy }, M = L + j * 0.05; play('apBurst', M, { i: j }); splat(q, M, 23, { n: 9, w: 5 }); light(q.x, q.y, 80, M, 0.35, 0.5); }); if (D.length) { blaze(c, L + 0.04, { h: 46 }); shake(L + 0.05, 1 + D.length * 0.8, 0.2); } }
      }
    });
  }
  if (id === 'apRing' && B.length > 1) {
    const L0 = B[0].L, L1 = B[1].L, A = T0 + 0.4, Z = T0 + 0.92, push = T0 + 1.32, c = hit(B[0]); trail(0, A, Z, { tail: 0.12 });
    if (due('dr', A)) { play('apWet', A, { long: true }); const mid = [0.42, 0.58, 0.7, 0.84].map(k => { const P = apPt(a, T0 + k); return P.w(P.G.tip); }), C = { x: mid.reduce((s, p) => s + p.x, 0) / 4, y: mid.reduce((s, p) => s + p.y, 0) / 4 }; if (c) for (const half of ['f', 'b']) Fx.kind('apHoop', { V, tgt: B[0].tgt || a.target, half, floor: half === 'b', C, x: c.x, y: c.fy, R: 25, dir, T: { a: A, b: Z, push, over: L0 - 0.13, on: L0, in: L1 }, t0: A, life: L1 - A + 0.4 }); }
    if (due('ps', push)) { play('apFling', push, { big: true }); shake(push, 0.6); }
    if (c && live(0) && due('h0', L0)) { play('apSplash', L0); splat({ x: c.x, y: c.fy - 16, fy: c.fy }, L0, 22, { sq: 0.35, n: 9, w: 3 }); light(c.x, c.y, 60, L0, 0.3); shake(L0, 1); }
    trail(1, L1 - 0.12, L1 + 0.04); if (due('ci', L1 - 0.1)) play('apTaut', L1 - 0.1);
    if (c && live(1) && due('h1', L1)) { play('apBurst', L1, { i: 2 }); blaze(c, L1, { h: 54, r: 12 }); splat({ x: c.x, y: c.y, fy: c.fy }, L1, 30, { n: 13, w: 5 }); light(c.x, c.y, 120, L1, 0.5, 0.55); shake(L1, 2.8, 0.22); }
  }
  if (id === 'apCloth' && B.length > 1) {
    const L0 = B[0].L, L1 = B[1].L, c = hit(B[0]), R = T0 + AP_RIP - 0.04;
    if (due('rp', R)) { play('apRip', R); shake(R, 0.9); Fx.kind('apRag', { V, a, tgt: B[0].tgt || a.target, pic: [1, 2, 0][clamp(a.apPic == null ? 2 : a.apPic, 0, 2)], let: T0 + AP_LET, L0, L1, x: c ? c.x : 0, y: c ? c.fy : 0, dir, t0: R, life: L1 - R + 0.42 }); Fx.kind('a2Flakes', { x: av.u.x - dir * 20, y: av.u.y - 70, w: 14, h: 12, n: 12, fy: av.u.y, t0: R, life: 1, seed: 3 }); }
    for (const [i, k] of [0.8, 1.02, 1.28].entries()) if (due('wh' + i, T0 + k)) play('apFlap', T0 + k, { i });
    if (c && live(0) && due('h0', L0)) { play('apWrap', L0); Fx.dust({ x: c.x, y: c.fy, dir, n: 5, t0: L0 }); shake(L0, 1.2); }
    if (due('kn', L1)) play('apKnock', L1);
    if (c && live(1) && due('h1', L1)) { play('apBurst', L1, { i: 3 }); play('apCatch', L1, { big: true }); blaze(c, L1, { h: 60, r: 14, w: 24, life: 0.8 }); splat(c, L1, 34, { n: 12, w: 5 }); Fx.kind('a2Flakes', { x: c.x, y: c.y - 14, w: 26, h: 30, n: 22, fy: c.fy, t0: L1, life: 1.5, seed: 9 }); light(c.x, c.y, 140, L1, 0.6, 0.6); shake(L1, 3.2, 0.25); }
  }
  if (id === 'apCross') B.forEach((b, i) => {
    const L = b.L, D = 0.13, c = hit(b); trail(i, L - 0.28, L - 0.08); stick(i, L - 0.28, L - 0.08); if (due('sw' + i, L - 0.26)) { play('apWet', L - 0.26, { i }); play('apWet', L - 0.2, { i: i + 1 }); }
    if (c && due('go' + i, L - D)) { const P = apPt(a, L - D), p = P.w({ x: 42 + P.G.lean, y: -46 }); Fx.kind('apX', { x0: p.x, y0: p.y, x1: c.x, y1: c.y, dir, up: i % 2 ? -1 : 1, D, hit: L, t0: L - D, life: D + 0.6, seed: sd(i) }); }
    if (c && live(i) && due('h' + i, L)) { play('apSlap', L, { i }); splat(c, L, 22, { n: 9 }); blaze(c, L + 0.03, { h: 34, r: 8, life: 0.45 }); sparks(c.x, c.y, L, 10); light(c.x, c.y, 90, L, 0.35, 0.5); shake(L, 2, 0.16); }
  });
  if (id === 'apSky' && B.length > 1) {
    const who = a.apPics || [], K = B.filter(b => b.def.cut != null), mid = (V.F.units.filter(u => u.side === 'hero').reduce((s, u, i, L) => s + u.x / L.length, 0)) + 34;          // (2026-12-23: 72: the last picture was painted behind the party's panel)
    if (due('sk', T0 + AP_SKY.p0)) { const o = { V, a, who: who.map(u => u.kind), mid, Lf: E.L, cuts: K.map(b => ({ i: b.def.pic, j: b.def.cut, L: b.L })), t0: T0 + AP_SKY.p0 }; Fx.kind('apSky', Object.assign({ life: E.L - T0 - AP_SKY.p0 + 0.1 }, o)); Fx.kind('apSpray', Object.assign({ life: 3 }, o)); a.apO = o; light(mid, 90, 260, T0 + 0.7, 3, 0.2); }
    who.forEach((u, i) => { for (let j = 0; j < 3; j++) { const T = T0 + AP_SKY.p0 + i * AP_SKY.gap + j * 0.27; if (due('st' + i + j, T)) play('apWet', T, { i: (i + j) % 3, sky: true }); } }); trail(0, T0 + 0.5, T0 + 3.3, { tail: 0.4, life: 3.4 });
    K.forEach((b, i) => {
      const L = b.L, c = hit(b), r = b.def.cut ? -1 : 1; trail('c' + i, L - 0.16, L + 0.1, { tail: 0.3 });
      if (due('cw' + i, L - 0.14)) { play('apWet', L - 0.14, { big: true }); play('apTear', L - 0.06, { i }); } if (due('cl' + i, L)) shake(L, 2, 0.16);
      if (c && live(i) && due('h' + i, L)) { play('apSlap', L, { i }); Fx.kind('apX', { x0: c.x, y0: c.y, x1: c.x, y1: c.y, dir: r * dir, up: 1, D: 0.01, hit: L, t0: L, life: 0.5, seed: sd(i) }); splat(c, L, 22, { n: 8 }); light(c.x, c.y, 90, L, 0.3, 0.5); }
    });
    const L = E.L, c = hit(E), G0 = L - 1.5;
    if (c && a.apO && due('fl', G0)) { play('apGather', G0, { dur: 1.3 }); Fx.kind('apFall', { V, tgt: E.tgt, x: c.x, y: c.fy, L, from: who.map((u, i) => apSkyAt(a.apO, i)), t0: G0, life: 1.6 }); light(c.x, 80, 220, G0 + 0.5, 1.1, 0.35); }
    trail('f', L - 0.2, L + 0.06, { tail: 0.3 }); if (due('dn', L - 0.2)) play('apWet', L - 0.2, { big: true });
    if (c && due('hf', L)) { play('apSlam', L); splat({ x: c.x, y: c.fy - 4, fy: c.fy + 4 }, L, 62, { a0: -185, a1: 5, n: 17, w: 8, sq: 0.8, life: 1 }); for (const [d, k] of [[0, 1], [-20, 0.7], [20, 0.7]]) Fx.kind('apBlaze', { x: c.x + d, y: c.fy + (d ? 3 : -2), w: 26 * k, h: 92 * k, r: 18 * k, t0: L + Math.abs(d) * 0.002, life: 0.95, seed: 5 + d }); sparks(c.x, c.fy - 8, L, 26, 260, -1.1); light(c.x, c.y, 260, L, 0.9, 0.8); shake(L, 5.5, 0.4); Fx.kind('a2Flakes', { x: c.x, y: c.fy - 60, w: 80, h: 60, n: 50, fy: c.fy + 6, t0: L + 0.15, life: 2.2, seed: 4 }); }
    if (due('br', L + AP_BREAK)) { const P = apPt(a, L + AP_BREAK), p = P.w(P.G.at(-12)); play('apSnapB', L + AP_BREAK); sparks(p.x, p.y, L + AP_BREAK, 16, 170, -0.8); splat({ x: p.x, y: p.y, fy: av.u.y + 2 }, L + AP_BREAK, 13, { n: 7, w: 2.4 }); light(p.x, p.y, 80, L + AP_BREAK, 0.4, 0.5); shake(L + AP_BREAK, 2.2, 0.18); }
  }
};
// a dot struck away clean leaves nothing on them
{ const f0 = FX_KINDS.apDab; FX_KINDS.apDab = (q, e, u, dt, t) => { if (e.dot && e.dot.grade === 'clean') return; f0(q, e, u, dt, t); }; }
// the line between them: there as long as the fight says so
{
  const db = ART.ashpainter.drawBack;
  ART.ashpainter.drawBack = function (q, v, t) {
    const F = View.F, L = F && F.apLine; if (db) db.call(this, q, v, t);
    if (L && (!View.apL || View.apL.of !== L)) { const o = { V: View, ids: L.ids.slice(), pulse: [], t0: t, life: 1e6 }; View.apL = { of: L, E: ['b', 'f'].map(half => Fx.kind('apLine', Object.assign({ half, floor: half === 'b' }, o))), pulse: o.pulse }; }
  };
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e); if (!e.type || e.type.slice(0, 2) !== 'ap') return r; const t = e.t == null ? this.F.t : e.t;
    if (e.type === 'apShare') { this.num(e.unit, null, 0, e.dmg, 'tick', t + 0.12, { by: e.from }); if (this.apL) this.apL.pulse.push({ t, from: e.from.id }); const v = this.of(e.unit); if (v) Fx.kind('apSplat', { x: v.x, y: v.u.y - 17, fy: v.u.y, R: 12, n: 6, w: 2.6, t0: t + 0.16, life: 0.4, seed: 4 }); Sfx.play('apPull', 0.04); }
    if (e.type === 'apJoined') Sfx.play('apTaut', 0);
    if (e.type === 'apUnjoin' && this.apL) { for (const x of this.apL.E) { x.end = t; x.life = t - x.t0 + 0.5; } Sfx.play('apSnapL', 0); const E = apLineEnds({ V: this, ids: e.ids }); if (E.length > 1) Fx.sparks({ x: (E[0].x + E[1].x) / 2, y: (E[0].y + E[1].y) / 2 + 4, dx: 0, dy: -0.6, n: 14, speed: 130, t0: t, tones: AP_SPARK }); this.apL = null; }
    return r;
  };
}
// ---------------------------------------------------------------- Crossed Out: the camera goes out to the whole sky, and it gets dark so that only the pictures are lit
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1))), is = a => a.id === 'apSky' && a.blows.length > 1, EL = a => a.blows[a.blows.length - 1].L - a.t0, R0 = View.rate0;
  ART.ashpainter.cineCam = function (V, a, t, c) {
    if (!is(a) || Settings.motion === 'reduced') return null; const s = t - a.t0, L = EL(a), h = V.F.units.filter(u => u.side === 'hero'), mx = h.reduce((k, u) => k + u.x / h.length, 0), k = win(s, 0.1, L + 0.6, 0.7, 0.7); if (k <= 0) return null; const tg = a.blows[a.blows.length - 1].tgt, f = smooth(clamp((s - L + 1.1) / 0.8, 0, 1));
    let x = mx + 92, y = 180, z = 1.0; x = lerp(x, (tg ? tg.x : mx) + 40, f); z = lerp(z, 1.14, f); y = lerp(y, 196, f);
    return { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) };
  };
  ART.ashpainter.cineDark = function (V, a, t) { if (!is(a)) return 0; const s = t - a.t0, L = EL(a); return 0.66 * win(s, 0.3, L - 0.05, 0.7, 0.5); };
  View.rate0 = function (t) { const r = R0.call(this, t), a = this.F && this.F.act; if (!a || !is(a) || Settings.motion === 'reduced') return r; const s = t - a.t0, L = EL(a); return r * lerp(1, 0.4, win(s, L + 0.01, L + 0.13, 0.02, 0.15)); };
}
// ---------------------------------------------------------------- his entrance and his fall
// He walks on with the frame swaying, stops, and the cloths swing on past him. He reaches back and stills one, then looks them over.
ARRIVE.ashpainter = {
  len: 2.7, keys: [[0, 'apArWalk', 0], [1.5, 'apArWalk', 0], [1.68, 'apArStop', 0.18, 'out'], [2.1, 'apArLook', 0.4], [2.35, 'apArLook', 0], [2.7, 'idle', 0.35]],
  at(v, s) { return { dx: s < 1.6 ? lerp(LIFE.edge(v, 90), 0, 1 - Math.pow(1 - clamp(s / 1.6, 0, 1), 1.2)) : 0 }; },
  cues: [[1.66, (V, v, t) => { Sfx.play('apKnock'); for (const d of [-1, 1]) Fx.dust({ x: v.u.x + d * 8, y: v.u.y, dir: d, n: 4, t0: t }); }], [1.75, () => Sfx.play('apFlap')], [2.15, () => Sfx.play('apFlap', 0, { i: 1 })]],
};
AP_POSES.apArWalk = Object.assign({}, AP_POSES.apWalk, { adv: 0 });
// Jolted, he sways and goes down on both knees. The cloths on his back catch. He puts a finger in the dust, draws one last short
// line between himself and them, and bows over it, and the fire goes out of the brush.
FALL.ashpainter = {
  len: 3, lie: 0.2, keys: [[0, 'apFlJolt', 0.1, 'out'], [0.2, 'apFlJolt', 0], [0.6, 'apFlSway', 0.38], [0.95, 'apFlKnee', 0.3, 'in'], [1.35, 'apFlMark', 0.38], [1.9, 'apFlMark2', 0.5], [2.6, 'apFlBow', 0.55]],
  cues: [[0.05, () => Sfx.play('apRip', 0, { soft: true })],
    [0.95, (V, v, t) => { Sfx.play('apSlap', 0, { soft: true }); V.shake = { t0: t, amp: 1.6, dir: 1, len: 0.16 }; for (const s of [-1, 1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: s, n: 5, t0: t }); }],
    [1.0, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('apCatch', 0, { big: true }); v.apBurnt = t; for (let i = 0; i < 3; i++) Fx.kind('apBlaze', { x: v.u.x - d * (2 + i * 13), y: v.u.y - 26, w: 18, h: 34, r: 10, t0: t + i * 0.1, life: 1.1, seed: i + 2 }); Fx.kind('a2Flakes', { x: v.u.x - d * 14, y: v.u.y - 40, w: 34, h: 30, n: 34, fy: v.u.y + 2, t0: t + 0.2, life: 2, seed: 7 }); V.lights.push({ x: v.u.x - d * 14, y: v.u.y - 46, r: 110, col: [255, 150, 70], a: 0.5, t0: t, life: 1.1 }); }],
    [1.36, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('apWet', 0, { i: 0, sky: true }); Fx.kind('apLastLine', { x0: v.u.x + d * 33, x1: v.u.x + d * 14, y: v.u.y + 1, t0: t, life: 4 }); }],
    [2.5, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('apOut'); Fx.kind('a2Flakes', { x: v.u.x + d * 6, y: v.u.y - 30, w: 22, h: 36, n: 30, dir: -d * 3, fy: v.u.y + 2, t0: t, life: 2, seed: 9 }); }]],
};

// ---------------------------------------------------------------- his icon
(function apIcons() {
  if (typeof STATUS_ART === 'undefined') { if (typeof document !== 'undefined' && !apIcons.n) { apIcons.n = 1; document.addEventListener('DOMContentLoaded', apIcons); } return; }
  STATUS_ART.apJoined = { pal: { a: '#fff2c0', b: '#ff8a24', c: '#b83208' }, rows: ['.bb....', 'baab...', 'baab...', '.bbcc..', '..ccbb.', '...baab', '...baab', '....bb.'] };
})();

// ---------------------------------------------------------------- sounds: a wet brush dragged, paint slapped down, a soft whump as it catches, cloth, a knock of wood
Object.assign(SOUNDS, {
  apStep(S, t) { S.thump(t, { f0: 92, f1: 44, dur: 0.14, gain: 0.12 }); S.debris(t + 0.02, 3, 0.08, 900, 2100, 0.016); S.burst(t + 0.05, { dur: 0.03, f: 620, q: 2, gain: 0.03 }); },
  apWet(S, t, o = {}) { const d = o.long ? 0.6 : o.big ? 0.36 : 0.26, f = 1 + 0.12 * (o.i || 0), g = o.sky ? 0.7 : 1; S.noise(t, d, { filter: 'bandpass', f0: 520 * f, f1: 1500 * f, gain: 0.17 * g, attack: d * 0.35 }); S.scrape(t + d * 0.2, { dur: d * 0.8, f0: 900 * f, f1: 420 * f, q: 1.4, gain: 0.05 * g, flutter: 90 }); if (o.big) S.swish(t, { dur: 0.3, f0: 160, fp: 800, f1: 260, q: 0.8, gain: 0.2, peak: 0.7 }); },
  apFling(S, t, o = {}) { S.swish(t, { dur: 0.18, f0: 380, fp: o.big ? 900 : 1500, f1: 600, q: 1, gain: 0.14, peak: 0.4 }); S.burst(t, { dur: 0.03, f: 700, q: 1.2, gain: 0.08 }); },
  apSplash(S, t, o = {}) { S.burst(t, { dur: 0.05, f: o.dry ? 1100 : 700, q: 0.8, gain: 0.22 }); S.noise(t, 0.16, { filter: 'lowpass', f0: 1700, f1: 320, gain: 0.16, attack: 0.004 }); S.thump(t, { f0: 190 - 12 * (o.i || 0), f1: 70, dur: 0.12, gain: 0.2 }); },
  apSlap(S, t, o = {}) { const g = o.soft ? 0.5 : 1; S.thump(t, { f0: 160, f1: 40, dur: 0.26, gain: 0.4 * g }); S.burst(t, { dur: 0.05, f: 900, q: 0.7, gain: 0.26 * g }); S.noise(t, 0.3, { filter: 'lowpass', f0: 2200, f1: 260, gain: 0.2 * g, attack: 0.004 }); },
  apCatch(S, t, o = {}) { const b = o.big; S.fire(t, { dur: b ? 0.9 : 0.5, f0: 260, fp: b ? 2400 : 1700, f1: 260, gain: b ? 0.24 : 0.14, attack: 0.05, peak: 0.2, lick: 6 }); S.thump(t + 0.02, { f0: 110, f1: 48, dur: 0.26, gain: b ? 0.26 : 0.14 }); },
  apFuseS(S, t, o = {}) { const d = o.dur || 1.5; S.noise(t, d, { filter: 'highpass', f0: 3200, f1: 5400, gain: 0.05, attack: 0.05 }); S.fire(t, { dur: d, f0: 400, fp: 1600, f1: 900, gain: 0.09, attack: 0.1 }); },
  apBurst(S, t, o = {}) { S.thump(t, { f0: 150 - 9 * (o.i || 0), f1: 40, dur: 0.28, gain: 0.34 + 0.03 * (o.i || 0) }); S.fire(t, { dur: 0.6, f0: 320, fp: 2600, f1: 260, gain: 0.22, attack: 0.01, peak: 0.1, lick: 7 }); S.burst(t, { dur: 0.04, f: 1400, q: 0.8, gain: 0.16 }); },
  apJab(S, t, o = {}) { S.swish(t, { dur: 0.14, f0: 300, fp: 1300 + 160 * (o.i || 0), f1: 600, q: 1, gain: 0.16, peak: 0.6 }); },
  apKnock(S, t) { S.thump(t, { f0: 230, f1: 120, dur: 0.09, gain: 0.3 }); S.burst(t, { dur: 0.02, f: 1500, q: 2.5, gain: 0.2 }); S.ring(t, { f: 410, dur: 0.12, gain: 0.04, parts: [1, 2.2] }); },
  apTaut(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 130, f1: 262, gain: 0.12, attack: 0.02 }); S.ring(t + 0.1, { f: 262, dur: 0.6, gain: 0.07, parts: [1, 2.01, 3.02] }); S.noise(t, 0.14, { filter: 'bandpass', f0: 700, f1: 2100, gain: 0.08, attack: 0.04 }); },
  apPull(S, t) { S.tone(t, 0.22, { type: 'triangle', f0: 262, f1: 196, gain: 0.1, attack: 0.004 }); S.burst(t + 0.12, { dur: 0.03, f: 900, q: 1, gain: 0.1 }); },
  apSnapL(S, t) { S.burst(t, { dur: 0.02, f: 2600, q: 1.4, gain: 0.24 }); S.tone(t, 0.3, { type: 'triangle', f0: 392, f1: 98, gain: 0.12, attack: 0.002 }); S.debris(t + 0.04, 10, 0.3, 1200, 3200, 0.03); },
  apRip(S, t, o = {}) { const g = o.soft ? 0.5 : 1; S.noise(t, 0.24, { filter: 'bandpass', f0: 1200, f1: 3600, gain: 0.22 * g, attack: 0.01 }); S.scrape(t, { dur: 0.22, f0: 1400, f1: 3000, q: 1.5, gain: 0.1 * g, flutter: 120 }); },
  apFlap(S, t, o = {}) { S.noise(t, 0.16, { filter: 'lowpass', f0: 500 + 90 * (o.i || 0), f1: 180, gain: 0.2, attack: 0.03 }); S.swish(t, { dur: 0.2, f0: 160, fp: 520, f1: 200, q: 0.8, gain: 0.12, peak: 0.5 }); },
  apWrap(S, t) { S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.26, attack: 0.004 }); S.thump(t, { f0: 130, f1: 60, dur: 0.14, gain: 0.2 }); for (let i = 0; i < 3; i++) S.noise(t + 0.08 + i * 0.06, 0.06, { filter: 'bandpass', f0: 600, f1: 900, gain: 0.07, attack: 0.01 }); },
  apTear(S, t, o = {}) { S.noise(t, 0.4, { filter: 'bandpass', f0: 700, f1: 2600 + 200 * (o.i || 0), gain: 0.16, attack: 0.02 }); S.swell(t, 0.3, { f0: 90, f1: 300, gain: 0.07 }); },
  apGather(S, t, o = {}) { const d = o.dur || 1.3; S.fire(t, { dur: d, f0: 180, fp: 900, f1: 1900, gain: 0.18, attack: d * 0.6 }); S.tone(t, d, { type: 'sawtooth', f0: 55, f1: 110, gain: 0.05, attack: d * 0.7 }); S.swell(t + d * 0.3, d * 0.7, { f0: 110, f1: 880, gain: 0.08 }); },
  apSlam(S, t) { S.thump(t, { f0: 120, f1: 26, dur: 0.7, gain: 0.6 }); S.burst(t, { dur: 0.08, f: 800, q: 0.7, gain: 0.32 }); S.fire(t, { dur: 1.4, f0: 240, fp: 3000, f1: 180, gain: 0.34, attack: 0.01, peak: 0.08, lick: 9 }); S.debris(t + 0.06, 26, 0.8, 500, 2400, 0.06); },
  apSnapB(S, t) { S.burst(t, { dur: 0.02, f: 1900, q: 1.5, gain: 0.34 }); S.burst(t + 0.03, { dur: 0.03, f: 1100, q: 1.2, gain: 0.24 }); S.thump(t, { f0: 260, f1: 90, dur: 0.14, gain: 0.34 }); S.debris(t + 0.04, 9, 0.2, 900, 2600, 0.04); },
  apOut(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 5200, f1: 1800, gain: 0.06, attack: 0.02 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 700, f1: 160, gain: 0.08, attack: 0.1 }); },
});
