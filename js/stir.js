'use strict';
// (2026-12-24, plan 79) The place answers. The user: "i want a full visual improvement for all the moves even something slight that'd give it more life".
// A blow used to land on a floor that didn't notice. Now, in every fight and for every move, the party's and the enemies':
//   - bits of the floor hop up where a blow lands and go the way it went, more for a heavy one; they bounce once and lie there a moment
//   - whoever runs hard kicks some up behind them, skids to a stop in it, and comes down out of the air with a puff to both sides
//   - what hangs in the air there (ash, petals, snow, sparks) is pushed along by the blow, and drifts back
//   - the grass close to you bends away from it and swings back
//   - the others feel it: the wind of it gets to them a moment later, blows their hair, capes and scarves back, and they duck behind it a little
// The bits are the colours of the ground they came from: read off the field's own picture once, so sand throws sand and stone throws grit, in any field
// there will ever be. Nothing here touches the fight. Reduced motion: none of it. ?stir=old in the address shows the fights without it.
const Stir = {
  L: [], air: [], seed: 1, grid: null, gridOf: null, X: 40, Y: 14, y0: 206, y1: 356, off: typeof location !== 'undefined' && /[?&]stir=old\b/.test(location.search),
  live() { return !this.off && Settings.motion !== 'reduced'; },
  reset() { this.L.length = 0; this.air.length = 0; this.W.length = 0; }, W: [],
  // the floor's colours: for each part of it [dark, middle, light], as lit
  read() {
    const bg = Stage.bg; if (!bg || this.gridOf === bg) return; this.gridOf = bg; this.grid = null;
    try {
      const M = Stage.M, w = AW, h = this.y1 - this.y0, c = document.createElement('canvas'); c.width = this.X * 8; c.height = this.Y * 5; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
      g.drawImage(bg, M, M + this.y0, w, h, 0, 0, c.width, c.height); const D = g.getImageData(0, 0, c.width, c.height).data, A = Light.amb || [0.7, 0.7, 0.7], G = [];
      for (let j = 0; j < this.Y; j++) for (let i = 0; i < this.X; i++) {
        const P = []; for (let b = 0; b < 5; b++) for (let a = 0; a < 8; a++) { const o = ((j * 5 + b) * c.width + i * 8 + a) * 4; if (D[o + 3] > 128) P.push([D[o], D[o + 1], D[o + 2]]); }
        if (P.length < 12) { G.push(null); continue; } P.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2]); const pick = (k, m) => { const q = P[Math.floor(k * (P.length - 1))]; return '#' + q.map((v, n) => clamp(Math.round(v * Math.min(1, A[n] * 0.7 + 0.42) * m + (m > 1 ? 14 : 0)), 0, 255).toString(16).padStart(2, '0')).join(''); };
        G.push([pick(0.08, 0.5), pick(0.6, 1.25), pick(0.95, 1.95)]);
      }
      this.grid = G;
    } catch (e) { this.grid = null; }
  },
  at(x, y) { if (!this.base) { const W = typeof CluRoad !== 'undefined' && CluRoad.now, c = W && CluRoad.colOf(W.k); return c && c.R ? [c.R[1], c.R[c.R.length - 2], c.top || c.R[c.R.length - 1]] : null; } const G = this.grid; if (!G) return null; const i = clamp(Math.floor(x / AW * this.X), 0, this.X - 1), j = clamp(Math.floor((y - this.y0) / (this.y1 - this.y0) * this.Y), 0, this.Y - 1); return G[j * this.X + i]; },
  // the floor painted for this field is the one on the screen (a move may have taken everyone somewhere else)
  base: false, seen: -1, frame() { this.base = Stage.drewN !== this.seen; this.seen = Stage.drewN; },
  kick(o) { if (!this.live()) return; const C = this.at(o.x, o.y); if (!C) return; if (this.L.length > 26) this.L.shift(); this.L.push(Object.assign({ n: 5, k: 0.5, dir: 1, back: 0.22, wide: 16, C, seed: this.seed++ }, o)); },
  push(dir, w) { if (!this.live()) return; if (this.air.length > 10) this.air.shift(); this.air.push({ t0: App.wall || 0, dir, w }); },
  // how far what's in the air has been pushed by now, and how far the near grass leans (per pixel of its height)
  wx(t) { let x = 0; for (const e of this.air) { const u = t - e.t0; if (u > 0 && u < 6) x += e.dir * (5 + 15 * e.w) * (1 - Math.exp(-u * 5)) * Math.exp(-u * 0.9); } return clamp(x, -34, 34); },
  lean(t) { let x = 0; for (const e of this.air) { const u = t - e.t0; if (u > 0 && u < 1.2) x += e.dir * (0.012 + 0.04 * e.w) * Math.exp(-u * 4.2) * Math.cos(u * 15) * Math.min(1, u / 0.03); } return clamp(x, -0.07, 0.07); },
  draw(q, t, front) {
    const G = 430; this.L = this.L.filter(e => t < e.t0 + 1.5 && t > e.t0 - 3); if (!this.L.length) return; q.save(); q.globalAlpha = 1;
    for (const e of this.L) {
      const u = t - e.t0; if (u < 0) continue; const s = e.seed % 997, K = Math.sqrt(e.k);
      for (let i = 0; i < e.n; i++) {
        const dy = (hash2(i, 5, s) - 0.42) * 11; if ((dy >= 0) !== front) continue; const end = 0.62 + 0.75 * hash2(i, 7, s); if (u > end) continue;
        const v = (70 + 190 * hash2(i, 3, s)) * K, T1 = 2 * v / G, v2 = v * 0.34, T2 = 2 * v2 / G, w = (hash2(i, 2, s) < e.back ? -0.6 : 1) * (18 + 105 * hash2(i, 1, s)) * K * e.dir;
        const z = u < T1 ? v * u - G / 2 * u * u : u < T1 + T2 ? v2 * (u - T1) - G / 2 * (u - T1) * (u - T1) : 0, go = u < T1 ? u : T1 + 0.4 * (Math.min(u, T1 + T2) - T1);
        const x = Math.round(e.x + (hash2(i, 4, s) - 0.5) * e.wide + w * go), y = Math.round(e.y + dy - z), h6 = hash2(i, 6, s), big = h6 < 0.4 + 0.35 * e.k, chip = h6 < 0.1 + 0.26 * e.k, c = e.C[hash2(i, 8, s) < 0.45 ? 1 : 2];
        if (z < 1.5) { q.fillStyle = e.C[0]; q.fillRect(x, y + (big ? 1 : 0), big ? 3 : 2, 1); }          // (what little shadow it has)
        q.fillStyle = c; if (chip && u < end - 0.1) { const up = Math.floor(u * 14 + i) % 2 && z > 1; q.fillRect(x, y - 2, up ? 2 : 3, up ? 3 : 2); q.fillStyle = e.C[1]; q.fillRect(x + 1, y - 1, up ? 1 : 2, up ? 2 : 1); q.fillStyle = e.C[0]; q.fillRect(x + (up ? 1 : 2), y, 1, 1); } else if (big && u < end - 0.12) { q.fillRect(x, y - 1, 2, 2); q.fillStyle = e.C[1]; q.fillRect(x + 1, y, 1, 1); } else q.fillRect(x, y, 1, 1);
      }
    }
    q.restore();
  },
  // a blow has landed on somebody
  land(V, e) {
    const b = e.blow, a = e.act; if (!b || !a || !a.actor || !b.def || b.def.dud || b.def.beat || b.def.heal || b.key === 'dodge') return;
    const u = b.struckU || b.tgt || a.target; if (!u || u.side === a.actor.side) return; const v = V.of(u), av = V.of(a.actor); if (!v || !av) return;
    const W = clamp(blowWeight(b.def, av.art && av.art.mass || 1), 0.1, 1.4) * (a.fin ? 1.3 : 1), ok = e.grade === 'clean' || e.grade === 'good', foe = a.actor.side === 'enemy', dir = V.dirOf(a.actor), up = -(v.lift || 0), k = clamp((0.22 + 0.55 * W) * (foe && ok ? 0.6 : !foe && e.grade === 'miss' ? 0.5 : 1), 0.15, 1.15);
    if (up < 26) this.kick({ x: v.x + dir * 3, y: v.y + 1, dir, k, n: Math.round(8 + 20 * k), t0: e.t }); this.push(dir, k); if (this.W.length > 8) this.W.shift(); this.W.push({ x: v.x, y: v.y, t0: e.t, dir, k: k * (b.def.wt >= 9 ? 1.2 : 1), of: u, by: a.actor, done: {} });
  },
  // the wind of it, going out from there: whoever it reaches (never the one who was hit, or whoever hit them)
  wind(V, t) {
    for (const w of this.W) for (const v of V.vis) {
      if (!v || !v.u || v.u === w.of || v.u === w.by || w.done[v.u.id] || v.u.off) continue; const d = Math.hypot(v.x - w.x, (v.y - w.y) * 1.6), at = w.t0 + 0.02 + d / 1100; if (t < at) continue; w.done[v.u.id] = 1; if (t > at + 0.3 || d > 300) continue;
      const f = w.k * (1 - d / 340), dir = w.dir; if (f < 0.12) continue; const S = v.gustS; if (!S || t < S.t0 || S.f * Math.exp(-(t - S.t0) * 6) < f) v.gustS = { t0: t, dir, f };
      const rig = v.gc && v.gc.rig; if (rig && rig.gust) rig.gust(dir * V.dirOf(v.u) * 620 * f, 0, 260 * f);          // (Ash: his scarf and coat tails)
      const C = v.cl; if (C && C.ch) { const m = v.art.mirror || v.art.clothFlip ? -1 : 1; for (const c in C.ch) { const P = C.ch[c]; if (P) P.forEach((n, i) => { const q = i / Math.max(1, P.length - 1); n.px -= m * dir * 5.2 * f * q; n.py += 2 * f * q; }); } }
    }
  },
  // and they duck behind it: down and back, up again
  duck(V, v, p, t) {
    const S = v.gustS; if (!S || !p || v.u.side !== 'hero' || v.u.down || v.fallT != null) return; const s = t - S.t0; if (s < 0 || s > 0.8 || V.actOf(v, t) || v.react && t >= v.react.t0) return; const F = V.F, a = F && F.act;
    if (a && a.blows && a.blows.some(b => (b.struckU || b.tgt || a.target) === v.u && isFinite(b.L) && b.L > t && b.L < t + 0.3)) return; const e = (s < 0.07 ? s / 0.07 : Math.exp(-(s - 0.07) * 6.5)) * Math.min(1, S.f), r = S.dir * V.dirOf(v.u);          // (r: -1, from the front)
    if ('sth' in p) { p.sth -= 3.5 * e; p.crouch = (p.crouch || 0) + 4 * e; p.leanF = (p.leanF || 0) + (r < 0 ? 0.1 : 0.16) * e; } else { if ('drop' in p) p.drop += 3 * e; if ('lean' in p) p.lean += (r < 0 ? 1.5 : 2.5) * e; }
  },
  // feet: running hard, stopping short, coming down
  feet(V, t) {
    for (const v of V.vis) {
      if (!v || !v.u || !v.art || v.u.off) continue; const up = -(v.lift || 0), S = v.stir; if (!S || S.F !== V.F || t < S.t) { v.stir = { F: V.F, t, x: v.x, up, vx: 0, vu: 0, top: up, n: t }; continue; }
      const dt = t - S.t; if (dt < 0.004) continue; const dx = v.x - S.x, vx = dx / dt, vu = (up - S.up) / dt, far = Math.abs(dx) > 70, m = clamp(v.art.mass || 1, 0.4, 3);
      if (!far && !v.u.down && !v.art.floats) {
        const on = up < 5, fast = Math.abs(vx) > 210; if (on && fast && t - S.n > 0.042) { S.n = t; this.kick({ x: v.x - Math.sign(vx) * 6, y: v.y + 1, dir: -Math.sign(vx), k: 0.13 + 0.05 * m, n: 2, back: 0.4, wide: 8, t0: t }); }
        if (on && Math.abs(S.vx) > 230 && Math.abs(vx) < 110) { this.kick({ x: v.x + Math.sign(S.vx) * 5, y: v.y + 1, dir: Math.sign(S.vx), k: 0.24 + 0.12 * m, n: Math.round(4 + 2 * m), back: 0.1, t0: t }); this.push(Math.sign(S.vx), 0.12); }
        if (up < 2 && S.up > 1 && S.top > 13 && S.vu < -110) { const n = Math.round(3 + 2 * m), K = clamp(0.16 + 0.1 * m + S.top / 500, 0, 0.8); this.kick({ x: v.x + 6, y: v.y + 1, dir: 1, k: K, n, back: 0, t0: t }); this.kick({ x: v.x - 6, y: v.y + 1, dir: -1, k: K, n, back: 0, t0: t }); }
      }
      S.top = up < 2 ? 0 : Math.max(S.top, up); S.t = t; S.x = v.x; S.up = up; S.vx = far ? 0 : S.vx * 0.35 + vx * 0.65; S.vu = vu;
    }
  },
};
if (typeof View !== 'undefined' && typeof document !== 'undefined') (() => {
  const safe = fn => { try { fn(); } catch (e) { if (!Stir.said) { Stir.said = true; console.error(e); } } }, on = View.on, up = View.update, rs = View.reset, fl = Fx.drawFloor, dr = Fx.draw;
  View.reset = function (F) { Stir.reset(); return rs.call(this, F); };
  View.on = function (e) { const r = on.call(this, e); if (e.type === 'land' && Stir.live()) safe(() => Stir.land(this, e)); return r; };
  View.update = function (t) { const r = up.apply(this, arguments); if (this.F && Stir.live()) safe(() => { Stir.read(); Stir.feet(this, t); Stir.wind(this, t); }); return r; };
  const po = View.poseOf; View.poseOf = function (v, t) { const R = po.apply(this, arguments); if (R && v.gustS && Stir.live()) safe(() => Stir.duck(this, v, R.p, t)); return R; };
  Fx.drawFloor = function (q, t) { Stir.frame(); const r = fl.apply(this, arguments); if (Stir.L.length) safe(() => Stir.draw(q, t, false)); return r; };
  Fx.draw = function (q, t) { if (Stir.L.length) safe(() => Stir.draw(q, t, true)); return dr.apply(this, arguments); };
})();
