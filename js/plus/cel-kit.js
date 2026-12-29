'use strict';
// WHAT CELESTIA'S SONGS ARE MADE OF (2026-12-29, docs/plan/91-every-move-again-celestia.md): THINGS WITH A LIGHT IN THEM. Glass, paper, wax, petals, colored windows, cloth. They're solid, lit from inside,
// with a dark side. Beams are dithered, so that what stands in them can be seen. On top of Tess's sheet (js/plus/tess-kit.js: put, leaf, chips, bird) and Simon's (js/plus/simon-line.js: dot, needle, star, band).
//   CeL.sheet(q, B => { B.lamp(...); B.flame(...); B.petal(...); })
const CeL = {
  G: ['#2a1004', '#6a2c08', '#b4600f', '#e8962a', '#ffc85a', '#ffe9a0', '#fff8dc'], P: ['#3a0f06', '#7c2a0c', '#c0541a', '#ea8634', '#ffb55c', '#ffdc98', '#fff3cf'], R: ['#30060f', '#6a1830', '#a02c4a', '#cc4c66', '#e87e88', '#f8b4ac', '#ffe6d8'],
  M: ['#0a1030', '#1c2a5e', '#3c5296', '#7088c4', '#aabce6', '#dce6fa', '#ffffff'], V: ['#100822', '#261444', '#44246c', '#6c3f98', '#9e6cc2', '#d0a6e4', '#f4e2ff'], C: ['#2c2018', '#6c5238', '#a88a60', '#d8bc8c', '#f2dfb4', '#fff4d8', '#ffffff'],
  T: ['#06222a', '#0f4650', '#1e7a80', '#44aca4', '#86d6c0', '#c8f2dc', '#ffffff'], S: ['#10141c', '#34404e', '#66788a', '#9cb0be', '#cbdae2', '#eef6fa', '#ffffff'], B: ['#241206', '#54300c', '#8c5a16', '#c48a2a', '#ecbc50', '#ffe49a', '#fffbe0'], E: ['#04160e', '#0e3a24', '#1e6a40', '#3e9c5c', '#7ecc80', '#c2f0b0', '#ffffff'],
  s01: SiL.s01, out: SiL.out, k01: SiL.k01, _B: [], _d: 0,
  sheet(q, f) {
    const M = 48, W = AW + M * 2, H = AH + M * 2, d = this._d++; let B = this._B[d]; if (!B) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); B = this._B[d] = new CeSheet(c, g, W, H, M); }
    try { B.x0 = W; B.y0 = H; B.x1 = B.y1 = -1; f(B); B.show(q); } finally { this._d--; }
  },
  // the light round something, laid over the picture: small and low, never over a face
  glow(q, x, y, r, col, a) { if (a <= 0.01 || r < 2) return; q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(1, a); q.drawImage(Light.grad(col), x - r, y - r, r * 2, r * 2); q.restore(); },
  // A SHAFT OF LIGHT with hard edges, from (x, y), which way, half how wide it opens, how long: four of them one in the other, laid over the picture so that whoever stands in it is lit, not covered. w0: how wide where it starts
  shaft(q, x, y, a, sp, len, col, k, w0 = 1.5) {
    if (k <= 0.02 || len < 4) return; q.save(); q.globalCompositeOperation = 'lighter'; const ca = Math.cos(a), sa = Math.sin(a), g = q.createLinearGradient(x, y, x + ca * len, y + sa * len), c = col.join(','); g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(0.55, `rgba(${c},0.62)`); g.addColorStop(1, `rgba(${c},0)`); q.fillStyle = g;
    for (const f of [1, 0.78, 0.5, 0.2]) { const h = w0 * f + Math.tan(sp * f) * len, h0 = w0 * f; q.globalAlpha = Math.min(1, k * 0.17); q.beginPath(); q.moveTo(x - sa * h0, y + ca * h0); q.lineTo(x + ca * len - sa * h, y + sa * len + ca * h); q.lineTo(x + ca * len + sa * h, y + sa * len - ca * h); q.lineTo(x + sa * h0, y - ca * h0); q.closePath(); q.fill(); } q.restore();
  },
  // somebody's shadow, thrown along the floor by a light: which way (dx, dy for one of their own heights), how dark
  cast(q, f, dx, dy, a, col = '#0a0410') { const st = f.v && f.v.st; if (!st || !st.c || a <= 0.02) return; q.save(); q.globalAlpha *= a; q.translate(f.x, f.y - 1); q.transform(1, 0, -dx, -dy, 0, 0); q.imageSmoothingEnabled = false; Duo.blit(q, st, 0, 0, { col, flip: !!f.v.flip }); q.restore(); },
};
class CeSheet extends TeSheet {
  // an ellipse turned by a: f(u, v, e) gives the color of each pixel of it (0: none)
  blob(x, y, rx, ry, a, f, z = 0.5) { const ca = Math.cos(a), sa = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1; for (let Y = -r; Y <= r; Y++) for (let X = -r; X <= r; X++) { const u = (X * ca + Y * sa) / rx, v = (-X * sa + Y * ca) / ry, e = u * u + v * v; if (e > 1) continue; const c = f(u, v, e); if (c) this.put(x + X, y + Y, c, z); } }
  // whatever has corners: P is a list of [x, y], f(x, y) the color
  poly(P, f, z = 0.5) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } y0 = Math.max(-40, Math.floor(y0)); y1 = Math.min(AH + 40, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) { const X = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= y) !== (b[1] <= y)) X.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.max(-40, Math.round(X[i])); x <= Math.min(AW + 40, Math.round(X[i + 1])); x++) { const c = f(x, y); if (c) this.put(x, y, c, z); } }
  }
  // A FLAME, its foot at (x, y), h high. lean: how far its tip is blown over (in its own heights), k how much of it burns
  flame(x, y, h, t, o = {}) {
    const C = Duo.ramp(o.R || CeL.G), k = o.k == null ? 1 : o.k, sd = o.seed || 1, H = h * k * (0.92 + 0.1 * Math.sin(t * 17 + sd * 3)), w = (o.w || h * 0.27) * (0.5 + 0.5 * k), ln = o.lean || 0; if (H < 1.2) return;
    if (H < 4) { for (let i = 0; i < H; i++) this.put(x + Math.round(ln * i * i / H), y - i, C[i < H * 0.5 ? 5 : 4], 0.8); this.put(x - 1, y, C[3], 0.7); this.put(x + 1, y, C[3], 0.7); return; }
    for (let v = 0; v <= H; v += 0.8) { const s = v / H, cx = x + ln * H * s * s + Math.sin(t * 11 + sd * 2 + s * 5) * s * h * 0.05, hw = w * (s < 0.28 ? Math.sqrt(s / 0.28 + 0.05) : Math.pow((1 - s) / 0.72, 0.85)) * (0.9 + 0.3 * (Duo.nz(sd * 5 + s * 3, t * 6) - 0.5)); for (let u = -hw - 0.4; u <= hw + 0.4; u += 0.7) { const e = Math.abs(u) / Math.max(0.6, hw), i = s < 0.12 ? 3 - e : 5.7 - 2.5 * e - 2.0 * s; this.put(cx + u, y - v, C[clamp(Math.round(i), 1, 6)], 0.8); } }
  }
  // A PAPER LANTERN: s half its height, a how it hangs (radians), lit 0 .. 1
  lamp(x, y, s, o = {}) {
    const C = Duo.ramp(o.R || CeL.P), W = Duo.ramp(CeL.B), L = o.lit == null ? 1 : o.lit, a = o.a || 0, t = o.t || 0, sd = o.seed || 1, fl = 0.94 + 0.08 * Math.sin(t * 13 + sd * 5);
    if (s < 2.6) { const c = C[L > 0.5 ? 5 : 2], d = C[L > 0.5 ? 3 : 1]; this.put(x, y, c, 0.7); this.put(x, y - 1, c, 0.7); if (s > 1.4) { this.put(x - 1, y, d, 0.6); this.put(x + 1, y, d, 0.6); this.put(x - 1, y - 1, d, 0.6); this.put(x + 1, y - 1, d, 0.6); this.put(x, y + 1, d, 0.6); } return; }
    const rx = s * 0.84, ca = Math.cos(a), sa = Math.sin(a), P = (u, v, c, z) => this.put(x + u * ca - v * sa, y + u * sa + v * ca, c, z), st = 0.7;
    for (let v = -s; v <= s; v += st) { const e = Math.abs(v) / s, hw = rx * Math.pow(1 - Math.pow(e, 3.2), 0.5); for (let u = -hw; u <= hw; u += st) { const U = u / rx, V = v / s, rib = s > 5 && ((v + s) % (s * 0.36)) < st, i = L > 0.05 ? (1.7 + 4.0 * L * fl * (1 - 0.62 * U * U - 0.42 * (V - 0.22) ** 2 * 1.6)) - (rib ? 1 : 0) - (Math.abs(u) > hw - st * 1.3 ? 1.1 : 0) : 0.7 - U * 0.5 - V * 0.4 - (rib ? 0.6 : 0); P(u, v, C[clamp(Math.round(i), L > 0.05 ? 1 : 0, 5)], 0.62); } }
    const cw = rx * 0.52; for (const g of [-1, 1]) for (let u = -cw; u <= cw; u += st) for (let v = 0; v < Math.max(1.4, s * 0.13); v += st) P(u, g * (s * 0.95 + v), W[u < -cw * 0.3 ? 3 : 1], 0.7);
    if (o.tail !== 0) for (let i = 0; i < s * 0.7; i += st) P(Math.sin(t * 5 + i * 0.4 + sd) * i * 0.12, s * 1.1 + i, C[i > s * 0.5 ? 3 : 2], 0.6);
    if (L > 0.3 && s > 6) this.flame(x + Math.sin(a) * -s * 0.2, y + s * 0.62, s * 0.6, t, { seed: sd, k: L });
  }
  // A CANDLE standing at (x, y), h high. lit 0 .. 1, lean: the flame blown over
  candle(x, y, h, o = {}) {
    const C = Duo.ramp(o.R || CeL.C), w = o.w || 2.3, L = o.lit == null ? 1 : o.lit, sd = o.seed || 1, t = o.t || 0; for (let v = 0; v <= h; v += 0.8) for (let u = -w; u <= w; u += 0.7) { const s = v / h, i = 2.9 - u / w * 1.2 - (1 - s) * 1.3 + L * Math.max(0, s - 0.6) * 2.6; this.put(x + u, y - v, C[clamp(Math.round(i), 1, 4)], 0.55); }
    for (let j = 0; j < 3; j++) { const g = hash2(j, sd, 5), u = (g - 0.5) * 2 * w, l = h * (0.2 + 0.5 * hash2(j, sd, 6)); for (let v = 0; v < l; v += 0.8) this.put(x + u + (u > 0 ? 0.6 : -0.6), y - h + v, C[u < 0 ? 5 : 3], 0.6); } for (let u = -w - 1.4; u <= w + 1.4; u += 0.7) this.put(x + u, y + 0.6, C[u < 0 ? 3 : 1], 0.5);
    this.put(x, y - h - 1, C[0], 0.6); if (L > 0.02) this.flame(x, y - h - 1.2, (o.f || 8) * (0.6 + 0.4 * L), t, { seed: sd, k: L, lean: o.lean, R: o.FR });
  }
  // ONE PETAL, from where it grows (x, y), which way (a), how long, half how wide. fold: how much of its width is turned away (0: flat on .. 1: edge on)
  petal(x, y, a, len, w, R, o = {}) {
    const C = Duo.ramp(R || CeL.R), ca = Math.cos(a), sa = Math.sin(a), li = o.lit || 0, W = w * (1 - 0.86 * (o.fold || 0)), curl = o.curl || 0, st = 0.65; for (let d = 0; d <= len; d += st) { const s = d / len, h = W * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, s * 0.94 + 0.05), 0.72)), 0.8), b = curl * len * s * s; for (let v = -h; v <= h; v += st) { const e = h > 0.5 ? v / h : 0, vein = w > 5 && Math.abs((Math.abs(e) * 5 + s * 3) % 1.6) < 0.25 ? 0.5 : 0, i = 4.5 - 2.0 * s + (Math.abs(e) > 0.8 ? (e < 0 ? 0.7 : -1.3) : 0) - e * 0.7 - (Math.abs(v) < 0.4 && s < 0.8 ? 0.7 : 0) - vein + (s > 0.93 ? 0.8 : 0) + li; this.put(x + ca * d - sa * (v + b), y + sa * d + ca * (v + b), C[clamp(Math.round(i), 1, 6)], 0.55); } }
  }
  // A BEAD OF GLASS with a flame in it
  glass(x, y, r, R, o = {}) {
    const C = Duo.ramp(R || CeL.G), W = Duo.ramp(CeL.S), k = o.k == null ? 1 : o.k; if (r < 1.8) { this.put(x, y, C[5], 0.8); this.put(x + 1, y, C[3], 0.7); this.put(x, y + 1, C[3], 0.7); return; }
    this.blob(x, y, r, r, 0, (u, v, e) => { const c = Math.hypot(u - 0.05, v - 0.25); if (e > 0.84) return C[u + v > 0.5 ? 3 : 1]; if ((u + 0.42) ** 2 + (v + 0.45) ** 2 < 0.055) return W[6]; if (e > 0.6 && u + v > 0.72) return C[5]; return C[clamp(Math.round(2.0 + 3.6 * k * Math.max(0, 1 - c * 1.5) - (v < -0.3 ? 0.6 : 0)), 1, 6)]; }, 0.7); if (r > 4) this.flame(x, y + r * 0.45, r * 0.95 * k, o.t || 0, { seed: o.seed });
  }
  // A BEAM: from (x, y), which way, half how wide it opens (radians), how long. Dithered; motes in it. k: how strong
  beam(x, y, a, sp, len, R, o = {}) {
    const C = Duo.ramp(R || CeL.G), k = o.k == null ? 1 : o.k, t = o.t || 0, r0 = o.r0 || 2, w0 = o.w0 || 0; if (k <= 0.02) return; for (let r = r0; r < len; r += 1) { const hw = w0 + r * Math.tan(sp), f = Math.pow(1 - r / len, 0.7), ca = Math.cos(a), sa = Math.sin(a); for (let v = -hw; v <= hw; v += 1) { const e = Math.abs(v) / hw, X = Math.round(x + ca * r - sa * v), Y = Math.round(y + sa * r + ca * v), n = Duo.nz(r * 0.03 - t * 1.4, v / hw * 2.4 + 5), b = k * f * (1 - e ** 3) * (0.42 + 0.6 * n); if (b < bayer(X, Y) * 0.95) continue; this.dot(X, Y, o.v == null ? 0.2 + 0.5 * b : o.v * b, C); } }
  }
  // CLOTH hanging from a line of points, len(s) long at s (0 .. 1) along it. folds: how many, sway: how it moves. star: how thick the stars on it are, hem: the color of its edge. f(s, h) can leave parts of it out
  cloth(P, len, R, o = {}) {
    const C = Duo.ramp(R || CeL.V), H = Duo.ramp(o.hem || CeL.G), n = P.length - 1, t = o.t || 0, fo = o.folds || 6, sd = o.seed || 1; let L = 0; const D = []; for (let i = 0; i < n; i++) { D.push(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); L += D[i]; } let i = 0, d0 = 0; const N = Math.ceil(L * 1.4);
    for (let j = 0; j <= N; j++) { const s = j / N, d = s * L; while (i < n - 1 && d > d0 + D[i]) { d0 += D[i]; i++; } const m = D[i] ? clamp((d - d0) / D[i], 0, 1) : 0, x = lerp(P[i][0], P[i + 1][0], m), y = lerp(P[i][1], P[i + 1][1], m), l = len(s); for (let h = 0; h <= l; h += 0.8) { if (o.f && !o.f(s, h / l)) continue; const g = h / Math.max(1, l), ph = s * fo * TAU + Math.sin(g * 2.4 + s * 5 + t * 2.2) * 0.9 * g + sd, w = Math.sin(ph), X = x + Math.cos(ph + 0.6) * 2.2 * g + (o.sway || 0) * g * g + Math.sin(t * 3 + g * 3 + s * 7) * 1.6 * g, Y = y + h + Math.cos(ph) * 1.6 * g, gx = Math.round(s * L / 9), gy = Math.round(h / 9), st = o.star && hash2(gx, gy, sd + 3) < o.star && Math.abs(s * L / 9 - gx) * 9 < 0.9 && Math.abs(h / 9 - gy) * 9 < 0.9; let c = C[clamp(Math.round(2.3 + 1.35 * w - 0.7 * g + (o.lit || 0)), 0, 5)]; if (st) c = H[5]; if (l - h < 2.2) c = H[clamp(Math.round(3.2 + w * 1.2), 1, 5)]; this.put(X, Y, c, 0.55); } }
  }
}

// ---------------------------------------------------------------- her side of it
const CeM = Object.assign({}, TeM, {
  OLD: PtK.old('healer'),
  fin(id, gap, def, o = {}) {
    if (this.OLD || typeof HERO_FIN === 'undefined' || !MOVES[id]) return; HERO_FIN[id] = Object.assign({ who: 'healer', fx: 'none', gap, end: 0.9 }, o); HERO_FIN[id].def = Object.assign({ input: 'auto', wt: 6, wind: -0.1, sfx: 'swish' in SOUNDS ? 'swish' : 'windA', fin: id }, def); const m = MOVES[id];
    if (id !== KITS.healer.basic && !/one more hit|also hits/i.test(m.note || '')) { const add = o.note || (m.ally ? 'If every note is Clean, it also hits ' + (def.all ? 'all enemies.' : 'an enemy.') : `Hit every ${m.keyed ? 'key' : 'note'} Clean for one more hit.`), g = Object.getOwnPropertyDescriptor(m, 'note'), f = n => (n ? n + ' ' : '') + add; if (g && g.get) Object.defineProperty(m, 'note', { configurable: true, enumerable: true, get() { return f(g.get.call(this)); } }); else m.note = f(m.note); }
  },
  P(L) { for (const n in L) HEAL_POSES[n] = Object.assign(castPose(Object.assign({ jy: 0, roll: 0, piv: 20 }, HEAL_POSES[L[n].from || 'idle'], L[n], { from: undefined }))); },
  // where her lantern is as she's drawn just now
  tip(S) { const v = S.v, p = v.p; if (!p) return [v.x + S.d * 12, v.y - 34]; const c = ART.healer.crystal(p); return [v.x + (v.flip ? -1 : 1) * c.x, v.y + (v.lift || 0) + c.y]; },
  // the enemy her extra hit goes to (a song for the party has one of the party as its target until then)
  who(S) { const u = S.a.target; if (u && u.side === 'enemy') return u; if (S.tgt.side === 'enemy') return S.tgt; return S.foes.find(q => !q.down) || S.foes[0]; },
  me(S, J) { const u = this.who(S); return Math.max(0, J.L.findIndex(L => L.u === u)); },
  // everybody who stands with her, and where the middle of them is
  us: S => S.party.filter(u => !u.off), usX(S) { const L = this.us(S); return (Math.min(...L.map(u => u.x)) + Math.max(...L.map(u => u.x))) / 2; },
  // the camera on her side: all of the party in it; or on her and one of them
  home(S, T, o = {}) { const L = this.us(S), x0 = Math.min(...L.map(u => u.x)), x1 = Math.max(...L.map(u => u.x)); return [T, (x0 + x1) / 2 + (o.x || 0), o.y == null ? 258 : o.y, clamp(AW / (x1 - x0 + (o.pad || 230)), 1.2, o.max || 2), o.ease || 'io']; },
  foesX(S) { const L = S.foes.filter(u => !u.down); const Q = L.length ? L : S.foes; return (Math.min(...Q.map(u => u.x)) + Math.max(...Q.map(u => u.x))) / 2; },
  row(S, T, o = {}) { const L = S.foes, x0 = Math.min(...L.map(u => u.x)), x1 = Math.max(...L.map(u => u.x)); return [T, (x0 + x1) / 2 + (o.x || 0), o.y == null ? 246 : o.y, clamp(AW / (x1 - x0 + (o.pad || 250)), 1.1, o.max || 2.1), o.ease || 'io']; },
  // where one of the party stands, how big they are next to the others (1), and their weapon as it's drawn just now
  stand: u => { const v = View.of(u) || {}; return { u, v, x: v.x == null ? u.x : v.x, y: u.y, k: clamp(((v.art || {}).tall || 46) / 46, 0.8, 1.5) }; },
  edge(v) { const e = v.art.edge(v.p), f = v.flip ? -1 : 1; return [e[0], e[e.length - 1]].map(c => [v.x + f * c.x, v.y + (v.lift || 0) + c.y]); },
  // 0 .. a little over 1 .. 1
  pop(u) { u = clamp(u, 0, 1); const c = 1.7, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; },
  // how many of the notes have been hit so far, and how well note i went (undefined: not yet)
  hits: (S, n) => { let k = 0; for (let i = 0; i < n; i++) if (S.g[i] > 0) k++; return k; },
});

// ---------------------------------------------------------------- put into the game: her songs keep their notes, their numbers and what they do; none of the old rings, balls of light and beams
if (typeof View !== 'undefined' && typeof PartyFx !== 'undefined' && typeof PtK !== 'undefined' && !CeM.OLD) {
  const mine = a => !!a && a.actor && a.actor.kind === 'healer' && PtK.mute(a, false) && !PtK.K[a.id].oldLook;
  const hush = (V, f) => { const n = new Set(Fx.list), l = V.lights.length, s = V.shake, p = V.punch; try { f(); } finally { Fx.list = Fx.list.filter(q => n.has(q)); V.lights.length = Math.min(l, V.lights.length); V.shake = s; V.punch = p; } };
  for (const n of ['act', 'beat']) { const f = PartyFx[n]; PartyFx[n] = function (V, a) { const m = n === 'act' ? a : a.act; if (!mine(m)) return f.apply(this, arguments); hush(V, () => f.apply(this, arguments)); }; }
  // what a song does to the party lands: S.g and S.t as for a hit, and the move's own hit() draws it
  const al = PartyFx.ally; PartyFx.ally = function (V, e) {
    if (!mine(e.act)) return al.apply(this, arguments); const sp = Sfx.play; let S = PtK.of(e.act) || PtK.start(V, e.act); const i = e.blow.i, g = e.grade === 'clean' ? 1 : e.grade === 'good' ? 0.7 : 0;
    try { Sfx.play = (...q) => (q[0] === 'hitMiss' ? sp.apply(Sfx, q) : undefined); hush(V, () => al.apply(this, arguments)); } finally { Sfx.play = sp; }
    S.g[i] = g; S.t[i] = PtK.T(S, e.t); if (S.K.hit) try { S.K.hit(S, i, g, S.t[i], e, V); } catch (x) { PtK.fail(S, x); }
  };
  if (typeof Boost !== 'undefined') for (const n of ['ally', 'land']) { const f = Boost[n]; if (f) Boost[n] = function (V, e) { if (mine(e.act)) return; return f.apply(this, arguments); }; }
  if (typeof TechniqueFx !== 'undefined') { const f = TechniqueFx.act; TechniqueFx.act = function (V, a) { if (mine(a)) return; return f.apply(this, arguments); }; }
  // her lantern can be off its crook (p.noLamp: it's been thrown), and her crook out of her hand (p.noStaff)
  if (typeof lookLantern === 'function') { const f = lookLantern; lookLantern = function (G, R, p) { if (p.noStaff > 0.5) return; return f.call(this, p.noLamp > 0.5 ? Object.assign({}, G, { lamp: { x: NaN, y: NaN } }) : G, R, p); }; }
  // (the first shaft of light of a fight stops the picture for a moment: it's drawn once where nobody sees it, as she begins)
  CeM.add = (id, K) => { const bk = K.back; return PtK.add(id, Object.assign({ who: 'healer', song: true, keep: ['beat', 'ally'], after: 0.8 }, K, { back(q, T, S) { if (!CeL.warm) { CeL.warm = 1; CeL.shaft(q, -60, -60, 0, 0.1, 30, [255, 226, 160], 0.1); } if (bk) bk.call(this, q, T, S); } })); };
  // the notes of the call on the move's own clock
  CeM.call = S => S.mem.cl || (S.mem.cl = (S.a.call || []).map(c => PtK.T(S, c.t)));
}
