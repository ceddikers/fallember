'use strict';
// THE BLACK PEACOCK WITH ITS FAN UP: the fan and its other half in the glass, how it opens and shuts, every attack it has from then on, EVERY EYE and the glass breaking, how it comes and how it goes (docs/plan/88-arena-salt-glass-last.md 5.5). Moves: ar-peacock-moves.js. Its body: ar-peacock.js. Eyes, beams and the floor: ar-peacock-fx.js. The fan's pictures: js/fields-arena-glass.js. Loads after ar-peacock-fx.js.
//
// The fan is painted once, in 30 pieces (ten parts, three rows each) and two more. As long as it only stands there it's one picture (pckFanPic). When it moves, S.fan says how, and the pieces are drawn one by one:
//   S.fan = { A: how far it's open (degrees to both sides, 90 is all of it) | hand: 0..1 opening from the right to the left like a hand fan | R: [k, k, k] how far out each row is | mid: how big the middle one is, midA: how far that leans } or null
const PCK_MY = 222;          // (where the glass mirrors it)
const pckBig = (() => { const L = Array.from({ length: 10 }, (_, p) => { const E = PCK_FAN.L.filter(e => e.p === p); return E.reduce((s, e) => s + e.th, 0) / E.length; }); return L; })();          // (which way each part points)
const PCK_FB = { c: null, k: null };
// all of it as it is now: the parts it has lost missing, the eyes that are shut for good dead
function pckFanPic(u) {
  const P = FIELDS.arglass.parts, k = u.pckP.join() + '|' + Object.keys(u.pckX).join(); if (PCK_FB.k === k && PCK_FB.c) return PCK_FB.c; if (!PCK_FB.c) { PCK_FB.c = document.createElement('canvas'); PCK_FB.c.width = AW + 16; PCK_FB.c.height = 246; } PCK_FB.k = k; const g = PCK_FB.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, AW + 16, 246); g.setTransform(1, 0, 0, 1, 8, 8);
  for (let r = 2; r >= 0; r--) for (let p = 0; p < 10; p++) { const s = P.fan[p][r]; if (s && !u.pckP.includes(p)) g.drawImage(s.c, s.x, s.y); } g.drawImage(P.root.c, P.root.x, P.root.y); g.drawImage(P.mid.c, P.mid.x, P.mid.y); for (const e in u.pckX) pckDead(g, u, +e); return PCK_FB.c;
}
const pckDead = (g, u, e) => { if (!(e >= 0) || (e < 100 && u.pckP.includes(pckPart(e)))) return; const E = pckFanAt(e); pckEyeDraw(g, E.x, E.y, E.w, E.th * D2R * 0.5, { k: 'dead' }); };
// how a part of it is turned and pulled in: { a degrees, sx across, sy along, on }
function pckPartOf(f, p, r) {
  const th = pckBig[p]; let a = 0, sx = 1, sy = f.R ? f.R[r] : 1, on = true; if (f.A != null && f.A < 89) { const o = Math.abs(th) - f.A; if (o > 0) { a = -Math.sign(th) * o; sx = lerp(1, 0.2, clamp(o / 14, 0, 1)); on = o < 34 && f.A > 2.5; } } if (f.hand != null) { const u = clamp((f.hand * 1.62 - (9 - p) * 0.069), 0, 1), e = u < 1 ? 1 - Math.pow(1 - u, 2.4) * Math.cos(u * 3.4) : 1; a = lerp(86 - th, 0, e); sy *= lerp(0.46, 1, Math.min(1, e)); sx = lerp(0.3, 1, clamp(e, 0, 1)); on = f.hand > 0; } if (f.fall && f.fall.p === p) on = false; return { a, sx, sy, on, th };
}
const pckTurned = (g, th, m) => { g.translate(PCKF.c[0], PCKF.c[1]); g.rotate((m.a + th) * D2R); g.scale(m.sx, m.sy); g.rotate(-th * D2R); g.translate(-PCKF.c[0], -PCKF.c[1]); };
function pckFanMove(g, u, f) {
  const P = FIELDS.arglass.parts; g.imageSmoothingEnabled = false; const ord = f.hand != null ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [5, 4, 6, 3, 7, 2, 8, 1, 9, 0]; for (let r = 2; r >= 0; r--) for (const p of ord) { const s = P.fan[p][r]; if (!s || u.pckP.includes(p)) continue; const m = pckPartOf(f, p, r); if (!m.on || m.sy < 0.05) continue; g.save(); pckTurned(g, m.th, m); g.drawImage(s.c, s.x, s.y); for (const e in u.pckX) if (e < 100 && pckPart(+e) === p && pckFanRow(pckFanAt(+e)) === r) pckDead(g, u, +e); g.restore(); }
  g.drawImage(P.root.c, P.root.x, P.root.y); const k = f.mid ?? 1; if (k > 0.05) { g.save(); pckTurned(g, 0, { a: f.midA || 0, sx: Math.min(1, k * 1.2), sy: k }); g.drawImage(P.mid.c, P.mid.x, P.mid.y); if (u.pckX[100]) pckDead(g, u, 100); g.restore(); }
}
// where an eye of it is right now
function pckFanSpot(S, e) {
  const E = pckFanAt(e), f = S.fan; let { x, y } = E, a = E.th * D2R * 0.5; if (f) { const m = e === 100 ? { a: f.midA || 0, sx: 1, sy: f.mid ?? 1, th: 0 } : pckPartOf(f, E.p, pckFanRow(E)), b = m.th * D2R, X = x - PCKF.c[0], Y = y - PCKF.c[1], along = X * Math.sin(b) - Y * Math.cos(b), across = X * Math.cos(b) + Y * Math.sin(b), d = b + m.a * D2R; x = PCKF.c[0] + along * m.sy * Math.sin(d) + across * m.sx * Math.cos(d); y = PCKF.c[1] - along * m.sy * Math.cos(d) + across * m.sx * Math.sin(d); a += m.a * D2R; } return { x, y: y + (S.sag ? 8 * S.sag * clamp((222 - y) / 200, 0, 1) : 0), w: E.w, a, on: !f || e === 100 || pckPartOf(f, E.p, pckFanRow(E)).on };
}
PCK_SPOT = (S, Q) => { const p = pckFanSpot(S, Q.e); return Q.m ? { x: p.x, y: 2 * PCK_MY - p.y, w: p.w * 1.08, a: -p.a } : { x: p.x, y: p.y, w: p.w * 1.08, a: p.a }; };
// ---------------------------------------------------------------- how it stands right now
const pckZ = (S, t) => { const a = S.a, T = S.M && S.M.T && S.M.T[S.M.T.length - 1]; return T == null || S.s < T - 1e-6 ? -1 : a && a.done && a.lastL ? Math.max(S.s - T, t - a.lastL) : S.s - T; };          // (since the last hit, whatever anybody does after that)
PCK_MORE.push((S, v, t) => {
  const u = v.u, H = PCK_HALF, U = PCK_ULT, s = S.s, { th } = S.P, m = ((th % 360) + 360) % 360; S.over = m > 195 && m < 345; S.fan = null; S.lampK = u.pckUp ? 0 : 1; S.dusk = u.pckUp ? 1 : 0; S.seaK = u.pckSea ? 1 : 0; S.wake = null; S.z = pckZ(S, t); S.sag = u.pckUp ? S.dz : 0; if (u.pckSea) S.refl = 0; S.vv = u.pckUp ? 0.9 : 0; S.noFan = !u.pckUp;
  if (S.id === 'fan') { S.lampK = s < H.dark ? 1 : s < H.dark + 0.4 ? [0.2, 0.75, 0.1, 0.4, 0][Math.min(4, Math.floor((s - H.dark) / 0.08))] : 0; S.dusk = smooth(clamp((s - H.dark) / 0.5, 0, 1)); S.noTail = s > H.rise + 0.02; S.noFan = s < H.rise; const k = (s - H.rise) / (H.wide - H.rise); if (k < 1.4) S.fan = { hand: clamp(k, 0.001, 1.4) / 1.02, midA: 86 * (1 - AR_EASE.over(clamp((k - 0.4) / 0.55, 0, 1))), mid: lerp(0.4, 1, smooth(clamp((k - 0.3) / 0.6, 0, 1))) }; S.vv = 0.9 * S.dusk; if (s > H.blink - 0.05) S.wake = (e, E) => { const w = H.blink + 0.95 * Math.hypot((E.x - 398) / 400, (E.y - 130) / 220) + 0.12 * hash2(e, 3, 88), z = s - w, d = 0.42 + 0.3 * hash2(e, 4, 88); return z < 0 || z > d + 0.14 ? 0 : Math.min(z / 0.12, 1, (d + 0.14 - z) / 0.14); }; }
  if (S.id === 'every') {
    const row = r => { const a = U.rows[r], q = clamp((s - a) / 0.8, 0, 1), d = [0.3, 0.17, 0.1][r]; return s < a ? lerp(1, d, smooth(clamp((s - U.fold) / 0.75, 0, 1))) : lerp(d, 1, 1 - Math.pow(1 - q, 2.6) * Math.cos(q * 3.6)); }, z = S.z; if (s < U.rows[2] + 0.85) S.fan = { R: [row(0), row(1), row(2)], mid: Math.max(0.3, row(2)) };
    if (s > U.shut) { const c = smooth(clamp((s - U.shut) / (U.one - U.shut), 0, 1)), o = z > U.up ? AR_EASE.over(clamp((z - U.up) / 0.75, 0, 1)) : 0; if (o < 1) S.fan = { A: lerp(lerp(89, 0, c), 89, clamp(o, 0, 1)), mid: lerp(lerp(1, 0.72, smooth(clamp((s - U.one + 0.35) / 0.35, 0, 1))), 1, clamp(o, 0, 1)) }; S.refl = 0; }
    if (z > U.crack) S.seaK = clamp((z - U.crack - 0.1) / 0.95, 0, 1);
  }
  if (S.id === 'mid' && S.M.Q[0]) { const q = S.M.Q[0]; S.wake = e => { if (e === 100) return 0; const w = q.at + 0.16 + 0.42 * hash2(e, 5, 88); return clamp((s - w) / 0.12, 0, 1) * clamp((q.T + 0.42 + 0.3 * hash2(e, 6, 88) - Math.max(s, S.z >= 0 ? q.T + S.z : 0)) / 0.12, 0, 1); }; S.wakeAt = pckAimAt(S, 0); } else S.wakeAt = null;
  if (S.id === 'fall') pckFallNow(S, u, s);
  // (nothing going on: now and then one of them opens, gray, and shuts again)
  if (!S.wake && u.pckUp && !S.M && S.id !== 'fall' && !S.fan) S.wake = e => { const h = hash2(e, 7, 88), p = (t * 0.13 + h * 9) % 1, n = Math.floor(t * 0.13 + h * 9), on = hash2(e, n, 89) > 0.9; return on ? clamp(Math.min(p / 0.03, (0.3 - p) / 0.04), 0, 1) : 0; };
});
// ---------------------------------------------------------------- into the picture: the sky, the fan, its eyes
function pckGray(q, S, v, my) {
  if (!S.wake) return; const u = v.u, G = S.wakeAt || { x: 236, y: 270 }; for (let e = 0; e <= 100; e++) { if (u.pckX[e] || (e < 100 && u.pckP.includes(pckPart(e)))) continue; const E0 = pckFanAt(e), o = S.wake(e, E0); if (o <= 0.05) continue; const E = pckFanSpot(S, e), y = my ? 2 * PCK_MY - E.y : E.y, a = my ? -E.a : E.a; if (!E.on || y > 372 || y < -12) continue; const d = Math.atan2(G.y - y, G.x - E.x) - a; pckEyeDraw(q, E.x, y, E.w, a, { k: 'shut', open: o, lx: Math.cos(d), ly: Math.sin(d) }); }
}
function pckFanShow(q, S, u, sag) { if (S.fan) { pckFanMove(q, u, S.fan); return; } const c = pckFanPic(u); if (sag > 0) { q.save(); q.imageSmoothingEnabled = false; q.translate(PCKF.c[0], PCKF.c[1]); q.scale(1 + 0.02 * sag, 1 - 0.05 * sag); q.translate(-PCKF.c[0], -PCKF.c[1]); q.drawImage(c, -8, -8); q.restore(); } else q.drawImage(c, -8, -8); }
const PCK_FALLP = { p: -1, t0: -9 };
function pckSky(q, v, S, t) {
  const P = FIELDS.arglass.parts, u = v.u; if (!P || S.dusk <= 0) return; q.save(); q.globalAlpha = S.dusk; q.drawImage(P.dusk[0], -8, -8); q.restore(); if (S.noFan) return; const kick = S.kick && t - S.kick.t0 < 0.3 && t >= S.kick.t0 ? S.kick.a * Math.exp(-(t - S.kick.t0) * 13) : 0; q.save(); if (kick > 0.4) q.translate(Math.round(S.kick.dx * kick), Math.round(-kick)); pckFanShow(q, S, u, S.sag); pckGray(q, S, v, false); pckToppling(q, u, t); if (S.M && S.M.up && S.M.Q) S.M.Q.forEach((Q, i) => { if (!Q.m) { const E = pckEyeSpot(S, i, t), z = pckSince(S, Q); if (E && E.x > PCK_CUT && z > -0.05 && z < 0.42) { const p = pckThroughYou(E, pckAimAt(S, i)); pckBeam(q, E.x, E.y, p.x, p.y, z, { mid: 14, edges: 9, stare: 5 }[S.M.id] || 6); } pckEyeShow(q, S, i, t); } }); q.restore();
}
// the other half of it, in the glass
PCK_UNDERS.push((q, S, v, t) => {
  const P = FIELDS.arglass.parts, u = v.u; if (!P) return; if (S.dusk > 0) { q.save(); q.globalAlpha = S.dusk; q.drawImage(P.dusk[1], -8, PCKF.hz); q.restore(); }
  if (S.seaK < 1 && !S.noFan) { q.save(); q.beginPath(); q.rect(-8, PCK_MY, AW + 16, AH); q.clip(); q.save(); q.globalAlpha = 0.5; q.transform(1, 0, 0, -1, 0, 2 * PCK_MY); pckFanShow(q, S, u, S.sag); q.restore(); q.globalAlpha = 0.6; pckGray(q, S, v, true); q.globalAlpha = 1; if (S.M && S.M.up && S.M.Q) S.M.Q.forEach((Q, i) => { if (Q.m) pckDeep(q, S, v, t, i); else { const st = pckEyeState(S, Q, i), E = pckEyeSpot(S, i, t); if (st && E && 2 * PCK_MY - E.y < 366) { q.globalAlpha = 0.3; st.lx = -0.8; st.ly = 0; pckEyeDraw(q, E.x, 2 * PCK_MY - E.y, E.w, -E.a, st); q.globalAlpha = 1; } } }); q.restore(); }
  if (S.seaK > 0) pckSea(q, S, t);
});
// ---------------------------------------------------------------- one that's in the glass: its eye, the line and the beam, as far as they're under the floor
const pckHole = g => ({ x: g.x + 22, y: g.y + 2 }), PCK_MID3 = { x: 218, y: 290 };
function pckDeep(q, S, v, t, i) {
  const M = S.M, Q = M.Q[i], st = pckEyeState(S, Q, i), E = pckEyeSpot(S, i, t); if (!E) return; const h = Q.who ? pckHole(Q.who) : PCK_MID3, z2 = pckSince(S, Q); if (st && st.z < 0) pckSight(q, E.x, E.y, h.x, h.y, st.near, t, i); if (z2 > -0.05 && z2 < 0.42) pckBeam(q, E.x, E.y, h.x, h.y, z2, Q.who ? 7 : 10); pckEyeShow(q, S, i, t);
}
Object.assign(PCK_LINES, {
  whole: pckLineBeam(6), edges: pckLineBeam(9), mid: pckLineBeam(14),
  // out of the floor and through you
  below: (q, S, v, t, i, st, E, g) => { const z = pckSince(S, S.M.Q[i]); if (!E) return; const h = pckHole({ x: g.x, y: g.fy }); if (st && st.z < 0) pckSight(q, h.x, h.y, g.x, g.y, st.near, t, i); if (z > -0.05 && z < 0.42) pckBeam(q, h.x, h.y, g.x - 28, g.fy - 50, z, 7); },
  every: (q, S, v, t, i, st, E, g) => { const Q = S.M.Q[i]; if (!Q.m) return pckLineBeam(6)(q, S, v, t, i, st, E, g); },
});
// (from the fan the line stays off the ones it isn't for: it only starts at the eye)
// THE LAST OF THEM: out of the floor, under all three of you. The dark slit in the middle of it is where you're standing
const PCK_COL = {}; function pckColPic(w) {
  if (PCK_COL[w]) return PCK_COL[w]; const H = 300, c = arPaint(2 * w + 1, H, w, 0), B = PCK_BLUE; for (let j = 0; j < H; j++) for (let i = -w; i <= w; i++) {
    const a = Math.abs(i) / w, u = ((j + 300 - a * 46) % 30) / 30, e = 0.8 + 0.2 * Math.pow(u, 1.5); let v = -1; if (a > e) { if (a > e + 0.03 || hash2(i, j >> 2, 43) > 0.6) continue; v = 1; } else if (a < 0.5) { if ((i + 400) % 13 < 1 && hash2(i, j >> 3, 44) > 0.35) v = 2; else if (bayer(i, j) < 0.55) v = 0; else continue; } else if (a < 0.53) v = 5; else if (a < 0.56) v = 4; else if (a < 0.6) v = 3; else if (a < 0.67) v = (j + Math.abs(i)) % 11 < 3 ? 2 : 0; else if (a < 0.7) v = 4; else if (a < 0.75) v = 2; else if (a < 0.8) v = 0; else v = a > e - 0.022 || u > 0.95 ? 4 : u > 0.8 ? 3 : (j + Math.abs(i) * 2) % 9 < 3 ? 1 : 2; if (v >= 0) c.put(i, j, B[v]);
  } return (PCK_COL[w] = c.done());
}
const pckColZ = S => (S.id === 'every' ? S.z : -1);
function pckColumn(q, S) {
  const z = pckColZ(S); if (z < 0 || z > 0.62) return; const g = z < 0.05 ? AR_EASE.out(z / 0.05) : z < 0.24 ? 1 : 1 - smooth(clamp((z - 0.24) / 0.38, 0, 1)), W = Math.max(2, Math.round(112 * g / 8) * 8), p = pckColPic(W), run = Math.floor(z * 900) % 60, top = z < 0.05 ? lerp(PCK_MID3.y, -10, z / 0.05) : -10, y1 = PCK_MID3.y + 22; q.save(); q.beginPath(); q.moveTo(PCK_MID3.x - W - 2, top); q.lineTo(PCK_MID3.x + W + 2, top); q.lineTo(PCK_MID3.x + W + 2, y1 - 24); for (let i = 10; i >= -10; i--) q.lineTo(PCK_MID3.x + W * i / 10, y1 - 24 + 24 * Math.sqrt(1 - i * i / 100.01)); q.closePath(); q.clip(); q.globalAlpha *= z > 0.4 ? clamp((0.62 - z) / 0.22, 0, 1) : 1; for (let y = y1 - 300 + 60 - run; y > -300; y -= 300) q.drawImage(p, PCK_MID3.x - W, y); q.drawImage(p, PCK_MID3.x - W, y1 - run); q.restore();
}
// the hole it comes out of: an eye, as wide as all of you, lying in the floor
function pckGate(q, S) {
  const z = pckColZ(S), s0 = S.id === 'every' ? S.s - PCK_ULT.last : -9, o = z >= 0 ? (z < 0.4 ? 1 : clamp(1 - (z - 0.4) / 0.4, 0, 1)) : clamp((s0 + 0.16) / 0.16, 0, 1); if (o <= 0 || z > 0.8) return; const { x: X, y: Y } = PCK_MID3, w = 132, h = 38; for (let j = -h; j <= h; j++) { const V = j / h; for (let i = -w; i <= w; i++) { const U = i / w, a = Math.abs(V), s = (a + Math.sqrt(a * a + 4 * U * U)) / 2; if (s > 1) continue; const lid = (1 - U * U) * o; if (a > lid) continue; const d = lid - a, n = (i & 1) ^ (j & 1); let c = d * h < 1.6 ? 5 : d * h < 3.4 ? 3 : Math.abs(U) < 0.11 * (1 - a) + 0.03 ? 0 : s > 0.72 ? 2 : n && s > 0.4 ? 1 : 0; if (z > 0.3 && hash2(i >> 1, j, 45) < (z - 0.3) * 2.4) continue; q.fillStyle = PCK_BC[c]; q.fillRect(X + i, Y + j, 1, 1); } }
}
// ---------------------------------------------------------------- the glass goes: long breaks first, and then it all comes apart from where the beam came up
const PCK_RIP = Array.from({ length: 11 }, (_, i) => { const L = [[PCK_MID3.x, PCK_MID3.y]]; let a = i / 11 * 6.283 + 0.3 * hash2(i, 1, 46), [x, y] = L[0]; for (let k = 0; k < 16; k++) { const l = 26 + 26 * hash2(i, k + 9, 46); a += (hash2(i, k + 40, 46) - 0.5) * 0.8; x += Math.cos(a) * l; y += Math.sin(a) * l * 0.4; if (y < 199) break; L.push([x, y]); } return L; });
function pckRips(q, k) { for (const L of PCK_RIP) { let left = k * 560; for (let i = 1; i < L.length && left > 0; i++) { const [ax, ay] = L[i - 1], [bx, by] = L[i], l = Math.hypot(bx - ax, by - ay), n = Math.min(l, left); for (let j = 0; j < n; j++) { const x = Math.round(lerp(ax, bx, j / l)), y = Math.round(lerp(ay, by, j / l)), w = y > 280 ? 2 : 1; q.fillStyle = '#04080f'; q.fillRect(x, y + w, 1, w); q.fillStyle = hash2(x, y, 47) > 0.3 ? '#eafcff' : '#8bdaff'; q.fillRect(x, y, 1, w); } left -= l; } } }
function pckSea(q, S, t) {
  const P = FIELDS.arglass.parts, k = S.seaK, f = P.sea[Math.floor(t * 3.4) % P.sea.length]; q.save(); if (k < 1) { const R = 30 + 640 * k; q.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * 6.2832, r = R * (0.8 + 0.34 * hash2(i % 44, 2, 48)) + (i % 2 ? 9 : 0), x = PCK_MID3.x + Math.cos(a) * r, y = Math.max(PCKF.hz, PCK_MID3.y + Math.sin(a) * r * 0.42); if (i) q.lineTo(x, y); else q.moveTo(x, y); } q.closePath(); q.save(); q.clip(); q.drawImage(f, -8, PCKF.hz); q.drawImage(P.floe, -8, PCKF.hz); q.restore(); q.lineWidth = 2; q.strokeStyle = '#eafcff'; q.stroke(); } else { q.drawImage(f, -8, PCKF.hz); q.drawImage(P.floe, -8, PCKF.hz); } q.restore();
}
PCK_UNDERS.push((q, S) => { if (S.id !== 'every') return; if (S.z > 0.03 && S.seaK < 1) pckRips(q, clamp((S.z - 0.03) / 0.5, 0, 1)); pckGate(q, S); });
// ---------------------------------------------------------------- a whole part of it dies and comes down
function pckToppling(q, u, t) {
  const f = PCK_FALLP, z = t - f.t0; if (z < 0 || z > 1 || f.p < 0) return; const P = FIELDS.arglass.parts, th = pckBig[f.p], sg = th < 0 ? -1 : 1, k = clamp((z - 0.3) / 0.58, 0, 1), a = sg * (94 - Math.abs(th)) * k * k * k + (z < 0.3 ? 2 * Math.sin(z * 70) * (z / 0.3) : 0); q.save(); if (z > 0.88) q.globalAlpha *= clamp((1 - z) / 0.12, 0, 1); q.imageSmoothingEnabled = false; pckTurned(q, th, { a, sx: lerp(1, 0.5, k * k), sy: lerp(1, 0.94, k) }); for (let r = 2; r >= 0; r--) { const s = P.fan[f.p][r]; if (s) q.drawImage(s.c, s.x, s.y); } for (let e = f.p * 10; e < f.p * 10 + 10; e++) { const E = pckFanAt(e); pckEyeDraw(q, E.x, E.y, E.w, E.th * D2R * 0.5, { k: 'dead' }); } q.restore();
}
// ================================================================ what it does
const pckKick = (T, d) => T.flatMap(e => [[e, { hh: 57, wu: -0.86, hk: 1 }, 0.06, 'out'], [e + 0.24, d, 0.18]]);
{
  const st0 = PCK_KEYS.stare, last = M => M.T[M.T.length - 1];
  Object.assign(PCK_KEYS, {
    stare: (M, a, v, S) => (M.up ? [[0.5, { hy: -62, hp: 6, hu: 66, hf: 22, cr: 0.9, wo: 0.44 }, 0.4], ...pckKick(M.T, { hh: 62, wu: -0.5, hk: 0.7 }), [last(M) + 0.7, PCK_STILL, 0.4]].sort((p, q) => p[0] - q[0]) : st0(M, a, v, S)),
    whole: M => [[0.5, { hu: 68, hf: 17, hp: -2, hy: -34, cr: 0.9, wo: 0.46, wu: -0.4 }, 0.4], ...pckKick(M.T, { hh: 62, wu: -0.4, hk: 0.7 }), [last(M) + 0.7, PCK_STILL, 0.4]],
    // it looks down into the floor
    below: M => [[0.55, { th: 178, hh: 60, pt: -6, hf: 70, hu: 30, hp: -74, hy: 0, nb: 1.1, cr: 0.7, wo: 0.4, wu: 0.3 }, 0.46], ...pckKick(M.T, { hh: 60, wu: 0.3, hk: 0.6 }), [last(M) + 0.7, PCK_STILL, 0.44]],
    edges: M => [[0.5, { hy: -34, hp: -4, wo: 0.62, wu: 0, hu: 58 }, 0.34], [M.T[0] - 0.5, { wo: 0.8, wu: 0.35 }, 0.4], [M.T[0], { wu: -0.8, hh: 56, hk: 1.1 }, 0.09, 'in'], [M.T[0] + 0.26, { hy: -70, wu: 0.3, hh: 62 }, 0.2], [M.T[1], { wu: -0.9, hh: 55 }, 0.09, 'in'], [M.T[1] + 0.8, PCK_STILL, 0.44]],
    // (down low under the big one, with its wings up)
    mid: M => [[0.75, { th: 174, hh: 52, pt: -2, hf: 62, hu: 28, hp: -14, hy: -6, nb: 1.1, cr: 1, wo: 1, wu: 0.8 }, 0.5], [M.T[0] - 0.08, { hf: 54, hu: 34, wu: 1.05, hk: 0.8, hs: s => 0.9 * Math.sin(s * 70) * clamp((s - M.T[0] + 0.6) / 0.4, 0, 1) }, 0.6], [M.T[0], { hf: 78, hu: 14, hp: -20, hh: 50, nb: 0.7, hk: 1.3, wu: -0.9, hs: 0 }, 0.09, 'in'], [M.T[0] + 0.9, PCK_STILL, 0.5]],
    // THE FAN: it turns its back on you and walks away. The light goes out. It turns round again, and it rattles
    fan: () => {
      const H = PCK_HALF, off = H.step + 4 * H.d, F2 = [PCK_REST2.x, PCK_REST2.y], th = s => (s < off ? lerp(180, 262, smooth(clamp((s - H.turn) / 0.6, 0, 1))) : lerp(262, PCK_REST2.th, smooth(clamp((s - off - 0.12) / 0.72, 0, 1)))), w = pckWalk([{ t0: H.step, t1: off, a: PCK_HOME, b: F2, n: 4, up: 17 }], { k: 1, face: s => -Math.cos(th(s) * D2R) }), sh = s => clamp((s - H.rain) / 0.9, 0, 1) * clamp((H.rise + 0.1 - s) / 0.1, 0, 1), R = PCK_REST2, B = {}; for (const c of ['hh', 'pt', 'hf', 'hu', 'hy', 'hp', 'hk', 'cr', 'wo', 'wu', 'nb', 'ro']) B[c] = R[c];
      return [[-1, Object.assign({}, w, { th, sc: s => lerp(PCK_REST.sc, R.sc, clamp((s - H.step) / (off - H.step), 0, 1)) }), 0], [H.step - 0.1, { hu: 64, hp: -4, hy: 0, cr: 0.6 }, 0.4], [H.rain + 0.5, { hh: 58, hu: 54, hk: 1.2, cr: 1, wo: 0.3, wu: -0.2 }, 0.5], [H.rain, { ro: s => 3.4 * sh(s) * Math.sin(s * 84), wv: s => 3 + 17 * sh(s), wp: s => (s < H.rain ? s * 0.7 : H.rain * 0.7 + (s - H.rain) * 52), hs: s => 1.3 * sh(s) * Math.sin(s * 84 + 1), tu: s => 0.05 * sh(s) }, 0.05], [H.rise - 0.04, { hh: 47, hu: 42, hf: 34, pt: 6, wo: 0.12 }, 0.24], [H.rise + 0.2, { hh: 68, pt: 28, hf: 12, hu: 72, hp: 6, wo: 0.62, wu: 0.25, hk: 1.3 }, 0.16, 'out'], [H.wide + 0.75, B, 0.6]];
    },
    // EVERY EYE: across in front of its own fan and back, and at the end it bows down to the one in the glass
    every: M => {
      const U = PCK_ULT, H2 = [PCK_REST2.x, PCK_REST2.y], B = [330, 246], R = PCK_REST2, L = U.last, T = M.T, t1 = 2.55, t2 = 2.75, t3 = 4.7, th = s => (s < 1.2 ? lerp(R.th, 178, smooth(clamp((s - 0.35) / 0.5, 0, 1))) : s < 4 ? lerp(178, 24, smooth(clamp((s - t1 - 0.02) / 0.6, 0, 1))) : lerp(24, R.th, smooth(clamp((s - t3 - 0.05) / 0.55, 0, 1))) + (174 - R.th) * smooth(clamp((s - U.shut) / 0.8, 0, 1)) * (1 - smooth(clamp((s - L - U.up) / 0.6, 0, 1)))), w = pckWalk([{ t0: 0.75, t1, a: H2, b: B, n: 3, up: 22 }, { t0: t2 + 0.35, t1: t3, a: B, b: H2, n: 3, up: 20 }], { k: R.sc, hf: R.hf, hh: R.hh, face: s => -Math.cos(th(s) * D2R) }), z = s => s - L;
      return [[-1, Object.assign({}, w, { th }), 0], [0.5, { hy: 0, hp: -4, wo: 0.1, wu: -0.2, cr: 0.7, hh: 58 }, 0.36], [0.76, { hh: w.hh }, 0.2], [t3 + 0.45, { wo: 0.5, wu: -0.3, hy: 10, cr: 0.9 }, 0.4], ...pckKick(T.slice(0, 7), { hh: w.hh, wu: -0.4, hk: 0.8 }), [U.shut, { wo: 0.3, wu: -0.6 }, 0.3], [U.one - 0.1, { hh: 56, pt: -16, hf: 90, hu: -20, hp: -52, hy: 0, nb: 0.6, cr: 0.8, wo: 0.3, wu: -0.4, hk: 0.3 }, 0.9], [L, { hh: 52, hu: -28, wo: 0.7, wu: 0.5, hk: 1.3, cr: 1 }, 0.1, 'in'], [L + 0.5, { hh: 60, hf: 20, hu: 58, hp: 4, pt: 20, wo: 0.8, wu: 0.6, nb: 1 }, 0.3, 'out'], [L + U.up - 0.3, { wo: 0.3, wu: -0.3, cr: 0.2 }, 0.9], [L + U.up + 0.7, Object.assign({}, PCK_STILL, { hh: w.hh, hf: w.hf, th }), 0.5]];
    },
  });
}
// (a fight's clock stands still at the last hit for as long as a counter takes. What it does after EVERY EYE goes on)
{ const n0 = PCK_KEYS.every; PCK_KEYS.every = (M, a, v, S) => { const K = n0(M, a, v, S); K.run = true; return K; }; }
// ================================================================ how it comes: the light goes over an empty floor, and then it walks in out of the dark, and doesn't look at you
const PCK_COME = { t: 0.55, d: 0.5, n: 5, end: 4.1 }, PCK_GO = { shut: 0.35, fold: 0.7, down: 1.75, walk: 2.35, d: 0.56, lie: 4.2, end: 6.2 };
PCK_SCENE = (v, t) => { const F = View.F, t0 = F && F.arrive && F.arrive[v.u.id]; if (v.fallT != null) return v.fallFromT === v.fallT && v.fallShownT != null ? { id: 'fall', s: Math.max(0, t - Math.max(v.fallT, v.fallShownT)) } : null; return t0 != null && t < t0 + PCK_COME.end ? { id: 'come', s: Math.max(0, t - t0) } : null; };
Object.assign(PCK_KEYS, {
  come: () => { const C = PCK_COME, off = C.t + C.n * C.d; return [[-1, pckWalk([{ t0: C.t, t1: off, a: [742, 288], b: PCK_HOME, n: C.n, up: 25 }]), 0], [-0.5, { hy: 0, hp: -8, wv: 5 }, 0.1], [off + 0.15, { cr: 1, hu: 70, hf: 26 }, 0.2, 'out'], [off + 0.6, { hy: -62, hp: 2 }, 0.16, 'out'], [C.end - 0.1, { hy: null, hp: null, cr: null, hu: null, hf: null }, 0.4]]; },
  // the last eye shuts. It folds up what it's got left, takes a few steps, and lies down
  fall: (M, a, v) => {
    const G = PCK_GO, up = v.u.pckUp, A = up ? [PCK_REST2.x, PCK_REST2.y] : PCK_HOME, B = up ? [494, 242] : [540, 300], k = up ? PCK_REST2.sc : PCK_REST.sc, th0 = up ? PCK_REST2.th : 180, th = s => lerp(th0, 14, smooth(clamp((s - G.down + 0.1) / 0.7, 0, 1))), w = pckWalk([{ t0: G.walk, t1: G.walk + 3 * G.d, a: A, b: B, n: 3, up: 15 }], { k, face: s => -Math.cos(th(s) * D2R) }), l = G.lie;
    return [[-1, Object.assign({}, w, { th, sc: k }), 0], [0.3, { hu: 46, hf: 30, hp: -30, cr: 0.1, wo: 0.2, wu: -0.6, hy: 0, wv: 1 }, 0.3], [G.down, { hu: 40, hp: -34, wo: 0, wu: 0 }, 0.8], [G.walk + 0.4, { hu: 46, hp: -22, hk: 0 }, 0.5], [l - 0.2, { hh: w.hh, hf: w.hf }, 0.05], [l + 0.45, { hh: 30, hf: 30, hu: 30, hp: -20, pt: 10 }, 0.5], [l + 0.9, { hh: 13, pt: 2, hf: 28, hu: 20, hp: -8 }, 0.45, 'in2'], [l + 1.7, { hf: -20, hu: 15, hs: 10, hy: 168, hp: -4, nb: 1.35, cr: 0 }, 0.7]];
  },
});
// (the fan folds from both sides in, tips over behind it, and is its tail again)
function pckFallNow(S, u, s) { const G = PCK_GO; S.dusk = u.pckUp ? 1 : 0; S.noTail = u.pckUp && s < G.down + 0.36; if (!S.noTail) S.up = false; S.noFan = !u.pckUp || s >= G.down + 0.36; if (u.pckUp && s > G.fold - 0.02) { const c = smooth(clamp((s - G.fold) / (G.down - G.fold - 0.1), 0, 1)), d = AR_EASE.in(clamp((s - G.down) / 0.36, 0, 1)); S.fan = { A: lerp(89, 0, c), mid: lerp(1, 0.6, Math.max(c * 0.4, d)), midA: 88 * d }; } S.lost = u.pckUp ? 1 + Math.min(2, (u.pckP || []).length * 0.4) : null; if (s < G.shut + 0.2) S.wake = e => (e === 100 && !u.pckX[100] ? clamp((G.shut + 0.16 - s) / 0.14, 0, 1) : 0); if (s > G.lie + 0.6) S.no = { legs: 1 }; S.over = false; S.vv = lerp(S.vv, 0.3, clamp((s - G.lie) / 1, 0, 1)); }
if (typeof ARRIVE !== 'undefined') ARRIVE.arPeacock = { len: PCK_COME.end, there: true, own: true, keys: [], at: () => ({}), cues: [] };
if (typeof FALL !== 'undefined') FALL.arPeacock = { len: PCK_GO.end, lie: 99, keys: [], at: () => ({}), cues: [] };
// ---------------------------------------------------------------- what happens to it
if (typeof View !== 'undefined') {
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments), F = this.F; if (!F || !e.unit || !pckIs(e.unit)) return r; const v = this.of(e.unit), t = e.t ?? F.t; if (!v) return r;
    if (e.type === 'pckDrop') { if (e.up) { PCK_FALLP.p = e.p; PCK_FALLP.t0 = t; pckShed(v, t + 0.86, 9, { seed: e.k * 3, x: PCKF.c[0] + Math.sin(pckBig[e.p] * D2R) * 170, wx: 250, y: 226, wy: 26, h: 12, w: 5, L: 30 }); } else pckShed(v, t, 12, { seed: e.k * 3, x: 552, wx: 150, y: 306, wy: 30, h: 44, w: 7.5, L: 50, slow: 0.7 }); }
    if (e.type === 'pckPlace') { PCK_FB.k = null; if (e.sea) { PCK_GL.bits = PCK_GL.bits.filter(b => !b.half); if (PCK_SCAR) { PCK_SCAR.g.clearRect(0, 0, 999, 999); PCK_SCAR.any = false; } } } return r;
  };
  const rs2 = View.reset; View.reset = function () { const r = rs2.apply(this, arguments), u = this.F && pckOf(this.F); PCK_FALLP.t0 = -9; PCK_FB.k = null; if (!u) return r; const v = this.of(u); sfkProp(v, '!pckC', () => 246, (q, t) => pckColumn(q, pckNow(v, t))); return r; };
}
