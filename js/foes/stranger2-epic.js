'use strict';
// THE STRANGER: HIS MOVES BROUGHT UP TO HIS ULTIMATE'S LEVEL (2026-12-10, the user: "bump up the other moves to this level").
// Laid over js/foes/stranger2-fx.js (which keeps each move's body work, path and base effects): per move, its own camera,
// darkness, held frames on its hits, and new effects for its big moments. Nothing here changes the rules or timings.
//   EPIC[id] = { cam(V, a, t, c, o) -> o, dark(V, a, t) -> 0..1, rate(a, t) -> x, fx(V, a, t, due, dir), after(V, a, t, v, p),
//                frames(a) -> [[t, big, x, y]] }   (all optional)
const EPIC = {};
// smooth window helpers: in over d0 from t0, out over d1 from t1
const epK = (t, t0, d) => smooth(clamp((t - t0) / d, 0, 1));
const epWin = (t, t0, d0, t1, d1) => epK(t, t0, d0) * (1 - epK(t, t1, d1));
const epMo = () => Settings.motion === 'reduced' ? 0.4 : 1;
// move the camera toward (x, y, z) by k
function epTo(o, c, x, y, z, k) { if (k <= 0) return o; return { x: lerp(o.x, x, k), y: lerp(o.y, y, k), z: lerp(o.z, lerp(c.z, z, epMo()), k) }; }
// a punch of zoom on a beat
function epPunch(o, t, T, amt) { if (t >= T && t < T + 0.5) o.z *= 1 + Math.exp(-(t - T) * 9) * amt * epMo(); return o; }
// the hit-stop: a held instant on each landing (big ones longer), then a quick ease back
function epStop(t, T, big) {
  const h = big ? 0.1 : 0.05;
  if (t >= T && t < T + h) return big ? 0.06 : 0.12;
  if (t >= T + h && t < T + h + 0.2) return lerp(0.4, 1, (t - T - h) / 0.2);
  return 1;
}
{
  const fxW = id => { const f0 = VG_FX[id]; VG_FX[id] = function (V, a, t, due, dir) { if (f0) f0(V, a, t, due, dir); const E = EPIC[id]; if (E && E.fx) E.fx(V, a, t, (k, T) => due('E' + k, T), dir); }; };
  const afW = id => { const f0 = VG_AFTER[id]; VG_AFTER[id] = function (V, a, t, v, p) { if (f0) f0(V, a, t, v, p); const E = EPIC[id]; if (E && E.after) E.after(V, a, t, v, p); }; };
  ['vgCenser', 'vgVault', 'vgWindow', 'vgKind', 'vgVerse', 'vgKeep', 'vgProcess', 'vgDark', 'vgWick', 'vgHymn', 'vgVigil'].forEach(id => { fxW(id); afW(id); });
  const cc0 = ART.stranger.cineCam;
  ART.stranger.cineCam = function (V, a, t, c) {
    const r = cc0 ? cc0.call(this, V, a, t, c) : null, E = EPIC[a.id];
    if (!E || !E.cam || !View.F || !vgOn(View.F)) return r;
    return E.cam(V, a, t, c, r || { x: c.x, y: c.y, z: c.z }) || r;
  };
  const cd0 = ART.stranger.cineDark;
  ART.stranger.cineDark = function (V, a, t) {
    const d0 = cd0 ? cd0.call(this, V, a, t) : 0, E = EPIC[a.id];
    return E && E.dark && View.F && vgOn(View.F) ? Math.max(d0, E.dark(V, a, t)) : d0;
  };
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act, E = a && EPIC[a.id];
    return E && E.rate && Settings.motion !== 'reduced' ? r * E.rate(a, t) : r;
  };
  // the impact frames: one inverted instant, then a warm wash; on big ones a shape of light where it landed
  const im0 = View.drawImpact;
  View.drawImpact = function (g, t) {
    im0.call(this, g, t);
    const a = this.F && (this.F.act || this.F.lastAct), E = a && EPIC[a.id]; if (!E || !E.frames) return;
    for (const [T0, big, X, Y, col] of E.frames(a)) {
      const q = t - T0; if (q < 0 || q > 0.16) continue;
      g.save();
      if (q < 0.04) {
        g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
        g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(40, 24, 4, 0.6)'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2);
        if (big && X != null) { g.fillStyle = col || '#ffffff'; epBurstShape(g, Math.round(X), Math.round(Y), big); }
      } else { g.globalAlpha = 0.22 * (1 - (q - 0.04) / 0.12); g.fillStyle = col || '#fff0c8'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); }
      g.restore();
    }
  };
}
// a star of light (the impact frame's shape): long thin spikes and a disc
function epBurstShape(g, X, Y, s) {
  const n = 8;
  for (let i = 0; i < n; i++) {
    const an = i / n * TAU + 0.2, L = (i % 2 ? 40 : 90) * s, w = i % 2 ? 2 : 4;
    for (let d = 0; d < L; d += 2) { const k = 1 - d / L, ww = Math.max(1, Math.round(w * k)); g.fillRect(Math.round(X + Math.cos(an) * d) - (ww >> 1), Math.round(Y + Math.sin(an) * d * 0.8) - (ww >> 1), ww, ww); }
  }
  const R = Math.round(10 * s); for (let j = -R; j <= R; j++) { const w = Math.round(R * Math.sqrt(1 - (j / (R + 0.5)) ** 2)); g.fillRect(X - w, Y + j, w * 2 + 1, 1); }
}

// ---------------------------------------------------------------- shared new effects
// a lantern breaking: ribs and paper flung out, its flame let go as a flower of light
FX_KINDS.epLampBreakF = function (q, e, u, dt) {
  const T = e.col || KS_GLOW;
  for (let i = 0; i < 22; i++) {
    const h = n => hash2(i, n, 1201 + (e.seed || 0)), an = h(1) * TAU, sp = 50 + 110 * h(2), x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt * 0.8 + 90 * dt * dt;
    const c = i % 4 === 0 ? '#3e2c1c' : i % 3 ? VG_PAPER[1] : '#ffffff';
    vgPx(q, x, y, c, 1 - u); if (i % 2) vgPx(q, x + Math.cos(an + 1.5), y + Math.sin(an + 1.5), c, (1 - u) * 0.75);
  }
  const k = easeOut(clamp(u * 2.5, 0, 1)), A = 1 - u;
  for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + (e.seed || 0), r = 4 + 16 * k; for (let s = 0; s < 1; s += 0.08) { const rr = r * Math.sin(s * Math.PI); vgPx(q, e.x + Math.cos(an + (s - 0.5) * 0.9) * rr * 1.2, e.y + Math.sin(an + (s - 0.5) * 0.9) * rr, s > 0.3 && s < 0.7 ? T[0] : T[1], A); } }
  vgBloom(q, e.x, e.y, 10 * (1 - u), 0.6 * A);
};
// a ring of light that stays flat on the floor (an ellipse), with motes thrown off its rim
FX_FLOOR.add('epFloorRingF');
FX_KINDS.epFloorRingF = function (q, e, u) {
  const r = lerp(e.r0 || 6, e.r1 || 60, easeOut(u)), n = Math.round(r * 5), A = 1 - u, T = e.col || KS_GLOW;
  for (let i = 0; i < n; i++) { const an = i / n * TAU; vgPx(q, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.3, i % 4 ? T[1] : '#ffffff', A); if (i % 7 === 0) vgPx(q, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.3 - 3 - 6 * u, T[2], A * 0.75); }
};
// a soft cone of light from (x0, y0) down to the floor at (x1, y1), width w at the floor
FX_KINDS.epConeF = function (q, e, u, dt) {
  const A = (u < 0.15 ? u / 0.15 : 1 - easeIn(clamp((u - 0.15) / 0.85, 0, 1))) * (e.a || 1), T = e.col || KS_GLOW, H = Math.max(1, e.y1 - e.y0);
  for (let y = Math.round(e.y0); y <= e.y1; y += 1) {
    const s = (y - e.y0) / H, cx = lerp(e.x0, e.x1, s), hw = Math.max(1, (e.w || 30) / 2 * (0.15 + 0.85 * s));
    for (let x = -Math.ceil(hw); x <= hw; x++) { const d = Math.abs(x) / hw; if ((x + y) % 2 && d > 0.6) continue; vgPx(q, cx + x, y, d < 0.25 ? T[0] : d < 0.6 ? T[1] : T[2], A * (0.26 - 0.24 * d) * (0.4 + 0.6 * s)); }          // (2026-12-23: thinner, and gone by its edge: whoever stood in it was a white shape in a hard triangle)
  }
  for (let i = 0; i < 14; i++) { const h = n => hash2(i, n, 1213), ph = (dt * 0.4 + h(1)) % 1, s = h(2), cx = lerp(e.x0, e.x1, s), hw = (e.w || 30) / 2 * (0.15 + 0.85 * s); vgPx(q, cx + (h(3) - 0.5) * hw * 2, lerp(e.y0, e.y1, s) - ph * 10, '#ffffff', A * (1 - ph)); }
};
// afterimages: copies of a silhouette (points) in light, fading behind a moving thing
FX_KINDS.epStreakF = function (q, e, u) {
  const A = 1 - u, P = e.pts; if (!P || P.length < 2) return;
  for (let i = 0; i < P.length - 1; i++) { const k = 1 - i / P.length, w = Math.max(1, Math.round((e.w || 3) * k)); for (let j = -w; j <= w; j++) vgLn(q, P[i].x, P[i].y + j, P[i + 1].x, P[i + 1].y + j, Math.abs(j) < w * 0.5 ? '#ffffff' : (e.col || KS_GLOW)[1], A * k * (1 - Math.abs(j) / (w + 1))); }
};

// ---------------------------------------------------------------- CENSER: the hall becomes his circle
//   the walk out: the camera low and wide with him; the lantern let out on its chain throws a ring of light on the floor that
//   grows with the whirl; at full speed the chain is a blur of light and the lantern drags a comet tail and sheds sparks;
//   each sweep through them: a held frame, the lantern flaring white, paper and ribs of light thrown, a floor ring; on the
//   last a bigger flare. He reels it in with a snap.
EPIC.vgCenser = {
  cam(V, a, t, c, o) {
    const C = a.vgC; if (!C) return o;
    const hs = a.blows.map(b => b.tgt).filter(Boolean), px = hs.length ? hs.reduce((n, h) => n + h.x, 0) / hs.length : c.x;
    o = epTo(o, c, lerp(C.cx, px, 0.4), C.cy - 50, 1.25, epWin(t, a.t0 + 0.3, 1.0, C.end, 0.8));
    for (const b of a.blows) o = epPunch(o, t, b.L, b === a.blows[a.blows.length - 1] ? 0.1 : 0.05);
    return o;
  },
  dark(V, a, t) { const C = a.vgC; return C ? 0.45 * epWin(t, a.t0 + 0.6, 0.8, C.end, 0.8) : 0; },
  rate(a, t) { let r = 1; a.blows.forEach((b, i) => { r = Math.min(r, epStop(t, b.L, i === a.blows.length - 1)); }); return r; },
  frames(a) { const b = a.blows[a.blows.length - 1]; return b && b.tgt ? [[b.L, 0.7, View.of(b.tgt) ? vgMid(View, b.tgt).x : b.tgt.x, vgMid(View, b.tgt).y]] : []; },
  after(V, a, t, v, p) {
    const C = a.vgC; if (!C || t < C.ws || t > C.end) return;
    const sp = clamp((t - C.ws) / 0.8, 0, 1), L = vgCensAt(C, t), G = ksRig(p), hk = vgAt(v, G.hook);
    // the floor ring the whirl throws, and the comet tail
    Fx.kind('epCensRingF', { x: C.cx, y: C.cy + 2, r: L.r || 40, k: sp, t0: t, life: 1 / 30 });
    const pts = []; for (let i = 0; i < 14; i++) { const T = vgCensAt(C, t - i * 0.02); if (t - i * 0.02 < C.ws) break; pts.push({ x: T.x, y: T.y }); }
    if (pts.length > 2 && sp > 0.3) Fx.kind('epStreakF', { pts, w: 3, t0: t, life: 1 / 30 });
    if (sp > 0.6) Fx.kind('epChainBlurF', { x0: hk.x, y0: hk.y, x1: L.x, y1: L.y, t0: t, life: 1 / 30 });
    if (sp > 0.5 && Math.floor(t * 30) % 3 === 0) Fx.sparks({ x: L.x, y: L.y, dx: 0, dy: 0.5, n: 2, speed: 50, t0: t, tones: KS_GLOW });
  },
  fx(V, a, t, due, dir) {
    const C = a.vgC; if (!C) return;
    if (due('whoosh', C.ws + 0.4)) Sfx.play('epWhirl', C.ws + 0.4 - t);
    a.blows.forEach((b, i) => {
      if (!due('h' + i, b.L)) return;
      const P = vgMid(V, b.tgt), last = i === a.blows.length - 1;
      Fx.kind('epLampBreakF', { x: P.x, y: P.y, seed: i * 3, t0: b.L, life: 0.6 });
      Fx.kind('epFloorRingF', { x: P.x, y: b.tgt.y, r0: 6, r1: last ? 70 : 44, t0: b.L, life: 0.6 });
      Fx.kind('vgFlowerF', { x: P.x, y: P.y, r: last ? 30 : 20, rot: i, t0: b.L, life: 0.45 });
      if (last) { Sfx.play('epBigHit', b.L - t); V.shake = { t0: b.L, amp: 5, len: 0.35 }; }
    });
    if (due('reel', C.end - 0.05)) Sfx.play('vgLatch', C.end - 0.05 - t);
  },
};
FX_FLOOR.add('epCensRingF');
FX_KINDS.epCensRingF = function (q, e) {
  const n = Math.round(e.r * 4), A = 0.25 + 0.5 * e.k;
  for (let i = 0; i < n; i++) { const an = i / n * TAU; if ((i + Math.floor(e.t0 * 20)) % 5 === 0) continue; vgPx(q, e.x + Math.cos(an) * e.r, e.y + Math.sin(an) * e.r * 0.3, i % 3 ? KS_GLOW[2] : KS_GLOW[1], A); }
};
FX_KINDS.epChainBlurF = function (q, e) { for (let k = -1; k <= 1; k++) vgLn(q, e.x0, e.y0, e.x1 + k * 2, e.y1 + k * 2, k ? KS_GLOW[2] : KS_GLOW[1], k ? 0.25 : 0.5, 2); };

// ---------------------------------------------------------------- VAULT: one great leap
//   the strides: the camera tracks low beside him; the plant: dust and a spark where the staff bites; the rise: the camera
//   lifts with him, the clock slows at the top (he hangs against the windows' light, a halo behind him); the fall: fast,
//   streaks behind; the strike: held frame and a star of light, cracks of light out over the floor, a ring of dust.
EPIC.vgVault = {
  cam(V, a, t, c, o) {
    const W = vgVaultPath(a); if (!W) return o;
    const x = vgKey(W.K, t), y = vgKey(W.Ky, t) + vgKey(W.Lf, t);
    o = epTo(o, c, x - 10, y - 60, 1.35, epWin(t, a.t0 + 0.2, 0.6, W.L + 0.6, 0.8));
    o = epTo(o, c, x - 10, y - 90, 1.2, epWin(t, W.tPlant, 0.3, W.L - 0.2, 0.15));
    return epPunch(o, t, W.L, 0.14);
  },
  dark(V, a, t) { const W = vgVaultPath(a); return W ? 0.5 * epWin(t, W.tPlant, 0.3, W.L + 0.5, 0.8) : 0; },
  rate(a, t) {
    const W = vgVaultPath(a); if (!W) return 1;
    if (t > W.tApex - 0.15 && t < W.tApex + 0.25) return 0.35;
    return epStop(t, W.L, 1);
  },
  frames(a) { const W = vgVaultPath(a); return W ? [[W.L, 1, W.tx + 2, a.target.y - 24]] : []; },
  after(V, a, t, v, p) {
    const W = vgVaultPath(a); if (!W) return;
    if (t > W.tPlant && t < W.L + 0.05) {
      const G = ksRig(p), top = vgAt(v, G.top), butt = vgAt(v, G.butt);
      if (t > W.L - 0.35) { const pts = []; for (let i = 0; i < 6; i++) { const T = t - i * 0.025; pts.push({ x: vgKey(W.K, T), y: vgKey(W.Ky, T) + vgKey(W.Lf, T) - 40 }); } Fx.kind('epStreakF', { pts, w: 6, t0: t, life: 1 / 30 }); }
      if (t > W.tApex - 0.15 && t < W.tApex + 0.3) Fx.kind('epHaloF', { x: v.x, y: v.y + (v.lift || 0) - 50, k: epWin(t, W.tApex - 0.15, 0.1, W.tApex + 0.2, 0.1), t0: t, life: 1 / 30 });
      void top; void butt;
    }
  },
  fx(V, a, t, due, dir) {
    const W = vgVaultPath(a); if (!W) return;
    if (due('plant', W.tPlant)) { Fx.sparks({ x: W.plant.x, y: W.plant.y, dx: 1, dy: -0.6, n: 10, speed: 120, t0: W.tPlant, tones: ['#ffffff', '#fff4cc', '#8a7a6a'] }); Fx.kind('epFloorRingF', { x: W.plant.x, y: W.plant.y, r0: 3, r1: 26, t0: W.tPlant, life: 0.4 }); }
    if (due('apex', W.tApex - 0.1)) Sfx.play('epHang', W.tApex - 0.1 - t);
    if (due('hit', W.L)) {
      const y = a.target.y, x = W.tx + 2;
      Sfx.play('epBigHit', W.L - t);
      for (const s of [61, 62, 63]) Fx.kind('vgLightCrackF', { x: x + (s - 62) * 26, y: y + 2 + (s - 62) * 2, seed: s, t0: W.L, life: 1.8 });
      Fx.kind('epFloorRingF', { x, y, r0: 8, r1: 90, t0: W.L, life: 0.7 });
      Fx.kind('vgPillarF', { x, y, w: 26, t0: W.L, life: 0.5 });
      V.shake = { t0: W.L, amp: 7, down: true, len: 0.45 };
    }
  },
};
// a halo of light behind him at the top of the vault
FX_KINDS.epHaloF = function (q, e) {
  const k = e.k; if (k <= 0) return;
  vgBloom(q, e.x, e.y, 36 * k, 0.3 * k);
  for (let i = 0; i < 16; i++) { const an = i / 16 * TAU, r0 = 24 * k, r1 = (i % 2 ? 40 : 56) * k; vgLn(q, e.x + Math.cos(an) * r0, e.y + Math.sin(an) * r0, e.x + Math.cos(an) * r1, e.y + Math.sin(an) * r1, KS_GLOW[1], 0.5 * k, 2); }
};

// ---------------------------------------------------------------- WINDOW LIGHT: the glass comes alive
//   he turns and lifts the lantern to the window; the camera tilts up to it; the window blazes in its colour, its panes lit
//   one by one; its light comes down in a slanted coloured shaft, dust turning in it; the camera rides the shaft down to
//   them; the hit: a held frame in that colour, the light breaking on them into panes of coloured glass that spin away.
EPIC.vgWindow = {
  cam(V, a, t, c, o) {
    const W = a.vgWin, b = a.blows[0]; if (!W || !b) return o;
    const tg = b.tgt || a.target;
    o = epTo(o, c, lerp(c.x, W.wx, 0.6), 120, 1.3, epWin(t, a.t0 + 0.9, 0.7, b.L - 1.0, 0.6));
    o = epTo(o, c, tg.x + 20, tg.y - 50, 1.4, epWin(t, b.L - 1.0, 0.7, b.L + 0.8, 0.8));
    return epPunch(o, t, b.L, 0.1);
  },
  dark(V, a, t) { const b = a.blows[0]; return b ? 0.6 * epWin(t, a.t0 + 0.6, 0.6, b.L + 0.6, 0.8) : 0; },
  rate(a, t) { const b = a.blows[0]; if (!b) return 1; if (t > b.L - 0.3 && t < b.L) return 0.6; return epStop(t, b.L, 1); },
  frames(a) { const W = a.vgWin, b = a.blows[0]; if (!W || !b) return []; const tg = b.tgt || a.target, C = VG_HARM_COL[W.harm] || VG_HARM_COL.sleep; return [[b.L, 0.8, tg.x, tg.y - 24, C[0]]]; },
  fx(V, a, t, due, dir) {
    const W = a.vgWin, b = a.blows[0]; if (!W || !b) return;
    const tg = b.tgt || a.target, C = VG_HARM_COL[W.harm] || VG_HARM_COL.sleep;
    if (due('glass', a.t0 + 1.4)) { Fx.kind('epWindowF', { x: W.wx, y: 110, col: C, t0: a.t0 + 1.4, life: b.L - a.t0 - 0.6 }); Sfx.play('epGlassHum', a.t0 + 1.4 - t); }
    if (due('cone', b.L - 1.0)) Fx.kind('epConeF', { x0: W.wx, y0: 120, x1: tg.x, y1: tg.y, w: 46, col: C, a: 0.9, t0: b.L - 1.0, life: 1.8 });
    if (due('hit', b.L)) {
      const P = vgMid(V, tg);
      Fx.kind('epPanesF', { x: P.x, y: P.y, col: C, seed: a.actor.id, t0: b.L, life: 1.0 });
      Fx.kind('epFloorRingF', { x: P.x, y: tg.y, r0: 6, r1: 60, col: C, t0: b.L, life: 0.6 });
      V.shake = { t0: b.L, amp: 4, len: 0.3 };
    }
  },
};
// the window lit in its colour: a pointed arch of panes lighting one by one, leading between them
FX_KINDS.epWindowF = function (q, e, u, dt) {
  const A = u < 0.1 ? u / 0.1 : u > 0.85 ? (1 - u) / 0.15 : 1, k = clamp(dt / 0.8, 0, 1), W = 16, H = 40, T = e.col;
  vgBloom(q, e.x, e.y, 40, 0.35 * A, T[1]);
  for (let j = 0; j < H; j++) {
    const s = j / H, w = j < 12 ? Math.round(W * Math.sqrt(1 - ((12 - j) / 12) ** 2)) : W;
    for (let i = -w; i <= w; i++) {
      const pane = Math.floor((i + W) / 6) + Math.floor(j / 8) * 7, lit = hash2(pane, 3, 1229) < k;
      const lead = (i + W) % 6 === 0 || j % 8 === 0 || Math.abs(i) === w;
      vgPx(q, e.x + i, e.y - H / 2 + j, lead ? '#2a2030' : lit ? (hash2(pane, 4, 1229) > 0.5 ? T[0] : T[1]) : T[2], A * (lead ? 0.75 : lit ? 1 : 0.5));
    }
    void s;
  }
};
// panes of coloured glass flung off where the light breaks: small rhombs spinning out and falling
FX_KINDS.epPanesF = function (q, e, u, dt) {
  const T = e.col;
  for (let i = 0; i < 16; i++) {
    const h = n => hash2(i, n, 1231 + (e.seed || 0)), an = h(1) * TAU, sp = 60 + 90 * h(2), x = e.x + Math.cos(an) * sp * dt, y = e.y + Math.sin(an) * sp * dt * 0.7 + 110 * dt * dt, rot = dt * (6 + 8 * h(3)), s = 2 + Math.round(2 * h(4));
    const ca = Math.cos(rot), A = 1 - u;
    for (let j = -s; j <= s; j++) { const w = Math.round((s - Math.abs(j)) * Math.abs(ca)) ; for (let k = -w; k <= w; k++) vgPx(q, x + k, y + j, Math.abs(k) === w ? T[2] : ca > 0 ? T[0] : T[1], A); }
  }
  vgBloom(q, e.x, e.y, 22 * (1 - u), 0.5 * (1 - u), T[1]);
};

// ---------------------------------------------------------------- A KINDNESS: the gentlest move he has, and the most frightening
//   he walks up slowly, the camera close beside them both; the lantern held over them pours gold down in a soft cone and
//   their wounds close in rising motes (healed to full); then he reaches out: the hall goes blue and quiet, the clock slows
//   to a crawl as his hand comes down; on the touch, pale moths of light lift off them and a hush ring goes out.
EPIC.vgKind = {
  cam(V, a, t, c, o) {
    const b0 = a.blows[0], b1 = a.blows[1], av = V.of(a.actor), tg = a.target; if (!b1 || !av || !tg) return o;
    o = epTo(o, c, (av.x + tg.x) / 2, tg.y - 50, 1.5, epWin(t, a.t0 + 0.8, 1.0, b1.L + 0.8, 0.8));
    o = epTo(o, c, (av.x + tg.x) / 2 - 6, tg.y - 46, 2.0, epWin(t, b1.L - 0.9, 0.8, b1.L + 0.5, 0.6));
    void b0; return o;
  },
  dark(V, a, t) { const b1 = a.blows[1]; return b1 ? Math.max(0.35 * epWin(t, a.t0 + 1.0, 0.8, b1.L + 0.6, 0.8), 0.7 * epWin(t, b1.L - 0.9, 0.6, b1.L + 0.5, 0.8)) : 0; },
  rate(a, t) { const b1 = a.blows[1]; if (!b1) return 1; if (t > b1.L - 0.7 && t < b1.L) return 0.45; return epStop(t, b1.L, 0); },
  fx(V, a, t, due, dir) {
    const b0 = a.blows[0], b1 = a.blows[1], av = vgTv(V, a.actor), tg = a.target; if (!tg) return;
    if (b0 && due('cone', b0.L - 0.4)) { const L = ksLampAt(av); Fx.kind('epConeF', { x0: L.x, y0: L.y + 4, x1: tg.x, y1: tg.y, w: 40, a: 0.8, t0: b0.L - 0.4, life: 1.6 }); }
    if (b0 && due('mend', b0.L)) { Fx.kind('epMendF', { x: tg.x, y: tg.y, t0: b0.L, life: 1.4 }); Fx.kind('epFloorRingF', { x: tg.x, y: tg.y, r0: 6, r1: 40, t0: b0.L, life: 0.8 }); Sfx.play('epMend', b0.L - t); }
    if (b1 && due('blue', b1.L - 0.9)) Sfx.play('epHushIn', b1.L - 0.9 - t);
    if (b1 && due('moths', b1.L)) {
      const P = vgMid(V, tg), BL = ['#ffffff', '#c8d8ff', '#7a8ae0'];
      Fx.kind('epMothsF', { x: P.x, y: P.y, t0: b1.L, life: 2.0 });
      Fx.kind('epFloorRingF', { x: P.x, y: tg.y, r0: 6, r1: 70, col: BL, t0: b1.L, life: 1.0 });
    }
  },
};
// motes of gold rising off them as they mend, and a cross of light over them
FX_KINDS.epMendF = function (q, e, u, dt) {
  for (let i = 0; i < 30; i++) { const h = n => hash2(i, n, 1237), ph = (dt * (0.5 + 0.4 * h(1)) + h(2)) % 1, x = e.x + (h(3) - 0.5) * 30 + Math.sin(ph * 8 + i) * 2, y = e.y - ph * 60; vgPx(q, x, y, i % 3 ? KS_GLOW[1] : '#ffffff', (1 - u) * (1 - ph)); }
  const k = epWin(u, 0, 0.15, 0.6, 0.4); if (k > 0) { vgLn(q, e.x, e.y - 50, e.x, e.y - 14, '#ffffff', k); vgLn(q, e.x - 10, e.y - 36, e.x + 10, e.y - 36, '#ffffff', k); vgBloom(q, e.x, e.y - 36, 10, 0.4 * k); }
};
// pale moths of light lifting off them as they fall asleep: two-winged, flickering, drifting up and out
FX_KINDS.epMothsF = function (q, e, u, dt) {
  for (let i = 0; i < 9; i++) {
    const h = n => hash2(i, n, 1249), x = e.x + (h(1) - 0.5) * 20 + Math.sin(dt * 2 + i) * 10 * dt + (h(2) - 0.5) * 40 * dt, y = e.y - 4 - dt * (14 + 10 * h(3)), f = Math.floor(dt * 14 + i) % 2, A = (1 - u) * clamp(dt / 0.2, 0, 1);
    vgPx(q, x, y, '#ffffff', A); vgPx(q, x, y + 1, '#c8d8ff', A);
    if (f) { vgPx(q, x - 1, y - 1, '#c8d8ff', A); vgPx(q, x - 2, y - 1, '#7a8ae0', A); vgPx(q, x + 1, y - 1, '#c8d8ff', A); vgPx(q, x + 2, y - 1, '#7a8ae0', A); }
    else { vgPx(q, x - 1, y, '#c8d8ff', A); vgPx(q, x + 1, y, '#c8d8ff', A); }
    vgBloom(q, x, y, 3, 0.3 * A, '#c8d8ff');
  }
};

Object.assign(SOUNDS, {
  epWhirl(S, t) { for (let i = 0; i < 6; i++) S.noise(t + i * 0.22, 0.2, { filter: 'bandpass', f0: 600 + i * 120, f1: 1600 + i * 120, q: 1.5, gain: 0.05 }); },
  epBigHit(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 110, f1: 40, gain: 0.2, attack: 0.003 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 3000, f1: 200, q: 0.7, gain: 0.16 }); S.tone(t, 0.9, { type: 'sine', f0: 880, f1: 880, gain: 0.03, attack: 0.004 }); },
  epHang(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 660, f1: 990, gain: 0.03, attack: 0.2 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 800, f1: 400, q: 1, gain: 0.04 }); },
  epGlassHum(S, t) { S.tone(t, 1.4, { type: 'sine', f0: 523, f1: 523, gain: 0.03, attack: 0.6 }); S.tone(t + 0.2, 1.2, { type: 'sine', f0: 784, f1: 784, gain: 0.025, attack: 0.6 }); S.tone(t + 0.4, 1.0, { type: 'sine', f0: 1046, f1: 1046, gain: 0.02, attack: 0.5 }); },
  epMend(S, t) { [523, 659, 784, 1046].forEach((f, i) => S.tone(t + i * 0.09, 0.9, { type: 'sine', f0: f, f1: f, gain: 0.035, attack: 0.02 })); },
  epHushIn(S, t) { S.noise(t, 1.0, { filter: 'lowpass', f0: 1200, f1: 300, q: 0.7, gain: 0.06 }); S.tone(t, 1.2, { type: 'sine', f0: 196, f1: 147, gain: 0.05, attack: 0.5 }); },
});

// ---------------------------------------------------------------- VERSE: the song made visible
//   he breathes in, and the camera comes in on him; as he sings, a stave of five lines of light unrolls from him across the
//   hall, rippling with his voice; each note runs along it and drops onto one of them, bursting into a ring of small notes;
//   the stave fades from his end as he finishes, and two pips of gold settle into his verse marks.
EPIC.vgVerse = {
  cam(V, a, t, c, o) {
    const av = V.of(a.actor); if (!av || !a.blows.length) return o;
    const e = a.blows[a.blows.length - 1].L, hs = a.blows.map(b => b.tgt).filter(Boolean), px = hs.length ? hs.reduce((n, h) => n + h.x, 0) / hs.length : c.x;
    o = epTo(o, c, av.x - 20, av.y - 70, 1.8, epWin(t, a.t0 + 0.2, 0.5, a.t0 + 1.0, 0.6));
    o = epTo(o, c, (av.x + px) / 2, c.y - 10, 1.12, epWin(t, a.t0 + 1.1, 0.6, e + 0.5, 0.6));
    for (const b of a.blows) o = epPunch(o, t, b.L, 0.04);
    return o;
  },
  dark(V, a, t) { const e = a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 2; return 0.5 * epWin(t, a.t0 + 0.3, 0.6, e + 0.4, 0.8); },
  rate(a, t) { let r = 1; for (const b of a.blows) r = Math.min(r, epStop(t, b.L, 0)); return r; },
  fx(V, a, t, due, dir) {
    const av = vgTv(V, a.actor), e = a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 2;
    if (due('stave', a.t0 + 0.95)) { const G = ksRig(KS_POSES.vsSing), H = vgAt(av, { x: G.headX + 12, y: G.headY + 10 }); Fx.kind('epStaveF', { x0: H.x, y0: H.y, x1: 30, t0: a.t0 + 0.95, life: e - a.t0 + 0.2 }); }
    a.blows.forEach((b, i) => { if (due('h' + i, b.L)) { const P = vgMid(V, b.tgt); Fx.kind('epNoteRingF', { x: P.x, y: P.y, seed: i, t0: b.L, life: 0.8 }); Fx.kind('epFloorRingF', { x: P.x, y: b.tgt.y, r0: 6, r1: 36, t0: b.L, life: 0.5 }); } });
  },
};
// five lines of light from his mouth across the hall, rippling, fading from his end at the last
FX_KINDS.epStaveF = function (q, e, u, dt) {
  const grow = easeOut(clamp(dt / 0.7, 0, 1)), fade = clamp((u - 0.8) / 0.2, 0, 1), X1 = lerp(e.x0, e.x1, grow);
  for (let l = 0; l < 5; l++) {
    for (let x = Math.round(e.x0); x >= X1; x -= 1) {
      const s = (e.x0 - x) / Math.max(1, e.x0 - e.x1); if (s < fade) continue;
      const y = e.y0 + 6 + (l - 2) * 4 + Math.sin(s * 14 - dt * 8) * 6 * s + s * 10;
      vgPx(q, x, y, l === 2 ? KS_GLOW[1] : KS_GLOW[2], 0.6 * (1 - s * 0.4));
    }
  }
};
// a ring of small notes bursting out where a note lands
FX_KINDS.epNoteRingF = function (q, e, u) {
  const r = 6 + 26 * easeOut(u), A = 1 - u;
  for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + e.seed; vgNotePx(q, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.8 - 8 * u, A, 1); }
  vgBloom(q, e.x, e.y, 14 * (1 - u), 0.5 * A);
};

// ---------------------------------------------------------------- KEEPING: the thread
//   the hall dims to almost nothing but him, the one he chose and the thread between; the camera comes in slowly on the two;
//   their ember beats in their chest, faster as it is drawn; the clock drags as the thread goes tight; on the take, if it goes,
//   the ember snaps into his lantern in a streak and the lantern flares; if it is held, the thread breaks in a spray of light.
EPIC.vgKeep = {
  cam(V, a, t, c, o) {
    const b = a.blows[0], av = V.of(a.actor); if (!b || !av) return o;
    const tg = V.of(b.tgt || a.target) || b.tgt || a.target, L = ksLampAt(av);
    o = epTo(o, c, (L.x + tg.x) / 2, (L.y + tg.y - 24) / 2, 1.35, epWin(t, a.t0 + 0.6, 1.0, b.L + 0.6, 0.8));
    o = epTo(o, c, (L.x + tg.x) / 2, (L.y + tg.y - 24) / 2, 1.7, epWin(t, b.L - 0.9, 0.9, b.L + 0.4, 0.6));
    return epPunch(o, t, b.L, 0.08);
  },
  dark(V, a, t) { const b = a.blows[0]; return b ? 0.82 * epWin(t, a.t0 + 0.6, 1.0, b.L + 0.7, 0.8) : 0; },
  rate(a, t) { const b = a.blows[0]; if (!b) return 1; if (t > b.L - 0.5 && t < b.L) return 0.6; return epStop(t, b.L, 1); },
  frames(a) { const b = a.blows[0]; if (!b || !b.grade) return []; const tg = b.tgt || a.target; return [[b.L, b.grade === 'clean' ? 0.6 : 0, tg.x, tg.y - 24]]; },
  after(V, a, t, v, p) {
    const b = a.blows[0]; if (!b) return;
    const tg = b.tgt || a.target, s0 = b.L - 2.0; if (!tg || t < s0 || t > b.L) return;
    const P = vgMid(V, tg), beat = 1.4 + 3 * clamp((t - s0) / 2, 0, 1), on = (t * beat) % 1 < 0.2;
    Fx.kind('vgHeartF', { x: P.x, y: P.y - 2, col: VG_EMBER[tg.kind] || KS_GLOW[2], t0: t - (on ? 0 : 0.4), life: 1 });
  },
  fx(V, a, t, due, dir) {
    const b = a.blows[0]; if (!b) return;
    const tg = b.tgt || a.target, av = vgTv(V, a.actor);
    if (due('beat', b.L - 2.0)) Sfx.play('vgHeart', b.L - 2.0 - t);
    if (due('hit', b.L + 0.01)) {
      const P = vgMid(V, tg), L = ksLampAt(av);
      if (b.grade === 'clean') { Fx.kind('epSnapF', { x0: P.x, y0: P.y, x1: L.x, y1: L.y, t0: b.L, life: 0.6 }); Fx.sparks({ x: P.x, y: P.y, dx: 1, dy: -0.3, n: 20, speed: 170, t0: b.L, tones: KS_GLOW }); Sfx.play('epSnap', b.L - t); }
      else { Fx.kind('epStreakF', { pts: [{ x: L.x, y: L.y }, { x: lerp(L.x, P.x, 0.5), y: lerp(L.y, P.y, 0.5) - 10 }, { x: P.x, y: P.y }], w: 3, col: [VG_EMBER[tg.kind], VG_EMBER[tg.kind]], t0: b.L, life: 0.4 }); Fx.kind('epLampBreakF', { x: L.x, y: L.y, seed: 9, t0: b.L + 0.2, life: 0.5 }); }
    }
  },
};
// the thread breaking: two whipping ends flying back toward each side
FX_KINDS.epSnapF = function (q, e, u, dt) {
  const k = easeOut(clamp(u * 2, 0, 1)), A = 1 - u, mx = (e.x0 + e.x1) / 2, my = (e.y0 + e.y1) / 2;
  for (const [ex, ey] of [[e.x0, e.y0], [e.x1, e.y1]]) for (let i = 0; i <= 16; i++) { const s = i / 16, x = lerp(mx, ex, s * (0.3 + 0.7 * k)), y = lerp(my, ey, s * (0.3 + 0.7 * k)) + Math.sin(s * 12 + dt * 30) * 4 * (1 - s); vgPx(q, x, y, s < 0.3 ? '#ffffff' : KS_GLOW[1], A); }
  vgBloom(q, mx, my, 12 * A, 0.5 * A);
};

// ---------------------------------------------------------------- PROCESSION: the lanterns come down
//   the camera tilts up into the dark rafters; a line of lanterns comes down out of the dark one after another, slow, each in
//   its own soft shaft of light; each lands on one of them: a held frame, the lantern bursting into a flower, cracks of light.
EPIC.vgProcess = {
  cam(V, a, t, c, o) {
    if (!a.blows.length) return o;
    const b0 = a.blows[0], e = a.blows[a.blows.length - 1].L, hs = a.blows.map(b => b.tgt).filter(Boolean), px = hs.length ? hs.reduce((n, h) => n + h.x, 0) / hs.length : c.x;
    o = epTo(o, c, px, 110, 1.2, epWin(t, a.t0 + 0.6, 0.8, b0.L - 0.8, 0.8));
    o = epTo(o, c, px, c.y - 6, 1.12, epWin(t, b0.L - 0.8, 0.8, e + 0.5, 0.8));
    for (const b of a.blows) o = epPunch(o, t, b.L, 0.06);
    return o;
  },
  dark(V, a, t) { const e = a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 3; return 0.68 * epWin(t, a.t0 + 0.4, 0.8, e + 0.5, 0.8); },
  rate(a, t) { let r = 1; a.blows.forEach((b, i) => { r = Math.min(r, epStop(t, b.L, i === a.blows.length - 1)); }); return r; },
  frames(a) { const b = a.blows[a.blows.length - 1]; return b && b.tgt ? [[b.L, 0.6, b.tgt.x, b.tgt.y - 24]] : []; },
  fx(V, a, t, due, dir) {
    a.blows.forEach((b, i) => {
      const u = b.tgt, drop = b.L - 1.1;
      if (due('cone' + i, drop - 0.2)) Fx.kind('epConeF', { x0: u.x, y0: -20, x1: u.x, y1: u.y, w: 34, a: 0.7, t0: drop - 0.2, life: 1.6 });
      if (due('h' + i, b.L)) { Fx.kind('epLampBreakF', { x: u.x, y: u.y - 24, seed: i * 5, t0: b.L, life: 0.6 }); Fx.kind('vgLightCrackF', { x: u.x, y: u.y + 2, seed: 70 + i, t0: b.L, life: 1.6 }); Fx.kind('epFloorRingF', { x: u.x, y: u.y, r0: 6, r1: 50, t0: b.L, life: 0.6 }); }
    });
  },
};

// ---------------------------------------------------------------- LIGHTS OUT: found only by the click
//   black but for his eyes; each click opens a cone of lantern light from above him alone, and the camera snaps to it; the
//   staff's swing leaves an arc of light; a held frame on each hit, a star on the last; between, the dark swallows him.
EPIC.vgDark = {
  cam(V, a, t, c, o) {
    for (const b of a.blows) { const T = b.tgt || a.target; o = epTo(o, c, T.x + 20, T.y - 44, 1.6, epWin(t, b.L - 0.5, 0.12, b.L + 0.35, 0.3)); o = epPunch(o, t, b.L, 0.08); }
    return o;
  },
  rate(a, t) { let r = 1; a.blows.forEach((b, i) => { r = Math.min(r, epStop(t, b.L, i === a.blows.length - 1)); }); return r; },
  frames(a) { const b = a.blows[a.blows.length - 1]; return b ? [[b.L, 0.8, (b.tgt || a.target).x, (b.tgt || a.target).y - 24]] : []; },
  after(V, a, t, v, p) {
    for (const b of a.blows) if (t > b.L - 0.1 && t < b.L + 0.12) {
      const G = ksRig(p), top = vgAt(v, G.top), pts = []; pts.push(top);
      for (let i = 1; i < 6; i++) { const an = Math.atan2(top.y - v.y + 40, top.x - v.x) + i * 0.25 * (b.def.vgDarkHit % 2 ? -1 : 1), r = Math.hypot(top.x - v.x, top.y - v.y + 40); pts.push({ x: v.x + Math.cos(an) * r, y: v.y - 40 + Math.sin(an) * r }); }
      Fx.kind('epStreakF', { pts, w: 4, t0: t, life: 1 / 30 });
    }
  },
  fx(V, a, t, due, dir) {
    a.blows.forEach((b, i) => {
      const T = b.tgt || a.target, op = b.L - 0.36;
      if (due('c' + i, op)) Fx.kind('epConeF', { x0: T.x + 40, y0: T.y - 120, x1: T.x + 30, y1: T.y, w: 70, a: 1, t0: op, life: 0.75 });
      if (due('h' + i, b.L)) { const P = vgMid(V, T); Fx.kind('vgFlowerF', { x: P.x, y: P.y, r: 22, rot: i, t0: b.L, life: 0.4 }); Fx.kind('epFloorRingF', { x: P.x, y: T.y, r0: 4, r1: 40, t0: b.L, life: 0.5 }); if (i === a.blows.length - 1) Sfx.play('epBigHit', b.L - t); }
    });
  },
};

// ---------------------------------------------------------------- WICK: the flame as a whip
//   the flame pulled out of the lantern grows into a long whip of light that burns along its length; the camera follows the
//   tip; each crack: a held frame, a ring of sound in the air at the tip, and the whip's afterimage left hanging a moment.
EPIC.vgWick = {
  cam(V, a, t, c, o) {
    const B = a.blows; if (!B.length) return o;
    const T = B[0].tgt || a.target, av = V.of(a.actor);
    o = epTo(o, c, av ? (av.x + T.x) / 2 : T.x, T.y - 50, 1.3, epWin(t, a.t0 + 1.2, 0.6, B[B.length - 1].L + 0.6, 0.8));
    for (const b of B) o = epPunch(o, t, b.L, 0.09);
    return o;
  },
  dark(V, a, t) { const B = a.blows; return B.length ? 0.55 * epWin(t, a.t0 + 1.0, 0.6, B[B.length - 1].L + 0.6, 0.8) : 0; },
  rate(a, t) { let r = 1; a.blows.forEach((b, i) => { r = Math.min(r, epStop(t, b.L, i === a.blows.length - 1)); }); return r; },
  frames(a) { const b = a.blows[a.blows.length - 1]; return b ? [[b.L, 0.7, (b.tgt || a.target).x, (b.tgt || a.target).y - 24]] : []; },
  fx(V, a, t, due, dir) {
    a.blows.forEach((b, i) => {
      if (!due('h' + i, b.L)) return;
      const T = b.tgt || a.target, P = vgMid(V, T);
      Fx.ring({ x: P.x, y: P.y - (i ? -4 : 6), r0: 4, r1: 46, ry: 0.5, life: 0.35, t0: b.L, tones: ['#ffffff', '#fff4cc', '#d8a040'] });
      Fx.kind('epFloorRingF', { x: P.x, y: T.y, r0: 6, r1: 40, t0: b.L, life: 0.5 });
      Fx.kind('vgLightCrackF', { x: P.x, y: T.y + 2, seed: 80 + i, t0: b.L, life: 1.2 });
      Sfx.play('epCrackBoom', b.L - t);
    });
  },
};

// ---------------------------------------------------------------- THE LAST HYMN: a lullaby the hall sings with him
//   the banner; the hall goes deep blue; rings of song go out from him one after another, and on the rings ride notes; a
//   slow rain of pale motes falls through everything; each beat: a ring of notes and moths; afterward he walks among them in
//   his own cone of lantern light.
EPIC.vgHymn = {
  cam(V, a, t, c, o) {
    const av = V.of(a.actor); if (!av || !a.blows.length) return o;
    const e = a.blows[a.blows.length - 1].L;
    o = epTo(o, c, av.x - 10, av.y - 70, 1.6, epWin(t, a.t0 + 0.3, 0.6, a.t0 + 1.8, 0.7));
    for (const b of a.blows) o = epPunch(o, t, b.L, 0.04);
    return epTo(o, c, av.x, av.y - 50, 1.35, epWin(t, e + 1.0, 0.8, e + 4.6, 0.6));
  },
  dark(V, a, t) { const e = a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 3; return 0.72 * epWin(t, a.t0 + 0.4, 0.8, e + 4.4, 0.8); },
  rate(a, t) { let r = 1; for (const b of a.blows) r = Math.min(r, epStop(t, b.L, 0)); return r; },
  after(V, a, t, v, p) {
    const e = a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 3;
    if (t > e + 0.7 && t < e + 4.6) { const L = ksLampAt(v); Fx.kind('epConeF', { x0: L.x, y0: L.y, x1: v.x - 4, y1: v.y, w: 60, a: 0.45, t0: t - 0.02, life: 0.05 }); }
  },
  fx(V, a, t, due, dir) {
    const av = vgTv(V, a.actor), e = a.blows.length ? a.blows[a.blows.length - 1].L : a.t0 + 3, BL = ['#ffffff', '#c8d8ff', '#7a8ae0'];
    if (due('rain', a.t0 + 1.0)) Fx.kind('vgSnowF', { n: 70, t0: a.t0 + 1.0, life: e - a.t0 + 2 });
    for (let k = 0; k < 4; k++) if (due('song' + k, a.t0 + 1.3 + k * 0.5)) Fx.kind('epFloorRingF', { x: av.x, y: av.y, r0: 10, r1: 260, col: BL, t0: a.t0 + 1.3 + k * 0.5, life: 1.6 });
    a.blows.forEach((b, i) => { if (due('h' + i, b.L)) { const P = vgMid(V, b.tgt); Fx.kind('epNoteRingF', { x: P.x, y: P.y, seed: i, t0: b.L, life: 0.8 }); Fx.kind('epMothsF', { x: P.x, y: P.y, t0: b.L, life: 1.6 }); } });
  },
};

// ---------------------------------------------------------------- THE VIGIL: a finer rise
EPIC.vgVigil = {
  rate(a, t) { let r = 1; for (const b of a.blows) r = Math.min(r, epStop(t, b.L, 0)); return r; },
  fx(V, a, t, due, dir) {
    const W = a.vgVig; if (!W) return;
    if (due('cone', W.rise)) { const av = vgTv(V, a.actor), L = ksLampAt(av); Fx.kind('epConeF', { x0: L.x, y0: -40, x1: av.x, y1: av.y, w: 90, a: 0.8, t0: W.rise, life: 4 }); }
    a.blows.forEach((b, i) => { if (due('h' + i, b.L)) Fx.kind('epFloorRingF', { x: b.tgt.x, y: b.tgt.y, r0: 6, r1: 46, t0: b.L, life: 0.6 }); });
  },
};

Object.assign(SOUNDS, {
  epSnap(S, t) { S.noise(t, 0.12, { filter: 'highpass', f0: 4000, f1: 2000, q: 0.7, gain: 0.14 }); S.tone(t, 0.4, { type: 'sine', f0: 1500, f1: 400, gain: 0.05, attack: 0.002 }); },
  epCrackBoom(S, t) { S.noise(t, 0.06, { filter: 'highpass', f0: 6000, f1: 3000, q: 0.7, gain: 0.16 }); S.tone(t + 0.02, 0.35, { type: 'sine', f0: 120, f1: 50, gain: 0.12, attack: 0.003 }); },
});
