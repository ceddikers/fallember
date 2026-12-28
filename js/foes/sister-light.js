'use strict';
// ASH'S SISTER (plan 69), second try at her moves (2026-12-23). The user on the first seven films: "they all feel pretty lackluster".
// Beside the Rival's moves it was plain why: she is pale on a pale floor, she stood still, her sword was hard to see, and her sun was a
// flat disc. So:
//   night     the stage goes dark behind the fighters when she means it. She is a sunrise: she needs a night to come up in
//   blade     her sword is a blade of light, longer than the steel, and it leaves its own light behind wherever it has really been
//   rays      each pass through someone leaves a burning line in the air. Four of them make a sun, with them in the middle of it
//   sun       drawn like the sun on an old card: open in the middle, straight rays and curling ones, each lit on one side
// Only the view: no hit is changed here. The keys are in sister-moves.js, everything else of hers in sister-fx.js.

const SLT = ['#4a1a52', '#c8446c', '#f0823a', '#ffc24a', '#fff2c4'];          // edge, rose, amber, gold, light
const slCB = a => ({ x: a.target.x, y: a.target.y - 26 });          // the middle of whoever she is cutting
const slWhole = a => !(a.done && a.bi < a.blows.length);
const slEase = { lin: k => k, in: k => k * k, out: k => 1 - (1 - k) * (1 - k), out3: k => 1 - Math.pow(1 - k, 3), io: k => smooth(k) };

// ---------------------------------------------------------------- where she is in it. [when, along from the target, nearer us, up, ease]
const SIS_PATH = {
  three(a) {
    const g = a.target, u = a.actor, L = a.blows.map(b => b.L), hx = u.x - g.x, hy = u.y - g.y, z = L[3];
    return [[a.t0 + 1.0, hx, hy, 0], [L[0] - 0.15, 86, 0, 0, 'in'], [L[0], 27, -1, 0, 'lin'], [L[0] + 0.12, -72, -3, 0, 'lin'], [L[0] + 0.34, -98, 2, 0, 'out3'],
      [L[1] - 0.14, -94, 3, 0, 'io'], [L[1], -27, 1, 10, 'in'], [L[1] + 0.14, 44, 0, 74, 'lin'], [L[1] + 0.34, 60, 0, 96, 'out'], [L[2] - 0.14, 40, 0, 104, 'io'],
      [L[2], 25, 1, 14, 'in'], [L[2] + 0.05, 23, 2, 0, 'lin'], [L[2] + 0.2, 24, 2, 0, 'lin'], [L[2] + 0.58, 108, 5, 0, 'out3'],
      [z - 0.16, 114, 5, 0, 'io'], [z, 28, 1, 8, 'in'], [z + 0.14, -46, -2, 72, 'lin'], [z + 0.52, -64, -2, 96, 'out'], [z + 1.16, hx, hy, 0, 'arc', 46]];
  },
};
// where she is, said outright, for the parts that are round something; null: the keys above. And how she is turned while she is there
const SIS_AT = {}, SIS_TURN = {}, SIS_CAM = {}, SIS_ACT = {}, SIS_FLOORLIT = {}, SIS_SKY = {};
SIS_CAM.three = a => { const L = a.blows.map(b => b.L), z = L[3], g = a.target, X = g.x, Y = g.y; return [[a.t0 + 0.34, 'h', -4, -26, 2.1, 1], [a.t0 + 0.86, 'h', -4, -26, 2.45, 1], [L[0] - 0.12, 'x', X + 12, Y - 28, 1.6, 1], [L[0] + 0.3, 'x', X - 8, Y - 30, 1.65, 1], [L[1] - 0.04, 'x', X - 2, Y - 38, 1.6, 1], [L[1] + 0.3, 'x', X + 8, Y - 58, 1.55, 1], [L[2] - 0.08, 'x', X + 8, Y - 52, 1.55, 1], [L[2] + 0.12, 'x', X + 6, Y - 32, 1.8, 1], [L[2] + 0.55, 'h', -14, -28, 2.0, 1], [Math.max(L[2] + 0.56, z - 0.42), 'h', -14, -28, 2.35, 1], [z - 0.06, 'x', X + 2, Y - 34, 1.5, 1], [z + 0.1, 'x', X, Y - 38, 1.42, 1], [z + 0.6, 'x', X, Y - 46, 1.5, 1], [z + 1.12, 'h', -10, -30, 1.7, 1], [z + 1.4, 'h', -10, -28, 2.4, 1], [z + 2.0, 'h', -12, -28, 2.6, 1], [z + 2.42, 'h', 0, -22, 1.2, 0]]; };
// (the last blow's freeze puts the rest of her keys off a little, a.tailLate: everything after it goes by the same clock)
function sisT(a, T) { if (!a.blows.length) return T;          // (Enough: she stops the spar, there is no blow in it)
  const l = a.done && slWhole(a) ? a.tailLate || 0 : 0, z = a.blows[a.blows.length - 1].L + 0.1; return l > 0 && T > z ? Math.max(z, T - l) : T; }
function sisPathAt(a, T) {
  const f = SIS_PATH[a.move.sis]; if (!f) return null; const g = a.target, u = a.actor;
  if (!slWhole(a)) { const s = a.lastL, k = smooth(clamp((T - s - 0.1) / 0.5, 0, 1)), p = sisPathRaw(a, Math.min(T, s)); return { x: lerp(p.x, u.x, k), y: lerp(p.y, u.y, k), up: p.up * (1 - k) + 30 * 4 * k * (1 - k) }; }          // (stopped part-way: straight home)
  void g; return sisPathRaw(a, sisT(a, T));
}
function sisPathRaw(a, T) {
  const F = SIS_AT[a.move.sis], own = F && F(a, T); if (own) return own;
  const K = SIS_PATH[a.move.sis](a), g = a.target, at = p => ({ x: g.x + p[1], y: g.y + p[2], up: p[3] }); if (T <= K[0][0]) return at(K[0]);
  for (let i = 1; i < K.length; i++) if (T < K[i][0]) {
    const p = K[i - 1], q = K[i], k = clamp((T - p[0]) / (q[0] - p[0]), 0, 1); if (q[4] === 'arc') return { x: g.x + lerp(p[1], q[1], k), y: g.y + lerp(p[2], q[2], k), up: lerp(p[3], q[3], k * k) + q[5] * 4 * k * (1 - k) * (1 - k * 0.5) };
    const e = slEase[q[4] || 'io'](k); return { x: g.x + lerp(p[1], q[1], e), y: g.y + lerp(p[2], q[2], e), up: lerp(p[3], q[3], e) };
  }
  return at(K[K.length - 1]);
}

// ---------------------------------------------------------------- how dark it is, and how much of her blade is alight
const SIS_NIGHT = {
  three(a, t) { const z = a.blows[3].L, out = slWhole(a) ? z + 1.9 : a.lastL + 0.1, up = smooth(clamp((t - a.t0 - 0.1) / 0.5, 0, 1)), b = slWhole(a) && t > z ? lerp(0.78, 0.66, smooth(clamp((t - z - 0.5) / 0.6, 0, 1))) : 1; return up * b * (1 - smooth(clamp((t - out) / 0.45, 0, 1))); },
};
// { len: how far along the blade the light has got, tip: a flame left at the very end }
const SIS_LIT = {
  three(a, T) { const z = a.blows[3].L; if (!slWhole(a)) return { len: 1 - clamp((T - a.lastL) / 0.3, 0, 1), tip: 0 }; return { len: smooth(clamp((T - a.t0 - 0.4) / 0.3, 0, 1)) * (1 - smooth(clamp((T - z - 1.38) / 0.22, 0, 1))), tip: clamp((T - z - 1.44) / 0.12, 0, 1) * (T < z + 1.88 ? 1 : 0) }; },
};

// a point on her (forward, down from her feet) to a place on the stage, turned as the whole body is turned
function slWorld(P, p, e) { const s = (p.fl || 0) > 0.5 ? -1 : 1, r = (p.roll || 0) * D2R, pv = 20, dy = e.y + pv, x = e.x * Math.cos(r) - dy * Math.sin(r), y = e.x * Math.sin(r) + dy * Math.cos(r); return { x: P.x + s * x, y: P.y - P.up - (p.jy || 0) - pv + y }; }
const SL_LONG = 1.5;          // how much longer than the steel the light is
function slBlade(a, T) {
  const q0 = poseAt(actionKeys(a), SIS_POSES, 'idle', T), tr = SIS_TURN[a.move.sis], p = tr ? tr(a, sisT(a, T), q0) : q0, P = sisPathAt(a, T), E = ART.sister.edge(p), b = E[0], e = E[E.length - 1], q = { x: b.x + (e.x - b.x) * SL_LONG, y: b.y + (e.y - b.y) * SL_LONG };
  return { p, b: slWorld(P, p, b), e: slWorld(P, p, q) };
}
// the same for the picture of her that is on the stage now: the sword exactly as it was drawn
function slNow(v, a, T) { const E = v.st && v.st.edge; if (!E || !E.length) return slBlade(a, T); const P = sisPathAt(a, T), b = E[0], e = E[E.length - 1]; return { p: v.p, b: slWorld(P, v.p, b), e: slWorld(P, v.p, { x: b.x + (e.x - b.x) * SL_LONG, y: b.y + (e.y - b.y) * SL_LONG }) }; }
// what is over her: the light left by the blade in the last tenth of a second, then the blade
{
  const A = ART.sister, over = A.drawOver; A.drawOver = function (q, v, t) {
    if (over) over.call(this, q, v, t); const F = View.F, a = F && F.act; if (!a || a.actor !== v.u || !SIS_PATH[a.move && a.move.sis]) return;
    const T = View.dispTime(a, t), l = SIS_LIT[a.move.sis](a, sisT(a, T)), N = 26, D = 0.13; if (l.len <= 0.02 && l.tip <= 0) return;
    if (l.len > 0.5 && !l.still) {
      // (her arm goes round in eighths, and what it left had corners. Each place is an average of the ones about it; the newest stays where the blade is)
      const Z = []; for (let i = 0; i <= N; i++) Z.push(slBlade(a, T - D * i / N)); const av = (i, k) => { const m = Math.min(i, N - i, 4); let x = 0, y = 0, n = 0; for (let j = -m; j <= m; j++) { const q = Z[i + j][k], w = m + 1 - Math.abs(j); x += q.x * w; y += q.y * w; n += w; } return { x: x / n, y: y / n }; };
      let P = null; for (let i = N; i >= 0; i--) {
        const B = { b: av(i, 'b'), e: av(i, 'e') }, age = i / N; if (P) {
          const d = Math.hypot(B.e.x - P.e.x, B.e.y - P.e.y), sp = d / (D / N), w = clamp((sp - 480) / 420, 0, 1); if (w > 0) {
            const n = Math.max(1, Math.ceil(d)); for (let s = 0; s < n; s++) {
              const k = s / n, bx = lerp(P.b.x, B.b.x, k), by = lerp(P.b.y, B.b.y, k), ex = lerp(P.e.x, B.e.x, k), ey = lerp(P.e.y, B.e.y, k), R = Math.hypot(ex - bx, ey - by), g = age - k / N, r0 = 0.5 + 0.42 * g;
              for (let r = Math.floor(R * r0); r <= R; r++) { const u = r / R, H = hash2(r, 5, a.t0 * 7 | 0); if (H < g * 1.25 - 0.12 - (u > 0.94 ? 0.5 : 0)) continue; const d1 = (1 - u) * 2.2 + g, c = u > 0.955 ? (g < 0.5 ? SLT[4] : SLT[3]) : d1 + H * 0.16 < 0.4 ? SLT[3] : d1 + H * 0.2 < 0.78 ? SLT[2] : d1 + H * 0.2 < 1.25 ? SLT[1] : '#7a3690'; q.globalAlpha = w; sfxPx(q, bx + (ex - bx) * u, by + (ey - by) * u, 1, 1, c); }
            }
          }
        }
        P = B;
      }
      q.globalAlpha = 1;
    }
    const B = slNow(v, a, T), dx = B.e.x - B.b.x, dy = B.e.y - B.b.y, R = Math.hypot(dx, dy) || 1, nx = -dy / R, ny = dx / R, fk = Math.floor(t * 24);
    if (l.len > 0.02) {
      const n = R * l.len; sfxGlow(q, B.b.x + dx * 0.55 * l.len, B.b.y + dy * 0.55 * l.len, 20 * l.len + 6, SFX_G, 0.2);
      for (let r = 2; r <= n; r++) { const u = r / R, w = u > 0.86 ? 1 : 2, x = B.b.x + dx * u, y = B.b.y + dy * u, H = hash2(r, fk, 3); for (let j = -w; j <= w; j++) sfxPx(q, x + nx * j, y + ny * j, 1, 1, Math.abs(j) === w && w > 1 ? (H > 0.5 ? SLT[2] : SLT[3]) : SLT[4]); if (H > 0.8) sfxPx(q, x + nx * w, y + ny * w - 1 - H * 3, 1, 2, H > 0.9 ? SLT[3] : SLT[1]); }
      if (l.len < 1) { const u = l.len; sfxGlow(q, B.b.x + dx * u, B.b.y + dy * u, 12, SFX_G, 0.6); sfxPx(q, B.b.x + dx * u - 1, B.b.y + dy * u - 1, 3, 3, '#ffffff'); }
    }
    if (l.tip > 0) slFlame(q, B.b.x + dx / SL_LONG, B.b.y + dy / SL_LONG, 11 * l.tip, t, T > a.blows[a.blows.length - 1].L + 1.8 ? -7 : 0);
  };
}
// the game's own burst on a hit would go over both of them: here it goes behind, and smaller
{ const ad = Fx.add; Fx.add = function (o) { const a = View.F && View.F.act; if (a && a.move && a.actor && a.actor.side === 'enemy' && SIS_PATH[a.move.sis] && !o.sis && !o.hitBehind && (o.type === 'burst' || o.type === 'sparks' || o.type === 'spray')) { o.hitBehind = a.target; if (o.r) o.r *= 0.8; } return ad.call(this, o); }; }
// one candle flame, w the way it is leaning
function slFlame(q, x, y, h, t, w) { sfxGlow(q, x, y - h * 0.5, h * 1.8, SFX_G, 0.4); for (let i = 0; i <= h; i++) { const k = i / h, r = (k < 0.3 ? 0.6 + k * 1.6 : 1.1 * (1 - k) / 0.7) * h * 0.24, s = Math.sin(t * 17 + k * 4) * k * 1.4 + w * k * k; for (let j = -Math.ceil(r); j <= r; j++) sfxPx(q, x + j + s, y - i, 1, 1, Math.abs(j) > r - 1 ? (k > 0.6 ? SLT[1] : SLT[2]) : k < 0.55 ? SLT[4] : SLT[3]); } }

SIS_FLOORLIT.three = (a, t) => { const z = a.blows[a.blows.length - 1].L, C = slCB(a); return slWhole(a) && t > z ? { x: C.x, y: C.y + 22, k: clamp((t - z) / 0.05, 0, 1) * Math.pow(1 - clamp((t - z) / 1.15, 0, 1), 1.3) } : null; };
// ---------------------------------------------------------------- night, behind the fighters
{
  const sb = View.drawSlowBack; View.drawSlowBack = function (g, t) {
    sb.call(this, g, t); const F = this.F, a = F && (F.act || F.lastAct), f = a && a.move && SIS_NIGHT[a.move.sis]; if (!f || t < a.t0) return; if (SIS_SKY[a.move.sis] && SIS_SKY[a.move.sis](this, g, a, t)) return; const k = f(a, t); if (k <= 0.01) return;
    const X = -LPAD - 60, Y = -LPAD - 60, W = AW + LPAD * 2 + 120, H = AH + LPAD * 2 + 120, own = typeof SisNights !== 'undefined' && SisNights.draw(g, a, t, k); g.save();          // (2026-12-28: each move has a night of its own, sister-nights.js. This plain one is for whatever hasn't)
    if (!own) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = k; g.fillStyle = '#2c2470'; g.fillRect(X, Y, W, H); }
    if (!own) { g.globalCompositeOperation = 'source-over'; const G = g.createLinearGradient(0, 0, 0, AH); G.addColorStop(0, '#05031a'); G.addColorStop(0.5, '#120a34'); G.addColorStop(1, '#070318'); g.globalAlpha = 0.66 * k; g.fillStyle = G; g.fillRect(X, Y, W, H);
    for (let i = 0; i < 46; i++) { const h = j => hash2(i, j, 71), s = 0.5 + 0.5 * Math.sin(t * (1.5 + 3 * h(1)) + i); g.globalAlpha = k * (0.25 + 0.6 * s) * (h(2) < 0.3 ? 1 : 0.6); g.fillStyle = h(3) < 0.4 ? '#ffd9b0' : '#cdbcff'; g.fillRect(Math.round(h(4) * AW), Math.round(4 + h(5) * 150), 1, 1); } }
    if (a._stars) a._stars();
    // the light she stands in, on the floor under her
    const v = this.of(a.actor), l = SIS_LIT[a.move.sis](a, sisT(a, t)); if (v && (l.len > 0 || l.tip > 0 || l.pool > 0)) { const up = -Math.min(0, v.lift || 0), r = (62 + up * 0.5) * Math.max(l.len, l.tip * 0.5, l.pool || 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * 0.5 / (1 + up / 60); g.translate(v.x, v.y); g.scale(1, 0.34); const R = g.createRadialGradient(0, 0, 0, 0, 0, r); R.addColorStop(0, 'rgba(255,170,90,0.85)'); R.addColorStop(0.45, 'rgba(220,90,110,0.32)'); R.addColorStop(1, 'rgba(90,40,150,0)'); g.fillStyle = R; g.fillRect(-r, -r, r * 2, r * 2); }
    g.restore();
    const fl = SIS_FLOORLIT[a.move.sis], C = fl && fl(a, t); if (C && C.k > 0.01) {          // (her fire, on the floor of the stage)
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = C.k; g.translate(C.x, C.y); g.scale(1, C.sq || 0.55); const r = C.r || 330, R = g.createRadialGradient(0, 0, 10, 0, 0, r); R.addColorStop(0, 'rgba(255,150,70,0.5)'); R.addColorStop(0.3, 'rgba(236,96,80,0.34)'); R.addColorStop(0.65, 'rgba(150,50,120,0.16)'); R.addColorStop(1, 'rgba(70,30,120,0)'); g.fillStyle = R; g.fillRect(-r - 10, -r - 10, r * 2 + 20, r * 2 + 20); g.restore();
    }
  };
}

// ---------------------------------------------------------------- the lines she leaves, and the sun they make
// ang: the way she went (down is +). It runs out from where she came in to where she went out, then burns there until the last cut
FX_KINDS.sisRay = (q, e, u, dt, t) => {
  const a = e.a, z = a.blows[a.blows.length - 1].L, end = slWhole(a) ? z : a.lastL, f = clamp((t - end) / 0.16, 0, 1); if (f >= 1) return;
  const C = slCB(a), g = easeOut(clamp(dt / 0.2, 0, 1)), R = e.R, ca = Math.cos(e.ang), sa = Math.sin(e.ang), hot = clamp(1 - dt / 0.3, 0, 1), near = slWhole(a) ? smooth(clamp((t - z + 0.5) / 0.5, 0, 1)) : 0, W = s => (1.3 + 2 * hot + 1.3 * near) * Math.pow(Math.max(0, 1 - Math.abs(s) / R), 0.6) * (1 - f);
  // flames standing up off it, each one leaning and licking by itself
  for (let i = 0; i < 15; i++) { const h = j => hash2(i, j, e.seed + 2), s = -R * 0.9 + 1.8 * R * (i + 0.2 + 0.6 * h(1)) / 15; if (s > -R + 2 * R * g) continue; const H = (4 + 6 * h(2)) * (0.45 + 0.55 * Math.sin(t * (7 + 5 * h(3)) + i * 2.1)) * (1 - Math.abs(s) / R * 0.6) * (1 + 0.6 * near) * (1 - f); for (let y = 0; y < H; y++) { const k = y / H, r = 1.6 * (1 - k), x = C.x + ca * s + Math.sin(t * 9 + i + k * 3) * k * 2; sfxPx(q, x - r, C.y + sa * s - W(s) - y, Math.max(1, Math.round(r * 2)), 1, k > 0.6 ? SLT[1] : k > 0.25 ? SLT[2] : SLT[3]); } }
  // (drawn a column at a time, or a row at a time when it is steep, so a slanting one has no holes. Fat and white in the middle, thinning to a point, the last of it in dashes)
  const flat = Math.abs(ca) > 0.7, c = flat ? ca : sa, m = Math.round(R * Math.abs(c)); for (let i = -m; i <= m; i++) {
    const s = i / c, u = Math.abs(s) / R; if (s > -R + 2 * R * g || (u > 0.78 && ((Math.round(R - Math.abs(s)) >> 1) + 9) % (u > 0.9 ? 4 : 5) === 0)) continue; const w = W(s) * (1 - 0.72 * u) * (0.88 + 0.12 * Math.sin(s * 0.3 - t * 14)) * 1.5 / Math.abs(c), n = Math.max(1, Math.round(w * 2)), x = C.x + ca * s, y = C.y + sa * s;
    const put = (d, l, col) => { if (l < 1) return; if (flat) sfxPx(q, x, y - d, 1, l, col); else sfxPx(q, x - d, y, l, 1, col); }; if (n > 2) put(n / 2 + 1, n + 2, SLT[0]); put(n / 2, n, u > 0.8 ? SLT[1] : SLT[2]); put(n * 0.36, Math.round(n * 0.72), u > 0.6 ? SLT[2] : SLT[3]); if (u < 0.55 || hot > 0.3) put(n * 0.18, Math.max(n > 2 ? 1 : 0, Math.round(n * 0.36)), SLT[4]);
  }
  const hd = -R + 2 * R * g; if (g < 1) sfxGlow(q, C.x + ca * hd, C.y + sa * hd, 14, SFX_G, 0.45);
};
// one ray of the sun: from r0 out to r1 along A, wide at the bottom, curl: how much it waves. Lit on its left, in shade on its right, a bright ridge between
// bend: it leans over by this much on its way out. belly: fattest part-way out instead of at the root. sq: lying on the floor, seen from where we stand
function slRay(q, C, A, r0, r1, W, curl, fade, seed, ph, o = {}) {
  const L = r1 - r0, sq = o.sq || 1; if (L < 2) return; let si = 0; for (let s = 0; s <= L; s += 0.7, si++) {          // (o.big: the middle of a wide one in squares of two, for a third of the work; the edges stay fine)
    const k = s / L, w = W * (o.belly ? Math.pow(Math.sin(Math.PI * Math.pow(clamp(k * 0.97 + 0.03, 0, 1), 0.62)), 0.9) : Math.pow(1 - k, 0.8) * (0.55 + 0.45 * Math.min(1, k * 6))), b = A + curl * Math.sin(k * 5.2 + ph) * 0.16 + (o.bend || 0) * k, r = r0 + s, ca = Math.cos(b), sa = Math.sin(b), n = Math.ceil(w * 1.3);
    for (let j = -n; j <= n; j++) { const x = ca * r - sa * j / 1.3, y = (sa * r + ca * j / 1.3) * sq, X = Math.round(C.x + (o.B ? x * o.B[0] + y * o.B[2] : x)), Y = Math.round(C.y + (o.B ? x * o.B[1] + y * o.B[3] : y)); const e = n ? Math.abs(j) / n : 0, z = o.big && n > 4 && e < 0.7 && Math.abs(j) > 1 ? 2 : 1; if (z > 1 && (si % 2 || (j + 99) % 3 === 0)) continue; sfxPx(q, X, Y, z, z, e > 0.8 && n > 1 ? SLT[k > 0.5 ? 1 : 0] : j === 0 ? SLT[4] : j < 0 ? (k > 0.7 ? SLT[2] : SLT[3]) : (k > 0.45 ? SLT[1] : SLT[2])); }
  }
}
FX_KINDS.sisSunrise = (q, e, u, dt, t) => {
  const C = { x: e.x, y: e.y }, g = dt < 0.07 ? 1.14 * easeOut(dt / 0.07) : 1 + 0.14 * Math.max(0, 1 - (dt - 0.07) / 0.1), f = clamp((dt - 0.46) / (e.life - 0.46), 0, 1), R = e.r, turn = dt * 0.28 + f * 0.25;
  sfxGlow(q, C.x, C.y, R * 2.2, SFX_G, 0.13 * (1 - f));
  for (let i = 0; i < 16; i++) { const long = i % 2 === 0, A = i / 16 * TAU + turn, own = clamp(f * 1.35 - hash2(i, 1, e.seed) * 0.35, 0, 1), l0 = (long ? 74 : 38) * g, r0 = R * g + own * own * (long ? 58 : 44) + own * 6, r1 = R * g + l0 + own * own * (long ? 44 : 34); if (own < 1) slRay(q, C, A, r0, r1, (long ? 6.2 : 5) * (1 - own), long ? 0 : 1, 0, e.seed + i, t * 7 + i); }
  // the ring it all stands on: flame going round it, thinner and thinner
  const n = Math.ceil(TAU * R * 1.2), br = clamp(f / 0.45, 0, 1); if (br < 1) for (let i = 0; i < n; i++) { const A = i / n * TAU, sg = Math.abs(((A * 8 / TAU + turn * 2) % 1) - 0.5) * 2; if (sg > 1 - br) continue; const w = (3.4 + 1.8 * Math.sin(A * 5 + t * 12) + 1.2 * Math.sin(A * 9 - t * 17)) * g * Math.min(1, (1 - br - sg) * 4 + (br > 0 ? 0 : 1)); for (let j = -1; j < w; j++) { const r = R * g - j; sfxPx(q, C.x + Math.cos(A) * r, C.y + Math.sin(A) * r, 1, 1, j < 0 ? SLT[0] : j < 1 ? SLT[4] : j < 2.4 ? SLT[3] : j < 3.8 ? SLT[2] : SLT[1]); } }
};
// the candle blown out: a thread of smoke that curls, and the last embers going the way she blew
FX_KINDS.sisPuff = (q, e, u, dt) => {
  for (let i = 0; i < 34; i++) { const k = i / 34, y = -k * 30 * easeOut(Math.min(1, dt / 0.8)) - 1, x = Math.sin(k * 7 - dt * 5) * (1 + 5 * k) - 10 * dt * k; if (hash2(i, 2, 9) < u * 1.2 - 0.2) continue; q.globalAlpha = 0.75 * (1 - u) * (1 - k * 0.4); sfxPx(q, e.x + x, e.y + y, k > 0.5 ? 2 : 1, 1, k < 0.3 ? '#f0d8e8' : '#a890c8'); }
  for (let i = 0; i < 12; i++) { const H = j => hash2(i, j, 33), s = dt / (0.35 + 0.5 * H(1)); if (s > 1) continue; q.globalAlpha = 1; sfxPx(q, e.x - easeOut(s) * (14 + 40 * H(2)), e.y + (H(3) - 0.5) * 16 * s - 12 * s * s, H(4) < 0.4 ? 2 : 1, H(4) < 0.4 ? 2 : 1, s < 0.4 ? SLT[4] : s < 0.7 ? SLT[3] : SLT[1]); } q.globalAlpha = 1;
};
// a line of light on the floor where she went by, and grit off her heels
FX_KINDS.sisWake = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.12, 0, 1)), x1 = lerp(e.x0, e.x1, g), xs = lerp(e.x0, x1, smooth(clamp((dt - 0.08) / (e.life - 0.08), 0, 1))), d = Math.sign(e.x1 - e.x0) || 1; for (let x = xs; (x1 - x) * d > 0; x += d) { const k = Math.abs(x - e.x0) / Math.abs(e.x1 - e.x0), w = 2.2 * Math.pow(Math.sin(Math.PI * clamp(k, 0.02, 0.98)), 1.5) * (1 - u); if (hash2(Math.round(x / 3), 1, 4) < u * 1.1) continue; sfxPx(q, x, e.y - w * 0.5, 1, Math.max(1, Math.round(w)), k * (1 - u) > 0.55 ? SLT[3] : k * (1 - u) > 0.3 ? SLT[2] : SLT[1]); } };
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('sisWake');

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // her blade catching light: a breath in, and a bright edge at the top of it
  sisLight(S, t) { S.noise(t, 0.42, { filter: 'bandpass', f0: 500, f1: 5200, q: 1.2, gain: 0.2, attack: 0.3 }); [587, 880, 1175, 1760].forEach((f, i) => S.tone(t + 0.12 + i * 0.05, 0.9, { type: 'sine', f0: f, f1: f, gain: 0.03, attack: 0.02 })); S.burst(t + 0.34, { dur: 0.02, f: 5200, q: 1.4, gain: 0.24 }); },
  // a line left burning: one note of the chord each time, going up
  sisRay(S, t, o = {}) { const f = [587, 740, 880, 1175][o.i || 0]; S.tone(t, 1.6, { type: 'sine', f0: f, f1: f, gain: 0.05, attack: 0.004 }); S.tone(t, 1.1, { type: 'triangle', f0: f * 2, f1: f * 2, gain: 0.018, attack: 0.004 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 2600, f1: 900, q: 0.9, gain: 0.14, attack: 0.004 }); },
  sisPuff(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 1500, f1: 500, q: 0.7, gain: 0.24, attack: 0.03 }); S.tone(t + 0.16, 0.5, { type: 'sine', f0: 1175, f1: 587, gain: 0.02, attack: 0.01 }); },
});
